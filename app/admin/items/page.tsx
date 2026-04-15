'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { invalidateClientCache } from '../../hooks/useArtworks';

interface ArtworkItem {
  id: string;
  name: string;
  artist: string;
  year: string;
  price: number;
  basePrice?: number;
  currency: string;
  image: string;
  slug: string;
  category: string;
  originalDimensions: string;
  sellingDimensions: string;
  location?: string;
  hammerPrice?: string;
  letter?: string;
  artistLifespan?: string;
  options?: Array<{ id: string; width: number; height: number; price: number; label: string }>;
  cloudinaryImages?: { thumbnail?: string; medium?: string; full?: string };
}

interface Pagination {
  page: number;
  perPage: number;
  total: number;
  totalPages: number;
  totalInDb: number;
}

export default function InventoryPage() {
  const [items, setItems] = useState<ArtworkItem[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1, perPage: 20, total: 0, totalPages: 0, totalInDb: 0,
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sortField, setSortField] = useState('name');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [deleteTarget, setDeleteTarget] = useState<ArtworkItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchItems = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        perPage: '20',
        search,
        category,
        sortField,
        sortDir,
      });
      const res = await fetch(`/api/admin/artworks?${params}`);
      if (res.ok) {
        const data = await res.json();
        setItems(data.items || []);
        setPagination(data.pagination || {});
      }
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [search, category, sortField, sortDir]);

  useEffect(() => {
    const debounce = setTimeout(() => fetchItems(1), 300);
    return () => clearTimeout(debounce);
  }, [fetchItems]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/artworks/${deleteTarget.slug}`, { method: 'DELETE' });
      if (res.ok) {
        invalidateClientCache(); // Bust client caches so public pages stop showing deleted artwork
        showToast(`"${deleteTarget.name}" deleted successfully`);
        setDeleteTarget(null);
        fetchItems(pagination.page);
      } else {
        showToast('Failed to delete artwork', 'error');
      }
    } catch {
      showToast('Failed to delete artwork', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const renderSortIcon = (field: string) => {
    if (sortField !== field) return null;
    return (
      <span style={{ marginLeft: 4, fontSize: 10 }}>
        {sortDir === 'asc' ? '▲' : '▼'}
      </span>
    );
  };

  // Generate page numbers
  const pageNumbers: (number | string)[] = [];
  const { page, totalPages } = pagination;
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pageNumbers.push(i);
  } else {
    pageNumbers.push(1);
    if (page > 3) pageNumbers.push('...');
    for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) pageNumbers.push(i);
    if (page < totalPages - 2) pageNumbers.push('...');
    pageNumbers.push(totalPages);
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, marginBottom: 24 }}>
        <div className="admin-page-header" style={{ marginBottom: 0 }}>
          <h1 className="admin-page-title">Inventory</h1>
          <p className="admin-page-subtitle">
            {pagination.totalInDb > 0 ? `${pagination.totalInDb} artworks in database` : 'Manage your artwork collection'}
          </p>
        </div>
        <Link href="/admin/items/create" className="admin-btn admin-btn-primary" style={{ textDecoration: 'none' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add Artwork
        </Link>
      </div>

      {/* Filters */}
      <div className="admin-card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
          <div>
            <label className="admin-label">Search</label>
            <input
              className="admin-input"
              placeholder="Search by name or artist..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div>
            <label className="admin-label">Category</label>
            <select className="admin-select" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="">All Categories</option>
              <option value="popular-art">Popular Art</option>
              <option value="famous-art">Famous Art</option>
            </select>
          </div>
          <div style={{ display: 'flex', alignItems: 'end' }}>
            <button
              className="admin-btn admin-btn-secondary"
              onClick={() => { setSearch(''); setCategory(''); setSortField('name'); setSortDir('asc'); }}
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="admin-card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '60px 0' }}>
            <div className="admin-loading-spinner" />
          </div>
        ) : items.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#64748b' }}>
            <p style={{ fontSize: 16, fontWeight: 500 }}>No artworks found</p>
            <p style={{ fontSize: 14, marginTop: 4 }}>Try adjusting your filters or seed the database first.</p>
          </div>
        ) : (
          <>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th style={{ width: 60 }}>Image</th>
                    <th onClick={() => handleSort('name')} style={{ cursor: 'pointer' }}>
                      Name {renderSortIcon('name')}
                    </th>
                    <th onClick={() => handleSort('artist')} style={{ cursor: 'pointer' }}>
                      Artist {renderSortIcon('artist')}
                    </th>
                    <th onClick={() => handleSort('price')} style={{ cursor: 'pointer' }}>
                      Price {renderSortIcon('price')}
                    </th>
                    <th>Category</th>
                    <th>Dimensions</th>
                    <th style={{ width: 140 }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <img
                          src={item.cloudinaryImages?.thumbnail || item.image}
                          alt={item.name}
                          className="admin-thumb"
                          onError={(e) => { (e.target as HTMLImageElement).src = '/artmasons_logo.webp'; }}
                        />
                      </td>
                      <td>
                        <div style={{ fontWeight: 600, maxWidth: 250, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {item.name}
                        </div>
                        <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                          {item.year}
                        </div>
                      </td>
                      <td style={{ color: '#94a3b8', maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {item.artist}
                      </td>
                      <td style={{ fontWeight: 600, color: '#fbbf24', whiteSpace: 'nowrap' }}>
                        {(() => {
                          const opts = item.options;
                          if (opts && opts.length > 1) {
                            const prices = opts.map(o => o.price).filter(p => p > 0).sort((a, b) => a - b);
                            if (prices.length > 1 && prices[0] !== prices[prices.length - 1]) {
                              return (
                                <div>
                                  <div>{item.currency || 'AED'} {prices[0]?.toLocaleString()} – {prices[prices.length - 1]?.toLocaleString()}</div>
                                  <div style={{ fontSize: 11, color: '#64748b', fontWeight: 400, marginTop: 2 }}>{opts.length} sizes</div>
                                </div>
                              );
                            }
                          }
                          return (
                            <div>
                              <div>{item.currency || 'AED'} {item.price?.toLocaleString()}</div>
                              {opts && opts.length > 1 && <div style={{ fontSize: 11, color: '#64748b', fontWeight: 400, marginTop: 2 }}>{opts.length} sizes</div>}
                            </div>
                          );
                        })()}
                      </td>
                      <td>
                        <span className={`admin-badge ${item.category === 'famous-art' ? 'admin-badge-amber' : 'admin-badge-blue'}`}>
                          {item.category === 'famous-art' ? 'Famous' : 'Popular'}
                        </span>
                      </td>
                      <td style={{ fontSize: 13, color: '#94a3b8', whiteSpace: 'nowrap' }}>
                        {item.sellingDimensions || item.originalDimensions || '—'}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <Link
                            href={`/admin/items/${item.slug}/edit`}
                            className="admin-btn admin-btn-secondary admin-btn-sm"
                            style={{ textDecoration: 'none' }}
                          >
                            Edit
                          </Link>
                          <button
                            className="admin-btn admin-btn-danger admin-btn-sm"
                            onClick={() => setDeleteTarget(item)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="admin-pagination">
                <button
                  className="admin-page-btn"
                  disabled={page <= 1}
                  onClick={() => fetchItems(page - 1)}
                >
                  ‹
                </button>
                {pageNumbers.map((p, i) =>
                  typeof p === 'string' ? (
                    <span key={`ellipsis-${i}`} style={{ padding: '0 4px', color: '#64748b' }}>...</span>
                  ) : (
                    <button
                      key={p}
                      className={`admin-page-btn ${p === page ? 'active' : ''}`}
                      onClick={() => fetchItems(p)}
                    >
                      {p}
                    </button>
                  )
                )}
                <button
                  className="admin-page-btn"
                  disabled={page >= totalPages}
                  onClick={() => fetchItems(page + 1)}
                >
                  ›
                </button>
              </div>
            )}

            <div style={{ textAlign: 'center', padding: '12px 0 20px', fontSize: 13, color: '#64748b' }}>
              Showing {(page - 1) * 20 + 1}–{Math.min(page * 20, pagination.total)} of {pagination.total} artworks
            </div>
          </>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="admin-modal-overlay" onClick={() => !deleting && setDeleteTarget(null)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <h3 className="admin-modal-title" style={{ color: '#f87171' }}>Delete Artwork</h3>
            <p style={{ color: '#94a3b8', marginBottom: 8 }}>
              Are you sure you want to delete <strong style={{ color: '#e2e8f0' }}>&quot;{deleteTarget.name}&quot;</strong>?
            </p>
            <p style={{ color: '#64748b', fontSize: 13, marginBottom: 24 }}>
              This will remove it from the database. The frontend hardcoded data will remain unchanged.
            </p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <button
                className="admin-btn admin-btn-secondary"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                className="admin-btn admin-btn-danger"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className={`admin-toast ${toast.type === 'success' ? 'admin-toast-success' : 'admin-toast-error'}`}>
          {toast.message}
        </div>
      )}
    </div>
  );
}
