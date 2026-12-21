import { useEffect, useRef, useState } from 'react';
import type { LessonSection } from '../../content/types';
import { PreviewFrame } from '../../engine/sandbox/preview';
import { CodeBlock } from '../../ui/CodeBlock';
import { inline } from '../../ui/RichText';

type Preview = Extract<LessonSection, { kind: 'preview' }>;

/**
 * A live example in a lesson: a tiny page drawn by the real browser engine in
 * an isolated preview frame. Variant buttons add CSS so the learner can flip
 * between two ways of styling it and see the difference.
 */
export function PreviewSection({ section: s }: { section: Preview }) {
  const host = useRef<HTMLDivElement>(null);
  const frame = useRef<PreviewFrame | null>(null);
  const [choice, setChoice] = useState(0);
  const [height, setHeight] = useState(s.height ?? 160);
  const variant = s.variants?.[choice];
  const css = `${s.css ?? ''}\n${variant?.css ?? ''}`;

  useEffect(() => {
    const f = new PreviewFrame(`Live example: ${s.heading}`);
    f.iframe.tabIndex = -1;
    host.current?.appendChild(f.iframe);
    frame.current = f;
    return () => {
      f.dispose();
      frame.current = null;
    };
  }, [s.heading]);

  useEffect(() => {
    let live = true;
    void frame.current?.renderHtml(s.html, css).then((r) => {
      if (live && !s.height && typeof r.height === 'number') setHeight(Math.min(Math.max(r.height, 60), 480));
    });
    return () => { live = false; };
  }, [s.html, s.height, css]);

  return (
    <figure className="concept-block live-preview">
      <h3>{s.heading}</h3>
      {s.intro && <p>{inline(s.intro)}</p>}
      {s.variants && s.variants.length > 0 && (
        <div className="variant-buttons" role="radiogroup" aria-label="Choose a version">
          {s.variants.map((v, i) => (
            <button key={v.label} role="radio" aria-checked={choice === i} className={`btn small${choice === i ? ' primary' : ''}`} onClick={() => setChoice(i)}>
              {v.label}
            </button>
          ))}
        </div>
      )}
      <div className="page-preview lesson-preview" ref={host} style={{ height }} />
      {variant && <p className="variant-note" aria-live="polite">{inline(variant.note)}</p>}
      <details className="preview-code">
        <summary>Show the code</summary>
        <CodeBlock code={s.html.trim()} language="html" />
        {(s.css || variant) && <CodeBlock code={`${(s.css ?? '').trim()}${variant ? `\n\n/* ${variant.label} */\n${variant.css.trim()}` : ''}`.trim()} language="css" />}
      </details>
    </figure>
  );
}
