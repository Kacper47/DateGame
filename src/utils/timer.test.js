import { describe, it, expect } from 'vitest';
import { formatTime } from './timer';

describe('formatTime', () => {
  it('formats zero', () => {
    expect(formatTime(0)).toBe('0:00');
  });

  it('formats whole seconds', () => {
    expect(formatTime(1000)).toBe('0:01');
    expect(formatTime(9000)).toBe('0:09');
    expect(formatTime(10000)).toBe('0:10');
    expect(formatTime(59000)).toBe('0:59');
  });

  it('formats whole minutes', () => {
    expect(formatTime(60000)).toBe('1:00');
    expect(formatTime(120000)).toBe('2:00');
  });

  it('formats minutes and seconds', () => {
    expect(formatTime(61000)).toBe('1:01');
    expect(formatTime(90000)).toBe('1:30');
    expect(formatTime(3661000)).toBe('61:01');
  });

  it('pads seconds below 10 with a leading zero', () => {
    expect(formatTime(65000)).toBe('1:05');
    expect(formatTime(609000)).toBe('10:09');
  });
});
