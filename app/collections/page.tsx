import type { Metadata } from 'next';
import LandingPageClient from '../components/LandingPageClient';
import { buildPageMetadata, SITE_URL } from '../lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Art Collections | Hand-Painted Oil Paintings on 100% Linen · Art Masons',
  description:
    'Browse Art Masons museum-quality, hand-painted oil painting reproductions by master artists on 100% Belgian linen canvas. Bespoke framing and global shipping.',
  path: '/collections',
  image: '/consultancy/figma/opening-bg.webp',
  type: 'website',
});

const collectionsJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  name: 'Art Masons Fine Art Collections',
  url: `${SITE_URL}/collections`,
  description:
    'Curated museum-grade hand-painted oil paintings across Impressionism, Renaissance, Expressionism, landscapes, still lifes, and portraits.',
  publisher: {
    '@type': 'Organization',
    name: 'Art Masons',
    url: SITE_URL,
  },
};

export default function CollectionsPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionsJsonLd) }}
      />
      <LandingPageClient />
    </>
  );
}

