import React from 'react';
import './GameModeSelector.css';

export default function GameModeSelector({ onSelect, t }) {
  return (
    <div className="mode-selector">
      <h1>{t.welcome}</h1>
      <h2>{t.chooseMode}</h2>
      <button onClick={() => onSelect('exercise')}>{t.training}</button>
      <button onClick={() => onSelect('timed')}>{t.timedGame}</button>
    </div>
  );
}
