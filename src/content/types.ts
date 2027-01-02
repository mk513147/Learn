/**
 * Content model for Code Odyssey.
 *
 * Every lesson, exercise and assessment is plain typed data. The UI and the
 * engines interpret this data; adding a topic never requires a new component
 * unless it introduces a genuinely new exercise *kind*.
 */

export type ModuleId = string;
export type TopicId = string;
export type ActivityId = string;

/** Visual/structural tier of a node in the skill tree. */
export type Tier = 'foundation' | 'core' | 'advanced' | 'capstone';

export interface Course {
  id: string;
  title: string;
  modules: CourseModule[];
}

export interface CourseModule {
  id: ModuleId;
  /** Display order and grid slot in the skill tree. */
  order: number;
  title: string;
  shortTitle: string;
  description: string;
  /** Accent hue (0–360) used for this module's constellation. */
  hue: number;
}

/**
 * A topic is one node in the skill tree.
 * `lesson` is undefined for topics that are outlined in the curriculum map
 * but not yet authored — the UI must say so honestly, never fake content.
 */
export interface Topic {
  id: TopicId;
  moduleId: ModuleId;
  title: string;
  tier: Tier;
  /** One-sentence summary shown on hover and in search. */
  summary: string;
  /** Topic ids that must be mastered before this topic unlocks. */
  prerequisites: TopicId[];
  /** Ids of related topics (non-blocking links). */
  related?: TopicId[];
  lesson?: Lesson;
}

export interface LearningObjective {
  id: string;
  /** Phrased as an observable ability: "Predict…", "Explain…", "Fix…". */
  text: string;
}

export interface Lesson {
  objectives: LearningObjective[];
  /** Estimated minutes for the full lesson, including practice. */
  estimatedMinutes: number;
  sections: LessonSection[];
  commonMistakes: CommonMistake[];
  realWorld: string[];
  /** Practice activities, in recommended order. */
  activities: Activity[];
  /**
   * Activity ids that must be passed to master this topic.
   * Mastery always requires at least one assessment-style activity.
   */
  masteryRequires: ActivityId[];
  /**
   * Words this lesson needs before the topic that fully teaches them.
   * Each gets a plain-language definition, shown in a "New words" box and
   * wherever the text marks it as [[term]]. The forward-reference checker
   * only allows a not-yet-taught concept if it is listed here.
   */
  newTerms?: NewTerm[];
}

export interface NewTerm {
  /** The word as the learner sees it, e.g. "DNS". */
  term: string;
  /** One or two short sentences a beginner can follow. */
  plain: string;
  /** The lexicon concept this term stands for (see content/concepts.ts). */
  concept?: ConceptId;
}

export type ConceptId = string;

/** One step of an animated code walk-through. */
export interface TraceStep {
  /** 1-based line of `code` that runs in this step (highlighted). */
  line: number;
  /** Plain-language narration of what happens in this step. */
  say: string;
  /** Every variable that exists after this step, name → value as shown to the learner. */
  vars?: Record<string, string>;
  /** Text printed by this step, if any. */
  out?: string;
}

/** jsx: JavaScript with React's HTML-like tags; highlighted and checked as JavaScript. */
export type CodeLanguage = 'js' | 'ts' | 'jsx' | 'java' | 'text' | 'http' | 'sql' | 'shell' | 'html' | 'css';

/** One lane (a machine or program) in a message sequence diagram. */
export interface SequenceLane {
  id: string;
  label: string;
  /** A single emoji that Windows 10 can draw. */
  icon: string;
  /** A short description under the label, such as "your browser". */
  sub?: string;
}

/**
 * One step of a sequence diagram: a message from one lane to another, or,
 * when `to` is left out, something that happens inside one lane.
 */
export interface SequenceStep {
  from: string;
  to?: string;
  /** The message itself, kept short: "SYN", "GET /notes". */
  label: string;
  /** Plain-language narration of this step. */
  note: string;
  /** 'bad' marks a failed or harmful message; 'good' a successful answer. */
  tone?: 'bad' | 'good';
}

export type LessonSection =
  | { kind: 'text'; heading?: string; body: string }
  | { kind: 'code'; heading?: string; language: CodeLanguage; code: string; caption?: string }
  | { kind: 'callout'; tone: 'insight' | 'warning' | 'tip'; title: string; body: string }
  | { kind: 'diagram'; diagramId: DiagramId; caption: string }
  | { kind: 'steps'; heading?: string; steps: { title: string; detail: string }[] }
  /** An everyday comparison: each everyday thing is paired with the idea it stands for. */
  | { kind: 'analogy'; title: string; intro: string; pairs: { icon: string; everyday: string; idea: string }[]; limits?: string }
  /** Animated, step-by-step run of a short program: current line, variables and output. */
  | { kind: 'trace'; heading: string; intro?: string; code: string; steps: TraceStep[]; language?: 'js' | 'java' }
  /** The few things to remember, in plain words. */
  | { kind: 'summary'; points: string[] }
  /** Animated messages between machines (2–5 lanes), one step at a time. */
  | { kind: 'sequence'; heading: string; intro?: string; lanes: SequenceLane[]; steps: SequenceStep[] }
  /** Animated stages of a process, one at a time; `view` is a small monospace picture of that stage. */
  | { kind: 'pipeline'; heading: string; intro?: string; stages: { name: string; detail: string; view?: string }[] }
  /**
   * A small live web page drawn by the real browser engine. Each variant adds
   * its CSS to the page, so the learner can flip between them and see the
   * difference (content-box vs border-box, say).
   */
  | { kind: 'preview'; heading: string; intro?: string; html: string; css?: string; variants?: PreviewVariant[]; height?: number }
  /** A drawing of the browser's DevTools window that changes step by step: what you would see in each panel. */
  | { kind: 'devtools'; heading: string; intro?: string; steps: DevtoolsStep[] };

export type DevtoolsPanel = 'Elements' | 'Console' | 'Sources' | 'Network' | 'Performance' | 'Memory' | 'Application' | 'Lighthouse';

/** One moment in a DevTools walk-through: the whole window as it looks now. */
export interface DevtoolsStep {
  panel: DevtoolsPanel;
  /** What the page itself shows at this moment, in a few words: "[ Save ]  (nothing happens)". */
  page?: string;
  /** Headings of the columns, for a table such as the Network list. */
  columns?: string[];
  rows: DevtoolsRow[];
  /** The smaller part beside or below the rows, such as Styles, Scope or Headers. */
  side?: { title: string; rows: DevtoolsRow[] };
  /** Plain-language narration: what was done, and what to notice. */
  note: string;
}

export interface DevtoolsRow {
  /** The text of the row; several texts fill the columns of a table. */
  text: string | string[];
  /** 'off' is a crossed-out line (a style that is not used); 'input' is a line typed by the learner. */
  tone?: 'error' | 'warning' | 'good' | 'off' | 'input';
  /** The row to look at, drawn as selected. In Sources: the line where the code is paused. */
  here?: boolean;
  /** Shown at the right end of the row: "app.js:3". */
  at?: string;
  /** Sources only: the line number, and whether it has a breakpoint. */
  line?: number;
  breakpoint?: boolean;
}

export interface PreviewVariant {
  /** Button text, kept short: "border-box". */
  label: string;
  /** CSS added after the example's own CSS while this variant is chosen. */
  css: string;
  /** What to notice, in plain words. */
  note: string;
}

/** Diagrams are interactive components registered by id. */
export type DiagramId = 'execution-pipeline' | 'reference-boxes' | 'scope-chain' | 'message-exchange' | 'request-journey' | 'filesystem-tree' | 'session-timeline' | 'event-loop-board' | 'module-graph';

export interface CommonMistake {
  mistake: string;
  why: string;
  fix: string;
}

/* ------------------------------------------------------------------ */
/* Activities                                                          */
/* ------------------------------------------------------------------ */

interface ActivityBase {
  id: ActivityId;
  title: string;
  /** What the learner is asked to do, in one or two sentences. */
  brief: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  /** XP awarded on the first successful pass (reduced by hints). */
  xp: number;
  hints: string[];
}

export type Activity = QuizActivity | OrderActivity | MatchActivity | CodeActivity | DebugActivity | TerminalActivity | PageActivity | JavaActivity | JavaSetupActivity | ProjectActivity;
export type ActivityKind = Activity['kind'];

/* --- Quiz / assessment --- */

export interface QuizActivity extends ActivityBase {
  kind: 'quiz';
  /** Fraction of points needed to pass (0–1). */
  passThreshold: number;
  questions: Question[];
}

export type Question = ChoiceQuestion | FillQuestion;

export interface ChoiceQuestion {
  id: string;
  type: 'choice';
  /** 'predict-output' and 'code-reading' render `code` prominently. */
  style: 'concept' | 'predict-output' | 'code-reading' | 'scenario';
  prompt: string;
  code?: string;
  /** Language of `code`; JavaScript when left out. */
  codeLanguage?: CodeLanguage;
  options: { id: string; text: string; feedback?: string }[];
  /** One id = single choice; several ids = select all that apply. */
  correct: string[];
  explanation: string;
}

export interface FillQuestion {
  id: string;
  type: 'fill';
  style: 'fill-gap' | 'predict-output';
  prompt: string;
  /** Code with a single `____` gap, rendered above the input. */
  code?: string;
  /** Language of `code`; JavaScript when left out. */
  codeLanguage?: CodeLanguage;
  /** Accepted answers, compared after whitespace/quote normalisation. */
  accept: string[];
  explanation: string;
}

/* --- Drag-and-drop --- */

export interface OrderActivity extends ActivityBase {
  kind: 'order';
  /** Items in the CORRECT order; the engine shuffles them for display. */
  items: { id: string; label: string; detail?: string }[];
  /** Explanations shown when item `before` is placed after item `after`. */
  orderingRules: { before: string; after: string; reason: string }[];
}

export interface MatchActivity extends ActivityBase {
  kind: 'match';
  targets: { id: string; label: string; detail?: string }[];
  /** Each card must be dropped on exactly one target. */
  cards: { id: string; label: string; targetId: string; wrongFeedback: string }[];
}

/* --- Code playground with tests --- */

export interface CodeTest {
  id: string;
  description: string;
  /**
   * JavaScript expression evaluated after the learner's code, in the same
   * scope. It must evaluate to `true` for the test to pass. `$printed` holds
   * the printed lines. An `Error` it throws tells the learner what is wrong
   * (lessons/fund-kit.ts has ready-made checks that do).
   */
  assert: string;
}

export interface CodeActivity extends ActivityBase {
  kind: 'code';
  starterCode: string;
  tests: CodeTest[];
  /** Revealed only after `solutionAfterAttempts` failed runs or a pass. */
  solution: string;
  solutionAfterAttempts: number;
  timeoutMs?: number;
}

/* --- Page lab: HTML, CSS and JavaScript with a live preview --- */

/** The files of a practice page. A lab shows an editor tab for each file its starter has. */
export interface PageFiles {
  html: string;
  css?: string;
  js?: string;
}

/**
 * A check measured on the page as the real browser draws it (in the preview
 * frame): computed styles, sizes and positions. `selector` picks the element.
 * Sizes are CSS pixels and allow `tolerance` (default 1) either way.
 */
export type RenderCheck =
  /** getComputedStyle(el)[property] equals one of `equals` (computed form: "rgb(0, 0, 255)", "16px", "700"). */
  | { check: 'style'; selector: string; property: string; equals: string | string[]; all?: boolean }
  | { check: 'size'; selector: string; width?: number; height?: number; minWidth?: number; maxWidth?: number; tolerance?: number; all?: boolean }
  | { check: 'relation'; selector: string; relation: 'left-of' | 'right-of' | 'above' | 'below' | 'same-row' | 'same-column' | 'inside' | 'overlaps'; other: string; tolerance?: number }
  /** Gaps between the element's edges and the edges of `within`. */
  | { check: 'offset'; selector: string; within: string; top?: number; right?: number; bottom?: number; left?: number; tolerance?: number }
  | { check: 'visible'; selector: string; visible: boolean }
  /** The number at the start of getComputedStyle(el)[property] lies between min and max: { property: 'font-size', min: 16 }. */
  | { check: 'number'; selector: string; property: string; min?: number; max?: number; all?: boolean }
  /** Every matched element with words of its own stands out from what is behind it. Large text needs only 3 to 1. */
  | { check: 'contrast'; selector: string; min: number }
  /** The same gap to the left and to the right edge of the page. */
  | { check: 'centred'; selector: string; tolerance?: number }
  /** Nobody has to scroll sideways. */
  | { check: 'fits' }
  /** How many different columns (or rows) the matched elements sit in. */
  | { check: 'columns' | 'rows'; selector: string; equals?: number; atLeast?: number; tolerance?: number };

/**
 * A page-lab test. Either a JavaScript `assert` run in the sandbox against the
 * page (after the learner's script), with helpers on `$t` (q, all, count,
 * text, attr, click, type, choose, press, focus, blur, fire, notices, logs,
 * html, css, js); or a `render` check measured in the real browser, at a
 * page width of `viewport` pixels (default 800).
 * An `assert` may also be a promise of true.
 */
export type PageTest =
  | { id: string; description: string; assert: string }
  | { id: string; description: string; render: RenderCheck; viewport?: number };

export interface PageActivity extends ActivityBase {
  kind: 'page';
  starter: PageFiles;
  /** Must pass every test; the starter must fail at least one. */
  solution: PageFiles;
  /** Files the learner can look at but not change. They come from this lab's starter and solution (which must agree). */
  locked?: ('html' | 'css')[];
  /** A ready-made script, shown read only. It runs after the learner's script and may use its functions. */
  pageScript?: string;
  /**
   * A step of a guided project: the earlier activity in this lesson whose code goes on here.
   * Each file of this starter that is not locked must be that activity's solution file, plus the
   * new part if there is one. The learner gets their own passed files plus the new parts instead.
   */
  continues?: ActivityId;
  /** What the checks find in localStorage when the page loads. The preview keeps what the learner's page saves. */
  savedData?: Record<string, string>;
  tests: PageTest[];
  solutionAfterAttempts: number;
}

/* --- Java lab: runs with the learner's own JDK (desktop app only) --- */

export interface JavaFile {
  /** Main.java, shop/Item.java (package shop), or a data file such as scores.txt. */
  name: string;
  source: string;
}

export interface JavaActivity extends ActivityBase {
  kind: 'java';
  /** The files the learner edits. The solution has files with the same names. */
  starter: JavaFile[];
  solution: JavaFile[];
  /** Files the learner can read but not change. Hidden ones are only there to make the program work. */
  support?: (JavaFile & { hidden?: boolean })[];
  /** The class whose main method runs, "Main" when left out. null: only the checks run. */
  mainClass?: string | null;
  /** What the program reads from the keyboard, one line per answer. Shown in a box the learner can change. */
  input?: string;
  /**
   * `assert` is a Java expression, or a { block } that returns a boolean, compiled next to
   * the learner's classes. Helpers: Check.same(expected, actual), Check.run("Main", "input line"...),
   * Check.prints(() -> ...), Check.throwsA(Some.class, () -> ...), Check.source("Main.java").
   */
  tests: CodeTest[];
  solutionAfterAttempts: number;
  timeoutMs?: number;
  /** For bug hunts: explanation shown once every check passes. */
  rootCause?: string;
}

/** Looks for a JDK on this computer, explains how to install one, and runs a first program with it. */
export interface JavaSetupActivity extends ActivityBase {
  kind: 'java-setup';
}

/* --- Project lab: a Maven project in the learner's own editor (desktop app only) --- */

export interface ProjectActivity extends ActivityBase {
  kind: 'project';
  /** Name of the new folder, and the key under which the chosen folder is remembered: "spring-beans". */
  folder: string;
  /** The files of the new project, with paths from its folder. Left out: the learner brings a project made elsewhere. */
  starter?: JavaFile[];
  /** What to do in the editor, in order. Also written to README.md of the new project. */
  steps: string[];
  /**
   * JUnit classes and their helpers, added to a copy of the project: src/test/java/.../BooksCheck.java.
   * The classes to run have a name that ends with Check. They may only use classes that the starter has.
   */
  checks: JavaFile[];
  /** `id` is the name of a test method in a Check class. */
  tests: { id: string; description: string }[];
  /** Runs the learner's own tests too (classes named ...Test or ...Tests) and wants at least this many. */
  ownTests?: { atLeast: number };
  /** Files with a mistake in them, put over the copy for a second run. The learner's tests must notice it. Needs ownTests. */
  bug?: { description: string; files: JavaFile[] };
  /** Files that change or are new, compared with the starter. Without a starter: the whole project. */
  solution: JavaFile[];
  solutionAfterAttempts: number;
}

/* --- Debugging simulator --- */

export interface DebugActivity extends ActivityBase {
  kind: 'debug';
  /** The incident report the learner starts from. */
  ticket: { title: string; reporter: string; body: string; severity: 'low' | 'medium' | 'high' | 'critical' };
  /** Read-only evidence (logs, request traces). */
  evidence: { label: string; content: string }[];
  /** Buggy source the learner must fix. */
  buggyCode: string;
  tests: CodeTest[];
  /** Explanation of the root cause, shown after the fix passes. */
  rootCause: string;
  solution: string;
  solutionAfterAttempts: number;
}

/* --- Terminal mission --- */

export interface TerminalActivity extends ActivityBase {
  kind: 'terminal';
  /** Initial virtual filesystem: path → file contents (directories end with '/'). */
  filesystem: Record<string, string>;
  startDirectory: string;
  /**
   * Commands run out of sight before the learner starts, such as preparing a
   * Git repository with some history. Setup-only extra: teammate-push <remote>
   * <branch> <message> <path>=<content>... adds a teammate's commit to the
   * simulated remote (\\n in content is a new line).
   */
  setup?: string[];
  objectives: TerminalObjective[];
}

export type TerminalObjective =
  | { id: string; text: string; check: 'dirExists'; path: string }
  | { id: string; text: string; check: 'fileExists'; path: string }
  | { id: string; text: string; check: 'fileContains'; path: string; needle: string }
  | { id: string; text: string; check: 'pathMissing'; path: string }
  | { id: string; text: string; check: 'cwdIs'; path: string }
  | { id: string; text: string; check: 'ranCommand'; command: string; outputIncludes?: string }
  /** A shell variable is set (to `equals`, if given); with `exported`, it must be in the environment (export). */
  | { id: string; text: string; check: 'envVar'; name: string; equals?: string; exported?: boolean }
  /* Git checks. `repo` is the repository's root folder, such as /home/learner/app. */
  | { id: string; text: string; check: 'gitCommits'; repo: string; atLeast: number; branch?: string }
  | { id: string; text: string; check: 'gitBranch'; repo: string; branch: string }
  | { id: string; text: string; check: 'gitOnBranch'; repo: string; branch: string }
  | { id: string; text: string; check: 'gitClean'; repo: string }
  | { id: string; text: string; check: 'gitStaged'; repo: string; path: string }
  /** Every commit of `branch` is also in `into`'s history. */
  | { id: string; text: string; check: 'gitMerged'; repo: string; branch: string; into: string }
  /** The branch exists on the simulated remote and matches the local branch. */
  | { id: string; text: string; check: 'gitPushed'; repo: string; branch: string; remote?: string }
  /** The latest commit on the current branch has this text in its message. */
  | { id: string; text: string; check: 'gitLastMessage'; repo: string; includes: string };

/* ------------------------------------------------------------------ */
/* Achievements                                                        */
/* ------------------------------------------------------------------ */

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
}
