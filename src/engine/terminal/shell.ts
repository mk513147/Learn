import { GIT_HELP, GitSim } from './git';
import { VfsError, VirtualFileSystem } from './vfs';

/**
 * A safe, simulated POSIX-like shell. It parses a command line into tokens
 * (respecting quotes), supports pipes, `>`/`>>` redirection, `&&` and `;`,
 * and dispatches to an allowlist of commands implemented in TypeScript.
 * Nothing here ever reaches a real operating-system shell.
 */

export type LineKind = 'out' | 'err' | 'info';
export interface OutputLine {
  text: string;
  kind: LineKind;
}
export interface ExecResult {
  lines: OutputLine[];
  clear: boolean;
}
export interface CommandRecord {
  /** Command name (first word). */
  name: string;
  line: string;
  /** Combined stdout of the command (after pipes). */
  output: string;
  ok: boolean;
}

type Token = { type: 'word'; value: string } | { type: 'op'; value: '|' | '>' | '>>' | '&&' | ';' };

export class ParseError extends Error {}

const MAX_INPUT = 2000;
const MAX_OUTPUT_LINES = 500;

/** Looks up a variable for `$NAME` / `${NAME}` expansion. */
export type VarLookup = (name: string) => string | undefined;

/** Expands $NAME and ${NAME} in `text` (used outside quotes and inside double quotes). */
function expandVars(text: string, lookup: VarLookup): string {
  return text.replace(/\$\{([A-Za-z_][A-Za-z0-9_]*)\}|\$([A-Za-z_][A-Za-z0-9_]*)/g, (_m, braced?: string, bare?: string) => lookup((braced ?? bare)!) ?? '');
}

export function tokenize(input: string, lookup?: VarLookup): Token[] {
  if (input.length > MAX_INPUT) throw new ParseError('command too long');
  const tokens: Token[] = [];
  let i = 0;
  let current = '';
  let inWord = false;
  const push = () => {
    if (inWord) tokens.push({ type: 'word', value: current });
    current = '';
    inWord = false;
  };
  while (i < input.length) {
    const ch = input[i]!;
    if (ch === "'" || ch === '"') {
      const close = input.indexOf(ch, i + 1);
      if (close === -1) throw new ParseError(`unterminated ${ch === '"' ? 'double' : 'single'} quote`);
      const inner = input.slice(i + 1, close);
      // Like a real shell: variables expand inside "double" quotes, never inside 'single' ones.
      current += ch === '"' && lookup ? expandVars(inner, lookup) : inner;
      inWord = true;
      i = close + 1;
    } else if (ch === '$' && lookup && /^(\{[A-Za-z_]|[A-Za-z_])/.test(input.slice(i + 1))) {
      const m = /^\$(\{[A-Za-z_][A-Za-z0-9_]*\}|[A-Za-z_][A-Za-z0-9_]*)/.exec(input.slice(i));
      if (!m) throw new ParseError('bad substitution');
      const value = expandVars(m[0], lookup);
      current += value;
      if (value) inWord = true;
      i += m[0].length;
    } else if (ch === '\\' && i + 1 < input.length) {
      current += input[i + 1];
      inWord = true;
      i += 2;
    } else if (ch === ' ' || ch === '\t') {
      push();
      i += 1;
    } else if (ch === '|' || ch === ';') {
      push();
      tokens.push({ type: 'op', value: ch });
      i += 1;
    } else if (ch === '&' && input[i + 1] === '&') {
      push();
      tokens.push({ type: 'op', value: '&&' });
      i += 2;
    } else if (ch === '>') {
      push();
      if (input[i + 1] === '>') {
        tokens.push({ type: 'op', value: '>>' });
        i += 2;
      } else {
        tokens.push({ type: 'op', value: '>' });
        i += 1;
      }
    } else {
      current += ch;
      inWord = true;
      i += 1;
    }
  }
  push();
  return tokens;
}

interface CommandCall {
  argv: string[];
}
interface Pipeline {
  commands: CommandCall[];
  redirect?: { mode: '>' | '>>'; target: string };
  /** Operator that joins this pipeline to the next one. */
  joiner?: '&&' | ';';
}

export function parse(tokens: Token[]): Pipeline[] {
  const pipelines: Pipeline[] = [];
  let pipeline: Pipeline = { commands: [] };
  let argv: string[] = [];
  const endCommand = () => {
    if (argv.length === 0) throw new ParseError('syntax error: missing command');
    pipeline.commands.push({ argv });
    argv = [];
  };
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]!;
    if (t.type === 'word') {
      if (pipeline.redirect) throw new ParseError('syntax error: unexpected word after redirection target');
      argv.push(t.value);
    } else if (t.value === '|') {
      endCommand();
    } else if (t.value === '>' || t.value === '>>') {
      const target = tokens[i + 1];
      if (!target || target.type !== 'word') throw new ParseError(`syntax error near '${t.value}'`);
      endCommand();
      pipeline.redirect = { mode: t.value, target: target.value };
      i += 1;
    } else {
      if (!pipeline.redirect) endCommand();
      pipeline.joiner = t.value;
      pipelines.push(pipeline);
      pipeline = { commands: [] };
    }
  }
  if (argv.length) endCommand();
  if (pipeline.commands.length) pipelines.push(pipeline);
  else if (pipelines.length && pipelines[pipelines.length - 1]!.joiner === '&&') throw new ParseError("syntax error: expected a command after '&&'");
  return pipelines;
}

interface Ctx {
  fs: VirtualFileSystem;
  cwd: string;
  history: string[];
  git: GitSim;
  /** True while a mission's hidden setup commands run. */
  setup: boolean;
  /** Shell variables (set with NAME=value). */
  vars: Map<string, string>;
  /** Exported environment variables: what programs such as printenv see. */
  env: Map<string, string>;
}

type CommandFn = (args: string[], stdin: string | undefined, ctx: Ctx) => { stdout: string; stderr?: string; clear?: boolean; failed?: boolean };

const fail = (msg: string) => ({ stdout: '', stderr: msg });
const VAR_NAME = /^[A-Za-z_][A-Za-z0-9_]*$/;

function flags(args: string[]): { flags: Set<string>; rest: string[] } {
  const f = new Set<string>();
  const rest: string[] = [];
  for (const a of args) {
    if (a.startsWith('-') && a.length > 1 && !/^-\d+$/.test(a)) for (const c of a.slice(1)) f.add(c);
    else rest.push(a);
  }
  return { flags: f, rest };
}

export const HELP: Record<string, string> = {
  help: 'help                 Show this list',
  pwd: 'pwd                  Print the current directory',
  ls: 'ls [-l] [-a] [path]  List directory contents',
  cd: 'cd [path]            Change directory (~ = home, .. = parent)',
  mkdir: 'mkdir [-p] dir...    Create directories (-p: create parents)',
  touch: 'touch file...        Create empty files',
  cat: 'cat file...          Print file contents',
  echo: 'echo text            Print text (use > or >> to write files)',
  grep: 'grep [-i] [-n] pattern [file...]  Print matching lines',
  head: 'head [-n N] file     First N lines (default 10)',
  tail: 'tail [-n N] file     Last N lines (default 10)',
  wc: 'wc [-l] file         Count lines, words, characters',
  rm: 'rm [-r] path...      Remove files (-r: directories)',
  rmdir: 'rmdir dir            Remove an empty directory',
  cp: 'cp src dest          Copy a file',
  mv: 'mv src dest          Move or rename',
  tree: 'tree [path]          Show a directory tree',
  history: 'history              Show previous commands',
  clear: 'clear                Clear the screen',
  whoami: 'whoami               Print the current user',
  export: 'export NAME=value    Set an environment variable',
  printenv: 'printenv [NAME]      Print environment variables (also: env)',
  unset: 'unset NAME           Remove a variable',
  git: 'git <command>        Simulated Git (type: git help)',
};

const commands: Record<string, CommandFn> = {
  help: () => ({ stdout: ['Available commands (simulated, safe):', ...Object.values(HELP).map((h) => '  ' + h), '', 'Also supported: pipes (|), redirection (> >>), && and ;'].join('\n') }),
  pwd: (_a, _s, ctx) => ({ stdout: ctx.cwd }),
  export: (args, _s, ctx) => {
    if (!args.length) return { stdout: [...ctx.env].sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `declare -x ${k}="${v}"`).join('\n') };
    for (const a of args) {
      const eq = a.indexOf('=');
      const name = eq === -1 ? a : a.slice(0, eq);
      if (!VAR_NAME.test(name)) return fail(`export: '${a}': not a valid identifier`);
      const value = eq === -1 ? ctx.vars.get(name) : a.slice(eq + 1);
      if (value === undefined) continue;
      ctx.vars.set(name, value);
      ctx.env.set(name, value);
    }
    return { stdout: '' };
  },
  unset: (args, _s, ctx) => {
    for (const a of args) { ctx.vars.delete(a); ctx.env.delete(a); }
    return { stdout: '' };
  },
  printenv: (args, _s, ctx) => {
    if (!args.length) return { stdout: [...ctx.env].sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `${k}=${v}`).join('\n') };
    const found = args.map((a) => ctx.env.get(a)).filter((v): v is string => v !== undefined);
    return found.length === args.length ? { stdout: found.join('\n') } : { stdout: found.join('\n'), failed: true };
  },
  env: (_args, s, ctx) => commands.printenv!([], s, ctx),
  git: (args, _s, ctx) => (args[0] === 'help' || args.length === 0 ? { stdout: GIT_HELP } : ctx.git.run(args, ctx.cwd)),
  /** Setup only: a teammate pushes a commit to the simulated remote. teammate-push <remote> <branch> <message> <path>=<content>... */
  'teammate-push': (args, _s, ctx) => {
    const repo = ctx.git.repoAt(ctx.cwd);
    if (!ctx.setup || !repo) return fail('teammate-push: command not found');
    const [remote, branch, message, ...files] = args;
    if (!remote || !branch || !message) return fail('usage: teammate-push <remote> <branch> <message> <path>=<content>...');
    ctx.git.remoteCommit(repo, remote, branch, message, Object.fromEntries(files.map((x) => [x.slice(0, x.indexOf('=')), x.slice(x.indexOf('=') + 1).replace(/\\n/g, '\n').replace(/([^\n])$/, '$1\n')])));
    return { stdout: '' };
  },
  whoami: () => ({ stdout: 'learner' }),
  clear: () => ({ stdout: '', clear: true }),
  history: (_a, _s, ctx) => ({ stdout: ctx.history.map((h, i) => `${String(i + 1).padStart(4)}  ${h}`).join('\n') }),
  echo: (args) => ({ stdout: args.join(' ') }),
  ls: (args, _s, ctx) => {
    const { flags: f, rest } = flags(args);
    const targets = rest.length ? rest : ['.'];
    const out: string[] = [];
    for (const t of targets) {
      let entries = ctx.fs.list(t, ctx.cwd);
      if (!f.has('a')) entries = entries.filter((e) => !e.name.startsWith('.'));
      if (targets.length > 1) out.push(`${t}:`);
      if (f.has('l')) out.push(...entries.map((e) => `${e.type === 'dir' ? 'drwxr-xr-x' : '-rw-r--r--'}  learner  ${String(e.size).padStart(6)}  ${e.name}${e.type === 'dir' ? '/' : ''}`));
      else if (entries.length) out.push(entries.map((e) => e.name + (e.type === 'dir' ? '/' : '')).join('  '));
    }
    return { stdout: out.join('\n') };
  },
  cd: (args, _s, ctx) => {
    const target = args[0] ?? '~';
    if (args.length > 1) return fail('cd: too many arguments');
    const abs = ctx.fs.resolve(target, ctx.cwd);
    const node = ctx.fs.stat(abs, '/');
    if (!node) return fail(`cd: ${target}: No such file or directory`);
    if (node.type !== 'dir') return fail(`cd: ${target}: Not a directory`);
    ctx.cwd = abs;
    return { stdout: '' };
  },
  mkdir: (args, _s, ctx) => {
    const { flags: f, rest } = flags(args);
    if (!rest.length) return fail('mkdir: missing operand');
    for (const d of rest) ctx.fs.mkdir(d, ctx.cwd, f.has('p'));
    return { stdout: '' };
  },
  touch: (args, _s, ctx) => {
    if (!args.length) return fail('touch: missing file operand');
    for (const f of args) ctx.fs.touch(f, ctx.cwd);
    return { stdout: '' };
  },
  cat: (args, stdin, ctx) => {
    if (!args.length) return { stdout: stdin ?? '' };
    return { stdout: args.map((f) => ctx.fs.readFile(f, ctx.cwd)).join('').replace(/\n$/, '') };
  },
  grep: (args, stdin, ctx) => {
    const { flags: f, rest } = flags(args);
    const [pattern, ...files] = rest;
    if (pattern === undefined) return fail('grep: missing pattern. Usage: grep [-i] [-n] pattern [file...]');
    const needle = f.has('i') ? pattern.toLowerCase() : pattern;
    const sources = files.length ? files.map((file) => ({ file, text: ctx.fs.readFile(file, ctx.cwd) })) : [{ file: '', text: stdin ?? '' }];
    const out: string[] = [];
    for (const { file, text } of sources) {
      text.split('\n').forEach((line, i) => {
        const hay = f.has('i') ? line.toLowerCase() : line;
        if (line !== '' && hay.includes(needle)) out.push(`${files.length > 1 ? file + ':' : ''}${f.has('n') ? i + 1 + ':' : ''}${line}`);
      });
    }
    return { stdout: out.join('\n') };
  },
  head: (args, stdin, ctx) => headTail(args, stdin, ctx, 'head'),
  tail: (args, stdin, ctx) => headTail(args, stdin, ctx, 'tail'),
  wc: (args, stdin, ctx) => {
    const { flags: f, rest } = flags(args);
    const text = rest.length ? ctx.fs.readFile(rest[0]!, ctx.cwd) : stdin ?? '';
    const lines = text === '' ? 0 : text.replace(/\n$/, '').split('\n').length;
    if (f.has('l')) return { stdout: `${lines}${rest[0] ? ' ' + rest[0] : ''}` };
    const words = text.split(/\s+/).filter(Boolean).length;
    return { stdout: `${lines} ${words} ${text.length}${rest[0] ? ' ' + rest[0] : ''}` };
  },
  rm: (args, _s, ctx) => {
    const { flags: f, rest } = flags(args);
    if (!rest.length) return fail('rm: missing operand');
    for (const p of rest) ctx.fs.remove(p, ctx.cwd, f.has('r') || f.has('R'));
    return { stdout: '' };
  },
  rmdir: (args, _s, ctx) => {
    if (!args.length) return fail('rmdir: missing operand');
    for (const p of args) ctx.fs.removeEmptyDir(p, ctx.cwd);
    return { stdout: '' };
  },
  cp: (args, _s, ctx) => {
    if (args.length !== 2) return fail('cp: usage: cp source destination');
    ctx.fs.copy(args[0]!, args[1]!, ctx.cwd);
    return { stdout: '' };
  },
  mv: (args, _s, ctx) => {
    if (args.length !== 2) return fail('mv: usage: mv source destination');
    ctx.fs.move(args[0]!, args[1]!, ctx.cwd);
    return { stdout: '' };
  },
  tree: (args, _s, ctx) => ({ stdout: ctx.fs.tree(args[0] ?? '.', ctx.cwd).join('\n') }),
};

function headTail(args: string[], stdin: string | undefined, ctx: Ctx, which: 'head' | 'tail') {
  let n = 10;
  const rest: string[] = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i]!;
    if (a === '-n') {
      n = Number(args[++i]);
      if (!Number.isInteger(n) || n < 0) return fail(`${which}: invalid number of lines`);
    } else if (/^-\d+$/.test(a)) n = Number(a.slice(1));
    else rest.push(a);
  }
  const text = rest.length ? ctx.fs.readFile(rest[0]!, ctx.cwd) : stdin ?? '';
  const lines = text.replace(/\n$/, '').split('\n');
  return { stdout: (which === 'head' ? lines.slice(0, n) : lines.slice(-n)).join('\n') };
}

/** Commands learners often try that exist in real shells but not here. */
const NOT_SIMULATED: Record<string, string> = {
  sudo: 'sudo is not needed (or available) in this sandbox — you already own every file here.',
  node: 'node is not available in the Linux simulator. Use the Code Lab to run JavaScript.',
  npm: 'npm is not available in this mission. An npm simulator is planned.',
  curl: 'Networking commands are disabled: this terminal is fully offline and simulated.',
  wget: 'Networking commands are disabled: this terminal is fully offline and simulated.',
  ssh: 'Networking commands are disabled: this terminal is fully offline and simulated.',
  vim: 'Interactive editors are not simulated. Use: echo "text" > file',
  nano: 'Interactive editors are not simulated. Use: echo "text" > file',
  dir: "'dir' is a Windows command. On Linux use: ls",
  cls: "'cls' is a Windows command. On Linux use: clear",
  type: "To print a file on Linux use: cat file",
};

export class Shell {
  readonly history: string[] = [];
  readonly log: CommandRecord[] = [];
  private ctx: Ctx;

  constructor(readonly fs: VirtualFileSystem, cwd: string) {
    const env = new Map(Object.entries({ HOME: fs.home, USER: 'learner', SHELL: '/bin/odyssey-sh', PATH: '/usr/local/bin:/usr/bin:/bin', LANG: 'en_US.UTF-8' }));
    this.ctx = { fs, cwd: fs.resolve(cwd, '/'), history: this.history, git: new GitSim(fs), setup: false, vars: new Map(env), env };
  }

  get git(): GitSim {
    return this.ctx.git;
  }

  /** A variable's value: exported ones (environment) and plain shell variables. */
  variable(name: string): { value: string; exported: boolean } | undefined {
    const env = this.ctx.env.get(name);
    if (env !== undefined) return { value: env, exported: true };
    const v = this.ctx.vars.get(name);
    return v === undefined ? undefined : { value: v, exported: false };
  }

  /**
   * Runs a mission's setup commands out of sight (for example, to prepare a
   * Git repository with some history). They leave no history or log, so
   * objectives only count what the learner types. Throws if one fails.
   */
  runSetup(lines: readonly string[]): void {
    this.ctx.setup = true;
    try {
      for (const line of lines) {
        const before = this.log.length;
        const res = this.execute(line);
        const failed = this.log.slice(before).some((c) => !c.ok);
        if (failed) throw new Error(`setup command failed: ${line}\n${res.lines.map((l) => l.text).join('\n')}`);
      }
    } finally {
      this.ctx.setup = false;
      this.history.length = 0;
      this.log.length = 0;
    }
  }

  get cwd(): string {
    return this.ctx.cwd;
  }

  prompt(): string {
    const home = this.fs.home;
    const display = this.ctx.cwd === home ? '~' : this.ctx.cwd.startsWith(home + '/') ? '~' + this.ctx.cwd.slice(home.length) : this.ctx.cwd;
    return `learner@odyssey:${display}$`;
  }

  execute(line: string): ExecResult {
    const trimmed = line.trim();
    if (!trimmed) return { lines: [], clear: false };
    this.history.push(trimmed);
    if (this.history.length > 1000) this.history.shift();

    let pipelines: Pipeline[];
    try {
      pipelines = parse(tokenize(trimmed, (name) => (name === 'PWD' ? this.ctx.cwd : this.ctx.vars.get(name) ?? this.ctx.env.get(name))));
    } catch (e) {
      return { lines: [{ text: `odyssey-sh: ${(e as Error).message}`, kind: 'err' }], clear: false };
    }

    const lines: OutputLine[] = [];
    let clear = false;
    let lastOk = true;
    for (let pi = 0; pi < pipelines.length; pi++) {
      const prev = pipelines[pi - 1];
      if (prev?.joiner === '&&' && !lastOk) break;
      const p = pipelines[pi]!;
      const result = this.runPipeline(p);
      lastOk = result.ok;
      if (result.clear) {
        clear = true;
        lines.length = 0;
      }
      lines.push(...result.lines);
      this.log.push({ name: p.commands[0]?.argv[0] ?? '', line: trimmed, output: result.stdout, ok: result.ok });
    }
    if (lines.length > MAX_OUTPUT_LINES) {
      const dropped = lines.length - MAX_OUTPUT_LINES;
      lines.splice(MAX_OUTPUT_LINES);
      lines.push({ text: `… output truncated (${dropped} more lines)`, kind: 'info' });
    }
    return { lines, clear };
  }

  private runPipeline(p: Pipeline): { lines: OutputLine[]; stdout: string; ok: boolean; clear: boolean } {
    const lines: OutputLine[] = [];
    let stdin: string | undefined;
    let ok = true;
    let clear = false;
    for (const call of p.commands) {
      // Leading NAME=value words: alone they set shell variables; before a command they apply to that command only.
      const assignments: [string, string][] = [];
      let argv = call.argv;
      while (argv.length && /^[A-Za-z_][A-Za-z0-9_]*=/.test(argv[0]!)) {
        const a = argv[0]!;
        assignments.push([a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]);
        argv = argv.slice(1);
      }
      if (!argv.length) {
        for (const [k, v] of assignments) { this.ctx.vars.set(k, v); if (this.ctx.env.has(k)) this.ctx.env.set(k, v); }
        stdin = '';
        continue;
      }
      const [name, ...args] = argv as [string, ...string[]];
      const fn = Object.prototype.hasOwnProperty.call(commands, name) ? commands[name] : undefined;
      if (!fn) {
        const hint = Object.prototype.hasOwnProperty.call(NOT_SIMULATED, name) ? NOT_SIMULATED[name] : undefined;
        lines.push({ text: hint ? `${name}: ${hint}` : `${name}: command not found. Type 'help' to see available commands.`, kind: 'err' });
        return { lines, stdout: '', ok: false, clear };
      }
      try {
        const saved = new Map(this.ctx.env);
        for (const [k, v] of assignments) this.ctx.env.set(k, v);
        let r: ReturnType<CommandFn>;
        try {
          r = fn(args, stdin, this.ctx);
        } finally {
          if (assignments.length) this.ctx.env = saved;
        }
        if (r.clear) clear = true;
        if (r.stderr || r.failed) {
          if (r.stderr) lines.push({ text: r.stderr, kind: 'err' });
          ok = false;
        }
        stdin = r.stdout;
      } catch (e) {
        if (e instanceof VfsError) {
          lines.push({ text: `${name}: ${e.message}`, kind: 'err' });
          return { lines, stdout: '', ok: false, clear };
        }
        throw e;
      }
    }
    const stdout = stdin ?? '';
    if (p.redirect) {
      try {
        this.fs.writeFile(p.redirect.target, this.ctx.cwd, stdout + '\n', p.redirect.mode === '>>');
      } catch (e) {
        lines.push({ text: `odyssey-sh: ${(e as Error).message}`, kind: 'err' });
        ok = false;
      }
    } else if (stdout !== '') {
      lines.push(...stdout.split('\n').map((text) => ({ text, kind: 'out' as const })));
    }
    return { lines, stdout, ok, clear };
  }
}
