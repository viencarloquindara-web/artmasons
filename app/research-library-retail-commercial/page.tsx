import type { Metadata } from 'next';
import ResearchLibraryView from '../components/ResearchLibraryView';
import { getSectorBySlug } from '../lib/consultancyData';
import { getResearchSectorMetadata } from '../lib/seo';

const sector = getSectorBySlug('retail-commercial');

export const metadata: Metadata = getResearchSectorMetadata('retail-commercial');

export default function RetailCommercialResearchPage() {
  return <ResearchLibraryView sector={sector} />;
}

