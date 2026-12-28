import type { JavaFile } from '../../content/types';

/**
 * Talks to the desktop app's Java commands (src-tauri/src/java.rs). A web page
 * cannot start programs, so outside the desktop app the answer is 'no-app'.
 */
export interface JavaStatus {
  /** old: a JDK below version 25. no-compiler: runs Java programs but cannot build them. */
  status: 'ready' | 'old' | 'no-compiler' | 'missing' | 'no-app';
  version: string | null;
  home: string | null;
}

export interface JavaCompileError { file: string; line: number; column: number; message: string }

/** Written by src-tauri/java/Harness.java. */
export interface JavaResult {
  status: 'done' | 'compile' | 'timeout' | 'exit';
  phase: 'compile' | 'run' | 'checks';
  java: string;
  compileErrors: JavaCompileError[];
  output: string;
  error: { name: string; message: string | null; file: string; line: number; trace: string } | null;
  checks: { passed: boolean; message: string | null }[];
  ms: number;
}

export interface JavaRequest {
  files: JavaFile[];
  checks: string[];
  mainClass: string | null;
  input: string;
  timeoutMs: number;
}

export type JavaOutcome =
  | { kind: 'result'; result: JavaResult }
  | { kind: 'missing' }
  | { kind: 'stopped' }
  | { kind: 'failed'; message: string };

/** Given by java_check, needed to run anything: see src-tauri/src/java.rs. */
let pass = '';

async function call<T>(command: string, args?: Record<string, unknown>): Promise<T> {
  const { invoke } = await import('@tauri-apps/api/core');
  return invoke<T>(command, args);
}

/** For the project commands: the same pass, asked for first if no page has done so yet. */
export async function withPass<T>(command: string, args: Record<string, unknown> = {}): Promise<T> {
  if (!pass) await checkJava();
  return call<T>(command, { pass, ...args });
}

export async function checkJava(): Promise<JavaStatus> {
  if (!('__TAURI_INTERNALS__' in window)) return { status: 'no-app', version: null, home: null };
  const answer = await call<JavaStatus & { pass: string }>('java_check');
  pass = answer.pass;
  return { status: answer.status, version: answer.version, home: answer.home };
}

export async function runJava(request: JavaRequest): Promise<JavaOutcome> {
  try {
    return { kind: 'result', result: JSON.parse(await call<string>('java_run', { pass, request })) as JavaResult };
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    if (message === 'java-missing') return { kind: 'missing' };
    if (message === 'java-stopped') return { kind: 'stopped' };
    return { kind: 'failed', message };
  }
}

export async function stopJava(): Promise<void> {
  if ('__TAURI_INTERNALS__' in window) await call('java_stop').catch(() => undefined);
}
