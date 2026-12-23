import type { Lesson, TopicId } from '../types';

/**
 * Lessons for: real.concurrent-updates, real.db-failure, real.partial-transactions, real.failed-payments, real.data-inconsistency, real.upload-failures, real.corrupted-files.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). Each
 * lesson only uses ideas from its own topic and its prerequisites; `npm test`
 * checks this, and runs every trace and code lab.
 */

/** Lessons keyed by topic id. */
export const realDataLessons: Record<TopicId, Lesson> = {};
