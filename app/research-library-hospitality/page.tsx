import type { Metadata } from 'next';
import ResearchLibraryView from '../components/ResearchLibraryView';
import { getSectorBySlug } from '../lib/consultancyData';

const sector = getSectorBySlug('hospitality');

export const metadata: Metadata = {
  title: `Research Library · ${sector.title} · Art Masons`,
  description: sector.lead,
};

export default function HospitalityResearchPage() {
  return <ResearchLibraryView sector={sector} />;
}

