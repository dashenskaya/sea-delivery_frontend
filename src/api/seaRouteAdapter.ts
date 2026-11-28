import type { SeaRoute } from '../entities/seaRoute';

interface RouteResponse {
  id?: number; name?: string; image?: string; video?: string;
  distance_nautical_miles?: number | null; average_port_delay_hours?: number | null;
  description?: string | null; likes_count?: number; is_creator?: number; is_liked?: number;
}
export function mediaUrl(value?: string): string | null {
  if (!value || value.startsWith('/static/')) return null;
  if (value.startsWith('/s3/')) return value;
  // Старые записи содержат полный адрес MinIO, новые — имя объекта.
  if (/^https?:\/\//.test(value)) {
    const url = new URL(value);
    if (['localhost', '127.0.0.1', 'minio'].includes(url.hostname) && ['9000', '9010'].includes(url.port)) return `/s3${url.pathname}`;
    return value;
  }
  return `/s3/sea-routes/${value.split('/').map(encodeURIComponent).join('/')}`;
}
export function fromApi(route: RouteResponse): SeaRoute {
  const name = route.name ?? '';
  const ports = name.split(/\s*(?:→|—|–| - )\s*/);
  return {
    id: route.id!, name, departurePort: ports[0], arrivalPort: ports.slice(1).join(' → '),
    distanceNauticalMiles: route.distance_nautical_miles ?? 0,
    averagePortDelayHours: route.average_port_delay_hours ?? 0, description: route.description ?? '',
    imageUrl: mediaUrl(route.image), videoUrl: mediaUrl(route.video), likesCount: route.likes_count ?? 0,
    isCreator: route.is_creator === 1, isLiked: route.is_liked === 1,
  };
}
