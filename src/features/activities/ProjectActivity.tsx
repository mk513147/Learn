import { useCallback, useEffect, useRef, useState } from 'react';
import type { JavaFile, ProjectActivity } from '../../content/types';
import { store, useAppState } from '../../app/store';
import { activityKey } from '../../engine/progress/engine';
import { stopJava } from '../../engine/java/client';
import { checkProject, createProject, pickProject, progressText, projectFolder, projectProgress, showProject, type ProjectFolder, type ProjectOutcome, type ProjectResult } from '../../engine/project/client';
import { gradeProject } from '../../engine/project/grade';
import { CodeBlock } from '../../ui/CodeBlock';
import { inline } from '../../ui/RichText';
import type { ActivityProps } from './ActivityScreen';
import { JavaStatusPanel, useJavaStatus } from './JavaSetup';

/** For the checks themselves. Downloads and building are not part of it. */
const LIMIT_MS = 240_000;

const PROBLEM: Partial<Record<ProjectResult['status'], [title: string, help: string]>> = {
  timeout: ['The checks took too long, so they were stopped.', 'Look for a loop that never ends, or for code that waits for something that never comes.'],
  offline: ['Something could not be downloaded.', 'The first check needs the internet. Connect, then try again. At work or school, a firewall may block Maven Central.'],
  pom: ['Maven cannot work with pom.xml.', 'Look at the messages below. Often a tag is not closed, or a name or version has a spelling mistake.'],
  'no-pom': ['There is no pom.xml in this folder.', 'Choose the folder that has the pom.xml file directly in it.'],
  'too-big': ['This folder has too many files.', 'Choose the folder of one project, not the folder that all your projects are in.'],
  failed: ['The checks could not run.', 'The messages below may say why.'],
};

function readme(activity: ProjectActivity): JavaFile {
  const plain = (s: string) => s.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, term: string, shown?: string) => shown ?? term);
  return { name: 'README.md', source: `# ${activity.title}\n\n${plain(activity.brief)}\n\n${activity.steps.map((s, i) => `${i + 1}. ${plain(s)}`).join('\n')}\n\nWhen you are done, press "Check my project" in Code Odyssey.\n` };
}

/** The learner builds a project in their own editor. The app copies it, adds the checks and runs them. */
export function ProjectActivityView({ topic, activity, report }: ActivityProps<ProjectActivity>) {
  const rec = useAppState((s) => s.progress.activities[activityKey(topic.id, activity.id)]);
  const java = useJavaStatus();
  const ready = java.status?.status === 'ready';
  const [folder, setFolder] = useState<ProjectFolder | null>(null);
  const [busy, setBusy] = useState<'folder' | 'check' | null>(null);
  const [progress, setProgress] = useState('');
  const [outcome, setOutcome] = useState<ProjectOutcome | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [showSolution, setShowSolution] = useState(false);
  const checking = useRef(false);

  const look = useCallback(() => { projectFolder(activity.folder).then(setFolder, () => setFolder(null)); }, [activity.folder]);
  useEffect(() => { if (ready) look(); }, [ready, look]);
  // Leaving the page must not leave a build running.
  useEffect(() => () => { if (checking.current) void stopJava(); }, []);
  useEffect(() => {
    if (busy !== 'check') return;
    const timer = window.setInterval(() => { projectProgress().then(setProgress, () => undefined); }, 700);
    return () => window.clearInterval(timer);
  }, [busy]);

  const choose = async (how: () => Promise<ProjectFolder | null>) => {
    setBusy('folder');
    setProblem(null);
    try {
      const chosen = await how();
      if (chosen) { setFolder(chosen); setOutcome(null); }
    } catch (e) {
      setProblem(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(null);
    }
  };

  const run = async () => {
    if (checking.current) return;
    checking.current = true;
    setBusy('check');
    setProgress('');
    setProblem(null);
    try {
      const o = await checkProject(activity.folder, { checks: activity.checks, bugs: activity.bug?.files ?? [], ownTests: Boolean(activity.ownTests), limitMs: LIMIT_MS });
      setOutcome(o);
      if (o.kind === 'missing') void java.look();
      if (o.kind === 'result') {
        look();
        // A missing internet connection or folder says nothing about the learner's work.
        if (o.result.status === 'done' || o.result.status === 'compile') {
          const rows = gradeProject(activity, o.result);
          const passed = rows.filter((r) => r.passed).length;
          report({ score: passed / rows.length, passed: passed === rows.length });
        }
      }
    } finally {
      checking.current = false;
      setBusy(null);
    }
  };

  const canReveal = Boolean(rec?.passed) || (rec?.attempts ?? 0) >= activity.solutionAfterAttempts;
  const reveal = () => {
    if (!rec?.passed && !window.confirm('Revealing the solution reduces the XP for this activity to 25%, and the topic will be scheduled for an earlier review. Reveal it?')) return;
    store.recordSolutionViewed(topic.id, activity.id);
    setShowSolution(true);
  };

  const usable = folder?.exists && folder.hasPom;
  return (
    <div className="project-lab">
      {java.status && !ready && <JavaStatusPanel {...java} />}

      <section className="project-card" aria-label="Your project folder">
        <h2><span className="project-step" aria-hidden="true">1</span> {activity.starter ? 'Get the project' : 'Choose your project'}</h2>
        <p>{activity.starter ? 'The app makes a new folder with everything you need to start. You choose where it goes, for example in Documents.' : 'Make the project yourself with the steps below. Then show the app where it is.'}</p>
        {folder && (
          <p className={usable ? 'project-path' : 'form-warning'}>
            {!folder.exists ? 'This folder is not there any more: ' : !folder.hasPom ? 'There is no pom.xml in this folder: ' : 'Your project: '}<code>{folder.path}</code>
          </p>
        )}
        <div className="java-status-actions">
          {activity.starter && <button className={`btn ${usable ? '' : 'primary'}`} disabled={!ready || busy !== null} onClick={() => void choose(() => createProject(activity.folder, activity.folder, [...activity.starter!, readme(activity)]))}>{usable ? 'Make a fresh copy' : 'Create the project folder'}</button>}
          <button className={`btn ${usable || activity.starter ? '' : 'primary'}`} disabled={!ready || busy !== null} onClick={() => void choose(() => pickProject(activity.folder))}>Choose a folder…</button>
          {folder?.exists && <button className="btn" disabled={!ready} onClick={() => { showProject(activity.folder).catch((e: unknown) => setProblem(String(e))); }}>Show the folder</button>}
        </div>
        {problem && <p className="form-warning" role="alert">{problem}</p>}
      </section>

      <section className="project-card" aria-label="What to do">
        <h2><span className="project-step" aria-hidden="true">2</span> Work on it in your editor</h2>
        <ol className="project-steps">{activity.steps.map((s, i) => <li key={i}>{inline(s)}</li>)}</ol>
      </section>

      <section className="project-card" aria-label="Check my project">
        <h2><span className="project-step" aria-hidden="true">3</span> Check it</h2>
        <p>Save your files first. The app copies your project and tests the copy, so your own files stay as they are.</p>
        <div className="java-status-actions">
          {busy === 'check'
            ? <button className="btn" onClick={() => void stopJava()}>■ Stop</button>
            : <button className="btn primary" disabled={!ready || !usable || busy !== null} title={!ready ? 'Install Java first' : !usable ? 'Get or choose the project first' : undefined} onClick={() => void run()}>✓ Check my project</button>}
        </div>
        <p className="muted editor-help">This builds and runs the code in the folder as a normal program on your computer. Only check projects that you trust. A check often takes about a minute.</p>
        <div className="project-output" aria-live="polite">
          {busy === 'check' && <p className="project-progress"><span className="spinner" aria-hidden="true" /> {progressText(progress)}</p>}
          {busy !== 'check' && outcome?.kind === 'stopped' && <p className="form-warning">You stopped the check.</p>}
          {busy !== 'check' && outcome?.kind === 'failed' && <div className="run-error"><strong>The project could not be checked.</strong> {outcome.message}</div>}
          {busy !== 'check' && outcome?.kind === 'result' && <ProjectOutput activity={activity} result={outcome.result} />}
        </div>
      </section>

      <div className="solution-area">
        {showSolution ? (
          <>
            <h3>Worked solution</h3>
            {activity.solution.filter((f) => f.name !== 'pom.xml' || activity.starter).map((f) => <CodeBlock key={f.name} code={f.source.trimEnd()} language={f.name.endsWith('.java') ? 'java' : f.name.endsWith('.sql') ? 'sql' : f.name.endsWith('.xml') ? 'html' : 'text'} caption={f.name} />)}
          </>
        ) : canReveal ? (
          <button className="btn" onClick={reveal}>{rec?.passed ? 'Compare with the reference solution' : 'Reveal the solution'}</button>
        ) : (
          <p className="muted">The worked solution unlocks after {activity.solutionAfterAttempts} checks. Use the hints first — struggling productively is where learning happens.</p>
        )}
      </div>
    </div>
  );
}

function ProjectOutput({ activity, result }: { activity: ProjectActivity; result: ProjectResult }) {
  const rows = gradeProject(activity, result);
  const passed = rows.filter((r) => r.passed).length;
  const problem = PROBLEM[result.status];
  const inChecks = result.status === 'compile' && result.compileErrors.every((e) => e.file.endsWith('Check.java'));
  // When the app cannot start, every check fails with the same long message. Say it once.
  const start = passed < rows.length && result.status === 'done' ? result.startProblem : null;
  const repeated = rows.length > 1 && rows.every((r) => !r.passed && r.message !== null && r.message === rows[0]!.message);
  return (
    <div className="run-output">
      {result.status === 'compile' && (
        <div className="run-error">
          <strong>{inChecks ? 'The checks do not fit your code, so nothing ran.' : 'Java could not build your project, so nothing ran.'}</strong>
          {inChecks && <p>Your own code builds. But the checks look for a class or method that is missing or has another name.</p>}
          <ul className="java-errors">{result.compileErrors.map((e, i) => <li key={i}>{!inChecks && <><code>{e.file}</code>, line {e.line}: </>}<span className="java-message">{e.message}</span></li>)}</ul>
          <p className="muted">Fix the first error first. One mistake often causes several messages.</p>
        </div>
      )}
      {problem && <div className="run-error"><strong>{problem[0]}</strong> {problem[1]}{result.message && <p>{result.message}</p>}</div>}
      {start && (
        <div className="run-error">
          <strong>Your app did not start.</strong>
          <p className="java-message">{start.description}</p>
          {start.action && <p className="java-message"><strong>What Spring suggests:</strong> {start.action}</p>}
        </div>
      )}
      {!start && repeated && <div className="run-error"><strong>Every check stopped at the same problem.</strong><p className="java-message">{rows[0]!.message}</p></div>}

      {(result.status === 'done' || result.status === 'compile') && (
        <>
          <h3>Checks <span className="muted">{passed}/{rows.length} passing</span></h3>
          <ul className="test-list">
            {rows.map((r) => (
              <li key={r.id} className={r.passed ? 'pass' : 'fail'}>
                <span className="test-icon" aria-hidden="true">{r.passed ? '✓' : '✗'}</span>
                <span>
                  {inline(r.description)}
                  {!r.passed && !start && !repeated && r.message && <small className="java-message">{r.message}{r.place && `\nIn your code: ${r.place.replace(':', ', line ')}`}</small>}
                </span>
                <span className="sr-only">{r.passed ? 'passed' : 'failed'}</span>
              </li>
            ))}
          </ul>
        </>
      )}
      {result.log && passed < rows.length && (
        <details className="project-log" open={result.status === 'pom' || result.status === 'failed'}>
          <summary>Everything Maven wrote</summary>
          <pre className="console">{result.status === 'pom' ? result.log.split('\n').filter((l) => l.startsWith('[ERROR]')).join('\n') || result.log : result.log}</pre>
        </details>
      )}
    </div>
  );
}
