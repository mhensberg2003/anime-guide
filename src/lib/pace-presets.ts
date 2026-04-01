export interface PacePreset {
  readonly id: string;
  readonly name: string;
  readonly episodesPerDay: number;
  readonly description: string;
  readonly color: string;
}

export const PACE_PRESETS: readonly PacePreset[] = Object.freeze([
  {
    id: 'casual',
    name: 'Casual',
    episodesPerDay: 1,
    description: 'One episode a day, nice and easy',
    color: 'var(--color-pace-casual)',
  },
  {
    id: 'moderate',
    name: 'Moderate',
    episodesPerDay: 3,
    description: 'A few episodes each evening',
    color: 'var(--color-pace-moderate)',
  },
  {
    id: 'dedicated',
    name: 'Dedicated',
    episodesPerDay: 6,
    description: 'A solid daily session',
    color: 'var(--color-pace-dedicated)',
  },
  {
    id: 'hardcore',
    name: 'Hardcore',
    episodesPerDay: 10,
    description: 'Full afternoon commitment',
    color: 'var(--color-pace-hardcore)',
  },
  {
    id: 'marathon',
    name: 'Marathon',
    episodesPerDay: 16,
    description: 'Sleep is optional',
    color: 'var(--color-pace-marathon)',
  },
]);

export const MIN_EPISODES_PER_DAY = 1;
export const MAX_EPISODES_PER_DAY = 24;
export const DEFAULT_EPISODE_RUNTIME = 24;
