import { describe, it, expect } from 'vitest';
import {
  validateSearchQuery,
  validateAnimeId,
  validateEpisodesPerDay,
} from '../../src/lib/validation';

describe('validateSearchQuery', () => {
  it('accepts valid query', () => {
    const result = validateSearchQuery('naruto');
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value).toBe('naruto');
  });

  it('trims whitespace', () => {
    const result = validateSearchQuery('  death note  ');
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value).toBe('death note');
  });

  it('rejects too short', () => {
    expect(validateSearchQuery('a').ok).toBe(false);
  });

  it('rejects empty', () => {
    expect(validateSearchQuery('').ok).toBe(false);
  });

  it('rejects non-string', () => {
    expect(validateSearchQuery(123).ok).toBe(false);
    expect(validateSearchQuery(null).ok).toBe(false);
    expect(validateSearchQuery(undefined).ok).toBe(false);
  });

  it('rejects too long', () => {
    expect(validateSearchQuery('a'.repeat(101)).ok).toBe(false);
  });
});

describe('validateAnimeId', () => {
  it('accepts valid number', () => {
    const result = validateAnimeId(12345);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value).toBe(12345);
  });

  it('accepts string number', () => {
    const result = validateAnimeId('456');
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value).toBe(456);
  });

  it('rejects negative', () => {
    expect(validateAnimeId(-1).ok).toBe(false);
  });

  it('rejects zero', () => {
    expect(validateAnimeId(0).ok).toBe(false);
  });

  it('rejects float', () => {
    expect(validateAnimeId(1.5).ok).toBe(false);
  });

  it('rejects non-numeric string', () => {
    expect(validateAnimeId('abc').ok).toBe(false);
  });
});

describe('validateEpisodesPerDay', () => {
  it('accepts valid number', () => {
    const result = validateEpisodesPerDay(5);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value).toBe(5);
  });

  it('accepts string', () => {
    const result = validateEpisodesPerDay('10');
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value).toBe(10);
  });

  it('rounds to nearest integer', () => {
    const result = validateEpisodesPerDay(3.7);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value).toBe(4);
  });

  it('rejects < 1', () => {
    expect(validateEpisodesPerDay(0).ok).toBe(false);
  });

  it('rejects > 24', () => {
    expect(validateEpisodesPerDay(25).ok).toBe(false);
  });
});
