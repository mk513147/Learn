import type { Concept } from '../concepts';

/** Extra lexicon concepts taught by: tools.lint-format, tools.debugger, tools.devtools, tools.docs, tools.first-project. */
export const toolsWorkConcepts: Concept[] = [
  { id: 'eslint-prettier', label: 'ESLint and Prettier', taughtIn: 'tools.lint-format', plain: 'ESLint points at likely mistakes in code. Prettier tidies how the code looks.', prose: [/\b(ESLint|Prettier)\b/] },
  { id: 'conditional-breakpoint', label: 'conditional breakpoint', taughtIn: ['tools.debugger', 'devtools.smart-breakpoints'], plain: 'A breakpoint that only pauses when something you write is true.', prose: [/\bconditional breakpoints?\b/i] },
  { id: 'mdn', label: 'MDN', taughtIn: ['tools.docs', 'fe.compat'], plain: 'MDN Web Docs, a free site that explains JavaScript, HTML and CSS.', prose: [/\bMDN\b/] },
];
