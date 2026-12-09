import React, { cache } from 'react';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import PageTransition from '../../components/PageTransition';
import Breadcrumbs from '../../components/Breadcrumbs';
import ClientProductDetails from '../ClientProductDetails';
import { buildPageMetadata, SITE_URL } from '../../lib/seo';
import {
  getArtworkBySlug,
  getSimilarArtworks,
  enrichArtworkWithOptions,
  generateArtistSlug,
  type FirestoreArtwork,
} from '../../lib/firebasePublic';
import type { Artwork } from '../../../data/artworks';

const fetchEnrichedArtwork = cache(async (slug: string): Promise<FirestoreArtwork | null> => {
  try {
    const doc = await getArtworkBySlug(slug);
    return doc ? enrichArtworkWithOptions(doc) : null;
  } catch {
    return null;
  }
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const artwork = await fetchEnrichedArtwork(slug);
  if (!artwork) {
    return buildPageMetadata({
      title: 'Hand-Painted Oil Painting | Art Masons',
      description:
        'Explore museum-quality, hand-painted oil painting reproductions curated on 100% pure linen canvas by Art Masons.',
      path: `/artworks/${slug}`,
    });
  }

  const image =
    artwork.cloudinaryImages?.full || artwork.cloudinaryImages?.medium || artwork.image;
  const yearNote = artwork.year ? ` (${artwork.year})` : '';

  return buildPageMetadata({
    title: `${artwork.name} by ${artwork.artist} | Hand-Painted Oil Painting · Art Masons`,
    description: `Commission a museum-quality, hand-painted oil painting reproduction of ${artwork.name}${yearNote} by ${artwork.artist} on 100% pure linen canvas from Art Masons.`,
    path: `/artworks/${slug}`,
    image: image || '/consultancy/figma/opening-bg.webp',
    type: 'article',
  });
}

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
    const enriched = await fetchEnrichedArtwork(slug);
    if (enriched) {
      artwork = firestoreToArtwork(enriched);

      // Fetch similar artworks from Firestore
      const similarDocs = await getSimilarArtworks(enriched.artist, slug, 4);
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

  const prices = artwork?.options?.map((o) => o.price).filter((p) => p > 0) ?? [];
  const basePrice = prices.length > 0 ? Math.min(...prices) : artwork?.price || artwork?.basePrice;
  const maxPrice = prices.length > 1 ? Math.max(...prices) : undefined;
  const imageUrl = artwork?.image
    ? artwork.image.startsWith('http')
      ? artwork.image
      : `${SITE_URL}${artwork.image}`
    : `${SITE_URL}/artmasons_logo.webp`;

  const productJsonLd = artwork
    ? {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Product',
            name: `${artwork.name} — Hand-Painted Oil Reproduction by ${artwork.artist}`,
            description: `Museum-quality hand-painted oil painting reproduction of ${artwork.name}${artwork.year ? ` (${artwork.year})` : ''} by ${artwork.artist}, crafted on 100% pure linen canvas by Art Masons.`,
            image: imageUrl,
            brand: {
              '@type': 'Brand',
              name: 'Art Masons',
            },
            category: 'Hand-Painted Oil Painting Reproduction',
            material: 'Oil paint on 100% linen canvas',
            url: `${SITE_URL}/artworks/${slug}`,
            ...(artwork.artist ? { creator: { '@type': 'Person', name: artwork.artist } } : {}),
            ...(basePrice && basePrice > 0
              ? {
                  offers:
                    maxPrice && maxPrice > basePrice
                      ? {
                          '@type': 'AggregateOffer',
                          priceCurrency: artwork.currency || 'AED',
                          lowPrice: basePrice,
                          highPrice: maxPrice,
                          offerCount: prices.length,
                          availability: 'https://schema.org/InStock',
                        }
                      : {
                          '@type': 'Offer',
                          priceCurrency: artwork.currency || 'AED',
                          price: basePrice,
                          availability: 'https://schema.org/InStock',
                          url: `${SITE_URL}/artworks/${slug}`,
                        },
                }
              : {}),
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: breadcrumbs.map((b, idx) => ({
              '@type': 'ListItem',
              position: idx + 1,
              name: b.label,
              item: `${SITE_URL}${b.href}`,
            })),
          },
        ],
      }
    : null;

  return (
    <main className={`${inter.variable} min-h-screen bg-art-texture text-black font-serif text-base`}>
      {productJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
        />
      )}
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