import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import type { CodeActivity, DebugActivity } from '../../content/types';
import { store, useAppState } from '../../app/store';
import { activityKey } from '../../engine/progress/engine';
import { getSandbox, type RunResult } from '../../engine/sandbox/client';
import { CodeBlock } from '../../ui/CodeBlock';
import { inline, RichText } from '../../ui/RichText';
import type { ActivityProps } from './ActivityScreen';

const CodeEditor = lazy(() => import('./CodeEditor'));
const DRAFT_PREFIX = 'code-odyssey:draft:';

function loadDraft(key: string): string | null {
  try {
    return localStorage.getItem(DRAFT_PREFIX + key);
  } catch {
    return null;
  }
}
function saveDraft(key: string, code: string | null) {
  try {
    if (code === null) localStorage.removeItem(DRAFT_PREFIX + key);
    else localStorage.setItem(DRAFT_PREFIX + key, code);
  } catch {
    /* drafts are best-effort; progress itself lives in IndexedDB */
  }
}

/** Code lab and debugging simulator: same engine, different framing. */
export default function CodeActivityView({ topic, activity, report }: ActivityProps<CodeActivity | DebugActivity>) {
  const key = activityKey(topic.id, activity.id);
  const starter = activity.kind === 'code' ? activity.starterCode : activity.buggyCode;
  const draft = useRef(loadDraft(key));
  const [code, setCode] = useState(draft.current ?? starter);
  const [resetKey, setResetKey] = useState(0);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<RunResult | null>(null);
  const [showSolution, setShowSolution] = useState(false);
  const [notice, setNotice] = useState<string | null>(draft.current && draft.current !== starter ? 'Your previous draft was restored.' : null);
  const settings = useAppState((s) => s.settings);
  const rec = useAppState((s) => s.progress.activities[key]);
  const runningRef = useRef(false);

  // Autosave drafts so an interrupted exercise (closing the app, navigating away) loses nothing.
  useEffect(() => {
    const t = window.setTimeout(() => saveDraft(key, code === starter ? null : code), 400);
    return () => window.clearTimeout(t);
  }, [code, key, starter]);

  const run = async () => {
    if (runningRef.current) return; // no duplicate runs from double-clicks / Ctrl+Enter spam
    if (!code.trim()) {
      setNotice('The editor is empty — write some code first, or press Reset to restore the starter code.');
      return;
    }
    runningRef.current = true;
    setRunning(true);
    setNotice(null);
    try {
      const r = await getSandbox().run(code, activity.tests, settings.sandboxTimeoutMs);
      setResult(r);
      const total = activity.tests.length;
      const passedCount = r.results.filter((x) => x.passed).length;
      const passed = r.status === 'done' && total > 0 && passedCount === total;
      if (r.status === 'done' || r.status === 'timeout') {
        report({ score: total ? passedCount / total : 0, passed });
      }
    } finally {
      runningRef.current = false;
      setRunning(false);
    }
  };

  const reset = () => {
    if (code !== starter && !window.confirm('Reset the editor to the starting code? Your changes will be lost.')) return;
    setCode(starter);
    saveDraft(key, null);
    setResetKey((k) => k + 1);
    setResult(null);
  };

  // Based on persisted attempts, so the rule survives restarts.
  const canReveal = Boolean(rec?.passed) || (rec?.attempts ?? 0) >= activity.solutionAfterAttempts;
  const reveal = () => {
    if (!rec?.passed && !window.confirm('Revealing the solution reduces the XP for this activity to 25%, and the topic will be scheduled for an earlier review. Reveal it?')) return;
    store.recordSolutionViewed(topic.id, activity.id);
    setShowSolution(true);
  };

  const allPassed = result?.status === 'done' && result.results.length > 0 && result.results.every((r) => r.passed);

  return (
    <div className={`code-lab kind-${activity.kind}`}>
      {activity.kind === 'debug' && <IncidentBrief activity={activity} />}

      <div className="lab-grid">
        <section className="lab-editor" aria-label="Code editor">
          <div className="lab-toolbar">
            <span className="muted">{activity.kind === 'debug' ? 'session.js — fix the bug' : 'solution.js'}</span>
            <div className="toolbar-actions">
              <button className="btn small" onClick={reset}>Reset</button>
              <button className="btn small primary" onClick={() => void run()} disabled={running} title="Run tests (Ctrl+Enter)">
                {running ? 'Running…' : '▶ Run tests'}
              </button>
            </div>
          </div>
          <Suspense fallback={<div className="loading">Loading editor…</div>}>
            <CodeEditor value={code} onChange={setCode} onRun={() => void run()} fontSize={settings.editorFontSize} ariaLabel={`Code editor for ${activity.title}`} resetKey={resetKey} />
          </Suspense>
          <p className="muted editor-help">Ctrl+Enter runs the tests. Press Esc, then Tab, to leave the editor with the keyboard. Code runs in an isolated sandbox with no network or file access, and is stopped after {settings.sandboxTimeoutMs / 1000}s.</p>
        </section>

        <section className="lab-output" aria-label="Results" aria-live="polite">
          {notice && <p className="form-warning">{notice}</p>}
          {!result && !notice && <p className="muted">Run your code to see console output and test results here.</p>}
          {result && <RunOutput result={result} activity={activity} timeoutMs={settings.sandboxTimeoutMs} />}
        </section>
      </div>

      {allPassed && activity.kind === 'debug' && (
        <div className="callout tone-insight root-cause">
          <strong>Root cause</strong>
          <RichText text={activity.rootCause} />
        </div>
      )}

      <div className="solution-area">
        {showSolution ? (
          <>
            <h3>Worked solution</h3>
            <CodeBlock code={activity.solution} language="js" />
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

function IncidentBrief({ activity }: { activity: DebugActivity }) {
  const [tab, setTab] = useState(0);
  return (
    <div className="incident">
      <article className={`ticket severity-${activity.ticket.severity}`}>
        <header>
          <span className="severity">{activity.ticket.severity}</span>
          <h2>{activity.ticket.title}</h2>
          <span className="muted">Reported by {activity.ticket.reporter}</span>
        </header>
        <p>{inline(activity.ticket.body)}</p>
      </article>
      <div className="evidence">
        <div className="tabs" role="tablist" aria-label="Evidence">
          {activity.evidence.map((e, i) => (
            <button key={e.label} role="tab" aria-selected={tab === i} className={tab === i ? 'active' : ''} onClick={() => setTab(i)}>{e.label}</button>
          ))}
        </div>
        <pre className="evidence-body" role="tabpanel" tabIndex={0}>{activity.evidence[tab]?.content}</pre>
      </div>
    </div>
  );
}

function RunOutput({ result, activity, timeoutMs }: { result: RunResult; activity: CodeActivity | DebugActivity; timeoutMs: number }) {
  const passed = result.results.filter((r) => r.passed).length;
  return (
    <div className="run-output">
      {result.status === 'timeout' && (
        <div className="run-error">
          <strong>Stopped after {timeoutMs / 1000}s.</strong> Your code never finished — look for a loop whose condition never becomes false, or a timer that is never cleared.
        </div>
      )}
      {(result.status === 'unsupported' || result.status === 'crashed') && (
        <div className="run-error"><strong>Sandbox problem.</strong> {result.error?.message}</div>
      )}
      {result.status === 'done' && result.error && (
        <div className="run-error">
          <strong>{result.error.name}{result.error.line ? ` (line ${result.error.line})` : ''}:</strong> {result.error.message}
          {result.phase === 'compile' && <p className="muted">This is a syntax error, so none of your code ran. Look for a bracket or a quote without its partner, or a missing comma.</p>}
        </div>
      )}
      {result.asyncErrors.map((e, i) => (
        <div key={i} className="run-error"><strong>Async {e.name}:</strong> {e.message}</div>
      ))}

      <h3>Console</h3>
      <pre className="console">
        {result.logs.length === 0 ? <span className="muted">(no output)</span> : result.logs.map((l, i) => <div key={i} className={`log-${l.level}`}>{l.text}</div>)}
      </pre>

      <h3>Tests <span className="muted">{passed}/{activity.tests.length} passing · {result.durationMs} ms</span></h3>
      <ul className="test-list">
        {activity.tests.map((t) => {
          const r = result.results.find((x) => x.id === t.id);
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
    </div>
  );
}
