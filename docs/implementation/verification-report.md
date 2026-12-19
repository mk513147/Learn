# Verification report

**Date:** 2026-12-12, updated 2026-12-13 after the beginner-friendliness pass ([§7](#7-beginner-friendliness-pass-2026-12-13)) · **Machine:** Windows 10 Pro 19045, 8 GB RAM, Node 24.21, Microsoft Edge and WebView2 158, Rust 1.100.1, Tauri 2.13

This report lists only what was run and observed. Anything not run is listed under [Not verified](#11-not-verified).

**The suite runs against two targets:**
1. The production web build in headless Microsoft Edge.
2. **The packaged Tauri desktop app itself**: the release `code-odyssey.exe` in its real window. This is section 5.

## 1. How to reproduce

```powershell
npm install
npx tsc -b                 # strict type check
npm test                   # unit tests (run from PowerShell; see note)
npm run build              # production build into dist/
npm run test:e2e           # end-to-end run against dist/ in headless Edge
npm run desktop:build      # Tauri release build + installers (needs Rust + MSVC Build Tools)
$env:E2E_APP = "$PWD\src-tauri\target\release\code-odyssey.exe"; npm run test:e2e   # same suite inside the desktop app
```

**Note on Git Bash:** Vitest does not start under Git Bash on this machine. Git Bash reports the drive as `/d/`, Node expects `D:`, and the resulting config lookup fails. Run the tests from PowerShell or cmd.

`npm run test:e2e` writes these files:
- `test-results/e2e-results.json`: every check, its timing and the measured metrics.
- `test-results/screens/*.png`: screenshots of the key screens, kept for manual visual review.
- `test-results/fail-N.png`: a screenshot of any failure.

## 2. Static checks

| Check | Result |
|---|---|
| `tsc -b` (strict, `noUncheckedIndexedAccess`, `noUnusedLocals/Parameters`) | Pass, no errors |
| `vite build` | Pass |
| Content validation (`validateCurriculum`, run inside the unit tests) | Pass: 12 modules and 214 topics. The prerequisite graph has no cycles or dangling ids, and every authored activity is well formed. |
| Beginner lint (`src/content/lint.ts`, run inside the unit tests) | Pass for all 21 authored lessons. No forward references, no sentence over 26 words, every `[[term]]` defined, and every lesson has an analogy, a summary and a walk-through or diagram. |

### Bundle sizes (production)

| Chunk | Raw | Gzip | Loaded |
|---|---|---|---|
| `index-*.js` (app, map, lessons) | 440 KB | 139 KB | At startup. It was 371 KB before the beginner pass; the growth is the new lesson content, the concept lexicon and the explainer components. |
| `CodeEditor-*.js` (CodeMirror 6) | 507 KB | 170 KB | Lazily, the first time a code lab opens |
| `ActivityScreen-*.js` | 38 KB | — | Lazily |
| `index-*.css` | 43 KB | 9.7 KB | At startup |

## 3. Unit tests: Vitest, 78 tests, all passing (88 after §8, 101 after §9, 109 after §10)

| File | Tests | What it covers |
|---|---|---|
| `src/engine/progress/engine.test.ts` | 22 | Node states: entry topics are available and dependants locked. A topic goes to in-progress, then mastered only when **all** required activities pass. Submissions for locked topics and unknown activities are rejected. XP is awarded only on the first pass. Hint and solution-reveal penalties. Level curve. Duplicate `submissionId` is ignored. Review scheduling. A failed review resets the box and marks the topic weak. Mastery after viewing the solution is marked as assisted. Wrong answers are recorded. `parseProgress` accepts valid state and rejects malformed state. |
| `src/engine/terminal/terminal.test.ts` | 16 | Tokenizer (quotes, operators, unterminated quotes). `pwd`, `cd`, `~` and `..`. Traversal is clamped at `/` and nothing outside the virtual filesystem is readable. NUL and over-long paths are rejected. `rm -r /` is refused. `mkdir -p`, `touch`, redirection, `cat`, `grep -i -n`, pipes, `rm`, `mv` and `cp`. `&&` versus `;`. Guidance for unsupported and Windows commands. File size limits. History. The command-line mission completes with real commands. |
| `src/persistence/persistence.test.ts` | 13 | Fresh start. Round-trip with a backup snapshot. Corrupt data is recovered from the backup and quarantined. With no valid backup, progress resets and the corrupt data is kept. Read errors count as corruption, not crashes. Save failures propagate so the UI can retry. Backups round-trip. Invalid JSON, wrong format, newer version, invalid progress and files over 5 MB are each rejected with a clear message. Settings are sanitised field by field. |
| `src/engine/grading/grading.test.ts` | 9 | Free-text normalisation. Correct and empty quiz submissions. Multi-select needs the exact set. Option-specific feedback. Ordering: the correct order passes and violated dependencies are explained. The shuffle never returns the solved order. Matching needs every card placed correctly. |
| `src/content/content.test.ts` | 18 | The curriculum has no structural errors (ids, prerequisites, cycles, activities). All 12 modules have topics. Every authored topic is reachable through authored prerequisites. There is an authored entry topic. Every authored quiz is passable. The validator detects unknown prerequisites, cycles, duplicate ids and missing activities. **Beginner lint:** every lexicon concept maps to a real topic; there are no forward references (diagram text included), no sentences over 26 words and no undefined `[[terms]]`; every lesson has an analogy, a summary and a walk-through or diagram; trace steps point at real lines. Four tests check that the lint itself catches planted problems. |

The unit tests do not cover achievements, the IndexedDB or localStorage stores, or schema migration beyond version 1. The end-to-end run checks achievements, and it checks persistence against the real browser stores.

## 4. End-to-end tests in Edge: 45 checks, all passing

The script is `scripts/e2e.mjs`, which uses `playwright-core` to drive the installed Microsoft Edge in headless mode. It runs against the production build served locally by `vite preview`. **Every request to a host other than localhost is aborted**, so the final check proves the app makes no outside calls.

On 2026-12-13, after the beginner pass, the build passed **45/45 in each of two consecutive runs**. Before that pass it passed 42/42 three times in a row on 2026-12-12. The table numbers the original 40 checks. The checks added since are listed first and run at the matching points in the flow. Section 7 lists what changed in the existing checks.

| # | Check (added after the first report) |
|---|---|
| — | CSP: the app window refuses `eval` and injected inline scripts. The probe runs in a fresh task, so the debugger's own evaluation cannot bypass CSP. |
| — | CSP: the sandbox frame has an opaque origin, cannot `fetch` (blocked by `connect-src 'none'`), cannot touch its parent document, and cannot read storage. |
| — | How Code Executes: the pipeline diagram changes stage; the error walk-through reaches the ReferenceError; the quiz masters the topic and unlocks Variables |
| — | Variables walk-through: the changed variable is marked and shows its new value |
| — | Operators, Conditionals and Objects quizzes pass and master each topic. The incident needs all three on the path. |

| # | Check |
|---|---|
| 1 | Cold start: the app boots and renders the full knowledge map (214 nodes) |
| 2 | A fresh learner sees entry topics as available and dependent topics as locked |
| 3 | Clicking a node opens the topic panel; a locked topic explains which prerequisites are missing |
| 4 | Search finds a topic and the map flies to it |
| 5 | Wheel zoom and drag pan change the viewport and keep working afterwards |
| 6 | Keyboard: Tab reaches map nodes and Enter opens the panel |
| 7 | A lesson opens with all sections. Since the beginner pass this check also covers the New words box (4 entries), the analogy (5 pairs, revealed when scrolled into view), the summary, and a glossary definition shown on keyboard focus. On the walk-through it checks: no Variables panel before variables are taught; Next and Back move the highlighted line and the output; Play runs to the end. |
| 8 | An empty assessment submission is rejected without recording an attempt |
| 9 | Wrong answers fail, show explanations and are recorded |
| 10 | Correct answers pass, award XP and master the topic |
| 11 | Mastering a topic unlocks its dependants on the map (now How Code Executes; Variables stays locked) |
| 12 | Progress survives an application restart (page reload) |
| 13 | Code lab: failing tests are reported, then a correct solution passes |
| 14 | Sandbox: an infinite loop is terminated and the UI stays responsive |
| 15 | Sandbox: learner code cannot reach the network, storage, DOM or parent window |
| 16 | Sandbox: syntax and runtime errors are reported with line numbers |
| 17 | Code lab: the draft survives navigating away mid-exercise |
| 18 | The Variables topic can be mastered (code lab plus quiz) |
| 19 | Flagship lesson Functions & Scope: scope diagram, quiz and pure-function lab |
| 20 | Terminal: helpful errors, path traversal clamped at `/`, mission completes |
| 21 | Terminal: the session is restored after a restart by replaying commands |
| 22 | Terminal: long sessions keep scrollback bounded (1,000 lines) |
| 23 | The client–server message diagram advances; the assessment passes and unlocks the request lifecycle |
| 24 | Drag and drop (ordering): a wrong order gets dependency explanations; real pointer drags and keyboard reordering both work |
| 25 | Drag and drop (matching): pointer drag and click-to-place both work; wrong matches get specific feedback |
| 26 | Debugging simulator: reproduce and fix the expired-session bug, then see the root cause |
| 27 | Profile: achievements, mistake journal and module progress are shown |
| 28 | Personal notes persist |
| 29 | Settings: the light theme and reduced motion apply and persist |
| 30 | The operating system's reduced-motion preference is honoured |
| 31 | Export downloads a valid backup file |
| 32 | An invalid import is rejected with a clear message; a valid import restores progress |
| 33 | Corrupted saved progress is recovered from the backup, not silently lost |
| 34 | Navigation edge cases: unknown route, unknown topic, locked activity, unauthored lesson |
| 35 | The layout adapts to window resizing without errors |
| 36 | 30 open/close cycles of a lesson plus an activity do not leak memory |
| 37 | 20 code-lab runs do not accumulate workers or memory |
| 38 | Map rendering performance over 120 programmatic pan frames |
| 39 | Zero requests left the machine during the whole session |
| 40 | No unexpected console errors or CSP violations |

### Measured metrics (Edge run of 2026-12-13)

| Metric | Value | Notes |
|---|---|---|
| Cold start to painted map | 714 ms | Includes opening the headless browser page. Earlier runs ranged from 604 to 782 ms. |
| Boot (script start to first render) | 29 ms | `window.__bootMs` |
| Map nodes rendered | 214 | All 12 modules |
| JS heap after start | 4.7 MB | CDP `Performance.getMetrics` |
| DOM nodes after start | 2,869 | |
| Infinite loop stopped after | 2,514 ms | Configured timeout of 2,000 ms, plus terminating and recreating the worker |
| Terminal lines after 110 `tree` commands | 1,000 | The scrollback cap holds |
| Heap across 30 open/close cycles | 5.1 → 5.5 MB | Listeners 388 → 388; DOM nodes 2,826 → 2,833 |
| Heap across 20 code-lab runs | 6.2 → 7.0 MB | One worker at a time; each run's worker is terminated |
| Map pan frame time | median 16.7 ms, p95 21.4 ms | 120 frames. **Headless skips most real rasterisation, so this understated the cost before the fix; see §5.** |
| External network requests | 0 | All non-localhost requests are aborted, and none were attempted |
| Console errors or CSP violations | 0 unexpected | The 3 errors logged on purpose by the CSP probes are recorded separately |

## 5. End-to-end tests inside the packaged desktop app

`E2E_APP=<path to code-odyssey.exe>` runs the same script against the **release build of the Tauri app**, in its real (non-headless) WebView2 window.
- **Connection:** the exe is started with WebView2 remote debugging on a local port, which is set only in the test's environment variables, and Playwright attaches over CDP.
- **Clean data:** the script clears the app's data before it starts. It refuses to do so if real learner progress exists, unless `E2E_RESET_APP_DATA=1` is set.
- **Persistence check:** the app process is **killed and relaunched**, not merely reloaded.
- **One extra check** runs only in this mode, so the total is 46 (43 before the beginner pass).

Rebuilt on 2026-12-13 after the beginner pass: **46/46 passed in each of two consecutive runs**. On 2026-12-12 the build passed 43/43. The build sizes are unchanged: a 3.4 MB executable, a 3.2 MB NSIS installer and a 3.8 MB MSI. The run of 2026-12-13 measured: process start to painted map 1.8 s, relaunch 1.7 s, pan median 16.2 ms and p95 21.2 ms.

| Extra check (desktop only) | Observed |
|---|---|
| The IPC permission list allows nothing beyond `core:default` | `plugin:fs\|read_text_file`: *denied, not allowed by ACL*. `plugin:shell\|execute`: *denied, not allowed by ACL*. Custom `run_command`: *not found*. `plugin:app\|version` (part of `core:default`): allowed. |
| The sandbox frame cannot use IPC | Tauri injects its IPC object into the iframe too, but the iframe's `connect-src 'none'` blocks the transport, so calls get **no response**. The Worker running learner code has no IPC object (`typeof __TAURI_INTERNALS__ === 'undefined'`). |

| Metric (packaged app, real window) | Value | Notes |
|---|---|---|
| App origin | `http://tauri.localhost` | |
| Process start to painted map | 1.5–2.9 s across four runs | An upper bound: it includes polling for the debugging port at 250 ms intervals and attaching Playwright |
| Relaunch to painted map (warm) | 1.8–2.7 s | Same caveat |
| Boot (script start to first render) | 42–81 ms | |
| JS heap after start | 4.6 MB | |
| Infinite loop stopped after | 2.5 s | |
| Heap across 30 open/close cycles | 5.1 → 5.4 MB | Listeners 389 → 389 |
| Heap across 20 code-lab runs | 6.2 → 7.4 MB | |
| **Map pan frame time** | **median 16.7 ms, p95 20.3 ms** | Before the fix below: **median 51.7 ms, p95 67.1 ms** |
| External requests / IPC requests | 0 / 0 | |
| Unexpected console errors | 0 | The 7 errors logged on purpose by the CSP and IPC probes are recorded separately |

### What the real window revealed: map panning at about 20–28 fps

Headless Edge reported 18 ms pan frames. The real WebView2 window, which rasterises fully on the GPU, measured a 52 ms median. A diagnostic run switched off one visual feature at a time:
- Removing the edges brought the median to 17 ms.
- Removing the region boxes brought it to 26 ms.
- Removing `backdrop-filter`, labels or gradients made almost no difference.

The fix keeps every visual element:
1. **Composite during gestures.** The SVG is its own GPU layer, pre-rendered 360 px beyond the viewport. Pan and zoom only change that layer's CSS transform. The real SVG transform is committed with a single repaint when the gesture settles, or sooner if the pre-rendered margin would run out. The container uses `overflow: clip`, so focus cannot scroll it.
2. **Cheaper repaints.** Edges and halos use `stroke-opacity` and `fill-opacity` instead of element `opacity`, which forced an offscreen layer per path.

Result in the real window: a median of 16.7 ms (60 fps). The p95 of 20–23 ms includes the one repaint when a 480 px drag passes the margin.

### Export in the real app (checked without Playwright's download handling)

A raw-CDP script clicked **Export** in the packaged app:
- WebView2 saved `code-odyssey-backup-<time>.json` **directly into the Downloads folder, with no "Save as" dialog**. The file's content matched the app.
- **If the app process was killed within about 1 s of exporting, WebView2 deleted the unfinished download. After a 5 s wait, the file survived the app exiting.**
- The toast now says the file was saved in the Downloads folder.

## 6. Visual review

I looked at the screenshots in `test-results/screens/` (Edge) and `test-results/tauri/screens/` (desktop app) myself. These defects showed up and were fixed before the final runs:

1. **Toasts piled up in the top-right corner** and covered the hints panel and the terminal objectives when several unlocks happened at once. Toasts now sit bottom-right, are capped at three at a time, and save errors and other persistent notices are never pushed out by them.
2. **The code editor used CodeMirror's light-theme token colours**, so keywords appeared dark blue on the dark background. The editor now uses the same `tok-*` colour classes as the lesson code blocks, and those classes have light-theme variants.
3. **A deep link to a topic (`#/map/<id>`, used by "See what unlocked") opened its panel but left the topic off-screen.** The map now flies to a selected topic when it is not comfortably visible beside the panel. An E2E assertion checks that the node lies inside the viewport and left of the panel.

### A race found by an intermittent failure

One Edge run failed the ordering check, and two later checks failed only as a knock-on effect. The cause was in the app, not the test:
- **The race:** after each arrow-key move, focus was restored in a `requestAnimationFrame`. If focus moved to another item within that frame, the late callback pulled it back, and the next key presses moved the wrong item.
- **The fix:** focus is now restored synchronously in a layout effect, and only if it was really lost. Focus is lost when React moves the focused `<li>` in the DOM, which happens when moving an item down.
- **The regression check:** a new E2E step presses `ArrowDown` three times quickly, then `ArrowUp` three times. The list must come back exactly in order. After the fix, the suite passed three consecutive runs.

## 7. Beginner-friendliness pass (2026-12-13)

Learner feedback had three points: lessons used words and code from later chapters, explanations were hard for beginners to follow, and there were no simple comparisons or animations. The response is described in the [roadmap](implementation-roadmap.md) (Phase 5.0) and the [content style guide](../product/content-style-guide.md). This is what was verified:

| Check | How | Result |
|---|---|---|
| The forward-reference checker finds real problems | It was run on the 7 lessons **before** the rewrite | 282 uses of later concepts and 4 overlong sentences were found. Examples: "engine", "parse" and `SyntaxError` in lesson 1; objects and `Array.isArray` in Variables; loops, objects and spread in Functions; Express code in two web lessons; Docker, CI and SSH in the command-line lesson. |
| The checker cannot pass broken content | 4 unit tests plant violations (a function in lesson 1, a server word, an undefined `[[term]]`, a long sentence) | All are caught. Words inside string literals are treated as text, not as code. |
| All 11 lessons, after the rewrite | `npm test` | 0 forward references (diagram text included), 0 sentences over 26 words, 0 undefined terms. Every lesson has an analogy, a summary and a walk-through or diagram. |
| New UI renders and works | E2E checks (see §4) plus a manual review of screenshots | Walk-throughs: Next, Back and Play work; the current line is highlighted; changed variables are flagged; output accumulates. A glossary definition appears on keyboard focus. The analogy reveals as it scrolls into view. The message diagram animates. |
| Desktop app | Rebuilt; E2E inside the packaged app | 46/46, twice |

Found and fixed during the review:
- **An emoji that Windows 10 cannot draw.** 🧑‍💼 showed as two overlapping glyphs, so it was replaced. The style guide now warns about combined emoji.
- **Tooltips spilling off-screen.** Definitions near the window edge now shift to stay visible, and they flip below the word when there is no room above.
- **A test race.** The settings check reloaded the window before an asynchronous IndexedDB write had finished. It failed once inside WebView2. The test now waits until the stored settings contain the change. The app's behaviour did not change: a user would only lose a setting by closing the app within milliseconds of changing it.

**Not verified:** whether the rewritten lessons are actually easier for beginners. Sentence length and forward references were measured. Comprehension was not, because no learners have tried the new text yet.

## 8. Automatic updates (2026-12-13, version 0.2.0)

| Check | Result |
|---|---|
| Unit tests | 88/88 pass, including 10 updater tests with a fake backend: unsupported in the browser, up to date, update available, "Later", a quiet automatic check when offline, plain-language errors, saving progress before installing, refusing to install when saving fails, and a failed signature |
| Browser E2E | 46/46 pass. The Updates card explains that the browser version cannot update itself |
| Desktop E2E (0.2.0 exe) | 47/47 pass |
| IPC permissions in the desktop app | `plugin:updater\|check` is reachable. `plugin:fs`, `plugin:shell`, `plugin:process\|restart` and `plugin:opener\|open_url` are *not allowed by ACL*, and the sandbox frame gets no IPC response |
| Signed build | `tauri build` produced `…_x64-setup.exe.sig`; `latest.json` carries that signature and the `mk513147/Learn` download URL |
| **Upgrade over a real 0.1.0 install** | The user's per-user NSIS install of 0.1.0, holding 290 XP and 3 mastered topics, was upgraded with the 0.2.0 installer (`/S`, exit code 0). Afterwards the app reports 0.2.0, and **the same 290 XP and 3 mastered topics** are stored and shown. Its data folder was backed up beforehand |
| Manual check before anything was published | It answered with a plain-language "no update information" message, and the app carried on |

**Verified later (2026-12-19):** the full automatic update. The user's installed app found the published 0.3.0 release, downloaded it, checked its signature, installed it and restarted, and they confirmed it works as expected. The user installs updates themselves; automated tests never touch the installed app.

## 9. Programming Fundamentals completed (2026-12-14)

Ten lessons were added, so all 17 topics of the module are now authored: Loops, Scope, Closures, Recursion, Arrays, Memory & References, Data Structures, Algorithms, Error Handling and Debugging. Each has new words, an analogy, at least one walk-through, a summary, common mistakes, real-world uses, an assessment and a code lab or debugging task. Some prerequisites were corrected so each lesson builds only on what came before (for example, Arrays now needs Loops, Functions and Objects).

| Check | How | Result |
|---|---|---|
| Beginner lint | `npm test` | 0 forward references, 0 sentences over 26 words, 0 undefined terms in all 21 lessons |
| **Content is correct when run** | New `src/content/correctness.test.ts` runs code the way the sandbox does | Every walk-through prints exactly the output it shows; every code-lab and debug solution passes all its tests while its starter or buggy code fails at least one; every typed "What does this print?" answer matches the real output |
| Multiple-choice output questions | Each one's code was run with Node (V8, the engine in WebView2) and compared with the marked answer | All 12 predict-output questions match, including the expected errors (`ReferenceError`, the temporal dead zone message). Of the 4 code-reading questions, the endless loop and the runaway recursion (`RangeError: Maximum call stack size exceeded`) were confirmed by running; the other 2 were checked by reading |
| Facts and error messages in the text | Checked in Node: default `sort` order, `let` vs `var` in loop closures, `finally` after `return`, Map/Set, `slice`/`splice`/`shift`, and the exact V8 error messages quoted | Match |
| Unit tests | `npm test` | 101/101 |
| Browser E2E | `npm run test:e2e` | 66/66. A new step restores a backup with the module mastered, then opens all 17 lessons and all 32 of their activities. No screen crashed and no console errors |

**Not verified:** the desktop E2E was not run for this change, and no learner has tried the new lessons yet.

## 10. How the Web Works completed (2026-12-19)

Twenty lessons were added, so all 22 topics of the module are authored: IP Addresses, DNS, TCP, TLS & HTTPS, HTTP, HTTP Methods, HTTP Status Codes, Headers, Cookies, Sessions, Local & Session Storage, CORS, How Browsers Work, the DOM, the CSSOM, the Rendering Pipeline, Browser Networking, HTTP Caching, CDNs and WebSockets. Each has new words, an analogy, an animated message sequence or stage pipeline, a summary, common mistakes, real-world uses, a practice game or code lab, and an assessment. CORS and HTTP Caching have code labs, so they now also need Functions, Conditionals and Objects; Local & Session Storage now needs Sessions and Objects.

Also in this release: Previous/Next buttons under every activity and Next lesson / Previous lesson along the learning path (`src/content/flow.ts`), and a two-finger trackpad scroll that zooms the knowledge map (sideways pans; a setting restores panning).

| Check | How | Result |
|---|---|---|
| Beginner lint | `npm test` | 0 forward references, 0 sentences over 26 words, 0 undefined terms in all 61 lessons. New lexicon concepts (packets, port, handshake, certificates, idempotency, web storage, CORS, DevTools, DOM, CSSOM, rendering steps, CDN, HTTP/2, WebSockets, XSS, CSRF) now guard later modules |
| Content is correct when run | `src/content/correctness.test.ts` | The storage walk-through prints what it shows; the CORS lab (7 tests) and caching lab (8 tests) solutions pass every test while their starter code fails |
| **Independent fact-check** | Two reviewers who did not write the lessons read all 20, ran both labs and checked every Content-Length byte count | No quiz had a wrong marked answer. 27 inaccuracies were found and fixed, among them: selector strength explained by "fewer elements" (it depends on the kind of selector), the CORS preflight rule, a credentialed read allowed without Allow-Credentials in the lab, the SameSite default (only Chrome and Edge use Lax), Content-Length counting bytes not characters, missing html/head nodes in the DOM tree, a CDN purge presented as a complete fix, and the TLS 1.3 handshake order |
| Learning path | New `src/content/flow.test.ts` | Every topic comes after all its prerequisites; practice is listed before assessments; Next/Previous link only authored lessons |
| Curriculum map | New test | `curriculum-map.md` marks exactly the 61 authored lessons |
| Unit tests | `npm test` | 109/109 |
| Browser E2E | `npm run test:e2e` | 111/111. New: trackpad scroll up/down zooms and sideways pans; a sequence diagram adds one row per step and a pipeline moves stage by stage; Next goes through every activity of a lesson and on to the next lesson, and Back returns. All 22 web lessons and their activities open without errors |

**Not verified:** the desktop E2E was not run for this change, and no learner has tried the new lessons yet.

## 11. Not verified

- **Uninstalling, and the MSI installer.** Upgrading with the NSIS installer was tested (§8); uninstalling and the MSI were not.
- **Code signing.** The installers are unsigned, so SmartScreen will warn on install.
- **Screen readers.** Keyboard navigation, focus order and ARIA roles were tested, but not NVDA or Narrator.
- **A hard memory cap for learner code.** The sandbox terminates on timeout, but a fast allocation loop could use a lot of memory within the 2 s window. Browsers expose no per-worker memory limit.
- **Lower-end hardware and high-DPI scaling** beyond the window-resize check.
