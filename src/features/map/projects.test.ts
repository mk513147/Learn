import { describe, expect, it } from 'vitest';
import { href, mapRoute, parseRoute } from '../../app/router';
import { getTopic, topics } from '../../content/registry';
import { createProgress } from '../../engine/progress/engine';
import type { UserProgress } from '../../engine/progress/types';
import { buildProjectMap, nextProjectNode, projectNodeState, stepsDone } from './projects';

const projects = topics.filter((t) => t.moduleId === 'proj');
const map = buildProjectMap(projects, 75);
const now = new Date('2027-01-01T10:00:00Z');
const quiz = getTopic('proj.quiz-game')!;
const node = (id: string) => map.nodeById.get(id)!;

/** Progress with these topics mastered and these activities passed. */
function progress(mastered: string[], passed: string[] = [], started: string[] = []): UserProgress {
  const p = createProgress(now);
  const at = now.toISOString();
  for (const id of started) p.topics[id] = { startedAt: at };
  for (const id of mastered) p.topics[id] = { startedAt: at, masteredAt: at };
  for (const id of passed) p.activities[id] = { attempts: 1, passed: true, bestScore: 1, hintsUsed: 0, solutionViewedBeforePass: false, xpAwarded: 0 };
  return p;
}

describe('projects map', () => {
  it('shows every project with all of its activities, and nothing else', () => {
    const expected = projects.flatMap((p) => [p.id, ...(p.lesson?.activities ?? []).map((a) => `${p.id}/${a.id}`)]);
    expect(map.nodes.map((n) => n.id).sort()).toEqual(expected.sort());
    expect(map.layout.nodes).toHaveLength(expected.length);
    expect(map.layout.regions.map((r) => r.module.id)).toEqual(projects.map((p) => p.id));
  });

  it('puts the steps of a project in one row, from left to right, and projects below each other', () => {
    for (const p of projects) {
      const row = map.nodes.filter((n) => n.project === p).map((n) => map.layout.nodeById.get(n.id)!);
      expect(new Set(row.map((n) => n.y)).size, p.id).toBe(1);
      row.slice(1).forEach((n, i) => expect(n.x).toBeGreaterThan(row[i]!.x));
    }
    const tops = map.layout.regions.map((r) => r.y);
    expect(tops).toEqual([...tops].sort((a, b) => a - b));
  });

  it('connects each step to the one before, and each project to the projects it needs', () => {
    const into = (id: string) => map.layout.edges.filter((e) => e.to === id).map((e) => e.from);
    expect(into('proj.quiz-game')).toEqual([]);
    expect(into('proj.portfolio')).toEqual(['proj.quiz-game']);
    expect(into('proj.quiz-game/plan')).toEqual(['proj.quiz-game']);
    for (const n of map.nodes.filter((x) => x.step)) expect(into(n.id), n.id).toHaveLength(1);
  });

  it('locks every step of a locked project, unless preview mode opens it', () => {
    const p = progress([]);
    for (const n of map.nodes) {
      expect(projectNodeState(p, n), n.id).toBe('locked');
      expect(projectNodeState(p, n, true), n.id).toBe('available');
    }
    expect(nextProjectNode(p, map)).toBeUndefined();
  });

  it('points to the introduction first, then to the first step that is not passed', () => {
    const ready = quiz.prerequisites;
    expect(nextProjectNode(progress(ready), map)?.id).toBe('proj.quiz-game');
    expect(nextProjectNode(progress(ready, [], [quiz.id]), map)?.id).toBe('proj.quiz-game/plan');
    const some = progress(ready, ['proj.quiz-game/plan'], [quiz.id]);
    expect(nextProjectNode(some, map)?.id).toBe('proj.quiz-game/questions');
    expect(projectNodeState(some, node('proj.quiz-game/plan'))).toBe('mastered');
    expect(projectNodeState(some, node('proj.quiz-game/questions'))).toBe('available');
    expect(stepsDone(some, map, quiz)).toEqual({ done: 1, total: quiz.lesson!.activities.length });
  });

  it('moves on to the next project when one is finished', () => {
    const portfolio = getTopic('proj.portfolio')!;
    expect(nextProjectNode(progress([quiz.id, ...portfolio.prerequisites]), map)?.id).toBe('proj.portfolio');
  });
});

describe('projects routes', () => {
  it('go to an address and back', () => {
    for (const r of [{ name: 'projects' as const }, { name: 'projects' as const, topicId: 'proj.quiz-game' }, { name: 'projects' as const, topicId: 'proj.quiz-game', activityId: 'plan' }]) {
      expect(parseRoute(href(r))).toMatchObject(r);
    }
    expect(parseRoute('#/projects/a/b/c').name).toBe('not-found');
  });

  it('send projects to their own map and lessons to the knowledge map', () => {
    expect(mapRoute('proj.weather')).toMatchObject({ name: 'projects', topicId: 'proj.weather' });
    expect(mapRoute('fund.loops')).toEqual({ name: 'map', topicId: 'fund.loops' });
    expect(mapRoute()).toEqual({ name: 'map', topicId: undefined });
  });
});
