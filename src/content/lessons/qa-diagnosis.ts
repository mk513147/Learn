import type { Lesson, TopicId } from '../types';

/**
 * Lessons for: qa.edge-cases, qa.coverage, qa.logging, qa.debugging-systematic, qa.monitoring, qa.error-reporting.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). Each
 * lesson only uses ideas from its own topic and its prerequisites; `npm test`
 * checks this, and runs every trace and code lab.
 */

/** Lessons keyed by topic id. */
export const qaDiagnosisLessons: Record<TopicId, Lesson> = {};
