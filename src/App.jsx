import React, { useState } from 'react';
import GameModeSelector from './components/GameModeSelector/GameModeSelector';
import ExerciseMode from './components/ExerciseMode/ExerciseMode';
import TimedMode from './components/TimedMode/TimedMode';
import LanguageToggle from './components/not_used_LanguageToggle/LanguageToggle';
import { TRANSLATIONS } from './utils/constants';

export default function App() {
  const [gameMode, setGameMode] = useState(null); // null, 'exercise', 'timed'
  const [language, setLanguage] = useState('EN');
  const t = TRANSLATIONS[language];

  const handleModeSelect = (mode) => {
    setGameMode(mode);
  };

  const handleReturnToMenu = () => {
    setGameMode(null);
  };

  return (
    <div className="app">
      <LanguageToggle language={language} setLanguage={setLanguage} />
      {gameMode === null && <GameModeSelector onSelect={handleModeSelect} t={t} />}
      {gameMode === 'exercise' && (
        <ExerciseMode onExit={handleReturnToMenu} language={language} t={t} />
      )}
      {gameMode === 'timed' && (
        <TimedMode onExit={handleReturnToMenu} language={language} t={t} />
      )}
    </div>
  );
}
