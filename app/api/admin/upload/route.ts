import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';
import { cookies } from 'next/headers';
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

export async function POST(req: Request) {
  const isAdmin = await verifyAdmin();
  if (!isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;
    const artworkSlug = formData.get('artworkSlug') as string;
    const sizeVariant = formData.get('sizeVariant') as string || 'full'; // thumbnail, medium, full

    if (!file || !artworkSlug) {
      return NextResponse.json({ error: 'File and artworkSlug are required' }, { status: 400 });
    }

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;
    const folder = process.env.CLOUDINARY_FOLDER || 'artmasons';

    if (!cloudName || !apiKey || !apiSecret) {
      return NextResponse.json({ error: 'Cloudinary not configured' }, { status: 500 });
    }

    // Determine transformation based on size variant
    let transformation = '';
    switch (sizeVariant) {
      case 'thumbnail':
        transformation = 'c_fill,w_200,h_200,q_80';
        break;
      case 'medium':
        transformation = 'c_limit,w_800,h_800,q_85';
        break;
      case 'full':
      default:
        transformation = 'c_limit,w_2000,h_2000,q_90';
        break;
    }

    // Build the upload parameters
    const timestamp = Math.round(Date.now() / 1000);
    const uploadFolder = `${folder}/${artworkSlug}/${sizeVariant}`;

    // Generate signature
    const paramsToSign = `folder=${uploadFolder}&timestamp=${timestamp}&transformation=${transformation}`;
    const signature = crypto
      .createHash('sha256')
      .update(paramsToSign + apiSecret)
      .digest('hex');

    // Convert file to base64
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64 = `data:${file.type};base64,${buffer.toString('base64')}`;

    // Upload to Cloudinary
    const uploadResponse = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          file: base64,
          api_key: apiKey,
          timestamp,
          folder: uploadFolder,
          signature,
          transformation,
        }),
      }
    );

    const result = await uploadResponse.json();

    if (!uploadResponse.ok) {
      console.error('Cloudinary upload error:', result);
      return NextResponse.json({ error: 'Upload failed', details: result }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      url: result.secure_url,
      publicId: result.public_id,
      sizeVariant,
    });
  } catch (error: unknown) {
    console.error('Upload error:', error);
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}
