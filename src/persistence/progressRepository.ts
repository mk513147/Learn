import { createProgress } from '../engine/progress/engine';
import { parseProgress } from '../engine/progress/schema';
import type { UserProgress } from '../engine/progress/types';
import type { KeyValueStore } from './kvStore';

export const KEYS = {
  progress: 'progress',
  backup: 'progress.backup',
  settings: 'settings',
} as const;

export type LoadOutcome =
  | { status: 'fresh'; progress: UserProgress }
  | { status: 'loaded'; progress: UserProgress }
  | { status: 'recovered-from-backup'; progress: UserProgress; problem: string; quarantineKey: string }
  | { status: 'reset-after-corruption'; progress: UserProgress; problem: string; quarantineKey: string };

/**
 * Loads and saves learning progress with corruption recovery:
 *  1. Main slot is validated on load.
 *  2. If invalid, the raw data is quarantined (never deleted) and the
 *     backup slot — a known-good snapshot from the start of the last
 *     successful session — is used.
 *  3. If both fail, the learner starts fresh but the quarantined data stays
 *     available for export/inspection.
 */
export class ProgressRepository {
  constructor(private store: KeyValueStore, private now: () => Date = () => new Date()) {}

  async load(): Promise<LoadOutcome> {
    let raw: unknown;
    let readError: string | undefined;
    try {
      raw = await this.store.get(KEYS.progress);
    } catch (e) {
      readError = `Could not read saved progress: ${errorMessage(e)}`;
    }

    if (raw === undefined && !readError) {
      const backup = await this.tryBackup();
      if (backup) return { status: 'recovered-from-backup', progress: backup, problem: 'Main progress record was missing.', quarantineKey: '' };
      return { status: 'fresh', progress: createProgress(this.now()) };
    }

    const parsed = readError ? { ok: false as const, error: readError } : parseProgress(raw);
    if (parsed.ok) {
      // Known-good snapshot for the next corruption recovery.
      await this.store.set(KEYS.backup, parsed.progress).catch(() => undefined);
      return { status: 'loaded', progress: parsed.progress };
    }

    const quarantineKey = `progress.quarantine.${this.now().getTime()}`;
    if (raw !== undefined) await this.store.set(quarantineKey, raw).catch(() => undefined);

    const backup = await this.tryBackup();
    if (backup) {
      await this.store.set(KEYS.progress, backup).catch(() => undefined);
      return { status: 'recovered-from-backup', progress: backup, problem: parsed.error, quarantineKey };
    }
    return { status: 'reset-after-corruption', progress: createProgress(this.now()), problem: parsed.error, quarantineKey };
  }

  private async tryBackup(): Promise<UserProgress | undefined> {
    try {
      const parsed = parseProgress(await this.store.get(KEYS.backup));
      return parsed.ok ? parsed.progress : undefined;
    } catch {
      return undefined;
    }
  }

  /** Throws on failure so the caller can surface the error and retry. */
  async save(progress: UserProgress): Promise<void> {
    await this.store.set(KEYS.progress, progress);
  }
}

export function errorMessage(e: unknown): string {
  if (e instanceof Error) return e.message;
  return String(e);
}
