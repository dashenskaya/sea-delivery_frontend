// Начальные данные отдельной БД ЛР6 и медиа в MinIO. Повторный запуск не меняет записи.
package main

import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"os"
	"time"

	"github.com/joho/godotenv"
	"github.com/minio/minio-go/v7"
	"github.com/minio/minio-go/v7/pkg/credentials"
	"golang.org/x/crypto/bcrypt"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"

	"sea_routes/internal/app/ds"
	"sea_routes/internal/app/dsn"
)

func main() {
	if err := godotenv.Load(); err != nil {
		log.Fatal(err)
	}
	db, err := gorm.Open(postgres.Open(dsn.FromEnv()), &gorm.Config{})
	if err != nil {
		log.Fatal(err)
	}
	if err = db.AutoMigrate(&ds.SeaRouteUser{}, &ds.SeaRoute{}, &ds.SeaRouteLike{}); err != nil {
		log.Fatal(err)
	}
	client, err := minio.New(os.Getenv("MINIO_ENDPOINT"), &minio.Options{
		Creds: credentials.NewStaticV4(os.Getenv("MINIO_ACCESS_KEY"), os.Getenv("MINIO_SECRET_KEY"), ""),
	})
	if err != nil {
		log.Fatal(err)
	}
	ctx := context.Background()
	bucket := os.Getenv("MINIO_BUCKET")
	exists, err := client.BucketExists(ctx, bucket)
	if err != nil {
		log.Fatal(err)
	}
	if !exists {
		if err = client.MakeBucket(ctx, bucket, minio.MakeBucketOptions{}); err != nil {
			log.Fatal(err)
		}
	}
	policy := fmt.Sprintf(`{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":{"AWS":["*"]},"Action":["s3:GetObject"],"Resource":["arn:aws:s3:::%s/*"]}]}`, bucket)
	if err = client.SetBucketPolicy(ctx, bucket, policy); err != nil {
		log.Fatal(err)
	}
	var routes []struct {
		ID          uint   `json:"id"`
		Name        string `json:"name"`
		Description string `json:"description"`
		Distance    int    `json:"distanceNauticalMiles"`
		Delay       int    `json:"averagePortDelayHours"`
		Likes       int    `json:"likesCount"`
	}
	data, err := os.ReadFile("resources/sea_routes.json")
	if err != nil {
		log.Fatal(err)
	}
	if err = json.Unmarshal(data, &routes); err != nil {
		log.Fatal(err)
	}
	hash, err := bcrypt.GenerateFromPassword([]byte("SeaRoutes6!"), bcrypt.DefaultCost)
	if err != nil {
		log.Fatal(err)
	}
	var users []ds.SeaRouteUser
	for _, login := range []string{"captain", "navigator", "sailor3", "sailor4", "sailor5", "sailor6", "sailor7", "sailor8"} {
		user := ds.SeaRouteUser{Login: login, Password: string(hash)}
		if err = db.Where("sea_route_user_login = ?", login).FirstOrCreate(&user).Error; err != nil {
			log.Fatal(err)
		}
		users = append(users, user)
	}
	for i, route := range routes {
		image := fmt.Sprintf("route_%d.jpg", route.ID)
		video := fmt.Sprintf("route_%d.mp4", route.ID)
		for _, file := range []struct{ name, path, contentType string }{
			{image, "resources/media/default-route.jpg", "image/jpeg"},
			{video, "resources/media/default-route.mp4", "video/mp4"},
		} {
			if _, err = client.StatObject(ctx, bucket, file.name, minio.StatObjectOptions{}); err == nil {
				continue
			}
			if _, err = client.FPutObject(ctx, bucket, file.name, file.path, minio.PutObjectOptions{ContentType: file.contentType}); err != nil {
				log.Fatal(err)
			}
		}
		now := time.Now()
		record := ds.SeaRoute{ID: route.ID, Name: route.Name, Description: &route.Description,
			DistanceNauticalMiles: &route.Distance, AveragePortDelayHours: &route.Delay,
			ImageURL: image, VideoURL: video, CreatorID: users[i%2].ID,
			Status: "опубликован", FormedAt: &now}
		var count int64
		db.Model(&ds.SeaRoute{}).Where("sea_route_id = ?", route.ID).Count(&count)
		if count != 0 {
			continue
		}
		if err = db.Create(&record).Error; err != nil {
			log.Fatal(err)
		}
		for j := 0; j < route.Likes; j++ {
			if err = db.Create(&ds.SeaRouteLike{UserID: users[j].ID, SeaRouteID: route.ID}).Error; err != nil {
				log.Fatal(err)
			}
		}
	}
	if err = db.Exec("SELECT setval(pg_get_serial_sequence('sea_routes','sea_route_id'), (SELECT MAX(sea_route_id) FROM sea_routes))").Error; err != nil {
		log.Fatal(err)
	}
	log.Println("ЛР6: БД и MinIO готовы. Пользователь captain / SeaRoutes6!")
}
