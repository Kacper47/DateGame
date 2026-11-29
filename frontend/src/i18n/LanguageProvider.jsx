import { useEffect, useMemo, useState } from 'react';
import { LanguageContext } from './LanguageContext';
import { TRANSLATIONS } from './translations';

const STORAGE_KEY = 'dategame.language';

function initialLanguage() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'EN' || saved === 'PL') return saved;
  } catch {
    // storage can be blocked (private mode); fall back to English
  }
  return 'EN';
}

export default function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(initialLanguage);

  useEffect(() => {
    document.documentElement.lang = language.toLowerCase();
    try {
      localStorage.setItem(STORAGE_KEY, language);
    } catch {
      // not important: the choice simply is not remembered
    }
  }, [language]);

  const value = useMemo(() => ({ language, setLanguage, t: TRANSLATIONS[language] }), [language]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
