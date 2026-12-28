/// <reference types="node" />
// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { JAVA_DOWNLOAD_PAGE } from '../../features/activities/JavaSetup';
import { topics } from '../../content/registry';
import { checkJava, runJava, type JavaRequest } from './client';

const text = (path: string) => readFileSync(join(process.cwd(), path), 'utf8');
const request: JavaRequest = { files: [{ name: 'Main.java', source: '' }], checks: [], mainClass: 'Main', input: '', timeoutMs: 1000 };

function desktop(answer: (cmd: string, args: unknown) => unknown) {
  const invoke = vi.fn(async (cmd: string, args: unknown) => answer(cmd, args));
  (window as unknown as Record<string, unknown>).__TAURI_INTERNALS__ = { invoke };
  return invoke;
}
afterEach(() => { delete (window as unknown as Record<string, unknown>).__TAURI_INTERNALS__; });

describe('java client', () => {
  it('says that the desktop app is needed when there is none', async () => {
    expect(await checkJava()).toEqual({ status: 'no-app', version: null, home: null });
  });

  it('sends the pass from the check with every run, and keeps it to itself', async () => {
    const invoke = desktop((cmd) => (cmd === 'java_check' ? { status: 'ready', version: '25', home: 'x', pass: 'secret' } : '{"status":"done"}'));
    expect(await checkJava()).toEqual({ status: 'ready', version: '25', home: 'x' });
    expect(await runJava(request)).toEqual({ kind: 'result', result: { status: 'done' } });
    expect(invoke.mock.calls[1]!.slice(0, 2)).toEqual(['java_run', { pass: 'secret', request }]);
  });

  it('tells apart no Java, a stopped program and any other problem', async () => {
    for (const [error, expected] of [['java-missing', { kind: 'missing' }], ['java-stopped', { kind: 'stopped' }], ['disk full', { kind: 'failed', message: 'disk full' }]] as const) {
      desktop(() => { throw error; });
      expect(await runJava(request)).toEqual(expected);
    }
  });
});

describe('java labs fit the desktop app', () => {
  it('the download page is on the list of addresses the app may open', () => {
    expect(text('src-tauri/capabilities/default.json')).toContain('"https://adoptium.net/*"');
    expect(JAVA_DOWNLOAD_PAGE.startsWith('https://adoptium.net/')).toBe(true);
  });

  it('the check script runs Java with the same options as the app', () => {
    const options = (s: string, start: string) => [...s.slice(s.indexOf(start)).split(']')[0]!.matchAll(/["'](-[^"']+)["']/g)].map((m) => m[1]);
    const rust = text('src-tauri/src/java.rs');
    const app = options(rust.slice(rust.indexOf('const JAVA_OPTIONS')).replace('[&str; 7]', ''), 'const');
    expect(app.length).toBeGreaterThan(3);
    expect(options(text('scripts/java-runner.mjs'), 'JAVA_OPTIONS =')).toEqual(app);
  });

  it('no lab is over the limits of the app', () => {
    for (const t of topics) for (const a of t.lesson?.activities ?? []) {
      if (a.kind !== 'java') continue;
      expect(a.starter.length + (a.support?.length ?? 0), a.id).toBeLessThanOrEqual(30);
      expect(a.tests.length, a.id).toBeLessThanOrEqual(30);
      expect(a.timeoutMs ?? 6000, a.id).toBeLessThanOrEqual(30_000);
    }
  });
});
