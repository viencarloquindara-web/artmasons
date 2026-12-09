'use client';

type ViewTransitionObject = {
  finished: Promise<void>;
  ready: Promise<void>;
  updateCallbackDone: Promise<void>;
};

type DocumentWithViewTransition = Document & {
  startViewTransition?: (
    callback: () => Promise<void> | void
  ) => ViewTransitionObject;
};

let pendingResolve: (() => void) | null = null;
let pendingTimer: ReturnType<typeof setTimeout> | null = null;

function clearPendingTransition() {
  if (pendingTimer !== null) {
    clearTimeout(pendingTimer);
    pendingTimer = null;
  }
  if (pendingResolve !== null) {
    const resolve = pendingResolve;
    pendingResolve = null;
    resolve();
  }
}

/**
 * Signal that the Next.js App Router has committed the destination route to the DOM
 * so any in-flight `document.startViewTransition` callback can snapshot the new view.
 */
export function notifyRouteCommitted() {
  clearPendingTransition();
}

/**
 * Navigate using the native View Transitions API when supported so elements carrying
 * matching `view-transition-name` CSS properties morph cleanly between routes.
 */
export function navigateWithViewTransition(
  router: { push: (href: string) => void },
  href: string
) {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    router.push(href);
    return;
  }

  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;
  const doc = document as DocumentWithViewTransition;

  if (prefersReducedMotion || typeof doc.startViewTransition !== 'function') {
    router.push(href);
    return;
  }

  clearPendingTransition();

  doc.startViewTransition(
    () =>
      new Promise<void>((resolve) => {
        pendingResolve = resolve;
        // Failsafe ensures the transition never stalls if navigation hits the current route or aborts
        pendingTimer = setTimeout(clearPendingTransition, 1200);
        router.push(href);
      })
  );
}

