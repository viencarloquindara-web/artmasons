import type { Metadata } from 'next';
import { buildPageMetadata } from '../lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'About Art Masons | Bespoke Art Curation & Master Ateliers',
  description:
    'Founded by Rosie Hussain, Art Masons combines Sorbonne-trained art historical expertise, strategic art curation, and master atelier craftsmanship.',
  path: '/about-us',
});

export default function AboutUsLayout({ children }: { children: React.ReactNode }) {
  return children;
}

