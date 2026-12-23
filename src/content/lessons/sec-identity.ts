import type { Lesson, TopicId } from '../types';

/**
 * Lessons for: sec.authn-vs-authz, sec.password-hashing, sec.cookies-sessions, sec.jwt, sec.brute-force, sec.secrets.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). Each
 * lesson only uses ideas from its own topic and its prerequisites; `npm test`
 * checks this, and runs every trace and code lab.
 */

/** Lessons keyed by topic id. */
export const secIdentityLessons: Record<TopicId, Lesson> = {};
