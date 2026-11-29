import { createContext, useContext } from 'react';

export const AuthContext = createContext(null);

/** { user, ready, login, logout, register }: user is null when nobody is logged in. */
export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside <AuthProvider>');
  return value;
}
