import { useEffect, useState } from 'react';
import './DateCard.css';
import CalendarPage from '../CalendarPage/CalendarPage';
import { getRandomDate, getDayOfWeek } from '../../utils/dateUtils';
import { ENGLISH_DAYS, POLISH_DAYS } from '../../utils/constants';
import { useLanguage } from '../../i18n/LanguageContext';

/** Free practice card: draw a date, think, reveal. Space draws, Enter reveals. */
export default function DateCard({ minYear, maxYear, onReveal, onResetCalendar }) {
  const { language, t } = useLanguage();
  const [date, setDate] = useState(null);
  const [revealed, setRevealed] = useState(false);
  const days = language === 'PL' ? POLISH_DAYS : ENGLISH_DAYS;

  const draw = () => {
    setDate(getRandomDate(minYear, maxYear));
    setRevealed(false);
    onResetCalendar?.();
  };

  const reveal = () => {
    if (!date || revealed) return;
    setRevealed(true);
    onReveal?.({ date, dayOfWeek: getDayOfWeek(date) });
  };

  useEffect(() => {
    const handleKey = (event) => {
      if (event.target instanceof HTMLInputElement || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === ' ') {
        event.preventDefault(); // also stops a focused button from being clicked a second time
        draw();
      } else if (event.key === 'Enter') {
        event.preventDefault();
        reveal();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  });

  return (
    <div className="date-card">
      <CalendarPage date={date} size="medium" />
      <p className={revealed ? 'day-answer shown' : 'day-answer'} aria-live="polite">
        {revealed ? days[getDayOfWeek(date)] : '?'}
      </p>
      <div className="date-card-actions">
        <div className="date-card-action">
          <button type="button" className="button secondary" onClick={draw}>{t.randomDate}</button>
          <kbd className="keyboard-hint">{t.spaceKey}</kbd>
        </div>
        <div className="date-card-action">
          <button type="button" className="button" onClick={reveal} disabled={!date || revealed}>
            {t.reveal}
          </button>
          <kbd className="keyboard-hint">Enter</kbd>
        </div>
      </div>
    </div>
  );
}
