import type { MetadataRoute } from 'next';
import { CASE_STUDIES, RESEARCH_SECTORS } from './lib/consultancyData';
import { SITE_URL } from './lib/seo';

const POPULAR_ART_SLUGS = [
  'monet',
  'klimt',
  'matisse',
  'van-gogh',
  'picasso',
  'da-vinci',
  'degas',
  'still-lifes',
  'landscapes',
  'portraits',
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  const coreRoutes: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/consultancy`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.95,
    },
    {
      url: `${SITE_URL}/collections`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.95,
    },
  ];

  const researchRoutes: MetadataRoute.Sitemap = RESEARCH_SECTORS.map((sector) => ({
    url: `${SITE_URL}${sector.href}`,
    lastModified,
    changeFrequency: 'weekly',
    priority: 0.9,
  }));

  const caseStudyRoutes: MetadataRoute.Sitemap = CASE_STUDIES.map((cs) => ({
    url: `${SITE_URL}${cs.href}`,
    lastModified,
    changeFrequency: 'monthly',
    priority: 0.85,
  }));

  const popularCollectionRoutes: MetadataRoute.Sitemap = POPULAR_ART_SLUGS.map((slug) => ({
    url: `${SITE_URL}/popular-art/${slug}`,
    lastModified,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  const catalogAndInfoRoutes: MetadataRoute.Sitemap = [
    '/artists-a-z',
    '/top-100',
    '/our-quality',
    '/frame-size-art',
    '/about-us',
    '/delivery-information',
    '/faqs',
    '/privacy-policy',
    '/return-policy',
    '/terms-conditions',
  ].map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified,
    changeFrequency: 'monthly' as const,
    priority: 0.75,
  }));

  return [
    ...coreRoutes,
    ...researchRoutes,
    ...caseStudyRoutes,
    ...popularCollectionRoutes,
    ...catalogAndInfoRoutes,
  ];
}
