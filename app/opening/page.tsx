import type { Metadata } from 'next';
import OpeningScreen from '../components/OpeningScreen';
import { buildPageMetadata } from '../lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Art Masons | Strategic Art Integration™',
  description:
    'Art That Earns Its Place. The evidence-led approach to art in the built environment.',
  path: '/opening',
  image: '/consultancy/figma/opening-bg.webp',
  noIndex: true,
});

export default function OpeningPage() {
  return (
    <main>
      <OpeningScreen />
    </main>
  );
}
