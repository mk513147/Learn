import type { CodeTest, Lesson, TopicId } from '../types';
import { beCheck } from './be-kit';

/**
 * Lessons for: be.validation, be.error-handling, be.authn, be.authz, be.jwt, be.pagination.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). Each
 * lesson only uses ideas from its own topic and its prerequisites; `npm test`
 * checks this, and runs every trace and code lab.
 *
 * Prerequisite chains worth knowing while editing:
 * - validation sits on controllers-services and js.runtime-validation. Headers
 *   are NOT in the chain, so "header" is a new word there. Nor is rest-design,
 *   so "API" and "endpoint" are avoided.
 * - error-handling sits on middleware and fund.error-handling only: no
 *   controllers or services, no promises (so "async" is a new word), no
 *   classes (errors get a `status` property instead of a subclass).
 * - authn sits on middleware and web.sessions: cookies and sessions are known,
 *   but try/catch, Map, Date, hashing and HTTPS are not. authz and jwt build on
 *   authn and inherit the same limits.
 * - pagination sits on rest-design only: "API" is known, "middleware" and
 *   "database" are not.
 *
 * The sandbox cannot run Express, so labs use tiny stand-ins for `req` and
 * `res` written in plain JavaScript. The lessons say so.
 */

/* Checks for the labs of this file. Each says in plain words what it found. */

/** validateNewNote refuses each of these bodies (code), with a message for this field. */
const refuses = (id: string, description: string, field: string, bodies: string[]): CodeTest =>
  beCheck(id, description, `for (const b of [${bodies.join(', ')}]) { const call = "For the body " + show(b) + ", "; const r = validateNewNote(b); must(r !== undefined, "It gave back undefined. Is there a return?"); must(r.ok === false, call + "ok is " + show(r.ok) + ". It should be false."); must(r.errors && typeof r.errors.${field} === "string", call + "there is no message in errors.${field}."); }`);

/** handleOrder answers each quantity (code) with this status. */
const orderStatus = (id: string, description: string, cases: [string, number][]): CodeTest =>
  beCheck(id, description, cases.map(([q, status]) => `same("The status for the quantity " + show(${q}), handleOrder({ productId: "p1", quantity: ${q} }, { p1: 250 }).status, ${status});`).join(' '));

/** requireUser answers 401 and does not call next. `setup` makes the request r; `more` checks the rest. */
const stopped = (id: string, description: string, setup: string, more = ''): CodeTest =>
  beCheck(id, description, `${setup} const s = makeRes(); let calls = 0; requireUser(r, s, () => { calls++; }); must(calls === 0, "next() was called, so the request got in."); answered(s, 401, { error: "Please sign in" }); ${more}`);

/** can(user, action, note) for several actions. */
const mayDo = (id: string, description: string, user: string, note: string, answers: Record<string, boolean>): CodeTest =>
  beCheck(id, description, Object.entries(answers).map(([action, want]) => `gave('can(user, "${action}", note)', can(${user}, "${action}", ${note}), ${want});`).join(' '));

/** deleteNote with one note, number 42, that belongs to user 7. */
const deletes = (id: string, description: string, request: string, status: number, left: number): CodeTest =>
  beCheck(id, description, `const notes = [{ id: "42", ownerId: 7, title: "Shopping" }]; const r = deleteNote(${request}, notes); same("The status", r.status, ${status}); same("The number of notes left", notes.length, ${left});`);

/** One page of two notes, after this cursor (code). */
const pageIs = (id: string, description: string, after: string, ids: number[], cursor: number): CodeTest =>
  beCheck(id, description, `const r = pageAfter([{ id: 9 }, { id: 8 }, { id: 7 }, { id: 6 }, { id: 5 }], ${after}, 2); must(r !== undefined, "It gave back undefined. Is there a return?"); same("The list of ids", r.items.map((n) => n.id), ${JSON.stringify(ids)}); same("nextCursor", r.nextCursor, ${cursor});`);

const SHOP = '[{ id: 1, price: 5 }, { id: 2, price: 5 }, { id: 3, price: 5 }, { id: 4, price: 8 }, { id: 5, price: 8 }, { id: 6, price: 12 }]';
/** Somebody who pages through the shop sees every product. */
const seesAll = (id: string, description: string, limit: number): CodeTest =>
  beCheck(id, description, `const seen = []; let c = null; for (let i = 0; i < 20; i++) { const r = nextPage(${SHOP}, c, ${limit}); for (const p of r.items) seen.push(p.id); if (r.nextCursor === null) break; c = r.nextCursor; } must(seen.join() === "1,2,3,4,5,6", "Somebody who pages through the shop sees only these products: " + seen.join(", ") + ".");`);

/* ================================================================== */
/* be.validation                                                        */
/* ================================================================== */

const validation: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Explain why a server must check every request itself, even when the browser form already checks it.' },
    { id: 'o2', text: 'Write a check that turns a request body into either a clean value or a list of errors, one per field.' },
    { id: 'o3', text: 'Convert text from the query string into a number once, at the edge, and refuse values that do not fit.' },
    { id: 'o4', text: 'Tell apart format checks, which happen first, from rules that need stored data, such as "this email is already used".' },
  ],
  newTerms: [
    { term: 'edge', plain: 'The point where a request first reaches your own code. Checks belong here, before anything else uses the data.' },
    { term: 'header', plain: 'A "Name: value" line sent with a request or a response, such as Content-Type: application/json.', concept: 'headers' },
    { term: 'schema', plain: 'A written description of the data you accept: each field, its type and its limits. A library can check data against it.' },
    { term: 'Zod', plain: 'A popular JavaScript library for writing schemas and checking data against them.' },
    { term: 'unknown field', plain: 'A field in the request that your schema does not list, such as "isAdmin" in a new note.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Validation is a bouncer at the door',
      intro: 'A good bouncer checks every guest at the door, with a real ID card. Once you are inside, nobody asks again. A server checks requests the same way.',
      pairs: [
        { icon: '🚪', everyday: 'The front door of the club', idea: 'The [[edge]] of your server, where requests arrive' },
        { icon: '🆔', everyday: 'The bouncer checks a real ID card', idea: 'The server checks every field itself' },
        { icon: '✍️', everyday: '"I am 21" written on the guest\'s own hand', idea: 'Checks done in the browser, which the sender controls' },
        { icon: '📋', everyday: 'The door rules: age, dress code, no big bags', idea: 'A [[schema]]: which fields, which types, which limits' },
        { icon: '🙅', everyday: 'Turned away, with a reason', idea: 'A 400 reply that says what is wrong with each field' },
      ],
      limits: 'A bouncer judges a person. Validation only checks shape and values: a note called "hello" passes, even if it is spam. Whether this caller may do the action at all is a separate check, which comes later in the course.',
    },
    {
      kind: 'text',
      heading: 'Never trust the client',
      body: 'Everything in a request comes from the sender: the body, the query string, the route parameters and every [[header]]. Any of them can hold anything.\n\nA browser form can say "required" and "at most 100 characters". That helps honest people fix mistakes quickly. But nobody has to use your form. A script, or one curl command, can send any body it likes.\n\nSo browser checks are for comfort. Server checks are for safety. Your server must check every request, every time.',
    },
    {
      kind: 'sequence',
      heading: 'The form is not the only way in',
      intro: 'Watch an honest form and a script send notes to the same server.',
      lanes: [
        { id: 'form', label: 'Browser form', icon: '🖥️', sub: 'checks as you type' },
        { id: 'script', label: 'A script', icon: '📜', sub: 'curl, no browser at all' },
        { id: 'server', label: 'Server', icon: '🗄️', sub: 'POST /notes' },
      ],
      steps: [
        { from: 'form', to: 'server', label: 'POST /notes {"title":"Buy milk"}', note: 'The form\'s own checks passed, so it sends the note.' },
        { from: 'server', label: 'Checks the body', note: 'The server checks again anyway. The title is text, and it is between 1 and 100 characters long.' },
        { from: 'server', to: 'form', label: '201 Created', note: 'The note is saved.', tone: 'good' },
        { from: 'script', to: 'server', label: 'POST /notes {"title":42,"isAdmin":true}', note: 'A script sends a body by hand. No form ran, so nothing in the browser checked it.', tone: 'bad' },
        { from: 'server', label: 'Checks the body', note: 'The title is a number, not text. And "isAdmin" is an [[unknown field|unknown field]].' },
        { from: 'server', to: 'script', label: '400 Bad Request + errors', note: 'The server refuses the note. The reply names each bad field, so an honest sender can fix it.', tone: 'good' },
      ],
    },
    {
      kind: 'steps',
      heading: 'What to check',
      steps: [
        { title: 'Type', detail: 'The title must be a string, and the quantity must be a number. JSON can carry numbers, text, true or false, lists and objects. Any field can arrive as any of them.' },
        { title: 'Required', detail: 'Is the field there at all? A missing field is undefined.' },
        { title: 'Length and range', detail: 'A title of 1 to 100 characters. A quantity from 1 to 10. Without a limit, someone can send a million-character title.' },
        { title: 'Format and allowed values', detail: 'An email needs an @. A status may only be "open" or "done". Anything else is refused.' },
        { title: 'Unknown fields', detail: 'Refuse fields you did not ask for, or drop them. Never pass the whole body on to the rest of your code.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Check once, at the edge, then pass on only the clean value',
      body: 'Do the checks at the [[edge]]: in the controller, before it calls a service. You did the same with outside data in the runtime validation lesson.\n\nThe check gives back one of two answers: `{ ok: true, value }` or `{ ok: false, errors }`. The value is a **new** object that holds only the checked fields, already cleaned up. The rest of your code uses that value, never the raw body.',
    },
    {
      kind: 'code',
      heading: 'A route that checks first',
      language: 'js',
      code: 'app.post("/notes", (req, res) => {\n  const result = validateNewNote(req.body);  // check at the edge\n  if (!result.ok) {\n    return res.status(400).json({ errors: result.errors });  // say what is wrong\n  }\n  const note = notesService.create(result.value);  // only clean data goes on\n  res.status(201).json(note);\n});',
      caption: '400 means "your request is wrong". The controller stops there, so the service never sees the raw body. Some servers reply 422 instead of 400 for data that is well formed but breaks a rule. Pick one and use it everywhere.',
    },
    {
      kind: 'text',
      heading: 'First: is the body an object at all?',
      body: 'JSON can hold any kind of value. So the whole body may be a number, a list or `null`. Then `body.title` makes no sense, and for `null` it even crashes.\n\nYou know from runtime validation that `typeof` alone is not enough. It says "object" for a list and for `null` too. So a careful check asks three things:\n\n- `typeof body !== "object"`: it is a text, a number, true or false.\n- `body === null`: it is empty.\n- `Array.isArray(body)`: it is a list.\n\nIf any of them is true, refuse the body and stop there.',
    },
    {
      kind: 'code',
      heading: 'Collecting errors under the name of each field',
      language: 'js',
      code: `const errors = {};                        // no problems so far
errors.title = "must be text";            // a problem with title

const key = "isAdmin";
errors[key] = "is not allowed";           // the name comes from a variable

console.log(Object.keys(errors));         // [ "title", "isAdmin" ]
console.log(Object.keys(errors).length);  // 2, so the body is refused`,
      caption: '`Object.keys(...)` gives back a list with the names in an object. Here it does two jobs. It counts the errors, and it can also list every field that somebody sent.',
    },
    {
      kind: 'trace',
      heading: 'One check, two bodies',
      intro: 'A small check for new notes. Watch it clean up a good body, and collect every problem in a bad one.',
      code: 'function validateNewNote(body) {\n  const errors = {};\n  if (typeof body.title !== "string") {\n    errors.title = "must be text";\n  } else if (body.title.trim().length === 0) {\n    errors.title = "must not be empty";\n  }\n  for (const key of Object.keys(body)) {\n    if (key !== "title") errors[key] = "is not allowed";\n  }\n  if (Object.keys(errors).length > 0) return { ok: false, errors };\n  return { ok: true, value: { title: body.title.trim() } };\n}\nconst good = validateNewNote({ title: "  Buy milk  " });\nconsole.log(good);\nconst bad = validateNewNote({ title: 42, isAdmin: true });\nconsole.log(bad);',
      steps: [
        { line: 14, say: 'A body arrives. The title has extra spaces around it.', vars: { body: '{ title: "  Buy milk  " }' } },
        { line: 2, say: 'Start with no errors. Each problem will be added under its field name.', vars: { body: '{ title: "  Buy milk  " }', errors: '{}' } },
        { line: 3, say: 'The title is a string, so the "must be text" line is skipped.', vars: { body: '{ title: "  Buy milk  " }', errors: '{}' } },
        { line: 5, say: 'Without its spaces, the title is "Buy milk". That is not empty, so no error.', vars: { body: '{ title: "  Buy milk  " }', errors: '{}' } },
        { line: 8, say: 'Look at every field name in the body. There is only "title", which is allowed.', vars: { body: '{ title: "  Buy milk  " }', errors: '{}', key: '"title"' } },
        { line: 11, say: 'No errors were found, so this line does not return.', vars: { body: '{ title: "  Buy milk  " }', errors: '{}' } },
        { line: 12, say: 'Give back a brand-new object with only the cleaned title.', vars: { body: '{ title: "  Buy milk  " }', errors: '{}' } },
        { line: 15, say: 'The clean value has no extra spaces.', vars: { good: '{ ok: true, value: { title: "Buy milk" } }' }, out: '{ ok: true, value: { title: "Buy milk" } }' },
        { line: 16, say: 'Now a body sent by a script: the title is a number, and there is an extra field.', vars: { body: '{ title: 42, isAdmin: true }', errors: '{}' } },
        { line: 4, say: '`typeof 42` is "number", not "string". Note the problem, and keep going.', vars: { body: '{ title: 42, isAdmin: true }', errors: '{ title: "must be text" }' } },
        { line: 9, say: 'The loop reaches "isAdmin". It is not on the list, so it gets an error too.', vars: { body: '{ title: 42, isAdmin: true }', errors: '{ title: "must be text", isAdmin: "is not allowed" }', key: '"isAdmin"' } },
        { line: 11, say: 'There are two errors, so give back ok: false with all of them.', vars: { body: '{ title: 42, isAdmin: true }', errors: '{ title: "must be text", isAdmin: "is not allowed" }' } },
        { line: 17, say: 'The sender learns about both problems at once, not one at a time.', vars: { bad: '{ ok: false, errors: { … } }' }, out: '{ ok: false, errors: { title: "must be text", isAdmin: "is not allowed" } }' },
      ],
    },
    {
      kind: 'text',
      heading: 'Query strings are always text',
      body: 'For `GET /notes?limit=20`, `req.query.limit` is the text "20", not the number 20. Route parameters such as `req.params.id` are always text too. A repeated key, such as `?tag=a&tag=b`, even gives you a list.\n\nSo convert once, at the edge, and check the result. `Number("20")` gives 20. But `Number("abc")` gives NaN, and `Number("")` gives 0. `Number.isInteger(n)` is true only for whole numbers, so it catches NaN and 2.5. A range check, such as `n >= 1`, catches the 0.\n\nThis idea is called **parse, don\'t just check**. Turn the text into the value you need, once. Then pass on the number, not the text.',
    },
    {
      kind: 'code',
      heading: 'From text to a safe number',
      language: 'js',
      code: `function readLimit(text) {
  const n = Number(text);
  if (!Number.isInteger(n)) return null;   // "abc", "2.5" or missing
  if (n < 1 || n > 100) return null;       // outside the range
  return n;
}

console.log(readLimit("20"));    // 20, a number now
console.log(readLimit("abc"));   // null
console.log(readLimit(""));      // null, because Number("") is 0
console.log(readLimit("-5"));    // null`,
      caption: 'The caller gets a number that is safe to use, or `null`. For `null`, the controller answers 400.',
    },
    {
      kind: 'code',
      heading: 'A schema library does the same job',
      language: 'js',
      code: 'import { z } from "zod";\n\nconst NewNote = z.object({\n  title: z.string().trim().min(1).max(100),  // text, trimmed, 1 to 100 long\n  done: z.boolean().default(false),          // optional, false when missing\n}).strict();                                   // unknown fields are an error\n\nconst result = NewNote.safeParse(req.body);\n// result.success is true with result.data, or false with result.error',
      caption: 'With [[Zod]], you write the rules once as a [[schema]], and Zod does the checking. By default it quietly drops unknown fields; `.strict()` turns them into errors. Joi is another popular choice.',
    },
    {
      kind: 'steps',
      heading: 'Validation is the first check, not the only one',
      steps: [
        { title: '1. Is the data well formed?', detail: 'Types, lengths and formats. You can answer this from the request alone. Bad data gets 400 (or 422).' },
        { title: '2. Does it break a business rule?', detail: '"This email is already used" needs the stored users. The service checks it after validation, and the controller replies 409 Conflict.' },
        { title: '3. May this caller do it at all?', detail: 'A perfectly valid request can still come from someone who is not allowed. That is a separate check, which you meet later.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Browser checks protect nobody',
      body: 'Checks in the browser form make life easier for honest people. Attackers simply skip them. Every rule that matters must also be checked on the server, for every request.',
    },
    {
      kind: 'summary',
      points: [
        'Every part of a request comes from the sender, and can hold anything. Browser checks are for comfort, not safety.',
        'Check at the edge, in the controller, before any other code uses the data. Reply 400 (or 422) with a message per field.',
        'Check types, required fields, lengths, ranges, formats and allowed values. Refuse or drop unknown fields.',
        'Query strings and route parameters are text. Convert them once, check the result, then pass on only the clean value.',
        'Rules that need stored data, such as a used email, come after validation, in the service.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Checking only in the browser form.', why: 'Scripts and curl skip the form completely, so the server receives whatever they send.', fix: 'Check every rule on the server too. Keep the browser checks as a convenience.' },
    { mistake: 'Passing the whole body on, as in `notesService.create(req.body)`.', why: 'An extra field such as "isAdmin": true slips through and may be saved.', fix: 'Build a new object from the checked fields only, and pass that on.' },
    { mistake: 'Comparing query values as if they were numbers.', why: 'They are text. `"10" > "9"` is false, because text is compared letter by letter.', fix: 'Convert with `Number(...)`, check it with `Number.isInteger`, then compare.' },
  ],
  realWorld: [
    'Many Node servers keep a Zod or Joi schema next to each route, so the rules are easy to find and read.',
    'Sign-up forms check the email format first. Only then does the server look for an existing account, and reply 409 if it finds one.',
    'Size limits are validation too: `express.json()` refuses bodies over 100 KB unless you set a bigger limit.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'small-checks',
      title: 'Warm-Up: Three Small Checks',
      brief: 'Write three short checks. In the next exercise you will join checks like these into one.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `if (typeof title !== "string") return "must be text";`. Next: `if (title.trim() === "") return "must not be empty";`. At the end: `return null;`.',
        'Job 2: `const n = Number(text);`. Then `if (!Number.isInteger(n) || n < 1 || n > 10) return null;`, and below it `return n;`.',
        'Job 3: make a new object with one field: `return { title: body.title.trim() };`.',
      ],
      starterCode: `// 1. Check a title. Give back what is wrong, as a text:
//    - not a string: "must be text"
//    - only spaces, or nothing at all: "must not be empty"
//    - all is well: null
function titleProblem(title) {

}

// 2. text comes from the query string, such as "3".
//    Give back a number if it is a whole number from 1 to 10.
//    Otherwise give back null.
function readQuantity(text) {

}

// 3. Give back a NEW object that holds only the title,
//    without the spaces at its ends. Other fields are left out.
function cleanNote(body) {

}

console.log(titleProblem("   "));
console.log(readQuantity("3"));
console.log(cleanNote({ title: " Milk ", isAdmin: true }));
`,
      tests: [
        beCheck('t1', 'The title 42 "must be text"', 'gave("titleProblem(42)", titleProblem(42), "must be text");'),
        beCheck('t2', 'A title of nothing but spaces "must not be empty"', 'gave("titleProblem with three spaces", titleProblem("   "), "must not be empty");'),
        beCheck('t3', 'For the title "Milk" there is no problem: null', 'gave("titleProblem(\\"Milk\\")", titleProblem("Milk"), null);'),
        beCheck('t4', 'The quantity "3" becomes the number 3', 'const got = readQuantity("3"); must(got !== "3", "It gave back the text \\"3\\". Turn it into a number."); gave("readQuantity(\\"3\\")", got, 3);'),
        beCheck('t5', 'The quantities "0", "11", "2.5" and "abc" give null', 'for (const t of ["0", "11", "2.5", "abc"]) gave("readQuantity(" + show(t) + ")", readQuantity(t), null);'),
        beCheck('t6', 'cleanNote keeps only the title, without extra spaces', 'gave("cleanNote", cleanNote({ title: " Milk ", isAdmin: true }), { title: "Milk" });'),
      ],
      solution: `function titleProblem(title) {
  if (typeof title !== "string") return "must be text";
  if (title.trim() === "") return "must not be empty";
  return null;
}

function readQuantity(text) {
  const n = Number(text);
  if (!Number.isInteger(n) || n < 1 || n > 10) return null;
  return n;
}

function cleanNote(body) {
  return { title: body.title.trim() };
}

console.log(titleProblem("   "));
console.log(readQuantity("3"));
console.log(cleanNote({ title: " Milk ", isAdmin: true }));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'validate-note-lab',
      title: 'Guard the Door',
      brief: 'Write `validateNewNote(body)`. It gives back a clean value for a good body, or every problem at once for a bad one.',
      difficulty: 3,
      xp: 160,
      hints: [
        'Start with `const errors = {};` and add a message under each bad field name. At the end, check `Object.keys(errors).length`.',
        'Check the body first: `typeof body !== "object" || body === null || Array.isArray(body)` means it is not a plain object.',
        'Trim the title before you check its length: `body.title.trim().length`.',
        '`done` is optional: only complain when it is present (`body.done !== undefined`) and not a boolean.',
        'Loop over `Object.keys(body)` and add an error for any key that is not "title" or "done".',
      ],
      starterCode: '// validateNewNote(body): body is the parsed JSON of POST /notes.\n// Give back { ok: true, value } or { ok: false, errors }.\n//\n// 1. If body is not a plain object (null, a list, a number...),\n//    give back { ok: false, errors: { body: "must be a JSON object" } }.\n// 2. title: required text. After trimming the spaces at both ends,\n//    it must be 1 to 100 characters long.\n// 3. done: optional. If it is there, it must be true or false.\n//    When it is missing, use false.\n// 4. Any other field gets the error "is not allowed".\n// 5. Collect every problem in errors, under the field\'s name.\n// 6. With no problems, value is a NEW object: { title, done },\n//    with the trimmed title. Nothing else goes in it.\nfunction validateNewNote(body) {\n  // your code here\n  return { ok: true, value: body };\n}\n\nconsole.log(validateNewNote({ title: "  Buy milk  " }));\nconsole.log(validateNewNote({ title: "", isAdmin: true }));\n',
      tests: [
        beCheck('t1', 'A good body gives ok: true, a trimmed title and done: false', 'gave("The call", validateNewNote({ title: "  Buy milk  " }), { ok: true, value: { title: "Buy milk", done: false } });'),
        beCheck('t2', 'done: true is kept, and the value holds only title and done', 'gave("The call", validateNewNote({ title: "Call Bob", done: true }), { ok: true, value: { title: "Call Bob", done: true } });'),
        refuses('t3', 'A missing title, or one made only of spaces, is an error on title', 'title', ['{}', '{ title: "    " }']),
        refuses('t4', 'A title that is not text is an error on title', 'title', ['{ title: 42 }']),
        beCheck('t5', 'A 100-character title passes, a 101-character title fails', 'const at = (n) => { const r = validateNewNote({ title: "a".repeat(n) }); must(r !== undefined, "It gave back undefined. Is there a return?"); return r.ok; }; same("ok for 100 characters", at(100), true); same("ok for 101 characters", at(101), false);'),
        refuses('t6', 'done must be true or false when it is there', 'done', ['{ title: "Milk", done: "yes" }']),
        beCheck('t7', 'An unknown field such as isAdmin is refused', 'gave("The call", validateNewNote({ title: "Milk", isAdmin: true }), { ok: false, errors: { isAdmin: "is not allowed" } });'),
        beCheck('t8', 'Every problem is reported at once', 'const r = validateNewNote({ title: 5, done: "x", owner: 3 }); must(r !== undefined, "It gave back undefined. Is there a return?"); same("ok", r.ok, false); const names = Object.keys(r.errors || {}); must(names.length === 3, "There are 3 bad fields, but errors has: " + (names.join(", ") || "nothing") + ".");'),
        beCheck('t9', 'null, a list or a number as the body gives an error on body', 'for (const b of [null, [], 7]) gave("The call with the body " + show(b), validateNewNote(b), { ok: false, errors: { body: "must be a JSON object" } });'),
      ],
      solution: 'function validateNewNote(body) {\n  if (typeof body !== "object" || body === null || Array.isArray(body)) {\n    return { ok: false, errors: { body: "must be a JSON object" } };\n  }\n  const errors = {};\n\n  if (typeof body.title !== "string") {\n    errors.title = "is required and must be text";\n  } else {\n    const length = body.title.trim().length;\n    if (length < 1 || length > 100) {\n      errors.title = "must be 1 to 100 characters";\n    }\n  }\n\n  if (body.done !== undefined && typeof body.done !== "boolean") {\n    errors.done = "must be true or false";\n  }\n\n  for (const key of Object.keys(body)) {\n    if (key !== "title" && key !== "done") {\n      errors[key] = "is not allowed";\n    }\n  }\n\n  if (Object.keys(errors).length > 0) {\n    return { ok: false, errors };\n  }\n  const done = body.done === true;\n  return { ok: true, value: { title: body.title.trim(), done } };\n}\n\nconsole.log(validateNewNote({ title: "  Buy milk  " }));\nconsole.log(validateNewNote({ title: "", isAdmin: true }));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'debug',
      id: 'negative-order-bug',
      title: 'The Refund Machine',
      brief: 'The shop is paying people for orders. Read the ticket and the evidence, then fix `handleOrder` so the server checks the order itself.',
      difficulty: 3,
      xp: 150,
      hints: [
        'Look at the quantity in the evidence. Which check stops it in the browser, and which check stops it on the server?',
        '`Number.isInteger(x)` is false for 1.5, for "2" and for undefined. It is true for -3, so also check the range: `x >= 1 && x <= 10`.',
        'An unknown product gives `prices[body.productId]` as undefined. Check `typeof ... !== "number"`.',
        'On any problem, give back `{ status: 400, errors }` and do not work out a total.',
      ],
      ticket: {
        title: 'SHOP-311: Orders with a negative quantity give people money',
        reporter: 'Finance team',
        severity: 'critical',
        body: 'Our refund system paid out for an order with a total of -7.50. The order form only allows 1 to 10 items, so we do not understand how this happened. Please make the server refuse bad orders with a 400 and a list of errors.',
      },
      evidence: [
        { label: 'Server log, order 5521', content: 'POST /orders  body: {"productId":"p1","quantity":-3}\nreply: 201  total: -750 (cents)\nrefund issued: 7.50' },
        { label: 'How the order was sent', content: 'curl -X POST https://shop.example/orders -H "Content-Type: application/json" -d \'{"productId":"p1","quantity":-3}\'' },
        { label: 'The order form in the browser', content: '<input name="quantity" type="number" min="1" max="10" required>' },
      ],
      buggyCode: '// prices: product id -> price in cents, such as { p1: 250, p2: 1200 }\n// body: the parsed JSON body of POST /orders\n// The browser form only allows quantities from 1 to 10.\nfunction handleOrder(body, prices) {\n  const price = prices[body.productId];\n  const total = price * body.quantity;\n  return { status: 201, total };\n}\n',
      tests: [
        beCheck('t1', 'A good order (2 of p1 at 250) gives 201 and a total of 500', 'gave("The call", handleOrder({ productId: "p1", quantity: 2 }, { p1: 250 }), { status: 201, total: 500 });'),
        beCheck('t2', 'A quantity of -3 gives 400, with an error on quantity and no total', 'const r = handleOrder({ productId: "p1", quantity: -3 }, { p1: 250 }); same("The status", r.status, 400); must(r.errors && typeof r.errors.quantity === "string", "There is no message in errors.quantity."); must(r.total === undefined, "There is still a total: " + r.total + ".");'),
        orderStatus('t3', 'Quantities 0 and 11 are refused; 1 and 10 are fine', [['0', 400], ['11', 400], ['1', 201], ['10', 201]]),
        orderStatus('t4', 'A quantity of 1.5, the text "2" or a missing quantity is refused', [['1.5', 400], ['"2"', 400], ['undefined', 400]]),
        beCheck('t5', 'A product the shop does not sell is refused, with an error on productId', 'const r = handleOrder({ productId: "p9", quantity: 1 }, { p1: 250 }); same("The status", r.status, 400); must(r.errors && typeof r.errors.productId === "string", "There is no message in errors.productId.");'),
      ],
      rootCause: 'The server trusted the browser. The form says `min="1"`, but that check only runs in the browser. Someone sent the order with curl, so no form was involved, and the server multiplied the price by -3.\n\nThe fix checks the body on the server: the product must exist, and the quantity must be a whole number from 1 to 10. Anything else gets a 400 with an error per field, and no total is ever worked out.',
      solution: '// prices: product id -> price in cents, such as { p1: 250, p2: 1200 }\n// body: the parsed JSON body of POST /orders\nfunction handleOrder(body, prices) {\n  const errors = {};\n  if (typeof prices[body.productId] !== "number") {\n    errors.productId = "is not a product we sell";\n  }\n  const q = body.quantity;\n  if (!Number.isInteger(q) || q < 1 || q > 10) {\n    errors.quantity = "must be a whole number from 1 to 10";\n  }\n  if (Object.keys(errors).length > 0) {\n    return { status: 400, errors };\n  }\n  const total = prices[body.productId] * q;\n  return { status: 201, total };\n}\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'validation-check',
      title: 'Door Policy',
      brief: 'Decide what a server must check, where, and what it should reply.',
      difficulty: 2,
      xp: 110,
      passThreshold: 0.8,
      hints: ['Anything in a request can be anything. Only the server\'s own checks count.', 'Query strings and route parameters arrive as text.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'The sign-up form already limits names to 50 characters. A teammate says the server does not need to check the length. Are they right?',
          options: [
            { id: 'a', text: 'No. Anyone can send a request without the form, so the server must check the length itself.' },
            { id: 'b', text: 'Yes. The browser stops long names before they are sent.', feedback: 'Only when the request comes from your form. A script or curl skips the form completely.' },
            { id: 'c', text: 'Yes, as long as the form uses JSON.', feedback: 'The format does not matter. The sender controls every byte of the request.' },
          ],
          correct: ['a'],
          explanation: 'Browser checks help honest people. The server receives whatever is sent, so it must check every rule itself.',
        },
        {
          id: 'q2', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? (`raw` is what `req.query.limit` holds for ?limit=42.)',
          code: 'const raw = "42";\nconst n = Number(raw);\nconsole.log(typeof raw, typeof n);',
          accept: ['string number'],
          explanation: 'Query values are always text. `Number(raw)` turns the text into a number, so the second type is "number".',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading',
          prompt: 'This check is meant to stop bad limits. Select ALL the bad values of ?limit= that still get past it.',
          code: 'const limit = Number(req.query.limit);\nif (limit > 100) {\n  return res.status(400).json({ error: "limit is too big" });\n}',
          options: [
            { id: 'a', text: '?limit=abc (Number gives NaN)' },
            { id: 'b', text: '?limit= (empty text, Number gives 0)' },
            { id: 'c', text: '?limit=-5' },
            { id: 'd', text: '?limit=2.5' },
            { id: 'e', text: '?limit=500', feedback: '500 > 100 is true, so this one is stopped.' },
          ],
          correct: ['a', 'b', 'c', 'd'],
          explanation: 'NaN > 100 is false, and so are 0, -5 and 2.5. A safe check uses `Number.isInteger(limit) && limit >= 1 && limit <= 100`.',
        },
        {
          id: 'q4', type: 'choice', style: 'code-reading',
          prompt: 'A profile route saves the whole body. Someone sends the body below. What is the risk?',
          code: '// body: { "name": "Ada", "role": "admin" }\nprofileService.save(req.body);',
          options: [
            { id: 'a', text: 'The extra role field may be saved, so the sender makes themselves an admin.' },
            { id: 'b', text: 'None. The service only uses the fields it knows.', feedback: 'You cannot be sure of that. Pass on a new object with only the checked fields.' },
            { id: 'c', text: 'The request fails, because JSON cannot hold a role.', feedback: 'JSON can hold any field name. That is exactly the danger.' },
          ],
          correct: ['a'],
          explanation: 'Never pass the raw body on. Build a new object such as `{ name }` from the fields you checked.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'A new note arrives as valid JSON, but its title is empty. What should the server reply?',
          options: [
            { id: 'a', text: '400 (or 422), with a message such as { errors: { title: "must not be empty" } }' },
            { id: 'b', text: '500 Internal Server Error', feedback: '5xx says the server is broken. Here the sender must fix their data.' },
            { id: 'c', text: '200 OK with { ok: false }', feedback: 'A 2xx code says it worked. Use a 4xx code so every client can tell.' },
            { id: 'd', text: '404 Not Found', feedback: 'The route exists. The problem is the data that was sent.' },
          ],
          correct: ['a'],
          explanation: 'Bad data from the sender gets a 4xx code. A message per field tells an honest sender exactly what to fix.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept',
          prompt: 'Where should "this email already has an account" be checked?',
          options: [
            { id: 'a', text: 'In the service, after validation, because it needs the stored users. The reply is 409 Conflict.' },
            { id: 'b', text: 'In the validation check, because it is about the email field.', feedback: 'Validation only looks at the request itself. This rule needs stored data.' },
            { id: 'c', text: 'Only in the browser, with a quick request while the person types.', feedback: 'That is a nice extra, but the server must still check. Anyone can skip the browser.' },
          ],
          correct: ['a'],
          explanation: 'First check the format at the edge. Then the service checks rules that need stored data. A clash with existing data is a 409.',
        },
      ],
    },
  ],
  masteryRequires: ['validate-note-lab', 'validation-check'],
};

/* ================================================================== */
/* be.error-handling                                                    */
/* ================================================================== */

const errorHandling: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Write an Express error handler with four inputs, and register it after every route.' },
    { id: 'o2', text: 'Turn any error into a safe reply: a 4xx code and a clear message for expected errors, a 500 and a general message for bugs.' },
    { id: 'o3', text: 'Predict which errors reach the error handler, and which ones crash the process instead.' },
    { id: 'o4', text: 'Explain why a server must never send stack traces or other internal details to the client.' },
  ],
  newTerms: [
    { term: 'error handler', plain: 'A special middleware with four inputs: (err, req, res, next). Express sends every error that reaches it there, to choose the reply.' },
    { term: 'expected error', plain: 'A problem you planned for, such as a note that does not exist. You know the right status code and a safe message.' },
    { term: 'unexpected error', plain: 'A problem you did not plan for: a bug, or a broken connection. Only a 500 and a general message are safe to send.' },
    { term: 'stack trace', plain: 'The list of function calls that were running when an error happened, with file names and line numbers.', concept: 'stack-trace' },
    { term: 'error id', plain: 'A short random code saved with the full error in the server log. The user sees the same code, so they can quote it when asking for help.' },
    { term: 'async function', plain: 'A function marked `async`, which can wait for slow work without blocking. Its errors arrive later, not straight away.', concept: 'async-await' },
    { term: 'process manager', plain: 'A program that starts your server, watches it, and starts a fresh copy if it stops.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'One front desk for every problem',
      intro: 'In a hospital, every patient goes through the same front desk. The desk decides what happens next, and what to say. An error handler does that job for a server.',
      pairs: [
        { icon: '🏥', everyday: 'One front desk that sees every problem', idea: 'One [[error handler]], registered after every route' },
        { icon: '💊', everyday: 'A small problem: "Take this, and come back tomorrow."', idea: 'An [[expected error]]: a 4xx code and a clear message' },
        { icon: '🚑', everyday: 'Something serious: "A doctor will see you now."', idea: 'An [[unexpected error]]: a 500 and a calm, general message' },
        { icon: '📁', everyday: 'The full notes go in the patient file, not shouted across the waiting room', idea: 'Details go to the server log, never to the client' },
        { icon: '🔖', everyday: 'A ticket number you can quote at the desk later', idea: 'An [[error id]], in the reply and in the log' },
      ],
      limits: 'A front desk sees every patient who walks in. The error handler only sees errors that reach it: ones thrown inside a route, or passed to `next(err)`. An error inside a timer callback never arrives.',
    },
    {
      kind: 'text',
      heading: 'Why one place',
      body: 'Without a plan, each route makes up its own error replies. One sends a 200 with "error" in the body. Another forgets the status code. A third sends the whole error, internal details and all.\n\nExpress lets you put all of this in one function at the end of the line: an [[error handler]]. Every route reports its problem, and the handler decides the reply. So every error looks the same to clients, and nothing private slips out.',
    },
    {
      kind: 'code',
      heading: 'An error with a status code',
      language: 'js',
      code: 'function httpError(status, message) {\n  const err = new Error(message);  // a normal error object\n  err.status = status;             // plus the status code to send\n  return err;\n}\n\napp.get("/notes/:id", (req, res) => {\n  const note = notes.findById(req.params.id);\n  if (!note) throw httpError(404, "Note not found");  // expected: say so\n  res.json(note);\n});',
      caption: 'An error is an object, so you can add your own properties to it. The status says which reply this problem deserves. Express\'s own errors use the same property name.',
    },
    {
      kind: 'code',
      heading: 'The error handler, registered last',
      language: 'js',
      code: '// After every route. Express knows it is an error handler by its 4 inputs.\napp.use((err, req, res, next) => {\n  if (res.headersSent) return next(err);  // already answering: let Express end it\n  if (err.status >= 400 && err.status < 500) {\n    return res.status(err.status).json({ error: err.message });  // expected\n  }\n  const id = crypto.randomUUID();             // unexpected: a bug\n  console.error(id, err.stack);               // full details, on the server only\n  res.status(500).json({ error: "Something went wrong", id });\n});',
      caption: '`crypto.randomUUID()` makes a long random code, which is our error id. You must write all four inputs, even if you never use `next`. With only three, Express treats the function as ordinary middleware, and skips it for errors. The first line covers a rare case: the reply had already started when the error happened.',
    },
    {
      kind: 'steps',
      heading: 'How an error reaches the handler',
      steps: [
        { title: 'A throw inside a route', detail: 'Express runs each route inside its own try. When your code throws, Express catches the error and passes it to the error handler.' },
        { title: 'next(err)', detail: 'You can also pass an error by hand. Express then skips every normal middleware and route, and jumps to the next error handler.' },
        { title: 'An async function', detail: 'Express 5 also catches errors from an [[async function|async function]] route. Express 4 did not: there you had to catch them and call next(err) yourself.' },
        { title: 'Code that runs later', detail: 'A throw inside a timer callback happens after the route has finished, so Express cannot catch it. It crashes the process. Call next(err) there instead.' },
      ],
    },
    {
      kind: 'code',
      heading: 'In a callback that runs later: next(err)',
      language: 'js',
      code: `app.get("/report", (req, res, next) => {
  setTimeout(() => {
    const report = findReport();
    if (!report) {
      next(httpError(404, "No report yet"));  // not throw: hand it over
      return;                                 // and stop here
    }
    res.json(report);
  }, 100);
});`,
      caption: 'A route may ask for `next` as its third input, like any middleware. With `next(err)`, the problem reaches the error handler, even from a callback.',
    },
    {
      kind: 'trace',
      heading: 'Two errors, two very different replies',
      intro: 'A small model in plain JavaScript. `runRoute` plays the part of Express: it calls a route, and sends any error to `errorHandler`.',
      code: 'function httpError(status, message) {\n  const err = new Error(message);\n  err.status = status;\n  return err;\n}\nfunction errorHandler(err) {\n  if (err.status >= 400 && err.status < 500) {\n    return { status: err.status, body: { error: err.message } };\n  }\n  console.log("server log:", err.message);\n  return { status: 500, body: { error: "Something went wrong" } };\n}\nfunction runRoute(route) {\n  try {\n    return route();\n  } catch (err) {\n    return errorHandler(err);\n  }\n}\nfunction getNote() {\n  throw httpError(404, "Note not found");\n}\nfunction getBroken() {\n  const note = null;\n  return note.title;\n}\nconsole.log(runRoute(getNote));\nconsole.log(runRoute(getBroken));',
      steps: [
        { line: 27, say: 'A request arrives for a note. `runRoute` will call the route for it.' },
        { line: 15, say: 'Inside the try, the route runs.' },
        { line: 21, say: 'There is no such note. The route asks `httpError` for an error with status 404.' },
        { line: 3, say: '`httpError` makes a normal error and adds `status: 404` to it. Back on line 21, the route throws it.', vars: { status: '404', message: '"Note not found"' } },
        { line: 16, say: 'The throw jumps straight to the catch. The error is handed over as `err`.', vars: { err: 'Error: Note not found (status 404)' } },
        { line: 7, say: '404 is between 400 and 499: an expected error.', vars: { err: 'Error: Note not found (status 404)' } },
        { line: 8, say: 'Reply with its own status and its own message. Both are safe to show.', vars: { err: 'Error: Note not found (status 404)' } },
        { line: 27, say: 'The client gets a clear 404.', out: '{ status: 404, body: { error: "Note not found" } }' },
        { line: 28, say: 'Now a route with a bug.' },
        { line: 25, say: '`note` is null, so reading `.title` throws a TypeError. Nobody planned this.', vars: { note: 'null' } },
        { line: 17, say: 'The catch hands the TypeError to the error handler.', vars: { err: 'TypeError (no status)' } },
        { line: 7, say: 'This error has no status, so the comparison is false. It is unexpected.', vars: { err: 'TypeError (no status)' } },
        { line: 10, say: 'The real message goes to the server log, for you.', vars: { err: 'TypeError (no status)' }, out: 'server log: Cannot read properties of null (reading \'title\')' },
        { line: 11, say: 'The client only gets a calm, general message.', vars: { err: 'TypeError (no status)' } },
        { line: 28, say: 'Nothing about the code inside the server leaks out.', out: '{ status: 500, body: { error: "Something went wrong" } }' },
      ],
    },
    {
      kind: 'text',
      heading: 'Expected or unexpected?',
      body: 'An [[expected error]] is part of normal life. The note does not exist (404). The input is bad (400). The title is already used (409). Send that status, with a message that helps the client fix it.\n\nAn [[unexpected error]] is a bug, or something broken, such as a lost connection. The client cannot fix it, and its message may hold private details. Send 500 and a general message.\n\nAlso give each unexpected error an [[error id]]. Write it to the server log with the full [[stack trace]]. Send the same id to the client. When someone reports "error 7f3a9c", you can find exactly what happened.',
    },
    {
      kind: 'text',
      heading: 'When the whole process breaks',
      body: 'Some errors escape every handler, such as a throw inside a timer callback. Node then prints the error and stops the whole process. That is the safe choice: after a surprise like this, the program may be in a broken state.\n\nSo do not try to keep going. Write down what happened, then let the process stop. A [[process manager]] starts a fresh copy within seconds.',
    },
    {
      kind: 'code',
      heading: 'A last word before stopping',
      language: 'js',
      code: 'process.on("uncaughtException", (err) => {\n  console.error("Crashing:", err.stack);  // write down what happened\n  process.exit(1);                        // stop; a fresh copy will start\n});',
      caption: 'This runs when an error escapes everything else. Keep it short: record the error, then exit. Never use it to carry on as if nothing happened.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Never show the inside of your server',
      body: 'A stack trace shows file paths, function names and the libraries you use. Error messages can contain queries, addresses or keys. All of this helps an attacker. Send unexpected errors as a 500 with a general message and an error id. Keep the details in your server log.',
    },
    {
      kind: 'summary',
      points: [
        'Put error replies in one error handler with four inputs, registered after every route.',
        'A throw inside a route, or `next(err)`, sends the error there. A throw inside a timer callback does not: it crashes the process.',
        'Expected errors get their own 4xx status and a clear, safe message.',
        'Unexpected errors get a 500, a general message and an error id. The full details go to the server log only.',
        'If the process crashes, record the error and exit. A process manager starts a fresh copy.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Writing the error handler with three inputs: `(err, req, res)`.', why: 'Express spots error handlers by their four inputs. With three, it treats the function as normal middleware, and skips it for errors.', fix: 'Always write `(err, req, res, next)`, even if you never call `next`.' },
    { mistake: 'Registering the error handler before the routes.', why: 'Errors only travel forward, to error handlers that come after them. One placed first never sees them.', fix: 'Register the error handler last, after every route and router.' },
    { mistake: 'Sending `err.message` for every error.', why: 'The message of a bug can hold file paths, queries or keys.', fix: 'Send the message only for expected errors. Give everything else a general message and an error id.' },
  ],
  realWorld: [
    'Many sites show "Something went wrong. Reference: 7f3a9c". That code is an error id the support team can search for.',
    '`express.json()` passes a 400 error to your handler when the JSON in a body is broken. So your handler deals with those too.',
    'Process managers such as systemd and PM2 restart a crashed Node server within seconds.',
  ],
  activities: [
    {
      kind: 'match',
      id: 'error-status-match',
      title: 'Which Reply?',
      brief: 'Drop each problem onto the status code the error handler should send.',
      difficulty: 2,
      xp: 90,
      hints: [
        'Ask first: could the client fix this? If not, it is a 500.',
        '404 is about something that is not there. 409 is about a clash with something that is.',
      ],
      targets: [
        { id: 's400', label: '400 Bad Request', detail: 'The input is wrong' },
        { id: 's404', label: '404 Not Found', detail: 'No such thing' },
        { id: 's409', label: '409 Conflict', detail: 'Clashes with what exists' },
        { id: 's500', label: '500 Internal Server Error', detail: 'A bug, or something broken' },
      ],
      cards: [
        { id: 'c1', label: 'The body is missing its title', targetId: 's400', wrongFeedback: 'The client sent bad input, and can fix it.' },
        { id: 'c2', label: 'The JSON in the body is cut off halfway', targetId: 's400', wrongFeedback: 'The input is broken. express.json() reports this as a 400.' },
        { id: 'c3', label: 'There is no note with id 999', targetId: 's404', wrongFeedback: 'The thing asked for does not exist.' },
        { id: 'c4', label: 'A note with this title already exists, and titles must be unique', targetId: 's409', wrongFeedback: 'The input is fine, but it clashes with something already stored.' },
        { id: 'c5', label: 'TypeError: Cannot read properties of undefined', targetId: 's500', wrongFeedback: 'This is a bug in the server. The client cannot fix it.' },
        { id: 'c6', label: 'The server cannot reach the place where it keeps its notes', targetId: 's500', wrongFeedback: 'Something on the server side is broken. It is not the client\'s fault.' },
      ],
    },
    {
      kind: 'code',
      id: 'first-errors',
      title: 'Warm-Up: Make, Spot and Throw',
      brief: 'Three short jobs with error objects. They are the parts of every error handler.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `const err = new Error("Note not found");`, then `err.status = 404;`, then `return err;`.',
        'Job 2: `return err.status >= 400 && err.status < 500;`. With no status, both comparisons are false.',
        'Job 3: find the note with `notes.find((n) => n.id === id)`. Then `if (!note) throw noteMissing();`, and below it `return note;`.',
      ],
      starterCode: `// 1. Make a normal error with the message "Note not found".
//    Set its status to 404, and give the error back (do not throw it).
function noteMissing() {

}

// 2. Is this an expected error? Give back true when err.status is
//    400 or more, and below 500. Otherwise give back false.
function isExpected(err) {

}

// 3. Give back the note with this id.
//    If there is none, throw the error that noteMissing() makes.
function getNote(notes, id) {

}

// Try it:
console.log(isExpected(new TypeError("a bug")));
console.log(getNote([{ id: 1, title: "Milk" }], 1));
`,
      tests: [
        beCheck('t1', 'noteMissing gives back an error with the message and the status 404', 'const e = noteMissing(); must(e !== undefined, "It gave back undefined. Is there a return?"); must(e instanceof Error, "It gave back " + show(e) + ", not an error made with new Error(...)."); same("The message", e.message, "Note not found"); same("The status", e.status, 404);'),
        beCheck('t2', 'An error with status 400 or 404 is expected', 'for (const status of [400, 404]) { const e = new Error("x"); e.status = status; gave("isExpected for status " + status, isExpected(e), true); }'),
        beCheck('t3', 'An error with status 500, or with no status, is not expected', 'const e = new Error("x"); gave("isExpected with no status", isExpected(e), false); e.status = 500; gave("isExpected for status 500", isExpected(e), false);'),
        beCheck('t4', 'getNote gives back a note that exists', 'gave("getNote", getNote([{ id: 1, title: "Milk" }, { id: 2, title: "Eggs" }], 2), { id: 2, title: "Eggs" });'),
        beCheck('t5', 'getNote throws the 404 error for a note that does not exist', 'let caught; try { getNote([{ id: 1, title: "Milk" }], 9); } catch (e) { caught = e; } must(caught !== undefined, "Nothing was thrown."); must(caught instanceof Error, "It threw " + show(caught) + ", not an error."); same("The status of the error", caught.status, 404);'),
      ],
      solution: `function noteMissing() {
  const err = new Error("Note not found");
  err.status = 404;
  return err;
}

function isExpected(err) {
  return err.status >= 400 && err.status < 500;
}

function getNote(notes, id) {
  const note = notes.find((n) => n.id === id);
  if (!note) throw noteMissing();
  return note;
}

console.log(isExpected(new TypeError("a bug")));
console.log(getNote([{ id: 1, title: "Milk" }], 1));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'error-response-lab',
      title: 'The Front Desk',
      brief: 'Write `httpError` to make errors with a status, and `errorToResponse` to turn any error into a safe reply.',
      difficulty: 3,
      xp: 150,
      hints: [
        'In httpError: `const err = new Error(message);`, then `err.status = status;`, then return it.',
        'An expected error has `err.status >= 400 && err.status < 500`. A missing status makes that false, which is what you want.',
        'For everything else, build the body yourself: `{ error: "Something went wrong", id }`. Do not copy anything from err.',
      ],
      starterCode: '// 1. httpError(status, message): make a normal error with new Error(message),\n//    add a status property to it, and give it back.\nfunction httpError(status, message) {\n  return new Error(message);\n}\n\n// 2. errorToResponse(err, id): choose the reply for any error.\n//    - err.status from 400 to 499 (an expected error):\n//        { status: err.status, body: { error: err.message } }\n//    - anything else (no status, or a status of 500 and up: a bug):\n//        { status: 500, body: { error: "Something went wrong", id } }\n//    - Never put err.stack, or the message of a bug, in the body.\nfunction errorToResponse(err, id) {\n  return { status: 500, body: { error: err.message, stack: err.stack } };\n}\n\nconsole.log(errorToResponse(httpError(404, "Note not found"), "e1"));\nconsole.log(errorToResponse(new TypeError("x is undefined"), "e2"));\n',
      tests: [
        beCheck('t1', 'httpError makes a real error with the message and the status', 'const e = httpError(404, "Note not found"); must(e instanceof Error, "It gave back " + show(e) + ", not an error."); same("The message", e.message, "Note not found"); same("The status", e.status, 404);'),
        beCheck('t2', 'A 404 error gives exactly status 404 and its own message', 'const r = errorToResponse(httpError(404, "Note not found"), "e1"); must(!(r && r.body && "stack" in r.body), "The body shows the stack trace."); gave("The call", r, { status: 404, body: { error: "Note not found" } });'),
        beCheck('t3', '400 and 409 errors keep their status and message too', 'const r = errorToResponse(httpError(400, "Title is missing"), "e1"); must(!(r && r.body && "stack" in r.body), "The body shows the stack trace."); gave("The call with a 400 error", r, { status: 400, body: { error: "Title is missing" } }); gave("The call with a 409 error", errorToResponse(httpError(409, "Title already used"), "e1"), { status: 409, body: { error: "Title already used" } });'),
        beCheck('t4', 'A TypeError gives exactly a 500, the general message and the error id', 'const r = errorToResponse(new TypeError("x is undefined"), "e2"); must(r !== undefined, "It gave back undefined. Is there a return?"); same("The status", r.status, 500); must(!("stack" in r.body), "The body shows the stack trace."); same("The body", r.body, { error: "Something went wrong", id: "e2" });'),
        beCheck('t5', 'An error with status 500 does not leak its message', 'const r = errorToResponse(httpError(500, "Cannot reach 10.0.0.5 with key k-123"), "e3"); same("The status", r.status, 500); must(!JSON.stringify(r).includes("10.0.0.5"), "The reply shows the private address 10.0.0.5."); same("The message", r.body.error, "Something went wrong");'),
        beCheck('t6', 'The stack trace is never in the body', 'for (const e of [httpError(404, "Nope"), new Error("boom"), httpError(503, "Down")]) { must(!("stack" in errorToResponse(e, "e4").body), "For the error \\"" + e.message + "\\", the body shows the stack trace."); }'),
        beCheck('t7', 'A strange status such as 200 is treated as a bug: 500', 'same("The status", errorToResponse(httpError(200, "Odd"), "e5").status, 500);'),
      ],
      solution: 'function httpError(status, message) {\n  const err = new Error(message);\n  err.status = status;\n  return err;\n}\n\nfunction errorToResponse(err, id) {\n  if (err.status >= 400 && err.status < 500) {\n    return { status: err.status, body: { error: err.message } };\n  }\n  return { status: 500, body: { error: "Something went wrong", id } };\n}\n\nconsole.log(errorToResponse(httpError(404, "Note not found"), "e1"));\nconsole.log(errorToResponse(new TypeError("x is undefined"), "e2"));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'error-handling-check',
      title: 'Error Desk Duty',
      brief: 'Predict where each error goes, and what the client should see.',
      difficulty: 3,
      xp: 120,
      passThreshold: 0.8,
      hints: ['Express recognises an error handler by its four inputs.', 'Ask: could the client fix this problem? And would the message help an attacker?'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'This is registered after every route. A route throws an error. What happens?',
          code: 'app.use((err, req, res) => {\n  res.status(500).json({ error: "Something went wrong" });\n});',
          options: [
            { id: 'a', text: 'Express never calls it for the error, because it has only three inputs. Express\'s built-in handler answers instead.' },
            { id: 'b', text: 'It answers with a 500, as written.', feedback: 'Express decides by the number of inputs. With three, this is ordinary middleware, which is skipped while an error is passed on.' },
            { id: 'c', text: 'The request hangs forever.', feedback: 'It does not hang. Express\'s built-in handler still answers, just not with your reply.' },
          ],
          correct: ['a'],
          explanation: 'An error handler must have four inputs: `(err, req, res, next)`. Express counts them to tell error handlers from ordinary middleware.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'A route crashes with "TypeError: Cannot read properties of undefined (reading \'id\') at /srv/app/notes.js:41". What should the client get?',
          options: [
            { id: 'a', text: '500 with { error: "Something went wrong", id: "7f3a9c" }, and the full error in the server log' },
            { id: 'b', text: '500 with the whole message and stack trace, to help the client report it', feedback: 'That shows file paths and code details to anyone. The error id is enough to find it in the log.' },
            { id: 'c', text: '400, because something about the request must have been wrong', feedback: 'This is a bug in the server. A 4xx code tells the client to fix their request, and they cannot.' },
            { id: 'd', text: '200 with an empty body, so the page keeps working', feedback: 'That hides a failure. The client thinks everything went well.' },
          ],
          correct: ['a'],
          explanation: 'Bugs get a 500 and a general message. The error id links what the user sees to the full details, which stay on the server.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading',
          prompt: 'The GET /notes route throws an error. Why does this error handler never see it?',
          code: 'app.use(express.json());\napp.use(errorHandler);\napp.get("/notes", listNotes);',
          options: [
            { id: 'a', text: 'It is registered before the route. Errors only travel forward, to handlers that come after.' },
            { id: 'b', text: 'express.json() swallows every error.', feedback: 'express.json() only deals with reading the body. The problem is the order.' },
            { id: 'c', text: 'Error handlers only work inside a router.', feedback: 'app.use works fine. It just has to come after the routes.' },
          ],
          correct: ['a'],
          explanation: 'Express walks the list in the order you registered things. Register the error handler last.',
        },
        {
          id: 'q4', type: 'choice', style: 'code-reading',
          prompt: 'What happens when this route runs?',
          code: 'app.get("/report", (req, res) => {\n  setTimeout(() => {\n    throw new Error("Report failed");\n  }, 100);\n});',
          options: [
            { id: 'a', text: 'The error escapes Express, because the route has already finished. The whole process crashes.' },
            { id: 'b', text: 'Express catches it and sends it to the error handler.', feedback: 'Express only catches throws while the route itself is running. The timer callback runs later.' },
            { id: 'c', text: 'Nothing: errors inside timers are ignored.', feedback: 'They are not ignored. An error that nobody catches stops the Node process.' },
          ],
          correct: ['a'],
          explanation: 'Inside a timer callback, call `next(err)` instead of throwing. Then the error reaches the error handler.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept',
          prompt: 'Select ALL the things that are safe to put in an error reply to the client.',
          options: [
            { id: 'a', text: '"Note not found", for a missing note' },
            { id: 'b', text: '"title must not be empty", for bad input' },
            { id: 'c', text: 'An error id such as "7f3a9c"' },
            { id: 'd', text: 'The stack trace of a bug', feedback: 'It shows file paths and code details. Keep it in the server log.' },
            { id: 'e', text: 'The message of a failed connection, with its address and key', feedback: 'Addresses and keys are exactly what attackers look for.' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: 'Messages of expected errors help the client. An error id is safe, because it means nothing without your log. Details of bugs stay private.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'An error escaped every handler, and the "uncaughtException" code runs. What should it do?',
          options: [
            { id: 'a', text: 'Write the error down, then exit, so a process manager starts a fresh copy.' },
            { id: 'b', text: 'Write the error down and carry on serving requests.', feedback: 'After a surprise like this, the program may be in a broken state. A fresh start is safer.' },
            { id: 'c', text: 'Send the error to every connected client.', feedback: 'That leaks details, and does not fix anything.' },
          ],
          correct: ['a'],
          explanation: 'Record, exit, restart. Carrying on with a half-broken program can cause stranger bugs later.',
        },
      ],
    },
  ],
  masteryRequires: ['error-response-lab', 'error-handling-check'],
};

/* ================================================================== */
/* be.authn                                                             */
/* ================================================================== */

const authn: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Follow a sign-in from the password check to the session cookie, in the right order.' },
    { id: 'o2', text: 'Write a middleware that finds the session for a request, sets req.user, and replies 401 when there is none.' },
    { id: 'o3', text: 'Explain why passwords are stored as hashes, and why the same error message is used for every failed sign-in.' },
    { id: 'o4', text: 'Sign a user out properly, by deleting the session on the server.' },
  ],
  newTerms: [
    { term: 'authentication', plain: 'Proving who the caller is. A sign-in with an email and a password is the most common way.', concept: 'authn-authz' },
    { term: 'credentials', plain: 'What a person shows to prove who they are. Usually an email and a password.' },
    { term: 'hash', plain: 'A one-way scramble made from a password. You can check a password against it, but you cannot turn it back into the password.', concept: 'hashing' },
    { term: 'Map', plain: 'A lookup table. `map.set(key, value)` stores a value, `map.get(key)` finds it, and `map.delete(key)` removes it.', concept: 'map-set' },
    { term: 'Date.now()', plain: 'Gives the current time as one big number: the milliseconds since 1 January 1970.', concept: 'dates' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Authentication is a visitor badge',
      intro: 'In a big office, you show your ID at reception once. You get a badge, and a guard at each door checks the badge. A server signs people in the same way.',
      pairs: [
        { icon: '🛂', everyday: 'Showing your ID at reception, once', idea: 'Signing in with your [[credentials]]' },
        { icon: '📒', everyday: 'Reception writes you in the visitor book', idea: 'The server creates a session' },
        { icon: '📛', everyday: 'You get a visitor badge', idea: 'The browser gets a session id in a cookie' },
        { icon: '💂', everyday: 'A guard at each door checks the badge', idea: 'A middleware looks up the session on every request, and sets `req.user`' },
        { icon: '🗑️', everyday: 'You hand the badge back, and it is cancelled', idea: 'Signing out deletes the session on the server' },
      ],
      limits: 'A guard can see your face. A server only sees the badge. Anyone who steals a session id is you, as far as the server can tell, until the session ends.',
    },
    {
      kind: 'text',
      heading: 'Who is asking?',
      body: 'Before a server shows your notes, it must answer one question: **who is asking?** Proving that is called [[authentication]].\n\nYou already know the tools from the sessions lesson. The person signs in once. The server creates a session, and the browser keeps its id in a cookie. Now you will write the server code for each step.\n\nThe next question, "may this person do this?", is the next lesson.',
    },
    {
      kind: 'text',
      heading: 'Never store the password itself',
      body: 'When someone signs up, do not store their password. Store a [[hash]] of it, made by a slow password library such as Argon2id or bcrypt.\n\nAt sign-in, the library checks the typed password against the stored hash. It says yes or no. If attackers ever copy your user records, they get hashes, not passwords. The security module covers how these libraries work.',
    },
    {
      kind: 'trace',
      heading: 'A session list in a Map',
      intro: 'In the sessions lesson, the list was an array. Servers often use a [[Map]] instead: it finds a session by its id, without a loop.',
      code: `const sessions = new Map();
sessions.set("7f3a", { userId: 7, expiresAt: 5000 });
const found = sessions.get("7f3a");
console.log(found.userId);
console.log(found.expiresAt <= 6000);
console.log(sessions.get("made-up"));
sessions.delete("7f3a");
console.log(sessions.get("7f3a"));`,
      steps: [
        { line: 1, say: 'An empty Map. It will hold pairs: a session id, and what belongs to it.', vars: { sessions: 'empty' } },
        { line: 2, say: '`set` stores a session under the id "7f3a". It belongs to user 7, and it ends at time 5000.', vars: { sessions: '"7f3a" → user 7, ends at 5000' } },
        { line: 3, say: '`get` looks up an id and gives back what is stored there.', vars: { sessions: '"7f3a" → user 7, ends at 5000', found: '{ userId: 7, expiresAt: 5000 }' } },
        { line: 4, say: 'So the server knows who is asking.', vars: { sessions: '"7f3a" → user 7, ends at 5000', found: '{ userId: 7, expiresAt: 5000 }' }, out: '7' },
        { line: 5, say: 'Say it is time 6000 now. The end, 5000, lies in the past, so this session has ended.', vars: { sessions: '"7f3a" → user 7, ends at 5000', found: '{ userId: 7, expiresAt: 5000 }' }, out: 'true' },
        { line: 6, say: 'An id that nobody stored gives undefined. A made-up cookie gets you nowhere.', vars: { sessions: '"7f3a" → user 7, ends at 5000' }, out: 'undefined' },
        { line: 7, say: '`delete` takes the session out. This is what signing out does.', vars: { sessions: 'empty' } },
        { line: 8, say: 'The old id now finds nothing.', vars: { sessions: 'empty' }, out: 'undefined' },
      ],
    },
    {
      kind: 'code',
      heading: 'The sign-in route',
      language: 'js',
      code: 'import crypto from "node:crypto";\n\nconst WEEK = 7 * 24 * 60 * 60 * 1000;  // one week, in milliseconds\n\napp.post("/sign-in", (req, res) => {\n  const user = users.findByEmail(req.body.email);\n  if (!user || !checkPassword(req.body.password, user.passwordHash)) {\n    return res.status(401).json({ error: "Email or password is wrong" });\n  }\n  const sid = crypto.randomBytes(32).toString("hex");  // long and random\n  sessions.set(sid, { userId: user.id, expiresAt: Date.now() + WEEK });\n  res.cookie("sid", sid, { httpOnly: true, secure: true, sameSite: "lax", maxAge: WEEK });\n  res.json({ name: user.name });\n});',
      caption: 'Real servers often keep the session list in a shared store instead of a Map. `secure: true` means the cookie only travels over encrypted connections.',
    },
    {
      kind: 'steps',
      heading: 'The sign-in route, piece by piece',
      steps: [
        { title: 'users.findByEmail(...)', detail: 'Looks for the person in the stored users. It gives back nothing when there is no such email.' },
        { title: 'checkPassword(...)', detail: 'Stands for the check of your password library, such as argon2.verify. It compares the typed password with the stored hash.' },
        { title: 'crypto.randomBytes(32).toString("hex")', detail: 'Makes 32 random bytes and writes them as 64 letters and digits. Nobody can guess such an id.' },
        { title: 'Date.now() + WEEK', detail: '[[Date.now()]] is the time now, in milliseconds. One week later, the session ends.' },
        { title: 'res.cookie("sid", sid, { ... })', detail: 'Adds a Set-Cookie header to the reply, with the settings you know from the cookies lesson.' },
      ],
    },
    {
      kind: 'text',
      heading: 'One message for every failed sign-in',
      body: 'Look at the 401 above. It says "Email or password is wrong", whichever one was wrong.\n\nIf the replies were different, such as "No account with that email", anyone could test emails one by one. They would learn who has an account on your site. One message gives nothing away.',
    },
    {
      kind: 'code',
      heading: 'A guard on every door: requireUser',
      language: 'js',
      code: 'function requireUser(req, res, next) {\n  const session = sessions.get(req.cookies.sid);  // look up the id\n  if (!session || session.expiresAt <= Date.now()) {\n    return res.status(401).json({ error: "Please sign in" });  // unknown or ended\n  }\n  req.user = { id: session.userId };  // later code knows who is asking\n  next();\n}\n\napp.get("/notes", requireUser, listNotes);  // only for signed-in people',
      caption: '`req.cookies` is filled in by the cookie-parser middleware. Put `requireUser` in front of every route that needs a signed-in person. The `return` matters: it stops the function after the 401.',
    },
    {
      kind: 'sequence',
      heading: 'Signing in, then two later requests',
      intro: 'Follow one sign-in, a request with the cookie, and a request without it.',
      lanes: [
        { id: 'browser', label: 'Browser', icon: '🖥️', sub: 'keeps the cookie' },
        { id: 'server', label: 'Server', icon: '🗄️', sub: 'routes and requireUser' },
        { id: 'store', label: 'Session list', icon: '📒', sub: 'id -> user and end time' },
      ],
      steps: [
        { from: 'browser', to: 'server', label: 'POST /sign-in (email + password)', note: 'The only request that carries the password.' },
        { from: 'server', label: 'Checks the password against the hash', note: 'The password library says yes. A no would get "Email or password is wrong".' },
        { from: 'server', to: 'store', label: 'set(7f3a…, user 7, ends in a week)', note: 'A fresh, long, random id is created for this sign-in.' },
        { from: 'server', to: 'browser', label: 'Set-Cookie: sid=7f3a…; HttpOnly', note: 'The id goes to the browser. Page scripts cannot read an HttpOnly cookie.', tone: 'good' },
        { from: 'browser', to: 'server', label: 'GET /notes (Cookie: sid=7f3a…)', note: 'The browser sends the cookie by itself. requireUser runs before the route.' },
        { from: 'server', to: 'store', label: 'get(7f3a…)', note: 'requireUser looks up the id.' },
        { from: 'store', to: 'server', label: 'user 7, has not ended', note: 'A live session was found.' },
        { from: 'server', label: 'req.user = { id: 7 }, next()', note: 'requireUser passes the request on. The route now knows who is asking.' },
        { from: 'server', to: 'browser', label: '200 OK: your notes', note: 'The route answers with user 7\'s notes.', tone: 'good' },
        { from: 'browser', to: 'server', label: 'GET /notes (no cookie)', note: 'Another browser, which never signed in, asks for the same page.' },
        { from: 'server', to: 'browser', label: '401 Please sign in', note: 'No session, no entry. The route never runs.', tone: 'bad' },
      ],
    },
    {
      kind: 'code',
      heading: 'Signing out',
      language: 'js',
      code: 'app.post("/sign-out", requireUser, (req, res) => {\n  sessions.delete(req.cookies.sid);  // the server forgets the session\n  res.clearCookie("sid");            // the browser forgets the id\n  res.status(204).end();\n});',
      caption: '204 means "done, and there is nothing to send back". `end()` finishes the reply without a body. Deleting the session on the server is the part that matters. A copy of the old cookie now finds nothing, and gets a 401.',
    },
    {
      kind: 'steps',
      heading: 'Other ways to prove who you are',
      steps: [
        { title: 'Signed tokens', detail: 'Instead of a session id, the server hands out a signed pass that holds the user\'s id. You meet these in a later lesson.' },
        { title: '"Sign in with Google"', detail: 'Another company checks the password and vouches for the person. Your server never sees the password. The rules for this are called OpenID Connect.' },
        { title: 'Keys for programs', detail: 'A program sends a long secret key with every request. Treat it like a password: store only a hash of it.' },
        { title: 'A second step', detail: 'After the password, the person also types a code from their phone. A stolen password alone is then not enough.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Never store passwords as plain text',
      body: 'Records leak: through a bug, a lost backup or a careless copy. Many people use the same password on several sites. Stored as plain text, one leak opens all their accounts. Store only a hash, made by a slow password library.',
    },
    {
      kind: 'summary',
      points: [
        'Authentication answers "who is asking?". The person signs in once, and a session remembers them.',
        'Store a hash of each password, made by a slow password library, never the password itself.',
        'Use one message, such as "Email or password is wrong", for every failed sign-in.',
        'A middleware such as requireUser looks up the session on each request. It sets req.user, or replies 401 and stops.',
        'Signing out deletes the session on the server, and clears the cookie.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Replying "No account with that email" and "Wrong password" separately.', why: 'Anyone can try emails one by one and learn who has an account.', fix: 'Use one message for every failed sign-in: "Email or password is wrong".' },
    { mistake: 'Leaving out `return` before `res.status(401)` in requireUser.', why: 'The function keeps going and calls next(), so the route runs for someone who is not signed in.', fix: 'Write `return res.status(401).json(...)`, so nothing runs after the reply.' },
    { mistake: 'Signing out by only clearing the cookie.', why: 'The session still exists on the server, so a copied cookie keeps working.', fix: 'Delete the session on the server too.' },
  ],
  realWorld: [
    'Password managers and "Sign in with Google" buttons both end the same way: the server creates a session for you.',
    'Many banks ask for a code from your phone after the password, so a leaked password alone cannot get in.',
    'Big sites keep their session list in a fast shared store, so every server can look up the same sessions.',
  ],
  activities: [
    {
      kind: 'order',
      id: 'sign-in-order',
      title: 'From Password to Page',
      brief: 'Drag the steps of a sign-in and the next request into the order they happen.',
      difficulty: 2,
      xp: 90,
      hints: [
        'The password is checked before anything is created.',
        'The browser can only send a cookie it has already been given.',
        'requireUser runs before the route that answers.',
      ],
      items: [
        { id: 'send', label: 'The browser sends the email and password to POST /sign-in' },
        { id: 'find', label: 'The server finds the user by their email' },
        { id: 'check', label: 'The password library checks the password against the stored hash' },
        { id: 'create', label: 'The server stores a new session under a long random id' },
        { id: 'cookie', label: 'The reply sets the id in an HttpOnly cookie' },
        { id: 'next', label: 'The browser sends the cookie with its next request' },
        { id: 'lookup', label: 'requireUser finds the session and sets req.user' },
        { id: 'route', label: 'The route answers, knowing who is asking' },
      ],
      orderingRules: [
        { before: 'send', after: 'find', reason: 'The server needs the email before it can look for the user.' },
        { before: 'find', after: 'check', reason: 'The stored hash belongs to the user, so the user must be found first.' },
        { before: 'check', after: 'create', reason: 'A session is only created after the password turns out to be right.' },
        { before: 'create', after: 'cookie', reason: 'The id must exist before it can go in a cookie.' },
        { before: 'cookie', after: 'next', reason: 'The browser can only send a cookie it was given.' },
        { before: 'next', after: 'lookup', reason: 'requireUser looks up the id that arrives with the request.' },
        { before: 'lookup', after: 'route', reason: 'requireUser runs first, and calls next() to reach the route.' },
      ],
    },
    {
      kind: 'code',
      id: 'session-book',
      title: 'Warm-Up: The Session Book',
      brief: 'Open a session, look it up and delete it again. Each job takes one to three short lines, with the Map from the lesson.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `sessions.set(id, { userId: userId });`.',
        'Job 2: `const session = sessions.get(id);`. Then `if (!session) return null;`, and below it `return session.userId;`.',
        'Job 3: `sessions.delete(id);`.',
      ],
      starterCode: `// The server's session list: session id -> { userId }
const sessions = new Map();

// 1. Somebody signed in. Store { userId: userId } under this id.
function openSession(id, userId) {

}

// 2. Who is asking? Look up the id, and give back the userId of the session.
//    If there is no such session, give back null.
function whoIs(id) {

}

// 3. Somebody signed out. Delete the session with this id.
function signOut(id) {

}

// Try it:
openSession("7f3a", 7);
console.log(whoIs("7f3a"));
signOut("7f3a");
console.log(whoIs("7f3a"));
`,
      tests: [
        beCheck('t1', 'openSession stores the user under the id', 'openSession("check-1", 12); must(sessions.has("check-1"), "There is no session under the id \\"check-1\\"."); same("The stored session", sessions.get("check-1"), { userId: 12 });'),
        beCheck('t2', 'whoIs gives back the userId', 'sessions.set("check-2", { userId: 5 }); gave("whoIs", whoIs("check-2"), 5);'),
        beCheck('t3', 'whoIs gives back null for a made-up id', 'gave("whoIs(\\"made-up\\")", whoIs("made-up"), null);'),
        beCheck('t4', 'After signOut, the session is gone, and other sessions stay', 'sessions.set("check-3", { userId: 1 }); sessions.set("check-4", { userId: 2 }); signOut("check-3"); must(!sessions.has("check-3"), "The session is still in the list."); must(sessions.has("check-4"), "The session of somebody else was deleted too.");'),
      ],
      solution: `const sessions = new Map();

function openSession(id, userId) {
  sessions.set(id, { userId: userId });
}

function whoIs(id) {
  const session = sessions.get(id);
  if (!session) return null;
  return session.userId;
}

function signOut(id) {
  sessions.delete(id);
}

openSession("7f3a", 7);
console.log(whoIs("7f3a"));
signOut("7f3a");
console.log(whoIs("7f3a"));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'require-user-lab',
      title: 'The Guard at the Door',
      brief: 'Write `requireUser`: let a request through only when its cookie names a session that has not ended. This is a small model of the real thing, with a stand-in for Express\'s `res`.',
      difficulty: 3,
      xp: 160,
      hints: [
        'Start with `const session = sessions.get(req.cookies.sid);`. A missing or unknown id gives undefined.',
        'Use `return res.status(401).json({ error: "Please sign in" });` so nothing runs after the reply.',
        'A session has ended when `session.expiresAt <= now`. Delete it with `sessions.delete(req.cookies.sid)` before you reply.',
        'Only at the very end: `req.user = { id: session.userId };` then `next();`.',
      ],
      starterCode: '// The server\'s session list: session id -> { userId, expiresAt }.\n// Times are in milliseconds, like Date.now() gives.\nconst sessions = new Map();\nsessions.set("s-good", { userId: 7, expiresAt: 5000 });\nsessions.set("s-old", { userId: 9, expiresAt: 1000 });\n\n// The current time. A real server would use Date.now() instead.\nconst now = 2000;\n\n// A tiny stand-in for Express\'s res. It only records what you send.\nfunction makeRes() {\n  const res = { statusCode: 200, body: undefined };\n  res.status = (code) => { res.statusCode = code; return res; };\n  res.json = (body) => { res.body = body; return res; };\n  return res;\n}\n\n// requireUser(req, res, next): only let a request through with a live session.\n// 1. Read the session id from req.cookies.sid.\n// 2. Look it up with sessions.get(...).\n// 3. No session? Reply with res.status(401).json({ error: "Please sign in" })\n//    and do NOT call next.\n// 4. Session ended (expiresAt <= now)? Delete it with sessions.delete(...),\n//    then reply 401 in the same way.\n// 5. Otherwise set req.user = { id: session.userId } and call next().\nfunction requireUser(req, res, next) {\n  next(); // lets everyone in: replace this\n}\n\n// Try it:\nconst req = { cookies: { sid: "s-old" } };\nconst res = makeRes();\nrequireUser(req, res, () => console.log("next() was called"));\nconsole.log(res.statusCode, res.body);\n',
      tests: [
        beCheck('t1', 'A live session lets the request through, with req.user set to user 7', 'const r = { cookies: { sid: "s-good" } }; const s = makeRes(); let calls = 0; requireUser(r, s, () => { calls++; }); must(s.body === undefined, "It sent an answer, although the session is fine."); must(calls > 0, "next() was not called, so the request is stuck."); same("req.user", r.user, { id: 7 });'),
        stopped('t2', 'No cookie at all gives 401 "Please sign in", and next is not called', 'const r = { cookies: {} };'),
        stopped('t3', 'A made-up session id gives 401, and req.user stays unset', 'const r = { cookies: { sid: "made-up" } };', 'must(r.user === undefined, "req.user was set to " + show(r.user) + ".");'),
        stopped('t4', 'An ended session gives 401 and is deleted from the list', 'sessions.set("s-t4", { userId: 4, expiresAt: 1500 }); const r = { cookies: { sid: "s-t4" } };', 'must(!sessions.has("s-t4"), "The ended session is still in the list.");'),
        stopped('t5', 'A session that ends exactly now has ended', 'sessions.set("s-t5", { userId: 5, expiresAt: now }); const r = { cookies: { sid: "s-t5" } };'),
        beCheck('t6', 'A live session is not deleted', 'requireUser({ cookies: { sid: "s-good" } }, makeRes(), () => {}); must(sessions.has("s-good"), "The session \\"s-good\\" was deleted, although it has not ended.");'),
      ],
      solution: 'const sessions = new Map();\nsessions.set("s-good", { userId: 7, expiresAt: 5000 });\nsessions.set("s-old", { userId: 9, expiresAt: 1000 });\n\nconst now = 2000;\n\nfunction makeRes() {\n  const res = { statusCode: 200, body: undefined };\n  res.status = (code) => { res.statusCode = code; return res; };\n  res.json = (body) => { res.body = body; return res; };\n  return res;\n}\n\nfunction requireUser(req, res, next) {\n  const sid = req.cookies.sid;\n  const session = sessions.get(sid);\n  if (!session) {\n    return res.status(401).json({ error: "Please sign in" });\n  }\n  if (session.expiresAt <= now) {\n    sessions.delete(sid);\n    return res.status(401).json({ error: "Please sign in" });\n  }\n  req.user = { id: session.userId };\n  next();\n}\n\nconst req = { cookies: { sid: "s-old" } };\nconst res = makeRes();\nrequireUser(req, res, () => console.log("next() was called"));\nconsole.log(res.statusCode, res.body);\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'authn-check',
      title: 'Badge Check',
      brief: 'Decide how a server should sign people in, check them, and sign them out.',
      difficulty: 2,
      xp: 110,
      passThreshold: 0.8,
      hints: ['The session lives on the server. The browser only holds its id.', 'Ask: what could an attacker learn, or reuse?'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'A sign-in form replies "No account with that email" or "Wrong password", depending on what was wrong. What is the problem?',
          options: [
            { id: 'a', text: 'Anyone can test emails one by one and find out who has an account.' },
            { id: 'b', text: 'Nothing. Clear messages are always better.', feedback: 'Clear for honest users, but it also tells strangers which emails are real.' },
            { id: 'c', text: 'The password is sent twice.', feedback: 'The password is sent once either way. The problem is what the reply gives away.' },
          ],
          correct: ['a'],
          explanation: 'Use one message for every failed sign-in, such as "Email or password is wrong".',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'What is wrong with this middleware?',
          code: 'function requireUser(req, res, next) {\n  const session = sessions.get(req.cookies.sid);\n  if (!session) {\n    res.status(401).json({ error: "Please sign in" });\n  }\n  next();\n}',
          options: [
            { id: 'a', text: 'It sends the 401 but then calls next() anyway, so the route also runs for someone who is not signed in.' },
            { id: 'b', text: 'Nothing. res.status stops the function.', feedback: 'Sending a reply does not stop a function. Only `return` does.' },
            { id: 'c', text: 'It should reply 404 instead of 401.', feedback: '401 is right for "not signed in". The bug is what happens after it.' },
          ],
          correct: ['a'],
          explanation: 'Write `return res.status(401).json(...)`. Without the return, next() runs, and the route may even try to send a second reply.',
        },
        {
          id: 'q3', type: 'choice', style: 'concept',
          prompt: 'What should the server keep for each user\'s password?',
          options: [
            { id: 'a', text: 'A hash made by a slow password library such as Argon2id or bcrypt' },
            { id: 'b', text: 'The password itself, so it can compare them easily', feedback: 'One leak would expose every password, and many people reuse them on other sites.' },
            { id: 'c', text: 'The password, locked with a secret key', feedback: 'Whoever gets the key can unlock every password at once. A hash cannot be turned back at all.' },
          ],
          correct: ['a'],
          explanation: 'A hash is one-way. The library can check a typed password against it, but nobody can turn it back into the password.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'A request arrives for GET /notes with no session cookie at all. requireUser runs first. What does the client get?',
          options: [
            { id: 'a', text: '401, and the notes route never runs' },
            { id: 'b', text: '200 with an empty list of notes', feedback: 'That would pretend the person is signed in. requireUser stops the request first.' },
            { id: 'c', text: '500, because sessions.get gets undefined', feedback: 'sessions.get(undefined) simply gives undefined. That is the "no session" case, which gets a 401.' },
          ],
          correct: ['a'],
          explanation: 'No session means "we do not know who you are": 401. The request goes no further.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept',
          prompt: 'Select ALL the things a proper sign-out does.',
          options: [
            { id: 'a', text: 'Deletes the session on the server' },
            { id: 'b', text: 'Clears the cookie in the browser' },
            { id: 'c', text: 'Deletes the user\'s account', feedback: 'Signing out ends one session. The account stays.' },
            { id: 'd', text: 'Changes the user\'s password', feedback: 'Not needed. Deleting the session is enough to end it.' },
          ],
          correct: ['a', 'b'],
          explanation: 'Deleting the server\'s session is what really ends it. Clearing the cookie tidies up the browser.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept',
          prompt: 'Select ALL the good choices for a session id.',
          options: [
            { id: 'a', text: 'Long and random, such as 32 random bytes' },
            { id: 'b', text: 'A brand-new one at every sign-in' },
            { id: 'c', text: 'Kept in an HttpOnly cookie' },
            { id: 'd', text: 'The user\'s number, such as 7', feedback: 'Anyone could change 7 to 8 and become someone else.' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: 'An id must be impossible to guess, fresh at every sign-in, and hidden from page scripts.',
        },
      ],
    },
  ],
  masteryRequires: ['require-user-lab', 'authn-check'],
};

/* ================================================================== */
/* be.authz                                                             */
/* ================================================================== */

const authz: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Explain the difference between authentication and authorization, and choose between 401 and 403.' },
    { id: 'o2', text: 'Write one rule function that decides whether a user may do an action on a note, refusing anything not allowed.' },
    { id: 'o3', text: 'Fix a route that trusts a user id sent in the request instead of the one from the session.' },
    { id: 'o4', text: 'Explain why hiding a button in the page is not protection.' },
  ],
  newTerms: [
    { term: 'authorization', plain: 'Deciding whether the person who is asking may do this action, on this thing.', concept: 'authn-authz' },
    { term: 'role', plain: 'A named group of permissions, such as "admin" or "member". Each user has a role.' },
    { term: 'owner', plain: 'The user a thing belongs to. A note stores its owner\'s id, such as ownerId: 7.' },
    { term: 'deny by default', plain: 'Refuse everything you have not clearly allowed. A missing rule means no.' },
    { term: 'rule function', plain: 'One function that answers "may this user do this action on this thing?". Every route asks it.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Your badge does not open every door',
      intro: 'In the office from the authentication lesson, your badge proves who you are. But each door decides for itself who may come in. That second check is authorization.',
      pairs: [
        { icon: '📛', everyday: 'Your badge says who you are', idea: 'Authentication: `req.user` from the session' },
        { icon: '🚪', everyday: 'Each door\'s reader has its own list', idea: '[[authorization|Authorization]]: a check for each action' },
        { icon: '🗂️', everyday: 'Your own office opens; a colleague\'s does not', idea: 'The [[owner]] check: `note.ownerId === req.user.id`' },
        { icon: '🔑', everyday: 'The building manager\'s badge opens most doors', idea: 'A [[role]] such as "admin"' },
        { icon: '🔒', everyday: 'A new door starts locked for everyone', idea: '[[deny by default]]' },
      ],
      limits: 'A door reader checks every time, by itself. Your server only checks where you wrote a check. Forget it on one route, and that door is wide open.',
    },
    {
      kind: 'text',
      heading: 'Two different questions',
      body: '**Authentication** asks: who is this? The answer is `req.user`, from the session.\n\n**[[authorization|Authorization]]** asks: may this person do this, to this thing? May Ada edit note 42? May Bob delete it?\n\nAuthorization always comes second, because you need to know who is asking first. The two failures get different codes:\n\n- **401 Unauthorized**: we do not know who you are. Please sign in.\n- **403 Forbidden**: we know who you are, and you may not do this.',
    },
    {
      kind: 'text',
      heading: 'Check the thing, not just the route',
      body: 'Putting `requireUser` in front of `/notes/:id` only proves that someone is signed in. It says nothing about **which** notes they may see.\n\nAda opens /notes/42, her own note. Then she changes the address to /notes/43. Note 43 is Bob\'s. If the route only checks that Ada is signed in, she reads Bob\'s note.\n\nSo every route that touches one thing must load it, then check it against `req.user`. Is this user its [[owner]]? Or does their [[role]] allow it?',
    },
    {
      kind: 'code',
      heading: 'Load the note, then ask the rules',
      language: 'js',
      code: 'app.patch("/notes/:id", requireUser, (req, res) => {\n  const note = notes.findById(req.params.id);\n  if (!note) return res.status(404).json({ error: "Not found" });\n  if (!can(req.user, "edit", note)) {\n    return res.status(403).json({ error: "Not allowed" });  // or 404, to hide it\n  }\n  notes.rename(note.id, req.body.title);\n  res.json(note);\n});',
      caption: 'The user comes from `req.user`, which requireUser set from the session. The decision comes from one [[rule function]], `can`, that every route shares.',
    },
    {
      kind: 'code',
      heading: 'The smallest rule: is it yours?',
      language: 'js',
      code: `function isOwner(user, note) {
  return note.ownerId === user.id;
}

const ada = { id: 7 };
const bob = { id: 9 };
const note = { id: 42, ownerId: 7 };

console.log(isOwner(ada, note));   // true
console.log(isOwner(bob, note));   // false`,
      caption: 'Every note stores the id of its owner. The rule compares that id with the id of the person who is asking.',
    },
    {
      kind: 'trace',
      heading: 'One rule function, four questions',
      intro: 'Here is a small `can`. Admins may do anything. Anyone may read a public note. Owners may read, edit and delete their own notes. Everything else is refused.',
      code: 'function can(user, action, note) {\n  if (user.role === "admin") return true;\n  if (action === "read" && note.isPublic) return true;\n  if (note.ownerId === user.id) {\n    return action === "read" || action === "edit" || action === "delete";\n  }\n  return false;\n}\nconst ada = { id: 7, role: "member" };\nconst bob = { id: 9, role: "member" };\nconst boss = { id: 1, role: "admin" };\nconst note = { id: 42, ownerId: 7, isPublic: false };\nconsole.log(can(ada, "edit", note));\nconsole.log(can(bob, "read", note));\nconsole.log(can(boss, "delete", note));\nconsole.log(can(ada, "share", note));',
      steps: [
        { line: 12, say: 'Three users, and one private note that belongs to user 7, Ada.', vars: { note: '{ id: 42, ownerId: 7, isPublic: false }' } },
        { line: 13, say: 'May Ada edit her own note?', vars: { user: 'ada (id 7, member)', action: '"edit"' } },
        { line: 2, say: 'Ada is not an admin.', vars: { user: 'ada (id 7, member)', action: '"edit"' } },
        { line: 4, say: 'The note\'s ownerId is 7, and so is Ada\'s id. She is the owner.', vars: { user: 'ada (id 7, member)', action: '"edit"' } },
        { line: 5, say: '"edit" is one of the actions an owner may do.', vars: { user: 'ada (id 7, member)', action: '"edit"' } },
        { line: 13, say: 'Allowed.', out: 'true' },
        { line: 14, say: 'May Bob read Ada\'s note?', vars: { user: 'bob (id 9, member)', action: '"read"' } },
        { line: 3, say: 'Bob wants to read, but the note is not public.', vars: { user: 'bob (id 9, member)', action: '"read"' } },
        { line: 4, say: 'Bob\'s id is 9, not 7. He is not the owner.', vars: { user: 'bob (id 9, member)', action: '"read"' } },
        { line: 7, say: 'No rule allowed it, so the answer is no.', vars: { user: 'bob (id 9, member)', action: '"read"' } },
        { line: 14, say: 'Refused. The route will reply 403 (or 404).', out: 'false' },
        { line: 15, say: 'May the admin delete Ada\'s note?', vars: { user: 'boss (id 1, admin)', action: '"delete"' } },
        { line: 2, say: 'The role is "admin", so the answer is yes straight away.', vars: { user: 'boss (id 1, admin)', action: '"delete"' } },
        { line: 15, say: 'Allowed.', out: 'true' },
        { line: 16, say: 'May Ada "share" her note? Nobody wrote a rule for sharing yet.', vars: { user: 'ada (id 7, member)', action: '"share"' } },
        { line: 5, say: 'She is the owner, but "share" is not in the list of allowed actions.', vars: { user: 'ada (id 7, member)', action: '"share"' } },
        { line: 16, say: 'Refused. A missing rule means no: deny by default.', out: 'false' },
      ],
    },
    {
      kind: 'code',
      heading: 'Sharing: a list of people who may come in',
      language: 'js',
      code: `const ada = { id: 7 };
const bob = { id: 9 };
const note = { id: 42, ownerId: 7, sharedWith: [9, 12] };

console.log(note.sharedWith.includes(bob.id));   // true: 9 is in the list
console.log(note.sharedWith.includes(ada.id));   // false: she is the owner

const mayRead = note.ownerId === bob.id || note.sharedWith.includes(bob.id);
console.log(mayRead);                            // true`,
      caption: '`list.includes(value)` asks whether the value is in the list. So a shared note needs only one more rule: the owner, or anybody in `sharedWith`.',
    },
    {
      kind: 'text',
      heading: 'Where the user id comes from',
      body: 'Always take the user from `req.user`, which came from the session. Never from the body, the query string or a header.\n\nThe sender writes all of those. If your check compares `note.ownerId` with `req.body.userId`, Bob simply sends `"userId": 7` and becomes Ada. The same goes for roles: `?admin=true` proves nothing.',
    },
    {
      kind: 'steps',
      heading: 'Habits that keep the doors shut',
      steps: [
        { title: 'Deny by default', detail: 'Start from "no". Allow only what a rule clearly allows. A new action stays forbidden until someone writes its rule.' },
        { title: 'Check in one place', detail: 'Keep the rules in one function, such as `can`. Rules copied into twenty routes drift apart, and one copy gets forgotten.' },
        { title: 'Check every request, on the server', detail: 'Do not remember yesterday\'s answer in the browser. Roles change, and notes change owners.' },
        { title: '403 or 404?', detail: '403 says "this exists, but not for you". 404 hides that it exists at all. Both are fine. Pick one and use it everywhere.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Hiding a button is not enough',
      body: 'It is good to hide the Delete button from people who may not delete. It keeps the page tidy.\n\nBut it protects nothing. Anyone can send `DELETE /notes/42` with curl, button or no button. The check on the server is the only one that counts.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Signed in is not the same as allowed',
      body: 'The most common mistake is a route that checks `requireUser` and stops there. Then any signed-in person can reach any note by changing the id in the address. Load the thing, and check it against `req.user`, on every route.',
    },
    {
      kind: 'summary',
      points: [
        'Authentication finds out who is asking. Authorization decides what they may do, to which thing.',
        '401 means "sign in first". 403 means "you are signed in, but not allowed". A 404 can hide that the thing exists.',
        'Check the thing itself: load the note and compare its ownerId with req.user.id, or check the user\'s role.',
        'Take the user only from the session. Never trust an id or a role sent in the request.',
        'Keep the rules in one function that denies by default. Hiding buttons in the page is not protection.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Checking only that someone is signed in.', why: 'Any signed-in person can change the id in the address and reach other people\'s things.', fix: 'Load the thing and check it against req.user: owner, role or sharing.' },
    { mistake: 'Comparing the owner with an id from the body, query string or a header.', why: 'The sender writes those, so they can claim to be anyone.', fix: 'Use req.user.id, which came from the session on the server.' },
    { mistake: 'Hiding the Delete button and calling that protection.', why: 'Requests can be sent without your page, with curl or a script.', fix: 'Check on the server for every request. Hide the button as well, for tidiness.' },
  ],
  realWorld: [
    'Sharing settings such as "Anyone with the link can view" or "Only these people can edit" are rules inside a rule function like `can`.',
    'Big code-sharing sites reply 404, not 403, for a private project you may not see. Strangers cannot even tell it exists.',
    'Admin actions often get extra care: a second check, and a written record of who did what.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'one-door',
      title: 'Warm-Up: Rules for One Door',
      brief: 'Write two small rules for a note, and choose the status code for the answer.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `return note.ownerId === user.id;`.',
        'Job 2 joins two questions with ||: `return note.isPublic || isOwner(user, note);`.',
        'Job 3: `if (user === null) return 401;`. Then `if (allowed) return 200;`. The last line is `return 403;`.',
      ],
      starterCode: `// user: { id }, such as { id: 7 }
// note: { ownerId, isPublic }, such as { ownerId: 7, isPublic: false }

// 1. Does this note belong to this user? Give back true or false.
function isOwner(user, note) {

}

// 2. May this user read the note? Yes if the note is public,
//    and yes if the user is its owner. Otherwise no.
function canRead(user, note) {

}

// 3. Choose the status code.
//    - user is null (nobody is signed in): 401
//    - allowed is true: 200
//    - otherwise: 403
function statusFor(user, allowed) {

}

const ada = { id: 7 };
const bob = { id: 9 };
const diary = { ownerId: 7, isPublic: false };
console.log(canRead(ada, diary), canRead(bob, diary));
console.log(statusFor(bob, canRead(bob, diary)));
`,
      tests: [
        beCheck('t1', 'A note with ownerId 7 belongs to user 7, and not to user 9', 'const n = { ownerId: 7, isPublic: false }; gave("isOwner for user 7", isOwner({ id: 7 }, n), true); gave("isOwner for user 9", isOwner({ id: 9 }, n), false);'),
        beCheck('t2', 'The owner can read a private note, and somebody else cannot', 'const n = { ownerId: 7, isPublic: false }; gave("canRead for the owner", canRead({ id: 7 }, n), true); gave("canRead for somebody else", canRead({ id: 9 }, n), false);'),
        beCheck('t3', 'Everybody can read a public note', 'gave("canRead for somebody else", canRead({ id: 9 }, { ownerId: 7, isPublic: true }), true);'),
        beCheck('t4', 'statusFor: nobody signed in gives 401', 'gave("statusFor(null, false)", statusFor(null, false), 401);'),
        beCheck('t5', 'statusFor: allowed gives 200, and not allowed gives 403', 'gave("statusFor for allowed", statusFor({ id: 7 }, true), 200); gave("statusFor for not allowed", statusFor({ id: 9 }, false), 403);'),
      ],
      solution: `function isOwner(user, note) {
  return note.ownerId === user.id;
}

function canRead(user, note) {
  return note.isPublic || isOwner(user, note);
}

function statusFor(user, allowed) {
  if (user === null) return 401;
  if (allowed) return 200;
  return 403;
}

const ada = { id: 7 };
const bob = { id: 9 };
const diary = { ownerId: 7, isPublic: false };
console.log(canRead(ada, diary), canRead(bob, diary));
console.log(statusFor(bob, canRead(bob, diary)));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'can-lab',
      title: 'The Door Rules',
      brief: 'Write `can`, one rule function for notes, and `authorize`, which turns its answer into a status code.',
      difficulty: 3,
      xp: 170,
      hints: [
        'Handle the special cases first: `if (user === null) return false;` then `if (user.role === "admin") return true;`.',
        'Work out two facts once: `const isOwner = note.ownerId === user.id;` and `const isShared = note.sharedWith.includes(user.id);`.',
        'Then one `if` per action. Finish with `return false;` for every other action.',
        'In authorize, the order matters: no user first (401), then no note (404), then ask can.',
      ],
      starterCode: '// note: { id, ownerId, isPublic, sharedWith }\n//   sharedWith is a list of user ids, such as [9, 12].\n// user: { id, role } from req.user, or null when nobody is signed in.\n\n// 1. can(user, action, note): may this user do this action on this note?\n//    - nobody signed in (user is null): false\n//    - role "admin": true for every action\n//    - "read": the owner, anyone in sharedWith, or anyone if isPublic\n//    - "edit": the owner, or anyone in sharedWith\n//    - "delete": only the owner\n//    - any other action: false (deny by default)\nfunction can(user, action, note) {\n  return true;\n}\n\n// 2. authorize(user, action, note): the status code a route should send.\n//    - user is null: 401\n//    - note is null (no such note): 404\n//    - can(...) says yes: 200\n//    - otherwise: 403\nfunction authorize(user, action, note) {\n  return 200;\n}\n\nconst ada = { id: 7, role: "member" };\nconst bob = { id: 9, role: "member" };\nconst list = { id: 42, ownerId: 7, isPublic: false, sharedWith: [] };\nconsole.log(can(bob, "read", list));\nconsole.log(authorize(bob, "delete", list));\n',
      tests: [
        mayDo('t1', 'The owner may read, edit and delete their own note', '{ id: 7, role: "member" }', '{ id: 1, ownerId: 7, isPublic: false, sharedWith: [] }', { read: true, edit: true, delete: true }),
        mayDo('t2', 'Another member may do nothing with a private note that is not shared', '{ id: 9, role: "member" }', '{ id: 1, ownerId: 7, isPublic: false, sharedWith: [] }', { read: false, edit: false, delete: false }),
        mayDo('t3', 'Anyone signed in may read a public note, but not edit or delete it', '{ id: 9, role: "member" }', '{ id: 1, ownerId: 7, isPublic: true, sharedWith: [] }', { read: true, edit: false, delete: false }),
        mayDo('t4', 'Someone in sharedWith may read and edit, but not delete', '{ id: 9, role: "member" }', '{ id: 1, ownerId: 7, isPublic: false, sharedWith: [9] }', { read: true, edit: true, delete: false }),
        mayDo('t5', 'An admin may do any action, even on someone else\'s note', '{ id: 1, role: "admin" }', '{ id: 1, ownerId: 7, isPublic: false, sharedWith: [] }', { delete: true, archive: true }),
        mayDo('t6', 'An action with no rule is refused, even for the owner', '{ id: 7, role: "member" }', '{ id: 1, ownerId: 7, isPublic: false, sharedWith: [] }', { share: false, archive: false }),
        mayDo('t7', 'Nobody signed in may do nothing, not even read a public note', 'null', '{ id: 1, ownerId: 7, isPublic: true, sharedWith: [] }', { read: false }),
        beCheck('t8', 'authorize gives 401, 404, 200 and 403 in the right cases', 'const owner = { id: 7, role: "member" }; const other = { id: 9, role: "member" }; const n = { id: 1, ownerId: 7, isPublic: false, sharedWith: [] }; gave("authorize with nobody signed in", authorize(null, "read", n), 401); gave("authorize with no such note", authorize(owner, "read", null), 404); gave("authorize for the owner who deletes", authorize(owner, "delete", n), 200); gave("authorize for somebody else who deletes", authorize(other, "delete", n), 403);'),
        beCheck('t9', 'authorize says 401 before 404, so strangers learn nothing', 'gave("authorize with no user and no note", authorize(null, "read", null), 401);'),
      ],
      solution: 'function can(user, action, note) {\n  if (user === null) return false;\n  if (user.role === "admin") return true;\n\n  const isOwner = note.ownerId === user.id;\n  const isShared = note.sharedWith.includes(user.id);\n\n  if (action === "read") return isOwner || isShared || note.isPublic === true;\n  if (action === "edit") return isOwner || isShared;\n  if (action === "delete") return isOwner;\n  return false;\n}\n\nfunction authorize(user, action, note) {\n  if (user === null) return 401;\n  if (note === null) return 404;\n  if (can(user, action, note)) return 200;\n  return 403;\n}\n\nconst ada = { id: 7, role: "member" };\nconst bob = { id: 9, role: "member" };\nconst list = { id: 42, ownerId: 7, isPublic: false, sharedWith: [] };\nconsole.log(can(bob, "read", list));\nconsole.log(authorize(bob, "delete", list));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'debug',
      id: 'body-user-id-bug',
      title: 'Who Said You Were Ada?',
      brief: 'People can delete each other\'s notes, and owners cannot delete their own. Read the evidence, then fix `deleteNote`.',
      difficulty: 3,
      xp: 150,
      hints: [
        'Look at where the code gets the user id from. Who wrote that value?',
        'requireUser already set `req.user` from the session. That is the only id you can trust.',
        'Compare `note.ownerId` with `req.user.id` instead.',
      ],
      ticket: {
        title: 'NOTES-88: Notes deleted by the wrong people',
        reporter: 'Support desk',
        severity: 'critical',
        body: 'Ada says her shopping list vanished, and she never deleted it. The logs show Bob deleted it. Also, Ada cannot delete her own notes from the app: she gets "Not allowed". requireUser runs before this route, so everyone here is signed in.',
      },
      evidence: [
        { label: 'Request that deleted the note', content: 'DELETE /notes/42\nCookie: sid=c81d… (session of Bob, user 9)\nBody: {"userId": 7}\nReply: 204 No Content' },
        { label: 'Ada trying to delete her own note', content: 'DELETE /notes/43\nCookie: sid=7f3a… (session of Ada, user 7)\nBody: (empty)\nReply: 403 Forbidden' },
      ],
      buggyCode: '// notes: a list of { id, ownerId, title }. Ids in the address are text, such as "42".\n// req.user was set by requireUser from the session, such as { id: 7 }.\nfunction deleteNote(req, notes) {\n  const note = notes.find((n) => n.id === req.params.id);\n  if (!note) return { status: 404 };\n  if (note.ownerId !== req.body.userId) return { status: 403 };\n  notes.splice(notes.indexOf(note), 1);\n  return { status: 204 };\n}\n',
      tests: [
        deletes('t1', 'Ada (user 7) can delete her own note, with an empty body', '{ params: { id: "42" }, body: {}, user: { id: 7 } }', 204, 0),
        deletes('t2', 'Bob (user 9) cannot delete Ada\'s note, even when the body claims userId 7', '{ params: { id: "42" }, body: { userId: 7 }, user: { id: 9 } }', 403, 1),
        deletes('t3', 'Bob cannot delete Ada\'s note with an empty body either', '{ params: { id: "42" }, body: {}, user: { id: 9 } }', 403, 1),
        deletes('t4', 'A note that does not exist gives 404', '{ params: { id: "99" }, body: {}, user: { id: 7 } }', 404, 1),
      ],
      rootCause: 'The route compared the owner with `req.body.userId`. The body is written by the sender, so Bob just wrote `"userId": 7` and passed the check as Ada. Ada\'s own app sent no userId at all, so undefined never matched 7, and she was refused.\n\nThe only trustworthy id is `req.user.id`, which requireUser took from the session on the server. The fix compares `note.ownerId` with that.',
      solution: '// notes: a list of { id, ownerId, title }. Ids in the address are text, such as "42".\n// req.user was set by requireUser from the session, such as { id: 7 }.\nfunction deleteNote(req, notes) {\n  const note = notes.find((n) => n.id === req.params.id);\n  if (!note) return { status: 404 };\n  if (note.ownerId !== req.user.id) return { status: 403 };\n  notes.splice(notes.indexOf(note), 1);\n  return { status: 204 };\n}\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'authz-check',
      title: 'Who May Open This Door?',
      brief: 'Pick the right status codes, and spot checks that let the wrong people in.',
      difficulty: 3,
      xp: 120,
      passThreshold: 0.8,
      hints: ['401: we do not know who you are. 403: we know, and the answer is no.', 'Anything in the request was written by the sender. Only the session is the server\'s own.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'Bob is signed in. He asks for Ada\'s private note. What should the server reply?',
          options: [
            { id: 'a', text: '403 Forbidden, or 404 Not Found to hide that the note exists' },
            { id: 'b', text: '401 Unauthorized', feedback: 'The server knows exactly who Bob is. 401 is for "please sign in".' },
            { id: 'c', text: '200 OK, because Bob is signed in', feedback: 'Being signed in is not the same as being allowed.' },
          ],
          correct: ['a'],
          explanation: 'Bob is known, so this is not a 401. He may not read the note: 403, or 404 if you prefer to hide it.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'What is wrong with this route?',
          code: 'app.get("/notes/:id", requireUser, (req, res) => {\n  const note = notes.findById(req.params.id);\n  if (!note) return res.status(404).json({ error: "Not found" });\n  res.json(note);\n});',
          options: [
            { id: 'a', text: 'It never checks whose note it is. Any signed-in person can read any note by changing the id.' },
            { id: 'b', text: 'Nothing: requireUser already protects it.', feedback: 'requireUser only proves that someone is signed in, not that the note is theirs.' },
            { id: 'c', text: 'It should reply 401 when the note is missing.', feedback: '404 is right for a missing note. The missing part is the owner check.' },
          ],
          correct: ['a'],
          explanation: 'Add a check such as `if (!can(req.user, "read", note))` before sending the note.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'The page hides the Delete button from everyone except the owner. The server does not check. Is that safe?',
          options: [
            { id: 'a', text: 'No. Anyone can send the DELETE request without the button, for example with curl.' },
            { id: 'b', text: 'Yes. Without the button, nobody can delete.', feedback: 'The button only sends a request. Anyone can send the same request another way.' },
            { id: 'c', text: 'Yes, as long as the button is removed from the page, not just hidden.', feedback: 'Removing it changes nothing on the server. The request can still be sent.' },
          ],
          correct: ['a'],
          explanation: 'The page is in the sender\'s hands. Only the server\'s check counts.',
        },
        {
          id: 'q4', type: 'choice', style: 'code-reading',
          prompt: 'An admin page is protected like this. What is the problem?',
          code: 'if (req.query.admin === "true") {\n  return res.json(allUsers);\n}',
          options: [
            { id: 'a', text: 'Anyone can add ?admin=true to the address and see every user.' },
            { id: 'b', text: 'It should compare with the boolean true, not the text "true".', feedback: 'Query values are text, so the comparison itself works. The trouble is trusting the query at all.' },
            { id: 'c', text: 'Nothing, because query strings are hidden from users.', feedback: 'The query string is part of the address. Anyone can see and change it.' },
          ],
          correct: ['a'],
          explanation: 'Decide roles from `req.user`, which comes from the session, never from anything the sender writes.',
        },
        {
          id: 'q5', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? Nobody wrote a rule for "archive".',
          code: 'function can(user, action, note) {\n  if (user.role === "admin") return true;\n  if (note.ownerId === user.id) {\n    return action === "read" || action === "edit";\n  }\n  return false;\n}\nconst ada = { id: 7, role: "member" };\nconsole.log(can(ada, "archive", { ownerId: 7 }));',
          accept: ['false'],
          explanation: 'Ada owns the note, but "archive" is not in the list. With deny by default, a missing rule means no.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept',
          prompt: 'Select ALL the places a route may safely take the current user\'s id from.',
          options: [
            { id: 'a', text: 'req.user, set by requireUser from the session' },
            { id: 'b', text: 'req.body.userId', feedback: 'The sender writes the body, so they can put any id there.' },
            { id: 'c', text: 'req.query.userId', feedback: 'Anyone can change the query string.' },
            { id: 'd', text: 'A header called X-User-Id', feedback: 'Headers are written by the sender too.' },
          ],
          correct: ['a'],
          explanation: 'Only the session lives on the server, out of the sender\'s reach. Everything else in the request is a claim.',
        },
      ],
    },
  ],
  masteryRequires: ['can-lab', 'authz-check'],
};

/* ================================================================== */
/* be.jwt                                                               */
/* ================================================================== */

/** Real tokens, signed with HS256 and the made-up key "demo-secret-key". */
const ADA_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI3IiwibmFtZSI6IkFkYSIsImlhdCI6MTc2NzIyNTYwMCwiZXhwIjoxNzY3MjI2NTAwfQ.gqie7N_m2V_vtGl_nF50J0vH8mrwAt6Gp3QRhbhvuuM';
const BO_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMiIsIm5hbWUiOiJCbz4-IiwiaWF0IjoxNzY3MjI1NjAwLCJleHAiOjE3NjcyMjU5MDB9.coStuUfJY8uXchsCt2mwPBp1GXpuWQy-IfszKkmua0k';

const jwtLesson: Lesson = {
  estimatedMinutes: 60,
  objectives: [
    { id: 'o1', text: 'Take a JWT apart into its header, payload and signature, and read its claims.' },
    { id: 'o2', text: 'Explain what the signature proves, and why anyone can still read the payload.' },
    { id: 'o3', text: 'Decide whether a token has expired from its exp claim and the current Unix time.' },
    { id: 'o4', text: 'Explain why JWTs are hard to cancel, and how short access tokens with refresh tokens help.' },
  ],
  newTerms: [
    { term: 'JWT', plain: 'JSON Web Token: a short piece of text that holds facts about a user, plus a signature that proves the server made it.', concept: 'jwt' },
    { term: 'claim', plain: 'One fact inside a JWT, such as sub (who the token is about) or exp (when it stops being valid).' },
    { term: 'signature', plain: 'A code made from the token\'s contents and a secret key. Change one character of the contents, and the signature no longer fits.' },
    { term: 'base64url', plain: 'A way to write any data with only letters, digits, - and _. It is a disguise for travelling, not a lock: anyone can turn it back.' },
    { term: 'Unix time', plain: 'A moment written as the number of seconds since 1 January 1970, UTC. 1767225600 is midnight on 1 January 2026.', concept: 'dates' },
    { term: 'access token', plain: 'A short-lived pass, often a JWT, sent with each request. It usually lasts only 5 to 15 minutes.', concept: 'auth-tokens' },
    { term: 'refresh token', plain: 'A long-lived secret that is used only to get a new access token. The server keeps a record of it, so it can be cancelled.', concept: 'auth-tokens' },
    { term: 'localStorage', plain: 'Storage in the browser that keeps text for a site. Any script on the page can read it.', concept: 'web-storage' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A JWT is a festival wristband',
      intro: 'At a festival, you show your ticket once and get a printed wristband. Staff at every gate glance at it and let you in, without phoning the office.',
      pairs: [
        { icon: '🎟️', everyday: 'Showing your ticket once at the entrance', idea: 'Signing in, which gives you a [[JWT]]' },
        { icon: '🏷️', everyday: 'The wristband says "Ada, valid until Sunday"', idea: 'The [[claim|claims]]: sub (who) and exp (until when)' },
        { icon: '✨', everyday: 'A hologram only the organisers can make', idea: 'The [[signature]], made with the server\'s secret key' },
        { icon: '🚧', everyday: 'Gate staff check the hologram and the date, with no phone call', idea: 'The server checks the signature and exp, with no lookup' },
        { icon: '✂️', everyday: 'Nobody can take the wristband back before Sunday', idea: 'A JWT stays valid until it expires' },
      ],
      limits: 'Anyone can read a wristband, and anyone can read a JWT too: it is not secret. And a real hologram can be copied with good tools, while a proper signature cannot be faked without the key.',
    },
    {
      kind: 'text',
      heading: 'A pass that carries its own facts',
      body: 'With sessions, the cookie holds only an id. On every request, the server looks the id up in its session list.\n\nA [[JWT]] works differently. The facts travel inside the token itself: who the user is, and when the token ends. The server [[signature|signs]] them. On each request, it checks the signature, and then it can trust the facts without looking anything up.\n\nThat makes JWTs handy when many servers must check the same pass. None of them needs to share a session list.',
    },
    {
      kind: 'code',
      heading: 'Three parts, joined by dots',
      language: 'text',
      code: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9\n.eyJzdWIiOiI3IiwibmFtZSI6IkFkYSIsImlhdCI6MTc2NzIyNTYwMCwiZXhwIjoxNzY3MjI2NTAwfQ\n.gqie7N_m2V_vtGl_nF50J0vH8mrwAt6Gp3QRhbhvuuM\n\nheader:     {"alg":"HS256","typ":"JWT"}\npayload:    {"sub":"7","name":"Ada","iat":1767225600,"exp":1767226500}\nsignature:  made from the first two parts and the server\'s secret key',
      caption: 'A real token is one long line, split here at the dots. The header and the payload are JSON, written in [[base64url]]. HS256 says the signature uses one secret key, kept only on the server.',
    },
    {
      kind: 'steps',
      heading: 'The claims you will meet most',
      steps: [
        { title: 'sub (subject)', detail: 'Who the token is about, usually the user\'s id, written as text: "7".' },
        { title: 'exp (expires)', detail: 'The [[Unix time]] when the token stops being valid. The token is good only before this moment.' },
        { title: 'iat (issued at)', detail: 'The Unix time when the token was made. Here exp minus iat is 900 seconds: 15 minutes.' },
        { title: 'Your own claims', detail: 'You may add others, such as name or role. Keep them few and small: the token travels with every request.' },
      ],
    },
    {
      kind: 'trace',
      heading: 'Anyone can read a JWT',
      intro: 'No key is needed to read the payload. Watch plain JavaScript decode one. `atob` turns base64 text back into normal text.',
      code: `const token = "${ADA_TOKEN}";\nconst parts = token.split(".");\nconsole.log(parts.length);\nconst base64 = parts[1].replaceAll("-", "+").replaceAll("_", "/");\nconst json = atob(base64);\nconsole.log(json);\nconst payload = JSON.parse(json);\nconsole.log(payload.sub, payload.exp - payload.iat);`,
      steps: [
        { line: 1, say: 'A real token, just as a browser would send it.' },
        { line: 2, say: 'Cut it at the dots.', vars: { parts: '[ header, payload, signature ]' } },
        { line: 3, say: 'Three parts: header, payload and signature.', vars: { parts: '[ header, payload, signature ]' }, out: '3' },
        { line: 4, say: 'base64url uses - and _ where ordinary base64 uses + and /. Swap them back, so atob can read it.', vars: { parts: '[ header, payload, signature ]' } },
        { line: 5, say: '`atob` turns the base64 text into the JSON text it was made from.', vars: { json: '\'{"sub":"7", …}\'' } },
        { line: 6, say: 'The payload, in plain view. No key was needed.', vars: { json: '\'{"sub":"7", …}\'' }, out: '{"sub":"7","name":"Ada","iat":1767225600,"exp":1767226500}' },
        { line: 7, say: 'Turn the JSON text into an object.', vars: { payload: '{ sub: "7", name: "Ada", iat: 1767225600, exp: 1767226500 }' } },
        { line: 8, say: 'The token is about user 7, and it lasts 900 seconds: 15 minutes.', vars: { payload: '{ sub: "7", name: "Ada", iat: 1767225600, exp: 1767226500 }' }, out: '7 900' },
      ],
    },
    {
      kind: 'text',
      heading: 'What the signature proves',
      body: 'Reading a token is easy. Changing it is not.\n\nThe server made the [[signature]] from the header, the payload and its secret key. On every request, it makes the signature again and compares. Suppose someone edits "sub":"7" into "sub":"1". The new payload no longer fits the old signature, so the server refuses the token. Without the key, nobody can make a signature that fits.\n\nSo a signature proves two things: the server made this token, and nobody changed it since. It does **not** hide anything.',
    },
    {
      kind: 'trace',
      heading: 'A toy signature, line by line',
      intro: 'Real signatures use hard mathematics. This toy uses a simple sum, so it is **not safe**. But it follows the same rule: the same text and key always give the same code.',
      code: `function sign(text, key) {
  let sum = 0;
  for (const letter of text + key) {
    sum = (sum * 31 + letter.charCodeAt(0)) % 9973;
  }
  return String(sum);
}
const signature = sign("sub=7", "our-secret");
console.log(signature === sign("sub=7", "our-secret"));
console.log(signature === sign("sub=1", "our-secret"));
console.log(signature === sign("sub=1", "a-guess"));`,
      steps: [
        { line: 8, say: 'At sign-in, the server signs the text "sub=7" with its secret key.', vars: { text: '"sub=7"', key: '"our-secret"' } },
        { line: 4, say: 'Every letter of the text and of the key is mixed into one sum. `charCodeAt(0)` gives the number of a letter.', vars: { text: '"sub=7"', key: '"our-secret"' } },
        { line: 6, say: 'The sum, written as text, is the signature. `String(...)` turns a number into text.', vars: { text: '"sub=7"', key: '"our-secret"' } },
        { line: 9, say: 'Later the token comes back. The server signs the text again and compares. Nothing was changed, so the two are the same.', vars: {}, out: 'true' },
        { line: 10, say: 'Now somebody changed 7 to 1, and kept the old signature. The server\'s new signature is different, so the change is noticed.', vars: {}, out: 'false' },
        { line: 11, say: 'Could the attacker make a new signature? They would need the key. With a guess, it does not fit.', vars: {}, out: 'false' },
      ],
    },
    {
      kind: 'steps',
      heading: 'Checking a token on every request',
      steps: [
        { title: '1. Find it', detail: 'Usually in the Authorization header, as "Authorization: Bearer eyJ…". Or in a cookie.' },
        { title: '2. Check the signature', detail: 'Use your key, and the one method you chose, such as HS256. Never use the method the token\'s header names: a forged token can name a weak one, or even "none".' },
        { title: '3. Check exp', detail: 'The current Unix time must be before exp. At exp or later, the token has expired: reply 401.' },
        { title: '4. Use the claims', detail: 'Only now trust them: sub tells you who is asking, so set req.user from it.' },
      ],
    },
    {
      kind: 'code',
      heading: 'Making and checking tokens with a library',
      language: 'js',
      code: 'import jwt from "jsonwebtoken";\n\n// At sign-in: a token that ends in 15 minutes.\nconst token = jwt.sign({ sub: String(user.id) }, SECRET_KEY, { algorithm: "HS256", expiresIn: "15m" });\n\n// On each request: checks the signature and exp, or stops with an error.\nconst payload = jwt.verify(token, SECRET_KEY, { algorithms: ["HS256"] });\nreq.user = { id: Number(payload.sub) };',
      caption: 'The jsonwebtoken library does the hard parts. When `verify` finds a problem, it stops with an error. Your guard then replies 401. The `algorithms` list says which signing method you accept, so a token cannot choose its own. Never use `jwt.decode` to decide who someone is: it reads the payload without checking the signature.',
    },
    {
      kind: 'code',
      heading: 'Has it expired? Compare two numbers',
      language: 'js',
      code: `const exp = 1767226500;                         // from the payload, in seconds

const now = Math.floor(Date.now() / 1000);      // the time now, in seconds
console.log(now >= exp);                        // true: that moment has passed

console.log(1767226499 >= exp);                 // false: one second before, still valid
console.log(1767226500 >= exp);                 // true: exactly at exp, expired`,
      caption: '`Date.now()` counts in milliseconds, and exp counts in seconds. So divide by 1000, and round down with `Math.floor`. Forget this, and every token looks expired.',
    },
    {
      kind: 'text',
      heading: 'The catch: you cannot take it back',
      body: 'A session can be deleted at any moment. A JWT cannot. The server keeps no record of it, so a stolen token works until its exp.\n\nThe usual answer is two tokens. An [[access token]] goes with every request, and lasts only minutes. A [[refresh token]] is used only to get a new access token. The server keeps a record of each refresh token, so it can cancel one at any time.\n\nSome servers also keep a list of cancelled tokens. That works, but it brings back the lookup that JWTs were meant to avoid.',
    },
    {
      kind: 'sequence',
      heading: 'Short access tokens, a refresh token, and signing out',
      intro: 'Follow Ada\'s tokens for an afternoon.',
      lanes: [
        { id: 'browser', label: 'Browser', icon: '🖥️', sub: 'holds both tokens' },
        { id: 'server', label: 'Server', icon: '🗄️', sub: 'has the secret key' },
        { id: 'records', label: 'Refresh records', icon: '📒', sub: 'refresh tokens that still work' },
      ],
      steps: [
        { from: 'browser', to: 'server', label: 'POST /sign-in', note: 'Ada signs in with her email and password.' },
        { from: 'server', to: 'records', label: 'keep r-91 for user 7', note: 'The server records the new refresh token, so it can cancel it later.' },
        { from: 'server', to: 'browser', label: 'access token (15 min) + refresh r-91', note: 'The refresh token goes in an HttpOnly cookie. The access token is for normal requests.', tone: 'good' },
        { from: 'browser', to: 'server', label: 'GET /notes, Bearer eyJ…', note: 'The access token travels with the request.' },
        { from: 'server', to: 'browser', label: '200 OK: Ada\'s notes', note: 'Signature and exp are fine. No lookup was needed.', tone: 'good' },
        { from: 'browser', to: 'server', label: 'GET /notes, 20 minutes later', note: 'The same access token, now past its exp.' },
        { from: 'server', to: 'browser', label: '401: token expired', note: 'Expired tokens are refused, however good the signature is.', tone: 'bad' },
        { from: 'browser', to: 'server', label: 'POST /refresh with r-91', note: 'The browser asks for a fresh access token.' },
        { from: 'server', to: 'records', label: 'Is r-91 still valid?', note: 'Here the server does look something up, but only once every 15 minutes.' },
        { from: 'server', to: 'browser', label: 'new access token (15 min)', note: 'r-91 is still on record, so Ada gets a new access token.', tone: 'good' },
        { from: 'server', to: 'records', label: 'Ada signs out: delete r-91', note: 'From now on, nobody can use r-91 to get a new access token.' },
        { from: 'browser', to: 'server', label: 'A stolen copy: POST /refresh with r-91', note: 'A thief who copied the refresh token tries it.', tone: 'bad' },
        { from: 'server', to: 'browser', label: '401: please sign in', note: 'r-91 is gone. The thief\'s last access token dies within 15 minutes.', tone: 'good' },
      ],
    },
    {
      kind: 'text',
      heading: 'Where the browser keeps it',
      body: 'Many apps put tokens in [[localStorage]]. But any script on the page can read localStorage. That includes a script an attacker manages to sneak into the page.\n\nAn HttpOnly cookie is hidden from page scripts. That makes it a safer home, especially for refresh tokens. Cookies bring their own questions, such as SameSite, which the security module covers in depth.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Signed is not secret',
      body: 'The payload is only disguised as base64url. Anyone who holds the token can read every claim in it. Never put passwords, card numbers or private details in a JWT. Put in only what you would be happy for the user, or a thief, to read.',
    },
    {
      kind: 'summary',
      points: [
        'A JWT is header.payload.signature. The header and payload are JSON in base64url, which anyone can read.',
        'The signature proves the server made the token and nobody changed it. It hides nothing.',
        'Check the signature with your own fixed method, then check exp, before you trust sub or any other claim.',
        'exp is Unix time in seconds. The token is valid only before that moment.',
        'A JWT cannot be cancelled before exp. Keep access tokens short, and use refresh tokens the server can cancel.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Putting private data, such as an email or a password, in the payload.', why: 'The payload is only base64url. Anyone holding the token can read it.', fix: 'Keep the payload to ids and short facts, such as sub and exp.' },
    { mistake: 'Reading the user with `jwt.decode` instead of `jwt.verify`.', why: 'decode never checks the signature, so anyone can write their own token and be any user.', fix: 'Always use `jwt.verify` with your key and an `algorithms` list.' },
    { mistake: 'Handing out access tokens that last for weeks.', why: 'A stolen token keeps working for weeks, and you cannot cancel it.', fix: 'Make access tokens last minutes. Use a refresh token, which the server can cancel, to get new ones.' },
  ],
  realWorld: [
    '"Sign in with Google" gives your app a JWT, called an ID token, that says who the person is.',
    'Websites such as jwt.io decode any token you paste, which shows that the payload is not secret. Never paste a real one.',
    'Many apps use access tokens of 5 to 15 minutes. The browser quietly gets a new one with the refresh token.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'toy-signature',
      title: 'Warm-Up: Sign It, Then Catch a Forger',
      brief: 'Make a small signed token and check it. This is a model: the toy `sign` is easy to break, and the text is not in base64url.',
      difficulty: 2,
      xp: 70,
      hints: [
        'Job 1: `return text + "." + sign(text, KEY);`.',
        'Job 2: `const parts = token.split(".");`. The text is `parts[0]`, and the signature is `parts[1]`.',
        'Job 2 ends with a comparison: `return parts[1] === sign(parts[0], KEY);`.',
        'Job 3: `if (!isGenuine(token)) return null;`. Below it, `return token.split(".")[0];`.',
      ],
      starterCode: `// A toy signature (do not change it). Never use this in a real program.
function sign(text, key) {
  let sum = 0;
  for (const letter of text + key) {
    sum = (sum * 31 + letter.charCodeAt(0)) % 9973;
  }
  return String(sum);
}
const KEY = "our-secret";   // only the server knows this

// 1. Give back the text, then a dot, then the signature of the text:
//    makeToken("sub=7") is "sub=7." followed by sign("sub=7", KEY).
function makeToken(text) {

}

// 2. Is the token genuine? Split it at the dot. Sign the first part again,
//    and compare the result with the second part. Give back true or false.
function isGenuine(token) {

}

// 3. Give back the text of a genuine token, such as "sub=7".
//    Give back null for any other token.
function readToken(token) {

}

const token = makeToken("sub=7");
console.log(token);
console.log(readToken(token));
`,
      tests: [
        beCheck('t1', 'makeToken joins the text and its signature with a dot', 'gave("makeToken(\\"sub=7\\")", makeToken("sub=7"), "sub=7." + sign("sub=7", KEY));'),
        beCheck('t2', 'A token that nobody changed is genuine', 'gave("isGenuine", isGenuine("sub=7." + sign("sub=7", KEY)), true);'),
        beCheck('t3', 'A token with a changed text is not genuine', 'gave("isGenuine for the changed token", isGenuine("sub=1." + sign("sub=7", KEY)), false);'),
        beCheck('t4', 'A token signed with a guessed key is not genuine', 'gave("isGenuine for the forged token", isGenuine("sub=1." + sign("sub=1", "a-guess")), false);'),
        beCheck('t5', 'readToken gives the text of a genuine token, and null for a changed one', 'gave("readToken for a genuine token", readToken("sub=7." + sign("sub=7", KEY)), "sub=7"); gave("readToken for a changed token", readToken("sub=1." + sign("sub=7", KEY)), null);'),
      ],
      solution: `function sign(text, key) {
  let sum = 0;
  for (const letter of text + key) {
    sum = (sum * 31 + letter.charCodeAt(0)) % 9973;
  }
  return String(sum);
}
const KEY = "our-secret";

function makeToken(text) {
  return text + "." + sign(text, KEY);
}

function isGenuine(token) {
  const parts = token.split(".");
  return parts[1] === sign(parts[0], KEY);
}

function readToken(token) {
  if (!isGenuine(token)) return null;
  return token.split(".")[0];
}

const token = makeToken("sub=7");
console.log(token);
console.log(readToken(token));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'jwt-read-lab',
      title: 'Read the Wristband',
      brief: 'Write the code that takes a JWT apart, reads its payload, and decides whether it has expired. Signature checks are left to a library, as in real servers.',
      difficulty: 3,
      xp: 160,
      hints: [
        'In decodePart: `part.replaceAll("-", "+").replaceAll("_", "/")`, then `atob(...)`, then `JSON.parse(...)`.',
        'In isExpired: first `if (payload.exp === undefined) return true;`, then `return nowSeconds >= payload.exp;`.',
        'In tokenStatus: check `token.split(".").length !== 3` before you decode anything.',
      ],
      starterCode: `// A JWT is three base64url parts joined by dots: header.payload.signature.\n\n// 1. decodePart(part): turn one base64url part back into an object.\n//    - base64url uses "-" and "_" where atob expects "+" and "/":\n//      change every "-" to "+" and every "_" to "/" (replaceAll does it)\n//    - atob(text) turns base64 text into the JSON text\n//    - JSON.parse turns the JSON text into an object\nfunction decodePart(part) {\n  return JSON.parse(atob(part));\n}\n\n// 2. isExpired(payload, nowSeconds): nowSeconds is the current Unix time.\n//    A token is valid only BEFORE exp, so it has expired when nowSeconds\n//    is equal to payload.exp or later.\n//    Our server refuses tokens with no exp at all: treat them as expired.\nfunction isExpired(payload, nowSeconds) {\n  return false;\n}\n\n// 3. tokenStatus(token, nowSeconds): give back one word.\n//    - "malformed" if the token does not have exactly 3 parts\n//    - "expired" if its payload (the middle part) has expired\n//    - "ok" otherwise\n//    A real server checks the signature first, with a library.\n//    This lab only reads the payload.\nfunction tokenStatus(token, nowSeconds) {\n  return "ok";\n}\n\nconst ada = "${ADA_TOKEN}";\nconsole.log(decodePart(ada.split(".")[1]));\nconsole.log(tokenStatus(ada, 1767226000));\n`,
      tests: [
        beCheck('t1', 'Ada\'s payload decodes to sub "7" and exp 1767226500', `const p = decodePart("${ADA_TOKEN}".split(".")[1]); must(p !== undefined, "decodePart gave back undefined. Is there a return?"); same("sub", p.sub, "7"); same("exp", p.exp, 1767226500);`),
        beCheck('t2', 'A payload whose base64url has a "-" in it decodes too', `let p; try { p = decodePart("${BO_TOKEN}".split(".")[1]); } catch { throw new Error("atob could not read it. Did you change every - to + first?"); } must(p !== undefined, "decodePart gave back undefined. Is there a return?"); same("sub", p.sub, "12");`),
        beCheck('t3', 'The header decodes to alg "HS256"', `const p = decodePart("${ADA_TOKEN}".split(".")[0]); must(p !== undefined, "decodePart gave back undefined. Is there a return?"); same("alg", p.alg, "HS256");`),
        beCheck('t4', 'Before exp a token has not expired; after exp it has', 'gave("isExpired for exp 1000 at time 999", isExpired({ exp: 1000 }, 999), false); gave("isExpired for exp 1000 at time 1500", isExpired({ exp: 1000 }, 1500), true);'),
        beCheck('t5', 'Exactly at exp, the token has expired', 'gave("isExpired for exp 1000 at time 1000", isExpired({ exp: 1000 }, 1000), true);'),
        beCheck('t6', 'A payload with no exp counts as expired', 'gave("isExpired with no exp", isExpired({ sub: "7" }, 5), true);'),
        beCheck('t7', 'tokenStatus says "ok" before exp and "expired" from exp on', `gave("tokenStatus before exp", tokenStatus("${ADA_TOKEN}", 1767226000), "ok"); gave("tokenStatus at exp", tokenStatus("${ADA_TOKEN}", 1767226500), "expired");`),
        beCheck('t8', 'tokenStatus says "malformed" for two parts or four parts', 'for (const t of ["abc.def", "a.b.c.d"]) { let got; try { got = tokenStatus(t, 5); } catch { throw new Error("It crashed for " + show(t) + ". Count the parts before you decode anything."); } gave("tokenStatus(" + show(t) + ")", got, "malformed"); }'),
      ],
      solution: `function decodePart(part) {\n  const base64 = part.replaceAll("-", "+").replaceAll("_", "/");\n  return JSON.parse(atob(base64));\n}\n\nfunction isExpired(payload, nowSeconds) {\n  if (payload.exp === undefined) return true;\n  return nowSeconds >= payload.exp;\n}\n\nfunction tokenStatus(token, nowSeconds) {\n  const parts = token.split(".");\n  if (parts.length !== 3) return "malformed";\n  const payload = decodePart(parts[1]);\n  if (isExpired(payload, nowSeconds)) return "expired";\n  return "ok";\n}\n\nconst ada = "${ADA_TOKEN}";\nconsole.log(decodePart(ada.split(".")[1]));\nconsole.log(tokenStatus(ada, 1767226000));\n`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'jwt-check',
      title: 'Wristband Inspector',
      brief: 'Decide what a JWT protects, what it does not, and when it stops working.',
      difficulty: 3,
      xp: 120,
      passThreshold: 0.8,
      hints: ['A signature proves who made the token, and that nobody changed it. It hides nothing.', 'A token is valid only before exp.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'concept',
          prompt: 'Someone copies a JWT from a request. What can they do with it, without the server\'s key?',
          options: [
            { id: 'a', text: 'Read every claim in the payload, and use the token until it expires' },
            { id: 'b', text: 'Nothing: the payload is encrypted', feedback: 'It is only base64url, which anyone can turn back into JSON.' },
            { id: 'c', text: 'Change the payload and keep a valid signature', feedback: 'Without the key, they cannot make a signature that fits the changed payload.' },
          ],
          correct: ['a'],
          explanation: 'A JWT is readable by anyone, and it works for whoever holds it. What nobody can do without the key is change it.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'An attacker decodes their own token, changes "sub":"9" to "sub":"1" (the admin), and sends it. The server uses jwt.verify. What happens?',
          options: [
            { id: 'a', text: 'The signature no longer fits the payload, so the server refuses the token.' },
            { id: 'b', text: 'The attacker becomes the admin.', feedback: 'jwt.verify makes the signature again from the payload. The changed payload gives a different one.' },
            { id: 'c', text: 'The server accepts it, but only for 15 minutes.', feedback: 'It is not accepted at all. The signature check fails first.' },
          ],
          correct: ['a'],
          explanation: 'Any change to the header or payload breaks the signature. That is exactly what signatures are for.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading',
          prompt: 'A token has the payload below. The current Unix time is 1767226500. Is the token still valid?',
          code: '{ "sub": "7", "iat": 1767225600, "exp": 1767226500 }',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: 'No. It is valid only before exp, and now is exactly exp.' },
            { id: 'b', text: 'Yes, for this one last second.', feedback: 'The rule is "before exp". At exp, it has already expired.' },
            { id: 'c', text: 'Yes, until 15 minutes after exp.', feedback: 'exp is the end. Some servers allow a few seconds for clock differences, but never 15 minutes.' },
          ],
          correct: ['a'],
          explanation: 'Valid means now < exp. At exp or later, reply 401.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'An app hands out JWTs that last 30 days, with nothing else. A user\'s laptop is stolen. What can the server do about the token on it?',
          options: [
            { id: 'a', text: 'Not much: it stays valid until it expires, unless the server keeps a list of cancelled tokens.' },
            { id: 'b', text: 'Delete it from the session list.', feedback: 'There is no session list. The server keeps no record of a JWT.' },
            { id: 'c', text: 'Ask the browser to forget it.', feedback: 'The thief controls that browser now.' },
          ],
          correct: ['a'],
          explanation: 'This is why access tokens should last minutes, with refresh tokens that the server records and can cancel.',
        },
        {
          id: 'q5', type: 'choice', style: 'code-reading',
          prompt: 'What is wrong with this middleware?',
          code: 'function requireUser(req, res, next) {\n  const token = req.headers.authorization.slice(7);  // after "Bearer "\n  const payload = jwt.decode(token);\n  req.user = { id: Number(payload.sub) };\n  next();\n}',
          options: [
            { id: 'a', text: 'jwt.decode only reads the payload. It never checks the signature or exp, so anyone can make up a token.' },
            { id: 'b', text: 'Nothing. decode and verify do the same thing.', feedback: 'decode skips every check. Only verify checks the signature and exp.' },
            { id: 'c', text: 'It should read the token from the body instead.', feedback: 'The header is a fine place. The problem is that the token is never checked.' },
          ],
          correct: ['a'],
          explanation: 'Use `jwt.verify(token, SECRET_KEY, { algorithms: ["HS256"] })`, and reply 401 when it fails.',
        },
        {
          id: 'q6', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? The text is the middle part of a tiny token.',
          code: 'console.log(atob("eyJzdWIiOiI3In0"));',
          accept: ['{"sub":"7"}'],
          explanation: 'No key needed: atob turns the base64 text straight back into the JSON it came from.',
        },
      ],
    },
  ],
  masteryRequires: ['jwt-read-lab', 'jwt-check'],
};

/* ================================================================== */
/* be.pagination                                                        */
/* ================================================================== */

const pagination: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Explain why a list route must always send a limited page, with a default and a maximum size.' },
    { id: 'o2', text: 'Predict the duplicate that offset pages show when a new item arrives, and how a cursor avoids it.' },
    { id: 'o3', text: 'Write a cursor page function that gives back the items and the next cursor.' },
    { id: 'o4', text: 'Choose a sort order that is exact, with a tie-breaker, and allow only listed sort fields.' },
  ],
  newTerms: [
    { term: 'pagination', plain: 'Sending a long list one page at a time, with a way to ask for the next page.', concept: 'pagination' },
    { term: 'limit', plain: 'How many items one page may hold, as in ?limit=20.' },
    { term: 'offset pagination', plain: 'Asking for a page by how many items to skip. Page 3 with 20 per page skips the first 40.' },
    { term: 'cursor', plain: 'A marker for where the last page ended, such as the id of its last item. The next request asks for what comes after it.' },
    { term: 'tie-breaker', plain: 'A second sort field, such as id, used when two items have the same value in the first one. It makes the order exact.' },
    { term: 'database', plain: 'A program that stores an app\'s data safely, and finds it again quickly.', concept: 'database' },
    { term: 'allow-list', plain: 'A fixed list of the values you accept. Anything not on the list is refused.', concept: 'allow-list' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Reading a guest book that people keep signing',
      intro: 'Picture a huge guest book. New guests sign at the top, even while you are reading it. You read twenty entries at a time.',
      pairs: [
        { icon: '📚', everyday: 'A guest book with thousands of entries', idea: 'A collection with thousands of notes' },
        { icon: '📄', everyday: 'Reading twenty entries at a time', idea: 'A page, with a [[limit]]' },
        { icon: '🔢', everyday: '"Now start at entry 41"', idea: '[[offset pagination]]: skip the first 40' },
        { icon: '✍️', everyday: 'New guests sign at the top while you read', idea: 'New items arrive while someone pages through' },
        { icon: '🔖', everyday: 'A bookmark on the last entry you read', idea: 'A [[cursor]]: "give me what comes after this one"' },
      ],
      limits: 'A bookmark stays put in a paper book. A cursor is only a value that the client sends back. The server must check it like any other input.',
    },
    {
      kind: 'text',
      heading: 'Never send everything',
      body: '`GET /notes` looks harmless with ten notes. With two million, one request would make the server and the [[database]] gather everything, and send a reply of many megabytes. The browser would struggle to show it.\n\nSo a list route always sends one page. That is [[pagination]]. The client says how many items it wants with a [[limit]]. The server uses a default when there is none, such as 20. It also has a maximum, such as 100, whatever the client asks for.',
    },
    {
      kind: 'text',
      heading: 'Pages by number: offset pagination',
      body: 'The simplest way is to number the pages. `GET /notes?page=3&limit=20` skips the first 40 notes, and sends the next 20. That is [[offset pagination]].\n\nIt is easy to build, and people can jump straight to page 7. But it has two weak spots:\n\n- **Deep pages are slow.** To skip 100,000 notes, the database still has to step over every one of them.\n- **Items shift.** If a new note arrives while someone reads page 1, every note moves down one place. Page 2 then starts with a note they have already seen. If a note is deleted instead, one is skipped.',
    },
    {
      kind: 'code',
      heading: 'Cutting out a page with slice',
      language: 'js',
      code: `const notes = ["a", "b", "c", "d", "e"];
const page = 2;
const limit = 2;

const skip = (page - 1) * limit;              // page 2 skips 2 notes
console.log(notes.slice(skip, skip + limit)); // [ "c", "d" ]
console.log(notes.slice(0, 2));               // [ "a", "b" ]: page 1
console.log(notes.slice(4, 6));               // [ "e" ]: the last page is short`,
      caption: '`list.slice(start, end)` gives back a new list. It begins at index `start` and stops before index `end`. The old list stays as it is.',
    },
    {
      kind: 'trace',
      heading: 'A new item arrives between two pages',
      intro: 'The feed is a list of note ids, newest first. Watch offset pages show a note twice, then a cursor get it right.',
      code: 'const feed = [9, 8, 7, 6, 5, 4];\nconsole.log(feed.slice(0, 3));\nfeed.unshift(10);\nconsole.log(feed.slice(3, 6));\nconst after = 7;\nconst older = feed.filter((id) => id < after);\nconsole.log(older.slice(0, 3));',
      steps: [
        { line: 1, say: 'Six notes, newest first.', vars: { feed: '[ 9, 8, 7, 6, 5, 4 ]' } },
        { line: 2, say: 'Page 1, offset 0, limit 3: the first three notes.', vars: { feed: '[ 9, 8, 7, 6, 5, 4 ]' }, out: '[ 9, 8, 7 ]' },
        { line: 3, say: 'Someone posts note 10. `unshift` puts it at the front of the list, and every other note moves down one place.', vars: { feed: '[ 10, 9, 8, 7, 6, 5, 4 ]' } },
        { line: 4, say: 'Page 2, offset 3: skip three notes. But the first three are now 10, 9 and 8. Note 7 comes round again.', vars: { feed: '[ 10, 9, 8, 7, 6, 5, 4 ]' }, out: '[ 7, 6, 5 ]' },
        { line: 5, say: 'Now with a cursor. The client sends back the id of the last note it saw: 7.', vars: { feed: '[ 10, 9, 8, 7, 6, 5, 4 ]', after: '7' } },
        { line: 6, say: 'Keep only notes older than 7. Note 10 being added at the top makes no difference.', vars: { feed: '[ 10, 9, 8, 7, 6, 5, 4 ]', after: '7', older: '[ 6, 5, 4 ]' } },
        { line: 7, say: 'Page 2 carries on exactly where page 1 stopped. No repeats, no gaps.', vars: { feed: '[ 10, 9, 8, 7, 6, 5, 4 ]', after: '7', older: '[ 6, 5, 4 ]' }, out: '[ 6, 5, 4 ]' },
      ],
    },
    {
      kind: 'text',
      heading: 'Pages by bookmark: cursor pagination',
      body: 'With a [[cursor]], the client does not say "skip 20". It says "give me what comes after this one". The cursor is usually the id (or the sort value) of the last item it received.\n\nThe reply carries the next cursor. When it is null, there is nothing more. Many APIs wrap the cursor in a short code that only the server reads. Clients simply send it back as it is.\n\nCursor pages stay correct while items are added. They can also stay fast on page 5,000, because the database can go straight to the cursor instead of counting. The cost: you cannot jump straight to page 50. That suits endless feeds, and not search results with page numbers.',
    },
    {
      kind: 'code',
      heading: 'Two requests, one cursor',
      language: 'http',
      code: 'GET /notes?status=open&limit=2 HTTP/1.1\n\nHTTP/1.1 200 OK\nContent-Type: application/json\n\n{"items":[{"id":9,"title":"Milk"},{"id":8,"title":"Bread"}],"nextCursor":"8"}\n\nGET /notes?status=open&limit=2&after=8 HTTP/1.1',
      caption: 'The second request sends back nextCursor as after. It also repeats the same filter: a cursor only makes sense with the same filter and the same order.',
    },
    {
      kind: 'code',
      heading: 'Is there a next page?',
      language: 'js',
      code: `const rest = [6, 5, 4];             // the ids that come after the cursor
const limit = 2;

const page = rest.slice(0, limit);  // [ 6, 5 ]
let nextCursor = null;              // null means: nothing more
if (rest.length > limit) {          // 3 ids were left, and only 2 fit
  nextCursor = page[page.length - 1];
}

console.log(page, nextCursor);      // [ 6, 5 ] 5`,
      caption: 'The last item on the page becomes the next cursor. But only when something is left after it. Otherwise the client would ask for one more page, and get an empty one.',
    },
    {
      kind: 'text',
      heading: 'Always sort by something exact',
      body: 'Suppose you sort notes by `createdAt`, and two notes were created in the same millisecond. Their order is not fixed. The database may return them either way round, and a page boundary between them can skip one or repeat one.\n\nThe fix is a [[tie-breaker]]: sort by `createdAt`, then by `id`. Ids are unique, so the order is now exact. The cursor then holds both values: the `createdAt` and the `id` of the last item.',
    },
    {
      kind: 'code',
      heading: 'What comes after the cursor, with a tie-breaker',
      language: 'js',
      code: `// Oldest first. Same time: lower id first.
const cursor = { createdAt: 500, id: 2 };   // the last note we saw

function comesAfter(note) {
  if (note.createdAt > cursor.createdAt) return true;      // later: yes
  if (note.createdAt < cursor.createdAt) return false;     // earlier: no
  return note.id > cursor.id;                              // same time: ask the id
}

console.log(comesAfter({ createdAt: 500, id: 1 }));   // false: already seen
console.log(comesAfter({ createdAt: 500, id: 3 }));   // true
console.log(comesAfter({ createdAt: 900, id: 1 }));   // true`,
      caption: 'The id is only asked when the times are equal. Without that last line, note 3 would count as seen, and nobody would ever find it.',
    },
    {
      kind: 'text',
      heading: 'Filtering and sorting from the query string',
      body: 'Clients often want a smaller or ordered list: `?status=open` keeps only open notes, and `?sort=title` asks for a different order.\n\nKeep an [[allow-list]] of the fields people may sort and filter by. Refuse anything else with a 400. Never paste a field name from the query string straight into a database query. It could name a private field, such as a password, or contain text that changes the query itself.',
    },
    {
      kind: 'code',
      heading: 'Checking the query before using it',
      language: 'js',
      code: 'const SORTABLE = ["createdAt", "title"];  // the only sort fields we accept\n\napp.get("/notes", (req, res) => {\n  const sort = req.query.sort === undefined ? "createdAt" : req.query.sort;\n  if (!SORTABLE.includes(sort)) {\n    return res.status(400).json({ error: "sort must be createdAt or title" });\n  }\n  const limit = clampLimit(req.query.limit);  // default 20, at most 100\n  if (limit === null) return res.status(400).json({ error: "limit must be a whole number" });\n  res.json(notesPage({ sort, limit, after: req.query.after }));\n});',
      caption: 'Query values are text, so `clampLimit` turns the limit into a number and keeps it in range. Some APIs refuse a limit over the maximum with a 400 instead. Choose one, and say so in your documentation.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Always set a maximum',
      body: 'A limit with no maximum is no limit at all. Someone sends `?limit=1000000`, and one request makes the server gather a million items. A few of those slow the server down for everyone. Pick a maximum, such as 100, and keep to it.',
    },
    {
      kind: 'summary',
      points: [
        'Never send a whole collection. Send one page, with a default limit and a maximum.',
        'Offset pages are simple and allow jumping to page N, but deep pages are slow, and items shift when new ones arrive.',
        'Cursor pages ask for what comes after the last item seen. They stay correct and fast, but cannot jump to page N.',
        'Sort by something exact: add id as a tie-breaker, and put both values in the cursor.',
        'Accept only sort and filter fields from an allow-list, and refuse the rest with a 400.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Accepting any limit the client sends.', why: '`?limit=1000000` makes one request gather and send a million items.', fix: 'Use a default (such as 20) and a maximum (such as 100).' },
    { mistake: 'Using offset pages for a feed where new items keep arriving.', why: 'Every new item pushes the rest down, so the next page repeats items people have already seen.', fix: 'Use a cursor: "after this id" stays correct however many items arrive.' },
    { mistake: 'Sorting by a field that is not unique, such as createdAt alone.', why: 'Items with the same value have no fixed order, so pages can skip or repeat them.', fix: 'Add id as a tie-breaker, and put both values in the cursor.' },
  ],
  realWorld: [
    'Endless feeds, where more posts load as you scroll, almost always use cursors.',
    'Search results with page numbers 1, 2, 3 use offsets, because people want to jump to a page.',
    'Stripe\'s API sends 10 items by default and at most 100. It takes a starting_after id as its cursor.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'page-numbers',
      title: 'Warm-Up: Pages by Number',
      brief: 'Write the parts of an offset page, and a check for the sort field. Each job is one or two lines.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: page 1 skips nothing, so `return (page - 1) * limit;`.',
        'Job 2: `const skip = skipFor(page, limit);`. Then `return list.slice(skip, skip + limit);`.',
        'Job 3: `return SORTABLE.includes(field);`.',
      ],
      starterCode: `// 1. How many items come before this page?
//    Page 1 skips 0. Page 3 with a limit of 20 skips 40.
function skipFor(page, limit) {

}

// 2. Give back the items of this page. Use skipFor and slice.
function pageOf(list, page, limit) {

}

// 3. May people sort by this field? Give back true only for
//    the names in the allow-list.
const SORTABLE = ["createdAt", "title"];
function isSortable(field) {

}

const letters = ["a", "b", "c", "d", "e"];
console.log(pageOf(letters, 1, 2));
console.log(pageOf(letters, 3, 2));
console.log(isSortable("password"));
`,
      tests: [
        beCheck('t1', 'Page 1 skips 0 items, and page 3 with a limit of 20 skips 40', 'gave("skipFor(1, 20)", skipFor(1, 20), 0); gave("skipFor(3, 20)", skipFor(3, 20), 40);'),
        beCheck('t2', 'With 2 per page, page 1 is a, b and page 2 is c, d', 'const l = ["a", "b", "c", "d", "e"]; gave("pageOf for page 1", pageOf(l, 1, 2), ["a", "b"]); gave("pageOf for page 2", pageOf(l, 2, 2), ["c", "d"]);'),
        beCheck('t3', 'The last page holds what is left: e', 'gave("pageOf for page 3", pageOf(["a", "b", "c", "d", "e"], 3, 2), ["e"]);'),
        beCheck('t4', '"title" can be sorted by, and "password" cannot', 'gave("isSortable(\\"title\\")", isSortable("title"), true); gave("isSortable(\\"password\\")", isSortable("password"), false);'),
      ],
      solution: `function skipFor(page, limit) {
  return (page - 1) * limit;
}

function pageOf(list, page, limit) {
  const skip = skipFor(page, limit);
  return list.slice(skip, skip + limit);
}

const SORTABLE = ["createdAt", "title"];
function isSortable(field) {
  return SORTABLE.includes(field);
}

const letters = ["a", "b", "c", "d", "e"];
console.log(pageOf(letters, 1, 2));
console.log(pageOf(letters, 3, 2));
console.log(isSortable("password"));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'cursor-page-lab',
      title: 'One Page at a Time',
      brief: 'Write `clampLimit` to turn ?limit= into a safe number, and `pageAfter` to give one cursor page and the next cursor.',
      difficulty: 3,
      xp: 160,
      hints: [
        'In clampLimit, handle undefined and "" first. Then `const n = Number(raw);` and check `Number.isInteger(n) && n >= 1`.',
        'In pageAfter, first keep the right items: `items.filter((note) => after === null || note.id < after)`.',
        'Take the page with `.slice(0, limit)`. There is a next page only when more items were left than fit: `rest.length > limit`.',
        'nextCursor is then the id of the last item on the page: `page[page.length - 1].id`.',
      ],
      starterCode: '// 1. clampLimit(raw): raw is the text from ?limit=, or undefined if it is missing.\n//    - missing (undefined) or empty (""): 20, the default\n//    - not a whole number, or below 1: null (the route will reply 400)\n//    - above 100: 100, the maximum\n//    - otherwise: the number\nfunction clampLimit(raw) {\n  return Number(raw);\n}\n\n// 2. pageAfter(items, after, limit): one page of a feed.\n//    items: notes sorted by id, highest (newest) first.\n//    after: the cursor, the id of the last note already seen, or null for page 1.\n//    Give back { items, nextCursor }:\n//    - only notes with an id below after (all of them when after is null)\n//    - at most limit of them\n//    - nextCursor: the id of the last note on this page,\n//      or null when no more notes come after it\n//    Do not change the items list itself.\nfunction pageAfter(items, after, limit) {\n  return { items: items.slice(0, limit), nextCursor: null };\n}\n\nconst notes = [{ id: 9 }, { id: 8 }, { id: 7 }, { id: 6 }, { id: 5 }];\nconsole.log(clampLimit("abc"));\nconsole.log(pageAfter(notes, null, 2));\nconsole.log(pageAfter(notes, 8, 2));\n',
      tests: [
        beCheck('t1', 'A missing or empty limit gives the default, 20', 'gave("clampLimit(undefined)", clampLimit(undefined), 20); gave("clampLimit(\\"\\")", clampLimit(""), 20);'),
        beCheck('t2', 'Limits from 1 to 100 come back as numbers', 'for (const n of [1, 50, 100]) gave("clampLimit(\\"" + n + "\\")", clampLimit(String(n)), n);'),
        beCheck('t3', 'A limit above 100 becomes 100', 'gave("clampLimit(\\"500\\")", clampLimit("500"), 100);'),
        beCheck('t4', '"abc", "2.5", "0" and "-3" give null', 'for (const raw of ["abc", "2.5", "0", "-3"]) gave("clampLimit(" + show(raw) + ")", clampLimit(raw), null);'),
        pageIs('t5', 'The first page holds the two newest notes, and the cursor is 8', 'null', [9, 8], 8),
        pageIs('t6', 'After cursor 8 come notes 7 and 6, with cursor 6', '8', [7, 6], 6),
        beCheck('t7', 'The last page has a null cursor, even when it is exactly full', 'const ns = [{ id: 9 }, { id: 8 }, { id: 7 }, { id: 6 }, { id: 5 }]; gave("pageAfter with cursor 6", pageAfter(ns, 6, 2), { items: [{ id: 5 }], nextCursor: null }); gave("pageAfter with cursor 7", pageAfter(ns, 7, 2), { items: [{ id: 6 }, { id: 5 }], nextCursor: null });'),
        beCheck('t8', 'Following the cursors visits every note exactly once', 'const ids = [12, 10, 9, 4, 3, 1, 0]; const ns = ids.map((id) => ({ id })); const seen = []; let c = null; for (let i = 0; i < 20; i++) { const r = pageAfter(ns, c, 3); for (const n of r.items) seen.push(n.id); if (r.nextCursor === null) break; c = r.nextCursor; } must(seen.join() === ids.join(), "The notes are " + ids.join(", ") + ". Somebody who pages through them sees: " + seen.join(", ") + ".");'),
        beCheck('t9', 'The items list itself is not changed', 'const ns = [{ id: 3 }, { id: 2 }, { id: 1 }]; pageAfter(ns, null, 2); pageAfter(ns, 3, 1); same("The list after two calls", ns, [{ id: 3 }, { id: 2 }, { id: 1 }]);'),
      ],
      solution: 'function clampLimit(raw) {\n  if (raw === undefined || raw === "") return 20;\n  const n = Number(raw);\n  if (!Number.isInteger(n) || n < 1) return null;\n  if (n > 100) return 100;\n  return n;\n}\n\nfunction pageAfter(items, after, limit) {\n  const rest = items.filter((note) => after === null || note.id < after);\n  const page = rest.slice(0, limit);\n  const more = rest.length > limit;\n  const nextCursor = more ? page[page.length - 1].id : null;\n  return { items: page, nextCursor };\n}\n\nconst notes = [{ id: 9 }, { id: 8 }, { id: 7 }, { id: 6 }, { id: 5 }];\nconsole.log(clampLimit("abc"));\nconsole.log(pageAfter(notes, null, 2));\nconsole.log(pageAfter(notes, 8, 2));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'debug',
      id: 'tie-breaker-bug',
      title: 'The Missing Mug',
      brief: 'A product never shows up when people page through the shop. Read the evidence, find out why, and fix `nextPage`.',
      difficulty: 4,
      xp: 170,
      hints: [
        'Products 1, 2 and 3 all cost 5. Which of them is on page 1, and what does the cursor say?',
        'The filter keeps only products more expensive than the cursor. What about a product with the same price, but a higher id?',
        'Keep a product if its price is higher, OR its price is the same and its id is higher: `p.price > c.price || (p.price === c.price && p.id > c.id)`.',
      ],
      ticket: {
        title: 'SHOP-412: The blue mug never appears in the catalogue',
        reporter: 'Shop owner',
        severity: 'high',
        body: 'We sell six products, sorted by price, cheapest first. When I page through two at a time, I only ever see five. The blue mug (product 3) is missing, but it is in stock and it is not hidden.',
      },
      evidence: [
        { label: 'The products, in their sort order', content: 'id 1  pen          price 5\nid 2  pencil       price 5\nid 3  blue mug     price 5\nid 4  notebook     price 8\nid 5  ruler        price 8\nid 6  lamp         price 12' },
        { label: 'Pages seen with limit 2', content: 'page 1: ids 1, 2   nextCursor { price: 5, id: 2 }\npage 2: ids 4, 5   nextCursor { price: 8, id: 5 }\npage 3: id 6       nextCursor null' },
      ],
      buggyCode: '// products are sorted by price, lowest first. Same price: lower id first.\n// cursor: { price, id } of the last product the client saw, or null for page 1.\nfunction nextPage(products, cursor, limit) {\n  const rest = products.filter((p) => cursor === null || p.price > cursor.price);\n  const page = rest.slice(0, limit);\n  const last = page[page.length - 1];\n  const more = rest.length > limit;\n  return { items: page, nextCursor: more ? { price: last.price, id: last.id } : null };\n}\n',
      tests: [
        seesAll('t1', 'Paging two at a time shows all six products, in order', 2),
        seesAll('t2', 'Paging one at a time also shows all six', 1),
        beCheck('t3', 'After the cursor { price: 5, id: 2 } come products 3, 4, 5 and 6', `const r = nextPage(${SHOP}, { price: 5, id: 2 }, 10); same("The list of ids", r.items.map((p) => p.id), [3, 4, 5, 6]);`),
        beCheck('t4', 'The first page is still products 1 and 2', `const r = nextPage(${SHOP}, null, 2); same("The list of ids", r.items.map((p) => p.id), [1, 2]); same("The next cursor", r.nextCursor, { price: 5, id: 2 });`),
      ],
      rootCause: 'Three products share the price 5. Page 1 ended on product 2, so the cursor said "price 5". The filter then kept only products **more expensive** than 5, which silently dropped product 3: same price, higher id.\n\nThe order was "price, then id", but the filter only looked at the price. The fix compares both, in the same order as the sort: a higher price, or the same price and a higher id. The id is the tie-breaker that makes every position exact.',
      solution: '// products are sorted by price, lowest first. Same price: lower id first.\n// cursor: { price, id } of the last product the client saw, or null for page 1.\nfunction nextPage(products, cursor, limit) {\n  const rest = products.filter((p) =>\n    cursor === null ||\n    p.price > cursor.price ||\n    (p.price === cursor.price && p.id > cursor.id)\n  );\n  const page = rest.slice(0, limit);\n  const last = page[page.length - 1];\n  const more = rest.length > limit;\n  return { items: page, nextCursor: more ? { price: last.price, id: last.id } : null };\n}\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'pagination-check',
      title: 'Page Turner',
      brief: 'Choose page sizes, page styles and sort orders that stay correct.',
      difficulty: 2,
      xp: 110,
      passThreshold: 0.8,
      hints: ['Offset means "skip this many". A cursor means "after this one".', 'An exact order needs a unique field at the end.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'GET /orders sends every order the shop has ever had: 2 million of them. What should change?',
          options: [
            { id: 'a', text: 'Send one page at a time, with a default limit such as 20 and a maximum such as 100.' },
            { id: 'b', text: 'Nothing. The browser can hide the orders it does not need.', feedback: 'The server still gathers and sends all 2 million. Hiding them later does not save that work.' },
            { id: 'c', text: 'Let the client choose any limit it likes.', feedback: 'Then one request with ?limit=2000000 is just as bad. The server needs a maximum.' },
          ],
          correct: ['a'],
          explanation: 'A list route always sends a limited page. The server picks the default and the maximum, not the client.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'With offset pagination, how many notes does this request skip before the page starts?',
          code: 'GET /notes?page=3&limit=20 HTTP/1.1',
          codeLanguage: 'http',
          options: [
            { id: 'a', text: '40' },
            { id: 'b', text: '60', feedback: 'Page 3 starts after pages 1 and 2: that is 2 × 20.' },
            { id: 'c', text: '3', feedback: 'The page number counts pages, not notes.' },
            { id: 'd', text: '20', feedback: 'That would be page 2.' },
          ],
          correct: ['a'],
          explanation: 'Skip (page − 1) × limit = 2 × 20 = 40 notes, then send the next 20.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'In a busy feed, people scroll to page 2 and see the last post of page 1 again. The feed uses ?page= and ?limit=. What is going on?',
          options: [
            { id: 'a', text: 'A new post arrived, pushing every post down one place. Switch to a cursor: "after this id".' },
            { id: 'b', text: 'The limit is too small.', feedback: 'A bigger page would still repeat a post whenever a new one arrives.' },
            { id: 'c', text: 'The browser loaded page 1 twice.', feedback: 'The repeat comes from the server: the skip count now lands one post earlier.' },
          ],
          correct: ['a'],
          explanation: 'Offsets count positions, and new items change every position. A cursor names an item, which does not move.',
        },
        {
          id: 'q4', type: 'choice', style: 'code-reading',
          prompt: 'This route lets the client choose the sort field. What is the danger?',
          code: 'app.get("/users", (req, res) => {\n  res.json(usersSortedBy(req.query.sort));  // the field name goes straight to the query\n});',
          options: [
            { id: 'a', text: 'The client can sort by any field, even a private one, or send text that changes the query. Use an allow-list.' },
            { id: 'b', text: 'There is none. A sort only changes the order.', feedback: 'Sorting by a private field can leak it, and raw text pasted into a query can change what the query does.' },
            { id: 'c', text: 'Query values are numbers, so text fields cannot be chosen.', feedback: 'Query values are always text, and the client can write anything there.' },
          ],
          correct: ['a'],
          explanation: 'Keep a short list such as ["createdAt", "title"]. Refuse anything else with a 400.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept',
          prompt: 'Select ALL the statements about cursor pagination that are true.',
          options: [
            { id: 'a', text: 'It stays correct when new items arrive between pages.' },
            { id: 'b', text: 'It stays fast on very deep pages.' },
            { id: 'c', text: 'The reply carries the cursor for the next page.' },
            { id: 'd', text: 'It lets people jump straight to page 50.', feedback: 'That is offset\'s strength. A cursor only knows "after this one".' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: 'Cursors suit feeds and large lists. Offsets suit pages that people want to jump between.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'Notes are sorted by createdAt only. Fifty notes were imported in the same millisecond. What can go wrong when paging?',
          options: [
            { id: 'a', text: 'Their order is not fixed, so page boundaries can skip or repeat some of them. Add id as a tie-breaker.' },
            { id: 'b', text: 'Nothing. The database keeps them in the order they were imported.', feedback: 'Without a unique field in the sort, the database may return equal rows in any order.' },
            { id: 'c', text: 'The server crashes on equal values.', feedback: 'It does not crash. It quietly gives an order that is not exact.' },
          ],
          correct: ['a'],
          explanation: 'Sort by createdAt, then id. The cursor holds both, so every position is exact.',
        },
      ],
    },
  ],
  masteryRequires: ['cursor-page-lab', 'pagination-check'],
};

/** Lessons keyed by topic id. */
export const beRobustLessons: Record<TopicId, Lesson> = {
  'be.validation': validation,
  'be.error-handling': errorHandling,
  'be.authn': authn,
  'be.authz': authz,
  'be.jwt': jwtLesson,
  'be.pagination': pagination,
};
