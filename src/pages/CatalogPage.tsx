import { useEffect, useState } from 'react';
import { DistanceFilter } from '../components/DistanceFilter';
import { RouteCard } from '../components/RouteCard';
import { BottomNavigation } from '../components/BottomNavigation';
import { filterRoutes, MAX_DISTANCE, type DistanceFilter as Filter } from '../entities/seaRoute';
import { seaRoutes } from '../mocks/seaRoutes';

export function CatalogPage() {
  const [filter, setFilter] = useState<Filter>({ min: 0, max: MAX_DISTANCE });
  useEffect(() => { document.title = 'Каталог морских маршрутов'; }, []);
  const routes = filterRoutes(seaRoutes, filter);
  return <main className="phone standard-page">
    <header className="page-header">Морские маршруты</header>
    <section className="page-content catalog-content">
      <h1 className="page-title">Каталог маршрутов</h1>
      <DistanceFilter value={filter} onApply={setFilter} />
      <div className="route-grid">{routes.map(route => <RouteCard key={route.id} route={route} />)}</div>
      {routes.length === 0 && <p role="status">Маршруты не найдены</p>}
    </section>
    <BottomNavigation />
  </main>;
}
