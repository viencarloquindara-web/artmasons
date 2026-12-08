import type { Metadata } from 'next';
import ResearchLibraryView from '../components/ResearchLibraryView';
import { getSectorBySlug } from '../lib/consultancyData';

const sector = getSectorBySlug('retail-commercial');

export const metadata: Metadata = {
  title: `Research Library · ${sector.title} · Art Masons`,
  description: sector.lead,
};

export default function RetailCommercialResearchPage() {
  return <ResearchLibraryView sector={sector} />;
}

