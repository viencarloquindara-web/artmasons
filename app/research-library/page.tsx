import type { Metadata } from 'next';
import ResearchLibraryView from '../components/ResearchLibraryView';
import { getSectorBySlug } from '../lib/consultancyData';
import { getResearchSectorMetadata } from '../lib/seo';

const sector = getSectorBySlug('residential');

export const metadata: Metadata = getResearchSectorMetadata('residential');

export default function ResidentialResearchPage() {
  return <ResearchLibraryView sector={sector} />;
}

