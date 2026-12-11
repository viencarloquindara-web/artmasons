'use client';

import React, { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { isSmoothScrolling, stopActiveSmoothScroll } from '../lib/smoothScroll';

type BoundaryEdge = 'top' | 'bottom' | null;

// Smooth inertia scroll tuning (frame-rate independent Lenis-style decay)
const INERTIA_LAMBDA = 8.4; // ~0.13 lerp at 60Hz, identical feel at 120/144/240Hz
const INERTIA_EPSILON_PX = 0.35;

// Elastic boundary rubber-banding tuning
const MAX_STRETCH = 0.052;
const WHEEL_RESISTANCE = 350;
const TOUCH_RESISTANCE = 290;
const SPRING_STIFFNESS = 260;
const SPRING_DAMPING = 32.5; // Critically damped -> silky spring-back with zero black gaps
const WHEEL_RELEASE_DELAY_MS = 105;

// Velocity-driven motion blur & kinetic stretch tuning (GPU-only, 0ms cost at rest)
const BLUR_VELOCITY_MIN = 300; // px/s threshold so calm reading stays razor-sharp
const BLUR_VELOCITY_MAX = 2500; // px/s at full motion-blur veil opacity
const BLUR_MAX_OPACITY = 0.88;
const KINETIC_MAX_STRETCH = 0.0085; // <0.9% subtle fluid momentum feel mid-scroll

/**
 * Returns true if the event target sits inside a nested vertically scrollable
 * container (e.g. dialog, drawer, textarea) that can handle this scroll gesture.
 */
function hasInteractiveScrollAncestor(target: EventTarget | null, deltaY: number): boolean {
  let node = target instanceof Element ? target : null;

  while (node && node !== document.body && node !== document.documentElement) {
    if (node.getAttribute('role') === 'dialog' || node.getAttribute('aria-modal') === 'true') {
      return true;
    }

    const style = window.getComputedStyle(node);
    const overflowY = style.overflowY;
    if (
      (overflowY === 'auto' || overflowY === 'scroll') &&
      node.scrollHeight > node.clientHeight + 2
    ) {
      const canScrollDown =
        deltaY > 0 && node.scrollTop + node.clientHeight < node.scrollHeight - 1;
      const canScrollUp = deltaY < 0 && node.scrollTop > 1;
      if (canScrollDown || canScrollUp) {
        return true;
      }
    }

    node = node.parentElement;
  }

  return false;
}

/**
 * Unified single-RAF scroll physics shell providing:
 * 1. Inertial desktop smooth scrolling (frame-rate independent delayed glide)
 * 2. Zero-lag GPU velocity motion blur (static-kernel viewport veil faded purely via `opacity`)
 *    plus whisper-subtle kinetic stretch while moving fast
 * 3. Zero-black-gap elastic rubber-banding when pulling past top/bottom boundaries
 *
 * Uses direct ref-driven DOM updates (0 React re-renders per frame) and strips all
 * transforms/compositor layers completely when at rest.
 */
export default function RubberBandShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const shellRef = useRef<HTMLDivElement | null>(null);
  const blurOverlayRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = shellRef.current;
    const blurEl = blurOverlayRef.current;
    if (!el || !blurEl) return;

    const resetVisuals = () => {
      el.style.transform = '';
      el.style.transformOrigin = '';
      el.style.willChange = '';
      blurEl.style.opacity = '0';
      blurEl.style.display = 'none';
    };

    // Skip on admin routes or when user prefers reduced motion
    if (
      pathname?.startsWith('/admin') ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      resetVisuals();
      return;
    }

    // Adapt GPU-heavy effects cleanly for touch phones & low-core / Data-Saver devices
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
    const navConn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const isLowPowerDevice =
      isCoarsePointer ||
      Boolean(navConn?.saveData) ||
      (typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 4);
    const enableMotionBlur = !isLowPowerDevice;
    const enableWheelInertia = !isCoarsePointer;

    // Smooth inertia state
    let inertiaActive = false;
    let currentY = window.scrollY;
    let targetY = currentY;
    let isWritingScroll = false;

    // Velocity & motion-blur state
    let lastObservedScrollY = window.scrollY;
    let lastObservedScrollTime = performance.now();
    let observedNativeSpeed = 0; // px/s from anchor glides / touch / scrollbar
    let smoothedSpeed = 0; // px/s
    let blurOpacity = 0;
    let kineticStretch = 0;

    // Rubber-banding state
    let edge: BoundaryEdge = null;
    let isPulling = false;
    let rawPull = 0;
    let targetStretch = 0;
    let rubberStretch = 0;
    let rubberVelocity = 0;

    // Loop & timers
    let rafId: number | null = null;
    let lastFrameTime = 0;
    let wheelReleaseTimer: number | null = null;

    // Touch tracking (mobile keeps native touch momentum + boundary rubber-banding)
    let touchActive = false;
    let touchStartX = 0;
    let touchStartY = 0;
    let touchLastY = 0;
    let touchAxisLocked: 'x' | 'y' | null = null;

    const getMaxScroll = () =>
      Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const isBodyScrollLocked = () => document.body.style.position === 'fixed';

    const applyBlur = (nextOpacity: number) => {
      if (!enableMotionBlur || nextOpacity <= 0.008) {
        if (blurEl.style.display !== 'none') {
          blurEl.style.opacity = '0';
          blurEl.style.display = 'none';
        }
        return;
      }
      if (blurEl.style.display !== 'block') {
        blurEl.style.display = 'block';
      }
      blurEl.style.opacity = nextOpacity.toFixed(3);
    };

    const applyShellTransform = () => {
      if (rubberStretch > 0.00018 && edge) {
        el.style.willChange = 'transform';
        el.style.transformOrigin = edge === 'top' ? '50% 0%' : '50% 100%';
        el.style.transform = `scale3d(1, ${(1 + rubberStretch).toFixed(5)}, 1)`;
        return;
      }

      if (kineticStretch > 0.0002) {
        const viewportMidY = Math.round(window.scrollY + window.innerHeight * 0.5);
        el.style.willChange = 'transform';
        el.style.transformOrigin = `50% ${viewportMidY}px`;
        el.style.transform = `scale3d(1, ${(1 + kineticStretch).toFixed(5)}, 1)`;
        return;
      }

      if (el.style.transform !== '') {
        el.style.transform = '';
        el.style.transformOrigin = '';
        el.style.willChange = '';
      }
    };

    const stopAll = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (wheelReleaseTimer !== null) {
        window.clearTimeout(wheelReleaseTimer);
        wheelReleaseTimer = null;
      }
      inertiaActive = false;
      currentY = window.scrollY;
      targetY = currentY;
      observedNativeSpeed = 0;
      smoothedSpeed = 0;
      blurOpacity = 0;
      kineticStretch = 0;
      edge = null;
      isPulling = false;
      rawPull = 0;
      targetStretch = 0;
      rubberStretch = 0;
      rubberVelocity = 0;
      resetVisuals();
    };

    const scheduleWheelRelease = () => {
      if (wheelReleaseTimer !== null) {
        window.clearTimeout(wheelReleaseTimer);
      }
      wheelReleaseTimer = window.setTimeout(() => {
        wheelReleaseTimer = null;
        isPulling = false;
        rawPull = 0;
        targetStretch = 0;
      }, WHEEL_RELEASE_DELAY_MS);
    };

    const triggerEdgeCushion = (nextEdge: 'top' | 'bottom', impulse: number) => {
      if (edge && edge !== nextEdge) {
        rawPull = 0;
        rubberStretch = 0;
        rubberVelocity = 0;
      }
      edge = nextEdge;
      isPulling = true;
      rawPull = Math.min(1100, rawPull + impulse);
      targetStretch = MAX_STRETCH * (1 - Math.exp(-rawPull / WHEEL_RESISTANCE));
      scheduleWheelRelease();
    };

    const startLoop = () => {
      if (rafId !== null) return;
      lastFrameTime = performance.now();

      const tick = (now: number) => {
        const dt = Math.min(0.032, Math.max(0.001, (now - lastFrameTime) / 1000));
        lastFrameTime = now;

        const maxScroll = getMaxScroll();
        let instantSpeed = 0;

        // 1. Desktop smooth inertia scroll step
        if (inertiaActive && !isSmoothScrolling() && !isBodyScrollLocked()) {
          targetY = Math.max(0, Math.min(targetY, maxScroll));
          const diff = targetY - currentY;

          if (Math.abs(diff) <= INERTIA_EPSILON_PX) {
            currentY = targetY;
            inertiaActive = false;
          } else {
            const alpha = 1 - Math.exp(-INERTIA_LAMBDA * dt);
            const stepY = diff * alpha;
            currentY += stepY;
            instantSpeed = Math.abs(stepY) / dt;
          }

          isWritingScroll = true;
          window.scrollTo({
            top: currentY,
            left: window.scrollX,
            behavior: 'instant' as ScrollBehavior,
          });
          isWritingScroll = false;
          lastObservedScrollY = window.scrollY;
          lastObservedScrollTime = now;
        } else {
          // Track observed native/anchor scroll speed smoothly in real time
          const timeSinceNativeScroll = now - lastObservedScrollTime;
          instantSpeed = timeSinceNativeScroll > 55 ? 0 : observedNativeSpeed;
        }

        // 2. Smooth velocity -> motion blur opacity + whisper-subtle kinetic stretch (desktop GPUs only)
        if (enableMotionBlur) {
          const speedLerp =
            instantSpeed > smoothedSpeed
              ? 1 - Math.exp(-16 * dt) // brisk attack
              : 1 - Math.exp(-11 * dt); // smooth clear
          smoothedSpeed += (instantSpeed - smoothedSpeed) * speedLerp;
          if (smoothedSpeed < 8) smoothedSpeed = 0;

          const speedNorm = Math.max(
            0,
            Math.min(1, (smoothedSpeed - BLUR_VELOCITY_MIN) / (BLUR_VELOCITY_MAX - BLUR_VELOCITY_MIN))
          );
          const easedNorm = speedNorm * (2 - speedNorm); // ease-out quad
          const desiredBlur = easedNorm * BLUR_MAX_OPACITY;
          const desiredKinetic = easedNorm * KINETIC_MAX_STRETCH;

          blurOpacity += (desiredBlur - blurOpacity) * (1 - Math.exp(-14 * dt));
          kineticStretch += (desiredKinetic - kineticStretch) * (1 - Math.exp(-14 * dt));
          if (blurOpacity < 0.006 && desiredBlur === 0) blurOpacity = 0;
          if (kineticStretch < 0.00015 && desiredKinetic === 0) kineticStretch = 0;
        } else {
          smoothedSpeed = 0;
          blurOpacity = 0;
          kineticStretch = 0;
        }

        // 3. Elastic rubber-banding physics
        if (isPulling && edge) {
          const follow = 1 - Math.exp(-20 * dt);
          const prevStretch = rubberStretch;
          rubberStretch += (targetStretch - rubberStretch) * follow;
          rubberVelocity = (rubberStretch - prevStretch) / dt;
        } else if (rubberStretch > 0 || Math.abs(rubberVelocity) > 0.001) {
          const force = -SPRING_STIFFNESS * rubberStretch - SPRING_DAMPING * rubberVelocity;
          rubberVelocity += force * dt;
          rubberStretch += rubberVelocity * dt;

          if (rubberStretch <= 0.00025 && Math.abs(rubberVelocity) < 0.008) {
            rubberStretch = 0;
            rubberVelocity = 0;
            rawPull = 0;
            targetStretch = 0;
            edge = null;
          } else if (rubberStretch < 0) {
            rubberStretch = 0;
            rubberVelocity = 0;
            rawPull = 0;
            targetStretch = 0;
            edge = null;
          }
        }

        applyBlur(blurOpacity);
        applyShellTransform();

        const keepRunning =
          inertiaActive ||
          isPulling ||
          rubberStretch > 0 ||
          blurOpacity > 0 ||
          kineticStretch > 0 ||
          smoothedSpeed > 0;

        if (keepRunning) {
          rafId = window.requestAnimationFrame(tick);
        } else {
          rafId = null;
          resetVisuals();
        }
      };

      rafId = window.requestAnimationFrame(tick);
    };

    const handleWheel = (event: WheelEvent) => {
      if (event.ctrlKey || isBodyScrollLocked()) return;
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      if (event.deltaY === 0) return;
      if (hasInteractiveScrollAncestor(event.target, event.deltaY)) return;

      // Normalize mouse wheel (lines/pages) and trackpad (pixels) cleanly
      const unitScale =
        event.deltaMode === 1
          ? 32
          : event.deltaMode === 2
            ? window.innerHeight * 0.85
            : 1;
      const deltaPx = event.deltaY * unitScale;

      const scrollY = window.scrollY;
      const maxScroll = getMaxScroll();

      // If a button-triggered anchor smooth-scroll was running, hand off smoothly to user wheel
      if (isSmoothScrolling()) {
        stopActiveSmoothScroll();
        currentY = scrollY;
        targetY = scrollY;
      } else if (!inertiaActive) {
        currentY = scrollY;
        targetY = scrollY;
      }

      const atTop = scrollY <= 1 && targetY <= 1;
      const atBottom = scrollY >= maxScroll - 1 && targetY >= maxScroll - 1;
      const pullingTop = atTop && deltaPx < 0;
      const pullingBottom = atBottom && deltaPx > 0;

      // Boundary overscroll -> elastic rubber-band stretch
      if (pullingTop || pullingBottom) {
        event.preventDefault();
        inertiaActive = false;
        const deltaImpulse = Math.min(130, Math.abs(deltaPx)) * 0.72;
        triggerEdgeCushion(pullingTop ? 'top' : 'bottom', deltaImpulse);
        startLoop();
        return;
      }

      // If page is fixed-height (e.g. Opening Screen), nothing else to scroll
      if (maxScroll <= 1) return;

      // Release rubber-band cleanly if user reverses scroll away from boundary
      if (isPulling || rubberStretch > 0) {
        if (wheelReleaseTimer !== null) {
          window.clearTimeout(wheelReleaseTimer);
          wheelReleaseTimer = null;
        }
        isPulling = false;
        rawPull = 0;
        targetStretch = 0;
      }

      // Smooth inertial vertical scroll
      event.preventDefault();
      const rawNextTarget = targetY + deltaPx;

      // Softly cushion momentum if a fast flick hits the top or bottom boundary
      if (rawNextTarget < 0) {
        const overflow = Math.min(110, -rawNextTarget * 0.35);
        targetY = 0;
        if (scrollY <= 18 && overflow > 6) {
          triggerEdgeCushion('top', overflow);
        }
      } else if (rawNextTarget > maxScroll) {
        const overflow = Math.min(110, (rawNextTarget - maxScroll) * 0.35);
        targetY = maxScroll;
        if (scrollY >= maxScroll - 18 && overflow > 6) {
          triggerEdgeCushion('bottom', overflow);
        }
      } else {
        targetY = rawNextTarget;
      }

      inertiaActive = true;
      startLoop();
    };

    const handleTouchStart = (event: TouchEvent) => {
      if (event.touches.length !== 1) return;
      // Stop any desktop inertia if user touches screen on a hybrid laptop
      inertiaActive = false;
      currentY = window.scrollY;
      targetY = currentY;
      touchActive = true;
      touchAxisLocked = null;
      touchStartX = event.touches[0].clientX;
      touchStartY = event.touches[0].clientY;
      touchLastY = touchStartY;
    };

    const handleTouchMove = (event: TouchEvent) => {
      if (!touchActive || event.touches.length !== 1 || isBodyScrollLocked()) return;

      const x = event.touches[0].clientX;
      const y = event.touches[0].clientY;
      const dx = x - touchStartX;
      const dyTotal = y - touchStartY;
      const dyStep = y - touchLastY;
      touchLastY = y;

      if (touchAxisLocked === null) {
        if (Math.abs(dx) > 8 || Math.abs(dyTotal) > 8) {
          touchAxisLocked = Math.abs(dx) > Math.abs(dyTotal) ? 'x' : 'y';
        }
      }
      if (touchAxisLocked === 'x') return;

      if (hasInteractiveScrollAncestor(event.target, -dyStep)) return;

      const scrollY = window.scrollY;
      const maxScroll = getMaxScroll();
      const atTop = scrollY <= 1;
      const atBottom = scrollY >= maxScroll - 1;

      const pullingTop = atTop && (dyStep > 0 || (edge === 'top' && rawPull > 0));
      const pullingBottom = atBottom && (dyStep < 0 || (edge === 'bottom' && rawPull > 0));

      if (pullingTop) {
        const nextPull = Math.max(0, rawPull + dyStep);
        if (nextPull > 0) {
          if (event.cancelable) event.preventDefault();
          edge = 'top';
          isPulling = true;
          rawPull = Math.min(950, nextPull);
          targetStretch = MAX_STRETCH * (1 - Math.exp(-rawPull / TOUCH_RESISTANCE));
          startLoop();
        } else {
          isPulling = false;
          rawPull = 0;
          targetStretch = 0;
        }
      } else if (pullingBottom) {
        const nextPull = Math.max(0, rawPull - dyStep);
        if (nextPull > 0) {
          if (event.cancelable) event.preventDefault();
          edge = 'bottom';
          isPulling = true;
          rawPull = Math.min(950, nextPull);
          targetStretch = MAX_STRETCH * (1 - Math.exp(-rawPull / TOUCH_RESISTANCE));
          startLoop();
        } else {
          isPulling = false;
          rawPull = 0;
          targetStretch = 0;
        }
      }
    };

    const handleTouchEnd = () => {
      if (!touchActive) return;
      touchActive = false;
      touchAxisLocked = null;
      if (isPulling) {
        isPulling = false;
        rawPull = 0;
        targetStretch = 0;
        startLoop();
      }
    };

    // Sync external scrolls (native scrollbar drag, keyboard keys, smooth anchor glides, touch flicks)
    // and feed their live velocity into the motion-blur veil
    const handleScroll = () => {
      if (isWritingScroll) return;

      const now = performance.now();
      const scrollY = window.scrollY;
      const dtSec = Math.max(0.008, (now - lastObservedScrollTime) / 1000);
      const deltaY = Math.abs(scrollY - lastObservedScrollY);

      lastObservedScrollY = scrollY;
      lastObservedScrollTime = now;

      // External scroll happened (scrollbar drag / keyboard / smooth anchor button) -> yield inertia cleanly
      if (inertiaActive && Math.abs(scrollY - currentY) > 2) {
        inertiaActive = false;
        currentY = scrollY;
        targetY = scrollY;
      } else if (!inertiaActive) {
        currentY = scrollY;
        targetY = scrollY;
      }

      if (edge) {
        const maxScroll = getMaxScroll();
        if ((edge === 'top' && scrollY > 4) || (edge === 'bottom' && scrollY < maxScroll - 4)) {
          isPulling = false;
          rawPull = 0;
          targetStretch = 0;
        }
      }

      // Feed anchor-glide / scrollbar velocity into the subtle motion-blur veil (desktop GPUs only)
      if (enableMotionBlur) {
        const nativeSpeed = Math.min(4500, deltaY / dtSec);
        observedNativeSpeed = nativeSpeed;
        if (nativeSpeed > BLUR_VELOCITY_MIN) {
          startLoop();
        }
      }
    };

    // Yield immediately on keyboard navigation keys so arrow/PageDown/Space never fight inertia
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.key === 'ArrowUp' ||
        event.key === 'ArrowDown' ||
        event.key === 'PageUp' ||
        event.key === 'PageDown' ||
        event.key === 'Home' ||
        event.key === 'End' ||
        event.key === ' '
      ) {
        inertiaActive = false;
        currentY = window.scrollY;
        targetY = currentY;
      }
    };

    // Clear transform & motion blur immediately before link clicks so View Transitions snapshot cleanly
    const handleLinkClick = (event: MouseEvent) => {
      const targetEl = event.target instanceof Element ? event.target : null;
      if (targetEl?.closest('a[href]')) {
        stopAll();
      }
    };

    if (enableWheelInertia) {
      window.addEventListener('wheel', handleWheel, { passive: false });
    }
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('touchcancel', handleTouchEnd, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('click', handleLinkClick, true);

    return () => {
      stopAll();
      if (enableWheelInertia) {
        window.removeEventListener('wheel', handleWheel);
      }
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('touchcancel', handleTouchEnd);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('click', handleLinkClick, true);
    };
  }, [pathname]);

  return (
    <>
      <div className="min-h-dvh w-full overflow-clip">
        <div ref={shellRef} className="min-h-dvh w-full">
          {children}
        </div>
      </div>

      {/* Viewport-only fixed-kernel GPU velocity motion-blur veil (hidden at rest -> 0ms cost) */}
      <div
        ref={blurOverlayRef}
        aria-hidden="true"
        style={{ display: 'none', opacity: 0 }}
        className="am-scroll-motion-blur fixed inset-0 z-[9000] pointer-events-none"
      />
    </>
  );
}
