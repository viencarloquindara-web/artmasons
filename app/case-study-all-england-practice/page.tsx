import type { Metadata } from 'next';
import CaseStudyView from '../components/CaseStudyView';
import { getCaseStudyBySlug } from '../lib/consultancyData';
import { getCaseStudyMetadata } from '../lib/seo';

const caseStudy = getCaseStudyBySlug('all-england-practice');

export const metadata: Metadata = getCaseStudyMetadata('all-england-practice');

export default function AllEnglandPracticeCaseStudyPage() {
  return <CaseStudyView caseStudy={caseStudy} />;
}

