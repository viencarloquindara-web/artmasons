import type { Metadata } from 'next';
import { buildPageMetadata } from '../lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Terms & Conditions | Art Masons',
  description:
    'Review the terms and conditions governing bespoke artwork commissions, purchases, international delivery, and consultancy services at Art Masons.',
  path: '/terms-conditions',
});

export default function TermsConditionsLayout({ children }: { children: React.ReactNode }) {
  return children;
}

