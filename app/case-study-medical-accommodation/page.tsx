import type { Metadata } from 'next';
import CaseStudyView from '../components/CaseStudyView';
import { getCaseStudyBySlug } from '../lib/consultancyData';
import { getCaseStudyMetadata } from '../lib/seo';

const caseStudy = getCaseStudyBySlug('medical-accommodation');

export const metadata: Metadata = getCaseStudyMetadata('medical-accommodation');

export default function MedicalAccommodationCaseStudyPage() {
  return <CaseStudyView caseStudy={caseStudy} />;
}

