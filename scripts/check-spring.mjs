#!/usr/bin/env node
/**
 * Builds and tests the Spring projects of the lessons with a real JDK, Maven and PostgreSQL, the way the desktop app does:
 *
 *   npm run check:spring                                every Spring lesson
 *   npm run check:spring -- spring.jpa                  lessons whose topic id starts with this
 *   npm run check:spring -- spring.jpa --code           only the code blocks (fast)
 *   npm run check:spring -- spring.jpa --solutions      not the starters
 *
 * Several of these can be started at the same time. Together they build two projects at a time; the others wait.
 *
 * - every project lab: the starter with the solution over it passes every check, the starter alone fails at least one;
 * - every Java code block builds, unless its caption or heading says that it does not. A block may use the
 *   classes of the lesson's project labs and of earlier blocks. "// File: Book.java" starts another file.
 *
 * The other Java (traces, Java labs, output questions) is checked by npm run check:java.
 */
import { execFile, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';
import { findJava } from './java-runner.mjs';
import { loadContent } from './load-content.mjs';
import { CACHE, checkProject, writeFiles } from './project-runner.mjs';

const args = process.argv.slice(2);
const filters = args.filter((a) => !a.startsWith('--'));
const flag = (f) => args.includes(`--${f}`);
/** Two projects at a time: more would overload a computer with four cores, and time limits would no longer mean anything. */
const SLOTS = [0, 1];
/** Waits for a free slot, also between several runs of this script. Each slot has its own database. */
async function withSlot(job) {
  mkdirSync(CACHE, { recursive: true });
  for (;;) {
    for (const slot of SLOTS) {
      const lock = join(CACHE, `slot-${slot}.lock`);
      try {
        writeFileSync(lock, String(process.pid), { flag: 'wx' });
      } catch {
        try { process.kill(Number(readFileSync(lock, 'utf8')), 0); } catch (e) { if (e.code === 'ESRCH') rmSync(lock, { force: true }); }
        continue;
      }
      try { return await job(slot); } finally { rmSync(lock, { force: true }); }
    }
    await new Promise((r) => setTimeout(r, 300 + Math.random() * 300));
  }
}
const java = findJava();
if (!java) {
  console.error('No JDK 25 or newer was found on this computer.');
  process.exit(1);
}
const javac = java === 'java' ? 'javac' : join(dirname(java), process.platform === 'win32' ? 'javac.exe' : 'javac');

const { topics, gradeProject, pom } = await loadContent();
const mine = topics.filter((t) => t.moduleId === 'spring' && t.lesson && (!filters.length || filters.some((f) => t.id.startsWith(f))));
const problems = [];
const notes = [];
const work = mkdtempSync(join(tmpdir(), 'odyssey-spring-'));
process.on('exit', () => { try { rmSync(work, { recursive: true, force: true }); } catch { /* the system clears temp folders */ } });
const merge = (...lists) => [...new Map(lists.flat().map((f) => [f.name, f])).values()];
async function inParallel(jobs, workers) {
  const queue = [...jobs];
  await Promise.all(Array.from({ length: workers }, async () => { for (let job; (job = queue.shift());) { try { await job(); } catch (e) { problems.push(`could not run: ${e.message}`); } } }));
}

/* ---------------- code blocks ---------------- */

const IMPORTS = [
  'java.util', 'java.time', 'java.math', 'java.util.function', 'java.util.stream', 'org.springframework.boot', 'org.springframework.boot.autoconfigure', 'org.springframework.stereotype',
  'org.springframework.context', 'org.springframework.context.annotation', 'org.springframework.beans.factory.annotation', 'org.springframework.web.bind.annotation', 'org.springframework.http',
  'org.springframework.web.server', 'org.springframework.boot.context.properties', 'org.springframework.transaction.annotation', 'jakarta.validation', 'jakarta.validation.constraints', 'jakarta.persistence',
  'org.springframework.data.jpa.repository', 'org.springframework.data.domain', 'org.springframework.jdbc.core.simple', 'org.springframework.security.config.annotation.web.builders', 'org.springframework.security.web',
  'org.springframework.security.core', 'org.springframework.security.core.userdetails', 'org.springframework.security.crypto.password', 'org.springframework.security.crypto.factory', 'org.springframework.security.access.prepost',
  'org.springframework.security.config', 'org.springframework.security.config.annotation.method.configuration', 'org.springframework.security.core.annotation', 'org.springframework.security.oauth2.jwt',
  'org.springframework.scheduling.annotation', 'org.springframework.web.client', 'org.junit.jupiter.api', 'org.springframework.boot.test.context', 'org.springframework.boot.webmvc.test.autoconfigure',
  'org.springframework.boot.data.jpa.test.autoconfigure', 'org.springframework.test.web.servlet', 'org.springframework.test.web.servlet.assertj', 'org.springframework.test.context.bean.override.mockito', 'org.mockito',
].map((p) => `import ${p}.*;`).join(' ') + ' import org.slf4j.Logger; import org.slf4j.LoggerFactory; import static org.assertj.core.api.Assertions.assertThat; import static org.mockito.Mockito.*;';

/** Every library a lesson can use, found by Maven once and remembered until the plan changes. */
function classPath() {
  const plan = pom('everything', ['validation', 'jpa', 'flyway', 'security', 'jwt', 'restclient', 'actuator']).source;
  const file = join(CACHE, `classpath-${createHash('sha256').update(plan).digest('hex').slice(0, 12)}.txt`);
  if (existsSync(file) && readFileSync(file, 'utf8').split(delimiter).every((p) => existsSync(p))) return file;
  const dir = join(work, 'everything');
  writeFiles(dir, [{ name: 'pom.xml', source: plan }]);
  const maven = readdirSync(CACHE).find((d) => d.startsWith('apache-maven-'));
  if (!maven) throw new Error('Run a project check first: it downloads Maven.');
  const home = join(CACHE, maven);
  const boot = readdirSync(join(home, 'boot')).find((f) => f.endsWith('.jar'));
  const r = spawnSync(java, ['-cp', join(home, 'boot', boot), `-Dclassworlds.conf=${join(home, 'bin', 'm2.conf')}`, `-Dmaven.home=${home}`, `-Dmaven.multiModuleProjectDirectory=${dir}`, 'org.codehaus.plexus.classworlds.launcher.Launcher', '-B', '-ntp', 'dependency:build-classpath', `-Dmdep.outputFile=${file}`], { cwd: dir, encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`Maven could not list the libraries: ${r.stdout.slice(-1500)}`);
  return file;
}

const TYPE = /^(?:public |abstract |final |sealed )*(?:class|record|interface|enum|@interface) (\w+)/m;
const compile = (dir, files, sources, cp) => new Promise((resolve) => {
  mkdirSync(join(dir, 'out'), { recursive: true });
  writeFileSync(join(dir, 'args.txt'), ['-proc:none', '-parameters', '-implicit:none', '-nowarn', '-encoding', 'UTF-8', '-d', 'out', '-sourcepath', `"${sources.map((s) => s.replaceAll('\\', '/')).join(delimiter)}"`, '-cp', `"${readFileSync(cp, 'utf8').trim().replaceAll('\\', '/')}"`, ...files.map((f) => `"${f}"`)].join('\n'));
  execFile(javac, ['-J-XX:TieredStopAtLevel=1', '-J-XX:+UseSerialGC', '@args.txt'], { cwd: dir, encoding: 'utf8' }, (e, _out, err) => resolve(e ? err || e.message : ''));
});

async function checkBlocks(topic, cp) {
  const labs = topic.lesson.activities.filter((a) => a.kind === 'project');
  const name = /com\/example\/(\w+)\//.exec(labs.flatMap((a) => [...(a.starter ?? []), ...a.solution]).map((f) => f.name).join('\n'))?.[1] ?? 'app';
  const root = join(work, topic.id);
  // Earlier blocks come first, so a lesson can build a class step by step.
  const sources = [join(root, 'blocks'), ...labs.flatMap((a, i) => {
    const dir = join(root, `lab${i}`);
    writeFiles(dir, merge(a.starter ?? [], a.solution));
    return [join(dir, 'src/main/java'), join(dir, 'src/test/java')];
  })];
  let n = 0;
  for (const s of topic.lesson.sections) {
    if (s.kind !== 'code' || s.language !== 'java') continue;
    n++;
    if (/does not (build|compile)|will not (build|compile)/i.test(`${s.heading ?? ''} ${s.caption ?? ''}`)) continue;
    const parts = s.code.split(/^\/\/ (?:-+ )?File: .*$/m).filter((p) => p.trim());
    const isType = parts.every((p) => TYPE.test(p));
    const attempt = async (kind, wrap) => {
      const dir = join(root, `block${n}-${kind}`);
      const files = parts.map((p, i) => {
        const own = /^package ([\w.]+);/m.exec(p)?.[1];
        const pack = own ?? `com.example.${name}`;
        const imports = [...p.matchAll(/^import [^\n]*;$/gm)].map((m) => m[0]);
        const body = p.replace(/^package [^\n]*;$/m, '').replace(/^import [^\n]*;$/gm, '');
        const type = isType ? TYPE.exec(p)[1] : `Snippet${n}x${i}`;
        const f = { name: `${pack.replaceAll('.', '/')}/${type}.java`, source: `package ${pack}; ${IMPORTS} ${imports.join(' ')}\n${wrap(body, type)}` };
        writeFiles(dir, [f]);
        return f;
      });
      const error = await compile(dir, files.map((f) => f.name), sources, cp);
      if (!error && isType) writeFiles(join(root, 'blocks'), files);
      return error;
    };
    let error = await attempt('type', isType ? (b) => b : (b, t) => `class ${t} {\n${b}\n}`);
    // Neither a class nor members of one: statements inside a method.
    if (error && !isType && await attempt('body', (b, t) => `class ${t} { void body() throws Exception {\n${b}\n} }`) === '') error = '';
    if (error) problems.push(`${topic.id} › code block "${s.heading ?? s.caption ?? s.code.slice(0, 40)}" does not build:\n      ${error.trim().split('\n').slice(0, 9).join('\n      ')}`);
  }
  return n;
}

let blocks = 0;
if (mine.some((t) => t.lesson.sections.some((s) => s.kind === 'code' && s.language === 'java'))) {
  const cp = classPath();
  await inParallel(mine.map((t) => async () => { const n = await checkBlocks(t, cp); blocks += n; }), 2);
}

/* ---------------- project labs ---------------- */

let labs = 0;
const jobs = [];
for (const t of mine) for (const a of t.lesson.activities) {
  if (a.kind !== 'project' || flag('code')) continue;
  labs++;
  const at = `${t.id}/${a.id}`;
  const run = (files, kind) => withSlot(async (slot) => {
    const project = join(work, `${t.id}-${a.id}-${kind}`, a.folder);
    writeFiles(project, files);
    const t0 = Date.now();
    const result = await checkProject(java, { project, checks: a.checks, bugs: a.bug?.files ?? [], own: Boolean(a.ownTests), slot });
    console.log(`  ${at} ${kind}: ${result.status}, ${gradeProject(a, result).filter((r) => r.passed).length} checks pass (${Math.round((Date.now() - t0) / 1000)} s)`);
    return result;
  });
  jobs.push(async () => {
    const r = await run(merge(a.starter ?? [], a.solution), 'solution');
    if (r.status !== 'done') problems.push(`${at}: the solution ends with "${r.status}": ${r.compileErrors.map((e) => `${e.file}:${e.line} ${e.message}`).join(' | ') || r.log.slice(-1500)}`);
    else {
      if (r.startProblem) problems.push(`${at}: the solution does not start: ${r.startProblem.description}`);
      for (const row of gradeProject(a, r)) if (!row.passed) problems.push(`${at}: the solution fails "${row.description}": ${row.message}`);
    }
  });
  if (a.starter && !flag('solutions')) jobs.push(async () => {
    const r = await run(a.starter, 'starter');
    const rows = gradeProject(a, r);
    if (rows.every((x) => x.passed)) problems.push(`${at}: the starter already passes every check`);
    if (r.status === 'compile') notes.push(`${at}: the starter does not build: ${r.compileErrors.map((e) => `${e.file}:${e.line} ${e.message}`).join(' | ')}`);
    else if (r.status !== 'done') problems.push(`${at}: the starter ends with "${r.status}": ${r.log.slice(-800)}`);
    else {
      if (r.startProblem) notes.push(`${at}: the starter does not start: ${r.startProblem.description}`);
      for (const row of rows) if (!row.passed) notes.push(`${at}: with the starter, "${row.description}" says: ${(row.message ?? '(nothing)').slice(0, 300)}`);
    }
  });
}
await inParallel(jobs, SLOTS.length);

console.log(`Spring: ${mine.length} lessons, ${labs} projects and ${blocks} code blocks built, ${problems.length} problems`);
for (const p of problems) console.log('  ' + p);
if (notes.length) {
  console.log(`${notes.length} notes (what a learner sees with the starter; look at them, they may be fine):`);
  for (const n of notes) console.log('  ' + n);
}
process.exit(problems.length ? 1 : 0);
