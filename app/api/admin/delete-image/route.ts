import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { db } from '../../../lib/firebaseClient';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { invalidateCache } from '../../../lib/firebasePublic';
import crypto from 'crypto';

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

async function deleteFromCloudinary(publicId: string): Promise<boolean> {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) return false;

  const timestamp = Math.round(Date.now() / 1000);
  const paramsToSign = `public_id=${publicId}&timestamp=${timestamp}`;
  const signature = crypto
    .createHash('sha1')
    .update(paramsToSign + apiSecret)
    .digest('hex');

  try {
    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          public_id: publicId,
          api_key: apiKey,
          timestamp,
          signature,
        }),
      }
    );
    const result = await res.json();
    return result.result === 'ok';
  } catch (err) {
    console.error('Cloudinary delete error:', err);
    return false;
  }
}

function extractPublicId(url: string): string | null {
  // Cloudinary URLs: https://res.cloudinary.com/{cloud}/image/upload/v{version}/{folder}/{file}
  try {
    const match = url.match(/\/upload\/(?:v\d+\/)?(.+?)(?:\.\w+)?$/);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

export async function POST(req: Request) {
  const isAdmin = await verifyAdmin();
  if (!isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { slug, action } = await req.json();

    if (!slug || !action) {
      return NextResponse.json({ error: 'slug and action are required' }, { status: 400 });
    }

    if (action !== 'delete' && action !== 'revert') {
      return NextResponse.json({ error: 'action must be "delete" or "revert"' }, { status: 400 });
    }

    const docRef = doc(db, 'artworks', slug);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      return NextResponse.json({ error: 'Artwork not found' }, { status: 404 });
    }

    const data = docSnap.data();
    const cloudinaryImages = data.cloudinaryImages as Record<string, string> | undefined;

    // Try to delete from Cloudinary CDN
    if (cloudinaryImages) {
      const deletePromises = Object.values(cloudinaryImages)
        .filter(Boolean)
        .map((url) => {
          const publicId = extractPublicId(url);
          return publicId ? deleteFromCloudinary(publicId) : Promise.resolve(false);
        });
      await Promise.allSettled(deletePromises);
    }

    // Update Firestore: remove cloudinaryImages
    const updateData: Record<string, unknown> = {
      cloudinaryImages: null,
      updatedAt: new Date().toISOString(),
    };

    // For "revert", we keep the original `image` field as-is (it already holds the default path)
    // For "delete", also clear the image field
    if (action === 'delete') {
      updateData.image = '';
    }

    await updateDoc(docRef, updateData);
    invalidateCache();

    return NextResponse.json({
      success: true,
      action,
      message: action === 'revert'
        ? 'Reverted to default image'
        : 'Image deleted successfully',
    });
  } catch (error: unknown) {
    console.error('Delete image error:', error);
    return NextResponse.json({ error: 'Failed to process image action' }, { status: 500 });
  }
}
