import { Navbar } from 'react-bootstrap';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store';
import { authStarted, authFailed, loggedOut } from '../store/authSlice';
import { logout, TOKEN_KEY } from '../api/auth';
import { apiError, setApiAuthenticated } from '../api';
import { mockOnly } from '../deployment';

export function BottomNavigation() {
  const user = useAppSelector(state => state.auth.user);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  async function exit() {
    dispatch(authStarted());
    try {
      await logout();
      localStorage.removeItem(TOKEN_KEY);
      setApiAuthenticated(false);
      dispatch(loggedOut());
      navigate('/sea_routes/catalog');
    } catch (error) { dispatch(authFailed(apiError(error))); }
  }
  return <Navbar as="nav" className={mockOnly ? 'bottom-nav mock-nav' : 'bottom-nav'} aria-label="Основная навигация">
    <NavLink to="/sea_routes/feed" aria-label="Лента" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
      <span className="nav-icon">⌂</span><span>Лента</span>
    </NavLink>
    {!mockOnly && (user ? <NavLink to="/sea_routes/add" aria-label="Добавить" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
      <span className="nav-icon">＋</span><span>Добавить</span>
    </NavLink> : <button className="nav-item" disabled><span className="nav-icon">＋</span><span>Добавить</span></button>)}
    <NavLink to="/sea_routes/catalog" aria-label="Каталог" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
      <span className="nav-icon">▦</span><span>Каталог</span>
    </NavLink>
    {!mockOnly && (user ? <button className="nav-item" aria-label="Выход" onClick={() => { void exit(); }}><span className="nav-icon">⇥</span><span>Выход</span></button>
      : <NavLink to="/login" aria-label="Вход" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}><span className="nav-icon">⇥</span><span>Вход</span></NavLink>)}
  </Navbar>;
}
