import { Link } from 'react-router';
import { useLanguage } from '../i18n/LanguageContext';

export default function HomePage() {
  const { t } = useLanguage();

  return (
    <section className="home">
      <h1>{t.homeTitle}</h1>
      <p className="lead">{t.homeIntro}</p>
      <div className="range-grid">
        <article className="card">
          <h2>{t.navTraining}</h2>
          <p className="muted">{t.homeTrainingText}</p>
          <Link className="button" to="/training">{t.goTraining}</Link>
        </article>
        <article className="card">
          <h2>{t.rankedTitle}</h2>
          <p className="muted">{t.homeRankedText}</p>
          <Link className="button" to="/ranked">{t.goRanked}</Link>
        </article>
      </div>
    </section>
  );
}
