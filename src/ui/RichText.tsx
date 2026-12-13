import { createContext, Fragment, useContext, useId, useRef, type ReactNode } from 'react';

export interface GlossaryEntry { term: string; plain: string }
export type Glossary = Map<string, GlossaryEntry>;

/** Definitions for [[term]] links, provided by the lesson or activity screen. */
export const GlossaryContext = createContext<Glossary>(new Map());

/**
 * Renders a tiny, safe subset of Markdown: paragraphs, "- " bullet lists,
 * **bold**, *italic*, `code` and [[term]] / [[term|shown text]] glossary
 * links. Content is never injected as HTML, so lesson text cannot execute.
 */
export function RichText({ text, className }: { text: string; className?: string }) {
  return (
    <div className={className}>
      {text.split(/\n{2,}/).map((para, i) => {
        const lines = para.split('\n');
        if (lines.every((l) => /^\s*- /.test(l))) {
          return <ul key={i}>{lines.map((l, j) => <li key={j}>{inline(l.replace(/^\s*- /, ''))}</li>)}</ul>;
        }
        return <p key={i}>{inline(para)}</p>;
      })}
    </div>
  );
}

export function inline(text: string): ReactNode[] {
  const parts = text.split(/(\[\[[^\]]+\]\]|\*\*[^*]+\*\*|`[^`]+`|\*[^*\s][^*]*\*)/g);
  return parts.map((p, i) => {
    if (p.startsWith('[[') && p.endsWith(']]')) {
      const [term = '', shown] = p.slice(2, -2).split('|');
      return <Term key={i} term={term.trim()}>{(shown ?? term).trim()}</Term>;
    }
    if (p.startsWith('**') && p.endsWith('**') && p.length > 4) return <strong key={i}>{p.slice(2, -2)}</strong>;
    if (p.startsWith('`') && p.endsWith('`') && p.length > 2) return <code key={i}>{p.slice(1, -1)}</code>;
    if (p.startsWith('*') && p.endsWith('*') && p.length > 2) return <em key={i}>{p.slice(1, -1)}</em>;
    return <Fragment key={i}>{p}</Fragment>;
  });
}

/** A word with a plain-language definition that appears on hover or keyboard focus. */
export function Term({ term, children }: { term: string; children: ReactNode }) {
  const entry = useContext(GlossaryContext).get(term.toLowerCase());
  const id = useId();
  const tipRef = useRef<HTMLSpanElement>(null);
  if (!entry) return <>{children}</>;
  // Keep the definition on screen: shift it sideways near the window edges,
  // and show it below the word when there is no room above.
  const place = () => {
    const tip = tipRef.current;
    if (!tip) return;
    tip.style.setProperty('--shift', '0px');
    tip.classList.remove('below');
    const r = tip.getBoundingClientRect();
    const pad = 8;
    const shift = r.left < pad ? pad - r.left : r.right > innerWidth - pad ? innerWidth - pad - r.right : 0;
    tip.style.setProperty('--shift', `${Math.round(shift)}px`);
    if (r.top < 64) tip.classList.add('below');
  };
  return (
    <span className="term" onMouseEnter={place} onFocus={place}>
      <span className="term-word" tabIndex={0} aria-describedby={id}>{children}</span>
      <span className="term-tip" role="tooltip" id={id} ref={tipRef}>
        <strong>{entry.term}</strong> {entry.plain}
      </span>
    </span>
  );
}
