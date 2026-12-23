import type { Lesson, TopicId } from '../types';

/**
 * Lessons for: sec.idor, sec.access-control, sec.permissions, sec.audit-logs, sec.data-retention.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). Each
 * lesson only uses ideas from its own topic and its prerequisites; `npm test`
 * checks this, and runs every trace and code lab.
 */

/** Lessons keyed by topic id. */
export const secAccessLessons: Record<TopicId, Lesson> = {};
