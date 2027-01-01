import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { getActivity, getModule, getTopic, topicGlossary } from '../../content/registry';
import type { Activity, Topic } from '../../content/types';
import { mapRoute, navigate } from '../../app/router';
import { store, useAppState } from '../../app/store';
import { activityKey, nodeState } from '../../engine/progress/engine';
import type { SubmissionOutcome } from '../../engine/progress/types';
import { MissingContent } from '../lesson/LessonScreen';
import { ActivityPager, useNextAfter } from '../lesson/FlowNav';
import { GlossaryContext, inline } from '../../ui/RichText';
import { ACTIVITY_KIND_LABEL } from './labels';
import { MatchActivityView } from './MatchActivity';
import { OrderActivityView } from './OrderActivity';
import { QuizActivityView } from './QuizActivity';
import { JavaSetupView } from './JavaSetup';
import { ProjectActivityView } from './ProjectActivity';
import { TerminalActivityView } from './TerminalActivity';

// The code editor bundle (CodeMirror) is only loaded when a code activity opens.
const CodeActivityView = lazy(() => import('./CodeActivity'));
const PageActivityView = lazy(() => import('./PageActivity'));
const JavaActivityView = lazy(() => import('./JavaActivity'));

export interface ResultReport {
  score: number;
  passed: boolean;
  wrongAnswers?: { questionId: string; answer: string }[];
}

/** Every activity component receives the same contract. */
export interface ActivityProps<A extends Activity> {
  topic: Topic;
  activity: A;
  /** Records an attempt. Returns the engine outcome (null if it could not be recorded). */
  report(r: ResultReport): SubmissionOutcome | null;
}

export function ActivityScreen({ topicId, activityId }: { topicId: string; activityId: string }) {
  const topic = getTopic(topicId);
  const activity = getActivity(topicId, activityId);
  const progress = useAppState((s) => s.progress);
  const preview = useAppState((s) => s.settings.previewMode);
  if (!topic) return <MissingContent what="topic" id={topicId} />;
  if (!activity) return <MissingContent what="activity" id={`${topicId}/${activityId}`} />;
  if (nodeState(progress, topic, preview) === 'locked') {
    return (
      <div className="center-message">
        <h1>🔒 This activity is locked</h1>
        <p>Master the prerequisites for {topic.title} first.</p>
        <button className="btn primary" onClick={() => navigate(mapRoute(topicId))}>Back to map</button>
      </div>
    );
  }
  return <ActivityHost key={`${topicId}/${activityId}`} topic={topic} activity={activity} />;
}

function ActivityHost({ topic, activity }: { topic: Topic; activity: Activity }) {
  const module = getModule(topic.moduleId)!;
  const rec = useAppState((s) => s.progress.activities[activityKey(topic.id, activity.id)]);
  const [outcome, setOutcome] = useState<SubmissionOutcome | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  const report = useCallback(
    (r: ResultReport) => {
      const result = store.submit({
        submissionId: crypto.randomUUID(),
        topicId: topic.id,
        activityId: activity.id,
        score: r.score,
        passed: r.passed,
        wrongAnswers: r.wrongAnswers,
      });
      if (result && !result.duplicate) setOutcome(result);
      return result;
    },
    [topic.id, activity.id],
  );

  return (
    <GlossaryContext.Provider value={topicGlossary(topic)}>
    <div className="activity-screen" style={{ ['--hue' as string]: module.hue }}>
      <header className="activity-header">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <button className="link-button" onClick={() => navigate(mapRoute(topic.id, activity.id))}>{topic.moduleId === 'proj' ? 'Projects' : 'Map'}</button>
          <span aria-hidden="true">›</span>
          <button className="link-button" onClick={() => navigate({ name: 'lesson', topicId: topic.id })}>{topic.title}</button>
          <span aria-hidden="true">›</span>
          <span>{activity.title}</span>
        </nav>
        <div className="activity-title-row">
          <div>
            <div className="panel-kicker">
              <span className="module-chip">{ACTIVITY_KIND_LABEL[activity.kind]}</span>
              <span className="difficulty" aria-label={`Difficulty ${activity.difficulty} of 5`}>
                {Array.from({ length: 5 }, (_, i) => <i key={i} className={i < activity.difficulty ? 'on' : ''} />)}
              </span>
              <span className="muted">{rec?.passed ? `✓ passed · ${rec.xpAwarded} XP earned` : `${activity.xp} XP on first pass`}</span>
            </div>
            <h1 ref={headingRef} tabIndex={-1}>{activity.title}</h1>
            <p className="activity-brief">{inline(activity.brief)}</p>
          </div>
          <HintPanel topic={topic} activity={activity} />
        </div>
      </header>

      {outcome && <OutcomeBanner outcome={outcome} topic={topic} activity={activity} onDismiss={() => setOutcome(null)} />}

      <div className="activity-body">
        {activity.kind === 'quiz' && <QuizActivityView topic={topic} activity={activity} report={report} />}
        {activity.kind === 'order' && <OrderActivityView topic={topic} activity={activity} report={report} />}
        {activity.kind === 'match' && <MatchActivityView topic={topic} activity={activity} report={report} />}
        {activity.kind === 'terminal' && <TerminalActivityView topic={topic} activity={activity} report={report} />}
        {(activity.kind === 'code' || activity.kind === 'debug') && (
          <Suspense fallback={<div className="loading">Loading code lab…</div>}>
            <CodeActivityView topic={topic} activity={activity} report={report} />
          </Suspense>
        )}
        {activity.kind === 'java-setup' && <JavaSetupView topic={topic} activity={activity} report={report} />}
        {activity.kind === 'project' && <ProjectActivityView topic={topic} activity={activity} report={report} />}
        {activity.kind === 'java' && (
          <Suspense fallback={<div className="loading">Loading Java lab…</div>}>
            <JavaActivityView topic={topic} activity={activity} report={report} />
          </Suspense>
        )}
        {activity.kind === 'page' && (
          <Suspense fallback={<div className="loading">Loading page lab…</div>}>
            <PageActivityView topic={topic} activity={activity} report={report} />
          </Suspense>
        )}
      </div>

      <ActivityPager topic={topic} activity={activity} />
    </div>
    </GlossaryContext.Provider>
  );
}

function HintPanel({ topic, activity }: { topic: Topic; activity: Activity }) {
  const used = useAppState((s) => s.progress.activities[activityKey(topic.id, activity.id)]?.hintsUsed ?? 0);
  const passed = useAppState((s) => s.progress.activities[activityKey(topic.id, activity.id)]?.passed ?? false);
  const [shown, setShown] = useState(used);
  if (activity.hints.length === 0) return null;
  const reveal = () => {
    const next = Math.min(activity.hints.length, shown + 1);
    setShown(next);
    store.recordHint(topic.id, activity.id, next);
  };
  return (
    <aside className="hint-panel" aria-label="Hints">
      <div className="hint-head">
        <strong>Hints</strong>
        <span className="muted">{shown}/{activity.hints.length}{!passed && ' · each reduces XP'}</span>
      </div>
      <ol className="hint-list" aria-live="polite">
        {activity.hints.slice(0, shown).map((h, i) => <li key={i}>{inline(h)}</li>)}
      </ol>
      {shown < activity.hints.length && (
        <button className="btn small" onClick={reveal}>{shown === 0 ? 'Show a hint' : 'Next hint'}</button>
      )}
    </aside>
  );
}

function OutcomeBanner({ outcome, topic, activity, onDismiss }: { outcome: SubmissionOutcome; topic: Topic; activity: Activity; onDismiss(): void }) {
  const next = useNextAfter(topic, activity);
  const passed = useAppState((s) => s.progress.activities[activityKey(topic.id, activity.id)]?.passed ?? false);
  const parts: string[] = [];
  if (outcome.xpGained > 0) parts.push(`+${outcome.xpGained} XP`);
  if (outcome.reviewCompleted) parts.push('Review complete — next review scheduled further out');
  if (outcome.newlyMastered) parts.push(`${topic.title} mastered!`);
  if (parts.length === 0) return null;
  return (
    <div className={`outcome-banner${outcome.newlyMastered ? ' mastered' : ''}`} role="status">
      <span>{parts.join(' · ')}</span>
      <div className="outcome-actions">
        {passed && next && <button className="btn small primary" onClick={next.go}>{next.label} →</button>}
        {outcome.newlyMastered && <button className={`btn small${next ? '' : ' primary'}`} onClick={() => navigate(mapRoute(topic.id))}>See what unlocked</button>}
        <button className="btn small" onClick={() => navigate({ name: 'lesson', topicId: topic.id })}>Back to lesson</button>
        <button className="icon-button" onClick={onDismiss} aria-label="Dismiss">×</button>
      </div>
    </div>
  );
}
