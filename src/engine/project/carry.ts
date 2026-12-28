import type { PageActivity, PageFiles } from '../../content/types';

/** The files as the sandbox runs them: the ready-made script comes after the learner's, so line numbers in errors stay right. */
export function pageToRun(activity: PageActivity, files: PageFiles): PageFiles {
  return activity.pageScript ? { ...files, js: `${files.js ?? ''}\n${activity.pageScript}` } : files;
}

/**
 * What a step of a guided project starts with: the learner's own code from the
 * step before, plus this step's new part. Without own code: the lab's starter.
 */
export function carryOver(step: PageActivity, before: PageActivity, own: PageFiles | null): PageFiles {
  if (!own?.js?.trim()) return step.starter;
  const added = (step.starter.js ?? '').slice((before.solution.js ?? '').length);
  return { ...step.starter, js: `${own.js.trimEnd()}\n${added}` };
}
