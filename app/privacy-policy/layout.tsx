import type { Metadata } from 'next';
import { buildPageMetadata } from '../lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Privacy Policy | Art Masons',
  description:
    'Read Art Masons’ privacy practices covering customer data protection, encrypted inquiry handling, cookies, and GDPR compliance.',
  path: '/privacy-policy',
});

export default function PrivacyPolicyLayout({ children }: { children: React.ReactNode }) {
  return children;
}

