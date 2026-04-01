import type {
  TmdbSearchResponse,
  TmdbTvDetails,
  TmdbSeasonDetails,
  AnimeSearchItem,
  AnimeDetails,
  SeasonInfo,
  EpisodeInfo,
} from './tmdb-types';
import { posterUrl, backdropUrl } from './tmdb-types';
import { DEFAULT_EPISODE_RUNTIME } from './pace-presets';

const TMDB_BASE = 'https://api.themoviedb.org/3';
const ANIMATION_GENRE_ID = 16;
const FETCH_TIMEOUT_MS = 8000;

function getApiKey(): string {
  const key = import.meta.env.TMDB_API_KEY;
  if (!key) {
    throw new Error('TMDB_API_KEY environment variable is not set');
  }
  return key;
}

async function tmdbFetch<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  const url = new URL(`${TMDB_BASE}${path}`);
  url.searchParams.set('api_key', getApiKey());
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const response = await fetch(url.toString(), { signal: controller.signal });
    if (!response.ok) {
      throw new Error(`TMDB API error: ${response.status} ${response.statusText}`);
    }
    return (await response.json()) as T;
  } finally {
    clearTimeout(timeout);
  }
}

export async function searchAnime(query: string): Promise<readonly AnimeSearchItem[]> {
  const data = await tmdbFetch<TmdbSearchResponse>('/search/tv', {
    query,
    include_adult: 'false',
    page: '1',
  });

  return data.results
    .filter(
      (item) =>
        item.genre_ids.includes(ANIMATION_GENRE_ID) &&
        item.origin_country.some((c) => c === 'JP'),
    )
    .slice(0, 12)
    .map((item) =>
      Object.freeze({
        id: item.id,
        name: item.name,
        posterUrl: posterUrl(item.poster_path, 'w185'),
        year: item.first_air_date ? item.first_air_date.slice(0, 4) : '',
        overview: item.overview.length > 150
          ? item.overview.slice(0, 150) + '...'
          : item.overview,
        rating: Math.round(item.vote_average * 10) / 10,
      }),
    );
}

export async function getAnimeDetails(id: number): Promise<AnimeDetails> {
  const tv = await tmdbFetch<TmdbTvDetails>(`/tv/${id}`);

  // Determine fallback runtime from series-level data
  const seriesFallbackRuntime =
    tv.episode_run_time.length > 0
      ? tv.episode_run_time[Math.floor(tv.episode_run_time.length / 2)]
      : DEFAULT_EPISODE_RUNTIME;

  // Fetch all real seasons (skip specials / season 0)
  const realSeasons = tv.seasons.filter((s) => s.season_number > 0);

  // Fetch season details sequentially to respect rate limits
  const seasonDetails: TmdbSeasonDetails[] = [];
  for (const season of realSeasons) {
    const detail = await tmdbFetch<TmdbSeasonDetails>(
      `/tv/${id}/season/${season.season_number}`,
    );
    seasonDetails.push(detail);
  }

  const seasons: SeasonInfo[] = seasonDetails.map((sd) => {
    const episodes: EpisodeInfo[] = sd.episodes.map((ep) => {
      const hasRuntime = ep.runtime !== null && ep.runtime > 0;
      return Object.freeze({
        episodeNumber: ep.episode_number,
        name: ep.name,
        runtimeMinutes: hasRuntime ? ep.runtime! : seriesFallbackRuntime,
        isFallbackRuntime: !hasRuntime,
      });
    });

    const totalRuntime = episodes.reduce((sum, ep) => sum + ep.runtimeMinutes, 0);
    const avgRuntime = episodes.length > 0 ? Math.round(totalRuntime / episodes.length) : seriesFallbackRuntime;

    return Object.freeze({
      seasonNumber: sd.season_number,
      name: sd.name,
      episodeCount: episodes.length,
      episodes,
      totalRuntimeMinutes: totalRuntime,
      averageEpisodeMinutes: avgRuntime,
    });
  });

  const totalRuntime = seasons.reduce((sum, s) => sum + s.totalRuntimeMinutes, 0);
  const totalEpisodes = seasons.reduce((sum, s) => sum + s.episodeCount, 0);
  const avgEpisode = totalEpisodes > 0 ? Math.round(totalRuntime / totalEpisodes) : seriesFallbackRuntime;

  return Object.freeze({
    id: tv.id,
    name: tv.name,
    originalName: tv.original_name,
    posterUrl: posterUrl(tv.poster_path, 'w500'),
    backdropUrl: backdropUrl(tv.backdrop_path),
    overview: tv.overview,
    year: tv.first_air_date ? tv.first_air_date.slice(0, 4) : '',
    totalEpisodes,
    totalSeasons: seasons.length,
    status: tv.status,
    rating: Math.round(tv.vote_average * 10) / 10,
    genres: tv.genres.map((g) => g.name),
    seasons,
    totalRuntimeMinutes: totalRuntime,
    averageEpisodeMinutes: avgEpisode,
  });
}
