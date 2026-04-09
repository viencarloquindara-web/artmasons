import React from 'react';
import { Inter } from 'next/font/google';
import PageTransition from '../../components/PageTransition';
import Breadcrumbs from '../../components/Breadcrumbs';
import ClientProductDetails from '../ClientProductDetails';
import {
  getArtworkBySlug,
  getSimilarArtworks,
  enrichArtworkWithOptions,
  generateArtistSlug,
  type FirestoreArtwork,
} from '../../lib/firebasePublic';
import type { Artwork } from '../../../data/artworks';

// --- Fonts ---
const inter = Inter({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });

function firestoreToArtwork(fa: FirestoreArtwork): Artwork {
  return {
    name: fa.name,
    artist: fa.artist,
    year: fa.year,
    originalDimensions: fa.originalDimensions,
    sellingDimensions: fa.sellingDimensions,
    price: fa.price,
    image: fa.cloudinaryImages?.full || fa.cloudinaryImages?.medium || fa.image,
    artistLifespan: fa.artistLifespan,
    slug: fa.slug,
    letter: fa.letter || fa.artist.charAt(0).toUpperCase(),
    currency: fa.currency,
    basePrice: fa.basePrice,
    options: fa.options,
    location: fa.location,
    hammerPrice: fa.hammerPrice,
  };
}

// --- MAIN PRODUCT PAGE ---
export default async function ProductDetailsPage({
  params,
  searchParams
}: {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<{ from?: string; category?: string }>;
}) {
  const { slug } = await params;
  const sp = searchParams ? await searchParams : {};
  const from = sp?.from;
  const category = sp?.category;

  let artwork: Artwork | null = null;
  let similarArtworks: (Artwork & { _slug?: string })[] = [];

  // -------- Fetch from Firestore (single source of truth) --------
  try {
    const firestoreDoc = await getArtworkBySlug(slug);
    if (firestoreDoc) {
      const enriched = enrichArtworkWithOptions(firestoreDoc);
      artwork = firestoreToArtwork(enriched);

      // Fetch similar artworks from Firestore
      const similarDocs = await getSimilarArtworks(firestoreDoc.artist, slug, 4);
      similarArtworks = similarDocs.map((doc) => {
        const enrichedSimilar = enrichArtworkWithOptions(doc);
        return { ...firestoreToArtwork(enrichedSimilar), _slug: doc.slug };
      });
    }
  } catch (err) {
    console.error('Firestore lookup failed:', err);
  }

  // Breadcrumbs
  let breadcrumbs;
  if (from === 'popular-art' && category) {
    const categoryLabel = category
      .replace(/-/g, ' ')
      .split(' ')
      .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
      .join(' ');
    breadcrumbs = artwork
      ? [
        { label: 'Popular Art', href: '/' },
        { label: categoryLabel, href: `/popular-art/${category}` },
        { label: artwork.name, href: `/artworks/${slug}` },
      ]
      : [
        { label: 'Popular Art', href: '/' },
        { label: categoryLabel, href: `/popular-art/${category}` },
        { label: 'Artwork', href: `/artworks/${slug}` },
      ];
  } else if (from === 'top-100') {
    breadcrumbs = artwork
      ? [
        { label: 'Top 100 Paintings', href: '/top-100' },
        { label: artwork.name, href: `/artworks/${slug}` },
      ]
      : [
        { label: 'Top 100 Paintings', href: '/top-100' },
        { label: 'Artwork', href: `/artworks/${slug}` },
      ];
  } else {
    breadcrumbs = artwork
      ? [
        { label: 'Artists A-Z', href: '/artists-a-z' },
        { label: artwork.artist, href: `/artists-a-z/${generateArtistSlug(artwork.artist)}` },
        { label: artwork.name, href: `/artworks/${slug}` },
      ]
      : [
        { label: 'Artists A-Z', href: '/artists-a-z' },
        { label: 'Artwork', href: `/artworks/${slug}` },
      ];
  }

  return (
    <main className={`${inter.variable} min-h-screen bg-art-texture text-black font-serif text-base`}>
      <PageTransition>
        <div className="w-full px-4 py-4 md:py-6 relative z-10">
          <div className="mb-4 md:mb-6">
            <Breadcrumbs items={breadcrumbs} />
          </div>

          {artwork ? (
            <ClientProductDetails
              artwork={artwork}
              slug={slug as string}
              similarArtworks={similarArtworks}
            />
          ) : (
            <div className="py-20 text-center bg-white/60 rounded-lg shadow-sm">
              <h2 className="font-serif text-2xl font-bold text-gray-700">Artwork not found</h2>
              <p className="text-gray-500 mt-2">The artwork you requested could not be located.</p>
            </div>
          )}
        </div>
      </PageTransition>
    </main>
  );
}