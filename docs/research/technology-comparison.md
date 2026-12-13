# Technology comparison

**Researched:** 2026-12-12, from official documentation and release pages fetched on that date.
**Scope:** an offline-first Windows desktop learning app. It needs an interactive map, lessons, drag-and-drop puzzles, a simulated terminal, a sandboxed JavaScript playground and local persistence. The developer already knows JavaScript, TypeScript, React, Vite and Node.js.

How to read this document:

- **Verified** means read from the cited source on the research date.
- **Assumption** means it could not be verified. It is either an estimate or an inference.
- **Measured** means we measured it on this machine, as described in [`../implementation/verification-report.md`](../implementation/verification-report.md).

Two sites could not be fetched: npmjs.com returned HTTP 403, so the npm registry API was used instead; wails.io returned 403, so the GitHub API was used instead.

---

## 1. Candidates and verified facts

### Tauri 2 (+ React, TypeScript, Vite)

**Verified:**
- **Version:** tauri v2.13.0, released 2026-11-28. https://github.com/tauri-apps/tauri/releases
- **Windows build requirements:** Rust (MSVC toolchain), Microsoft C++ Build Tools ("Desktop development with C++") and WebView2. WebView2 "is already installed on Windows 10 (from version 1803 onward) and later". https://v2.tauri.app/start/prerequisites/
- **Size:** "as small as 600 KB". This is a minimum, not a typical size. https://v2.tauri.app/
- **Installers:** MSI (WiX v3) or NSIS. https://v2.tauri.app/distribute/windows-installer/
- **WebView2 install modes:**

  | Mode | Added size | Needs internet at install? |
  |---|---|---|
  | `downloadBootstrapper` | 0 MB | yes |
  | `embedBootstrapper` | ~1.8 MB | yes |
  | `offlineInstaller` | ~127 MB | no |
  | `fixedVersion` | ~180 MB | no |

  Source: same page.
- **WebView2 uses the Chromium multi-process model:** a browser process, renderer processes and a GPU process. https://learn.microsoft.com/en-us/microsoft-edge/webview2/concepts/process-model
- **Capabilities:** permissions are granted per window in `src-tauri/capabilities`. By default the API is reachable only from bundled code. Capabilities do not protect against insecure Rust code or flaws in the WebView. https://v2.tauri.app/security/capabilities/
- **Official plugins** include Store, File System, SQL (SQLite, MySQL and Postgres through sqlx), Shell and Dialog. https://v2.tauri.app/plugin/ and https://v2.tauri.app/plugin/sql/
- **CSP:** applied only if set in `tauri.conf.json`. Nonces and hashes are injected at compile time. WASM needs `'wasm-unsafe-eval'`. https://v2.tauri.app/security/csp/

### Electron

**Verified:**
- **Version:** latest stable is 45.7.0 (2026-12-09), with Chromium 156 and Node 24.23. https://releases.electronjs.org/
- **Security checklist** has 20 items: context isolation (default since v12), sandbox (default since v20), no Node integration for remote content, CSP, and validating IPC senders. https://www.electronjs.org/docs/latest/tutorial/security
- **Performance guidance:** module loading is "surprisingly expensive, especially on Windows". Bundle the code and use Web Workers for CPU-heavy work. https://www.electronjs.org/docs/latest/tutorial/performance
- **`utilityProcess`** provides child Node processes. https://www.electronjs.org/docs/latest/api/utility-process

### Progressive Web App (installed through Edge or Chrome)

**Verified:**
- Service workers need a secure context. `http://localhost` qualifies. https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API
- **Storage quota:** Chromium allows up to 60% of disk per origin. "Best-effort" origins can be evicted under storage pressure, and eviction deletes the whole origin, including IndexedDB. `persist()` is auto-decided without a prompt. https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria
- **Assumption:** a PWA has no native process or shell access. Installing it requires an HTTPS-hosted origin, and progress disappears if the user clears site data.

### Java + JavaFX

**Verified:**
- **Version:** JavaFX 27 requires JDK 25 or later. Its WebView uses WebKit. https://openjfx.io/ and https://github.com/openjdk/jfx/blob/master/doc-files/release-notes-27.md
- **Packaging:** jpackage produces `exe` or `msi` installers with a jlink-trimmed runtime. https://docs.oracle.com/en/java/javase/25/jpackage/packaging-overview.html
- **Assumptions:**
  - The bundled runtime is roughly 50–100 MB; this was not verified.
  - Teaching JavaScript would still need an embedded WebView.
  - None of the developer's React skills would carry over.

### Neutralinojs and Wails

**Verified:**
- **Neutralinojs** v6.11.0 (2026-11-30) uses the operating system's browser library. https://neutralino.js.org/docs/
- **Wails** latest stable is v3.1.0 and uses a Go backend. Read via the GitHub API.

### Third-party benchmark (not official; empty app, Windows, CI runner, author notes "a margin of error")

Source: https://github.com/Elanis/web-to-desktop-framework-comparison

| Framework | Build size | Memory (release) | Startup (release) |
|---|---|---|---|
| Electron | ≈374 MB | ≈282 MB | ≈193 ms |
| Tauri | ≈3 MB | ≈313 MB | ≈658 ms |
| Wails | ≈11 MB | ≈318 MB | ≈575 ms |
| Neutralino | ≈2 MB | ≈515 MB | — |
| Flutter | ≈25 MB | ≈104 MB | ≈126 ms |

**Takeaway:** on Windows, Tauri's clear advantage is download and disk size, not RAM. Both Tauri and Electron run a Chromium engine; Tauri shares the system's WebView2.

---

## 2. Weighted comparison

Scores run from 1 (poor) to 5 (excellent). Weights reflect the stated requirements. A score of "—" means the option cannot meet a hard requirement.

| Criterion | Weight | Tauri 2 + React | Electron + React | PWA (React) | JavaFX | Neutralino |
|---|---:|---:|---:|---:|---:|---:|
| Fully offline core | 5 | 5 | 5 | 3 ¹ | 5 | 5 |
| Startup time | 3 | 4 | 4 | 4 | 3 | 4 |
| Install size | 3 | 5 | 2 | 5 | 3 | 5 |
| Memory | 3 | 3 | 3 | 4 | 3 | 3 |
| Rendering quality (SVG/CSS/Canvas) | 4 | 5 | 5 | 5 | 3 | 4 ² |
| Durable local storage | 4 | 5 | 5 | 2 ¹ | 5 | 4 |
| Native access when needed (files, sandboxed processes) | 2 | 5 | 5 | 1 | 5 | 3 |
| Security model (least privilege) | 4 | 5 | 4 | 4 | 3 | 3 |
| Fit with the developer's JS/TS/React/Vite skills | 5 | 5 | 5 | 5 | 1 | 4 |
| Toolchain complexity | 2 | 3 ³ | 4 | 5 | 3 | 4 |
| Long-term maintenance and ecosystem | 3 | 4 | 5 | 4 | 3 | 2 |
| **Weighted total** (max 190) | | **176** | **167** | **151** | **128** | **150** |

**Notes on the scores:**

1. **PWA offline and storage:**
   - Offline use works after installation, but installation itself requires an HTTPS origin.
   - Storage can be evicted.
   - The user can wipe progress by clearing site data.
2. **Neutralino rendering:** it uses whichever system webview is installed. That is WebView2 on Windows, so the score is fine on Windows but unpredictable on other platforms.
3. **Tauri toolchain:** it needs Rust and the MSVC Build Tools, a multi-gigabyte one-time install. The frontend developer never writes Rust for this app.

---

## 3. Rendering technology by feature

| Feature | Choice | Why |
|---|---|---|
| Knowledge map (~210 nodes, ~290 edges) | **SVG** | Accessible: each node is a focusable `role="button"` element. Crisp at any zoom, and CSS-styleable. The vendor benchmark (https://www.yworks.com/blog/svg-canvas-webgl) shows SVG at 60 fps up to ~1k elements, and our map is well below that. Pan and zoom set one `transform` attribute, so no React re-render happens per frame. |
| Depth / 2.5D feel | **CSS** gradients, shadows, one static `perspective` plane | No per-frame cost; the GPU composites it. |
| Lesson diagrams | **SVG + HTML** | Small, interactive and keyboard-operable. |
| Drag and drop | **DOM + Pointer Events** | Supports mouse, touch and keyboard, with no dependency. |
| WebGL / Three.js | **Not used** | No current learning activity needs real 3D. It would add roughly 600 KB, GPU load and a fallback path. Revisit only for a specific activity, such as a 3D visualisation of a distributed system. |

Canvas or WebGL become worth it only past roughly 1–2k simultaneously visible elements. That figure is an inference from the benchmark above, not a measurement of our map.

`prefers-reduced-motion` (https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion) follows the Windows "Show animations" setting, and the app adds its own in-app override.

---

## 4. Supporting choices

| Need | Options considered | Choice | Evidence |
|---|---|---|---|
| Code editor | CodeMirror 6, Monaco | **CodeMirror 6** (`codemirror` 6.0.2, `@codemirror/view` 6.44) | Modular ES modules bundled by Vite (https://codemirror.net/docs/guide/). Monaco's npm package unpacks to 80 MB, and its workers cannot load from `file://` (https://github.com/microsoft/monaco-editor). **Measured:** our lazily loaded CodeMirror chunk is 506 KB raw / 169 KB gzip. |
| Running untrusted JS | Same-origin Worker, sandboxed iframe + Worker, QuickJS-WASM, ShadowRealm | **Opaque-origin sandboxed iframe + a fresh Worker per run** | `Worker.terminate()` stops a worker "at once" (https://developer.mozilla.org/en-US/docs/Web/API/Worker/terminate). An iframe sandboxed without `allow-same-origin` gets an opaque origin (https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe). ShadowRealm is at Stage 2.7 and is not a security boundary (https://github.com/tc39/proposal-shadowrealm). QuickJS-WASM 0.32 (https://github.com/justjake/quickjs-emscripten) is the upgrade path if deterministic memory and step limits are ever needed. |
| Local persistence | IndexedDB, localStorage, Tauri Store/SQL plugin | **IndexedDB**, with localStorage and memory fallbacks | Works identically in WebView2, Edge and Chrome. Needs no Rust plugin or extra permission. Our data is small (≈100 KB). |
| Future SQL lab | sql.js, PGlite | **sql.js** (planned) | sql.js 1.17.0 has a WASM file of 688 KB. PGlite 0.6.3 is pre-1.0 with about 16 MB of raw files (https://pglite.dev/docs/about). |
