'use client';

const PRELOADER_EXIT_EVENT = 'am-preloader-exit';

let preloaderDone = false;

export function isPreloaderDone(): boolean {
  return preloaderDone;
}

export function markPreloaderExiting(): void {
  preloaderDone = true;
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(PRELOADER_EXIT_EVENT));
  }
}

export function subscribePreloaderExit(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => undefined;
  const handler = () => callback();
  window.addEventListener(PRELOADER_EXIT_EVENT, handler, { once: true });
  return () => window.removeEventListener(PRELOADER_EXIT_EVENT, handler);
}

