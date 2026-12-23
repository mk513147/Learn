import type { Lesson, TopicId } from '../types';

/**
 * Lessons for: ops.dev-vs-prod, ops.domains-dns, ops.hosting, ops.ssl, ops.reverse-proxy, ops.docker.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). Each
 * lesson only uses ideas from its own topic and its prerequisites; `npm test`
 * checks this, and runs every trace and code lab.
 */

/** Lessons keyed by topic id. */
export const opsHostingLessons: Record<TopicId, Lesson> = {};
