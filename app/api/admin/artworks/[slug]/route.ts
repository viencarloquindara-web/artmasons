import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { db } from '../../../../lib/firebaseClient';
import { doc, getDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { invalidateCache } from '../../../../lib/firebasePublic';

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

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const isAdmin = await verifyAdmin();
  if (!isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { slug } = await params;

  try {
    const docRef = doc(db, 'artworks', slug);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) {
      return NextResponse.json({ error: 'Artwork not found' }, { status: 404 });
    }
    return NextResponse.json({ id: docSnap.id, ...docSnap.data() });
  } catch (error: unknown) {
    console.error('Error fetching artwork:', error);
    return NextResponse.json({ error: 'Failed to fetch artwork' }, { status: 500 });
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const isAdmin = await verifyAdmin();
  if (!isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { slug } = await params;

  try {
    const body = await req.json();
    const docRef = doc(db, 'artworks', slug);

    // Check existence
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) {
      return NextResponse.json({ error: 'Artwork not found' }, { status: 404 });
    }

    const updateData = {
      ...body,
      updatedAt: new Date().toISOString(),
    };

    // If options exist, sync the primary option's price so interface minPrice calculates correctly
    if (docSnap.data().options && Array.isArray(docSnap.data().options) && docSnap.data().options.length > 0) {
      updateData.options = [...docSnap.data().options];
      updateData.options[0] = {
        ...updateData.options[0],
        price: updateData.price || docSnap.data().price
      };
    }

    await updateDoc(docRef, updateData);
    invalidateCache(); // Clear the public artwork cache so frontend showcases update immediately

    return NextResponse.json({ id: slug, ...docSnap.data(), ...updateData });
  } catch (error: unknown) {
    console.error('Error updating artwork:', error);
    return NextResponse.json({ error: 'Failed to update artwork' }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const isAdmin = await verifyAdmin();
  if (!isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { slug } = await params;

  try {
    const docRef = doc(db, 'artworks', slug);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) {
      return NextResponse.json({ error: 'Artwork not found' }, { status: 404 });
    }

    await deleteDoc(docRef);
    return NextResponse.json({ success: true, deleted: slug });
  } catch (error: unknown) {
    console.error('Error deleting artwork:', error);
    return NextResponse.json({ error: 'Failed to delete artwork' }, { status: 500 });
  }
}
