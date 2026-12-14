import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import { loadSettings, store } from './app/store';
import { themeScheme } from './app/settings';
import { connectUpdater, updater } from './app/updater';
import { openBestStore } from './persistence/kvStore';
import { ProgressRepository } from './persistence/progressRepository';
import { modules } from './content/curriculum';
import { topics } from './content/registry';
import { validateCurriculum } from './content/validate';
import './styles/global.css';

async function boot() {
  const t0 = performance.now();
  const contentErrors = validateCurriculum(modules, topics);
  if (contentErrors.length) console.error('Curriculum content errors:', contentErrors);

  const kv = await openBestStore();
  const [loaded, settings] = await Promise.all([new ProgressRepository(kv).load(), loadSettings(kv)]);
  store.init(kv, loaded, settings);
  document.documentElement.dataset.theme = settings.theme;
  document.documentElement.dataset.scheme = themeScheme(settings.theme);
  connectUpdater(store.saveNow);

  // Ask the browser/webview not to evict our storage under disk pressure (best effort).
  void navigator.storage?.persist?.().catch(() => false);

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
  document.getElementById('boot')?.remove();
  (window as unknown as { __bootMs: number }).__bootMs = performance.now() - t0;

  // Desktop app only: a quiet check for a new version a few seconds after start,
  // so it never slows the first screen. Offline or failing checks say nothing.
  if (settings.checkForUpdates && updater.get().phase !== 'unsupported') {
    window.setTimeout(() => {
      if (navigator.onLine) void updater.check({ silent: true });
    }, 4000);
  }
}

boot().catch((e: unknown) => {
  console.error(e);
  const el = document.getElementById('boot');
  if (el) {
    el.textContent = '';
    const h = document.createElement('h1');
    h.textContent = 'Code Odyssey could not start';
    const p = document.createElement('p');
    p.textContent = e instanceof Error ? e.message : String(e);
    el.append(h, p);
  }
});
