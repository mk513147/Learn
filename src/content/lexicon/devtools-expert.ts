import type { Concept } from '../concepts';

/** Extra lexicon concepts taught by: devtools.performance, devtools.memory, devtools.lighthouse, devtools.other-browsers, devtools.broken-page. */
export const devtoolsExpertConcepts: Concept[] = [
  { id: 'long-task', label: 'long task', taughtIn: ['devtools.performance', 'js.event-loop'], plain: 'A piece of work that takes more than 50 milliseconds without a break. The page cannot answer during that time.', prose: [/\blong tasks?\b/i] },
  { id: 'self-time', label: 'self time', taughtIn: 'devtools.performance', plain: 'The time a function needed for its own lines, without the functions it called.', prose: [/\bself time\b/i] },
  { id: 'heap-snapshot', label: 'heap snapshot', taughtIn: 'devtools.memory', plain: 'A list of everything that a page holds in memory at one moment.', prose: [/\bheap snapshots?\b/i] },
  { id: 'detached-element', label: 'detached element', taughtIn: 'devtools.memory', plain: 'An element that is no longer on the page, but is still kept in memory.', prose: [/\bdetached elements?\b/i] },
  // The name of the panel is on the screen from the first DevTools lesson on, so it has no pattern.
  { id: 'lighthouse', label: 'Lighthouse', taughtIn: 'devtools.lighthouse', plain: 'A part of Chrome that tests a page by itself and writes a report with scores from 0 to 100.' },
  { id: 'web-inspector', label: 'Web Inspector', taughtIn: 'devtools.other-browsers', plain: 'The name of the developer tools in Safari.', prose: [/\bWeb Inspector\b/] },
  { id: 'usb-debugging', label: 'USB debugging', taughtIn: 'devtools.other-browsers', plain: 'A setting of an Android phone. It allows a computer at the cable to look into the apps of the phone.', prose: [/\bUSB debugging\b/i] },
];
