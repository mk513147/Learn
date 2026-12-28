import { useCallback, useEffect, useState } from 'react';
import type { JavaSetupActivity } from '../../content/types';
import { openExternal } from '../../app/external';
import { checkJava, runJava, type JavaOutcome, type JavaStatus } from '../../engine/java/client';
import type { ActivityProps } from './ActivityScreen';

export const JAVA_DOWNLOAD_PAGE = 'https://adoptium.net/temurin/releases/?version=25';

/** The Java on this computer. null while looking. Looks again when the learner comes back to the window, for example from the installer. */
export function useJavaStatus() {
  const [status, setStatus] = useState<JavaStatus | null>(null);
  const [looking, setLooking] = useState(true);
  const look = useCallback(async () => {
    setLooking(true);
    try {
      setStatus(await checkJava());
    } catch {
      setStatus({ status: 'missing', version: null, home: null });
    } finally {
      setLooking(false);
    }
  }, []);
  useEffect(() => { void look(); }, [look]);
  const waiting = status !== null && status.status !== 'ready' && status.status !== 'no-app';
  useEffect(() => {
    if (!waiting) return;
    const again = () => void look();
    window.addEventListener('focus', again);
    return () => window.removeEventListener('focus', again);
  }, [waiting, look]);
  return { status, looking, look };
}

const HEADLINE: Record<JavaStatus['status'], string> = {
  ready: 'Java is ready on this computer.',
  old: 'The Java on this computer is too old.',
  'no-compiler': 'This computer can run Java programs, but it cannot build them.',
  missing: 'Java is not installed on this computer yet.',
  'no-app': 'Java labs only work in the desktop app.',
};

function explain(s: JavaStatus): string {
  switch (s.status) {
    case 'ready': return `Found version ${s.version}. The Java labs in this app will use it.`;
    case 'old': return `Found version ${s.version}, but the lessons need version 25 or newer. You can install the new one next to the old one.`;
    case 'no-compiler': return `Found Java ${s.version} without its tools for programmers. You need the full set, which is called the JDK.`;
    case 'missing': return 'Install it once with the steps below. It is free, and it takes a few minutes.';
    case 'no-app': return 'A web page is not allowed to start programs on your computer. Open Code Odyssey as a desktop app to do this exercise.';
  }
}

/** What was found, and how to install Java if it is needed. Shown by the setup exercise and by every Java lab until Java is there. */
export function JavaStatusPanel({ status, looking, look }: ReturnType<typeof useJavaStatus>) {
  const [linkFailed, setLinkFailed] = useState(false);
  const mac = navigator.userAgent.includes('Mac');
  const needed = status !== null && status.status !== 'ready' && status.status !== 'no-app';
  const open = () => {
    setLinkFailed(false);
    openExternal(JAVA_DOWNLOAD_PAGE).catch(() => setLinkFailed(true));
  };
  return (
    <section className={`java-status ${status?.status ?? 'looking'}`} aria-label="Java on this computer">
      <div role="status">
        <h2>{status ? HEADLINE[status.status] : 'Looking for Java on this computer…'}</h2>
        {status && <p>{explain(status)}</p>}
        {status?.home && <p className="muted java-home">{status.home}</p>}
      </div>
      {needed && (
        <>
          <ol className="java-steps">
            <li>Press <strong>Open the download page</strong>. It opens in your browser.</li>
            {mac ? (
              <>
                <li>Find <strong>JDK 25</strong> for <strong>macOS</strong>. Choose <strong>aarch64</strong> for a Mac with an Apple chip, or <strong>x64</strong> for an Intel Mac. The Apple menu › About This Mac tells you which one you have.</li>
                <li>Download the file that ends in <strong>.pkg</strong>, open it, and press Continue until it is finished.</li>
              </>
            ) : (
              <>
                <li>Find <strong>JDK 25</strong> for <strong>Windows</strong>, <strong>x64</strong>.</li>
                <li>Download the file that ends in <strong>.msi</strong>, open it, and press Next until it is finished.</li>
              </>
            )}
            <li>Come back here. The app looks for Java again by itself. If nothing changes, press <strong>Check again</strong>.</li>
          </ol>
          {linkFailed && <p className="form-warning">The page could not be opened. Type this address into your browser: {JAVA_DOWNLOAD_PAGE}</p>}
        </>
      )}
      {status?.status !== 'no-app' && (
        <div className="java-status-actions">
          {needed && <button className="btn primary" onClick={open}>Open the download page</button>}
          <button className="btn" onClick={() => void look()} disabled={looking}>{looking ? 'Looking…' : 'Check again'}</button>
        </div>
      )}
    </section>
  );
}

const FIRST_PROGRAM = `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello from Java " + Runtime.version().feature());
    }
}
`;

/** Passes when a JDK is found and a small program really builds and runs with it. */
export function JavaSetupView({ report }: ActivityProps<JavaSetupActivity>) {
  const java = useJavaStatus();
  const [busy, setBusy] = useState(false);
  const [outcome, setOutcome] = useState<JavaOutcome | null>(null);
  const result = outcome?.kind === 'result' ? outcome.result : null;
  const worked = result?.status === 'done' && result.error === null && result.output.startsWith('Hello from Java');

  const run = async () => {
    setBusy(true);
    try {
      const o = await runJava({ files: [{ name: 'Main.java', source: FIRST_PROGRAM }], checks: [], mainClass: 'Main', input: '', timeoutMs: 10_000 });
      setOutcome(o);
      if (o.kind === 'missing') void java.look();
      const passed = o.kind === 'result' && o.result.status === 'done' && o.result.error === null && o.result.output.startsWith('Hello from Java');
      if (o.kind === 'result') report({ score: passed ? 1 : 0, passed });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="java-setup">
      <JavaStatusPanel {...java} />
      {java.status?.status === 'ready' && (
        <section className="java-first-run" aria-label="Run a first program">
          <h2>Now let Java say hello</h2>
          <p>Press the button. The app gives Java a tiny program, and Java prints one line.</p>
          <button className="btn primary" onClick={() => void run()} disabled={busy}>{busy ? 'Running…' : '▶ Run a first program'}</button>
          <div aria-live="polite">
            {result && <pre className="console">{result.output || <span className="muted">(no output)</span>}</pre>}
            {worked && <p className="java-ok">It works. This computer is ready for every Java lab in the app.</p>}
            {outcome && !worked && (
              <div className="run-error">
                <strong>Java was found, but the program did not run.</strong> {outcome.kind === 'failed' ? outcome.message : 'Close other programs and try again. If that does not help, install Java again.'}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
