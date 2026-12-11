'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { isPreloaderDone, subscribePreloaderExit } from '../lib/preloaderState';
import { isViewTransitionActive } from '../lib/viewTransition';

export default function OpeningScreen() {
  const [revealState, setRevealState] = useState<'waiting' | 'play'>('waiting');

  useEffect(() => {
    const startReveal = () => {
      window.requestAnimationFrame(() => {
        setRevealState('play');
      });
    };

    // Reduced-motion users, return visits (Home), or routes without an active preloader play immediately
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    const preloaderVisible = Boolean(document.querySelector('.am-stamp-preloader'));

    if (prefersReducedMotion) {
      startReveal();
      return;
    }

    if (isPreloaderDone() || !preloaderVisible) {
      // If arriving via Home's circular reveal, wait briefly for the circle to open before writing
      if (isViewTransitionActive()) {
        const delayTimer = window.setTimeout(startReveal, 300);
        return () => window.clearTimeout(delayTimer);
      }
      startReveal();
      return;
    }

    // Start the writing & rebuild choreography the moment the frosted glass preloader lifts
    const unsubscribe = subscribePreloaderExit(startReveal);

    // Failsafe guarantees the page always reveals even if the preloader was skipped externally
    const failsafe = window.setTimeout(startReveal, 8000);

    return () => {
      unsubscribe();
      window.clearTimeout(failsafe);
    };
  }, []);

  return (
    <section
      data-reveal={revealState}
      className="am-opening relative min-h-dvh w-full bg-[#1a1a1a] text-white flex flex-col items-center justify-center overflow-x-hidden px-5 sm:px-12 py-[clamp(24px,4.5dvh,64px)]"
      aria-label="Welcome to Art Masons"
    >
      {/* Full-bleed gallery painting backdrop — clipped to section bounds so scale never triggers a scrollbar */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="am-opening-backdrop absolute inset-0">
          <Image
            src="/consultancy/figma/opening-bg.webp"
            alt="Classical gallery wall with framed paintings"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-[rgba(26,15,10,0.46)]" />
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 75% 60% at 50% 48%, rgba(20,11,7,0.4) 0%, rgba(20,11,7,0) 100%)',
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(20,12,8,0) 68%, rgba(20,12,8,0.85) 100%)',
            }}
          />
        </div>
      </div>

      {/* Centered editorial lockup matched to Figma 1:3 (1440x1080) */}
      <div className="relative z-10 max-w-[920px] w-full flex flex-col items-center text-center">
        {/* Wax seal settling quietly into its crown position */}
        <div className="am-opening-seal relative h-[clamp(116px,18.4dvh,199px)] aspect-[207/199] mb-[clamp(14px,2.5dvh,28px)] drop-shadow-[0_14px_24px_rgba(0,0,0,0.5)]">
          <Image
            src="/consultancy/figma/wax-seal.webp"
            alt="Art Masons wax seal"
            fill
            sizes="(max-width: 640px) 140px, 207px"
            className="object-contain"
            priority
          />
        </div>

        {/* Calligraphic writing reveal on "Art That Earns" / "Its Place." */}
        <h1 className="am-opening-title text-white drop-shadow-[0_2px_18px_rgba(10,6,4,0.55)] mb-[clamp(16px,2.9dvh,34px)]">
          <span className="block">
            <span className="am-write-wrap relative inline-block sm:whitespace-nowrap">
              <span className="am-write-text am-write-text-1 inline-block">
                Art That Earns
              </span>
              <span
                aria-hidden="true"
                className="am-write-nib-track am-write-nib-track-1 absolute inset-0 pointer-events-none"
              >
                <span className="am-write-nib am-write-nib-1" />
              </span>
            </span>
          </span>

          <span className="block">
            <span className="am-write-wrap relative inline-block font-normal italic text-[#f3e9de] sm:whitespace-nowrap">
              <span className="am-write-text am-write-text-2 inline-block">
                Its Place.
              </span>
              <span
                aria-hidden="true"
                className="am-write-nib-track am-write-nib-track-2 absolute inset-0 pointer-events-none"
              >
                <span className="am-write-nib am-write-nib-2" />
              </span>
            </span>
          </span>
        </h1>

        {/* Architectural gold rules drafting outward + subtitle rebuilding from baseline */}
        <div className="flex items-center justify-center gap-4 sm:gap-6 w-full max-w-[760px] mb-[clamp(10px,2dvh,24px)]">
          <span className="am-rebuild-rule am-rebuild-rule-left hidden sm:block flex-1 max-w-[185px] h-px bg-[#c9a87a]" />
          <p className="am-rebuild-rise am-rebuild-d1 text-[clamp(22px,3dvh,32px)] font-normal leading-[1.2] text-[#c9a87a] drop-shadow-[0_2px_18px_rgba(10,6,4,0.55)]">
            Strategic Art Integration<sup className="text-[0.42em] align-[0.9em] ml-0.5">™</sup>
          </p>
          <span className="am-rebuild-rule am-rebuild-rule-right hidden sm:block flex-1 max-w-[185px] h-px bg-[#c9a87a]" />
        </div>

        <p className="am-rebuild-rise am-rebuild-d2 italic font-normal text-[18px] sm:text-[22px] leading-[1.45] text-[#f3e9de] drop-shadow-[0_2px_18px_rgba(10,6,4,0.55)] mb-[clamp(18px,3.8dvh,44px)]">
          The evidence-led approach to art in the built environment.
        </p>

        {/* Primary CTA pair reconstructing sequentially like drafted frames */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-4 sm:gap-5 w-full max-w-[640px] mb-[clamp(22px,5dvh,56px)]">
          <div className="am-rebuild-cta am-rebuild-cta-1 flex sm:block">
            <Link
              href="/consultancy"
              data-view-transition="circle"
              className="am-btn-maroon w-full h-[56px] sm:h-[60px] sm:w-[310px] px-7 flex items-center justify-center text-center gap-3.5 whitespace-nowrap text-[15px] sm:text-[16px] font-semibold uppercase tracking-[0.14em] shadow-[0_16px_36px_rgba(0,0,0,0.35)]"
            >
              <span>Consultancy</span>
              <Image
                src="/consultancy/figma/arrow-white-20.svg"
                alt=""
                width={20}
                height={10}
                className="w-5 h-2.5"
              />
            </Link>
          </div>

          <div className="am-rebuild-cta am-rebuild-cta-2 flex sm:block">
            <Link
              href="/collections"
              data-view-transition="circle"
              className="am-btn-outline-dark w-full h-[56px] sm:h-[60px] sm:w-[310px] px-7 flex items-center justify-center text-center whitespace-nowrap text-[15px] sm:text-[16px] font-semibold uppercase tracking-[0.14em]"
            >
              Browse Collections
            </Link>
          </div>
        </div>

        {/* Founder credit rebuilding cleanly from center divider */}
        <span className="am-rebuild-rule am-rebuild-rule-center w-[56px] h-px bg-[#c9a87a] mb-[clamp(12px,2dvh,22px)]" />
        <p className="am-rebuild-rise am-rebuild-d3 text-[20px] sm:text-[24px] font-semibold leading-[1.3] text-[#e3c79f] drop-shadow-[0_2px_16px_rgba(10,6,4,0.75)] mb-[clamp(8px,1.4dvh,16px)]">
          Founded by Rosie Hussain
        </p>
        <p className="am-rebuild-rise am-rebuild-d4 italic font-normal text-[18px] sm:text-[22px] leading-[1.4] text-[#f3e9de] drop-shadow-[0_2px_18px_rgba(10,6,4,0.55)]">
          Strategy before selection. Purpose before preference.
        </p>
      </div>
    </section>
  );
}
