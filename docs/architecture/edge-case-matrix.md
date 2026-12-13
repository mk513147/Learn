# Edge-case matrix

**Status key:**

- **Auto** means covered by automated tests (`npm test` for unit tests, `npm run test:e2e` for end to end).
- **Code** means it is handled in the code but has no dedicated test.
- **Gap** means it is a known limitation.

| # | Situation | Expected behaviour | Implementation | Status |
|---|---|---|---|---|
| 1 | Empty quiz submission | Refused with "Answer every question — N unanswered". No attempt is recorded. | `QuizActivity.submit` | Auto (E2E) |
| 2 | Empty code submission | "The editor is empty…". No run and no attempt. | `CodeActivity.run` | Code |
| 3 | Unplaced cards in a match | "Place every card first — N left". Not recorded. | `MatchActivity.check` | Code |
| 4 | Double-click or duplicate submission | UI guards (`submitting` refs, disabled Run button) plus engine idempotency through `submissionId` | `submitResult` | Auto (unit) |
| 5 | Repeat passes to farm XP | 0 XP after the first pass | `submitResult` | Auto (unit + E2E) |
| 6 | Interrupted code exercise (navigate away or close) | Draft autosaved every 400 ms and restored with a notice | `CodeActivity` drafts | Auto (E2E) |
| 7 | Interrupted terminal mission | Commands replayed on reopen; "Session restored" shown | `TerminalActivity.restore` | Auto (E2E) |
| 8 | Application restart | Progress, settings and notes reload from IndexedDB | `ProgressRepository` | Auto (E2E) |
| 9 | Save fails (quota, I/O) | Indicator shows "Not saved" with Retry; automatic retry every 5 s; state kept in memory; close is guarded with `beforeunload` | `store.flush` | Auto (unit: error propagates); Code (UI) |
| 10 | Corrupted saved progress | Quarantined, the backup restored, and a notice shown. If there is no backup: fresh start, a red notice, and the corrupt data kept. | `ProgressRepository.load` | Auto (unit + E2E) |
| 11 | Progress from a newer app version | Rejected with an "update the app" message; data not overwritten | `schema.ts migrate` | Auto (unit) |
| 12 | Missing curriculum content (unauthored topic) | Map node marked "outline only"; lesson URL shows "not authored yet" | `TopicPanel`, `MissingContent` | Auto (E2E) |
| 13 | Invalid topic or activity id in the URL | "Unknown topic/activity" with a way back to the map | `LessonScreen`, `ActivityScreen` | Auto (E2E) |
| 14 | Unmet prerequisites (including a typed URL) | Locked screen listing the missing topics; the engine refuses to record results | `nodeState`, `submitResult` | Auto (unit) + Code |
| 15 | Broken content (cycle, unknown id, no correct answer) | Fails the content tests; logged at boot | `validateCurriculum` | Auto (unit) |
| 16 | Unsupported code execution (Workers unavailable, or the sandbox fails to start) | "Sandbox problem" message; the rest of the app works | `sandbox.html`, `SandboxClient` | Code |
| 17 | Infinite loop | Worker terminated at the timeout; "Stopped after Ns — look for a loop…"; UI responsive | Sandbox | Auto (E2E) |
| 18 | Never-ending timers (`setInterval`) | Run waits for timers, then times out and terminates | Sandbox timer tracking | Code |
| 19 | Syntax or runtime errors in learner code | Error name, message and learner-relative line number | Sandbox `describeError` | Auto (E2E) |
| 20 | Learner code tries network, storage or DOM | Unavailable (opaque origin + CSP + deleted globals) | Sandbox | Auto (E2E) |
| 21 | Terminal: unknown, Windows or network commands | Helpful message, e.g. "'dir' is a Windows command. On Linux use: ls" | `NOT_SIMULATED` | Auto (unit) |
| 22 | Terminal: path traversal (`../../..`, `C:\…`, NUL) | Clamped to `/`, not found, or rejected | `VirtualFileSystem.resolve` | Auto (unit + E2E) |
| 23 | Terminal: huge output or long sessions | 500 lines per command, 1,000-line scrollback, 100 KB files, 5,000 nodes | `shell.ts`, `TerminalActivity` | Auto (unit + E2E) |
| 24 | Terminal: unterminated quotes or bad syntax | `odyssey-sh: unterminated double quote` | `tokenize`, `parse` | Auto (unit) |
| 25 | Storage quota problems | Covered by #9; `navigator.storage.persist()` requested; fallbacks | `openBestStore` | Code |
| 26 | IndexedDB unavailable | localStorage fallback with a warning; memory fallback with a red notice | `openBestStore`, `store.init` | Code |
| 27 | Backup import: invalid JSON, wrong format, newer version, invalid data, oversized | Specific error; current progress untouched | `parseBackup` | Auto (unit + E2E) |
| 28 | Backup import: valid | Preview and confirm; the previous progress moved to the backup slot | Settings, `store.replaceProgress` | Auto (E2E) |
| 29 | Accidental reset | Confirm dialog; previous progress kept in the backup slot | `store.resetProgress` | Auto (E2E) |
| 30 | Render crash in one screen | That screen shows "Something went wrong" with Back and Retry; progress untouched; other screens still work | `ScreenBoundary` | Code |
| 31 | Unexpected navigation (back/forward, deep links, reload mid-activity) | Hash routing renders whatever the URL says; the map viewport is restored from `sessionStorage` | `router.ts`, `SkillMap` | Auto (E2E, reloads) |
| 32 | Window resizing | Map re-clamps on `ResizeObserver`; responsive layouts at 1,100 px and 760 px | CSS, `SkillMap` | Auto (E2E) |
| 33 | Low-memory situations | Bounded buffers everywhere (wrong answers 500, submissions 100, logs, scrollback); no leaks across 30 screen cycles or 20 runs | various | Auto (E2E: leak checks) |
| 34 | WebGL unavailable | Not applicable: no WebGL is used; everything is SVG/CSS | — | n/a by design |
| 35 | Reduced motion (Windows setting or in-app) | All animations and transitions disabled; map fly-to becomes an instant jump | `motion.ts`, CSS | Auto (E2E) |
| 36 | Keyboard-only use | Map nodes are tabbable, Enter opens, Esc closes; arrows and +/− pan and zoom; ordering by Space and arrows; matching by select-then-target; editor exit by Esc then Tab | various | Auto (E2E: map and ordering) |
| 37 | Webview compatibility | Targets Chromium (WebView2). The production build is tested in Edge (Chromium 158 engine). | — | Auto (E2E in Edge) |
| 38 | Code-lab draft storage full | Drafts are best-effort and silently skipped; progress is unaffected | `saveDraft` | Code |
| 39 | Two app windows open at once | **Gap:** last writer wins; there is no cross-window sync. Low risk for a single-window desktop app. | — | Gap |
| 40 | Clock changes (system time moved back) | Review due dates may shift. No data loss. | — | Gap (acceptable) |
