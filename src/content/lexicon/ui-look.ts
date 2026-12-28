import type { Concept } from '../concepts';

/** Extra lexicon concepts taught by: ui.good-design, ui.users, ui.hierarchy, ui.spacing, ui.typography, ui.colour. */
export const uiLookConcepts: Concept[] = [
  { id: 'user-experience', label: 'user interface and user experience', taughtIn: 'ui.good-design', plain: 'The user interface (UI) is what a person sees and uses. The user experience (UX) is how the whole visit goes for them.', prose: [/\bU[IX]\b/, /\buser (interfaces?|experiences?)\b/i] },
  { id: 'persona', label: 'persona', taughtIn: 'ui.users', plain: 'A short description of one typical user, built from what real people told you.', prose: [/\bpersonas?\b/i] },
  { id: 'visual-hierarchy', label: 'visual hierarchy', taughtIn: 'ui.hierarchy', plain: 'Making the most important thing on a screen stand out most, then the next most important, and so on.', prose: [/\bvisual hierarch(y|ies)\b/i] },
  { id: 'spacing-scale', label: 'spacing scale', taughtIn: 'ui.spacing', plain: 'A short list of sizes, such as 4, 8, 16, 24 and 32 pixels, used for every space on a site.', prose: [/\bspacing scales?\b/i] },
  { id: 'line-height', label: 'line height and line length', taughtIn: 'ui.typography', plain: 'Line height is the distance from one line of text to the next. Line length is how many characters fit across a line.', prose: [/\bline (heights?|lengths?)\b/i] },
  { id: 'contrast-ratio', label: 'contrast ratio', taughtIn: 'ui.colour', plain: 'A number from 1 to 21 that says how far apart in brightness two colours are. Normal text needs at least 4.5.', prose: [/\bcontrast ratios?\b/i] },
];
