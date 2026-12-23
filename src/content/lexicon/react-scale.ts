import type { Concept } from '../concepts';

/** Extra lexicon concepts taught by: react.state-management, react.react-query, react.lazy-loading, react.performance, react.architecture. */
export const reactScaleConcepts: Concept[] = [
  // Narrow on purpose: "virtualisation" alone also means virtual machines (ops.hosting).
  { id: 'list-virtualisation', label: 'list virtualisation', taughtIn: 'react.performance', plain: 'Drawing only the rows of a long list that are on screen, and swapping rows in and out as you scroll.', prose: [/\b(list|row|table) virtuali[sz]ation\b/i, /\bvirtuali[sz](e|es|ed|ing)\s+(long\s+)?(lists?|rows|tables?)\b/i, /\breact-window\b/, /\bTanStack Virtual\b/] },
  { id: 'react-compiler', label: 'React Compiler', taughtIn: 'react.performance', plain: 'An optional tool from the React team. It runs when the app is built and adds memo-style skipping to components automatically.', prose: [/\bReact Compiler\b/] },
];
