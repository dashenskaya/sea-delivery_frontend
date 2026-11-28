export interface SeaRoute {
  id: number;
  name: string;
  departurePort: string;
  arrivalPort: string;
  distanceNauticalMiles: number;
  averagePortDelayHours: number;
  description: string;
  imageUrl: string | null;
  videoUrl: string | null;
  likesCount: number;
  isCreator?: boolean;
  isLiked?: boolean;
}

export interface DistanceFilter { min: number; max: number }
export const MAX_DISTANCE = 16000;

export function filterRoutes(routes: readonly SeaRoute[], filter: DistanceFilter): SeaRoute[] {
  return routes.filter(route => route.distanceNauticalMiles >= filter.min && route.distanceNauticalMiles <= filter.max);
}

// За последней записью следует первая, как в ленте предыдущих лабораторных.
export function nextRouteId(routes: readonly SeaRoute[], currentId: number): number | undefined {
  if (routes.length === 0) return undefined;
  const index = routes.findIndex(route => route.id === currentId);
  return routes[(index + 1) % routes.length].id;
}
