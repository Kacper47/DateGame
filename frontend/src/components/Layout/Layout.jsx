import { NavLink, Outlet, useNavigate } from 'react-router';
import './Layout.css';
import LanguageToggle from '../LanguageToggle/LanguageToggle';
import Logo from '../Logo/Logo';
import { useAuth } from '../../auth/AuthContext';
import { useLanguage } from '../../i18n/LanguageContext';

export default function Layout() {
  const { user, ready, logout } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="app">
      <header className="topbar">
        <Logo />
        <nav className="nav">
          <NavLink to="/training">{t.navTraining}</NavLink>
          <NavLink to="/ranked">{t.navRanked}</NavLink>
          <NavLink to="/leaderboard">{t.navLeaderboard}</NavLink>
        </nav>
        <div className="account">
          {ready && user && (
            <>
              <NavLink to="/profile" className="account-name" data-initial={user.username[0].toUpperCase()}>{user.username}</NavLink>
              <button type="button" className="link-button" onClick={handleLogout}>{t.logout}</button>
            </>
          )}
          {ready && !user && (
            <>
              <NavLink to="/login">{t.navLogin}</NavLink>
              <NavLink to="/register" className="button-small">{t.navRegister}</NavLink>
            </>
          )}
          <LanguageToggle />
        </div>
      </header>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
