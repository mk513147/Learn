import { parseProgress } from '../engine/progress/schema';
import type { UserProgress } from '../engine/progress/types';
import { parseSettings, type Settings } from '../app/settings';

export const BACKUP_FORMAT = 'code-odyssey-backup';
export const BACKUP_VERSION = 1;
/** Hard cap on imported files; real backups are a few hundred KB at most. */
export const MAX_BACKUP_BYTES = 5 * 1024 * 1024;

export interface BackupFile {
  format: typeof BACKUP_FORMAT;
  version: number;
  exportedAt: string;
  progress: UserProgress;
  settings: Settings;
}

export function createBackup(progress: UserProgress, settings: Settings, now: Date): BackupFile {
  return { format: BACKUP_FORMAT, version: BACKUP_VERSION, exportedAt: now.toISOString(), progress, settings };
}

export type ImportResult = { ok: true; backup: BackupFile } | { ok: false; error: string };

/** Validates an imported backup file's text. Never trusts its contents. */
export function parseBackup(text: string): ImportResult {
  if (text.length > MAX_BACKUP_BYTES) return { ok: false, error: 'File is too large to be a Code Odyssey backup.' };
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false, error: 'File is not valid JSON. It may be damaged or not a backup file.' };
  }
  if (typeof data !== 'object' || data === null) return { ok: false, error: 'File does not contain a backup object.' };
  const d = data as Record<string, unknown>;
  if (d.format !== BACKUP_FORMAT) return { ok: false, error: 'This is not a Code Odyssey backup file.' };
  if (typeof d.version !== 'number' || d.version > BACKUP_VERSION) {
    return { ok: false, error: 'This backup was created by a newer version of the app.' };
  }
  const progress = parseProgress(d.progress);
  if (!progress.ok) return { ok: false, error: `Backup progress is invalid: ${progress.error}` };
  return {
    ok: true,
    backup: {
      format: BACKUP_FORMAT,
      version: d.version,
      exportedAt: typeof d.exportedAt === 'string' ? d.exportedAt : '',
      progress: progress.progress,
      settings: parseSettings(d.settings),
    },
  };
}

export function backupFileName(now: Date): string {
  return `code-odyssey-backup-${now.toISOString().slice(0, 19).replace(/[:T]/g, '-')}.json`;
}
