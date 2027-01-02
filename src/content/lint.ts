import { concepts, type Concept } from './concepts';
import type { Activity, CodeLanguage, DiagramId, Lesson, Topic, TopicId } from './types';

/** The text each interactive diagram shows (exported by the diagram components). */
export type DiagramText = Partial<Record<DiagramId, string[]>>;

/**
 * Content lint for beginner-friendliness. Three checks, all run by the unit
 * tests so a lesson that breaks them cannot ship:
 *
 * 1. Forward references: a lesson may only use concepts its learner has met,
 *    i.e. those taught by the topic itself or one of its (transitive)
 *    prerequisites, or defined in the lesson's `newTerms`.
 * 2. Glossary links: every [[term]] in a lesson must have a definition.
 * 3. Readability: no sentence in explanatory text runs past MAX_SENTENCE_WORDS.
 */

export const MAX_SENTENCE_WORDS = 26;

export interface TopicLookup { get(id: TopicId): Topic | undefined }

/**
 * prose: explanatory text (all three checks). js: JavaScript (code patterns,
 * plus prose patterns in its strings and comments). auto: decide per piece.
 * markup: HTML or CSS a learner reads; its words are checked for forward
 * references, but it is code, so sentence length does not apply.
 */
type Mode = 'prose' | 'js' | 'auto' | 'markup';
interface Piece { where: string; text: string; mode: Mode }

/* ------------------------------------------------------------------ */
/* Collecting every string a learner can see                           */
/* ------------------------------------------------------------------ */

export function lessonPieces(lesson: Lesson, diagrams: DiagramText = {}): Piece[] {
  const out: Piece[] = [];
  const add = (where: string, text: string | undefined, mode: Mode) => { if (text) out.push({ where, text, mode }); };

  lesson.objectives.forEach((o, i) => add(`objective ${i + 1}`, o.text, 'prose'));
  lesson.newTerms?.forEach((t) => add(`new word "${t.term}"`, t.plain, 'prose'));
  lesson.sections.forEach((s, i) => {
    const at = `section ${i + 1} (${s.kind})`;
    switch (s.kind) {
      case 'text': add(at, s.heading, 'prose'); add(at, s.body, 'prose'); break;
      case 'code':
        add(at, s.heading, 'prose'); add(at, s.caption, 'prose');
        add(at, s.code, isCode(s.language) ? 'js' : 'prose');
        break;
      case 'callout': add(at, s.title, 'prose'); add(at, s.body, 'prose'); break;
      case 'diagram': add(at, s.caption, 'prose'); for (const t of diagrams[s.diagramId] ?? []) add(`${at} ${s.diagramId}`, t, 'prose'); break;
      case 'steps': add(at, s.heading, 'prose'); s.steps.forEach((st) => { add(at, st.title, 'prose'); add(at, st.detail, 'prose'); }); break;
      case 'analogy':
        add(at, s.title, 'prose'); add(at, s.intro, 'prose'); add(at, s.limits, 'prose');
        s.pairs.forEach((p) => { add(at, p.everyday, 'prose'); add(at, p.idea, 'prose'); });
        break;
      case 'trace':
        add(at, s.heading, 'prose'); add(at, s.intro, 'prose'); add(at, s.code, 'js');
        s.steps.forEach((st, j) => {
          add(`${at} step ${j + 1}`, st.say, 'prose');
          add(`${at} step ${j + 1}`, st.out, 'prose');
          for (const v of Object.values(st.vars ?? {})) add(`${at} step ${j + 1}`, v, 'auto');
        });
        break;
      case 'summary': s.points.forEach((p) => add(at, p, 'prose')); break;
      case 'sequence':
        add(at, s.heading, 'prose'); add(at, s.intro, 'prose');
        s.lanes.forEach((l) => { add(at, l.label, 'prose'); add(at, l.sub, 'prose'); });
        s.steps.forEach((st, j) => { add(`${at} step ${j + 1}`, st.label, 'auto'); add(`${at} step ${j + 1}`, st.note, 'prose'); });
        break;
      case 'pipeline':
        add(at, s.heading, 'prose'); add(at, s.intro, 'prose');
        s.stages.forEach((st, j) => { add(`${at} stage ${j + 1}`, st.name, 'prose'); add(`${at} stage ${j + 1}`, st.detail, 'prose'); add(`${at} stage ${j + 1}`, st.view, 'auto'); });
        break;
      case 'preview':
        add(at, s.heading, 'prose'); add(at, s.intro, 'prose'); add(at, s.html, 'markup'); add(at, s.css, 'markup');
        s.variants?.forEach((v, j) => { add(`${at} variant ${j + 1}`, v.label, 'auto'); add(`${at} variant ${j + 1}`, v.css, 'markup'); add(`${at} variant ${j + 1}`, v.note, 'prose'); });
        break;
      case 'devtools':
        add(at, s.heading, 'prose'); add(at, s.intro, 'prose');
        s.steps.forEach((st, j) => {
          const here = `${at} step ${j + 1}`;
          add(here, st.note, 'prose'); add(here, st.page, 'markup'); add(here, st.side?.title, 'markup');
          st.columns?.forEach((c) => add(here, c, 'markup'));
          const mode = st.panel === 'Sources' ? 'js' : 'markup';
          for (const r of st.rows) for (const t of [r.text].flat()) add(here, t, r.tone === 'input' ? 'auto' : mode);
          for (const r of st.side?.rows ?? []) for (const t of [r.text].flat()) add(here, t, 'markup');
        });
        break;
    }
  });
  lesson.commonMistakes.forEach((m, i) => { add(`mistake ${i + 1}`, m.mistake, 'prose'); add(`mistake ${i + 1}`, m.why, 'prose'); add(`mistake ${i + 1}`, m.fix, 'prose'); });
  lesson.realWorld.forEach((r, i) => add(`real world ${i + 1}`, r, 'prose'));
  lesson.activities.forEach((a) => out.push(...activityPieces(a)));
  return out;
}

/** Checked as code (JavaScript, or Java in the Java lessons). Quiz code is code unless the question names another language. */
function isCode(language: CodeLanguage | undefined): boolean {
  return language === undefined || language === 'js' || language === 'ts' || language === 'jsx' || language === 'java';
}

function activityPieces(a: Activity): Piece[] {
  const out: Piece[] = [];
  const at = a.id;
  const add = (where: string, text: string | undefined, mode: Mode) => { if (text) out.push({ where, text, mode }); };
  add(at, a.title, 'prose');
  add(at, a.brief, 'prose');
  a.hints.forEach((h) => add(`${at} hint`, h, 'prose'));
  switch (a.kind) {
    case 'quiz':
      for (const q of a.questions) {
        const w = `${at}/${q.id}`;
        add(w, q.prompt, 'prose'); add(w, q.code, isCode(q.codeLanguage) ? 'js' : 'prose'); add(w, q.explanation, 'prose');
        if (q.type === 'choice') for (const o of q.options) { add(w, o.text, 'auto'); add(w, o.feedback, 'prose'); }
      }
      break;
    case 'order':
      for (const i of a.items) { add(at, i.label, 'auto'); add(at, i.detail, 'prose'); }
      for (const r of a.orderingRules) add(at, r.reason, 'prose');
      break;
    case 'match':
      for (const t of a.targets) { add(at, t.label, 'auto'); add(at, t.detail, 'prose'); }
      for (const c of a.cards) { add(at, c.label, 'auto'); add(at, c.wrongFeedback, 'prose'); }
      break;
    case 'code':
      add(at, a.starterCode, 'js'); add(at, a.solution, 'js');
      for (const t of a.tests) add(`${at} test`, t.description, 'prose');
      break;
    case 'debug':
      add(at, a.ticket.title, 'prose'); add(at, a.ticket.body, 'prose');
      for (const e of a.evidence) { add(at, e.label, 'prose'); add(at, e.content, 'prose'); }
      add(at, a.buggyCode, 'js'); add(at, a.solution, 'js'); add(at, a.rootCause, 'prose');
      for (const t of a.tests) add(`${at} test`, t.description, 'prose');
      break;
    case 'page':
      // Locked files and pageScript are ready-made: the lab says that nobody has to understand them yet.
      for (const files of [a.starter, a.solution]) {
        if (!a.locked?.includes('html')) add(at, files.html, 'markup');
        if (!a.locked?.includes('css')) add(at, files.css, 'markup');
        add(at, files.js, 'js');
      }
      for (const t of a.tests) add(`${at} test`, t.description, 'prose');
      break;
    case 'java':
      for (const f of [...a.starter, ...a.solution, ...(a.support ?? []).filter((x) => !x.hidden)]) add(`${at} ${f.name}`, f.source, f.name.endsWith('.java') ? 'js' : 'prose');
      for (const t of a.tests) add(`${at} test`, t.description, 'prose');
      add(at, a.rootCause, 'prose');
      break;
    case 'java-setup':
      break;
    case 'project': {
      for (const s of a.steps) add(`${at} step`, s, 'prose');
      // pom.xml is not read word by word: the lessons explain only the parts that matter.
      for (const f of [...(a.starter ?? []), ...a.solution]) if (f.name !== 'pom.xml') add(`${at} ${f.name}`, f.source, f.name.endsWith('.java') ? 'js' : 'markup');
      for (const t of a.tests) add(`${at} test`, t.description, 'prose');
      add(at, a.bug?.description, 'prose');
      break;
    }
    case 'terminal':
      for (const [path, content] of Object.entries(a.filesystem)) { add(at, path, 'prose'); add(at, content, 'prose'); }
      for (const o of a.objectives) add(at, o.text, 'prose');
      break;
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Splitting text into code and prose                                   */
/* ------------------------------------------------------------------ */

const CODE_LIKE = /[;{}[\]]|[^=!<>]=[^=]|=>|\w\(|^\s*(let|const|var|function|return|if|for|while|typeof|console)\b|^(true|false|null|undefined)$/;

/** A JavaScript statement starts this way; an HTML tag or a CSS rule never does. */
const JS_START = /^\s*(if|else|for|while|do|switch|function|return|const|let|var|class|try|catch|new|await|async|import|export)\b/;

/**
 * HTML or CSS rather than JavaScript: a tag (`<input type="email">`), a CSS
 * rule (`p { color: red; }`), a declaration (`color: red;`) or a selector
 * (`input[type="email"]`, `li:nth-child(2)`). These read as words.
 */
export function looksLikeMarkup(s: string): boolean {
  const t = s.trim();
  if (/^<\/?[a-zA-Z!][^{}]*>$/.test(t) || /^<[a-zA-Z][\s\S]*<\/[a-zA-Z][\w-]*>$/.test(t)) return true;
  if (JS_START.test(t) || t.includes('=>')) return false;
  if (/^@?[^{};=]*\{[^{}]*:[^{}]*\}$/.test(t) && !/^\{/.test(t)) return true;
  if (/^-{0,2}[a-z][a-z-]*\s*:\s*[^;{}]+;?$/.test(t) && !/["'`]/.test(t.split(':')[0]!)) return true;
  return /^[\w.#*:>+~\s-]*\[[\w-]+([~|^$*]?=\s*("[^"]*"|'[^']*'|[\w-]+))?\]([\w.#:()[\]="' -]*)$/.test(t)
    || /^[\w.#*-]*:{1,2}[a-z-]+(\([^()]*\))?([\s>+~][\w.#*:() -]*)?$/.test(t);
}

/** Is a short snippet (an option, an `inline` span) JavaScript rather than words? */
export function looksLikeCode(s: string): boolean {
  return !looksLikeMarkup(s) && CODE_LIKE.test(s.trim());
}

/**
 * Splits JavaScript into the code a learner reads as syntax and the text they
 * read as words (comments and string contents). String literals are replaced
 * with "" so their contents cannot trigger code patterns.
 */
export function splitJs(src: string): { code: string; words: string } {
  let code = '';
  let words = '';
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    const n = src[i + 1];
    if (c === '/' && n === '/') {
      const end = src.indexOf('\n', i);
      const stop = end === -1 ? src.length : end;
      words += ` ${src.slice(i + 2, stop)}\n`;
      i = stop;
    } else if (c === '/' && n === '*') {
      const end = src.indexOf('*/', i + 2);
      const stop = end === -1 ? src.length : end + 2;
      words += ` ${src.slice(i + 2, stop - 2)}\n`;
      i = stop;
    } else if (src.startsWith('"""', i)) {
      // A Java text block.
      const end = src.indexOf('"""', i + 3);
      const stop = end === -1 ? src.length : end;
      words += ` ${src.slice(i + 3, stop)}\n`;
      code += '""';
      i = stop + 3;
    } else if (c === '"' || c === "'" || c === '`') {
      let j = i + 1;
      let text = '';
      while (j < src.length && src[j] !== c) {
        if (src[j] === '\\') { text += src[j + 1] ?? ''; j += 2; continue; }
        if (c === '`' && src[j] === '$' && src[j + 1] === '{') {
          // Template substitution: its contents are code.
          let depth = 1;
          let k = j + 2;
          while (k < src.length && depth > 0) { if (src[k] === '{') depth++; else if (src[k] === '}') depth--; k++; }
          code += ` ${src.slice(j + 2, k - 1)} `;
          j = k;
          continue;
        }
        text += src[j];
        j++;
      }
      words += ` ${text}\n`;
      code += '""';
      i = j + 1;
    } else {
      code += c;
      i++;
    }
  }
  return { code, words };
}

/** Splits prose into plain words and `inline code` spans; [[term]] marks are unwrapped. */
function splitProse(text: string): { code: string[]; words: string } {
  const parts = text.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, term: string, shown?: string) => shown ?? term).split('`');
  const code: string[] = [];
  let words = '';
  parts.forEach((p, i) => {
    if (i % 2 === 1 && looksLikeCode(p)) code.push(p);
    else words += ` ${p}`;
  });
  return { code, words };
}

/* ------------------------------------------------------------------ */
/* Check 1: forward references                                         */
/* ------------------------------------------------------------------ */

function taughtIn(c: Concept): TopicId[] {
  return Array.isArray(c.taughtIn) ? c.taughtIn : [c.taughtIn];
}

/** The topic itself and every topic it transitively depends on. */
export function knownTopics(topic: Topic, byId: TopicLookup): Set<TopicId> {
  const seen = new Set<TopicId>();
  const stack = [topic.id];
  while (stack.length) {
    const id = stack.pop()!;
    if (seen.has(id)) continue;
    seen.add(id);
    stack.push(...(byId.get(id)?.prerequisites ?? []));
  }
  return seen;
}

/** Concepts a learner of this topic is allowed to meet. */
export function allowedConcepts(topic: Topic, byId: TopicLookup): Set<string> {
  const known = knownTopics(topic, byId);
  const allowed = new Set<string>();
  for (const c of concepts) if (taughtIn(c).some((t) => known.has(t))) allowed.add(c.id);
  for (const t of topic.lesson?.newTerms ?? []) if (t.concept) allowed.add(t.concept);
  return allowed;
}

/** Text of one kind, taken from a lesson piece: code is checked with the code patterns, words with the prose patterns. */
interface Source { where: string; text: string; kind: 'code' | 'prose' }

/** Topics of these modules show Java: code is checked with each concept's `java` patterns instead of its JavaScript ones. */
const JAVA_MODULES = new Set(['java', 'spring']);
/** Their words are ordinary English in a Java lesson: "a record", "a promise", "a container for values". */
const NOT_IN_JAVA = new Set(['dns-records', 'promises', 'docker']);

function patternsFor(c: Concept, kind: Source['kind'], java: boolean): RegExp[] {
  if (kind === 'code') return (java ? c.java : c.code) ?? [];
  if (!java) return c.prose ?? [];
  return [...(NOT_IN_JAVA.has(c.id) ? [] : c.prose ?? []), ...(c.javaWords ?? [])];
}

/** Splits a piece into its code and its words. */
function sourcesOf({ where, text, mode }: Piece, java: boolean): Source[] {
  const out: Source[] = [];
  const add = (src: string, kind: Source['kind']) => out.push({ where, text: src, kind });
  const addJs = (src: string) => {
    const { code, words } = splitJs(src);
    add(code, 'code');
    add(words, 'prose');
  };
  if (mode === 'js' || (mode === 'auto' && looksLikeCode(text))) {
    addJs(text);
  } else if (mode === 'markup') {
    // Words in HTML and CSS are checked as words; a <script> in HTML is checked as JavaScript.
    const scripts = [...text.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1] ?? '');
    add(text.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, ' '), 'prose');
    for (const s of scripts) addJs(s);
  } else {
    const { code, words } = splitProse(text);
    add(words, 'prose');
    for (const c of code) addJs(c);
    // In Java lessons every `span` is read as code too: `record` alone is already a new idea.
    if (java) for (const m of text.matchAll(/`([^`]+)`/g)) if (!code.includes(m[1]!)) add(splitJs(m[1]!).code, 'code');
  }
  return out;
}

/** Stands between the texts when a whole lesson is searched at once. No lesson contains it. */
const SEPARATOR = '\0';
/** Patterns with ^, $, or "not before/after" can behave differently in a joined text, so they are always tried piece by piece. */
const NEEDS_PIECES = /\(\?<?!|(^|[^[\\])\^|\$/;

export function checkForwardReferences(topics: Topic[], diagrams: DiagramText = {}): string[] {
  const byId = new Map(topics.map((t) => [t.id, t]));
  const problems: string[] = [];
  for (const topic of topics) {
    if (!topic.lesson) continue;
    const java = JAVA_MODULES.has(topic.moduleId);
    const allowed = allowedConcepts(topic, byId);
    const sources = lessonPieces(topic.lesson, diagrams).flatMap((p) => sourcesOf(p, java));
    // Most patterns match nowhere in a lesson. One search through the whole text finds that out, instead of one per piece.
    const joined = { code: '', prose: '' };
    for (const s of sources) joined[s.kind] += s.text + SEPARATOR;
    const blocked = { code: [] as { concept: Concept; patterns: RegExp[] }[], prose: [] as { concept: Concept; patterns: RegExp[] }[] };
    for (const concept of concepts) {
      if (allowed.has(concept.id)) continue;
      for (const kind of ['code', 'prose'] as const) {
        const patterns = patternsFor(concept, kind, java).filter((re) => NEEDS_PIECES.test(re.source) || re.test(joined[kind]));
        if (patterns.length) blocked[kind].push({ concept, patterns });
      }
    }
    const reported = new Set<string>();
    for (const { where, text, kind } of sources) {
      for (const { concept, patterns } of blocked[kind]) {
        const key = `${where}|${concept.id}`;
        if (reported.has(key)) continue;
        const match = patterns.map((re) => re.exec(text)?.[0]).find((m) => m !== undefined);
        if (match === undefined) continue;
        reported.add(key);
        problems.push(`${topic.id} › ${where}: uses "${concept.label}" (matched "${match.trim() || match}"), which is taught later in ${taughtIn(concept).join(' / ')}`);
      }
    }
  }
  return problems;
}

/* ------------------------------------------------------------------ */
/* Check 2: [[term]] links resolve                                     */
/* ------------------------------------------------------------------ */

export interface GlossaryEntry { term: string; plain: string }

/**
 * Definitions available to a lesson: its own new words, plus a reminder for
 * every already-taught concept that has a plain definition.
 */
export function glossaryFor(topic: Topic, byId: TopicLookup): Map<string, GlossaryEntry> {
  const g = new Map<string, GlossaryEntry>();
  const allowed = allowedConcepts(topic, byId);
  for (const c of concepts) {
    if (c.plain && allowed.has(c.id)) {
      g.set(c.id.toLowerCase(), { term: c.label, plain: c.plain });
      g.set(c.label.toLowerCase(), { term: c.label, plain: c.plain });
    }
  }
  for (const t of topic.lesson?.newTerms ?? []) g.set(t.term.toLowerCase(), { term: t.term, plain: t.plain });
  return g;
}

export const TERM_LINK = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g;

export function checkTermLinks(topics: Topic[], diagrams: DiagramText = {}): string[] {
  const byId = new Map(topics.map((t) => [t.id, t]));
  const problems: string[] = [];
  for (const topic of topics) {
    if (!topic.lesson) continue;
    const glossary = glossaryFor(topic, byId);
    for (const piece of lessonPieces(topic.lesson, diagrams)) {
      for (const m of piece.text.matchAll(TERM_LINK)) {
        const term = m[1] ?? '';
        if (!glossary.has(term.trim().toLowerCase())) problems.push(`${topic.id} › ${piece.where}: [[${term}]] has no definition (add it to newTerms)`);
      }
    }
    for (const t of topic.lesson.newTerms ?? []) {
      if (t.concept && !concepts.some((c) => c.id === t.concept)) problems.push(`${topic.id}: new word "${t.term}" names unknown concept ${t.concept}`);
    }
  }
  return problems;
}

/* ------------------------------------------------------------------ */
/* Check 3: readability                                                */
/* ------------------------------------------------------------------ */

/** Splits explanatory text into sentences; inline code counts as one word. */
export function sentences(text: string): string[] {
  const flat = text
    .replace(/`[^`]*`/g, 'CODE')
    .replace(TERM_LINK, (_, term: string, shown?: string) => shown ?? term)
    .replace(/\*\*|\*/g, '');
  return flat
    .split(/(?<=[.!?:])\s+|\n+/)
    .map((s) => s.replace(/^\s*([-•]|\d+\.)\s+/, '').trim())
    .filter((s) => /[A-Za-z]/.test(s));
}

export function wordCount(sentence: string): number {
  return sentence.split(/\s+/).filter((w) => /[A-Za-z0-9]/.test(w)).length;
}

export function checkReadability(topics: Topic[], diagrams: DiagramText = {}): string[] {
  const problems: string[] = [];
  for (const topic of topics) {
    if (!topic.lesson) continue;
    for (const piece of lessonPieces(topic.lesson, diagrams)) {
      if (piece.mode !== 'prose') continue;
      for (const s of sentences(piece.text)) {
        const n = wordCount(s);
        if (n > MAX_SENTENCE_WORDS) problems.push(`${topic.id} › ${piece.where}: ${n}-word sentence: "${s.slice(0, 80)}…"`);
      }
    }
  }
  return problems;
}
