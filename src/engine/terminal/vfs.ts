/**
 * In-memory virtual filesystem for the terminal simulator.
 * Paths are always normalised and clamped to the virtual root, so
 * "../../../../etc" can never escape — there is no real filesystem behind it.
 */

export type VNode = { type: 'dir'; children: Map<string, VNode> } | { type: 'file'; content: string };

export const LIMITS = {
  maxPathLength: 1024,
  maxNameLength: 255,
  maxFileBytes: 100_000,
  maxNodes: 5_000,
};

export class VfsError extends Error {}

export class VirtualFileSystem {
  private root: VNode = { type: 'dir', children: new Map() };
  private nodeCount = 1;

  constructor(readonly home: string) {}

  /** Seed from a flat map: paths ending in '/' are directories. */
  static from(files: Record<string, string>, home: string): VirtualFileSystem {
    const fs = new VirtualFileSystem(home);
    for (const [path, content] of Object.entries(files)) {
      if (path.endsWith('/')) fs.mkdir(path, '/', true);
      else {
        const parent = path.slice(0, path.lastIndexOf('/')) || '/';
        fs.mkdir(parent, '/', true);
        fs.writeFile(path, '/', content);
      }
    }
    return fs;
  }

  /** Resolve `input` against `cwd` into a normalised absolute path. */
  resolve(input: string, cwd: string): string {
    if (input.length > LIMITS.maxPathLength) throw new VfsError('path too long');
    if (input.includes('\0')) throw new VfsError('invalid path');
    let path = input;
    if (path === '~' || path.startsWith('~/')) path = this.home + path.slice(1);
    const absolute = path.startsWith('/') ? path : `${cwd}/${path}`;
    const parts: string[] = [];
    for (const seg of absolute.split('/')) {
      if (seg === '' || seg === '.') continue;
      if (seg === '..') parts.pop(); // clamped: popping at root is a no-op
      else {
        if (seg.length > LIMITS.maxNameLength) throw new VfsError('file name too long');
        parts.push(seg);
      }
    }
    return '/' + parts.join('/');
  }

  private walk(abs: string): VNode | undefined {
    let node: VNode | undefined = this.root;
    for (const seg of abs.split('/').filter(Boolean)) {
      if (!node || node.type !== 'dir') return undefined;
      node = node.children.get(seg);
    }
    return node;
  }

  private parentOf(abs: string): { parent: VNode | undefined; name: string } {
    const idx = abs.lastIndexOf('/');
    const parentPath = abs.slice(0, idx) || '/';
    return { parent: this.walk(parentPath), name: abs.slice(idx + 1) };
  }

  stat(path: string, cwd: string): VNode | undefined {
    return this.walk(this.resolve(path, cwd));
  }

  isDir(path: string, cwd = '/'): boolean {
    return this.stat(path, cwd)?.type === 'dir';
  }

  isFile(path: string, cwd = '/'): boolean {
    return this.stat(path, cwd)?.type === 'file';
  }

  list(path: string, cwd: string): { name: string; type: 'dir' | 'file'; size: number }[] {
    const node = this.stat(path, cwd);
    if (!node) throw new VfsError(`cannot access '${path}': No such file or directory`);
    if (node.type === 'file') return [{ name: path.split('/').pop() ?? path, type: 'file', size: node.content.length }];
    return [...node.children.entries()]
      .map(([name, n]) => ({ name, type: n.type, size: n.type === 'file' ? n.content.length : 0 }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  mkdir(path: string, cwd: string, parents = false): void {
    const abs = this.resolve(path, cwd);
    if (abs === '/') {
      if (parents) return;
      throw new VfsError(`cannot create directory '/': File exists`);
    }
    const existing = this.walk(abs);
    if (existing) {
      if (parents && existing.type === 'dir') return;
      throw new VfsError(`cannot create directory '${path}': File exists`);
    }
    const { parent, name } = this.parentOf(abs);
    if (!parent) {
      if (!parents) throw new VfsError(`cannot create directory '${path}': No such file or directory`);
      this.mkdir(abs.slice(0, abs.lastIndexOf('/')) || '/', '/', true);
      return this.mkdir(abs, '/', false);
    }
    if (parent.type !== 'dir') throw new VfsError(`cannot create directory '${path}': Not a directory`);
    this.allocate();
    parent.children.set(name, { type: 'dir', children: new Map() });
  }

  readFile(path: string, cwd: string): string {
    const node = this.stat(path, cwd);
    if (!node) throw new VfsError(`${path}: No such file or directory`);
    if (node.type === 'dir') throw new VfsError(`${path}: Is a directory`);
    return node.content;
  }

  writeFile(path: string, cwd: string, content: string, append = false): void {
    const abs = this.resolve(path, cwd);
    const existing = this.walk(abs);
    if (existing?.type === 'dir') throw new VfsError(`${path}: Is a directory`);
    const next = append && existing?.type === 'file' ? existing.content + content : content;
    if (next.length > LIMITS.maxFileBytes) throw new VfsError(`${path}: File too large (simulator limit ${LIMITS.maxFileBytes} bytes)`);
    if (existing?.type === 'file') {
      existing.content = next;
      return;
    }
    const { parent, name } = this.parentOf(abs);
    if (!parent) throw new VfsError(`${path}: No such file or directory`);
    if (parent.type !== 'dir') throw new VfsError(`${path}: Not a directory`);
    if (abs === '/') throw new VfsError(`${path}: Is a directory`);
    this.allocate();
    parent.children.set(name, { type: 'file', content: next });
  }

  touch(path: string, cwd: string): void {
    if (!this.stat(path, cwd)) this.writeFile(path, cwd, '');
  }

  remove(path: string, cwd: string, recursive: boolean): void {
    const abs = this.resolve(path, cwd);
    if (abs === '/') throw new VfsError(`it is dangerous to operate recursively on '/'`);
    const node = this.walk(abs);
    if (!node) throw new VfsError(`cannot remove '${path}': No such file or directory`);
    if (node.type === 'dir' && !recursive) throw new VfsError(`cannot remove '${path}': Is a directory`);
    const { parent, name } = this.parentOf(abs);
    if (parent?.type === 'dir') {
      parent.children.delete(name);
      this.nodeCount -= countNodes(node);
    }
  }

  removeEmptyDir(path: string, cwd: string): void {
    const node = this.stat(path, cwd);
    if (!node) throw new VfsError(`failed to remove '${path}': No such file or directory`);
    if (node.type !== 'dir') throw new VfsError(`failed to remove '${path}': Not a directory`);
    if (node.children.size > 0) throw new VfsError(`failed to remove '${path}': Directory not empty`);
    this.remove(path, cwd, true);
  }

  copy(src: string, dest: string, cwd: string): void {
    const content = this.readFile(src, cwd);
    const target = this.isDir(dest, cwd) ? `${this.resolve(dest, cwd)}/${this.resolve(src, cwd).split('/').pop()}` : dest;
    this.writeFile(target, cwd, content);
  }

  move(src: string, dest: string, cwd: string): void {
    const srcAbs = this.resolve(src, cwd);
    const node = this.walk(srcAbs);
    if (!node) throw new VfsError(`cannot stat '${src}': No such file or directory`);
    let destAbs = this.resolve(dest, cwd);
    if (this.walk(destAbs)?.type === 'dir') destAbs = `${destAbs === '/' ? '' : destAbs}/${srcAbs.split('/').pop()}`;
    if (destAbs === srcAbs) return;
    if (destAbs.startsWith(srcAbs + '/')) throw new VfsError(`cannot move '${src}' to a subdirectory of itself`);
    const { parent: destParent, name } = this.parentOf(destAbs);
    if (!destParent || destParent.type !== 'dir') throw new VfsError(`cannot move to '${dest}': No such file or directory`);
    if (destParent.children.get(name)?.type === 'dir') throw new VfsError(`cannot overwrite directory '${dest}'`);
    const { parent: srcParent, name: srcName } = this.parentOf(srcAbs);
    if (srcParent?.type === 'dir') srcParent.children.delete(srcName);
    destParent.children.set(name, node);
  }

  tree(path: string, cwd: string): string[] {
    const node = this.stat(path, cwd);
    if (!node) throw new VfsError(`${path}: No such file or directory`);
    const lines = [path];
    const rec = (n: VNode, prefix: string) => {
      if (n.type !== 'dir') return;
      const entries = [...n.children.entries()].sort(([a], [b]) => a.localeCompare(b));
      entries.forEach(([name, child], i) => {
        const last = i === entries.length - 1;
        lines.push(`${prefix}${last ? '└── ' : '├── '}${name}${child.type === 'dir' ? '/' : ''}`);
        rec(child, prefix + (last ? '    ' : '│   '));
      });
    };
    rec(node, '');
    return lines;
  }

  private allocate(): void {
    if (this.nodeCount >= LIMITS.maxNodes) throw new VfsError('simulator limit reached: too many files');
    this.nodeCount += 1;
  }
}

function countNodes(n: VNode): number {
  if (n.type === 'file') return 1;
  let c = 1;
  for (const child of n.children.values()) c += countNodes(child);
  return c;
}
