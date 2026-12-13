import type { ChoiceQuestion, FillQuestion, MatchActivity, OrderActivity, Question, QuizActivity } from '../../content/types';

/* ------------------------------------------------------------------ */
/* Quiz                                                                */
/* ------------------------------------------------------------------ */

export type QuizAnswer = { type: 'choice'; selected: string[] } | { type: 'fill'; text: string };

export interface QuestionResult {
  questionId: string;
  correct: boolean;
  /** Specific feedback for the chosen wrong options, if any. */
  feedback: string[];
  answered: boolean;
}

/** Normalises free-text answers: trims, collapses spaces, strips matching quotes, ignores case. */
export function normaliseAnswer(text: string): string {
  let t = text.trim().replace(/\s+/g, ' ');
  if (t.length >= 2 && (t[0] === '"' || t[0] === "'" || t[0] === '`') && t[t.length - 1] === t[0]) t = t.slice(1, -1).trim();
  return t.replace(/;$/, '').toLowerCase();
}

export function gradeQuestion(q: Question, answer: QuizAnswer | undefined): QuestionResult {
  if (q.type === 'choice') return gradeChoice(q, answer?.type === 'choice' ? answer.selected : []);
  return gradeFill(q, answer?.type === 'fill' ? answer.text : '');
}

function gradeChoice(q: ChoiceQuestion, selected: string[]): QuestionResult {
  const set = new Set(selected);
  const correct = q.correct.length === set.size && q.correct.every((c) => set.has(c));
  const feedback = q.options.filter((o) => set.has(o.id) && !q.correct.includes(o.id) && o.feedback).map((o) => o.feedback!);
  return { questionId: q.id, correct, feedback, answered: set.size > 0 };
}

function gradeFill(q: FillQuestion, text: string): QuestionResult {
  const n = normaliseAnswer(text);
  const correct = n !== '' && q.accept.some((a) => normaliseAnswer(a) === n);
  return { questionId: q.id, correct, feedback: [], answered: n !== '' };
}

export interface QuizResult {
  score: number;
  passed: boolean;
  results: QuestionResult[];
  unanswered: string[];
}

export function gradeQuiz(quiz: QuizActivity, answers: Record<string, QuizAnswer | undefined>): QuizResult {
  const results = quiz.questions.map((q) => gradeQuestion(q, answers[q.id]));
  const score = results.filter((r) => r.correct).length / quiz.questions.length;
  return {
    score,
    passed: score >= quiz.passThreshold,
    results,
    unanswered: results.filter((r) => !r.answered).map((r) => r.questionId),
  };
}

export function describeAnswer(q: Question, a: QuizAnswer | undefined): string {
  if (!a) return '(no answer)';
  if (a.type === 'fill') return a.text;
  if (q.type !== 'choice') return a.selected.join(', ');
  return a.selected.map((id) => q.options.find((o) => o.id === id)?.text ?? id).join(' | ');
}

/* ------------------------------------------------------------------ */
/* Ordering                                                            */
/* ------------------------------------------------------------------ */

export interface OrderResult {
  passed: boolean;
  score: number;
  /** For each displayed position, whether the item there is correct. */
  positionCorrect: boolean[];
  /** Explanations for the ordering rules that the submission violates. */
  violations: { before: string; after: string; reason: string }[];
}

export function gradeOrder(activity: OrderActivity, orderedIds: string[]): OrderResult {
  const correctIds = activity.items.map((i) => i.id);
  const positionCorrect = orderedIds.map((id, i) => correctIds[i] === id);
  const pos = new Map(orderedIds.map((id, i) => [id, i]));
  const violations = activity.orderingRules.filter((r) => (pos.get(r.before) ?? -1) > (pos.get(r.after) ?? -1));
  const passed = orderedIds.length === correctIds.length && positionCorrect.every(Boolean);
  return { passed, score: positionCorrect.filter(Boolean).length / correctIds.length, positionCorrect, violations };
}

/* ------------------------------------------------------------------ */
/* Matching                                                            */
/* ------------------------------------------------------------------ */

export interface MatchResult {
  passed: boolean;
  score: number;
  complete: boolean;
  cards: { cardId: string; correct: boolean; feedback?: string }[];
}

export function gradeMatch(activity: MatchActivity, placements: Record<string, string | undefined>): MatchResult {
  const cards = activity.cards.map((c) => {
    const placed = placements[c.id];
    const correct = placed === c.targetId;
    return { cardId: c.id, correct, feedback: placed && !correct ? c.wrongFeedback : undefined };
  });
  const complete = activity.cards.every((c) => placements[c.id] !== undefined);
  const score = cards.filter((c) => c.correct).length / activity.cards.length;
  return { passed: complete && score === 1, score, complete, cards };
}

/* ------------------------------------------------------------------ */
/* Utilities                                                           */
/* ------------------------------------------------------------------ */

/** Deterministic shuffle (mulberry32) that never returns the original order for n > 1. */
export function shuffle<T>(items: T[], seed: number): T[] {
  let a = seed >>> 0 || 1;
  const rand = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  if (out.length > 1 && out.every((x, i) => x === items[i])) out.push(out.shift()!);
  return out;
}
