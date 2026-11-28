import { Spinner } from 'react-bootstrap';
import { useAppSelector } from '../store';
import { mockOnly } from '../deployment';

export function RequestStatus() {
  const { loading, error, source } = useAppSelector(state => state.seaRoutes);
  const authLoading = useAppSelector(state => state.auth.loading);
  return <>
    {source === 'mock' && <p className="data-notice" role="status">{mockOnly ? 'Демонстрационные маршруты' : 'Сервис недоступен. Демонстрационные маршруты'}</p>}
    {error && <p className="request-error" role="alert">{error}</p>}
    {(loading || authLoading) && <div className="loading-overlay" role="status" aria-live="polite">
      <Spinner animation="border" /><span>Загрузка…</span>
    </div>}
  </>;
}
