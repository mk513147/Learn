import type { Lesson, TopicId } from '../types';

/**
 * Lessons for: arch.caching, arch.queues, arch.scaling, arch.load-balancing, arch.db-scaling, arch.high-availability.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). Each
 * lesson only uses ideas from its own topic and its prerequisites; `npm test`
 * checks this, and runs every trace and code lab.
 */

/** Lessons keyed by topic id. */
export const archScaleLessons: Record<TopicId, Lesson> = {};
