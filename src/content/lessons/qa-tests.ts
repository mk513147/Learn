import type { Lesson, TopicId } from '../types';

/**
 * Lessons for: qa.unit-testing, qa.test-doubles, qa.integration-testing, qa.e2e-testing, qa.regression, qa.negative-testing.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). Each
 * lesson only uses ideas from its own topic and its prerequisites; `npm test`
 * checks this, and runs every trace and code lab.
 */

/** Lessons keyed by topic id. */
export const qaTestsLessons: Record<TopicId, Lesson> = {};
