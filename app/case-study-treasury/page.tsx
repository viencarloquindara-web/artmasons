import type { Metadata } from 'next';
import CaseStudyView from '../components/CaseStudyView';
import { getCaseStudyBySlug } from '../lib/consultancyData';

const caseStudy = getCaseStudyBySlug('treasury');

export const metadata: Metadata = {
  title: `${caseStudy.title} · Case Study · Art Masons`,
  description: caseStudy.overview,
};

export default function TreasuryCaseStudyPage() {
  return <CaseStudyView caseStudy={caseStudy} />;
}

