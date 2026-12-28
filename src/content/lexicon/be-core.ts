import type { Concept } from '../concepts';

/** Extra lexicon concepts taught by: be.node-architecture, be.express, be.routing, be.middleware, be.controllers-services, be.rest-design. */
export const beCoreConcepts: Concept[] = [
  { id: 'event-loop-phases', label: 'setImmediate and the event loop phases', taughtIn: 'be.node-architecture', plain: 'Node\'s event loop goes round in phases: timers, then waiting for I/O (poll), then setImmediate callbacks (check).', code: [/\bsetImmediate\b/, /\bprocess\.nextTick\b/], prose: [/\bsetImmediate\b/, /\bnextTick\b/, /\bpoll phase\b/i, /\bcheck phase\b/i] },
  { id: 'worker-threads', label: 'worker threads', taughtIn: 'be.node-architecture', plain: 'Extra threads that run separate JavaScript in Node, so heavy calculations do not hold up the main thread.', code: [/\bworker_threads\b/], prose: [/\bworker threads?\b/i, /\bworker_threads\b/] },
  { id: 'express-req', label: 'req.body, req.query and express.json()', taughtIn: 'be.express', plain: 'In Express, req.query holds the values after ? in the address, and req.body holds data the client sent, once express.json() has read it.', code: [/\breq\.(body|query)\b/, /\bexpress\.(json|static|urlencoded)\(/], prose: [/\breq\.(body|query)\b/, /\bexpress\.(json|static|urlencoded)\b/] },
  { id: 'dependency-injection', label: 'dependency injection', taughtIn: ['be.controllers-services', 'spring.beans'], plain: 'Handing a part the objects it needs (such as a repository) from outside, instead of letting it create them itself.', prose: [/\bdependency injection\b/i, /\binject(ed|ing|s)? (the |a )?(repo|repository|service)\b/i] },
  { id: 'problem-details', label: 'problem details (RFC 9457)', taughtIn: ['be.rest-design', 'spring.errors'], prose: [/\bRFC 9457\b/, /\bproblem details\b/i, /\bapplication\/problem\+json\b/] },
];
