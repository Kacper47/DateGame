import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { gameApi } from '../../api/endpoints';

const COUNT_FROM = 3;
const STEP_MS = 700;

/**
 * Shows 3-2-1, then starts a ranked game and opens it. The game is created only after the
 * countdown, because the server starts the clock at that moment.
 * Shared by the ranked page and the result screen ("Play again").
 */
export function useStartGame() {
  const navigate = useNavigate();
  const [starting, setStarting] = useState(null); // range id while starting
  const [countdown, setCountdown] = useState(null);
  const [error, setError] = useState(null);
  const timers = useRef([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const start = (range) => {
    setStarting(range);
    setError(null);
    setCountdown(COUNT_FROM);
    for (let n = COUNT_FROM - 1; n >= 1; n -= 1) {
      timers.current.push(setTimeout(() => setCountdown(n), (COUNT_FROM - n) * STEP_MS));
    }
    timers.current.push(setTimeout(async () => {
      try {
        const game = await gameApi.start(range);
        navigate(`/ranked/games/${game.gameId}`);
      } catch (e) {
        setError(e);
      } finally {
        setCountdown(null);
        setStarting(null);
      }
    }, COUNT_FROM * STEP_MS));
  };

  return { start, starting, countdown, error };
}
