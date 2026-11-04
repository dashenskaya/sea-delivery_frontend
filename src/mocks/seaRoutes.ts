import type { SeaRoute } from '../entities/seaRoute';

// Опубликованные маршруты из ЛР1. S3 URL заменены локальными медиа и пустыми полями.
export const seaRoutes: readonly SeaRoute[] = [
  {
    "id": 1,
    "name": "Шанхай — Роттердам",
    "departurePort": "Шанхай",
    "arrivalPort": "Роттердам",
    "distanceNauticalMiles": 10664,
    "averagePortDelayHours": 156,
    "description": "Морской контейнерный маршрут из Китая в Нидерланды через крупнейшие торговые пути между Азией и Европой.",
    "imageUrl": "/media/default-route.jpg",
    "videoUrl": "/media/default-route.mp4",
    "likesCount": 5
  },
  {
    "id": 2,
    "name": "Гданьск — Нью-Йорк",
    "departurePort": "Гданьск",
    "arrivalPort": "Нью-Йорк",
    "distanceNauticalMiles": 4315,
    "averagePortDelayHours": 233,
    "description": "Морской контейнерный маршрут из Польши в США через Атлантический океан.",
    "imageUrl": null,
    "videoUrl": "",
    "likesCount": 2
  },
  {
    "id": 3,
    "name": "Сингапур — Гамбург",
    "departurePort": "Сингапур",
    "arrivalPort": "Гамбург",
    "distanceNauticalMiles": 12298,
    "averagePortDelayHours": 163,
    "description": "Морской контейнерный маршрут из Сингапура в Германию, соединяющий Юго-Восточную Азию с Северной Европой.",
    "imageUrl": null,
    "videoUrl": "",
    "likesCount": 8
  },
  {
    "id": 4,
    "name": "Дубай — Мумбаи",
    "departurePort": "Дубай",
    "arrivalPort": "Мумбаи",
    "distanceNauticalMiles": 1329,
    "averagePortDelayHours": 237,
    "description": "Морской контейнерный маршрут между портом Джебель-Али в Дубае и портом Нава-Шева в районе Мумбаи.",
    "imageUrl": null,
    "videoUrl": "",
    "likesCount": 5
  },
  {
    "id": 5,
    "name": "Пусан — Ванкувер",
    "departurePort": "Пусан",
    "arrivalPort": "Ванкувер",
    "distanceNauticalMiles": 4672,
    "averagePortDelayHours": 182,
    "description": "Транстихоокеанский контейнерный маршрут из Южной Кореи в Канаду.",
    "imageUrl": null,
    "videoUrl": "",
    "likesCount": 4
  },
  {
    "id": 6,
    "name": "Сантус — Кейптаун",
    "departurePort": "Сантус",
    "arrivalPort": "Кейптаун",
    "distanceNauticalMiles": 15106,
    "averagePortDelayHours": 144,
    "description": "Морской контейнерный маршрут между Бразилией и Южной Африкой через Атлантический океан.",
    "imageUrl": null,
    "videoUrl": "",
    "likesCount": 3
  },
  {
    "id": 7,
    "name": "Токио — Лос-Анджелес",
    "departurePort": "Токио",
    "arrivalPort": "Лос-Анджелес",
    "distanceNauticalMiles": 4943,
    "averagePortDelayHours": 208,
    "description": "Прямой транстихоокеанский контейнерный маршрут из Японии на западное побережье США.",
    "imageUrl": null,
    "videoUrl": "",
    "likesCount": 6
  }
];
