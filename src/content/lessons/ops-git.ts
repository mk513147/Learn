import type { Lesson, TopicId } from '../types';

/**
 * Lessons for: ops.git, ops.github, ops.branches, ops.pull-requests, ops.build-systems, ops.env-vars.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). Each
 * lesson only uses ideas from its own topic and its prerequisites; `npm test`
 * checks this, and runs every trace and code lab.
 */

/** Lessons keyed by topic id. */
export const opsGitLessons: Record<TopicId, Lesson> = {};
