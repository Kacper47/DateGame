import './CalendarPage.css';
import { ENGLISH_MONTHS, POLISH_MONTHS } from '../../utils/constants';
import { formatDate } from '../../utils/dateUtils';
import { useLanguage } from '../../i18n/LanguageContext';

/**
 * A date on a calendar page: day, month and year in one line and the same size, because every
 * part matters for finding the weekday. Without a date the parts show question marks.
 * A new date "drops in".
 */
export default function CalendarPage({ date, size = 'large' }) {
  const { language } = useLanguage();
  const months = language === 'PL' ? POLISH_MONTHS : ENGLISH_MONTHS;
  const key = date ? `${date.year}-${date.month}-${date.day}` : 'empty';

  return (
    <div
      key={key}
      className={`calendar-page ${size}${date ? '' : ' empty'}`}
      role="img"
      aria-label={date ? formatDate(date, language) : '?'}
    >
      <div className="calendar-page-top" aria-hidden="true">
        <span />
        <span />
      </div>
      <div className="calendar-page-date" aria-hidden="true">
        <span className="part">{date ? date.day : '??'}</span>
        <span className="part month">{date ? months[date.month].name : '???'}</span>
        <span className="part">{date ? date.year : '????'}</span>
      </div>
    </div>
  );
}
