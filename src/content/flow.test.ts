import { describe, expect, it } from 'vitest';
import { activityFlow, adjacentLessons, studyOrder } from './flow';
import { topics } from './registry';
import type { Topic } from './types';

describe('the learning path', () => {
  const order = studyOrder(topics);

  it('contains every topic once, each after all of its prerequisites', () => {
    expect(order.length).toBe(topics.length);
    expect(new Set(order).size).toBe(topics.length);
    const at = new Map(order.map((id, i) => [id, i]));
    for (const t of topics) for (const p of t.prerequisites) expect(at.get(p)! < at.get(t.id)!, `${p} before ${t.id}`).toBe(true);
  });

  it('keeps the curriculum order where prerequisites allow it', () => {
    const t = (id: string, prerequisites: string[] = []): Topic => ({ id, moduleId: 'fund', title: id, tier: 'core', summary: '', prerequisites });
    // c needs d, which is listed later: d moves up, everything else keeps its place.
    expect(studyOrder([t('a'), t('b'), t('c', ['d']), t('d'), t('e')])).toEqual(['a', 'b', 'd', 'c', 'e']);
  });

  it('links authored lessons only, in both directions', () => {
    const { previous, next } = adjacentLessons('fund.how-code-executes');
    expect(previous?.id).toBe('fund.what-is-programming');
    expect(next?.lesson).toBeDefined();
    expect(adjacentLessons(next!.id).previous?.id).toBe('fund.how-code-executes');
    expect(adjacentLessons('fund.what-is-programming').previous).toBeUndefined();
    expect(adjacentLessons('does.not-exist')).toEqual({}); // not on the path
  });

  it('next lesson never needs a topic that comes later on the path', () => {
    for (const t of topics.filter((x) => x.lesson)) {
      const { next } = adjacentLessons(t.id);
      if (!next) continue;
      for (const p of next.prerequisites) expect(adjacentLessons(p).next?.id === next.id || order.indexOf(p) < order.indexOf(next.id), `${next.id} needs ${p}`).toBe(true);
    }
  });

  it('lists practice before assessments, like the lesson page', () => {
    for (const t of topics.filter((x) => x.lesson)) {
      const flow = activityFlow(t.lesson!);
      expect(flow.length).toBe(t.lesson!.activities.length);
      const firstQuiz = flow.findIndex((a) => a.kind === 'quiz');
      if (firstQuiz >= 0) expect(flow.slice(firstQuiz).every((a) => a.kind === 'quiz'), t.id).toBe(true);
    }
  });
});
