import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { OrderActivity } from '../../content/types';
import { gradeOrder, shuffle, type OrderResult } from '../../engine/grading/grading';
import { inline } from '../../ui/RichText';
import type { ActivityProps } from './ActivityScreen';

/**
 * Drag-to-reorder challenge. Works with a mouse/touch (pointer events), and
 * fully with a keyboard: Space/Enter picks an item up, arrows move it,
 * Space/Enter drops it. ↑/↓ buttons are also provided.
 */
export function OrderActivityView({ activity, report }: ActivityProps<OrderActivity>) {
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1e9));
  const initial = useMemo(() => shuffle(activity.items.map((i) => i.id), seed), [activity, seed]);
  const [order, setOrder] = useState<string[]>(initial);
  const [result, setResult] = useState<OrderResult | null>(null);
  const [grabbed, setGrabbed] = useState<string | null>(null);
  const [announce, setAnnounce] = useState('');
  const [dragId, setDragId] = useState<string | null>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const checking = useRef(false);
  const itemById = useMemo(() => new Map(activity.items.map((i) => [i.id, i])), [activity]);

  // When React moves a focused <li> in the DOM, the browser drops focus to <body>.
  // Restore it synchronously after the DOM update (so the next key press is never lost),
  // and only if focus really was lost (so it never steals focus the user moved elsewhere).
  const keepFocusOn = useRef<string | null>(null);
  useLayoutEffect(() => {
    const id = keepFocusOn.current;
    keepFocusOn.current = null;
    if (!id) return;
    const active = document.activeElement;
    if (!active || active === document.body) listRef.current?.querySelector<HTMLElement>(`[data-id="${id}"]`)?.focus();
  }, [order]);

  const move = (id: string, to: number) => {
    setOrder((prev) => {
      const from = prev.indexOf(id);
      const target = Math.max(0, Math.min(prev.length - 1, to));
      if (from === target) return prev;
      const next = [...prev];
      next.splice(from, 1);
      next.splice(target, 0, id);
      setAnnounce(`${itemById.get(id)!.label} moved to position ${target + 1} of ${prev.length}.`);
      return next;
    });
    setResult(null);
  };

  /* pointer dragging */
  const onPointerDown = (e: React.PointerEvent, id: string) => {
    if (e.button !== 0 || (e.target as HTMLElement).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragId(id);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragId || !listRef.current) return;
    // Target index = how many *other* items have their midpoint above the pointer.
    const others = [...listRef.current.querySelectorAll<HTMLElement>('[data-id]')].filter((el) => el.dataset.id !== dragId);
    const target = others.filter((el) => {
      const r = el.getBoundingClientRect();
      return r.top + r.height / 2 < e.clientY;
    }).length;
    if (target !== order.indexOf(dragId)) move(dragId, target);
  };
  const onPointerUp = () => setDragId(null);

  const onKeyDown = (e: React.KeyboardEvent, id: string, index: number) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      if (grabbed === id) {
        setGrabbed(null);
        setAnnounce(`Dropped ${itemById.get(id)!.label} at position ${index + 1}.`);
      } else {
        setGrabbed(id);
        setAnnounce(`Picked up ${itemById.get(id)!.label}. Use the up and down arrows to move it, Space to drop.`);
      }
    } else if (grabbed === id && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      e.preventDefault();
      keepFocusOn.current = id;
      move(id, index + (e.key === 'ArrowUp' ? -1 : 1));
    } else if (e.key === 'Escape' && grabbed) {
      setGrabbed(null);
    }
  };

  const check = () => {
    if (checking.current) return;
    checking.current = true;
    const r = gradeOrder(activity, order);
    setResult(r);
    report({ score: r.score, passed: r.passed });
    checking.current = false;
  };

  const reshuffle = () => {
    const s = seed + 1;
    setSeed(s);
    setOrder(shuffle(activity.items.map((i) => i.id), s));
    setResult(null);
  };

  return (
    <div className="order-activity">
      <p className="muted instructions">Drag items by their handle, or focus an item and press <kbd>Space</kbd> to pick it up, <kbd>↑</kbd>/<kbd>↓</kbd> to move, <kbd>Space</kbd> to drop.</p>
      <ol ref={listRef} className="order-list" onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}>
        {order.map((id, index) => {
          const item = itemById.get(id)!;
          const status = result ? (result.positionCorrect[index] ? 'correct' : 'wrong') : '';
          return (
            <li
              key={id}
              data-id={id}
              tabIndex={0}
              className={`order-item ${status}${grabbed === id ? ' grabbed' : ''}${dragId === id ? ' dragging' : ''}`}
              aria-roledescription="sortable item"
              aria-label={`${index + 1}. ${item.label}${grabbed === id ? ' (picked up)' : ''}`}
              onPointerDown={(e) => onPointerDown(e, id)}
              onKeyDown={(e) => onKeyDown(e, id, index)}
            >
              <span className="handle" aria-hidden="true">⋮⋮</span>
              <span className="pos">{index + 1}</span>
              <span className="order-text">
                <strong>{item.label}</strong>
                {item.detail && <small>{item.detail}</small>}
              </span>
              <span className="order-buttons">
                <button className="icon-button small" onClick={() => move(id, index - 1)} disabled={index === 0} aria-label={`Move ${item.label} up`} tabIndex={-1}>↑</button>
                <button className="icon-button small" onClick={() => move(id, index + 1)} disabled={index === order.length - 1} aria-label={`Move ${item.label} down`} tabIndex={-1}>↓</button>
              </span>
            </li>
          );
        })}
      </ol>
      <div className="sr-only" aria-live="assertive">{announce}</div>

      {result && (
        <div className={`result-summary ${result.passed ? 'pass' : 'fail'}`} role="status">
          <strong>{result.passed ? 'Correct order — the pipeline works.' : `${result.positionCorrect.filter(Boolean).length}/${order.length} in the right position.`}</strong>
          {!result.passed && result.violations.length > 0 && (
            <ul className="violation-list">
              {result.violations.slice(0, 3).map((v) => (
                <li key={`${v.before}-${v.after}`}>
                  <b>{itemById.get(v.before)!.label}</b> must come before <b>{itemById.get(v.after)!.label}</b>: {inline(v.reason)}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="quiz-actions">
        <button className="btn" onClick={reshuffle}>Shuffle again</button>
        <button className="btn primary" onClick={check}>Check order</button>
      </div>
    </div>
  );
}
