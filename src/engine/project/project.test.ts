/// <reference types="node" />
// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { topics } from '../../content/registry';
import type { PageActivity, ProjectActivity, Topic } from '../../content/types';
import { validateCurriculum } from '../../content/validate';
import { carryOver, pageToRun } from './carry';
import { checkProject, progressText, projectFolder, type ProjectResult, type ProjectTest } from './client';
import { gradeProject } from './grade';

const text = (path: string) => readFileSync(join(process.cwd(), path), 'utf8');
const labs = topics.flatMap((t) => (t.lesson?.activities ?? []).filter((a): a is ProjectActivity => a.kind === 'project').map((a) => ({ at: `${t.id}/${a.id}`, a })));

const activity = (more: Partial<ProjectActivity> = {}) => ({ id: 'x', kind: 'project', tests: [{ id: 'one', description: 'First' }, { id: 'two', description: 'Second' }], ...more }) as ProjectActivity;
const t = (type: string, method: string, status: ProjectTest['status'] = 'passed', message: string | null = null): ProjectTest => ({ type, method, status, message, place: null });
const result = (tests: ProjectTest[], more: Partial<ProjectResult> = {}): ProjectResult => ({ status: 'done', message: null, compileErrors: [], tests, withBug: [], startProblem: null, log: '', ...more });
const passed = (a: ProjectActivity, r: ProjectResult) => gradeProject(a, r).map((x) => x.passed);

describe('grading a project', () => {
  it('passes a check only when its test ran and passed', () => {
    expect(passed(activity(), result([t('a.BooksCheck', 'one'), t('a.BooksCheck', 'two', 'failed', 'no')]))).toEqual([true, false]);
    expect(passed(activity(), result([t('a.BooksCheck', 'one'), t('a.BooksCheck', 'two', 'skipped')]))).toEqual([true, false]);
    expect(passed(activity(), result([t('a.BooksCheck', 'one')]))).toEqual([true, false]);
  });
  it('does not take a test of the learner for a check', () => {
    expect(passed(activity(), result([t('a.MineTest', 'one'), t('a.MineTest', 'two')]))).toEqual([false, false]);
  });
  it('needs every run of a test that runs several times', () => {
    expect(passed(activity(), result([t('a.BooksCheck', 'one'), t('a.BooksCheck', 'one', 'failed'), t('a.BooksCheck', 'two')]))).toEqual([false, true]);
  });
  it('passes nothing when the project was not built or took too long', () => {
    const all = [t('a.BooksCheck', 'one'), t('a.BooksCheck', 'two')];
    for (const status of ['compile', 'timeout', 'offline', 'failed'] as const) expect(passed(activity(), result(all, { status }))).toEqual([false, false]);
  });
  it("wants enough tests of the learner's own, all passing, that notice the mistake", () => {
    const a = activity({ tests: [], ownTests: { atLeast: 2 }, bug: { description: 'wrong sum', files: [] } });
    const mine = [t('a.MineTest', 'x'), t('a.MineTest', 'y')];
    expect(passed(a, result(mine, { withBug: [t('a.MineTest', 'x', 'failed'), t('a.MineTest', 'y')] }))).toEqual([true, true]);
    expect(passed(a, result(mine, { withBug: mine }))).toEqual([true, false]);
    expect(passed(a, result(mine.slice(1)))).toEqual([false, false]);
    expect(passed(a, result([...mine, t('a.MineTest', 'z', 'failed')]))).toEqual([false, false]);
  });
});

describe('project client', () => {
  afterEach(() => { delete (window as unknown as Record<string, unknown>).__TAURI_INTERNALS__; });
  it('asks for the pass once and sends it with every command', async () => {
    const invoke = vi.fn(async (cmd: string, _args?: unknown) => {
      if (cmd === 'java_check') return { status: 'ready', version: '25', home: 'x', pass: 'secret' };
      if (cmd === 'project_check') throw 'java-stopped';
      return null;
    });
    (window as unknown as Record<string, unknown>).__TAURI_INTERNALS__ = { invoke };
    expect(await projectFolder('spring-a')).toBeNull();
    expect(await checkProject('spring-a', { checks: [], bugs: [], ownTests: false, limitMs: 1 })).toEqual({ kind: 'stopped' });
    expect(invoke.mock.calls.map((c) => c[0])).toEqual(['java_check', 'project_folder', 'project_check']);
    expect(invoke.mock.calls[2]![1]).toMatchObject({ pass: 'secret', key: 'spring-a' });
  });
  it('explains every stage in words', () => {
    for (const p of ['', 'copy', 'maven', 'download 12', 'build', 'test']) expect(progressText(p)).toMatch(/\.|…/);
    expect(progressText('download 12')).toContain('12');
  });
});

describe('project labs fit the desktop app', () => {
  it('stay below the limits of src-tauri/src/project.rs, and each has a folder of its own', () => {
    expect(labs.length).toBeGreaterThan(0);
    for (const { at, a } of labs) for (const files of [a.starter ?? [], a.checks, a.bug?.files ?? []]) {
      expect(files.length, at).toBeLessThanOrEqual(60);
      expect(files.reduce((n, f) => n + f.source.length, 0), at).toBeLessThan(500_000);
    }
    expect(new Set(labs.map(({ a }) => a.folder)).size).toBe(labs.length);
  });
  it('every command has a permission, and the web side has none for the folder window', () => {
    const allowed = text('src-tauri/capabilities/default.json');
    for (const [, name] of text('src-tauri/src/project.rs').matchAll(/#\[tauri::command[^\n]*\npub fn (\w+)/g)) expect(allowed).toContain(`"allow-${name!.replaceAll('_', '-')}"`);
    expect(allowed).not.toContain('"dialog:');
  });
});

describe('guided projects: code carried from step to step', () => {
  const page = (js: string, more: Partial<PageActivity> = {}): PageActivity => ({
    kind: 'page', id: 'x', title: 'x', brief: 'x', difficulty: 1, xp: 1, hints: [], tests: [], solutionAfterAttempts: 1,
    starter: { html: '<p></p>', js }, solution: { html: '<p></p>', js }, ...more,
  });
  const before = page('const a = 1;\n');
  const step = page('const a = 1;\n\n// Step 2\nfunction two() {\n}\n', { continues: 'x' });

  it("goes on with the learner's own code, plus only the new part", () => {
    expect(carryOver(step, before, { html: 'old', js: 'const mine = 5;' })).toEqual({ html: 'old', js: 'const mine = 5;\n\n// Step 2\nfunction two() {\n}\n' });
  });

  it("carries the learner's own HTML and CSS too, but never a locked file", () => {
    const one = page('', { starter: { html: '', css: '' }, solution: { html: '<h1>Ada</h1>', css: 'a {}\n' } });
    const two = page('', { starter: { html: '<h1>Ada</h1>', css: 'a {}\n\n/* Step 2 */\n' } });
    const own = { html: '<h1>Mine</h1>', css: 'b {}\n' };
    expect(carryOver(two, one, own)).toEqual({ html: '<h1>Mine</h1>', css: 'b {}\n\n/* Step 2 */\n' });
    expect(carryOver({ ...two, locked: ['css'] }, one, own)).toEqual({ html: '<h1>Mine</h1>', css: 'a {}\n\n/* Step 2 */\n' });
    expect(carryOver(two, one, { html: '<h1>Mine</h1>', css: ' ' })).toBe(two.starter);
  });

  it('starts from the solution when there is no code to go on with', () => {
    expect(carryOver(step, before, null)).toBe(step.starter);
    expect(carryOver(step, before, { html: '', js: '  \n' })).toBe(step.starter);
  });

  it('runs the ready-made script after the learner\'s, so line numbers stay right', () => {
    expect(pageToRun(page('mine', { pageScript: 'ready' }), { html: '', js: 'mine' }).js).toBe('mine\nready');
    const files = { html: '', js: 'mine' };
    expect(pageToRun(page('mine'), files)).toBe(files);
  });

  it('the validator refuses a step whose starter does not go on from the step before', () => {
    const topic = (starter: string) => [{ id: 'm.t', moduleId: 'm', title: 't', tier: 'core', summary: '', prerequisites: [], lesson: { objectives: [{ id: 'o', text: 'o' }], estimatedMinutes: 1, sections: [], commonMistakes: [], realWorld: [], masteryRequires: ['x'], activities: [{ ...before, tests: [{ id: 't', description: 't', assert: 'true' }] }, { ...page(starter), id: 'y', continues: 'x', tests: [{ id: 't', description: 't', assert: 'true' }] }] } }] as Topic[];
    const m = [{ id: 'm', order: 1, title: '', shortTitle: '', description: '', hue: 1 }];
    expect(validateCurriculum(m, topic('const a = 1;\n// more'))).toEqual([]);
    expect(validateCurriculum(m, topic('something else'))).toEqual(["m.t/y: the starter's js must begin with the solution of x"]);
  });
});
