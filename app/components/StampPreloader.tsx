'use client';

import React, { useEffect, useState, useCallback, useRef } from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { markPreloaderExiting } from '../lib/preloaderState';

/**
 * Secondary entry visuals lazily pre-warmed in idle time AFTER entry
 * (never blocking initial paint or mobile bandwidth on Data Saver).
 */
const IDLE_PREWARM_ASSETS = [
  '/consultancy/figma/opening-bg.webp',
  '/consultancy/figma/consultancy-hero.webp',
  '/consultancy/figma/contact-bg.webp',
];

/**
 * Module-scoped guard so the resource preloader plays once per browser load/refresh
 * and never replays during client-side Next.js route transitions.
 */
let hasPlayedStampPreloader = false;

const STAMP_IMPACT_MS = 180;
const MIN_ILLUMINATION_MS = 880; // Crisp, purposeful fill without stalling fast devices
const COMPLETE_HOLD_MS = 260; // Brief gold sheen sweep across the 100%-lit seal before unveiling
const MAX_STALL_FAILSAFE_MS = 5500; // Guarantees the site never hangs on a stalled external asset

type LoadStageKey = 'layout' | 'fonts' | 'artworks' | 'visuals' | 'ready';

const STAGE_LABELS: Record<LoadStageKey, string> = {
  layout: 'Loading gallery layout…',
  fonts: 'Loading editorial typography…',
  artworks: 'Loading curated artworks…',
  visuals: 'Loading consultancy visuals…',
  ready: 'Entering Art Masons…',
};

export default function StampPreloader() {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith('/admin') ?? false;

  const [visible, setVisible] = useState<boolean>(
    () => !hasPlayedStampPreloader && !isAdmin
  );

  const rootRef = useRef<HTMLDivElement | null>(null);
  const sheenRef = useRef<HTMLSpanElement | null>(null);
  const statusTextRef = useRef<HTMLParagraphElement | null>(null);

  const dismiss = useCallback(() => {
    hasPlayedStampPreloader = true;
    markPreloaderExiting();
    setVisible(false);
  }, []);

  useEffect(() => {
    if (!visible) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion || isAdmin) {
      const immediateTimer = window.setTimeout(dismiss, 0);
      return () => window.clearTimeout(immediateTimer);
    }

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    let cancelled = false;
    let rafId: number | null = null;
    let dismissTimer: number | null = null;
    const cleanupFns: Array<() => void> = [];

    // Real weighted resource progress tracker grouped by stage
    let totalWeight = 0;
    let completedWeight = 0;
    let allResourcesReady = false;
    const stageRemaining: Record<Exclude<LoadStageKey, 'ready'>, number> = {
      layout: 0,
      fonts: 0,
      artworks: 0,
      visuals: 0,
    };

    const getRealProgress = () => {
      if (allResourcesReady) return 1;
      if (totalWeight <= 0) return 0;
      return Math.min(1, completedWeight / totalWeight);
    };

    const registerTask = (
      stage: Exclude<LoadStageKey, 'ready'>,
      weight: number,
      setup: (done: () => void) => void
    ) => {
      totalWeight += weight;
      stageRemaining[stage] += 1;
      let finished = false;
      const done = () => {
        if (finished || cancelled) return;
        finished = true;
        stageRemaining[stage] = Math.max(0, stageRemaining[stage] - 1);
        completedWeight = Math.min(totalWeight, completedWeight + weight);
        if (completedWeight >= totalWeight - 0.001) {
          allResourcesReady = true;
        }
      };
      setup(done);
    };

    // 1. Document DOM parsed + full window load (CSS bundles, JS chunks)
    registerTask('layout', 1, (done) => {
      if (document.readyState !== 'loading') {
        done();
        return;
      }
      const onDomReady = () => done();
      document.addEventListener('DOMContentLoaded', onDomReady, { once: true });
      cleanupFns.push(() => document.removeEventListener('DOMContentLoaded', onDomReady));
    });

    registerTask('layout', 1.5, (done) => {
      if (document.readyState === 'complete') {
        done();
        return;
      }
      const onWinLoad = () => done();
      window.addEventListener('load', onWinLoad, { once: true });
      cleanupFns.push(() => window.removeEventListener('load', onWinLoad));
    });

    // 2. Web fonts downloaded & ready (Playfair Optical / Display / Geist)
    registerTask('fonts', 1.5, (done) => {
      if (document.fonts && typeof document.fonts.ready?.then === 'function') {
        document.fonts.ready.then(done).catch(done);
      } else {
        done();
      }
    });

    // 3. Every visible eager / near-viewport <img> on the current page loaded & GPU-decoded
    const trackedSrcs = new Set<string>();
    const viewportCutoff = window.innerHeight * 1.6;
    const pageImages = Array.from(document.querySelectorAll('img')).filter((img) => {
      if (img.closest('.am-stamp-preloader')) return false;
      const rect = img.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return false;
      const isEager = img.loading !== 'lazy' || img.getAttribute('fetchpriority') === 'high';
      return isEager || rect.top < viewportCutoff;
    });

    for (const img of pageImages) {
      const srcAttr = img.getAttribute('src');
      if (srcAttr) trackedSrcs.add(srcAttr);

      registerTask('artworks', 1, (done) => {
        const finishDecoded = () => {
          if (typeof img.decode === 'function') {
            img.decode().then(done).catch(done);
          } else {
            done();
          }
        };

        if (img.complete) {
          finishDecoded();
          return;
        }

        const onLoad = () => finishDecoded();
        const onError = () => done();
        img.addEventListener('load', onLoad, { once: true });
        img.addEventListener('error', onError, { once: true });
        cleanupFns.push(() => {
          img.removeEventListener('load', onLoad);
          img.removeEventListener('error', onError);
        });
      });
    }

    // 4. Only require the seal itself if not already tracked — keep off-page hero visuals non-blocking
    if (!trackedSrcs.has('/consultancy/figma/wax-seal.webp')) {
      trackedSrcs.add('/consultancy/figma/wax-seal.webp');
      registerTask('visuals', 1, (done) => {
        const sealImg = new window.Image();
        sealImg.decoding = 'async';
        const finishDecoded = () => {
          if (typeof sealImg.decode === 'function') {
            sealImg.decode().then(done).catch(done);
          } else {
            done();
          }
        };
        sealImg.onload = finishDecoded;
        sealImg.onerror = () => done();
        sealImg.src = '/consultancy/figma/wax-seal.webp';
        if (sealImg.complete) finishDecoded();
      });
    }

    // Lazily pre-warm secondary route hero imagery in background idle time (skip on Data Saver)
    const scheduleIdlePrewarm = () => {
      const navConn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
      if (navConn?.saveData || navConn?.effectiveType === '2g' || navConn?.effectiveType === 'slow-2g') {
        return;
      }
      const runPrewarm = () => {
        for (const assetUrl of IDLE_PREWARM_ASSETS) {
          if (trackedSrcs.has(assetUrl)) continue;
          const img = new window.Image();
          img.decoding = 'async';
          img.src = assetUrl;
        }
      };
      if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(runPrewarm, { timeout: 2500 });
      } else {
        window.setTimeout(runPrewarm, 1200);
      }
    };

    // Safety cap: never trap a visitor if a remote asset stalls indefinitely
    const failsafeTimer = window.setTimeout(() => {
      allResourcesReady = true;
      completedWeight = totalWeight;
      stageRemaining.layout = 0;
      stageRemaining.fonts = 0;
      stageRemaining.artworks = 0;
      stageRemaining.visuals = 0;
    }, MAX_STALL_FAILSAFE_MS);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') dismiss();
    };
    window.addEventListener('keydown', handleKeyDown);

    // Imperatively update CSS custom properties & status caption (0 React re-renders during load)
    const startTime = performance.now();
    let displayProgress = 0;
    let completionTriggered = false;
    let lastTime = startTime;
    let lastStageLabel = '';

    const pickStatusLabel = (p: number): string => {
      if (allResourcesReady && p >= 0.96) return STAGE_LABELS.ready;
      if (stageRemaining.layout > 0) return STAGE_LABELS.layout;
      if (stageRemaining.fonts > 0) return STAGE_LABELS.fonts;
      if (stageRemaining.artworks > 0) return STAGE_LABELS.artworks;
      if (stageRemaining.visuals > 0) return STAGE_LABELS.visuals;

      // When resources finish quickly from device cache, pace through each real stage cleanly
      if (p < 0.24) return STAGE_LABELS.layout;
      if (p < 0.48) return STAGE_LABELS.fonts;
      if (p < 0.74) return STAGE_LABELS.artworks;
      if (p < 0.96) return STAGE_LABELS.visuals;
      return STAGE_LABELS.ready;
    };

    const writeProgressVars = (p: number) => {
      const root = rootRef.current;
      if (!root) return;

      const clamped = Math.max(0, Math.min(1, p));
      const insetPct = `${((1 - clamped) * 100).toFixed(2)}%`;
      const showTide = clamped > 0.03 && clamped < 0.985;
      // Spotify shimmer blocks smoothly dissolve as the real page loads underneath the glass
      const skeletonOpacity = Math.max(0.06, 0.94 * (1 - clamped * 0.9)).toFixed(3);

      root.style.setProperty('--am-seal-inset', insetPct);
      root.style.setProperty('--am-seal-tide-o', showTide ? '0.9' : '0');
      root.style.setProperty('--am-skeleton-o', skeletonOpacity);

      const nextLabel = pickStatusLabel(clamped);
      if (nextLabel !== lastStageLabel && statusTextRef.current) {
        lastStageLabel = nextLabel;
        statusTextRef.current.textContent = nextLabel;
      }
    };

    const tick = (now: number) => {
      if (cancelled) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const elapsed = now - startTime;

      const realProgress = getRealProgress();
      let target = 0;

      if (elapsed > STAMP_IMPACT_MS) {
        const lightingElapsed = elapsed - STAMP_IMPACT_MS;
        const timePacedCeiling = Math.min(1, lightingElapsed / MIN_ILLUMINATION_MS);
        target = Math.min(realProgress, timePacedCeiling);
      }

      const lerp = 1 - Math.exp(-8.2 * dt);
      displayProgress += (target - displayProgress) * lerp;

      if (allResourcesReady && target >= 1 && displayProgress > 0.992) {
        displayProgress = 1;
      }

      writeProgressVars(displayProgress);

      if (displayProgress >= 1 && allResourcesReady && !completionTriggered) {
        completionTriggered = true;
        sheenRef.current?.setAttribute('data-lit', 'true');
        scheduleIdlePrewarm();
        dismissTimer = window.setTimeout(dismiss, COMPLETE_HOLD_MS);
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    writeProgressVars(0);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (dismissTimer !== null) window.clearTimeout(dismissTimer);
      window.clearTimeout(failsafeTimer);
      window.removeEventListener('keydown', handleKeyDown);
      for (const fn of cleanupFns) fn();
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [visible, isAdmin, dismiss]);

  if (isAdmin) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          ref={rootRef}
          key="am-stamp-preloader"
          aria-hidden="true"
          onClick={dismiss}
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{
            opacity: 0,
            pointerEvents: 'none',
            transition: { duration: 0.52, ease: [0.22, 1, 0.36, 1] },
          }}
          className="am-stamp-preloader fixed inset-0 z-[10050] flex items-center justify-center overflow-hidden select-none cursor-pointer"
        >
          {/* Layer 1: Spotify-style shimmering gallery skeleton over the real loading page */}
          <div className="am-skeleton-stage absolute inset-0 pointer-events-none">
            <div className="h-full w-full flex flex-col justify-between p-6 sm:p-10 lg:p-14 max-w-[1440px] mx-auto">
              {/* Top header / gallery frame skeleton row */}
              <div className="flex items-center justify-between gap-6">
                <div className="am-spotify-block h-8 w-28 sm:w-40 rounded-[4px]" />
                <div className="hidden md:flex items-center gap-4">
                  <div className="am-spotify-block am-spotify-delay-1 h-4 w-20 rounded-[3px]" />
                  <div className="am-spotify-block am-spotify-delay-2 h-4 w-24 rounded-[3px]" />
                  <div className="am-spotify-block am-spotify-delay-3 h-4 w-20 rounded-[3px]" />
                </div>
                <div className="am-spotify-block am-spotify-delay-2 h-8 w-24 sm:w-32 rounded-[4px]" />
              </div>

              {/* Middle editorial gallery wall skeleton frames */}
              <div className="grid grid-cols-12 gap-4 sm:gap-6 items-center my-auto py-8">
                <div className="hidden sm:flex col-span-3 flex-col gap-4">
                  <div className="am-spotify-block am-spotify-delay-1 aspect-[4/5] w-full rounded-[4px]" />
                  <div className="am-spotify-block am-spotify-delay-2 h-3.5 w-3/4 rounded-[3px]" />
                </div>

                <div className="col-span-12 sm:col-span-6 flex flex-col items-center gap-4 px-2">
                  <div className="am-spotify-block h-10 sm:h-14 w-4/5 rounded-[4px]" />
                  <div className="am-spotify-block am-spotify-delay-1 h-10 sm:h-14 w-3/5 rounded-[4px]" />
                  <div className="am-spotify-block am-spotify-delay-2 h-4 w-2/3 rounded-[3px] mt-2" />
                  <div className="flex items-center justify-center gap-4 w-full max-w-[440px] mt-4">
                    <div className="am-spotify-block am-spotify-delay-2 h-12 flex-1 rounded-[4px]" />
                    <div className="am-spotify-block am-spotify-delay-3 h-12 flex-1 rounded-[4px]" />
                  </div>
                </div>

                <div className="hidden sm:flex col-span-3 flex-col gap-4">
                  <div className="am-spotify-block am-spotify-delay-3 aspect-[4/5] w-full rounded-[4px]" />
                  <div className="am-spotify-block am-spotify-delay-1 h-3.5 w-2/3 rounded-[3px]" />
                </div>
              </div>

              {/* Bottom editorial strip skeleton */}
              <div className="flex items-center justify-between gap-6">
                <div className="am-spotify-block am-spotify-delay-2 h-3.5 w-36 rounded-[3px]" />
                <div className="am-spotify-block am-spotify-delay-3 h-3.5 w-48 sm:w-64 rounded-[3px]" />
                <div className="hidden sm:block am-spotify-block am-spotify-delay-1 h-3.5 w-28 rounded-[3px]" />
              </div>
            </div>
          </div>

          {/* Layer 2: Opaque frosted glass diffusing both the real loading page and shimmer skeleton */}
          <div className="am-preloader-glass absolute inset-0 pointer-events-none" />

          {/* Subtle frosted grain texture */}
          <div className="am-stamp-grain absolute inset-0 pointer-events-none opacity-[0.045]" />

          {/* Clean centered wax seal progress indicator + minimal status caption (no radials or auras) */}
          <motion.div
            className="relative z-10 flex flex-col items-center justify-center px-6 text-center"
            exit={{
              opacity: 0,
              scale: 0.96,
              transition: { duration: 0.34, ease: [0.22, 1, 0.36, 1] },
            }}
          >
            {/* Art Masons Wax Seal — stamps cleanly onto the glass, lighting bottom-to-top with real load */}
            <motion.div
              className="am-seal-box relative rounded-full"
              initial={{
                scale: 1.55,
                y: -26,
                rotate: -6,
                opacity: 0,
              }}
              animate={{
                scale: [1.55, 0.94, 1.02, 1],
                y: [-26, 3, -1, 0],
                rotate: [-6, 1, -0.3, 0],
                opacity: [0, 1, 1, 1],
              }}
              transition={{
                duration: 0.44,
                times: [0, 0.48, 0.76, 1],
                ease: [0.48, 0.02, 0.25, 1],
              }}
            >
              {/* Base unlit seal silhouette (progress track) */}
              <div className="am-seal-base-layer absolute inset-0">
                <Image
                  src="/consultancy/figma/wax-seal.webp"
                  alt="Art Masons wax seal"
                  width={200}
                  height={200}
                  priority
                  decoding="sync"
                />
              </div>

              {/* Lit crimson-and-gold seal filling from bottom to top as device resources load */}
              <div className="am-seal-lit-layer absolute inset-0">
                <Image
                  src="/consultancy/figma/wax-seal.webp"
                  alt=""
                  width={200}
                  height={200}
                  priority
                  decoding="sync"
                />
              </div>

              {/* Subtle warm golden tide-line along the rising fill frontier */}
              <span className="absolute inset-[7%] rounded-full overflow-hidden pointer-events-none">
                <span className="am-seal-tide-glow block absolute inset-0">
                  <span
                    className="block w-full h-[14px] -mt-[7px]"
                    style={{
                      background:
                        'radial-gradient(ellipse at 50% 50%, rgba(243, 233, 222, 0.72) 0%, rgba(201, 168, 122, 0.38) 45%, rgba(201, 168, 122, 0) 80%)',
                    }}
                  />
                </span>
              </span>

              {/* Final embossed gold sheen sweep once 100% loaded */}
              <span className="am-stamp-sheen-mask absolute inset-[7%] rounded-full overflow-hidden pointer-events-none">
                <span
                  ref={sheenRef}
                  data-lit="false"
                  className="am-stamp-sheen block absolute -inset-y-4 -left-1/2 w-[56%] bg-gradient-to-r from-transparent via-[#f3e9de]/55 to-transparent"
                />
              </span>
            </motion.div>

            {/* Small understated live loading stage text ("Loading _____…") */}
            <p
              ref={statusTextRef}
              className="am-preloader-status mt-6 text-[11px] sm:text-[12px] font-light uppercase tracking-[0.22em] text-[#e3c79f]/80 pl-[0.22em]"
            >
              {STAGE_LABELS.layout}
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
