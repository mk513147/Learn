import type { Activity, CourseModule, Topic } from './types';

/**
 * Structural validation of curriculum content. Run in unit tests (so broken
 * content fails CI) and at startup (so a broken content build degrades
 * gracefully instead of crashing the map).
 */
export function validateCurriculum(modules: CourseModule[], topics: Topic[]): string[] {
  const errors: string[] = [];
  const moduleIds = new Set(modules.map((m) => m.id));
  const ids = new Set<string>();

  for (const t of topics) {
    if (ids.has(t.id)) errors.push(`Duplicate topic id: ${t.id}`);
    ids.add(t.id);
    if (!moduleIds.has(t.moduleId)) errors.push(`${t.id}: unknown module ${t.moduleId}`);
  }

  for (const t of topics) {
    for (const p of t.prerequisites) {
      if (!ids.has(p)) errors.push(`${t.id}: unknown prerequisite ${p}`);
      if (p === t.id) errors.push(`${t.id}: depends on itself`);
    }
    for (const r of t.related ?? []) if (!ids.has(r)) errors.push(`${t.id}: unknown related topic ${r}`);

    const lesson = t.lesson;
    if (!lesson) continue;
    const activityIds = new Set<string>();
    for (const a of lesson.activities) {
      if (activityIds.has(a.id)) errors.push(`${t.id}: duplicate activity id ${a.id}`);
      activityIds.add(a.id);
      errors.push(...validateActivity(t.id, a), ...validateContinues(t.id, a, lesson.activities));
    }
    if (lesson.masteryRequires.length === 0) errors.push(`${t.id}: masteryRequires is empty`);
    for (const req of lesson.masteryRequires) {
      if (!activityIds.has(req)) errors.push(`${t.id}: masteryRequires unknown activity ${req}`);
    }
    if (lesson.objectives.length === 0) errors.push(`${t.id}: lesson has no learning objectives`);
  }

  errors.push(...findCycles(topics));
  return errors;
}

/** A step of a guided project goes on exactly where an earlier step ended. */
function validateContinues(topicId: string, a: Activity, all: Activity[]): string[] {
  if (a.kind !== 'page' || !a.continues) return [];
  const at = `${topicId}/${a.id}`;
  const before = all.slice(0, all.indexOf(a)).find((x) => x.id === a.continues);
  if (before?.kind !== 'page') return [`${at}: continues must name an earlier page lab of the lesson`];
  return (['html', 'css', 'js'] as const)
    .filter((f) => !(f !== 'js' && a.locked?.includes(f)) && !(a.starter[f] ?? '').startsWith(before.solution[f] ?? ''))
    .map((f) => `${at}: the starter's ${f} must begin with the solution of ${before.id}`);
}

function validateActivity(topicId: string, a: NonNullable<Topic['lesson']>['activities'][number]): string[] {
  const errs: string[] = [];
  const at = `${topicId}/${a.id}`;
  switch (a.kind) {
    case 'quiz': {
      if (a.questions.length === 0) errs.push(`${at}: quiz has no questions`);
      const qIds = new Set<string>();
      for (const q of a.questions) {
        if (qIds.has(q.id)) errs.push(`${at}: duplicate question ${q.id}`);
        qIds.add(q.id);
        if (q.type === 'choice') {
          const optIds = new Set(q.options.map((o) => o.id));
          if (q.correct.length === 0) errs.push(`${at}/${q.id}: no correct option`);
          for (const c of q.correct) if (!optIds.has(c)) errs.push(`${at}/${q.id}: correct option ${c} missing`);
        } else if (q.accept.length === 0) {
          errs.push(`${at}/${q.id}: fill question accepts nothing`);
        }
      }
      break;
    }
    case 'order': {
      const itemIds = new Set(a.items.map((i) => i.id));
      if (a.items.length < 3) errs.push(`${at}: order activity needs at least 3 items`);
      for (const r of a.orderingRules) {
        if (!itemIds.has(r.before) || !itemIds.has(r.after)) errs.push(`${at}: ordering rule references unknown item`);
      }
      break;
    }
    case 'match': {
      const targetIds = new Set(a.targets.map((t) => t.id));
      for (const c of a.cards) if (!targetIds.has(c.targetId)) errs.push(`${at}: card ${c.id} targets unknown ${c.targetId}`);
      break;
    }
    case 'code':
    case 'debug':
      if (a.tests.length === 0) errs.push(`${at}: no tests`);
      break;
    case 'page': {
      if (a.tests.length === 0) errs.push(`${at}: no tests`);
      const ids = new Set(a.tests.map((t) => t.id));
      if (ids.size !== a.tests.length) errs.push(`${at}: duplicate test ids`);
      for (const f of a.locked ?? []) if (a.starter[f] === undefined || a.starter[f] !== a.solution[f]) errs.push(`${at}: the locked file ${f} must be the same in starter and solution`);
      if (a.pageScript && a.starter.js === undefined) errs.push(`${at}: pageScript needs a script of the learner`);
      for (const f of ['css', 'js'] as const) {
        if ((a.starter[f] === undefined) !== (a.solution[f] === undefined)) errs.push(`${at}: starter and solution must have the same files (${f})`);
      }
      break;
    }
    case 'java': {
      if (a.tests.length === 0) errs.push(`${at}: no tests`);
      if (new Set(a.tests.map((t) => t.id)).size !== a.tests.length) errs.push(`${at}: duplicate test ids`);
      const names = (files: { name: string }[]) => files.map((f) => f.name);
      if (names(a.starter).join() !== names(a.solution).join()) errs.push(`${at}: starter and solution must have the same files`);
      const all = names([...a.starter, ...(a.support ?? [])]);
      if (all.length === 0 || new Set(all).size !== all.length) errs.push(`${at}: file names must be present and unique`);
      // The same rule as valid_name in src-tauri/src/java.rs.
      const word = '[A-Za-z][A-Za-z0-9_]*';
      const ok = new RegExp(`^(${word}(/${word})*\\.java|(?!input\\.)${word}\\.(txt|csv))$`);
      for (const n of all) if (!ok.test(n)) errs.push(`${at}: the desktop app does not accept the file name ${n}`);
      break;
    }
    case 'java-setup':
      break;
    case 'project': {
      if (!/^[a-z][a-z0-9-]{0,39}$/.test(a.folder)) errs.push(`${at}: the desktop app does not accept the folder name ${a.folder}`);
      if (a.steps.length === 0) errs.push(`${at}: no steps`);
      if (a.bug && !a.ownTests) errs.push(`${at}: a bug needs ownTests`);
      if (a.tests.length === 0 && !a.ownTests) errs.push(`${at}: no tests`);
      if (new Set(a.tests.map((t) => t.id)).size !== a.tests.length) errs.push(`${at}: duplicate test ids`);
      const inChecks = a.checks.filter((f) => f.name.endsWith('Check.java')).map((f) => f.source).join('\n');
      for (const t of a.tests) if (!new RegExp(`\\bvoid ${t.id}\\(`).test(inChecks)) errs.push(`${at}: no check method is called ${t.id}`);
      // The same rule as valid_name in src-tauri/src/project.rs.
      const word = '[A-Za-z][A-Za-z0-9_]*';
      const plain = '[A-Za-z][A-Za-z0-9_-]*';
      const ok = new RegExp(`^(pom\\.xml|README\\.md|compose\\.yaml|Dockerfile|src/(main|test)/java/${word}(/${word})*\\.java|src/(main|test)/resources/${plain}(/${plain})*\\.(properties|sql|json|txt|html))$`);
      for (const files of [a.starter ?? [], a.checks, a.solution, a.bug?.files ?? []]) {
        if (new Set(files.map((f) => f.name)).size !== files.length) errs.push(`${at}: file names must be unique`);
        for (const f of files) if (!ok.test(f.name)) errs.push(`${at}: the desktop app does not accept the file name ${f.name}`);
      }
      if (![...(a.starter ?? []), ...a.solution].some((f) => f.name === 'pom.xml')) errs.push(`${at}: no pom.xml`);
      break;
    }
    case 'terminal': {
      if (!((a.startDirectory.endsWith('/') ? a.startDirectory : `${a.startDirectory}/`) in a.filesystem)) {
        errs.push(`${at}: start directory not in filesystem`);
      }
      if (a.objectives.length === 0) errs.push(`${at}: no objectives`);
      break;
    }
  }
  return errs;
}

/** Detects prerequisite cycles (which would make topics impossible to unlock). */
function findCycles(topics: Topic[]): string[] {
  const byId = new Map(topics.map((t) => [t.id, t]));
  const state = new Map<string, 'visiting' | 'done'>();
  const errors: string[] = [];

  const visit = (id: string, path: string[]): void => {
    const s = state.get(id);
    if (s === 'done') return;
    if (s === 'visiting') {
      errors.push(`Prerequisite cycle: ${[...path, id].join(' → ')}`);
      return;
    }
    state.set(id, 'visiting');
    for (const p of byId.get(id)?.prerequisites ?? []) visit(p, [...path, id]);
    state.set(id, 'done');
  };
  for (const t of topics) visit(t.id, []);
  return errors;
}
