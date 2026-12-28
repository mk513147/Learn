import type { ProjectActivity } from '../../content/types';
import type { ProjectResult, ProjectTest } from './client';

export interface ProjectCheckRow { id: string; description: string; passed: boolean; message: string | null; place: string | null }

const isCheck = (t: ProjectTest) => t.type.endsWith('Check');

/** Turns the test results of a project into the list of checks the learner sees. */
export function gradeProject(activity: ProjectActivity, result: ProjectResult): ProjectCheckRow[] {
  const ran = result.status === 'done';
  const rows: ProjectCheckRow[] = activity.tests.map(({ id, description }) => {
    const all = ran ? result.tests.filter((t) => isCheck(t) && t.method === id) : [];
    const bad = all.find((t) => t.status !== 'passed');
    return { id, description, passed: all.length > 0 && !bad, message: bad?.message ?? null, place: bad?.place ?? null };
  });
  if (activity.ownTests) {
    const mine = ran ? result.tests.filter((t) => !isCheck(t)) : [];
    const bad = mine.find((t) => t.status === 'failed');
    const passed = mine.filter((t) => t.status === 'passed').length;
    const { atLeast } = activity.ownTests;
    rows.push({
      id: 'own-tests',
      description: `You wrote at least ${atLeast} tests of your own, and they all pass`,
      passed: !bad && passed >= atLeast,
      message: bad ? `${bad.method}: ${bad.message ?? 'failed'}` : ran && passed < atLeast ? `Found ${passed}. A test needs @Test, and its class needs a name that ends with Test or Tests.` : null,
      place: bad?.place ?? null,
    });
    if (activity.bug) {
      const noticed = ran && result.withBug.some((t) => !isCheck(t) && t.status === 'failed');
      rows.push({
        id: 'bug',
        description: `Your tests notice this mistake: ${activity.bug.description}`,
        passed: noticed,
        message: ran && result.withBug.length > 0 && !noticed ? 'The app put this mistake into a copy of the code. All your tests still passed, so none of them looks at it.' : ran && result.withBug.length === 0 ? 'This is checked when all the other checks pass.' : null,
        place: null,
      });
    }
  }
  return rows;
}
