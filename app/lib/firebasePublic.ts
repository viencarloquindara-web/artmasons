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
  query,
  where,
  orderBy,
  limit,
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
const CACHE_TTL = 60_000; // 60 seconds

// ---------- Core Queries ----------

/** Fetch ALL artworks from Firestore. Uses a short-lived in-memory cache. */
export async function getAllArtworks(): Promise<FirestoreArtwork[]> {
  const now = Date.now();
  if (_allArtworksCache && now - _allArtworksCache.ts < CACHE_TTL) {
    return _allArtworksCache.data;
  }

  const ref = collection(db, COLLECTION);
  const q = query(ref, orderBy('name', 'asc'));
  const snapshot = await getDocs(q);
  const data = snapshot.docs.map(docToArtwork);
  _allArtworksCache = { data, ts: now };
  return data;
}

/** Get a single artwork by its slug (document ID). */
export async function getArtworkBySlug(slug: string): Promise<FirestoreArtwork | null> {
  const docRef = doc(db, COLLECTION, slug);
  const docSnap = await getDoc(docRef);
  if (!docSnap.exists()) return null;
  return docToArtwork(docSnap as unknown as { id: string; data: () => Record<string, unknown> });
}

/** Get all artworks by a specific artist slug (name → slug comparison). */
export async function getArtworksByArtistSlug(artistSlug: string): Promise<FirestoreArtwork[]> {
  const all = await getAllArtworks();
  return all.filter((a) => generateArtistSlug(a.artist) === artistSlug);
}

/** Get all artworks matching a specific category. */
export async function getArtworksByCategory(category: string): Promise<FirestoreArtwork[]> {
  const ref = collection(db, COLLECTION);
  const q = query(ref, where('category', '==', category), orderBy('name', 'asc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(docToArtwork);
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
}
