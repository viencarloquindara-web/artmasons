import type { Metadata } from 'next';
import CaseStudyView from '../components/CaseStudyView';
import { getCaseStudyBySlug } from '../lib/consultancyData';

const caseStudy = getCaseStudyBySlug('by-modern');

export const metadata: Metadata = {
  title: `${caseStudy.title} · Case Study · Art Masons`,
  description: caseStudy.overview,
};

export default function ByModernCaseStudyPage() {
  return <CaseStudyView caseStudy={caseStudy} />;
}

