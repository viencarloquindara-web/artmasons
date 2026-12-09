'use client';

import { useLayoutEffect } from 'react';
import { usePathname } from 'next/navigation';
import { notifyRouteCommitted } from '../lib/viewTransition';

/**
 * Resolves any active `startViewTransition` route navigation as soon as the
 * destination pathname commits to the DOM.
 */
export default function ViewTransitionSync() {
  const pathname = usePathname();

  useLayoutEffect(() => {
    notifyRouteCommitted();
  }, [pathname]);

  return null;
}

