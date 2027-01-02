import type { CodeTest } from '../types';

/** What the checks below can use in their code. */
const HELP = [
  // Writes a value the way a learner types it.
  'const show = (v) => v !== null && typeof v === "object" ? JSON.stringify(v) : typeof v === "string" ? JSON.stringify(v) : typeof v === "function" ? "a function" : String(v);',
  // The same value? The order of an object's properties does not matter.
  'const alike = (a, b) => Object.is(a, b) || (a !== null && b !== null && typeof a === "object" && typeof b === "object" && Array.isArray(a) === Array.isArray(b) && Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((k) => k in b && alike(a[k], b[k])));',
  'const must = (ok, message) => { if (!ok) throw new Error(message); };',
  'const same = (name, got, want) => must(alike(got, want), name + " is " + show(got) + ". It should be " + show(want) + ".");',
  // The result of a call is exactly `want`.
  'const gave = (call, got, want) => { must(got !== undefined || want === undefined, call + " gave back undefined. Is there a return?"); must(alike(got, want), call + " gave back " + show(got) + ". It should be " + show(want) + "."); };',
  // A stand-in for res holds exactly one answer, with this status code and (if given) this body.
  'const answered = (res, status, body) => { must(res.sent === undefined ? res.body !== undefined : res.sent > 0, "No answer was sent. The browser would wait forever."); must(!(res.sent > 1) && !(res.errors && res.errors.length > 0), "The code tried to answer twice. Each request gets exactly one answer."); same("The status code", res.statusCode, status); if (body !== undefined) same("The body", res.body, body); };',
].join(' ');

/**
 * A check for the backend labs that says what it found. `body` is code that stops with a
 * plain sentence when something is wrong: must(ok, message), same("The title", got, want),
 * gave("double(4)", result, want), answered(res, status, body) and show(value).
 */
export const beCheck = (id: string, description: string, body: string): CodeTest => ({
  id,
  description,
  assert: `(() => { ${HELP} ${body} return true; })()`,
});
