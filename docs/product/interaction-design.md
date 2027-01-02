# Interaction design

## Visual language

- **Palette:**
  - Deep navy base (`#060a15`).
  - Accents: teal-cyan (`#5eead4`), sky (`#38bdf8`) and violet (`#a78bfa`).
  - Each module has its own hue, used for its constellation region, chips and node gradients.
  - Status colours: green = mastered, cyan = available, sky = in progress, slate = locked, amber = review or warning, red = error.
- **Depth:** layered translucent panels, soft shadows, radial node gradients with a glow halo, a parallax starfield and a perspective grid plane. All of it is static, with no idle animation.
- **Type:** Segoe UI Variable for the interface and Cascadia Code or Consolas for code. Both are Windows system fonts, so nothing is downloaded.
- **Light theme:** the same structure with higher-contrast inks.

## Knowledge map

| Interaction | Mouse, trackpad and touch | Keyboard |
|---|---|---|
| Pan | Drag the background; two-finger scroll sideways on a trackpad; Shift + wheel pans sideways | Arrow keys (map focused) |
| Zoom | Wheel, two-finger scroll up or down on a trackpad, or trackpad pinch (all zoom around the cursor); double-click empty space (Shift + double-click zooms out); two-finger pinch on a touch screen | `+` / `−`; `0` fits the whole map |

A trackpad scroll keeps the mode its first movement chose (zoom for up/down, pan for sideways) until the fingers pause for 250 ms, so a slightly diagonal swipe never mixes the two. **Settings → Appearance → Two-finger scroll** switches scrolling back to panning in every direction (pinch still zooms).
| Select a node | Click | `Tab` to a node, then `Enter` or `Space` |
| Close the panel | × button | `Esc` |
| Search | Click the search box | `/` focuses it; `↑`/`↓` move; `Enter` flies to the node |
| Navigate | Click or drag on the minimap | — |

Visual behaviour:

- **Level of detail:**
  - Zoomed out: only large module names and nodes are shown.
  - Mid zoom: labels for foundation, available and in-progress nodes.
  - Zoomed in: everything.
- **Selection:** the chosen node's prerequisite and unlock edges are highlighted in violet, and unrelated nodes dim.
- **Node glyphs:** a lock (locked), a progress arc (in progress), a check (mastered), a dashed ring plus a centre dot (outline only), and an amber dot (review due).
- **Unlock:** the node pops and its halo pulses once, about 1.6 s. This is skipped with reduced motion.

## Projects map

A second map (`#/projects`, the **Projects** tab) shows only the guided projects that are written. It uses the same canvas as the knowledge map, so everything in the table above works here too, except search.

- **One region per project.** The big circle is the project itself; the small circles below it are its steps, in order.
- **"You are here"** marks the next thing to do. The box at the top left has a button that goes there, and counts the finished projects.
- **Panels.** A project shows its steps, the lessons it needs and a Start or Continue button. A step shows its brief and a button that opens it.
- All steps of an open project are open. The panel of a later step points out an earlier one that is not done yet.
- "Back to map" from a project or a step leads to this map. Projects are not on the knowledge map; an old link to one there leads here. "Next lesson" still leads to a project at the right moment.
- A new project appears by itself once its lesson is written (`src/features/map/projects.ts`).

## Activities

| Activity | Interactions |
|---|---|
| **Ordering** | Drag by pointer; or focus an item, press `Space` to pick it up, `↑`/`↓` to move, and `Space` to drop. Screen-reader announcements for each move; ↑/↓ buttons for mouse users who prefer clicking. |
| **Matching** | Drag a card onto a target with a floating ghost; or click (or press `Enter` on) a card, then the target. Drag a placed card back to the pool, or select it and click the pool. |
| **Code lab** | `Ctrl+Enter` runs. `Esc` then `Tab` leaves the editor. Reset asks for confirmation. Results are announced through a live region. |
| **Terminal** | `↑`/`↓` history, `Tab` path completion, `Ctrl+L` clear, `Ctrl+C` cancel the line. Clicking anywhere focuses the input. |
| **Quizzes** | Native radio buttons and checkboxes inside `fieldset`/`legend`. All questions are checked at once. Each question then shows correct/wrong, option-specific feedback and the explanation. |

## Moving through the course

- **Lesson → practice.** After the Concept section, a "Ready to try it yourself?" card opens the first activity not yet passed.
- **Activity → activity.** Under every activity, a pager shows the lesson's activities as numbered steps (✓ when passed). **Previous** and **Next** move between them in the order the lesson lists them: practice first, then assessments. On the first activity, Previous returns to the lesson.
- **Last activity → next lesson.** On the last activity, Next goes to the next lesson once it is unlocked; otherwise it returns to the lesson and says how many required activities are left. After a pass, the result banner offers the same Next step.
- **Lesson → lesson.** The end of each lesson has Previous lesson / Next lesson buttons. A locked next lesson is shown disabled, with the topics to master first.
- **The learning path** (`src/content/flow.ts`) is the curriculum order adjusted so every lesson comes after its prerequisites. Only authored lessons are on it.

## Feedback principles

1. **Say why, not just whether.** Ordering mistakes cite the violated dependency. Wrong options carry their own misconception feedback. Failing tests show their assertion messages.
2. **Never punish exploration.** Running code, resetting and reshuffling are free; only the first pass awards XP.
3. **Make state visible.** The save indicator, mastery meter, objectives checklist and hint counter are always on screen.

## Accessibility

- Skip link; focus moves to the panel or page heading on navigation.
- Visible `:focus-visible` rings.
- ARIA roles: `application` (map), `button` (nodes), `log` (terminal), `status`/`alert` (results), `combobox`/`listbox` (search).
- Colour is never the only signal: glyphs, text labels and ✓/✗ marks accompany it.
- Reduced motion follows the Windows animation setting, with an in-app override.
