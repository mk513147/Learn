/// <reference types="node" />
/**
 * Test kit for page labs: runs the DOM shim from public/sandbox.html in Node,
 * the way the sandbox's Worker runs it. Used by unit tests only.
 */
import { readFileSync } from 'node:fs';

const sandbox = readFileSync(new URL('../../../public/sandbox.html', import.meta.url), 'utf8');
const domSrc = sandbox.slice(sandbox.indexOf('// <page-dom>'), sandbox.indexOf('// </page-dom>'));
const inspectSrc = sandbox.slice(sandbox.indexOf('function inspect('), sandbox.indexOf('function log('));

export const inspect = new Function(`${inspectSrc}; return inspect;`)() as (v: unknown) => string;

/* eslint-disable @typescript-eslint/no-explicit-any */
type Host = {
  saved?: Record<string, string>;
  report(e: unknown): void;
  notice(kind: string, text: string): void;
  compileHandler(src: string): unknown;
  timers: { setTimeout: (...a: any[]) => number; clearTimeout: (id: number) => void; setInterval: (...a: any[]) => number; clearInterval: (id: number) => void };
};
export const pageDom = new Function(`${domSrc}; return pageDom;`)() as (host: Host) => any;

export interface PageFiles { html: string; css?: string; js?: string }
export interface PageRun {
  /** Set when the script stopped with an error. */
  error?: string;
  /** One entry per test: true when its assert returned exactly true. */
  results: boolean[];
  /** Why each failing test failed. */
  messages: string[];
  logs: string[];
  /** Errors thrown later, inside timers or event listeners. */
  asyncErrors: string[];
  notices: { kind: string; text: string }[];
  page: any;
}

const describeErr = (e: unknown) => (e instanceof Error ? `${e.name}: ${e.message}` : String(e));

/** Runs a page lab's files and DOM tests with a virtual clock, like public/sandbox.html does. */
export async function runPage(files: PageFiles, tests: { assert: string }[] = [], saved: Record<string, string> = {}): Promise<PageRun> {
  // A rejected promise that nobody handles belongs to the practice page, not to the test runner.
  const others = process.listeners('unhandledRejection');
  const mine: unknown[] = [];
  process.removeAllListeners('unhandledRejection');
  process.on('unhandledRejection', (e) => mine.push(e));
  try {
    return await run(files, tests, saved, mine);
  } finally {
    process.removeAllListeners('unhandledRejection');
    for (const l of others) process.on('unhandledRejection', l);
  }
}

async function run(files: PageFiles, tests: { assert: string }[], saved: Record<string, string>, rejected: unknown[]): Promise<PageRun> {
  const logs: string[] = [];
  const asyncErrors: string[] = [];
  const notices: { kind: string; text: string }[] = [];
  const timers = new Map<number, { at: number; seq: number; cb: unknown; args: unknown[]; every?: number }>();
  let now = 0;
  let seq = 0;
  let nextId = 1;
  const add = (cb: unknown, ms: unknown, args: unknown[], every?: boolean) => {
    const id = nextId++;
    const delay = Math.max(0, Number(ms) || 0);
    timers.set(id, { at: now + delay, seq: seq++, cb, args, every: every ? Math.max(1, delay) : undefined });
    return id;
  };
  const clear = (id: number) => { timers.delete(Number(id)); };
  const timerApi = {
    setTimeout: (cb: unknown, ms?: unknown, ...args: unknown[]) => add(cb, ms, args),
    clearTimeout: clear,
    setInterval: (cb: unknown, ms?: unknown, ...args: unknown[]) => add(cb, ms, args, true),
    clearInterval: clear,
  };
  let scopeEval: ((s: string) => unknown) | null = null;
  const page = pageDom({
    saved,
    report: (e) => asyncErrors.push(describeErr(e)),
    notice: (kind, text) => notices.push({ kind, text }),
    compileHandler: (src) => (scopeEval ? scopeEval(`(function (event) {\n${src}\n})`) : null),
    timers: timerApi,
  });
  page.load(files.html);
  const out = (...args: unknown[]) => logs.push(args.map((a) => inspect(a)).join(' '));
  const fakeConsole = { log: out, info: out, debug: out, warn: out, error: out };
  const names = Object.keys(page.globals);
  const helpers = { ...page.helpers, html: files.html, css: files.css ?? '', js: files.js ?? '', notices, logs };
  const body = `return (function () { "use strict";\n${files.js ?? ''}\n;return { tests: [${tests.map((t) => `function () { return (${t.assert}); }`).join(',\n')}], scope: function (__src) { return eval(__src); } };\n})();`;
  let thunks: (() => unknown)[] | null = null;
  let error: string | undefined;
  try {
    const fn = new Function(...names, '$t', 'console', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', body);
    const r = fn(...names.map((n) => page.globals[n]), helpers, fakeConsole, timerApi.setTimeout, clear, timerApi.setInterval, clear) as { tests: (() => unknown)[]; scope: (s: string) => unknown };
    thunks = r.tests;
    scopeEval = r.scope;
  } catch (e) {
    error = describeErr(e);
  }
  try { page.ready(); } catch (e) { asyncErrors.push(describeErr(e)); }
  const settle = () => new Promise<void>((r) => setImmediate(r));
  await settle();
  const tick = async () => {
    const [id, t] = [...timers.entries()].sort((a, b) => a[1].at - b[1].at || a[1].seq - b[1].seq)[0]!;
    now = t.at;
    if (t.every !== undefined) { t.at = now + t.every; t.seq = seq++; } else timers.delete(id);
    try { if (typeof t.cb === 'function') t.cb(...t.args); } catch (e) { asyncErrors.push(describeErr(e)); }
    await settle();
    for (const e of rejected.splice(0)) asyncErrors.push(describeErr(e));
  };
  for (let guard = 0; timers.size > 0 && guard < 5000; guard++) await tick();
  for (const e of rejected.splice(0)) asyncErrors.push(describeErr(e));
  const results: boolean[] = [];
  const messages: string[] = [];
  for (let i = 0; i < tests.length; i++) {
    if (!thunks) { results.push(false); messages.push('script failed'); continue; }
    try {
      let v = thunks[i]!();
      if (v instanceof Promise) {
        // Time goes on while a check waits.
        let open = true;
        const done = v.finally(() => { open = false; });
        done.catch(() => {});
        await settle();
        for (let guard = 0; open && timers.size > 0 && guard < 5000; guard++) await tick();
        v = open ? 'a promise that never settles' : await done;
      }
      results.push(v === true);
      messages.push(v === true ? '' : `returned ${inspect(v)}`);
    } catch (e) {
      results.push(false);
      messages.push(describeErr(e));
    }
  }
  return { error, results, messages, logs, asyncErrors, notices, page };
}
