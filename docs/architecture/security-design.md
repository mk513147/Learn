# Security design

## 1. Threat model

This is a single-user, offline desktop app, so the main risks are not remote attackers. They are:

1. **Learner-written code** (or pasted code) that:
   - freezes the app;
   - reads or corrupts progress data;
   - reaches the network;
   - reaches native APIs.
2. **Imported files**, such as a malicious or corrupted backup.
3. **Lesson content** rendered as HTML, which would be an XSS-style injection if content were ever user-supplied.
4. **Over-privileged native shell:** for example, a webview that can run OS commands or read arbitrary files.

**Out of scope:** an attacker who already controls the user's Windows account.

## 2. Controls

### 2.1 Application document (`index.html`)

The production build injects this CSP (see `vite.config.ts → cspPlugin`):

```
default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:;
font-src 'self'; connect-src 'self'; frame-src 'self'; worker-src 'self' blob:; object-src 'none';
base-uri 'none'; form-action 'none'
```

- **No `unsafe-eval` and no inline scripts.** `style-src 'unsafe-inline'` is needed only because CodeMirror injects `<style>` elements.
- **Lesson text is never rendered as HTML.** `RichText` turns a small Markdown subset into React elements. The code highlighter produces React spans, not `innerHTML`. There is no `dangerouslySetInnerHTML` anywhere in `src/`.

### 2.2 Code execution sandbox

Learner code runs through three nested isolation layers.

| Layer | Mechanism | What it prevents | Verified by E2E |
|---|---|---|---|
| Opaque origin | `<iframe sandbox="allow-scripts">` **without** `allow-same-origin` | Access to the app's DOM, IndexedDB, localStorage and cookies, and to any Tauri bridge in the parent | ✓ `document`, `window` and `localStorage` are undefined in learner code |
| Network block | `sandbox.html` CSP: `default-src 'none'; connect-src 'none'` | `fetch`, XHR and WebSocket, even if a reference were recovered | ✓ the CSP is present; the APIs are also deleted |
| Capability removal | The worker deletes `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `importScripts`, `indexedDB`, `caches`, `BroadcastChannel`, `Worker` and others **from the global and its prototype chain** before running learner code | Defence in depth | ✓ all `undefined`, including through `Object.getPrototypeOf(self)` |
| Worker per run + `terminate()` | Fresh Worker for every run. The iframe kills it at the timeout (0.5–10 s; default 2 s). A parent watchdog rebuilds the iframe if it ever stops answering. | Infinite loops, runaway timers, state leaking between runs | ✓ `while(true){}` stopped at ~2.5 s with the UI responsive |
| Output limits | 200 console lines × 2,000 chars; 50,000-char code limit; results coerced to plain strings in the parent | Memory flooding, and injection through results | Unit and E2E |
| `unsafe-eval` scope | Granted **only** in `sandbox.html`'s CSP, never in the app document | Prevents eval anywhere privileged | ✓ the app's CSP is checked in E2E |

**Page labs (added 2026-12-21).** HTML, CSS and JavaScript labs keep learner code inside the same Worker. The script sees a DOM *shim*: plain JavaScript objects that imitate `document`, written inside `sandbox.html`. It never touches a real document. After each change the Worker posts a plain-data copy of the page (tags, attributes and text) to the app, which coerces it again. A separate preview frame then draws it:

| Layer | Mechanism | What it prevents | Verified by |
|---|---|---|---|
| Opaque origin | `public/preview.html` in `<iframe sandbox="allow-scripts">` without `allow-same-origin` | Access to the app's DOM, storage and Tauri bridge | E2E: `self.origin === 'null'`, reading `parent.document` throws `SecurityError` |
| One known script | CSP `script-src 'sha256-…'` allows only the frame's own script (hash kept in step by `scripts/hash-preview.mjs`, checked by `preview.test.ts`). No `unsafe-inline` or `unsafe-eval` for scripts | Any script in learner markup, even if the allowlist below were bypassed | Unit test; E2E: a `<script>` and an `onerror` attribute do nothing |
| Network block | CSP `default-src 'none'`, `connect-src 'none'`, `img-src data:`, `frame-src 'none'`, `form-action 'none'` | Fetches, remote images, nested frames, form posts | E2E: `fetch` fails inside the frame |
| Element and attribute allowlist | The frame builds elements itself from the plain data. It drops `script`, `iframe`, `object` and other unknown tags; every `on…` attribute; `javascript:` and `data:` links; `srcset`, `srcdoc`, `formaction`, `target`; and any `src` that is not a `data:image` | Script and navigation through markup | E2E: none of them reach the drawn page |
| Events as data | Clicks, typing and focus in the preview are prevented there and sent to the Worker as small plain objects; the Worker runs the learner's handlers on the shim | Real navigation or form submission from the preview | E2E: a link and a submit button do nothing |
| Live session limits | A live page keeps its Worker so handlers can run; the iframe pings it every 500 ms and terminates it if it stops answering, and a handler gets the normal time limit | Infinite loops in event handlers | E2E: a click handler with `while (true) {}` is stopped and reported |

**Practice storage.** A page lab has its own small `localStorage`: a plain object in the Worker, text only, at most 100,000 characters. What the page saves is sent to the app as data, checked again there, and kept with the lab's drafts, so a reloaded page finds it. The real `localStorage` stays out of reach.

Layout checks (computed style, size and position at a set screen width) are measured in a hidden copy of the same preview frame. They return plain numbers and strings only.

**Residual risks (accepted, documented):**

- **CSS is not filtered.** Learner CSS can restyle or hide anything inside the preview frame, but the frame has no network access, so it cannot load fonts, images or other remote resources.
- **No precise memory cap:** learner code can allocate a lot of memory within the timeout. A worker that crashes from running out of memory is reported as an error, and the watchdog recovers.
- **Faked test results:** learner code can call the worker's `postMessage` to fake test results. It's the learner's own code in a single-player app, so the only person affected is the one cheating.
- **Upgrade path:** QuickJS compiled to WASM, using `memoryLimitBytes` and interrupt handlers, if deterministic limits become necessary.

### 2.3 Terminal simulator

- **No operating-system shell exists anywhere in the app.**
  - The terminal is a TypeScript interpreter over an in-memory `VirtualFileSystem`.
  - Commands come from an explicit allowlist looked up with `hasOwnProperty`, so names like `constructor` cannot reach prototype methods. A unit test covers this.
- **Path normalisation clamps `..` at the virtual root.**
  - Windows paths such as `C:\…` are just non-existent names.
  - NUL bytes and paths over 1,024 characters are rejected.
  - `rm -r /` is refused.
- **Limits** cap file size at 100 KB, the node count at 5,000, input at 2,000 characters, output at 500 lines per command, and scrollback at 1,000 lines.
- Network, editor and `sudo` commands return an educational message.

**If a real terminal is ever considered** (not built; this is a requirement for any future proposal):

- Run commands in a Rust sidecar, never through the webview's shell plugin with free-form input.
- Use a strict allowlist of `{program, fixed argument patterns}`.
- Pass arguments as an array, never through a concatenated string.
- Run inside a dedicated, disposable working directory under the app's data folder.
- Use no inherited environment secrets, and enforce time and output limits.
- Grant a Tauri capability scoped to that sidecar only.

Even then, prefer a container or WASM toolchain over host execution.

### 2.4 Imports and storage

- Backups are size-limited, parsed as JSON and validated structurally before use. They never execute anything.
- Corrupted progress is quarantined, not deleted, and recovery is announced in the UI.

### 2.5 Tauri capabilities (built and verified 2026-12-12; see `src-tauri/README.md`)

- **Only `core:default`, `updater:default` and a scoped `opener:allow-open-url` are granted to the `main` window, plus the app's own Java and project commands.** The app uses no fs, shell, http, sql or process plugins. The dialog plugin is there for the native side only (§2.9); the page has no permission for it. The updater is covered in §2.6, the opener in §2.7 and Java in §2.8.
  - **Verified in the packaged app:** `plugin:fs|read_text_file` and `plugin:shell|execute` are rejected as *"not allowed by ACL"*, and unknown commands as *"not found"*.
- **The Tauri-managed CSP is intentionally `null`.** The two meta-tag policies above remain in force; a Tauri-injected policy would also cover `sandbox.html` and break it.
  - **Verified in WebView2:**
    - The app window refuses `eval` and injected inline scripts.
    - The sandbox frame has an opaque origin, and cannot fetch, reach its parent or read storage.
- **Tauri injects its IPC object into the sandbox iframe as well.** Two layers keep it out of reach:
  - the iframe's `connect-src 'none'` blocks the IPC transport, so calls never get a response;
  - learner code runs in a Worker, which has no IPC object at all.

  Both are asserted by the E2E suite against the packaged app.
- **The app document's `connect-src`** allows only `'self'` and Tauri's IPC channel (`ipc:`, `http://ipc.localhost`), so even a compromised dependency cannot exfiltrate data from the page.

### 2.6 Automatic updates (added 2026-12-13)

- **Mechanism:** Tauri's official `tauri-plugin-updater`. No custom download or install code.
- **One fixed endpoint:** `https://github.com/mk513147/Learn/releases/latest/download/latest.json`, set in `tauri.conf.json`. The page cannot choose another URL, and plain HTTP is refused.
- **Signed updates only:** every installer is signed with the project's updater key (minisign). The public key is built into the app, and the plugin refuses an installer whose signature does not match. A compromised GitHub account alone cannot push a working update; the private key is also needed.
- **The private key** lives outside the repository, at `%USERPROFILE%\.tauri\code-odyssey-updater.key`. Its file permissions are limited to the owner's Windows account. It has **no password** at the moment, so anyone who can read that file can sign updates. Back it up offline: if it is lost, installed apps can never update again.
- **The download happens natively, not in the page.** The page only calls `plugin:updater|check` and `download_and_install` over IPC; the web document still cannot reach the network.
- **Before installing,** the app writes progress to storage and refuses to start the update if that fails.
- **The sandbox frame cannot call the updater.** Its `connect-src 'none'` blocks the IPC transport, as in §2.5.
- **This is not code signing.** Windows SmartScreen still warns on the first manual install until the app has an Authenticode certificate.

### 2.7 Ask my AI (added 2026-12-28)

- **The app never contacts an AI service.** It builds a question, copies it to the clipboard and asks the operating system to open the learner's own assistant.
- **Fixed addresses only:** the official `tauri-plugin-opener` may open only the assistant addresses listed in `capabilities/default.json`. Files, folders and other addresses are not granted, and the plugin's automatic link handling is off. A unit test checks that every address the app builds is on that list.
- **What is shared:** the topic, its summary, the chosen part of the lesson and the learner's question. Progress, notes, exercises and answer keys are never included. The dialog shows the full text before anything is opened.
- **Exercises:** the button exists only on the lesson screen. This is a learning aid, not a way to prevent cheating.

### 2.8 Java labs (added 2026-12-28)

A Java lab builds and runs the learner's program with the JDK installed on the computer. **This is not a sandbox:** Java has no usable one any more (its Security Manager was switched off for good in Java 24), so the program has the learner's own rights, as it would in any editor. The lab says so under the editor. The design keeps everything else away from that power:

- **Only a press on Run starts it**, with the text in the editor. Lessons, imported progress files and Ask my AI contain nothing that runs.
- **Three commands of our own** (`src-tauri/src/java.rs`): look for a JDK, run one exercise, stop it. `build.rs` lists them, so each needs a permission in `capabilities/default.json`, for the main window only.
- **The page cannot choose what is started.** It sends file contents, checked file names (no `..`, drives or absolute paths), keyboard input and a time limit. The program, its options and the folder are fixed on the native side.
- **Learner JavaScript cannot reach it.** It runs in a Worker without any Tauri object, inside a frame that cannot make requests. As a second lock, a run needs a random pass that only the app window receives. Tauri does put its bridge into sandboxed frames on Windows, but their calls get no answer, so they cannot learn the pass. The packaged-app E2E tries every route from both frames with a program that would leave a file behind.
- **Limits:** one program at a time, 256 MB of memory, 64 KB of output, a time limit enforced inside Java and again by the app, and a temporary folder that is removed after each run.
- **Finding Java** reads the `release` file of the usual JDK folders. On Windows it also asks the `java` on the PATH. Nothing is downloaded or installed by the app; it only opens the page of adoptium.net.

### 2.9 Project labs: Check my project (added 2026-12-28)

In the Spring Boot lessons, learners build a Maven project in their own editor. The app checks it (`src-tauri/src/project.rs`, `src-tauri/java/Project.java`). Everything of §2.8 holds here too, including the pass and "one program at a time". In addition:

- **The learner's folder is only read.** The project is copied to a temporary folder, without links, build results, `.git` or `.mvn`, up to 3,000 files and 60 MB. The checks are added to the copy, and Maven runs there. The copy is removed afterwards.
- **It runs the code in that folder,** including what its `pom.xml` asks Maven to do, with the learner's own rights. The screen says so and asks learners to check only projects that they trust.
- **The page never names a folder.** The learner chooses it in a window of the operating system, which the native side opens. The page only sends a short key. The chosen folders are kept in `project-folders.json` in the app's data folder.
- **Making a starter project** writes only `pom.xml`, `README.md`, source files and resources with checked names, and the official Maven wrapper that is part of the app. It always makes a new folder and never writes over an existing one.
- **Maven** is downloaded once from Maven Central, over HTTPS, to the app's data folder. It is used only if its SHA-512 is the one written in `Project.java`. The project's own wrapper is not run. Libraries go to the usual `.m2` folder, so the learner's editor shares them.
- **Stopping:** the helper ends Maven, the tests and their PostgreSQL when the app closes its input. That also happens when the app crashes.

## 3. Privacy

- The app has no accounts, no telemetry, no analytics and no remote fonts or CDNs.
- **The one outgoing request the app makes by itself** is the update check: a GET to GitHub for `latest.json`, sent from the native side, a few seconds after start-up and only when online. It carries no progress or personal data; GitHub sees the usual request details, such as the IP address. Learners can turn it off in Settings → Updates.
- **Checking a project** lets Maven download itself and the project's libraries from Maven Central (or the mirror in the learner's Maven settings). Nothing about the learner or the project is uploaded.
- The E2E suite records every request **the web page** makes during a full session and asserts that **zero** leave `localhost`. The native update check is outside the page, so this suite does not see it.
