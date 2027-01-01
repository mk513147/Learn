import { activityFlow } from '../../content/flow';
import type { Activity, CourseModule, Topic } from '../../content/types';
import { activityKey, nodeState } from '../../engine/progress/engine';
import type { NodeState, UserProgress } from '../../engine/progress/types';
import { computeLayout, type MapItem, type MapLayout } from './layout';

/**
 * The projects map: one region per guided project. The big node is the project
 * itself (its introduction); the small ones are its steps, in order. Everything
 * comes from the lessons, so a new project appears here by itself.
 */

/** One node of the projects map. Without `step` it is the project itself. */
export interface ProjectNode {
  id: string;
  project: Topic;
  step?: Activity;
  /** 1 for the first activity of the project, and so on. */
  position: number;
}

export interface ProjectMap {
  nodes: ProjectNode[];
  nodeById: Map<string, ProjectNode>;
  layout: MapLayout;
}

/** "Step 2: Right or Wrong?" is too long under a node: "2. Right or Wrong?" */
const shortStepTitle = (title: string) => title.replace(/^Step (\d+): /, '$1. ');
/** "Project 1: Quiz Game" → "Quiz Game" */
export const projectName = (project: Topic) => project.title.replace(/^Project \d+: /, '');

export function buildProjectMap(projects: readonly Topic[], hue: number): ProjectMap {
  const ids = new Set(projects.map((p) => p.id));
  const nodes: ProjectNode[] = [];
  const items: MapItem[] = [];
  const regions: CourseModule[] = projects.map((p, i) => ({
    id: p.id,
    order: i + 1,
    title: projectName(p),
    shortTitle: projectName(p),
    description: p.summary,
    hue: (hue + i * 67) % 360,
  }));
  for (const project of projects) {
    nodes.push({ id: project.id, project, position: 0 });
    items.push({
      id: project.id,
      moduleId: project.id,
      title: project.lesson ? 'Start here' : projectName(project),
      tier: 'capstone',
      // Only other projects: the lessons it needs are on the knowledge map, and listed in the panel.
      prerequisites: project.prerequisites.filter((p) => ids.has(p)),
      lesson: project.lesson,
    });
    let before = project.id;
    (project.lesson ? activityFlow(project.lesson) : []).forEach((step, i) => {
      const id = activityKey(project.id, step.id);
      nodes.push({ id, project, step, position: i + 1 });
      items.push({ id, moduleId: project.id, title: shortStepTitle(step.title), tier: 'core', prerequisites: [before], lesson: project.lesson });
      before = id;
    });
  }
  return { nodes, nodeById: new Map(nodes.map((n) => [n.id, n])), layout: computeLayout(regions, items, 1) };
}

/** A step is as open as its project: inside an open project, learners may look at any step. */
export function projectNodeState(p: UserProgress, node: ProjectNode, unlockAll = false): NodeState {
  const project = nodeState(p, node.project, unlockAll);
  if (!node.step) return project;
  const record = p.activities[node.id];
  if (record?.passed) return 'mastered';
  if (project === 'locked') return 'locked';
  return record?.attempts ? 'in-progress' : 'available';
}

/**
 * Where to go on: the first open project that is not finished, and in it the
 * first step that is not passed (or its introduction, if it was never opened).
 */
export function nextProjectNode(p: UserProgress, map: ProjectMap, unlockAll = false): ProjectNode | undefined {
  const start = map.nodes.find((n) => !n.step && n.project.lesson && ['available', 'in-progress'].includes(nodeState(p, n.project, unlockAll)));
  if (!start) return undefined;
  if (nodeState(p, start.project, unlockAll) === 'available') return start;
  return nextStep(p, map, start.project) ?? start;
}

/** The first step of a project that is not passed yet. */
export function nextStep(p: UserProgress, map: ProjectMap, project: Topic): ProjectNode | undefined {
  return map.nodes.find((n) => n.project === project && n.step && !p.activities[n.id]?.passed);
}

/** How many steps of a project are passed. */
export function stepsDone(p: UserProgress, map: ProjectMap, project: Topic): { done: number; total: number } {
  const steps = map.nodes.filter((n) => n.project === project && n.step);
  return { done: steps.filter((n) => p.activities[n.id]?.passed).length, total: steps.length };
}
