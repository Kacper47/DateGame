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
      <h1>{t.leaderboardTitle}</h1>
      <p className="muted">{t.rankedModeClassic}</p>
      <div className="tabs">
        {RANKED_RANGES.map((r) => (
          <button
            key={r.id}
            type="button"
            className={r.id === range ? 'tab active' : 'tab'}
            onClick={() => choose({ range: r.id })}
          >
            {rangeLabel(r.id)}
          </button>
        ))}
      </div>
      <div className="tabs">
        {PERIODS.map((p) => (
          <button
            key={p}
            type="button"
            className={p === period ? 'tab active' : 'tab'}
            onClick={() => choose({ period: p })}
          >
            {p === 'ALL' ? t.periodAll : t.periodWeek}
          </button>
        ))}
      </div>
      {period === 'WEEK' && <p className="muted small">{t.weekHint}</p>}

      {error && <p className="error">{errorMessage(error, t)}</p>}
      {!error && !data && <p className="muted">{t.loading}</p>}
      {data && <LeaderboardTable entries={data.entries} />}
    </section>
  );
}
