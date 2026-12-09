import type { Metadata } from 'next';
import { buildPageMetadata } from '../lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Search Paintings | Art Masons',
  description: 'Search Art Masons hand-painted oil paintings by title, artist, or style.',
  path: '/search',
  noIndex: true,
});

export default function SearchLayout({ children }: { children: React.ReactNode }) {
  return children;
}

