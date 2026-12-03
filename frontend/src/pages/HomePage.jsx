import { Link } from 'react-router';
import './HomePage.css';
import { useLanguage } from '../i18n/LanguageContext';
import { fill } from '../i18n/format';
import { RANKED_QUESTION_COUNT, WRONG_ANSWER_PENALTY_MS } from '../utils/constants';

export default function HomePage() {
  const { t } = useLanguage();

  return (
    <section className="home">
      <div className="hero">
        <p className="eyebrow">{t.homeEyebrow}</p>
        <h1>{t.homeTitle}</h1>
        <p className="lead">{t.homeIntro}</p>
      </div>

      <div className="range-grid">
        <article className="card mode-card">
          <span className="mode-icon" aria-hidden="true">🎯</span>
          <h2>{t.navTraining}</h2>
          <p className="muted">{t.homeTrainingText}</p>
          <Link className="button" to="/training">{t.goTraining}</Link>
        </article>
        <article className="card mode-card">
          <span className="mode-icon" aria-hidden="true">🏆</span>
          <h2>{t.rankedTitle}</h2>
          <p className="muted">
            {t.homeRankedText}{' '}
            {fill(t.rankedRules, { count: RANKED_QUESTION_COUNT, penalty: WRONG_ANSWER_PENALTY_MS / 1000 })}
          </p>
          <Link className="button" to="/ranked">{t.goRanked}</Link>
        </article>
      </div>
    </section>
  );
}
