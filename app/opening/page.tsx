import type { Metadata } from 'next';
import OpeningScreen from '../components/OpeningScreen';

export const metadata: Metadata = {
  title: 'Art Masons | Strategic Art Integration™',
  description: 'Art That Earns Its Place. The evidence-led approach to art in the built environment.',
};

export default function OpeningPage() {
  return (
    <main>
      <OpeningScreen />
    </main>
  );
}

