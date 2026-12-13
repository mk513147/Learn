import { useSyncExternalStore } from 'react';

/**
 * Hash-based routing. Works from file://, a Tauri webview and `vite preview`
 * alike, needs no server rewrites, and survives reloads.
 */
export type Route =
  | { name: 'map'; topicId?: string }
  | { name: 'lesson'; topicId: string }
  | { name: 'activity'; topicId: string; activityId: string }
  | { name: 'profile' }
  | { name: 'settings' }
  | { name: 'not-found'; path: string };

export function parseRoute(hash: string): Route {
  const path = decodeURIComponent(hash.replace(/^#/, '')) || '/map';
  const parts = path.split('/').filter(Boolean);
  const [head, a, b, c] = parts;
  if (head === 'map' && parts.length <= 2) return { name: 'map', topicId: a };
  if (head === 'topic' && a && parts.length === 2) return { name: 'lesson', topicId: a };
  if (head === 'topic' && a && b === 'activity' && c && parts.length === 4) return { name: 'activity', topicId: a, activityId: c };
  if (head === 'profile' && parts.length === 1) return { name: 'profile' };
  if (head === 'settings' && parts.length === 1) return { name: 'settings' };
  return { name: 'not-found', path };
}

export function href(route: Route): string {
  switch (route.name) {
    case 'map':
      return route.topicId ? `#/map/${encodeURIComponent(route.topicId)}` : '#/map';
    case 'lesson':
      return `#/topic/${encodeURIComponent(route.topicId)}`;
    case 'activity':
      return `#/topic/${encodeURIComponent(route.topicId)}/activity/${encodeURIComponent(route.activityId)}`;
    case 'profile':
      return '#/profile';
    case 'settings':
      return '#/settings';
    case 'not-found':
      return '#/map';
  }
}

export function navigate(route: Route, opts: { replace?: boolean } = {}): void {
  const target = href(route);
  if (opts.replace) history.replaceState(null, '', target);
  else if (location.hash !== target) location.hash = target;
  window.dispatchEvent(new HashChangeEvent('hashchange'));
}

const subscribe = (cb: () => void) => {
  window.addEventListener('hashchange', cb);
  return () => window.removeEventListener('hashchange', cb);
};

export function useHash(): string {
  return useSyncExternalStore(subscribe, () => location.hash);
}
