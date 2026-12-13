import type { TopicId } from '../../content/types';

export const PROGRESS_SCHEMA_VERSION = 1;

/** Record of one activity (keyed "topicId/activityId"). */
export interface ActivityRecord {
  attempts: number;
  passed: boolean;
  /** Best score achieved, 0–1. */
  bestScore: number;
  /** Highest number of hints revealed in any attempt. */
  hintsUsed: number;
  /** True if the worked solution was revealed before the first pass. */
  solutionViewedBeforePass: boolean;
  xpAwarded: number;
  firstPassedAt?: string;
  lastAttemptAt?: string;
}

export interface ReviewSchedule {
  /** Leitner box: higher box = longer interval. */
  box: number;
  dueAt: string;
  lastReviewedAt?: string;
  /** Number of failed reviews (a weak-topic signal). */
  lapses: number;
}

export interface TopicRecord {
  startedAt: string;
  masteredAt?: string;
  review?: ReviewSchedule;
  /** Mastered with assistance (solution revealed) — scheduled for early review. */
  assisted?: boolean;
  note?: string;
}

export interface WrongAnswer {
  topicId: TopicId;
  activityId: string;
  questionId: string;
  answer: string;
  at: string;
}

export interface UserProgress {
  schemaVersion: number;
  createdAt: string;
  updatedAt: string;
  xp: number;
  topics: Record<TopicId, TopicRecord>;
  activities: Record<string, ActivityRecord>;
  wrongAnswers: WrongAnswer[];
  achievements: Record<string, string>;
  /** Recently processed submission ids, for idempotency. */
  recentSubmissions: string[];
}

export type NodeState = 'locked' | 'available' | 'in-progress' | 'mastered';

export interface Submission {
  /** Unique per click of "Check"; duplicates are ignored. */
  submissionId: string;
  topicId: TopicId;
  activityId: string;
  /** 0–1 */
  score: number;
  passed: boolean;
  wrongAnswers?: { questionId: string; answer: string }[];
  /** Mistakes before passing within this attempt session (e.g. failed checks). */
  firstTry?: boolean;
}

export interface SubmissionOutcome {
  progress: UserProgress;
  duplicate: boolean;
  xpGained: number;
  newlyMastered: boolean;
  reviewCompleted: boolean;
  newAchievements: string[];
}
