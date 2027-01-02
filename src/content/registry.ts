import { modules, topicOutline } from './curriculum';
import { conditionals, functions, howCodeExecutes, objects, operators, variables, whatIsProgramming } from './lessons/fundamentals';
import { closures, loops, recursion, scope } from './lessons/fundamentals-flow';
import { algorithms, arrays, dataStructures, memoryReferences } from './lessons/fundamentals-data';
import { debugging, errorHandling } from './lessons/fundamentals-robust';
import { feStructureLessons } from './lessons/fe-structure';
import { feSemanticLessons } from './lessons/fe-semantic';
import { feCssLessons } from './lessons/fe-css';
import { feLayoutLessons } from './lessons/fe-layout';
import { feResponsiveLessons } from './lessons/fe-responsive';
import { feDomLessons } from './lessons/fe-dom';
import { feFormsLessons } from './lessons/fe-forms';
import { jsAsyncLessons } from './lessons/js-async';
import { jsEngineLessons } from './lessons/js-engine';
import { jsObjectLessons } from './lessons/js-objects';
import { jsTypeLessons } from './lessons/js-types';
import { commandLine } from './lessons/ops';
import { sessionExpiry } from './lessons/real-world';
import { clientServer, requestLifecycle } from './lessons/web';
import { webBrowserLessons } from './lessons/web-browser';
import { webHttpLessons } from './lessons/web-http';
import { webNetworkLessons } from './lessons/web-network';
import { webPerformanceLessons } from './lessons/web-performance';
import { webStateLessons } from './lessons/web-state';
import { toolsStartLessons } from './lessons/tools-start';
import { toolsWorkLessons } from './lessons/tools-work';
import { uiLookLessons } from './lessons/ui-look';
import { uiPlanLessons } from './lessons/ui-plan';
import { reactBasicsLessons } from './lessons/react-basics';
import { reactHooksLessons } from './lessons/react-hooks';
import { reactAppsLessons } from './lessons/react-apps';
import { reactScaleLessons } from './lessons/react-scale';
import { beCoreLessons } from './lessons/be-core';
import { beRobustLessons } from './lessons/be-robust';
import { beOpsLessons } from './lessons/be-ops';
import { javaStartLessons } from './lessons/java-start';
import { javaObjectsLessons } from './lessons/java-objects';
import { javaDataLessons } from './lessons/java-data';
import { javaProjectsLessons } from './lessons/java-projects';
import { springStartLessons } from './lessons/spring-start';
import { springWebLessons } from './lessons/spring-web';
import { springDataLessons } from './lessons/spring-data';
import { springSafeLessons } from './lessons/spring-safe';
import { springWorkLessons } from './lessons/spring-work';
import { dbSqlLessons } from './lessons/db-sql';
import { dbQueryLessons } from './lessons/db-query';
import { dbConcurrencyLessons } from './lessons/db-concurrency';
import { secIdentityLessons } from './lessons/sec-identity';
import { secAttacksLessons } from './lessons/sec-attacks';
import { secAccessLessons } from './lessons/sec-access';
import { qaTestsLessons } from './lessons/qa-tests';
import { qaDiagnosisLessons } from './lessons/qa-diagnosis';
import { opsGitLessons } from './lessons/ops-git';
import { opsHostingLessons } from './lessons/ops-hosting';
import { opsDeployLessons } from './lessons/ops-deploy';
import { archStructureLessons } from './lessons/arch-structure';
import { archScaleLessons } from './lessons/arch-scale';
import { archDistributedLessons } from './lessons/arch-distributed';
import { realRequestsLessons } from './lessons/real-requests';
import { realDataLessons } from './lessons/real-data';
import { realOpsLessons } from './lessons/real-ops';
import { devtoolsLookLessons } from './lessons/devtools-look';
import { devtoolsErrorsLessons } from './lessons/devtools-errors';
import { devtoolsPauseLessons } from './lessons/devtools-pause';
import { devtoolsNetworkLessons } from './lessons/devtools-network';
import { devtoolsExpertLessons } from './lessons/devtools-expert';
import { quizGame } from './lessons/proj-quiz';
import { portfolio } from './lessons/proj-portfolio';
import { expenseTracker } from './lessons/proj-expenses';
import { weatherPage } from './lessons/proj-weather';
import { glossaryFor } from './lint';
import type { Glossary } from '../ui/RichText';
import type { Achievement, Activity, Course, CourseModule, Lesson, Topic, TopicId } from './types';

/** Authored lessons, keyed by topic id. Adding a lesson = adding one line here. */
const authoredLessons: Record<TopicId, Lesson> = {
  'proj.quiz-game': quizGame,
  'proj.portfolio': portfolio,
  'proj.expenses': expenseTracker,
  'proj.weather': weatherPage,
  'fund.what-is-programming': whatIsProgramming,
  'fund.how-code-executes': howCodeExecutes,
  'fund.variables': variables,
  'fund.operators': operators,
  'fund.conditionals': conditionals,
  'fund.functions': functions,
  'fund.objects': objects,
  'fund.loops': loops,
  'fund.scope': scope,
  'fund.closures': closures,
  'fund.recursion': recursion,
  'fund.arrays': arrays,
  'fund.memory-references': memoryReferences,
  'fund.data-structures': dataStructures,
  'fund.algorithms': algorithms,
  'fund.error-handling': errorHandling,
  'fund.debugging': debugging,
  'web.client-server': clientServer,
  'web.request-lifecycle': requestLifecycle,
  'ops.command-line': commandLine,
  'real.session-expiry': sessionExpiry,
  ...jsEngineLessons,
  ...jsAsyncLessons,
  ...jsObjectLessons,
  ...jsTypeLessons,
  ...webNetworkLessons,
  ...webHttpLessons,
  ...webStateLessons,
  ...webBrowserLessons,
  ...webPerformanceLessons,
  ...feStructureLessons,
  ...feSemanticLessons,
  ...feCssLessons,
  ...feLayoutLessons,
  ...feResponsiveLessons,
  ...feDomLessons,
  ...feFormsLessons,
  ...devtoolsLookLessons,
  ...devtoolsErrorsLessons,
  ...devtoolsPauseLessons,
  ...devtoolsNetworkLessons,
  ...devtoolsExpertLessons,
  ...toolsStartLessons,
  ...toolsWorkLessons,
  ...uiLookLessons,
  ...uiPlanLessons,
  ...reactBasicsLessons,
  ...reactHooksLessons,
  ...reactAppsLessons,
  ...reactScaleLessons,
  ...beCoreLessons,
  ...beRobustLessons,
  ...beOpsLessons,
  ...javaStartLessons,
  ...javaObjectsLessons,
  ...javaDataLessons,
  ...javaProjectsLessons,
  ...springStartLessons,
  ...springWebLessons,
  ...springDataLessons,
  ...springSafeLessons,
  ...springWorkLessons,
  ...dbSqlLessons,
  ...dbQueryLessons,
  ...dbConcurrencyLessons,
  ...secIdentityLessons,
  ...secAttacksLessons,
  ...secAccessLessons,
  ...qaTestsLessons,
  ...qaDiagnosisLessons,
  ...opsGitLessons,
  ...opsHostingLessons,
  ...opsDeployLessons,
  ...archStructureLessons,
  ...archScaleLessons,
  ...archDistributedLessons,
  ...realRequestsLessons,
  ...realDataLessons,
  ...realOpsLessons,
};

/** Non-blocking "related topic" links, kept separate from prerequisites. */
const relatedLinks: Record<TopicId, TopicId[]> = {
  'fund.what-is-programming': ['fund.how-code-executes', 'fund.debugging'],
  'fund.how-code-executes': ['fund.debugging', 'fund.error-handling'],
  'fund.variables': ['fund.operators', 'fund.objects'],
  'fund.operators': ['fund.conditionals', 'fund.functions'],
  'fund.conditionals': ['fund.loops', 'fund.functions'],
  'fund.functions': ['fund.scope', 'fund.closures', 'qa.unit-testing'],
  'fund.objects': ['fund.memory-references', 'js.copying', 'js.immutability'],
  'web.client-server': ['web.http', 'be.validation', 'sec.authn-vs-authz'],
  'web.request-lifecycle': ['be.middleware', 'web.status-codes', 'web.dns', 'web.tls'],
  'ops.command-line': ['ops.git', 'ops.env-vars'],
  'real.session-expiry': ['sec.cookies-sessions', 'be.jwt', 'qa.negative-testing'],
};

export const topics: Topic[] = topicOutline.map((t) => ({
  ...t,
  related: relatedLinks[t.id] ?? t.related,
  lesson: authoredLessons[t.id],
}));

export const course: Course = { id: 'code-odyssey', title: 'Code Odyssey', modules };

const topicIndex = new Map(topics.map((t) => [t.id, t]));
const moduleIndex = new Map(modules.map((m) => [m.id, m]));

export function getTopic(id: TopicId): Topic | undefined {
  return topicIndex.get(id);
}

export function getModule(id: string): CourseModule | undefined {
  return moduleIndex.get(id);
}

export function getActivity(topicId: TopicId, activityId: string): Activity | undefined {
  return topicIndex.get(topicId)?.lesson?.activities.find((a) => a.id === activityId);
}

export const achievements: Achievement[] = [
  { id: 'first-steps', title: 'First Steps', description: 'Pass your first activity.', icon: '◈' },
  { id: 'first-mastery', title: 'Concept Mastered', description: 'Master your first topic.', icon: '✦' },
  { id: 'no-hints', title: 'Unassisted', description: 'Pass a difficulty-3+ activity without using a hint.', icon: '◉' },
  { id: 'debugger', title: 'Root Cause Found', description: 'Fix a bug in the debugging simulator.', icon: '⚑' },
  { id: 'shell-navigator', title: 'Shell Navigator', description: 'Complete a terminal mission.', icon: '❯' },
  { id: 'architect-of-order', title: 'Pipeline Architect', description: 'Assemble a pipeline in the right order on your first try.', icon: '⇶' },
  { id: 'persistent', title: 'Learning From Mistakes', description: 'Pass an activity after failing it at least twice.', icon: '↻' },
  { id: 'reviewer', title: 'Spaced Repetition', description: 'Complete a scheduled review.', icon: '⟳' },
  { id: 'cross-discipline', title: 'Cross-Discipline', description: 'Master topics in three different modules.', icon: '✶' },
];

const glossaries = new Map<TopicId, Glossary>();

/** Definitions for a topic's [[term]] links: its new words plus reminders of what it builds on. */
export function topicGlossary(topic: Topic): Glossary {
  let g = glossaries.get(topic.id);
  if (!g) {
    g = glossaryFor(topic, topicIndex);
    glossaries.set(topic.id, g);
  }
  return g;
}
