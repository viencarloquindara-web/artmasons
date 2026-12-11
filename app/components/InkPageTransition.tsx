'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  navigateWithCircleTransition,
  navigateWithSlideTransition,
} from '../lib/viewTransition';
import { smoothScrollToElement, smoothScrollToY } from '../lib/smoothScroll';

interface ClickPulse {
  id: number;
  x: number;
  y: number;
}

const PULSE_DURATION_MS = 420;

/**
 * Global navigation & same-page scroll orchestrator:
 *
 * 1. Cross-page links -> GPU-composited Circular Origin Reveal (`clip-path: circle(...)`)
 *    via the native View Transitions API, revealing the next page directly from the click point.
 * 2. Same-page links & anchor buttons (`#from-decoration-to-strategy`, `#case-studies`, `#contact`,
 *    TOC links, alphabet jumps, active nav links) -> silky distance-scaled smooth scroll glide
 *    with a subtle crimson-gold tactile origin pulse.
 */
export default function InkPageTransition() {
  const router = useRouter();
  const [pulse, setPulse] = useState<ClickPulse | null>(null);
  const pulseCounterRef = useRef(0);
  const pulseTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const triggerPulse = (x: number, y: number) => {
      if (pulseTimerRef.current !== null) {
        window.clearTimeout(pulseTimerRef.current);
      }
      pulseCounterRef.current += 1;
      setPulse({ id: pulseCounterRef.current, x, y });
      pulseTimerRef.current = window.setTimeout(() => {
        pulseTimerRef.current = null;
        setPulse(null);
      }, PULSE_DURATION_MS);
    };

    const handleDocumentClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const targetEl = event.target instanceof Element ? event.target : null;
      if (!targetEl) return;

      const anchor = targetEl.closest('a[href]') as HTMLAnchorElement | null;
      if (!anchor) return;

      // Never intercept buttons nested inside anchor cards
      const nestedButton = targetEl.closest('button');
      if (nestedButton && anchor.contains(nestedButton)) return;

      if (
        anchor.hasAttribute('download') ||
        (anchor.target && anchor.target !== '_self')
      ) {
        return;
      }

      const rawHref = anchor.getAttribute('href')?.trim();
      if (!rawHref || rawHref === '#') return;

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const isKeyboardClick = event.clientX === 0 && event.clientY === 0;
      const originX = isKeyboardClick ? Math.round(vw / 2) : Math.round(event.clientX);
      const originY = isKeyboardClick ? Math.round(vh / 2) : Math.round(event.clientY);

      // 1. Direct same-page hash link (e.g. #from-decoration-to-strategy, #case-studies, #contact)
      if (rawHref.startsWith('#')) {
        const targetId = decodeURIComponent(rawHref.slice(1));
        const targetNode = targetId ? document.getElementById(targetId) : null;
        if (!targetNode) return;

        event.preventDefault();
        triggerPulse(originX, originY);
        smoothScrollToElement(targetNode, { hash: rawHref });
        return;
      }

      let destUrl: URL;
      try {
        destUrl = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (
        destUrl.origin !== window.location.origin ||
        (destUrl.protocol !== 'http:' && destUrl.protocol !== 'https:')
      ) {
        return;
      }

      const currentPath = window.location.pathname;
      const destPath = destUrl.pathname;

      // Keep admin panel navigation utilitarian
      if (currentPath.startsWith('/admin') || destPath.startsWith('/admin')) {
        return;
      }

      // 2. Same-pathname link pointing to an anchor or top of the current page
      if (destPath === currentPath && destUrl.search === window.location.search) {
        if (destUrl.hash && destUrl.hash.length > 1) {
          const targetId = decodeURIComponent(destUrl.hash.slice(1));
          const targetNode = targetId ? document.getElementById(targetId) : null;
          if (targetNode) {
            event.preventDefault();
            triggerPulse(originX, originY);
            smoothScrollToElement(targetNode, { hash: destUrl.hash });
          }
          return;
        }

        // Clicking an active page link while scrolled down smoothly glides back to top
        if (window.scrollY > 8) {
          event.preventDefault();
          triggerPulse(originX, originY);
          smoothScrollToY(0);
        }
        return;
      }

      // 3. Cross-page links:
      //    - Header nav tabs (with data-nav-index) -> directional side-slide
      //    - Opening Page CTAs (data-view-transition="circle") -> Circular Origin Reveal
      //    - Case Study cards (data-view-transition="shared") -> handled by ViewTransitionLink
      //    - All other links (artworks, artists, categories, footer, etc.) -> instant native Next.js nav
      if (
        anchor.dataset.viewTransition === 'shared' ||
        anchor.dataset.noInkTransition === 'true'
      ) {
        return;
      }

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
      }

      // Explicit Circular Origin Reveal links (Opening Page CTAs & header wax seal logo -> "/")
      if (anchor.dataset.viewTransition === 'circle') {
        event.preventDefault();
        const nextHref = `${destUrl.pathname}${destUrl.search}${destUrl.hash}`;

        const usedNativeTransition = navigateWithCircleTransition(router, nextHref, {
          x: originX,
          y: originY,
        });

        if (!usedNativeTransition) {
          triggerPulse(originX, originY);
        }
        return;
      }

      const isHeaderLink =
        anchor.dataset.viewTransition === 'minimal' ||
        Boolean(anchor.closest('.am-header'));

      if (isHeaderLink) {
        const destIndexAttr = anchor.dataset.navIndex;
        if (destIndexAttr === undefined) return;

        event.preventDefault();
        const destIndex = Number(destIndexAttr);
        const activeTab = document.querySelector<HTMLElement>(
          '.am-header [data-nav-index][data-active="true"]'
        );
        const currentIndex = activeTab ? Number(activeTab.dataset.navIndex) : -1;
        const direction: 1 | -1 = destIndex >= currentIndex ? 1 : -1;

        navigateWithSlideTransition(
          router,
          `${destUrl.pathname}${destUrl.search}${destUrl.hash}`,
          direction
        );
        return;
      }

      return;
    };

    document.addEventListener('click', handleDocumentClick, true);
    return () => {
      document.removeEventListener('click', handleDocumentClick, true);
      if (pulseTimerRef.current !== null) {
        window.clearTimeout(pulseTimerRef.current);
        pulseTimerRef.current = null;
      }
    };
  }, [router]);

  if (!pulse) return null;

  return (
    <div
      key={pulse.id}
      aria-hidden="true"
      className="am-click-origin-layer fixed inset-0 z-[10040] pointer-events-none overflow-hidden"
      style={
        {
          '--am-pulse-x': `${pulse.x}px`,
          '--am-pulse-y': `${pulse.y}px`,
        } as React.CSSProperties
      }
    >
      <span className="am-click-origin-ring" />
    </div>
  );
}
