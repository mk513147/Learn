import type { DevtoolsPanel, DevtoolsRow, LessonSection } from '../../content/types';
import { inline } from '../../ui/RichText';
import { StepControls, useStepPlayer } from './explainers';

const PANELS: DevtoolsPanel[] = ['Elements', 'Console', 'Sources', 'Network', 'Performance', 'Memory', 'Application', 'Lighthouse'];
const TONE_TEXT = { error: 'Error: ', warning: 'Warning: ', good: '', off: 'Not used: ', input: 'You type: ' } as const;
const TONE_ICON = { error: '✕', warning: '▲', good: '✓', off: '', input: '>' } as const;

function Row({ row: r, columns }: { row: DevtoolsRow; columns: number }) {
  const cells = Array.isArray(r.text) ? r.text : [r.text];
  return (
    <div
      role="row"
      className={`dt-row${r.tone ? ` tone-${r.tone}` : ''}${r.here ? ' here' : ''}`}
      style={columns > 1 ? { gridTemplateColumns: `minmax(0, 2fr) repeat(${columns - 1}, minmax(0, 1fr))` } : undefined}
    >
      {cells.map((c, i) => (
        <span role="cell" key={i} className="dt-cell">
          {i === 0 && r.line !== undefined && (
            <span className={`dt-line${r.breakpoint ? ' breakpoint' : ''}`}>{r.line}{r.breakpoint && <span className="sr-only"> (breakpoint)</span>}</span>
          )}
          {i === 0 && r.tone && <><span className="dt-icon" aria-hidden="true">{TONE_ICON[r.tone]}</span><span className="sr-only">{TONE_TEXT[r.tone]}</span></>}
          {i === 0 && r.here && <span className="sr-only">Selected: </span>}
          <code>{c || ' '}</code>
        </span>
      ))}
      {r.at && <span role="cell" className="dt-at">{r.at}</span>}
    </div>
  );
}

/**
 * A drawing of the DevTools window, one step at a time. Learners see where to
 * look before they open the real thing. Everything in it is text from the lesson.
 */
export function DevtoolsWindow({ section: s }: { section: Extract<LessonSection, { kind: 'devtools' }> }) {
  const player = useStepPlayer(s.steps.length, 0);
  const step = s.steps[player.step]!;
  return (
    <section className="trace devtools-section" aria-label={`DevTools walk-through: ${s.heading}`}>
      <div className="trace-head">
        <div className="analogy-kicker">Watch DevTools</div>
        <h3>{s.heading}</h3>
        {s.intro && <p>{inline(s.intro)}</p>}
      </div>
      <div className="dt-window">
        {step.page !== undefined && <div className="dt-page"><span className="dt-page-label">The page</span><pre>{step.page}</pre></div>}
        <div className="dt-tabs" aria-label={`The ${step.panel} panel is open`} role="group">
          {PANELS.map((p) => <span key={p} className={p === step.panel ? 'on' : ''}>{p}</span>)}
        </div>
        <div className={`dt-body${step.side ? ' split' : ''}`} key={player.step}>
          <div className="dt-main" role="table" aria-label={step.panel}>
            {step.columns && (
              <div role="row" className="dt-row dt-head" style={{ gridTemplateColumns: `minmax(0, 2fr) repeat(${step.columns.length - 1}, minmax(0, 1fr))` }}>
                {step.columns.map((c) => <span role="columnheader" className="dt-cell" key={c}>{c}</span>)}
              </div>
            )}
            {step.rows.map((r, i) => <Row key={i} row={r} columns={step.columns?.length ?? 1} />)}
          </div>
          {step.side && (
            <div className="dt-side" role="table" aria-label={step.side.title}>
              <div className="dt-side-title">{step.side.title}</div>
              {step.side.rows.map((r, i) => <Row key={i} row={r} columns={Array.isArray(r.text) ? r.text.length : 1} />)}
            </div>
          )}
        </div>
      </div>
      <p className="trace-say" aria-live="polite"><span className="trace-step-no">Step {player.step + 1}</span>{inline(step.note)}</p>
      <StepControls player={player} count={s.steps.length} startAt={0} noun="step" />
    </section>
  );
}
