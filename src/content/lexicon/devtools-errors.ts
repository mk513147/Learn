import type { Concept } from '../concepts';

/** Extra lexicon concepts taught by: devtools.console, devtools.error-messages, devtools.common-errors, devtools.page-errors, devtools.stack-traces, devtools.async-errors, devtools.console-tools. */
export const devtoolsErrorsConcepts: Concept[] = [
  { id: 'in-promise', label: 'Uncaught (in promise)', taughtIn: 'devtools.async-errors', plain: 'A promise failed, and no catch was there to handle it.', prose: [/\bUncaught \(in promise\)/] },
  { id: 'console-methods', label: 'console.table and friends', taughtIn: 'devtools.console-tools', plain: 'Ways to print more than one line at a time, to count, to measure, or to speak up only when something is wrong.', code: [/\bconsole\.(table|group|groupCollapsed|groupEnd|count|time|timeEnd|assert)\b/] },
  { id: 'live-expression', label: 'live expression', taughtIn: 'devtools.console-tools', plain: 'A line of code at the top of the Console whose answer is worked out again and again.', prose: [/\blive expressions?\b/i] },
  { id: 'console-utilities', label: '$0 and $$', taughtIn: ['devtools.page-errors', 'devtools.console-tools', 'devtools.elements'], plain: 'Short names that only the Console knows: $0 is the selected element, $$ finds many.', prose: [/\$0(?![\d.,])/] },
];
