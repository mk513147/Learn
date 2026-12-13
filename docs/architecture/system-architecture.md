# System architecture

**Last updated:** 2026-12-12 (MVP, v0.1.0)

## 1. Shape of the system

Code Odyssey is a **static, single-page application** with no backend. Everything — curriculum, engines, persistence, the code sandbox — runs inside one Chromium webview: WebView2 under Tauri on Windows, or any Chromium browser during development.

```
┌─────────────────────────── Tauri 2 window (WebView2) ───────────────────────────┐
│  index.html  — strict CSP: script-src 'self', no eval, no network                 │
│ ┌──────────────┐  ┌──────────────────────────── React UI ─────────────────────┐   │
│ │ main.tsx     │  │ app/ shell · router · store · ScreenBoundary · notices    │   │
│ │ boot:        │  │ features/map        SkillMap (SVG) · TopicPanel · search  │   │
│ │ validate     │  │ features/lesson     LessonScreen · diagrams               │   │
│ │ content →    │  │ features/activities Quiz · Order · Match · Code · Debug · │   │
│ │ open storage │  │                     Terminal (one host, many kinds)       │   │
│ │ → load       │  │ features/profile, features/settings                       │   │
│ │ progress     │  └───────────────┬────────────────────────────┬──────────────┘   │
│ └──────────────┘                  │ events                     │ run(code)        │
│   ┌──────────────── engines (pure TypeScript, no React) ─────┐ │                  │
│   │ progress/engine   mastery · XP · reviews · achievements  │ │                  │
│   │ grading           quiz · order · match                   │ │                  │
│   │ terminal          VirtualFileSystem · Shell · objectives │ │                  │
│   └───────────────────────────┬──────────────────────────────┘ │                  │
│   persistence/  ProgressRepository · KeyValueStore             │                  │
│                 IndexedDB → localStorage → memory              │                  │
│                                                                ▼                  │
│   ┌──── <iframe sandbox="allow-scripts">  sandbox.html (opaque origin) ────────┐ │
│   │ own CSP: connect-src 'none', unsafe-eval allowed ONLY here                 │ │
│   │   └─ new Worker(blob) per run — learner code — terminate() on timeout      │ │
│   └────────────────────────────────────────────────────────────────────────────┘ │
└───────────────────────────────────────────────────────────────────────────────────┘
          content/ (typed data: curriculum.ts, lessons/*.ts) bundled at build time
```

## 2. Modules and responsibilities

| # | Required module | Where | Notes |
|---|---|---|---|
| 1 | Application shell | `src/app/App.tsx`, `main.tsx` | Top bar, nav, notices, per-screen error boundary, boot sequence, unsaved-changes guard |
| 2 | Navigation & skill tree | `src/app/router.ts`, `src/features/map/` | Hash routing; `layout.ts` (deterministic layout), `SkillMap.tsx`, `Minimap.tsx`, `MapScreen.tsx` (search), `TopicPanel.tsx` |
| 3 | Curriculum content | `src/content/` | `types.ts` (model), `curriculum.ts` (12 modules, 214 topics), `lessons/*.ts`, `registry.ts`, `validate.ts`, `concepts.ts` (concept lexicon), `lint.ts` (beginner-friendliness checks) |
| 4 | Lesson renderer | `src/features/lesson/` | Renders `LessonSection` data; `diagrams.tsx` registry of interactive diagrams; `explainers.tsx` (analogy cards, animated walk-throughs, summaries, New words box) |
| 5 | Game engine | `src/engine/progress/` | Node states, unlocking, levels |
| 6 | Exercise engine | `src/engine/grading/`, `src/features/activities/` | Pure graders + one `ActivityHost` that every activity kind plugs into |
| 7 | Code execution sandbox | `public/sandbox.html`, `src/engine/sandbox/client.ts` | See [security design](security-design.md) |
| 8 | Terminal simulator | `src/engine/terminal/` | `vfs.ts`, `shell.ts` (tokenizer → parser → allowlisted commands), `objectives.ts` |
| 9 | Progression engine | `src/engine/progress/engine.ts` | Pure: `(progress, event, now) → progress` |
| 10 | Persistence | `src/persistence/` | `kvStore.ts`, `progressRepository.ts` |
| 11 | Assessment engine | `src/engine/grading/grading.ts` + `QuizActivity.tsx` | Choice, multi-select, fill-gap, predict-output, code-reading, scenario |
| 12 | Achievements | `engine.ts → evaluateAchievements`, `registry.ts → achievements` | Awarded only for demonstrated work |
| 13 | Settings | `src/app/settings.ts`, `features/settings/` | Validated per field |
| 14 | Backup & restore | `src/persistence/backup.ts`, Settings screen | Versioned JSON, validated on import |

### Dependency rules

These rules keep the code testable and understandable:

- `content/` imports nothing except its own types.
- `engine/` imports `content/` types only. It has no React, no DOM except `sandbox/client.ts`, and no I/O. Time is always passed in.
- `persistence/` imports engine validation only.
- `app/store.ts` is the **only** place that combines the engine and persistence.
- `features/` read state through `useAppState(selector)` and change it only through `store.*` actions.

## 3. Key flows

### Boot

1. `main.tsx` validates the curriculum. Errors are logged, and the content tests fail CI.
2. It opens the best available storage.
3. It loads progress through `ProgressRepository.load()`, which validates, recovers from the backup or quarantines.
4. It loads settings, which are validated per field.
5. It initialises the store, which raises notices if recovery happened or storage is degraded.
6. It renders, then requests persistent storage on a best-effort basis.

**Measured** in Edge: about 28 ms from script start to the first React render, and about 0.8 s from navigation to a painted map in a cold browser.

### Completing an activity

1. The activity component grades locally using a pure grader. An empty submission is refused here and not recorded.
2. It calls `report()`.
3. `ActivityHost` builds a `Submission` with a fresh `crypto.randomUUID()`.
4. `store.submit` calls `submitResult`, which ignores the submission if its id was already seen and rejects it if the topic's prerequisites are unmet.
5. `submitResult` updates activity records, XP, mastery, review scheduling and achievements.
6. The store saves through a **serialised save queue**: one write in flight at a time, the latest state always wins, failures are retried every 5 seconds, and the top-bar indicator shows *Saving… / Saved / Not saved + Retry*.

### Running learner code

1. `CodeActivity` calls `getSandbox().run(code, tests, timeout)`.
2. `SandboxClient` ensures the hidden iframe exists, then posts `{runId, code, tests, timeoutMs}`.
3. The iframe starts a **new** Worker from a Blob URL, which wraps the code and tests in `new Function`.
4. The Worker streams console lines (capped), waits until pending timers drain, runs the tests, then posts `done`.
5. If `done` hasn't arrived by the timeout, the iframe terminates the worker.
6. A parent-side watchdog rebuilds the iframe if even that fails.
7. Results are coerced to the expected shape and rendered as **text only**.

## 4. Content model

All learning material is typed data (`src/content/types.ts`):

| Type | Role |
|---|---|
| `Course` / `CourseModule` | 12 modules, each with an order and a colour hue |
| `Topic` | One map node: `prerequisites` (blocking), `related` (non-blocking), optional `lesson` |
| `Lesson` | Objectives, `newTerms` (plain-language definitions), sections (`text`, `code`, `callout`, `diagram`, `steps`, `analogy`, `trace`, `summary`), common mistakes, real-world uses, activities, and `masteryRequires` |
| `Activity` | Discriminated union: `quiz`, `order`, `match`, `code`, `debug`, `terminal` |
| `Question` | `choice` (single or multi) or `fill`, with a `style` (`predict-output`, `code-reading`, `scenario`, `concept`, `fill-gap`) |
| `Achievement`, `UserProgress` | See the [data model](data-model.md) |

**Adding a topic's lesson:**

1. Write a `Lesson` object in `src/content/lessons/*.ts`.
2. Register it in `registry.ts`.

`validateCurriculum` then checks for unknown ids, cycles, missing correct answers, unknown mastery activities, and broken terminal fixtures. A test also checks that every authored topic is reachable through authored prerequisites, so a learner can never be blocked behind empty content.

`lint.ts` adds checks aimed at beginners, also run by the unit tests. **Forward references:** a lesson may use only the concepts that its own topic, its transitive prerequisites or its `newTerms` provide. The check covers every learner-visible string, including diagram text. **Readability:** no sentence over 26 words. **Glossary links:** every `[[term]]` resolves. **Structure:** every lesson has an analogy, a summary, and a walk-through or diagram. See the [content style guide](../product/content-style-guide.md).

**Adding a new activity *kind*** is the only change that needs code:

1. Add a union member to `types.ts`.
2. Add a grader.
3. Add a view component.
4. Add one line to `ActivityHost`.

## 5. Rendering and performance decisions

| Decision | Why |
|---|---|
| **The map is one SVG; pan and zoom write a single `transform` attribute directly, outside React** | React re-renders only on *settle*, which updates the minimap and level of detail. Measured pan frame times: median 17.8 ms, p95 22.2 ms over 120 frames in headless Edge (≈ vsync). |
| **Level of detail** | Three zoom bands (`far`, `mid`, `near`) switch labels and edges with CSS classes. No per-node work happens on zoom. |
| **`MapNode` is memoised; the layout is computed once per session** | Avoids re-rendering and re-laying-out 214 nodes. |
| **2.5D depth** | Static gradients, shadows, a parallax starfield that moves only when you pan, and one `rotateX` grid plane. There are no `requestAnimationFrame` loops when idle and no blur filters on large layers. |
| **Animations only on events** | Panel slide-in and the unlock pop. Reduced motion (the Windows setting or the in-app override) disables all of them through a global CSS rule. |
| **Code splitting** | The activity screen (38 KB), profile, settings and the CodeMirror chunk (506 KB) load on demand. The main chunk is 371 KB (120 KB gzipped), including React and all curriculum data. |

## 6. Why no backend

The product needs no shared state, accounts or server-side computation. A backend would add cost, an attack surface and an internet dependency, against requirements 2, 12 and 13. Real-world backend behaviour is *taught* through simulations, such as the request pipeline, the session-validation incident and terminal missions, rather than needed at runtime.

## 7. Known architectural limitations

| Limitation | Workaround or upgrade path |
|---|---|
| **Export saves to Downloads without a "Save as" dialog** (WebView2 default); the file is discarded if the app is killed within about a second of exporting | A native dialog through the `dialog` and `fs` plugins with a file-scoped capability. See [`src-tauri/README.md`](../../src-tauri/README.md). |
| **The installers are not code-signed** | Add a signing certificate (`bundle.windows.certificateThumbprint`) before distributing. |
| **Worker-based execution cannot cap CPU instructions or memory precisely** | Learners can allocate large arrays until the timeout. QuickJS-WASM is the upgrade path. |
| **The backup slot is refreshed on every successful load** | After an import or reset followed by a restart, the "previous" progress is no longer in the backup slot. Exporting is the durable backup. |
