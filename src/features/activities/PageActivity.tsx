import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import type { PageActivity, PageFiles, PageTest } from '../../content/types';
import { store, useAppState } from '../../app/store';
import { activityKey } from '../../engine/progress/engine';
import { carryOver, newPart, pageToRun } from '../../engine/project/carry';
import { getSandbox, sanitiseSaved, type PageNotice, type PageRunResult, type SavedData, type TestResult } from '../../engine/sandbox/client';
import { measurePage, PreviewFrame, type RenderTest } from '../../engine/sandbox/preview';
import { CodeBlock } from '../../ui/CodeBlock';
import type { ActivityProps } from './ActivityScreen';

const CodeEditor = lazy(() => import('./CodeEditor'));
const DRAFT_PREFIX = 'code-odyssey:draft:';

/** The learner's files when a lab was last passed. The next step of a guided project goes on from them. */
const PASSED = ':passed';

type FileName = 'html' | 'css' | 'js';
const FILE_ORDER: FileName[] = ['html', 'css', 'js'];
const FILE_LABEL: Record<FileName, string> = { html: 'index.html', css: 'styles.css', js: 'script.js' };

function loadDraft(key: string, names: FileName[]): PageFiles | null {
  try {
    const raw = localStorage.getItem(DRAFT_PREFIX + key);
    if (!raw) return null;
    const d = JSON.parse(raw) as Record<string, unknown>;
    if (typeof d.html !== 'string') return null;
    const files: PageFiles = { html: d.html };
    for (const n of names) if (n !== 'html' && typeof d[n] === 'string') files[n] = d[n] as string;
    return files;
  } catch {
    return null;
  }
}
function saveDraft(key: string, files: PageFiles | null) {
  try {
    if (files === null) localStorage.removeItem(DRAFT_PREFIX + key);
    else localStorage.setItem(DRAFT_PREFIX + key, JSON.stringify(files));
  } catch {
    /* drafts are best-effort; progress itself lives in IndexedDB */
  }
}
/** What the learner's page keeps in its practice localStorage. All steps of a project share it. */
function loadSaved(topicId: string): SavedData {
  try { return sanitiseSaved(JSON.parse(localStorage.getItem(`${DRAFT_PREFIX}${topicId}:saved`) ?? '{}')); } catch { return {}; }
}
function keepSaved(topicId: string, saved: SavedData) {
  try {
    if (Object.keys(saved).length === 0) localStorage.removeItem(`${DRAFT_PREFIX}${topicId}:saved`);
    else localStorage.setItem(`${DRAFT_PREFIX}${topicId}:saved`, JSON.stringify(saved));
  } catch {
    /* best-effort, like drafts */
  }
}
const same = (a: PageFiles, b: PageFiles) => a.html === b.html && (a.css ?? '') === (b.css ?? '') && (a.js ?? '') === (b.js ?? '');
const isRender = (t: PageTest): t is RenderTest => 'render' in t;

interface Outcome {
  run: PageRunResult;
  results: TestResult[];
}

/**
 * Page lab: the learner edits HTML, CSS and JavaScript and sees the page in a
 * live preview. Their script runs in the sandbox Worker against a DOM shim;
 * the preview frame only draws what it is sent. Checks run in the Worker
 * (structure, behaviour) and in a hidden preview frame (styles, layout).
 */
export default function PageActivityView({ topic, activity, report }: ActivityProps<PageActivity>) {
  const key = activityKey(topic.id, activity.id);
  const names = FILE_ORDER.filter((n) => activity.starter[n] !== undefined);
  const before = topic.lesson!.activities.find((a): a is PageActivity => a.id === activity.continues && a.kind === 'page');
  const [own] = useState(() => (before ? loadDraft(activityKey(topic.id, before.id) + PASSED, names) : null));
  const [starter, setStarter] = useState<PageFiles>(() => (before ? carryOver(activity, before, own) : activity.starter));
  const isLocked = (n: FileName | 'page') => n === 'page' || (n !== 'js' && Boolean(activity.locked?.includes(n)));
  const draft = useRef(loadDraft(key, names));
  // Ready-made files always come from the lab, never from an old draft.
  if (draft.current) for (const n of activity.locked ?? []) draft.current[n] = activity.starter[n] ?? '';
  const [files, setFiles] = useState<PageFiles>(draft.current ?? starter);
  const isNew = (n: FileName) => Boolean(before && !isLocked(n) && newPart(activity, before, n).trim());
  const [tab, setTab] = useState<FileName | 'page'>(names.find(isNew) ?? names.find((n) => !isLocked(n)) ?? 'html');
  const [resetKey, setResetKey] = useState(0);
  const [running, setRunning] = useState(false);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [consoleLines, setConsoleLines] = useState<{ level: string; text: string }[]>([]);
  const [notices, setNotices] = useState<PageNotice[]>([]);
  const [stopped, setStopped] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [message, setMessage] = useState<string | null>(draft.current && !same(draft.current, starter) ? 'Your previous draft was restored.' : own ? 'This step goes on with your own code from the step before.' : null);
  const settings = useAppState((s) => s.settings);
  const rec = useAppState((s) => s.progress.activities[key]);
  const runningRef = useRef(false);
  const sessionRef = useRef<string | null>(null);
  const shownCss = useRef('');
  const frameRef = useRef<PreviewFrame | null>(null);
  const previewHost = useRef<HTMLDivElement>(null);
  const hasScript = names.includes('js');

  // Autosave drafts so an interrupted exercise loses nothing.
  useEffect(() => {
    const t = window.setTimeout(() => saveDraft(key, same(files, starter) ? null : files), 400);
    return () => window.clearTimeout(t);
  }, [files, key, starter]);

  // The visible preview, and the live page behind it.
  useEffect(() => {
    const frame = new PreviewFrame('Preview of your page');
    previewHost.current?.appendChild(frame.iframe);
    frame.onEvent = (ev) => {
      if (sessionRef.current) getSandbox().pageEvent(sessionRef.current, ev);
    };
    frameRef.current = frame;
    const unsubscribe = getSandbox().onPageUpdate((u) => {
      if (u.session !== sessionRef.current) return;
      if (u.tree) void frame.render(u.tree, shownCss.current, true);
      if (u.log) setConsoleLines((l) => (l.length < 220 ? [...l, u.log!] : l));
      if (u.notice) setNotices((n) => [...n.slice(-19), u.notice!]);
      if (u.saved) keepSaved(topic.id, u.saved);
      if (u.status === 'timeout') setStopped(true);
    });
    return () => {
      unsubscribe();
      if (sessionRef.current) getSandbox().stopPage(sessionRef.current);
      sessionRef.current = null;
      frame.dispose();
      frameRef.current = null;
    };
  }, [topic.id]);

  /** Loads the page into the preview; with `check`, also runs every test and records the attempt. */
  const load = useCallback(async (current: PageFiles, check: boolean) => {
    const domTests = activity.tests.filter((t): t is Extract<PageTest, { assert: string }> => 'assert' in t);
    const r = await getSandbox().runPage(pageToRun(activity, current), check ? domTests : [], settings.sandboxTimeoutMs, { checks: activity.savedData, live: loadSaved(topic.id) });
    if (r.status === 'superseded') return;
    if (sessionRef.current && sessionRef.current !== r.session) getSandbox().stopPage(sessionRef.current);
    sessionRef.current = r.status === 'done' ? r.session : null;
    shownCss.current = current.css ?? '';
    if (r.status === 'done') keepSaved(topic.id, r.saved);
    setConsoleLines(r.logs);
    setNotices(r.notices);
    setStopped(r.status === 'timeout');
    if (r.tree) await frameRef.current?.render(r.tree, shownCss.current, true);
    if (!check) {
      setOutcome((o) => (o ? { ...o, run: r } : o));
      return;
    }
    const measured = r.tree && r.status === 'done' ? await measurePage(r.tree, current.css ?? '', activity.tests.filter(isRender)) : [];
    const results = activity.tests.map((t) => r.results.find((x) => x.id === t.id) ?? measured.find((x) => x.id === t.id) ?? { id: t.id, passed: false, message: 'Not checked: the page did not finish loading.' });
    setOutcome({ run: r, results });
    const passedCount = results.filter((x) => x.passed).length;
    const passed = r.status === 'done' && results.length > 0 && passedCount === results.length;
    if (passed) saveDraft(key + PASSED, current);
    if (r.status === 'done' || r.status === 'timeout') report({ score: results.length ? passedCount / results.length : 0, passed });
  }, [activity, key, report, settings.sandboxTimeoutMs, topic.id]);

  // Show the page as soon as the lab opens.
  const loaded = useRef(false);
  useEffect(() => {
    if (loaded.current) return;
    loaded.current = true;
    void load(files, false);
  }, [files, load]);

  // Pages without a script redraw as you type.
  useEffect(() => {
    if (hasScript || !loaded.current) return;
    const t = window.setTimeout(() => { if (!runningRef.current) void load(files, false); }, 500);
    return () => window.clearTimeout(t);
  }, [files, hasScript, load]);

  const run = async () => {
    if (runningRef.current) return;
    if (!files.html.trim() && !(files.css ?? '').trim() && !(files.js ?? '').trim()) {
      setMessage('The files are empty: write something first, or press Reset to get the starting files back.');
      return;
    }
    runningRef.current = true;
    setRunning(true);
    setMessage(null);
    try {
      await load(files, true);
    } finally {
      runningRef.current = false;
      setRunning(false);
    }
  };

  const startFrom = (start: PageFiles, question: string) => {
    if (!same(files, starter) && !window.confirm(question)) return;
    setStarter(start);
    setFiles(start);
    saveDraft(key, null);
    keepSaved(topic.id, {});
    setResetKey((k) => k + 1);
    setOutcome(null);
    setMessage(null);
    void load(start, false);
  };
  const reset = () => startFrom(starter, 'Reset every file to its starting version? Your changes will be lost.');
  const canSwap = Boolean(own && before);
  // In a later step of a project, the new part stands at the end: open the editor there.
  const openAt = before && tab !== 'page' ? newPart(activity, before, tab).trim().split('\n')[0] : undefined;
  const usesOwn = !same(starter, activity.starter);

  const canReveal = Boolean(rec?.passed) || (rec?.attempts ?? 0) >= activity.solutionAfterAttempts;
  const reveal = () => {
    if (!rec?.passed && !window.confirm('Revealing the solution reduces the XP for this activity to 25%, and the topic will be scheduled for an earlier review. Reveal it?')) return;
    store.recordSolutionViewed(topic.id, activity.id);
    setShowSolution(true);
  };

  const run_ = outcome?.run;
  const passedCount = outcome ? outcome.results.filter((r) => r.passed).length : 0;

  return (
    <div className="code-lab kind-page">
      <div className="lab-grid page-lab-grid">
        <section className="lab-editor" aria-label="Page files">
          <div className="lab-toolbar">
            <div className="file-tabs" role="tablist" aria-label="Files">
              {names.map((n) => (
                <button key={n} role="tab" aria-selected={tab === n} className={tab === n ? 'active' : ''} onClick={() => setTab(n)}>{FILE_LABEL[n]}{isLocked(n) && <span aria-label="read only"> 🔒</span>}</button>
              ))}
              {activity.pageScript && <button role="tab" aria-selected={tab === 'page'} className={tab === 'page' ? 'active' : ''} onClick={() => setTab('page')}>page.js<span aria-label="read only"> 🔒</span></button>}
            </div>
            <div className="toolbar-actions">
              {canSwap && (
                <button className="btn small" onClick={() => startFrom(usesOwn ? activity.starter : carryOver(activity, before!, own), 'Start this step again? Your changes in this step will be lost.')} title="Choose whose code of the earlier steps this step starts with">
                  {usesOwn ? 'Start from our code' : 'Start from my code'}
                </button>
              )}
              <button className="btn small" onClick={reset}>Reset</button>
              <button className="btn small primary" onClick={() => void run()} disabled={running} title="Check your page (Ctrl+Enter)">
                {running ? 'Checking…' : '▶ Run checks'}
              </button>
            </div>
          </div>
          <Suspense fallback={<div className="loading">Loading editor…</div>}>
            <CodeEditor
              key={`${tab}-${resetKey}`}
              language={tab === 'page' ? 'js' : tab}
              readOnly={isLocked(tab)}
              openAt={openAt || undefined}
              value={tab === 'page' ? activity.pageScript! : files[tab] ?? ''}
              onChange={(v) => { if (!isLocked(tab)) setFiles((f) => ({ ...f, [tab]: v })); }}
              onRun={() => void run()}
              fontSize={settings.editorFontSize}
              ariaLabel={`${tab === 'page' ? 'page.js' : FILE_LABEL[tab]} for ${activity.title}`}
            />
          </Suspense>
          {isLocked(tab) && <p className="muted editor-help">This file is ready-made. You can look at it, but you do not need to understand it yet.</p>}
          <p className="muted editor-help">
            Ctrl+Enter runs the checks. Press Esc, then Tab, to leave the editor with the keyboard.
            {hasScript
              ? ' Your script runs in an isolated sandbox with a practice copy of the page. It cannot measure sizes (they read as 0), and it is stopped if it runs for too long.'
              : ' The preview updates as you type.'}
          </p>
        </section>

        <section className="lab-output page-output" aria-label="Preview and results">
          <div className="preview-head">
            <h3>Preview</h3>
            <span className="muted">{hasScript ? 'Click and type in it: your script answers.' : 'Your page, drawn by the browser.'}</span>
            {hasScript && <button className="btn small" onClick={() => void load(files, false)} title="Load the page again, as a visitor would">↻ Reload page</button>}
          </div>
          <div className={`page-preview${topic.moduleId === 'proj' ? ' tall' : ''}`} ref={previewHost} />
          {stopped && (
            <div className="run-error"><strong>Your page stopped.</strong> A script ran for longer than {settings.sandboxTimeoutMs / 1000}s without finishing. Look for a loop that never ends.</div>
          )}
          {notices.length > 0 && (
            <ul className="page-notices" aria-live="polite">
              {notices.map((n, i) => <li key={i} className={`notice-${n.kind}`}>{n.text}</li>)}
            </ul>
          )}
          {message && <p className="form-warning">{message}</p>}
          {run_?.status === 'done' && run_.error && (
            <div className="run-error">
              <strong>{run_.error.name}{run_.error.line ? ` (line ${run_.error.line})` : ''}:</strong> {run_.error.message}
              {run_.phase === 'compile' && <p className="muted">This is a syntax error, so none of your script ran. Look for a bracket or a quote without its partner, or a missing comma.</p>}
            </div>
          )}
          {run_?.asyncErrors.map((e, i) => <div key={i} className="run-error"><strong>{e.name}:</strong> {e.message}</div>)}
          {(run_?.status === 'unsupported' || run_?.status === 'crashed') && <div className="run-error"><strong>Sandbox problem.</strong> {run_.error?.message}</div>}
          {hasScript && (
            <>
              <h3>Console</h3>
              <pre className="console">
                {consoleLines.length === 0 ? <span className="muted">(no output)</span> : consoleLines.map((l, i) => <div key={i} className={`log-${l.level}`}>{l.text}</div>)}
              </pre>
            </>
          )}
          {outcome ? (
            <>
              <h3>Checks <span className="muted">{passedCount}/{activity.tests.length} passing</span></h3>
              <ul className="test-list">
                {activity.tests.map((t) => {
                  const r = outcome.results.find((x) => x.id === t.id);
                  return (
                    <li key={t.id} className={r?.passed ? 'pass' : 'fail'}>
                      <span className="test-icon" aria-hidden="true">{r?.passed ? '✓' : '✗'}</span>
                      <span>
                        {t.description}
                        {r && !r.passed && r.message && <small>{r.message}</small>}
                      </span>
                      <span className="sr-only">{r?.passed ? 'passed' : 'failed'}</span>
                    </li>
                  );
                })}
              </ul>
            </>
          ) : (
            <p className="muted">Press Run checks to see which goals your page meets.</p>
          )}
        </section>
      </div>

      <div className="solution-area">
        {showSolution ? (
          <>
            <h3>Worked solution</h3>
            {names.filter((n) => !isLocked(n)).map((n) => <CodeBlock key={n} code={activity.solution[n] ?? ''} language={n} caption={FILE_LABEL[n]} />)}
          </>
        ) : canReveal ? (
          <button className="btn" onClick={reveal}>{rec?.passed ? 'Compare with the reference solution' : 'Reveal the solution'}</button>
        ) : (
          <p className="muted">The worked solution unlocks after {activity.solutionAfterAttempts} attempts. Use the hints first — struggling productively is where learning happens.</p>
        )}
      </div>
    </div>
  );
}
