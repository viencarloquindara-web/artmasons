'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { User, Grid } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Breadcrumbs from '../components/Breadcrumbs';
import { useArtworks, generateSlug, getArtworkSlug, getArtworkImage, type FirestoreArtwork } from '../hooks/useArtworks';
import { useCurrency } from '../context/CurrencyContext';
import QuoteRequestModal from '../components/QuoteRequestModal';
import { ARTIST_RECOMMENDED_IMAGES } from '../../data/artistRecommendedImages';
import { smoothScrollToY } from '../lib/smoothScroll';


const GALLERY_PANEL_VARIANTS = {
  enter: (direction: number) => ({
    opacity: 0,
    x: direction * 28,
  }),
  center: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.26, ease: [0.22, 1, 0.36, 1] as const },
  },
  exit: (direction: number) => ({
    opacity: 0,
    x: -direction * 28,
    transition: { duration: 0.18, ease: [0.4, 0, 1, 1] as const },
  }),
};

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const STORAGE_KEY = 'artistsAZSelectedLetter';
const PAGE_STATE_KEY = 'artistsAZPageState';
const ITEMS_PER_PAGE = 24;

const getArtistLetter = (artistName: string): string => {
  const cleaned = artistName.replace(/\([^)]*\)/g, '').trim();
  const parts = cleaned.split(/\s+/).filter(p => p.length > 0);
  const surname = parts.length > 0 ? parts[parts.length - 1] : artistName;
  return surname.charAt(0).toUpperCase();
};

const getArtistDates = (artistName: string, artworks: FirestoreArtwork[]): { birth?: number; death?: number } => {
  const artwork = artworks.find(item => item.artist === artistName);
  if (!artwork?.artistLifespan) return {};

  const parts = artwork.artistLifespan.split('-');
  if (parts.length === 2) {
    return {
      birth: parseInt(parts[0]) || undefined,
      death: parseInt(parts[1]) || undefined
    };
  }
  return {};
};

export default function ArtistsAZPage({ searchParams }: { searchParams?: Promise<{ view?: string }> }) {
  const { formatPrice } = useCurrency();
  const [selectedLetter, setSelectedLetter] = useState<string>('A');
  const [showAllGallery, setShowAllGallery] = useState<boolean>(true);
  const [currentPage, setCurrentPage] = useState<number>(1);

  const [urlParams, setUrlParams] = useState<{ view?: string } | null>(null);
  const [quoteArtwork, setQuoteArtwork] = useState<{title: string; artist: string} | null>(null);

  // Fetch all artworks from Firestore
  const { artworks: ARTWORKS, loading } = useArtworks();

  useEffect(() => {
    Promise.resolve(searchParams).then(params => {
      setUrlParams(params || {});
    });
  }, [searchParams]);

  useEffect(() => {
    if (loading) return; // Don't restore state until data is loaded
    try {
      if (typeof window !== 'undefined') {
        const hash = window.location.hash.replace('#', '');
        if (hash && ALPHABET.includes(hash)) {
          setSelectedLetter(hash);
          setShowAllGallery(false);
          setCurrentPage(1);
          return;
        }
      }

      if (urlParams?.view === 'gallery') {
        setShowAllGallery(true);
        setSelectedLetter('');
        setCurrentPage(1);
        return;
      }

      const savedState = sessionStorage.getItem(PAGE_STATE_KEY);

      if (savedState) {
        const { selectedLetter: savedLetter, showAllGallery: savedGallery, currentPage: savedPage, scrollPosition } = JSON.parse(savedState);

        if (savedGallery) {
          setShowAllGallery(true);
          setSelectedLetter('');
          setCurrentPage(savedPage || 1);
        } else if (savedLetter && ALPHABET.includes(savedLetter)) {
          setSelectedLetter(savedLetter);
          setShowAllGallery(false);
        }

        setTimeout(() => {
          window.scrollTo(0, scrollPosition || 0);
          sessionStorage.removeItem(PAGE_STATE_KEY);
        }, 150);
        return;
      }

      const fromHistory = typeof window !== 'undefined' && (window.history.state && window.history.state.selectedLetter);
      if (fromHistory && ALPHABET.includes(fromHistory)) {
        setTimeout(() => setSelectedLetter(fromHistory), 0);
        return;
      }
      const stored = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
      if (stored && ALPHABET.includes(stored)) {
        setTimeout(() => setSelectedLetter(stored), 0);
      }
    } catch { }
  }, [urlParams, loading]);

  useEffect(() => {
    try {
      if (typeof window !== 'undefined' && selectedLetter) {
        localStorage.setItem(STORAGE_KEY, selectedLetter);
      }
    } catch { }
  }, [selectedLetter]);

  const scrollToTop = () => {
    smoothScrollToY(0);
  };

  const selectLetter = (letter: string) => {
    setSelectedLetter(letter);
    setShowAllGallery(false);
    setCurrentPage(1);
    try {
      if (typeof window !== 'undefined') {
        const state = Object.assign({}, window.history.state, { selectedLetter: letter });
        window.history.replaceState(state, document.title);
        localStorage.setItem(STORAGE_KEY, letter);
      }
    } catch { }
  };

  const showGalleryView = () => {
    setShowAllGallery(true);
    setCurrentPage(1);
    setSelectedLetter('');
  };

  const savePageState = () => {
    try {
      const state = {
        selectedLetter,
        showAllGallery,
        currentPage,
        scrollPosition: window.scrollY
      };
      sessionStorage.setItem(PAGE_STATE_KEY, JSON.stringify(state));
    } catch { }
  };

  const getArtistSurnameForSort = (artistName: string): string => {
    const cleaned = artistName.replace(/\([^)]*\)/g, '').trim();
    const parts = cleaned.split(/\s+/).filter(p => p.length > 0);
    if (parts.length === 0) return artistName;
    return parts[parts.length - 1];
  };

  const uniqueArtists = useMemo(() => {
    const artists = ARTWORKS.map(item => item.artist);
    return Array.from(new Set(artists)).sort((a, b) => {
      const surnameA = getArtistSurnameForSort(a).toLowerCase();
      const surnameB = getArtistSurnameForSort(b).toLowerCase();
      const cmp = surnameA.localeCompare(surnameB);
      if (cmp !== 0) return cmp;
      return a.localeCompare(b);
    });
  }, [ARTWORKS]);

  const letterCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    ALPHABET.forEach(letter => {
      counts[letter] = uniqueArtists.filter(artist => getArtistLetter(artist) === letter).length;
    });
    return counts;
  }, [uniqueArtists]);

  const filteredArtists = useMemo(() => {
    if (!selectedLetter) return [];
    const artists = uniqueArtists.filter(artist => getArtistLetter(artist) === selectedLetter);
    // Sort within each letter by surname
    return artists.sort((a, b) => {
      const surnameA = getArtistSurnameForSort(a).toLowerCase();
      const surnameB = getArtistSurnameForSort(b).toLowerCase();
      const cmp = surnameA.localeCompare(surnameB);
      if (cmp !== 0) return cmp;
      return a.localeCompare(b);
    });
  }, [selectedLetter, uniqueArtists]);

  // Helper to find the recommended image for an artist
  const getRecommendedArtistImage = (artistName: string): string | null => {
    const recommendedTitle = ARTIST_RECOMMENDED_IMAGES[artistName];
    if (!recommendedTitle) return null;
    const matchLower = recommendedTitle.toLowerCase();
    const match = ARTWORKS.find(
      item => item.artist === artistName && item.name.toLowerCase() === matchLower
    );
    if (match) {
      return match.cloudinaryImages?.medium || match.cloudinaryImages?.full || match.image || null;
    }
    return null;
  };

  const getArtworksByArtist = (artist: string) => {
    return ARTWORKS.filter(item => item.artist === artist);
  };

  const getArtistSurname = (artistName: string): string => {
    const cleanedName = artistName.replace(/\([^)]*\)/g, '').trim();
    const parts = cleanedName.trim().split(/\s+/).filter(part => part.length > 0);
    if (parts.length === 0) return artistName;
    return parts[parts.length - 1];
  };

  const allArtworks = useMemo(() => {
    return [...ARTWORKS].sort((a, b) => {
      const surnameA = getArtistSurname(a.artist);
      const surnameB = getArtistSurname(b.artist);
      const surnameCompare = surnameA.localeCompare(surnameB);
      if (surnameCompare !== 0) return surnameCompare;
      const artistCompare = a.artist.localeCompare(b.artist);
      if (artistCompare !== 0) return artistCompare;
      return a.name.localeCompare(b.name);
    });
  }, [ARTWORKS]);

  const totalPages = Math.ceil(allArtworks.length / ITEMS_PER_PAGE);

  const displayedArtworks = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return allArtworks.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [allArtworks, currentPage]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    scrollToTop();
  };

  // Loading state
  if (loading) {
    return (
      <main className="bg-art-texture min-h-screen text-black font-serif relative">
        <div className="w-full px-4 py-12 relative z-10">
          <div className="mb-8"><Breadcrumbs items={[{ label: 'Artists A-Z', href: '/artists-a-z' }]} /></div>
          <div className="mb-12">
            <h1 className="font-serif text-4xl md:text-5xl font-bold mb-4 text-[#800000]">Artists A-Z</h1>
          </div>
          <div className="flex flex-col justify-center items-center py-20">
            <div className="relative w-20 h-20 mb-4" style={{ animation: 'pulse 2s ease-in-out infinite' }}>
              <Image src="/artmasons_logo.webp" alt="Art Masons" fill sizes="80px" className="object-contain" priority />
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
        .custom-scrollbar::-webkit-scrollbar {
          height: 6px;
          background-color: rgba(0,0,0,0.05);
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: #800000;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background-color: rgba(0,0,0,0.05);
          border-radius: 10px;
        }
        .custom-scrollbar {
          scrollbar-width: thin;
          scrollbar-color: #800000 rgba(0,0,0,0.05);
        }
      `}</style>

      <div className="w-full px-4 py-12 relative z-10">

        <div className="mb-8">
          <Breadcrumbs items={[{ label: 'Artists A-Z', href: '/artists-a-z' }]} />
        </div>

        <div className="mb-12">
          <h1 className="font-serif text-4xl md:text-5xl font-bold mb-4 text-[#800000]">Artists A-Z</h1>
          <p className="font-serif text-lg text-gray-600 max-w-3xl">
            Explore our curated collection of master artists from throughout history. Browse by last name to discover their available works.
          </p>
        </div>

        <div className="flex justify-center mb-10">
          <div
            role="tablist"
            aria-label="Gallery view mode"
            className="bg-gray-100 p-1.5 rounded-full inline-grid grid-cols-2 relative shadow-inner"
          >
            {/* Smooth spring-animated active pill sliding between Discover Gallery & Artist Gallery A-Z */}
            <motion.span
              aria-hidden="true"
              className="absolute top-1.5 bottom-1.5 left-1.5 w-[calc(50%-6px)] rounded-full bg-[#800000] shadow-md pointer-events-none"
              initial={false}
              animate={{ x: showAllGallery ? '0%' : '100%' }}
              transition={{ type: 'spring', stiffness: 420, damping: 34, mass: 0.75 }}
            />
            <button
              type="button"
              role="tab"
              aria-selected={showAllGallery}
              onClick={showGalleryView}
              className={`px-5 sm:px-8 md:px-10 py-3 rounded-full text-base sm:text-lg font-serif font-bold transition-colors duration-200 relative z-10 text-center flex items-center justify-center whitespace-nowrap min-w-[155px] sm:min-w-[205px] ${
                showAllGallery ? 'text-white' : 'text-gray-500 hover:text-[#800000]'
              }`}
            >
              Discover Gallery
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={!showAllGallery}
              onClick={() => {
                setShowAllGallery(false);
                if (!selectedLetter) setSelectedLetter('A');
                setCurrentPage(1);
              }}
              className={`px-5 sm:px-8 md:px-10 py-3 rounded-full text-base sm:text-lg font-serif font-bold transition-colors duration-200 relative z-10 text-center flex items-center justify-center whitespace-nowrap min-w-[155px] sm:min-w-[205px] ${
                !showAllGallery ? 'text-white' : 'text-gray-500 hover:text-[#800000]'
              }`}
            >
              Artist Gallery A-Z
            </button>
          </div>
        </div>

        <div className="min-h-[400px] overflow-x-clip">
          <AnimatePresence mode="wait" initial={false} custom={showAllGallery ? -1 : 1}>
          {showAllGallery ? (
            <motion.div
              key="discover-gallery"
              custom={-1}
              variants={GALLERY_PANEL_VARIANTS}
              initial="enter"
              animate="center"
              exit="exit"
            >
              <div className="mb-6">
                <h2 className="font-serif text-2xl font-bold text-gray-800">
                  <span className="text-4xl font-bold text-[#800000]">{allArtworks.length}</span> Artworks in Gallery
                  <span className="ml-4 text-lg text-gray-600">
                    (Showing {displayedArtworks.length} of {allArtworks.length})
                  </span>
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {displayedArtworks.map((artwork, idx) => (
                  <div
                    key={idx}
                    className="block bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-300 group hover:border-[#800000]/20 border border-transparent"
                  >
                    <Link href={`/artworks/${getArtworkSlug(artwork)}`} onClick={savePageState} className="block cursor-pointer">
                      <div className="relative bg-gray-50 aspect-[3/4] overflow-hidden">
                        <Image
                          src={getArtworkImage(artwork)}
                          alt={artwork.name}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-700"
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
                          style={{ aspectRatio: '3/4' }}
                          loading="lazy"
                        />
                      </div>
                    </Link>

                    <div className="p-5">
                      <Link href={`/artworks/${getArtworkSlug(artwork)}`} onClick={savePageState}>
                        <h3 className="font-serif text-base font-bold text-[#800000] mb-1.5 line-clamp-2 leading-snug min-h-[2.8rem] hover:underline cursor-pointer">
                          {artwork.name}
                        </h3>
                      </Link>

                      <p className="font-serif text-sm text-gray-500 mb-1.5">{artwork.year}</p>
                      <p className="font-serif text-sm text-[#4A5568] mb-3 font-medium line-clamp-1">{artwork.artist}</p>

                      <div className="flex gap-0.5 mb-4 justify-center">
                        {[...Array(5)].map((_, i) => (
                          <svg key={i} className="w-5 h-5 fill-orange-400" viewBox="0 0 20 20">
                            <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
                          </svg>
                        ))}
                      </div>

                      <div className="grid grid-cols-2 gap-2.5 mb-4">
                        <Link href={`/artworks/${getArtworkSlug(artwork)}`} onClick={savePageState} className="flex flex-col items-center justify-center bg-white border-2 border-gray-200 rounded-md px-3 py-2.5 text-center hover:border-[#800000] hover:bg-gray-50 transition-all cursor-pointer">
                          <div className="font-serif text-xs text-gray-600 mb-1">{artwork.options?.[0]?.label || 'Original Size'}</div>
                          <div className="font-serif text-base font-bold text-[#800000]">
                            {artwork.options?.[0]?.price ? formatPrice(artwork.options[0].price) : (artwork.price ? formatPrice(artwork.price) : 'Price on request')}
                          </div>
                        </Link>
                        <button 
                          onClick={(e) => { e.preventDefault(); setQuoteArtwork({title: artwork.name, artist: artwork.artist}); }}
                          className="bg-white border-2 border-gray-200 rounded-md px-3 py-2.5 text-center hover:border-[#800000] hover:bg-gray-50 transition-all cursor-pointer"
                        >
                          <div className="font-serif text-xs text-gray-600 mb-1">Custom Size</div>
                          <div className="font-serif text-base font-bold text-[#800000]">Request quote</div>
                        </button>
                      </div>

                      <div className="text-xs font-serif text-gray-500 leading-relaxed space-y-1 pt-3 border-t border-gray-100">
                        <p className="line-clamp-1">{artwork.artist}</p>
                        <p className="line-clamp-1">Year: {artwork.year}</p>
                        <p className="line-clamp-1 text-gray-400">Hand-painted on linen canvas</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {totalPages > 1 && (
                <div className="flex justify-center items-center gap-2 py-8 mt-4 flex-wrap">
                  <button onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 1} className="px-4 py-2 bg-white border border-gray-300 rounded text-gray-700 hover:border-[#800000] hover:text-[#800000] disabled:opacity-50 disabled:cursor-not-allowed font-serif transition-colors">Previous</button>
                  <div className="flex flex-1 overflow-x-auto gap-2 px-2 max-w-[80vw] md:max-w-[500px] pb-2 custom-scrollbar">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                      <button
                        key={page}
                        onClick={() => handlePageChange(page)}
                        className={`flex-shrink-0 w-10 h-10 rounded border font-serif font-bold transition-all ${currentPage === page ? 'bg-[#800000] text-white border-[#800000]' : 'bg-white text-gray-700 border-gray-300 hover:border-[#800000] hover:text-[#800000]'}`}
                      >
                        {page}
                      </button>
                    ))}
                  </div>
                  <button onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage === totalPages} className="px-4 py-2 bg-white border border-gray-300 rounded text-gray-700 hover:border-[#800000] hover:text-[#800000] disabled:opacity-50 disabled:cursor-not-allowed font-serif transition-colors">Next</button>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="artist-gallery-az"
              custom={1}
              variants={GALLERY_PANEL_VARIANTS}
              initial="enter"
              animate="center"
              exit="exit"
            >
              {filteredArtists.length > 0 ? (
                <>
              <div className="mb-6">
                <h2 className="font-serif text-2xl font-bold text-gray-800">
                  <span className="text-4xl font-bold text-[#800000]">{filteredArtists.length}</span> {filteredArtists.length === 1 ? 'Artist' : 'Artists'} starting with &ldquo;{selectedLetter}&rdquo;
                </h2>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {filteredArtists.map((artist, idx) => {
                  const artworks = getArtworksByArtist(artist);
                  const dates = getArtistDates(artist, ARTWORKS);

                  // Use recommended image if available, otherwise fallback to first artwork
                  let artistImage = getRecommendedArtistImage(artist);
                  if (!artistImage && artworks.length > 0) {
                    const first = artworks[0];
                    artistImage = first.cloudinaryImages?.medium || first.cloudinaryImages?.full || first.image || null;
                  }

                  return (
                    <div key={idx} className="group flex flex-col h-full rounded-xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-300 bg-white border border-gray-100">
                      <Link href={`/artists-a-z/${generateSlug(artist)}`} onClick={savePageState} className="relative block w-full aspect-[3/4] overflow-hidden cursor-pointer bg-gray-100">
                        {artistImage ? (
                          <Image src={artistImage} alt={artist} fill className="object-cover transition-transform duration-700 group-hover:scale-110" sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" style={{ aspectRatio: '3/4' }} loading="lazy" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-400"><User size={48} /></div>
                        )}
                      </Link>
                      <div className="flex-1 p-2 flex flex-col">
                        <div>
                          <h3 className="font-serif text-lg font-bold text-[#800000] leading-snug mb-0.5">
                            <Link href={`/artists-a-z/${generateSlug(artist)}`} onClick={savePageState} className="hover:text-[#600000] transition-colors">{artist}</Link>
                          </h3>
                          {(dates.birth || dates.death) && (
                            <p className="font-serif text-sm text-gray-500 italic mb-1.5">{dates.birth || '?'} - {dates.death || '?'}</p>
                          )}
                        </div>
                        <div>
                          <Link href={`/artists-a-z/${generateSlug(artist)}`} onClick={savePageState} className="inline-flex items-center text-xs font-bold tracking-wider text-[#800000] uppercase border-b border-[#800000]/20 hover:border-[#800000] transition-all pb-0.5">View full gallery</Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 bg-white/60 shadow-sm rounded-lg">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4"><User className="text-gray-400" size={40} /></div>
              <p className="text-xl font-serif text-gray-400 mb-2">No artists found for letter &ldquo;{selectedLetter}&rdquo;</p>
              <p className="font-serif text-sm text-gray-500">Try selecting a different letter above</p>
            </div>
          )}
            </motion.div>
          )}
          </AnimatePresence>
        </div>

        {!showAllGallery && (
          <div className="flex justify-center items-center gap-2 py-8 mt-4 flex-wrap">
            <button
              onClick={() => {
                const currentIndex = ALPHABET.indexOf(selectedLetter || 'A');
                let prevIndex = currentIndex - 1;
                while (prevIndex >= 0 && letterCounts[ALPHABET[prevIndex]] === 0) { prevIndex--; }
                if (prevIndex >= 0) { selectLetter(ALPHABET[prevIndex]); scrollToTop(); }
              }}
              disabled={(() => {
                const currentIndex = ALPHABET.indexOf(selectedLetter || 'A');
                let prevIndex = currentIndex - 1;
                while (prevIndex >= 0 && letterCounts[ALPHABET[prevIndex]] === 0) { prevIndex--; }
                return prevIndex < 0;
              })()}
              className="px-4 py-2 bg-white border border-gray-300 rounded text-gray-700 hover:border-[#800000] hover:text-[#800000] disabled:opacity-50 disabled:cursor-not-allowed font-serif transition-colors"
            >Previous</button>

            <div className="flex flex-1 overflow-x-auto gap-2 px-2 pb-2 custom-scrollbar items-center justify-start max-w-[80vw] md:max-w-[500px]">
              {ALPHABET.map((letter) => {
                const count = letterCounts[letter];
                const hasArtists = count > 0;
                return (
                  <button
                    key={letter}
                    onClick={() => { if (hasArtists) { selectLetter(letter); scrollToTop(); } }}
                    disabled={!hasArtists}
                    className={`flex-shrink-0 w-10 h-10 rounded border font-serif font-bold transition-all ${selectedLetter === letter ? 'bg-[#800000] text-white border-[#800000]' : hasArtists ? 'bg-white text-gray-700 border-gray-300 hover:border-[#800000] hover:text-[#800000]' : 'bg-gray-50 text-gray-300 border-gray-100 cursor-not-allowed'}`}
                  >{letter}</button>
                );
              })}
            </div>

            <button
              onClick={() => {
                const currentIndex = ALPHABET.indexOf(selectedLetter || 'A');
                let nextIndex = currentIndex + 1;
                while (nextIndex < ALPHABET.length && letterCounts[ALPHABET[nextIndex]] === 0) { nextIndex++; }
                if (nextIndex < ALPHABET.length) { selectLetter(ALPHABET[nextIndex]); scrollToTop(); }
              }}
              disabled={(() => {
                const currentIndex = ALPHABET.indexOf(selectedLetter || 'A');
                let nextIndex = currentIndex + 1;
                while (nextIndex < ALPHABET.length && letterCounts[ALPHABET[nextIndex]] === 0) { nextIndex++; }
                return nextIndex >= ALPHABET.length;
              })()}
              className="px-4 py-2 bg-white border border-gray-300 rounded text-gray-700 hover:border-[#800000] hover:text-[#800000] disabled:opacity-50 disabled:cursor-not-allowed font-serif transition-colors"
            >Next</button>
          </div>
        )}
      </div>

      <QuoteRequestModal
        open={!!quoteArtwork}
        onClose={() => setQuoteArtwork(null)}
        artworkTitle={quoteArtwork?.title}
        artworkArtist={quoteArtwork?.artist}
      />
    </main >
  );
}