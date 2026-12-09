import type { Metadata } from 'next';
import CaseStudyView from '../components/CaseStudyView';
import { getCaseStudyBySlug } from '../lib/consultancyData';
import { getCaseStudyMetadata } from '../lib/seo';

const caseStudy = getCaseStudyBySlug('by-modern');

export const metadata: Metadata = getCaseStudyMetadata('by-modern');

export default function ByModernCaseStudyPage() {
  return <CaseStudyView caseStudy={caseStudy} />;
}

