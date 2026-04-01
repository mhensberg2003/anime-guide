import type { APIRoute } from 'astro';
import { searchAnime } from '../../lib/tmdb-client';
import { validateSearchQuery } from '../../lib/validation';

export const GET: APIRoute = async ({ url }) => {
  const queryParam = url.searchParams.get('q');
  const validation = validateSearchQuery(queryParam);

  if (!validation.ok) {
    return new Response(JSON.stringify({ error: validation.error }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const results = await searchAnime(validation.value);
    return new Response(JSON.stringify({ results }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, max-age=300',
      },
    });
  } catch (err) {
    console.error('Search API error:', err);
    return new Response(
      JSON.stringify({ error: 'Failed to search anime. Please try again.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } },
    );
  }
};
