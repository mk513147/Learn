import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';
import { readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { version: string };

/**
 * Strict Content-Security-Policy for the application document, injected into
 * production builds only (Vite's dev server needs an inline React-refresh script).
 * - script-src 'self': only bundled scripts, no eval, no inline script.
 * - connect-src: no network access to anywhere else. ipc: / ipc.localhost is
 *   Tauri's own channel to the native side (used only by the updater); the
 *   update download itself happens natively, not from this page.
 * - style-src 'unsafe-inline': CodeMirror injects <style> elements.
 * Learner code runs in public/sandbox.html, which has its own, separate policy.
 */
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self' ipc: http://ipc.localhost",
  "frame-src 'self'",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ');

function cspPlugin(): Plugin {
  return {
    name: 'inject-csp',
    apply: 'build',
    transformIndexHtml(html) {
      return html.replace('<meta charset="UTF-8" />', `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${CSP}" />`);
    },
  };
}

// Relative base so the built app works from any local folder, a Tauri webview,
// or `vite preview` — no CDN, no absolute origin assumptions.
export default defineConfig({
  base: './',
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
    // Preview mode (unlock every topic for testing). Build with CODE_ODYSSEY_PREVIEW=off to remove it.
    __PREVIEW_MODE__: JSON.stringify(process.env.CODE_ODYSSEY_PREVIEW !== 'off'),
  },
  plugins: [react(), cspPlugin()],
  build: {
    target: 'es2022',
    sourcemap: false,
    // All lesson text ships in the main chunk. The app loads it from local disk,
    // never over a network, so ~1.4 MB (413 kB gzipped, 77 lessons) costs nothing noticeable.
    chunkSizeWarningLimit: 1800,
  },
  server: { port: 5173, strictPort: true },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
  },
});
