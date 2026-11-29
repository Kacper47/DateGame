import { createContext, useContext } from 'react';

export const LanguageContext = createContext(null);

/** { language: 'EN' | 'PL', setLanguage, t } where t holds the texts of the current language. */
export function useLanguage() {
  const value = useContext(LanguageContext);
  if (!value) throw new Error('useLanguage must be used inside <LanguageProvider>');
  return value;
}
