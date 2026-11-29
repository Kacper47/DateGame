import './DayPicker.css';
import { ENGLISH_DAYS, POLISH_DAYS } from '../../utils/constants';
import { useLanguage } from '../../i18n/LanguageContext';

/**
 * Seven answer buttons. Days are 0 = Monday ... 6 = Sunday.
 * After an answer pass feedback = { picked, correct } to colour the buttons.
 */
export default function DayPicker({ onPick, disabled, feedback }) {
  const { language } = useLanguage();
  const days = language === 'PL' ? POLISH_DAYS : ENGLISH_DAYS;

  return (
    <div className="day-picker">
      {days.map((name, i) => {
        let className = 'day-button';
        if (feedback) {
          if (i === feedback.correct) className += ' correct';
          else if (i === feedback.picked) className += ' incorrect';
          else className += ' faded';
        }
        return (
          <button
            key={name}
            type="button"
            className={className}
            onClick={() => onPick(i)}
            disabled={disabled || Boolean(feedback)}
          >
            {name}
          </button>
        );
      })}
    </div>
  );
}
