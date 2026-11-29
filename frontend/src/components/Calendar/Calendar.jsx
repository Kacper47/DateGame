import './Calendar.css';
import {
  ENGLISH_MONTHS,
  POLISH_MONTHS,
  WEEKDAY_HEADERS,
} from '../../utils/constants';
import { daysInMonth, getDayOfWeek } from '../../utils/dateUtils';
import { useLanguage } from '../../i18n/LanguageContext';

export default function Calendar({ date }) {
  const { language } = useLanguage();
  const { day, month, year } = date;
  const months = language === 'PL' ? POLISH_MONTHS : ENGLISH_MONTHS;
  const daysInWeek = WEEKDAY_HEADERS[language];

  // empty cells before the 1st: its day of the week (0 = Monday)
  const offset = getDayOfWeek({ day: 1, month, year });
  const numDays = daysInMonth(year, month);

  const cells = Array(offset)
    .fill(null)
    .concat([...Array(numDays)].map((_, i) => i + 1));

  while (cells.length < 42) {
    cells.push(null);
  }

  return (
    <div className="calendar-wrapper">
      <p className="calendar-title">
        {months[month].fullName} {year}
      </p>
      <div className="calendar-grid">
        {daysInWeek.map((label, i) => (
          <div
            key={`header-${i}`}
            className={`cell underlined header ${i === 6 ? 'red' : ''}`}
          >
            {label}
          </div>
        ))}
        {cells.map((value, i) => {
          let className = 'cell';
          if (value === day) className += ' green';
          else if (i % 7 === 6) className += ' red';
          return <div key={`day-${i}`} className={className}>{value || ''}</div>;
        })}
      </div>
    </div>
  );
}
