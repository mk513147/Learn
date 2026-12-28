/**
 * Checks a Maven project from Node the way the desktop app does (src-tauri/src/project.rs):
 * the same helper (src-tauri/java/Project.java), the same folder layout. Used by check-spring.mjs and e2e.mjs.
 */
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const HELPER = join(dirname(fileURLToPath(import.meta.url)), '..', 'src-tauri', 'java', 'Project.java');
/** Kept between runs, so Maven is downloaded once. */
export const CACHE = join(process.env.LOCALAPPDATA ?? join(homedir(), '.cache'), 'code-odyssey-dev', 'projects');

let helper = null;
function compiledHelper(java) {
  if (helper) return helper;
  const dir = mkdtempSync(join(tmpdir(), 'odyssey-helper-'));
  process.on('exit', () => { try { rmSync(dir, { recursive: true, force: true }); } catch { /* the system clears temp folders */ } });
  const javac = java === 'java' ? 'javac' : join(dirname(java), process.platform === 'win32' ? 'javac.exe' : 'javac');
  const r = spawnSync(javac, ['-encoding', 'UTF-8', '-d', dir, HELPER], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`Could not compile Project.java: ${r.error?.message ?? r.stderr}`);
  return (helper = dir);
}

export function writeFiles(dir, files) {
  for (const f of files) {
    mkdirSync(dirname(join(dir, f.name)), { recursive: true });
    writeFileSync(join(dir, f.name), f.source);
  }
}

/** `slot`: runs with different slots may happen at the same time, because each has its own database. `signal` stops the run. */
export function checkProject(java, { project, checks, bugs = [], own = false, limitMs = 240_000, slot = 0, onProgress, signal }) {
  const classes = compiledHelper(java);
  const dir = mkdtempSync(join(tmpdir(), 'odyssey-project-'));
  mkdirSync(join(dir, 'checks'));
  writeFiles(join(dir, 'checks'), checks);
  if (bugs.length) writeFiles(join(dir, 'bugs'), bugs);
  mkdirSync(CACHE, { recursive: true });
  writeFileSync(join(dir, 'job.txt'), `project=${project}\ncache=${CACHE}\npostgres=${join(CACHE, `postgres-${slot}`)}\nown=${own}\nlimit=${limitMs}\n`);
  return new Promise((resolve, reject) => {
    const p = spawn(java, ['-Xmx256m', '-XX:+UseSerialGC', '-XX:TieredStopAtLevel=1', '-Dfile.encoding=UTF-8', '-cp', relative(dir, classes), 'Project'], { cwd: dir, stdio: ['pipe', 'ignore', 'pipe'], windowsHide: true });
    let err = '';
    p.stderr.on('data', (d) => { err += d; });
    signal?.addEventListener('abort', () => p.stdin.end());
    const watch = onProgress && setInterval(() => { try { onProgress(readFileSync(join(dir, 'progress.txt'), 'utf8')); } catch { /* not there yet */ } }, 250);
    p.on('error', reject);
    p.on('close', () => {
      clearInterval(watch);
      const file = join(dir, 'result.json');
      const result = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null;
      try { rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* the system clears temp folders */ }
      if (result) resolve(result); else reject(new Error(signal?.aborted ? 'java-stopped' : `The helper gave no result: ${err.slice(0, 2000)}`));
    });
  });
}
