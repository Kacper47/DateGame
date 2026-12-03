import { useState } from 'react';
import DateCard from '../../components/DateCard/DateCard';
import Calendar from '../../components/Calendar/Calendar';
import YearFields from './YearFields';
import { validateYears } from './years';
import { useLanguage } from '../../i18n/LanguageContext';

/** Free practice: draw a date, reveal the day and see it in the month's calendar below. */
export default function RevealTraining({ minYear, maxYear, onYearsChange, onExit }) {
  const { t } = useLanguage();
  const [revealed, setRevealed] = useState(null);
  const [optionsOpen, setOptionsOpen] = useState(false);

  return (
    <section className="play">
      <div className="play-info">
        <button type="button" className="link-button" onClick={onExit}>← {t.quit}</button>
        <span><span className="muted">{t.modeReveal} · </span>{minYear}–{maxYear}</span>
        <button
          type="button"
          className="link-button"
          aria-expanded={optionsOpen}
          onClick={() => setOptionsOpen(!optionsOpen)}
        >
          ⚙ {t.options}
        </button>
        {optionsOpen && (
          <YearsPopover
            minYear={minYear}
            maxYear={maxYear}
            onSave={(from, to) => {
              onYearsChange(from, to);
              setOptionsOpen(false);
            }}
          />
        )}
      </div>

      <div className="reveal-layout">
        <DateCard
          minYear={minYear}
          maxYear={maxYear}
          onResetCalendar={() => setRevealed(null)}
          onReveal={({ date }) => setRevealed(date)}
        />
        {/* the space is kept even when empty, so revealing never moves the buttons */}
        <div className="calendar-slot">
          {revealed && <Calendar date={revealed} />}
        </div>
      </div>
    </section>
  );
}

/** Floats over the page, so opening it does not move the game. */
function YearsPopover({ minYear, maxYear, onSave }) {
  const { t } = useLanguage();
  const [fromText, setFromText] = useState(String(minYear));
  const [toText, setToText] = useState(String(maxYear));
  const years = validateYears(fromText, toText, t);

  return (
    <div className="card options-popover">
      <YearFields
        fromText={fromText}
        toText={toText}
        onFromChange={setFromText}
        onToChange={setToText}
        error={years.error}
      />
      <button
        type="button"
        className="button"
        disabled={Boolean(years.error)}
        onClick={() => onSave(years.minYear, years.maxYear)}
      >
        {t.save}
      </button>
    </div>
  );
}
