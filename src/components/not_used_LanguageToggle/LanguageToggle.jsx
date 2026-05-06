import React from 'react';
import './LanguageToggle.css';

export default function LanguageToggle({ language, setLanguage }) {
  const handleChange = () => {
    setLanguage(language === 'EN' ? 'PL' : 'EN');
  };

  return (
    <label className="language-switch">
      <input type="checkbox" checked={language === 'PL'} onChange={handleChange} />
      <span className="slider">
        <span className="lang-left">EN</span>
        <span className="lang-right">PL</span>
      </span>
    </label>
  );
}
