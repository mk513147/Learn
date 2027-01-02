# Code Odyssey

An offline desktop learning game for software engineering. You explore a map of 312 connected topics across 18 modules. Each topic unlocks once you have mastered its prerequisites by passing practical work: code labs in a sandbox, a simulated terminal, debugging incidents, drag-and-drop exercises and assessments built on prediction.

It needs no accounts, internet connection or AI services. Progress stays on the computer, and you can export and import it as a file.

If you already use an AI assistant (Claude, ChatGPT, Copilot, Gemini or another), the optional **Ask my AI** button in lessons opens it with your question and part of the lesson ready. Choose your assistant in Settings. The app never contacts an AI service itself, and the button is not shown in exercises or assessments.

The Java lessons run real Java programs with the free JDK (version 25 or newer) installed on the computer. The first Java lesson checks for it and shows how to install it. In the Spring Boot lessons, learners build projects in their own editor, and **Check my project** builds and tests a copy of the folder they choose. The first check downloads Maven and Spring, so it needs the internet.

## Installing

Download the latest version from the [Releases page](https://github.com/mk513147/Learn/releases/latest).

- **Windows:** run `CodeOdyssey_<version>_x64-setup.exe`.
- **macOS** (Apple Silicon and Intel, macOS 10.15 or later): open `CodeOdyssey_<version>_universal.dmg` and drag Code Odyssey into Applications.

> **Note for Mac users:** the Mac app is not signed or notarised by Apple, so macOS blocks it the first time. Open it once, close the warning, then go to **System Settings → Privacy & Security** and click **Open Anyway**. If macOS says the app "is damaged", run `xattr -cr "/Applications/Code Odyssey.app"` in Terminal and open it again. You install it at your own discretion; after the first open it starts normally and updates itself like the Windows app.

## Status

| Area | State |
|---|---|
| Windows desktop app (Tauri 2) | **Built and verified.** 3.2 MB NSIS installer and 3.8 MB MSI. 46/46 end-to-end checks pass inside the packaged app. See [`src-tauri/README.md`](src-tauri/README.md). |
| macOS desktop app | Universal build (Apple Silicon and Intel) made on GitHub Actions. Not signed by Apple; see [Installing](#installing). |
| Web app (React 19, TypeScript strict mode, Vite) | 171 unit tests, and 272/272 end-to-end checks in Microsoft Edge, which open every lesson and activity. See [verification report](docs/implementation/verification-report.md). |
| Curriculum map | 18 modules, 312 topics, with prerequisites |
| Fully authored lessons | All 312 topics in all 18 modules, from Programming Fundamentals to Real-World Engineering, and the first four guided projects. Written for complete beginners: no forward references, short sentences, an analogy and an animated walk-through, diagram or message sequence in each. These rules are checked by `npm test`, which also runs every walk-through, code lab and "what does this print?" answer to prove it is correct (`npm run check:java` does the same for Java with a real JDK, and `npm run check:spring` builds and tests every Spring Boot project with Maven and PostgreSQL); see the [content style guide](docs/product/content-style-guide.md). |

## Commands

Requires Node 20 or later (developed on Node 24) and a Chromium-based browser for development.

```powershell
npm install
npm run dev          # development server at http://localhost:5173
npm run build        # type check, then production build into dist/
npm run preview      # serve dist/ at http://localhost:4173
npm test             # unit tests (run from PowerShell or cmd; Vitest fails under Git Bash because of drive-letter casing)
npm run test:e2e     # after `npm run build`: end-to-end run in headless Microsoft Edge
npm run typecheck
npm run check:lessons -- ui. tools.npm   # quick writing check for some lessons only
npm run check:java -- java.flow   # needs JDK 25: runs every Java lab, walk-through and answer (all of them without a name)
npm run check:spring -- spring.jpa   # needs JDK 25: builds and tests the Spring projects and code blocks (downloads Maven and Spring once)
npm run check:page-labs   # in Edge: every page lab's solution passes all its checks, and its starter fails one
node scripts/gen-curriculum-map.ts   # regenerate docs/product/curriculum-map.md
npm run preview-password -- "<password>"   # set the Settings → Preview mode password (stores only a salted hash)
```

**Preview mode** (for testers) opens every topic without changing progress. It is turned on in Settings with a password. Only a salted PBKDF2 hash is kept, in `src/app/previewKey.ts`; the repository is public, so pick a long password. Build with `CODE_ODYSSEY_PREVIEW=off` to remove the feature from the app entirely. To test the unlock end to end, run `test:e2e` with `CODE_ODYSSEY_PREVIEW_PASSWORD` set.

`test:e2e` uses the installed Microsoft Edge through `playwright-core` and blocks every non-localhost request. It writes results to `test-results/e2e-results.json` and screenshots to `test-results/screens/`.

Desktop app (needs Rust and the MSVC Build Tools; see [`src-tauri/README.md`](src-tauri/README.md)):

```powershell
npm run desktop:dev      # desktop window with hot reload
npm run desktop:build    # src-tauri/target/release/code-odyssey.exe + NSIS and MSI installers
$env:E2E_APP = "$PWD\src-tauri\target\release\code-odyssey.exe"; npm run test:e2e   # E2E inside the packaged app
```

## Project layout

```
src/
  app/          store, router, settings and the application shell
  content/      typed curriculum, authored lessons, achievements, validator, concept lexicon and beginner lint
  engine/
    progress/   pure progress engine (mastery, XP, reviews, weak topics) and schema
    grading/    quiz, ordering and matching graders
    terminal/   virtual filesystem, allowlisted shell, mission objectives
    sandbox/    client for the isolated code-execution iframe
    java/       client for the desktop app's Java commands
    project/    client and grading for Check my project
  persistence/  IndexedDB → localStorage → memory stores, repository, backups
  features/     map, lesson, activities, profile, settings screens
  ui/           shared components (rich text, code blocks, motion)
  styles/       design system with six colour themes (light and dark)
public/sandbox.html   sandbox document with its own CSP, which starts a Worker per run
scripts/              end-to-end runner, curriculum-map generator, release script
src-tauri/            Tauri 2 shell (least privilege: core:default, the official updater and opener, and commands that run Java labs and check projects)
release-notes/        what changed in each version (shown in the app's update banner)
docs/                 research, product, architecture and implementation documents
```

## Documentation

- **Research:** [technology comparison](docs/research/technology-comparison.md) and [decision](docs/research/technology-decision.md).
- **Product:** [requirements](docs/product/product-requirements.md), [user flows](docs/product/user-flows.md), [game design](docs/product/game-design.md), [interaction design](docs/product/interaction-design.md) and [curriculum map](docs/product/curriculum-map.md).
- **Architecture:** [system](docs/architecture/system-architecture.md), [data model](docs/architecture/data-model.md), [security](docs/architecture/security-design.md) and [edge cases](docs/architecture/edge-case-matrix.md).
- **Implementation:** [roadmap](docs/implementation/implementation-roadmap.md) and [verification report](docs/implementation/verification-report.md).

## Safety model in brief

- **Learner code** runs only in an opaque-origin, sandboxed iframe. That iframe has its own CSP with `connect-src 'none'`. Each run gets a disposable Worker, which is terminated on timeout. The code has no access to the DOM, storage, the network or the parent window.
- **Page labs** run the learner's script in that same Worker, against an imitation `document`. The page is drawn by a second sandboxed frame (`public/preview.html`) whose CSP allows only its own script and no network. It rebuilds the page from plain data and drops scripts, event attributes and `javascript:` links.
- **The terminal is entirely simulated.** It is an in-memory filesystem with an allowlisted command set. No operating-system shell is reachable from the app.
- **Java labs** are the first exception to the sandbox. When the learner presses Run, the desktop app builds and runs their Java program with the JDK on the computer, in a temporary folder and with a time limit. It is a normal program with the learner's own rights, and the lab says so. Lesson pages, the sandbox and the preview frames cannot start it. See the [security design](docs/architecture/security-design.md).
- **Project labs** (Spring Boot) copy the folder that the learner chose in a window of the system, add the lesson's checks to the copy and let Maven build and test it. The learner's own files are only read. See the [security design](docs/architecture/security-design.md), §2.9.
- **The desktop shell** grants only Tauri's `core:default` capability, the official updater, and the official opener limited to the Ask my AI addresses and the Java download page, and the app's own Java and project commands: no filesystem, shell, HTTP or process plugins.
- **Updates** come only from this project's GitHub releases, and only if they are signed with the project's updater key.

## Releasing an update

1. Write `release-notes/<version>.md` in plain words. Lines starting with "- " become a list in the app.
2. Run `npm run release -- <version>`. Add `--dry-run` to build without uploading.
   - The script sets the version in all four files, runs the tests (the Java ones need JDK 25), builds and signs the installer, writes `latest.json` and creates the GitHub release.
   - It needs the GitHub CLI logged in (`gh auth login`) and the updater key at `%USERPROFILE%\.tauri\code-odyssey-updater.key`.
3. Commit and push the version bump, then run `npm run release:mac -- <version>`.
   - It builds the Mac app on GitHub Actions (`.github/workflows/mac-build.yml`), waits for it, signs the Mac update package on this computer (the updater key never goes to GitHub), and adds the `.dmg`, the update package and the Mac entries in `latest.json` to the same release.
4. Installed apps offer the update the next time they start while online. New users download the installer from the repository's Releases page.

**Never lose the updater key.** Without it, installed apps cannot accept any further update and everyone must reinstall by hand.
