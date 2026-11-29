import './LanguageToggle.css';
import { useLanguage } from '../../i18n/LanguageContext';

const LANGUAGES = ['EN', 'PL'];

/** Two buttons side by side; the active language is highlighted. */
export default function LanguageToggle() {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="language-switch" role="group" aria-label="Language">
      {LANGUAGES.map((code) => (
        <button
          key={code}
          type="button"
          className={code === language ? 'active' : undefined}
          aria-pressed={code === language}
          onClick={() => setLanguage(code)}
        >
          {code}
        </button>
      ))}
    </div>
  );
}
