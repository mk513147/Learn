# Product requirements — Code Odyssey

**Product name:** *Code Odyssey* (working title: "Software Engineering Quest"). The name frames learning as a journey across a map of connected worlds rather than a list of courses.

## 1. Problem

The learner can ship software with AI assistance, but cannot yet explain *why* it works, debug it independently, or make architectural decisions with confidence. Courses built on reading and multiple-choice recall do not close that gap.

## 2. Goal

Build an offline desktop learning game that develops **transferable engineering judgement**:

- **Predicting:** what code will do before it runs.
- **Explaining:** why a system behaves as it does.
- **Debugging:** finding the root cause, not patching the symptom.
- **Designing:** sensible structures and failure handling.

## 3. Principles

1. **Understanding over recall.** Every assessment item asks the learner to predict, read code, decide in a scenario or fix something. No question can be answered by memorising a definition alone.
2. **Mastery must be demonstrated.**
   - A topic is mastered only by passing its *required* practical activities and assessments.
   - XP is a consequence of learning, not the goal: it is awarded once, and reduced when hints are used or the solution is revealed.
3. **Mistakes are data.** Wrong answers are recorded, explained and fed into weak-topic detection and reviews.
4. **Honest content.** Topics that are not yet written are shown as *outline only*, never padded with placeholder exercises.
5. **Safe experimentation.** Learner code, terminals and "broken production systems" are simulations or sandboxes. Nothing can harm the computer.
6. **Calm, premium presentation.** Depth and polish without constant motion, and respecting reduced-motion preferences.

## 4. Functional requirements and MVP status

| ID | Requirement | MVP status |
|---|---|---|
| F1 | Interactive knowledge map: connected circular nodes; locked, available, in-progress and mastered states; foundation and advanced tiers; pan and zoom; search; minimap; prerequisite highlighting; unlock animation | **Done** |
| F1b | Projects map: the guided projects and their steps on a map of their own, with "You are here" and a button to continue | **Done** |
| F2 | Topic panel: title, objectives, prerequisites, activities and related topics, without leaving the map | **Done** |
| F3 | Lesson page: objectives, prerequisites, concept explanation, interactive diagram, code examples, common mistakes, real-world uses, practice, assessment, related topics, notes | **Done** |
| F4 | Curriculum covering all 12 modules with meaningful prerequisites | **Map done** (214 topics); **21 lessons fully authored**, including all 17 Programming Fundamentals topics, all checked for beginner-friendliness (no forward references) |
| F5 | Drag-and-drop: ordering and matching, with explanatory feedback | **Done** (request pipeline; status codes) |
| F6 | Simulated terminal: filesystem, history, errors, missions | **Done** (Linux mode). Git, npm, SQL and HTTP modes are planned. |
| F7 | Code playground: editor, run, output, errors, tests, reset, hints, solutions after attempts | **Done** |
| F8 | Debugging simulator: incident ticket, evidence, broken code, tests, root cause | **Done** (expired-session incident) |
| F9 | Architecture builder with fault injection | Planned (Phase 6) |
| F10 | Assessments: multiple choice, multi-select, predict-output, code-reading, fill-gap, scenario | **Done** |
| F11 | Progression: XP, levels, skill points, achievements, unlocks, difficulty, spaced repetition, weak topics, revision reminders | **Done** |
| F12 | Remember topics, scores, wrong answers, attempts, hints, reviews and notes | **Done** |
| F13 | Export and import of progress | **Done** |
| F14 | Settings: theme, motion, editor font, sandbox timeout, minimap | **Done** |

## 5. Non-functional requirements

| ID | Requirement | Evidence |
|---|---|---|
| N1 | Runs on Windows without internet | Zero external requests in the E2E session |
| N2 | Fast launch | Boot (script → first render) 23–33 ms; navigation → painted map 0.6–0.8 s in a cold headless Edge (three runs) |
| N3 | Light on integrated graphics | SVG and CSS only; no idle animation loops; pan frame p95 20–22 ms (three runs) |
| N4 | Safe code execution | Three-layer sandbox; E2E isolation checks |
| N5 | Progress never silently lost | Serialised saves, retry, backup slot, quarantine, export |
| N6 | Extensible content | Typed content, a validator, generated curriculum map |
| N7 | Accessible | Keyboard paths for every interaction, ARIA roles, reduced motion, focus management |
| N8 | No paid services, accounts or CDNs | Verified by the build and the E2E network log |

## 6. Out of scope for the MVP

- Real OS command execution.
- Multi-user use, accounts or sync.
- Built-in AI tutoring. (Since 0.7.0, Ask my AI can open the learner's own assistant from a lesson; the app itself runs no AI.)
- Mobile layouts beyond graceful narrowing.
