import { Navigate, Route, Routes } from 'react-router-dom';
import { CatalogPage } from './pages/CatalogPage';
import { FeedPage } from './pages/FeedPage';
import { LoginPage } from './pages/LoginPage';
import { AddPage } from './pages/AddPage';
import { useAppSelector } from './store';
import { useEffect } from 'react';

export function App() {
  const busy = useAppSelector(state => state.auth.loading || state.seaRoutes.loading);
  const error = useAppSelector(state => state.auth.error);
  const path = window.location.pathname;
  useEffect(() => { document.body.style.cursor = busy ? 'progress' : ''; }, [busy]);
  return <><div className="application-content" inert={busy} aria-busy={busy}><Routes>
    <Route path="/sea_routes/catalog" element={<CatalogPage />} />
    <Route path="/sea_routes/feed" element={<FeedPage />} />
    <Route path="/sea_routes/add" element={<AddPage />} />
    <Route path="/login" element={<LoginPage />} />
    <Route path="/catalog" element={<Navigate to="/sea_routes/catalog" replace />} />
    <Route path="/feed" element={<Navigate to="/sea_routes/feed" replace />} />
    <Route path="*" element={<Navigate to="/sea_routes/catalog" replace />} />
  </Routes></div>{error && path !== '/login' && <div className="auth-error" role="alert">{error}</div>}</>;
}
