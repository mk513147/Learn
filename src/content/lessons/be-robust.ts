import type { Lesson, TopicId } from '../types';

/**
 * Lessons for: be.validation, be.error-handling, be.authn, be.authz, be.jwt, be.pagination.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). Each
 * lesson only uses ideas from its own topic and its prerequisites; `npm test`
 * checks this, and runs every trace and code lab.
 */

/** Lessons keyed by topic id. */
export const beRobustLessons: Record<TopicId, Lesson> = {};
