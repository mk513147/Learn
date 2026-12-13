import { useSyncExternalStore } from 'react';
import { useAppState } from '../app/store';

const query = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

function useSystemReducedMotion(): boolean {
  return useSyncExternalStore(
    (cb) => {
      query?.addEventListener('change', cb);
      return () => query?.removeEventListener('change', cb);
    },
    () => query?.matches ?? false,
  );
}

/** Combines the OS setting with the in-app override. */
export function usePrefersReducedMotion(): boolean {
  const system = useSystemReducedMotion();
  const pref = useAppState((s) => s.settings.motion);
  return pref === 'reduced' || (pref === 'system' && system);
}
