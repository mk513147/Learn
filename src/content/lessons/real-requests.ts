import type { Lesson, TopicId } from '../types';

/**
 * Lessons for: real.duplicate-submissions, real.network-interruptions, real.slow-apis, real.retry-logic, real.invalid-tokens, real.permission-violations, real.stale-data.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). Each
 * lesson only uses ideas from its own topic and its prerequisites; `npm test`
 * checks this, and runs every trace and code lab.
 */

/** Lessons keyed by topic id. */
export const realRequestsLessons: Record<TopicId, Lesson> = {};
