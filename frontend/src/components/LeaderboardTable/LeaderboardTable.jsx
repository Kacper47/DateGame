import { useAuth } from '../../auth/AuthContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { locale } from '../../i18n/format';
import { formatDuration } from '../../utils/timer';
import { MEDALS } from '../../utils/constants';

export default function LeaderboardTable({ entries, compact = false }) {
  const { user } = useAuth();
  const { t, language } = useLanguage();

  if (entries.length === 0) {
    return <p className="muted">{t.noResults}</p>;
  }

  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>{t.colRank}</th>
            <th>{t.colPlayer}</th>
            <th>{t.colTime}</th>
            {!compact && <th>{t.colCorrect}</th>}
            {!compact && <th>{t.colDate}</th>}
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => {
            const mine = user && entry.username.toLowerCase() === user.username.toLowerCase();
            return (
              <tr key={entry.username} className={mine ? 'highlight' : undefined}>
                <td>{MEDALS[entry.rank - 1] ?? entry.rank}</td>
                <td>
                  {entry.username}
                  {mine && <span className="muted"> ({t.you})</span>}
                </td>
                <td><strong>{formatDuration(entry.finalTimeMs)}</strong></td>
                {!compact && <td>{entry.correctCount}</td>}
                {!compact && <td className="muted">{new Date(entry.finishedAt).toLocaleDateString(locale(language))}</td>}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
