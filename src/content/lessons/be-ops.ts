import type { CodeTest, Lesson, TopicId } from '../types';
import { beCheck } from './be-kit';

/**
 * Lessons for: be.file-uploads, be.background-jobs, be.scheduled-jobs, be.rate-limiting, be.logging, be.api-docs.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). Each
 * lesson only uses ideas from its own topic and its prerequisites; `npm test`
 * checks this, and runs every trace and code lab.
 *
 * Prerequisite chains worth knowing while editing:
 * - file-uploads, rate-limiting and logging sit on be.middleware only. Headers,
 *   status-code families, error handling (throw/try), promises, databases and
 *   the word "API" are NOT in that chain: they are avoided or defined as new
 *   words. `Date` is taught later too, so clocks are plain numbers.
 * - background-jobs adds controllers-services and async/await (so promises,
 *   try/catch and throw are known). scheduled-jobs builds on it.
 * - api-docs sits on be.rest-design: "API", "endpoint", REST and status codes
 *   are known, but middleware and validation are not.
 * - The sandbox runs plain JavaScript. Express, multer, queues and schedulers
 *   are modelled with plain objects and functions, and the labs say so.
 */

/* Checks for the labs of this file. Each says in plain words what it found. */

/** Each call (code) gives back exactly this value. */
const gives = (id: string, description: string, ...pairs: [call: string, want: unknown][]): CodeTest =>
  beCheck(id, description, pairs.map(([call, want]) => `gave(${JSON.stringify(call)}, ${call}, ${JSON.stringify(want)});`).join(' '));

/** A call (code) gives back an object with at least these fields. */
const fields = (id: string, description: string, call: string, want: Record<string, unknown>): CodeTest =>
  beCheck(id, description, `const r = ${call}; must(r !== undefined && r !== null, "It gave back " + show(r) + ". Is there a return?"); ${Object.entries(want).map(([k, v]) => `same("The field ${k}", r.${k}, ${JSON.stringify(v)});`).join(' ')}`);

/** The limits of the upload lab (code). */
const RULES = '{ maxBytes: 5000000, types: { "image/png": ".png", "image/jpeg": ".jpg" } }';

/** The queue lab: a job of this type is in the list, after this many tries. */
const jobIn = (list: string, type: string, tries: number) =>
  `const job = ${list}.find((j) => j.type === "${type}"); must(job !== undefined, "There is no ${type} job in the list ${list}."); same("job.attempts of the ${type} job", job.attempts, ${tries});`;

/** matchesCron for moments written as [minute, hour, day, month, weekday]. */
const cronIs = (id: string, description: string, expr: string, ...moments: [at: number[], want: boolean][]): CodeTest =>
  beCheck(id, description, moments.map(([[minute, hour, day, month, weekday], want]) => { const time = JSON.stringify({ minute, hour, day, month, weekday }); return `gave("matchesCron(${expr}) for the time " + show(${time}), matchesCron("${expr}", ${time}), ${want});`; }).join(' '));

/** One bucket (code), and the requests that reach it: [time, let in or not]. */
const allows = (id: string, description: string, bucket: string, ...requests: [now: number, want: boolean][]): CodeTest =>
  beCheck(id, description, `const b = ${bucket}; ${requests.map(([now, want], i) => `gave("Request ${i + 1}, at time ${now}: allow", allow(b, ${now}), ${want});`).join(' ')}`);

/** The logger lab: the line with this index holds these fields. `more` checks the rest, with the line in l. */
const lineHas = (id: string, description: string, index: number, want: Record<string, unknown>, more = ''): CodeTest =>
  beCheck(id, description, `must(lines.length > ${index}, "The log has " + lines.length + " lines, so there is no line ${index + 1} yet."); const l = JSON.parse(lines[${index}]); ${Object.entries(want).map(([k, v]) => `same("The field ${k} in line ${index + 1}", l.${k}, ${JSON.stringify(v)});`).join(' ')} ${more}`);

/* Schemas (code) for the schema lab. */
const NOTE = '{ type: "object", required: ["id", "text"], properties: { id: { type: "integer" }, text: { type: "string" } } }';
const PINNED = '{ type: "object", required: ["id"], properties: { id: { type: "integer" }, pinned: { type: "boolean" } } }';
const INTEGERS = '{ type: "array", items: { type: "integer" } }';
const NOTE_PAGE = `{ type: "object", required: ["notes"], properties: { notes: { type: "array", items: ${NOTE} } } }`;

/** matchesSchema(value, schema) for several values (code). */
const matches = (id: string, description: string, ...cases: [value: string, schema: string, want: boolean][]): CodeTest =>
  beCheck(id, description, cases.map(([value, schema, want]) => `{ const schema = ${schema}; gave("For the value " + show(${value}) + " and a schema of type " + schema.type + ", matchesSchema", matchesSchema(${value}, schema), ${want}); }`).join(' '));

/* ================================================================== */
/* be.file-uploads                                                      */
/* ================================================================== */

const fileUploads: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Explain how a browser sends a file to a server as multipart/form-data, and why express.json() cannot read it.' },
    { id: 'o2', text: 'Choose limits for an upload, and the status code to send when an upload breaks them.' },
    { id: 'o3', text: 'Decide where an uploaded file goes, what name it gets, and what the server records about it.' },
    { id: 'o4', text: 'Fix upload code that trusts the file name or keeps a whole file in memory.' },
  ],
  newTerms: [
    { term: 'multipart/form-data', plain: 'The body format a browser uses to send a form that holds files. The body is cut into parts, one for each form field.', concept: 'file-upload' },
    { term: 'header', plain: 'A Name: value line at the top of a request, a response or a part, that describes the message. Content-Length: 48213 is one.', concept: 'headers' },
    { term: 'Content-Type', plain: 'The header that says what kind of data follows, such as image/png for a picture or application/json for JSON.' },
    { term: 'multer', plain: 'A popular Express middleware that reads multipart/form-data requests. It saves each file and tells your handler about it in req.file.', concept: 'file-upload' },
    { term: 'stream', plain: 'Data handled piece by piece as it arrives, instead of all at once. Streaming lets a server pass on a huge file while holding only a small piece.' },
    { term: 'proxy', plain: 'A server that stands in front of your app and passes each request on to it. It can turn away a request before your app sees it.', concept: 'reverse-proxy' },
    { term: 'storage key', plain: 'The name your app gives a stored file, such as 7c9e41d2.png. You use it to find the file again.' },
    { term: 'database', plain: 'A program that stores an app\'s data safely, so it can be found again later. It keeps data in tables of rows.', concept: 'database' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'An upload is like a parcel arriving at a depot',
      intro: 'A parcel depot takes in boxes from strangers all day. A careful depot follows the same few rules for every box. A server that accepts files should too.',
      pairs: [
        { icon: '🚚', everyday: 'Boxes come in on a moving belt, one at a time', idea: 'The file arrives as a [[stream]] of small pieces' },
        { icon: '📏', everyday: 'Boxes that are too big are refused at the door', idea: 'Size limits stop a huge file early, with status 413' },
        { icon: '🏷️', everyday: 'The depot sticks on its own label, and ignores the sender\'s scribbles', idea: 'Your app gives the file a new [[storage key]]. It never trusts the name the user sent' },
        { icon: '📦', everyday: 'Parcels go to the back warehouse, not the shop window', idea: 'Files go to private storage, not to a folder the whole world can open' },
        { icon: '📒', everyday: 'Each parcel is written in the ledger: whose, how big, where', idea: 'A [[database]] row records the owner, size, type and storage key' },
      ],
      limits: 'A depot worker can open a box and look inside. A server cannot easily tell what a file really holds. Checking that comes in a later lesson on secure uploads.',
    },
    {
      kind: 'text',
      heading: 'How a file travels',
      body: 'Picture a sign-up page with a profile picture field. JSON is a text format, but a picture is raw bytes. So forms send files in a different body format: **[[multipart/form-data]]**.\n\nThe browser cuts the body into parts, one for each form field. A special boundary line separates the parts. Each part starts with a few [[header]] lines: the field name, and for a file, its file name and [[Content-Type]].\n\nA form only does this when it asks for it, with `enctype="multipart/form-data"`. Without that setting, the browser sends just the file\'s name, and no bytes.',
    },
    {
      kind: 'code',
      heading: 'The form on the page',
      language: 'html',
      code: `<form method="post" action="/avatars" enctype="multipart/form-data">
  <input type="text" name="nickname">
  <input type="file" name="avatar">
  <button>Save</button>
</form>`,
      caption: 'Two fields and a button. `type="file"` lets the user choose a file. `enctype` says how to pack the form. The names, nickname and avatar, come back in the request below.',
    },
    {
      kind: 'code',
      heading: 'What the request looks like',
      language: 'http',
      code: 'POST /avatars HTTP/1.1\nContent-Type: multipart/form-data; boundary=X42\nContent-Length: 48213\n\n--X42\nContent-Disposition: form-data; name="nickname"\n\nAda\n--X42\nContent-Disposition: form-data; name="avatar"; filename="me.png"\nContent-Type: image/png\n\n(48 000 bytes of picture)\n--X42--',
      caption: 'Two parts: a short text field, then the file. Each part has its own headers. The boundary X42 marks where one part ends, and --X42-- marks the end of the body.',
    },
    {
      kind: 'text',
      heading: 'Reading it in Express',
      body: '`express.json()` only reads JSON bodies. It skips a multipart body, so the file never shows up in your handler.\n\nYou need a parser made for multipart. The most common one is **[[multer]]**. It is middleware: you put it in front of the route that receives files. It reads the parts, saves the file, and puts the details in `req.file`.',
    },
    {
      kind: 'code',
      heading: 'One upload route with multer',
      language: 'js',
      code: 'const multer = require("multer");\nconst upload = multer({\n  dest: "/srv/uploads",                        // a private folder, never a public one\n  limits: { fileSize: 5_000_000, files: 1 },   // at most 5 MB, and one file\n});\n\napp.post("/avatars", upload.single("avatar"), (req, res) => {\n  // req.file holds: originalname, mimetype, size, path and more\n  res.status(201).json({ size: req.file.size });\n});',
      caption: '`upload.single("avatar")` reads one file from the field named avatar. With `dest`, multer gives the saved file a random name of its own. `5_000_000` is just 5000000, with underscores to make it easier to read.',
    },
    {
      kind: 'text',
      heading: 'Stream it, do not hold it',
      body: 'A file arrives in small pieces over the connection. There are two ways to deal with them.\n\n- **Hold it:** collect every piece in memory, then save the whole file. Ten people sending a 500 MB video at once would need 5 GB of memory. The server runs out and stops.\n- **[[stream|Stream]] it:** write each piece to disk, or to file storage, as soon as it arrives. Memory use stays small, however big the file is.\n\nMulter with `dest` streams to disk. Multer\'s memory storage holds the whole file, so keep that for small files only.',
    },
    {
      kind: 'trace',
      heading: 'Hold or stream: count the memory',
      intro: 'A small model. A file of 48 KB arrives in three pieces of 16 KB. One KB is about a thousand bytes, and one MB is about a million.',
      code: `const pieces = [16, 16, 16];
let memory = 0;
for (const piece of pieces) {
  memory = memory + piece;
}
console.log("Hold it:", memory, "KB in memory");

let disk = 0;
for (const piece of pieces) {
  memory = piece;
  disk = disk + piece;
}
console.log("Stream it:", memory, "KB in memory,", disk, "KB on disk");`,
      steps: [
        { line: 1, say: 'The sizes of the three pieces, in KB.', vars: { pieces: '[16, 16, 16]' } },
        { line: 2, say: 'Nothing has arrived, so no memory is used yet.', vars: { pieces: '[16, 16, 16]', memory: '0' } },
        { line: 4, say: 'The first way: keep every piece. After the first one, 16 KB are held.', vars: { pieces: '[16, 16, 16]', memory: '16', piece: '16' } },
        { line: 4, say: 'After all three pieces, the whole file sits in memory.', vars: { pieces: '[16, 16, 16]', memory: '48', piece: '16' } },
        { line: 6, say: 'For a film of 2000 MB, this number would be 2000 MB.', vars: { pieces: '[16, 16, 16]', memory: '48' }, out: 'Hold it: 48 KB in memory' },
        { line: 10, say: 'The second way: each new piece takes the place of the last one.', vars: { pieces: '[16, 16, 16]', memory: '16', disk: '0', piece: '16' } },
        { line: 11, say: 'The piece goes to disk at once, so nobody has to remember it.', vars: { pieces: '[16, 16, 16]', memory: '16', disk: '16', piece: '16' } },
        { line: 11, say: 'After three pieces, the whole file is on disk.', vars: { pieces: '[16, 16, 16]', memory: '16', disk: '48', piece: '16' } },
        { line: 13, say: 'Memory never went above one piece. That stays true for a file of any size.', vars: { pieces: '[16, 16, 16]', memory: '16', disk: '48' }, out: 'Stream it: 16 KB in memory, 48 KB on disk' },
      ],
    },
    {
      kind: 'text',
      heading: 'Set limits, and refuse early',
      body: 'Without limits, anyone can send you a 50 GB file and fill your disk. Decide the most you accept:\n\n- the largest size of one file;\n- how many files one request may carry;\n- how many plain fields it may have.\n\nMulter stops reading as soon as a file passes `fileSize`, and reports an error. Your app turns that into the answer **413 Content Too Large**. Its older name is Payload Too Large.\n\nAn empty file, of 0 bytes, is no use either. Answer **400 Bad Request**: something is wrong with the request.\n\nMany apps also have a [[proxy]] in front of them, with its own size limit. It refuses an oversized body before your app spends any work on it.',
    },
    {
      kind: 'pipeline',
      heading: 'One upload, stage by stage',
      intro: 'Follow one profile picture from the browser to storage.',
      stages: [
        { name: 'The browser packs the form', detail: 'The body becomes multipart/form-data. The picture is one part, with its own headers.', view: '--X42\nname="avatar"; filename="me.png"\nContent-Type: image/png\n(bytes…)\n--X42--' },
        { name: 'The proxy checks the size', detail: 'The [[proxy]] reads Content-Length: 48213. That is under its 10 MB limit, so it passes the request on.', view: 'Content-Length: 48213\nlimit 10 MB  → pass' },
        { name: 'Multer streams the file', detail: 'Pieces arrive one after another. Multer writes each one to a private folder, and counts the bytes as it goes.', view: 'piece 1 → disk   16 KB\npiece 2 → disk   32 KB\npiece 3 → disk   48 KB  (under 5 MB)' },
        { name: 'Your handler checks it', detail: 'Multer gives your handler `req.file`. You check the type the browser declared against your own list.', view: 'mimetype  image/png   allowed\nsize      48213       under 5 MB' },
        { name: 'It gets a new name', detail: 'You make a random id, and add the ending that belongs to the type. The name me.png is kept only for showing to the user.', view: 'me.png  →  7c9e41d2.png' },
        { name: 'Store it, then record it', detail: 'Move the file into file storage. Then add a row to the [[database]] that says whose it is and where it went.', view: 'owner 7 · size 48213 · type image/png · key 7c9e41d2.png' },
        { name: 'Answer', detail: 'Reply 201 Created with the new file\'s id. Had a check failed, you would have answered with an error status instead.', view: '201 Created\n{ "id": 88 }' },
      ],
    },
    {
      kind: 'text',
      heading: 'Never trust the name or the type',
      body: 'The user\'s computer writes the file name and the Content-Type. An attacker can write anything there.\n\n- A name such as `../../server.js` can point outside your upload folder. In a path, `..` means "one folder up".\n- A name such as `invoice.pdf.exe` pretends to be something it is not.\n- Two users who both send `photo.jpg` would overwrite each other.\n\nSo make your own name: a long random id. Add the ending from **your own** list of allowed types, never from the user\'s name.\n\nThe declared type is only a claim. Check it against your list, and refuse anything else with **415 Unsupported Media Type**. Checking what a file really contains comes in a later lesson.',
    },
    {
      kind: 'code',
      heading: 'Your own list of types',
      language: 'js',
      code: `// The types you accept, each with the ending you give it
const types = { "image/png": ".png", "image/jpeg": ".jpg" };

const ending = types["image/png"];
console.log(ending);                     // .png
console.log("7c9e41d2" + ending);        // 7c9e41d2.png

const other = types["video/mp4"];
console.log(other);                      // undefined: not on the list
console.log(other === undefined);        // true, so answer 415`,
      caption: 'One small object does two jobs. It says which types are allowed, and which ending each one gets. Square brackets look up a name that holds characters such as `/`.',
    },
    {
      kind: 'text',
      heading: 'Where the file goes, and what you record',
      body: 'Keep uploads out of the folder your server shows to the world. Otherwise someone could upload a web page with a script in it, and your own site would serve it. Use a private folder, a separate disk, or a file storage service.\n\nThen record the file in your [[database]]: its id, its owner, its size, its type, its [[storage key]] and when it arrived. Keep the original name too, but only to show it back to the user.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Never save a file under the name the user sent',
      body: 'Code like `"uploads/" + req.file.originalname` is the most common upload mistake. One name with ../ in it can write outside the folder. Two equal names overwrite each other. Always save under a random id that your own code made.',
    },
    {
      kind: 'summary',
      points: [
        'Browsers send files as multipart/form-data. Express needs a multipart parser, such as multer, to read them.',
        'Stream each piece to disk or storage as it arrives. Holding whole files in memory can stop the server.',
        'Set limits on size and number of files. Refuse early, with 413 for too big and 415 for a type you do not accept.',
        'Never trust the file name or the declared type. Save under your own random id, with an ending from your own list.',
        'Keep files out of public folders, and record each one in the database: owner, size, type and storage key.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Saving the file as "uploads/" + the name the user sent.', why: 'A name with ../ in it can escape the folder, and two equal names overwrite each other.', fix: 'Save under a random id. Pick the ending from your own list of allowed types.' },
    { mistake: 'Keeping every upload in memory, for example with multer\'s memory storage, for big files.', why: 'A few large uploads at once can use up all the memory, and the server stops.', fix: 'Stream to disk or to file storage. Keep memory storage for small files only.' },
    { mistake: 'Forgetting enctype="multipart/form-data" on the form.', why: 'The browser then sends only the file\'s name, not its bytes, so req.file is missing.', fix: 'Set the form\'s enctype to multipart/form-data whenever it has a file field.' },
  ],
  realWorld: [
    'Profile pictures, invoices and spreadsheet imports all arrive as multipart/form-data.',
    'Proxies often have their own size limit. nginx, a common proxy, refuses bodies over 1 MB unless you raise its limit.',
    'Sites for huge files, such as videos, send them in small pieces. A broken connection then resumes, instead of starting again. Browsers can also show upload progress.',
  ],
  activities: [
    {
      kind: 'order',
      id: 'upload-order',
      title: 'Follow the Parcel',
      brief: 'Drag the stages of one upload into the order they happen, from the browser to the reply.',
      difficulty: 2,
      xp: 100,
      hints: [
        'The proxy stands in front of your app, so it sees the request first.',
        'You can only check the type and pick a name once the parser has read the file.',
        'Record the file only after it is safely stored.',
      ],
      items: [
        { id: 'pack', label: 'The browser packs the form as multipart/form-data', detail: 'One part for each field' },
        { id: 'proxy', label: 'The proxy checks the total size', detail: 'It can refuse with 413 straight away' },
        { id: 'stream', label: 'Multer streams the file to a private folder', detail: 'It counts the bytes as they arrive' },
        { id: 'check', label: 'Your handler checks the type against your list', detail: 'Not on the list: 415' },
        { id: 'name', label: 'Your code gives the file a new random name' },
        { id: 'store', label: 'The file moves into file storage' },
        { id: 'record', label: 'A database row records owner, size, type and storage key' },
        { id: 'reply', label: 'The server replies 201 Created with the file\'s id' },
      ],
      orderingRules: [
        { before: 'pack', after: 'proxy', reason: 'Nothing can be checked before the browser has sent it.' },
        { before: 'proxy', after: 'stream', reason: 'The proxy stands in front of your app, so it sees the request before multer does.' },
        { before: 'stream', after: 'check', reason: 'Your handler runs after multer has read the file and filled in req.file.' },
        { before: 'check', after: 'name', reason: 'There is no point naming a file you are about to refuse.' },
        { before: 'name', after: 'store', reason: 'The file is stored under its new name, so the name comes first.' },
        { before: 'store', after: 'record', reason: 'Record the file only once it is stored, so the row never points at a missing file.' },
        { before: 'record', after: 'reply', reason: 'Reply once everything is saved, so the id you send back really works.' },
      ],
    },
    {
      kind: 'code',
      id: 'two-habits',
      title: 'Warm-Up: Repair Two Bad Habits',
      brief: 'This upload code runs, but it has the two classic mistakes. Repair one line in the first job, and the loop in the second. It is a model: `save` stands for writing to disk.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: the name must not use `file.originalName` at all. Join `id` and `ending` with `+`.',
        'Job 2: call `save` inside the loop, once for each piece. Then nothing has to be collected.',
        'Job 2, complete: the loop holds just `save(piece);`. The variable `all` and the last `save(all)` can go.',
      ],
      starterCode: `// 1. This name trusts the user. Repair it:
//    give back the id, followed by the ending, such as "a1.png".
function storedName(file, id, ending) {
  return file.originalName;
}

// 2. This code collects the whole file in memory first.
//    Repair it: save each piece as soon as it arrives.
function receive(pieces, save) {
  let all = "";
  for (const piece of pieces) {
    all = all + piece;
  }
  save(all);
}

// Try it:
console.log(storedName({ originalName: "../../server.js" }, "a1", ".png"));
receive(["first ", "second ", "third"], (piece) => console.log("to disk:", piece));
`,
      tests: [
        gives('t1', 'The stored name is the id and the ending', ['storedName({ originalName: "me.png" }, "a1", ".png")', 'a1.png']),
        beCheck('t2', 'A dangerous name from the user changes nothing', 'const got = storedName({ originalName: "../../server.js" }, "b2", ".jpg"); must(!String(got).includes("server"), "The name still uses what the user sent: " + got); same("The name", got, "b2.jpg");'),
        beCheck('t3', 'Three pieces are saved one by one', 'const saved = []; receive(["a", "b", "c"], (p) => saved.push(p)); must(saved.length > 0, "save was never called."); must(saved.length !== 1, "save was called once, with the whole file: " + show(saved[0]) + "."); same("The list of saved pieces", saved, ["a", "b", "c"]);'),
      ],
      solution: `function storedName(file, id, ending) {
  return id + ending;
}

function receive(pieces, save) {
  for (const piece of pieces) {
    save(piece);
  }
}

console.log(storedName({ originalName: "../../server.js" }, "a1", ".png"));
receive(["first ", "second ", "third"], (piece) => console.log("to disk:", piece));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'accept-upload',
      title: 'The Depot Door',
      brief: 'Write `acceptUpload(file, rules, newId)`: the checks an upload handler makes before it keeps a file. It gives back a decision, and a safe new name.',
      difficulty: 2,
      xp: 140,
      hints: [
        'Check in the order the comments give: empty, then too big, then the type.',
        '`rules.types[file.type]` gives the ending, such as ".png". For a type that is not on the list, it gives undefined.',
        'The name is `newId + ending`. `file.originalName` is never used in it.',
      ],
      starterCode: '// A small model of the checks an upload handler makes.\n// file:  what the parser tells you, such as\n//        { originalName: "me.png", type: "image/png", size: 48213 }\n// rules: your own limits, such as\n//        { maxBytes: 5000000, types: { "image/png": ".png", "image/jpeg": ".jpg" } }\n// newId: a fresh random id for this file, such as "7c9e41d2"\n//\n// acceptUpload(file, rules, newId) gives back a decision object:\n// 1. If file.size is 0, give back { ok: false, status: 400 }.\n// 2. If file.size is more than rules.maxBytes, give back { ok: false, status: 413 }.\n// 3. Look up the ending for file.type in rules.types.\n//    If there is none, give back { ok: false, status: 415 }.\n// 4. Otherwise give back { ok: true, status: 201, name: newId + ending }.\n//    Never use file.originalName in the name.\nfunction acceptUpload(file, rules, newId) {\n  // your code here\n}\n\nconst rules = { maxBytes: 5000000, types: { "image/png": ".png", "image/jpeg": ".jpg" } };\nconsole.log(acceptUpload({ originalName: "me.png", type: "image/png", size: 48213 }, rules, "7c9e41d2"));\nconsole.log(acceptUpload({ originalName: "film.mp4", type: "video/mp4", size: 900000000 }, rules, "0b3f"));\n',
      tests: [
        fields('t1', 'A small PNG is accepted with status 201 and the name id + ".png"', `acceptUpload({ originalName: "me.png", type: "image/png", size: 48213 }, ${RULES}, "a1")`, { ok: true, status: 201, name: 'a1.png' }),
        fields('t2', 'The new name never uses the name the user sent', `acceptUpload({ originalName: "../../server.js", type: "image/png", size: 100 }, ${RULES}, "b2")`, { ok: true, name: 'b2.png' }),
        fields('t3', 'The ending comes from your own list, not from the user\'s file name', `acceptUpload({ originalName: "cat.png", type: "image/jpeg", size: 100 }, ${RULES}, "c3")`, { name: 'c3.jpg' }),
        fields('t4', 'A file over the limit is refused with 413', `acceptUpload({ originalName: "big.png", type: "image/png", size: 5000001 }, ${RULES}, "d4")`, { ok: false, status: 413 }),
        fields('t5', 'A file exactly at the limit is accepted', `acceptUpload({ originalName: "edge.png", type: "image/png", size: 5000000 }, ${RULES}, "e5")`, { ok: true }),
        fields('t6', 'A type that is not on your list is refused with 415', `acceptUpload({ originalName: "setup.exe", type: "application/x-msdownload", size: 100 }, ${RULES}, "f6")`, { ok: false, status: 415 }),
        fields('t7', 'An empty file is refused with 400', `acceptUpload({ originalName: "empty.png", type: "image/png", size: 0 }, ${RULES}, "g7")`, { ok: false, status: 400 }),
        fields('t8', 'A file that is too big AND the wrong type gets 413, because size is checked first', `acceptUpload({ originalName: "x.exe", type: "application/x-msdownload", size: 9000000 }, ${RULES}, "h8")`, { status: 413 }),
      ],
      solution: 'function acceptUpload(file, rules, newId) {\n  if (file.size === 0) {\n    return { ok: false, status: 400 };\n  }\n  if (file.size > rules.maxBytes) {\n    return { ok: false, status: 413 };\n  }\n  const ending = rules.types[file.type];\n  if (ending === undefined) {\n    return { ok: false, status: 415 };\n  }\n  return { ok: true, status: 201, name: newId + ending };\n}\n\nconst rules = { maxBytes: 5000000, types: { "image/png": ".png", "image/jpeg": ".jpg" } };\nconsole.log(acceptUpload({ originalName: "me.png", type: "image/png", size: 48213 }, rules, "7c9e41d2"));\nconsole.log(acceptUpload({ originalName: "film.mp4", type: "video/mp4", size: 900000000 }, rules, "0b3f"));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'uploads-check',
      title: 'Depot Inspector',
      brief: 'Decide how a server should receive, check and keep uploaded files.',
      difficulty: 2,
      xp: 110,
      passThreshold: 0.8,
      hints: ['The browser and the user write the file name and the declared type. Treat both as claims.', 'Too big is 413. A type you do not accept is 415.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'An Express app uses only `express.json()`. A form sends a profile picture as multipart/form-data. In the handler, `req.file` is undefined. Why?',
          options: [
            { id: 'a', text: 'express.json() only reads JSON bodies. A multipart body needs its own parser, such as multer.' },
            { id: 'b', text: 'The picture is too big for JSON.', feedback: 'Size is not the problem. express.json() skips any body that is not JSON.' },
            { id: 'c', text: 'Files can only be sent with GET.', feedback: 'Files are sent in a request body, usually with POST.' },
            { id: 'd', text: 'req.file only works after the server restarts.', feedback: 'Nothing fills in req.file until a multipart parser such as multer runs.' },
          ],
          correct: ['a'],
          explanation: 'Each body parser reads one format. Multipart bodies need a multipart parser in front of the route.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'Ten users each upload a 400 MB video at the same moment. The server keeps every upload in memory until it is complete. What is the risk, and the fix?',
          options: [
            { id: 'a', text: 'It needs about 4 GB of memory at once and may run out. Stream each piece to disk or storage instead.' },
            { id: 'b', text: 'No risk: memory is faster than disk.', feedback: 'Faster, but much smaller. Ten big files at once can use it all up.' },
            { id: 'c', text: 'The videos arrive in the wrong order.', feedback: 'The connection keeps the pieces in order. The problem is how much is held at once.' },
          ],
          correct: ['a'],
          explanation: 'Holding whole files multiplies memory by the number of uploads. Streaming keeps only a small piece of each file in memory.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'Your limit is 5 MB. A user sends a 12 MB picture. Which status code should the server answer with?',
          options: [
            { id: 'a', text: '413 Content Too Large' },
            { id: 'b', text: '415 Unsupported Media Type', feedback: '415 is for a type you do not accept. A picture is fine here; its size is the problem.' },
            { id: 'c', text: '404 Not Found', feedback: 'The route exists. The body is simply too large.' },
            { id: 'd', text: '201 Created, then delete it later', feedback: 'Refuse early. Storing it first wastes disk and work.' },
          ],
          correct: ['a'],
          explanation: '413 says the body is larger than the server accepts. 415 is for a type the server does not accept.',
        },
        {
          id: 'q4', type: 'choice', style: 'code-reading',
          prompt: 'A handler saves each upload like this. Select ALL the problems.',
          code: 'const where = "uploads/" + req.file.originalname;',
          options: [
            { id: 'a', text: 'A name such as ../../server.js can point outside the uploads folder.' },
            { id: 'b', text: 'Two users who both send photo.jpg overwrite each other.' },
            { id: 'c', text: 'A name such as invoice.pdf.exe can pretend to be a harmless file.' },
            { id: 'd', text: 'File names cannot contain dots, so this always fails.', feedback: 'Dots are allowed in names. The problem is that the user chooses the name.' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: 'The user controls originalname. Save under a random id made by your own code, with an ending from your own list.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept',
          prompt: 'An uploaded part says `Content-Type: image/png`. What does that tell you?',
          options: [
            { id: 'a', text: 'Only that the sender claims it is a PNG. The user\'s side wrote that header, and it can say anything.' },
            { id: 'b', text: 'That it is certainly a PNG picture.', feedback: 'The browser, or an attacker, writes this header. It is a claim, not a proof.' },
            { id: 'c', text: 'That the server has already checked it.', feedback: 'The header arrives with the request. Nothing has been checked yet.' },
          ],
          correct: ['a'],
          explanation: 'Check the declared type against your own list, but treat it as a claim. Checking what the file really holds comes later.',
        },
        {
          id: 'q6', type: 'fill', style: 'fill-gap',
          prompt: 'Fill the gap so the form sends the file\'s bytes, not just its name.',
          code: '<form method="post" action="/avatars" enctype="____">',
          codeLanguage: 'text',
          accept: ['multipart/form-data'],
          explanation: 'A form with a file field needs enctype="multipart/form-data". Otherwise only the file name is sent.',
        },
      ],
    },
  ],
  masteryRequires: ['accept-upload', 'uploads-check'],
};

/* ================================================================== */
/* be.background-jobs                                                   */
/* ================================================================== */

const backgroundJobs: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Explain why slow work should leave the request, and which status code to answer with.' },
    { id: 'o2', text: 'Follow a job from the web server, through a queue, to a worker, including a failed try.' },
    { id: 'o3', text: 'Build a small job queue with retries, a try limit and a list of failed jobs.' },
    { id: 'o4', text: 'Explain why a job may run twice, and how to make that harmless.' },
  ],
  newTerms: [
    { term: 'background job', plain: 'Slow work the server does later, outside the request, so the user does not wait for it. Sending an email is a typical one.', concept: 'background-jobs' },
    { term: 'job queue', plain: 'A list of background jobs waiting to run. The web server adds jobs at the end. Workers take them from the front.', concept: 'background-jobs' },
    { term: 'worker', plain: 'A separate program whose only task is to take jobs from the queue and run them, one after another.', concept: 'background-jobs' },
    { term: '202 Accepted', plain: 'A status code that means: your request has been accepted, but the work is not finished yet.' },
    { term: 'retry', plain: 'Running a failed job again, in case the problem was short-lived, such as a mail service that was busy for a moment.' },
    { term: 'Redis', plain: 'A very fast program that keeps data in memory and shares it with many other programs. Many job queues keep their jobs in it.' },
    { term: 'BullMQ', plain: 'A popular job queue library for Node.js. It keeps its jobs in Redis.', concept: 'bullmq' },
    { term: 'database', plain: 'A program that stores an app\'s data safely, so it can be found again later. It keeps data in tables of rows.', concept: 'database' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A background job is like a dry cleaner\'s ticket',
      intro: 'At a dry cleaner you do not wait while they clean your shirt. You hand it in, get a ticket and leave. Background jobs work the same way.',
      pairs: [
        { icon: '👔', everyday: 'You hand your shirt in at the counter', idea: 'A request reaches the server' },
        { icon: '🎫', everyday: 'You get a ticket straight away, and walk out', idea: 'The server answers at once, with a job id if you need one' },
        { icon: '📥', everyday: 'The shirt goes into a pile of waiting work', idea: 'The job goes into a [[job queue]]' },
        { icon: '🔧', everyday: 'Staff in the back clean the shirts one by one', idea: '[[worker|Workers]] take jobs from the queue and run them' },
        { icon: '📋', everyday: 'With your ticket you can ask: is it ready yet?', idea: 'The job id lets the client ask for the job\'s status' },
      ],
      limits: 'A dry cleaner rarely loses a shirt. A computer job can fail half-way, or run twice after a crash. You must write your jobs so that both are safe.',
    },
    {
      kind: 'text',
      heading: 'Why the user should not wait',
      body: 'Some work is slow. Sending an email can take a few seconds. Resizing a photo or building a big report can take minutes.\n\nIf the route handler does that work itself, the user stares at a spinner. If the mail service is slow, the whole request may give up half-way.\n\nMost of this work does not have to finish before you answer. The user only needs to know that it will happen.',
    },
    {
      kind: 'text',
      heading: 'Hand it over, then answer',
      body: 'Instead, the handler writes a short note: a **[[background job]]**, such as "send the welcome email to user 7". It adds the job to a **[[job queue]]**, and answers straight away.\n\nA separate program, a **[[worker]]**, takes jobs from the queue and runs them. When the queue gets long, you can start more workers.\n\nWhich status code? If the request created something, such as an account, answer 201 Created. The email is just a side job. If the request asked for the slow work itself, such as "build my report", answer **[[202 Accepted]]**. Send back the job\'s id, so the client can ask how it is going.',
    },
    {
      kind: 'trace',
      heading: 'A queue is a list with two ends',
      intro: 'In this small model, the queue is an array. New jobs join at the end, and work is taken from the front.',
      code: `const queue = [];
queue.push("email to Ada");
queue.push("resize photo 5");
console.log(queue.length);
const job = queue.shift();
console.log(job);
console.log(queue);`,
      steps: [
        { line: 1, say: 'No jobs are waiting.', vars: { queue: '[]' } },
        { line: 2, say: '`push` adds a job at the END of the list.', vars: { queue: '["email to Ada"]' } },
        { line: 3, say: 'The next job lines up behind it.', vars: { queue: '["email to Ada", "resize photo 5"]' } },
        { line: 4, say: 'Two jobs are waiting. The web server is done with them, and has answered already.', vars: { queue: '["email to Ada", "resize photo 5"]' }, out: '2' },
        { line: 5, say: '`shift` takes the FIRST item out of the list, and gives it back. A worker does this.', vars: { queue: '["resize photo 5"]', job: '"email to Ada"' } },
        { line: 6, say: 'The worker got the job that had waited longest.', vars: { queue: '["resize photo 5"]', job: '"email to Ada"' }, out: 'email to Ada' },
        { line: 7, say: 'The other job is now at the front.', vars: { queue: '["resize photo 5"]', job: '"email to Ada"' }, out: '[ "resize photo 5" ]' },
      ],
    },
    {
      kind: 'code',
      heading: 'The handler only adds a job',
      language: 'js',
      code: 'app.post("/signup", async (req, res) => {\n  const user = await users.create(req.body);              // the quick part: save the account\n  await emailQueue.add("welcome", { userId: user.id });   // a note for later: just the id\n  res.status(201).json({ id: user.id });                  // answer now; the email comes later\n});',
      caption: '`emailQueue` is a queue from a library such as [[BullMQ]]. The job holds only the user\'s id. The worker looks up the latest details when it runs.',
    },
    {
      kind: 'sequence',
      heading: 'One job, from request to done',
      intro: 'Follow a welcome email through the queue. The first try fails.',
      lanes: [
        { id: 'browser', label: 'Browser', icon: '🖥️', sub: 'the new user' },
        { id: 'server', label: 'Web server', icon: '🗄️', sub: 'answers requests' },
        { id: 'queue', label: 'Job queue', icon: '📥', sub: 'jobs waiting' },
        { id: 'worker', label: 'Worker', icon: '⚙️', sub: 'runs jobs' },
        { id: 'mail', label: 'Mail service', icon: '📬', sub: 'sends emails' },
      ],
      steps: [
        { from: 'browser', to: 'server', label: 'POST /signup', note: 'Someone signs up.' },
        { from: 'server', label: 'Saves the account', note: 'The quick part happens inside the request.' },
        { from: 'server', to: 'queue', label: 'add job 31: welcome, user 7', note: 'The slow part becomes a job. It holds only the user\'s id.' },
        { from: 'server', to: 'browser', label: '201 Created', note: 'The answer goes back in a few milliseconds. The user carries on.', tone: 'good' },
        { from: 'queue', to: 'worker', label: 'job 31 (try 1 of 3)', note: 'A free worker takes the oldest waiting job.' },
        { from: 'worker', to: 'mail', label: 'send welcome email', note: 'The worker does the slow work.' },
        { from: 'mail', to: 'worker', label: 'busy, try later', note: 'The mail service is overloaded for a moment. This try fails.', tone: 'bad' },
        { from: 'worker', to: 'queue', label: 'job 31 failed, retry later', note: 'The job has tries left, so it goes back into the queue. It waits a little before the next try.' },
        { from: 'queue', to: 'worker', label: 'job 31 (try 2 of 3)', note: 'Later, a worker takes the job again.' },
        { from: 'worker', to: 'mail', label: 'send welcome email', note: 'The same work, a second time.' },
        { from: 'mail', to: 'worker', label: 'sent', note: 'This time it works.', tone: 'good' },
        { from: 'worker', to: 'queue', label: 'job 31 completed', note: 'The job is marked completed, so nobody runs it again.', tone: 'good' },
      ],
    },
    {
      kind: 'code',
      heading: 'How a worker finds the right function',
      language: 'js',
      code: `// One function for each type of job
const handlers = {
  email: async (data) => console.log("send a mail to", data.to),
  resize: async (data) => console.log("resize photo", data.photoId),
};

async function work(job) {
  await handlers[job.type](job.data);   // look it up by name, then call it
}

work({ id: 31, type: "email", data: { to: "ada@example.com" } });`,
      caption: 'Read the line with `await` in parts. `job.type` is "email". `handlers["email"]` is the function with that name. `(job.data)` calls it and hands over the details.',
    },
    {
      kind: 'text',
      heading: 'Jobs fail: plan for it',
      body: '- **[[retry|Retry]], with a limit.** Many failures are short-lived. Try again after a pause, and make each pause longer than the one before. Stop after a few tries, such as 3 or 5.\n- **Keep the jobs that keep failing.** After the last try, move the job to a list of failed jobs, with its error message. A person can look, fix the cause and run it again.\n- **Show the status.** A job is waiting, active, completed or failed. Keep that, so a page such as GET /reports/17 can say "still working".',
    },
    {
      kind: 'code',
      heading: 'One try, and what happens when it fails',
      language: 'js',
      code: `async function tryOnce(job, doWork) {
  job.attempts = job.attempts + 1;     // count this try first
  try {
    await doWork();
    return "done";
  } catch (error) {
    job.error = error.message;         // remember what went wrong
    return job.attempts < 3 ? "try again" : "give up";
  }
}

const job = { attempts: 2 };
const busy = async () => { throw new Error("mail service busy"); };
tryOnce(job, busy).then((answer) => console.log(answer, job));`,
      caption: 'The failed job does not stop the worker, because `catch` handles the error. This was try 3 of 3, so it prints "give up". The job now also holds the error message.',
    },
    {
      kind: 'text',
      heading: 'A job may run twice',
      body: 'Imagine a worker sends the email, then crashes before it marks the job completed. The queue never heard "done", so it hands the job out again. The email goes out twice.\n\nMost queues promise that a job runs **at least once**, not exactly once. So make every job [[idempotency|idempotent]]: running it twice must have the same effect as running it once.\n\nFor example, record "welcome email sent to user 7" when it is sent. At the start of the job, look for that record, and stop if it is there. Many email and payment services also accept a unique id with each request, so they can ignore a repeat.',
    },
    {
      kind: 'code',
      heading: 'The same job, twice, with one email',
      language: 'js',
      code: `const mailed = [];   // ids of the users who have had their email

function welcome(userId) {
  if (mailed.includes(userId)) return "already sent";
  mailed.push(userId);
  return "sent";
}

console.log(welcome(7));   // sent
console.log(welcome(7));   // already sent`,
      caption: 'The second run finds the record and stops. In a real app, the record lives in the database, where every worker can see it.',
    },
    {
      kind: 'text',
      heading: 'Where the queue lives',
      body: 'The queue must survive a restart, so it cannot live in your web server\'s memory. Two common choices:\n\n- **[[BullMQ]]**, a Node.js library that keeps its jobs in **[[Redis]]**;\n- a table in your [[database]], which workers read their jobs from.\n\nEither way, the web server and the workers share one queue, even when they run on different machines.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: '"Fire and forget" is not a background job',
      body: 'It is tempting to start the slow work and simply not wait for it: `sendWelcomeEmail(user);` with no `await`, then answer.\n\nBut the work still runs inside the web server. If the server restarts, the work is lost. Nothing tries it again, and nobody sees it fail. In Node.js, a rejected promise that nothing handles even stops the whole server, by default.',
    },
    {
      kind: 'summary',
      points: [
        'Slow work, such as emails, photo resizing and reports, should not keep the user waiting.',
        'The handler adds a background job to a queue and answers at once: 201 if it created something, 202 if the slow work is the point.',
        'Workers take jobs from the queue. Failed jobs are retried a few times, then kept in a list of failed jobs.',
        'A job may run more than once, so make it idempotent: a second run must change nothing.',
        'Keep the queue outside the web server, for example in Redis or a database, so jobs survive a restart.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Sending the email, or resizing the photo, inside the request handler.', why: 'The user waits for slow work they do not need to wait for. A slow service can make the whole request give up.', fix: 'Add a job to a queue and answer straight away. Let a worker do the slow part.' },
    { mistake: 'Calling an async function without await, and calling that a background job.', why: 'The work is lost if the server restarts, nothing retries it, and a failure can stop the server.', fix: 'Use a real queue that keeps jobs outside the web server, with retries.' },
    { mistake: 'Putting a whole user object into the job.', why: 'The job grows large, and by the time it runs, the copy may be out of date.', fix: 'Put only ids in the job. The worker looks up the latest data when it runs.' },
  ],
  realWorld: [
    'Shops send order confirmation emails from a job queue, so checkout answers quickly.',
    'Photo sites turn each new upload into several sizes in background jobs.',
    '"Export to spreadsheet" buttons often answer 202 Accepted, then email you a link when the file is ready.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'queue-parts',
      title: 'Warm-Up: The Parts of a Queue',
      brief: 'Write four tiny functions. The next exercise puts parts like these together.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `queue.push(job);` adds at the end.',
        'Job 2: `if (queue.length === 0) return null;`. Below it: `return queue.shift();`.',
        'Job 3: `if (attempts < 3) return "retry";`. Below it: `return "failed";`.',
        'Job 4: `if (!mailed.includes(userId)) { mailed.push(userId); }`.',
      ],
      starterCode: `// 1. Add the job at the END of the queue.
function add(queue, job) {

}

// 2. Take the FIRST job out of the queue and give it back.
//    If the queue is empty, give back null.
function take(queue) {

}

// 3. A job has just failed. attempts says how many tries it has had.
//    Fewer than 3: give back "retry". Otherwise: give back "failed".
function afterFailure(attempts) {

}

// 4. mailed is a list of user ids that have had their email.
//    Add userId to it, but only if it is not in the list yet.
function markMailed(mailed, userId) {

}

// Try it:
const queue = ["email 1"];
add(queue, "email 2");
console.log(take(queue), queue);
console.log(afterFailure(1), afterFailure(3));
`,
      tests: [
        beCheck('t1', 'add puts the new job behind the others', 'const q = ["a"]; add(q, "b"); same("The queue", q, ["a", "b"]);'),
        beCheck('t2', 'take gives back the first job, and it has left the queue', 'const q = ["a", "b"]; gave("take(queue)", take(q), "a"); same("The queue afterwards", q, ["b"]);'),
        beCheck('t3', 'take gives back null for an empty queue', 'gave("take([])", take([]), null);'),
        gives('t4', 'After 1 or 2 tries it says "retry", after 3 "failed"', ['afterFailure(1)', 'retry'], ['afterFailure(2)', 'retry'], ['afterFailure(3)', 'failed']),
        beCheck('t5', 'markMailed twice for user 7 leaves one 7 in the list', 'const m = [4]; markMailed(m, 7); same("The list after one call", m, [4, 7]); markMailed(m, 7); same("The list after two calls", m, [4, 7]);'),
      ],
      solution: `function add(queue, job) {
  queue.push(job);
}

function take(queue) {
  if (queue.length === 0) return null;
  return queue.shift();
}

function afterFailure(attempts) {
  if (attempts < 3) return "retry";
  return "failed";
}

function markMailed(mailed, userId) {
  if (!mailed.includes(userId)) {
    mailed.push(userId);
  }
}

const queue = ["email 1"];
add(queue, "email 2");
console.log(take(queue), queue);
console.log(afterFailure(1), afterFailure(3));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'job-queue-lab',
      title: 'Build a Tiny Job Queue',
      brief: 'Write `enqueue` and `runNext` for a small job queue kept in plain arrays. Failed jobs are retried, up to 3 tries, then kept in a list of failed jobs.',
      difficulty: 3,
      xp: 170,
      hints: [
        'In enqueue: add 1 to lastId, push { id: lastId, type: type, data: data, attempts: 0 }, and return lastId.',
        'In runNext: `queue.shift()` takes the first job out. Add 1 to `job.attempts` before you run it.',
        'Wrap `await handlers[job.type](job.data)` in try/catch. In the catch block, push the job back onto queue only if job.attempts < MAX_ATTEMPTS.',
      ],
      starterCode: '// A small model of a job queue, kept in plain arrays.\n// Real queues keep jobs in Redis or a database, so they survive a restart.\nconst MAX_ATTEMPTS = 3;\nconst queue = [];    // jobs waiting to run, oldest first\nconst done = [];     // jobs that worked\nconst failed = [];   // jobs that used up all their tries\nlet lastId = 0;\n\n// 1. enqueue(type, data): make a job { id, type, data, attempts: 0 }.\n//    Ids count up: the first job gets 1, the next gets 2, and so on.\n//    Add the job to the END of queue, and give back its id.\nfunction enqueue(type, data) {\n  // your code here\n}\n\n// 2. runNext(handlers): run the oldest waiting job.\n//    - If queue is empty, give back false.\n//    - Take the FIRST job out of queue, and add 1 to job.attempts.\n//    - Run it with: await handlers[job.type](job.data)\n//    - If that works, push the job into done.\n//    - If it throws, save error.message in job.error. Then:\n//        if job.attempts is less than MAX_ATTEMPTS, push it back on the END of queue;\n//        otherwise, push it into failed.\n//    - Give back true.\nasync function runNext(handlers) {\n  // your code here\n}\n\n// These lines check your work. Leave them as they are.\nconst sent = [];\nlet shakyTries = 0;\nconst handlers = {\n  email: async (data) => {\n    sent.push(data.to);\n  },\n  shaky: async () => {\n    shakyTries++;\n    if (shakyTries < 3) {\n      throw new Error("mail service busy");\n    }\n  },\n  broken: async () => {\n    throw new Error("no such template");\n  },\n};\nconst results = {};\nasync function workAll() {\n  results.firstId = enqueue("email", { to: "ada@example.com" });\n  enqueue("shaky", {});\n  enqueue("broken", {});\n  let runs = 0;\n  while (runs < 20 && (await runNext(handlers)) === true) {\n    runs++;\n  }\n  results.runs = runs;\n  results.emptyAnswer = await runNext(handlers);\n}\nworkAll()\n  .then(() => console.log("done:", done.length, "failed:", failed.length, "runs:", results.runs))\n  .catch((error) => console.log("Your code stopped:", error.message));\n',
      tests: [
        beCheck('t1', 'enqueue gives the first job the id 1', 'same("The id of the first job", results.firstId, 1);'),
        beCheck('t2', 'The email job runs once and ends up in done', `same("The list of sent emails", sent, ["ada@example.com"]); ${jobIn('done', 'email', 1)}`),
        beCheck('t3', 'A job that fails twice, then works, is retried and ends up in done after 3 tries', `same("The number of tries of the shaky job", shakyTries, 3); ${jobIn('done', 'shaky', 3)}`),
        beCheck('t4', 'A job that always fails stops after 3 tries and goes into failed', `${jobIn('failed', 'broken', 3)} same("The number of failed jobs", failed.length, 1);`),
        beCheck('t5', 'The failed job keeps its last error message', 'must(failed.length > 0, "The list failed is empty."); same("job.error", failed[0].error, "no such template");'),
        beCheck('t6', 'runNext gives back false once the queue is empty', 'gave("runNext with an empty queue", results.emptyAnswer, false); same("The number of jobs still waiting", queue.length, 0);'),
        beCheck('t7', 'Seven runs in total: 1 for email, 3 for shaky, 3 for broken', 'same("The number of runs", results.runs, 7);'),
      ],
      solution: '// A small model of a job queue, kept in plain arrays.\n// Real queues keep jobs in Redis or a database, so they survive a restart.\nconst MAX_ATTEMPTS = 3;\nconst queue = [];    // jobs waiting to run, oldest first\nconst done = [];     // jobs that worked\nconst failed = [];   // jobs that used up all their tries\nlet lastId = 0;\n\nfunction enqueue(type, data) {\n  lastId = lastId + 1;\n  queue.push({ id: lastId, type: type, data: data, attempts: 0 });\n  return lastId;\n}\n\nasync function runNext(handlers) {\n  if (queue.length === 0) {\n    return false;\n  }\n  const job = queue.shift();\n  job.attempts = job.attempts + 1;\n  try {\n    await handlers[job.type](job.data);\n    done.push(job);\n  } catch (error) {\n    job.error = error.message;\n    if (job.attempts < MAX_ATTEMPTS) {\n      queue.push(job);\n    } else {\n      failed.push(job);\n    }\n  }\n  return true;\n}\n\n// These lines check your work. Leave them as they are.\nconst sent = [];\nlet shakyTries = 0;\nconst handlers = {\n  email: async (data) => {\n    sent.push(data.to);\n  },\n  shaky: async () => {\n    shakyTries++;\n    if (shakyTries < 3) {\n      throw new Error("mail service busy");\n    }\n  },\n  broken: async () => {\n    throw new Error("no such template");\n  },\n};\nconst results = {};\nasync function workAll() {\n  results.firstId = enqueue("email", { to: "ada@example.com" });\n  enqueue("shaky", {});\n  enqueue("broken", {});\n  let runs = 0;\n  while (runs < 20 && (await runNext(handlers)) === true) {\n    runs++;\n  }\n  results.runs = runs;\n  results.emptyAnswer = await runNext(handlers);\n}\nworkAll()\n  .then(() => console.log("done:", done.length, "failed:", failed.length, "runs:", results.runs))\n  .catch((error) => console.log("Your code stopped:", error.message));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'jobs-check',
      title: 'Ticket, Please',
      brief: 'Decide what belongs in a background job, and what happens when jobs fail or run twice.',
      difficulty: 3,
      xp: 110,
      passThreshold: 0.8,
      hints: ['Answer fast, do the slow part later.', 'Queues promise "at least once", not "exactly once".'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'A sign-up handler sends the welcome email itself, which takes about 4 seconds. Users complain that signing up is slow. What is the best fix?',
          options: [
            { id: 'a', text: 'Save the account, add a "welcome email" job to a queue, and answer at once.' },
            { id: 'b', text: 'Make the spinner on the page look nicer.', feedback: 'The user still waits 4 seconds for work they do not need to wait for.' },
            { id: 'c', text: 'Skip the email when the server is busy.', feedback: 'Then some users never get it. A queue makes sure it is sent, just later.' },
          ],
          correct: ['a'],
          explanation: 'The account must exist before you answer, but the email can follow a moment later. A worker sends it from the queue.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'A user clicks "Build my yearly report". Building it takes about two minutes. What should the server answer straight away?',
          options: [
            { id: 'a', text: '202 Accepted, with the job\'s id, so the page can ask for its status' },
            { id: 'b', text: '200 OK, after waiting two minutes for the report', feedback: 'The request may give up long before that, and the user waits the whole time.' },
            { id: 'c', text: '201 Created, with the finished report', feedback: 'The report does not exist yet. 202 says the work was accepted but is not finished.' },
            { id: 'd', text: '404 Not Found, until the report is ready', feedback: 'Nothing is missing. The work is simply still going on.' },
          ],
          correct: ['a'],
          explanation: '202 Accepted means the request is accepted and the work will happen later. The job id lets the client check how it is going.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'A worker sends an order email, then crashes before marking the job completed. The queue hands the job out again. What protects the customer from two emails?',
          options: [
            { id: 'a', text: 'Make the job idempotent: record that the email was sent, and stop if the record is already there.' },
            { id: 'b', text: 'Nothing is needed. Queues run each job exactly once.', feedback: 'Most queues promise at least once. After a crash, a job can run again.' },
            { id: 'c', text: 'Turn off retries for every job.', feedback: 'Then jobs that fail for a moment would never be sent at all.' },
          ],
          correct: ['a'],
          explanation: 'A job may run more than once. An idempotent job checks what was already done, so a second run changes nothing.',
        },
        {
          id: 'q4', type: 'choice', style: 'code-reading',
          prompt: 'Read this handler. Select ALL the statements that are true.',
          code: 'app.post("/signup", async (req, res) => {\n  const user = await users.create(req.body);\n  sendWelcomeEmail(user);   // no await, no queue\n  res.status(201).json({ id: user.id });\n});',
          options: [
            { id: 'a', text: 'The answer goes back quickly.' },
            { id: 'b', text: 'If the server restarts while the email is being sent, the email is lost.' },
            { id: 'c', text: 'If sending fails, nothing tries again.' },
            { id: 'd', text: 'The email is sure to arrive, because it has already started.', feedback: 'Started is not finished. A restart or a failure loses it, and nobody is told.' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: 'This is "fire and forget". It is fast, but the work lives only inside the web server: no retries, no record, and lost on a restart.',
        },
        {
          id: 'q5', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? A failed job goes back on the end of the queue.',
          code: 'const queue = ["email 1", "resize 2", "report 3"];\nconst job = queue.shift();\nqueue.push(job);\nconsole.log(queue[0], "|", queue.length);',
          accept: ['resize 2 | 3'],
          explanation: '`shift` takes "email 1" from the front. `push` puts it back at the end. The front is now "resize 2", and there are still 3 jobs.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'A job will send a receipt for order 55. What should the job hold?',
          options: [
            { id: 'a', text: 'Just the order id, 55. The worker looks up the order when it runs.' },
            { id: 'b', text: 'A full copy of the order, the customer and every item.', feedback: 'The job gets large, and the copy may be out of date by the time it runs.' },
            { id: 'c', text: 'Nothing. The worker can guess which order is meant.', feedback: 'The worker needs to know which order. An id is enough.' },
          ],
          correct: ['a'],
          explanation: 'Small jobs with ids stay correct: the worker always reads the latest data.',
        },
      ],
    },
  ],
  masteryRequires: ['job-queue-lab', 'jobs-check'],
};

/* ================================================================== */
/* be.scheduled-jobs                                                    */
/* ================================================================== */

const scheduledJobs: Lesson = {
  estimatedMinutes: 55,
  objectives: [
    { id: 'o1', text: 'Read a cron expression and say when it runs.' },
    { id: 'o2', text: 'Predict what happens when a job takes longer than the gap between its runs.' },
    { id: 'o3', text: 'Fix a scheduled job so it never overlaps itself, even after a failed run.' },
    { id: 'o4', text: 'Explain how to avoid duplicate runs on several servers, and how to survive missed runs.' },
  ],
  newTerms: [
    { term: 'scheduled job', plain: 'A job that starts by itself at set times, such as every night at 03:00, instead of because a user asked for it.' },
    { term: 'cron expression', plain: 'Five fields, such as 0 3 * * *, that say when a job runs: minute, hour, day of the month, month and day of the week.', concept: 'cron' },
    { term: 'UTC', plain: 'The world\'s reference time. It never jumps forward or back for summer time, so it is a safe clock for schedules.' },
    { term: 'daylight saving time', plain: 'Summer time. Many countries move their clocks forward an hour in spring, and back an hour in autumn.' },
    { term: 'lock', plain: 'A marker that says "someone is already doing this". Whoever holds the lock does the work. Everyone else skips it.' },
    { term: 'log', plain: 'A running diary a program writes about what it did, one line for each event.', concept: 'logging' },
    { term: 'database', plain: 'A program that stores an app\'s data safely, so it can be found again later. It keeps data in tables of rows.', concept: 'database' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A scheduled job is like an alarm for a chore',
      intro: 'You set an alarm to remind you to take out the bins every Monday at 7:00. It works well, until a few things go wrong.',
      pairs: [
        { icon: '⏰', everyday: 'An alarm set for Mondays at 7:00', idea: 'A [[scheduled job]] with a [[cron expression]]' },
        { icon: '🗑️', everyday: 'The chore itself: taking out the bins', idea: 'The job\'s work, such as deleting old files' },
        { icon: '🔁', everyday: 'The alarm rings again while you are still busy', idea: 'Overlapping runs: a new run starts before the last one has finished' },
        { icon: '👫', everyday: 'Two of you set the same alarm, and the bins go out twice', idea: 'Two servers both run the schedule, so the work is done twice' },
        { icon: '🔌', everyday: 'A power cut: the alarm never rings, and nobody notices', idea: 'A missed run while the server was down' },
      ],
      limits: 'A person who hears two alarms will notice the bins are already out. Programs do not notice by themselves. You have to build that check in.',
    },
    {
      kind: 'text',
      heading: 'Work that runs on a timetable',
      body: 'Some work is not started by any user. It just has to happen regularly:\n\n- build yesterday\'s sales report, every night;\n- delete expired files, every hour;\n- send "your trial ends soon" emails, every morning.\n\nThese are **[[scheduled job|scheduled jobs]]**. A scheduler watches the clock and starts each one at its set times.',
    },
    {
      kind: 'code',
      heading: 'The five fields of a cron expression',
      language: 'text',
      code: '┌───────── minute        0 to 59\n│ ┌─────── hour          0 to 23\n│ │ ┌───── day of month  1 to 31\n│ │ │ ┌─── month         1 to 12\n│ │ │ │ ┌─ day of week   0 to 6  (0 is Sunday)\n│ │ │ │ │\n0 3 * * *',
      caption: 'This expression runs at minute 0 of hour 3, on every day, in every month, on any day of the week: every day at 03:00.',
    },
    {
      kind: 'text',
      heading: 'What each field can say',
      body: 'Each field is a rule for one part of the time:\n\n- `*` means every value.\n- A number, such as `3`, means exactly that value.\n- `*/15` means every 15th value, counting from the start of the field. In the minute field, that is 0, 15, 30 and 45.\n- `1-5` is a range: 1, 2, 3, 4 and 5.\n- `1,15` is a list: just 1 and 15.\n\nThe job runs at every minute where all five fields match. There is one exception. If you limit **both** day fields, classic cron runs when **either** of them matches. So leave one of them as `*`.\n\nIn Node.js, libraries such as node-cron read the same fields. Some tools add a sixth field, for seconds, at the front.',
    },
    {
      kind: 'steps',
      heading: 'Five expressions, read aloud',
      steps: [
        { title: '0 3 * * *', detail: 'Every day at 03:00.' },
        { title: '*/15 * * * *', detail: 'Every 15 minutes: at :00, :15, :30 and :45 of every hour.' },
        { title: '30 9 * * 1-5', detail: 'At 09:30, Monday to Friday.' },
        { title: '0 0 1 * *', detail: 'At midnight on the first day of every month.' },
        { title: '0 */6 * * *', detail: 'Every 6 hours, on the hour: 00:00, 06:00, 12:00 and 18:00.' },
      ],
    },
    {
      kind: 'trace',
      heading: 'How a program checks one field',
      intro: 'Is it time for a job whose minute field says every 15 minutes? The clock shows minute 45.',
      code: `const field = "*/15";
const minute = 45;
console.log(field.startsWith("*/"));
const step = Number(field.slice(2));
console.log(step);
console.log(minute % step);
console.log(minute % step === 0);
console.log(50 % step === 0);`,
      steps: [
        { line: 1, say: 'The minute field of the cron expression. It is a text.', vars: { field: '"*/15"' } },
        { line: 2, say: 'What the clock shows now. This is a number.', vars: { field: '"*/15"', minute: '45' } },
        { line: 3, say: '`startsWith` asks how a text begins. So this field is an "every ..." field.', vars: { field: '"*/15"', minute: '45' }, out: 'true' },
        { line: 4, say: '`slice(2)` leaves out the first two characters, `*` and `/`. `Number` turns "15" into a number.', vars: { field: '"*/15"', minute: '45', step: '15' } },
        { line: 5, say: 'The step is 15.', vars: { field: '"*/15"', minute: '45', step: '15' }, out: '15' },
        { line: 6, say: '`%` gives what is left over after dividing. 45 is exactly 3 times 15, so nothing is left.', vars: { field: '"*/15"', minute: '45', step: '15' }, out: '0' },
        { line: 7, say: 'Nothing left over means: this minute matches.', vars: { field: '"*/15"', minute: '45', step: '15' }, out: 'true' },
        { line: 8, say: 'At minute 50, 5 is left over. So the job does not run then.', vars: { field: '"*/15"', minute: '45', step: '15' }, out: 'false' },
      ],
    },
    {
      kind: 'text',
      heading: 'Which clock?',
      body: 'A schedule follows one clock\'s time zone, often the server\'s own. Many servers run on **[[UTC]]**. Then `0 3 * * *` means 03:00 UTC, which may be 04:00 or 22:00 where your users live.\n\nWatch out for **[[daylight saving time]]**. On the spring morning, the clock may jump from 02:00 straight to 03:00, so 02:30 never happens. In autumn, 01:30 may happen twice. Depending on the tool, a job set inside that hour can be skipped, or run twice.\n\nThe safe habit: write schedules in UTC, or keep them away from the hours around the clock change.',
    },
    {
      kind: 'code',
      heading: 'A schedule in Node.js',
      language: 'js',
      code: 'const cron = require("node-cron");\n\n// Every day at 03:00, by the UTC clock\ncron.schedule("0 3 * * *", async () => {\n  await deleteExpiredFiles();\n}, { timezone: "UTC" });',
      caption: 'node-cron calls the function at every matching minute. Naming the time zone means the schedule does not depend on how the server\'s clock is set.',
    },
    {
      kind: 'text',
      heading: 'When a run takes too long',
      body: 'Say a job runs every 5 minutes, but one run takes 7. The next run starts while the last one is still busy. Now two copies work at once. They can send the same email twice, or write over each other\'s results.\n\nThe simple fix, inside one program: remember whether a run is going. If it is, skip this turn.',
    },
    {
      kind: 'trace',
      heading: 'Skipping a turn while busy',
      intro: 'Here 1 millisecond stands for 1 minute. The job takes 7, and it is started at 0, 5 and 10.',
      code: 'let running = false;\nfunction cleanUp(name) {\n  if (running) {\n    console.log(name + ": still busy, skip");\n    return;\n  }\n  running = true;\n  console.log(name + ": start");\n  setTimeout(() => {\n    running = false;\n    console.log(name + ": done");\n  }, 7);\n}\nsetTimeout(() => cleanUp("run 1"), 0);\nsetTimeout(() => cleanUp("run 2"), 5);\nsetTimeout(() => cleanUp("run 3"), 10);',
      steps: [
        { line: 1, say: 'Nothing is running yet.', vars: { running: 'false' } },
        { line: 14, say: 'Three runs are booked: at 0, at 5 and at 10.', vars: { running: 'false' } },
        { line: 7, say: 'At 0, run 1 finds `running` false. It sets it to true.', vars: { running: 'true', name: '"run 1"' } },
        { line: 8, say: 'Run 1 starts its work, which will take 7.', vars: { running: 'true', name: '"run 1"' }, out: 'run 1: start' },
        { line: 3, say: 'At 5, run 2 arrives. `running` is still true, because run 1 is busy.', vars: { running: 'true', name: '"run 2"' } },
        { line: 4, say: 'So run 2 skips its turn instead of working alongside run 1.', vars: { running: 'true', name: '"run 2"' }, out: 'run 2: still busy, skip' },
        { line: 10, say: 'At 7, run 1 finishes and sets `running` back to false.', vars: { running: 'false', name: '"run 1"' } },
        { line: 11, say: 'Run 1 reports that it is done.', vars: { running: 'false', name: '"run 1"' }, out: 'run 1: done' },
        { line: 8, say: 'At 10, run 3 finds the job free, so it starts.', vars: { running: 'true', name: '"run 3"' }, out: 'run 3: start' },
        { line: 11, say: 'At 17, run 3 is done. Only one copy was ever busy at a time.', vars: { running: 'false', name: '"run 3"' }, out: 'run 3: done' },
      ],
    },
    {
      kind: 'code',
      heading: 'A flag that is always cleared',
      language: 'js',
      code: `let copying = false;

async function nightlyCopy(copyFiles) {
  if (copying) return;        // the last run is still busy
  copying = true;
  try {
    await copyFiles();
  } catch (error) {
    console.log("copy failed:", error.message);
  } finally {
    copying = false;          // runs after success AND after failure
  }
}

nightlyCopy(async () => { throw new Error("disk full"); })
  .then(() => console.log("busy?", copying));`,
      caption: 'This run fails, and prints "copy failed: disk full", then "busy? false". Because the flag is cleared in `finally`, the next night can start as usual.',
    },
    {
      kind: 'text',
      heading: 'Many servers, one schedule',
      body: 'Busy apps run the same code on several servers. If every server starts the schedule, the 03:00 report is built once on each of them.\n\nA flag in memory cannot help here. Each server has its own memory, so each one sees only its own flag. Two common fixes:\n\n- **Run the scheduler in one place.** One small program owns the timetable. At 03:00 it only adds a background job to the queue. A worker runs it, as usual.\n- **Take a shared [[lock]].** Before it starts, each server tries to take a lock in shared storage, such as the [[database]]. Only the server that gets it does the work. Give the lock an end time, so a server that crashes cannot hold it forever.',
    },
    {
      kind: 'code',
      heading: 'A model of a shared lock',
      language: 'js',
      code: `let lockedUntil = 0;   // in shared storage, where every server sees it

function takeLock(now, length) {
  if (now < lockedUntil) return false;   // somebody else holds it
  lockedUntil = now + length;            // mine, until this time
  return true;
}

console.log("server A:", takeLock(100, 60));   // true: A does the work
console.log("server B:", takeLock(101, 60));   // false: B skips it
console.log("server B:", takeLock(200, 60));   // true: the lock has ended`,
      caption: 'The times are in seconds. Real shared storage checks and takes the lock in one single step. Otherwise two servers could both see a free lock at the same moment.',
    },
    {
      kind: 'text',
      heading: 'Missed runs, and knowing it worked',
      body: 'If the server is down at 03:00, classic cron does not run the job later. That night is simply skipped.\n\nSo write jobs that catch up. "Send every reminder that is due and not yet sent" works after any gap. "Send today\'s reminders" does not. A job like the first one is also [[idempotency|idempotent]]: running it twice sends nothing extra.\n\nWrite a [[log]] line when each run starts and ends, with how long it took and whether it worked. Make sure a person is told when a run fails, or when no run has worked for too long.',
    },
    {
      kind: 'code',
      heading: 'A job that catches up',
      language: 'js',
      code: `const today = 14;
const reminders = [
  { id: 1, day: 13, sent: true },
  { id: 2, day: 13, sent: false },   // missed: the server was down
  { id: 3, day: 14, sent: false },
  { id: 4, day: 15, sent: false },   // not due yet
];

const due = reminders.filter((r) => r.day <= today && !r.sent);
console.log(due.map((r) => r.id));   // [ 2, 3 ]`,
      caption: 'With `r.day === today`, reminder 2 would be lost for good. With `r.day <= today && !r.sent`, the next run finds it.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'One schedule on three servers means three runs',
      body: 'This is the most common surprise with scheduled jobs. The code works perfectly on one computer. Then the app runs on three servers, and every customer gets three reminder emails. Decide early where the schedule runs, or guard the job with a shared lock.',
    },
    {
      kind: 'summary',
      points: [
        'A cron expression has five fields: minute, hour, day of month, month and day of week. "0 3 * * *" means every day at 03:00.',
        'Schedules follow a time zone. UTC never jumps, so it avoids daylight saving surprises.',
        'If a run can take longer than the gap, skip a turn while one is still busy, and always clear the flag, even after a failure.',
        'Several servers mean several runs. Run the scheduler in one place, or take a shared lock.',
        'Missed runs happen. Write jobs that catch up and are safe to run twice, and log every run.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Starting the same schedule on every server.', why: 'Each server runs the job, so the work happens once per server.', fix: 'Run the scheduler in one place and let it add jobs to the queue, or take a shared lock first.' },
    { mistake: 'Letting a slow job start again while it is still running.', why: 'Two copies work on the same data at once and get in each other\'s way.', fix: 'Skip the turn while a run is busy, and clear the flag in a finally block.' },
    { mistake: 'Writing jobs that only handle "today".', why: 'If the server was down at the set time, that day is lost for good.', fix: 'Handle everything that is due and not done yet, so the next run catches up.' },
  ],
  realWorld: [
    'Nightly jobs build sales reports, delete old files and send "your trial ends soon" emails.',
    'Many hosting services offer a built-in scheduler that takes the same five cron fields.',
    'Teams often get a message when a nightly job has not finished by the morning.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'clock-questions',
      title: 'Warm-Up: Questions to the Clock',
      brief: 'Write three short functions: one fixed time, one step, and one job that catches up.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: compare both parts and join them: `return time.hour === 3 && time.minute === 0;`.',
        'Job 2: `value % step` is what is left over after dividing. `return value % step === 0;`.',
        'Job 3: `return invoices.filter((i) => i.day <= today && !i.sent);`.',
      ],
      starterCode: `// 1. Is it exactly 03:00? time looks like { hour: 3, minute: 0 }.
//    Give back true or false. This is the cron expression 0 3 * * *
function isThreeOClock(time) {

}

// 2. Is value a multiple of step? 0, 15, 30 and 45 are multiples of 15.
//    Give back true or false.
function isEvery(value, step) {

}

// 3. Invoices look like { id: 2, day: 13, sent: false }.
//    Give back a list of those that are due (day is today or earlier)
//    and not sent yet.
function dueInvoices(invoices, today) {

}

// Try it:
console.log(isThreeOClock({ hour: 3, minute: 0 }));
console.log(isEvery(50, 15));
console.log(dueInvoices([{ id: 2, day: 13, sent: false }], 14));
`,
      tests: [
        gives('t1', '03:00 is true, but 03:01 and 15:00 are false', ['isThreeOClock({ hour: 3, minute: 0 })', true], ['isThreeOClock({ hour: 3, minute: 1 })', false], ['isThreeOClock({ hour: 15, minute: 0 })', false]),
        gives('t2', 'The minutes 0 and 45 fit "every 15", and 50 does not', ['isEvery(0, 15)', true], ['isEvery(45, 15)', true], ['isEvery(50, 15)', false]),
        beCheck('t3', 'An invoice from yesterday that was not sent is still found', 'const r = dueInvoices([{ id: 1, day: 13, sent: false }, { id: 2, day: 14, sent: false }], 14); must(r !== undefined, "It gave back undefined. Is there a return?"); same("The list of ids", r.map((i) => i.id), [1, 2]);'),
        beCheck('t4', 'Invoices that were sent, or are not due yet, are left out', 'const r = dueInvoices([{ id: 1, day: 13, sent: true }, { id: 2, day: 15, sent: false }, { id: 3, day: 14, sent: false }], 14); must(r !== undefined, "It gave back undefined. Is there a return?"); same("The list of ids", r.map((i) => i.id), [3]);'),
      ],
      solution: `function isThreeOClock(time) {
  return time.hour === 3 && time.minute === 0;
}

function isEvery(value, step) {
  return value % step === 0;
}

function dueInvoices(invoices, today) {
  return invoices.filter((i) => i.day <= today && !i.sent);
}

console.log(isThreeOClock({ hour: 3, minute: 0 }));
console.log(isEvery(50, 15));
console.log(dueInvoices([{ id: 2, day: 13, sent: false }], 14));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'cron-lab',
      title: 'Does It Run Now?',
      brief: 'Write `matchesCron(expr, time)`, which says whether a cron expression matches one moment. It handles `*`, plain numbers and `*/n`.',
      difficulty: 3,
      xp: 150,
      hints: [
        'In fieldMatches, check the cases in order: "*", then "*/" at the start, then a plain number.',
        '`field.startsWith("*/")` spots a step. `Number(field.slice(2))` gives the step, and `value % step === 0` checks it.',
        'In matchesCron, `expr.split(" ")` gives the five fields. Check fields[0] against time.minute, fields[1] against time.hour, and so on.',
      ],
      starterCode: '// matchesCron(expr, time): does the cron expression match this moment?\n// expr: five fields split by single spaces, such as "*/15 9 * * 1"\n//       (minute, hour, day of month, month, day of week)\n// time: { minute: 45, hour: 9, day: 3, month: 6, weekday: 1 }\n//       (weekday: 0 is Sunday, 1 is Monday, and so on up to 6 for Saturday)\n//\n// Each field is one of:\n//   "*"    matches every value\n//   "*/n"  matches values that are a multiple of n: "*/15" matches 0, 15, 30, 45\n//          (in this lab "*/n" is only used for minutes and hours, which count from 0)\n//   "7"    a plain number: matches only that value\n//\n// 1. fieldMatches(field, value): true if one field matches one value.\n// 2. matchesCron(expr, time): split expr into its five fields and check each\n//    one against the right part of time. All five must match.\nfunction fieldMatches(field, value) {\n  // your code here\n}\n\nfunction matchesCron(expr, time) {\n  // your code here\n}\n\nconst mondayMorning = { minute: 30, hour: 9, day: 3, month: 6, weekday: 1 };\nconsole.log(matchesCron("30 9 * * 1", mondayMorning));   // true\nconsole.log(matchesCron("0 3 * * *", mondayMorning));    // false\n',
      tests: [
        gives('t1', 'fieldMatches handles "*", "*/5" and a plain number', ['fieldMatches("*", 7)', true], ['fieldMatches("*/5", 10)', true], ['fieldMatches("*/5", 12)', false], ['fieldMatches("12", 12)', true], ['fieldMatches("12", 13)', false]),
        cronIs('t2', '"0 3 * * *" matches 03:00 on any day', '0 3 * * *', [[0, 3, 14, 2, 5], true], [[0, 3, 1, 9, 0], true]),
        cronIs('t3', '"0 3 * * *" does not match 03:01 or 15:00', '0 3 * * *', [[1, 3, 14, 2, 5], false], [[0, 15, 14, 2, 5], false]),
        cronIs('t4', '"*/15 * * * *" matches minute 45 but not minute 50', '*/15 * * * *', [[45, 9, 3, 6, 1], true], [[50, 9, 3, 6, 1], false]),
        cronIs('t5', '"30 9 * * 1" matches Monday at 09:30, but not Tuesday', '30 9 * * 1', [[30, 9, 3, 6, 1], true], [[30, 9, 4, 6, 2], false]),
        cronIs('t6', '"0 0 1 1 *" matches only midnight on 1 January', '0 0 1 1 *', [[0, 0, 1, 1, 4], true], [[0, 0, 1, 2, 0], false], [[0, 0, 2, 1, 5], false]),
        cronIs('t7', '"0 */6 * * *" matches 18:00 but not 20:00', '0 */6 * * *', [[0, 18, 3, 6, 1], true], [[0, 20, 3, 6, 1], false]),
        cronIs('t8', '"* * * * *" matches every moment', '* * * * *', [[17, 23, 31, 12, 6], true]),
      ],
      solution: 'function fieldMatches(field, value) {\n  if (field === "*") {\n    return true;\n  }\n  if (field.startsWith("*/")) {\n    const step = Number(field.slice(2));\n    return value % step === 0;\n  }\n  return Number(field) === value;\n}\n\nfunction matchesCron(expr, time) {\n  const fields = expr.split(" ");\n  return fieldMatches(fields[0], time.minute)\n    && fieldMatches(fields[1], time.hour)\n    && fieldMatches(fields[2], time.day)\n    && fieldMatches(fields[3], time.month)\n    && fieldMatches(fields[4], time.weekday);\n}\n\nconst mondayMorning = { minute: 30, hour: 9, day: 3, month: 6, weekday: 1 };\nconsole.log(matchesCron("30 9 * * 1", mondayMorning));   // true\nconsole.log(matchesCron("0 3 * * *", mondayMorning));    // false\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'debug',
      id: 'overlap-bug',
      title: 'The Sync That Ran Twice',
      brief: 'A price sync runs every 5 minutes, but each run takes 7. Read the ticket and the evidence, then fix `tick` so runs never overlap and the sync keeps going after a failure.',
      difficulty: 3,
      xp: 160,
      hints: [
        'The overlap check works: a run is skipped while another is busy. So why is every run after minute 10 skipped?',
        'Follow the failed run. Is `running` ever set back to false when `syncPrices` fails?',
        'Code in a `finally` block runs whether the work worked or failed. Move `running = false;` there.',
      ],
      ticket: {
        title: 'OPS-88: Price sync runs on top of itself, then stops for good',
        reporter: 'Shop operations team',
        severity: 'high',
        body: 'The price sync is scheduled every 5 minutes, but a run takes about 7. Yesterday two runs worked at the same time and wrote prices over each other. A teammate added a check to stop that. Now, after the first failed run, the sync never runs again until the server restarts.',
      },
      evidence: [
        { label: 'Log lines from yesterday (before the teammate\'s change)', content: 'minute 0   run A starts\nminute 5   run B starts   (run A is still busy: 2 at once)\nminute 7   run A ends\nminute 10  run C starts   (run B is still busy: 2 at once)' },
        { label: 'Log lines from today (after the teammate\'s change)', content: 'minute 0   run A starts\nminute 5   skipped: still busy\nminute 7   run A ends\nminute 10  run B starts\nminute 15  skipped: still busy\nminute 17  sync failed: price service timed out\nminute 20  skipped: still busy\nminute 25  skipped: still busy\n(no run ever starts again)' },
      ],
      buggyCode: '// A small model of a scheduler. Here 1 ms stands for 1 minute.\nlet running = false;\nlet active = 0;       // how many syncs are working right now\nlet mostAtOnce = 0;   // the most that ever worked at the same time\nlet runs = 0;         // how many syncs started\n\n// The slow work: takes 7 minutes, and fails when asked to.\nfunction syncPrices(shouldFail) {\n  active++;\n  runs++;\n  if (active > mostAtOnce) {\n    mostAtOnce = active;\n  }\n  return new Promise((resolve, reject) => {\n    setTimeout(() => {\n      active--;\n      if (shouldFail) {\n        reject(new Error("price service timed out"));\n      } else {\n        resolve();\n      }\n    }, 7);\n  });\n}\n\n// The scheduler calls tick every 5 minutes.\nasync function tick(shouldFail) {\n  if (running) {\n    console.log("skipped: still busy");\n    return;\n  }\n  running = true;\n  try {\n    await syncPrices(shouldFail);\n    running = false;\n  } catch (error) {\n    console.log("sync failed: " + error.message);\n  }\n}\n\n// These lines play the clock. Leave them as they are.\n// tick runs at minutes 0, 5, 10, 15, 20 and 25. The run at minute 10 fails.\nfor (let minute = 0; minute <= 25; minute += 5) {\n  setTimeout(() => tick(minute === 10), minute);\n}\n',
      tests: [
        beCheck('t1', 'Never more than one sync works at the same time', 'must(mostAtOnce <= 1, mostAtOnce + " syncs worked at the same time."); same("The most syncs at once", mostAtOnce, 1);'),
        beCheck('t2', 'The sync starts again after the failed run: 3 runs in total', 'must(runs !== 2, "Only 2 runs started. After the failed run, the sync never started again."); same("The number of runs", runs, 3);'),
        beCheck('t3', 'The running flag is false once everything has finished', 'must(running === false, "Everything has finished, but running is still " + show(running) + ".");'),
      ],
      rootCause: 'The teammate\'s overlap check was right: it skips a run while `running` is true. The bug was in clearing the flag.\n\n**The flag stayed on after a failure.** `running = false` sat inside `try`, after the `await`. When `syncPrices` failed, that line was skipped, so `running` stayed true forever. The fix clears it in `finally`, which runs whether the work worked or failed.',
      solution: '// A small model of a scheduler. Here 1 ms stands for 1 minute.\nlet running = false;\nlet active = 0;       // how many syncs are working right now\nlet mostAtOnce = 0;   // the most that ever worked at the same time\nlet runs = 0;         // how many syncs started\n\n// The slow work: takes 7 minutes, and fails when asked to.\nfunction syncPrices(shouldFail) {\n  active++;\n  runs++;\n  if (active > mostAtOnce) {\n    mostAtOnce = active;\n  }\n  return new Promise((resolve, reject) => {\n    setTimeout(() => {\n      active--;\n      if (shouldFail) {\n        reject(new Error("price service timed out"));\n      } else {\n        resolve();\n      }\n    }, 7);\n  });\n}\n\n// The scheduler calls tick every 5 minutes.\nasync function tick(shouldFail) {\n  if (running) {\n    console.log("skipped: still busy");\n    return;\n  }\n  running = true;\n  try {\n    await syncPrices(shouldFail);\n  } catch (error) {\n    console.log("sync failed: " + error.message);\n  } finally {\n    running = false;\n  }\n}\n\n// These lines play the clock. Leave them as they are.\n// tick runs at minutes 0, 5, 10, 15, 20 and 25. The run at minute 10 fails.\nfor (let minute = 0; minute <= 25; minute += 5) {\n  setTimeout(() => tick(minute === 10), minute);\n}\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'cron-check',
      title: 'Read the Timetable',
      brief: 'Read cron expressions, and decide what goes wrong with overlapping, duplicated and missed runs.',
      difficulty: 3,
      xp: 110,
      passThreshold: 0.8,
      hints: ['The order is minute, hour, day of month, month, day of week.', 'Each server has its own memory, and its own copy of the schedule.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'When does this job run?',
          code: '0 3 * * *',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: 'Every day at 03:00' },
            { id: 'b', text: 'Every 3 minutes', feedback: 'The first field is the minute, and it says 0. The 3 is in the hour field.' },
            { id: 'c', text: 'At 00:03 every day', feedback: 'The order is minute first, then hour. So this is minute 0 of hour 3.' },
            { id: 'd', text: 'On the third day of every month', feedback: 'The day of the month is the third field, and it is *.' },
          ],
          correct: ['a'],
          explanation: 'Minute 0, hour 3, any day of the month, any month, any day of the week: every day at 03:00.',
        },
        {
          id: 'q2', type: 'choice', style: 'concept',
          prompt: 'Which expression runs at 09:30, Monday to Friday?',
          options: [
            { id: 'a', text: '30 9 * * 1-5' },
            { id: 'b', text: '9 30 * * 1-5', feedback: 'Minute comes first. This asks for minute 9 of hour 30, which does not exist.' },
            { id: 'c', text: '30 9 1-5 * *', feedback: 'The third field is the day of the month. This runs on the 1st to the 5th of each month.' },
            { id: 'd', text: '30 9 * 1-5 *', feedback: 'The fourth field is the month. This runs every day from January to May.' },
          ],
          correct: ['a'],
          explanation: 'Minute 30, hour 9, any day of the month, any month, and days of the week 1 to 5: Monday to Friday.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'A job runs every 10 minutes. Today one run takes 25 minutes. Nothing checks whether it is still running. What happens?',
          options: [
            { id: 'a', text: 'New runs start while it is busy, so two copies work at once.' },
            { id: 'b', text: 'The scheduler waits for the slow run to finish.', feedback: 'A plain schedule starts each run at its time, busy or not, unless you add a check.' },
            { id: 'c', text: 'The slow run is stopped at 10 minutes.', feedback: 'Nothing stops it. The schedule only starts runs.' },
          ],
          correct: ['a'],
          explanation: 'Runs start at 10 and 20 while the slow one is still going. Each of those ends before the next starts, so two copies overlap at a time. Skip a turn while a run is busy, or take a lock.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'An app runs on three servers. Each one starts the same 08:00 reminder schedule, and guards it with a `running` flag in memory. How many reminder runs happen at 08:00?',
          options: [
            { id: 'a', text: 'Three: each server has its own memory, so each sees its own flag.' },
            { id: 'b', text: 'One: the flag stops the others.', feedback: 'The flag lives in one server\'s memory. The other servers cannot see it.' },
            { id: 'c', text: 'None: the flags block each other.', feedback: 'Each server only checks its own flag, which starts as false.' },
          ],
          correct: ['a'],
          explanation: 'Memory is not shared between servers. Run the scheduler in one place, or take a lock in shared storage.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'The server was down from 02:00 to 04:00, so the 03:00 invoice job never ran. Which job copes best?',
          options: [
            { id: 'a', text: 'One that sends every invoice that is due and not yet sent.' },
            { id: 'b', text: 'One that sends only invoices dated today.', feedback: 'Tomorrow it looks only at tomorrow, so today\'s invoices are never sent.' },
            { id: 'c', text: 'One that sends every invoice ever made, each time.', feedback: 'It would catch up, but customers would get the same invoice again and again.' },
          ],
          correct: ['a'],
          explanation: '"Due and not yet sent" catches up after any gap, and is safe to run twice. That is idempotent work.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'A job is set for 02:30 by local time, in a country with daylight saving time. What can go wrong?',
          options: [
            { id: 'a', text: 'On the spring night 02:30 may not exist, so the job can be skipped. In autumn it may run twice.' },
            { id: 'b', text: 'Nothing: 02:30 happens every night.', feedback: 'When clocks jump forward from 02:00 to 03:00, there is no 02:30 that night.' },
            { id: 'c', text: 'The job runs at 02:30 UTC instead.', feedback: 'The schedule follows the zone it was given. The trouble is that local time jumps.' },
          ],
          correct: ['a'],
          explanation: 'Local clocks jump forward and back. UTC never does, so it is the safer clock for schedules.',
        },
      ],
    },
  ],
  masteryRequires: ['cron-lab', 'overlap-bug', 'cron-check'],
};

/* ================================================================== */
/* be.rate-limiting                                                     */
/* ================================================================== */

const rateLimiting: Lesson = {
  estimatedMinutes: 55,
  objectives: [
    { id: 'o1', text: 'Explain why servers limit requests per client, and what to answer when a client is over its limit.' },
    { id: 'o2', text: 'Compare fixed windows, sliding windows and token buckets, and predict how each treats a burst.' },
    { id: 'o3', text: 'Build a token bucket that refills over time and never holds more than its size.' },
    { id: 'o4', text: 'Explain why counts in memory fail with several servers, and why a proxy changes the client\'s address.' },
  ],
  newTerms: [
    { term: 'rate limiting', plain: 'Allowing each client only so many requests in a stretch of time, and turning the rest away.', concept: 'rate-limit' },
    { term: '429 Too Many Requests', plain: 'The status code a server sends when a client has gone over its request limit.' },
    { term: 'header', plain: 'A Name: value line at the top of a request or a response that describes the message, such as Retry-After: 30.', concept: 'headers' },
    { term: 'Retry-After', plain: 'A response header that tells the client how many seconds to wait before trying again.' },
    { term: 'fixed window', plain: 'A way to count: requests are counted in set blocks of time, such as each clock minute, and the count goes back to zero when a new block starts.' },
    { term: 'sliding window', plain: 'A way to count: at every moment, count the requests in the last stretch of time, such as the last 60 seconds.' },
    { term: 'token bucket', plain: 'A way to count: each client has a bucket of tokens that refills at a steady rate. Each request takes one token. No token, no entry.', concept: 'rate-limit' },
    { term: 'Redis', plain: 'A very fast program that keeps data in memory and shares it with many other programs, such as all your servers.' },
    { term: 'proxy', plain: 'A server that stands in front of your app and passes each request on to it.', concept: 'reverse-proxy' },
    { term: 'X-Forwarded-For', plain: 'A request header a proxy adds, holding the address of the real client it is passing the request on for.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Rate limiting is like a ticket machine at the door',
      intro: 'Picture a museum with a ticket machine at the door. It prints one ticket every 10 seconds, and its tray holds at most 5. You need a ticket to go in.',
      pairs: [
        { icon: '🎟️', everyday: 'The machine prints a new ticket every 10 seconds', idea: 'The [[token bucket]] refills at a steady rate' },
        { icon: '🗃️', everyday: 'The tray holds at most 5 tickets', idea: 'The bucket\'s size: the biggest burst allowed at once' },
        { icon: '🚪', everyday: 'Each visitor takes one ticket to go in', idea: 'Each request uses up one token' },
        { icon: '✋', everyday: 'Tray empty: "come back in 10 seconds"', idea: 'The server answers [[429 Too Many Requests]], with a [[Retry-After]] header' },
        { icon: '👪', everyday: 'Each family has its own machine', idea: 'Each client is counted on its own: by address, user or access key' },
      ],
      limits: 'A real machine prints paper. A server just keeps two numbers for each client: how many tokens are left, and when it last counted. And visitors wait politely, while programs may try again at once, unless you tell them how long to wait.',
    },
    {
      kind: 'text',
      heading: 'Why limit requests?',
      body: 'A program can send far more requests than a person ever could. A buggy script might ask a thousand times a second. Someone might try password after password on your sign-in page.\n\n**[[rate limiting|Rate limiting]]** puts a cap on that. Each client may send only so many requests in a stretch of time. The server turns the rest away, quickly and cheaply.\n\nIt protects your servers from overload. It also keeps things fair: one greedy client cannot slow the site down for everyone else.',
    },
    {
      kind: 'text',
      heading: 'Who counts as "one client"?',
      body: 'You need something to count by:\n\n- the **IP address**, for visitors who have not signed in;\n- the **user id**, once someone has signed in;\n- an **access key**, for programs that call your server with a key of their own.\n\nIP addresses can be shared. A whole office, or many phones on one mobile network, can come from one address. So keep limits by IP address generous, and limit signed-in users by their id.',
    },
    {
      kind: 'text',
      heading: 'Saying no, politely',
      body: 'When a client is over its limit, answer **[[429 Too Many Requests]]**. Add a **[[Retry-After]]** [[header]] that says how many seconds to wait.\n\nWell-behaved clients wait that long before they try again. Many servers also send headers that show the limit, and how many requests are left.',
    },
    {
      kind: 'code',
      heading: 'What the client gets back',
      language: 'http',
      code: 'HTTP/1.1 429 Too Many Requests\nRetry-After: 30\nContent-Type: application/json\n\n{"error": "Too many requests. Try again in 30 seconds."}',
      caption: 'The status code says what happened. Retry-After says when to come back.',
    },
    {
      kind: 'steps',
      heading: 'Three ways to count',
      steps: [
        { title: 'Fixed window', detail: 'Count the requests in each clock minute, and reset to zero when the next minute starts. It is simple and cheap. But a client can send 100 at 12:00:59 and 100 more at 12:01:00: 200 in two seconds.' },
        { title: 'Sliding window', detail: 'At every moment, count the requests in the last 60 seconds. There is no burst at the reset, because there is no reset. It costs a little more: you remember recent request times, or estimate them from the last two minutes.' },
        { title: 'Token bucket', detail: 'Each client has a bucket of tokens. Each request takes one. The bucket refills at a steady rate, up to its size. A burst up to the size is fine. After that, the client gets only the steady rate.' },
      ],
    },
    {
      kind: 'trace',
      heading: 'A fixed window in a few lines',
      intro: 'The limit is 2 requests per minute. `minute` is the number of the clock minute in which the request arrives.',
      code: `const counter = { minute: 0, count: 0 };
function allow(minute) {
  if (minute !== counter.minute) {
    counter.minute = minute;
    counter.count = 0;
  }
  counter.count = counter.count + 1;
  return counter.count <= 2;
}
console.log(allow(0), allow(0), allow(0));
console.log(allow(1));`,
      steps: [
        { line: 1, say: 'For this client, we keep the current minute and a count.', vars: { counter: '{ minute: 0, count: 0 }' } },
        { line: 7, say: 'The first request, in minute 0. Count it.', vars: { counter: '{ minute: 0, count: 1 }', minute: '0' } },
        { line: 8, say: '1 is within the limit of 2, so the answer is true.', vars: { counter: '{ minute: 0, count: 1 }', minute: '0' } },
        { line: 7, say: 'By the third request in the same minute, the count is 3.', vars: { counter: '{ minute: 0, count: 3 }', minute: '0' } },
        { line: 10, say: 'Two got in, and the third was refused.', vars: { counter: '{ minute: 0, count: 3 }' }, out: 'true true false' },
        { line: 5, say: 'A new minute has started. Remember it, and count from zero again.', vars: { counter: '{ minute: 1, count: 0 }', minute: '1' } },
        { line: 11, say: 'So this request gets in.', vars: { counter: '{ minute: 1, count: 1 }' }, out: 'true' },
      ],
    },
    {
      kind: 'text',
      heading: 'The token bucket, in numbers',
      body: 'A bucket has a **size**, such as 3, and a **refill rate**, such as 1 token per second. For each client you keep two numbers: the tokens left, and the time you last counted.\n\nWhen a request arrives, first add the tokens earned since last time: seconds passed × refill rate. Never go above the size. Then, if there is at least one token, take one and let the request in. If not, refuse it.\n\nSo a client can burst up to the size at once. Over a long time, it averages out at the refill rate.',
    },
    {
      kind: 'code',
      heading: 'Two small helpers: Math.min and Math.ceil',
      language: 'js',
      code: `// Math.min gives back the smaller number.
console.log(Math.min(3, 2));      // 2: there is room in the bucket
console.log(Math.min(3, 59));     // 3: the bucket is full, the rest is lost

// Math.ceil rounds UP to a whole number.
console.log(Math.ceil(1.2));      // 2
console.log(Math.ceil(2));        // 2: already whole

// How long until 1 token is there, at 0.4 tokens per second?
console.log(Math.ceil(1 / 0.4));  // 3, because 1 / 0.4 is 2.5`,
      caption: '`Math.min(size, tokens)` keeps the bucket from holding too much. `Math.ceil` gives a whole number for Retry-After. Rounding down would send the client back too early.',
    },
    {
      kind: 'trace',
      heading: 'A bucket of 3, refilling 1 per second',
      intro: '`now` is the time in seconds. Watch four requests arrive at once, then two more later.',
      code: 'const bucket = { size: 3, perSecond: 1, tokens: 3, last: 0 };\nfunction allow(now) {\n  const earned = (now - bucket.last) * bucket.perSecond;\n  bucket.tokens = Math.min(bucket.size, bucket.tokens + earned);\n  bucket.last = now;\n  if (bucket.tokens < 1) {\n    return false;\n  }\n  bucket.tokens = bucket.tokens - 1;\n  return true;\n}\nconsole.log(allow(0), allow(0), allow(0), allow(0));\nconsole.log(allow(2));\nconsole.log(bucket.tokens);\nconsole.log(allow(60), bucket.tokens);',
      steps: [
        { line: 1, say: 'A full bucket: 3 tokens, refilling 1 per second, last counted at time 0.', vars: { bucket: '{ size: 3, perSecond: 1, tokens: 3, last: 0 }' } },
        { line: 3, say: 'Four requests arrive at time 0. For the first, no time has passed, so nothing is earned.', vars: { bucket: '{ size: 3, perSecond: 1, tokens: 3, last: 0 }', now: '0', earned: '0' } },
        { line: 9, say: 'There is a token, so take one and let the request in. The next two requests do the same.', vars: { bucket: '{ size: 3, perSecond: 1, tokens: 2, last: 0 }', now: '0', earned: '0' } },
        { line: 6, say: 'At the fourth request, tokens is 0, which is less than 1.', vars: { bucket: '{ size: 3, perSecond: 1, tokens: 0, last: 0 }', now: '0', earned: '0' } },
        { line: 7, say: 'So it is refused, and no token is taken.', vars: { bucket: '{ size: 3, perSecond: 1, tokens: 0, last: 0 }', now: '0', earned: '0' } },
        { line: 12, say: 'Three in, one refused. The burst was as big as the bucket.', vars: { bucket: '{ size: 3, perSecond: 1, tokens: 0, last: 0 }' }, out: 'true true true false' },
        { line: 4, say: 'At time 2, two seconds have passed: 2 tokens earned. The bucket goes from 0 to 2.', vars: { bucket: '{ size: 3, perSecond: 1, tokens: 2, last: 2 }', now: '2', earned: '2' } },
        { line: 13, say: 'A token is there, so the request is let in. One token is left.', vars: { bucket: '{ size: 3, perSecond: 1, tokens: 1, last: 2 }' }, out: 'true' },
        { line: 14, say: 'Print what is left.', vars: { bucket: '{ size: 3, perSecond: 1, tokens: 1, last: 2 }' }, out: '1' },
        { line: 4, say: 'At time 60, 58 seconds have passed. 1 + 58 would be 59, but `Math.min` stops it at the size: 3.', vars: { bucket: '{ size: 3, perSecond: 1, tokens: 3, last: 60 }', now: '60', earned: '58' } },
        { line: 15, say: 'Let in, with 2 tokens left. However long a client waits, it can never save up more than 3.', vars: { bucket: '{ size: 3, perSecond: 1, tokens: 2, last: 60 }' }, out: 'true 2' },
      ],
    },
    {
      kind: 'code',
      heading: 'A limit on one Express route',
      language: 'js',
      code: 'const rateLimit = require("express-rate-limit");\n\nconst signInLimit = rateLimit({\n  windowMs: 15 * 60 * 1000,   // a window of 15 minutes\n  limit: 5,                   // 5 requests per window, for each IP address\n});\n\napp.post("/sign-in", signInLimit, signIn);',
      caption: 'express-rate-limit is popular middleware for this. By default it counts per IP address in fixed windows, keeps the counts in memory, and answers 429.',
    },
    {
      kind: 'text',
      heading: 'Many servers, one count',
      body: 'A count in your server\'s memory only counts the requests that one server sees. Run four servers, and a client gets four times the limit. A restart also wipes every count.\n\nSo apps with several servers keep the counts in shared storage, such as **[[Redis]]**. Every server adds to the same count. Redis can add one and give back the new total in a single step, so two servers never miss each other\'s request.',
    },
    {
      kind: 'text',
      heading: 'Stricter limits where it matters',
      body: 'One limit for every route is rarely right. Reading a page is cheap, but some routes are costly or risky:\n\n- **sign-in** and **password reset**, where an attacker guesses passwords;\n- routes that send emails or text messages, which cost money;\n- heavy searches and reports.\n\nGive these much lower limits. For sign-in, counting per account stops guessing on one account. Counting per IP address stops one machine trying many accounts. Many sites use both.',
    },
    {
      kind: 'text',
      heading: 'Behind a proxy',
      body: 'Many apps have a [[proxy]] in front of them. Then every request reaches your app from the proxy\'s own address. Without care, all your users share one count, and one busy user blocks everyone.\n\nThe proxy writes the real client\'s address into an [[X-Forwarded-For]] header. In Express, `app.set("trust proxy", 1)` makes `req.ip` read it. Only turn this on when a proxy really is there. Otherwise any client can write that header itself, and pick a fresh address for every request.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'A count kept in memory works for one server only',
      body: 'The default store of most rate limiters is the server\'s own memory. That is fine with one server. With four, each one counts separately, so the real limit is four times bigger. Move the counts to shared storage before you add servers.',
    },
    {
      kind: 'summary',
      points: [
        'Rate limiting caps how many requests each client may send in a stretch of time. Over the limit, answer 429 with a Retry-After header.',
        'Count by IP address, user id or access key. Give risky routes, such as sign-in, much stricter limits.',
        'Fixed windows are simple but allow a double burst at the reset. Sliding windows smooth that out.',
        'A token bucket allows bursts up to its size, then a steady rate. It refills over time, but never past its size.',
        'With several servers, keep the counts in shared storage such as Redis. Behind a proxy, trust X-Forwarded-For only when the proxy is really there.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Keeping the counts in memory while running several servers.', why: 'Each server counts on its own, so a client gets the limit once per server.', fix: 'Keep the counts in shared storage, such as Redis.' },
    { mistake: 'Running behind a proxy without telling Express.', why: 'Every request seems to come from the proxy\'s address, so all users share one count.', fix: 'Set trust proxy to match your real proxy, and never trust the header when there is no proxy.' },
    { mistake: 'Using the same limit for sign-in as for reading pages.', why: 'A limit loose enough for normal pages lets an attacker try thousands of passwords.', fix: 'Give sign-in and password reset much stricter limits, per account and per address.' },
  ],
  realWorld: [
    'Many public web services tell callers their limit, and how many requests are left, in response headers.',
    'Sign-in pages often allow only a handful of tries every few minutes.',
    'Some services sell bigger limits to paying customers: the limit is part of the price plan.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'bucket-parts',
      title: 'Warm-Up: Tokens In, Tokens Out',
      brief: 'Write four one-line functions: the sums behind a token bucket.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: multiply: `return seconds * perSecond;`.',
        'Job 2: add first, then keep the smaller number: `return Math.min(size, tokens + earned);`.',
        'Job 3: `if (tokens >= 1) return 200;`. Below it: `return 429;`.',
        'Job 4: `return Math.ceil(missing / perSecond);`.',
      ],
      starterCode: `// 1. How many tokens were earned in this many seconds?
function earnedIn(seconds, perSecond) {

}

// 2. Add the earned tokens to the bucket, but never go above size.
//    Give back the new number of tokens.
function refill(tokens, earned, size) {

}

// 3. A request arrives. With 1 token or more, give back 200.
//    Otherwise give back 429.
function statusFor(tokens) {

}

// 4. So many tokens are missing. How many seconds does it take
//    to earn them? Round UP to a whole number.
function secondsToWait(missing, perSecond) {

}

// Try it:
console.log(earnedIn(4, 2), refill(1, 8, 5), statusFor(0), secondsToWait(1, 0.4));
`,
      tests: [
        gives('t1', '4 seconds at 2 tokens per second earn 8', ['earnedIn(4, 2)', 8], ['earnedIn(3, 0.5)', 1.5]),
        gives('t2', 'A bucket with room takes every token', ['refill(1, 2, 5)', 3]),
        gives('t3', 'A bucket of size 5 never holds more than 5', ['refill(1, 8, 5)', 5]),
        gives('t4', 'With a token the answer is 200, without one it is 429', ['statusFor(1)', 200], ['statusFor(3)', 200], ['statusFor(0)', 429], ['statusFor(0.5)', 429]),
        gives('t5', 'One token at 0.4 per second takes 3 seconds, rounded up', ['secondsToWait(1, 0.4)', 3], ['secondsToWait(1, 1)', 1]),
      ],
      solution: `function earnedIn(seconds, perSecond) {
  return seconds * perSecond;
}

function refill(tokens, earned, size) {
  return Math.min(size, tokens + earned);
}

function statusFor(tokens) {
  if (tokens >= 1) return 200;
  return 429;
}

function secondsToWait(missing, perSecond) {
  return Math.ceil(missing / perSecond);
}

console.log(earnedIn(4, 2), refill(1, 8, 5), statusFor(0), secondsToWait(1, 0.4));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'token-bucket-lab',
      title: 'Build a Token Bucket',
      brief: 'Write `allow(bucket, now)`, which refills the bucket and decides whether a request may pass. Then write `retryAfter(bucket)`, the number for the Retry-After header.',
      difficulty: 3,
      xp: 160,
      hints: [
        'Tokens earned: `(now - bucket.last) * bucket.perSecond`. Add them, then use `Math.min(bucket.size, ...)` so the bucket never overflows.',
        'Set `bucket.last = now` before you decide. Then: if tokens < 1, give back false; otherwise take 1 and give back true.',
        'retryAfter: the bucket needs `1 - bucket.tokens` more tokens. Divide by perSecond, and round up with Math.ceil.',
      ],
      starterCode: '// A token bucket for one client. now is the time in seconds.\n// bucket looks like { size: 3, perSecond: 1, tokens: 3, last: 0 }\n//   size:      the most tokens the bucket can hold\n//   perSecond: how many tokens it earns each second (it can be 0.5)\n//   tokens:    how many it has right now (it can be a part, such as 0.5)\n//   last:      the time, in seconds, when tokens was last worked out\n//\n// 1. allow(bucket, now): add the tokens earned since bucket.last,\n//    but never go above bucket.size. Then set bucket.last to now.\n//    If there is at least 1 token, take 1 and give back true.\n//    Otherwise take nothing, and give back false.\nfunction allow(bucket, now) {\n  // your code here\n}\n\n// 2. retryAfter(bucket): how many whole seconds until the bucket has\n//    1 token again? Round UP with Math.ceil.\n//    If it already has 1 token or more, give back 0.\nfunction retryAfter(bucket) {\n  // your code here\n}\n\nconst b = { size: 3, perSecond: 1, tokens: 3, last: 0 };\nconsole.log(allow(b, 0), allow(b, 0), allow(b, 0), allow(b, 0));   // true true true false\nconsole.log(retryAfter(b));                                        // 1\n',
      tests: [
        allows('t1', 'A full bucket of 3 lets 3 requests in at once, then refuses the 4th', '{ size: 3, perSecond: 1, tokens: 3, last: 0 }', [0, true], [0, true], [0, true], [0, false]),
        beCheck('t2', 'A refused request takes nothing: tokens never go below 0', 'const b = { size: 2, perSecond: 1, tokens: 2, last: 0 }; for (let i = 0; i < 5; i++) allow(b, 0); same("The number of tokens after 5 requests", b.tokens, 0);'),
        allows('t3', 'The bucket refills: 2 seconds after it ran dry, 2 more requests pass, and a 3rd does not', '{ size: 3, perSecond: 1, tokens: 0, last: 0 }', [2, true], [2, true], [2, false]),
        allows('t4', 'It never holds more than its size, however long the wait', '{ size: 3, perSecond: 1, tokens: 0, last: 0 }', [1000, true], [1000, true], [1000, true], [1000, false]),
        allows('t5', 'Parts of a token add up: at 0.5 a second, a refused client gets in 1 second later', '{ size: 1, perSecond: 0.5, tokens: 1, last: 0 }', [0, true], [1, false], [2, true]),
        beCheck('t6', 'bucket.last is set to the time of each request', 'const b = { size: 3, perSecond: 1, tokens: 3, last: 0 }; allow(b, 7); same("bucket.last after a request at time 7", b.last, 7);'),
        gives('t7', 'retryAfter gives 1 for an empty bucket at 1 a second, 2 at 0.5 a second, and 0 when a token is there', ['retryAfter({ size: 3, perSecond: 1, tokens: 0, last: 0 })', 1], ['retryAfter({ size: 3, perSecond: 0.5, tokens: 0, last: 0 })', 2], ['retryAfter({ size: 3, perSecond: 0.5, tokens: 0.5, last: 0 })', 1], ['retryAfter({ size: 3, perSecond: 1, tokens: 2, last: 0 })', 0]),
      ],
      solution: 'function allow(bucket, now) {\n  const earned = (now - bucket.last) * bucket.perSecond;\n  bucket.tokens = Math.min(bucket.size, bucket.tokens + earned);\n  bucket.last = now;\n  if (bucket.tokens < 1) {\n    return false;\n  }\n  bucket.tokens = bucket.tokens - 1;\n  return true;\n}\n\nfunction retryAfter(bucket) {\n  if (bucket.tokens >= 1) {\n    return 0;\n  }\n  return Math.ceil((1 - bucket.tokens) / bucket.perSecond);\n}\n\nconst b = { size: 3, perSecond: 1, tokens: 3, last: 0 };\nconsole.log(allow(b, 0), allow(b, 0), allow(b, 0), allow(b, 0));   // true true true false\nconsole.log(retryAfter(b));                                        // 1\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'match',
      id: 'limit-match',
      title: 'Which Way of Counting?',
      brief: 'Drop each description onto the way of counting, or the place to keep counts, that it describes.',
      difficulty: 2,
      xp: 90,
      hints: [
        'Does it reset at set times? Fixed window. Does it look back from right now? Sliding window.',
        'Tokens and refills belong to the bucket.',
        'Ask: can the other servers see this count?',
      ],
      targets: [
        { id: 'fixed', label: 'Fixed window', detail: 'Counts per clock block' },
        { id: 'sliding', label: 'Sliding window', detail: 'Counts the last stretch of time' },
        { id: 'bucket', label: 'Token bucket', detail: 'Tokens that refill' },
        { id: 'memory', label: 'Counts in one server\'s memory', detail: 'Only that server sees them' },
        { id: 'shared', label: 'Counts in shared storage', detail: 'Such as Redis' },
      ],
      cards: [
        { id: 'c1', label: 'The count goes back to zero at the start of every minute', targetId: 'fixed', wrongFeedback: 'Resetting at set clock times is the fixed window.' },
        { id: 'c2', label: 'Can let through twice the limit in a moment, around the reset', targetId: 'fixed', wrongFeedback: 'The double burst happens where one block ends and the next begins.' },
        { id: 'c3', label: 'At any moment, looks back over the last 60 seconds', targetId: 'sliding', wrongFeedback: 'Looking back from right now, with no reset, is the sliding window.' },
        { id: 'c4', label: 'Allows a quick burst up to its size, then a steady rate', targetId: 'bucket', wrongFeedback: 'A size plus a steady refill is the token bucket.' },
        { id: 'c5', label: 'Earns a little more room with every second that passes', targetId: 'bucket', wrongFeedback: 'Refilling over time is what the bucket does.' },
        { id: 'c6', label: 'With four servers, a client gets four times the limit', targetId: 'memory', wrongFeedback: 'This happens when each server keeps its own count.' },
        { id: 'c7', label: 'Every count is lost when the server restarts', targetId: 'memory', wrongFeedback: 'Memory is wiped on a restart. Shared storage outlives one server.' },
        { id: 'c8', label: 'All servers add to the same count', targetId: 'shared', wrongFeedback: 'Only a count that every server can see stays correct with many servers.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'limits-check',
      title: 'Mind the Door',
      brief: 'Predict which requests get in, and spot limits that do not work.',
      difficulty: 3,
      xp: 110,
      passThreshold: 0.8,
      hints: ['Over the limit: 429, plus Retry-After.', 'A bucket refills over time, but never past its size.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'A client is over its limit. What should the server answer?',
          options: [
            { id: 'a', text: '429 Too Many Requests, with a Retry-After header' },
            { id: 'b', text: '500 Internal Server Error', feedback: '5xx means the server broke. Nothing broke: the client asked too often.' },
            { id: 'c', text: '404 Not Found', feedback: 'The page exists. Saying it does not would confuse the client.' },
            { id: 'd', text: 'No answer at all, until the client gives up', feedback: 'A clear answer is cheaper, and it tells good clients when to come back.' },
          ],
          correct: ['a'],
          explanation: '429 says "too many requests". Retry-After says how many seconds to wait.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'The limit is 100 requests per clock minute, counted in fixed windows. A client sends 100 requests at 12:00:59 and 100 more at 12:01:00. How many get in?',
          options: [
            { id: 'a', text: 'All 200, because the count resets at 12:01:00' },
            { id: 'b', text: 'Only 100', feedback: 'That is what a sliding window would do. A fixed window starts again from zero at 12:01:00.' },
            { id: 'c', text: 'None, because 200 is over the limit', feedback: 'Each block of the window sees only 100, which is within the limit.' },
          ],
          correct: ['a'],
          explanation: 'Each window counts only its own minute. Right at the reset, a client can get twice the limit through in two seconds.',
        },
        {
          id: 'q3', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? The bucket holds 2 tokens and refills 1 per second.',
          code: 'const bucket = { size: 2, perSecond: 1, tokens: 2, last: 0 };\nfunction allow(now) {\n  const earned = (now - bucket.last) * bucket.perSecond;\n  bucket.tokens = Math.min(bucket.size, bucket.tokens + earned);\n  bucket.last = now;\n  if (bucket.tokens < 1) {\n    return false;\n  }\n  bucket.tokens = bucket.tokens - 1;\n  return true;\n}\nconsole.log(allow(0), allow(0), allow(0), allow(1));',
          accept: ['true true false true'],
          explanation: 'Two tokens let the first two in. The third finds none. One second later, one token has been earned, so the fourth gets in.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'An app runs on four servers. Each one uses a rate limiter that keeps its counts in memory, with a limit of 100 per minute. Requests are shared out evenly between the servers. How many can one client really send each minute?',
          options: [
            { id: 'a', text: 'About 400: each server counts its own 100' },
            { id: 'b', text: '100: the servers share their counts', feedback: 'Memory is not shared. Each server has its own count.' },
            { id: 'c', text: '25: the limit is split four ways', feedback: 'Nothing splits the limit. Each server allows the full 100.' },
          ],
          correct: ['a'],
          explanation: 'Each server sees only its own requests. Keep the counts in shared storage, such as Redis, to get one true count.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'After a proxy is added in front of the app, every user starts getting 429 at once. Nothing else changed. What is the most likely cause?',
          options: [
            { id: 'a', text: 'Every request now comes from the proxy\'s address, so all users share one count.' },
            { id: 'b', text: 'The proxy sends every request twice.', feedback: 'A proxy passes each request on once. The address is what changed.' },
            { id: 'c', text: 'Rate limits stop working behind a proxy.', feedback: 'They still work. They just need to know the real client\'s address.' },
          ],
          correct: ['a'],
          explanation: 'Tell Express about the proxy, for example with app.set("trust proxy", 1). Then req.ip reads the real client from X-Forwarded-For.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept',
          prompt: 'Select ALL the routes that deserve a much stricter limit than ordinary pages.',
          options: [
            { id: 'a', text: 'POST /sign-in' },
            { id: 'b', text: 'POST /password-reset' },
            { id: 'c', text: 'POST /send-text-message, which costs money for each message' },
            { id: 'd', text: 'GET /logo.png', feedback: 'A small picture is cheap to send and carries no risk.' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: 'Sign-in and password reset invite password guessing. Routes that cost money per request need tight limits too.',
        },
      ],
    },
  ],
  masteryRequires: ['token-bucket-lab', 'limits-check'],
};

/* ================================================================== */
/* be.logging                                                           */
/* ================================================================== */

const logging: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Write log lines as JSON objects with a level, a message and useful fields.' },
    { id: 'o2', text: 'Choose the right level for an event: debug, info, warn or error.' },
    { id: 'o3', text: 'Explain how a request id ties together every line one request caused, even across servers.' },
    { id: 'o4', text: 'Build logging middleware that times each request and blanks out secrets before writing.' },
  ],
  newTerms: [
    { term: 'log', plain: 'A running diary a program writes about what it does, one line for each event.', concept: 'logging' },
    { term: 'structured log', plain: 'A log line written as data, such as one JSON object, instead of a free sentence. Tools can then search and count by each field.', concept: 'structured-logs' },
    { term: 'log level', plain: 'How serious a line is: debug, info, warn or error. You can choose to keep only the lines at or above a level.', concept: 'logging' },
    { term: 'request id', plain: 'A unique id given to one request and written on every log line it causes. It is also called a correlation id.', concept: 'structured-logs' },
    { term: 'header', plain: 'A Name: value line at the top of a request or a response that describes the message, such as X-Request-Id: 9f2c.', concept: 'headers' },
    { term: 'redact', plain: 'To blank out a secret before it is written down, for example by writing [REDACTED] in place of a password.' },
    { term: 'stdout', plain: 'Standard output: the stream a program\'s normal output goes to. In Node.js, console.log writes there.' },
    { term: 'pino', plain: 'A fast logging library for Node.js that writes one JSON object per line.', concept: 'pino' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A log is like a ship\'s logbook',
      intro: 'On a ship, the crew writes in the logbook all through the voyage. If something goes wrong, the logbook says what happened, and when.',
      pairs: [
        { icon: '📒', everyday: 'One entry in the logbook for each thing that happens', idea: 'One [[log]] line for each event in your program' },
        { icon: '🗂️', everyday: 'Every entry has the same columns: time, position, weather', idea: 'A [[structured log]] line has the same named fields every time' },
        { icon: '⚠️', everyday: '"Routine" or "storm warning" at the start of an entry', idea: 'The [[log level]]: debug, info, warn or error' },
        { icon: '🔢', everyday: 'The voyage number written on every entry', idea: 'A [[request id]] on every line that one request causes' },
        { icon: '🔒', everyday: 'Nobody writes the safe\'s combination in the logbook', idea: 'Passwords and card numbers never go into a log' },
      ],
      limits: 'A ship has one voyage at a time. A busy server writes thousands of lines a second, from many requests at once, all mixed together. That is why the id on every line matters so much.',
    },
    {
      kind: 'text',
      heading: 'Why logs matter',
      body: 'When something goes wrong at 3 in the morning, nobody was watching. The [[log]] is how you find out what happened.\n\nEach line records one event: a request finished, a payment failed, a job started. Later, you search the lines to rebuild the story.',
    },
    {
      kind: 'code',
      heading: 'Free text, or structured?',
      language: 'text',
      code: 'Free text:\nUser 7 could not pay, took ages (1840ms) at /pay\n\nStructured, one JSON object per line:\n{"level":"error","time":"2026-03-01T09:00:01.840Z","msg":"payment failed","userId":7,"route":"POST /pay","status":502,"durationMs":1840,"requestId":"9f2c"}',
      caption: 'A person can read both. But only the second can be searched by a tool: "every error for user 7", or "every request slower than one second".',
    },
    {
      kind: 'text',
      heading: 'Lines as data',
      body: 'A **[[structured log]]** line is one JSON object. Every line has the same basic fields: a level, a time and a short message. Then come fields that help you search, such as the route, the status, how long it took, and who asked.\n\nKeep the message short and fixed, such as "payment failed". Put the changing details in fields. Then a search for "payment failed" finds every one of them.',
    },
    {
      kind: 'trace',
      heading: 'From an object to a log line',
      intro: 'You do not type the JSON yourself. You fill an object, and `JSON.stringify` turns it into one line of text.',
      code: `const entry = { level: "info", msg: "signed in" };
entry.userId = 7;
const line = JSON.stringify(entry);
console.log(line);
const back = JSON.parse(line);
console.log(back.userId === 7);`,
      steps: [
        { line: 1, say: 'An object with the basic fields: how serious it is, and a short message.', vars: { entry: '{ level: "info", msg: "signed in" }' } },
        { line: 2, say: 'Add a detail as a field of its own. The message stays the same for every user.', vars: { entry: '{ level: "info", msg: "signed in", userId: 7 }' } },
        { line: 3, say: 'Turn the object into one piece of text.', vars: { entry: '{ level: "info", msg: "signed in", userId: 7 }', line: "'{\"level\":\"info\",\"msg\":\"signed in\",\"userId\":7}'" } },
        { line: 4, say: 'This is the log line.', vars: { line: "'{\"level\":\"info\",\"msg\":\"signed in\",\"userId\":7}'" }, out: '{"level":"info","msg":"signed in","userId":7}' },
        { line: 5, say: 'Later, a search tool reads the line and turns it back into an object.', vars: { back: '{ level: "info", msg: "signed in", userId: 7 }' } },
        { line: 6, say: 'So it can ask exact questions, such as: is this about user 7?', vars: { back: '{ level: "info", msg: "signed in", userId: 7 }' }, out: 'true' },
      ],
    },
    {
      kind: 'steps',
      heading: 'Four log levels',
      steps: [
        { title: 'debug', detail: 'Fine detail for a developer hunting a problem. Usually switched off in the live app, because there is so much of it.' },
        { title: 'info', detail: 'Normal events worth keeping: a request finished, a user signed up, a job ran.' },
        { title: 'warn', detail: 'Something unexpected that was handled: a slow answer, a retry that worked, a request the client got wrong.' },
        { title: 'error', detail: 'Something failed and needs a person to look: a payment did not go through, a job gave up.' },
      ],
    },
    {
      kind: 'text',
      heading: 'A level from the status code',
      body: 'For finished requests, many servers choose the level from the status code:\n\n- **500 and above**: the server failed, so `error`.\n- **400 to 499**: the client got something wrong, so `warn`.\n- **everything else**: `info`.\n\nIn code, ask about the biggest numbers first. A status of 502 is also "400 or more", so the other order would call it a warning.',
    },
    {
      kind: 'code',
      heading: 'Writing lines with pino',
      language: 'js',
      code: 'const logger = require("pino")();\n\nlogger.info({ userId: 7, route: "POST /pay" }, "payment started");\nlogger.error({ userId: 7, status: 502 }, "payment failed");',
      caption: 'Fields first, then the message. [[pino]] adds the time and the level by itself, and writes one JSON line for each call. By default it writes the level as a number: 30 means info, 50 means error.',
    },
    {
      kind: 'text',
      heading: 'One id to follow one request',
      body: 'A busy server handles many requests at once, so their lines are mixed together. To pick out one request, give it a **[[request id]]**.\n\nA small piece of middleware does this at the very start. If the request already carries an id in an X-Request-Id [[header]], reuse it. Otherwise, make a new random one. Then:\n\n- write the id on every line this request causes;\n- send it back in the response, so a user can quote it to support;\n- pass it on when this server calls another one, so that server\'s lines carry it too.',
    },
    {
      kind: 'code',
      heading: 'Request id middleware',
      language: 'js',
      code: 'app.use((req, res, next) => {\n  req.id = req.get("x-request-id") || crypto.randomUUID();   // reuse it, or make one\n  res.set("X-Request-Id", req.id);                           // tell the caller\n  next();\n});',
      caption: '`req.get` reads a request header. `crypto.randomUUID()` makes a long random id. Only reuse an incoming id if it looks like one: short, with just letters, digits and dashes.',
    },
    {
      kind: 'code',
      heading: 'How long did the request take?',
      language: 'js',
      code: `app.use((req, res, next) => {
  const start = performance.now();          // a stopwatch, in milliseconds
  res.on("finish", () => {                  // runs once the answer has gone out
    const durationMs = Math.round(performance.now() - start);
    logger.info({ requestId: req.id, status: res.statusCode, durationMs }, "request finished");
  });
  next();                                   // now let the route do its work
});`,
      caption: 'Read the clock before, read it again after, and take the difference. The route may still be working when `next()` comes back. So the line is written when the "finish" event says that the answer has been sent.',
    },
    {
      kind: 'sequence',
      heading: 'Following one checkout through two services',
      intro: 'A payment fails. Watch the same id travel with the request, then find every line about it.',
      lanes: [
        { id: 'browser', label: 'Browser', icon: '🖥️', sub: 'a shopper' },
        { id: 'orders', label: 'Orders server', icon: '🗄️', sub: 'takes the order' },
        { id: 'payments', label: 'Payments service', icon: '💳', sub: 'charges the card' },
        { id: 'logs', label: 'Log store', icon: '📒', sub: 'collects every line' },
        { id: 'support', label: 'Support team', icon: '🔍', sub: 'answers the shopper' },
      ],
      steps: [
        { from: 'browser', to: 'orders', label: 'POST /checkout', note: 'A shopper pays for an order. The request carries no id yet.' },
        { from: 'orders', label: 'makes request id 9f2c', note: 'The middleware gives this request a fresh [[request id]].' },
        { from: 'orders', to: 'logs', label: 'info: checkout started (9f2c)', note: 'Every line this request causes carries the id.' },
        { from: 'orders', to: 'payments', label: 'charge card, X-Request-Id: 9f2c', note: 'The orders server passes the same id on, in a header, when it calls the payments service.' },
        { from: 'payments', to: 'logs', label: 'error: card service down (9f2c)', note: 'The payments service writes its own line about the failure, with the same id.', tone: 'bad' },
        { from: 'payments', to: 'orders', label: '502 Bad Gateway', note: 'The payments service could not reach the card service.', tone: 'bad' },
        { from: 'orders', to: 'logs', label: 'error: payment failed (9f2c)', note: 'The orders server writes its line too.', tone: 'bad' },
        { from: 'orders', to: 'browser', label: '502, X-Request-Id: 9f2c', note: 'The error page shows the id: "Please quote 9f2c if you contact us."', tone: 'bad' },
        { from: 'support', to: 'logs', label: 'search requestId 9f2c', note: 'The shopper writes in and quotes the id. Support searches for it.' },
        { from: 'logs', to: 'support', label: '3 lines from 2 services', note: 'Every line about this one checkout, from both services, in order. The cause is clear: the card service was down.', tone: 'good' },
      ],
    },
    {
      kind: 'text',
      heading: 'Never log secrets',
      body: 'Logs are read by many people and tools, and they are often kept for months. A password in a log line is a leaked password.\n\nNever write these into a log:\n\n- passwords, and the codes in password-reset links;\n- sign-in tokens and access keys;\n- full card numbers;\n- any other secret.\n\nIf a value might hold one, [[redact]] it first: write "[REDACTED]" in its place. Logging libraries, pino included, can do this for named fields.',
    },
    {
      kind: 'code',
      heading: 'Copy an object, and change the copy only',
      language: 'js',
      code: `const body = { email: "ada@example.com", password: "hunter2" };

const copy = {};
for (const key of Object.keys(body)) {   // "email", then "password"
  copy[key] = body[key];
}
copy.password = "[REDACTED]";

console.log(copy.password);   // [REDACTED]
console.log(body.password);   // hunter2: the original is unchanged`,
      caption: '`Object.keys(body)` is a list of the names in an object. The loop copies one field after another. Change only the copy: the route still needs the real password to check the sign-in.',
    },
    {
      kind: 'text',
      heading: 'Where the lines go',
      body: 'Write log lines to **[[stdout]]**, the program\'s normal output. Do not manage log files yourself. The platform that runs your app collects the lines and sends them to a log store, where you search them.\n\nKeep logging cheap. A request should not wait while each line travels across the network. That is one reason libraries such as pino are built to be fast.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Never log a request body as it is',
      body: 'Writing `req.body` into every line feels helpful. It is also the quickest way to leak every password and card number your users send. Log only the fields you need. If you must log a body, redact the secret fields first.',
    },
    {
      kind: 'summary',
      points: [
        'Write each log line as one JSON object: level, time, a short fixed message, and fields such as route, status and duration.',
        'Use the levels: debug for detail, info for normal events, warn for handled surprises, error for failures.',
        'Give every request an id. Write it on every line, send it back in the response, and pass it on to other services.',
        'Never log passwords, tokens, card numbers or other secrets. Redact them first.',
        'Write to stdout and let the platform collect the lines. Keep logging cheap.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Logging whole request bodies, passwords included.', why: 'Logs are kept for months and read by many people and tools, so every secret in them leaks.', fix: 'Log only the fields you need, and redact secret fields first.' },
    { mistake: 'Writing free sentences that change every time.', why: 'Tools cannot filter or count them, so finding one problem among millions of lines is slow.', fix: 'Write one JSON object per line, with a fixed message and the details in fields.' },
    { mistake: 'Leaving out a request id.', why: 'Lines from many requests are mixed together, so you cannot tell which lines belong to the failing one.', fix: 'Give each request an id in middleware, and put it on every line it causes.' },
  ],
  realWorld: [
    'Error pages often show a request id. Support asks for it, then searches the logs for that id.',
    'Log search tools can filter millions of JSON lines by any field in a few seconds.',
    'Card payment rules forbid keeping full card numbers where people can read them, and that includes logs.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'first-lines',
      title: 'Warm-Up: Four Entries for the Logbook',
      brief: 'Write four small functions for log lines. The next exercise builds a whole logger from such parts.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `return JSON.stringify({ level: level, msg: msg, userId: userId });`. Keep this order of fields.',
        'Job 2: `if (durationMs > 1000) return "warn";`. Below it: `return "info";`.',
        'Job 3: `if (incoming !== undefined) return incoming;`. Below it: `return fresh;`.',
        'Job 4: make a new object: `return { email: body.email, password: "[REDACTED]" };`.',
      ],
      starterCode: `// 1. Give back one log line: the JSON text of an object
//    with the fields level, msg and userId, in this order.
function makeLine(level, msg, userId) {

}

// 2. A request took this many milliseconds.
//    More than 1000 is slow: give back "warn". Otherwise "info".
function levelForTime(durationMs) {

}

// 3. Choose the request id. incoming is the id the request carried,
//    or undefined if it carried none. Then use the fresh one.
function chooseId(incoming, fresh) {

}

// 4. body looks like { email: "...", password: "..." }.
//    Give back a NEW object with the same email,
//    and "[REDACTED]" as the password.
function hidePassword(body) {

}

// Try it:
console.log(makeLine("info", "signed in", 7));
console.log(levelForTime(1840), chooseId(undefined, "req-1"));
console.log(hidePassword({ email: "ada@example.com", password: "hunter2" }));
`,
      tests: [
        gives('t1', 'makeLine gives back one line of JSON text', ['makeLine("info", "signed in", 7)', '{"level":"info","msg":"signed in","userId":7}']),
        gives('t2', '1840 milliseconds is a warning, 35 and exactly 1000 are not', ['levelForTime(1840)', 'warn'], ['levelForTime(35)', 'info'], ['levelForTime(1000)', 'info']),
        gives('t3', 'An id that came with the request is kept, otherwise the fresh one is used', ['chooseId("abc-123", "req-1")', 'abc-123'], ['chooseId(undefined, "req-1")', 'req-1']),
        beCheck('t4', 'hidePassword gives back a new object, and the old one keeps its password', 'const b = { email: "a@example.com", password: "x1" }; gave("hidePassword", hidePassword(b), { email: "a@example.com", password: "[REDACTED]" }); must(b.password === "x1", "The original object was changed too. Make a new object.");'),
      ],
      solution: `function makeLine(level, msg, userId) {
  return JSON.stringify({ level: level, msg: msg, userId: userId });
}

function levelForTime(durationMs) {
  if (durationMs > 1000) return "warn";
  return "info";
}

function chooseId(incoming, fresh) {
  if (incoming !== undefined) return incoming;
  return fresh;
}

function hidePassword(body) {
  return { email: body.email, password: "[REDACTED]" };
}

console.log(makeLine("info", "signed in", 7));
console.log(levelForTime(1840), chooseId(undefined, "req-1"));
console.log(hidePassword({ email: "ada@example.com", password: "hunter2" }));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'logger-lab',
      title: 'The Ship\'s Logger',
      brief: 'Write logging middleware that gives each request an id, times it, and writes one JSON line, with secrets redacted.',
      difficulty: 3,
      xp: 170,
      hints: [
        'In redact, start with an empty object. Loop over `Object.keys(body)`, and copy each field, or "[REDACTED]" if `SECRET_FIELDS.includes(key)`.',
        'In levelFor, check the biggest case first: `status >= 500`, then `status >= 400`.',
        'In requestLogger: set req.id and the response header, then `const start = clock();`, call `next()`, and work out `clock() - start`.',
      ],
      starterCode: '// A small model of a request logger. Here next() runs the whole route at once.\n// (Real Express would wait for the response to finish before logging.)\nconst lines = [];   // every line the logger writes ends up here\nfunction writeLine(entry) {\n  lines.push(JSON.stringify(entry));\n}\nconst SECRET_FIELDS = ["password", "token", "cardNumber"];\nlet lastId = 0;\n\n// 1. redact(body): give back a NEW object with the same fields as body,\n//    but every field named in SECRET_FIELDS is set to "[REDACTED]".\n//    Do not change body itself.\nfunction redact(body) {\n  // your code here\n}\n\n// 2. levelFor(status): "error" for 500 and above, "warn" for 400 to 499,\n//    and "info" for everything else.\nfunction levelFor(status) {\n  // your code here\n}\n\n// 3. requestLogger(req, res, next, clock): logging middleware.\n//    - req.id: use req.headers["x-request-id"] if it is there.\n//      Otherwise add 1 to lastId, and use "req-" + lastId.\n//    - Put the same id in res.headers["x-request-id"].\n//    - Read clock() before and after next(), to work out durationMs.\n//    - Then write ONE line with writeLine:\n//      { level, msg: "request finished", requestId, method, path, status, durationMs, body }\n//      where level is levelFor(res.status), status is res.status,\n//      and body is redact(req.body).\nfunction requestLogger(req, res, next, clock) {\n  // your code here\n}\n\n// These lines try your logger. Leave them as they are.\nlet time = 1000;\nconst clock = () => time;\nfunction handle(req, status, ms) {\n  const res = { status: 200, headers: {} };\n  requestLogger(req, res, () => {\n    time = time + ms;\n    res.status = status;\n  }, clock);\n  return res;\n}\nconst signInBody = { email: "ada@example.com", password: "hunter2" };\nconst res1 = handle({ method: "POST", path: "/sign-in", headers: {}, body: signInBody }, 200, 35);\nconst res2 = handle({ method: "GET", path: "/orders/9", headers: { "x-request-id": "abc-123" }, body: {} }, 404, 4);\nconst res3 = handle({ method: "POST", path: "/pay", headers: {}, body: { cardNumber: "4111111111111111", amount: 20 } }, 502, 1840);\nlines.forEach((line) => console.log(line));\n',
      tests: [
        gives('t1', 'redact hides the password and keeps the other fields', ['redact({ email: "a@example.com", password: "x" })', { email: 'a@example.com', password: '[REDACTED]' }]),
        beCheck('t2', 'redact gives back a new object, and leaves the original alone', 'const o = { token: "t1", n: 1 }; const r = redact(o); gave("redact", r, { token: "[REDACTED]", n: 1 }); must(r !== o && o.token === "t1", "The original object was changed. Fill a new object instead.");'),
        gives('t3', 'levelFor gives error for 500 and 502, warn for 400 and 404, info for 200 and 201', ['levelFor(500)', 'error'], ['levelFor(502)', 'error'], ['levelFor(400)', 'warn'], ['levelFor(404)', 'warn'], ['levelFor(200)', 'info'], ['levelFor(201)', 'info']),
        beCheck('t4', 'Exactly one JSON line is written for each request', 'same("The number of lines after 3 requests", lines.length, 3);'),
        lineHas('t5', 'A request without an id gets a new one, and it is sent back in the response', 0, { requestId: 'req-1' }, 'same("The id in the headers of the response", res1.headers["x-request-id"], "req-1");'),
        lineHas('t6', 'An incoming x-request-id is reused, and new ids keep counting: req-2 comes next', 1, { requestId: 'abc-123' }, 'same("The id in the headers of response 2", res2.headers["x-request-id"], "abc-123"); must(lines.length > 2, "There is no line 3."); same("The requestId in line 3", JSON.parse(lines[2]).requestId, "req-2"); same("The id in the headers of response 3", res3.headers["x-request-id"], "req-2");'),
        lineHas('t7', 'Each line has the level, message, method, path, status and duration', 2, { level: 'error', msg: 'request finished', method: 'POST', path: '/pay', status: 502, durationMs: 1840 }),
        lineHas('t8', 'No secret reaches the log, and the original body still holds its password', 0, {}, 'const all = lines.join(" "); must(!all.includes("hunter2"), "The password hunter2 is in the log."); must(!all.includes("4111111111111111"), "The card number is in the log."); must(l.body !== undefined, "The line has no body."); same("The email in line 1", l.body.email, "ada@example.com"); same("The password in the original body", signInBody.password, "hunter2");'),
      ],
      solution: '// A small model of a request logger. Here next() runs the whole route at once.\n// (Real Express would wait for the response to finish before logging.)\nconst lines = [];   // every line the logger writes ends up here\nfunction writeLine(entry) {\n  lines.push(JSON.stringify(entry));\n}\nconst SECRET_FIELDS = ["password", "token", "cardNumber"];\nlet lastId = 0;\n\nfunction redact(body) {\n  const copy = {};\n  for (const key of Object.keys(body)) {\n    if (SECRET_FIELDS.includes(key)) {\n      copy[key] = "[REDACTED]";\n    } else {\n      copy[key] = body[key];\n    }\n  }\n  return copy;\n}\n\nfunction levelFor(status) {\n  if (status >= 500) {\n    return "error";\n  }\n  if (status >= 400) {\n    return "warn";\n  }\n  return "info";\n}\n\nfunction requestLogger(req, res, next, clock) {\n  if (req.headers["x-request-id"] !== undefined) {\n    req.id = req.headers["x-request-id"];\n  } else {\n    lastId = lastId + 1;\n    req.id = "req-" + lastId;\n  }\n  res.headers["x-request-id"] = req.id;\n  const start = clock();\n  next();\n  writeLine({\n    level: levelFor(res.status),\n    msg: "request finished",\n    requestId: req.id,\n    method: req.method,\n    path: req.path,\n    status: res.status,\n    durationMs: clock() - start,\n    body: redact(req.body),\n  });\n}\n\n// These lines try your logger. Leave them as they are.\nlet time = 1000;\nconst clock = () => time;\nfunction handle(req, status, ms) {\n  const res = { status: 200, headers: {} };\n  requestLogger(req, res, () => {\n    time = time + ms;\n    res.status = status;\n  }, clock);\n  return res;\n}\nconst signInBody = { email: "ada@example.com", password: "hunter2" };\nconst res1 = handle({ method: "POST", path: "/sign-in", headers: {}, body: signInBody }, 200, 35);\nconst res2 = handle({ method: "GET", path: "/orders/9", headers: { "x-request-id": "abc-123" }, body: {} }, 404, 4);\nconst res3 = handle({ method: "POST", path: "/pay", headers: {}, body: { cardNumber: "4111111111111111", amount: 20 } }, 502, 1840);\nlines.forEach((line) => console.log(line));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'logging-check',
      title: 'Read the Logbook',
      brief: 'Choose good log lines and levels, and spot logs that leak secrets.',
      difficulty: 2,
      xp: 110,
      passThreshold: 0.8,
      hints: ['A tool can search fields. It cannot easily search a free sentence.', 'Ask: if this line leaked, what would an attacker learn?'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'concept',
          prompt: 'Which log line can a tool most easily search for "every error for user 7"?',
          options: [
            { id: 'a', text: '{"level":"error","msg":"payment failed","userId":7,"status":502}' },
            { id: 'b', text: 'Oh no!! user seven had a problem paying :(', feedback: 'A tool cannot reliably find "seven" or tell how serious this is.' },
            { id: 'c', text: 'ERROR payment failed', feedback: 'It has a level, but no user id, so you cannot tell whose payment it was.' },
          ],
          correct: ['a'],
          explanation: 'A structured line has named fields. A tool can filter on level = error and userId = 7 directly.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'The card service is down, and a customer\'s payment did not go through. Which level fits this line best?',
          options: [
            { id: 'a', text: 'error' },
            { id: 'b', text: 'debug', feedback: 'Debug lines are usually switched off in the live app. A failed payment must be seen.' },
            { id: 'c', text: 'info', feedback: 'Info is for normal events. A failed payment is not normal.' },
            { id: 'd', text: 'warn', feedback: 'Warn is for surprises that were handled. This failure was not handled: the payment failed.' },
          ],
          correct: ['a'],
          explanation: 'Something failed and a person needs to look. That is what error is for.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'A shopper quotes the id 9f2c from an error page. Why is this id so useful?',
          options: [
            { id: 'a', text: 'Every line that request caused, on every service it reached, carries the same id. One search finds them all.' },
            { id: 'b', text: 'It is the shopper\'s password, so support can sign in as them.', feedback: 'A request id is not a secret, and it never lets anyone sign in.' },
            { id: 'c', text: 'It tells the server to try the payment again.', feedback: 'It does nothing by itself. It is a label for finding log lines.' },
          ],
          correct: ['a'],
          explanation: 'The request id ties one request\'s lines together, even when they were mixed with thousands of others.',
        },
        {
          id: 'q4', type: 'choice', style: 'code-reading',
          prompt: 'This line runs on every sign-in. What is wrong with it?',
          code: 'logger.info({ body: req.body }, "sign-in attempt");',
          options: [
            { id: 'a', text: 'The body holds the password, so every password ends up in the log.' },
            { id: 'b', text: 'Sign-ins should be logged at the debug level.', feedback: 'Info is fine for a sign-in. The problem is what the line contains.' },
            { id: 'c', text: 'Nothing: logs are private.', feedback: 'Logs are read by many people and tools, and kept for months. They are not a safe place for passwords.' },
          ],
          correct: ['a'],
          explanation: 'Log only what you need, such as the user id and the result. Redact any secret field first.',
        },
        {
          id: 'q5', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'const entry = { msg: "signed in", userId: 7, password: "hunter2" };\nentry.password = "[REDACTED]";\nconsole.log(JSON.stringify(entry));',
          accept: ['{"msg":"signed in","userId":7,"password":"[REDACTED]"}'],
          explanation: 'The password is replaced before the line is written. JSON.stringify then turns the object into one line of JSON text.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'Where should a Node.js server send its log lines?',
          options: [
            { id: 'a', text: 'To stdout, and let the platform that runs the app collect them' },
            { id: 'b', text: 'Over the network to a log store, waiting for each line before answering the request', feedback: 'Then every request waits for logging. Keep logging cheap.' },
            { id: 'c', text: 'Into a file inside the public folder, so anyone can read it', feedback: 'Logs hold private details. They must never be public.' },
          ],
          correct: ['a'],
          explanation: 'Writing to stdout is cheap. The platform gathers the lines and ships them to a store you can search.',
        },
      ],
    },
  ],
  masteryRequires: ['logger-lab', 'logging-check'],
};

/* ================================================================== */
/* be.api-docs                                                          */
/* ================================================================== */

const apiDocs: Lesson = {
  estimatedMinutes: 55,
  objectives: [
    { id: 'o1', text: 'List what a client needs to know about every endpoint.' },
    { id: 'o2', text: 'Read an OpenAPI description: paths, methods, parameters, request bodies, responses and schemas.' },
    { id: 'o3', text: 'Build a small checker that tests whether a value matches a schema.' },
    { id: 'o4', text: 'Explain how tools keep documentation and server in step, and how to announce a change.' },
  ],
  newTerms: [
    { term: 'API documentation', plain: 'The written contract of an API: every endpoint, what to send, what comes back, and which errors can happen.' },
    { term: 'OpenAPI', plain: 'A standard way to describe a REST API in one YAML or JSON file. Tools read the file to draw docs, make code and run checks.', concept: 'openapi' },
    { term: 'YAML', plain: 'A text format for data that uses indentation instead of brackets. People find it easier to write by hand than JSON.' },
    { term: 'schema', plain: 'A description of the shape a value must have: its type, its fields, and which fields are required.' },
    // concept: the react-refs prose pattern also matches the bare word "ref" in "$ref". This term is
    // OpenAPI's pointer, not a React ref; naming the concept only lets this lesson write "$ref".
    { term: '$ref', plain: 'OpenAPI\'s pointer to a shape defined elsewhere in the same file, such as #/components/schemas/Note. The shape is written once and used in many places.', concept: 'react-refs' },
    { term: 'UI', plain: 'Short for user interface: the part of a program that a person sees and uses.', concept: 'user-experience' },
    { term: 'Swagger UI', plain: 'A tool that turns an OpenAPI file into a web page, where you can read each endpoint and try it out.', concept: 'openapi' },
    { term: 'Redoc', plain: 'A tool that turns an OpenAPI file into a tidy documentation page.', concept: 'redoc' },
    { term: 'contract test', plain: 'A test that sends real requests to your server and checks that every answer matches what the OpenAPI file says.' },
    { term: 'deprecated', plain: 'Still working for now, but due to be removed. Clients should move to the replacement.' },
    { term: 'changelog', plain: 'A dated list of what changed in each version, so clients can see what affects them.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'API documentation is like a restaurant menu',
      intro: 'A good menu lets you order without walking into the kitchen. Good API documentation lets developers use your API without reading your code.',
      pairs: [
        { icon: '📜', everyday: 'The menu itself', idea: 'The [[API documentation]]: the contract your API offers' },
        { icon: '🍝', everyday: 'Each dish, with its name and price', idea: 'Each endpoint: a method and a path, such as GET /notes/{id}' },
        { icon: '🥕', everyday: 'The ingredients and choices: "with rice or chips"', idea: 'The inputs: route parameters, query parameters and the request body' },
        { icon: '🍽️', everyday: 'A photo of what arrives on the plate', idea: 'The response: its [[schema]], and an example' },
        { icon: '⚠️', everyday: 'Allergy warnings', idea: 'The error responses, such as 404 and 400' },
      ],
      limits: 'Only people read a menu. Programs read an [[OpenAPI]] file too, and turn it into code and checks. And a slightly wrong menu is a nuisance, but a wrong API description breaks every app built on it.',
    },
    {
      kind: 'text',
      heading: 'Clients need a contract',
      body: 'Other developers build apps on your API: a phone app, a partner\'s website, another team\'s server. They cannot read your code. For every endpoint, they need to know:\n\n- the method and the path;\n- what to send: route parameters, query parameters and the body;\n- what comes back for each status code, errors included;\n- which requests need a signed-in user;\n- an example of each.\n\nThat contract is your **[[API documentation]]**.',
    },
    {
      kind: 'text',
      heading: 'Hand-written pages drift',
      body: 'A page written once by hand soon goes out of date. Someone renames the field name to title in the code, and forgets the page. Every app built from the page now breaks.\n\nThe fix: keep one exact description that programs can read, next to the code. Then check the server against it automatically.',
    },
    {
      kind: 'code',
      heading: 'YAML next to JSON',
      language: 'text',
      code: `The same data, written twice.

JSON:
{ "note": { "id": 1, "text": "Buy milk", "tags": ["food", "home"] } }

YAML:
note:
  id: 1
  text: Buy milk
  tags:
    - food
    - home`,
      caption: '[[YAML]] has no brackets here. Lines that are further to the right belong to the line above them. A dash starts one item of a list. A short list may also be written as [food, home].',
    },
    {
      kind: 'text',
      heading: 'OpenAPI: the whole API in one file',
      body: '**[[OpenAPI]]** is the most common format for that description. You write it in **[[YAML]]**, or in JSON. Its main parts:\n\n- **info**: the API\'s name, and the version of this description.\n- **paths**: every path, then each method on it. Each method lists its parameters, its request body and its responses.\n- **responses**: one entry for each status code, each with a [[schema]] for the body.\n- **components**: shapes that are used in many places, defined once. Other parts point to them with [[$ref]].',
    },
    {
      kind: 'code',
      heading: 'One endpoint, described',
      language: 'text',
      code: 'openapi: 3.1.0\ninfo:\n  title: Notes API\n  version: 1.2.0\npaths:\n  /notes/{id}:\n    get:\n      summary: Get one note\n      parameters:\n        - name: id\n          in: path\n          required: true\n          schema:\n            type: integer\n      responses:\n        "200":\n          description: The note\n          content:\n            application/json:\n              schema:\n                $ref: "#/components/schemas/Note"\n        "404":\n          description: No note has this id\ncomponents:\n  schemas:\n    Note:\n      type: object\n      required: [id, text]\n      properties:\n        id:\n          type: integer\n        text:\n          type: string',
      caption: 'In YAML, indentation shows what belongs inside what. Status codes are written in quotes, because each one is a name here, not a number.',
    },
    {
      kind: 'pipeline',
      heading: 'Reading one endpoint',
      intro: 'Step through the description above the way a client developer would.',
      stages: [
        { name: 'Find the path', detail: '/notes/{id} sits under paths. The {id} part is a route parameter.', view: 'paths:\n  /notes/{id}:' },
        { name: 'Pick the method', detail: 'Under the path sits get. Other methods on the same path, such as delete, would sit beside it.', view: '    get:\n      summary: Get one note' },
        { name: 'Read the parameters', detail: 'id comes from the path. It is required, and it must be an integer: a whole number.', view: 'name: id\nin: path\nrequired: true\nschema: { type: integer }' },
        { name: 'Read the success answer', detail: '"200" means a Note comes back, as JSON.', view: '"200":\n  application/json\n  schema → Note' },
        { name: 'Follow the $ref', detail: 'The Note shape is defined once, under components. It needs a whole-number id and a text.', view: 'Note:\n  required: [id, text]\n  id: integer\n  text: string' },
        { name: 'Read the errors', detail: '"404" says what happens when no note has that id. Now the client knows every answer to expect.', view: '"404": No note has this id' },
      ],
    },
    {
      kind: 'code',
      heading: 'Sending a body: POST /notes',
      language: 'text',
      code: '  /notes:\n    post:\n      summary: Create a note\n      requestBody:\n        required: true\n        content:\n          application/json:\n            schema:\n              $ref: "#/components/schemas/NewNote"\n            example:\n              text: Buy milk\n      responses:\n        "201":\n          description: The new note, with its id\n        "400":\n          description: The text is missing or empty',
      caption: 'requestBody says what to send. The example shows a real one. Both the success and the error are described.',
    },
    {
      kind: 'text',
      heading: 'Checking a value against a schema',
      body: 'A [[schema]] is exact, so a program can compare a real answer with it. Contract tests do that. In JavaScript, a schema is a plain object:\n\n`{ type: "object", required: ["id", "text"], properties: { id: { type: "integer" }, text: { type: "string" } } }`\n\nThe checker asks simple questions. Is the value of the right type? Is every required field there? Does each field match its own small schema?',
    },
    {
      kind: 'code',
      heading: 'What kind of value is this?',
      language: 'js',
      code: `console.log(typeof "milk");          // string
console.log(typeof 3.5);             // number
console.log(Number.isInteger(3.5));  // false: not a whole number

// typeof says "object" for three very different things:
console.log(typeof { id: 1 });       // object
console.log(typeof [1, 2]);          // object, but it is a list
console.log(typeof null);            // object, but it is empty

console.log(Array.isArray([1, 2]));    // true: this finds the lists
console.log(Array.isArray({ id: 1 })); // false`,
      caption: 'So a real object has three signs: `typeof` says "object", it is not `null`, and `Array.isArray` says false.',
    },
    {
      kind: 'trace',
      heading: 'Which required fields are missing?',
      intro: 'The schema wants an id and a text. The value has only a text.',
      code: `const schema = { type: "object", required: ["id", "text"] };
const value = { text: "Buy milk" };
for (const name of schema.required) {
  console.log(name, value[name] !== undefined);
}
console.log(Object.keys(value));
console.log(schema.properties || {});`,
      steps: [
        { line: 1, say: 'The schema lists the fields that must be there.', vars: { schema: '{ type: "object", required: ["id", "text"] }' } },
        { line: 2, say: 'The answer of the server, to be checked.', vars: { value: '{ text: "Buy milk" }' } },
        { line: 3, say: 'Go through the list of required names.', vars: { value: '{ text: "Buy milk" }', name: '"id"' } },
        { line: 4, say: '`value["id"]` is undefined, so the id is missing. This value breaks the contract.', vars: { value: '{ text: "Buy milk" }', name: '"id"' }, out: 'id false' },
        { line: 4, say: 'The text is there.', vars: { value: '{ text: "Buy milk" }', name: '"text"' }, out: 'text true' },
        { line: 6, say: '`Object.keys` gives a list of the names in an object. With it you can loop over every field.', vars: { value: '{ text: "Buy milk" }' }, out: '[ "text" ]' },
        { line: 7, say: 'This schema has no properties. `|| {}` means: if there is nothing, use an empty object. Then a loop over it simply does nothing.', vars: { value: '{ text: "Buy milk" }' }, out: '{}' },
      ],
    },
    {
      kind: 'code',
      heading: 'Every item of a list',
      language: 'js',
      code: `const ids = [1, 2, "3"];

let allFine = true;
for (const id of ids) {
  if (!Number.isInteger(id)) allFine = false;
}
console.log(allFine);                                 // false

console.log(ids.every((id) => Number.isInteger(id))); // false, in one line`,
      caption: '`every` runs the test on the items. It gives back true only if all of them pass. For an empty list it gives back true, because no item fails.',
    },
    {
      kind: 'text',
      heading: 'One file, many uses',
      body: 'Because the file is exact, tools can read it:\n\n- **[[Swagger UI]]** and **[[Redoc]]** turn it into a documentation website. Swagger UI even lets you try each request from the browser.\n- Code makers read it and write ready-made client code, in many languages.\n- **[[contract test|Contract tests]]** send real requests to your server, and check that each answer matches the description.\n\nSome teams write the file first, then build the server to match. Others make the file from their route code. Both work, as long as a tool keeps the file and the server in step.',
    },
    {
      kind: 'text',
      heading: 'Errors, examples and change',
      body: 'Describe the errors as carefully as the successes. Use one error shape everywhere, such as {"error": {"code": "not_found", "message": "No note has id 42"}}. There is even a standard shape, called problem details (RFC 9457).\n\nGive an example for every request and response. Developers copy examples far more often than they read schemas.\n\nWhen something changes, write it in a [[changelog]]. Before you remove an endpoint or a field, mark it [[deprecated]], with `deprecated: true`, and announce a date. Keep it working until then. Or put breaking changes in a new version, such as /v2.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'A description nobody checks is wrong',
      body: 'If no tool compares the file with the real server, the two drift apart, just like a hand-written page. Run contract tests on every change, so a difference shows up before any client meets it.',
    },
    {
      kind: 'summary',
      points: [
        'Clients need a contract for every endpoint: method and path, inputs, every response with its status code, and examples.',
        'OpenAPI describes a whole API in one YAML or JSON file: paths, methods, parameters, request bodies, responses and schemas.',
        'Shared shapes live under components, and $ref points to them, so each shape is written once.',
        'Tools turn the file into docs pages and client code. Contract tests check that the server keeps its word.',
        'Describe errors too, keep a changelog, and mark things deprecated, with a date, before you remove them.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Describing only the happy answer, such as 200, and leaving out the errors.', why: 'Clients cannot handle a 404 or a 400 they were never told about, so their apps break in odd ways.', fix: 'List every status code an endpoint can answer, with the error shape and an example.' },
    { mistake: 'Writing the docs once by hand and never checking them.', why: 'The code changes and the page does not, so clients build on a contract the server no longer keeps.', fix: 'Keep an OpenAPI file next to the code, and run contract tests on every change.' },
    { mistake: 'Renaming or removing a field without warning.', why: 'Every app that reads the old field breaks the moment the change goes live.', fix: 'Mark it deprecated, announce a date in the changelog, and keep it working until then, or add a new version.' },
  ],
  realWorld: [
    'Many large companies publish an OpenAPI file for their API, so developers can make client code in their own language.',
    'Many web frameworks can produce an OpenAPI file from the route code itself.',
    'Interactive docs pages let developers try a request in the browser before they write any code.',
  ],
  activities: [
    {
      kind: 'match',
      id: 'openapi-match',
      title: 'Where Does It Go?',
      brief: 'Drop each piece of information onto the part of an OpenAPI file where it belongs.',
      difficulty: 2,
      xp: 100,
      hints: [
        'Inputs that go in the address are parameters. Data sent in the body is the requestBody.',
        'What comes back, and what each status code means, belongs in responses.',
        'A shape written once lives in components. $ref is how other parts point to it.',
      ],
      targets: [
        { id: 'paths', label: 'paths', detail: 'Every address, then each method' },
        { id: 'parameters', label: 'parameters', detail: 'Inputs in the path or the query' },
        { id: 'requestBody', label: 'requestBody', detail: 'What to send in the body' },
        { id: 'responses', label: 'responses', detail: 'One entry per status code' },
        { id: 'schema', label: 'schema', detail: 'The shape of a value' },
        { id: 'components', label: 'components', detail: 'Shared shapes, defined once' },
        { id: 'ref', label: '$ref', detail: 'Points to a shared shape' },
        { id: 'deprecated', label: 'deprecated: true', detail: 'Due to be removed' },
      ],
      cards: [
        { id: 'c1', label: 'The API has an address /notes/{id}', targetId: 'paths', wrongFeedback: 'Each address the API offers is listed under paths.' },
        { id: 'c2', label: 'The id in the address must be a whole number', targetId: 'parameters', wrongFeedback: 'An input that is part of the address is a parameter.' },
        { id: 'c3', label: 'You may add ?page=2 to the address', targetId: 'parameters', wrongFeedback: 'Query inputs after the ? are parameters too, with in: query.' },
        { id: 'c4', label: 'To create a note, send JSON with a text field', targetId: 'requestBody', wrongFeedback: 'Data sent in the body of the request is the requestBody.' },
        { id: 'c5', label: '404 means no note has that id', targetId: 'responses', wrongFeedback: 'What each status code means is listed under responses.' },
        { id: 'c6', label: 'A note has a whole-number id and a text, and both are required', targetId: 'schema', wrongFeedback: 'The shape a value must have is its schema.' },
        { id: 'c7', label: 'The Note shape is written out once, for the whole file', targetId: 'components', wrongFeedback: 'Shapes used in many places are defined once, under components.' },
        { id: 'c8', label: 'Use the Note shape here, without copying it', targetId: 'ref', wrongFeedback: '$ref points to a shape that is defined elsewhere.' },
        { id: 'c9', label: 'This endpoint still works, but it will be removed next year', targetId: 'deprecated', wrongFeedback: 'Still working but due to go is what deprecated means.' },
      ],
    },
    {
      kind: 'code',
      id: 'first-contract',
      title: 'Warm-Up: Write a Small Contract',
      brief: 'Describe a book with a schema of your own. Then write two small checks, which the next exercise joins into one.',
      difficulty: 2,
      xp: 60,
      hints: [
        'Job 1: `required: ["id", "title"],` and below it `properties: { id: { type: "integer" }, title: { type: "string" }, pages: { type: "integer" } },`.',
        'Job 2: `if (type === "integer") return Number.isInteger(value);`. Below it: `return typeof value === type;`.',
        'Job 3: `return required.filter((name) => value[name] === undefined);` keeps the names that are not there.',
      ],
      starterCode: `// 1. Complete the schema of a book:
//    - id, a whole number, and title, a text, must be there
//    - pages, a whole number, may be left out
const bookSchema = {
  type: "object",
  required: [],
  properties: {},
};

// 2. Does the value have this type? type is "string", "number",
//    "boolean" or "integer" (a whole number). Give back true or false.
function hasType(value, type) {

}

// 3. Give back a list of the required names that the value does not have.
//    missingFields({ id: 1 }, ["id", "title"]) gives back ["title"].
function missingFields(value, required) {

}

// Try it:
console.log(hasType(3.5, "integer"));
console.log(missingFields({ id: 1 }, ["id", "title"]));
`,
      tests: [
        beCheck('t1', 'The schema says that id and title are required', 'const names = bookSchema.required; must(Array.isArray(names), "required should be a list of names."); for (const n of ["id", "title"]) must(names.includes(n), "required does not hold \\"" + n + "\\" yet."); must(!names.includes("pages"), "pages may be left out, so it is not required.");'),
        beCheck('t2', 'The schema gives each of the three fields its type', 'for (const [n, type] of [["id", "integer"], ["title", "string"], ["pages", "integer"]]) { const p = bookSchema.properties[n]; must(p !== undefined, "properties has no " + n + " yet."); same("The type of " + n, p.type, type); }'),
        gives('t3', 'hasType knows texts, numbers and true/false', ['hasType("hi", "string")', true], ['hasType(5, "string")', false], ['hasType(3.5, "number")', true], ['hasType(true, "boolean")', true]),
        gives('t4', '3 is an integer. 3.5 and "3" are not', ['hasType(3, "integer")', true], ['hasType(3.5, "integer")', false], ['hasType("3", "integer")', false]),
        gives('t5', 'missingFields lists exactly the names that are missing', ['missingFields({ id: 1 }, ["id", "title"])', ['title']], ['missingFields({ id: 1, title: "Emma" }, ["id", "title"])', []], ['missingFields({}, ["id", "title"])', ['id', 'title']]),
      ],
      solution: `const bookSchema = {
  type: "object",
  required: ["id", "title"],
  properties: {
    id: { type: "integer" },
    title: { type: "string" },
    pages: { type: "integer" },
  },
};

function hasType(value, type) {
  if (type === "integer") return Number.isInteger(value);
  return typeof value === type;
}

function missingFields(value, required) {
  return required.filter((name) => value[name] === undefined);
}

console.log(hasType(3.5, "integer"));
console.log(missingFields({ id: 1 }, ["id", "title"]));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'schema-lab',
      title: 'Does It Match the Contract?',
      brief: 'Write `matchesSchema(value, schema)`: a tiny checker for a small part of the schema language that OpenAPI uses.',
      difficulty: 4,
      xp: 180,
      hints: [
        'Handle "string", "number" and "boolean" together: `typeof value === schema.type`. For "integer", use `Number.isInteger(value)`.',
        'For "array": check `Array.isArray(value)`, then `value.every((item) => matchesSchema(item, schema.items))` when items is given.',
        'For "object": refuse null and arrays first. Then loop over `schema.required || []`, and over `Object.keys(schema.properties || {})`.',
      ],
      starterCode: '// A tiny checker for a small part of the schema language OpenAPI uses.\n// A schema is an object, such as:\n//   { type: "string" }\n//   { type: "integer" }        a whole number\n//   { type: "number" }         any number\n//   { type: "boolean" }\n//   { type: "array", items: { type: "integer" } }\n//   { type: "object", required: ["id", "text"],\n//     properties: { id: { type: "integer" }, text: { type: "string" } } }\n//\n// matchesSchema(value, schema) gives back true if value has that shape.\n// 1. "string", "number", "boolean": compare typeof value with schema.type.\n// 2. "integer": use Number.isInteger(value).\n// 3. "array": value must be an array (use Array.isArray). If schema.items\n//    is given, EVERY item must match schema.items. Call matchesSchema again.\n// 4. "object": value must be typeof "object", not null and not an array.\n//    Every name in schema.required must be there (not undefined).\n//    Every field in schema.properties that IS there must match its schema.\n//    Extra fields that the schema does not list are allowed.\n// 5. Any other type: give back false.\nfunction matchesSchema(value, schema) {\n  // your code here\n}\n\nconst note = {\n  type: "object",\n  required: ["id", "text"],\n  properties: { id: { type: "integer" }, text: { type: "string" } },\n};\nconsole.log(matchesSchema({ id: 1, text: "Buy milk" }, note));     // true\nconsole.log(matchesSchema({ id: "1", text: "Buy milk" }, note));   // false\n',
      tests: [
        matches('t1', 'Strings, numbers and booleans are checked with typeof', ['"hi"', '{ type: "string" }', true], ['5', '{ type: "string" }', false], ['3.5', '{ type: "number" }', true], ['true', '{ type: "boolean" }', true], ['"true"', '{ type: "boolean" }', false]),
        matches('t2', 'An integer must be a whole number', ['3', '{ type: "integer" }', true], ['3.5', '{ type: "integer" }', false], ['"3"', '{ type: "integer" }', false]),
        matches('t3', 'A note with an integer id and a text matches', ['{ id: 1, text: "a" }', NOTE, true]),
        matches('t4', 'A missing required field, or a field of the wrong type, does not match', ['{ text: "a" }', NOTE, false], ['{ id: "1", text: "a" }', NOTE, false]),
        matches('t5', 'Extra fields are allowed, and an optional field is only checked when it is there', ['{ id: 1, colour: "red" }', PINNED, true], ['{ id: 1 }', PINNED, true], ['{ id: 1, pinned: "yes" }', PINNED, false]),
        matches('t6', 'null and arrays are not objects', ['null', '{ type: "object" }', false], ['[1]', '{ type: "object" }', false]),
        matches('t7', 'An array must hold items of the right type', ['[1, 2, 3]', INTEGERS, true], ['[1, "2"]', INTEGERS, false], ['"1,2"', INTEGERS, false], ['[]', INTEGERS, true]),
        matches('t8', 'Shapes inside shapes are checked all the way down', ['{ notes: [{ id: 1, text: "a" }, { id: 2, text: "b" }] }', NOTE_PAGE, true], ['{ notes: [{ id: 1, text: "a" }, { id: 2 }] }', NOTE_PAGE, false]),
      ],
      solution: 'function matchesSchema(value, schema) {\n  if (schema.type === "string" || schema.type === "number" || schema.type === "boolean") {\n    return typeof value === schema.type;\n  }\n  if (schema.type === "integer") {\n    return Number.isInteger(value);\n  }\n  if (schema.type === "array") {\n    if (!Array.isArray(value)) {\n      return false;\n    }\n    if (schema.items === undefined) {\n      return true;\n    }\n    return value.every((item) => matchesSchema(item, schema.items));\n  }\n  if (schema.type === "object") {\n    if (typeof value !== "object" || value === null || Array.isArray(value)) {\n      return false;\n    }\n    for (const name of schema.required || []) {\n      if (value[name] === undefined) {\n        return false;\n      }\n    }\n    const properties = schema.properties || {};\n    for (const name of Object.keys(properties)) {\n      if (value[name] !== undefined && !matchesSchema(value[name], properties[name])) {\n        return false;\n      }\n    }\n    return true;\n  }\n  return false;\n}\n\nconst note = {\n  type: "object",\n  required: ["id", "text"],\n  properties: { id: { type: "integer" }, text: { type: "string" } },\n};\nconsole.log(matchesSchema({ id: 1, text: "Buy milk" }, note));     // true\nconsole.log(matchesSchema({ id: "1", text: "Buy milk" }, note));   // false\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'api-docs-check',
      title: 'Read the Menu',
      brief: 'Read OpenAPI descriptions, and decide how to keep documentation honest.',
      difficulty: 3,
      xp: 110,
      passThreshold: 0.8,
      hints: ['Responses are listed by status code.', 'A required field must be there. Extra fields are allowed unless the schema says otherwise.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'concept',
          prompt: 'Select ALL the things a client developer needs from your documentation for each endpoint.',
          options: [
            { id: 'a', text: 'The method and the path' },
            { id: 'b', text: 'What to send: parameters and the body' },
            { id: 'c', text: 'What comes back for each status code, errors included' },
            { id: 'd', text: 'An example request and response' },
            { id: 'e', text: 'The server\'s source code', feedback: 'Clients should not need your code. The documentation is the contract they build on.' },
          ],
          correct: ['a', 'b', 'c', 'd'],
          explanation: 'Method and path, inputs, every response and an example: with those, a client can build without guessing.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'According to this description, which status codes can GET /notes/{id} answer with?',
          code: 'paths:\n  /notes/{id}:\n    get:\n      responses:\n        "200":\n          description: The note\n        "404":\n          description: No note has this id',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: '200 and 404' },
            { id: 'b', text: 'Only 200', feedback: 'The 404 entry is part of the contract too. Errors are responses.' },
            { id: 'c', text: '200, 201 and 404', feedback: '201 is not listed. Responses only list the codes they name.' },
          ],
          correct: ['a'],
          explanation: 'responses lists one entry per status code. Here there are two: 200 with the note, and 404 when no note has that id.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading',
          prompt: 'The Note schema says `required: [id, text]`, id is an integer and text is a string. Select ALL the JSON values that match.',
          options: [
            { id: 'a', text: '{"id": 1, "text": "Buy milk"}' },
            { id: 'b', text: '{"id": 2, "text": "Call Sam", "pinned": true}' },
            { id: 'c', text: '{"id": "3", "text": "Pay rent"}', feedback: '"3" is a string, but id must be an integer.' },
            { id: 'd', text: '{"text": "No id here"}', feedback: 'id is required, and it is missing.' },
          ],
          correct: ['a', 'b'],
          explanation: 'Both required fields must be there with the right types. Extra fields, such as pinned, are allowed unless the schema forbids them.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'A hand-written docs page says notes have a name field. Months ago the server renamed it to title. A partner\'s app just broke. What would have caught this?',
          options: [
            { id: 'a', text: 'An OpenAPI file next to the code, with contract tests that check the real answers against it.' },
            { id: 'b', text: 'Writing the page more carefully.', feedback: 'Careful writing does not help when the code changes later. Something must check the two against each other.' },
            { id: 'c', text: 'Nothing: docs always drift.', feedback: 'They drift when nothing checks them. Contract tests make a difference show up straight away.' },
          ],
          correct: ['a'],
          explanation: 'A machine-readable description can be checked automatically. A contract test would have failed the day the field was renamed.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'You want to remove the old endpoint GET /search. Partners still use it. What is the best plan?',
          options: [
            { id: 'a', text: 'Mark it deprecated, announce a removal date in the changelog, and keep it working until then.' },
            { id: 'b', text: 'Delete it today. Partners will notice.', feedback: 'They will notice when their apps break. Give them time to move.' },
            { id: 'c', text: 'Leave it in the code, but remove it from the docs.', feedback: 'Then partners keep using it without knowing it will go.' },
          ],
          correct: ['a'],
          explanation: 'Deprecated plus a date gives clients time to move. The changelog tells them exactly what is changing.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept',
          prompt: 'What is `$ref: "#/components/schemas/Note"` for?',
          options: [
            { id: 'a', text: 'It points to the Note shape defined once under components, so it is not copied into every response.' },
            { id: 'b', text: 'It downloads a note from the server.', feedback: 'It is part of the description, not a request. It points to another part of the same file.' },
            { id: 'c', text: 'It marks the Note shape as deprecated.', feedback: 'That would be deprecated: true. $ref is a pointer.' },
          ],
          correct: ['a'],
          explanation: 'Shapes used in many places live under components. $ref points to them, so a change is made in one place only.',
        },
      ],
    },
  ],
  masteryRequires: ['schema-lab', 'api-docs-check'],
};

/** Backend operations lessons, keyed by topic id. */
export const beOpsLessons: Record<TopicId, Lesson> = {
  'be.file-uploads': fileUploads,
  'be.background-jobs': backgroundJobs,
  'be.scheduled-jobs': scheduledJobs,
  'be.rate-limiting': rateLimiting,
  'be.logging': logging,
  'be.api-docs': apiDocs,
};
