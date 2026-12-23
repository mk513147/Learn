import type { Concept } from '../concepts';

/** Extra lexicon concepts taught by: react.components, react.props, react.state, react.rendering, react.reconciliation. */
export const reactBasicsConcepts: Concept[] = [
  { id: 'updater-function', label: 'updater function', taughtIn: 'react.state', plain: 'A function you pass to a set function, such as (c) => c + 1. React calls it with the latest value to work out the next one.', prose: [/\bupdater functions?\b/i] },
  { id: 'object-is', label: 'Object.is', taughtIn: 'react.state', plain: 'Compares two values. For arrays and objects, it is true only when both are the very same object, not two that look alike.', code: [/\bObject\.is\b/], prose: [/\bObject\.is\b/] },
];
