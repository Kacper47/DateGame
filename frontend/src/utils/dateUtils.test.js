import { describe, it, expect } from 'vitest';
import { daysInMonth as appDaysInMonth, getDayOfWeek, getRandomDate, isLeapYear } from './dateUtils';

// Reference: JavaScript Date (proleptic Gregorian calendar), 0=Mon ... 6=Sun.
function referenceDayOfWeek(year, month, day) {
  const date = new Date(Date.UTC(2000, 0, 1));
  date.setUTCFullYear(year, month - 1, day); // setUTCFullYear handles years 0-99 correctly
  return (date.getUTCDay() + 6) % 7;
}

function daysInMonth(year, month) {
  const date = new Date(Date.UTC(2000, 0, 1));
  date.setUTCFullYear(year, month, 0);
  return date.getUTCDate();
}

describe('isLeapYear', () => {
  it('treats years divisible by 4 as leap years', () => {
    expect(isLeapYear(2024)).toBe(true);
    expect(isLeapYear(1896)).toBe(true);
  });

  it('treats other years as common years', () => {
    expect(isLeapYear(2023)).toBe(false);
  });

  it('treats centuries not divisible by 400 as common years', () => {
    expect(isLeapYear(1900)).toBe(false);
    expect(isLeapYear(2100)).toBe(false);
  });

  it('treats centuries divisible by 400 as leap years', () => {
    expect(isLeapYear(2000)).toBe(true);
    expect(isLeapYear(1600)).toBe(true);
  });
});

describe('getDayOfWeek around century years', () => {
  it('returns Thursday for 1900-03-01 (1900 is not a leap year)', () => {
    expect(getDayOfWeek({ day: 1, month: 3, year: 1900 })).toBe(3);
  });

  it('returns Monday for 2100-03-01 (2100 is not a leap year)', () => {
    expect(getDayOfWeek({ day: 1, month: 3, year: 2100 })).toBe(0);
  });

  it('returns Monday for 0001-01-01', () => {
    expect(getDayOfWeek({ day: 1, month: 1, year: 1 })).toBe(0);
  });

  it('matches JavaScript Date for every day from year 1 to 2100', () => {
    const mismatches = [];
    for (let year = 1; year <= 2100; year++) {
      for (let month = 1; month <= 12; month++) {
        for (let day = 1; day <= daysInMonth(year, month); day++) {
          if (getDayOfWeek({ day, month, year }) !== referenceDayOfWeek(year, month, day)) {
            mismatches.push(`${year}-${month}-${day}`);
          }
        }
      }
    }
    expect(mismatches.slice(0, 5)).toEqual([]);
  });
});

describe('daysInMonth', () => {
  it('gives February 28 days in 1900 and 2100 and 29 in 2000', () => {
    expect(appDaysInMonth(1900, 2)).toBe(28);
    expect(appDaysInMonth(2100, 2)).toBe(28);
    expect(appDaysInMonth(2000, 2)).toBe(29);
  });

  it('matches JavaScript Date for every month from year 1 to 2100', () => {
    for (let year = 1; year <= 2100; year++) {
      for (let month = 1; month <= 12; month++) {
        expect(appDaysInMonth(year, month)).toBe(daysInMonth(year, month));
      }
    }
  });
});

describe('getRandomDate February length', () => {
  it('never returns 29 February in 1900 or 2100', () => {
    for (let i = 0; i < 2000; i++) {
      for (const year of [1900, 2100]) {
        const date = getRandomDate(year, year);
        expect(date.month === 2 && date.day === 29).toBe(false);
      }
    }
  });
});

describe('getDayOfWeek', () => {
  // Indices: 0=Mon, 1=Tue, 2=Wed, 3=Thu, 4=Fri, 5=Sat, 6=Sun

  it('returns Saturday for 2000-01-01', () => {
    expect(getDayOfWeek({ day: 1, month: 1, year: 2000 })).toBe(5);
  });

  it('returns Monday for 2024-01-01', () => {
    expect(getDayOfWeek({ day: 1, month: 1, year: 2024 })).toBe(0);
  });

  it('returns Monday for 2023-12-25', () => {
    expect(getDayOfWeek({ day: 25, month: 12, year: 2023 })).toBe(0);
  });

  it('returns Friday for 2024-03-15', () => {
    expect(getDayOfWeek({ day: 15, month: 3, year: 2024 })).toBe(4);
  });

  it('returns Saturday for 2020-02-29 (leap year)', () => {
    expect(getDayOfWeek({ day: 29, month: 2, year: 2020 })).toBe(5);
  });

  it('returns Wednesday for 2023-03-01', () => {
    expect(getDayOfWeek({ day: 1, month: 3, year: 2023 })).toBe(2);
  });

  it('returns Wednesday for 2026-05-06', () => {
    expect(getDayOfWeek({ day: 6, month: 5, year: 2026 })).toBe(2);
  });
});

describe('getRandomDate', () => {
  it('returns year within given range', () => {
    for (let i = 0; i < 50; i++) {
      const { year } = getRandomDate(2000, 2010);
      expect(year).toBeGreaterThanOrEqual(2000);
      expect(year).toBeLessThanOrEqual(2010);
    }
  });

  it('returns month in range 1-12', () => {
    for (let i = 0; i < 50; i++) {
      const { month } = getRandomDate(2000, 2020);
      expect(month).toBeGreaterThanOrEqual(1);
      expect(month).toBeLessThanOrEqual(12);
    }
  });

  it('returns day in range 1-31', () => {
    for (let i = 0; i < 50; i++) {
      const { day } = getRandomDate(2000, 2020);
      expect(day).toBeGreaterThanOrEqual(1);
      expect(day).toBeLessThanOrEqual(31);
    }
  });

  it('works when minYear equals maxYear', () => {
    for (let i = 0; i < 20; i++) {
      const { year } = getRandomDate(2024, 2024);
      expect(year).toBe(2024);
    }
  });

  it('returns object with year, month and day fields', () => {
    const date = getRandomDate(2000, 2020);
    expect(date).toHaveProperty('year');
    expect(date).toHaveProperty('month');
    expect(date).toHaveProperty('day');
  });
});
