import type { CodeTest } from '../types';

/** What the checks below can use in their code. */
const HELP = [
  // Writes a value the way a learner types it.
  'const show = (v) => typeof v === "string" || (typeof v === "object" && v !== null) ? JSON.stringify(v) : typeof v === "function" ? "a function" : String(v);',
  'const must = (ok, message) => { if (!ok) throw new Error(message); };',
  // The result of a call is exactly `want` (compared as JSON).
  'const gave = (got, want, call = "It") => { must(got !== undefined, call + " gave back undefined. Is there a return?"); must(JSON.stringify(got) === JSON.stringify(want), call + " gave back " + show(got) + "."); };',
  // The result of a call is an element object of this type.
  'const isElement = (got, type) => { must(got !== undefined, "It gave back undefined. Is there a return?"); must(got !== null && typeof got === "object", "It gave back " + show(got) + ", not an object."); must(got.type === type, "The type is " + show(got.type) + "."); must(got.props !== null && typeof got.props === "object", "The object has no props."); };',
].join(' ');

/**
 * A check for the React labs that says what it found. `body` is code that stops with a
 * plain sentence when something is wrong: must(ok, message), gave(result, want, "call"),
 * isElement(result, type) and show(value).
 */
export const reactCheck = (id: string, description: string, body: string): CodeTest => ({
  id,
  description,
  assert: `(() => { ${HELP} ${body} return true; })()`,
});
