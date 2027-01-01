import { forwardRef, memo, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import type { NodeState } from '../../engine/progress/types';
import { useAppState } from '../../app/store';
import { usePrefersReducedMotion } from '../../ui/motion';
import { edgePath, type MapLayout, type PositionedNode } from './layout';
import { Minimap } from './Minimap';

export interface Viewport {
  x: number;
  y: number;
  k: number;
}
export interface SkillMapHandle {
  flyTo(topicId: string): void;
  /** Bring a topic into view only if it is off-screen or hidden behind the panel. */
  reveal(topicId: string): void;
  zoomBy(factor: number): void;
  fit(): void;
}

const MIN_K = 0.16;
const MAX_K = 2.2;
/** Pixels of map pre-rendered beyond each edge of the viewport, so short pans need no repaint. */
const MAP_MARGIN = 360;
/** Width the topic panel covers on the right, plus breathing room. */
const PANEL_CLEARANCE = 460;
/** Zoom per pixel of wheel movement: a mouse notch is about 100 px, a trackpad sends many small steps. */
const WHEEL_ZOOM = 0.0018;
const TRACKPAD_ZOOM = 0.0025;
/** A pause this long (ms) ends a trackpad scroll, so the next one can choose zoom or pan afresh. */
const TRACKPAD_GAP = 250;

function wrapTitle(title: string, max = 19): string[] {
  const words = title.split(' ');
  const lines: string[] = [''];
  for (const w of words) {
    const cur = lines[lines.length - 1]!;
    if ((cur + ' ' + w).trim().length <= max) lines[lines.length - 1] = (cur + ' ' + w).trim();
    else lines.push(w);
  }
  if (lines.length > 2) return [lines[0]!, lines.slice(1).join(' ').slice(0, max - 1) + '…'];
  return lines;
}

interface Props {
  /** Never changes while the map is on screen. */
  layout: MapLayout;
  states: Map<string, NodeState>;
  /** How much of a node in progress is done, from 0 to 1. */
  fractionOf(id: string): number;
  reviewDue?(id: string): boolean;
  /** The node to continue with. It gets a "You are here" sign. */
  hereId?: string;
  /** The region to frame on the first visit: the first one when left out. */
  startRegionId?: string;
  /** What the map is called, for screen readers: "Knowledge map". */
  name: string;
  /** What its nodes are called: "topics". */
  nodeNoun: string;
  /** Where this map remembers its position for the session. Each map needs its own. */
  viewportKey: string;
  className?: string;
  selectedId?: string;
  onSelect(topicId: string): void;
  showMinimap: boolean;
  /** Pixels that a box covers at the left. "Fit whole map" keeps the map clear of it. */
  coveredLeft?: number;
}

/** The pan-and-zoom canvas behind the knowledge map and the projects map. */
export const SkillMap = forwardRef<SkillMapHandle, Props>(function SkillMap({ layout, states, fractionOf, reviewDue, hereId, startRegionId, name, nodeNoun, viewportKey, className, selectedId, onSelect, showMinimap, coveredLeft = 0 }, ref) {
  const preview = useAppState((s) => s.settings.previewMode);
  const trackpadScroll = useAppState((s) => s.settings.trackpadScroll);
  const trackpadScrollRef = useRef(trackpadScroll);
  trackpadScrollRef.current = trackpadScroll;
  const reducedMotion = usePrefersReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<SVGGElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<Viewport>(loadViewport(viewportKey));
  const [viewTick, setViewTick] = useState(0); // drives minimap viewport + LOD after interaction settles
  const [zoomBand, setZoomBand] = useState(bandFor(viewRef.current.k));
  const animRef = useRef<number | undefined>(undefined);

  // Detect nodes that became available since the last render → play the unlock animation once.
  const prevStates = useRef<Map<string, NodeState> | null>(null);
  const prevPreview = useRef(preview);
  const [justUnlocked, setJustUnlocked] = useState<Set<string>>(new Set());
  useEffect(() => {
    const prev = prevStates.current;
    prevStates.current = states;
    // Turning preview mode on opens many topics at once: no unlock animation for that.
    const previewChanged = prevPreview.current !== preview;
    prevPreview.current = preview;
    if (!prev || previewChanged) return;
    const unlocked = new Set<string>();
    for (const [id, s] of states) if (prev.get(id) === 'locked' && s !== 'locked') unlocked.add(id);
    if (unlocked.size === 0) return;
    setJustUnlocked(unlocked);
    const t = window.setTimeout(() => setJustUnlocked(new Set()), 1800);
    return () => window.clearTimeout(t);
  }, [states, preview]);

  /* ---------------- viewport ---------------- */

  /*
   * Pan and zoom without repainting the SVG on every frame.
   * The <svg> is its own composited layer, rendered MAP_MARGIN px beyond each edge of
   * the viewport. During a gesture only that layer's CSS transform changes (GPU work).
   * The real SVG transform is "committed" (one repaint) when the gesture settles, or
   * earlier if the pre-rendered area would no longer cover the viewport.
   */
  const svgRef = useRef<SVGSVGElement>(null);
  const committedRef = useRef<Viewport | null>(null);

  const commit = useCallback(() => {
    const v = viewRef.current;
    committedRef.current = { ...v };
    worldRef.current?.setAttribute('transform', `translate(${(v.x + MAP_MARGIN).toFixed(1)},${(v.y + MAP_MARGIN).toFixed(1)}) scale(${v.k.toFixed(4)})`);
    if (svgRef.current) svgRef.current.style.transform = '';
  }, []);

  const apply = useCallback(() => {
    const v = viewRef.current;
    const c = committedRef.current;
    const el = containerRef.current;
    const svg = svgRef.current;
    let covered = false;
    if (c && el && svg) {
      const s = v.k / c.k;
      const tx = v.x + MAP_MARGIN - s * (c.x + MAP_MARGIN);
      const ty = v.y + MAP_MARGIN - s * (c.y + MAP_MARGIN);
      const left = tx - MAP_MARGIN;
      const top = ty - MAP_MARGIN;
      covered =
        s > 0.5 && s < 2 &&
        left <= 0 && top <= 0 &&
        left + s * (el.clientWidth + 2 * MAP_MARGIN) >= el.clientWidth &&
        top + s * (el.clientHeight + 2 * MAP_MARGIN) >= el.clientHeight;
      // Whole pixels when only translating keep text sharp during a drag.
      if (covered) svg.style.transform = s === 1 ? `translate3d(${Math.round(tx)}px, ${Math.round(ty)}px, 0)` : `translate3d(${tx}px, ${ty}px, 0) scale(${s})`;
    }
    if (!covered) commit();
    if (backdropRef.current) backdropRef.current.style.transform = `translate3d(${(v.x * 0.12) % 400}px, ${(v.y * 0.12) % 400}px, 0)`;
    const band = bandFor(v.k);
    setZoomBand((b) => (b === band ? b : band));
  }, [commit]);

  const settle = useCallback(() => {
    commit();
    saveViewport(viewportKey, viewRef.current);
    setViewTick((t) => t + 1);
  }, [commit, viewportKey]);

  const clampView = (v: Viewport): Viewport => {
    const el = containerRef.current;
    if (!el) return v;
    const { width, height } = el.getBoundingClientRect();
    const b = layout.bounds;
    const k = Math.min(MAX_K, Math.max(MIN_K, v.k));
    // Keep at least part of the world visible.
    const minX = width * 0.5 - b.maxX * k;
    const maxX = width * 0.5 - b.minX * k;
    const minY = height * 0.5 - b.maxY * k;
    const maxY = height * 0.5 - b.minY * k;
    return { k, x: Math.min(maxX, Math.max(minX, v.x)), y: Math.min(maxY, Math.max(minY, v.y)) };
  };

  const setView = useCallback((v: Viewport, settleNow = true) => {
    viewRef.current = clampView(v);
    apply();
    if (settleNow) settle();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apply, settle]);

  const animateTo = useCallback((target: Viewport) => {
    if (animRef.current) cancelAnimationFrame(animRef.current);
    if (reducedMotion) return setView(target);
    const start = { ...viewRef.current };
    const t0 = performance.now();
    const dur = 420;
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - t, 3);
      setView({ x: start.x + (target.x - start.x) * e, y: start.y + (target.y - start.y) * e, k: start.k + (target.k - start.k) * e }, t === 1);
      if (t < 1) animRef.current = requestAnimationFrame(step);
      else animRef.current = undefined;
    };
    animRef.current = requestAnimationFrame(step);
  }, [reducedMotion, setView]);

  const zoomAt = useCallback((factor: number, cx: number, cy: number, settleNow = true) => {
    const v = viewRef.current;
    const k = Math.min(MAX_K, Math.max(MIN_K, v.k * factor));
    const wx = (cx - v.x) / v.k;
    const wy = (cy - v.y) / v.k;
    setView({ k, x: cx - wx * k, y: cy - wy * k }, settleNow);
  }, [setView]);

  const fit = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const { width, height } = el.getBoundingClientRect();
    const b = layout.bounds;
    // On a narrow screen there is no room to spare beside the box.
    const left = width > coveredLeft * 2.5 ? coveredLeft : 0;
    const k = Math.min((width - left) / (b.maxX - b.minX + 120), height / (b.maxY - b.minY + 120));
    animateTo({ k, x: Math.max(left - b.minX * k, (width - (b.maxX + b.minX) * k) / 2), y: (height - (b.maxY + b.minY) * k) / 2 });
  }, [animateTo, layout, coveredLeft]);

  const flyTo = useCallback((topicId: string) => {
    const n = layout.nodeById.get(topicId);
    const el = containerRef.current;
    if (!n || !el) return;
    const { width, height } = el.getBoundingClientRect();
    const k = Math.max(viewRef.current.k, 0.95);
    // Offset left so the node is not hidden behind the side panel.
    animateTo({ k, x: width * 0.38 - n.x * k, y: height / 2 - n.y * k });
  }, [animateTo, layout]);

  /** Fly to a topic only if it is not already comfortably visible beside the topic panel. */
  const reveal = useCallback((topicId: string) => {
    const n = layout.nodeById.get(topicId);
    const el = containerRef.current;
    if (!n || !el) return;
    const v = viewRef.current;
    const { width, height } = el.getBoundingClientRect();
    const sx = v.x + n.x * v.k;
    const sy = v.y + n.y * v.k;
    const visible = sx > 60 && sx < width - PANEL_CLEARANCE && sy > 60 && sy < height - 60;
    if (!visible) flyTo(topicId);
  }, [flyTo, layout]);

  useImperativeHandle(ref, () => ({
    flyTo,
    reveal,
    fit,
    zoomBy: (f: number) => {
      const el = containerRef.current;
      if (!el) return;
      const { width, height } = el.getBoundingClientRect();
      zoomAt(f, width / 2, height / 2);
    },
  }), [flyTo, reveal, fit, zoomAt]);

  // First paint: restore the saved viewport, or frame the starting topics.
  useEffect(() => {
    if (sessionStorage.getItem(viewportKey)) setView(viewRef.current);
    else {
      const el = containerRef.current!;
      const { width, height } = el.getBoundingClientRect();
      const start = layout.regions.find((r) => r.module.id === startRegionId) ?? layout.regions[0]!;
      const k = 0.9;
      setView({ k, x: width * 0.42 - (start.x + start.width / 2) * k, y: height / 2 - (start.y + start.height / 2) * k });
    }
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep the world in view when the window is resized.
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => setView(viewRef.current));
    ro.observe(el);
    return () => ro.disconnect();
  }, [setView]);

  /* ---------------- input ---------------- */

  const stopAnimation = () => {
    if (animRef.current) cancelAnimationFrame(animRef.current);
    animRef.current = undefined;
  };

  /*
   * Wheel input comes from three different gestures, which browsers all report as `wheel`:
   * - a mouse wheel notch: zoom around the cursor;
   * - a trackpad pinch: reported as a wheel event with ctrlKey set; zoom;
   * - a trackpad two-finger scroll: small, often diagonal steps. By default scrolling up or
   *   down zooms around the cursor and scrolling sideways pans; with the "pan" setting
   *   every direction pans, like dragging.
   * A mouse notch is large (about 100 px) and purely vertical. Trackpad scrolls have a
   * sideways part or small steps. A trackpad scroll keeps the mode its first step chose
   * (zoom or pan) until the fingers pause, so a slightly diagonal swipe never mixes the two.
   */
  useEffect(() => {
    const el = containerRef.current!;
    let settleTimer: number | undefined;
    let lastTrackpadAt = -Infinity;
    let trackpadMode: 'zoom' | 'pan' = 'zoom';
    const scheduleSettle = () => {
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(settle, 120);
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      stopAnimation();
      const rect = el.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? rect.height : 1;
      const dx = e.deltaX * unit;
      const dy = e.deltaY * unit;
      const v = viewRef.current;
      if (e.ctrlKey || e.metaKey) {
        // Pinch on a trackpad, or Ctrl + mouse wheel.
        zoomAt(Math.exp(-Math.max(-50, Math.min(50, dy)) * 0.01), cx, cy, false);
      } else if (e.deltaMode === 0 && (e.deltaX !== 0 || Math.abs(e.deltaY) < 50 || e.timeStamp - lastTrackpadAt < TRACKPAD_GAP)) {
        // Two fingers on a trackpad.
        if (e.timeStamp - lastTrackpadAt >= TRACKPAD_GAP) {
          trackpadMode = trackpadScrollRef.current === 'pan' || e.shiftKey || Math.abs(dx) > Math.abs(dy) ? 'pan' : 'zoom';
        }
        lastTrackpadAt = e.timeStamp;
        if (trackpadMode === 'zoom') zoomAt(Math.exp(-Math.max(-60, Math.min(60, dy)) * TRACKPAD_ZOOM), cx, cy, false);
        else setView({ ...v, x: v.x - dx, y: v.y - dy }, false);
      } else if (e.shiftKey) {
        // Shift + mouse wheel pans sideways.
        setView({ ...v, x: v.x - (dy || dx) }, false);
      } else {
        zoomAt(Math.exp(-dy * WHEEL_ZOOM), cx, cy, false);
      }
      scheduleSettle();
    };
    // Safari / WebKit report trackpad pinches as gesture events instead.
    let gestureStartK = 1;
    const onGestureStart = (e: Event) => { e.preventDefault(); stopAnimation(); gestureStartK = viewRef.current.k; };
    const onGestureChange = (e: Event) => {
      e.preventDefault();
      const g = e as Event & { scale?: number; clientX?: number; clientY?: number };
      const rect = el.getBoundingClientRect();
      const v = viewRef.current;
      const target = gestureStartK * (g.scale ?? 1);
      zoomAt(target / v.k, (g.clientX ?? rect.left + rect.width / 2) - rect.left, (g.clientY ?? rect.top + rect.height / 2) - rect.top, false);
      scheduleSettle();
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('gesturestart', onGestureStart);
    el.addEventListener('gesturechange', onGestureChange);
    return () => {
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('gesturestart', onGestureStart);
      el.removeEventListener('gesturechange', onGestureChange);
      window.clearTimeout(settleTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zoomAt, settle, setView]);

  /*
   * Pointer input: one pointer drags to pan; two pointers (fingers on a touch screen)
   * pinch to zoom and move together to pan.
   */
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ dist: number; mx: number; my: number; view: Viewport } | null>(null);
  const drag = useRef<{ id: number; sx: number; sy: number; vx: number; vy: number; moved: boolean } | null>(null);
  const gestureMoved = useRef(false);

  const pinchFrame = () => {
    const pts = [...pointers.current.values()];
    const a = pts[0]!;
    const b = pts[1]!;
    const rect = containerRef.current!.getBoundingClientRect();
    return { dist: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)), mx: (a.x + b.x) / 2 - rect.left, my: (a.y + b.y) / 2 - rect.top };
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    stopAnimation();
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) {
      // A second finger: switch from dragging to pinching.
      drag.current = null;
      for (const id of pointers.current.keys()) {
        try { containerRef.current?.setPointerCapture(id); } catch { /* pointer already gone */ }
      }
      pinch.current = { ...pinchFrame(), view: { ...viewRef.current } };
      gestureMoved.current = true;
      return;
    }
    if (pointers.current.size > 2) return;
    gestureMoved.current = false;
    drag.current = { id: e.pointerId, sx: e.clientX, sy: e.clientY, vx: viewRef.current.x, vy: viewRef.current.y, moved: false };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (pointers.current.has(e.pointerId)) pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const p = pinch.current;
    if (p && pointers.current.size >= 2) {
      const f = pinchFrame();
      const k = Math.min(MAX_K, Math.max(MIN_K, p.view.k * (f.dist / p.dist)));
      // Keep the point that was under the fingers' midpoint under the midpoint as it moves.
      const wx = (p.mx - p.view.x) / p.view.k;
      const wy = (p.my - p.view.y) / p.view.k;
      setView({ k, x: f.mx - wx * k, y: f.my - wy * k }, false);
      return;
    }
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;
    if (!d.moved && Math.hypot(dx, dy) < 4) return;
    if (!d.moved) {
      d.moved = true;
      gestureMoved.current = true;
      containerRef.current?.setPointerCapture(e.pointerId);
      containerRef.current?.classList.add('is-panning');
    }
    setView({ ...viewRef.current, x: d.vx + dx, y: d.vy + dy }, false);
  };
  const endDrag = (e: React.PointerEvent) => {
    if (!pointers.current.delete(e.pointerId)) return;
    const wasPinching = pinch.current !== null;
    if (wasPinching && pointers.current.size < 2) pinch.current = null;
    const d = drag.current;
    if (d && d.id === e.pointerId) drag.current = null;
    if (pointers.current.size > 0) {
      if (wasPinching) settle();
      return; // wait until the last finger lifts
    }
    containerRef.current?.classList.remove('is-panning');
    if (gestureMoved.current) {
      gestureMoved.current = false;
      settle();
      // Swallow the click that follows a drag so panning never opens a node.
      const swallow = (ev: Event) => {
        ev.stopPropagation();
        window.removeEventListener('click', swallow, true);
      };
      window.addEventListener('click', swallow, true);
      window.setTimeout(() => window.removeEventListener('click', swallow, true), 0);
    }
  };

  /** Double-click (or double-tap) empty space to zoom in there; hold Shift to zoom out. */
  const onDoubleClick = (e: React.MouseEvent) => {
    if ((e.target as Element).closest('.node, .minimap, button')) return;
    const rect = containerRef.current!.getBoundingClientRect();
    const v = viewRef.current;
    const factor = e.shiftKey ? 0.5 : 2;
    const cx = e.clientX - rect.left;
    const cy = e.clientY - rect.top;
    const k = Math.min(MAX_K, Math.max(MIN_K, v.k * factor));
    animateTo({ k, x: cx - ((cx - v.x) / v.k) * k, y: cy - ((cy - v.y) / v.k) * k });
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.target !== containerRef.current) return; // node keys are handled on the node
    const step = 80;
    const v = viewRef.current;
    const keys: Record<string, () => void> = {
      ArrowLeft: () => animateTo({ ...v, x: v.x + step }),
      ArrowRight: () => animateTo({ ...v, x: v.x - step }),
      ArrowUp: () => animateTo({ ...v, y: v.y + step }),
      ArrowDown: () => animateTo({ ...v, y: v.y - step }),
      '+': () => zoomAt(1.25, containerRef.current!.clientWidth / 2, containerRef.current!.clientHeight / 2),
      '=': () => zoomAt(1.25, containerRef.current!.clientWidth / 2, containerRef.current!.clientHeight / 2),
      '-': () => zoomAt(0.8, containerRef.current!.clientWidth / 2, containerRef.current!.clientHeight / 2),
      '0': fit,
    };
    const fn = keys[e.key];
    if (fn) {
      e.preventDefault();
      fn();
    }
  };

  /* ---------------- render ---------------- */

  const related = useMemo(() => {
    if (!selectedId) return null;
    const sel = layout.nodeById.get(selectedId);
    if (!sel) return null;
    const ids = new Set<string>([selectedId, ...sel.topic.prerequisites]);
    for (const e of layout.edges) if (e.from === selectedId) ids.add(e.to);
    return ids;
  }, [selectedId, layout]);

  return (
    <div
      ref={containerRef}
      className={`skill-map zoom-${zoomBand}${related ? ' has-selection' : ''}${className ? ` ${className}` : ''}`}
      tabIndex={0}
      role="application"
      aria-label={`${name}. Drag to pan${trackpadScroll === 'zoom' ? '; scroll up or down to zoom, sideways to pan' : '; scroll with two fingers to pan'}; pinch or use the mouse wheel to zoom. Use arrow keys to pan, plus and minus to zoom, 0 to fit. Tab to move between ${nodeNoun}.`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onDoubleClick={onDoubleClick}
      onKeyDown={onKeyDown}
    >
      <div className="map-backdrop" aria-hidden="true">
        <div ref={backdropRef} className="map-stars" />
        <div className="map-plane" />
      </div>
      <svg ref={svgRef} className="map-svg" style={{ ['--map-margin' as string]: `${MAP_MARGIN}px` }}>
        <defs>
          {layout.regions.map(({ module: m }) => (
            <radialGradient key={m.id} id={`grad-${m.id}`} cx="35%" cy="30%" r="75%">
              <stop offset="0%" stopColor={`hsl(${m.hue} 85% 72%)`} />
              <stop offset="55%" stopColor={`hsl(${m.hue} 65% 46%)`} />
              <stop offset="100%" stopColor={`hsl(${m.hue} 60% 24%)`} />
            </radialGradient>
          ))}
          <radialGradient id="halo" r="50%">
            <stop offset="55%" stopColor="var(--halo-color)" stopOpacity="0.38" />
            <stop offset="100%" stopColor="var(--halo-color)" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g ref={worldRef}>
          {layout.regions.map((r) => (
            <g key={r.module.id} className="region" style={{ ['--hue' as string]: r.module.hue }}>
              <rect x={r.x} y={r.y} width={r.width} height={r.height} rx={28} className="region-bg" />
              <text x={r.x + 28} y={r.y + 44} className="region-title">{r.module.order}. {r.module.title}</text>
              <text x={r.x + r.width / 2} y={r.y + r.height / 2} className="region-title-far" textAnchor="middle" dominantBaseline="middle">{r.module.shortTitle}</text>
            </g>
          ))}
          <g className="edges">
            {layout.edges.map((e) => {
              const a = layout.nodeById.get(e.from)!;
              const b = layout.nodeById.get(e.to)!;
              const done = states.get(e.from) === 'mastered';
              const active = related ? related.has(e.from) && related.has(e.to) && (e.from === selectedId || e.to === selectedId) : false;
              return <path key={`${e.from}>${e.to}`} d={edgePath(a, b, e.crossModule)} className={`edge${e.crossModule ? ' cross' : ''}${done ? ' done' : ''}${active ? ' active' : ''}`} />;
            })}
          </g>
          <g className="nodes">
            {layout.nodes.map((n) => (
              <MapNode
                key={n.topic.id}
                node={n}
                state={states.get(n.topic.id)!}
                selected={n.topic.id === selectedId}
                dimmed={related ? !related.has(n.topic.id) : false}
                unlocked={justUnlocked.has(n.topic.id)}
                fraction={states.get(n.topic.id) === 'in-progress' ? fractionOf(n.topic.id) : 0}
                reviewDue={reviewDue?.(n.topic.id) ?? false}
                here={n.topic.id === hereId}
                onSelect={onSelect}
              />
            ))}
          </g>
        </g>
      </svg>
      {showMinimap && (
        <Minimap
          name={name}
          layout={layout}
          states={states}
          viewport={viewRef.current}
          tick={viewTick}
          containerRef={containerRef}
          onNavigate={(wx, wy) => {
            const el = containerRef.current!;
            animateTo({ ...viewRef.current, x: el.clientWidth / 2 - wx * viewRef.current.k, y: el.clientHeight / 2 - wy * viewRef.current.k });
          }}
        />
      )}
    </div>
  );
});

function bandFor(k: number): 'far' | 'mid' | 'near' {
  return k < 0.42 ? 'far' : k < 0.75 ? 'mid' : 'near';
}

function loadViewport(key: string): Viewport {
  try {
    const v = JSON.parse(sessionStorage.getItem(key) ?? 'null') as Viewport | null;
    if (v && [v.x, v.y, v.k].every(Number.isFinite)) return v;
  } catch {
    /* ignore */
  }
  return { x: 0, y: 0, k: 0.9 };
}

function saveViewport(key: string, v: Viewport) {
  try {
    sessionStorage.setItem(key, JSON.stringify(v));
  } catch {
    /* non-critical */
  }
}

const STATE_LABEL: Record<NodeState, string> = { locked: 'locked', available: 'available', 'in-progress': 'in progress', mastered: 'mastered' };

interface NodeProps {
  node: PositionedNode;
  state: NodeState;
  selected: boolean;
  dimmed: boolean;
  unlocked: boolean;
  fraction: number;
  reviewDue: boolean;
  here: boolean;
  onSelect(id: string): void;
}

const MapNode = memo(function MapNode({ node, state, selected, dimmed, unlocked, fraction, reviewDue, here, onSelect }: NodeProps) {
  const { topic, x, y, r } = node;
  const authored = Boolean(topic.lesson);
  const lines = wrapTitle(topic.title);
  const circumference = 2 * Math.PI * (r + 4);
  return (
    <g
      className={`node state-${state} tier-${topic.tier}${selected ? ' selected' : ''}${dimmed ? ' dimmed' : ''}${unlocked ? ' just-unlocked' : ''}${authored ? ' authored' : ' outline'}`}
      transform={`translate(${x},${y})`}
      data-topic={topic.id}
      role="button"
      tabIndex={0}
      aria-label={`${topic.title}, ${STATE_LABEL[state]}${authored ? '' : ', lesson not yet authored'}${reviewDue ? ', review due' : ''}${here ? ', you are here' : ''}`}
      aria-pressed={selected}
      onClick={() => onSelect(topic.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(topic.id);
        }
      }}
    >
      {(state !== 'locked' || selected) && <circle r={r + 16} className="halo" fill="url(#halo)" />}
      <circle r={r} className="body" fill={state === 'locked' ? undefined : `url(#grad-${topic.moduleId})`} />
      <circle r={r} className="ring" />
      {state === 'in-progress' && (
        <circle r={r + 4} className="progress-arc" strokeDasharray={`${circumference * Math.max(0.06, fraction)} ${circumference}`} transform="rotate(-90)" />
      )}
      {state === 'mastered' && <path className="glyph" d={`M${-r * 0.36},0 L${-r * 0.08},${r * 0.3} L${r * 0.4},${-r * 0.3}`} />}
      {state === 'locked' && (
        <g className="glyph lock" transform={`scale(${r / 22})`}>
          <rect x={-6} y={-2} width={12} height={9} rx={2} />
          <path d="M-4,-2 v-3 a4,4 0 0 1 8,0 v3" />
        </g>
      )}
      {state !== 'locked' && state !== 'mastered' && !authored && <circle r={3} className="glyph-dot" />}
      {reviewDue && <circle r={5} cx={r * 0.75} cy={-r * 0.75} className="review-dot" />}
      {here && <text className="here-sign" y={r + 20 + lines.length * 14} textAnchor="middle" aria-hidden="true">You are here</text>}
      <text className="label" y={r + 17} textAnchor="middle">
        {lines.map((l, i) => (
          <tspan key={i} x={0} dy={i === 0 ? 0 : 14}>{l}</tspan>
        ))}
      </text>
    </g>
  );
});
