import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import type { JavaActivity, JavaFile } from '../../content/types';
import { store, useAppState } from '../../app/store';
import { activityKey } from '../../engine/progress/engine';
import { runJava, stopJava, type JavaOutcome, type JavaResult } from '../../engine/java/client';
import { CodeBlock } from '../../ui/CodeBlock';
import { RichText } from '../../ui/RichText';
import type { ActivityProps } from './ActivityScreen';
import { JavaStatusPanel, useJavaStatus } from './JavaSetup';

const CodeEditor = lazy(() => import('./CodeEditor'));
const DRAFT_PREFIX = 'code-odyssey:draft:';
/** Java itself needs a moment to start, so it gets more time than a JavaScript lab. */
const TIMEOUT_MS = 6000;

/** Saved text of the learner's files. A file that is not in the draft keeps its starting version. */
function loadDraft(key: string, starter: JavaFile[]): JavaFile[] | null {
  try {
    const saved = JSON.parse(localStorage.getItem(DRAFT_PREFIX + key) ?? 'null') as Record<string, unknown> | null;
    if (!saved || typeof saved !== 'object') return null;
    return starter.map((f) => (typeof saved[f.name] === 'string' ? { name: f.name, source: saved[f.name] as string } : f));
  } catch {
    return null;
  }
}
function saveDraft(key: string, files: JavaFile[] | null) {
  try {
    if (files === null) localStorage.removeItem(DRAFT_PREFIX + key);
    else localStorage.setItem(DRAFT_PREFIX + key, JSON.stringify(Object.fromEntries(files.map((f) => [f.name, f.source]))));
  } catch {
    /* drafts are best-effort; progress itself lives in IndexedDB */
  }
}
const same = (a: JavaFile[], b: JavaFile[]) => a.every((f, i) => f.source === b[i]?.source);

/** The learner's files are compiled and run by the JDK on their computer, through the desktop app. */
export default function JavaActivityView({ topic, activity, report }: ActivityProps<JavaActivity>) {
  const key = activityKey(topic.id, activity.id);
  const { starter } = activity;
  const draft = useRef(loadDraft(key, starter));
  const [files, setFiles] = useState(draft.current ?? starter);
  const readable = (activity.support ?? []).filter((f) => !f.hidden);
  const [tab, setTab] = useState(starter[0]?.name ?? '');
  const [input, setInput] = useState(activity.input ?? '');
  const [resetKey, setResetKey] = useState(0);
  const [running, setRunning] = useState(false);
  const [outcome, setOutcome] = useState<JavaOutcome | null>(null);
  const [showSolution, setShowSolution] = useState(false);
  const [notice, setNotice] = useState<string | null>(draft.current && !same(draft.current, starter) ? 'Your previous draft was restored.' : null);
  const settings = useAppState((s) => s.settings);
  const rec = useAppState((s) => s.progress.activities[key]);
  const runningRef = useRef(false);
  const java = useJavaStatus();
  const timeoutMs = activity.timeoutMs ?? TIMEOUT_MS;

  // Autosave drafts so an interrupted exercise loses nothing.
  useEffect(() => {
    const t = window.setTimeout(() => saveDraft(key, same(files, starter) ? null : files), 400);
    return () => window.clearTimeout(t);
  }, [files, key, starter]);

  // Leaving the page must not leave a program running.
  useEffect(() => () => { if (runningRef.current) void stopJava(); }, []);

  const run = async () => {
    if (runningRef.current || java.status?.status !== 'ready') return;
    runningRef.current = true;
    setRunning(true);
    setNotice(null);
    try {
      const o = await runJava({
        files: [...files, ...(activity.support ?? []).map(({ name, source }) => ({ name, source }))],
        checks: activity.tests.map((t) => t.assert),
        mainClass: activity.mainClass === undefined ? 'Main' : activity.mainClass,
        input,
        timeoutMs,
      });
      setOutcome(o);
      if (o.kind === 'missing') void java.look();
      if (o.kind === 'result') {
        const passedCount = o.result.checks.filter((c) => c.passed).length;
        report({ score: passedCount / activity.tests.length, passed: o.result.status === 'done' && passedCount === activity.tests.length });
      }
    } finally {
      runningRef.current = false;
      setRunning(false);
    }
  };

  const reset = () => {
    if (!same(files, starter) && !window.confirm('Reset every file to its starting version? Your changes will be lost.')) return;
    setFiles(starter);
    setInput(activity.input ?? '');
    saveDraft(key, null);
    setResetKey((k) => k + 1);
    setOutcome(null);
  };

  const canReveal = Boolean(rec?.passed) || (rec?.attempts ?? 0) >= activity.solutionAfterAttempts;
  const reveal = () => {
    if (!rec?.passed && !window.confirm('Revealing the solution reduces the XP for this activity to 25%, and the topic will be scheduled for an earlier review. Reveal it?')) return;
    store.recordSolutionViewed(topic.id, activity.id);
    setShowSolution(true);
  };

  const ready = java.status?.status === 'ready';
  const own = files.find((f) => f.name === tab);
  const shown = own ?? readable.find((f) => f.name === tab);
  const allPassed = outcome?.kind === 'result' && outcome.result.status === 'done' && outcome.result.checks.every((c) => c.passed);

  return (
    <div className="code-lab kind-java">
      {java.status && !ready && <JavaStatusPanel {...java} />}
      <div className="lab-grid">
        <section className="lab-editor" aria-label="Java files">
          <div className="lab-toolbar">
            <div className="file-tabs" role="tablist" aria-label="Files">
              {[...files, ...readable].map((f) => (
                <button key={f.name} role="tab" aria-selected={tab === f.name} className={tab === f.name ? 'active' : ''} onClick={() => setTab(f.name)}>
                  {f.name}{readable.includes(f) && <span className="muted"> (read only)</span>}
                </button>
              ))}
            </div>
            <div className="toolbar-actions">
              <button className="btn small" onClick={reset}>Reset</button>
              {running
                ? <button className="btn small" onClick={() => void stopJava()}>■ Stop</button>
                : <button className="btn small primary" onClick={() => void run()} disabled={!ready} title={ready ? 'Build and run your program (Ctrl+Enter)' : 'Install Java first'}>▶ Run</button>}
            </div>
          </div>
          <Suspense fallback={<div className="loading">Loading editor…</div>}>
            <CodeEditor
              key={`${tab}-${resetKey}`}
              language={tab.endsWith('.java') ? 'java' : 'text'}
              value={shown?.source ?? ''}
              readOnly={!own}
              onChange={(v) => setFiles((all) => all.map((f) => (f.name === tab ? { ...f, source: v } : f)))}
              onRun={() => void run()}
              fontSize={settings.editorFontSize}
              ariaLabel={`${tab} for ${activity.title}`}
            />
          </Suspense>
          {activity.input !== undefined && (
            <label className="java-input">
              <span>What you type while the program runs, one answer per line</span>
              <textarea value={input} onChange={(e) => setInput(e.target.value)} rows={Math.min(6, input.split('\n').length + 1)} spellCheck={false} />
            </label>
          )}
          <p className="muted editor-help">
            Ctrl+Enter runs the program. Press Esc, then Tab, to leave the editor with the keyboard. Java runs as a normal program on your computer, with a limit of {timeoutMs / 1000} seconds. It can reach your files, so only run code that you understand.
          </p>
        </section>

        <section className="lab-output" aria-label="Results" aria-live="polite">
          {notice && <p className="form-warning">{notice}</p>}
          {running && <p className="muted">Building and running your program…</p>}
          {!running && !outcome && !notice && <p className="muted">Run your program to see what it prints, and which checks pass.</p>}
          {!running && outcome?.kind === 'stopped' && <p className="form-warning">You stopped the program.</p>}
          {!running && outcome?.kind === 'failed' && <div className="run-error"><strong>Java could not run.</strong> {outcome.message}</div>}
          {!running && outcome?.kind === 'result' && <JavaOutput result={outcome.result} activity={activity} timeoutMs={timeoutMs} onOpen={(f) => { if ([...files, ...readable].some((x) => x.name === f)) setTab(f); }} />}
        </section>
      </div>

      {allPassed && activity.rootCause && (
        <div className="callout tone-insight root-cause">
          <strong>Root cause</strong>
          <RichText text={activity.rootCause} />
        </div>
      )}

      <div className="solution-area">
        {showSolution ? (
          <>
            <h3>Worked solution</h3>
            {activity.solution.map((f) => <CodeBlock key={f.name} code={f.source.trimEnd()} language={f.name.endsWith('.java') ? 'java' : 'text'} caption={activity.solution.length > 1 ? f.name : undefined} />)}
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

function JavaOutput({ result, activity, timeoutMs, onOpen }: { result: JavaResult; activity: JavaActivity; timeoutMs: number; onOpen(file: string): void }) {
  const passed = result.checks.filter((c) => c.passed).length;
  const place = (file: string, line: number) => <button className="link-button" onClick={() => onOpen(file)}>{file}, line {line}</button>;
  return (
    <div className="run-output">
      {result.status === 'compile' && (
        <div className="run-error">
          <strong>Java could not build your program, so nothing ran.</strong>
          <ul className="java-errors">
            {result.compileErrors.map((e, i) => <li key={i}>{place(e.file, e.line)}: <span className="java-message">{e.message}</span></li>)}
          </ul>
          <p className="muted">Fix the first error first. One mistake often causes several messages.</p>
        </div>
      )}
      {result.status === 'timeout' && (
        <div className="run-error">
          <strong>Stopped after {timeoutMs / 1000}s.</strong> Your program did not finish. Look for a loop that never ends.
        </div>
      )}
      {result.status === 'exit' && <div className="run-error"><strong>The program ended itself early.</strong> It called System.exit, so the checks could not run.</div>}
      {result.error && (
        <div className="run-error">
          <strong>Your program stopped with an error{result.error.line > 0 && <> in {place(result.error.file, result.error.line)}</>}.</strong>
          <pre className="java-trace">{result.error.trace}</pre>
        </div>
      )}

      {result.status !== 'compile' && activity.mainClass !== null && (
        <>
          <h3>What it printed</h3>
          <pre className="console">{result.output || <span className="muted">(nothing)</span>}</pre>
        </>
      )}

      <h3>Checks <span className="muted">{passed}/{activity.tests.length} passing</span></h3>
      <ul className="test-list">
        {activity.tests.map((t, i) => {
          const r = result.checks[i];
          return (
            <li key={t.id} className={r?.passed ? 'pass' : 'fail'}>
              <span className="test-icon" aria-hidden="true">{r?.passed ? '✓' : '✗'}</span>
              <span>
                {t.description}
                {r && !r.passed && r.message && <small className="java-message">{r.message}</small>}
              </span>
              <span className="sr-only">{r?.passed ? 'passed' : 'failed'}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
