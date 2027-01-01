import { memo, useMemo, type RefObject } from 'react';
import type { NodeState } from '../../engine/progress/types';
import type { MapLayout } from './layout';
import type { Viewport } from './SkillMap';

const W = 200;

interface Props {
  /** What the map is called, for screen readers. */
  name: string;
  layout: MapLayout;
  states: Map<string, NodeState>;
  viewport: Viewport;
  /** Changes whenever the viewport settles, so the frame re-renders. */
  tick: number;
  containerRef: RefObject<HTMLDivElement | null>;
  onNavigate(worldX: number, worldY: number): void;
}

/** Overview of the whole map with the visible area outlined. Click or drag to navigate. */
export function Minimap({ name, layout, states, viewport, containerRef, onNavigate }: Props) {
  const b = layout.bounds;
  const scale = W / (b.maxX - b.minX);
  const H = (b.maxY - b.minY) * scale;
  const el = containerRef.current;
  const vw = el ? el.clientWidth / viewport.k : 0;
  const vh = el ? el.clientHeight / viewport.k : 0;
  const vx = -viewport.x / viewport.k;
  const vy = -viewport.y / viewport.k;

  const toWorld = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    onNavigate(b.minX + (e.clientX - rect.left) / scale, b.minY + (e.clientY - rect.top) / scale);
  };

  return (
    <div className="minimap" onPointerDown={(e) => e.stopPropagation()}>
      <svg
        width={W}
        height={H}
        role="img"
        aria-label={`${name}, small overview. Click to jump to an area.`}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          toWorld(e);
        }}
        onPointerMove={(e) => {
          if (e.buttons === 1) toWorld(e);
        }}
      >
        <g transform={`scale(${scale}) translate(${-b.minX},${-b.minY})`}>
          <MinimapContent layout={layout} states={states} />
          <rect x={vx} y={vy} width={vw} height={vh} className="minimap-view" vectorEffect="non-scaling-stroke" />
        </g>
      </svg>
    </div>
  );
}

const MinimapContent = memo(function MinimapContent({ layout, states }: { layout: MapLayout; states: Map<string, NodeState> }) {
  return useMemo(
    () => (
      <>
        {layout.regions.map((r) => (
          <rect key={r.module.id} x={r.x} y={r.y} width={r.width} height={r.height} rx={30} className="minimap-region" style={{ ['--hue' as string]: r.module.hue }} />
        ))}
        {layout.nodes.map((n) => (
          <circle key={n.topic.id} cx={n.x} cy={n.y} r={18} className={`minimap-node state-${states.get(n.topic.id)}`} />
        ))}
      </>
    ),
    [layout, states],
  );
});
