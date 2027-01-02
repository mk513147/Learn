import type { Concept } from '../concepts';

/** Extra lexicon concepts taught by: sec.idor, sec.access-control, sec.permissions, sec.audit-logs, sec.data-retention. */
export const secAccessConcepts: Concept[] = [
  { id: 'mass-assignment', label: 'mass assignment', taughtIn: 'sec.access-control', plain: 'Copying every field a request sends onto a stored object, so the sender can set fields such as role that they must never touch.', prose: [/\bmass[- ]assignment\b/i] },
  { id: 'privilege-escalation', label: 'privilege escalation and forced browsing', taughtIn: 'sec.access-control', plain: 'Privilege escalation is getting more power than you were given. Forced browsing is typing an unlinked address, hoping it is unprotected.', prose: [/\bprivilege escalation\b/i, /\bforced browsing\b/i] },
  { id: 'rebac', label: 'ReBAC', taughtIn: 'sec.permissions', plain: 'Relationship-based access control: access comes from how a person is linked to a thing, such as "editor of this document".', prose: [/\bReBAC\b/, /\brelationship-based access\b/i] },
  { id: 'hash-chain', label: 'hash chain', taughtIn: 'sec.audit-logs', plain: 'A list where each entry stores the hash of the entry before it, so changing an entry breaks the link to the next one.', prose: [/\bhash[- ]chain\w*/i] },
  { id: 'legal-hold', label: 'legal holds, erasure and data inventories', taughtIn: 'sec.data-retention', plain: 'A legal hold pauses deletion of certain records. The right to erasure lets people ask for their data to be deleted. A data inventory lists what you keep, where and why.', prose: [/\blegal holds?\b/i, /\bright to (erasure|be forgotten)\b/i, /\bstorage limitation\b/i, /\bdata inventor(y|ies)\b/i] },
];
