import { useEffect, useRef, useState } from 'react';
import DayPicker from '../../components/DayPicker/DayPicker';
import CalendarPage from '../../components/CalendarPage/CalendarPage';
import ProgressDots from '../../components/ProgressDots/ProgressDots';
import { useLanguage } from '../../i18n/LanguageContext';
import { fill } from '../../i18n/format';
import { getDayOfWeek, getRandomDate } from '../../utils/dateUtils';
import { formatDuration } from '../../utils/timer';
import { WRONG_ANSWER_PENALTY_MS } from '../../utils/constants';

const FEEDBACK_MS = 700;

/** A timed round played fully in the browser. Nothing is sent to the server. */
export default function TimedTraining({ minYear, maxYear, questionCount, onPlayAgain, onExit }) {
  const { t } = useLanguage();
  const [questions] = useState(() =>
    Array.from({ length: questionCount }, () => getRandomDate(minYear, maxYear)),
  );
  const startedAt = useRef(Date.now());
  const [current, setCurrent] = useState(0);
  const [results, setResults] = useState([]); // true / false per answered date
  const wrong = results.filter((ok) => !ok).length;
  const [feedback, setFeedback] = useState(null);
  const [now, setNow] = useState(Date.now());
  const [finishedMs, setFinishedMs] = useState(null);

  useEffect(() => {
    if (finishedMs !== null) return undefined;
    const interval = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(interval);
  }, [finishedMs]);

  const handlePick = (picked) => {
    const correct = getDayOfWeek(questions[current]);
    const wrongNow = wrong + (picked === correct ? 0 : 1);
    setResults([...results, picked === correct]);
    setFeedback({ picked, correct });
    setTimeout(() => {
      setFeedback(null);
      if (current + 1 < questions.length) {
        setCurrent(current + 1);
      } else {
        setFinishedMs(Date.now() - startedAt.current + wrongNow * WRONG_ANSWER_PENALTY_MS);
      }
    }, FEEDBACK_MS);
  };

  if (finishedMs !== null) {
    return (
      <section className="card result">
        <p className="eyebrow">{t.modeTimed}</p>
        <h1>{t.yourTime}</h1>
        <p className="final-time">{formatDuration(finishedMs)}</p>
        <p className="muted">{t.correctAnswers}: {questions.length - wrong} / {questions.length}</p>
        <ProgressDots total={questions.length} results={results} />
        <div className="actions">
          <button type="button" className="button" onClick={onPlayAgain}>{t.playAgain}</button>
          <button type="button" className="button secondary" onClick={onExit}>{t.changeSettings}</button>
        </div>
      </section>
    );
  }

  const elapsed = now - startedAt.current + wrong * WRONG_ANSWER_PENALTY_MS;
  return (
    <section className="play">
      <div className="play-info">
        <button type="button" className="link-button" onClick={onExit}>← {t.quit}</button>
        <span>{fill(t.questionProgress, { n: current + 1, total: questions.length })}</span>
        <span className="clock">
          {formatDuration(elapsed)}
          {feedback && feedback.picked !== feedback.correct && (
            <span className="penalty">+{WRONG_ANSWER_PENALTY_MS / 1000} s</span>
          )}
        </span>
      </div>
      <ProgressDots total={questions.length} results={results} />
      <div className="question">
        <CalendarPage date={questions[current]} size="medium" />
        <p className="muted">{t.whatDay}</p>
      </div>
      <DayPicker onPick={handlePick} feedback={feedback} />
    </section>
  );
}
