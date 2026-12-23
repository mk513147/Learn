import { useEffect, useMemo, useRef, useState } from 'react';
import type { TerminalActivity } from '../../content/types';
import { activityKey } from '../../engine/progress/engine';
import { checkAll } from '../../engine/terminal/objectives';
import { Shell, type OutputLine } from '../../engine/terminal/shell';
import { VirtualFileSystem } from '../../engine/terminal/vfs';
import { useAppState } from '../../app/store';
import type { ActivityProps } from './ActivityScreen';

const MAX_SCROLLBACK = 1000;
const SESSION_PREFIX = 'code-odyssey:terminal:';

interface ScreenLine extends OutputLine {
  id: number;
  prompt?: string;
}

function createShell(activity: TerminalActivity): Shell {
  const shell = new Shell(VirtualFileSystem.from(activity.filesystem, '/home/learner'), activity.startDirectory);
  if (activity.setup) shell.runSetup(activity.setup);
  return shell;
}

export function TerminalActivityView({ topic, activity, report }: ActivityProps<TerminalActivity>) {
  const sessionKey = SESSION_PREFIX + activityKey(topic.id, activity.id);
  const passedBefore = useAppState((s) => s.progress.activities[activityKey(topic.id, activity.id)]?.passed ?? false);
  const [shell, setShell] = useState(() => restore(activity, sessionKey));
  const [lines, setLines] = useState<ScreenLine[]>(() => intro(shell.restored));
  const [input, setInput] = useState('');
  const [historyIndex, setHistoryIndex] = useState<number | null>(null);
  const [status, setStatus] = useState(() => checkAll(activity.objectives, shell.shell));
  const reported = useRef(false);
  const lineId = useRef(1000);
  const screenRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const sh = shell.shell;

  const complete = useMemo(() => activity.objectives.every((o) => status[o.id]), [status, activity]);

  useEffect(() => {
    screenRef.current?.scrollTo({ top: screenRef.current.scrollHeight });
  }, [lines]);

  useEffect(() => {
    if (complete && !reported.current) {
      reported.current = true;
      report({ score: 1, passed: true });
    }
  }, [complete, report]);

  const append = (newLines: ScreenLine[], clear = false) =>
    setLines((prev) => {
      const next = clear ? newLines : [...prev, ...newLines];
      return next.length > MAX_SCROLLBACK ? next.slice(-MAX_SCROLLBACK) : next;
    });

  const execute = (line: string) => {
    const prompt = sh.prompt();
    const result = sh.execute(line);
    const echo: ScreenLine = { id: lineId.current++, text: line, kind: 'out', prompt };
    const out = result.lines.map((l) => ({ ...l, id: lineId.current++ }));
    append(result.clear ? [] : [echo, ...out], result.clear);
    if (line.trim()) persist(sessionKey, sh.history);
    setStatus(checkAll(activity.objectives, sh));
    setHistoryIndex(null);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      execute(input);
      setInput('');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!sh.history.length) return;
      const i = historyIndex === null ? sh.history.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(i);
      setInput(sh.history[i]!);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex === null) return;
      const i = historyIndex + 1;
      if (i >= sh.history.length) {
        setHistoryIndex(null);
        setInput('');
      } else {
        setHistoryIndex(i);
        setInput(sh.history[i]!);
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      setInput(complete_(input, sh));
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      append([], true);
    } else if (e.key === 'c' && e.ctrlKey && !window.getSelection()?.toString()) {
      e.preventDefault();
      append([{ id: lineId.current++, text: input + '^C', kind: 'out', prompt: sh.prompt() }]);
      setInput('');
    }
  };

  const resetMission = () => {
    if (!window.confirm('Reset the mission? The filesystem returns to its starting state.')) return;
    try {
      localStorage.removeItem(sessionKey);
    } catch {
      /* ignore */
    }
    const fresh = { shell: createShell(activity), restored: 0 };
    setShell(fresh);
    setLines(intro(0));
    setStatus(checkAll(activity.objectives, fresh.shell));
    reported.current = false;
    inputRef.current?.focus();
  };

  return (
    <div className="terminal-activity">
      <div className="terminal-window" onClick={() => { if (!window.getSelection()?.toString()) inputRef.current?.focus(); }}>
        <div className="terminal-bar">
          <span className="dots" aria-hidden="true"><i /><i /><i /></span>
          <span className="terminal-title">learner@odyssey — simulated Linux (offline, safe)</span>
          <button className="btn small" onClick={resetMission}>Reset mission</button>
        </div>
        <div className="terminal-screen" ref={screenRef} role="log" aria-live="polite" aria-label="Terminal output">
          {lines.map((l) => (
            <div key={l.id} className={`term-line ${l.kind}`}>
              {l.prompt && <span className="term-prompt">{l.prompt} </span>}
              {l.text}
            </div>
          ))}
          <div className="term-input-row">
            <label htmlFor="term-input" className="term-prompt">{sh.prompt()} </label>
            <input
              id="term-input"
              ref={inputRef}
              className="term-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              maxLength={2000}
              autoFocus
              aria-label="Terminal command input"
            />
          </div>
        </div>
      </div>

      <aside className="mission-panel" aria-label="Mission objectives">
        <h2>Objectives</h2>
        <ol className="objective-checklist">
          {activity.objectives.map((o) => (
            <li key={o.id} className={status[o.id] ? 'done' : ''}>
              <span className="check" aria-hidden="true">{status[o.id] ? '✓' : ''}</span>
              <span>{o.text}</span>
              <span className="sr-only">{status[o.id] ? 'complete' : 'not complete'}</span>
            </li>
          ))}
        </ol>
        {complete ? (
          <div className="result-summary pass" role="status">
            <strong>Mission complete.</strong>
            <span>{passedBefore ? 'Nice — still sharp.' : 'Every objective verified against the filesystem.'}</span>
          </div>
        ) : (
          <p className="muted">Objectives are checked against the real state of the simulated filesystem after each command. Type <code>help</code> to list commands.</p>
        )}
        <h3>Keys</h3>
        <ul className="key-list">
          <li><kbd>↑</kbd><kbd>↓</kbd> history</li>
          <li><kbd>Tab</kbd> complete a path</li>
          <li><kbd>Ctrl</kbd>+<kbd>L</kbd> clear screen</li>
        </ul>
      </aside>
    </div>
  );
}

function intro(restored: number): ScreenLine[] {
  const base: ScreenLine[] = [
    { id: 1, text: 'Odyssey simulated shell. Nothing here touches your real computer.', kind: 'info' },
    { id: 2, text: "Type 'help' to see available commands.", kind: 'info' },
  ];
  if (restored) base.push({ id: 3, text: `Session restored: replayed ${restored} previous command${restored > 1 ? 's' : ''}.`, kind: 'info' });
  return base;
}

/** Rebuild the terminal state after a restart by replaying saved commands. */
function restore(activity: TerminalActivity, key: string): { shell: Shell; restored: number } {
  const shell = createShell(activity);
  let commands: string[] = [];
  try {
    const raw = JSON.parse(localStorage.getItem(key) ?? '[]');
    if (Array.isArray(raw)) commands = raw.filter((c): c is string => typeof c === 'string').slice(-500);
  } catch {
    commands = [];
  }
  for (const c of commands) shell.execute(c);
  return { shell, restored: commands.length };
}

function persist(key: string, history: string[]) {
  try {
    localStorage.setItem(key, JSON.stringify(history.slice(-500)));
  } catch {
    /* best effort */
  }
}

/** Completes the last word as a path in the virtual filesystem. */
function complete_(input: string, shell: Shell): string {
  const m = /(^|\s)(\S*)$/.exec(input);
  const word = m?.[2] ?? '';
  const slash = word.lastIndexOf('/');
  const dir = slash >= 0 ? word.slice(0, slash + 1) || '/' : '.';
  const prefix = slash >= 0 ? word.slice(slash + 1) : word;
  let entries: { name: string; type: string }[];
  try {
    entries = shell.fs.list(dir, shell.cwd).filter((e) => e.name.startsWith(prefix));
  } catch {
    return input;
  }
  if (entries.length !== 1) return input;
  const e = entries[0]!;
  const completed = (slash >= 0 ? word.slice(0, slash + 1) : '') + e.name + (e.type === 'dir' ? '/' : ' ');
  return input.slice(0, input.length - word.length) + completed;
}
