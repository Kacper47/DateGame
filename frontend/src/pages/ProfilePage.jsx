import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { gameApi } from '../api/endpoints';
import { useAuth } from '../auth/AuthContext';
import { useLanguage } from '../i18n/LanguageContext';
import { errorMessage, fill, locale } from '../i18n/format';
import { rangeLabel } from '../utils/dateUtils';
import { formatDuration } from '../utils/timer';

const PAGE_SIZE = 10;

export default function ProfilePage() {
  const { user } = useAuth();
  const { t, language } = useLanguage();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    gameApi.stats().then(setStats).catch(setError);
  }, []);

  return (
    <section>
      <p className="eyebrow">{t.profileTitle}</p>
      <h1>{user.username}</h1>
      <p className="muted">
        {fill(t.memberSince, { date: new Date(user.createdAt).toLocaleDateString(locale(language)) })}
      </p>

      {error && <p className="error">{errorMessage(error, t)}</p>}
      {stats && (
        <>
          <div className="stat-grid">
            <Stat label={t.statsStarted} value={stats.gamesStarted} />
            <Stat label={t.statsFinished} value={stats.gamesFinished} />
            <Stat
              label={t.statsAccuracy}
              value={stats.accuracyPercent === null ? '–' : `${Math.round(stats.accuracyPercent)}%`}
            />
          </div>
          {stats.bestByRange.length > 0 && (
            <>
              <h2>{t.bestTimes}</h2>
              <div className="stat-grid">
                {stats.bestByRange.map((best) => (
                  <Stat key={best.range} label={rangeLabel(best.range)} value={formatDuration(best.bestFinalTimeMs)} />
                ))}
              </div>
            </>
          )}
        </>
      )}

      <h2>{t.history}</h2>
      <GameHistory />
    </section>
  );
}

function Stat({ label, value }) {
  return (
    <div className="card stat">
      <span className="stat-value">{value}</span>
      <span className="muted">{label}</span>
    </div>
  );
}

function GameHistory() {
  const { t, language } = useLanguage();
  const [page, setPage] = useState(0);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    gameApi
      .history(page, PAGE_SIZE)
      .then((result) => active && setData(result))
      .catch((e) => active && setError(e));
    return () => {
      active = false;
    };
  }, [page]);

  if (error) return <p className="error">{errorMessage(error, t)}</p>;
  if (!data) return <p className="muted">{t.loading}</p>;
  if (data.totalElements === 0) {
    return (
      <p className="muted">
        {t.noGames} <Link to="/ranked">{t.goRanked}</Link>
      </p>
    );
  }

  return (
    <>
      <div className="card table-wrap table-card">
      <table className="table">
        <thead>
          <tr>
            <th>{t.colDate}</th>
            <th>{t.colRange}</th>
            <th>{t.colStatus}</th>
            <th>{t.colCorrect}</th>
            <th>{t.colTime}</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {data.content.map((game) => (
            <tr key={game.id}>
              <td>{new Date(game.startedAt).toLocaleString(locale(language), { dateStyle: 'short', timeStyle: 'short' })}</td>
              <td>{rangeLabel(game.range)}</td>
              <td><span className={`status status-${game.status}`}>{t[`status_${game.status}`]}</span></td>
              <td>{game.correctCount ?? '–'}</td>
              <td>{game.finalTimeMs === null ? '–' : formatDuration(game.finalTimeMs)}</td>
              <td>
                {game.status !== 'ABANDONED' && (
                  <Link className={game.status === 'IN_PROGRESS' ? 'button-small' : undefined} to={`/ranked/games/${game.id}`}>
                    {game.status === 'IN_PROGRESS' ? t.continueGame : t.details}
                  </Link>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
      {data.totalPages > 1 && (
        <div className="pager">
          <button type="button" className="button secondary" disabled={page === 0} onClick={() => setPage(page - 1)}>
            {t.previous}
          </button>
          <span>{fill(t.pageOf, { page: page + 1, pages: data.totalPages })}</span>
          <button
            type="button"
            className="button secondary"
            disabled={page + 1 >= data.totalPages}
            onClick={() => setPage(page + 1)}
          >
            {t.next}
          </button>
        </div>
      )}
    </>
  );
}
