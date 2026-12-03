import { useLanguage } from '../../i18n/LanguageContext';

/** Full-screen 3-2-1 shown before a ranked game starts. */
export default function Countdown({ value }) {
  const { t } = useLanguage();
  if (value === null) return null;
  return (
    <div className="countdown" role="status">
      <span className="eyebrow">{t.getReady}</span>
      <span key={value} className="countdown-number">{value}</span>
    </div>
  );
}
