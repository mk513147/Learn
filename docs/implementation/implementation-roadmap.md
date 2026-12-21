# Implementation roadmap

**Status as of 2026-12-21.** Programming Fundamentals, the JavaScript & TypeScript Deep Dive, How the Web Works and HTML, CSS & Frontend Fundamentals are fully authored (77 lessons). Lessons can show live examples drawn by the browser, and page labs let learners write HTML, CSS and JavaScript and see the page update as they work.

Earlier status (2026-12-19): Programming Fundamentals, the JavaScript & TypeScript Deep Dive and How the Web Works were fully authored (61 lessons). Activities have Previous/Next buttons and lessons link to the next lesson on the learning path. On the knowledge map, a two-finger trackpad scroll zooms (sideways pans), and pinch zooms.

Earlier status (2026-12-15): Programming Fundamentals and the JavaScript & TypeScript Deep Dive were fully authored (41 lessons).

Earlier status (2026-12-13): Phases 1–4 are complete. Phase 5 has started with a beginner-friendliness pass (5.0, below), which also brought four new lessons. The app is verified in Microsoft Edge against the production build, and inside the packaged Tauri app; see the [verification report](verification-report.md).

Each phase is finished only when its exit criteria pass. A feature is not counted as done while it shows placeholder content.

## Phase 1: Research and design ✅

- Technology research and a weighted comparison: [technology-comparison](../research/technology-comparison.md) and [technology-decision](../research/technology-decision.md).
- Product documents: [requirements](../product/product-requirements.md), [user flows](../product/user-flows.md), [game design](../product/game-design.md), [interaction design](../product/interaction-design.md) and [curriculum map](../product/curriculum-map.md).
- Architecture documents: [system architecture](../architecture/system-architecture.md), [data model](../architecture/data-model.md), [security design](../architecture/security-design.md) and the [edge-case matrix](../architecture/edge-case-matrix.md).

## Phase 2: Engines and content model ✅

- A typed content model and a curriculum validator. The full map covers 12 modules and 214 topics, with prerequisites, tiers and difficulty.
- **Progress engine.** A pure function with these behaviours:
  - mastery rules and first-pass XP;
  - hint and solution penalties;
  - idempotent submissions;
  - Leitner reviews and weak topics;
  - achievements.
- **Graders** for quizzes, ordering and matching.
- **Simulated terminal.** A virtual filesystem, a tokenizer and an allowlisted command table, with limits.
- **Persistence.** IndexedDB, falling back to localStorage and then to memory. Includes a backup slot, quarantine of corrupt data, and export and import.
- **Code sandbox.** An opaque-origin iframe with its own CSP, running a disposable Worker that is stopped on timeout.

**Exit criteria (met):** 68 unit tests pass, and the type check is clean in strict mode.

## Phase 3: MVP user interface ✅

- **Knowledge map.** The map supports:
  - pan, zoom and keyboard control;
  - search, a minimap and a legend;
  - a topic panel;
  - unlock animation and level-of-detail rendering.
- **Lesson screen** with all 11 sections and six interactive diagrams.
- **Activity screens:** quiz, ordering, matching, code lab, debugging simulator and terminal mission.
- **Supporting screens:** Journey/profile and settings, with dark and light themes, reduced motion, editor font size, sandbox timeout and minimap.
- **Seven fully authored topics** spanning Fundamentals, Web, DevOps and Real-World Engineering.

**Exit criteria (met):** 40/40 end-to-end checks pass, with zero outside requests, zero console errors or CSP violations, and no memory growth over repeated cycles.

## Phase 4: Desktop shell ✅

- **Toolchain:**
  - Rust 1.100.1 (MSVC) was installed with rustup.
  - A broken existing Build Tools 2022 install, which had no `cl.exe`, `link.exe` or Windows SDK, was updated and repaired.
  - The Tauri CLI 2.13 was added as a dev dependency.
- **Icons:** `scripts/render-icon.mjs` renders `public/favicon.svg` to 1024 px with Edge, and `tauri icon` builds the `.ico` and PNG set from it.
- **Release build:** a 3.4 MB executable, a 3.2 MB NSIS installer and a 3.8 MB MSI.
- **E2E in the packaged app:** `scripts/e2e.mjs` now runs inside the real app (`E2E_APP=<exe>`). It attaches through WebView2 remote debugging, and it really kills and relaunches the process for the persistence check.
- **Verified inside the packaged app:**
  - CSP enforcement in both documents;
  - sandbox isolation, including from Tauri's IPC object;
  - the IPC permission list rejects fs and shell calls;
  - progress persists across a process kill;
  - export saves to Downloads;
  - 0 external requests.
- **Found and fixed, because the real window rasterises fully:**
  - **Pan frames dropped to about 20–28 fps.** The SVG map is now a composited layer, moved by CSS transform during gestures and repainted once when a gesture settles. Edges and halos use `stroke-opacity` and `fill-opacity` instead of element `opacity`. The result is 16.7 ms frames (60 fps).
  - **Deep links to a topic (`#/map/<id>`) did not bring it into view.**

**Exit criteria (met):** the installers build, and 43/43 E2E checks pass inside the packaged app with all outside requests blocked. Every sandbox and CSP check passes inside Tauri, and the capabilities grant only `core:default`.

**Not done in this phase:**
- **Running the installers.** Install, uninstall and upgrade behaviour have not been tested, because that changes the machine.
- **Code signing.**
- **A native "Save as" dialog for export.**

## Phase 4.1: Automatic updates ✅ (2026-12-13)

- Tauri's official updater, with signed installers published to GitHub Releases (`mk513147/Learn`, the public project repository).
- An update banner with release notes, and a Settings → Updates card with an on/off switch and a manual check.
- Progress is saved before installing; the update is not started if saving fails.
- `npm run release -- <version>` does the whole release.
- **Verified by the user (2026-12-19):** the 0.3.0 update installed over their existing install on a real PC and works as expected.

## Phase 5: Content expansion

### 5.0 Beginner-friendliness pass ✅

Done after learner feedback: lessons used words and code from later chapters, the writing was hard to follow, and there were no everyday comparisons. Changes:

- **A forward-reference checker** (`src/content/lint.ts` and a concept lexicon in `src/content/concepts.ts`). A lesson may only use what its prerequisites teach, or words it defines itself. It checks every string a learner sees, including quiz options, hints, logs and diagram text. It runs in `npm test`.
- **Readability and structure checks**: no sentence over 26 words; every lesson has an analogy, a summary, and a walk-through or diagram; every `[[term]]` has a definition.
- **New lesson building blocks**: analogy cards, animated line-by-line walk-throughs (current line, variables with change highlighting, output, play/pause/step), "In plain words" summaries, a New words box and hover/focus definitions.
- **All 7 lessons rewritten** for beginners, following the new [content style guide](../product/content-style-guide.md).
- **4 new lessons**: How Code Executes, Operators, Conditionals and Objects.
- **Prerequisite order fixed**. The beginner path is now: What Programming Is → How Code Executes → Variables → Operators → Functions / Conditionals. Objects follows Variables. The session-expiry incident now also requires Conditionals and Objects.

Each new lesson needs everything the style guide lists, and an assessment made of prediction, scenario or code-reading items.

| Batch | Topics |
|---|---|
| 5a ✅ | The rest of Programming Fundamentals: Loops, Scope, Closures, Recursion, Arrays, Memory & References, Data Structures, Algorithms, Error Handling and Debugging (done 2026-12-14; see [verification report §9](verification-report.md#9-programming-fundamentals-completed-2026-12-14)) |
| 5b ½ ✅ | The whole JavaScript & TypeScript Deep Dive: 20 lessons, with event-loop and module-graph diagrams. The content checks now run timers and promises on a virtual clock (done 2026-12-15) |
| 5b ✅ | The whole How the Web Works module: 20 new lessons (22 in all), with data-driven animated message sequences and stage pipelines, and code labs for CORS and HTTP caching. Every lesson was fact-checked by an independent review (done 2026-12-19; see [verification report §10](verification-report.md#10-how-the-web-works-completed-2026-12-19)) |
| 5c ✅ | The whole HTML, CSS & Frontend Fundamentals module: 16 lessons. New **page labs**: learner HTML, CSS and JavaScript run against a DOM shim in the sandbox Worker, and a separate locked-down preview frame draws the result. Checks run both in the Worker (structure and behaviour) and in the real browser (computed styles and layout at a set screen width). Lessons gained a `preview` section: a live example with switchable CSS versions (done 2026-12-21; see [verification report §11](verification-report.md#11-html-css--frontend-fundamentals-completed-2026-12-21)) |
| 5c ½ | React fundamentals, built on the page-lab preview |
| 5d | Backend and databases, which need the SQL simulator (Phase 6) |
| 5e | Quality, DevOps, Architecture and Real-World Engineering incidents |

Tooling for this phase:
- ~~a lesson "lint" step~~: done in 5.0 (`src/content/lint.ts`);
- a preview route for authors;
- generating `curriculum-map.md` in CI.

## Phase 6: New simulators

- **Terminal modes.** Each runs over the same virtual filesystem, with an allowlisted command table per mode:
  - Git: commits, branches, merges and conflicts modelled as data;
  - npm: `package.json` and scripts;
  - SQL: an in-memory engine, evaluated before adopting a dependency such as sql.js (WASM; that would need `wasm-unsafe-eval` in the CSP);
  - HTTP: curl against simulated services.
- **Architecture builder.** An SVG canvas with components (client, CDN, API, queue, cache, database), typed connections, and a traffic and fault-injection simulation scored against scenario goals.
- **Multi-bug incidents** and design trade-off scenarios at difficulty 4–5.

## Phase 7: Hardening and polish

- Screen-reader passes with NVDA and Narrator, and a contrast audit of both themes.
- Detecting multiple open windows (BroadcastChannel), to replace last-write-wins.
- Keeping the backup slot as a rolling "last 3 days" set instead of refreshing it on every load.
- A memory guard for learner code: a heuristic allocation counter in the worker, since no per-worker memory cap exists.
- Visual-regression screenshots added to the E2E run, in both themes.

## Not planned, unless explicitly approved

- **Real operating-system command execution.** If it is ever approved, it requires all of the following first:
  - a separate design review;
  - a Rust-side command allowlist with arguments passed as arrays, never concatenated strings;
  - an isolated temporary working directory;
  - no inherited environment secrets;
  - a scoped Tauri capability.

  See [security design §2.3](../architecture/security-design.md#23-terminal-simulator).
- Accounts, cloud sync, telemetry and AI-dependent features. Core features must keep working offline.
