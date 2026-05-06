import React, { useState } from 'react';
import './ExerciseMode.css';
import HamburgerMenu from '../HamburgerMenu/HamburgerMenu';
import Modal from '../Modal/Modal';
import DateCard from '../DateCard/DateCard';
import Calendar from '../Calendar/Calendar';

export default function ExerciseMode({ onExit, language, t }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [minYear, setMinYear] = useState(2000);
  const [maxYear, setMaxYear] = useState(2030);
  const [dateInfo, setDateInfo] = useState(null);
  const [revealCalendar, setRevealCalendar] = useState(false);

  return (
    <div className="exercise-mode">
      <button className="exit-btn" onClick={onExit}>{t.exit}</button>
      <HamburgerMenu onOpen={() => setModalOpen(true)} />

      <DateCard
        minYear={minYear}
        maxYear={maxYear}
        onResetCalendar={() => setRevealCalendar(false)}
        onReveal={(info) => {
          setDateInfo(info);
          setRevealCalendar(true);
        }}
        language={language}
        t={t}
      />

      {revealCalendar && dateInfo?.date && (
        <Calendar date={dateInfo.date} language={language} />
      )}

      <Modal
        actionName={t.save}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        minYear={minYear}
        maxYear={maxYear}
        setMinYear={setMinYear}
        setMaxYear={setMaxYear}
        showBack={true}
        onExit={onExit}
        t={t}
      />
    </div>
  );
}
