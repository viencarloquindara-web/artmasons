'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { invalidateClientCache } from '../../hooks/useArtworks';

export default function CreateArtworkPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [cloudinaryImages, setCloudinaryImages] = useState<{
    thumbnail?: string;
    medium?: string;
    full?: string;
  }>({});

  const [form, setForm] = useState({
    name: '',
    artist: '',
    year: '',
    originalDimensions: '',
    sellingDimensions: '',
    price: '',
    currency: 'AED',
    image: '',
    artistLifespan: '',
    slug: '',
    letter: '',
    location: '',
    hammerPrice: '',
    category: 'popular-art',
    sku: '',
  });

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === 'name' && !form.slug
        ? {
          slug: value
            .toLowerCase()
            .replace(/[^\w\s-]/g, '')
            .replace(/\s+/g, '-')
            .replace(/-+/g, '-')
            .trim(),
        }
        : {}),
    }));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImagePreview(URL.createObjectURL(file));

    if (!form.slug) {
      showToast('Please fill in artwork name first to generate a slug', 'error');
      return;
    }

    setUploading(true);
    try {
      // Upload the image once to Cloudinary
      const uploadData = new FormData();
      uploadData.append('file', file);
      uploadData.append('artworkSlug', form.slug);
      uploadData.append('sizeVariant', 'full');

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: uploadData,
      });

      if (res.ok) {
        const data = await res.json();
        // Use the same URL for all variants — Cloudinary serves optimized sizes via delivery URL transforms
        setCloudinaryImages({
          thumbnail: data.url,
          medium: data.url,
          full: data.url,
        });
        // Also set the primary image field so it's never empty
        setForm((prev) => ({ ...prev, image: data.url }));
        showToast('Image uploaded to Cloudinary');
      } else {
        const errData = await res.json();
        showToast(errData.error || 'Image upload failed', 'error');
      }
    } catch {
      showToast('Image upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const artworkData = {
        ...form,
        price: parseFloat(form.price) || 0,
        basePrice: parseFloat(form.price) || 0,
        slug: form.slug || form.name.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-').trim(),
        ...(Object.keys(cloudinaryImages).length > 0 ? { cloudinaryImages } : {}),
      };

      const res = await fetch('/api/admin/artworks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(artworkData),
      });

      if (res.ok) {
        invalidateClientCache(); // Bust client caches so public pages show new artwork immediately
        showToast('Artwork created successfully!');
        setTimeout(() => router.push('/admin/items'), 1000);
      } else {
        const data = await res.json();
        showToast(data.error || 'Failed to create artwork', 'error');
      }
    } catch {
      showToast('Failed to create artwork', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <Link href="/admin/items" className="admin-btn admin-btn-secondary admin-btn-sm" style={{ textDecoration: 'none' }}>
          ← Back
        </Link>
        <div className="admin-page-header" style={{ marginBottom: 0 }}>
          <h1 className="admin-page-title">Add New Artwork</h1>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
          {/* Left Column */}
          <div className="admin-card">
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>Artwork Details</h3>

            <div style={{ display: 'grid', gap: 16 }}>
              <div>
                <label className="admin-label">Name *</label>
                <input className="admin-input" name="name" value={form.name} onChange={handleChange} required />
              </div>
              <div>
                <label className="admin-label">Artist *</label>
                <input className="admin-input" name="artist" value={form.artist} onChange={handleChange} required />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label className="admin-label">Year</label>
                  <input className="admin-input" name="year" value={form.year} onChange={handleChange} />
                </div>
                <div>
                  <label className="admin-label">Artist Lifespan</label>
                  <input className="admin-input" name="artistLifespan" value={form.artistLifespan} onChange={handleChange} placeholder="e.g., 1853-1890" />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label className="admin-label">Original Dimensions</label>
                  <input className="admin-input" name="originalDimensions" value={form.originalDimensions} onChange={handleChange} placeholder="e.g., 92 x 73" />
                </div>
                <div>
                  <label className="admin-label">Selling Dimensions</label>
                  <input className="admin-input" name="sellingDimensions" value={form.sellingDimensions} onChange={handleChange} placeholder="e.g., 92 x 73" />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label className="admin-label">Price *</label>
                  <input className="admin-input" name="price" type="number" value={form.price} onChange={handleChange} required />
                </div>
                <div>
                  <label className="admin-label">Currency</label>
                  <select className="admin-select" name="currency" value={form.currency} onChange={handleChange}>
                    <option value="AED">AED</option>
                    <option value="AUD">AUD</option>
                    <option value="USD">USD</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="admin-label">Location</label>
                <input className="admin-input" name="location" value={form.location} onChange={handleChange} placeholder="Museum/Gallery where the original is located" />
              </div>
              <div>
                <label className="admin-label">Hammer Price</label>
                <input className="admin-input" name="hammerPrice" value={form.hammerPrice} onChange={handleChange} placeholder="e.g., $150M - $200M" />
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div className="admin-card">
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>Classification</h3>
              <div style={{ display: 'grid', gap: 16 }}>
                <div>
                  <label className="admin-label">Slug</label>
                  <input className="admin-input" name="slug" value={form.slug} onChange={handleChange} placeholder="Auto-generated from name" />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div>
                    <label className="admin-label">Category</label>
                    <select className="admin-select" name="category" value={form.category} onChange={handleChange}>
                      <option value="popular-art">Popular Art</option>
                      <option value="famous-art">Famous Art</option>
                    </select>
                  </div>
                  <div>
                    <label className="admin-label">Letter</label>
                    <input className="admin-input" name="letter" value={form.letter} onChange={handleChange} maxLength={1} placeholder="e.g., A" />
                  </div>
                </div>
                <div>
                  <label className="admin-label">SKU</label>
                  <input className="admin-input" name="sku" value={form.sku} onChange={handleChange} placeholder="e.g., AM-FA-001" />
                </div>
              </div>
            </div>

            <div className="admin-card">
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>Image</h3>
              <div>
                <label className="admin-label">Local Image Path</label>
                <input className="admin-input" name="image" value={form.image} onChange={handleChange} placeholder="/image/a/painting.webp" style={{ marginBottom: 16 }} />

                <label className="admin-label">Upload to Cloudinary</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="admin-input"
                  style={{ padding: '8px 12px' }}
                />
                {uploading && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8, color: '#f59e0b', fontSize: 13 }}>
                    <div className="admin-loading-spinner" style={{ width: 16, height: 16, borderWidth: 2 }} />
                    Uploading to Cloudinary...
                  </div>
                )}

                {imagePreview && (
                  <div style={{ marginTop: 16 }}>
                    <img src={imagePreview} alt="Preview" style={{ maxWidth: '100%', maxHeight: 200, borderRadius: 10, border: '1px solid rgba(248,250,252,0.08)' }} />
                  </div>
                )}

                {Object.keys(cloudinaryImages).length > 0 && (
                  <div style={{ marginTop: 12, fontSize: 13, color: '#34d399' }}>
                    ✓ Uploaded: {Object.keys(cloudinaryImages).join(', ')}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div style={{ marginTop: 24, display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
          <Link href="/admin/items" className="admin-btn admin-btn-secondary" style={{ textDecoration: 'none' }}>
            Cancel
          </Link>
          <button type="submit" className="admin-btn admin-btn-primary" disabled={loading}>
            {loading ? 'Creating...' : 'Create Artwork'}
          </button>
        </div>
      </form>

      {toast && (
        <div className={`admin-toast ${toast.type === 'success' ? 'admin-toast-success' : 'admin-toast-error'}`}>
          {toast.message}
        </div>
      )}
    </div>
  );
}
