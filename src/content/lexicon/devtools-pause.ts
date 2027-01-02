import type { Concept } from '../concepts';

/** Extra lexicon concepts taught by: devtools.breakpoints, devtools.stepping, devtools.watch, devtools.smart-breakpoints, devtools.source-maps, devtools.keep-changes. */
export const devtoolsPauseConcepts: Concept[] = [
  { id: 'stepping', label: 'step over, step into, step out', taughtIn: ['devtools.stepping', 'tools.debugger', 'tools.devtools'], plain: 'Ways to move through paused code. Over runs the line, into goes inside its function, out finishes the function.', prose: [/\bstep(ping)? into\b/i, /\bstep over\b(?! (a|the|some|many|old|all|every) )/i] },
  { id: 'watch-expression', label: 'watch expression', taughtIn: 'devtools.watch', plain: 'A small piece of code that you write into DevTools. Its answer is worked out again at every pause.', prose: [/\bwatch expressions?\b/i] },
  { id: 'logpoint', label: 'logpoint', taughtIn: 'devtools.smart-breakpoints', plain: 'A mark on a line that prints a message in the Console each time, and does not pause.', prose: [/\blogpoints?\b/i] },
  { id: 'source-map', label: 'source map', taughtIn: ['devtools.source-maps', 'qa.error-reporting', 'ops.build-systems'], plain: 'A file that says, for each place in squeezed code, where it was in your own file.', prose: [/\bsource maps?\b/i] },
  { id: 'devtools-override', label: 'local override', taughtIn: 'devtools.keep-changes', plain: 'Your own copy of a file of a site. Your browser uses it instead of the one from the site.', prose: [/\blocal overrides?\b/i] },
];
