import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ExternalLink } from 'lucide-react';
import ConsultationForm from './ConsultationForm';
import { RESEARCH_SECTORS, type SectorData } from '../lib/consultancyData';
import { SITE_URL } from '../lib/seo';

interface ResearchLibraryViewProps {
  sector: SectorData;
}

export default function ResearchLibraryView({ sector }: ResearchLibraryViewProps) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: `Art Masons Research Library™ — ${sector.title}`,
        description: sector.lead,
        url: `${SITE_URL}${sector.href}`,
        about: sector.focusChips,
        citation: sector.primaryResearch.sourceUrl,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Research Library',
            item: `${SITE_URL}/research-library`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: sector.title,
            item: `${SITE_URL}${sector.href}`,
          },
        ],
      },
    ],
  };

  return (
    <main className="am-consultancy bg-white text-[#2e2923]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* 1. Sector Editorial Hero */}
      <section className="bg-white pt-12 pb-14 md:pt-20 md:pb-20">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-12 lg:px-[65px] grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-end">
          <div className="lg:col-span-6">
            <p className="am-eyebrow text-[#8a6537] mb-4">ARY™ · Art Masons Research Library</p>
            <h1 className="am-sector-title text-[#1a1a1a]">
              {sector.title}
            </h1>
          </div>

          <div className="lg:col-span-6">
            <p className="italic font-light text-[22px] sm:text-[26px] leading-[1.35] text-[#800000] mb-5">
              {sector.lead}
            </p>
            <p className="am-body text-[#2e2923] whitespace-pre-line mb-8">{sector.intro}</p>

            <div className="flex flex-wrap items-center gap-3">
              <span className="am-eyebrow text-[#8a6537]">Focus</span>
              <span className="w-6 h-px bg-[#c9b9a3]" aria-hidden="true" />
              {sector.focusChips.map((chip) => (
                <span
                  key={chip}
                  className="inline-flex items-center px-4 h-9 bg-[#f8f4ee] border border-[#e0d8cc] text-[14px] font-light text-[#1a1a1a]"
                >
                  {chip}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. 6-Sector Category Switcher */}
      <nav
        aria-label="Research categories"
        className="border-t border-b border-[#e0d8cc] bg-white overflow-x-auto scrollbar-hide"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-12 lg:px-[65px] flex items-center justify-between gap-6 min-w-max">
          {RESEARCH_SECTORS.map((item) => {
            const active = item.slug === sector.slug;
            return (
              <Link
                key={item.slug}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`py-5 inline-flex items-baseline gap-2.5 border-b-2 transition-colors whitespace-nowrap ${
                  active
                    ? 'border-[#800000] text-[#800000]'
                    : 'border-transparent text-[#2e2923] hover:text-[#800000] hover:border-[#800000]/40'
                }`}
              >
                <span className="text-[13px] font-semibold tracking-[0.1em] opacity-75">
                  {item.number}
                </span>
                <span className="text-[16px] font-light">{item.title}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* 3. Sector Research & Applications + Case Study Cards */}
      <section className="bg-white py-16 md:py-24">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-12 lg:px-[65px]">
          <h2 className="am-h2 text-[#1a1a1a] mb-10">
            {`${sector.title} Research & Applications`}
          </h2>

          {/* Burgundy 2-column research synthesis card */}
          <div className="bg-[#800000] text-white grid grid-cols-1 lg:grid-cols-12 mb-10">
            {/* Primary Study + Metric */}
            <div className="lg:col-span-6 p-7 sm:p-12 lg:p-14 flex flex-col justify-between">
              <div>
                <p className="am-eyebrow text-[#c9a87a] mb-3">
                  {sector.primaryResearch.eyebrow}
                </p>
                <h3 className="am-sub-h3 text-white mb-5">
                  {sector.primaryResearch.heading}
                </h3>
                <p className="am-body text-[#f3e9de] mb-8">{sector.primaryResearch.intro}</p>

                {/* Highlight stat box */}
                <div className="border-t border-b border-[#8f3a3a] py-6 mb-7">
                  <div className="flex flex-wrap items-baseline gap-4 mb-4">
                    <span className="font-light text-[56px] sm:text-[72px] leading-none text-[#e3c79f]">
                      {sector.primaryResearch.stat}
                    </span>
                    <span className="am-eyebrow text-[#f3e9de] max-w-[240px]">
                      {sector.primaryResearch.statLabel}
                    </span>
                  </div>
                  <p className="text-[15px] font-light leading-[1.65] text-[#f3e9de] mb-3">
                    {sector.primaryResearch.detail}
                  </p>
                  <p className="text-[13px] italic font-light leading-[1.55] text-[#e3c79f]/85">
                    {sector.primaryResearch.disclaimer}
                  </p>
                </div>
              </div>

              <div>
                <p className="am-eyebrow text-[#c9a87a] mb-2">Source</p>
                <p className="text-[14px] font-light leading-[1.6] text-[#f3e9de] mb-3">
                  {sector.primaryResearch.source}
                </p>
                <a
                  href={sector.primaryResearch.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[14px] text-white/90 hover:text-white underline underline-offset-4 transition-colors"
                >
                  <span>{sector.primaryResearch.sourceLabel}</span>
                  <ExternalLink size={13} strokeWidth={1.4} />
                </a>
              </div>
            </div>

            {/* Secondary Research + Photo */}
            <div className="lg:col-span-6 p-7 sm:p-12 lg:p-14 border-t lg:border-t-0 lg:border-l border-[#8f3a3a] flex flex-col justify-between">
              <div className="mb-8">
                <p className="am-eyebrow text-[#c9a87a] mb-3">
                  {sector.secondaryResearch.eyebrow}
                </p>
                <h3 className="am-sub-h3 text-white mb-5">
                  {sector.secondaryResearch.heading}
                </h3>
                <p className="am-body text-[#f3e9de]">{sector.secondaryResearch.summary}</p>
              </div>

              <div className="relative w-full aspect-[4/3] bg-[#5e0000] overflow-hidden">
                <Image
                  src={sector.secondaryResearch.imageSrc}
                  alt={sector.secondaryResearch.imageAlt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 45vw"
                  className="object-contain object-center"
                />
              </div>
            </div>
          </div>

          {/* Uniform Case Study Overview Cards */}
          <div className="space-y-8">
            {sector.caseStudies.map((cs) => (
              <article
                key={cs.slug}
                className="am-case-card bg-[#f8f4ee] border border-[#e0d8cc] grid grid-cols-1 lg:grid-cols-12 overflow-hidden"
              >
                <div className="lg:col-span-5 relative aspect-[16/11] lg:aspect-auto lg:min-h-[420px] bg-[#1a1a1a] overflow-hidden">
                  <Image
                    src={cs.imageSrc}
                    alt={cs.imageAlt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="am-case-card-img object-cover"
                  />
                </div>

                <div className="lg:col-span-7 p-7 sm:p-12 lg:p-14 flex flex-col justify-center">
                  <p className="am-eyebrow text-[#8a6537] mb-3">{cs.eyebrow}</p>
                  <h3 className="am-sub-h3 text-[#1a1a1a] mb-3">
                    {cs.title}
                  </h3>
                  <div className="flex flex-wrap items-center gap-3 text-[14px] text-[#8a6537] mb-5">
                    <span>{cs.sector}</span>
                    <span className="w-px h-3 bg-[#c9b9a3]" aria-hidden="true" />
                    <span>{cs.location}</span>
                  </div>
                  <p className="am-body text-[#2e2923] mb-8 max-w-[600px]">{cs.summary}</p>
                  <div>
                    <Link
                      href={cs.href}
                      className="am-btn-maroon h-[52px] px-6 sm:px-8 inline-flex items-center justify-center text-center gap-4 whitespace-nowrap text-[14px] font-semibold uppercase tracking-[0.14em]"
                    >
                      <span>View Case Study</span>
                      <Image
                        src="/consultancy/figma/arrow-white-18.svg"
                        alt=""
                        width={18}
                        height={10}
                      />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Consultation Form */}
      <ConsultationForm />
    </main>
  );
}

