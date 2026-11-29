import { Link } from 'react-router';
import { useLanguage } from '../i18n/LanguageContext';

export default function NotFoundPage() {
  const { t } = useLanguage();
  return (
    <section className="card">
      <h1>{t.notFoundTitle}</h1>
      <Link to="/">{t.goHome}</Link>
    </section>
  );
}
