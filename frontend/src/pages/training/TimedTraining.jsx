import { useEffect, useRef, useState } from 'react';
import DayPicker from '../../components/DayPicker/DayPicker';
import { useLanguage } from '../../i18n/LanguageContext';
import { fill } from '../../i18n/format';
import { formatDate, getDayOfWeek, getRandomDate } from '../../utils/dateUtils';
import { formatDuration } from '../../utils/timer';
import { WRONG_ANSWER_PENALTY_MS } from '../../utils/constants';

const FEEDBACK_MS = 700;

/** A timed round played fully in the browser. Nothing is sent to the server. */
export default function TimedTraining({ minYear, maxYear, questionCount, onPlayAgain, onExit }) {
  const { t, language } = useLanguage();
  const [questions] = useState(() =>
    Array.from({ length: questionCount }, () => getRandomDate(minYear, maxYear)),
  );
  const startedAt = useRef(Date.now());
  const [current, setCurrent] = useState(0);
  const [wrong, setWrong] = useState(0);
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
    setWrong(wrongNow);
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
        <h2>{t.yourTime}: {formatDuration(finishedMs)}</h2>
        <p>{t.correctAnswers}: {questions.length - wrong} / {questions.length}</p>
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
        <button type="button" className="link-button" onClick={onExit}>{t.quit}</button>
        <span>{fill(t.questionProgress, { n: current + 1, total: questions.length })}</span>
        <span className="clock">{t.time}: {formatDuration(elapsed)}</span>
      </div>
      {feedback && feedback.picked !== feedback.correct && <p className="penalty">+{WRONG_ANSWER_PENALTY_MS / 1000} s</p>}
      <h2 className="question-date">{formatDate(questions[current], language)}</h2>
      <p className="muted">{t.whatDay}</p>
      <DayPicker onPick={handlePick} feedback={feedback} />
    </section>
  );
}
