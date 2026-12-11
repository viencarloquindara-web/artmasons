/**
 * Firebase Public Data Access Layer
 * 
 * Server-side helpers for fetching artwork data from Firestore.
 * These functions are used by both Server Components and API routes
 * to pull live data from the database instead of static files.
 */

import { db } from './firebaseClient';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  getCountFromServer,
} from 'firebase/firestore';

// ---------- Shared Type ----------
export interface FirestoreArtwork {
  id: string;
  name: string;
  artist: string;
  year: string;
  originalDimensions: string;
  sellingDimensions: string;
  price: number;
  basePrice?: number;
  currency: string;
  image: string;
  cloudinaryImages?: {
    thumbnail?: string;
    medium?: string;
    full?: string;
  };
  artistLifespan: string;
  slug: string;
  letter?: string;
  location?: string;
  hammerPrice?: string;
  options?: Array<{ id: string; width: number; height: number; price: number; label: string }>;
  category: string;
  sku?: string;
  createdAt?: string;
  updatedAt?: string;
}

const COLLECTION = 'artworks';

// ---------- Helpers ----------

function docToArtwork(docSnap: { id: string; data: () => Record<string, unknown> }): FirestoreArtwork {
  const d = docSnap.data() as Record<string, unknown>;
  return {
    id: docSnap.id,
    name: (d.name as string) || '',
    artist: (d.artist as string) || '',
    year: (d.year as string) || '',
    originalDimensions: (d.originalDimensions as string) || '',
    sellingDimensions: (d.sellingDimensions as string) || '',
    price: (d.price as number) || 0,
    basePrice: (d.basePrice as number) || (d.price as number) || 0,
    currency: (d.currency as string) || 'AED',
    image: (d.image as string) || '',
    cloudinaryImages: d.cloudinaryImages as FirestoreArtwork['cloudinaryImages'],
    artistLifespan: (d.artistLifespan as string) || '',
    slug: (d.slug as string) || docSnap.id,
    letter: (d.letter as string) || '',
    location: (d.location as string) || '',
    hammerPrice: (d.hammerPrice as string) || '',
    options: (d.options as FirestoreArtwork['options']) || [],
    category: (d.category as string) || 'popular-art',
    sku: (d.sku as string) || '',
    createdAt: (d.createdAt as string) || '',
    updatedAt: (d.updatedAt as string) || '',
  };
}

// Cache for expensive queries (lasts for the lifetime of the serverless function invocation)
let _allArtworksCache: { data: FirestoreArtwork[]; ts: number } | null = null;
let _allArtworksPromise: Promise<FirestoreArtwork[]> | null = null;
const _singleArtworkCache = new Map<string, { data: FirestoreArtwork | null; ts: number }>();
const CACHE_TTL = 120_000; // 2 minutes — invalidated immediately by invalidateCache() on admin writes

// ---------- Core Queries ----------

/** Fetch ALL artworks from Firestore. Deduplicates concurrent in-flight scans and caches in memory. */
export async function getAllArtworks(): Promise<FirestoreArtwork[]> {
  const now = Date.now();
  if (_allArtworksCache && now - _allArtworksCache.ts < CACHE_TTL) {
    return _allArtworksCache.data;
  }

  if (_allArtworksPromise) {
    return _allArtworksPromise;
  }

  _allArtworksPromise = (async () => {
    try {
      const ref = collection(db, COLLECTION);
      const snapshot = await getDocs(ref);
      const data = snapshot.docs.map(docToArtwork);
      data.sort((a, b) => a.name.localeCompare(b.name));

      const ts = Date.now();
      _allArtworksCache = { data, ts };
      return data;
    } finally {
      _allArtworksPromise = null;
    }
  })();

  return _allArtworksPromise;
}

/** Get a single artwork by its slug (document ID), checking warm caches before hitting Firestore. */
export async function getArtworkBySlug(slug: string): Promise<FirestoreArtwork | null> {
  const now = Date.now();

  // Fast path 1: warm full-catalog cache (O(n) memory scan ~0.1ms vs 300ms+ Firestore RTT)
  if (_allArtworksCache && now - _allArtworksCache.ts < CACHE_TTL) {
    const found = _allArtworksCache.data.find((a) => a.slug === slug || a.id === slug);
    if (found) return found;
  }

  // Fast path 2: per-slug cache
  const singleCached = _singleArtworkCache.get(slug);
  if (singleCached && now - singleCached.ts < CACHE_TTL) {
    return singleCached.data;
  }

  const docRef = doc(db, COLLECTION, slug);
  const docSnap = await getDoc(docRef);
  const result = docSnap.exists()
    ? docToArtwork(docSnap as unknown as { id: string; data: () => Record<string, unknown> })
    : null;
  _singleArtworkCache.set(slug, { data: result, ts: Date.now() });
  return result;
}

/** Get all artworks by a specific artist slug (name → slug comparison). */
export async function getArtworksByArtistSlug(artistSlug: string): Promise<FirestoreArtwork[]> {
  const all = await getAllArtworks();
  return all.filter((a) => generateArtistSlug(a.artist) === artistSlug);
}

/** Get all artworks matching a specific category. */
export async function getArtworksByCategory(category: string): Promise<FirestoreArtwork[]> {
  const all = await getAllArtworks();
  return all.filter(a => a.category === category);
}

/** Get the total count of artworks in the database. */
export async function getArtworkCount(): Promise<number> {
  const ref = collection(db, COLLECTION);
  const countSnap = await getCountFromServer(ref);
  return countSnap.data().count;
}

/** Get artworks by a list of slugs. */
export async function getArtworksBySlugs(slugs: string[]): Promise<FirestoreArtwork[]> {
  if (slugs.length === 0) return [];
  // Fetch individually from cache/all and filter
  const all = await getAllArtworks();
  const slugSet = new Set(slugs);
  return all.filter((a) => slugSet.has(a.slug));
}

/** Search artworks by text query (name, artist, year). */
export async function searchArtworks(queryText: string): Promise<FirestoreArtwork[]> {
  const all = await getAllArtworks();
  const lower = queryText.toLowerCase();
  return all.filter(
    (a) =>
      a.name.toLowerCase().includes(lower) ||
      a.artist.toLowerCase().includes(lower) ||
      a.year.includes(lower)
  );
}

/** Get unique artists from all artworks. */
export async function getUniqueArtists(): Promise<string[]> {
  const all = await getAllArtworks();
  const artists = new Set(all.map((a) => a.artist));
  return Array.from(artists).sort();
}

/** Get artworks by artist name (exact match). */
export async function getArtworksByArtistName(artistName: string): Promise<FirestoreArtwork[]> {
  const all = await getAllArtworks();
  return all.filter((a) => a.artist === artistName);
}

/** Get similar artworks (same artist, different slug). */
export async function getSimilarArtworks(artist: string, excludeSlug: string, maxCount = 4): Promise<FirestoreArtwork[]> {
  const all = await getAllArtworks();
  return all
    .filter((a) => a.artist === artist && a.slug !== excludeSlug)
    .slice(0, maxCount);
}

// ---------- Slug Utilities ----------

export function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

export function generateArtistSlug(artist: string): string {
  return artist
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

/** Enrich artwork with a default option if it has none. */
export function enrichArtworkWithOptions(artwork: FirestoreArtwork): FirestoreArtwork {
  if (artwork.options && artwork.options.length > 0) return artwork;

  const dimensions = artwork.sellingDimensions.split('x').map((d) => parseFloat(d.trim()));
  if (dimensions.length !== 2 || isNaN(dimensions[0]) || isNaN(dimensions[1])) {
    return { ...artwork, currency: 'AED', basePrice: artwork.price };
  }

  const [width, height] = dimensions;
  return {
    ...artwork,
    currency: 'AED',
    basePrice: artwork.price,
    options: [
      {
        id: 'opt1',
        width,
        height,
        price: artwork.price,
        label: 'Original Size',
      },
    ],
  };
}

/** Invalidate the in-memory cache (call after admin writes). */
export function invalidateCache(): void {
  _allArtworksCache = null;
  _allArtworksPromise = null;
  _singleArtworkCache.clear();
}
