import { useRef, useState } from 'react';
import { THEMES } from '../../app/settings';
import { ASSISTANTS } from '../../app/assistants';
import { store, useAppState } from '../../app/store';
import { UpdatesCard } from '../updates/UpdateViews';
import { PreviewCard } from './PreviewCard';
import { backupFileName, createBackup, MAX_BACKUP_BYTES, parseBackup, type BackupFile } from '../../persistence/backup';

const STORAGE_LABEL = { indexeddb: 'IndexedDB (recommended)', localstorage: 'localStorage (fallback)', memory: 'Memory only — NOT saved' } as const;

export function SettingsScreen() {
  const settings = useAppState((s) => s.settings);
  const storageKind = useAppState((s) => s.storageKind);
  const progress = useAppState((s) => s.progress);
  const [pending, setPending] = useState<BackupFile | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const exportBackup = () => {
    const now = new Date();
    const blob = new Blob([JSON.stringify(createBackup(progress, settings, now), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = backupFileName(now);
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    store.notify({ tone: 'success', title: 'Backup exported', body: `Saved as ${a.download} in your Downloads folder.`, toast: true });
  };

  const onFile = async (file: File | undefined) => {
    setImportError(null);
    setPending(null);
    if (!file) return;
    if (file.size > MAX_BACKUP_BYTES) return setImportError('That file is too large to be a backup.');
    try {
      const result = parseBackup(await file.text());
      if (result.ok) setPending(result.backup);
      else setImportError(result.error);
    } catch {
      setImportError('The file could not be read.');
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const confirmImport = async () => {
    if (!pending) return;
    await store.replaceProgress(pending.progress, pending.settings);
    setPending(null);
    store.notify({ tone: 'success', title: 'Progress imported', body: 'Your previous progress was kept as the backup slot.', toast: true });
  };

  return (
    <div className="page settings">
      <header className="page-header">
        <h1>Settings</h1>
      </header>

      <section className="card">
        <h2>Appearance</h2>
        <fieldset className="field">
          <legend>Theme</legend>
          <div className="theme-grid">
            {THEMES.map((t) => (
              <label key={t.id} className={`theme-option${settings.theme === t.id ? ' active' : ''}`}>
                <input type="radio" name="theme" checked={settings.theme === t.id} onChange={() => store.updateSettings({ theme: t.id })} />
                <span className="theme-swatch" aria-hidden="true" style={{ background: t.swatch[0] }}>
                  <i style={{ background: t.swatch[1] }} />
                  <i style={{ background: t.swatch[2] }} />
                </span>
                <span className="theme-name">{t.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="field">
          <legend>Motion</legend>
          <div className="segmented">
            {([['system', 'Follow system'], ['reduced', 'Reduced'], ['full', 'Full']] as const).map(([v, label]) => (
              <label key={v} className={settings.motion === v ? 'active' : ''}>
                <input type="radio" name="motion" checked={settings.motion === v} onChange={() => store.updateSettings({ motion: v })} />
                {label}
              </label>
            ))}
          </div>
          <p className="muted small">Reduced motion removes map fly-to animations and unlock effects.</p>
        </fieldset>
        <label className="field check">
          <input type="checkbox" checked={settings.showMinimap} onChange={(e) => store.updateSettings({ showMinimap: e.target.checked })} />
          Show minimap on the knowledge map
        </label>
        <fieldset className="field">
          <legend>Two-finger scroll on a trackpad (knowledge map)</legend>
          <div className="segmented">
            {([['zoom', 'Zooms in and out'], ['pan', 'Moves the map']] as const).map(([v, label]) => (
              <label key={v} className={settings.trackpadScroll === v ? 'active' : ''}>
                <input type="radio" name="trackpad-scroll" checked={settings.trackpadScroll === v} onChange={() => store.updateSettings({ trackpadScroll: v })} />
                {label}
              </label>
            ))}
          </div>
          <p className="muted small">{settings.trackpadScroll === 'zoom' ? 'Scroll up to zoom in and down to zoom out. Scroll sideways, or drag, to move the map.' : 'Scroll in any direction to move the map. Pinch to zoom.'}</p>
        </fieldset>
      </section>

      <section className="card">
        <h2>Code lab</h2>
        <label className="field">
          <span>Editor font size: {settings.editorFontSize}px</span>
          <input type="range" min={11} max={22} value={settings.editorFontSize} onChange={(e) => store.updateSettings({ editorFontSize: Number(e.target.value) })} />
        </label>
        <label className="field">
          <span>Stop code after: {(settings.sandboxTimeoutMs / 1000).toFixed(1)} s</span>
          <input type="range" min={500} max={10000} step={500} value={settings.sandboxTimeoutMs} onChange={(e) => store.updateSettings({ sandboxTimeoutMs: Number(e.target.value) })} />
        </label>
      </section>

      <section className="card" data-testid="ask-ai-card">
        <h2>Ask my AI</h2>
        <p>Lessons can have an <strong>Ask my AI</strong> button. It opens the AI assistant you already use, with your question and part of the lesson ready.</p>
        <fieldset className="field">
          <legend>My assistant</legend>
          <div className="option-list">
            {ASSISTANTS.map((a) => (
              <label key={a.id}>
                <input type="radio" name="ai-assistant" checked={settings.aiAssistant === a.id} onChange={() => store.updateSettings({ aiAssistant: a.id })} />
                <span>{a.label} <span className="muted small">{a.detail}</span></span>
              </label>
            ))}
            <label>
              <input type="radio" name="ai-assistant" checked={settings.aiAssistant === 'off'} onChange={() => store.updateSettings({ aiAssistant: 'off' })} />
              <span>Off <span className="muted small">Hides the button in lessons.</span></span>
            </label>
          </div>
        </fieldset>
        <p className="muted small">Nothing is sent until you press the button. Your question then goes to that company under its own terms, and you may need an account and an internet connection. AI answers can be wrong. The button is not shown in exercises and assessments.</p>
      </section>

      <section className="card">
        <h2>Your data</h2>
        <p>Everything is stored only on this computer. Storage: <strong>{STORAGE_LABEL[storageKind]}</strong>.</p>
        <div className="button-row">
          <button className="btn primary" onClick={exportBackup}>Export progress backup</button>
          <button className="btn" onClick={() => fileRef.current?.click()}>Import backup…</button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => void onFile(e.target.files?.[0])} />
        </div>
        {importError && <p className="form-warning" role="alert">Import failed: {importError}</p>}
        {pending && (
          <div className="callout tone-warning" role="alertdialog" aria-label="Confirm import">
            <strong>Replace current progress?</strong>
            <p>
              Backup from {pending.exportedAt ? new Date(pending.exportedAt).toLocaleString() : 'an unknown date'}: {pending.progress.xp} XP,{' '}
              {Object.values(pending.progress.topics).filter((t) => t.masteredAt).length} topics mastered. Your current progress ({progress.xp} XP) will be kept in the backup slot.
            </p>
            <div className="button-row">
              <button className="btn primary" onClick={() => void confirmImport()}>Replace progress</button>
              <button className="btn" onClick={() => setPending(null)}>Cancel</button>
            </div>
          </div>
        )}
      </section>

      <section className="card danger-zone">
        <h2>Reset</h2>
        <p className="muted">Starts over from zero. The current progress is kept in the backup slot and can be exported first.</p>
        <button
          className="btn danger"
          onClick={() => {
            if (window.confirm('Reset ALL learning progress? Export a backup first if you might want it back.')) void store.resetProgress();
          }}
        >
          Reset progress
        </button>
      </section>

      <UpdatesCard />

      {__PREVIEW_MODE__ && <PreviewCard />}

      <section className="card">
        <h2>About</h2>
        <p className="muted small">Code Odyssey v{__APP_VERSION__}. Works fully offline. No accounts and no telemetry. The app itself only goes online for the optional update check above. Ask my AI opens your own assistant, and only when you press it. Learner code runs in an isolated sandbox with no network or file access.</p>
      </section>
    </div>
  );
}
