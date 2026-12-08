import type { Metadata } from 'next';
import CaseStudyView from '../components/CaseStudyView';
import { getCaseStudyBySlug } from '../lib/consultancyData';

const caseStudy = getCaseStudyBySlug('all-england-practice');

export const metadata: Metadata = {
  title: `${caseStudy.title} · Case Study · Art Masons`,
  description: caseStudy.overview,
};

export default function AllEnglandPracticeCaseStudyPage() {
  return <CaseStudyView caseStudy={caseStudy} />;
}

