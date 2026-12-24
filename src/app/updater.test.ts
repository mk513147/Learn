import { describe, expect, it, vi } from 'vitest';
import { friendlyError, formatBytes, Updater, type DownloadEvent, type UpdaterBackend } from './updater';
import { parseSettings } from './settings';

function fakeBackend(opts: { available?: boolean; result?: 'none' | 'update' | Error; installError?: Error } = {}) {
  const calls = { check: 0, install: 0 };
  const backend: UpdaterBackend = {
    available: () => opts.available ?? true,
    async check() {
      calls.check++;
      if (opts.result instanceof Error) throw opts.result;
      if (opts.result === 'none') return null;
      return {
        info: { version: '0.3.0', currentVersion: '0.2.0', notes: 'New lessons\n- Loops' },
        async downloadAndInstall(onEvent: (e: DownloadEvent) => void) {
          calls.install++;
          if (opts.installError) throw opts.installError;
          onEvent({ event: 'Started', data: { contentLength: 1000 } });
          onEvent({ event: 'Progress', data: { chunkLength: 400 } });
          onEvent({ event: 'Progress', data: { chunkLength: 600 } });
          onEvent({ event: 'Finished' });
        },
      };
    },
  };
  return { backend, calls };
}

describe('updater', () => {
  it('is unsupported (and never checks) outside the desktop app', async () => {
    const { backend, calls } = fakeBackend({ available: false });
    const u = new Updater(backend, async () => true);
    expect(u.get().phase).toBe('unsupported');
    await u.check();
    expect(calls.check).toBe(0);
  });

  it('reports up to date when there is no newer version', async () => {
    const u = new Updater(fakeBackend({ result: 'none' }).backend, async () => true);
    await u.check();
    expect(u.get().phase).toBe('up-to-date');
  });

  it('shows an available update with its notes, and "Later" hides it for that version', async () => {
    const u = new Updater(fakeBackend().backend, async () => true);
    await u.check();
    expect(u.get().phase).toBe('available');
    expect(u.get().update).toMatchObject({ version: '0.3.0', currentVersion: '0.2.0' });
    u.dismiss();
    expect(u.get().dismissedVersion).toBe('0.3.0');
  });

  it('stays quiet when the automatic check fails (offline is normal)', async () => {
    const u = new Updater(fakeBackend({ result: new Error('error sending request') }).backend, async () => true);
    await u.check({ silent: true });
    expect(u.get().phase).toBe('idle');
    expect(u.get().error).toBeUndefined();
  });

  it('explains a failed manual check in plain words', async () => {
    const u = new Updater(fakeBackend({ result: new Error('error sending request for url') }).backend, async () => true);
    await u.check();
    expect(u.get().phase).toBe('error');
    expect(u.get().error).toMatch(/Could not reach the update server/);
  });

  it('saves progress before installing and tracks download progress', async () => {
    const order: string[] = [];
    const { backend, calls } = fakeBackend();
    const u = new Updater(backend, async () => {
      order.push('save');
      return true;
    });
    const seen: number[] = [];
    u.subscribe(() => seen.push(u.get().downloaded));
    await u.check();
    await u.install();
    expect(order).toEqual(['save']);
    expect(calls.install).toBe(1);
    expect(seen).toContain(400);
    // The fake install returns, as on macOS (on Windows the installer closes the app first).
    expect(u.get()).toMatchObject({ phase: 'restart-needed', downloaded: 1000, total: 1000 });
  });

  it('does not install when progress could not be saved', async () => {
    const { backend, calls } = fakeBackend();
    const save = vi.fn(async () => false);
    const u = new Updater(backend, save);
    await u.check();
    await u.install();
    expect(save).toHaveBeenCalledOnce();
    expect(calls.install).toBe(0);
    expect(u.get().phase).toBe('error');
    expect(u.get().error).toMatch(/progress could not be saved/);
  });

  it('reports a failed signature check as a security failure', async () => {
    const u = new Updater(fakeBackend({ installError: new Error('signature verification failed') }).backend, async () => true);
    await u.check();
    await u.install();
    expect(u.get().phase).toBe('error');
    expect(u.get().error).toMatch(/failed its security check/);
  });

  it('formats sizes and errors for people', () => {
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(3_400_000)).toBe('3.2 MB');
    expect(friendlyError(new Error('operation timed out'))).toMatch(/took too long/);
    expect(friendlyError(new Error('Could not fetch a valid release JSON from the remote'))).toMatch(/No update information/);
  });

  it('keeps automatic checks on by default and respects a saved "off"', () => {
    expect(parseSettings({}).checkForUpdates).toBe(true);
    expect(parseSettings({ checkForUpdates: false }).checkForUpdates).toBe(false);
  });
});
