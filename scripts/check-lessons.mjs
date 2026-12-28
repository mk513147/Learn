#!/usr/bin/env node
/**
 * Quick writing check for some lessons only: forward references, [[term]] links,
 * sentence length and structure. `npm test` still runs every check on every lesson.
 *
 *   npm run check:lessons -- tools.npm ui.     topics whose id starts with these
 *
 * Problems that a new lexicon pattern causes in OTHER lessons are listed too.
 */
import { createServer } from 'vite';

const filters = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
let problems = [];
try {
  const { topics } = await server.ssrLoadModule('/src/content/registry.ts');
  const { modules } = await server.ssrLoadModule('/src/content/curriculum.ts');
  const { validateCurriculum } = await server.ssrLoadModule('/src/content/validate.ts');
  const lint = await server.ssrLoadModule('/src/content/lint.ts');
  const { DIAGRAM_TEXT } = await server.ssrLoadModule('/src/features/lesson/diagrams.tsx');
  const refs = lint.checkForwardReferences(topics, DIAGRAM_TEXT);
  problems = [...validateCurriculum(modules, topics), ...refs, ...lint.checkTermLinks(topics, DIAGRAM_TEXT), ...lint.checkReadability(topics, DIAGRAM_TEXT)];
  const mine = filters.length ? problems.filter((p) => filters.some((f) => p.startsWith(f))) : problems;
  const written = topics.filter((t) => t.lesson && (!filters.length || filters.some((f) => t.id.startsWith(f))));
  console.log(`${written.length} lessons checked, ${mine.length} problems`);
  for (const p of mine) console.log('  ' + p);
  const others = problems.length - mine.length;
  if (others) {
    console.log(`${others} problems in other lessons:`);
    for (const p of problems.filter((x) => !mine.includes(x)).slice(0, 40)) console.log('  ' + p);
  }
} finally {
  await server.close();
}
process.exit(problems.length ? 1 : 0);
