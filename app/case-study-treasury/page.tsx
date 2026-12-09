import type { Metadata } from 'next';
import CaseStudyView from '../components/CaseStudyView';
import { getCaseStudyBySlug } from '../lib/consultancyData';
import { getCaseStudyMetadata } from '../lib/seo';

const caseStudy = getCaseStudyBySlug('treasury');

export const metadata: Metadata = getCaseStudyMetadata('treasury');

export default function TreasuryCaseStudyPage() {
  return <CaseStudyView caseStudy={caseStudy} />;
}

