/**
 * Runs Java exercises from Node the way the desktop app does (src-tauri/src/java.rs):
 * the same harness, the same folder layout and the same options. Used by check-java.mjs.
 */
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const HARNESS = join(dirname(fileURLToPath(import.meta.url)), '..', 'src-tauri', 'java', 'Harness.java');
export const JAVA_OPTIONS = ['-Xmx256m', '-XX:+UseSerialGC', '-XX:TieredStopAtLevel=1', '-Dfile.encoding=UTF-8', '-Dstdin.encoding=UTF-8', '-Duser.language=en', '-Duser.country=US'];

/** The java program of a JDK 25 or newer: JAVA_HOME first, then the usual folders, then the PATH. */
export function findJava() {
  const exe = process.platform === 'win32' ? 'java.exe' : 'java';
  const parents = process.platform === 'win32'
    ? ['C:/Program Files/Java', 'C:/Program Files/Eclipse Adoptium', 'C:/Program Files/Microsoft', join(homedir(), '.jdks')]
    : ['/Library/Java/JavaVirtualMachines', join(homedir(), '.jdks'), '/usr/lib/jvm'];
  const homes = [process.env.JAVA_HOME, ...parents.filter(existsSync).flatMap((p) => readdirSync(p).flatMap((d) => [join(p, d), join(p, d, 'Contents', 'Home')]))].filter(Boolean);
  for (const c of [...homes.map((h) => join(h, 'bin', exe)).filter(existsSync), 'java']) {
    const r = spawnSync(c, ['--version'], { encoding: 'utf8' });
    const v = Number(/^\S+ (\d+)/.exec(r.stdout ?? '')?.[1] ?? 0);
    if (v >= 25) return c;
  }
  return null;
}

/** The harness, compiled once per process (a script runs many exercises). */
let harness = null;
function compiledHarness(java) {
  if (harness) return harness;
  const dir = mkdtempSync(join(tmpdir(), 'odyssey-harness-'));
  process.on('exit', () => { try { rmSync(dir, { recursive: true, force: true }); } catch { /* the system clears temp folders */ } });
  const javac = java === 'java' ? 'javac' : join(dirname(java), process.platform === 'win32' ? 'javac.exe' : 'javac');
  const r = spawnSync(javac, ['-encoding', 'UTF-8', '-d', dir, HARNESS], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`Could not compile Harness.java: ${r.error?.message ?? r.stderr}`);
  return (harness = dir);
}

export function runJava(java, { files, checks = [], main = null, input = '', timeoutMs = 10_000 }) {
  const classes = compiledHarness(java);
  const dir = mkdtempSync(join(tmpdir(), 'odyssey-java-'));
  const put = (path, text) => { mkdirSync(dirname(join(dir, path)), { recursive: true }); writeFileSync(join(dir, path), text); };
  mkdirSync(join(dir, 'src'));
  for (const f of files) put(f.name.endsWith('.java') ? join('src', f.name) : f.name, f.source);
  checks.forEach((c, i) => put(join('checks', `${i}.txt`), c));
  put('input.txt', input);
  const env = { ...process.env };
  for (const k of ['CLASSPATH', 'JAVA_TOOL_OPTIONS', 'JDK_JAVA_OPTIONS']) delete env[k];
  return new Promise((resolve, reject) => {
    const p = spawn(java, [...JAVA_OPTIONS, '-cp', relative(dir, classes), 'Harness', main ?? '-', String(timeoutMs)], { cwd: dir, env, stdio: ['ignore', 'ignore', 'pipe'], windowsHide: true });
    let err = '';
    p.stderr.on('data', (d) => { err += d; });
    const guard = setTimeout(() => p.kill(), timeoutMs + 60_000);
    p.on('error', reject);
    p.on('close', () => {
      clearTimeout(guard);
      try {
        resolve(JSON.parse(readFileSync(join(dir, 'result.json'), 'utf8')));
      } catch {
        reject(new Error(`Java gave no result: ${err.slice(0, 2000)}`));
      } finally {
        try { rmSync(dir, { recursive: true, force: true, maxRetries: 3 }); } catch { /* the system clears temp folders */ }
      }
    });
  });
}
