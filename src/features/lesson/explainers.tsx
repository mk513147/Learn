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
                <code>{highlight(l || ' ', 'js').map((tok, j) => (tok.t === 'txt' ? tok.v : <span key={j} className={`tok-${tok.t}`}>{tok.v}</span>))}</code>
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
