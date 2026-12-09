import type { Metadata } from 'next';
import { buildPageMetadata } from '../lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Frequently Asked Questions | Art Masons',
  description:
    'Answers on how Art Masons hand-paints museum-quality oil artworks, custom framing, shipping timelines, care, and consultancy commissions.',
  path: '/faqs',
});

export default function FAQsLayout({ children }: { children: React.ReactNode }) {
  return children;
}

