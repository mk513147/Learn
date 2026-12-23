import type { Concept } from '../concepts';

/** Extra lexicon concepts taught by: db.transactions, db.concurrency, db.isolation, db.race-conditions. */
export const dbConcurrencyConcepts: Concept[] = [
  { id: 'mvcc', label: 'MVCC', taughtIn: 'db.concurrency', plain: 'Multi-version concurrency control: the database keeps the old version of a changed row, so readers never wait for writers.', prose: [/\bMVCC\b/, /\bmulti-?version concurrency\b/i] },
  // "snapshot" is an everyday word (Git, React), so it has no pattern; the entry only gives later lessons a definition to link to.
  { id: 'snapshot', label: 'snapshot', taughtIn: 'db.concurrency', plain: 'The picture of committed data that a query reads. Changes that other transactions have not committed yet are not in it.' },
  { id: 'serialization-failure', label: 'serialization failure', taughtIn: 'db.isolation', plain: 'The error (code 40001) a database gives when it stops a transaction to keep its isolation level\'s rules. The app should run the transaction again.', prose: [/\bserializ\w* (failures?|errors?)\b/i, /\bcould not serialize\b/i, /\bwrite skew\b/i, /\b40001\b/] },
  { id: 'pessimistic-locking', label: 'pessimistic locking', taughtIn: 'db.race-conditions', plain: 'Locking a row before you change it, with SELECT … FOR UPDATE, so nobody else can change it while you decide.', prose: [/\bpessimistic lock\w*/i] },
];
