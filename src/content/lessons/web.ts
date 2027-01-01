import type { Lesson } from '../types';
import { givesBack, printsLine } from './fund-kit';

/* ================================================================== */
/* web.client-server                                                    */
/* ================================================================== */

export const clientServer: Lesson = {
  estimatedMinutes: 25,
  objectives: [
    { id: 'o1', text: 'Name the client and the server in a given conversation.' },
    { id: 'o2', text: 'Explain why a server must never trust what a client sends.' },
    { id: 'o3', text: 'Decide which jobs belong on the client and which must happen on the server.' },
  ],
  newTerms: [
    { term: 'client', plain: 'The program that asks for something. Your web browser is a client.' },
    { term: 'server', plain: 'A program, usually on another computer, that waits for questions and answers them.' },
    { term: 'request', plain: 'The message a client sends to ask for something.' },
    { term: 'response', plain: 'The message a server sends back as its answer.' },
    { term: 'database', plain: 'A program that stores an app\'s data safely, so it can be found again later.', concept: 'database' },
    { term: 'HTTP', plain: 'The agreed format that browsers and servers use for their messages.', concept: 'http' },
    { term: 'console.log', plain: 'An instruction in a program. It shows one line of text in a box called Console.', concept: 'console-log' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A website is like a restaurant',
      intro: 'When you open a web page, two programs have a short conversation. A restaurant works the same way.',
      pairs: [
        { icon: '🧑', everyday: 'The customer, who asks for food', idea: 'The [[client]]: usually your web browser' },
        { icon: '📝', everyday: 'The order slip', idea: 'The [[request]]: a message saying what is wanted' },
        { icon: '👩‍🍳', everyday: 'The kitchen, which does the work', idea: 'The [[server]]: a program on another computer' },
        { icon: '🍝', everyday: 'The dish brought to the table', idea: 'The [[response]]: the answer sent back' },
        { icon: '🛎️', everyday: 'The waiter carrying slips and dishes', idea: 'The network (the internet) carrying messages' },
      ],
      limits: 'A customer could walk into the kitchen. A client cannot reach into a server. They can only send messages. Also, anyone can write a fake order slip.',
    },
    {
      kind: 'text',
      heading: 'Who asks, who answers',
      body: 'The **client** starts the conversation by sending a **request**. The **server** waits for requests and sends back **responses**.\n\nThey are separate programs, usually on separate computers. Neither can see inside the other. What the server learns about you arrives inside the request.',
    },
    { kind: 'diagram', diagramId: 'message-exchange', caption: 'Use Next to watch the messages travel. The last two steps show why the server must check everything.' },
    {
      kind: 'code',
      heading: 'What the messages say',
      language: 'text',
      code: '── request: browser → server ──\nPlease show me: order 42\nWho I am: (a sign-in pass)\n\n── response: server → browser ──\nResult: OK\nOrder 42 was shipped on 3 March.',
      caption: 'Real messages use a stricter format called [[HTTP]]. You will learn it later. The idea is the same: a question, then an answer.',
    },
    {
      kind: 'text',
      heading: 'Client and server are roles',
      body: 'Whoever asks is the client in that conversation. A shop\'s server might ask a payment company to charge a card. In that conversation, the shop\'s server is the client.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Never trust the client',
      body: 'Anyone can change what their browser sends. A price, a user number or a note saying "I am the manager" is only a **claim**, not a fact. The server must look up the real values itself.',
    },
    {
      kind: 'steps',
      heading: 'Where should each job happen?',
      steps: [
        { title: 'Client', detail: 'Drawing the page, giving instant hints on a form, remembering which tab is open.' },
        { title: 'Server', detail: 'Checking who may do what, working out prices, keeping secrets, saving data in the [[database]].' },
        { title: 'Both', detail: 'Checking form input. The client does it for quick hints. The server does it again, because the client can be changed.' },
      ],
    },
    {
      kind: 'code',
      heading: 'For the first exercise: print a line of text',
      language: 'js',
      code: 'console.log("Client: Please show me order 42.");\nconsole.log("Server: Order 42 is on its way.");',
      caption: 'Each [[console.log]] shows the text between its quotes. In the exercise you write a short conversation this way. You need no other code.',
    },
    {
      kind: 'summary',
      points: [
        'The client asks (sends a request). The server answers (sends a response).',
        'They only talk through messages. The server knows only what the request tells it.',
        'Client and server are roles: whoever asks is the client.',
        'Anything the client sends can be faked. Rules about money, permissions and secrets belong on the server.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Trusting a price or a role sent from the browser.', why: 'Anyone can change what their browser sends.', fix: 'Look up prices and permissions on the server.' },
    { mistake: 'Putting secret passwords or keys in the code sent to the browser.', why: 'Anything sent to the browser can be read by the person using it.', fix: 'Keep secrets on the server. The browser asks your server, and your server does the secret work.' },
    { mistake: 'Assuming the server knows what the user is looking at.', why: 'The server only knows what each request tells it.', fix: 'Send everything the server needs inside the request, and check it every time.' },
  ],
  realWorld: [
    'Online shops work out the basket total again on the server at checkout. They ignore any total sent by the browser.',
    'A phone app and a website can both be clients of the same server. The server\'s rules must not depend on which one is asking.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'who-says-what',
      title: 'Write the Conversation',
      brief: 'A warm-up. Write down what a client and a server say to each other. Nothing is really sent: this is only a model of the conversation.',
      difficulty: 1,
      xp: 40,
      hints: [
        'Job 1: copy the first line. Then change only the part between the quotes.',
        'Job 2: the side that asks is the client. The side that answers is the server.',
        'Job 3: here, the shop\'s server asks for something. Whoever asks is the client.',
      ],
      starterCode: `// Lines that start with // are notes for people. The computer skips them.

// This line is finished. Press "Run tests" and look at the Console box.
console.log("Client: Please show me order 42.");

// 1. Below this note, print the answer. The text is:
//    Server: Order 42 is on its way.

// 2. Who says these two lines? Change each WHO to Client or Server.
console.log("WHO: Please cancel order 42.");
console.log("WHO: Done. Order 42 is cancelled.");

// 3. The shop's server asks a payment company to send the money back.
//    What is the shop's server in that conversation? Change WHO.
console.log("The shop's server is the WHO.");
`,
      tests: [
        printsLine('t1', 2, 'Server: Order 42 is on its way.'),
        printsLine('t2', 3, 'Client: Please cancel order 42.', 'Line 3 names the side that asks'),
        printsLine('t3', 4, 'Server: Done. Order 42 is cancelled.', 'Line 4 names the side that answers'),
        { id: 't4', description: 'Line 5 says what the shop\'s server is when it asks', assert: '(() => { const got = $printed[4]; if (got === undefined) throw new Error("The program did not print a line 5."); if (!/client\\.?$/i.test(got)) throw new Error("Line 5 is: " + got + " Who is asking here?"); return true; })()' },
      ],
      solution: `console.log("Client: Please show me order 42.");
console.log("Server: Order 42 is on its way.");
console.log("Client: Please cancel order 42.");
console.log("Server: Done. Order 42 is cancelled.");
console.log("The shop's server is the client.");`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'client-server-check',
      title: 'Draw the Line',
      brief: 'Decide what belongs on the client and the server, and spot trust mistakes.',
      difficulty: 1,
      xp: 60,
      passThreshold: 0.8,
      hints: ['Ask: could someone change this value before it reaches the server?', 'Whoever sends the request is the client.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'A shop\'s server asks a payment company to charge a card. In that conversation, what is the shop\'s server?',
          options: [
            { id: 'a', text: 'The server', feedback: 'It is a server for its own customers. But in this conversation, it is the one asking.' },
            { id: 'b', text: 'The client' },
            { id: 'c', text: 'Neither', feedback: 'Every conversation has a side that asks and a side that answers.' },
          ],
          correct: ['b'],
          explanation: 'Client and server are roles in one conversation. Whoever sends the request is the client.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'A checkout page sends the server: "item 7, price $0.01". The server charges whatever price it receives. What is the problem?',
          options: [
            { id: 'a', text: 'The price should be written in cents.', feedback: 'Cents are a good idea, but not the real problem here.' },
            { id: 'b', text: 'The price comes from the client, so anyone can change it and pay what they like.' },
            { id: 'c', text: 'Nothing. The page showed the correct price.', feedback: 'What the page shows and what the browser sends can be different.' },
          ],
          correct: ['b'],
          explanation: 'The server must look up the real price of item 7 itself. A price from the client is only a claim.',
        },
        {
          id: 'q3', type: 'choice', style: 'concept',
          prompt: 'Select ALL the jobs that MUST happen on the server.',
          options: [
            { id: 'a', text: 'Checking that this user may edit this document' },
            { id: 'b', text: 'Showing a red border around an empty form field', feedback: 'That is a helpful hint. The client can do it.' },
            { id: 'c', text: 'Working out the order total' },
            { id: 'd', text: 'Keeping the password for the shop\'s database' },
            { id: 'e', text: 'Remembering which tab is open on the page', feedback: 'That only affects what one person sees. The client can do it.' },
          ],
          correct: ['a', 'c', 'd'],
          explanation: 'Permissions, money and secrets must be handled where users cannot change them: on the server.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept',
          prompt: 'Why should form input be checked on BOTH the client and the server?',
          options: [
            { id: 'a', text: 'The client check gives quick hints. The server check is the real protection, because the client can be changed.' },
            { id: 'b', text: 'Checking twice makes it twice as accurate.', feedback: 'The same check twice is not more accurate. What matters is where it can be trusted.' },
            { id: 'c', text: 'Browsers require it.', feedback: 'Browsers do not require it. Safety does.' },
          ],
          correct: ['a'],
          explanation: 'Each check has a different job: speed on the client, safety on the server.',
        },
      ],
    },
  ],
  masteryRequires: ['client-server-check'],
};

/* ================================================================== */
/* web.request-lifecycle                                                 */
/* ================================================================== */

export const requestLifecycle: Lesson = {
  estimatedMinutes: 45,
  objectives: [
    { id: 'o1', text: 'Put the stages of a web request in order, from the click to the updated page.' },
    { id: 'o2', text: 'Explain why each stage must happen before the next one.' },
    { id: 'o3', text: 'Choose the status code that matches what happened on the server.' },
  ],
  newTerms: [
    { term: 'DNS', plain: 'The internet\'s address book. It turns a name like example.com into an IP address.', concept: 'dns' },
    { term: 'IP address', plain: 'A number that identifies a computer on the internet, like a street address. For example 203.0.113.10.', concept: 'ip' },
    { term: 'TCP', plain: 'A reliable connection between two computers. It makes sure all the data arrives, in the right order.', concept: 'tcp' },
    { term: 'TLS', plain: 'Encryption that keeps a connection private. It is the padlock and the "s" in https://.', concept: 'tls' },
    { term: 'cookie', plain: 'A small piece of data the browser keeps for a website and sends back with every request to it. Often used as a sign-in pass.', concept: 'cookies' },
    { term: 'database', plain: 'A program that stores an app\'s data safely, so it can be found again later.', concept: 'database' },
    { term: 'status code', plain: 'A three-digit number at the start of every response that says how it went, such as 200 (OK) or 404 (not found).' },
    { term: 'HTTP', plain: 'The agreed format that browsers and servers use for their messages.', concept: 'http' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A request is like posting a letter',
      intro: 'Pressing **Save** on a web page sends your request on a journey. It is a lot like sending a letter and getting a reply.',
      pairs: [
        { icon: '✍️', everyday: 'Writing the letter', idea: 'The browser writes the request' },
        { icon: '📒', everyday: 'Looking up the address in an address book', idea: '[[DNS]] finds the server\'s [[IP address]]' },
        { icon: '🚚', everyday: 'A delivery service that never loses pages', idea: '[[TCP]]: a reliable connection' },
        { icon: '🔒', everyday: 'A locked box only the receiver can open', idea: '[[TLS]]: keeps the message private' },
        { icon: '🏢', everyday: 'The office that checks your ID and does the work', idea: 'The server' },
        { icon: '📬', everyday: 'The reply letter', idea: 'The response, with a [[status code]] saying how it went' },
      ],
      limits: 'A letter takes days. This whole journey usually takes well under a second. And the reply comes back along the same connection.',
    },
    {
      kind: 'text',
      heading: 'Following one click',
      body: 'A lot happens in the moment after you press **Save**. Each stage needs the one before it. You cannot connect before you know the address, for example.\n\nWhen something breaks, knowing this order tells you where to look.',
    },
    { kind: 'diagram', diagramId: 'request-journey', caption: 'Step through the journey of a single "Save" click.' },
    {
      kind: 'steps',
      heading: 'What the server does, in order',
      steps: [
        { title: 'Read the request', detail: 'What is being asked for? Save note 42, with this new text.' },
        { title: 'Who is asking?', detail: 'The [[cookie]] works like a sign-in pass. It says this is user 7.' },
        { title: 'Are they allowed?', detail: 'Is there a note 42, and does user 7 own it? If not, stop here.' },
        { title: 'Does the request make sense?', detail: 'Is the text there, and not too long?' },
        { title: 'Do the work', detail: 'Store the new text in the [[database]].' },
        { title: 'Reply', detail: 'Send a response with a status code, such as 200 OK.' },
      ],
    },
    {
      kind: 'trace',
      heading: 'A tiny server, line by line',
      intro: 'A server is a program, so it can be a function. This model takes a request and gives back a status code. Three requests arrive, one after the other.',
      code: `const note = { owner: 7, text: "Milk" };

function answer(request) {
  if (request.user === null) {
    return 401;
  }
  if (request.user !== note.owner) {
    return 403;
  }
  note.text = request.text;
  return 200;
}

console.log(answer({ user: null, text: "Hi" }));
console.log(answer({ user: 9, text: "Hi" }));
console.log(answer({ user: 7, text: "Eggs" }));
console.log(note.text);`,
      steps: [
        { line: 1, say: 'The server has one note. It belongs to user 7.', vars: { 'note.text': '"Milk"' } },
        { line: 14, say: 'The first request arrives. Nobody is signed in, so `user` is `null`.', vars: { 'note.text': '"Milk"' } },
        { line: 5, say: 'Who is asking? Nobody knows. The server stops here and answers 401.', vars: { 'request.user': 'null', 'note.text': '"Milk"' }, out: '401' },
        { line: 15, say: 'The second request comes from user 9.', vars: { 'note.text': '"Milk"' } },
        { line: 4, say: 'This time, the server knows who is asking. It goes on to the next check.', vars: { 'request.user': '9', 'note.text': '"Milk"' } },
        { line: 8, say: 'Is user 9 the owner? No, that is user 7. The server answers 403. The note has not changed.', vars: { 'request.user': '9', 'note.text': '"Milk"' }, out: '403' },
        { line: 16, say: 'The third request comes from user 7, the owner.', vars: { 'note.text': '"Milk"' } },
        { line: 10, say: 'Both checks passed. Only now does the server do the work: it stores the new text.', vars: { 'request.user': '7', 'note.text': '"Eggs"' } },
        { line: 11, say: 'The work is done, so the answer is 200.', vars: { 'request.user': '7', 'note.text': '"Eggs"' }, out: '200' },
        { line: 17, say: 'Only the third request changed the note.', vars: { 'note.text': '"Eggs"' }, out: 'Eggs' },
      ],
    },
    {
      kind: 'callout',
      tone: 'insight',
      title: 'Status codes tell the client what to do next',
      body: 'The first digit is the family:\n\n- **2xx**: it worked.\n- **3xx**: look somewhere else.\n- **4xx**: the client\'s request was wrong. Fixing it is the client\'s job.\n- **5xx**: the server failed. Trying again later might help.',
    },
    {
      kind: 'steps',
      heading: 'Eight codes to start with',
      steps: [
        { title: '200 OK', detail: 'It worked.' },
        { title: '201 Created', detail: 'It worked, and something new was made, such as a new account.' },
        { title: '400 Bad Request', detail: 'The request itself is wrong. For example, a field that must be there is empty.' },
        { title: '401 Unauthorized', detail: 'The server does not know who is asking.' },
        { title: '403 Forbidden', detail: 'The server knows who is asking, and they may not do this.' },
        { title: '404 Not Found', detail: 'The thing that was asked for does not exist.' },
        { title: '409 Conflict', detail: 'The request is fine, but it clashes with something that is already there. Example: a name that is taken.' },
        { title: '500 Internal Server Error', detail: 'The server\'s own code went wrong. The client did nothing wrong.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: '401 or 403?',
      body: '**401** means "I don\'t know who you are". Please sign in. **403** means "I know who you are, and the answer is no".',
    },
    {
      kind: 'summary',
      points: [
        'Find the address (DNS), connect (TCP), make it private (TLS), send the request.',
        'The server reads the request, checks who is asking and what they may do, then does the work.',
        'Every response has a status code. 2xx worked, 4xx is the client\'s mistake, 5xx is the server\'s.',
        'Each stage depends on the one before. That order tells you where to look when something breaks.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Checking permission before knowing who is asking.', why: 'You cannot decide what someone may do until you know who they are.', fix: 'First find out who is asking, then check what they may do.' },
    { mistake: 'Replying 200 OK with an error message inside.', why: 'Clients treat 200 as success, so they miss the error.', fix: 'Use a 4xx or 5xx status code when something went wrong.' },
    { mistake: 'Mixing up 401 and 403.', why: '401 means "unknown caller". 403 means "known caller, not allowed".', fix: 'Missing or expired sign-in → 401. Signed in, but not allowed → 403.' },
  ],
  realWorld: [
    'If a site suddenly sends many 401 responses after an update, its sign-in cookies have probably stopped working.',
    'Every web page you open repeats this journey, often dozens of times, for each picture and file on the page.',
    'When a site is down, engineers check each stage in order: the address, the connection, the server, the database.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'tiny-server',
      title: 'Write a Tiny Server',
      brief: 'Write the part of a shop\'s server that cancels an order. It is a model: no real message is sent. Each check gives back its own status code.',
      difficulty: 2,
      xp: 80,
      hints: [
        'Every check has the same shape: `if (something is wrong) { return a code; }`.',
        'Check 2: `if (order === null) { return 404; }`. It must come before you read `order.owner`.',
        'Check 3 compares two numbers: `request.user !== order.owner`. Check 4: `request.reason === ""`.',
        'At the end, without any `if`: `order.cancelled = true;` and then `return 200;`.',
      ],
      starterCode: `// request.user     the user's number, or null when nobody is signed in
// request.reason   why the order should be cancelled
// order            the order, or null when there is no such order
// order.owner      the number of the user who placed the order
function answer(request, order) {
  // 1. This check is finished. Nobody is signed in: 401.
  if (request.user === null) {
    return 401;
  }

  // 2. There is no such order: give back 404.

  // 3. The order belongs to another user: give back 403.

  // 4. The reason is empty (""): give back 400.

  // 5. Every check has passed. Set order.cancelled to true and give back 200.

}

const myOrder = { owner: 7, cancelled: false };
console.log(answer({ user: null, reason: "Too late" }, myOrder)); // 401
console.log(answer({ user: 7, reason: "Too late" }, myOrder));    // 200
console.log(myOrder.cancelled);                                   // true
`,
      tests: [
        givesBack('t1', 'answer({ user: null, reason: "Too big" }, { owner: 7, cancelled: false })', 401, 'Nobody is signed in: 401'),
        givesBack('t2', 'answer({ user: 7, reason: "Too big" }, null)', 404, 'There is no such order: 404'),
        givesBack('t3', 'answer({ user: 9, reason: "Too big" }, { owner: 7, cancelled: false })', 403, 'User 9 tries to cancel the order of user 7: 403'),
        givesBack('t4', 'answer({ user: 7, reason: "" }, { owner: 7, cancelled: false })', 400, 'The reason is empty: 400'),
        givesBack('t5', 'answer({ user: 7, reason: "Too big" }, { owner: 7, cancelled: false })', 200, 'The owner gives a reason: 200'),
        { id: 't6', description: 'Only the last request really cancels the order', assert: '(() => { const a = { owner: 7, cancelled: false }; answer({ user: 9, reason: "Too big" }, a); answer({ user: 7, reason: "" }, a); if (a.cancelled) throw new Error("A request that should fail has cancelled the order."); answer({ user: 7, reason: "Too big" }, a); if (a.cancelled !== true) throw new Error("After a good request, order.cancelled is " + a.cancelled + "."); return true; })()' },
      ],
      solution: `function answer(request, order) {
  if (request.user === null) {
    return 401;
  }
  if (order === null) {
    return 404;
  }
  if (request.user !== order.owner) {
    return 403;
  }
  if (request.reason === "") {
    return 400;
  }
  order.cancelled = true;
  return 200;
}

const myOrder = { owner: 7, cancelled: false };
console.log(answer({ user: null, reason: "Too late" }, myOrder));
console.log(answer({ user: 7, reason: "Too late" }, myOrder));
console.log(myOrder.cancelled);`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'order',
      id: 'lifecycle-order',
      title: 'Put the Journey in Order',
      brief: 'Drag the stages into the order they happen when a signed-in user saves a note.',
      difficulty: 2,
      xp: 100,
      hints: [
        'Nothing can be sent until the browser knows the server\'s IP address.',
        'TLS makes a connection private, so the connection (TCP) must exist first.',
        'On the server: read the request → who is asking? → are they allowed? → do the work.',
      ],
      items: [
        { id: 'build', label: 'Browser writes the request', detail: 'Save note 42, with the new text and the sign-in cookie' },
        { id: 'dns', label: 'DNS looks up the address', detail: 'notes.example.com → 203.0.113.10' },
        { id: 'tcp', label: 'A TCP connection is opened', detail: 'The two computers agree to talk' },
        { id: 'tls', label: 'TLS makes the connection private', detail: 'Now nobody in between can read it' },
        { id: 'parse', label: 'Server reads the request', detail: 'What is being asked for?' },
        { id: 'authn', label: 'Server checks who is asking', detail: 'The cookie says: user 7' },
        { id: 'authz', label: 'Server checks permission', detail: 'Does user 7 own note 42?' },
        { id: 'handler', label: 'Server saves the change in the database', detail: 'Note 42 gets the new text' },
        { id: 'respond', label: 'Server sends the response', detail: '200 OK' },
        { id: 'render', label: 'Browser updates the page', detail: '"Saved" appears' },
      ],
      orderingRules: [
        { before: 'build', after: 'dns', reason: 'The browser decides what to send, and to which site, before it looks up that site\'s address.' },
        { before: 'dns', after: 'tcp', reason: 'A connection is opened to an IP address. DNS has to find that address first.' },
        { before: 'tcp', after: 'tls', reason: 'TLS makes an existing connection private. The connection has to exist first.' },
        { before: 'tls', after: 'parse', reason: 'The request travels through the private connection. The server can only read it after it arrives.' },
        { before: 'parse', after: 'authn', reason: 'The cookie is part of the request, so the server must read the request first.' },
        { before: 'authn', after: 'authz', reason: 'You cannot check what someone may do until you know who they are.' },
        { before: 'authz', after: 'handler', reason: 'Never change data before the permission check passes. Otherwise anyone could change anything.' },
        { before: 'handler', after: 'respond', reason: 'The response reports what happened, so the work must finish first.' },
        { before: 'respond', after: 'render', reason: 'The page can only show "Saved" after the server confirms it.' },
      ],
    },
    {
      kind: 'match',
      id: 'status-match',
      title: 'Pick the Status Code',
      brief: 'Drop each situation onto the status code the server should send back.',
      difficulty: 2,
      xp: 90,
      hints: ['4xx: the client must change something. 5xx: the server failed.', '401: the server does not know who you are. 403: it knows, and says no.'],
      targets: [
        { id: '200', label: '200 OK', detail: 'It worked' },
        { id: '201', label: '201 Created', detail: 'Something new was made' },
        { id: '400', label: '400 Bad Request', detail: 'The request itself is wrong' },
        { id: '401', label: '401 Unauthorized', detail: 'Not signed in: unknown caller' },
        { id: '403', label: '403 Forbidden', detail: 'Signed in, but not allowed' },
        { id: '404', label: '404 Not Found', detail: 'No such thing exists' },
        { id: '409', label: '409 Conflict', detail: 'Clashes with what already exists' },
        { id: '500', label: '500 Internal Server Error', detail: 'The server broke unexpectedly' },
      ],
      cards: [
        { id: 'c1', label: 'A new user account was created', targetId: '201', wrongFeedback: 'Something new was made. There is a more exact success code than 200.' },
        { id: 'c2', label: 'The request has no sign-in cookie at all', targetId: '401', wrongFeedback: 'The server does not know who is asking. That means "please sign in".' },
        { id: 'c3', label: 'A signed-in user tries to delete someone else\'s invoice', targetId: '403', wrongFeedback: 'The server knows who this is. They are just not allowed.' },
        { id: 'c4', label: 'The sign-up form was sent without the required email', targetId: '400', wrongFeedback: 'The request itself is wrong, so the client must fix it.' },
        { id: 'c5', label: 'Someone asks for order 999, which does not exist', targetId: '404', wrongFeedback: 'The thing that was asked for does not exist.' },
        { id: 'c6', label: 'Sign-up with an email that is already registered', targetId: '409', wrongFeedback: 'The request is fine, but it clashes with an account that already exists.' },
        { id: 'c7', label: 'The server\'s code crashed with an unexpected error', targetId: '500', wrongFeedback: 'The client did nothing wrong. The server failed.' },
        { id: 'c8', label: 'A profile page loaded successfully', targetId: '200', wrongFeedback: 'A plain success.' },
      ],
    },
  ],
  masteryRequires: ['lifecycle-order', 'status-match'],
};
