import { describe, expect, it } from 'vitest';
import { getActivity } from '../../content/registry';
import type { MatchActivity, OrderActivity, QuizActivity } from '../../content/types';
import { gradeMatch, gradeOrder, gradeQuiz, normaliseAnswer, shuffle } from './grading';

describe('quiz grading', () => {
  const quiz = getActivity('fund.what-is-programming', 'trace-check') as QuizActivity;

  it('normalises free-text answers', () => {
    expect(normaliseAnswer('  "Outer" ')).toBe('outer');
    expect(normaliseAnswer('30;')).toBe('30');
    expect(normaliseAnswer('a   b')).toBe('a b');
  });

  it('passes a fully correct submission', () => {
    const answers = Object.fromEntries(
      quiz.questions.map((q) => [q.id, q.type === 'choice' ? { type: 'choice' as const, selected: q.correct } : { type: 'fill' as const, text: q.accept[0]! }]),
    );
    const r = gradeQuiz(quiz, answers);
    expect(r.score).toBe(1);
    expect(r.passed).toBe(true);
  });

  it('treats empty submissions as unanswered and failing', () => {
    const r = gradeQuiz(quiz, {});
    expect(r.passed).toBe(false);
    expect(r.unanswered).toHaveLength(quiz.questions.length);
  });

  it('multi-select requires the exact set', () => {
    const q = (getActivity('fund.variables', 'variables-check') as QuizActivity).questions.find((x) => x.id === 'q4')!;
    const partial = gradeQuiz({ ...(getActivity('fund.variables', 'variables-check') as QuizActivity), questions: [q] }, { q4: { type: 'choice', selected: ['a', 'b'] } });
    expect(partial.results[0]!.correct).toBe(false);
  });

  it('returns option-specific feedback for wrong choices', () => {
    const r = gradeQuiz(quiz, { q2: { type: 'choice', selected: ['a'] } });
    expect(r.results.find((x) => x.questionId === 'q2')!.feedback[0]).toMatch(/inside quotes/);
  });
});

describe('ordering', () => {
  const activity = getActivity('web.request-lifecycle', 'lifecycle-order') as OrderActivity;
  const correct = activity.items.map((i) => i.id);

  it('passes the correct order', () => {
    expect(gradeOrder(activity, correct).passed).toBe(true);
  });

  it('explains violated dependencies', () => {
    const swapped = [...correct];
    [swapped[2], swapped[3]] = [swapped[3]!, swapped[2]!]; // TLS before TCP
    const r = gradeOrder(activity, swapped);
    expect(r.passed).toBe(false);
    expect(r.violations.map((v) => v.reason).join()).toMatch(/TLS makes an existing connection private/);
  });

  it('shuffle never returns the solved order', () => {
    for (let seed = 1; seed < 50; seed++) expect(shuffle(correct, seed)).not.toEqual(correct);
  });
});

describe('matching', () => {
  const activity = getActivity('web.request-lifecycle', 'status-match') as MatchActivity;
  it('requires every card placed correctly', () => {
    const all = Object.fromEntries(activity.cards.map((c) => [c.id, c.targetId]));
    expect(gradeMatch(activity, all).passed).toBe(true);
    const r = gradeMatch(activity, { ...all, c2: '403' });
    expect(r.passed).toBe(false);
    expect(r.cards.find((c) => c.cardId === 'c2')!.feedback).toMatch(/please sign in/);
    expect(gradeMatch(activity, { c1: '201' }).complete).toBe(false);
  });
});
