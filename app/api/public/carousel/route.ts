import { NextResponse } from 'next/server';
import { db } from '../../../lib/firebaseClient';
import { doc, getDoc } from 'firebase/firestore';

export const dynamic = 'force-dynamic';

// Default carousel items (fallback if Firestore doc doesn't exist)
const DEFAULT_CAROUSEL = [
  { name: 'MONET', slug: 'monet', artistMatch: 'monet', order: 0 },
  { name: 'KLIMT', slug: 'klimt', artistMatch: 'klimt', order: 1 },
  { name: 'MATISSE', slug: 'matisse', artistMatch: 'matisse', order: 2 },
  { name: 'VAN GOGH', slug: 'van-gogh', artistMatch: 'van gogh', order: 3 },
  { name: 'PICASSO', slug: 'picasso', artistMatch: 'picasso', order: 4 },
  { name: 'DA VINCI', slug: 'da-vinci', artistMatch: 'leonardo', order: 5 },
  { name: 'DEGAS', slug: 'degas', artistMatch: 'degas', order: 6 },
  { name: 'STILL LIFES', slug: 'still-lifes', titleMatch: 'still life', order: 7 },
  { name: 'LANDSCAPES', slug: 'landscapes', titleMatch: 'landscape', order: 8 },
  { name: 'PORTRAITS', slug: 'portraits', titleMatch: 'portrait', order: 9 },
];

export async function GET() {
  try {
    const docRef = doc(db, 'settings', 'homepage-carousel');
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const data = docSnap.data();
      const items = (data.items || []).sort(
        (a: { order: number }, b: { order: number }) => a.order - b.order
      );
      return NextResponse.json({ items });
    }

    // Return defaults if no Firestore config exists
    return NextResponse.json({ items: DEFAULT_CAROUSEL });
  } catch (error: unknown) {
    console.error('Carousel API error:', error);
    // Return defaults on error
    return NextResponse.json({ items: DEFAULT_CAROUSEL });
  }
}
