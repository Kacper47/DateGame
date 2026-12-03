import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import LeaderboardTable from '../components/LeaderboardTable/LeaderboardTable';
import { leaderboardApi } from '../api/endpoints';
import { useLanguage } from '../i18n/LanguageContext';
import { errorMessage } from '../i18n/format';
import { RANKED_RANGES } from '../utils/constants';
import { rangeLabel } from '../utils/dateUtils';

const PERIODS = ['ALL', 'WEEK'];

export default function LeaderboardPage() {
  const { t } = useLanguage();
  const [params, setParams] = useSearchParams();
  const range = RANKED_RANGES.some((r) => r.id === params.get('range')) ? params.get('range') : RANKED_RANGES[0].id;
  const period = PERIODS.includes(params.get('period')) ? params.get('period') : 'ALL';
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    setData(null);
    setError(null);
    leaderboardApi
      .get(range, period, 50)
      .then((result) => active && setData(result))
      .catch((e) => active && setError(e));
    return () => {
      active = false;
    };
  }, [range, period]);

  const choose = (changes) => setParams({ range, period, ...changes }, { replace: true });

  return (
    <section>
      <p className="eyebrow">{t.rankedModeClassic}</p>
      <h1>{t.leaderboardTitle}</h1>
      <div>
        <div className="tabs" role="tablist">
          {RANKED_RANGES.map((r) => (
            <button
              key={r.id}
              type="button"
              role="tab"
              aria-selected={r.id === range}
              className={r.id === range ? 'tab active' : 'tab'}
              onClick={() => choose({ range: r.id })}
            >
              {rangeLabel(r.id)}
            </button>
          ))}
        </div>
        <div className="tabs" role="tablist">
          {PERIODS.map((p) => (
            <button
              key={p}
              type="button"
              role="tab"
              aria-selected={p === period}
              className={p === period ? 'tab active' : 'tab'}
              onClick={() => choose({ period: p })}
            >
              {p === 'ALL' ? t.periodAll : t.periodWeek}
            </button>
          ))}
        </div>
      </div>
      {period === 'WEEK' && <p className="muted small">{t.weekHint}</p>}

      {error && <p className="error">{errorMessage(error, t)}</p>}
      {!error && !data && <p className="muted">{t.loading}</p>}
      {data && (
        <div className="card table-card">
          <LeaderboardTable entries={data.entries} />
        </div>
      )}
    </section>
  );
}
