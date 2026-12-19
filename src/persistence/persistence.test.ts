import { describe, expect, it } from 'vitest';
import { createProgress } from '../engine/progress/engine';
import { defaultSettings, parseSettings } from '../app/settings';
import { createBackup, parseBackup } from './backup';
import { MemoryStore } from './kvStore';
import { KEYS, ProgressRepository } from './progressRepository';

const now = new Date('2027-02-01T00:00:00Z');

describe('ProgressRepository', () => {
  it('starts fresh when nothing is stored', async () => {
    const r = await new ProgressRepository(new MemoryStore(), () => now).load();
    expect(r.status).toBe('fresh');
  });

  it('round-trips progress and snapshots a backup on load', async () => {
    const store = new MemoryStore();
    const repo = new ProgressRepository(store, () => now);
    const p = { ...createProgress(now), xp: 120 };
    await repo.save(p);
    const r = await repo.load();
    expect(r.status).toBe('loaded');
    expect(r.progress.xp).toBe(120);
    expect(await store.get(KEYS.backup)).toEqual(p);
  });

  it('recovers from corrupted main data using the backup, and quarantines the corrupt data', async () => {
    const store = new MemoryStore();
    const repo = new ProgressRepository(store, () => now);
    await repo.save({ ...createProgress(now), xp: 50 });
    await repo.load(); // creates backup
    await store.set(KEYS.progress, { schemaVersion: 1, xp: 'garbage' });
    const r = await repo.load();
    expect(r.status).toBe('recovered-from-backup');
    expect(r.progress.xp).toBe(50);
    if (r.status === 'recovered-from-backup') expect(await store.get(r.quarantineKey)).toEqual({ schemaVersion: 1, xp: 'garbage' });
  });

  it('resets (without deleting the corrupt data) when no valid backup exists', async () => {
    const store = new MemoryStore();
    await store.set(KEYS.progress, 'not progress');
    const r = await new ProgressRepository(store, () => now).load();
    expect(r.status).toBe('reset-after-corruption');
    expect((await store.keys()).some((k) => k.startsWith('progress.quarantine.'))).toBe(true);
  });

  it('reports read errors (e.g. unparsable stored text) as corruption, not a crash', async () => {
    const store = new MemoryStore();
    store.setRaw(KEYS.progress, '{"truncated": ');
    const r = await new ProgressRepository(store, () => now).load();
    expect(r.status).toBe('reset-after-corruption');
  });

  it('propagates save failures so the UI can warn and retry', async () => {
    const store = new MemoryStore();
    store.set = async () => {
      throw new Error('QuotaExceededError');
    };
    await expect(new ProgressRepository(store).save(createProgress(now))).rejects.toThrow('QuotaExceededError');
  });
});

describe('backup import/export', () => {
  it('round-trips a backup', () => {
    const b = createBackup({ ...createProgress(now), xp: 77 }, defaultSettings, now);
    const r = parseBackup(JSON.stringify(b));
    expect(r.ok && r.backup.progress.xp).toBe(77);
  });

  it.each([
    ['invalid JSON', '{nope'],
    ['wrong format', JSON.stringify({ format: 'other' })],
    ['newer version', JSON.stringify({ format: 'code-odyssey-backup', version: 99 })],
    ['invalid progress', JSON.stringify({ format: 'code-odyssey-backup', version: 1, progress: { schemaVersion: 1 } })],
    ['oversized', 'x'.repeat(5 * 1024 * 1024 + 1)],
  ])('rejects %s with a clear message', (_l, text) => {
    const r = parseBackup(text);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error.length).toBeGreaterThan(10);
  });

  it('sanitises settings field by field', () => {
    expect(parseSettings({ theme: 'neon', editorFontSize: 999, sandboxTimeoutMs: 1 })).toEqual({ ...defaultSettings, editorFontSize: 22, sandboxTimeoutMs: 500 });
  });

  it('trackpad scroll zooms by default, keeps a saved choice and rejects anything else', () => {
    expect(parseSettings({}).trackpadScroll).toBe('zoom');
    expect(parseSettings({ trackpadScroll: 'pan' }).trackpadScroll).toBe('pan');
    expect(parseSettings({ trackpadScroll: 'spin' }).trackpadScroll).toBe('zoom');
  });
});
