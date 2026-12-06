import { createContext, useContext } from 'react';

export type RouteTheme = 'main' | 'cloud' | 'swapna';

export function getThemeForPath(pathname: string): RouteTheme {
  if (pathname.startsWith('/cloud-link')) return 'cloud';
  if (pathname.startsWith('/swapna-sari-kuthi')) return 'swapna';
  return 'main';
}

export interface TransitionContextValue {
  navigateWithTransition: (to: string) => void;
  isTransitioning: boolean;
}

export const TransitionContext = createContext<TransitionContextValue>({
  navigateWithTransition: () => {},
  isTransitioning: false,
});

export function usePageTransition() {
  return useContext(TransitionContext);
}

const PRELOADER_SESSION_KEY = 'sv_preloader_seen';

export function hasSeenPreloader(): boolean {
  try {
    return window.sessionStorage.getItem(PRELOADER_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export function markPreloaderSeen(): void {
  try {
    window.sessionStorage.setItem(PRELOADER_SESSION_KEY, '1');
  } catch {
    // Ignore storage restriction
  }
}
