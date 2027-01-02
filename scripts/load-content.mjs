/**
 * Loads the lessons and the code that checks them into Node. The TypeScript is bundled
 * into one file first, which takes about a second (loading the files one by one took 20).
 */
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { rolldown } from 'rolldown';

const SRC = join(dirname(fileURLToPath(import.meta.url)), '..', 'src').replaceAll('\\', '/');
const ENTRY = `
export { topics } from '${SRC}/content/registry.ts';
export { modules } from '${SRC}/content/curriculum.ts';
export { validateCurriculum } from '${SRC}/content/validate.ts';
export { checkForwardReferences, checkTermLinks, checkReadability } from '${SRC}/content/lint.ts';
export { DIAGRAM_TEXT } from '${SRC}/features/lesson/diagrams.tsx';
export { gradeProject } from '${SRC}/engine/project/grade.ts';
export { pageToRun } from '${SRC}/engine/project/carry.ts';
export { pom } from '${SRC}/content/lessons/spring-kit.ts';
export { normaliseAnswer } from '${SRC}/engine/grading/grading.ts';
`;

export async function loadContent() {
  const dir = mkdtempSync(join(tmpdir(), 'odyssey-content-'));
  try {
    const bundle = await rolldown({
      input: 'content-entry',
      platform: 'node',
      logLevel: 'silent',
      transform: { define: { 'import.meta.env': '{}', 'process.env.NODE_ENV': '"production"' } },
      plugins: [{ name: 'entry', resolveId: (id) => (id === 'content-entry' ? `${SRC}/content-entry.ts` : null), load: (id) => (id === `${SRC}/content-entry.ts` ? ENTRY : null) }],
    });
    await bundle.write({ dir, format: 'esm', entryFileNames: 'content.mjs', codeSplitting: false });
    await bundle.close();
    return await import(pathToFileURL(join(dir, 'content.mjs')).href);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
