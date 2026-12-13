import type { CodeTest } from '../../content/types';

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
  private counter = 0;

  constructor(private src: string) {
    window.addEventListener('message', this.onMessage);
  }

  private onMessage = (event: MessageEvent) => {
    if (!this.iframe || event.source !== this.iframe.contentWindow) return;
    const data = event.data as { type?: string; runId?: string } & Partial<RunResult>;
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
    this.reset();
  }
}

function failure(status: RunResult['status'], message: string): RunResult {
  return { status, phase: 'run', logs: [], error: { name: 'SandboxError', message, line: null }, asyncErrors: [], results: [], durationMs: 0 };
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
