import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { db } from '../../../lib/firebaseClient';
import { collection, addDoc, doc as firestoreDoc } from 'firebase/firestore';
import { getAllArtworks, invalidateCache } from '../../../lib/firebasePublic';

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

export async function GET(req: Request) {
  const isAdmin = await verifyAdmin();
  if (!isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const url = new URL(req.url);
    const page = parseInt(url.searchParams.get('page') || '1');
    const perPage = parseInt(url.searchParams.get('perPage') || '20');
    const search = url.searchParams.get('search') || '';
    const category = url.searchParams.get('category') || '';
    const sortField = url.searchParams.get('sortField') || 'name';
    const sortDir = url.searchParams.get('sortDir') || 'asc';

    // Fetch ALL artworks using the same proven method as the public API
    const fetchedArtworks = await getAllArtworks();
    let allDocs = fetchedArtworks.map(a => ({ ...a } as Record<string, unknown>));
    const totalCount = allDocs.length;

    // Filter by category in-memory
    if (category) {
      allDocs = allDocs.filter((doc) => (doc.category as string) === category);
    }

    // Client-side search filter
    if (search) {
      const searchLower = search.toLowerCase();
      allDocs = allDocs.filter((doc) =>
        (doc.name as string || '').toLowerCase().includes(searchLower) ||
        (doc.artist as string || '').toLowerCase().includes(searchLower) ||
        (doc.slug as string || '').toLowerCase().includes(searchLower)
      );
    }

    // Sort in-memory
    allDocs.sort((a, b) => {
      const valA = (a[sortField] as string | number) ?? '';
      const valB = (b[sortField] as string | number) ?? '';
      let cmp = 0;
      if (typeof valA === 'number' && typeof valB === 'number') {
        cmp = valA - valB;
      } else {
        cmp = String(valA).localeCompare(String(valB));
      }
      return sortDir === 'desc' ? -cmp : cmp;
    });

    // Pagination
    const total = allDocs.length;
    const totalPages = Math.ceil(total / perPage);
    const start = (page - 1) * perPage;
    const items = allDocs.slice(start, start + perPage);

    return NextResponse.json({
      items,
      pagination: { page, perPage, total, totalPages, totalInDb: totalCount },
    });
  } catch (error: unknown) {
    console.error('Error fetching artworks:', error);
    return NextResponse.json({ error: 'Failed to fetch artworks' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const isAdmin = await verifyAdmin();
  if (!isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const now = new Date().toISOString();

    const artworkData = {
      ...body,
      createdAt: now,
      updatedAt: now,
    };

    // If no local image path was provided but Cloudinary images exist, use the Cloudinary URL as the primary image
    if (!artworkData.image && artworkData.cloudinaryImages) {
      const ci = artworkData.cloudinaryImages;
      artworkData.image = ci.medium || ci.full || ci.thumbnail || '';
    }

    // Use slug as document ID if provided
    if (artworkData.slug) {
      const { setDoc } = await import('firebase/firestore');
      const docRef = firestoreDoc(db, 'artworks', artworkData.slug);
      await setDoc(docRef, artworkData);
      invalidateCache();
      return NextResponse.json({ id: artworkData.slug, ...artworkData }, { status: 201 });
    }

    const docRef = await addDoc(collection(db, 'artworks'), artworkData);
    invalidateCache();
    return NextResponse.json({ id: docRef.id, ...artworkData }, { status: 201 });
  } catch (error: unknown) {
    console.error('Error creating artwork:', error);
    return NextResponse.json({ error: 'Failed to create artwork' }, { status: 500 });
  }
}
