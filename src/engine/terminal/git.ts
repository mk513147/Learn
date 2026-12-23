import { VfsError, type VirtualFileSystem } from './vfs';

/**
 * A small, safe Git simulator for terminal missions. It keeps every
 * repository in memory (a `.git/` folder is created in the virtual
 * filesystem only so that `ls -a` shows it) and supports the everyday
 * commands: init, status, add, rm, commit, log, diff, restore, branch,
 * switch/checkout, merge (fast-forward, three-way and conflicts), and a
 * simulated remote for remote/push/pull/fetch. Output follows real Git
 * closely enough to learn from, without being byte-for-byte identical.
 */

type Tree = Map<string, string>; // repo-relative path → file content

interface Commit {
  id: string;
  parents: string[];
  message: string;
  tree: Tree;
  seq: number;
}

interface Remote {
  url: string;
  branches: Map<string, string>;
}

interface MergeState {
  theirs: string;
  branch: string;
  conflicts: Set<string>;
}

export interface Repo {
  root: string;
  commits: Map<string, Commit>;
  branches: Map<string, string>;
  /** Current branch name. Git's unborn branch has no entry in `branches` yet. */
  head: string;
  index: Tree;
  remotes: Map<string, Remote>;
  /** Branch → "remote/branch" it tracks after `push -u`. */
  upstream: Map<string, string>;
  merging?: MergeState;
}

export interface GitOut { stdout: string; stderr?: string; /** The command failed (exit status 1) even if it printed no error. */ failed?: boolean }

const AUTHOR = 'Learner <learner@odyssey.local>';

/* ------------------------------------------------------------------ */
/* Line diff and three-way merge                                        */
/* ------------------------------------------------------------------ */

const toLines = (text: string): string[] => {
  if (text === '') return [];
  return text.replace(/\n$/, '').split('\n');
};

/** Longest-common-subsequence pairs (indexes into a and b). */
function lcsPairs(a: string[], b: string[]): [number, number][] {
  const n = a.length;
  const m = b.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i]![j] = a[i] === b[j] ? dp[i + 1]![j + 1]! + 1 : Math.max(dp[i + 1]![j]!, dp[i]![j + 1]!);
  const pairs: [number, number][] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) { pairs.push([i, j]); i++; j++; } else if (dp[i + 1]![j]! >= dp[i]![j + 1]!) i++; else j++;
  }
  return pairs;
}

export function lineDiff(before: string, after: string): string[] {
  const a = toLines(before);
  const b = toLines(after);
  const out: string[] = [];
  let i = 0;
  let j = 0;
  for (const [pi, pj] of [...lcsPairs(a, b), [a.length, b.length] as [number, number]]) {
    while (i < pi) out.push(`-${a[i++]}`);
    while (j < pj) out.push(`+${b[j++]}`);
    if (i < a.length && j < b.length) { out.push(` ${a[i]}`); i++; j++; }
  }
  return out;
}

/**
 * diff3-style merge of two edits of `base`. Regions changed on only one side
 * are taken from that side; regions changed differently on both sides become
 * conflicts, written with the usual <<<<<<< ======= >>>>>>> markers.
 */
export function mergeText(base: string, ours: string, theirs: string, theirsLabel: string): { text: string; conflict: boolean } {
  const o = toLines(base);
  const a = toLines(ours);
  const b = toLines(theirs);
  // Map each base line to its position in ours / theirs (or -1 when changed).
  const inA = new Map(lcsPairs(o, a));
  const inB = new Map(lcsPairs(o, b));
  const out: string[] = [];
  let conflict = false;
  let oi = 0;
  let ai = 0;
  let bi = 0;
  const flush = (oEnd: number, aEnd: number, bEnd: number) => {
    const oc = o.slice(oi, oEnd);
    const ac = a.slice(ai, aEnd);
    const bc = b.slice(bi, bEnd);
    const same = (x: string[], y: string[]) => x.length === y.length && x.every((l, k) => l === y[k]);
    if (same(ac, bc)) out.push(...ac);
    else if (same(oc, ac)) out.push(...bc);
    else if (same(oc, bc)) out.push(...ac);
    else {
      conflict = true;
      out.push('<<<<<<< HEAD', ...ac, '=======', ...bc, `>>>>>>> ${theirsLabel}`);
    }
  };
  for (let k = 0; k <= o.length; k++) {
    // A stable line: unchanged in both edits. Everything before it is one chunk.
    const ka = k < o.length ? inA.get(k) : a.length;
    const kb = k < o.length ? inB.get(k) : b.length;
    if (ka === undefined || kb === undefined || ka < ai || kb < bi) continue;
    flush(k, ka, kb);
    if (k < o.length) out.push(o[k]!);
    oi = k + 1;
    ai = ka + 1;
    bi = kb + 1;
  }
  return { text: out.length ? out.join('\n') + '\n' : '', conflict };
}

/* ------------------------------------------------------------------ */
/* The simulator                                                        */
/* ------------------------------------------------------------------ */

/**
 * A .gitignore matcher for the common cases: comments, blank lines, `name`
 * (anywhere), `dir/` (a folder anywhere), `*.log`-style globs, `/root-only`
 * and `path/inside`. Negation (!) is not simulated.
 */
export function ignoreMatcher(text: string): (path: string) => boolean {
  const rules = text.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#') && !l.startsWith('!'));
  const glob = (p: string) => {
    let re = '';
    for (let i = 0; i < p.length; i++) {
      const ch = p[i]!;
      if (ch === '*' && p[i + 1] === '*') { re += '.*'; i++; } else if (ch === '*') re += '[^/]*';
      else if (ch === '?') re += '[^/]';
      else re += /[\w-]/.test(ch) ? ch : `\\${ch}`;
    }
    return new RegExp(`^${re}$`);
  };
  const tests = rules.map((rule) => {
    const dirOnly = rule.endsWith('/');
    const body = rule.replace(/\/$/, '');
    const anchored = body.startsWith('/') || body.includes('/');
    const re = glob(body.replace(/^\//, ''));
    return (path: string) => {
      const parts = path.split('/');
      // Each leading folder of the path, and the whole path unless the rule is for folders only.
      const candidates = parts.map((_, i) => parts.slice(0, i + 1).join('/')).filter((_, i) => !dirOnly || i < parts.length - 1);
      return candidates.some((c) => (anchored ? re.test(c) : re.test(c.split('/').pop()!)));
    };
  });
  return (path) => tests.some((t) => t(path));
}

const sameTree = (x: Tree, y: Tree) => x.size === y.size && [...x].every(([k, v]) => y.get(k) === v);

export class GitSim {
  readonly repos = new Map<string, Repo>();
  private seq = 0;

  constructor(private readonly fs: VirtualFileSystem) {}

  /** The repository containing `cwd`, if any. */
  repoAt(cwd: string): Repo | undefined {
    let p = cwd;
    for (;;) {
      const r = this.repos.get(p);
      if (r) return r;
      if (p === '/') return undefined;
      p = p.slice(0, p.lastIndexOf('/')) || '/';
    }
  }

  headCommit(r: Repo): Commit | undefined {
    const id = r.branches.get(r.head);
    return id ? r.commits.get(id) : undefined;
  }

  /** Commits reachable from `id`, newest first (by creation order). */
  history(r: Repo, id: string | undefined): Commit[] {
    const seen = new Map<string, Commit>();
    const stack = id ? [id] : [];
    while (stack.length) {
      const c = r.commits.get(stack.pop()!);
      if (!c || seen.has(c.id)) continue;
      seen.set(c.id, c);
      stack.push(...c.parents);
    }
    return [...seen.values()].sort((x, y) => y.seq - x.seq);
  }

  isAncestor(r: Repo, ancestor: string, of: string): boolean {
    return this.history(r, of).some((c) => c.id === ancestor);
  }

  /** Files of the working tree (everything under the root except .git). */
  workingTree(r: Repo): Tree {
    const tree: Tree = new Map();
    const visit = (dir: string, rel: string) => {
      for (const e of this.fs.list(dir, '/')) {
        if (rel === '' && e.name === '.git') continue;
        const abs = `${dir === '/' ? '' : dir}/${e.name}`;
        const path = rel ? `${rel}/${e.name}` : e.name;
        if (e.type === 'dir') visit(abs, path);
        else tree.set(path, this.fs.readFile(abs, '/'));
      }
    };
    visit(r.root, '');
    return tree;
  }

  /** The repository's .gitignore rules (the top-level file only). */
  ignored(r: Repo): (path: string) => boolean {
    const file = this.abs(r, '.gitignore');
    return this.fs.isFile(file) ? ignoreMatcher(this.fs.readFile(file, '/')) : () => false;
  }

  private abs(r: Repo, path: string) {
    return `${r.root === '/' ? '' : r.root}/${path}`;
  }

  /** Repo-relative path of a user-given path, or undefined when outside the repo. */
  private rel(r: Repo, cwd: string, input: string): string | undefined {
    const abs = this.fs.resolve(input, cwd);
    if (abs === r.root) return '';
    const prefix = r.root === '/' ? '/' : `${r.root}/`;
    return abs.startsWith(prefix) ? abs.slice(prefix.length) : undefined;
  }

  private writeTree(r: Repo, from: Tree, to: Tree) {
    for (const path of from.keys()) if (!to.has(path) && this.fs.isFile(this.abs(r, path))) this.fs.remove(this.abs(r, path), '/', false);
    for (const [path, content] of to) {
      const abs = this.abs(r, path);
      this.fs.mkdir(abs.slice(0, abs.lastIndexOf('/')) || '/', '/', true);
      this.fs.writeFile(abs, '/', content);
    }
  }

  private newId(seed: string): string {
    let h = 0x811c9dc5;
    const s = `${seed}|${++this.seq}`;
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0;
    return (h.toString(16).padStart(8, '0') + ((h * 2654435761) >>> 0).toString(16).padStart(8, '0')).slice(0, 7);
  }

  private makeCommit(r: Repo, message: string, parents: string[]): Commit {
    const c: Commit = { id: this.newId(message + parents.join()), parents, message, tree: new Map(r.index), seq: this.seq };
    r.commits.set(c.id, c);
    r.branches.set(r.head, c.id);
    return c;
  }

  run(args: string[], cwd: string): GitOut {
    const [sub, ...rest] = args;
    if (sub === undefined || sub === 'help' || sub === '--help') return { stdout: GIT_HELP };
    if (sub === '--version' || sub === 'version') return { stdout: 'git version 2.45.0 (Code Odyssey simulator)' };
    if (sub === 'init') return this.init(cwd);
    if (sub === 'clone') return { stdout: '', stderr: 'git clone needs the network, which this offline simulator does not have. Use git init instead.' };
    const r = this.repoAt(cwd);
    if (!r) return { stdout: '', stderr: 'fatal: not a git repository (or any of the parent directories): .git' };
    switch (sub) {
      case 'status': return this.status(r);
      case 'add': return this.add(r, cwd, rest);
      case 'rm': return this.rm(r, cwd, rest);
      case 'commit': return this.commit(r, rest);
      case 'log': return this.log(r, rest);
      case 'diff': return this.diff(r, rest);
      case 'restore': return this.restore(r, cwd, rest);
      case 'branch': return this.branch(r, rest);
      case 'switch': return this.switchCmd(r, rest, '-c');
      case 'checkout': return this.switchCmd(r, rest, '-b');
      case 'merge': return this.merge(r, rest);
      case 'remote': return this.remote(r, rest);
      case 'push': return this.push(r, rest);
      case 'pull': return this.pull(r, rest);
      case 'fetch': return r.remotes.size ? { stdout: '' } : { stdout: '', stderr: 'fatal: no remote is set up. Use: git remote add origin <url>' };
      default: return { stdout: '', stderr: `git: '${sub}' is not a git command in this simulator. See 'git help'.` };
    }
  }

  private init(cwd: string): GitOut {
    if (this.repos.has(cwd)) return { stdout: `Reinitialized existing Git repository in ${cwd === '/' ? '' : cwd}/.git/` };
    this.fs.mkdir(`${cwd === '/' ? '' : cwd}/.git`, '/', true);
    this.repos.set(cwd, { root: cwd, commits: new Map(), branches: new Map(), head: 'main', index: new Map(), remotes: new Map(), upstream: new Map() });
    return { stdout: `Initialized empty Git repository in ${cwd === '/' ? '' : cwd}/.git/` };
  }

  /** What `git status` reports, as data (also used by mission objectives). */
  changes(r: Repo) {
    const head = this.headCommit(r)?.tree ?? new Map<string, string>();
    const work = this.workingTree(r);
    const staged: [string, string][] = [];
    const unstaged: [string, string][] = [];
    const untracked: string[] = [];
    for (const path of new Set([...head.keys(), ...r.index.keys()])) {
      if (!r.index.has(path)) staged.push(['deleted', path]);
      else if (!head.has(path)) staged.push(['new file', path]);
      else if (head.get(path) !== r.index.get(path)) staged.push(['modified', path]);
    }
    for (const [path, content] of r.index) {
      if (!work.has(path)) unstaged.push(['deleted', path]);
      else if (work.get(path) !== content) unstaged.push(['modified', path]);
    }
    const ignored = this.ignored(r);
    for (const path of work.keys()) if (!r.index.has(path) && !ignored(path)) untracked.push(path);
    return { staged: staged.sort((x, y) => x[1].localeCompare(y[1])), unstaged: unstaged.sort((x, y) => x[1].localeCompare(y[1])), untracked: untracked.sort() };
  }

  private status(r: Repo): GitOut {
    const { staged, unstaged, untracked } = this.changes(r);
    const out = [`On branch ${r.head}`];
    const up = r.upstream.get(r.head);
    if (up) out.push(`Your branch is tracking '${up}'.`);
    if (!this.headCommit(r)) out.push('', 'No commits yet');
    if (r.merging) {
      out.push('', r.merging.conflicts.size ? 'You have unmerged paths.\n  (fix conflicts and run "git commit")\n  (use "git merge --abort" to abort the merge)' : 'All conflicts fixed but you are still merging.\n  (use "git commit" to conclude merge)');
      if (r.merging.conflicts.size) out.push('', 'Unmerged paths:', '  (use "git add <file>..." to mark resolution)', ...[...r.merging.conflicts].sort().map((p) => `\tboth modified:   ${p}`));
    }
    const conflicted = r.merging?.conflicts ?? new Set<string>();
    const stagedShown = staged.filter(([, p]) => !conflicted.has(p));
    const unstagedShown = unstaged.filter(([, p]) => !conflicted.has(p));
    if (stagedShown.length) out.push('', 'Changes to be committed:', '  (use "git restore --staged <file>..." to unstage)', ...stagedShown.map(([k, p]) => `\t${(k + ':').padEnd(12)}${p}`));
    if (unstagedShown.length) out.push('', 'Changes not staged for commit:', '  (use "git add <file>..." to update what will be committed)', '  (use "git restore <file>..." to discard changes in working directory)', ...unstagedShown.map(([k, p]) => `\t${(k + ':').padEnd(12)}${p}`));
    const shown = [...new Set(untracked.map((p) => {
      const top = p.split('/')[0]!;
      return p.includes('/') && ![...r.index.keys()].some((q) => q.startsWith(`${top}/`)) ? `${top}/` : p;
    }))];
    if (untracked.length) out.push('', 'Untracked files:', '  (use "git add <file>..." to include in what will be committed)', ...shown.map((p) => `\t${p}`));
    if (!stagedShown.length && !unstagedShown.length && !untracked.length && !conflicted.size) {
      out.push(this.headCommit(r) ? 'nothing to commit, working tree clean' : '\nnothing to commit (create/copy files and use "git add" to track)');
    } else if (!stagedShown.length && !conflicted.size) {
      out.push('', untracked.length && !unstagedShown.length ? 'nothing added to commit but untracked files present (use "git add" to track)' : 'no changes added to commit (use "git add" and/or "git commit -a")');
    }
    return { stdout: out.join('\n') };
  }

  private add(r: Repo, cwd: string, args: string[]): GitOut {
    const paths = args.filter((a) => !a.startsWith('-'));
    const all = args.includes('-A') || args.includes('--all');
    if (!paths.length && !all) return { stdout: '', stderr: 'Nothing specified, nothing added.\nhint: Maybe you wanted to say \'git add .\'?' };
    const work = this.workingTree(r);
    const ignored = this.ignored(r);
    const targets = all ? [''] : paths.map((p) => this.rel(r, cwd, p));
    const refused = targets.filter((t): t is string => t !== undefined && t !== '' && work.has(t) && !r.index.has(t) && ignored(t));
    if (refused.length && !args.includes('-f')) return { stdout: '', stderr: `The following paths are ignored by one of your .gitignore files:\n${refused.join('\n')}\nhint: Use -f if you really want to add them.` };
    for (const [i, t] of targets.entries()) {
      if (t === undefined) return { stdout: '', stderr: `fatal: ${paths[i]}: '${paths[i]}' is outside repository` };
      const inside = (p: string) => t === '' || p === t || p.startsWith(`${t}/`);
      const matched = [...work.keys(), ...r.index.keys()].some(inside);
      if (!matched && t !== '') return { stdout: '', stderr: `fatal: pathspec '${paths[i]}' did not match any files` };
      for (const [p, c] of work) if (inside(p) && (r.index.has(p) || p === t || !ignored(p))) { r.index.set(p, c); r.merging?.conflicts.delete(p); }
      for (const p of [...r.index.keys()]) if (inside(p) && !work.has(p)) r.index.delete(p);
    }
    return { stdout: '' };
  }

  private rm(r: Repo, cwd: string, args: string[]): GitOut {
    const cached = args.includes('--cached');
    const out: string[] = [];
    for (const a of args.filter((x) => !x.startsWith('-'))) {
      const p = this.rel(r, cwd, a);
      if (p === undefined || !r.index.has(p)) return { stdout: out.join('\n'), stderr: `fatal: pathspec '${a}' did not match any files` };
      r.index.delete(p);
      if (!cached && this.fs.isFile(this.abs(r, p))) this.fs.remove(this.abs(r, p), '/', false);
      out.push(`rm '${p}'`);
    }
    return { stdout: out.join('\n') };
  }

  private commit(r: Repo, args: string[]): GitOut {
    const mi = args.findIndex((a) => a === '-m' || a === '-am' || a === '--message');
    let message = mi >= 0 ? args[mi + 1] : undefined;
    if (args.includes('-a') || args.includes('-am')) {
      const work = this.workingTree(r);
      for (const p of [...r.index.keys()]) {
        if (work.has(p)) r.index.set(p, work.get(p)!);
        else r.index.delete(p);
      }
    }
    if (r.merging) {
      if (r.merging.conflicts.size) return { stdout: '', stderr: 'error: Committing is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use \'git add <file>\'\nfatal: Exiting because of an unresolved conflict.' };
      message ??= `Merge branch '${r.merging.branch}'`;
      const parents = [r.branches.get(r.head)!, r.merging.theirs];
      const c = this.makeCommit(r, message, parents);
      r.merging = undefined;
      return { stdout: `[${r.head} ${c.id}] ${message}` };
    }
    if (mi >= 0 && message === undefined) return { stdout: '', stderr: 'error: switch `m\' requires a value' };
    if (message === undefined) return { stdout: '', stderr: 'Aborting commit: text editors are not simulated here. Use: git commit -m "your message"' };
    if (!message.trim()) return { stdout: '', stderr: 'Aborting commit due to empty commit message.' };
    const head = this.headCommit(r);
    if (sameTree(r.index, head?.tree ?? new Map())) {
      const { unstaged, untracked } = this.changes(r);
      return { stdout: `On branch ${r.head}\n${unstaged.length || untracked.length ? 'no changes added to commit (use "git add" and/or "git commit -a")' : 'nothing to commit, working tree clean'}`, failed: true };
    }
    const before = head?.tree ?? new Map<string, string>();
    const changed = [...new Set([...before.keys(), ...r.index.keys()])].filter((p) => before.get(p) !== r.index.get(p));
    let ins = 0;
    let del = 0;
    for (const p of changed) for (const l of lineDiff(before.get(p) ?? '', r.index.get(p) ?? '')) { if (l[0] === '+') ins++; else if (l[0] === '-') del++; }
    const c = this.makeCommit(r, message, head ? [head.id] : []);
    const stat = [`${changed.length} file${changed.length === 1 ? '' : 's'} changed`];
    if (ins) stat.push(`${ins} insertion${ins === 1 ? '' : 's'}(+)`);
    if (del) stat.push(`${del} deletion${del === 1 ? '' : 's'}(-)`);
    const created = changed.filter((p) => !before.has(p)).map((p) => ` create mode 100644 ${p}`);
    return { stdout: [`[${r.head}${head ? '' : ' (root-commit)'} ${c.id}] ${message}`, ` ${stat.join(', ')}`, ...created].join('\n') };
  }

  private log(r: Repo, args: string[]): GitOut {
    const head = this.headCommit(r);
    if (!head) return { stdout: '', stderr: `fatal: your current branch '${r.head}' does not have any commits yet` };
    const target = args.find((a) => !a.startsWith('-'));
    const startId = target ? r.branches.get(target) : head.id;
    if (!startId) return { stdout: '', stderr: `fatal: ambiguous argument '${target}': unknown revision or path not in the working tree.` };
    const labels = (id: string) => {
      const names = [...r.branches].filter(([, v]) => v === id).map(([n]) => (n === r.head ? `HEAD -> ${n}` : n));
      for (const [rn, rem] of r.remotes) for (const [b, v] of rem.branches) if (v === id) names.push(`${rn}/${b}`);
      names.sort((x, y) => (x.startsWith('HEAD') ? -1 : y.startsWith('HEAD') ? 1 : 0));
      return names.length ? ` (${names.join(', ')})` : '';
    };
    const commits = this.history(r, startId);
    if (args.includes('--oneline')) return { stdout: commits.map((c) => `${c.id}${labels(c.id)} ${c.message}`).join('\n') };
    return {
      stdout: commits.map((c) => [`commit ${c.id}${labels(c.id)}`, ...(c.parents.length > 1 ? [`Merge: ${c.parents.join(' ')}`] : []), `Author: ${AUTHOR}`, '', `    ${c.message}`].join('\n')).join('\n\n'),
    };
  }

  private diff(r: Repo, args: string[]): GitOut {
    const stagedMode = args.includes('--staged') || args.includes('--cached');
    const from = stagedMode ? (this.headCommit(r)?.tree ?? new Map<string, string>()) : r.index;
    const to = stagedMode ? r.index : this.workingTree(r);
    const out: string[] = [];
    const paths = [...new Set([...from.keys(), ...(stagedMode ? to.keys() : [...to.keys()].filter((p) => r.index.has(p)))])].sort();
    for (const p of paths) {
      const a = from.get(p);
      const b = to.get(p);
      if (a === b) continue;
      out.push(`diff --git a/${p} b/${p}`, a === undefined ? '--- /dev/null' : `--- a/${p}`, b === undefined ? '+++ /dev/null' : `+++ b/${p}`, ...lineDiff(a ?? '', b ?? ''));
    }
    return { stdout: out.join('\n') };
  }

  private restore(r: Repo, cwd: string, args: string[]): GitOut {
    const staged = args.includes('--staged') || args.includes('-S');
    const head = this.headCommit(r)?.tree ?? new Map<string, string>();
    const files = args.filter((a) => !a.startsWith('-'));
    if (!files.length) return { stdout: '', stderr: 'fatal: you must specify path(s) to restore' };
    for (const f of files) {
      const p = this.rel(r, cwd, f);
      if (p === undefined) return { stdout: '', stderr: `error: pathspec '${f}' did not match any file(s) known to git` };
      const targets = [...new Set([...head.keys(), ...r.index.keys()])].filter((x) => p === '' || x === p || x.startsWith(`${p}/`));
      if (!targets.length) return { stdout: '', stderr: `error: pathspec '${f}' did not match any file(s) known to git` };
      for (const t of targets) {
        if (staged) {
          if (head.has(t)) r.index.set(t, head.get(t)!);
          else r.index.delete(t);
        } else if (r.index.has(t)) {
          this.writeTree(r, new Map(), new Map([[t, r.index.get(t)!]]));
        }
      }
    }
    return { stdout: '' };
  }

  private branch(r: Repo, args: string[]): GitOut {
    const del = args.includes('-d') || args.includes('-D');
    const names = args.filter((a) => !a.startsWith('-'));
    if (!names.length) {
      return { stdout: [...r.branches.keys()].sort().map((b) => (b === r.head ? `* ${b}` : `  ${b}`)).join('\n') };
    }
    const name = names[0]!;
    if (del) {
      if (name === r.head) return { stdout: '', stderr: `error: cannot delete branch '${name}' used by worktree at '${r.root}'` };
      const id = r.branches.get(name);
      if (!id) return { stdout: '', stderr: `error: branch '${name}' not found.` };
      const headId = r.branches.get(r.head);
      if (!args.includes('-D') && (!headId || !this.isAncestor(r, id, headId))) return { stdout: '', stderr: `error: the branch '${name}' is not fully merged.\nhint: If you are sure you want to delete it, run 'git branch -D ${name}'` };
      r.branches.delete(name);
      return { stdout: `Deleted branch ${name} (was ${id}).` };
    }
    if (!/^[\w./-]+$/.test(name) || name.startsWith('-')) return { stdout: '', stderr: `fatal: '${name}' is not a valid branch name` };
    if (r.branches.has(name)) return { stdout: '', stderr: `fatal: a branch named '${name}' already exists` };
    const headId = r.branches.get(r.head);
    if (!headId) return { stdout: '', stderr: `fatal: not a valid object name: '${r.head}'` };
    r.branches.set(name, headId);
    return { stdout: '' };
  }

  private switchCmd(r: Repo, args: string[], createFlag: string): GitOut {
    const create = args.includes(createFlag);
    const name = args.find((a) => !a.startsWith('-'));
    if (!name) return { stdout: '', stderr: 'fatal: missing branch name' };
    if (r.merging) return { stdout: '', stderr: 'error: you need to resolve your current index first' };
    if (create) {
      if (r.branches.has(name)) return { stdout: '', stderr: `fatal: a branch named '${name}' already exists` };
      const headId = r.branches.get(r.head);
      if (headId) r.branches.set(name, headId);
      r.head = name;
      return { stdout: `Switched to a new branch '${name}'` };
    }
    if (name === r.head) return { stdout: `Already on '${name}'` };
    const targetId = r.branches.get(name);
    if (!targetId) return { stdout: '', stderr: `fatal: invalid reference: ${name}` };
    const from = this.headCommit(r)?.tree ?? new Map<string, string>();
    const to = r.commits.get(targetId)!.tree;
    // Like Git: local changes travel with you, unless the target branch has a different version of that file.
    const { staged, unstaged } = this.changes(r);
    const blocked = [...new Set([...staged, ...unstaged].map(([, p]) => p))].filter((p) => from.get(p) !== to.get(p));
    if (blocked.length) return { stdout: '', stderr: `error: Your local changes to the following files would be overwritten by checkout:\n${blocked.map((p) => `\t${p}`).join('\n')}\nPlease commit your changes or stash them before you switch branches.\nAborting` };
    const work = this.workingTree(r);
    const { untracked } = this.changes(r);
    const clobbered = untracked.filter((p) => to.has(p) && to.get(p) !== work.get(p));
    if (clobbered.length) return { stdout: '', stderr: `error: The following untracked working tree files would be overwritten by checkout:\n${clobbered.map((p) => `\t${p}`).join('\n')}\nPlease move or remove them before you switch branches.\nAborting` };
    const changed = new Set([...staged, ...unstaged].map(([, p]) => p));
    const nextIndex = new Map(to);
    const nextWork = new Map(to);
    for (const p of changed) {
      if (r.index.has(p)) nextIndex.set(p, r.index.get(p)!); else nextIndex.delete(p);
      if (work.has(p)) nextWork.set(p, work.get(p)!); else nextWork.delete(p);
    }
    this.writeTree(r, new Map([...from, ...r.index]), nextWork);
    r.index = nextIndex;
    r.head = name;
    return { stdout: `Switched to branch '${name}'` };
  }

  private merge(r: Repo, args: string[]): GitOut {
    if (args.includes('--abort')) {
      if (!r.merging) return { stdout: '', stderr: 'fatal: There is no merge to abort (MERGE_HEAD missing).' };
      const head = this.headCommit(r)!.tree;
      this.writeTree(r, this.workingTree(r), head);
      r.index = new Map(head);
      r.merging = undefined;
      return { stdout: '' };
    }
    const name = args.find((a) => !a.startsWith('-'));
    if (!name) return { stdout: '', stderr: 'fatal: No remote for the current branch.' };
    if (r.merging) return { stdout: '', stderr: 'error: Merging is not possible because you have unmerged files.' };
    const theirs = r.branches.get(name) ?? this.remoteRef(r, name);
    if (!theirs) return { stdout: '', stderr: `merge: ${name} - not something we can merge` };
    return this.mergeCommit(r, theirs, name);
  }

  private remoteRef(r: Repo, name: string): string | undefined {
    const [rn, b] = name.split('/');
    return rn && b ? r.remotes.get(rn)?.branches.get(b) : undefined;
  }

  private mergeCommit(r: Repo, theirs: string, label: string): GitOut {
    const ours = r.branches.get(r.head);
    const { staged, unstaged } = this.changes(r);
    if (staged.length || unstaged.length) return { stdout: '', stderr: `error: Your local changes to the following files would be overwritten by merge:\n${[...staged, ...unstaged].map(([, p]) => `\t${p}`).join('\n')}\nPlease commit your changes or stash them before you merge.\nAborting` };
    if (!ours) {
      this.writeTree(r, new Map(), r.commits.get(theirs)!.tree);
      r.branches.set(r.head, theirs);
      r.index = new Map(r.commits.get(theirs)!.tree);
      return { stdout: `Fast-forward` };
    }
    if (ours === theirs || this.isAncestor(r, theirs, ours)) return { stdout: 'Already up to date.' };
    const oursTree = r.commits.get(ours)!.tree;
    const theirsTree = r.commits.get(theirs)!.tree;
    if (this.isAncestor(r, ours, theirs)) {
      this.writeTree(r, oursTree, theirsTree);
      r.index = new Map(theirsTree);
      r.branches.set(r.head, theirs);
      const changed = [...new Set([...oursTree.keys(), ...theirsTree.keys()])].filter((p) => oursTree.get(p) !== theirsTree.get(p)).sort();
      return { stdout: [`Updating ${ours}..${theirs}`, 'Fast-forward', ...changed.map((p) => ` ${p}`), ` ${changed.length} file${changed.length === 1 ? '' : 's'} changed`].join('\n') };
    }
    // Three-way merge from the newest common ancestor.
    const oursHist = new Set(this.history(r, ours).map((c) => c.id));
    const base = this.history(r, theirs).find((c) => oursHist.has(c.id));
    const baseTree = base?.tree ?? new Map<string, string>();
    const result: Tree = new Map();
    const conflicts = new Set<string>();
    const lines: string[] = [];
    for (const p of [...new Set([...baseTree.keys(), ...oursTree.keys(), ...theirsTree.keys()])].sort()) {
      const o = baseTree.get(p);
      const a = oursTree.get(p);
      const b = theirsTree.get(p);
      if (a === b) { if (a !== undefined) result.set(p, a); continue; }
      if (a === o) { if (b !== undefined) result.set(p, b); continue; }
      if (b === o) { if (a !== undefined) result.set(p, a); continue; }
      if (a === undefined || b === undefined) {
        conflicts.add(p);
        result.set(p, a ?? b!);
        lines.push(`CONFLICT (modify/delete): ${p} deleted in ${a === undefined ? 'HEAD' : label} and modified in ${a === undefined ? label : 'HEAD'}.`);
        continue;
      }
      lines.push(`Auto-merging ${p}`);
      const m = mergeText(o ?? '', a, b, label);
      result.set(p, m.text);
      if (m.conflict) { conflicts.add(p); lines.push(`CONFLICT (content): Merge conflict in ${p}`); }
    }
    this.writeTree(r, oursTree, result);
    r.index = new Map([...result].map(([p, c]) => [p, conflicts.has(p) ? (oursTree.get(p) ?? c) : c] as [string, string]));
    if (conflicts.size) {
      r.merging = { theirs, branch: label, conflicts };
      lines.push('Automatic merge failed; fix conflicts and then commit the result.');
      return { stdout: lines.join('\n'), failed: true };
    }
    r.merging = { theirs, branch: label, conflicts };
    const c = this.commit(r, ['-m', `Merge branch '${label}'`]);
    lines.push(`Merge made by the 'ort' strategy.`);
    return { stdout: [...lines, c.stdout.split('\n')[0]!].join('\n') };
  }

  private remote(r: Repo, args: string[]): GitOut {
    const [cmd, name, url] = args;
    if (cmd === undefined) return { stdout: [...r.remotes.keys()].join('\n') };
    if (cmd === '-v') return { stdout: [...r.remotes].flatMap(([n, rem]) => [`${n}\t${rem.url} (fetch)`, `${n}\t${rem.url} (push)`]).join('\n') };
    if (cmd === 'add') {
      if (!name || !url) return { stdout: '', stderr: 'usage: git remote add <name> <url>' };
      if (r.remotes.has(name)) return { stdout: '', stderr: `error: remote ${name} already exists.` };
      r.remotes.set(name, { url, branches: new Map() });
      return { stdout: '' };
    }
    if (cmd === 'remove' || cmd === 'rm') {
      if (!name || !r.remotes.delete(name)) return { stdout: '', stderr: `error: No such remote: '${name ?? ''}'` };
      return { stdout: '' };
    }
    return { stdout: '', stderr: `error: unknown subcommand: ${cmd}` };
  }

  private push(r: Repo, args: string[]): GitOut {
    const words = args.filter((a) => !a.startsWith('-'));
    const setUp = args.includes('-u') || args.includes('--set-upstream');
    let [rn, branch] = words;
    if (!rn) {
      const up = r.upstream.get(r.head);
      if (!up) return { stdout: '', stderr: `fatal: The current branch ${r.head} has no upstream branch.\nTo push the current branch and set the remote as upstream, use\n\n    git push -u origin ${r.head}` };
      [rn, branch] = up.split('/') as [string, string];
    }
    branch ??= r.head;
    const rem = r.remotes.get(rn);
    if (!rem) return { stdout: '', stderr: `fatal: '${rn}' does not appear to be a git repository\nfatal: Could not read from remote repository.` };
    const local = r.branches.get(branch);
    if (!local) return { stdout: '', stderr: `error: src refspec ${branch} does not match any` };
    const remoteId = rem.branches.get(branch);
    const out = [`To ${rem.url}`];
    if (remoteId && !this.isAncestor(r, remoteId, local)) return { stdout: '', stderr: `${out[0]}\n ! [rejected]        ${branch} -> ${branch} (fetch first)\nerror: failed to push some refs to '${rem.url}'\nhint: Updates were rejected because the remote contains work that you do not have locally. Pull first.` };
    if (remoteId === local) return { stdout: 'Everything up-to-date' };
    out.push(remoteId ? `   ${remoteId}..${local}  ${branch} -> ${branch}` : ` * [new branch]      ${branch} -> ${branch}`);
    rem.branches.set(branch, local);
    if (setUp) { r.upstream.set(branch, `${rn}/${branch}`); out.push(`branch '${branch}' set up to track '${rn}/${branch}'.`); }
    return { stdout: out.join('\n') };
  }

  private pull(r: Repo, args: string[]): GitOut {
    const words = args.filter((a) => !a.startsWith('-'));
    let [rn, branch] = words;
    if (!rn) {
      const up = r.upstream.get(r.head);
      if (!up) return { stdout: '', stderr: 'There is no tracking information for the current branch.\nPlease specify which branch you want to merge with: git pull origin <branch>' };
      [rn, branch] = up.split('/') as [string, string];
    }
    branch ??= r.head;
    const rem = r.remotes.get(rn);
    if (!rem) return { stdout: '', stderr: `fatal: '${rn}' does not appear to be a git repository` };
    const id = rem.branches.get(branch);
    if (!id) return { stdout: '', stderr: `fatal: couldn't find remote ref ${branch}` };
    return this.mergeCommit(r, id, `${rn}/${branch}`);
  }

  /**
   * For mission setup only: a teammate pushes a commit to the simulated remote.
   * `files` are written on top of the remote branch's latest snapshot.
   */
  remoteCommit(r: Repo, rn: string, branch: string, message: string, files: Record<string, string>): void {
    const rem = r.remotes.get(rn);
    if (!rem) throw new VfsError(`no remote ${rn}`);
    const parent = rem.branches.get(branch);
    const tree = new Map(parent ? r.commits.get(parent)!.tree : []);
    for (const [p, c] of Object.entries(files)) tree.set(p, c);
    const c: Commit = { id: this.newId(message), parents: parent ? [parent] : [], message, tree, seq: this.seq };
    r.commits.set(c.id, c);
    rem.branches.set(branch, c.id);
  }
}

export const GIT_HELP = [
  'usage: git <command> [<args>]   (simulated, offline)',
  '',
  '  init                      Create an empty repository here',
  '  status                    Show what changed',
  '  add <file>... | add .     Stage changes for the next commit',
  '  rm [--cached] <file>      Stop tracking a file (and delete it)',
  '  commit -m "message"       Save the staged snapshot (-a: stage tracked files first)',
  '  log [--oneline]           Show the history',
  '  diff [--staged]           Show changes, line by line',
  '  restore [--staged] <file> Discard changes (or unstage)',
  '  branch [-d] [name]        List, create or delete branches',
  '  switch [-c] <branch>      Move to a branch (-c: create it)',
  '  checkout [-b] <branch>    Older way to switch (-b: create it)',
  '  merge <branch> | --abort  Bring another branch\'s commits into this one',
  '  remote add <name> <url>   Name a shared copy of the repository',
  '  push [-u] <remote> <br>   Send your commits to the remote',
  '  pull [<remote> <br>]      Fetch and merge the remote\'s commits',
].join('\n');
