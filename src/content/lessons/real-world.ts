import type { CodeTest, Lesson } from '../types';
import { beCheck } from './be-kit';

const NOW = 1_800_000_000_000; // fixed "current time" in ms so tests are deterministic

/** isSessionValid, asked about one session (code). `who` starts the message when the answer is wrong. */
const validCheck = (id: string, description: string, who: string, session: string, want: boolean): CodeTest =>
  beCheck(id, description, `const got = isSessionValid(${session}, ${NOW}); must(got !== undefined, "isSessionValid gave back undefined. Is there a return?"); must(got === ${want}, "${who} was " + (got === true ? "accepted" : got === false ? "rejected" : "answered with " + show(got)) + ". It should be ${want ? 'accepted' : 'rejected'}.");`);

/** Each call (code) gives back exactly this value. */
const gives = (id: string, description: string, ...pairs: [call: string, want: unknown][]): CodeTest =>
  beCheck(id, description, pairs.map(([call, want]) => `gave(${JSON.stringify(call)}, ${call}, ${JSON.stringify(want)});`).join(' '));

export const sessionExpiry: Lesson = {
  estimatedMinutes: 55,
  objectives: [
    { id: 'o1', text: 'Reproduce a reported sign-in bug using the evidence provided.' },
    { id: 'o2', text: 'Spot a bug caused by mixing up seconds and milliseconds.' },
    { id: 'o3', text: 'Apply "fail closed" thinking: when data is missing, say no.' },
    { id: 'o4', text: 'Fix the bug and prove the fix with tests, including the exact expiry moment.' },
  ],
  newTerms: [
    { term: 'session', plain: 'The server\'s record that you are signed in. It is meant to stop working after a set time.', concept: 'sessions' },
    { term: 'timestamp', plain: 'A moment in time stored as one big number: how many seconds (or milliseconds) since 1 January 1970.' },
    { term: 'millisecond', plain: 'One thousandth of a second. 1 second = 1000 milliseconds.' },
    { term: 'log', plain: 'A list of short notes that a program writes while it works, one line for each thing that happened. You read it later to find out what went on.' },
    { term: 'revoked', plain: 'Ended early on purpose, for example because the person signed out. A revoked session must not work any more, even if its time is not over.' },
    { term: 'fail closed', plain: 'When a safety check is unsure, it says no. The opposite, "fail open", says yes when unsure.' },
    { term: 'boundary', plain: 'The exact point where the answer should change, such as the very second a session expires.', concept: 'edge-cases' },
    { term: 'postmortem', plain: 'A short written report after an incident: what happened, why, and what will stop it happening again.', concept: 'postmortem' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A session is like a festival day pass',
      intro: 'When you sign in, the server gives you a [[session]]. Think of it as a pass with an end time printed on it.',
      pairs: [
        { icon: '🎟️', everyday: 'A day pass with "valid until 18:00" printed on it', idea: 'A session with an expiry time, called `exp`' },
        { icon: '🕐', everyday: 'The guard checks the clock against the pass', idea: 'The server compares the time now with `exp`' },
        { icon: '🚫', everyday: 'After 18:00 the guard says no', idea: 'An expired session must be rejected' },
        { icon: '📏', everyday: 'The pass says 18:00, but the clock counts in seconds since midnight', idea: 'The bug in this incident: comparing two numbers in different units' },
      ],
      limits: 'A guard would notice that the numbers look odd. Code never notices. It compares whatever numbers it is given.',
    },
    {
      kind: 'text',
      heading: 'The incident',
      body: 'A user signed out of a shared library computer. Two days later, the next person was still signed in to their account. Sessions are meant to last one hour.\n\nThis is a **security incident**. Your job is the same as a real engineer\'s. Read the evidence. Make a guess. Find the cause in the code. Fix it. Then prove the fix with tests.',
    },
    {
      kind: 'code',
      heading: 'First, a check that works',
      language: 'js',
      code: `// exp is short for "expires": the second at which the session ends
const session = { userId: 7, exp: 1000 };

console.log(session.exp > 900);    // true: it is second 900, so the session still works
console.log(session.exp > 1000);   // false: it ends at exactly this moment
console.log(session.exp > 1200);   // false: it ended 200 seconds ago`,
      caption: 'Small numbers make the rule easy to see. The session is valid while `exp` is bigger than the time now. Everything in this incident is about this one comparison.',
    },
    { kind: 'diagram', diagramId: 'session-timeline', caption: 'Drag the "now" marker past the expiry time. What should the server answer?' },
    {
      kind: 'text',
      heading: 'Time is a classic source of bugs',
      body: 'Computers store time as a [[timestamp]]: one big number counting from 1 January 1970.\n\n`Date.now()` counts in [[millisecond|milliseconds]]. Many sign-in systems store `exp` in **seconds**. Mixing them up makes one number 1000 times too big. Then a comparison comes out the same way every time.',
    },
    {
      kind: 'code',
      heading: 'From milliseconds to seconds',
      language: 'js',
      code: `const nowMs = 5400;                 // 5400 milliseconds
console.log(nowMs / 1000);          // 5.4 seconds

// Math.floor cuts off everything after the point
const nowSeconds = Math.floor(nowMs / 1000);
console.log(nowSeconds);            // 5

const expSeconds = 3;               // this session ended at second 3
console.log(expSeconds > nowSeconds);   // false: right, it is over
console.log(expSeconds * 1000 > nowSeconds);   // true: wrong! 3000 ms against 5 s`,
      caption: 'The last line compares milliseconds with seconds. The computer does not complain. It only sees that 3000 is bigger than 5.',
    },
    {
      kind: 'trace',
      heading: 'Watch the buggy check go wrong',
      intro: 'These are the real numbers from the log for user 7. The session expired two days ago. Watch the comparison.',
      code: 'const session = { userId: 7, exp: 1799827200 };\nconst nowMs = 1800000000000;\nconst nowSeconds = Math.floor(nowMs / 1000);\nconst accepted = session.exp * 1000 > nowSeconds;\nconsole.log(accepted);',
      steps: [
        { line: 1, say: 'The session\'s `exp` is in **seconds**.', vars: { session: '{ userId: 7, exp: 1799827200 }' } },
        { line: 2, say: 'The time now, in **milliseconds**.', vars: { session: '{ userId: 7, exp: 1799827200 }', nowMs: '1800000000000' } },
        { line: 3, say: 'Divide by 1000 to get seconds. So far, so good.', vars: { session: '{ userId: 7, exp: 1799827200 }', nowMs: '1800000000000', nowSeconds: '1800000000' } },
        { line: 4, say: 'The bug: `exp` is multiplied by 1000, so the left side is in milliseconds. It is about 1000 times bigger than the right side.', vars: { session: '{ userId: 7, exp: 1799827200 }', nowMs: '1800000000000', nowSeconds: '1800000000', accepted: 'true' } },
        { line: 5, say: '`true`: an expired session is accepted. With these units, almost every session is accepted, forever.', vars: { session: '{ userId: 7, exp: 1799827200 }', nowMs: '1800000000000', nowSeconds: '1800000000', accepted: 'true' }, out: 'true' },
      ],
    },
    {
      kind: 'code',
      heading: 'Is there a number at all?',
      language: 'js',
      code: `const complete = { userId: 7, exp: 1000 };
const old = { userId: 12 };                     // has no exp

console.log(old.exp);                           // undefined: there is nothing here

// typeof tells you what kind of value you have, as a text
console.log(typeof complete.exp);               // number
console.log(typeof old.exp);                    // undefined
console.log(typeof "1000");                     // string: a text, even if it looks like a number

console.log(typeof old.exp !== "number");       // true: no number, so say no`,
      caption: '`!==` means "is not equal to". One question, `typeof session.exp !== "number"`, catches a missing `exp` and an `exp` that is only a text.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Fail closed',
      body: 'A second mistake: when `exp` is missing, the code says yes. Safety checks must [[fail closed]]. If you cannot prove a session is still valid, treat it as expired.',
    },
    {
      kind: 'code',
      heading: 'How to read a line of the log',
      language: 'text',
      code: `2027-01-15T08:00:00.000Z  INFO  session.check  user=7  exp=1799827200  now_ms=1800000000000  result=ACCEPTED

2027-01-15T08:00:00.000Z   when it happened: 15 January 2027, 8 o'clock
INFO                       an ordinary note, not an error
session.check              which part of the program wrote it
user=7                     whose session was checked
exp=1799827200             when the session ends, in seconds
now_ms=1800000000000       the time now, in milliseconds
result=ACCEPTED            the answer that the check gave`,
      caption: 'The [[log]] never says "this is a bug". You have to ask: with these numbers, should the answer be ACCEPTED? Here `exp` is 172,800 seconds before now. That is two days.',
    },
    {
      kind: 'text',
      heading: 'The other lines of the check',
      body: 'The function that you will repair starts with two lines that are fine. They turn people away early:\n\n- `if (!session || !session.userId) return false;` There is no session, or it does not say whose it is. `!` means "not" and `||` means "or".\n- `if (session.revoked) return false;` The session was ended early: it is [[revoked]].\n\n`return` ends the function at once. So the lines below only run for a session that passed both questions. The two bugs are in those lines below.',
    },
    {
      kind: 'steps',
      heading: 'A way of debugging that works',
      steps: [
        { title: 'Reproduce', detail: 'Find a small example that shows the bug. The log shows one: user 7, accepted two days after expiry.' },
        { title: 'Guess', detail: 'Write down a specific guess you can test: "the comparison mixes up units".' },
        { title: 'Check', detail: 'Put the real numbers into the comparison by hand. Does it give the result the log shows?' },
        { title: 'Fix the cause', detail: 'Do not add a special case for user 7. Make the comparison right for every session.' },
        { title: 'Lock it in', detail: 'Add tests for the exact expiry moment (the [[boundary]]), a missing `exp`, and the reported case.' },
      ],
    },
    {
      kind: 'summary',
      points: [
        'Before comparing two times, make sure they are in the same unit.',
        'Name variables with their unit, such as `nowMs` and `expSeconds`.',
        'Safety checks fail closed: missing or strange data means no.',
        'Test the exact boundary, such as "expires right now", not just easy cases.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Comparing seconds with milliseconds.', why: 'One number is 1000 times bigger, so the answer is the same whatever the real time is.', fix: 'Convert both sides to the same unit. Put the unit in the variable name: `expSeconds`, `nowMs`.' },
    { mistake: 'Treating missing data as fine ("fail open").', why: 'Attackers send incomplete data on purpose, to reach exactly these lines.', fix: 'Say no when a required value is missing or has the wrong type.' },
    { mistake: 'Getting the exact expiry moment wrong.', why: 'Using `>=` instead of `>` lets a session live one extra second, or the other way round.', fix: 'Decide the rule, such as "expired at exp", and write a test for exactly that moment.' },
  ],
  realWorld: [
    'Ready-made sign-in libraries compare expiry times in seconds on both sides. They also allow a few seconds of leeway for clocks that disagree.',
    'Sessions that last too long appear on lists of the most common web security problems.',
    'After an incident like this, teams write a [[postmortem]] and add a test, so the same bug cannot come back.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'check-the-pass',
      title: 'Warm-Up: Check the Pass',
      brief: 'Three one-line jobs with small numbers. Together they are almost the whole check that you will repair next.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: divide by 1000 and cut off the rest: `return Math.floor(ms / 1000);`.',
        'Job 2: the session works while its end is still ahead: `return expSeconds > nowSeconds;`.',
        'Job 3: ask for the kind of value: `return typeof session.exp === "number";`.',
      ],
      starterCode: `// 1. Turn milliseconds into whole seconds. 5400 becomes 5.
function toSeconds(ms) {
  return ms;
}

// 2. Both values are in seconds. Is the session still valid?
//    Give back true while expSeconds is bigger than nowSeconds.
//    At exactly expSeconds, the session is over: false.
function stillValid(expSeconds, nowSeconds) {
  return true;
}

// 3. Does this session have an exp that is a real number?
//    Give back true or false.
function hasExpiry(session) {
  return true;
}

// Try it:
console.log(toSeconds(5400));
console.log(stillValid(1000, 900), stillValid(1000, 1000));
console.log(hasExpiry({ userId: 7, exp: 1000 }), hasExpiry({ userId: 12 }));
`,
      tests: [
        gives('t1', 'toSeconds gives whole seconds', ['toSeconds(5400)', 5], ['toSeconds(2000)', 2]),
        gives('t2', 'A session is valid before its end, and not after it', ['stillValid(1000, 900)', true], ['stillValid(1000, 1200)', false]),
        gives('t3', 'At the exact end, the session is over (the boundary)', ['stillValid(1000, 1000)', false]),
        gives('t4', 'hasExpiry is true only for a real number', ['hasExpiry({ userId: 7, exp: 1000 })', true], ['hasExpiry({ userId: 12 })', false], ['hasExpiry({ userId: 5, exp: "1000" })', false]),
      ],
      solution: `function toSeconds(ms) {
  return Math.floor(ms / 1000);
}

function stillValid(expSeconds, nowSeconds) {
  return expSeconds > nowSeconds;
}

function hasExpiry(session) {
  return typeof session.exp === "number";
}

console.log(toSeconds(5400));
console.log(stillValid(1000, 900), stillValid(1000, 1000));
console.log(hasExpiry({ userId: 7, exp: 1000 }), hasExpiry({ userId: 12 }));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'debug',
      id: 'fix-session-check',
      title: 'Fix the Session Check',
      brief: 'Read the ticket and the logs. Find why expired sessions are accepted, then fix `isSessionValid` so every test passes.',
      difficulty: 3,
      xp: 160,
      hints: [
        'Write the unit next to each value. Is `session.exp` in seconds or milliseconds? What about `nowSeconds`?',
        'Use the logged numbers: 1799827200 × 1000 is about 1.8 trillion. Is that bigger than 1.8 billion?',
        'What does the function return when `exp` is missing? Should a session with no expiry be accepted?',
        'Above the comparison, add `if (typeof session.exp !== "number") return false;`. Then the last line is `return session.exp > nowSeconds;`. Delete the old `if` and the `return true`.',
      ],
      ticket: {
        title: 'SEC-482: Users stay signed in long after their session expires',
        reporter: 'Support team',
        severity: 'critical',
        body: 'A library visitor reports that their account was still signed in on a public computer two days after their visit. Sessions must end after 1 hour. Some older sessions from the old phone app have no `exp` at all. These must not be accepted either.',
      },
      evidence: [
        {
          label: 'sign-in-service.log',
          content: "2027-01-15T08:00:00.000Z INFO  session.check user=7 exp=1799827200 now_ms=1800000000000 result=ACCEPTED\n2027-01-15T08:00:02.114Z INFO  session.check user=12 exp=undefined now_ms=1800000002114 result=ACCEPTED (legacy)\n2027-01-15T08:00:03.551Z INFO  session.check user=9 exp=1800003600 now_ms=1800000003551 result=ACCEPTED\n2027-01-15T08:00:04.020Z INFO  session.check user=3 revoked=true result=REJECTED",
        },
        {
          label: 'Session record (user 7)',
          content: '{\n  "userId": 7,\n  "exp": 1799827200,      // seconds since 1 Jan 1970\n  "revoked": false\n}',
        },
      ],
      buggyCode: "// session: { userId, exp /* in SECONDS */, revoked }\n// nowMs:   the time now, in MILLISECONDS (from Date.now())\nfunction isSessionValid(session, nowMs) {\n  if (!session || !session.userId) return false;\n  if (session.revoked) return false;\n\n  const nowSeconds = Math.floor(nowMs / 1000);\n\n  if (session.exp) {\n    return session.exp * 1000 > nowSeconds;\n  }\n\n  // Old sessions have no expiry\n  return true;\n}\n",
      tests: [
        validCheck('t1', 'A session expiring in 1 hour is accepted', 'A session with one hour left', `{ userId: 9, exp: ${NOW / 1000 + 3600}, revoked: false }`, true),
        validCheck('t2', 'A session that expired 2 days ago is rejected (the reported bug)', 'A session that expired 2 days ago', `{ userId: 7, exp: ${NOW / 1000 - 172800}, revoked: false }`, false),
        validCheck('t3', 'A session expiring exactly now is rejected (the boundary)', 'A session that ends exactly now', `{ userId: 4, exp: ${NOW / 1000}, revoked: false }`, false),
        validCheck('t4', 'An old session with no exp is rejected (fail closed)', 'A session with no exp', '{ userId: 12, revoked: false }', false),
        validCheck('t5', 'A revoked session is rejected even before it expires', 'A revoked session', `{ userId: 3, exp: ${NOW / 1000 + 3600}, revoked: true }`, false),
        validCheck('t6', 'A missing session is rejected', 'A missing session (null)', 'null', false),
        validCheck('t7', 'An exp that is text, not a number, is rejected', 'A session whose exp is a text', "{ userId: 5, exp: '9999999999', revoked: false }", false),
      ],
      rootCause: 'There were two bugs.\n\n**Units.** `session.exp` is in seconds, but it was multiplied by 1000. Then it was compared with `nowSeconds`. The left side was always about 1000 times bigger, so every session looked valid forever.\n\n**Failing open.** Sessions without `exp` reached `return true`. The fix compares seconds with seconds. It also rejects any session whose expiry is missing or not a number.',
      solution: "function isSessionValid(session, nowMs) {\n  if (!session || !session.userId) return false;\n  if (session.revoked) return false;\n  if (typeof session.exp !== 'number') return false; // fail closed\n\n  const nowSeconds = Math.floor(nowMs / 1000);\n  return session.exp > nowSeconds; // seconds vs seconds\n}",
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'session-postmortem',
      title: 'Write the Postmortem',
      brief: 'Show that you understand the cause, and how to stop it happening again.',
      difficulty: 3,
      xp: 80,
      passThreshold: 0.8,
      hints: ['Think about which tests would have caught each bug.'],
      questions: [
        {
          id: 'q1', type: 'fill', style: 'predict-output',
          prompt: 'Use the logged values for user 7 (exp = 1799827200, now_ms = 1800000000000). What does the buggy check `session.exp * 1000 > nowSeconds` give?',
          code: '// nowSeconds = Math.floor(1800000000000 / 1000) = 1800000000\n// session.exp * 1000 > nowSeconds   →   true or false?',
          accept: ['true'],
          explanation: '1,799,827,200 × 1000 = 1,799,827,200,000. That is compared with 1,800,000,000. The left side is about 1000 times bigger, so the answer is true for almost every session, forever.',
        },
        {
          id: 'q2', type: 'choice', style: 'concept',
          prompt: 'Which test, had it existed, would have caught the units bug straight away?',
          options: [
            { id: 'a', text: 'A test that a session whose exp is in the past is rejected' },
            { id: 'b', text: 'A test that a revoked session is rejected', feedback: 'That check was already correct, and it runs before the buggy comparison.' },
            { id: 'c', text: 'A test that a missing session is rejected', feedback: 'That check also runs before the buggy comparison.' },
          ],
          correct: ['a'],
          explanation: 'Tests that check something is refused catch "always yes" bugs. Testing only the happy case never would.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'Some old sessions have no `exp`. What is the right thing to do?',
          options: [
            { id: 'a', text: 'Keep accepting them, so those users stay signed in.', feedback: 'Then those sessions never expire. That is exactly the security hole.' },
            { id: 'b', text: 'Reject them. Those users sign in again and get a session with a proper expiry.' },
            { id: 'c', text: 'Give them a random expiry time.', feedback: 'Unpredictable safety rules are not a fix.' },
          ],
          correct: ['b'],
          explanation: 'Fail closed. Signing in once more is a small cost compared with sessions that last forever.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept',
          prompt: 'Select ALL the habits that make this kind of bug less likely.',
          options: [
            { id: 'a', text: 'Put the unit in variable names (expSeconds, nowMs)' },
            { id: 'b', text: 'Use a well-tested library to check expiry times' },
            { id: 'c', text: 'Add tests for the exact moment of expiry' },
            { id: 'd', text: 'When anything goes wrong, return true so users are not disturbed', feedback: 'That is failing open. It makes security bugs worse.' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: 'Clear units, proven libraries and boundary tests all attack the cause. Hiding problems does not.',
        },
      ],
    },
  ],
  masteryRequires: ['fix-session-check', 'session-postmortem'],
};
