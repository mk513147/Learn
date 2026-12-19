import { topics } from './registry';
import type { Activity, Lesson, Topic, TopicId } from './types';

/**
 * The learning path: the order the "Next lesson" and "Previous lesson"
 * buttons follow.
 *
 * It is the curriculum order, adjusted so every topic comes after all of its
 * prerequisites (a topological sort that, among the topics ready to study,
 * always picks the one listed first in the curriculum). So "Next lesson"
 * never points at something the learner cannot be ready for yet.
 */
export function studyOrder(all: readonly Topic[]): TopicId[] {
  const index = new Map(all.map((t, i) => [t.id, i]));
  const waitingOn = new Map(all.map((t) => [t.id, new Set(t.prerequisites.filter((p) => index.has(p)))]));
  const unlocks = new Map<TopicId, TopicId[]>();
  for (const t of all) for (const p of t.prerequisites) unlocks.set(p, [...(unlocks.get(p) ?? []), t.id]);

  const ready = all.filter((t) => waitingOn.get(t.id)!.size === 0).map((t) => t.id);
  const order: TopicId[] = [];
  while (ready.length > 0) {
    ready.sort((a, b) => index.get(a)! - index.get(b)!);
    const id = ready.shift()!;
    order.push(id);
    for (const next of unlocks.get(id) ?? []) {
      const w = waitingOn.get(next)!;
      w.delete(id);
      if (w.size === 0) ready.push(next);
    }
  }
  return order; // a topic in a prerequisite cycle is left out; the validator reports cycles
}

const byId = new Map(topics.map((t) => [t.id, t]));
/** Authored topics only, in study order. */
const path: Topic[] = studyOrder(topics).map((id) => byId.get(id)!).filter((t) => t.lesson);
const position = new Map(path.map((t, i) => [t.id, i]));

/** The authored lessons just before and just after a topic on the learning path. */
export function adjacentLessons(topicId: TopicId): { previous?: Topic; next?: Topic } {
  const i = position.get(topicId);
  if (i === undefined) return {};
  return { previous: path[i - 1], next: path[i + 1] };
}

/** A lesson's activities in the order the lesson page lists them: practice first, then assessments. */
export function activityFlow(lesson: Lesson): Activity[] {
  return [...lesson.activities.filter((a) => a.kind !== 'quiz'), ...lesson.activities.filter((a) => a.kind === 'quiz')];
}
