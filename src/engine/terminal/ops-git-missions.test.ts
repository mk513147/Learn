import { describe, expect, it } from 'vitest';
import { topics } from '../../content/registry';
import type { TerminalActivity } from '../../content/types';
import { checkAll } from './objectives';
import { Shell } from './shell';
import { VirtualFileSystem } from './vfs';

/**
 * Proves that every terminal mission in the lessons can be completed:
 * the mission's hidden setup runs, then a learner's solution, and every
 * objective must pass. Before the solution, at least one must still fail.
 */

const solutions: Record<string, string[]> = {
  'project-setup': [
    'pwd',
    'mkdir -p projects/odyssey/src',
    'echo "Code Odyssey" > projects/odyssey/README.md',
    'grep PORT config/app.env',
    'rm tmp/old-build.log',
    'cd projects/odyssey',
  ],
  'move-secret-mission': [
    'grep KEY keys.txt',
    'mv keys.txt .env',
    'echo ".env" > .gitignore',
    'echo "PAYMENT_KEY=" > .env.example',
    'export PAYMENT_KEY=demo-pay-7f3a9c0e2b41',
  ],
  'first-steps': [
    'pwd',
    'ls',
    'cat welcome.txt',
    'cd garden',
    'cat tools.txt',
    'touch plants.txt',
    'cd ..',
  ],
  'first-dockerfile': [
    'echo "FROM node:24-slim" > Dockerfile',
    'echo "WORKDIR /app" >> Dockerfile',
    'echo "COPY app.js ." >> Dockerfile',
    `echo 'CMD ["node", "app.js"]' >> Dockerfile`,
    'cat Dockerfile',
  ],
  'docker-mission': [
    'cat Dockerfile',
    'echo "node_modules" > .dockerignore',
    'echo ".env" >> .dockerignore',
    'echo "FROM node:24-slim" > Dockerfile',
    'echo "WORKDIR /app" >> Dockerfile',
    'echo "COPY package.json package-lock.json ./" >> Dockerfile',
    'echo "RUN npm ci --omit=dev" >> Dockerfile',
    'echo "COPY . ." >> Dockerfile',
    'echo "USER node" >> Dockerfile',
    `echo 'CMD ["node", "app.js"]' >> Dockerfile`,
  ],
  'home-for-code': ['git --version', 'mkdir code', 'cd code', 'mkdir first-project', 'cd first-project', 'echo "git works" > tools.txt'],
  'first-repo': [
    'git init',
    'git status',
    'echo "*.log" > .gitignore',
    'git add .',
    'git commit -m "Start my journal"',
    'echo "Learned about the staging area." >> day1.txt',
    'git diff',
    'git add day1.txt',
    'git commit -m "Add notes on the staging area"',
    'git log --oneline',
  ],
  'share-work': [
    'cd recipes',
    'git remote add origin https://github.com/learner/recipes.git',
    'git push -u origin main',
    'cd ../club',
    'echo "Learner" >> members.txt',
    'git commit -am "Add Learner to members"',
    'git push',
    'git pull',
    'git push',
    'git log --oneline',
  ],
  'merge-menu': [
    'git switch -c add-drink',
    'echo "Drink: mint tea" >> menu.txt',
    'git commit -am "Add a drink"',
    'git switch main',
    'git merge add-drink',
    'git merge spicy-soup',
    'cat menu.txt',
    'echo "Soup: tomato or spicy lentil" > menu.txt',
    'echo "Dessert: apple pie" >> menu.txt',
    'echo "Drink: mint tea" >> menu.txt',
    'git add menu.txt',
    'git commit -m "Merge spicy-soup: offer both soups"',
    'git branch -d add-drink',
  ],
  'open-branch': [
    'git switch -c fix-typo',
    'echo "Meetings are on the first Monday of the month." > meetings.txt',
    'git diff',
    'git commit -am "Fix typo in meeting day"',
    'git push -u origin fix-typo',
  ],
  'set-config': [
    'PORT=3000',
    'echo $PORT',
    'printenv PORT',
    'export PORT',
    'export LOG_LEVEL=debug',
    'printenv LOG_LEVEL',
    'PORT=4000 printenv PORT',
    'echo "API_KEY=test-key-123" > .env',
    'echo "API_KEY=" > .env.example',
    'echo ".env" > .gitignore',
  ],
  'path-hunt': [
    'echo $PATH',
    'ls /usr/local/bin',
    'echo "/usr/local/bin/node" > /home/learner/node-path.txt',
    'mkdir -p code/practice',
    'cd code/practice',
  ],
  'publish-project': [
    'cd tip-splitter',
    'git init',
    'echo "node_modules/" > .gitignore',
    'echo ".env" >> .gitignore',
    'echo "Run it with npm start" > README.md',
    'git add .',
    'git commit -m "Add tip splitter"',
    'git remote add origin https://github.com/learner/tip-splitter.git',
    'git push -u origin main',
  ],
  'first-commit': [
    'git init',
    'git status',
    'git add pancakes.txt',
    'git status',
    'git commit -m "Add pancake recipe"',
    'git log --oneline',
  ],
  'first-push': [
    'git remote add origin https://github.com/learner/poems.git',
    'git remote -v',
    'git push -u origin main',
    'echo "The rain sings on the roof." >> rain.txt',
    'git commit -am "Add a line to the rain poem"',
    'git push',
  ],
  'first-branch': [
    'git switch -c add-roses',
    'echo "Roses by the door" >> plan.txt',
    'git commit -am "Add roses"',
    'git switch main',
    'cat plan.txt',
    'git merge add-roses',
    'git branch',
  ],
  'answer-review': [
    'cat meetings.txt',
    'echo "Meetings are on the first Tuesday of the month." > meetings.txt',
    'git commit -am "Say Tuesday, as on the poster"',
    'git push',
  ],
  'first-variable': [
    'CITY=Paris',
    'echo $CITY',
    'export CITY',
    'printenv CITY',
  ],
};

const missions: [string, TerminalActivity][] = topics.flatMap((t) =>
  (t.lesson?.activities ?? []).filter((a): a is TerminalActivity => a.kind === 'terminal').map((a) => [`${t.id} › ${a.id}`, a] as [string, TerminalActivity]),
);

const start = (a: TerminalActivity) => {
  const sh = new Shell(VirtualFileSystem.from(a.filesystem, '/home/learner'), a.startDirectory);
  if (a.setup) sh.runSetup(a.setup);
  return sh;
};

describe('terminal missions can be completed', () => {
  it('has a solution for every mission', () => {
    expect(missions.map(([, a]) => a.id).sort()).toEqual(Object.keys(solutions).sort());
  });

  for (const [name, activity] of missions) {
    it(name, () => {
      const sh = start(activity);
      expect(sh.cwd).toBe(activity.startDirectory);
      expect(Object.values(checkAll(activity.objectives, sh)).some((ok) => !ok)).toBe(true);
      for (const cmd of solutions[activity.id] ?? []) sh.execute(cmd);
      const results = checkAll(activity.objectives, sh);
      const failed = activity.objectives.filter((o) => !results[o.id]).map((o) => o.text);
      expect(failed).toEqual([]);
    });
  }
});

describe('the missions behave as their lessons describe', () => {
  const byId = (id: string) => missions.find(([, a]) => a.id === id)![1];
  const run = (sh: Shell, cmd: string) => sh.execute(cmd).lines.map((l) => l.text).join('\n');

  it('share-work: the first push of the club repository is rejected until you pull', () => {
    const sh = start(byId('share-work'));
    run(sh, 'cd club');
    run(sh, 'echo "Learner" >> members.txt');
    run(sh, 'git commit -am "Add Learner to members"');
    expect(run(sh, 'git push')).toMatch(/\[rejected\][\s\S]*fetch first/);
    expect(run(sh, 'git pull')).toMatch(/Merge made by the 'ort' strategy/);
  });

  it('merge-menu: add-drink fast-forwards, and spicy-soup conflicts on the soup line only', () => {
    const sh = start(byId('merge-menu'));
    run(sh, 'git switch -c add-drink');
    run(sh, 'echo "Drink: mint tea" >> menu.txt');
    run(sh, 'git commit -am "Add a drink"');
    run(sh, 'git switch main');
    expect(run(sh, 'git merge add-drink')).toMatch(/Fast-forward/);
    expect(run(sh, 'git merge spicy-soup')).toMatch(/CONFLICT \(content\): Merge conflict in menu\.txt/);
    expect(run(sh, 'cat menu.txt')).toBe('<<<<<<< HEAD\nSoup: tomato\n=======\nSoup: spicy lentil\n>>>>>>> spicy-soup\nDessert: apple pie\nDrink: mint tea');
  });

  it('set-config: a plain assignment is not exported, and a one-off value does not stick', () => {
    const sh = start(byId('set-config'));
    run(sh, 'PORT=3000');
    expect(run(sh, 'printenv PORT')).toBe('');
    run(sh, 'export PORT');
    expect(run(sh, 'PORT=4000 printenv PORT')).toBe('4000');
    expect(run(sh, 'echo $PORT')).toBe('3000');
  });
});
