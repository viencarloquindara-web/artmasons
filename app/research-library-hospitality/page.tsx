import type { Metadata } from 'next';
import ResearchLibraryView from '../components/ResearchLibraryView';
import { getSectorBySlug } from '../lib/consultancyData';
import { getResearchSectorMetadata } from '../lib/seo';

const sector = getSectorBySlug('hospitality');

export const metadata: Metadata = getResearchSectorMetadata('hospitality');

export default function HospitalityResearchPage() {
  return <ResearchLibraryView sector={sector} />;
}

