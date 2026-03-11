import React from 'react';
import './LanguageToggle.css';

export default function LanguageToggle({ language, setLanguage }) {
  const handleChange = () => {
    setLanguage(language === 'PL' ? 'EN' : 'PL');
  };

  return (
    <label className="language-switch">
      <input type="checkbox" checked={language === 'EN'} onChange={handleChange} />
      <span className="slider">
        <span className="lang-right">PL</span>
        <span className="lang-left">EN</span>
      </span>
    </label>
  );
}
