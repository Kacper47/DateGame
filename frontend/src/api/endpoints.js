import { request } from './client';

// Days of the week are 1 = Monday ... 7 = Sunday in the API (the UI uses 0 ... 6).

export const authApi = {
  register: (username, password) => request('POST', '/api/auth/register', { username, password }),
  login: (username, password) => request('POST', '/api/auth/login', { username, password }),
  logout: () => request('POST', '/api/auth/logout'),
  me: () => request('GET', '/api/me'),
};

export const gameApi = {
  start: (range) => request('POST', '/api/games', { range }),
  answer: (gameId, position, day) => request('POST', `/api/games/${gameId}/answers`, { position, day }),
  get: (gameId) => request('GET', `/api/games/${gameId}`),
  history: (page, size) => request('GET', `/api/me/games?page=${page}&size=${size}`),
  stats: () => request('GET', '/api/me/stats'),
};

export const leaderboardApi = {
  get: (range, period, limit) =>
    request('GET', `/api/leaderboard?${new URLSearchParams({ range, period, limit })}`),
};
