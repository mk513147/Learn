import type { Lesson, TopicId } from '../types';

/**
 * Lessons for: be.file-uploads, be.background-jobs, be.scheduled-jobs, be.rate-limiting, be.logging, be.api-docs.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). Each
 * lesson only uses ideas from its own topic and its prerequisites; `npm test`
 * checks this, and runs every trace and code lab.
 */

/** Lessons keyed by topic id. */
export const beOpsLessons: Record<TopicId, Lesson> = {};
