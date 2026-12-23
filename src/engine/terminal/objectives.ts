import type { TerminalObjective } from '../../content/types';
import type { Shell } from './shell';

/** Evaluates mission objectives against the current simulator state. */
export function checkObjective(o: TerminalObjective, shell: Shell): boolean {
  const fs = shell.fs;
  switch (o.check) {
    case 'dirExists':
      return fs.isDir(o.path);
    case 'fileExists':
      return fs.isFile(o.path);
    case 'fileContains':
      return fs.isFile(o.path) && fs.readFile(o.path, '/').includes(o.needle);
    case 'pathMissing':
      return !fs.stat(o.path, '/');
    case 'cwdIs':
      return shell.cwd === o.path;
    case 'ranCommand':
      return shell.log.some((c) => c.ok && c.name === o.command && (o.outputIncludes === undefined || c.output.includes(o.outputIncludes)));
    case 'envVar': {
      const v = shell.variable(o.name);
      return !!v && (o.equals === undefined || v.value === o.equals) && (!o.exported || v.exported);
    }
    default:
      return checkGit(o, shell);
  }
}

type GitObjective = Extract<TerminalObjective, { repo: string }>;

function checkGit(o: GitObjective, shell: Shell): boolean {
  const git = shell.git;
  const r = git.repos.get(o.repo);
  if (!r) return false;
  switch (o.check) {
    case 'gitCommits':
      return git.history(r, r.branches.get(o.branch ?? r.head)).length >= o.atLeast;
    case 'gitBranch':
      return r.branches.has(o.branch);
    case 'gitOnBranch':
      return r.head === o.branch;
    case 'gitClean': {
      const c = git.changes(r);
      return !r.merging && c.staged.length + c.unstaged.length + c.untracked.length === 0;
    }
    case 'gitStaged':
      return git.changes(r).staged.some(([, p]) => p === o.path);
    case 'gitMerged': {
      const from = r.branches.get(o.branch);
      const into = r.branches.get(o.into);
      return !!from && !!into && git.isAncestor(r, from, into);
    }
    case 'gitPushed': {
      const local = r.branches.get(o.branch);
      return !!local && r.remotes.get(o.remote ?? 'origin')?.branches.get(o.branch) === local;
    }
    case 'gitLastMessage':
      return git.headCommit(r)?.message.includes(o.includes) ?? false;
  }
}

export function checkAll(objectives: TerminalObjective[], shell: Shell): Record<string, boolean> {
  return Object.fromEntries(objectives.map((o) => [o.id, checkObjective(o, shell)]));
}
