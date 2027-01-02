import type { Lesson, TopicId } from '../types';
import { beCheck } from './be-kit';

/**
 * Lessons for: be.node-architecture, be.express, be.routing, be.middleware, be.controllers-services, be.rest-design.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). Each
 * lesson only uses ideas from its own topic and its prerequisites; `npm test`
 * checks this, and runs every trace and code lab.
 *
 * Prerequisite chains worth knowing while editing:
 * - node-architecture only sits on js.event-loop and js.modules. The web
 *   module is NOT in its chain, so "server", "request", "port" and the like
 *   are new words there, and HTTP and JSON are avoided.
 * - express, routing, middleware and controllers-services add the web chain up
 *   to HTTP methods, but not web.headers ("header" is a new word), web.cookies,
 *   web.status-codes (only the codes met in the life of a request), promises,
 *   async/await, error handling (throw/try/catch), classes, this, spread, Map
 *   and Set. The labs model Express in plain JavaScript with these limits.
 * - rest-design adds web.status-codes.
 */

/* ================================================================== */
/* be.node-architecture                                                 */
/* ================================================================== */

const nodeArchitecture: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Explain what Node.js adds to JavaScript, and what it leaves out compared with a browser.' },
    { id: 'o2', text: 'Describe how one main thread can serve many requests by handing slow work to libuv.' },
    { id: 'o3', text: 'Predict the printed order when a long loop runs before a timer callback.' },
    { id: 'o4', text: 'Spot code that blocks the main thread, and choose a better way to do it.' },
  ],
  newTerms: [
    { term: 'Node.js', plain: 'A program that runs JavaScript outside the browser, on any computer. People mostly use it to build servers and tools.', concept: 'node' },
    { term: 'server', plain: 'A program that waits for messages from other programs and answers them. The program that asks is called the client.', concept: 'client-server' },
    { term: 'request', plain: 'A message a client sends to a server, asking for something. The server\'s answer is the response.', concept: 'request-response' },
    { term: 'I/O', plain: 'Input and output: reading or writing files, and sending or receiving data over a network. It is very slow compared with running code.' },
    { term: 'thread', plain: 'One line of work inside a program. A computer can run several threads at the same moment.' },
    { term: 'libuv', plain: 'A library inside Node.js that runs the event loop. It hands slow I/O to the operating system or to its own helper threads.' },
    { term: 'thread pool', plain: 'A small team of helper threads inside libuv, four by default. They do slow jobs, such as reading files, so the main thread does not have to wait.', concept: 'node' },
    { term: 'blocking', plain: 'Code that keeps the main thread busy until it finishes. While it runs, nothing else can happen.' },
    { term: 'worker thread', plain: 'An extra thread that runs its own JavaScript, apart from the main thread. Heavy calculations go there, so they do not block anyone.', concept: 'worker-threads' },
    { term: 'port', plain: 'A number that says which program on a computer a message is for. A server listens on one port, such as 3000.', concept: 'port' },
    { term: 'environment variable', plain: 'A named setting, such as PORT=8080, that the computer hands to a program when it starts. The code reads it instead of fixing the value.', concept: 'env-vars' },
    { term: 'terminal', plain: 'A window where you type commands for the computer instead of clicking.', concept: 'terminal' },
    { term: 'require', plain: 'The older way to load a module in Node. `const fs = require("node:fs")` does the job of an import line.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Node is a restaurant with one very fast waiter',
      intro: 'Picture a busy restaurant with only one waiter. It still runs smoothly, because the waiter never stands still waiting for food.',
      pairs: [
        { icon: '🙋', everyday: 'The one waiter, who does one thing at a time', idea: 'The main [[thread]], which runs your JavaScript one piece at a time' },
        { icon: '📝', everyday: 'Taking an order to the kitchen, then walking off', idea: 'Handing slow [[I/O]], such as reading a file, to [[libuv]]' },
        { icon: '🍳', everyday: 'The cooks in the kitchen', idea: 'The [[thread pool]] and the operating system doing the slow work' },
        { icon: '🔔', everyday: 'The bell that rings when a dish is ready', idea: 'A callback waiting in the queue until the event loop runs it' },
        { icon: '🐢', everyday: 'A waiter who stands at the oven for ten minutes', idea: '[[blocking]] code: every other table waits' },
      ],
      limits: 'A real waiter could pass some work to a helper. In Node, your own calculations, such as a long loop, always run on the main thread. Only Node\'s own slow jobs, such as I/O, go to the kitchen.',
    },
    {
      kind: 'text',
      heading: 'JavaScript outside the browser',
      body: '[[Node.js]] runs JavaScript on any computer, not just inside a web page. It is built from three parts:\n\n- **V8**, the same JavaScript engine that Chrome uses. It runs your code.\n- **[[libuv]]**, a library that runs the event loop and does slow [[I/O]] for you.\n- **Node\'s own modules**, such as `fs` for files, `path` for file names, and `http` for building a [[server]].\n\nThere is no page in Node, so there is no `window` and no `document`. Instead you get new powers. Node can read and write files on the computer. It can listen on a [[port]] and answer messages from other programs. And it has a `process` object, with facts about the running program.',
    },
    {
      kind: 'code',
      heading: 'Your first Node program',
      language: 'js',
      code: `// This is the file hello.js
console.log("Hello from Node");
console.log(typeof document);   // undefined: there is no page here`,
      caption: 'On a computer with Node, you type `node hello.js` in a [[terminal]]. Node runs the file from top to bottom, prints two lines and stops. The exercises of this course run right here, so you need not install anything now.',
    },
    {
      kind: 'text',
      heading: 'Loading a module: import or require',
      body: 'You know `import` and `export`. Node understands them too. But Node is older than they are, so it also has its own way: [[require]].\n\n- `import fs from "node:fs";` is the newer way.\n- `const fs = require("node:fs");` is the older way. It calls a function, which gives back the module.\n\nThe result is the same: an object with ready-made functions. You will see both in real projects. The `node:` in front says that the module comes with Node itself.',
    },
    {
      kind: 'code',
      heading: 'A complete server in five lines',
      language: 'js',
      code: 'const http = require("node:http");     // Node\'s module for web servers\nconst server = http.createServer((req, res) => {\n  res.end("Hello from Node");            // answer every request\n});\nserver.listen(3000);                     // wait for messages on port 3000\nconsole.log("Listening on port 3000");',
      caption: '`createServer` takes a callback. Node calls it once for every [[request]] that arrives. `req` describes the request, and `res` is the reply you are writing. `res.end` sends it.',
    },
    {
      kind: 'code',
      heading: 'Running it',
      language: 'shell',
      code: 'node server.js',
      caption: 'Type this in a [[terminal]], in the folder that holds server.js. The program keeps running, because an open server is always waiting for the next message. Press Ctrl+C to stop it.',
    },
    {
      kind: 'text',
      heading: 'One thread, many requests',
      body: 'Your JavaScript runs on **one** [[thread]], the main thread. It does one thing at a time, just like in the browser.\n\nSo how can one Node program serve thousands of people? The secret is that most of a request\'s time is spent **waiting**. It waits for a file, or for data from the network. Waiting needs no JavaScript.\n\nWhen your code asks for [[I/O]], Node hands the job to [[libuv]] and moves straight on. When the job is done, its callback joins the queue. The event loop runs that callback as soon as the main thread is free.',
    },
    {
      kind: 'steps',
      heading: 'Who does the waiting?',
      steps: [
        { title: 'The operating system', detail: 'Network work: noticing new connections and incoming data. libuv asks the operating system to tell it when something arrives. No extra thread is needed.' },
        { title: 'The thread pool', detail: 'Work the operating system cannot do in the background: reading files with `fs`, compressing with `zlib`, and some slow `crypto` functions. libuv has four helper threads for this by default.' },
        { title: 'The main thread', detail: 'Every line of your own JavaScript, including every callback. Nothing else ever runs your code.' },
      ],
    },
    {
      kind: 'sequence',
      heading: 'While one request waits, another is served',
      intro: 'Two people ask the same Node server for something at almost the same time. Watch the main thread stay free.',
      lanes: [
        { id: 'ada', label: 'Ada', icon: '🖥️', sub: 'wants a file' },
        { id: 'lin', label: 'Lin', icon: '💻', sub: 'says hello' },
        { id: 'main', label: 'Main thread', icon: '🙋', sub: 'runs your JavaScript' },
        { id: 'pool', label: 'Thread pool', icon: '🍳', sub: 'inside libuv' },
      ],
      steps: [
        { from: 'ada', to: 'main', label: 'Show me notes.txt', note: 'Ada\'s request arrives. The event loop hands it to your code, which runs on the main thread.' },
        { from: 'main', to: 'pool', label: 'Read notes.txt', note: 'Your code calls `fs.readFile` with a callback. The reading goes to the thread pool. The main thread does not wait.' },
        { from: 'lin', to: 'main', label: 'Hello?', note: 'Lin\'s request arrives while the file is still being read. The main thread is free, so it runs your code for Lin at once.' },
        { from: 'main', to: 'lin', label: 'Hi, Lin!', note: 'Lin gets an answer straight away, even though Ada\'s file is not ready yet.', tone: 'good' },
        { from: 'pool', to: 'main', label: 'File is ready', note: 'The helper thread finishes. The callback for Ada joins the queue, and the event loop runs it when the main thread is free.' },
        { from: 'main', to: 'ada', label: 'Here is notes.txt', note: 'The callback sends Ada her file. One thread served both people without anyone waiting for the other.', tone: 'good' },
      ],
    },
    {
      kind: 'trace',
      heading: 'The same two people, in code',
      intro: 'A small model that you can follow line by line. The function `readFile` here only pretends: a timer plays the part of the slow disk.',
      code: `function readFile(name, done) {
  setTimeout(() => done("text of " + name), 50);
}
readFile("notes.txt", (text) => {
  console.log("To Ada: " + text);
});
console.log("To Lin: Hi!");`,
      steps: [
        { line: 1, say: 'JavaScript learns the function `readFile`. It takes a name, and a callback called `done`.', vars: {} },
        { line: 4, say: 'Ada wants notes.txt. We call `readFile`, and hand it the callback that will answer her.', vars: { name: '"notes.txt"' } },
        { line: 2, say: 'The slow work is handed off: "in 50 milliseconds, call `done`". Then `readFile` is finished at once.', vars: { name: '"notes.txt"' } },
        { line: 7, say: 'Nobody waits for the file. Lin gets her answer first, although she came second.', vars: {}, out: 'To Lin: Hi!' },
        { line: 5, say: 'The file is ready. The event loop runs the callback, and Ada gets her answer.', vars: { text: '"text of notes.txt"' }, out: 'To Ada: text of notes.txt' },
      ],
    },
    {
      kind: 'text',
      heading: 'The event loop, Node style',
      body: 'Node\'s event loop goes round and round in **phases**. Three of them explain most of what you will see:\n\n1. **Timers**: run the callbacks of `setTimeout` and `setInterval` whose time has come.\n2. **Poll**: run callbacks for finished [[I/O]], such as a file that was read. When there is nothing else to do, Node waits here for new I/O.\n3. **Check**: run callbacks given to `setImmediate`, a Node function that means "right after this round\'s I/O".\n\nNode has a few more small phases, but you rarely need them. When no timers are left and nothing is listening, the loop stops and the program ends.',
    },
    {
      kind: 'trace',
      heading: 'A long loop makes the timer wait',
      intro: 'The timer asks for 0 ms. Watch the loop keep the main thread busy, so the callback has to wait.',
      code: 'console.log("start");\nsetTimeout(() => {\n  console.log("timer");\n}, 0);\nlet total = 0;\nfor (let i = 1; i <= 1000000; i++) {\n  total = total + i;\n}\nconsole.log("loop done", total);',
      steps: [
        { line: 1, say: 'Print the first line.', vars: {}, out: 'start' },
        { line: 2, say: '`setTimeout` hands the callback and a delay of 0 ms to libuv\'s list of timers. It does not run the callback now.', vars: {} },
        { line: 5, say: 'Make a total, starting at 0.', vars: { total: '0' } },
        { line: 7, say: 'The loop adds every number from 1 to a million. The timer is already due, but the main thread is busy, so it waits.', vars: { total: '1' } },
        { line: 7, say: 'A million rounds later the loop ends. All this time the callback sat in the queue.', vars: { total: '500000500000' } },
        { line: 9, say: 'The script prints its last line. Now the main thread is free.', vars: { total: '500000500000' }, out: 'loop done 500000500000' },
        { line: 3, say: 'The event loop reaches the timers phase and runs the callback at last.', vars: { total: '500000500000' }, out: 'timer' },
      ],
    },
    {
      kind: 'text',
      heading: 'Blocking stops everyone',
      body: 'A callback can only run when the main thread is free. So any slow work on the main thread is **[[blocking]]**. It holds up every person using the server, not just one.\n\nThree common causes:\n\n- A long calculation, such as a loop over millions of items, inside code that answers a request.\n- The "Sync" versions of file functions, such as `fs.readFileSync`, inside that code. They make the main thread wait for the disk.\n- Turning one huge piece of text into objects and lists in one go.\n\nAnd three ways to fix it:\n\n- Use the normal versions of I/O functions, which take a callback.\n- Split long work into small pieces, as you did with `setTimeout` in the event loop lesson.\n- Give truly heavy calculations to [[worker thread|worker threads]] (the `node:worker_threads` module), or to a separate program.',
    },
    {
      kind: 'code',
      heading: 'The same file, read two ways',
      language: 'js',
      code: 'const fs = require("node:fs");\n\n// Blocks: the main thread waits for the disk\nconst text = fs.readFileSync("notes.txt", "utf8");\n\n// Does not block: the callback runs later\nfs.readFile("notes.txt", "utf8", (err, data) => {\n  console.log(data);\n});',
      caption: '"utf8" says: give me normal text. Reading a file with the Sync version once, while the program starts, is fine. Inside code that answers requests, it is not.',
    },
    {
      kind: 'code',
      heading: 'The problem comes first: (err, data)',
      language: 'js',
      code: `fs.readFile("notes.txt", "utf8", (err, data) => {
  if (err) {
    console.log("No such file");   // something went wrong: stop here
    return;
  }
  console.log(data);               // all is well: use the text
});`,
      caption: 'Node\'s callbacks get two inputs. The first is the problem, or null when all went well. The second is the result. So look at `err` first, and use `data` only after that.',
    },
    {
      kind: 'text',
      heading: 'Settings from outside',
      body: 'Programs often need settings that change from computer to computer, such as which [[port]] to use. Somebody sets them when the program starts. Node gives you every [[environment variable]] on the object `process.env`.\n\nTwo things to know:\n\n- A setting that nobody made is `undefined`. So have a value ready for that case.\n- Every value is a **string**, such as "8080". Use `Number(...)` when you need a number.',
    },
    {
      kind: 'code',
      heading: 'Which port should I use?',
      language: 'js',
      code: `let port = 3000;                        // used when nobody set PORT
if (process.env.PORT) {
  port = Number(process.env.PORT);      // "8080" becomes 8080
}

// The short form that you will often see:
const samePort = Number(process.env.PORT || 3000);`,
      caption: '`a || b` gives `a` when it is truthy, and `b` when it is not. So `process.env.PORT || 3000` means "PORT, or else 3000".',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'How Node knows which kind of module a file is',
      body: 'A file that ends in .mjs uses `import` and `export`. So does every file of a project whose settings file, package.json, says "type": "module". Newer versions of Node can also tell from the code itself.\n\nIn the older kind, `module.exports = ...` shares something, and [[require]] loads it.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Never make the main thread wait',
      body: 'One slow request handler slows down **everyone**, because every request shares the same main thread. Inside code that answers requests, avoid "Sync" functions and long loops. Use the callback versions of I/O, and move heavy calculations to a worker thread.',
    },
    {
      kind: 'summary',
      points: [
        'Node.js runs JavaScript outside the browser. It is built from the V8 engine, libuv, and modules such as fs and http.',
        'Your JavaScript runs on one main thread. Slow I/O is handed to the operating system or to the thread pool, and its callback runs later.',
        'The event loop runs a waiting callback only when the main thread is free, even a timer of 0 ms.',
        'Blocking code, such as a long loop or readFileSync inside a request, makes every request wait.',
        'Settings come from environment variables on process.env, and they are always strings.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Calling `fs.readFileSync` inside code that answers each request.', why: 'The main thread stops and waits for the disk. Every other request waits too.', fix: 'Use `fs.readFile` with a callback, so the main thread stays free. Sync reads are fine once, while the program starts.' },
    { mistake: 'Running a heavy calculation, such as resizing a big image, in the code that answers a request.', why: 'Your own JavaScript always runs on the main thread. libuv cannot take it over.', fix: 'Move heavy work to a worker thread or a separate program, and answer the request when it is done.' },
    { mistake: 'Thinking two requests run their JavaScript at the same moment.', why: 'There is only one main thread. Requests take turns; only their waiting overlaps.', fix: 'Keep each piece of code short, so the turns stay quick.' },
  ],
  realWorld: [
    'Chat apps and live scoreboards suit Node well. They hold many connections at once, and each one is mostly waiting.',
    'Many tools that web developers use every day, such as code checkers and page builders, are Node programs.',
    'Busy sites move slow work, such as making small copies of photos, out of the request code, so answers stay fast.',
  ],
  activities: [
    {
      kind: 'order',
      id: 'node-request-order',
      title: 'Follow One Request Through Node',
      brief: 'Put the steps in the order they happen when a request needs a file.',
      difficulty: 2,
      xp: 100,
      hints: [
        'Your code runs before it can ask for anything.',
        'The main thread is free while the file is being read. What can it do meanwhile?',
        'The answer can only be sent once the file\'s callback runs.',
      ],
      items: [
        { id: 'arrive', label: 'A request arrives, and the event loop hands it to your code' },
        { id: 'run', label: 'Your code runs on the main thread' },
        { id: 'ask', label: 'Your code calls fs.readFile with a callback' },
        { id: 'free', label: 'The main thread is free and serves other requests' },
        { id: 'queue', label: 'The file is ready, and its callback joins the queue' },
        { id: 'send', label: 'The event loop runs the callback, which sends the answer' },
      ],
      orderingRules: [
        { before: 'arrive', after: 'run', reason: 'Your code only runs once the event loop hands it the request.' },
        { before: 'run', after: 'ask', reason: 'Asking for the file is one of the lines your code runs.' },
        { before: 'ask', after: 'free', reason: 'The main thread becomes free because the reading was handed off.' },
        { before: 'free', after: 'queue', reason: 'Reading a file takes a while. Other requests are served during that time.' },
        { before: 'queue', after: 'send', reason: 'The callback must wait in the queue until the main thread is free.' },
      ],
    },
    {
      kind: 'match',
      id: 'node-who-does-it',
      title: 'Who Does This Job?',
      brief: 'Drop each job onto the part of Node that does it.',
      difficulty: 2,
      xp: 100,
      hints: [
        'Every line of your own JavaScript, callbacks included, runs on the main thread.',
        'Waiting for network data is the operating system\'s job.',
        'File reading and compression go to the thread pool.',
      ],
      targets: [
        { id: 'main', label: 'Main thread', detail: 'Runs your JavaScript' },
        { id: 'pool', label: 'Thread pool', detail: 'libuv\'s helper threads' },
        { id: 'os', label: 'Operating system', detail: 'Watches the network' },
      ],
      cards: [
        { id: 'c1', label: 'A for loop that adds up a list of prices', targetId: 'main', wrongFeedback: 'This is your own JavaScript. Only the main thread runs it.' },
        { id: 'c2', label: 'Reading notes.txt for fs.readFile', targetId: 'pool', wrongFeedback: 'File reading is handed to libuv\'s helper threads.' },
        { id: 'c3', label: 'Compressing data with zlib', targetId: 'pool', wrongFeedback: 'Compression is slow work that libuv gives to a helper thread.' },
        { id: 'c4', label: 'Noticing that new data arrived on a connection', targetId: 'os', wrongFeedback: 'libuv asks the operating system to tell it about network data.' },
        { id: 'c5', label: 'Running the callback once the file is ready', targetId: 'main', wrongFeedback: 'The callback is JavaScript, so the main thread runs it, when it is free.' },
        { id: 'c6', label: 'Waiting for a new person to connect to the server', targetId: 'os', wrongFeedback: 'New connections are network work, watched by the operating system.' },
      ],
    },
    {
      kind: 'code',
      id: 'node-front-desk',
      title: 'Nobody Waits in Line',
      brief: 'Write three small functions for a server. This is a model: `readFile` is a stand-in for the real one, and a timer plays the slow disk.',
      difficulty: 2,
      xp: 80,
      hints: [
        'Job 1: `if (env.PORT) { return Number(env.PORT); }`. Below the if: `return 3000;`.',
        'Job 2 is one line: call the function that you were given, with the text: `answer("Hi!");`.',
        'Job 3: start with `readFile(name, (err, data) => { ... });`. The rest goes inside the callback.',
        'Inside that callback: `if (err) { answer("No such note"); return; }`. The next line is `answer(data);`.',
      ],
      starterCode: `// A stand-in for fs.readFile (do not change it). After a short wait, it
// calls done(err, data), just like Node does.
const files = { "notes.txt": "Buy milk" };
function readFile(name, done) {
  setTimeout(() => {
    if (files[name] === undefined) done("not found", null);
    else done(null, files[name]);
  }, 20);
}

// 1. env holds settings, like process.env. Give back env.PORT as a number.
//    When there is no PORT, give back 3000.
function portFrom(env) {

}

// 2. Answer at once: call answer with the text "Hi!".
function sayHi(answer) {

}

// 3. Read the file with readFile. In the callback:
//    - if there is an err, call answer with "No such note"
//    - otherwise, call answer with the data
function sendNote(name, answer) {

}

// Three people ask, one after the other (do not change these lines).
sendNote("notes.txt", (text) => console.log("To Ada: " + text));
sendNote("lost.txt", (text) => console.log("To Bo: " + text));
sayHi((text) => console.log("To Lin: " + text));
console.log("Port: " + portFrom({ PORT: "8080" }));
`,
      tests: [
        beCheck('t1', 'With PORT set to "8080", the port is the number 8080', 'const got = portFrom({ PORT: "8080" }); must(got !== "8080", "It gave back the text \\"8080\\". Turn it into a number."); gave("portFrom", got, 8080);'),
        beCheck('t2', 'With no PORT, the port is 3000', 'gave("portFrom({})", portFrom({}), 3000);'),
        beCheck('t3', 'Lin gets "Hi!"', 'let got; sayHi((text) => { got = text; }); must(got !== undefined, "sayHi did not call answer."); same("The answer", got, "Hi!");'),
        beCheck('t4', 'Ada gets the text of notes.txt', 'const line = $printed.find((l) => l.startsWith("To Ada")); must(line !== undefined, "Ada never got an answer."); must(line === "To Ada: Buy milk", "The line for Ada is: " + line);'),
        beCheck('t5', 'Bo asks for a file that does not exist, and gets "No such note"', 'const lines = $printed.filter((l) => l.startsWith("To Bo")); must(lines.length > 0, "Bo never got an answer."); must(lines.length === 1, "Bo got two answers. Stop after the first one, with return."); must(lines[0] === "To Bo: No such note", "The line for Bo is: " + lines[0]);'),
        beCheck('t6', 'Lin came last, but is answered before Ada, because nobody waits for the disk', 'const at = (who) => $printed.findIndex((l) => l.startsWith("To " + who)); must(at("Lin") >= 0 && at("Ada") >= 0, "Lin and Ada do not both have an answer yet."); must(at("Lin") < at("Ada"), "Ada was answered first. Is the file read with readFile?");'),
      ],
      solution: `const files = { "notes.txt": "Buy milk" };
function readFile(name, done) {
  setTimeout(() => {
    if (files[name] === undefined) done("not found", null);
    else done(null, files[name]);
  }, 20);
}

function portFrom(env) {
  if (env.PORT) {
    return Number(env.PORT);
  }
  return 3000;
}

function sayHi(answer) {
  answer("Hi!");
}

function sendNote(name, answer) {
  readFile(name, (err, data) => {
    if (err) {
      answer("No such note");
      return;
    }
    answer(data);
  });
}

sendNote("notes.txt", (text) => console.log("To Ada: " + text));
sendNote("lost.txt", (text) => console.log("To Bo: " + text));
sayHi((text) => console.log("To Lin: " + text));
console.log("Port: " + portFrom({ PORT: "8080" }));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'node-check',
      title: 'Inside Node',
      brief: 'Predict what Node prints, and spot code that would slow a server down.',
      difficulty: 2,
      xp: 120,
      passThreshold: 0.8,
      hints: ['A callback only runs when the main thread is free.', 'Your own loops never leave the main thread.'],
      questions: [
        {
          id: 'q1', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? Type each printed line, with a space between them.',
          code: 'console.log("A");\nsetTimeout(() => console.log("B"), 0);\nlet n = 0;\nfor (let i = 0; i < 500000; i++) {\n  n = n + 1;\n}\nconsole.log("C");',
          accept: ['A C B', 'A, C, B', 'ACB'],
          explanation: 'The timer is due at once, but the loop keeps the main thread busy. "C" prints when the script ends. Only then can the event loop run the callback that prints "B".',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'A server\'s request code runs a loop that takes 3 seconds. Two other people send requests during that loop. What happens to them?',
          options: [
            { id: 'a', text: 'They wait until the loop finishes, then they are served.' },
            { id: 'b', text: 'They are served at once by the thread pool.', feedback: 'The thread pool only does Node\'s own slow jobs, such as reading files or compressing data. It never runs your JavaScript.' },
            { id: 'c', text: 'Node starts a second main thread for them.', feedback: 'There is only one main thread. Node does not add more by itself.' },
          ],
          correct: ['a'],
          explanation: 'Every request shares the one main thread. While the loop runs, no other JavaScript can run, so the others queue up and wait.',
        },
        {
          id: 'q3', type: 'choice', style: 'concept',
          prompt: 'Select ALL the jobs that libuv\'s thread pool does.',
          options: [
            { id: 'a', text: 'Reading a file for fs.readFile' },
            { id: 'b', text: 'Compressing data with zlib' },
            { id: 'c', text: 'Running the for loop in your code', feedback: 'Your own JavaScript always runs on the main thread.' },
            { id: 'd', text: 'Running a callback when its file is ready', feedback: 'Callbacks are JavaScript, so the main thread runs them.' },
          ],
          correct: ['a', 'b'],
          explanation: 'The thread pool does slow work that the operating system cannot do in the background, such as file reading and compression. Every line of JavaScript, callbacks included, runs on the main thread.',
        },
        {
          id: 'q4', type: 'choice', style: 'code-reading',
          prompt: 'This code answers every request. Which line will slow the whole server down?',
          code: 'const server = http.createServer((req, res) => {\n  const page = fs.readFileSync("page.html", "utf8"); // line 2\n  res.end(page);                                     // line 3\n});\nserver.listen(3000);                                 // line 5',
          options: [
            { id: 'a', text: 'Line 2' },
            { id: 'b', text: 'Line 3', feedback: 'Sending the answer is handed to the network. It does not hold up the main thread.' },
            { id: 'c', text: 'Line 5', feedback: 'listen runs once, when the program starts. Then it just waits for requests.' },
          ],
          correct: ['a'],
          explanation: '`readFileSync` makes the main thread wait for the disk on every request. Use `fs.readFile` with a callback instead, or read the file once when the program starts.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept',
          prompt: 'Which of these does a Node program NOT have?',
          options: [
            { id: 'a', text: 'A `document` with the elements of a page' },
            { id: 'b', text: 'A way to read files on the computer', feedback: 'Node has the fs module for exactly this.' },
            { id: 'c', text: 'A `process` object with facts about the program', feedback: 'process is one of Node\'s own extras, such as process.env.' },
            { id: 'd', text: 'An event loop', feedback: 'Node has one, run by libuv.' },
          ],
          correct: ['a'],
          explanation: 'Node runs outside the browser, so there is no page, no `window` and no `document`. In return it can use files, ports and process.',
        },
        {
          id: 'q6', type: 'choice', style: 'predict-output',
          prompt: 'The program was started with PORT=8080. What does this print?',
          code: 'console.log(typeof process.env.PORT);',
          options: [
            { id: 'a', text: 'string' },
            { id: 'b', text: 'number', feedback: 'It looks like a number, but every value on process.env is text.' },
            { id: 'c', text: 'undefined', feedback: 'PORT was set, so it has a value.' },
          ],
          correct: ['a'],
          explanation: 'Environment variables are always strings, such as "8080". Use `Number(process.env.PORT)` when you need a real number.',
        },
      ],
    },
  ],
  masteryRequires: ['node-request-order', 'node-check'],
};

/* ================================================================== */
/* be.express                                                           */
/* ================================================================== */

const express: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Write an Express handler that reads the request and sends one answer.' },
    { id: 'o2', text: 'Choose between res.send, res.json and res.status for a given answer.' },
    { id: 'o3', text: 'Explain why a request hangs when a handler never answers.' },
    { id: 'o4', text: 'Fix a handler that tries to answer the same request twice.' },
  ],
  newTerms: [
    { term: 'Express', plain: 'A small library for writing web servers in Node.js. You say which function answers which kind of request, and Express does the rest.', concept: 'express' },
    { term: 'framework', plain: 'Ready-made code that gives your program its shape. You fill in the parts that are special to your app.' },
    { term: 'npm', plain: 'The tool that downloads libraries, such as Express, into your project. It comes with Node.js.', concept: 'build-tools' },
    { term: 'handler', plain: 'The function that answers one kind of request. Express calls it with two objects: req (the request) and res (the response you build).' },
    { term: 'header', plain: 'A "name: value" line at the top of a request or response that describes the message, such as Content-Type: application/json.', concept: 'headers' },
    { term: 'query string', plain: 'The part of an address after the ?, such as ?sort=new. It carries extra settings for the request.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Express is a receptionist with a list',
      intro: 'A big office has one front desk. The receptionist does not answer questions. They look at a list and send each visitor to the right person.',
      pairs: [
        { icon: '🛎️', everyday: 'The receptionist at the front desk', idea: '[[Express]], which receives every request first' },
        { icon: '📋', everyday: 'The list: "Billing questions go to Sam"', idea: '`app.get("/hello", ...)`: a method and a path, paired with a function' },
        { icon: '🙋', everyday: 'Sam, who answers the question', idea: 'The [[handler]] function, which builds the answer' },
        { icon: '📄', everyday: 'The visitor\'s filled-in form', idea: '`req`: the method, the path and any data that was sent' },
        { icon: '✉️', everyday: 'The written reply', idea: '`res`: the status code and the body you send back' },
      ],
      limits: 'A real receptionist notices a visitor who was forgotten. Express does not. If your handler never answers, the visitor waits until they give up. And each visitor gets exactly one reply, never two.',
    },
    {
      kind: 'code',
      heading: 'The long way: a server without Express',
      language: 'js',
      code: `const http = require("node:http");

const server = http.createServer((req, res) => {
  if (req.method === "GET" && req.url === "/hello") {
    res.end("Hi!");
  } else if (req.method === "GET" && req.url === "/bye") {
    res.end("See you!");
  } else {
    res.statusCode = 404;
    res.end("Not found");
  }
});
server.listen(3000);`,
      caption: 'Node\'s own `http` module calls one function for every request. So that function needs an `if` for each method and path.',
    },
    {
      kind: 'text',
      heading: 'What Express adds to Node',
      body: 'Every new page makes that list of ifs longer, and you write every reply by hand.\n\n[[Express]] is a small [[framework]] on top of that module. It lets you say "for GET /hello, call this function". It also gives `req` and `res` handy extras for reading requests and sending answers.\n\nYou add Express to a project with [[npm]], by typing `npm install express` in the project folder. Express 5 is the current version. Many projects still use Express 4, but everything in this lesson works the same in both.',
    },
    {
      kind: 'code',
      heading: 'Your first Express app',
      language: 'js',
      code: 'const express = require("express");\nconst app = express();                  // make an app\n\napp.get("/hello", (req, res) => {       // GET /hello: call this function\n  res.send("Hi!");                      // send the answer\n});\n\napp.listen(3000);                       // wait for requests on port 3000',
      caption: '`localhost` means "this same computer", and 3000 is the port. Visit http://localhost:3000/hello and you see "Hi!". Any other address gets 404, because no line in the list matches it.',
    },
    {
      kind: 'text',
      heading: 'Reading the request: req',
      body: 'Express calls your [[handler]] with `req`, an object that describes the request:\n\n- `req.method`: the method, such as "GET" or "POST".\n- `req.path`: the path, such as "/hello".\n- `req.query`: the values from the [[query string]]. For /notes?sort=new, `req.query.sort` is "new". A single value, such as sort=new, is always a string, never a number. If a name appears twice, such as ?tag=a&tag=b, you get an array of strings.\n- `req.get("Content-Type")`: the value of one [[header]].\n- `req.body`: data the client sent, such as a new note. It is only filled in once Express is told to read it.',
    },
    {
      kind: 'text',
      heading: 'Writing the answer: res',
      body: '`res` is the response you are building. Its main helpers:\n\n- `res.status(201)` sets the status code. Without it, the code is 200 OK. It gives back `res`, so you can write `res.status(201).json(...)` in one line.\n- `res.json(data)` turns `data` into JSON, sets the Content-Type header, and sends it.\n- `res.send("text")` sends text, such as a short message.\n- `res.set("Content-Language", "en")` sets a header before you send.\n\n`res.json` and `res.send` **finish** the response. After either one, the answer is on its way.',
    },
    {
      kind: 'trace',
      heading: 'What happens inside res: a small model',
      intro: 'Why can you write `res.status(404).send(...)` in one line? Here is a `res` in a few lines of plain JavaScript. The exercises use one just like it.',
      code: `function makeRes() {
  const res = { statusCode: 200 };
  res.status = (code) => {
    res.statusCode = code;
    return res;
  };
  res.send = (text) => {
    console.log(res.statusCode + " " + text);
  };
  return res;
}
const res = makeRes();
res.status(404).send("No such note");`,
      steps: [
        { line: 12, say: 'Make a new `res`.', vars: {} },
        { line: 2, say: 'It is an object. Its status code starts at 200.', vars: { res: '{ statusCode: 200 }' } },
        { line: 3, say: 'It gets a function called `status`. Nothing runs yet.', vars: { res: '{ statusCode: 200, status }' } },
        { line: 7, say: 'It gets a second function, `send`.', vars: { res: '{ statusCode: 200, status, send }' } },
        { line: 13, say: 'Now use it. The left part runs first: `res.status(404)`.', vars: { res: '{ statusCode: 200, status, send }' } },
        { line: 4, say: 'The status code changes to 404. Nothing has been sent so far.', vars: { res: '{ statusCode: 404, status, send }', code: '404' } },
        { line: 5, say: '`status` gives back `res` itself. That is the trick: you can call the next function on it straight away.', vars: { res: '{ statusCode: 404, status, send }', code: '404' } },
        { line: 8, say: 'So `.send(...)` runs on the same `res`, and the answer goes out with code 404.', vars: { res: '{ statusCode: 404, status, send }', text: '"No such note"' }, out: '404 No such note' },
      ],
    },
    {
      kind: 'code',
      heading: 'Receiving data with POST',
      language: 'js',
      code: 'app.use(express.json());                 // read JSON bodies into req.body\n\napp.post("/notes", (req, res) => {\n  const title = req.body.title;          // "Buy milk"\n  res.status(201).json({ id: 1, title: title });\n});',
      caption: '`app.use(express.json())` tells Express to read JSON bodies for every request. Without that line, `req.body` is undefined, and `req.body.title` is a TypeError. Express then answers 500 by itself. A later lesson explains exactly how `app.use` works.',
    },
    {
      kind: 'sequence',
      heading: 'Express sends each request to its handler',
      intro: 'Follow two requests: one that matches the list, and one that does not.',
      lanes: [
        { id: 'browser', label: 'Browser', icon: '🖥️', sub: 'the client' },
        { id: 'express', label: 'Express', icon: '🛎️', sub: 'the front desk' },
        { id: 'handler', label: 'Your handler', icon: '🙋', sub: 'app.post("/notes")' },
      ],
      steps: [
        { from: 'browser', to: 'express', label: 'POST /notes {"title":"Buy milk"}', note: 'A new note arrives, with JSON in its body.' },
        { from: 'express', label: 'Reads the JSON into req.body', note: 'Because of `app.use(express.json())`, Express turns the body into an object: `{ title: "Buy milk" }`.' },
        { from: 'express', to: 'handler', label: 'handler(req, res)', note: 'Express looks down its list. POST /notes matches, so it calls your function with req and res.' },
        { from: 'handler', to: 'browser', label: '201 {"id":1,"title":"Buy milk"}', note: 'Your handler calls `res.status(201).json(...)`. That sends the one and only answer.', tone: 'good' },
        { from: 'browser', to: 'express', label: 'GET /nothing-here', note: 'This path is not on the list.' },
        { from: 'express', to: 'browser', label: '404 Cannot GET /nothing-here', note: 'No handler matches, so Express answers 404 by itself.', tone: 'bad' },
      ],
    },
    {
      kind: 'text',
      heading: 'One request, exactly one answer',
      body: 'Every request needs **exactly one** answer. Two mistakes break that rule.\n\n**No answer.** If a handler never calls `res.json`, `res.send` or a similar helper, nothing is sent. Express does not notice. The browser keeps waiting, with its spinner turning, until it gives up. Returning a value from the handler does not help: Express ignores it.\n\n**Two answers.** The first answer has already gone, so a second one cannot be sent. Node reports the error "Cannot set headers after they are sent to the client". This usually happens when code carries on after an answer inside an `if`.',
    },
    {
      kind: 'code',
      heading: 'The classic two-answer bug',
      language: 'js',
      code: 'app.get("/notes/latest", (req, res) => {\n  if (notes.length === 0) {\n    res.status(404).json({ error: "No notes yet" });   // answer 1\n  }\n  res.json(notes[notes.length - 1]);                  // answer 2!\n});',
      caption: 'With no notes, both lines run. The fix is to stop after the first answer: write `return res.status(404).json(...)`. The `return` ends the function there.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Every path through a handler must answer once',
      body: 'Read each handler like a maze. Follow every route through its `if`s. Each one must reach exactly one `res.json` or `res.send`. Put `return` in front of an early answer, so the code below it cannot run.',
    },
    {
      kind: 'summary',
      points: [
        'Express is a small framework on top of Node\'s http module. `app.get(path, handler)` pairs a method and a path with a function.',
        'A handler gets `req`, which describes the request, and `res`, which builds the answer.',
        '`res.status` sets the status code. `res.json` and `res.send` finish the response.',
        '`req.body` is only filled in after `app.use(express.json())`.',
        'Every request needs exactly one answer. No answer leaves the browser waiting; a second answer is an error.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Forgetting `return` after an early answer inside an `if`.', why: 'The function keeps going and sends a second answer, which Node refuses with "Cannot set headers after they are sent".', fix: 'Write `return res.status(404).json(...)`, so the function stops there.' },
    { mistake: 'Returning data from a handler instead of sending it.', why: 'Express ignores what a handler gives back. Nothing is sent, and the browser waits until it gives up.', fix: 'Send the data with `res.json(data)`.' },
    { mistake: 'Reading `req.body` without `app.use(express.json())`.', why: 'Express only reads the body when told to, so `req.body` is undefined.', fix: 'Add `app.use(express.json())` near the top, before the handlers that read the body.' },
  ],
  realWorld: [
    'Express has been one of the most used Node.js libraries for over ten years, so most Node server code you meet will look like this.',
    'Many newer Node frameworks copy Express\'s style of `(req, res)` handlers, so this knowledge carries over.',
    'Tools that test servers often call a handler with fake req and res objects, just like the lab below.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'first-answers',
      title: 'Warm-Up: Four Short Answers',
      brief: 'Fill in four handlers. Each one needs a single line. There is no real Express here: `makeRes` makes a stand-in for `res`.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `res.send("Hi!");`.',
        'Job 2: `res.json(note);` sends the object as JSON.',
        'Job 3: set the code first, then send: `res.status(404).json({ error: "Note not found" });`.',
        'Job 4: the value is in `req.query.term`. Glue it on with +: `res.send("You searched for " + req.query.term);`.',
      ],
      starterCode: `// A small stand-in for Express's res object (do not change it).
function makeRes() {
  const res = { statusCode: 200, body: undefined, sent: 0 };
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (data) => { res.body = data; res.sent = res.sent + 1; return res; };
  res.send = (text) => { res.body = text; res.sent = res.sent + 1; return res; };
  return res;
}

const note = { id: 1, title: "Buy milk" };

// 1. Send the text "Hi!".
function hi(req, res) {

}

// 2. Send the object note as JSON.
function showNote(req, res) {

}

// 3. Send the status code 404, with the JSON { error: "Note not found" }.
function noNote(req, res) {

}

// 4. For /search?term=cat, send the text "You searched for cat".
//    The word after term= is in req.query.term.
function search(req, res) {

}

// Try it:
const res = makeRes();
search({ query: { term: "cat" } }, res);
console.log(res.statusCode, res.body);
`,
      tests: [
        beCheck('t1', 'hi sends "Hi!"', 'const res = makeRes(); hi({ query: {} }, res); answered(res, 200, "Hi!");'),
        beCheck('t2', 'showNote sends the note', 'const res = makeRes(); showNote({ query: {} }, res); answered(res, 200, { id: 1, title: "Buy milk" });'),
        beCheck('t3', 'noNote answers 404, with the error as JSON', 'const res = makeRes(); noNote({ query: {} }, res); answered(res, 404, { error: "Note not found" });'),
        beCheck('t4', 'search with term=cat sends "You searched for cat"', 'const res = makeRes(); search({ query: { term: "cat" } }, res); answered(res, 200, "You searched for cat");'),
        beCheck('t5', 'search works for another word too', 'const res = makeRes(); search({ query: { term: "tea" } }, res); answered(res, 200, "You searched for tea");'),
      ],
      solution: `function makeRes() {
  const res = { statusCode: 200, body: undefined, sent: 0 };
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (data) => { res.body = data; res.sent = res.sent + 1; return res; };
  res.send = (text) => { res.body = text; res.sent = res.sent + 1; return res; };
  return res;
}

const note = { id: 1, title: "Buy milk" };

function hi(req, res) {
  res.send("Hi!");
}

function showNote(req, res) {
  res.json(note);
}

function noNote(req, res) {
  res.status(404).json({ error: "Note not found" });
}

function search(req, res) {
  res.send("You searched for " + req.query.term);
}

const res = makeRes();
search({ query: { term: "cat" } }, res);
console.log(res.statusCode, res.body);
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'express-handlers',
      title: 'Write Two Handlers',
      brief: 'There is no real Express here, so a small stand-in for `res` is provided. Write two handlers that read `req` and send exactly one answer each.',
      difficulty: 2,
      xp: 150,
      hints: [
        'For `hello`, check whether `req.query.name` has a value. An `if` with `else` makes sure only one `res.send` runs.',
        'In `createNote`, a missing title means `req.body.title` is undefined or "". Both are falsy.',
        'Use `return res.status(400).json(...)` for the early answer, so the rest of the function does not run.',
        'Chain the calls: `res.status(201).json({ id: 1, title: req.body.title })`.',
      ],
      starterCode: '// A small stand-in for Express\'s res object (do not change it).\nfunction makeRes() {\n  const res = { statusCode: 200, body: undefined, sent: 0 };\n  res.status = (code) => { res.statusCode = code; return res; };\n  res.json = (data) => { res.body = data; res.sent = res.sent + 1; return res; };\n  res.send = (text) => { res.body = text; res.sent = res.sent + 1; return res; };\n  return res;\n}\n\n// GET /hello?name=Ada\n// 1. If req.query.name has a value, send "Hello, Ada!" (with the real name).\n// 2. Otherwise send "Hello, stranger!".\nfunction hello(req, res) {\n  // your code here\n}\n\n// POST /notes with a body such as { title: "Buy milk" }\n// 1. If req.body.title is missing or empty, answer 400 with { error: "Title is required" }.\n// 2. Otherwise answer 201 with { id: 1, title: <the title> }.\n// 3. Each request gets exactly one answer.\nfunction createNote(req, res) {\n  // your code here\n}\n\n// Try it:\nconst r = makeRes();\nhello({ query: { name: "Ada" } }, r);\nconsole.log(r.statusCode, r.body);\n',
      solution: '// A small stand-in for Express\'s res object (do not change it).\nfunction makeRes() {\n  const res = { statusCode: 200, body: undefined, sent: 0 };\n  res.status = (code) => { res.statusCode = code; return res; };\n  res.json = (data) => { res.body = data; res.sent = res.sent + 1; return res; };\n  res.send = (text) => { res.body = text; res.sent = res.sent + 1; return res; };\n  return res;\n}\n\n// GET /hello?name=Ada\nfunction hello(req, res) {\n  if (req.query.name) {\n    res.send("Hello, " + req.query.name + "!");\n  } else {\n    res.send("Hello, stranger!");\n  }\n}\n\n// POST /notes with a body such as { title: "Buy milk" }\nfunction createNote(req, res) {\n  if (!req.body.title) {\n    return res.status(400).json({ error: "Title is required" });\n  }\n  res.status(201).json({ id: 1, title: req.body.title });\n}\n\n// Try it:\nconst r = makeRes();\nhello({ query: { name: "Ada" } }, r);\nconsole.log(r.statusCode, r.body);\n',
      tests: [
        beCheck('t1', 'hello with name=Ada sends "Hello, Ada!" once', 'const res = makeRes(); hello({ query: { name: "Ada" } }, res); answered(res, 200, "Hello, Ada!");'),
        beCheck('t2', 'hello with no name sends "Hello, stranger!" once', 'const res = makeRes(); hello({ query: {} }, res); answered(res, 200, "Hello, stranger!");'),
        beCheck('t3', 'createNote with a title answers 201 and the new note', 'const res = makeRes(); createNote({ body: { title: "Buy milk" } }, res); answered(res, 201, { id: 1, title: "Buy milk" });'),
        beCheck('t4', 'createNote with no title answers 400 and the error, once', 'const res = makeRes(); createNote({ body: {} }, res); answered(res, 400, { error: "Title is required" });'),
        beCheck('t5', 'createNote with an empty title also answers 400', 'const res = makeRes(); createNote({ body: { title: "" } }, res); answered(res, 400, { error: "Title is required" });'),
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'debug',
      id: 'latest-note-bug',
      title: 'The Latest Note',
      brief: 'The handler for GET /notes/latest misbehaves in two ways. Read the ticket and the evidence, then fix `latestNote` so every request gets exactly one answer.',
      difficulty: 3,
      xp: 150,
      hints: [
        'With no notes, how many times is an answer sent? Follow the code past the first `if`.',
        'Put `return` in front of the 404 answer.',
        'For format=title, the handler gives the title back with `return`. Who receives that value? Express ignores it.',
        'Send the title instead: `return res.send(last.title);`.',
      ],
      ticket: {
        title: 'NOTES-88: Latest note page errors or spins forever',
        reporter: 'Support team',
        severity: 'high',
        body: 'A new user with no notes sees "No notes yet", but our server shows an error each time. Another user asked for just the title, with ?format=title. Their browser spun for two minutes and then gave up.',
      },
      evidence: [
        { label: 'Server output for a user with no notes', content: 'GET /notes/latest  404\nError: Cannot set headers after they are sent to the client' },
        { label: 'Browser of the second user', content: 'GET /notes/latest?format=title\n(no answer: still waiting after 2 minutes, then the browser gave up)' },
      ],
      buggyCode: '// A small model of Express\'s res (do not change it).\n// Like Express, it refuses a second answer and notes the error.\nfunction makeRes() {\n  const res = { statusCode: 200, body: undefined, sent: 0, errors: [] };\n  const finish = (data) => {\n    if (res.sent > 0) {\n      res.errors.push("Cannot set headers after they are sent to the client");\n      return res;\n    }\n    res.body = data;\n    res.sent = res.sent + 1;\n    return res;\n  };\n  res.status = (code) => { res.statusCode = code; return res; };\n  res.json = finish;\n  res.send = finish;\n  return res;\n}\n\nconst notes = [];\n\n// GET /notes/latest and GET /notes/latest?format=title\nfunction latestNote(req, res) {\n  if (notes.length === 0) {\n    res.status(404).json({ error: "No notes yet" });\n  }\n  const last = notes[notes.length - 1];\n  if (req.query.format === "title") {\n    return last.title;\n  }\n  res.json(last);\n}\n\n// Test helper (do not change it): fills the notes, then calls the handler.\nfunction tryIt(list, query) {\n  notes.length = 0;\n  for (const note of list) notes.push(note);\n  const res = makeRes();\n  latestNote({ query: query }, res);\n  return res;\n}\n',
      solution: '// A small model of Express\'s res (do not change it).\n// Like Express, it refuses a second answer and notes the error.\nfunction makeRes() {\n  const res = { statusCode: 200, body: undefined, sent: 0, errors: [] };\n  const finish = (data) => {\n    if (res.sent > 0) {\n      res.errors.push("Cannot set headers after they are sent to the client");\n      return res;\n    }\n    res.body = data;\n    res.sent = res.sent + 1;\n    return res;\n  };\n  res.status = (code) => { res.statusCode = code; return res; };\n  res.json = finish;\n  res.send = finish;\n  return res;\n}\n\nconst notes = [];\n\n// GET /notes/latest and GET /notes/latest?format=title\nfunction latestNote(req, res) {\n  if (notes.length === 0) {\n    return res.status(404).json({ error: "No notes yet" });\n  }\n  const last = notes[notes.length - 1];\n  if (req.query.format === "title") {\n    return res.send(last.title);\n  }\n  res.json(last);\n}\n\n// Test helper (do not change it): fills the notes, then calls the handler.\nfunction tryIt(list, query) {\n  notes.length = 0;\n  for (const note of list) notes.push(note);\n  const res = makeRes();\n  latestNote({ query: query }, res);\n  return res;\n}\n',
      tests: [
        beCheck('t1', 'No notes: one 404 answer, and no error', 'answered(tryIt([], {}), 404, { error: "No notes yet" });'),
        beCheck('t2', 'Two notes: the answer is the last one', 'answered(tryIt([{ id: 1, title: "Eggs" }, { id: 2, title: "Milk" }], {}), 200, { id: 2, title: "Milk" });'),
        beCheck('t3', 'format=title: the title is sent as the answer', 'answered(tryIt([{ id: 1, title: "Eggs" }, { id: 2, title: "Milk" }], { format: "title" }), 200, "Milk");'),
        beCheck('t4', 'No notes with format=title: still one 404 answer', 'answered(tryIt([], { format: "title" }), 404, { error: "No notes yet" });'),
      ],
      rootCause: 'There were two bugs, one of each kind.\n\n**Two answers.** With no notes, the handler sent the 404, then carried on and called `res.json` again. The fix is `return res.status(404).json(...)`, which stops the function after the first answer.\n\n**No answer.** For format=title, the handler gave the title back with `return last.title`. Express ignores a handler\'s return value, so nothing was ever sent. The fix sends it: `return res.send(last.title)`.',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'express-check',
      title: 'Handler Detective',
      brief: 'Read some handlers and decide what the browser gets back.',
      difficulty: 2,
      xp: 120,
      passThreshold: 0.8,
      hints: ['Only res.json, res.send and their friends send anything.', 'Without res.status, the status code is 200.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'A client sends POST /notes with this handler. What status code does it get?',
          code: 'app.post("/notes", (req, res) => {\n  res.status(201).json({ id: 7 });\n});',
          options: [
            { id: 'a', text: '201' },
            { id: 'b', text: '200', feedback: '200 is only the default. `res.status(201)` changes it before the answer is sent.' },
            { id: 'c', text: 'No answer is sent', feedback: '`.json(...)` sends the answer.' },
          ],
          correct: ['a'],
          explanation: '`res.status(201)` sets the status code and gives back `res`. Then `.json(...)` sends the answer with that code.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'A handler finds the right data, but its last line is `return data;`. What does the browser see?',
          options: [
            { id: 'a', text: 'Nothing. It keeps waiting until it gives up.' },
            { id: 'b', text: 'The data, as JSON', feedback: 'Express ignores what a handler gives back. Only res helpers send anything.' },
            { id: 'c', text: 'A 404 page', feedback: 'A handler did match, so Express does not send 404. It waits for your answer, which never comes.' },
          ],
          correct: ['a'],
          explanation: 'Nothing calls `res.json` or `res.send`, so no answer is sent. Express does not notice, and the request hangs.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading',
          prompt: 'There is no `app.use(express.json())` in this app. A client sends a JSON body with a title. What happens?',
          code: 'app.post("/notes", (req, res) => {\n  res.json({ title: req.body.title });\n});',
          options: [
            { id: 'a', text: 'Reading `req.body.title` fails with a TypeError, so Express answers 500.' },
            { id: 'b', text: 'It works: Express always reads JSON bodies.', feedback: 'Express only reads the body when told to, with `app.use(express.json())`.' },
            { id: 'c', text: 'The answer is `{ title: "" }`', feedback: '`req.body` itself is undefined, so you cannot even reach `.title`.' },
          ],
          correct: ['a'],
          explanation: 'Without `express.json()`, `req.body` is undefined. Reading `.title` of undefined is a TypeError. Express catches it and answers 500 Internal Server Error.',
        },
        {
          id: 'q4', type: 'choice', style: 'code-reading',
          prompt: 'When `user` is missing, this handler causes "Cannot set headers after they are sent". Which change fixes it?',
          code: 'app.get("/me", (req, res) => {\n  if (!user) {\n    res.status(404).json({ error: "Not found" });\n  }\n  res.json(user);\n});',
          options: [
            { id: 'a', text: 'Put `return` before `res.status(404)`' },
            { id: 'b', text: 'Remove `.status(404)`', feedback: 'The 404 is right. The problem is that the function carries on and answers again.' },
            { id: 'c', text: 'Change `res.json(user)` to `return user`', feedback: 'Then a found user would never get an answer.' },
          ],
          correct: ['a'],
          explanation: '`return` stops the function after the 404 answer, so `res.json(user)` cannot run as a second answer.',
        },
        {
          id: 'q5', type: 'choice', style: 'predict-output',
          prompt: 'The address is /search?term=cat&page=2. What does this handler print?',
          code: 'app.get("/search", (req, res) => {\n  console.log(typeof req.query.page);\n  res.send("ok");\n});',
          options: [
            { id: 'a', text: 'string' },
            { id: 'b', text: 'number', feedback: 'It looks like a number, but everything in a query string arrives as text.' },
            { id: 'c', text: 'undefined', feedback: 'page=2 is in the query string, so it is there.' },
          ],
          correct: ['a'],
          explanation: 'A query string value such as page=2 arrives as a string. Use `Number(req.query.page)` when you need to do sums with it.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept',
          prompt: 'Select ALL the calls that finish the response, so the answer is sent.',
          options: [
            { id: 'a', text: '`res.json({ ok: true })`' },
            { id: 'b', text: '`res.send("Done")`' },
            { id: 'c', text: '`res.status(204)`', feedback: 'This only sets the code and gives back res. Something like `.send()` must still follow.' },
            { id: 'd', text: '`res.set("Content-Language", "en")`', feedback: 'This sets a header for the answer, but does not send it.' },
          ],
          correct: ['a', 'b'],
          explanation: '`res.json` and `res.send` send the answer. `res.status` and `res.set` only prepare it.',
        },
      ],
    },
  ],
  masteryRequires: ['express-handlers', 'express-check'],
};

/* ================================================================== */
/* be.routing                                                           */
/* ================================================================== */

const routing: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Predict which route answers a request, given a method, a path and the order of the routes.' },
    { id: 'o2', text: 'Read route parameters and query values, and convert them from strings when needed.' },
    { id: 'o3', text: 'Group related routes in a router and mount it under a path.' },
    { id: 'o4', text: 'Write a route matcher in which the first match wins.' },
  ],
  newTerms: [
    { term: 'route', plain: 'One line in Express\'s list: a method and a path, such as GET /notes, paired with the handler that answers it.', concept: 'route-handler' },
    { term: 'route parameter', plain: 'A part of a route\'s path that starts with a colon, such as :id in /notes/:id. It matches any value there, and Express puts that value in req.params.', concept: 'route-params' },
    { term: 'segment', plain: 'One piece of a path between two slashes. /notes/42 has two segments: notes and 42.' },
    { term: 'router', plain: 'A small, separate list of routes, made with express.Router(). You plug it into the app under a path.' },
    { term: 'mount', plain: 'To plug a router into the app under a path, with app.use("/notes", router). Every route in it then starts with /notes.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Routing is like a post office sorting letters',
      intro: 'A sorting office reads each envelope and decides which van takes it. It reads its sorting rules from the top, and uses the first rule that fits.',
      pairs: [
        { icon: '📬', everyday: 'The rack of sorting rules', idea: 'The list of [[route|routes]], in the order you wrote them' },
        { icon: '🛣️', everyday: 'The street name, which is the same on many letters', idea: 'The fixed part of a path, such as /notes' },
        { icon: '🏠', everyday: 'The house number, which is different on each letter', idea: 'A [[route parameter]], such as :id, read from req.params' },
        { icon: '📦', everyday: 'Letters and parcels for one address go to different desks', idea: 'GET /notes and POST /notes are different routes with different handlers' },
        { icon: '☝️', everyday: 'The first rule that fits wins', idea: 'Express uses the first route that matches, and stops looking' },
      ],
      limits: 'A house number is a number. A route parameter is always text: /notes/42 gives "42", not 42. And when no rule fits, Express does not return the letter. It answers 404.',
    },
    {
      kind: 'text',
      heading: 'A route is a method, a path and a handler',
      body: 'Each [[route]] answers one method on one path. The same path with another method is a different route:\n\n- `app.get("/notes", listNotes)` answers GET /notes.\n- `app.post("/notes", createNote)` answers POST /notes.\n\nFor each request, Express goes down its list in the order you wrote it. It checks the method, then the path. The first route that matches gets the request.',
    },
    {
      kind: 'text',
      heading: 'Route parameters: the changing part',
      body: 'You cannot write a route for every note. Instead, write one route with a [[route parameter]]:\n\n`app.get("/notes/:id", showNote)`\n\nThe colon makes `:id` a placeholder. It matches any one [[segment]] of the path. For GET /notes/42, Express calls `showNote` with `req.params.id` set to "42".\n\nA route can have several: `/users/:userId/notes/:noteId`. For /users/7/notes/3, `req.params` is `{ userId: "7", noteId: "3" }`.',
    },
    {
      kind: 'code',
      heading: 'Reading req.params and req.query',
      language: 'js',
      code: '// GET /notes/42?format=short\napp.get("/notes/:id", (req, res) => {\n  const id = Number(req.params.id);   // "42" becomes 42\n  const format = req.query.format;    // "short"\n  const note = notes.find((n) => n.id === id);\n  res.json(note);\n});',
      caption: 'The query string is not part of the match. /notes/42?format=short matches `/notes/:id`, and the extra settings wait in `req.query`.',
    },
    {
      kind: 'trace',
      heading: 'How a path is compared, piece by piece',
      intro: 'Does the route `/notes/:id` fit the path `/notes/42`? Express cuts both at the slashes and compares the pieces. Here is the same idea in plain JavaScript.',
      code: `const wanted = "/notes/:id".split("/");
const asked = "/notes/42".split("/");
for (let i = 1; i < wanted.length; i++) {
  if (wanted[i].startsWith(":")) {
    console.log("any value fits: " + asked[i]);
  } else {
    console.log(asked[i] === wanted[i]);
  }
}`,
      steps: [
        { line: 1, say: 'Cut the route at every slash. In front of the first slash there is nothing, so piece 0 is an empty text.', vars: { wanted: '[ "", "notes", ":id" ]' } },
        { line: 2, say: 'Cut the path from the request in the same way.', vars: { wanted: '[ "", "notes", ":id" ]', asked: '[ "", "notes", "42" ]' } },
        { line: 3, say: 'Go through the pieces side by side. Piece 0 is empty in both, so start at 1.', vars: { wanted: '[ "", "notes", ":id" ]', asked: '[ "", "notes", "42" ]', i: '1' } },
        { line: 4, say: '`startsWith(":")` asks: is the first character a colon? For "notes" it is not.', vars: { wanted: '[ "", "notes", ":id" ]', asked: '[ "", "notes", "42" ]', i: '1' } },
        { line: 7, say: 'So this is a fixed piece. It must be exactly the same, and it is.', vars: { wanted: '[ "", "notes", ":id" ]', asked: '[ "", "notes", "42" ]', i: '1' }, out: 'true' },
        { line: 4, say: 'The next piece is ":id". It starts with a colon, so it is a placeholder.', vars: { wanted: '[ "", "notes", ":id" ]', asked: '[ "", "notes", "42" ]', i: '2' } },
        { line: 5, say: 'Any value fits here. Express would now store "42" under the name id.', vars: { wanted: '[ "", "notes", ":id" ]', asked: '[ "", "notes", "42" ]', i: '2' }, out: 'any value fits: 42' },
      ],
    },
    {
      kind: 'text',
      heading: 'Parameters are always strings',
      body: 'Everything in a path is text, so `req.params.id` is "42", not 42. Compare it with a number and you get `"42" === 42`, which is false. The note is never found.\n\nConvert it first with `Number(req.params.id)`. If someone visits /notes/abc, `Number("abc")` gives `NaN`, "not a number". Check for that with `Number.isInteger(id)`, and answer 404 when it fails. It is true only for whole numbers, so it is false for `NaN`.',
    },
    {
      kind: 'pipeline',
      heading: 'Watch Express pick a route',
      intro: 'This app lists its routes in the wrong order. Follow GET /notes/new down the list.',
      stages: [
        { name: 'The request arrives', detail: 'Someone wants the page for writing a new note.', view: 'GET /notes/new\n\nRoutes, in order:\n  1. GET /notes\n  2. GET /notes/:id\n  3. GET /notes/new' },
        { name: 'Route 1: GET /notes', detail: 'The method fits, but the path does not. /notes has one segment and /notes/new has two.', view: '/notes\n/notes/new\n  ✗ no match' },
        { name: 'Route 2: GET /notes/:id', detail: 'The method fits. `:id` matches any one segment, so it matches "new". This route wins.', view: '/notes/:id\n/notes/new\n  ✓ match, id = "new"' },
        { name: 'The wrong handler runs', detail: 'showNote looks for a note with the id "new". There is none, so it answers 404. Route 3 is never even tried.', view: 'showNote\n  req.params.id = "new"\n  → 404 Note not found' },
        { name: 'The fix: move it up', detail: 'Put the fixed path before the route parameter. Now /notes/new matches route 2 first, and /notes/42 still falls through to /notes/:id.', view: '1. GET /notes\n2. GET /notes/new   ← first\n3. GET /notes/:id' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Fixed paths before route parameters',
      body: 'A route parameter matches anything, including words you meant for other routes. Always write fixed paths, such as /notes/new or /notes/search, **above** /notes/:id.',
    },
    {
      kind: 'code',
      heading: 'For the exercises: names out of texts',
      language: 'js',
      code: `console.log("/notes/42".split("/"));    // [ "", "notes", "42" ]
console.log(":id".startsWith(":"));     // true
console.log(":id".slice(1));            // id: everything after the first character

const params = {};
const name = ":id".slice(1);            // "id"
params[name] = "42";                    // the property is called what name holds
console.log(params);                    // { id: "42" }`,
      caption: 'You need square brackets when the name of a property is in a variable. `params.name = "42"` would make a property that is really called "name".',
    },
    {
      kind: 'text',
      heading: 'Grouping routes with a router',
      body: 'A real app has dozens of routes. Keep the routes for one kind of thing together in a [[router]], often in its own file.\n\nInside the router, paths are written **without** the shared start. You then [[mount]] the router under that start with `app.use`. The router below answers GET /notes and GET /notes/42.',
    },
    {
      kind: 'code',
      heading: 'A notes router',
      language: 'js',
      code: 'const notesRouter = express.Router();\nnotesRouter.get("/", listNotes);        // GET /notes\nnotesRouter.get("/:id", showNote);      // GET /notes/42\nnotesRouter.post("/", createNote);      // POST /notes\n\napp.use("/notes", notesRouter);         // mount it under /notes',
      caption: 'In its own file, the router ends with `module.exports = notesRouter`. The main file brings it in with `require` and mounts it.',
    },
    {
      kind: 'text',
      heading: 'When nothing matches',
      body: 'If no route matches, Express answers **404** with a short page: "Cannot GET /nothing". To send your own answer, add a last handler with `app.use`, **after** all your routes. It is only reached when nothing above it answered.\n\n`app.use((req, res) => res.status(404).json({ error: "Not found" }));`\n\nOne detail: suppose /notes exists for GET and POST, and someone sends DELETE /notes. HTTP has a special code for this: 405 Method Not Allowed. Express does not send it by itself. It answers 404, as for any request that matches no route.',
    },
    {
      kind: 'summary',
      points: [
        'A route is a method plus a path plus a handler. Express tries routes in the order you wrote them, and the first match wins.',
        'A route parameter such as :id matches one segment. Its value is in req.params, and it is always a string.',
        'The query string is not part of the match. Its values are in req.query.',
        'Write fixed paths such as /notes/new above /notes/:id.',
        'A router groups routes. app.use("/notes", router) mounts it, and a last handler can send your own 404.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Writing /notes/:id above /notes/new.', why: 'The route parameter matches "new" too, and the first match wins. The new-note page is never reached.', fix: 'Put fixed paths above routes with parameters.' },
    { mistake: 'Comparing `req.params.id` with a number, as in `n.id === req.params.id`.', why: 'The parameter is the string "42". `42 === "42"` is false, so nothing is ever found.', fix: 'Convert it with `Number(req.params.id)` and check the result with `Number.isInteger`.' },
    { mistake: 'Adding the 404 handler at the top of the app.', why: 'Express reaches it first, so every request gets 404.', fix: 'Add it after every route, as the very last handler.' },
  ],
  realWorld: [
    'Shop addresses such as /products/1234 and /users/ada/orders are route parameters at work.',
    'Big Express apps keep one router file per kind of thing, such as notes.js and users.js, mounted in one main file.',
    'Apps that switch screens inside the browser use the same idea: match the path, then read the parameters.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'path-pieces',
      title: 'Warm-Up: Pieces of a Path',
      brief: 'Write four one-line helpers for paths. They are the parts that every router is built from.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `return path.split("/").length - 1;`. The 1 is for the empty piece in front of the first slash.',
        'Job 2: `return piece.startsWith(":");`.',
        'Job 3: `return piece.slice(1);`.',
        'Job 4: `const id = Number(req.params.id);`. Then `if (Number.isInteger(id)) { return id; }`, and `return null;` below it.',
      ],
      starterCode: `// 1. How many segments does a path have? "/notes" has 1 and "/notes/42" has 2.
//    Remember: split also gives an empty piece in front of the first slash.
function countSegments(path) {

}

// 2. Is this piece of a route a parameter, such as ":id"? Give back true or false.
function isParam(piece) {

}

// 3. Give back the name without the colon: ":id" becomes "id".
function paramName(piece) {

}

// 4. Give back req.params.id as a number.
//    If it is not a whole number (such as "abc"), give back null.
function readId(req) {

}

console.log(countSegments("/notes/42"));
console.log(isParam(":id"), paramName(":id"));
console.log(readId({ params: { id: "42" } }));
`,
      tests: [
        beCheck('t1', '"/notes" has 1 segment and "/notes/42" has 2', 'gave("countSegments(\\"/notes\\")", countSegments("/notes"), 1); gave("countSegments(\\"/notes/42\\")", countSegments("/notes/42"), 2);'),
        beCheck('t2', '":id" is a parameter, and "notes" is not', 'gave("isParam(\\":id\\")", isParam(":id"), true); gave("isParam(\\"notes\\")", isParam("notes"), false);'),
        beCheck('t3', 'The name in ":id" is "id", and in ":userId" it is "userId"', 'gave("paramName(\\":id\\")", paramName(":id"), "id"); gave("paramName(\\":userId\\")", paramName(":userId"), "userId");'),
        beCheck('t4', 'The id "42" becomes the number 42', 'const got = readId({ params: { id: "42" } }); must(got !== "42", "It gave back the text \\"42\\". Turn it into a number."); gave("readId", got, 42);'),
        beCheck('t5', 'The id "abc" gives null', 'gave("readId", readId({ params: { id: "abc" } }), null);'),
      ],
      solution: `function countSegments(path) {
  return path.split("/").length - 1;
}

function isParam(piece) {
  return piece.startsWith(":");
}

function paramName(piece) {
  return piece.slice(1);
}

function readId(req) {
  const id = Number(req.params.id);
  if (Number.isInteger(id)) {
    return id;
  }
  return null;
}

console.log(countSegments("/notes/42"));
console.log(isParam(":id"), paramName(":id"));
console.log(readId({ params: { id: "42" } }));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'route-matcher',
      title: 'Build a Route Matcher',
      brief: 'Write `match(routes, method, path)`, a small version of what Express does for every request. It finds the first route that fits and reads its parameters.',
      difficulty: 3,
      xp: 180,
      hints: [
        'Split both paths into segments with `.split("/")`. "/notes/42" becomes [ "", "notes", "42" ].',
        'Loop over the routes. Skip one when its method differs, or when it has a different number of segments: `if (route.method !== method) continue;`.',
        'For each route, start with `const params = {};` and `let fits = true;`. Then go through the segments side by side.',
        'A route segment that starts with ":" saves a value: `params[routeParts[i].slice(1)] = pathParts[i];`. Any other segment must be equal. If it is not, set `fits = false;`.',
        'After the inner loop: `if (fits) return { handler: route.handler, params: params };`. Returning at once makes the first match win. Below the outer loop comes `return null;`.',
      ],
      starterCode: '// The app\'s routes, in order (do not change them).\n// Handlers are just names here, to keep things short.\nconst routes = [\n  { method: "GET", path: "/notes", handler: "listNotes" },\n  { method: "POST", path: "/notes", handler: "createNote" },\n  { method: "GET", path: "/notes/new", handler: "newNoteForm" },\n  { method: "GET", path: "/notes/:id", handler: "showNote" },\n  { method: "GET", path: "/users/:userId/notes/:noteId", handler: "showUserNote" },\n];\n\n// Give back { handler, params } for the FIRST route that fits, or null.\n// 1. Skip routes with a different method.\n// 2. Split both paths with .split("/"). Skip routes with a different number of segments.\n// 3. Compare the segments one by one:\n//    - a route segment starting with ":" saves the request\'s segment in params\n//      (":id" and "42" give params.id = "42")\n//    - any other segment must be exactly equal\n// 4. If every segment fits, return { handler: route.handler, params: params }.\nfunction match(routes, method, path) {\n  // your code here\n  return null;\n}\n\nconsole.log(match(routes, "GET", "/notes/42"));\n',
      solution: '// The app\'s routes, in order (do not change them).\n// Handlers are just names here, to keep things short.\nconst routes = [\n  { method: "GET", path: "/notes", handler: "listNotes" },\n  { method: "POST", path: "/notes", handler: "createNote" },\n  { method: "GET", path: "/notes/new", handler: "newNoteForm" },\n  { method: "GET", path: "/notes/:id", handler: "showNote" },\n  { method: "GET", path: "/users/:userId/notes/:noteId", handler: "showUserNote" },\n];\n\nfunction match(routes, method, path) {\n  const pathParts = path.split("/");\n  for (const route of routes) {\n    if (route.method !== method) continue;\n    const routeParts = route.path.split("/");\n    if (routeParts.length !== pathParts.length) continue;\n    const params = {};\n    let fits = true;\n    for (let i = 0; i < routeParts.length; i++) {\n      if (routeParts[i].startsWith(":")) {\n        params[routeParts[i].slice(1)] = pathParts[i];\n      } else if (routeParts[i] !== pathParts[i]) {\n        fits = false;\n      }\n    }\n    if (fits) return { handler: route.handler, params: params };\n  }\n  return null;\n}\n\nconsole.log(match(routes, "GET", "/notes/42"));\n',
      tests: [
        beCheck('t1', 'GET /notes → listNotes, with no params', 'gave("The call", match(routes, "GET", "/notes"), { handler: "listNotes", params: {} });'),
        beCheck('t2', 'POST /notes → createNote (same path, other method)', 'const m = match(routes, "POST", "/notes"); must(m, "No route was found."); same("The handler", m.handler, "createNote");'),
        beCheck('t3', 'GET /notes/42 → showNote, with params.id the string "42"', 'const m = match(routes, "GET", "/notes/42"); must(m, "No route was found."); same("The handler", m.handler, "showNote"); same("params", m.params, { id: "42" });'),
        beCheck('t4', 'GET /notes/new → newNoteForm, because it comes first', 'const m = match(routes, "GET", "/notes/new"); must(m, "No route was found."); same("The handler", m.handler, "newNoteForm");'),
        beCheck('t5', 'GET /users/7/notes/3 → showUserNote, with both params', 'const m = match(routes, "GET", "/users/7/notes/3"); must(m, "No route was found."); same("The handler", m.handler, "showUserNote"); same("params", m.params, { userId: "7", noteId: "3" });'),
        beCheck('t6', 'DELETE /notes and GET /cats match nothing → null', 'gave("DELETE /notes", match(routes, "DELETE", "/notes"), null); gave("GET /cats", match(routes, "GET", "/cats"), null);'),
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'routing-check',
      title: 'Which Route Answers?',
      brief: 'Read the routes and predict which handler gets each request.',
      difficulty: 2,
      xp: 120,
      passThreshold: 0.8,
      hints: ['Go down the list from the top. The first route that fits wins.', 'Everything in a path is a string.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'Someone visits GET /notes/search. Which handler runs?',
          code: 'app.get("/notes", listNotes);\napp.get("/notes/:id", showNote);\napp.get("/notes/search", searchNotes);',
          options: [
            { id: 'a', text: '`showNote`, with `req.params.id` set to "search"' },
            { id: 'b', text: '`searchNotes`', feedback: 'It would fit, but /notes/:id comes first and also fits. The first match wins.' },
            { id: 'c', text: '`listNotes`', feedback: '/notes has one segment. /notes/search has two, so it does not fit.' },
          ],
          correct: ['a'],
          explanation: '`:id` matches any one segment, including "search". It is listed first, so it wins. Move /notes/search above /notes/:id.',
        },
        {
          id: 'q2', type: 'choice', style: 'predict-output',
          prompt: 'The request is GET /notes/42. What does this print?',
          code: 'app.get("/notes/:id", (req, res) => {\n  console.log(req.params.id === 42);\n  res.send("ok");\n});',
          options: [
            { id: 'a', text: 'false' },
            { id: 'b', text: 'true', feedback: 'req.params.id is the string "42". A string is never === to a number.' },
            { id: 'c', text: 'undefined', feedback: 'The route has :id, so req.params.id is filled in.' },
          ],
          correct: ['a'],
          explanation: 'Route parameters are always strings. `"42" === 42` is false. Compare `Number(req.params.id) === 42` instead.',
        },
        {
          id: 'q3', type: 'fill', style: 'fill-gap',
          prompt: 'Fill in the path, so that GET /users/7/notes calls `userNotes` with `req.params.userId` set to "7".',
          code: 'app.get("____", userNotes);',
          accept: ['/users/:userId/notes'],
          explanation: 'The fixed parts stay as they are. The changing part becomes a route parameter named userId: /users/:userId/notes.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'An app only has GET /notes and POST /notes. Someone sends DELETE /notes. What does Express answer by itself?',
          options: [
            { id: 'a', text: '404 Not Found' },
            { id: 'b', text: '405 Method Not Allowed', feedback: 'HTTP has this code, but Express does not send it by itself.' },
            { id: 'c', text: 'It runs the GET handler', feedback: 'The method is part of the match. GET routes never answer DELETE.' },
          ],
          correct: ['a'],
          explanation: 'No route has both the method DELETE and the path /notes, so nothing matches. Express answers 404 unless you add your own handler.',
        },
        {
          id: 'q5', type: 'choice', style: 'code-reading',
          prompt: 'Which address does this route answer?',
          code: 'const notesRouter = express.Router();\nnotesRouter.get("/:id/history", showHistory);\napp.use("/notes", notesRouter);',
          options: [
            { id: 'a', text: 'GET /notes/42/history' },
            { id: 'b', text: 'GET /42/history', feedback: 'The router is mounted under /notes, so every path in it starts with /notes.' },
            { id: 'c', text: 'GET /notes/history/42', feedback: 'The order of segments stays as written: the id, then history.' },
          ],
          correct: ['a'],
          explanation: 'Mounting puts /notes in front of every path in the router. "/:id/history" becomes /notes/:id/history.',
        },
        {
          id: 'q6', type: 'choice', style: 'code-reading',
          prompt: 'The request is GET /notes?sort=new. Which route answers it, and where is "new"?',
          code: 'app.get("/notes", listNotes);\napp.get("/notes/:id", showNote);',
          options: [
            { id: 'a', text: '`listNotes`, with `req.query.sort` set to "new"' },
            { id: 'b', text: '`showNote`, with `req.params.id` set to "sort=new"', feedback: 'The query string is not part of the path, so it is not matched against routes.' },
            { id: 'c', text: 'No route: Express answers 404', feedback: 'The path is just /notes, which matches the first route.' },
          ],
          correct: ['a'],
          explanation: 'Express matches the path only, here /notes. The part after the ? goes into `req.query`.',
        },
      ],
    },
  ],
  masteryRequires: ['route-matcher', 'routing-check'],
};

/* ================================================================== */
/* be.middleware                                                        */
/* ================================================================== */

const middleware: Lesson = {
  estimatedMinutes: 55,
  objectives: [
    { id: 'o1', text: 'Explain how a middleware function either answers a request or passes it on with next().' },
    { id: 'o2', text: 'Put middleware and routes in the right order, and explain why the order matters.' },
    { id: 'o3', text: 'Build a small pipeline runner in which next() calls the following function.' },
    { id: 'o4', text: 'Fix a sign-in check that is registered after the route it should protect.' },
  ],
  newTerms: [
    { term: 'middleware', plain: 'A function that sees each request on its way to the route. It does one job, then either answers or passes the request on with next().', concept: 'middleware' },
    { term: 'next', plain: 'The third input Express gives a middleware function. Calling next() hands the request to the following function in the line.' },
    { term: 'pipeline', plain: 'A line of steps that each request passes through, one after another, like a factory belt.' },
    { term: 'header', plain: 'A "name: value" line at the top of a request or response that describes the message, such as Content-Type: application/json.', concept: 'headers' },
    { term: 'error handler', plain: 'A special middleware with four inputs, (err, req, res, next). Express only calls it when something has gone wrong.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Middleware is the security line at an airport',
      intro: 'Before you reach your gate, you pass several desks in a fixed order. Each desk checks one thing. Any desk can stop you.',
      pairs: [
        { icon: '🎫', everyday: 'The first desk checks your ticket', idea: 'The first [[middleware]], such as one that prints every request' },
        { icon: '🧳', everyday: 'The next desk scans your bag', idea: 'A middleware that reads the body, such as `express.json()`' },
        { icon: '🛂', everyday: 'The passport desk checks who you are', idea: 'A sign-in check that finds out who is calling' },
        { icon: '👋', everyday: '"All fine, go on to the next desk"', idea: 'Calling `next()` to pass the request on' },
        { icon: '🛑', everyday: 'Any desk can turn you away', idea: 'A middleware can answer at once, such as 401, and the request goes no further' },
        { icon: '🛫', everyday: 'Your gate, at the very end', idea: 'The route handler that does the real work' },
      ],
      limits: 'At an airport, if a desk forgets to wave you on, you would ask. A request cannot ask. If a middleware neither answers nor calls next(), the request is stuck until the browser gives up.',
    },
    {
      kind: 'text',
      heading: 'One line of functions',
      body: 'Express keeps **one** list for each app. Every `app.use` and every `app.get` adds a function to it, in the order you write them. Each request travels down that list, like a [[pipeline]].\n\nA [[middleware]] function looks like a handler with one extra input: `(req, res, next)`. It does one small job. Then it does exactly one of two things:\n\n- **answer** the request, such as `res.status(401).json(...)`, which ends the journey, or\n- **pass it on** by calling `next()`, which runs the following function in the list.\n\nRoute handlers are simply the last stops on the same line.',
    },
    {
      kind: 'trace',
      heading: 'One middleware, called by hand',
      intro: '`next` is nothing magic. It is a callback: a function that you get as an input. Here we call a middleware ourselves, and hand it a `next` of our own.',
      code: `function printPath(req, res, next) {
  console.log("Request for " + req.path);
  next();
}
const req = { path: "/notes" };
const res = {};
printPath(req, res, () => {
  console.log("The next function runs");
});`,
      steps: [
        { line: 1, say: 'JavaScript learns a middleware. It has three inputs.', vars: {} },
        { line: 5, say: 'A pretend request, with only a path.', vars: { req: '{ path: "/notes" }' } },
        { line: 6, say: 'An empty `res` is enough here, because nobody answers yet.', vars: { req: '{ path: "/notes" }', res: '{}' } },
        { line: 7, say: 'Call the middleware. The third input is our callback. Inside the middleware, its name is `next`.', vars: { req: '{ path: "/notes" }', res: '{}' } },
        { line: 2, say: 'The middleware does its one job.', vars: { req: '{ path: "/notes" }', res: '{}' }, out: 'Request for /notes' },
        { line: 3, say: 'Then it calls `next()`. Without this line, our callback would never run.', vars: { req: '{ path: "/notes" }', res: '{}' } },
        { line: 8, say: 'The callback runs. In a real app, Express hands over a `next` that starts the following function in the list.', vars: { req: '{ path: "/notes" }', res: '{}' }, out: 'The next function runs' },
      ],
    },
    {
      kind: 'code',
      heading: 'Two middleware, then a route',
      language: 'js',
      code: 'app.use((req, res, next) => {        // 1. print every request\n  console.log(req.method, req.path);\n  next();                             // pass it on\n});\napp.use(express.json());              // 2. read JSON bodies into req.body\n\napp.get("/notes", listNotes);         // 3. the route handler',
      caption: '`app.use` with no path runs for every request. `express.json()` is middleware too: it reads the body, fills in `req.body`, then calls `next()` itself.',
    },
    {
      kind: 'trace',
      heading: 'Watch next() call the following function',
      intro: 'Now a whole line of functions. This is the heart of Express, in plain JavaScript. `i` remembers whose turn it is. Each call to `next()` runs the following function in the array.',
      code: 'const middleware = [\n  (req, res, next) => {\n    console.log("1. print:", req.path);\n    next();\n  },\n  (req, res, next) => {\n    req.user = "ada";\n    console.log("2. user:", req.user);\n    next();\n  },\n  (req, res, next) => {\n    console.log("3. handler for", req.user);\n  },\n];\nfunction handle(req, res) {\n  let i = 0;\n  function next() {\n    const fn = middleware[i];\n    i = i + 1;\n    if (fn) fn(req, res, next);\n  }\n  next();\n}\nhandle({ path: "/notes" }, {});',
      steps: [
        { line: 1, say: 'An array of three middleware functions. Nothing runs yet.', vars: {} },
        { line: 15, say: 'JavaScript learns the function `handle`.', vars: {} },
        { line: 24, say: 'A request for /notes arrives. Call `handle` with it.', vars: { req: '{ path: "/notes" }' } },
        { line: 16, say: '`i` says which function runs next. It starts at 0.', vars: { req: '{ path: "/notes" }', i: '0' } },
        { line: 22, say: 'Call `next()` once, to start the line moving.', vars: { req: '{ path: "/notes" }', i: '0' } },
        { line: 20, say: '`next` takes function 0, adds 1 to `i`, and calls the function. It hands over `next` itself, so the function can pass the request on.', vars: { req: '{ path: "/notes" }', i: '1' } },
        { line: 3, say: 'The first middleware prints the path.', vars: { req: '{ path: "/notes" }', i: '1' }, out: '1. print: /notes' },
        { line: 4, say: 'It calls `next()`. That jumps back into `next`, which runs function 1.', vars: { req: '{ path: "/notes" }', i: '1' } },
        { line: 20, say: '`i` becomes 2, and the second middleware is called with the same `req`.', vars: { req: '{ path: "/notes" }', i: '2' } },
        { line: 7, say: 'It adds `user` to `req`. Every later function sees the same object.', vars: { req: '{ path: "/notes", user: "ada" }', i: '2' } },
        { line: 8, say: 'It prints the user.', vars: { req: '{ path: "/notes", user: "ada" }', i: '2' }, out: '2. user: ada' },
        { line: 9, say: 'It passes the request on.', vars: { req: '{ path: "/notes", user: "ada" }', i: '2' } },
        { line: 20, say: '`i` becomes 3, and the last function, the handler, is called.', vars: { req: '{ path: "/notes", user: "ada" }', i: '3' } },
        { line: 12, say: 'The handler can use `req.user`, which an earlier middleware added. It does not call `next()`, so the line ends here.', vars: { req: '{ path: "/notes", user: "ada" }', i: '3' }, out: '3. handler for ada' },
      ],
    },
    {
      kind: 'text',
      heading: 'What middleware is used for',
      body: 'Each middleware does one job for many routes, so the routes stay short. Common jobs:\n\n- **Printing** a line about every request, for the people who run the server.\n- **Reading bodies**: `express.json()` fills in `req.body`.\n- **Sign-in checks**: find out who is calling, and turn away anyone who is not signed in.\n- **Serving files**: `express.static("public")` sends files such as pictures straight from a folder.\n- **Adding [[header|headers]]** to every answer, such as the language of the page.',
    },
    {
      kind: 'code',
      heading: 'A sign-in check',
      language: 'js',
      code: 'function requireUser(req, res, next) {\n  const user = findUserFor(req);       // who is calling? (later lessons show how)\n  if (!user) {\n    return res.status(401).json({ error: "Please sign in" });   // stop here\n  }\n  req.user = user;                     // later functions can use it\n  next();                              // pass it on\n}',
      caption: '401 means "we do not know who you are, please sign in". Notice the `return` before the early answer. Without it, the function would answer 401 and then call `next()` as well.',
    },
    {
      kind: 'text',
      heading: 'Choosing where it runs',
      body: 'You decide which requests pass through a middleware:\n\n- `app.use(requireUser)` runs it for **every** request below this line.\n- `app.use("/admin", requireAdmin)` runs it only for paths that start with /admin, such as /admin and /admin/users.\n- `app.get("/notes", requireUser, listNotes)` runs it for one route. Express calls the functions from left to right, and `next()` moves along.',
    },
    {
      kind: 'text',
      heading: 'Order is everything',
      body: 'A request only meets the functions **below** the point where it is. So the order you write them in is the order they run:\n\n- `express.json()` must come before any route that reads `req.body`.\n- A sign-in check must come before the routes it protects. A route written above it is answered before the check is ever reached.\n- The 404 handler and the [[error handler]] come last.\n\nWhen something goes wrong, a middleware can call `next(err)` with the problem. Express then skips every normal function and jumps to the error handlers: functions with four inputs, `(err, req, res, next)`. A later lesson covers them fully.',
    },
    {
      kind: 'code',
      heading: 'A small app, in the right order',
      language: 'js',
      code: `app.use(printEveryRequest);          // 1. sees everything, even bad requests
app.use(express.json());             // 2. fills in req.body

app.get("/health", sayOk);           // 3. open to everybody

app.use(requireUser);                // 4. from here on: signed-in people only
app.get("/notes", listNotes);        // 5. protected
app.post("/notes", createNote);      //    protected, and can use req.body

app.use(notFound);                   // 6. nothing above answered: 404
app.use(errorHandler);               // 7. something went wrong above`,
      caption: 'Read it from top to bottom, as a request does. GET /health is answered at step 3, so it never meets the sign-in check.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Answer or call next(): one of the two, every time',
      body: 'Forget both, and the request hangs. Do both, and you get "Cannot set headers after they are sent". In every branch of a middleware, check that exactly one of them happens. A `return` before an early answer keeps them apart.',
    },
    {
      kind: 'summary',
      points: [
        'Middleware is a function `(req, res, next)` that does one job for many requests.',
        'Each middleware either answers the request or calls `next()` to pass it on. Never both, and never neither.',
        'Express runs `app.use` and route functions in the order you wrote them, as one line.',
        'Order matters: body reading before routes that read the body, sign-in checks before protected routes, error handlers last.',
        '`next(err)` skips the normal functions and jumps to the error handlers.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Forgetting to call `next()` at the end of a middleware.', why: 'The request never reaches the route, and nothing answers it. The browser waits until it gives up.', fix: 'End every middleware that does not answer with `next()`.' },
    { mistake: 'Adding `app.use(requireUser)` below the routes it should protect.', why: 'Express runs functions in order. The routes answer first, so the check is never reached for them.', fix: 'Add the check above the protected routes, or put it in the route itself: `app.get("/notes", requireUser, listNotes)`.' },
    { mistake: 'Answering early without `return`, then calling `next()` below.', why: 'The request is answered, and then passed on, so a later function tries to answer again.', fix: 'Write `return res.status(401).json(...)`, so the function stops after answering.' },
  ],
  realWorld: [
    'Most Express apps start with the same few lines of middleware: printing requests, reading JSON, then sign-in checks.',
    'There are ready-made middleware packages for many jobs, such as limiting how big a request may be.',
    'The same idea appears in many other tools, under names such as filters, interceptors and plugins.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'three-desks',
      title: 'Warm-Up: Three Small Desks',
      brief: 'Write three middleware. Each one does a tiny job, and then passes the request on or answers it.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1 has two lines: `req.language = "en";` and `next();`.',
        'Job 2: `visits = visits + 1;`, then `next();`.',
        'Job 3: in the if, answer and stop: `return res.status(401).json({ error: "Please sign in" });`. Below the if: `next();`.',
      ],
      starterCode: `// A small stand-in for Express's res object (do not change it).
function makeRes() {
  const res = { statusCode: 200, body: undefined, sent: 0 };
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (data) => { res.body = data; res.sent = res.sent + 1; return res; };
  return res;
}

let visits = 0;

// 1. Set req.language to "en". Then pass the request on.
function addLanguage(req, res, next) {

}

// 2. Add 1 to visits. Then pass the request on.
function countVisit(req, res, next) {

}

// 3. A sign-in check.
//    - no req.user: answer 401 with { error: "Please sign in" }, and stop
//    - otherwise: pass the request on
function requireUser(req, res, next) {

}

// Try it:
const req = { user: "ada" };
addLanguage(req, makeRes(), () => console.log("passed on", req));
`,
      tests: [
        beCheck('t1', 'addLanguage sets req.language to "en"', 'const q = {}; addLanguage(q, makeRes(), () => {}); same("req.language", q.language, "en");'),
        beCheck('t2', 'addLanguage passes the request on, once', 'let calls = 0; addLanguage({}, makeRes(), () => { calls++; }); must(calls > 0, "next() was not called, so the request is stuck."); same("The number of calls to next()", calls, 1);'),
        beCheck('t3', 'countVisit adds 1 to visits and passes the request on', 'const before = visits; let calls = 0; countVisit({}, makeRes(), () => { calls++; }); must(visits === before + 1, "visits went from " + before + " to " + visits + "."); must(calls > 0, "next() was not called, so the request is stuck.");'),
        beCheck('t4', 'With no user, requireUser answers 401 and does not pass the request on', 'const s = makeRes(); let calls = 0; requireUser({}, s, () => { calls++; }); answered(s, 401, { error: "Please sign in" }); must(calls === 0, "It answered, but it called next() as well.");'),
        beCheck('t5', 'With a user, requireUser passes the request on and sends nothing', 'const s = makeRes(); let calls = 0; requireUser({ user: "ada" }, s, () => { calls++; }); must(s.sent === 0, "It sent an answer, although there is a user."); must(calls > 0, "next() was not called, so the request is stuck.");'),
      ],
      solution: `function makeRes() {
  const res = { statusCode: 200, body: undefined, sent: 0 };
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (data) => { res.body = data; res.sent = res.sent + 1; return res; };
  return res;
}

let visits = 0;

function addLanguage(req, res, next) {
  req.language = "en";
  next();
}

function countVisit(req, res, next) {
  visits = visits + 1;
  next();
}

function requireUser(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: "Please sign in" });
  }
  next();
}

const req = { user: "ada" };
addLanguage(req, makeRes(), () => console.log("passed on", req));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'pipeline-runner',
      title: 'Build the Pipeline',
      brief: 'Write `runPipeline(middlewares, req)`, the core of Express. Each call to `next()` must run the following function in the array.',
      difficulty: 3,
      xp: 180,
      hints: [
        'Inside `runPipeline`, make `let i = 0` and a function `next(err)`.',
        '`next` takes `middlewares[i]`, adds 1 to `i`, then calls the function with `(req, res, next)`. Hand over `next` itself, without brackets.',
        'If there is no function left, `middlewares[i]` is undefined. Check with `if (fn)` before calling it.',
        'If `err` was given, answer `res.status(500).json({ error: err })` and stop without calling anything else.',
        'Start the line with one call to `next()`, then return `res`.',
      ],
      starterCode: '// A small stand-in for Express\'s res object (do not change it).\nfunction makeRes() {\n  const res = { statusCode: 200, body: undefined, sent: 0 };\n  res.status = (code) => { res.statusCode = code; return res; };\n  res.json = (data) => { res.body = data; res.sent = res.sent + 1; return res; };\n  return res;\n}\n\n// Run each middleware in turn. Give back res at the end.\n// 1. Make a counter i, starting at 0.\n// 2. Write a function next(err):\n//    - if err was given, answer 500 with { error: err } and stop\n//      (real code passes an Error object; a string keeps this short)\n//    - otherwise take middlewares[i], add 1 to i, and call it with (req, res, next)\n//    - if there is no function left, do nothing\n// 3. Call next() once to start, then return res.\nfunction runPipeline(middlewares, req) {\n  const res = makeRes();\n  middlewares[0](req, res, () => {});\n  return res;\n}\n\n// Try it:\nconst res = runPipeline([\n  (req, res, next) => { console.log("first"); next(); },\n  (req, res, next) => { console.log("second"); res.json({ ok: true }); },\n], {});\nconsole.log(res.body);\n',
      solution: '// A small stand-in for Express\'s res object (do not change it).\nfunction makeRes() {\n  const res = { statusCode: 200, body: undefined, sent: 0 };\n  res.status = (code) => { res.statusCode = code; return res; };\n  res.json = (data) => { res.body = data; res.sent = res.sent + 1; return res; };\n  return res;\n}\n\nfunction runPipeline(middlewares, req) {\n  const res = makeRes();\n  let i = 0;\n  function next(err) {\n    if (err) {\n      res.status(500).json({ error: err });\n      return;\n    }\n    const fn = middlewares[i];\n    i = i + 1;\n    if (fn) fn(req, res, next);\n  }\n  next();\n  return res;\n}\n\n// Try it:\nconst res = runPipeline([\n  (req, res, next) => { console.log("first"); next(); },\n  (req, res, next) => { console.log("second"); res.json({ ok: true }); },\n], {});\nconsole.log(res.body);\n',
      tests: [
        beCheck('t1', 'Three middleware that each call next() all run, in order', 'const seen = []; runPipeline([(q, s, n) => { seen.push("a"); n(); }, (q, s, n) => { seen.push("b"); n(); }, (q, s, n) => { seen.push("c"); s.json("done"); }], {}); same("The list of functions that ran", seen, ["a", "b", "c"]);'),
        beCheck('t2', 'A middleware that answers without next() stops the line', 'const seen = []; const res = runPipeline([(q, s, n) => { seen.push("check"); s.status(401).json({ error: "Please sign in" }); }, (q, s, n) => { seen.push("route"); s.json("secret"); }], {}); same("The list of functions that ran", seen, ["check"]); answered(res, 401);'),
        beCheck('t3', 'Something added to req is seen by later functions', 'const res = runPipeline([(q, s, n) => { q.user = "ada"; n(); }, (q, s, n) => { s.json(q.user); }], {}); answered(res, 200, "ada");'),
        beCheck('t4', 'next("boom") skips the rest and answers 500', 'const seen = []; const res = runPipeline([(q, s, n) => { n("boom"); }, (q, s, n) => { seen.push("route"); s.json("never"); }], {}); must(seen.length === 0, "The function after next(\\"boom\\") still ran."); answered(res, 500, { error: "boom" });'),
        beCheck('t5', 'Running out of functions is not a crash', 'const res = runPipeline([(q, s, n) => { n(); }], {}); must(res, "runPipeline did not give back res."); same("The number of answers", res.sent, 0);'),
        beCheck('t6', 'An empty list gives back res with nothing sent', 'let res; try { res = runPipeline([], {}); } catch { throw new Error("The code crashed. In an empty list there is no function to call."); } must(res, "runPipeline did not give back res."); same("The number of answers", res.sent, 0); same("The status code", res.statusCode, 200);'),
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'order',
      id: 'middleware-order',
      title: 'Line Up the App',
      brief: 'Put these lines of an Express app in the order they must be written.',
      difficulty: 2,
      xp: 100,
      hints: [
        'A request meets the functions in the order they were written.',
        'Which line must see every request, even ones that are turned away?',
        'The error handler catches problems from everything above it.',
      ],
      items: [
        { id: 'print', label: 'app.use(printEveryRequest)', detail: 'Prints a line about each request' },
        { id: 'json', label: 'app.use(express.json())', detail: 'Reads JSON bodies into req.body' },
        { id: 'route', label: 'app.post("/notes", requireUser, createNote)', detail: 'Checks the caller, then saves the note in req.body' },
        { id: 'notfound', label: 'app.use(notFound)', detail: 'Answers 404 when no route matched' },
        { id: 'errors', label: 'app.use(errorHandler)', detail: 'Four inputs: (err, req, res, next)' },
      ],
      orderingRules: [
        { before: 'print', after: 'json', reason: 'express.json() stops a request whose body is broken. Printing first means even those requests are printed.' },
        { before: 'json', after: 'route', reason: 'The route reads req.body, which only exists once express.json() has run.' },
        { before: 'route', after: 'notfound', reason: 'The 404 handler answers everything that reaches it. Above the route, it would answer every request.' },
        { before: 'notfound', after: 'errors', reason: 'The error handler goes last, so it can catch problems from every function above it.' },
      ],
    },
    {
      kind: 'debug',
      id: 'open-notes-bug',
      title: 'Private Notes for Everyone',
      brief: 'Anyone can read the private notes, and the sign-in check misbehaves. Fix the app code so the notes are protected and every request gets one answer.',
      difficulty: 3,
      xp: 160,
      hints: [
        'The model app runs functions in the order they were added. Where is the sign-in check, compared with GET /notes?',
        'Move the check above GET /notes. Keep GET /health above it, because it must stay public.',
        'After moving it, try a request with no token. Does the check stop after answering 401?',
        'Add `return` before `res.status(401)`.',
      ],
      ticket: {
        title: 'NOTES-131: Private notes can be read without signing in',
        reporter: 'Security review',
        severity: 'critical',
        body: 'GET /notes answers with private notes even when the request has no token. GET /health must stay public, because our status page calls it to see if the server is up.',
      },
      evidence: [
        { label: 'Request with no token', content: 'GET /notes   (no token)\n→ 200 { user: undefined, notes: [ "Buy milk" ] }' },
        { label: 'What we expected', content: 'GET /notes   (no token)            → 401 { error: "Please sign in" }\nGET /notes   (token secret-token)  → 200 { user: "ada", notes: [ "Buy milk" ] }\nGET /health  (no token)            → 200 ok' },
      ],
      buggyCode: '// A tiny model of Express (do not change it). In a real app the\n// token arrives in a request header; here it is simply req.token.\nfunction makeRes() {\n  const res = { statusCode: 200, body: undefined, sent: 0, errors: [] };\n  const finish = (data) => {\n    if (res.sent > 0) {\n      res.errors.push("Cannot set headers after they are sent to the client");\n      return res;\n    }\n    res.body = data;\n    res.sent = res.sent + 1;\n    return res;\n  };\n  res.status = (code) => { res.statusCode = code; return res; };\n  res.json = finish;\n  res.send = finish;\n  return res;\n}\nfunction createApp() {\n  const list = [];\n  const app = {};\n  app.use = (fn) => { list.push({ method: null, path: null, fn: fn }); };\n  app.get = (path, fn) => { list.push({ method: "GET", path: path, fn: fn }); };\n  app.handle = (req) => {\n    const res = makeRes();\n    let i = 0;\n    function next() {\n      while (i < list.length) {\n        const item = list[i];\n        i = i + 1;\n        if (item.method === null || (item.method === req.method && item.path === req.path)) {\n          item.fn(req, res, next);\n          return;\n        }\n      }\n    }\n    next();\n    return res;\n  };\n  return app;\n}\n\n// ---------------- The app: fix the code below ----------------\nconst app = createApp();\n\napp.get("/health", (req, res) => res.send("ok"));\n\napp.get("/notes", (req, res) => {\n  res.json({ user: req.user, notes: ["Buy milk"] });\n});\n\n// Only signed-in users may go past this point\napp.use((req, res, next) => {\n  if (req.token !== "secret-token") {\n    res.status(401).json({ error: "Please sign in" });\n  }\n  req.user = "ada";\n  next();\n});\n',
      solution: '// A tiny model of Express (do not change it). In a real app the\n// token arrives in a request header; here it is simply req.token.\nfunction makeRes() {\n  const res = { statusCode: 200, body: undefined, sent: 0, errors: [] };\n  const finish = (data) => {\n    if (res.sent > 0) {\n      res.errors.push("Cannot set headers after they are sent to the client");\n      return res;\n    }\n    res.body = data;\n    res.sent = res.sent + 1;\n    return res;\n  };\n  res.status = (code) => { res.statusCode = code; return res; };\n  res.json = finish;\n  res.send = finish;\n  return res;\n}\nfunction createApp() {\n  const list = [];\n  const app = {};\n  app.use = (fn) => { list.push({ method: null, path: null, fn: fn }); };\n  app.get = (path, fn) => { list.push({ method: "GET", path: path, fn: fn }); };\n  app.handle = (req) => {\n    const res = makeRes();\n    let i = 0;\n    function next() {\n      while (i < list.length) {\n        const item = list[i];\n        i = i + 1;\n        if (item.method === null || (item.method === req.method && item.path === req.path)) {\n          item.fn(req, res, next);\n          return;\n        }\n      }\n    }\n    next();\n    return res;\n  };\n  return app;\n}\n\n// ---------------- The app: fix the code below ----------------\nconst app = createApp();\n\napp.get("/health", (req, res) => res.send("ok"));\n\n// Only signed-in users may go past this point\napp.use((req, res, next) => {\n  if (req.token !== "secret-token") {\n    return res.status(401).json({ error: "Please sign in" });\n  }\n  req.user = "ada";\n  next();\n});\n\napp.get("/notes", (req, res) => {\n  res.json({ user: req.user, notes: ["Buy milk"] });\n});\n',
      tests: [
        beCheck('t1', 'GET /notes with no token → one 401 answer, and no error', 'answered(app.handle({ method: "GET", path: "/notes" }), 401, { error: "Please sign in" });'),
        beCheck('t2', 'GET /notes with the right token → the notes, for user ada', 'answered(app.handle({ method: "GET", path: "/notes", token: "secret-token" }), 200, { user: "ada", notes: ["Buy milk"] });'),
        beCheck('t3', 'GET /health with no token still answers "ok"', 'answered(app.handle({ method: "GET", path: "/health" }), 200, "ok");'),
      ],
      rootCause: 'There were two bugs.\n\n**Wrong order.** The sign-in check was added after GET /notes. Requests travel down the list in order, so the notes route answered before the check was ever reached. The fix moves the check above GET /notes, but below GET /health, which must stay public.\n\n**No return.** Once the check ran, a request with no token got its 401, but the code went on to `next()`. The notes route then tried to answer a second time. `return res.status(401).json(...)` stops the check after answering.',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'middleware-check',
      title: 'Through the Pipeline',
      brief: 'Follow requests through middleware and predict what happens.',
      difficulty: 2,
      xp: 120,
      passThreshold: 0.8,
      hints: ['A request only meets functions below where it is.', 'A function that answers and does not call next() ends the journey.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'predict-output',
          prompt: 'A request for GET /hi arrives. What does the server print?',
          code: 'app.use((req, res, next) => { console.log("A"); next(); });\napp.use((req, res, next) => { console.log("B"); next(); });\napp.get("/hi", (req, res) => { console.log("C"); res.send("hi"); });\napp.use((req, res, next) => { console.log("D"); next(); });',
          options: [
            { id: 'a', text: 'A B C' },
            { id: 'b', text: 'A B C D', feedback: 'The route answers and does not call next(), so the last function is never reached.' },
            { id: 'c', text: 'C', feedback: 'The two app.use functions come first, and they run for every request.' },
            { id: 'd', text: 'C A B D', feedback: 'Express runs the functions in the order they were written.' },
          ],
          correct: ['a'],
          explanation: 'The request goes down the list: A, then B, then the route, which prints C and answers. Nothing calls next() after that, so D never runs.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'Every request to this app hangs. Why?',
          code: 'app.use((req, res, next) => {\n  console.log(req.method, req.path);\n});\napp.get("/notes", listNotes);',
          options: [
            { id: 'a', text: 'The middleware neither answers nor calls next(), so no route is ever reached.' },
            { id: 'b', text: 'console.log blocks the main thread.', feedback: 'Printing one line is quick. The problem is what happens after it.' },
            { id: 'c', text: 'app.use must always come after the routes.', feedback: 'Middleware for every request usually comes first. This one just never passes the request on.' },
          ],
          correct: ['a'],
          explanation: 'After printing, the function simply ends. Without `next()`, Express does not move on, and nothing answers. Add `next();` as its last line.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading',
          prompt: 'Is GET /notes protected by the sign-in check?',
          code: 'app.get("/notes", listNotes);\napp.use(requireUser);\napp.get("/settings", showSettings);',
          options: [
            { id: 'a', text: 'No. GET /notes answers before requireUser is ever reached.' },
            { id: 'b', text: 'Yes. app.use runs for every request.', feedback: 'It runs for every request that reaches it. GET /notes is answered on the line above.' },
            { id: 'c', text: 'Yes, but only after the notes are sent.', feedback: 'Once the route has answered, nothing calls next(), so the check never runs at all.' },
          ],
          correct: ['a'],
          explanation: 'Order is everything. /settings is protected, because it comes after the check. /notes is not. Move the check up, or write `app.get("/notes", requireUser, listNotes)`.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept',
          prompt: 'A middleware calls `next(err)` with a problem. What does Express do?',
          options: [
            { id: 'a', text: 'It skips the normal functions and runs the error handlers, the ones with four inputs.' },
            { id: 'b', text: 'It runs the following function as usual.', feedback: 'That is what next() does with no input. With a problem, Express skips ahead.' },
            { id: 'c', text: 'It stops the whole server.', feedback: 'The server keeps running. Express passes the problem to the error handlers.' },
          ],
          correct: ['a'],
          explanation: '`next()` means "carry on". `next(err)` means "something went wrong": Express skips to the functions written as `(err, req, res, next)`.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept',
          prompt: 'The app has `app.use("/admin", requireAdmin)`. Select ALL the requests that pass through requireAdmin.',
          options: [
            { id: 'a', text: 'GET /admin' },
            { id: 'b', text: 'GET /admin/users' },
            { id: 'c', text: 'GET /notes', feedback: 'This path does not start with /admin.' },
            { id: 'd', text: 'GET /administrator', feedback: 'Express matches whole segments. "administrator" is not the segment "admin".' },
          ],
          correct: ['a', 'b'],
          explanation: 'A path on app.use matches that path and everything below it: /admin, /admin/users and so on. It matches whole segments, so /administrator does not count.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'In a new app, `req.body` is undefined inside POST /notes, even though the client sends JSON. The code has `app.post("/notes", ...)` on line 3 and `app.use(express.json())` on line 9. What is the fix?',
          options: [
            { id: 'a', text: 'Move `app.use(express.json())` above the route.' },
            { id: 'b', text: 'Call `express.json()` inside the route.', feedback: 'express.json() makes a middleware. It must be added to the line with app.use, before the route.' },
            { id: 'c', text: 'Ask the client to send the data in the query string instead.', feedback: 'The client is doing the right thing. The server reads the body too late.' },
          ],
          correct: ['a'],
          explanation: 'The request reaches the route on line 3 before express.json() on line 9 has had a chance to read the body. Body reading must come first.',
        },
      ],
    },
  ],
  masteryRequires: ['pipeline-runner', 'middleware-check'],
};

/* ================================================================== */
/* be.controllers-services                                              */
/* ================================================================== */

const controllersServices: Lesson = {
  estimatedMinutes: 55,
  objectives: [
    { id: 'o1', text: 'Sort lines of server code into controller, service and repository.' },
    { id: 'o2', text: 'Explain why a service must not know about req, res or status codes.' },
    { id: 'o3', text: 'Write a service that receives its repository from outside and can be tested without HTTP.' },
    { id: 'o4', text: 'Turn a service\'s result into the right status code in a controller.' },
  ],
  newTerms: [
    { term: 'controller', plain: 'The part of a server that speaks HTTP. It reads the request, calls a service, and picks the status code for the answer.', concept: 'layers' },
    { term: 'service', plain: 'The part that holds the business rules, such as "a title may not be empty". It knows nothing about requests or responses.', concept: 'layers' },
    { term: 'repository', plain: 'The part that reads and writes the stored data. It is the only code that talks to the storage.', concept: 'layers' },
    { term: 'business rule', plain: 'A rule that comes from what the app is for, not from HTTP. For example: "a free account may keep at most 50 notes".', concept: 'layers' },
    { term: 'database', plain: 'A program that stores an app\'s data safely, so it can be found again later, even after a restart.', concept: 'database' },
    { term: 'dependency injection', plain: 'Handing a part the objects it needs from outside, instead of letting it make them itself. Here: passing the repository into the service.', concept: 'dependency-injection' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A restaurant splits the work three ways',
      intro: 'In a good restaurant, nobody does everything. Each person has one job and only talks to the person next to them.',
      pairs: [
        { icon: '🙋', everyday: 'The waiter talks to the guests and writes down orders', idea: 'The [[controller]] reads the request and sends the answer' },
        { icon: '🍳', everyday: 'The chef knows the recipes and the kitchen\'s rules', idea: 'The [[service]] holds the [[business rule|business rules]]' },
        { icon: '🔑', everyday: 'The pantry keeper is the only one with the storeroom key', idea: 'The [[repository]] is the only code that reads and writes the data' },
        { icon: '🗄️', everyday: 'The storeroom itself', idea: 'Where the data lives: an array in memory today, a [[database]] later' },
        { icon: '🧾', everyday: 'The chef says "we are out of fish"; the waiter tells the guest politely', idea: 'The service reports "not found"; the controller turns it into 404' },
      ],
      limits: 'In a real kitchen, the chef might walk out and chat with a guest. In code, a service must never touch req or res. And a food truck with one cook is fine: a tiny app does not need three layers.',
    },
    {
      kind: 'text',
      heading: 'The problem: one handler doing everything',
      body: 'At first, it is natural to put everything in the route handler. It reads the request, checks the rules, changes the stored data and picks the status code.\n\nThat works for a while. Then problems start:\n\n- To test one rule, you have to fake a whole HTTP request.\n- Another part of the app, such as a nightly clean-up script, needs the same rule. It has no request to give.\n- Moving the data into a [[database]] means editing every handler.',
    },
    {
      kind: 'code',
      heading: 'A handler that does three jobs',
      language: 'js',
      code: 'app.patch("/notes/:id", (req, res) => {\n  const title = req.body.title.trim();                       // HTTP\n  if (title === "") return res.status(400).json({ error: "Title is required" });   // rule\n  const note = notes.find((n) => n.id === Number(req.params.id));   // storage\n  if (!note) return res.status(404).json({ error: "Note not found" });\n  note.title = title;                                         // storage\n  res.json(note);                                             // HTTP\n});',
      caption: '`trim()` gives back a text without the spaces at its ends, so "  " becomes "". HTTP, rules and storage are tangled together here. You cannot reuse the rule, or change the storage, without touching all of it.',
    },
    {
      kind: 'steps',
      heading: 'Three layers, three jobs',
      steps: [
        { title: 'Controller: speaks HTTP', detail: 'Reads `req.params`, `req.query` and `req.body`. Calls the service with plain values. Turns the result into a status code and JSON. It contains no rules.' },
        { title: 'Service: holds the rules', detail: 'Gets plain values, such as an id and a title. Checks the business rules. Asks the repository for data. Never sees req, res or a status code.' },
        { title: 'Repository: talks to storage', detail: 'Finds, saves and deletes data. Today the data is an array in memory; later it may be a database. Nothing else touches the storage.' },
      ],
    },
    {
      kind: 'pipeline',
      heading: 'Follow one rename through the layers',
      intro: 'Someone sends PATCH /notes/42 with the body { "title": "Shopping" }.',
      stages: [
        { name: 'Controller reads the request', detail: 'It takes the id from the path and the title from the body. Then it calls the service with plain values: no req, no res.', view: 'req.params.id  "42"  → 42\nreq.body.title "Shopping"\n\nservice.rename(42, "Shopping")' },
        { name: 'Service checks the rules', detail: 'Is the title empty? Is it longer than 100 characters? Both are fine, so it asks the repository for note 42.', view: 'title "Shopping"\n  empty?        no ✓\n  over 100?     no ✓\nrepo.findById(42)' },
        { name: 'Repository reads and saves', detail: 'It finds note 42 in the storage. After the service changes the title, the repository saves it.', view: 'storage:\n  { id: 42, title: "Shopping" }\n  saved ✓' },
        { name: 'Service gives back a result', detail: 'The service says how it went, with a plain object. It does not choose a status code.', view: '{ ok: true,\n  note: { id: 42, title: "Shopping" } }' },
        { name: 'Controller picks the status', detail: 'Only the controller knows HTTP. A good result becomes 200 with the note as JSON.', view: 'ok         → 200 + note\nnot-found  → 404\ninvalid    → 400' },
      ],
    },
    {
      kind: 'code',
      heading: 'The repository: the only door to the data',
      language: 'js',
      code: 'function createNoteRepo() {\n  const notes = [{ id: 42, title: "Shopping" }];   // storage: an array, for now\n  return {\n    findById: (id) => notes.find((n) => n.id === id),\n    save: (note) => { /* the note is already in the array */ },\n  };\n}',
      caption: 'Later, only this function changes when the notes move into a database. `save` has nothing to do here, because the array holds the very same object. A database would write the change to disk.',
    },
    {
      kind: 'code',
      heading: 'The service: rules, and no HTTP',
      language: 'js',
      code: 'function createNoteService(repo) {               // the repository is handed in\n  function rename(id, title) {\n    if (typeof title !== "string" || title.trim() === "") return { ok: false, reason: "invalid" };\n    const note = repo.findById(id);\n    if (!note) return { ok: false, reason: "not-found" };\n    note.title = title.trim();\n    repo.save(note);\n    return { ok: true, note: note };\n  }\n  return { rename: rename };\n}',
      caption: 'No `req`, no `res`, no status codes. The first check has two halves. If the title is not even text, `||` skips the second half, so `title.trim()` cannot crash.',
    },
    {
      kind: 'trace',
      heading: 'Try the service without any HTTP',
      intro: 'A shorter repository and service, in plain JavaScript. There is no server here, and no request. We simply call the function.',
      code: `function createRepo() {
  const notes = [{ id: 42, title: "Old" }];
  return { findById: (id) => notes.find((n) => n.id === id) };
}
function createService(repo) {
  function rename(id, title) {
    const note = repo.findById(id);
    if (!note) return { ok: false, reason: "not-found" };
    note.title = title.trim();
    return { ok: true, note: note };
  }
  return { rename: rename };
}
const repo = createRepo();
const service = createService(repo);
console.log(service.rename(42, " Shopping "));
console.log(service.rename(7, "Shopping"));`,
      steps: [
        { line: 14, say: 'Make the repository. It holds one note, and only its functions can reach it.', vars: { repo: '{ findById }' } },
        { line: 15, say: 'Make the service, and hand it the repository.', vars: { repo: '{ findById }', service: '{ rename }' } },
        { line: 16, say: 'Call `rename` with plain values: a number and a text.', vars: { id: '42', title: '" Shopping "' } },
        { line: 7, say: 'The service does not know where notes live. It asks the repository for note 42.', vars: { id: '42', title: '" Shopping "', note: '{ id: 42, title: "Old" }' } },
        { line: 9, say: 'The note was found. It gets the new title, without the extra spaces.', vars: { id: '42', title: '" Shopping "', note: '{ id: 42, title: "Shopping" }' } },
        { line: 16, say: 'The result is a plain object that says how it went.', vars: { repo: '{ findById }', service: '{ rename }' }, out: '{ ok: true, note: { id: 42, title: "Shopping" } }' },
        { line: 17, say: 'Now an id that does not exist.', vars: { id: '7', title: '"Shopping"' } },
        { line: 8, say: 'The repository gives back undefined, so the service reports "not-found". It does not say 404: that is HTTP.', vars: { id: '7', title: '"Shopping"', note: 'undefined' } },
        { line: 17, say: 'The caller decides what to do with this answer. A controller would send 404.', vars: { repo: '{ findById }', service: '{ rename }' }, out: '{ ok: false, reason: "not-found" }' },
      ],
    },
    {
      kind: 'code',
      heading: 'The controller: HTTP in, HTTP out',
      language: 'js',
      code: 'const noteService = createNoteService(createNoteRepo());\n\napp.patch("/notes/:id", (req, res) => {\n  const result = noteService.rename(Number(req.params.id), req.body.title);\n  if (result.reason === "not-found") return res.status(404).json({ error: "Note not found" });\n  if (result.reason === "invalid") return res.status(400).json({ error: "Title is required" });\n  res.json(result.note);\n});',
      caption: 'The controller is short and boring, which is exactly right. It translates between HTTP and plain values.',
    },
    {
      kind: 'text',
      heading: 'Pass the parts in',
      body: 'Look at `createNoteService(repo)`. The service does not make its own repository. It is **handed** one. This is called [[dependency injection]], but the idea is simple: pass the object in.\n\nThat gives you two big wins:\n\n- In a test, hand the service a tiny repository that keeps notes in an array. No server and no database are needed.\n- To move to a database, write a new repository with the same `findById` and `save`. The service does not change at all.\n\nThe calls only go one way: controller → service → repository. A repository never calls a service, and a service never calls a controller.',
    },
    {
      kind: 'text',
      heading: 'Reporting problems',
      body: 'A service reports how things went in its own words, such as "not-found" or "invalid". The controller translates those words into status codes: 404, 400 and so on.\n\nThis keeps HTTP in one place. If the same service is used by a script, the script can print a message instead of a status code.\n\nMany teams report problems with errors instead of result objects. You will meet that style in the lessons on error handling. The split of jobs stays the same.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Keep HTTP out of the service',
      body: 'The moment a service takes `req` or calls `res.status`, it can only be used from a route. Tests need fake requests, and scripts cannot use it at all. Give services plain values, and let them give back plain results.\n\nBut do not overdo it. A small app with three routes can live happily in one file. Add layers when the code starts to tangle.',
    },
    {
      kind: 'summary',
      points: [
        'A controller speaks HTTP: it reads the request, calls a service and picks the status code.',
        'A service holds the business rules. It gets plain values, gives back plain results, and never sees req or res.',
        'A repository is the only code that reads and writes the stored data.',
        'Calls go one way: controller → service → repository. The service is handed its repository, so tests and new storage are easy.',
        'Layers have a cost: more files. Use them when an app grows, not for every tiny script.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Passing `req` and `res` into the service.', why: 'The service can then only be used from a route, and every test needs a fake request.', fix: 'Have the controller read the values from req, and pass those plain values to the service.' },
    { mistake: 'Choosing status codes inside the service, such as `return 404`.', why: 'Status codes are HTTP. A script that uses the service has no idea what 404 means.', fix: 'Return a result such as `{ ok: false, reason: "not-found" }`, and let the controller pick 404.' },
    { mistake: 'Reading the storage directly from a controller "just this once".', why: 'Now two places know how the data is stored. Moving to a database means finding all of them.', fix: 'Add a method to the repository, and call it through the service.' },
  ],
  realWorld: [
    'Many Node projects have folders named controllers, services and repositories, one file per kind of thing in each.',
    'The same service is often called from a route, a nightly script and a test, all without changing it.',
    'Teams moving from one database to another can do it one repository at a time, thanks to this split.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'three-layers',
      title: 'Warm-Up: One Small Job per Layer',
      brief: 'Somebody asks for the title of a note. Write the one short part that each layer plays.',
      difficulty: 2,
      xp: 60,
      hints: [
        'Job 1: `return notes.find((n) => n.id === id);`.',
        'Job 2: `const note = repo.findById(id);`. Then `if (!note) return { ok: false, reason: "not-found" };`, and below it `return { ok: true, title: note.title };`.',
        'Job 3: `const result = service.titleOf(Number(req.params.id));`.',
        'Job 3 goes on: `if (!result.ok) return res.status(404).json({ error: "Note not found" });`, and below it `res.json({ title: result.title });`.',
      ],
      starterCode: `// A small stand-in for Express's res object (do not change it).
function makeRes() {
  const res = { statusCode: 200, body: undefined, sent: 0 };
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (data) => { res.body = data; res.sent = res.sent + 1; return res; };
  return res;
}

const notes = [{ id: 1, title: "Milk" }, { id: 2, title: "Eggs" }];

// 1. The repository: give back the note with this id.
//    find gives undefined when there is none. That is fine.
const repo = {
  findById: (id) => {

  },
};

// 2. The service: ask repo.findById(id) for the note.
//    - no note: give back { ok: false, reason: "not-found" }
//    - otherwise: give back { ok: true, title: <the title of the note> }
const service = {
  titleOf: (id) => {

  },
};

// 3. The controller: call service.titleOf with req.params.id as a NUMBER.
//    - the result is not ok: answer 404 with { error: "Note not found" }
//    - otherwise: answer with the JSON { title: <the title> }
function showTitle(req, res) {

}

// Try it:
const res = makeRes();
showTitle({ params: { id: "2" } }, res);
console.log(res.statusCode, res.body);
`,
      tests: [
        beCheck('t1', 'The repository finds note 2', 'gave("repo.findById(2)", repo.findById(2), { id: 2, title: "Eggs" });'),
        beCheck('t2', 'The service gives the title of note 1', 'gave("service.titleOf(1)", service.titleOf(1), { ok: true, title: "Milk" });'),
        beCheck('t3', 'The service reports "not-found" for note 9', 'gave("service.titleOf(9)", service.titleOf(9), { ok: false, reason: "not-found" });'),
        beCheck('t4', 'The controller answers GET /notes/2/title with the title', 'const s = makeRes(); showTitle({ params: { id: "2" } }, s); answered(s, 200, { title: "Eggs" });'),
        beCheck('t5', 'The controller answers 404 for note 9', 'const s = makeRes(); showTitle({ params: { id: "9" } }, s); answered(s, 404, { error: "Note not found" });'),
      ],
      solution: `function makeRes() {
  const res = { statusCode: 200, body: undefined, sent: 0 };
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (data) => { res.body = data; res.sent = res.sent + 1; return res; };
  return res;
}

const notes = [{ id: 1, title: "Milk" }, { id: 2, title: "Eggs" }];

const repo = {
  findById: (id) => {
    return notes.find((n) => n.id === id);
  },
};

const service = {
  titleOf: (id) => {
    const note = repo.findById(id);
    if (!note) return { ok: false, reason: "not-found" };
    return { ok: true, title: note.title };
  },
};

function showTitle(req, res) {
  const result = service.titleOf(Number(req.params.id));
  if (!result.ok) return res.status(404).json({ error: "Note not found" });
  res.json({ title: result.title });
}

const res = makeRes();
showTitle({ params: { id: "2" } }, res);
console.log(res.statusCode, res.body);
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'note-service',
      title: 'Pull the Rules Out',
      brief: 'Write `createNoteService(repo)` with a `rename(id, title)` that follows the rules, and a controller helper `statusFor(result)`. Everything is tested without any HTTP.',
      difficulty: 3,
      xp: 180,
      hints: [
        'Start `rename` with the title checks. If `typeof title !== "string"`, or `title.trim()` is "", give back `{ ok: false, reason: "invalid", message: "Title is required" }`.',
        'Then check the length of the trimmed title against 100.',
        'Only then call `repo.findById(id)`. If it gives back undefined, the result is `{ ok: false, reason: "not-found" }`.',
        'Change the title, call `repo.save(note)`, and give back `{ ok: true, note: note }`.',
        'In `statusFor`, look at `result.ok` first, then at `result.reason`.',
      ],
      starterCode: '// A repository that keeps notes in an array (do not change it).\n// A database repository would have the same two functions.\nfunction createMemoryRepo(notes) {\n  return {\n    findById: (id) => notes.find((n) => n.id === id),\n    save: (note) => { /* the array already holds this object */ },\n  };\n}\n\n// The service: business rules only. No req, no res, no status codes.\n// rename(id, title) must:\n// 1. Give back { ok: false, reason: "invalid", message: "Title is required" }\n//    if title is not a string, or is empty after .trim().\n// 2. Give back { ok: false, reason: "invalid", message: "Title is too long" }\n//    if the trimmed title is longer than 100 characters.\n// 3. Give back { ok: false, reason: "not-found" } if repo.findById(id) finds nothing.\n// 4. Otherwise set note.title to the trimmed title, call repo.save(note),\n//    and give back { ok: true, note: note }.\nfunction createNoteService(repo) {\n  function rename(id, title) {\n    // your code here\n  }\n  return { rename: rename };\n}\n\n// The controller\'s helper: which status code fits this result?\n// ok: true → 200, reason "not-found" → 404, reason "invalid" → 400.\nfunction statusFor(result) {\n  // your code here\n}\n\n// Try it:\nconst service = createNoteService(createMemoryRepo([{ id: 42, title: "Old" }]));\nconsole.log(service.rename(42, "  Shopping  "));\n',
      solution: '// A repository that keeps notes in an array (do not change it).\n// A database repository would have the same two functions.\nfunction createMemoryRepo(notes) {\n  return {\n    findById: (id) => notes.find((n) => n.id === id),\n    save: (note) => { /* the array already holds this object */ },\n  };\n}\n\nfunction createNoteService(repo) {\n  function rename(id, title) {\n    if (typeof title !== "string" || title.trim() === "") {\n      return { ok: false, reason: "invalid", message: "Title is required" };\n    }\n    const clean = title.trim();\n    if (clean.length > 100) {\n      return { ok: false, reason: "invalid", message: "Title is too long" };\n    }\n    const note = repo.findById(id);\n    if (!note) return { ok: false, reason: "not-found" };\n    note.title = clean;\n    repo.save(note);\n    return { ok: true, note: note };\n  }\n  return { rename: rename };\n}\n\nfunction statusFor(result) {\n  if (result.ok) return 200;\n  if (result.reason === "not-found") return 404;\n  return 400;\n}\n\n// Try it:\nconst service = createNoteService(createMemoryRepo([{ id: 42, title: "Old" }]));\nconsole.log(service.rename(42, "  Shopping  "));\n',
      tests: [
        beCheck('t1', 'A good rename trims the title, saves it and gives back ok', 'const notes = [{ id: 42, title: "Old" }]; gave("rename", createNoteService(createMemoryRepo(notes)).rename(42, "  Shopping  "), { ok: true, note: { id: 42, title: "Shopping" } }); same("The title in the storage", notes[0].title, "Shopping");'),
        beCheck('t2', 'An empty or blank title is "invalid", and nothing changes', 'const notes = [{ id: 42, title: "Old" }]; const s = createNoteService(createMemoryRepo(notes)); for (const t of ["", "   "]) { gave("rename with the title " + show(t), s.rename(42, t), { ok: false, reason: "invalid", message: "Title is required" }); } same("The title in the storage", notes[0].title, "Old");'),
        beCheck('t3', 'A missing title is "invalid" too', 'const r = createNoteService(createMemoryRepo([{ id: 42, title: "Old" }])).rename(42, undefined); gave("rename with no title", r, { ok: false, reason: "invalid", message: "Title is required" });'),
        beCheck('t4', 'A title of 101 characters is too long', 'const r = createNoteService(createMemoryRepo([{ id: 42, title: "Old" }])).rename(42, "x".repeat(101)); must(r !== undefined, "rename gave back undefined. Is there a return?"); same("ok", r.ok, false); same("The message", r.message, "Title is too long"); same("The reason", r.reason, "invalid");'),
        beCheck('t5', 'An unknown id is "not-found"', 'const r = createNoteService(createMemoryRepo([{ id: 42, title: "Old" }])).rename(7, "Shopping"); gave("rename(7, \\"Shopping\\")", r, { ok: false, reason: "not-found" });'),
        beCheck('t6', 'The service uses the repository it was handed, whatever it is', 'const saved = []; const fakeRepo = { findById: (id) => ({ id: id, title: "x" }), save: (n) => { saved.push(n.title); } }; const r = createNoteService(fakeRepo).rename(5, "Hello"); must(r !== undefined, "rename gave back undefined. Is there a return?"); same("ok", r.ok, true); must(saved.length > 0, "repo.save was not called."); same("The list of saved titles", saved, ["Hello"]);'),
        beCheck('t7', 'statusFor: ok → 200, not-found → 404, invalid → 400', 'gave("statusFor for ok: true", statusFor({ ok: true }), 200); gave("statusFor for not-found", statusFor({ ok: false, reason: "not-found" }), 404); gave("statusFor for invalid", statusFor({ ok: false, reason: "invalid" }), 400);'),
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'match',
      id: 'which-layer',
      title: 'Which Layer Does This Belong In?',
      brief: 'Drop each line or job onto the layer that should own it.',
      difficulty: 2,
      xp: 100,
      hints: [
        'Anything with req, res or a status code is the controller\'s job.',
        'Rules about what the app allows belong to the service.',
        'Anything that touches the stored data belongs to the repository.',
      ],
      targets: [
        { id: 'controller', label: 'Controller', detail: 'Speaks HTTP' },
        { id: 'service', label: 'Service', detail: 'Holds the rules' },
        { id: 'repository', label: 'Repository', detail: 'Talks to storage' },
      ],
      cards: [
        { id: 'c1', label: 'const id = Number(req.params.id);', targetId: 'controller', wrongFeedback: 'It reads from req, and only the controller sees req.' },
        { id: 'c2', label: 'res.status(404).json({ error: "Note not found" });', targetId: 'controller', wrongFeedback: 'Status codes and res are HTTP, so this is the controller\'s job.' },
        { id: 'c3', label: 'Answer 201 after a note is created', targetId: 'controller', wrongFeedback: 'Picking a status code is HTTP work.' },
        { id: 'c4', label: 'A title may not be longer than 100 characters', targetId: 'service', wrongFeedback: 'This is a rule about what the app allows: a business rule.' },
        { id: 'c5', label: 'A free account may keep at most 50 notes', targetId: 'service', wrongFeedback: 'This rule comes from what the app is for, so the service owns it.' },
        { id: 'c6', label: 'notes.find((n) => n.id === id)', targetId: 'repository', wrongFeedback: 'This reaches into the stored data, which only the repository does.' },
        { id: 'c7', label: 'Write the changed note to the database', targetId: 'repository', wrongFeedback: 'Only the repository talks to the database.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'layers-check',
      title: 'Review the Design',
      brief: 'Look at some server code and decide whether each job is in the right place.',
      difficulty: 2,
      xp: 120,
      passThreshold: 0.8,
      hints: ['Services take plain values and give back plain results.', 'Only the repository touches the data.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'What is wrong with this service?',
          code: 'function deleteNote(req, res) {\n  const note = repo.findById(Number(req.params.id));\n  if (!note) return res.status(404).json({ error: "Not found" });\n  repo.remove(note.id);\n  res.status(204).send();\n}',
          options: [
            { id: 'a', text: 'It uses req and res, so it is really a controller. A script or a test cannot call it without fake HTTP.' },
            { id: 'b', text: 'Nothing. Services may send answers.', feedback: 'Sending answers is HTTP work. The service should give back a result instead.' },
            { id: 'c', text: 'It should talk to the storage itself instead of the repository.', feedback: 'Using the repository is the one part it gets right.' },
          ],
          correct: ['a'],
          explanation: 'A service should take an id and give back something like `{ ok: false, reason: "not-found" }`. The controller then picks 404 or 204.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'The notes move from an array in memory into a database. If the layers are well split, which code has to change?',
          options: [
            { id: 'a', text: 'Only the repository' },
            { id: 'b', text: 'The service and the repository', feedback: 'The service only calls findById and save. If the new repository has the same functions, the service is untouched.' },
            { id: 'c', text: 'Every controller', feedback: 'Controllers never touch the storage, so they do not care where it is.' },
          ],
          correct: ['a'],
          explanation: 'Only the repository knows how the data is stored. Give the new one the same functions, hand it to the service, and nothing else changes.',
        },
        {
          id: 'q3', type: 'choice', style: 'concept',
          prompt: 'Why is the service written as `createNoteService(repo)`, instead of making its own repository inside?',
          options: [
            { id: 'a', text: 'So a test or a new kind of storage can hand it a different repository.' },
            { id: 'b', text: 'Because a function cannot make objects inside itself.', feedback: 'It could. Handing the repository in is a choice, to make swapping easy.' },
            { id: 'c', text: 'So the service can read req.body.', feedback: 'The repository has nothing to do with req. The service should never see req.' },
          ],
          correct: ['a'],
          explanation: 'This is dependency injection: the parts a service needs are passed in. Tests pass a tiny in-memory repository; the real app passes the database one.',
        },
        {
          id: 'q4', type: 'choice', style: 'predict-output',
          prompt: 'The service gives back this result. Which status code should the controller send?',
          code: 'const result = { ok: false, reason: "not-found" };',
          options: [
            { id: 'a', text: '404' },
            { id: 'b', text: '400', feedback: '400 means the request itself is wrong, such as an empty title. Here the note does not exist.' },
            { id: 'c', text: '200', feedback: 'ok is false, so the request did not succeed.' },
            { id: 'd', text: '500', feedback: 'Nothing broke on the server. The note simply does not exist.' },
          ],
          correct: ['a'],
          explanation: 'The service says "not-found" in its own words. Translating that into 404 is the controller\'s job.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'You are writing a weekend app with two routes and a few lines each. Do you need separate controller, service and repository files?',
          options: [
            { id: 'a', text: 'Not yet. Layers cost extra files. Split them out when the code starts to tangle.' },
            { id: 'b', text: 'Yes, always, for every app.', feedback: 'Layers help big apps, but in a tiny one they mostly add files to jump between.' },
            { id: 'c', text: 'No, layers are never worth it.', feedback: 'They are very useful once an app grows, or when rules are shared.' },
          ],
          correct: ['a'],
          explanation: 'The split is a tool, not a law. Start simple, and pull the rules and the storage out once the handlers grow.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept',
          prompt: 'Select ALL the things a service is allowed to know about.',
          options: [
            { id: 'a', text: 'The business rules, such as the longest allowed title' },
            { id: 'b', text: 'The repository it was handed' },
            { id: 'c', text: 'The `req` object', feedback: 'req is HTTP. The controller reads it and passes plain values on.' },
            { id: 'd', text: 'Which status code to send', feedback: 'Status codes are HTTP. The service gives back a result, and the controller picks the code.' },
          ],
          correct: ['a', 'b'],
          explanation: 'A service knows the rules and the repository it uses. Everything about HTTP stays in the controller.',
        },
      ],
    },
  ],
  masteryRequires: ['note-service', 'layers-check'],
};

/* ================================================================== */
/* be.rest-design                                                       */
/* ================================================================== */

const restDesign: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Design the paths and methods for a new kind of thing, following REST style.' },
    { id: 'o2', text: 'Choose the right status code for each outcome, including 201, 204, 409 and 422.' },
    { id: 'o3', text: 'Explain the difference between PUT and PATCH, and which methods are safe to repeat.' },
    { id: 'o4', text: 'Decide when a change would break existing clients and needs a new version.' },
  ],
  newTerms: [
    { term: 'API', plain: 'The set of requests a server agrees to answer, and how to ask them. Other programs use it to talk to your server.', concept: 'api' },
    { term: 'REST', plain: 'A popular style for web APIs. Each thing has its own address, and the HTTP method says what to do with it.', concept: 'rest' },
    { term: 'resource', plain: 'One thing your API lets clients work with, such as a note or a user. Each one has its own address.' },
    { term: 'collection', plain: 'The address for all the resources of one kind, such as /notes.' },
    { term: 'header', plain: 'A "name: value" line at the top of a request or response that describes the message, such as Content-Type: application/json.', concept: 'headers' },
    { term: 'breaking change', plain: 'A change to an API that makes clients written for the old version stop working, such as renaming a field.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A REST API is like a well-run library',
      intro: 'In a good library, every book has its own shelf address. You do all your business at one desk, and you say what you want to do.',
      pairs: [
        { icon: '📚', everyday: 'A shelf for one kind of book', idea: 'A [[collection]], such as /notes' },
        { icon: '🏷️', everyday: 'Each book\'s own shelf address', idea: 'Each [[resource]] has its own address, such as /notes/42' },
        { icon: '🙋', everyday: '"I would like to borrow this book" at the one desk', idea: 'The method says what to do: GET, POST, PUT, PATCH or DELETE' },
        { icon: '🗂️', everyday: 'Every catalogue card has the same layout', idea: 'Every answer, errors included, has the same JSON shape' },
        { icon: '📬', everyday: 'A short note says how it went: "on loan", "not found"', idea: 'The status code: 200, 201, 404 and the rest' },
      ],
      limits: 'A library can move a book to a new shelf and update its catalogue. An API cannot quietly change an address or a field. Programs that use it would break, so changes need a new version.',
    },
    {
      kind: 'text',
      heading: 'Nouns in the path, verbs in the method',
      body: 'An [[API]] is the set of requests your server answers. [[REST]] is a style for designing one, and most web APIs follow it.\n\nThe main idea: the **path names a thing**, and the **method says what to do** with it. A path is a noun, such as /notes. The HTTP method is the verb.\n\nSo there is no /createNote or /deleteNote. To create a note, POST to /notes. To delete note 42, send DELETE /notes/42. The action is already in the method.',
    },
    {
      kind: 'code',
      heading: 'A complete set of note requests',
      language: 'text',
      code: 'GET     /notes           list the notes\nPOST    /notes           create a new note\nGET     /notes/42        read note 42\nPUT     /notes/42        replace note 42 completely\nPATCH   /notes/42        change some fields of note 42\nDELETE  /notes/42        delete note 42\n\nGET     /users/7/notes   the notes that belong to user 7',
      caption: 'Two paths cover everything: the collection, /notes, and one resource, /notes/42. A nested path shows that something belongs to something else.',
    },
    {
      kind: 'code',
      heading: 'The same jobs, before and after',
      language: 'text',
      code: 'Verbs in the path            REST style\n---------------------------  ------------------------\nGET  /getAllNotes            GET    /notes\nPOST /createNote             POST   /notes\nPOST /updateNote?id=42       PATCH  /notes/42\nGET  /notes/42/delete        DELETE /notes/42',
      caption: 'On the left, somebody must look up every address. On the right, you can guess them: once you know /notes, you know what to do with /users too.',
    },
    {
      kind: 'text',
      heading: 'Naming rules that keep an API easy',
      body: '- Use **plural nouns**: /notes and /notes/42, never /note.\n- Use **lowercase**, and hyphens between words: /shopping-lists.\n- **No verbs**: not /getNotes, /notes/42/delete or /updateNote?id=42.\n- Nest only to show ownership, and only one level deep: /users/7/notes.\n- Settings for a list go in the query string: /notes?sort=new&limit=20.\n\nSome actions are not a plain change, such as archiving a note. Usually you can still describe the result: PATCH /notes/42 with `{ "archived": true }`.',
    },
    {
      kind: 'text',
      heading: 'PUT replaces, PATCH changes',
      body: 'Say note 42 is `{ "title": "Shopping", "body": "milk, eggs" }`.\n\n- **PUT /notes/42** with `{ "title": "Food" }` replaces the whole note. The body is gone, because the new note has none.\n- **PATCH /notes/42** with `{ "title": "Food" }` changes only the title. The body stays.\n\nRemember idempotency: GET, PUT and DELETE are idempotent. Sending them twice has the same effect as sending them once. POST is not: two POSTs to /notes make two notes. PATCH may or may not be, depending on the change.',
    },
    {
      kind: 'trace',
      heading: 'PUT and PATCH on the same note',
      intro: 'Two copies of one note, and the same data sent to both. This model shows what a server does with each method.',
      code: `const sent = { title: "Food" };

let first = { title: "Shopping", body: "milk, eggs" };
first = sent;
console.log("PUT:", first);

const second = { title: "Shopping", body: "milk, eggs" };
second.title = sent.title;
console.log("PATCH:", second);`,
      steps: [
        { line: 1, say: 'The client sends only a title.', vars: { sent: '{ title: "Food" }' } },
        { line: 3, say: 'The first copy of the note has a title and a body.', vars: { sent: '{ title: "Food" }', first: '{ title: "Shopping", body: "milk, eggs" }' } },
        { line: 4, say: 'PUT says "this is the whole note now". The old note makes way for what was sent.', vars: { sent: '{ title: "Food" }', first: '{ title: "Food" }' } },
        { line: 5, say: 'The body is gone.', vars: { sent: '{ title: "Food" }', first: '{ title: "Food" }' }, out: 'PUT: { title: "Food" }' },
        { line: 7, say: 'The second copy starts out the same.', vars: { sent: '{ title: "Food" }', second: '{ title: "Shopping", body: "milk, eggs" }' } },
        { line: 8, say: 'PATCH says "change just this". Only the title is touched.', vars: { sent: '{ title: "Food" }', second: '{ title: "Food", body: "milk, eggs" }' } },
        { line: 9, say: 'The body is still there.', vars: { sent: '{ title: "Food" }', second: '{ title: "Food", body: "milk, eggs" }' }, out: 'PATCH: { title: "Food", body: "milk, eggs" }' },
      ],
    },
    {
      kind: 'steps',
      heading: 'The status codes a REST API uses most',
      steps: [
        { title: '200 OK', detail: 'It worked, and here is the result. For reads, and for changes that send back the changed resource.' },
        { title: '201 Created', detail: 'A new resource was made, usually by POST. Add a Location [[header]] with its address, such as Location: /notes/43.' },
        { title: '204 No Content', detail: 'It worked, and there is nothing to send back. Common after DELETE.' },
        { title: '400 Bad Request', detail: 'The request itself is broken, such as JSON with a missing bracket.' },
        { title: '401 and 403', detail: '401: we do not know who you are, so please sign in. 403: we know who you are, but you may not do this.' },
        { title: '404 Not Found', detail: 'There is no resource at this address, such as /notes/999.' },
        { title: '409 Conflict', detail: 'The request clashes with the current state, such as a name that is already taken.' },
        { title: '422 Unprocessable Content', detail: 'The JSON is fine, but the data breaks a rule, such as an empty title. Some APIs use 400 for this. Pick one and use it everywhere.' },
        { title: '500 Internal Server Error', detail: 'Something broke on the server. It is never the client\'s fault.' },
      ],
    },
    {
      kind: 'sequence',
      heading: 'The life of one note',
      intro: 'Follow one note from being created to being deleted, and watch the status codes.',
      lanes: [
        { id: 'app', label: 'Notes app', icon: '💻', sub: 'the client' },
        { id: 'api', label: 'Notes API', icon: '🗄️', sub: 'your server' },
      ],
      steps: [
        { from: 'app', to: 'api', label: 'POST /notes {"title":"Shopping"}', note: 'Create a note. The app posts to the collection, because the note has no id yet.' },
        { from: 'api', to: 'app', label: '201 Created, Location: /notes/43', note: 'The server picks the id 43. The Location header says where the new note lives. The body holds the note itself.', tone: 'good' },
        { from: 'app', to: 'api', label: 'PATCH /notes/43 {"title":"Food"}', note: 'Change just the title. The rest of the note stays as it is.' },
        { from: 'api', to: 'app', label: '200 {"id":43,"title":"Food"}', note: 'The answer is the changed note.', tone: 'good' },
        { from: 'app', to: 'api', label: 'DELETE /notes/43', note: 'Delete the note.' },
        { from: 'api', to: 'app', label: '204 No Content', note: 'Done, and nothing to send back.', tone: 'good' },
        { from: 'app', to: 'api', label: 'DELETE /notes/43 (again)', note: 'The app sends the same DELETE a second time, perhaps after a dropped connection.' },
        { from: 'api', to: 'app', label: '404 Not Found', note: 'The answer is different, but the effect is the same: the note is gone. That is what idempotent means.', tone: 'bad' },
      ],
    },
    {
      kind: 'text',
      heading: 'Every answer has the same shape',
      body: 'Clients are much easier to write when every answer looks alike. Decide on one shape for errors, and use it for every error the API sends. A common choice is an object with a code for programs and a message for people.\n\nThere is also a standard shape, called problem details (RFC 9457). It uses the Content-Type application/problem+json and fields such as title, status and detail. You do not have to use it, but it is good to recognise.',
    },
    {
      kind: 'code',
      heading: 'An error answer with a clear shape',
      language: 'http',
      code: 'HTTP/1.1 422 Unprocessable Content\nContent-Type: application/json\n\n{\n  "error": {\n    "code": "title_too_long",\n    "message": "A title can have at most 100 characters."\n  }\n}',
      caption: 'The status code tells programs what kind of problem it is. The code field says exactly which rule. The message is for people.',
    },
    {
      kind: 'code',
      heading: 'One function for every error',
      language: 'js',
      code: `function problem(status, code, message) {
  return { status: status, body: { error: { code: code, message: message } } };
}

console.log(problem(404, "not_found", "There is no note 999."));`,
      caption: 'An easy way to keep the shape the same: let one small function build every error. The exercise below has one just like it.',
    },
    {
      kind: 'text',
      heading: 'Versions: never break your clients',
      body: 'Once other programs use your API, its paths and fields are a contract you must keep. Some changes are usually safe, such as adding a new field or a new path. Old clients simply ignore what they do not know.\n\nOther changes are a [[breaking change]]: renaming or removing a field, changing what a value means, or changing a status code. For those, start a new version and keep the old one working for a while.\n\nThe most common way is a version at the start of the path: /v1/notes and /v2/notes. Some APIs put the version in a header instead.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Never answer 200 with an error inside',
      body: 'An answer like `200 { "error": "Note not found" }` tells programs that everything worked. Tools and the client\'s own code believe the status code first. Send the honest code, such as 404, and put the details in the body.',
    },
    {
      kind: 'summary',
      points: [
        'In REST, the path names a resource with a plural noun, and the method says what to do with it.',
        'Two paths cover most needs: the collection, /notes, and one resource, /notes/42.',
        'PUT replaces a whole resource; PATCH changes some fields. GET, PUT and DELETE are idempotent; POST is not.',
        'Use honest status codes: 201 with a Location header for a new resource, 204 for nothing to send, 404, 409 and 422 for problems.',
        'Keep one JSON shape for every error, and start a new version, such as /v2, for any breaking change.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Putting verbs in paths, such as POST /createNote or GET /notes/42/delete.', why: 'The method already says the action. Verb paths multiply quickly, and GET requests that delete things are dangerous: browsers and tools may send GET by themselves.', fix: 'Use nouns for paths and let the method be the verb: POST /notes, DELETE /notes/42.' },
    { mistake: 'Answering every request with 200, even errors.', why: 'Programs check the status code first. A 200 tells them it worked, so the error is missed.', fix: 'Send the real code, such as 404 or 422, with a clear error body.' },
    { mistake: 'Renaming a field in place, such as title to name.', why: 'Every client that reads title now gets nothing. Their app breaks without warning.', fix: 'Add the new field next to the old one, or make the change in a new version such as /v2.' },
  ],
  realWorld: [
    'Payment and map services publish REST APIs. Their documents list paths like /v1/customers/{id}.',
    'Many public APIs still answer /v1 requests years after /v2 came out, so old apps keep working.',
    'Mobile apps and web pages often share one REST API, so a breaking change can break both at once.',
  ],
  activities: [
    {
      kind: 'match',
      id: 'rest-requests',
      title: 'Pick the Request',
      brief: 'Drop each task onto the method and path a REST API would use for it.',
      difficulty: 2,
      xp: 100,
      hints: [
        'Creating and listing use the collection, /notes. Everything about one note uses /notes/:id.',
        'PUT replaces the whole note. PATCH changes only some fields.',
      ],
      targets: [
        { id: 'list', label: 'GET /notes' },
        { id: 'create', label: 'POST /notes' },
        { id: 'read', label: 'GET /notes/:id' },
        { id: 'put', label: 'PUT /notes/:id' },
        { id: 'patch', label: 'PATCH /notes/:id' },
        { id: 'delete', label: 'DELETE /notes/:id' },
      ],
      cards: [
        { id: 'c1', label: 'Show every note, newest first', targetId: 'list', wrongFeedback: 'Reading many notes means reading the collection.' },
        { id: 'c2', label: 'Save a brand-new note', targetId: 'create', wrongFeedback: 'The note has no id yet, so it is sent to the collection.' },
        { id: 'c3', label: 'Open note 42 to read it', targetId: 'read', wrongFeedback: 'Reading one note uses its own address.' },
        { id: 'c4', label: 'Send a whole new version of note 42, all fields included', targetId: 'put', wrongFeedback: 'Replacing the whole note is what PUT means.' },
        { id: 'c5', label: 'Mark note 42 as done, and change nothing else', targetId: 'patch', wrongFeedback: 'Changing only one field is a partial change.' },
        { id: 'c6', label: 'Get rid of note 42 for good', targetId: 'delete', wrongFeedback: 'Removing a resource has its own method.' },
      ],
    },
    {
      kind: 'match',
      id: 'rest-status',
      title: 'Which Status Code?',
      brief: 'Drop each outcome onto the status code the API should send.',
      difficulty: 3,
      xp: 120,
      hints: [
        '201 is for something new. 204 is for success with nothing to send.',
        '401 means "who are you?". 403 means "I know you, but no".',
        '400 is for a broken request. 422 is for well-formed data that breaks a rule.',
      ],
      targets: [
        { id: 's200', label: '200 OK' },
        { id: 's201', label: '201 Created' },
        { id: 's204', label: '204 No Content' },
        { id: 's400', label: '400 Bad Request' },
        { id: 's401', label: '401 Unauthorized' },
        { id: 's403', label: '403 Forbidden' },
        { id: 's404', label: '404 Not Found' },
        { id: 's409', label: '409 Conflict' },
        { id: 's422', label: '422 Unprocessable Content' },
      ],
      cards: [
        { id: 'c1', label: 'GET /notes/42 found the note', targetId: 's200', wrongFeedback: 'A normal successful read, with the note in the body.' },
        { id: 'c2', label: 'POST /notes made note 43', targetId: 's201', wrongFeedback: 'Something new was made. Send its address in Location too.' },
        { id: 'c3', label: 'DELETE /notes/42 worked', targetId: 's204', wrongFeedback: 'It worked and there is nothing to send back.' },
        { id: 'c4', label: 'The body is not JSON at all: a bracket is missing', targetId: 's400', wrongFeedback: 'The request itself is broken, so it cannot even be read.' },
        { id: 'c5', label: 'The request has no sign-in token', targetId: 's401', wrongFeedback: 'The server does not know who is calling.' },
        { id: 'c6', label: 'Signed in as Lin, but trying to delete Ada\'s note', targetId: 's403', wrongFeedback: 'The server knows who is calling, and the answer is no.' },
        { id: 'c7', label: 'GET /notes/999, and there is no note 999', targetId: 's404', wrongFeedback: 'Nothing lives at that address.' },
        { id: 'c8', label: 'POST /lists with a name that another list already has', targetId: 's409', wrongFeedback: 'The request clashes with what already exists.' },
        { id: 'c9', label: 'The JSON is fine, but the title is 500 characters long', targetId: 's422', wrongFeedback: 'It can be read perfectly well. The data just breaks a rule.' },
      ],
    },
    {
      kind: 'code',
      id: 'notes-api',
      title: 'Build a Small Notes API',
      brief: 'Write the part of a notes API that decides what to do and what to answer. This is a model: a request is a plain object, and so is the answer.',
      difficulty: 2,
      xp: 100,
      hints: [
        'Job 1: `const note = notes.find((n) => n.id === request.id);`. If there is none, `return noSuchNote();`. Otherwise `return { status: 200, body: note };`.',
        'Job 2 starts with the check: `if (!request.body.title) { return problem(422, "title_required", "A note needs a title."); }`.',
        'Job 2 goes on: `const note = { id: nextId, title: request.body.title };`, then `nextId = nextId + 1;` and `notes.push(note);`.',
        'The answer of job 2: `return { status: 201, location: "/notes/" + note.id, body: note };`.',
        'Job 3: look for the note as in job 1. Then `notes = notes.filter((n) => n.id !== request.id);` and `return { status: 204 };`.',
      ],
      starterCode: `let notes = [{ id: 1, title: "Milk" }, { id: 2, title: "Eggs" }];
let nextId = 3;

// Every error has the same shape (do not change these two).
function problem(status, code, message) {
  return { status: status, body: { error: { code: code, message: message } } };
}
function noSuchNote() {
  return problem(404, "not_found", "There is no such note.");
}

// GET /notes: this one is finished.
function listNotes() {
  return { status: 200, body: notes };
}

// 1. GET /notes/:id. request.id is a number.
//    - no note with this id: give back noSuchNote()
//    - otherwise: status 200, with the note as the body
function readNote(request) {

}

// 2. POST /notes. request.body is { title: "..." }.
//    - no title, or an empty one: give back
//      problem(422, "title_required", "A note needs a title.")
//    - otherwise: make the note { id: nextId, title: ... }, add 1 to nextId,
//      and put the note in the list. Give back status 201, with the note as
//      the body and its address as location, such as "/notes/3"
function createNote(request) {

}

// 3. DELETE /notes/:id.
//    - no note with this id: give back noSuchNote()
//    - otherwise: take it out of the list, and give back { status: 204 }
function deleteNote(request) {

}

console.log(listNotes());
console.log(readNote({ id: 2 }));
console.log(createNote({ body: { title: "Bread" } }));
console.log(deleteNote({ id: 1 }));
`,
      tests: [
        beCheck('t1', 'GET /notes/2 answers 200 with the note', 'notes = [{ id: 2, title: "Eggs" }]; gave("readNote", readNote({ id: 2 }), { status: 200, body: { id: 2, title: "Eggs" } });'),
        beCheck('t2', 'GET /notes/999 answers 404, in the shape of every error', 'gave("readNote", readNote({ id: 999 }), noSuchNote());'),
        beCheck('t3', 'POST /notes answers 201, with the new note and its address', 'notes = []; nextId = 7; gave("createNote", createNote({ body: { title: "Tea" } }), { status: 201, location: "/notes/7", body: { id: 7, title: "Tea" } }); same("The list of notes", notes, [{ id: 7, title: "Tea" }]);'),
        beCheck('t4', 'Two new notes get two different ids', 'notes = []; nextId = 7; createNote({ body: { title: "Tea" } }); createNote({ body: { title: "Jam" } }); same("The list of ids", notes.map((n) => n.id), [7, 8]);'),
        beCheck('t5', 'POST /notes with an empty title answers 422 and adds nothing', 'notes = []; gave("createNote", createNote({ body: { title: "" } }), problem(422, "title_required", "A note needs a title.")); same("The list of notes", notes, []);'),
        beCheck('t6', 'DELETE /notes/1 answers 204 and removes only that note', 'notes = [{ id: 1, title: "Milk" }, { id: 2, title: "Eggs" }]; gave("deleteNote", deleteNote({ id: 1 }), { status: 204 }); same("The list of notes", notes, [{ id: 2, title: "Eggs" }]);'),
        beCheck('t7', 'The same DELETE again answers 404, and the list stays as it is', 'notes = [{ id: 2, title: "Eggs" }]; gave("deleteNote", deleteNote({ id: 1 }), noSuchNote()); same("The list of notes", notes, [{ id: 2, title: "Eggs" }]);'),
      ],
      solution: `let notes = [{ id: 1, title: "Milk" }, { id: 2, title: "Eggs" }];
let nextId = 3;

function problem(status, code, message) {
  return { status: status, body: { error: { code: code, message: message } } };
}
function noSuchNote() {
  return problem(404, "not_found", "There is no such note.");
}

function listNotes() {
  return { status: 200, body: notes };
}

function readNote(request) {
  const note = notes.find((n) => n.id === request.id);
  if (!note) {
    return noSuchNote();
  }
  return { status: 200, body: note };
}

function createNote(request) {
  if (!request.body.title) {
    return problem(422, "title_required", "A note needs a title.");
  }
  const note = { id: nextId, title: request.body.title };
  nextId = nextId + 1;
  notes.push(note);
  return { status: 201, location: "/notes/" + note.id, body: note };
}

function deleteNote(request) {
  const note = notes.find((n) => n.id === request.id);
  if (!note) {
    return noSuchNote();
  }
  notes = notes.filter((n) => n.id !== request.id);
  return { status: 204 };
}

console.log(listNotes());
console.log(readNote({ id: 2 }));
console.log(createNote({ body: { title: "Bread" } }));
console.log(deleteNote({ id: 1 }));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'rest-check',
      title: 'Design Review',
      brief: 'Review some API designs and decide what a good REST API would do.',
      difficulty: 2,
      xp: 120,
      passThreshold: 0.8,
      hints: ['Paths are nouns. The method is the verb.', 'Ask: would an old client still work after this change?'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'concept',
          prompt: 'Which request follows REST style for deleting note 42?',
          options: [
            { id: 'a', text: 'DELETE /notes/42' },
            { id: 'b', text: 'POST /deleteNote?id=42', feedback: 'The action belongs in the method, not in the path.' },
            { id: 'c', text: 'GET /notes/42/delete', feedback: 'A GET must never change anything. Tools may send GET requests by themselves.' },
            { id: 'd', text: 'DELETE /note/42', feedback: 'Close, but REST paths use plural nouns: /notes.' },
          ],
          correct: ['a'],
          explanation: 'The path names the note, /notes/42, and the method DELETE says what to do with it.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'POST /notes has just created note 43. What should the answer include?',
          options: [
            { id: 'a', text: 'Status 201, a Location header of /notes/43, and the new note in the body' },
            { id: 'b', text: 'Status 200 and the text "Created!"', feedback: '201 says exactly what happened, and Location tells the client where the note lives.' },
            { id: 'c', text: 'Status 204 and nothing else', feedback: 'Something new was made, so 201 fits. The client also needs to learn the new id.' },
          ],
          correct: ['a'],
          explanation: '201 Created says a new resource exists. Location gives its address, and the body usually holds the note with its new id.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading',
          prompt: 'Note 42 is `{ "title": "Shopping", "body": "milk" }`. A client sends this request. What is note 42 afterwards?',
          code: 'PUT /notes/42\nContent-Type: application/json\n\n{ "title": "Food" }',
          codeLanguage: 'http',
          options: [
            { id: 'a', text: '`{ "title": "Food" }`, with no body' },
            { id: 'b', text: '`{ "title": "Food", "body": "milk" }`', feedback: 'That is what PATCH would do. PUT replaces the whole note with what was sent.' },
            { id: 'c', text: 'Unchanged, because the body field is missing', feedback: 'The server accepts it. PUT simply means "this is the whole note now".' },
          ],
          correct: ['a'],
          explanation: 'PUT replaces the whole resource with what was sent. To change only the title, use PATCH.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'The connection dropped before the app saw the answer. Select ALL the requests the app can safely send again.',
          options: [
            { id: 'a', text: 'GET /notes/42' },
            { id: 'b', text: 'PUT /notes/42 with the whole note' },
            { id: 'c', text: 'DELETE /notes/42' },
            { id: 'd', text: 'POST /notes with a new note', feedback: 'POST is not idempotent. If the first one did arrive, sending it again makes a second note.' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: 'GET, PUT and DELETE are idempotent: doing them twice has the same effect as once. A repeated POST can create a duplicate.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'Your API sends notes with a "title" field. You want to call it "name" instead. Many apps already use your API. What should you do?',
          options: [
            { id: 'a', text: 'Keep /v1 sending "title", and use "name" only in a new /v2.' },
            { id: 'b', text: 'Rename it in /v1. Apps will notice and update.', feedback: 'They will notice by breaking. Old apps keep reading title and get nothing.' },
            { id: 'c', text: 'Rename it, but keep the status code the same.', feedback: 'The status code is fine, but the body changed. That still breaks every client that reads title.' },
          ],
          correct: ['a'],
          explanation: 'Renaming a field is a breaking change. Put it in a new version and keep the old one working until clients have moved.',
        },
        {
          id: 'q6', type: 'choice', style: 'code-reading',
          prompt: 'What is wrong with this answer to GET /notes/999?',
          code: 'HTTP/1.1 200 OK\nContent-Type: application/json\n\n{ "error": "Note not found" }',
          codeLanguage: 'http',
          options: [
            { id: 'a', text: 'The status code says it worked. It should be 404 Not Found.' },
            { id: 'b', text: 'Nothing: the error is in the body, so clients will see it.', feedback: 'Programs check the status code first. 200 tells them everything is fine.' },
            { id: 'c', text: 'It should be 500, because something went wrong.', feedback: '500 means the server broke. Here the server is fine; the note just does not exist.' },
          ],
          correct: ['a'],
          explanation: 'Send the honest status code, 404, and keep the error details in the body.',
        },
      ],
    },
  ],
  masteryRequires: ['rest-status', 'rest-check'],
};

/** Lessons keyed by topic id. */
export const beCoreLessons: Record<TopicId, Lesson> = {
  'be.node-architecture': nodeArchitecture,
  'be.express': express,
  'be.routing': routing,
  'be.middleware': middleware,
  'be.controllers-services': controllersServices,
  'be.rest-design': restDesign,
};
