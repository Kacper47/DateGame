import { useCallback, useEffect, useMemo, useState } from 'react';
import { AuthContext } from './AuthContext';
import { authApi } from '../api/endpoints';
import { setUnauthorizedHandler } from '../api/client';

// The token itself sits in an HttpOnly cookie that JavaScript cannot read. The app only keeps
// the player's name; on start it asks the backend who is logged in.
export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setUnauthorizedHandler(() => setUser(null));
    authApi
      .me()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setReady(true));
    return () => setUnauthorizedHandler(() => {});
  }, []);

  const login = useCallback(async (username, password) => {
    const me = await authApi.login(username, password);
    setUser(me);
    return me;
  }, []);

  const register = useCallback(async (username, password) => {
    const me = await authApi.register(username, password); // the backend logs the new player in
    setUser(me);
    return me;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({ user, ready, login, logout, register }),
    [user, ready, login, logout, register],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
