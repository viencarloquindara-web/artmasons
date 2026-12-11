/**
 * Public API route for fetching artwork data from Firestore.
 * 
 * No authentication required — this serves the public website.
 * Supports query params: q (search), category, artist, slugs, page, perPage
 */

import { NextResponse } from 'next/server';
import {
  getAllArtworks,
  searchArtworks,
  getArtworksByCategory,
  getArtworksByArtistSlug,
  getArtworksBySlugs,
  type FirestoreArtwork,
} from '../../../lib/firebasePublic';

export const dynamic = 'force-dynamic'; // Always serve fresh data — the server-side cache (60s TTL) handles performance

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const q = url.searchParams.get('q') || '';
    const category = url.searchParams.get('category') || '';
    const artist = url.searchParams.get('artist') || '';
    const slugsParam = url.searchParams.get('slugs') || '';

    let artworks: FirestoreArtwork[] = [];

    if (q) {
      artworks = await searchArtworks(q);
    } else if (category) {
      artworks = await getArtworksByCategory(category);
    } else if (artist) {
      artworks = await getArtworksByArtistSlug(artist);
    } else if (slugsParam) {
      const slugs = slugsParam.split(',').filter(Boolean);
      artworks = await getArtworksBySlugs(slugs);
    } else {
      artworks = await getAllArtworks();
    }

    const response = NextResponse.json({ artworks });
    response.headers.set('Cache-Control', 'public, max-age=30, s-maxage=60, stale-while-revalidate=300');
    response.headers.set('CDN-Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
    response.headers.set('Vercel-CDN-Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
    return response;
  } catch (error: unknown) {
    console.error('Public artworks API error:', error);
    const errResponse = NextResponse.json({ error: 'Failed to fetch artworks' }, { status: 500 });
    errResponse.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate');
    return errResponse;
  }
}
