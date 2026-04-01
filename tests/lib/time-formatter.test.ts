import { describe, it, expect } from 'vitest';
import {
  formatDuration,
  formatDurationLong,
  formatDate,
  formatRelative,
  formatHoursPerDay,
} from '../../src/lib/time-formatter';

describe('formatDuration', () => {
  it('handles 0 minutes', () => {
    expect(formatDuration(0)).toBe('0 minutes');
  });

  it('formats minutes only', () => {
    expect(formatDuration(45)).toBe('45m');
  });

  it('formats hours and minutes', () => {
    expect(formatDuration(90)).toBe('1h 30m');
  });

  it('formats days, hours, minutes', () => {
    expect(formatDuration(1530)).toBe('1d 1h 30m');
  });

  it('formats exact day', () => {
    expect(formatDuration(1440)).toBe('1d');
  });

  it('handles negative', () => {
    expect(formatDuration(-10)).toBe('0 minutes');
  });
});

describe('formatDurationLong', () => {
  it('handles 0', () => {
    expect(formatDurationLong(0)).toBe('0 minutes');
  });

  it('formats single units', () => {
    expect(formatDurationLong(60)).toBe('1 hour');
    expect(formatDurationLong(1)).toBe('1 minute');
    expect(formatDurationLong(1440)).toBe('1 day');
  });

  it('formats multiple units with and', () => {
    expect(formatDurationLong(90)).toBe('1 hour and 30 minutes');
    expect(formatDurationLong(1530)).toBe('1 day, 1 hour and 30 minutes');
  });
});

describe('formatRelative', () => {
  const base = new Date('2026-03-01');

  it('returns today for same date', () => {
    expect(formatRelative(base, base)).toBe('today');
  });

  it('returns tomorrow', () => {
    const tomorrow = new Date('2026-03-02');
    expect(formatRelative(tomorrow, base)).toBe('tomorrow');
  });

  it('returns days', () => {
    const later = new Date('2026-03-05');
    expect(formatRelative(later, base)).toBe('in 4 days');
  });

  it('returns weeks', () => {
    const later = new Date('2026-03-22');
    expect(formatRelative(later, base)).toBe('in 3 weeks');
  });

  it('returns months', () => {
    const later = new Date('2026-06-01');
    expect(formatRelative(later, base)).toBe('in 3 months');
  });
});

describe('formatHoursPerDay', () => {
  it('formats less than 1 hour as minutes', () => {
    expect(formatHoursPerDay(0.5)).toBe('30min/day');
  });

  it('formats hours', () => {
    expect(formatHoursPerDay(3.5)).toBe('3.5h/day');
  });
});
