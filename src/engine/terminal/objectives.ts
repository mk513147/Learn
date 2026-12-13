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
  }
}

export function checkAll(objectives: TerminalObjective[], shell: Shell): Record<string, boolean> {
  return Object.fromEntries(objectives.map((o) => [o.id, checkObjective(o, shell)]));
}
