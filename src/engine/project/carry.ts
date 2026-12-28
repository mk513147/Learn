import type { PageActivity, PageFiles } from '../../content/types';

/** The files as the sandbox runs them: the ready-made script comes after the learner's, so line numbers in errors stay right. */
export function pageToRun(activity: PageActivity, files: PageFiles): PageFiles {
  return activity.pageScript ? { ...files, js: `${files.js ?? ''}\n${activity.pageScript}` } : files;
}

/** Files of a step that the learner writes. Locked ones always come from the lab. */
const written = (step: PageActivity) => (['html', 'css', 'js'] as const).filter((f) => step.starter[f] !== undefined && !(f !== 'js' && step.locked?.includes(f)));

/** The part of a file that is new in this step. */
export const newPart = (step: PageActivity, before: PageActivity, f: keyof PageFiles) => (step.starter[f] ?? '').slice((before.solution[f] ?? '').length);

/**
 * What a step of a guided project starts with: the learner's own files from the
 * step before, plus this step's new parts. Without files to go on with: the lab's starter.
 */
export function carryOver(step: PageActivity, before: PageActivity, own: PageFiles | null): PageFiles {
  const files = written(step).filter((f) => (before.solution[f] ?? '').trim());
  if (!own || files.some((f) => !own[f]?.trim())) return step.starter;
  const out = { ...step.starter };
  for (const f of files) {
    const added = newPart(step, before, f);
    out[f] = added ? `${own[f]!.trimEnd()}\n${added}` : own[f]!;
  }
  return out;
}
