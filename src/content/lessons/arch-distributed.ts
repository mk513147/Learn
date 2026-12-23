import type { Lesson, TopicId } from '../types';

/**
 * Lessons for: arch.fault-tolerance, arch.event-driven, arch.distributed, arch.consistency, arch.trade-offs.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). Each
 * lesson only uses ideas from its own topic and its prerequisites; `npm test`
 * checks this, and runs every trace and code lab.
 */

/** Lessons keyed by topic id. */
export const archDistributedLessons: Record<TopicId, Lesson> = {};
