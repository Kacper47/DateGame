import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import RankedGamePage from './RankedGamePage';
import { gameApi } from '../../api/endpoints';
import { renderPage } from '../../test/render';

vi.mock('../../api/endpoints', () => ({
  gameApi: { get: vi.fn(), answer: vi.fn(), start: vi.fn() },
  leaderboardApi: { get: vi.fn().mockResolvedValue({ entries: [] }) },
}));

const GAME_ID = 'b6c1e7e2-0000-4000-8000-000000000001';

function details(overrides) {
  return {
    id: GAME_ID,
    range: 'RANGE_2000_2030',
    status: 'IN_PROGRESS',
    questionCount: 2,
    startedAt: '2026-11-29T10:00:00Z',
    finishedAt: null,
    result: null,
    answered: [],
    currentQuestion: { position: 1, date: '2024-03-15' },
    ...overrides,
  };
}

describe('RankedGamePage', () => {
  beforeEach(() => vi.clearAllMocks());

  it('sends answers as days 1-7 and shows the result at the end', async () => {
    const finished = details({
      status: 'FINISHED',
      currentQuestion: null,
      result: { correctCount: 1, wrongCount: 1, durationMs: 4200, penaltyMs: 20000, finalTimeMs: 24200 },
      answered: [
        { position: 1, date: '2024-03-15', correctDay: 5, answerDay: 5, correct: true, answerTimeMs: 2000 },
        { position: 2, date: '2000-01-01', correctDay: 6, answerDay: 1, correct: false, answerTimeMs: 2200 },
      ],
    });
    gameApi.get.mockResolvedValueOnce(details()).mockResolvedValueOnce(finished);
    gameApi.answer
      .mockResolvedValueOnce({ correct: true, correctDay: 5, answerTimeMs: 2000, next: { position: 2, date: '2000-01-01' }, finished: false })
      .mockResolvedValueOnce({ correct: false, correctDay: 6, answerTimeMs: 2200, next: null, finished: true, result: finished.result });
    const user = userEvent.setup();
    renderPage({ '/ranked/games/:gameId': <RankedGamePage /> }, { initialPath: `/ranked/games/${GAME_ID}` });

    expect(await screen.findByRole('img', { name: '15 Mar 2024' })).toBeInTheDocument();
    expect(screen.getByText('Date 1 of 2')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Friday/ }));
    expect(gameApi.answer).toHaveBeenLastCalledWith(GAME_ID, 1, 5);

    expect(await screen.findByRole('img', { name: '1 Jan 2000' })).toBeInTheDocument();
    await user.keyboard('1'); // keys 1-7 answer too: 1 = Monday
    expect(gameApi.answer).toHaveBeenLastCalledWith(GAME_ID, 2, 1);

    expect(await screen.findByText('Game over')).toBeInTheDocument();
    expect(screen.getByText('24.20 s')).toBeInTheDocument();
    expect(screen.getByText('1 / 2')).toBeInTheDocument();
  });

  it('explains when the game can no longer be played', async () => {
    gameApi.get.mockResolvedValue(details({ status: 'ABANDONED', currentQuestion: null }));
    renderPage({ '/ranked/games/:gameId': <RankedGamePage /> }, { initialPath: `/ranked/games/${GAME_ID}` });

    expect(await screen.findByText(/can no longer be played/)).toBeInTheDocument();
  });
});
