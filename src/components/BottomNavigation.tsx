import { Navbar } from 'react-bootstrap';
import { NavLink } from 'react-router-dom';

export function BottomNavigation() {
  return <Navbar as="nav" className="bottom-nav" aria-label="Основная навигация">
    <NavLink to="/sea_routes/feed" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
      <span className="nav-icon">⌂</span><span>Лента</span>
    </NavLink>
    <button className="nav-item" disabled><span className="nav-icon">＋</span><span>Добавить</span></button>
    <NavLink to="/sea_routes/catalog" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
      <span className="nav-icon">▦</span><span>Каталог</span>
    </NavLink>
    <button className="nav-item" disabled><span className="nav-icon">⇥</span><span>Войти</span></button>
  </Navbar>;
}
