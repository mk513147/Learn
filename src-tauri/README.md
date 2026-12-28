# Tauri 2 desktop shell

**Built and verified on 2026-12-12** on Windows 10 Pro 19045, with Rust 1.100.1 (MSVC), Visual Studio Build Tools 2022 17.14, Windows SDK 10.0.19041, Tauri 2.13 and WebView2 158.

| Output | Size |
|---|---|
| `target/release/code-odyssey.exe` | 3.4 MB |
| `target/release/bundle/nsis/Code Odyssey_0.1.0_x64-setup.exe` | 3.2 MB |
| `target/release/bundle/msi/Code Odyssey_0.1.0_x64_en-US.msi` | 3.8 MB |

The installers embed the WebView2 bootstrapper (`embedBootstrapper`), so they install the runtime on machines that lack it. Windows 10 1803+ and Windows 11 normally already have WebView2.

## One-time setup (Windows)
1. Install the Microsoft C++ Build Tools with the **"Desktop development with C++"** workload. That workload includes MSVC and a Windows SDK. See https://v2.tauri.app/start/prerequisites/
2. Install Rust with rustup, using the default MSVC toolchain. For example, run `winget install Rustlang.Rustup`, or use https://rustup.rs.
3. Run `npm install` in the project root. It installs `@tauri-apps/cli`.

## Commands (from the project root)
```powershell
npm run desktop:dev      # desktop window over the Vite dev server (http://localhost:5173)
npm run desktop:build    # release exe + NSIS and MSI installers (first build ≈ 11 min, rebuilds ≈ 2.5–5 min)
npm run desktop:icons    # re-render icons from public/favicon.svg (also writes mobile icons; only icon.ico/png are used)

# The end-to-end suite against the packaged app (refuses to wipe existing learner progress):
$env:E2E_APP = "$PWD\src-tauri\target\release\code-odyssey.exe"; npm run test:e2e
```
With a test build that has its own `identifier`, also set `E2E_APP_IDENTITY` to that identifier. Then the suite checks a real Spring Boot project through the app (it cannot click in the system's folder window, so it writes the answer where the app keeps it).

The packaged-app run starts the exe with WebView2 remote debugging enabled on a local port, `WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS=--remote-debugging-port=9333`. That is set only in the test's environment, never in the app.

## Security configuration (verified inside the packaged app)
- **IPC permissions:**
  - `capabilities/default.json` grants `core:default`, `updater:default`, and `opener:allow-open-url` limited to the AI assistant addresses used by Ask my AI and the Java download page. `lib.rs` registers three commands of our own, `java_check`, `java_run` and `java_stop`, for the Java labs, and six `project_…` commands for "Check my project" (see §2.8 and §2.9 of the [security design](../docs/architecture/security-design.md)). `cargo test` covers them.
  - In the packaged app, `plugin:fs|read_text_file` and `plugin:shell|execute` are rejected with *"not allowed by ACL"*. Unknown commands are rejected with *"not found"*.
- **Sandbox frame and learner code:**
  - Tauri does inject its IPC object into the sandbox iframe. The iframe's CSP (`connect-src 'none'`) blocks the IPC transport, so a call never receives a response.
  - Learner code runs in a Worker inside that iframe and cannot see the IPC object at all.
- **Content Security Policy:**
  - `app.security.csp` is `null` on purpose. The build already emits a strict CSP meta tag in `index.html` and a separate, network-blocking CSP in `sandbox.html`. A Tauri-injected policy would also apply to `sandbox.html`, and would remove the `'unsafe-eval'` that the learner-code sandbox needs.
  - Both meta policies are enforced in WebView2: the app window refuses `eval` and injected inline scripts, and the sandbox frame cannot fetch anything.
- **The app's own CSP blocks Tauri's `http://ipc.localhost` transport.** This is acceptable because the app never calls IPC: 0 IPC requests across the whole E2E session. If a future feature needs IPC, add `ipc: http://ipc.localhost` to `connect-src` in `vite.config.ts`, together with the matching narrowly scoped capability.
- **Data location:** IndexedDB data lives in WebView2's profile under `%LOCALAPPDATA%\dev.codeodyssey.app\`. It survives the app being killed and relaunched.

## Known behaviour
- **Export** saves the backup straight into the user's Downloads folder, with WebView2's download notification and no "Save as" dialog.
  - If the app is killed within about a second of exporting, WebView2 discards the unfinished download. After 5 seconds the file was safe in testing.
  - A future option is a native "Save as" dialog, using the `dialog` and `fs` plugins with a capability scoped to the chosen file.
- The installers are **not code-signed**, so Windows SmartScreen will warn on first install until a signing certificate is added (`bundle.windows.certificateThumbprint`).
