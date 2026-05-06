import React from 'react';
import './Calendar.css';
import {
  ENGLISH_MONTHS,
  POLISH_MONTHS,
  WEEKDAY_HEADERS,
} from '../../utils/constants';

export default function Calendar({ date, language }) {
  const { day, month, year } = date;
  const months = language === 'PL' ? POLISH_MONTHS : ENGLISH_MONTHS;
  const daysInWeek = WEEKDAY_HEADERS[language];

  let pushDayYear = year + Math.floor(year / 4);
  if (year % 4 === 0 && (month === 1 || month === 2)) {
    pushDayYear -= 1;
  }

  const offset = (months[month].push + pushDayYear) % 7;
  const numDays = [4, 6, 9, 11].includes(month)
    ? 30
    : month === 2
      ? (year % 4 === 0 ? 29 : 28)
      : 31;

  const cells = Array(offset)
    .fill(null)
    .concat([...Array(numDays)].map((_, i) => i + 1));

  while (cells.length < 42) {
    cells.push(null);
  }

  return (
    <div className="calendar-wrapper">
      <p className="calendar-title">
        {months[month].fullName} {year}
      </p>
      <div className="calendar-grid">
        {daysInWeek.map((label, i) => (
          <div
            key={`header-${i}`}
            className={`cell underlined header ${i === 6 ? 'red' : ''}`}
          >
            {label}
          </div>
        ))}
        {cells.map((value, i) => {
          let className = 'cell';
          if (value === day) className += ' green';
          else if (i % 7 === 6) className += ' red';
          return <div key={`day-${i}`} className={className}>{value || ''}</div>;
        })}
      </div>
    </div>
  );
}
