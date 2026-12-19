import { useRef, useState } from 'react';
import type { Question, QuizActivity } from '../../content/types';
import { describeAnswer, gradeQuiz, type QuizAnswer, type QuizResult } from '../../engine/grading/grading';
import { CodeBlock } from '../../ui/CodeBlock';
import { inline } from '../../ui/RichText';
import type { ActivityProps } from './ActivityScreen';

export function QuizActivityView({ activity, report }: ActivityProps<QuizActivity>) {
  const [answers, setAnswers] = useState<Record<string, QuizAnswer>>({});
  const [result, setResult] = useState<QuizResult | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const [round, setRound] = useState(0);
  const submitting = useRef(false);
  const topRef = useRef<HTMLDivElement>(null);

  const submit = () => {
    if (submitting.current || result) return; // guards double-clicks / duplicate submissions
    const graded = gradeQuiz(activity, answers);
    if (graded.unanswered.length > 0) {
      setWarning(`Answer every question before checking — ${graded.unanswered.length} unanswered.`);
      document.getElementById(`q-${graded.unanswered[0]}`)?.scrollIntoView({ block: 'center' });
      return;
    }
    submitting.current = true;
    setWarning(null);
    setResult(graded);
    report({
      score: graded.score,
      passed: graded.passed,
      wrongAnswers: graded.results
        .filter((r) => !r.correct)
        .map((r) => ({ questionId: r.questionId, answer: describeAnswer(activity.questions.find((q) => q.id === r.questionId)!, answers[r.questionId]) })),
    });
    submitting.current = false;
    topRef.current?.scrollIntoView({ block: 'start' });
  };

  const retry = () => {
    setAnswers({});
    setResult(null);
    setRound((r) => r + 1);
    topRef.current?.scrollIntoView({ block: 'start' });
  };

  const correctCount = result?.results.filter((r) => r.correct).length ?? 0;

  return (
    <div className="quiz" ref={topRef}>
      {result && (
        <div className={`result-summary ${result.passed ? 'pass' : 'fail'}`} role="status">
          <strong>{result.passed ? 'Passed' : 'Not yet'} — {correctCount}/{activity.questions.length} correct ({Math.round(result.score * 100)}%)</strong>
          <span>{result.passed ? 'Read the explanations anyway: they show the reasoning an engineer would use.' : `You need ${Math.round(activity.passThreshold * 100)}% to pass. Read each explanation, then try again.`}</span>
          <button className="btn small primary" onClick={retry}>{result.passed ? 'Practise again' : 'Try again'}</button>
        </div>
      )}
      {activity.questions.map((q, i) => (
        <QuestionCard
          key={`${round}-${q.id}`}
          index={i}
          question={q}
          answer={answers[q.id]}
          onAnswer={(a) => setAnswers((prev) => ({ ...prev, [q.id]: a }))}
          result={result?.results.find((r) => r.questionId === q.id)}
          locked={Boolean(result)}
        />
      ))}
      {warning && <p className="form-warning" role="alert">{warning}</p>}
      {!result && (
        <div className="quiz-actions">
          <span className="muted">{Object.keys(answers).length}/{activity.questions.length} answered</span>
          <button className="btn primary" onClick={submit}>Check answers</button>
        </div>
      )}
    </div>
  );
}

interface CardProps {
  index: number;
  question: Question;
  answer: QuizAnswer | undefined;
  onAnswer(a: QuizAnswer): void;
  result?: { correct: boolean; feedback: string[] };
  locked: boolean;
}

function QuestionCard({ index, question: q, answer, onAnswer, result, locked }: CardProps) {
  const styleLabel = { concept: 'Concept', 'predict-output': 'Predict the output', 'code-reading': 'Code reading', scenario: 'Scenario', 'fill-gap': 'Fill the gap' }[q.style];
  const multi = q.type === 'choice' && q.correct.length > 1;
  const name = `q-${q.id}`;
  return (
    <fieldset id={name} className={`question-card${result ? (result.correct ? ' correct' : ' wrong') : ''}`} disabled={locked}>
      <legend>
        <span className="q-num">Q{index + 1}</span>
        <span className="q-style">{styleLabel}{multi ? ' · select all that apply' : ''}</span>
      </legend>
      <p className="q-prompt">{inline(q.prompt)}</p>
      {q.code && <CodeBlock code={q.code} language={q.codeLanguage ?? 'js'} copyable={false} />}

      {q.type === 'choice' ? (
        <div className="options" role={multi ? 'group' : 'radiogroup'} aria-label={`Options for question ${index + 1}`}>
          {q.options.map((o) => {
            const selected = answer?.type === 'choice' && answer.selected.includes(o.id);
            const isCorrect = q.correct.includes(o.id);
            return (
              <label key={o.id} className={`option${selected ? ' selected' : ''}${result && isCorrect ? ' is-correct' : ''}${result && selected && !isCorrect ? ' is-wrong' : ''}`}>
                <input
                  type={multi ? 'checkbox' : 'radio'}
                  name={name}
                  checked={selected}
                  onChange={() => {
                    const prev = answer?.type === 'choice' ? answer.selected : [];
                    const next = multi ? (prev.includes(o.id) ? prev.filter((x) => x !== o.id) : [...prev, o.id]) : [o.id];
                    onAnswer({ type: 'choice', selected: next });
                  }}
                />
                <span>{inline(o.text)}</span>
              </label>
            );
          })}
        </div>
      ) : (
        <label className="fill-input">
          <span className="sr-only">Your answer</span>
          <input
            type="text"
            value={answer?.type === 'fill' ? answer.text : ''}
            onChange={(e) => onAnswer({ type: 'fill', text: e.target.value })}
            placeholder="Type your answer"
            autoComplete="off"
            spellCheck={false}
            maxLength={200}
          />
        </label>
      )}

      {result && (
        <div className="q-feedback" role="note">
          <strong>{result.correct ? '✓ Correct.' : '✗ Not quite.'}</strong>
          {result.feedback.map((f, i) => <p key={i} className="option-feedback">{inline(f)}</p>)}
          {!result.correct && q.type === 'fill' && <p>Accepted answer: <code>{q.accept[0]}</code></p>}
          <p>{inline(q.explanation)}</p>
        </div>
      )}
    </fieldset>
  );
}
