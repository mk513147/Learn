import type { CodeTest, Lesson, TopicId } from '../types';
import { givesBack } from './fund-kit';

/**
 * How the Web Works: HTTP, methods, status codes, headers.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). The
 * learner knows Programming Fundamentals up to arrays. The explanations talk
 * about messages, servers and clients. Each lesson then has a small model of
 * its idea in JavaScript, and shows every tool that the exercise needs.
 * `npm test` checks that each lesson uses only ideas it has taught or defined.
 */

/* ================================================================== */
/* web.http                                                             */
/* ================================================================== */

const http: Lesson = {
  estimatedMinutes: 45,
  objectives: [
    { id: 'o1', text: 'Name the parts of an HTTP request and an HTTP response.' },
    { id: 'o2', text: 'Read a raw HTTP message and say what it asks for or what it answers.' },
    { id: 'o3', text: 'Read and write simple data in JSON.' },
    { id: 'o4', text: 'Explain why every request must carry everything the server needs.' },
  ],
  newTerms: [
    { term: 'HTTP', plain: 'The agreed text format that browsers and servers use for their messages. The name stands for HyperText Transfer Protocol.', concept: 'http' },
    { term: 'method', plain: 'The first word of a request, such as GET. It says what the client wants to do.' },
    { term: 'GET', plain: 'The method that asks to read something. Reading changes nothing on the server.', concept: 'http-methods' },
    { term: 'POST', plain: 'The method that sends new data for the server to store, such as a new note.', concept: 'http-methods' },
    { term: 'path', plain: 'The part of a web address after the site name, such as /notes/42. It says which thing you mean.' },
    { term: 'request line', plain: 'The first line of a request: the method, the path and the HTTP version.' },
    { term: 'status line', plain: 'The first line of a response: the HTTP version and a status code, such as 200 OK.' },
    { term: 'header', plain: 'A `Name: value` line after the first line of a message. Each one adds a detail, such as how long the body is.', concept: 'headers' },
    { term: 'body', plain: 'The main content of a message, after the blank line. It can be empty.' },
    { term: 'byte', plain: 'The unit that sizes of data are counted in. One plain English letter takes one byte.' },
    { term: 'JSON', plain: 'A text format for data. Text goes in double quotes, and named values sit inside curly brackets, like {"title": "Milk"}.', concept: 'json' },
    { term: 'stateless', plain: 'Each request stands alone. The server does not remember earlier requests by itself.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'HTTP is like a standard order form',
      intro: 'Imagine every shop in the world used the same paper order form. Anyone could fill it in, and any shop could read it. [[HTTP]] is that form for the web.',
      pairs: [
        { icon: '📝', everyday: 'The top line: what you want done', idea: 'The [[request line]]: `GET /notes/42 HTTP/1.1`' },
        { icon: '🏷️', everyday: 'Small labelled boxes: Name, Phone, Size', idea: 'The [[header|headers]]: one `Name: value` per line' },
        { icon: '⬜', everyday: 'An empty strip that ends the boxes', idea: 'A blank line: the headers are over' },
        { icon: '📦', everyday: 'The parcel inside the envelope', idea: 'The [[body]]: the data itself, often written as [[JSON]]' },
        { icon: '📨', everyday: 'The reply form the shop sends back', idea: 'The response: a [[status line]], headers, a blank line and a body' },
      ],
      limits: 'A paper form is filled in by hand and posted once. HTTP messages are written by programs and sent over a [[TCP]] connection in a fraction of a second.',
    },
    {
      kind: 'text',
      heading: 'Plain text, in a fixed order',
      body: 'An HTTP message is just text, sent over a [[TCP]] connection. Both sides follow the same order, so each one knows where every part starts.\n\nA **request** has four parts:\n\n1. The request line: the [[method]], the [[path]] and the HTTP version.\n2. Header lines, one detail per line.\n3. A blank line.\n4. The body, which is often empty.',
    },
    {
      kind: 'steps',
      heading: 'The first line of a request, piece by piece: GET /notes/42 HTTP/1.1',
      steps: [
        { title: 'GET', detail: 'The [[method]]: what the client wants to do. [[GET]] means "let me read this".' },
        { title: '/notes/42', detail: 'The [[path]]: which thing. Here it is note number 42. The name of the site is not in this line. It comes in a header called Host.' },
        { title: 'HTTP/1.1', detail: 'The version: which edition of the rules this message follows.' },
      ],
    },
    {
      kind: 'code',
      heading: 'A request to read note 42',
      language: 'http',
      code: 'GET /notes/42 HTTP/1.1\nHost: notes.example.com\nAccept: application/json\n',
      caption: 'Line 1 is the request line. Lines 2 and 3 are headers: the name of the site, and the format the browser would like. The blank line at the end says "no more headers". A GET request normally has no body.',
    },
    {
      kind: 'code',
      heading: 'The response',
      language: 'http',
      code: 'HTTP/1.1 200 OK\nContent-Type: application/json\nContent-Length: 42\n\n{"id": 42, "title": "Milk", "done": false}',
      caption: 'The status line comes first. The headers say the body is JSON and is 42 [[byte|bytes]] long. For plain English letters, one character is one byte. Letters such as é take more.',
    },
    {
      kind: 'sequence',
      heading: 'One request, one response',
      intro: 'Step through a single conversation. Watch what each side reads, and in which order.',
      lanes: [
        { id: 'browser', label: 'Browser', icon: '🖥️', sub: 'the client' },
        { id: 'server', label: 'Server', icon: '🗄️', sub: 'notes.example.com' },
      ],
      steps: [
        { from: 'browser', label: 'Write the request', note: 'The browser writes the request line, the headers and a blank line. Reading a note needs no body.' },
        { from: 'browser', to: 'server', label: 'GET /notes/42', note: 'The text travels over a TCP connection that is already open to the server.' },
        { from: 'server', label: 'Read the request line', note: 'The server reads the first line. Now it knows the method, the path and the HTTP version.' },
        { from: 'server', label: 'Read the headers', note: 'It reads header lines until it meets the blank line. Then it knows whether a body follows.' },
        { from: 'server', to: 'browser', label: '200 OK + note as JSON', note: 'The server sends a status line, its own headers, a blank line, and note 42 written as JSON.', tone: 'good' },
        { from: 'browser', label: 'Show the note', note: 'The browser reads the status line first. 200 means it worked, so it shows the note.' },
        { from: 'browser', to: 'server', label: 'GET /notes/43', note: 'The next request starts from nothing. It must carry every detail again, because the server does not remember the last one.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Sending data: a request with a body',
      body: 'To send data, a request carries a body. A [[POST]] request to /notes asks the server to store a new note.\n\nThe `Content-Type` header says the body is JSON. `Content-Length` says how long the body is, so the server knows where the message ends.',
    },
    {
      kind: 'code',
      heading: 'A request that creates a note',
      language: 'http',
      code: 'POST /notes HTTP/1.1\nHost: notes.example.com\nContent-Type: application/json\nContent-Length: 17\n\n{"title": "Eggs"}',
      caption: 'This time the blank line is followed by a body: 17 bytes of JSON.',
    },
    {
      kind: 'text',
      heading: 'JSON: data written as text',
      body: '[[JSON]] is the usual format for data in a body. It is plain text that both sides can read.\n\n- Text goes in double quotes: "Milk".\n- Numbers, and the words true and false, are written as they are.\n- Curly brackets hold named values: {"title": "Milk", "done": false}.\n- Square brackets hold a list: [1, 2, 3].\n\nIt looks like an object in JavaScript, with two stricter rules. Every name needs double quotes too, and single quotes are not allowed.',
    },
    {
      kind: 'code',
      heading: 'From object to text, and back',
      language: 'js',
      code: `const note = { title: "Milk", done: false };

const text = JSON.stringify(note);   // object to text, ready to send
console.log(text);                   // {"title":"Milk","done":false}

const copy = JSON.parse(text);       // text to object, ready to use
console.log(copy.title);             // Milk`,
      caption: 'A message can only carry text. So the sender turns the object into JSON, and the receiver turns the JSON back into an object.',
    },
    {
      kind: 'code',
      heading: 'For the exercise: cut a line at its spaces',
      language: 'js',
      code: `const line = "GET /notes/42 HTTP/1.1";
const parts = line.split(" ");   // cut the text at every space

console.log(parts);              // [ "GET", "/notes/42", "HTTP/1.1" ]
console.log(parts[1]);           // /notes/42
console.log(Number("404"));      // 404, now a number and not a text`,
      caption: 'The fixed order pays off here. The method is always the first part, and the path is always the second.',
    },
    {
      kind: 'callout',
      tone: 'insight',
      title: 'Every request stands alone',
      body: 'HTTP is [[stateless]]: the server does not remember your last request by itself. So every request carries everything the server needs, such as which note and who is asking.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'You may see other versions',
      body: 'This lesson shows version 1.1, because people can read it. Newer versions pack the same parts more tightly, so that they travel faster. The method, path, headers, status code and body are still there.',
    },
    {
      kind: 'summary',
      points: [
        'HTTP messages are plain text, sent over a TCP connection.',
        'A request is a request line, headers, a blank line and an optional body.',
        'A response is a status line, headers, a blank line and a body.',
        'JSON is the usual text format for data in a body.',
        'Each request stands alone, so it must carry everything the server needs.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Forgetting the blank line after the headers.', why: 'Without it, the server cannot tell where the headers end and the body begins.', fix: 'Always end the headers with one empty line, even when there is no body.' },
    { mistake: 'Sending JSON without saying so.', why: 'The server does not guess formats. Without `Content-Type: application/json` it may read the body as plain text, or refuse it.', fix: 'Send `Content-Type: application/json` whenever the body is JSON.' },
    { mistake: 'Expecting the server to remember the last request.', why: 'HTTP is stateless. Each request arrives on its own.', fix: 'Put everything the server needs into each request.' },
  ],
  realWorld: [
    'Opening one web page sends dozens of HTTP requests: one for the page, then more for each picture, font and script.',
    'Phone apps use HTTP too. They usually send and receive JSON instead of web pages.',
    'When a request fails, engineers read the raw request and response first. The answer is often in the status line or a header.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'read-http-lines',
      title: 'Read a Message Like a Server',
      brief: 'Write three small functions that take HTTP messages apart. Real servers and browsers start with exactly this work.',
      difficulty: 2,
      xp: 80,
      hints: [
        'Job 1: `const parts = line.split(" ");`. Then `return { method: parts[0], path: parts[1], version: parts[2] };`.',
        'Job 2: split the line in the same way. The code is the second part. `Number(...)` turns it into a number.',
        'Job 3: `const data = JSON.parse(body);`. Then give back `data.title`.',
      ],
      starterCode: `// 1. Take a request line apart. For "GET /notes/42 HTTP/1.1", give back
//    { method: "GET", path: "/notes/42", version: "HTTP/1.1" }
function readRequestLine(line) {

}

// 2. Give back the status code of a status line, as a number.
//    For "HTTP/1.1 404 Not Found", that is 404.
function readStatusCode(line) {

}

// 3. The body is JSON text, such as {"title": "Milk"}. Give back its title.
function readTitle(body) {

}

console.log(readRequestLine("GET /notes/42 HTTP/1.1"));
console.log(readStatusCode("HTTP/1.1 404 Not Found"));
console.log(readTitle('{"title": "Milk"}'));
`,
      tests: [
        givesBack('t1', 'readRequestLine("GET /notes/42 HTTP/1.1")', { method: 'GET', path: '/notes/42', version: 'HTTP/1.1' }, 'The request line of a GET request, in three parts'),
        givesBack('t2', 'readRequestLine("POST /notes HTTP/1.1")', { method: 'POST', path: '/notes', version: 'HTTP/1.1' }, 'The request line of a POST request, in three parts'),
        givesBack('t3', 'readStatusCode("HTTP/1.1 200 OK")', 200),
        { id: 't4', description: 'The status code is the number 404, not the text "404"', assert: '(() => { const got = readStatusCode("HTTP/1.1 404 Not Found"); if (got === undefined) throw new Error("It gave back undefined. Is there a return?"); if (got === "404") throw new Error("It gave back the text \\"404\\". Turn it into a number."); if (got !== 404) throw new Error("It gave back " + got + "."); return true; })()' },
        givesBack('t5', 'readTitle(\'{"title": "Milk"}\')', 'Milk', 'The title in {"title": "Milk"} is Milk'),
        givesBack('t6', 'readTitle(\'{"id": 7, "title": "Eggs", "done": true}\')', 'Eggs', 'The title is found in a longer body too'),
      ],
      solution: `function readRequestLine(line) {
  const parts = line.split(" ");
  return { method: parts[0], path: parts[1], version: parts[2] };
}

function readStatusCode(line) {
  const parts = line.split(" ");
  return Number(parts[1]);
}

function readTitle(body) {
  const data = JSON.parse(body);
  return data.title;
}

console.log(readRequestLine("GET /notes/42 HTTP/1.1"));
console.log(readStatusCode("HTTP/1.1 404 Not Found"));
console.log(readTitle('{"title": "Milk"}'));`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'match',
      id: 'http-parts-match',
      title: 'Name the Parts',
      brief: 'Drop each line of an HTTP message onto the part of the message it belongs to.',
      difficulty: 1,
      xp: 90,
      hints: [
        'A request begins with a method such as GET. A response begins with the HTTP version.',
        'A header always has a name, a colon and a value.',
      ],
      targets: [
        { id: 'request-line', label: 'Request line', detail: 'The first line of a request' },
        { id: 'status-line', label: 'Status line', detail: 'The first line of a response' },
        { id: 'header', label: 'Header', detail: 'One Name: value detail' },
        { id: 'blank', label: 'Blank line', detail: 'Ends the headers' },
        { id: 'body', label: 'Body', detail: 'The data itself' },
      ],
      cards: [
        { id: 'c1', label: 'GET /notes/42 HTTP/1.1', targetId: 'request-line', wrongFeedback: 'It starts with a method and a path. That makes it the first line of a request.' },
        { id: 'c2', label: 'HTTP/1.1 404 Not Found', targetId: 'status-line', wrongFeedback: 'It starts with the version and holds a status code. That is how a response begins.' },
        { id: 'c3', label: 'Content-Type: application/json', targetId: 'header', wrongFeedback: 'A name, a colon and a value on one line: that is a header.' },
        { id: 'c4', label: '(an empty line)', targetId: 'blank', wrongFeedback: 'An empty line is what tells the reader that the headers are over.' },
        { id: 'c5', label: '{"title": "Eggs"}', targetId: 'body', wrongFeedback: 'This is the data itself, written as JSON. It comes after the blank line.' },
        { id: 'c6', label: 'POST /notes HTTP/1.1', targetId: 'request-line', wrongFeedback: 'A method, a path and a version: the first line of a request.' },
        { id: 'c7', label: 'Host: notes.example.com', targetId: 'header', wrongFeedback: 'It is a Name: value line, so it is a header. Host names the site being asked.' },
        { id: 'c8', label: 'HTTP/1.1 201 Created', targetId: 'status-line', wrongFeedback: 'The version first, then a status code: the first line of a response.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'http-check',
      title: 'Read the Messages',
      brief: 'Read real HTTP messages and say what they mean.',
      difficulty: 2,
      xp: 100,
      passThreshold: 0.8,
      hints: [
        'A request begins with a method. A response begins with the HTTP version.',
        'The first blank line separates the headers from the body.',
      ],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading', codeLanguage: 'http',
          prompt: 'How does the server know where the body of this request begins?',
          code: 'POST /notes HTTP/1.1\nHost: notes.example.com\nContent-Type: application/json\nContent-Length: 17\n\n{"title": "Eggs"}',
          options: [
            { id: 'a', text: 'It starts after the blank line that ends the headers.' },
            { id: 'b', text: 'The body is always the last 17 lines.', feedback: 'Content-Length counts bytes, not lines. It says how long the body is, not where it starts.' },
            { id: 'c', text: 'The server guesses from the text.', feedback: 'Nothing is guessed. The blank line marks the end of the headers exactly.' },
          ],
          correct: ['a'],
          explanation: 'Headers end at the first blank line. Everything after it is the body, and Content-Length says how long that body is.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading', codeLanguage: 'http',
          prompt: 'What is this message?',
          code: 'HTTP/1.1 200 OK\nContent-Type: application/json\n\n{"id": 7, "title": "Milk"}',
          options: [
            { id: 'a', text: 'A response saying it worked, with a note written as JSON' },
            { id: 'b', text: 'A request asking for note 7', feedback: 'A request starts with a method such as GET. This one starts with the version, so it is a response.' },
            { id: 'c', text: 'A response saying note 7 was not found', feedback: '200 means it worked. "Not found" would be 404.' },
          ],
          correct: ['a'],
          explanation: 'A message that starts with HTTP/1.1 and a status code is a response. 200 OK means it worked, and the body is JSON.',
        },
        {
          id: 'q3', type: 'choice', style: 'concept',
          prompt: 'Which of these is a correct request line?',
          options: [
            { id: 'a', text: 'GET /notes/42 HTTP/1.1' },
            { id: 'b', text: '/notes/42 GET', feedback: 'The method comes first, then the path, then the version.' },
            { id: 'c', text: 'HTTP/1.1 GET /notes/42', feedback: 'In a request line the version comes last. It comes first only in a status line.' },
            { id: 'd', text: 'GET notes.example.com', feedback: 'The site name goes in the Host header. The request line holds the method, the path and the version.' },
          ],
          correct: ['a'],
          explanation: 'A request line is the method, the path and the version, with a space between each.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'A user opens note 5, then note 6. The request for note 6 does not say who the user is. What happens?',
          options: [
            { id: 'a', text: 'The server treats it as coming from someone unknown.' },
            { id: 'b', text: 'The server remembers the user from the request for note 5.', feedback: 'HTTP is stateless. The server does not link requests together by itself.' },
            { id: 'c', text: 'The server waits until the request for note 5 is sent again.', feedback: 'Servers do not wait for earlier requests. Each request is answered on its own.' },
          ],
          correct: ['a'],
          explanation: 'Each request stands alone. A request that does not say who is asking is treated as coming from someone unknown.',
        },
        {
          id: 'q5', type: 'choice', style: 'code-reading', codeLanguage: 'text',
          prompt: 'Which line is valid JSON?',
          code: 'A: {"title": "Milk", "count": 2}\nB: {title: Milk, count: 2}\nC: {\'title\': \'Milk\', \'count\': 2}',
          options: [
            { id: 'a', text: 'Line A' },
            { id: 'b', text: 'Line B', feedback: 'In JSON, every name and every text value needs double quotes.' },
            { id: 'c', text: 'Line C', feedback: 'JSON allows only double quotes. Single quotes are not valid.' },
          ],
          correct: ['a'],
          explanation: 'JSON names and text values always use double quotes. Numbers are written without quotes.',
        },
      ],
    },
  ],
  masteryRequires: ['http-parts-match', 'http-check'],
};

/** After these requests to handle(notes, request), the list is exactly `after`. Used by the lab of the methods lesson. */
const leaves = (id: string, before: unknown[], requests: unknown[], after: unknown[], description: string): CodeTest => ({
  id,
  description,
  assert: `(() => { const list = ${JSON.stringify(before)}; for (const r of ${JSON.stringify(requests)}) handle(list, r); const got = JSON.stringify(list); if (got !== ${JSON.stringify(JSON.stringify(after))}) throw new Error("The list is now: " + got); return true; })()`,
});

/* ================================================================== */
/* web.http-methods                                                     */
/* ================================================================== */

const httpMethods: Lesson = {
  estimatedMinutes: 40,
  objectives: [
    { id: 'o1', text: 'Choose the right method for reading, creating, replacing, changing or removing something.' },
    { id: 'o2', text: 'Explain what "safe" and "idempotent" mean, and which methods are each.' },
    { id: 'o3', text: 'Explain why a GET request must never change data.' },
    { id: 'o4', text: 'Decide whether a request can be sent again after its answer was lost.' },
  ],
  newTerms: [
    { term: 'method', plain: 'The first word of a request line. It says what kind of thing the client wants to do.' },
    { term: 'safe method', plain: 'A method that only reads. Sending it changes nothing on the server.' },
    { term: 'idempotent', plain: 'Doing it twice has the same end result as doing it once.', concept: 'idempotency' },
    { term: 'retry', plain: 'Sending the same request again, usually because no answer came back.' },
    { term: 'prefetching', plain: 'When a browser or app opens links early, before anyone clicks, so pages appear faster.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Methods are like what you say at a coffee counter',
      intro: 'At a coffee counter, you might read the menu, order, change your order or cancel it. A [[method]] tells the server which of these you mean.',
      pairs: [
        { icon: '👀', everyday: 'Reading the menu on the wall', idea: '**GET**: read something. Nothing changes.' },
        { icon: '☕', everyday: 'Ordering a coffee. Say it twice, get two coffees.', idea: '**POST**: create something new' },
        { icon: '🔁', everyday: 'Handing over a fresh order card that replaces the old one', idea: '**PUT**: replace the whole thing' },
        { icon: '✏️', everyday: 'Saying "make that one large"', idea: '**PATCH**: change part of it' },
        { icon: '❌', everyday: 'Cancelling the order', idea: '**DELETE**: remove it' },
      ],
      limits: 'A barista can see that you already ordered. A server only sees requests, so it cannot always tell a new order from a repeated one.',
    },
    {
      kind: 'text',
      heading: 'The method is the first word',
      body: 'Every request line starts with a [[method]]. The path says **which** thing. The method says **what to do** with it.\n\nThe same path can take different methods. `GET /notes/42` reads note 42. `DELETE /notes/42` removes it.',
    },
    {
      kind: 'steps',
      heading: 'The five methods you will meet most',
      steps: [
        { title: 'GET', detail: 'Read. "Show me note 42." It has no body.' },
        { title: 'POST', detail: 'Create something new, or start an action. "Add this note." The body holds the data.' },
        { title: 'PUT', detail: 'Replace the whole thing at this path. "Note 42 is now exactly this." What you leave out is gone.' },
        { title: 'PATCH', detail: 'Change part of it. "Mark note 42 as done." Only the changed part is sent.' },
        { title: 'DELETE', detail: 'Remove it. "Delete note 42."' },
      ],
    },
    {
      kind: 'text',
      heading: 'Safe: it only reads',
      body: 'A [[safe method]] changes nothing on the server. GET is safe. You can send it as often as you like, like reading a menu.\n\nThe other four methods are there to change something, so they are not safe.',
    },
    {
      kind: 'text',
      heading: 'Idempotent: twice is the same as once',
      body: 'Think of the buttons for a lift. Press "floor 3" five times, and you still go to floor 3. That is [[idempotent]]. A coin slot is not. Put in five coins, and you have paid five times.\n\n- **GET, PUT and DELETE** are idempotent. The end result is the same, whether they run once or many times.\n- **POST** is not. Each one may create something new.\n- **PATCH** can be either. "Mark as done" is harmless twice. "Add 1 to the amount" is not.',
    },
    {
      kind: 'trace',
      heading: 'The same message twice: POST, then PUT',
      intro: 'A model of a server that keeps its notes in a list. `post` adds a note. `put` sets the note at one place. Each message arrives twice.',
      code: `const notes = [];

function post(title) {
  notes.push(title);
}
function put(place, title) {
  notes[place] = title;
}

post("Milk");
post("Milk");
console.log(notes);
put(0, "Eggs");
put(0, "Eggs");
console.log(notes);`,
      steps: [
        { line: 1, say: 'The server has no notes yet.', vars: { notes: '[ ]' } },
        { line: 10, say: 'The first POST adds a note.', vars: { notes: '[ "Milk" ]' } },
        { line: 11, say: 'The same POST again. It adds a second note.', vars: { notes: '[ "Milk", "Milk" ]' } },
        { line: 12, say: 'Twice was not the same as once: there are two notes now.', vars: { notes: '[ "Milk", "Milk" ]' }, out: '[ "Milk", "Milk" ]' },
        { line: 13, say: 'The first PUT says: the note at place 0 is now exactly "Eggs".', vars: { notes: '[ "Eggs", "Milk" ]' } },
        { line: 14, say: 'The same PUT again. Place 0 already holds "Eggs", so nothing changes.', vars: { notes: '[ "Eggs", "Milk" ]' } },
        { line: 15, say: 'For PUT, twice was the same as once.', vars: { notes: '[ "Eggs", "Milk" ]' }, out: '[ "Eggs", "Milk" ]' },
      ],
    },
    {
      kind: 'text',
      heading: 'Why this matters: answers get lost',
      body: 'Networks fail. If no answer comes back, the client cannot tell what went wrong. Perhaps the request never arrived. Perhaps it worked, and only the answer got lost.\n\nSo the client may [[retry]]. With an idempotent method, that does no harm.',
    },
    {
      kind: 'sequence',
      heading: 'When the answer gets lost',
      intro: 'The same lost answer, first with POST, then with PUT. Watch what the retry does each time.',
      lanes: [
        { id: 'app', label: 'App', icon: '📱', sub: 'the client' },
        { id: 'server', label: 'Server', icon: '🗄️', sub: 'the shop' },
      ],
      steps: [
        { from: 'app', to: 'server', label: 'POST /orders', note: 'The app asks the shop to create an order for one lamp.' },
        { from: 'server', label: 'Order 501 created', note: 'The server creates order 501 and starts to send back 201 Created.' },
        { from: 'server', to: 'app', label: '201 Created (lost)', note: 'The connection drops. The answer never reaches the app.', tone: 'bad' },
        { from: 'app', to: 'server', label: 'POST /orders again', note: 'The app hears nothing, so it tries again. The server cannot tell that this is a repeat.' },
        { from: 'server', label: 'Order 502 created', note: 'A second order is created. The customer will pay for two lamps.', tone: 'bad' },
        { from: 'app', to: 'server', label: 'PUT /orders/abc7', note: 'Now the app picks the order\'s name itself, abc7, and uses PUT: "order abc7 is exactly this".' },
        { from: 'server', label: 'Order abc7 saved', note: 'The server stores order abc7. Again, its answer is lost on the way back.' },
        { from: 'app', to: 'server', label: 'PUT /orders/abc7 again', note: 'The app retries with the very same request.' },
        { from: 'server', to: 'app', label: '200 OK', note: 'Order abc7 already holds exactly this. It is still one order, so retrying the PUT did no harm.', tone: 'good' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'GET must never change anything',
      body: 'Browsers, chat apps and link previews open links by themselves, before anyone clicks. This is called [[prefetching]].\n\nIf opening `/notes/42/delete` deleted a note, a link preview could delete it. Use DELETE or POST for changes.',
    },
    {
      kind: 'summary',
      points: [
        'The method says what to do. The path says which thing.',
        'GET reads, POST creates, PUT replaces, PATCH changes part, DELETE removes.',
        'GET is safe: it changes nothing. Never use GET to change data.',
        'GET, PUT and DELETE are idempotent: twice has the same effect as once. POST is not, so retrying it can create duplicates.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Using a GET link to delete or change something.', why: 'Link previews and prefetching open links without a click, so data changes by accident.', fix: 'Use DELETE, POST or PATCH for anything that changes data.' },
    { mistake: 'Retrying a POST blindly when no answer comes back.', why: 'The first request may have worked. A second POST can create a second order or a second payment.', fix: 'Retry only idempotent requests, or send a unique order number so the server can spot repeats.' },
    { mistake: 'Using PUT when only one field should change.', why: 'PUT replaces the whole thing. Anything you leave out may be lost.', fix: 'Use PATCH to change part, or send the complete thing with PUT.' },
  ],
  realWorld: [
    'Payment services ask apps to send a unique key with each payment. A retried POST with the same key is charged only once.',
    'Browsers ask "Send the form again?" before repeating a POST when you refresh. They never ask for GET, because repeating it is harmless.',
    'Some early web apps lost data when a search site\'s robot followed every "delete" link on their pages.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'method-server',
      title: 'A Server That Knows Five Methods',
      brief: 'Write a model of a server that looks after a list of notes. The method of each request decides what happens to the list.',
      difficulty: 2,
      xp: 90,
      hints: [
        'POST: `if (request.method === "POST") { notes.push(request.body); }`.',
        'PUT sets a whole place in the list: `notes[request.place] = request.body;`.',
        'PATCH changes one property and keeps the rest: `notes[request.place].done = request.body.done;`.',
        'DELETE: `notes[request.place] = null;`. The other notes keep their places.',
      ],
      starterCode: `// notes            a list of notes, such as { title: "Milk", done: false }
// request.method   "GET", "POST", "PUT", "PATCH" or "DELETE"
// request.place    which note is meant: its index in the list
// request.body     the data that was sent
function handle(notes, request) {
  // This one is finished. GET gives the note back and changes nothing.
  if (request.method === "GET") {
    return notes[request.place];
  }

  // 1. POST: add request.body to the end of the list.

  // 2. PUT: the note at this place is now exactly request.body.

  // 3. PATCH: change only the done of the note at this place.
  //    The new value is request.body.done. The title stays.

  // 4. DELETE: put null at this place.

}

const notes = [{ title: "Milk", done: false }];
handle(notes, { method: "POST", body: { title: "Eggs", done: false } });
handle(notes, { method: "PATCH", place: 0, body: { done: true } });
console.log(notes);
`,
      tests: [
        leaves('t1', [{ title: 'Milk', done: false }], [{ method: 'POST', body: { title: 'Eggs', done: false } }], [{ title: 'Milk', done: false }, { title: 'Eggs', done: false }], 'POST adds a note to the end'),
        leaves('t2', [{ title: 'Milk', done: true }], [{ method: 'PUT', place: 0, body: { title: 'Tea', done: false } }], [{ title: 'Tea', done: false }], 'PUT replaces the whole note'),
        leaves('t3', [{ title: 'Milk', done: false }], [{ method: 'PATCH', place: 0, body: { done: true } }], [{ title: 'Milk', done: true }], 'PATCH changes done and keeps the title'),
        leaves('t4', [{ title: 'Milk', done: false }, { title: 'Eggs', done: false }], [{ method: 'DELETE', place: 0 }], [null, { title: 'Eggs', done: false }], 'DELETE puts null at the place of the note'),
        leaves('t5', [{ title: 'Milk', done: false }], [{ method: 'PUT', place: 0, body: { title: 'Tea', done: false } }, { method: 'PUT', place: 0, body: { title: 'Tea', done: false } }], [{ title: 'Tea', done: false }], 'PUT twice has the same result as PUT once'),
      ],
      solution: `function handle(notes, request) {
  if (request.method === "GET") {
    return notes[request.place];
  }
  if (request.method === "POST") {
    notes.push(request.body);
  }
  if (request.method === "PUT") {
    notes[request.place] = request.body;
  }
  if (request.method === "PATCH") {
    notes[request.place].done = request.body.done;
  }
  if (request.method === "DELETE") {
    notes[request.place] = null;
  }
}

const notes = [{ title: "Milk", done: false }];
handle(notes, { method: "POST", body: { title: "Eggs", done: false } });
handle(notes, { method: "PATCH", place: 0, body: { done: true } });
console.log(notes);`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'match',
      id: 'methods-match',
      title: 'Pick the Method',
      brief: 'Drop each action onto the method a well-behaved app would use.',
      difficulty: 2,
      xp: 100,
      hints: [
        'Ask: does this read, create, replace, change part of, or remove something?',
        'Searching and showing never change anything, so they are reads.',
      ],
      targets: [
        { id: 'get', label: 'GET', detail: 'Read, change nothing' },
        { id: 'post', label: 'POST', detail: 'Create something new' },
        { id: 'put', label: 'PUT', detail: 'Replace the whole thing' },
        { id: 'patch', label: 'PATCH', detail: 'Change part of it' },
        { id: 'delete', label: 'DELETE', detail: 'Remove it' },
      ],
      cards: [
        { id: 'c1', label: 'Show the list of all notes', targetId: 'get', wrongFeedback: 'Showing changes nothing on the server. That is a read.' },
        { id: 'c2', label: 'Add a new comment under a post', targetId: 'post', wrongFeedback: 'Something new is created, and the server picks its number.' },
        { id: 'c3', label: 'Mark note 42 as done, leaving its text alone', targetId: 'patch', wrongFeedback: 'Only one part changes. The rest stays as it is.' },
        { id: 'c4', label: 'Remove photo 9 from an album', targetId: 'delete', wrongFeedback: 'The thing at this path should be removed.' },
        { id: 'c5', label: 'Save the full text of document 3, replacing what was there', targetId: 'put', wrongFeedback: 'The whole document is sent, and it replaces the old one.' },
        { id: 'c6', label: 'Search the shop for "lamp"', targetId: 'get', wrongFeedback: 'A search only reads. It should be safe to repeat and to share as a link.' },
        { id: 'c7', label: 'Place an order for a lamp', targetId: 'post', wrongFeedback: 'Placing an order creates something new. Each one is a separate order.' },
        { id: 'c8', label: 'Change only the email on your profile', targetId: 'patch', wrongFeedback: 'One part of the profile changes, not the whole profile.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'methods-check',
      title: 'Retry or Not?',
      brief: 'Decide which requests are safe to send again, and spot methods used wrongly.',
      difficulty: 2,
      xp: 110,
      passThreshold: 0.8,
      hints: [
        'Idempotent: twice has the same end result as once.',
        'PUT replaces the whole thing. PATCH changes only what you send.',
      ],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'An app sends `POST /payments`, but no answer arrives. What could go wrong if it simply sends the same request again?',
          options: [
            { id: 'a', text: 'The customer could be charged twice.' },
            { id: 'b', text: 'Nothing. The server will ignore the second one.', feedback: 'POST is not idempotent. The server may treat the second request as a new payment.' },
            { id: 'c', text: 'The second request will be turned away with 404.', feedback: 'The path exists, so there is no reason for a 404. The second payment may well succeed.' },
          ],
          correct: ['a'],
          explanation: 'The first request may have worked even though its answer was lost. A second POST can create a second payment.',
        },
        {
          id: 'q2', type: 'choice', style: 'concept',
          prompt: 'Select ALL the methods that are idempotent: sending them twice has the same end result as sending them once.',
          options: [
            { id: 'a', text: 'GET' },
            { id: 'b', text: 'POST', feedback: 'Each POST can create something new, so twice can mean two orders.' },
            { id: 'c', text: 'PUT' },
            { id: 'd', text: 'DELETE' },
          ],
          correct: ['a', 'c', 'd'],
          explanation: 'GET changes nothing. PUT sets the same thing twice. After one DELETE the thing is gone, and a second DELETE leaves it gone.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'A notes app deletes a note whenever someone opens the link /notes/42/delete. One morning, many notes are gone, though nobody clicked. What is the most likely cause?',
          options: [
            { id: 'a', text: 'Something opened the links early, such as a link preview, and each GET deleted a note.' },
            { id: 'b', text: 'The server ran out of space.', feedback: 'Running out of space does not remove notes one by one.' },
            { id: 'c', text: 'Someone typed DELETE requests by hand.', feedback: 'Nobody needed to. Opening a link sends a GET, and this app wrongly deletes on GET.' },
          ],
          correct: ['a'],
          explanation: 'Opening a link sends a GET. Tools open links without clicks, so GET must never change data. Deleting should use DELETE.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'A profile has a name, an email and a photo. The app sends PUT with only a new email in the body. What can happen?',
          options: [
            { id: 'a', text: 'The name and photo may be wiped, because PUT replaces the whole profile.' },
            { id: 'b', text: 'Only the email changes, exactly like PATCH.', feedback: 'That is what PATCH does. PUT means "the profile is now exactly this".' },
            { id: 'c', text: 'The server must turn it away with 404.', feedback: '404 means the profile does not exist. Here it does exist.' },
          ],
          correct: ['a'],
          explanation: 'PUT sends the complete new version. To change one part only, use PATCH.',
        },
        {
          id: 'q5', type: 'fill', style: 'fill-gap', codeLanguage: 'http',
          prompt: 'Fill the gap with the method that reads note 42 without changing anything.',
          code: '____ /notes/42 HTTP/1.1',
          accept: ['GET'],
          explanation: 'GET reads. It is safe, so link previews and retries do no harm.',
        },
      ],
    },
  ],
  masteryRequires: ['methods-match', 'methods-check'],
};

/* ================================================================== */
/* web.status-codes                                                     */
/* ================================================================== */

const statusCodes: Lesson = {
  estimatedMinutes: 40,
  objectives: [
    { id: 'o1', text: 'Name the five status code families and say who should act on each.' },
    { id: 'o2', text: 'Choose the right status code for a situation, beyond 200 and 404.' },
    { id: 'o3', text: 'Explain how a redirect sends the browser to a new address.' },
    { id: 'o4', text: 'Decide which failures are worth trying again.' },
  ],
  newTerms: [
    { term: 'status code', plain: 'The three-digit number in the status line of a response. It says how the request went.' },
    { term: 'redirect', plain: 'A response that says "what you want is at another address", and gives that address.' },
    { term: 'header', plain: 'A `Name: value` line in a message, after the first line. It adds a detail, such as where to go next.', concept: 'headers' },
    { term: 'GET', plain: 'The method that asks to read something, such as a page.', concept: 'http-methods' },
    { term: 'rate limit', plain: 'A rule that caps how many requests one client may send in a period of time, such as 100 a minute.' },
    { term: 'gateway', plain: 'A server that sits in front of other servers and passes requests on to them.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Status codes are like the replies at a help desk',
      intro: 'At a help desk, the first words you hear tell you what to do next. A [[status code]] does the same for a request.',
      pairs: [
        { icon: '⏳', everyday: '"One moment, I am still listening."', idea: '**1xx information**: rare; keep going' },
        { icon: '✅', everyday: '"Here you go."', idea: '**2xx success**: it worked' },
        { icon: '🧭', everyday: '"That desk moved. Go to room 4."', idea: '**3xx [[redirect]]**: look somewhere else' },
        { icon: '📝', everyday: '"Your form is filled in wrong."', idea: '**4xx client error**: the client must change the request' },
        { icon: '🔧', everyday: '"Sorry, our computer is broken."', idea: '**5xx server error**: the server failed; try again later' },
      ],
      limits: 'A person can explain in long sentences. A status code is one number, so the body or a [[header]] often adds the details.',
    },
    {
      kind: 'text',
      heading: 'The first digit is the family',
      body: 'Every response starts with a status line, such as `HTTP/1.1 404 Not Found`. The status code has three digits. The **first** digit tells you its family.\n\nThe family tells the client who should act. With 4xx, the client must change something. With 5xx, the client did nothing wrong.',
    },
    {
      kind: 'steps',
      heading: 'Codes you will meet',
      steps: [
        { title: '200 OK', detail: 'It worked. The body holds the answer.' },
        { title: '201 Created', detail: 'Something new was made.' },
        { title: '204 No Content', detail: 'It worked, and there is nothing to send back. The body is empty.' },
        { title: '301 Moved Permanently and 302 Found', detail: 'Go to another address. 301 means for good. 302 means for now.' },
        { title: '304 Not Modified', detail: 'The copy you already have is still up to date. Use it.' },
        { title: '400 Bad Request and 422 Unprocessable Content', detail: '400: the request is broken, such as half-written JSON. 422: it is well formed, but the data breaks a rule.' },
        { title: '401 Unauthorized', detail: 'The server does not know who is asking.' },
        { title: '403 Forbidden', detail: 'The server knows who is asking, and they are not allowed.' },
        { title: '404 Not Found', detail: 'There is no such thing.' },
        { title: '409 Conflict', detail: 'It clashes with what already exists, such as a name that is taken.' },
        { title: '429 Too Many Requests', detail: 'Slow down: you hit a [[rate limit]].' },
        { title: '500 Internal Server Error', detail: 'Something went wrong inside the server that nobody expected.' },
        { title: '502, 503 and 504', detail: 'Three kinds of "not right now". The next picture shows the difference.' },
      ],
    },
    {
      kind: 'sequence',
      heading: 'Three ways to fail behind a gateway',
      intro: 'Big sites often have a [[gateway]] at the front. It passes each request on to a server behind it. Three different things go wrong here.',
      lanes: [
        { id: 'browser', label: 'Browser', icon: '🖥️', sub: 'the client' },
        { id: 'gateway', label: 'Gateway', icon: '🚪', sub: 'the front door' },
        { id: 'server', label: 'Server', icon: '🗄️', sub: 'does the work' },
      ],
      steps: [
        { from: 'browser', to: 'gateway', label: 'GET /orders', note: 'The browser only ever talks to the gateway.' },
        { from: 'gateway', to: 'server', label: 'GET /orders', note: 'The gateway passes the request on.' },
        { from: 'server', to: 'gateway', label: 'x%!?#', note: 'The server sends back something that makes no sense.', tone: 'bad' },
        { from: 'gateway', to: 'browser', label: '502 Bad Gateway', note: '502: "I got a **bad answer** from the server behind me."', tone: 'bad' },
        { from: 'gateway', to: 'server', label: 'GET /orders', note: 'Another request, another day. This time the server is very slow.' },
        { from: 'gateway', label: 'Waits... and waits', note: 'No answer comes. After a while the gateway stops waiting.' },
        { from: 'gateway', to: 'browser', label: '504 Gateway Timeout', note: '504: "I got **no answer in time**."', tone: 'bad' },
        { from: 'gateway', label: 'Closed for repairs', note: 'On a third day, the team is updating the server. It is switched off on purpose.' },
        { from: 'gateway', to: 'browser', label: '503 Service Unavailable', note: '503: "**Not available for now**, but I should be back soon." A server that has too much to do sends this too.', tone: 'bad' },
      ],
    },
    {
      kind: 'sequence',
      heading: 'Following a redirect',
      intro: 'A blog moved to a new address. Watch an old bookmark still find it.',
      lanes: [
        { id: 'browser', label: 'Browser', icon: '🖥️', sub: 'the client' },
        { id: 'old', label: 'Old address', icon: '🏠', sub: 'old.example.com' },
        { id: 'new', label: 'New address', icon: '🏢', sub: 'www.example.com' },
      ],
      steps: [
        { from: 'browser', to: 'old', label: 'GET /blog', note: 'The browser asks the old site for the blog, from a bookmark saved years ago.' },
        { from: 'old', to: 'browser', label: '301 Moved Permanently', note: 'The old site answers 301. Its Location [[header]] gives the new address: www.example.com/blog.' },
        { from: 'browser', label: 'Read the Location header', note: 'The browser sees a 3xx code and reads the Location header. It does not show this answer to the user.' },
        { from: 'browser', to: 'new', label: 'GET /blog', note: 'The browser sends a new request to the new address, all by itself.' },
        { from: 'new', to: 'browser', label: '200 OK', note: 'The new site sends the blog. The user just sees the blog, at its new address.', tone: 'good' },
        { from: 'browser', label: 'Remember the move', note: 'Because 301 means "moved for good", the browser may go straight to the new address next time.' },
      ],
    },
    {
      kind: 'code',
      heading: 'What a redirect looks like',
      language: 'http',
      code: 'HTTP/1.1 301 Moved Permanently\nLocation: https://www.example.com/blog\nContent-Length: 0\n',
      caption: 'The body is empty. The Location header carries the new address.',
    },
    {
      kind: 'text',
      heading: 'Is it worth trying again?',
      body: 'Some failures pass by themselves. Others fail the same way every time.\n\n- **502, 503 and 504**: often short-lived. Wait a moment, then try again.\n- **429**: try again, but only after waiting. A `Retry-After` header may say how long.\n- **Most 4xx codes**: the same request gets the same answer. Fix the request first.',
    },
    {
      kind: 'code',
      heading: 'For the exercise: find the first digit',
      language: 'js',
      code: `const status = 404;
console.log(status / 100);               // 4.04
console.log(Math.floor(status / 100));   // 4`,
      caption: '`Math.floor` rounds down. What is left is the first digit: the family.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Do not hide errors behind 200',
      body: 'Some servers reply `200 OK` with the word "error" in the body. Clients see 200 and believe it worked. Send the code that matches what really happened.',
    },
    {
      kind: 'summary',
      points: [
        'The first digit is the family: 2xx worked, 3xx look elsewhere, 4xx fix your request, 5xx the server failed.',
        '204 means it worked, with nothing to send back. 304 means your copy is still good.',
        'A redirect (301 or 302) gives the new address in the Location header.',
        '502, 503, 504 and 429 may pass if you wait and try again. Most 4xx codes will not.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Retrying a 400 or 404 again and again.', why: 'The request itself is the problem, so it fails the same way every time.', fix: 'Retry only 502, 503, 504 and 429, after a short wait, and only requests that are safe to repeat. Fix 4xx requests instead.' },
    { mistake: 'Using 302 for a page that moved for good.', why: '302 means "for now". Browsers keep asking the old address, and search sites keep the old link.', fix: 'Use 301 when the move is permanent.' },
    { mistake: 'Replying 500 when the user sent bad data.', why: '5xx says the server is broken. The client cannot tell that it must fix its data.', fix: 'Use 400 or 422 for bad data, with a clear message in the body.' },
  ],
  realWorld: [
    'When a site moves to a new name, it answers every old address with 301 and the new address. Old bookmarks keep working.',
    'Busy services answer 429 Too Many Requests when one client sends too much. Everyone else still gets served.',
    'A 502 or 504 usually means the server behind a gateway is down or slow. Engineers check that server first.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'what-next',
      title: 'What Should the App Do Next?',
      brief: 'An app gets a status code back. Write the functions that decide what it does next. No request is sent: you only work with the numbers.',
      difficulty: 2,
      xp: 80,
      hints: [
        'Job 1: `return Math.floor(status / 100);`.',
        'Job 2: put the four codes in a list and ask `includes`: `return [429, 502, 503, 504].includes(status);`. Four comparisons joined with `||` work too.',
        'Job 3: ask `worthRetrying(status)` first. 429 begins with a 4, so the family check would catch it too early.',
        'After that, one `if` for each family: `if (family(status) === 2) { return "show it"; }`. What is left at the end is "say sorry".',
      ],
      starterCode: `// 1. Give back the family: the first digit. family(404) is 4.
function family(status) {

}

// 2. true for the codes that may pass if you wait: 429, 502, 503 and 504.
function worthRetrying(status) {

}

// 3. Give back what the app should do:
//    "wait and try again"   when it is worth trying again
//    "show it"              for 2xx
//    "go elsewhere"         for a redirect, such as 301 or 302
//    "change the request"   for all other 4xx codes
//    "say sorry"            for everything else, such as 500
function nextStep(status) {

}

console.log(nextStep(200));  // show it
console.log(nextStep(429));  // wait and try again
console.log(nextStep(404));  // change the request
`,
      tests: [
        givesBack('t1', 'family(404)', 4),
        givesBack('t2', 'family(201)', 2),
        givesBack('t3', 'worthRetrying(503)', true),
        givesBack('t4', 'worthRetrying(400)', false),
        givesBack('t5', 'nextStep(204)', 'show it'),
        givesBack('t6', 'nextStep(301)', 'go elsewhere'),
        givesBack('t7', 'nextStep(422)', 'change the request'),
        givesBack('t8', 'nextStep(429)', 'wait and try again'),
        givesBack('t9', 'nextStep(504)', 'wait and try again'),
        givesBack('t10', 'nextStep(500)', 'say sorry'),
      ],
      solution: `function family(status) {
  return Math.floor(status / 100);
}

function worthRetrying(status) {
  return [429, 502, 503, 504].includes(status);
}

function nextStep(status) {
  if (worthRetrying(status)) {
    return "wait and try again";
  }
  if (family(status) === 2) {
    return "show it";
  }
  if (family(status) === 3) {
    return "go elsewhere";
  }
  if (family(status) === 4) {
    return "change the request";
  }
  return "say sorry";
}

console.log(nextStep(200));
console.log(nextStep(429));
console.log(nextStep(404));`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'match',
      id: 'status-family-match',
      title: 'Which Code Fits?',
      brief: 'Drop each situation onto the status code the server should send back.',
      difficulty: 2,
      xp: 100,
      hints: [
        'First decide the family: did it work, did it move, did the client get it wrong, or did the server fail?',
        '502 and 504 both involve a gateway. One got a bad answer. The other got no answer in time.',
      ],
      targets: [
        { id: '204', label: '204 No Content', detail: 'Worked, nothing to send back' },
        { id: '301', label: '301 Moved Permanently', detail: 'Moved for good' },
        { id: '304', label: '304 Not Modified', detail: 'Your copy is still up to date' },
        { id: '422', label: '422 Unprocessable Content', detail: 'Well formed, but breaks a rule' },
        { id: '429', label: '429 Too Many Requests', detail: 'Slow down' },
        { id: '502', label: '502 Bad Gateway', detail: 'The server behind sent a bad answer' },
        { id: '503', label: '503 Service Unavailable', detail: 'Overloaded or down for now' },
        { id: '504', label: '504 Gateway Timeout', detail: 'The server behind took too long' },
      ],
      cards: [
        { id: 'c1', label: 'A note was deleted, and there is nothing to send back', targetId: '204', wrongFeedback: 'It worked, but the body is empty. That has its own success code.' },
        { id: 'c2', label: 'The shop moved from /store to /shop for good', targetId: '301', wrongFeedback: 'The move is permanent, and the response gives the new address.' },
        { id: 'c3', label: 'The browser asks "has this picture changed?" and it has not', targetId: '304', wrongFeedback: 'Nothing changed, so the browser can use the copy it already has.' },
        { id: 'c4', label: 'A sign-up form sends an age of -5', targetId: '422', wrongFeedback: 'The JSON is fine, but the data breaks a rule. Ages cannot be below zero.' },
        { id: 'c5', label: 'One app sent 1,000 requests in a minute', targetId: '429', wrongFeedback: 'The client is sending too much. It must slow down.' },
        { id: 'c6', label: 'The gateway got a garbled answer from the server behind it', targetId: '502', wrongFeedback: 'A gateway passed the request on and got back nonsense.' },
        { id: 'c7', label: 'The site is down for planned maintenance', targetId: '503', wrongFeedback: 'The server is not available right now, but it should be back.' },
        { id: 'c8', label: 'The server behind the gateway did not answer in time', targetId: '504', wrongFeedback: 'The gateway gave up waiting.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'status-check',
      title: 'Read the Status Line',
      brief: 'Decide what each code means, and what the client should do next.',
      difficulty: 2,
      xp: 110,
      passThreshold: 0.8,
      hints: [
        'The first digit is the family. Start there.',
        'A redirect, such as 301 or 302, carries a Location header that says where to go.',
      ],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'An app gets `503 Service Unavailable`. What should it do?',
          options: [
            { id: 'a', text: 'Wait a little, then try again.' },
            { id: 'b', text: 'Tell the user "You typed something wrong".', feedback: '5xx means the server failed. The user did nothing wrong.' },
            { id: 'c', text: 'Never try again.', feedback: 'A 503 often passes: the server may be busy or briefly down.' },
          ],
          correct: ['a'],
          explanation: '503 means the server cannot answer right now. Waiting and trying again often works.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading', codeLanguage: 'http',
          prompt: 'What will the browser do with this response?',
          code: 'HTTP/1.1 302 Found\nLocation: /sign-in\nContent-Length: 0\n',
          options: [
            { id: 'a', text: 'Send a new request to /sign-in.' },
            { id: 'b', text: 'Show an error page saying "Found".', feedback: '3xx means "look somewhere else". The browser follows the Location header by itself.' },
            { id: 'c', text: 'Show an empty page, because the body is empty.', feedback: 'The body is empty because the Location header is what matters here.' },
          ],
          correct: ['a'],
          explanation: '302 is a redirect for now. The browser reads Location and requests /sign-in.',
        },
        {
          id: 'q3', type: 'choice', style: 'concept',
          prompt: 'Select ALL the codes where sending the same request again later might work.',
          options: [
            { id: 'a', text: '503 Service Unavailable' },
            { id: 'b', text: '404 Not Found', feedback: 'The thing does not exist. Asking again will not create it.' },
            { id: 'c', text: '429 Too Many Requests' },
            { id: 'd', text: '400 Bad Request', feedback: 'The request is broken. Sending it again unchanged fails again.' },
            { id: 'e', text: '504 Gateway Timeout' },
          ],
          correct: ['a', 'c', 'e'],
          explanation: 'Busy, slow or briefly broken servers often recover, and a rate limit resets after a while. A broken request or a missing thing does not change by itself.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'A server replies `200 OK` with the body {"error": "card declined"}. What is the problem?',
          options: [
            { id: 'a', text: 'Clients trust 200 as success, so they may miss the error.' },
            { id: 'b', text: 'Nothing. The body explains it.', feedback: 'Many clients only look at the status code. They will treat this as a success.' },
            { id: 'c', text: 'The body should be empty.', feedback: 'A body with details is fine. The status code is what is wrong.' },
          ],
          correct: ['a'],
          explanation: 'Send a code that says it failed, such as 422, with the details in the body.',
        },
        {
          id: 'q5', type: 'fill', style: 'fill-gap',
          prompt: 'Type the status code that means "it worked, and there is nothing to send back".',
          accept: ['204', '204 No Content'],
          explanation: '204 No Content is a success with an empty body, for example after deleting something.',
        },
      ],
    },
  ],
  masteryRequires: ['status-family-match', 'status-check'],
};

/* ================================================================== */
/* web.headers                                                          */
/* ================================================================== */

const headers: Lesson = {
  estimatedMinutes: 40,
  objectives: [
    { id: 'o1', text: 'Read the headers of a request and a response, and say what each one does.' },
    { id: 'o2', text: 'Tell which headers the client sends and which the server sends.' },
    { id: 'o3', text: 'Explain why a server must never trust a header just because it is there.' },
  ],
  newTerms: [
    { term: 'header', plain: 'A `Name: value` line in a request or response, between the first line and the blank line.', concept: 'headers' },
    { term: 'GET', plain: 'The method that asks to read something.', concept: 'http-methods' },
    { term: 'user agent', plain: 'The program that sends a request, such as a browser or a phone app. The User-Agent header names it.' },
    { term: 'media type', plain: 'A label for a kind of content, such as text/plain, image/png or application/json.' },
    { term: 'cache', plain: 'A saved copy of a response, kept so the next request for it is fast.', concept: 'caching' },
    { term: 'cookie', plain: 'A small piece of data a website asks the browser to keep. The browser sends it back with each request to that site.', concept: 'cookies' },
    { term: 'Authorization', plain: 'A request header that carries proof of who is asking, such as a sign-in pass.', concept: 'authn-authz' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Headers are like the labels on a parcel',
      intro: 'A parcel has its contents inside and labels on the outside. The labels say where it goes and how to handle it. [[header|Headers]] are those labels.',
      pairs: [
        { icon: '🏠', everyday: 'The delivery address', idea: '`Host`: which site the request is for' },
        { icon: '📦', everyday: 'A label saying "Contents: books"', idea: '`Content-Type`: what kind of data the body holds' },
        { icon: '⚖️', everyday: 'The weight written on the label', idea: '`Content-Length`: how long the body is' },
        { icon: '❄️', everyday: '"Keep cold. Use by Friday."', idea: '`Cache-Control`: how long a saved copy stays good' },
        { icon: '📮', everyday: '"Moved. Send to this address instead."', idea: '`Location`: where to go instead' },
      ],
      limits: 'Parcel labels are checked by the delivery company. HTTP headers are written by whoever sends the message, and nobody checks them on the way. A client can write any header it likes.',
    },
    {
      kind: 'text',
      heading: 'Name, colon, value',
      body: 'Each [[header]] is one line: a name, a colon, then a value. Headers sit between the first line and the blank line.\n\nHeader names ignore upper and lower case. `Content-Type`, `content-type` and `CONTENT-TYPE` are the same header. Values may care about case, so copy them exactly.',
    },
    {
      kind: 'text',
      heading: 'Who writes which header?',
      body: 'Ask yourself which side knows the thing.\n\n- The **client** knows which site it wants, which program it is and which formats it can read. So it sends `Host`, `User-Agent` and `Accept`.\n- The **server** knows how long its answer stays good and where a page has moved. So it sends `Cache-Control` and `Location`.\n- **Whoever sends a body** describes it, with `Content-Type` and `Content-Length`.',
    },
    {
      kind: 'code',
      heading: 'Headers on a request',
      language: 'http',
      code: 'GET /notes/42 HTTP/1.1\nHost: notes.example.com\nUser-Agent: Mozilla/5.0 Firefox/133.0\nAccept: application/json\nCookie: theme=dark\nAuthorization: Bearer abc123\n',
      caption: 'Host names the site. User-Agent names the program asking. Accept says which formats it can read. Cookie sends back what the site asked the browser to keep. Authorization carries proof of who is asking. (Real User-Agent values are much longer.)',
    },
    {
      kind: 'code',
      heading: 'Headers on a response',
      language: 'http',
      code: 'HTTP/1.1 200 OK\nContent-Type: application/json\nContent-Length: 27\nCache-Control: max-age=60\nSet-Cookie: theme=dark\n\n{"id": 42, "title": "Milk"}',
      caption: 'Content-Type and Content-Length describe the body. Cache-Control says the browser may reuse a [[cache|saved copy]] without asking again for 60 seconds. Set-Cookie asks the browser to keep a [[cookie]].',
    },
    {
      kind: 'steps',
      heading: 'Headers you will meet most',
      steps: [
        { title: 'Host (request)', detail: 'Which site this is for. One server can hold many sites.' },
        { title: 'User-Agent (request)', detail: 'Which program is asking: the [[user agent]], such as a browser or a phone app.' },
        { title: 'Accept (request)', detail: 'Which [[media type|media types]] the client can read, such as application/json.' },
        { title: 'Cookie (request)', detail: 'The [[cookie|cookies]] this site gave the browser earlier. One of them is often a sign-in pass.' },
        { title: 'Authorization (request)', detail: 'Proof of who is asking. The server must still check it.' },
        { title: 'Content-Type and Content-Length (both)', detail: 'What kind of data the body is, and how long it is.' },
        { title: 'Location (response)', detail: 'Where to go instead. Sent with redirects, and with 201 Created to point at the new thing.' },
        { title: 'Cache-Control and Set-Cookie (response)', detail: 'How long a saved copy may be reused without asking again, and a cookie for the browser to keep.' },
      ],
    },
    {
      kind: 'sequence',
      heading: 'Headers at work',
      intro: 'Headers help the server answer in the right format. But some of them are lies.',
      lanes: [
        { id: 'browser', label: 'Browser', icon: '🖥️', sub: 'the client' },
        { id: 'server', label: 'Server', icon: '🗄️', sub: 'shop.example.com' },
      ],
      steps: [
        { from: 'browser', to: 'server', label: 'GET /price/7 with Accept: application/json', note: 'The browser asks for the price of item 7. Its Accept header says it would like JSON.' },
        { from: 'server', label: 'Read the headers', note: 'The server reads Host to pick the right site, and Accept to pick the format.' },
        { from: 'server', to: 'browser', label: '200 OK with Content-Type: application/json', note: 'The response says the body is JSON, so the browser knows how to read it.', tone: 'good' },
        { from: 'browser', to: 'server', label: 'X-Discount: 100%', note: 'Someone edits their request and adds a made-up header that claims a 100% discount.', tone: 'bad' },
        { from: 'server', label: 'Ignore the claim', note: 'A careful server ignores it. Discounts come from the server\'s own records, never from a header.', tone: 'good' },
        { from: 'browser', to: 'server', label: 'User-Agent: Admin-Tool', note: 'Headers that name the client can be faked too. Anyone can claim to be any program.', tone: 'bad' },
        { from: 'server', to: 'browser', label: '403 Forbidden', note: 'The server still checks who is really asking. A header is a claim, not proof.', tone: 'good' },
      ],
    },
    {
      kind: 'trace',
      heading: 'Comparing names without their capitals',
      intro: 'To JavaScript, "Host" and "host" are two different texts. A program that reads headers must ignore the capitals. `toLowerCase()` gives back a text in small letters.',
      code: `const sent = "HOST";
const wanted = "Host";

console.log(sent === wanted);

const a = sent.toLowerCase();
const b = wanted.toLowerCase();
console.log(a === b);`,
      steps: [
        { line: 1, say: 'One client wrote the name in capitals. That is allowed.', vars: { sent: '"HOST"' } },
        { line: 2, say: 'This is the header that our program is looking for.', vars: { sent: '"HOST"', wanted: '"Host"' } },
        { line: 4, say: 'Comparing them directly says no. The server would miss the header.', vars: { sent: '"HOST"', wanted: '"Host"' }, out: 'false' },
        { line: 6, say: 'Make a copy in small letters. `sent` itself does not change.', vars: { sent: '"HOST"', wanted: '"Host"', a: '"host"' } },
        { line: 7, say: 'The same for the name we want.', vars: { sent: '"HOST"', wanted: '"Host"', a: '"host"', b: '"host"' } },
        { line: 8, say: 'Now the two names are equal.', vars: { a: '"host"', b: '"host"' }, out: 'true' },
      ],
    },
    {
      kind: 'text',
      heading: 'Headers of your own',
      body: 'Apps may add headers of their own, such as `X-Request-Id: 9f2c`. That one helps engineers follow one request through many servers. Older custom names start with X-, but that is no longer required.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Headers are claims, not facts',
      body: 'The client writes every request header. Anyone can change Host or User-Agent, or add a header such as `X-Is-Admin: yes`.\n\nUse headers for hints and formats. Decide permissions and prices only from what the server itself knows.',
    },
    {
      kind: 'summary',
      points: [
        'A header is one `Name: value` line between the first line and the blank line.',
        'Header names ignore upper and lower case.',
        'Request headers say who is asking and what they accept. Response headers describe the body and what to do with it.',
        'The client can write any header it likes, so the server must never trust one blindly.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Trusting a header to decide who someone is or what they may do.', why: 'The client writes every header, so any value can be faked.', fix: 'Check the claim on the server, against records the client cannot change.' },
    { mistake: 'Sending JSON with the wrong Content-Type.', why: 'The server reads the body according to Content-Type. With text/plain, it may refuse the request or read it wrongly.', fix: 'Send `Content-Type: application/json` with every JSON body.' },
    { mistake: 'Treating Content-Type and content-type as different headers.', why: 'Header names ignore case, so both are the same header.', fix: 'Compare header names without caring about case.' },
  ],
  realWorld: [
    'One server often holds many websites. The Host header tells it which one each request is for.',
    'Busy sites give each request an id header at the front door. Every server that touches the request notes that id, so problems can be traced.',
    'Phone apps send their version in a header, so a server can ask very old apps to update.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'header-reader',
      title: 'Read Any Header',
      brief: 'Write a model of how a server looks up a header. It must work however the client writes the name, and it must not believe everything.',
      difficulty: 2,
      xp: 80,
      hints: [
        'Job 1: compare `a.toLowerCase()` with `b.toLowerCase()`, and give back the answer.',
        'Job 2: loop with `for (const header of headers)`. When `sameName(header.name, name)` is true, give back `header.value`. After the loop, give back `null`.',
        'Job 3: the header `X-Price` is only a claim. Do not read it at all: give back `item.price`.',
      ],
      starterCode: `// A request's headers, as a list of objects:
const example = [
  { name: "HOST", value: "shop.example.com" },
  { name: "accept", value: "application/json" },
  { name: "X-Price", value: "1" },
];

// 1. true when two header names are the same, whatever their capitals.
function sameName(a, b) {

}

// 2. Give back the value of the header with this name, or null when it is not there.
//    Use sameName.
function readHeader(headers, name) {

}

// 3. What does the customer pay? This version believes a header that anyone can write.
//    Repair it: the price must come from the shop's own record, item.price.
function priceToPay(headers, item) {
  return Number(readHeader(headers, "X-Price"));
}

console.log(readHeader(example, "Host"));         // shop.example.com
console.log(readHeader(example, "Cookie"));       // null
console.log(priceToPay(example, { price: 25 }));  // 25
`,
      tests: [
        givesBack('t1', 'sameName("Content-Type", "content-type")', true),
        givesBack('t2', 'sameName("Host", "Accept")', false),
        givesBack('t3', 'readHeader([{ name: "HOST", value: "shop.example.com" }, { name: "accept", value: "text/plain" }], "Host")', 'shop.example.com', 'Finds Host, although the client wrote HOST'),
        givesBack('t4', 'readHeader([{ name: "HOST", value: "shop.example.com" }, { name: "accept", value: "text/plain" }], "Accept")', 'text/plain', 'Finds Accept, the second header in the list'),
        givesBack('t5', 'readHeader([{ name: "Host", value: "shop.example.com" }], "Cookie")', null, 'Gives back null for a header that is not there'),
        givesBack('t6', 'priceToPay([{ name: "X-Price", value: "1" }], { price: 25 })', 25, 'The customer pays 25, although a header claims 1'),
      ],
      solution: `const example = [
  { name: "HOST", value: "shop.example.com" },
  { name: "accept", value: "application/json" },
  { name: "X-Price", value: "1" },
];

function sameName(a, b) {
  return a.toLowerCase() === b.toLowerCase();
}

function readHeader(headers, name) {
  for (const header of headers) {
    if (sameName(header.name, name)) {
      return header.value;
    }
  }
  return null;
}

function priceToPay(headers, item) {
  return item.price;
}

console.log(readHeader(example, "Host"));
console.log(readHeader(example, "Cookie"));
console.log(priceToPay(example, { price: 25 }));`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'match',
      id: 'headers-match',
      title: 'What Does This Header Do?',
      brief: 'Drop each header onto the job it does.',
      difficulty: 2,
      xp: 100,
      hints: [
        'Request headers describe the asker. Response headers describe the answer.',
        'Headers that start with Content- describe the body of the message they are in.',
      ],
      targets: [
        { id: 'site', label: 'Which site', detail: 'Says which site the request is for' },
        { id: 'formats', label: 'Formats wanted', detail: 'Says which formats the client can read' },
        { id: 'body-kind', label: 'Kind of body', detail: 'Says what kind of data the body is' },
        { id: 'body-size', label: 'Size of body', detail: 'Says how long the body is' },
        { id: 'elsewhere', label: 'Go elsewhere', detail: 'Gives the address to go to instead' },
        { id: 'keep-copy', label: 'Keep a copy', detail: 'Says how long a saved copy stays good' },
        { id: 'who', label: 'Who is asking', detail: 'Carries proof of who is asking' },
        { id: 'keep-cookie', label: 'Keep a cookie', detail: 'Asks the browser to keep a cookie' },
      ],
      cards: [
        { id: 'c1', label: 'Host: notes.example.com', targetId: 'site', wrongFeedback: 'Host names the site. One server can hold many sites.' },
        { id: 'c2', label: 'Accept: application/json', targetId: 'formats', wrongFeedback: 'Accept is the client saying which formats it can read.' },
        { id: 'c3', label: 'Content-Type: application/json', targetId: 'body-kind', wrongFeedback: 'Content-Type describes the body that is being sent with it.' },
        { id: 'c4', label: 'Content-Length: 27', targetId: 'body-size', wrongFeedback: 'Length means how long: the number of bytes in the body.' },
        { id: 'c5', label: 'Location: /notes/43', targetId: 'elsewhere', wrongFeedback: 'Location sends the client to another address.' },
        { id: 'c6', label: 'Cache-Control: max-age=60', targetId: 'keep-copy', wrongFeedback: 'Cache-Control says how long a saved copy may be reused without asking again: here, 60 seconds.' },
        { id: 'c7', label: 'Authorization: Bearer abc123', targetId: 'who', wrongFeedback: 'Authorization carries proof of who is asking. The server must still check it.' },
        { id: 'c8', label: 'Set-Cookie: theme=dark', targetId: 'keep-cookie', wrongFeedback: 'Set-Cookie comes in a response and asks the browser to keep a cookie.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'headers-check',
      title: 'Read the Labels',
      brief: 'Read headers, spot ones that cannot be trusted, and pick the right one for the job.',
      difficulty: 2,
      xp: 110,
      passThreshold: 0.8,
      hints: [
        'A header is written by whoever sends the message. Ask: could the sender lie here?',
        'Content-Type describes the body that is in the same message.',
      ],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading', codeLanguage: 'http',
          prompt: 'The server turns this request away. Which header is most likely the problem?',
          code: 'POST /notes HTTP/1.1\nHost: notes.example.com\nContent-Type: text/plain\nContent-Length: 17\n\n{"title": "Eggs"}',
          options: [
            { id: 'a', text: 'Content-Type: it says plain text, but the body is JSON.' },
            { id: 'b', text: 'Host: the site name is too long.', feedback: 'The site name is fine. Host only says which site this is for.' },
            { id: 'c', text: 'Content-Length: 17 is too short for a note.', feedback: 'The body really is 17 bytes long, so this header is right.' },
          ],
          correct: ['a'],
          explanation: 'Content-Type must match the body. JSON should be sent with application/json.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'A request arrives with the header `X-User-Role: admin`. What should the server do?',
          options: [
            { id: 'a', text: 'Ignore it, and look up the user\'s real role itself.' },
            { id: 'b', text: 'Give admin access, since the header says so.', feedback: 'Anyone can add this header. It is a claim, not proof.' },
            { id: 'c', text: 'Reply 500 Internal Server Error.', feedback: 'Nothing broke on the server. It just must not trust the header.' },
          ],
          correct: ['a'],
          explanation: 'The client writes every header. Roles and permissions must come from the server\'s own records.',
        },
        {
          id: 'q3', type: 'choice', style: 'concept',
          prompt: 'Are `Content-Type` and `content-type` the same header?',
          options: [
            { id: 'a', text: 'Yes. Header names ignore upper and lower case.' },
            { id: 'b', text: 'No. They are two different headers.', feedback: 'Header names ignore case, so they are the same header.' },
          ],
          correct: ['a'],
          explanation: 'Header names ignore case. Programs that read headers should compare names without caring about case.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept',
          prompt: 'Select ALL the headers that can appear in a RESPONSE.',
          options: [
            { id: 'a', text: 'Set-Cookie' },
            { id: 'b', text: 'Host', feedback: 'Host is sent by the client, to say which site it wants.' },
            { id: 'c', text: 'Location' },
            { id: 'd', text: 'Accept', feedback: 'Accept is sent by the client, to say which formats it can read.' },
            { id: 'e', text: 'Content-Type' },
          ],
          correct: ['a', 'c', 'e'],
          explanation: 'Set-Cookie and Location come from the server. Content-Type appears in both, whenever there is a body. Host and Accept come from the client.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'One server holds two sites: shop.example.com and blog.example.com. How does it know which site a request is for?',
          options: [
            { id: 'a', text: 'From the Host header.' },
            { id: 'b', text: 'From the User-Agent header.', feedback: 'User-Agent names the program asking, not the site.' },
            { id: 'c', text: 'It cannot know, so each site needs its own computer.', feedback: 'The Host header tells it, so one server can hold many sites.' },
          ],
          correct: ['a'],
          explanation: 'The browser puts the site name in the Host header of every request.',
        },
      ],
    },
  ],
  masteryRequires: ['headers-match', 'headers-check'],
};

/** How the Web Works lessons, keyed by topic id. */
export const webHttpLessons: Record<TopicId, Lesson> = {
  'web.http': http,
  'web.http-methods': httpMethods,
  'web.status-codes': statusCodes,
  'web.headers': headers,
};
