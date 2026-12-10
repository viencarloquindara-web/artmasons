import type { Metadata } from 'next';
import OpeningScreen from './components/OpeningScreen';
import { buildPageMetadata, SITE_URL } from './lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Art Masons | Strategic Art Consultancy & Museum-Quality Art',
  description:
    'Art That Earns Its Place. Art Masons® is an international art consultancy pioneering Strategic Art Integration™ and PMEO™, alongside museum-grade hand-painted oil paintings on 100% linen canvas.',
  path: '/',
  image: '/consultancy/figma/opening-bg.webp',
  type: 'website',
});

const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: 'Art Masons',
      legalName: 'Art Masons®',
      url: SITE_URL,
      logo: `${SITE_URL}/artmasons_logo.webp`,
      founder: {
        '@type': 'Person',
        name: 'Rosie Hussain',
        jobTitle: 'Founder & Lead Curator',
      },
      email: 'info@artmasons.com',
      telephone: '+971561704788',
      sameAs: [
        'https://instagram.com/Theartmasons',
        'https://www.tiktok.com/@theartmasons',
      ],
      knowsAbout: [
        'Strategic Art Integration',
        'PMEO Methodology',
        'Evidence-Based Art Consultancy',
        'Hospitality Art Curation',
        'Healthcare Art Integration',
        'Museum-Quality Oil Painting Reproductions',
      ],
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      name: 'Art Masons',
      url: SITE_URL,
      publisher: { '@id': `${SITE_URL}/#organization` },
      potentialAction: {
        '@type': 'SearchAction',
        target: `${SITE_URL}/search?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
  ],
};

export default function HomePage() {
  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
      />
      <OpeningScreen />
    </main>
  );
}
