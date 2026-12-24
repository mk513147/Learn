import { useSyncExternalStore } from 'react';

/**
 * In-app updates (desktop only), using Tauri's official updater plugin.
 *
 * The native side checks ONE fixed HTTPS endpoint (tauri.conf.json) and only
 * installs an installer whose signature matches the public key built into the
 * app. This module adds the learner-facing flow around it: check, show what is
 * new, make sure progress is saved, then download and install.
 *
 * Nothing here is needed for learning: if the check fails or the computer is
 * offline, the app simply carries on.
 */

export type UpdatePhase =
  | 'unsupported' // browser build: updates come with the desktop app only
  | 'idle'
  | 'checking'
  | 'up-to-date'
  | 'available'
  | 'downloading'
  | 'installing'
  | 'restart-needed' // macOS: the new version is installed and starts at the next launch
  | 'error';

export interface UpdateInfo {
  version: string;
  currentVersion: string;
  notes?: string;
  date?: string;
}

export interface UpdaterState {
  phase: UpdatePhase;
  update?: UpdateInfo;
  /** Bytes downloaded so far and the total size, when the server reports it. */
  downloaded: number;
  total?: number;
  error?: string;
  /** Set when the learner chose "Later" for this version (this session only). */
  dismissedVersion?: string;
  lastCheckedAt?: number;
}

export type DownloadEvent =
  | { event: 'Started'; data: { contentLength?: number } }
  | { event: 'Progress'; data: { chunkLength: number } }
  | { event: 'Finished' };

/** The small slice of the plugin this module uses, so tests can provide a fake. */
export interface UpdaterBackend {
  available(): boolean;
  check(): Promise<{ info: UpdateInfo; downloadAndInstall(onEvent: (e: DownloadEvent) => void): Promise<void> } | null>;
}

/** Real backend: the Tauri plugin, loaded only inside the desktop app. */
export const tauriBackend: UpdaterBackend = {
  available: () => typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window,
  async check() {
    const { check } = await import('@tauri-apps/plugin-updater');
    const u = await check({ timeout: 30_000 });
    if (!u) return null;
    return {
      info: { version: u.version, currentVersion: u.currentVersion, notes: u.body, date: u.date },
      downloadAndInstall: (onEvent) => u.downloadAndInstall(onEvent),
    };
  },
};

type Listener = () => void;

export class Updater {
  private state: UpdaterState;
  private listeners = new Set<Listener>();
  private pending: Awaited<ReturnType<UpdaterBackend['check']>> = null;

  constructor(
    private backend: UpdaterBackend,
    /** Called before installing; must resolve true only when progress is safely stored. */
    private saveProgress: () => Promise<boolean>,
  ) {
    this.state = { phase: backend.available() ? 'idle' : 'unsupported', downloaded: 0 };
  }

  get = () => this.state;

  subscribe = (l: Listener) => {
    this.listeners.add(l);
    return () => this.listeners.delete(l);
  };

  private set(patch: Partial<UpdaterState>) {
    this.state = { ...this.state, ...patch };
    this.listeners.forEach((l) => l());
  }

  /**
   * Asks the update server whether a newer version exists.
   * `silent` (the automatic check at start-up) never reports failures: being
   * offline is normal for this app and must not nag the learner.
   */
  check = async ({ silent = false } = {}): Promise<void> => {
    const busy: UpdatePhase[] = ['unsupported', 'checking', 'downloading', 'installing', 'restart-needed'];
    if (busy.includes(this.state.phase)) return;
    const before = this.state;
    this.set({ phase: 'checking', error: undefined });
    try {
      const found = await this.backend.check();
      this.pending = found;
      if (found) this.set({ phase: 'available', update: found.info, lastCheckedAt: Date.now() });
      else this.set({ phase: 'up-to-date', update: undefined, lastCheckedAt: Date.now() });
    } catch (e) {
      if (silent) this.set({ phase: before.phase, error: before.error });
      else this.set({ phase: 'error', error: friendlyError(e) });
    }
  };

  /** "Later": hides the banner for this version until the app is restarted. */
  dismiss = () => {
    if (this.state.update) this.set({ dismissedVersion: this.state.update.version });
  };

  /** Saves progress, then downloads and installs. On Windows the app closes to install. */
  install = async (): Promise<void> => {
    if (this.state.phase !== 'available' || !this.pending) return;
    const saved = await this.saveProgress().catch(() => false);
    if (!saved) {
      this.set({ phase: 'error', error: 'Your progress could not be saved, so the update was not started. Try again in a moment, or export a backup from Settings first.' });
      return;
    }
    this.set({ phase: 'downloading', downloaded: 0, total: undefined, error: undefined });
    try {
      await this.pending.downloadAndInstall((e) => {
        if (e.event === 'Started') this.set({ total: e.data.contentLength, downloaded: 0 });
        else if (e.event === 'Progress') this.set({ downloaded: this.state.downloaded + e.data.chunkLength });
        else this.set({ phase: 'installing' });
      });
      // On Windows the installer takes over and this app exits; this line is only
      // reached on macOS, where the app is replaced in place and must be reopened.
      this.set({ phase: 'restart-needed' });
    } catch (e) {
      this.set({ phase: 'error', error: friendlyError(e) });
    }
  };
}

/** Turns plugin errors into a sentence a learner can act on. */
export function friendlyError(e: unknown): string {
  const raw = e instanceof Error ? e.message : String(e);
  const msg = raw.toLowerCase();
  if (msg.includes('signature')) return 'The downloaded update failed its security check, so it was not installed. Your app was not changed.';
  if (msg.includes('timed out') || msg.includes('timeout')) return 'The update server took too long to answer. Check your internet connection and try again.';
  if (msg.includes('dns') || msg.includes('connect') || msg.includes('network') || msg.includes('offline') || msg.includes('error sending request'))
    return 'Could not reach the update server. Check your internet connection and try again. Learning works fine offline.';
  if (msg.includes('release json') || msg.includes('status code') || msg.includes('404'))
    return 'No update information is available from the server right now. Try again later. Learning works fine without updates.';
  return `The update check failed (${raw.slice(0, 160)}). Learning works fine without updates.`;
}

/** Formats a byte count for the download bar, e.g. "1.4 MB". */
export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

// The app-wide instance. Progress saving is wired in by main.tsx (see connectUpdater).
let saveHook: () => Promise<boolean> = async () => false;
export const updater = new Updater(tauriBackend, () => saveHook());
export function connectUpdater(save: () => Promise<boolean>) {
  saveHook = save;
}

export function useUpdater<T>(select: (s: UpdaterState) => T): T {
  return useSyncExternalStore(updater.subscribe, () => select(updater.get()));
}
