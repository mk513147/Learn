import type { PageTest, RenderCheck } from '../../content/types';
import type { PageEvent, PageTree, TestResult } from './client';

interface Reply {
  results?: TestResult[];
  error?: string;
  height?: number;
  width?: number;
}

/**
 * Talks to one preview frame (public/preview.html): an opaque-origin,
 * sandboxed iframe that draws a practice page from plain data and never runs
 * learner code. Clicks and typing inside it come back through `onEvent`.
 */
export class PreviewFrame {
  readonly iframe: HTMLIFrameElement;
  onEvent: ((ev: PageEvent) => void) | null = null;
  private ready: Promise<void>;
  private markReady!: () => void;
  private seq = 0;
  private waiting = new Map<number, { resolve: (r: Reply) => void; timer: number }>();

  constructor(title: string) {
    const iframe = document.createElement('iframe');
    // allow-scripts WITHOUT allow-same-origin: its own opaque origin, and no forms, popups or navigation.
    iframe.setAttribute('sandbox', 'allow-scripts');
    iframe.title = title;
    iframe.className = 'page-preview-frame';
    iframe.src = `${import.meta.env.BASE_URL}preview.html`;
    this.iframe = iframe;
    this.ready = new Promise<void>((resolve) => { this.markReady = resolve; });
    window.addEventListener('message', this.onMessage);
  }

  private onMessage = (e: MessageEvent) => {
    if (e.source !== this.iframe.contentWindow) return;
    const d = e.data as { type?: string; seq?: number; ev?: unknown } & Reply;
    if (d?.type === 'ready') this.markReady();
    else if (d?.type === 'done' && typeof d.seq === 'number') {
      const w = this.waiting.get(d.seq);
      if (!w) return;
      window.clearTimeout(w.timer);
      this.waiting.delete(d.seq);
      w.resolve({
        results: Array.isArray(d.results) ? d.results.map((r) => ({ id: String(r?.id), passed: r?.passed === true, message: String(r?.message ?? '') })) : undefined,
        error: typeof d.error === 'string' ? d.error : undefined,
        height: typeof d.height === 'number' ? d.height : undefined,
        width: typeof d.width === 'number' ? d.width : undefined,
      });
    } else if (d?.type === 'page-event' && this.onEvent) {
      const ev = d.ev as Partial<PageEvent> | null;
      if (!ev || typeof ev.kind !== 'string' || !Array.isArray(ev.path)) return;
      this.onEvent({
        kind: ev.kind,
        path: ev.path.slice(0, 64).map((n) => Math.max(0, Math.floor(Number(n)) || 0)),
        value: ev.value === undefined ? undefined : String(ev.value).slice(0, 10_000),
        key: ev.key === undefined ? undefined : String(ev.key).slice(0, 40),
        code: ev.code === undefined ? undefined : String(ev.code).slice(0, 40),
        x: Number(ev.x) || 0,
        y: Number(ev.y) || 0,
      });
    }
  };

  private async send(msg: Record<string, unknown>): Promise<Reply> {
    await this.ready;
    const seq = ++this.seq;
    return new Promise<Reply>((resolve) => {
      const timer = window.setTimeout(() => {
        this.waiting.delete(seq);
        resolve({ error: 'The preview did not answer.' });
      }, 5000);
      this.waiting.set(seq, { resolve, timer });
      this.iframe.contentWindow?.postMessage({ ...msg, seq }, '*');
    });
  }

  /** Draws (or updates) a practice page. Interactive pages send clicks and typing back. */
  render(tree: PageTree, css: string, interactive: boolean): Promise<Reply> {
    return this.send({ type: 'render', tree, css, interactive });
  }

  /** Draws trusted lesson HTML (an example in a lesson). */
  renderHtml(html: string, css: string): Promise<Reply> {
    return this.send({ type: 'render-html', html, css });
  }

  check(checks: { id: string; render: RenderCheck }[]): Promise<Reply> {
    return this.send({ type: 'check', checks });
  }

  dispose(): void {
    window.removeEventListener('message', this.onMessage);
    for (const [, w] of this.waiting) {
      window.clearTimeout(w.timer);
      w.resolve({ error: 'The preview was closed.' });
    }
    this.waiting.clear();
    this.onEvent = null;
    this.iframe.remove();
  }
}

export type RenderTest = Extract<PageTest, { render: RenderCheck }>;

const DEFAULT_VIEWPORT = 800;
const sleep = (ms: number) => new Promise((r) => window.setTimeout(r, ms));

/**
 * Measures a page with the real browser engine: draws it in a hidden frame at
 * each test's page width, then runs the render checks there.
 */
export async function measurePage(tree: PageTree, css: string, tests: RenderTest[]): Promise<TestResult[]> {
  if (tests.length === 0) return [];
  const frame = new PreviewFrame('Page measurements');
  frame.iframe.setAttribute('aria-hidden', 'true');
  frame.iframe.tabIndex = -1;
  // On screen but invisible, so the browser lays it out like any page.
  frame.iframe.style.cssText = `position:fixed;left:0;top:0;height:600px;width:${DEFAULT_VIEWPORT}px;border:0;opacity:0;pointer-events:none;z-index:-1`;
  document.body.appendChild(frame.iframe);
  const results: TestResult[] = [];
  try {
    const widths = [...new Set(tests.map((t) => t.viewport ?? DEFAULT_VIEWPORT))];
    for (const width of widths) {
      const group = tests.filter((t) => (t.viewport ?? DEFAULT_VIEWPORT) === width);
      frame.iframe.style.width = `${width}px`;
      frame.iframe.getBoundingClientRect();
      // A resize reaches the frame a moment later; wait until it reports the new width.
      let reply = await frame.render(tree, css, false);
      for (let i = 0; i < 40 && reply.width !== undefined && Math.abs(reply.width - width) > 1; i++) {
        await sleep(25);
        reply = await frame.render(tree, css, false);
      }
      const checked = await frame.check(group.map((t) => ({ id: t.id, render: t.render })));
      for (const t of group) {
        const r = checked.results?.find((x) => x.id === t.id);
        results.push(r ?? { id: t.id, passed: false, message: checked.error ?? 'The preview could not measure the page.' });
      }
    }
  } finally {
    frame.dispose();
  }
  return results;
}
