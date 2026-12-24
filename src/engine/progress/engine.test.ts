import { describe, expect, it } from 'vitest';
import { getTopic, topics } from '../../content/registry';
import {
  computeXp,
  createProgress,
  dueReviews,
  levelFromXp,
  nodeState,
  recordHint,
  recordSolutionViewed,
  submitResult,
  weakTopics,
  type Curriculum,
} from './engine';
import { parseProgress } from './schema';

const curriculum: Curriculum = { topics, getTopic };
const t0 = new Date('2027-01-01T10:00:00Z');
const later = (days: number) => new Date(t0.getTime() + days * 86_400_000);
let n = 0;
const sid = () => `s${++n}`;

function pass(p: ReturnType<typeof createProgress>, topicId: string, activityId: string, now = t0) {
  return submitResult(p, curriculum, { submissionId: sid(), topicId, activityId, score: 1, passed: true }, now);
}

describe('node states', () => {
  it('entry topics are available, dependent topics locked', () => {
    const p = createProgress(t0);
    expect(nodeState(p, getTopic('fund.what-is-programming')!)).toBe('available');
    expect(nodeState(p, getTopic('fund.variables')!)).toBe('locked');
  });

  it('a topic becomes in-progress after an attempt and mastered after all required activities pass', () => {
    let p = createProgress(t0);
    const failed = submitResult(p, curriculum, { submissionId: sid(), topicId: 'fund.what-is-programming', activityId: 'trace-check', score: 0.4, passed: false }, t0);
    p = failed.progress;
    expect(nodeState(p, getTopic('fund.what-is-programming')!)).toBe('in-progress');
    expect(failed.xpGained).toBe(0);

    const ok = pass(p, 'fund.what-is-programming', 'trace-check');
    expect(ok.newlyMastered).toBe(true);
    expect(nodeState(ok.progress, getTopic('fund.what-is-programming')!)).toBe('mastered');
    expect(nodeState(ok.progress, getTopic('fund.how-code-executes')!)).toBe('available');
    expect(nodeState(ok.progress, getTopic('fund.variables')!)).toBe('locked');
  });

  it('mastery requires ALL required activities, not just one', () => {
    let p = pass(createProgress(t0), 'fund.what-is-programming', 'trace-check').progress;
    p = pass(p, 'fund.how-code-executes', 'execution-check').progress;
    const r = pass(p, 'fund.variables', 'variables-check');
    expect(r.newlyMastered).toBe(false);
    p = pass(r.progress, 'fund.variables', 'make-variables').progress;
    expect(nodeState(p, getTopic('fund.variables')!)).toBe('mastered');
  });

  it('preview mode (unlockAll) opens locked topics without touching progress', () => {
    const p = createProgress(t0);
    const before = JSON.stringify(p);
    expect(nodeState(p, getTopic('fund.variables')!, true)).toBe('available');
    expect(nodeState(p, getTopic('real.concurrent-updates')!, true)).not.toBe('locked');
    expect(JSON.stringify(p)).toBe(before);
    const m = pass(p, 'fund.what-is-programming', 'trace-check').progress;
    expect(nodeState(m, getTopic('fund.what-is-programming')!, true)).toBe('mastered');
    const r = submitResult(p, curriculum, { submissionId: sid(), topicId: 'fund.variables', activityId: 'variables-check', score: 1, passed: true }, t0, true);
    expect(r.xpGained).toBeGreaterThan(0);
  });

  it('rejects submissions for topics whose prerequisites are not mastered', () => {
    expect(() => pass(createProgress(t0), 'fund.functions', 'scope-check')).toThrow(/Prerequisites/);
  });

  it('rejects unknown activities', () => {
    expect(() => pass(createProgress(t0), 'fund.what-is-programming', 'nope')).toThrow(/Unknown activity/);
  });
});

describe('XP rules', () => {
  it('awards XP only on the first pass (no farming)', () => {
    const first = pass(createProgress(t0), 'web.client-server', 'client-server-check');
    expect(first.xpGained).toBe(60);
    const again = pass(first.progress, 'web.client-server', 'client-server-check');
    expect(again.xpGained).toBe(0);
  });

  it('reduces XP for hints and for revealing the solution', () => {
    expect(computeXp(100, 0, false)).toBe(100);
    expect(computeXp(100, 2, false)).toBe(70);
    expect(computeXp(100, 10, false)).toBe(40);
    expect(computeXp(100, 0, true)).toBe(25);
  });

  it('applies recorded hints to the awarded XP', () => {
    const p = recordHint(createProgress(t0), 'web.client-server', 'client-server-check', 1, t0);
    expect(pass(p, 'web.client-server', 'client-server-check').xpGained).toBe(51);
  });

  it('computes levels from XP', () => {
    expect(levelFromXp(0)).toEqual({ level: 1, intoLevel: 0, levelSize: 100 });
    expect(levelFromXp(100).level).toBe(2);
    expect(levelFromXp(299).level).toBe(2);
    expect(levelFromXp(300).level).toBe(3);
  });
});

describe('idempotency', () => {
  it('ignores a duplicate submission id', () => {
    const p = createProgress(t0);
    const s = { submissionId: 'dup-1', topicId: 'web.client-server', activityId: 'client-server-check', score: 1, passed: true };
    const first = submitResult(p, curriculum, s, t0);
    const second = submitResult(first.progress, curriculum, s, t0);
    expect(second.duplicate).toBe(true);
    expect(second.progress).toBe(first.progress);
    expect(second.progress.activities['web.client-server/client-server-check']!.attempts).toBe(1);
  });
});

describe('spaced repetition and weak topics', () => {
  it('schedules a review after mastery and advances the box on a passed review', () => {
    const m = pass(createProgress(t0), 'web.client-server', 'client-server-check');
    expect(dueReviews(m.progress, curriculum, t0)).toHaveLength(0);
    expect(dueReviews(m.progress, curriculum, later(1)).map((t) => t.id)).toEqual(['web.client-server']);

    const r = pass(m.progress, 'web.client-server', 'client-server-check', later(1));
    expect(r.reviewCompleted).toBe(true);
    expect(r.xpGained).toBe(15); // 25% review XP
    expect(r.newAchievements).toContain('reviewer');
    const review = r.progress.topics['web.client-server']!.review!;
    expect(review.box).toBe(1);
    expect(new Date(review.dueAt).getTime()).toBe(later(1 + 3).getTime());
  });

  it('a failed review resets the box and marks the topic weak', () => {
    const m = pass(createProgress(t0), 'web.client-server', 'client-server-check');
    const r = submitResult(m.progress, curriculum, { submissionId: sid(), topicId: 'web.client-server', activityId: 'client-server-check', score: 0.25, passed: false }, later(2));
    expect(r.progress.topics['web.client-server']!.review!.lapses).toBe(1);
    expect(weakTopics(r.progress, curriculum).map((w) => w.topic.id)).toContain('web.client-server');
  });

  it('marks mastery as assisted when the solution was revealed first', () => {
    let p = pass(createProgress(t0), 'fund.what-is-programming', 'trace-check').progress;
    p = pass(p, 'fund.how-code-executes', 'execution-check').progress;
    p = pass(p, 'fund.variables', 'variables-check').progress;
    p = recordSolutionViewed(p, 'fund.variables', 'make-variables', t0);
    const r = pass(p, 'fund.variables', 'make-variables');
    expect(r.newlyMastered).toBe(true);
    expect(r.progress.topics['fund.variables']!.assisted).toBe(true);
    expect(r.xpGained).toBe(Math.round(80 * 0.25));
  });

  it('records wrong answers for later review', () => {
    const r = submitResult(createProgress(t0), curriculum, {
      submissionId: sid(), topicId: 'web.client-server', activityId: 'client-server-check', score: 0.5, passed: false,
      wrongAnswers: [{ questionId: 'q1', answer: 'The server' }],
    }, t0);
    expect(r.progress.wrongAnswers).toEqual([{ topicId: 'web.client-server', activityId: 'client-server-check', questionId: 'q1', answer: 'The server', at: t0.toISOString() }]);
  });
});

describe('progress schema validation', () => {
  it('accepts progress produced by the engine', () => {
    const p = pass(createProgress(t0), 'web.client-server', 'client-server-check').progress;
    expect(parseProgress(JSON.parse(JSON.stringify(p))).ok).toBe(true);
  });

  it.each([
    ['null', null],
    ['array', []],
    ['missing version', { xp: 0 }],
    ['future version', { ...createProgress(t0), schemaVersion: 99 }],
    ['negative xp', { ...createProgress(t0), xp: -5 }],
    ['bad topic', { ...createProgress(t0), topics: { a: { startedAt: 'not a date' } } }],
    ['bad activity', { ...createProgress(t0), activities: { a: { attempts: 'x' } } }],
  ])('rejects %s', (_label, raw) => {
    expect(parseProgress(raw).ok).toBe(false);
  });
});
