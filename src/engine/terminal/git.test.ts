import { describe, expect, it } from 'vitest';
import type { TerminalObjective } from '../../content/types';
import { lineDiff, mergeText } from './git';
import { checkObjective } from './objectives';
import { Shell } from './shell';
import { VirtualFileSystem } from './vfs';

const ROOT = '/home/learner/app';
const make = (files: Record<string, string> = {}) =>
  new Shell(VirtualFileSystem.from({ '/home/learner/': '', [`${ROOT}/`]: '', ...files }, '/home/learner'), ROOT);
const out = (sh: Shell, cmd: string) => sh.execute(cmd).lines.map((l) => l.text).join('\n');
const ok = (sh: Shell, cmd: string) => {
  const before = sh.log.length;
  const text = out(sh, cmd);
  expect(sh.log.slice(before).every((c) => c.ok), `${cmd}\n${text}`).toBe(true);
  return text;
};
type Check = TerminalObjective extends infer T ? (T extends unknown ? Omit<T, 'id' | 'text'> : never) : never;
const check = (sh: Shell, o: Check) => checkObjective({ id: 'x', text: 'x', ...o } as TerminalObjective, sh);

describe('git simulator: the basics', () => {
  it('refuses to work outside a repository', () => {
    const sh = make();
    expect(out(sh, 'git status')).toMatch(/not a git repository/);
  });

  it('init, add, commit, log and a clean status', () => {
    const sh = make({ [`${ROOT}/notes.txt`]: 'hello\n' });
    expect(ok(sh, 'git init')).toBe(`Initialized empty Git repository in ${ROOT}/.git/`);
    expect(sh.fs.isDir(`${ROOT}/.git`)).toBe(true);
    expect(ok(sh, 'git status')).toMatch(/No commits yet[\s\S]*Untracked files:[\s\S]*\tnotes\.txt/);
    ok(sh, 'git add notes.txt');
    expect(ok(sh, 'git status')).toMatch(/Changes to be committed:[\s\S]*new file:\s+notes\.txt/);
    expect(check(sh, { check: 'gitStaged', repo: ROOT, path: 'notes.txt' })).toBe(true);
    const commit = ok(sh, 'git commit -m "Add notes"');
    expect(commit).toMatch(/^\[main \(root-commit\) [0-9a-f]{7}\] Add notes\n 1 file changed, 1 insertion\(\+\)/);
    expect(ok(sh, 'git status')).toMatch(/nothing to commit, working tree clean/);
    expect(ok(sh, 'git log --oneline')).toMatch(/^[0-9a-f]{7} \(HEAD -> main\) Add notes$/);
    expect(check(sh, { check: 'gitCommits', repo: ROOT, atLeast: 1 })).toBe(true);
    expect(check(sh, { check: 'gitClean', repo: ROOT })).toBe(true);
    expect(check(sh, { check: 'gitLastMessage', repo: ROOT, includes: 'notes' })).toBe(true);
  });

  it('a commit with nothing staged fails, and so does a commit without -m', () => {
    const sh = make({ [`${ROOT}/a.txt`]: 'a\n' });
    ok(sh, 'git init');
    out(sh, 'git commit -m "empty"');
    expect(sh.log.at(-1)!.ok).toBe(false);
    ok(sh, 'git add .');
    expect(out(sh, 'git commit')).toMatch(/git commit -m/);
    expect(sh.log.at(-1)!.ok).toBe(false);
  });

  it('shows modified files, diffs them, and can restore or unstage them', () => {
    const sh = make({ [`${ROOT}/a.txt`]: 'one\ntwo\n' });
    ok(sh, 'git init');
    ok(sh, 'git add .');
    ok(sh, 'git commit -m first');
    ok(sh, 'echo three >> a.txt');
    expect(ok(sh, 'git status')).toMatch(/Changes not staged for commit:[\s\S]*modified:\s+a\.txt/);
    expect(ok(sh, 'git diff')).toContain('+three');
    ok(sh, 'git add a.txt');
    expect(ok(sh, 'git diff')).toBe('');
    expect(ok(sh, 'git diff --staged')).toContain('+three');
    ok(sh, 'git restore --staged a.txt');
    expect(ok(sh, 'git status')).toMatch(/Changes not staged/);
    ok(sh, 'git restore a.txt');
    expect(sh.fs.readFile(`${ROOT}/a.txt`, '/')).toBe('one\ntwo\n');
  });

  it('commit -a stages tracked files but not new ones', () => {
    const sh = make({ [`${ROOT}/a.txt`]: 'a\n' });
    ok(sh, 'git init && git add . && git commit -m first');
    ok(sh, 'echo b >> a.txt');
    ok(sh, 'echo new > b.txt');
    ok(sh, 'git commit -am second');
    expect(ok(sh, 'git status')).toMatch(/Untracked files:[\s\S]*b\.txt/);
  });

  it('git rm deletes and stages the deletion', () => {
    const sh = make({ [`${ROOT}/a.txt`]: 'a\n', [`${ROOT}/b.txt`]: 'b\n' });
    ok(sh, 'git init && git add . && git commit -m first');
    expect(ok(sh, 'git rm b.txt')).toBe("rm 'b.txt'");
    expect(sh.fs.isFile(`${ROOT}/b.txt`)).toBe(false);
    expect(ok(sh, 'git status')).toMatch(/deleted:\s+b\.txt/);
  });
});

describe('git simulator: .gitignore', () => {
  it('hides ignored files from status and from git add .', () => {
    const sh = make({
      [`${ROOT}/.gitignore`]: '# secrets and builds\n.env\nnode_modules/\n*.log\n/dist\n',
      [`${ROOT}/.env`]: 'API_KEY=abc\n',
      [`${ROOT}/app.js`]: 'run()\n',
      [`${ROOT}/debug.log`]: 'x\n',
      [`${ROOT}/node_modules/lib/index.js`]: 'x\n',
      [`${ROOT}/dist/app.js`]: 'x\n',
      [`${ROOT}/src/dist/keep.js`]: 'x\n',
    });
    ok(sh, 'git init');
    const status = ok(sh, 'git status');
    expect(status).toMatch(/\t\.gitignore\n\tapp\.js\n\tsrc\//);
    expect(status).not.toMatch(/\.env|debug\.log|node_modules|\tdist/);
    ok(sh, 'git add .');
    ok(sh, 'git commit -m first');
    expect(check(sh, { check: 'gitClean', repo: ROOT })).toBe(true);
    expect(out(sh, 'git add .env')).toMatch(/ignored by one of your \.gitignore files/);
    expect(sh.log.at(-1)!.ok).toBe(false);
  });

  it('does not ignore a file that is already tracked', () => {
    const sh = make({ [`${ROOT}/.env`]: 'A=1\n' });
    ok(sh, 'git init && git add . && git commit -m "Oops, committed .env"');
    ok(sh, 'echo .env > .gitignore && echo A=2 > .env');
    expect(ok(sh, 'git status')).toMatch(/modified:\s+\.env/);
    ok(sh, 'git rm --cached .env');
    expect(ok(sh, 'git status')).toMatch(/deleted:\s+\.env/);
    expect(sh.fs.isFile(`${ROOT}/.env`)).toBe(true);
  });
});

describe('git simulator: branches and merging', () => {
  const withHistory = () => {
    const sh = make({ [`${ROOT}/menu.txt`]: 'soup\nsalad\ncake\n' });
    ok(sh, 'git init && git add . && git commit -m "Add menu"');
    return sh;
  };

  it('creates, lists and switches branches; each branch keeps its own files', () => {
    const sh = withHistory();
    expect(ok(sh, 'git switch -c dessert')).toBe("Switched to a new branch 'dessert'");
    expect(ok(sh, 'git branch')).toBe('* dessert\n  main');
    ok(sh, 'echo pie > pie.txt && git add pie.txt && git commit -m "Add pie"');
    ok(sh, 'git switch main');
    expect(sh.fs.isFile(`${ROOT}/pie.txt`)).toBe(false);
    ok(sh, 'git checkout dessert');
    expect(sh.fs.isFile(`${ROOT}/pie.txt`)).toBe(true);
    expect(check(sh, { check: 'gitOnBranch', repo: ROOT, branch: 'dessert' })).toBe(true);
    expect(check(sh, { check: 'gitBranch', repo: ROOT, branch: 'main' })).toBe(true);
  });

  it('fast-forwards when main has not moved', () => {
    const sh = withHistory();
    ok(sh, 'git switch -c feature && echo tea >> menu.txt && git commit -am "Add tea"');
    ok(sh, 'git switch main');
    expect(check(sh, { check: 'gitMerged', repo: ROOT, branch: 'feature', into: 'main' })).toBe(false);
    expect(ok(sh, 'git merge feature')).toMatch(/Fast-forward/);
    expect(sh.fs.readFile(`${ROOT}/menu.txt`, '/')).toContain('tea');
    expect(check(sh, { check: 'gitMerged', repo: ROOT, branch: 'feature', into: 'main' })).toBe(true);
    expect(ok(sh, 'git merge feature')).toBe('Already up to date.');
  });

  it('merges changes to different lines of the same file without a conflict', () => {
    const sh = withHistory();
    ok(sh, 'git switch -c a');
    sh.fs.writeFile(`${ROOT}/menu.txt`, '/', 'tomato soup\nsalad\ncake\n');
    ok(sh, 'git commit -am "Better soup"');
    ok(sh, 'git switch main');
    sh.fs.writeFile(`${ROOT}/menu.txt`, '/', 'soup\nsalad\nchocolate cake\n');
    ok(sh, 'git commit -am "Better cake"');
    expect(ok(sh, 'git merge a')).toMatch(/Merge made by the 'ort' strategy/);
    expect(sh.fs.readFile(`${ROOT}/menu.txt`, '/')).toBe('tomato soup\nsalad\nchocolate cake\n');
    expect(ok(sh, 'git log')).toMatch(/Merge: [0-9a-f]{7} [0-9a-f]{7}/);
  });

  it('reports a conflict when both branches change the same line, and finishes after add + commit', () => {
    const sh = withHistory();
    ok(sh, 'git switch -c a');
    sh.fs.writeFile(`${ROOT}/menu.txt`, '/', 'soup\nsalad\nlemon cake\n');
    ok(sh, 'git commit -am "Lemon"');
    ok(sh, 'git switch main');
    sh.fs.writeFile(`${ROOT}/menu.txt`, '/', 'soup\nsalad\ncarrot cake\n');
    ok(sh, 'git commit -am "Carrot"');
    const merge = out(sh, 'git merge a');
    expect(sh.log.at(-1)!.ok).toBe(false);
    expect(merge).toMatch(/CONFLICT \(content\): Merge conflict in menu\.txt\nAutomatic merge failed/);
    expect(sh.fs.readFile(`${ROOT}/menu.txt`, '/')).toBe('soup\nsalad\n<<<<<<< HEAD\ncarrot cake\n=======\nlemon cake\n>>>>>>> a\n');
    expect(ok(sh, 'git status')).toMatch(/both modified:\s+menu\.txt/);
    expect(out(sh, 'git commit -m done')).toMatch(/unmerged files/);
    expect(check(sh, { check: 'gitClean', repo: ROOT })).toBe(false);
    sh.fs.writeFile(`${ROOT}/menu.txt`, '/', 'soup\nsalad\nlemon and carrot cake\n');
    ok(sh, 'git add menu.txt');
    expect(ok(sh, 'git commit -m "Merge cakes"')).toMatch(/^\[main [0-9a-f]{7}\] Merge cakes$/);
    expect(check(sh, { check: 'gitMerged', repo: ROOT, branch: 'a', into: 'main' })).toBe(true);
    expect(check(sh, { check: 'gitClean', repo: ROOT })).toBe(true);
  });

  it('merge --abort puts everything back', () => {
    const sh = withHistory();
    ok(sh, 'git switch -c a');
    sh.fs.writeFile(`${ROOT}/menu.txt`, '/', 'x\n');
    ok(sh, 'git commit -am x && git switch main');
    sh.fs.writeFile(`${ROOT}/menu.txt`, '/', 'y\n');
    ok(sh, 'git commit -am y');
    out(sh, 'git merge a');
    ok(sh, 'git merge --abort');
    expect(sh.fs.readFile(`${ROOT}/menu.txt`, '/')).toBe('y\n');
    expect(check(sh, { check: 'gitClean', repo: ROOT })).toBe(true);
  });

  it('refuses to switch when local changes would be overwritten, but carries them otherwise', () => {
    const sh = withHistory();
    ok(sh, 'git switch -c a && echo tea >> menu.txt && git commit -am tea && git switch main');
    ok(sh, 'echo coffee >> menu.txt');
    expect(out(sh, 'git switch a')).toMatch(/would be overwritten by checkout/);
    ok(sh, 'git restore menu.txt && echo hi > other.txt && git add other.txt');
    ok(sh, 'git switch a');
    expect(sh.fs.isFile(`${ROOT}/other.txt`)).toBe(true);
    expect(ok(sh, 'git status')).toMatch(/new file:\s+other\.txt/);
  });

  it('will not delete an unmerged branch with -d', () => {
    const sh = withHistory();
    ok(sh, 'git switch -c a && echo tea >> menu.txt && git commit -am tea && git switch main');
    expect(out(sh, 'git branch -d a')).toMatch(/not fully merged/);
    ok(sh, 'git merge a && git branch -d a');
    expect(check(sh, { check: 'gitBranch', repo: ROOT, branch: 'a' })).toBe(false);
  });
});

describe('git simulator: remotes', () => {
  it('pushes to a simulated remote, then pulls a teammate\'s commit', () => {
    const sh = make({ [`${ROOT}/a.txt`]: 'a\n' });
    ok(sh, 'git init && git add . && git commit -m first');
    expect(out(sh, 'git push')).toMatch(/has no upstream branch/);
    ok(sh, 'git remote add origin https://github.com/learner/app.git');
    expect(ok(sh, 'git remote -v')).toContain('origin\thttps://github.com/learner/app.git (push)');
    expect(ok(sh, 'git push -u origin main')).toMatch(/\* \[new branch\]\s+main -> main/);
    expect(check(sh, { check: 'gitPushed', repo: ROOT, branch: 'main' })).toBe(true);
    expect(ok(sh, 'git push')).toBe('Everything up-to-date');
    sh.runSetup(['teammate-push origin main "Add b" "b.txt=from a teammate"']);
    expect(check(sh, { check: 'gitPushed', repo: ROOT, branch: 'main' })).toBe(false);
    ok(sh, 'echo more >> a.txt && git commit -am mine');
    expect(out(sh, 'git push')).toMatch(/\[rejected\][\s\S]*Pull first/);
    expect(ok(sh, 'git pull')).toMatch(/Merge made by/);
    expect(sh.fs.readFile(`${ROOT}/b.txt`, '/')).toBe('from a teammate\n');
    ok(sh, 'git push');
    expect(check(sh, { check: 'gitPushed', repo: ROOT, branch: 'main' })).toBe(true);
  });
});

describe('mission setup', () => {
  it('runs out of sight and leaves no history', () => {
    const sh = make({ [`${ROOT}/a.txt`]: 'a\n' });
    sh.runSetup(['git init', 'git add .', 'git commit -m "Start"']);
    expect(sh.history).toEqual([]);
    expect(sh.log).toEqual([]);
    expect(check(sh, { check: 'gitCommits', repo: ROOT, atLeast: 1 })).toBe(true);
  });

  it('fails loudly when a setup command fails', () => {
    expect(() => make().runSetup(['git commit -m nope'])).toThrow(/setup command failed/);
  });

  it('teammate-push only works during setup', () => {
    const sh = make();
    ok(sh, 'git init');
    expect(out(sh, 'teammate-push origin main x a=b')).toMatch(/not found/);
  });
});

describe('diff and merge helpers', () => {
  it('lineDiff marks removed and added lines', () => {
    expect(lineDiff('a\nb\nc\n', 'a\nB\nc\n')).toEqual([' a', '-b', '+B', ' c']);
  });
  it('mergeText takes one-sided changes and marks two-sided ones', () => {
    expect(mergeText('1\n2\n3\n', 'one\n2\n3\n', '1\n2\nthree\n', 'x')).toEqual({ text: 'one\n2\nthree\n', conflict: false });
    expect(mergeText('1\n', 'a\n', 'b\n', 'x').conflict).toBe(true);
    expect(mergeText('1\n2\n', '1\n2\nadded\n', '1\n2\n', 'x')).toEqual({ text: '1\n2\nadded\n', conflict: false });
  });
});
