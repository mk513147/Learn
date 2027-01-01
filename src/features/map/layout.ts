import type { CourseModule, Lesson, Tier } from '../../content/types';

/**
 * Deterministic layout for the knowledge map and the projects map.
 *
 * Each module (or project) is a "constellation" region. Inside a region, a topic's column
 * is its depth — the length of the longest prerequisite chain within the same
 * module — so prerequisites always sit to the left of what they unlock.
 * Regions are arranged on a grid (four columns wide unless told otherwise), in module order.
 */

/** What a map draws as one node. Every Topic is one; the projects map makes its own (see projects.ts). */
export interface MapItem {
  id: string;
  /** The region this node belongs to. */
  moduleId: string;
  title: string;
  tier: Tier;
  prerequisites: string[];
  /** Missing when the lesson has not been written yet: the node is drawn as an outline. */
  lesson?: Lesson;
}

export interface PositionedNode {
  topic: MapItem;
  x: number;
  y: number;
  r: number;
}
export interface Region {
  module: CourseModule;
  x: number;
  y: number;
  width: number;
  height: number;
}
export interface Edge {
  from: string;
  to: string;
  crossModule: boolean;
}
export interface MapLayout {
  nodes: PositionedNode[];
  nodeById: Map<string, PositionedNode>;
  regions: Region[];
  edges: Edge[];
  bounds: { minX: number; minY: number; maxX: number; maxY: number };
}

export const TIER_RADIUS: Record<Tier, number> = { foundation: 24, core: 20, advanced: 18, capstone: 28 };

const COL_GAP = 150;
const ROW_GAP = 74;
const REGION_PAD_X = 70;
const REGION_PAD_TOP = 96;
const REGION_PAD_BOTTOM = 56;
const REGION_GAP = 120;

export function computeLayout(modules: CourseModule[], topics: readonly MapItem[], gridCols = 4): MapLayout {
  const byModule = new Map<string, MapItem[]>();
  for (const t of topics) byModule.set(t.moduleId, [...(byModule.get(t.moduleId) ?? []), t]);

  // 1. Per-module local layout (relative coordinates).
  const local = new Map<string, { nodes: { topic: MapItem; col: number; row: number }[]; cols: number; rows: number }>();
  for (const m of modules) {
    const list = byModule.get(m.id) ?? [];
    const ids = new Set(list.map((t) => t.id));
    const depth = new Map<string, number>();
    const byId = new Map(list.map((t) => [t.id, t]));
    const depthOf = (t: MapItem, guard = 0): number => {
      const known = depth.get(t.id);
      if (known !== undefined) return known;
      if (guard > 100) return 0; // cycles are rejected by content validation; never loop forever
      const d = Math.max(-1, ...t.prerequisites.filter((p) => ids.has(p)).map((p) => depthOf(byId.get(p)!, guard + 1))) + 1;
      depth.set(t.id, d);
      return d;
    };
    const columns: MapItem[][] = [];
    for (const t of list) (columns[depthOf(t)] ??= []).push(t);
    const nodes: { topic: MapItem; col: number; row: number }[] = [];
    let rows = 0;
    columns.forEach((col, ci) => {
      rows = Math.max(rows, col.length);
      col.forEach((topic, ri) => nodes.push({ topic, col: ci, row: ri - (col.length - 1) / 2 }));
    });
    local.set(m.id, { nodes, cols: columns.length, rows });
  }

  // 2. Region sizes and grid placement.
  const sorted = [...modules].sort((a, b) => a.order - b.order);
  const sizeOf = (id: string) => {
    const l = local.get(id)!;
    return { width: Math.max(1, l.cols - 1) * COL_GAP + REGION_PAD_X * 2, height: Math.max(1, l.rows - 1) * ROW_GAP + REGION_PAD_TOP + REGION_PAD_BOTTOM };
  };
  const gridRows = Math.ceil(sorted.length / gridCols);
  const colWidths = Array.from({ length: gridCols }, (_, c) => Math.max(0, ...sorted.filter((_, i) => i % gridCols === c).map((m) => sizeOf(m.id).width)));
  const rowHeights = Array.from({ length: gridRows }, (_, r) => Math.max(0, ...sorted.slice(r * gridCols, r * gridCols + gridCols).map((m) => sizeOf(m.id).height)));

  const regions: Region[] = [];
  const nodes: PositionedNode[] = [];
  sorted.forEach((m, i) => {
    const c = i % gridCols;
    const r = Math.floor(i / gridCols);
    const cellX = colWidths.slice(0, c).reduce((s, w) => s + w + REGION_GAP, 0);
    const cellY = rowHeights.slice(0, r).reduce((s, h) => s + h + REGION_GAP, 0);
    const size = sizeOf(m.id);
    const x = cellX + (colWidths[c]! - size.width) / 2;
    const y = cellY + (rowHeights[r]! - size.height) / 2;
    regions.push({ module: m, x, y, ...size });
    const l = local.get(m.id)!;
    const midY = y + REGION_PAD_TOP + ((l.rows - 1) * ROW_GAP) / 2;
    for (const n of l.nodes) {
      nodes.push({ topic: n.topic, x: x + REGION_PAD_X + n.col * COL_GAP, y: midY + n.row * ROW_GAP, r: TIER_RADIUS[n.topic.tier] });
    }
  });

  const edges: Edge[] = [];
  const nodeById = new Map(nodes.map((n) => [n.topic.id, n]));
  for (const n of nodes) {
    for (const p of n.topic.prerequisites) {
      const from = nodeById.get(p);
      if (from) edges.push({ from: p, to: n.topic.id, crossModule: from.topic.moduleId !== n.topic.moduleId });
    }
  }

  const bounds = {
    minX: Math.min(...regions.map((r) => r.x)),
    minY: Math.min(...regions.map((r) => r.y)),
    maxX: Math.max(...regions.map((r) => r.x + r.width)),
    maxY: Math.max(...regions.map((r) => r.y + r.height)),
  };
  return { nodes, nodeById, regions, edges, bounds };
}

/** Smooth path between two nodes. Intra-module edges flow left→right; cross-module edges arc. */
export function edgePath(a: PositionedNode, b: PositionedNode, cross: boolean): string {
  if (!cross) {
    const x1 = a.x + a.r;
    const x2 = b.x - b.r;
    const mx = (x1 + x2) / 2;
    return `M${x1},${a.y} C${mx},${a.y} ${mx},${b.y} ${x2},${b.y}`;
  }
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const bend = Math.min(160, len * 0.18);
  const cx = (a.x + b.x) / 2 - (dy / len) * bend;
  const cy = (a.y + b.y) / 2 + (dx / len) * bend;
  return `M${a.x},${a.y} Q${cx},${cy} ${b.x},${b.y}`;
}
