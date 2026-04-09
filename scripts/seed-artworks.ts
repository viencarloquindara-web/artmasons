/**
 * Seed Artworks to Firebase Firestore
 * 
 * Run with: npx tsx scripts/seed-artworks.ts
 * 
 * This script reads all hardcoded artwork data from the project
 * and writes it to the Firestore 'artworks' collection.
 * It is idempotent — uses slug as document ID to prevent duplicates.
 */

import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore, writeBatch, doc, collection, getDocs } from 'firebase/firestore';

// Import artwork data
import { ARTWORKS } from '../data/artworks';
import { FAMOUS_ART } from '../data/famousAndTop100';

// Firebase config from env
import * as dotenv from 'dotenv';
dotenv.config();

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const db = getFirestore(app);

interface FirestoreArtwork {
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
  createdAt: string;
  updatedAt: string;
}

async function seedArtworks() {
  console.log('🎨 Starting artwork seeding...\n');

  const now = new Date().toISOString();
  const allRecords: FirestoreArtwork[] = [];

  // 1. Process regular artworks (popular-art)
  console.log(`📦 Processing ${ARTWORKS.length} regular artworks...`);
  for (const art of ARTWORKS) {
    allRecords.push({
      name: art.name,
      artist: art.artist,
      year: art.year,
      originalDimensions: art.originalDimensions,
      sellingDimensions: art.sellingDimensions,
      price: art.price,
      basePrice: art.basePrice || art.price,
      currency: art.currency || 'AED',
      image: art.image,
      artistLifespan: art.artistLifespan,
      slug: art.slug,
      letter: art.letter,
      location: art.location || '',
      hammerPrice: art.hammerPrice || '',
      options: art.options || [],
      category: 'popular-art',
      createdAt: now,
      updatedAt: now,
    });
  }

  // 2. Process famous / top-100 artworks
  console.log(`📦 Processing ${FAMOUS_ART.length} famous/top-100 artworks...`);
  for (const art of FAMOUS_ART) {
    const slug = art.title
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();

    // Parse original size "92.1 x 73.7 cm" to dimensions
    const sizeClean = art.originalSize.replace(/\s*cm\s*/gi, '').trim();

    allRecords.push({
      name: art.title,
      artist: art.artist,
      year: art.year,
      originalDimensions: sizeClean,
      sellingDimensions: sizeClean,
      price: art.basePrice,
      basePrice: art.basePrice,
      currency: art.currency || 'AED',
      image: art.image,
      artistLifespan: art.artistLife,
      slug: slug,
      location: art.location || '',
      hammerPrice: art.hammerPrice || '',
      options: art.options || [],
      category: 'famous-art',
      sku: art.sku,
      createdAt: now,
      updatedAt: now,
    });
  }

  // De-duplicate by slug (famous-art takes priority over popular-art for same slug)
  const slugMap = new Map<string, FirestoreArtwork>();
  for (const record of allRecords) {
    if (!slugMap.has(record.slug) || record.category === 'famous-art') {
      slugMap.set(record.slug, record);
    }
  }

  const uniqueRecords = Array.from(slugMap.values());
  console.log(`\n📊 Total unique records to seed: ${uniqueRecords.length}`);

  // Check existing count
  const artworksRef = collection(db, 'artworks');
  const existingDocs = await getDocs(artworksRef);
  console.log(`📂 Existing documents in Firestore: ${existingDocs.size}`);

  // Write in batches of 500 (Firestore limit)
  const BATCH_SIZE = 500;
  let written = 0;

  for (let i = 0; i < uniqueRecords.length; i += BATCH_SIZE) {
    const batch = writeBatch(db);
    const chunk = uniqueRecords.slice(i, i + BATCH_SIZE);

    for (const record of chunk) {
      const docRef = doc(db, 'artworks', record.slug);
      batch.set(docRef, record, { merge: true });
    }

    await batch.commit();
    written += chunk.length;
    console.log(`  ✅ Batch written: ${written}/${uniqueRecords.length}`);
  }

  console.log(`\n🎉 Seeding complete! ${written} artworks written to Firestore.`);
  process.exit(0);
}

seedArtworks().catch((err) => {
  console.error('❌ Seeding failed:', err);
  process.exit(1);
});
