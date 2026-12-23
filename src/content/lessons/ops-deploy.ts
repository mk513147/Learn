import type { Lesson, TopicId } from '../types';

/**
 * Lessons for: ops.ci-cd, ops.deploy-strategies, ops.migrations-deploy, ops.rollbacks, ops.monitoring.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). Each
 * lesson only uses ideas from its own topic and its prerequisites; `npm test`
 * checks this, and runs every trace and code lab.
 */

/** Lessons keyed by topic id. */
export const opsDeployLessons: Record<TopicId, Lesson> = {};
