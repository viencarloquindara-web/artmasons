import type { Metadata } from 'next';
import ResearchLibraryView from '../components/ResearchLibraryView';
import { getSectorBySlug } from '../lib/consultancyData';
import { getResearchSectorMetadata } from '../lib/seo';

const sector = getSectorBySlug('healthcare-wellbeing');

export const metadata: Metadata = getResearchSectorMetadata('healthcare-wellbeing');

export default function HealthcareResearchPage() {
  return <ResearchLibraryView sector={sector} />;
}

