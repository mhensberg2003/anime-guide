export interface ValidationResult<T> {
  readonly ok: true;
  readonly value: T;
}

export interface ValidationError {
  readonly ok: false;
  readonly error: string;
}

export type Validated<T> = ValidationResult<T> | ValidationError;

export function validateSearchQuery(query: unknown): Validated<string> {
  if (typeof query !== 'string') {
    return { ok: false, error: 'Search query must be a string' };
  }
  const trimmed = query.trim();
  if (trimmed.length < 2) {
    return { ok: false, error: 'Search query must be at least 2 characters' };
  }
  if (trimmed.length > 100) {
    return { ok: false, error: 'Search query must be at most 100 characters' };
  }
  return { ok: true, value: trimmed };
}

export function validateAnimeId(id: unknown): Validated<number> {
  const num = typeof id === 'string' ? parseInt(id, 10) : typeof id === 'number' ? id : NaN;
  if (!Number.isFinite(num) || num <= 0 || !Number.isInteger(num)) {
    return { ok: false, error: 'Invalid anime ID' };
  }
  return { ok: true, value: num };
}

export function validateEpisodesPerDay(n: unknown): Validated<number> {
  const num = typeof n === 'string' ? parseFloat(n) : typeof n === 'number' ? n : NaN;
  if (!Number.isFinite(num) || num < 1 || num > 24) {
    return { ok: false, error: 'Episodes per day must be between 1 and 24' };
  }
  return { ok: true, value: Math.round(num) };
}
