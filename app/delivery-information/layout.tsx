import type { Metadata } from 'next';
import { buildPageMetadata } from '../lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Worldwide Art Delivery Information | Art Masons',
  description:
    'Learn about Art Masons’ free worldwide shipping via DHL, FedEx, and UPS, museum-grade protective packaging, and hand-painted delivery timelines.',
  path: '/delivery-information',
});

export default function DeliveryInfoLayout({ children }: { children: React.ReactNode }) {
  return children;
}

