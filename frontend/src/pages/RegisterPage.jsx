import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { useAuth } from '../auth/AuthContext';
import { useLanguage } from '../i18n/LanguageContext';
import { errorMessage } from '../i18n/format';

// The same rules as RegisterRequest on the backend; the server checks them again.
const USERNAME_PATTERN = /^[A-Za-z0-9_]{3,20}$/;
const PASSWORD_MIN = 8;
const PASSWORD_MAX = 30;

function validate({ username, password, repeated }, t) {
  const errors = {};
  if (!USERNAME_PATTERN.test(username)) errors.username = t.usernameRule;
  if (password.length < PASSWORD_MIN || password.length > PASSWORD_MAX) errors.password = t.passwordRule;
  if (repeated !== password) errors.repeated = t.passwordsDiffer;
  return errors;
}

export default function RegisterPage() {
  const { user, register } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '', repeated: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [sending, setSending] = useState(false);

  if (user && !sending) return <Navigate to="/profile" replace />;

  const update = (field) => (event) => setForm({ ...form, [field]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    const found = validate(form, t);
    setErrors(found);
    setFormError(null);
    if (Object.keys(found).length > 0) return;

    setSending(true);
    try {
      await register(form.username, form.password);
      navigate('/ranked', { replace: true }); // registering also logs in
    } catch (e) {
      if (e.status === 409) setErrors({ username: t.usernameTaken });
      else if (e.status === 400) setErrors(validate(form, t));
      else setFormError(errorMessage(e, t));
      setSending(false);
    }
  };

  return (
    <section className="card form-card">
      <h1>{t.registerTitle}</h1>
      <form onSubmit={handleSubmit} className="form" noValidate>
        <Field
          name="username"
          label={t.username}
          autoComplete="username"
          value={form.username}
          onChange={update('username')}
          hint={t.usernameRule}
          error={errors.username}
        />
        <Field
          name="password"
          type="password"
          label={t.password}
          autoComplete="new-password"
          value={form.password}
          onChange={update('password')}
          hint={t.passwordRule}
          error={errors.password}
        />
        <Field
          name="repeated"
          type="password"
          label={t.repeatPassword}
          autoComplete="new-password"
          value={form.repeated}
          onChange={update('repeated')}
          error={errors.repeated}
        />
        {formError && <p className="error" role="alert">{formError}</p>}
        <button type="submit" className="button" disabled={sending}>{t.registerButton}</button>
      </form>
      <p className="muted">
        {t.haveAccount} <Link to="/login">{t.navLogin}</Link>
      </p>
    </section>
  );
}

/** An input with its label and a hint that turns into the error message. */
function Field({ name, label, hint, error, type = 'text', ...inputProps }) {
  const id = `register-${name}`;
  const message = error ?? hint;
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        name={name}
        type={type}
        aria-invalid={Boolean(error)}
        aria-describedby={message ? `${id}-hint` : undefined}
        {...inputProps}
      />
      {message && (
        <small id={`${id}-hint`} className={error ? 'error' : 'muted'}>{message}</small>
      )}
    </div>
  );
}
