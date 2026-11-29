import { ENGLISH_MONTHS } from './constants';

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
