import { useEffect, useRef, useState } from 'react';
import { getModule, getTopic, topicGlossary } from '../../content/registry';
import type { Activity, LessonSection, Topic } from '../../content/types';
import { mapRoute, navigate } from '../../app/router';
import { store, useAppState } from '../../app/store';
import { activityKey, isReviewDue, missingPrerequisites, nodeState, prerequisitesMet } from '../../engine/progress/engine';
import { CodeBlock } from '../../ui/CodeBlock';
import { GlossaryContext, RichText, inline } from '../../ui/RichText';
import { ACTIVITY_KIND_LABEL } from '../activities/labels';
import { Diagram } from './diagrams';
import { firstOpenActivity, LessonPager } from './FlowNav';
import { DevtoolsWindow } from './DevtoolsWindow';
import { AnalogyCard, NewWords, PipelineDiagram, SequenceDiagram, SummaryBox, TraceStepper } from './explainers';
import { AskAi } from './AskAi';
import { PreviewSection } from './PreviewSection';

export function LessonScreen({ topicId }: { topicId: string }) {
  const topic = getTopic(topicId);
  const progress = useAppState((s) => s.progress);
  const preview = useAppState((s) => s.settings.previewMode);
  if (!topic) return <MissingContent what="topic" id={topicId} />;
  const state = nodeState(progress, topic, preview);
  if (!topic.lesson) return <MissingContent what="lesson" id={topicId} topic={topic} />;
  if (state === 'locked') return <LockedTopic topic={topic} />;
  return <Lesson topic={topic} />;
}

function Lesson({ topic }: { topic: Topic }) {
  const lesson = topic.lesson!;
  const module = getModule(topic.moduleId)!;
  const progress = useAppState((s) => s.progress);
  const mainRef = useRef<HTMLElement>(null);
  const preview = useAppState((s) => s.settings.previewMode);
  const state = nodeState(progress, topic, preview);
  // Open only because of preview mode: just looking does not mark the topic as started.
  const openByPreviewOnly = !prerequisitesMet(progress, topic);
  const reviewDue = isReviewDue(progress, topic.id, new Date());

  useEffect(() => {
    if (!openByPreviewOnly) store.startTopic(topic.id);
    mainRef.current?.focus();
  }, [topic.id]);

  const required = lesson.masteryRequires.length;
  const passedRequired = lesson.masteryRequires.filter((a) => progress.activities[activityKey(topic.id, a)]?.passed).length;
  const practice = lesson.activities.filter((a) => a.kind !== 'quiz');
  const assessments = lesson.activities.filter((a) => a.kind === 'quiz');

  const toc = [
    ['objectives', 'Learning objectives'],
    ['prerequisites', 'Prerequisites'],
    ['concept', 'Concept'],
    ['mistakes', 'Common mistakes'],
    ['real-world', 'In the real world'],
    ...(practice.length ? [['practice', 'Practice']] : []),
    ...(assessments.length ? [['assessment', 'Assessment']] : []),
    ['related', 'Related topics'],
    ['notes', 'My notes'],
  ];

  return (
    <GlossaryContext.Provider value={topicGlossary(topic)}>
    <div className="lesson-layout" style={{ ['--hue' as string]: module.hue }}>
      <nav className="lesson-toc" aria-label="Lesson sections">
        <button className="link-button back" onClick={() => navigate(mapRoute(topic.id))}>← Back to map</button>
        <AskAi topic={topic} />
        <ol>
          {toc.map(([id, label]) => (
            <li key={id}>
              <button className="toc-link" onClick={() => document.getElementById(id!)?.scrollIntoView({ block: 'start' })}>{label}</button>
            </li>
          ))}
        </ol>
        <div className="mastery-meter" aria-label={`Mastery: ${passedRequired} of ${required} required activities passed`}>
          <div className="meter-label">
            <span>Mastery</span>
            <span>{passedRequired}/{required}</span>
          </div>
          <div className="meter"><span style={{ width: `${(passedRequired / required) * 100}%` }} /></div>
          {state === 'mastered' && <p className="meter-note">✦ Mastered{reviewDue ? ' — review due' : ''}</p>}
          {state === 'mastered' && passedRequired < required && <p className="meter-note">This lesson has a new exercise. It stays mastered, and trying the exercise is good practice.</p>}
        </div>
      </nav>

      <main className="lesson-main" ref={mainRef} tabIndex={-1} aria-labelledby="lesson-title">
        <header className="lesson-hero">
          <div className="panel-kicker">
            <span className="module-chip">{module.order}. {module.title}</span>
            <span className={`tier-chip tier-${topic.tier}`}>{topic.tier}</span>
            <span className="muted">~{lesson.estimatedMinutes} min</span>
          </div>
          <h1 id="lesson-title">{topic.title}</h1>
          <p className="lesson-summary">{topic.summary}</p>
        </header>

        <section id="objectives" className="lesson-section">
          <h2>Learning objectives</h2>
          <p className="muted">By the end of this topic you will be able to:</p>
          <ul className="objective-list big">
            {lesson.objectives.map((o) => <li key={o.id}>{inline(o.text)}</li>)}
          </ul>
        </section>

        <section id="prerequisites" className="lesson-section">
          <h2>Prerequisites</h2>
          {topic.prerequisites.length === 0 ? (
            <p>None. This is a starting point.</p>
          ) : (
            <div className="chip-row">
              {topic.prerequisites.map((id) => (
                <button key={id} className="chip state-mastered" onClick={() => navigate({ name: 'lesson', topicId: id })}>✓ {getTopic(id)?.title}</button>
              ))}
            </div>
          )}
        </section>

        <section id="concept" className="lesson-section">
          <h2>Concept</h2>
          {lesson.newTerms?.length ? <NewWords terms={lesson.newTerms} /> : null}
          {lesson.sections.map((s, i) => <Section key={i} section={s} />)}
        </section>

        <PracticePrompt topic={topic} />

        <section id="mistakes" className="lesson-section">
          <h2>Common mistakes</h2>
          <div className="mistake-grid">
            {lesson.commonMistakes.map((m, i) => (
              <article key={i} className="mistake-card">
                <h3>✗ {inline(m.mistake)}</h3>
                <p><span className="label">Why it fails</span>{inline(m.why)}</p>
                <p><span className="label ok">Instead</span>{inline(m.fix)}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="real-world" className="lesson-section">
          <h2>In the real world</h2>
          <ul className="real-world-list">
            {lesson.realWorld.map((r, i) => <li key={i}>{inline(r)}</li>)}
          </ul>
        </section>

        {practice.length > 0 && (
          <section id="practice" className="lesson-section">
            <h2>Practice</h2>
            <div className="activity-grid">{practice.map((a) => <ActivityCard key={a.id} topic={topic} activity={a} />)}</div>
          </section>
        )}

        {assessments.length > 0 && (
          <section id="assessment" className="lesson-section">
            <h2>Assessment</h2>
            <p className="muted">Assessments test understanding, not recall. Wrong answers are saved so you can review them later.</p>
            <div className="activity-grid">{assessments.map((a) => <ActivityCard key={a.id} topic={topic} activity={a} />)}</div>
          </section>
        )}

        <section id="related" className="lesson-section">
          <h2>Related topics</h2>
          <div className="chip-row">
            {(topic.related ?? []).map((id) => (
              <button key={id} className="chip" onClick={() => navigate(mapRoute(id))}>{getTopic(id)?.title ?? id}</button>
            ))}
            {!topic.related?.length && <span className="muted">None yet.</span>}
          </div>
        </section>

        <section id="notes" className="lesson-section">
          <h2>My notes</h2>
          <NotesEditor topicId={topic.id} />
        </section>

        <LessonPager topic={topic} />
      </main>
    </div>
    </GlossaryContext.Provider>
  );
}

function Section({ section: s }: { section: LessonSection }) {
  switch (s.kind) {
    case 'text':
      return (
        <div className="concept-block">
          {s.heading && <h3>{s.heading}</h3>}
          <RichText text={s.body} className="prose" />
        </div>
      );
    case 'code':
      return (
        <div className="concept-block">
          {s.heading && <h3>{s.heading}</h3>}
          <CodeBlock code={s.code} language={s.language} caption={s.caption} />
        </div>
      );
    case 'callout':
      return (
        <aside className={`callout tone-${s.tone}`}>
          <strong>{inline(s.title)}</strong>
          <RichText text={s.body} />
        </aside>
      );
    case 'diagram':
      return (
        <figure className="concept-block diagram-figure">
          <Diagram id={s.diagramId} />
          <figcaption>{inline(s.caption)}</figcaption>
        </figure>
      );
    case 'steps':
      return (
        <div className="concept-block">
          {s.heading && <h3>{s.heading}</h3>}
          <ol className="step-list">
            {s.steps.map((st, i) => (
              <li key={i}>
                <strong>{inline(st.title)}</strong>
                <span>{inline(st.detail)}</span>
              </li>
            ))}
          </ol>
        </div>
      );
    case 'analogy':
      return <AnalogyCard section={s} />;
    case 'trace':
      return <TraceStepper section={s} />;
    case 'summary':
      return <SummaryBox section={s} />;
    case 'sequence':
      return <SequenceDiagram section={s} />;
    case 'pipeline':
      return <PipelineDiagram section={s} />;
    case 'preview':
      return <PreviewSection section={s} />;
    case 'devtools':
      return <DevtoolsWindow section={s} />;
  }
}

/** A nudge from reading to doing: opens the first activity not yet passed. */
function PracticePrompt({ topic }: { topic: Topic }) {
  const activities = useAppState((s) => s.progress.activities);
  const passed = (a: Activity) => Boolean(activities[activityKey(topic.id, a.id)]?.passed);
  const next = firstOpenActivity(topic, passed);
  if (!next) return null;
  const allPassed = topic.lesson!.activities.every(passed);
  return (
    <aside className="practice-prompt" aria-label="Practise what you read">
      <div>
        <strong>{allPassed ? 'You have passed every activity here.' : 'Ready to try it yourself?'}</strong>
        <p className="muted">{allPassed ? 'Practise again any time, or move on to the next lesson below.' : `Start with "${next.title}". Use Next under each activity to go through them in order.`}</p>
      </div>
      <button className="btn primary" onClick={() => navigate({ name: 'activity', topicId: topic.id, activityId: next.id })}>
        {allPassed ? 'Practise again' : 'Start practising'} <span aria-hidden="true">→</span>
      </button>
    </aside>
  );
}

function ActivityCard({ topic, activity }: { topic: Topic; activity: Activity }) {
  const rec = useAppState((s) => s.progress.activities[activityKey(topic.id, activity.id)]);
  const required = topic.lesson!.masteryRequires.includes(activity.id);
  return (
    <article className={`activity-card kind-${activity.kind}${rec?.passed ? ' passed' : ''}`}>
      <div className="activity-card-top">
        <span className="kind">{ACTIVITY_KIND_LABEL[activity.kind]}</span>
        <span className="difficulty" aria-label={`Difficulty ${activity.difficulty} of 5`}>
          {Array.from({ length: 5 }, (_, i) => <i key={i} className={i < activity.difficulty ? 'on' : ''} />)}
        </span>
      </div>
      <h3>{activity.title}</h3>
      <p>{inline(activity.brief)}</p>
      <div className="activity-card-meta">
        <span>{rec?.passed ? `✓ Passed · best ${Math.round(rec.bestScore * 100)}%` : rec?.attempts ? `${rec.attempts} attempt${rec.attempts > 1 ? 's' : ''} · best ${Math.round(rec.bestScore * 100)}%` : required ? 'Required for mastery' : 'Optional'}</span>
        <span className="xp">{rec?.passed ? `${rec.xpAwarded} XP earned` : `${activity.xp} XP`}</span>
      </div>
      <button className={`btn ${rec?.passed ? '' : 'primary'}`} onClick={() => navigate({ name: 'activity', topicId: topic.id, activityId: activity.id })}>
        {rec?.passed ? 'Practise again' : rec?.attempts ? 'Try again' : 'Start'}
      </button>
    </article>
  );
}

function NotesEditor({ topicId }: { topicId: string }) {
  const saved = useAppState((s) => s.progress.topics[topicId]?.note ?? '');
  const [text, setText] = useState(saved);
  const [status, setStatus] = useState<'idle' | 'pending' | 'saved'>('idle');
  const latest = useRef(text);
  latest.current = text;

  useEffect(() => {
    if (text === saved) return;
    setStatus('pending');
    const t = window.setTimeout(() => {
      store.saveNote(topicId, text);
      setStatus('saved');
    }, 700);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  // Flush on unmount so navigating away never loses a note.
  useEffect(() => () => {
    if (latest.current !== (store.getState().progress.topics[topicId]?.note ?? '')) store.saveNote(topicId, latest.current);
  }, [topicId]);

  return (
    <div className="notes">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Write what you learned in your own words. Explaining it is the best test of understanding."
        aria-label="Personal notes for this topic"
        maxLength={20000}
        rows={6}
      />
      <span className="muted notes-status" aria-live="polite">{status === 'pending' ? 'Saving…' : status === 'saved' ? 'Saved locally' : ''}</span>
    </div>
  );
}

function LockedTopic({ topic }: { topic: Topic }) {
  const progress = useAppState((s) => s.progress);
  const missing = missingPrerequisites(progress, topic);
  return (
    <div className="center-message">
      <h1>🔒 {topic.title} is locked</h1>
      <p>Master these topics first:</p>
      <div className="chip-row center">
        {missing.map((id) => (
          <button key={id} className="chip" onClick={() => navigate(mapRoute(id))}>{getTopic(id)?.title}</button>
        ))}
      </div>
      <button className="btn" onClick={() => navigate(mapRoute(topic.id))}>Back to map</button>
    </div>
  );
}

export function MissingContent({ what, id, topic }: { what: string; id: string; topic?: Topic }) {
  return (
    <div className="center-message">
      <h1>{topic ? `${topic.title}: lesson not authored yet` : `Unknown ${what}`}</h1>
      <p className="muted">{topic ? 'This topic is on the curriculum map, but its lesson has not been written yet.' : `No ${what} with id “${id}” exists. The link may be outdated.`}</p>
      <button className="btn primary" onClick={() => navigate(mapRoute(topic?.id))}>Back to map</button>
    </div>
  );
}
