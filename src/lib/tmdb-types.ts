export interface TmdbSearchResult {
  readonly id: number;
  readonly name: string;
  readonly poster_path: string | null;
  readonly backdrop_path: string | null;
  readonly first_air_date: string;
  readonly overview: string;
  readonly genre_ids: readonly number[];
  readonly origin_country: readonly string[];
  readonly vote_average: number;
}

export interface TmdbSearchResponse {
  readonly page: number;
  readonly results: readonly TmdbSearchResult[];
  readonly total_pages: number;
  readonly total_results: number;
}

export interface TmdbTvDetails {
  readonly id: number;
  readonly name: string;
  readonly original_name: string;
  readonly poster_path: string | null;
  readonly backdrop_path: string | null;
  readonly overview: string;
  readonly first_air_date: string;
  readonly number_of_seasons: number;
  readonly number_of_episodes: number;
  readonly episode_run_time: readonly number[];
  readonly genres: readonly { readonly id: number; readonly name: string }[];
  readonly status: string;
  readonly vote_average: number;
  readonly seasons: readonly TmdbSeasonSummary[];
}

export interface TmdbSeasonSummary {
  readonly id: number;
  readonly season_number: number;
  readonly name: string;
  readonly episode_count: number;
  readonly air_date: string | null;
  readonly poster_path: string | null;
  readonly overview: string;
}

export interface TmdbSeasonDetails {
  readonly id: number;
  readonly season_number: number;
  readonly name: string;
  readonly episodes: readonly TmdbEpisode[];
  readonly air_date: string | null;
  readonly poster_path: string | null;
  readonly overview: string;
}

export interface TmdbEpisode {
  readonly id: number;
  readonly episode_number: number;
  readonly name: string;
  readonly overview: string;
  readonly runtime: number | null;
  readonly air_date: string | null;
  readonly still_path: string | null;
  readonly vote_average: number;
}

// Shaped types for our frontend
export interface AnimeSearchItem {
  readonly id: number;
  readonly name: string;
  readonly posterUrl: string | null;
  readonly year: string;
  readonly overview: string;
  readonly rating: number;
}

export interface AnimeDetails {
  readonly id: number;
  readonly name: string;
  readonly originalName: string;
  readonly posterUrl: string | null;
  readonly backdropUrl: string | null;
  readonly overview: string;
  readonly year: string;
  readonly totalEpisodes: number;
  readonly totalSeasons: number;
  readonly status: string;
  readonly rating: number;
  readonly genres: readonly string[];
  readonly seasons: readonly SeasonInfo[];
  readonly totalRuntimeMinutes: number;
  readonly averageEpisodeMinutes: number;
}

export interface SeasonInfo {
  readonly seasonNumber: number;
  readonly name: string;
  readonly episodeCount: number;
  readonly episodes: readonly EpisodeInfo[];
  readonly totalRuntimeMinutes: number;
  readonly averageEpisodeMinutes: number;
}

export interface EpisodeInfo {
  readonly episodeNumber: number;
  readonly name: string;
  readonly runtimeMinutes: number;
  readonly isFallbackRuntime: boolean;
}

const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p';

export function posterUrl(path: string | null, size: 'w185' | 'w342' | 'w500' = 'w342'): string | null {
  return path ? `${TMDB_IMAGE_BASE}/${size}${path}` : null;
}

export function backdropUrl(path: string | null, size: 'w780' | 'w1280' | 'original' = 'w1280'): string | null {
  return path ? `${TMDB_IMAGE_BASE}/${size}${path}` : null;
}
