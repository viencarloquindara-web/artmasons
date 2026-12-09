import type { Metadata } from 'next';
import CaseStudyView from '../components/CaseStudyView';
import { getCaseStudyBySlug } from '../lib/consultancyData';
import { getCaseStudyMetadata } from '../lib/seo';

const caseStudy = getCaseStudyBySlug('emirates-hills');

export const metadata: Metadata = getCaseStudyMetadata('emirates-hills');

export default function EmiratesHillsCaseStudyPage() {
  return <CaseStudyView caseStudy={caseStudy} />;
}

