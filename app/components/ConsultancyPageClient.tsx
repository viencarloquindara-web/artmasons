'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useReducedMotion,
} from 'framer-motion';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import ConsultationForm from './ConsultationForm';
import RollingNumber from './RollingNumber';
import ViewTransitionLink from './ViewTransitionLink';
import { CONSULTANCY_CAROUSEL_SLIDES } from '../lib/consultancyData';

const AUTO_ADVANCE_INTERVAL_MS = 5000;

const CONVENTIONAL_POINTS = [
  'Begins with the artwork',
  'Often considered later',
  'Led by aesthetics and preference',
  'Responds to available spaces',
  '“What art do we like?”',
  'Success judged primarily by visual appeal',
];

const STRATEGIC_POINTS = [
  'Begins with the purpose',
  'Considered from the outset',
  'Guided by purpose, research and evidence',
  'Informs and integrates with spatial planning',
  '“What do we want the art to achieve?”',
  'Success evaluated against defined objectives and outcomes',
];

const PMEO_PILLARS = [
  {
    letter: 'P',
    num: '01',
    label: 'Purpose',
    question: 'Why is the art here?',
    body: (
      <>
        Through our <span className="text-[#8a6537]">Detective Phase™</span>, we investigate the
        people, place, identity and project objectives to establish what the art is intended to
        achieve.
      </>
    ),
  },
  {
    letter: 'M',
    num: '02',
    label: 'Method',
    question: 'How will we achieve it?',
    body: 'We develop a strategic and curatorial approach, considering artistic direction, spatial integration and the experience of those who use the environment.',
  },
  {
    letter: 'E',
    num: '03',
    label: 'Evidence',
    question: 'What informs our decisions?',
    body: (
      <>
        Our <span className="text-[#8a6537]">Art Masons Research Library™</span> brings together
        relevant global research, behavioural insights and project learning.{' '}
        <span className="text-[#8a6537]">Impact Intelligence™</span> helps us interpret this
        evidence in the context of each individual environment.
      </>
    ),
  },
  {
    letter: 'O',
    num: '04',
    label: 'Outcome',
    question: 'What do we want to achieve?',
    body: 'We define the intended contribution of art to identity, experience, wellbeing and commercial objectives, with evaluation appropriate to the project.',
  },
];

const VALUE_CARDS = [
  {
    num: '01',
    eyebrow: 'Project Value',
    title: 'Developers',
    imageSrc: '/consultancy/figma/value-developers.webp',
    imageAlt:
      'Mediterranean waterfront hotel exterior illustrating strategic art integration for luxury developments',
    bullets: [
      'Creates a distinctive project identity and strengthens differentiation in competitive property markets',
      'Supports premium positioning and perceived value',
      'Enhances destination appeal and placemaking',
      'Aligns art investment with wider project objectives',
    ],
  },
  {
    num: '02',
    eyebrow: 'Design Value',
    title: 'Architects & Interior Designers',
    imageSrc: '/consultancy/figma/value-residential.webp',
    imageAlt:
      'Contemporary luxury residential living space featuring curated bespoke artwork integrated with architectural finishes',
    bullets: [
      'Extends and reinforces the architectural and interior design vision',
      'Integrates art into the design process from the outset',
      'Connects artistic decisions with spatial and experiential objectives',
      'Introduces research-led insight into the creative process',
    ],
  },
  {
    num: '03',
    eyebrow: 'Human Value',
    title: 'End Users',
    imageSrc: '/consultancy/figma/value-end-users.webp',
    imageAlt:
      'Grand salon interior curated with hand-painted museum-grade oil paintings creating welcoming warmth',
    bullets: [
      'Supports wellbeing and positive spatial experiences',
      'Strengthens identity, belonging and connection to place',
      'Encourages curiosity, engagement and discovery',
      'Creates meaningful and memorable interactions with art',
    ],
  },
];

export default function ConsultancyPageClient() {
  const router = useRouter();
  const prefersReducedMotion = Boolean(useReducedMotion());

  // Tablet & mobile tab for Decoration -> Strategy (Strategic selected initially)
  const [strategyTab, setStrategyTab] = useState<'strategic' | 'conventional'>('strategic');
  // Mobile accordions (all closed initially, one open at a time)
  const [openPmeo, setOpenPmeo] = useState<string | null>(null);
  const [openValue, setOpenValue] = useState<string | null>(null);
  // Case studies carousel
  const [slideIdx, setSlideIdx] = useState(0);
  const [isDocumentHidden, setIsDocumentHidden] = useState(false);
  const [hoveredBar, setHoveredBar] = useState<{ idx: number; x: number } | null>(null);

  const trackedSlideRef = useRef(0);
  const remainingMsRef = useRef(AUTO_ADVANCE_INTERVAL_MS);

  const activeSlide = CONSULTANCY_CAROUSEL_SLIDES[slideIdx];
  const isAutoPaused = isDocumentHidden || prefersReducedMotion;

  useEffect(() => {
    const handleVisibility = () => {
      setIsDocumentHidden(document.hidden);
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  useEffect(() => {
    for (const s of CONSULTANCY_CAROUSEL_SLIDES) {
      router.prefetch(s.href);
    }
  }, [router]);

  useEffect(() => {
    if (trackedSlideRef.current !== slideIdx) {
      trackedSlideRef.current = slideIdx;
      remainingMsRef.current = AUTO_ADVANCE_INTERVAL_MS;
    }

    if (isAutoPaused) {
      return;
    }

    const startedAt = Date.now();
    const delay = Math.max(250, remainingMsRef.current);
    const timer = window.setTimeout(() => {
      remainingMsRef.current = AUTO_ADVANCE_INTERVAL_MS;
      setSlideIdx((prev) =>
        prev === CONSULTANCY_CAROUSEL_SLIDES.length - 1 ? 0 : prev + 1
      );
    }, delay);

    return () => {
      window.clearTimeout(timer);
      const elapsed = Date.now() - startedAt;
      remainingMsRef.current = Math.max(250, remainingMsRef.current - elapsed);
    };
  }, [slideIdx, isAutoPaused]);

  const goToSlide = (nextIdx: number) => {
    const total = CONSULTANCY_CAROUSEL_SLIDES.length;
    const normalized = ((nextIdx % total) + total) % total;
    if (normalized === slideIdx) return;
    remainingMsRef.current = AUTO_ADVANCE_INTERVAL_MS;
    setSlideIdx(normalized);
  };

  const handlePrevSlide = () => {
    const prevIdx =
      slideIdx === 0 ? CONSULTANCY_CAROUSEL_SLIDES.length - 1 : slideIdx - 1;
    goToSlide(prevIdx);
  };

  const handleNextSlide = () => {
    const nextIdx =
      slideIdx === CONSULTANCY_CAROUSEL_SLIDES.length - 1 ? 0 : slideIdx + 1;
    goToSlide(nextIdx);
  };

  return (
    <main className="am-consultancy bg-white text-[#2e2923]">
      {/* 1. HERO SECTION */}
      <section className="relative bg-[#141210] text-white overflow-hidden min-h-[620px] md:min-h-[700px] lg:min-h-[800px] flex items-start">
        <div className="absolute inset-0 pointer-events-none">
          <Image
            src="/consultancy/figma/consultancy-hero.webp"
            alt="Classical painting detail for Art Masons Strategic Art Consultancy"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 55% 60% at 25% 58%, rgba(20,18,16,0.45) 0%, rgba(20,18,16,0) 100%), linear-gradient(90deg, rgba(20,18,16,0.88) 0%, rgba(20,18,16,0.8) 28%, rgba(20,18,16,0.58) 48%, rgba(20,18,16,0.28) 65%, rgba(20,18,16,0.06) 86%)',
            }}
          />
        </div>

        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-5 sm:px-12 lg:px-[65px] pt-10 pb-16 sm:pt-12 md:pt-14 md:pb-24 lg:pt-[72px]">
          <h1 className="am-hero-title text-white mb-7">
            <span className="block">Art That</span>
            <span className="block font-normal italic text-[#c9a87a] sm:whitespace-nowrap">
              Earns Its Place.
            </span>
          </h1>

          <div className="max-w-[540px] space-y-5 mb-10">
            <p className="font-light text-[18px] sm:text-[20px] leading-[1.6] text-[#e6e0d8]">
              Art Masons® is a strategic art consultancy pioneering an evidence-led approach to
              art in the built environment.
            </p>
            <p className="font-light text-[18px] sm:text-[20px] leading-[1.6] text-[#e6e0d8]">
              Through Strategic Art Integration™, we consider art from the outset, aligning
              artistic decisions with the identity, experience and objectives of a space.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-4">
            <a
              href="#from-decoration-to-strategy"
              className="am-btn-gold h-[52px] px-7 sm:px-8 inline-flex items-center justify-center text-center whitespace-nowrap text-[14px] font-semibold uppercase tracking-[0.14em]"
            >
              Discover Our Approach
            </a>
            <a
              href="#case-studies"
              className="am-btn-outline-dark h-[52px] px-7 sm:px-8 inline-flex items-center justify-center text-center whitespace-nowrap text-[14px] font-semibold uppercase tracking-[0.14em]"
            >
              Explore Our Projects
            </a>
          </div>
        </div>
      </section>

      {/* 2. THE BUILT ENVIRONMENT HAS EVOLVED */}
      <section className="bg-[#f8f4ee] py-16 md:py-24 lg:py-[120px]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-12 lg:px-[65px] grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <div className="lg:col-span-6 lg:pt-8">
            <h2 className="am-h2 text-[#1a1a1a] mb-6">
              <span className="block">The Built Environment</span>
              <span className="block italic font-normal text-[#800000]">Has Evolved</span>
            </h2>
            <p className="am-lead text-[#2e2923] mb-8">
              Buildings are no longer judged by appearance alone. They are judged by the
              experiences they create, the wellbeing they support, the identity they communicate
              and the value they deliver.
            </p>
            <div className="border-t border-[#e0d8cc] pt-5">
              <p className="am-lead text-[#1a1a1a]">
                Art deserves the same strategic consideration as every other design discipline.
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 relative">
            <div
              className="hidden sm:block absolute left-[23px] top-[24px] bottom-[24px] w-px bg-[#c9b9a3]"
              aria-hidden="true"
            />
            <div className="space-y-8">
              {[
                {
                  num: '01',
                  active: false,
                  title: 'Expectations Have Changed',
                  body: 'Design is measured not only by how a space looks, but by how it makes people feel and function.',
                },
                {
                  num: '02',
                  active: false,
                  title: 'Every Design Decision Matters',
                  body: 'Lighting, materials, space and form are selected with purpose. Why should art be any different?',
                },
                {
                  num: '03',
                  active: true,
                  title: 'A New Opportunity',
                  body: "When considered from the outset, art becomes a strategic design decision, contributing to a project's identity, human experience and wider objectives.",
                },
              ].map((step) => (
                <div key={step.num} className="relative flex items-start gap-5 sm:gap-6">
                  <div
                    className={`relative z-10 w-12 h-12 rounded-full border border-[#800000] flex items-center justify-center shrink-0 text-[16px] font-light ${
                      step.active ? 'bg-[#800000] text-white' : 'bg-white text-[#800000]'
                    }`}
                  >
                    {step.num}
                  </div>
                  <div className="pt-1">
                    <h3 className="am-h3 text-[#1a1a1a] mb-2">{step.title}</h3>
                    <p className="am-body text-[#2e2923]">{step.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. THINK ABOUT LIGHTING / ART IS AT THE SAME CROSSROADS */}
      <section className="relative bg-[#1a1a1a] min-h-[620px] lg:min-h-[860px] flex items-center">
        <div className="absolute inset-0 pointer-events-none">
          <Image
            src="/consultancy/figma/lighting-restaurant.webp"
            alt="Restaurant interior where lighting and artwork shape the atmosphere"
            fill
            sizes="100vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-black/25" />
        </div>

        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-5 sm:px-12 lg:px-[65px] py-16 flex justify-end">
          <div className="relative bg-[#1a1a1a] w-full max-w-[480px] p-3">
            <div className="border border-[#8a6537] p-7 sm:p-9">
              <p className="am-eyebrow text-[#c9a87a] mb-4">Think About Lighting.</p>
              <h2 className="am-card-h2 italic text-white mb-6">
                Art is at the same crossroads.
              </h2>
              <p className="italic font-light text-[17px] sm:text-[18px] leading-[1.5] text-[#e6e0d8] mb-5">
                Lighting was once considered primarily functional: a bulb, a switch, illumination.
              </p>
              <p className="font-light text-[15px] leading-[1.75] text-[#e6e0d8] mb-6">
                Today, lighting is integrated into design from the outset. It shapes atmosphere,
                influences behaviour, supports wellbeing and transforms how spaces are experienced.
                The shift was not simply in lighting technology, but in recognising what thoughtful
                lighting design could achieve.
              </p>
              <span className="block w-8 h-px bg-[#c9a87a] mb-5" />
              <p className="italic font-light text-[20px] leading-[1.4] text-[#c9a87a] mb-4">
                Art deserves the same consideration.
              </p>
              <p className="font-light text-[15px] leading-[1.75] text-[#e6e0d8]">
                Strategic Art Integration™ applies this thinking to art, moving beyond aesthetic
                selection to consider how art can contribute to the identity, experience and
                objectives of a built environment.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. FROM DECORATION TO STRATEGY */}
      <section
        id="from-decoration-to-strategy"
        className="am-anchor-target bg-[#800000] text-white py-16 md:py-24 lg:py-[120px]"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-12 lg:px-[65px]">
          <div className="max-w-[820px] mx-auto text-center mb-12 lg:mb-14">
            <h2 className="am-h2 text-white mb-6">From Decoration to Strategy</h2>
            <p className="text-[18px] sm:text-[20px] font-light leading-[1.65] text-[#f3e9de]">
              Strategic Art Integration™ positions art as an integral part of project strategy
              rather than a final decorative consideration, aligning artistic decisions with
              purpose, human experience and clearly defined project objectives.
            </p>
          </div>

          {/* Tablet & Mobile interactive tabs (<1100px) */}
          <div className="min-[1100px]:hidden mb-8">
            <div className="grid grid-cols-2 border border-[#8f3a3a] rounded-[2px] overflow-hidden">
              <button
                type="button"
                aria-pressed={strategyTab === 'strategic'}
                onClick={() => setStrategyTab('strategic')}
                className={`py-3.5 px-4 text-[13px] font-semibold uppercase tracking-[0.12em] transition-colors ${
                  strategyTab === 'strategic'
                    ? 'bg-[#c9a87a] text-[#1a1a1a]'
                    : 'bg-[#5e0000] text-white'
                }`}
              >
                Strategic
              </button>
              <button
                type="button"
                aria-pressed={strategyTab === 'conventional'}
                onClick={() => setStrategyTab('conventional')}
                className={`py-3.5 px-4 text-[13px] font-semibold uppercase tracking-[0.12em] transition-colors ${
                  strategyTab === 'conventional'
                    ? 'bg-[#c9a87a] text-[#1a1a1a]'
                    : 'bg-[#5e0000] text-white'
                }`}
              >
                Conventional
              </button>
            </div>
          </div>

          {/* Comparison Grid */}
          <div className="grid grid-cols-1 min-[1100px]:grid-cols-2 gap-6 items-stretch">
            {/* Conventional Art Selection */}
            <div
              className={`bg-[#5e0000] border border-[#8f3a3a] ${
                strategyTab === 'conventional' ? 'block am-fade-up' : 'hidden min-[1100px]:block'
              }`}
            >
              <div className="border-b border-[#8f3a3a] px-8 py-5">
                <p className="am-eyebrow text-white">Conventional Art Selection</p>
              </div>
              <ul className="px-8 py-3 divide-y divide-[#8f3a3a]">
                {CONVENTIONAL_POINTS.map((point) => (
                  <li key={point} className="flex items-center gap-3.5 py-3.5 text-[16px] font-light">
                    <span className="w-2.5 h-px bg-white shrink-0" aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Strategic Art Integration™ */}
            <div
              className={`bg-white text-[#1a1a1a] border border-white shadow-[0_24px_30px_rgba(0,0,0,0.3)] ${
                strategyTab === 'strategic' ? 'block am-fade-up' : 'hidden min-[1100px]:block'
              }`}
            >
              <div className="bg-[#c9a87a] border-b border-[#c9a87a] px-8 py-5">
                <p className="am-eyebrow text-[#1a1a1a]">Strategic Art Integration™</p>
              </div>
              <ul className="px-8 py-3 divide-y divide-[#e0d8cc]">
                {STRATEGIC_POINTS.map((point) => (
                  <li key={point} className="flex items-center gap-3.5 py-3.5 text-[16px] font-light">
                    <span
                      className="w-[7px] h-[7px] bg-[#800000] rotate-45 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <p className="max-w-[700px] mx-auto text-center italic font-light text-[21px] sm:text-[24px] leading-[1.45] text-white mt-12">
            Strategic Art Integration™ transforms art from something a project contains into
            something a project achieves through.
          </p>
        </div>
      </section>

      {/* 5. PMEO™ METHODOLOGY */}
      <section id="pmeo" className="am-anchor-target bg-white py-16 md:py-24 lg:py-[120px]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-12 lg:px-[65px]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end mb-12 lg:mb-14">
            <div className="lg:col-span-7">
              <p className="am-eyebrow text-[#8a6537] mb-4">PMEO™</p>
              <h2 className="am-h2 text-[#1a1a1a]">
                <span className="block">From Evidence to Experience</span>
                <span className="block italic font-normal text-[#800000]">
                  Every artwork begins with a reason.
                </span>
              </h2>
            </div>

            <div className="lg:col-span-5">
              <p className="am-lead text-[#2e2923] mb-5">
                Our Strategic Art Integration™ methodology is structured around PMEO™ Purpose,
                Method, Evidence and Outcome connecting every artistic decision to a clearly
                defined objective.
              </p>
              <Link
                href="/research-library"
                className="am-text-link-maroon inline-flex items-center gap-3 border-b border-[#800000] pb-1.5 am-eyebrow whitespace-nowrap"
              >
                <span>Explore the Research Library</span>
                <Image
                  src="/consultancy/figma/arrow-maroon-18.svg"
                  alt=""
                  width={18}
                  height={10}
                />
              </Link>
            </div>
          </div>

          {/* Desktop & Tablet 4-card grid */}
          <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
            {PMEO_PILLARS.map((pillar) => (
              <div
                key={pillar.num}
                className="bg-[#f8f4ee] border-t-2 border-[#800000] p-8 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-baseline justify-between mb-4">
                    <span className="italic font-light text-[44px] leading-none text-[#8a6537]">
                      {pillar.letter}
                    </span>
                    <span className="am-eyebrow text-[#2e2923]">{pillar.num}</span>
                  </div>
                  <p className="am-eyebrow text-[#2e2923] mb-2">{pillar.label}</p>
                  <h3 className="am-h3 text-[#1a1a1a] mb-5">{pillar.question}</h3>
                  <p className="am-body text-[#2e2923]">{pillar.body}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Mobile accordion (< md) */}
          <div className="md:hidden space-y-3 mb-8">
            {PMEO_PILLARS.map((pillar) => {
              const isOpen = openPmeo === pillar.num;
              return (
                <div key={pillar.num} className="bg-[#f8f4ee] border-t-2 border-[#800000]">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenPmeo(isOpen ? null : pillar.num)}
                    className="w-full px-5 py-4 flex items-center justify-between text-left"
                  >
                    <div className="flex items-center gap-3.5">
                      <span className="italic font-light text-[28px] leading-none text-[#8a6537]">
                        {pillar.letter}
                      </span>
                      <div>
                        <span className="am-eyebrow text-[#2e2923] block">
                          {pillar.num} · {pillar.label}
                        </span>
                        <span className="text-[19px] font-light text-[#1a1a1a]">
                          {pillar.question}
                        </span>
                      </div>
                    </div>
                    <ChevronDown
                      size={18}
                      strokeWidth={1.4}
                      className={`text-[#800000] shrink-0 transition-transform duration-300 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 am-fade-up">
                      <p className="am-body text-[#2e2923]">{pillar.body}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Continuous Intelligence bar */}
          <div className="bg-[#1a1a1a] text-white p-7 sm:p-10 lg:px-14 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 flex items-center gap-6 sm:gap-8">
              <Image
                src="/consultancy/figma/continuous-intel.svg"
                alt=""
                width={56}
                height={56}
                className="w-12 h-12 sm:w-14 sm:h-14 shrink-0"
              />
              <div>
                <p className="am-eyebrow text-[#c9a87a] mb-2">Continuous Intelligence</p>
                <p className="italic font-light text-[26px] sm:text-[32px] leading-[1.25] text-white">
                  Every project informs the next.
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 lg:border-l lg:border-[#463e36] lg:pl-12">
              <p className="am-body text-[#e6e0d8]">
                <span className="text-[#e3c79f]">QR Storytelling™</span>
                {' '}connects people with the artwork&apos;s story and can capture engagement and
                feedback. Through{' '}
                <span className="text-[#e3c79f]">Impact Intelligence™</span>, these insights
                contribute to the{' '}
                <span className="text-[#e3c79f]">Art Masons Research Library™</span>, continuously
                strengthening future strategic recommendations.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. WHERE STRATEGIC ART INTEGRATION CREATES VALUE */}
      <section
        id="built-environments"
        className="am-anchor-target bg-[#800000] text-white py-16 md:py-24 lg:py-[120px]"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-12 lg:px-[65px]">
          <div className="max-w-[760px] mx-auto text-center mb-12 lg:mb-14">
            <h2 className="am-h2 text-white mb-5">
              <span className="block">Where Strategic Art Integration™</span>
              <span className="block italic font-normal text-[#e3c79f]">Creates Value</span>
            </h2>
            <span className="inline-block w-12 h-px bg-[#c9a87a] mb-5" />
            <p className="text-[18px] sm:text-[20px] font-light text-[#f3e9de]">
              Connecting project ambition, design excellence and human experience.
            </p>
          </div>

          {/* Desktop & Tablet 3-column cards */}
          <div className="hidden md:grid md:grid-cols-3 gap-6">
            {VALUE_CARDS.map((card) => (
              <article
                key={card.num}
                className="bg-[#5e0000] border border-[#c9a87a] border-t-2 flex flex-col"
              >
                <div className="relative aspect-[6/5] overflow-hidden bg-[#4a0000]">
                  <Image
                    src={card.imageSrc}
                    alt={card.imageAlt}
                    fill
                    sizes="(max-width: 1024px) 50vw, 33vw"
                    className="object-cover object-center"
                  />
                </div>
                <div className="p-8 flex-1">
                  <p className="am-eyebrow text-[#c9a87a] mb-2">
                    {card.num}{' '}
                    <span className="text-[#e3c79f]">· {card.eyebrow}</span>
                  </p>
                  <h3 className="text-[26px] leading-[1.25] font-light text-white mb-6">
                    {card.title}
                  </h3>
                  <ul className="divide-y divide-[#8f3a3a] border-t border-[#8f3a3a]">
                    {card.bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex items-start gap-3 py-4 text-[16px] lg:text-[17px] font-light leading-[1.6] text-[#f3e9de]"
                      >
                        <span
                          className="w-[6px] h-[6px] bg-[#c9a87a] rotate-45 mt-2.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>

          {/* Mobile accordions (< md) */}
          <div className="md:hidden space-y-4">
            {VALUE_CARDS.map((card) => {
              const isOpen = openValue === card.num;
              return (
                <div key={card.num} className="bg-[#5e0000] border border-[#c9a87a] border-t-2">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenValue(isOpen ? null : card.num)}
                    className="w-full px-5 py-5 flex items-center justify-between text-left"
                  >
                    <div>
                      <span className="am-eyebrow text-[#c9a87a] block mb-1">
                        {card.num} · {card.eyebrow}
                      </span>
                      <span className="text-[22px] font-light text-white">{card.title}</span>
                    </div>
                    <ChevronDown
                      size={18}
                      strokeWidth={1.4}
                      className={`text-[#c9a87a] shrink-0 transition-transform duration-300 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="am-fade-up">
                      <div className="relative h-[200px] overflow-hidden">
                        <Image
                          src={card.imageSrc}
                          alt={card.imageAlt}
                          fill
                          sizes="100vw"
                          className="object-cover"
                        />
                      </div>
                      <ul className="px-5 py-4 divide-y divide-[#8f3a3a]">
                        {card.bullets.map((bullet) => (
                          <li
                            key={bullet}
                            className="flex items-start gap-3 py-3 text-[16px] font-light text-[#f3e9de]"
                          >
                            <span
                              className="w-[6px] h-[6px] bg-[#c9a87a] rotate-45 mt-2 shrink-0"
                              aria-hidden="true"
                            />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. HOW WE WORK WITH YOU */}
      <section className="bg-white py-16 md:py-24 lg:py-[120px]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-12 lg:px-[65px] grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <div className="lg:col-span-5">
            <h2 className="am-h2 text-[#1a1a1a] mb-6">
              <span className="block">How We Work</span>
              <span className="block italic font-normal text-[#800000]">With You</span>
            </h2>
            <span className="block w-14 h-px bg-[#800000]" />
          </div>

          <div className="lg:col-span-7 max-w-[660px]">
            <p className="text-[20px] sm:text-[22px] font-light leading-[1.6] text-[#1a1a1a] mb-6">
              Art Masons provides strategic art consultancy from initial concept through to
              artistic selection, curation and integration.
            </p>
            <p className="am-body text-[#2e2923] mb-4">
              We collaborate with developers, architects, interior designers and project
              stakeholders to ensure art is considered as part of the wider design strategy rather
              than an addition at the end.
            </p>
            <p className="am-body text-[#2e2923] mb-8">
              Our involvement can be tailored to the scope, objectives and stage of each project.
            </p>
            <a
              href="#contact"
              className="am-btn-maroon h-[52px] px-6 sm:px-8 inline-flex items-center justify-center text-center gap-4 whitespace-nowrap text-[14px] font-semibold uppercase tracking-[0.14em]"
            >
              <span>Start a Conversation</span>
              <Image
                src="/consultancy/figma/arrow-white-18.svg"
                alt=""
                width={18}
                height={10}
              />
            </a>
          </div>
        </div>
      </section>

      {/* 8. FOUNDER BIO — BUILT FROM EXPERIENCE. DRIVEN BY EVIDENCE. */}
      <section className="bg-[#f8f4ee] py-16 md:py-24 lg:py-[120px]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-12 lg:px-[65px] grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-5 flex justify-center lg:justify-start">
            <div className="border border-[#c9b9a3] p-3 w-full max-w-[460px]">
              <div className="relative aspect-[434/520] overflow-hidden bg-[#1a1a1a]">
                <Image
                  src="/consultancy/figma/rosie-portrait.webp"
                  alt="Rosie Hussain, founder of Art Masons"
                  fill
                  sizes="(max-width: 1024px) 100vw, 460px"
                  className="object-cover object-top"
                />
                <div
                  className="absolute inset-x-0 bottom-0 p-6 pt-16 text-white"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(26,26,26,0) 0%, rgba(26,26,26,0.9) 70%)',
                  }}
                >
                  <p className="text-[26px] font-light leading-[1.2] mb-1">Rosie Hussain</p>
                  <p className="text-[15px] font-light leading-[1.5] text-[#f3e9de]">
                    Founder &amp; Lead Curator, Art Masons®
                    <br />
                    Creator of Strategic Art Integration™
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 max-w-[660px]">
            <h2 className="am-h2 text-[#1a1a1a] mb-8">
              <span className="block">Built from Experience.</span>
              <span className="block italic font-normal text-[#800000]">Driven by Evidence.</span>
            </h2>

            <div className="space-y-5 am-body text-[#2e2923] mb-8">
              <p>
                With an academic background in Art History from the Sorbonne in Paris and more
                than a decade of practical experience, Rosie Hussain, Founder of Art Masons®, brings
                together artistic knowledge, curatorial expertise and an understanding of the built
                environment.
              </p>
              <p>
                Her experience across residential, hospitality, healthcare, workplace and
                educational environments led her to develop Strategic Art Integration™ – a
                methodology that moves beyond aesthetic selection to consider the purpose and
                impact of art within a space.
              </p>
              <p>
                Today, this approach is supported by ARY™ – the Art Masons Research Library™ –
                bringing together independent research, behavioural insights and project learning to
                inform strategic artistic decisions.
              </p>
            </div>

            <blockquote className="border-l-2 border-[#800000] pl-6 italic font-light text-[20px] sm:text-[22px] leading-[1.5] text-[#1a1a1a]">
              “Great spaces are remembered not simply for the art they contain, but for how that art
              becomes part of the experience.”
            </blockquote>
          </div>
        </div>
      </section>

      {/* 9. STRATEGIC ART INTEGRATION™ IN PRACTICE (CASE STUDY CAROUSEL) */}
      <section
        id="case-studies"
        className="am-anchor-target bg-[#1a1a1a] text-white py-16 md:py-24 lg:py-[120px]"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-12 lg:px-[65px]">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div>
              <p className="am-eyebrow text-[#c9a87a] mb-4">Art Masons®</p>
              <h2 className="am-h2 text-white">
                <span className="block">Strategic Art Integration™</span>
                <span className="block italic font-normal text-[#c9a87a]">in Practice</span>
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/research-library"
                className="am-btn-gold h-[44px] px-6 sm:px-7 inline-flex items-center justify-center text-center gap-3 whitespace-nowrap text-[14px] font-semibold uppercase tracking-[0.14em]"
              >
                <span>View All Case Studies</span>
                <Image
                  src="/consultancy/figma/arrow-dark-18.svg"
                  alt=""
                  width={18}
                  height={10}
                />
              </Link>

              <span className="hidden sm:block w-px h-7 bg-[#463e36]" aria-hidden="true" />

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  aria-label="Previous case study"
                  onClick={handlePrevSlide}
                  className="w-11 h-11 border border-[#8a6537] flex items-center justify-center text-[#c9a87a] hover:bg-white/10 transition-colors"
                >
                  <ChevronLeft size={18} strokeWidth={1.4} />
                </button>
                <button
                  type="button"
                  aria-label="Next case study"
                  onClick={handleNextSlide}
                  className="am-btn-gold w-11 h-11 flex items-center justify-center text-[#1a1a1a]"
                >
                  <ChevronRight size={18} strokeWidth={1.4} />
                </button>
              </div>
            </div>
          </div>

          <LayoutGroup id="am-case-study-carousel">
            {/* Persistent slide card with shared element transitions */}
            <article className="bg-[#262320] border-t-2 border-[#c9a87a] grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
              <div className="lg:col-span-6 p-7 sm:p-12 lg:p-14 flex flex-col justify-between gap-8">
                <div>
                  <h3
                    style={{ viewTransitionName: 'am-case-title' }}
                    className="am-sub-h3 mb-2"
                  >
                    <RollingNumber
                      value={activeSlide.number}
                      className="italic text-[#c9a87a] mr-2"
                    />
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span
                        key={activeSlide.title}
                        initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                        transition={
                          prefersReducedMotion
                            ? { duration: 0 }
                            : { duration: 0.24, ease: [0.22, 1, 0.36, 1] }
                        }
                        className="inline"
                      >
                        {activeSlide.title}
                      </motion.span>
                    </AnimatePresence>
                  </h3>

                  <div
                    style={{ viewTransitionName: 'am-case-category' }}
                    className="mb-8 min-h-[20px]"
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.p
                        key={activeSlide.category}
                        initial={prefersReducedMotion ? false : { opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={
                          prefersReducedMotion ? { duration: 0 } : { duration: 0.2 }
                        }
                        className="am-eyebrow text-[#c9a87a]"
                      >
                        {activeSlide.category}
                      </motion.p>
                    </AnimatePresence>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center mb-6">
                    <div className="bg-[#1a1a1a] border border-[#463e36] p-6">
                      <p className="am-eyebrow text-[#e6e0d8] mb-3 min-h-[30px] flex items-center">
                        {activeSlide.metrics[0].label}
                      </p>
                      <p className="text-[42px] sm:text-[48px] font-light leading-none text-white">
                        <RollingNumber value={activeSlide.metrics[0].value} />
                      </p>
                    </div>

                    <div className="bg-[#c9a87a] border border-[#c9a87a] p-6 text-[#1a1a1a]">
                      <p className="am-eyebrow text-[#1a1a1a] mb-3 min-h-[30px] flex items-center">
                        {activeSlide.metrics[1].label}
                      </p>
                      <p className="text-[42px] sm:text-[48px] font-light leading-none">
                        <RollingNumber value={activeSlide.metrics[1].value} />
                      </p>
                    </div>
                  </div>

                  <AnimatePresence mode="wait" initial={false}>
                    <motion.p
                      key={activeSlide.tagline}
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -5 }}
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : { duration: 0.24, ease: [0.22, 1, 0.36, 1] }
                      }
                      className="am-body text-[#e6e0d8] min-h-[54px]"
                    >
                      {activeSlide.tagline}
                    </motion.p>
                  </AnimatePresence>
                </div>

                <div>
                  <ViewTransitionLink
                    href={activeSlide.href}
                    className="am-btn-outline-gold h-[52px] px-6 sm:px-8 inline-flex items-center justify-center text-center gap-4 whitespace-nowrap text-[14px] font-semibold uppercase tracking-[0.14em]"
                  >
                    <span>Read Full Case Study</span>
                    <Image
                      src="/consultancy/figma/arrow-gold-18.svg"
                      alt=""
                      width={18}
                      height={10}
                    />
                  </ViewTransitionLink>
                </div>
              </div>

              <div
                style={{ viewTransitionName: 'am-case-hero' }}
                className="lg:col-span-6 relative min-h-[300px] sm:min-h-[420px] lg:min-h-[560px] bg-[#1a1a1a] overflow-hidden"
              >
                {CONSULTANCY_CAROUSEL_SLIDES.map((s, idx) => {
                  const isCurrent = idx === slideIdx;
                  return (
                    <motion.div
                      key={s.href}
                      aria-hidden={!isCurrent}
                      initial={false}
                      animate={{
                        opacity: isCurrent ? 1 : 0,
                        scale: isCurrent ? 1 : 1.025,
                      }}
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : { duration: 0.4, ease: [0.22, 1, 0.36, 1] }
                      }
                      className={`absolute inset-0 ${
                        isCurrent ? 'z-10' : 'z-0 pointer-events-none'
                      }`}
                    >
                      <Image
                        src={s.imageSrc}
                        alt={s.imageAlt}
                        fill
                        loading="eager"
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        style={{ objectPosition: s.imagePosition ?? 'center' }}
                        className="object-cover"
                      />
                    </motion.div>
                  );
                })}
              </div>
            </article>

            {/* Larger bottom pagination indicators + hover shared element preview + rolling counter */}
            <div
              onMouseLeave={() => setHoveredBar(null)}
              className="relative flex items-center justify-center gap-2.5 sm:gap-3 mt-7"
            >
              <AnimatePresence>
                {hoveredBar !== null && (() => {
                  const previewSlide = CONSULTANCY_CAROUSEL_SLIDES[hoveredBar.idx];
                  if (!previewSlide) return null;
                  return (
                    <motion.div
                      key="am-carousel-hover-preview"
                      initial={
                        prefersReducedMotion
                          ? { opacity: 0, x: hoveredBar.x }
                          : { opacity: 0, y: 10, scale: 0.96, x: hoveredBar.x }
                      }
                      animate={{ opacity: 1, y: 0, scale: 1, x: hoveredBar.x }}
                      exit={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, y: 6, scale: 0.96 }
                      }
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 360, damping: 30 }
                      }
                      style={{ left: 0 }}
                      className="hidden sm:block absolute bottom-full pb-3 -mb-0.5 -ml-[155px] w-[310px] z-30"
                    >
                      <ViewTransitionLink
                        href={previewSlide.href}
                        className="group/preview block bg-[#262320] border border-[#8a6537]/85 shadow-[0_18px_40px_rgba(0,0,0,0.65)] p-3 text-left hover:border-[#c9a87a] transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className="relative w-16 h-14 shrink-0 overflow-hidden bg-[#141210] border border-[#463e36]">
                            <Image
                              src={previewSlide.imageSrc}
                              alt={previewSlide.imageAlt}
                              fill
                              sizes="64px"
                              style={{ objectPosition: previewSlide.imagePosition ?? 'center' }}
                              className="object-cover transition-transform duration-500 group-hover/preview:scale-105"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-[11px] uppercase tracking-[0.14em] text-[#c9a87a] truncate">
                              {previewSlide.number}{' '}
                              {previewSlide.category.split('·')[0].trim()}
                            </p>
                            <p className="text-[14px] font-normal text-white leading-snug line-clamp-1 mt-0.5">
                              {previewSlide.title}
                            </p>
                            <div className="flex items-center justify-between gap-2 mt-1.5 text-[11px] text-[#c4bcb2]">
                              <span>
                                {previewSlide.metrics[0].value} ·{' '}
                                {previewSlide.metrics[1].value}
                              </span>
                              <span className="text-[#e3c79f] group-hover/preview:translate-x-0.5 transition-transform">
                                Open →
                              </span>
                            </div>
                          </div>
                        </div>
                      </ViewTransitionLink>
                    </motion.div>
                  );
                })()}
              </AnimatePresence>

              {CONSULTANCY_CAROUSEL_SLIDES.map((s, idx) => {
                const isActive = idx === slideIdx;
                const isHovered = hoveredBar?.idx === idx;

                return (
                  <button
                    key={s.href}
                    type="button"
                    aria-label={`Show case study ${idx + 1}: ${s.title}`}
                    aria-current={isActive ? 'true' : undefined}
                    onMouseEnter={(e) => {
                      const btn = e.currentTarget;
                      setHoveredBar({
                        idx,
                        x: btn.offsetLeft + btn.offsetWidth / 2,
                      });
                    }}
                    onClick={() => goToSlide(idx)}
                    className="group py-4 px-1 cursor-pointer flex items-center justify-center focus:outline-none"
                  >
                    <span
                      className={`relative block overflow-hidden rounded-[1px] bg-[#463e36] transition-all duration-300 ${
                        isActive
                          ? 'w-20 sm:w-24 h-[6px] group-hover:h-[8px]'
                          : 'w-12 sm:w-14 h-[6px] group-hover:h-[8px]'
                      }`}
                    >
                      {isHovered && (
                        <motion.span
                          layoutId="am-carousel-hover-line"
                          transition={
                            prefersReducedMotion
                              ? { duration: 0 }
                              : { type: 'spring', stiffness: 380, damping: 32 }
                          }
                          className="absolute inset-0 bg-[#8a6537]/90"
                        />
                      )}

                      {isActive && (
                        <motion.span
                          layoutId="am-carousel-active-line"
                          transition={
                            prefersReducedMotion
                              ? { duration: 0 }
                              : { type: 'spring', stiffness: 320, damping: 30 }
                          }
                          className="relative z-10 block w-full h-full bg-[#c9a87a]"
                        >
                          {!prefersReducedMotion && (
                            <span
                              key={`progress-${slideIdx}`}
                              style={{
                                animationPlayState: isAutoPaused
                                  ? 'paused'
                                  : 'running',
                              }}
                              className="am-carousel-progress block w-full h-full bg-[#ecd5b0]"
                            />
                          )}
                        </motion.span>
                      )}
                    </span>
                  </button>
                );
              })}

              <span className="ml-2 sm:ml-3 inline-flex items-center gap-1.5 text-[14px] tracking-[0.14em] text-[#d6cfc7]">
                <RollingNumber
                  value={String(slideIdx + 1).padStart(2, '0')}
                  className="text-white font-normal"
                />
                <span className="text-[#8a6537]">/</span>
                <span>0{CONSULTANCY_CAROUSEL_SLIDES.length}</span>
              </span>
            </div>
          </LayoutGroup>
        </div>
      </section>

      {/* 10. CONSULTATION FORM */}
      <ConsultationForm />
    </main>
  );
}

