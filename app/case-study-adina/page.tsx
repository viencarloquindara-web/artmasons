import type { Metadata } from 'next';
import CaseStudyView from '../components/CaseStudyView';
import { getCaseStudyBySlug } from '../lib/consultancyData';

const caseStudy = getCaseStudyBySlug('adina');

export const metadata: Metadata = {
  title: `${caseStudy.title} · Case Study · Art Masons`,
  description: caseStudy.overview,
};

export default function AdinaCaseStudyPage() {
  return <CaseStudyView caseStudy={caseStudy} />;
}

