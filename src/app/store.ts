import { useSyncExternalStore } from 'react';
import { achievements, getTopic, topics } from '../content/registry';
import {
  createProgress,
  recordHint,
  recordSolutionViewed,
  saveNote,
  startTopic,
  submitResult,
  type Curriculum,
} from '../engine/progress/engine';
import type { Submission, SubmissionOutcome, UserProgress } from '../engine/progress/types';
import type { KeyValueStore } from '../persistence/kvStore';
import { errorMessage, KEYS, ProgressRepository, type LoadOutcome } from '../persistence/progressRepository';
import { defaultSettings, parseSettings, type Settings } from './settings';

export const curriculum: Curriculum = { topics, getTopic };

export type SaveStatus = 'saved' | 'saving' | 'error' | 'unsaved';

export interface Notice {
  id: string;
  tone: 'info' | 'warning' | 'error' | 'success';
  title: string;
  body?: string;
  /** Auto-dismiss toasts; persistent notices stay until dismissed. */
  toast?: boolean;
}

export interface AppState {
  progress: UserProgress;
  settings: Settings;
  storageKind: KeyValueStore['kind'];
  saveStatus: SaveStatus;
  saveError?: string;
  notices: Notice[];
}

type Listener = () => void;

/**
 * Application store. Holds progress and settings, applies engine events, and
 * persists every change through a serialised save queue (latest state wins,
 * failures are surfaced and retried — progress is never silently dropped).
 */
class AppStore {
  private state!: AppState;
  private listeners = new Set<Listener>();
  private repo!: ProgressRepository;
  private kv!: KeyValueStore;
  private saving = false;
  private dirty = false;
  private retryTimer: number | undefined;
  private noticeSeq = 0;

  init(kv: KeyValueStore, loaded: LoadOutcome, settings: Settings) {
    this.kv = kv;
    this.repo = new ProgressRepository(kv);
    this.state = {
      progress: loaded.progress,
      settings,
      storageKind: kv.kind,
      saveStatus: 'saved',
      notices: [],
    };
    if (loaded.status === 'recovered-from-backup') {
      this.notify({ tone: 'warning', title: 'Progress restored from backup', body: `Your saved progress could not be read (${loaded.problem}). The most recent known-good backup was restored. The damaged data was kept for inspection.` });
    } else if (loaded.status === 'reset-after-corruption') {
      this.notify({ tone: 'error', title: 'Saved progress was damaged', body: `It could not be read (${loaded.problem}) and no valid backup existed. You can import a backup file from Settings. The damaged data was kept, not deleted.` });
    }
    if (kv.kind === 'memory') {
      this.notify({ tone: 'error', title: 'Progress cannot be saved', body: 'No local storage is available in this environment. Progress will be lost when the app closes — use Settings → Export to keep a copy.' });
    } else if (kv.kind === 'localstorage') {
      this.notify({ tone: 'warning', title: 'Using fallback storage', body: 'IndexedDB is unavailable, so progress is stored in localStorage, which has a smaller quota.' });
    }
  }

  getState = (): AppState => this.state;

  subscribe = (l: Listener): (() => void) => {
    this.listeners.add(l);
    return () => this.listeners.delete(l);
  };

  private set(partial: Partial<AppState>) {
    this.state = { ...this.state, ...partial };
    for (const l of this.listeners) l();
  }

  private setProgress(progress: UserProgress) {
    if (progress === this.state.progress) return;
    this.set({ progress, saveStatus: 'unsaved' });
    this.dirty = true;
    void this.flush();
  }

  /** Serialised save loop: never two writes in flight, always ends with the latest state. */
  private async flush(): Promise<void> {
    if (this.saving || this.state.storageKind === 'memory') return;
    this.saving = true;
    window.clearTimeout(this.retryTimer);
    try {
      while (this.dirty) {
        this.dirty = false;
        this.set({ saveStatus: 'saving' });
        await this.repo.save(this.state.progress);
      }
      this.set({ saveStatus: 'saved', saveError: undefined });
    } catch (e) {
      this.dirty = true;
      this.set({ saveStatus: 'error', saveError: errorMessage(e) });
      this.retryTimer = window.setTimeout(() => void this.flush(), 5000);
    } finally {
      this.saving = false;
    }
  }

  retrySave = () => {
    this.dirty = true;
    void this.flush();
  };

  hasUnsavedChanges = () => this.state.saveStatus !== 'saved' && this.state.storageKind !== 'memory';

  /**
   * Writes the current progress now and resolves true only once it is stored.
   * Used before the app closes to install an update. Memory-only storage
   * cannot keep progress across a restart, so it reports false.
   */
  saveNow = async (): Promise<boolean> => {
    if (this.state.storageKind === 'memory') return false;
    // Let an in-flight save loop finish first so writes never overlap.
    for (let i = 0; this.saving && i < 100; i++) await new Promise((r) => window.setTimeout(r, 50));
    if (this.saving) return false;
    this.saving = true;
    window.clearTimeout(this.retryTimer);
    try {
      this.dirty = false;
      await this.repo.save(this.state.progress);
      this.set({ saveStatus: 'saved', saveError: undefined });
      return true;
    } catch (e) {
      this.dirty = true;
      this.set({ saveStatus: 'error', saveError: errorMessage(e) });
      return false;
    } finally {
      this.saving = false;
    }
  };

  /* ---------------- engine events ---------------- */

  startTopic = (topicId: string) => this.setProgress(startTopic(this.state.progress, topicId, new Date()));

  recordHint = (topicId: string, activityId: string, revealed: number) =>
    this.setProgress(recordHint(this.state.progress, topicId, activityId, revealed, new Date()));

  recordSolutionViewed = (topicId: string, activityId: string) =>
    this.setProgress(recordSolutionViewed(this.state.progress, topicId, activityId, new Date()));

  saveNote = (topicId: string, note: string) => this.setProgress(saveNote(this.state.progress, topicId, note, new Date()));

  submit = (s: Submission): SubmissionOutcome | null => {
    try {
      const outcome = submitResult(this.state.progress, curriculum, s, new Date(), this.state.settings.previewMode);
      if (outcome.duplicate) return outcome;
      this.setProgress(outcome.progress);
      if (outcome.newlyMastered) {
        this.notify({ tone: 'success', title: `Mastered: ${getTopic(s.topicId)?.title}`, body: 'New topics may have unlocked on the map. A review is scheduled for tomorrow.', toast: true });
      }
      for (const id of outcome.newAchievements) {
        const a = achievements.find((x) => x.id === id);
        this.notify({ tone: 'success', title: `Achievement unlocked: ${a?.title ?? id}`, body: a?.description, toast: true });
      }
      return outcome;
    } catch (e) {
      this.notify({ tone: 'error', title: 'Result not recorded', body: errorMessage(e) });
      return null;
    }
  };

  /* ---------------- settings & data ---------------- */

  updateSettings = (patch: Partial<Settings>) => {
    const settings = parseSettings({ ...this.state.settings, ...patch });
    this.set({ settings });
    this.kv.set(KEYS.settings, settings).catch((e) => this.notify({ tone: 'error', title: 'Settings not saved', body: errorMessage(e) }));
  };

  /** Replaces all progress (import/reset). The previous progress is kept in the backup slot first. */
  replaceProgress = async (progress: UserProgress, settings?: Settings) => {
    await this.kv.set(KEYS.backup, this.state.progress).catch(() => undefined);
    this.setProgress(progress);
    if (settings) this.updateSettings(settings);
    await this.flush();
  };

  resetProgress = async () => {
    await this.replaceProgress(createProgress(new Date()));
  };

  /* ---------------- notices ---------------- */

  notify = (n: Omit<Notice, 'id'>) => {
    const notice = { ...n, id: `n${++this.noticeSeq}` };
    // At most three toasts at once (oldest drop first); persistent notices such
    // as save errors are never pushed out by celebratory toasts.
    const all = [...this.state.notices, notice];
    const toasts = all.filter((x) => x.toast).slice(-3);
    const persistent = all.filter((x) => !x.toast).slice(-3);
    this.set({ notices: all.filter((x) => toasts.includes(x) || persistent.includes(x)) });
    if (n.toast) window.setTimeout(() => this.dismiss(notice.id), 5000);
  };

  dismiss = (id: string) => this.set({ notices: this.state.notices.filter((n) => n.id !== id) });
}

export const store = new AppStore();

export function useAppState<T>(selector: (s: AppState) => T): T {
  return useSyncExternalStore(store.subscribe, () => selector(store.getState()));
}

export async function loadSettings(kv: KeyValueStore): Promise<Settings> {
  try {
    return parseSettings(await kv.get(KEYS.settings));
  } catch {
    return defaultSettings;
  }
}
