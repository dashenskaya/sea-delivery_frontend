package handler

import (
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/gin-gonic/gin"
)

func TestOptionalAuthGuestAndInvalidToken(t *testing.T) {
	gin.SetMode(gin.TestMode)
	t.Setenv("JWT_SECRET", "sea-routes-lab6-test-secret-at-least-32-characters")
	router := gin.New()
	router.GET("/routes", OptionalAuth(nil), func(c *gin.Context) { c.Status(http.StatusOK) })
	for _, test := range []struct {
		name, auth string
		status     int
	}{
		{"guest", "", http.StatusOK},
		{"invalid JWT", "Bearer invalid", http.StatusUnauthorized},
		{"wrong scheme", "Basic invalid", http.StatusUnauthorized},
	} {
		t.Run(test.name, func(t *testing.T) {
			request := httptest.NewRequest(http.MethodGet, "/routes", nil)
			if test.auth != "" {
				request.Header.Set("Authorization", test.auth)
			}
			response := httptest.NewRecorder()
			router.ServeHTTP(response, request)
			if response.Code != test.status {
				t.Fatalf("status = %d, want %d", response.Code, test.status)
			}
		})
	}
}
