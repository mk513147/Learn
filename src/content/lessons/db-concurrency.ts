import type { Lesson, TopicId } from '../types';

/**
 * Lessons for: db.transactions, db.concurrency, db.isolation, db.race-conditions.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). Each
 * lesson only uses ideas from its own topic and its prerequisites; `npm test`
 * checks this, and runs every trace and code lab.
 */

/** Lessons keyed by topic id. */
export const dbConcurrencyLessons: Record<TopicId, Lesson> = {};
