import type { Concept } from '../concepts';

/** Extra lexicon concepts taught by: react.routing, react.forms, react.api-integration, react.server-vs-local-state, react.error-boundaries. */
export const reactAppsConcepts: Concept[] = [
  { id: 'history-api', label: 'the History API', taughtIn: 'react.routing', plain: 'The browser\'s tools for changing the address without loading a page, such as history.pushState.', code: [/\bhistory\.(pushState|replaceState)\b/], prose: [/\b(pushState|replaceState|popstate)\b/, /\bHistory API\b/] },
  { id: 'derived-state', label: 'derived state', taughtIn: 'react.server-vs-local-state', plain: 'A value worked out from other state, such as a filtered list. Calculate it during render instead of storing it.', prose: [/\bderived state\b/i] },
];
