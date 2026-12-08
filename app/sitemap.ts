import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://artmasons.com';
  
  // Static routes
  const staticRoutes = [
    '',
    '/opening',
    '/consultancy',
    '/research-library',
    '/research-library-hospitality',
    '/research-library-healthcare-wellbeing',
    '/research-library-workplace',
    '/research-library-education',
    '/research-library-retail-commercial',
    '/case-study-six-senses',
    '/case-study-emirates-hills',
    '/case-study-adina',
    '/case-study-all-england-practice',
    '/case-study-by-modern',
    '/case-study-medical-accommodation',
    '/case-study-treasury',
    '/about-us',
    '/artworks',
    '/artists-a-z',
    '/top-100',
    '/cart',
    '/checkout',
    '/delivery-information',
    '/faqs',
    '/frame-size-art',
    '/our-quality',
    '/privacy-policy',
    '/return-policy',
    '/terms-conditions',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: route === '' ? 1 : 0.8,
  }));

  return staticRoutes;
}
