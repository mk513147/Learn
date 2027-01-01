import { useEffect, useRef } from 'react';
import { getModule, getTopic } from '../../content/registry';
import { mapRoute, navigate } from '../../app/router';
import { useAppState } from '../../app/store';
import { activityKey, isReviewDue, missingPrerequisites, nodeState } from '../../engine/progress/engine';
import { ACTIVITY_KIND_LABEL } from '../activities/labels';

const STATE_TEXT = { locked: 'Locked', available: 'Available', 'in-progress': 'In progress', mastered: 'Mastered' } as const;

/** Side panel summarising a topic, opened from the map without leaving it. */
export function TopicPanel({ topicId, onClose, onJump }: { topicId: string; onClose(): void; onJump(id: string): void }) {
  const topic = getTopic(topicId)!;
  const module = getModule(topic.moduleId)!;
  const progress = useAppState((s) => s.progress);
  const preview = useAppState((s) => s.settings.previewMode);
  const state = nodeState(progress, topic, preview);
  const missing = missingPrerequisites(progress, topic);
  const lesson = topic.lesson;
  const headingRef = useRef<HTMLHeadingElement>(null);
  const reviewDue = isReviewDue(progress, topic.id, new Date());

  useEffect(() => {
    headingRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <aside className="topic-panel" aria-labelledby="panel-title" style={{ ['--hue' as string]: module.hue }}>
      <header className="panel-header">
        <div className="panel-kicker">
          <span className="module-chip">{module.order}. {module.shortTitle}</span>
          <span className={`tier-chip tier-${topic.tier}`}>{topic.tier}</span>
          <span className={`state-chip state-${state}`}>{STATE_TEXT[state]}</span>
        </div>
        <button className="icon-button close" onClick={onClose} aria-label="Close panel (Esc)">×</button>
      </header>
      <h2 id="panel-title" ref={headingRef} tabIndex={-1}>{topic.title}</h2>
      <p className="panel-summary">{topic.summary}</p>

      {reviewDue && <div className="callout tone-tip"><strong>Review due.</strong> Re-take an assessment to strengthen this memory.</div>}

      <section className="panel-section">
        <h3>Prerequisites</h3>
        {topic.prerequisites.length === 0 ? (
          <p className="muted">None — this is a starting point.</p>
        ) : (
          <ul className="prereq-list">
            {topic.prerequisites.map((id) => {
              const p = getTopic(id)!;
              const s = nodeState(progress, p, preview);
              return (
                <li key={id}>
                  <button className={`prereq state-${s}`} onClick={() => onJump(id)}>
                    <span className={`dot state-${s}`} aria-hidden="true" />
                    {p.title}
                    <span className="sr-only">({STATE_TEXT[s]})</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {lesson ? (
        <>
          <section className="panel-section">
            <h3>You will be able to</h3>
            <ul className="objective-list">
              {lesson.objectives.map((o) => <li key={o.id}>{o.text}</li>)}
            </ul>
          </section>
          <section className="panel-section">
            <h3>Activities <span className="muted">· ~{lesson.estimatedMinutes} min</span></h3>
            <ul className="activity-mini-list">
              {lesson.activities.map((a) => {
                const rec = progress.activities[activityKey(topic.id, a.id)];
                return (
                  <li key={a.id} className={rec?.passed ? 'passed' : ''}>
                    <span className="kind">{ACTIVITY_KIND_LABEL[a.kind]}</span>
                    <span className="title">{a.title}</span>
                    <span className="status">{rec?.passed ? '✓' : lesson.masteryRequires.includes(a.id) ? 'required' : 'optional'}</span>
                  </li>
                );
              })}
            </ul>
          </section>
        </>
      ) : (
        <div className="callout tone-insight">
          <strong>Outline only.</strong> This topic is part of the curriculum map, but its lesson and exercises have not been authored yet. It is shown so you can see where it fits and what it depends on.
        </div>
      )}

      {topic.moduleId === 'proj' && (
        <button className="btn wide" onClick={() => navigate(mapRoute(topic.id))}>Show its steps on the projects map</button>
      )}

      {topic.related && topic.related.length > 0 && (
        <section className="panel-section">
          <h3>Related</h3>
          <div className="chip-row">
            {topic.related.map((id) => (
              <button key={id} className="chip" onClick={() => onJump(id)}>{getTopic(id)?.title ?? id}</button>
            ))}
          </div>
        </section>
      )}

      <footer className="panel-footer">
        {state === 'locked' ? (
          <p className="locked-reason">
            🔒 Master {missing.map((id) => getTopic(id)?.title).join(', ')} to unlock.
          </p>
        ) : lesson ? (
          <button className="btn primary wide" onClick={() => navigate({ name: 'lesson', topicId: topic.id })}>
            {state === 'mastered' ? 'Revisit lesson' : state === 'in-progress' ? 'Continue lesson' : 'Start lesson'}
          </button>
        ) : (
          <button className="btn wide" disabled>Lesson not yet authored</button>
        )}
      </footer>
    </aside>
  );
}
