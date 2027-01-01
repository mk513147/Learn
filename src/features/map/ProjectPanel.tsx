import { useEffect, useRef } from 'react';
import { getTopic } from '../../content/registry';
import { mapRoute, navigate } from '../../app/router';
import { useAppState } from '../../app/store';
import { isReviewDue, missingPrerequisites, nodeState } from '../../engine/progress/engine';
import type { NodeState } from '../../engine/progress/types';
import { inline } from '../../ui/RichText';
import { ACTIVITY_KIND_LABEL } from '../activities/labels';
import { nextStep, projectName, stepsDone, type ProjectMap, type ProjectNode } from './projects';

const STATE_TEXT: Record<NodeState, string> = { locked: 'Locked', available: 'Open', 'in-progress': 'In progress', mastered: 'Done' };

interface Props {
  map: ProjectMap;
  node: ProjectNode;
  states: Map<string, NodeState>;
  onClose(): void;
  /** Select another node of this map. */
  onJump(id: string): void;
}

/** Side panel of the projects map: a whole project, or one of its steps. */
export function ProjectPanel({ map, node, states, onClose, onJump }: Props) {
  const { project, step } = node;
  const progress = useAppState((s) => s.progress);
  const preview = useAppState((s) => s.settings.previewMode);
  const state = states.get(node.id)!;
  const region = map.layout.regions.find((r) => r.module.id === project.id)!.module;
  const { done, total } = stepsDone(progress, map, project);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const missing = missingPrerequisites(progress, project);
  const locked = nodeState(progress, project, preview) === 'locked';
  const next = nextStep(progress, map, project);

  return (
    <aside className="topic-panel" aria-labelledby="panel-title" style={{ ['--hue' as string]: region.hue }}>
      <header className="panel-header">
        <div className="panel-kicker">
          {step ? (
            <button className="module-chip as-button" onClick={() => onJump(project.id)}>{project.title}</button>
          ) : (
            <span className="module-chip">Project {region.order}</span>
          )}
          <span className={`state-chip state-${state}`}>{STATE_TEXT[state]}</span>
        </div>
        <button className="icon-button close" onClick={onClose} aria-label="Close panel (Esc)">×</button>
      </header>
      <h2 id="panel-title" ref={headingRef} tabIndex={-1}>{step ? step.title : projectName(project)}</h2>

      {step ? (
        <>
          <p className="panel-summary">{inline(step.brief)}</p>
          <p className="muted">
            Part {node.position} of {total} · {ACTIVITY_KIND_LABEL[step.kind]} · {step.xp} XP
            {!project.lesson!.masteryRequires.includes(step.id) && ' · optional'}
          </p>
          {!locked && next?.step && next.position < node.position && (
            <div className="callout tone-tip">
              <strong>Earlier parts are still open.</strong>{' '}
              The parts build on each other. Go on with <button className="link-button" onClick={() => onJump(next.id)}>{next.step.title}</button>.
            </div>
          )}
        </>
      ) : (
        <>
          <p className="panel-summary">{project.summary}</p>
          {isReviewDue(progress, project.id, new Date()) && <div className="callout tone-tip"><strong>Review due.</strong> Do one part again to keep it fresh.</div>}
          {project.lesson && (
            <section className="panel-section">
              <h3>Steps <span className="muted">· {done} of {total} done · about {Math.round(project.lesson.estimatedMinutes / 30) / 2} hours</span></h3>
              <ol className="project-steps">
                {map.nodes.filter((n) => n.project === project && n.step).map((n) => (
                  <li key={n.id}>
                    <button className="prereq" onClick={() => onJump(n.id)}>
                      <span className={`dot state-${states.get(n.id)}`} aria-hidden="true" />
                      {n.step!.title}
                      <span className="sr-only">({STATE_TEXT[states.get(n.id)!]})</span>
                    </button>
                  </li>
                ))}
              </ol>
            </section>
          )}
          <section className="panel-section">
            <h3>What you need first</h3>
            <ul className="prereq-list">
              {project.prerequisites.map((id) => {
                const t = getTopic(id)!;
                const s = nodeState(progress, t, preview);
                return (
                  <li key={id}>
                    <button className="prereq" onClick={() => navigate(mapRoute(id))}>
                      <span className={`dot state-${s}`} aria-hidden="true" />
                      {t.title}
                      <span className="sr-only">({STATE_TEXT[s]})</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        </>
      )}

      <footer className="panel-footer">
        {locked ? (
          <p className="locked-reason">🔒 Finish {missing.map((id) => getTopic(id)?.title).join(', ')} to open this project.</p>
        ) : step ? (
          <button className="btn primary wide" onClick={() => navigate({ name: 'activity', topicId: project.id, activityId: step.id })}>
            {state === 'mastered' ? 'Open again' : state === 'in-progress' ? 'Try again' : 'Start this part'}
          </button>
        ) : project.lesson ? (
          <div className="panel-buttons">
            {state === 'in-progress' && next?.step && (
              <button className="btn primary wide" onClick={() => navigate({ name: 'activity', topicId: project.id, activityId: next.step!.id })}>
                Continue: {next.step.title}
              </button>
            )}
            <button className={`btn wide${state === 'in-progress' && next ? '' : ' primary'}`} onClick={() => navigate({ name: 'lesson', topicId: project.id })}>
              {state === 'available' ? 'Start the project' : 'Read the introduction'}
            </button>
          </div>
        ) : (
          <button className="btn wide" disabled>Not written yet</button>
        )}
      </footer>
    </aside>
  );
}
