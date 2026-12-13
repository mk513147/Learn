import { PROGRESS_SCHEMA_VERSION, type UserProgress } from './types';

/**
 * Runtime validation for progress data coming from storage or an imported
 * backup file. TypeScript types do not exist at runtime, so anything read
 * from disk is `unknown` until proven otherwise.
 */
export type ParseResult = { ok: true; progress: UserProgress } | { ok: false; error: string };

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isIso = (v: unknown): v is string => typeof v === 'string' && !Number.isNaN(Date.parse(v));
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

export function parseProgress(raw: unknown): ParseResult {
  if (!isObj(raw)) return { ok: false, error: 'Progress data is not an object.' };
  const migrated = migrate(raw);
  if (!migrated.ok) return migrated;
  const p = migrated.value;

  if (!isIso(p.createdAt) || !isIso(p.updatedAt)) return { ok: false, error: 'Missing or invalid timestamps.' };
  if (!isNum(p.xp) || p.xp < 0) return { ok: false, error: 'Invalid XP value.' };
  if (!isObj(p.topics) || !isObj(p.activities) || !isObj(p.achievements)) return { ok: false, error: 'Missing topics, activities or achievements.' };
  if (!Array.isArray(p.wrongAnswers) || !Array.isArray(p.recentSubmissions)) return { ok: false, error: 'Missing answer history.' };

  for (const [id, t] of Object.entries(p.topics)) {
    if (!isObj(t) || !isIso(t.startedAt)) return { ok: false, error: `Invalid topic record: ${id}` };
    if (t.masteredAt !== undefined && !isIso(t.masteredAt)) return { ok: false, error: `Invalid mastery date: ${id}` };
    if (t.review !== undefined && (!isObj(t.review) || !isNum(t.review.box) || !isIso(t.review.dueAt) || !isNum(t.review.lapses))) {
      return { ok: false, error: `Invalid review schedule: ${id}` };
    }
    if (t.note !== undefined && typeof t.note !== 'string') return { ok: false, error: `Invalid note: ${id}` };
  }
  for (const [id, a] of Object.entries(p.activities)) {
    if (!isObj(a) || !isNum(a.attempts) || typeof a.passed !== 'boolean' || !isNum(a.bestScore) || !isNum(a.hintsUsed) || !isNum(a.xpAwarded)) {
      return { ok: false, error: `Invalid activity record: ${id}` };
    }
    if (typeof a.solutionViewedBeforePass !== 'boolean') return { ok: false, error: `Invalid activity record: ${id}` };
  }
  for (const w of p.wrongAnswers) {
    if (!isObj(w) || typeof w.topicId !== 'string' || typeof w.questionId !== 'string' || typeof w.answer !== 'string') {
      return { ok: false, error: 'Invalid wrong-answer entry.' };
    }
  }
  for (const v of Object.values(p.achievements)) if (!isIso(v)) return { ok: false, error: 'Invalid achievement date.' };
  if (!p.recentSubmissions.every((s) => typeof s === 'string')) return { ok: false, error: 'Invalid submission history.' };

  return { ok: true, progress: p as unknown as UserProgress };
}

/** Upgrades older schema versions. Version 1 is the first; future versions add steps here. */
function migrate(raw: Record<string, unknown>): { ok: true; value: Record<string, unknown> } | { ok: false; error: string } {
  const version = raw.schemaVersion;
  if (!isNum(version)) return { ok: false, error: 'Missing schema version.' };
  if (version > PROGRESS_SCHEMA_VERSION) {
    return { ok: false, error: `This progress was saved by a newer version of the app (schema ${version}). Update the app to load it.` };
  }
  // if (version === 1) raw = upgradeV1toV2(raw);
  return { ok: true, value: raw };
}
