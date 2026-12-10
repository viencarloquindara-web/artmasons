'use client';

import React, { useEffect, useState, useCallback, useRef } from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';

interface InkDroplet {
  id: string;
  angleDeg: number;
  startDist: number;
  endDist: number;
  size: number;
  stretch: number;
  delay: number;
  color: string;
}

/**
 * Deterministic radial ink micro-droplets ejected on wax stamp impact.
 */
const INK_DROPLETS: InkDroplet[] = [
  { id: 'd1', angleDeg: -148, startDist: 62, endDist: 116, size: 7, stretch: 1.5, delay: 0.22, color: '#8f0a0a' },
  { id: 'd2', angleDeg: -118, startDist: 64, endDist: 128, size: 5, stretch: 1.8, delay: 0.23, color: '#6b0303' },
  { id: 'd3', angleDeg: -82, startDist: 60, endDist: 106, size: 4, stretch: 1.4, delay: 0.24, color: '#9e1111' },
  { id: 'd4', angleDeg: -42, startDist: 64, endDist: 124, size: 6.5, stretch: 1.6, delay: 0.22, color: '#7c0606' },
  { id: 'd5', angleDeg: -14, startDist: 66, endDist: 134, size: 4.5, stretch: 1.9, delay: 0.23, color: '#a31414' },
  { id: 'd6', angleDeg: 18, startDist: 62, endDist: 112, size: 6, stretch: 1.5, delay: 0.22, color: '#6b0303' },
  { id: 'd7', angleDeg: 52, startDist: 64, endDist: 130, size: 5, stretch: 1.7, delay: 0.23, color: '#8c0808' },
  { id: 'd8', angleDeg: 88, startDist: 61, endDist: 110, size: 4, stretch: 1.4, delay: 0.24, color: '#780505' },
  { id: 'd9', angleDeg: 122, startDist: 64, endDist: 126, size: 7, stretch: 1.6, delay: 0.22, color: '#800000' },
  { id: 'd10', angleDeg: 156, startDist: 62, endDist: 120, size: 4.5, stretch: 1.8, delay: 0.23, color: '#9a1010' },
  { id: 'd11', angleDeg: -172, startDist: 68, endDist: 136, size: 3.5, stretch: 1.6, delay: 0.24, color: '#c9a87a' },
  { id: 'd12', angleDeg: 34, startDist: 68, endDist: 138, size: 3.5, stretch: 1.6, delay: 0.24, color: '#c9a87a' },
];

/**
 * Module-scoped guard so the resource preloader plays once per browser load/refresh
 * and never replays during client-side Next.js route transitions.
 */
let hasPlayedStampPreloader = false;

const STAMP_IMPACT_MS = 240;
const MIN_ILLUMINATION_MS = 950; // Keeps bottom-to-top lighting smooth even on fast localhost
const COMPLETE_HOLD_MS = 420; // Lets the final gold sheen sweep across the fully lit seal
const MAX_STALL_FAILSAFE_MS = 6500; // Guarantees the site never hangs on a stalled remote asset

export default function StampPreloader() {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith('/admin') ?? false;

  const [visible, setVisible] = useState<boolean>(
    () => !hasPlayedStampPreloader && !isAdmin
  );

  const stageRef = useRef<HTMLDivElement | null>(null);
  const sheenRef = useRef<HTMLSpanElement | null>(null);

  const dismiss = useCallback(() => {
    hasPlayedStampPreloader = true;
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

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    let cancelled = false;
    let rafId: number | null = null;
    let dismissTimer: number | null = null;
    const cleanupFns: Array<() => void> = [];

    // Real weighted resource progress tracker (DOM, fonts, window.load, and eager/viewport images decoded)
    let totalWeight = 0;
    let completedWeight = 0;
    let allResourcesReady = false;

    const getRealProgress = () => {
      if (allResourcesReady) return 1;
      if (totalWeight <= 0) return 0;
      return Math.min(1, completedWeight / totalWeight);
    };

    const registerTask = (weight: number, setup: (done: () => void) => void) => {
      totalWeight += weight;
      let finished = false;
      const done = () => {
        if (finished || cancelled) return;
        finished = true;
        completedWeight = Math.min(totalWeight, completedWeight + weight);
        if (completedWeight >= totalWeight - 0.001) {
          allResourcesReady = true;
        }
      };
      setup(done);
    };

    // 1. Document DOM parsed
    registerTask(1, (done) => {
      if (document.readyState !== 'loading') {
        done();
        return;
      }
      const onDomReady = () => done();
      document.addEventListener('DOMContentLoaded', onDomReady, { once: true });
      cleanupFns.push(() => document.removeEventListener('DOMContentLoaded', onDomReady));
    });

    // 2. Web fonts ready (Playfair Optical / Display / Geist) so headlines never flash fallback fonts
    registerTask(1.5, (done) => {
      if (document.fonts && typeof document.fonts.ready?.then === 'function') {
        document.fonts.ready.then(done).catch(done);
      } else {
        done();
      }
    });

    // 3. Full window load (stylesheets, scripts, eager assets)
    registerTask(2, (done) => {
      if (document.readyState === 'complete') {
        done();
        return;
      }
      const onWinLoad = () => done();
      window.addEventListener('load', onWinLoad, { once: true });
      cleanupFns.push(() => window.removeEventListener('load', onWinLoad));
    });

    // 4. Every visible eager or near-viewport <img> on the current page loaded & GPU-decoded
    const viewportCutoff = window.innerHeight * 1.6;
    const pageImages = Array.from(document.querySelectorAll('img')).filter((img) => {
      if (img.closest('.am-stamp-preloader')) return false;
      const rect = img.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return false;
      const isEager = img.loading !== 'lazy' || img.getAttribute('fetchpriority') === 'high';
      return isEager || rect.top < viewportCutoff;
    });

    for (const img of pageImages) {
      registerTask(1, (done) => {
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

    // Safety cap: never trap a visitor if a remote asset stalls indefinitely
    const failsafeTimer = window.setTimeout(() => {
      allResourcesReady = true;
      completedWeight = totalWeight;
    }, MAX_STALL_FAILSAFE_MS);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') dismiss();
    };
    window.addEventListener('keydown', handleKeyDown);

    // Drive CSS custom properties on stageRef (zero React re-renders; immune to React style resets)
    const startTime = performance.now();
    let displayProgress = 0;
    let completionTriggered = false;
    let lastTime = startTime;

    const writeProgressVars = (p: number) => {
      const stage = stageRef.current;
      if (!stage) return;
      const clamped = Math.max(0, Math.min(1, p));
      const insetPct = `${((1 - clamped) * 100).toFixed(2)}%`;
      const showTide = clamped > 0.03 && clamped < 0.985;
      const auraOpacity = (0.14 + clamped * 0.68).toFixed(3);
      const auraScale = (0.76 + clamped * 0.34).toFixed(3);

      stage.style.setProperty('--am-seal-inset', insetPct);
      stage.style.setProperty('--am-seal-tide-o', showTide ? '0.9' : '0');
      stage.style.setProperty('--am-seal-aura-o', auraOpacity);
      stage.style.setProperty('--am-seal-aura-s', auraScale);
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

      const lerp = 1 - Math.exp(-8.5 * dt);
      displayProgress += (target - displayProgress) * lerp;

      if (allResourcesReady && target >= 1 && displayProgress > 0.992) {
        displayProgress = 1;
      }

      writeProgressVars(displayProgress);

      if (displayProgress >= 1 && allResourcesReady && !completionTriggered) {
        completionTriggered = true;
        sheenRef.current?.setAttribute('data-lit', 'true');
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
      document.body.style.overflow = prevOverflow;
    };
  }, [visible, isAdmin, dismiss]);

  if (isAdmin) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="am-stamp-preloader"
          aria-hidden="true"
          onClick={dismiss}
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{
            opacity: 0,
            pointerEvents: 'none',
            transition: { duration: 0.48, ease: [0.22, 1, 0.36, 1] },
          }}
          className="am-stamp-preloader fixed inset-0 z-[10050] flex items-center justify-center overflow-hidden bg-[#120e0c] select-none cursor-pointer"
        >
          {/* Warm dark atelier vignette & archival paper grain */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, rgba(128, 12, 12, 0.16) 0%, rgba(28, 17, 13, 0.56) 38%, rgba(12, 9, 8, 0.97) 82%)',
            }}
          />
          <div className="am-stamp-grain absolute inset-0 pointer-events-none opacity-[0.06]" />

          {/* Centered stamp stage — pure wax seal logo acting as the real resource loading meter */}
          <motion.div
            ref={stageRef}
            className="relative z-10 flex items-center justify-center w-[280px] h-[280px] sm:w-[340px] sm:h-[340px]"
            exit={{
              opacity: 0,
              scale: 0.95,
              transition: { duration: 0.34, ease: [0.22, 1, 0.36, 1] },
            }}
          >
            {/* Dynamic crimson-gold backlight aura brightening proportionally to resource progress */}
            <div
              className="am-seal-aura absolute w-[250px] h-[250px] sm:w-[290px] sm:h-[290px] rounded-full pointer-events-none"
              style={{
                background:
                  'radial-gradient(circle, rgba(227, 199, 159, 0.45) 0%, rgba(154, 14, 14, 0.48) 44%, rgba(128, 0, 0, 0) 74%)',
              }}
            />

            {/* Outer antique-gold embossed shockwave hairline on stamp impact */}
            <motion.span
              className="absolute rounded-full border border-[#c9a87a]/55 pointer-events-none"
              style={{ width: 176, height: 176 }}
              initial={{ scale: 0.65, opacity: 0 }}
              animate={{ scale: [0.65, 1.62, 1.88], opacity: [0, 0.68, 0] }}
              transition={{
                delay: 0.22,
                duration: 0.9,
                times: [0, 0.28, 1],
                ease: [0.16, 1, 0.3, 1],
              }}
            />

            {/* Inner wet crimson ink impression ring */}
            <motion.span
              className="absolute rounded-full border-[2px] border-[#9e1111]/75 pointer-events-none"
              style={{ width: 170, height: 170 }}
              initial={{ scale: 0.68, opacity: 0 }}
              animate={{ scale: [0.68, 1.32, 1.52], opacity: [0, 0.82, 0] }}
              transition={{
                delay: 0.21,
                duration: 0.72,
                times: [0, 0.25, 1],
                ease: [0.16, 1, 0.3, 1],
              }}
            />

            {/* Organic Crimson Ink Bleed / Molten Wax Spread (SVG) */}
            <motion.svg
              viewBox="0 0 260 260"
              className="absolute w-[256px] h-[256px] sm:w-[292px] sm:h-[292px] pointer-events-none"
              initial={{ scale: 0.32, opacity: 0, rotate: -14 }}
              animate={{
                scale: [0.32, 1.06, 1.18],
                opacity: [0, 0.88, 0.62],
                rotate: [-14, 0, 2],
              }}
              transition={{
                delay: 0.2,
                duration: 0.72,
                times: [0, 0.38, 1],
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              <defs>
                <radialGradient id="amInkSoakOuter" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#6b0202" stopOpacity="0.92" />
                  <stop offset="56%" stopColor="#800000" stopOpacity="0.58" />
                  <stop offset="82%" stopColor="#520000" stopOpacity="0.24" />
                  <stop offset="100%" stopColor="#3a0000" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="amInkWetRim" cx="46%" cy="44%" r="54%">
                  <stop offset="0%" stopColor="#9d0c0c" stopOpacity="0.82" />
                  <stop offset="68%" stopColor="#690202" stopOpacity="0.52" />
                  <stop offset="100%" stopColor="#3b0000" stopOpacity="0" />
                </radialGradient>
              </defs>

              <path
                d="M130 22 C156 20 183 34 202 52 C222 71 236 96 237 125 C239 156 226 186 204 206 C182 226 152 240 121 237 C91 234 62 221 44 197 C25 173 20 142 25 112 C30 82 47 54 72 38 C91 26 109 23 130 22 Z"
                fill="url(#amInkSoakOuter)"
              />
              <path
                d="M130 39 C148 37 166 47 181 56 C195 65 208 77 214 93 C220 109 224 127 219 144 C214 161 206 179 193 192 C179 205 162 215 144 218 C126 222 106 219 90 211 C73 203 58 190 50 173 C42 156 38 136 42 117 C46 99 54 81 67 68 C80 55 96 47 113 42 C119 40 124 39 130 39 Z"
                fill="url(#amInkWetRim)"
              />
            </motion.svg>

            {/* Radial ink micro-droplets splattering outward on impact */}
            {INK_DROPLETS.map((drop) => {
              const rad = (drop.angleDeg * Math.PI) / 180;
              const startX = Math.round(Math.cos(rad) * drop.startDist * 10) / 10;
              const startY = Math.round(Math.sin(rad) * drop.startDist * 10) / 10;
              const midX = Math.round(Math.cos(rad) * (drop.endDist * 0.9) * 10) / 10;
              const midY = Math.round(Math.sin(rad) * (drop.endDist * 0.9) * 10) / 10;
              const endX = Math.round(Math.cos(rad) * drop.endDist * 10) / 10;
              const endY = Math.round(Math.sin(rad) * drop.endDist * 10) / 10;

              return (
                <motion.span
                  key={drop.id}
                  className="absolute rounded-full pointer-events-none"
                  style={{
                    width: drop.size * drop.stretch,
                    height: drop.size,
                    backgroundColor: drop.color,
                  }}
                  initial={{
                    x: startX,
                    y: startY,
                    scale: 0.2,
                    rotate: drop.angleDeg,
                    opacity: 0,
                  }}
                  animate={{
                    x: [startX, midX, endX],
                    y: [startY, midY, endY],
                    scale: [0.2, 1.15, 0.85],
                    rotate: drop.angleDeg,
                    opacity: [0, 0.88, 0.5],
                  }}
                  transition={{
                    delay: drop.delay,
                    duration: 0.56,
                    times: [0, 0.45, 1],
                    ease: [0.16, 1, 0.3, 1],
                  }}
                />
              );
            })}

            {/* Dynamic contact shadow tightening as stamp strikes */}
            <motion.div
              className="absolute rounded-full pointer-events-none"
              style={{
                width: 180,
                height: 180,
                background:
                  'radial-gradient(circle, rgba(0,0,0,0.82) 28%, rgba(0,0,0,0.4) 62%, rgba(0,0,0,0) 76%)',
              }}
              initial={{ scale: 1.75, opacity: 0.08, y: 22 }}
              animate={{
                scale: [1.75, 0.92, 1.04, 1.0],
                opacity: [0.08, 0.9, 0.78, 0.8],
                y: [22, 6, 8, 8],
              }}
              transition={{
                duration: 0.5,
                times: [0, 0.45, 0.74, 1],
                ease: [0.55, 0.02, 0.35, 1],
              }}
            />

            {/* Art Masons Wax Seal — clearly visible muted engraving on impact, lighting up bottom-to-top */}
            <motion.div
              className="am-seal-box relative z-10 rounded-full"
              initial={{
                scale: 2.15,
                y: -44,
                rotate: -10,
                opacity: 0,
              }}
              animate={{
                scale: [2.15, 0.89, 1.03, 1],
                y: [-44, 5, -1, 0],
                rotate: [-10, 1.5, -0.4, 0],
                opacity: [0, 1, 1, 1],
              }}
              transition={{
                duration: 0.5,
                times: [0, 0.45, 0.74, 1],
                ease: [0.52, 0.02, 0.25, 1],
              }}
            >
              {/* Base layer: clearly legible unlit muted/engraved wax seal silhouette */}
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

              {/* Illuminated layer: clips smoothly from bottom to top via --am-seal-inset as resources load */}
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

              {/* Soft warm golden tide-line illuminating the rising fill frontier inside the seal */}
              <span className="absolute inset-[7%] rounded-full overflow-hidden pointer-events-none">
                <span className="am-seal-tide-glow block absolute inset-0">
                  <span
                    className="block w-full h-[16px] -mt-[8px]"
                    style={{
                      background:
                        'radial-gradient(ellipse at 50% 50%, rgba(243, 233, 222, 0.78) 0%, rgba(201, 168, 122, 0.42) 45%, rgba(201, 168, 122, 0) 80%)',
                    }}
                  />
                </span>
              </span>

              {/* Final embossed gold sheen sweep once 100% of resources are loaded */}
              <span className="am-stamp-sheen-mask absolute inset-[7%] rounded-full overflow-hidden pointer-events-none">
                <span
                  ref={sheenRef}
                  data-lit="false"
                  className="am-stamp-sheen block absolute -inset-y-4 -left-1/2 w-[56%] bg-gradient-to-r from-transparent via-[#f3e9de]/55 to-transparent"
                />
              </span>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
