import type { Concept } from '../concepts';

/** Extra lexicon concepts taught by: be.file-uploads, be.background-jobs, be.scheduled-jobs, be.rate-limiting, be.logging, be.api-docs. */
export const beOpsConcepts: Concept[] = [
  { id: 'bullmq', label: 'BullMQ', taughtIn: 'be.background-jobs', plain: 'A popular job queue library for Node.js. It keeps its jobs in Redis.', prose: [/\bBullMQ\b/] },
  { id: 'pino', label: 'pino', taughtIn: 'be.logging', plain: 'A fast logging library for Node.js that writes one JSON object per line.', prose: [/\bpino\b/i] },
  { id: 'redoc', label: 'Redoc', taughtIn: 'be.api-docs', plain: 'A tool that turns an OpenAPI file into a tidy documentation page.', prose: [/\bRedoc\b/] },
];
