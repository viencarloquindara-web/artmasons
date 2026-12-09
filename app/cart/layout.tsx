import type { Metadata } from 'next';
import { buildPageMetadata } from '../lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Shopping Cart | Art Masons',
  description: 'Review your selected Art Masons artworks and framing options.',
  path: '/cart',
  noIndex: true,
});

export default function CartLayout({ children }: { children: React.ReactNode }) {
  return children;
}

