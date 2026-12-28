import { useEffect, useMemo, useRef, useState } from 'react';
import { ASSISTANTS, assistantLink, buildPrompt, lessonParts, MAX_QUESTION, type AssistantId } from '../../app/assistants';
import { copyText, openExternal } from '../../app/external';
import { store, useAppState } from '../../app/store';
import type { Topic } from '../../content/types';

/**
 * "Ask my AI" button and dialog. Rendered by the lesson screen only, so it is
 * never available on an exercise or assessment screen.
 */
export function AskAi({ topic }: { topic: Topic }) {
  const choice = useAppState((s) => s.settings.aiAssistant);
  const [open, setOpen] = useState(false);
  if (choice === 'off') return null;
  return (
    <>
      <button className="ask-ai-button" onClick={() => setOpen(true)} aria-label="Ask my AI">
        <span className="ask-ai-icon" aria-hidden="true">💬</span>
        <span><strong>Ask my AI</strong><small>Stuck? Get help with this lesson</small></span>
      </button>
      {open && <AskDialog topic={topic} onClose={() => setOpen(false)} />}
    </>
  );
}

function AskDialog({ topic, onClose }: { topic: Topic; onClose(): void }) {
  const choice = useAppState((s) => s.settings.aiAssistant);
  const assistant = ASSISTANTS.find((a) => a.id === choice);
  const parts = useMemo(() => lessonParts(topic), [topic]);
  const [part, setPart] = useState<number | null>(null);
  const [question, setQuestion] = useState('');
  const [result, setResult] = useState<{ tone: 'tip' | 'warning'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current!;
    const opener = document.activeElement as HTMLElement | null;
    dialog.showModal();
    return () => {
      dialog.close();
      opener?.focus();
    };
  }, []);

  const input = { topic, question, part };
  const ready = Boolean(assistant && question.trim() && !busy);

  const ask = async () => {
    if (!assistant || !ready) return;
    setBusy(true);
    setResult(null);
    const { url, filledIn } = assistantLink(assistant, input);
    const copied = await copyText(buildPrompt(input), ref.current!);
    const paste = copied ? 'Your question is copied: paste it there with Ctrl+V (Cmd+V on a Mac).' : 'Copying did not work. Open "See what will be shared" below and copy the text yourself.';
    try {
      if (url) await openExternal(url);
      if (!url) setResult({ tone: copied ? 'tip' : 'warning', text: copied ? 'Copied. Paste it into your assistant with Ctrl+V (Cmd+V on a Mac).' : paste });
      else if (filledIn) setResult({ tone: 'tip', text: `Opening ${assistant.label} with your question filled in.${copied ? ' If it is empty, paste it: your question is also copied.' : ''}` });
      else setResult({ tone: copied ? 'tip' : 'warning', text: `Opening ${assistant.label}. ${paste}` });
    } catch {
      setResult({ tone: 'warning', text: `${assistant.label} could not be opened. ${assistant.id === 'claude-app' ? 'Is the Claude desktop app installed? You can choose another assistant above. ' : ''}${copied ? 'Your question is copied, so you can paste it into any assistant.' : paste}` });
    } finally {
      setBusy(false);
    }
  };

  return (
    <dialog ref={ref} className="ask-ai" aria-labelledby="ask-ai-title" onCancel={(e) => { e.preventDefault(); onClose(); }}>
      <form onSubmit={(e) => { e.preventDefault(); void ask(); }}>
        <h2 id="ask-ai-title">Ask my AI about “{topic.title}”</h2>
        <label className="field">
          <span>My assistant</span>
          <select value={assistant?.id ?? ''} onChange={(e) => { setResult(null); store.updateSettings({ aiAssistant: e.target.value as AssistantId }); }}>
            {!assistant && <option value="" disabled>Choose the one you use…</option>}
            {ASSISTANTS.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
          </select>
          {assistant && <span className="muted small">{assistant.detail}</span>}
        </label>
        <label className="field">
          <span>Which part is it about?</span>
          <select value={part ?? ''} onChange={(e) => setPart(e.target.value === '' ? null : Number(e.target.value))}>
            <option value="">The whole lesson</option>
            {parts.map((p, i) => <option key={i} value={i}>{p.label}</option>)}
          </select>
        </label>
        <label className="field">
          <span>Your question</span>
          <textarea autoFocus rows={4} maxLength={MAX_QUESTION} value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="For example: I don't understand why this line runs first." />
        </label>
        <details>
          <summary>See what will be shared</summary>
          <pre className="ask-ai-prompt" tabIndex={0}>{buildPrompt(input)}</pre>
          <p className="muted small">A shorter version is used when the assistant limits the length.</p>
        </details>
        <p className="muted small">This goes to the company behind your assistant, so leave out personal details. AI answers can be wrong: if one disagrees with the lesson, trust the lesson.</p>
        {result && <p className={`callout tone-${result.tone}`} role="status">{result.text}</p>}
        <div className="button-row">
          <button type="submit" className="btn primary" disabled={!ready}>{assistant?.home ? `Ask ${assistant.label}` : 'Copy question'}</button>
          <button type="button" className="btn" onClick={onClose}>Close</button>
        </div>
      </form>
    </dialog>
  );
}
