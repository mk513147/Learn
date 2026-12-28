#!/usr/bin/env node
/**
 * Runs the Java in the lessons with a real JDK (25 or newer), the way the desktop app does:
 *
 *   npm run check:java                    every Java lesson
 *   npm run check:java -- java.flow       lessons whose topic id starts with this
 *
 * - every Java lab: the solution passes all its checks, the starter fails at least one;
 * - every Java trace prints exactly what its steps narrate;
 * - every fill-in "What does this print?" accepts what the code really prints;
 * - every Java code block in a lesson builds, unless its caption or heading says that it does not.
 *
 * Notes (not failures): what multiple-choice output questions really print, and starters that do not build.
 *
 * A snippet without a main method is put inside one. Its own classes, records, enums, interfaces and
 * static methods (anything that starts in the first column) are moved out of the way first.
 */
import { loadContent } from './load-content.mjs';
import { findJava, runJava } from './java-runner.mjs';

const PARALLEL = 4;
const TIMEOUT = 10_000;
const filters = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const java = findJava();
if (!java) {
  console.error('No JDK 25 or newer was found on this computer.');
  process.exit(1);
}

const IMPORTS = 'import java.util.*; import java.util.function.*; import java.util.stream.*; import java.nio.file.*; import java.io.*;';
const MODIFIERS = '(?:(?:public|abstract|final|static|sealed|non-sealed|private)\\s+)*';
const TYPE = new RegExp(`^(?:@\\w+(?:\\([^\\n]*\\))?\\n)*${MODIFIERS}(?:class|record|interface|@interface|enum)\\s+\\w[^\\n]*(?:\\}|\\{\\n[\\s\\S]*?^\\})[ \\t]*$`, 'gm');
const METHOD = new RegExp(`^(?:@\\w+(?:\\([^\\n]*\\))?\\n)*(?:public |private )?static (?!final\\b[^(\\n]*=)[^=\\n;]*\\([^\\n]*(?:\\}|\\{\\n[\\s\\S]*?^\\})[ \\t]*$`, 'gm');

/** Turns a snippet into files and the class to run. */
export function asProgram(code) {
  if (/\bvoid main\s*\(/.test(code)) {
    const packageName = /^package ([\w.]+);/m.exec(code)?.[1];
    const before = code.slice(0, code.search(/\bvoid main\s*\(/));
    const main = [...before.matchAll(/^(?:public )?(?:final )?class (\w+)/gm)].at(-1)?.[1] ?? 'Main';
    const file = /^public (?:final |abstract |sealed )*(?:class|record|interface|enum) (\w+)/m.exec(code)?.[1] ?? main;
    const folder = packageName ? `${packageName.replace(/\./g, '/')}/` : '';
    return { files: [{ name: `${folder}${file}.java`, source: code }], main: packageName ? `${packageName}.${main}` : main };
  }
  const imports = [];
  const types = [];
  const methods = [];
  const rest = code
    .replace(/^import [^\n]*;$/gm, (m) => { imports.push(m); return ''; })
    .replace(TYPE, (m) => { types.push(m.replace(/^public /m, '')); return ''; })
    .replace(METHOD, (m) => { methods.push(m); return ''; });
  const source = `${IMPORTS}\n${imports.join('\n')}\npublic class Main {\n${methods.join('\n')}\npublic static void main(String[] args) throws Exception {\n${rest}\n}\n}\n${types.join('\n')}\n`;
  return { files: [{ name: 'Main.java', source }], main: 'Main' };
}

const tidy = (s) => s.split('\n').map((l) => l.trimEnd()).join('\n').trimEnd();
/** Everything the program shows: its output, then the first line of the error that stopped it. */
function shown(r) {
  if (r.status === 'compile') return `(does not build: ${r.compileErrors.map((e) => `line ${e.line}: ${e.message}`).join(' | ')})`;
  const error = r.error ? r.error.trace.split('\n')[0] : '';
  return tidy(r.output + (r.status === 'timeout' ? '(stopped: time is up)' : '') + error);
}

const { topics, normaliseAnswer } = await loadContent();

const problems = [];
const notes = [];
const jobs = [];
const mine = topics.filter((t) => t.lesson && (filters.length ? filters.some((f) => t.id.startsWith(f)) : true));
const isJava = (l) => l === 'java';
let counts = { labs: 0, traces: 0, answers: 0, blocks: 0 };

for (const t of mine) {
  for (const s of t.lesson.sections) {
    if (s.kind === 'trace' && isJava(s.language)) {
      counts.traces++;
      jobs.push(async () => {
        const p = asProgram(s.code);
        const printed = shown(await runJava(java, { ...p, timeoutMs: TIMEOUT }));
        const said = tidy(s.steps.flatMap((x) => (x.out === undefined ? [] : [x.out])).join('\n'));
        if (printed !== said) problems.push(`${t.id} › trace "${s.heading}"\n    narrated: ${JSON.stringify(said)}\n    printed:  ${JSON.stringify(printed)}`);
      });
    }
    // Spring code needs Spring's libraries: npm run check:spring builds it.
    if (s.kind === 'code' && isJava(s.language) && t.moduleId !== 'spring') {
      counts.blocks++;
      jobs.push(async () => {
        if (/does not (build|compile)|will not (build|compile)/i.test(`${s.heading ?? ''} ${s.caption ?? ''}`)) return;
        const p = asProgram(s.code);
        const r = await runJava(java, { files: p.files, main: null, timeoutMs: TIMEOUT });
        if (r.status === 'compile') problems.push(`${t.id} › code block "${s.heading ?? s.caption ?? s.code.slice(0, 40)}": ${shown(r)}`);
      });
    }
  }
  for (const a of t.lesson.activities) {
    const at = `${t.id}/${a.id}`;
    if (a.kind === 'java') {
      counts.labs++;
      const run = (files) => runJava(java, {
        files: [...files, ...(a.support ?? [])], checks: a.tests.map((x) => x.assert),
        main: a.mainClass === undefined ? 'Main' : a.mainClass, input: a.input ?? '', timeoutMs: a.timeoutMs ?? 6000,
      });
      jobs.push(async () => {
        const r = await run(a.solution);
        if (r.status !== 'done') problems.push(`${at}: the solution ends with "${r.status}": ${shown(r)}`);
        else if (r.error) problems.push(`${at}: the solution stops with an error: ${shown(r)}`);
        a.tests.forEach((x, i) => { if (r.status === 'done' && !r.checks[i]?.passed) problems.push(`${at}: the solution fails "${x.description}": ${r.checks[i]?.message}`); });
      });
      jobs.push(async () => {
        const r = await run(a.starter);
        if (r.status === 'compile') notes.push(`${at}: the starter does not build: ${shown(r)}`);
        else if (r.status === 'done' && r.checks.every((c) => c.passed)) problems.push(`${at}: the starter already passes every check`);
        for (const [i, c] of r.checks.entries()) if (c.message?.startsWith('This check could not use')) notes.push(`${at}: with the starter, "${a.tests[i].description}" says: ${c.message}`);
      });
    }
    if (a.kind !== 'quiz') continue;
    for (const q of a.questions) {
      if (q.style !== 'predict-output' || !q.code || !isJava(q.codeLanguage)) continue;
      counts.answers++;
      jobs.push(async () => {
        const printed = shown(await runJava(java, { ...asProgram(q.code), timeoutMs: TIMEOUT }));
        if (q.type === 'fill') {
          if (!/^What does this print\?/.test(q.prompt)) notes.push(`${at}/${q.id} (not checked: the prompt does not start with "What does this print?") prints ${JSON.stringify(printed)}, accepts ${JSON.stringify(q.accept)}`);
          else if (!q.accept.map(normaliseAnswer).includes(normaliseAnswer(printed))) problems.push(`${at}/${q.id} prints ${JSON.stringify(printed)}, but accepts ${JSON.stringify(q.accept)}`);
        } else {
          const marked = q.options.filter((o) => q.correct.includes(o.id)).map((o) => o.text);
          const plain = (x) => normaliseAnswer(x.replace(/`/g, ''));
          if (!marked.some((m) => plain(m) === plain(printed))) notes.push(`${at}/${q.id} prints ${JSON.stringify(printed)}; marked correct: ${JSON.stringify(marked)}`);
        }
      });
    }
  }
}

const queue = [...jobs];
await Promise.all(Array.from({ length: PARALLEL }, async () => {
  for (let job; (job = queue.shift());) {
    try { await job(); } catch (e) { problems.push(`could not run: ${e.message}`); }
  }
}));

console.log(`Java: ${counts.labs} labs, ${counts.traces} traces, ${counts.answers} output questions and ${counts.blocks} code blocks run, ${problems.length} problems`);
for (const p of problems) console.log('  ' + p);
if (notes.length) {
  console.log(`${notes.length} notes (look at them, they may be fine):`);
  for (const n of notes) console.log('  ' + n);
}
process.exit(problems.length ? 1 : 0);
