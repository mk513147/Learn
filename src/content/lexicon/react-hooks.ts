import type { Concept } from '../concepts';

/** Extra lexicon concepts taught by: react.hooks, react.effects, react.refs, react.context, react.composition. */
export const reactHooksConcepts: Concept[] = [
  { id: 'forward-ref', label: 'forwardRef', taughtIn: 'react.refs', plain: 'An older React function that lets a component pass a ref on to an element inside it. Since React 19 a ref can simply be passed as a prop.', code: [/\bforwardRef\b/], prose: [/\bforwardRef\b/] },
];
