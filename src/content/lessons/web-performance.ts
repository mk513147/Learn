import type { Lesson, TopicId } from '../types';
import { givesBack, holds } from './fund-kit';

/**
 * How the Web Works: browser networking, HTTP caching, CDNs, WebSockets.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). Each
 * lesson only uses ideas from its own topic and its prerequisites; `npm test`
 * checks this, and runs every trace and code lab.
 */

/* ================================================================== */
/* web.browser-networking                                               */
/* ================================================================== */

const browserNetworking: Lesson = {
  estimatedMinutes: 40,
  objectives: [
    { id: 'o1', text: 'Count the round trips a brand-new secure connection costs before the first request can travel.' },
    { id: 'o2', text: 'Explain why reusing an open connection makes later requests faster.' },
    { id: 'o3', text: 'Compare how HTTP/1.1 and HTTP/2 deal with many requests at once.' },
    { id: 'o4', text: 'Predict which files the browser asks for first.' },
  ],
  newTerms: [
    { term: 'round trip', plain: 'One message there and its answer back. Across an ocean, one round trip can take a tenth of a second.' },
    { term: 'latency', plain: 'The waiting time for a message to travel from one computer to another.' },
    { term: 'DNS', plain: 'The internet\'s address book. It turns a name like shop.example into an IP address.', concept: 'dns' },
    { term: 'keep-alive', plain: 'Keeping a connection open after a response, so the next request can use it straight away.' },
    { term: 'HTTP/2', plain: 'A newer version of HTTP. It sends many requests at once over one connection, mixed together in small pieces.', concept: 'http2' },
    { term: 'multiplexing', plain: 'Mixing many conversations over one connection in small labelled pieces, then sorting them out at the other end.', concept: 'http2' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Loading a page is like phoning a shop',
      intro: 'Imagine ordering ten items from a shop by phone. Most of the time goes on getting through, not on the items.',
      pairs: [
        { icon: '📖', everyday: 'Looking up the shop\'s number', idea: '[[DNS]] finds the server\'s IP address' },
        { icon: '📞', everyday: 'Dialling and checking "can you hear me?"', idea: 'The TCP handshake opens a connection' },
        { icon: '🔒', everyday: 'Agreeing on a secret code before you talk', idea: 'The TLS handshake makes the connection private' },
        { icon: '🗣️', everyday: 'Asking for one item, then waiting for it before the next', idea: 'HTTP/1.1: one request at a time on each connection' },
        { icon: '📋', everyday: 'Reading out the whole list; the shop answers as items are ready', idea: '[[HTTP/2]]: many requests mixed together on one connection' },
      ],
      limits: 'A phone carries your voice almost instantly. Network messages take real time to travel, and you pay that delay again for every round trip.',
    },
    {
      kind: 'text',
      heading: 'Before the first byte',
      body: 'A brand-new connection costs time before any request travels.\n\nFirst the browser finds the address with [[DNS]]. Then TCP needs its handshake: one [[round trip]]. Then TLS needs at least one more.\n\nSay the server is far away, and each round trip takes 100 milliseconds. A new secure connection then costs about 300 milliseconds before the page is even asked for. That waiting is called [[latency]].',
    },
    {
      kind: 'sequence',
      heading: 'A brand-new secure connection',
      intro: 'Step through everything that happens before the first request can be sent.',
      lanes: [
        { id: 'browser', label: 'Browser', icon: '🖥️', sub: 'your computer' },
        { id: 'dns', label: 'DNS', icon: '📖', sub: 'the address book' },
        { id: 'server', label: 'Server', icon: '🗄️', sub: 'the shop\'s computer' },
      ],
      steps: [
        { from: 'browser', to: 'dns', label: 'Where is shop.example?', note: 'Round trip 1: the browser asks [[DNS]] for the server\'s IP address. Often the answer is already remembered.' },
        { from: 'dns', to: 'browser', label: '203.0.113.7', note: 'The address comes back. Now the browser knows where to connect.' },
        { from: 'browser', to: 'server', label: 'SYN', note: 'Round trip 2: the TCP handshake. The browser asks to start a connection.' },
        { from: 'server', to: 'browser', label: 'SYN-ACK', note: 'The server agrees. The browser replies with ACK and may send straight after it.' },
        { from: 'browser', to: 'server', label: 'TLS hello', note: 'Round trip 3: the TLS handshake. The two sides agree on secret keys.' },
        { from: 'server', to: 'browser', label: 'certificate + keys', note: 'The server proves who it is with its certificate. Now the connection is private.' },
        { from: 'browser', to: 'server', label: 'request: the page', note: 'Only now does the first real request travel. That is round trip 4.' },
        { from: 'server', to: 'browser', label: '200 OK + the page', tone: 'good', note: 'The page arrives. If this connection stays open, the next request skips every step above.' },
      ],
    },
    {
      kind: 'code',
      heading: 'Where the time goes',
      language: 'text',
      code: 'Every round trip, including the name lookup, takes about 100 ms.\nA server never visited before:\n  0 ms   ask DNS for the address      round trip 1\n100 ms   TCP handshake                round trip 2\n200 ms   TLS handshake                round trip 3\n300 ms   send the request             round trip 4\n400 ms   the page starts to arrive\n\nThe same server, connection already open:\n  0 ms   send the request\n100 ms   the page starts to arrive',
      caption: 'Reusing an open connection cut the wait from about 400 ms to about 100 ms.',
    },
    {
      kind: 'text',
      heading: 'Keep the connection open',
      body: 'After a response, the browser keeps the connection open for a while. This is called [[keep-alive]].\n\nThe next request to the same server uses that connection at once. No new lookup, and no new handshakes. That is one reason the second page on a site often loads faster than the first.',
    },
    {
      kind: 'text',
      heading: 'HTTP/1.1: requests take turns',
      body: 'On an HTTP/1.1 connection, requests take turns. The browser sends one request and waits for the whole response. Only then can the next request use that connection.\n\nA page might need 40 files. So browsers open about six connections to each site. The other requests wait in line until a connection is free. One slow file holds up everything behind it.',
    },
    {
      kind: 'trace',
      heading: 'One slow file, and everybody waits',
      intro: 'A model of one HTTP/1.1 connection. Three files take turns. `clock` counts the milliseconds that have passed.',
      code: `const files = [
  { name: "style.css", ms: 300 },
  { name: "app.js", ms: 50 },
  { name: "logo.png", ms: 50 },
];
let clock = 0;
for (const file of files) {
  clock = clock + file.ms;
  console.log(file.name + " is here after " + clock + " ms");
}`,
      steps: [
        { line: 1, say: 'The style file is slow. The other two need only 50 milliseconds each.', vars: {} },
        { line: 6, say: 'The connection is free, and the clock starts.', vars: { clock: '0' } },
        { line: 8, say: 'The style file takes 300 milliseconds. Meanwhile, nothing else can use this connection.', vars: { clock: '300', file: 'style.css' } },
        { line: 9, say: 'It has arrived.', vars: { clock: '300', file: 'style.css' }, out: 'style.css is here after 300 ms' },
        { line: 8, say: 'Only now can app.js start. It needs 50 more.', vars: { clock: '350', file: 'app.js' } },
        { line: 9, say: 'A file of 50 milliseconds took 350, because it stood in line.', vars: { clock: '350', file: 'app.js' }, out: 'app.js is here after 350 ms' },
        { line: 8, say: 'The logo waited for both of them.', vars: { clock: '400', file: 'logo.png' } },
        { line: 9, say: 'Next, see how HTTP/2 avoids this waiting.', vars: { clock: '400', file: 'logo.png' }, out: 'logo.png is here after 400 ms' },
      ],
    },
    {
      kind: 'sequence',
      heading: 'Three files: HTTP/1.1 versus HTTP/2',
      intro: 'The first three steps use HTTP/1.1. The last three use HTTP/2 for the same three files.',
      lanes: [
        { id: 'browser', label: 'Browser', icon: '🖥️', sub: 'your computer' },
        { id: 'server', label: 'Server', icon: '🗄️', sub: 'one connection' },
      ],
      steps: [
        { from: 'browser', to: 'server', label: 'style.css', note: 'HTTP/1.1: the browser asks for the style file on this connection.' },
        { from: 'server', to: 'browser', label: 'style.css (large and slow)', tone: 'bad', note: 'The connection is busy until the whole file arrives. app.js and logo.png wait in line.' },
        { from: 'browser', to: 'server', label: 'app.js', note: 'Only now can the next request use this connection. On a big page, this waiting adds up.' },
        { from: 'browser', to: 'server', label: 'style.css + app.js + logo.png', note: '[[HTTP/2]]: the browser sends all three requests at once, on one connection.' },
        { from: 'server', to: 'browser', label: 'pieces of all three, mixed', note: 'The server sends the answers in small labelled pieces, mixed together. This is [[multiplexing]].' },
        { from: 'server', to: 'browser', label: 'all three files complete', tone: 'good', note: 'The browser puts each file back together from its pieces. A slow file no longer blocks the others.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'And HTTP/3?',
      body: 'With HTTP/2, a slow file no longer holds up the others. But a lost network packet still does, because TCP waits for it. HTTP/3 uses a different kind of connection that fixes this.',
    },
    {
      kind: 'text',
      heading: 'Not every file is equal',
      body: 'The browser decides which files matter most. Style files and script files usually come first, because the page cannot be drawn properly without them. Pictures further down the page come later.\n\nWith [[HTTP/2]], the browser marks each request with a priority. The server tries to send the important pieces first.',
    },
    {
      kind: 'callout',
      tone: 'insight',
      title: 'Fewer, nearer, reused',
      body: 'Most speed-ups come from three ideas:\n\n- Make **fewer** new connections.\n- Put servers **nearer** to users, so each round trip is shorter.\n- **Reuse** connections that are already open.',
    },
    {
      kind: 'summary',
      points: [
        'A new secure connection costs several round trips: find the address, the TCP handshake, then the TLS handshake.',
        'Keep-alive reuses an open connection, so later requests skip all of that.',
        'HTTP/1.1 sends one request at a time on each connection, so the rest wait in line.',
        'HTTP/2 mixes many requests over one connection, so a slow file no longer blocks the others.',
        'The browser asks for style and script files first, and pictures later.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Spreading a site\'s files across many different site names.', why: 'Each name needs its own lookup and its own handshakes. With HTTP/2, it also wastes the one shared connection.', fix: 'Serve files from as few names as you can, and let one connection carry them.' },
    { mistake: 'Expecting a faster internet plan to fix a slow page.', why: 'Most of the waiting is round trips. They depend on distance, not on how much data fits through per second.', fix: 'Count the round trips. Reuse connections, and put servers closer to users.' },
    { mistake: 'Closing the connection after every response.', why: 'Every request then pays for a new lookup and new handshakes.', fix: 'Keep connections open with keep-alive. Browsers and servers do this unless told not to.' },
  ],
  realWorld: [
    'Opening a news site can mean over a hundred requests. Reused connections and HTTP/2 stop that from taking many seconds.',
    'Every browser has a network view that shows each request\'s waiting time. Engineers read it to spot slow lookups and handshakes.',
    'Sites with users around the world run servers on several continents, because a round trip across an ocean is slow.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'load-a-page',
      title: 'Plan the Loading of a Page',
      brief: 'Three small functions that model how a browser spends its time: round trips, the order of the files, and a limited number of connections.',
      difficulty: 2,
      xp: 90,
      hints: [
        'waitingTime: with an open connection it is one round trip. Otherwise it is `4 * roundTrip`.',
        'loadOrder: go through the files twice. The first loop pushes the names of everything that is not a picture. The second pushes the pictures.',
        'turnsNeeded: `let left = files;` and `let turns = 0;`. While `left > 0`, take away the connections and add 1 to turns.',
      ],
      starterCode: `// 1. waitingTime(roundTrip, isOpen): milliseconds until the page starts to arrive.
//    A new connection needs 4 round trips: DNS, TCP, TLS and the request.
//    If a connection is already open, only the request is left: 1 round trip.
function waitingTime(roundTrip, isOpen) {
  // your code here
}

// 2. loadOrder(files): a list with the names, the important files first.
//    A file looks like this: { name: "logo.png", kind: "picture" }
//    Pictures come last. Apart from that, keep the order.
function loadOrder(files) {
  // your code here
}

// 3. turnsNeeded(files, connections): HTTP/1.1, where requests take turns.
//    In each turn, every connection fetches one file.
//    How many turns until all files are here? (files is a number.)
function turnsNeeded(files, connections) {
  // your code here
}

console.log(waitingTime(100, false));   // 400
console.log(loadOrder([
  { name: "logo.png", kind: "picture" },
  { name: "style.css", kind: "style" },
]));
console.log(turnsNeeded(8, 6));         // 2: first 6 files, then the other 2
`,
      tests: [
        givesBack('t1', 'waitingTime(100, false)', 400),
        givesBack('t2', 'waitingTime(100, true)', 100),
        givesBack('t3', 'waitingTime(20, false)', 80),
        givesBack('t4', 'loadOrder([{ name: "logo.png", kind: "picture" }, { name: "style.css", kind: "style" }, { name: "sun.png", kind: "picture" }, { name: "app.js", kind: "script" }])', ['style.css', 'app.js', 'logo.png', 'sun.png'], 'logo.png, style.css, sun.png, app.js become style.css, app.js, logo.png, sun.png'),
        givesBack('t5', 'turnsNeeded(8, 6)', 2),
        givesBack('t6', 'turnsNeeded(40, 6)', 7),
        givesBack('t7', 'turnsNeeded(6, 6)', 1),
      ],
      solution: `function waitingTime(roundTrip, isOpen) {
  if (isOpen) {
    return roundTrip;
  }
  return 4 * roundTrip;
}

function loadOrder(files) {
  const names = [];
  for (const file of files) {
    if (file.kind !== "picture") {
      names.push(file.name);
    }
  }
  for (const file of files) {
    if (file.kind === "picture") {
      names.push(file.name);
    }
  }
  return names;
}

function turnsNeeded(files, connections) {
  let left = files;
  let turns = 0;
  while (left > 0) {
    left = left - connections;
    turns++;
  }
  return turns;
}

console.log(waitingTime(100, false));
console.log(loadOrder([
  { name: "logo.png", kind: "picture" },
  { name: "style.css", kind: "style" },
]));
console.log(turnsNeeded(8, 6));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'order',
      id: 'connection-order',
      title: 'Before the First Byte',
      brief: 'Drag the steps into the order they happen when the browser loads a page from a server it has never talked to.',
      difficulty: 2,
      xp: 100,
      hints: [
        'Nothing can connect until the browser knows the address.',
        'TCP comes first, then TLS makes that connection private.',
        'The last step reuses something that is already open.',
      ],
      items: [
        { id: 'lookup', label: 'Look up the address', detail: 'Ask DNS: where is shop.example?' },
        { id: 'syn', label: 'Send SYN', detail: 'The browser asks to start a TCP connection' },
        { id: 'synack', label: 'Receive SYN-ACK', detail: 'The server agrees to connect' },
        { id: 'hello', label: 'Start the TLS handshake', detail: 'Begin agreeing on secret keys' },
        { id: 'cert', label: 'Check the certificate', detail: 'Is this really shop.example?' },
        { id: 'request', label: 'Send the first request', detail: 'Ask for the page itself' },
        { id: 'response', label: 'Receive the page', detail: '200 OK' },
        { id: 'reuse', label: 'Ask for style.css on the same connection', detail: 'Keep-alive: no new handshakes' },
      ],
      orderingRules: [
        { before: 'lookup', after: 'syn', reason: 'A connection is opened to an IP address, so the lookup must come first.' },
        { before: 'syn', after: 'synack', reason: 'SYN-ACK is the server\'s answer to SYN.' },
        { before: 'synack', after: 'hello', reason: 'TLS makes an existing TCP connection private. The TCP handshake must finish first.' },
        { before: 'hello', after: 'cert', reason: 'The server sends its certificate as part of the TLS handshake.' },
        { before: 'cert', after: 'request', reason: 'The browser only sends the request once it trusts the server and the connection is private.' },
        { before: 'request', after: 'response', reason: 'The page is the answer to the request.' },
        { before: 'response', after: 'reuse', reason: 'With HTTP/1.1, the connection is free again only after the first response has arrived.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'browser-networking-check',
      title: 'Where Did the Time Go?',
      brief: 'Reason about round trips, reused connections and HTTP/2.',
      difficulty: 3,
      xp: 100,
      passThreshold: 0.8,
      hints: ['Count the round trips: lookup, TCP, TLS, then the request.', 'HTTP/1.1 takes turns on each connection. HTTP/2 mixes requests together.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'Every round trip, including the name lookup, takes about 100 ms. The browser has never connected to this server, and does not remember its address. Roughly when can the page start to arrive?',
          options: [
            { id: 'a', text: 'After about 100 ms', feedback: 'That is only one round trip. The lookup and both handshakes come first.' },
            { id: 'b', text: 'After about 400 ms' },
            { id: 'c', text: 'After about 10 ms', feedback: 'Each round trip alone takes 100 ms here.' },
          ],
          correct: ['b'],
          explanation: 'Lookup, TCP handshake, TLS handshake, then the request and its answer: about four round trips of 100 ms.',
        },
        {
          id: 'q2', type: 'choice', style: 'concept',
          prompt: 'Why does the second page on a site often load faster than the first?',
          options: [
            { id: 'a', text: 'The connection is still open, so no new lookup or handshakes are needed.' },
            { id: 'b', text: 'The server recognises you and works harder for you.', feedback: 'The server treats every request the same. The saving is on the connection.' },
            { id: 'c', text: 'Second pages are always smaller.', feedback: 'Not always. The real saving is skipping the round trips of a new connection.' },
          ],
          correct: ['a'],
          explanation: 'Keep-alive reuses the open connection. Later requests skip the lookup and both handshakes.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'On an HTTP/1.1 connection, a large video is being sent. What happens to the next request on that same connection?',
          options: [
            { id: 'a', text: 'It waits until the whole video has arrived.' },
            { id: 'b', text: 'It is sent straight away, mixed in with the video.', feedback: 'That is how HTTP/2 works. On HTTP/1.1, requests take turns.' },
            { id: 'c', text: 'It is lost and has to be sent again.', feedback: 'Nothing is lost. It just has to wait its turn.' },
          ],
          correct: ['a'],
          explanation: 'HTTP/1.1 handles one request at a time on each connection. That is why browsers open several connections per site.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept',
          prompt: 'What does HTTP/2 change?',
          options: [
            { id: 'a', text: 'Many requests travel over one connection at once, in small labelled pieces.' },
            { id: 'b', text: 'It no longer needs a TCP connection.', feedback: 'HTTP/2 still runs over a TCP connection.' },
            { id: 'c', text: 'It shrinks every picture and file.', feedback: 'The files are the same size. They just stop waiting for each other.' },
          ],
          correct: ['a'],
          explanation: 'HTTP/2 mixes many requests and responses over one connection. A slow file no longer holds up the rest.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept',
          prompt: 'Select ALL the changes that cut down the waiting for round trips.',
          options: [
            { id: 'a', text: 'Reusing connections that are already open' },
            { id: 'b', text: 'Putting servers closer to users' },
            { id: 'c', text: 'Spreading files across many different site names', feedback: 'Each new name needs its own lookup and handshakes. That adds round trips.' },
            { id: 'd', text: 'Using HTTP/2, so one connection carries everything' },
            { id: 'e', text: 'Closing each connection after one response', feedback: 'Then every request pays for new handshakes.' },
          ],
          correct: ['a', 'b', 'd'],
          explanation: 'Fewer new connections, shorter distances and shared connections all mean fewer or shorter round trips.',
        },
      ],
    },
  ],
  masteryRequires: ['connection-order', 'browser-networking-check'],
};

/* ================================================================== */
/* web.caching                                                          */
/* ================================================================== */

const caching: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Read a Cache-Control header and say how long a copy may be used.' },
    { id: 'o2', text: 'Tell no-cache, no-store, private and public apart.' },
    { id: 'o3', text: 'Explain how an ETag and 304 Not Modified save sending a file again.' },
    { id: 'o4', text: 'Write the rules a browser uses to decide what to do with a stored copy.' },
  ],
  newTerms: [
    { term: 'cache', plain: 'A store of copies kept close by, so the next request for the same thing is fast. Every browser has one.', concept: 'caching' },
    { term: 'Cache-Control', plain: 'A response header that says whether a copy may be kept, and for how long.' },
    { term: 'max-age', plain: 'How many seconds a copy stays fresh. For example, max-age=3600 means one hour.' },
    { term: 'stale', plain: 'Too old to use without checking. A copy goes stale once it is older than its max-age.' },
    { term: 'revalidate', plain: 'Ask the server whether a stored copy is still right, before using it.' },
    { term: 'ETag', plain: 'A short label for one version of a file, such as "v7". When the file changes, its ETag changes too.' },
    { term: '304 Not Modified', plain: 'The server\'s answer when a stored copy is still right. No file is sent, only this short reply.' },
    { term: 'GET', plain: 'The kind of request that asks to fetch something, such as a page or a file. It changes nothing on the server.', concept: 'http-methods' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A cupboard at home, and a shop far away',
      intro: 'You keep food at home so you do not walk to the shop for every meal. A browser keeps copies of files for the same reason.',
      pairs: [
        { icon: '🏪', everyday: 'The shop, a long walk away', idea: 'The server' },
        { icon: '🏠', everyday: 'Your kitchen cupboard', idea: 'The browser\'s [[cache]]' },
        { icon: '📅', everyday: 'The "best before" date on the packet', idea: '[[max-age]]: how long a copy stays fresh' },
        { icon: '📞', everyday: 'Phoning the shop: "is this still the latest batch?"', idea: '[[revalidate|Revalidating]] with an [[ETag]]' },
        { icon: '✅', everyday: '"Yes, same batch. Keep yours."', idea: '[[304 Not Modified]]: no new copy is sent' },
      ],
      limits: 'Food goes off slowly and you can see it. A file can change on the server at any second, and the browser cannot tell unless it asks.',
    },
    {
      kind: 'text',
      heading: 'Why keep copies?',
      body: 'Every request costs round trips, and the server has to do work. Many files do not change between visits: the logo, the style file, the scripts.\n\nSo the browser keeps a copy in its [[cache]]. Next time, it can use the copy instead of asking again. But only if the server said that is safe.',
    },
    {
      kind: 'code',
      heading: 'The server sets the rules',
      language: 'http',
      code: 'HTTP/1.1 200 OK\nContent-Type: text/css\nCache-Control: max-age=3600\nETag: "v7"\n\n(the style file itself)',
      caption: 'max-age=3600 means this copy stays fresh for 3600 seconds: one hour. The [[ETag]] names this version of the file.',
    },
    {
      kind: 'trace',
      heading: 'Is the copy still fresh?',
      intro: 'The copy arrived at second 100, with max-age=60. The same question comes up at three different times.',
      code: `const storedAt = 100;
const maxAge = 60;
for (const now of [120, 159, 160]) {
  const age = now - storedAt;
  if (age < maxAge) {
    console.log("age " + age + ": fresh");
  } else {
    console.log("age " + age + ": stale");
  }
}`,
      steps: [
        { line: 1, say: 'The browser notes when the copy arrived.', vars: { storedAt: '100' } },
        { line: 2, say: 'The server allowed 60 seconds.', vars: { storedAt: '100', maxAge: '60' } },
        { line: 4, say: 'It is second 120. The copy is 120 - 100 = 20 seconds old.', vars: { storedAt: '100', maxAge: '60', now: '120', age: '20' } },
        { line: 6, say: '20 is less than 60. The browser uses the copy without asking.', vars: { storedAt: '100', maxAge: '60', now: '120', age: '20' }, out: 'age 20: fresh' },
        { line: 4, say: 'It is second 159. The copy is 59 seconds old.', vars: { storedAt: '100', maxAge: '60', now: '159', age: '59' } },
        { line: 6, say: 'Just in time: still fresh.', vars: { storedAt: '100', maxAge: '60', now: '159', age: '59' }, out: 'age 59: fresh' },
        { line: 4, say: 'One second later, the copy is exactly 60 seconds old.', vars: { storedAt: '100', maxAge: '60', now: '160', age: '60' } },
        { line: 8, say: '60 is not less than 60. The copy is [[stale]]: too old to use without checking.', vars: { storedAt: '100', maxAge: '60', now: '160', age: '60' }, out: 'age 60: stale' },
      ],
    },
    {
      kind: 'text',
      heading: 'The rules in Cache-Control',
      body: '- **max-age=N**: the copy is fresh for N seconds. While it is fresh, the browser uses it without asking.\n- **no-cache**: you may keep a copy, but ask the server first, every time. The name is confusing!\n- **no-store**: never keep a copy at all. Use it for private things, like a bank statement.\n- **private**: only the user\'s own browser may keep it.\n- **public**: shared stores between the browser and the server may keep it too, even where they normally would not.',
    },
    {
      kind: 'sequence',
      heading: 'Four times the same file',
      intro: 'Watch the browser fetch a file, reuse it, then check it.',
      lanes: [
        { id: 'browser', label: 'Browser', icon: '🖥️', sub: 'the page' },
        { id: 'cache', label: 'Cache', icon: '🗃️', sub: 'the browser\'s copies' },
        { id: 'server', label: 'Server', icon: '🗄️', sub: 'far away' },
      ],
      steps: [
        { from: 'browser', to: 'server', label: 'GET /style.css', note: 'First visit. There is no copy yet, so the browser asks the server.' },
        { from: 'server', to: 'browser', label: '200 OK, max-age 60, ETag "v7"', note: 'The file arrives with its rules: fresh for 60 seconds. Its version label is "v7".' },
        { from: 'browser', to: 'cache', label: 'keep a copy', note: 'The browser stores the file in its [[cache]], and notes when it arrived.' },
        { from: 'browser', to: 'cache', label: 'style.css again, 20 seconds later', note: 'Another page needs the same file. The copy is only 20 seconds old, so it is fresh.' },
        { from: 'cache', to: 'browser', label: 'fresh copy', tone: 'good', note: 'The browser uses the copy. No request at all: the fastest kind of request is the one never sent.' },
        { from: 'browser', to: 'server', label: 'GET /style.css, If-None-Match "v7"', note: '90 seconds after the first visit, the copy is [[stale]]. The browser asks: is "v7" still the latest version?' },
        { from: 'server', to: 'browser', label: '304 Not Modified', tone: 'good', note: 'Yes. The server sends no file, only this short reply. The copy is fresh again for another 60 seconds.' },
        { from: 'server', label: 'style.css is changed', note: 'Somebody edits the file on the server. This version gets a new label: "v8".' },
        { from: 'browser', to: 'server', label: 'GET /style.css, If-None-Match "v7"', note: 'Later the copy is stale again, so the browser asks once more about "v7".' },
        { from: 'server', to: 'browser', label: '200 OK, max-age 60, ETag "v8"', note: 'No, "v7" is out of date. This time the whole new file comes back, and it replaces the old copy.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Change a file, change its name',
      body: 'What if you change style.css while users hold fresh copies? They keep the old one until it goes stale. That is **stale data**: a copy that no longer matches the server.\n\nThe usual fix is to put a version in the file name, such as `app.3f9a.js`. A changed file gets a new name, so no old copy can match it. Files named like this can be kept for a whole year.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'no-cache does not mean "do not keep"',
      body: '**no-cache** means "keep it, but always ask first". To stop a copy being kept at all, use **no-store**. Mixing these up has left private pages on shared computers.',
    },
    {
      kind: 'summary',
      points: [
        'The browser keeps copies in its cache, but only as the server\'s Cache-Control header allows.',
        'max-age says how many seconds a copy stays fresh. A fresh copy is used with no request at all.',
        'A stale copy is checked with its ETag. 304 Not Modified means "yours is still right", and no file is sent.',
        'no-cache means ask first, every time. no-store means never keep a copy.',
        'Put a version in file names, so a changed file never matches an old copy.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Using no-cache to keep private pages off the computer.', why: 'no-cache still keeps a copy. It only asks the server before using it.', fix: 'Use no-store for anything private.' },
    { mistake: 'Giving style.css a long max-age without a version in its name.', why: 'Users keep the old file after you change it, so the page looks broken.', fix: 'Use versioned names like style.4b1e.css for files you keep a long time.' },
    { mistake: 'Keeping a page fresh for a whole day when it shows changing numbers, like stock levels.', why: 'Users see stale numbers until their copy goes stale.', fix: 'Use a short max-age, or no-cache with an ETag, for data that changes often.' },
  ],
  realWorld: [
    'Big sites give their scripts and pictures versioned names and keep them for a year. A return visit then downloads almost nothing.',
    'Online banks send no-store on account pages, so nothing private stays on a shared computer.',
    'When a fix does not seem to appear, engineers first suspect a stale copy somewhere along the way.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'how-old-is-it',
      title: 'How Old Is This Copy?',
      brief: 'A warm-up. Do the sums that a browser does with one stored copy. All times are in seconds.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `const age = now - storedAt;`.',
        'Job 2 is a comparison: `const fresh = age < maxAge;`. It is true or false by itself, without an if.',
        'Job 3: what is left of maxAge when you take the age away?',
      ],
      starterCode: `const storedAt = 1000;   // when the copy arrived
const maxAge = 3600;     // the server said: max-age=3600
const now = 2200;

// 1. Make a const called age: how many seconds old is the copy?

// 2. Make a const called fresh: true if the age is less than maxAge.

// 3. Make a const called secondsLeft: how long will the copy stay fresh?
`,
      tests: [
        holds('t1', 'age', 1200),
        holds('t2', 'fresh', true),
        holds('t3', 'secondsLeft', 2400),
      ],
      solution: `const storedAt = 1000;
const maxAge = 3600;
const now = 2200;

const age = now - storedAt;
const fresh = age < maxAge;
const secondsLeft = maxAge - age;
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'cache-decision-lab',
      title: 'Use It, Check It or Fetch It',
      brief: 'Write the rules a browser follows to decide what to do with a stored copy.',
      difficulty: 3,
      xp: 160,
      hints: [
        'The age is `now - entry.storedAt`. The copy is fresh when `age < entry.maxAge`.',
        'In decide, check the cases in the order listed. Each `if` can `return` straight away.',
        'noCache and a stale copy end the same way: "ask server" if there is an etag, otherwise "fetch new".',
        'Check `entry === null` first, before you read any of its properties.',
      ],
      starterCode: '// A stored copy looks like this. Times are in seconds.\n// { storedAt: 100, maxAge: 60, noStore: false, noCache: false, etag: "v7" }\n// etag is null when the server sent no ETag.\n\n// 1. isFresh(entry, now): the copy\'s age is now minus storedAt.\n//    Give back true if the age is less than maxAge, otherwise false.\nfunction isFresh(entry, now) {\n  // your code here\n}\n\n// 2. decide(entry, now): what should the browser do?\n//    - no copy at all (entry is null), or noStore is true: "fetch new"\n//    - noCache is true: "ask server" if it has an etag, otherwise "fetch new"\n//      (even when the copy is fresh)\n//    - the copy is fresh: "use copy"\n//    - stale, but it has an etag: "ask server"\n//    - stale, with no etag: "fetch new"\nfunction decide(entry, now) {\n  // your code here\n}\n\nconst copy = { storedAt: 100, maxAge: 60, noStore: false, noCache: false, etag: "v7" };\nconsole.log(decide(copy, 130)); // use copy\nconsole.log(decide(copy, 200)); // ask server\n',
      tests: [
        givesBack('t1', 'isFresh({ storedAt: 100, maxAge: 60, noStore: false, noCache: false, etag: "v7" }, 130)', true, 'A copy 30 seconds old, with maxAge 60, is fresh'),
        givesBack('t2', 'isFresh({ storedAt: 100, maxAge: 60, noStore: false, noCache: false, etag: "v7" }, 160)', false, 'A copy exactly 60 seconds old, with maxAge 60, is no longer fresh'),
        givesBack('t3', 'decide(null, 500)', 'fetch new', 'With no copy at all, the answer is "fetch new"'),
        givesBack('t4', 'decide({ storedAt: 100, maxAge: 60, noStore: true, noCache: false, etag: "v7" }, 110)', 'fetch new', 'noStore always means "fetch new"'),
        givesBack('t5', 'decide({ storedAt: 100, maxAge: 60, noStore: false, noCache: true, etag: "v7" }, 110)', 'ask server', 'noCache with an etag means "ask server", even when the copy is fresh'),
        givesBack('t8', 'decide({ storedAt: 100, maxAge: 60, noStore: false, noCache: true, etag: null }, 110)', 'fetch new', 'noCache with no etag means "fetch new", because there is nothing to check with'),
        givesBack('t6', 'decide({ storedAt: 100, maxAge: 60, noStore: false, noCache: false, etag: "v7" }, 130)', 'use copy', 'A fresh copy is used without asking'),
        givesBack('t7', 'decide({ storedAt: 100, maxAge: 60, noStore: false, noCache: false, etag: "v7" }, 300)', 'ask server', 'A stale copy with an etag is checked with the server'),
        givesBack('t9', 'decide({ storedAt: 100, maxAge: 60, noStore: false, noCache: false, etag: null }, 300)', 'fetch new', 'A stale copy without an etag is fetched again'),
      ],
      solution: 'function isFresh(entry, now) {\n  const age = now - entry.storedAt;\n  return age < entry.maxAge;\n}\n\nfunction decide(entry, now) {\n  if (entry === null || entry.noStore) {\n    return "fetch new";\n  }\n  if (!entry.noCache && isFresh(entry, now)) {\n    return "use copy";\n  }\n  // Stale, or noCache: check with the server if there is an etag.\n  if (entry.etag !== null) {\n    return "ask server";\n  }\n  return "fetch new";\n}\n\nconst copy = { storedAt: 100, maxAge: 60, noStore: false, noCache: false, etag: "v7" };\nconsole.log(decide(copy, 130)); // use copy\nconsole.log(decide(copy, 200)); // ask server\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'caching-check',
      title: 'Fresh, Stale or Never Kept?',
      brief: 'Read caching rules and decide what the browser and the server do.',
      difficulty: 3,
      xp: 110,
      passThreshold: 0.8,
      hints: ['Fresh copies are used without asking. Stale copies are checked first.', 'no-cache: keep, but ask first. no-store: never keep.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'This response arrived 10 minutes ago. Now the page needs the same file again. What does the browser do?',
          code: 'HTTP/1.1 200 OK\nCache-Control: max-age=3600\nETag: "a1"',
          codeLanguage: 'http',
          options: [
            { id: 'a', text: 'Uses its copy without sending any request' },
            { id: 'b', text: 'Asks the server whether "a1" is still the latest version', feedback: 'That happens once the copy is stale. 10 minutes is well under 3600 seconds (one hour).' },
            { id: 'c', text: 'Downloads the whole file again', feedback: 'The copy is still fresh, so downloading it again would be wasted work.' },
          ],
          correct: ['a'],
          explanation: 'max-age=3600 keeps the copy fresh for an hour. A fresh copy is used with no request at all.',
        },
        {
          id: 'q2', type: 'choice', style: 'concept',
          prompt: 'What does `Cache-Control: no-cache` mean?',
          options: [
            { id: 'a', text: 'Never keep a copy', feedback: 'That is no-store. The names are easy to mix up.' },
            { id: 'b', text: 'Keep a copy, but ask the server before every use' },
            { id: 'c', text: 'Keep a copy for as long as you like', feedback: 'no-cache is stricter than that: every use needs a check with the server.' },
          ],
          correct: ['b'],
          explanation: 'no-cache allows keeping a copy, but the browser must revalidate it every time. no-store forbids keeping it.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'The browser sends `If-None-Match: "v7"`. The file on the server has not changed. What comes back?',
          options: [
            { id: 'a', text: '304 Not Modified, with no file' },
            { id: 'b', text: '200 OK with the whole file again', feedback: 'That would waste the copy. The server only sends the file when the version has changed.' },
            { id: 'c', text: '404 Not Found', feedback: 'The file exists. 404 means nothing is there at all.' },
          ],
          correct: ['a'],
          explanation: 'The ETag still matches, so the server just says "yours is still right". The browser keeps using its copy.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'You changed style.css, but some users still see the old look for an hour. What is the best fix for next time?',
          options: [
            { id: 'a', text: 'Put a version in the name, like style.4b1e.css, and change it whenever the file changes' },
            { id: 'b', text: 'Ask every user to clear their browser', feedback: 'Most users will never see that message, or know how to do it.' },
            { id: 'c', text: 'Send no-store on every file', feedback: 'That works, but every visit then downloads everything again. Pages get slow.' },
          ],
          correct: ['a'],
          explanation: 'A new name can never match an old copy. Versioned files can even be kept for a year.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept',
          prompt: 'Select ALL the responses that should be sent with `no-store`.',
          options: [
            { id: 'a', text: 'A bank statement page' },
            { id: 'b', text: 'The site\'s logo', feedback: 'The logo is the same for everyone and rarely changes. Keeping it is good.' },
            { id: 'c', text: 'A page showing someone\'s medical records' },
            { id: 'd', text: 'A versioned script file, app.3f9a.js', feedback: 'Versioned files are perfect for keeping a long time.' },
          ],
          correct: ['a', 'c'],
          explanation: 'Private pages must not stay on the computer. Shared files that do not change should be kept.',
        },
      ],
    },
  ],
  masteryRequires: ['cache-decision-lab', 'caching-check'],
};

/* ================================================================== */
/* web.cdn                                                              */
/* ================================================================== */

const cdn: Lesson = {
  estimatedMinutes: 40,
  objectives: [
    { id: 'o1', text: 'Explain how a CDN makes a site faster for users far from its server.' },
    { id: 'o2', text: 'Tell a cache hit from a cache miss, and say which one reaches the origin server.' },
    { id: 'o3', text: 'Decide which responses a CDN may keep, and which it must pass through.' },
    { id: 'o4', text: 'Get a changed file to users with a versioned name or a purge.' },
  ],
  newTerms: [
    { term: 'CDN', plain: 'Content delivery network: many servers around the world that keep copies of a site\'s files close to its users.', concept: 'cdn' },
    { term: 'edge server', plain: 'One of a CDN\'s servers, placed near users. It answers from its own copies when it can.' },
    { term: 'origin server', plain: 'The site\'s own server, where the real files live. The CDN asks it when it has no fresh copy.' },
    { term: 'cache hit', plain: 'The edge server already has a fresh copy, so it answers straight away.' },
    { term: 'cache miss', plain: 'The edge server has no fresh copy, so it must fetch the file from the origin server first.' },
    { term: 'purge', plain: 'Telling the CDN to delete its copies of a file, so the next request fetches the new version.' },
    { term: 'GET', plain: 'The kind of request that asks to fetch something, such as a page or a file. It changes nothing on the server.', concept: 'http-methods' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Local shops instead of one far-away factory',
      intro: 'A factory does not post every item to every buyer. It stocks local shops, and buyers pick items up nearby.',
      pairs: [
        { icon: '🏭', everyday: 'The factory where the goods are made', idea: 'The [[origin server]]' },
        { icon: '🏬', everyday: 'A local shop stocked with popular items', idea: 'An [[edge server]] near you' },
        { icon: '🛒', everyday: 'The item is already on the shelf', idea: 'A [[cache hit]]: answered straight away' },
        { icon: '🚚', everyday: 'The shop orders it from the factory, then keeps some', idea: 'A [[cache miss]]: fetch from the origin, then keep a copy' },
        { icon: '🏷️', everyday: 'Recalling an old version from every shop', idea: 'A [[purge]]' },
      ],
      limits: 'A shop sells each item once. An edge server can hand the same copy to millions of people. That is also why it must never hold anything personal.',
    },
    {
      kind: 'text',
      heading: 'Distance is time',
      body: 'A round trip across an ocean can take 150 milliseconds. A page needs several round trips, so it feels slow to anyone far from the server.\n\nA [[CDN]] puts [[edge server|edge servers]] in many cities. Each user talks to one nearby, so every round trip is short.',
    },
    {
      kind: 'text',
      heading: 'How you reach the nearby one',
      body: 'The site\'s name points at the CDN. Often, when your browser asks DNS for the address, the CDN\'s DNS answers with an edge server near you.\n\nSomeone in Tokyo and someone in Paris type the same name. They may get different addresses. Some CDNs give everyone the same address, and the internet\'s routing carries each user to the nearest edge.',
    },
    {
      kind: 'sequence',
      heading: 'A miss, then a hit',
      intro: 'Two people in Paris ask for the same logo, one after the other.',
      lanes: [
        { id: 'ana', label: 'Ana', icon: '🖥️', sub: 'in Paris' },
        { id: 'ben', label: 'Ben', icon: '💻', sub: 'also in Paris' },
        { id: 'edge', label: 'Edge server', icon: '🏬', sub: 'in Paris' },
        { id: 'origin', label: 'Origin server', icon: '🗄️', sub: 'far away' },
      ],
      steps: [
        { from: 'ana', to: 'edge', label: 'GET /logo.png', note: 'Ana\'s lookup led her to the Paris edge server. She asks it for the logo.' },
        { from: 'edge', label: 'no copy yet', note: 'The edge server has never been asked for this file. This is a [[cache miss]].' },
        { from: 'edge', to: 'origin', label: 'GET /logo.png', note: 'It fetches the file from the [[origin server]]. This is the slow, long trip.' },
        { from: 'origin', to: 'edge', label: '200 OK, public, max-age 86400', note: 'The origin sends the logo, and says anyone may keep it for a day (86400 seconds).' },
        { from: 'edge', to: 'ana', label: 'logo.png', note: 'The edge server keeps a copy, then passes the file on to Ana.' },
        { from: 'ben', to: 'edge', label: 'GET /logo.png', note: 'A minute later, Ben asks for the same logo.' },
        { from: 'edge', to: 'ben', label: 'logo.png, from the copy', tone: 'good', note: 'A [[cache hit]]: the edge answers at once. The origin server never even hears about it.' },
      ],
    },
    {
      kind: 'trace',
      heading: 'The edge server\'s decision, in code',
      intro: 'A model of one edge server. It remembers which files it has a copy of. Three requests arrive, one after the other.',
      code: `const copies = [];
for (const file of ["logo.png", "logo.png", "app.js"]) {
  if (copies.includes(file)) {
    console.log(file + ": hit");
  } else {
    console.log(file + ": miss");
    copies.push(file);
  }
}`,
      steps: [
        { line: 1, say: 'A new edge server. It has no copies yet.', vars: { copies: '[ ]' } },
        { line: 3, say: 'Ana asks for the logo. Is there a copy? No.', vars: { copies: '[ ]', file: '"logo.png"' } },
        { line: 6, say: 'A miss. This is where the long trip to the origin server happens.', vars: { copies: '[ ]', file: '"logo.png"' }, out: 'logo.png: miss' },
        { line: 7, say: 'The edge server keeps a copy.', vars: { copies: '[ "logo.png" ]', file: '"logo.png"' } },
        { line: 4, say: 'Ben asks for the same logo. The copy is there, so he gets it at once.', vars: { copies: '[ "logo.png" ]', file: '"logo.png"' }, out: 'logo.png: hit' },
        { line: 6, say: 'Somebody asks for app.js. Nobody has done that here before, so it is a miss.', vars: { copies: '[ "logo.png" ]', file: '"app.js"' }, out: 'app.js: miss' },
        { line: 7, say: 'From now on, app.js is a hit too.', vars: { copies: '[ "logo.png", "app.js" ]', file: '"app.js"' } },
      ],
    },
    {
      kind: 'text',
      heading: 'What belongs on a CDN',
      body: 'Files that are the same for everyone are perfect: pictures, style files, scripts and videos.\n\nPages that differ per person are not. A page showing your own basket must never be handed to someone else. The origin marks such pages `Cache-Control: private`, and the CDN passes them through without keeping a copy.',
    },
    {
      kind: 'code',
      heading: 'The origin\'s rules for the CDN',
      language: 'http',
      code: 'GET /logo.4b1e.png     answer with: Cache-Control: public, max-age=31536000\nGET /account/orders    answer with: Cache-Control: private, no-store',
      caption: 'A shared, versioned file may be kept for a year (31536000 seconds). A personal page is never kept along the way.',
    },
    {
      kind: 'text',
      heading: 'Getting a changed file out',
      body: 'Edge servers keep their copies until they go stale. So a changed file can take a while to reach everyone. There are two fixes:\n\n- **Versioned names**, like `logo.4b1e.png`. A new version gets a new name, so no old copy matches it.\n- A **[[purge]]**: you tell the CDN to delete its copies of one file. The next request is a miss, and fetches the new one.\n\nA purge only clears the CDN. Copies already in users\' browsers stay until they go stale, so versioned names are the surer fix.',
    },
    {
      kind: 'callout',
      tone: 'insight',
      title: 'A CDN also shields the origin',
      body: 'When a page suddenly gets a crowd, most requests are hits at the edge. The origin server only sees the few misses. Without a CDN, the whole crowd would reach the origin at once.',
    },
    {
      kind: 'summary',
      points: [
        'A CDN keeps copies of a site\'s files on edge servers in many places, close to users.',
        'The CDN\'s DNS answers, or the internet\'s routing, send each user to a nearby edge server, so round trips are short.',
        'A hit is answered by the edge at once. A miss fetches the file from the origin server first.',
        'Only shared files belong on a CDN. Personal pages are marked private and passed through.',
        'Versioned file names get a changed file to everyone. A purge only clears the CDN\'s own copies.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Letting the CDN keep pages that show personal details.', why: 'The edge could hand one person\'s page to the next person who asks.', fix: 'Send Cache-Control: private or no-store with any page that differs per user.' },
    { mistake: 'Changing a file but keeping its name and a long max-age.', why: 'Edge servers keep handing out the old copy until it goes stale.', fix: 'Use versioned file names. A purge also clears the CDN, but not copies already in browsers.' },
    { mistake: 'Expecting the very first visitor in a new city to get a fast answer.', why: 'The first request there is a miss, which still travels to the origin.', fix: 'Expect a few misses after every change. The speed comes from the many hits that follow.' },
  ],
  realWorld: [
    'Video sites serve almost every video from edge servers. Their origin servers could never cope with every viewer at once.',
    'When a big sale starts, a CDN takes most of the sudden crowd, so the shop\'s own servers keep working.',
    'Many teams purge changed files from their CDN as one step of releasing a new version of their site.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'edge-model',
      title: 'Run Your Own Edge Server',
      brief: 'Build a small model of a CDN. It sends a visitor to the nearest city, answers from its copies, and clears a copy when you ask.',
      difficulty: 2,
      xp: 90,
      hints: [
        'nearest: start with `let best = edges[0];`. In a loop, replace it when `edge.ms < best.ms`. Return `best.city`.',
        'answer: deal with the private file first and return "pass". Then ask `copies.includes(file.name)`.',
        'On a miss, push the name into copies **before** you return "miss". purge is one line with `filter`.',
      ],
      starterCode: `let copies = [];   // the names of the files this edge server has

// 1. nearest(edges): the city with the shortest round trip.
//    An edge looks like this: { city: "Paris", ms: 12 }
function nearest(edges) {
  // your code here
}

// 2. answer(file): what does the edge server do?
//    A file looks like this: { name: "logo.png", isPrivate: false }
//      - a private file: "pass". Never keep a copy of it.
//      - a file with a copy: "hit"
//      - any other file: keep a copy (put its name into copies), then "miss"
function answer(file) {
  // your code here
}

// 3. purge(name): remove this name from copies. Keep the others.
function purge(name) {
  // your code here
}

console.log(nearest([{ city: "Tokyo", ms: 240 }, { city: "Paris", ms: 12 }]));
console.log(answer({ name: "logo.png", isPrivate: false }));   // miss
console.log(answer({ name: "logo.png", isPrivate: false }));   // hit
`,
      tests: [
        givesBack('t1', 'nearest([{ city: "Tokyo", ms: 240 }, { city: "Paris", ms: 12 }, { city: "New York", ms: 85 }])', 'Paris', 'Of Tokyo (240 ms), Paris (12 ms) and New York (85 ms), Paris is nearest'),
        givesBack('t2', 'nearest([{ city: "Sydney", ms: 9 }, { city: "London", ms: 250 }])', 'Sydney', 'It also works when the nearest city comes first'),
        { id: 't3', description: 'The first request for a file is a miss, the second is a hit', assert: '(() => { copies = []; const file = { name: "sun.png", isPrivate: false }; const one = answer(file); const two = answer(file); if (one !== "miss") throw new Error("The first answer was: " + one); if (two !== "hit") throw new Error("The second answer was: " + two); return true; })()' },
        { id: 't4', description: 'A private file always passes through, and no copy is kept', assert: '(() => { copies = []; const file = { name: "my-orders", isPrivate: true }; const one = answer(file); const two = answer(file); if (one !== "pass" || two !== "pass") throw new Error("The two answers were: " + one + " and " + two); if (copies.length > 0) throw new Error("These copies were kept: " + copies.join(", ")); return true; })()' },
        { id: 't5', description: 'After a purge, the file is a miss again', assert: '(() => { copies = ["style.css", "logo.png"]; purge("style.css"); if (copies.includes("style.css")) throw new Error("style.css is still in copies."); const got = answer({ name: "style.css", isPrivate: false }); if (got !== "miss") throw new Error("The answer was: " + got); return true; })()' },
        { id: 't6', description: 'A purge leaves the other copies alone', assert: '(() => { copies = ["style.css", "logo.png"]; purge("style.css"); const got = copies.join(", "); if (got !== "logo.png") throw new Error("After the purge, copies holds: " + got); return true; })()' },
      ],
      solution: `let copies = [];

function nearest(edges) {
  let best = edges[0];
  for (const edge of edges) {
    if (edge.ms < best.ms) {
      best = edge;
    }
  }
  return best.city;
}

function answer(file) {
  if (file.isPrivate) {
    return "pass";
  }
  if (copies.includes(file.name)) {
    return "hit";
  }
  copies.push(file.name);
  return "miss";
}

function purge(name) {
  copies = copies.filter((c) => c !== name);
}

console.log(nearest([{ city: "Tokyo", ms: 240 }, { city: "Paris", ms: 12 }]));
console.log(answer({ name: "logo.png", isPrivate: false }));
console.log(answer({ name: "logo.png", isPrivate: false }));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'match',
      id: 'cdn-match',
      title: 'Hit, Miss or Pass Through?',
      brief: 'Drop each request onto what the edge server does with it.',
      difficulty: 2,
      xp: 90,
      hints: ['A hit needs a fresh copy that is already at this edge server.', 'Pages marked private or no-store are never kept, so they always pass through.'],
      targets: [
        { id: 'hit', label: 'Cache hit', detail: 'Answer from the edge\'s own fresh copy' },
        { id: 'miss', label: 'Cache miss', detail: 'Fetch from the origin, then keep a copy' },
        { id: 'pass', label: 'Pass through, keep nothing', detail: 'Fetch from the origin, never store it' },
      ],
      cards: [
        { id: 'c1', label: 'The logo, asked for again today by someone in the same city', targetId: 'hit', wrongFeedback: 'Someone nearby already caused this edge to keep a fresh copy.' },
        { id: 'c2', label: 'A brand-new picture that nobody has asked for yet', targetId: 'miss', wrongFeedback: 'The edge has no copy yet, so it must fetch one. It is shared, so it keeps it afterwards.' },
        { id: 'c3', label: 'A user\'s own order history, marked private', targetId: 'pass', wrongFeedback: 'Private pages must never be kept at the edge.' },
        { id: 'c4', label: 'style.css, just after the team purged it', targetId: 'miss', wrongFeedback: 'A purge deleted the copies, so the next request must go to the origin.' },
        { id: 'c5', label: 'A popular video, already watched by many people nearby', targetId: 'hit', wrongFeedback: 'Popular shared files are almost always waiting at the edge.' },
        { id: 'c6', label: 'A bank statement page, marked no-store', targetId: 'pass', wrongFeedback: 'no-store means nobody may keep a copy, the CDN included.' },
        { id: 'c7', label: 'The first request for app.9c2d.js, a new version just released', targetId: 'miss', wrongFeedback: 'A new name has never been asked for, so no edge has a copy yet.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'cdn-check',
      title: 'Close to Everyone',
      brief: 'Decide how a CDN answers, and what it may keep.',
      difficulty: 3,
      xp: 100,
      passThreshold: 0.8,
      hints: ['A miss goes to the origin. A hit does not.', 'Anything personal must be marked private.', 'A purge reaches the CDN, but not the copies already in browsers.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'Users in Sydney and in London both visit shop.example. How does each of them reach a nearby edge server?',
          options: [
            { id: 'a', text: 'The CDN\'s DNS answers, or the internet\'s routing, lead each of them to an edge server near them' },
            { id: 'b', text: 'The origin server forwards each request to the nearest edge', feedback: 'Then every request would still travel to the origin first. That would save nothing.' },
            { id: 'c', text: 'The browser tests every server in the world and picks the fastest', feedback: 'That would take far too long. The address lookup, or the routing, does the choosing.' },
          ],
          correct: ['a'],
          explanation: 'The site\'s name points at the CDN. Often its DNS answers with an edge server close to each user. Some CDNs share one address and let the internet\'s routing pick the nearest edge.',
        },
        {
          id: 'q2', type: 'choice', style: 'concept',
          prompt: 'What is a cache miss at a CDN?',
          options: [
            { id: 'a', text: 'The edge server has no fresh copy, so it fetches the file from the origin' },
            { id: 'b', text: 'The file does not exist anywhere', feedback: 'That would be a 404. A miss only means this edge has no fresh copy yet.' },
            { id: 'c', text: 'The user\'s own browser has no copy', feedback: 'That is the browser\'s own cache. A CDN miss is about the edge server.' },
          ],
          correct: ['a'],
          explanation: 'On a miss, the edge fetches from the origin. If the file may be kept, the next request becomes a hit.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'A page shows "Hello, Priya" and her basket. Which header should the origin send with it?',
          options: [
            { id: 'a', text: 'Cache-Control: public, max-age=86400', feedback: 'Then the edge could hand Priya\'s page to the next visitor.' },
            { id: 'b', text: 'Cache-Control: private' },
            { id: 'c', text: 'No Cache-Control header at all', feedback: 'Without clear rules, some stores along the way may still keep a copy. Say plainly that it is private.' },
          ],
          correct: ['b'],
          explanation: 'private means only Priya\'s own browser may keep it. The CDN passes it through without storing it.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'You fixed a mistake in style.css, which edge servers and browsers may keep for a day. Which fix gets the new file to every user, even those whose browsers already hold the old copy?',
          options: [
            { id: 'a', text: 'Purge style.css from the CDN', feedback: 'A purge only clears the CDN. Copies already in users\' browsers stay until they go stale.' },
            { id: 'b', text: 'Give it a versioned name, like style.7e21.css, and point the pages at the new name' },
            { id: 'c', text: 'Restart the origin server', feedback: 'The edge servers still hold the old copy. Restarting the origin does not touch them.' },
            { id: 'd', text: 'Wait for users to clear their own browsers', feedback: 'The old copy is at the edge, not only in browsers. And most users never clear anything.' },
          ],
          correct: ['b'],
          explanation: 'A new name means no old copy can match, at the edge or in any browser. A purge helps too, but only clears the CDN.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept',
          prompt: 'A sudden crowd visits a shop that uses a CDN. Why does the origin server keep working?',
          options: [
            { id: 'a', text: 'Most requests are hits at the edge, so the origin only sees the few misses' },
            { id: 'b', text: 'The CDN makes the origin server\'s computer faster', feedback: 'The origin is the same computer. It simply gets far fewer requests.' },
            { id: 'c', text: 'The CDN turns most of the crowd away', feedback: 'The crowd is served, from the copies at the edge.' },
          ],
          correct: ['a'],
          explanation: 'Edge servers answer the repeated requests from their copies. The origin only handles what the edge does not have.',
        },
      ],
    },
  ],
  masteryRequires: ['cdn-match', 'cdn-check'],
};

/* ================================================================== */
/* web.websockets                                                       */
/* ================================================================== */

const websockets: Lesson = {
  estimatedMinutes: 40,
  objectives: [
    { id: 'o1', text: 'Explain why plain HTTP cannot tell a browser about news on the server.' },
    { id: 'o2', text: 'Compare polling with a WebSocket, and say what each one costs.' },
    { id: 'o3', text: 'Describe how a WebSocket starts with an HTTP request and a 101 reply.' },
    { id: 'o4', text: 'Choose a plain request, polling or a WebSocket for a feature.' },
  ],
  newTerms: [
    { term: 'polling', plain: 'Asking the server again and again, every few seconds, whether anything new has happened.' },
    { term: 'WebSocket', plain: 'A connection that stays open after it starts, so the server and the browser can both send messages at any time.', concept: 'websockets' },
    { term: 'protocol', plain: 'An agreed set of rules for how two programs talk. HTTP is one protocol. WebSocket is another.' },
    { term: 'header', plain: 'A "Name: value" line at the top of a request or response that describes the message.', concept: 'headers' },
    { term: 'GET', plain: 'The kind of request that asks to fetch something, such as a page or a file. It changes nothing on the server.', concept: 'http-methods' },
    { term: '101 Switching Protocols', plain: 'The status code a server sends to say: "agreed, from now on this connection speaks WebSocket".' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Letters, or a phone call that stays open',
      intro: 'Plain HTTP works like sending letters: every answer needs a question first. A [[WebSocket]] works like a phone call.',
      pairs: [
        { icon: '✉️', everyday: 'Posting a letter: "any news?"', idea: 'A normal request' },
        { icon: '📬', everyday: 'Checking the letterbox every five minutes', idea: '[[polling]]: asking again and again' },
        { icon: '📞', everyday: 'A phone call that stays connected', idea: 'A [[WebSocket]]: one connection that stays open' },
        { icon: '🗣️', everyday: 'Either person can speak at any moment', idea: 'The server and the browser can both send whenever they like' },
        { icon: '📵', everyday: 'The call drops in a tunnel, so you ring back', idea: 'The connection drops, so the page reconnects' },
      ],
      limits: 'A phone call costs money while it lasts. An open WebSocket costs the server a little memory for every connection, even when nobody says anything.',
    },
    {
      kind: 'text',
      heading: 'In HTTP, the server only answers',
      body: 'In plain HTTP, the client always speaks first. The server can only answer a request. It cannot start a conversation.\n\nThat is a problem for a chat app. When a friend sends you a message, the server has news for you. But it has no way to tell your browser.',
    },
    {
      kind: 'text',
      heading: 'Polling: ask again and again',
      body: 'One answer is [[polling]]. Every few seconds, the browser asks: "anything new?" Most of the time, the answer is no.\n\nPolling works, but it is wasteful. Asking every five seconds means 720 requests an hour, for every open page. And news can wait for a whole gap before the next ask collects it.',
    },
    {
      kind: 'sequence',
      heading: 'Polling every five seconds',
      intro: 'Watch how often the browser asks, and how late the news arrives.',
      lanes: [
        { id: 'browser', label: 'Browser', icon: '🖥️', sub: 'your chat page' },
        { id: 'server', label: 'Server', icon: '🗄️', sub: 'the chat service' },
      ],
      steps: [
        { from: 'browser', to: 'server', label: 'anything new?', note: 'The browser asks. Each ask is a whole new request.' },
        { from: 'server', to: 'browser', label: '200 OK: nothing', note: 'Nothing yet. The browser waits five seconds, then asks again.' },
        { from: 'browser', to: 'server', label: 'anything new?', note: 'Asked again. Still nothing. Most polling requests are wasted like this.' },
        { from: 'server', label: 'a message for you arrives', note: 'Now a friend\'s message reaches the server. It cannot tell your browser until the next ask.' },
        { from: 'browser', to: 'server', label: 'anything new?', note: 'Up to five seconds later, the browser asks again.' },
        { from: 'server', to: 'browser', label: '200 OK: 1 new message', tone: 'good', note: 'The news finally arrives, a few seconds late.' },
      ],
    },
    {
      kind: 'sequence',
      heading: 'Opening a WebSocket',
      intro: 'It starts as an ordinary HTTP request, then the connection stays open.',
      lanes: [
        { id: 'browser', label: 'Browser', icon: '🖥️', sub: 'your chat page' },
        { id: 'server', label: 'Server', icon: '🗄️', sub: 'the chat service' },
      ],
      steps: [
        { from: 'browser', to: 'server', label: 'GET /chat, Upgrade: websocket', note: 'The browser sends a normal HTTP request, with a [[header]] asking to switch to [[WebSocket]].' },
        { from: 'server', to: 'browser', label: '101 Switching Protocols', tone: 'good', note: 'The server agrees. From now on, this same connection speaks WebSocket, not HTTP.' },
        { from: 'server', to: 'browser', label: 'new message from Sam', note: 'A message arrives for you, and the server sends it at once. No request was needed.' },
        { from: 'browser', to: 'server', label: 'you: "see you at 6"', note: 'You reply. Your message travels over the same open connection.' },
        { from: 'server', to: 'browser', label: 'Sam is typing…', note: 'Small updates flow both ways, whenever either side has something to say.' },
        { from: 'browser', label: 'connection lost', tone: 'bad', note: 'Your train enters a tunnel and the connection drops. The page notices, often only when a regular ping gets no answer.' },
        { from: 'browser', to: 'server', label: 'GET /chat, Upgrade: websocket', note: 'The page opens a new WebSocket, then asks for any messages it missed.' },
      ],
    },
    {
      kind: 'trace',
      heading: 'One message, sent to everybody',
      intro: 'A model of a chat server. It keeps a list of the people whose connection is open. Here, `screen` is a list of what each person sees.',
      code: `const people = [
  { name: "Ana", screen: [] },
  { name: "Ben", screen: [] },
];
const text = "See you at 6";
for (const person of people) {
  person.screen.push(text);
  console.log(person.name + " sees: " + person.screen[0]);
}`,
      steps: [
        { line: 1, say: 'Two browsers have an open connection to the chat.', vars: { people: 'Ana, Ben' } },
        { line: 5, say: 'A message reaches the server.', vars: { people: 'Ana, Ben', text: '"See you at 6"' } },
        { line: 7, say: 'The server sends it to Ana at once. She did not have to ask.', vars: { people: 'Ana, Ben', text: '"See you at 6"', person: 'Ana' } },
        { line: 8, say: 'It is on her screen.', vars: { people: 'Ana, Ben', text: '"See you at 6"', person: 'Ana' }, out: 'Ana sees: See you at 6' },
        { line: 7, say: 'The same for Ben, over his own connection.', vars: { people: 'Ana, Ben', text: '"See you at 6"', person: 'Ben' } },
        { line: 8, say: 'Somebody whose connection dropped is not in the list, and gets nothing. That is why a page must ask for what it missed.', vars: { people: 'Ana, Ben', text: '"See you at 6"', person: 'Ben' }, out: 'Ben sees: See you at 6' },
      ],
    },
    {
      kind: 'code',
      heading: 'The upgrade, as text',
      language: 'http',
      code: 'GET /chat HTTP/1.1\nHost: chat.example\nUpgrade: websocket\nConnection: Upgrade\n\nHTTP/1.1 101 Switching Protocols\nUpgrade: websocket\nConnection: Upgrade',
      caption: 'The first two messages are ordinary HTTP. A real request and reply each carry a couple more headers, such as Sec-WebSocket-Key and Sec-WebSocket-Accept. After [[101 Switching Protocols]], the connection stays open for WebSocket messages.',
    },
    {
      kind: 'text',
      heading: 'Which one to use',
      body: '- **A plain request**: loading a page or a picture, or saving a form. Ask once, get one answer.\n- **Polling**: news is rare, and a delay is fine. For example, checking once an hour for a new version.\n- **A WebSocket**: news is frequent and must arrive at once. Chat, live scores, shared editing and games.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Connections drop',
      body: 'Phones change networks, laptops go to sleep, and trains go through tunnels. An open connection will break sooner or later. A WebSocket page must notice, reconnect, and ask for anything it missed.',
    },
    {
      kind: 'summary',
      points: [
        'In plain HTTP, only the client can start. The server can only answer.',
        'Polling asks again and again. It works, but it wastes requests and adds delay.',
        'A WebSocket starts as an HTTP request. After 101 Switching Protocols, the connection stays open.',
        'Over a WebSocket, both sides can send whenever they like.',
        'Connections drop, so reconnect and catch up. Plain requests are still best for ordinary pages.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Using a WebSocket to load ordinary pages and files.', why: 'A plain request is simpler. The browser already knows how to keep copies of files and try again.', fix: 'Use plain requests for pages and files. Save WebSockets for live, two-way updates.' },
    { mistake: 'Polling every second for news that changes once a day.', why: 'Almost every request is wasted, for the browser and for the server.', fix: 'Poll rarely, or open a WebSocket if the news must arrive at once.' },
    { mistake: 'Assuming an open connection stays open forever.', why: 'Networks change and devices sleep, so connections drop without warning.', fix: 'Watch for the connection closing, reconnect, and fetch anything that was missed.' },
  ],
  realWorld: [
    'Chat apps keep a WebSocket open for each browser tab. New messages appear the moment they are sent.',
    'Shared documents send each small edit over a WebSocket, so everyone sees changes as they are typed.',
    'Live sports pages send each goal to millions of open connections within a second.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'chat-room',
      title: 'Build a Chat Room',
      brief: 'Write a model of a chat server with open connections. People join, everybody gets each message at once, and people leave.',
      difficulty: 2,
      xp: 90,
      hints: [
        'join: `people.push({ name: name, screen: [] });`.',
        'send: go through the people. If `person.name !== from`, push `from + ": " + text` onto `person.screen`.',
        'leave: `people = people.filter((person) => person.name !== name);`. There is no `let` before it.',
      ],
      starterCode: `let people = [];   // everybody whose connection is open

// 1. join(name): a browser opened a WebSocket.
//    Add an object with two properties to people:
//    name: the name, screen: an empty list.
function join(name) {
  // your code here
}

// 2. send(from, text): somebody wrote a message.
//    Put it on the screen of everybody except the sender.
//    If Ana writes Hi, the others see "Ana: Hi".
function send(from, text) {
  // your code here
}

// 3. leave(name): the connection closed. Remove this person from people.
function leave(name) {
  // your code here
}

join("Ana");
join("Ben");
send("Ana", "Hi");
console.log(people);
`,
      tests: [
        { id: 't1', description: 'After two people join, both are in the room with an empty screen', assert: '(() => { people = []; join("Cleo"); join("Dan"); if (people.length !== 2) throw new Error("There are " + people.length + " people in the room."); if (people[0].name !== "Cleo") throw new Error("Cleo joined first, but the first name is: " + people[0].name); if (!Array.isArray(people[0].screen)) throw new Error("screen should be a list: []"); if (people[0].screen.length > 0) throw new Error("The screen is not empty at the start."); return true; })()' },
        { id: 't2', description: 'A message reaches everybody else', assert: '(() => { people = [{ name: "Ana", screen: [] }, { name: "Ben", screen: [] }, { name: "Cleo", screen: [] }]; send("Ana", "Hi"); for (const p of people.slice(1)) { if (p.screen.length !== 1) throw new Error(p.name + " sees " + p.screen.length + " messages."); if (p.screen[0] !== "Ana: Hi") throw new Error(p.name + " sees: " + p.screen[0]); } return true; })()' },
        { id: 't3', description: 'The sender does not get their own message back', assert: '(() => { people = [{ name: "Ana", screen: [] }, { name: "Ben", screen: [] }]; send("Ana", "Hi"); if (people[1].screen.length === 0) throw new Error("Ben got no message yet."); if (people[0].screen.length > 0) throw new Error("Ana sees her own message: " + people[0].screen[0]); return true; })()' },
        { id: 't4', description: 'After leave, that person is gone and the others stay', assert: '(() => { people = [{ name: "Ana", screen: [] }, { name: "Ben", screen: [] }]; leave("Ben"); const names = people.map((p) => p.name).join(", "); if (names !== "Ana") throw new Error("Ben left, but these people are in the room: " + names); return true; })()' },
      ],
      solution: `let people = [];

function join(name) {
  people.push({ name: name, screen: [] });
}

function send(from, text) {
  for (const person of people) {
    if (person.name !== from) {
      person.screen.push(from + ": " + text);
    }
  }
}

function leave(name) {
  people = people.filter((person) => person.name !== name);
}

join("Ana");
join("Ben");
send("Ana", "Hi");
console.log(people);
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'match',
      id: 'realtime-match',
      title: 'Pick the Right Connection',
      brief: 'Drop each feature onto the way it should talk to the server.',
      difficulty: 2,
      xp: 90,
      hints: ['Does the server have news to share without being asked? If it is frequent, think WebSocket.', 'If the news is rare and a delay is fine, polling is enough.'],
      targets: [
        { id: 'plain', label: 'A plain request', detail: 'Ask once, get one answer' },
        { id: 'poll', label: 'Polling', detail: 'Ask again every so often' },
        { id: 'ws', label: 'WebSocket', detail: 'One connection that stays open both ways' },
      ],
      cards: [
        { id: 'c1', label: 'Loading a product page', targetId: 'plain', wrongFeedback: 'The browser asks once and gets the page. Nothing more is needed.' },
        { id: 'c2', label: 'A chat that shows messages the moment they are sent', targetId: 'ws', wrongFeedback: 'News is frequent and must arrive at once. That needs a connection that stays open.' },
        { id: 'c3', label: 'Checking once an hour for a new app version', targetId: 'poll', wrongFeedback: 'The news is rare and a delay is fine. Asking now and then is enough.' },
        { id: 'c4', label: 'A multiplayer game sending every player\'s moves', targetId: 'ws', wrongFeedback: 'Moves flow both ways, many times a second.' },
        { id: 'c5', label: 'Uploading a profile picture', targetId: 'plain', wrongFeedback: 'One upload, one answer. A plain request does it.' },
        { id: 'c6', label: 'A shared document showing others\' edits as they type', targetId: 'ws', wrongFeedback: 'Every keystroke is news for everyone else, straight away.' },
        { id: 'c7', label: 'A weather page that refreshes every 15 minutes', targetId: 'poll', wrongFeedback: 'A regular, slow refresh is exactly what polling is for.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'websockets-check',
      title: 'Live and Two-Way',
      brief: 'Reason about polling, WebSockets and dropped connections.',
      difficulty: 3,
      xp: 100,
      passThreshold: 0.8,
      hints: ['In HTTP, the server can only answer.', '101 means the switch to WebSocket was accepted.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'concept',
          prompt: 'Why can\'t a server use plain HTTP to tell your browser about a new message?',
          options: [
            { id: 'a', text: 'In HTTP, the server can only answer requests. It cannot start a conversation.' },
            { id: 'b', text: 'HTTP is too slow to carry text.', feedback: 'HTTP carries text quickly. The problem is who is allowed to speak first.' },
            { id: 'c', text: 'Messages are too private to send over HTTP.', feedback: 'Privacy is a separate question. The problem is who speaks first.' },
          ],
          correct: ['a'],
          explanation: 'HTTP is question and answer, and the client always asks. Without a request, the server has nothing to answer.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'What does this response mean?',
          code: 'HTTP/1.1 101 Switching Protocols\nUpgrade: websocket\nConnection: Upgrade',
          codeLanguage: 'http',
          options: [
            { id: 'a', text: 'The server agrees: this connection now stays open for WebSocket messages.' },
            { id: 'b', text: 'The request failed and must be sent again.', feedback: '101 is not a failure. It means the switch was accepted.' },
            { id: 'c', text: 'The page has moved to a new address.', feedback: 'That would be a 3xx code. 101 is about switching the connection to WebSocket.' },
          ],
          correct: ['a'],
          explanation: 'After 101 Switching Protocols, the same connection carries WebSocket messages in both directions.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'A page polls every 5 seconds. A message reaches the server just after a poll. About how long until the browser sees it?',
          options: [
            { id: 'a', text: 'Up to about 5 seconds' },
            { id: 'b', text: 'Straight away', feedback: 'With polling, the server has to wait for the next ask.' },
            { id: 'c', text: 'Never', feedback: 'The next poll collects it. It is just late.' },
          ],
          correct: ['a'],
          explanation: 'The message waits on the server until the browser asks again. That delay is the cost of polling.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept',
          prompt: 'Select ALL the features that are best built with a WebSocket.',
          options: [
            { id: 'a', text: 'Live chat' },
            { id: 'b', text: 'A multiplayer game' },
            { id: 'c', text: 'Showing a blog post', feedback: 'A blog post is loaded once. A plain request is simpler.' },
            { id: 'd', text: 'Downloading a picture', feedback: 'One file, one answer. That is a plain request.' },
            { id: 'e', text: 'Seeing a co-writer\'s typing as it happens' },
          ],
          correct: ['a', 'b', 'e'],
          explanation: 'WebSockets suit frequent news that must arrive at once, in both directions.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'A chat page\'s WebSocket closes when the laptop wakes from sleep. What should the page do?',
          options: [
            { id: 'a', text: 'Open a new WebSocket, then ask for any messages it missed' },
            { id: 'b', text: 'Nothing: the old connection will come back by itself', feedback: 'A closed connection stays closed. The page has to open a new one.' },
            { id: 'c', text: 'Reload the whole page every second from now on', feedback: 'That is very heavy polling. Reconnecting is lighter and faster.' },
          ],
          correct: ['a'],
          explanation: 'Connections drop. A good page reconnects, then catches up on anything sent while it was away.',
        },
      ],
    },
  ],
  masteryRequires: ['realtime-match', 'websockets-check'],
};

/** How the Web Works lessons, keyed by topic id. */
export const webPerformanceLessons: Record<TopicId, Lesson> = {
  'web.browser-networking': browserNetworking,
  'web.caching': caching,
  'web.cdn': cdn,
  'web.websockets': websockets,
};
