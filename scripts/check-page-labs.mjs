#!/usr/bin/env node
/**
 * Proves every page lab in a real browser engine (the installed Microsoft Edge,
 * the same engine as WebView2): its solution passes every check, and its
 * starter files fail at least one. Style and layout checks can only be
 * measured by a real browser, so `npm test` cannot do this part.
 *
 *   npm run check:page-labs                  every page lab
 *   npm run check:page-labs -- fe.flexbox    only topics whose id starts with this
 *
 * Builds the small harness page into a temporary folder (a few seconds) and serves it on a
 * free port. The lessons come from load-content.mjs.
 */
import { copyFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build, preview } from 'vite';
import { chromium } from 'playwright-core';
import { loadContent } from './load-content.mjs';

const filters = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const verbose = process.argv.includes('--verbose');
const t0 = Date.now();
const trace = (m) => { if (verbose) console.log(`[${((Date.now() - t0) / 1000).toFixed(1)}s] ${m}`); };

const dir = mkdtempSync(join(tmpdir(), 'odyssey-page-labs-'));
await build({ logLevel: 'error', build: { outDir: dir, emptyOutDir: true, rolldownOptions: { input: 'scripts/page-lab-harness.html' } } });
// Beside sandbox.html, which the page looks for in its own folder.
copyFileSync(join(dir, 'scripts', 'page-lab-harness.html'), join(dir, 'page-lab-harness.html'));
const server = await preview({ logLevel: 'error', build: { outDir: dir }, preview: { port: 0, host: '127.0.0.1', strictPort: false } });
const base = server.resolvedUrls.local[0];
trace(`harness built and served at ${base}`);
let failed = 0;
let checked = 0;
let browser;
try {
  const { topics, pageToRun } = await loadContent();
  trace('lessons loaded');
  const labs = topics.flatMap((t) => (t.lesson?.activities ?? [])
    .filter((a) => a.kind === 'page' && (filters.length === 0 || filters.some((f) => t.id.startsWith(f))))
    .map((a) => ({ topic: t.id, a })));
  if (labs.length === 0) {
    console.log('No page labs match.');
  } else {
    browser = await chromium.launch({ channel: 'msedge', headless: true });
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    const consoleErrors = [];
    page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
    page.on('pageerror', (e) => consoleErrors.push(e.message));
    await page.goto(`${base}page-lab-harness.html`);
    await page.waitForFunction(() => window.harnessReady === true, null, { timeout: 30_000 });
    trace('harness ready');
    consoleErrors.length = 0; // the harness page's own loading (its favicon) is not part of any lab
    for (const { topic, a } of labs) {
      checked++;
      const problems = [];
      const sol = await page.evaluate(([files, tests, saved]) => window.checkLab(files, tests, saved), [pageToRun(a, a.solution), a.tests, a.savedData]);
      if (sol.status !== 'done') problems.push(`solution: run status ${sol.status}`);
      if (sol.error) problems.push(`solution: ${sol.error.name}: ${sol.error.message}`);
      for (const e of sol.asyncErrors) problems.push(`solution: ${e.name}: ${e.message}`);
      sol.results.forEach((r, i) => { if (!r.passed) problems.push(`solution fails "${a.tests[i].description}": ${r.message}`); });
      const start = await page.evaluate(([files, tests, saved]) => window.checkLab(files, tests, saved), [pageToRun(a, a.starter), a.tests, a.savedData]);
      if (start.results.every((r) => r.passed)) problems.push('the starter files already pass every check');
      const n = consoleErrors.splice(0);
      for (const e of n) problems.push(`console error: ${e}`);
      if (problems.length) {
        failed++;
        console.log(`✗ ${topic}/${a.id}\n    ${problems.join('\n    ')}`);
      } else {
        console.log(`✓ ${topic}/${a.id}  (starter fails ${start.results.filter((r) => !r.passed).length}/${a.tests.length})`);
        if (verbose) start.results.forEach((r, i) => { if (!r.passed) console.log(`      starter: ${a.tests[i].description}: ${r.message}`); });
      }
    }
  }
} finally {
  await browser?.close();
  await server.close();
  rmSync(dir, { recursive: true, force: true });
}
console.log(`\n${checked - failed}/${checked} page labs correct`);
process.exit(failed ? 1 : 0);
