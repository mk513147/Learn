import type { Lesson, TopicId } from '../types';

/**
 * Lessons for: db.relational, db.sql-basics, db.postgres, db.design, db.relationships, db.normalisation.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). Each
 * lesson only uses ideas from its own topic and its prerequisites; `npm test`
 * checks this, and runs every trace and code lab.
 */

/** Lessons keyed by topic id. */
export const dbSqlLessons: Record<TopicId, Lesson> = {};
