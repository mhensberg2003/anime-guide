import { describe, it, expect } from 'vitest';
import {
  calculateSeasonRuntime,
  calculateTotalRuntime,
  calculateTotalEpisodes,
  calculateAverageEpisodeRuntime,
  calculateBingePace,
  calculateAllPaces,
  calculateCustomPace,
} from '../../src/lib/binge-calculator';
import type { EpisodeInfo, SeasonInfo } from '../../src/lib/tmdb-types';
import type { PacePreset } from '../../src/lib/pace-presets';
import { PACE_PRESETS } from '../../src/lib/pace-presets';

const makeEpisode = (num: number, runtime: number, fallback = false): EpisodeInfo => ({
  episodeNumber: num,
  name: `Episode ${num}`,
  runtimeMinutes: runtime,
  isFallbackRuntime: fallback,
});

const makeSeason = (num: number, episodes: EpisodeInfo[]): SeasonInfo => ({
  seasonNumber: num,
  name: `Season ${num}`,
  episodeCount: episodes.length,
  episodes,
  totalRuntimeMinutes: episodes.reduce((s, e) => s + e.runtimeMinutes, 0),
  averageEpisodeMinutes: episodes.length > 0
    ? Math.round(episodes.reduce((s, e) => s + e.runtimeMinutes, 0) / episodes.length)
    : 24,
});

const testPreset: PacePreset = {
  id: 'test',
  name: 'Test',
  episodesPerDay: 4,
  description: 'test',
  color: '#fff',
};

describe('calculateSeasonRuntime', () => {
  it('sums episode runtimes', () => {
    const eps = [makeEpisode(1, 24), makeEpisode(2, 24), makeEpisode(3, 25)];
    expect(calculateSeasonRuntime(eps)).toBe(73);
  });

  it('returns 0 for empty episodes', () => {
    expect(calculateSeasonRuntime([])).toBe(0);
  });
});

describe('calculateTotalRuntime', () => {
  it('sums across seasons', () => {
    const seasons = [
      makeSeason(1, [makeEpisode(1, 24), makeEpisode(2, 24)]),
      makeSeason(2, [makeEpisode(1, 25)]),
    ];
    expect(calculateTotalRuntime(seasons)).toBe(73);
  });

  it('returns 0 for no seasons', () => {
    expect(calculateTotalRuntime([])).toBe(0);
  });
});

describe('calculateTotalEpisodes', () => {
  it('counts episodes across seasons', () => {
    const seasons = [
      makeSeason(1, [makeEpisode(1, 24), makeEpisode(2, 24)]),
      makeSeason(2, [makeEpisode(1, 25)]),
    ];
    expect(calculateTotalEpisodes(seasons)).toBe(3);
  });
});

describe('calculateAverageEpisodeRuntime', () => {
  it('computes average', () => {
    expect(calculateAverageEpisodeRuntime(240, 10)).toBe(24);
  });

  it('returns default for 0 episodes', () => {
    expect(calculateAverageEpisodeRuntime(0, 0)).toBe(24);
  });
});

describe('calculateBingePace', () => {
  it('calculates days and finish date', () => {
    const start = new Date('2026-01-01');
    // 480 minutes total, 10 episodes, 4 eps/day = 48 min/ep, 192 min/day => ceil(480/192) = 3 days
    const result = calculateBingePace(480, 10, 4, start, testPreset);
    expect(result.daysToFinish).toBe(3);
    expect(result.finishDate.toISOString().slice(0, 10)).toBe('2026-01-04');
    expect(result.hoursPerDay).toBe(3.2);
  });

  it('handles single episode', () => {
    const start = new Date('2026-06-15');
    const result = calculateBingePace(24, 1, 1, start, testPreset);
    expect(result.daysToFinish).toBe(1);
  });
});

describe('calculateAllPaces', () => {
  it('returns a result for each preset', () => {
    const start = new Date('2026-01-01');
    const results = calculateAllPaces(2400, 100, start);
    expect(results).toHaveLength(PACE_PRESETS.length);
    // Faster pace should have fewer days
    const casualDays = results.find((r) => r.preset.id === 'casual')!.daysToFinish;
    const marathonDays = results.find((r) => r.preset.id === 'marathon')!.daysToFinish;
    expect(marathonDays).toBeLessThan(casualDays);
  });
});

describe('calculateCustomPace', () => {
  it('creates a custom preset', () => {
    const start = new Date('2026-01-01');
    const result = calculateCustomPace(480, 20, 5, start);
    expect(result.preset.id).toBe('custom');
    expect(result.preset.episodesPerDay).toBe(5);
    expect(result.daysToFinish).toBeGreaterThan(0);
  });
});
