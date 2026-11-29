import { useLanguage } from '../../i18n/LanguageContext';

export default function YearFields({ fromText, toText, onFromChange, onToChange, error }) {
  const { t } = useLanguage();
  return (
    <>
      <div className="field-row">
        <label className="field">
          <span>{t.yearsFrom}</span>
          <input type="number" value={fromText} onChange={(e) => onFromChange(e.target.value)} />
        </label>
        <label className="field">
          <span>{t.yearsTo}</span>
          <input type="number" value={toText} onChange={(e) => onToChange(e.target.value)} />
        </label>
      </div>
      {error && <p className="error">{error}</p>}
    </>
  );
}
