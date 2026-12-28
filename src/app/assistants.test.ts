import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { topics } from '../content/registry';
import { ASSISTANTS, assistantLink, buildPrompt, lessonParts, MAX_URL } from './assistants';
import { parseSettings } from './settings';

const topic = topics.find((t) => t.id === 'fund.variables')!;
const byId = (id: string) => ASSISTANTS.find((a) => a.id === id)!;

/** Same matching as the opener plugin: "*" is any text. */
const allowed = (
  JSON.parse(readFileSync('src-tauri/capabilities/default.json', 'utf8')) as { permissions: (string | { identifier: string; allow: { url: string }[] })[] }
).permissions.flatMap((p) => (typeof p === 'object' && p.identifier === 'opener:allow-open-url' ? p.allow.map((a) => a.url) : []));
const patterns = allowed.map((g) => new RegExp(`^${g.split('*').map((x) => x.replace(/[.?/+^$()|[\]\\{}]/g, '\\$&')).join('.*')}$`));
const isAllowed = (url: string) => patterns.some((p) => p.test(url));

describe('Ask my AI', () => {
  it('puts the question, topic and chosen part in the prompt', () => {
    const part = lessonParts(topic).findIndex((p) => p.text.length > 50);
    const p = buildPrompt({ topic, question: '  Why does this happen? ', part });
    expect(p).toContain('My question: Why does this happen?');
    expect(p).toContain(topic.title);
    expect(p).toContain(lessonParts(topic)[part]!.label);
    expect(p).toContain('hint instead of the solution');
  });

  it('every lesson and part gives a short, allowed address for every assistant', () => {
    // Problems are collected: one expect() per address is slow over ~15,000 addresses.
    const problems: string[] = [];
    for (const t of topics) {
      for (const part of [null, ...lessonParts(t).keys()]) {
        for (const a of ASSISTANTS) {
          const { url, filledIn } = assistantLink(a, { topic: t, question: 'Why does this happen?', part });
          const ok = filledIn === Boolean(a.prefill) && (a.id === 'copy' ? !url : Boolean(url) && url!.length <= MAX_URL && isAllowed(url!));
          if (!ok) problems.push(`${t.id} part ${part} ${a.id}: ${url}`);
        }
      }
    }
    expect(problems).toEqual([]);
    expect(isAllowed('https://example.com/')).toBe(false);
  });

  it('removes glossary marks from prose', () => {
    for (const t of topics) {
      for (const s of t.lesson?.sections ?? []) {
        if (s.kind !== 'text') continue;
        const i = t.lesson!.sections.indexOf(s);
        expect(lessonParts(t)[i]!.text).not.toMatch(/\[\[[^\]]+\]\]/);
      }
    }
  });

  it('falls back to pasting when the question is too long to fill in', () => {
    const long = assistantLink(byId('chatgpt'), { topic, question: 'क्यों '.repeat(150), part: null });
    expect(long).toEqual({ url: 'https://chatgpt.com/', filledIn: false });
  });

  it('survives a question with a broken emoji', () => {
    expect(() => assistantLink(byId('claude-app'), { topic, question: 'why \uD83D', part: null })).not.toThrow();
  });

  it('settings accept known assistants only', () => {
    expect(parseSettings({}).aiAssistant).toBe('unset');
    expect(parseSettings({ aiAssistant: 'off' }).aiAssistant).toBe('off');
    expect(parseSettings({ aiAssistant: 'gemini' }).aiAssistant).toBe('gemini');
    expect(parseSettings({ aiAssistant: 'https://evil.example' }).aiAssistant).toBe('unset');
  });
});
