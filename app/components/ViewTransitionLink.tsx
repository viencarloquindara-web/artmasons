'use client';

import React from 'react';
import Link, { type LinkProps } from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { navigateWithViewTransition } from '../lib/viewTransition';

interface ViewTransitionLinkProps
  extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>,
    LinkProps {
  href: string;
  children: React.ReactNode;
}

/**
 * Drop-in wrapper around Next.js `Link` that triggers a shared-element
 * View Transition on primary navigation when supported by the browser.
 */
export default function ViewTransitionLink({
  href,
  onClick,
  onMouseEnter,
  onFocus,
  children,
  ...rest
}: ViewTransitionLinkProps) {
  const router = useRouter();
  const pathname = usePathname();

  const handlePrefetch = () => {
    router.prefetch(href);
  };

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      rest.target === '_blank' ||
      pathname === href
    ) {
      return;
    }

    e.preventDefault();
    navigateWithViewTransition(router, href);
  };

  return (
    <Link
      href={href}
      data-view-transition="shared"
      onMouseEnter={(e) => {
        handlePrefetch();
        onMouseEnter?.(e);
      }}
      onFocus={(e) => {
        handlePrefetch();
        onFocus?.(e);
      }}
      onClick={handleClick}
      {...rest}
    >
      {children}
    </Link>
  );
}

