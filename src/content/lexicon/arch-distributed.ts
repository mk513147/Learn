import type { Concept } from '../concepts';

/** Extra lexicon concepts taught by: arch.fault-tolerance, arch.event-driven, arch.distributed, arch.consistency, arch.trade-offs. */
export const archDistributedConcepts: Concept[] = [
  { id: 'retry-storm', label: 'retry storms and load shedding', taughtIn: ['arch.fault-tolerance', 'real.retry-logic'], plain: 'A retry storm is a flood of repeated tries that keeps a struggling service down. Load shedding turns some requests away on purpose, so the rest can be served.', prose: [/\bretry storms?\b/i, /\bretry budgets?\b/i, /\bload shedding\b/i] },
  { id: 'event-carried', label: 'event-carried state transfer', taughtIn: 'arch.event-driven', prose: [/\bevent-carried\b/i] },
  { id: 'lamport-clock', label: 'Lamport clock', taughtIn: 'arch.distributed', plain: 'A counter, not a real clock, that each machine keeps and sends with its messages. It puts events in an order that never breaks cause and effect.', prose: [/\bLamport\b/, /\blogical clocks?\b/i] },
  { id: 'consensus', label: 'consensus and leader election', taughtIn: 'arch.distributed', plain: 'Consensus is a group of machines agreeing on one answer, such as which of them is the leader, even when some of them fail.', prose: [/\bRaft\b/, /\bPaxos\b/, /\bleader election\b/i, /\bconsensus (algorithms?|protocols?)\b/i] },
  { id: 'linearizable', label: 'linearizability and PACELC', taughtIn: 'arch.consistency', prose: [/\blineari[sz]ab\w*/i, /\bPACELC\b/] },
  { id: 'compensation', label: 'compensating actions', taughtIn: ['arch.consistency', 'real.partial-transactions'], plain: 'A step that undoes the effect of an earlier step that already happened, such as a refund for a charge.', prose: [/\bcompensat(e|es|ed|ing|ions?)\b/i] },
  { id: 'adr', label: 'Architecture Decision Record', taughtIn: 'arch.trade-offs', plain: 'A short document that records one design decision: the situation, the choice, the options turned down and the expected results.', prose: [/\bADRs?\b/, /\barchitecture decision records?\b/i, /\b(one|two)-way doors?\b/i] },
];
