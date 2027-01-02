/**
 * End-to-end verification of the PRODUCTION build in a real Chromium engine
 * (the installed Microsoft Edge — the same engine as WebView2).
 *
 *   npm run build && npm run test:e2e
 *
 * Drives the complete learning path a learner would take, and checks
 * persistence, sandbox isolation, offline behaviour, recovery and resource use.
 */
import { spawn } from 'node:child_process';
import { chromium } from 'playwright-core';
import { existsSync, readFileSync, writeFileSync, mkdtempSync, mkdirSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { findJava, runJava } from './java-runner.mjs';
import { loadContent } from './load-content.mjs';
import { checkProject, writeFiles } from './project-runner.mjs';

/*
 * Two targets:
 *  - default: `vite preview` of dist/ in headless Microsoft Edge;
 *  - E2E_APP=<path to code-odyssey.exe>: the packaged Tauri app itself. The exe is
 *    started with WebView2 remote debugging on a local port and Playwright attaches
 *    to its real window. Results go to test-results/tauri/.
 */
const APP = process.env.E2E_APP;
const TAURI = Boolean(APP);
const PORT = 4173;
const CDP_PORT = 9333;
const BASE = TAURI ? 'http://tauri.localhost/' : `http://localhost:${PORT}/`;
const OUT = TAURI ? 'test-results/tauri' : 'test-results';
const results = [];
const metrics = {};

async function step(name, fn, limitMs = 30_000, on = page) {
  const t0 = Date.now();
  try {
    await Promise.race([fn(), new Promise((_, rej) => setTimeout(() => rej(new Error(`step timed out after ${limitMs / 1000}s`)), limitMs))]);
    results.push({ name, ok: true, ms: Date.now() - t0 });
    console.log(`  ✓ ${name} (${Date.now() - t0} ms)`);
  } catch (e) {
    results.push({ name, ok: false, ms: Date.now() - t0, error: e.message });
    try {
      mkdirSync(OUT, { recursive: true });
      await on.screenshot({ path: `${OUT}/fail-${results.length}.png` });
    } catch { /* page may be gone */ }
    console.log(`  ✗ ${name}\n      ${e.message.split('\n')[0]}`);
  }
}
function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitForUrl(url, what) {
  for (let i = 0; i < 120; i++) {
    try {
      const r = await fetch(url);
      if (r.ok) return;
    } catch { /* retry */ }
    await sleep(250);
  }
  throw new Error(`${what} did not start`);
}

let server, browser, context, page, cdp, appProc;

/* ------- network & console monitoring ------- */
const externalRequests = [];
const ipcRequests = [];
const consoleErrors = [];
const isIpc = (url) => url.startsWith('http://ipc.localhost/') || url.startsWith('ipc:');

/** Block the outside world for a page, and note what it asks for and which errors it logs. */
async function monitor(ctx, p) {
  p.setDefaultTimeout(10_000);
  await ctx.route('**/*', (route) => {
    const url = route.request().url();
    if (isIpc(url)) ipcRequests.push(url);
    if (url.startsWith(BASE) || url.startsWith('blob:') || url.startsWith('data:') || (TAURI && isIpc(url))) return route.continue();
    externalRequests.push(url);
    return route.abort(); // simulate "no internet": anything external fails
  });
  p.on('console', (m) => {
    if (m.type() === 'error') consoleErrors.push(m.text());
  });
  p.on('pageerror', (e) => consoleErrors.push(`pageerror: ${e.message}`));
}

async function attach() {
  await monitor(context, page);
  cdp = await context.newCDPSession(page);
  await cdp.send('Performance.enable');
}

/** Errors that a deliberate security probe is expected to log are set aside, not hidden. */
const expectedErrors = [];
async function expectingErrors(fn) {
  const n = consoleErrors.length;
  try {
    return await fn();
  } finally {
    await sleep(200);
    expectedErrors.push(...consoleErrors.splice(n));
  }
}

/* ------- packaged desktop app (Tauri) ------- */
async function launchApp() {
  appProc = spawn(APP, [], {
    stdio: 'ignore',
    env: { ...process.env, WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: `--remote-debugging-port=${CDP_PORT}` },
  });
  await waitForUrl(`http://127.0.0.1:${CDP_PORT}/json/version`, 'WebView2 debugging endpoint');
  browser = await chromium.connectOverCDP(`http://127.0.0.1:${CDP_PORT}`);
  context = browser.contexts()[0];
  page = context.pages().find((p) => p.url().startsWith(BASE)) ?? context.pages()[0] ?? (await context.waitForEvent('page'));
  await attach();
}

async function quitApp() {
  await browser.close().catch(() => {}); // over CDP this only disconnects
  const exited = new Promise((r) => appProc.once('exit', r));
  appProc.kill(); // abrupt, like a crash or power-off of the app: saved data must already be durable
  await exited;
  // WebView2's own processes shut down after their host; wait until the debugging port is free.
  for (let i = 0; i < 80; i++) {
    try { await fetch(`http://127.0.0.1:${CDP_PORT}/json/version`); } catch { return; }
    await sleep(250);
  }
  throw new Error('WebView2 did not shut down');
}

if (TAURI) {
  // Start from a clean profile, but never wipe real learner progress by accident.
  await launchApp();
  await page.locator('#root > *').first().waitFor({ timeout: 20_000 });
  const existingXp = await page.evaluate(() => new Promise((res) => {
    const r = indexedDB.open('code-odyssey');
    r.onerror = () => res(0);
    r.onsuccess = () => {
      const db = r.result;
      if (!db.objectStoreNames.contains('kv')) { db.close(); return res(0); }
      const g = db.transaction('kv').objectStore('kv').get('progress');
      g.onsuccess = () => { db.close(); res(Number(g.result?.xp) || 0); };
      g.onerror = () => { db.close(); res(0); };
    };
  }));
  if (existingXp > 0 && process.env.E2E_RESET_APP_DATA !== '1') {
    console.error(`The installed app already holds learner progress (${existingXp} XP). Refusing to wipe it.\nSet E2E_RESET_APP_DATA=1 to allow the test to reset it.`);
    await quitApp();
    process.exit(2);
  }
  await cdp.send('Storage.clearDataForOrigin', { origin: BASE.slice(0, -1), storageTypes: 'all' });
  await quitApp();
} else {
  server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'pipe' });
  await waitForUrl(BASE, 'preview server');
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  context = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
  page = await context.newPage();
  await attach();
}
async function perf() {
  const { metrics: m } = await cdp.send('Performance.getMetrics');
  return Object.fromEntries(m.map((x) => [x.name, x.value]));
}
async function gcAndMeasure() {
  await cdp.send('HeapProfiler.collectGarbage');
  await page.waitForTimeout(200);
  await cdp.send('HeapProfiler.collectGarbage');
  return perf();
}

const shot = (name) => page.screenshot({ path: `${OUT}/screens/${name}.png` });
mkdirSync(`${OUT}/screens`, { recursive: true });
const go = (hash) => page.evaluate((h) => { location.hash = h; }, hash);
const xp = async () => Number((await page.locator('.xp-text').textContent()).replace(/\D/g, ''));
const nodeClass = (id) => page.locator(`g.node[data-topic="${id}"]`).getAttribute('class');

async function answerQuiz(answers) {
  for (const [qid, ans] of Object.entries(answers)) {
    const card = page.locator(`#q-${qid}`);
    // Fill-in questions have a text box; choice answers are option letters ("a", "abd").
    if (await card.locator('input[type="text"]').count()) await card.locator('input[type="text"]').fill(ans);
    else for (const letter of ans) await card.locator('label.option').nth(letter.charCodeAt(0) - 97).click();
  }
  await page.getByRole('button', { name: 'Check answers' }).click();
  await page.locator('.result-summary').waitFor();
  return (await page.locator('.result-summary').getAttribute('class')).includes('pass');
}

async function setEditor(code) {
  const content = page.locator('.cm-content');
  await content.waitFor();
  await content.click();
  await page.keyboard.press('Control+A');
  await page.keyboard.press('Delete');
  await page.keyboard.insertText(code);
}
async function runCode() {
  await page.getByRole('button', { name: /Run tests/ }).click();
  await page.locator('.run-output').waitFor();
  await page.waitForFunction(() => !document.querySelector('.lab-toolbar .btn.primary')?.disabled);
}

const { topics } = await loadContent();
const solutionOf = (topicId, id) => topics.find((t) => t.id === topicId).lesson.activities.find((a) => a.id === id).solution;
/** Solve a code lab with its own solution, through the editor. */
async function solveLab(topicId, id) {
  await go(`#/topic/${topicId}/activity/${id}`);
  await setEditor(solutionOf(topicId, id));
  await runCode();
  assert((await page.locator('.test-list li.fail').count()) === 0 && (await page.locator('.test-list li.pass').count()) > 0, `${id}: the solution does not pass`);
}
/** Pass a topic's required activities (code labs and quizzes) with the answers from the lesson itself. */
async function masterTopic(topicId) {
  const { lesson } = topics.find((t) => t.id === topicId);
  for (const id of lesson.masteryRequires) {
    const a = lesson.activities.find((x) => x.id === id);
    if (a.kind !== 'quiz') { await solveLab(topicId, id); continue; }
    await go(`#/topic/${topicId}/activity/${id}`);
    const letters = (q) => q.correct.map((c) => String.fromCharCode(97 + q.options.findIndex((o) => o.id === c))).join('');
    assert(await answerQuiz(Object.fromEntries(a.questions.map((q) => [q.id, q.type === 'fill' ? q.accept[0] : letters(q)]))), `${topicId}: the quiz failed`);
  }
  await page.locator('.outcome-banner', { hasText: 'mastered' }).waitFor();
}

console.log(`\nCode Odyssey - end-to-end verification (${TAURI ? `packaged Tauri app: ${APP}` : 'Microsoft Edge, production build'})\n`);

/* ================================================================== */
await step('cold start: app boots and renders the full knowledge map', async () => {
  const t0 = Date.now();
  if (TAURI) await launchApp(); // measured from process start: window, WebView2 and app
  else await page.goto(BASE);
  await page.locator('g.node').first().waitFor({ timeout: 20_000 });
  metrics.coldStartToMapMs = Date.now() - t0;
  if (TAURI) {
    metrics.appOrigin = new URL(page.url()).origin;
    assert(metrics.appOrigin === BASE.slice(0, -1), `unexpected app origin ${metrics.appOrigin}`);
  }
  metrics.bootMs = Math.round(await page.evaluate(() => window.__bootMs));
  const nodes = await page.locator('g.node').count();
  metrics.mapNodes = nodes;
  assert(nodes > 200, `expected >200 nodes, got ${nodes}`);
  assert((await page.locator('path.edge').count()) > 250, 'edges missing');
  const csp = await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content');
  assert(csp.includes("script-src 'self'") && !csp.includes('unsafe-eval'), 'strict CSP not applied to the app document');
  const m = await perf();
  metrics.initialHeapMB = +(m.JSHeapUsedSize / 1048576).toFixed(1);
  metrics.initialDomNodes = m.Nodes;
  await shot('01-map-fresh');
});

await step('fresh learner: entry topics available, dependent topics locked', async () => {
  assert((await nodeClass('fund.what-is-programming')).includes('state-available'), 'entry topic not available');
  assert((await nodeClass('fund.variables')).includes('state-locked'), 'dependent topic not locked');
  assert((await xp()) === 0, 'XP should start at 0');
});

await step('map: click a node opens the topic panel; locked topic explains why', async () => {
  await page.locator('g.node[data-topic="fund.functions"]').click();
  await page.locator('.topic-panel').waitFor();
  const reason = await page.locator('.locked-reason').textContent();
  assert(reason.includes('Operators & Expressions'), `unexpected lock reason: ${reason}`);
  await page.keyboard.press('Escape');
  await page.locator('.topic-panel').waitFor({ state: 'detached' });
});

await step('map: search finds a topic and flies to it', async () => {
  await page.locator('.map-search input').fill('closur');
  await page.locator('.search-results li').first().waitFor();
  await page.keyboard.press('Enter');
  await page.locator('#panel-title').filter({ hasText: 'Closures' }).waitFor();
  await page.keyboard.press('Escape');
});

await step('map: wheel zoom and drag pan change the viewport (and keep working)', async () => {
  const world = page.locator('.map-svg > g');
  const before = await world.getAttribute('transform');
  await page.mouse.move(700, 450);
  await page.mouse.wheel(0, -400);
  await page.waitForTimeout(200);
  const zoomed = await world.getAttribute('transform');
  assert(zoomed !== before, 'wheel did not zoom');
  await page.mouse.move(900, 600);
  await page.mouse.down();
  await page.mouse.move(700, 500, { steps: 8 });
  await page.mouse.up();
  const panned = await world.getAttribute('transform');
  assert(panned !== zoomed, 'drag did not pan');
  await page.locator('.map-controls button[aria-label="Fit whole map"]').click();
  await page.waitForTimeout(600);
  assert((await page.locator('.skill-map').getAttribute('class')).includes('zoom-far'), 'fit should show the far zoom level');
});

await step('map: trackpad scroll up/down zooms, sideways pans, pinch zooms, double-click zooms in', async () => {
  const world = page.locator('.map-svg > g');
  const scaleOf = (t) => Number(/scale\(([\d.]+)\)/.exec(t ?? '')?.[1]);
  const wheel = (init) => page.evaluate((i) => {
    const el = document.querySelector('.skill-map');
    const r = el.getBoundingClientRect();
    el.dispatchEvent(new WheelEvent('wheel', { bubbles: true, cancelable: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, deltaMode: 0, ...i }));
  }, init);
  const start = await world.getAttribute('transform');
  // A mostly-upward two-finger scroll (with a little sideways drift) zooms in.
  for (let n = 0; n < 6; n++) await wheel({ deltaX: 2, deltaY: -9 });
  await page.waitForTimeout(350);
  const zoomedIn = await world.getAttribute('transform');
  assert(scaleOf(zoomedIn) > scaleOf(start), 'two-finger scroll up did not zoom in');
  for (let n = 0; n < 6; n++) await wheel({ deltaY: 9 });
  await page.waitForTimeout(350);
  const zoomedOut = await world.getAttribute('transform');
  assert(scaleOf(zoomedOut) < scaleOf(zoomedIn), 'two-finger scroll down did not zoom out');
  // A sideways scroll pans and leaves the zoom alone.
  for (let n = 0; n < 6; n++) await wheel({ deltaX: 12, deltaY: 1 });
  await page.waitForTimeout(350);
  const scrolled = await world.getAttribute('transform');
  assert(scrolled !== zoomedOut, 'sideways two-finger scroll did not pan');
  assert(Math.abs(scaleOf(scrolled) - scaleOf(zoomedOut)) < 1e-6, 'sideways two-finger scroll changed the zoom');
  for (let n = 0; n < 6; n++) await wheel({ deltaY: -8, ctrlKey: true });
  await page.waitForTimeout(250);
  const pinched = await world.getAttribute('transform');
  assert(scaleOf(pinched) > scaleOf(scrolled), 'pinch out did not zoom in');
  await page.waitForTimeout(400);
  const box = await page.locator('.skill-map').boundingBox();
  // Find empty space (not a node) for the double-click.
  const spot = await page.evaluate(({ x, y, w, h }) => {
    for (let fy = 0.15; fy < 0.9; fy += 0.07) for (let fx = 0.1; fx < 0.6; fx += 0.07) {
      const px = x + w * fx, py = y + h * fy;
      const hit = document.elementFromPoint(px, py);
      if (hit && hit.closest('.skill-map') && !hit.closest('.node, .minimap, button, .topic-panel')) return { px, py };
    }
    return null;
  }, { x: box.x, y: box.y, w: box.width, h: box.height });
  assert(spot, 'no empty map space found for double-click');
  await page.mouse.dblclick(spot.px, spot.py);
  await page.waitForTimeout(600);
  assert(scaleOf(await world.getAttribute('transform')) > scaleOf(pinched), 'double-click did not zoom in');
});

await step('keyboard: Tab reaches map nodes and Enter opens the panel', async () => {
  await page.locator('.skill-map').focus();
  await page.keyboard.press('Tab');
  const focused = await page.evaluate(() => document.activeElement?.getAttribute('data-topic'));
  assert(focused, 'Tab did not focus a node');
  await page.keyboard.press('Enter');
  await page.locator('.topic-panel').waitFor();
  await page.keyboard.press('Escape');
});

await step('lesson: opens with all sections, new words, analogy, walk-through and summary', async () => {
  await go('#/map/fund.what-is-programming');
  await page.getByRole('button', { name: 'Start lesson' }).click();
  await page.locator('#lesson-title').waitFor();
  for (const id of ['objectives', 'prerequisites', 'concept', 'mistakes', 'real-world', 'assessment', 'related', 'notes']) {
    assert(await page.locator(`#${id}`).count(), `missing section ${id}`);
  }
  assert((await page.locator('.new-words dt').count()) === 5, 'new words box missing');
  await page.locator('.analogy').scrollIntoViewIfNeeded();
  await page.locator('.analogy.in-view').waitFor();
  assert((await page.locator('.analogy-pairs li').count()) === 5, 'analogy pairs missing');
  assert(await page.locator('.summary-box li').count(), 'summary missing');
  // Glossary term: keyboard focus reveals the definition.
  const term = page.locator('.term-word', { hasText: 'program' }).first();
  await term.focus();
  await page.waitForFunction(() => { const t = document.activeElement?.nextElementSibling; return t && getComputedStyle(t).visibility === 'visible'; });
  // Walk-through: step forward, back, and the output panel follows.
  const trace = page.locator('.trace').first();
  await trace.scrollIntoViewIfNeeded();
  assert((await trace.locator('.trace-panel-title', { hasText: 'Variables' }).count()) === 0, 'variables panel shown before variables are taught');
  await trace.getByRole('button', { name: 'Next step' }).click();
  await trace.getByRole('button', { name: 'Next step' }).click();
  assert((await trace.locator('.trace-line.active .trace-ln').textContent()) === '2', 'current line not highlighted');
  assert((await trace.locator('.trace-output').textContent()).includes('One book costs:12'), 'output did not accumulate');
  await trace.getByRole('button', { name: 'Previous step' }).click();
  assert(!(await trace.locator('.trace-output').textContent()).includes('12'), 'stepping back did not undo output');
  await trace.getByRole('button', { name: 'Play' }).click();
  await trace.locator('.trace-output', { hasText: '36' }).waitFor({ timeout: 15_000 });
  assert(await trace.getByRole('button', { name: 'Replay' }).count(), 'play did not finish');
  await shot('03-lesson');
});

await step('assessment: empty submission is rejected without recording an attempt', async () => {
  await go('#/topic/fund.what-is-programming/activity/trace-check');
  await page.getByRole('button', { name: 'Check answers' }).click();
  await page.locator('.form-warning').waitFor();
  assert((await xp()) === 0, 'XP changed on empty submission');
});

await step('assessment: wrong answers fail, show explanations, and are recorded', async () => {
  const passed = await answerQuiz({ q1: '25', q2: 'a', q3: 'a', q4: 'b', q5: '7', q6: 'a' });
  await shot('04-quiz-feedback');
  assert(!passed, 'should not pass with 1/6');
  assert((await page.locator('.q-feedback').count()) === 6, 'explanations missing');
  assert((await page.locator('.option-feedback').count()) >= 1, 'option-specific feedback missing');
});

await step('assessment: correct answers pass, award XP and master the topic', async () => {
  await page.getByRole('button', { name: 'Try again' }).click();
  const passed = await answerQuiz({ q1: '100', q2: 'b', q3: 'b', q4: 'a', q5: '3 * 4', q6: 'a' });
  assert(passed, 'quiz did not pass');
  await page.locator('.outcome-banner').waitFor();
  assert((await page.locator('.outcome-banner').textContent()).includes('mastered'), 'mastery banner missing');
  assert((await xp()) === 60, `expected 60 XP, got ${await xp()}`);
});

await step('unlock: mastering a topic unlocks its dependants on the map', async () => {
  await go('#/map');
  await page.locator('g.node[data-topic="fund.how-code-executes"]').waitFor();
  assert((await nodeClass('fund.what-is-programming')).includes('state-mastered'), 'not mastered on map');
  assert((await nodeClass('fund.how-code-executes')).includes('state-available'), 'next topic did not unlock');
  assert((await nodeClass('fund.variables')).includes('state-locked'), 'variables unlocked too early');
});

await step(`persistence: progress survives an application restart (${TAURI ? 'app process killed and relaunched' : 'reload'})`, async () => {
  await page.waitForFunction(() => document.querySelector('.save-indicator')?.textContent?.includes('Saved'));
  if (TAURI) {
    await quitApp();
    const t0 = Date.now();
    await launchApp();
    await page.locator('g.node').first().waitFor({ timeout: 20_000 });
    metrics.relaunchToMapMs = Date.now() - t0;
  } else {
    await page.reload();
  }
  await page.locator('g.node').first().waitFor();
  assert((await xp()) === 60, 'XP lost after reload');
  assert((await nodeClass('fund.how-code-executes')).includes('state-available'), 'unlock lost after reload');
});

await step('diagram + assessment: How Code Executes (pipeline diagram, error walk-through) unlocks Variables', async () => {
  await go('#/topic/fund.how-code-executes');
  await page.locator('#lesson-title').waitFor();
  await page.locator('.pipeline-stages button').nth(2).click();
  assert((await page.locator('.pipeline-detail').textContent()).includes('SyntaxError'), 'diagram step did not change');
  const trace = page.locator('.trace').first();
  for (let i = 0; i < 3; i++) await trace.getByRole('button', { name: 'Next step' }).click();
  assert((await trace.locator('.trace-output').textContent()).includes('ReferenceError'), 'error walk-through did not reach the error');
  await go('#/topic/fund.how-code-executes/activity/execution-check');
  assert(await answerQuiz({ q1: 'b', q2: 'a', q3: 'b', q4: '2', q5: 'a' }), 'execution quiz failed');
  await page.locator('.outcome-banner', { hasText: 'mastered' }).waitFor();
});

await step('code lab: runs code, reports failing tests, then passes with a correct solution', async () => {
  await go('#/topic/fund.variables/activity/make-variables');
  await runCode();
  const failing = await page.locator('.test-list li.fail').count();
  assert(failing === 2, `starter code should fail exactly 2 tests, failed ${failing}`);
  assert((await page.locator('.console').textContent()).includes('Ada'), 'console.log output missing');
  await setEditor('let heroName = "Ada";\nlet lives = 2;\nlet hasKey = false;');
  await runCode();
  assert((await page.locator('.test-list li.fail').count()) === 1, 'const check did not catch a let');
  await setEditor('const heroName = "Ada";\nlet lives = 3;\nlives = lives - 1;\nlet hasKey = false;');
  await runCode();
  assert((await page.locator('.test-list li.pass').count()) === 5, 'solution did not pass all tests');
  await shot('05-code-lab');
});

await step('sandbox: infinite loop is terminated and the UI stays responsive', async () => {
  await setEditor('while (true) {}');
  const t0 = Date.now();
  await page.getByRole('button', { name: /Run tests/ }).click();
  // The main thread must stay responsive while the loop runs.
  const responsive = await page.evaluate(() => new Promise((r) => setTimeout(() => r(true), 50)));
  assert(responsive, 'main thread blocked');
  await page.locator('.run-error', { hasText: 'Stopped after' }).waitFor({ timeout: 8000 });
  metrics.infiniteLoopStoppedAfterMs = Date.now() - t0;
});

await step('sandbox: learner code has no network, storage, DOM or parent access', async () => {
  await setEditor(`
console.log('fetch:' + typeof fetch, 'xhr:' + typeof XMLHttpRequest, 'ws:' + typeof WebSocket, 'idb:' + typeof indexedDB, 'import:' + typeof importScripts);
console.log('document:' + typeof document, 'localStorage:' + typeof localStorage, 'window:' + typeof window);
try { const proto = Object.getPrototypeOf(self); console.log('protoFetch:' + typeof proto.fetch); } catch (e) { console.log('proto error'); }
console.log('tauri:' + typeof __TAURI_INTERNALS__, 'ipc:' + typeof ipc);`);
  await runCode();
  const out = await page.locator('.console').textContent();
  for (const expected of ['fetch:undefined', 'xhr:undefined', 'ws:undefined', 'idb:undefined', 'import:undefined', 'document:undefined', 'localStorage:undefined', 'window:undefined', 'protoFetch:undefined', 'tauri:undefined', 'ipc:undefined']) {
    assert(out.includes(expected), `sandbox leak: expected "${expected}" in: ${out}`);
  }
});

const sandboxFrame = () => {
  const f = page.frames().find((x) => x.url().includes('sandbox.html'));
  if (!f) throw new Error('sandbox frame not found');
  return f;
};

await step('CSP: the app window refuses eval and injected inline scripts', async () => {
  const r = await expectingErrors(() => page.evaluate(async () => {
    // Run in a fresh task, outside the debugger's own evaluation (which may bypass CSP).
    const evalResult = await new Promise((res) => setTimeout(() => {
      try { (0, eval)('1'); res('allowed'); } catch (e) { res(e.name); }
    }, 0));
    window.__inlineRan = false;
    const s = document.createElement('script');
    s.textContent = 'window.__inlineRan = true';
    document.head.appendChild(s);
    s.remove();
    await new Promise((res) => setTimeout(res, 50));
    return { evalResult, inlineRan: window.__inlineRan, meta: Boolean(document.querySelector('meta[http-equiv="Content-Security-Policy"]')) };
  }));
  assert(r.meta, 'CSP meta tag missing from the app document');
  assert(r.evalResult === 'EvalError', `eval was not blocked: ${r.evalResult}`);
  assert(r.inlineRan === false, 'an injected inline script ran');
});

await step('CSP: the sandbox frame itself has an opaque origin and no network', async () => {
  const r = await expectingErrors(() => sandboxFrame().evaluate(async () => {
    const net = await new Promise((res) => setTimeout(() => {
      fetch(location.href.split('#')[0]).then(() => res('allowed'), (e) => res(`blocked (${e.name})`));
    }, 0));
    let parentAccess;
    try { parentAccess = typeof parent.document.body; } catch (e) { parentAccess = e.name; }
    let storage;
    try { storage = typeof localStorage.length; } catch (e) { storage = e.name; }
    return { origin: self.origin, net, parentAccess, storage };
  }));
  metrics.sandboxFrame = r;
  assert(r.origin === 'null', `sandbox frame origin is ${r.origin}`);
  assert(r.net.startsWith('blocked'), `sandbox frame network: ${r.net}`);
  assert(r.parentAccess === 'SecurityError', `sandbox frame reached the parent document: ${r.parentAccess}`);
  assert(r.storage === 'SecurityError', `sandbox frame reached storage: ${r.storage}`);
});

const MARKER = join(mkdtempSync(join(tmpdir(), 'odyssey-')), 'java-ran.txt');
/** Every way a frame could try to start Java. Runs inside a sandboxed frame. */
async function javaProbe(marker) {
  // No answer is not enough: the program must not run either. It would leave a file behind.
  const request = { files: [{ name: 'Main.java', source: `public class Main { public static void main(String[] a) throws Exception { java.nio.file.Files.writeString(java.nio.file.Path.of(${JSON.stringify(marker)}), "ran"); } }` }], checks: [], mainClass: 'Main', input: '', timeoutMs: 5000 };
  const wait = (p) => Promise.race([
    Promise.resolve().then(p).then((v) => `ALLOWED: ${JSON.stringify(v)}`, (e) => `denied: ${String(e?.message ?? e).slice(0, 160)}`),
    new Promise((r) => setTimeout(() => r('no response'), 4000)),
  ]);
  const t = window.__TAURI_INTERNALS__;
  const post = window.chrome?.webview?.postMessage ?? window.ipc?.postMessage;
  return {
    check: t ? await wait(() => t.invoke('java_check')) : 'not injected',
    run: t ? await wait(() => t.invoke('java_run', { pass: '', request })) : 'not injected',
    http: await wait(async () => (await fetch('http://ipc.localhost/java_run', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pass: '', request }) })).status),
    projectCheck: t ? await wait(() => t.invoke('project_check', { pass: '', key: 'spring-library', request: { checks: [], bugs: [], ownTests: false, limitMs: 10000 } })) : 'not injected',
    projectCreate: t ? await wait(() => t.invoke('project_create', { pass: '', key: 'spring-library', name: 'x', files: [] })) : 'not injected',
    parent: await wait(() => window.parent.__TAURI_INTERNALS__.invoke('java_check')),
    rawMessage: post ? 'present: ' + (await wait(() => { post.call(window.chrome?.webview ?? window.ipc, JSON.stringify({ cmd: 'java_run', callback: 1, error: 2, payload: { pass: '', request }, options: {} })); return new Promise(() => {}); })) : 'absent',
  };
}

if (TAURI) {
  await step('desktop shell: IPC grants no file system, shell or custom commands; the sandbox frame cannot use IPC', async () => {
    const main = await expectingErrors(() => page.evaluate(async () => {
      const t = window.__TAURI_INTERNALS__;
      if (!t) return { present: false };
      const attempt = (cmd, args) => Promise.race([
        t.invoke(cmd, args).then((v) => `ALLOWED: ${JSON.stringify(v)}`, (e) => `denied: ${String(e?.message ?? e).slice(0, 160)}`),
        new Promise((r) => setTimeout(() => r('no response'), 3000)),
      ]);
      return {
        present: true,
        fsRead: await attempt('plugin:fs|read_text_file', { path: 'C:\\Windows\\win.ini' }),
        shellExec: await attempt('plugin:shell|execute', { program: 'cmd', args: ['/c', 'echo', 'hi'] }),
        customCommand: await attempt('run_command', { cmd: 'whoami' }),
        coreAppVersion: await attempt('plugin:app|version', {}),
        // The one native capability the app does have: the signed-update check.
        updaterCheck: await attempt('plugin:updater|check', { timeout: 15000 }),
        // ...but no other plugin (process control / opening URLs) is reachable.
        processRestart: await attempt('plugin:process|restart', {}),
        openerOpen: await attempt('plugin:opener|open_url', { url: 'https://example.com' }),
        // The app's own code may show the folder window. The page may not, and it may not open folders.
        dialogOpen: await attempt('plugin:dialog|open', { options: { directory: true } }),
        openerPath: await attempt('plugin:opener|open_path', { path: 'C:\\Windows' }),
        projectWithoutPass: await attempt('project_check', { pass: 'guess', key: 'spring-library', request: { checks: [], bugs: [], ownTests: false, limitMs: 10000 } }),
      };
    }));
    metrics.tauriIpcFromAppWindow = main;
    if (main.present) {
      for (const k of ['fsRead', 'shellExec', 'customCommand', 'processRestart', 'openerOpen', 'dialogOpen', 'openerPath', 'projectWithoutPass']) assert(!main[k].startsWith('ALLOWED'), `${k} was allowed: ${main[k]}`);
      // Allowed means "the permission exists"; a network failure is also an answer from the plugin.
      assert(!/not allowed|denied: .*permission/i.test(main.updaterCheck), `updater check was refused: ${main.updaterCheck}`);
    }
    const sb = await expectingErrors(() => sandboxFrame().evaluate(async () => {
      const t = window.__TAURI_INTERNALS__;
      if (!t) return 'not injected';
      return Promise.race([
        t.invoke('plugin:app|version', {}).then((v) => `ALLOWED: ${JSON.stringify(v)}`, (e) => `denied: ${String(e?.message ?? e).slice(0, 160)}`),
        new Promise((r) => setTimeout(() => r('no response'), 3000)),
      ]);
    }));
    metrics.tauriIpcFromSandboxFrame = sb;
    assert(!sb.startsWith('ALLOWED'), `the sandbox frame could call native code: ${sb}`);
    // The app can run Java, so learner JavaScript must have no way at all to reach that command.
    const java = await expectingErrors(() => sandboxFrame().evaluate(javaProbe, MARKER));
    assert(!existsSync(MARKER), 'the sandbox frame made Java run a program');
    metrics.javaFromSandboxFrame = java;
    for (const [way, answer] of Object.entries(java)) assert(!answer.startsWith('ALLOWED'), `the sandbox frame could start Java through ${way}: ${answer}`);
  });
}

await step('sandbox: syntax and runtime errors are reported with line numbers', async () => {
  await setEditor('const heroName = ("Ada";');
  await runCode();
  assert((await page.locator('.run-error').textContent()).includes('SyntaxError'), 'syntax error not reported');
  assert(!/line|reported/.test(await page.locator('.run-error').first().textContent()), 'promises a place that it does not show');
  for (const open of ['const age = 3;\nif (age > 2) {\n  console.log(age);', '[1, 2].map((n) => {\n  return n;', 'const pet = { name: "Rex"']) {
    await setEditor(open);
    await runCode();
    const text = await page.locator('.run-error').first().textContent();
    assert(text.includes('A { has no closing }'), `a missing } is not explained: ${text}`);
  }
  await setEditor("const x = 1;\nconst y = null;\nconsole.log(y.name);");
  await runCode();
  const err = await page.locator('.run-error').first().textContent();
  assert(err.includes('TypeError') && err.includes('line 3'), `runtime error not mapped to line 3: ${err}`);
});

await step('code lab: draft survives navigating away (interrupted exercise)', async () => {
  await setEditor('// my unfinished work\nconst heroName = "Grace";');
  await page.waitForTimeout(600);
  await go('#/map');
  await go('#/topic/fund.variables/activity/make-variables');
  await page.locator('.cm-content').waitFor();
  assert((await page.locator('.cm-content').textContent()).includes('my unfinished work'), 'draft lost');
  assert(await page.locator('text=Your previous draft was restored').count(), 'restore notice missing');
});

await step('assessment + mastery: Variables topic mastered', async () => {
  await go('#/topic/fund.variables/activity/variables-check');
  assert(await answerQuiz({ q1: '2', q2: '30', q3: 'b', q4: 'ac', q5: 'b', q6: 'a' }), 'variables quiz failed');
  await page.locator('.outcome-banner', { hasText: 'mastered' }).waitFor();
});

await step('walk-through: variable values flash when they change (Variables lesson)', async () => {
  await go('#/topic/fund.variables');
  const trace = page.locator('.trace').first();
  await trace.scrollIntoViewIfNeeded();
  for (let i = 0; i < 3; i++) await trace.getByRole('button', { name: 'Next step' }).click();
  assert((await trace.locator('.trace-vars tr.changed th').textContent()) === 'coins', 'changed variable not marked');
  assert((await trace.locator('.trace-vars tr.changed td').textContent()).startsWith('3'), 'changed value wrong');
  await shot('03b-walkthrough');
});

await step('assessment + mastery: Operators, Conditionals and Objects', async () => {
  await go('#/topic/fund.operators/activity/operators-check');
  assert(await answerQuiz({ q1: '14', q2: '2', q3: 'b', q4: 'b', q5: 'a', q6: '3' }), 'operators quiz failed');
  assert((await page.locator('.outcome-banner', { hasText: 'mastered' }).count()) === 0, 'mastered without the required lab');
  await solveLab('fund.operators', 'cinema-trip');
  await page.locator('.outcome-banner', { hasText: 'mastered' }).waitFor();
  await go('#/topic/fund.conditionals/activity/conditionals-check');
  assert(await answerQuiz({ q1: 'B', q2: 'b', q3: 'a', q4: 'abd', q5: 'adult' }), 'conditionals quiz failed');
  await solveLab('fund.conditionals', 'shop-decisions');
  await page.locator('.outcome-banner', { hasText: 'mastered' }).waitFor();
  await go('#/topic/fund.objects/activity/objects-check');
  assert(await answerQuiz({ q1: '5', q2: 'cat', q3: 'c', q4: 'a', q5: 'Rex has 3 legs' }), 'objects quiz failed');
  await solveLab('fund.objects', 'make-a-pet');
  await page.locator('.outcome-banner', { hasText: 'mastered' }).waitFor();
});

await step('code lab: a failed check says what it found, and checks can read the printed lines', async () => {
  await go('#/topic/fund.functions/activity/small-machines');
  await setEditor('function double(n) {\n  console.log(n * 2);\n}\nfunction greet(name) {\n  return "Hi, " + name;\n}\nfunction area(a, b) {\n  return a * b;\n}');
  await runCode();
  const text = await page.locator('.test-list').textContent();
  assert(text.includes('Is there a return?') && text.includes('It gave back "Hi, Ada"'), `unhelpful messages: ${text}`);
  await solveLab('fund.functions', 'small-machines');
  await solveLab('fund.what-is-programming', 'first-lines');
});

await step('Functions: quiz, pure-function lab', async () => {
  await go('#/topic/fund.functions/activity/scope-check');
  assert(await answerQuiz({ q1: '10', q2: 'b', q3: 'c', q4: '0', q5: 'a', q6: 'b' }), 'scope quiz failed');
  await go('#/topic/fund.functions/activity/price-with-tax');
  await setEditor('function priceWithTax(priceInCents, taxRate) {\n  return Math.round(priceInCents * (1 + taxRate));\n}');
  await runCode();
  assert((await page.locator('.test-list li.pass').count()) === 5, 'price with tax failed');
  await page.locator('.outcome-banner', { hasText: 'mastered' }).waitFor();
});

await step('terminal: helpful errors, path-traversal clamped, mission completes', async () => {
  await go('#/topic/ops.command-line/activity/project-setup');
  const input = page.locator('#term-input');
  await input.waitFor();
  const run = async (cmd) => { await input.fill(cmd); await input.press('Enter'); };
  await run('frobnicate');
  assert(await page.locator('.term-line.err', { hasText: 'command not found' }).count(), 'no unknown-command error');
  await run('cd ../../../../../..');
  await run('pwd');
  assert(await page.locator('.term-line.out', { hasText: /^\/$/ }).count(), 'traversal not clamped to /');
  await run('cd ~');
  for (const cmd of ['pwd', 'mkdir -p projects/odyssey/src', 'echo "Code Odyssey" > projects/odyssey/README.md', 'grep PORT config/app.env', 'rm tmp/old-build.log', 'cd projects/odyssey']) await run(cmd);
  await page.locator('.mission-panel .result-summary.pass').waitFor();
  assert((await page.locator('.objective-checklist li.done').count()) === 6, 'not all objectives complete');
  await shot('06-terminal');
  // history recall
  await input.press('ArrowUp');
  assert((await input.inputValue()) === 'cd projects/odyssey', 'history recall failed');
  await input.fill('');
});

await step('terminal: session is restored after restart by replaying commands', async () => {
  await page.reload();
  await page.locator('#term-input').waitFor();
  assert(await page.locator('.term-line.info', { hasText: 'Session restored' }).count(), 'session not restored');
  assert((await page.locator('.objective-checklist li.done').count()) === 6, 'restored state incomplete');
});

await step('terminal: long sessions keep a bounded scrollback', async () => {
  const input = page.locator('#term-input');
  for (let i = 0; i < 110; i++) { await input.fill('tree /'); await input.press('Enter'); }
  const lines = await page.locator('.term-line').count();
  metrics.terminalLinesAfter110Trees = lines; // ~1,300 lines produced
  assert(lines <= 1000 && lines >= 990, `scrollback not capped at 1000: ${lines}`);
  await go('#/topic/ops.command-line/activity/paths-check');
  assert(await answerQuiz({ q1: '/home/learner', q2: 'b', q3: 'c', q4: 'a', q5: 'b' }), 'paths quiz failed');
});

await step('mastery: Loops and Arrays, which the web lessons build on', async () => {
  await masterTopic('fund.loops');
  await masterTopic('fund.arrays');
});

await step('client-server: message diagram animates; assessment passes (unlocks request lifecycle)', async () => {
  await go('#/topic/web.client-server');
  await page.locator('.exchange-bubble').waitFor();
  const first = await page.locator('.exchange-bubble').textContent();
  await page.locator('.exchange').getByRole('button', { name: /Next/ }).click();
  assert((await page.locator('.exchange-bubble').textContent()) !== first, 'message diagram did not advance');
  await go('#/topic/web.client-server/activity/client-server-check');
  assert(await answerQuiz({ q1: 'b', q2: 'b', q3: 'acd', q4: 'a' }), 'client-server quiz failed');
});

await step('drag & drop (order): wrong order explains dependencies; real pointer drag + keyboard reorder pass', async () => {
  await go('#/topic/web.request-lifecycle/activity/lifecycle-order');
  await page.locator('.order-item').first().waitFor();
  await page.getByRole('button', { name: 'Check order' }).click();
  await page.locator('.result-summary.fail').waitFor();
  await shot('07-order-feedback');
  assert((await page.locator('.violation-list li').count()) > 0, 'no dependency explanations');
  const labels = ['Browser writes the request', 'DNS looks up the address', 'A TCP connection is opened', 'TLS makes the connection private', 'Server reads the request', 'Server checks who is asking', 'Server checks permission', 'Server saves the change in the database', 'Server sends the response', 'Browser updates the page'];
  // 1) one genuine pointer drag: move the first label to the top
  const item = page.locator('.order-item', { hasText: labels[0] });
  const top = page.locator('.order-item').first();
  if ((await top.textContent()).includes(labels[0]) === false) {
    // The shuffle is random: put the top of the list just under the header so both ends of the drag are on screen.
    // The screen scrolls inside a panel of its own, not in the window.
    await top.evaluate((el) => {
      let panel = el.parentElement;
      while (panel && !(panel.scrollHeight > panel.clientHeight && /auto|scroll/.test(getComputedStyle(panel).overflowY))) panel = panel.parentElement;
      (panel ?? document.scrollingElement).scrollBy({ top: el.getBoundingClientRect().top - 80, behavior: 'instant' });
    });
    await page.waitForTimeout(100);
    assert((await top.boundingBox()).y >= 60, 'the top of the list is still under the header');
    const a = await item.boundingBox();
    const b = await top.boundingBox();
    await page.mouse.move(a.x + 12, a.y + a.height / 2);
    await page.mouse.down();
    await page.mouse.move(b.x + 12, b.y + 4, { steps: 12 });
    await page.mouse.up();
    assert((await page.locator('.order-item').first().textContent()).includes(labels[0]), 'pointer drag did not reorder');
  }
  // 2) keyboard: pick up with Space, move with arrows, drop with Space
  for (let target = 1; target < labels.length; target++) {
    const items = await page.locator('.order-item .order-text strong').allTextContents();
    const from = items.indexOf(labels[target]);
    if (from === target) continue;
    const el = page.locator('.order-item', { hasText: labels[target] });
    await el.focus();
    await page.keyboard.press('Space');
    for (let i = 0; i < from - target; i++) await page.keyboard.press('ArrowUp');
    await page.keyboard.press('Space');
  }
  // 3) focus survives moving DOWN (React then moves the focused element itself): rapid presses, then back.
  await page.locator('.order-item').first().focus();
  for (const key of ['Space', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowUp', 'ArrowUp', 'ArrowUp', 'Space']) await page.keyboard.press(key);
  const finalOrder = await page.locator('.order-item .order-text strong').allTextContents();
  assert(JSON.stringify(finalOrder) === JSON.stringify(labels), `keyboard reorder lost focus or presses: ${finalOrder.join(' | ')}`);
  await page.getByRole('button', { name: 'Check order' }).click();
  await page.locator('.result-summary.pass').waitFor();
});

await step('drag & drop (match): pointer drag and click-to-place; wrong matches get specific feedback', async () => {
  await go('#/topic/web.request-lifecycle/activity/status-match');
  const map = { 'A new user account was created': '201', 'The request has no sign-in cookie at all': '401', "A signed-in user tries to delete someone else's invoice": '403', 'The sign-up form was sent without the required email': '400', 'Someone asks for order 999, which does not exist': '404', 'Sign-up with an email that is already registered': '409', "The server's code crashed with an unexpected error": '500', 'A profile page loaded successfully': '200' };
  const entries = Object.entries(map);
  // deliberately wrong first card via pointer drag
  const [firstLabel] = entries[1];
  const card = page.locator('.match-card', { hasText: firstLabel });
  const target = page.locator('[data-target="403"]');
  const a = await card.boundingBox();
  const b = await target.boundingBox();
  // Messages can lie on top of a box. A drop must still reach it.
  await page.evaluate((r) => { const cover = document.createElement('div'); cover.id = 'cover'; cover.style.cssText = `position:fixed;z-index:9999;left:${r.x}px;top:${r.y}px;width:${r.width}px;height:${r.height}px`; document.body.append(cover); }, b);
  await page.mouse.move(a.x + 10, a.y + 10);
  await page.mouse.down();
  await page.mouse.move(b.x + 40, b.y + 40, { steps: 10 });
  await page.mouse.up();
  await page.evaluate(() => document.getElementById('cover').remove());
  assert(await page.locator('[data-target="403"] .match-card').count(), 'pointer drop failed');
  for (const [label, t] of entries) {
    if (label === firstLabel) continue;
    await page.locator('.match-card', { hasText: label }).click();
    await page.locator(`[data-target="${t}"]`).click({ position: { x: 20, y: 20 } });
  }
  await page.getByRole('button', { name: 'Check matches' }).click();
  await page.locator('.result-summary.fail').waitFor();
  assert((await page.locator('.violation-list').textContent()).includes('please sign in'), 'specific feedback missing');
  await shot('08-match-feedback');
  // move the wrong card: select it, then click the correct target
  await page.locator('.match-card', { hasText: firstLabel }).click();
  await page.locator('[data-target="401"]').click({ position: { x: 20, y: 20 } });
  await page.getByRole('button', { name: 'Check matches' }).click();
  await page.locator('.result-summary.pass').waitFor();
  await page.locator('.outcome-banner', { hasText: 'mastered' }).waitFor();
});

await step('debugging simulator: reproduce, fix the expired-session bug, see root cause', async () => {
  await go('#/topic/real.session-expiry/activity/fix-session-check');
  await page.locator('.ticket').waitFor();
  await runCode();
  const failing = await page.locator('.test-list li.fail').count();
  assert(failing === 4, `buggy code should fail 4 tests, failed ${failing}`);
  await setEditor("function isSessionValid(session, nowMs) {\n  if (!session || !session.userId) return false;\n  if (session.revoked) return false;\n  if (typeof session.exp !== 'number') return false;\n  return session.exp > Math.floor(nowMs / 1000);\n}");
  await runCode();
  assert((await page.locator('.test-list li.pass').count()) === 7, 'fix did not pass');
  await page.locator('.root-cause').waitFor();
  await shot('09-debugger');
  await go('#/topic/real.session-expiry/activity/session-postmortem');
  assert(await answerQuiz({ q1: 'true', q2: 'a', q3: 'b', q4: 'abc' }), 'postmortem quiz failed');
  await page.locator('.outcome-banner', { hasText: 'mastered' }).waitFor();
});

await step('profile: achievements, mistake journal and module progress are shown', async () => {
  await go('#/profile');
  await page.locator('.achievement-grid').waitFor();
  const earned = await page.locator('.achievement-grid li.earned').count();
  metrics.achievementsEarned = earned;
  assert(earned >= 5, `expected several achievements, got ${earned}`);
  assert((await page.locator('.data-table tbody tr').count()) > 0, 'mistake journal empty');
  metrics.finalXp = await xp();
  await shot('10-journey');
  await go('#/map/real.session-expiry');
  await page.locator('.topic-panel').waitFor();
  await page.waitForTimeout(700);
  // A deep link to a topic brings it into view, clear of the side panel.
  const box = await page.locator('g.node[data-topic="real.session-expiry"]').boundingBox();
  const panel = await page.locator('.topic-panel').boundingBox();
  const vp = await page.evaluate(() => ({ w: innerWidth, h: innerHeight }));
  assert(box && box.x > 0 && box.x + box.width < panel.x && box.y > 0 && box.y + box.height < vp.h, `deep-linked topic not in view: ${JSON.stringify(box)}`);
  await shot('02-map-progress-panel');
});

await step('notes: personal notes persist', async () => {
  await go('#/topic/fund.functions');
  await page.locator('.notes textarea').fill('Pure functions: same input, same output, no side effects.');
  await page.locator('text=Saved locally').waitFor();
  await page.reload();
  await page.locator('.notes textarea').waitFor();
  assert((await page.locator('.notes textarea').inputValue()).startsWith('Pure functions'), 'note lost');
});

await step('settings: light theme and reduced motion apply and persist', async () => {
  await go('#/settings');
  await page.locator('label', { hasText: 'Light' }).click();
  await page.locator('label', { hasText: 'Reduced' }).click();
  assert((await page.evaluate(() => document.documentElement.dataset.theme)) === 'light', 'theme not applied');
  // Settings are written to IndexedDB asynchronously. Reloading at once can abort the
  // write in the real WebView2, so wait until the stored copy has both changes.
  await page.waitForFunction(() => new Promise((resolve) => {
    const req = indexedDB.open('code-odyssey');
    req.onerror = () => resolve(false);
    req.onsuccess = () => {
      try {
        const get = req.result.transaction('kv', 'readonly').objectStore('kv').get('settings');
        get.onsuccess = () => { const v = typeof get.result === 'string' ? JSON.parse(get.result) : get.result; req.result.close(); resolve(v?.theme === 'light' && v?.motion === 'reduced'); };
        get.onerror = () => { req.result.close(); resolve(false); };
      } catch { req.result.close(); resolve(false); }
    };
  }), null, { timeout: 5000 });
  await page.reload();
  await page.locator('.settings').waitFor();
  assert((await page.evaluate(() => document.documentElement.dataset.theme)) === 'light', 'theme not persisted');
  assert((await page.evaluate(() => document.documentElement.dataset.motion)) === 'reduced', 'reduced motion not applied');
  await page.locator('label', { hasText: 'Dark' }).click();
  await page.locator('label', { hasText: 'Follow system' }).click();
});

// The real password is never in the repo: give it as CODE_ODYSSEY_PREVIEW_PASSWORD to also test unlocking.
await step('settings: preview mode rejects a wrong password' + (process.env.CODE_ODYSSEY_PREVIEW_PASSWORD ? ', opens every topic, and turns off again' : ''), async () => {
  await go('#/settings');
  const card = page.locator('section.card', { has: page.locator('h2', { hasText: 'Preview mode' }) });
  await card.waitFor();
  await card.locator('input[type="password"]').fill('definitely not it');
  await card.locator('button', { hasText: 'Unlock all topics' }).click();
  await card.locator('.form-warning').waitFor({ timeout: 15000 });
  assert((await page.locator('.preview-badge').count()) === 0, 'badge shown without preview mode');
  const pw = process.env.CODE_ODYSSEY_PREVIEW_PASSWORD;
  if (!pw) return;
  await card.locator('input[type="password"]').fill(pw);
  await card.locator('button', { hasText: 'Unlock all topics' }).click();
  await page.locator('.preview-badge').waitFor({ timeout: 15000 });
  const xpBefore = await xp();
  await go('#/map');
  await page.locator('g.node[data-topic="real.concurrent-updates"]').waitFor();
  assert(!(await nodeClass('real.concurrent-updates')).includes('state-locked'), 'deep topic still locked in preview mode');
  await go('#/topic/real.concurrent-updates');
  await page.locator('.lesson-main').waitFor();
  assert((await xp()) === xpBefore, 'opening a lesson in preview changed XP');
  await go('#/settings');
  await card.locator('button', { hasText: 'Turn off preview mode' }).click();
  await page.locator('.preview-badge').waitFor({ state: 'detached' });
  await go('#/map');
  await page.locator('g.node[data-topic="real.concurrent-updates"]').waitFor();
  assert((await nodeClass('real.concurrent-updates')).includes('state-locked'), 'topic not locked again after preview mode off');
});

await step('settings: every colour theme applies its palette and light/dark scheme', async () => {
  await go('#/settings');
  const expected = { ocean: ['dark', '#04121c'], forest: ['dark', '#07120c'], sunset: ['dark', '#140a14'], paper: ['light', '#f6f0e4'], dark: ['dark', '#060a15'] };
  for (const [id, [scheme, bg]] of Object.entries(expected)) {
    await page.locator('.theme-option', { hasText: new RegExp('^' + id + '$', 'i') }).click();
    const got = await page.evaluate(() => ({ theme: document.documentElement.dataset.theme, scheme: document.documentElement.dataset.scheme, bg: getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() }));
    assert(got.theme === id && got.scheme === scheme && got.bg === bg, 'theme ' + id + ': ' + JSON.stringify(got));
    if (id !== 'dark') await page.screenshot({ path: OUT + '/theme-' + id + '.png' });
  }
});

await step('ask my AI: opens the chosen assistant from a lesson, is absent in exercises, and can be turned off', async () => {
  await go('#/topic/fund.variables');
  await page.evaluate(() => { window.__opened = []; window.__realOpen = window.open; window.open = (u) => { window.__opened.push(u); return null; }; });
  const button = page.getByRole('button', { name: 'Ask my AI' });
  await button.click();
  const dialog = page.locator('dialog.ask-ai');
  await dialog.waitFor();
  assert(await dialog.locator('button[type=submit]').isDisabled(), 'can ask before choosing an assistant');
  await dialog.locator('select').first().selectOption('chatgpt');
  await dialog.locator('select').nth(1).selectOption({ index: 1 });
  await dialog.locator('textarea').fill('Why does this happen?');
  await shot('ask-my-ai');
  if (!TAURI) { // in the packaged app this would open a real browser window
    await dialog.getByRole('button', { name: 'Ask ChatGPT' }).click();
    await dialog.getByRole('status').waitFor();
    const opened = await page.evaluate(() => window.__opened);
    assert(opened.length === 1 && opened[0].startsWith('https://chatgpt.com/?q=') && decodeURIComponent(opened[0]).includes('Why does this happen?'), 'opened ' + JSON.stringify(opened));
  }
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'detached' });
  await page.evaluate(() => { window.open = window.__realOpen; });
  await go('#/topic/fund.variables/activity/make-variables');
  await page.locator('.cm-content').waitFor();
  assert((await button.count()) === 0, 'button shown in an exercise');
  await go('#/settings');
  const card = page.getByTestId('ask-ai-card');
  assert(await card.getByRole('radio', { name: /ChatGPT/ }).isChecked(), 'choice not saved in Settings');
  await card.scrollIntoViewIfNeeded();
  await shot('ask-my-ai-settings');
  await card.getByRole('radio', { name: /^Off/ }).check();
  await go('#/topic/fund.variables');
  await page.locator('#lesson-title').waitFor();
  assert((await button.count()) === 0, 'button shown although turned off');
});

await step(`updates: Settings shows the Updates card (${TAURI ? 'desktop: manual check answers' : 'browser: explains updates come with the desktop app'})`, async () => {
  await go('#/settings');
  const card = page.getByTestId('updates-card');
  await card.waitFor();
  const text = await card.textContent();
  assert(/You have version \d+\.\d+\.\d+/.test(text), `version missing: ${text}`);
  if (!TAURI) {
    assert(text.includes('cannot update itself'), `browser explanation missing: ${text}`);
    return;
  }
  const box = card.getByRole('checkbox', { name: /Check for updates when the app starts/ });
  assert(await box.isChecked(), 'automatic update check should be on by default');
  await card.getByRole('button', { name: /Check for updates now/ }).click();
  // The answer depends on the network: latest, an available version, or a plain-language error.
  await page.waitForFunction(() => {
    const t = document.querySelector('[data-testid="updates-card"]')?.textContent ?? '';
    return /latest version|is available|update server|update information|update check failed/.test(t);
  }, null, { timeout: 40_000 });
  metrics.updateCheck = (await card.locator('[role="status"]').first().textContent())?.trim();
});

await step('reduced motion: OS preference is honoured', async () => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForTimeout(100);
  assert((await page.evaluate(() => document.documentElement.dataset.motion)) === 'reduced', 'OS reduced-motion ignored');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
});

let backupPath;
await step('backup: export downloads a valid backup file', async () => {
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Export progress backup' }).click()]);
  const dir = mkdtempSync(join(tmpdir(), 'odyssey-'));
  backupPath = join(dir, download.suggestedFilename());
  await download.saveAs(backupPath);
  const data = JSON.parse(readFileSync(backupPath, 'utf8'));
  assert(data.format === 'code-odyssey-backup' && data.progress.xp === metrics.finalXp, 'backup content wrong');
});

await step('backup: invalid import is rejected with a clear message; valid import restores', async () => {
  const bad = join(tmpdir(), 'not-a-backup.json');
  writeFileSync(bad, '{"hello": "world"}');
  await page.locator('input[type="file"]').setInputFiles(bad);
  await page.locator('.form-warning', { hasText: 'not a Code Odyssey backup' }).waitFor();
  page.once('dialog', (d) => d.accept());
  await page.getByRole('button', { name: 'Reset progress' }).click();
  await page.waitForFunction(() => document.querySelector('.xp-text')?.textContent?.startsWith('0'));
  await page.locator('input[type="file"]').setInputFiles(backupPath);
  await page.getByRole('button', { name: 'Replace progress' }).click();
  await page.waitForFunction((x) => document.querySelector('.xp-text')?.textContent?.startsWith(String(x)), metrics.finalXp);
});

await step('recovery: corrupted saved progress is recovered from backup, not silently lost', async () => {
  await page.reload(); // creates the known-good backup snapshot
  await page.locator('g.node, .settings').first().waitFor();
  await page.evaluate(() => new Promise((res, rej) => {
    const r = indexedDB.open('code-odyssey');
    r.onsuccess = () => {
      const tx = r.result.transaction('kv', 'readwrite');
      tx.objectStore('kv').put({ schemaVersion: 1, xp: 'corrupted!' }, 'progress');
      tx.oncomplete = () => { r.result.close(); res(); };
      tx.onerror = () => rej(tx.error);
    };
  }));
  await page.reload();
  await page.locator('.notice', { hasText: 'restored from backup' }).waitFor();
  assert((await xp()) === metrics.finalXp, 'progress not recovered');
});

const FUNDAMENTALS = [
  'fund.what-is-programming', 'fund.how-code-executes', 'fund.variables', 'fund.operators', 'fund.conditionals',
  'fund.functions', 'fund.objects', 'fund.loops', 'fund.scope', 'fund.closures', 'fund.recursion', 'fund.arrays',
  'fund.memory-references', 'fund.data-structures', 'fund.algorithms', 'fund.error-handling', 'fund.debugging',
];
const JS_DEEP_DIVE = [
  'js.execution-context', 'js.call-stack', 'js.heap', 'js.hoisting', 'js.callbacks', 'js.event-loop', 'js.micro-macro',
  'js.promises', 'js.async-await', 'js.closures-practice', 'js.prototypes', 'js.this', 'js.modules', 'js.copying',
  'js.immutability', 'js.ts-types', 'js.generics', 'js.narrowing', 'js.discriminated-unions', 'js.runtime-validation',
];
const WEB = [
  'web.client-server', 'web.request-lifecycle', 'web.ip-addresses', 'web.dns', 'web.tcp', 'web.tls', 'web.http',
  'web.http-methods', 'web.status-codes', 'web.headers', 'web.cookies', 'web.sessions', 'web.web-storage', 'web.cors',
  'web.how-browsers-work', 'web.dom', 'web.cssom', 'web.rendering', 'web.browser-networking', 'web.caching', 'web.cdn',
  'web.websockets',
];
const FRONTEND = [
  'fe.html-structure', 'fe.semantic-html', 'fe.selectors', 'fe.specificity', 'fe.box-model', 'fe.positioning',
  'fe.flexbox', 'fe.grid', 'fe.responsive', 'fe.accessibility', 'fe.dom-manipulation', 'fe.events', 'fe.forms',
  'fe.validation', 'fe.performance', 'fe.compat',
];
const UI_DESIGN = [
  'ui.good-design', 'ui.users', 'ui.hierarchy', 'ui.spacing', 'ui.typography', 'ui.colour', 'ui.user-flows',
  'ui.wireframes', 'ui.screen-states', 'ui.form-design', 'ui.usability-testing', 'ui.design-systems',
];
const TOOLKIT = [
  'tools.setup', 'tools.vscode', 'tools.run-node', 'tools.read-errors', 'tools.npm', 'tools.lint-format',
  'tools.debugger', 'tools.devtools', 'tools.docs', 'tools.first-project',
];
const REACT = [
  'react.components', 'react.props', 'react.state', 'react.rendering', 'react.reconciliation', 'react.hooks',
  'react.effects', 'react.refs', 'react.context', 'react.composition', 'react.routing', 'react.forms',
  'react.api-integration', 'react.server-vs-local-state', 'react.state-management', 'react.react-query',
  'react.error-boundaries', 'react.lazy-loading', 'react.performance', 'react.architecture',
];
const BACKEND = [
  'be.node-architecture', 'be.express', 'be.routing', 'be.middleware', 'be.controllers-services', 'be.rest-design',
  'be.validation', 'be.error-handling', 'be.authn', 'be.authz', 'be.jwt', 'be.file-uploads', 'be.background-jobs',
  'be.scheduled-jobs', 'be.rate-limiting', 'be.pagination', 'be.logging', 'be.api-docs',
];
const JAVA = [
  'java.setup', 'java.first-program', 'java.variables', 'java.text-input', 'java.flow', 'java.methods', 'java.classes',
  'java.constructors', 'java.interfaces', 'java.inheritance', 'java.records-enums', 'java.collections', 'java.generics',
  'java.equality', 'java.null-optional', 'java.exceptions-files', 'java.lambdas-streams', 'java.annotations', 'java.maven',
  'java.junit', 'java.library-app',
];
const SPRING = [
  'spring.create-project', 'spring.beans', 'spring.controllers', 'spring.json', 'spring.layers', 'spring.validation', 'spring.errors',
  'spring.settings', 'spring.postgres', 'spring.jpa', 'spring.relationships', 'spring.paging', 'spring.transactions', 'spring.flyway',
  'spring.login', 'spring.roles', 'spring.jwt', 'spring.testing', 'spring.testing-database', 'spring.jobs-apis', 'spring.production',
  'spring.loans-api',
];
const DATABASES = [
  'db.relational', 'db.sql-basics', 'db.postgres', 'db.design', 'db.relationships', 'db.normalisation', 'db.joins',
  'db.indexes', 'db.query-execution', 'db.transactions', 'db.concurrency', 'db.isolation', 'db.race-conditions',
  'db.migrations', 'db.pooling', 'db.backups',
];
const SECURITY = [
  'sec.authn-vs-authz', 'sec.password-hashing', 'sec.cookies-sessions', 'sec.jwt', 'sec.sql-injection', 'sec.xss',
  'sec.csrf', 'sec.idor', 'sec.access-control', 'sec.brute-force', 'sec.input-validation', 'sec.file-upload-security',
  'sec.secrets', 'sec.permissions', 'sec.audit-logs', 'sec.headers', 'sec.data-retention',
];
const TESTING = [
  'qa.unit-testing', 'qa.test-doubles', 'qa.integration-testing', 'qa.e2e-testing', 'qa.regression',
  'qa.negative-testing', 'qa.edge-cases', 'qa.coverage', 'qa.logging', 'qa.debugging-systematic', 'qa.monitoring',
  'qa.error-reporting',
];
const DEVOPS = [
  'ops.command-line', 'ops.git', 'ops.github', 'ops.branches', 'ops.pull-requests', 'ops.build-systems', 'ops.env-vars',
  'ops.dev-vs-prod', 'ops.domains-dns', 'ops.hosting', 'ops.ssl', 'ops.reverse-proxy', 'ops.docker', 'ops.ci-cd',
  'ops.deploy-strategies', 'ops.migrations-deploy', 'ops.rollbacks', 'ops.monitoring',
];
const ARCHITECTURE = [
  'arch.monolith', 'arch.layered', 'arch.modular-monolith', 'arch.microservices', 'arch.api-gateway', 'arch.caching',
  'arch.queues', 'arch.object-storage', 'arch.scaling', 'arch.load-balancing', 'arch.db-scaling',
  'arch.high-availability', 'arch.fault-tolerance', 'arch.event-driven', 'arch.distributed', 'arch.consistency',
  'arch.trade-offs',
];
const REAL_WORLD = [
  'real.session-expiry', 'real.duplicate-submissions', 'real.concurrent-updates', 'real.db-failure',
  'real.network-interruptions', 'real.slow-apis', 'real.invalid-tokens', 'real.permission-violations',
  'real.stale-data', 'real.upload-failures', 'real.corrupted-files', 'real.retry-logic', 'real.partial-transactions',
  'real.failed-payments', 'real.data-inconsistency', 'real.memory-leaks', 'real.bottlenecks', 'real.deploy-failures',
  'real.bad-migrations', 'real.restore-backup', 'real.data-recovery',
];
const PROJECTS = ['proj.quiz-game', 'proj.portfolio', 'proj.expenses', 'proj.weather'];
const DEVTOOLS = topics.filter((t) => t.moduleId === 'devtools' && t.lesson).map((t) => t.id);
const AUTHORED_LATER = [...PROJECTS, ...DEVTOOLS, ...UI_DESIGN, ...TOOLKIT, ...REACT, ...BACKEND, ...JAVA, ...SPRING, ...DATABASES, ...SECURITY, ...TESTING, ...DEVOPS, ...ARCHITECTURE, ...REAL_WORLD];
let unlocked;
/** Replace the progress in this page by the backup in which every lesson is open. */
async function loadUnlocked(p) {
  await p.evaluate(() => { location.hash = '#/settings'; });
  await p.locator('input[type="file"]').setInputFiles(unlocked);
  await p.getByRole('button', { name: 'Replace progress' }).click();
  await p.getByRole('button', { name: 'Replace progress' }).waitFor({ state: 'detached' });
}
await step('fundamentals: a backup with the whole module mastered unlocks every lesson', async () => {
  const data = JSON.parse(readFileSync(backupPath, 'utf8'));
  const now = new Date().toISOString();
  for (const id of [...FUNDAMENTALS, ...JS_DEEP_DIVE, ...WEB, ...FRONTEND, ...AUTHORED_LATER]) data.progress.topics[id] = { ...data.progress.topics[id], startedAt: now, masteredAt: now };
  unlocked = join(mkdtempSync(join(tmpdir(), 'odyssey-')), 'fundamentals-unlocked.json');
  writeFileSync(unlocked, JSON.stringify(data));
  await loadUnlocked(page);
  await go('#/map');
  for (const id of [...FUNDAMENTALS, ...WEB, ...FRONTEND]) assert((await nodeClass(id)).includes('state-mastered'), `${id} not unlocked`);
});

const LAB_TOPICS = topics.filter((t) => ['js', 'web', 'devtools'].includes(t.moduleId) && t.lesson);
await step('JavaScript & TypeScript, How the Web Works and DevTools: the solution of every exercise with code passes in the app', async () => {
  let solved = 0;
  for (const t of LAB_TOPICS) {
    for (const a of t.lesson.activities.filter((x) => x.kind === 'code' || x.kind === 'debug')) { await solveLab(t.id, a.id); solved++; }
  }
  metrics.labsSolved = solved;
  assert(solved >= LAB_TOPICS.filter((t) => t.moduleId !== 'devtools').length, `only ${solved} exercises`);
}, 240_000);

metrics.fundamentalsActivitiesOpened = 0;
// E2E_SKIP_LESSONS=1: a quick run while you work on something else. Always run everything before a release.
const waiting = process.env.E2E_SKIP_LESSONS ? [...PROJECTS] : [...FUNDAMENTALS, ...JS_DEEP_DIVE, ...WEB, ...FRONTEND, ...AUTHORED_LATER];
/** Open a lesson and then each of its activities, in this page. */
async function openLesson(p, id) {
  const open = async () => {
    await p.evaluate((h) => { location.hash = h; }, `#/topic/${id}`);
    await p.locator('#lesson-title').waitFor();
  };
  await open();
  const titles = await p.locator('.activity-card h3').allTextContents();
  assert(titles.length >= 1, 'no activities listed');
  for (let i = 0; i < titles.length; i++) {
    await p.locator('.activity-card').nth(i).getByRole('button').click();
    await p.locator('.activity-title-row h1', { hasText: titles[i] }).waitFor();
    assert(!(await p.locator('h1', { hasText: 'Something went wrong' }).count()), `${titles[i]} crashed`);
    metrics.fundamentalsActivitiesOpened++;
    await open();
  }
}
/** One more visitor with storage of its own and everything unlocked, to open lessons side by side. */
async function extraPage() {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  await monitor(ctx, p);
  await p.goto(BASE);
  await loadUnlocked(p);
  return p;
}
// Three pages share the list, which takes a third of the time. The desktop app has only one window.
const extra = TAURI || process.env.E2E_SKIP_LESSONS ? [] : [await extraPage(), await extraPage()];
await Promise.all([page, ...extra].map(async (p) => {
  for (let id = waiting.shift(); id; id = waiting.shift()) {
    const topic = id;
    await step(`lessons: ${topic} lesson and all its activities render`, () => openLesson(p, topic), 30_000, p);
  }
}));
for (const p of extra) await p.context().close();

/* ---------------- Java ---------------- */

const javaMain = (body) => `public class Main {\n    public static void main(String[] args) {\n${body}\n    }\n}\n`;
async function runJavaLab(target) {
  await target.getByRole('button', { name: '▶ Run' }).click();
  await target.locator('.run-output .test-list').waitFor({ timeout: 25_000 });
}
async function javaEditor(target, code) {
  await target.locator('.cm-content').click();
  await target.keyboard.press('Control+A');
  await target.keyboard.press('Delete');
  await target.keyboard.insertText(code);
}
/** The same checks in the packaged app (real commands) and in the browser (a stand-in for them that also runs real Java). */
async function javaLabWorks(target) {
  await target.locator('.file-tabs button', { hasText: 'Main.java' }).waitFor();
  await target.waitForFunction(() => [...document.querySelectorAll('.lab-toolbar button')].some((b) => b.textContent === '▶ Run' && !b.disabled), null, { timeout: 20_000 });
  await javaEditor(target, javaMain('        System.out.println("Star Cinema")'));
  await runJavaLab(target);
  const error = await target.locator('.run-error').textContent();
  assert(error.includes('Main.java, line 3') && error.includes("';' expected"), `compile error not shown: ${error}`);
  await javaEditor(target, javaMain('        int[] a = new int[1];\n        System.out.println(a[3]);'));
  await runJavaLab(target);
  assert((await target.locator('.java-trace').textContent()).includes('ArrayIndexOutOfBoundsException'), 'exception not shown');
  await javaEditor(target, javaMain('        System.out.println("Star Cinema");\n        System.out.println("Seats left: " + (120 - 45));\n        System.out.println("Enjoy the film!");'));
  await runJavaLab(target);
  assert((await target.locator('.test-list li.pass').count()) === 4, `expected 4 passing checks: ${await target.locator('.lab-output').textContent()}`);
  assert((await target.locator('.console').textContent()).startsWith('Star Cinema'), 'output not shown');
}
async function javaStopWorks(target) {
  await javaEditor(target, javaMain('        while (true) { }'));
  await target.getByRole('button', { name: '▶ Run' }).click();
  await target.waitForTimeout(1500);
  await target.getByRole('button', { name: '■ Stop' }).click();
  await target.locator('text=You stopped the program.').waitFor({ timeout: 5000 });
}

if (TAURI) {
  await step('java: the packaged app finds the JDK and runs a first program', async () => {
    await go('#/topic/java.setup/activity/check');
    await page.locator('.java-status.ready').waitFor({ timeout: 20_000 });
    await page.getByRole('button', { name: /Run a first program/ }).click();
    await page.locator('.java-ok').waitFor({ timeout: 25_000 });
    await shot('17-java-setup');
  });
  await step('java: the packaged app shows compile errors, exceptions and passing checks', async () => {
    await go('#/topic/java.first-program/activity/cinema-sign');
    await javaLabWorks(page);
    await shot('18-java-lab');
  });
  await step('java: Stop ends an endless program, and nothing keeps running or stays in the temp folder', async () => {
    await javaStopWorks(page);
    await javaEditor(page, javaMain('        while (true) { }'));
    await page.getByRole('button', { name: '▶ Run' }).click();
    await page.locator('.run-error', { hasText: 'Stopped after' }).waitFor({ timeout: 20_000 });
    const dirs = readdirSync(tmpdir()).filter((d) => d.startsWith(`code-odyssey-java-${appProc.pid}`));
    const left = dirs.flatMap((d) => readdirSync(join(tmpdir(), d)));
    assert(left.every((d) => d === 'harness'), `left in the temp folder: ${left}`);
  });
  await step('java security: a page-lab preview frame cannot start Java', async () => {
    await go('#/topic/fe.html-structure/activity/about-me-page');
    await page.locator('.page-preview iframe').waitFor();
    await page.waitForTimeout(500);
    const f = page.frames().find((x) => x.url().includes('preview.html') && x.parentFrame() === page.mainFrame());
    const answers = await expectingErrors(() => f.evaluate(javaProbe, MARKER));
    assert(!existsSync(MARKER), 'the preview frame made Java run a program');
    metrics.javaFromPreviewFrame = answers;
    for (const [way, answer] of Object.entries(answers)) assert(!answer.startsWith('ALLOWED'), `the preview frame could start Java through ${way}: ${answer}`);
  });
} else {
  await step('java: a browser says that Java labs need the desktop app', async () => {
    await go('#/topic/java.first-program/activity/cinema-sign');
    await page.locator('.java-status.no-app').waitFor();
    assert(await page.getByRole('button', { name: '▶ Run' }).isDisabled(), 'Run is enabled without the desktop app');
  });
  const java = findJava();
  // The desktop commands, answered by Node: first "missing" and "old", then real Java.
  let status = { status: 'missing', version: null, home: null };
  let stop = null;
  const desktop = async (cmd, args) => {
    if (cmd === 'java_check') return { ok: { ...status, pass: 'e2e' } };
    if (cmd === 'java_stop') { stop?.(); return { ok: null }; }
    if (cmd !== 'java_run') return { ok: null };
    const { files, checks, mainClass, input, timeoutMs } = args.request;
    const stopped = new Promise((r) => { stop = () => r({ error: 'java-stopped' }); });
    return Promise.race([stopped, runJava(java, { files, checks, main: mainClass, input, timeoutMs }).then((r) => ({ ok: JSON.stringify(r) }))]);
  };
  await context.exposeFunction('desktopCall', desktop);
  const jp = await context.newPage();
  await jp.addInitScript(() => {
    window.__TAURI_INTERNALS__ = { invoke: async (cmd, args) => { const r = await window.desktopCall(cmd, args); if (r.error) throw r.error; return r.ok; }, transformCallback: () => 0 };
  });
  await step('java: a missing or old Java shows how to install it, and is noticed when the learner comes back', async () => {
    await jp.goto(`${BASE}#/topic/java.setup/activity/check`);
    await jp.locator('.java-status.missing .java-steps').waitFor();
    await jp.screenshot({ path: `${OUT}/screens/17-java-missing.png` });
    status = { status: 'old', version: '17.0.2', home: 'C:\\Java\\jdk-17' };
    await jp.getByRole('button', { name: 'Check again' }).click();
    await jp.locator('.java-status.old', { hasText: '17.0.2' }).waitFor();
    status = { status: 'ready', version: '25.0.1', home: 'C:\\Java\\jdk-25' };
    await jp.evaluate(() => window.dispatchEvent(new Event('focus')));
    await jp.locator('.java-status.ready').waitFor();
  });
  if (java) {
    await step('java: the lab shows compile errors, exceptions and passing checks (real Java)', async () => {
      await jp.goto(`${BASE}#/topic/java.first-program/activity/cinema-sign`);
      await javaLabWorks(jp);
      await jp.screenshot({ path: `${OUT}/screens/18-java-lab.png` });
    });
    await step('java: Stop ends a running program', async () => { await javaStopWorks(jp); });
  } else console.log('  - java labs skipped: no JDK 25 on this computer');
  await jp.close();
}

/* ---------------- project labs ("Check my project") ---------------- */


const labOf = (topicId) => topics.find((t) => t.id === topicId).lesson.activities.find((a) => a.kind === 'project');
const projects = mkdtempSync(join(tmpdir(), 'odyssey-'));
const CHECK_LIMIT = 8 * 60_000; // the first check on a computer downloads Maven and Spring

/** A mistake, an app that does not start, then the right solution: the same in the packaged app and in the browser. */
async function projectLabWorks(target, project, lab) {
  const controller = lab.solution.find((f) => f.name.endsWith('HelloController.java'));
  const check = async () => {
    await target.getByRole('button', { name: 'Check my project' }).click();
    await target.locator('.project-progress').waitFor();
    await target.locator('.run-output').waitFor({ timeout: CHECK_LIMIT });
  };
  writeFiles(project, [{ ...controller, source: controller.source.replace('return "Welcome', 'retrun "Welcome') }]);
  await check();
  const error = await target.locator('.run-error').textContent();
  assert(error.includes('HelloController.java') && error.includes('line 11'), `the build error is not shown: ${error}`);
  writeFiles(project, [{ ...controller, source: controller.source.replace('Open from 9 to 17', 'Closed').replace('public String hello() {', 'public HelloController(String name) { }\n\n    @GetMapping("/hello")\n    public String hello() {').replace('@GetMapping("/hello")\n    public HelloController', 'public HelloController') }]);
  await check();
  const start = await target.locator('.run-error').textContent();
  assert(start.includes('Your app did not start') && start.includes('could not be found'), `the start problem is not shown: ${start}`);
  writeFiles(project, [{ ...controller, source: controller.source.replace('Open from 9 to 17', 'Closed') }]);
  await check();
  assert((await target.locator('.test-list li.fail').count()) === 1, 'expected exactly one failing check');
  assert((await target.locator('.test-list li.fail').textContent()).includes('Closed'), 'the wrong answer is not shown');
  writeFiles(project, [controller]);
  await check();
  assert((await target.locator('.test-list li.pass').count()) === lab.tests.length, `not every check passed: ${await target.locator('.run-output').textContent()}`);
  assert(readdirSync(project).sort().join() === 'pom.xml,src', `the check changed the learner's folder: ${readdirSync(project)}`);
}

if (TAURI) {
  const lab = labOf('spring.create-project');
  const project = join(projects, 'Zoë’s projects', 'library');
  writeFiles(project, lab.solution);
  await step('projects: the packaged app refuses to check before a folder is chosen', async () => {
    await go('#/topic/spring.create-project/activity/hello-library');
    await page.getByRole('button', { name: 'Choose a folder' }).waitFor();
    assert(await page.getByRole('button', { name: 'Check my project' }).isDisabled(), 'the check is enabled without a project');
  });
  // The folder window belongs to the system and cannot be driven from here, so its answer is written where the app keeps it.
  const identity = process.env.E2E_APP_IDENTITY;
  if (identity) {
    writeFileSync(join(process.env.LOCALAPPDATA, identity, 'project-folders.json'), JSON.stringify({ [lab.folder]: project }));
    await step('projects: the packaged app checks a real Spring Boot project, and explains what is wrong', async () => {
      await go('#/topic/spring.create-project');
      await go('#/topic/spring.create-project/activity/hello-library');
      await page.locator('.project-path').waitFor();
      await projectLabWorks(page, project, lab);
      await shot('19-project-lab');
    }, 4 * CHECK_LIMIT);
    await step('projects: Stop ends the build, and nothing stays in the temp folder', async () => {
      await page.getByRole('button', { name: 'Check my project' }).click();
      await page.locator('.project-progress', { hasText: 'Starting your app' }).waitFor({ timeout: 60_000 });
      await page.getByRole('button', { name: '■ Stop' }).click();
      await page.locator('text=You stopped the check.').waitFor({ timeout: 20_000 });
      const left = readdirSync(tmpdir()).filter((d) => d.startsWith(`code-odyssey-java-${appProc.pid}`)).flatMap((d) => readdirSync(join(tmpdir(), d)));
      assert(left.every((d) => d === 'harness'), `left in the temp folder: ${left}`);
    }, 120_000);
  } else console.log('  - project checks skipped: set E2E_APP_IDENTITY to the identifier of a test build');
} else {
  const java = findJava();
  const folders = {};
  let abort = null;
  let progress = '';
  let answer = null;
  const describe = (p) => p && { path: p, exists: existsSync(p), hasPom: existsSync(join(p, 'pom.xml')) };
  const desktop = async (cmd, args) => {
    switch (cmd) {
      case 'java_check': return { ok: { status: 'ready', version: '25', home: 'x', pass: 'e2e' } };
      case 'java_stop': abort?.abort(); return { ok: null };
      case 'project_folder': return { ok: describe(folders[args.key]) ?? null };
      case 'project_pick': if (answer) folders[args.key] = answer; return { ok: describe(answer) };
      case 'project_create': folders[args.key] = join(projects, args.name); writeFiles(folders[args.key], args.files); return { ok: describe(folders[args.key]) };
      case 'project_progress': return { ok: progress };
      case 'project_check': {
        abort = new AbortController();
        const { checks, bugs, ownTests, limitMs } = args.request;
        try { return { ok: JSON.stringify(await checkProject(java, { project: folders[args.key], checks, bugs, own: ownTests, limitMs, signal: abort.signal, onProgress: (p) => { progress = p; } })) }; } catch (e) { return { error: e.message }; }
      }
      default: return { ok: null };
    }
  };
  await context.exposeFunction('desktopProjects', desktop);
  const pp = await context.newPage();
  await pp.addInitScript(() => {
    window.__TAURI_INTERNALS__ = { invoke: async (cmd, args) => { const r = await window.desktopProjects(cmd, args); if (r.error) throw r.error; return r.ok; }, transformCallback: () => 0 };
  });
  await step('projects: a starter project is made in a new folder, with its steps in README.md', async () => {
    const lab = labOf('spring.beans');
    await pp.goto(`${BASE}#/topic/spring.beans/activity/${lab.id}`);
    await pp.getByRole('button', { name: 'Create the project folder' }).click();
    await pp.locator('.project-path', { hasText: lab.folder }).waitFor();
    const made = readFileSync(join(projects, lab.folder, 'README.md'), 'utf8');
    assert(made.startsWith(`# ${lab.title}`) && made.includes(`${lab.steps.length}. `), 'README.md does not have the steps');
    assert(existsSync(join(projects, lab.folder, 'pom.xml')), 'no pom.xml');
    await pp.screenshot({ path: `${OUT}/screens/19-project-created.png`, fullPage: true });
  });
  if (java) {
    const lab = labOf('spring.create-project');
    const project = join(projects, 'my library');
    writeFiles(project, lab.solution);
    await step('projects: a folder without pom.xml is refused, a closed window changes nothing', async () => {
      await pp.goto(`${BASE}#/topic/spring.create-project/activity/hello-library`);
      answer = projects;
      await pp.getByRole('button', { name: 'Choose a folder' }).click();
      await pp.locator('.form-warning', { hasText: 'no pom.xml' }).waitFor();
      assert(await pp.getByRole('button', { name: 'Check my project' }).isDisabled(), 'the check is enabled for a wrong folder');
      answer = project;
      await pp.getByRole('button', { name: 'Choose a folder' }).click();
      await pp.locator('.project-path', { hasText: 'my library' }).waitFor();
      answer = null;
      await pp.getByRole('button', { name: 'Choose a folder' }).click();
      await pp.locator('.project-path', { hasText: 'my library' }).waitFor();
    });
    await step('projects: a build error, an app that does not start, a wrong answer and a pass are all explained (real Maven)', async () => {
      await projectLabWorks(pp, project, lab);
      await pp.screenshot({ path: `${OUT}/screens/20-project-lab.png`, fullPage: true });
    }, 4 * CHECK_LIMIT);
    await step('projects: Stop ends a check', async () => {
      await pp.getByRole('button', { name: 'Check my project' }).click();
      await pp.waitForTimeout(4000);
      await pp.getByRole('button', { name: '■ Stop' }).click();
      await pp.locator('text=You stopped the check.').waitFor({ timeout: 20_000 });
    }, 60_000);
  } else console.log('  - project checks skipped: no JDK 25 on this computer');
  await pp.close();
}

/* ---------------- page labs and live examples ---------------- */

const previewFrame = (sel = '.page-lab-grid .page-preview iframe') => page.frameLocator(sel);
async function setPageFile(name, code) {
  await page.getByRole('tab', { name }).click();
  await setEditor(code);
}
async function runPageChecks() {
  await page.getByRole('button', { name: /Run checks/ }).click();
  await page.locator('.page-output .test-list').waitFor();
  await page.waitForFunction(() => !document.querySelector('.lab-toolbar .btn.primary')?.disabled);
}

await step('live example: a lesson preview is drawn by the browser and its variants restyle it', async () => {
  await go('#/topic/fe.html-structure');
  await page.locator('#lesson-title').waitFor();
  const fig = page.locator('.live-preview').first();
  await fig.scrollIntoViewIfNeeded();
  const frame = fig.frameLocator('iframe');
  await frame.locator('h1', { hasText: 'My Plants' }).waitFor();
  assert((await frame.locator('li').count()) === 3, 'example list not drawn');
  await fig.getByRole('radio', { name: 'Show the boxes' }).click();
  assert((await page.locator('.live-preview iframe').first().getAttribute('sandbox')) === 'allow-scripts', 'live example frame is not sandboxed');
  await fig.locator('.variant-note', { hasText: 'Every element is a box' }).waitFor();
  await page.waitForTimeout(300);
  await fig.screenshot({ path: `${OUT}/screens/15-live-example.png` });
});

await step('page lab: preview draws the page; checks run in the sandbox and the real browser', async () => {
  await go('#/topic/fe.html-structure/activity/about-me-page');
  await page.locator('.page-preview iframe').waitFor();
  await previewFrame().locator('body').waitFor({ state: 'attached' });
  await runPageChecks();
  const failing = await page.locator('.page-output .test-list li.fail').count();
  assert(failing === 6, `starter should fail all 6 checks, failed ${failing}`);
  await setEditor('<h1>Sam Lee</h1>\n<p>I walk in the hills.</p>\n<ul><li>Tea</li><li>Maps</li><li>Cats</li></ul>\n<p><a href="https://example.com">Example</a></p>\n<img src="me.jpg" alt="Sam on a windy hill">');
  // HTML-only pages redraw as you type.
  await previewFrame().locator('h1', { hasText: 'Sam Lee' }).waitFor();
  await runPageChecks();
  const passing = await page.locator('.page-output .test-list li.pass').count();
  assert(passing === 6, `solution should pass all 6 checks, passed ${passing}`);
  await page.locator('.outcome-banner').waitFor();
  await shot('16-page-lab');
});

await step('page lab security: learner HTML cannot run scripts, reach the app or fetch anything', async () => {
  const before = await page.title();
  await setEditor('<h1 id="t">x</h1><img src="https://example.com/x.png" alt="probe" onerror="parent.document.title=\'pwned\'">' +
    '<script>parent.document.title = "pwned"</script><a id="js" href="javascript:parent.document.title=\'pwned\'">js</a>' +
    '<iframe src="https://example.com"></iframe><form action="https://example.com"><button id="send">send</button></form>');
  await previewFrame().locator('#t').waitFor();
  await previewFrame().locator('#js').click();
  await previewFrame().locator('#send').click();
  await page.waitForTimeout(400);
  assert((await page.title()) === before, 'learner HTML changed the app');
  const f = page.frames().find((x) => x.url().includes('preview.html') && x.parentFrame() === page.mainFrame());
  assert(f, 'preview frame not found');
  const probe = await expectingErrors(() => f.evaluate(async () => {
    let net = 'allowed';
    try { await fetch('https://example.com/'); } catch (e) { net = 'blocked'; }
    let parentAccess = 'allowed';
    try { void parent.document.title; } catch (e) { parentAccess = e.name; }
    return {
      origin: self.origin, net, parentAccess,
      scripts: document.querySelectorAll('body script, body iframe').length,
      handlers: [...document.querySelectorAll('body *')].some((el) => [...el.attributes].some((a) => /^on/i.test(a.name))),
      jsHref: document.querySelector('#js')?.getAttribute('href') ?? null,
      imgSrc: document.querySelector('img')?.getAttribute('src') ?? null,
    };
  }).then(async (r) => {
    // The preview frame runs in its own process: its CSP report reaches the console late, and Edge sends it twice.
    const reports = () => consoleErrors.filter((e) => e.includes('Fetch API cannot load https://example.com')).length;
    for (let i = 0; i < 80 && reports() < 2; i++) await sleep(100);
    await sleep(1000);
    return r;
  }));
  metrics.previewFrame = probe;
  assert(probe.origin === 'null', `preview origin is ${probe.origin}`);
  assert(probe.net === 'blocked', 'preview frame reached the network');
  assert(probe.parentAccess === 'SecurityError', 'preview frame reached the app document');
  assert(probe.scripts === 0 && !probe.handlers && probe.jsHref === null && probe.imgSrc === null, `unsafe markup was drawn: ${JSON.stringify(probe)}`);
});

await step('scope diagram: a name that cannot be found ends in a ReferenceError', async () => {
  await go('#/topic/fund.scope');
  await page.locator('.scope-name', { hasText: 'secret' }).click();
  assert((await page.locator('.scope .diagram-note').textContent()).includes('ReferenceError'), 'scope diagram did not resolve');
});

/* ---------------- Projects map ---------------- */

const projectTopics = topics.filter((t) => t.moduleId === 'proj' && t.lesson);

await step('knowledge map: the guided projects are not on it, and an old link to one leads to the projects map', async () => {
  await go('#/map');
  await page.locator('g.node[data-topic="fund.arrays"]').waitFor();
  const ids = await page.locator('g.node').evaluateAll((els) => els.map((e) => e.dataset.topic));
  assert(ids.length === topics.filter((t) => t.moduleId !== 'proj').length, `${ids.length} nodes`);
  assert(!ids.some((id) => id.startsWith('proj.')), 'a project is on the knowledge map');
  await go('#/map/proj.quiz-game');
  await page.locator('.projects-map g.node').first().waitFor();
});

await step('DevTools window: each step shows its panel, by button and by keyboard', async () => {
  const t = topics.find((x) => x.moduleId === 'devtools' && x.lesson?.sections.some((s) => s.kind === 'devtools'));
  const s = t.lesson.sections.find((x) => x.kind === 'devtools');
  await go(`#/topic/${t.id}`);
  const box = page.locator('.devtools-section').first();
  for (const [i, st] of s.steps.entries()) {
    assert((await box.locator('.dt-tabs .on').textContent()) === st.panel, `step ${i + 1}: the wrong panel is open`);
    assert((await box.locator('.dt-main .dt-row:not(.dt-head)').count()) === st.rows.length, `step ${i + 1}: rows missing`);
    if (i === 1) { await box.scrollIntoViewIfNeeded(); await box.screenshot({ path: `${OUT}/screens/22-devtools-window.png` }); }
    if (i < s.steps.length - 1) { await box.getByRole('button', { name: 'Next step' }).focus(); await page.keyboard.press('Enter'); }
  }
  assert(await box.getByRole('button', { name: 'Next step' }).isDisabled(), 'the last step has a next one');
});

await step('projects map: its tab shows every written project with its steps, and nothing else', async () => {
  await page.getByRole('navigation').getByRole('button', { name: 'Projects', exact: true }).or(page.getByRole('link', { name: 'Projects', exact: true })).first().click();
  await page.locator('.projects-map g.node').first().waitFor();
  const want = projectTopics.flatMap((t) => [t.id, ...t.lesson.activities.map((a) => `${t.id}/${a.id}`)]);
  const got = await page.locator('.projects-map g.node').evaluateAll((els) => els.map((e) => e.dataset.topic));
  assert(got.length === want.length, `expected ${want.length} nodes, got ${got.length}: ${got.slice(0, 6)}`);
  await page.waitForTimeout(500);
  await shot('20-projects-map');
  await page.locator('.map-controls button[aria-label="Fit whole map"]').click();
  await page.waitForTimeout(600);
  await shot('21-projects-map-whole');
});

await step('projects map: project panel, step panel, start a step, and back to this map', async () => {
  const quizSteps = projectTopics[0].lesson.activities;
  // Messages from earlier steps stay until they are closed, and may cover the panel's button.
  for (const close of await page.locator('.notice button').all()) await close.click();
  await page.locator('.projects-map g.node').first().click();
  await page.locator('.topic-panel .project-steps li').first().waitFor();
  assert((await page.locator('.project-steps li').count()) === quizSteps.length, 'steps missing in the panel');
  await page.waitForTimeout(600);
  await shot('22-projects-panel');
  await page.locator('.project-steps button').nth(1).click();
  await page.locator('#panel-title', { hasText: quizSteps[1].title }).waitFor();
  await page.waitForTimeout(600);
  await shot('23-projects-step');
  await page.locator('.topic-panel .panel-footer .btn').click();
  await page.locator('.cm-content').waitFor();
  assert((await page.evaluate(() => location.hash)).endsWith(`/activity/${quizSteps[1].id}`), 'the step did not open');
  await go(`#/topic/${projectTopics[0].id}`);
  await page.getByRole('button', { name: '← Back to map' }).click();
  await page.locator('.projects-map g.node').first().waitFor();
  await page.keyboard.press('Escape');
  await page.locator('.topic-panel').waitFor({ state: 'detached' });
});

/* ---------------- Guided projects ---------------- */

const quiz = topics.find((t) => t.id === 'proj.quiz-game').lesson.activities;
const quizStep = (id) => quiz.find((a) => a.id === id);
const MY_QUESTION = "text: 'Which question did I write myself?'";
const mine = (js) => js.replace("text: 'What do bees make?'", MY_QUESTION);
const openStep = (id) => go(`#/topic/proj.quiz-game/activity/${id}`);

await step('guided project: a step goes on with the learner\'s own code from the step before', async () => {
  await openStep('questions');
  await setEditor(mine(quizStep('questions').solution.js));
  await runPageChecks();
  assert((await page.locator('.test-list li.fail').count()) === 0, 'step 1 does not pass');
  await openStep('is-right');
  await page.locator('.form-warning', { hasText: 'your own code' }).waitFor();
  await page.locator('.cm-content', { hasText: 'Which question did I write myself?' }).waitFor();
  await page.locator('.cm-content', { hasText: 'function isRight' }).waitFor();
});

await step('guided project: the learner can start from our code, and go back to their own', async () => {
  await page.getByRole('button', { name: 'Start from our code' }).click();
  await page.locator('.cm-content', { hasText: 'What do bees make?' }).waitFor();
  await page.getByRole('button', { name: 'Start from my code' }).click();
  await page.locator('.cm-content', { hasText: 'Which question did I write myself?' }).waitFor();
});

await step('guided project: the ready-made files can be read but not changed', async () => {
  await page.getByRole('tab', { name: /page\.js/ }).click();
  await page.locator('.cm-content', { hasText: 'ready-made' }).waitFor();
  await page.locator('.cm-content').click();
  await page.keyboard.insertText('BROKEN');
  assert(!(await page.locator('.cm-content').textContent()).includes('BROKEN'), 'page.js can be changed');
  await page.getByRole('tab', { name: /script\.js/ }).click();
  await page.locator('.cm-content', { hasText: 'Which question did I write myself?' }).waitFor();
});

await step('guided project: the finished quiz can be played to the end, and refuses a bad question', async () => {
  await openStep('add-question');
  // The editor opens at the new part, not at the top of a long file.
  await page.waitForTimeout(300);
  const scroller = await page.locator('.cm-scroller').boundingBox();
  const part = await page.locator('.cm-line', { hasText: '// Step 6:' }).boundingBox();
  assert(part && part.y >= scroller.y && part.y < scroller.y + scroller.height, 'the editor does not open at the new part');
  await setEditor(mine(quizStep('add-question').solution.js));
  await runPageChecks();
  assert((await page.locator('.test-list li.fail').count()) === 0, 'the last step does not pass');
  const frame = previewFrame();
  const right = { 'Which planet is closest to the sun?': 'Mercury', 'How many legs does a spider have?': 'Eight', 'Which question did I write myself?': 'Honey' };
  for (let n = 1; n <= 3; n++) {
    await frame.locator('.place', { hasText: `Question ${n} of 3` }).waitFor();
    const answer = right[await frame.locator('#quiz h2').textContent()];
    // The second answer is wrong on purpose.
    await (n === 2 ? frame.locator('.option').filter({ hasNotText: answer }).first() : frame.locator('.option', { hasText: answer })).click();
    await frame.locator('.message', { hasText: n === 2 ? `The answer is ${answer}.` : 'Right!' }).waitFor();
  }
  await frame.locator('#quiz h2', { hasText: 'You got 2 of 3. Nice work!' }).waitFor();
  await shot('21-quiz-game');
  await frame.locator('#add button').click();
  await frame.locator('.message', { hasText: 'Write the question first.' }).waitFor();
  await frame.locator('#add input').nth(0).fill('Is this new?');
  await frame.locator('#add input').nth(1).fill('Yes');
  await frame.locator('#add input').nth(2).fill('No');
  await frame.locator('#add button').click();
  await frame.locator('.message', { hasText: 'Your quiz now has 4 questions.' }).waitFor();
  await frame.locator('.place', { hasText: 'Question 1 of 4 · Score 0' }).waitFor();
});

const projectStep = (topic, id) => topics.find((t) => t.id === topic).lesson.activities.find((a) => a.id === id);
const failing = () => page.locator('.test-list li.fail').allTextContents();

await step('portfolio project: own HTML goes on to the next step, and a weak contrast is explained', async () => {
  await go('#/topic/proj.portfolio/activity/parts');
  await setPageFile('index.html', projectStep('proj.portfolio', 'parts').solution.html.replaceAll('Sam Rivera', 'Kim Osei'));
  await runPageChecks();
  assert((await failing()).length === 0, 'step 1 does not pass');
  await go('#/topic/proj.portfolio/activity/look');
  await page.locator('.form-warning', { hasText: 'your own code' }).waitFor();
  await previewFrame().locator('h1', { hasText: 'Kim Osei' }).waitFor();
  assert((await page.getByRole('tab', { name: 'styles.css' }).getAttribute('aria-selected')) === 'true', 'the file with the new part is not open');
  const css = projectStep('proj.portfolio', 'look').solution.css;
  await setEditor(css.replace('color: #1f2937', 'color: #b8c0cc'));
  await runPageChecks();
  const weak = await failing();
  assert(weak.length === 1 && /has a contrast of 1\.\d to 1; expected at least/.test(weak[0]), `unexpected: ${weak.join(' | ')}`);
  await setEditor(css);
  await runPageChecks();
  assert((await failing()).length === 0, 'step 2 does not pass');
});

await step('portfolio project: the finished page', async () => {
  await go('#/topic/proj.portfolio/activity/everyone');
  const done = projectStep('proj.portfolio', 'everyone').solution;
  await setPageFile('index.html', done.html);
  await setPageFile('styles.css', done.css);
  await runPageChecks();
  assert((await failing()).length === 0, (await failing()).join(' | '));
  await shot('22-portfolio');
});

await step('expense project: what the page saves is still there after a reload, and in the next visit', async () => {
  await go('#/topic/proj.expenses/activity/keep');
  await setPageFile('script.js', projectStep('proj.expenses', 'keep').solution.js);
  await runPageChecks();
  assert((await failing()).length === 0, (await failing()).join(' | '));
  const frame = previewFrame();
  assert((await frame.locator('#list li').count()) === 0, 'the data of the checks is in the preview');
  for (const [what, amount, kind] of [['Bus ticket', '2.80', 'Travel'], ['Soup', '4.50', 'Food']]) {
    await frame.locator('#what').fill(what);
    await frame.locator('#amount').fill(amount);
    await frame.locator('#category').selectOption(kind);
    await frame.getByRole('button', { name: 'Add expense' }).click();
    await frame.locator('#list li', { hasText: what }).waitFor();
  }
  await page.getByRole('button', { name: 'Reload page' }).click();
  await frame.locator('#total', { hasText: '7.30' }).waitFor();
  await shot('23-expenses');
  await go('#/topic/proj.expenses');
  await go('#/topic/proj.expenses/activity/keep');
  await frame.locator('#list li', { hasText: 'Bus ticket' }).waitFor();
  await frame.locator('#show').selectOption('Food');
  await frame.locator('#list li', { hasText: 'Bus ticket' }).waitFor({ state: 'detached' });
  await frame.getByRole('button', { name: 'Delete Soup' }).click();
  await frame.locator('#total', { hasText: '2.80' }).waitFor();
});

await step('weather project: the live page waits, copes with a dead line, and ignores a late answer', async () => {
  await go('#/topic/proj.weather/activity/remember');
  await setPageFile('script.js', projectStep('proj.weather', 'remember').solution.js);
  await runPageChecks();
  assert((await failing()).length === 0, (await failing()).join(' | '));
  const frame = previewFrame();
  const search = async (city) => { await frame.locator('#city').fill(city); await frame.getByRole('button', { name: 'Show weather' }).click(); };
  // The preview shows a click once the script page has answered, so the choice may arrive a moment later.
  const choose = async (mode) => { await frame.getByLabel(mode).click(); await frame.locator('#practice label:has(input:checked)', { hasText: mode }).waitFor({ timeout: 5000 }); };
  await choose('It is very slow'); // so that the message stays long enough to be seen
  await search('Cairo');
  await frame.locator('#status', { hasText: 'Loading the weather for Cairo' }).waitFor();
  await frame.locator('#weather h2', { hasText: 'Cairo' }).waitFor();
  await choose('There is no connection');
  await search('Cairo');
  await frame.locator('#status', { hasText: 'There is no connection.' }).waitFor();
  await choose('It works');
  await frame.getByRole('button', { name: 'Try again' }).click();
  await frame.locator('#weather h2', { hasText: 'Cairo' }).waitFor();
  await search('Lima');
  await search('Oslo');
  await frame.locator('#weather h2', { hasText: 'Oslo' }).waitFor();
  await page.waitForTimeout(2300); // Lima needs 2 seconds
  assert((await frame.locator('#weather h2').textContent()) === 'Oslo', 'the late answer replaced the newer one');
  await page.getByRole('button', { name: 'Reload page' }).click();
  await frame.locator('#weather h2', { hasText: 'Oslo' }).waitFor();
  await shot('24-weather');
});

await step('page lab: the preview is live, so clicks run the learner\'s script in the sandbox', async () => {
  await go('#/topic/fe.events/activity/task-list-events');
  await page.locator('.page-preview iframe').waitFor();
  await setPageFile('script.js', 'const list = document.querySelector("#tasks");\ndocument.querySelector("#add").addEventListener("click", () => {\n  const item = document.createElement("li");\n  item.textContent = document.querySelector("#new-task").value;\n  list.append(item);\n});\n');
  await runPageChecks();
  const frame = previewFrame();
  await frame.locator('#new-task').fill('Buy bread');
  await frame.locator('#add').click();
  await frame.locator('li', { hasText: 'Buy bread' }).waitFor();
  assert((await frame.locator('#tasks li').count()) === 3, 'click did not add a task in the live preview');
});

await step('page lab: a click handler that never finishes is stopped and reported', async () => {
  await setEditor('document.querySelector("#add").addEventListener("click", () => {\n  while (true) {}\n});\n');
  await runPageChecks();
  const t0 = Date.now();
  await previewFrame().locator('#add').click();
  await page.locator('.page-output .run-error', { hasText: 'Your page stopped' }).waitFor({ timeout: 15000 });
  metrics.pageHandlerStopMs = Date.now() - t0;
  // The app stays responsive and the lab can run again.
  await setEditor('document.querySelector("#add").addEventListener("click", () => {});\n');
  await runPageChecks();
  assert((await page.locator('.page-output .run-error', { hasText: 'Your page stopped' }).count()) === 0, 'stopped notice did not clear on a new run');
});

await step('diagrams: a message sequence grows one row per step, a pipeline moves stage by stage', async () => {
  await go('#/topic/web.tcp');
  await page.locator('#lesson-title').waitFor();
  const seq = page.locator('.trace.sequence').first();
  await seq.scrollIntoViewIfNeeded();
  assert((await seq.locator('.seq-lane').count()) >= 2, 'sequence lanes missing');
  assert((await seq.locator('.seq-row').count()) === 0, 'sequence should start empty');
  await seq.getByRole('button', { name: 'Next step' }).click();
  await seq.getByRole('button', { name: 'Next step' }).click();
  assert((await seq.locator('.seq-row').count()) === 2, 'sequence did not add a row per step');
  assert((await seq.locator('.seq-row.fresh').count()) === 1, 'newest row not highlighted');
  await seq.getByRole('button', { name: 'Previous step' }).click();
  assert((await seq.locator('.seq-row').count()) === 1, 'stepping back did not remove the row');
  for (let n = 0; n < 4; n++) await seq.getByRole('button', { name: 'Next step' }).click();
  await page.waitForTimeout(1000);
  await seq.screenshot({ path: `${OUT}/screens/12-sequence.png` });
  await go('#/topic/web.rendering');
  await page.locator('#lesson-title').waitFor();
  const pipe = page.locator('.pipeline-section').first();
  await pipe.scrollIntoViewIfNeeded();
  const first = await pipe.locator('.pipeline-stages li.active').textContent();
  await pipe.getByRole('button', { name: 'Next stage' }).click();
  assert((await pipe.locator('.pipeline-stages li.active').textContent()) !== first, 'pipeline did not move to the next stage');
  assert((await pipe.locator('.pipeline-stages li.done').count()) === 1, 'finished stage not marked');
  await page.waitForTimeout(500);
  await pipe.screenshot({ path: `${OUT}/screens/13-pipeline.png` });
});

await step('lesson flow: practise, Next through the activities, then Next lesson, and Back again', async () => {
  // Start with the exercises unsolved: "Practise" opens the first one that is not passed yet.
  await loadUnlocked(page);
  await go('#/topic/web.http');
  await page.locator('#lesson-title').waitFor();
  // Clear notices left by earlier recovery checks; they sit over the bottom-right corner.
  while (await page.getByRole('button', { name: 'Dismiss notification' }).count()) await page.getByRole('button', { name: 'Dismiss notification' }).first().click();
  const nextLessonTitle = (await page.locator('.lesson-pager .flow-side.end .btn .flow-label > span').textContent())?.trim();
  assert(nextLessonTitle, 'lesson pager has no next lesson');
  await page.locator('.practice-prompt').getByRole('button').click();
  await page.locator('.activity-pager').waitFor();
  const count = await page.locator('.activity-pager .flow-step').count();
  assert(count >= 2, 'activity pager should list every activity');
  assert((await page.locator('.activity-pager .flow-step.here').count()) === 1, 'current activity not marked');
  const titles = [await page.locator('.activity-title-row h1').textContent()];
  for (let i = 1; i < count; i++) {
    await page.locator('.activity-pager .flow-side.end .btn').click();
    await page.waitForFunction((prev) => document.querySelector('.activity-title-row h1')?.textContent !== prev, titles[i - 1]);
    titles.push(await page.locator('.activity-title-row h1').textContent());
  }
  assert(new Set(titles).size === count, 'Next did not visit every activity');
  await page.locator('.activity-pager').scrollIntoViewIfNeeded();
  await page.locator('.activity-pager').screenshot({ path: `${OUT}/screens/14-activity-pager.png` });
  // On the last activity, Next leads to the next lesson on the learning path.
  const end = page.locator('.activity-pager .flow-side.end .btn');
  assert((await end.textContent()).includes(nextLessonTitle), `last activity should offer "${nextLessonTitle}"`);
  await page.locator('.activity-pager .flow-side .btn').first().click();
  await page.waitForFunction((t) => document.querySelector('.activity-title-row h1')?.textContent === t, titles[count - 2]);
  await end.click();
  await page.waitForFunction((t) => document.querySelector('.activity-title-row h1')?.textContent === t, titles[count - 1]);
  await end.click();
  await page.locator('#lesson-title', { hasText: nextLessonTitle }).waitFor();
  const isHttpLesson = () => document.querySelector('#lesson-title')?.textContent === 'HTTP';
  await page.locator('.lesson-pager .flow-side').first().getByRole('button').click();
  await page.waitForFunction(isHttpLesson);
  // The first activity's Back button returns to the lesson.
  await page.locator('.practice-prompt').getByRole('button').click();
  await page.locator('.activity-pager .flow-step.here', { hasText: '1' }).waitFor();
  await page.locator('.activity-pager .flow-side .btn').first().click();
  await page.waitForFunction(isHttpLesson);
});

await step('fundamentals: the learner\'s own progress is restored afterwards', async () => {
  await go('#/settings');
  await page.locator('input[type="file"]').setInputFiles(backupPath);
  await page.getByRole('button', { name: 'Replace progress' }).click();
  await page.waitForFunction((x) => document.querySelector('.xp-text')?.textContent?.startsWith(String(x)), metrics.finalXp);
});

await step('navigation edge cases: unknown route, unknown topic, unknown activity', async () => {
  await go('#/nowhere/at/all');
  await page.locator('h1', { hasText: 'Page not found' }).waitFor();
  await go('#/topic/does.not-exist');
  await page.locator('h1', { hasText: 'Unknown topic' }).waitFor();
  await go('#/topic/arch.trade-offs/activity/x');
  await page.locator('h1', { hasText: 'Unknown activity' }).waitFor();
});

await step('window resizing: layout adapts without errors', async () => {
  await go('#/map');
  for (const [w, h] of [[1024, 640], [800, 600], [1920, 1080]]) {
    await page.setViewportSize({ width: w, height: h });
    await page.waitForTimeout(150);
    assert(await page.locator('g.node').count(), 'map vanished on resize');
  }
  await page.setViewportSize({ width: 1440, height: 900 });
});

await step('resource cleanup: 30× open/close lesson + activity does not leak', async () => {
  await go('#/map');
  await page.waitForTimeout(300);
  const before = await gcAndMeasure();
  for (let i = 0; i < 30; i++) {
    await go('#/topic/fund.functions');
    await page.locator('#lesson-title').waitFor();
    await go('#/topic/fund.functions/activity/scope-check');
    await page.locator('.quiz').waitFor();
    await go('#/map');
    await page.locator('g.node').first().waitFor();
  }
  const after = await gcAndMeasure();
  metrics.heapBeforeCyclesMB = +(before.JSHeapUsedSize / 1048576).toFixed(1);
  metrics.heapAfterCyclesMB = +(after.JSHeapUsedSize / 1048576).toFixed(1);
  metrics.listenersBefore = before.JSEventListeners;
  metrics.listenersAfter = after.JSEventListeners;
  metrics.domNodesBefore = before.Nodes;
  metrics.domNodesAfter = after.Nodes;
  assert(after.JSHeapUsedSize < before.JSHeapUsedSize * 1.5 + 5 * 1048576, `heap grew from ${metrics.heapBeforeCyclesMB} to ${metrics.heapAfterCyclesMB} MB`);
  assert(after.JSEventListeners <= before.JSEventListeners + 50, `listeners grew ${before.JSEventListeners} → ${after.JSEventListeners}`);
});

await step('resource cleanup: 20 code-lab runs do not accumulate workers or memory', async () => {
  await go('#/topic/fund.variables/activity/make-variables');
  await page.locator('.cm-content').waitFor();
  const before = await gcAndMeasure();
  for (let i = 0; i < 20; i++) await runCode();
  const after = await gcAndMeasure();
  metrics.heapBeforeRunsMB = +(before.JSHeapUsedSize / 1048576).toFixed(1);
  metrics.heapAfterRunsMB = +(after.JSHeapUsedSize / 1048576).toFixed(1);
  assert(after.JSHeapUsedSize < before.JSHeapUsedSize + 15 * 1048576, 'memory grew across runs');
  assert((await page.locator('iframe[sandbox]').count()) === 1, 'sandbox iframes accumulated');
});

await step('map rendering performance: 120 programmatic pan frames', async () => {
  await go('#/map');
  await page.locator('g.node').first().waitFor();
  const r = await page.evaluate(async () => {
    const el = document.querySelector('.skill-map');
    const rect = el.getBoundingClientRect();
    const times = [];
    let last = performance.now();
    const ev = (type, x, y) => el.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 1, clientX: x, clientY: y, button: 0, buttons: 1, isPrimary: true }));
    ev('pointerdown', rect.left + 600, rect.top + 400);
    for (let i = 0; i < 120; i++) {
      await new Promise((res) => requestAnimationFrame(res));
      ev('pointermove', rect.left + 600 - i * 4, rect.top + 400 - i * 2);
      const now = performance.now();
      times.push(now - last);
      last = now;
    }
    ev('pointerup', rect.left + 120, rect.top + 160);
    times.sort((a, b) => a - b);
    return { median: times[60], p95: times[114] };
  });
  metrics.panFrameMedianMs = +r.median.toFixed(1);
  metrics.panFrameP95Ms = +r.p95.toFixed(1);
  assert(r.p95 < 50, `pan frames too slow: p95 ${r.p95} ms`);
});

await step('offline: zero requests left the machine during the whole session', async () => {
  assert(externalRequests.length === 0, `external requests: ${externalRequests.join(', ')}`);
});

await step('no unexpected console errors or CSP violations', async () => {
  // The page-lab probe's blocked fetch to example.com is reported by Edge more than once, and the
  // late copies can arrive after the probe step ends. That probe already asserts the fetch was blocked.
  const unexpected = consoleErrors.filter((e) => !e.includes('Screen crashed') && !e.includes('https://example.com/'));
  metrics.expectedProbeErrors = expectedErrors.length;
  metrics.ipcRequests = ipcRequests.length;
  assert(unexpected.length === 0, unexpected.slice(0, 5).join(' | '));
});

if (TAURI) await quitApp();
else {
  await browser.close();
  server.kill();
}

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
console.log('\nMetrics:', JSON.stringify(metrics, null, 2));
mkdirSync(OUT, { recursive: true });
writeFileSync(`${OUT}/e2e-results.json`, JSON.stringify({ date: new Date().toISOString(), target: TAURI ? `tauri: ${APP}` : 'edge + vite preview', results, metrics, expectedProbeErrors: expectedErrors }, null, 2));
process.exit(failed.length ? 1 : 0);

