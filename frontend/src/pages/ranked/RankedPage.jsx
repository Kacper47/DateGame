import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import './Ranked.css';
import Countdown from '../../components/Countdown/Countdown';
import LeaderboardTable from '../../components/LeaderboardTable/LeaderboardTable';
import { leaderboardApi } from '../../api/endpoints';
import { useStartGame } from './useStartGame';
import { useAuth } from '../../auth/AuthContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { errorMessage, fill } from '../../i18n/format';
import { RANKED_QUESTION_COUNT, RANKED_RANGES, WRONG_ANSWER_PENALTY_MS } from '../../utils/constants';
import { rangeLabel } from '../../utils/dateUtils';

export default function RankedPage() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const { start, starting, countdown, error } = useStartGame();

  return (
    <section>
      <div className="ranked-header">
        <p className="eyebrow">{t.rankedModeClassic}</p>
        <h1>{t.rankedTitle}</h1>
        <p className="lead">
          {fill(t.rankedRules, { count: RANKED_QUESTION_COUNT, penalty: WRONG_ANSWER_PENALTY_MS / 1000 })}
        </p>
      </div>
      {error && <p className="error">{errorMessage(error, t)}</p>}

      <div className="range-grid">
        {RANKED_RANGES.map((range, i) => (
          <article key={range.id} className="card range-card">
            <div className="range-card-top">
              <h2>{rangeLabel(range.id)}</h2>
              <span className="badge">{i === 0 ? t.rangeRecent : t.rangeWide}</span>
            </div>
            {user ? (
              <button
                type="button"
                className="button"
                disabled={starting !== null}
                onClick={() => start(range.id)}
              >
                {starting === range.id ? t.starting : `▶ ${t.play}`}
              </button>
            ) : (
              <Link className="button" to="/login" state={{ from: '/ranked' }}>{t.loginToPlay}</Link>
            )}
            <h3>{t.top5}</h3>
            <TopFive range={range.id} />
            <Link to={`/leaderboard?range=${range.id}`}>{t.fullLeaderboard} →</Link>
          </article>
        ))}
      </div>
      <Countdown value={countdown} />
    </section>
  );
}

function TopFive({ range }) {
  const { t } = useLanguage();
  const [entries, setEntries] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    leaderboardApi
      .get(range, 'ALL', 5)
      .then((data) => active && setEntries(data.entries))
      .catch((e) => active && setError(e));
    return () => {
      active = false;
    };
  }, [range]);

  if (error) return <p className="error">{errorMessage(error, t)}</p>;
  if (!entries) return <p className="muted">{t.loading}</p>;
  return <LeaderboardTable entries={entries} compact />;
}
