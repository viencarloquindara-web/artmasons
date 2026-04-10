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

export const revalidate = 300; // Cache API responses for 5 minutes at the edge CDN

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

    return NextResponse.json({ artworks });
  } catch (error: unknown) {
    console.error('Public artworks API error:', error);
    return NextResponse.json({ error: 'Failed to fetch artworks' }, { status: 500 });
  }
}
