'use client';

export const INTRO_STORAGE_KEY = 'artmasons_intro_seen';
export const INTRO_EVENT = 'artmasons:intro-dismissed';

export function hasSeenIntro(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    if (window.localStorage.getItem(INTRO_STORAGE_KEY) === '1') return true;
  } catch {
    // Ignore storage access errors in private browsing
  }
  return document.cookie.split(';').some((part) => part.trim().startsWith(`${INTRO_STORAGE_KEY}=1`));
}

export function markIntroSeen(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(INTRO_STORAGE_KEY, '1');
  } catch {
    // Ignore storage access errors
  }
  document.cookie = `${INTRO_STORAGE_KEY}=1; path=/; max-age=31536000; SameSite=Lax`;
  delete document.documentElement.dataset.amIntro;
  window.dispatchEvent(new CustomEvent(INTRO_EVENT));
}

