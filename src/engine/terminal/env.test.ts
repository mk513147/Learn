import { describe, expect, it } from 'vitest';
import { checkObjective } from './objectives';
import { Shell } from './shell';
import { VirtualFileSystem } from './vfs';

const make = () => new Shell(VirtualFileSystem.from({ '/home/learner/': '' }, '/home/learner'), '/home/learner');
const out = (sh: Shell, cmd: string) => sh.execute(cmd).lines.map((l) => l.text).join('\n');

describe('shell variables and the environment', () => {
  it('expands $NAME and ${NAME}, in double quotes but not in single quotes', () => {
    const sh = make();
    expect(out(sh, 'echo $HOME')).toBe('/home/learner');
    sh.execute('GREETING=hello');
    expect(out(sh, 'echo "$GREETING, ${USER}!"')).toBe('hello, learner!');
    expect(out(sh, "echo '$GREETING'")).toBe('$GREETING');
    expect(out(sh, 'echo cost: \\$5')).toBe('cost: $5');
    expect(out(sh, 'echo [$MISSING]')).toBe('[]');
  });

  it('a plain NAME=value is a shell variable; export puts it in the environment', () => {
    const sh = make();
    sh.execute('PORT=3000');
    expect(out(sh, 'echo $PORT')).toBe('3000');
    expect(out(sh, 'printenv PORT')).toBe('');
    expect(sh.log.at(-1)!.ok).toBe(false);
    expect(checkObjective({ id: 'x', text: 'x', check: 'envVar', name: 'PORT', exported: true }, sh)).toBe(false);
    sh.execute('export PORT');
    expect(out(sh, 'printenv PORT')).toBe('3000');
    sh.execute('export NODE_ENV=production');
    expect(out(sh, 'env')).toMatch(/^NODE_ENV=production$/m);
    expect(checkObjective({ id: 'x', text: 'x', check: 'envVar', name: 'NODE_ENV', equals: 'production', exported: true }, sh)).toBe(true);
    sh.execute('unset PORT');
    expect(out(sh, 'echo [$PORT]')).toBe('[]');
  });

  it('NAME=value before a command applies to that command only', () => {
    const sh = make();
    expect(out(sh, 'PORT=4000 printenv PORT')).toBe('4000');
    expect(out(sh, 'printenv PORT')).toBe('');
    expect(out(sh, 'echo [$PORT]')).toBe('[]');
  });

  it('variables work in redirections and file content', () => {
    const sh = make();
    sh.execute('export DB=notes');
    sh.execute('echo "DATABASE_URL=postgres://localhost/$DB" > .env');
    expect(out(sh, 'cat .env')).toBe('DATABASE_URL=postgres://localhost/notes');
  });

  it('rejects invalid names', () => {
    expect(out(make(), 'export 1X=2')).toMatch(/not a valid identifier/);
  });
});
