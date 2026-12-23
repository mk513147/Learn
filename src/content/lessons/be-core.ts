import type { Lesson, TopicId } from '../types';

/**
 * Lessons for: be.node-architecture, be.express, be.routing, be.middleware, be.controllers-services, be.rest-design.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). Each
 * lesson only uses ideas from its own topic and its prerequisites; `npm test`
 * checks this, and runs every trace and code lab.
 */

/** Lessons keyed by topic id. */
export const beCoreLessons: Record<TopicId, Lesson> = {};
