import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LoginPage from './LoginPage';
import { ApiError } from '../api/client';
import { renderPage } from '../test/render';

describe('LoginPage', () => {
  it('shows one message for a wrong password or an unknown user', async () => {
    const login = vi.fn().mockRejectedValue(new ApiError(401, { detail: 'Invalid username or password' }));
    const user = userEvent.setup();
    renderPage({ '/login': <LoginPage /> }, { auth: { login } });

    await user.type(screen.getByLabelText('Username'), 'kacper');
    await user.type(screen.getByLabelText('Password'), 'wrong-password');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid username or password');
    expect(login).toHaveBeenCalledWith('kacper', 'wrong-password');
  });

  it('goes back to the page that needed the login', async () => {
    const login = vi.fn().mockResolvedValue({ username: 'kacper' });
    const user = userEvent.setup();
    renderPage(
      { '/login': <LoginPage />, '/profile': <p>profile page</p> },
      { auth: { login }, initialState: { from: '/profile', required: true } },
    );

    expect(screen.getByText('Log in to see this page.')).toBeInTheDocument();
    await user.type(screen.getByLabelText('Username'), 'kacper');
    await user.type(screen.getByLabelText('Password'), 'secret-password');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByText('profile page')).toBeInTheDocument();
  });
});
