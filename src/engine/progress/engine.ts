import type { Topic, TopicId } from '../../content/types';
import {
  PROGRESS_SCHEMA_VERSION,
  type ActivityRecord,
  type NodeState,
  type Submission,
  type SubmissionOutcome,
  type TopicRecord,
  type UserProgress,
} from './types';

/**
 * The progression engine: pure functions from (progress, event) → progress.
 * No I/O, no clocks (time is always passed in), so every rule is unit-tested.
 */

export interface Curriculum {
  topics: Topic[];
  getTopic(id: TopicId): Topic | undefined;
}

/** Leitner review intervals in days, indexed by box. */
export const REVIEW_INTERVAL_DAYS = [1, 3, 7, 16, 35, 90];
const DAY_MS = 86_400_000;
const MAX_WRONG_ANSWERS = 500;
const MAX_RECENT_SUBMISSIONS = 100;

export function createProgress(now: Date): UserProgress {
  const iso = now.toISOString();
  return {
    schemaVersion: PROGRESS_SCHEMA_VERSION,
    createdAt: iso,
    updatedAt: iso,
    xp: 0,
    topics: {},
    activities: {},
    wrongAnswers: [],
    achievements: {},
    recentSubmissions: [],
  };
}

export const activityKey = (topicId: TopicId, activityId: string): string => `${topicId}/${activityId}`;

const emptyActivity = (): ActivityRecord => ({
  attempts: 0,
  passed: false,
  bestScore: 0,
  hintsUsed: 0,
  solutionViewedBeforePass: false,
  xpAwarded: 0,
});

/* ------------------------------------------------------------------ */
/* Derived state                                                       */
/* ------------------------------------------------------------------ */

export function isMastered(p: UserProgress, topicId: TopicId): boolean {
  return Boolean(p.topics[topicId]?.masteredAt);
}

export function prerequisitesMet(p: UserProgress, topic: Topic): boolean {
  return topic.prerequisites.every((id) => isMastered(p, id));
}

/**
 * `unlockAll` is preview mode (a testing feature): topics whose prerequisites are
 * not met are shown as open instead of locked. Progress itself is never changed.
 */
export function nodeState(p: UserProgress, topic: Topic, unlockAll = false): NodeState {
  if (isMastered(p, topic.id)) return 'mastered';
  if (!unlockAll && !prerequisitesMet(p, topic)) return 'locked';
  const started = Boolean(p.topics[topic.id]) ||
    (topic.lesson?.activities.some((a) => (p.activities[activityKey(topic.id, a.id)]?.attempts ?? 0) > 0) ?? false);
  return started ? 'in-progress' : 'available';
}

export function missingPrerequisites(p: UserProgress, topic: Topic): TopicId[] {
  return topic.prerequisites.filter((id) => !isMastered(p, id));
}

/** Level curve: each level needs 100 more XP than the previous one. */
export function levelFromXp(xp: number): { level: number; intoLevel: number; levelSize: number } {
  let level = 1;
  let remaining = Math.max(0, xp);
  let size = 100;
  while (remaining >= size) {
    remaining -= size;
    level += 1;
    size += 100;
  }
  return { level, intoLevel: remaining, levelSize: size };
}

/** XP for a first pass, reduced by hints and by revealing the solution. */
export function computeXp(baseXp: number, hintsUsed: number, solutionViewed: boolean): number {
  const hintFactor = Math.max(0.4, 1 - 0.15 * hintsUsed);
  const solutionFactor = solutionViewed ? 0.25 : 1;
  return Math.round(baseXp * hintFactor * solutionFactor);
}

export function isReviewDue(p: UserProgress, topicId: TopicId, now: Date): boolean {
  const review = p.topics[topicId]?.review;
  return Boolean(review && new Date(review.dueAt).getTime() <= now.getTime());
}

export function dueReviews(p: UserProgress, curriculum: Curriculum, now: Date): Topic[] {
  return curriculum.topics.filter((t) => isReviewDue(p, t.id, now));
}

/**
 * Weak topics: topics where the learner has demonstrably struggled —
 * repeated wrong answers, failed reviews, or mastery that needed the solution.
 */
export function weakTopics(p: UserProgress, curriculum: Curriculum): { topic: Topic; reasons: string[] }[] {
  const wrongByTopic = new Map<string, number>();
  for (const w of p.wrongAnswers) wrongByTopic.set(w.topicId, (wrongByTopic.get(w.topicId) ?? 0) + 1);

  const result: { topic: Topic; reasons: string[]; weight: number }[] = [];
  for (const topic of curriculum.topics) {
    const rec = p.topics[topic.id];
    const reasons: string[] = [];
    let weight = 0;
    const wrong = wrongByTopic.get(topic.id) ?? 0;
    if (wrong >= 3) {
      reasons.push(`${wrong} wrong answers recorded`);
      weight += wrong;
    }
    if (rec?.review && rec.review.lapses > 0) {
      reasons.push(`${rec.review.lapses} failed review${rec.review.lapses > 1 ? 's' : ''}`);
      weight += 5 * rec.review.lapses;
    }
    if (rec?.assisted) {
      reasons.push('mastered after revealing a solution');
      weight += 4;
    }
    if (reasons.length) result.push({ topic, reasons, weight });
  }
  return result.sort((a, b) => b.weight - a.weight).map(({ topic, reasons }) => ({ topic, reasons }));
}

/* ------------------------------------------------------------------ */
/* Events                                                              */
/* ------------------------------------------------------------------ */

function touch(p: UserProgress, now: Date): UserProgress {
  return { ...p, updatedAt: now.toISOString() };
}

function withTopic(p: UserProgress, topicId: TopicId, now: Date, update: (t: TopicRecord) => TopicRecord): UserProgress {
  const existing = p.topics[topicId] ?? { startedAt: now.toISOString() };
  return { ...p, topics: { ...p.topics, [topicId]: update(existing) } };
}

export function startTopic(p: UserProgress, topicId: TopicId, now: Date): UserProgress {
  if (p.topics[topicId]) return p;
  return touch(withTopic(p, topicId, now, (t) => t), now);
}

export function recordHint(p: UserProgress, topicId: TopicId, activityId: string, hintsRevealed: number, now: Date): UserProgress {
  const key = activityKey(topicId, activityId);
  const rec = p.activities[key] ?? emptyActivity();
  if (hintsRevealed <= rec.hintsUsed) return p;
  return touch(withTopic({ ...p, activities: { ...p.activities, [key]: { ...rec, hintsUsed: hintsRevealed } } }, topicId, now, (t) => t), now);
}

export function recordSolutionViewed(p: UserProgress, topicId: TopicId, activityId: string, now: Date): UserProgress {
  const key = activityKey(topicId, activityId);
  const rec = p.activities[key] ?? emptyActivity();
  if (rec.passed || rec.solutionViewedBeforePass) return p;
  return touch({ ...p, activities: { ...p.activities, [key]: { ...rec, solutionViewedBeforePass: true } } }, now);
}

export function saveNote(p: UserProgress, topicId: TopicId, note: string, now: Date): UserProgress {
  return touch(withTopic(p, topicId, now, (t) => ({ ...t, note: note.slice(0, 20_000) })), now);
}

/**
 * Apply an activity result. Idempotent per submissionId.
 * Mastery requires every activity in `masteryRequires` to be passed.
 * `unlockAll` (preview mode) accepts results for topics whose prerequisites are not met.
 */
export function submitResult(p: UserProgress, curriculum: Curriculum, s: Submission, now: Date, unlockAll = false): SubmissionOutcome {
  const noChange = (): SubmissionOutcome => ({ progress: p, duplicate: true, xpGained: 0, newlyMastered: false, reviewCompleted: false, newAchievements: [] });
  if (p.recentSubmissions.includes(s.submissionId)) return noChange();

  const topic = curriculum.getTopic(s.topicId);
  const activity = topic?.lesson?.activities.find((a) => a.id === s.activityId);
  if (!topic || !activity) throw new Error(`Unknown activity ${s.topicId}/${s.activityId}`);
  if (!unlockAll && !prerequisitesMet(p, topic)) throw new Error(`Prerequisites for ${topic.id} are not mastered`);

  const iso = now.toISOString();
  const score = Math.min(1, Math.max(0, Number.isFinite(s.score) ? s.score : 0));
  const key = activityKey(s.topicId, s.activityId);
  const prev = p.activities[key] ?? emptyActivity();
  const firstPass = s.passed && !prev.passed;

  const xpGained = firstPass ? computeXp(activity.xp, prev.hintsUsed, prev.solutionViewedBeforePass) : 0;
  const nextActivity: ActivityRecord = {
    ...prev,
    attempts: prev.attempts + 1,
    passed: prev.passed || s.passed,
    bestScore: Math.max(prev.bestScore, score),
    xpAwarded: prev.xpAwarded + xpGained,
    lastAttemptAt: iso,
    firstPassedAt: prev.firstPassedAt ?? (s.passed ? iso : undefined),
  };

  let next: UserProgress = {
    ...p,
    xp: p.xp + xpGained,
    activities: { ...p.activities, [key]: nextActivity },
    wrongAnswers: [
      ...p.wrongAnswers,
      ...(s.wrongAnswers ?? []).map((w) => ({ topicId: s.topicId, activityId: s.activityId, questionId: w.questionId, answer: w.answer.slice(0, 500), at: iso })),
    ].slice(-MAX_WRONG_ANSWERS),
    recentSubmissions: [...p.recentSubmissions, s.submissionId].slice(-MAX_RECENT_SUBMISSIONS),
  };
  next = withTopic(next, s.topicId, now, (t) => t);

  // Mastery check
  let newlyMastered = false;
  const lesson = topic.lesson!;
  const wasMastered = isMastered(p, topic.id);
  const allPassed = lesson.masteryRequires.every((id) => next.activities[activityKey(topic.id, id)]?.passed);
  if (!wasMastered && allPassed) {
    newlyMastered = true;
    const assisted = lesson.masteryRequires.some((id) => next.activities[activityKey(topic.id, id)]?.solutionViewedBeforePass);
    next = withTopic(next, topic.id, now, (t) => ({
      ...t,
      masteredAt: iso,
      assisted,
      review: { box: 0, dueAt: addDays(now, REVIEW_INTERVAL_DAYS[0]!), lapses: 0 },
    }));
  }

  // Spaced-repetition review: any required activity re-attempted while due.
  let reviewCompleted = false;
  if (wasMastered && lesson.masteryRequires.includes(s.activityId) && isReviewDue(p, topic.id, now)) {
    const review = p.topics[topic.id]!.review!;
    reviewCompleted = s.passed;
    const box = s.passed ? Math.min(review.box + 1, REVIEW_INTERVAL_DAYS.length - 1) : 0;
    next = withTopic(next, topic.id, now, (t) => ({
      ...t,
      review: { box, dueAt: addDays(now, REVIEW_INTERVAL_DAYS[box]!), lastReviewedAt: iso, lapses: review.lapses + (s.passed ? 0 : 1) },
      assisted: s.passed && !prev.solutionViewedBeforePass ? false : t.assisted,
    }));
    if (s.passed) {
      const reviewXp = Math.round(activity.xp * 0.25);
      next = { ...next, xp: next.xp + reviewXp };
    }
  }

  const newAchievements = evaluateAchievements(p, next, curriculum, { submission: s, activityKind: activity.kind, difficulty: activity.difficulty, firstPass, reviewCompleted });
  if (newAchievements.length) {
    next = { ...next, achievements: { ...next.achievements, ...Object.fromEntries(newAchievements.map((id) => [id, iso])) } };
  }

  const xpTotalGained = next.xp - p.xp;
  return { progress: touch(next, now), duplicate: false, xpGained: xpTotalGained, newlyMastered, reviewCompleted, newAchievements };
}

function addDays(now: Date, days: number): string {
  return new Date(now.getTime() + days * DAY_MS).toISOString();
}

interface AchievementContext {
  submission: Submission;
  activityKind: string;
  difficulty: number;
  firstPass: boolean;
  reviewCompleted: boolean;
}

function evaluateAchievements(before: UserProgress, after: UserProgress, curriculum: Curriculum, ctx: AchievementContext): string[] {
  const earned: string[] = [];
  const has = (id: string) => Boolean(before.achievements[id]);
  const award = (id: string, condition: boolean) => {
    if (condition && !has(id)) earned.push(id);
  };
  const key = activityKey(ctx.submission.topicId, ctx.submission.activityId);
  const rec = after.activities[key]!;

  award('first-steps', ctx.firstPass);
  award('first-mastery', Object.values(after.topics).some((t) => t.masteredAt));
  award('no-hints', ctx.firstPass && ctx.difficulty >= 3 && rec.hintsUsed === 0 && !rec.solutionViewedBeforePass);
  award('debugger', ctx.firstPass && ctx.activityKind === 'debug');
  award('shell-navigator', ctx.firstPass && ctx.activityKind === 'terminal');
  award('architect-of-order', ctx.firstPass && ctx.activityKind === 'order' && rec.attempts === 1);
  award('persistent', ctx.firstPass && rec.attempts >= 3);
  award('reviewer', ctx.reviewCompleted);
  const masteredModules = new Set(
    Object.entries(after.topics).filter(([, t]) => t.masteredAt).map(([id]) => curriculum.getTopic(id)?.moduleId).filter(Boolean),
  );
  award('cross-discipline', masteredModules.size >= 3);
  return earned;
}
