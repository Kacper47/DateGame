import { useEffect } from 'react';
import './DayPicker.css';
import { ENGLISH_DAYS, POLISH_DAYS } from '../../utils/constants';
import { useLanguage } from '../../i18n/LanguageContext';

/**
 * Seven answer buttons, also on the keyboard: 1 = Monday ... 7 = Sunday.
 * Days are 0 = Monday ... 6 = Sunday. After an answer pass feedback = { picked, correct }.
 */
export default function DayPicker({ onPick, disabled, feedback }) {
  const { language, t } = useLanguage();
  const days = language === 'PL' ? POLISH_DAYS : ENGLISH_DAYS;
  const locked = disabled || Boolean(feedback);

  useEffect(() => {
    if (locked) return undefined;
    const handleKey = (event) => {
      if (event.target instanceof HTMLInputElement || event.metaKey || event.ctrlKey || event.altKey) return;
      const index = Number(event.key) - 1;
      if (Number.isInteger(index) && index >= 0 && index < 7) {
        event.preventDefault();
        onPick(index);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [locked, onPick]);

  return (
    <div className="day-picker-wrap">
      <div className="day-picker">
        {days.map((name, i) => {
          let className = 'day-button';
          if (feedback) {
            if (i === feedback.correct) className += ' correct';
            else if (i === feedback.picked) className += ' incorrect';
            else className += ' faded';
          }
          if (i >= 5) className += ' weekend';
          return (
            <button
              key={name}
              type="button"
              className={className}
              onClick={() => onPick(i)}
              disabled={locked}
            >
              <kbd aria-hidden="true">{i + 1}</kbd>
              <span>{name}</span>
            </button>
          );
        })}
      </div>
      <p className="muted small keyboard-hint">{t.keyboardHint}</p>
    </div>
  );
}
