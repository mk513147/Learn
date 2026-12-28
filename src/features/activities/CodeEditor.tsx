import { useEffect, useRef } from 'react';
import { EditorView, basicSetup } from 'codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { html } from '@codemirror/lang-html';
import { css } from '@codemirror/lang-css';
import { java } from '@codemirror/lang-java';
import { Compartment, EditorState } from '@codemirror/state';
import { keymap } from '@codemirror/view';
import { indentWithTab } from '@codemirror/commands';
import { HighlightStyle, indentUnit, syntaxHighlighting } from '@codemirror/language';
import { tags as t } from '@lezer/highlight';

/**
 * Token colours come from the same `tok-*` classes as the static CodeBlock
 * highlighter, so the editor follows the dark/light theme and matches lessons.
 */
const highlight = HighlightStyle.define([
  { tag: [t.keyword, t.controlKeyword, t.definitionKeyword, t.moduleKeyword, t.operatorKeyword, t.bool, t.null, t.self], class: 'tok-kw' },
  { tag: [t.string, t.special(t.string), t.regexp], class: 'tok-str' },
  { tag: [t.number], class: 'tok-num' },
  { tag: [t.comment, t.lineComment, t.blockComment], class: 'tok-com' },
  { tag: [t.function(t.variableName), t.function(t.definition(t.variableName)), t.function(t.propertyName)], class: 'tok-fn' },
  { tag: [t.propertyName, t.definition(t.propertyName), t.attributeName], class: 'tok-prop' },
  { tag: [t.tagName, t.className, t.labelName], class: 'tok-kw' },
  { tag: [t.attributeValue, t.unit, t.color], class: 'tok-str' },
]);

interface Props {
  value: string;
  onChange(value: string): void;
  onRun?(): void;
  fontSize: number;
  ariaLabel: string;
  /** Changing this key replaces the document (e.g. on reset). */
  resetKey?: number;
  language?: 'js' | 'html' | 'css' | 'java' | 'text';
  readOnly?: boolean;
  /** Opens the document at this text instead of at the top. */
  openAt?: string;
}

const LANGUAGES = { js: () => javascript(), html: () => html({ autoCloseTags: true }), css: () => css(), java: () => [java(), indentUnit.of('    ')], text: () => [] };

const theme = EditorView.theme({
  '&': { height: '100%', backgroundColor: 'var(--editor-bg)', color: 'var(--text)' },
  '.cm-scroller': { fontFamily: 'var(--font-mono)', lineHeight: '1.6' },
  '.cm-content': { caretColor: 'var(--accent)' },
  '.cm-gutters': { backgroundColor: 'var(--editor-gutter)', color: 'var(--text-dim)', border: 'none' },
  '.cm-activeLine': { backgroundColor: 'var(--editor-active-line)' },
  '.cm-activeLineGutter': { backgroundColor: 'var(--editor-active-line)' },
  '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection': { backgroundColor: 'var(--editor-selection) !important' },
  '&.cm-focused': { outline: 'none' },
  '.cm-cursor': { borderLeftColor: 'var(--accent)' },
});

/** CodeMirror 6 editor. Loaded lazily so it never affects app startup. */
export default function CodeEditor({ value, onChange, onRun, fontSize, ariaLabel, resetKey = 0, language = 'js', readOnly = false, openAt }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const fontCompartment = useRef(new Compartment());
  const onChangeRef = useRef(onChange);
  const onRunRef = useRef(onRun);
  onChangeRef.current = onChange;
  onRunRef.current = onRun;

  useEffect(() => {
    const v = new EditorView({
      parent: host.current!,
      state: EditorState.create({
        doc: value,
        extensions: [
          keymap.of([
            { key: 'Mod-Enter', run: () => (onRunRef.current?.(), true) },
            { key: 'Mod-s', run: () => true, preventDefault: true },
            // Esc then Tab leaves the editor, so keyboard users are never trapped.
            indentWithTab,
          ]),
          basicSetup,
          LANGUAGES[language](),
          EditorState.readOnly.of(readOnly),
          syntaxHighlighting(highlight),
          theme,
          fontCompartment.current.of(EditorView.theme({ '&': { fontSize: `${fontSize}px` } })),
          EditorView.contentAttributes.of({ 'aria-label': ariaLabel }),
          EditorView.updateListener.of((u) => {
            if (u.docChanged) onChangeRef.current(u.state.doc.toString());
          }),
        ],
      }),
    });
    view.current = v;
    const at = openAt ? value.indexOf(openAt) : -1;
    if (at > 0) v.dispatch({ selection: { anchor: at }, effects: EditorView.scrollIntoView(at, { y: 'start', yMargin: 8 }) });
    return () => {
      v.destroy();
      view.current = null;
    };
    // The editor is created once per resetKey; value changes flow out via onChange.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey, language, readOnly]);

  useEffect(() => {
    view.current?.dispatch({ effects: fontCompartment.current.reconfigure(EditorView.theme({ '&': { fontSize: `${fontSize}px` } })) });
  }, [fontSize]);

  return <div className="code-editor" ref={host} />;
}
