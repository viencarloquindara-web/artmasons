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
let viewTransitionActive = false;
let viewTransitionCooldownUntil = 0;
let activeTransitionToken = 0;

export function isViewTransitionActive(): boolean {
  return viewTransitionActive || Date.now() < viewTransitionCooldownUntil;
}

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
 * Navigate using the native View Transitions API with a shared-element morph
 * (used for Case Study cards -> Case Study detail pages).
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

  const token = ++activeTransitionToken;
  viewTransitionActive = true;
  viewTransitionCooldownUntil = Date.now() + 950;
  document.documentElement.dataset.amTransition = 'shared';

  const transition = doc.startViewTransition(
    () =>
      new Promise<void>((resolve) => {
        pendingResolve = resolve;
        pendingTimer = setTimeout(clearPendingTransition, 1500);
        router.push(href);
      })
  );

  transition.ready
    .then(() => {
      if (token !== activeTransitionToken) return;
      document.documentElement.animate(
        { opacity: [1, 0] },
        {
          duration: 420,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'both',
          pseudoElement: '::view-transition-old(root)',
        }
      );
      document.documentElement.animate(
        { opacity: [0, 1] },
        {
          duration: 420,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'both',
          pseudoElement: '::view-transition-new(root)',
        }
      );
    })
    .catch(() => undefined);

  transition.finished
    .catch(() => undefined)
    .finally(() => {
      if (token !== activeTransitionToken) return;
      delete document.documentElement.dataset.amTransition;
      viewTransitionActive = false;
      viewTransitionCooldownUntil = Date.now() + 80;
    });
}

/**
 * Navigate using a GPU-composited Circular Origin Reveal (`clip-path: circle(...)`)
 * expanding directly out of the user's click/tap coordinates to unveil the next page.
 */
export function navigateWithCircleTransition(
  router: { push: (href: string) => void; prefetch?: (href: string) => void },
  href: string,
  origin: { x: number; y: number }
): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    router.push(href);
    return false;
  }

  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;
  const doc = document as DocumentWithViewTransition;

  if (prefersReducedMotion || typeof doc.startViewTransition !== 'function') {
    router.push(href);
    return false;
  }

  clearPendingTransition();
  router.prefetch?.(href);

  const token = ++activeTransitionToken;
  viewTransitionActive = true;
  viewTransitionCooldownUntil = Date.now() + 950;
  document.documentElement.dataset.amTransition = 'circle';

  const { x, y } = origin;
  const endRadius =
    Math.ceil(
      Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      )
    ) + 6;

  const transition = doc.startViewTransition(
    () =>
      new Promise<void>((resolve) => {
        pendingResolve = resolve;
        pendingTimer = setTimeout(clearPendingTransition, 1500);
        router.push(href);
      })
  );

  transition.ready
    .then(() => {
      if (token !== activeTransitionToken) return;

      // Expand the incoming page cleanly from the exact click/press origin
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${endRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 580,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'both',
          pseudoElement: '::view-transition-new(root)',
        }
      );

      // Gently settle the outgoing page behind the reveal for subtle depth
      document.documentElement.animate(
        {
          transform: ['scale(1)', 'scale(0.985)'],
          opacity: [1, 0.84],
        },
        {
          duration: 580,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'both',
          pseudoElement: '::view-transition-old(root)',
        }
      );
    })
    .catch(() => undefined);

  transition.finished
    .catch(() => undefined)
    .finally(() => {
      if (token !== activeTransitionToken) return;
      delete document.documentElement.dataset.amTransition;
      viewTransitionActive = false;
      viewTransitionCooldownUntil = Date.now() + 80;
    });

  return true;
}

/**
 * Directional editorial side-slide for header tab navigation.
 * The incoming page glides in from the side of travel while the outgoing page
 * drifts back with parallax and dims; the header stays anchored in place.
 */
export function navigateWithSlideTransition(
  router: { push: (href: string) => void; prefetch?: (href: string) => void },
  href: string,
  direction: 1 | -1
): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    router.push(href);
    return false;
  }

  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;
  const doc = document as DocumentWithViewTransition;

  if (prefersReducedMotion || typeof doc.startViewTransition !== 'function') {
    router.push(href);
    return false;
  }

  clearPendingTransition();
  router.prefetch?.(href);

  const root = document.documentElement;
  const token = ++activeTransitionToken;
  viewTransitionActive = true;
  viewTransitionCooldownUntil = Date.now() + 900;
  root.dataset.amTransition = 'slide';
  root.dataset.amSlideDir = direction === 1 ? 'next' : 'prev';

  const transition = doc.startViewTransition(
    () =>
      new Promise<void>((resolve) => {
        pendingResolve = resolve;
        pendingTimer = setTimeout(clearPendingTransition, 1500);
        router.push(href);
      })
  );

  transition.ready
    .then(() => {
      if (token !== activeTransitionToken) return;

      const duration = 560;
      const easing = 'cubic-bezier(0.76, 0, 0.24, 1)';
      const edgeShadow =
        direction === 1
          ? '-20px 0 44px rgba(20, 12, 8, 0.22)'
          : '20px 0 44px rgba(20, 12, 8, 0.22)';

      // Outgoing page drifts back in parallax and dims
      root.animate(
        {
          transform: ['translate3d(0, 0, 0)', `translate3d(${-direction * 28}%, 0, 0)`],
          filter: ['brightness(1)', 'brightness(0.72)'],
        },
        { duration, easing, fill: 'both', pseudoElement: '::view-transition-old(root)' }
      );

      // Incoming page glides in from the side of travel with a soft leading edge shadow
      root.animate(
        {
          transform: [`translate3d(${direction * 100}%, 0, 0)`, 'translate3d(0, 0, 0)'],
          boxShadow: [edgeShadow, edgeShadow],
        },
        { duration, easing, fill: 'both', pseudoElement: '::view-transition-new(root)' }
      );
    })
    .catch(() => undefined);

  transition.finished
    .catch(() => undefined)
    .finally(() => {
      if (token !== activeTransitionToken) return;
      delete root.dataset.amTransition;
      delete root.dataset.amSlideDir;
      viewTransitionActive = false;
      viewTransitionCooldownUntil = Date.now() + 80;
    });

  return true;
}
