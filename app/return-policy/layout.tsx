import type { Metadata } from 'next';
import { buildPageMetadata } from '../lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Exchange & Quality Assurance Policy | Art Masons',
  description:
    'Learn about Art Masons’ quality guarantee, pre-shipment studio inspection, and artwork exchange policy.',
  path: '/return-policy',
});

export default function ReturnPolicyLayout({ children }: { children: React.ReactNode }) {
  return children;
}

