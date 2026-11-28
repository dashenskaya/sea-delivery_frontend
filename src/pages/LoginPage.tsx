import { useEffect, useState, type FormEvent } from 'react';
import { Button, Form } from 'react-bootstrap';
import { Navigate } from 'react-router-dom';
import { BottomNavigation } from '../components/BottomNavigation';
import { RequestStatus } from '../components/RequestStatus';
import { login, TOKEN_KEY } from '../api/auth';
import { apiError, setApiAuthenticated } from '../api';
import { useAppDispatch, useAppSelector } from '../store';
import { authStarted, authSucceeded, authFailed } from '../store/authSlice';

export function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const { user, loading, error } = useAppSelector(state => state.auth);
  const dispatch = useAppDispatch();
  useEffect(() => { document.title = 'Вход · Морские маршруты'; }, []);
  async function submit(event: FormEvent) {
    event.preventDefault();
    dispatch(authStarted());
    try {
      const { data } = await login(username.trim(), password);
      localStorage.setItem(TOKEN_KEY, data.access_token);
      setApiAuthenticated(true);
      dispatch(authSucceeded({ id: data.user_id, login: data.login }));
    } catch (error) { dispatch(authFailed(apiError(error))); }
  }
  if (user) return <Navigate to="/sea_routes/feed" replace />;
  return <main className="phone standard-page">
    <header className="page-header">Морские маршруты</header>
    <section className="page-content">
      <h1 className="page-title">Вход</h1>
      <Form className="route-form" onSubmit={submit}>
        <div className="form-group"><label htmlFor="login">Логин</label>
          <input id="login" value={username} onChange={event => setUsername(event.target.value)} autoComplete="username" required maxLength={25} /></div>
        <div className="form-group"><label htmlFor="password">Пароль</label>
          <input id="password" type="password" value={password} onChange={event => setPassword(event.target.value)} autoComplete="current-password" required /></div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <Button className="primary-action" type="submit" disabled={loading}>Войти</Button>
      </Form>
    </section>
    <BottomNavigation /><RequestStatus />
  </main>;
}
