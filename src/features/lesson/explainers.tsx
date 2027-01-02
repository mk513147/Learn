import { useEffect, useRef, useState } from 'react';
import type { LessonSection, NewTerm, TraceStep } from '../../content/types';
import { highlight } from '../../ui/CodeBlock';
import { inline } from '../../ui/RichText';

type Of<K extends LessonSection['kind']> = Extract<LessonSection, { kind: K }>;

/** Adds `in-view` once the element scrolls into view, so entrance animations play when seen. */
function useInView<T extends Element>() {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    if (typeof IntersectionObserver === 'undefined') { setSeen(true); return; }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { setSeen(true); io.disconnect(); }
    }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, [seen]);
  return [ref, seen] as const;
}

/* ------------------------------------------------------------------ */

export function NewWords({ terms }: { terms: NewTerm[] }) {
  return (
    <aside className="new-words" aria-labelledby="new-words-title">
      <h3 id="new-words-title">New words in this lesson</h3>
      <p className="muted">You don't need to memorise these. Hover or focus an underlined word in the lesson to see its meaning again.</p>
      <dl>
        {terms.map((t) => (
          <div key={t.term}>
            <dt>{t.term}</dt>
            <dd>{inline(t.plain)}</dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}

/* ------------------------------------------------------------------ */

export function AnalogyCard({ section: s }: { section: Of<'analogy'> }) {
  const [ref, seen] = useInView<HTMLElement>();
  return (
    <section ref={ref} className={`analogy${seen ? ' in-view' : ''}`} aria-label={`Analogy: ${s.title}`}>
      <div className="analogy-kicker">Think of it like this</div>
      <h3>{s.title}</h3>
      <p>{inline(s.intro)}</p>
      <ul className="analogy-pairs">
        {s.pairs.map((p, i) => (
          <li key={i} style={{ ['--i' as string]: i }}>
            <span className="analogy-icon" aria-hidden="true">{p.icon}</span>
            <span className="analogy-everyday">{inline(p.everyday)}</span>
            <span className="analogy-arrow" aria-hidden="true">→</span>
            <span className="sr-only">is like</span>
            <span className="analogy-idea">{inline(p.idea)}</span>
          </li>
        ))}
      </ul>
      {s.limits && (
        <p className="analogy-limits"><strong>Where the comparison stops working:</strong> {inline(s.limits)}</p>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ */

export function SummaryBox({ section: s }: { section: Of<'summary'> }) {
  return (
    <aside className="summary-box" aria-label="Summary">
      <h3>In plain words</h3>
      <ul>
        {s.points.map((p, i) => <li key={i}>{inline(p)}</li>)}
      </ul>
    </aside>
  );
}

/* ------------------------------------------------------------------ */

const STEP_MS = 2600;

/**
 * Runs a short program one line at a time: the current line is highlighted,
 * the variables panel shows every value (and flashes the ones that changed)
 * and the output panel shows what has been printed so far.
 */
export function TraceStepper({ section: s }: { section: Of<'trace'> }) {
  const lines = s.code.split('\n');
  const [step, setStep] = useState(-1); // -1 = not started
  const [playing, setPlaying] = useState(false);
  const last = s.steps.length - 1;
  const current: TraceStep | undefined = s.steps[step];
  const previous: TraceStep | undefined = s.steps[step - 1];

  useEffect(() => {
    if (!playing) return;
    if (step >= last) { setPlaying(false); return; }
    const t = window.setTimeout(() => setStep((n) => Math.min(n + 1, last)), step < 0 ? 300 : STEP_MS);
    return () => window.clearTimeout(t);
  }, [playing, step, last]);

  const vars = Object.entries(current?.vars ?? {});
  const hasVars = s.steps.some((st) => st.vars !== undefined);
  const output = s.steps.slice(0, step + 1).flatMap((st) => (st.out === undefined ? [] : [st.out]));
  const ran = new Set(s.steps.slice(0, step).map((st) => st.line));

  const go = (n: number) => { setPlaying(false); setStep(Math.max(-1, Math.min(last, n))); };
  const togglePlay = () => {
    if (playing) { setPlaying(false); return; }
    if (step >= last) setStep(-1);
    setPlaying(true);
  };

  return (
    <section className="trace" aria-label={`Walk-through: ${s.heading}`}>
      <div className="trace-head">
        <div className="analogy-kicker">Watch it run</div>
        <h3>{s.heading}</h3>
        {s.intro && <p>{inline(s.intro)}</p>}
      </div>

      <div className="trace-grid">
        <pre className="trace-code" aria-label="Program">
          {lines.map((l, i) => {
            const n = i + 1;
            const cls = current?.line === n ? 'active' : ran.has(n) ? 'ran' : '';
            return (
              <div key={i} className={`trace-line ${cls}`} aria-current={current?.line === n ? 'step' : undefined}>
                <span className="trace-ln" aria-hidden="true">{n}</span>
                <code>{highlight(l || ' ', s.language ?? 'js').map((tok, j) => (tok.t === 'txt' ? tok.v : <span key={j} className={`tok-${tok.t}`}>{tok.v}</span>))}</code>
              </div>
            );
          })}
        </pre>

        <div className="trace-side">
          {hasVars && <div className="trace-panel">
            <div className="trace-panel-title">Variables (the computer's memory)</div>
            {vars.length === 0 ? (
              <p className="muted trace-empty">{step < 0 ? 'Nothing yet: the program has not started.' : 'No variables yet.'}</p>
            ) : (
              <table className="trace-vars">
                <thead><tr><th scope="col">Name</th><th scope="col">Value</th></tr></thead>
                <tbody>
                  {vars.map(([name, value]) => {
                    const before = previous?.vars?.[name];
                    const state = before === undefined ? 'new' : before !== value ? 'changed' : '';
                    // Keying on the value replays the flash animation whenever it changes.
                    return (
                      <tr key={`${name}=${value}`} className={state}>
                        <th scope="row"><code>{name}</code></th>
                        <td><code>{value}</code>{state === 'changed' && <span className="sr-only"> (changed from {before})</span>}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>}
          <div className="trace-panel">
            <div className="trace-panel-title">Output (what gets printed)</div>
            <pre className="trace-output" aria-label="Output">{output.length ? output.map((o, i) => <div key={`${i}-${o}`} className={i === output.length - 1 && current?.out !== undefined ? 'fresh' : ''}>{o}</div>) : <span className="muted">(nothing printed yet)</span>}</pre>
          </div>
        </div>
      </div>

      <p className="trace-say" aria-live="polite">
        {current ? <><span className="trace-step-no">Line {current.line}</span>{inline(current.say)}</> : 'Press Play to run the program one line at a time, or use Next to go at your own pace.'}
      </p>

      <div className="trace-controls">
        <button className="btn small" onClick={() => go(-1)} disabled={step < 0} aria-label="Restart">⟲ Restart</button>
        <button className="btn small" onClick={() => go(step - 1)} disabled={step < 0} aria-label="Previous step">◀ Back</button>
        <button className="btn small primary" onClick={togglePlay} aria-label={playing ? 'Pause' : step >= last ? 'Replay' : 'Play'}>
          {playing ? '❚❚ Pause' : step >= last ? '↻ Replay' : '▶ Play'}
        </button>
        <button className="btn small" onClick={() => go(step + 1)} disabled={step >= last} aria-label="Next step">Next ▶</button>
        <span className="trace-progress" aria-label={`Step ${step + 1} of ${s.steps.length}`}>
          {s.steps.map((_, i) => (
            <button key={i} className={`dot${i <= step ? ' on' : ''}${i === step ? ' here' : ''}`} onClick={() => go(i)} aria-label={`Go to step ${i + 1}`} />
          ))}
        </span>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Step-through players for sequence and pipeline sections             */
/* ------------------------------------------------------------------ */

const plainText = (s: string) => s.replace(/[`*]/g, '');

/** Step state with an optional auto-play, shared by the step-through sections. -1 = not started. */
export function useStepPlayer(count: number, startAt = -1) {
  const [step, setStep] = useState(startAt);
  const [playing, setPlaying] = useState(false);
  const last = count - 1;
  useEffect(() => {
    if (!playing) return;
    if (step >= last) { setPlaying(false); return; }
    const t = window.setTimeout(() => setStep((n) => Math.min(n + 1, last)), step < 0 ? 300 : STEP_MS);
    return () => window.clearTimeout(t);
  }, [playing, step, last]);
  const go = (n: number) => { setPlaying(false); setStep(Math.max(startAt, Math.min(last, n))); };
  const togglePlay = () => {
    if (playing) { setPlaying(false); return; }
    if (step >= last) setStep(startAt);
    setPlaying(true);
  };
  return { step, playing, last, go, togglePlay };
}

export function StepControls({ player, count, startAt = -1, noun }: { player: ReturnType<typeof useStepPlayer>; count: number; startAt?: number; noun: string }) {
  const { step, playing, last, go, togglePlay } = player;
  return (
    <div className="trace-controls">
      <button className="btn small" onClick={() => go(startAt)} disabled={step <= startAt} aria-label="Restart">⟲ Restart</button>
      <button className="btn small" onClick={() => go(step - 1)} disabled={step <= startAt} aria-label={`Previous ${noun}`}>◀ Back</button>
      <button className="btn small primary" onClick={togglePlay} aria-label={playing ? 'Pause' : step >= last ? 'Replay' : 'Play'}>
        {playing ? '❚❚ Pause' : step >= last ? '↻ Replay' : '▶ Play'}
      </button>
      <button className="btn small" onClick={() => go(step + 1)} disabled={step >= last} aria-label={`Next ${noun}`}>Next ▶</button>
      <span className="trace-progress" aria-label={`${noun[0]!.toUpperCase()}${noun.slice(1)} ${step + 1} of ${count}`}>
        {Array.from({ length: count }, (_, i) => (
          <button key={i} className={`dot${i <= step ? ' on' : ''}${i === step ? ' here' : ''}`} onClick={() => go(i)} aria-label={`Go to ${noun} ${i + 1}`} />
        ))}
      </span>
    </div>
  );
}

/**
 * A message sequence diagram that grows one step at a time: lanes across the
 * top, and each step adds a row with an arrow from one lane to another (or a
 * note inside one lane). The newest arrow draws itself in.
 */
export function SequenceDiagram({ section: s }: { section: Of<'sequence'> }) {
  const player = useStepPlayer(s.steps.length);
  const { step } = player;
  const n = s.lanes.length;
  const col = new Map(s.lanes.map((l, i) => [l.id, i]));
  const label = (id: string) => s.lanes.find((l) => l.id === id)?.label ?? id;
  const current = s.steps[step];
  const involved = new Set(current ? [current.from, current.to ?? current.from] : []);
  return (
    <section className="trace sequence" aria-label={`Message diagram: ${s.heading}`} style={{ ['--lanes' as string]: n }}>
      <div className="trace-head">
        <div className="analogy-kicker">Watch the messages</div>
        <h3>{s.heading}</h3>
        {s.intro && <p>{inline(s.intro)}</p>}
      </div>
      <div className="seq-board">
        <div className="seq-lanes">
          {s.lanes.map((l) => (
            <div key={l.id} className={`seq-lane${involved.has(l.id) ? ' active' : ''}`}>
              <span className="seq-icon" aria-hidden="true">{l.icon}</span>
              <strong>{l.label}</strong>
              {l.sub && <span className="muted">{l.sub}</span>}
            </div>
          ))}
        </div>
        <ol className="seq-rows" aria-label="Messages so far">
          {s.steps.slice(0, step + 1).map((st, i) => {
            const a = col.get(st.from) ?? 0;
            const tone = st.tone ? ` tone-${st.tone}` : '';
            const fresh = i === step ? ' fresh' : '';
            if (st.to === undefined) {
              return (
                <li key={i} className={`seq-row${fresh}`}>
                  <span className="sr-only">{label(st.from)}: </span>
                  <span className={`seq-self${tone}`} style={{ left: `${((a + 0.5) / n) * 100}%` }} title={plainText(st.label)}>{inline(st.label)}</span>
                </li>
              );
            }
            const b = col.get(st.to) ?? 0;
            const left = Math.min(a, b);
            return (
              <li key={i} className={`seq-row${fresh}`}>
                <span className="sr-only">{label(st.from)} to {label(st.to)}: </span>
                <span
                  className={`seq-arrow ${b > a ? 'right' : 'left'}${tone}`}
                  style={{ left: `${((left + 0.5) / n) * 100}%`, width: `${(Math.abs(b - a) / n) * 100}%` }}
                >
                  <span className="seq-label" title={plainText(st.label)}>{inline(st.label)}</span>
                </span>
              </li>
            );
          })}
        </ol>
      </div>
      <p className="trace-say" aria-live="polite">
        {current ? <><span className="trace-step-no">Step {step + 1}</span>{inline(current.note)}</> : 'Press Play to watch the messages one at a time, or use Next to go at your own pace.'}
      </p>
      <StepControls player={player} count={s.steps.length} noun="step" />
    </section>
  );
}

/** Stages of a process, shown one at a time with a small picture of each. */
export function PipelineDiagram({ section: s }: { section: Of<'pipeline'> }) {
  const player = useStepPlayer(s.stages.length, 0);
  const { step, go } = player;
  const stage = s.stages[step]!;
  return (
    <section className="trace pipeline-section" aria-label={`Stages: ${s.heading}`}>
      <div className="trace-head">
        <div className="analogy-kicker">Watch it happen</div>
        <h3>{s.heading}</h3>
        {s.intro && <p>{inline(s.intro)}</p>}
      </div>
      <ol className="pipeline-stages" style={{ ['--stages' as string]: Math.min(s.stages.length, 7) }}>
        {s.stages.map((st, i) => (
          <li key={st.name} className={i === step ? 'active' : i < step ? 'done' : ''}>
            <button onClick={() => go(i)} aria-current={i === step ? 'step' : undefined}>
              <span className="stage-num">{i + 1}</span>
              {st.name}
            </button>
          </li>
        ))}
      </ol>
      <div className="pipeline-detail" key={step}>
        <p aria-live="polite"><span className="sr-only">Stage {step + 1}: {stage.name}. </span>{inline(stage.detail)}</p>
        {stage.view && <pre className="diagram-view">{stage.view}</pre>}
      </div>
      <StepControls player={player} count={s.stages.length} startAt={0} noun="stage" />
    </section>
  );
}
