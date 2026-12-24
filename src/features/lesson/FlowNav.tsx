import { activityFlow, adjacentLessons } from '../../content/flow';
import { getTopic } from '../../content/registry';
import type { Activity, Topic } from '../../content/types';
import { navigate } from '../../app/router';
import { useAppState } from '../../app/store';
import { activityKey, missingPrerequisites, nodeState } from '../../engine/progress/engine';
import { ACTIVITY_KIND_LABEL } from '../activities/labels';

/**
 * Moving through the course in order: activity to activity inside a lesson,
 * and lesson to lesson along the learning path (see content/flow.ts).
 */

/** Where "Next" goes after a given activity: the next activity, else the next lesson. */
export function useNextAfter(topic: Topic, activity: Activity): { label: string; go(): void } | null {
  const progress = useAppState((s) => s.progress);
  const preview = useAppState((s) => s.settings.previewMode);
  const flow = activityFlow(topic.lesson!);
  const i = flow.findIndex((a) => a.id === activity.id);
  const nextActivity = flow[i + 1];
  if (nextActivity) return { label: `Next: ${nextActivity.title}`, go: () => navigate({ name: 'activity', topicId: topic.id, activityId: nextActivity.id }) };
  const { next } = adjacentLessons(topic.id);
  if (next && nodeState(progress, next, preview) !== 'locked') return { label: `Next lesson: ${next.title}`, go: () => navigate({ name: 'lesson', topicId: next.id }) };
  return null;
}

/** Back / next bar under an activity, with the lesson's activities as numbered steps. */
export function ActivityPager({ topic, activity }: { topic: Topic; activity: Activity }) {
  const progress = useAppState((s) => s.progress);
  const preview = useAppState((s) => s.settings.previewMode);
  const flow = activityFlow(topic.lesson!);
  const i = flow.findIndex((a) => a.id === activity.id);
  const prev = flow[i - 1];
  const next = flow[i + 1];
  const { next: nextLesson } = adjacentLessons(topic.id);
  const nextLessonOpen = nextLesson ? nodeState(progress, nextLesson, preview) !== 'locked' : false;
  const passed = (a: Activity) => Boolean(progress.activities[activityKey(topic.id, a.id)]?.passed);
  const remaining = topic.lesson!.masteryRequires.filter((id) => !progress.activities[activityKey(topic.id, id)]?.passed).length;

  return (
    <nav className="flow-pager activity-pager" aria-label="Activities in this lesson">
      <div className="flow-side">
        {prev ? (
          <button className="btn" onClick={() => navigate({ name: 'activity', topicId: topic.id, activityId: prev.id })}>
            <span aria-hidden="true">←</span> <span className="flow-label"><small>Previous</small><span>{prev.title}</span></span>
          </button>
        ) : (
          <button className="btn" onClick={() => navigate({ name: 'lesson', topicId: topic.id })}>
            <span aria-hidden="true">←</span> <span className="flow-label"><small>Back to</small><span>The lesson</span></span>
          </button>
        )}
      </div>

      <ol className="flow-steps" aria-label={`Activity ${i + 1} of ${flow.length}`}>
        {flow.map((a, n) => (
          <li key={a.id}>
            <button
              className={`flow-step${n === i ? ' here' : ''}${passed(a) ? ' passed' : ''}`}
              onClick={() => navigate({ name: 'activity', topicId: topic.id, activityId: a.id })}
              aria-current={n === i ? 'step' : undefined}
              aria-label={`${n + 1}. ${a.title} (${ACTIVITY_KIND_LABEL[a.kind]})${passed(a) ? ', passed' : ''}`}
              title={a.title}
            >
              {passed(a) ? '✓' : n + 1}
            </button>
          </li>
        ))}
      </ol>

      <div className="flow-side end">
        {next ? (
          <button className="btn primary" onClick={() => navigate({ name: 'activity', topicId: topic.id, activityId: next.id })}>
            <span className="flow-label"><small>Next</small><span>{next.title}</span></span> <span aria-hidden="true">→</span>
          </button>
        ) : nextLesson && nextLessonOpen ? (
          <button className="btn primary" onClick={() => navigate({ name: 'lesson', topicId: nextLesson.id })}>
            <span className="flow-label"><small>Next lesson</small><span>{nextLesson.title}</span></span> <span aria-hidden="true">→</span>
          </button>
        ) : (
          <button className="btn" onClick={() => navigate({ name: 'lesson', topicId: topic.id })}>
            <span className="flow-label"><small>{remaining > 0 ? `${remaining} still to pass` : 'All done'}</small><span>Back to the lesson</span></span> <span aria-hidden="true">→</span>
          </button>
        )}
      </div>
    </nav>
  );
}

/** Previous / next lesson cards at the end of a lesson. */
export function LessonPager({ topic }: { topic: Topic }) {
  const progress = useAppState((s) => s.progress);
  const preview = useAppState((s) => s.settings.previewMode);
  const { previous, next } = adjacentLessons(topic.id);
  const nextLocked = next ? nodeState(progress, next, preview) === 'locked' : false;
  const missing = next && nextLocked ? missingPrerequisites(progress, next).map((id) => getTopic(id)?.title ?? id) : [];

  return (
    <nav className="flow-pager lesson-pager" aria-label="Lessons">
      <div className="flow-side">
        {previous && (
          <button className="btn" onClick={() => navigate({ name: 'lesson', topicId: previous.id })}>
            <span aria-hidden="true">←</span> <span className="flow-label"><small>Previous lesson</small><span>{previous.title}</span></span>
          </button>
        )}
      </div>
      <div className="flow-side end">
        {next && !nextLocked && (
          <button className="btn primary" onClick={() => navigate({ name: 'lesson', topicId: next.id })}>
            <span className="flow-label"><small>Next lesson</small><span>{next.title}</span></span> <span aria-hidden="true">→</span>
          </button>
        )}
        {next && nextLocked && (
          <div className="flow-locked">
            <button className="btn" disabled aria-describedby="next-lesson-lock">
              <span className="flow-label"><small>Next lesson 🔒</small><span>{next.title}</span></span> <span aria-hidden="true">→</span>
            </button>
            <p id="next-lesson-lock" className="muted small">Unlocks when you master {listTitles(missing)}.</p>
          </div>
        )}
        {!next && <span className="muted">This is the last lesson written so far.</span>}
      </div>
    </nav>
  );
}

/** The first activity still to pass (in lesson order), or the first one if all are passed. */
export function firstOpenActivity(topic: Topic, passed: (a: Activity) => boolean): Activity | undefined {
  const flow = activityFlow(topic.lesson!);
  return flow.find((a) => !passed(a)) ?? flow[0];
}

function listTitles(titles: string[]): string {
  if (titles.length <= 1) return titles[0] ?? 'its prerequisites';
  return `${titles.slice(0, -1).join(', ')} and ${titles[titles.length - 1]}`;
}
