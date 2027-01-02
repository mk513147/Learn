import type { CodeTest, Lesson, TopicId } from '../types';
import { beCheck } from './be-kit';

/**
 * Lessons for: sec.authn-vs-authz, sec.password-hashing, sec.cookies-sessions, sec.jwt, sec.brute-force, sec.secrets.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). Each
 * lesson only uses ideas from its own topic and its prerequisites; `npm test`
 * checks this, and runs every trace and code lab.
 *
 * Prerequisite chains worth knowing while editing:
 * - authn-vs-authz sits on web.sessions (cookies, headers, HTTP, TCP) plus
 *   fund.arrays and fund.error-handling. No backend, no HTTP methods, no TLS:
 *   "GET"/"POST" are avoided, "HTTPS" is a new word where needed, and the
 *   labs are plain JavaScript without Map, Date or async code.
 * - password-hashing and cookies-sessions add nothing beyond authn-vs-authz,
 *   so "database", "SHA-256" and "await" are new words in password-hashing.
 * - jwt sits on cookies-sessions only: be.jwt is NOT a prerequisite, so the
 *   JWT shape is recapped and "hashing" is avoided (password-hashing is not
 *   in its chain).
 * - brute-force sits on password-hashing.
 * - secrets sits on ops.env-vars and ops.command-line only: no JavaScript at
 *   all, no Git commands, and words such as "server" and "Git" are new words.
 */

/* Checks for the labs of this file. Each says in plain words what it found. */

/** Each call (code) gives back exactly this value. */
const gives = (id: string, description: string, ...pairs: [call: string, want: unknown][]): CodeTest =>
  beCheck(id, description, pairs.map(([call, want]) => `gave(${JSON.stringify(call)}, ${call}, ${JSON.stringify(want)});`).join(' '));

/** The token lab: acceptToken for a token (code) whose signature fits or not. */
const accepts = (id: string, description: string, token: string, signatureFits: boolean, want: string): CodeTest =>
  beCheck(id, description, `gave("acceptToken", acceptToken(${token}, 1000, EXPECTED, () => ${signatureFits}), "${want}");`);

/** The token lab: verifyClaims for payloads (code) at a moment. */
const claims = (id: string, description: string, ...cases: [payload: string, now: number, want: string][]): CodeTest =>
  beCheck(id, description, cases.map(([payload, now, want]) => `{ const payload = ${payload}; gave("At time ${now}, for the payload " + show(payload) + ", verifyClaims", verifyClaims(payload, ${now}, EXPECTED), "${want}"); }`).join(' '));

/** The sign-in limiter: failures are recorded in s (code), then somebody tries: [user, ip, now]. */
const tries = (id: string, description: string, failures: string, ...cases: [args: string, want: string][]): CodeTest =>
  beCheck(id, description, `const s = { failures: [] }; ${failures} ${cases.map(([args, want]) => `gave(${JSON.stringify(`attempt(state, ${args})`)}, attempt(s, ${args}), "${want}");`).join(' ')}`);

/* ================================================================== */
/* sec.authn-vs-authz                                                   */
/* ================================================================== */

const authnVsAuthz: Lesson = {
  estimatedMinutes: 40,
  objectives: [
    { id: 'o1', text: 'Explain the difference between authentication (who you are) and authorization (what you may do).' },
    { id: 'o2', text: 'Choose between 401 and 403 for a refused request, and explain why their names are confusing.' },
    { id: 'o3', text: 'Tell real multi-factor sign-in apart from two proofs of the same kind.' },
    { id: 'o4', text: 'Write a check that decides each request from the server\'s own records, never from what the request claims.' },
  ],
  newTerms: [
    { term: 'authentication', plain: 'Proving who you are, for example by signing in with a password. Often shortened to authn.', concept: 'authn-authz' },
    { term: 'authorization', plain: 'Deciding what a known person may do, such as read a note but not change it. Often shortened to authz.', concept: 'authn-authz' },
    { term: 'factor', plain: 'One kind of proof of who you are: something you know, something you have, or something you are.' },
    { term: 'multi-factor authentication', plain: 'Signing in with two or more different kinds of proof, such as a password and a code from your phone. Often shortened to MFA.' },
    { term: 'permission', plain: 'One thing a user is allowed to do, such as "read" or "edit". The server keeps a list of each user\'s permissions.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Authentication and authorization are like an airport',
      intro: 'At an airport you pass two different checks. One asks who you are. The other asks where you may go. Servers ask the same two questions.',
      pairs: [
        { icon: '🛂', everyday: 'Passport control checks that you are the person in the passport', idea: '[[authentication|Authentication]]: proving who you are' },
        { icon: '🎫', everyday: 'Your boarding pass names one flight and one seat', idea: 'Your [[permission|permissions]]: what this person may do' },
        { icon: '🚪', everyday: 'Staff at each gate check the boarding pass for that flight', idea: '[[authorization|Authorization]]: checked again for each action' },
        { icon: '✈️', everyday: 'A real passenger still may not walk into the cockpit', idea: 'Being signed in does not mean you may do everything' },
        { icon: '📋', everyday: 'The airline checks its own passenger list, not a note you wrote', idea: 'The server decides from its own records, not from what you send' },
      ],
      limits: 'At an airport you show your passport once per trip. A server checks on every request, because each request arrives on its own. And staff can see your face, while a server only sees what the request carries.',
    },
    {
      kind: 'text',
      heading: 'Two questions, in a fixed order',
      body: 'Every request that touches private data raises two questions.\n\n- **Who are you?** Proving that is [[authentication]], often shortened to **authn**.\n- **What may you do?** Deciding that is [[authorization]], often shortened to **authz**.\n\nThe order never changes. The server cannot decide what you may do until it knows who you are. And knowing who you are is not enough. Being signed in does not mean you may do everything.',
    },
    {
      kind: 'text',
      heading: 'Three kinds of proof',
      body: 'To prove who you are, you show a [[factor]]. There are three kinds:\n\n- **Something you know**: a password or a PIN.\n- **Something you have**: your phone, which shows a fresh code, or a small security key you plug in.\n- **Something you are**: your fingerprint or your face.\n\n[[multi-factor authentication|Multi-factor authentication]] (MFA) asks for two or more **different kinds**. A password plus a code from your phone counts. A password plus a security question does not. Both are things you know, so one trick or one leak can reveal both.',
    },
    {
      kind: 'text',
      heading: 'Sessions carry the answer to "who are you?"',
      body: 'You already know sessions. You prove who you are once, at sign-in. The server writes that down in a session record, and the browser keeps its id in a cookie.\n\nOn each later request, the server looks up the id. That answers "who are you?" without asking for the password again. Then "what may you do?" is decided from the server\'s own records, such as a list of each user\'s [[permission|permissions]].',
    },
    {
      kind: 'steps',
      heading: 'What the server checks on every request',
      steps: [
        { title: '1. Find the session', detail: 'Read the session id from the cookie, and look it up in the server\'s own list.' },
        { title: '2. No session? Reply 401', detail: 'The id is missing, unknown or ended. The server does not know who is asking.' },
        { title: '3. Look up what this user may do', detail: 'Use the user id from the session record. Never use a user name or a role that the request itself carries.' },
        { title: '4. Not allowed? Reply 403', detail: 'The server knows who is asking, and the answer is no.' },
        { title: '5. Allowed? Do it', detail: 'Only now does the server carry out the action, and reply 200.' },
      ],
    },
    {
      kind: 'code',
      heading: 'Two refusals, side by side',
      language: 'http',
      code: '── no session cookie, or an unknown one ──\nHTTP/1.1 401 Unauthorized\nContent-Type: application/json\n\n{"error": "Please sign in"}\n\n── signed in as Bo, who may only read ──\nHTTP/1.1 403 Forbidden\nContent-Type: application/json\n\n{"error": "You may not change this note"}',
      caption: 'A 401 asks the person to sign in. A 403 tells them that signing in again will not help.',
    },
    {
      kind: 'text',
      heading: 'The confusing names',
      body: 'The names of these two codes are a famous muddle. **401 Unauthorized** really means "not authenticated": we do not know who you are. **403 Forbidden** is the real "not authorized": we know who you are, and the answer is no.\n\nThe names were chosen in the early days of HTTP, and they never changed. So every web developer learns the trick: 401 means "sign in", 403 means "not allowed".\n\nStrictly, the HTTP rules also want a 401 to carry a WWW-Authenticate header, naming a way to sign in. Sites with a sign-in page often leave it out.',
    },
    {
      kind: 'trace',
      heading: 'Watch a server decide',
      intro: 'A small model: the session list and the permission lists are plain objects. Watch three requests get three different answers.',
      code: 'const sessions = { s1: { userId: "ada" } };\nconst rules = { ada: ["read"] };\nfunction decide(sid, action) {\n  const session = sessions[sid];\n  if (session === undefined) return 401;\n  const allowed = rules[session.userId];\n  if (!allowed.includes(action)) return 403;\n  return 200;\n}\nconsole.log(decide("zz", "read"));\nconsole.log(decide("s1", "edit"));\nconsole.log(decide("s1", "read"));',
      steps: [
        { line: 1, say: 'The server\'s session list. Session s1 belongs to Ada.', vars: { sessions: '{ s1: { userId: "ada" } }' } },
        { line: 2, say: 'The permission lists. Ada may only read.', vars: { sessions: '{ s1: { userId: "ada" } }', rules: '{ ada: ["read"] }' } },
        { line: 3, say: 'Define decide. It takes the session id from the cookie, and the action the request wants.', vars: { sessions: '{ s1: { userId: "ada" } }', rules: '{ ada: ["read"] }' } },
        { line: 10, say: 'First request: a made-up id, zz, wants to read.', vars: { sid: '"zz"', action: '"read"' } },
        { line: 4, say: 'Look up zz in the session list. There is no such session.', vars: { sid: '"zz"', action: '"read"', session: 'undefined' } },
        { line: 5, say: 'No session means the server does not know who is asking. Give back 401.', vars: { sid: '"zz"', action: '"read"', session: 'undefined' } },
        { line: 10, say: 'Print the answer: 401, "please sign in".', out: '401' },
        { line: 11, say: 'Second request: Ada\'s real session wants to edit.', vars: { sid: '"s1"', action: '"edit"' } },
        { line: 4, say: 'The session exists. Now the server knows this is Ada.', vars: { sid: '"s1"', action: '"edit"', session: '{ userId: "ada" }' } },
        { line: 6, say: 'Find Ada\'s permissions, using the user id from the server\'s own record.', vars: { sid: '"s1"', action: '"edit"', session: '{ userId: "ada" }', allowed: '["read"]' } },
        { line: 7, say: '"edit" is not in Ada\'s list. She is known, but not allowed. Give back 403.', vars: { sid: '"s1"', action: '"edit"', session: '{ userId: "ada" }', allowed: '["read"]' } },
        { line: 11, say: 'Print 403, "not allowed".', out: '403' },
        { line: 12, say: 'Third request: Ada wants to read.', vars: { sid: '"s1"', action: '"read"' } },
        { line: 8, say: 'The session is found and "read" is in her list, so both checks pass. Give back 200.', vars: { sid: '"s1"', action: '"read"', session: '{ userId: "ada" }', allowed: '["read"]' } },
        { line: 12, say: 'Print 200: the request may go ahead.', out: '200' },
      ],
    },
    {
      kind: 'text',
      heading: 'Never trust what the request claims',
      body: 'A request can carry anything its sender types. A cookie can say role=admin. A body can say {"userId": "ada"}. A button hidden in the page can still be found and used.\n\nSo the server decides only from its own records. The session id leads to the session record. That record gives the user id. The user id leads to that user\'s permissions. Nothing the request says about itself counts.',
    },
    {
      kind: 'code',
      heading: 'May this user open this exact thing?',
      language: 'js',
      code: `// The server's own record of each invoice
const invoices = {
  43: { owner: "ada", total: 20 },
  44: { owner: "bo", total: 95 },
};

function mayOpen(userId, number) {
  return invoices[number].owner === userId;
}

// userId comes from the session, number comes from the address
console.log(mayOpen("ada", 43));   // true: it is hers
console.log(mayOpen("ada", 44));   // false: answer 403`,
      caption: 'Ada may open invoices, but only her own. So a list of allowed actions is not always enough. The rule also looks at the thing itself: who owns it?',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Signed in is not the same as allowed',
      body: 'The most common mistake is to check only that someone is signed in. Then any signed-in user can open any invoice, just by changing /invoices/43 to /invoices/44. On every request, check what this user may do with this exact thing.',
    },
    {
      kind: 'summary',
      points: [
        'Authentication answers "who are you?". Authorization answers "what may you do?", and always comes second.',
        'Proof comes in three kinds: something you know, have or are. Multi-factor means two different kinds.',
        '401 Unauthorized really means "not signed in". 403 Forbidden means "signed in, but not allowed".',
        'The server decides from its own records: session, then user, then that user\'s permissions. Never from what the request claims.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Checking only that a session exists before every action.', why: 'Every signed-in user can then do everything, including reading other people\'s data.', fix: 'After finding the user, check what that user may do with this exact thing.' },
    { mistake: 'Reading the role from a cookie or from the request body.', why: 'The sender wrote those, so they can simply write role=admin.', fix: 'Find the user from the session, then look up their role in the server\'s own records.' },
    { mistake: 'Hiding the Delete button and calling it security.', why: 'Anyone can send the request without the button.', fix: 'Hide buttons to keep the page tidy, but always check on the server too.' },
  ],
  realWorld: [
    'A shared document with "view only" access is authorization at work: you are signed in, but you may not edit.',
    'Banks ask for a code from your phone after your password. That is multi-factor sign-in: something you know plus something you have.',
    'An office badge works the same way. One card proves who you are, and each door decides whether that person may pass.',
  ],
  activities: [
    {
      kind: 'match',
      id: 'authn-or-authz',
      title: 'Who Are You, or What May You Do?',
      brief: 'Drop each moment onto the question it answers: who you are, what you may do, or both in turn.',
      difficulty: 1,
      xp: 80,
      hints: [
        'Showing a password, a code or a fingerprint proves who you are.',
        'A refusal for someone already known is about what they may do.',
        'Some moments answer one question, then the other.',
      ],
      targets: [
        { id: 'authn', label: 'Authentication', detail: 'Who are you?' },
        { id: 'authz', label: 'Authorization', detail: 'What may you do?' },
        { id: 'both', label: 'Both, one after the other', detail: 'First who, then what' },
      ],
      cards: [
        { id: 'c1', label: 'Typing your password on the sign-in page', targetId: 'authn', wrongFeedback: 'This proves who you are. Nothing has been allowed or refused yet.' },
        { id: 'c2', label: 'Typing the 6-digit code that your phone app shows', targetId: 'authn', wrongFeedback: 'The code is a second proof of who you are: something you have.' },
        { id: 'c3', label: 'Unlocking your laptop with your fingerprint', targetId: 'authn', wrongFeedback: 'A fingerprint proves who you are: something you are.' },
        { id: 'c4', label: 'Bo is signed in, but the server refuses to show him the admin page', targetId: 'authz', wrongFeedback: 'The server already knows it is Bo. The question is what Bo may do.' },
        { id: 'c5', label: 'A viewer may read a shared document, but not change it', targetId: 'authz', wrongFeedback: 'This is about what a known person may do.' },
        { id: 'c6', label: 'Only the person who wrote a note may remove it', targetId: 'authz', wrongFeedback: 'The rule is about permissions on one thing, for people who are already known.' },
        { id: 'c7', label: 'The server finds the session from the cookie, then checks that this user may send money from this account', targetId: 'both', wrongFeedback: 'Finding the session answers who. Checking the account answers what. Both happen here.' },
      ],
    },
    {
      kind: 'code',
      id: 'one-question',
      title: 'Warm-Up: One Question at a Time',
      brief: 'Three short functions: compare two proofs, choose a refusal, and protect one invoice.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: two proofs count when their kinds are different: `return first !== second;`.',
        'Job 2: `if (signedIn) return 403;`. Below it: `return 401;`.',
        'Job 3: `return invoice.owner === session.userId;`. The body of the request is not needed at all.',
      ],
      starterCode: `// 1. Each proof has a kind: "know", "have" or "are".
//    Is this real multi-factor sign-in? Give back true or false.
function isMultiFactor(first, second) {

}

// 2. The server says no. signedIn is true or false.
//    Nobody is signed in: give back 401. Signed in, but not allowed: 403.
function refusal(signedIn) {

}

// 3. Repair this check. It believes what the request says about itself.
//    Use the user id from the session instead: session.userId.
function mayOpen(invoice, session, body) {
  return invoice.owner === body.userId;
}

// Try it:
console.log(isMultiFactor("know", "have"), isMultiFactor("know", "know"));
console.log(refusal(false), refusal(true));
console.log(mayOpen({ owner: "ada" }, { userId: "bo" }, { userId: "ada" }));
`,
      tests: [
        gives('t1', 'Two different kinds of proof are multi-factor, two of the same kind are not', ['isMultiFactor("know", "have")', true], ['isMultiFactor("are", "know")', true], ['isMultiFactor("know", "know")', false]),
        gives('t2', 'A stranger gets 401, a known person gets 403', ['refusal(false)', 401], ['refusal(true)', 403]),
        beCheck('t3', 'Bo cannot open Ada\'s invoice by claiming to be Ada', 'const got = mayOpen({ owner: "ada" }, { userId: "bo" }, { userId: "ada" }); must(got !== true, "Bo wrote \\"ada\\" in the body of his request, and the server believed him."); gave("mayOpen for Bo", got, false);'),
        beCheck('t4', 'Ada can open her own invoice', 'gave("mayOpen for Ada", mayOpen({ owner: "ada" }, { userId: "ada" }, {}), true);'),
      ],
      solution: `function isMultiFactor(first, second) {
  return first !== second;
}

function refusal(signedIn) {
  if (signedIn) return 403;
  return 401;
}

function mayOpen(invoice, session, body) {
  return invoice.owner === session.userId;
}

console.log(isMultiFactor("know", "have"), isMultiFactor("know", "know"));
console.log(refusal(false), refusal(true));
console.log(mayOpen({ owner: "ada" }, { userId: "bo" }, { userId: "ada" }));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'decide-lab',
      title: 'The Two Checks',
      brief: 'Write `decide`, which answers every request with 401, 403 or 200. It is a small model of a real server: the session list and the permission lists are plain objects.',
      difficulty: 2,
      xp: 140,
      hints: [
        'Start with `const session = sessions[request.cookies.sid];`. A missing or unknown id gives undefined.',
        'Find the list with `rules[session.userId]`. Never use `request.body`: the sender wrote it.',
        'A user with no list may do nothing: check `allowed === undefined` before you call `allowed.includes(...)`.',
      ],
      starterCode: '// A small model of the checks a server makes on every request.\n// sessions: session id -> { userId }\n// rules:    user id -> list of actions that user may do\nconst sessions = {\n  "s-ada": { userId: "ada" },\n  "s-bo": { userId: "bo" },\n};\nconst rules = {\n  ada: ["read", "write"],\n  bo: ["read"],\n};\n\n// decide(request, sessions, rules) gives back a status code.\n// A request looks like { cookies: { sid: "s-bo" }, action: "write", body: { ... } }.\n// 1. Read the session id from request.cookies.sid.\n// 2. Look it up in sessions. Not there? Give back 401: we do not know who this is.\n// 3. Find the user\'s list in rules, using the session\'s userId.\n//    Never use request.body: anyone can write anything there.\n//    A user with no list may do nothing.\n// 4. The list does not include request.action? Give back 403.\n// 5. Otherwise give back 200.\nfunction decide(request, sessions, rules) {\n  return 200; // lets everyone do everything: replace this\n}\n\nconsole.log(decide({ cookies: {}, action: "read" }, sessions, rules));\nconsole.log(decide({ cookies: { sid: "s-bo" }, action: "write" }, sessions, rules));\nconsole.log(decide({ cookies: { sid: "s-ada" }, action: "write" }, sessions, rules));\n',
      tests: [
        beCheck('t1', 'A request with no session cookie gets 401', 'gave("A request with no cookie", decide({ cookies: {}, action: "read" }, sessions, rules), 401);'),
        beCheck('t2', 'A made-up session id gets 401', 'gave("The session id s-fake", decide({ cookies: { sid: "s-fake" }, action: "read" }, sessions, rules), 401);'),
        beCheck('t3', 'A known user doing an allowed action gets 200', 'gave("Ada wants to write, and", decide({ cookies: { sid: "s-ada" }, action: "write" }, sessions, rules), 200); gave("Bo wants to read, and", decide({ cookies: { sid: "s-bo" }, action: "read" }, sessions, rules), 200);'),
        beCheck('t4', 'A known user doing an action that is not in their list gets 403', 'gave("Bo wants to write, and", decide({ cookies: { sid: "s-bo" }, action: "write" }, sessions, rules), 403);'),
        beCheck('t5', 'A signed-in user with no list at all gets 403, without crashing', 'gave("Cy, who has no list,", decide({ cookies: { sid: "s-cy" }, action: "read" }, { "s-cy": { userId: "cy" } }, rules), 403);'),
        beCheck('t6', 'What the request body claims is ignored: Bo claiming to be Ada still gets 403', 'gave("Bo, who claims to be Ada,", decide({ cookies: { sid: "s-bo" }, action: "write", body: { userId: "ada" } }, sessions, rules), 403);'),
      ],
      solution: 'const sessions = {\n  "s-ada": { userId: "ada" },\n  "s-bo": { userId: "bo" },\n};\nconst rules = {\n  ada: ["read", "write"],\n  bo: ["read"],\n};\n\nfunction decide(request, sessions, rules) {\n  const session = sessions[request.cookies.sid];\n  if (session === undefined) {\n    return 401; // we do not know who this is\n  }\n  const allowed = rules[session.userId]; // from the server\'s own records\n  if (allowed === undefined || !allowed.includes(request.action)) {\n    return 403; // known, but not allowed\n  }\n  return 200;\n}\n\nconsole.log(decide({ cookies: {}, action: "read" }, sessions, rules));\nconsole.log(decide({ cookies: { sid: "s-bo" }, action: "write" }, sessions, rules));\nconsole.log(decide({ cookies: { sid: "s-ada" }, action: "write" }, sessions, rules));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'authn-authz-check',
      title: 'Who Are You, and May You?',
      brief: 'Pick the right status code, spot real multi-factor sign-in, and find a check that trusts the wrong thing.',
      difficulty: 2,
      xp: 110,
      passThreshold: 0.8,
      hints: ['401: we do not know who you are. 403: we know, and the answer is no.', 'Multi-factor means two different kinds of proof.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'Bo is signed in. He asks to open the admin page, but only admins may. Which status code should the server send?',
          options: [
            { id: 'a', text: '403 Forbidden' },
            { id: 'b', text: '401 Unauthorized', feedback: 'The server knows it is Bo, so signing in again will not help. 401 is for "we do not know who you are".' },
            { id: 'c', text: '500 Internal Server Error', feedback: 'Nothing broke. The server made a clear decision: no.' },
          ],
          correct: ['a'],
          explanation: 'Bo is authenticated but not authorized. That is exactly what 403 means.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'Ada\'s session ended an hour ago. Her browser still sends the old cookie with a request. What should the server reply?',
          options: [
            { id: 'a', text: '401, so she signs in again' },
            { id: 'b', text: '403, because she is not allowed', feedback: 'An ended session cannot tell the server who is asking. Not knowing who is asking means 401.' },
            { id: 'c', text: '200, because the cookie is hers', feedback: 'An ended session proves nothing, whoever sends it.' },
          ],
          correct: ['a'],
          explanation: 'Without a live session, the server does not know who is asking. That is a 401: sign in first.',
        },
        {
          id: 'q3', type: 'choice', style: 'concept',
          prompt: 'Select ALL the sign-ins that are real multi-factor authentication.',
          options: [
            { id: 'a', text: 'A password, then a code from your phone app' },
            { id: 'b', text: 'A password, then the name of your first pet', feedback: 'Both are things you know. Two of the same kind is not multi-factor.' },
            { id: 'c', text: 'A security key you plug in, then your PIN' },
            { id: 'd', text: 'Your fingerprint, then a password' },
            { id: 'e', text: 'Two different passwords', feedback: 'Still only something you know, twice.' },
          ],
          correct: ['a', 'c', 'd'],
          explanation: 'Multi-factor means different kinds: know plus have, have plus know, or are plus know.',
        },
        {
          id: 'q4', type: 'choice', style: 'code-reading',
          prompt: 'What is wrong with this check?',
          code: 'function mayEdit(request, sessions) {\n  const session = sessions[request.cookies.sid];\n  if (session === undefined) return false;\n  return request.body.role === "admin";\n}',
          options: [
            { id: 'a', text: 'It trusts the role the request sends. Anyone who is signed in can send role "admin".' },
            { id: 'b', text: 'Nothing. It checks the session first.', feedback: 'Finding the session is right. But then it ignores the session and believes the body.' },
            { id: 'c', text: 'It should check the role before the session.', feedback: 'The order is fine. The real bug is where the role comes from.' },
          ],
          correct: ['a'],
          explanation: 'Look up the role from the user id in the session record, in the server\'s own data. Never from the request.',
        },
        {
          id: 'q5', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? Write each printed line, separated by a space.',
          code: 'const sessions = { "s-1": { userId: "bo" } };\nconst rules = { bo: ["read"] };\nfunction decide(sid, action) {\n  const session = sessions[sid];\n  if (session === undefined) return 401;\n  if (!rules[session.userId].includes(action)) return 403;\n  return 200;\n}\nconsole.log(decide("s-1", "write"));\nconsole.log(decide("s-9", "read"));',
          accept: ['403 401'],
          explanation: 'Bo is known but may not write: 403. The id s-9 is not in the list, so nobody knows who is asking: 401.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept',
          prompt: 'A server replies 401 Unauthorized. What does that really mean?',
          options: [
            { id: 'a', text: 'We do not know who you are: sign in first.' },
            { id: 'b', text: 'We know who you are, and you are not allowed.', feedback: 'That is 403 Forbidden. The name of 401 is misleading: it really means "not authenticated".' },
            { id: 'c', text: 'The server is broken.', feedback: 'Server failures are 5xx codes. 4xx codes say something about the request.' },
          ],
          correct: ['a'],
          explanation: 'Despite its name, 401 is about authentication. 403 is about authorization.',
        },
      ],
    },
  ],
  masteryRequires: ['decide-lab', 'authn-authz-check'],
};

/* ================================================================== */
/* sec.password-hashing                                                 */
/* ================================================================== */

const passwordHashing: Lesson = {
  estimatedMinutes: 45,
  objectives: [
    { id: 'o1', text: 'Explain why passwords must never be stored as plain text or with encryption that can be undone.' },
    { id: 'o2', text: 'Describe how a salt makes equal passwords look different, and what a salt does not do.' },
    { id: 'o3', text: 'Choose a slow password hash (Argon2id, scrypt, bcrypt or PBKDF2) and explain its work factor.' },
    { id: 'o4', text: 'Check a password by hashing the attempt with the stored salt and comparing the results.' },
  ],
  newTerms: [
    { term: 'database', plain: 'A program that stores an app\'s data, such as every user\'s record, so it can be found again later.', concept: 'database' },
    { term: 'hash function', plain: 'A one-way recipe that turns any input into a fixed-length scramble. Going forwards is easy. Going back to the input is not possible.', concept: 'hashing' },
    { term: 'hash', plain: 'The scramble that a hash function makes. The same input always gives the same hash.' },
    { term: 'encryption', plain: 'Locking data with a key. Anyone who has the key can unlock it and get the original back.' },
    { term: 'SHA-256', plain: 'A fast hash function, built for checking that files and messages have not changed. MD5 is an older one. Both are far too fast for passwords.', concept: 'checksum' },
    { term: 'salt', plain: 'A random value made for each password and stored next to its hash. It is mixed in before hashing, so equal passwords get different hashes.' },
    { term: 'rainbow table', plain: 'A huge ready-made list of common passwords and their hashes. It only works against hashes made without a salt.' },
    { term: 'work factor', plain: 'A setting that says how much work one hash takes, in time or memory. Raise it, and every guess costs more.' },
    { term: 'Argon2id', plain: 'A modern, slow password hash function. It needs a lot of memory as well as time, which makes guessing on graphics cards expensive.' },
    { term: 'bcrypt', plain: 'An older slow password hash function, still widely used. It only reads the first 72 bytes of a password.' },
    { term: 'pepper', plain: 'One extra secret mixed into every password hash. It is kept outside the database, so a stolen database alone is not enough.' },
    { term: 'await', plain: 'A word placed before slow work, such as hashing, so the code waits for the result before it goes on.', concept: 'async-await' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Hashing is like a meat grinder',
      intro: 'Put a steak into a grinder and you get mince. Anyone can make mince from a steak. Nobody can turn the mince back into the steak. A password hash works the same way.',
      pairs: [
        { icon: '🥩', everyday: 'A steak goes into the grinder', idea: 'A password goes into a [[hash function]]' },
        { icon: '⚙️', everyday: 'Out comes mince', idea: 'Out comes a [[hash]]: a fixed-length scramble' },
        { icon: '🚫', everyday: 'Nobody can rebuild the steak from the mince', idea: 'Nobody can turn a hash back into the password' },
        { icon: '🧂', everyday: 'Each person\'s steak gets its own pinch of a different spice mix first', idea: 'Each password gets its own [[salt]], so equal passwords give different hashes' },
        { icon: '🔍', everyday: 'To check a steak, grind it the same way and compare the mince', idea: 'To check a password, hash the attempt with the same salt and compare' },
      ],
      limits: 'Mince does not stop someone grinding every steak they can think of and comparing. A thief does exactly that with password guesses. That is why password hashes must also be slow.',
    },
    {
      kind: 'text',
      heading: 'Why not just store the password?',
      body: 'To check a password at sign-in, the server must keep something for each user. The question is what.\n\n**Plain text** is the worst choice. A [[database]] can leak: through a bug, a stolen backup or a careless copy. Many people use the same password on several sites. One leak then opens their email, their bank and more.\n\n**[[encryption|Encryption]]** is not much better. Encrypted passwords can be unlocked with the key. The key has to live where the server can reach it, so a thief who gets in can often take it too.',
    },
    {
      kind: 'text',
      heading: 'One-way, then compare',
      body: 'A [[hash function]] is one-way. It turns a password into a [[hash]], and nobody can run it backwards. The same input always gives the same hash.\n\nSo the server never needs the password again. At sign-up, it stores the hash. At sign-in, it hashes the typed attempt in the same way and compares. If the two hashes match, the password was right.',
    },
    {
      kind: 'text',
      heading: 'Fast hashes are the wrong tool',
      body: 'Hash functions such as [[SHA-256]] and MD5 are built to be fast. That is great for checking files, and terrible for passwords.\n\nA thief with a stolen database cannot reverse the hashes. Instead, they guess: hash a likely password, compare, repeat. A single graphics card can make billions of fast hashes per second. Many real passwords fall within hours.',
    },
    {
      kind: 'trace',
      heading: 'How long does guessing take?',
      intro: 'Count every password made of 8 lowercase letters. Then work out how long trying them all takes at two speeds. The speeds are examples, but the gap between fast and slow hashes really is roughly this large.',
      code: 'const choices = Math.pow(26, 8);  // every password of 8 lowercase letters\nconsole.log(choices);\nconst fast = 10000000000;         // fast hash: 10 billion guesses per second\nconst slow = 10000;               // slow password hash: 10 thousand per second\nconsole.log(Math.round(choices / fast));\nconst days = choices / slow / 60 / 60 / 24;\nconsole.log(Math.round(days));',
      steps: [
        { line: 1, say: '26 letters in each of 8 places: 26 times itself 8 times.', vars: { choices: '208827064576' } },
        { line: 2, say: 'About 209 billion possible passwords.', vars: { choices: '208827064576' }, out: '208827064576' },
        { line: 3, say: 'A fast hash, such as SHA-256, on a graphics card.', vars: { choices: '208827064576', fast: '10000000000' } },
        { line: 4, say: 'A slow password hash, tuned on purpose.', vars: { choices: '208827064576', fast: '10000000000', slow: '10000' } },
        { line: 5, say: 'With the fast hash, trying every single one takes about 21 seconds.', vars: { choices: '208827064576', fast: '10000000000', slow: '10000' }, out: '21' },
        { line: 6, say: 'With the slow hash: divide by guesses per second, then turn seconds into days.', vars: { choices: '208827064576', fast: '10000000000', slow: '10000', days: '241.698...' } },
        { line: 7, say: 'About 242 days for the same list. The slow hash turns seconds into most of a year.', vars: { choices: '208827064576', fast: '10000000000', slow: '10000', days: '241.698...' }, out: '242' },
      ],
    },
    {
      kind: 'text',
      heading: 'Salt: different hashes for equal passwords',
      body: 'Without a salt, two users with the password "sunshine" get the same hash. A thief spots that at once. Worse, they can use a [[rainbow table]]: a ready-made list of common passwords and their hashes.\n\nA [[salt]] fixes both. The server makes a new random salt for every password, mixes it in, and stores it next to the hash. Equal passwords now give different hashes. Ready-made lists are useless, so each hash must be attacked on its own.\n\nThe salt is not secret, and it does not make a single guess any slower. That is the job of the [[work factor]].',
    },
    {
      kind: 'trace',
      heading: 'One password, two salts',
      intro: 'This toy hash shows the idea. It is not safe for real passwords: it is fast and short.',
      code: `function toyHash(text) {
  let h = 7;
  for (const letter of text) {
    h = (h * 31 + letter.charCodeAt(0)) % 1000000;
  }
  return h;
}
console.log(toyHash("sunshine"));
console.log(toyHash("sunshine"));
console.log(toyHash("x9" + "sunshine"));
console.log(toyHash("k3" + "sunshine"));`,
      steps: [
        { line: 1, say: 'A function that stirs a text into one number. You do not have to follow the sum.' },
        { line: 4, say: '`charCodeAt(0)` gives the number that the computer uses for a letter. Each letter changes the result a little more.' },
        { line: 8, say: 'Ada has the password "sunshine".', out: '429734' },
        { line: 9, say: 'Bo has the same password, so he gets the same hash. A thief sees at once that the two are equal.', out: '429734' },
        { line: 10, say: 'Now Ada gets a salt of her own, x9. It is put in front of the password before hashing.', out: '447911' },
        { line: 11, say: 'Bo gets the salt k3. It is the same password, but the hash is completely different.', out: '134542' },
      ],
    },
    {
      kind: 'code',
      heading: 'Salt and hash, stored together',
      language: 'js',
      code: `const record = "x9" + ":" + 447911;   // the salt, a colon, the hash
console.log(record);                   // x9:447911

const parts = record.split(":");       // cut the text at the colon
console.log(parts[0]);                 // x9, the salt
console.log(parts[1]);                 // 447911, the hash (a text now)`,
      caption: 'At sign-in, the server needs the same salt again. So it is kept in front of the hash. `split` takes the two apart. Real hash strings work the same way, with `$` between the parts.',
    },
    {
      kind: 'text',
      heading: 'Slow on purpose: the work factor',
      body: 'Password hash functions are slow on purpose. Their [[work factor]] sets how much work one hash takes. Choose it so one hash takes a noticeable fraction of a second on your server. One sign-in hardly notices, but billions of guesses become hopeless.\n\nCurrent expert guidance ranks the choices like this:',
    },
    {
      kind: 'steps',
      heading: 'Which password hash to use',
      steps: [
        { title: 'Argon2id: the first choice', detail: '[[Argon2id]] needs memory as well as time. A common minimum is 19 MiB of memory, 2 passes and 1 thread. Use more memory if your server can afford it.' },
        { title: 'scrypt: when Argon2id is not available', detail: 'Also needs lots of memory. A common minimum is a cost of 2^17 (131072), a block size of 8 and a parallelism of 1.' },
        { title: 'bcrypt: for older systems', detail: '[[bcrypt]] uses a cost number of 10 or more. Each step up doubles the work. It only reads the first 72 bytes of a password.' },
        { title: 'PBKDF2: when the rules demand it', detail: 'Some government rules (FIPS-140) only allow certain approved methods. Then use PBKDF2 with SHA-256 and at least 600,000 rounds.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Let a library do it',
      body: 'Never write your own password hashing. A well-tested library makes the salt, applies the work factor and compares safely. Here is the shape of the argon2 package for JavaScript. Each call is slow on purpose, so the code uses [[await]] to wait for the result.',
    },
    {
      kind: 'code',
      heading: 'Hashing and checking with a library',
      language: 'js',
      code: '// Sign-up: hash the new password with Argon2id and a fresh salt.\nconst stored = await argon2.hash(password, { type: argon2.argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 });\n// Save stored in the user\'s record. It already includes the salt and the settings.\n\n// Sign-in: hash the attempt with the stored salt and settings, then compare.\nconst ok = await argon2.verify(stored, attempt);  // true or false',
      caption: 'memoryCost is in KiB, so 19456 is 19 MiB. timeCost is the number of passes. You never handle the salt yourself.',
    },
    {
      kind: 'code',
      heading: 'What the stored string looks like',
      language: 'text',
      code: '$argon2id$v=19$m=19456,t=2,p=1$c29tZXNhbHQxMjM0NTY$4mY…  (one long line, shortened here)\n\nargon2id         the method\nv=19             the version of Argon2\nm=19456,t=2,p=1  memory in KiB, passes, threads\nc29tZXNhbHQ…     the salt\n4mY…             the hash itself',
      caption: 'Everything verify needs is inside the string: the method, the settings and the salt. A bcrypt string is similar: $2b$12$, then the salt and the hash.',
    },
    {
      kind: 'sequence',
      heading: 'Sign-up, sign-in, and a stolen database',
      intro: 'Follow Ada\'s password from sign-up to sign-in. Then see what a thief gets.',
      lanes: [
        { id: 'browser', label: 'Browser', icon: '🖥️', sub: 'Ada types here' },
        { id: 'server', label: 'Server', icon: '🗄️', sub: 'runs the password library' },
        { id: 'db', label: 'Database', icon: '💾', sub: 'user records' },
        { id: 'thief', label: 'Thief', icon: '😈', sub: 'later steals a copy' },
      ],
      steps: [
        { from: 'browser', to: 'server', label: 'Sign up: ada + "correct horse"', note: 'Ada picks a password. It travels once, over a private connection.' },
        { from: 'server', label: 'New random salt, then Argon2id', note: 'The library makes a fresh salt and hashes the password with it. This takes a noticeable fraction of a second.' },
        { from: 'server', to: 'db', label: 'Save $argon2id$…', note: 'Only the hash string is stored, with its salt and settings. The server forgets the password itself.' },
        { from: 'browser', to: 'server', label: 'Sign in: ada + "correct horse"', note: 'A week later, Ada signs in.' },
        { from: 'server', to: 'db', label: 'Read Ada\'s hash string', note: 'The server fetches the stored string.' },
        { from: 'server', label: 'Hash the attempt with the same salt', note: 'verify reads the salt and settings from the string, hashes the attempt, and compares in constant time.', tone: 'good' },
        { from: 'server', to: 'browser', label: 'Signed in', note: 'The hashes match, so the password was right.', tone: 'good' },
        { from: 'thief', to: 'db', label: 'Copy every record', note: 'Months later, an attacker steals a copy of the database.', tone: 'bad' },
        { from: 'thief', label: 'Guess, hash, compare…', note: 'The hashes cannot be reversed. Each guess costs the full work factor, and each salt must be attacked on its own.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Keeping it strong over time',
      body: '- **Raise the work factor** as computers get faster. Review it every year or two.\n- **Rehash at the next sign-in.** Old hashes keep their old settings. At sign-in, the password is in hand for a moment. Check it, hash it again with the new settings, and save the new string. The argon2 package has needsRehash to tell you when.\n- **Compare in constant time.** A normal comparison stops at the first difference, so its timing can leak hints. Libraries compare every character, every time.\n- **Add a [[pepper]], if you like.** It is one extra secret, kept outside the database, such as in a separate secrets store.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'A salted fast hash is still a fast hash',
      body: 'Adding a salt to SHA-256 stops ready-made lists, but each guess still costs almost nothing. A graphics card still tries billions per second. Use a password hash with a work factor: Argon2id, scrypt, bcrypt or PBKDF2.',
    },
    {
      kind: 'summary',
      points: [
        'Never store passwords as plain text or with encryption. Store a slow, salted hash.',
        'A hash is one-way. To check a password, hash the attempt in the same way and compare.',
        'A unique random salt per password makes equal passwords look different, and defeats ready-made lists. It does not slow a guess.',
        'The work factor makes every guess slow. Prefer Argon2id, and raise the factor over time.',
        'Let a well-tested library make the salt, store the settings and compare.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Hashing passwords with SHA-256 or MD5.', why: 'They are fast, so a stolen copy can be tested at billions of guesses per second.', fix: 'Use Argon2id, scrypt, bcrypt or PBKDF2 with a proper work factor.' },
    { mistake: 'Using one salt for every user, or no salt at all.', why: 'Equal passwords then share a hash, and one guess can be checked against everyone at once.', fix: 'Let the library make a new random salt for every password.' },
    { mistake: 'Ignoring bcrypt\'s 72-byte limit.', why: 'bcrypt only reads the first 72 bytes. Letters with accents and emoji take several bytes each, so long passwords lose their ends.', fix: 'Prefer Argon2id. If you keep bcrypt, limit passwords to 72 bytes and tell users.' },
  ],
  realWorld: [
    'When a big site leaks its user records, the first question is how the passwords were stored. Plain text or fast hashes make the news much worse.',
    'Web frameworks include ready-made password helpers. Django uses PBKDF2 by default, and Laravel uses bcrypt.',
    'Password managers create long random passwords. Even with a fast hash, nobody could guess those in a lifetime.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'salt-lab',
      title: 'Salt and Check',
      brief: 'Store passwords with a salt, then check sign-ins against the stored record. The hash here is a toy made for this lab: it is NOT secure, and real apps use Argon2id through a library.',
      difficulty: 2,
      xp: 140,
      hints: [
        'In makeRecord: `return salt + ":" + toyHash(salt + password);`',
        'In checkPassword: `const parts = record.split(":");` gives the salt in parts[0] and the stored hash in parts[1].',
        'Hash `parts[0] + attempt`, and compare the result with parts[1] using `===`.',
      ],
      starterCode: '// A TOY hash function, for this lab only. It is NOT secure and NOT slow.\n// Real apps use Argon2id or bcrypt through a library.\n// The same text always gives the same result.\nfunction toyHash(text) {\n  let h = 7;\n  for (let i = 0; i < text.length; i++) {\n    h = (h * 31 + text.charCodeAt(i)) % 1000000007;\n  }\n  return "h" + h;\n}\n\n// 1. makeRecord(password, salt): give back salt + ":" + toyHash(salt + password).\n//    A real library makes the salt itself, from a secure random source.\n//    Here the tests pass the salt in, so the results can be checked.\n// 2. checkPassword(record, attempt): a record looks like "x9:h123456".\n//    Split it at ":" to get the salt and the stored hash.\n//    Hash salt + attempt. Give back true only if it equals the stored hash.\n\nfunction makeRecord(password, salt) {\n  return toyHash(password); // no salt yet: fix this\n}\n\nfunction checkPassword(record, attempt) {\n  return toyHash(attempt) === record; // fix this too\n}\n\nconst ada = makeRecord("sunshine", "x9");\nconst bo = makeRecord("sunshine", "k3");\nconsole.log(ada, bo);\nconsole.log(checkPassword(ada, "sunshine"));\n',
      tests: [
        beCheck('t1', 'The record starts with the salt and a colon', 'const r = makeRecord("sunshine", "x9"); must(String(r).startsWith("x9:"), "The record is " + show(r) + ". It should start with x9:");'),
        beCheck('t2', 'The same password with two different salts gives two different records', 'const a = makeRecord("sunshine", "x9"); const b = makeRecord("sunshine", "k3"); must(a !== undefined, "makeRecord gave back undefined. Is there a return?"); must(a !== b, "Both records are " + show(a) + ".");'),
        beCheck('t3', 'The hash part is toyHash of the salt followed by the password', 'gave("makeRecord(\\"abc\\", \\"s1\\")", makeRecord("abc", "s1"), "s1:" + toyHash("s1abc"));'),
        beCheck('t4', 'The record never contains the password itself', 'const r = makeRecord("sunshine", "x9"); must(!String(r).includes("sunshine"), "Anybody can read the password in the record " + show(r) + ".");'),
        beCheck('t5', 'The right password is accepted, and a wrong one is refused', 'const r = makeRecord("sunshine", "x9"); gave("With the right password, checkPassword", checkPassword(r, "sunshine"), true); gave("With a wrong password, checkPassword", checkPassword(r, "sunshine!"), false);'),
        beCheck('t6', 'The check uses the salt stored in the record', 'const r = "q1:" + toyHash("q1moon"); gave("For a record with the salt q1 and the right password, checkPassword", checkPassword(r, "moon"), true); gave("For a record with the salt q1 and a wrong password, checkPassword", checkPassword(r, "sun"), false);'),
      ],
      solution: 'function toyHash(text) {\n  let h = 7;\n  for (let i = 0; i < text.length; i++) {\n    h = (h * 31 + text.charCodeAt(i)) % 1000000007;\n  }\n  return "h" + h;\n}\n\nfunction makeRecord(password, salt) {\n  return salt + ":" + toyHash(salt + password);\n}\n\nfunction checkPassword(record, attempt) {\n  const parts = record.split(":");\n  const salt = parts[0];\n  const storedHash = parts[1];\n  return toyHash(salt + attempt) === storedHash;\n}\n\nconst ada = makeRecord("sunshine", "x9");\nconst bo = makeRecord("sunshine", "k3");\nconsole.log(ada, bo);\nconsole.log(checkPassword(ada, "sunshine"));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'hashing-check',
      title: 'Grinder Check',
      brief: 'Choose safe storage, and say what salts and work factors really do.',
      difficulty: 2,
      xp: 110,
      passThreshold: 0.8,
      hints: ['A salt makes equal passwords look different. The work factor makes each guess slow.', 'A hash can only be checked by hashing again, never by reversing it.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'concept',
          prompt: 'Which way of storing passwords is safe?',
          options: [
            { id: 'a', text: 'An Argon2id string, with its own random salt, for each user' },
            { id: 'b', text: 'Each password locked with one secret key', feedback: 'Encryption can be undone. Whoever gets the key unlocks every password at once.' },
            { id: 'c', text: 'The SHA-256 hash of each password', feedback: 'One-way, but far too fast: billions of guesses per second.' },
            { id: 'd', text: 'The passwords themselves, in a well-protected database', feedback: 'Well-protected databases still leak, and people reuse passwords.' },
          ],
          correct: ['a'],
          explanation: 'A slow, salted password hash such as Argon2id is the only safe choice here.',
        },
        {
          id: 'q2', type: 'choice', style: 'concept',
          prompt: 'Select ALL the things a salt does.',
          options: [
            { id: 'a', text: 'Makes two equal passwords get different hashes' },
            { id: 'b', text: 'Makes ready-made lists of hashes useless' },
            { id: 'c', text: 'Makes each single guess slower', feedback: 'No. That is the work factor. Hashing with a salt costs the same as without one.' },
            { id: 'd', text: 'Must be kept secret, like a password', feedback: 'The salt is stored right next to the hash. It works without being secret.' },
          ],
          correct: ['a', 'b'],
          explanation: 'Salts stop shared hashes and ready-made lists. Slowness comes from the work factor.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'Ada signs in. How does the server check her password?',
          options: [
            { id: 'a', text: 'It hashes the attempt with the salt and settings from her stored string, then compares.' },
            { id: 'b', text: 'It turns the stored hash back into the password and compares.', feedback: 'A hash is one-way. Nobody can turn it back.' },
            { id: 'c', text: 'It hashes the attempt with a brand-new salt and compares.', feedback: 'A new salt gives a different hash, so it would never match.' },
          ],
          correct: ['a'],
          explanation: 'Same input, same salt, same settings: same hash. That is how verify works.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'Your team raises Argon2id\'s memory setting. What happens to the hashes already stored?',
          options: [
            { id: 'a', text: 'They keep working with their old settings. Each is hashed again with the new settings when that user next signs in.' },
            { id: 'b', text: 'They all stop working at once.', feedback: 'Each string records its own settings, so verify still works.' },
            { id: 'c', text: 'A job hashes every stored password again tonight.', feedback: 'Hashing again needs the password itself, which the server only has at sign-in.' },
          ],
          correct: ['a'],
          explanation: 'The stored string carries its own settings. Upgrade each one at the next successful sign-in.',
        },
        {
          id: 'q5', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? It works out how many seconds it takes to try every 4-digit PIN.',
          code: 'const choices = 10000;     // every 4-digit PIN, 0000 to 9999\nconst perSecond = 100;     // a slow hash allows 100 guesses per second\nconsole.log(choices / perSecond);',
          accept: ['100'],
          explanation: '10000 guesses at 100 per second take 100 seconds. Short secrets fall fast even with a slow hash, which is why length matters too.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'A site uses bcrypt, and its library quietly ignores extra bytes, as many do. Two passwords share the same first 72 bytes and differ only after that. What happens?',
          options: [
            { id: 'a', text: 'Both passwords work for the account.' },
            { id: 'b', text: 'Only the exact password works.', feedback: 'bcrypt only reads the first 72 bytes, so it never sees the difference.' },
            { id: 'c', text: 'Neither password works.', feedback: 'Both give the same hash, so both are accepted.' },
          ],
          correct: ['a'],
          explanation: 'Everything after byte 72 is ignored. Prefer Argon2id, or limit passwords to 72 bytes.',
        },
      ],
    },
  ],
  masteryRequires: ['salt-lab', 'hashing-check'],
};

/* ================================================================== */
/* sec.cookies-sessions                                                 */
/* ================================================================== */

const cookiesSessions: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Read a Set-Cookie header and say which attack each attribute stops.' },
    { id: 'o2', text: 'Explain session fixation, and fix it by making a new session id at sign-in.' },
    { id: 'o3', text: 'Choose idle and absolute timeouts, and say when every session of a user must end.' },
    { id: 'o4', text: 'Explain how a session is hijacked, and which layers make a stolen id less useful.' },
  ],
  newTerms: [
    { term: 'HTTPS', plain: 'The private, locked version of HTTP. Nobody on the network in between can read or change the messages.', concept: 'tls' },
    { term: 'secure random generator', plain: 'A source of random numbers that attackers cannot predict, such as crypto.randomBytes. Math.random is not one.' },
    { term: 'session fixation', plain: 'An attack where someone plants a session id they know in your browser, waits for you to sign in, then uses the same id.', concept: 'session-attacks' },
    { term: 'session hijacking', plain: 'Stealing someone\'s live session id, for example from a cookie, and using it to act as them.', concept: 'session-attacks' },
    { term: 'XSS', plain: 'Cross-site scripting: an attacker gets their own script to run inside a page on your site. It can read anything the page can.', concept: 'xss' },
    { term: 'CSRF', plain: 'Cross-site request forgery: another site makes your browser send a request to your site, with your cookies attached.', concept: 'csrf' },
    { term: 'idle timeout', plain: 'Ending a session after a stretch with no requests, such as 30 minutes.' },
    { term: 'absolute timeout', plain: 'Ending a session a fixed time after sign-in, such as 8 hours, however busy it has been.' },
    { term: '__Host- prefix', plain: 'A cookie name that starts with __Host-. The browser only accepts such a cookie with Secure, Path=/ and no Domain.' },
    { term: 're-authentication', plain: 'Asking for the password, or a second factor, again before a risky action, even inside a live session.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Session safety is like a careful hotel desk',
      intro: 'You met the hotel key card picture in the sessions lesson. Now look at what a careful front desk does to keep those cards safe.',
      pairs: [
        { icon: '🔑', everyday: 'The desk codes a brand-new card for each guest, never one a stranger handed in', idea: 'A new session id at every sign-in stops [[session fixation]]' },
        { icon: '🎲', everyday: 'Card codes are random, not room numbers', idea: 'Session ids come from a [[secure random generator]]' },
        { icon: '⏰', everyday: 'A card stops working at checkout, or after days unused', idea: '[[absolute timeout|Absolute]] and [[idle timeout|idle]] timeouts' },
        { icon: '🧾', everyday: 'At checkout, the desk cancels the card in its own system', idea: 'Signing out deletes the session on the server' },
        { icon: '🔐', everyday: 'The card only opens this hotel\'s doors, and stays in a sleeve', idea: 'Cookie settings: Secure, HttpOnly, SameSite and the [[__Host- prefix]]' },
      ],
      limits: 'A guest notices when a card goes missing. Nobody notices a copied cookie. It works from anywhere in the world, at the same time as the real one.',
    },
    {
      kind: 'text',
      heading: 'Three ways to take over a session',
      body: 'Whoever holds a live session id is that user, as far as the server can tell. So attackers try three things:\n\n- **Guess** an id. Long random ids make this hopeless.\n- **Plant** an id they already know, before the user signs in. That is [[session fixation]].\n- **Steal** the id from a cookie, a network or a careless record. That is [[session hijacking]].\n\nEach defence in this lesson blocks one or more of these.',
    },
    {
      kind: 'code',
      heading: 'A well-protected session cookie',
      language: 'http',
      code: 'Set-Cookie: __Host-sid=Xq3v9bTn0yKp4LwzR8eUc1sHmA6dJf2g; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=28800',
      caption: 'One cookie, six protections. Max-Age=28800 is 8 hours, in seconds. The end times that really count are kept on the server.',
    },
    {
      kind: 'steps',
      heading: 'What each part does',
      steps: [
        { title: '__Host- prefix', detail: 'The browser refuses this cookie unless it is Secure, has Path=/ and has no Domain. A sub-site, or a page on plain HTTP, cannot plant or overwrite it.' },
        { title: 'Secure', detail: 'Sent only over [[HTTPS]]. Someone on the same café Wi-Fi cannot read it from the network.' },
        { title: 'HttpOnly', detail: 'Page scripts cannot read it. An [[XSS]] script cannot copy the id and send it away.' },
        { title: 'SameSite=Lax', detail: 'Not sent when another site starts a request in the background, or sends a form that changes data on yours. Still sent when someone follows a normal link. That blocks most [[CSRF]].' },
        { title: 'Path=/', detail: 'Sent for every address on the site. The __Host- prefix requires exactly this.' },
        { title: 'Max-Age', detail: 'Keep it short. Here it is 8 hours, so even a forgotten cookie is gone by the evening.' },
      ],
    },
    {
      kind: 'text',
      heading: 'The id itself',
      body: 'The session id must be impossible to guess. Make it from at least 16 random bytes, taken from a [[secure random generator]]. A byte is 8 bits, so that is 128 bits. There are far too many possible ids to try them all. Many servers use 32 bytes.\n\nNever build it from the user\'s number, the time or Math.random. Those can be predicted.\n\nKeep the id out of addresses, such as /orders?sid=…. Addresses are saved in browser history and in server records. With loose settings, they can even be passed on to other sites when you follow a link.',
    },
    {
      kind: 'sequence',
      heading: 'Session fixation, then the fix',
      intro: 'Watch an attacker plant an id, then watch a careful server make the planted id worthless.',
      lanes: [
        { id: 'attacker', label: 'Attacker', icon: '😈', sub: 'knows one id' },
        { id: 'victim', label: 'Ada\'s browser', icon: '🖥️', sub: 'the victim' },
        { id: 'server', label: 'Server', icon: '🗄️', sub: 'keeps the session list' },
      ],
      steps: [
        { from: 'attacker', to: 'server', label: 'Visit the site', note: 'The attacker opens the site and gets a session id for a visitor who has not signed in: sid=abc.' },
        { from: 'attacker', to: 'victim', label: 'A link that sets sid=abc', note: 'The attacker gets sid=abc into Ada\'s browser. For example, through a site that accepts session ids in the address.', tone: 'bad' },
        { from: 'victim', to: 'server', label: 'Sign in (Cookie: sid=abc)', note: 'Ada signs in. Her browser sends the planted id.' },
        { from: 'server', label: 'Careless: marks abc as Ada', note: 'This server keeps the same id, and just notes that abc is now Ada.', tone: 'bad' },
        { from: 'attacker', to: 'server', label: 'Cookie: sid=abc', note: 'The attacker sends the id they planted.', tone: 'bad' },
        { from: 'server', to: 'attacker', label: 'Ada\'s account', note: 'The attacker is in, without ever seeing a password.', tone: 'bad' },
        { from: 'server', label: 'Careful: delete abc, make a new id', note: 'A careful server throws the old id away at sign-in, and makes a fresh random one.', tone: 'good' },
        { from: 'server', to: 'victim', label: 'Set-Cookie: __Host-sid=Xq3v…', note: 'Only Ada\'s browser gets the new id.', tone: 'good' },
        { from: 'attacker', to: 'server', label: 'Cookie: sid=abc', note: 'The attacker tries the planted id again.' },
        { from: 'server', to: 'attacker', label: '401: please sign in', note: 'abc no longer exists. The planted id is worthless.', tone: 'good' },
      ],
    },
    {
      kind: 'text',
      heading: 'When sessions end',
      body: 'Every session needs two clocks, kept on the server:\n\n- An **[[idle timeout]]** ends it after a quiet stretch. For example, 15 to 30 minutes for an ordinary site, and just a few minutes for a bank.\n- An **[[absolute timeout]]** ends it a fixed time after sign-in, such as 8 hours, even if the user is busy.\n\nAlso end sessions on the server at these moments:\n\n- **Sign-out**: delete the session, not just the cookie.\n- **Password change**: end every other session of that user.\n- **New rights**, such as becoming an admin: make a new id, just as at sign-in.',
    },
    {
      kind: 'trace',
      heading: 'Two clocks for one session',
      intro: 'All times are in minutes since sign-in. The session ends after 30 quiet minutes, or after 480 minutes (8 hours).',
      code: `const session = { startedAt: 0, lastSeen: 20 };
function isOver(now) {
  const quiet = now - session.lastSeen;
  const age = now - session.startedAt;
  return quiet >= 30 || age >= 480;
}
console.log(isOver(45));
console.log(isOver(55));
session.lastSeen = 470;
console.log(isOver(485));`,
      steps: [
        { line: 1, say: 'Ada signed in at 0. Her last click came at 20.', vars: { session: '{ startedAt: 0, lastSeen: 20 }' } },
        { line: 3, say: 'At 45, she has been quiet for 25 minutes.', vars: { session: '{ startedAt: 0, lastSeen: 20 }', now: '45', quiet: '25' } },
        { line: 4, say: 'The session is 45 minutes old.', vars: { session: '{ startedAt: 0, lastSeen: 20 }', now: '45', quiet: '25', age: '45' } },
        { line: 7, say: 'Both clocks are below their limits, so the session goes on.', vars: { session: '{ startedAt: 0, lastSeen: 20 }' }, out: 'false' },
        { line: 8, say: 'At 55, the quiet time is 35 minutes. The idle timeout ends the session.', vars: { session: '{ startedAt: 0, lastSeen: 20 }' }, out: 'true' },
        { line: 9, say: 'Now imagine a busy day instead: her last click came at 470.', vars: { session: '{ startedAt: 0, lastSeen: 470 }' } },
        { line: 10, say: 'At 485 she was quiet for only 15 minutes, but the session is over 480 minutes old. The absolute timeout ends it.', vars: { session: '{ startedAt: 0, lastSeen: 470 }' }, out: 'true' },
      ],
    },
    {
      kind: 'code',
      heading: 'Ending a session on the server',
      language: 'js',
      code: `const sessions = { abc: { userId: "ada" }, k81: { userId: "bo" } };

delete sessions["abc"];          // take this entry out of the object
console.log(sessions["abc"]);    // undefined: the id is worthless now
console.log(sessions["k81"]);    // { userId: "bo" }: Bo stays signed in`,
      caption: 'A copied cookie that still says abc finds nothing any more. Clearing the cookie in one browser would not achieve that.',
    },
    {
      kind: 'text',
      heading: 'Making a stolen session less useful',
      body: 'Even with every setting right, an id can still leak: a harmful program on a laptop, a shared computer, a bug. Layers limit the damage:\n\n- Use **HTTPS on every page**, so no request ever carries the cookie in the open.\n- Keep lifetimes **short**, so a stolen id soon dies.\n- Ask for **[[re-authentication]]** before risky actions, such as changing the email address, the password or payment details.\n- Show users their **signed-in devices**, and let them end any of those sessions.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Make a new id at sign-in, every time',
      body: 'The most common session bug is keeping the id the browser had before sign-in. It turns any planted id into a key to the account. At sign-in, delete the old session and create a fresh one with a new random id. Do the same whenever a user gains new rights.',
    },
    {
      kind: 'summary',
      points: [
        'A live session id is as good as a password, so attackers try to guess, plant or steal it.',
        'Session cookies should use the __Host- prefix, Secure, HttpOnly and SameSite=Lax or Strict, with a short lifetime.',
        'Make ids from at least 128 random bits, from a secure random generator. Never put them in addresses.',
        'Make a new id at sign-in and whenever rights change. That stops session fixation.',
        'Keep idle and absolute timeouts on the server. End sessions at sign-out and password change, and re-authenticate before risky actions.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Keeping the same session id after sign-in.', why: 'An attacker who planted that id is now signed in as the user.', fix: 'Delete the old session and create a new id at sign-in.' },
    { mistake: 'Making ids with Math.random, or from the user\'s number.', why: 'Those can be predicted, so an attacker can work out live ids.', fix: 'Use at least 16 bytes from a secure random generator.' },
    { mistake: 'Setting an end time on the cookie, but none on the server.', why: 'An attacker who copied the cookie can ignore Max-Age and keep sending it.', fix: 'Keep idle and absolute end times in the server\'s session record, and check them on every request.' },
  ],
  realWorld: [
    'Banks often sign you out after a few quiet minutes, and ask for your password again before you add a new payee.',
    'Email and social sites list your signed-in devices, so you can end the session on a lost phone.',
    'Changing your password on most big sites signs out every other device.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'front-desk',
      title: 'Warm-Up: At the Front Desk',
      brief: 'Write a safe cookie, check the two clocks, and sign somebody out.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `return "__Host-sid=" + id + "; Path=/; Secure; HttpOnly; SameSite=Lax";`.',
        'Job 2: the quiet time is `now - session.lastSeen`. The age is `now - session.startedAt`.',
        'Job 2, complete: `return now - session.lastSeen >= IDLE || now - session.startedAt >= ABSOLUTE;`.',
        'Job 3: `delete sessions[id];`.',
      ],
      starterCode: `const IDLE = 1800;       // 30 minutes, in seconds
const ABSOLUTE = 28800;  // 8 hours, in seconds

// 1. Repair this cookie. Its name should be __Host-sid, and after
//    the id it needs: Path=/  Secure  HttpOnly  SameSite=Lax
//    Put "; " between the parts.
function cookieFor(id) {
  return "sid=" + id;
}

// 2. session looks like { startedAt: 0, lastSeen: 600 }, in seconds.
//    Give back true if it was quiet for IDLE seconds or more,
//    or if it is ABSOLUTE seconds old or more. Otherwise false.
function isOver(session, now) {

}

// 3. Sign out: take the session with this id out of the list.
//    sessions looks like { abc: { userId: "ada" } }.
function signOut(sessions, id) {

}

// Try it:
console.log("Set-Cookie: " + cookieFor("Xq3v9b"));
console.log(isOver({ startedAt: 0, lastSeen: 600 }, 700));
`,
      tests: [
        beCheck('t1', 'The cookie is called __Host-sid and holds the id', 'const parts = String(cookieFor("Xq3v9b")).split(";").map((p) => p.trim()); same("The first part of the cookie", parts[0], "__Host-sid=Xq3v9b");'),
        beCheck('t2', 'The cookie has Path=/, Secure, HttpOnly and SameSite=Lax', 'const parts = String(cookieFor("Xq3v9b")).split(";").map((p) => p.trim()); for (const p of ["Path=/", "Secure", "HttpOnly", "SameSite=Lax"]) must(parts.includes(p), "The cookie has no part " + p + ". It is: " + cookieFor("Xq3v9b"));'),
        gives('t3', 'A busy, young session goes on', ['isOver({ startedAt: 0, lastSeen: 600 }, 700)', false]),
        gives('t4', 'After 30 quiet minutes the session is over', ['isOver({ startedAt: 0, lastSeen: 600 }, 2400)', true]),
        gives('t5', 'After 8 hours the session is over, even for a busy user', ['isOver({ startedAt: 0, lastSeen: 28790 }, 28800)', true]),
        beCheck('t6', 'signOut removes this session, and no other', 'const list = { abc: { userId: "ada" }, k81: { userId: "bo" } }; signOut(list, "abc"); must(list.abc === undefined, "The id abc still finds a session."); must(list.k81 !== undefined, "Bo was signed out too.");'),
      ],
      solution: `const IDLE = 1800;       // 30 minutes, in seconds
const ABSOLUTE = 28800;  // 8 hours, in seconds

function cookieFor(id) {
  return "__Host-sid=" + id + "; Path=/; Secure; HttpOnly; SameSite=Lax";
}

function isOver(session, now) {
  return now - session.lastSeen >= IDLE || now - session.startedAt >= ABSOLUTE;
}

function signOut(sessions, id) {
  delete sessions[id];
}

console.log("Set-Cookie: " + cookieFor("Xq3v9b"));
console.log(isOver({ startedAt: 0, lastSeen: 600 }, 700));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'debug',
      id: 'fixation-debug',
      title: 'The Sign-In That Kept the Key',
      brief: 'Strangers are getting into accounts without passwords. Find out why, and fix signIn so that every sign-in gets a fresh session id. This is a small model: the session list is a plain object.',
      difficulty: 3,
      xp: 160,
      hints: [
        'Look at what signIn does when the browser already sent an id that exists.',
        'At sign-in, the old id must stop working: `delete sessions[currentId];`',
        'Then always call newId(), whatever the browser sent.',
      ],
      ticket: {
        title: 'Strangers inside accounts, no passwords stolen',
        reporter: 'Security team',
        severity: 'critical',
        body: 'Three users found orders they never placed. Their passwords were not leaked. Each of them had clicked a link from an unknown sender just before signing in.',
      },
      evidence: [
        { label: 'Server records for one account', content: '09:02  visitor (no user)  sid=abc  from 203.0.113.9   (the attacker)\n09:15  sign in: ada       sid=abc  from 198.51.100.4  (Ada)\n09:16  orders page: ada   sid=abc  from 203.0.113.9   (the attacker)\n09:17  new order: ada     sid=abc  from 203.0.113.9   (the attacker)' },
        { label: 'Note from a teammate', content: 'signIn only makes a new id when the browser sends none, or an unknown one. If the id already exists, it is kept.' },
      ],
      buggyCode: '// The server\'s session list: session id -> { userId, startedAt, lastSeen }.\n// userId is null for a visitor who has not signed in yet. Times are in seconds.\nconst sessions = {\n  abc: { userId: null, startedAt: 100, lastSeen: 100 },\n};\n\n// A stand-in for a secure random generator. A real server would use\n// crypto.randomBytes(32). These ids are predictable, so the tests can check them.\nlet counter = 0;\nfunction newId() {\n  counter = counter + 1;\n  return "id-" + counter;\n}\n\n// signIn runs after the password has been checked.\n// currentId is the id the browser sent, or undefined if it sent none.\n// It gives back the id to put in the new cookie.\nfunction signIn(currentId, userId, now) {\n  let id = currentId;\n  if (sessions[id] === undefined) {\n    id = newId();\n  }\n  sessions[id] = { userId: userId, startedAt: now, lastSeen: now };\n  return id;\n}\n\nconst id = signIn("abc", "ada", 900);\nconsole.log(id, sessions[id]);\nconsole.log("abc still works:", sessions.abc !== undefined);\n',
      tests: [
        beCheck('t1', 'Signing in with a planted id gives back a different id', 'sessions.p1 = { userId: null, startedAt: 1, lastSeen: 1 }; const got = signIn("p1", "ada", 10); must(got !== undefined, "signIn gave back undefined. Is there a return?"); must(got !== "p1", "Ada signed in with the planted id p1, and kept it.");'),
        beCheck('t2', 'After sign-in, the planted id no longer finds a session', 'sessions.p2 = { userId: null, startedAt: 1, lastSeen: 1 }; signIn("p2", "ada", 10); must(sessions.p2 === undefined, "The planted id p2 still finds a session: " + show(sessions.p2) + ".");'),
        beCheck('t3', 'The new id belongs to the user who signed in, and starts now', 'const id = signIn(undefined, "bo", 20); must(sessions[id] !== undefined, "There is no session for the id " + show(id) + "."); same("The userId", sessions[id].userId, "bo"); same("startedAt", sessions[id].startedAt, 20);'),
        beCheck('t4', 'Two sign-ins give two different ids', 'const a = signIn(undefined, "cy", 30); const b = signIn(undefined, "cy", 31); must(a !== b, "Both sign-ins got the id " + show(a) + ".");'),
        beCheck('t5', 'A made-up id from the browser is not used either', 'const id = signIn("made-up", "dee", 40); must(id !== "made-up" && sessions["made-up"] === undefined, "The id \\"made-up\\", which the browser invented, was used.");'),
      ],
      rootCause: 'signIn reused the id the browser sent whenever that id already existed. So the attacker\'s planted visitor id, abc, became Ada\'s signed-in session, and the attacker still held it. The fix deletes any earlier session and always makes a new random id at sign-in.',
      solution: 'const sessions = {\n  abc: { userId: null, startedAt: 100, lastSeen: 100 },\n};\n\nlet counter = 0;\nfunction newId() {\n  counter = counter + 1;\n  return "id-" + counter;\n}\n\nfunction signIn(currentId, userId, now) {\n  if (currentId !== undefined) {\n    delete sessions[currentId]; // the old id must stop working\n  }\n  const id = newId(); // always a fresh id at sign-in\n  sessions[id] = { userId: userId, startedAt: now, lastSeen: now };\n  return id;\n}\n\nconst id = signIn("abc", "ada", 900);\nconsole.log(id, sessions[id]);\nconsole.log("abc still works:", sessions.abc !== undefined);\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'match',
      id: 'defence-match',
      title: 'Which Attack Does It Stop?',
      brief: 'Drop each defence onto the attack it blocks.',
      difficulty: 2,
      xp: 100,
      hints: [
        'HttpOnly is about page scripts. Secure is about the network.',
        'SameSite is about requests that other sites start.',
        'Some attacks are blocked by more than one defence.',
      ],
      targets: [
        { id: 'guess', label: 'Guessing a live id' },
        { id: 'plant', label: 'Planting a known id', detail: 'Session fixation' },
        { id: 'script', label: 'A script on the page copies the cookie', detail: 'XSS' },
        { id: 'network', label: 'Someone on the network reads it' },
        { id: 'othersite', label: 'Another site sends a request with your cookie', detail: 'CSRF' },
        { id: 'forever', label: 'A stolen id keeps working for months' },
      ],
      cards: [
        { id: 'c1', label: '128 random bits from a secure random generator', targetId: 'guess', wrongFeedback: 'Length and randomness are what make guessing hopeless.' },
        { id: 'c2', label: 'A new id at every sign-in', targetId: 'plant', wrongFeedback: 'A planted id is worthless if sign-in replaces it.' },
        { id: 'c3', label: 'The __Host- prefix', targetId: 'plant', wrongFeedback: 'It stops sub-sites and plain HTTP pages from planting or overwriting the cookie.' },
        { id: 'c4', label: 'HttpOnly', targetId: 'script', wrongFeedback: 'HttpOnly hides the cookie from page scripts.' },
        { id: 'c5', label: 'Secure, with HTTPS on every page', targetId: 'network', wrongFeedback: 'Secure keeps the cookie off connections that others could read.' },
        { id: 'c6', label: 'SameSite=Lax', targetId: 'othersite', wrongFeedback: 'SameSite decides whether requests that other sites start carry the cookie.' },
        { id: 'c7', label: 'Idle and absolute timeouts on the server', targetId: 'forever', wrongFeedback: 'End times kept on the server kill an old id, whoever holds it.' },
        { id: 'c8', label: 'Ending every other session when the password changes', targetId: 'forever', wrongFeedback: 'A password change should end any copy an attacker might still hold.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'session-cookie-check',
      title: 'Cookie Inspector',
      brief: 'Read Set-Cookie headers, and decide what a careful server does at sign-in, at password change and before risky actions.',
      difficulty: 3,
      xp: 120,
      passThreshold: 0.8,
      hints: ['__Host- means: Secure, Path=/ and no Domain.', 'The idle clock resets with each click. The absolute clock never does.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'A server sends this header. What does the browser do with it?',
          code: 'Set-Cookie: __Host-sid=Xq3v9b; Path=/; Secure; HttpOnly; Domain=shop.example',
          codeLanguage: 'http',
          options: [
            { id: 'a', text: 'It refuses the cookie, because a __Host- cookie must not have a Domain.' },
            { id: 'b', text: 'It keeps the cookie and sends it to shop.example and its sub-sites.', feedback: 'That is what Domain does for a normal cookie. The __Host- prefix forbids Domain, so the browser drops the cookie.' },
            { id: 'c', text: 'It keeps the cookie, but ignores the Domain part.', feedback: 'Browsers do not repair it. A __Host- cookie that breaks the rules is refused.' },
          ],
          correct: ['a'],
          explanation: 'A __Host- cookie must be Secure, have Path=/ and have no Domain. Otherwise the browser refuses it.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'Which Set-Cookie header is the best choice for a session cookie?',
          options: [
            { id: 'a', text: '__Host-sid=Xq3v9b; Path=/; Secure; HttpOnly; SameSite=Lax' },
            { id: 'b', text: 'sid=Xq3v9b; Path=/; SameSite=None', feedback: 'Not Secure, not HttpOnly, and sent with requests that every other site starts. Chrome and Edge even refuse SameSite=None without Secure.' },
            { id: 'c', text: 'sid=Xq3v9b; Secure; Max-Age=31536000', feedback: 'Page scripts can read it, and it lasts a whole year.' },
          ],
          correct: ['a'],
          explanation: 'The prefix, Secure, HttpOnly and SameSite together block planting, network reading, script reading and most CSRF.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'A visitor gets sid=abc. They sign in, and the server keeps sid=abc, now marked as their account. What does this allow?',
          options: [
            { id: 'a', text: 'Session fixation: anyone who knew abc before the sign-in is now signed in too.' },
            { id: 'b', text: 'CSRF', feedback: 'CSRF uses the victim\'s own browser. Here the attacker sends the known id from their own browser.' },
            { id: 'c', text: 'Nothing: the password was checked.', feedback: 'The check was fine. Keeping the old id hands the signed-in session to whoever planted it.' },
          ],
          correct: ['a'],
          explanation: 'Make a new id at sign-in. Then a planted id is worthless.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'The idle timeout is 30 minutes and the absolute timeout is 8 hours. Ada signs in at 09:00 and clicks something every few minutes, all day. When does her session end?',
          options: [
            { id: 'a', text: 'At 17:00' },
            { id: 'b', text: 'Never, while she keeps clicking', feedback: 'The idle clock keeps resetting, but the absolute clock does not.' },
            { id: 'c', text: 'At 09:30', feedback: 'The idle timeout only counts quiet time, and she clicks every few minutes.' },
          ],
          correct: ['a'],
          explanation: 'The absolute timeout ends every session 8 hours after sign-in, however busy it is.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'Ada changes her password. Select ALL the things the server should do.',
          options: [
            { id: 'a', text: 'End all of Ada\'s other sessions' },
            { id: 'b', text: 'Give her current session a new id' },
            { id: 'c', text: 'Leave every session as it is', feedback: 'A thief holding an old session would keep their access.' },
            { id: 'd', text: 'Only clear the cookie in her browser', feedback: 'Only the server can truly end sessions.' },
          ],
          correct: ['a', 'b'],
          explanation: 'A password change is a moment to cut off any copies an attacker holds, and to renew the current id.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'A signed-in user asks to change the email address on their account. What extra step is wise?',
          options: [
            { id: 'a', text: 'Ask for their password again before making the change.' },
            { id: 'b', text: 'Nothing: the session already proves who they are.', feedback: 'Then a stolen session would be enough to take over the account for good.' },
            { id: 'c', text: 'Make their session last longer.', feedback: 'Longer sessions only give a thief more time.' },
          ],
          correct: ['a'],
          explanation: 'Re-authentication before risky actions means a stolen session id alone cannot lock the real owner out.',
        },
      ],
    },
  ],
  masteryRequires: ['fixation-debug', 'session-cookie-check'],
};

/* ================================================================== */
/* sec.jwt                                                              */
/* ================================================================== */

const jwtSecurity: Lesson = {
  estimatedMinutes: 60,
  objectives: [
    { id: 'o1', text: 'Say what a JWT\'s signature proves, and why its payload must never hold secrets.' },
    { id: 'o2', text: 'Spot the classic checking mistakes: alg "none", algorithm confusion, decode without verify, and missing exp, iss or aud checks.' },
    { id: 'o3', text: 'Write checks that refuse a token with the wrong algorithm, issuer, audience or expiry.' },
    { id: 'o4', text: 'Choose expiry, refresh and storage settings that limit the harm of a stolen token.' },
  ],
  newTerms: [
    { term: 'JWT', plain: 'JSON Web Token: a short text pass in three parts, header.payload.signature. The payload holds facts about the user. The signature proves who made it.', concept: 'jwt' },
    { term: 'claim', plain: 'One fact in a JWT\'s payload. Examples: sub (who it is about), exp (when it ends), iss (who made it) and aud (which app it is for).' },
    { term: 'signature', plain: 'A code made from the header, the payload and a key. Change one character, and the signature no longer fits.' },
    { term: 'base64url', plain: 'A way to write data with letters, digits, - and _. Anyone can turn it back: it is a disguise, not a lock.' },
    { term: 'Unix time', plain: 'A moment written as seconds since 1 January 1970, UTC. 1767225600 is midnight at the start of 1 January 2026, UTC.', concept: 'dates' },
    { term: 'HS256', plain: 'A signing method that uses one shared secret, both to make signatures and to check them.' },
    { term: 'RS256', plain: 'A signing method with a pair of keys. A private key makes signatures. A public key, which anyone may see, checks them.' },
    { term: 'access token', plain: 'A short-lived pass, often a JWT, sent with each request. It usually lasts 5 to 15 minutes.', concept: 'auth-tokens' },
    { term: 'refresh token', plain: 'A longer-lived secret, used only to get a new access token. The server keeps a record of it, so it can be cancelled.', concept: 'auth-tokens' },
    { term: 'cancel list', plain: 'A list of tokens that were cancelled early, by their jti. The server refuses any token on it until it would have expired anyway.' },
    { term: 'localStorage', plain: 'Storage in the browser that keeps text for a site. Any script running on the page can read it.', concept: 'web-storage' },
    { term: 'XSS', plain: 'Cross-site scripting: an attacker gets their own script to run inside a page on your site. It can do anything the page can.', concept: 'xss' },
    { term: 'CSRF', plain: 'Cross-site request forgery: another site makes your browser send a request to your site, with your cookies attached.', concept: 'csrf' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Checking a JWT is like checking a concert wristband',
      intro: 'At a big concert, you swap your ticket for a wristband. Staff at every door check it without phoning the box office. Careful staff check several things, every time.',
      pairs: [
        { icon: '✨', everyday: 'A hologram that only the organiser can make', idea: 'The [[signature]]: it proves who made the token' },
        { icon: '📅', everyday: 'The date printed on the band', idea: 'exp: the token is only good before this [[Unix time]]' },
        { icon: '🏟️', everyday: 'The venue name: "Valid at Arena North"', idea: 'aud: which app the token was made for' },
        { icon: '🎫', everyday: 'The organiser\'s logo', idea: 'iss: who made the token' },
        { icon: '🚫', everyday: 'A band that says "no hologram needed"', idea: 'A token whose header says alg "none". Staff must refuse it.' },
      ],
      limits: 'Anyone can read a wristband, and anyone can read a JWT too. And a guard can cut a wristband off. A server cannot take back a JWT: it works until exp, unless the server keeps a list of cancelled ones.',
    },
    {
      kind: 'text',
      heading: 'Quick recap: three parts, all readable',
      body: 'A [[JWT]] is three pieces of text joined by dots: header.payload.signature. The header and the payload are JSON, written in [[base64url]]. Anyone who holds the token can read them, with no key at all.\n\nThe [[signature]] proves two things: who made the token, and that nobody has changed it since. It hides nothing. So never put passwords, secret codes or private details in a JWT.',
    },
    {
      kind: 'code',
      heading: 'A decoded token',
      language: 'text',
      code: 'header:    {"alg":"RS256","typ":"JWT"}\npayload:   {"iss":"https://login.shop.example",\n            "aud":"shop-orders",\n            "sub":"7",\n            "exp":1767226500,\n            "jti":"t-81f2"}\nsignature: made with the login server\'s private key',
      caption: 'Each [[claim]] is one fact. iss says who made the token, and aud says which app it is for. exp is a Unix time: 1767226500 is 00:15 UTC on 1 January 2026. jti is the token\'s own id.',
    },
    {
      kind: 'steps',
      heading: 'Check all of this before you trust a token',
      steps: [
        { title: '1. The algorithm is the one you chose', detail: 'Your code decides the algorithm, such as RS256. Refuse any token whose header names another one, including "none".' },
        { title: '2. The signature fits', detail: 'Check it with your own key, for that algorithm.' },
        { title: '3. exp has not passed', detail: 'The current Unix time must be before exp. If the token has an nbf ("not before") claim, now must not be earlier than it.' },
        { title: '4. iss is an issuer you trust', detail: 'A token from some other login server is not yours to accept.' },
        { title: '5. aud names your app', detail: 'A token made for a different app must not work on yours, even from the same issuer.' },
        { title: '6. Only then use sub', detail: 'Now sub tells you who is asking.' },
      ],
    },
    {
      kind: 'text',
      heading: 'One shared secret, or a pair of keys',
      body: 'The alg in the header names the way the signature was made. Two are common:\n\n- **[[HS256]]** uses one shared secret. The same secret makes signatures and checks them. So everybody who can check a token can also make one.\n- **[[RS256]]** uses a pair of keys. Only the login server has the **private key**, which makes signatures. The **public key** can check a signature, but it can never make one that fits.\n\nThink of a wax seal. Only the king has the ring that presses the seal. But everybody may know what the seal looks like, and compare.\n\nSo a public key is no secret. The next pitfalls show what happens when a careless app mixes the two up.',
    },
    {
      kind: 'text',
      heading: 'Pitfall 1: alg "none"',
      body: 'The JWT rules include an "unsecured" token, with alg "none" and an empty signature. It was meant for cases where something else already protects the token.\n\nSome early libraries read the header and obeyed it. An attacker wrote any payload, set alg to "none" and left the signature empty. The library skipped the check and accepted the token. Most current libraries refuse "none" unless you allow it. Never allow it.',
    },
    {
      kind: 'text',
      heading: 'Pitfall 2: algorithm confusion',
      body: 'With [[RS256]], the login server signs with its private key. Your app checks with the matching public key. The public key is not secret: anyone may download it.\n\nNow suppose your app lets the token\'s header choose the algorithm. An attacker writes a payload and sets alg to [[HS256]]. Then they sign it, using your public key as the shared secret. A careless library sees HS256 and uses the key it was given, the public key. The signature fits, and the forged token is accepted.\n\nThe fix is the same as for "none". Your code names the algorithm. The token never chooses.',
    },
    {
      kind: 'sequence',
      heading: 'Algorithm confusion, step by step',
      intro: 'Watch an attacker forge a token from public facts only. Then watch a pinned algorithm stop it.',
      lanes: [
        { id: 'login', label: 'Login server', icon: '🔑', sub: 'holds the private key' },
        { id: 'attacker', label: 'Attacker', icon: '😈', sub: 'has only public facts' },
        { id: 'app', label: 'Shop app', icon: '🗄️', sub: 'checks tokens' },
      ],
      steps: [
        { from: 'login', label: 'Publishes its public key', note: 'Anyone may download it. Apps use it to check RS256 signatures.' },
        { from: 'attacker', label: 'Writes a payload: sub "1", an admin', note: 'The attacker makes up a payload, with the right iss and aud.' },
        { from: 'attacker', label: 'Sets alg "HS256", signs with the public key', note: 'They treat the public key as if it were an HS256 shared secret.', tone: 'bad' },
        { from: 'attacker', to: 'app', label: 'Bearer eyJhbGciOiJIUzI1NiJ9…', note: 'The forged token arrives. Its header says HS256.' },
        { from: 'app', label: 'Careless: obeys alg from the header', note: 'The library checks an HS256 signature with the key it was given: the public key. It fits.', tone: 'bad' },
        { from: 'app', to: 'attacker', label: '200 OK: the admin page', note: 'The attacker is in as an admin.', tone: 'bad' },
        { from: 'app', label: 'Careful: accepts RS256 only', note: 'The app names the one algorithm it accepts. HS256 is refused before any signature check.', tone: 'good' },
        { from: 'app', to: 'attacker', label: '401: invalid token', note: 'The forged token is worthless.', tone: 'good' },
      ],
    },
    {
      kind: 'code',
      heading: 'Checking a token with a library',
      language: 'js',
      code: 'try {\n  const payload = jwt.verify(token, LOGIN_PUBLIC_KEY, {\n    algorithms: ["RS256"],                 // the token cannot choose\n    issuer: "https://login.shop.example",  // iss must match\n    audience: "shop-orders",               // aud must name this app\n  });\n  user = { id: payload.sub };              // only now trust the claims\n} catch (err) {\n  // bad signature, wrong algorithm, expired, wrong iss or aud: reply 401\n}',
      caption: 'This is the jsonwebtoken library for JavaScript. verify also checks exp by itself, if the token has one. It stops with an error when any check fails. Never use jwt.decode to decide who someone is: it reads the payload without checking anything.',
    },
    {
      kind: 'trace',
      heading: 'What verify asks about the claims',
      intro: 'A small model, for after the signature was checked. `now` is the current Unix time, shortened to 1000 here. aud may hold one name, or a list of names.',
      code: `const payload = { sub: "7", exp: 2000, aud: ["shop-admin", "shop-orders"] };
const now = 1000;
console.log(payload.exp !== undefined);
console.log(now < payload.exp);
console.log(Array.isArray(payload.aud));
console.log(payload.aud.includes("shop-orders"));
console.log(payload.aud.includes("shop-blog"));`,
      steps: [
        { line: 1, say: 'The claims of a token: about user 7, good until 2000, and made for two apps.', vars: { payload: '{ sub: "7", exp: 2000, aud: ["shop-admin", "shop-orders"] }' } },
        { line: 2, say: 'The time right now.', vars: { now: '1000' } },
        { line: 3, say: 'Is there an exp at all? A token without one would be good forever, so a careful app refuses it.', vars: { now: '1000' }, out: 'true' },
        { line: 4, say: '1000 comes before 2000, so the token is still good. At exactly 2000 it would be over.', vars: { now: '1000' }, out: 'true' },
        { line: 5, say: '`Array.isArray` asks: is this a list? Here it is. For aud: "shop-orders" it would say false.', vars: { now: '1000' }, out: 'true' },
        { line: 6, say: 'In a list, our app must be one of the names. It is.', vars: { now: '1000' }, out: 'true' },
        { line: 7, say: 'The app shop-blog would have to refuse this token.', vars: { now: '1000' }, out: 'false' },
      ],
    },
    {
      kind: 'text',
      heading: 'Weak secrets can be guessed offline',
      body: 'With [[HS256]], one secret makes and checks every signature. If it is short, such as "secret123", there is a problem.\n\nAn attacker who has one real token can try secrets on their own computer. They sign the header and payload with each guess, and compare with the real signature. No server sees these tries, so nothing can slow them down. Lists of common secrets crack weak ones in seconds.\n\nUse a long random secret: at least 32 random bytes (256 bits). The JWT rules require at least that much for HS256. Keep it out of the code, like any other secret.',
    },
    {
      kind: 'text',
      heading: 'You cannot take a JWT back',
      body: 'A server keeps no record of a JWT, so it cannot cancel one early. A stolen token works until its exp. Three habits limit the harm:\n\n- **Short [[access token|access tokens]].** Give them 5 to 15 minutes.\n- **[[refresh token|Refresh tokens]] that rotate.** The server records each refresh token. Each time one is used, it is swapped for a new one, and the old one stops working. If an old one ever comes back, someone copied it. Cancel the whole chain and ask the user to sign in.\n- **A [[cancel list]], if you need one.** Store the jti of each cancelled token until its exp, and check the list on every request. It works, but it brings back the lookup that JWTs were meant to avoid.',
    },
    {
      kind: 'sequence',
      heading: 'A copied refresh token gives itself away',
      intro: 'A thief has copied Ada\'s refresh token, R1. Watch what rotation does.',
      lanes: [
        { id: 'ada', label: 'Ada\'s browser', icon: '🖥️', sub: 'the real user' },
        { id: 'login', label: 'Login server', icon: '🔑', sub: 'records refresh tokens' },
        { id: 'thief', label: 'Thief', icon: '😈', sub: 'has a copy of R1' },
      ],
      steps: [
        { from: 'ada', to: 'login', label: 'R1, please', note: 'Ada\'s access token has ended. Her browser asks for a new one, and shows the refresh token R1.' },
        { from: 'login', to: 'ada', label: 'new access token + R2', note: 'The server hands out a new pair. It notes that R1 has been used, and that R2 takes its place.', tone: 'good' },
        { from: 'thief', to: 'login', label: 'R1, please', note: 'Later, the thief tries the copy.', tone: 'bad' },
        { from: 'login', label: 'R1 was used before!', note: 'Somebody must have copied it. The server cannot tell who is real, so it cancels R2 as well.' },
        { from: 'login', to: 'thief', label: '401', note: 'The thief gets nothing.', tone: 'good' },
        { from: 'login', to: 'ada', label: 'Please sign in again', note: 'At her next refresh, Ada has to sign in once more. That is a small price.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Where the browser keeps tokens',
      body: '- **[[localStorage]]**: easy, but any script on the page can read it. With one [[XSS]] bug, an attacker copies the token and uses it from anywhere.\n- **An HttpOnly cookie**: page scripts cannot read it. But the browser sends cookies by itself, so you need [[CSRF]] defences such as SameSite.\n- **Memory only**: the access token lives in a variable, and is gone when the page reloads. A refresh token in an HttpOnly cookie then gets a new one.\n\nNo choice survives XSS completely. While the page is open, an attacker\'s script can still send requests as the user. HttpOnly only stops it carrying the token away.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Decoding is not checking',
      body: 'The payload is easy to read, so it is tempting to decode the token and use sub straight away. That trusts whatever the sender wrote. Always verify first, with a fixed algorithm, before you read a single claim.',
    },
    {
      kind: 'summary',
      points: [
        'Anyone can read a JWT\'s payload. The signature proves who made the token and that it is unchanged.',
        'Your code names the algorithm. Refuse "none", and never let the header choose, or your public key can become a forger\'s secret.',
        'Check exp, iss and aud as well as the signature, before you trust sub.',
        'HS256 needs a long random secret: at least 32 random bytes. Short ones can be guessed offline.',
        'Keep access tokens short, rotate refresh tokens, and prefer an HttpOnly cookie or memory to localStorage.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Using jwt.decode to find out who is asking.', why: 'decode checks nothing, so anyone can write their own payload.', fix: 'Use jwt.verify with a fixed algorithms list, an issuer and an audience.' },
    { mistake: 'Letting the token\'s header choose the algorithm.', why: 'An attacker can pick "none", or HS256 signed with your public key.', fix: 'Name the algorithm in your code, such as algorithms: ["RS256"].' },
    { mistake: 'Signing HS256 tokens with a short secret such as "secret123".', why: 'One real token lets an attacker test secrets offline, very fast.', fix: 'Use at least 32 random bytes, kept out of the code.' },
  ],
  realWorld: [
    'In 2015, researchers showed that several popular JWT libraries accepted alg "none", or could be fooled by algorithm confusion. Most were fixed quickly.',
    'Login services publish their public keys at a fixed address, so every app can check RS256 tokens without sharing a secret.',
    'Many apps give access tokens 5 to 15 minutes, and quietly refresh them in the background.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'four-questions',
      title: 'Warm-Up: Four Questions for a Wristband',
      brief: 'Write one short check for each question. The tokens are decoded already, and a library has checked the signature.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `return header.alg === "RS256";`.',
        'Job 2: `return payload.exp !== undefined && now < payload.exp;`.',
        'Job 3: `return payload.aud === "shop-orders";`.',
        'Job 4: ask all three with `&&`: `if (algorithmOk(token.header) && stillGood(token.payload, now) && forThisApp(token.payload)) return token.payload.sub;`. Below it: `return null;`.',
      ],
      starterCode: `// A decoded token looks like this:
const token = {
  header: { alg: "RS256" },
  payload: { sub: "7", aud: "shop-orders", exp: 2000 },
};

// 1. Is the algorithm the one we chose, "RS256"? Give back true or false.
function algorithmOk(header) {

}

// 2. Is the token still good? It needs an exp, and now must come before it.
function stillGood(payload, now) {

}

// 3. Was the token made for our app, "shop-orders"?
function forThisApp(payload) {

}

// 4. If all three answers are yes, give back payload.sub.
//    Otherwise give back null: we do not know who is asking.
function whoIsAsking(token, now) {

}

// Try it:
console.log(whoIsAsking(token, 1000));
console.log(whoIsAsking(token, 3000));
`,
      tests: [
        gives('t1', 'Only RS256 is accepted, not "none" and not HS256', ['algorithmOk({ alg: "RS256" })', true], ['algorithmOk({ alg: "none" })', false], ['algorithmOk({ alg: "HS256" })', false]),
        gives('t2', 'A token is good before exp, but not at exp or later', ['stillGood({ exp: 2000 }, 1999)', true], ['stillGood({ exp: 2000 }, 2000)', false], ['stillGood({ exp: 2000 }, 3000)', false]),
        gives('t3', 'A token without exp is not good', ['stillGood({}, 1000)', false]),
        gives('t4', 'A token for another app is not for us', ['forThisApp({ aud: "shop-orders" })', true], ['forThisApp({ aud: "shop-admin" })', false]),
        gives('t5', 'whoIsAsking gives back the user of a good token', ['whoIsAsking({ header: { alg: "RS256" }, payload: { sub: "7", aud: "shop-orders", exp: 2000 } }, 1000)', '7']),
        gives('t6', 'whoIsAsking gives back null when one answer is no', ['whoIsAsking({ header: { alg: "none" }, payload: { sub: "1", aud: "shop-orders", exp: 2000 } }, 1000)', null], ['whoIsAsking({ header: { alg: "RS256" }, payload: { sub: "7", aud: "shop-orders", exp: 2000 } }, 3000)', null], ['whoIsAsking({ header: { alg: "RS256" }, payload: { sub: "7", aud: "shop-admin", exp: 2000 } }, 1000)', null]),
      ],
      solution: `const token = {
  header: { alg: "RS256" },
  payload: { sub: "7", aud: "shop-orders", exp: 2000 },
};

function algorithmOk(header) {
  return header.alg === "RS256";
}

function stillGood(payload, now) {
  return payload.exp !== undefined && now < payload.exp;
}

function forThisApp(payload) {
  return payload.aud === "shop-orders";
}

function whoIsAsking(token, now) {
  if (algorithmOk(token.header) && stillGood(token.payload, now) && forThisApp(token.payload)) {
    return token.payload.sub;
  }
  return null;
}

console.log(whoIsAsking(token, 1000));
console.log(whoIsAsking(token, 3000));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'jwt-checks-lab',
      title: 'The Careful Door Guard',
      brief: 'Write the checks that decide whether to accept a token. Tokens arrive already decoded, and the signature check is a stand-in function, as a library would provide.',
      difficulty: 3,
      xp: 170,
      hints: [
        'In verifyClaims, check exp first: `if (payload.exp === undefined || now >= payload.exp) return "expired";`',
        'For aud: `if (Array.isArray(payload.aud))` use `payload.aud.includes(expected.aud)`, otherwise compare with `===`.',
        'In acceptToken, compare `token.header.alg !== expected.alg` before you call verifySignature at all.',
      ],
      starterCode: '// Each token arrives already split and decoded:\n//   { header: { alg: "RS256" }, payload: { sub, iss, aud, exp }, signature: "..." }\n// verifySignature(token) stands in for the library\'s real signature check.\n// It gives back true or false. Your code decides everything else.\nconst EXPECTED = { alg: "RS256", iss: "https://login.shop.example", aud: "shop-orders" };\n\n// 1. verifyClaims(payload, now, expected): now is the current Unix time.\n//    Give back the first problem you find, as one word:\n//    - "expired"         when there is no exp, or now is exp or later\n//    - "wrong-issuer"    when payload.iss is not expected.iss\n//    - "wrong-audience"  when payload.aud is not expected.aud.\n//                        aud may also be a list: then expected.aud must be in it.\n//    - "ok"              when there is no problem\nfunction verifyClaims(payload, now, expected) {\n  if (now >= payload.exp) return "expired";\n  return "ok";\n}\n\n// 2. acceptToken(token, now, expected, verifySignature):\n//    - "wrong-alg" when token.header.alg is not expected.alg. Check this FIRST,\n//      before the signature: it stops "none" and algorithm confusion.\n//    - "bad-signature" when verifySignature(token) gives back false\n//    - otherwise, whatever verifyClaims says\nfunction acceptToken(token, now, expected, verifySignature) {\n  if (!verifySignature(token)) return "bad-signature";\n  return verifyClaims(token.payload, now, expected);\n}\n\nconst forged = { header: { alg: "none" }, payload: { sub: "1", iss: EXPECTED.iss, aud: "shop-orders", exp: 2000 }, signature: "" };\nconst carelessCheck = () => true; // a careless library that accepts any signature\nconsole.log(acceptToken(forged, 1000, EXPECTED, carelessCheck));\n',
      tests: [
        accepts('t1', 'A good token, before exp, is "ok"', '{ header: { alg: "RS256" }, payload: { sub: "7", iss: EXPECTED.iss, aud: "shop-orders", exp: 2000 }, signature: "s" }', true, 'ok'),
        claims('t2', 'A token is "expired" exactly at exp, and when it has no exp at all', ['{ iss: EXPECTED.iss, aud: "shop-orders", exp: 2000 }', 2000, 'expired'], ['{ iss: EXPECTED.iss, aud: "shop-orders" }', 5, 'expired']),
        claims('t3', 'A token from another issuer is "wrong-issuer"', ['{ iss: "https://evil.example", aud: "shop-orders", exp: 2000 }', 1000, 'wrong-issuer']),
        claims('t4', 'A token for another app is "wrong-audience"', ['{ iss: EXPECTED.iss, aud: "shop-admin", exp: 2000 }', 1000, 'wrong-audience']),
        claims('t5', 'aud may be a list: it is fine when the list names this app, and wrong when it does not', ['{ iss: EXPECTED.iss, aud: ["shop-admin", "shop-orders"], exp: 2000 }', 1000, 'ok'], ['{ iss: EXPECTED.iss, aud: ["shop-admin"], exp: 2000 }', 1000, 'wrong-audience']),
        accepts('t6', 'alg "none" is refused, even when the signature check would say yes', '{ header: { alg: "none" }, payload: { sub: "1", iss: EXPECTED.iss, aud: "shop-orders", exp: 2000 }, signature: "" }', true, 'wrong-alg'),
        beCheck('t7', 'alg "HS256" is refused before the signature is even checked', 'let called = false; const spy = () => { called = true; return true; }; const r = acceptToken({ header: { alg: "HS256" }, payload: { sub: "1", iss: EXPECTED.iss, aud: "shop-orders", exp: 2000 }, signature: "x" }, 1000, EXPECTED, spy); gave("acceptToken for an HS256 token", r, "wrong-alg"); must(called === false, "verifySignature was called first. Check the algorithm before it.");'),
        accepts('t8', 'A bad signature is "bad-signature", and it is checked before the claims', '{ header: { alg: "RS256" }, payload: { sub: "7", iss: "https://evil.example", aud: "x", exp: 1 }, signature: "s" }', false, 'bad-signature'),
      ],
      solution: 'const EXPECTED = { alg: "RS256", iss: "https://login.shop.example", aud: "shop-orders" };\n\nfunction verifyClaims(payload, now, expected) {\n  if (payload.exp === undefined || now >= payload.exp) return "expired";\n  if (payload.iss !== expected.iss) return "wrong-issuer";\n  if (Array.isArray(payload.aud)) {\n    if (!payload.aud.includes(expected.aud)) return "wrong-audience";\n  } else if (payload.aud !== expected.aud) {\n    return "wrong-audience";\n  }\n  return "ok";\n}\n\nfunction acceptToken(token, now, expected, verifySignature) {\n  if (token.header.alg !== expected.alg) return "wrong-alg"; // the token never chooses\n  if (!verifySignature(token)) return "bad-signature";\n  return verifyClaims(token.payload, now, expected);\n}\n\nconst forged = { header: { alg: "none" }, payload: { sub: "1", iss: EXPECTED.iss, aud: "shop-orders", exp: 2000 }, signature: "" };\nconst carelessCheck = () => true;\nconsole.log(acceptToken(forged, 1000, EXPECTED, carelessCheck));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'jwt-security-check',
      title: 'Wristband Inspector',
      brief: 'Spot forged and misused tokens, and choose safe settings.',
      difficulty: 3,
      xp: 130,
      passThreshold: 0.8,
      hints: ['Your code chooses the algorithm. The token never does.', 'A signature proves who made a token. It does not hide anything.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'concept',
          prompt: 'Which of these is safe to put in a JWT payload?',
          options: [
            { id: 'a', text: 'The user\'s id and the token\'s expiry time' },
            { id: 'b', text: 'The user\'s password, so it can be checked later', feedback: 'Anyone who holds the token can read the payload.' },
            { id: 'c', text: 'A one-time code for resetting the password', feedback: 'Anyone who sees the token can read it. A reset code must stay secret.' },
          ],
          correct: ['a'],
          explanation: 'The payload is only disguised as base64url. Put in only facts you would be happy for a thief to read.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'A token arrives with the header {"alg":"none"} and an empty signature. Its payload claims sub "1". What should a correct server do?',
          options: [
            { id: 'a', text: 'Refuse it, because "none" is not the algorithm the server chose.' },
            { id: 'b', text: 'Accept it, because the payload is well formed.', feedback: 'Anyone can write a well-formed payload. Without a real signature, it proves nothing.' },
            { id: 'c', text: 'Accept it, but only if exp is in the future.', feedback: 'The attacker chose exp too. Claims mean nothing until the algorithm and signature pass.' },
          ],
          correct: ['a'],
          explanation: 'Pin the algorithm in your code. A token with any other alg, including "none", is refused at once.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'Your app checks RS256 tokens with the login server\'s public key. What stops an attacker signing HS256 tokens with that same public key?',
          options: [
            { id: 'a', text: 'Naming the accepted algorithm in your code, such as algorithms: ["RS256"]' },
            { id: 'b', text: 'Keeping the public key secret', feedback: 'Public keys are meant to be public. Security must not depend on hiding them.' },
            { id: 'c', text: 'Checking exp', feedback: 'The attacker can set any exp they like. The forged signature is the problem.' },
          ],
          correct: ['a'],
          explanation: 'If the header cannot choose HS256, the public key is never used as a shared secret.',
        },
        {
          id: 'q4', type: 'choice', style: 'code-reading',
          prompt: 'Two apps, shop-orders and shop-admin, use the same login server. This check runs in shop-orders. What can go wrong?',
          code: 'const payload = jwt.verify(token, LOGIN_PUBLIC_KEY, {\n  algorithms: ["RS256"],\n  issuer: "https://login.shop.example",\n});',
          options: [
            { id: 'a', text: 'A token made for shop-admin is accepted too, because aud is never checked.' },
            { id: 'b', text: 'Nothing: the algorithm, the signature and the issuer are all checked.', feedback: 'Both apps get tokens from the same issuer, so the issuer alone cannot tell them apart.' },
            { id: 'c', text: 'Expired tokens are accepted.', feedback: 'jwt.verify checks exp by itself.' },
          ],
          correct: ['a'],
          explanation: 'Add audience: "shop-orders", so tokens made for other apps are refused.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'A team signs HS256 tokens with the secret "shop2024". Why is that dangerous, even if nobody ever sees the code?',
          options: [
            { id: 'a', text: 'With one real token, an attacker can guess secrets offline until a signature matches.' },
            { id: 'b', text: 'It is not dangerous while the code stays private.', feedback: 'The attacker never needs the code. One token is enough to test guesses.' },
            { id: 'c', text: 'Short secrets make tokens expire sooner.', feedback: 'The secret has nothing to do with expiry. The danger is guessing.' },
          ],
          correct: ['a'],
          explanation: 'Use at least 32 random bytes. Then offline guessing is hopeless.',
        },
        {
          id: 'q6', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? Write each printed line, separated by a space.',
          code: 'function audOk(aud, mine) {\n  if (Array.isArray(aud)) return aud.includes(mine);\n  return aud === mine;\n}\nconsole.log(audOk(["shop-orders", "shop-admin"], "shop-orders"));\nconsole.log(audOk("shop-admin", "shop-orders"));',
          accept: ['true false'],
          explanation: 'The list names shop-orders, so the first check passes. The second token was made for shop-admin only.',
        },
        {
          id: 'q7', type: 'choice', style: 'concept',
          prompt: 'Select ALL the statements about keeping tokens in the browser that are true.',
          options: [
            { id: 'a', text: 'Any script on the page can read localStorage.' },
            { id: 'b', text: 'Page scripts cannot read an HttpOnly cookie.' },
            { id: 'c', text: 'A token in an HttpOnly cookie needs no CSRF defences.', feedback: 'The browser sends cookies by itself, so another site can start requests that carry it.' },
            { id: 'd', text: 'With XSS, an attacker can do nothing if tokens are in HttpOnly cookies.', feedback: 'Their script can still send requests as the user while the page is open. It just cannot carry the token away.' },
          ],
          correct: ['a', 'b'],
          explanation: 'HttpOnly cookies are safer than localStorage, but they bring CSRF questions, and nothing fully survives XSS.',
        },
      ],
    },
  ],
  masteryRequires: ['jwt-checks-lab', 'jwt-security-check'],
};

/* ================================================================== */
/* sec.brute-force                                                      */
/* ================================================================== */

const bruteForce: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Tell brute force, password spraying and credential stuffing apart from what an attacker does.' },
    { id: 'o2', text: 'Explain why sign-in limits must count per account and per IP address, and why lockouts can backfire.' },
    { id: 'o3', text: 'Write a sign-in limiter that slows down repeated failures and lets people try again after a cooldown.' },
    { id: 'o4', text: 'Explain how a leaked-password check works without sending the password anywhere.' },
  ],
  newTerms: [
    { term: 'brute force', plain: 'Guessing again and again: trying many passwords on one account until one works.', concept: 'brute-force' },
    { term: 'password spraying', plain: 'Trying one or two very common passwords, such as Summer2025!, on many different accounts.' },
    { term: 'credential stuffing', plain: 'Trying email and password pairs that leaked from other sites, hoping people reused them.', concept: 'brute-force' },
    { term: 'rate limit', plain: 'A cap on how many tries a caller may make in a period of time. Tries over the cap are turned away for a while.', concept: 'rate-limit' },
    { term: 'cooldown', plain: 'The wait before a caller who was turned away may try again.' },
    { term: 'lockout', plain: 'Blocking an account completely after too many failed sign-ins, until time passes or someone unlocks it.', concept: 'brute-force' },
    { term: 'CAPTCHA', plain: 'A small puzzle that is easy for people and hard for programs, shown before a sign-in may go ahead.', concept: 'brute-force' },
    { term: 'MFA', plain: 'Multi-factor authentication: a second, different kind of proof after the password, such as a code from your phone.' },
    { term: 'k-anonymity', plain: 'Asking a question in a way that hides you in a crowd. You send only a small piece that many possible answers share.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A door that opens more slowly',
      intro: 'Picture a shop door with a smart lock. Each time someone tries a wrong key, the lock waits longer before it will try another.',
      pairs: [
        { icon: '🔑', everyday: 'Someone tries key after key in one lock', idea: '[[brute force|Brute force]]: many guesses on one account' },
        { icon: '🚪', everyday: 'Someone tries one common key on every door in the street', idea: '[[password spraying|Password spraying]]: one guess on many accounts' },
        { icon: '🗝️', everyday: 'A thief tries keys copied from another building', idea: '[[credential stuffing|Credential stuffing]]: pairs leaked from other sites' },
        { icon: '⏳', everyday: 'The lock waits longer after each wrong key', idea: 'A [[rate limit]] with a [[cooldown]]' },
        { icon: '📱', everyday: 'The door also wants a code from the owner\'s phone', idea: '[[MFA]]: a stolen password alone is not enough' },
      ],
      limits: 'A real door has one keyhole. A sign-in page can be reached from thousands of computers at once. So the server must count per account and per IP address. And a lock that shuts for good would lock the owner out too.',
    },
    {
      kind: 'text',
      heading: 'Three ways to guess',
      body: '- **[[brute force|Brute force]]**: many guesses on one account, such as every word in a dictionary against ada@example.com.\n- **[[password spraying|Password spraying]]**: one common password against many accounts, slowly, to stay under the limits for each account.\n- **[[credential stuffing|Credential stuffing]]**: email and password pairs leaked from another site, tried on yours. It works because many people reuse passwords.\n\nYou cannot tell which one is coming next. So the defences come in layers.',
    },
    {
      kind: 'steps',
      heading: 'Defences in layers',
      steps: [
        { title: 'A limit per account', detail: 'Allow, say, 5 failures in 10 minutes for one account. Then make that account wait. This stops brute force.' },
        { title: 'A limit per IP address', detail: 'Allow a bigger number for each IP address, across all accounts. This slows spraying and stuffing from a few computers.' },
        { title: 'Growing delays', detail: 'Wait 1 second after a failure, then 2, then 4. Real people hardly notice, but guessing slows to a crawl.' },
        { title: 'A CAPTCHA after a few failures', detail: 'Programs struggle with a [[CAPTCHA]], and people only see it after mistakes.' },
        { title: 'MFA', detail: 'A correct password is no longer enough. This is the strongest defence against stuffing.' },
        { title: 'Leaked-password checks', detail: 'Refuse passwords that already appear in known leaks, at sign-up and whenever a password changes.' },
        { title: 'Watch for floods', detail: 'Warn the team when failures jump, such as thousands an hour from unusual places.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Why count both',
      body: 'Limits per account alone miss spraying: each account only sees one or two wrong guesses. Limits per IP address alone miss attackers who share their tries out across thousands of borrowed computers.\n\nSo count both. Neither one is perfect, but together they make guessing slow and noisy.',
    },
    {
      kind: 'trace',
      heading: 'Counting recent failures',
      intro: 'A limiter only cares about recent failures. This one keeps the times, in seconds, when Ada\'s sign-in failed, and counts those in the last 60 seconds.',
      code: 'const failures = [10, 20, 25, 70];  // seconds when Ada failed to sign in\nfunction recent(times, now) {\n  return times.filter((t) => t > now - 60);\n}\nconsole.log(recent(failures, 75).length);\nconsole.log(recent(failures, 100).length);\nconsole.log(recent(failures, 200).length);',
      steps: [
        { line: 1, say: 'Ada\'s sign-in failed at 10, 20, 25 and 70 seconds.', vars: { failures: '[10, 20, 25, 70]' } },
        { line: 2, say: 'recent keeps only the failures from the last 60 seconds before now.', vars: { failures: '[10, 20, 25, 70]' } },
        { line: 5, say: 'At 75 seconds, the window starts after 15. The failures at 20, 25 and 70 are inside it.', vars: { failures: '[10, 20, 25, 70]' } },
        { line: 3, say: 'filter keeps each time t that is greater than 75 - 60, which is 15.', vars: { failures: '[10, 20, 25, 70]' } },
        { line: 5, say: 'Three recent failures.', vars: { failures: '[10, 20, 25, 70]' }, out: '3' },
        { line: 6, say: 'At 100 seconds, the window starts after 40. Only the failure at 70 is left.', vars: { failures: '[10, 20, 25, 70]' }, out: '1' },
        { line: 7, say: 'At 200 seconds, the window has slid past every failure. That is the cooldown: Ada may try again.', vars: { failures: '[10, 20, 25, 70]' }, out: '0' },
      ],
    },
    {
      kind: 'code',
      heading: 'Delays that double',
      language: 'js',
      code: `// The wait, in seconds, after this many failures in a row
function delayAfter(failures) {
  if (failures === 0) return 0;
  return Math.pow(2, failures - 1);   // 2 times itself, again and again
}

console.log(delayAfter(1));    // 1
console.log(delayAfter(2));    // 2
console.log(delayAfter(3));    // 4
console.log(delayAfter(11));   // 1024, about 17 minutes`,
      caption: 'Two typing mistakes cost a real person three seconds. A program that wants to try a thousand passwords never gets there. Most sites also set a longest wait, such as 15 minutes.',
    },
    {
      kind: 'code',
      heading: 'Turning a caller away',
      language: 'http',
      code: 'HTTP/1.1 429 Too Many Requests\nRetry-After: 60\nContent-Type: application/json\n\n{"error": "Too many attempts. Please try again in a minute."}',
      caption: '429 Too Many Requests means "slow down". Retry-After says how many seconds to wait. The message is the same whether or not the account exists.',
    },
    {
      kind: 'text',
      heading: 'Give nothing away',
      body: 'Use one message for every failed sign-in, such as "Email or password is wrong". Different messages tell an attacker which emails have accounts.\n\nKeep the timing the same too. If the email is unknown, still run the slow password hash on a dummy value. Otherwise a fast reply means "no such user".',
    },
    {
      kind: 'text',
      heading: 'Checking for leaked passwords without sending them',
      body: 'Services such as Have I Been Pwned keep huge lists of leaked passwords. Sending a user\'s password to them would be a leak of its own. Instead, they use [[k-anonymity]]:\n\n1. Your server makes a SHA-1 hash of the password.\n2. It sends only the first 5 characters of that hash.\n3. The service replies with the rest of every leaked hash that starts with those 5 characters: hundreds of them.\n4. Your server looks for the full hash in that list, by itself.\n\nThe service never learns the password, or even its full hash. SHA-1 is an old, fast hash function. It is fine for this lookup, but never for storing passwords.',
    },
    {
      kind: 'code',
      heading: 'The leak check in code',
      language: 'js',
      code: `// The SHA-1 hash of the password "password"
const hash = "5BAA61E4C9B93F3F0682250B6CF8331B7EE68FD8";

const prefix = hash.slice(0, 5);   // characters 0 to 4: only this is sent
const rest = hash.slice(5);        // everything after them: this stays here
console.log(prefix);               // 5BAA6

// The service answers with the rest of every leaked hash that starts
// with 5BAA6. Here are two of the many:
const answer = ["003D68EB55068C33ACE09247EE4C639306B", "1E4C9B93F3F0682250B6CF8331B7EE68FD8"];
console.log(answer.includes(rest));   // true: this password has leaked`,
      caption: 'The service only learns that somebody asked about 5BAA6. Hundreds of leaked passwords share that beginning, and so do countless others.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Never lock accounts for good',
      body: 'A [[lockout]] that lasts until an admin steps in sounds safe. But anyone who knows your email can then lock you out on purpose, again and again. Slow attackers down instead, with growing delays, a CAPTCHA and MFA. If you do block an account, let the block end by itself after a short cooldown.',
    },
    {
      kind: 'summary',
      points: [
        'Brute force hits one account many times. Spraying tries one password on many accounts. Stuffing replays pairs leaked from other sites.',
        'Rate limits must count per account and per IP address, with a cooldown so blocks end by themselves.',
        'Prefer growing delays, CAPTCHAs and MFA to permanent lockouts, which attackers can turn against real users.',
        'Give the same message, and take the same time, whether or not the account exists.',
        'Check passwords against known leaks with k-anonymity: only a 5-character hash prefix leaves your server.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Limiting sign-ins only per IP address.', why: 'Attackers share their guesses out across thousands of computers, so each address stays under the limit.', fix: 'Limit per account too, and add MFA.' },
    { mistake: 'Locking accounts until an admin unlocks them.', why: 'Anyone can lock real users out, just by typing wrong passwords for them.', fix: 'Use a cooldown that ends by itself, growing delays and a CAPTCHA.' },
    { mistake: 'Answering faster when the email is unknown.', why: 'The time difference tells attackers which emails have accounts.', fix: 'Run the password hash on a dummy value when the user does not exist.' },
  ],
  realWorld: [
    'After a big leak, attackers try the leaked pairs on other popular sites within days. That is credential stuffing.',
    'Password managers and browsers warn you when a saved password appears in a known leak.',
    'Many sign-in pages show a CAPTCHA only after a few failures, so most people never see one.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'small-locks',
      title: 'Warm-Up: Four Small Locks',
      brief: 'Write or repair four short functions. Each is one of the defences from this lesson.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `if (failures === 0) return 0;`. Below it: `return Math.pow(2, failures - 1);`.',
        'Job 2: keep the recent times with `filter`, then count them: `return times.filter((t) => t > now - 60).length;`.',
        'Job 3: both cases need the same text, so one line is enough: `return "Email or password is wrong";`.',
        'Job 4: `return rests.includes(hash.slice(5));`.',
      ],
      starterCode: `// 1. The wait in seconds after this many failures:
//    0 failures: 0.  1: 1 second.  2: 2.  3: 4.  4: 8, and so on.
function delayAfter(failures) {

}

// 2. times is a list of seconds at which a sign-in failed.
//    How many of them lie in the last 60 seconds before now?
//    Count those with t > now - 60.
function recentFailures(times, now) {

}

// 3. Repair this. It tells an attacker which emails have accounts.
//    Always give back: Email or password is wrong
function message(userExists) {
  if (!userExists) return "No account has this email";
  return "Wrong password";
}

// 4. rests is the answer of the leak service: the ends of leaked hashes.
//    Has this hash leaked? Compare everything after its first
//    5 characters. Give back true or false.
function hasLeaked(hash, rests) {

}

// Try it:
console.log(delayAfter(3), recentFailures([10, 20, 70], 75));
console.log(message(true), "/", message(false));
console.log(hasLeaked("5BAA61E4C9", ["1E4C9", "77F02"]));
`,
      tests: [
        gives('t1', 'The waits are 0, 1, 2, 4 and 8 seconds', ['delayAfter(0)', 0], ['delayAfter(1)', 1], ['delayAfter(2)', 2], ['delayAfter(3)', 4], ['delayAfter(4)', 8]),
        gives('t2', 'Only the failures of the last 60 seconds are counted', ['recentFailures([10, 20, 70], 75)', 2], ['recentFailures([10, 20, 70], 200)', 0]),
        gives('t3', 'The message is the same whether or not the account exists', ['message(true)', 'Email or password is wrong'], ['message(false)', 'Email or password is wrong']),
        gives('t4', 'A hash whose end is in the list has leaked', ['hasLeaked("5BAA61E4C9", ["77F02", "1E4C9"])', true]),
        gives('t5', 'A hash whose end is not in the list has not leaked', ['hasLeaked("5BAA6AAAAA", ["77F02", "1E4C9"])', false]),
      ],
      solution: `function delayAfter(failures) {
  if (failures === 0) return 0;
  return Math.pow(2, failures - 1);
}

function recentFailures(times, now) {
  return times.filter((t) => t > now - 60).length;
}

function message(userExists) {
  return "Email or password is wrong";
}

function hasLeaked(hash, rests) {
  return rests.includes(hash.slice(5));
}

console.log(delayAfter(3), recentFailures([10, 20, 70], 75));
console.log(message(true), "/", message(false));
console.log(hasLeaked("5BAA61E4C9", ["1E4C9", "77F02"]));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'limiter-lab',
      title: 'The Slow Door',
      brief: 'Write `attempt`, which decides whether a sign-in try may go ahead. It counts recent failures per account and per IP address, so old failures stop counting by themselves.',
      difficulty: 3,
      xp: 160,
      hints: [
        'First keep only recent failures: `state.failures.filter((f) => f.at > now - LIMITS.window)`.',
        'Count this user\'s: `recent.filter((f) => f.user === user).length`. Count this IP address\'s the same way.',
        'Check the account first. Only if it is fine, check the IP address.',
      ],
      starterCode: '// A small model of a sign-in limiter. Times are in seconds.\n// state.failures is a list of failed sign-ins: { user, ip, at }.\nconst LIMITS = { perUser: 5, perIp: 20, window: 600 }; // 600 seconds = 10 minutes\n\n// Given: record one failed sign-in.\nfunction recordFailure(state, user, ip, now) {\n  state.failures.push({ user: user, ip: ip, at: now });\n}\n\n// attempt(state, user, ip, now): may this sign-in try go ahead?\n// Count only failures from the last 600 seconds: those with at > now - LIMITS.window.\n// 1. This user has LIMITS.perUser (5) or more recent failures? Give back "wait-account".\n// 2. Otherwise, this ip has LIMITS.perIp (20) or more? Give back "wait-ip".\n// 3. Otherwise give back "allow".\n// Old failures drop out of the window by themselves: that is the cooldown.\n// (The person sees the same 429 reply either way.)\nfunction attempt(state, user, ip, now) {\n  return "allow"; // never slows anyone down: replace this\n}\n\nconst state = { failures: [] };\nfor (let i = 0; i < 5; i++) recordFailure(state, "ada", "198.51.100.4", 100 + i);\nconsole.log(attempt(state, "ada", "203.0.113.9", 110));\nconsole.log(attempt(state, "ada", "198.51.100.4", 800));\n',
      tests: [
        tries('t1', 'With no failures, a try is allowed', '', ['"ada", "198.51.100.4", 50', 'allow']),
        tries('t2', 'Four recent failures still allow a fifth try', 'for (let i = 0; i < 4; i++) recordFailure(s, "bo", "10.0.0." + i, 100);', ['"bo", "10.0.0.9", 110', 'allow']),
        tries('t3', 'Five recent failures on one account give "wait-account", even from a new IP address', 'for (let i = 0; i < 5; i++) recordFailure(s, "ada", "198.51.100.4", 100 + i);', ['"ada", "203.0.113.9", 110', 'wait-account']),
        tries('t4', 'Failures older than 600 seconds no longer count: the cooldown is over', 'for (let i = 0; i < 5; i++) recordFailure(s, "ada", "198.51.100.4", 100);', ['"ada", "198.51.100.4", 701', 'allow'], ['"ada", "198.51.100.4", 699', 'wait-account']),
        tries('t5', 'A failure exactly 600 seconds ago has dropped out', 'for (let i = 0; i < 5; i++) recordFailure(s, "ada", "198.51.100.4", 100);', ['"ada", "198.51.100.4", 700', 'allow']),
        tries('t6', 'Twenty failures from one IP address, on twenty accounts, give "wait-ip" for a new account', 'for (let i = 0; i < 20; i++) recordFailure(s, "user" + i, "203.0.113.9", 100);', ['"newcomer", "203.0.113.9", 110', 'wait-ip']),
        tries('t7', 'Another IP address is not slowed down by that address\'s failures', 'for (let i = 0; i < 20; i++) recordFailure(s, "user" + i, "203.0.113.9", 100);', ['"newcomer", "198.51.100.4", 110', 'allow']),
        tries('t8', 'When both limits are reached, the account check comes first', 'for (let i = 0; i < 20; i++) recordFailure(s, "ada", "203.0.113.9", 100);', ['"ada", "203.0.113.9", 110', 'wait-account']),
      ],
      solution: 'const LIMITS = { perUser: 5, perIp: 20, window: 600 };\n\nfunction recordFailure(state, user, ip, now) {\n  state.failures.push({ user: user, ip: ip, at: now });\n}\n\nfunction attempt(state, user, ip, now) {\n  const recent = state.failures.filter((f) => f.at > now - LIMITS.window);\n  const forUser = recent.filter((f) => f.user === user).length;\n  if (forUser >= LIMITS.perUser) return "wait-account";\n  const forIp = recent.filter((f) => f.ip === ip).length;\n  if (forIp >= LIMITS.perIp) return "wait-ip";\n  return "allow";\n}\n\nconst state = { failures: [] };\nfor (let i = 0; i < 5; i++) recordFailure(state, "ada", "198.51.100.4", 100 + i);\nconsole.log(attempt(state, "ada", "203.0.113.9", 110));\nconsole.log(attempt(state, "ada", "198.51.100.4", 800));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'guessing-check',
      title: 'Name That Attack',
      brief: 'Recognise each guessing attack, and pick defences that really work.',
      difficulty: 2,
      xp: 120,
      passThreshold: 0.8,
      hints: ['Many guesses on one account, one guess on many accounts, or leaked pairs from elsewhere?', 'Attackers can use thousands of IP addresses.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'Records show one IP address trying the password "Winter2025!" once on each of 4,000 accounts. Which attack is this?',
          options: [
            { id: 'a', text: 'Password spraying' },
            { id: 'b', text: 'Brute force', feedback: 'Brute force is many guesses on one account. Here each account gets one.' },
            { id: 'c', text: 'Credential stuffing', feedback: 'Stuffing uses a different leaked pair for each account. Here the password is always the same.' },
          ],
          correct: ['a'],
          explanation: 'One common password, many accounts: spraying. A limit per IP address catches this one.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'Thousands of different email and password pairs arrive, each tried once, from many IP addresses. Many match a leak from another site last month. Which attack is this?',
          options: [
            { id: 'a', text: 'Credential stuffing' },
            { id: 'b', text: 'Password spraying', feedback: 'Spraying repeats one password. Here every pair is different.' },
            { id: 'c', text: 'Brute force', feedback: 'Brute force hammers one account. Here each account is tried once.' },
          ],
          correct: ['a'],
          explanation: 'Leaked pairs replayed on your site: credential stuffing. MFA and leaked-password checks are the strongest answers.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'A site locks an account until an admin unlocks it, after 5 failed sign-ins. What can a stranger do?',
          options: [
            { id: 'a', text: 'Lock real users out of their own accounts, on purpose.' },
            { id: 'b', text: 'Nothing: lockouts only hurt attackers.', feedback: 'Anyone can type 5 wrong passwords for someone else\'s email.' },
            { id: 'c', text: 'Read the user\'s password.', feedback: 'A lockout reveals nothing. The harm is that real users cannot get in.' },
          ],
          correct: ['a'],
          explanation: 'Prefer delays, CAPTCHAs and MFA. Any block should end by itself after a cooldown.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept',
          prompt: 'Your server checks a new password against a leaked-password service that uses k-anonymity. What does it send?',
          options: [
            { id: 'a', text: 'The first 5 characters of the password\'s SHA-1 hash' },
            { id: 'b', text: 'The password itself', feedback: 'That would be a leak of its own. The password never leaves your server.' },
            { id: 'c', text: 'The full hash of the password', feedback: 'The full hash of a common password can be looked up. Only a short prefix is sent.' },
          ],
          correct: ['a'],
          explanation: 'The service replies with hundreds of hashes that share the prefix. Your server finds the match by itself.',
        },
        {
          id: 'q5', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'const failures = [100, 300, 590, 620];\nfunction recent(times, now) {\n  return times.filter((t) => t > now - 600);\n}\nconsole.log(recent(failures, 900).length);',
          accept: ['2'],
          explanation: '900 - 600 is 300. Only times greater than 300 count: 590 and 620.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'A sign-in page answers at once when the email is unknown, but takes half a second when the email exists. What does this leak?',
          options: [
            { id: 'a', text: 'Which emails have accounts' },
            { id: 'b', text: 'Nothing, because the message is the same', feedback: 'The words match, but the timing still tells the two cases apart.' },
            { id: 'c', text: 'The password hashes', feedback: 'No hashes are sent. The timing reveals whether the account exists.' },
          ],
          correct: ['a'],
          explanation: 'Run the slow hash on a dummy value for unknown emails, so both cases take the same time.',
        },
        {
          id: 'q7', type: 'choice', style: 'concept',
          prompt: 'Select ALL the defences that still help when an attacker uses thousands of IP addresses.',
          options: [
            { id: 'a', text: 'A limit per account' },
            { id: 'b', text: 'MFA' },
            { id: 'c', text: 'Refusing passwords that appear in known leaks' },
            { id: 'd', text: 'A limit per IP address, on its own', feedback: 'With thousands of addresses, each one stays under the limit.' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: 'Limits per account, MFA and leaked-password checks do not care how many addresses the attacker has.',
        },
      ],
    },
  ],
  masteryRequires: ['limiter-lab', 'guessing-check'],
};

/* ================================================================== */
/* sec.secrets                                                          */
/* ================================================================== */

const secrets: Lesson = {
  estimatedMinutes: 40,
  objectives: [
    { id: 'o1', text: 'Spot the secrets in a project, and explain why they must never be saved in code or in Git history.' },
    { id: 'o2', text: 'Move a secret out of a project file into a .env file that .gitignore keeps out of Git.' },
    { id: 'o3', text: 'Give a program its secrets through environment variables or a secrets manager, with different secrets in each place it runs.' },
    { id: 'o4', text: 'Plan what to do when a secret leaks: revoke it, replace it, and find out how it happened.' },
  ],
  newTerms: [
    { term: 'secret', plain: 'Anything that grants access by itself, such as a password or a key. Whoever copies it can use it.' },
    { term: 'environment variable', plain: 'A named setting, such as PORT=3000, that a program reads from outside its own code.', concept: 'variable' },
    { term: 'port', plain: 'A number that says which program on a computer should get a message, such as PORT=3000.', concept: 'port' },
    { term: 'server', plain: 'A computer that runs a program for other people to use, such as a web shop.', concept: 'client-server' },
    { term: 'database', plain: 'A program that stores an app\'s data. It is protected by its own password.', concept: 'database' },
    { term: 'API key', plain: 'A long secret code that a program sends to another company\'s service, such as a payment service, to prove who it is.', concept: 'api' },
    { term: 'source code', plain: 'The files of code that people write and save in a project.' },
    { term: 'Git', plain: 'A tool that saves every version of a project\'s files. Old versions can always be looked at again, in every copy.', concept: 'git' },
    { term: '.gitignore', plain: 'A file that lists names Git must never save, such as .env.' },
    { term: '.env.example', plain: 'A copy of .env with the names but no values. It tells teammates which settings they must fill in.' },
    { term: 'secrets manager', plain: 'A locked store for secrets, such as HashiCorp Vault or AWS Secrets Manager. It gives each program only what it may use, and records who asked.', concept: 'secrets' },
    { term: 'revoke', plain: 'To switch a secret off at the place that issued it, so it stops working everywhere at once.' },
    { term: 'rotation', plain: 'Replacing a secret with a new one, then switching the old one off.' },
    { term: 'log', plain: 'A running diary that a program writes about what it did. Logs are kept for a long time and read by many people.', concept: 'logging' },
    { term: 'secret scanner', plain: 'A tool, such as gitleaks, that searches code for anything that looks like a key or a password.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Secrets are like house keys',
      intro: 'You would never tape your front door key to the door. Secrets for programs need the same common sense.',
      pairs: [
        { icon: '🚪', everyday: 'A key taped to the front door', idea: 'A [[secret]] written in the [[source code]]: anyone who sees the code can use it' },
        { icon: '👪', everyday: 'Keys only for the people who live there', idea: 'Each program gets only the secrets it needs' },
        { icon: '🏠', everyday: 'A different key for your home and for your office', idea: 'Different secrets on your laptop and in the live app' },
        { icon: '🔐', everyday: 'A key safe that records who took which key', idea: 'A [[secrets manager]]' },
        { icon: '🔁', everyday: 'Changing the locks when a key goes missing', idea: '[[rotation|Rotating]] a secret that may have leaked' },
      ],
      limits: 'A lost key is one thing. A leaked secret can be copied a thousand times, and you rarely know who has it. So when in doubt, change it.',
    },
    {
      kind: 'text',
      heading: 'What counts as a secret',
      body: 'A [[secret]] is anything that grants access by itself. Whoever holds a copy can use it:\n\n- the password for the app\'s [[database]];\n- an [[API key]] for a payment or email service;\n- the signing key a [[server]] uses to sign sign-in passes;\n- passwords for any other service the app talks to.\n\nAn app name or a port number is not a secret. A key that can move money is.',
    },
    {
      kind: 'text',
      heading: 'Never in the code, never in Git',
      body: '[[source code|Source code]] is shared: with teammates, with tools, and sometimes with the whole world. A secret written in it is shared too.\n\n[[Git]] makes this worse. It keeps every saved version, for good. Deleting the line in a later version does not help. The old version still holds the secret, in every copy of the history.\n\nSo once a secret has been saved in Git, treat it as leaked. [[revoke|Revoke]] it and make a new one.',
    },
    {
      kind: 'code',
      heading: 'Keeping secrets in .env, out of Git',
      language: 'shell',
      code: '# .gitignore tells Git never to save .env. Write it first.\necho ".env" >> .gitignore\n\n# .env holds the real values. It stays on this computer only.\necho "PAYMENT_KEY=demo-pay-7f3a9c0e2b41" > .env\n\n# .env.example lists the names, with no values. This one is safe to share.\necho "PAYMENT_KEY=" > .env.example',
      caption: 'The key here is a made-up example. A teammate copies .env.example to .env and fills in their own value.',
    },
    {
      kind: 'code',
      heading: 'Moving a secret out of the way',
      language: 'shell',
      code: `# Somebody left a key in a file called mail.txt.
cat mail.txt                 # prints MAIL_KEY=demo-mail-51c0

echo ".env" > .gitignore     # first: Git must never save .env
mv mail.txt .env             # mv gives the file a new name

ls                           # .gitignore
ls -a                        # .env  .gitignore`,
      caption: 'After `mv`, mail.txt is gone and .env holds the key. A plain `ls` leaves out names that start with a dot, and `ls -a` shows all of them. Here `>` makes a new .gitignore. If you have one already, use `>>`, which adds a line at the end.',
    },
    {
      kind: 'text',
      heading: 'Giving the program its secrets',
      body: 'A program reads its secrets when it starts, from [[environment variable|environment variables]]. You know the commands: export sets one, and printenv shows it. A JavaScript program reads one as process.env.PAYMENT_KEY.\n\nOn your own computer, the values sit in a .env file. A small tool reads that file when the program starts, and turns each line into an environment variable. On its own, the shell ignores .env. For the live app, use a [[secrets manager]], such as HashiCorp Vault or AWS Secrets Manager. It keeps secrets locked, gives each program only what it needs, and records who read what.\n\nUse different secrets in each place. Your laptop copy should never hold the live payment key.',
    },
    {
      kind: 'sequence',
      heading: 'A key leaks, and the clean-up',
      intro: 'Follow a payment key from a careless save to a safe fix.',
      lanes: [
        { id: 'you', label: 'You', icon: '💻', sub: 'the developer' },
        { id: 'site', label: 'Code hosting site', icon: '🌍', sub: 'public copy of the project' },
        { id: 'bot', label: 'Attacker\'s scanner', icon: '🤖', sub: 'searches public code' },
        { id: 'pay', label: 'Payment service', icon: '🏦', sub: 'issued the key' },
      ],
      steps: [
        { from: 'you', to: 'site', label: 'Upload code with PAYMENT_KEY inside', note: 'The key was written into a project file and saved in Git. The project goes up to a public site.', tone: 'bad' },
        { from: 'bot', to: 'site', label: 'Search new code for keys', note: 'Attackers scan public code all day. Leaked keys are often found within minutes.' },
        { from: 'bot', to: 'pay', label: 'Charge with the leaked key', note: 'The key works, so the attacker uses it.', tone: 'bad' },
        { from: 'you', label: 'Notice strange charges', note: 'Or better: a secret scanner warned you before the upload.' },
        { from: 'you', to: 'pay', label: 'Revoke the old key', note: 'Switch it off at the payment service. It stops working everywhere at once.', tone: 'good' },
        { from: 'pay', to: 'you', label: 'A new key', note: 'Put it in the secrets manager and in .env, never in the code.', tone: 'good' },
        { from: 'you', label: 'Check what the old key did', note: 'Read the service\'s records for misuse, and find out how the key leaked.' },
      ],
    },
    {
      kind: 'steps',
      heading: 'When a secret leaks',
      steps: [
        { title: '1. Revoke it now', detail: 'Switch it off where it was issued. Deleting it from the code is not enough.' },
        { title: '2. Make and install a new one', detail: 'Put the new secret in the secrets manager or in .env, then restart the program.' },
        { title: '3. Look for misuse', detail: 'Read the service\'s records for anything the old secret was used for.' },
        { title: '4. Fix the cause', detail: 'Was it in the code, in a [[log]], in a chat message? Close that path too.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Rotate on purpose, too',
      body: 'Change secrets on a schedule as well, not only after leaks. For a planned change, go in this order: make the new secret, switch the program to it, then switch the old one off. Nothing breaks along the way.\n\nAfter a leak, do not wait. Switch the old secret off first, even if something breaks for a few minutes.',
    },
    {
      kind: 'text',
      heading: 'Keep secrets out of logs and chats',
      body: '[[log|Logs]] are copied, kept for months and read by many people and tools. Never write a secret into one. If a program prints its settings when it starts, show only the names, or hide the values: PAYMENT_KEY=****.\n\nThe same goes for chat messages and tickets. If a teammate needs a key, give them their own one through the secrets manager.\n\nA [[secret scanner]], such as gitleaks, searches code for things that look like keys. Run one before code is shared. Many code hosting sites also scan uploads, and can block ones that contain known kinds of keys.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Deleting it is not enough',
      body: 'The most common mistake is to delete a leaked key from the code and move on. The old version still holds it, in Git history and in every copy anyone made. Always revoke a leaked secret and make a new one.',
    },
    {
      kind: 'summary',
      points: [
        'A secret grants access by itself: database passwords, API keys and signing keys.',
        'Never write secrets in code. Git keeps every version, so a saved secret counts as leaked.',
        'Keep local secrets in .env, list .env in .gitignore, and share a .env.example with names only.',
        'Programs read secrets from environment variables or a secrets manager, with different secrets in each place.',
        'Never write secrets in logs. When one leaks, revoke it first, then replace it.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Deleting a leaked key from the code, and doing nothing else.', why: 'Git history, and every copy of it, still holds the key.', fix: 'Revoke the key, make a new one, and check what the old one was used for.' },
    { mistake: 'Creating .env before .gitignore lists it.', why: 'One careless save puts every secret into the history.', fix: 'Add .env to .gitignore first, then create the file.' },
    { mistake: 'Using the live keys on your own laptop.', why: 'A lost laptop, or a test gone wrong, now affects real customers.', fix: 'Give each place its own secrets, each with only the access it needs.' },
  ],
  realWorld: [
    'Security researchers have shown that keys leaked in public code are often tried by attackers within minutes.',
    'Code hosting sites can scan uploads and block ones that contain known kinds of keys.',
    'Teams keep a .env.example in the project, so a new teammate knows exactly which settings to fill in.',
  ],
  activities: [
    {
      kind: 'terminal',
      id: 'move-secret-mission',
      title: 'Mission: Get the Key Out',
      brief: 'A teammate left the payment key in a file next to the code. Move it into .env, keep .env out of Git, leave a safe example for others, and give the key to this shell. The key is a made-up example.',
      difficulty: 2,
      xp: 130,
      hints: [
        'grep KEY keys.txt shows the line with the key.',
        'mv keys.txt .env renames the file. The key moves with it, and keys.txt is gone.',
        'echo ".env" > .gitignore, then echo "PAYMENT_KEY=" > .env.example (no value in the example).',
        'export PAYMENT_KEY=demo-pay-7f3a9c0e2b41, then printenv PAYMENT_KEY to check. Use ls -a to see files that start with a dot.',
      ],
      filesystem: {
        '/home/learner/': '',
        '/home/learner/shop/': '',
        '/home/learner/shop/README.md': 'Shop app.\nSettings are in settings.conf.\nThe payment key is in keys.txt for now. Please move it!\n',
        '/home/learner/shop/settings.conf': 'APP_NAME=shop\nPORT=3000\n',
        '/home/learner/shop/keys.txt': 'PAYMENT_KEY=demo-pay-7f3a9c0e2b41\n',
      },
      startDirectory: '/home/learner/shop',
      objectives: [
        { id: 'ob1', text: 'Use grep to find the line with KEY in keys.txt', check: 'ranCommand', command: 'grep', outputIncludes: 'PAYMENT_KEY=' },
        { id: 'ob2', text: 'Put the key in shop/.env', check: 'fileContains', path: '/home/learner/shop/.env', needle: 'PAYMENT_KEY=demo-pay-7f3a9c0e2b41' },
        { id: 'ob3', text: 'Leave no keys.txt behind', check: 'pathMissing', path: '/home/learner/shop/keys.txt' },
        { id: 'ob4', text: 'Make shop/.gitignore list .env', check: 'fileContains', path: '/home/learner/shop/.gitignore', needle: '.env' },
        { id: 'ob5', text: 'Make shop/.env.example with the name PAYMENT_KEY= and no value', check: 'fileContains', path: '/home/learner/shop/.env.example', needle: 'PAYMENT_KEY=' },
        { id: 'ob6', text: 'Export PAYMENT_KEY in this shell, with the key as its value', check: 'envVar', name: 'PAYMENT_KEY', equals: 'demo-pay-7f3a9c0e2b41', exported: true },
      ],
    },
    {
      kind: 'match',
      id: 'secret-practice',
      title: 'Safe or Risky?',
      brief: 'Drop each habit onto good practice or risky practice.',
      difficulty: 1,
      xp: 80,
      hints: [
        'Ask: could someone who should not have the secret end up with a copy?',
        'Deleting is not the same as switching off.',
      ],
      targets: [
        { id: 'good', label: 'Good practice' },
        { id: 'bad', label: 'Risky practice' },
      ],
      cards: [
        { id: 'c1', label: 'Writing the database password straight into a code file', targetId: 'bad', wrongFeedback: 'Anyone who sees the code sees the password, in every saved version.' },
        { id: 'c2', label: 'Listing .env in .gitignore before creating .env', targetId: 'good', wrongFeedback: 'This keeps the real values out of Git from the very start.' },
        { id: 'c3', label: 'Sharing a .env.example with names but no values', targetId: 'good', wrongFeedback: 'It holds no secrets, and it tells teammates what to fill in.' },
        { id: 'c4', label: 'Deleting a leaked key from the code, and keeping the same key', targetId: 'bad', wrongFeedback: 'Old versions still hold it. Revoke it and make a new one.' },
        { id: 'c5', label: 'Printing every setting, values included, when the program starts', targetId: 'bad', wrongFeedback: 'Those lines end up in logs that many people read.' },
        { id: 'c6', label: 'Using a different payment key on your laptop and in the live app', targetId: 'good', wrongFeedback: 'Separate keys mean a laptop problem cannot touch real customers.' },
        { id: 'c7', label: 'Running a secret scanner before code is shared', targetId: 'good', wrongFeedback: 'It catches a key before it leaves your computer.' },
        { id: 'c8', label: 'Pasting a key into a team chat so a teammate can test', targetId: 'bad', wrongFeedback: 'Chats are kept and searched. Give the teammate their own key through the secrets manager.' },
        { id: 'c9', label: 'Switching off a leaked key at the service that issued it', targetId: 'good', wrongFeedback: 'Revoking is the step that makes every copy useless.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'secrets-check',
      title: 'Key Keeper',
      brief: 'Decide what counts as a secret, where it belongs, and what to do when one leaks.',
      difficulty: 2,
      xp: 110,
      passThreshold: 0.8,
      hints: ['Git keeps every version.', 'A planned change and a leak need different orders.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'A key was saved in Git last month. Today you delete it from the code and save again. Is the key safe now?',
          options: [
            { id: 'a', text: 'No. Old versions still hold it. Revoke it and make a new one.' },
            { id: 'b', text: 'Yes. The latest version no longer has it.', feedback: 'Git keeps every version, so the old one with the key is still there.' },
            { id: 'c', text: 'Yes, if nobody has looked yet.', feedback: 'You cannot know who has copied it. Treat it as leaked.' },
          ],
          correct: ['a'],
          explanation: 'A secret saved in Git counts as leaked. Only revoking it makes every copy useless.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'A project has these three files. Which of them are safe to share with the team?',
          code: '── .env ──\nPAYMENT_KEY=demo-pay-7f3a9c0e2b41\n\n── .env.example ──\nPAYMENT_KEY=\n\n── .gitignore ──\n.env',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: '.env.example and .gitignore' },
            { id: 'b', text: 'All three', feedback: '.env holds the real key. It must stay on each computer.' },
            { id: 'c', text: 'Only .env', feedback: 'That is the one file that must never be shared.' },
          ],
          correct: ['a'],
          explanation: '.env.example lists names only, and .gitignore lists file names. Neither holds a secret.',
        },
        {
          id: 'q3', type: 'fill', style: 'fill-gap',
          prompt: 'Fill the gap so that Git never saves the .env file.',
          code: 'echo ".env" >> ____',
          codeLanguage: 'shell',
          accept: ['.gitignore'],
          explanation: '.gitignore lists the names Git must never save.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'You change a key on a schedule, not because of a leak. Which order avoids breaking the app?',
          options: [
            { id: 'a', text: 'Make the new key, switch the app to it, then switch the old key off.' },
            { id: 'b', text: 'Switch the old key off, then make a new one.', feedback: 'The app would fail until the new key arrives. That is only worth it after a leak.' },
            { id: 'c', text: 'Keep both keys working forever.', feedback: 'Then the old key never stops being a risk.' },
          ],
          correct: ['a'],
          explanation: 'Planned rotation: new first, old off last. After a leak, switch the old one off at once.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'Your app prints PAYMENT_KEY=demo-pay-7f3a9c0e2b41 when it starts, to help with debugging. What should change?',
          options: [
            { id: 'a', text: 'Print only the name, or hide the value, such as PAYMENT_KEY=****.' },
            { id: 'b', text: 'Nothing: only the team reads the output.', feedback: 'Logs are copied, kept and read by many people and tools.' },
            { id: 'c', text: 'Print it only when the app fails to start.', feedback: 'Failures are exactly when logs get shared most widely.' },
          ],
          correct: ['a'],
          explanation: 'Never write secret values into logs. Names are enough to see which settings are present.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept',
          prompt: 'Select ALL the things that count as secrets.',
          options: [
            { id: 'a', text: 'The database password' },
            { id: 'b', text: 'An API key for a payment service' },
            { id: 'c', text: 'The key a server uses to sign sign-in passes' },
            { id: 'd', text: 'The app name, shop', feedback: 'Knowing the name grants no access.' },
            { id: 'e', text: 'The port number, 3000', feedback: 'A port number grants no access by itself.' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: 'A secret is anything that grants access by itself.',
        },
      ],
    },
  ],
  masteryRequires: ['move-secret-mission', 'secrets-check'],
};

/** Lessons keyed by topic id. */
export const secIdentityLessons: Record<TopicId, Lesson> = {
  'sec.authn-vs-authz': authnVsAuthz,
  'sec.password-hashing': passwordHashing,
  'sec.cookies-sessions': cookiesSessions,
  'sec.jwt': jwtSecurity,
  'sec.brute-force': bruteForce,
  'sec.secrets': secrets,
};
