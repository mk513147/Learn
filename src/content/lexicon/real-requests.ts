import type { Concept } from '../concepts';

/** Extra lexicon concepts taught by: real.duplicate-submissions, real.network-interruptions, real.slow-apis, real.retry-logic, real.invalid-tokens, real.permission-violations, real.stale-data. */
export const realRequestsConcepts: Concept[] = [
  { id: 'tenant', label: 'tenant', taughtIn: 'real.permission-violations', plain: 'One customer organisation in an app that many organisations share. Each tenant must only ever see its own data.', prose: [/\b(multi-)?tenants?\b/i, /\btenant scoping\b/i] },
];
