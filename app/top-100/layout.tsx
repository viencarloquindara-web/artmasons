import type { Metadata } from 'next';
import { buildPageMetadata } from '../lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Top 100 Paintings | Museum-Quality Oil Reproductions · Art Masons',
  description:
    'Explore 100 iconic museum masterpieces hand-painted to order in fine oil on 100% pure linen canvas by Art Masons master artists.',
  path: '/top-100',
});

export default function Top100Layout({ children }: { children: React.ReactNode }) {
  return children;
}

