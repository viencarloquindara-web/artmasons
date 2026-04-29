import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { db } from '../../../lib/firebaseClient';
import { doc, getDoc, setDoc } from 'firebase/firestore';

export const dynamic = 'force-dynamic';

function getJwtSecret() {
  const secret = process.env.ADMIN_JWT_SECRET || 'artmasons-fallback-secret';
  return new TextEncoder().encode(secret);
}

async function verifyAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get('admin_token')?.value;
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    return payload.role === 'admin';
  } catch {
    return false;
  }
}

// Default carousel items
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
  const isAdmin = await verifyAdmin();
  if (!isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const docRef = doc(db, 'settings', 'homepage-carousel');
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const data = docSnap.data();
      const items = (data.items || []).sort(
        (a: { order: number }, b: { order: number }) => a.order - b.order
      );
      return NextResponse.json({ items, updatedAt: data.updatedAt || null });
    }

    return NextResponse.json({ items: DEFAULT_CAROUSEL, updatedAt: null });
  } catch (error: unknown) {
    console.error('Admin carousel GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch carousel config' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  const isAdmin = await verifyAdmin();
  if (!isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { items } = body;

    if (!Array.isArray(items)) {
      return NextResponse.json({ error: 'Items must be an array' }, { status: 400 });
    }

    // Validate each item
    for (const item of items) {
      if (!item.name || !item.slug) {
        return NextResponse.json({ error: 'Each item must have a name and slug' }, { status: 400 });
      }
      if (!item.artistMatch && !item.titleMatch) {
        return NextResponse.json({ error: 'Each item must have either artistMatch or titleMatch' }, { status: 400 });
      }
    }

    // Re-index order
    const orderedItems = items.map((item: Record<string, unknown>, index: number) => ({
      name: item.name,
      slug: item.slug,
      ...(item.artistMatch ? { artistMatch: item.artistMatch } : {}),
      ...(item.titleMatch ? { titleMatch: item.titleMatch } : {}),
      ...(item.preferredArtworkSlug ? { preferredArtworkSlug: item.preferredArtworkSlug } : {}),
      ...(item.image ? { image: item.image } : {}),
      ...(item.artworkName ? { artworkName: item.artworkName } : {}),
      order: index,
    }));

    const docRef = doc(db, 'settings', 'homepage-carousel');
    await setDoc(docRef, {
      items: orderedItems,
      updatedAt: new Date().toISOString(),
    });

    return NextResponse.json({ success: true, items: orderedItems });
  } catch (error: unknown) {
    console.error('Admin carousel PUT error:', error);
    return NextResponse.json({ error: 'Failed to save carousel config' }, { status: 500 });
  }
}
