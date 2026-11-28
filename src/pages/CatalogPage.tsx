import { useEffect } from 'react';
import { DistanceFilter } from '../components/DistanceFilter';
import { RouteCard } from '../components/RouteCard';
import { BottomNavigation } from '../components/BottomNavigation';
import { RequestStatus } from '../components/RequestStatus';
import { useAppDispatch, useAppSelector } from '../store';
import { fetchSeaRoutes, setDistanceFilter, applyDistanceFilter } from '../store/seaRoutesSlice';

// Разметка sea_routes_catalog.html из ЛР1, перенесённая в JSX.
export function CatalogPage() {
  const dispatch = useAppDispatch();
  const { filter, routes, loading } = useAppSelector(state => state.seaRoutes);
  const user = useAppSelector(state => state.auth.user);
  useEffect(() => { const request = dispatch(fetchSeaRoutes()); return () => request.abort(); }, [dispatch, user]);
  useEffect(() => { document.title = 'Каталог морских маршрутов'; }, []);
  return <main className="phone standard-page">
    <header className="page-header">Морские маршруты</header>
    <section className="page-content catalog-content">
      <div className="catalog-inner">
        <h1 className="page-title">Каталог маршрутов</h1>
        <DistanceFilter value={filter} onChange={value => dispatch(setDistanceFilter(value))} onApply={() => {
          dispatch(applyDistanceFilter()); void dispatch(fetchSeaRoutes());
        }} />
        <div className="route-grid">{routes.map(route => <RouteCard key={route.id} route={route} />)}</div>
        {!loading && routes.length === 0 && <p role="status">Маршруты не найдены</p>}
      </div>
    </section>
    <BottomNavigation />
    <RequestStatus />
  </main>;
}
