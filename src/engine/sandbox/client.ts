import type { CodeTest, PageFiles } from '../../content/types';

export interface SandboxError {
  name: string;
  message: string;
  line: number | null;
}
export interface TestResult {
  id: string;
  passed: boolean;
  message: string;
}
export interface RunResult {
  status: 'done' | 'timeout' | 'unsupported' | 'crashed' | 'superseded';
  phase: 'compile' | 'run';
  logs: { level: string; text: string }[];
  error: SandboxError | null;
  asyncErrors: SandboxError[];
  results: TestResult[];
  durationMs: number;
}

const MAX_CODE_LENGTH = 50_000;

/** A plain-data copy of a practice page, made by the DOM shim in the sandbox Worker. */
export interface PageTree {
  html: unknown[];
  head: unknown[];
  bodyAttrs: unknown[];
  body: unknown[];
}
/** Something the browser would have done or shown: left the page, an alert, a blocked form. */
export interface PageNotice {
  kind: string;
  text: string;
}
/** The content of a practice page's localStorage. */
export type SavedData = Record<string, string>;
export interface PageRunResult extends RunResult {
  /** Problems while checking (the live page's own errors are in `error`). */
  testError: SandboxError | null;
  tree: PageTree | null;
  notices: PageNotice[];
  /** What the page keeps in localStorage. */
  saved: SavedData;
  /** Identifies the live page, for events and updates. */
  session: string;
}
/** A later change to the live page: a new copy, a console line, a notice, or "it stopped". */
export interface PageUpdate {
  session: string;
  tree?: PageTree;
  log?: { level: string; text: string };
  notice?: PageNotice;
  saved?: SavedData;
  status?: 'timeout';
}
/** A click or keystroke in the preview, sent on to the learner's script. */
export interface PageEvent {
  kind: string;
  path: number[];
  value?: string;
  key?: string;
  code?: string;
  x?: number;
  y?: number;
}

/**
 * Talks to the opaque-origin sandbox iframe (public/sandbox.html).
 * One hidden iframe is shared by the whole app; every run gets a fresh Worker
 * inside it. A parent-side watchdog recreates the iframe if it ever stops
 * responding, so the main UI can never be blocked by learner code.
 */
export class SandboxClient {
  private iframe: HTMLIFrameElement | null = null;
  private ready: Promise<void> | null = null;
  private pending = new Map<string, { resolve: (r: RunResult) => void; watchdog: number }>();
  private pendingPages = new Map<string, { resolve: (r: PageRunResult) => void; watchdog: number }>();
  private pageListeners = new Set<(u: PageUpdate) => void>();
  private counter = 0;

  constructor(private src: string) {
    window.addEventListener('message', this.onMessage);
  }

  private onMessage = (event: MessageEvent) => {
    if (!this.iframe || event.source !== this.iframe.contentWindow) return;
    const data = event.data as { type?: string; runId?: string } & Partial<RunResult>;
    if (data?.type === 'page-result' && typeof data.runId === 'string') {
      const page = this.pendingPages.get(data.runId);
      if (!page) return;
      window.clearTimeout(page.watchdog);
      this.pendingPages.delete(data.runId);
      page.resolve(sanitisePage(data, data.runId));
      return;
    }
    if (data?.type === 'page-update') {
      const u = sanitiseUpdate(data);
      if (u) for (const l of this.pageListeners) l(u);
      return;
    }
    if (data?.type !== 'result' || typeof data.runId !== 'string') return;
    const entry = this.pending.get(data.runId);
    if (!entry) return;
    window.clearTimeout(entry.watchdog);
    this.pending.delete(data.runId);
    entry.resolve(sanitiseResult(data));
  };

  private ensureFrame(): Promise<void> {
    if (this.ready && this.iframe?.isConnected) return this.ready;
    this.iframe?.remove();
    const iframe = document.createElement('iframe');
    // allow-scripts WITHOUT allow-same-origin → opaque origin, isolated from app storage.
    iframe.setAttribute('sandbox', 'allow-scripts');
    iframe.setAttribute('aria-hidden', 'true');
    iframe.setAttribute('tabindex', '-1');
    iframe.title = 'Code sandbox';
    iframe.style.cssText = 'position:absolute;width:0;height:0;border:0;visibility:hidden';
    iframe.src = this.src;
    this.iframe = iframe;
    this.ready = new Promise<void>((resolve, reject) => {
      const timeout = window.setTimeout(() => {
        window.removeEventListener('message', onReady);
        reject(new Error('Sandbox did not start'));
      }, 5000);
      const onReady = (e: MessageEvent) => {
        if (e.source === iframe.contentWindow && (e.data as { type?: string })?.type === 'ready') {
          window.clearTimeout(timeout);
          window.removeEventListener('message', onReady);
          resolve();
        }
      };
      window.addEventListener('message', onReady);
    });
    document.body.appendChild(iframe);
    return this.ready;
  }

  async run(code: string, tests: CodeTest[], timeoutMs: number): Promise<RunResult> {
    if (code.length > MAX_CODE_LENGTH) {
      return failure('unsupported', `Code is too long (max ${MAX_CODE_LENGTH} characters).`);
    }
    try {
      await this.ensureFrame();
    } catch (e) {
      this.ready = null;
      return failure('unsupported', `The code sandbox could not start: ${(e as Error).message}`);
    }
    const runId = `run-${Date.now()}-${++this.counter}`;
    return new Promise<RunResult>((resolve) => {
      // Watchdog: the iframe terminates the worker at timeoutMs; if even the
      // iframe fails to answer, rebuild it.
      const watchdog = window.setTimeout(() => {
        this.pending.delete(runId);
        this.reset();
        resolve(failure('crashed', 'The sandbox stopped responding and was restarted.'));
      }, timeoutMs + 3000);
      this.pending.set(runId, { resolve, watchdog });
      this.iframe!.contentWindow!.postMessage(
        { type: 'run', runId, code, tests: tests.map((t) => ({ id: t.id, assert: t.assert })), timeoutMs },
        '*', // the sandbox has an opaque origin ("null"), so no specific target origin exists
      );
    });
  }

  /**
   * Runs a page lab: checks the page with `tests` in one Worker, and keeps a
   * second one running the learner's page for the preview. `saved` is what
   * each of them finds in localStorage.
   */
  async runPage(files: PageFiles, tests: CodeTest[], timeoutMs: number, saved: { checks?: SavedData; live?: SavedData } = {}): Promise<PageRunResult> {
    const size = files.html.length + (files.css?.length ?? 0) + (files.js?.length ?? 0);
    if (size > MAX_CODE_LENGTH) return pageFailure('unsupported', `The page is too long (max ${MAX_CODE_LENGTH} characters).`);
    try {
      await this.ensureFrame();
    } catch (e) {
      this.ready = null;
      return pageFailure('unsupported', `The code sandbox could not start: ${(e as Error).message}`);
    }
    const runId = `page-${Date.now()}-${++this.counter}`;
    return new Promise<PageRunResult>((resolve) => {
      const watchdog = window.setTimeout(() => {
        this.pendingPages.delete(runId);
        this.reset();
        resolve(pageFailure('crashed', 'The sandbox stopped responding and was restarted.'));
      }, timeoutMs + 3000);
      this.pendingPages.set(runId, { resolve, watchdog });
      this.iframe!.contentWindow!.postMessage(
        { type: 'page-run', runId, html: files.html, css: files.css ?? '', js: files.js ?? '', tests: tests.map((t) => ({ id: t.id, assert: t.assert })), timeoutMs, saved },
        '*',
      );
    });
  }

  /** Passes a click or keystroke from the preview to the live page. */
  pageEvent(session: string, ev: PageEvent): void {
    this.iframe?.contentWindow?.postMessage({ type: 'page-event', session, ev }, '*');
  }

  /** Stops the live page (when the lab closes). */
  stopPage(session: string): void {
    this.iframe?.contentWindow?.postMessage({ type: 'page-stop', session }, '*');
  }

  onPageUpdate(listener: (u: PageUpdate) => void): () => void {
    this.pageListeners.add(listener);
    return () => this.pageListeners.delete(listener);
  }

  reset(): void {
    this.iframe?.remove();
    this.iframe = null;
    this.ready = null;
  }

  dispose(): void {
    window.removeEventListener('message', this.onMessage);
    for (const { watchdog, resolve } of this.pending.values()) {
      window.clearTimeout(watchdog);
      resolve(failure('crashed', 'Sandbox closed.'));
    }
    this.pending.clear();
    for (const { watchdog, resolve } of this.pendingPages.values()) {
      window.clearTimeout(watchdog);
      resolve(pageFailure('crashed', 'Sandbox closed.'));
    }
    this.pendingPages.clear();
    this.reset();
  }
}

function failure(status: RunResult['status'], message: string): RunResult {
  return { status, phase: 'run', logs: [], error: { name: 'SandboxError', message, line: null }, asyncErrors: [], results: [], durationMs: 0 };
}

function pageFailure(status: RunResult['status'], message: string): PageRunResult {
  return { ...failure(status, message), testError: null, tree: null, notices: [], saved: {}, session: '' };
}

function sanitiseTree(t: unknown): PageTree | null {
  if (!t || typeof t !== 'object') return null;
  const o = t as Record<string, unknown>;
  const arr = (v: unknown) => (Array.isArray(v) ? v : []);
  // The preview frame checks every element and attribute again before drawing it.
  return { html: arr(o.html), head: arr(o.head), bodyAttrs: arr(o.bodyAttrs), body: arr(o.body) };
}

/** Text only, and not more than the practice page may keep. */
export function sanitiseSaved(d: unknown): SavedData {
  if (!d || typeof d !== 'object' || Array.isArray(d)) return {};
  const entries = Object.entries(d).filter((e): e is [string, string] => typeof e[1] === 'string');
  return entries.reduce((n, [k, v]) => n + k.length + v.length, 0) > 100_000 ? {} : Object.fromEntries(entries);
}

function sanitiseNotice(n: unknown): PageNotice | null {
  if (!n || typeof n !== 'object') return null;
  const o = n as Record<string, unknown>;
  return { kind: String(o.kind ?? 'notice').slice(0, 20), text: String(o.text ?? '').slice(0, 500) };
}

function sanitisePage(d: Record<string, unknown>, session: string): PageRunResult {
  const base = sanitiseResult(d as Partial<RunResult>);
  const e = d.testError as Record<string, unknown> | null | undefined;
  return {
    ...base,
    testError: e && typeof e === 'object' ? { name: String(e.name ?? 'Error'), message: String(e.message ?? ''), line: typeof e.line === 'number' ? e.line : null } : null,
    tree: sanitiseTree(d.tree),
    notices: Array.isArray(d.notices) ? d.notices.map(sanitiseNotice).filter((n): n is PageNotice => n !== null).slice(0, 50) : [],
    saved: sanitiseSaved(d.saved),
    session,
  };
}

function sanitiseUpdate(d: Record<string, unknown>): PageUpdate | null {
  if (typeof d.session !== 'string') return null;
  const u: PageUpdate = { session: d.session };
  if (d.tree) u.tree = sanitiseTree(d.tree) ?? undefined;
  const log = d.log as Record<string, unknown> | undefined;
  if (log && typeof log === 'object') u.log = { level: String(log.level ?? 'log'), text: String(log.text ?? '').slice(0, 2000) };
  if (d.notice) u.notice = sanitiseNotice(d.notice) ?? undefined;
  if (d.saved) u.saved = sanitiseSaved(d.saved);
  if (d.status === 'timeout') u.status = 'timeout';
  return u;
}

/** Never trust message payloads blindly: coerce to the expected shape, as text. */
function sanitiseResult(d: Partial<RunResult>): RunResult {
  const err = (e: unknown): SandboxError | null => {
    if (!e || typeof e !== 'object') return null;
    const o = e as Record<string, unknown>;
    return { name: String(o.name ?? 'Error'), message: String(o.message ?? ''), line: typeof o.line === 'number' ? o.line : null };
  };
  const status = (['done', 'timeout', 'unsupported', 'crashed', 'superseded'] as const).find((s) => s === d.status) ?? 'crashed';
  return {
    status,
    phase: d.phase === 'compile' ? 'compile' : 'run',
    logs: Array.isArray(d.logs) ? d.logs.slice(0, 220).map((l) => ({ level: String(l?.level ?? 'log'), text: String(l?.text ?? '') })) : [],
    error: err(d.error),
    asyncErrors: Array.isArray(d.asyncErrors) ? d.asyncErrors.map(err).filter((e): e is SandboxError => e !== null).slice(0, 20) : [],
    results: Array.isArray(d.results) ? d.results.map((r) => ({ id: String(r?.id), passed: r?.passed === true, message: String(r?.message ?? '') })) : [],
    durationMs: typeof d.durationMs === 'number' ? d.durationMs : 0,
  };
}

let shared: SandboxClient | null = null;
export function getSandbox(): SandboxClient {
  shared ??= new SandboxClient(`${import.meta.env.BASE_URL}sandbox.html`);
  return shared;
}
