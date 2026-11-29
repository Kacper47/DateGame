import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import RegisterPage from './RegisterPage';
import { ApiError } from '../api/client';
import { renderPage } from '../test/render';

function renderRegister(register) {
  return renderPage(
    { '/register': <RegisterPage />, '/ranked': <p>ranked page</p> },
    { auth: { register } },
  );
}

async function fillForm(user, { username, password, repeated }) {
  await user.type(screen.getByLabelText('Username'), username);
  await user.type(screen.getByLabelText('Password'), password);
  await user.type(screen.getByLabelText('Repeat password'), repeated);
  await user.click(screen.getByRole('button', { name: 'Create account' }));
}

describe('RegisterPage', () => {
  it('does not send the form when the passwords differ', async () => {
    const register = vi.fn();
    const user = userEvent.setup();
    renderRegister(register);

    await fillForm(user, { username: 'kacper', password: 'secret-password', repeated: 'other-password' });

    expect(screen.getByText('The passwords do not match')).toBeInTheDocument();
    expect(register).not.toHaveBeenCalled();
  });

  it('checks the username rules before sending', async () => {
    const register = vi.fn();
    const user = userEvent.setup();
    renderRegister(register);

    await fillForm(user, { username: 'ab', password: 'secret-password', repeated: 'secret-password' });

    expect(screen.getByText('3–20 characters: letters, digits or _')).toHaveClass('error');
    expect(register).not.toHaveBeenCalled();
  });

  it('goes straight to the ranked game after creating the account', async () => {
    const register = vi.fn().mockResolvedValue({ username: 'kacper' });
    const user = userEvent.setup();
    renderRegister(register);

    await fillForm(user, { username: 'kacper', password: 'secret-password', repeated: 'secret-password' });

    expect(register).toHaveBeenCalledWith('kacper', 'secret-password');
    expect(await screen.findByText('ranked page')).toBeInTheDocument();
  });

  it('shows that the username is taken', async () => {
    const register = vi.fn().mockRejectedValue(new ApiError(409, { detail: 'Username is already taken' }));
    const user = userEvent.setup();
    renderRegister(register);

    await fillForm(user, { username: 'kacper', password: 'secret-password', repeated: 'secret-password' });

    expect(await screen.findByText('This username is already taken')).toBeInTheDocument();
  });
});
