import type { Lesson, TopicId } from '../types';

/**
 * Lessons for: arch.monolith, arch.layered, arch.modular-monolith, arch.microservices, arch.api-gateway, arch.object-storage.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). Each
 * lesson only uses ideas from its own topic and its prerequisites; `npm test`
 * checks this, and runs every trace and code lab.
 */

/** Lessons keyed by topic id. */
export const archStructureLessons: Record<TopicId, Lesson> = {};
