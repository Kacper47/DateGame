import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { useAuth } from '../auth/AuthContext';
import { useLanguage } from '../i18n/LanguageContext';
import { errorMessage } from '../i18n/format';

export default function LoginPage() {
  const { user, login } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);

  if (user && !sending) return <Navigate to="/profile" replace />;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSending(true);
    setError(null);
    try {
      await login(username.trim(), password);
      navigate(state?.from ?? '/ranked', { replace: true });
    } catch (e) {
      setError(e.status === 401 ? t.invalidCredentials : errorMessage(e, t));
      setSending(false);
    }
  };

  return (
    <section className="card form-card">
      <h1>{t.loginTitle}</h1>
      {state?.required && <p className="muted">{t.loginRequired}</p>}
      <form onSubmit={handleSubmit} className="form">
        <label className="field">
          <span>{t.username}</span>
          <input
            name="username"
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </label>
        <label className="field">
          <span>{t.password}</span>
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" className="button" disabled={sending}>{t.loginButton}</button>
      </form>
      <p className="muted">
        {t.noAccount} <Link to="/register">{t.navRegister}</Link>
      </p>
    </section>
  );
}
