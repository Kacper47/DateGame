import { Navigate, useLocation } from 'react-router';
import { useAuth } from './AuthContext';
import { useLanguage } from '../i18n/LanguageContext';

/** Sends a guest to the login page and back here after logging in. */
export default function RequireAuth({ children }) {
  const { user, ready } = useAuth();
  const { t } = useLanguage();
  const location = useLocation();

  if (!ready) return <p className="muted">{t.loading}</p>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname, required: true }} />;
  return children;
}
