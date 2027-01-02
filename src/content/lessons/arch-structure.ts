import type { CodeTest, Lesson, TopicId } from '../types';
import { beCheck } from './be-kit';

/**
 * Lessons for: arch.monolith, arch.layered, arch.modular-monolith, arch.microservices, arch.api-gateway, arch.object-storage.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). Each
 * lesson only uses ideas from its own topic and its prerequisites; `npm test`
 * checks this, and runs every trace and code lab.
 *
 * Prerequisite chains worth knowing while editing:
 * - monolith and layered sit on be.controllers-services only. Databases,
 *   deploying, transactions, headers, "API", HTTPS, caching, logging and
 *   scaling are NOT in the chain: they are avoided or defined as new words in
 *   each lesson that needs them (a new word only covers its own lesson).
 * - layered does not know "monolith". modular-monolith knows both; then
 *   microservices, then api-gateway build on it in a line.
 * - object-storage sits on be.file-uploads only: no controllers, no layers,
 *   no headers, no "API", no Date. Clocks are plain numbers of seconds.
 * - The sandbox runs plain JavaScript, without throw/try, promises, classes or
 *   spread. Labs use plain objects, arrays and functions, and say they are
 *   small models of the real thing.
 */

/* Checks for the labs of this file. Each says in plain words what it found. */

/** Each call (code) gives back exactly this value. */
const gives = (id: string, description: string, ...pairs: [call: string, want: unknown][]): CodeTest =>
  beCheck(id, description, pairs.map(([call, want]) => `gave(${JSON.stringify(call)}, ${call}, ${JSON.stringify(want)});`).join(' '));

/** The layers lab: these files have exactly these problems. */
const violations = (id: string, description: string, files: { name: string; imports: string[] }[], want: string[]): CodeTest =>
  beCheck(id, description, `gave("For ${files.map((f) => f.name).join(', ')}, findViolations", findViolations(${JSON.stringify(files)}), ${JSON.stringify(want)});`);

/** The services lab: one order of 25, with services that answer or not. */
const orderTry = (id: string, description: string, paymentWorks: boolean, stockWorks: boolean, status: number, calls: string[]): CodeTest =>
  beCheck(id, description, `const calls = []; const pay = { charge: (n) => { calls.push("charge " + n); return { ok: ${paymentWorks} }; }, refund: (n) => { calls.push("refund " + n); return { ok: true }; } }; const shelf = { reserve: () => { calls.push("reserve"); return { ok: ${stockWorks} }; } }; const got = placeOrder(pay, shelf, 25); same("The list of calls to the services", calls, ${JSON.stringify(calls)}); gave("placeOrder", got, ${status});`);

/** The gateway lab: what the gateway does with this request (code), as p. */
const atGateway = (id: string, description: string, path: string, headers: Record<string, string>, body: string): CodeTest =>
  beCheck(id, description, `const p = handle(${JSON.stringify({ path, headers })}, "r-81"); must(p !== undefined, "handle gave back undefined. Is there a return?"); const turnedAway = (status) => { must(p.forwardTo === undefined, "The request for ${path} was sent on to " + p.forwardTo + "."); same("The status for ${path}", p.status, status); }; const sentTo = (service) => { must(p.forwardTo !== undefined, "The request for ${path} was not sent on. handle gave back " + show(p) + "."); same("forwardTo", p.forwardTo, service); }; ${body}`);

/** The storage lab: a PUT link for users/7/a1.png, made at second 1000 for 300 seconds. */
const atStore = (id: string, description: string, body: string): CodeTest =>
  beCheck(id, description, `const u = presign("PUT", "users/7/a1.png", 1000, 300); const ask = (what, method, key, now, status, reason) => { const r = checkRequest(u, { method, key, now }); must(r !== undefined, "checkRequest gave back undefined. Is there a return?"); same("The status for " + what, r.status, status); if (reason !== undefined) same("The reason for " + what, r.reason, reason); }; ${body}`);

/* ================================================================== */
/* arch.monolith                                                        */
/* ================================================================== */

const monolith: Lesson = {
  estimatedMinutes: 40,
  objectives: [
    { id: 'o1', text: 'Explain what makes an app a monolith: one codebase, built and deployed as one program.' },
    { id: 'o2', text: 'List the strengths of a monolith, such as plain function calls and one shared database.' },
    { id: 'o3', text: 'Predict the problems a monolith runs into as the app and its teams grow.' },
    { id: 'o4', text: 'Tell a monolith apart from a "big ball of mud", which is about missing structure.' },
  ],
  newTerms: [
    { term: 'architecture', plain: 'The big-picture shape of an app: which parts it has, and how those parts talk to each other.' },
    { term: 'monolith', plain: 'An app built and deployed as one single program, with all its parts inside.', concept: 'monolith' },
    { term: 'codebase', plain: 'All the source files of one app, kept together in one project.' },
    { term: 'deploy', plain: 'To copy a new version of an app onto the computers that run it, and start it there.', concept: 'deployment' },
    { term: 'database', plain: 'A program that stores an app\'s data safely, so it can be found again later, even after a restart.', concept: 'database' },
    { term: 'transaction', plain: 'A group of database changes that happen all together or not at all. If one step fails, every step is undone.', concept: 'transactions' },
    { term: 'big ball of mud', plain: 'A nickname for code with no clear structure, where every part reaches into every other part.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A monolith is like one busy restaurant kitchen',
      intro: 'In the last lesson, a restaurant split its work between a waiter, a chef and a pantry keeper. Now step back and look at the whole restaurant. Everything happens under one roof.',
      pairs: [
        { icon: '🏠', everyday: 'One restaurant, in one building', idea: 'One program that holds every part of the app: a [[monolith]]' },
        { icon: '🍳', everyday: 'Cooks pass plates by hand across the counter', idea: 'Parts call each other with plain function calls: fast, and nothing gets lost on the way' },
        { icon: '📒', everyday: 'One order book that every cook writes in', idea: 'One [[database]] for the whole app' },
        { icon: '🔑', everyday: 'The whole restaurant opens and closes at the same time', idea: 'You [[deploy]] the whole app at once, as one unit' },
        { icon: '🔥', everyday: 'A fire in one corner closes the whole restaurant', idea: 'One serious bug, such as a part that eats all the memory, can stop every feature' },
      ],
      limits: 'A restaurant can close one station for repairs and keep serving. A monolith usually cannot: changing one part means restarting the whole program. And a messy kitchen is about how it is run, not about having one kitchen.',
    },
    {
      kind: 'text',
      heading: 'One program with everything inside',
      body: 'The [[architecture]] of an app is its big-picture shape: its parts, and how they talk.\n\nThe simplest shape is a **[[monolith]]**. All the code lives in one [[codebase]]. It is built into one program, and you [[deploy]] that program as one unit. It usually keeps its data in one [[database]].\n\nYou have already built one. The notes app from the backend lessons has routers, controllers, services and repositories. They all run inside one Express app, started with one `app.listen`. That is a monolith.',
    },
    {
      kind: 'code',
      heading: 'The start of a small monolith',
      language: 'js',
      code: 'const express = require("express");\nconst notes = require("./notes");       // every part of the app...\nconst users = require("./users");\nconst billing = require("./billing");   // ...lives in the same codebase\n\nconst app = express();\napp.use("/notes", notes.router);        // mount each part\'s router\napp.use("/users", users.router);\napp.use("/billing", billing.router);\napp.listen(3000);                       // one program, one port',
      caption: 'Notes, users and billing are separate folders, but they become one program. When billing needs a user, it simply calls a function from the users folder.',
    },
    {
      kind: 'trace',
      heading: 'Two parts, one program',
      intro: 'A tiny monolith. The users part and the notes part are just functions in the same program. Watch a sign-up use both.',
      code: `const users = [];
const notes = [];
function createUser(name) {
  const user = { id: users.length + 1, name: name };
  users.push(user);
  return user;
}
function addNote(userId, text) {
  notes.push({ userId: userId, text: text });
}
function signUp(name) {
  const user = createUser(name);
  addNote(user.id, "Welcome, " + name + "!");
  return user.id;
}
console.log("New user: " + signUp("Ada"));
console.log(notes[0].text);`,
      steps: [
        { line: 1, say: 'The users part keeps its data in this list.', vars: { users: '[]' } },
        { line: 2, say: 'The notes part keeps its data in this one. Both lists are in the memory of one program.', vars: { users: '[]', notes: '[]' } },
        { line: 16, say: 'Ada signs up.', vars: { users: '[]', notes: '[]' } },
        { line: 12, say: 'signUp calls the users part. It is a plain function call.', vars: { users: '[]', notes: '[]', name: '"Ada"' } },
        { line: 5, say: 'The users part stores the new user.', vars: { users: '[{ id: 1, name: "Ada" }]', notes: '[]', name: '"Ada"' } },
        { line: 13, say: 'The answer is there at once. Now signUp calls the notes part.', vars: { users: '[{ id: 1, name: "Ada" }]', notes: '[]', name: '"Ada"', user: '{ id: 1, name: "Ada" }' } },
        { line: 9, say: 'The notes part stores the welcome note.', vars: { users: '[{ id: 1, name: "Ada" }]', notes: '[{ userId: 1, text: "Welcome, Ada!" }]', userId: '1', text: '"Welcome, Ada!"' } },
        { line: 16, say: 'signUp gives back the id, and the program prints it.', vars: { users: '[{ id: 1, name: "Ada" }]', notes: '[{ userId: 1, text: "Welcome, Ada!" }]' }, out: 'New user: 1' },
        { line: 17, say: 'Both parts did their job, and no message ever left the program.', vars: { users: '[{ id: 1, name: "Ada" }]', notes: '[{ userId: 1, text: "Welcome, Ada!" }]' }, out: 'Welcome, Ada!' },
      ],
    },
    {
      kind: 'text',
      heading: 'Why a monolith is easy to live with',
      body: 'While the app is small or medium-sized, a monolith makes almost everything simple:\n\n- **Develop:** one project to open, and one command to start the whole app on your laptop.\n- **Test:** start one program and try every feature together.\n- **Deploy:** one thing to copy and start.\n- **Debug:** one call stack shows the whole path of a request, from the router down to the repository.\n- **Fast calls:** one part calls another with a plain function call. That is many times faster than sending a message over the network, and it cannot get lost.\n- **All or nothing:** with one database, one [[transaction]] can cover several parts. "Create the order" and "take the item off the shelf" happen together, or not at all.',
    },
    {
      kind: 'sequence',
      heading: 'One sign-up inside a monolith, then one bad bug',
      intro: 'Follow a sign-up through the app. Every step inside the app is a function call. Then watch what one bug in a far corner does.',
      lanes: [
        { id: 'browser', label: 'Browser', icon: '🖥️', sub: 'the user' },
        { id: 'app', label: 'The app', icon: '🏠', sub: 'notes, users, billing' },
        { id: 'db', label: 'Database', icon: '🗄️', sub: 'one for everything' },
      ],
      steps: [
        { from: 'browser', to: 'app', label: 'POST /signup', note: 'The browser sends the sign-up form to the one and only program.' },
        { from: 'app', label: 'users.createAccount("Ada")', note: 'The users part makes the account. It is a plain function call inside the same program.' },
        { from: 'app', label: 'notes.createNote(7, "Welcome!")', note: 'Then the notes part adds a welcome note. Another plain function call: no network, nothing to lose on the way.' },
        { from: 'app', to: 'db', label: 'Save both, in one transaction', note: 'Both changes go into the one database together. If either fails, neither is kept.' },
        { from: 'db', to: 'app', label: 'Saved', note: 'The database confirms both changes at once.', tone: 'good' },
        { from: 'app', to: 'browser', label: '201 Created', note: 'The user has an account and a welcome note.', tone: 'good' },
        { from: 'app', label: 'billing report: loop never ends', note: 'Later, a bug in the billing report keeps adding rows to an array, forever. Memory fills up.', tone: 'bad' },
        { from: 'app', label: 'The whole program stops', note: 'The program runs out of memory and stops. Notes and users stop with it, because they live in the same program.', tone: 'bad' },
        { from: 'browser', to: 'app', label: 'GET /notes', note: 'Ada only wants her notes. Nothing answers.', tone: 'bad' },
      ],
    },
    {
      kind: 'text',
      heading: 'Where it starts to hurt',
      body: 'A monolith does not break at a certain size. But as the app and its teams grow, some problems become likely:\n\n- **Tangled code:** nothing stops any file from calling any other. Over the years, parts grow into each other.\n- **Slow builds and tests:** starting the app, or running every test, takes longer and longer.\n- **One bug can stop everything:** a part that crashes the program, or uses up its memory, takes every feature down with it.\n- **Teams in each other\'s way:** everyone changes the same codebase and ships together. One team\'s unfinished change can hold up everyone\'s release.\n- **Growing as a whole:** if only one part is busy, such as resizing pictures, you still have to run extra copies of the whole app.',
    },
    {
      kind: 'code',
      heading: 'Growing as a whole, in numbers',
      language: 'text',
      code: `part        memory it needs
notes       100 MB
users       100 MB
pictures    300 MB
---------------------------
one copy of the app      500 MB
three copies            1500 MB`,
      caption: 'Only pictures is busy. But a copy of a monolith always holds every part, so each extra copy costs 500 MB, not 300.',
    },
    {
      kind: 'text',
      heading: 'Often the right place to start',
      body: 'Many teams follow a simple rule: **start with a monolith**. A new product changes shape quickly. In one codebase, moving code between parts is just editing files.\n\nMost products never outgrow a well-organised monolith. Some very large ones still run on one. For example, Shopify and Basecamp have both written publicly about running their main product as a monolith.\n\nLater lessons show how to give a monolith a strong inner structure, and when splitting it up is worth the cost.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Monolith does not mean messy',
      body: 'A **[[big ball of mud]]** is code with no clear structure, where every part reaches into every other part. That is a problem of missing structure, not of being one program.\n\nA monolith can be neatly organised inside. And an app split into many programs can be a mess too. When a monolith hurts, first ask whether it lacks structure.',
    },
    {
      kind: 'code',
      heading: 'Reaching in, or asking',
      language: 'js',
      code: `const stock = { lamp: 2 };
const history = [];

// The stock part: the only code that should change the stock.
function putBack(item) {
  stock[item] = stock[item] + 1;
  history.push("back: " + item);   // the rule: note every change
}

// Mud: the orders code changes the data of the stock part itself.
stock.lamp = stock.lamp + 1;       // the change is missing from the history

// Structure: the orders code asks the stock part.
putBack("lamp");                   // the rule is followed`,
      caption: 'Both ways run in one program, so both are a monolith. Only the first is mud. It skips a rule, and nobody notices until the history is wrong.',
    },
    {
      kind: 'summary',
      points: [
        'A monolith is one codebase, built into one program and deployed as one unit. It usually has one database.',
        'It is simple to develop, test, deploy and debug. Parts talk with fast function calls, and one transaction can cover several parts.',
        'As it grows, code can tangle, builds slow down, one bug can stop everything, and teams wait for each other.',
        'Starting with a monolith is often the right choice. Many products never need anything else.',
        'A "big ball of mud" means missing structure. A monolith can be well organised.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Thinking "monolith" means "badly built", and planning a rewrite just because the app is one program.', why: 'The pain usually comes from missing structure. A rewrite into many programs keeps the mess and adds network problems.', fix: 'Give the monolith clear inner boundaries first. Split parts out only when a real need shows up.' },
    { mistake: 'Splitting a brand-new product into many separate programs on day one.', why: 'You pay for networks and many deploys before you know where the real boundaries are. Moving code between programs is slow.', fix: 'Start with one well-organised program. You can still split it later, once its shape has settled.' },
    { mistake: 'Letting any part reach into any other part\'s data and private functions.', why: 'Every change can break a feature far away, and the code turns into a big ball of mud.', fix: 'Decide which part owns which data, and have other parts ask that part through its functions.' },
  ],
  realWorld: [
    'Most web apps start life as one Express, Rails or Django program with one database. That is a monolith.',
    'Shopify has written about keeping its main app as one large program, and adding strong boundaries inside it.',
    'Small teams often keep a monolith for years, because one program is far less work to run.',
  ],
  activities: [
    {
      kind: 'match',
      id: 'monolith-match',
      title: 'Strength, Growing Pain or Just Mess?',
      brief: 'Drop each fact onto what it shows: a strength of a monolith, a problem as a monolith grows, or missing structure (which can happen in any app).',
      difficulty: 2,
      xp: 100,
      hints: [
        'Strengths come from being one program: one deploy, function calls, one database.',
        'Growing pains come from size: many teams, long builds, one bug stopping everything.',
        'If the problem is "anything touches anything", that is about structure, not about being one program.',
      ],
      targets: [
        { id: 'strength', label: 'Strength', detail: 'Because it is one program' },
        { id: 'pain', label: 'Growing pain', detail: 'Appears as the app gets big' },
        { id: 'mud', label: 'Missing structure', detail: 'A big ball of mud, in any app' },
      ],
      cards: [
        { id: 'c1', label: 'One command starts the whole app on your laptop', targetId: 'strength', wrongFeedback: 'Having only one program to start is a direct benefit of a monolith.' },
        { id: 'c2', label: 'Billing gets a user with a plain function call', targetId: 'strength', wrongFeedback: 'Function calls inside one program are fast and cannot get lost. That is a strength.' },
        { id: 'c3', label: '"Create the order" and "take the item off the shelf" share one transaction', targetId: 'strength', wrongFeedback: 'One database lets one transaction cover several parts. That is a strength.' },
        { id: 'c4', label: 'One call stack shows the whole path of a request', targetId: 'strength', wrongFeedback: 'Everything runs in one program, so debugging follows one path. That is a strength.' },
        { id: 'c5', label: 'A report that eats all the memory stops sign-up too', targetId: 'pain', wrongFeedback: 'Every part shares one program, so one bad part can stop the rest. That bites harder as the app grows.' },
        { id: 'c6', label: 'Eight teams wait for one shared release day', targetId: 'pain', wrongFeedback: 'Everyone ships the same program together. With many teams, that becomes a growing pain.' },
        { id: 'c7', label: 'Only picture resizing is busy, but you must run extra copies of everything', targetId: 'pain', wrongFeedback: 'A monolith grows as a whole. That only hurts once one part needs far more power than the rest.' },
        { id: 'c8', label: 'Running every test now takes an hour', targetId: 'pain', wrongFeedback: 'Slow builds and tests come with a large codebase.' },
        { id: 'c9', label: 'Any file reaches straight into any other part\'s data', targetId: 'mud', wrongFeedback: 'This is about missing boundaries. It can happen in one program or in many.' },
        { id: 'c10', label: 'Nobody can say which code owns the billing rules', targetId: 'mud', wrongFeedback: 'Unclear ownership is missing structure, not a result of being one program.' },
      ],
    },
    {
      kind: 'code',
      id: 'monolith-warmup',
      title: 'One Shop, One Program',
      brief: 'A tiny shop with a stock part and a billing part, all in one program. Connect the parts, repair one that reaches in, and work out what extra copies cost. It is a model: a real shop would use a database.',
      difficulty: 1,
      xp: 60,
      hints: [
        'Job 1: two calls and a return: `takeFromShelf(item);` and then `return createInvoice(item, price);`.',
        'Job 2: remove the line that changes stock. Call the stock part instead: `putBack(item);`.',
        'Job 3: start with `let total = 0;`. In a loop over parts, add `part.memory`. After the loop, `return total * copies;`.',
      ],
      starterCode: `// ---- the stock part (finished) ----
const stock = { lamp: 3, chair: 5 };
const history = [];
function takeFromShelf(item) {
  stock[item] = stock[item] - 1;
  history.push("out: " + item);
}
function putBack(item) {
  stock[item] = stock[item] + 1;
  history.push("back: " + item);
}

// ---- the billing part (finished) ----
function createInvoice(item, price) {
  return { item: item, total: price };
}

// ---- the orders part (your work) ----

// 1. Take the item from the shelf. Then create an invoice
//    with the item and the price, and give the invoice back.
function placeOrder(item, price) {

}

// 2. Repair this. It reaches into the data of the stock part,
//    so the history misses the change. Ask the stock part instead.
function cancelOrder(item) {
  stock[item] = stock[item] + 1;
}

// 3. parts is a list such as [{ name: "notes", memory: 100 }].
//    Every copy of a monolith holds every part.
//    Give back the memory that this many copies need together.
function memoryFor(parts, copies) {
  return 0;
}

console.log(placeOrder("lamp", 25));
cancelOrder("lamp");
console.log(history);
console.log(memoryFor([{ name: "notes", memory: 100 }, { name: "pictures", memory: 300 }], 3));
`,
      tests: [
        beCheck('t1', 'placeOrder takes one item from the shelf', 'const before = stock.chair; placeOrder("chair", 40); same("After one order, the number of chairs", stock.chair, before - 1);'),
        gives('t2', 'placeOrder gives back the invoice', ['placeOrder("lamp", 25)', { item: 'lamp', total: 25 }]),
        beCheck('t3', 'cancelOrder puts one item back', 'const before = stock.chair; cancelOrder("chair"); same("After cancelling one order, the number of chairs", stock.chair, before + 1);'),
        beCheck('t4', 'cancelOrder leaves a line in the history', 'const before = history.length; cancelOrder("chair"); must(history.length > before, "The history has no line about the cancelled order. Does cancelOrder call putBack?"); same("The last line of the history", history[history.length - 1], "back: chair"); same("The number of new lines", history.length - before, 1);'),
        beCheck('t5', 'memoryFor counts every part in every copy', 'const parts = [{ name: "notes", memory: 100 }, { name: "users", memory: 100 }, { name: "pictures", memory: 300 }]; gave("For parts of 100, 100 and 300 MB and 1 copy, memoryFor", memoryFor(parts, 1), 500); gave("For parts of 100, 100 and 300 MB and 3 copies, memoryFor", memoryFor(parts, 3), 1500);'),
      ],
      solution: `// ---- the stock part (finished) ----
const stock = { lamp: 3, chair: 5 };
const history = [];
function takeFromShelf(item) {
  stock[item] = stock[item] - 1;
  history.push("out: " + item);
}
function putBack(item) {
  stock[item] = stock[item] + 1;
  history.push("back: " + item);
}

// ---- the billing part (finished) ----
function createInvoice(item, price) {
  return { item: item, total: price };
}

// ---- the orders part ----
function placeOrder(item, price) {
  takeFromShelf(item);
  return createInvoice(item, price);
}

function cancelOrder(item) {
  putBack(item);
}

function memoryFor(parts, copies) {
  let total = 0;
  for (const part of parts) {
    total = total + part.memory;
  }
  return total * copies;
}

console.log(placeOrder("lamp", 25));
cancelOrder("lamp");
console.log(history);
console.log(memoryFor([{ name: "notes", memory: 100 }, { name: "pictures", memory: 300 }], 3));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'monolith-check',
      title: 'One Program or Not?',
      brief: 'Decide what a monolith does well, where it struggles, and what to do about it.',
      difficulty: 2,
      xp: 110,
      passThreshold: 0.8,
      hints: ['A monolith is about being one program, not about being messy.', 'Everything inside one program shares its fate: its speed and its crashes.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'Three developers are starting a new product. They are not yet sure which features users will want. What is the best starting architecture?',
          options: [
            { id: 'a', text: 'One well-organised monolith, with clear folders for each part.' },
            { id: 'b', text: 'A separate program for every feature, from day one.', feedback: 'That adds network calls and many deploys before they know the right boundaries. Moving code between programs is slow.' },
            { id: 'c', text: 'One giant file with no structure, to move fast.', feedback: 'One program is fine, but no structure turns it into a big ball of mud.' },
          ],
          correct: ['a'],
          explanation: 'A monolith is cheap to build and change while a product finds its shape. Clear folders keep it from tangling.',
        },
        {
          id: 'q2', type: 'choice', style: 'concept',
          prompt: 'What makes an app a monolith?',
          options: [
            { id: 'a', text: 'All its parts are built and deployed together, as one program.' },
            { id: 'b', text: 'Its code is badly organised.', feedback: 'That is a big ball of mud. A monolith can be neatly organised.' },
            { id: 'c', text: 'It has more than a thousand files.', feedback: 'Size does not decide it. A tiny app in one program is a monolith too.' },
            { id: 'd', text: 'It uses a database.', feedback: 'Almost every kind of app uses a database. That is not what makes it a monolith.' },
          ],
          correct: ['a'],
          explanation: 'One codebase, one program, one deploy. Size and tidiness are separate questions.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'In a monolith, a bug in the PDF report keeps adding items to an array until the program runs out of memory. What happens to sign-in and notes?',
          options: [
            { id: 'a', text: 'They stop too, because they run in the same program.' },
            { id: 'b', text: 'They keep working, because they are in different folders.', feedback: 'Folders do not separate running code. Everything runs in one program and shares its memory.' },
            { id: 'c', text: 'Only the report page stops.', feedback: 'When the program runs out of memory, the whole program stops, not one page.' },
          ],
          correct: ['a'],
          explanation: 'Every part of a monolith shares one program. If that program stops, every feature stops with it.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept',
          prompt: 'Select ALL the strengths of a monolith.',
          options: [
            { id: 'a', text: 'There is only one program to deploy.' },
            { id: 'b', text: 'Parts call each other with fast function calls.' },
            { id: 'c', text: 'One transaction can cover changes made by several parts.' },
            { id: 'd', text: 'A bug in one part can never affect the others.', feedback: 'The opposite: one part that crashes the program stops every part.' },
            { id: 'e', text: 'Each team can ship its part whenever it likes.', feedback: 'In a monolith, everyone ships the same program together.' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: 'One program means one deploy, fast calls and one shared database. It also means shared crashes and shared releases.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'A developer says: "Our app is a monolith, so of course it is a big ball of mud. We must rewrite it as many programs." What is the best reply?',
          options: [
            { id: 'a', text: 'Mud means missing structure. First give the code clear boundaries inside the one program.' },
            { id: 'b', text: 'Agreed: every monolith is a big ball of mud.', feedback: 'A monolith can be neatly organised. The mess comes from missing boundaries.' },
            { id: 'c', text: 'Agreed: splitting it up will remove the mess by itself.', feedback: 'Splitting messy code into many programs keeps the mess, and adds network calls between the pieces.' },
          ],
          correct: ['a'],
          explanation: 'Structure is the fix for mud. Being one program is a separate choice.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'At busy times, only the picture-resizing part of a monolith is overloaded. What does being a monolith force you to do?',
          options: [
            { id: 'a', text: 'Run extra copies of the whole app, including all the parts that are not busy.' },
            { id: 'b', text: 'Run extra copies of just the resizing part.', feedback: 'That only works if resizing is its own program. In a monolith, it is part of one program.' },
            { id: 'c', text: 'Nothing can be done.', feedback: 'You can run more copies of the whole app. It just costs more than adding power to one part.' },
          ],
          correct: ['a'],
          explanation: 'A monolith grows as a whole. That is fine until one part needs far more power than the rest.',
        },
      ],
    },
  ],
  masteryRequires: ['monolith-match', 'monolith-check'],
};

/* ================================================================== */
/* arch.layered                                                         */
/* ================================================================== */

const layered: Lesson = {
  estimatedMinutes: 45,
  objectives: [
    { id: 'o1', text: 'Name the three usual layers, and place a line of server code in the right one.' },
    { id: 'o2', text: 'Explain the dependency rule: a layer only uses the layer just below it.' },
    { id: 'o3', text: 'Find layer violations in a list of files and the files they import.' },
    { id: 'o4', text: 'Explain how a domain that defines a NotesStore can work with any storage.' },
  ],
  newTerms: [
    { term: 'layered architecture', plain: 'A way to organise an app in stacked layers, each with one kind of job. Each layer only uses the layer below it.', concept: 'layered' },
    { term: 'presentation layer', plain: 'The top layer. It talks to the outside world: it reads HTTP requests and sends responses.', concept: 'layered' },
    { term: 'domain layer', plain: 'The middle layer. It holds the business rules of the app, and knows nothing about HTTP or storage.', concept: 'layered' },
    { term: 'data access layer', plain: 'The bottom layer. It reads and writes the stored data, and nothing else does.' },
    { term: 'dependency', plain: 'Something a piece of code needs in order to work. If file A imports file B, B is a dependency of A.' },
    { term: 'interface', plain: 'An agreed list of functions, with what each one takes and gives back. Any object that has them can be used.' },
    { term: 'database', plain: 'A program that stores an app\'s data safely, so it can be found again later, even after a restart.', concept: 'database' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Layers are like the departments of a hotel',
      intro: 'A hotel runs smoothly because each department has one job, and requests travel in one direction.',
      pairs: [
        { icon: '🛎️', everyday: 'The reception desk talks to guests', idea: 'The [[presentation layer]] reads requests and sends responses' },
        { icon: '📘', everyday: 'The manager\'s rulebook: "no check-in before 2 pm"', idea: 'The [[domain layer]] holds the business rules' },
        { icon: '🗄️', everyday: 'The records office keeps every booking', idea: 'The [[data access layer]] reads and writes the stored data' },
        { icon: '🪜', everyday: 'Reception asks the manager, the manager asks records. Records never gives orders to reception', idea: 'Each layer only uses the layer just below it' },
        { icon: '📋', everyday: 'The manager writes a job description: "must find a booking by its number". Any clerk who fits can do it', idea: 'The domain defines the [[interface]] it needs, and the data layer fills it' },
      ],
      limits: 'In a hotel, the manager can still walk into the records office. In code, the domain does not even need to know which records office exists. It only knows the job description, and gets handed a clerk who fits.',
    },
    {
      kind: 'text',
      heading: 'Three layers you already know',
      body: 'You have already split a server into a controller, a service and a repository. **[[layered architecture|Layered architecture]]** is the general name for that idea. It stacks the code in layers, and each layer has one kind of job.\n\n- **[[presentation layer|Presentation layer]]** (top): routes and controllers. It speaks HTTP.\n- **[[domain layer|Domain layer]]** (middle): services and business rules. Some teams call it the business layer.\n- **[[data access layer|Data access layer]]** (bottom): repositories. It talks to the storage, such as a [[database]].\n\nSome teams split the middle into two layers, or add more. The idea stays the same: clear jobs, stacked in order.',
    },
    {
      kind: 'steps',
      heading: 'What belongs where',
      steps: [
        { title: 'Presentation: talk to the outside world', detail: 'Reads `req.params` and `req.body`, calls the domain with plain values, and turns the result into a status code and JSON.' },
        { title: 'Domain: decide', detail: 'Checks the business rules, such as "a title may not be empty". Gives back plain results. It never imports Express, and never runs a database query.' },
        { title: 'Data access: remember', detail: 'Finds, saves and deletes data. It knows exactly how the data is stored. Nothing above it does.' },
      ],
    },
    {
      kind: 'trace',
      heading: 'One rename, from top to bottom and back',
      intro: 'A small model with one function per layer. The controller gets plain values here, instead of req and res. Follow the question down and the answer up.',
      code: `const notes = [{ id: 1, title: "Milk" }];
function findById(id) {
  return notes.find((n) => n.id === id);
}
function rename(id, title) {
  const note = findById(id);
  if (note === undefined) return { ok: false, reason: "not-found" };
  note.title = title;
  return { ok: true, note: note };
}
function renameController(id, title) {
  const result = rename(id, title);
  return result.ok ? 200 : 404;
}
console.log(renameController(1, "Bread"));
console.log(renameController(9, "Bread"));`,
      steps: [
        { line: 15, say: 'A request arrives: rename note 1 to "Bread".', vars: { notes: '[{ id: 1, title: "Milk" }]' } },
        { line: 12, say: 'Top layer. The controller asks the domain, with plain values.', vars: { notes: '[{ id: 1, title: "Milk" }]', id: '1', title: '"Bread"' } },
        { line: 6, say: 'Middle layer. The domain needs the note, so it asks the data access layer.', vars: { notes: '[{ id: 1, title: "Milk" }]', id: '1', title: '"Bread"' } },
        { line: 3, say: 'Bottom layer. Only this function knows that the notes live in an array.', vars: { notes: '[{ id: 1, title: "Milk" }]', id: '1' } },
        { line: 8, say: 'Back in the domain. The note exists, so its title changes.', vars: { notes: '[{ id: 1, title: "Bread" }]', note: '{ id: 1, title: "Bread" }', title: '"Bread"' } },
        { line: 9, say: 'The domain gives back a plain result. It says nothing about status codes.', vars: { notes: '[{ id: 1, title: "Bread" }]', note: '{ id: 1, title: "Bread" }' } },
        { line: 13, say: 'Back at the top. The controller turns "ok" into a status code.', vars: { notes: '[{ id: 1, title: "Bread" }]', result: '{ ok: true, note: … }' } },
        { line: 15, say: 'The answer is 200.', vars: { notes: '[{ id: 1, title: "Bread" }]' }, out: '200' },
        { line: 7, say: 'Now note 9. The data access layer finds nothing, so the domain says "not-found".', vars: { notes: '[{ id: 1, title: "Bread" }]', id: '9', note: 'undefined' } },
        { line: 13, say: 'The controller turns that into 404. Each layer did only its own job.', vars: { notes: '[{ id: 1, title: "Bread" }]', result: '{ ok: false, reason: "not-found" }' } },
        { line: 16, say: 'The answer is 404.', vars: { notes: '[{ id: 1, title: "Bread" }]' }, out: '404' },
      ],
    },
    {
      kind: 'text',
      heading: 'The dependency rule',
      body: 'When file A imports file B, B is a [[dependency]] of A. The rule of layers is about these imports:\n\n**Each layer only uses the layer just below it.**\n\n- The presentation layer may use the domain.\n- The domain may use the data access layer.\n- A layer never uses a layer above it. The domain never imports Express, and never touches `req` or `res`.\n- A layer does not skip a level. A controller does not run database queries itself.\n\nBreaking the rule is called a leaky layer. A status code inside a service leaks HTTP down. A database query inside a controller leaks storage up.',
    },
    {
      kind: 'code',
      heading: 'Two leaks in one service file',
      language: 'js',
      code: '// domain/noteService.js\nconst express = require("express");        // leak: the domain reaches UP to HTTP\nconst dbClient = require("../db/client");  // the old way: the domain picks its own storage\n\nfunction rename(req, res) {                // leak: it takes req and res\n  // ...\n  res.status(404).json({ error: "Not found" });\n}',
      caption: 'This service can only be used from a route, and only with this one storage. Tests need a fake HTTP request and a real database.',
    },
    {
      kind: 'text',
      heading: 'Turn one arrow around',
      body: 'There is a neat trick for the domain and the data layer. Instead of importing a storage, the domain writes down what it **needs**: an [[interface]].\n\nFor notes, the domain says: "I need a `NotesStore`. It must have `findById(id)` and `save(note)`." The data access layer then provides objects that fit. One keeps notes in an array. Another uses a database.\n\nOne start-up file builds the store and hands it to the service. You did exactly this with `createNoteService(repo)`. Now the domain imports nothing from the layers around it.\n\nThis does not break the rule. The simple rule allows the domain to import the data layer below it. With an interface, the domain stops importing storage at all. The data layer just provides objects with the functions the domain asked for. In JavaScript that needs no import, only matching function names.\n\nBoth shapes are fine. The interface version is easier to swap and to test.',
    },
    {
      kind: 'code',
      heading: 'The domain names what it needs',
      language: 'js',
      code: '// domain/noteService.js\n// A NotesStore has: findById(id) and save(note).\nfunction createNoteService(store) {      // any NotesStore will do\n  function rename(id, title) {\n    if (title.trim() === "") return { ok: false, reason: "invalid" };\n    const note = store.findById(id);\n    if (!note) return { ok: false, reason: "not-found" };\n    note.title = title.trim();\n    store.save(note);\n    return { ok: true, note: note };\n  }\n  return { rename: rename };\n}',
      caption: 'JavaScript has no special word for an interface. Here it is a comment that lists the functions. The service imports no storage and no HTTP code.',
    },
    {
      kind: 'trace',
      heading: 'Checking imports against the rule',
      intro: 'Each layer gets a level. A file may import from its own layer, or from exactly one level below. Watch three imports being checked.',
      code: 'const level = { presentation: 3, domain: 2, data: 1 };\nconst imports = [\n  { from: "presentation", to: "domain" },\n  { from: "domain", to: "presentation" },\n  { from: "presentation", to: "data" },\n];\nfor (const imp of imports) {\n  const gap = level[imp.from] - level[imp.to];\n  const ok = gap === 0 || gap === 1;\n  console.log(imp.from + " -> " + imp.to + ": " + (ok ? "ok" : "not allowed"));\n}',
      steps: [
        { line: 1, say: 'Give each layer a level. The top layer gets the biggest number.', vars: { level: '{ presentation: 3, domain: 2, data: 1 }' } },
        { line: 2, say: 'List three imports to check: which layer imports which.', vars: { level: '{ presentation: 3, domain: 2, data: 1 }', imports: '[3 imports]' } },
        { line: 7, say: 'Take the first import: presentation imports domain.', vars: { imp: '{ from: "presentation", to: "domain" }' } },
        { line: 8, say: 'The gap is 3 - 2 = 1: exactly one level down.', vars: { imp: '{ from: "presentation", to: "domain" }', gap: '1' } },
        { line: 9, say: 'A gap of 0 or 1 is allowed.', vars: { imp: '{ from: "presentation", to: "domain" }', gap: '1', ok: 'true' } },
        { line: 10, say: 'Print the verdict.', vars: { imp: '{ from: "presentation", to: "domain" }', gap: '1', ok: 'true' }, out: 'presentation -> domain: ok' },
        { line: 7, say: 'Next: the domain imports the presentation layer.', vars: { imp: '{ from: "domain", to: "presentation" }' } },
        { line: 8, say: 'The gap is 2 - 3 = -1. A negative gap means the import points UP.', vars: { imp: '{ from: "domain", to: "presentation" }', gap: '-1' } },
        { line: 9, say: 'Neither 0 nor 1, so it is not allowed.', vars: { imp: '{ from: "domain", to: "presentation" }', gap: '-1', ok: 'false' } },
        { line: 10, say: 'This is the "service imports Express" leak.', vars: { imp: '{ from: "domain", to: "presentation" }', gap: '-1', ok: 'false' }, out: 'domain -> presentation: not allowed' },
        { line: 7, say: 'Last: presentation imports the data layer directly.', vars: { imp: '{ from: "presentation", to: "data" }' } },
        { line: 8, say: 'The gap is 3 - 1 = 2. It skips the domain.', vars: { imp: '{ from: "presentation", to: "data" }', gap: '2' } },
        { line: 9, say: 'Skipping a level is not allowed either.', vars: { imp: '{ from: "presentation", to: "data" }', gap: '2', ok: 'false' } },
        { line: 10, say: 'This is the "controller runs its own query" leak. The business rules get skipped.', vars: { imp: '{ from: "presentation", to: "data" }', gap: '2', ok: 'false' }, out: 'presentation -> data: not allowed' },
      ],
    },
    {
      kind: 'code',
      heading: 'From a file name to a level',
      language: 'js',
      code: `const level = { presentation: 3, domain: 2, data: 1 };
const layerOf = { "noteService.js": "domain", "express": "presentation" };

const layer = layerOf["noteService.js"];          // "domain"
console.log(level[layer]);                        // 2
console.log(level[layerOf["express"]]);           // 3, both steps in one line`,
      caption: 'A checking tool starts with file names. It looks up the layer of a file, and then the level of that layer. The names contain a dot, so they go in square brackets with quotes.',
    },
    {
      kind: 'text',
      heading: 'What layers give you, and what they cost',
      body: 'The benefits:\n\n- **Replaceable parts:** swap the storage by writing a new data layer. The domain does not change.\n- **A testable domain:** test the rules with a tiny in-memory store. No server, no database.\n- **Clear places for code:** everyone knows where a new rule or a new query goes.\n\nThe costs:\n\n- **Pass-through code:** often a service just hands a call straight to the repository. That is extra code that does nothing new.\n- **Too many layers:** some apps stack five or six thin layers. Then one small change touches six files. People call this "lasagne code".\n- **Leaks creep in:** under time pressure, someone puts a query in a controller "just once".',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'The most common leak: rules that skip the domain',
      body: 'A controller that reads the storage directly feels quicker. But it skips the domain, and so it skips the business rules. Soon the same rule is written in two places, and the two copies drift apart.\n\nIf a controller needs data, add a function to the domain, even a short pass-through one.',
    },
    {
      kind: 'summary',
      points: [
        'Layered architecture stacks code by job: presentation (HTTP), domain (business rules) and data access (storage).',
        'Each layer only uses the layer just below it. No imports upward, and no skipping a level.',
        'The domain can define the interface it needs, such as a NotesStore. The data layer fills it, and a start-up file wires them together.',
        'Layers make parts replaceable and the domain easy to test. They cost pass-through code, and too many layers become lasagne.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Running a database query straight from a controller, to save time.', why: 'It skips the domain, so the business rules are skipped or copied. Storage details now live in two layers.', fix: 'Add a function to the domain that calls the data layer, even if it only passes the call on.' },
    { mistake: 'Importing Express, or using req and res, inside the domain.', why: 'The rules can then only run inside a route. Tests and scripts need fake HTTP requests.', fix: 'Let the presentation layer read the request, and pass plain values down.' },
    { mistake: 'Adding layer after layer "to be safe".', why: 'Each layer adds files and pass-through code. One small change then touches many files.', fix: 'Start with the three layers. Add another only when it has a real job to do.' },
  ],
  realWorld: [
    'Many backend projects have folders such as routes, services and repositories: one folder per layer.',
    'Teams that move to a new database often only rewrite the data access layer, because the domain only knows the interface.',
    'Business rules that live in the domain can be tested in milliseconds, with no server running.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'layers-warmup',
      title: 'One Small Job per Layer',
      brief: 'Write one short function for each of the three layers. It is a model: no server and no database.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: give back what `find` finds: `return notes.find((n) => n.id === id);`.',
        'Job 2: `title.trim()` removes the spaces at both ends. So `return title.trim() !== "";` says whether anything is left.',
        'Job 3: one `if` per case. `if (result.ok) return 200;`, then `if (result.reason === "invalid") return 400;`, and last `return 404;`.',
      ],
      starterCode: `const notes = [{ id: 1, title: "Milk" }, { id: 2, title: "Call Bo" }];

// 1. Data access layer: give back the note with this id.
//    Use find. It gives back undefined when nothing fits.
function findById(id) {

}

// 2. Domain layer: the rule is that a title may not be empty.
//    Give back true for a good title, and false for an empty one.
//    Only spaces count as empty too. trim() removes the outer spaces.
function isGoodTitle(title) {

}

// 3. Presentation layer: turn a plain result into a status code.
//    { ok: true }                       gives 200
//    { ok: false, reason: "invalid" }   gives 400
//    { ok: false, reason: "not-found" } gives 404
function toStatus(result) {

}

console.log(findById(2));
console.log(isGoodTitle("   "));
console.log(toStatus({ ok: false, reason: "not-found" }));
`,
      tests: [
        gives('t1', 'The data access layer finds a note by its id', ['findById(2)', { id: 2, title: 'Call Bo' }], ['findById(1)', { id: 1, title: 'Milk' }]),
        beCheck('t2', 'An unknown id gives back undefined', 'same("findById(99)", findById(99), undefined); must(findById(1) !== undefined, "findById(1) gave back undefined too. Is there a return?");'),
        gives('t3', 'The domain accepts a real title, and refuses an empty one', ['isGoodTitle("Bread")', true], ['isGoodTitle("")', false], ['isGoodTitle("   ")', false]),
        gives('t4', 'The presentation layer picks the status code', ['toStatus({ ok: true })', 200], ['toStatus({ ok: false, reason: "invalid" })', 400], ['toStatus({ ok: false, reason: "not-found" })', 404]),
      ],
      solution: `const notes = [{ id: 1, title: "Milk" }, { id: 2, title: "Call Bo" }];

function findById(id) {
  return notes.find((n) => n.id === id);
}

function isGoodTitle(title) {
  return title.trim() !== "";
}

function toStatus(result) {
  if (result.ok) return 200;
  if (result.reason === "invalid") return 400;
  return 404;
}

console.log(findById(2));
console.log(isGoodTitle("   "));
console.log(toStatus({ ok: false, reason: "not-found" }));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'layer-check',
      title: 'The Layer Inspector',
      brief: 'Write `findViolations(files)`: look at every import in a small app, and list the ones that break the dependency rule.',
      difficulty: 3,
      xp: 170,
      hints: [
        'Loop over the files, and inside that, over each file\'s imports.',
        'Find the layer of both names with `layerOf[...]`, then their levels with `level[...]`.',
        'The gap is level of the importing file minus level of the imported name. Only 0 and 1 are allowed.',
        'Push `file.name + " -> " + target` for each import that is not allowed.',
      ],
      starterCode: '// A small model of a tool that checks layer rules.\n// It checks the simple downward rule: a layer may use the layer just below.\n// So the domain importing the data layer passes. (A domain that uses an\n// interface, like noteService.js, imports no storage at all, and passes too.)\n// Each layer has a level. The top layer has the biggest number.\nconst level = { presentation: 3, domain: 2, data: 1 };\n\n// Which layer each file or library belongs to.\nconst layerOf = {\n  "express": "presentation",              // the HTTP library\n  "notesController.js": "presentation",\n  "notesRoutes.js": "presentation",\n  "noteService.js": "domain",\n  "noteRules.js": "domain",\n  "reportService.js": "domain",          // a domain file that imports the data layer the simple way\n  "notesRepo.js": "data",\n  "dbClient": "data",                     // the library that talks to the database\n};\n\n// findViolations(files)\n// files is a list like: [{ name: "noteService.js", imports: ["noteRules.js"] }]\n// 1. Go through every file, and every name in its imports.\n// 2. gap = level of the file\'s layer - level of the imported name\'s layer.\n// 3. A gap of 0 (same layer) or 1 (one level down) is fine.\n//    Anything else breaks the rule: upward (negative) or skipping (2).\n// 4. Give back a list of texts like "noteService.js -> express",\n//    in the order you found them. No problems: give back an empty list.\nfunction findViolations(files) {\n  const problems = [];\n  // your code here\n  return problems;\n}\n\nconsole.log(findViolations([\n  { name: "notesController.js", imports: ["express", "noteService.js"] },\n  { name: "noteService.js", imports: ["express", "noteRules.js"] },\n  { name: "reportService.js", imports: ["notesRepo.js"] },\n]));\n',
      tests: [
        violations('t1', 'A clean app has no problems', [{ name: 'notesController.js', imports: ['express', 'noteService.js'] }, { name: 'noteService.js', imports: ['noteRules.js'] }, { name: 'reportService.js', imports: ['notesRepo.js'] }, { name: 'notesRepo.js', imports: ['dbClient'] }], []),
        violations('t2', 'The domain importing Express is reported (an upward import)', [{ name: 'noteService.js', imports: ['express'] }], ['noteService.js -> express']),
        violations('t3', 'A controller using the database library directly is reported (it skips the domain)', [{ name: 'notesController.js', imports: ['dbClient'] }], ['notesController.js -> dbClient']),
        violations('t4', 'The data layer importing a controller is reported', [{ name: 'notesRepo.js', imports: ['notesController.js'] }], ['notesRepo.js -> notesController.js']),
        violations('t5', 'Imports inside the same layer are fine', [{ name: 'noteService.js', imports: ['noteRules.js'] }, { name: 'notesRoutes.js', imports: ['notesController.js'] }], []),
        violations('t6', 'Every problem is listed, in the order found', [{ name: 'noteService.js', imports: ['notesRepo.js', 'express', 'notesController.js'] }, { name: 'notesRoutes.js', imports: ['notesRepo.js'] }], ['noteService.js -> express', 'noteService.js -> notesController.js', 'notesRoutes.js -> notesRepo.js']),
        violations('t7', 'A file with no imports is fine', [{ name: 'noteRules.js', imports: [] }], []),
      ],
      solution: '// A small model of a tool that checks layer rules.\n// It checks the simple downward rule: a layer may use the layer just below.\n// So the domain importing the data layer passes. (A domain that uses an\n// interface, like noteService.js, imports no storage at all, and passes too.)\n// Each layer has a level. The top layer has the biggest number.\nconst level = { presentation: 3, domain: 2, data: 1 };\n\n// Which layer each file or library belongs to.\nconst layerOf = {\n  "express": "presentation",              // the HTTP library\n  "notesController.js": "presentation",\n  "notesRoutes.js": "presentation",\n  "noteService.js": "domain",\n  "noteRules.js": "domain",\n  "reportService.js": "domain",          // a domain file that imports the data layer the simple way\n  "notesRepo.js": "data",\n  "dbClient": "data",                     // the library that talks to the database\n};\n\nfunction findViolations(files) {\n  const problems = [];\n  for (const file of files) {\n    for (const target of file.imports) {\n      const gap = level[layerOf[file.name]] - level[layerOf[target]];\n      if (gap !== 0 && gap !== 1) {\n        problems.push(file.name + " -> " + target);\n      }\n    }\n  }\n  return problems;\n}\n\nconsole.log(findViolations([\n  { name: "notesController.js", imports: ["express", "noteService.js"] },\n  { name: "noteService.js", imports: ["express", "noteRules.js"] },\n  { name: "reportService.js", imports: ["notesRepo.js"] },\n]));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'layered-check',
      title: 'Layer Review',
      brief: 'Read some server code and decide which layer rules it follows or breaks.',
      difficulty: 3,
      xp: 120,
      passThreshold: 0.8,
      hints: ['Imports go down one level at a time, never up.', 'The domain knows the rules, and only the interface of its storage.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'This is a domain file. Which rule does it break?',
          code: '// domain/orderService.js\nconst express = require("express");\n\nfunction placeOrder(req, res) {\n  if (req.body.items.length === 0) return res.status(400).json({ error: "Empty order" });\n  // ...\n}',
          options: [
            { id: 'a', text: 'The domain reaches up to the presentation layer: it imports Express and uses req and res.' },
            { id: 'b', text: 'It skips the data access layer.', feedback: 'It does not touch storage at all here. The problem is HTTP inside the domain.' },
            { id: 'c', text: 'None: a domain file may send responses.', feedback: 'Sending responses is the presentation layer\'s job. The domain gives back plain results.' },
          ],
          correct: ['a'],
          explanation: 'The domain should take plain values, such as a list of items, and give back a result. The presentation layer turns that into 400 or 201.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'A controller does this. What is the problem?',
          code: 'app.get("/orders/:id", (req, res) => {\n  const order = dbClient.query("find order", Number(req.params.id));\n  res.json(order);\n});',
          options: [
            { id: 'a', text: 'It skips the domain, so any business rule for showing orders is skipped too.' },
            { id: 'b', text: 'Controllers must never call functions.', feedback: 'Controllers call the domain all the time. The problem is calling the storage directly.' },
            { id: 'c', text: 'Nothing: it is shorter, so it is better.', feedback: 'Shorter today, but storage details now live in the presentation layer, and rules can be bypassed.' },
          ],
          correct: ['a'],
          explanation: 'This is a leaky layer. Storage details have leaked up into the presentation layer, and the domain is bypassed.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'The notes move from an in-memory array to a database. The domain only uses a NotesStore interface. What has to change?',
          options: [
            { id: 'a', text: 'A new store in the data access layer, plus the one start-up line that hands it to the service.' },
            { id: 'b', text: 'The service, the controllers and the routes.', feedback: 'They only know the NotesStore functions. If the new store has the same functions, they do not change.' },
            { id: 'c', text: 'Every business rule.', feedback: 'The rules do not care where notes are stored. That is the point of the interface.' },
          ],
          correct: ['a'],
          explanation: 'The domain depends on the interface, not on one storage. Write a new store that fits it, and hand it in.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept',
          prompt: 'Who decides which functions a NotesStore must have?',
          options: [
            { id: 'a', text: 'The domain. It writes down what it needs, and the data layer provides objects that fit.' },
            { id: 'b', text: 'The database. The domain must use whatever the database offers.', feedback: 'That would tie the domain to one storage. The domain states its needs instead.' },
            { id: 'c', text: 'Express.', feedback: 'Express is HTTP. It has nothing to do with how notes are stored.' },
          ],
          correct: ['a'],
          explanation: 'This turns one arrow around: the data layer follows the domain\'s list, so the domain imports no storage code.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'A small app has seven layers. Changing the label on one field means editing seven files, most of which just pass the value on. What is the best description?',
          options: [
            { id: 'a', text: 'Too many layers ("lasagne"). Each layer should have a real job.' },
            { id: 'b', text: 'Perfect layering: more layers are always safer.', feedback: 'Every layer costs files and pass-through code. Layers without a job are only cost.' },
            { id: 'c', text: 'A leaky layer.', feedback: 'Nothing leaks here. The problem is the number of layers, not code in the wrong one.' },
          ],
          correct: ['a'],
          explanation: 'Layers are a tool. Three clear layers suit most apps. Add more only when they earn their place.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept',
          prompt: 'Select ALL the real benefits of keeping to the layers.',
          options: [
            { id: 'a', text: 'The business rules can be tested without a server or a database.' },
            { id: 'b', text: 'The storage can be swapped without changing the domain.' },
            { id: 'c', text: 'Everyone knows where a new rule or a new query goes.' },
            { id: 'd', text: 'The app runs faster, because there are more layers.', feedback: 'Layers add a few function calls. They help people, not speed.' },
            { id: 'e', text: 'There are fewer files to keep.', feedback: 'Layers usually mean more files, not fewer. That is one of their costs.' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: 'Layers make code easier to test, change and find your way around. They cost some extra files and pass-through code.',
        },
      ],
    },
  ],
  masteryRequires: ['layer-check', 'layered-check'],
};

/* ================================================================== */
/* arch.modular-monolith                                                */
/* ================================================================== */

const modularMonolith: Lesson = {
  estimatedMinutes: 45,
  objectives: [
    { id: 'o1', text: 'Explain how a modular monolith splits one program into modules by business area.' },
    { id: 'o2', text: 'Decide whether an import respects a module\'s public interface or reaches into its private files.' },
    { id: 'o3', text: 'Explain why each module should own its data, and how other modules get at it.' },
    { id: 'o4', text: 'Write a boundary checker that allows imports of another module\'s index file only.' },
  ],
  newTerms: [
    { term: 'modular monolith', plain: 'A monolith split inside into modules by business area. Each module hides its own code and data, and offers a few public functions.', concept: 'modular-monolith' },
    { term: 'business module', plain: 'A folder of code for one business area, such as billing or the catalogue. It is bigger than one JavaScript module, which is one file.' },
    { term: 'public interface', plain: 'The few functions a module offers to the rest of the app. Here it is the module\'s index.js file.' },
    { term: 'internals', plain: 'The files a module keeps to itself. Other modules must not import them.' },
    { term: 'boundary', plain: 'The line around a module. Calls may cross it only through the module\'s public interface.' },
    { term: 'deploy', plain: 'To copy a new version of an app onto the computers that run it, and start it there.', concept: 'deployment' },
    { term: 'database', plain: 'A program that stores an app\'s data safely, so it can be found again later. It keeps data in tables of rows.', concept: 'database' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A modular monolith is like a department store',
      intro: 'A big department store sells shoes, toys and food under one roof. It still runs smoothly, because each department keeps to itself.',
      pairs: [
        { icon: '🏬', everyday: 'One building, with one opening time', idea: 'One program, which you [[deploy]] as one unit' },
        { icon: '👟', everyday: 'Separate departments: shoes, toys, food', idea: '[[business module|Business modules]] split by business area: accounts, catalogue, billing' },
        { icon: '🛎️', everyday: 'Each department has a counter for everyone else', idea: 'Each module has a [[public interface]]: its index.js' },
        { icon: '📦', everyday: 'Each department has its own stock room, staff only', idea: 'Each module keeps its [[internals]] and its data private' },
        { icon: '📞', everyday: 'Departments phone each other\'s counters, not each other\'s stock rooms', idea: 'Modules call each other only through public interfaces, with plain function calls' },
      ],
      limits: 'Walls in a store are real. In code, nothing stops one module from importing another\'s private file, unless a checking tool forbids it. And when the store closes, every department closes: all modules still run, and stop, as one program.',
    },
    {
      kind: 'text',
      heading: 'Slicing the other way',
      body: 'Layers slice an app by kind of job: presentation, domain, data access. That is a horizontal slice. In a big app, each layer still grows huge. The billing rules end up next to the catalogue rules, and anything can call anything.\n\nA **[[modular monolith]]** also slices the app by business area. Billing, catalogue and accounts each become a [[business module]]: a folder with all the code for that area. Inside, a module can still have its own layers.\n\nIt is still one monolith. It is one program, deployed as one unit. The difference is inside: strong walls between the modules.',
    },
    {
      kind: 'steps',
      heading: 'The three rules of a module',
      steps: [
        { title: 'A public front: index.js', detail: 'Each module offers a few functions in its index.js file. That is its [[public interface]]. Everything else is [[internals]].' },
        { title: 'Talk only through the front', detail: 'Other modules may import `billing/index.js`, and nothing else from billing. Their calls are plain function calls: fast, with no network.' },
        { title: 'Own your data', detail: 'Billing alone reads and writes the billing tables in the [[database]]. If orders needs an invoice, it asks billing\'s public functions.' },
      ],
    },
    {
      kind: 'code',
      heading: 'One app, three modules',
      language: 'text',
      code: 'src/\n  accounts/\n    index.js          public: what other modules may use\n    accountService.js\n    accountRepo.js\n  billing/\n    index.js          public\n    invoiceRules.js   private\n    invoiceRepo.js    private, the only code that touches the invoice tables\n  catalogue/\n    index.js          public\n    priceRules.js     private\n  main.js             starts the one program',
      caption: 'Each folder is a business module. Only the index.js files are doors through the walls.',
    },
    {
      kind: 'code',
      heading: 'The front door of billing',
      language: 'js',
      code: '// billing/index.js: the only file other modules may import\nconst invoices = require("./invoiceService");\n\nmodule.exports = {\n  createInvoice: invoices.createInvoice,   // public\n  invoicesFor: invoices.invoicesFor,       // public\n};\n// invoiceRules.js and invoiceRepo.js are not listed: they stay private',
      caption: 'Other modules write `require("../billing")`, which loads this index.js. Billing can rewrite its private files freely, as long as these two functions keep working.',
    },
    {
      kind: 'code',
      heading: 'Asking at the door keeps the inside free',
      language: 'js',
      code: `// billing today: the invoices are in a list
const billing = {
  invoices: [{ userId: 7, total: 25 }, { userId: 7, total: 10 }],
  totalFor: function (userId) {
    let sum = 0;
    for (const invoice of billing.invoices) {
      if (invoice.userId === userId) sum = sum + invoice.total;
    }
    return sum;
  },
};

console.log(billing.invoices[0].total); // reaching in: breaks when the list changes
console.log(billing.totalFor(7));       // asking: 35, whatever happens inside`,
      caption: 'Suppose billing renames invoices to bills, or stores them in another way. Everything that reached in breaks. Code that asks with totalFor never notices.',
    },
    {
      kind: 'sequence',
      heading: 'Placing an order across three modules',
      intro: 'Watch the orders module use the catalogue and billing through their front doors. Then a shortcut gets caught.',
      lanes: [
        { id: 'orders', label: 'Orders module', icon: '🛒', sub: 'orders/' },
        { id: 'catalogue', label: 'Catalogue module', icon: '📚', sub: 'catalogue/' },
        { id: 'billing', label: 'Billing module', icon: '🧾', sub: 'billing/' },
        { id: 'checker', label: 'Checking tool', icon: '🔍', sub: 'runs before each release' },
      ],
      steps: [
        { from: 'orders', to: 'catalogue', label: 'catalogue.priceOf(7)', note: 'Orders needs a price. It calls the catalogue\'s public function. It is a plain function call inside the same program.' },
        { from: 'catalogue', to: 'orders', label: '25', note: 'The catalogue works out the price with its private rules, and gives back the answer.', tone: 'good' },
        { from: 'orders', to: 'billing', label: 'billing.createInvoice(7, 25)', note: 'Orders asks billing for an invoice, through billing\'s index.js.' },
        { from: 'billing', label: 'Writes its own invoice table', note: 'Only billing touches the invoice tables. Nobody else knows how they look inside.' },
        { from: 'billing', to: 'orders', label: 'invoice 88', note: 'Billing gives back the new invoice\'s id.', tone: 'good' },
        { from: 'orders', label: 'New code: require("../billing/invoiceRepo")', note: 'A developer wants a shortcut. They import billing\'s private repository directly.', tone: 'bad' },
        { from: 'checker', to: 'orders', label: 'Not allowed: use billing\'s index.js', note: 'The checking tool reads every import. Crossing a wall through a private file fails the check, so the shortcut never ships.', tone: 'bad' },
      ],
    },
    {
      kind: 'text',
      heading: 'Keeping the walls up',
      body: 'Good intentions fade. Under time pressure, someone always takes the shortcut. So teams make a tool check the walls.\n\nMany teams use a checking tool that reads every import in the codebase. It fails the check when an import crosses a [[boundary]] through a private file. Some languages and tools can also mark files as private to their package.\n\nData needs the same care. If billing\'s tables are read by five other modules, billing can never change them. So each module owns its tables, and others ask through its functions.',
    },
    {
      kind: 'code',
      heading: 'How a tool reads a path',
      language: 'js',
      code: `const parts = "billing/invoiceRepo.js".split("/");  // cut the text at every /
console.log(parts);       // ["billing", "invoiceRepo.js"]
console.log(parts[0]);    // "billing": the module
console.log(parts[1]);    // "invoiceRepo.js": the file`,
      caption: '`split("/")` cuts a text into a list, at every slash. Now a tool can compare modules and files. Same module? Fine. Another module? Then the file must be index.js.',
    },
    {
      kind: 'text',
      heading: 'Why teams like it',
      body: 'A modular monolith gets many of the benefits of separate programs, without network calls:\n\n- **Teams own areas:** the billing team works inside billing/, and rarely touches other folders.\n- **Changes stay local:** billing can rewrite its private files without breaking anyone.\n- **Still simple to run:** one program, one deploy, and calls that are plain function calls.\n- **A path for later:** if one module one day must run as its own program, its public interface is already clear. The calls to it become network calls behind the same functions.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Folders alone are not walls',
      body: 'Putting code into folders named billing and catalogue changes nothing by itself. If any file can still import any other, you have the same tangle, just better labelled.\n\nThe walls are real only when private files stay private, each module owns its data, and a tool checks every import.',
    },
    {
      kind: 'summary',
      points: [
        'A modular monolith is still one program and one deploy, split inside into modules by business area.',
        'Each module offers a small public interface (its index.js) and keeps everything else private.',
        'Modules talk only through public interfaces, with plain function calls. Each module owns its own data.',
        'A checking tool that reads every import keeps the walls from wearing away.',
        'Clear modules give teams ownership now, and make it easier to move one module out later.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Importing another module\'s private file "just this once".', why: 'That module can no longer change its own internals without breaking yours. Shortcuts pile up until the walls are gone.', fix: 'Import only the other module\'s index.js. If it lacks a function you need, ask its owners to add one.' },
    { mistake: 'Letting several modules read and write the same tables.', why: 'No module can change those tables safely, and nobody knows which rules apply to the data.', fix: 'Give each table one owning module. Others ask that module through its public functions.' },
    { mistake: 'Splitting into modules by kind of code, such as "all the helpers" or "all the repositories".', why: 'One business change then touches every module, so the walls protect nothing.', fix: 'Split by business area, such as billing or catalogue, so one change usually stays inside one module.' },
  ],
  realWorld: [
    'Shopify has written about splitting its huge main app into components with clear boundaries, checked by a tool.',
    'Teams often draw module boundaries around business words people already use, such as "orders", "billing" and "accounts".',
    'When a company later moves one module into its own program, a clean public interface makes the move far smaller.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'modules-warmup',
      title: 'Doors and Back Rooms',
      brief: 'Find the module and the front door in a path. Then repair code that walks into the back room of billing.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: cut the path and take the first piece: `return path.split("/")[0];`.',
        'Job 2: take the second piece and compare it: `return path.split("/")[1] === "index.js";`.',
        'Job 3: the loop goes away. Ask billing instead: `return "To pay: " + billing.totalFor(userId);`.',
      ],
      starterCode: `// Every path is "module/file", such as "billing/invoiceRepo.js".

// 1. Give back the module: the part before the slash.
function moduleOf(path) {

}

// 2. Give back true when the file is the front door, index.js.
//    Otherwise give back false.
function isFrontDoor(path) {

}

// The billing module. totalFor is public. The list is private.
const billing = {
  invoices: [{ userId: 7, total: 25 }, { userId: 7, total: 10 }],
  totalFor: function (userId) {
    let sum = 0;
    for (const invoice of billing.invoices) {
      if (invoice.userId === userId) sum = sum + invoice.total;
    }
    return sum;
  },
};

// 3. Repair this. It reads the private list of billing.
//    Use the public function totalFor instead.
function accountPage(billing, userId) {
  let sum = 0;
  for (const invoice of billing.invoices) {
    if (invoice.userId === userId) sum = sum + invoice.total;
  }
  return "To pay: " + sum;
}

console.log(moduleOf("billing/invoiceRepo.js"));
console.log(isFrontDoor("billing/index.js"));
console.log(accountPage(billing, 7));
`,
      tests: [
        gives('t1', 'moduleOf gives back the part before the slash', ['moduleOf("billing/invoiceRepo.js")', 'billing'], ['moduleOf("accounts/index.js")', 'accounts']),
        gives('t2', 'isFrontDoor is true only for index.js', ['isFrontDoor("billing/index.js")', true], ['isFrontDoor("billing/invoiceRepo.js")', false], ['isFrontDoor("billing/old-index.js")', false]),
        gives('t3', 'The account page still shows the right total', ['accountPage(billing, 7)', 'To pay: 35']),
        beCheck('t4', 'The page still works after billing changes its private data', 'const newBilling = { bills: {}, totalFor: (id) => (id === 7 ? 12 : 0) }; let got; try { got = accountPage(newBilling, 7); } catch (e) { must(false, "Billing renamed its private list, and the page stopped working. Does it still read billing.invoices?"); } gave("With a changed billing module, accountPage", got, "To pay: 12");'),
      ],
      solution: `function moduleOf(path) {
  return path.split("/")[0];
}

function isFrontDoor(path) {
  return path.split("/")[1] === "index.js";
}

// The billing module. totalFor is public. The list is private.
const billing = {
  invoices: [{ userId: 7, total: 25 }, { userId: 7, total: 10 }],
  totalFor: function (userId) {
    let sum = 0;
    for (const invoice of billing.invoices) {
      if (invoice.userId === userId) sum = sum + invoice.total;
    }
    return sum;
  },
};

function accountPage(billing, userId) {
  return "To pay: " + billing.totalFor(userId);
}

console.log(moduleOf("billing/invoiceRepo.js"));
console.log(isFrontDoor("billing/index.js"));
console.log(accountPage(billing, 7));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'boundary-check',
      title: 'Guard the Walls',
      brief: 'Write `importAllowed(fromPath, toPath)` and `findBreaks(imports)`: the heart of a tool that keeps modules from reaching into each other\'s private files.',
      difficulty: 3,
      xp: 170,
      hints: [
        '`"billing/invoiceRepo.js".split("/")` gives `["billing", "invoiceRepo.js"]`. Item 0 is the module, item 1 is the file.',
        'Same module: always allowed. Different module: allowed only when the file is "index.js".',
        'In findBreaks, loop over the imports and push `imp.from + " -> " + imp.to` when importAllowed says false.',
      ],
      starterCode: '// A small model of a boundary checker.\n// Every path has two parts: "module/file", such as "billing/invoiceRepo.js".\n\n// 1. importAllowed(fromPath, toPath) gives back true or false:\n//    - a file may import any file in its OWN module;\n//    - from ANOTHER module, it may only import "index.js".\nfunction importAllowed(fromPath, toPath) {\n  // your code here\n}\n\n// 2. findBreaks(imports) gets a list like\n//    [{ from: "orders/checkout.js", to: "billing/invoiceRepo.js" }]\n//    and gives back a list of texts like "orders/checkout.js -> billing/invoiceRepo.js",\n//    one for each import that is not allowed, in order.\nfunction findBreaks(imports) {\n  const breaks = [];\n  // your code here\n  return breaks;\n}\n\nconsole.log(importAllowed("orders/checkout.js", "billing/index.js"));\nconsole.log(importAllowed("orders/checkout.js", "billing/invoiceRepo.js"));\n',
      tests: [
        gives('t1', 'Importing another module\'s index.js is allowed', ['importAllowed("orders/checkout.js", "billing/index.js")', true]),
        gives('t2', 'Importing another module\'s private file is not allowed', ['importAllowed("orders/checkout.js", "billing/invoiceRepo.js")', false]),
        gives('t3', 'Any import inside the same module is allowed', ['importAllowed("billing/index.js", "billing/invoiceService.js")', true], ['importAllowed("billing/invoiceService.js", "billing/invoiceRepo.js")', true]),
        gives('t4', 'A file named like index.js but longer does not count as the front door', ['importAllowed("orders/checkout.js", "billing/old-index.js")', false]),
        beCheck('t5', 'findBreaks lists only the imports that cross a wall through a private file', 'gave("For four imports, two of them not allowed, findBreaks", findBreaks([{ from: "orders/checkout.js", to: "billing/index.js" }, { from: "orders/checkout.js", to: "billing/invoiceRepo.js" }, { from: "billing/index.js", to: "billing/invoiceRules.js" }, { from: "catalogue/search.js", to: "accounts/accountRepo.js" }]), ["orders/checkout.js -> billing/invoiceRepo.js", "catalogue/search.js -> accounts/accountRepo.js"]);'),
        beCheck('t6', 'findBreaks gives back an empty list when every import is fine', 'gave("For one import of an index.js, findBreaks", findBreaks([{ from: "orders/checkout.js", to: "catalogue/index.js" }]), []); gave("For no imports, findBreaks", findBreaks([]), []);'),
      ],
      solution: '// A small model of a boundary checker.\n// Every path has two parts: "module/file", such as "billing/invoiceRepo.js".\n\nfunction importAllowed(fromPath, toPath) {\n  const from = fromPath.split("/");\n  const to = toPath.split("/");\n  if (from[0] === to[0]) return true;      // same module\n  return to[1] === "index.js";             // another module: front door only\n}\n\nfunction findBreaks(imports) {\n  const breaks = [];\n  for (const imp of imports) {\n    if (!importAllowed(imp.from, imp.to)) {\n      breaks.push(imp.from + " -> " + imp.to);\n    }\n  }\n  return breaks;\n}\n\nconsole.log(importAllowed("orders/checkout.js", "billing/index.js"));\nconsole.log(importAllowed("orders/checkout.js", "billing/invoiceRepo.js"));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'match',
      id: 'module-owner',
      title: 'Which Module Owns It?',
      brief: 'The app has three modules: accounts, catalogue and billing. Drop each job or piece of data onto the module that should own it.',
      difficulty: 2,
      xp: 90,
      hints: [
        'Accounts is about people: who they are, and their details.',
        'Catalogue is about what is for sale.',
        'Billing is about money owed and paid.',
      ],
      targets: [
        { id: 'accounts', label: 'Accounts', detail: 'People and their details' },
        { id: 'catalogue', label: 'Catalogue', detail: 'What is for sale' },
        { id: 'billing', label: 'Billing', detail: 'Money owed and paid' },
      ],
      cards: [
        { id: 'c1', label: 'Change a user\'s email address', targetId: 'accounts', wrongFeedback: 'An email address is a detail about a person.' },
        { id: 'c2', label: 'The table of users and their display names', targetId: 'accounts', wrongFeedback: 'Data about people belongs to accounts, and only accounts writes it.' },
        { id: 'c3', label: 'Store a product\'s price and photos', targetId: 'catalogue', wrongFeedback: 'Products and their prices are what is for sale.' },
        { id: 'c4', label: 'Search products by name', targetId: 'catalogue', wrongFeedback: 'Finding things for sale is the catalogue\'s job.' },
        { id: 'c5', label: 'Work out the tax on an invoice', targetId: 'billing', wrongFeedback: 'Invoices and tax are about money owed.' },
        { id: 'c6', label: 'Mark an invoice as paid', targetId: 'billing', wrongFeedback: 'Payments belong to billing.' },
        { id: 'c7', label: 'The table of invoices', targetId: 'billing', wrongFeedback: 'Billing owns its tables. Others ask billing\'s public functions.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'modular-check',
      title: 'Wall Inspector',
      brief: 'Decide which imports, data access and designs keep the modules separate.',
      difficulty: 3,
      xp: 120,
      passThreshold: 0.8,
      hints: ['Another module: index.js only.', 'Each table has one owning module.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'This line is in orders/checkout.js. What is wrong with it?',
          code: 'const invoiceRepo = require("../billing/invoiceRepo");',
          options: [
            { id: 'a', text: 'It reaches into billing\'s private internals. It should use billing\'s index.js.' },
            { id: 'b', text: 'Nothing: all the code is in one program, so anything may import anything.', feedback: 'It is one program, but the walls are the whole point of a modular monolith.' },
            { id: 'c', text: 'Modules may never use each other at all.', feedback: 'They may, through each other\'s public interface.' },
          ],
          correct: ['a'],
          explanation: 'Crossing a wall is fine through the front door, index.js. Importing a private file ties orders to billing\'s insides.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'The orders module needs an invoice total. A developer wants to read billing\'s invoice table directly: it is quicker to write. Should they?',
          options: [
            { id: 'a', text: 'No. Billing owns that table. Orders should call a public billing function.' },
            { id: 'b', text: 'Yes. It is the same database, so any module may read any table.', feedback: 'Sharing one database does not mean sharing tables. Each table needs one owner.' },
            { id: 'c', text: 'Yes, as long as they only read and never write.', feedback: 'Even reading ties orders to the shape of billing\'s table. Billing could not change it safely.' },
          ],
          correct: ['a'],
          explanation: 'If other modules read billing\'s tables, billing can never change them. Asking through its functions keeps billing free to change.',
        },
        {
          id: 'q3', type: 'choice', style: 'concept',
          prompt: 'How is a modular monolith different from a plain monolith?',
          options: [
            { id: 'a', text: 'It is still one program and one deploy, but split into modules with public interfaces and private insides.' },
            { id: 'b', text: 'Each module runs as its own program.', feedback: 'No: everything still runs, and is deployed, as one program.' },
            { id: 'c', text: 'It has no database.', feedback: 'It usually has a database. Each module owns its own tables in it.' },
          ],
          correct: ['a'],
          explanation: 'The outside is the same: one program. The inside has strong walls between business areas.',
        },
        {
          id: 'q4', type: 'choice', style: 'predict-output',
          prompt: 'Using the rule from this lesson, what does this print?',
          code: 'function importAllowed(fromPath, toPath) {\n  const from = fromPath.split("/");\n  const to = toPath.split("/");\n  if (from[0] === to[0]) return true;\n  return to[1] === "index.js";\n}\nconsole.log(importAllowed("catalogue/search.js", "catalogue/priceRules.js"));\nconsole.log(importAllowed("catalogue/search.js", "accounts/accountRepo.js"));',
          options: [
            { id: 'a', text: 'true, then false' },
            { id: 'b', text: 'false, then false', feedback: 'The first import stays inside the catalogue module, and that is always allowed.' },
            { id: 'c', text: 'true, then true', feedback: 'The second crosses into accounts through a private file, not through index.js.' },
            { id: 'd', text: 'false, then true', feedback: 'It is the other way round: same module is fine, another module\'s private file is not.' },
          ],
          correct: ['a'],
          explanation: 'search.js and priceRules.js are both in catalogue. accountRepo.js is private to accounts.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'A year later, the picture module needs far more computer power than the rest of the app. Why is it easier to move it into its own program in a modular monolith?',
          options: [
            { id: 'a', text: 'Other code only calls its public functions, so only those calls need to change into network calls.' },
            { id: 'b', text: 'Because modular monoliths already run each module as its own program.', feedback: 'They do not: it is still one program. The clear interface is what helps.' },
            { id: 'c', text: 'It is not easier: every file in the app must be rewritten.', feedback: 'Only the code behind the public interface moves. Callers keep using the same functions.' },
          ],
          correct: ['a'],
          explanation: 'A small, clear public interface means a small, clear set of calls to change when a module moves out.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept',
          prompt: 'Select ALL the things that really help keep module walls up.',
          options: [
            { id: 'a', text: 'A checking tool that fails when an import reaches another module\'s private file' },
            { id: 'b', text: 'Each module offering only a small index.js' },
            { id: 'c', text: 'Each table having one owning module' },
            { id: 'd', text: 'Folder names alone, with no checks', feedback: 'Folders label the code, but do not stop any import.' },
            { id: 'e', text: 'Letting every module read every table, but only on Fridays', feedback: 'Shared tables tie modules together, on any day of the week.' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: 'Small public interfaces, one owner per table, and a tool that checks imports keep the walls standing.',
        },
      ],
    },
  ],
  masteryRequires: ['boundary-check', 'modular-check'],
};

/* ================================================================== */
/* arch.microservices                                                   */
/* ================================================================== */

const microservices: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Explain what makes a microservice: its own program, its own deploy, its own data, and network calls.' },
    { id: 'o2', text: 'Sort the benefits of microservices from their costs.' },
    { id: 'o3', text: 'Predict what goes wrong when one request needs several services and one fails.' },
    { id: 'o4', text: 'Decide whether a team should use microservices, and spot a distributed monolith.' },
  ],
  newTerms: [
    { term: 'microservice', plain: 'A small program that does one business job, runs on its own, keeps its own data and talks to others over the network.', concept: 'microservices' },
    { term: 'deploy', plain: 'To copy a new version of an app onto the computers that run it, and start it there.', concept: 'deployment' },
    { term: 'database', plain: 'A program that stores an app\'s data safely, so it can be found again later. It keeps data in tables of rows.', concept: 'database' },
    { term: 'transaction', plain: 'A group of database changes that happen all together or not at all. It works inside one database.', concept: 'transactions' },
    { term: 'monitoring', plain: 'Watching running programs for errors and slowness, with graphs and warnings, so problems are noticed quickly.', concept: 'logging' },
    { term: 'timeout', plain: 'The longest you are willing to wait for an answer. After that, you stop waiting and treat the call as failed.' },
    { term: 'distributed monolith', plain: 'Separate services that are so tied together they must change and deploy together. It has the costs of both styles.' },
    { term: 'Conway\'s law', plain: 'The idea that a system\'s parts end up shaped like the teams that build it, and how those teams talk.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Microservices are like a food court',
      intro: 'A monolith was one restaurant kitchen. A food court is many small stalls side by side. Each stall runs itself.',
      pairs: [
        { icon: '🍜', everyday: 'Each stall has its own cooks, its own kitchen and its own menu', idea: 'Each [[microservice]] has its own code, its own team and its own [[database]]' },
        { icon: '🔧', everyday: 'One stall can change its menu, or close for repairs, without asking the others', idea: 'Each service can [[deploy]] on its own' },
        { icon: '🛵', everyday: 'A meal from three stalls needs runners to carry orders between them', idea: 'Services talk over the network, and the network can be slow or lose a message' },
        { icon: '🧯', everyday: 'If one stall\'s fryer breaks, the noodle stall keeps serving', idea: 'A failure can stay inside one service, if the others are built to cope' },
        { icon: '🧾', everyday: 'Every stall needs its own fridge, cleaning and safety checks', idea: 'Every service needs its own deploys, [[monitoring]] and upkeep' },
      ],
      limits: 'Food court stalls hardly need each other. Services often do: one page may need answers from five of them. And a lost runner is easy to notice. A lost network message often is not.',
    },
    {
      kind: 'text',
      heading: 'From modules to separate programs',
      body: 'Take a modular monolith, and move each module into **its own program**. Each one has its own codebase, its own deploy and its own [[database]]. Those programs are **[[microservice|microservices]]**.\n\nThe public interface of each module becomes something you call over the network. Usually that is an HTTP request, or a message sent to the other service.\n\nThat one change, from a function call to a network call, is behind almost every benefit and every cost.',
    },
    {
      kind: 'code',
      heading: 'The same question, two ways',
      language: 'http',
      code: '── in a modular monolith: a function call ──\ncatalogue.priceOf(7)\n\n── with microservices: a request over the network ──\nGET /prices/7 HTTP/1.1\nHost: catalogue.internal\n\nHTTP/1.1 200 OK\n{"item": 7, "price": 25}',
      caption: 'The function call finishes almost at once and cannot get lost. The request travels over the network. It takes longer, and it can fail or never come back.',
    },
    {
      kind: 'text',
      heading: 'What you gain',
      body: '- **Independent deploys:** the payments team ships a change without waiting for anyone.\n- **Power where it is needed:** if only search is busy, you run more copies of search, and nothing else.\n- **Team ownership:** one team owns a service from code to running it.\n- **Failures can stay contained:** if recommendations break, checkout can keep working. This only happens if checkout is built to cope without them.\n- **Free choice of tools:** each service can use the language or database that suits its job.',
    },
    {
      kind: 'code',
      heading: 'Power only where it is needed, in numbers',
      language: 'text',
      code: `notes 100 MB, users 100 MB, pictures 300 MB. Only pictures is busy.

monolith:       3 copies of everything       3 x 500 = 1500 MB
microservices:  1 x notes, 1 x users       100 + 100 =  200 MB
                3 x pictures                 3 x 300 =  900 MB
                                         together      1100 MB`,
      caption: 'The monolith must copy every part. With services, you copy only the busy one. Real services also need some extra memory each, so the gain is smaller for tiny apps.',
    },
    {
      kind: 'text',
      heading: 'What you pay',
      body: '- **Calls can fail:** every network call can be slow, or get no answer. Each caller needs a [[timeout]], and a plan for when the answer never comes.\n- **Data is split up:** each service has its own database. One [[transaction]] cannot cover two services. You cannot combine their data in one database query either.\n- **More to run:** ten services means ten things to deploy, watch and keep up to date. You need good [[monitoring]], and a way to follow one request across services.\n- **Harder to work on:** running the whole system on your laptop is hard. Changing what a service accepts means keeping every caller working.\n- **Harder to debug:** one bug report can mean following a request through five programs.',
    },
    {
      kind: 'trace',
      heading: 'A plan for when no answer comes',
      intro: 'A model of a call to another service. It gives back ok: true with a value, or ok: false when the timeout ran out. The page checks ok before it uses the value.',
      code: `function askRecommendations(serviceWorks) {
  if (!serviceWorks) return { ok: false };
  return { ok: true, value: ["Desk", "Chair"] };
}
function showBox(answer) {
  if (!answer.ok) return "(no box)";
  return "You may also like: " + answer.value.join(", ");
}
console.log("Lamp. " + showBox(askRecommendations(true)));
console.log("Lamp. " + showBox(askRecommendations(false)));`,
      steps: [
        { line: 9, say: 'The lamp page asks the recommendations service. Today it works.' },
        { line: 3, say: 'The service answers in time, so ok is true and there is a value.', vars: { serviceWorks: 'true' } },
        { line: 7, say: 'The page checked ok, so it may use the value.', vars: { answer: '{ ok: true, value: ["Desk", "Chair"] }' } },
        { line: 9, say: 'The page shows the lamp and the box.', out: 'Lamp. You may also like: Desk, Chair' },
        { line: 10, say: 'An hour later, the recommendations service is down.' },
        { line: 2, say: 'No answer came before the timeout. ok is false, and there is no value.', vars: { serviceWorks: 'false' } },
        { line: 6, say: 'This line is the plan B: leave the box out.', vars: { answer: '{ ok: false }' } },
        { line: 10, say: 'The customer can still buy the lamp. The failure stayed small.', out: 'Lamp. (no box)' },
      ],
    },
    {
      kind: 'sequence',
      heading: 'One order, four services, one failure',
      intro: 'A single click fans out into several network calls. Watch what happens when the last one gets no answer.',
      lanes: [
        { id: 'browser', label: 'Browser', icon: '🖥️', sub: 'the user' },
        { id: 'orders', label: 'Orders', icon: '🛒', sub: 'service' },
        { id: 'catalogue', label: 'Catalogue', icon: '📚', sub: 'service' },
        { id: 'payments', label: 'Payments', icon: '💳', sub: 'service' },
        { id: 'stock', label: 'Stock', icon: '📦', sub: 'service' },
      ],
      steps: [
        { from: 'browser', to: 'orders', label: 'POST /orders', note: 'The user clicks Buy. One request arrives at the orders service.' },
        { from: 'orders', to: 'catalogue', label: 'GET /prices/7', note: 'Orders asks the catalogue service for the price, over the network.' },
        { from: 'catalogue', to: 'orders', label: '200: price 25', note: 'The answer comes back.', tone: 'good' },
        { from: 'orders', to: 'payments', label: 'Charge 25', note: 'Orders asks payments to take the money.' },
        { from: 'payments', to: 'orders', label: 'Paid', note: 'Payments has taken the money, and saved that in its own database.', tone: 'good' },
        { from: 'orders', to: 'stock', label: 'Reserve item 7', note: 'Orders asks the stock service to set the item aside.' },
        { from: 'orders', label: 'No answer: timeout', note: 'The stock service does not answer. After waiting its full timeout, orders gives up.', tone: 'bad' },
        { from: 'orders', to: 'payments', label: 'Refund 25', note: 'The money is already taken, in another database. No transaction can undo it, so orders must ask for a refund itself.', tone: 'bad' },
        { from: 'orders', to: 'browser', label: '503 Service Unavailable', note: 'The user sees an error and can try again. In a monolith, one transaction would have undone everything.', tone: 'bad' },
      ],
    },
    {
      kind: 'text',
      heading: 'The worst of both worlds',
      body: 'Sometimes services are split, but still tightly tied. Orders cannot change unless payments changes too. All three services must be deployed together, in the right order. Services read each other\'s tables.\n\nThat is a **[[distributed monolith]]**. It has all the network costs of microservices, and none of the freedom. It is a sign the split was made in the wrong places.',
    },
    {
      kind: 'text',
      heading: 'When microservices make sense',
      body: 'Microservices solve problems of **many teams**, more than problems of code. They tend to pay off when:\n\n- there are many teams, who keep blocking each other in one codebase;\n- the business areas have clear, settled boundaries;\n- the company is good at running software: deploys, monitoring, and fixing problems at any hour.\n\n**[[Conway\'s law]]** says a system ends up shaped like the teams that build it. Teams that rarely talk tend to build parts that rarely talk. So service boundaries usually work best when they match team boundaries.\n\nFor a small team or a new product, a modular monolith is usually the better start.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'A network call is not a function call',
      body: 'The most common trap is treating a call to another service like a local function. It looks the same in code, but it can be slow, fail halfway, or never answer.\n\nFor every call to another service, decide: how long will I wait, and what do I do if no answer comes?\n\nNo answer does not prove that nothing happened. Perhaps the other service did the work, and only its answer got lost.',
    },
    {
      kind: 'summary',
      points: [
        'Microservices are separate programs, each with its own deploy and its own data. They talk over the network.',
        'Benefits: independent deploys, extra power only where needed, team ownership, contained failures and free choice of tools.',
        'Costs: calls can fail, data is split with no shared transaction, and there is far more to run, watch and debug.',
        'Services that must change and deploy together form a distributed monolith: the worst of both.',
        'They suit many teams with clear boundaries and strong skills at running software. Small teams usually do better with a modular monolith.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Starting a new product with many microservices, because big companies use them.', why: 'You take on network failures, split data and many deploys before you know where the boundaries belong.', fix: 'Start with a modular monolith. Move a module out when a real need appears, such as a team or a load that needs its own program.' },
    { mistake: 'Calling another service with no timeout and no plan B.', why: 'One slow service makes its callers wait too, and the whole page hangs.', fix: 'Give every call a timeout, and decide what to show when the answer does not come.' },
    { mistake: 'Letting services read each other\'s database tables.', why: 'They can no longer change on their own. That is a distributed monolith.', fix: 'Each service owns its data. Others ask it over the network, through its public requests.' },
  ],
  realWorld: [
    'Large companies with hundreds of teams, such as Netflix and Amazon, have written about running many separate services.',
    'Some companies have moved services back into one program after finding the running costs too high for their size.',
    'Teams that run many services rely on monitoring, and on ids that follow one request through every service.',
  ],
  activities: [
    {
      kind: 'match',
      id: 'micro-match',
      title: 'Benefit, Cost or Warning Sign?',
      brief: 'Drop each fact about a system of services onto what it is: a benefit, a cost, or a warning sign of a distributed monolith.',
      difficulty: 2,
      xp: 100,
      hints: [
        'Benefits come from being separate: own deploys, own power, own team.',
        'Costs come from the network and from split data.',
        'Warning signs are services that cannot change or deploy without each other.',
      ],
      targets: [
        { id: 'benefit', label: 'Benefit', detail: 'What separate services give you' },
        { id: 'cost', label: 'Cost', detail: 'What separate services take' },
        { id: 'warning', label: 'Warning sign', detail: 'A distributed monolith' },
      ],
      cards: [
        { id: 'c1', label: 'The payments team ships on Tuesday without waiting for anyone', targetId: 'benefit', wrongFeedback: 'Shipping on your own is the main benefit of separate services.' },
        { id: 'c2', label: 'Only the busy search service gets extra copies', targetId: 'benefit', wrongFeedback: 'Adding power to one service alone is a benefit of being separate.' },
        { id: 'c3', label: 'Recommendations are down, but checkout still works', targetId: 'benefit', wrongFeedback: 'A failure that stays inside one service is a benefit, when the callers are built to cope.' },
        { id: 'c4', label: 'A call that used to be instant now crosses the network and can fail', targetId: 'cost', wrongFeedback: 'Network calls are slower and can fail. That is a cost.' },
        { id: 'c5', label: 'No single transaction can cover orders and payments', targetId: 'cost', wrongFeedback: 'Each service has its own database, so data changes cannot be undone together. That is a cost.' },
        { id: 'c6', label: 'Twelve programs to deploy, watch and keep up to date', targetId: 'cost', wrongFeedback: 'More programs means more running work. That is a cost.' },
        { id: 'c7', label: 'Running the whole system on a laptop is very hard', targetId: 'cost', wrongFeedback: 'Harder local work is a cost of many services.' },
        { id: 'c8', label: 'Three services must always be deployed together, in a set order', targetId: 'warning', wrongFeedback: 'Services that cannot deploy alone are a distributed monolith.' },
        { id: 'c9', label: 'The orders service reads the payments service\'s tables directly', targetId: 'warning', wrongFeedback: 'Shared tables tie services together, so neither can change alone.' },
      ],
    },
    {
      kind: 'code',
      id: 'services-lab',
      title: 'When No Answer Comes',
      brief: 'Write plans for services that do not answer: a price, a product page and an order that needs a refund. It is a model: the services are objects in the same program.',
      difficulty: 2,
      xp: 80,
      hints: [
        'Job 1: `if (!answer.ok) return "Price not available";`. Below it: `return "Price: " + answer.value;`.',
        'Job 2: begin with an empty list: `let list = [];`. When answer.ok is true, set `list = answer.value;`. Give back `{ title: title, recommended: list }`.',
        'Job 3: keep the answer of the stock service: `const reserved = stock.reserve();`.',
        'Job 3: then `if (!reserved.ok) { payments.refund(amount); return 503; }`. The `return 201;` stays last.',
      ],
      starterCode: `// A call to a service gives back { ok: true, value: ... }.
// When the timeout runs out, it gives back { ok: false }.

// 1. An answer came: give back a text such as "Price: 25".
//    No answer came: give back "Price not available".
function priceText(answer) {
  return "Price: " + answer.value;
}

// 2. Give back { title: title, recommended: a list }.
//    The list is answer.value. No answer came? Then use an empty list,
//    so that the rest of the page still works.
function productPage(title, answer) {

}

// 3. Repair this. payments and stock are two services.
//    When the stock service does not answer, the money is already taken.
//    Then call payments.refund(amount), and give back 503.
function placeOrder(payments, stock, amount) {
  const paid = payments.charge(amount);
  if (!paid.ok) return 503;   // no money was taken, so nothing to undo
  stock.reserve();
  return 201;
}

// Try it: payments work, but the stock service does not answer.
const payments = {
  charge: function (amount) { console.log("charge " + amount); return { ok: true }; },
  refund: function (amount) { console.log("refund " + amount); return { ok: true }; },
};
const stock = { reserve: function () { return { ok: false }; } };

console.log(priceText({ ok: false }));
console.log(productPage("Lamp", { ok: true, value: ["Desk"] }));
console.log(placeOrder(payments, stock, 25));
`,
      tests: [
        gives('t1', 'The price is shown when an answer came', ['priceText({ ok: true, value: 25 })', 'Price: 25'], ['priceText({ ok: true, value: 7 })', 'Price: 7']),
        gives('t2', 'Without an answer, the text says so', ['priceText({ ok: false })', 'Price not available']),
        gives('t3', 'The product page shows the recommendations', ['productPage("Lamp", { ok: true, value: ["Desk", "Chair"] })', { title: 'Lamp', recommended: ['Desk', 'Chair'] }]),
        gives('t4', 'Without recommendations, the page still has its title and an empty list', ['productPage("Lamp", { ok: false })', { title: 'Lamp', recommended: [] }]),
        orderTry('t5', 'When every service answers, the order is placed and nothing is refunded', true, true, 201, ['charge 25', 'reserve']),
        orderTry('t6', 'When the stock service does not answer, the money is refunded and the answer is 503', true, false, 503, ['charge 25', 'reserve', 'refund 25']),
        orderTry('t7', 'When the payment fails, nothing is reserved or refunded', false, true, 503, ['charge 25']),
      ],
      solution: `function priceText(answer) {
  if (!answer.ok) return "Price not available";
  return "Price: " + answer.value;
}

function productPage(title, answer) {
  let list = [];
  if (answer.ok) {
    list = answer.value;
  }
  return { title: title, recommended: list };
}

function placeOrder(payments, stock, amount) {
  const paid = payments.charge(amount);
  if (!paid.ok) return 503;   // no money was taken, so nothing to undo
  const reserved = stock.reserve();
  if (!reserved.ok) {
    payments.refund(amount);  // another database: we must undo it ourselves
    return 503;
  }
  return 201;
}

const payments = {
  charge: function (amount) { console.log("charge " + amount); return { ok: true }; },
  refund: function (amount) { console.log("refund " + amount); return { ok: true }; },
};
const stock = { reserve: function () { return { ok: false }; } };

console.log(priceText({ ok: false }));
console.log(productPage("Lamp", { ok: true, value: ["Desk"] }));
console.log(placeOrder(payments, stock, 25));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'micro-check',
      title: 'To Split or Not to Split',
      brief: 'Decide when microservices help, and predict what happens when calls between services fail.',
      difficulty: 3,
      xp: 120,
      passThreshold: 0.8,
      hints: ['Every network call can be slow or fail.', 'Microservices solve problems of many teams, at a cost.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'A startup of four developers is building its first product. Someone suggests twelve microservices from day one. What is the best advice?',
          options: [
            { id: 'a', text: 'Start with a modular monolith. Split out a service later, if a real need appears.' },
            { id: 'b', text: 'Go ahead: microservices are always the modern choice.', feedback: 'They solve problems of many teams. Four people would pay all the costs for few of the benefits.' },
            { id: 'c', text: 'Use twelve services, but let them share all their tables to keep things simple.', feedback: 'Shared tables tie services together: that is a distributed monolith.' },
          ],
          correct: ['a'],
          explanation: 'A small team gets little from independent deploys, and pays fully for network calls and split data. A modular monolith keeps the door open.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'Orders asks payments to take the money, and that works. Then the stock service fails. What happens to the money?',
          options: [
            { id: 'a', text: 'It stays taken. Orders must ask payments for a refund itself.' },
            { id: 'b', text: 'The database undoes the payment automatically.', feedback: 'Payments has its own database. No single transaction covers both services.' },
            { id: 'c', text: 'Nothing was taken: services only change data when every call succeeds.', feedback: 'Payments already did its job and saved it. It does not know about the stock problem.' },
          ],
          correct: ['a'],
          explanation: 'With split data, undoing is your job. The caller has to send another request that reverses the first.',
        },
        {
          id: 'q3', type: 'choice', style: 'concept',
          prompt: 'Which of these is a distributed monolith?',
          options: [
            { id: 'a', text: 'Five services that must always be deployed together, in a set order.' },
            { id: 'b', text: 'One program with modules and strong walls between them.', feedback: 'That is a modular monolith: one program, on purpose.' },
            { id: 'c', text: 'Five services that each deploy on their own and own their data.', feedback: 'That is how microservices are meant to work.' },
          ],
          correct: ['a'],
          explanation: 'A distributed monolith is split over the network, but still changes and ships as one. It has the costs of both styles.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept',
          prompt: 'Select ALL the things that change when a function call becomes a call to another service.',
          options: [
            { id: 'a', text: 'It can fail, or never answer.' },
            { id: 'b', text: 'It is much slower.' },
            { id: 'c', text: 'The caller needs a timeout, and a plan for no answer.' },
            { id: 'd', text: 'Its data change joins the caller\'s transaction automatically.', feedback: 'Each service has its own database. Transactions do not reach across services.' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: 'A network call is slower, can fail halfway, and needs a timeout. Transactions stay inside one service.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'The recommendations service is down. The product page calls it with a timeout, and has a plan for no answer. What should the user see?',
          options: [
            { id: 'a', text: 'The product page, just without the recommendations box.' },
            { id: 'b', text: 'An error page instead of the whole product page.', feedback: 'That lets one small service take down a whole page. A plan for no answer avoids it.' },
            { id: 'c', text: 'A page that keeps loading forever.', feedback: 'That is what happens with no timeout. The timeout stops the waiting.' },
          ],
          correct: ['a'],
          explanation: 'Contained failure is a benefit of services, but only when callers are built to cope without an answer.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'A company has a payments team and a search team that rarely talk. What does Conway\'s law predict about the system they build?',
          options: [
            { id: 'a', text: 'Payments and search end up as separate parts, with only a narrow connection between them.' },
            { id: 'b', text: 'Payments and search end up deeply tangled together.', feedback: 'Conway\'s law says the system follows how teams talk. Teams that rarely talk build parts that rarely talk.' },
            { id: 'c', text: 'Team shape has no effect on the system.', feedback: 'Conway\'s law says it has a strong effect.' },
          ],
          correct: ['a'],
          explanation: 'Systems tend to mirror the teams that build them. That is why service boundaries are often drawn along team boundaries.',
        },
      ],
    },
  ],
  masteryRequires: ['micro-match', 'micro-check'],
};

/* ================================================================== */
/* arch.api-gateway                                                     */
/* ================================================================== */

const apiGateway: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Explain why many services often sit behind one API gateway, and list the jobs it does.' },
    { id: 'o2', text: 'Predict which service a path is sent to when routing by path prefix.' },
    { id: 'o3', text: 'Build a small gateway that routes, checks sign-in passes and adds a request id.' },
    { id: 'o4', text: 'Explain the risks of a gateway, and what should never go into one.' },
  ],
  newTerms: [
    { term: 'API', plain: 'The set of requests a program accepts, and the answers it gives back. Other programs use it to talk to that program.', concept: 'api' },
    { term: 'API gateway', plain: 'One program that stands in front of many services. Every request from outside goes through it, and it sends each one to the right service.', concept: 'api-gateway' },
    { term: 'header', plain: 'A Name: value line at the top of a request or response that describes the message, such as x-request-id: r-81.', concept: 'headers' },
    { term: 'HTTPS', plain: 'The private, locked version of HTTP. Nobody in between can read or change the messages.', concept: 'tls' },
    { term: 'authentication', plain: 'Checking who is making a request, for example by looking up the sign-in pass it carries.', concept: 'authn-authz' },
    { term: 'rate limiting', plain: 'Allowing each caller only so many requests in a period of time, and turning the rest away with 429 Too Many Requests.', concept: 'rate-limit' },
    { term: 'request id', plain: 'A unique id stuck onto one request when it arrives. Every service it passes through notes the same id, so you can follow its whole path.', concept: 'structured-logs' },
    { term: 'backend for frontend', plain: 'A separate gateway for each kind of client, such as one for the website and one for the phone app. Each shapes answers for its own client.', concept: 'api-gateway' },
    { term: 'single point of failure', plain: 'One part that, if it stops, stops the whole system.', concept: 'high-availability' },
    { term: 'reverse proxy', plain: 'A server that stands in front of other servers, takes every request first and passes it on.', concept: 'reverse-proxy' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A gateway is like the reception desk of an office tower',
      intro: 'A big office tower has dozens of companies inside, but one front door. Everyone goes through reception first.',
      pairs: [
        { icon: '🚪', everyday: 'One front door for the whole tower', idea: 'One [[API gateway]] in front of every service' },
        { icon: '🪪', everyday: 'Reception checks your badge once', idea: '[[authentication|Authentication]]: the gateway checks the sign-in pass once' },
        { icon: '🏷️', everyday: 'You get a visitor sticker with a number', idea: 'The gateway adds a [[request id]] that follows the request everywhere' },
        { icon: '🛗', everyday: 'Reception sends you to the right floor', idea: 'Routing: /orders/... goes to the orders service' },
        { icon: '🚧', everyday: 'Reception stops a crowd from rushing in all at once', idea: '[[rate limiting|Rate limiting]]: too many requests get 429' },
      ],
      limits: 'If the one receptionist goes home, nobody gets in. A real gateway therefore runs as several copies. And a receptionist never does the work of the companies upstairs. A gateway should not do the services\' work either.',
    },
    {
      kind: 'text',
      heading: 'Why one front door',
      body: 'Imagine a phone app talking to ten services directly. It must know ten addresses. Every service must check sign-in passes, limit busy callers and handle [[HTTPS]]. And all ten services are open to the whole internet.\n\nAn **[[API gateway]]** fixes this. It is one program in front of all the services. Every outside request goes to it first. It does the shared checks once, then passes the request to the right service.\n\nThe outside world sees one [[API]]. The services behind it can move, split or join without the app noticing.',
    },
    {
      kind: 'steps',
      heading: 'What a gateway usually does',
      steps: [
        { title: 'Route', detail: 'It looks at the path and picks the service. Paths starting with /orders go to the orders service, and /users to the users service.' },
        { title: 'Handle HTTPS', detail: 'It holds the locked [[HTTPS]] connection with the browser. Inside your own network, it passes requests on, over plain HTTP or HTTPS again.' },
        { title: 'Check who is calling', detail: 'It checks the sign-in pass once. Then it passes the user\'s id on, in a [[header]] such as x-user-id. Each service still decides what that user may do.' },
        { title: 'Limit busy callers', detail: 'It counts each caller\'s requests, and answers 429 Too Many Requests when one sends too many.' },
        { title: 'Add a request id', detail: 'It sticks an x-request-id header on each request. Every service notes it, so one request can be followed through every service.' },
        { title: 'Combine and translate', detail: 'It can call several services and merge their answers into one. It can also turn the outside format into the one a service speaks.' },
      ],
    },
    {
      kind: 'trace',
      heading: 'Routing by path prefix',
      intro: 'The gateway has a list of path beginnings (prefixes), each with a service. Watch three paths being routed. Notice the extra "/" check.',
      code: 'const routes = [\n  { prefix: "/orders", service: "orders" },\n  { prefix: "/users", service: "users" },\n];\nfunction routeFor(path) {\n  for (const r of routes) {\n    if (path === r.prefix || path.startsWith(r.prefix + "/")) return r.service;\n  }\n  return null;\n}\nconsole.log(routeFor("/orders/42"));\nconsole.log(routeFor("/users"));\nconsole.log(routeFor("/ordersXYZ"));',
      steps: [
        { line: 1, say: 'The routing table: two prefixes, each with the service that owns it.', vars: { routes: '[2 routes]' } },
        { line: 5, say: 'Define routeFor. It does not run yet.', vars: { routes: '[2 routes]' } },
        { line: 11, say: 'Route "/orders/42".', vars: { routes: '[2 routes]' } },
        { line: 7, say: 'Does it start with "/orders/"? Yes. Give back "orders".', vars: { routes: '[2 routes]', path: '"/orders/42"', r: '{ prefix: "/orders", service: "orders" }' } },
        { line: 11, say: 'Print the result.', vars: { routes: '[2 routes]' }, out: 'orders' },
        { line: 12, say: 'Route "/users", with nothing after it.', vars: { routes: '[2 routes]' } },
        { line: 7, say: 'First route: "/users" is not "/orders", and does not start with "/orders/". Try the next route.', vars: { routes: '[2 routes]', path: '"/users"', r: '{ prefix: "/orders", service: "orders" }' } },
        { line: 7, say: 'Second route: the path equals "/users" exactly. Give back "users".', vars: { routes: '[2 routes]', path: '"/users"', r: '{ prefix: "/users", service: "users" }' } },
        { line: 12, say: 'Print the result.', vars: { routes: '[2 routes]' }, out: 'users' },
        { line: 13, say: 'Route "/ordersXYZ". It starts with the letters "/orders", but it is a different path.', vars: { routes: '[2 routes]' } },
        { line: 7, say: 'It is not "/orders", and it does not start with "/orders/". The "/" check stops a false match. The users route fails too.', vars: { routes: '[2 routes]', path: '"/ordersXYZ"', r: '{ prefix: "/users", service: "users" }' } },
        { line: 9, say: 'No route matched, so routeFor gives back null. A gateway would answer 404.', vars: { routes: '[2 routes]', path: '"/ordersXYZ"' } },
        { line: 13, say: 'Print the result.', vars: { routes: '[2 routes]' }, out: 'null' },
      ],
    },
    {
      kind: 'sequence',
      heading: 'One home screen, two services, one gateway',
      intro: 'The phone app asks for its home screen. The gateway checks the pass once, then gathers what it needs.',
      lanes: [
        { id: 'app', label: 'Phone app', icon: '📱', sub: 'outside' },
        { id: 'gateway', label: 'Gateway', icon: '🚪', sub: 'the front door' },
        { id: 'orders', label: 'Orders', icon: '🛒', sub: 'service' },
        { id: 'users', label: 'Users', icon: '🙋', sub: 'service' },
      ],
      steps: [
        { from: 'app', to: 'gateway', label: 'GET /home (pass-ada)', note: 'One request from the app, over HTTPS, carrying Ada\'s sign-in pass.' },
        { from: 'gateway', label: 'Pass belongs to user 7. Request id r-81', note: 'The gateway checks the pass, checks Ada is under her request limit, and adds a request id.' },
        { from: 'gateway', to: 'orders', label: 'Latest orders (x-user-id: 7)', note: 'It asks the orders service. The request carries the user id and the request id r-81.' },
        { from: 'orders', to: 'gateway', label: '2 orders', note: 'Orders trusts the x-user-id header, because only the gateway can reach it.', tone: 'good' },
        { from: 'gateway', to: 'users', label: 'Profile (x-user-id: 7)', note: 'It also asks the users service, with the same request id.' },
        { from: 'users', to: 'gateway', label: 'Name: Ada', note: 'The users service answers.', tone: 'good' },
        { from: 'gateway', to: 'app', label: '200: one combined answer', note: 'The gateway merges both answers. The app made one request instead of two.', tone: 'good' },
        { from: 'app', to: 'gateway', label: 'GET /orders/42 (no pass)', note: 'A request arrives without a sign-in pass.', tone: 'bad' },
        { from: 'gateway', to: 'app', label: '401 Unauthorized', note: 'The gateway turns it away. The orders service never even sees it.', tone: 'bad' },
      ],
    },
    {
      kind: 'code',
      heading: 'Reading and writing headers in code',
      language: 'js',
      code: `const req = { path: "/orders/42", headers: { authorization: "pass-ada" } };
console.log(req.headers.authorization);     // "pass-ada"
console.log(req.headers["x-request-id"]);   // undefined: the caller sent none

const headers = {};                         // new headers, for the service
headers["x-request-id"] = req.headers["x-request-id"] || "r-81";
console.log(headers);                       // { "x-request-id": "r-81" }`,
      caption: 'The name x-request-id contains hyphens, so it goes in square brackets with quotes. After a dot, a hyphen would mean minus. `a || b` gives a, or b when a is missing.',
    },
    {
      kind: 'code',
      heading: 'Whose pass is it?',
      language: 'js',
      code: `const passes = { "pass-ada": "user-7", "pass-bob": "user-9" };

console.log(passes["pass-ada"]);   // "user-7"
console.log(passes["pass-eve"]);   // undefined: unknown, so answer 401
console.log(passes[undefined]);    // undefined: no pass was sent, so also 401`,
      caption: 'The gateway looks the pass up in its own list. The user id comes from that list, never from the caller. Real gateways check a signed pass or ask a sign-in service.',
    },
    {
      kind: 'text',
      heading: 'One gateway per kind of client',
      body: 'A website and a phone app often want different answers. The phone wants small answers, to save data. The website wants more detail.\n\nOne answer to this is a **[[backend for frontend]]**, or BFF. Each kind of client gets its own gateway. The phone BFF trims and combines answers for the phone. The web BFF shapes them for the website. Usually the team that builds a client also owns its BFF.',
    },
    {
      kind: 'text',
      heading: 'The risks',
      body: '- **[[single point of failure|Single point of failure]]:** if the only gateway stops, every service is unreachable. So run several copies, so that losing one changes nothing.\n- **Bottleneck:** every request passes through it. It must be fast, and have enough power for all the traffic.\n- **One extra step:** each request makes one more network hop, which adds a little delay.\n- **Logic creeping in:** "just add the discount rule here" is tempting, because every request passes by. Soon the gateway is a second monolith that every team must change.',
    },
    {
      kind: 'text',
      heading: 'Gateways you will meet',
      body: 'Many gateways are a [[reverse proxy]] with extra features. Examples include Kong, Amazon API Gateway, and setups built on nginx, a popular reverse proxy.\n\nThey differ in details, but they all do the jobs above: route, check, limit and pass on.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Keep business rules out of the gateway',
      body: 'A gateway should do the jobs every request shares: routing, checking passes, limits and request ids. Rules such as "free delivery over 50" belong in the service that owns them.\n\nAlso, never trust an x-user-id header that comes from outside. The gateway must replace it with the id from the pass it checked.',
    },
    {
      kind: 'summary',
      points: [
        'An API gateway is one front door in front of many services. Outside callers see one API.',
        'It routes by path, handles HTTPS, checks sign-in passes, limits busy callers, adds request ids, and can combine answers.',
        'A backend for frontend is one gateway per kind of client, shaping answers for that client.',
        'Risks: a single point of failure (so run several copies), a bottleneck, one more hop, and business logic creeping in.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Running a single copy of the gateway.', why: 'It is a single point of failure: when it stops, every service is unreachable.', fix: 'Run several copies, so one can stop without anyone noticing.' },
    { mistake: 'Putting business rules, such as discounts, into the gateway.', why: 'Every team then has to change the gateway, and it grows into a second monolith.', fix: 'Keep the gateway to shared jobs. Put each rule in the service that owns that business area.' },
    { mistake: 'Passing on an x-user-id header that the caller sent.', why: 'Anyone could send x-user-id: 1 and act as another user.', fix: 'Always overwrite x-user-id with the id from the pass the gateway checked. Keep services unreachable from outside.' },
  ],
  realWorld: [
    'Cloud providers sell managed gateways, such as Amazon API Gateway, so teams do not run the program themselves.',
    'Some companies run separate gateways for their website, their phone apps and their partners.',
    'When a support ticket includes a request id, engineers can search for that id and see every service the request touched.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'gateway-warmup',
      title: 'Three Jobs at the Front Door',
      brief: 'Write the small checks a gateway makes: does the path fit, who is calling, and is the caller sending too much?',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: two conditions with `||` between them: `return path === prefix || path.startsWith(prefix + "/");`.',
        'Job 2: `const user = passes[pass];`. Then `if (user === undefined) return 401;`, and last `return user;`.',
        'Job 3: `if (count > limit) return 429;`. Below it: `return 200;`.',
      ],
      starterCode: `const passes = { "pass-ada": "user-7", "pass-bob": "user-9" };

// 1. Repair this. "/ordersXYZ" must not fit the prefix "/orders".
//    A path fits when it equals the prefix,
//    or when it starts with the prefix and a "/".
function fits(path, prefix) {
  return path.startsWith(prefix);
}

// 2. Look the pass up in passes, and give back the user.
//    For an unknown pass, give back 401.
function whoIs(pass) {

}

// 3. count is how many requests this caller sent in the last minute.
//    Give back 429 when count is more than limit. Otherwise 200.
function checkLimit(count, limit) {

}

console.log(fits("/ordersXYZ", "/orders"));
console.log(whoIs("pass-ada"));
console.log(checkLimit(101, 100));
`,
      tests: [
        gives('t1', 'Paths that belong to the prefix fit', ['fits("/orders", "/orders")', true], ['fits("/orders/42", "/orders")', true]),
        gives('t2', 'Other paths do not fit', ['fits("/ordersXYZ", "/orders")', false], ['fits("/users/7", "/orders")', false]),
        gives('t3', 'A known pass gives back its user, and an unknown one 401', ['whoIs("pass-ada")', 'user-7'], ['whoIs("pass-bob")', 'user-9'], ['whoIs("pass-eve")', 401]),
        gives('t4', 'Only a caller over the limit gets 429', ['checkLimit(101, 100)', 429], ['checkLimit(100, 100)', 200], ['checkLimit(3, 100)', 200]),
      ],
      solution: `const passes = { "pass-ada": "user-7", "pass-bob": "user-9" };

function fits(path, prefix) {
  return path === prefix || path.startsWith(prefix + "/");
}

function whoIs(pass) {
  const user = passes[pass];
  if (user === undefined) return 401;
  return user;
}

function checkLimit(count, limit) {
  if (count > limit) return 429;
  return 200;
}

console.log(fits("/ordersXYZ", "/orders"));
console.log(whoIs("pass-ada"));
console.log(checkLimit(101, 100));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'gateway-lab',
      title: 'Build the Front Door',
      brief: 'Write `handle(req, newId)`: a small gateway that routes by path prefix, checks sign-in passes, and passes on a request id and a trusted user id.',
      difficulty: 3,
      xp: 180,
      hints: [
        'First find the route, with the same test as the lesson: the path equals the prefix, or starts with the prefix + "/".',
        'For a route that is not public, look up `passes[req.headers.authorization]`. undefined means 401.',
        'For the request id, use `req.headers["x-request-id"]` if it is there, otherwise `newId`.',
        'Build a new headers object. Never copy the caller\'s x-user-id into it.',
      ],
      starterCode: '// A small model of an API gateway. Real gateways are separate programs.\nconst routes = [\n  { prefix: "/orders", service: "orders", public: false },\n  { prefix: "/users", service: "users", public: false },\n  { prefix: "/products", service: "catalogue", public: true },\n];\n\n// The sign-in passes the gateway knows, and whose they are.\n// (Real apps usually write "Bearer " in front of the pass.)\nconst passes = { "pass-ada": "user-7", "pass-bob": "user-9" };\n\n// handle(req, newId)\n// req looks like: { path: "/orders/42", headers: { authorization: "pass-ada" } }\n// newId is a fresh request id, such as "r-81".\n// 1. Find the route: the path equals the prefix, or starts with prefix + "/".\n//    No route: give back { status: 404 }.\n// 2. If the route is not public, look up req.headers.authorization in passes.\n//    Missing or unknown pass: give back { status: 401 }.\n// 3. Otherwise give back a plan for passing the request on:\n//    { forwardTo: the service, path: req.path, headers: { ... } }\n//    with exactly these headers:\n//    - "x-request-id": the caller\'s x-request-id if it sent one, otherwise newId.\n//    - "x-user-id": the user from passes (only on routes that are not public).\n//      Never pass on an x-user-id that the caller sent.\nfunction handle(req, newId) {\n  // This version sends everything straight on, with no checks. Fix it.\n  return { forwardTo: "orders", path: req.path, headers: req.headers };\n}\n\nconsole.log(handle({ path: "/orders/42", headers: { authorization: "pass-ada" } }, "r-81"));\nconsole.log(handle({ path: "/orders/42", headers: {} }, "r-82"));\n',
      tests: [
        atGateway('t1', 'A signed-in request to /orders/42 goes to the orders service with the user id and a new request id', '/orders/42', { authorization: 'pass-ada' }, 'sentTo("orders"); same("path", p.path, "/orders/42"); same("The header x-user-id", p.headers["x-user-id"], "user-7"); same("The header x-request-id", p.headers["x-request-id"], "r-81");'),
        beCheck('t2', 'A path that matches no route gets 404, even with a good pass', 'for (const path of ["/admin", "/ordersXYZ"]) { const p = handle({ path: path, headers: { authorization: "pass-ada" } }, "r-1"); must(p !== undefined, "handle gave back undefined. Is there a return?"); must(p.forwardTo === undefined, "The request for " + path + " was sent on to " + p.forwardTo + "."); same("The status for " + path, p.status, 404); }'),
        beCheck('t3', 'A request with no pass, or an unknown pass, gets 401', 'for (const [who, headers] of [["a request without a pass", {}], ["an unknown pass", { authorization: "pass-mallory" }]]) { const p = handle({ path: "/orders/42", headers: headers }, "r-1"); must(p !== undefined, "handle gave back undefined. Is there a return?"); must(p.forwardTo === undefined, "With " + who + ", the request was sent on to " + p.forwardTo + "."); same("The status for " + who, p.status, 401); }'),
        atGateway('t4', 'A public route works without a pass, and gets no x-user-id', '/products/7', {}, 'sentTo("catalogue"); same("The header x-request-id", p.headers["x-request-id"], "r-81"); same("The header x-user-id", p.headers["x-user-id"], undefined);'),
        atGateway('t5', 'The path equal to a prefix, such as /users, is routed', '/users', { authorization: 'pass-bob' }, 'sentTo("users");'),
        atGateway('t6', 'A request id sent by the caller is kept', '/orders/1', { authorization: 'pass-ada', 'x-request-id': 'abc-123' }, 'sentTo("orders"); same("The header x-request-id", p.headers["x-request-id"], "abc-123");'),
        atGateway('t7', 'An x-user-id sent by the caller is replaced by the id from the pass', '/orders/1', { authorization: 'pass-bob', 'x-user-id': 'user-1' }, 'sentTo("orders"); same("The header x-user-id", p.headers["x-user-id"], "user-9");'),
        atGateway('t8', 'The sign-in pass itself is not passed on to the service', '/orders/1', { authorization: 'pass-ada' }, 'sentTo("orders"); must(p.headers.authorization === undefined, "The headers still hold the pass: " + show(p.headers) + ". Build a new headers object.");'),
      ],
      solution: '// A small model of an API gateway. Real gateways are separate programs.\nconst routes = [\n  { prefix: "/orders", service: "orders", public: false },\n  { prefix: "/users", service: "users", public: false },\n  { prefix: "/products", service: "catalogue", public: true },\n];\n\n// The sign-in passes the gateway knows, and whose they are.\n// (Real apps usually write "Bearer " in front of the pass.)\nconst passes = { "pass-ada": "user-7", "pass-bob": "user-9" };\n\nfunction handle(req, newId) {\n  let route = null;\n  for (const r of routes) {\n    if (req.path === r.prefix || req.path.startsWith(r.prefix + "/")) {\n      route = r;\n      break;\n    }\n  }\n  if (route === null) return { status: 404 };\n\n  const headers = {};\n  headers["x-request-id"] = req.headers["x-request-id"] || newId;\n\n  if (!route.public) {\n    const user = passes[req.headers.authorization];\n    if (user === undefined) return { status: 401 };\n    headers["x-user-id"] = user;           // from the pass, never from the caller\n  }\n  return { forwardTo: route.service, path: req.path, headers: headers };\n}\n\nconsole.log(handle({ path: "/orders/42", headers: { authorization: "pass-ada" } }, "r-81"));\nconsole.log(handle({ path: "/orders/42", headers: {} }, "r-82"));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'gateway-check',
      title: 'Front Door Review',
      brief: 'Decide what belongs in a gateway, predict where requests go, and spot the risks.',
      difficulty: 3,
      xp: 120,
      passThreshold: 0.8,
      hints: ['A gateway does the shared jobs: route, check, limit, add ids.', 'Anything only one gateway copy does stops when that copy stops.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'const routes = [\n  { prefix: "/orders", service: "orders" },\n  { prefix: "/users", service: "users" },\n];\nfunction routeFor(path) {\n  for (const r of routes) {\n    if (path === r.prefix || path.startsWith(r.prefix + "/")) return r.service;\n  }\n  return null;\n}\nconsole.log(routeFor("/users/7/orders"));\nconsole.log(routeFor("/order"));',
          options: [
            { id: 'a', text: 'users, then null' },
            { id: 'b', text: 'orders, then orders', feedback: '"/users/7/orders" starts with "/users/", and the users route is checked by its prefix, not by words later in the path.' },
            { id: 'c', text: 'users, then orders', feedback: '"/order" is not "/orders", and it does not start with "/orders/".' },
            { id: 'd', text: 'null, then null', feedback: '"/users/7/orders" starts with "/users/", so it matches the users route.' },
          ],
          correct: ['a'],
          explanation: 'Only the beginning of the path counts. "/users/7/orders" begins with "/users/". "/order" matches no prefix, so it gets null.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'A company runs exactly one copy of its gateway. That copy crashes. What happens?',
          options: [
            { id: 'a', text: 'Every service becomes unreachable from outside, even though they all still run.' },
            { id: 'b', text: 'Only the orders service is affected.', feedback: 'Every outside request goes through the gateway, so every service is cut off.' },
            { id: 'c', text: 'Callers automatically go straight to the services.', feedback: 'The services are hidden behind the gateway. Callers do not even know their addresses.' },
          ],
          correct: ['a'],
          explanation: 'One gateway copy is a single point of failure. Running several copies removes it.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'A team wants to add "free delivery on orders over 50" to the gateway, because every order passes through it. Good idea?',
          options: [
            { id: 'a', text: 'No. It is a business rule, so it belongs in the service that owns orders.' },
            { id: 'b', text: 'Yes. The gateway sees every request, so it is the best place for rules.', feedback: 'That is how a gateway turns into a second monolith that every team must change.' },
            { id: 'c', text: 'Yes, as long as it is written carefully.', feedback: 'Care does not fix the problem: business rules in the gateway tie every team to it.' },
          ],
          correct: ['a'],
          explanation: 'Keep the gateway to shared jobs. Business rules belong to the services that own them.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'A caller sends a request with the header x-user-id: user-1, and a pass that belongs to user-9. What should the gateway pass on?',
          options: [
            { id: 'a', text: 'x-user-id: user-9, taken from the pass it checked.' },
            { id: 'b', text: 'x-user-id: user-1, because the caller sent it.', feedback: 'Then anyone could act as any user just by writing a header.' },
            { id: 'c', text: 'Both ids, and let the service choose.', feedback: 'The service would have to guess. The gateway knows which id the pass proves.' },
          ],
          correct: ['a'],
          explanation: 'Services trust x-user-id because only the gateway sets it. So the gateway must overwrite anything the caller sent.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept',
          prompt: 'The phone app needs small, trimmed answers. The website needs full detail. Which design fits?',
          options: [
            { id: 'a', text: 'A backend for frontend: one gateway for the phone app, and one for the website.' },
            { id: 'b', text: 'Each service sends two versions of every answer.', feedback: 'That pushes the clients\' needs into every service. A BFF keeps that shaping in one place per client.' },
            { id: 'c', text: 'The phone app calls every service directly.', feedback: 'Then the app needs every address, and every service does its own checks.' },
          ],
          correct: ['a'],
          explanation: 'A BFF shapes answers for one kind of client, so the services can stay the same for everyone.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept',
          prompt: 'Select ALL the jobs a gateway commonly does.',
          options: [
            { id: 'a', text: 'Send each request to the right service by its path' },
            { id: 'b', text: 'Check the sign-in pass' },
            { id: 'c', text: 'Answer 429 to a caller who sends too many requests' },
            { id: 'd', text: 'Add a request id to each request' },
            { id: 'e', text: 'Store every order itself, as the main record', feedback: 'Orders belong to the orders service. A gateway passes requests on; it does not own business data.' },
          ],
          correct: ['a', 'b', 'c', 'd'],
          explanation: 'Routing, checking passes, limits and request ids are shared jobs. Business data stays in the services.',
        },
      ],
    },
  ],
  masteryRequires: ['gateway-lab', 'gateway-check'],
};

/* ================================================================== */
/* arch.object-storage                                                  */
/* ================================================================== */

const objectStorage: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Explain buckets, keys, objects and metadata, and how object storage differs from a folder on disk.' },
    { id: 'o2', text: 'Decide what goes into object storage and what goes into the database.' },
    { id: 'o3', text: 'Follow a presigned upload from the browser straight to the store, and explain why it helps.' },
    { id: 'o4', text: 'Build object keys and check a presigned URL\'s signature and expiry in a small model.' },
  ],
  newTerms: [
    { term: 'object storage', plain: 'A service that stores files by name in buckets, such as Amazon S3. You save and read whole files with plain HTTP requests.', concept: 'object-storage' },
    { term: 'bucket', plain: 'A named space that holds objects in object storage, such as my-app-uploads. Each bucket has its own settings, such as who may read it.' },
    { term: 'object', plain: 'One stored file in object storage: its bytes, plus a little information about it.' },
    { term: 'key', plain: 'The full name of an object inside its bucket, such as users/7/8f2c.png. It may contain slashes, but it is still just one name.' },
    { term: 'metadata', plain: 'Information about the bytes, not the bytes themselves: the type, the size, when it was saved.' },
    { term: 'presigned URL', plain: 'A link your server signs, that lets whoever holds it do one thing, such as upload one object, until it expires.', concept: 'object-storage' },
    { term: 'database', plain: 'A program that stores an app\'s data safely, so it can be found again later. It keeps data in tables of rows.', concept: 'database' },
    { term: 'CDN', plain: 'A network of servers around the world that keep copies of your public files close to users, so they load faster.', concept: 'cdn' },
    { term: 'lifecycle rule', plain: 'A bucket setting that acts on objects as they age, such as "delete files under tmp/ after 7 days".' },
    { term: 'versioning', plain: 'A bucket setting that keeps the old version of an object when it is replaced or deleted, so it can be brought back.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Object storage is like a self-storage warehouse',
      intro: 'A self-storage company rents you space in a huge warehouse. You never see the shelves. You hand over boxes with labels, and get them back by label.',
      pairs: [
        { icon: '🏢', everyday: 'A warehouse that always seems to have more room', idea: '[[object storage|Object storage]], such as Amazon S3' },
        { icon: '🔐', everyday: 'A locked unit that you rent', idea: 'A [[bucket]]: private unless you open it up' },
        { icon: '🏷️', everyday: 'The full label on each box: "users/7/avatar.png"', idea: 'A [[key]]. The slashes look like folders, but the label is one name' },
        { icon: '📋', everyday: 'A note taped to the box: what is inside, how heavy', idea: '[[metadata|Metadata]] stored with the [[object]]' },
        { icon: '🎟️', everyday: 'A one-day pass for a courier to drop off one box', idea: 'A [[presigned URL]]: the browser may upload one object, until it expires' },
      ],
      limits: 'In a warehouse you can open a box and swap one item. In most object stores you cannot change part of an object: you replace the whole thing. And the warehouse has real aisles, while a standard bucket has no real folders at all.',
    },
    {
      kind: 'text',
      heading: 'Where the uploaded file goes',
      body: 'In the uploads lesson, the server saved each file under a random name and moved it "into file storage". Then a [[database]] row recorded the owner, size, type and storage key. **[[object storage|Object storage]]** is that file storage.\n\nAmazon S3 is the best known. Many others, such as Cloudflare R2 and MinIO, accept the same kind of requests. Google Cloud Storage and Azure Blob Storage work in a similar way.\n\nYou talk to it with plain HTTP: PUT saves an object, GET reads it back, DELETE removes it.',
    },
    {
      kind: 'text',
      heading: 'Buckets, keys and objects',
      body: '- A **[[bucket]]** is a named space that holds objects, such as my-app-uploads.\n- An **[[object]]** is one stored file: its bytes, plus [[metadata]] such as its type and size.\n- A **[[key]]** is the object\'s full name in the bucket, such as users/7/8f2c1a.png.\n\nIn a standard bucket, the names are flat. There are no real folders. users/7/8f2c1a.png is one long name that happens to contain slashes. Tools show "folders" by grouping keys that start the same way.',
    },
    {
      kind: 'code',
      heading: 'Saving and reading one object',
      language: 'http',
      code: '── save an object ──\nPUT /users/7/8f2c1a.png HTTP/1.1\nHost: my-app-uploads.s3.amazonaws.com\nContent-Type: image/png\n\n(48213 bytes of picture)\n\n── read it back ──\nGET /users/7/8f2c1a.png HTTP/1.1\nHost: my-app-uploads.s3.amazonaws.com',
      caption: 'The bucket is in the host name, and the key is the path. Real requests also carry a signature that proves who is asking. It is left out here.',
    },
    {
      kind: 'trace',
      heading: 'A bucket in miniature',
      intro: 'A model: the bucket is one plain object, and each key is a property name. Watch what a "folder" and a "rename" really are.',
      code: `const bucket = {};
bucket["users/7/a1.png"] = { type: "image/png", size: 500 };
bucket["users/8/b2.png"] = { type: "image/png", size: 900 };
const keys = Object.keys(bucket);
const folder = keys.filter((key) => key.startsWith("users/7/"));
console.log(folder.join(", "));
bucket["users/7/c3.png"] = bucket["users/7/a1.png"];
delete bucket["users/7/a1.png"];
console.log(Object.keys(bucket).join(", "));`,
      steps: [
        { line: 1, say: 'An empty bucket.', vars: { bucket: '{}' } },
        { line: 2, say: 'Save an object. The key is one long name. Nobody had to make a folder first.', vars: { bucket: '{ "users/7/a1.png": … }' } },
        { line: 3, say: 'Save a second one, for another user.', vars: { bucket: '{ "users/7/a1.png": …, "users/8/b2.png": … }' } },
        { line: 4, say: 'Object.keys gives a list of all the names.', vars: { bucket: '{ "users/7/a1.png": …, "users/8/b2.png": … }', keys: '["users/7/a1.png", "users/8/b2.png"]' } },
        { line: 5, say: 'filter keeps the names that start with "users/7/". This list is all that a "folder" is.', vars: { bucket: '{ "users/7/a1.png": …, "users/8/b2.png": … }', keys: '["users/7/a1.png", "users/8/b2.png"]', folder: '["users/7/a1.png"]' } },
        { line: 6, say: 'One object belongs to user 7.', vars: { bucket: '{ "users/7/a1.png": …, "users/8/b2.png": … }', folder: '["users/7/a1.png"]' }, out: 'users/7/a1.png' },
        { line: 7, say: 'Now a "rename". First copy the object to the new key.', vars: { bucket: '{ "users/7/a1.png": …, "users/8/b2.png": …, "users/7/c3.png": … }' } },
        { line: 8, say: 'Then delete the old key.', vars: { bucket: '{ "users/8/b2.png": …, "users/7/c3.png": … }' } },
        { line: 9, say: 'Two steps, because a standard bucket has no rename.', vars: { bucket: '{ "users/8/b2.png": …, "users/7/c3.png": … }' }, out: 'users/8/b2.png, users/7/c3.png' },
      ],
    },
    {
      kind: 'text',
      heading: 'Why not just a folder on the server?',
      body: 'Object storage gives you things a disk does not:\n\n- **Room:** you never buy disks ahead of time. You pay for what you store.\n- **Durability:** Amazon S3 is designed for 99.999999999% durability of objects over a year. That is a design goal, not a guarantee. You can still delete a file by mistake.\n- **Shared by every copy of your app:** any server can read any object. A file on one server\'s disk is only on that server.\n- **Usually cheaper** per gigabyte than keeping the same bytes in a database.\n\nBut it is **not** a normal disk. In most stores, including standard S3 buckets, you cannot edit part of an object. You upload a whole new one. There is no real rename either: you copy to a new key, then delete the old one.',
    },
    {
      kind: 'text',
      heading: 'Bytes in the store, facts in the database',
      body: 'Split each upload in two:\n\n- **The bytes** go into object storage, under a key your code made.\n- **The facts** go into a [[database]] row: the owner, the size, the type, the key and the original name.\n\nTo show a user their files, you ask the database, which is quick. Only when someone opens a file do you fetch its bytes.\n\nAvoid putting large files into the database itself. Every file makes the database bigger, its copies slower, and every request for a file passes through it.',
    },
    {
      kind: 'text',
      heading: 'Presigned URLs: let the browser carry the bytes',
      body: 'Normally, a 200 MB video goes from the browser to your server, then from your server to the store. Your server carries every byte twice.\n\nA **[[presigned URL]]** skips that. Your server makes a link that allows one action on one key, such as "PUT users/7/8f2c1a.png", until a set time. It signs the link with a secret key that only it and the store know. The browser then uploads straight to the store.\n\nYour server never touches the bytes. The bucket stays private, because only the signed link works, and only for that one action.',
    },
    {
      kind: 'sequence',
      heading: 'A presigned upload, step by step',
      intro: 'Follow one profile picture from the browser into the store, and see an old link fail.',
      lanes: [
        { id: 'browser', label: 'Browser', icon: '🖥️', sub: 'the user' },
        { id: 'server', label: 'Your server', icon: '🗄️', sub: 'holds the secret key' },
        { id: 'store', label: 'Object store', icon: '📦', sub: 'bucket my-app-uploads' },
        { id: 'db', label: 'Database', icon: '📒', sub: 'the facts' },
      ],
      steps: [
        { from: 'browser', to: 'server', label: 'I want to upload me.png (48213 bytes, image/png)', note: 'The browser asks first. It sends only the size and type, not the picture.' },
        { from: 'server', label: 'Checks, then key users/7/8f2c1a.png', note: 'The server checks the size and type against its own limits. It makes a key from the user and a random id, never from me.png.' },
        { from: 'server', to: 'browser', label: 'Presigned PUT link, valid 5 minutes', note: 'The server signs the link with its secret key. It does this on its own, without asking the store.', tone: 'good' },
        { from: 'browser', to: 'store', label: 'PUT users/7/8f2c1a.png (the bytes)', note: 'The picture goes straight to the store. Your server never carries it.' },
        { from: 'store', label: 'Signature fits, not expired: saved', note: 'The store checks the signature and the time, then saves the object.', tone: 'good' },
        { from: 'browser', to: 'server', label: 'Done: users/7/8f2c1a.png', note: 'The browser tells your server the upload has finished.' },
        { from: 'server', to: 'store', label: 'HEAD users/7/8f2c1a.png', note: 'The server checks that the object really exists, and that its size is what the browser said.' },
        { from: 'server', to: 'db', label: 'Row: owner 7, key, 48213, image/png', note: 'Only now does the server record the file.', tone: 'good' },
        { from: 'browser', to: 'store', label: 'Same link, an hour later', note: 'Someone tries the old link again.', tone: 'bad' },
        { from: 'store', to: 'browser', label: '403 Forbidden: expired', note: 'The link has expired, so the store refuses it.', tone: 'bad' },
      ],
    },
    {
      kind: 'trace',
      heading: 'How a store checks a signed link',
      intro: 'A small model. The real signature is made with a secret key. This toy version just glues text together, so anyone could fake it. The checks are the same idea.',
      code: 'function toySign(method, key, expires) {\n  return "sig[" + method + " " + key + " " + expires + "]";\n}\nconst url = { method: "PUT", key: "users/7/8f2c.png", expires: 1300 };\nurl.signature = toySign(url.method, url.key, url.expires);\nfunction check(u, now) {\n  if (u.signature !== toySign(u.method, u.key, u.expires)) return "403 bad signature";\n  if (now > u.expires) return "403 expired";\n  return "200 ok";\n}\nconsole.log(check(url, 1000));\nconsole.log(check(url, 1301));\nurl.expires = 9999;\nconsole.log(check(url, 1301));',
      steps: [
        { line: 4, say: 'The server builds a link: PUT, one key, and an expiry time of 1300 seconds on the clock.', vars: { url: '{ method: "PUT", key: "users/7/8f2c.png", expires: 1300 }' } },
        { line: 5, say: 'It signs the method, the key and the expiry together.', vars: { url: '{ …, expires: 1300, signature: "sig[PUT users/7/8f2c.png 1300]" }' } },
        { line: 11, say: 'At time 1000, the store checks the link.', vars: { url: '{ …, expires: 1300, signature: "sig[PUT users/7/8f2c.png 1300]" }' } },
        { line: 7, say: 'The store signs the same three things again. The result matches.', vars: { u: 'the link', now: '1000' } },
        { line: 8, say: '1000 is not later than 1300, so it has not expired.', vars: { u: 'the link', now: '1000' } },
        { line: 11, say: 'The upload is allowed.', vars: { url: '{ …, expires: 1300, signature: "sig[PUT users/7/8f2c.png 1300]" }' }, out: '200 ok' },
        { line: 12, say: 'At time 1301, one second too late.', vars: { url: '{ …, expires: 1300, signature: "sig[PUT users/7/8f2c.png 1300]" }' } },
        { line: 8, say: 'The signature still matches, but 1301 is later than 1300.', vars: { u: 'the link', now: '1301' } },
        { line: 12, say: 'Refused: the link has expired.', vars: { url: '{ …, expires: 1300, signature: "sig[PUT users/7/8f2c.png 1300]" }' }, out: '403 expired' },
        { line: 13, say: 'Someone edits the link, pushing the expiry to 9999. They cannot sign it again.', vars: { url: '{ …, expires: 9999, signature: "sig[PUT users/7/8f2c.png 1300]" }' } },
        { line: 7, say: 'Signing the edited link gives "sig[PUT users/7/8f2c.png 9999]". That does not match the old signature.', vars: { u: 'the edited link', now: '1301' } },
        { line: 14, say: 'Refused: any change to a signed link breaks the signature.', vars: { url: '{ …, expires: 9999, signature: "sig[PUT users/7/8f2c.png 1300]" }' }, out: '403 bad signature' },
      ],
    },
    {
      kind: 'steps',
      heading: 'Bucket settings worth knowing',
      steps: [
        { title: 'Private by default', detail: 'Keep buckets private. Hand out presigned links for private files. Make only truly public files, such as product photos, readable by everyone.' },
        { title: 'Lifecycle rules', detail: 'A [[lifecycle rule]] acts on objects as they age. It can delete half-finished uploads under tmp/ after a few days, or move old files to a cheaper, slower kind of storage.' },
        { title: 'Versioning', detail: 'With [[versioning]] on, replacing or deleting an object keeps the old version. A mistake can then be undone. Old versions still take space, so pair it with a lifecycle rule.' },
        { title: 'A CDN in front', detail: 'For public files, put a [[CDN]] in front of the bucket. Users get copies from a server near them, and the bucket gets far fewer requests.' },
        { title: 'New data on the next read', detail: 'Since December 2020, Amazon S3 gives every read that starts after a successful write the new data. Other S3-like stores may differ, so check their documentation.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'A presigned link works for whoever holds it',
      body: 'The store does not know who uses a presigned link. Anyone who gets it can do that one action until it expires. So keep the expiry short, often a few minutes, and sign exactly one key and one action.\n\nNever make a whole bucket public just to avoid presigned links.',
    },
    {
      kind: 'summary',
      points: [
        'Object storage keeps files as objects in buckets, each under a key. Keys look like paths, but a standard bucket has no real folders.',
        'It is roomy, durable and cheap, but objects are replaced whole, and renaming means copy then delete.',
        'Put the bytes in the store and the facts (owner, size, type, key) in the database.',
        'A presigned URL lets the browser upload or download one object directly, until it expires. Your server never carries the bytes.',
        'Keep buckets private. Use lifecycle rules, versioning and a CDN where they fit.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Making a bucket public so the browser can upload or show private files.', why: 'Anyone who guesses or finds a key can read, and sometimes write, every file.', fix: 'Keep the bucket private. Hand out short-lived presigned links for each file.' },
    { mistake: 'Storing big files, such as videos, inside the database.', why: 'The database grows fast, its copies get slow, and every file request goes through it.', fix: 'Put the bytes in object storage, and keep only the key and the facts in the database.' },
    { mistake: 'Building the key from the name the user sent, such as users/7/me.png.', why: 'Two uploads called me.png overwrite each other, and odd names can cause trouble.', fix: 'Build keys from ids your code controls, such as users/7/ plus a random id and an ending from your own list.' },
  ],
  realWorld: [
    'Photo sharing, video and backup services keep the bytes in object storage, and the facts about each file in a database.',
    'Many apps upload profile pictures straight from the browser to the store, using a presigned PUT link.',
    'Product photos are often served from a CDN in front of a bucket, so they load quickly everywhere.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'storage-warmup',
      title: 'A Bucket of Your Own',
      brief: 'Save, list and rename objects in a small model of a bucket: a plain JavaScript object.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `bucket[key] = { type: type, size: size };`.',
        'Job 2: `return Object.keys(bucket).filter((key) => key.startsWith("users/" + userId + "/"));`. Keep the last slash, or user 7 also gets the files of user 71.',
        'Job 3: copy with `bucket[newKey] = bucket[oldKey];`, then `delete bucket[oldKey];`.',
      ],
      starterCode: `// A bucket is a plain object here: { "users/7/a1.png": { type, size } }.

// 1. Save an object under this key. Store { type: type, size: size }.
function save(bucket, key, type, size) {

}

// 2. Give back a list of all keys that start with "users/<userId>/".
//    For user 7, that is "users/7/".
function keysOf(bucket, userId) {
  return [];
}

// 3. A bucket has no rename. Copy the object to newKey,
//    then delete oldKey.
function move(bucket, oldKey, newKey) {

}

const bucket = {};
save(bucket, "users/7/a1.png", "image/png", 500);
save(bucket, "users/71/b2.png", "image/png", 900);
console.log(keysOf(bucket, 7));
move(bucket, "users/7/a1.png", "users/7/c3.png");
console.log(bucket);
`,
      tests: [
        beCheck('t1', 'save stores the type and the size under the key', 'const b = {}; save(b, "users/7/a1.png", "image/png", 500); must(b["users/7/a1.png"] !== undefined, "Nothing is stored under users/7/a1.png."); same("The saved object", b["users/7/a1.png"], { type: "image/png", size: 500 });'),
        beCheck('t2', 'keysOf lists the keys of one user only', 'const b = { "users/7/a.png": {}, "users/8/b.png": {}, "users/7/c.png": {} }; gave("For user 7 with a.png and c.png, keysOf", keysOf(b, 7), ["users/7/a.png", "users/7/c.png"]);'),
        beCheck('t3', 'User 7 does not get the files of user 71', 'const b = { "users/7/a.png": {}, "users/71/b.png": {} }; gave("For user 7, keysOf", keysOf(b, 7), ["users/7/a.png"]);'),
        beCheck('t4', 'After move, the object has the new key and the old key is gone', 'const b = { "old.png": { type: "image/png", size: 5 } }; move(b, "old.png", "new.png"); same("The object under new.png", b["new.png"], { type: "image/png", size: 5 }); must(!("old.png" in b), "The old key old.png is still in the bucket.");'),
      ],
      solution: `function save(bucket, key, type, size) {
  bucket[key] = { type: type, size: size };
}

function keysOf(bucket, userId) {
  return Object.keys(bucket).filter((key) => key.startsWith("users/" + userId + "/"));
}

function move(bucket, oldKey, newKey) {
  bucket[newKey] = bucket[oldKey];
  delete bucket[oldKey];
}

const bucket = {};
save(bucket, "users/7/a1.png", "image/png", 500);
save(bucket, "users/71/b2.png", "image/png", 900);
console.log(keysOf(bucket, 7));
move(bucket, "users/7/a1.png", "users/7/c3.png");
console.log(bucket);
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'storage-lab',
      title: 'Keys and Signed Links',
      brief: 'Write `makeKey` to build safe object keys, and `checkRequest` to decide, like the store does, whether a presigned link may be used.',
      difficulty: 3,
      xp: 180,
      hints: [
        '`endings[type]` gives ".png" or ".jpg", or undefined for a type that is not on the list.',
        'In checkRequest, check the signature first. Use `toySign(url.method, url.key, url.expires)` and compare it with `url.signature`.',
        'Then compare the method and the key of the request with the link\'s. Check the time last: later than expires means expired.',
      ],
      starterCode: '// A small model of presigned links. Real stores sign with a secret key;\n// this toy signature just glues text, so do not use it for real.\nfunction toySign(method, key, expires) {\n  return "sig[" + method + " " + key + " " + expires + "]";\n}\n\n// Your server makes a link (this part is done for you).\nfunction presign(method, key, now, seconds) {\n  const expires = now + seconds;\n  return { method: method, key: key, expires: expires, signature: toySign(method, key, expires) };\n}\n\nconst endings = { "image/png": ".png", "image/jpeg": ".jpg" };\n\n// 1. makeKey(userId, newId, type, originalName)\n//    Give back "users/" + userId + "/" + newId + the ending for type.\n//    Type not in endings: give back null.\n//    Never use originalName in the key.\nfunction makeKey(userId, newId, type, originalName) {\n  return "users/" + originalName;\n}\n\n// 2. checkRequest(url, request): what the store does.\n//    request looks like { method: "PUT", key: "users/7/a1.png", now: 1100 }\n//    a. url.signature must equal toySign(url.method, url.key, url.expires).\n//       If not: { status: 403, reason: "bad signature" }\n//    b. request.method and request.key must equal url.method and url.key.\n//       If not: { status: 403, reason: "not this link" }\n//    c. If request.now is later than url.expires: { status: 403, reason: "expired" }\n//    d. Otherwise: { status: 200 }\nfunction checkRequest(url, request) {\n  return { status: 200 };\n}\n\nconst key = makeKey(7, "a1", "image/png", "me.png");\nconst link = presign("PUT", key, 1000, 300);\nconsole.log(key, link.expires);\nconsole.log(checkRequest(link, { method: "PUT", key: key, now: 1400 }));\n',
      tests: [
        gives('t1', 'makeKey builds users/<user>/<id><ending> for an allowed type', ['makeKey(7, "a1", "image/png", "me.png")', 'users/7/a1.png'], ['makeKey(12, "b2", "image/jpeg", "cat.png")', 'users/12/b2.jpg']),
        beCheck('t2', 'makeKey never uses the name the user sent', 'const got = makeKey(7, "c3", "image/png", "../../secret.png"); must(typeof got === "string", "makeKey gave back " + show(got) + ". It should be a text."); must(!got.includes("secret"), "The key is " + show(got) + ". It contains the name the user sent.");'),
        gives('t3', 'makeKey gives back null for a type that is not allowed', ['makeKey(7, "d4", "application/x-msdownload", "setup.exe")', null]),
        atStore('t4', 'A fresh link, used as signed and in time, is allowed', 'ask("a fresh link", "PUT", "users/7/a1.png", 1100, 200);'),
        atStore('t5', 'Using the link exactly at its expiry time is still allowed; one second later is refused as expired', 'ask("a link at its last second", "PUT", "users/7/a1.png", 1300, 200); ask("a link one second too late", "PUT", "users/7/a1.png", 1301, 403, "expired");'),
        atStore('t6', 'A link whose expiry was edited is refused for a bad signature', 'u.expires = 99999; ask("a link with an edited expiry", "PUT", "users/7/a1.png", 1100, 403, "bad signature");'),
        atStore('t7', 'A PUT link cannot be used for GET, or for another key', 'ask("a GET with a PUT link", "GET", "users/7/a1.png", 1100, 403, "not this link"); ask("a PUT to another key", "PUT", "users/8/x.png", 1100, 403, "not this link");'),
      ],
      solution: '// A small model of presigned links. Real stores sign with a secret key;\n// this toy signature just glues text, so do not use it for real.\nfunction toySign(method, key, expires) {\n  return "sig[" + method + " " + key + " " + expires + "]";\n}\n\n// Your server makes a link (this part is done for you).\nfunction presign(method, key, now, seconds) {\n  const expires = now + seconds;\n  return { method: method, key: key, expires: expires, signature: toySign(method, key, expires) };\n}\n\nconst endings = { "image/png": ".png", "image/jpeg": ".jpg" };\n\nfunction makeKey(userId, newId, type, originalName) {\n  const ending = endings[type];\n  if (ending === undefined) return null;\n  return "users/" + userId + "/" + newId + ending;\n}\n\nfunction checkRequest(url, request) {\n  if (url.signature !== toySign(url.method, url.key, url.expires)) {\n    return { status: 403, reason: "bad signature" };\n  }\n  if (request.method !== url.method || request.key !== url.key) {\n    return { status: 403, reason: "not this link" };\n  }\n  if (request.now > url.expires) {\n    return { status: 403, reason: "expired" };\n  }\n  return { status: 200 };\n}\n\nconst key = makeKey(7, "a1", "image/png", "me.png");\nconst link = presign("PUT", key, 1000, 300);\nconsole.log(key, link.expires);\nconsole.log(checkRequest(link, { method: "PUT", key: key, now: 1400 }));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'storage-check',
      title: 'Warehouse Rules',
      brief: 'Decide where bytes and facts belong, and how presigned links behave.',
      difficulty: 3,
      xp: 120,
      passThreshold: 0.8,
      hints: ['Bytes in the store, facts in the database.', 'A presigned link allows one action on one key, until it expires, for whoever holds it.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'concept',
          prompt: 'A user uploads a 30 MB video. Where should each part go?',
          options: [
            { id: 'a', text: 'The bytes go into object storage. A database row keeps the owner, size, type and key.' },
            { id: 'b', text: 'Everything goes into the database, bytes included.', feedback: 'Large files make the database big and slow, and every request for the file goes through it.' },
            { id: 'c', text: 'Everything goes into object storage, with no database row.', feedback: 'Then listing a user\'s files means searching the store. The database answers that quickly.' },
          ],
          correct: ['a'],
          explanation: 'The store is built for bytes. The database is built for facts you search and list.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'In a standard S3 bucket, you want to rename users/7/a.png to users/7/b.png. What actually happens?',
          options: [
            { id: 'a', text: 'You copy the object to the new key, then delete the old one.' },
            { id: 'b', text: 'You rename the folder users/7.', feedback: 'There are no real folders in a standard bucket. The slashes are part of each key.' },
            { id: 'c', text: 'You edit the key in place, like a file name on disk.', feedback: 'Standard buckets have no rename. A new key means a copy.' },
          ],
          correct: ['a'],
          explanation: 'Keys are flat names. "Renaming" is a copy to the new key, followed by a delete.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'Why would you give the browser a presigned PUT link instead of having it upload to your server?',
          options: [
            { id: 'a', text: 'The bytes go straight to the store, so your server does not carry them, and the bucket stays private.' },
            { id: 'b', text: 'Because presigned links never expire.', feedback: 'They do expire. That is what keeps them safe.' },
            { id: 'c', text: 'Because it makes the bucket public.', feedback: 'The opposite: the bucket stays private, and only the signed link works.' },
          ],
          correct: ['a'],
          explanation: 'Presigned uploads save your server\'s memory and bandwidth, and keep the bucket closed.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'Someone pastes a presigned GET link to a private invoice into a public chat. The link is valid for 7 days. What is the risk?',
          options: [
            { id: 'a', text: 'Anyone who sees it can download the invoice until the link expires.' },
            { id: 'b', text: 'None: only the person it was made for can use it.', feedback: 'The store does not know who holds a presigned link. Whoever has it can use it.' },
            { id: 'c', text: 'The link stops working as soon as a second person clicks it.', feedback: 'Presigned links can be used again and again until they expire.' },
          ],
          correct: ['a'],
          explanation: 'A presigned link works for whoever holds it. Short expiry times limit the damage when one leaks.',
        },
        {
          id: 'q5', type: 'choice', style: 'code-reading',
          prompt: 'A presigned link was made with expires: 1300. Someone changes it to expires: 9999 and uses it at time 2000. Using the check from this lesson, what does the store answer?',
          code: 'function check(u, now) {\n  if (u.signature !== toySign(u.method, u.key, u.expires)) return "403 bad signature";\n  if (now > u.expires) return "403 expired";\n  return "200 ok";\n}',
          options: [
            { id: 'a', text: '403 bad signature' },
            { id: 'b', text: '200 ok', feedback: 'The signature was made for 1300. Signing with 9999 gives a different result, so it does not match.' },
            { id: 'c', text: '403 expired', feedback: 'The signature check comes first, and it already fails.' },
          ],
          correct: ['a'],
          explanation: 'The expiry is part of what was signed. Changing any part of the link breaks the signature.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept',
          prompt: 'Select ALL the good practices for object storage.',
          options: [
            { id: 'a', text: 'Keep buckets private, and hand out presigned links' },
            { id: 'b', text: 'A lifecycle rule that deletes unfinished uploads under tmp/ after a few days' },
            { id: 'c', text: 'Build keys from the file name the user sent', feedback: 'Two users\' me.png would collide, and odd names cause trouble. Use your own ids.' },
            { id: 'd', text: 'A CDN in front of a bucket of public product photos' },
            { id: 'e', text: 'Make the bucket public so presigned links are not needed', feedback: 'Then anyone can read every file. Presigned links exist so the bucket can stay private.' },
          ],
          correct: ['a', 'b', 'd'],
          explanation: 'Private buckets, presigned links, tidy lifecycle rules and a CDN for public files are all sound habits.',
        },
      ],
    },
  ],
  masteryRequires: ['storage-lab', 'storage-check'],
};

/** Lessons keyed by topic id. */
export const archStructureLessons: Record<TopicId, Lesson> = {
  'arch.monolith': monolith,
  'arch.layered': layered,
  'arch.modular-monolith': modularMonolith,
  'arch.microservices': microservices,
  'arch.api-gateway': apiGateway,
  'arch.object-storage': objectStorage,
};
