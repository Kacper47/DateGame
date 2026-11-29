import { useState } from 'react';
import { useNavigate } from 'react-router';
import { gameApi } from '../../api/endpoints';

/** Starts a ranked game and opens it. Shared by this page and the result screen ("Play again"). */
export function useStartGame() {
  const navigate = useNavigate();
  const [starting, setStarting] = useState(null);
  const [error, setError] = useState(null);

  const start = async (range) => {
    setStarting(range);
    setError(null);
    try {
      const game = await gameApi.start(range);
      navigate(`/ranked/games/${game.gameId}`);
    } catch (e) {
      setError(e);
    } finally {
      setStarting(null);
    }
  };
  return { start, starting, error };
}
