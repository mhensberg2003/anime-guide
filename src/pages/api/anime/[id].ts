import type { APIRoute } from 'astro';
import { getAnimeDetails } from '../../../lib/tmdb-client';
import { validateAnimeId } from '../../../lib/validation';

export const GET: APIRoute = async ({ params }) => {
  const validation = validateAnimeId(params.id);

  if (!validation.ok) {
    return new Response(JSON.stringify({ error: validation.error }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const anime = await getAnimeDetails(validation.value);
    return new Response(JSON.stringify({ anime }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, max-age=3600',
      },
    });
  } catch (err) {
    console.error('Anime details API error:', err);
    const message = err instanceof Error && err.message.includes('404')
      ? 'Anime not found'
      : 'Failed to fetch anime details. Please try again.';
    const status = message === 'Anime not found' ? 404 : 500;
    return new Response(JSON.stringify({ error: message }), {
      status,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
