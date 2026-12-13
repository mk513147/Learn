export type Theme = 'dark' | 'light';
export type MotionPreference = 'system' | 'reduced' | 'full';

export interface Settings {
  theme: Theme;
  motion: MotionPreference;
  editorFontSize: number;
  /** Max run time for learner code before the sandbox is terminated. */
  sandboxTimeoutMs: number;
  /** Show the minimap on the knowledge map. */
  showMinimap: boolean;
  /** Desktop app: look for a new version when the app starts (needs internet; skipped when offline). */
  checkForUpdates: boolean;
}

export const defaultSettings: Settings = {
  theme: 'dark',
  motion: 'system',
  editorFontSize: 14,
  sandboxTimeoutMs: 2000,
  showMinimap: true,
  checkForUpdates: true,
};

/** Accepts any stored value and returns valid settings, falling back per field. */
export function parseSettings(raw: unknown): Settings {
  const r = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>;
  const clamp = (v: unknown, min: number, max: number, fallback: number) =>
    typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback;
  return {
    theme: r.theme === 'light' || r.theme === 'dark' ? r.theme : defaultSettings.theme,
    motion: r.motion === 'reduced' || r.motion === 'full' || r.motion === 'system' ? r.motion : defaultSettings.motion,
    editorFontSize: clamp(r.editorFontSize, 11, 22, defaultSettings.editorFontSize),
    sandboxTimeoutMs: clamp(r.sandboxTimeoutMs, 500, 10_000, defaultSettings.sandboxTimeoutMs),
    showMinimap: typeof r.showMinimap === 'boolean' ? r.showMinimap : defaultSettings.showMinimap,
    checkForUpdates: typeof r.checkForUpdates === 'boolean' ? r.checkForUpdates : defaultSettings.checkForUpdates,
  };
}
