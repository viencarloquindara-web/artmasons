import type { Metadata } from 'next';
import CaseStudyView from '../components/CaseStudyView';
import { getCaseStudyBySlug } from '../lib/consultancyData';

const caseStudy = getCaseStudyBySlug('six-senses');

export const metadata: Metadata = {
  title: `${caseStudy.title} · Case Study · Art Masons`,
  description: caseStudy.overview,
};

export default function SixSensesCaseStudyPage() {
  return <CaseStudyView caseStudy={caseStudy} />;
}

