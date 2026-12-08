'use client';

import React from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { markIntroSeen } from '../lib/introCookie';

interface OpeningScreenProps {
  onBrowseCollections?: () => void;
}

export default function OpeningScreen({ onBrowseCollections }: OpeningScreenProps) {
  const router = useRouter();

  const handleConsultancy = () => {
    markIntroSeen();
    router.push('/consultancy');
  };

  const handleBrowseCollections = () => {
    markIntroSeen();
    if (onBrowseCollections) {
      onBrowseCollections();
    } else {
      router.push('/');
    }
  };

  return (
    <section
      className="am-opening relative min-h-dvh w-full bg-[#1a1a1a] text-white flex flex-col items-center justify-center overflow-hidden px-5 sm:px-12 py-8 sm:py-10"
      aria-label="Welcome to Art Masons"
    >
      {/* Full-bleed gallery painting backdrop with warm scrim & vignette (Figma 1:3) */}
      <div className="absolute inset-0 pointer-events-none">
        <Image
          src="/consultancy/figma/opening-bg.png"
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

      {/* Centered editorial lockup */}
      <div className="relative z-10 max-w-[820px] w-full flex flex-col items-center text-center">
        <div className="relative w-[124px] h-[119px] sm:w-[152px] sm:h-[146px] lg:w-[168px] lg:h-[161px] mb-5 sm:mb-7 drop-shadow-[0_14px_48px_rgba(0,0,0,0.5)]">
          <Image
            src="/consultancy/figma/wax-seal.png"
            alt="Art Masons wax seal"
            fill
            sizes="(max-width: 640px) 124px, (max-width: 1024px) 152px, 168px"
            className="object-contain"
            priority
          />
        </div>

        <h1 className="am-opening-title text-white drop-shadow-[0_2px_18px_rgba(10,6,4,0.55)] mb-5 sm:mb-7">
          <span className="block sm:whitespace-nowrap">Art That Earns</span>
          <span className="block italic text-[#f3e9de] sm:whitespace-nowrap">Its Place.</span>
        </h1>

        <div className="flex items-center justify-center gap-4 sm:gap-7 w-full max-w-[760px] mb-3">
          <span className="hidden sm:block flex-1 max-w-[185px] h-px bg-[#c9a87a]" />
          <p className="text-[22px] sm:text-[28px] lg:text-[32px] font-light leading-[1.2] text-[#c9a87a] drop-shadow-[0_2px_18px_rgba(10,6,4,0.55)]">
            Strategic Art Integration<sup className="text-[13px] ml-0.5">™</sup>
          </p>
          <span className="hidden sm:block flex-1 max-w-[185px] h-px bg-[#c9a87a]" />
        </div>

        <p className="italic font-light text-[17px] sm:text-[21px] leading-[1.45] text-[#f3e9de] drop-shadow-[0_2px_18px_rgba(10,6,4,0.55)] mb-7 sm:mb-9">
          The evidence-led approach to art in the built environment.
        </p>

        {/* Primary CTA pair */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-4 sm:gap-5 w-full max-w-[640px] mb-8 sm:mb-10">
          <button
            type="button"
            onClick={handleConsultancy}
            className="am-btn-maroon h-[60px] sm:w-[310px] px-6 sm:px-8 flex items-center justify-center text-center gap-4 whitespace-nowrap text-[15px] sm:text-[16px] font-light uppercase tracking-[0.14em] shadow-[0_16px_18px_rgba(0,0,0,0.35)]"
          >
            <span>Consultancy</span>
            <Image
              src="/consultancy/figma/arrow-white-20.svg"
              alt=""
              width={20}
              height={10}
              className="w-5 h-2.5"
            />
          </button>

          <button
            type="button"
            onClick={handleBrowseCollections}
            className="am-btn-outline-dark h-[60px] sm:w-[310px] px-6 sm:px-8 flex items-center justify-center text-center whitespace-nowrap text-[15px] sm:text-[16px] font-light uppercase tracking-[0.14em]"
          >
            Browse Collections
          </button>
        </div>

        {/* Founder credit */}
        <span className="w-[56px] h-px bg-[#c9a87a] mb-6" />
        <p className="text-[20px] sm:text-[24px] font-light leading-[1.3] text-[#e3c79f] drop-shadow-[0_2px_16px_rgba(10,6,4,0.75)] mb-2">
          Founded by Rosie Hussain
        </p>
        <p className="italic font-light text-[18px] sm:text-[22px] leading-[1.4] text-[#f3e9de] drop-shadow-[0_2px_18px_rgba(10,6,4,0.55)]">
          Strategy before selection. Purpose before preference.
        </p>
      </div>
    </section>
  );
}

