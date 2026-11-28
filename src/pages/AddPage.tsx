import { useEffect, useState, type FormEvent } from 'react';
import { Button, Form } from 'react-bootstrap';
import { Navigate, useNavigate } from 'react-router-dom';
import { BottomNavigation } from '../components/BottomNavigation';
import { RequestStatus } from '../components/RequestStatus';
import { RouteImage } from '../components/RouteMedia';
import { useAppDispatch, useAppSelector } from '../store';
import { createSeaRouteDraft, fetchSeaRouteDraft, publishSeaRoute } from '../store/seaRoutesSlice';

function usePreview(file: File | null) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!file) { setUrl(null); return; }
    const url = URL.createObjectURL(file); setUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return url;
}
export function AddPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const user = useAppSelector(state => state.auth.user);
  const { draft, loading } = useAppSelector(state => state.seaRoutes);
  const [name, setName] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [video, setVideo] = useState<File | null>(null);
  const imagePreview = usePreview(image);
  const videoPreview = usePreview(video);
  useEffect(() => {
    document.title = 'Добавление морского маршрута';
    if (!user) return;
    const request = dispatch(fetchSeaRouteDraft()); return () => request.abort();
  }, [dispatch, user]);
  async function create(event: FormEvent) {
    event.preventDefault();
    if (image && video) await dispatch(createSeaRouteDraft({ name: name.trim(), image, video }));
  }
  async function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    try {
      const route = await dispatch(publishSeaRoute({
        description: String(data.get('description')).trim(),
        distance_nautical_miles: Number(data.get('distance')),
        average_port_delay_hours: Number(data.get('delay')),
      })).unwrap();
      navigate(`/sea_routes/feed?sea_route_id=${route.id}`);
    } catch { /* Сообщение об ошибке отображается из Redux. */ }
  }
  if (!user) return <Navigate to="/login" replace />;
  return <main className="phone standard-page">
    <header className="page-header">Морские маршруты</header>
    <section className="page-content">
      <h1 className="page-title">Добавление маршрута</h1>
      {!draft ? <Form className="route-form route-form-media" onSubmit={create}>
        <div className="media-field"><label className="media-title" htmlFor="video">Видео</label>
          <video className="media-video-preview" src={videoPreview ?? undefined} controls muted />
          <input className="media-file-input-visible" id="video" type="file" accept="video/*" required onChange={event => setVideo(event.target.files?.[0] ?? null)} /></div>
        <div className="media-field"><label className="media-title" htmlFor="image">Фото</label>
          <RouteImage src={imagePreview} alt="Предпросмотр маршрута" className="media-photo-preview" />
          <input className="media-file-input-visible" id="image" type="file" accept="image/*" required onChange={event => setImage(event.target.files?.[0] ?? null)} /></div>
        <div className="form-group"><label htmlFor="name">Название маршрута</label>
          <input id="name" value={name} maxLength={180} required onChange={event => setName(event.target.value)} /></div>
        <Button type="submit" className="primary-action" disabled={loading || !name.trim()}>Далее</Button>
      </Form> : <Form className="route-form" onSubmit={publish}>
        <h2 className="draft-title">{draft.name}</h2>
        <RouteImage src={draft.imageUrl} alt={draft.name} className="media-photo-preview" />
        <div className="form-group"><label htmlFor="description">Описание</label><textarea id="description" name="description" required defaultValue={draft.description} /></div>
        <div className="form-group"><label htmlFor="distance">Расстояние маршрута, мор. мили</label><input id="distance" name="distance" type="number" min="1" step="1" required /></div>
        <div className="form-group"><label htmlFor="delay">Средняя задержка в портах, ч</label><input id="delay" name="delay" type="number" min="0" step="1" required /></div>
        <Button type="submit" className="primary-action" disabled={loading}>Опубликовать</Button>
      </Form>}
    </section>
    <BottomNavigation /><RequestStatus />
  </main>;
}
