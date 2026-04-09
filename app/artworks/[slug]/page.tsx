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

// Keep static fallback imports for cases where Firestore might be empty
import { type Artwork, ARTWORKS, generateArtistSlug as generateArtistSlugStatic, getArtworkBySlug as getArtworkBySlugStatic, getArtworkSlug, enrichArtworkWithOptions as enrichStatic } from '../../../data/artworks';
import { getFamousArtworkBySlug, getFamousArtworkSlug, FAMOUS_ART } from '../../../data/famousAndTop100';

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

  // -------- Try Firestore first --------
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
    console.error('Firestore lookup failed, falling back to static data:', err);
  }

  // -------- Fallback to static data if Firestore didn't have it --------
  if (!artwork) {
    let staticArtwork = getArtworkBySlugStatic(slug as string) as Artwork | null;
    if (staticArtwork) {
      staticArtwork = enrichStatic(staticArtwork);
      artwork = staticArtwork;
    }

    if (!artwork) {
      const famousArtwork = getFamousArtworkBySlug(slug as string);
      if (famousArtwork) {
        artwork = {
          name: famousArtwork.title,
          artist: famousArtwork.artist,
          year: famousArtwork.year,
          originalDimensions: famousArtwork.originalSize,
          sellingDimensions: famousArtwork.originalSize,
          price: famousArtwork.basePrice,
          image: famousArtwork.image,
          artistLifespan: famousArtwork.artistLife,
          slug: slug as string,
          letter: famousArtwork.artist.charAt(0).toUpperCase(),
          currency: famousArtwork.currency,
          basePrice: famousArtwork.basePrice,
          options: famousArtwork.options,
          location: famousArtwork.location,
          hammerPrice: famousArtwork.hammerPrice,
        };
      }
    }

    // Static similar artworks fallback
    if (artwork && similarArtworks.length === 0) {
      similarArtworks = [
        ...ARTWORKS.filter(
          (item) => item.artist === artwork!.artist && getArtworkSlug(item) !== slug
        ).map(item => enrichStatic({ ...item, _slug: getArtworkSlug(item) } as Artwork & { _slug: string })),
        ...FAMOUS_ART.filter(
          (item) => item.artist === artwork!.artist && getFamousArtworkSlug(item) !== slug
        ).map(item => ({
          name: item.title,
          artist: item.artist,
          year: item.year,
          originalDimensions: item.originalSize,
          sellingDimensions: item.originalSize,
          price: item.basePrice,
          image: item.image,
          artistLifespan: item.artistLife,
          slug: getFamousArtworkSlug(item),
          letter: item.artist.charAt(0).toUpperCase(),
          currency: item.currency,
          basePrice: item.basePrice,
          options: item.options,
          location: item.location,
          hammerPrice: item.hammerPrice,
          _slug: getFamousArtworkSlug(item)
        } as Artwork & { _slug: string }))
      ].slice(0, 4);
    }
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