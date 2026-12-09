import type { Metadata } from 'next';
import ResearchLibraryView from '../components/ResearchLibraryView';
import { getSectorBySlug } from '../lib/consultancyData';
import { getResearchSectorMetadata } from '../lib/seo';

const sector = getSectorBySlug('education');

export const metadata: Metadata = getResearchSectorMetadata('education');

export default function EducationResearchPage() {
  return <ResearchLibraryView sector={sector} />;
}

