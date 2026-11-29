import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router';
import './Ranked.css';
import DayPicker from '../../components/DayPicker/DayPicker';
import { gameApi } from '../../api/endpoints';
import { useLanguage } from '../../i18n/LanguageContext';
import { errorMessage, fill } from '../../i18n/format';
import { formatDate, parseIsoDate, rangeLabel } from '../../utils/dateUtils';
import { formatDuration } from '../../utils/timer';
import { ENGLISH_DAYS, POLISH_DAYS, WRONG_ANSWER_PENALTY_MS } from '../../utils/constants';
import { useStartGame } from './useStartGame';

const FEEDBACK_MS = 700;

/** Time already "spent" on answered questions, the way the server counts it. */
function spentMs(answered) {
  return answered.reduce(
    (sum, q) => sum + q.answerTimeMs + (q.correct ? 0 : WRONG_ANSWER_PENALTY_MS),
    0,
  );
}

/**
 * One ranked game. The server measures the time and checks the answers; the clock shown here is only
 * a local estimate. Reloading the page continues the game where it was.
 */
export default function RankedGamePage() {
  const { gameId } = useParams();
  // a new game id ("Play again") starts with a fresh state
  return <RankedGame key={gameId} gameId={gameId} />;
}

function RankedGame({ gameId }) {
  const { t, language } = useLanguage();
  const [game, setGame] = useState(null); // GameDetails from the API
  const [error, setError] = useState(null);
  const [question, setQuestion] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [sending, setSending] = useState(false);
  const [spent, setSpent] = useState(0);
  const shownAt = useRef(Date.now());
  const [now, setNow] = useState(Date.now());

  const load = useCallback(async () => {
    setError(null);
    try {
      const details = await gameApi.get(gameId);
      setGame(details);
      setQuestion(details.currentQuestion);
      setSpent(spentMs(details.answered));
      shownAt.current = Date.now();
    } catch (e) {
      setError(e);
    }
  }, [gameId]);

  useEffect(() => {
    load();
  }, [load]);

  const playing = game?.status === 'IN_PROGRESS';
  useEffect(() => {
    if (!playing) return undefined;
    const interval = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(interval);
  }, [playing]);

  const handlePick = async (picked) => {
    setSending(true);
    try {
      const result = await gameApi.answer(gameId, question.position, picked + 1);
      // the server starts timing the next date now, so the local clock does too
      shownAt.current = Date.now();
      setSpent((s) => s + result.answerTimeMs + (result.correct ? 0 : WRONG_ANSWER_PENALTY_MS));
      setFeedback({ picked, correct: result.correctDay - 1 });
      setTimeout(() => {
        setFeedback(null);
        if (result.finished) {
          load(); // the details now contain every answer and the result
        } else {
          setQuestion(result.next);
        }
      }, FEEDBACK_MS);
    } catch (e) {
      if (e.status === 409) {
        load(); // the game was replaced or timed out; the details say which
      } else {
        setError(e);
      }
    } finally {
      setSending(false);
    }
  };

  if (error) {
    return (
      <section className="card">
        <p className="error">{error.status === 404 ? t.gameNotFound : errorMessage(error, t)}</p>
        <Link to="/ranked">{t.backToRanked}</Link>
      </section>
    );
  }
  if (!game) return <p className="muted">{t.loading}</p>;
  if (game.status === 'FINISHED') return <GameResult game={game} />;
  if (game.status === 'ABANDONED') {
    return (
      <section className="card">
        <p>{t.gameInactive}</p>
        <Link to="/ranked">{t.backToRanked}</Link>
      </section>
    );
  }

  const elapsed = spent + (now - shownAt.current);
  return (
    <section className="play">
      <div className="play-info">
        <span>{rangeLabel(game.range)}</span>
        <span>{fill(t.questionProgress, { n: question.position, total: game.questionCount })}</span>
        <span className="clock">{t.time}: {formatDuration(Math.max(elapsed, 0))}</span>
      </div>
      {feedback && feedback.picked !== feedback.correct && <p className="penalty">+{WRONG_ANSWER_PENALTY_MS / 1000} s</p>}
      <h2 className="question-date">{formatDate(parseIsoDate(question.date), language)}</h2>
      <p className="muted">{t.whatDay}</p>
      <DayPicker onPick={handlePick} disabled={sending} feedback={feedback} />
    </section>
  );
}

function GameResult({ game }) {
  const { t, language } = useLanguage();
  const { start, starting, error } = useStartGame();
  const days = language === 'PL' ? POLISH_DAYS : ENGLISH_DAYS;
  const { result } = game;

  return (
    <section className="card result">
      <h1>{t.gameOver}</h1>
      <p className="muted">{t.rankedModeClassic} · {rangeLabel(game.range)}</p>
      <p className="final-time">{formatDuration(result.finalTimeMs)}</p>
      <dl className="result-stats">
        <dt>{t.correctAnswers}</dt>
        <dd>{result.correctCount} / {result.correctCount + result.wrongCount}</dd>
        <dt>{t.playingTime}</dt>
        <dd>{formatDuration(result.durationMs)}</dd>
        <dt>{t.penalties}</dt>
        <dd>+{formatDuration(result.penaltyMs)}</dd>
      </dl>

      <table className="table">
        <thead>
          <tr>
            <th>{t.colDate}</th>
            <th>{t.yourAnswer}</th>
            <th>{t.correctAnswer}</th>
            <th>{t.colTime}</th>
          </tr>
        </thead>
        <tbody>
          {game.answered.map((q) => (
            <tr key={q.position} className={q.correct ? undefined : 'wrong'}>
              <td>{formatDate(parseIsoDate(q.date), language)}</td>
              <td>{q.correct ? '✓ ' : '✗ '}{days[q.answerDay - 1]}</td>
              <td>{days[q.correctDay - 1]}</td>
              <td>{formatDuration(q.answerTimeMs)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {error && <p className="error">{errorMessage(error, t)}</p>}
      <div className="actions">
        <button type="button" className="button" disabled={starting !== null} onClick={() => start(game.range)}>
          {starting ? t.starting : t.playAgain}
        </button>
        <Link className="button secondary" to={`/leaderboard?range=${game.range}`}>{t.navLeaderboard}</Link>
        <Link className="button secondary" to="/ranked">{t.backToRanked}</Link>
      </div>
    </section>
  );
}
