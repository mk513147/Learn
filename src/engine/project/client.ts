import type { JavaFile } from '../../content/types';
import type { JavaCompileError } from '../java/client';
import { withPass } from '../java/client';

/** Talks to the desktop app's project commands (src-tauri/src/project.rs). */

export interface ProjectFolder { path: string; exists: boolean; hasPom: boolean }

/** One test method, as reported by the project's own build. `place` is a line of the learner's code, such as "BookService.java:12". */
export interface ProjectTest { type: string; method: string; status: 'passed' | 'failed' | 'skipped'; message: string | null; place: string | null }

/** Written by src-tauri/java/Project.java. */
export interface ProjectResult {
  status: 'done' | 'compile' | 'timeout' | 'offline' | 'pom' | 'no-pom' | 'too-big' | 'failed';
  message: string | null;
  compileErrors: JavaCompileError[];
  tests: ProjectTest[];
  /** The learner's own tests, run again with a mistake put into the code. */
  withBug: ProjectTest[];
  startProblem: { description: string; action: string } | null;
  log: string;
}

export interface ProjectRequest { checks: JavaFile[]; bugs: JavaFile[]; ownTests: boolean; limitMs: number }

export type ProjectOutcome =
  | { kind: 'result'; result: ProjectResult }
  | { kind: 'missing' }
  | { kind: 'stopped' }
  | { kind: 'failed'; message: string };

export const projectFolder = (key: string) => withPass<ProjectFolder | null>('project_folder', { key });
export const pickProject = (key: string) => withPass<ProjectFolder | null>('project_pick', { key });
export const createProject = (key: string, name: string, files: JavaFile[]) => withPass<ProjectFolder | null>('project_create', { key, name, files });
export const showProject = (key: string) => withPass<null>('project_show', { key });
export const projectProgress = () => withPass<string>('project_progress');

export async function checkProject(key: string, request: ProjectRequest): Promise<ProjectOutcome> {
  try {
    return { kind: 'result', result: JSON.parse(await withPass<string>('project_check', { key, request })) as ProjectResult };
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    if (message === 'java-missing') return { kind: 'missing' };
    if (message === 'java-stopped') return { kind: 'stopped' };
    return { kind: 'failed', message };
  }
}

/** What the app is doing, in words. */
export function progressText(progress: string): string {
  const [word, count] = progress.split(' ');
  switch (word) {
    case 'copy': return 'Copying your project…';
    case 'maven': return 'Downloading Maven. This happens only once.';
    case 'download': return `Downloading the libraries your project uses: ${count} so far. This can take a few minutes the first time.`;
    case 'build': return 'Building your project…';
    case 'test': return 'Starting your app and running the checks…';
    default: return 'Getting ready…';
  }
}
