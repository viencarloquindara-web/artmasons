import type { Metadata } from 'next';
import ConsultancyPageClient from '../components/ConsultancyPageClient';

export const metadata: Metadata = {
  title: 'Consultancy · Art Masons | Strategic Art Integration™',
  description:
    'Art Masons® is a strategic art consultancy pioneering an evidence-led approach to art in the built environment through PMEO™ and Strategic Art Integration™.',
};

export default function ConsultancyPage() {
  return <ConsultancyPageClient />;
}

