import { useState } from 'react';
import './TrainingPage.css';
import RevealTraining from './RevealTraining';
import TimedTraining from './TimedTraining';
import YearFields from './YearFields';
import { validateYears } from './years';
import { useLanguage } from '../../i18n/LanguageContext';
import { fill } from '../../i18n/format';
import { WRONG_ANSWER_PENALTY_MS } from '../../utils/constants';

/** Step 1: settings. Step 2: the chosen mode, full screen. */
export default function TrainingPage() {
  const { t } = useLanguage();
  const [fromText, setFromText] = useState('2000');
  const [toText, setToText] = useState('2030');
  const [mode, setMode] = useState('reveal'); // 'reveal' | 'timed'
  const [questionCount, setQuestionCount] = useState(10);
  const [run, setRun] = useState(0); // 0 = settings screen; a new number starts a fresh round

  const years = validateYears(fromText, toText, t);
  const backToSettings = () => setRun(0);

  if (run > 0 && mode === 'reveal') {
    return (
      <RevealTraining
        minYear={years.minYear}
        maxYear={years.maxYear}
        onYearsChange={(from, to) => {
          setFromText(String(from));
          setToText(String(to));
        }}
        onExit={backToSettings}
      />
    );
  }
  if (run > 0 && mode === 'timed') {
    return (
      <TimedTraining
        key={run}
        minYear={years.minYear}
        maxYear={years.maxYear}
        questionCount={questionCount}
        onPlayAgain={() => setRun((r) => r + 1)}
        onExit={backToSettings}
      />
    );
  }

  return (
    <section className="training-setup">
      <h1>{t.trainingTitle}</h1>
      <p className="muted">{t.homeTrainingText}</p>
      <div className="card settings">
        <YearFields
          fromText={fromText}
          toText={toText}
          onFromChange={setFromText}
          onToChange={setToText}
          error={years.error}
        />

        <fieldset className="mode-choice">
          <legend>{t.trainingMode}</legend>
          <ModeTile
            checked={mode === 'reveal'}
            onChange={() => setMode('reveal')}
            icon="🗓️"
            title={t.modeReveal}
            hint={t.modeRevealHint}
          />
          <ModeTile
            checked={mode === 'timed'}
            onChange={() => setMode('timed')}
            icon="⏱️"
            title={t.modeTimed}
            hint={fill(t.modeTimedHint, { penalty: WRONG_ANSWER_PENALTY_MS / 1000 })}
          />
        </fieldset>

        {mode === 'timed' && (
          <label className="field">
            <span>{t.dateCount}: {questionCount}</span>
            <input
              type="range"
              min="1"
              max="30"
              value={questionCount}
              onChange={(e) => setQuestionCount(Number(e.target.value))}
            />
          </label>
        )}

        <button type="button" className="button" disabled={Boolean(years.error)} onClick={() => setRun(1)}>
          {t.start}
        </button>
      </div>
    </section>
  );
}

/** A radio button drawn as a clickable tile. */
function ModeTile({ checked, onChange, icon, title, hint }) {
  return (
    <label className={checked ? 'mode-tile checked' : 'mode-tile'}>
      <input type="radio" name="mode" checked={checked} onChange={onChange} />
      <span className="mode-tile-icon" aria-hidden="true">{icon}</span>
      <strong>{title}</strong>
      <span className="muted">{hint}</span>
    </label>
  );
}
