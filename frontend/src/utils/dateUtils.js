import { ENGLISH_MONTHS, POLISH_MONTHS, RANKED_RANGES } from './constants';

// Gregorian rule: every 4th year is a leap year, except full centuries
// that are not divisible by 400 (1900 and 2100 are not leap years, 2000 is).
export function isLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function daysInMonth(year, month) {
  if (month === 2) return isLeapYear(year) ? 29 : 28;
  return [4, 6, 9, 11].includes(month) ? 30 : 31;
}

export function getRandomDate(minYear, maxYear) {
  const year = Math.floor(Math.random() * (maxYear - minYear + 1)) + minYear;
  const month = Math.floor(Math.random() * 12) + 1;

  let maxDays;
  const pushDiff = (ENGLISH_MONTHS[month + 1]?.push || 0) - ENGLISH_MONTHS[month].push;

  if (Math.abs(pushDiff) === 3) maxDays = 31;
  else if (Math.abs(pushDiff) === 2) maxDays = 30;
  else if (!isLeapYear(year)) maxDays = 28;
  else maxDays = 29;

  const day = Math.floor(Math.random() * maxDays) + 1;

  return { year, month, day };
}

export function getDayOfWeek({ day, month, year }) {
  // Number of leap days up to and including the given year.
  const leapDays = Math.floor(year / 4) - Math.floor(year / 100) + Math.floor(year / 400);
  let pushDayYear = year + leapDays;
  // In a leap year the extra day only shifts dates from March onwards.
  if (isLeapYear(year) && (month === 1 || month === 2)) {
    pushDayYear--;
  }
  return (day + ENGLISH_MONTHS[month].push + pushDayYear) % 7;
}

/** "2024-03-15" (an ISO date from the backend) -> { year: 2024, month: 3, day: 15 } */
export function parseIsoDate(iso) {
  const [year, month, day] = iso.split('-').map(Number);
  return { year, month, day };
}

export function formatDate({ day, month, year }, language) {
  const months = language === 'PL' ? POLISH_MONTHS : ENGLISH_MONTHS;
  return `${day} ${months[month].name} ${year}`;
}

export function rangeLabel(rangeId) {
  const range = RANKED_RANGES.find((r) => r.id === rangeId);
  return range ? `${range.from}–${range.to}` : rangeId;
}
