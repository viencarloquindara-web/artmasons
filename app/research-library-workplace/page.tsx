import type { Metadata } from 'next';
import ResearchLibraryView from '../components/ResearchLibraryView';
import { getSectorBySlug } from '../lib/consultancyData';
import { getResearchSectorMetadata } from '../lib/seo';

const sector = getSectorBySlug('workplace');

export const metadata: Metadata = getResearchSectorMetadata('workplace');

export default function WorkplaceResearchPage() {
  return <ResearchLibraryView sector={sector} />;
}

