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
          <label>
            <input type="radio" name="mode" checked={mode === 'reveal'} onChange={() => setMode('reveal')} />
            <strong>{t.modeReveal}</strong>
            <span className="muted">{t.modeRevealHint}</span>
          </label>
          <label>
            <input type="radio" name="mode" checked={mode === 'timed'} onChange={() => setMode('timed')} />
            <strong>{t.modeTimed}</strong>
            <span className="muted">{fill(t.modeTimedHint, { penalty: WRONG_ANSWER_PENALTY_MS / 1000 })}</span>
          </label>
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
