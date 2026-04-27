'use client';

import React, { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { invalidateClientCache } from '../../../../hooks/useArtworks';

interface SizeOption {
  id: string;
  width: number;
  height: number;
  price: number;
  label: string;
}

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

  const [options, setOptions] = useState<SizeOption[]>([]);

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

          // Load options from Firestore data
          if (data.options && Array.isArray(data.options) && data.options.length > 0) {
            setOptions(data.options.map((opt: SizeOption, i: number) => ({
              id: opt.id || `opt${i + 1}`,
              width: opt.width || 0,
              height: opt.height || 0,
              price: opt.price || 0,
              label: opt.label || `Option ${i + 1}`,
            })));
          } else {
            // Create a default option from sellingDimensions and price
            const dims = (data.sellingDimensions || '').split('x').map((d: string) => parseFloat(d.trim()));
            const w = dims.length === 2 && !isNaN(dims[0]) ? dims[0] : 0;
            const h = dims.length === 2 && !isNaN(dims[1]) ? dims[1] : 0;
            setOptions([{
              id: 'opt1',
              width: w,
              height: h,
              price: parseFloat(data.price) || 0,
              label: 'Original Size',
            }]);
          }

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

  // Options management
  const handleOptionChange = (index: number, field: keyof SizeOption, value: string | number) => {
    setOptions(prev => {
      const updated = [...prev];
      if (field === 'width' || field === 'height' || field === 'price') {
        updated[index] = { ...updated[index], [field]: parseFloat(String(value)) || 0 };
      } else {
        updated[index] = { ...updated[index], [field]: value };
      }
      return updated;
    });
  };

  const addOption = () => {
    const newId = `opt${options.length + 1}`;
    setOptions(prev => [...prev, { id: newId, width: 0, height: 0, price: 0, label: '' }]);
  };

  const removeOption = (index: number) => {
    if (options.length <= 1) {
      showToast('Must have at least one size option', 'error');
      return;
    }
    setOptions(prev => prev.filter((_, i) => i !== index));
  };

  const setPrimaryOption = (index: number) => {
    if (index === 0) return;
    setOptions(prev => {
      const updated = [...prev];
      const selected = updated.splice(index, 1)[0];
      updated.unshift(selected);
      return updated;
    });
  };

  const exceeds270 = (opt: SizeOption) => opt.width > 270 || opt.height > 270;
  const exceeds267 = (opt: SizeOption) => (opt.width > 267 || opt.height > 267) && !exceeds270(opt);
  const hasAnyExceeding270 = options.some(exceeds270);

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
      // Sync price from the first option. Only sync sellingDimensions if the user hasn't explicitly set it.
      const primaryOption = options[0];
      const syncedPrice = primaryOption ? primaryOption.price : parseFloat(form.price) || 0;
      const syncedDimensions = form.sellingDimensions || (primaryOption && primaryOption.width > 0 && primaryOption.height > 0
        ? `${primaryOption.width} x ${primaryOption.height}`
        : form.sellingDimensions);

      const updateData = {
        ...form,
        price: syncedPrice,
        basePrice: syncedPrice,
        sellingDimensions: syncedDimensions,
        options: options.map((opt, i) => ({
          id: opt.id || `opt${i + 1}`,
          width: opt.width,
          height: opt.height,
          price: opt.price,
          label: opt.label || `${opt.width} x ${opt.height} cm`,
        })),
        ...(Object.keys(cloudinaryImages).length > 0 ? { cloudinaryImages } : {}),
      };

      const res = await fetch(`/api/admin/artworks/${slug}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData),
      });

      if (res.ok) {
        invalidateClientCache(); // Bust client caches so public pages reflect edits immediately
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
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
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
                    <label className="admin-label">Original Dimensions (cm)</label>
                    <input className="admin-input" name="originalDimensions" value={form.originalDimensions} onChange={handleChange} placeholder="e.g., 92 x 73" />
                  </div>
                  <div>
                    <label className="admin-label">Selling Dimensions (Text)</label>
                    <input className="admin-input" name="sellingDimensions" value={form.sellingDimensions} onChange={handleChange} placeholder="Override display text..." />
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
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

            {/* SIZE & PRICING OPTIONS — THE KEY NEW SECTION */}
            <div className="admin-card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>Size &amp; Pricing Options</h3>
                <button
                  type="button"
                  onClick={addOption}
                  className="admin-btn admin-btn-primary admin-btn-sm"
                  style={{ fontSize: 13 }}
                >
                  + Add Size
                </button>
              </div>

              {hasAnyExceeding270 && (
                <div style={{
                  background: 'rgba(239, 68, 68, 0.1)',
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  borderRadius: 8,
                  padding: '12px 16px',
                  marginBottom: 16,
                  fontSize: 13,
                  color: '#fca5a5',
                }}>
                  ⚠️ <strong>Warning:</strong> One or more options exceed 270cm. These will require custom quotation on the website.
                  Framing is priced for artworks up to a maximum of 270cm on either height or width.
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {options.map((opt, index) => (
                  <div
                    key={opt.id + '-' + index}
                    style={{
                      border: exceeds270(opt)
                        ? '1px solid rgba(239, 68, 68, 0.4)'
                        : exceeds267(opt)
                          ? '1px solid rgba(245, 158, 11, 0.4)'
                          : '1px solid rgba(248, 250, 252, 0.08)',
                      borderRadius: 10,
                      padding: 16,
                      background: exceeds270(opt)
                        ? 'rgba(239, 68, 68, 0.05)'
                        : exceeds267(opt)
                          ? 'rgba(245, 158, 11, 0.05)'
                          : 'rgba(248, 250, 252, 0.02)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: '#94a3b8' }}>
                        Option {index + 1}
                        {index === 0 && <span style={{ color: '#34d399', marginLeft: 8 }}>● Primary</span>}
                      </span>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        {exceeds270(opt) && (
                          <span style={{ fontSize: 11, color: '#f87171', fontWeight: 600, padding: '2px 8px', background: 'rgba(239,68,68,0.15)', borderRadius: 4 }}>
                            CUSTOM QUOTE REQUIRED
                          </span>
                        )}
                        {exceeds267(opt) && (
                          <span style={{ fontSize: 11, color: '#f59e0b', fontWeight: 600, padding: '2px 8px', background: 'rgba(245,158,11,0.15)', borderRadius: 4 }}>
                            FRAME WILL INCLUDE JOIN
                          </span>
                        )}
                        {index > 0 && (
                          <button
                            type="button"
                            onClick={() => setPrimaryOption(index)}
                            style={{
                              background: 'rgba(52, 211, 153, 0.1)',
                              border: '1px solid rgba(52, 211, 153, 0.3)',
                              color: '#10b981',
                              borderRadius: 6,
                              padding: '4px 8px',
                              fontSize: 12,
                              cursor: 'pointer',
                            }}
                          >
                            Set as Primary
                          </button>
                        )}
                        {options.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeOption(index)}
                            style={{
                              background: 'rgba(239, 68, 68, 0.1)',
                              border: '1px solid rgba(239, 68, 68, 0.3)',
                              color: '#f87171',
                              borderRadius: 6,
                              padding: '4px 8px',
                              fontSize: 12,
                              cursor: 'pointer',
                            }}
                          >
                            ✕ Remove
                          </button>
                        )}
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                      <div>
                        <label className="admin-label" style={{ fontSize: 11 }}>Height (cm)</label>
                        <input
                          className="admin-input"
                          type="number"
                          step="0.1"
                          value={opt.width || ''}
                          onChange={(e) => handleOptionChange(index, 'width', e.target.value)}
                          style={{ fontSize: 14 }}
                        />
                      </div>
                      <div>
                        <label className="admin-label" style={{ fontSize: 11 }}>Width (cm)</label>
                        <input
                          className="admin-input"
                          type="number"
                          step="0.1"
                          value={opt.height || ''}
                          onChange={(e) => handleOptionChange(index, 'height', e.target.value)}
                          style={{ fontSize: 14 }}
                        />
                      </div>
                      <div>
                        <label className="admin-label" style={{ fontSize: 11 }}>Price ({form.currency})</label>
                        <input
                          className="admin-input"
                          type="number"
                          step="0.01"
                          value={opt.price || ''}
                          onChange={(e) => handleOptionChange(index, 'price', e.target.value)}
                          style={{ fontSize: 14, fontWeight: 600, color: '#fbbf24' }}
                        />
                      </div>
                    </div>
                    <div style={{ marginTop: 8 }}>
                      <label className="admin-label" style={{ fontSize: 11 }}>Label</label>
                      <input
                        className="admin-input"
                        value={opt.label}
                        onChange={(e) => handleOptionChange(index, 'label', e.target.value)}
                        placeholder={`${opt.width} x ${opt.height} cm`}
                        style={{ fontSize: 13 }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <p style={{ fontSize: 12, color: '#64748b', marginTop: 12 }}>
                The primary option&apos;s price will be used as the base price. Selling dimensions auto-sync from the primary option.
              </p>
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
                    <p style={{ fontSize: 11, color: '#64748b', marginTop: 4, lineHeight: 1.5 }}>
                      <strong style={{ color: '#94a3b8' }}>Popular Art</strong> — Appears on Artists A-Z, search results, and artist pages.<br />
                      <strong style={{ color: '#fbbf24' }}>Famous Art</strong> — Same as above, <em>plus</em> featured in the <strong>homepage slideshow</strong> and <strong>Top 100</strong> page.
                    </p>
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

            {/* Quick Price Summary */}
            <div className="admin-card" style={{
              background: 'linear-gradient(135deg, rgba(251,191,36,0.08), rgba(251,191,36,0.02))',
              border: '1px solid rgba(251,191,36,0.2)',
            }}>
              <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12, color: '#fbbf24' }}>💰 Price Summary</h3>
              <div style={{ fontSize: 13, color: '#94a3b8' }}>
                {options.map((opt, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, padding: '4px 0', borderBottom: i < options.length - 1 ? '1px solid rgba(248,250,252,0.06)' : 'none' }}>
                    <span>{opt.label || `${opt.width} x ${opt.height} cm`}</span>
                    <span style={{ fontWeight: 600, color: exceeds270(opt) ? '#f87171' : '#fbbf24' }}>
                      {exceeds270(opt) ? 'Custom Quote' : `${form.currency} ${opt.price.toLocaleString()}`}
                    </span>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 8, paddingTop: 8, borderTop: '1px solid rgba(248,250,252,0.1)', fontSize: 12, color: '#64748b' }}>
                Base price: {form.currency} {options[0]?.price?.toLocaleString() || '0'}
                {' '}• {options.length} option{options.length !== 1 ? 's' : ''}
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
