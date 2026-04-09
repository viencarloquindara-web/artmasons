'use client';

import React, { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function EditArtworkPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deletingImage, setDeletingImage] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [originalImage, setOriginalImage] = useState<string>('');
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

  useEffect(() => {
    async function fetchArtwork() {
      try {
        const res = await fetch(`/api/admin/artworks/${slug}`);
        if (res.ok) {
          const data = await res.json();
          setForm({
            name: data.name || '',
            artist: data.artist || '',
            year: data.year || '',
            originalDimensions: data.originalDimensions || '',
            sellingDimensions: data.sellingDimensions || '',
            price: String(data.price || ''),
            currency: data.currency || 'AED',
            image: data.image || '',
            artistLifespan: data.artistLifespan || '',
            slug: data.slug || '',
            letter: data.letter || '',
            location: data.location || '',
            hammerPrice: data.hammerPrice || '',
            category: data.category || 'popular-art',
            sku: data.sku || '',
          });
          if (data.cloudinaryImages) {
            setCloudinaryImages(data.cloudinaryImages);
          }
          setOriginalImage(data.image || '');
        } else {
          showToast('Artwork not found', 'error');
        }
      } catch {
        showToast('Failed to load artwork', 'error');
      } finally {
        setLoading(false);
      }
    }
    fetchArtwork();
  }, [slug]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImagePreview(URL.createObjectURL(file));
    setUploading(true);
    try {
      for (const variant of ['thumbnail', 'medium', 'full'] as const) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('artworkSlug', form.slug || slug);
        formData.append('sizeVariant', variant);

        const res = await fetch('/api/admin/upload', {
          method: 'POST',
          body: formData,
        });

        if (res.ok) {
          const data = await res.json();
          setCloudinaryImages((prev) => ({ ...prev, [variant]: data.url }));
        }
      }
      showToast('Images uploaded to Cloudinary');
    } catch {
      showToast('Image upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleImageAction = async (action: 'delete' | 'revert') => {
    const confirmMsg = action === 'delete'
      ? 'Delete the image from Cloudinary and clear it? This cannot be undone.'
      : 'Revert to the default image? Cloudinary images will be removed.';
    if (!confirm(confirmMsg)) return;

    setDeletingImage(true);
    try {
      const res = await fetch('/api/admin/delete-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug: form.slug || slug, action }),
      });

      if (res.ok) {
        setCloudinaryImages({});
        setImagePreview(null);
        if (action === 'delete') {
          setForm((prev) => ({ ...prev, image: '' }));
        } else {
          setForm((prev) => ({ ...prev, image: originalImage }));
        }
        showToast(action === 'delete' ? 'Image deleted' : 'Reverted to default image');
      } else {
        const data = await res.json();
        showToast(data.error || 'Failed to process image action', 'error');
      }
    } catch {
      showToast('Failed to process image action', 'error');
    } finally {
      setDeletingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const updateData = {
        ...form,
        price: parseFloat(form.price) || 0,
        basePrice: parseFloat(form.price) || 0,
        ...(Object.keys(cloudinaryImages).length > 0 ? { cloudinaryImages } : {}),
      };

      const res = await fetch(`/api/admin/artworks/${slug}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData),
      });

      if (res.ok) {
        showToast('Artwork updated successfully!');
        setTimeout(() => router.push('/admin/items'), 1000);
      } else {
        const data = await res.json();
        showToast(data.error || 'Failed to update', 'error');
      }
    } catch {
      showToast('Failed to update artwork', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <div className="admin-loading-spinner" />
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <Link href="/admin/items" className="admin-btn admin-btn-secondary admin-btn-sm" style={{ textDecoration: 'none' }}>
          ← Back
        </Link>
        <div className="admin-page-header" style={{ marginBottom: 0 }}>
          <h1 className="admin-page-title">Edit Artwork</h1>
          <p className="admin-page-subtitle" style={{ marginTop: 2 }}>{form.name}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
          {/* Left Column */}
          <div className="admin-card">
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>Artwork Details</h3>
            <div style={{ display: 'grid', gap: 16 }}>
              <div>
                <label className="admin-label">Name</label>
                <input className="admin-input" name="name" value={form.name} onChange={handleChange} required />
              </div>
              <div>
                <label className="admin-label">Artist</label>
                <input className="admin-input" name="artist" value={form.artist} onChange={handleChange} required />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label className="admin-label">Year</label>
                  <input className="admin-input" name="year" value={form.year} onChange={handleChange} />
                </div>
                <div>
                  <label className="admin-label">Artist Lifespan</label>
                  <input className="admin-input" name="artistLifespan" value={form.artistLifespan} onChange={handleChange} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label className="admin-label">Original Dimensions</label>
                  <input className="admin-input" name="originalDimensions" value={form.originalDimensions} onChange={handleChange} />
                </div>
                <div>
                  <label className="admin-label">Selling Dimensions</label>
                  <input className="admin-input" name="sellingDimensions" value={form.sellingDimensions} onChange={handleChange} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label className="admin-label">Price</label>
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
                <input className="admin-input" name="location" value={form.location} onChange={handleChange} />
              </div>
              <div>
                <label className="admin-label">Hammer Price</label>
                <input className="admin-input" name="hammerPrice" value={form.hammerPrice} onChange={handleChange} />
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
                  <input className="admin-input" name="slug" value={form.slug} onChange={handleChange} disabled style={{ opacity: 0.6 }} />
                  <p style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>Slug cannot be changed (it&apos;s the document ID)</p>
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
                    <input className="admin-input" name="letter" value={form.letter} onChange={handleChange} maxLength={1} />
                  </div>
                </div>
                <div>
                  <label className="admin-label">SKU</label>
                  <input className="admin-input" name="sku" value={form.sku} onChange={handleChange} />
                </div>
              </div>
            </div>

            <div className="admin-card">
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>Image</h3>
              <div>
                {/* Current image */}
                <div style={{ marginBottom: 16 }}>
                  <label className="admin-label">Current Image</label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 4 }}>
                    <img
                      src={cloudinaryImages?.medium || form.image || '/artmasons_logo.webp'}
                      alt={form.name}
                      style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 10, border: '1px solid rgba(248,250,252,0.08)' }}
                      onError={(e) => { (e.target as HTMLImageElement).src = '/artmasons_logo.webp'; }}
                    />
                    <div style={{ fontSize: 13, color: '#94a3b8' }}>
                      <div>{form.image}</div>
                      {cloudinaryImages.full && <div style={{ color: '#34d399', marginTop: 4 }}>✓ Cloudinary uploaded</div>}
                    </div>
                  </div>
                </div>

                <label className="admin-label">Local Image Path</label>
                <input className="admin-input" name="image" value={form.image} onChange={handleChange} style={{ marginBottom: 16 }} />

                <label className="admin-label">Upload/Replace Image (Cloudinary)</label>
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
                    Uploading...
                  </div>
                )}

                {imagePreview && (
                  <div style={{ marginTop: 16 }}>
                    <img src={imagePreview} alt="New preview" style={{ maxWidth: '100%', maxHeight: 200, borderRadius: 10, border: '1px solid rgba(248,250,252,0.08)' }} />
                  </div>
                )}

                {/* Image action buttons */}
                <div style={{ display: 'flex', gap: 10, marginTop: 16, flexWrap: 'wrap' }}>
                  {cloudinaryImages.full && originalImage && (
                    <button
                      type="button"
                      onClick={() => handleImageAction('revert')}
                      disabled={deletingImage}
                      className="admin-btn admin-btn-secondary admin-btn-sm"
                      style={{ fontSize: 13 }}
                    >
                      {deletingImage ? 'Processing...' : 'Revert to Default'}
                    </button>
                  )}
                  {(cloudinaryImages.full || form.image) && (
                    <button
                      type="button"
                      onClick={() => handleImageAction('delete')}
                      disabled={deletingImage}
                      className="admin-btn admin-btn-sm"
                      style={{ fontSize: 13, background: '#dc2626', color: '#fff', border: 'none' }}
                    >
                      {deletingImage ? 'Deleting...' : 'Delete Image'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div style={{ marginTop: 24, display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
          <Link href="/admin/items" className="admin-btn admin-btn-secondary" style={{ textDecoration: 'none' }}>
            Cancel
          </Link>
          <button type="submit" className="admin-btn admin-btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Changes'}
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
