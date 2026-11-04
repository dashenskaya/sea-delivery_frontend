import { Navigate, Route, Routes } from 'react-router-dom';
import { CatalogPage } from './pages/CatalogPage';
import { FeedPage } from './pages/FeedPage';

export function App() {
  return <Routes>
    <Route path="/sea_routes/catalog" element={<CatalogPage />} />
    <Route path="/sea_routes/feed" element={<FeedPage />} />
    <Route path="/catalog" element={<Navigate to="/sea_routes/catalog" replace />} />
    <Route path="/feed" element={<Navigate to="/sea_routes/feed" replace />} />
    <Route path="*" element={<Navigate to="/sea_routes/catalog" replace />} />
  </Routes>;
}
