import type { Concept } from '../concepts';

/** Extra lexicon concepts taught by: ui.user-flows, ui.wireframes, ui.screen-states, ui.form-design, ui.usability-testing, ui.design-systems. */
export const uiPlanConcepts: Concept[] = [
  { id: 'user-flow', label: 'user flow', taughtIn: 'ui.user-flows', plain: 'A drawing of every step a person takes to finish one task.', prose: [/\buser flows?\b/i, /\bdecision points?\b/i] },
  { id: 'wireframe', label: 'wireframe', taughtIn: 'ui.wireframes', plain: 'A simple drawing of one screen, made of boxes and lines.', prose: [/\bwireframes?\b/i, /\b(low|high)[- ]fidelity\b/i] },
  { id: 'screen-states', label: 'screen states', taughtIn: 'ui.screen-states', plain: 'The ways one screen can look: loading, empty, error, partial and ideal.', prose: [/\bscreen states?\b/i, /\b(empty|ideal) states?\b/i] },
  { id: 'inline-error', label: 'inline error', taughtIn: 'ui.form-design', plain: 'An error message placed right beside the field it is about.', prose: [/\binline errors?\b/i] },
  { id: 'usability-test', label: 'usability test', taughtIn: 'ui.usability-testing', plain: 'Watching real people try a design, to find what stops them.', prose: [/\busability test\w*/i] },
  { id: 'design-system', label: 'design system', taughtIn: 'ui.design-systems', plain: 'A shared set of colours, sizes, parts and rules, used on every screen.', prose: [/\bdesign tokens?\b/i] },
  { id: 'custom-properties', label: 'CSS custom properties', taughtIn: 'ui.design-systems', plain: 'Named values in CSS, such as --brand, that many rules can use.', code: [/\bvar\(--/], prose: [/\bcustom propert(y|ies)\b/i, /\bvar\(--/] },
];
