import { describe, it, expect } from 'vitest';
import { getDayOfWeek, getRandomDate } from './dateUtils';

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
