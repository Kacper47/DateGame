import React, { useEffect, useState } from 'react';
import './Modal.css';

export default function Modal({
  actionName,
  isOpen,
  onClose,
  minYear,
  maxYear,
  setMinYear,
  setMaxYear,
  isTimeGame,
  questionCount,
  setQuestionCount,
  showBack = false,
  onExit,
  t,
}) {
  const [localMin, setLocalMin] = useState(minYear);
  const [localMax, setLocalMax] = useState(maxYear);
  const [error, setError] = useState('');

  useEffect(() => {
    setLocalMin(minYear);
    setLocalMax(maxYear);
  }, [minYear, maxYear, isOpen]);

  const handleSave = () => {
    if (localMin >= localMax) {
      setError(t.invalidRange);
      return;
    }

    if (localMin < 1 || localMax > 2100) {
      setError(t.allowedRange);
      return;
    }

    setError('');
    setMinYear(localMin);
    setMaxYear(localMax);
    onClose();
  };

  const handleClose = () => {
    onClose();
    if (isTimeGame) {
      onExit();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal">
      <div className="modal-content">
        {showBack && (
          <button className="backBtn" onClick={handleClose}>{t.back}</button>
        )}
        <h2>{t.options}</h2>
        <p>{t.dateRange}</p>
        <div className="yearInputBox">
          <input
            type="number"
            value={localMin}
            onChange={(e) => setLocalMin(parseInt(e.target.value, 10))}
          />
          <span>-</span>
          <input
            type="number"
            value={localMax}
            onChange={(e) => setLocalMax(parseInt(e.target.value, 10))}
          />
        </div>
        {isTimeGame && (
          <div className="rangeBox">
            <label htmlFor="rangeInput">{t.dateCount}: {questionCount}</label>
            <input
              type="range"
              id="rangeInput"
              min="1"
              max="20"
              value={questionCount}
              onChange={(e) => setQuestionCount(parseInt(e.target.value, 10))}
            />
          </div>
        )}
        {error && <p className="error">{error}</p>}
        <button className="saveBtn" onClick={handleSave}>
          {actionName}
        </button>
      </div>
    </div>
  );
}
