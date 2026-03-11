import React, { useState } from 'react';
import './DateCard.css';
import { getRandomDate, getDayOfWeek } from '../../utils/dateUtils';
import { POLISH_MONTHS, POLISH_DAYS } from '../../utils/constants';
import calendarImg from '../../img/calendar.png';

export default function DateCard({ minYear, maxYear, onReveal, onResetCalendar, selectedPack, handlePackChange }) {
  const [date, setDate] = useState(null);
  const [dateInfo, setDateInfo] = useState("[data]");
  const [revealed, setRevealed] = useState(false);
  const [imageIndex, setImageIndex] = useState(1);

  function handleAlert() {
    setDateInfo("Wylosuj datę!")

    setTimeout(() => {
      setDateInfo("[data]")
    }, 2000); 
  }



  const handleRandom = () => {
    const newDate = getRandomDate(minYear, maxYear);
    setDate(newDate);
    setImageIndex(Math.floor(Math.random() * 6) + 1);
    setRevealed(false);
     onResetCalendar?.();
  };

  const [exiting, setExiting] = useState(false);

  const handleReveal = () => {
    if (!date) {
      handleAlert();
    } else {
      setExiting(true);
      setTimeout(() => {
        const dayOfWeek = getDayOfWeek(date);
        setRevealed(true);
        setExiting(false);
        if (onReveal) onReveal({ date, dayOfWeek });
      }, 600);
    }
  };

  return (
    <div className="date-card">
      <p className="date-text">
        {date
          ? `${date.day} ${POLISH_MONTHS[date.month].name} ${date.year}`
          : dateInfo}
      </p>

      <button className="randomBtn" onClick={handleRandom}>
        Losuj datę
      </button>

      <div className="image-area">
        {!revealed ? (
          <img
            className={exiting ? 'calendar-img exit' : 'calendar-img'}
            src={calendarImg}
            alt="?"
          />
        ) : (
          <p className="day-text">{POLISH_DAYS[getDayOfWeek(date)]}</p>
        )}
      </div>

      <button className="showBtn" onClick={handleReveal}>
        Odkryj
      </button>
    </div>
  );
}
