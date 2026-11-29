import { render } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { AuthContext } from '../auth/AuthContext';
import LanguageProvider from '../i18n/LanguageProvider';

/**
 * Renders a page the way the app does, with a router, the language and a fake login state.
 * routes: { '/path': <Element /> }, the first path is opened unless initialPath is given.
 */
export function renderPage(routes, { auth = {}, initialPath, initialState } = {}) {
  const authValue = {
    user: null,
    ready: true,
    login: async () => {},
    logout: async () => {},
    register: async () => {},
    ...auth,
  };
  const paths = Object.keys(routes);
  return render(
    <MemoryRouter initialEntries={[{ pathname: initialPath ?? paths[0], state: initialState }]}>
      <LanguageProvider>
        <AuthContext.Provider value={authValue}>
          <Routes>
            {paths.map((path) => (
              <Route key={path} path={path} element={routes[path]} />
            ))}
          </Routes>
        </AuthContext.Provider>
      </LanguageProvider>
    </MemoryRouter>,
  );
}
