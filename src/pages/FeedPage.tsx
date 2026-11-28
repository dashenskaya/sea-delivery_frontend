import { useEffect } from 'react';
import { Button } from 'react-bootstrap';
import { Link, useSearchParams } from 'react-router-dom';
import { RouteVideo } from '../components/RouteMedia';
import { BottomNavigation } from '../components/BottomNavigation';
import { RequestStatus } from '../components/RequestStatus';
import { useAppDispatch, useAppSelector } from '../store';
import { fetchSeaRouteFeed, setSeaRouteLike } from '../store/seaRoutesSlice';

// Разметка sea_routes_feed.html из ЛР1, перенесённая в JSX.
export function FeedPage() {
  const [params, setParams] = useSearchParams();
  const id = params.get('sea_route_id');
  const dispatch = useAppDispatch();
  const { feed: route, loading } = useAppSelector(state => state.seaRoutes);
  const user = useAppSelector(state => state.auth.user);
  useEffect(() => {
    const request = dispatch(fetchSeaRouteFeed(id === null ? {} : { sea_route_id: Number(id) }));
    return () => request.abort();
  }, [dispatch, id, user]);
  useEffect(() => { document.title = 'Лента морских маршрутов'; }, []);
  if (!route) return <main className="phone standard-page">
    <header className="page-header">Морские маршруты</header>
    <section className="page-content">{!loading && <p>Морской маршрут не найден</p>}<Link to="/sea_routes/catalog">Каталог маршрутов</Link></section>
    <BottomNavigation />
    <RequestStatus />
  </main>;
  return <main className="phone feed-page">
    <RouteVideo key={route.id} src={route.videoUrl} poster={route.imageUrl} title={route.name} />
    <header className="feed-header">Морские маршруты</header>
    <aside className="feed-side-panel">
      <button className="like-control" disabled={!user} aria-label={route.isLiked ? 'Снять лайк' : 'Поставить лайк'} aria-pressed={!!route.isLiked}
        onClick={() => { void dispatch(setSeaRouteLike({ id: route.id, value: route.isLiked ? 0 : 1 })); }}>
        <span className="heart-outline">{route.isLiked ? '♥' : '♡'}</span><span className="side-value">{route.likesCount}</span>
      </button>
      <div className="route-parameter"><span className="parameter-icon">↔</span><span className="side-value">{route.distanceNauticalMiles}</span><span className="side-unit">мор. миль</span></div>
      <div className="route-parameter"><span className="parameter-icon">◷</span><span className="side-value">{route.averagePortDelayHours}</span><span className="side-unit">ч</span></div>
      <Button className="next-route" aria-label="Следующий маршрут" onClick={() => {
        void dispatch(fetchSeaRouteFeed({ sea_route_id: route.id, next: true })).unwrap().then(result => {
          setParams({ sea_route_id: String(result.route.id) });
        }).catch(() => {});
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
    <RequestStatus />
  </main>;
}
