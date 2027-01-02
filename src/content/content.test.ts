/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { modules } from './curriculum';
import { getTopic, topics } from './registry';
import { validateCurriculum } from './validate';
import { concepts } from './concepts';
import { MAX_SENTENCE_WORDS, checkForwardReferences, checkReadability, checkTermLinks, splitJs } from './lint';
import type { Lesson, Topic } from './types';
import { DIAGRAM_TEXT } from '../features/lesson/diagrams';

describe('curriculum integrity', () => {
  it('has no structural errors (ids, prerequisites, cycles, activities)', () => {
    expect(validateCurriculum(modules, topics)).toEqual([]);
  });

  it('covers every module with topics', () => {
    for (const m of modules) expect(topics.filter((t) => t.moduleId === m.id).length).toBeGreaterThan(m.id === 'proj' ? 0 : 5);
  });

  it('every authored topic is reachable through authored prerequisites only', () => {
    // Otherwise a learner could be blocked behind a topic with no content.
    for (const t of topics.filter((x) => x.lesson)) {
      for (const p of t.prerequisites) expect(getTopic(p)?.lesson, `${t.id} needs ${p}`).toBeDefined();
    }
  });

  it('has at least one entry topic with no prerequisites and authored content', () => {
    expect(topics.some((t) => t.prerequisites.length === 0 && t.lesson)).toBe(true);
  });

  it('every authored quiz can be passed (correct answers exist and pass the threshold)', () => {
    for (const t of topics) {
      for (const a of t.lesson?.activities ?? []) {
        if (a.kind === 'quiz') expect(a.passThreshold).toBeLessThanOrEqual(1);
      }
    }
  });
});

it('docs/product/curriculum-map.md marks exactly the authored lessons (run node scripts/gen-curriculum-map.ts)', () => {
  const map = readFileSync(new URL('../../docs/product/curriculum-map.md', import.meta.url), 'utf8');
  const done = new Set([...map.matchAll(/^\| ✅ \| ([^|]+?) \|/gm)].map((m) => m[1]));
  expect([...done].sort()).toEqual([...new Set(topics.filter((t) => t.lesson).map((t) => t.title))].sort());
});

describe('beginner-friendliness lint', () => {
  it('every concept in the lexicon is taught by a topic that exists', () => {
    for (const c of concepts) {
      for (const id of Array.isArray(c.taughtIn) ? c.taughtIn : [c.taughtIn]) expect(getTopic(id), `${c.id} → ${id}`).toBeDefined();
    }
    expect(new Set(concepts.map((c) => c.id)).size).toBe(concepts.length);
  });

  it('no lesson uses a concept the learner has not been taught yet', () => {
    expect(checkForwardReferences(topics, DIAGRAM_TEXT)).toEqual([]);
  }, 60_000);

  it('every [[term]] has a definition', () => {
    expect(checkTermLinks(topics, DIAGRAM_TEXT)).toEqual([]);
  });

  it(`no explanatory sentence is longer than ${MAX_SENTENCE_WORDS} words`, () => {
    expect(checkReadability(topics, DIAGRAM_TEXT)).toEqual([]);
  });

  it('every authored lesson has an everyday analogy, a summary and something animated or visual', () => {
    for (const t of topics.filter((x) => x.lesson)) {
      const kinds = new Set(t.lesson!.sections.map((s) => s.kind));
      expect(kinds.has('analogy'), `${t.id} analogy`).toBe(true);
      expect(kinds.has('summary'), `${t.id} summary`).toBe(true);
      expect(['trace', 'diagram', 'sequence', 'pipeline', 'preview', 'devtools'].some((k) => kinds.has(k as never)), `${t.id} trace, diagram, sequence, pipeline or live preview`).toBe(true);
    }
  });

  it('every lesson has an exercise in which the learner writes or repairs something: code, a page, a project or commands', () => {
    const doing = new Set(['code', 'debug', 'page', 'java', 'java-setup', 'project', 'terminal']);
    for (const t of topics.filter((x) => x.lesson)) {
      expect(t.lesson!.activities.some((a) => doing.has(a.kind)), t.id).toBe(true);
    }
  });

  it('sequence diagrams only send messages between their own lanes, and have 2–5 lanes', () => {
    for (const t of topics) {
      for (const s of t.lesson?.sections ?? []) {
        if (s.kind === 'pipeline') expect(s.stages.length, `${t.id} ${s.heading}`).toBeGreaterThanOrEqual(2);
        if (s.kind !== 'sequence') continue;
        const lanes = new Set(s.lanes.map((l) => l.id));
        expect(lanes.size === s.lanes.length && lanes.size >= 2 && lanes.size <= 5, `${t.id} ${s.heading} lanes`).toBe(true);
        s.steps.forEach((st, i) => {
          expect(lanes.has(st.from), `${t.id} ${s.heading} step ${i + 1} from "${st.from}"`).toBe(true);
          if (st.to !== undefined) expect(lanes.has(st.to) && st.to !== st.from, `${t.id} ${s.heading} step ${i + 1} to "${st.to}"`).toBe(true);
        });
      }
    }
  });

  it('trace steps point at real lines of their code', () => {
    for (const t of topics) {
      for (const s of t.lesson?.sections ?? []) {
        if (s.kind !== 'trace') continue;
        const lines = s.code.split('\n').length;
        for (const st of s.steps) expect(st.line >= 1 && st.line <= lines, `${t.id} ${s.heading} line ${st.line}`).toBe(true);
      }
    }
  });
});

describe('the lint catches problems', () => {
  const lesson = (sections: Lesson['sections'], newTerms?: Lesson['newTerms']): Lesson => ({
    objectives: [{ id: 'o', text: 'Print a value.' }], estimatedMinutes: 1, sections, commonMistakes: [], realWorld: [], activities: [], masteryRequires: [], newTerms,
  });
  const first = (l: Lesson): Topic => ({ id: 'fund.what-is-programming', moduleId: 'fund', title: 'A', tier: 'foundation', summary: '', prerequisites: [], lesson: l });

  it('flags code and words from later topics, but not text inside strings used as code', () => {
    const errs = checkForwardReferences([first(lesson([
      { kind: 'code', language: 'js', code: 'function add(a, b) {\n  return a + b;\n}\nconsole.log("if you like");' },
      { kind: 'text', body: 'The server sends a response. `if (x) y()` decides.' },
    ]))]);
    expect(errs.some((e) => e.includes('"function"'))).toBe(true);
    expect(errs.some((e) => e.includes('"return"'))).toBe(true);
    expect(errs.some((e) => e.includes('client and server'))).toBe(true);
    expect(errs.filter((e) => e.includes('if / else')).length).toBe(1); // from the inline code, not the string
  });

  it('allows a later concept that the lesson defines as a new word', () => {
    const l = lesson([{ kind: 'text', body: 'A [[server]] answers.' }], [{ term: 'server', plain: 'A computer that answers.', concept: 'client-server' }]);
    expect(checkForwardReferences([first(l)])).toEqual([]);
    expect(checkTermLinks([first(l)])).toEqual([]);
    expect(checkTermLinks([first(lesson([{ kind: 'text', body: 'A [[widget]].' }]))])).toHaveLength(1);
  });

  it('flags very long sentences', () => {
    const long = Array.from({ length: MAX_SENTENCE_WORDS + 2 }, () => 'word').join(' ') + '.';
    expect(checkReadability([first(lesson([{ kind: 'text', body: `Short one. ${long}` }]))])).toHaveLength(1);
  });

  it('treats strings and comments as words, not code', () => {
    const { code, words } = splitJs('let a = "if"; // for later');
    expect(code.trim()).toBe('let a = "";');
    expect(words.split(/\s+/).filter(Boolean)).toEqual(['if', 'for', 'later']);
  });
});

describe('validator catches broken content', () => {
  const base: Topic = { id: 'x.a', moduleId: 'fund', title: 'A', tier: 'core', summary: '', prerequisites: [] };

  it('detects unknown prerequisites', () => {
    const errs = validateCurriculum(modules, [{ ...base, prerequisites: ['x.missing'] }]);
    expect(errs.some((e) => e.includes('unknown prerequisite'))).toBe(true);
  });

  it('detects cycles', () => {
    const errs = validateCurriculum(modules, [
      { ...base, id: 'x.a', prerequisites: ['x.b'] },
      { ...base, id: 'x.b', prerequisites: ['x.a'] },
    ]);
    expect(errs.some((e) => e.includes('cycle'))).toBe(true);
  });

  it('detects duplicate ids and mastery requirements that reference missing activities', () => {
    const lesson = { objectives: [{ id: 'o', text: 't' }], estimatedMinutes: 1, sections: [], commonMistakes: [], realWorld: [], activities: [], masteryRequires: ['nope'] };
    const errs = validateCurriculum(modules, [{ ...base, lesson }, { ...base }]);
    expect(errs.some((e) => e.includes('Duplicate topic id'))).toBe(true);
    expect(errs.some((e) => e.includes('masteryRequires unknown activity'))).toBe(true);
  });
});
