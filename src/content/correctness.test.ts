/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { topics } from './registry';
import { normaliseAnswer } from '../engine/grading/grading';
import type { CodeTest } from './types';
import { pageToRun } from '../engine/project/carry';
import { runPage } from '../engine/sandbox/pageKit';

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
 * Java lessons need a JDK, so scripts/check-java.mjs (npm run check:java) checks those the same way.
 *
 * Values are formatted with the sandbox's own `inspect`, taken from
 * public/sandbox.html, so `[ 1, 2 ]` here is exactly what a learner sees.
 */

const html = readFileSync(new URL('../../public/sandbox.html', import.meta.url), 'utf8');
const inspectSrc = html.slice(html.indexOf('function inspect('), html.indexOf('function log('));
const inspect = new Function(`${inspectSrc}; return inspect;`)() as (v: unknown) => string;

interface Run { logs: string[]; error?: string; results: boolean[] }

interface Timer { id: number; at: number; seq: number; cb: unknown; args: unknown[]; every?: number }

const describe_ = (e: unknown) => (e instanceof Error ? `${e.name}: ${e.message}` : String(e));

/**
 * Runs code like public/sandbox.html does: strict mode, then waits until every
 * timer and promise job has finished, then evaluates the tests.
 * Timers use a virtual clock, so `setTimeout(fn, 1000)` runs instantly but in
 * the same order as in a real engine. An error thrown inside a timer becomes
 * an output line, like the code lab's "asynchronous error" lines.
 */
async function run(code: string, tests: CodeTest[] = []): Promise<Run> {
  const logs: string[] = [];
  const out = (...args: unknown[]) => logs.push(args.map((a) => inspect(a)).join(' '));
  const fakeConsole = { log: out, info: out, debug: out, warn: out, error: out };
  const timers = new Map<number, Timer>();
  let now = 0;
  let seq = 0;
  let nextId = 1;
  const add = (cb: unknown, ms: unknown, args: unknown[], every?: boolean) => {
    const id = nextId++;
    const delay = Math.max(0, Number(ms) || 0);
    timers.set(id, { id, at: now + delay, seq: seq++, cb, args, every: every ? Math.max(1, delay) : undefined });
    return id;
  };
  const setTimeout_ = (cb: unknown, ms?: unknown, ...args: unknown[]) => add(cb, ms, args);
  const setInterval_ = (cb: unknown, ms?: unknown, ...args: unknown[]) => add(cb, ms, args, true);
  const clear = (id: unknown) => { timers.delete(Number(id)); };
  const body = `"use strict";\n${code}\n;return [${tests.map((t) => `function () { return (${t.assert}); }`).join(',\n')}];`;
  let thunks: (() => unknown)[] | null = null;
  let error: string | undefined;
  try {
    thunks = new Function('console', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', '$printed', body)(fakeConsole, setTimeout_, clear, setInterval_, clear, logs) as (() => unknown)[];
  } catch (e) {
    error = describe_(e);
  }
  // Let every pending promise job run (setImmediate fires only after the microtask queue is empty).
  const settle = () => new Promise<void>((r) => setImmediate(r));
  await settle();
  for (let guard = 0; timers.size > 0 && guard < 5000; guard++) {
    const t = [...timers.values()].sort((a, b) => a.at - b.at || a.seq - b.seq)[0]!;
    now = t.at;
    if (t.every !== undefined) { t.at = now + t.every; t.seq = seq++; } else timers.delete(t.id);
    try { if (typeof t.cb === 'function') t.cb(...t.args); } catch (e) { logs.push(describe_(e)); }
    await settle();
  }
  const results = tests.map((_, i) => {
    if (!thunks) return false;
    try { return thunks[i]!() === true; } catch { return false; }
  });
  return { logs, error, results };
}

const authored = topics.filter((t) => t.lesson);

describe('content correctness: the code does what the lesson says', () => {
  it('every code lab solution passes all of its tests, and the starter code does not', async () => {
    for (const t of authored) {
      for (const a of t.lesson!.activities) {
        if (a.kind !== 'code') continue;
        const sol = await run(a.solution, a.tests);
        expect(sol.error, `${t.id}/${a.id} solution threw`).toBeUndefined();
        a.tests.forEach((test, i) => expect(sol.results[i], `${t.id}/${a.id} solution fails "${test.description}"`).toBe(true));
        const starter = await run(a.starterCode, a.tests);
        expect(starter.results.every(Boolean), `${t.id}/${a.id}: the starter code already passes every test`).toBe(false);
      }
    }
  }, 60_000);

  it('every page lab: the solution passes every script check without errors; the starter fails a check', async () => {
    // Style and layout checks need a real browser: npm run check:page-labs measures those.
    for (const t of authored) {
      for (const a of t.lesson!.activities) {
        if (a.kind !== 'page') continue;
        const scripted = a.tests.filter((x): x is Extract<typeof x, { assert: string }> => 'assert' in x);
        const sol = await runPage(pageToRun(a, a.solution), scripted, a.savedData);
        expect(sol.error, `${t.id}/${a.id} solution script threw`).toBeUndefined();
        expect(sol.asyncErrors, `${t.id}/${a.id} solution errors later`).toEqual([]);
        scripted.forEach((test, i) => expect(sol.results[i], `${t.id}/${a.id} solution fails "${test.description}": ${sol.messages[i]}`).toBe(true));
        const starter = await runPage(pageToRun(a, a.starter), scripted, a.savedData);
        const measuredInBrowser = a.tests.length > scripted.length;
        expect(starter.results.every(Boolean) && !measuredInBrowser, `${t.id}/${a.id}: the starter files already pass every check`).toBe(false);
      }
    }
  }, 60_000);

  it('every debugging exercise: the buggy code fails a test, the fix passes all', async () => {
    for (const t of authored) {
      for (const a of t.lesson!.activities) {
        if (a.kind !== 'debug') continue;
        const bug = await run(a.buggyCode, a.tests);
        expect(bug.results.every(Boolean), `${t.id}/${a.id}: the buggy code passes every test`).toBe(false);
        const fix = await run(a.solution, a.tests);
        expect(fix.error, `${t.id}/${a.id} solution threw`).toBeUndefined();
        a.tests.forEach((test, i) => expect(fix.results[i], `${t.id}/${a.id} fix fails "${test.description}"`).toBe(true));
      }
    }
  }, 60_000);

  it('every trace prints exactly what its steps narrate', async () => {
    for (const t of authored) {
      for (const s of t.lesson!.sections) {
        if (s.kind !== 'trace' || s.language === 'java') continue; // Java: npm run check:java
        const r = await run(s.code);
        const printed = r.error ? [...r.logs, r.error] : r.logs;
        // The code lab adds "(line N)" to errors; narration may show it the same way.
        const narrated = s.steps.flatMap((st) => (st.out === undefined ? [] : [st.out.replace(/ \(line \d+\)$/, '')]));
        expect(narrated, `${t.id} › trace "${s.heading}"`).toEqual(printed);
      }
    }
  }, 60_000);

  it('every fill-in "what does this print?" accepts what the code really prints', async () => {
    for (const t of authored) {
      for (const a of t.lesson!.activities) {
        if (a.kind !== 'quiz') continue;
        for (const q of a.questions) {
          // Only questions that ask for the whole output ("What does this print?").
          if (q.type !== 'fill' || q.style !== 'predict-output' || !q.code || !/^What does this print\?/.test(q.prompt)) continue;
          if (q.codeLanguage !== undefined && q.codeLanguage !== 'js') continue;
          const r = await run(q.code);
          const printed = (r.error ? [...r.logs, r.error] : r.logs).join('\n');
          const accepted = q.accept.map(normaliseAnswer);
          expect(accepted, `${t.id}/${a.id}/${q.id} prints "${printed}"`).toContain(normaliseAnswer(printed));
        }
      }
    }
  }, 60_000);
});
