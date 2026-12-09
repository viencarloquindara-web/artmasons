import type { Metadata } from 'next';
import { buildPageMetadata, SITE_URL } from '../lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Our Quality | Hand-Painted Oil Paintings & Linen Craftsmanship · Art Masons',
  description:
    'Discover Art Masons’ museum-quality oil painting standards: 100% hand-painted brushwork, refined lightfast oils, triple-primed linen canvas, and certificate of authenticity.',
  path: '/our-quality',
  image: '/our-quality/quality_paint.webp',
});

const qualityServiceJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: 'Museum-Quality Hand-Painted Oil Painting Reproductions',
  serviceType: 'Bespoke Fine Art Painting & Atelier Reproduction',
  provider: {
    '@type': 'Organization',
    name: 'Art Masons',
    url: SITE_URL,
  },
  url: `${SITE_URL}/our-quality`,
  description:
    'Hand-painted oil paintings created on triple-primed 100% pure linen canvas by academically trained master artists with formal certification.',
};

export default function OurQualityLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(qualityServiceJsonLd) }}
      />
      {children}
    </>
  );
}

