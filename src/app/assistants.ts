import type { LessonSection, Topic } from '../content/types';

/**
 * "Ask my AI": hands a lesson question to the assistant the learner already uses.
 *
 * The app never talks to an AI service itself. It builds a question, copies it,
 * and opens the assistant's own app or website. Every address used here must also
 * be allowed in src-tauri/capabilities/default.json.
 */

export type AssistantId = 'claude-app' | 'claude-web' | 'chatgpt' | 'copilot' | 'gemini' | 'copy';

export interface Assistant {
  id: AssistantId;
  label: string;
  /** Short note shown next to the label. */
  detail: string;
  /** Page to open when the learner pastes the question. Missing: copy only. */
  home?: string;
  /** Start of an address that fills in the question, for assistants that support it. */
  prefill?: string;
}

export const ASSISTANTS: readonly Assistant[] = [
  { id: 'claude-app', label: 'Claude app', detail: 'Fills in your question. Needs the Claude desktop app.', home: 'claude://claude.ai/new', prefill: 'claude://claude.ai/new?q=' },
  { id: 'claude-web', label: 'Claude website', detail: 'Opens in your browser. You paste the question.', home: 'https://claude.ai/new' },
  { id: 'chatgpt', label: 'ChatGPT', detail: 'Opens in your browser and may send the question straight away.', home: 'https://chatgpt.com/', prefill: 'https://chatgpt.com/?q=' },
  { id: 'copilot', label: 'Microsoft Copilot', detail: 'Opens in your browser. You paste the question.', home: 'https://copilot.microsoft.com/' },
  { id: 'gemini', label: 'Google Gemini', detail: 'Opens in your browser. You paste the question.', home: 'https://gemini.google.com/app' },
  { id: 'copy', label: 'Another assistant', detail: 'Only copies the question. You paste it anywhere.' },
];

export const MAX_QUESTION = 1000;
/** Windows and some sites cut off or refuse addresses much longer than this. */
export const MAX_URL = 2000;
const MAX_EXCERPT = 6000;
/** Half of a split emoji, which encodeURIComponent refuses. */
const LONE_SURROGATE = /\p{Surrogate}/gu;

/** Lesson text without the app's own [[term]] / [[term|shown]] link marks. */
const plain = (s: string) => s.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, term: string, shown?: string) => (shown ?? term).trim());

/** Only the teaching sections of a lesson: exercises and their answers are never included. */
export function sectionText(s: LessonSection): string {
  const lines = (...parts: (string | undefined)[]) => plain(parts.filter(Boolean).join('\n'));
  switch (s.kind) {
    case 'text':
      return lines(s.body);
    case 'code':
      return [s.code, s.caption && plain(s.caption)].filter(Boolean).join('\n');
    case 'callout':
      return lines(`${s.title}: ${s.body}`);
    case 'diagram':
      return lines(s.caption);
    case 'steps':
      return lines(...s.steps.map((x, i) => `${i + 1}. ${x.title}: ${x.detail}`));
    case 'analogy':
      return lines(s.intro, ...s.pairs.map((p) => `- ${p.everyday} = ${p.idea}`), s.limits);
    case 'trace':
      // The code stays exactly as written: [[1, 2]] is an array there, not a link.
      return [s.intro && plain(s.intro), s.code, ...s.steps.map((x, i) => plain(`${i + 1}. Line ${x.line}: ${x.say}`))].filter(Boolean).join('\n');
    case 'summary':
      return lines(...s.points.map((p) => `- ${p}`));
    case 'sequence':
      return lines(s.intro, ...s.steps.map((x, i) => `${i + 1}. ${x.label}: ${x.note}`));
    case 'pipeline':
      return lines(s.intro, ...s.stages.map((x, i) => `${i + 1}. ${x.name}: ${x.detail}`));
    case 'preview':
      return [s.intro && plain(s.intro), s.html, s.css].filter(Boolean).join('\n');
    case 'devtools':
      return lines(s.intro, ...s.steps.map((x, i) => `${i + 1}. ${x.panel}: ${x.note}`));
  }
}

const KIND_LABEL: Record<LessonSection['kind'], string> = {
  text: 'Explanation', code: 'Code example', callout: 'Note', diagram: 'Diagram', steps: 'Steps', analogy: 'Everyday comparison',
  trace: 'Walk-through', summary: 'Summary', sequence: 'Message diagram', pipeline: 'Stages', preview: 'Live example', devtools: 'DevTools walk-through',
};

/** Parts of the lesson the learner can point at. */
export function lessonParts(topic: Topic): { label: string; text: string }[] {
  return (topic.lesson?.sections ?? []).map((s) => {
    const heading = 'heading' in s ? s.heading : 'title' in s ? s.title : undefined;
    return { label: plain(heading ?? KIND_LABEL[s.kind]), text: sectionText(s) };
  });
}

function shorten(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const stop = Math.max(cut.lastIndexOf('\n'), cut.lastIndexOf('. ') + 1);
  // Never end on half of a split emoji.
  return `${cut.slice(0, stop > max / 2 ? stop : max).replace(/[\uD800-\uDBFF]$/, '').trimEnd()} […]`;
}

export interface AskInput {
  topic: Topic;
  question: string;
  /** Index into lessonParts, or null for the lesson as a whole. */
  part: number | null;
}

export function buildPrompt({ topic, question, part }: AskInput, maxExcerpt = MAX_EXCERPT): string {
  const parts = lessonParts(topic);
  const chosen = part === null ? undefined : parts[part];
  const summary = topic.lesson?.sections.find((s) => s.kind === 'summary');
  const excerpt = chosen?.text ?? (summary ? sectionText(summary) : '');
  return [
    `I am a complete beginner learning software engineering. My lesson is "${topic.title}": ${plain(topic.summary)}`,
    chosen && `I am asking about the part called "${chosen.label}".`,
    excerpt && maxExcerpt > 0 && `From the lesson:\n"""\n${shorten(excerpt, maxExcerpt)}\n"""`,
    `My question: ${question.trim().slice(0, MAX_QUESTION)}`,
    'Please answer in plain words and short sentences, with an everyday example. Explain any new term before you use it. If I seem to be asking for the answer to an exercise, give me a hint instead of the solution.',
  ].filter(Boolean).join('\n\n');
}

/** What to open: an address with the question filled in when it fits, else the assistant's start page. */
export function assistantLink(assistant: Assistant, input: AskInput): { url?: string; filledIn: boolean } {
  if (assistant.prefill) {
    // Prefer more lesson text, then less, then none.
    for (const size of [MAX_EXCERPT, 900, 500, 250, 0]) {
      const url = assistant.prefill + encodeURIComponent(buildPrompt(input, size).replace(LONE_SURROGATE, ''));
      if (url.length <= MAX_URL) return { url, filledIn: true };
    }
  }
  return { url: assistant.home, filledIn: false };
}
