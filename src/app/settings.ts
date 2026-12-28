import { ASSISTANTS, type AssistantId } from './assistants';

export type Theme = 'dark' | 'light' | 'ocean' | 'forest' | 'sunset' | 'paper';
export type ColorScheme = 'dark' | 'light';

/**
 * Colour themes. Each one is a palette of CSS variables in global.css
 * ([data-theme='…']). `scheme` says whether it is a dark or light design, which
 * switches the few light-only rules ([data-scheme='light']) and the native
 * scrollbars. `swatch` (background, main accent, second accent) previews the
 * theme in Settings; a test checks it matches the CSS.
 */
export const THEMES: readonly { id: Theme; label: string; scheme: ColorScheme; swatch: readonly [string, string, string] }[] = [
  { id: 'dark', label: 'Dark', scheme: 'dark', swatch: ['#060a15', '#5eead4', '#a78bfa'] },
  { id: 'light', label: 'Light', scheme: 'light', swatch: ['#eef2f9', '#0f766e', '#7c3aed'] },
  { id: 'ocean', label: 'Ocean', scheme: 'dark', swatch: ['#04121c', '#38bdf8', '#818cf8'] },
  { id: 'forest', label: 'Forest', scheme: 'dark', swatch: ['#07120c', '#4ade80', '#facc15'] },
  { id: 'sunset', label: 'Sunset', scheme: 'dark', swatch: ['#140a14', '#fb923c', '#f472b6'] },
  { id: 'paper', label: 'Paper', scheme: 'light', swatch: ['#f6f0e4', '#b45309', '#9d174d'] },
];

export function themeScheme(theme: Theme): ColorScheme {
  return THEMES.find((t) => t.id === theme)?.scheme ?? 'dark';
}
export type MotionPreference = 'system' | 'reduced' | 'full';
/** What a two-finger scroll on a trackpad does on the knowledge map. */
export type TrackpadScroll = 'zoom' | 'pan';

/** Which AI assistant "Ask my AI" opens. 'unset': not chosen yet; 'off': the button is hidden. */
export type AssistantChoice = AssistantId | 'unset' | 'off';

export interface Settings {
  theme: Theme;
  motion: MotionPreference;
  editorFontSize: number;
  /** Max run time for learner code before the sandbox is terminated. */
  sandboxTimeoutMs: number;
  /** Show the minimap on the knowledge map. */
  showMinimap: boolean;
  /** Knowledge map: a two-finger trackpad scroll zooms (default) or pans. */
  trackpadScroll: TrackpadScroll;
  /** Desktop app: look for a new version when the app starts (needs internet; skipped when offline). */
  checkForUpdates: boolean;
  /** Testing feature: every topic is open, whatever its prerequisites. Unlocked with a password in Settings. */
  previewMode: boolean;
  aiAssistant: AssistantChoice;
}

export const defaultSettings: Settings = {
  theme: 'dark',
  motion: 'system',
  editorFontSize: 14,
  sandboxTimeoutMs: 2000,
  showMinimap: true,
  trackpadScroll: 'zoom',
  checkForUpdates: true,
  previewMode: false,
  aiAssistant: 'unset',
};

/** Accepts any stored value and returns valid settings, falling back per field. */
export function parseSettings(raw: unknown): Settings {
  const r = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>;
  const clamp = (v: unknown, min: number, max: number, fallback: number) =>
    typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback;
  return {
    theme: THEMES.some((t) => t.id === r.theme) ? (r.theme as Theme) : defaultSettings.theme,
    motion: r.motion === 'reduced' || r.motion === 'full' || r.motion === 'system' ? r.motion : defaultSettings.motion,
    editorFontSize: clamp(r.editorFontSize, 11, 22, defaultSettings.editorFontSize),
    sandboxTimeoutMs: clamp(r.sandboxTimeoutMs, 500, 10_000, defaultSettings.sandboxTimeoutMs),
    showMinimap: typeof r.showMinimap === 'boolean' ? r.showMinimap : defaultSettings.showMinimap,
    trackpadScroll: r.trackpadScroll === 'pan' || r.trackpadScroll === 'zoom' ? r.trackpadScroll : defaultSettings.trackpadScroll,
    checkForUpdates: typeof r.checkForUpdates === 'boolean' ? r.checkForUpdates : defaultSettings.checkForUpdates,
    // A build without preview mode ignores a stored "on".
    previewMode: __PREVIEW_MODE__ && r.previewMode === true,
    aiAssistant: r.aiAssistant === 'off' || ASSISTANTS.some((a) => a.id === r.aiAssistant) ? (r.aiAssistant as AssistantChoice) : defaultSettings.aiAssistant,
  };
}
