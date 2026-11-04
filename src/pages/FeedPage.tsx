import { useEffect } from 'react';
import { Button } from 'react-bootstrap';
import { Link, useSearchParams } from 'react-router-dom';
import { RouteVideo } from '../components/RouteMedia';
import { BottomNavigation } from '../components/BottomNavigation';
import { nextRouteId } from '../entities/seaRoute';
import { seaRoutes } from '../mocks/seaRoutes';

export function FeedPage() {
  const [params, setParams] = useSearchParams();
  const id = params.get('sea_route_id');
  const route = id === null ? seaRoutes[0] : seaRoutes.find(item => String(item.id) === id);
  useEffect(() => { document.title = 'Лента морских маршрутов'; }, []);
  if (!route) return <main className="phone standard-page">
    <header className="page-header">Морские маршруты</header>
    <section className="page-content"><p>Морской маршрут не найден</p><Link to="/sea_routes/catalog">Каталог маршрутов</Link></section>
    <BottomNavigation />
  </main>;
  return <main className="phone feed-page">
    <RouteVideo key={route.id} src={route.videoUrl} poster={route.imageUrl} title={route.name} />
    <header className="feed-header">Морские маршруты</header>
    <aside className="feed-side-panel">
      <div className="like-control" aria-label={`${route.likesCount} отметок нравится`}>
        <span className="heart-outline">♡</span><span className="side-value">{route.likesCount}</span>
      </div>
      <div className="route-parameter"><span className="parameter-icon">↔</span><span className="side-value">{route.distanceNauticalMiles}</span><span className="side-unit">мор. миль</span></div>
      <div className="route-parameter"><span className="parameter-icon">◷</span><span className="side-value">{route.averagePortDelayHours}</span><span className="side-unit">ч</span></div>
      <Button className="next-route" aria-label="Следующий маршрут" onClick={() => {
        const next = nextRouteId(seaRoutes, route.id);
        if (next !== undefined) setParams({ sea_route_id: String(next) });
      }}>↓</Button>
    </aside>
    <section className="feed-info">
      <h1 className="feed-title">{route.departurePort} → {route.arrivalPort}</h1>
      <details key={route.id} className="route-description">
        <summary><span className="description-preview">{route.description}</span><span className="description-toggle" /></summary>
        <p className="description-full">{route.description}</p>
      </details>
    </section>
    <BottomNavigation />
  </main>;
}
