import type { Concept } from '../concepts';

/** Extra lexicon concepts taught by: devtools.open, devtools.elements, devtools.styles, devtools.layout, devtools.device-mode, devtools.accessibility. */
export const devtoolsLookConcepts: Concept[] = [
  { id: 'command-menu', label: 'Command Menu', taughtIn: 'devtools.open', plain: 'The search box of DevTools itself, opened with Ctrl+Shift+P. Type what you want, and it finds the tool.', prose: [/\bCommand Menu\b/] },
  { id: 'page-source', label: 'page source', taughtIn: 'devtools.elements', plain: 'The HTML exactly as it was written in the file. Ctrl+U shows it.', prose: [/\bpage source\b/i] },
  { id: 'computed-tab', label: 'Computed tab', taughtIn: 'devtools.styles', plain: 'The tab beside Styles that shows one final value for each CSS property of the selected element.', prose: [/\bComputed tab\b/] },
  { id: 'layout-overlay', label: 'flex and grid overlays', taughtIn: 'devtools.layout', plain: 'Lines and colours that DevTools draws on top of the page, to show how a flex row or a grid is built.', prose: [/\b(grid|flex) overlays?\b/i] },
  { id: 'device-toolbar', label: 'device toolbar', taughtIn: 'devtools.device-mode', plain: 'The bar that shows a page at the size of a phone or a tablet. Ctrl+Shift+M switches it on.', prose: [/\bdevice toolbar\b/i, /\bdevice mode\b/i] },
  { id: 'accessibility-tree', label: 'accessibility tree', taughtIn: 'devtools.accessibility', plain: 'The page as a screen reader gets it: only the parts that matter, each with its role and its name.', prose: [/\baccessibility tree\b/i] },
];
