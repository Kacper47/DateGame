import React, { useEffect, useState } from 'react';
import './DateCard.css';
import { getRandomDate, getDayOfWeek } from '../../utils/dateUtils';
import {
  ENGLISH_DAYS,
  ENGLISH_MONTHS,
  POLISH_DAYS,
  POLISH_MONTHS,
} from '../../utils/constants';
import calendarImg from '../../img/calendar.png';

export default function DateCard({
  minYear,
  maxYear,
  onReveal,
  onResetCalendar,
  language,
  t,
}) {
  const [date, setDate] = useState(null);
  const [dateInfo, setDateInfo] = useState(t.datePlaceholder);
  const [revealed, setRevealed] = useState(false);
  const [exiting, setExiting] = useState(false);

  const months = language === 'PL' ? POLISH_MONTHS : ENGLISH_MONTHS;
  const days = language === 'PL' ? POLISH_DAYS : ENGLISH_DAYS;

  useEffect(() => {
    if (!date) {
      setDateInfo(t.datePlaceholder);
    }
  }, [date, t.datePlaceholder]);

  function handleAlert() {
    setDateInfo(t.drawDateFirst);

    setTimeout(() => {
      setDateInfo(t.datePlaceholder);
    }, 2000);
  }

  const handleRandom = () => {
    const newDate = getRandomDate(minYear, maxYear);
    setDate(newDate);
    setDateInfo(t.datePlaceholder);
    setRevealed(false);
    onResetCalendar?.();
  };

  const handleReveal = () => {
    if (!date) {
      handleAlert();
      return;
    }

    setExiting(true);
    setTimeout(() => {
      const dayOfWeek = getDayOfWeek(date);
      setRevealed(true);
      setExiting(false);
      onReveal?.({ date, dayOfWeek });
    }, 600);
  };

  return (
    <div className="date-card">
      <p className="date-text">
        {date
          ? `${date.day} ${months[date.month].name} ${date.year}`
          : dateInfo}
      </p>

      <button
        className="randomBtn"
        onClick={handleRandom}
      >
        {t.randomDate}
      </button>

      <div className="image-area">
        {!revealed ? (
          <img
            className={exiting ? 'calendar-img exit' : 'calendar-img'}
            src={calendarImg}
            alt="calendar"
          />
        ) : (
          <p className="day-text">{days[getDayOfWeek(date)]}</p>
        )}
      </div>

      <button className="showBtn" onClick={handleReveal}>
        {t.reveal}
      </button>
    </div>
  );
}
