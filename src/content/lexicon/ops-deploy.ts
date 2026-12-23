import type { Concept } from '../concepts';

/** Extra lexicon concepts taught by: ops.ci-cd, ops.deploy-strategies, ops.migrations-deploy, ops.rollbacks, ops.monitoring. */
export const opsDeployConcepts: Concept[] = [
  { id: 'safe-ddl', label: 'lock_timeout, CONCURRENTLY and NOT VALID', taughtIn: 'ops.migrations-deploy', plain: 'Ways to change a big PostgreSQL table without making everyone wait: give up after a short lock wait, build indexes concurrently, and check old rows later.', prose: [/\block_timeout\b/, /\bCREATE INDEX CONCURRENTLY\b/i, /\bNOT VALID\b/, /\bVALIDATE CONSTRAINT\b/] },
  { id: 'roll-forward', label: 'roll forward', taughtIn: 'ops.rollbacks', plain: 'Fixing a bad release by quickly shipping a new version with the fix, instead of going back.', prose: [/\broll(s|ed|ing)? forward\b/i] },
  { id: 'liveness-readiness', label: 'liveness and readiness checks', taughtIn: 'ops.monitoring', plain: 'Liveness asks "is the app running?" and a failure means a restart. Readiness asks "can it serve now?" and a failure means no traffic for a while.', prose: [/\bliveness\b/i, /\breadiness (checks?|probes?)\b/i] },
];
