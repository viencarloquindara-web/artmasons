'use client';

/**
 * React hook for fetching artwork data from the public API.
 * Used by client components as a replacement for static data imports.
 */

import { useState, useEffect } from 'react';
import type { FirestoreArtwork } from '../lib/firebasePublic';

// Re-export the type for convenience
export type { FirestoreArtwork };

// In-memory client-side cache + in-flight request deduplication
const clientCache: Record<string, { data: FirestoreArtwork[]; ts: number }> = {};
const inFlightRequests = new Map<string, Promise<FirestoreArtwork[]>>();
const CLIENT_CACHE_TTL = 120_000; // 2 minutes — fast repeat browsing while picking up admin changes quickly

/** Invalidate ALL client-side artwork caches (in-memory + localStorage).
 *  Call this from admin pages after create/edit/delete so that public pages
 *  pick up the latest data on the very next navigation. */
export function invalidateClientCache(): void {
  // 1. Clear in-memory cache
  for (const key of Object.keys(clientCache)) {
    delete clientCache[key];
  }

  // 2. Clear all artmasons-related localStorage entries
  try {
    if (typeof window !== 'undefined') {
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('artmasons_')) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach(k => localStorage.removeItem(k));
    }
  } catch {} // ignore storage errors
}

async function fetchArtworks(params?: Record<string, string>, onFastCache?: (data: FirestoreArtwork[]) => void): Promise<FirestoreArtwork[]> {
  const searchParams = new URLSearchParams();
  if (params) {
    Object.entries(params).forEach(([k, v]) => searchParams.append(k, v));
  }
  const cacheKey = 'artmasons_' + (searchParams.toString() || '__all__');

  // Check in-memory cache
  const cached = clientCache[cacheKey];
  if (cached && Date.now() - cached.ts < CLIENT_CACHE_TTL) {
    onFastCache?.(cached.data);
    return cached.data;
  }

  // Check localStorage cache (persistent across reloads) for instant UI painting
  try {
    if (typeof window !== 'undefined') {
      const storageItem = localStorage.getItem(cacheKey);
      if (storageItem) {
        const parsed = JSON.parse(storageItem);
        // Paint immediately from warm localStorage cache (up to 5 min) while revalidating in background if needed
        if (Date.now() - parsed.ts < 5 * 60_000) {
          onFastCache?.(parsed.data);
          // If strictly within TTL, don't even bother fetching
          if (Date.now() - parsed.ts < CLIENT_CACHE_TTL) {
            clientCache[cacheKey] = parsed;
            return parsed.data;
          }
        }
      }
    }
  } catch {} // ignore localstorage errors

  // Deduplicate simultaneous identical fetches (e.g. Hero + PopularArtCarousel both querying famous-art)
  const existingFlight = inFlightRequests.get(cacheKey);
  if (existingFlight) {
    return existingFlight;
  }

  const requestPromise = (async () => {
    // Fetch fresh data with retry logic
    let lastError: Error | null = null;
    const MAX_RETRIES = 3;
    for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
      try {
        const paramStr = searchParams.toString();
        const url = paramStr ? `/api/public/artworks?${paramStr}` : '/api/public/artworks';
        const res = await fetch(url);
        if (!res.ok) throw new Error('Failed to fetch artworks');
        const json = await res.json();
        const data = json.artworks as FirestoreArtwork[];

        // Store in caches
        const cacheObj = { data, ts: Date.now() };
        clientCache[cacheKey] = cacheObj;
        try {
          if (typeof window !== 'undefined') {
            localStorage.setItem(cacheKey, JSON.stringify(cacheObj));
          }
        } catch {}

        return data;
      } catch (err) {
        lastError = err instanceof Error ? err : new Error(String(err));
        // Wait before retry (exponential backoff: 500ms, 1s, 2s)
        if (attempt < MAX_RETRIES - 1) {
          await new Promise(resolve => setTimeout(resolve, 500 * Math.pow(2, attempt)));
        }
      }
    }

    // All retries failed — try to return stale cached data if any
    try {
      if (typeof window !== 'undefined') {
        const storageItem = localStorage.getItem(cacheKey);
        if (storageItem) {
          const parsed = JSON.parse(storageItem);
          if (parsed.data?.length > 0) {
            onFastCache?.(parsed.data);
            return parsed.data;
          }
        }
      }
    } catch {}

    throw lastError || new Error('Failed to fetch artworks');
  })();

  inFlightRequests.set(cacheKey, requestPromise);
  try {
    return await requestPromise;
  } finally {
    inFlightRequests.delete(cacheKey);
  }
}

/** Normalize artist names to prevent duplicates from typos in the database */
export function normalizeArtistName(name: string): string {
  const n = name.trim();
  if (n === 'Hilaire Germain Edgar Degas' || n === 'Edgar Degas') return 'Hilaire Germaine Edgar Degas';
  if (n === 'Michaelangelo Merisi Da Caravaggio') return 'Michelangelo Merisi Da Caravaggio';
  if (n === 'Paul Cezanne') return 'Paul Cézanne';
  if (n === 'Frans Halls') return 'Frans Hals';
  if (n === 'Jean The Younger Clouet') return 'Francois Clouet';
  if (n === 'Wasilly Kadinsky') return 'Wassily Kadinsky';
  if (n === 'Diego Rodriguez De Silva Velazquez') return 'Diego Velázquez';
  if (n === 'Johannes Vermeer Van Delft') return 'Johannes Vermeer';
  return n;
}

/** Fetch all artworks. Auto-refetches when the browser tab regains focus. */
export function useArtworks() {
  const [artworks, setArtworks] = useState<FirestoreArtwork[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fetchCount, setFetchCount] = useState(0);

  // Re-fetch whenever fetchCount changes (initial mount + focus events)
  useEffect(() => {
    let cancelled = false;

    fetchArtworks(undefined, (fastData) => {
      if (!cancelled) {
        const normalizedData = fastData.map(a => ({ ...a, artist: normalizeArtistName(a.artist) }));
        setArtworks(normalizedData);
        setLoading(false);
      }
    })
      .then((data) => {
        if (!cancelled) {
          const normalizedData = data.map(a => ({ ...a, artist: normalizeArtistName(a.artist) }));
          setArtworks(normalizedData);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message);
          setLoading(false);
        }
      });
      
    return () => { cancelled = true; };
  }, [fetchCount]);

  // Listen for window focus — when user switches back from admin tab, refetch
  // but DON'T invalidate caches so the UI stays painted with existing data
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const onFocus = () => {
      // Trigger a background revalidation without clearing displayed data
      setFetchCount(c => c + 1);
    };

    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, []);

  return { artworks, loading, error };
}

/** Fetch artworks with custom query params. */
export function useArtworksQuery(params: Record<string, string>) {
  const [artworks, setArtworks] = useState<FirestoreArtwork[]>([]);
  const [loadedParams, setLoadedParams] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const paramsString = JSON.stringify(params);
  const loading = loadedParams !== paramsString;

  useEffect(() => {
    let cancelled = false;
    const currentParams = JSON.parse(paramsString);

    fetchArtworks(currentParams, (fastData) => {
      if (!cancelled) {
        const normalizedData = fastData.map(a => ({ ...a, artist: normalizeArtistName(a.artist) }));
        setArtworks(normalizedData);
        setLoadedParams(paramsString);
      }
    })
      .then((data) => {
        if (!cancelled) {
          const normalizedData = data.map(a => ({ ...a, artist: normalizeArtistName(a.artist) }));
          setArtworks(normalizedData);
          setLoadedParams(paramsString);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message);
          setLoadedParams(paramsString);
        }
      });
    return () => { cancelled = true; };
  }, [paramsString]);

  return { artworks, loading, error };
}

/** Fetch artworks filtered by category (e.g., 'famous-art').
 *  This is much lighter than useArtworks() for pages that only need one category. */
export function useArtworksByCategory(category: string) {
  const [artworks, setArtworks] = useState<FirestoreArtwork[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fetchCount, setFetchCount] = useState(0);

  useEffect(() => {
    let cancelled = false;

    fetchArtworks({ category }, (fastData) => {
      if (!cancelled) {
        const normalizedData = fastData.map(a => ({ ...a, artist: normalizeArtistName(a.artist) }));
        setArtworks(normalizedData);
        setLoading(false);
      }
    })
      .then((data) => {
        if (!cancelled) {
          const normalizedData = data.map(a => ({ ...a, artist: normalizeArtistName(a.artist) }));
          setArtworks(normalizedData);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message);
          setLoading(false);
        }
      });

    return () => { cancelled = true; };
  }, [category, fetchCount]);

  // Re-fetch on focus
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onFocus = () => setFetchCount(c => c + 1);
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, []);

  return { artworks, loading, error };
}

// ---------- Slug Utilities (shared with firebasePublic.ts) ----------

export function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

export function generateArtistSlug(artist: string): string {
  return generateSlug(artist);
}

export function getArtworkSlug(artwork: { slug?: string; name: string } | string): string {
  if (typeof artwork === 'string') return generateSlug(artwork);
  return artwork.slug || generateSlug(artwork.name);
}

/** Get the best available image URL for an artwork, preferring Cloudinary variants. */
export function getArtworkImage(artwork: FirestoreArtwork, variant: 'thumbnail' | 'medium' | 'full' = 'medium'): string {
  if (artwork.cloudinaryImages) {
    const ci = artwork.cloudinaryImages;
    if (variant === 'thumbnail') return ci.thumbnail || ci.medium || ci.full || artwork.image || '';
    if (variant === 'full') return ci.full || ci.medium || artwork.image || '';
    return ci.medium || ci.full || artwork.image || '';
  }
  return artwork.image || '';
}
