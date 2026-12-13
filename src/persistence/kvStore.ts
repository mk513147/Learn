/**
 * Minimal async key–value storage abstraction.
 * IndexedDB is the primary store (large quota, async, survives restarts in
 * browsers and in the Tauri/WebView2 shell). localStorage and memory are
 * fallbacks so the app keeps working — loudly — when IndexedDB is unavailable.
 */
export interface KeyValueStore {
  readonly kind: 'indexeddb' | 'localstorage' | 'memory';
  get(key: string): Promise<unknown>;
  set(key: string, value: unknown): Promise<void>;
  delete(key: string): Promise<void>;
  keys(): Promise<string[]>;
}

export class MemoryStore implements KeyValueStore {
  readonly kind = 'memory' as const;
  private data = new Map<string, string>();
  async get(key: string) {
    const v = this.data.get(key);
    return v === undefined ? undefined : JSON.parse(v);
  }
  async set(key: string, value: unknown) {
    this.data.set(key, JSON.stringify(value));
  }
  async delete(key: string) {
    this.data.delete(key);
  }
  async keys() {
    return [...this.data.keys()];
  }
  /** Test helper: write raw (possibly corrupt) text. */
  setRaw(key: string, raw: string) {
    this.data.set(key, raw);
  }
}

const LS_PREFIX = 'code-odyssey:';

export class LocalStorageStore implements KeyValueStore {
  readonly kind = 'localstorage' as const;
  async get(key: string) {
    const raw = localStorage.getItem(LS_PREFIX + key);
    return raw === null ? undefined : JSON.parse(raw);
  }
  async set(key: string, value: unknown) {
    localStorage.setItem(LS_PREFIX + key, JSON.stringify(value));
  }
  async delete(key: string) {
    localStorage.removeItem(LS_PREFIX + key);
  }
  async keys() {
    return Object.keys(localStorage).filter((k) => k.startsWith(LS_PREFIX)).map((k) => k.slice(LS_PREFIX.length));
  }
}

const DB_NAME = 'code-odyssey';
const STORE = 'kv';

export class IndexedDbStore implements KeyValueStore {
  readonly kind = 'indexeddb' as const;
  private constructor(private db: IDBDatabase) {}

  static open(): Promise<IndexedDbStore> {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') return reject(new Error('IndexedDB is not available'));
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE);
      };
      req.onsuccess = () => resolve(new IndexedDbStore(req.result));
      req.onerror = () => reject(req.error ?? new Error('Failed to open IndexedDB'));
      req.onblocked = () => reject(new Error('IndexedDB open is blocked by another window'));
    });
  }

  private run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(STORE, mode);
      const req = fn(tx.objectStore(STORE));
      // Resolve on transaction completion so writes are durable before we report success.
      tx.oncomplete = () => resolve(req.result);
      tx.onerror = () => reject(tx.error ?? req.error ?? new Error('IndexedDB transaction failed'));
      tx.onabort = () => reject(tx.error ?? new Error('IndexedDB transaction aborted'));
    });
  }

  get(key: string) {
    return this.run('readonly', (s) => s.get(key));
  }
  async set(key: string, value: unknown) {
    await this.run('readwrite', (s) => s.put(value, key));
  }
  async delete(key: string) {
    await this.run('readwrite', (s) => s.delete(key));
  }
  async keys() {
    const keys = await this.run('readonly', (s) => s.getAllKeys());
    return keys.map(String);
  }
}

/** Opens the best available store, falling back progressively. */
export async function openBestStore(): Promise<KeyValueStore> {
  try {
    return await IndexedDbStore.open();
  } catch {
    try {
      const probe = '__probe__';
      localStorage.setItem(probe, '1');
      localStorage.removeItem(probe);
      return new LocalStorageStore();
    } catch {
      return new MemoryStore();
    }
  }
}
