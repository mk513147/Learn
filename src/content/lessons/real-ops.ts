import type { Lesson, TopicId } from '../types';

/**
 * Lessons for: real.memory-leaks, real.bottlenecks, real.deploy-failures, real.bad-migrations, real.restore-backup, real.data-recovery.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). Each
 * lesson only uses ideas from its own topic and its prerequisites; `npm test`
 * checks this, and runs every trace and code lab.
 */

/** Lessons keyed by topic id. */
export const realOpsLessons: Record<TopicId, Lesson> = {};
