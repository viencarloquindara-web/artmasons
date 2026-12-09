import type { Metadata } from 'next';
import CaseStudyView from '../components/CaseStudyView';
import { getCaseStudyBySlug } from '../lib/consultancyData';
import { getCaseStudyMetadata } from '../lib/seo';

const caseStudy = getCaseStudyBySlug('six-senses');

export const metadata: Metadata = getCaseStudyMetadata('six-senses');

export default function SixSensesCaseStudyPage() {
  return <CaseStudyView caseStudy={caseStudy} />;
}

