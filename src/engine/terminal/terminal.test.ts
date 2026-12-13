import { describe, expect, it } from 'vitest';
import { getActivity } from '../../content/registry';
import type { TerminalActivity } from '../../content/types';
import { checkAll } from './objectives';
import { Shell, tokenize } from './shell';
import { VirtualFileSystem } from './vfs';

const make = () =>
  new Shell(
    VirtualFileSystem.from({ '/home/learner/': '', '/home/learner/a.txt': 'alpha\nbeta\nGamma\n', '/home/learner/docs/': '' }, '/home/learner'),
    '/home/learner',
  );
const out = (sh: Shell, cmd: string) => sh.execute(cmd).lines.map((l) => l.text).join('\n');

describe('tokenizer', () => {
  it('respects quotes and operators', () => {
    expect(tokenize(`echo "hello world" > 'my file.txt'`)).toEqual([
      { type: 'word', value: 'echo' },
      { type: 'word', value: 'hello world' },
      { type: 'op', value: '>' },
      { type: 'word', value: 'my file.txt' },
    ]);
  });
  it('reports unterminated quotes as a friendly error', () => {
    expect(out(make(), 'echo "oops')).toMatch(/unterminated double quote/);
  });
});

describe('navigation and path safety', () => {
  it('pwd, cd, ~ and ..', () => {
    const sh = make();
    expect(out(sh, 'pwd')).toBe('/home/learner');
    sh.execute('cd docs');
    expect(sh.cwd).toBe('/home/learner/docs');
    sh.execute('cd ..');
    expect(sh.cwd).toBe('/home/learner');
    sh.execute('cd /');
    sh.execute('cd ~');
    expect(sh.cwd).toBe('/home/learner');
  });

  it('clamps traversal above the root instead of escaping', () => {
    const sh = make();
    sh.execute('cd ../../../../../../..');
    expect(sh.cwd).toBe('/');
    expect(sh.fs.resolve('/../../etc/../home', '/')).toBe('/home');
  });

  it('cannot read anything outside the virtual filesystem', () => {
    const sh = make();
    expect(out(sh, 'cat ../../../../Windows/System32/drivers/etc/hosts')).toMatch(/No such file/);
    expect(out(sh, 'cat C:\\Windows\\win.ini')).toMatch(/No such file/);
  });

  it('rejects NUL bytes and overly long paths', () => {
    const sh = make();
    expect(out(sh, 'cat a\0b')).toMatch(/invalid path/);
    expect(out(sh, `cat ${'a/'.repeat(600)}`)).toMatch(/path too long/);
  });

  it('refuses to remove the root', () => {
    expect(out(make(), 'rm -r /')).toMatch(/dangerous/);
  });
});

describe('file commands', () => {
  it('mkdir -p, touch, echo redirection, cat', () => {
    const sh = make();
    sh.execute('mkdir -p proj/src/lib');
    expect(sh.fs.isDir('/home/learner/proj/src/lib')).toBe(true);
    sh.execute('echo "line one" > proj/notes.txt');
    sh.execute('echo "line two" >> proj/notes.txt');
    expect(out(sh, 'cat proj/notes.txt')).toBe('line one\nline two');
    sh.execute('touch proj/empty.txt');
    expect(sh.fs.isFile('/home/learner/proj/empty.txt')).toBe(true);
  });

  it('mkdir without -p fails for missing parents with a helpful error', () => {
    expect(out(make(), 'mkdir x/y/z')).toMatch(/No such file or directory/);
  });

  it('grep with -i and -n, and pipes', () => {
    const sh = make();
    expect(out(sh, 'grep -i gamma a.txt')).toBe('Gamma');
    expect(out(sh, 'grep -n beta a.txt')).toBe('2:beta');
    expect(out(sh, 'cat a.txt | grep a | wc -l')).toBe('3');
  });

  it('rm, mv, cp', () => {
    const sh = make();
    sh.execute('cp a.txt docs');
    expect(sh.fs.isFile('/home/learner/docs/a.txt')).toBe(true);
    sh.execute('mv a.txt b.txt');
    expect(sh.fs.isFile('/home/learner/b.txt')).toBe(true);
    expect(out(sh, 'rm docs')).toMatch(/Is a directory/);
    sh.execute('rm -r docs');
    expect(sh.fs.stat('/home/learner/docs', '/')).toBeUndefined();
  });

  it('&& stops after a failure, ; does not', () => {
    const sh = make();
    sh.execute('cd nowhere && mkdir should-not-exist');
    expect(sh.fs.isDir('/home/learner/should-not-exist')).toBe(false);
    sh.execute('cd nowhere ; mkdir should-exist');
    expect(sh.fs.isDir('/home/learner/should-exist')).toBe(true);
  });

  it('gives guidance for unsupported or Windows commands', () => {
    const sh = make();
    expect(out(sh, 'curl http://example.com')).toMatch(/offline/);
    expect(out(sh, 'dir')).toMatch(/Windows command/);
    expect(out(sh, 'frobnicate')).toMatch(/command not found/);
    expect(out(sh, 'constructor')).toMatch(/command not found/); // no prototype lookups
  });

  it('enforces file size limits', () => {
    const sh = make();
    sh.execute(`echo ${'x'.repeat(1900)} > big.txt`);
    for (let i = 0; i < 60; i++) sh.execute(`cat big.txt >> big2.txt`);
    expect(out(sh, `cat big.txt >> big2.txt`)).toMatch(/File too large/);
  });

  it('records history', () => {
    const sh = make();
    sh.execute('pwd');
    sh.execute('ls');
    expect(out(sh, 'history')).toMatch(/1 {2}pwd\n\s+2 {2}ls/);
  });
});

describe('mission objectives', () => {
  it('the command-line mission can be completed with real commands', () => {
    const activity = getActivity('ops.command-line', 'project-setup') as TerminalActivity;
    const sh = new Shell(VirtualFileSystem.from(activity.filesystem, '/home/learner'), activity.startDirectory);
    expect(Object.values(checkAll(activity.objectives, sh)).some(Boolean)).toBe(false);
    for (const cmd of [
      'pwd',
      'mkdir -p projects/odyssey/src',
      'echo "Code Odyssey" > projects/odyssey/README.md',
      'grep PORT config/app.env',
      'rm tmp/old-build.log',
      'cd projects/odyssey',
    ]) sh.execute(cmd);
    expect(checkAll(activity.objectives, sh)).toEqual({ ob1: true, ob2: true, ob3: true, ob4: true, ob5: true, ob6: true });
  });
});
