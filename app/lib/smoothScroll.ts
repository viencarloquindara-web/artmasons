'use client';

let activeScrollRaf: number | null = null;
let activeCancelCleanup: (() => void) | null = null;

export function isSmoothScrolling(): boolean {
  return activeScrollRaf !== null;
}

export function stopActiveSmoothScroll() {
  if (activeScrollRaf !== null) {
    window.cancelAnimationFrame(activeScrollRaf);
    activeScrollRaf = null;
  }
  if (activeCancelCleanup !== null) {
    const cleanup = activeCancelCleanup;
    activeCancelCleanup = null;
    cleanup();
  }
}

/**
 * Cubic ease-in-out curve for an effortless, museum-grade vertical glide.
 */
function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Smoothly glides the viewport vertically to `targetY`, scaling duration by
 * scroll distance and yielding immediately to any manual user scroll input.
 */
export function smoothScrollToY(rawTargetY: number, options?: { durationMs?: number }) {
  if (typeof window === 'undefined') return;

  stopActiveSmoothScroll();

  const maxScroll = Math.max(
    0,
    document.documentElement.scrollHeight - window.innerHeight
  );
  const targetY = Math.max(0, Math.min(Math.round(rawTargetY), maxScroll));
  const startY = window.scrollY;
  const delta = targetY - startY;

  if (Math.abs(delta) < 2) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.scrollTo({ top: targetY, left: window.scrollX, behavior: 'auto' });
    return;
  }

  const distance = Math.abs(delta);
  const duration =
    options?.durationMs ??
    Math.min(920, Math.max(460, Math.round(380 + distance * 0.17)));

  const onUserInterrupt = () => {
    stopActiveSmoothScroll();
  };

  const onKeyInterrupt = (event: KeyboardEvent) => {
    if (
      event.key === 'ArrowUp' ||
      event.key === 'ArrowDown' ||
      event.key === 'PageUp' ||
      event.key === 'PageDown' ||
      event.key === 'Home' ||
      event.key === 'End' ||
      event.key === ' '
    ) {
      stopActiveSmoothScroll();
    }
  };

  window.addEventListener('wheel', onUserInterrupt, { passive: true });
  window.addEventListener('touchstart', onUserInterrupt, { passive: true });
  window.addEventListener('pointerdown', onUserInterrupt, { passive: true });
  window.addEventListener('keydown', onKeyInterrupt);

  activeCancelCleanup = () => {
    window.removeEventListener('wheel', onUserInterrupt);
    window.removeEventListener('touchstart', onUserInterrupt);
    window.removeEventListener('pointerdown', onUserInterrupt);
    window.removeEventListener('keydown', onKeyInterrupt);
  };

  const startTime = performance.now();

  const step = (now: number) => {
    const elapsed = now - startTime;
    const progress = Math.min(1, elapsed / duration);
    const eased = easeInOutCubic(progress);
    const nextY = startY + delta * eased;

    window.scrollTo({
      top: nextY,
      left: window.scrollX,
      behavior: 'instant' as ScrollBehavior,
    });

    if (progress < 1) {
      activeScrollRaf = window.requestAnimationFrame(step);
    } else {
      stopActiveSmoothScroll();
    }
  };

  activeScrollRaf = window.requestAnimationFrame(step);
}

/**
 * Smoothly scrolls to a target element on the current page, respecting its
 * CSS `scroll-margin-top` and optionally updating the URL hash without jumping.
 */
export function smoothScrollToElement(
  element: Element,
  options?: { hash?: string; offsetPx?: number; durationMs?: number }
) {
  if (typeof window === 'undefined') return;

  const computedMargin =
    parseFloat(window.getComputedStyle(element).scrollMarginTop || '0') || 0;
  const offset = options?.offsetPx ?? (computedMargin > 0 ? computedMargin : 24);
  const targetY = element.getBoundingClientRect().top + window.scrollY - offset;

  if (options?.hash && options.hash.startsWith('#')) {
    const normalizedHash = options.hash;
    if (window.location.hash !== normalizedHash) {
      window.history.pushState(null, '', normalizedHash);
    }
  }

  smoothScrollToY(targetY, { durationMs: options?.durationMs });
}

