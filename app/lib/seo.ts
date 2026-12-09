import type { Metadata } from 'next';
import {
  getCaseStudyBySlug,
  getSectorBySlug,
  type CaseStudySlug,
  type SectorSlug,
} from './consultancyData';

export const SITE_URL = 'https://www.artmasons.com';

interface PageMetadataInput {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: 'website' | 'article';
  noIndex?: boolean;
}

/** Builds consistent canonical, OpenGraph, and Twitter metadata against SITE_URL. */
export function buildPageMetadata({
  title,
  description,
  path,
  image = '/consultancy/figma/consultancy-hero.webp',
  type = 'website',
  noIndex = false,
}: PageMetadataInput): Metadata {
  return {
    title,
    description,
    alternates: {
      canonical: path,
    },
    ...(noIndex
      ? {
          robots: {
            index: false,
            follow: true,
          },
        }
      : {}),
    openGraph: {
      title,
      description,
      url: path,
      siteName: 'Art Masons',
      locale: 'en_US',
      type,
      images: [
        {
          url: image,
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
    },
  };
}

/** Returns canonical + social metadata for a Research Library sector route. */
export function getResearchSectorMetadata(slug: SectorSlug): Metadata {
  const sector = getSectorBySlug(slug);
  return buildPageMetadata({
    title: `Research Library · ${sector.title} · Art Masons`,
    description: `${sector.lead} ${sector.intro}`.slice(0, 220),
    path: sector.href,
    image: sector.secondaryResearch.imageSrc,
    type: 'website',
  });
}

/** Returns canonical + social metadata for a Case Study article route. */
export function getCaseStudyMetadata(slug: CaseStudySlug): Metadata {
  const cs = getCaseStudyBySlug(slug);
  return buildPageMetadata({
    title: `${cs.title} · Case Study · Art Masons`,
    description: cs.overview,
    path: cs.href,
    image: cs.gallery[0]?.src ?? cs.outcome.figureSrc,
    type: 'article',
  });
}

