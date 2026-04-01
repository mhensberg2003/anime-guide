import type { EpisodeInfo, SeasonInfo } from './tmdb-types';
import type { PacePreset } from './pace-presets';
import { PACE_PRESETS, DEFAULT_EPISODE_RUNTIME } from './pace-presets';

export interface BingePaceResult {
  readonly preset: PacePreset;
  readonly daysToFinish: number;
  readonly finishDate: Date;
  readonly hoursPerDay: number;
  readonly totalDaysFormatted: string;
}

export interface BingeResult {
  readonly totalRuntimeMinutes: number;
  readonly totalEpisodes: number;
  readonly averageEpisodeMinutes: number;
  readonly paceResults: readonly BingePaceResult[];
}

export function calculateSeasonRuntime(episodes: readonly EpisodeInfo[]): number {
  return episodes.reduce((sum, ep) => sum + ep.runtimeMinutes, 0);
}

export function calculateTotalRuntime(seasons: readonly SeasonInfo[]): number {
  return seasons.reduce((sum, season) => sum + season.totalRuntimeMinutes, 0);
}

export function calculateTotalEpisodes(seasons: readonly SeasonInfo[]): number {
  return seasons.reduce((sum, season) => sum + season.episodeCount, 0);
}

export function calculateAverageEpisodeRuntime(
  totalMinutes: number,
  totalEpisodes: number,
): number {
  if (totalEpisodes === 0) return DEFAULT_EPISODE_RUNTIME;
  return Math.round(totalMinutes / totalEpisodes);
}

export function calculateBingePace(
  totalMinutes: number,
  totalEpisodes: number,
  episodesPerDay: number,
  startDate: Date,
  preset: PacePreset,
): BingePaceResult {
  const avgEpisodeMinutes =
    totalEpisodes > 0 ? totalMinutes / totalEpisodes : DEFAULT_EPISODE_RUNTIME;
  const minutesPerDay = episodesPerDay * avgEpisodeMinutes;
  const daysToFinish = Math.ceil(totalMinutes / minutesPerDay);
  const hoursPerDay = minutesPerDay / 60;

  const finishDate = new Date(startDate);
  finishDate.setDate(finishDate.getDate() + daysToFinish);

  return Object.freeze({
    preset,
    daysToFinish,
    finishDate,
    hoursPerDay: Math.round(hoursPerDay * 10) / 10,
    totalDaysFormatted: formatDaysShort(daysToFinish),
  });
}

export function calculateAllPaces(
  totalMinutes: number,
  totalEpisodes: number,
  startDate: Date,
): readonly BingePaceResult[] {
  return PACE_PRESETS.map((preset) =>
    calculateBingePace(totalMinutes, totalEpisodes, preset.episodesPerDay, startDate, preset),
  );
}

export function calculateCustomPace(
  totalMinutes: number,
  totalEpisodes: number,
  episodesPerDay: number,
  startDate: Date,
): BingePaceResult {
  const customPreset: PacePreset = {
    id: 'custom',
    name: 'Custom',
    episodesPerDay,
    description: `${episodesPerDay} episodes per day`,
    color: 'var(--color-accent)',
  };
  return calculateBingePace(totalMinutes, totalEpisodes, episodesPerDay, startDate, customPreset);
}

function formatDaysShort(days: number): string {
  if (days === 1) return '1 day';
  if (days < 7) return `${days} days`;
  const weeks = Math.floor(days / 7);
  const remainingDays = days % 7;
  if (remainingDays === 0) {
    return weeks === 1 ? '1 week' : `${weeks} weeks`;
  }
  return weeks === 1
    ? `1 week, ${remainingDays}d`
    : `${weeks} weeks, ${remainingDays}d`;
}
