import { Card } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import type { SeaRoute } from '../entities/seaRoute';
import { RouteImage } from './RouteMedia';
import { useAppDispatch, useAppSelector } from '../store';
import { deleteSeaRoute } from '../store/seaRoutesSlice';

export function RouteCard({ route }: { route: SeaRoute }) {
  const dispatch = useAppDispatch();
  const user = useAppSelector(state => state.auth.user);
  return <Card className="route-card">
    <Link className="route-card-link" to={`/sea_routes/feed?sea_route_id=${route.id}`} aria-label={`Подробнее: ${route.name}`}>
    <RouteImage src={route.imageUrl} alt={route.name} className="route-card-image" />
    <div className="route-card-content">
      <div className="route-card-heading">
        <div><h2>{route.departurePort}</h2><p className="route-destination">→ {route.arrivalPort}</p></div>
        <div className="card-like"><span>♡</span><small>{route.likesCount}</small></div>
      </div>
      <p className="route-distance">{route.distanceNauticalMiles} мор. миль</p>
      <span className="route-more">Подробнее →</span>
    </div>
    </Link>
    {user && route.isCreator && <button className="delete-route" onClick={() => { void dispatch(deleteSeaRoute(route.id)); }} aria-label={`Удалить ${route.name}`}>Удалить</button>}
  </Card>;
}
