import type { Metadata } from 'next';
import ConsultancyPageClient from '../components/ConsultancyPageClient';
import { buildPageMetadata, SITE_URL } from '../lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Consultancy · Art Masons | Strategic Art Integration™',
  description:
    'Art Masons® is a strategic art consultancy pioneering an evidence-led approach to art in the built environment through PMEO™ and Strategic Art Integration™.',
  path: '/consultancy',
  image: '/consultancy/figma/consultancy-hero.webp',
  type: 'website',
});

const consultancyJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': ['ProfessionalService', 'Service'],
      '@id': `${SITE_URL}/consultancy#service`,
      name: 'Art Masons® Strategic Art Consultancy & Bespoke Art Curation',
      url: `${SITE_URL}/consultancy`,
      image: `${SITE_URL}/consultancy/figma/consultancy-hero.webp`,
      description:
        'Evidence-led strategic art consultancy guided by PMEO™ (Purpose, Method, Evidence, Outcome) and Strategic Art Integration™ across residential, hospitality, healthcare, workplace, education, and commercial developments.',
      founder: {
        '@type': 'Person',
        name: 'Rosie Hussain',
        jobTitle: 'Founder & Lead Curator',
      },
      provider: {
        '@type': 'Organization',
        name: 'Art Masons',
        url: SITE_URL,
      },
      areaServed: 'Worldwide',
      serviceType: [
        'Art Consultancy',
        'Bespoke Art Curation',
        'Strategic Art Integration™',
        'PMEO™ Art Strategy',
        'Art Masons Research Library™',
      ],
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: SITE_URL,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Consultancy',
          item: `${SITE_URL}/consultancy`,
        },
      ],
    },
  ],
};

export default function ConsultancyPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(consultancyJsonLd) }}
      />
      <ConsultancyPageClient />
    </>
  );
}
