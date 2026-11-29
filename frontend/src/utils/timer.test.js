import { describe, it, expect } from 'vitest';
import { formatDuration } from './timer';

describe('formatDuration', () => {
  it('shows seconds with hundredths below a minute', () => {
    expect(formatDuration(0)).toBe('0.00 s');
    expect(formatDuration(8450)).toBe('8.45 s');
    expect(formatDuration(59999)).toBe('59.99 s');
  });

  it('cuts off, never rounds up', () => {
    expect(formatDuration(1009)).toBe('1.00 s');
  });

  it('switches to minutes from 60 seconds', () => {
    expect(formatDuration(60000)).toBe('1:00.00');
    expect(formatDuration(83450)).toBe('1:23.45');
    expect(formatDuration(605070)).toBe('10:05.07');
  });
});
