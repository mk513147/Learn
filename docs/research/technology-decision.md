# Technology decision

**Date:** 2026-12-12 · **Status:** accepted · **Evidence:** [technology-comparison.md](technology-comparison.md)

## Decision

1. **Frontend:** React 19 + TypeScript (strict) + Vite 8, as a static, fully self-contained bundle. There is no backend, no CDN and there are no network calls.
2. **Desktop shell:** Tauri 2, with only the default core capabilities.
3. **Storage:** IndexedDB, with localStorage and in-memory fallbacks.
4. **Code execution:** an opaque-origin sandboxed iframe that runs a fresh Web Worker per run and terminates it on timeout.
5. **Rendering:** SVG for the knowledge map and diagrams; CSS for depth. No WebGL or Three.js.
6. **Editor:** CodeMirror 6, lazy-loaded.

## Why Tauri 2 over Electron

Both run the same Chromium engine on Windows, so rendering, JavaScript behaviour and our sandbox design are identical. The differences that matter:

| | Tauri 2 | Electron |
|---|---|---|
| Installer size | ~3 MB empty app (benchmark); MSI/NSIS | ~374 MB empty app (benchmark) |
| Runtime memory | ≈ similar on Windows (benchmark: 313 vs 282 MB) | ≈ similar |
| Default privilege of the UI | Nothing except bundled-code core APIs; each plugin needs an explicit capability | Node is disabled by default; the main process has full Node |
| Toolchain | Rust + MSVC Build Tools (one-time, multi-GB) | Node only |

This app needs no native access beyond what the webview already provides, so Tauri's least-privilege model and roughly 100× smaller download win. Electron would be the fallback if the Rust toolchain were unacceptable.

Not chosen:

- **A PWA alone:** installing it needs a hosted HTTPS origin, storage can be evicted, and progress is lost when site data is cleared.
- **JavaFX:** it discards the developer's React and TypeScript skills, and would still need an embedded WebView to teach JavaScript.

## What was verified versus assumed

**Verified** from documentation (links in the comparison):

- Tauri version, prerequisites, installer modes, capability model and CSP behaviour.
- Electron's security defaults.
- Browser storage eviction rules.
- `Worker.terminate()` semantics.
- Opaque origins for sandboxed iframes.

**Measured** on this machine, with the production build in Microsoft Edge (the same Chromium engine as WebView2); see the verification report:

- Startup time and heap usage.
- Frame times while panning the map.
- Sandbox isolation and the infinite-loop timeout.
- Memory stability across repeated screens.

**Verified later the same day (2026-12-12), after installing Rust and repairing the Build Tools:**

- **The Tauri shell builds.**
  - The app executable is 3.4 MB. The NSIS installer is 3.2 MB and the MSI is 3.8 MB, both including the WebView2 bootstrapper.
  - The first release build took about 11 minutes; incremental rebuilds take 4–5 minutes.
- **The full E2E suite passes inside the packaged app: 46/46** (43/43 before the 2026-12-13 content pass), including Tauri-only IPC probes.
- **Both CSP meta policies are enforced in WebView2,** including the separate policy for `sandbox.html`.
- **Export works:** `<a download>` saves directly to the Downloads folder, with no dialog.

**Measurements that changed in the real window:** with true GPU rasterisation, the original map took about 36–52 ms per pan frame, while headless Edge had shown 18 ms. Panning the map as a composited layer brought it to 16.7 ms (60 fps). Details are in the [verification report](../implementation/verification-report.md).

## Consequences

- The same `dist/` folder runs today:
  - in any Chromium browser through `npm run preview`;
  - opened from a local static server;
  - inside Tauri once it is built.
- Because the app has no backend, every feature must be implementable in the browser sandbox. Real command execution (a real terminal or real Node) is **deliberately not built**; see the [security design](../architecture/security-design.md).
- **Upgrade paths, if they are ever needed:**
  - QuickJS-WASM for deterministic CPU and memory limits on learner code.
  - sql.js for the SQL lab.
  - The Tauri SQL plugin if data volume ever outgrows IndexedDB.
