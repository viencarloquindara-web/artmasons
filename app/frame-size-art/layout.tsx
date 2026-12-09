import type { Metadata } from 'next';
import { buildPageMetadata, SITE_URL } from '../lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Custom Frame & Canvas Art Sizing Guide | Art Masons',
  description:
    'Calculate exact bespoke canvas dimensions and explore custom architectural framing options tailored for residential and hospitality interiors.',
  path: '/frame-size-art',
});

const framingServiceJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: 'Bespoke Art Framing & Custom Canvas Sizing',
  serviceType: 'Custom Framing & Scale Consultation',
  provider: {
    '@type': 'Organization',
    name: 'Art Masons',
    url: SITE_URL,
  },
  url: `${SITE_URL}/frame-size-art`,
};

export default function FrameSizeArtLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(framingServiceJsonLd) }}
      />
      {children}
    </>
  );
}

