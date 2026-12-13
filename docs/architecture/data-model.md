# Data model

## 1. Storage choice

| Option | Verdict |
|---|---|
| **IndexedDB** (chosen) | Async and transactional, with a large quota (Chromium allows up to 60% of disk per origin). It works identically in WebView2, Edge and Chrome, and needs no native plugin or Tauri capability. Writes resolve only when the transaction `oncomplete` fires, so a "Saved" status means the data is durable. |
| localStorage | Synchronous, about 5 MB, strings only. Used as an automatic **fallback** when IndexedDB cannot open. |
| Memory | Last-resort fallback. The UI then shows a persistent red **"Progress cannot be saved"** notice and tells the user to export. |
| Tauri Store/SQL plugin | Would need Rust and a capability grant. It isn't justified for roughly 100 KB of JSON. Kept as the upgrade path. |

One database (`code-odyssey`) holds one object store (`kv`). Its keys:

| Key | Value |
|---|---|
| `progress` | The live `UserProgress` |
| `progress.backup` | The last known-good `UserProgress`, written on every successful load and before an import or reset |
| `progress.quarantine.<ms>` | Raw data that failed validation. It is kept, never deleted. |
| `settings` | `Settings` |

Code-lab drafts (`code-odyssey:draft:<topic>/<activity>`) and terminal sessions (`code-odyssey:terminal:…`) are best-effort conveniences kept in localStorage. Losing them never loses progress.

## 2. Types

```ts
interface UserProgress {
  schemaVersion: number;              // 1; migrations live in schema.ts
  createdAt: string; updatedAt: string;
  xp: number;
  topics: Record<TopicId, TopicRecord>;
  activities: Record<`${TopicId}/${ActivityId}`, ActivityRecord>;
  wrongAnswers: WrongAnswer[];        // capped at 500 (newest kept)
  achievements: Record<string, string /* ISO date */>;
  recentSubmissions: string[];        // last 100 submission ids → idempotency
}

interface TopicRecord {
  startedAt: string;
  masteredAt?: string;
  review?: { box: number; dueAt: string; lastReviewedAt?: string; lapses: number };
  assisted?: boolean;                 // mastered after revealing a solution
  note?: string;                      // ≤ 20,000 chars
}

interface ActivityRecord {
  attempts: number; passed: boolean; bestScore: number;  // 0–1
  hintsUsed: number;                  // max hints revealed
  solutionViewedBeforePass: boolean;
  xpAwarded: number; firstPassedAt?: string; lastAttemptAt?: string;
}

interface Settings { theme: 'dark'|'light'; motion: 'system'|'reduced'|'full';
  editorFontSize: number; sandboxTimeoutMs: number; showMinimap: boolean }
```

The content types (`Course`, `CourseModule`, `Topic`, `Lesson`, `LearningObjective`, the `Activity` union, `Question`, `TerminalObjective`, `Achievement`) are defined in `src/content/types.ts`.

## 3. Derived state (never stored)

- **Node state:**
  - `mastered` if `masteredAt` is set;
  - otherwise `locked` if any prerequisite is not mastered;
  - otherwise `in-progress` if the topic was started or any activity attempted;
  - otherwise `available`.
- **Level:** level *n* requires 100·*n* XP more than level *n−1*.
- **Skill points:** the number of mastered topics, overall and per module. This was a deliberate choice, because a spendable currency would reward collecting points rather than understanding.
- **Reviews due:** topics whose `review.dueAt ≤ now`.
- **Weak topics:** three or more recorded wrong answers, a failed review (`lapses > 0`), or an `assisted` mastery. They are ranked by weight.

## 4. Rules (in `engine.ts`)

| Rule | Behaviour |
|---|---|
| **Mastery** | Every activity in `lesson.masteryRequires` must be passed. Every authored topic requires an assessment, and most also require a practical activity. |
| **XP** | Awarded only on the **first** pass: `base × max(0.4, 1 − 0.15 × hints) × (0.25 if the solution was revealed first)`. Repeat passes give 0 XP. A passed spaced review gives 25% of base. |
| **Spaced repetition** | Mastering a topic sets box 0, due in 1 day. Intervals are 1 → 3 → 7 → 16 → 35 → 90 days. Re-passing a required activity while it is due advances the box; failing resets it to box 0 and increments `lapses`. |
| **Idempotency** | A repeated `submissionId` returns the unchanged state with `duplicate: true`. |
| **Prerequisite enforcement** | Submitting results for a locked topic throws, so the record can't be written even through URL manipulation. |

## 5. Validation and migration

`parseProgress(raw: unknown)` checks every field's type and date format before the data is trusted. This applies both to data from storage and to imported backups.

`migrate()` rejects data from a **newer** schema with an explanatory message and upgrades older ones. No older schema exists yet.

The backup file format:

```json
{ "format": "code-odyssey-backup", "version": 1, "exportedAt": "…", "progress": { … }, "settings": { … } }
```

On import:

- The file must be under 5 MB.
- It must be valid JSON in the correct format.
- Its version must not be newer than the app's.
- Its progress must pass `parseProgress`.
- Settings are sanitised field by field.
- A confirmation dialog shows what will be replaced.
