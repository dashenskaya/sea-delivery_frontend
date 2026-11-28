import { generateApi } from 'swagger-typescript-api';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';

// Контракт собственного Go-сервиса. Генерация работает и при выключенном бэкенде.
const spec = JSON.parse(readFileSync(resolve('backend/docs/swagger.json'), 'utf8'));
// Авторизация выполняется вручную через axios, без сгенерированных методов.
spec.paths = Object.fromEntries(Object.entries(spec.paths).filter(([path]) => path.startsWith('/sea-routes')));
const names = {
  'get /sea-routes': 'getSeaRoutes',
  'post /sea-routes': 'createSeaRouteDraft',
  'get /sea-routes/draft': 'getSeaRouteDraft',
  'put /sea-routes/draft': 'publishSeaRoute',
  'get /sea-routes/feed': 'getSeaRouteFeed',
  'delete /sea-routes/{id}': 'deleteSeaRoute',
  'post /sea-routes/{id}/likes': 'setSeaRouteLike',
};
for (const [path, methods] of Object.entries(spec.paths)) {
  for (const [method, operation] of Object.entries(methods)) {
    operation.operationId = names[`${method} ${path}`];
    operation.tags = ['SeaRoutes'];
  }
}
await generateApi({
  fileName: 'SeaRoutesApi.ts', output: resolve('src/api/generated'), spec,
  httpClientType: 'axios', generateClient: true, cleanOutput: true,
});
