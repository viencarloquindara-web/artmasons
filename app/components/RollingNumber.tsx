'use client';

import React, { useRef } from 'react';
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
} from 'framer-motion';

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

function parseRollingParts(value: string) {
  const match = value.match(/^([^\d]*)(\d+)(.*)$/);
  if (!match) {
    return { prefix: value, digits: [] as number[], suffix: '' };
  }
  return {
    prefix: match[1] ?? '',
    digits: Array.from(match[2]).map((ch) => Number.parseInt(ch, 10)),
    suffix: match[3] ?? '',
  };
}

interface DigitReelProps {
  digit: number;
  index: number;
  active: boolean;
  reducedMotion: boolean;
}

function DigitReel({ digit, index, active, reducedMotion }: DigitReelProps) {
  const startDigit = (digit + 6) % 10;
  const targetY = `-${digit * 100}%`;
  const initialY = reducedMotion ? targetY : `-${startDigit * 100}%`;

  return (
    <motion.span
      initial={{ opacity: 0, width: 0 }}
      animate={{ opacity: 1, width: 'auto' }}
      exit={{ opacity: 0, width: 0 }}
      transition={
        reducedMotion
          ? { duration: 0 }
          : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
      }
      className="relative inline-block align-baseline"
    >
      {/* Hidden flow digit establishes exact native font width, line-height, and typographic baseline */}
      <span className="invisible select-none" aria-hidden="true">
        {digit}
      </span>

      {/* Clipped sliding reel matches flow line-box height and gives slight horizontal room for italic glyphs */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-[0.14em] inset-y-0 overflow-hidden select-none"
      >
        <motion.span
          className="flex flex-col h-full w-full will-change-transform"
          initial={{ y: initialY }}
          animate={{ y: active || reducedMotion ? targetY : initialY }}
          transition={
            reducedMotion
              ? { duration: 0 }
              : {
                  duration: 0.48,
                  delay: index * 0.045,
                  ease: [0.22, 1, 0.36, 1],
                }
          }
        >
          {DIGITS.map((d) => (
            <span key={d} className="block h-full w-full shrink-0 text-center">
              {d}
            </span>
          ))}
        </motion.span>
      </span>
    </motion.span>
  );
}

interface RollingNumberProps {
  value: string;
  className?: string;
}

/**
 * Editorial odometer counter: rolls each numeric digit vertically along a 0-9 reel
 * on viewport entry and whenever `value` updates, preserving exact baseline typography.
 */
export default function RollingNumber({
  value,
  className = '',
}: RollingNumberProps) {
  const containerRef = useRef<HTMLSpanElement | null>(null);
  const isInView = useInView(containerRef, { once: true, amount: 0.2 });
  const prefersReduced = Boolean(useReducedMotion());

  const { prefix, digits, suffix } = parseRollingParts(value);

  return (
    <span
      ref={containerRef}
      className={`inline tabular-nums align-baseline ${className}`}
    >
      <span className="sr-only">{value}</span>
      <span aria-hidden="true" className="inline align-baseline">
        {prefix ? <span className="select-none">{prefix}</span> : null}

        <AnimatePresence initial={false} mode="popLayout">
          {digits.map((digit, index) => (
            <DigitReel
              key={`digit-slot-${index}`}
              digit={digit}
              index={index}
              active={isInView}
              reducedMotion={prefersReduced}
            />
          ))}
        </AnimatePresence>

        <AnimatePresence initial={false} mode="popLayout">
          {suffix ? (
            <motion.span
              key={`suffix-${suffix}`}
              initial={prefersReduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={
                prefersReduced
                  ? { duration: 0 }
                  : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
              }
              className="inline select-none"
            >
              {suffix}
            </motion.span>
          ) : null}
        </AnimatePresence>
      </span>
    </span>
  );
}
