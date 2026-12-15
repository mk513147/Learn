import { useState, type ReactNode } from 'react';
import type { DiagramId } from '../../content/types';
import { inline } from '../../ui/RichText';

/**
 * Interactive teaching diagrams, registered by id so lesson content can
 * reference them as data. Each one is small, keyboard-operable, and has no
 * continuous animation.
 */
export function Diagram({ id }: { id: DiagramId }) {
  switch (id) {
    case 'execution-pipeline':
      return <ExecutionPipeline />;
    case 'reference-boxes':
      return <ReferenceBoxes />;
    case 'scope-chain':
      return <ScopeChain />;
    case 'message-exchange':
      return <MessageExchange />;
    case 'request-journey':
      return <RequestJourney />;
    case 'filesystem-tree':
      return <FilesystemTree />;
    case 'session-timeline':
      return <SessionTimeline />;
    case 'event-loop-board':
      return <EventLoopBoard />;
    case 'module-graph':
      return <ModuleGraph />;
  }
}

function Stepper({ index, count, onChange, label }: { index: number; count: number; onChange(i: number): void; label: string }) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button className="btn small" onClick={() => onChange(index - 1)} disabled={index === 0}>← Back</button>
      <span className="stepper-count" aria-live="polite">Step {index + 1} of {count}</span>
      <button className="btn small primary" onClick={() => onChange(index + 1)} disabled={index === count - 1}>Next →</button>
    </div>
  );
}

/* ------------------------------------------------------------------ */

const PIPELINE = [
  { name: 'Source text', detail: 'Your file is just characters. Nothing has been understood yet.', view: 'console.log(2 + 3);' },
  { name: 'Tokens', detail: 'The engine splits the text into small pieces called **tokens**: names, numbers and symbols.', view: 'console   .   log   (   2   +   3   )   ;' },
  { name: 'Syntax tree', detail: 'The **parser** checks the grammar and builds a tree of what the code means. A **SyntaxError** is found here, before any line runs.', view: 'Call: console.log\n└─ with the value of: 2 + 3\n   ├─ 2\n   └─ 3' },
  { name: 'Bytecode', detail: 'The tree is turned into **bytecode**: short, simple instructions the engine can run quickly.', view: 'load 2\nadd 3\ncall console.log' },
  { name: 'Running', detail: 'The engine runs the bytecode, one instruction at a time. **Runtime errors** such as TypeError or ReferenceError happen here. Earlier lines have already run.', view: 'prints: 5' },
  { name: 'Speeding up', detail: 'Code that runs many times is turned into fast **machine code**, the processor\'s own instructions.', view: 'runs very often → machine code' },
];

function ExecutionPipeline() {
  const [i, setI] = useState(0);
  const step = PIPELINE[i]!;
  return (
    <div className="diagram pipeline">
      <ol className="pipeline-stages">
        {PIPELINE.map((s, idx) => (
          <li key={s.name} className={idx === i ? 'active' : idx < i ? 'done' : ''}>
            <button onClick={() => setI(idx)} aria-current={idx === i ? 'step' : undefined}>
              <span className="stage-num">{idx + 1}</span>
              {s.name}
            </button>
          </li>
        ))}
      </ol>
      <div className="pipeline-detail">
        <p>{inline(step.detail)}</p>
        <pre className="diagram-view">{step.view}</pre>
      </div>
      <Stepper index={i} count={PIPELINE.length} onChange={setI} label="Pipeline steps" />
    </div>
  );
}

/* ------------------------------------------------------------------ */

interface RefState {
  names: { name: string; value?: string; ref?: string }[];
  heap: { id: string; text: string }[];
  note: string;
}

const REF_CODE = ["let a = 2;", 'let b = a;', 'b = 3;', "const user = { name: 'Ada' };", 'const alias = user;', "alias.name = 'Grace';"];
const REF_STEPS: RefState[] = [
  { names: [{ name: 'a', value: '2' }], heap: [], note: '`a` holds the number 2.' },
  { names: [{ name: 'a', value: '2' }, { name: 'b', value: '2' }], heap: [], note: 'The **value** 2 is copied into `b`. The two variables are separate.' },
  { names: [{ name: 'a', value: '2' }, { name: 'b', value: '3' }], heap: [], note: 'Changing `b` does not touch `a`.' },
  { names: [{ name: 'a', value: '2' }, { name: 'b', value: '3' }, { name: 'user', ref: 'o1' }], heap: [{ id: 'o1', text: "{ name: 'Ada' }" }], note: 'The object is stored on its own. `user` holds a **reference** to it: an arrow that points at it.' },
  { names: [{ name: 'a', value: '2' }, { name: 'b', value: '3' }, { name: 'user', ref: 'o1' }, { name: 'alias', ref: 'o1' }], heap: [{ id: 'o1', text: "{ name: 'Ada' }" }], note: 'Only the **reference** is copied. Both arrows now point at the same object.' },
  { names: [{ name: 'a', value: '2' }, { name: 'b', value: '3' }, { name: 'user', ref: 'o1' }, { name: 'alias', ref: 'o1' }], heap: [{ id: 'o1', text: "{ name: 'Grace' }" }], note: 'Changing the object through `alias` changes the one shared object. `user.name` is now "Grace" too.' },
];

function ReferenceBoxes() {
  const [i, setI] = useState(0);
  const s = REF_STEPS[i]!;
  const rowH = 44;
  return (
    <div className="diagram refs">
      <div className="refs-grid">
        <ol className="refs-code">
          {REF_CODE.map((line, idx) => (
            <li key={idx} className={idx === i ? 'active' : idx < i ? 'done' : ''}><code>{line}</code></li>
          ))}
        </ol>
        <svg className="refs-svg" viewBox={`0 0 420 ${Math.max(4, s.names.length) * rowH + 30}`} role="img" aria-label={s.note.replace(/[*`]/g, '')}>
          <text x={10} y={16} className="refs-heading">Variables</text>
          <text x={260} y={16} className="refs-heading">Objects</text>
          {s.names.map((n, idx) => (
            <g key={n.name} transform={`translate(10,${28 + idx * rowH})`}>
              <rect width={150} height={34} rx={8} className="refs-box" />
              <text x={12} y={22} className="refs-name">{n.name}</text>
              <text x={138} y={22} textAnchor="end" className="refs-value">{n.value ?? '•'}</text>
            </g>
          ))}
          {s.heap.map((h, idx) => (
            <g key={h.id} transform={`translate(250,${28 + idx * rowH + rowH * 2.5})`}>
              <rect width={160} height={40} rx={10} className="refs-heap" />
              <text x={80} y={25} textAnchor="middle" className="refs-value">{h.text}</text>
            </g>
          ))}
          {s.names.map((n, idx) =>
            n.ref ? (
              <path key={`arrow-${n.name}`} className="refs-arrow" d={`M150,${45 + idx * rowH} C205,${45 + idx * rowH} 205,${48 + rowH * 2.5} 248,${48 + rowH * 2.5}`} markerEnd="url(#arrowhead)" />
            ) : null,
          )}
          <defs>
            <marker id="arrowhead" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" className="refs-arrowhead" />
            </marker>
          </defs>
        </svg>
      </div>
      <p className="diagram-note">{inline(s.note)}</p>
      <Stepper index={i} count={REF_STEPS.length} onChange={setI} label="Code steps" />
    </div>
  );
}

/* ------------------------------------------------------------------ */

type ScopeName = 'level' | 'appName' | 'secret';
const LOOKUPS: Record<ScopeName, { path: ('inner' | 'outer' | 'global')[]; found: 'inner' | 'outer' | 'global' | null; note: string }> = {
  level: { path: ['inner', 'outer'], found: 'outer', note: '`inner` has no `level` of its own, so JavaScript looks one step out, in `outer`, and finds "outer". It stops at the first match.' },
  appName: { path: ['inner', 'outer', 'global'], found: 'global', note: 'Not in `inner`, not in `outer`. It is found in the **global** scope, the outermost one.' },
  secret: { path: ['inner', 'outer', 'global'], found: null, note: 'Not found anywhere → **ReferenceError: secret is not defined**. JavaScript only looks outwards, never into other functions.' },
};

function ScopeChain() {
  const [name, setName] = useState<ScopeName>('level');
  const l = LOOKUPS[name];
  const cls = (scope: 'inner' | 'outer' | 'global') => `scope-box scope-${scope}${l.path.includes(scope) ? ' searched' : ''}${l.found === scope ? ' found' : ''}`;
  const NameBtn = ({ n, children }: { n: ScopeName; children: ReactNode }) => (
    <button className={`scope-name${name === n ? ' active' : ''}`} onClick={() => setName(n)} aria-pressed={name === n}>{children}</button>
  );
  return (
    <div className="diagram scope">
      <div className={cls('global')}>
        <span className="scope-label">global scope</span>
        <code>const level = 'global';</code>
        <code>const appName = 'Odyssey';</code>
        <div className={cls('outer')}>
          <span className="scope-label">outer()</span>
          <code>const level = 'outer';</code>
          <div className={cls('inner')}>
            <span className="scope-label">inner()</span>
            <code>
              console.log(<NameBtn n="level">level</NameBtn>, <NameBtn n="appName">appName</NameBtn>, <NameBtn n="secret">secret</NameBtn>);
            </code>
          </div>
          <code>function secretKeeper() {'{'} const secret = 42; {'}'}</code>
        </div>
      </div>
      <p className="diagram-note" aria-live="polite">
        Lookup path: {l.path.join(' → ')} {l.found ? `✓ found in ${l.found}` : '✗ not found'}. {inline(l.note)}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */

type Side = 'client' | 'server';
const EXCHANGE: { from: Side; to: Side | null; bubble: string; note: string; bad?: boolean }[] = [
  { from: 'client', to: 'server', bubble: 'Show me order 42', note: 'The browser (the client) starts the conversation. It sends a request.' },
  { from: 'server', to: null, bubble: 'Looking up order 42…', note: 'The server does the work, such as reading its [[database]]. The browser cannot see this part.' },
  { from: 'server', to: 'client', bubble: 'Order 42: shipped on 3 March', note: 'The server sends a response back.' },
  { from: 'client', to: null, bubble: 'Shows "Shipped" on the page', note: 'The browser shows the answer. This conversation is over. The next click starts a new one.' },
  { from: 'client', to: 'server', bubble: 'Buy item 7. Price: $0.01', note: 'Anyone can change what their browser sends. Here, someone edited the price.', bad: true },
  { from: 'server', to: 'client', bubble: 'Item 7 costs $25.00. Charged $25.00.', note: 'A careful server ignores the price it was sent. It looks up the real price itself.' },
];

function MessageExchange() {
  const [i, setI] = useState(0);
  const s = EXCHANGE[i]!;
  const moving = s.to !== null;
  return (
    <div className="diagram exchange">
      <div className="exchange-stage">
        <div className={`exchange-party${s.from === 'client' ? ' active' : ''}`}>
          <span className="exchange-icon" aria-hidden="true">🖥️</span>
          <strong>Client</strong>
          <span className="muted">your browser</span>
        </div>
        <div className="exchange-wire" aria-hidden="true">
          <span
            key={i}
            className={`exchange-bubble${moving ? ` moving to-${s.to}` : ` at-${s.from}`}${s.bad ? ' bad' : ''}`}
          >
            {s.bubble}
          </span>
        </div>
        <div className={`exchange-party${s.from === 'server' ? ' active' : ''}`}>
          <span className="exchange-icon" aria-hidden="true">🗄️</span>
          <strong>Server</strong>
          <span className="muted">another computer</span>
        </div>
      </div>
      <p className="diagram-note" aria-live="polite">
        <span className="sr-only">{moving ? `${s.from} sends to ${s.to}: ` : `${s.from}: `}{s.bubble}. </span>
        {inline(s.note)}
      </p>
      <Stepper index={i} count={EXCHANGE.length} onChange={setI} label="Conversation steps" />
    </div>
  );
}

/* ------------------------------------------------------------------ */

const JOURNEY = [
  { at: 0, title: 'Click "Save"', detail: 'The browser writes a request: *please save note 42*, plus the note\'s text. It attaches a [[cookie]] that shows who you are.' },
  { at: 1, title: 'Find the address', detail: 'The browser asks [[DNS]] for the server\'s [[IP address]]. The answer is usually remembered from last time.' },
  { at: 2, title: 'Connect safely', detail: 'The browser opens a connection to that address ([[TCP]]). Then it makes the connection private ([[TLS]]).' },
  { at: 3, title: 'The server checks', detail: 'The server reads the request and asks: who is this? Are they allowed to change note 42? Does the request make sense?' },
  { at: 4, title: 'Save the data', detail: 'The server asks the [[database]] to store the new text, but only for the note\'s owner.' },
  { at: 3, title: 'Reply', detail: 'The server sends a response with the [[status code]] `200 OK`, which means it worked.' },
  { at: 0, title: 'Update the page', detail: 'The browser shows "Saved". With status 401 (not signed in), the app would ask you to sign in again.' },
];
const STATIONS = ['Browser', 'DNS', 'Network', 'Server', 'Database'];

function RequestJourney() {
  const [i, setI] = useState(0);
  const s = JOURNEY[i]!;
  return (
    <div className="diagram journey">
      <div className="journey-track" aria-hidden="true">
        {STATIONS.map((name, idx) => (
          <div key={name} className={`station${idx === s.at ? ' active' : ''}`}>
            <span className="station-dot" />
            <span className="station-name">{name}</span>
          </div>
        ))}
        <span className="packet" style={{ left: `${(s.at / (STATIONS.length - 1)) * 100}%` }} />
      </div>
      <div className="journey-detail">
        <h4>{i + 1}. {s.title}</h4>
        <p>{inline(s.detail)}</p>
      </div>
      <Stepper index={i} count={JOURNEY.length} onChange={setI} label="Request steps" />
    </div>
  );
}

/* ------------------------------------------------------------------ */

const FS_EXAMPLES = [
  { from: '/home/learner', input: 'projects/odyssey', result: '/home/learner/projects/odyssey', why: 'Relative: start at the current directory and walk down.' },
  { from: '/home/learner/projects', input: '../config', result: '/home/learner/config', why: '`..` goes up to /home/learner, then down into config.' },
  { from: '/home/learner/projects', input: '/tmp', result: '/tmp', why: 'Absolute: starts at the root, so the current directory does not matter.' },
  { from: '/home/learner/projects/odyssey', input: '~', result: '/home/learner', why: '`~` is shorthand for your home directory.' },
];
const FS_TREE = ['/', '├── home/', '│   └── learner/        ← home (~)', '│       ├── config/', '│       │   └── app.env', '│       ├── notes.txt', '│       ├── projects/', '│       │   └── odyssey/', '│       └── tmp/', '└── tmp/'];

function FilesystemTree() {
  const [i, setI] = useState(0);
  const ex = FS_EXAMPLES[i]!;
  return (
    <div className="diagram fs">
      <pre className="diagram-view fs-tree">{FS_TREE.join('\n')}</pre>
      <div className="fs-example">
        <div><span className="muted">current directory</span><code>{ex.from}</code></div>
        <div><span className="muted">cd</span><code>{ex.input}</code></div>
        <div><span className="muted">result</span><code className="ok">{ex.result}</code></div>
        <p>{inline(ex.why)}</p>
      </div>
      <Stepper index={i} count={FS_EXAMPLES.length} onChange={setI} label="Path examples" />
    </div>
  );
}

/* ------------------------------------------------------------------ */

const LOOP_CODE = ['console.log("Start");', 'setTimeout(() => console.log("Timer 1"), 100);', 'setTimeout(() => console.log("Timer 2"), 0);', 'console.log("End");'];
interface LoopState { line: number | null; stack: string[]; waiting: string[]; queue: string[]; out: string[]; note: string }
const LOOP_STEPS: LoopState[] = [
  { line: 1, stack: ['main script'], waiting: [], queue: [], out: ['Start'], note: 'The script starts running on the call stack. Line 1 prints "Start" straight away.' },
  { line: 2, stack: ['main script'], waiting: ['Timer 1 (100 ms)'], queue: [], out: ['Start'], note: '`setTimeout` does not wait. It hands the callback to the timer and returns at once.' },
  { line: 3, stack: ['main script'], waiting: ['Timer 1 (100 ms)', 'Timer 2 (0 ms)'], queue: [], out: ['Start'], note: 'A second timer, this time for 0 ms. It still has to wait its turn.' },
  { line: 4, stack: ['main script'], waiting: ['Timer 1 (100 ms)'], queue: ['Timer 2 callback'], out: ['Start', 'End'], note: 'Line 4 prints "End". Meanwhile Timer 2 is ready, so its callback joins the task queue.' },
  { line: null, stack: [], waiting: ['Timer 1 (100 ms)'], queue: ['Timer 2 callback'], out: ['Start', 'End'], note: 'The script has finished. The call stack is empty at last.' },
  { line: 3, stack: ['Timer 2 callback'], waiting: ['Timer 1 (100 ms)'], queue: [], out: ['Start', 'End', 'Timer 2'], note: 'The event loop sees the empty stack. It moves the oldest job from the queue onto the stack. "Timer 2" prints.' },
  { line: null, stack: [], waiting: [], queue: ['Timer 1 callback'], out: ['Start', 'End', 'Timer 2'], note: 'About 100 ms later, Timer 1 is ready. Its callback joins the queue.' },
  { line: 2, stack: ['Timer 1 callback'], waiting: [], queue: [], out: ['Start', 'End', 'Timer 2', 'Timer 1'], note: 'The stack is empty, so the event loop runs it. "Timer 1" prints. Nothing is left to do.' },
];

function EventLoopBoard() {
  const [i, setI] = useState(0);
  const s = LOOP_STEPS[i]!;
  const column = (title: string, items: string[], kind: string) => (
    <div className={`loop-col ${kind}`}>
      <span className="loop-title">{title}</span>
      {items.length === 0 ? <span className="muted loop-empty">(empty)</span> : items.map((it) => <span key={it} className="loop-item">{it}</span>)}
    </div>
  );
  return (
    <div className="diagram loop-board">
      <ol className="refs-code" aria-label="Code">
        {LOOP_CODE.map((c, idx) => (
          <li key={c} className={s.line === idx + 1 ? 'active' : ''}><code>{c}</code></li>
        ))}
      </ol>
      <div className="loop-cols">
        {column('Call stack', [...s.stack].reverse(), 'stack')}
        {column('Timers waiting', s.waiting, 'waiting')}
        {column('Task queue', s.queue, 'queue')}
        {column('Printed', s.out, 'out')}
      </div>
      <p className="diagram-note" aria-live="polite">
        <span className="sr-only">Call stack: {s.stack.join(', ') || 'empty'}. Timers waiting: {s.waiting.join(', ') || 'none'}. Task queue: {s.queue.join(', ') || 'empty'}. </span>
        {inline(s.note)}
      </p>
      <Stepper index={i} count={LOOP_STEPS.length} onChange={setI} label="Event loop steps" />
    </div>
  );
}

/* ------------------------------------------------------------------ */

const MODULE_FILES: Record<string, string[]> = {
  'format.js': ['export function money(n) {', '  return "$" + n.toFixed(2);', '}'],
  'cart.js': ['import { money } from "./format.js";', 'const TAX = 0.2;          // private', 'export function total(price) {', '  return money(price * (1 + TAX));', '}'],
  'app.js': ['import { total } from "./cart.js";', 'console.log(total(10));   // $12.00'],
};
const MODULE_STEPS: { focus: string[]; note: string }[] = [
  { focus: ['format.js', 'cart.js', 'app.js'], note: 'Three files, three modules. Each file has its own scope: its top-level names are private to it.' },
  { focus: ['format.js'], note: '`export` puts `money` on the module\'s shelf, so other files may use it.' },
  { focus: ['cart.js'], note: '`import { money } from "./format.js"` takes `money` from that shelf. `TAX` is not exported, so no other file can see it.' },
  { focus: ['app.js'], note: '`app.js` imports `total`. It does not need to know about `money` or `TAX` at all.' },
  { focus: ['app.js', 'cart.js', 'format.js'], note: 'JavaScript follows the imports: app.js needs cart.js, which needs format.js. This map of who needs whom is the dependency graph.' },
  { focus: ['format.js', 'cart.js', 'app.js'], note: 'It runs each module once, starting with the ones that need nothing: format.js, then cart.js, then app.js. It prints $12.00.' },
];

function ModuleGraph() {
  const [i, setI] = useState(0);
  const s = MODULE_STEPS[i]!;
  return (
    <div className="diagram module-graph">
      <div className="module-files">
        {Object.entries(MODULE_FILES).map(([name, lines]) => (
          <div key={name} className={`module-file${s.focus.includes(name) ? ' active' : ''}`}>
            <span className="module-name">{name}</span>
            <pre className="diagram-view">{lines.join('\n')}</pre>
          </div>
        ))}
      </div>
      <p className="module-arrows" aria-hidden="true">app.js → cart.js → format.js</p>
      <p className="diagram-note" aria-live="polite">{inline(s.note)}</p>
      <Stepper index={i} count={MODULE_STEPS.length} onChange={setI} label="Module steps" />
    </div>
  );
}

/* ------------------------------------------------------------------ */

/** Every piece of text each diagram can show, so the content lint can check it like lesson text. */
export const DIAGRAM_TEXT: Record<DiagramId, string[]> = {
  'execution-pipeline': PIPELINE.flatMap((s) => [s.name, s.detail, s.view]),
  'reference-boxes': [...REF_CODE, ...REF_STEPS.map((s) => s.note), ...REF_STEPS.flatMap((s) => s.heap.map((h) => h.text)), 'Variables', 'Objects'],
  'scope-chain': [...Object.values(LOOKUPS).map((l) => l.note), 'global scope', "const level = 'global';", "const appName = 'Odyssey';", "const level = 'outer';", 'console.log(level, appName, secret);', 'function secretKeeper() { const secret = 42; }'],
  'message-exchange': [...EXCHANGE.flatMap((s) => [s.bubble, s.note]), 'Client', 'your browser', 'Server', 'another computer'],
  'request-journey': [...JOURNEY.flatMap((s) => [s.title, s.detail]), ...STATIONS],
  'filesystem-tree': [...FS_TREE, ...FS_EXAMPLES.flatMap((e) => [e.from, e.input, e.result, e.why])],
  'event-loop-board': [...LOOP_CODE, ...LOOP_STEPS.flatMap((s) => [s.note, ...s.stack, ...s.waiting, ...s.queue]), 'Call stack', 'Timers waiting', 'Task queue', 'Printed', '(empty)'],
  'module-graph': [...Object.keys(MODULE_FILES), ...Object.values(MODULE_FILES).map((l) => l.join('\n')), ...MODULE_STEPS.map((s) => s.note), 'app.js → cart.js → format.js'],
  'session-timeline': ['session valid', 'expired', 'signed in', 'exp (60 min)', 'Correct server', 'Buggy server (incident)', 'accepted an expired session!', 'Drag past 60 minutes: the two servers disagree. Your job in the lab is to find out why.', '200 OK', '401 Unauthorized'],
};

function SessionTimeline() {
  const [minutes, setMinutes] = useState(30);
  const expMinutes = 60;
  const valid = minutes < expMinutes;
  return (
    <div className="diagram session">
      <div className="timeline">
        <div className="timeline-bar">
          <span className="seg valid" style={{ width: `${(expMinutes / 180) * 100}%` }}>session valid</span>
          <span className="seg expired" style={{ width: `${((180 - expMinutes) / 180) * 100}%` }}>expired</span>
        </div>
        <label className="timeline-slider">
          <span className="sr-only">Current time in minutes after sign-in</span>
          <input type="range" min={0} max={180} value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} />
        </label>
        <div className="timeline-labels"><span>signed in</span><span>exp (60 min)</span><span>+3 h</span></div>
      </div>
      <div className="session-compare" aria-live="polite">
        <div className={`verdict ${valid ? 'good' : 'bad'}`}>
          <span className="muted">Correct server</span>
          <strong>{valid ? '200 OK' : '401 Unauthorized'}</strong>
        </div>
        <div className={`verdict ${valid ? 'good' : 'bug'}`}>
          <span className="muted">Buggy server (incident)</span>
          <strong>200 OK</strong>
          {!valid && <span className="bug-flag">accepted an expired session!</span>}
        </div>
      </div>
      <p className="diagram-note">Now: {minutes} min after sign-in. Drag past 60 minutes: the two servers disagree. Your job in the lab is to find out why.</p>
    </div>
  );
}
