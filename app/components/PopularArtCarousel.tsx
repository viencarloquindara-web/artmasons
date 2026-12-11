'use client';

import React, { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useArtworksByCategory, type FirestoreArtwork } from '../hooks/useArtworks';

// Hardcoded fallback — used only if the API call fails
const FALLBACK_CATEGORY_DEFS = [
  { name: 'MONET', slug: 'monet', artistMatch: 'monet' },
  { name: 'KLIMT', slug: 'klimt', artistMatch: 'klimt' },
  { name: 'MATISSE', slug: 'matisse', artistMatch: 'matisse' },
  { name: 'VAN GOGH', slug: 'van-gogh', artistMatch: 'van gogh' },
  { name: 'PICASSO', slug: 'picasso', artistMatch: 'picasso' },
  { name: 'DA VINCI', slug: 'da-vinci', artistMatch: 'leonardo' },
  { name: 'DEGAS', slug: 'degas', artistMatch: 'degas' },
  { name: 'STILL LIFES', slug: 'still-lifes', titleMatch: 'still life' },
  { name: 'LANDSCAPES', slug: 'landscapes', titleMatch: 'landscape' },
  { name: 'PORTRAITS', slug: 'portraits', titleMatch: 'portrait' },
];

interface CategoryDef {
  name: string;
  slug: string;
  artistMatch?: string;
  titleMatch?: string;
  preferredArtworkSlug?: string;
  image?: string;
  artworkName?: string;
}

function getRepresentativeImage(
  def: CategoryDef,
  artworks: FirestoreArtwork[]
): { image: string, artworkName: string } {
  let match: FirestoreArtwork | undefined;

  // If admin chose a specific artwork, use that first
  if (def.preferredArtworkSlug) {
    match = artworks.find(a => a.slug === def.preferredArtworkSlug);
    if (match) {
      return {
        image: match.cloudinaryImages?.medium || match.cloudinaryImages?.full || match.image || '/artmasons_logo.webp',
        artworkName: match.name || ''
      };
    }
  }

  // Fallback: auto-match by artist/title (famous artworks prioritized)
  const famousArtworks = artworks.filter(a => a.category === 'famous-art');

  if (def.artistMatch) {
    const frag = def.artistMatch.toLowerCase();
    match = famousArtworks.find(a => (a.artist || '').toLowerCase().includes(frag)) ||
      artworks.find(a => (a.artist || '').toLowerCase().includes(frag));
  } else if (def.titleMatch) {
    const frag = def.titleMatch.toLowerCase();
    match = famousArtworks.find(a => (a.name || '').toLowerCase().includes(frag)) ||
      artworks.find(a => (a.name || '').toLowerCase().includes(frag));
  }

  if (!match) return { image: '/artmasons_logo.webp', artworkName: '' };
  return {
    image: match.cloudinaryImages?.medium || match.cloudinaryImages?.full || match.image || '/artmasons_logo.webp',
    artworkName: match.name || ''
  };
}

// Client-side session cache for carousel category config
let cachedCarouselDefs: { items: CategoryDef[]; ts: number } | null = null;
const CAROUSEL_CLIENT_TTL = 120_000;

export default function PopularArtCarousel() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [isPaused, setIsPaused] = useState(false);
  const { artworks } = useArtworksByCategory('famous-art');
  const [categoryDefs, setCategoryDefs] = useState<CategoryDef[]>(
    () => cachedCarouselDefs?.items ?? FALLBACK_CATEGORY_DEFS
  );

  // Fetch carousel config from API (cached for 2 minutes)
  useEffect(() => {
    if (cachedCarouselDefs && Date.now() - cachedCarouselDefs.ts < CAROUSEL_CLIENT_TTL) {
      return;
    }
    let cancelled = false;
    async function fetchConfig() {
      try {
        const res = await fetch('/api/public/carousel');
        if (res.ok) {
          const data = await res.json();
          if (!cancelled && data.items && data.items.length > 0) {
            cachedCarouselDefs = { items: data.items, ts: Date.now() };
            setCategoryDefs(data.items);
          }
        }
      } catch {
        // Silently fall back to defaults
      }
    }
    fetchConfig();
    return () => { cancelled = true; };
  }, []);

  // Build carousel items from Firestore data
  const popularArtists = useMemo(() => {
    return categoryDefs.map(def => {
      // If the admin saved the pre-computed image, use it! (Fixes missing images for non-famous categories)
      if (def.image) {
        return { name: def.name, slug: def.slug, image: def.image, artworkName: def.artworkName || '' };
      }
      
      // Fallback logic if the config hasn't been saved yet
      if (artworks.length === 0) return { name: def.name, slug: def.slug, image: '', artworkName: '' };
      
      const { image, artworkName } = getRepresentativeImage(def, artworks);
      return {
        name: def.name,
        slug: def.slug,
        image,
        artworkName
      };
    });
  }, [artworks, categoryDefs]);

  // Double the array for seamless infinite scroll (memoized so RAF auto-scroll doesn't reset on re-render)
  const extendedArtists = useMemo(
    () => [...popularArtists, ...popularArtists],
    [popularArtists]
  );

  // Auto-scroll effect optimized for Apple devices
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const container = trackRef.current;
    if (!container) return;

    let animationFrameId: number | null = null;
    let lastTime = 0;
    const speed = 30; // pixels per second
    let isRunning = true;

    const step = (time: number) => {
      if (!isRunning) return;

      // Pause when document is hidden or user is hovering
      if (document.hidden || isPaused) {
        lastTime = time;
        animationFrameId = requestAnimationFrame(step);
        return;
      }

      if (!lastTime) lastTime = time;
      const delta = (time - lastTime) / 1000;
      const deltaPx = speed * delta;

      // Get current scroll position
      const currentTransform = window.getComputedStyle(container).transform;
      const matrix = new DOMMatrix(currentTransform);
      let currentX = matrix.m41;

      // Calculate the width of one set (half of total)
      const singleSetWidth = container.scrollWidth / 2;

      // Move left
      currentX -= deltaPx;

      // Reset to start when we've scrolled through one complete set
      if (Math.abs(currentX) >= singleSetWidth) {
        currentX = 0;
      }

      container.style.transform = `translateX(${currentX}px)`;
      lastTime = time;
      animationFrameId = requestAnimationFrame(step);
    };

    const handleVisibility = () => {
      if (!document.hidden && isRunning) {
        lastTime = performance.now();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);

    // Start animation with delay for Safari compatibility
    const timeoutId = setTimeout(() => {
      lastTime = performance.now();
      animationFrameId = requestAnimationFrame(step);
    }, 100);

    return () => {
      isRunning = false;
      clearTimeout(timeoutId);
      if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
      }
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [isPaused, extendedArtists]);

  const handleScroll = useCallback((direction: 'left' | 'right') => {
    if (!trackRef.current) return;

    const track = trackRef.current;
    const scrollAmount = 400;

    // Get current position
    const currentTransform = window.getComputedStyle(track).transform;
    const matrix = new DOMMatrix(currentTransform);
    const currentX = matrix.m41;
    const targetX = direction === 'left' ? currentX + scrollAmount : currentX - scrollAmount;

    // Pause auto-scroll temporarily
    setIsPaused(true);
    track.style.transform = `translateX(${targetX}px)`;

    // Resume after a delay
    setTimeout(() => setIsPaused(false), 2000);
  }, []);

  return (
    <section className="bg-gray-50 py-8 border-b border-gray-200">
      <style jsx global>{`
        .carousel-track {
          display: flex;
          gap: 1rem;
          width: max-content;
          will-change: transform;
        }
        
        .carousel-container {
          overflow: hidden;
          width: 100%;
          position: relative;
          -webkit-overflow-scrolling: touch;
        }
        
        /* Hardware acceleration for Apple devices */
        .carousel-item {
          -webkit-transform: translateZ(0);
          transform: translateZ(0);
          -webkit-backface-visibility: hidden;
          backface-visibility: hidden;
          flex-shrink: 0;
        }
        
        /* Optimize for Safari/iOS */
        @supports (-webkit-touch-callout: none) {
          .carousel-track {
            -webkit-transform: translateZ(0);
            transform: translateZ(0);
          }
        }
      `}</style>
      <div className="w-full px-4">
        <h3 className="font-serif text-2xl font-bold mb-6 text-center uppercase">
          POPULAR ART
        </h3>
        <div className="relative w-full">
          <button
            onClick={() => handleScroll('left')}
            className="absolute left-0 top-1/2 -translate-y-1/2 z-10 p-2 transition-colors hover:text-[#800000]"
            aria-label="Scroll left"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            <ChevronLeft size={32} />
          </button>

          <div
            className="carousel-container"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onTouchStart={() => setIsPaused(true)}
            onTouchEnd={() => setIsPaused(false)}
          >
            <div
              ref={trackRef}
              className="carousel-track"
              key={extendedArtists.map(a => a.image).join(',')}
            >
              {extendedArtists.map((artist, i) => (
                <Link
                  key={`${artist.name}-${i}`}
                  href={`/popular-art/${artist.slug}`}
                  className="w-40 h-40 relative rounded-lg overflow-hidden group carousel-item"
                >
                  {artist.image ? (
                    <Image
                      src={artist.image.replace(/ /g, '%20')}
                      alt={artist.name}
                      fill
                      sizes="160px"
                      className="object-cover transition-transform duration-500 group-hover:scale-110"
                      style={{ aspectRatio: '1/1' }}
                      priority={i < 10}
                      quality={85}
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-gray-200 to-gray-300 animate-pulse" />
                  )}
                  <div className="absolute inset-0 pointer-events-none flex flex-col justify-end pb-3">
                    <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/60 to-transparent"></div>
                    <span className="relative z-10 text-white font-serif font-bold tracking-wider text-sm text-center">
                      {artist.name}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <button
            onClick={() => handleScroll('right')}
            className="absolute right-0 top-1/2 -translate-y-1/2 z-10 p-2 transition-colors hover:text-[#800000]"
            aria-label="Scroll right"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            <ChevronRight size={32} />
          </button>
        </div>
      </div>
    </section>
  );
}
