'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import Image from 'next/image';

interface Artwork {
  id: string;
  slug: string;
  name: string;
  artist: string;
  image: string;
  cloudinaryImages?: { thumbnail?: string; medium?: string; full?: string };
  category: string;
}

interface CarouselItem {
  name: string;
  slug: string;
  artistMatch?: string;
  titleMatch?: string;
  preferredArtworkSlug?: string;
  order: number;
  image?: string;
  artworkName?: string;
}

type MatchType = 'artist' | 'title';

export default function AdminCarouselPage() {
  const [items, setItems] = useState<CarouselItem[]>([]);
  const [allArtworks, setAllArtworks] = useState<Artwork[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [hasChanges, setHasChanges] = useState(false);

  // Image picker state
  const [pickerOpenFor, setPickerOpenFor] = useState<number | null>(null);
  const [pickerSearch, setPickerSearch] = useState('');
  const pickerRef = useRef<HTMLDivElement>(null);

  // New item form
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newSlug, setNewSlug] = useState('');
  const [newMatchType, setNewMatchType] = useState<MatchType>('artist');
  const [newMatchText, setNewMatchText] = useState('');

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchCarousel = useCallback(async () => {
    try {
      const [carouselRes, artworksRes] = await Promise.all([
        fetch('/api/admin/carousel'),
        fetch('/api/public/artworks'),
      ]);

      if (carouselRes.ok) {
        const data = await carouselRes.json();
        setItems(data.items || []);
        setLastUpdated(data.updatedAt || null);
      } else {
        showToast('Failed to load carousel config', 'error');
      }

      if (artworksRes.ok) {
        const data = await artworksRes.json();
        setAllArtworks(data.artworks || []);
      }
    } catch {
      showToast('Failed to load data', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCarousel();
  }, [fetchCarousel]);

  // Close picker on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setPickerOpenFor(null);
        setPickerSearch('');
      }
    }
    if (pickerOpenFor !== null) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [pickerOpenFor]);

  // Get matching artworks for a carousel item
  const getMatchingArtworks = (item: CarouselItem): Artwork[] => {
    if (item.artistMatch) {
      const frag = item.artistMatch.toLowerCase();
      return allArtworks.filter(a => (a.artist || '').toLowerCase().includes(frag));
    }
    if (item.titleMatch) {
      const frag = item.titleMatch.toLowerCase();
      return allArtworks.filter(a => (a.name || '').toLowerCase().includes(frag));
    }
    return [];
  };

  // Get the image URL for an artwork
  const getArtworkImage = (artwork: Artwork): string => {
    return artwork.cloudinaryImages?.thumbnail || artwork.cloudinaryImages?.medium || artwork.image || '/artmasons_logo.webp';
  };

  // Get the currently selected artwork for a carousel item
  const getSelectedArtwork = (item: CarouselItem): Artwork | undefined => {
    if (item.preferredArtworkSlug) {
      return allArtworks.find(a => a.slug === item.preferredArtworkSlug);
    }
    // Fallback: use the auto-match logic (famous-art first)
    const matching = getMatchingArtworks(item);
    const famous = matching.filter(a => a.category === 'famous-art');
    return famous[0] || matching[0];
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // Pre-compute the images and names for the frontend
      const itemsToSave = items.map(item => {
        const selected = getSelectedArtwork(item);
        return {
          ...item,
          image: selected ? getArtworkImage(selected) : '',
          artworkName: selected ? selected.name : ''
        };
      });

      const res = await fetch('/api/admin/carousel', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: itemsToSave }),
      });

      if (res.ok) {
        const data = await res.json();
        setItems(data.items);
        setHasChanges(false);
        setLastUpdated(new Date().toISOString());
        showToast('Carousel saved successfully!');
      } else {
        const data = await res.json();
        showToast(data.error || 'Failed to save', 'error');
      }
    } catch {
      showToast('Failed to save carousel config', 'error');
    } finally {
      setSaving(false);
    }
  };

  const addItem = () => {
    if (!newName.trim() || !newSlug.trim() || !newMatchText.trim()) {
      showToast('All fields are required', 'error');
      return;
    }

    const newItem: CarouselItem = {
      name: newName.trim().toUpperCase(),
      slug: newSlug.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-'),
      ...(newMatchType === 'artist' ? { artistMatch: newMatchText.trim().toLowerCase() } : { titleMatch: newMatchText.trim().toLowerCase() }),
      order: items.length,
    };

    setItems(prev => [...prev, newItem]);
    setNewName('');
    setNewSlug('');
    setNewMatchText('');
    setShowAddForm(false);
    setHasChanges(true);
    showToast(`Added "${newItem.name}" to carousel`);
  };

  const removeItem = (index: number) => {
    const item = items[index];
    if (!confirm(`Remove "${item.name}" from the carousel?`)) return;
    setItems(prev => prev.filter((_, i) => i !== index).map((item, i) => ({ ...item, order: i })));
    setHasChanges(true);
  };

  const moveItem = (index: number, direction: 'up' | 'down') => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= items.length) return;
    const updated = [...items];
    [updated[index], updated[newIndex]] = [updated[newIndex], updated[index]];
    setItems(updated.map((item, i) => ({ ...item, order: i })));
    setHasChanges(true);
  };

  const selectArtwork = (itemIndex: number, artworkSlug: string) => {
    setItems(prev => prev.map((item, i) =>
      i === itemIndex ? { ...item, preferredArtworkSlug: artworkSlug } : item
    ));
    setPickerOpenFor(null);
    setPickerSearch('');
    setHasChanges(true);
  };

  const clearArtworkSelection = (itemIndex: number) => {
    setItems(prev => prev.map((item, i) => {
      if (i !== itemIndex) return item;
      const { preferredArtworkSlug, ...rest } = item;
      return rest as CarouselItem;
    }));
    setHasChanges(true);
  };

  // Auto-generate slug from name
  const handleNameChange = (value: string) => {
    setNewName(value);
    if (!newSlug || newSlug === newName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-+/g, '-').trim()) {
      setNewSlug(value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-+/g, '-').trim());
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
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div className="admin-page-header" style={{ marginBottom: 0 }}>
          <h1 className="admin-page-title">Homepage Carousel</h1>
          <p className="admin-page-subtitle">
            Manage the Popular Art carousel on the homepage • {items.length} items
            {lastUpdated && (
              <span style={{ marginLeft: 12, fontSize: 12, color: '#64748b' }}>
                Last updated: {new Date(lastUpdated).toLocaleDateString()}
              </span>
            )}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="admin-btn admin-btn-secondary"
          >
            {showAddForm ? 'Cancel' : '+ Add Item'}
          </button>
          <button
            onClick={handleSave}
            className="admin-btn admin-btn-primary"
            disabled={saving || !hasChanges}
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      {hasChanges && (
        <div style={{
          background: 'rgba(245, 158, 11, 0.1)',
          border: '1px solid rgba(245, 158, 11, 0.3)',
          borderRadius: 8,
          padding: '10px 16px',
          marginBottom: 16,
          fontSize: 13,
          color: '#fbbf24',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
        }}>
          ⚠️ You have unsaved changes. Click <strong>&quot;Save Changes&quot;</strong> to apply.
        </div>
      )}

      {/* Add Item Form */}
      {showAddForm && (
        <div className="admin-card" style={{ marginBottom: 24 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Add New Carousel Item</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <label className="admin-label">Display Name *</label>
              <input
                className="admin-input"
                value={newName}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="e.g., RENOIR"
              />
              <p style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>
                Will be displayed in uppercase on the carousel
              </p>
            </div>
            <div>
              <label className="admin-label">URL Slug *</label>
              <input
                className="admin-input"
                value={newSlug}
                onChange={(e) => setNewSlug(e.target.value)}
                placeholder="e.g., renoir"
              />
              <p style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>
                Used in the URL: /popular-art/<strong>{newSlug || 'slug'}</strong>
              </p>
            </div>
            <div>
              <label className="admin-label">Match Type *</label>
              <select
                className="admin-select"
                value={newMatchType}
                onChange={(e) => setNewMatchType(e.target.value as MatchType)}
              >
                <option value="artist">Match by Artist Name</option>
                <option value="title">Match by Artwork Title</option>
              </select>
              <p style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>
                {newMatchType === 'artist'
                  ? 'Matches artworks where the artist name contains the text below'
                  : 'Matches artworks where the title contains the text below'}
              </p>
            </div>
            <div>
              <label className="admin-label">Match Text *</label>
              <input
                className="admin-input"
                value={newMatchText}
                onChange={(e) => setNewMatchText(e.target.value)}
                placeholder={newMatchType === 'artist' ? 'e.g., renoir' : 'e.g., still life'}
              />
              <p style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>
                Case-insensitive partial match
              </p>
            </div>
          </div>
          <div style={{ marginTop: 16, display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <button onClick={() => setShowAddForm(false)} className="admin-btn admin-btn-secondary admin-btn-sm">
              Cancel
            </button>
            <button onClick={addItem} className="admin-btn admin-btn-primary admin-btn-sm">
              Add to Carousel
            </button>
          </div>
        </div>
      )}

      {/* Carousel Items List */}
      <div className="admin-card" style={{ position: 'relative', zIndex: pickerOpenFor !== null ? 50 : 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>Carousel Items</h3>
          <span style={{ fontSize: 13, color: '#64748b' }}>
            Click the image thumbnail to change the displayed artwork
          </span>
        </div>

        {items.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 0', color: '#64748b', fontSize: 14 }}>
            No carousel items yet. Click &quot;+ Add Item&quot; to get started.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {items.map((item, index) => {
              const selectedArtwork = getSelectedArtwork(item);
              const matchingCount = getMatchingArtworks(item).length;
              const isPickerOpen = pickerOpenFor === index;

              return (
                <div
                  key={`${item.slug}-${index}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '12px 16px',
                    borderRadius: 10,
                    border: '1px solid rgba(248, 250, 252, 0.08)',
                    background: 'rgba(248, 250, 252, 0.02)',
                    transition: 'all 0.15s',
                    position: 'relative',
                    zIndex: isPickerOpen ? 100 : 1,
                  }}
                >
                  {/* Order Number */}
                  <span style={{
                    width: 28,
                    height: 28,
                    borderRadius: 8,
                    background: 'rgba(245, 158, 11, 0.1)',
                    color: '#fbbf24',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 13,
                    fontWeight: 700,
                    flexShrink: 0,
                  }}>
                    {index + 1}
                  </span>

                  {/* Artwork Thumbnail — clickable to open picker */}
                  <div
                    onClick={() => {
                      setPickerOpenFor(isPickerOpen ? null : index);
                      setPickerSearch('');
                    }}
                    style={{
                      width: 52,
                      height: 52,
                      borderRadius: 8,
                      overflow: 'hidden',
                      flexShrink: 0,
                      cursor: 'pointer',
                      border: '2px solid rgba(248, 250, 252, 0.12)',
                      position: 'relative',
                      transition: 'border-color 0.15s',
                    }}
                    title="Click to change artwork image"
                  >
                    {selectedArtwork ? (
                      <Image
                        src={getArtworkImage(selectedArtwork)}
                        alt={selectedArtwork.name}
                        fill
                        sizes="52px"
                        style={{ objectFit: 'cover' }}
                      />
                    ) : (
                      <div style={{
                        width: '100%',
                        height: '100%',
                        background: 'rgba(100, 116, 139, 0.2)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 18,
                      }}>
                        🖼
                      </div>
                    )}
                    {/* Edit overlay */}
                    <div style={{
                      position: 'absolute',
                      inset: 0,
                      background: 'rgba(0,0,0,0.5)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      opacity: 0,
                      transition: 'opacity 0.15s',
                    }}
                      onMouseEnter={e => (e.currentTarget.style.opacity = '1')}
                      onMouseLeave={e => (e.currentTarget.style.opacity = '0')}
                    >
                      <span style={{ color: '#fff', fontSize: 11, fontWeight: 600 }}>Change</span>
                    </div>
                  </div>

                  {/* Item Details */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 14, color: '#f8fafc' }}>
                      {item.name}
                    </div>
                    <div style={{ fontSize: 12, color: '#64748b', marginTop: 2, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span>/popular-art/{item.slug}</span>
                      <span style={{
                        padding: '1px 6px',
                        borderRadius: 4,
                        fontSize: 11,
                        fontWeight: 600,
                        background: item.artistMatch ? 'rgba(52, 211, 153, 0.1)' : 'rgba(96, 165, 250, 0.1)',
                        color: item.artistMatch ? '#34d399' : '#60a5fa',
                      }}>
                        {item.artistMatch ? `Artist: "${item.artistMatch}"` : `Title: "${item.titleMatch}"`}
                      </span>
                      <span style={{ fontSize: 11, color: '#475569' }}>
                        {matchingCount} artwork{matchingCount !== 1 ? 's' : ''}
                      </span>
                      {selectedArtwork && (
                        <span style={{ fontSize: 11, color: '#94a3b8' }}>
                          • Showing: {selectedArtwork.name}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                    <button
                      onClick={() => moveItem(index, 'up')}
                      disabled={index === 0}
                      style={{
                        width: 30, height: 30, borderRadius: 6,
                        border: '1px solid rgba(248, 250, 252, 0.1)',
                        background: 'transparent',
                        color: index === 0 ? '#334155' : '#94a3b8',
                        cursor: index === 0 ? 'not-allowed' : 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16,
                      }}
                      title="Move up"
                    >↑</button>
                    <button
                      onClick={() => moveItem(index, 'down')}
                      disabled={index === items.length - 1}
                      style={{
                        width: 30, height: 30, borderRadius: 6,
                        border: '1px solid rgba(248, 250, 252, 0.1)',
                        background: 'transparent',
                        color: index === items.length - 1 ? '#334155' : '#94a3b8',
                        cursor: index === items.length - 1 ? 'not-allowed' : 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16,
                      }}
                      title="Move down"
                    >↓</button>
                    <button
                      onClick={() => removeItem(index)}
                      style={{
                        width: 30, height: 30, borderRadius: 6,
                        border: '1px solid rgba(239, 68, 68, 0.2)',
                        background: 'rgba(239, 68, 68, 0.05)',
                        color: '#f87171', cursor: 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14,
                      }}
                      title="Remove"
                    >✕</button>
                  </div>

                  {/* Artwork Picker Dropdown */}
                  {isPickerOpen && (
                    <div
                      ref={pickerRef}
                      style={{
                        position: 'absolute',
                        top: '100%',
                        left: 40,
                        right: 40,
                        zIndex: 50,
                        marginTop: 4,
                        background: '#1e293b',
                        border: '1px solid rgba(248, 250, 252, 0.12)',
                        borderRadius: 12,
                        boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
                        maxHeight: 380,
                        display: 'flex',
                        flexDirection: 'column',
                        overflow: 'hidden',
                      }}
                    >
                      {/* Picker Header */}
                      <div style={{
                        padding: '12px 16px',
                        borderBottom: '1px solid rgba(248, 250, 252, 0.08)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                      }}>
                        <input
                          className="admin-input"
                          value={pickerSearch}
                          onChange={e => setPickerSearch(e.target.value)}
                          placeholder="Search artworks..."
                          style={{ flex: 1, margin: 0, fontSize: 13, padding: '6px 10px' }}
                          autoFocus
                        />
                        {item.preferredArtworkSlug && (
                          <button
                            onClick={() => { clearArtworkSelection(index); setPickerOpenFor(null); }}
                            style={{
                              padding: '6px 12px', borderRadius: 6,
                              border: '1px solid rgba(248, 250, 252, 0.1)',
                              background: 'transparent', color: '#94a3b8',
                              cursor: 'pointer', fontSize: 12, whiteSpace: 'nowrap',
                            }}
                          >
                            Reset to Auto
                          </button>
                        )}
                      </div>

                      {/* Artwork Grid */}
                      <div style={{
                        overflowY: 'auto',
                        padding: 12,
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))',
                        gap: 8,
                      }}>
                        {(() => {
                          let matching = getMatchingArtworks(item);
                          if (pickerSearch.trim()) {
                            const q = pickerSearch.toLowerCase();
                            matching = matching.filter(a =>
                              a.name.toLowerCase().includes(q) ||
                              a.artist.toLowerCase().includes(q)
                            );
                          }

                          if (matching.length === 0) {
                            return (
                              <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: 20, color: '#64748b', fontSize: 13 }}>
                                {pickerSearch ? 'No matching artworks found' : 'No artworks match this filter'}
                              </div>
                            );
                          }

                          return matching.slice(0, 50).map(artwork => {
                            const isSelected = item.preferredArtworkSlug === artwork.slug ||
                              (!item.preferredArtworkSlug && selectedArtwork?.slug === artwork.slug);

                            return (
                              <div
                                key={artwork.slug}
                                onClick={() => selectArtwork(index, artwork.slug)}
                                style={{
                                  cursor: 'pointer',
                                  borderRadius: 8,
                                  overflow: 'hidden',
                                  border: isSelected
                                    ? '2px solid #fbbf24'
                                    : '2px solid transparent',
                                  transition: 'all 0.15s',
                                  background: 'rgba(248, 250, 252, 0.03)',
                                }}
                              >
                                <div style={{ position: 'relative', width: '100%', aspectRatio: '1/1' }}>
                                  <Image
                                    src={getArtworkImage(artwork)}
                                    alt={artwork.name}
                                    fill
                                    sizes="100px"
                                    style={{ objectFit: 'cover' }}
                                  />
                                  {isSelected && (
                                    <div style={{
                                      position: 'absolute', top: 4, right: 4,
                                      width: 20, height: 20, borderRadius: '50%',
                                      background: '#fbbf24', color: '#000',
                                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                                      fontSize: 12, fontWeight: 700,
                                    }}>✓</div>
                                  )}
                                </div>
                                <div style={{
                                  padding: '4px 6px',
                                  fontSize: 10,
                                  color: '#94a3b8',
                                  whiteSpace: 'nowrap',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                }}>
                                  {artwork.name}
                                </div>
                              </div>
                            );
                          });
                        })()}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Help Card */}
      <div className="admin-card" style={{ marginTop: 24, background: 'rgba(248, 250, 252, 0.02)' }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12, color: '#94a3b8' }}>ℹ️ How It Works</h3>
        <div style={{ fontSize: 13, color: '#64748b', lineHeight: 1.8 }}>
          <p style={{ marginBottom: 8 }}>
            Each carousel item shows a card on the homepage &quot;Popular Art&quot; strip.
          </p>
          <p style={{ marginBottom: 8 }}>
            <strong style={{ color: '#94a3b8' }}>Choosing the Card Image</strong> — Click the thumbnail on each item to browse all
            matching artworks and pick which painting to feature. If you don&apos;t pick one, the system auto-selects from famous artworks first.
          </p>
          <p style={{ marginBottom: 8 }}>
            <strong style={{ color: '#94a3b8' }}>Artist Match</strong> — e.g., match text &quot;monet&quot; will find all artworks
            by any artist whose name contains &quot;monet&quot;. You can then pick your favorite Monet to represent the card.
          </p>
          <p>
            <strong style={{ color: '#94a3b8' }}>Title Match</strong> — e.g., match text &quot;still life&quot; will find all artworks
            with &quot;still life&quot; in the title. Great for genre categories.
          </p>
        </div>
      </div>

      {toast && (
        <div className={`admin-toast ${toast.type === 'success' ? 'admin-toast-success' : 'admin-toast-error'}`}>
          {toast.message}
        </div>
      )}
    </div>
  );
}
