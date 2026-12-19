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

export type CodeLanguage = 'js' | 'ts' | 'text' | 'http' | 'sql' | 'shell' | 'html' | 'css';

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
  | { kind: 'trace'; heading: string; intro?: string; code: string; steps: TraceStep[] }
  /** The few things to remember, in plain words. */
  | { kind: 'summary'; points: string[] }
  /** Animated messages between machines (2–5 lanes), one step at a time. */
  | { kind: 'sequence'; heading: string; intro?: string; lanes: SequenceLane[]; steps: SequenceStep[] }
  /** Animated stages of a process, one at a time; `view` is a small monospace picture of that stage. */
  | { kind: 'pipeline'; heading: string; intro?: string; stages: { name: string; detail: string; view?: string }[] };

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

export type Activity = QuizActivity | OrderActivity | MatchActivity | CodeActivity | DebugActivity | TerminalActivity;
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
   * scope. It must evaluate to `true` for the test to pass.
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
  objectives: TerminalObjective[];
}

export type TerminalObjective =
  | { id: string; text: string; check: 'dirExists'; path: string }
  | { id: string; text: string; check: 'fileExists'; path: string }
  | { id: string; text: string; check: 'fileContains'; path: string; needle: string }
  | { id: string; text: string; check: 'pathMissing'; path: string }
  | { id: string; text: string; check: 'cwdIs'; path: string }
  | { id: string; text: string; check: 'ranCommand'; command: string; outputIncludes?: string };

/* ------------------------------------------------------------------ */
/* Achievements                                                        */
/* ------------------------------------------------------------------ */

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
}
