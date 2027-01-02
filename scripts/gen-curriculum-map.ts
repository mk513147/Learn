/**
 * Regenerates docs/product/curriculum-map.md from the curriculum source of truth.
 * Run: node scripts/gen-curriculum-map.ts   (Node 23.6+ strips TypeScript types natively)
 */
import { writeFileSync } from 'node:fs';
import { modules, topicOutline } from '../src/content/curriculum.ts';

const AUTHORED = new Set([
  'fund.what-is-programming', 'fund.how-code-executes', 'fund.variables', 'fund.operators',
  'fund.conditionals', 'fund.functions', 'fund.objects', 'fund.loops', 'fund.scope',
  'fund.closures', 'fund.recursion', 'fund.arrays', 'fund.memory-references',
  'fund.data-structures', 'fund.algorithms', 'fund.error-handling', 'fund.debugging',
  'web.client-server', 'web.request-lifecycle', 'ops.command-line', 'real.session-expiry',
  'js.execution-context', 'js.call-stack', 'js.heap', 'js.hoisting', 'js.callbacks',
  'js.event-loop', 'js.micro-macro', 'js.promises', 'js.async-await', 'js.closures-practice',
  'js.prototypes', 'js.this', 'js.modules', 'js.copying', 'js.immutability',
  'js.ts-types', 'js.generics', 'js.narrowing', 'js.discriminated-unions', 'js.runtime-validation',
  // How the Web Works: every topic is authored.
  ...topicOutline.filter((t) => t.moduleId === 'web').map((t) => t.id),
  // HTML, CSS & Frontend Fundamentals: every topic is authored.
  ...topicOutline.filter((t) => t.moduleId === 'fe').map((t) => t.id),
  // UI/UX Design through Real-World Engineering: every topic is authored.
  ...topicOutline.filter((t) => ['devtools', 'ui', 'tools', 'react', 'be', 'java', 'spring', 'db', 'sec', 'qa', 'ops', 'arch', 'real', 'proj'].includes(t.moduleId)).map((t) => t.id),
]);
const TIER_LETTER = { foundation: 'F', core: 'C', advanced: 'A', capstone: 'X' } as const;
const title = new Map(topicOutline.map((t) => [t.id, t.title]));

const lines: string[] = [
  '# Curriculum map',
  '',
  '> Generated from `src/content/curriculum.ts` by `node scripts/gen-curriculum-map.ts`. Do not edit by hand.',
  '',
  `**${modules.length} modules · ${topicOutline.length} topics · ${AUTHORED.size} fully authored lessons.**`,
  '',
  'Tiers: **F** foundation · **C** core · **A** advanced · **X** capstone. ✅ = lesson, exercises and assessment authored; ◌ = outlined (title, summary, prerequisites) and shown honestly as "outline only" in the app.',
  '',
  'Prerequisites are *mastery* requirements: a topic unlocks only when every prerequisite has been mastered through its practical work and assessment. Cross-module prerequisites are shown in *italics*.',
  '',
];

for (const m of modules) {
  const list = topicOutline.filter((t) => t.moduleId === m.id);
  lines.push(`## ${m.order}. ${m.title}`, '', m.description, '', '| | Topic | Tier | Prerequisites | Summary |', '|---|---|---|---|---|');
  for (const t of list) {
    const pre = t.prerequisites
      .map((p) => (p.startsWith(m.id + '.') ? title.get(p) : `*${title.get(p)}*`))
      .join(', ') || '—';
    lines.push(`| ${AUTHORED.has(t.id) ? '✅' : '◌'} | ${t.title} | ${TIER_LETTER[t.tier]} | ${pre} | ${t.summary} |`);
  }
  lines.push('');
}

writeFileSync(new URL('../docs/product/curriculum-map.md', import.meta.url), lines.join('\n'));
console.log(`Wrote curriculum map: ${topicOutline.length} topics.`);
