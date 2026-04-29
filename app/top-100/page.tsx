'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Trophy, Search } from 'lucide-react';
import Breadcrumbs from '../components/Breadcrumbs';
import { useArtworksByCategory, getArtworkSlug, getArtworkImage, type FirestoreArtwork } from '../hooks/useArtworks';
import QuoteRequestModal from '../components/QuoteRequestModal';
import { useCurrency } from '../context/CurrencyContext';


const THEME_RED = '#800000';

const getPeriod = (artistLife?: string, year?: string): string => {
  if (!artistLife && !year) return 'Historical';
  const yearMatch = year?.match(/\d{4}/);
  const lifeMatch = artistLife?.match(/(\d{4})-(\d{4})/);
  let refYear = 0;
  if (yearMatch) refYear = parseInt(yearMatch[0]);
  else if (lifeMatch) refYear = parseInt(lifeMatch[1]) + 30;
  if (refYear < 1400) return 'Medieval';
  if (refYear < 1600) return 'Renaissance';
  if (refYear < 1700) return 'Baroque';
  if (refYear < 1800) return 'Rococo';
  if (refYear < 1850) return 'Neoclassicism';
  if (refYear < 1880) return 'Romanticism';
  if (refYear < 1900) return 'Impressionism';
  if (refYear < 1920) return 'Post-Impressionism';
  if (refYear < 1950) return 'Modern';
  return 'Contemporary';
};

type CollectionPainting = {
  rank: number;
  title: string;
  artist: string;
  year: string;
  period: string;
  image: string;
  slug: string;
  price: number | null;
  currency: string;
  priceLabel: string;
  hammerPrice?: string;
};

export default function Top100Page() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPeriod, setSelectedPeriod] = useState<string>('All');
  const [showQuoteModal, setShowQuoteModal] = useState(false);
  const [selectedArtwork, setSelectedArtwork] = useState<{ title: string; artist: string } | null>(null);
  const { formatPrice } = useCurrency();

  // Fetch only famous-art category from Firestore (much smaller payload)
  const { artworks: allArtworks, loading } = useArtworksByCategory('famous-art');

  // All fetched artworks are already famous-art
  const collectionPaintings: CollectionPainting[] = useMemo(() => {
    const famousArt = allArtworks;

    // Sort by SKU to preserve original Top 100 ranking
    // SKU format: AM-FA-001, AM-FA-002, etc.
    const sorted = [...famousArt].sort((a, b) => {
      const skuA = a.sku || '';
      const skuB = b.sku || '';
      const numA = parseInt(skuA.replace(/\D/g, '')) || 9999;
      const numB = parseInt(skuB.replace(/\D/g, '')) || 9999;
      return numA - numB;
    });

    return sorted.map((artwork, index) => {
      const hasOptions = Array.isArray(artwork.options) && artwork.options.length > 0;
      const mainOption = hasOptions ? artwork.options![0] : null;
      const price = mainOption?.price ?? artwork.basePrice ?? artwork.price ?? null;
      const label = mainOption?.label || 'Original Size';

      return {
        rank: index + 1,
        title: artwork.name,
        artist: artwork.artist,
        year: artwork.year || 'Unknown',
        period: getPeriod(artwork.artistLifespan, artwork.year),
        image: getArtworkImage(artwork),
        slug: artwork.slug,
        price,
        currency: artwork.currency || 'AED',
        priceLabel: label,
        hammerPrice: artwork.hammerPrice || undefined,
      };
    });
  }, [allArtworks]);

  const periods = useMemo(() => {
    const uniquePeriods = Array.from(new Set(collectionPaintings.map((p) => p.period)));
    return ['All', ...uniquePeriods.sort()];
  }, [collectionPaintings]);

  const filteredPaintings = useMemo(() => {
    let filtered = collectionPaintings;
    if (selectedPeriod !== 'All') {
      filtered = filtered.filter((p) => p.period === selectedPeriod);
    }
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((p) =>
        p.title.toLowerCase().includes(query) ||
        p.artist.toLowerCase().includes(query) ||
        p.period.toLowerCase().includes(query)
      );
    }
    return filtered;
  }, [searchQuery, selectedPeriod, collectionPaintings]);

  if (loading) {
    return (
      <main className="bg-art-texture min-h-screen text-black font-serif relative">
        <div className="w-full px-4 py-12 relative z-10">
          <div className="mb-8"><Breadcrumbs items={[{ label: 'Top 100 Paintings', href: '/top-100' }]} /></div>
          <div className="mb-12 text-center">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Trophy className="text-[#800000]" size={48} strokeWidth={1.5} />
              <h1 className="font-serif text-4xl md:text-5xl font-bold text-[#800000]">Top 100 Paintings</h1>
            </div>
          </div>
          <div className="flex flex-col justify-center items-center py-20">
            <div className="relative w-20 h-20 mb-4" style={{ animation: 'pulse 2s ease-in-out infinite' }}>
              <img src="/artmasons_logo.webp" alt="Art Masons" className="w-full h-full object-contain" />
            </div>
            <div className="flex gap-1.5 mt-2">
              <span className="w-2 h-2 bg-[#800000] rounded-full" style={{ animation: 'bounce 0.6s ease-in-out infinite' }}></span>
              <span className="w-2 h-2 bg-[#800000] rounded-full" style={{ animation: 'bounce 0.6s ease-in-out 0.2s infinite' }}></span>
              <span className="w-2 h-2 bg-[#800000] rounded-full" style={{ animation: 'bounce 0.6s ease-in-out 0.4s infinite' }}></span>
            </div>
            <span className="mt-4 font-serif text-lg text-gray-600">Loading collection...</span>
            <style>{`
              @keyframes bounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
              @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.6; } }
            `}</style>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="bg-art-texture min-h-screen text-black font-serif relative">
      <style jsx global>{`
        .bg-art-texture {
          background-color: #fdfbf7;
          background-image: url("data:image/svg+xml,%3Csvg width='6' height='6' viewBox='0 0 6 6' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23800000' fill-opacity='0.03' fill-rule='evenodd'%3E%3Cpath d='M5 0h1L0 6V5zM6 5v1H5z'/%3E%3C/g%3E%3C/svg%3E");
        }
      `}</style>

      <div className="w-full px-4 py-12 relative z-10">
        <div className="mb-8"><Breadcrumbs items={[{ label: 'Top 100 Paintings', href: '/top-100' }]} /></div>

        <div className="mb-12 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Trophy className="text-[#800000]" size={48} strokeWidth={1.5} />
            <h1 className="font-serif text-4xl md:text-5xl font-bold text-[#800000]">Top 100 Paintings</h1>
          </div>
          <p className="font-serif text-lg text-gray-600 max-w-3xl mx-auto">
            Browse our curated collection of the most celebrated masterpieces.
            Each painting is hand-painted by certified Art Masons using museum-quality materials on 100% linen canvas.
          </p>
        </div>

        <div className="mb-8 bg-white/90 shadow-sm p-6 rounded-lg backdrop-blur-sm border border-[#800000]/10">
          <div className="mb-4">
            <div className="flex-1">
              <div className="flex items-center border rounded-sm overflow-hidden bg-white" style={{ borderColor: THEME_RED }}>
                <input
                  type="text"
                  placeholder="Search by title, artist, or period..."
                  className="w-full px-4 py-3 outline-none text-base placeholder-gray-400 font-serif"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <button className="p-3 hover:bg-gray-100 transition-colors cursor-pointer">
                  <Search size={22} className="text-black" />
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {periods.map((period) => (
              <button
                key={period}
                onClick={() => setSelectedPeriod(period)}
                className={`px-4 py-2 rounded-sm font-serif text-sm transition-all cursor-pointer ${selectedPeriod === period
                  ? 'bg-[#800000] text-white shadow-md'
                  : 'bg-white text-gray-700 border border-gray-300 hover:border-[#800000] hover:text-[#800000]'
                  }`}
              >
                {period}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-6">
          <p className="font-serif text-xl text-gray-700">
            Showing <span className="font-bold text-[#800000] text-2xl">{filteredPaintings.length}</span> {filteredPaintings.length === 1 ? 'painting' : 'paintings'}
          </p>
        </div>

        {filteredPaintings.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredPaintings.map((painting) => (
              <div
                key={painting.rank}
                className="block bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-300 group hover:border-[#800000]/20 border border-transparent"
              >
                <Link href={`/artworks/${painting.slug}?from=top-100`} className="block cursor-pointer">
                  <div className="relative bg-gray-50 aspect-[3/4] overflow-hidden">
                    <Image
                      src={painting.image}
                      alt={painting.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-700"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
                      style={{ aspectRatio: '3/4' }}
                      loading="lazy"
                    />
                    <div className="absolute top-3 left-3 w-11 h-11 rounded-full bg-[#800000] backdrop-blur-sm flex items-center justify-center font-bold text-sm shadow-lg border border-[#800000]">
                      <span className="text-white">{painting.rank}</span>
                    </div>
                  </div>
                </Link>

                <div className="p-5">
                  <Link href={`/artworks/${painting.slug}?from=top-100`}>
                    <h3 className="font-serif text-base font-bold text-[#800000] mb-1.5 line-clamp-2 leading-snug min-h-[2.8rem] hover:underline cursor-pointer">
                      {painting.title}
                    </h3>
                  </Link>

                  <p className="font-serif text-sm text-gray-500 mb-1.5">{painting.year}</p>
                  <p className="font-serif text-sm text-[#4A5568] mb-3 font-medium line-clamp-1">{painting.artist}</p>

                  <div className="flex gap-0.5 mb-4 justify-center">
                    {[...Array(5)].map((_, i) => (
                      <svg key={i} className="w-5 h-5 fill-orange-400" viewBox="0 0 20 20">
                        <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
                      </svg>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 mb-4">
                    <Link href={`/artworks/${painting.slug}?from=top-100`} className="flex flex-col items-center justify-center bg-white border-2 border-gray-200 rounded-md px-3 py-2.5 text-center hover:border-[#800000] hover:bg-gray-50 transition-all cursor-pointer">
                      <div className="font-serif text-xs text-gray-600 mb-1">{painting.priceLabel}</div>
                      <div className="font-serif text-base font-bold text-[#800000]">
                        {painting.price !== null ? formatPrice(painting.price) : 'Price on request'}
                      </div>
                    </Link>
                    <button
                      onClick={() => {
                        setSelectedArtwork({ title: painting.title, artist: painting.artist });
                        setShowQuoteModal(true);
                      }}
                      className="bg-white border-2 border-gray-200 rounded-md px-3 py-2.5 text-center hover:border-[#800000] hover:bg-gray-50 transition-all cursor-pointer"
                    >
                      <div className="font-serif text-xs text-gray-600 mb-1">Custom Size</div>
                      <div className="font-serif text-base font-bold text-[#800000]">Request quote</div>
                    </button>
                  </div>

                  <div className="text-xs font-serif text-gray-500 leading-relaxed space-y-1 pt-3 border-t border-gray-100">
                    <p className="line-clamp-1">{painting.artist}</p>
                    <p className="line-clamp-1">Year: {painting.year}</p>
                    <p className="line-clamp-1 text-gray-400">Hand-painted on linen canvas</p>
                    {painting.hammerPrice && (
                      <div className="mt-2 pt-2 border-t border-amber-200 bg-gradient-to-r from-amber-50 to-yellow-50 -mx-3 px-3 py-2 rounded">
                        <p className="text-xs text-amber-900 font-bold uppercase tracking-wide mb-1">Est. Value</p>
                        <p className="text-sm font-bold text-amber-700">{painting.hammerPrice}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 bg-white/60 rounded-lg shadow-sm">
            <Trophy className="text-gray-300 mb-4" size={64} strokeWidth={1} />
            <p className="text-xl font-serif text-gray-400 mb-2">No paintings found</p>
            <p className="font-serif text-sm text-gray-500">Try adjusting your search or filters</p>
          </div>
        )}
      </div>

      <QuoteRequestModal
        open={showQuoteModal}
        onClose={() => {
          setShowQuoteModal(false);
          setSelectedArtwork(null);
        }}
        artworkTitle={selectedArtwork?.title}
        artworkArtist={selectedArtwork?.artist}
      />
    </main>
  );
}