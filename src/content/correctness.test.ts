/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { topics } from './registry';
import { normaliseAnswer } from '../engine/grading/grading';
import type { CodeTest } from './types';

/**
 * Content must be *correct*, not just well formed. These tests run the code
 * learners see, the way the sandbox runs it, and compare it with what the
 * lesson claims:
 *
 * - every code lab's solution passes all its tests, and its starter code does not;
 * - every debugging exercise's buggy code fails a test, and its fix passes them all;
 * - every "watch it run" trace prints exactly the output its steps narrate;
 * - every fill-in question asking "What does this print?" accepts what the code really prints.
 *
 * Values are formatted with the sandbox's own `inspect`, taken from
 * public/sandbox.html, so `[ 1, 2 ]` here is exactly what a learner sees.
 */

const html = readFileSync(new URL('../../public/sandbox.html', import.meta.url), 'utf8');
const inspectSrc = html.slice(html.indexOf('function inspect('), html.indexOf('function log('));
const inspect = new Function(`${inspectSrc}; return inspect;`)() as (v: unknown) => string;

interface Run { logs: string[]; error?: string; results: boolean[] }

/** Runs code like public/sandbox.html does: strict mode, tests as thunks evaluated afterwards. */
function run(code: string, tests: CodeTest[] = []): Run {
  const logs: string[] = [];
  const out = (...args: unknown[]) => logs.push(args.map((a) => inspect(a)).join(' '));
  const fakeConsole = { log: out, info: out, debug: out, warn: out, error: out };
  const body = `"use strict";\n${code}\n;return [${tests.map((t) => `function () { return (${t.assert}); }`).join(',\n')}];`;
  let thunks: (() => unknown)[] | null = null;
  let error: string | undefined;
  try {
    thunks = new Function('console', body)(fakeConsole) as () => unknown[] as unknown as (() => unknown)[];
  } catch (e) {
    error = e instanceof Error ? `${e.name}: ${e.message}` : String(e);
  }
  const results = tests.map((_, i) => {
    if (!thunks) return false;
    try { return thunks[i]!() === true; } catch { return false; }
  });
  return { logs, error, results };
}

const authored = topics.filter((t) => t.lesson);

describe('content correctness: the code does what the lesson says', () => {
  it('every code lab solution passes all of its tests, and the starter code does not', () => {
    for (const t of authored) {
      for (const a of t.lesson!.activities) {
        if (a.kind !== 'code') continue;
        const sol = run(a.solution, a.tests);
        expect(sol.error, `${t.id}/${a.id} solution threw`).toBeUndefined();
        a.tests.forEach((test, i) => expect(sol.results[i], `${t.id}/${a.id} solution fails "${test.description}"`).toBe(true));
        const starter = run(a.starterCode, a.tests);
        expect(starter.results.every(Boolean), `${t.id}/${a.id}: the starter code already passes every test`).toBe(false);
      }
    }
  });

  it('every debugging exercise: the buggy code fails a test, the fix passes all', () => {
    for (const t of authored) {
      for (const a of t.lesson!.activities) {
        if (a.kind !== 'debug') continue;
        const bug = run(a.buggyCode, a.tests);
        expect(bug.results.every(Boolean), `${t.id}/${a.id}: the buggy code passes every test`).toBe(false);
        const fix = run(a.solution, a.tests);
        expect(fix.error, `${t.id}/${a.id} solution threw`).toBeUndefined();
        a.tests.forEach((test, i) => expect(fix.results[i], `${t.id}/${a.id} fix fails "${test.description}"`).toBe(true));
      }
    }
  });

  it('every trace prints exactly what its steps narrate', () => {
    for (const t of authored) {
      for (const s of t.lesson!.sections) {
        if (s.kind !== 'trace') continue;
        const r = run(s.code);
        const printed = r.error ? [...r.logs, r.error] : r.logs;
        // The code lab adds "(line N)" to errors; narration may show it the same way.
        const narrated = s.steps.flatMap((st) => (st.out === undefined ? [] : [st.out.replace(/ \(line \d+\)$/, '')]));
        expect(narrated, `${t.id} › trace "${s.heading}"`).toEqual(printed);
      }
    }
  });

  it('every fill-in "what does this print?" accepts what the code really prints', () => {
    for (const t of authored) {
      for (const a of t.lesson!.activities) {
        if (a.kind !== 'quiz') continue;
        for (const q of a.questions) {
          // Only questions that ask for the whole output ("What does this print?").
          if (q.type !== 'fill' || q.style !== 'predict-output' || !q.code || !/^What does this print\?/.test(q.prompt)) continue;
          const r = run(q.code);
          const printed = (r.error ? [...r.logs, r.error] : r.logs).join('\n');
          const accepted = q.accept.map(normaliseAnswer);
          expect(accepted, `${t.id}/${a.id}/${q.id} prints "${printed}"`).toContain(normaliseAnswer(printed));
        }
      }
    }
  });
});
