import type { Lesson, TopicId } from '../types';

/**
 * Lessons for: real.duplicate-submissions, real.network-interruptions, real.slow-apis, real.retry-logic, real.invalid-tokens, real.permission-violations, real.stale-data.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). Each
 * lesson only uses ideas from its own topic and its prerequisites; `npm test`
 * checks this, and runs every trace and code lab.
 *
 * The Real-World module is incident-based (see real-world.ts): each lesson
 * starts from a realistic incident, and its main practice is a debug activity
 * whose evidence is the exact output of the buggy code.
 */

/* ================================================================== */
/* real.duplicate-submissions                                           */
/* ================================================================== */

const DUP_HARNESS = `
// The incident, replayed. Leave these lines as they are.
function send(at, req) {
  const res = placeOrder(req);
  console.log(at + " POST /orders user=" + req.userId + " key=" + req.headers["idempotency-key"] + " -> " + res.status + " order=" + ((res.body && res.body.orderId) || "-"));
}
send("10:02:11.204", { userId: 7, headers: { "idempotency-key": "k-7f3a" }, body: { cartId: "c-88", total: 4999 } });
send("10:02:11.611", { userId: 7, headers: { "idempotency-key": "k-7f3a" }, body: { cartId: "c-88", total: 4999 } });
send("10:05:40.020", { userId: 12, headers: {}, body: { cartId: "c-91", total: 1250 } });
send("10:05:52.301", { userId: 12, headers: {}, body: { cartId: "c-91", total: 1250 } });
console.log("orders created:", orders.length);
`;

const duplicateSubmissions: Lesson = {
  estimatedMinutes: 35,
  objectives: [
    { id: 'o1', text: 'Name four ways one click can reach the server as two requests.' },
    { id: 'o2', text: 'Explain how an idempotency key lets the server spot a repeat and send back the first answer.' },
    { id: 'o3', text: 'Fix an order route that charges twice for the same key.' },
    { id: 'o4', text: 'Choose the right layer of defence: a disabled button, a key, a unique rule in the database, or a redirect after a form.' },
  ],
  newTerms: [
    { term: 'duplicate submission', plain: 'One action by a person, such as "Place order", that reaches the server more than once and gets done more than once.' },
    { term: 'idempotency key', plain: 'A unique id the client sends with a request, so the server can spot a repeat and not do the work twice.', concept: 'idempotency-key' },
    { term: 'header', plain: 'A "name: value" line at the top of a request or response that describes the message, such as Idempotency-Key: k-7f3a.', concept: 'headers' },
    { term: 'UUID', plain: 'A long random id, such as 3f2a9c1e-7b4d-4e8a-9c1f-2d6b8e0a5c13. Two made separately are, in practice, never the same.' },
    { term: 'database', plain: 'A program that stores an app\'s data safely, so it can be found again later. You will meet databases properly in their own module.', concept: 'database' },
    { term: 'unique constraint', plain: 'A rule the database itself checks: no two rows may have the same value in a column. A second one is refused.', concept: 'db-constraints' },
    { term: 'Post/Redirect/Get', plain: 'A pattern for web forms. The server answers a form POST with a redirect to a normal page, so reloading that page only repeats a harmless GET.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Paying with a numbered slip',
      intro: 'Picture paying a bill at a bank counter. Each bill comes with a slip that has its own reference number printed on it.',
      pairs: [
        { icon: '🧾', everyday: 'The reference number printed on the payment slip', idea: 'The [[idempotency key]] the client sends with the request' },
        { icon: '📒', everyday: 'The clerk\'s book of slips already paid', idea: 'The server\'s store of keys, each with the answer it sent' },
        { icon: '🔁', everyday: 'You come back with the same slip, unsure if it went through', idea: 'A retry that carries the same key' },
        { icon: '📄', everyday: 'The clerk hands you a copy of the first receipt, and takes no money', idea: 'The server sends back the saved answer. No second order, no second charge.' },
        { icon: '🆕', everyday: 'A new bill comes with a new slip', idea: 'A new action, such as a second purchase, gets a new key' },
      ],
      limits: 'A clerk might remember your face. A server only knows the key, so a client that makes a new key for each retry gets no protection at all. And two copies can reach the server at the very same moment, which a single clerk never sees.',
    },
    {
      kind: 'text',
      heading: 'The incident',
      body: 'A shop gets angry emails on a Monday morning. Some customers were charged twice for one order. A few have two identical parcels on the way.\n\nNobody clicked "Place order" twice on purpose. Yet the server created two orders, and charged the card for both. This is a [[duplicate submission]].',
    },
    {
      kind: 'steps',
      heading: 'Four ways one click becomes two requests',
      steps: [
        { title: 'A double click', detail: 'Nothing seems to happen after the first click, so the person clicks again. Two POST requests leave the browser.' },
        { title: 'A lost answer, then a retry', detail: 'The order worked, but the answer was lost on a bad connection. The app waited, gave up and sent the request again.' },
        { title: 'Back or reload after a form', detail: 'The browser offers to send the form again. The person says yes, and the POST is repeated.' },
        { title: 'Retries by software in between', detail: 'Some apps, libraries and network programs resend a request on their own when the connection drops.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Why POST is the danger',
      body: 'You met idempotency in the REST lesson. GET, PUT and DELETE are idempotent: doing them twice has the same effect as once. POST is not. Two POSTs to /orders make two orders.\n\nThe second case above is the hardest one. The client cannot know whether the first request worked. Sending it again might fix a real failure, or it might charge the customer twice.',
    },
    {
      kind: 'sequence',
      heading: 'A lost answer, without and with a key',
      intro: 'A phone on a weak signal places an order. Watch the answer get lost, first with no key, then with one.',
      lanes: [
        { id: 'app', label: 'Shop app', icon: '📱', sub: 'on a weak signal' },
        { id: 'api', label: 'Orders server', icon: '🗄️', sub: 'POST /orders' },
      ],
      steps: [
        { from: 'app', to: 'api', label: 'POST /orders', note: 'The customer taps "Place order" once.' },
        { from: 'api', label: 'Order 501, card charged', note: 'The server does all the work. The order is real.' },
        { from: 'api', to: 'app', label: '201 Created (lost)', note: 'The signal drops. The answer never reaches the phone.', tone: 'bad' },
        { from: 'app', to: 'api', label: 'POST /orders (retry)', note: 'After 10 seconds the app gives up waiting and sends the same order again.' },
        { from: 'api', to: 'app', label: '201 Created: order 502', note: 'A second order, and a second charge.', tone: 'bad' },
        { from: 'app', to: 'api', label: 'POST /orders, Idempotency-Key: k-7f3a', note: 'Now the app makes a key once, for this one purchase, and sends it as a [[header]].' },
        { from: 'api', label: 'Order 501, saves k-7f3a', note: 'The server does the work, then saves the key together with its answer.' },
        { from: 'app', to: 'api', label: 'Retry, same key k-7f3a', note: 'The answer was lost again, so the app retries. It sends the same key.' },
        { from: 'api', to: 'app', label: '201 Created: order 501', note: 'The server finds k-7f3a and sends back the saved answer. One order, one charge.', tone: 'good' },
      ],
    },
    {
      kind: 'text',
      heading: 'How an idempotency key works',
      body: 'The client makes an [[idempotency key]] when the person starts one action, such as opening the checkout. A random [[UUID]] works well. It sends the key in an `Idempotency-Key` header with the POST, and with every retry of that same POST.\n\nThe server keeps a store: key → the answer it sent. When a request arrives, it looks the key up first:\n\n- **New key:** do the work, then save the key with the answer.\n- **Known key:** do nothing new. Send back the saved answer.\n\nTwo more rules matter. Store keys **per user**, so one person\'s key can never fetch another person\'s answer. And keep them for a limited time, such as 24 hours, then delete them.',
    },
    {
      kind: 'trace',
      heading: 'A key store in seven lines',
      intro: 'A small model in plain JavaScript. `saved` is the key store. Watch what happens when the same key arrives twice.',
      code: 'const saved = {};\nlet nextId = 501;\nfunction placeOrder(key) {\n  if (saved[key] !== undefined) return saved[key];\n  saved[key] = { status: 201, orderId: nextId };\n  nextId = nextId + 1;\n  return saved[key];\n}\nconsole.log(placeOrder("k-7f3a").orderId);\nconsole.log(placeOrder("k-7f3a").orderId);\nconsole.log(placeOrder("k-91bc").orderId);',
      steps: [
        { line: 1, say: 'The key store starts empty.', vars: { saved: '{}' } },
        { line: 2, say: 'The next order will get id 501.', vars: { saved: '{}', nextId: '501' } },
        { line: 9, say: 'The first request arrives with key "k-7f3a".', vars: { saved: '{}', nextId: '501' } },
        { line: 4, say: 'The key is not in the store yet, so the work goes ahead.', vars: { saved: '{}', nextId: '501' } },
        { line: 5, say: 'Order 501 is made, and the answer is saved under the key.', vars: { saved: '{ "k-7f3a": { status: 201, orderId: 501 } }', nextId: '501' } },
        { line: 6, say: 'The id counter moves on.', vars: { saved: '{ "k-7f3a": { status: 201, orderId: 501 } }', nextId: '502' } },
        { line: 9, say: 'The answer goes back: order 501.', vars: { saved: '{ "k-7f3a": { status: 201, orderId: 501 } }', nextId: '502' }, out: '501' },
        { line: 10, say: 'A retry arrives with the same key.', vars: { saved: '{ "k-7f3a": { status: 201, orderId: 501 } }', nextId: '502' } },
        { line: 4, say: 'The key is found. The saved answer goes straight back. No new order is made.', vars: { saved: '{ "k-7f3a": { status: 201, orderId: 501 } }', nextId: '502' } },
        { line: 10, say: 'The retry gets the same answer: order 501.', vars: { saved: '{ "k-7f3a": { status: 201, orderId: 501 } }', nextId: '502' }, out: '501' },
        { line: 11, say: 'A different key means a different purchase.', vars: { saved: '{ "k-7f3a": { … } }', nextId: '502' } },
        { line: 5, say: 'The key is new, so order 502 is made and saved.', vars: { saved: '{ "k-7f3a": { … }, "k-91bc": { status: 201, orderId: 502 } }', nextId: '502' } },
        { line: 6, say: 'The counter moves on again.', vars: { saved: '{ "k-7f3a": { … }, "k-91bc": { status: 201, orderId: 502 } }', nextId: '503' } },
        { line: 11, say: 'Order 502 is printed.', vars: { saved: '{ "k-7f3a": { … }, "k-91bc": { status: 201, orderId: 502 } }', nextId: '503' }, out: '502' },
      ],
    },
    {
      kind: 'steps',
      heading: 'Defence in layers',
      steps: [
        { title: '1. Disable the button while sending', detail: 'Grey out "Place order" until the answer arrives, and show that it is working. This stops most double clicks. It does nothing for retries, a second tab or a script, so it is only a comfort for people.' },
        { title: '2. An idempotency key on every POST that matters', detail: 'Orders, payments and messages carry a key. The server sends back the saved answer for a repeat. This is the main fix.' },
        { title: '3. A unique constraint in the database', detail: 'A last safety net. For example, allow only one order per cart id. If a bug lets a second order through, the [[database]] refuses to store it.' },
        { title: '4. Post/Redirect/Get for web forms', detail: 'After a form POST, the server answers 303 See Other with a Location such as /orders/501. The browser loads that page with GET. Reloading it repeats the GET, not the order.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Two copies at the same moment',
      body: 'A double click can send two requests only milliseconds apart. Both may look up the key before either has saved it. Both see "new key", and both do the work.\n\nSo a careful server records the key as "in progress" **before** it starts the work, in a way that only one request can win. A request that finds a key still in progress gets an answer such as 409 Conflict, and the client tries again a moment later. The [[unique constraint]] is the backstop if this ever goes wrong.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'One key per action, not one per request',
      body: 'The most common mistake is making a fresh key every time the request is sent. Then every retry looks like a new purchase, and the key protects nothing.\n\nMake the key once, when the action starts, and keep it until that action has a final answer. Reuse it for every retry.',
    },
    {
      kind: 'summary',
      points: [
        'Double clicks, lost answers, reloads and automatic retries can all send one POST twice.',
        'The client makes one idempotency key per action, and sends it with the request and every retry.',
        'The server stores key → answer, per user, for a limited time. A known key gets the saved answer back, and no new work.',
        'A disabled button helps people, but only the server can really stop duplicates.',
        'Add a unique constraint as a safety net, and use Post/Redirect/Get after web forms.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Making a new key inside the function that sends, so each retry has a different key.', why: 'The server sees a new key every time, so every retry becomes a new order.', fix: 'Make the key once, when the person starts the action, and pass the same key to every retry.' },
    { mistake: 'Storing keys without the user, as one big list shared by everybody.', why: 'Another user who sends the same key would get the first user\'s saved answer, order details included.', fix: 'Store the key together with the user id, such as "7:k-7f3a".' },
    { mistake: 'Relying on a disabled button alone.', why: 'It cannot stop a retry after a lost answer, a second tab, or a script that calls the server directly.', fix: 'Keep the button, but also check an idempotency key on the server.' },
  ],
  realWorld: [
    'Payment providers such as Stripe accept an Idempotency-Key header on POST requests. They keep each key for at least 24 hours.',
    'After checkout, most shops send you to an order page such as /orders/501. Reloading it shows the order again instead of placing a new one.',
    'A draft internet standard describes the Idempotency-Key header, so different services can treat keys the same way.',
  ],
  activities: [
    {
      kind: 'debug',
      id: 'fix-double-orders',
      title: 'The Double Charge',
      brief: 'Customers are charged twice even though the app sends an idempotency key. Read the ticket and the log, then fix `placeOrder` so every test passes.',
      difficulty: 3,
      xp: 170,
      hints: [
        'Compare the line that looks a key up with the line that saves it. Do they use the same name?',
        'User 12\'s requests have no key at all. What should the server answer when the key is missing? The ticket says.',
        'To spot a key reused for a different cart, save the cartId and total next to the answer, and compare them when the key comes back.',
        'One shape: if (!key) return { status: 400, body: {...} }. Then look up savedResults[storeKey], and always save under storeKey.',
      ],
      ticket: {
        title: 'PAY-219: Customers charged twice for one order',
        reporter: 'Customer support',
        severity: 'critical',
        body: 'Since Friday, 37 customers were charged twice. The web app sends an Idempotency-Key header, so repeats should be harmless. The old phone app sends no key at all. It must now get 400 Bad Request, so it cannot create orders we cannot protect. If a key comes back with a different cart or total, refuse it with 422 and create nothing.',
      },
      evidence: [
        {
          label: 'orders server output, Monday',
          content: '10:02:11.204 POST /orders user=7 key=k-7f3a -> 201 order=501\n10:02:11.611 POST /orders user=7 key=k-7f3a -> 201 order=502\n10:05:40.020 POST /orders user=12 key=undefined -> 201 order=503\n10:05:52.301 POST /orders user=12 key=undefined -> 201 order=504\norders created: 4',
        },
        {
          label: 'Note from the web team',
          content: 'User 7 double-clicked. Both requests carry the same key, k-7f3a, as they should.\nUser 12 used the old phone app. It gave up after 12 seconds and sent the order again.',
        },
      ],
      buggyCode: `// A small model of POST /orders. A real server would keep these in a database.
const orders = [];             // every order that was created (and charged)
const savedResults = {};       // idempotency key -> the answer we sent the first time
let nextOrderId = 501;

// req: { userId, headers: { "idempotency-key": "..." }, body: { cartId, total } }
function placeOrder(req) {
  const key = req.headers["idempotency-key"];
  const storeKey = req.userId + ":" + key;

  // Seen this key before? Send back the first answer again.
  if (savedResults[storeKey] !== undefined) {
    return savedResults[storeKey];
  }

  const order = { id: nextOrderId, userId: req.userId, cartId: req.body.cartId, total: req.body.total };
  nextOrderId = nextOrderId + 1;
  orders.push(order); // the card is charged here
  const result = { status: 201, body: { orderId: order.id } };
  savedResults[key] = result;
  return result;
}
${DUP_HARNESS}`,
      tests: [
        { id: 't1', description: 'The same key twice from one user makes one order, and both answers name it', assert: '(() => { const before = orders.length; const a = placeOrder({ userId: 3, headers: { "idempotency-key": "t1-key" }, body: { cartId: "c-1", total: 100 } }); const b = placeOrder({ userId: 3, headers: { "idempotency-key": "t1-key" }, body: { cartId: "c-1", total: 100 } }); return orders.length === before + 1 && a.status === 201 && b.status === 201 && a.body.orderId === b.body.orderId; })()' },
        { id: 't2', description: 'Two different keys make two orders', assert: '(() => { const before = orders.length; placeOrder({ userId: 3, headers: { "idempotency-key": "t2-a" }, body: { cartId: "c-2", total: 100 } }); placeOrder({ userId: 3, headers: { "idempotency-key": "t2-b" }, body: { cartId: "c-3", total: 100 } }); return orders.length === before + 2; })()' },
        { id: 't3', description: 'Two users who send the same key each get their own order', assert: '(() => { const a = placeOrder({ userId: 21, headers: { "idempotency-key": "same" }, body: { cartId: "c-4", total: 100 } }); const b = placeOrder({ userId: 22, headers: { "idempotency-key": "same" }, body: { cartId: "c-4", total: 100 } }); return a.status === 201 && b.status === 201 && a.body.orderId !== b.body.orderId; })()' },
        { id: 't4', description: 'A request with no key gets 400, and no order is made', assert: '(() => { const before = orders.length; const r = placeOrder({ userId: 12, headers: {}, body: { cartId: "c-5", total: 100 } }); return r.status === 400 && orders.length === before; })()' },
        { id: 't5', description: 'A known key sent with a different total gets 422, and no order is made', assert: '(() => { placeOrder({ userId: 4, headers: { "idempotency-key": "t5-key" }, body: { cartId: "c-6", total: 100 } }); const before = orders.length; const r = placeOrder({ userId: 4, headers: { "idempotency-key": "t5-key" }, body: { cartId: "c-6", total: 9999 } }); return r.status === 422 && orders.length === before; })()' },
        { id: 't6', description: 'The replayed incident creates just one order', assert: 'orders.filter((o) => o.cartId === "c-88" || o.cartId === "c-91").length === 1' },
      ],
      rootCause: 'There were two bugs.\n\n**The key was saved under the wrong name.** The lookup used `storeKey`, such as "7:k-7f3a". The save used the bare `key`, "k-7f3a". So the lookup never found anything, and every repeat made a new order.\n\n**A missing key was allowed.** Requests from the old phone app had no key. They went straight through, so its automatic retry made a second order. The fix refuses them with 400. It also saves the cart and total with each answer, so a reused key with different contents gets 422.',
      solution: `// A small model of POST /orders. A real server would keep these in a database.
const orders = [];             // every order that was created (and charged)
const savedResults = {};       // "userId:key" -> { cartId, total, result }
let nextOrderId = 501;

// req: { userId, headers: { "idempotency-key": "..." }, body: { cartId, total } }
function placeOrder(req) {
  const key = req.headers["idempotency-key"];
  if (!key) {
    return { status: 400, body: { error: "Idempotency-Key header is required" } };
  }
  const storeKey = req.userId + ":" + key; // keys are kept per user

  const saved = savedResults[storeKey];
  if (saved !== undefined) {
    if (saved.cartId !== req.body.cartId || saved.total !== req.body.total) {
      return { status: 422, body: { error: "This key was used for a different order" } };
    }
    return saved.result; // a repeat: send the first answer again
  }

  const order = { id: nextOrderId, userId: req.userId, cartId: req.body.cartId, total: req.body.total };
  nextOrderId = nextOrderId + 1;
  orders.push(order); // the card is charged here
  const result = { status: 201, body: { orderId: order.id } };
  savedResults[storeKey] = { cartId: req.body.cartId, total: req.body.total, result: result };
  return result;
}
${DUP_HARNESS}`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'duplicates-check',
      title: 'Charge Once',
      brief: 'Show that you can spot where duplicates come from, and which defence stops each one.',
      difficulty: 3,
      xp: 120,
      passThreshold: 0.8,
      hints: ['Ask: does the server know this is a repeat?', 'A key only helps if every retry carries the same one.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'An app sends POST /orders with no key. The order is made, but the answer is lost. After 10 seconds the app sends the same POST again. What happens?',
          options: [
            { id: 'a', text: 'The server makes a second order, because it cannot tell the retry from a new purchase.' },
            { id: 'b', text: 'The server notices that the cart is the same and ignores the retry.', feedback: 'Nothing in the request says it is a repeat. A person may really buy the same cart twice.' },
            { id: 'c', text: 'The second request fails, because the first one is still open.', feedback: 'The first request has already finished on the server. Only its answer was lost.' },
          ],
          correct: ['a'],
          explanation: 'POST is not idempotent. Without a key, the server has no way to know the second request is a retry.',
        },
        {
          id: 'q2', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? Write each printed line, separated by a space.',
          code: 'const saved = {};\nlet count = 0;\nfunction place(key) {\n  if (saved[key] !== undefined) return saved[key];\n  count = count + 1;\n  saved[key] = "order " + count;\n  return saved[key];\n}\nconsole.log(place("a"));\nconsole.log(place("a"));\nconsole.log(place("b"));',
          accept: ['order 1 order 1 order 2'],
          explanation: 'The second call finds "a" in the store and sends back the saved answer. Only "b" makes a new order.',
        },
        {
          id: 'q3', type: 'choice', style: 'concept',
          prompt: 'The team disables the "Place order" button while the request is on its way. Which duplicate does that NOT stop?',
          options: [
            { id: 'a', text: 'The app retrying by itself after the answer was lost' },
            { id: 'b', text: 'A quick double click on the button', feedback: 'That is exactly what a disabled button stops.' },
          ],
          correct: ['a'],
          explanation: 'The button only controls clicks. Retries, second tabs and scripts never touch it, so the server needs its own check.',
        },
        {
          id: 'q4', type: 'choice', style: 'code-reading',
          prompt: 'The app retries failed orders with this code. What is wrong?',
          code: 'function sendOrder(cart) {\n  const key = crypto.randomUUID();\n  return postOrder(cart, { "Idempotency-Key": key });\n}\n// on a lost answer, the app calls sendOrder(cart) again',
          options: [
            { id: 'a', text: 'Each call makes a new key, so every retry looks like a new purchase.' },
            { id: 'b', text: 'crypto.randomUUID() makes keys that are too easy to guess.', feedback: 'UUIDs are long and random. The problem is when the key is made, not how.' },
            { id: 'c', text: 'Nothing. A key is sent with every request.', feedback: 'A key is sent, but it changes every time. The server can only spot a repeat if the key is the same.' },
          ],
          correct: ['a'],
          explanation: 'Make the key once, when the person starts the purchase. Pass that same key to every retry.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'The server stores keys in one list for all users. Ada sends key "abc" and orders a lamp. Later, Bo happens to send key "abc" too. What goes wrong?',
          options: [
            { id: 'a', text: 'Bo gets Ada\'s saved answer, with her order details, and his own order is never made.' },
            { id: 'b', text: 'Nothing, because the two orders are for different people.', feedback: 'The store only looks at the key. It never checks whose key it is.' },
            { id: 'c', text: 'Both orders are charged to Ada.', feedback: 'No new order is made at all. The saved answer is simply sent back.' },
          ],
          correct: ['a'],
          explanation: 'Store keys per user, such as "7:abc". Then one person\'s key can never reach another person\'s answer.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept',
          prompt: 'Select ALL the defences that really help against duplicate orders.',
          options: [
            { id: 'a', text: 'An idempotency key checked by the server' },
            { id: 'b', text: 'A unique constraint, such as one order per cart id' },
            { id: 'c', text: 'Post/Redirect/Get after the checkout form' },
            { id: 'd', text: 'Disabling the button while the request is on its way' },
            { id: 'e', text: 'Asking customers not to click twice', feedback: 'Asking nicely changes nothing in the system. Retries, reloads and second tabs happen anyway, and people still double-click by accident.' },
          ],
          correct: ['a', 'b', 'c', 'd'],
          explanation: 'Each layer stops a different cause. The key and the unique constraint are the ones that protect the server itself.',
        },
      ],
    },
  ],
  masteryRequires: ['fix-double-orders', 'duplicates-check'],
};

/* ================================================================== */
/* real.network-interruptions                                           */
/* ================================================================== */

const NET_MODEL = `// A small model of the notes app's Save button. Each phone has its own screen.
// screen: { status, draft }. status is what the button area shows.

// Four fake networks. Each works like fetch, and takes (url, options).
function tunnelFetch(url, options) {
  return new Promise(() => {}); // in a tunnel: no answer ever arrives
}
function goodFetch(url, options) {
  return new Promise((resolve) => setTimeout(() => resolve({ ok: true, status: 201 }), 100));
}
function busyServerFetch(url, options) {
  return new Promise((resolve) => setTimeout(() => resolve({ ok: false, status: 503 }), 100));
}
function offlineFetch(url, options) {
  return new Promise((resolve, reject) => setTimeout(() => reject(new TypeError("Failed to fetch")), 50));
}
`;

const NET_HARNESS = `
// Four phones press Save. Leave these lines as they are.
const train = { status: "idle", draft: "" };
const home = { status: "idle", draft: "" };
const busy = { status: "idle", draft: "" };
const plane = { status: "idle", draft: "" };
save(tunnelFetch, "Call the plumber", train);
save(goodFetch, "Buy milk", home);
save(busyServerFetch, "Book flights", busy);
save(offlineFetch, "Pay rent", plane);
setTimeout(() => {
  console.log("after 0.8 s:");
  console.log("train:", train.status, "| draft:", "[" + train.draft + "]");
  console.log("home:", home.status, "| draft:", "[" + home.draft + "]");
  console.log("busy:", busy.status, "| draft:", "[" + busy.draft + "]");
  console.log("plane:", plane.status, "| draft:", "[" + plane.draft + "]");
}, 800);
`;

const networkInterruptions: Lesson = {
  estimatedMinutes: 35,
  objectives: [
    { id: 'o1', text: 'Explain why a fetch on a bad connection can wait for minutes, and leave a spinner turning.' },
    { id: 'o2', text: 'Add a time limit to a request, with `AbortSignal.timeout` or with `Promise.race` and a timer.' },
    { id: 'o3', text: 'Tell apart four failures: a timeout, no connection, a server error and a cancel by the user.' },
    { id: 'o4', text: 'Fix a save flow so the person never loses what they typed.' },
  ],
  newTerms: [
    { term: 'API', plain: 'The set of requests a server agrees to answer, and how to ask for them. For example: send a note to /api/notes to save it.', concept: 'api' },
    { term: 'status code', plain: 'A three-digit number in every response that says how it went. 200 means OK, 404 means "not found", 500 and 503 mean the server failed.', concept: 'status-codes' },
    { term: 'POST', plain: 'The kind of request that sends new data for the server to store, such as a new note. GET, its partner, only reads.', concept: 'http-methods' },
    { term: 'timeout', plain: 'A time limit. If no answer arrives before it runs out, you stop waiting and treat the request as failed.' },
    { term: 'Promise.race', plain: '`Promise.race([a, b])` gives back a promise that settles the same way as whichever of a and b settles first.' },
    { term: 'navigator.onLine', plain: 'A true or false value in the browser. false means the device has no network at all. true only means it has some network.' },
    { term: 'event listener', plain: 'A function the browser runs when something happens, such as the device going offline. You attach it with `addEventListener`.', concept: 'events' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Calling a friend who is on a train',
      intro: 'You phone a friend on a train. Mid-sentence, the line goes quiet. Did they hear you? Are they still there? You cannot tell.',
      pairs: [
        { icon: '📞', everyday: 'Saying "Hello? Hello?" into a silent line', idea: 'A fetch that is still waiting, with no answer and no error' },
        { icon: '⏱️', everyday: 'Deciding to hang up after 10 seconds of silence', idea: 'A [[timeout]]: stop waiting after a fixed time' },
        { icon: '📵', everyday: 'Your own phone shows "No signal"', idea: 'Offline: the request cannot even leave the device' },
        { icon: '🙉', everyday: 'Your friend answers, "Sorry, I can\'t talk now"', idea: 'A server error: an answer arrived, with a [[status code]] such as 503' },
        { icon: '📝', everyday: 'You keep your notes of what you wanted to say, and call again later', idea: 'Keep what the person typed, and offer "Try again"' },
      ],
      limits: 'Hanging up does not unsay your words. Your friend may have heard everything. A timed-out request may also have reached the server and been saved.',
    },
    {
      kind: 'text',
      heading: 'The incident',
      body: 'A notes app gets one-star reviews from commuters. "I pressed Save on the train. The spinner turned forever. When I gave up and reloaded, my note was gone."\n\nNobody in the office can reproduce it. On office Wi-Fi, every save takes a fraction of a second. The bug only shows on a weak, patchy connection.',
    },
    {
      kind: 'text',
      heading: 'fetch has no time limit of its own',
      body: 'You learned that fetch rejects only when no answer arrives at all. But when does it decide that no answer is coming? Often, not for a long time.\n\nfetch has no timeout setting of its own. On a connection that silently stops passing data, the browser can keep waiting for minutes. How long depends on the browser and the network. Meanwhile your `await` waits too, so the status stays "saving", and the spinner never stops.\n\nSo every request in a real app needs a time limit that **you** choose.',
    },
    {
      kind: 'code',
      heading: 'A save with a time limit',
      language: 'js',
      code: 'async function saveNote(text) {\n  try {\n    const response = await fetch("/api/notes", {\n      method: "POST",\n      body: text,\n      signal: AbortSignal.timeout(10000), // give up after 10 seconds\n    });\n    if (!response.ok) return "server-error"; // an answer, but a failure\n    return "saved";\n  } catch (error) {\n    if (error.name === "TimeoutError") return "timeout"; // our limit ran out\n    if (error.name === "AbortError") return "cancelled"; // we cancelled on purpose\n    return "offline"; // no answer at all\n  }\n}',
      caption: '`AbortSignal.timeout(ms)` gives a signal that cancels the request after ms milliseconds. It works in all current browsers. When it fires, fetch rejects with an error named "TimeoutError". A cancel through `AbortController` gives "AbortError" instead.',
    },
    {
      kind: 'text',
      heading: 'Building a time limit yourself',
      body: 'Sometimes you wait for something that takes no signal. Then you can build the limit yourself, with [[Promise.race]] and setTimeout.\n\nRace the real work against a timer that rejects after a few seconds. Whichever settles first decides the result. If the work wins, you get its value. If the timer wins, you get the timeout error.',
    },
    {
      kind: 'trace',
      heading: 'The timer wins the race',
      intro: '`wait` stands in for a slow request: it answers after 3 seconds. `timeout` rejects after 1 second. Watch which one wins.',
      code: 'function wait(ms, value) {\n  return new Promise((resolve) => setTimeout(() => resolve(value), ms));\n}\nfunction timeout(ms) {\n  return new Promise((resolve, reject) => {\n    setTimeout(() => reject(new Error("no answer after " + ms + " ms")), ms);\n  });\n}\nasync function load() {\n  try {\n    const answer = await Promise.race([wait(3000, "the note"), timeout(1000)]);\n    console.log("got:", answer);\n  } catch (error) {\n    console.log("gave up:", error.message);\n  }\n}\nload();',
      steps: [
        { line: 17, say: 'load starts.' },
        { line: 11, say: 'Two promises start racing. The "request" will take 3000 ms. The timer is set for 1000 ms. load waits at await.' },
        { line: 6, say: 'At 1000 ms the timer fires first. Its promise is rejected.' },
        { line: 11, say: 'The race settles the way the first one did: rejected. So the await throws, and the rest of the try block is skipped.' },
        { line: 14, say: 'The catch block runs. The app can now show "No answer" instead of spinning.', out: 'gave up: no answer after 1000 ms' },
        { line: 2, say: 'At 3000 ms the slow answer finally arrives. The race is already over, so nobody uses it.' },
      ],
    },
    {
      kind: 'steps',
      heading: 'Four failures, four different messages',
      steps: [
        { title: 'Timeout', detail: 'Your limit ran out. The request may or may not have reached the server. Say "No answer yet. Your note is kept. Try again."' },
        { title: 'Offline', detail: 'fetch rejected because no connection could be made, usually with a TypeError. Say "You are offline. We will save when you are back."' },
        { title: 'Server error', detail: 'An answer arrived, but `response.ok` is false, such as 503. The network is fine; the server is not. Say "Our server had a problem."' },
        { title: 'Cancelled by the user', detail: 'Your own code called abort, perhaps because the person left the page. Show nothing at all.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Is the device online?',
      body: '[[navigator.onLine]] gives a hint. When it is false, the device really has no network. When it is true, the device only has some network. It may be hotel Wi-Fi with no internet behind it.\n\nThe browser also tells you when this changes. An [[event listener]] for "offline" or "online" on `window` runs at that moment. Use "online" as a good time to retry waiting saves. Never use `navigator.onLine === true` as proof that a request will work.',
    },
    {
      kind: 'code',
      heading: 'React to the network coming back',
      language: 'js',
      code: 'window.addEventListener("offline", () => {\n  showBanner("You are offline. Changes are kept on this device.");\n});\nwindow.addEventListener("online", () => {\n  hideBanner();\n  sendWaitingNotes(); // try the saves that could not go through\n});',
      caption: '`showBanner`, `hideBanner` and `sendWaitingNotes` stand for your own functions. Waiting notes are kept in a list until they are confirmed.',
    },
    {
      kind: 'sequence',
      heading: 'Saving on a train, done well',
      intro: 'Follow one save through a tunnel. The app sets a 10-second limit and keeps the text.',
      lanes: [
        { id: 'app', label: 'Notes app', icon: '📱', sub: 'on the train' },
        { id: 'net', label: 'Mobile network', icon: '📡', sub: 'patchy' },
        { id: 'server', label: 'Notes server', icon: '🗄️', sub: 'POST /api/notes' },
      ],
      steps: [
        { from: 'app', to: 'net', label: 'POST /api/notes', note: 'The person taps Save, and a [[POST]] request leaves. The text stays in the box while the request travels.' },
        { from: 'net', label: 'Tunnel: no data gets through', note: 'Nothing gets through, and nothing comes back. No error either: just silence.', tone: 'bad' },
        { from: 'app', label: '10 s: TimeoutError', note: 'The time limit runs out. fetch rejects, and the spinner stops.' },
        { from: 'app', label: 'Shows "No answer. Your note is kept."', note: 'The text is still in the box, with a "Try again" button.', tone: 'good' },
        { from: 'app', to: 'net', label: 'POST /api/notes (try again)', note: 'Out of the tunnel, the person taps "Try again".' },
        { from: 'net', to: 'server', label: 'POST /api/notes', note: 'This time the request gets through.' },
        { from: 'server', to: 'app', label: '201 Created', note: 'Saved. Only now does the app clear the box.', tone: 'good' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Clear the box only after the save worked',
      body: 'Clearing what the person typed as soon as they press Save feels fast. But if the request then fails, their words are gone for good.\n\nKeep the text until the server confirms the save. For longer forms, also keep a copy in the browser\'s own storage, so even a reload does not lose it.',
    },
    {
      kind: 'summary',
      points: [
        'fetch has no time limit of its own. On a bad connection it can wait for minutes.',
        'Give every request a timeout: `AbortSignal.timeout(ms)`, or `Promise.race` with a timer.',
        'Tell the four failures apart: timeout, offline, server error and cancelled. Each needs a different message.',
        '`navigator.onLine` false means offline; true proves nothing. The "online" event is a good moment to retry.',
        'Keep what the person typed until the save is confirmed.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Calling fetch with no time limit.', why: 'On a connection that silently drops, the await can last for minutes, and the screen stays on "saving".', fix: 'Pass `signal: AbortSignal.timeout(10000)`, or race the request against a timer.' },
    { mistake: 'Showing "You are offline" for every failure.', why: 'A 503 or a timeout is not the same as no connection. People try the wrong fix, such as restarting their Wi-Fi.', fix: 'Check `error.name` and `response.ok`, and show a message for each case.' },
    { mistake: 'Treating a timeout as "it did not happen".', why: 'The request may have reached the server and been saved before the limit ran out.', fix: 'Assume the outcome is unknown. Retry in a way the server can recognise as a repeat.' },
  ],
  realWorld: [
    'Mail and chat apps show "Waiting for network" and send messages later, once the connection returns.',
    'Browser developer tools can slow the network down on purpose, so you can test a weak connection at your desk.',
    'Many apps pick timeouts of a few seconds for reads, and a little longer for uploads.',
  ],
  activities: [
    {
      kind: 'debug',
      id: 'fix-endless-spinner',
      title: 'The Endless Spinner',
      brief: 'On the train, Save spins forever and the note disappears. Read the ticket and the output, then fix `save` so every test passes.',
      difficulty: 3,
      xp: 170,
      hints: [
        'Which phone is still "saving" in the output? Which fake network does it use, and what does that network do?',
        'Write withTimeout(promise, ms): race the promise against a timer that rejects after ms. Give the timer\'s error the name "TimeoutError".',
        'In the catch block, check error.name. "TimeoutError" means "timeout". Anything else means "offline".',
        'Look at every draft in the output. Move screen.draft = "" so it only runs after the save worked.',
      ],
      ticket: {
        title: 'MOB-118: Save spins forever on the train, and the note is lost',
        reporter: 'App store reviews',
        severity: 'high',
        body: 'On a weak connection, the Save spinner never stops. People who reload lose their note. Wanted: after 500 ms with no answer (short, so this model runs fast), show "timeout". Keep the typed text after every failure. Clear it only after a successful save.',
      },
      evidence: [
        {
          label: 'Model output: four phones press Save',
          content: 'after 0.8 s:\ntrain: saving | draft: []\nhome: saved | draft: []\nbusy: server-error | draft: []\nplane: offline | draft: []',
        },
        {
          label: 'What each phone had',
          content: 'train: in a tunnel, no answer ever arrives\nhome: good Wi-Fi\nbusy: the server answers 503\nplane: no network at all',
        },
      ],
      buggyCode: `${NET_MODEL}
async function save(fetchFn, text, screen) {
  screen.status = "saving";
  screen.draft = ""; // clear the box, so it feels fast
  try {
    const response = await fetchFn("/api/notes", { method: "POST", body: text });
    if (!response.ok) {
      screen.status = "server-error";
      return;
    }
    screen.status = "saved";
  } catch (error) {
    screen.status = "offline";
  }
}
${NET_HARNESS}`,
      tests: [
        { id: 't1', description: 'In the tunnel, the status becomes "timeout" instead of spinning forever', assert: 'train.status === "timeout"' },
        { id: 't2', description: 'After the timeout, the typed note is still there', assert: 'train.draft === "Call the plumber"' },
        { id: 't3', description: 'On good Wi-Fi the note is "saved", the box is cleared, and the timer does not change it later', assert: 'home.status === "saved" && home.draft === ""' },
        { id: 't4', description: 'A 503 shows "server-error" and keeps the note', assert: 'busy.status === "server-error" && busy.draft === "Book flights"' },
        { id: 't5', description: 'With no network the status is "offline", and the note is kept', assert: 'plane.status === "offline" && plane.draft === "Pay rent"' },
      ],
      rootCause: 'There were two bugs.\n\n**No time limit.** The tunnel network never answers, so `await fetchFn(...)` waited forever. fetch has no timeout of its own. The fix races the request against a 500 ms timer whose error is named "TimeoutError", and shows "timeout".\n\n**The text was cleared too early.** `screen.draft = ""` ran before the request was even sent. Every failure lost the note. The fix clears it only after `response.ok` is true.',
      solution: `${NET_MODEL}
const TIMEOUT_MS = 500; // short, so this model runs fast. Real apps often wait about 10 seconds.

function withTimeout(promise, ms) {
  const timer = new Promise((resolve, reject) => {
    setTimeout(() => {
      const error = new Error("No answer after " + ms + " ms");
      error.name = "TimeoutError";
      reject(error);
    }, ms);
  });
  return Promise.race([promise, timer]);
}

async function save(fetchFn, text, screen) {
  screen.status = "saving";
  screen.draft = text; // keep the text while we wait
  try {
    const response = await withTimeout(fetchFn("/api/notes", { method: "POST", body: text }), TIMEOUT_MS);
    if (!response.ok) {
      screen.status = "server-error";
      return;
    }
    screen.status = "saved";
    screen.draft = ""; // only now is it safe to clear the box
  } catch (error) {
    screen.status = error.name === "TimeoutError" ? "timeout" : "offline";
  }
}
${NET_HARNESS}`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'network-check',
      title: 'Signal Lost',
      brief: 'Predict what happens to requests on bad connections, and pick the right response to each failure.',
      difficulty: 3,
      xp: 120,
      passThreshold: 0.8,
      hints: ['fetch rejects only when no answer arrives, and it may take a long time to decide.', 'An answer with a bad status code is still an answer.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'A phone sends a fetch with no signal option. Then the connection silently stops passing any data. What does the app see over the next 30 seconds?',
          options: [
            { id: 'a', text: 'Usually nothing: the await keeps waiting, with no answer and no error.' },
            { id: 'b', text: 'fetch rejects after exactly 10 seconds.', feedback: 'fetch has no built-in time limit of 10 seconds, or of any fixed length.' },
            { id: 'c', text: 'fetch gives back a response with status 408.', feedback: 'No answer can arrive through a dead connection, so there is no status code to read.' },
          ],
          correct: ['a'],
          explanation: 'fetch has no timeout of its own. The browser may wait for minutes before it gives up, so add your own limit.',
        },
        {
          id: 'q2', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'function wait(ms, value) {\n  return new Promise((resolve) => setTimeout(() => resolve(value), ms));\n}\nfunction timeout(ms) {\n  return new Promise((resolve, reject) => setTimeout(() => reject(new Error("too slow")), ms));\n}\nasync function load() {\n  try {\n    console.log(await Promise.race([wait(200, "note"), timeout(1000)]));\n  } catch (error) {\n    console.log(error.message);\n  }\n}\nload();',
          accept: ['note'],
          explanation: 'This time the work settles first, at 200 ms. The race takes its value, "note". The timer fires later, when the race is already over.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading',
          prompt: 'This request is still waiting when its limit runs out. What is `error.name` in the catch block?',
          code: 'try {\n  await fetch("/api/notes", { signal: AbortSignal.timeout(5000) });\n} catch (error) {\n  console.log(error.name);\n}',
          options: [
            { id: 'a', text: '"TimeoutError"' },
            { id: 'b', text: '"AbortError"', feedback: 'That is the name when your own code calls abort on an AbortController. AbortSignal.timeout gives a different name.' },
            { id: 'c', text: '"TypeError"', feedback: 'TypeError is what you usually get when no connection can be made at all.' },
          ],
          correct: ['a'],
          explanation: 'AbortSignal.timeout cancels with an error named "TimeoutError", so you can tell a timeout from a cancel by the user.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'A save gets an answer with status 503. Which message fits?',
          options: [
            { id: 'a', text: '"Our server had a problem. Your note is kept. Try again soon."' },
            { id: 'b', text: '"You are offline."', feedback: 'An answer arrived, so the device is online. The problem is on the server.' },
            { id: 'c', text: '"Saved!"', feedback: 'fetch was fulfilled, but response.ok is false. The save did not work.' },
          ],
          correct: ['a'],
          explanation: 'A 503 is an answer that says the server failed. The network is fine, so blaming the connection would mislead the person.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept',
          prompt: '`navigator.onLine` is true. What do you know for sure?',
          options: [
            { id: 'a', text: 'Only that the device is connected to some network.' },
            { id: 'b', text: 'That your next request will reach the server.', feedback: 'The device may be on a Wi-Fi network with no internet behind it.' },
            { id: 'c', text: 'That the server is running.', feedback: 'The browser knows nothing about your server here.' },
          ],
          correct: ['a'],
          explanation: 'false means offline for sure. true is only a hint, so your code must still handle failed requests.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'A save timed out after 10 seconds. What should the app assume about the note?',
          options: [
            { id: 'a', text: 'It may or may not have been saved. Keep the text, and let the person try again.' },
            { id: 'b', text: 'It was definitely not saved, so it is safe to forget about it.', feedback: 'The request may have reached the server, and only the answer was slow or lost.' },
            { id: 'c', text: 'It was definitely saved, so clear the box.', feedback: 'Nothing confirmed the save. Clearing the box could lose the note.' },
          ],
          correct: ['a'],
          explanation: 'After a timeout the outcome is unknown. Keep the input, and retry in a way the server can recognise.',
        },
      ],
    },
  ],
  masteryRequires: ['fix-endless-spinner', 'network-check'],
};

/* ================================================================== */
/* real.slow-apis                                                       */
/* ================================================================== */

const SLOW_MODEL = `// A small model of a product page that needs three answers from servers.
// Each fake service writes to "events" when it starts and when it answers.
const events = [];
function service(name, ms, value) {
  return () => new Promise((resolve) => {
    events.push("start " + name);
    setTimeout(() => {
      events.push("done " + name);
      resolve(value);
    }, ms);
  });
}
const getProduct = service("product", 200, { id: 7, name: "Desk lamp" });
const getReviews = service("reviews", 300, ["Bright!", "A bit small"]);
const getRecommendations = service("recommendations", 1500, ["Bulb", "Shade"]); // very slow today
`;

const SLOW_HARNESS = `
// These lines try your code. Leave them as they are.
let page;
loadPage().then((result) => {
  events.push("page ready");
  page = result;
  console.log(events.join(" | "));
});
let quick;
withTimeout(new Promise((resolve) => setTimeout(() => resolve("fast answer"), 50)), 500, "fallback").then((v) => { quick = v; });
`;

const slowApis: Lesson = {
  estimatedMinutes: 35,
  objectives: [
    { id: 'o1', text: 'Explain how one slow service can make a whole site slow.' },
    { id: 'o2', text: 'Replace a chain of awaits with `Promise.all` when the requests do not depend on each other.' },
    { id: 'o3', text: 'Give an optional request a time limit and a fallback, so the page never waits for it.' },
    { id: 'o4', text: 'Choose a server time limit that is shorter than the one its caller uses.' },
  ],
  newTerms: [
    { term: 'API', plain: 'The set of requests a server agrees to answer, and how to ask for them. For example: ask /api/products/7 for product 7.', concept: 'api' },
    { term: 'waterfall', plain: 'Requests that run one after another, each waiting for the last, even though none needs the others\' answers.' },
    { term: 'cascading slowness', plain: 'One slow part makes the parts that wait for it slow too, until things that never use it slow down as well.' },
    { term: 'fallback', plain: 'A safe value to use when the real one is not available in time, such as an empty list.' },
    { term: 'time budget', plain: 'The total time one request may take. Each step inside it gets only what is left.' },
    { term: 'skeleton screen', plain: 'Grey boxes in the shape of the coming content, shown while it loads.' },
    { term: 'optimistic update', plain: 'Showing a change on screen before the server confirms it, and undoing it if the server says no.' },
    { term: 'cache', plain: 'A store of recent answers kept close by, so the same question can be answered at once next time.', concept: 'caching' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A restaurant kitchen with one slow cook',
      intro: 'A restaurant serves plates with a main dish, a salad and a dessert. One evening, the dessert cook is very slow.',
      pairs: [
        { icon: '🍰', everyday: 'Waiters wait at the dessert counter, and nobody else is served', idea: '[[cascading slowness|Cascading slowness]]: requests pile up behind one slow service' },
        { icon: '🍳', everyday: 'The main, salad and dessert are cooked one after another', idea: 'A [[waterfall]] of awaits' },
        { icon: '🍲', everyday: 'Three cooks start at the same time', idea: '`Promise.all`: start every request at once' },
        { icon: '⏲️', everyday: '"If dessert is not ready in 2 minutes, serve the plate without it"', idea: 'A time limit with a [[fallback]] for an optional part' },
        { icon: '🥖', everyday: 'Bread on the table while you wait', idea: 'A [[skeleton screen]]: show something useful at once' },
      ],
      limits: 'A kitchen can see its slow cook. A server only sees requests that take longer and longer. And a plate served without dessert is still a meal; you must decide which parts of a page are really optional.',
    },
    {
      kind: 'text',
      heading: 'The incident',
      body: 'At lunchtime, every page of a shop takes 20 to 30 seconds. Even the help page is slow, and it uses nothing special.\n\nThe cause turns out to be one small part: the "You might also like" box on product pages. It asks a recommendations service, which is overloaded today. Each answer takes 30 seconds.',
    },
    {
      kind: 'sequence',
      heading: 'How one slow box slows the whole site',
      intro: 'The shop server can work on 100 requests at once. Watch what happens when product pages wait 30 seconds for recommendations.',
      lanes: [
        { id: 'browsers', label: 'Shoppers', icon: '💻', sub: 'many browsers' },
        { id: 'shop', label: 'Shop server', icon: '🖥️', sub: 'up to 100 requests at once' },
        { id: 'recs', label: 'Recommendations', icon: '🐢', sub: 'overloaded today' },
      ],
      steps: [
        { from: 'browsers', to: 'shop', label: 'page /products/7', note: 'A shopper opens a product page.' },
        { from: 'shop', to: 'recs', label: 'recommendations for 7?', note: 'The server asks for recommendations, with no time limit, and waits.' },
        { from: 'shop', label: '30 s: still waiting', note: 'That request holds one of the 100 places for the whole 30 seconds.', tone: 'bad' },
        { from: 'browsers', to: 'shop', label: '100 more product pages', note: 'At lunchtime, product pages arrive faster than they finish. Soon all 100 places are taken by requests that are only waiting.', tone: 'bad' },
        { from: 'browsers', to: 'shop', label: 'page /help', note: 'The help page needs no recommendations. But it must wait in line for a free place.', tone: 'bad' },
        { from: 'shop', to: 'recs', label: 'recommendations, limit 1 s', note: 'The fix: wait at most 1 second for recommendations.' },
        { from: 'shop', to: 'browsers', label: '200: page without the box', note: 'After 1 second, the page is sent without "You might also like". Places free up, and the whole site is fast again.', tone: 'good' },
      ],
    },
    {
      kind: 'text',
      heading: 'Waterfalls in the browser',
      body: 'The browser side had a slowness of its own. The product page asked for three things, one after another:\n\n- `await getProduct()`, 200 ms\n- then `await getReviews()`, 300 ms\n- then `await getRecommendations()`\n\nNone of these needs another\'s answer. Yet each one waited for the last to finish. That is a [[waterfall]]. The total time is the sum of all of them.\n\n`Promise.all` starts them all at once, and waits for every one. The total is then about the time of the slowest.',
    },
    {
      kind: 'trace',
      heading: 'Two requests at once',
      intro: '`request` stands in for fetch: it prints when it starts and when it answers. Watch both start before either finishes.',
      code: 'function request(name, ms) {\n  console.log("start " + name);\n  return new Promise((resolve) => setTimeout(() => {\n    console.log("done " + name);\n    resolve(name);\n  }, ms));\n}\nasync function showPage() {\n  const both = await Promise.all([request("product", 300), request("reviews", 200)]);\n  console.log("ready:", both);\n}\nshowPage();',
      steps: [
        { line: 12, say: 'The page starts loading.' },
        { line: 9, say: 'Building the array calls request("product", 300) first.' },
        { line: 2, say: 'The product request starts. Nothing waits here: request gives back a promise straight away.', out: 'start product' },
        { line: 9, say: 'Next in the array: request("reviews", 200).' },
        { line: 2, say: 'The reviews request starts too, while the product one is still on its way.', out: 'start reviews' },
        { line: 9, say: 'Promise.all now waits for both. showPage waits at await.' },
        { line: 4, say: 'At 200 ms, reviews answers first.', out: 'done reviews' },
        { line: 4, say: 'At 300 ms, product answers.', out: 'done product' },
        { line: 10, say: 'Both are in, after 300 ms in total, not 500. The values come back in the order they were asked for, not the order they finished.', vars: { both: '["product", "reviews"]' }, out: 'ready: [ "product", "reviews" ]' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Promise.all is all or nothing',
      body: 'If any one request fails, `Promise.all` rejects at once. So never put an optional request in it bare. A broken recommendations box would then break the whole product page.\n\nWrap optional parts so they cannot fail or hang: give them a time limit, and a [[fallback]] such as an empty list.',
    },
    {
      kind: 'steps',
      heading: 'Making slowness hurt less in the browser',
      steps: [
        { title: 'Show something at once', detail: 'Draw a [[skeleton screen]] while data loads. Show each part of the page as soon as its data arrives.' },
        { title: 'Feel fast with optimistic updates', detail: 'For changes that almost always work, such as a "like", use an [[optimistic update]]. Undo it if the server says no.' },
        { title: 'Cancel what is no longer needed', detail: 'When the person moves on, abort the old request with AbortController. It stops using the connection.' },
        { title: 'Avoid waterfalls', detail: 'Start independent requests together with `Promise.all`. Only chain awaits when one request really needs another\'s answer.' },
      ],
    },
    {
      kind: 'steps',
      heading: 'Making slowness hurt less on the server',
      steps: [
        { title: 'A time limit on every call', detail: 'Every call to another service or [[API]] gets a timeout, and a plan for what to do when it runs out.' },
        { title: 'Shorter than your caller\'s limit', detail: 'If browsers give up after 10 seconds, your server must give up on its own calls well before that. Otherwise it keeps working on answers nobody will read.' },
        { title: 'A time budget', detail: 'Give the whole request a [[time budget]], such as 2 seconds. Each step only gets what is left of it.' },
        { title: 'Keep recent answers', detail: 'A [[cache]] of recommendations, kept for a few minutes, answers most requests without asking the slow service at all.' },
        { title: 'Send less, and later', detail: 'Send 20 reviews at a time, not all 5,000. Do slow work, such as sending an email, after you have answered.' },
        { title: 'Measure the slow ones', detail: 'An average hides the worst cases. Also watch the slowest requests, such as the slowest 1 in every 100.' },
      ],
    },
    {
      kind: 'summary',
      points: [
        'One slow service can fill up a server with waiting requests, so even unrelated pages slow down.',
        'Independent requests should start together with `Promise.all`, not wait in a waterfall.',
        'Optional parts get a time limit and a fallback, so they can never block or break the page.',
        'Every server call needs a timeout shorter than its caller\'s, inside a time budget for the whole request.',
        'Skeleton screens, optimistic updates and cancelling old requests make waiting feel shorter.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Writing `await` on each request, one line after another, out of habit.', why: 'Requests that do not depend on each other wait in line, so the times add up.', fix: 'Start them together and wait with `Promise.all`.' },
    { mistake: 'Putting an optional request straight into `Promise.all`.', why: 'If it fails, everything fails. If it hangs, everything hangs.', fix: 'Wrap it with a time limit and a fallback value first.' },
    { mistake: 'Giving the server a longer timeout than the browser.', why: 'The browser gives up first. The server keeps waiting and holds its place for an answer nobody will read.', fix: 'Make each layer\'s timeout shorter than the layer that calls it.' },
  ],
  realWorld: [
    'Video and shopping sites show grey skeleton boxes while rows of content load.',
    'Product pages often leave out the "You might also like" box when that service is slow, instead of waiting for it.',
    'Teams watch the slowest requests, not just the average, because those are the ones people complain about.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'parallel-page',
      title: 'Load the Page in Parallel',
      brief: 'The product page loads three things one after another, and waits 1.5 seconds for optional recommendations. Write `withTimeout`, then make `loadPage` start everything at once and give up on recommendations after 500 ms.',
      difficulty: 3,
      xp: 170,
      timeoutMs: 5000,
      hints: [
        'withTimeout: make a timer promise that resolves with fallback after ms, then return Promise.race([promise, timer]).',
        'Call all three functions first, without await, so all three requests start. Then await Promise.all of the three promises.',
        'Only recommendations get the time limit: withTimeout(getRecommendations(), 500, []).',
        'Promise.all gives back an array, in the same order you asked: [product, reviews, recommendations].',
      ],
      starterCode: `${SLOW_MODEL}
// 1. withTimeout(promise, ms, fallback): give back a promise that settles like
//    promise, unless ms milliseconds pass first. Then it resolves with fallback.
function withTimeout(promise, ms, fallback) {
  return promise; // no time limit yet
}

// 2. loadPage(): start all three requests at the same time, not one after another.
//    Recommendations are optional: give them at most 500 ms, or use [] instead.
//    Give back { product, reviews, recommendations }.
async function loadPage() {
  const product = await getProduct();
  const reviews = await getReviews();
  const recommendations = await getRecommendations();
  return { product: product, reviews: reviews, recommendations: recommendations };
}
${SLOW_HARNESS}`,
      tests: [
        { id: 't1', description: 'The page has the product and both reviews', assert: 'page !== undefined && page.product.name === "Desk lamp" && page.reviews.length === 2' },
        { id: 't2', description: 'Reviews and recommendations start before the product has answered: no waterfall', assert: 'events.indexOf("start reviews") < events.indexOf("done product") && events.indexOf("start recommendations") < events.indexOf("done product")' },
        { id: 't3', description: 'Slow recommendations are replaced by the fallback, an empty list', assert: 'page !== undefined && Array.isArray(page.recommendations) && page.recommendations.length === 0' },
        { id: 't4', description: 'The page is ready before the slow recommendations service answers', assert: 'events.indexOf("page ready") !== -1 && events.indexOf("page ready") < events.indexOf("done recommendations")' },
        { id: 't5', description: 'withTimeout gives back the real answer when it arrives in time', assert: 'quick === "fast answer"' },
      ],
      solution: `${SLOW_MODEL}
function withTimeout(promise, ms, fallback) {
  const timer = new Promise((resolve) => setTimeout(() => resolve(fallback), ms));
  return Promise.race([promise, timer]);
}

async function loadPage() {
  const results = await Promise.all([
    getProduct(),
    getReviews(),
    withTimeout(getRecommendations(), 500, []), // optional: never wait long for it
  ]);
  return { product: results[0], reviews: results[1], recommendations: results[2] };
}
${SLOW_HARNESS}`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'slow-check',
      title: 'Where Did the Time Go?',
      brief: 'Work out how long pages take, and choose time limits that keep one slow part from hurting everything.',
      difficulty: 3,
      xp: 120,
      passThreshold: 0.8,
      hints: ['In a waterfall, times add up. With Promise.all, the slowest one decides.', 'Each layer should give up before the layer that called it.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'getUser takes 200 ms, getOrders takes 300 ms and getTips takes 100 ms. None needs another\'s answer. About how long does `load` take?',
          code: 'async function load() {\n  const results = await Promise.all([getUser(), getOrders(), getTips()]);\n  return results;\n}',
          options: [
            { id: 'a', text: 'About 300 ms' },
            { id: 'b', text: 'About 600 ms', feedback: 'That would be a waterfall, with each await after the last. Here all three start at once.' },
            { id: 'c', text: 'About 100 ms', feedback: 'Promise.all waits for every request, so the slowest one decides.' },
          ],
          correct: ['a'],
          explanation: 'All three run at the same time, so the total is about as long as the slowest one, 300 ms.',
        },
        {
          id: 'q2', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? Write each printed line, separated by a space.',
          code: 'function after(ms, value) {\n  return new Promise((resolve) => setTimeout(() => resolve(value), ms));\n}\nasync function demo() {\n  const a = after(300, "A");\n  const b = after(100, "B");\n  console.log(await b);\n  console.log(await a);\n  const both = await Promise.all([after(50, "C"), after(10, "D")]);\n  console.log(both.join(""));\n}\ndemo();',
          accept: ['B A CD'],
          explanation: 'Both timers start before the first await. B is printed at 100 ms and A at 300 ms. Promise.all keeps the order you asked for, so it prints CD, even though D finished first.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'The recommendations service takes 30 seconds today. Why is the help page slow too, when it never asks for recommendations?',
          options: [
            { id: 'a', text: 'Product pages waiting for recommendations take up the server\'s places, so other requests wait in line.' },
            { id: 'b', text: 'The help page secretly calls the recommendations service.', feedback: 'It does not need to. The slowness spreads through the shared server.' },
            { id: 'c', text: 'The shoppers\' internet connections are slow at lunchtime.', feedback: 'The pages that do not wait for recommendations were fast before. The server is where the time goes.' },
          ],
          correct: ['a'],
          explanation: 'This is cascading slowness. A short time limit on the recommendations call frees those places quickly.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'The browser gives up on any request after 10 seconds. The shop server calls a stock service. Which time limit should the server use for that call?',
          options: [
            { id: 'a', text: '2 seconds, then answer without the stock number' },
            { id: 'b', text: '30 seconds, so the stock service has every chance', feedback: 'After 10 seconds the browser has stopped listening. The server would wait 20 more seconds for nothing.' },
            { id: 'c', text: 'No limit, because the stock number matters', feedback: 'With no limit, one slow service can hold the server\'s places forever.' },
          ],
          correct: ['a'],
          explanation: 'Each layer gives up before its caller does. Then the server can still send a useful answer in time.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'Which of these should NOT be turned into one `Promise.all`?',
          options: [
            { id: 'a', text: 'Getting a user, then getting the orders for that user\'s team id' },
            { id: 'b', text: 'Getting the weather and the news for a home page', feedback: 'Neither needs the other, so they can start together.' },
            { id: 'c', text: 'Getting a product and its reviews by the same product id from the address', feedback: 'Both only need the id, which you already have. They can start together.' },
          ],
          correct: ['a'],
          explanation: 'The second request needs a value from the first answer, the team id. Real dependencies must stay in order.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept',
          prompt: 'Select ALL the ways to make waiting feel shorter in the browser.',
          options: [
            { id: 'a', text: 'Show a skeleton screen while the data loads' },
            { id: 'b', text: 'Show a "like" at once, and undo it if the server says no' },
            { id: 'c', text: 'Abort requests the person no longer needs' },
            { id: 'd', text: 'Keep the screen blank until every part of the page has arrived', feedback: 'That makes the page feel slowest of all. Show each part as soon as it is ready.' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: 'Show something useful at once, show likely changes early, and stop work that nobody needs any more.',
        },
      ],
    },
  ],
  masteryRequires: ['parallel-page', 'slow-check'],
};

/* ================================================================== */
/* real.retry-logic                                                    */
/* ================================================================== */

const RETRY_MODEL = `// A small model of the app's "load my orders" call during an outage.
const clock = { now: 0 };  // model time, in ms
const calls = [];          // the model time of every request the server received
let downUntil = 1000;      // the orders server answers 503 until this time

// A stand-in for a real pause: it moves the model clock forward, so this runs instantly.
function wait(ms) {
  clock.now = clock.now + ms;
  return new Promise((resolve) => setTimeout(resolve, 0));
}
// Stands in for Math.random(), so the model gives the same result every run.
function random() {
  return 0.5;
}

// The fake server. It works like fetch, and records every request.
function fetchOrders(path) {
  calls.push(clock.now);
  if (path === "/api/orders/999") return Promise.resolve({ ok: false, status: 404 });
  if (clock.now < downUntil) return Promise.resolve({ ok: false, status: 503 });
  return Promise.resolve({ ok: true, status: 200 });
}
`;

const RETRY_BUG = `
async function loadOrders(path) {
  let attempt = 0;
  while (attempt < 1000) { // it will work eventually
    attempt++;
    const response = await fetchOrders(path);
    if (response.ok) return "loaded";
    // try again straight away
  }
  return "failed";
}
`;

const RETRY_FIX = `
const MAX_ATTEMPTS = 5;
const BASE_MS = 200;
const MAX_WAIT_MS = 5000;
const RETRYABLE = [429, 502, 503, 504];

async function loadOrders(path) {
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const response = await fetchOrders(path);
    if (response.ok) return "loaded";
    if (!RETRYABLE.includes(response.status)) return "failed"; // asking again will not help
    if (attempt === MAX_ATTEMPTS - 1) break; // that was the last attempt
    const ceiling = Math.min(MAX_WAIT_MS, BASE_MS * 2 ** attempt);
    await wait(random() * ceiling); // full jitter: anywhere from 0 to the ceiling
  }
  return "failed";
}
`;

const RETRY_HARNESS = `
// The outage, replayed three times. Leave these lines as they are.
const results = {};
function report(name, result) {
  results[name] = { result: result, calls: calls.slice() };
  console.log(name + ": " + result + " after " + calls.length + " requests, at " + (calls.length > 6 ? calls.slice(0, 3).join(", ") + " ... " + calls[calls.length - 1] : calls.join(", ")) + " ms");
  calls.length = 0;
  clock.now = 0;
}
async function replay() {
  report("outage", await loadOrders("/api/orders"));
  report("missing", await loadOrders("/api/orders/999"));
  downUntil = Infinity; // a longer outage: the server never comes back during the replay
  report("long outage", await loadOrders("/api/orders"));
}
replay();
`;

const RETRY_LAB_STARTER = `// retry(fn, options) calls fn() until it works, or until it should stop.
// fn() gives back a promise. When it fails, the error has:
//   error.retryable    true for a temporary failure (no answer, 429, 502, 503, 504)
//   error.retryAfterMs (only sometimes) how long the server asked you to wait
// options: { attempts, baseMs, maxMs, random, wait }
//   random()  a number from 0 up to 1, like Math.random()
//   wait(ms)  a promise that resolves after ms. Here it is a stand-in, so the lab runs fast.
//
// 1. Call fn() at most options.attempts times in total. If it works, give back its value.
// 2. If the error is not retryable, throw it at once.
// 3. If that was the last attempt, throw the error.
// 4. Otherwise wait, then try again. After attempt n (n = 0, 1, 2 ...) wait
//    random() * Math.min(maxMs, baseMs * 2 ** n)
//    but never less than error.retryAfterMs, when the error has one.
async function retry(fn, options) {
  for (let n = 0; n < options.attempts; n++) {
    try {
      return await fn();
    } catch (error) {
      // try again straight away
    }
  }
}
`;

const RETRY_LAB_SOLUTION = `async function retry(fn, options) {
  for (let n = 0; n < options.attempts; n++) {
    try {
      return await fn();
    } catch (error) {
      if (!error.retryable) throw error;              // asking again will not help
      if (n === options.attempts - 1) throw error;    // that was the last attempt
      const ceiling = Math.min(options.maxMs, options.baseMs * 2 ** n);
      let ms = options.random() * ceiling;            // full jitter
      if (error.retryAfterMs !== undefined && ms < error.retryAfterMs) {
        ms = error.retryAfterMs;                      // the server asked for a longer pause
      }
      await options.wait(ms);
    }
  }
}
`;

const RETRY_LAB_HARNESS = `
// These lines try your code. Leave them as they are.
function makeError(status, retryable, retryAfterMs) {
  const error = new Error("status " + status);
  error.status = status;
  error.retryable = retryable;
  if (retryAfterMs !== undefined) error.retryAfterMs = retryAfterMs;
  return error;
}
// A fake service: it fails with each error in the list, in turn, then answers "ok".
function makeService(errors) {
  const service = { calls: 0 };
  service.fn = () => {
    service.calls = service.calls + 1;
    const error = errors[service.calls - 1];
    return error ? Promise.reject(error) : Promise.resolve("ok");
  };
  return service;
}
const outcomes = {};
function check(name, errors, extra) {
  const service = makeService(errors);
  const waits = [];
  const options = {
    attempts: 4, baseMs: 100, maxMs: 1000,
    random: () => 1, // stands in for Math.random()
    wait: (ms) => { waits.push(ms); return new Promise((resolve) => setTimeout(resolve, 0)); },
  };
  Object.assign(options, extra);
  const outcome = { service: service, waits: waits };
  outcomes[name] = outcome;
  retry(service.fn, options).then((value) => { outcome.value = value; }, (error) => { outcome.error = error; });
}
const busy = () => makeError(503, true);
check("first try", []);
check("two blips", [busy(), busy()]);
check("not found", [makeError(404, false)]);
check("down", [busy(), busy(), busy(), busy(), busy()]);
check("capped", [busy(), busy(), busy(), busy(), busy()], { attempts: 5, maxMs: 300 });
check("jitter", [busy(), busy()], { random: () => 0.5 });
check("retry after", [makeError(429, true, 2000)]);
setTimeout(() => {
  for (const name in outcomes) {
    const o = outcomes[name];
    console.log(name + ": calls=" + o.service.calls + " waits=[" + o.waits.join(", ") + "] " + (o.error ? "error " + o.error.status : "value " + o.value));
  }
}, 100);
`;

const retryLogic: Lesson = {
  estimatedMinutes: 40,
  objectives: [
    { id: 'o1', text: 'Decide which failures are worth retrying, and which never are.' },
    { id: 'o2', text: 'Work out the waits of exponential backoff with a cap and full jitter.' },
    { id: 'o3', text: 'Write a retry function that stops on errors that will not go away, and honours Retry-After.' },
    { id: 'o4', text: 'Explain how retries in several layers multiply the load on a struggling service.' },
  ],
  newTerms: [
    { term: 'status code', plain: 'A three-digit number in every response that says how it went. 200 means OK, 404 means "not found", 503 means the server cannot cope right now.', concept: 'status-codes' },
    { term: 'POST', plain: 'The kind of request that sends new data for the server to store, such as a new order. GET only reads; PUT replaces; DELETE removes.', concept: 'http-methods' },
    { term: 'idempotent', plain: 'Doing it twice has the same effect as doing it once. Reading a note is idempotent. Placing an order is not.', concept: 'idempotency' },
    { term: 'idempotency key', plain: 'A unique id the client sends with a request and every retry of it. The server can then spot a repeat and skip the work.', concept: 'idempotency-key' },
    { term: 'header', plain: 'A "name: value" line at the top of a request or response that describes the message, such as Retry-After: 30.', concept: 'headers' },
    { term: 'rate limit', plain: 'A rule that allows each caller only so many requests in a period of time. Extra requests get the status code 429.', concept: 'rate-limit' },
    { term: 'transient failure', plain: 'A failure that may go away by itself in a moment, such as a dropped connection or a server that is briefly overloaded.' },
    { term: 'exponential backoff', plain: 'Waiting longer after each failed try, doubling the wait each time: 100 ms, 200 ms, 400 ms and so on.', concept: 'circuit-breaker' },
    { term: 'jitter', plain: 'Randomness added to each wait, so many clients do not all retry at the same moment.', concept: 'circuit-breaker' },
    { term: 'retry storm', plain: 'A flood of retries from many clients that keeps a struggling service from recovering.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Phoning a busy doctor\'s office',
      intro: 'At 8 in the morning, everyone phones the doctor\'s office at once, and the line is busy.',
      pairs: [
        { icon: '📞', everyday: 'The line is busy, so you will call again', idea: 'A [[transient failure]], such as 503: worth another try' },
        { icon: '🚫', everyday: '"We have no doctor of that name"', idea: 'An error that will not change, such as 404: calling again is pointless' },
        { icon: '⏳', everyday: 'Waiting 1 minute, then 2, then 4 before calling again', idea: '[[exponential backoff|Exponential backoff]]' },
        { icon: '🎲', everyday: 'Not calling back at exactly 8:05 like everyone else', idea: '[[jitter|Jitter]]: a random wait, so retries are scattered in time' },
        { icon: '📢', everyday: 'A recording says "Please call back after 9"', idea: 'The Retry-After [[header]]: the server says how long to wait' },
      ],
      limits: 'A caller gives up after a few tries without being told. Code keeps going until you tell it to stop. And a phone call that failed did nothing, but a request that "failed" may have done its work and only lost the answer.',
    },
    {
      kind: 'text',
      heading: 'The incident',
      body: 'The orders server restarts after an update. It is down for about one second, and answers 503 meanwhile. Then it stays down for ten minutes.\n\nThe reason: the shop\'s own app. Its "load my orders" code retried every failure at once, up to 1000 times, with no pause. Thousands of phones did that together. Each restart was buried under a [[retry storm]] before it could get going.',
    },
    {
      kind: 'steps',
      heading: 'Which failures are worth a retry?',
      steps: [
        { title: 'Retry: no answer at all', detail: 'The connection dropped, or no connection could be made. A moment later it may work.' },
        { title: 'Retry: 502, 503 and 504', detail: 'A server in the chain was overloaded, restarting or too slow. These are often temporary.' },
        { title: 'Retry, but later: 429', detail: 'You hit a [[rate limit]]. Wait at least as long as the Retry-After header says before trying again.' },
        { title: 'Never retry: 400, 403, 404, 422', detail: 'The request itself is wrong, or not allowed. The same request will get the same answer every time.' },
        { title: 'Handle 401 differently', detail: '401 means the server does not accept your sign-in. Retrying the same request will not help. You need a new token, or a fresh sign-in, first.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Is it safe to send again?',
      body: 'A [[status code]] tells you whether a retry might work. It does not tell you whether a retry is **safe**.\n\nAfter a timeout, the first request may have done its work. Retrying a GET, PUT or DELETE is safe, because they are [[idempotent]]. Retrying a [[POST]], such as "place order", could do the work twice.\n\nSo only retry idempotent requests automatically. Or send an [[idempotency key]] with the POST, and the same key with every retry, so the server can spot the repeat.',
    },
    {
      kind: 'text',
      heading: 'Waiting longer each time',
      body: 'Retrying at once only helps for a tiny blip. If a server is overloaded, instant retries add to its load just when it can least cope.\n\n[[exponential backoff|Exponential backoff]] waits longer after each failed attempt. With a base of 100 ms, the waits are 100, 200, 400, 800 ms: base × 2 to the power of the attempt number. A **cap**, such as 1000 ms, stops the waits growing forever.\n\nAdd a **maximum number of attempts**, such as 4 in total, and often an overall deadline as well. Then the code always gives up in the end, and can show the person an error.',
    },
    {
      kind: 'trace',
      heading: 'The waits grow, up to a cap',
      intro: '`2 ** attempt` means 2 to the power of attempt: 1, 2, 4, 8 and so on. Watch the ceiling for each wait.',
      code: 'const baseMs = 100;\nconst maxMs = 1000;\nfor (let attempt = 0; attempt < 5; attempt++) {\n  const ceiling = Math.min(maxMs, baseMs * 2 ** attempt);\n  console.log("after attempt " + attempt + ": wait up to " + ceiling + " ms");\n}',
      steps: [
        { line: 1, say: 'The first wait is 100 ms.', vars: { baseMs: '100' } },
        { line: 2, say: 'No wait may be longer than 1000 ms.', vars: { baseMs: '100', maxMs: '1000' } },
        { line: 4, say: 'Attempt 0: 100 × 1 = 100.', vars: { baseMs: '100', maxMs: '1000', attempt: '0', ceiling: '100' } },
        { line: 5, say: 'The first wait.', vars: { attempt: '0', ceiling: '100' }, out: 'after attempt 0: wait up to 100 ms' },
        { line: 5, say: 'Attempt 1: 100 × 2 = 200.', vars: { attempt: '1', ceiling: '200' }, out: 'after attempt 1: wait up to 200 ms' },
        { line: 5, say: 'Attempt 2: 100 × 4 = 400.', vars: { attempt: '2', ceiling: '400' }, out: 'after attempt 2: wait up to 400 ms' },
        { line: 5, say: 'Attempt 3: 100 × 8 = 800.', vars: { attempt: '3', ceiling: '800' }, out: 'after attempt 3: wait up to 800 ms' },
        { line: 4, say: 'Attempt 4: 100 × 16 = 1600, but Math.min picks the cap, 1000.', vars: { attempt: '4', ceiling: '1000' } },
        { line: 5, say: 'From here on, every ceiling is 1000 ms.', vars: { attempt: '4', ceiling: '1000' }, out: 'after attempt 4: wait up to 1000 ms' },
      ],
    },
    {
      kind: 'text',
      heading: 'Why add jitter?',
      body: 'Picture 10,000 phones that all failed at the same moment, when the server restarted. With plain backoff, they all wait exactly 100 ms, and all retry together. Then 200 ms, and together again. The server gets the same wave every time.\n\n[[jitter|Jitter]] makes each wait random. A common choice is **full jitter**: wait a random time between 0 and the ceiling, `Math.random() * ceiling`. The retries are now scattered evenly, and the server gets a trickle instead of waves.',
    },
    {
      kind: 'text',
      heading: 'When the server says how long to wait',
      body: 'A server may send a Retry-After header with a 503 or a 429. It holds either a number of seconds, such as `Retry-After: 30`, or a date and time.\n\nTake it as the shortest wait allowed. If your own backoff would wait less, wait the server\'s time instead.',
    },
    {
      kind: 'sequence',
      heading: 'Retries multiply through layers',
      intro: 'One click goes through three programs. Each one makes up to 3 attempts. Watch what reaches the bottom when the stock service is down.',
      lanes: [
        { id: 'app', label: 'Shop app', icon: '📱', sub: 'tries up to 3 times' },
        { id: 'shop', label: 'Shop server', icon: '🖥️', sub: 'tries up to 3 times' },
        { id: 'orders', label: 'Orders server', icon: '🗄️', sub: 'tries up to 3 times' },
        { id: 'stock', label: 'Stock service', icon: '📦', sub: 'down' },
      ],
      steps: [
        { from: 'app', to: 'shop', label: 'attempt 1 of 3', note: 'The person taps "Buy". The app sends one request.' },
        { from: 'shop', to: 'orders', label: 'attempt 1 of 3', note: 'The shop server passes it on, and is ready to retry too.' },
        { from: 'orders', to: 'stock', label: '3 attempts', note: 'The orders server tries the stock service 3 times. All fail.', tone: 'bad' },
        { from: 'shop', to: 'orders', label: 'attempts 2 and 3', note: 'The shop server retries, so the orders server tries 3 more times for each: 9 so far.', tone: 'bad' },
        { from: 'app', to: 'shop', label: 'attempts 2 and 3', note: 'The app retries too. Each of its attempts causes 9 more. In total: 3 × 3 × 3 = 27 requests to the stock service, for one tap.', tone: 'bad' },
        { from: 'orders', to: 'stock', label: 'only this layer retries', note: 'The fix: retry in one layer only. The others pass the failure straight up. Now one tap means at most 3 requests.', tone: 'good' },
      ],
    },
    {
      kind: 'text',
      heading: 'Knowing when to stop calling',
      body: 'Some teams also cap retries across all requests, with a retry budget: for example, retries may add at most 10% more requests.\n\nA circuit breaker goes one step further. After many failures in a row, it stops calling the service at all for a while, and fails at once. Then the service has room to recover.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'A retry with no pause and no limit is an attack on yourself',
      body: 'A loop that retries straight away, again and again, feels harmless on one computer. On thousands of phones at once, it is a flood of traffic aimed at your own server.\n\nEvery retry loop needs three things: a short list of failures worth retrying, a growing pause with jitter, and a maximum number of attempts.',
    },
    {
      kind: 'summary',
      points: [
        'Retry only transient failures: no answer, 502, 503, 504, and 429 after its Retry-After time. Never retry 400, 403, 404 or 422.',
        'Retry automatically only idempotent requests, or POSTs that carry an idempotency key.',
        'Wait longer each time: base × 2 to the power of the attempt, up to a cap, with full jitter.',
        'Stop after a few attempts, and never wait less than Retry-After asks.',
        'Retry in one layer only. Retries in every layer multiply: 3 × 3 × 3 = 27.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Retrying every failure, including 404 and 422.', why: 'The request itself is the problem. Every retry gets the same answer and adds load.', fix: 'Keep a short list of retryable failures, and give up at once on anything else.' },
    { mistake: 'Backoff without jitter.', why: 'Clients that failed together retry together, in waves that hit the server again and again.', fix: 'Wait a random time between 0 and the ceiling.' },
    { mistake: 'Automatically retrying a POST with no idempotency key.', why: 'If the first request worked and only its answer was lost, the retry does the work a second time.', fix: 'Retry only idempotent requests automatically, or send the same key with every retry.' },
  ],
  realWorld: [
    'Cloud providers\' client libraries retry 503 and 429 answers for you, with backoff and jitter.',
    'Engineers at Amazon Web Services wrote a well-known article comparing jitter choices. Full jitter came out as one of the best.',
    'Big public services publish their rate limits, and send Retry-After with their 429 answers.',
  ],
  activities: [
    {
      kind: 'debug',
      id: 'fix-retry-storm',
      title: 'The Retry Storm',
      brief: 'The app\'s retry loop kept the orders server down. Read the ticket and the output, then fix `loadOrders` so every test passes.',
      difficulty: 3,
      xp: 170,
      hints: [
        'Look at the times in the output. How long does the loop wait between two requests?',
        'Which status codes are worth a retry? 404 is not one of them.',
        'Use a for loop with at most 5 attempts. After a failed attempt n, wait random() * Math.min(5000, 200 * 2 ** n), but not after the last one.',
        'random() is given to you, and so is wait(ms). Use await wait(...) for the pause.',
      ],
      ticket: {
        title: 'OPS-77: Our own app kept the orders server down for ten minutes',
        reporter: 'Operations',
        severity: 'critical',
        body: 'After a one-second restart, the orders server was flooded by retries from our app and could not recover. Wanted: at most 5 attempts per load. Retry only 429, 502, 503 and 504. Wait 200 ms × 2 to the power of the attempt number, at most 5000 ms, with full jitter. Never retry a 404.',
      },
      evidence: [
        {
          label: 'Model output: the outage replayed',
          content: 'outage: failed after 1000 requests, at 0, 0, 0 ... 0 ms\nmissing: failed after 1000 requests, at 0, 0, 0 ... 0 ms\nlong outage: failed after 1000 requests, at 0, 0, 0 ... 0 ms',
        },
        {
          label: 'What the three replays are',
          content: 'outage: the server answers 503 for its first 1000 ms, then works\nmissing: order 999 does not exist, so the server answers 404\nlong outage: the server answers 503 the whole time',
        },
      ],
      buggyCode: `${RETRY_MODEL}${RETRY_BUG}${RETRY_HARNESS}`,
      tests: [
        { id: 't1', description: 'During the short outage, the orders load in the end', assert: 'results.outage !== undefined && results.outage.result === "loaded"' },
        { id: 't2', description: 'A load sends at most 5 requests', assert: 'results.outage !== undefined && results.outage.calls.length <= 5' },
        { id: 't3', description: 'No two requests arrive at the same moment: there is a pause between them', assert: 'results.outage !== undefined && results.outage.calls.every((t, i) => i === 0 || t > results.outage.calls[i - 1])' },
        { id: 't4', description: 'Each pause is longer than the one before', assert: 'results.outage !== undefined && results.outage.calls.every((t, i) => i < 2 || t - results.outage.calls[i - 1] > results.outage.calls[i - 1] - results.outage.calls[i - 2])' },
        { id: 't5', description: 'A 404 is not retried: one request, then "failed"', assert: 'results.missing !== undefined && results.missing.result === "failed" && results.missing.calls.length === 1' },
        { id: 't6', description: 'In a long outage the app gives up after exactly 5 requests', assert: 'results["long outage"] !== undefined && results["long outage"].result === "failed" && results["long outage"].calls.length === 5' },
      ],
      rootCause: 'The loop retried every failure **at once**, with no pause, up to 1000 times. Each phone sent 1000 requests in a moment. Thousands of phones did it together, so each restart was flooded before it could recover.\n\nIt also retried a **404**, which can never succeed. The fix makes at most 5 attempts, retries only 429, 502, 503 and 504, and waits with exponential backoff and full jitter between attempts.',
      solution: `${RETRY_MODEL}${RETRY_FIX}${RETRY_HARNESS}`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'retry-helper',
      title: 'A Retry Helper',
      brief: 'Write `retry(fn, options)`: it tries again only for retryable errors, waits longer each time with jitter and a cap, honours Retry-After, and stops after a set number of attempts.',
      difficulty: 4,
      xp: 190,
      hints: [
        'Inside the catch block, check in order: not retryable → throw. Last attempt → throw. Otherwise work out the wait.',
        'The last attempt is n === options.attempts - 1.',
        'The ceiling is Math.min(options.maxMs, options.baseMs * 2 ** n). Multiply it by options.random().',
        'If error.retryAfterMs is set and bigger than your wait, use it instead. Then await options.wait(ms).',
      ],
      starterCode: `${RETRY_LAB_STARTER}${RETRY_LAB_HARNESS}`,
      tests: [
        { id: 't1', description: 'When the first try works, there is one call and no waiting', assert: 'outcomes["first try"].value === "ok" && outcomes["first try"].service.calls === 1 && outcomes["first try"].waits.length === 0' },
        { id: 't2', description: 'Two 503s, then success: 3 calls, with waits of 100 and 200 ms', assert: 'outcomes["two blips"].value === "ok" && outcomes["two blips"].service.calls === 3 && outcomes["two blips"].waits.join(",") === "100,200"' },
        { id: 't3', description: 'A 404 is thrown at once, after one call', assert: 'outcomes["not found"].error !== undefined && outcomes["not found"].error.status === 404 && outcomes["not found"].service.calls === 1 && outcomes["not found"].waits.length === 0' },
        { id: 't4', description: 'A service that stays down gets exactly 4 calls, then its error is thrown', assert: 'outcomes.down.error !== undefined && outcomes.down.error.status === 503 && outcomes.down.service.calls === 4 && outcomes.down.waits.join(",") === "100,200,400"' },
        { id: 't5', description: 'Waits never go above maxMs', assert: 'outcomes.capped.waits.join(",") === "100,200,300,300"' },
        { id: 't6', description: 'Each wait is random() times the ceiling (full jitter)', assert: 'outcomes.jitter.waits.join(",") === "50,100"' },
        { id: 't7', description: 'A 429 with retryAfterMs 2000 waits 2000 ms, not less', assert: 'outcomes["retry after"].value === "ok" && outcomes["retry after"].waits.join(",") === "2000"' },
      ],
      solution: `${RETRY_LAB_SOLUTION}${RETRY_LAB_HARNESS}`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'retry-check',
      title: 'Try, Wait, Try Again',
      brief: 'Decide when to retry, how long to wait, and when to stop.',
      difficulty: 3,
      xp: 130,
      passThreshold: 0.8,
      hints: ['Would the same request ever get a different answer?', 'Was the first request maybe already done?'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'concept',
          prompt: 'Select ALL the answers that are worth retrying, after a pause.',
          options: [
            { id: 'a', text: '503 Service Unavailable' },
            { id: 'b', text: '429 Too Many Requests, after its Retry-After time' },
            { id: 'c', text: 'No answer at all: the connection dropped' },
            { id: 'd', text: '404 Not Found', feedback: 'The thing does not exist. Asking again gets the same answer.' },
            { id: 'e', text: '422 Unprocessable Content', feedback: 'The data breaks a rule. The same data will break it again.' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: 'Retry transient failures only. Errors about the request itself never fix themselves.',
        },
        {
          id: 'q2', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? Write each printed line, separated by a space.',
          code: 'const baseMs = 250;\nconst maxMs = 1500;\nfor (let attempt = 0; attempt < 4; attempt++) {\n  console.log(Math.min(maxMs, baseMs * 2 ** attempt));\n}',
          accept: ['250 500 1000 1500'],
          explanation: '250 × 1, × 2, × 4 gives 250, 500 and 1000. Then 250 × 8 = 2000, which the cap turns into 1500.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: '10,000 phones lost the connection at the same moment. They all retry with plain backoff: exactly 100 ms, then 200 ms, then 400 ms. What happens at the server?',
          options: [
            { id: 'a', text: 'It gets 10,000 requests at once, again and again, at the same moments.' },
            { id: 'b', text: 'The retries arrive scattered evenly in time.', feedback: 'With identical waits, phones that failed together retry together.' },
            { id: 'c', text: 'Nothing, because backoff always protects the server.', feedback: 'Backoff makes the waves less frequent. It does not break them up.' },
          ],
          correct: ['a'],
          explanation: 'Jitter fixes this. With a random wait between 0 and the ceiling, the retries become a steady trickle.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'A "place order" POST times out. The app has no idempotency key. Should it retry automatically?',
          options: [
            { id: 'a', text: 'No. The order may already exist, so a retry could place it twice.' },
            { id: 'b', text: 'Yes. A timeout means the order failed.', feedback: 'A timeout only means no answer arrived in time. The server may have done the work.' },
            { id: 'c', text: 'Yes, but only once.', feedback: 'Even one extra POST can create a second order.' },
          ],
          correct: ['a'],
          explanation: 'Retry POSTs only with an idempotency key, sent the same on every attempt. Otherwise ask the person, or check first.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'Your backoff would wait 400 ms. The 503 answer says `Retry-After: 5`. How long should you wait?',
          options: [
            { id: 'a', text: '5 seconds' },
            { id: 'b', text: '400 ms', feedback: 'The server asked for at least 5 seconds. Coming back sooner adds load it said it cannot take.' },
            { id: 'c', text: '5 ms', feedback: 'A number in Retry-After counts seconds, not milliseconds.' },
          ],
          correct: ['a'],
          explanation: 'Retry-After is the shortest wait allowed. Use the longer of the two.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'An app, a gateway server and a back-end server each make up to 3 attempts. The stock service behind them is down. How many requests can reach the stock service for one tap?',
          options: [
            { id: 'a', text: '27' },
            { id: 'b', text: '9', feedback: 'There are three layers, not two: 3 × 3 × 3.' },
            { id: 'c', text: '3', feedback: 'That is what you get if only one layer retries.' },
          ],
          correct: ['a'],
          explanation: 'Each attempt above causes a full set of attempts below. Retry in one layer only.',
        },
      ],
    },
  ],
  masteryRequires: ['fix-retry-storm', 'retry-helper', 'retry-check'],
};

/* ================================================================== */
/* real.invalid-tokens                                                 */
/* ================================================================== */

const TOKEN_MODEL = `// A small model of the token check on the orders servers.
// Tokens arrive already decoded:
//   { header: { alg }, payload: { sub, nbf, exp, jti }, signature }
// All times are Unix time, in seconds.
const EXPECTED_ALG = "RS256";
const LEEWAY_SECONDS = 30;        // how far apart server clocks may be
const cancelList = ["t-5501"];    // jti of tokens cancelled early (signed out)

// Stands in for the library's real signature check.
function verifySignature(token) {
  return token.signature === "valid";
}
`;

const TOKEN_BUG = `
// Gives back "ok", or the first problem found.
function checkToken(token, now) {
  if (token.header.alg !== EXPECTED_ALG) return "wrong-alg";
  if (!verifySignature(token)) return "bad-signature";
  const claims = token.payload;
  if (claims.nbf !== undefined && now < claims.nbf) return "not-yet-valid";
  // exp: the login server already checked it when it made the token
  return "ok";
}
`;

const TOKEN_FIX = `
// Gives back "ok", or the first problem found.
function checkToken(token, now) {
  if (token.header.alg !== EXPECTED_ALG) return "wrong-alg";
  if (!verifySignature(token)) return "bad-signature";
  const claims = token.payload;
  if (typeof claims.exp !== "number") return "expired"; // fail closed
  if (now >= claims.exp + LEEWAY_SECONDS) return "expired";
  if (claims.nbf !== undefined && now < claims.nbf - LEEWAY_SECONDS) return "not-yet-valid";
  if (cancelList.includes(claims.jti)) return "revoked";
  return "ok";
}
`;

const TOKEN_HARNESS = `
// Requests from the incident, replayed. Leave these lines as they are.
// The login server's clock is 20 seconds ahead of orders-2's clock.
function replay(server, now, token) {
  console.log(server + " now=" + now + " sub=" + token.payload.sub + " jti=" + token.payload.jti + " -> " + checkToken(token, now));
}
const ada = { header: { alg: "RS256" }, payload: { sub: "7", nbf: 1767225600, exp: 1767226500, jti: "t-7001" }, signature: "valid" };
const old = { header: { alg: "RS256" }, payload: { sub: "12", nbf: 1767139200, exp: 1767140100, jti: "t-4410" }, signature: "valid" };
const bo = { header: { alg: "RS256" }, payload: { sub: "9", nbf: 1767225000, exp: 1767225900, jti: "t-5501" }, signature: "valid" };
replay("orders-1", 1767225601, ada);
replay("orders-2", 1767225582, ada);
replay("orders-1", 1767225610, old);
replay("orders-1", 1767225620, bo);
`;

const invalidTokens: Lesson = {
  estimatedMinutes: 40,
  objectives: [
    { id: 'o1', text: 'Name five reasons a token is refused: expired, tampered, cancelled, made for another app, or malformed.' },
    { id: 'o2', text: 'Explain how server clocks that disagree can sign people out, and how a small leeway fixes it.' },
    { id: 'o3', text: 'Fix a token check that trusts exp without checking it and ignores the cancel list.' },
    { id: 'o4', text: 'Describe what a client should do on a 401: one silent refresh, shared by every waiting request, then sign-in.' },
  ],
  newTerms: [
    { term: 'Unix time', plain: 'A moment written as seconds since 1 January 1970, UTC. 1767225600 is midnight at the start of 1 January 2026, UTC.', concept: 'dates' },
    { term: 'clock skew', plain: 'The difference between two computers\' clocks. Even well-kept server clocks can be a few seconds apart.', concept: 'distributed' },
    { term: 'leeway', plain: 'A few seconds of slack allowed when comparing times, so small clock differences do not cause failures.' },
    { term: 'cancel list', plain: 'A list of tokens that were cancelled early, by their jti. The server refuses any token on it until it would have expired anyway.' },
    { term: 'silent refresh', plain: 'Getting a new access token with the refresh token, in the background, without asking the person to sign in.' },
    { term: 'refresh storm', plain: 'Many requests fail with 401 at the same moment, and each one starts its own refresh.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A day pass checked at several gates',
      intro: 'A theme park sells day passes at the front office. Guards at several gates check them. Each guard has a watch.',
      pairs: [
        { icon: '⌚', everyday: 'One guard\'s watch runs 20 seconds slow', idea: '[[clock skew|Clock skew]]: one server\'s clock is behind the login server\'s' },
        { icon: '🙅', everyday: 'That guard says your pass "is not valid yet", a few seconds after you bought it', idea: 'A brand-new token refused as "not yet valid": a random sign-out' },
        { icon: '🤏', everyday: 'Guards accept passes a few seconds either side of the times printed', idea: 'A [[leeway]] of about 30 seconds' },
        { icon: '📋', everyday: 'A list at every gate of passes reported lost', idea: 'The [[cancel list]]: tokens cancelled before their exp' },
        { icon: '🏢', everyday: 'An expired pass? Go back to the office for a new one, once', idea: 'On 401, one [[silent refresh]], then send the person to sign in' },
      ],
      limits: 'A guard can see that a pass was clearly bought today. Code only compares numbers. And a lost pass can be grabbed back at a gate, but a server never gets a token back: it can only refuse it.',
    },
    {
      kind: 'text',
      heading: 'The incident',
      body: 'Two reports arrive in the same week.\n\nSupport: "Some people are signed out a moment after signing in. It seems random." Security: "A token from yesterday still works. So does one from a person who signed out."\n\nBoth come from the same few lines: the token check on the orders servers.',
    },
    {
      kind: 'steps',
      heading: 'Five reasons to refuse a token',
      steps: [
        { title: 'Expired', detail: 'The time now is past exp. Expected and harmless: the client should refresh.' },
        { title: 'Tampered', detail: 'Someone changed the payload, so the signature no longer fits. Or the header names an algorithm you did not choose.' },
        { title: 'Cancelled', detail: 'The person signed out or changed their password, and the token\'s jti is on the cancel list.' },
        { title: 'Made for someone else', detail: 'iss is not your login server, or aud does not name your app.' },
        { title: 'Malformed', detail: 'Not three parts, not valid base64url, or not JSON. Refuse it with 401, and never let it crash the server.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Clocks never agree exactly',
      body: 'exp and nbf are [[Unix time]]. The login server writes them, using its clock. Your servers check them, using theirs.\n\nServer clocks are kept in step over the network, but they can still drift apart by seconds. That gap is [[clock skew]].\n\nSay the login server\'s clock is 20 seconds ahead of one orders server. A token made "now" has nbf 20 seconds in that server\'s future. It refuses the token as "not valid yet", and the person is signed out at once. Other servers accept it. That is why it looks random.\n\nThe fix is a [[leeway]]: allow about 30 to 60 seconds either way when you compare times. Libraries have a setting for it, often called clockTolerance or leeway.',
    },
    {
      kind: 'trace',
      heading: 'Expiry with a 30-second leeway',
      intro: 'The token\'s exp is 1767226500. Watch three checks: before exp, just after it, and well after it.',
      code: 'const leeway = 30;\nconst exp = 1767226500;\nfunction isExpired(now) {\n  return now >= exp + leeway;\n}\nconsole.log(isExpired(1767226400));\nconsole.log(isExpired(1767226510));\nconsole.log(isExpired(1767226530));',
      steps: [
        { line: 1, say: 'Allow 30 seconds of clock difference.', vars: { leeway: '30' } },
        { line: 2, say: 'The token says it ends at 1767226500.', vars: { leeway: '30', exp: '1767226500' } },
        { line: 6, say: '100 seconds before exp. Not expired.', vars: { leeway: '30', exp: '1767226500' }, out: 'false' },
        { line: 7, say: '10 seconds after exp. This server\'s clock may simply be a little fast, so the leeway still accepts it.', vars: { leeway: '30', exp: '1767226500' }, out: 'false' },
        { line: 8, say: '30 seconds after exp: now equals exp + leeway. Expired, for every server.', vars: { leeway: '30', exp: '1767226500' }, out: 'true' },
      ],
    },
    {
      kind: 'text',
      heading: 'Never trust exp without checking it',
      body: 'The second report has a different cause. The check said, in a comment, "the login server already checked exp". But the login server only wrote exp. Nobody checks a token\'s expiry except the server receiving it.\n\nThe same goes for the cancel list. A short access token limits the harm, but a signed-out person\'s token must stop working on every server that checks the list.',
    },
    {
      kind: 'sequence',
      heading: 'One refresh for many requests',
      intro: 'The access token has just expired. The page sends three requests at once. Refresh tokens rotate: each one works once.',
      lanes: [
        { id: 'page', label: 'Web page', icon: '💻', sub: 'three requests at once' },
        { id: 'orders', label: 'Orders server', icon: '🗄️', sub: 'checks tokens' },
        { id: 'login', label: 'Login server', icon: '🔑', sub: 'gives new tokens' },
      ],
      steps: [
        { from: 'page', to: 'orders', label: '3 requests, old token', note: 'Orders, profile and messages are asked for together.' },
        { from: 'orders', to: 'page', label: '401, 401, 401', note: 'All three are refused: the access token has expired.' },
        { from: 'page', to: 'login', label: '3 refreshes, same refresh token', note: 'A careless client starts one refresh per failed request. This is a [[refresh storm]].', tone: 'bad' },
        { from: 'login', to: 'page', label: '1 new token, then "reused!"', note: 'The first refresh works and swaps the refresh token. The next two use the old one. The login server thinks it was copied, cancels the whole chain, and the person is signed out.', tone: 'bad' },
        { from: 'page', to: 'login', label: '1 refresh, shared', note: 'A careful client starts one refresh. The other two requests wait for it to finish.', tone: 'good' },
        { from: 'page', to: 'orders', label: '3 requests, new token', note: 'Each request is sent again, once, with the new token.', tone: 'good' },
        { from: 'orders', to: 'page', label: '200, 200, 200', note: 'If the refresh itself had failed, the client would send the person to sign in. It would not try again and again.', tone: 'good' },
      ],
    },
    {
      kind: 'steps',
      heading: 'What a client does on a 401',
      steps: [
        { title: '1. Try one silent refresh', detail: 'Use the refresh token to get a new access token, without bothering the person.' },
        { title: '2. Share it', detail: 'If a refresh is already running, wait for it instead of starting another.' },
        { title: '3. Repeat the request once', detail: 'Send the failed request again with the new token. Only once.' },
        { title: '4. Otherwise, sign in', detail: 'If the refresh fails, or the repeated request gets 401 again, go to the sign-in page. Never loop.' },
        { title: '5. Treat 403 differently', detail: '403 means "we know who you are, and the answer is no". A new token will not change that, so do not refresh.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Refresh at most once per failed request',
      body: 'A client that refreshes on every 401, forever, can spin in a loop. The refresh "works", the request still gets 401, so it refreshes again. Thousands of browsers doing that can overload your login server.\n\nTrack whether a request was already repeated after a refresh. If it fails again, stop and send the person to sign in.',
    },
    {
      kind: 'summary',
      points: [
        'Tokens are refused when they are expired, tampered, cancelled, made for another app, or malformed.',
        'Server clocks disagree by seconds. Allow a leeway of about 30 to 60 seconds when you check exp and nbf.',
        'Every server that receives a token checks exp and the cancel list itself. Never trust that someone else did.',
        'On a 401, a client tries one shared silent refresh and repeats the request once. Then it sends the person to sign in.',
        'A 403 is not a token problem. Refreshing will not help.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Checking times with no leeway.', why: 'A server whose clock is a little behind refuses brand-new tokens, so people are signed out at random.', fix: 'Allow about 30 to 60 seconds of leeway in both directions.' },
    { mistake: 'Starting one refresh for each failed request.', why: 'With rotating refresh tokens, the extra refreshes use a token that was just swapped. That looks like theft, so the whole chain is cancelled.', fix: 'Keep one refresh running at a time, and let other requests wait for it.' },
    { mistake: 'Refreshing on a 403.', why: '403 means the person is known but not allowed. A new token gets the same answer, so the client loops.', fix: 'Refresh only on 401. Show "not allowed" on 403.' },
  ],
  realWorld: [
    'Popular JWT libraries have a clock tolerance setting, often used with values from a few seconds to a minute.',
    'Servers usually keep their clocks in step with time servers over the internet, which keeps skew small but not zero.',
    'Web apps often put the refresh step in one shared function, so every request goes through the same single refresh.',
  ],
  activities: [
    {
      kind: 'debug',
      id: 'fix-token-check',
      title: 'Signed Out at Random',
      brief: 'People are signed out at random, while old and cancelled tokens still work. Read the ticket and the output, then fix `checkToken` so every test passes.',
      difficulty: 3,
      xp: 170,
      hints: [
        'Line by line, which claims does checkToken really compare with now? Is exp one of them?',
        'Token sub 7 was refused by orders-2 only. Compare its nbf with that server\'s now. How far apart are they?',
        'Use LEEWAY_SECONDS on both sides: expired when now >= exp + LEEWAY_SECONDS; not yet valid when now < nbf - LEEWAY_SECONDS.',
        'A token with no number in exp is "expired" (fail closed). A jti in cancelList is "revoked".',
      ],
      ticket: {
        title: 'AUTH-140: Random sign-outs, and old tokens still accepted',
        reporter: 'Support and Security',
        severity: 'critical',
        body: 'Some people are signed out right after signing in, usually by orders-2. Meanwhile, a token that expired yesterday still works, and so does Bo\'s token after he signed out. Wanted: allow 30 seconds of clock difference both ways. Refuse expired tokens, tokens with no exp, and tokens on the cancel list ("revoked").',
      },
      evidence: [
        {
          label: 'Orders servers output',
          content: 'orders-1 now=1767225601 sub=7 jti=t-7001 -> ok\norders-2 now=1767225582 sub=7 jti=t-7001 -> not-yet-valid\norders-1 now=1767225610 sub=12 jti=t-4410 -> ok\norders-1 now=1767225620 sub=9 jti=t-5501 -> ok',
        },
        {
          label: 'Tokens in the output',
          content: 'sub=7  nbf=1767225600 exp=1767226500  made by the login server one second earlier\nsub=12 nbf=1767139200 exp=1767140100  made yesterday\nsub=9  nbf=1767225000 exp=1767225900  Bo signed out, so t-5501 is on the cancel list',
        },
        {
          label: 'Note from operations',
          content: 'The login server\'s clock is 20 seconds ahead of orders-2. orders-1 matches the login server.',
        },
      ],
      buggyCode: `${TOKEN_MODEL}${TOKEN_BUG}${TOKEN_HARNESS}`,
      tests: [
        { id: 't1', description: 'A good token inside its time window is "ok"', assert: 'checkToken({ header: { alg: "RS256" }, payload: { sub: "1", nbf: 1000, exp: 2000, jti: "a" }, signature: "valid" }, 1500) === "ok"' },
        { id: 't2', description: 'nbf 20 seconds in this server\'s future is "ok"; 5 minutes in the future is "not-yet-valid"', assert: 'checkToken({ header: { alg: "RS256" }, payload: { sub: "1", nbf: 1000, exp: 2000, jti: "a" }, signature: "valid" }, 980) === "ok" && checkToken({ header: { alg: "RS256" }, payload: { sub: "1", nbf: 1000, exp: 2000, jti: "a" }, signature: "valid" }, 700) === "not-yet-valid"' },
        { id: 't3', description: 'A token that expired a day ago is "expired"', assert: 'checkToken({ header: { alg: "RS256" }, payload: { sub: "1", nbf: 1000, exp: 2000, jti: "a" }, signature: "valid" }, 90000) === "expired"' },
        { id: 't4', description: '10 seconds after exp is still "ok"; 30 seconds after is "expired"', assert: 'checkToken({ header: { alg: "RS256" }, payload: { sub: "1", nbf: 1000, exp: 2000, jti: "a" }, signature: "valid" }, 2010) === "ok" && checkToken({ header: { alg: "RS256" }, payload: { sub: "1", nbf: 1000, exp: 2000, jti: "a" }, signature: "valid" }, 2030) === "expired"' },
        { id: 't5', description: 'A token with no exp is "expired" (fail closed)', assert: 'checkToken({ header: { alg: "RS256" }, payload: { sub: "1", nbf: 1000, jti: "a" }, signature: "valid" }, 1500) === "expired"' },
        { id: 't6', description: 'A token on the cancel list is "revoked"', assert: 'checkToken({ header: { alg: "RS256" }, payload: { sub: "9", nbf: 1000, exp: 2000, jti: "t-5501" }, signature: "valid" }, 1500) === "revoked"' },
        { id: 't7', description: 'alg "none" and a bad signature are still refused', assert: 'checkToken({ header: { alg: "none" }, payload: { sub: "1", nbf: 1000, exp: 2000, jti: "a" }, signature: "" }, 1500) === "wrong-alg" && checkToken({ header: { alg: "RS256" }, payload: { sub: "1", nbf: 1000, exp: 2000, jti: "a" }, signature: "forged" }, 1500) === "bad-signature"' },
      ],
      rootCause: 'There were three bugs.\n\n**No leeway.** The login server\'s clock is 20 seconds ahead of orders-2. A brand-new token\'s nbf was in orders-2\'s future, so it said "not-yet-valid" and the person was signed out. orders-1 accepted the same token, which made it look random.\n\n**exp was never checked.** A comment assumed the login server checks it. It only writes it. Yesterday\'s token passed.\n\n**The cancel list was ignored.** Bo\'s token kept working after he signed out. The fix checks exp (failing closed when it is missing) and the cancel list, and allows 30 seconds either way.',
      solution: `${TOKEN_MODEL}${TOKEN_FIX}${TOKEN_HARNESS}`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'tokens-check',
      title: 'Token Checkpoint',
      brief: 'Decide why each token is refused, and what the client should do next.',
      difficulty: 3,
      xp: 130,
      passThreshold: 0.8,
      hints: ['Which server wrote the time, and which server is checking it?', '401 and 403 need different answers from the client.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'People are signed out right after signing in, but only by one of three servers. That server\'s clock is 25 seconds behind the login server\'s. What is the best fix?',
          options: [
            { id: 'a', text: 'Allow a leeway of about 30 to 60 seconds when checking nbf and exp, and keep the clocks in step.' },
            { id: 'b', text: 'Stop checking nbf and exp altogether.', feedback: 'Then expired tokens work forever. Allow a small leeway instead.' },
            { id: 'c', text: 'Give access tokens a 24-hour lifetime.', feedback: 'A brand-new token is still refused as "not yet valid". And long-lived tokens are dangerous when stolen.' },
          ],
          correct: ['a'],
          explanation: 'Clock skew is normal. A small leeway absorbs it without letting long-expired tokens through.',
        },
        {
          id: 'q2', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? Write each printed line, separated by a space.',
          code: 'const leeway = 60;\nconst exp = 5000;\nfunction isExpired(now) {\n  return now >= exp + leeway;\n}\nconsole.log(isExpired(5030));\nconsole.log(isExpired(5060));',
          accept: ['false true'],
          explanation: '5030 is before 5000 + 60, so the leeway still accepts it. 5060 equals 5060, so it is expired.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'A request gets 403. What should the client do?',
          options: [
            { id: 'a', text: 'Show "You are not allowed to do this". Do not refresh the token.' },
            { id: 'b', text: 'Refresh the token and send the request again.', feedback: '403 means the server knows who you are and still says no. A new token changes nothing.' },
            { id: 'c', text: 'Send the person to the sign-in page.', feedback: 'They are already signed in. Signing in again gives the same answer.' },
          ],
          correct: ['a'],
          explanation: 'Refresh only on 401, which means the token itself was not accepted.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'Refresh tokens rotate, and an old one that comes back cancels the whole chain. The page sends five requests at once, and all get 401. Each starts its own refresh. What happens?',
          options: [
            { id: 'a', text: 'The first refresh works. The others reuse the old refresh token, so the chain is cancelled and the person is signed out.' },
            { id: 'b', text: 'Five new access tokens arrive, and everything works.', feedback: 'With rotation, a refresh token works once. The second use looks like a copied token.' },
            { id: 'c', text: 'The login server ignores the extra refreshes.', feedback: 'A careful login server treats reuse as theft. That protects people, but signs this one out.' },
          ],
          correct: ['a'],
          explanation: 'Run one refresh at a time. Requests that fail meanwhile wait for it, then repeat once.',
        },
        {
          id: 'q5', type: 'choice', style: 'code-reading',
          prompt: 'What is wrong with this check?',
          code: 'function checkToken(token, now) {\n  if (!verifySignature(token)) return "bad-signature";\n  // exp: the login server checked it when it made the token\n  return "ok";\n}',
          options: [
            { id: 'a', text: 'Nothing checks exp, so expired tokens are accepted forever.' },
            { id: 'b', text: 'Signatures should be checked last.', feedback: 'Checking the signature early is right. The missing exp check is the problem.' },
            { id: 'c', text: 'Nothing: a valid signature means the token is still valid.', feedback: 'The signature proves who made the token. It says nothing about whether it has expired.' },
          ],
          correct: ['a'],
          explanation: 'The login server writes exp. Only the server that receives the token can check it against the time now.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept',
          prompt: 'Select ALL the tokens a server must refuse.',
          options: [
            { id: 'a', text: 'A token whose payload was changed after signing' },
            { id: 'b', text: 'A token whose jti is on the cancel list' },
            { id: 'c', text: 'A token whose aud names a different app' },
            { id: 'd', text: 'A token that expired two hours ago' },
            { id: 'e', text: 'A token that expired 5 seconds ago, with a 30-second leeway', feedback: 'That is exactly what the leeway is for. 5 seconds may only be clock skew.' },
          ],
          correct: ['a', 'b', 'c', 'd'],
          explanation: 'Tampered, cancelled, wrong audience and expired tokens are all refused. The leeway only covers small clock differences.',
        },
      ],
    },
  ],
  masteryRequires: ['fix-token-check', 'tokens-check'],
};

/* ================================================================== */
/* real.permission-violations                                          */
/* ================================================================== */

const EXPORT_MODEL = `// A small model of GET /export/invoices. Each organisation is one tenant.
// A real app would keep the invoices in a database.
const invoices = [
  { id: "INV-101", orgId: 1, customer: "Rivera Bakery", amount: 420, status: "paid" },
  { id: "INV-102", orgId: 1, customer: "Hill Farm", amount: 99, status: "open" },
  { id: "INV-201", orgId: 2, customer: "Kato Cycles", amount: 1250, status: "paid" },
  { id: "INV-202", orgId: 2, customer: "Lumen Dental", amount: 310, status: "open" },
];
`;

const EXPORT_BUG = `
// req: { user, query }. req.user comes from the session: { id, orgId, role }, or null.
// Gives back { status, body }. body is a list of CSV lines.
function exportInvoices(req, invoices) {
  if (!req.user) return { status: 401 };
  if (req.user.role !== "admin") return { status: 403 };

  // Support staff asked to be able to pick an organisation.
  const orgId = req.query.orgId ? Number(req.query.orgId) : req.user.orgId;
  let rows = invoices.filter((inv) => inv.orgId === orgId);

  if (req.query.status) {
    rows = invoices.filter((inv) => inv.status === req.query.status);
  }
  return { status: 200, body: rows.map((inv) => inv.id + "," + inv.customer + "," + inv.amount) };
}
`;

const EXPORT_FIX = `
// req: { user, query }. req.user comes from the session: { id, orgId, role }, or null.
// Gives back { status, body }. body is a list of CSV lines.
function exportInvoices(req, invoices) {
  if (!req.user) return { status: 401 };
  if (req.user.role !== "admin") return { status: 403 };

  // The tenant always comes from the session, never from the request.
  let rows = invoices.filter((inv) => inv.orgId === req.user.orgId);

  if (req.query.status) {
    rows = rows.filter((inv) => inv.status === req.query.status); // narrow rows, not all invoices
  }
  return { status: 200, body: rows.map((inv) => inv.id + "," + inv.customer + "," + inv.amount) };
}
`;

const EXPORT_HARNESS = `
// The access log, replayed. Leave these lines as they are.
function replay(path, user, query) {
  const res = exportInvoices({ user: user, query: query }, invoices);
  const ids = res.body ? res.body.map((line) => line.split(",")[0]).join(" ") : "-";
  console.log("GET " + path + " user=" + (user ? user.id : "-") + " org=" + (user ? user.orgId : "-") + " -> " + res.status + " rows: " + ids);
}
const mia = { id: 17, orgId: 1, role: "admin" };   // admin at organisation 1
const sam = { id: 41, orgId: 2, role: "admin" };   // admin at organisation 2
const lee = { id: 44, orgId: 2, role: "member" };  // member at organisation 2
replay("/export/invoices", mia, {});
replay("/export/invoices?status=paid", sam, { status: "paid" });
replay("/export/invoices?orgId=1", sam, { orgId: "1" });
replay("/export/invoices", lee, {});
`;

const permissionViolations: Lesson = {
  estimatedMinutes: 40,
  objectives: [
    { id: 'o1', text: 'Work through a data exposure: stop it, find out what leaked and to whom, fix it, test it and tell the people affected.' },
    { id: 'o2', text: 'Name four root causes: a missing object check, a tenant id taken from the request, a shared cached answer, and a job with no user.' },
    { id: 'o3', text: 'Fix an export route so every row comes from the signed-in user\'s own organisation.' },
    { id: 'o4', text: 'Explain how scoping every data lookup by tenant prevents a whole class of leaks.' },
  ],
  newTerms: [
    { term: 'tenant', plain: 'One customer organisation in an app that many organisations share. Each tenant must only ever see its own data.', concept: 'tenant' },
    { term: 'data exposure', plain: 'Private data reaching someone who should not see it, whether or not they went looking for it.' },
    { term: 'database', plain: 'A program that stores an app\'s data safely, so it can be found again later. You will meet databases properly in their own module.', concept: 'database' },
    { term: 'access log', plain: 'A list the server keeps of every request: when, which path, which user and what answer.' },
    { term: 'audit log', plain: 'A list of who did what to which data, and when, kept so it can be checked later.', concept: 'audit-log' },
    { term: 'cache', plain: 'A store of recent answers kept close by, so the same question can be answered at once next time.', concept: 'caching' },
    { term: 'background job', plain: 'Work the server does later, outside any request, such as building a report every night.', concept: 'background-jobs' },
    { term: 'tenant scoping', plain: 'Making every data lookup filter by the signed-in user\'s tenant, in one shared place, so no route can forget it.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A shared office building',
      intro: 'Several companies rent floors in one building. Each company\'s filing cabinets are on its own floor. Staff badges open only their own floor.',
      pairs: [
        { icon: '🏢', everyday: 'One company renting one floor', idea: 'A [[tenant]]: one customer organisation in a shared app' },
        { icon: '🗄️', everyday: 'A cabinet that hands files to anyone who names a floor', idea: 'A route that takes the organisation id from the request' },
        { icon: '📇', everyday: 'The reception desk\'s visitor book', idea: 'The [[access log]]: who asked for what, and when' },
        { icon: '🛗', everyday: 'A lift that only stops at the floor on your badge', idea: '[[tenant scoping|Tenant scoping]]: every lookup is limited to your own tenant' },
        { icon: '🧪', everyday: 'A test: try your badge on another company\'s floor', idea: 'Tests that try another tenant\'s data, and expect to be refused' },
      ],
      limits: 'A person on the wrong floor might notice the strange company name. A server never notices. And one bad route can copy a whole floor\'s files in a single request.',
    },
    {
      kind: 'text',
      heading: 'The incident',
      body: 'An invoicing app is shared by hundreds of small companies. On Tuesday, Sam, an admin at Kato Cycles, exports the invoices he marked "paid". The file holds invoices from Rivera Bakery, another customer.\n\nShe reports it at once. This is a [[data exposure]]: one tenant saw another tenant\'s private data.',
    },
    {
      kind: 'steps',
      heading: 'Working the incident',
      steps: [
        { title: '1. Stop the leak', detail: 'Turn off the export route, or block it at the router, straight away. Fix it properly afterwards.' },
        { title: '2. Find out what leaked', detail: 'Search the [[access log]] for every call to the export route. Which users called it, with which query strings, and since when?' },
        { title: '3. Work out the scope', detail: 'Replay each logged request against the buggy code, or a copy of it. List exactly which rows went to which users.' },
        { title: '4. Fix the cause and test it', detail: 'Fix the route, then add tests that try another tenant\'s data and expect to get none.' },
        { title: '5. Tell the people affected', detail: 'Tell each affected customer what was exposed and to whom. Depending on the data and the country, the law may also require you to report it.' },
        { title: '6. Write it up', detail: 'Record the timeline, the cause and what will stop it happening again. Blame the gap in the system, not a person.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Logs decide how bad it was',
      body: 'Without a record of requests, you cannot know who saw what. You would have to assume the worst: every customer\'s data, to everyone.\n\nAn [[access log]] records each request. An [[audit log]] goes further: who looked at or changed which records. Both must name the user and the tenant, never just a path.',
    },
    {
      kind: 'steps',
      heading: 'Four common root causes',
      steps: [
        { title: 'A missing object-level check', detail: 'One route forgets to check that the thing belongs to the person asking. You met this as IDOR.' },
        { title: 'The tenant id comes from the request', detail: 'The route reads orgId from the query string or the body. The sender can write any number there.' },
        { title: 'A cached answer shared between users', detail: 'A [[cache]] stores one user\'s page under a key without the user or tenant, then serves it to the next person.' },
        { title: 'A job with no user', detail: 'A [[background job]], such as a nightly report, runs outside any request. With no user to scope by, it may read every tenant\'s data.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Scope every lookup by tenant',
      body: 'Checks copied into many routes drift apart. One day somebody writes a new route and forgets.\n\n[[tenant scoping|Tenant scoping]] moves the rule into one place. Routes never read the invoice list directly. They call one function that takes the signed-in user and only gives back that user\'s tenant\'s rows. In a real app, that function adds "where the organisation is this one" to every [[database]] query.\n\nThe tenant always comes from the session, as `req.user.orgId`. Never from the path, the query string or the body.',
    },
    {
      kind: 'trace',
      heading: 'One function that cannot leak',
      intro: 'A small model: the only way to reach invoices is through `invoicesFor`, which filters by the user\'s own organisation.',
      code: 'const invoices = [\n  { id: "INV-101", orgId: 1 },\n  { id: "INV-201", orgId: 2 },\n];\nfunction invoicesFor(user) {\n  return invoices.filter((inv) => inv.orgId === user.orgId);\n}\nconst sam = { id: 41, orgId: 2 };\nconst mine = invoicesFor(sam);\nconsole.log(mine.length);\nconsole.log(mine[0].id);',
      steps: [
        { line: 1, say: 'Two invoices from two different tenants.', vars: { invoices: '[{ id: "INV-101", orgId: 1 }, { id: "INV-201", orgId: 2 }]' } },
        { line: 8, say: 'Sam is signed in. His organisation, 2, comes from the session.', vars: { sam: '{ id: 41, orgId: 2 }' } },
        { line: 9, say: 'A route asks for "my invoices". It has no way to name another organisation.', vars: { sam: '{ id: 41, orgId: 2 }' } },
        { line: 6, say: 'The filter keeps only rows whose orgId matches Sam\'s.', vars: { sam: '{ id: 41, orgId: 2 }' } },
        { line: 10, say: 'Only one invoice comes back.', vars: { mine: '[{ id: "INV-201", orgId: 2 }]' }, out: '1' },
        { line: 11, say: 'And it is organisation 2\'s own.', vars: { mine: '[{ id: "INV-201", orgId: 2 }]' }, out: 'INV-201' },
      ],
    },
    {
      kind: 'steps',
      heading: 'Prevention that lasts',
      steps: [
        { title: 'Central rules', detail: 'Keep authorization in shared middleware and one rule function, as the access control lesson showed.' },
        { title: 'Tenant scoping in the data layer', detail: 'Every lookup goes through functions that filter by the user\'s tenant.' },
        { title: 'Tests that try other tenants', detail: 'For every route, sign in as tenant 2 and ask for tenant 1\'s ids. Expect 404, 403 or an empty list.' },
        { title: 'Cache keys with the user', detail: 'Any cached answer that depends on who asks must have the tenant and user in its key.' },
        { title: 'Jobs run as someone', detail: 'Give each background job the tenant it works for, and scope its lookups the same way.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'A second filter must narrow the first',
      body: 'A classic slip: the route filters by tenant, then applies an extra filter, such as status. But it starts the second filter from the full list again, not from the tenant\'s rows. The tenant filter is silently lost.\n\nEvery extra filter must start from rows that are already scoped.',
    },
    {
      kind: 'summary',
      points: [
        'In a data exposure: stop the leak, use the logs to find exactly what leaked to whom, fix, test, tell, and write it up.',
        'Common causes: a missing object check, a tenant id from the request, a cache shared between users, and jobs with no user.',
        'Take the tenant from the session, never from the path, the query string or the body.',
        'Scope every lookup by tenant in one shared place, so no route can forget it.',
        'Test every route with another tenant\'s ids, and expect to see nothing.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Letting the request choose the organisation, "for support staff".', why: 'Anyone who can call the route can type another organisation\'s number.', fix: 'Take the tenant from req.user. Give support staff a separate, checked admin route.' },
    { mistake: 'Starting an extra filter from the full list.', why: 'The tenant filter is lost, and rows from every tenant come back.', fix: 'Apply each extra filter to the rows you already scoped.' },
    { mistake: 'Writing logs with no user or tenant.', why: 'After a leak, nobody can tell who saw what, so you must assume everyone saw everything.', fix: 'Record the user, the tenant, the path and the answer for every request.' },
  ],
  realWorld: [
    'Apps shared by many companies often scope every query by tenant in one place, so a forgotten filter cannot reach other customers.',
    'In many countries, data protection laws require companies to report serious leaks of personal data quickly, sometimes within days.',
    'Security teams test each new route by signing in as one customer and asking for another customer\'s ids.',
  ],
  activities: [
    {
      kind: 'debug',
      id: 'fix-export-leak',
      title: 'The Leaky Export',
      brief: 'An export showed one customer another customer\'s invoices. Read the ticket and the access log, then fix `exportInvoices` so every test passes.',
      difficulty: 3,
      xp: 170,
      hints: [
        'Look at the second and third lines of the log. Which rows did user 41, from organisation 2, receive?',
        'Where does orgId come from? Can the person sending the request change it?',
        'Use req.user.orgId only. Ignore req.query.orgId completely.',
        'The status filter starts from invoices again. It should start from rows.',
      ],
      ticket: {
        title: 'SEC-311: Kato Cycles saw Rivera Bakery\'s invoices in an export',
        reporter: 'Kato Cycles (customer)',
        severity: 'critical',
        body: 'Sam, an admin at Kato Cycles (organisation 2), exported his paid invoices. The file included INV-101 from Rivera Bakery. The export route is already switched off. Wanted: an export must only ever hold the signed-in user\'s own organisation\'s invoices, whatever the query string says. Only admins may export.',
      },
      evidence: [
        {
          label: 'Access log, export route, replayed against the buggy code',
          content: 'GET /export/invoices user=17 org=1 -> 200 rows: INV-101 INV-102\nGET /export/invoices?status=paid user=41 org=2 -> 200 rows: INV-101 INV-201\nGET /export/invoices?orgId=1 user=41 org=2 -> 200 rows: INV-101 INV-102\nGET /export/invoices user=44 org=2 -> 403 rows: -',
        },
        {
          label: 'Organisations',
          content: 'org 1: Rivera Bakery (invoices INV-101, INV-102)\norg 2: Kato Cycles (invoices INV-201, INV-202)',
        },
      ],
      buggyCode: `${EXPORT_MODEL}${EXPORT_BUG}${EXPORT_HARNESS}`,
      tests: [
        { id: 't1', description: 'An admin at organisation 1 gets both of their own invoices', assert: '(() => { const r = exportInvoices({ user: { id: 17, orgId: 1, role: "admin" }, query: {} }, invoices); return r.status === 200 && r.body.length === 2 && r.body.every((l) => l.startsWith("INV-1")); })()' },
        { id: 't2', description: 'Asking for ?orgId=1 from organisation 2 still gives only organisation 2\'s rows', assert: '(() => { const r = exportInvoices({ user: { id: 41, orgId: 2, role: "admin" }, query: { orgId: "1" } }, invoices); return r.status === 200 && r.body.every((l) => l.startsWith("INV-2")); })()' },
        { id: 't3', description: '?status=paid from organisation 2 gives only its own paid invoice', assert: '(() => { const r = exportInvoices({ user: { id: 41, orgId: 2, role: "admin" }, query: { status: "paid" } }, invoices); return r.status === 200 && r.body.length === 1 && r.body[0] === "INV-201,Kato Cycles,1250"; })()' },
        { id: 't4', description: 'A member gets 403, and nobody signed in gets 401', assert: 'exportInvoices({ user: { id: 44, orgId: 2, role: "member" }, query: {} }, invoices).status === 403 && exportInvoices({ user: null, query: {} }, invoices).status === 401' },
        { id: 't5', description: 'An organisation with no invoices gets an empty export, whatever it asks for', assert: '(() => { const r = exportInvoices({ user: { id: 50, orgId: 3, role: "admin" }, query: { orgId: "2", status: "open" } }, invoices); return r.status === 200 && r.body.length === 0; })()' },
      ],
      rootCause: 'There were two bugs.\n\n**The tenant came from the request.** `req.query.orgId` let any admin pick any organisation. Sam\'s ?orgId=1 request got all of Rivera Bakery\'s invoices.\n\n**The status filter threw the tenant filter away.** It started again from `invoices` instead of `rows`. So ?status=paid gave paid invoices from every organisation. That is how the leak was found. The fix takes the tenant from `req.user.orgId` only, and narrows `rows`.',
      solution: `${EXPORT_MODEL}${EXPORT_FIX}${EXPORT_HARNESS}`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'permission-check',
      title: 'Whose Data Is This?',
      brief: 'Find the cause of each leak, and choose what to do first when one happens.',
      difficulty: 3,
      xp: 130,
      passThreshold: 0.8,
      hints: ['Ask: where does this route learn which tenant is asking?', 'Ask: could a different user ever receive this answer?'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'What is wrong with this route?',
          code: 'app.get("/reports", requireUser, (req, res) => {\n  const rows = reports.filter((r) => r.orgId === Number(req.query.orgId));\n  res.json(rows);\n});',
          options: [
            { id: 'a', text: 'The organisation comes from the query string, so anyone signed in can read any organisation\'s reports.' },
            { id: 'b', text: 'Nothing: requireUser makes sure the person is signed in.', feedback: 'Being signed in says who you are. It does not stop you typing another organisation\'s number.' },
            { id: 'c', text: 'Number() might turn the id into the wrong number.', feedback: 'It turns "1" into 1 correctly. The problem is who chooses the id.' },
          ],
          correct: ['a'],
          explanation: 'Filter by req.user.orgId, which comes from the session. The sender cannot change it.',
        },
        {
          id: 'q2', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'const rows = [\n  { org: 1, status: "paid" },\n  { org: 2, status: "paid" },\n  { org: 2, status: "open" },\n];\nlet mine = rows.filter((r) => r.org === 2);\nmine = rows.filter((r) => r.status === "paid");\nconsole.log(mine.length);',
          accept: ['2'],
          explanation: 'The second filter starts from rows, not mine. It finds both paid rows, including organisation 1\'s. The tenant filter was lost.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'You have just learned that an export route leaks data between customers. What do you do first?',
          options: [
            { id: 'a', text: 'Switch the route off, so the leak stops while you investigate.' },
            { id: 'b', text: 'Spend a day finding the exact bug before changing anything.', feedback: 'Every hour it stays on, more data may leak. Stop it first, then investigate.' },
            { id: 'c', text: 'Email every customer before you know what leaked.', feedback: 'You will tell them, but first stop the leak and find out what was exposed.' },
          ],
          correct: ['a'],
          explanation: 'Stop the leak, then use the logs to find the scope, then fix, test and tell the people affected.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'A dashboard answer is cached under the key "dashboard". Ada, from one company, loads it. Then Bo, from another company, loads it. What does Bo see?',
          options: [
            { id: 'a', text: 'Ada\'s dashboard, because the cache key does not include the user or tenant.' },
            { id: 'b', text: 'His own dashboard, because the server checks who he is.', feedback: 'The cached answer is sent before any code builds a new one for Bo.' },
            { id: 'c', text: 'An empty page.', feedback: 'The cache has an entry under that key, so it sends it.' },
          ],
          correct: ['a'],
          explanation: 'Any cached answer that depends on who asks must have the tenant and user in its key.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'The app has no access log. After a leak, what can you say about who saw what?',
          options: [
            { id: 'a', text: 'Almost nothing. You may have to assume that any customer could have seen any data.' },
            { id: 'b', text: 'Exactly who saw what, by reading the code.', feedback: 'The code shows what could happen. Only a record of requests shows what did happen.' },
            { id: 'c', text: 'That nobody saw anything, since nobody complained.', feedback: 'Most people who receive extra data never report it.' },
          ],
          correct: ['a'],
          explanation: 'Logs with the user, the tenant and the path turn "maybe everyone" into an exact list.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept',
          prompt: 'Select ALL the habits that prevent leaks between tenants.',
          options: [
            { id: 'a', text: 'Every lookup goes through a function that filters by the signed-in user\'s tenant' },
            { id: 'b', text: 'Tests that sign in as one tenant and ask for another tenant\'s ids' },
            { id: 'c', text: 'Cache keys that include the tenant and user' },
            { id: 'd', text: 'Taking the tenant id from the request body, because the page always sends the right one', feedback: 'The sender controls the body and can send any id.' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: 'Scope centrally, test with other tenants, and never let a cached answer cross from one user to another.',
        },
      ],
    },
  ],
  masteryRequires: ['fix-export-leak', 'permission-check'],
};

/* ================================================================== */
/* real.stale-data                                                     */
/* ================================================================== */

const STALE_MODEL = `// A small model of the TanStack Query cache in a notes app.
// An entry looks like: { key: ["notes", 42], data: ..., updatedAt: 1000, invalidated: false }
// Times are in milliseconds. Here a refetch is instant; the real library
// keeps showing the old data while it fetches in the background.
const server = { notes: [{ id: 42, title: "Shoping list" }, { id: 7, title: "Ideas" }] };
const requests = [];       // every fetch the cache sends to the server
const STALE_TIME = 300000; // data stays fresh for 5 minutes
const cache = [{ key: ["users", 1], data: { name: "Ada" }, updatedAt: 0, invalidated: false }];

function startsWith(key, prefix) {
  return prefix.length <= key.length && prefix.every((part, i) => key[i] === part);
}
function invalidate(prefix) {
  for (const entry of cache) {
    if (startsWith(entry.key, prefix)) entry.invalidated = true;
  }
}
function fetchFromServer(key) {
  requests.push(key.join("/"));
  if (key.length === 1) return server.notes.map((n) => ({ id: n.id, title: n.title }));
  const note = server.notes.find((n) => n.id === key[1]);
  return { id: note.id, title: note.title };
}
// Like useQuery: use the cached data while it is fresh, otherwise fetch it again.
function read(key, now) {
  let entry = cache.find((e) => startsWith(e.key, key) && e.key.length === key.length);
  if (entry && !entry.invalidated && now - entry.updatedAt < STALE_TIME) return entry.data;
  if (!entry) {
    entry = { key: key };
    cache.push(entry);
  }
  entry.data = fetchFromServer(key);
  entry.updatedAt = now;
  entry.invalidated = false;
  return entry.data;
}
`;

const STALE_BUG = `
// Like a mutation with onSuccess: save the new title, then refresh the cache.
function renameNote(id, title) {
  const note = server.notes.find((n) => n.id === id);
  note.title = title; // the server saves the change
  invalidate(["note", id]);
}
`;

const STALE_FIX = `
// One place that builds every notes key, so they always match.
const noteKeys = {
  all: ["notes"],
  detail: (id) => ["notes", id],
};

// Like a mutation with onSuccess: save the new title, then refresh the cache.
function renameNote(id, title) {
  const note = server.notes.find((n) => n.id === id);
  note.title = title; // the server saves the change
  invalidate(noteKeys.all); // matches ["notes"] and every ["notes", id]
}
`;

const STALE_HARNESS = `
// The incident, replayed. Leave these lines as they are.
const titles = (list) => list.map((n) => n.title).join(", ");
console.log("0 ms     list: " + titles(read(["notes"], 0)));
console.log("0 ms     note 42: " + read(["notes", 42], 0).title);
renameNote(42, "Shopping list");
console.log("1000 ms  renamed note 42 to Shopping list");
const listAfter = read(["notes"], 2000);
const noteAfter = read(["notes", 42], 2000);
console.log("2000 ms  list: " + titles(listAfter));
console.log("2000 ms  note 42: " + noteAfter.title);
console.log("requests: " + requests.join(" | "));
`;

const staleData: Lesson = {
  estimatedMinutes: 35,
  objectives: [
    { id: 'o1', text: 'List the usual reasons a screen shows old data: a missed invalidation, a wrong key, a long staleTime, a stored copy, a browser cache, or old code.' },
    { id: 'o2', text: 'Predict which cache entries a query key prefix matches.' },
    { id: 'o3', text: 'Fix a mutation that invalidates the wrong key, using one shared key factory.' },
    { id: 'o4', text: 'Choose the right fix for each cause, from invalidation to `Cache-Control: no-store`.' },
  ],
  newTerms: [
    { term: 'cache', plain: 'A store of copies kept close by. The next time you need the same thing, it is there at once.', concept: 'caching' },
    { term: 'stale data', plain: 'Data on screen that is no longer true, because it changed on the server after it was fetched.' },
    { term: 'key factory', plain: 'One small object that builds every query key for a kind of data, so all the code uses exactly the same keys.' },
    { term: 'header', plain: 'A "name: value" line at the top of a request or response that describes the message, such as Cache-Control: no-store.', concept: 'headers' },
    { term: 'Cache-Control', plain: 'A response header that tells browsers whether, and for how long, they may keep a copy of the answer. no-store means "never keep a copy".' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A shop window that nobody updates',
      intro: 'A bakery puts its price list in the window every morning. One day the prices change at the till, but the window still shows the old list.',
      pairs: [
        { icon: '🪟', everyday: 'The price list in the window', idea: 'The query [[cache]]: copies of server data shown on screen' },
        { icon: '🧾', everyday: 'The real prices at the till', idea: 'The server, which owns the true data' },
        { icon: '📣', everyday: 'Telling the window dresser "prices changed"', idea: 'Invalidating the right query after a mutation' },
        { icon: '🏷️', everyday: 'The dresser checks the "Prices" sign, but you said "Price"', idea: 'A query key that almost matches, and so matches nothing' },
        { icon: '📸', everyday: 'A customer\'s photo of yesterday\'s window', idea: 'A copy in useState, or in the browser\'s own cache, that nobody updates' },
      ],
      limits: 'A window dresser might notice that one word is close to another. Code compares keys exactly. And a window has one copy, while your data may have copies in several tabs, several caches and old versions of your code.',
    },
    {
      kind: 'text',
      heading: 'The incident',
      body: 'People rename a note in the editor, then go back to their list. The list still shows the old title. Ten minutes later, or after a reload, it is right.\n\nOther reports sound alike. "My other tab shows the old title." "After your update, the app looked broken until I reloaded." This is [[stale data]]: the screen shows something that is no longer true.',
    },
    {
      kind: 'steps',
      heading: 'Six ways a screen goes stale',
      steps: [
        { title: 'No invalidation after a mutation', detail: 'The server has the change, but nobody told the cache. It keeps the old copy until staleTime runs out.' },
        { title: 'The wrong key', detail: 'The mutation invalidates `["note", 42]`, but the queries are named `["notes", 42]` and `["notes"]`. Nothing matches.' },
        { title: 'A long staleTime', detail: 'With staleTime set to an hour, data counts as fresh for an hour. Nothing refetches it, even on window focus.' },
        { title: 'A copy in local state', detail: '`useState(data)` copies the data once. Later answers never reach the copy.' },
        { title: 'The browser\'s own cache', detail: 'The server sent `Cache-Control: max-age=600`. For ten minutes, the browser may answer fetch from its own copy, without asking the server.' },
        { title: 'Old code in an old tab', detail: 'After a new version goes live, a tab opened yesterday still runs yesterday\'s JavaScript. It may expect data in an old shape.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Keys are compared exactly',
      body: 'You met `invalidateQueries`. It marks every query whose key **starts with** the key you give it. `["notes"]` matches `["notes"]` and `["notes", 42]`.\n\nBut the match is exact, item by item. "note" is not "notes", and 42 the number is not "42" the text. A key that is almost right matches nothing, and nothing warns you.',
    },
    {
      kind: 'trace',
      heading: 'Which keys does a prefix match?',
      intro: '`startsWith` is a small model of how invalidation picks queries. Watch the last check fail by one letter.',
      code: 'function startsWith(key, prefix) {\n  return prefix.every((part, i) => key[i] === part);\n}\nconsole.log(startsWith(["notes", 42], ["notes"]));\nconsole.log(startsWith(["notes"], ["notes"]));\nconsole.log(startsWith(["notes", 42], ["note", 42]));',
      steps: [
        { line: 4, say: 'Does `["notes", 42]` start with `["notes"]`? Compare item 0: "notes" and "notes".' },
        { line: 2, say: 'Every item of the prefix matches. So invalidating `["notes"]` refreshes note 42 too.', out: 'true' },
        { line: 5, say: 'The list key itself matches as well.' },
        { line: 2, say: 'Same items, same order.', out: 'true' },
        { line: 6, say: 'The buggy mutation\'s prefix: `["note", 42]`.' },
        { line: 2, say: 'Item 0 is "notes" in the key, but "note" in the prefix. One letter, and nothing matches.', out: 'false' },
      ],
    },
    {
      kind: 'code',
      heading: 'One key factory for every notes key',
      language: 'jsx',
      code: `export const noteKeys = {
  all: ['notes'],
  detail: (id) => ['notes', id],
};

useQuery({ queryKey: noteKeys.detail(id), queryFn: () => fetchNote(id) });

useMutation({
  mutationFn: renameNote,
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: noteKeys.all }); // the list and every note
  },
});`,
      caption: 'A [[key factory]] is the single place where notes keys are spelled. Queries and mutations both use it, so they cannot drift apart.',
    },
    {
      kind: 'steps',
      heading: 'The fix for each cause',
      steps: [
        { title: 'Invalidate after every mutation', detail: 'In onSuccess, invalidate every query the change might affect, using the key factory.' },
        { title: 'Keep refetch on focus', detail: 'TanStack Query refetches stale queries when the window gets focus again. That fixes most "other tab" reports. Do not switch it off without a reason.' },
        { title: 'Pick staleTime per kind of data', detail: 'Long for data that rarely changes, short or zero for data people edit.' },
        { title: 'Read data straight from useQuery', detail: 'Do not copy it into useState. Change it with a mutation.' },
        { title: 'Tell browsers not to keep private answers', detail: 'Send a [[Cache-Control]] [[header]] of `no-store` on private data, so fetch always asks the server. Leave the caching to TanStack Query.' },
        { title: 'Check the app version', detail: 'Let the app ask the server which version is live. When it changes, ask the person to reload.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Optimistic updates that are never undone',
      body: 'An optimistic update shows the new title before the server answers. If the server then says no, the screen must go back to the old title. Otherwise the screen shows a change that never happened.\n\nAlways keep what you need to undo it. And after the mutation settles, success or failure, invalidate the query so the screen ends up matching the server.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Typing keys by hand is the trap',
      body: 'Most stale-list bugs are keys typed by hand in two places: `["notes"]` in the query and `["note"]` in the mutation. Nothing fails. The list just quietly stays old.\n\nBuild every key in one key factory, and use it everywhere.',
    },
    {
      kind: 'summary',
      points: [
        'Stale data means the screen shows something the server no longer holds.',
        'Invalidate after every mutation. The prefix must match exactly, item by item.',
        'One key factory builds every key, so queries and mutations always agree.',
        'Keep refetch on focus, choose staleTime per kind of data, and never copy query data into useState.',
        'Send `Cache-Control: no-store` on private data, and undo optimistic updates that fail.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Typing the same query key by hand in several files.', why: 'A small difference, such as "note" and "notes", makes invalidation match nothing, and no error appears.', fix: 'Build every key with one key factory.' },
    { mistake: 'Setting a long staleTime on data people edit.', why: 'Data counts as fresh for that long, so it is not refetched, even when you come back to the window.', fix: 'Use a short staleTime for editable data, and invalidate after changes.' },
    { mistake: 'Letting the browser keep copies of private answers.', why: 'With a max-age, fetch may get the browser\'s old copy, so even a refetch shows old data.', fix: 'Send `Cache-Control: no-store` on private data.' },
  ],
  realWorld: [
    'Teams often keep one file of key factories per kind of data, such as noteKeys and userKeys.',
    'Mail and chat apps refresh their lists when you come back to the tab, which is refetch on focus at work.',
    'Many web apps ask the server for the live version number now and then, and show "A new version is ready. Reload?"',
  ],
  activities: [
    {
      kind: 'debug',
      id: 'fix-stale-list',
      title: 'The Title That Will Not Change',
      brief: 'After renaming a note, the list still shows the old title. Read the ticket and the output, then fix `renameNote` so every test passes.',
      difficulty: 3,
      xp: 160,
      hints: [
        'Look at the requests line in the output. Was the list fetched again after the rename?',
        'Compare the key renameNote invalidates with the keys the cache really holds.',
        'Write a key factory: const noteKeys = { all: ["notes"], detail: (id) => ["notes", id] }.',
        'Invalidate noteKeys.all. It matches the list and every single note, but not ["users", 1].',
      ],
      ticket: {
        title: 'NOTES-204: Renamed notes keep their old title in the list',
        reporter: 'Customer support',
        severity: 'medium',
        body: 'A customer renamed "Shoping list" to "Shopping list". The editor showed the new title, but the list and the note page kept the old one for several minutes. Wanted: after a rename, the list and the note show the new title on their next read. Do not refresh unrelated data, such as users.',
      },
      evidence: [
        {
          label: 'Model output: the rename replayed',
          content: '0 ms     list: Shoping list, Ideas\n0 ms     note 42: Shoping list\n1000 ms  renamed note 42 to Shopping list\n2000 ms  list: Shoping list, Ideas\n2000 ms  note 42: Shoping list\nrequests: notes | notes/42',
        },
        {
          label: 'Cache entries after the rename',
          content: 'key ["users", 1]   invalidated: false\nkey ["notes"]      invalidated: false   fresh for 5 minutes\nkey ["notes", 42]  invalidated: false   fresh for 5 minutes',
        },
      ],
      buggyCode: `${STALE_MODEL}${STALE_BUG}${STALE_HARNESS}`,
      tests: [
        { id: 't1', description: 'After the rename, the list shows the new title', assert: 'listAfter[0].title === "Shopping list"' },
        { id: 't2', description: 'After the rename, note 42 shows the new title', assert: 'noteAfter.title === "Shopping list"' },
        { id: 't3', description: 'Unrelated data, the users entry, is not invalidated', assert: 'cache.find((e) => e.key[0] === "users").invalidated === false' },
        { id: 't4', description: 'The list is fetched again exactly once after the rename', assert: 'requests.filter((r) => r === "notes").length === 2' },
      ],
      rootCause: 'The mutation invalidated `["note", 42]`, singular. The cache holds `["notes"]` and `["notes", 42]`. Keys are compared exactly, so nothing matched. Both entries stayed fresh for 5 minutes, and the old title stayed on screen.\n\nThe fix adds one key factory and invalidates `noteKeys.all`, `["notes"]`. That matches the list and every note, and leaves users alone.',
      solution: `${STALE_MODEL}${STALE_FIX}${STALE_HARNESS}`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'stale-check',
      title: 'Why Is It Still Old?',
      brief: 'Find the cause of each stale screen, and choose the fix that matches it.',
      difficulty: 3,
      xp: 120,
      passThreshold: 0.8,
      hints: ['Does the invalidation key really match the query key?', 'Who is answering: TanStack Query, the browser, or the server?'],
      questions: [
        {
          id: 'q1', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? Write each printed line, separated by a space.',
          code: 'function startsWith(key, prefix) {\n  return prefix.every((part, i) => key[i] === part);\n}\nconsole.log(startsWith(["notes", 7], ["notes"]));\nconsole.log(startsWith(["notes", 7], ["notes", "7"]));',
          accept: ['true false'],
          explanation: 'The first prefix matches item by item. In the second, 7 the number is not "7" the text, so nothing matches.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'After adding a note, the list does not change. Why?',
          code: `useQuery({ queryKey: ['notes', 'list'], queryFn: fetchNotes });

useMutation({
  mutationFn: addNote,
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ['note-list'] }),
});`,
          codeLanguage: 'jsx',
          options: [
            { id: 'a', text: 'The keys do not match: `["note-list"]` is not a prefix of `["notes", "list"]`.' },
            { id: 'b', text: 'invalidateQueries only works inside useQuery.', feedback: 'Calling it in onSuccess is the normal place. The key is the problem.' },
            { id: 'c', text: 'The list needs a reload of the page.', feedback: 'A reload hides the bug. With a matching key, the list refetches by itself.' },
          ],
          correct: ['a'],
          explanation: 'Build both keys from one key factory, such as noteKeys.all, so they always match.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'The notes server sends `Cache-Control: max-age=600` with the notes list. After a rename, the list is invalidated and refetched, but still shows the old title. Why?',
          options: [
            { id: 'a', text: 'The browser answered the refetch from its own copy, without asking the server.' },
            { id: 'b', text: 'TanStack Query ignored the invalidation.', feedback: 'It did refetch. But the fetch was answered by the browser\'s stored copy.' },
            { id: 'c', text: 'The server did not save the rename.', feedback: 'The server has the new title. The request just never reached it.' },
          ],
          correct: ['a'],
          explanation: 'For private data that changes, send `Cache-Control: no-store`, and let TanStack Query do the caching.',
        },
        {
          id: 'q4', type: 'choice', style: 'code-reading',
          prompt: 'The note title on screen never updates after the first load. What is wrong?',
          code: `const { data } = useQuery({ queryKey: noteKeys.detail(id), queryFn: () => fetchNote(id) });
const [title, setTitle] = useState(data?.title);`,
          codeLanguage: 'jsx',
          options: [
            { id: 'a', text: 'useState copies the title once, on the first render, and never follows the cache.' },
            { id: 'b', text: 'The query key is wrong.', feedback: 'noteKeys.detail(id) is fine. The copy is the problem.' },
            { id: 'c', text: 'data?.title can never have a value.', feedback: 'It fills in once the answer arrives. The useState copy just does not hear about it.' },
          ],
          correct: ['a'],
          explanation: 'Read `data.title` straight from useQuery on every render.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'A note is renamed in one tab. The other tab shows the old title until the person clicks back into it, then shows the new one. Which setting made it update?',
          options: [
            { id: 'a', text: 'Refetch on window focus, which is on by default' },
            { id: 'b', text: 'A very long staleTime', feedback: 'A long staleTime keeps data fresh, so it would stop this refetch.' },
            { id: 'c', text: 'gcTime', feedback: 'gcTime says how long unused data stays in the cache. It does not trigger refetches.' },
          ],
          correct: ['a'],
          explanation: 'Stale queries are refetched when the window gets focus again. Keep it on for data people edit.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept',
          prompt: 'Select ALL the changes that help prevent stale data.',
          options: [
            { id: 'a', text: 'Build every query key with one key factory' },
            { id: 'b', text: 'Invalidate the affected queries after each mutation' },
            { id: 'c', text: 'Undo an optimistic update when the server says no' },
            { id: 'd', text: 'Copy query data into useState so it is easy to change', feedback: 'That makes a second copy that never follows the cache.' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: 'Matching keys, invalidating after changes and undoing failed optimistic updates keep the screen in step with the server.',
        },
      ],
    },
  ],
  masteryRequires: ['fix-stale-list', 'stale-check'],
};

/** Lessons keyed by topic id. */
export const realRequestsLessons: Record<TopicId, Lesson> = {
  'real.duplicate-submissions': duplicateSubmissions,
  'real.network-interruptions': networkInterruptions,
  'real.slow-apis': slowApis,
  'real.retry-logic': retryLogic,
  'real.invalid-tokens': invalidTokens,
  'real.permission-violations': permissionViolations,
  'real.stale-data': staleData,
};
