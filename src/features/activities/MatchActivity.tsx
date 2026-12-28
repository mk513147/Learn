import { useMemo, useRef, useState } from 'react';
import type { MatchActivity } from '../../content/types';
import { gradeMatch, shuffle, type MatchResult } from '../../engine/grading/grading';
import { inline } from '../../ui/RichText';
import type { ActivityProps } from './ActivityScreen';

/** The box under the pointer, also when a message (toast) lies on top of it. */
function under(e: React.PointerEvent, selector: string): HTMLElement | undefined {
  return document.elementsFromPoint(e.clientX, e.clientY).find((el): el is HTMLElement => el instanceof HTMLElement && el.matches(selector));
}

/**
 * Drag cards onto targets. Pointer drag uses a floating ghost and
 * elementsFromPoint to find the drop zone; keyboard/click users select a card
 * and then activate a target.
 */
export function MatchActivityView({ activity, report }: ActivityProps<MatchActivity>) {
  const [seed] = useState(() => Math.floor(Math.random() * 1e9));
  const cardOrder = useMemo(() => shuffle(activity.cards.map((c) => c.id), seed), [activity, seed]);
  const [placements, setPlacements] = useState<Record<string, string | undefined>>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [result, setResult] = useState<MatchResult | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const [drag, setDrag] = useState<{ id: string; x: number; y: number; sx: number; sy: number } | null>(null);
  const [hoverTarget, setHoverTarget] = useState<string | null>(null);
  const [announce, setAnnounce] = useState('');
  const checking = useRef(false);
  const cardById = useMemo(() => new Map(activity.cards.map((c) => [c.id, c])), [activity]);
  const targetById = useMemo(() => new Map(activity.targets.map((t) => [t.id, t])), [activity]);

  const place = (cardId: string, targetId: string | undefined) => {
    setPlacements((p) => ({ ...p, [cardId]: targetId }));
    setSelected(null);
    setResult(null);
    setWarning(null);
    setAnnounce(targetId ? `${cardById.get(cardId)!.label} placed on ${targetById.get(targetId)!.label}.` : `${cardById.get(cardId)!.label} returned to the pool.`);
  };

  const pool = cardOrder.filter((id) => !placements[id]);

  /* pointer drag */
  const startDrag = (e: React.PointerEvent, id: string) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag({ id, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY });
  };
  const moveDrag = (e: React.PointerEvent) => {
    if (!drag) return;
    setDrag({ ...drag, x: e.clientX, y: e.clientY });
    const el = under(e, '[data-target]');
    setHoverTarget(el?.dataset.target ?? null);
  };
  const endDrag = (e: React.PointerEvent) => {
    if (!drag) return;
    const moved = Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 5;
    const el = under(e, '[data-target], [data-pool]');
    const id = drag.id;
    if (!moved) {
      // A click (no drag) selects the card for click-to-place.
      setSelected((s) => (s === id ? null : id));
      setAnnounce(`${cardById.get(id)!.label} selected. Now choose a target.`);
    } else if (el?.dataset.target) place(id, el.dataset.target);
    else if (el?.dataset.pool !== undefined && placements[id]) place(id, undefined);
    setDrag(null);
    setHoverTarget(null);
  };

  const check = () => {
    if (checking.current) return;
    const r = gradeMatch(activity, placements);
    if (!r.complete) {
      setWarning(`Place every card first — ${activity.cards.length - Object.values(placements).filter(Boolean).length} left.`);
      return;
    }
    checking.current = true;
    setResult(r);
    report({
      score: r.score,
      passed: r.passed,
      wrongAnswers: r.cards.filter((c) => !c.correct).map((c) => ({ questionId: c.cardId, answer: `${cardById.get(c.cardId)!.label} → ${targetById.get(placements[c.cardId]!)?.label}` })),
    });
    checking.current = false;
  };

  const renderCard = (id: string) => {
    const card = cardById.get(id)!;
    const r = result?.cards.find((c) => c.cardId === id);
    return (
      <button
        key={id}
        className={`match-card${selected === id ? ' selected' : ''}${drag?.id === id ? ' dragging' : ''}${r ? (r.correct ? ' correct' : ' wrong') : ''}`}
        aria-pressed={selected === id}
        onPointerDown={(e) => startDrag(e, id)}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={() => setDrag(null)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setSelected((s) => (s === id ? null : id));
            setAnnounce(`${card.label} selected. Now choose a box.`);
          }
        }}
      >
        {card.label}
      </button>
    );
  };

  return (
    <div className="match-activity">
      <p className="muted instructions">Drag each card onto the box where it belongs. Or click a card, then click the box. To take a card out, drag it back up to the others.</p>
      <div
        className="match-pool"
        data-pool=""
        aria-label="Unplaced cards"
        onClick={(e) => {
          if (selected && placements[selected] && !(e.target as HTMLElement).closest('.match-card')) place(selected, undefined);
        }}
      >
        {pool.length === 0 ? <span className="muted">All cards placed.</span> : pool.map(renderCard)}
      </div>
      <div className="match-targets">
        {activity.targets.map((t) => {
          const placed = cardOrder.filter((id) => placements[id] === t.id);
          return (
            <div
              key={t.id}
              data-target={t.id}
              className={`match-target${hoverTarget === t.id ? ' hover' : ''}${selected ? ' armed' : ''}`}
              role="button"
              tabIndex={0}
              aria-label={`${t.label}: ${t.detail ?? ''}. ${placed.length} card(s). ${selected ? 'Press Enter to place the selected card here.' : ''}`}
              onClick={(e) => {
                if (selected && !(e.target as HTMLElement).closest('.match-card')) place(selected, t.id);
              }}
              onKeyDown={(e) => {
                if ((e.key === 'Enter' || e.key === ' ') && selected && e.target === e.currentTarget) {
                  e.preventDefault();
                  place(selected, t.id);
                }
              }}
            >
              <div className="target-head">
                <strong>{t.label}</strong>
                {t.detail && <small>{t.detail}</small>}
              </div>
              <div className="target-cards">{placed.map(renderCard)}</div>
            </div>
          );
        })}
      </div>
      <div className="sr-only" aria-live="assertive">{announce}</div>

      {drag && (
        <div className="drag-ghost" style={{ transform: `translate(${drag.x + 12}px, ${drag.y + 12}px)` }} aria-hidden="true">
          {cardById.get(drag.id)!.label}
        </div>
      )}

      {warning && <p className="form-warning" role="alert">{warning}</p>}
      {result && (
        <div className={`result-summary ${result.passed ? 'pass' : 'fail'}`} role="status">
          <strong>{result.passed ? 'Every card is in the right box.' : `${result.cards.filter((c) => c.correct).length}/${activity.cards.length} correct.`}</strong>
          {!result.passed && (
            <ul className="violation-list">
              {result.cards.filter((c) => !c.correct).map((c) => (
                <li key={c.cardId}><b>{cardById.get(c.cardId)!.label}</b>: {c.feedback && inline(c.feedback)}</li>
              ))}
            </ul>
          )}
        </div>
      )}
      <div className="quiz-actions">
        <button className="btn" onClick={() => { setPlacements({}); setResult(null); }}>Clear all</button>
        <button className="btn primary" onClick={check}>Check matches</button>
      </div>
    </div>
  );
}
