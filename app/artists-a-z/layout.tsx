import type { Metadata } from 'next';
import { buildPageMetadata } from '../lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Artists A–Z | Hand-Painted Oil Paintings by Master Artists · Art Masons',
  description:
    'Browse Art Masons’ A–Z archive of museum-quality, hand-painted oil paintings on 100% pure linen canvas across classical and modern master artists.',
  path: '/artists-a-z',
});

export default function ArtistsAZLayout({ children }: { children: React.ReactNode }) {
  return children;
}

