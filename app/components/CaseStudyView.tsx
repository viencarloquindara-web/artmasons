'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, ExternalLink, Play } from 'lucide-react';
import ConsultationForm from './ConsultationForm';
import ViewTransitionLink from './ViewTransitionLink';
import type { CaseStudyData } from '../lib/consultancyData';
import { SITE_URL } from '../lib/seo';

const AUTO_GALLERY_INTERVAL_MS = 3500;

function scrollGalleryToIndex(
  container: HTMLDivElement | null,
  idx: number,
  reducedMotion: boolean,
  targetRef: React.MutableRefObject<number | null>,
  timerRef: React.MutableRefObject<number | undefined>
) {
  if (!container) return;
  targetRef.current = idx;
  window.clearTimeout(timerRef.current);
  timerRef.current = window.setTimeout(() => {
    targetRef.current = null;
  }, 650);

  container.scrollTo({
    left: idx * container.clientWidth,
    behavior: reducedMotion ? 'auto' : 'smooth',
  });
}

interface CaseStudyViewProps {
  caseStudy: CaseStudyData;
}

export default function CaseStudyView({ caseStudy }: CaseStudyViewProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDocumentHidden, setIsDocumentHidden] = useState(false);

  const galleryRef = useRef<HTMLDivElement | null>(null);
  const thumbStripRef = useRef<HTMLDivElement | null>(null);
  const activeIndexRef = useRef(0);
  const programmaticTargetRef = useRef<number | null>(null);
  const programmaticTimerRef = useRef<number | undefined>(undefined);

  const total = caseStudy.gallery.length;
  const activeSlide = caseStudy.gallery[activeIndex] ?? caseStudy.gallery[0];
  const nextIndex = total > 1 ? (activeIndex + 1) % total : 0;
  const isAutoPaused = isDocumentHidden || prefersReducedMotion || total <= 1;

  useEffect(() => {
    const handleVisibility = () => {
      setIsDocumentHidden(document.hidden);
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  useEffect(() => {
    const container = galleryRef.current;
    if (!container || typeof ResizeObserver === 'undefined') return;

    const ro = new ResizeObserver(() => {
      container.scrollTo({
        left: activeIndexRef.current * container.clientWidth,
        behavior: 'auto',
      });
    });
    ro.observe(container);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const strip = thumbStripRef.current;
    if (!strip || total <= 1) return;
    const activeThumb = strip.children[activeIndex] as HTMLElement | undefined;
    if (!activeThumb) return;

    const targetLeft =
      activeThumb.offsetLeft - strip.clientWidth / 2 + activeThumb.clientWidth / 2;
    strip.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  }, [activeIndex, total, prefersReducedMotion]);

  useEffect(() => {
    if (total <= 1 || isAutoPaused) return;

    const next = activeIndex >= total - 1 ? 0 : activeIndex + 1;
    const timer = window.setTimeout(() => {
      setActiveIndex(next);
      activeIndexRef.current = next;
      scrollGalleryToIndex(
        galleryRef.current,
        next,
        prefersReducedMotion,
        programmaticTargetRef,
        programmaticTimerRef
      );
    }, AUTO_GALLERY_INTERVAL_MS);

    return () => window.clearTimeout(timer);
  }, [activeIndex, total, isAutoPaused, prefersReducedMotion]);

  const goToImage = (idx: number) => {
    if (total <= 1) return;
    const normalized = ((idx % total) + total) % total;
    setActiveIndex(normalized);
    activeIndexRef.current = normalized;
    scrollGalleryToIndex(
      galleryRef.current,
      normalized,
      prefersReducedMotion,
      programmaticTargetRef,
      programmaticTimerRef
    );
  };

  const cancelProgrammaticScroll = () => {
    if (programmaticTargetRef.current !== null) {
      programmaticTargetRef.current = null;
      window.clearTimeout(programmaticTimerRef.current);
    }
  };

  const handleGalleryScroll = () => {
    const container = galleryRef.current;
    if (!container || container.clientWidth <= 0 || total <= 1) return;

    const current = Math.max(
      0,
      Math.min(total - 1, Math.round(container.scrollLeft / container.clientWidth))
    );

    if (programmaticTargetRef.current !== null) {
      const dist = Math.abs(
        container.scrollLeft - programmaticTargetRef.current * container.clientWidth
      );
      if (dist < 4) {
        programmaticTargetRef.current = null;
        window.clearTimeout(programmaticTimerRef.current);
      }
      return;
    }

    if (current !== activeIndexRef.current) {
      activeIndexRef.current = current;
      setActiveIndex(current);
    }
  };

  const handlePrev = () => {
    goToImage(activeIndex === 0 ? total - 1 : activeIndex - 1);
  };

  const handleNext = () => {
    goToImage(activeIndex === total - 1 ? 0 : activeIndex + 1);
  };

  const tocItems = [
    { id: 'overview', label: 'Overview' },
    { id: 'purpose', label: '01 Purpose' },
    { id: 'method', label: '02 Method' },
    { id: 'evidence', label: '03 Evidence' },
    { id: 'outcome', label: '04 Outcome' },
    ...(caseStudy.founderPerspective
      ? [{ id: 'founder-perspective', label: "Founder's Perspective" }]
      : []),
  ];

  const formatCounter = (n: number) => String(n).padStart(2, '0');

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: caseStudy.title,
        alternativeHeadline: caseStudy.subtitle,
        description: caseStudy.overview,
        image: `${SITE_URL}${caseStudy.gallery[0]?.src ?? caseStudy.outcome.figureSrc}`,
        url: `${SITE_URL}${caseStudy.href}`,
        author: {
          '@type': 'Organization',
          name: 'Art Masons',
          url: SITE_URL,
        },
        publisher: {
          '@type': 'Organization',
          name: 'Art Masons',
          url: SITE_URL,
        },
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
            name: caseStudy.sectorName,
            item: `${SITE_URL}${caseStudy.sectorHref}`,
          },
          {
            '@type': 'ListItem',
            position: 4,
            name: caseStudy.title,
            item: `${SITE_URL}${caseStudy.href}`,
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
      {/* 1. Breadcrumb & Hero Title */}
      <section className="bg-white pt-10 pb-10 md:pt-12 md:pb-12">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-12 lg:px-[65px]">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-[14px] text-[#8a6537] mb-8"
          >
            <Link
              href="/research-library"
              className="hover:text-[#800000] transition-colors"
            >
              Research Library
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              href={caseStudy.sectorHref}
              className="hover:text-[#800000] transition-colors"
            >
              {caseStudy.sectorName}
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-[#2e2923]">{caseStudy.title}</span>
          </nav>

          <p className="am-eyebrow text-[#8a6537] mb-3">
            Strategic Art Integration™ · Case Study
          </p>
          <h1
            style={{ viewTransitionName: 'am-case-title' }}
            className="am-case-title text-[#1a1a1a] mb-4 max-w-[1140px]"
          >
            {caseStudy.title}
          </h1>
          <p
            style={{ viewTransitionName: 'am-case-category' }}
            className="italic font-light text-[20px] sm:text-[26px] leading-[1.35] text-[#800000]"
          >
            {caseStudy.subtitle}
          </p>
        </div>
      </section>

      {/* 2. Interactive Project Gallery */}
      <section aria-label="Project gallery" className="bg-white pb-14 md:pb-20">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-12 lg:px-[65px]">
          <div
            style={{ viewTransitionName: 'am-case-hero' }}
            className="relative w-full h-[340px] sm:h-[520px] lg:h-[740px] bg-[#141210] overflow-hidden"
          >
            {/* Horizontal CSS Scroll-Snap gallery track */}
            <div
              ref={galleryRef}
              onScroll={handleGalleryScroll}
              onPointerDown={cancelProgrammaticScroll}
              onTouchStart={cancelProgrammaticScroll}
              onWheel={cancelProgrammaticScroll}
              className={`flex w-full h-full overflow-x-auto snap-x snap-mandatory scrollbar-hide ${
                prefersReducedMotion ? '' : 'scroll-smooth'
              }`}
              role="region"
              aria-roledescription="carousel"
              aria-label="Project interior photographs"
            >
              {caseStudy.gallery.map((slide, idx) => (
                <div
                  key={slide.src}
                  className="relative w-full h-full shrink-0 snap-center snap-always"
                >
                  <Image
                    src={slide.src}
                    alt={slide.alt}
                    fill
                    priority={idx === 0}
                    loading={idx < 3 ? 'eager' : undefined}
                    sizes="(max-width: 1440px) 100vw, 1310px"
                    style={{ objectPosition: slide.focalPoint ?? 'center' }}
                    className="object-cover select-none"
                  />
                </div>
              ))}
            </div>

            {total > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous image"
                  onClick={handlePrev}
                  className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-20 w-11 h-11 sm:w-12 sm:h-12 rounded-full text-white/90 hover:text-white hover:bg-black/25 hover:scale-110 flex items-center justify-center transition-all duration-150 drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] cursor-pointer"
                >
                  <ChevronLeft size={30} strokeWidth={1.6} />
                </button>
                <button
                  type="button"
                  aria-label="Next image"
                  onClick={handleNext}
                  className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-20 w-11 h-11 sm:w-12 sm:h-12 rounded-full text-white/90 hover:text-white hover:bg-black/25 hover:scale-110 flex items-center justify-center transition-all duration-150 drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] cursor-pointer"
                >
                  <ChevronRight size={30} strokeWidth={1.6} />
                </button>

                {/* Minimal bottom hairline progress sweep */}
                {!prefersReducedMotion && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-0 inset-x-0 h-[3px] bg-white/10 z-20 overflow-hidden"
                  >
                    <span
                      key={`gallery-bar-${activeIndex}`}
                      style={{
                        animationPlayState: isAutoPaused ? 'paused' : 'running',
                      }}
                      className="am-gallery-progress block w-full h-full bg-[#c9a87a]"
                    />
                  </div>
                )}
              </>
            )}
          </div>

          {/* Counter, minimal next-image indicator, active caption, and thumbnail strip */}
          <div className="mt-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3.5 sm:gap-4">
              <span className="text-[14px] tracking-[0.12em] font-medium text-[#1a1a1a] shrink-0">
                {formatCounter(activeIndex + 1)} / {formatCounter(total)}
              </span>
              {total > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label={`Advance to image ${nextIndex + 1}`}
                    className="group/next inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-[#8a6537] hover:text-[#800000] transition-colors shrink-0"
                  >
                    <span className="w-7 h-[2px] bg-[#e0d8cc] overflow-hidden block">
                      {!prefersReducedMotion && (
                        <span
                          key={`mini-bar-${activeIndex}`}
                          style={{
                            animationPlayState: isAutoPaused ? 'paused' : 'running',
                          }}
                          className="am-gallery-progress block w-full h-full bg-[#800000]"
                        />
                      )}
                    </span>
                    <span>Next {formatCounter(nextIndex + 1)} →</span>
                  </button>
                </>
              )}
              <span className="w-px h-4 bg-[#e0d8cc]" aria-hidden="true" />
              <p className="text-[15px] italic font-light text-[#2e2923]">{activeSlide.caption}</p>
            </div>

            {total > 1 && (
              <div
                ref={thumbStripRef}
                className="flex items-center gap-2.5 overflow-x-auto pb-1 scrollbar-hide"
              >
                {caseStudy.gallery.map((slide, idx) => {
                  const active = idx === activeIndex;
                  return (
                    <button
                      key={slide.src}
                      type="button"
                      aria-label={`Show image ${idx + 1}: ${slide.caption}`}
                      aria-pressed={active}
                      onClick={() => goToImage(idx)}
                      className={`relative w-[72px] h-[54px] shrink-0 overflow-hidden border transition-opacity duration-150 ${
                        active
                          ? 'opacity-100 border-[#800000] ring-1 ring-[#800000]'
                          : 'opacity-70 hover:opacity-100 border-[#e0d8cc]'
                      }`}
                    >
                      <Image
                        src={slide.src}
                        alt={slide.caption}
                        fill
                        sizes="72px"
                        className="object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 3. Main PMEO Editorial Body + Sticky Sidebar */}
      <section className="bg-white py-12 md:py-16 lg:py-20 border-t border-[#e0d8cc]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-12 lg:px-[65px] grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Sidebar metadata + On this page TOC */}
          <aside className="lg:col-span-4 xl:col-span-3 lg:sticky lg:top-8">
            <dl className="border-t border-[#e0d8cc] divide-y divide-[#e0d8cc] mb-8">
              <div className="py-4">
                <dt className="am-eyebrow text-[#8a6537] mb-1.5">Location</dt>
                <dd className="text-[16px] font-light text-[#1a1a1a]">{caseStudy.location}</dd>
              </div>
              <div className="py-4">
                <dt className="am-eyebrow text-[#8a6537] mb-1.5">Sector</dt>
                <dd className="text-[16px] font-light text-[#1a1a1a]">{caseStudy.sectorDetail}</dd>
              </div>
              <div className="py-4">
                <dt className="am-eyebrow text-[#8a6537] mb-1.5">Approach</dt>
                <dd className="text-[16px] font-light text-[#1a1a1a]">{caseStudy.approach}</dd>
              </div>
            </dl>

            <div className="hidden lg:block">
              <p className="am-eyebrow text-[#8a6537] mb-4">On this page</p>
              <ul className="space-y-2.5">
                {tocItems.map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className="group inline-flex items-center gap-3 text-[15px] font-light text-[#2e2923] hover:text-[#800000] transition-colors"
                    >
                      <span className="w-3 h-px bg-[#c9b9a3] group-hover:bg-[#800000] group-hover:w-5 transition-all duration-300" />
                      <span>{item.label}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          {/* Main Case Study Narrative */}
          <article className="lg:col-span-8 xl:col-span-8 xl:col-start-5 space-y-16">
            {/* Overview */}
            <div id="overview" className="am-anchor-target">
              <p className="am-eyebrow text-[#8a6537] mb-3">Overview</p>
              <h2 className="am-h2 text-[#1a1a1a] mb-6">The Brief</h2>
              <p className="am-lead text-[#2e2923]">{caseStudy.overview}</p>
            </div>

            {/* 01 Purpose */}
            <div id="purpose" className="am-anchor-target pt-10 border-t border-[#e0d8cc]">
              <div className="flex items-baseline gap-5 mb-4">
                <span className="italic font-light text-[56px] sm:text-[64px] leading-none text-[#c9a87a]">
                  01
                </span>
                <span className="am-eyebrow text-[#8a6537]">Purpose</span>
              </div>
              <h3 className="am-sub-h3 text-[#1a1a1a] mb-5">
                {caseStudy.purpose.heading}
              </h3>
              <p className="am-body text-[#2e2923]">{caseStudy.purpose.body}</p>
            </div>

            {/* 02 Method */}
            <div id="method" className="am-anchor-target pt-10 border-t border-[#e0d8cc]">
              <div className="flex items-baseline gap-5 mb-4">
                <span className="italic font-light text-[56px] sm:text-[64px] leading-none text-[#c9a87a]">
                  02
                </span>
                <span className="am-eyebrow text-[#8a6537]">Method</span>
              </div>
              <h3 className="am-sub-h3 text-[#1a1a1a] mb-5">
                {caseStudy.method.heading}
              </h3>
              <p className="am-body text-[#2e2923] mb-8">{caseStudy.method.intro}</p>

              <div className="space-y-6">
                {caseStudy.method.pillars.map((pillar) => (
                  <div
                    key={pillar.title}
                    className="border-l-2 border-[#800000] pl-6 py-1"
                  >
                    <h4 className="text-[21px] font-normal text-[#1a1a1a] mb-2">
                      {pillar.title}
                    </h4>
                    <p className="am-body text-[#2e2923]">{pillar.body}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* 03 Evidence */}
            <div id="evidence" className="am-anchor-target pt-10 border-t border-[#e0d8cc]">
              <div className="flex items-baseline gap-5 mb-4">
                <span className="italic font-light text-[56px] sm:text-[64px] leading-none text-[#c9a87a]">
                  03
                </span>
                <span className="am-eyebrow text-[#8a6537]">Evidence</span>
              </div>
              <h3 className="am-sub-h3 text-[#1a1a1a] mb-5">
                {caseStudy.evidence.heading}
              </h3>
              <p className="am-body text-[#2e2923] mb-8">{caseStudy.evidence.intro}</p>

              <div className="bg-[#f8f4ee] border-l-2 border-[#800000] p-7 sm:p-10">
                <div className="flex flex-wrap items-baseline gap-5 mb-5">
                  <span className="font-light text-[52px] sm:text-[64px] leading-none text-[#800000]">
                    {caseStudy.evidence.stat}
                  </span>
                  <span className="am-eyebrow text-[#2e2923] max-w-[300px]">
                    {caseStudy.evidence.statLabel}
                  </span>
                </div>
                <p className="am-body text-[#1a1a1a] mb-3">{caseStudy.evidence.summary}</p>
                <p className="text-[14px] italic font-light leading-[1.6] text-[#2e2923]/80 pb-6 mb-5 border-b border-[#e0d8cc]">
                  {caseStudy.evidence.disclaimer}
                </p>

                <p className="am-eyebrow text-[#8a6537] mb-1.5">Source</p>
                <p className="text-[15px] font-light text-[#2e2923] mb-3">
                  {caseStudy.evidence.source}
                </p>
                <a
                  href={caseStudy.evidence.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="am-text-link-maroon inline-flex items-center gap-2 text-[14px] underline underline-offset-4"
                >
                  <span>{caseStudy.evidence.sourceLabel}</span>
                  <ExternalLink size={13} strokeWidth={1.4} />
                </a>
              </div>
            </div>

            {/* 04 Outcome */}
            <div id="outcome" className="am-anchor-target pt-10 border-t border-[#e0d8cc]">
              <div className="flex items-baseline gap-5 mb-4">
                <span className="italic font-light text-[56px] sm:text-[64px] leading-none text-[#c9a87a]">
                  04
                </span>
                <span className="am-eyebrow text-[#8a6537]">Outcome</span>
              </div>
              <h3 className="am-sub-h3 text-[#1a1a1a] mb-5">
                {caseStudy.outcome.heading}
              </h3>
              <p className="am-lead text-[#1a1a1a] mb-4">{caseStudy.outcome.lead}</p>
              <p className="am-body text-[#2e2923] mb-8">{caseStudy.outcome.body}</p>

              <figure>
                <div className="relative w-full h-[300px] sm:h-[440px] lg:h-[540px] bg-[#f8f4ee] border border-[#e0d8cc] overflow-hidden">
                  <Image
                    src={caseStudy.outcome.figureSrc}
                    alt={caseStudy.outcome.figureAlt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 760px"
                    style={{
                      objectPosition: caseStudy.outcome.figureFocalPoint ?? 'center',
                    }}
                    className="object-cover"
                  />
                </div>
                <figcaption className="mt-3 text-[15px] italic font-light text-[#2e2923]">
                  {caseStudy.outcome.figureCaption}
                </figcaption>
              </figure>
            </div>

            {/* Dedicated Founder's Perspective section (Six Senses) */}
            {caseStudy.founderPerspective && (
              <div
                id="founder-perspective"
                className="am-anchor-target pt-12 border-t border-[#e0d8cc]"
              >
                <p className="am-eyebrow text-[#8a6537] mb-3">
                  {caseStudy.founderPerspective.eyebrow}
                </p>
                <h3 className="am-sub-h3 text-[#1a1a1a] mb-4">
                  {caseStudy.founderPerspective.heading}
                </h3>
                <p className="am-body text-[#2e2923] mb-10">
                  {caseStudy.founderPerspective.intro}
                </p>

                <div className="space-y-8">
                  {caseStudy.founderPerspective.items.map((item) => (
                    <figure
                      key={item.title}
                      className="bg-[#f8f4ee] border border-[#e0d8cc] overflow-hidden"
                    >
                      {item.type === 'video' ? (
                        item.src ? (
                          <div
                            className={
                              item.aspect === 'portrait'
                                ? 'relative w-full max-w-[420px] mx-auto aspect-[9/16] bg-[#1a1a1a] overflow-hidden'
                                : 'relative w-full aspect-video bg-[#1a1a1a] overflow-hidden'
                            }
                          >
                            <video
                              controls
                              playsInline
                              preload="metadata"
                              poster={item.poster}
                              className="w-full h-full object-contain bg-black"
                            >
                              <source src={item.src} type="video/mp4" />
                            </video>
                          </div>
                        ) : (
                          <div
                            className={
                              item.aspect === 'portrait'
                                ? 'relative w-full max-w-[420px] mx-auto aspect-[9/16] bg-[#1a1a1a] overflow-hidden'
                                : 'relative w-full aspect-video bg-[#1a1a1a] overflow-hidden'
                            }
                          >
                            {item.poster && (
                              <Image
                                src={item.poster}
                                alt={item.title}
                                fill
                                sizes={
                                  item.aspect === 'portrait'
                                    ? '(max-width: 768px) 100vw, 420px'
                                    : '(max-width: 1024px) 100vw, 760px'
                                }
                                className="object-cover opacity-55"
                              />
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/20 flex flex-col items-center justify-center p-6 text-center text-white">
                              <div className="w-16 h-16 rounded-full border border-[#c9a87a] bg-[#1a1a1a]/75 flex items-center justify-center mb-4">
                                <Play size={22} className="text-[#c9a87a] ml-0.5" />
                              </div>
                              <p className="am-eyebrow text-[#c9a87a] mb-1">Video Feature</p>
                              <p className="text-[20px] font-light">{item.title}</p>
                              <p className="text-[13px] font-light text-[#e6e0d8]/80 mt-2">
                                Video coming soon
                              </p>
                            </div>
                          </div>
                        )
                      ) : (
                        <div className="relative w-full max-w-[460px] mx-auto aspect-[3/4] bg-[#1a1a1a] overflow-hidden">
                          <Image
                            src={item.src}
                            alt={item.title}
                            fill
                            sizes="(max-width: 768px) 100vw, 460px"
                            className="object-cover object-top"
                          />
                        </div>
                      )}
                      <figcaption className="p-6 border-t border-[#e0d8cc]">
                        <p className="text-[18px] font-normal text-[#1a1a1a] mb-1">
                          {item.title}
                        </p>
                        <p className="text-[15px] font-light text-[#2e2923]">{item.subtitle}</p>
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            )}
          </article>
        </div>
      </section>

      {/* 4. Case Study Bottom Navigation */}
      <nav
        aria-label="Case study navigation"
        className="border-t border-[#e0d8cc] bg-white py-12 md:py-16"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-12 lg:px-[65px] flex flex-col sm:flex-row sm:items-center justify-between gap-8">
          <Link
            href={caseStudy.sectorHref}
            className="am-text-link-maroon inline-flex items-center gap-3 am-eyebrow whitespace-nowrap"
          >
            <Image
              src="/consultancy/figma/arrow-maroon-18.svg"
              alt=""
              width={18}
              height={10}
              className="rotate-180"
            />
            <span>Back to {caseStudy.sectorName}</span>
          </Link>

          <div className="sm:text-right">
            <p className="am-eyebrow text-[#8a6537] mb-2">Next case study</p>
            <ViewTransitionLink
              href={caseStudy.nextCaseStudy.href}
              className="group inline-flex items-center gap-3 text-[22px] sm:text-[26px] font-light text-[#1a1a1a] hover:text-[#800000] transition-colors"
            >
              <span>{caseStudy.nextCaseStudy.title}</span>
              <Image
                src="/consultancy/figma/arrow-maroon-18.svg"
                alt=""
                width={18}
                height={10}
                className="transition-transform duration-150 group-hover:translate-x-1"
              />
            </ViewTransitionLink>
            <p className="am-eyebrow text-[#8a6537] mt-1">{caseStudy.nextCaseStudy.subtitle}</p>
          </div>
        </div>
      </nav>

      {/* 5. Consultation Form */}
      <ConsultationForm />
    </main>
  );
}

