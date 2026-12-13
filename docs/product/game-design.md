# Game design

## Core loop

**Explore** the map → **choose** an available node → **learn** (read, diagram, code) → **practise** (an exercise with immediate, explanatory feedback) → **prove** (assessment) → **unlock** new nodes → **review** later.

The loop rewards *demonstrated* understanding. Every progression mechanic is tied to passing real work.

## Mechanics

| Mechanic | Design | Anti-pattern avoided |
|---|---|---|
| **Unlocks** | A node unlocks when **all** prerequisite topics are mastered. Cross-module prerequisites, such as Debugging Incident ← Functions + Request Lifecycle, connect the worlds. | Linear "next lesson" chains |
| **Mastery** | Requires every activity listed in `masteryRequires`: always an assessment, usually also a practical activity | Marking a topic "complete" by scrolling to the end |
| **XP** | Awarded on the **first** pass only. Hints cost 15% each (minimum 40%); revealing the solution caps the award at 25%. Reviews give 25%. | Farming by repetition |
| **Levels** | Each level needs 100 XP more than the last; shown in the top bar | — |
| **Skill points** | Topics mastered, overall and per module (Journey screen) | A spendable currency that would reward point-collecting |
| **Difficulty** | 1–5 pips per activity, shown before starting | — |
| **Achievements** | 9 achievements, all tied to behaviours worth encouraging: first mastery, an unassisted difficult pass, fixing a bug, completing a mission, passing after failing twice ("Learning From Mistakes"), completing a review, and cross-discipline mastery | Badges for logins or streaks |
| **Spaced repetition** | Leitner boxes: 1, 3, 7, 16, 35 and 90 days. A failed review resets the box and records a lapse. | — |
| **Weak-topic detection** | Three or more wrong answers, a failed review, or an assisted mastery | — |
| **Hints** | Progressive: the first nudges, the last nearly solves. Shown one at a time. | All-or-nothing hints |
| **Solutions** | Unlock after *N* attempts (3 by default), behind a confirmation explaining the cost | Instantly available answers |

## Exercise modes (reusable engines)

| Mode | Engine | MVP content |
|---|---|---|
| Assessment | `gradeQuiz`: single choice, multi-select, fill, with option-specific feedback and explanations | 6 quizzes, 27 questions |
| Drag & drop: order | `gradeOrder`, with **dependency rules** that explain *why* A must come before B | Request pipeline: DNS → TCP → TLS → parse → authn → authz → handler … |
| Drag & drop: match | `gradeMatch`, with per-card wrong-answer feedback | 8 outcomes → HTTP status codes |
| Code lab | Sandbox, assertion tests, drafts, hints, gated solution | Type inspector; pure cart calculator |
| Debugging simulator | Ticket, evidence logs, buggy code, tests, root-cause reveal | SEC-482: expired sessions accepted (seconds vs ms, plus fail-open) |
| Terminal mission | VFS, shell, objectives checked against real filesystem state | Prepare the project workspace |

## Difficulty progression

- The fundamentals start at difficulty 1–2 (trace a program, reason about references).
- Labs introduce difficulty 3 (pure functions with mutation tests).
- The first incident is difficulty 3, but it combines two defects and needs boundary reasoning.
- Later modules (Phase 6) reach 4–5 through multi-bug incidents, design trade-offs and fault-injection scenarios.
