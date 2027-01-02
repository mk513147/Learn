import type { CodeTest, Lesson, TopicId } from '../types';
import { beCheck } from './be-kit';

/**
 * Lessons for: arch.fault-tolerance, arch.event-driven, arch.distributed, arch.consistency, arch.trade-offs.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). Each
 * lesson only uses ideas from its own topic and its prerequisites; `npm test`
 * checks this, and runs every trace and code lab.
 *
 * Prerequisite chains worth knowing while editing:
 * - fault-tolerance sits on high-availability → load-balancing → scaling →
 *   monolith → be.controllers-services. Promises, throw, databases, caching
 *   and "API" are NOT in its chain, so its labs are plain synchronous models.
 * - event-driven sits on queues → be.background-jobs. Databases, microservices
 *   and new Map/Set are not in its chain.
 * - distributed adds microservices; still no databases or timestamps (defined
 *   as new words).
 * - consistency adds db.transactions, so SQL and transactions are known, but
 *   replicas are a new word.
 * - trade-offs is the capstone: it can use everything above, but not deploy,
 *   caching or event-driven words.
 */

/* Checks for the labs of this file. Each says in plain words what it found. */

/** Each call (code) gives back exactly this value. */
const gives = (id: string, description: string, ...pairs: [call: string, want: unknown][]): CodeTest =>
  beCheck(id, description, pairs.map(([call, want]) => `gave(${JSON.stringify(call)}, ${call}, ${JSON.stringify(want)});`).join(' '));

/** The circuit breaker: set(state, failures, openedAt), the services up and down, and ends(state, failures). */
const breakerCheck = (id: string, description: string, body: string): CodeTest =>
  beCheck(id, description, `let calls = 0; const up = () => { calls = calls + 1; return true; }; const down = () => { calls = calls + 1; return false; }; const set = (state, failures, openedAt) => { breaker.state = state; breaker.failures = failures; breaker.openedAt = openedAt; }; const ends = (state, failures) => { same("The state", breaker.state, state); if (failures !== undefined) same("The number of failures", breaker.failures, failures); }; ${body}`);

/** fetchStock with a service that answers by the number of the try. A service that is down works after 1000 tries, so that an endless loop stops. */
const stockCheck = (id: string, description: string, body: string): CodeTest =>
  beCheck(id, description, `const run = (service, chance = 1) => { const waits = []; let calls = 0; const r = fetchStock(() => { calls = calls + 1; return service(calls); }, (ms) => waits.push(ms), () => chance); must(r !== null && typeof r === "object", "fetchStock gave back " + show(r) + ". It should be an object with ok and tries."); return { r, waits, calls }; }; const down = (n) => n > 1000; const waited = (waits, want) => { const got = waits.slice(0, 6).join(", "); must(got === want, "The waits are: " + (got || "none at all") + ". They should be: " + want + "."); }; ${body}`);

/* ================================================================== */
/* arch.fault-tolerance                                                 */
/* ================================================================== */

const faultTolerance: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Explain why every network call needs a timeout, and what happens without one.' },
    { id: 'o2', text: 'Predict the waits of a retry loop with exponential backoff, and say when a retry is safe.' },
    { id: 'o3', text: 'Build a circuit breaker that moves between closed, open and half-open.' },
    { id: 'o4', text: 'Choose a fallback, such as showing part of a page, when one service is down.' },
  ],
  newTerms: [
    { term: 'fault tolerance', plain: 'A system\'s ability to keep working, perhaps with less, when one of its parts fails.' },
    { term: 'dependency', plain: 'Another service your code calls and needs, such as a payment service or a stock service.' },
    { term: 'timeout', plain: 'A time limit on a call. If no answer comes back in time, you stop waiting and treat the call as failed.' },
    { term: 'transient failure', plain: 'A failure that fixes itself after a moment, such as a busy service or one lost network packet.' },
    { term: 'exponential backoff', plain: 'Waiting longer after each failed try, usually twice as long: 100 ms, then 200 ms, then 400 ms.', concept: 'circuit-breaker' },
    { term: 'jitter', plain: 'A random part added to each wait, so that many clients do not all try again at the same moment.', concept: 'circuit-breaker' },
    { term: 'retry storm', plain: 'A flood of repeated tries from many callers. It keeps a struggling service down instead of letting it recover.', concept: 'retry-storm' },
    { term: 'retry budget', plain: 'A cap on how many retries a caller may add, such as "retries may add at most 10% extra calls".', concept: 'retry-storm' },
    { term: 'circuit breaker', plain: 'A guard around calls to one dependency. After too many failures it stops calling for a while and fails at once instead.', concept: 'circuit-breaker' },
    { term: 'bulkhead', plain: 'A separate, limited pool of connections or workers for each dependency, so one slow dependency cannot use them all up.', concept: 'circuit-breaker' },
    { term: 'graceful degradation', plain: 'Carrying on with less when a part fails: showing the rest of the page, or an older saved copy, instead of an error.', concept: 'compat' },
    { term: 'load shedding', plain: 'Turning some requests away quickly on purpose when a server is overloaded, so it can still serve the rest well.', concept: 'retry-storm' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Fault tolerance is like phoning a busy shop',
      intro: 'You need to order from a shop, but its phone line is unreliable. Sensible people have habits for this. Each one has a twin in software.',
      pairs: [
        { icon: '⏰', everyday: 'You hang up after the phone has rung for a minute', idea: 'A [[timeout]]: stop waiting after a set time' },
        { icon: '📞', everyday: 'You call back after 1 minute, then 2, then 4', idea: '[[exponential backoff|Exponential backoff]]: wait longer after each failed try' },
        { icon: '🎲', everyday: 'Everyone in town waits a slightly different time before calling back', idea: '[[jitter|Jitter]]: random waits, so callers do not all retry at once' },
        { icon: '🔌', everyday: 'After five failed calls, you stop calling for an hour, then try once', idea: 'A [[circuit breaker]]: stop calling a failing service, then test it with one call' },
        { icon: '🚪', everyday: 'The bakery and the butcher have separate phone lines', idea: 'A [[bulkhead]]: one jammed line cannot block the others' },
        { icon: '🥪', everyday: 'The shop is closed, so you make a sandwich from what is at home', idea: '[[graceful degradation|Graceful degradation]]: carry on with less instead of giving up' },
      ],
      limits: 'One person redialling a shop does little harm. In software, thousands of callers may retry at the same moment, and their retries alone can keep a struggling service down. Software also makes these choices in milliseconds, with no person deciding.',
    },
    {
      kind: 'text',
      heading: 'Expect things to fail',
      body: 'High availability adds spare copies, so no single machine can take the whole system down. But your code still calls other services, and calls still fail. A service can be down, overloaded, or just slow.\n\n**[[fault tolerance|Fault tolerance]]** is about what each call does when that happens. The aim is simple: one broken [[dependency]] should not break everything else.\n\nA slow dependency is often worse than a dead one. A service that is down often fails quickly, for example by refusing the connection. A slow one keeps your requests waiting, and every waiting request holds memory and a connection.',
    },
    {
      kind: 'text',
      heading: 'Rule 1: put a timeout on every call',
      body: 'A [[timeout]] is a time limit on a call. Many network clients wait a very long time by default, and some never give up at all.\n\nPicture a product page that calls a slow reviews service with no timeout. Each visitor\'s request waits. New visitors arrive and wait too. Soon the server has no room left, and even pages that never needed reviews stop loading.\n\nChoose the limit from how long the call normally takes. If it usually answers in 50 ms, a limit of a second or two is plenty.',
    },
    {
      kind: 'pipeline',
      heading: 'How a server fills up with waiting requests',
      intro: 'This server can hold 100 requests at once: it has 100 places. Every second, 20 visitors open a product page.',
      stages: [
        { name: 'All is well', detail: 'The reviews service answers in 50 ms. Each request is done almost at once, and its place is free again.', view: 'places in use:    1 of 100' },
        { name: 'Reviews hang', detail: 'The reviews service stops answering. Nobody set a time limit, so every request waits. Each second adds 20 more.', view: 'after 1 second:  20 of 100\nafter 3 seconds: 60 of 100' },
        { name: 'Full', detail: 'After 5 seconds, every place is taken by a request that only waits. A visitor opens the contact page, which needs no reviews. There is no place for it either.', view: 'after 5 seconds: 100 of 100\ncontact page → no free place' },
        { name: 'With a limit of 1 second', detail: 'Now each request gives up on the reviews after 1 second and shows the page without them. Places become free as fast as they fill up.', view: 'places in use:   20 of 100\ncontact page → answered' },
      ],
    },
    {
      kind: 'text',
      heading: 'Rule 2: retry carefully',
      body: 'Many failures are [[transient failure|transient]]: a busy moment, or one lost packet. Trying again often works. But retries have rules:\n\n- **Only retry what is safe to repeat.** GET, PUT and DELETE are [[idempotency|idempotent]]: twice has the same effect as once. A POST that charges a card may charge it twice.\n- **Wait longer each time.** With [[exponential backoff]], the wait doubles after each failure, up to a cap.\n- **Add [[jitter]].** Make each wait partly random, so a thousand clients that failed together do not all come back together.\n- **Stop.** Give up after a few tries, such as 3 or 4, and report the failure.',
    },
    {
      kind: 'trace',
      heading: 'Watch a retry loop back off',
      intro: 'This small model pretends the service fails twice, then works. Watch the wait double after each failure.',
      code: 'const answers = [false, false, true]; // fails twice, then works\nlet attempt = 0;\nlet wait = 100;                       // first pause: 100 ms\nwhile (attempt < 4) {\n  const worked = answers[attempt];\n  attempt = attempt + 1;\n  if (worked) {\n    console.log("try " + attempt + ": worked");\n    break;\n  }\n  console.log("try " + attempt + ": failed, wait " + wait + " ms");\n  wait = wait * 2;                    // back off: twice as long\n}',
      steps: [
        { line: 1, say: 'The model\'s answers: the first two tries fail, the third works.', vars: { answers: '[false, false, true]' } },
        { line: 2, say: 'No tries made yet.', vars: { answers: '[false, false, true]', attempt: '0' } },
        { line: 3, say: 'The first pause will be 100 milliseconds.', vars: { answers: '[false, false, true]', attempt: '0', wait: '100' } },
        { line: 4, say: 'At most 4 tries. 0 is less than 4, so the loop starts.', vars: { answers: '[false, false, true]', attempt: '0', wait: '100' } },
        { line: 5, say: 'Try 1: the service fails.', vars: { answers: '[false, false, true]', attempt: '0', wait: '100', worked: 'false' } },
        { line: 6, say: 'Count the try.', vars: { answers: '[false, false, true]', attempt: '1', wait: '100', worked: 'false' } },
        { line: 11, say: 'It failed, so report it and pause for 100 ms.', vars: { answers: '[false, false, true]', attempt: '1', wait: '100', worked: 'false' }, out: 'try 1: failed, wait 100 ms' },
        { line: 12, say: 'Back off: the next pause is twice as long.', vars: { answers: '[false, false, true]', attempt: '1', wait: '200', worked: 'false' } },
        { line: 5, say: 'Try 2: the service fails again.', vars: { answers: '[false, false, true]', attempt: '1', wait: '200', worked: 'false' } },
        { line: 6, say: 'Count the try.', vars: { answers: '[false, false, true]', attempt: '2', wait: '200', worked: 'false' } },
        { line: 11, say: 'Pause for 200 ms this time.', vars: { answers: '[false, false, true]', attempt: '2', wait: '200', worked: 'false' }, out: 'try 2: failed, wait 200 ms' },
        { line: 12, say: 'Double again, to 400 ms.', vars: { answers: '[false, false, true]', attempt: '2', wait: '400', worked: 'false' } },
        { line: 5, say: 'Try 3: the service is back, and this one works.', vars: { answers: '[false, false, true]', attempt: '2', wait: '400', worked: 'true' } },
        { line: 6, say: 'Count the try.', vars: { answers: '[false, false, true]', attempt: '3', wait: '400', worked: 'true' } },
        { line: 8, say: 'Success. Report it.', vars: { answers: '[false, false, true]', attempt: '3', wait: '400', worked: 'true' }, out: 'try 3: worked' },
        { line: 9, say: '`break` leaves the loop. No more tries are needed.', vars: { answers: '[false, false, true]', attempt: '3', wait: '400', worked: 'true' } },
      ],
    },
    {
      kind: 'code',
      heading: 'A cap, and a little luck',
      language: 'js',
      code: `// The cap: Math.min gives back the smaller of two numbers
console.log(Math.min(800, 1000));    // 800: still below the cap
console.log(Math.min(1600, 1000));   // 1000: the cap wins

// Jitter: Math.random() gives a number from 0 up to, but never quite, 1
const backoff = 400;
const wait = Math.random() * backoff;
console.log(wait < 400);             // true: somewhere between 0 and 400

// Handy for showing a list: join makes one text out of it
const waits = [100, 200, 400];
console.log(waits.join(" "));        // 100 200 400`,
      caption: 'Without a cap, the tenth wait would be 51 seconds. Jitter gives every caller a different wait, because everybody draws a different random number.',
    },
    {
      kind: 'text',
      heading: 'When retries make things worse',
      body: 'Retries multiply. Say a page calls service A, A calls B, and B calls C. Each one tries up to 3 times. If C is down, one click causes 3 × 3 × 3 = 27 calls to C.\n\nMultiply that by every visitor, and you get a [[retry storm]]. C was struggling. Now it gets far more calls than usual, and cannot recover.\n\nTwo habits help. Retry in one place only, usually the layer closest to the caller. And give each caller a [[retry budget]]: retries may only add a small share of extra calls, such as 10%.',
    },
    {
      kind: 'text',
      heading: 'Rule 3: stop calling a service that is down',
      body: 'If a service has failed ten times in a row, the eleventh call will probably fail too. Making it anyway wastes time and adds load to a service that needs a rest.\n\nA [[circuit breaker]] watches the calls to one dependency. It has three states:\n\n- **Closed**: calls go through as normal. The breaker counts failures in a row.\n- **Open**: after too many failures, calls fail at once, without touching the service.\n- **Half-open**: after a cool-down, one trial call is let through. If it works, the breaker closes. If it fails, it opens again for another cool-down.',
    },
    {
      kind: 'pipeline',
      heading: 'A circuit breaker through one bad minute',
      intro: 'The breaker opens after 3 failures in a row and stays open for 30 seconds.',
      stages: [
        { name: 'Closed', detail: 'Everything is fine. Calls go through, and each success resets the failure count to 0.', view: 'state: closed\nfailures in a row: 0\ncall → stock service → ok' },
        { name: 'Failures add up', detail: 'The stock service starts failing. The breaker still lets calls through, but counts each failure.', view: 'state: closed\nfailures in a row: 3  ← limit reached' },
        { name: 'Open', detail: 'The breaker opens. For 30 seconds every call fails at once, without any waiting, and the stock service gets a rest.', view: 'state: open (until second 30)\ncall → rejected at once\nstock service: not called' },
        { name: 'Half-open', detail: 'The 30 seconds are up. One trial call is let through to test the service.', view: 'state: half-open\ntrial call → stock service → ?' },
        { name: 'Closed again', detail: 'The trial worked, so the breaker closes and the count starts again at 0. Had it failed, the breaker would open for another 30 seconds.', view: 'state: closed\nfailures in a row: 0' },
      ],
    },
    {
      kind: 'code',
      heading: 'Is the rest over?',
      language: 'js',
      code: `// The breaker remembers three things. It opened at second 100.
const breaker = { state: "open", failures: 3, openedAt: 100 };

// How many seconds have passed since then? Is that fewer than 30?
console.log(110 - breaker.openedAt < 30);   // true: only 10 seconds, keep resting
console.log(129 - breaker.openedAt < 30);   // true: 29 seconds, still resting
console.log(130 - breaker.openedAt < 30);   // false: time for one trial call`,
      caption: 'Nobody has to wake the breaker up. It does this sum each time a call arrives. The first call after the rest becomes the trial.',
    },
    {
      kind: 'text',
      heading: 'Rule 4: contain the damage, and carry on',
      body: '- **[[bulkhead|Bulkheads]].** Ships are split into sealed sections, so one leak cannot sink them. Give each dependency its own limited pool of connections. When the reviews service hangs, it fills its own pool, and checkout still has room.\n- **[[graceful degradation|Graceful degradation]].** When a part fails, show what you can. A shop page can show the product without its reviews. A news page can show an older saved copy of the headlines, with a note.\n- **[[load shedding|Load shedding]].** When a server is overloaded, it can answer some requests at once with 503 Service Unavailable. Serving 80% of visitors well beats serving everyone badly.',
    },
    {
      kind: 'code',
      heading: 'A page that carries on with less',
      language: 'js',
      code: `// reviews is a list, or null when the reviews service gave no answer in time
function reviewBox(reviews) {
  if (reviews === null) {
    return "Reviews are not available right now.";
  }
  return reviews.length + " reviews";
}

console.log(reviewBox(["Great mug", "Too small"]));   // 2 reviews
console.log(reviewBox(null));                         // Reviews are not available right now.`,
      caption: 'This second answer is called a fallback: what you show when the real thing is missing. The price and the "Buy" button are still on the page.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Retrying at once, forever, is an attack on your own service',
      body: 'The most common mistake is a retry loop with no wait and no limit. When the service blips for two seconds, every client hammers it as fast as it can. The service cannot recover, and the blip becomes an outage.\n\nAlways combine a timeout, a small number of tries, exponential backoff and jitter.',
    },
    {
      kind: 'summary',
      points: [
        'Every network call needs a timeout. Without one, a slow dependency makes requests pile up until everything is slow.',
        'Retry only transient failures and operations that are safe to repeat, with exponential backoff, jitter and a small limit.',
        'Retries multiply across layers into retry storms: retry in one place, within a budget.',
        'A circuit breaker opens after repeated failures, fails fast while open, then tests the service with a half-open trial.',
        'Bulkheads, graceful degradation and load shedding keep the rest of the system working when one part fails.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Calling another service with no timeout.', why: 'If it hangs, your requests wait with it. They pile up until your own server has no room left.', fix: 'Set a timeout on every network call, based on how long the call normally takes.' },
    { mistake: 'Retrying immediately, with no limit.', why: 'A short blip turns into a flood of calls that keeps the service down.', fix: 'Use a small number of tries, exponential backoff with a cap, and jitter.' },
    { mistake: 'Retrying a request that is not safe to repeat, such as a POST that charges a card.', why: 'The first try may have worked even though its answer was lost. A retry can charge the customer twice.', fix: 'Retry only idempotent operations, or ones the server can recognise as repeats.' },
  ],
  realWorld: [
    'Online shops hide the "recommended for you" box when that service is down, and still let you check out.',
    'Many popular libraries offer circuit breakers, retries with backoff and timeouts.',
    'Cloud providers advise their clients to retry with exponential backoff and jitter, never in a tight loop.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'careful-caller',
      title: 'Warm-Up: The Careful Caller',
      brief: 'Four small functions. Each one answers a question that a careful caller asks.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: double it first, then take the smaller number: `return Math.min(wait * 2, cap);`.',
        'Job 2: only one of the four methods is not safe to repeat: `return method !== "POST";`.',
        'Job 3: start with `if (recommendations === null) { return "Popular: mug, lamp"; }`.',
        'Job 4: work out how many seconds have passed, and compare: `return now - openedAt < 30;`.',
      ],
      starterCode: `// 1. The next wait is twice as long, but never longer than the cap.
function nextWait(wait, cap) {
  return wait;
}

// 2. Is this method safe to repeat? Give back true for "GET", "PUT"
//    and "DELETE", and false for "POST".
function safeToRepeat(method) {
  return true;
}

// 3. recommendations is a text, or null when that service is down.
//    For null, give back the fallback: "Popular: mug, lamp"
function recommendationBox(recommendations) {
  return recommendations;
}

// 4. A circuit breaker opened at second openedAt, and rests for 30 seconds.
//    Is it still resting at second now? Give back true or false.
function stillResting(openedAt, now) {
  return false;
}

// Try it:
console.log(nextWait(100, 1000), nextWait(800, 1000));
console.log(safeToRepeat("GET"), safeToRepeat("POST"));
console.log(recommendationBox(null));
console.log(stillResting(100, 110), stillResting(100, 130));
`,
      tests: [
        gives('t1', 'The next wait is twice as long', ['nextWait(100, 1000)', 200], ['nextWait(400, 1000)', 800]),
        gives('t2', 'The next wait never goes above the cap', ['nextWait(800, 1000)', 1000], ['nextWait(1000, 1000)', 1000]),
        gives('t3', 'GET, PUT and DELETE are safe to repeat, and POST is not', ['safeToRepeat("GET")', true], ['safeToRepeat("PUT")', true], ['safeToRepeat("DELETE")', true], ['safeToRepeat("POST")', false]),
        gives('t4', 'When the service is down, the box shows the fallback', ['recommendationBox(null)', 'Popular: mug, lamp'], ['recommendationBox("For you: teapot")', 'For you: teapot']),
        gives('t5', 'The breaker rests for 30 seconds, and not one second more', ['stillResting(100, 110)', true], ['stillResting(100, 129)', true], ['stillResting(100, 130)', false]),
      ],
      solution: `function nextWait(wait, cap) {
  return Math.min(wait * 2, cap);
}

function safeToRepeat(method) {
  return method !== "POST";
}

function recommendationBox(recommendations) {
  if (recommendations === null) {
    return "Popular: mug, lamp";
  }
  return recommendations;
}

function stillResting(openedAt, now) {
  return now - openedAt < 30;
}

console.log(nextWait(100, 1000), nextWait(800, 1000));
console.log(safeToRepeat("GET"), safeToRepeat("POST"));
console.log(recommendationBox(null));
console.log(stillResting(100, 110), stillResting(100, 130));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'breaker-lab',
      title: 'Build a Circuit Breaker',
      brief: 'Finish `callThrough`, so the breaker opens after 3 failures in a row, rejects calls for 30 seconds, then lets one trial call through.',
      difficulty: 4,
      xp: 180,
      hints: [
        'Start with the "open" check: `if (breaker.state === "open" && now - breaker.openedAt < OPEN_SECONDS)`, then give back "rejected" before calling service.',
        'If the state is still "open" after that check, the wait is over: set it to "half-open".',
        'On success, set the state to "closed" and failures to 0.',
        'On failure, add 1 to failures. Open the breaker if the state is "half-open" OR failures >= FAILURE_LIMIT, and set openedAt to now.',
      ],
      starterCode: '// A small model of a circuit breaker. Real breakers wrap network calls.\n// Here a "service" is a function that gives back true (it worked) or false (it failed).\n// The time is passed in as a number of seconds, so the tests can control the clock.\nconst FAILURE_LIMIT = 3;  // failures in a row that open the breaker\nconst OPEN_SECONDS = 30;  // how long it stays open before a trial call\n\nconst breaker = { state: "closed", failures: 0, openedAt: 0 };\n\n// callThrough(now, service) gives back "ok", "failed" or "rejected".\n// 1. If the state is "open" and fewer than OPEN_SECONDS have passed since\n//    openedAt, give back "rejected" WITHOUT calling service.\n// 2. If the state is "open" and the wait is over, set it to "half-open".\n// 3. Call service(). If it gives back true: state "closed", failures 0,\n//    and give back "ok".\n// 4. If it gives back false: add 1 to failures. If the state is "half-open",\n//    or failures has reached FAILURE_LIMIT, set the state to "open" and\n//    openedAt to now. Give back "failed".\nfunction callThrough(now, service) {\n  const worked = service();\n  if (worked) {\n    return "ok";\n  }\n  return "failed";\n}\n\n// Try it out. These services count how often they are called.\nlet downCalls = 0;\nfunction downService() {\n  downCalls = downCalls + 1;\n  return false;\n}\nconsole.log(callThrough(0, downService), callThrough(1, downService), callThrough(2, downService));\nconsole.log("state:", breaker.state, "calls:", downCalls);\nconsole.log(callThrough(5, downService), "calls:", downCalls);\n',
      tests: [
        breakerCheck('t1', 'A working service gives back "ok" and the breaker stays closed', 'set("closed", 0, 0); gave("A call to a working service", callThrough(100, up), "ok"); ends("closed", 0);'),
        breakerCheck('t2', 'Three failures in a row open the breaker', 'set("closed", 0, 0); callThrough(100, down); callThrough(101, down); gave("The third call, to a service that is down,", callThrough(102, down), "failed"); must(breaker.state === "open", "After 3 failures in a row, the state is " + show(breaker.state) + ". It should be \\"open\\"."); same("The breaker opened at second 102, but openedAt", breaker.openedAt, 102);'),
        breakerCheck('t3', 'Two failures are not enough to open it', 'set("closed", 0, 0); callThrough(100, down); callThrough(101, down); ends("closed", 2);'),
        breakerCheck('t4', 'While open, calls are rejected without calling the service', 'set("open", 3, 100); const got = callThrough(110, up); must(calls === 0, "The breaker was open for only 10 seconds, but the service was called."); gave("A call after 10 seconds", got, "rejected"); ends("open");'),
        breakerCheck('t5', 'After 30 seconds, a trial call that works closes the breaker', 'set("open", 3, 100); const got = callThrough(130, up); must(calls === 1, "The trial call should reach the service once. It was called " + calls + " times."); gave("The trial call", got, "ok"); ends("closed", 0);'),
        breakerCheck('t6', 'A trial call that fails opens the breaker again, with a new openedAt', 'set("open", 3, 100); gave("The trial call", callThrough(140, down), "failed"); ends("open"); same("The trial failed at second 140, but openedAt", breaker.openedAt, 140);'),
        breakerCheck('t7', 'A success in between resets the count of failures in a row', 'set("closed", 0, 0); callThrough(100, down); callThrough(101, down); callThrough(102, up); callThrough(103, down); callThrough(104, down); ends("closed", 2);'),
      ],
      solution: '// A small model of a circuit breaker. Real breakers wrap network calls.\n// Here a "service" is a function that gives back true (it worked) or false (it failed).\n// The time is passed in as a number of seconds, so the tests can control the clock.\nconst FAILURE_LIMIT = 3;  // failures in a row that open the breaker\nconst OPEN_SECONDS = 30;  // how long it stays open before a trial call\n\nconst breaker = { state: "closed", failures: 0, openedAt: 0 };\n\nfunction callThrough(now, service) {\n  // 1. Open, and still cooling down: fail at once\n  if (breaker.state === "open" && now - breaker.openedAt < OPEN_SECONDS) {\n    return "rejected";\n  }\n  // 2. Open, but the wait is over: this call is the trial\n  if (breaker.state === "open") {\n    breaker.state = "half-open";\n  }\n  // 3. Make the call\n  const worked = service();\n  if (worked) {\n    breaker.state = "closed";\n    breaker.failures = 0;\n    return "ok";\n  }\n  // 4. It failed\n  breaker.failures = breaker.failures + 1;\n  if (breaker.state === "half-open" || breaker.failures >= FAILURE_LIMIT) {\n    breaker.state = "open";\n    breaker.openedAt = now;\n  }\n  return "failed";\n}\n\n// Try it out. These services count how often they are called.\nlet downCalls = 0;\nfunction downService() {\n  downCalls = downCalls + 1;\n  return false;\n}\nconsole.log(callThrough(0, downService), callThrough(1, downService), callThrough(2, downService));\nconsole.log("state:", breaker.state, "calls:", downCalls);\nconsole.log(callThrough(5, downService), "calls:", downCalls);\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'debug',
      id: 'retry-flood',
      title: 'The Retry Flood',
      brief: 'A two-second blip in the stock service turned into a long outage. Read the ticket and the evidence, then fix `fetchStock` so it backs off.',
      difficulty: 3,
      xp: 160,
      hints: [
        'Look at the evidence: how long does the loop wait between tries? How many tries does it make?',
        'Count the tries, and stop after MAX_TRIES even if the service never works.',
        'Before each new try, call `wait(...)`. Start the backoff at BASE_MS and double it after each failure, but never above CAP_MS.',
        'Jitter: pass `random() * backoff` to wait, not just `backoff`. The tests swap in a random that always gives 1, so the waits they expect are 100, 200, 400.',
      ],
      ticket: {
        title: 'OPS-311: Stock service down for 9 minutes after a 2-second blip',
        reporter: 'Stock team',
        severity: 'critical',
        body: 'At 14:02 the stock service paused for about 2 seconds. It should have recovered at once. Instead, the shop servers sent it so many calls that it stayed down for 9 minutes. The shop\'s `fetchStock` function seems to retry in a tight loop. Please make it back off: at most 4 tries, waits that double from 100 ms up to a cap of 1000 ms, with jitter.',
      },
      evidence: [
        { label: 'Calls to the stock service, 14:02', content: 'normal:      about 400 calls per second\n14:02:01     38,000 calls per second\n14:02:02     41,500 calls per second\n14:02:03     40,900 calls per second\n... the same until 14:11' },
        { label: 'One shop server\'s request record', content: '14:02:01.000  try 1  failed\n14:02:01.001  try 2  failed\n14:02:01.001  try 3  failed\n14:02:01.002  try 4  failed\n... 2,000 tries in one second, no pause between them' },
        { label: 'How this model works', content: 'callService() gives back true when the call works.\nwait(ms) stands in for a real pause: in this model it only records the pause.\nrandom() gives a number from 0 up to (but not including) 1, like Math.random.' },
      ],
      buggyCode: '// A model of the shop\'s stock lookup.\n// callService() gives back true or false; wait(ms) records a pause;\n// random() gives a number from 0 up to 1.\nconst MAX_TRIES = 4;\nconst BASE_MS = 100;\nconst CAP_MS = 1000;\n\nfunction fetchStock(callService, wait, random) {\n  let tries = 0;\n  while (tries < 10000) {\n    tries = tries + 1;\n    if (callService()) {\n      return { ok: true, tries: tries };\n    }\n    // try again straight away\n  }\n  return { ok: false, tries: tries };\n}\n',
      tests: [
        stockCheck('t1', 'A service that works at once: 1 try, no waits', 'const { r, waits } = run(() => true); same("ok", r.ok, true); same("tries", r.tries, 1); must(waits.length === 0, "It waited, although the first try worked.");'),
        stockCheck('t2', 'A service that is down: gives up after 4 tries, with ok false', 'const { r, calls } = run(down); must(calls <= 4, "The service is down, and it was called " + calls + " times. It should be 4."); same("The number of calls", calls, 4); same("ok", r.ok, false); same("tries", r.tries, 4);'),
        stockCheck('t3', 'The waits between 4 failed tries double: 100, 200, 400 ms', 'waited(run(down).waits, "100, 200, 400");'),
        stockCheck('t4', 'Jitter: each wait is random() times the backoff', 'waited(run(down, 0.5).waits, "50, 100, 200");'),
        stockCheck('t5', 'Fails twice, then works: 3 tries and 2 waits', 'const { r, waits } = run((n) => n === 3); same("ok", r.ok, true); same("tries", r.tries, 3); waited(waits, "100, 200");'),
      ],
      rootCause: 'The loop had **no limit, no wait and no jitter**. When the stock service paused, every shop server called it again within a millisecond, thousands of times a second. That flood kept the service from recovering, so a 2-second blip became a 9-minute outage.\n\nThe fix stops after 4 tries and waits between them. The wait doubles from 100 ms and never goes above 1000 ms. Multiplying by `random()` spreads the servers\' retries out, so they do not all arrive together.',
      solution: '// A model of the shop\'s stock lookup.\n// callService() gives back true or false; wait(ms) records a pause;\n// random() gives a number from 0 up to 1.\nconst MAX_TRIES = 4;\nconst BASE_MS = 100;\nconst CAP_MS = 1000;\n\nfunction fetchStock(callService, wait, random) {\n  let backoff = BASE_MS;\n  for (let tries = 1; tries <= MAX_TRIES; tries++) {\n    if (callService()) {\n      return { ok: true, tries: tries };\n    }\n    if (tries < MAX_TRIES) {\n      wait(random() * backoff);                 // jitter: a random part of the backoff\n      backoff = Math.min(backoff * 2, CAP_MS);  // double, up to the cap\n    }\n  }\n  return { ok: false, tries: MAX_TRIES };\n}\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'fault-check',
      title: 'When Things Go Wrong',
      brief: 'Decide how calls should behave when a dependency is slow, down or unreliable.',
      difficulty: 3,
      xp: 130,
      passThreshold: 0.8,
      hints: ['A slow dependency holds your requests; a timeout frees them.', 'Retries multiply at each layer.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'Every product page calls a reviews service, with no timeout. The reviews service starts hanging. What happens to the shop?',
          options: [
            { id: 'a', text: 'Waiting requests pile up until the server has no room, and even pages without reviews slow down or stop' },
            { id: 'b', text: 'Nothing: the pages load, just without reviews', feedback: 'That would need a timeout and a fallback. With no timeout, each request waits for an answer that never comes.' },
            { id: 'c', text: 'The reviews service is restarted automatically', feedback: 'Nothing in this setup restarts it. And the shop\'s own requests are the ones piling up.' },
          ],
          correct: ['a'],
          explanation: 'With no timeout, every request that touches the reviews service waits. They hold memory and connections, so new requests of every kind find no room.',
        },
        {
          id: 'q2', type: 'choice', style: 'concept',
          prompt: 'Each request below timed out, so you do not know whether it reached the server. Select ALL the ones that are safe to retry exactly as they are.',
          options: [
            { id: 'a', text: 'GET /products/7' },
            { id: 'b', text: 'PUT /users/7/name with the body "Ada"' },
            { id: 'c', text: 'POST /payments to charge £20', feedback: 'POST is not idempotent. If the first try worked, a retry charges the customer again.' },
            { id: 'd', text: 'POST /orders to create a new order', feedback: 'If the first POST worked, a retry creates a second order.' },
          ],
          correct: ['a', 'b'],
          explanation: 'GET and PUT are idempotent: doing them twice ends the same as once. Setting the name to "Ada" twice still leaves "Ada". Each POST here creates something new.',
        },
        {
          id: 'q3', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? The wait doubles, with a cap of 1000 ms.',
          code: 'let wait = 100;\nconst waits = [];\nfor (let i = 0; i < 5; i++) {\n  waits.push(wait);\n  wait = Math.min(wait * 2, 1000);\n}\nconsole.log(waits.join(" "));',
          accept: ['100 200 400 800 1000'],
          explanation: 'The wait goes 100, 200, 400, 800. Doubling 800 gives 1600, but `Math.min` keeps it at the cap of 1000.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept',
          prompt: 'A circuit breaker is half-open, and its trial call fails. What happens next?',
          options: [
            { id: 'a', text: 'It opens again, and a new cool-down starts' },
            { id: 'b', text: 'It closes, because it made a call', feedback: 'It closes only when the trial call works.' },
            { id: 'c', text: 'It stays half-open and lets every call through', feedback: 'Half-open lets through a trial, not a flood. A failed trial means the service is still unwell.' },
          ],
          correct: ['a'],
          explanation: 'A failed trial shows the service is still broken, so the breaker opens again and waits another cool-down before the next trial.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'A page calls service A, A calls B, and B calls C. Each of them tries up to 3 times. C is down. How many calls reach C for one click?',
          options: [
            { id: 'a', text: '3', feedback: 'That counts only B\'s tries. Each of A\'s 3 tries makes B try 3 times again.' },
            { id: 'b', text: '9', feedback: 'That counts two layers. The page\'s 3 tries each start the whole chain again.' },
            { id: 'c', text: '27' },
          ],
          correct: ['c'],
          explanation: 'The page tries A 3 times. Each try of A tries B 3 times, and each try of B tries C 3 times: 3 × 3 × 3 = 27. This is how retry storms start.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'The reviews service is down. What should a product page do?',
          options: [
            { id: 'a', text: 'Show the product and its price, with a short note that reviews are unavailable' },
            { id: 'b', text: 'Show an error page instead of the product', feedback: 'Then a small part takes the whole page down, and nobody can buy.' },
            { id: 'c', text: 'Keep retrying the reviews service until it answers', feedback: 'That keeps the visitor waiting and adds load to a service that is already down.' },
          ],
          correct: ['a'],
          explanation: 'This is graceful degradation: the page carries on with less. The parts that work still work.',
        },
      ],
    },
  ],
  masteryRequires: ['breaker-lab', 'fault-check'],
};

/* ================================================================== */
/* arch.event-driven                                                    */
/* ================================================================== */

const eventDriven: Lesson = {
  estimatedMinutes: 45,
  objectives: [
    { id: 'o1', text: 'Tell an event from a command, and name events as facts in the past tense.' },
    { id: 'o2', text: 'Explain how publishing an event lets new subscribers react without changing the producer.' },
    { id: 'o3', text: 'Build a tiny event bus whose subscriber ignores an event it has already handled.' },
    { id: 'o4', text: 'Name the hard parts of events: delays, duplicates, order, changing shapes and tracing.' },
  ],
  newTerms: [
    { term: 'event', plain: 'A message saying that something has already happened, named in the past tense, such as OrderPlaced. It holds the facts about what happened.' },
    { term: 'command', plain: 'A request that asks one particular receiver to do something, such as ReserveStock. The sender expects it to be done.' },
    { term: 'publish', plain: 'To send an event out without saying who should receive it. Anyone who asked for that kind of event gets a copy.' },
    { term: 'producer', plain: 'The part of a system that publishes an event.' },
    { term: 'subscriber', plain: 'Code that has asked to receive one kind of event. It runs each time such an event arrives.' },
    { term: 'event bus', plain: 'The go-between that takes each published event and hands a copy to every subscriber. A message broker often does this job.' },
    { term: 'event-driven architecture', plain: 'A design where parts of a system talk mainly by publishing events and reacting to them.', concept: 'event-driven' },
    { term: 'loose coupling', plain: 'Parts that know very little about each other, so you can change or add one without changing the others.' },
    { term: 'event notification', plain: 'A small event that only says what happened, such as "order 42 was placed". Subscribers ask for the details if they need them.' },
    { term: 'event-carried state transfer', plain: 'An event that carries all the data its subscribers need, so they can keep their own copy and never have to ask.', concept: 'event-carried' },
    { term: 'event sourcing', plain: 'Keeping the list of events as the main record. The current state is worked out by replaying them in order.', concept: 'event-driven' },
    { term: 'eventual consistency', plain: 'Different parts of a system may disagree for a short while after a change. If no new changes come, they all catch up.', concept: 'consistency' },
    { term: 'schema', plain: 'The agreed shape of an event: which fields it has, and what each one means.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Events are like news in a family group chat',
      intro: 'A baby is born, and the parents post one message in the family group chat. Watch what happens next: that is how events work.',
      pairs: [
        { icon: '📣', everyday: 'The parents post "Our baby was born!"', idea: 'A [[producer]] [[publish|publishes]] an [[event]]: a fact, in the past tense' },
        { icon: '🧶', everyday: 'Grandma starts knitting. An uncle orders flowers.', idea: 'Each [[subscriber]] reacts in its own way' },
        { icon: '🙈', everyday: 'The parents do not decide who reacts, or how', idea: '[[loose coupling|Loose coupling]]: the producer does not know its subscribers' },
        { icon: '📩', everyday: '"Please buy nappies", sent to one person', idea: 'A [[command]]: a request to one receiver to do one thing' },
        { icon: '🕰️', everyday: 'A cousin abroad sees the news hours later', idea: '[[eventual consistency|Eventual consistency]]: everyone catches up, but not at once' },
        { icon: '📚', everyday: 'Scrolling back through the chat tells the whole story', idea: '[[event sourcing|Event sourcing]]: the list of events is the record' },
      ],
      limits: 'A family chat shows each message once, and anyone can ask what a message meant. Software events can arrive twice or out of order, and a subscriber cannot ask the producer what it meant. Subscribers must cope with both.',
    },
    {
      kind: 'text',
      heading: 'Events and commands',
      body: 'There are two kinds of message, and their names tell them apart.\n\n- A **[[command]]** asks one receiver to do something: `ReserveStock`, `SendEmail`. The sender knows who should act, and cares that it happens.\n- An **[[event]]** states a fact that is already true: `OrderPlaced`, `PaymentFailed`. It is named in the past tense. It cannot be refused, because it already happened.\n\nIn an **[[event-driven architecture]]**, parts of a system talk mainly through events. The [[producer]] [[publish|publishes]] an event and carries on. It does not know who listens.',
    },
    {
      kind: 'code',
      heading: 'Without events: the order code must know everybody',
      language: 'js',
      code: `function placeOrder(order) {
  saveOrder(order);
  reserveStock(order);        // the stock team
  sendConfirmation(order);    // the email team
  addLoyaltyPoints(order);    // the marketing team
}`,
      caption: 'This works. But each new wish of another team changes this function. And if the emails are slow, or break, placing an order is slow, or breaks.',
    },
    {
      kind: 'text',
      heading: 'Many subscribers, one producer',
      body: 'An **[[event bus]]** sits between producers and subscribers. Often it is a message broker, such as the ones you met with queues.\n\nThere is one big difference from a job queue. In a job queue, one worker takes each job. With events, **every** [[subscriber]] gets its own copy.\n\nThis gives you [[loose coupling]]. Want to add loyalty points when an order is placed? Add a new subscriber. The order code does not change at all.',
    },
    {
      kind: 'code',
      heading: 'Publish once, react many times',
      language: 'js',
      code: '// The order code publishes one fact. It does not know who listens.\nbus.publish({ id: "e-901", type: "OrderPlaced", data: { orderId: 42, item: "mug", qty: 2 } });\n\n// Elsewhere, any number of subscribers react to it\nbus.subscribe("OrderPlaced", (event) => reserveStock(event.data));\nbus.subscribe("OrderPlaced", (event) => sendConfirmation(event.data));\nbus.subscribe("OrderPlaced", (event) => addLoyaltyPoints(event.data)); // added later',
      caption: '`bus` stands for an event bus. Every event has its own `id`, a `type` in the past tense, and `data` with the facts.',
    },
    {
      kind: 'sequence',
      heading: 'One event, two subscribers, one repeat',
      intro: 'Follow an OrderPlaced event. The bus delivers it to the stock subscriber twice, as brokers sometimes do.',
      lanes: [
        { id: 'orders', label: 'Order code', icon: '🛒', sub: 'the producer' },
        { id: 'bus', label: 'Event bus', icon: '📬', sub: 'a message broker' },
        { id: 'stock', label: 'Stock', icon: '📦', sub: 'a subscriber' },
        { id: 'email', label: 'Email', icon: '📧', sub: 'a subscriber' },
      ],
      steps: [
        { from: 'orders', label: 'Saves order 42', note: 'The order is stored first. Only then is the fact true.' },
        { from: 'orders', to: 'bus', label: 'OrderPlaced e-901', note: 'The order code publishes the event and carries on. It does not wait for the subscribers.' },
        { from: 'bus', to: 'stock', label: 'e-901', note: 'The stock subscriber gets its own copy.' },
        { from: 'stock', label: 'Reserves 2 mugs, notes e-901', note: 'It does its work, and writes down that it has handled e-901.', tone: 'good' },
        { from: 'bus', to: 'email', label: 'e-901', note: 'The email subscriber gets another copy, perhaps a little later.' },
        { from: 'email', label: 'Sends the confirmation', note: 'Each subscriber works on its own. A slow email does not hold up the stock.', tone: 'good' },
        { from: 'bus', to: 'stock', label: 'e-901 (again)', note: 'The broker never heard the stock subscriber\'s acknowledgement, so it delivers the event again.', tone: 'bad' },
        { from: 'stock', label: 'Already handled: skip', note: 'e-901 is in its notes, so it changes nothing. This subscriber is idempotent.', tone: 'good' },
      ],
    },
    {
      kind: 'code',
      heading: 'Inside a bus: one list for each type',
      language: 'js',
      code: `const readers = {};                          // magazine → list of its readers

// Ada wants the garden magazine. It has no list yet, so make one first.
if (!readers["garden"]) {
  readers["garden"] = [];
}
readers["garden"].push("Ada");
console.log(readers["garden"].length);       // 1

// Nobody reads the car magazine, so there is no list. || [] gives an empty one instead.
const list = readers["cars"] || [];
console.log(list.length);                    // 0: a loop over it does nothing`,
      caption: 'An event bus keeps such an object. The names are event types, and the lists hold functions instead of readers. To publish an event, the bus finds the list for its type and calls each function in it.',
    },
    {
      kind: 'code',
      heading: 'One subscriber fails, the others still run',
      language: 'js',
      code: `const subscribers = [
  () => { throw new Error("the stock list is missing"); },
  () => { console.log("email sent"); },
];

for (const fn of subscribers) {
  try {
    fn();                                    // call this subscriber
  } catch (error) {
    console.log("failed:", error.message);   // note it, and go on with the next one
  }
}
// failed: the stock list is missing
// email sent`,
      caption: 'The `try` stands inside the loop, around one call. If it stood around the whole loop, the first error would end the loop, and no email would be sent.',
    },
    {
      kind: 'text',
      heading: 'Three ways to use events',
      body: '- **[[event notification|Event notification]].** The event is small: "order 42 was placed". A subscriber that needs more asks the order code for the details. Simple, but it adds calls back to the producer.\n- **[[event-carried state transfer|Event-carried state transfer]].** The event carries everything: the items, the prices, the address. Subscribers keep their own copy, so they never need to ask. Their copy may be a little behind, though.\n- **[[event sourcing|Event sourcing]].** The events themselves are the main record. Any "current balance" is worked out by replaying every event in order, and can always be rebuilt that way. Real systems usually also keep a saved copy of the result, so they do not replay everything on each read. You get a full history, but the design is harder to change.',
    },
    {
      kind: 'trace',
      heading: 'Replay events to get the current state',
      intro: 'With event sourcing, a bank account is just its list of events. Replay them to find the balance.',
      code: 'const events = [\n  { type: "Deposited", amount: 50 },\n  { type: "Withdrew", amount: 20 },\n  { type: "Deposited", amount: 5 },\n];\nlet balance = 0;\nfor (const event of events) {\n  if (event.type === "Deposited") {\n    balance = balance + event.amount;\n  } else {\n    balance = balance - event.amount;\n  }\n  console.log(event.type, event.amount, "→ balance", balance);\n}',
      steps: [
        { line: 1, say: 'The account\'s whole history: three events, oldest first.', vars: { events: '3 events' } },
        { line: 6, say: 'Replaying always starts from nothing.', vars: { events: '3 events', balance: '0' } },
        { line: 7, say: 'Take the first event: Deposited 50.', vars: { events: '3 events', balance: '0', event: 'Deposited 50' } },
        { line: 9, say: 'A deposit adds to the balance.', vars: { events: '3 events', balance: '50', event: 'Deposited 50' } },
        { line: 13, say: 'Print the balance after this event.', vars: { events: '3 events', balance: '50', event: 'Deposited 50' }, out: 'Deposited 50 → balance 50' },
        { line: 7, say: 'Next event: Withdrew 20.', vars: { events: '3 events', balance: '50', event: 'Withdrew 20' } },
        { line: 11, say: 'It is not a deposit, so take it away.', vars: { events: '3 events', balance: '30', event: 'Withdrew 20' } },
        { line: 13, say: 'Print again.', vars: { events: '3 events', balance: '30', event: 'Withdrew 20' }, out: 'Withdrew 20 → balance 30' },
        { line: 7, say: 'Last event: Deposited 5.', vars: { events: '3 events', balance: '30', event: 'Deposited 5' } },
        { line: 9, say: 'Add it.', vars: { events: '3 events', balance: '35', event: 'Deposited 5' } },
        { line: 13, say: 'The current balance is 35. Nothing stored it: it came from replaying the events.', vars: { events: '3 events', balance: '35', event: 'Deposited 5' }, out: 'Deposited 5 → balance 35' },
      ],
    },
    {
      kind: 'text',
      heading: 'Hard parts: late, twice, out of order',
      body: 'Events travel, and things happen on the way.\n\n- **Delays.** Subscribers react a moment later. Just after checkout, the order exists but the loyalty points may not yet. This is [[eventual consistency]]. Your pages must allow for it.\n- **Duplicates.** Brokers usually deliver at least once, so an event can arrive twice. Every subscriber must be [[idempotency|idempotent]]: remember the ids it has handled, and skip repeats.\n- **Order.** Events can arrive out of order. Some brokers keep order only for events with the same key, such as one order id. A number that counts up in each event helps subscribers spot old news.',
    },
    {
      kind: 'trace',
      heading: 'Watch a subscriber skip a repeat',
      intro: 'The bus delivers event e-7 twice. `handled` is the subscriber\'s notebook: it holds the ids of the events it has dealt with.',
      code: `const handled = {};
let points = 0;
function addPoints(event) {
  if (handled[event.id]) {
    console.log("skip", event.id);
    return;
  }
  handled[event.id] = true;
  points = points + 10;
  console.log("points:", points);
}
addPoints({ id: "e-7" });
addPoints({ id: "e-7" });`,
      steps: [
        { line: 1, say: 'The notebook is empty.', vars: { handled: '{}' } },
        { line: 2, say: 'The customer has no points yet.', vars: { handled: '{}', points: '0' } },
        { line: 12, say: 'Event e-7 arrives for the first time.', vars: { handled: '{}', points: '0' } },
        { line: 4, say: 'Is e-7 in the notebook? No, so go on.', vars: { handled: '{}', points: '0' } },
        { line: 8, say: 'Write e-7 down.', vars: { handled: '{ "e-7": true }', points: '0' } },
        { line: 9, say: 'Do the work: 10 points.', vars: { handled: '{ "e-7": true }', points: '10' } },
        { line: 10, say: 'The customer has 10 points.', vars: { handled: '{ "e-7": true }', points: '10' }, out: 'points: 10' },
        { line: 13, say: 'The same event arrives again.', vars: { handled: '{ "e-7": true }', points: '10' } },
        { line: 4, say: 'Is e-7 in the notebook? Yes.', vars: { handled: '{ "e-7": true }', points: '10' } },
        { line: 5, say: 'Say so, and change nothing. The points stay at 10.', vars: { handled: '{ "e-7": true }', points: '10' }, out: 'skip e-7' },
        { line: 6, say: '`return` leaves the function before any work is done.', vars: { handled: '{ "e-7": true }', points: '10' } },
      ],
    },
    {
      kind: 'text',
      heading: 'Hard parts: keeping it working for years',
      body: '- **Changing shapes.** Each event has a [[schema]]. Many subscribers depend on it, so add new fields rather than renaming or removing old ones. For a big change, publish a new version alongside the old one.\n- **Following the flow.** No single function shows what happens after an order. Put the event id in every record you write, so you can trace one event through every subscriber.\n- **Lost events.** Saving the order and publishing the event are two separate steps. A crash between them loses the event. Teams store the event together with the change, then let a worker publish it.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Every subscriber will one day see the same event twice',
      body: 'A subscriber can finish its work and then crash before it tells the broker. The broker then delivers the event again. If the stock subscriber is not idempotent, it reserves the mugs twice.\n\nGive every event a unique id. In each subscriber, check "have I handled this id?" before doing any work.',
    },
    {
      kind: 'summary',
      points: [
        'An event is a fact in the past tense, such as OrderPlaced. A command asks one receiver to do something.',
        'Producers publish events without knowing who listens. Every subscriber gets its own copy, so you can add subscribers without touching the producer.',
        'Events can be small notifications, carry all their data, or be the record itself (event sourcing).',
        'Expect delays, duplicates and events out of order: subscribers must be idempotent and allow for eventual consistency.',
        'Change event shapes carefully, and use event ids to follow one event through the system.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Writing a subscriber that does its work every time an event arrives.', why: 'Brokers deliver at least once, so a repeat does the work twice: two reservations, two emails.', fix: 'Record each event id you handle, and skip an event whose id you have already seen.' },
    { mistake: 'Naming events as orders, such as "UpdateStock", and expecting one receiver to obey.', why: 'That is a command dressed up as an event. The producer is still telling others what to do, so the two stay tied together.', fix: 'Publish what happened ("OrderPlaced"), and let each subscriber decide what it does about it.' },
    { mistake: 'Renaming a field in an event that many subscribers already read.', why: 'Every subscriber that reads the old name breaks at once, and you may not even know who they all are.', fix: 'Add new fields and keep the old ones, or publish a new version of the event next to the old one.' },
  ],
  realWorld: [
    'Online shops publish an "order placed" event that the stock, email and delivery teams each react to in their own way.',
    'Banks and accounting systems often keep a full list of changes, much like event sourcing, so every balance can be explained.',
    'Many brokers deliver events at least once, so their guides tell you to make subscribers idempotent.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'first-events',
      title: 'Warm-Up: Your First Event',
      brief: 'Three small jobs: make an event, find its subscribers, and skip a repeat.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: fill in the two missing parts: `type: "OrderPlaced"` and `data: { orderId: orderId }`.',
        'Job 2: `return lists[type] || [];` gives the list, or an empty one if there is none.',
        'Job 3: first `if (handled[event.id]) { return "skipped"; }`. Then `handled[event.id] = true;`.',
      ],
      starterCode: `// 1. Give back an event that says: this order was placed.
//    Its type is "OrderPlaced" (a fact, in the past tense).
//    Its data is an object with the orderId.
function orderPlaced(id, orderId) {
  return { id: id, type: "", data: {} };
}

// 2. lists holds one list of subscribers for each event type.
//    Give back the list for this type, or an empty list if there is none.
function subscribersFor(lists, type) {
  return lists[type];
}

// 3. handled holds the ids of the events we have dealt with.
//    Known id: give back "skipped".
//    New id: set handled[event.id] to true, and give back "done".
function handleOnce(handled, event) {
  return "done";
}

// Try it:
console.log(orderPlaced("e-1", 42));
const lists = { OrderPlaced: ["stock", "email"] };
console.log(subscribersFor(lists, "OrderPlaced"), subscribersFor(lists, "UserJoined"));
const notes = {};
console.log(handleOnce(notes, { id: "e-1" }), handleOnce(notes, { id: "e-1" }));
`,
      tests: [
        beCheck('t1', 'orderPlaced gives back an event with an id, a type in the past tense and its data', 'gave("orderPlaced(\\"e-9\\", 7)", orderPlaced("e-9", 7), { id: "e-9", type: "OrderPlaced", data: { orderId: 7 } });'),
        gives('t2', 'subscribersFor finds the list for a type', ['subscribersFor({ OrderPlaced: ["stock"] }, "OrderPlaced")', ['stock']]),
        gives('t3', 'subscribersFor gives an empty list when nobody subscribed', ['subscribersFor({ OrderPlaced: ["stock"] }, "UserJoined")', []]),
        beCheck('t4', 'A new event is done, and the same event again is skipped', 'const h = {}; gave("The first time, handleOnce", handleOnce(h, { id: "e-5" }), "done"); gave("The second time, handleOnce", handleOnce(h, { id: "e-5" }), "skipped"); gave("For another event, handleOnce", handleOnce(h, { id: "e-6" }), "done");'),
      ],
      solution: `function orderPlaced(id, orderId) {
  return { id: id, type: "OrderPlaced", data: { orderId: orderId } };
}

function subscribersFor(lists, type) {
  return lists[type] || [];
}

function handleOnce(handled, event) {
  if (handled[event.id]) {
    return "skipped";
  }
  handled[event.id] = true;
  return "done";
}

console.log(orderPlaced("e-1", 42));
const lists = { OrderPlaced: ["stock", "email"] };
console.log(subscribersFor(lists, "OrderPlaced"), subscribersFor(lists, "UserJoined"));
const notes = {};
console.log(handleOnce(notes, { id: "e-1" }), handleOnce(notes, { id: "e-1" }));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'event-bus-lab',
      title: 'Build a Tiny Event Bus',
      brief: 'Write `subscribe` and `publish` for a small event bus, and make `reserveStock` ignore an event it has already handled.',
      difficulty: 3,
      xp: 170,
      hints: [
        'In subscribe: if `subscribers[type]` does not exist yet, set it to `[]`. Then push fn onto it.',
        'In publish: `const list = subscribers[event.type] || [];` gives an empty list when nobody subscribed.',
        'Loop over the list and call each fn with the event. Wrap each call in try/catch, so one failing subscriber does not stop the rest.',
        'In reserveStock, copy the pattern of sendConfirmation: check `handled[event.id]` first, and set it to true when you do the work.',
      ],
      starterCode: '// A small model of an event bus. A real one is often a message broker,\n// a separate program that delivers events over the network.\nconst subscribers = {};  // event type → array of subscriber functions\n\n// 1. subscribe(type, fn): add fn to the list for this type.\n//    Make the list first if this type has none yet.\nfunction subscribe(type, fn) {\n  // your code here\n}\n\n// 2. publish(event): call every subscriber for event.type, giving it the event.\n//    If one subscriber fails, still call the others.\n//    Give back how many subscribers were called (0 if there are none).\nfunction publish(event) {\n  // your code here\n}\n\n// 3. Make reserveStock idempotent, like sendConfirmation below:\n//    an event whose id it has already handled must change nothing.\nconst stock = { mug: 10, lamp: 4 };\nconst handled = {};  // ids of events reserveStock has handled\nfunction reserveStock(event) {\n  stock[event.data.item] = stock[event.data.item] - event.data.qty;\n}\n\n// This subscriber is already idempotent.\nconst emails = [];\nconst sent = {};     // ids of events sendConfirmation has handled\nfunction sendConfirmation(event) {\n  if (sent[event.id]) {\n    return;          // seen it before: do nothing\n  }\n  sent[event.id] = true;\n  emails.push("Order " + event.data.orderId + " confirmed");\n}\n\n// These lines check your work. Leave them as they are.\nsubscribe("OrderPlaced", reserveStock);\nsubscribe("OrderPlaced", sendConfirmation);\nconst first = { id: "e-1", type: "OrderPlaced", data: { orderId: 41, item: "mug", qty: 2 } };\nconst calledFirst = publish(first);\npublish(first);  // the broker delivers the same event again\nconsole.log("called:", calledFirst, "| mugs left:", stock.mug, "| emails:", emails.length);\n',
      tests: [
        beCheck('t1', 'Publishing OrderPlaced calls both subscribers, and publish gives back 2', 'gave("The first publish", calledFirst, 2);'),
        beCheck('t2', 'The same event delivered twice reserves the mugs only once: 8 left', 'must(stock.mug !== 10, "There are still 10 mugs, so reserveStock was never called."); must(stock.mug !== 6, "There are 6 mugs left. The repeat reserved 2 more."); same("The number of mugs", stock.mug, 8);'),
        beCheck('t3', 'The repeat sends no second email', 'must(emails.length !== 0, "No email was sent at all. Does publish call every subscriber?"); same("The number of emails", emails.length, 1);'),
        beCheck('t4', 'An event type nobody subscribed to gives back 0', 'gave("publish, for an event that nobody listens to,", publish({ id: "e-x", type: "NobodyListens", data: {} }), 0);'),
        beCheck('t5', 'A new event with a new id is handled: one lamp reserved', 'publish({ id: "e-2", type: "OrderPlaced", data: { orderId: 42, item: "lamp", qty: 1 } }); same("The number of lamps", stock.lamp, 3); same("The number of emails", emails.length, 2);'),
        beCheck('t6', 'One failing subscriber does not stop the others', 'let ran = false; subscribe("Broken", () => { throw new Error("boom"); }); subscribe("Broken", () => { ran = true; }); let count; try { count = publish({ id: "e-3", type: "Broken", data: {} }); } catch (e) { must(false, "The error of one subscriber came out of publish, so the next one was never called."); } must(ran, "The first subscriber failed, and the second one was never called."); gave("publish, with one failing subscriber of two,", count, 2);'),
      ],
      solution: '// A small model of an event bus. A real one is often a message broker,\n// a separate program that delivers events over the network.\nconst subscribers = {};  // event type → array of subscriber functions\n\nfunction subscribe(type, fn) {\n  if (!subscribers[type]) {\n    subscribers[type] = [];\n  }\n  subscribers[type].push(fn);\n}\n\nfunction publish(event) {\n  const list = subscribers[event.type] || [];\n  for (const fn of list) {\n    try {\n      fn(event);\n    } catch (error) {\n      console.log("A subscriber failed:", error.message);\n    }\n  }\n  return list.length;\n}\n\nconst stock = { mug: 10, lamp: 4 };\nconst handled = {};  // ids of events reserveStock has handled\nfunction reserveStock(event) {\n  if (handled[event.id]) {\n    return;          // seen it before: do nothing\n  }\n  handled[event.id] = true;\n  stock[event.data.item] = stock[event.data.item] - event.data.qty;\n}\n\n// This subscriber is already idempotent.\nconst emails = [];\nconst sent = {};     // ids of events sendConfirmation has handled\nfunction sendConfirmation(event) {\n  if (sent[event.id]) {\n    return;          // seen it before: do nothing\n  }\n  sent[event.id] = true;\n  emails.push("Order " + event.data.orderId + " confirmed");\n}\n\n// These lines check your work. Leave them as they are.\nsubscribe("OrderPlaced", reserveStock);\nsubscribe("OrderPlaced", sendConfirmation);\nconst first = { id: "e-1", type: "OrderPlaced", data: { orderId: 41, item: "mug", qty: 2 } };\nconst calledFirst = publish(first);\npublish(first);  // the broker delivers the same event again\nconsole.log("called:", calledFirst, "| mugs left:", stock.mug, "| emails:", emails.length);\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'events-check',
      title: 'Facts, Not Orders',
      brief: 'Name events well, and predict what happens when they arrive late, twice or out of order.',
      difficulty: 3,
      xp: 120,
      passThreshold: 0.8,
      hints: ['Events are named in the past tense.', 'Brokers deliver at least once.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'concept',
          prompt: 'Which of these is named as an event?',
          options: [
            { id: 'a', text: 'PaymentFailed' },
            { id: 'b', text: 'ChargeCard', feedback: 'That asks someone to do something. It is a command.' },
            { id: 'c', text: 'SendInvoice', feedback: 'That is an instruction to one receiver: a command.' },
          ],
          correct: ['a'],
          explanation: 'An event states a fact that already happened, in the past tense. PaymentFailed tells everyone what happened, and each subscriber decides what to do.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'The marketing team wants to send a "thanks for your first order" gift. Orders already publish OrderPlaced. What is the event-driven way to add this?',
          options: [
            { id: 'a', text: 'Add a new subscriber to OrderPlaced. The order code stays as it is.' },
            { id: 'b', text: 'Change the order code to call the gift code after each order', feedback: 'That ties the order code to marketing. Events exist so the producer does not need to know.' },
            { id: 'c', text: 'Publish a new GiftRequested event from the order code', feedback: 'That is a command in disguise, and it still means changing the order code.' },
          ],
          correct: ['a'],
          explanation: 'Loose coupling: the producer publishes facts, and new subscribers can react to them without any change to the producer.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading',
          prompt: 'The broker delivers the same event to this subscriber twice. How many points does the customer end up with, starting from 0?',
          code: 'const points = { ada: 0 };\nfunction addPoints(event) {\n  points[event.data.customer] = points[event.data.customer] + 10;\n}\nconst e = { id: "e-7", type: "OrderPlaced", data: { customer: "ada" } };\naddPoints(e);\naddPoints(e);',
          options: [
            { id: 'a', text: '10', feedback: 'Nothing in addPoints checks the event id, so the second call adds points again.' },
            { id: 'b', text: '20' },
            { id: 'c', text: '0', feedback: 'Each call adds 10.' },
          ],
          correct: ['b'],
          explanation: 'The subscriber is not idempotent, so the duplicate adds another 10. Recording handled event ids and skipping repeats fixes it.',
        },
        {
          id: 'q4', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? The stock count is worked out by replaying events.',
          code: 'const events = [\n  { type: "Added", qty: 10 },\n  { type: "Sold", qty: 3 },\n  { type: "Sold", qty: 2 },\n];\nlet stock = 0;\nfor (const e of events) {\n  if (e.type === "Added") {\n    stock = stock + e.qty;\n  } else {\n    stock = stock - e.qty;\n  }\n}\nconsole.log(stock);',
          accept: ['5'],
          explanation: 'Start from 0, add 10, take away 3, then take away 2: 5. That is event sourcing: the state comes from replaying the events.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'Right after checkout, a customer opens their account page. The order is there, but the loyalty points have not appeared yet. A few seconds later, they have. What is going on?',
          options: [
            { id: 'a', text: 'Eventual consistency: the points subscriber reacted a moment after the order was saved' },
            { id: 'b', text: 'The points were lost and then sent again by hand', feedback: 'Nothing was lost. The subscriber simply runs a little after the producer.' },
            { id: 'c', text: 'A bug: events must be handled before the order is saved', feedback: 'The event says the order was placed, so it can only be published after the order is saved.' },
          ],
          correct: ['a'],
          explanation: 'Subscribers react after the fact. For a short while the parts disagree, then they catch up. Pages should allow for that delay.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'Ten different subscribers read the field "price" from ProductChanged events. You want it to be called "unitPrice". What is the safest change?',
          options: [
            { id: 'a', text: 'Add "unitPrice" and keep sending "price" until every subscriber has moved over' },
            { id: 'b', text: 'Rename the field today, and tell the teams afterwards', feedback: 'Every subscriber that reads "price" breaks the moment the old field disappears.' },
            { id: 'c', text: 'Stop publishing ProductChanged until all teams agree', feedback: 'Subscribers would miss every change in the meantime.' },
          ],
          correct: ['a'],
          explanation: 'Many readers depend on an event\'s shape. Adding a field breaks nobody. Remove the old one only when no subscriber reads it any more.',
        },
      ],
    },
  ],
  masteryRequires: ['event-bus-lab', 'events-check'],
};

/* ================================================================== */
/* arch.distributed                                                     */
/* ================================================================== */

const distributed: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Name the false beliefs about networks that break distributed systems.' },
    { id: 'o2', text: 'Explain why a call that times out has an unknown outcome, and how to retry it safely.' },
    { id: 'o3', text: 'Explain why timestamps from different machines cannot order events, and build a Lamport clock that can.' },
    { id: 'o4', text: 'Describe a network partition, split brain, and why only a majority may choose a leader.' },
  ],
  newTerms: [
    { term: 'distributed system', plain: 'Several programs on different machines that work together by sending messages over a network.', concept: 'distributed' },
    { term: 'node', plain: 'One machine, or one running program, in a distributed system.' },
    { term: 'latency', plain: 'The time a message takes to travel from one machine to another.' },
    { term: 'fallacies of distributed computing', plain: 'A famous list of false beliefs about networks, such as "the network is reliable". Code built on them breaks.' },
    { term: 'partial failure', plain: 'When one part of a system fails while the rest keeps running. Inside one program this rarely happens; across a network it is normal.' },
    { term: 'timeout', plain: 'A time limit on a call. If no answer comes back in time, you stop waiting.' },
    { term: 'timestamp', plain: 'A moment in time written as a number or a date and time, such as 10:00:00.120.', concept: 'dates' },
    { term: 'clock drift', plain: 'A computer\'s clock slowly running fast or slow, so two machines\' clocks disagree.', concept: 'distributed' },
    { term: 'NTP', plain: 'Network Time Protocol: the way computers ask time servers for the correct time, and correct their own clocks.' },
    { term: 'Lamport clock', plain: 'A counter, not a real clock, that each node keeps and sends with its messages. It puts events in an order that never breaks cause and effect.', concept: 'lamport-clock' },
    { term: 'network partition', plain: 'A network fault that splits the nodes into groups that cannot reach each other, while every node keeps running.', concept: 'distributed' },
    { term: 'leader', plain: 'The one node in a group that makes the decisions, such as which changes to accept, for a while.' },
    { term: 'split brain', plain: 'A fault where two nodes both believe they are the leader, and both accept changes that clash.', concept: 'distributed' },
    { term: 'consensus', plain: 'A group of nodes agreeing on one answer, such as who the leader is, even when some of them fail.', concept: 'consensus' },
    { term: 'Raft', plain: 'A well-known way (an algorithm) for nodes to reach consensus. Tools such as etcd are built on it.', concept: 'consensus' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A distributed system is like planning a party by post',
      intro: 'Imagine friends in different towns planning a party, writing only letters. Every trouble they meet has a twin in distributed systems.',
      pairs: [
        { icon: '📮', everyday: 'Letters sometimes get lost, and always take days', idea: 'Messages can be lost, and [[latency]] is never zero' },
        { icon: '❓', everyday: '"Can you bring the cake?" No reply. Did they get it? Did their "yes" get lost?', idea: 'An unknown outcome: no answer does not mean "no"' },
        { icon: '⌚', everyday: 'Everyone\'s watch shows a slightly different time', idea: '[[clock drift|Clock drift]]: you cannot order letters by the times written on them' },
        { icon: '🔢', everyday: '"This is my letter 6, replying to your letter 5"', idea: 'A [[Lamport clock]]: numbers that keep cause before effect' },
        { icon: '🚧', everyday: 'A postal strike cuts the friends into two groups', idea: 'A [[network partition]]: both groups carry on, unable to reach each other' },
        { icon: '🗳️', everyday: 'Only a group with most of the friends may choose the organiser', idea: '[[consensus|Consensus]]: a majority picks one [[leader]]' },
      ],
      limits: 'Letters take days; network messages take milliseconds, so these troubles happen thousands of times a day, not once a year. And friends can phone each other to sort things out. Machines only have the same unreliable network.',
    },
    {
      kind: 'text',
      heading: 'What makes a system distributed',
      body: 'Once your app is made of several services, or a web server plus a queue and workers, it is a **[[distributed system]]**. Each [[node]] has its own memory and its own clock. Nodes cooperate only by sending messages over the network.\n\nThat changes the rules. Inside one program, a function call is instant and always gets an answer. Between nodes, a call is slow, and sometimes no answer comes at all.',
    },
    {
      kind: 'text',
      heading: 'Eight false beliefs',
      body: 'In the 1990s, engineers at Sun Microsystems wrote down the **[[fallacies of distributed computing]]**. They are beliefs that feel true but are not:\n\n1. The network is reliable.\n2. [[latency|Latency]] is zero.\n3. Any amount of data fits through at once.\n4. The network is secure.\n5. The layout of the network never changes.\n6. There is one person in charge of it.\n7. Sending data costs nothing.\n8. Every part of the network is the same.\n\nThe first two cause the most bugs. A loop that makes 500 network calls, one per item, can take many seconds. The same loop inside one program is done before you notice. And any one of those calls can fail.',
    },
    {
      kind: 'text',
      heading: 'No answer is not the same as "no"',
      body: 'A local function call either gives back a value or fails. A network call has a third result: **no answer**. You give up after a [[timeout]], and you cannot know which of these happened:\n\n- the request was lost, and nothing was done;\n- the work was done, but the answer was lost;\n- the other node is still working, just slowly.\n\nThis is a **[[partial failure]]**: one part failed, or seemed to, while the rest carried on. So never treat a timeout as "it did not happen". Make the retry safe instead. Send a unique id with the request. The other side remembers the ids it has handled, and gives back the earlier result for a repeat.',
    },
    {
      kind: 'sequence',
      heading: 'A charge with an unknown outcome',
      intro: 'The orders service asks the payments service to charge a card. The answer gets lost on the way back.',
      lanes: [
        { id: 'orders', label: 'Orders service', icon: '🛒', sub: 'the caller' },
        { id: 'payments', label: 'Payments service', icon: '💳', sub: 'charges cards' },
      ],
      steps: [
        { from: 'orders', to: 'payments', label: 'charge £20, id pay-77', note: 'The request carries a unique id, chosen by the orders service.' },
        { from: 'payments', label: 'Charges the card, stores pay-77', note: 'The work is done, and the payments service remembers the id and the result.', tone: 'good' },
        { from: 'payments', to: 'orders', label: 'done', note: 'The answer is lost in the network. The orders service never sees it.', tone: 'bad' },
        { from: 'orders', label: 'Timeout: outcome unknown', note: 'After 2 seconds, it stops waiting. Was the card charged? It cannot tell.', tone: 'bad' },
        { from: 'orders', to: 'payments', label: 'charge £20, id pay-77', note: 'It retries with the SAME id. A new id would look like a new charge.' },
        { from: 'payments', label: 'pay-77 seen before', note: 'The id is already stored, so it does not charge again.' },
        { from: 'payments', to: 'orders', label: 'done (the earlier result)', note: 'It sends back the same answer as the first time. The customer is charged once.', tone: 'good' },
      ],
    },
    {
      kind: 'code',
      heading: 'The other side remembers the id',
      language: 'js',
      code: `const results = {};        // id → the answer we gave for it
let charged = 0;           // all the money taken so far

function charge(id, pounds) {
  if (results[id]) {
    return results[id];    // seen before: the earlier answer, and no new charge
  }
  charged = charged + pounds;
  results[id] = "charged £" + pounds;
  return results[id];
}

console.log(charge("pay-77", 20));   // charged £20
console.log(charge("pay-77", 20));   // charged £20: the retry gets the same answer
console.log(charged);                // 20, not 40`,
      caption: 'A small model of the payments service. The caller cannot see a difference between the first answer and the repeat. That is the point: it can retry without fear.',
    },
    {
      kind: 'text',
      heading: 'Clocks cannot be trusted',
      body: 'Every node has its own clock, and no two agree exactly. A clock runs a little fast or slow: that is **[[clock drift]]**. [[NTP]] keeps clocks close to the right time, but its corrections can make a clock jump, even backwards.\n\nSo [[timestamp|timestamps]] from different nodes can lie about order. Node A sends a message at 10:00:00.120 by its clock. Node B receives it at 10:00:00.080 by its own. The answer seems to arrive before the question was sent.\n\nThe rule: **do not order events from different machines by their timestamps.** For "which came first", use counters instead.',
    },
    {
      kind: 'code',
      heading: 'Two tools for the next part',
      language: 'js',
      code: `// Math.max gives back the larger of two numbers
console.log(Math.max(1, 5));         // 5

// sort needs a function that compares two items, x and y.
// A result below 0 puts x first. A result above 0 puts y first.
const clocks = [7, 2, 5];
const sorted = clocks.slice().sort((x, y) => x - y);
console.log(sorted);                 // 2, 5, 7
console.log(clocks);                 // still 7, 2, 5

// Texts can be compared too, in the order of the alphabet
console.log("A" < "B");              // true`,
      caption: '`sort` changes the list it works on. `slice()` makes a copy first, so the original stays as it was. For 7 and 2, `x - y` is 5. That is above 0, so 2 goes first.',
    },
    {
      kind: 'text',
      heading: 'Lamport clocks: counting instead of timing',
      body: 'In 1978, Leslie Lamport described a simple counter that every node keeps. It is called a **[[Lamport clock]]**, though it never tells the time:\n\n1. Each node starts at 0.\n2. Before each event of its own, including sending a message, a node adds 1.\n3. Every message carries the sender\'s counter.\n4. On receiving, a node sets its counter to the larger of its own and the message\'s, then adds 1.\n\nThe promise: if event A could have caused event B, A gets a smaller number. A reply always gets a bigger number than the question. When two numbers are equal, break the tie with the node names, so every node sorts events the same way.',
    },
    {
      kind: 'trace',
      heading: 'Watch two nodes keep Lamport clocks',
      intro: 'Node A has already done 4 things; node B has done 1. A sends B a message, and B replies.',
      code: 'const a = { name: "A", clock: 4 };\nconst b = { name: "B", clock: 1 };\na.clock = a.clock + 1;                       // A sends: add 1 first\nconst msg = { from: "A", clock: a.clock };\nconsole.log("A sends at", msg.clock);\nb.clock = Math.max(b.clock, msg.clock) + 1;  // B receives\nconsole.log("B receives at", b.clock);\nb.clock = b.clock + 1;                       // B replies: add 1 first\nconst reply = { from: "B", clock: b.clock };\na.clock = Math.max(a.clock, reply.clock) + 1; // A receives\nconsole.log("A receives the reply at", a.clock);',
      steps: [
        { line: 1, say: 'Node A\'s counter is at 4.', vars: { 'a.clock': '4' } },
        { line: 2, say: 'Node B has done less, so its counter is only 1.', vars: { 'a.clock': '4', 'b.clock': '1' } },
        { line: 3, say: 'Sending is an event, so A adds 1 first.', vars: { 'a.clock': '5', 'b.clock': '1' } },
        { line: 4, say: 'The message carries A\'s counter: 5.', vars: { 'a.clock': '5', 'b.clock': '1', 'msg.clock': '5' } },
        { line: 5, say: 'A sends at 5.', vars: { 'a.clock': '5', 'b.clock': '1', 'msg.clock': '5' }, out: 'A sends at 5' },
        { line: 6, say: 'B takes the larger of 1 and 5, which is 5, and adds 1. B jumps ahead to 6.', vars: { 'a.clock': '5', 'b.clock': '6', 'msg.clock': '5' } },
        { line: 7, say: 'The receive (6) is numbered after the send (5), whatever the real clocks said.', vars: { 'a.clock': '5', 'b.clock': '6', 'msg.clock': '5' }, out: 'B receives at 6' },
        { line: 8, say: 'Replying is an event too: B adds 1.', vars: { 'a.clock': '5', 'b.clock': '7', 'msg.clock': '5' } },
        { line: 9, say: 'The reply carries 7.', vars: { 'a.clock': '5', 'b.clock': '7', 'msg.clock': '5', 'reply.clock': '7' } },
        { line: 10, say: 'A takes the larger of 5 and 7, and adds 1: 8.', vars: { 'a.clock': '8', 'b.clock': '7', 'msg.clock': '5', 'reply.clock': '7' } },
        { line: 11, say: 'Question at 5, answer received at 8. Cause always comes before effect.', vars: { 'a.clock': '8', 'b.clock': '7', 'msg.clock': '5', 'reply.clock': '7' }, out: 'A receives the reply at 8' },
      ],
    },
    {
      kind: 'text',
      heading: 'When the network splits',
      body: 'Sometimes the network breaks so that some nodes cannot reach others, while every node keeps running. That is a **[[network partition]]**. Each side may think the other side has died.\n\nNow imagine both sides pick a [[leader]] and accept changes. When the network heals, there are two different versions of the truth. This is **[[split brain]]**, and untangling it can be very hard.\n\n**[[consensus|Consensus]]** algorithms such as [[Raft]] and Paxos prevent it. Their key rule: a decision needs a majority of all the nodes. With 5 nodes split into 3 and 2, only the side with 3 can choose a leader. The side with 2 waits.\n\nYou will rarely write these algorithms yourself. Tools such as etcd use Raft, and other software relies on them.',
    },
    {
      kind: 'pipeline',
      heading: 'Five nodes, cut in two',
      intro: 'Nodes A to E work as a group, and A is the leader. A majority of 5 is at least 3. Watch a cable break.',
      stages: [
        { name: 'All together', detail: 'Every change goes to the leader, A. It counts when at least 3 of the 5 nodes have stored it.', view: '[ A* B C D E ]\n  * = leader' },
        { name: 'The cut', detail: 'A and B can no longer reach C, D and E. All five still run. Each side only sees that the others are silent.', view: '[ A* B ]   ✂   [ C D E ]' },
        { name: 'The side with 2', detail: 'A still believes it is the leader. But it can only reach 2 nodes, so no change is accepted here.', view: '[ A* B ]\nnew change → stored by 2 of 5 → refused' },
        { name: 'The side with 3', detail: 'C, D and E hear nothing from a leader. They vote, and C gets 3 votes of 5. That is a majority, so C leads.', view: '[ C* D E ]\nnew change → stored by 3 of 5 → accepted' },
        { name: 'Healed', detail: 'The cable works again. A learns that there is a newer leader, steps down and copies what it missed. Nothing clashes.', view: '[ A B C* D E ]' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'A timeout means "I do not know"',
      body: 'The most common distributed bug is treating a timeout as a failure that did nothing. Then a retry charges the card twice, or sends the parcel twice.\n\nAfter a timeout, assume the work may have happened. Retry with the same unique id, or ask the other side what happened before trying again.',
    },
    {
      kind: 'summary',
      points: [
        'A distributed system is nodes cooperating over a network, and the network is slow, unreliable and changing.',
        'A call that times out has an unknown outcome: the work may or may not have happened. Make retries safe with a unique id.',
        'Clocks drift and jump, so do not order events from different machines by their timestamps.',
        'A Lamport clock is a counter: add 1 before each event, and on receiving take the larger value plus 1. Causes always get smaller numbers.',
        'A network partition can lead to split brain. Consensus algorithms such as Raft let only a majority choose a leader.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Treating a timeout as "it did not happen", and retrying with a new request.', why: 'The first request may have worked, with only its answer lost. The retry does the work twice.', fix: 'Send a unique id with each request, and retry with the same id so the other side can spot the repeat.' },
    { mistake: 'Sorting events from several machines by their timestamps.', why: 'Each machine\'s clock is a little off, and can even jump backwards, so a reply can look older than its question.', fix: 'Use a counter that travels with the messages, such as a Lamport clock, to decide which came first.' },
    { mistake: 'Making hundreds of network calls in a loop, as if they were local function calls.', why: 'Each call takes milliseconds and can fail, so the loop is slow and breaks often.', fix: 'Ask for everything in one call where you can, and plan for any single call to fail.' },
  ],
  realWorld: [
    'Payment services ask clients to send a unique id with each charge, so a retry after a timeout never charges twice.',
    'Kubernetes keeps its state in etcd, which uses Raft so that a single leader decides every change.',
    'Amazon\'s Dynamo, which kept copies of data on many machines, used counters related to Lamport clocks to spot clashing changes.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'no-answer-warmup',
      title: 'Warm-Up: No Answer, No Panic',
      brief: 'Three small jobs about lost answers, majorities and counters.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: before the charge, add `if (results[id]) { return results[id]; }`.',
        'Job 2: a majority is more than half: `return groupSize > allNodes / 2;`.',
        'Job 3: take the larger of the two with `Math.max(mine, theirs)`, and add 1.',
      ],
      starterCode: `const results = {};   // id → the answer we gave for it
let charged = 0;      // all the money taken so far

// 1. Repair this. A known id must get its earlier answer back,
//    and must not be charged again.
function charge(id, pounds) {
  charged = charged + pounds;
  results[id] = "charged " + pounds;
  return results[id];
}

// 2. The network is cut. May a group of this size choose a leader?
//    Only if it has MORE than half of all nodes. Give back true or false.
function mayChooseLeader(groupSize, allNodes) {
  return true;
}

// 3. A node with the counter mine gets a message with the counter theirs.
//    Give back its new counter: the larger of the two, plus 1.
function afterReceiving(mine, theirs) {
  return mine;
}

// Try it:
console.log(charge("pay-1", 20), "|", charge("pay-1", 20), "| in total:", charged);
console.log(mayChooseLeader(3, 5), mayChooseLeader(2, 5));
console.log(afterReceiving(1, 5));
`,
      tests: [
        beCheck('t1', 'The same id twice: two equal answers, and the money is taken once', 'const before = charged; const a = charge("check-1", 30); const b = charge("check-1", 30); gave("The retry", b, a); must(charged - before === 30, "A charge of 30 was sent twice with the same id, and " + (charged - before) + " was taken.");'),
        beCheck('t2', 'Two different ids are two charges', 'const before = charged; charge("check-2", 5); charge("check-3", 5); same("The money taken for two charges of 5", charged - before, 10);'),
        gives('t3', 'Only a group with more than half of all nodes may choose a leader', ['mayChooseLeader(3, 5)', true], ['mayChooseLeader(2, 5)', false], ['mayChooseLeader(2, 4)', false]),
        gives('t4', 'After receiving, the counter is the larger one plus 1', ['afterReceiving(1, 5)', 6], ['afterReceiving(9, 2)', 10]),
      ],
      solution: `const results = {};   // id → the answer we gave for it
let charged = 0;      // all the money taken so far

function charge(id, pounds) {
  if (results[id]) {
    return results[id];
  }
  charged = charged + pounds;
  results[id] = "charged " + pounds;
  return results[id];
}

function mayChooseLeader(groupSize, allNodes) {
  return groupSize > allNodes / 2;
}

function afterReceiving(mine, theirs) {
  return Math.max(mine, theirs) + 1;
}

console.log(charge("pay-1", 20), "|", charge("pay-1", 20), "| in total:", charged);
console.log(mayChooseLeader(3, 5), mayChooseLeader(2, 5));
console.log(afterReceiving(1, 5));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'lamport-lab',
      title: 'Build a Lamport Clock',
      brief: 'Write the four Lamport clock functions, then sort what happened on two nodes into an order that respects cause and effect.',
      difficulty: 3,
      xp: 170,
      hints: [
        'localEvent and send both start with `node.clock = node.clock + 1;`.',
        'send gives back `{ from: node.name, text: text, clock: node.clock }`.',
        'receive: `node.clock = Math.max(node.clock, message.clock) + 1;` then give back node.clock.',
        'sortByClock: `records.slice().sort((x, y) => ...)`. Give back `x.clock - y.clock`, but when the clocks are equal, compare the node names: -1 if x.node < y.node, otherwise 1.',
      ],
      starterCode: '// A small model of Lamport clocks. Each node is a plain object.\n// Real nodes are separate machines; here they live in one program.\nconst a = { name: "A", clock: 0 };\nconst b = { name: "B", clock: 0 };\n\n// 1. localEvent(node): something happens on this node.\n//    Add 1 to node.clock and give back the new value.\nfunction localEvent(node) {\n  // your code here\n}\n\n// 2. send(node, text): sending is an event too. Add 1 to node.clock,\n//    then give back a message: { from: node.name, text: text, clock: node.clock }\nfunction send(node, text) {\n  // your code here\n}\n\n// 3. receive(node, message): set node.clock to the larger of node.clock\n//    and message.clock, plus 1. Give back the new value.\nfunction receive(node, message) {\n  // your code here\n}\n\n// 4. sortByClock(records): each record is { node, clock, text }.\n//    Give back a NEW array, sorted by clock, smallest first.\n//    When two clocks are equal, put the smaller node name first ("A" before "B").\n//    Do not change the original array.\nfunction sortByClock(records) {\n  // your code here\n}\n\n// Try it out\nconst m = send(a, "Is the parcel ready?");\nconsole.log(m);\nconsole.log("B receives at", receive(b, m));\n',
      tests: [
        beCheck('t1', 'localEvent adds 1 and gives back the new value', 'const n = { name: "N", clock: 3 }; gave("localEvent, for a node at 3,", localEvent(n), 4); same("The clock of the node", n.clock, 4);'),
        beCheck('t2', 'send adds 1 and the message carries the new counter', 'const n = { name: "N", clock: 2 }; gave("send, for node N at 2,", send(n, "hi"), { from: "N", text: "hi", clock: 3 }); same("The clock of the node", n.clock, 3);'),
        beCheck('t3', 'receive jumps ahead of a bigger counter: 1 receiving 5 becomes 6', 'const n = { name: "N", clock: 1 }; gave("receive, for a node at 1 and a message with 5,", receive(n, { from: "X", text: "", clock: 5 }), 6); same("The clock of the node", n.clock, 6);'),
        beCheck('t4', 'receive keeps counting up from its own bigger counter: 9 receiving 2 becomes 10', 'const n = { name: "N", clock: 9 }; gave("receive, for a node at 9 and a message with 2,", receive(n, { from: "X", text: "", clock: 2 }), 10);'),
        beCheck('t5', 'sortByClock puts the smallest clock first, and breaks ties by node name', 'const r = sortByClock([{ node: "B", clock: 3, text: "z" }, { node: "A", clock: 5, text: "y" }, { node: "A", clock: 3, text: "x" }]); must(Array.isArray(r), "sortByClock gave back " + show(r) + ". It should be a list."); const got = r.map((x) => x.node + x.clock).join(", "); must(got === "A3, B3, A5", "The order is: " + got + ". It should be: A3, B3, A5.");'),
        beCheck('t6', 'sortByClock does not change the original array', 'const list = [{ node: "B", clock: 2, text: "q" }, { node: "A", clock: 1, text: "p" }]; const r = sortByClock(list); must(r !== undefined, "sortByClock gave back undefined. Is there a return?"); must(list[0].text === "q", "The original list was sorted too. Make a copy with slice() first.");'),
      ],
      solution: '// A small model of Lamport clocks. Each node is a plain object.\n// Real nodes are separate machines; here they live in one program.\nconst a = { name: "A", clock: 0 };\nconst b = { name: "B", clock: 0 };\n\nfunction localEvent(node) {\n  node.clock = node.clock + 1;\n  return node.clock;\n}\n\nfunction send(node, text) {\n  node.clock = node.clock + 1;\n  return { from: node.name, text: text, clock: node.clock };\n}\n\nfunction receive(node, message) {\n  node.clock = Math.max(node.clock, message.clock) + 1;\n  return node.clock;\n}\n\nfunction sortByClock(records) {\n  return records.slice().sort((x, y) => {\n    if (x.clock !== y.clock) {\n      return x.clock - y.clock;\n    }\n    if (x.node < y.node) {\n      return -1;\n    }\n    return 1;\n  });\n}\n\n// Try it out\nconst m = send(a, "Is the parcel ready?");\nconsole.log(m);\nconsole.log("B receives at", receive(b, m));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'distributed-check',
      title: 'Across the Network',
      brief: 'Reason about lost answers, untrustworthy clocks and split networks.',
      difficulty: 4,
      xp: 130,
      passThreshold: 0.8,
      hints: ['No answer is not the same as "no".', 'A Lamport clock only promises that causes get smaller numbers.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'The orders service asks the payments service to charge £20. After 2 seconds with no answer, it times out. What does the orders service know?',
          options: [
            { id: 'a', text: 'Not whether the card was charged: the request, or only the answer, may have been lost' },
            { id: 'b', text: 'The card was not charged, because no answer came back', feedback: 'The charge may have worked, with only the answer lost on the way back.' },
            { id: 'c', text: 'The card was charged, because the request was sent', feedback: 'Sent is not received. The request itself may have been lost.' },
          ],
          correct: ['a'],
          explanation: 'A timeout means "I do not know". The outcome is unknown until you ask again or retry safely.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'After that timeout, what is the safest way to try again?',
          options: [
            { id: 'a', text: 'Send the charge again with the same unique id, so the payments service can spot a repeat' },
            { id: 'b', text: 'Send the charge again with a new id', feedback: 'With a new id, the payments service sees a brand-new charge. The customer may pay twice.' },
            { id: 'c', text: 'Give up and tell the customer the payment failed', feedback: 'The payment may well have worked. The customer could be charged and told it failed.' },
          ],
          correct: ['a'],
          explanation: 'The same id lets the other side recognise the repeat and give back its earlier result, so the work happens once.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'Server A wrote "sent at 10:00:00.120". Server B wrote "received at 10:00:00.080". The message arrived before it was sent. What is the most likely cause?',
          options: [
            { id: 'a', text: 'The two servers\' clocks disagree: B\'s clock is behind A\'s' },
            { id: 'b', text: 'The message travelled back in time', feedback: 'Messages cannot do that. The clocks are what is wrong.' },
            { id: 'c', text: 'Server B received a different message', feedback: 'There is no sign of that. Clocks on different machines simply drift apart.' },
          ],
          correct: ['a'],
          explanation: 'Clocks drift, and corrections can make them jump. Timestamps from two machines cannot order events reliably.',
        },
        {
          id: 'q4', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? A node with a Lamport clock of 3 receives a message stamped 7.',
          code: 'let clock = 3;\nconst message = { clock: 7 };\nclock = Math.max(clock, message.clock) + 1;\nconsole.log(clock);',
          accept: ['8'],
          explanation: 'Take the larger of 3 and 7, which is 7, then add 1: 8. The receive is numbered after the send.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept',
          prompt: 'On different nodes, event X has Lamport number 4 and event Y has 9. What can you be sure of?',
          options: [
            { id: 'a', text: 'Y cannot have caused X' },
            { id: 'b', text: 'X caused Y', feedback: 'A smaller number does not prove a cause. The two events may be unrelated.' },
            { id: 'c', text: 'X happened earlier in real time', feedback: 'Lamport numbers say nothing about real time between unrelated events.' },
          ],
          correct: ['a'],
          explanation: 'If Y had caused X, Y would have the smaller number. So Y did not cause X. Whether X caused Y, the numbers cannot tell you.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'Five nodes use Raft. A network partition splits them into a group of 3 and a group of 2. Which group can choose a leader?',
          options: [
            { id: 'a', text: 'Only the group of 3, because it has a majority of the 5' },
            { id: 'b', text: 'Both groups, one leader each', feedback: 'Two leaders is split brain. That is exactly what the majority rule prevents.' },
            { id: 'c', text: 'Neither, until the network heals', feedback: 'The group of 3 is a majority of 5, so it can carry on.' },
          ],
          correct: ['a'],
          explanation: 'A decision needs a majority of all the nodes: 3 of 5. Only one group can ever have that. An old leader cut off in the group of 2 may still think it leads. But it cannot get any change accepted, so the changes never clash.',
        },
      ],
    },
  ],
  masteryRequires: ['lamport-lab', 'distributed-check'],
};

/* ================================================================== */
/* arch.consistency                                                     */
/* ================================================================== */

const consistency: Lesson = {
  estimatedMinutes: 55,
  objectives: [
    { id: 'o1', text: 'Explain strong, eventual, read-your-writes, monotonic and causal consistency with everyday examples.' },
    { id: 'o2', text: 'State what the CAP theorem really says about a network partition, and what PACELC adds.' },
    { id: 'o3', text: 'Build a saga that runs compensating actions, newest first, when a later step fails.' },
    { id: 'o4', text: 'Explain how the outbox pattern saves a change and its event together.' },
  ],
  newTerms: [
    { term: 'replica', plain: 'A copy of a database on another machine. It follows every change made to the main copy, usually a moment later.', concept: 'replication' },
    { term: 'replication lag', plain: 'The delay before a change made on the main copy reaches a replica. Usually milliseconds, sometimes much longer.', concept: 'replication' },
    { term: 'consistency model', plain: 'The promise a system makes about what a read can see after a write.' },
    { term: 'strong consistency', plain: 'Once a write has finished, every later read, from anywhere, sees it. The system behaves as if there were one copy.', concept: 'consistency' },
    { term: 'linearizable', plain: 'The precise name for strong consistency: every read sees the latest finished write, as if all copies were one.', concept: 'linearizable' },
    { term: 'eventual consistency', plain: 'Copies may disagree for a while after a change. If no new changes come, they all end up the same.', concept: 'consistency' },
    { term: 'read-your-writes', plain: 'A promise that you always see your own changes, even if other people see them a little later.', concept: 'consistency' },
    { term: 'monotonic reads', plain: 'A promise that once you have seen a value, you never see an older one afterwards.' },
    { term: 'causal consistency', plain: 'A promise that if one change caused another, everyone sees them in that order. A reply never appears before its question.', concept: 'consistency' },
    { term: 'network partition', plain: 'A network fault that splits the machines into groups that cannot reach each other, while every machine keeps running.', concept: 'distributed' },
    { term: 'CAP theorem', plain: 'A result about copies of data: during a network partition, a system must choose between always answering and always giving the latest data.', concept: 'consistency' },
    { term: 'PACELC', plain: 'An extension of CAP: during a Partition, choose Availability or Consistency; Else, choose low Latency or Consistency.', concept: 'linearizable' },
    { term: 'two-phase commit', plain: 'A way to commit one change across several databases: first every one promises it can commit, then all commit. If the coordinator fails half-way, they are stuck waiting.', concept: 'saga' },
    { term: 'saga', plain: 'A business process split into steps, each a local transaction in one service. If a step fails, earlier steps are undone by compensating actions.', concept: 'saga' },
    { term: 'compensating action', plain: 'A step that undoes the effect of an earlier step that already happened, such as a refund for a charge.', concept: 'compensation' },
    { term: 'outbox pattern', plain: 'Saving an event in an "outbox" table in the same transaction as the change. A separate worker publishes it afterwards.', concept: 'saga' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Consistency is like a club notice board with copies in every branch',
      intro: 'A club has one main notice board and a copy of it in every branch. A courier carries each new notice to the branches. Every promise about data has a twin here.',
      pairs: [
        { icon: '📋', everyday: 'Everyone reads the one main board, so everyone sees the latest notice', idea: '[[strong consistency|Strong consistency]]: every read sees the latest write' },
        { icon: '🚲', everyday: 'Branch boards catch up when the courier arrives', idea: '[[replica|Replicas]] and [[eventual consistency]]: copies agree, a little later' },
        { icon: '✏️', everyday: 'You pin a note, walk to a branch, and your note is missing', idea: 'Broken [[read-your-writes]]: you cannot see your own change' },
        { icon: '⏪', everyday: 'You see a new notice in one branch, then the old one in the next', idea: 'Broken [[monotonic reads]]: time seems to go backwards' },
        { icon: '🚧', everyday: 'The road to a branch is closed: show old notices, or close the branch?', idea: 'The [[CAP theorem]]: during a partition, choose answering or being up to date' },
        { icon: '↩️', everyday: 'Hotel booked, but the flight is full, so you cancel the hotel', idea: 'A [[saga]] with a [[compensating action]]' },
      ],
      limits: 'A courier takes hours; replicas usually catch up in milliseconds. And a real cancellation is not always a perfect undo: an email that was sent cannot be unsent, so you send an apology instead.',
    },
    {
      kind: 'text',
      heading: 'When data lives in more than one place',
      body: 'Teams often keep [[replica|replicas]]: copies of a database on other machines. They share the reading work, and they survive if one machine dies. With services, each service also keeps its own data.\n\nCopying takes time, called **[[replication lag]]**. Until a change arrives, a replica gives back the old value.\n\nA **[[consistency model]]** is the promise a system makes about what a read may see. Stronger promises are easier to program against, but slower and more fragile.',
    },
    {
      kind: 'text',
      heading: 'The promises, roughly from strongest to weakest',
      body: '- **[[strong consistency|Strong consistency]]**. Once a write finishes, every later read sees it, whichever copy answers. Its precise name is [[linearizable]]. It needs the copies to coordinate, which costs time.\n- **[[causal consistency|Causal consistency]]**. Changes that caused each other appear in that order to everyone. A reply never shows up before its question. Unrelated changes may appear in any order.\n- **[[read-your-writes|Read-your-writes]]**. You always see your own changes. Others may see them a little later.\n- **[[monotonic reads|Monotonic reads]]**. Once you have seen a value, you never see an older one. A comment count never jumps from 12 back to 10.\n- **[[eventual consistency|Eventual consistency]]**. If writes stop, every copy ends up the same. Until then, any read may be out of date. It is fast and keeps answering, but promises nothing about when.',
    },
    {
      kind: 'pipeline',
      heading: 'The five promises in pictures',
      intro: 'A video site keeps its data in several copies. Each picture shows what its promise rules out, or allows.',
      stages: [
        { name: 'Strong', detail: 'Ada buys the last ticket. From then on, nobody anywhere can still see it as free.', view: 'Ada buys seat 12   ✓ finished\nBo looks          → taken\nCy looks          → taken' },
        { name: 'Causal', detail: 'Bo answers Ada\'s comment. Whoever sees the answer also sees the comment it belongs to.', view: 'Ada: "Which song is this?"\nBo:  "Yellow, by Coldplay"\n\nnever: the answer alone' },
        { name: 'Read-your-writes', detail: 'Ada writes a comment and sees it at once. Bo may have to wait a moment.', view: 'Ada looks → her new comment\nBo looks  → not there yet   (allowed)' },
        { name: 'Monotonic reads', detail: 'Bo saw 12 comments. He reloads, and a slower copy answers. He must not go back in time.', view: 'Bo looks   → 12 comments\nBo reloads → 12 or more\n\nnever: 10' },
        { name: 'Eventual', detail: 'The view counts differ from copy to copy. When nobody watches for a while, they all become equal.', view: 'copy 1: 1,204 views\ncopy 2: 1,198 views\n... a little later\nboth:   1,204 views' },
      ],
    },
    {
      kind: 'trace',
      heading: 'Watch replication lag hide your own change',
      intro: 'A small model: the main copy changes at once, but the replica only catches up when the change is copied.',
      code: 'const main = { bio: "Hi" };\nconst replica = { bio: "Hi" };\nconst onTheWay = [];             // changes not yet copied\n\nfunction write(value) {\n  main.bio = value;\n  onTheWay.push(value);          // copied later, not now\n}\n\nwrite("Hello from Leeds");\nconsole.log("replica:", replica.bio);\nreplica.bio = onTheWay.shift();  // the copy arrives\nconsole.log("replica:", replica.bio);\nconsole.log("main:", main.bio);',
      steps: [
        { line: 1, say: 'The main copy holds the user\'s bio.', vars: { 'main.bio': '"Hi"' } },
        { line: 2, say: 'The replica holds the same bio.', vars: { 'main.bio': '"Hi"', 'replica.bio': '"Hi"' } },
        { line: 3, say: 'Nothing is waiting to be copied yet.', vars: { 'main.bio': '"Hi"', 'replica.bio': '"Hi"', onTheWay: '[]' } },
        { line: 10, say: 'The user saves a new bio.', vars: { 'main.bio': '"Hi"', 'replica.bio': '"Hi"', onTheWay: '[]' } },
        { line: 6, say: 'The main copy changes at once.', vars: { 'main.bio': '"Hello from Leeds"', 'replica.bio': '"Hi"', onTheWay: '[]' } },
        { line: 7, say: 'The change starts its trip to the replica.', vars: { 'main.bio': '"Hello from Leeds"', 'replica.bio': '"Hi"', onTheWay: '["Hello from Leeds"]' } },
        { line: 11, say: 'The page reloads and reads from the replica too early. The user sees the old bio and thinks the save failed.', vars: { 'main.bio': '"Hello from Leeds"', 'replica.bio': '"Hi"', onTheWay: '["Hello from Leeds"]' }, out: 'replica: Hi' },
        { line: 12, say: 'A moment later, the change reaches the replica.', vars: { 'main.bio': '"Hello from Leeds"', 'replica.bio': '"Hello from Leeds"', onTheWay: '[]' } },
        { line: 13, say: 'Now the replica agrees. That is eventual consistency.', vars: { 'main.bio': '"Hello from Leeds"', 'replica.bio': '"Hello from Leeds"', onTheWay: '[]' }, out: 'replica: Hello from Leeds' },
        { line: 14, say: 'Reading from the main copy would have shown the new bio all along. That is one way to give read-your-writes.', vars: { 'main.bio': '"Hello from Leeds"', 'replica.bio': '"Hello from Leeds"', onTheWay: '[]' }, out: 'main: Hello from Leeds' },
      ],
    },
    {
      kind: 'code',
      heading: 'One way to keep read-your-writes',
      language: 'js',
      code: `// secondsSinceSave: how long ago did THIS user save something?
function whichCopy(secondsSinceSave) {
  if (secondsSinceSave < 10) {
    return "main";        // a fresh change: the replica may not have it yet
  }
  return "replica";       // otherwise share the work
}

console.log(whichCopy(2));     // main
console.log(whichCopy(600));   // replica`,
      caption: 'Only people who have just saved something use the main copy. Everybody else reads from the replicas. The 10 seconds are a guess: longer than the usual lag.',
    },
    {
      kind: 'text',
      heading: 'What the CAP theorem really says',
      body: 'The **[[CAP theorem]]** is about copies of data during a [[network partition]]. When some copies cannot reach the others, each request faces a choice:\n\n- **Consistency**: refuse to answer, or wait, rather than risk giving out old data.\n- **Availability**: answer anyway, with the data this copy has, even if it is out of date.\n\nWhen there is no partition, you can have both. So CAP is not "pick any two of three". Partitions will happen; CAP tells you what you give up when one does. Also, its C means linearizable. That is not the C in ACID.\n\n**[[PACELC]]** adds the everyday case. Even with a healthy network, waiting for copies to agree takes time. So you also trade low latency against consistency.',
    },
    {
      kind: 'code',
      heading: 'The same cut, two answers',
      language: 'js',
      code: `// This copy has lost contact with the others. Its data may be old.
function readBalance(copy, cutOff) {
  if (cutOff) {
    return "Sorry, please try again later";   // consistency: no answer beats a wrong one
  }
  return copy.balance;
}
function readLikes(copy) {
  return copy.likes;                          // availability: an old number harms nobody
}

const copy = { balance: 80, likes: 311 };
console.log(readBalance(copy, true));   // Sorry, please try again later
console.log(readLikes(copy));           // 311`,
      caption: 'The choice is made for each kind of data. Nothing forces a whole app to choose one side.',
    },
    {
      kind: 'text',
      heading: 'No transactions across services',
      body: 'Inside one database, a transaction makes several changes all or nothing. But when an order touches the stock, payments and shipping services, each has its own database. No single transaction covers them all.\n\n**[[two-phase commit|Two-phase commit]]** tries. A coordinator asks every database "can you commit?", then tells them all to commit. If the coordinator dies between the two phases, the others wait, holding their changed rows. Many services and message brokers do not support it, so it is rarely used between services.\n\nTeams use a **[[saga]]** instead. It is a chain of local transactions, one per service. Each step has a **[[compensating action]]** that undoes its effect: release the stock, refund the charge. If a step fails, the saga runs the compensations for the finished steps, newest first.',
    },
    {
      kind: 'sequence',
      heading: 'A saga that fails at step 3',
      intro: 'An order needs stock, a payment and a courier. The courier step fails, so the saga undoes the first two.',
      lanes: [
        { id: 'saga', label: 'Order saga', icon: '🧭', sub: 'runs the steps' },
        { id: 'stock', label: 'Stock', icon: '📦', sub: 'own database' },
        { id: 'pay', label: 'Payments', icon: '💳', sub: 'own database' },
        { id: 'ship', label: 'Shipping', icon: '🚚', sub: 'own database' },
      ],
      steps: [
        { from: 'saga', to: 'stock', label: '1. reserve 2 mugs', note: 'A local transaction in the stock service. It commits on its own.' },
        { from: 'stock', to: 'saga', label: 'reserved', note: 'Step 1 is done.', tone: 'good' },
        { from: 'saga', to: 'pay', label: '2. charge £20', note: 'A local transaction in the payments service.' },
        { from: 'pay', to: 'saga', label: 'charged', note: 'Step 2 is done. For a moment, others can see stock reserved and money taken, but no courier.', tone: 'good' },
        { from: 'saga', to: 'ship', label: '3. book a courier', note: 'The third step.' },
        { from: 'ship', to: 'saga', label: 'no courier free', note: 'Step 3 fails. Steps 1 and 2 are already committed, so they cannot be rolled back.', tone: 'bad' },
        { from: 'saga', to: 'pay', label: 'undo 2: refund £20', note: 'Compensate, newest step first. A refund is a new action, not a rollback.' },
        { from: 'saga', to: 'stock', label: 'undo 1: release 2 mugs', note: 'Then undo step 1. The order is marked cancelled, and the customer is told.' },
      ],
    },
    {
      kind: 'code',
      heading: 'Undo newest first',
      language: 'js',
      code: `// Each step brings its own undo. Both are functions.
const steps = [
  { name: "book hotel", undo: () => console.log("hotel cancelled") },
  { name: "book flight", undo: () => console.log("flight cancelled") },
];

// Start at the last position, and count down to 0
for (let i = steps.length - 1; i >= 0; i--) {
  console.log("undo:", steps[i].name);
  steps[i].undo();
}
// undo: book flight
// flight cancelled
// undo: book hotel
// hotel cancelled`,
      caption: 'Two steps have the positions 0 and 1, so the last one is `steps.length - 1`. `i--` takes 1 away from i after each turn. The newest step goes first because it may build on the older ones.',
    },
    {
      kind: 'text',
      heading: 'Saving a change and its event together',
      body: 'A service often saves a change and then publishes an event about it. Those are two separate systems. If the service crashes between them, the event is lost. Publish first, and a crash may leave an event about an order that was never saved.\n\nThe **[[outbox pattern]]** fixes this. In the same local transaction, the service saves the order **and** a row in an `outbox` table. Both are kept, or neither is. A separate worker reads unsent outbox rows, publishes them, and marks them sent.\n\nIf the worker crashes after publishing but before marking, it publishes the row again. So delivery is at least once, and subscribers must be idempotent.',
    },
    {
      kind: 'code',
      heading: 'The outbox: one transaction, two rows',
      language: 'sql',
      code: 'BEGIN;\nINSERT INTO orders (id, item, qty) VALUES (42, \'mug\', 2);\nINSERT INTO outbox (event_type, order_id) VALUES (\'OrderPlaced\', 42);\nCOMMIT;\n-- Later, a worker publishes each unsent outbox row, then marks it sent.',
      caption: 'The order and its event are saved together, or not at all. Publishing happens afterwards, and may happen more than once.',
    },
    {
      kind: 'text',
      heading: 'Choose per use case',
      body: 'One system can use different promises for different data:\n\n- **Strong** for money and scarce things: a bank balance, the last seat on a flight, a username that must be unique.\n- **Read-your-writes** for your own changes: your profile, your new comment.\n- **Eventual** for things where a few seconds of old data harm nobody: view counts, "people you may know", search results.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Eventual does not mean "soon"',
      body: 'Eventual consistency promises that copies will agree, not when. Under heavy load, replication lag can grow from milliseconds to minutes.\n\nNever write code that reads from a replica right after writing and expects the new value. Read from the main copy for that user for a short while, or show the value you just saved.',
    },
    {
      kind: 'summary',
      points: [
        'When data has copies, a consistency model says what reads may see: strong, causal, read-your-writes, monotonic or eventual.',
        'The CAP theorem: during a network partition, a system must choose between answering and staying up to date. PACELC adds latency against consistency the rest of the time.',
        'One transaction cannot span services. Two-phase commit can block, so teams use sagas: local steps, each with a compensating action.',
        'The outbox pattern saves a change and its event in one local transaction. A worker publishes the event, at least once.',
        'Choose per use case: strong for money and scarce stock, eventual for counters and feeds.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Summing up CAP as "pick any two of consistency, availability and partition tolerance".', why: 'Partitions are not something you choose to avoid; networks fail. CAP only says what you give up while a partition lasts.', fix: 'Ask: during a partition, should this data refuse to answer, or answer with what it has?' },
    { mistake: 'Saving an order, then publishing its event as a separate step.', why: 'A crash between the two loses the event, so other services never hear about the order.', fix: 'Use the outbox pattern: save the event row in the same transaction, and publish it from a worker.' },
    { mistake: 'Writing compensating actions that only work once.', why: 'A compensation can fail or run twice, just like any other step across a network.', fix: 'Make each compensation idempotent, and keep retrying it until it succeeds.' },
  ],
  realWorld: [
    'Shops reserve stock, take payment and book delivery as a saga, and refund the payment if delivery cannot be booked.',
    'Social sites show like counts that may be a few seconds behind, but always show you your own new post.',
    'Many teams publish events from an outbox table, so an order is never saved without its event, or the other way round.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'fresh-enough',
      title: 'Warm-Up: Fresh Enough?',
      brief: 'Three small jobs: choose a copy, turn a list of steps around, and fill an outbox. Plain objects and lists play the database.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `if (secondsSinceSave < 10) { return "main"; }`. Below it: `return "replica";`.',
        'Job 2: start the loop with `let i = done.length - 1`, go on while `i >= 0`, and count down with `i--`. Push `done[i]` each time.',
        'Job 3: one more line in the function: `db.outbox.push({ type: "OrderPlaced", orderId: order.id });`.',
      ],
      starterCode: `// 1. A user who saved something less than 10 seconds ago must read
//    from "main". Everybody else reads from "replica".
function whichCopy(secondsSinceSave) {
  return "replica";
}

// 2. done holds the names of the finished steps, oldest first.
//    Give back a new list with the same names, NEWEST first.
function undoOrder(done) {
  const order = [];
  // your loop here
  return order;
}

// 3. Save the order AND its event. The event goes into db.outbox:
//    { type: "OrderPlaced", orderId: order.id }
//    (A real database would do both in one transaction.)
function placeOrder(db, order) {
  db.orders.push(order);
}

// Try it:
console.log(whichCopy(2), whichCopy(600));
console.log(undoOrder(["reserve stock", "charge card"]));
const db = { orders: [], outbox: [] };
placeOrder(db, { id: 42, item: "mug" });
console.log(db);
`,
      tests: [
        gives('t1', 'Somebody who has just saved reads from the main copy', ['whichCopy(0)', 'main'], ['whichCopy(9)', 'main']),
        gives('t2', 'Everybody else reads from a replica', ['whichCopy(10)', 'replica'], ['whichCopy(600)', 'replica']),
        gives('t3', 'The steps come back newest first', ['undoOrder(["a", "b", "c"])', ['c', 'b', 'a']], ['undoOrder([])', []]),
        beCheck('t4', 'An order and its event are saved together', 'const d = { orders: [], outbox: [] }; placeOrder(d, { id: 7, item: "lamp" }); same("The number of saved orders", d.orders.length, 1); must(d.outbox.length > 0, "The order was saved, but the outbox is empty. Nobody would hear about the order."); same("The outbox", d.outbox, [{ type: "OrderPlaced", orderId: 7 }]);'),
      ],
      solution: `function whichCopy(secondsSinceSave) {
  if (secondsSinceSave < 10) {
    return "main";
  }
  return "replica";
}

function undoOrder(done) {
  const order = [];
  for (let i = done.length - 1; i >= 0; i--) {
    order.push(done[i]);
  }
  return order;
}

function placeOrder(db, order) {
  db.orders.push(order);
  db.outbox.push({ type: "OrderPlaced", orderId: order.id });
}

console.log(whichCopy(2), whichCopy(600));
console.log(undoOrder(["reserve stock", "charge card"]));
const db = { orders: [], outbox: [] };
placeOrder(db, { id: 42, item: "mug" });
console.log(db);
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'saga-lab',
      title: 'Undo a Failed Order',
      brief: 'Finish `runSaga`, so that when a step fails, every step that already finished is undone, newest first.',
      difficulty: 4,
      xp: 180,
      hints: [
        'Loop over the steps. When `step.run()` gives back true, push `step.name` onto done.',
        'When a step fails, loop over done backwards: from `done.length - 1` down to 0.',
        'For each finished step, find it in steps (it is at the same position as in done), call its undo, and push its name onto undone.',
        'Give back `{ ok: false, done: done, undone: undone }` after undoing. If every step works, give back ok: true and an empty undone.',
      ],
      starterCode: '// A small model of a saga. In real life, each step is a local transaction\n// in a different service, called over the network.\n// A step is { name, run, undo }: run() gives back true (it worked) or false.\n\n// runSaga(steps) gives back { ok, done, undone }.\n// 1. Run the steps in order. Push the name of each step that works onto done.\n// 2. If a step fails, do NOT run the later steps. Instead, call undo() on every\n//    step in done, NEWEST FIRST, pushing each name onto undone.\n//    The failed step itself is not undone: it never happened.\n// 3. Give back { ok: true or false, done: done, undone: undone }.\nfunction runSaga(steps) {\n  const done = [];\n  const undone = [];\n  for (const step of steps) {\n    if (step.run()) {\n      done.push(step.name);\n    } else {\n      return { ok: false, done: done, undone: undone };\n    }\n  }\n  return { ok: true, done: done, undone: undone };\n}\n\n// These lines check your work. Leave them as they are.\nconst shop = { mugs: 10, balance: 100, courierBooked: false };\nconst orderSteps = [\n  { name: "reserve stock", run: () => { shop.mugs = shop.mugs - 2; return true; }, undo: () => { shop.mugs = shop.mugs + 2; } },\n  { name: "charge card", run: () => { shop.balance = shop.balance - 20; return true; }, undo: () => { shop.balance = shop.balance + 20; } },\n  { name: "book courier", run: () => false, undo: () => { shop.courierBooked = false; } },\n];\nconst result = runSaga(orderSteps);\nconsole.log(result);\nconsole.log("mugs:", shop.mugs, "balance:", shop.balance);\n',
      tests: [
        beCheck('t1', 'A failed courier step makes the saga give back ok: false', 'must(result !== undefined, "runSaga gave back undefined. Is there a return?"); same("ok", result.ok, false);'),
        beCheck('t2', 'The two finished steps are undone, newest first', 'must(result.undone.length > 0, "Nothing was undone. The stock is still reserved and the card still charged."); same("The list undone", result.undone, ["charge card", "reserve stock"]);'),
        beCheck('t3', 'After undoing, the mugs and the money are back where they started', 'same("The number of mugs", shop.mugs, 10); same("The balance", shop.balance, 100);'),
        beCheck('t4', 'done lists only the steps that worked', 'same("The list done", result.done, ["reserve stock", "charge card"]);'),
        beCheck('t5', 'When every step works: ok is true and nothing is undone', 'const r = runSaga([{ name: "a", run: () => true, undo: () => {} }, { name: "b", run: () => true, undo: () => {} }]); gave("runSaga, with two steps that work,", r, { ok: true, done: ["a", "b"], undone: [] });'),
        beCheck('t6', 'When the first step fails, nothing is undone and later steps never run', 'let laterRan = false; const r = runSaga([{ name: "a", run: () => false, undo: () => {} }, { name: "b", run: () => { laterRan = true; return true; }, undo: () => {} }]); must(!laterRan, "Step a failed, but step b was still run."); gave("runSaga, with a first step that fails,", r, { ok: false, done: [], undone: [] });'),
      ],
      solution: '// A small model of a saga. In real life, each step is a local transaction\n// in a different service, called over the network.\n// A step is { name, run, undo }: run() gives back true (it worked) or false.\nfunction runSaga(steps) {\n  const done = [];\n  const undone = [];\n  for (const step of steps) {\n    if (step.run()) {\n      done.push(step.name);\n    } else {\n      // Compensate: undo the finished steps, newest first\n      for (let i = done.length - 1; i >= 0; i--) {\n        steps[i].undo();\n        undone.push(steps[i].name);\n      }\n      return { ok: false, done: done, undone: undone };\n    }\n  }\n  return { ok: true, done: done, undone: undone };\n}\n\n// These lines check your work. Leave them as they are.\nconst shop = { mugs: 10, balance: 100, courierBooked: false };\nconst orderSteps = [\n  { name: "reserve stock", run: () => { shop.mugs = shop.mugs - 2; return true; }, undo: () => { shop.mugs = shop.mugs + 2; } },\n  { name: "charge card", run: () => { shop.balance = shop.balance - 20; return true; }, undo: () => { shop.balance = shop.balance + 20; } },\n  { name: "book courier", run: () => false, undo: () => { shop.courierBooked = false; } },\n];\nconst result = runSaga(orderSteps);\nconsole.log(result);\nconsole.log("mugs:", shop.mugs, "balance:", shop.balance);\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'match',
      id: 'consistency-match',
      title: 'How Fresh Must It Be?',
      brief: 'Drop each piece of data on the weakest promise that is still good enough for it.',
      difficulty: 3,
      xp: 120,
      hints: ['Ask: if someone sees an old value for a few seconds, does anyone lose money or a seat?', 'Read-your-writes is for data that one person changes and then looks at.'],
      targets: [
        { id: 'strong', label: 'Strong', detail: 'Everyone must see the latest value at once' },
        { id: 'ryw', label: 'Read-your-writes', detail: 'The person who changed it must see it at once; others may lag' },
        { id: 'eventual', label: 'Eventual', detail: 'Anyone may see an old value for a few seconds' },
      ],
      cards: [
        { id: 'seat', label: 'The last free seat on a flight, at the moment of booking', targetId: 'strong', wrongFeedback: 'If two people both see the seat as free, it is sold twice. Booking it needs the latest value.' },
        { id: 'balance', label: 'An account balance, checked before a withdrawal', targetId: 'strong', wrongFeedback: 'An old balance could let someone take out money that is already gone.' },
        { id: 'username', label: 'Whether a username is taken, at sign-up', targetId: 'strong', wrongFeedback: 'Two people could both get the same name if they read an old answer.' },
        { id: 'bio', label: 'Your profile bio, on the page you see after saving it', targetId: 'ryw', wrongFeedback: 'You must see your own change, or you think the save failed. Other visitors can wait a few seconds.' },
        { id: 'comment', label: 'Your own new comment, after you post it', targetId: 'ryw', wrongFeedback: 'The author expects to see it at once. For other readers a short delay is fine.' },
        { id: 'views', label: 'The view count under a video', targetId: 'eventual', wrongFeedback: 'Nobody is harmed if the count is a few seconds behind.' },
        { id: 'suggestions', label: 'A "people you may know" list', targetId: 'eventual', wrongFeedback: 'Suggestions that are a little out of date harm nobody.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'consistency-check',
      title: 'Copies That Disagree',
      brief: 'Reason about replicas, partitions, sagas and the outbox.',
      difficulty: 4,
      xp: 140,
      passThreshold: 0.8,
      hints: ['CAP is about what happens during a partition.', 'A saga undoes finished steps, newest first.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'concept',
          prompt: 'What does the CAP theorem say?',
          options: [
            { id: 'a', text: 'During a network partition, a system with copies must choose between answering every request and always giving the latest data' },
            { id: 'b', text: 'Every system must pick any two of consistency, availability and partition tolerance, at all times', feedback: 'Partitions are not optional, and when there is no partition you can have both. CAP is about the partition.' },
            { id: 'c', text: 'Databases cannot keep the C in ACID', feedback: 'CAP\'s C means linearizable reads across copies. It is a different C from ACID\'s.' },
          ],
          correct: ['a'],
          explanation: 'CAP only bites while copies cannot reach each other. Then each one either refuses (consistent) or answers with possibly old data (available).',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'A user saves a new display name. The page reloads, reads from a replica, and shows the old name. The user saves again, annoyed. Which promise is missing?',
          options: [
            { id: 'a', text: 'Read-your-writes' },
            { id: 'b', text: 'Causal consistency', feedback: 'That is about changes that cause each other being seen in order. Here a person cannot see their own change.' },
            { id: 'c', text: 'Two-phase commit', feedback: 'That is a way to commit across databases. The problem here is which copy is read.' },
          ],
          correct: ['a'],
          explanation: 'The user should see their own change at once. Reading from the main copy for that user, just after a write, gives read-your-writes.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'A saga runs: 1. reserve stock, 2. charge card, 3. book courier, 4. send email. Step 3 fails. What runs next?',
          options: [
            { id: 'a', text: 'Refund the card, then release the stock' },
            { id: 'b', text: 'Release the stock, then refund the card', feedback: 'Compensations run newest first: undo step 2 before step 1.' },
            { id: 'c', text: 'Send the email, then stop', feedback: 'Later steps do not run after a failure. The finished steps are undone.' },
            { id: 'd', text: 'Roll back all three steps in one transaction', feedback: 'Each step already committed in its own service. Only compensating actions can undo them.' },
          ],
          correct: ['a'],
          explanation: 'Step 3 never happened, and step 4 never runs. Steps 2 and 1 finished, so they are compensated, newest first.',
        },
        {
          id: 'q4', type: 'choice', style: 'code-reading',
          prompt: 'This service saves an order, then publishes its event. What can go wrong?',
          code: 'await saveOrder(order);                  // one system\nawait broker.publish("OrderPlaced", order); // another system',
          options: [
            { id: 'a', text: 'A crash between the two lines saves the order but loses the event' },
            { id: 'b', text: 'Nothing: two awaits in a row always both finish', feedback: 'await waits for each step, but a crash, or a broker that is down, can stop the program after the first.' },
            { id: 'c', text: 'The event is always published twice', feedback: 'Not always. The danger here is losing the event, not doubling it.' },
          ],
          correct: ['a'],
          explanation: 'Two systems, two steps, no shared transaction. The outbox pattern saves the event row in the same transaction as the order.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept',
          prompt: 'Why is two-phase commit rarely used between services?',
          options: [
            { id: 'a', text: 'If the coordinator fails between the phases, the others are stuck waiting, and many services and brokers do not support it' },
            { id: 'b', text: 'It only works with one database', feedback: 'It exists precisely to commit across several databases. Its trouble is blocking.' },
            { id: 'c', text: 'It is newer than sagas and not yet finished', feedback: 'Two-phase commit is decades old. It works, but it can block.' },
          ],
          correct: ['a'],
          explanation: 'Two-phase commit makes everyone wait on one coordinator. Sagas avoid that by committing each step locally and compensating on failure.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'The outbox worker publishes an event, then crashes before marking the row as sent. It restarts. What happens, and what must subscribers do?',
          options: [
            { id: 'a', text: 'It publishes the event again, so subscribers must be idempotent' },
            { id: 'b', text: 'The event is lost, so subscribers must ask for it', feedback: 'The row is still marked unsent, so the worker publishes it again.' },
            { id: 'c', text: 'Nothing: the outbox guarantees exactly-once delivery', feedback: 'The outbox guarantees the event is not lost. It can still be delivered more than once.' },
          ],
          correct: ['a'],
          explanation: 'The outbox gives at-least-once delivery. Subscribers skip events whose id they have already handled.',
        },
      ],
    },
  ],
  masteryRequires: ['saga-lab', 'consistency-check'],
};

/* ================================================================== */
/* arch.trade-offs (capstone)                                           */
/* ================================================================== */

const tradeOffs: Lesson = {
  estimatedMinutes: 55,
  objectives: [
    { id: 'o1', text: 'Explain why no architecture is best, naming the trade-off behind each common choice.' },
    { id: 'o2', text: 'Turn "it depends" into a decision by writing down constraints with numbers.' },
    { id: 'o3', text: 'Write an Architecture Decision Record with its context, decision, alternatives and consequences.' },
    { id: 'o4', text: 'Justify each step of a growing app, from monolith to one extracted service, with measurements.' },
  ],
  newTerms: [
    { term: 'trade-off', plain: 'A choice where getting more of one good thing means getting less of another, such as more safety for more cost.' },
    { term: 'quality attribute', plain: 'A property a system should have, beyond what it does: how available, fast, easy to change, secure or cheap it is.' },
    { term: 'constraint', plain: 'A fact you cannot change for this decision, such as the size of the team, the budget or a deadline.' },
    { term: 'deploy', plain: 'To put a new version of your code onto the servers that real users reach.', concept: 'deployment' },
    { term: 'CPU', plain: 'The part of a computer that does the computing. When it is fully busy, everything on that machine gets slower.' },
    { term: 'build or buy', plain: 'The choice between writing a part yourself and paying for a ready-made product or service that does it.' },
    { term: 'Architecture Decision Record', plain: 'A short document that records one design decision: the situation, the choice, the options turned down and the expected results. Often shortened to ADR.', concept: 'adr' },
    { term: 'two-way door', plain: 'A decision that is cheap to undo, so you can make it quickly and change your mind later.', concept: 'adr' },
    { term: 'one-way door', plain: 'A decision that is very hard or costly to undo, so it deserves slow, careful thought.', concept: 'adr' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Choosing an architecture is like choosing how to travel',
      intro: 'Is a plane better than a train? It depends on the trip. Architecture choices work the same way.',
      pairs: [
        { icon: '✈️', everyday: 'No vehicle is best for every trip', idea: 'No architecture is best: every choice is a [[trade-off]]' },
        { icon: '🧳', everyday: 'Fast, cheap, comfortable, flexible: you rarely get them all', idea: '[[quality attribute|Quality attributes]]: availability, speed, cost, ease of change' },
        { icon: '📏', everyday: 'Distance, budget, how many people, when you must arrive', idea: '[[constraint|Constraints]]: the facts that decide the answer' },
        { icon: '🎫', everyday: 'A refundable ticket versus a non-refundable one', idea: '[[two-way door|Two-way]] and [[one-way door|one-way doors]]: cheap and costly decisions to undo' },
        { icon: '📝', everyday: 'A note on the fridge: "We took the train because the plane cost twice as much"', idea: 'An [[Architecture Decision Record]]: the choice and why' },
      ],
      limits: 'A trip ends, but software keeps changing. The constraints that picked your design will change too, so a good choice today may need revisiting next year.',
    },
    {
      kind: 'text',
      heading: 'There is no best architecture',
      body: 'You have met many designs in this module. Each of them buys something, and costs something else. That is a **[[trade-off]]**. Here are the big ones:\n\n- **Consistency or availability and speed.** During a partition, copies either refuse or answer with old data. The rest of the time, agreement costs latency.\n- **Simplicity or flexibility.** A monolith is simple to build, test and [[deploy]]. Microservices let teams work and scale apart, but every call can now fail.\n- **Cost or resilience.** Each extra "nine" of availability needs more copies, more zones and more people on call to keep them working.\n- **[[build or buy|Build or buy]].** Writing your own gives control. Buying saves time, but you depend on someone else.\n- **The team you have.** Ten services need people who can run ten services. A small team pays a high price for that.',
    },
    {
      kind: 'text',
      heading: 'Make "it depends" concrete',
      body: '"It depends" is the honest first answer. The job is to say what it depends on.\n\nStart with the **[[quality attribute|quality attributes]]** that matter most here: availability, performance, ease of change, security and cost. You cannot top every list, so rank them.\n\nThen write the **[[constraint|constraints]]** down, with numbers: "4 developers. 2,000 users, 20 requests a second at peak. Launch in 3 months. An hour of downtime costs about £500."\n\nNumbers end most arguments. Nobody needs servers in three zones for 20 requests a second.',
    },
    {
      kind: 'code',
      heading: 'Let a small sum decide',
      language: 'js',
      code: `// Last year the only server failed twice, for 3 hours each time.
const hoursDown = 2 * 3;
const costPerHour = 500;                 // pounds lost in an hour of downtime
const yearlyLoss = hoursDown * costPerHour;
console.log(yearlyLoss);                 // 3000

// A second server and a load balancer cost 120 pounds a month.
const yearlyPrice = 120 * 12;
console.log(yearlyPrice);                // 1440

console.log(yearlyPrice < yearlyLoss);   // true: the spare copy pays for itself`,
      caption: 'The numbers are rough, and that is fine. Now try an hour of downtime that costs only 50 pounds. The loss is 300 pounds a year, and the same spare copy is no longer worth it.',
    },
    {
      kind: 'trace',
      heading: 'Take the simplest option that fits',
      intro: 'The options are listed from simple to complicated. The app must handle 300 requests a second. Watch the loop stop at the first option that can.',
      code: `const options = [
  { name: "one server", handles: 100 },
  { name: "two copies", handles: 400 },
  { name: "ten services", handles: 5000 },
];
const needed = 300;
let choice = "none of them";
for (const option of options) {
  if (option.handles >= needed) {
    choice = option.name;
    break;
  }
}
console.log(choice);`,
      steps: [
        { line: 1, say: 'Three options, the simplest first.', vars: { options: '3 options' } },
        { line: 6, say: 'The constraint, as a number: 300 requests a second.', vars: { options: '3 options', needed: '300' } },
        { line: 7, say: 'Nothing is chosen yet.', vars: { options: '3 options', needed: '300', choice: '"none of them"' } },
        { line: 8, say: 'Look at the first option.', vars: { needed: '300', choice: '"none of them"', option: 'one server, 100' } },
        { line: 9, say: 'Is 100 at least 300? No. One server is too small.', vars: { needed: '300', choice: '"none of them"', option: 'one server, 100' } },
        { line: 8, say: 'The next option.', vars: { needed: '300', choice: '"none of them"', option: 'two copies, 400' } },
        { line: 9, say: 'Is 400 at least 300? Yes.', vars: { needed: '300', choice: '"none of them"', option: 'two copies, 400' } },
        { line: 10, say: 'Take it.', vars: { needed: '300', choice: '"two copies"', option: 'two copies, 400' } },
        { line: 11, say: '`break` ends the loop. Ten services could do it too, but nobody has to run more than needed.', vars: { needed: '300', choice: '"two copies"', option: 'two copies, 400' } },
        { line: 14, say: 'The simplest design that meets the numbers wins.', vars: { needed: '300', choice: '"two copies"' }, out: 'two copies' },
      ],
    },
    {
      kind: 'steps',
      heading: 'A way to decide',
      steps: [
        { title: 'Write down the context', detail: 'The problem, the quality attributes that matter most, and the constraints, with numbers.' },
        { title: 'List at least two options', detail: 'Include "change nothing" and the simplest option that might work.' },
        { title: 'Compare them', detail: 'For each option, what does it make better, and what does it make worse? Measure where you can.' },
        { title: 'Ask how hard it is to undo', detail: 'Decide cheap, reversible choices quickly. Slow down for the ones you cannot take back.' },
        { title: 'Record it', detail: 'Write an Architecture Decision Record, so others know what was chosen and why.' },
      ],
    },
    {
      kind: 'text',
      heading: 'One-way and two-way doors',
      body: 'In a 2015 letter to Amazon\'s shareholders, Jeff Bezos sorted decisions into two kinds. A **[[two-way door]]** is cheap to walk back through: if you do not like the room, you step back out. A **[[one-way door]]** is hard or costly to undo.\n\n- Two-way: how many copies of the app run behind the load balancer. Which library sends emails, if it hides behind your own function.\n- One-way: the shape of data you have promised to send to 200 partner companies. Splitting a database in two, once years of data depend on it.\n\nMake two-way decisions quickly and learn from them. Spend your care on the one-way ones.',
    },
    {
      kind: 'text',
      heading: 'Write down why',
      body: 'A year from now, someone will ask "why did we do it this way?" The person who knew may have left.\n\nAn **[[Architecture Decision Record]]** (ADR) answers that. It is a short text file, kept with the code. A popular format by Michael Nygard has a title, a status, the context, the decision and its consequences. Many teams add the alternatives too:\n\n- **Title** and **status**: proposed, accepted, or replaced by a later ADR.\n- **Context**: the problem and the constraints at the time.\n- **Decision**: what you chose.\n- **Alternatives**: the options you turned down, and why.\n- **Consequences**: what gets better, and what gets worse.\n\nNever rewrite an old ADR when things change. Write a new one that replaces it, so the history stays honest.',
    },
    {
      kind: 'code',
      heading: 'An example ADR',
      language: 'text',
      code: 'ADR 7: Make PDF reports in a separate worker service\nStatus: accepted\n\nContext: At month-end, making PDF reports uses most of the CPU for up to 40 minutes.\nDuring that time, normal pages take 3 seconds instead of 0.3 seconds.\nThe rest of the app is a modular monolith, run by 9 developers.\n\nDecision: Move the reports module into its own service.\nThe app adds a job to a queue; the report service takes jobs from it.\n\nAlternatives: A bigger server (cheaper, but month-end keeps growing).\nSplitting the whole app into services (no other module has this problem).\n\nConsequences: Pages stay fast at month-end. Reports may take longer to arrive.\nWe now run and watch two programs, and the queue must handle repeated jobs.',
      caption: 'It is short, it has numbers, and it names what gets worse as well as what gets better.',
    },
    {
      kind: 'pipeline',
      heading: 'Worked case: one app grows up',
      intro: 'Follow an invented shop, Plantly, over four years. Each step is taken only when a measurement shows a real problem.',
      stages: [
        { name: 'Year 1: one monolith', detail: '3 developers and a few hundred customers. One program, one database, one deploy. Simple is right: the team must move fast.', view: '[ Plantly app ]\n      │\n[ database ]' },
        { name: 'Year 2: add a spare copy', detail: 'The only server failed and the shop was down for 3 hours. Measured cost: about £4,000. Two copies behind a load balancer fix that.', view: '   [ load balancer ]\n     │         │\n[ app ]     [ app ]\n     └──┬──────┘\n  [ database ]' },
        { name: 'Year 3: modules inside', detail: '12 developers now. Many changes break code in another area, and people clash over the same files. They split the monolith into modules with clear boundaries, still one program.', view: '[ Plantly app ]\n accounts │ catalogue │ orders │ reports\n      │\n[ database ]' },
        { name: 'Year 4: one service, with a queue', detail: 'Month-end reports use most of the CPU and slow every page. Only the reports module moves out, fed by a queue. The ADR records why.', view: '[ Plantly app ] ──job──▶ [ queue ] ──▶ [ report service ]\n accounts │ catalogue │ orders' },
        { name: 'Not yet: more services', detail: 'Someone suggests splitting everything. No measurement shows a problem in the other modules, so they stay where they are.', view: 'accounts, catalogue, orders:\nno measured problem → no change' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Do not copy a giant\'s architecture',
      body: 'It is tempting to copy what famous companies use. But their constraints are not yours: thousands of engineers, huge traffic, whole teams for each service.\n\nA design that suits them can sink a team of five. Start from your own numbers, choose the simplest design that meets them, and change it when measurements say so.',
    },
    {
      kind: 'summary',
      points: [
        'There is no best architecture, only trade-offs: consistency against availability and speed, simplicity against flexibility, cost against resilience.',
        'Rank the quality attributes that matter, and write the constraints down with numbers. That turns "it depends" into a decision.',
        'Decide two-way doors quickly; slow down for one-way doors that are costly to undo.',
        'Record each important decision in an ADR: context, decision, alternatives and consequences.',
        'Grow an architecture one measured step at a time, such as monolith, then modules, then one extracted service.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Choosing microservices for a small new product because big companies use them.', why: 'The team pays for many deploys, network failures and data split across services, before it has the problems they solve.', fix: 'Start with a well-structured monolith, and split out a part only when a measurement shows the need.' },
    { mistake: 'Recording only the decision: "We use a message queue."', why: 'Later readers cannot tell why, what else was considered, or when the choice should be revisited.', fix: 'Write the context, the alternatives and the consequences too, with the numbers you had at the time.' },
    { mistake: 'Treating every decision as equally serious.', why: 'Small, reversible choices get stuck in long debates, while costly ones may get rushed.', fix: 'Ask how hard each choice is to undo. Decide two-way doors fast, and spend your care on one-way doors.' },
  ],
  realWorld: [
    'Many teams keep their ADRs as short text files next to the code, numbered in order.',
    'Shopify has written publicly about choosing a modular monolith over splitting into many services.',
    'Teams often buy email sending and card payments, and spend their own effort on what makes their product special.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'numbers-decide',
      title: 'Let the Numbers Decide',
      brief: 'Write four small functions that help a team to decide: two sums, a choice, and a check for decision records.',
      difficulty: 2,
      xp: 80,
      hints: [
        'Job 1: multiply the two: `return hoursDown * costPerHour;`.',
        'Job 2: a month\'s price times 12 is a year\'s price: `return monthlyPrice * 12 < loss;`.',
        'Job 3: loop over options. Inside: `if (option.handles >= needed && option.price <= budget) { return option.name; }`. After the loop: `return "none";`.',
        'Job 4: loop over PARTS. `adr[part]` is the text of that part. `if (!adr[part]) { missing.push(part); }`.',
      ],
      starterCode: `// 1. What does downtime cost in a year? Hours down times the cost of one hour.
function yearlyLoss(hoursDown, costPerHour) {
  return 0;
}

// 2. A fix has a price for each month. Is a whole year of it (12 months)
//    cheaper than the loss of a year? Give back true or false.
function worthIt(monthlyPrice, loss) {
  return false;
}

// 3. options are listed from simple to complicated.
//    Each one is { name, handles, price }. Give back the name of the FIRST
//    option that handles at least needed, and costs at most budget.
//    If none fits, give back "none".
function simplestThatFits(options, needed, budget) {
  return "none";
}

// 4. A decision record needs all four parts. Give back a list with the
//    names of the parts that are missing, or that are an empty text.
const PARTS = ["context", "decision", "alternatives", "consequences"];
function missingParts(adr) {
  const missing = [];
  // your loop here
  return missing;
}

// Try it with the shop Plantly:
console.log("loss:", yearlyLoss(6, 500), "worth it:", worthIt(120, yearlyLoss(6, 500)));
const options = [
  { name: "one server", handles: 100, price: 40 },
  { name: "two copies", handles: 400, price: 120 },
  { name: "ten services", handles: 5000, price: 2000 },
];
console.log(simplestThatFits(options, 300, 200));
console.log(missingParts({ context: "Month-end reports slow every page.", decision: "Use a queue." }));
`,
      tests: [
        gives('t1', 'yearlyLoss multiplies the hours by the cost of one hour', ['yearlyLoss(6, 500)', 3000], ['yearlyLoss(0, 500)', 0]),
        gives('t2', 'A fix is worth it when a whole year of it costs less than the loss', ['worthIt(120, 3000)', true], ['worthIt(120, 300)', false], ['worthIt(250, 1000)', false]),
        beCheck('t3', 'simplestThatFits takes the first option that is big enough', 'const list = [{ name: "small", handles: 100, price: 40 }, { name: "medium", handles: 400, price: 120 }, { name: "huge", handles: 5000, price: 2000 }]; gave("For 300 requests a second and 9000 pounds, simplestThatFits", simplestThatFits(list, 300, 9000), "medium"); gave("For 100 requests a second, simplestThatFits", simplestThatFits(list, 100, 9000), "small");'),
        beCheck('t4', 'An option over the budget is no choice, and "none" means that nothing fits', 'const list = [{ name: "small", handles: 100, price: 40 }, { name: "gold", handles: 400, price: 900 }, { name: "silver", handles: 400, price: 200 }]; gave("With a budget of 200, simplestThatFits", simplestThatFits(list, 300, 200), "silver"); gave("With a budget of 50, simplestThatFits", simplestThatFits(list, 300, 50), "none");'),
        beCheck('t5', 'missingParts names every part that is missing or empty', 'gave("For a record with only a decision, missingParts", missingParts({ decision: "Use a queue." }), ["context", "alternatives", "consequences"]); gave("For a record with an empty context, missingParts", missingParts({ context: "", decision: "d", alternatives: "a", consequences: "c" }), ["context"]);'),
        beCheck('t6', 'A complete record has no missing parts', 'gave("For a complete record, missingParts", missingParts({ context: "c", decision: "d", alternatives: "a", consequences: "c" }), []);'),
      ],
      solution: `function yearlyLoss(hoursDown, costPerHour) {
  return hoursDown * costPerHour;
}

function worthIt(monthlyPrice, loss) {
  return monthlyPrice * 12 < loss;
}

function simplestThatFits(options, needed, budget) {
  for (const option of options) {
    if (option.handles >= needed && option.price <= budget) {
      return option.name;
    }
  }
  return "none";
}

const PARTS = ["context", "decision", "alternatives", "consequences"];
function missingParts(adr) {
  const missing = [];
  for (const part of PARTS) {
    if (!adr[part]) {
      missing.push(part);
    }
  }
  return missing;
}

// Try it with the shop Plantly:
console.log("loss:", yearlyLoss(6, 500), "worth it:", worthIt(120, yearlyLoss(6, 500)));
const options = [
  { name: "one server", handles: 100, price: 40 },
  { name: "two copies", handles: 400, price: 120 },
  { name: "ten services", handles: 5000, price: 2000 },
];
console.log(simplestThatFits(options, 300, 200));
console.log(missingParts({ context: "Month-end reports slow every page.", decision: "Use a queue." }));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'order',
      id: 'adr-order',
      title: 'Write an ADR, Step by Step',
      brief: 'Your team must decide how to stop month-end reports slowing the app. Put the steps of making and recording the decision in order.',
      difficulty: 2,
      xp: 110,
      hints: ['You cannot compare options before you know the problem and the constraints.', 'A changed decision gets a new ADR; the old one is not rewritten.'],
      items: [
        { id: 'measure', label: 'Measure the problem', detail: 'Reports use most of the CPU for 40 minutes; pages take 3 s instead of 0.3 s' },
        { id: 'context', label: 'Write the context and constraints', detail: '9 developers, a modular monolith, month-end gets busier each year' },
        { id: 'options', label: 'List the options', detail: 'Bigger server, a separate report service with a queue, change nothing' },
        { id: 'compare', label: 'Compare each option\'s gains and costs', detail: 'Speed, cost, extra work to run, how hard to undo' },
        { id: 'decide', label: 'Choose, and write down the decision', detail: 'A separate report service fed by a queue' },
        { id: 'consequences', label: 'Write the consequences, good and bad', detail: 'Fast pages; reports arrive later; two programs to run' },
        { id: 'revisit', label: 'When things change, write a new ADR that replaces it', detail: 'The old ADR stays, marked as replaced' },
      ],
      orderingRules: [
        { before: 'measure', after: 'context', reason: 'The numbers you measure belong in the context, so measure first.' },
        { before: 'context', after: 'options', reason: 'Options only make sense once the problem and constraints are written down.' },
        { before: 'options', after: 'compare', reason: 'You can only compare options you have listed.' },
        { before: 'compare', after: 'decide', reason: 'The decision should come from the comparison, not before it.' },
        { before: 'decide', after: 'consequences', reason: 'Consequences are the results of the decision you made.' },
        { before: 'consequences', after: 'revisit', reason: 'You revisit a decision only after it has been made and recorded.' },
      ],
    },
    {
      kind: 'match',
      id: 'choice-match',
      title: 'Requirement to Choice',
      brief: 'Each card describes a situation, with its numbers. Drop it on the choice that fits it best.',
      difficulty: 3,
      xp: 130,
      hints: ['Look for the measured problem in each card. Fix that problem, and nothing more.', 'Buy what is not special to your product and needs experts.'],
      targets: [
        { id: 'monolith', label: 'Keep one well-structured monolith', detail: 'One program, clear modules' },
        { id: 'queue', label: 'Move one part out, fed by a queue', detail: 'A separate service for slow, heavy work' },
        { id: 'redundancy', label: 'Add a second copy behind a load balancer', detail: 'Remove a single point of failure' },
        { id: 'transaction', label: 'Use one database transaction', detail: 'All or nothing, in one database' },
        { id: 'buy', label: 'Buy a ready-made service', detail: 'Let specialists run it' },
      ],
      cards: [
        { id: 'startup', label: '4 developers, 300 users, launch in 2 months', targetId: 'monolith', wrongFeedback: 'With a small team and a close deadline, the simplest design wins. Nothing here is measured as a problem yet.' },
        { id: 'pdf', label: 'Making PDF files uses all the CPU for minutes, and every page slows down meanwhile', targetId: 'queue', wrongFeedback: 'The measured problem is one heavy job slowing everything. Moving just that work out, behind a queue, fixes it.' },
        { id: 'outage', label: 'The only server died last month: 3 hours down, costing £5,000 an hour', targetId: 'redundancy', wrongFeedback: 'The problem is a single point of failure. A second copy behind a load balancer removes it.' },
        { id: 'transfer', label: 'Moving money between two accounts kept in the same database', targetId: 'transaction', wrongFeedback: 'Both accounts are in one database, so one transaction makes the move all or nothing. No saga is needed.' },
        { id: 'cards', label: 'Taking card payments, when nobody on the team knows the card security rules', targetId: 'buy', wrongFeedback: 'Card payments need specialist security work, and they are not what makes your product special. Buy it.' },
        { id: 'email', label: 'Sending 50,000 emails a day without landing in spam folders', targetId: 'buy', wrongFeedback: 'Getting email delivered well is a specialist job. Many services do it for you.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'trade-offs-check',
      title: 'It Depends: On What?',
      brief: 'Weigh the trade-offs in realistic situations. Some questions have more than one reasonable answer: select all of them.',
      difficulty: 4,
      xp: 160,
      passThreshold: 0.8,
      hints: ['Look for the numbers in each situation.', 'Prefer the simplest change that fixes the measured problem.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'A new product has 3 developers and no users yet. Someone proposes 12 microservices "so it can grow". What is the strongest answer?',
          options: [
            { id: 'a', text: 'Start with a modular monolith, and split out a part later if a measurement shows the need' },
            { id: 'b', text: 'Agree: it is easier to start with services than to split later', feedback: 'Three people would run twelve services, with network failures and data split across them, before having any of the problems services solve.' },
            { id: 'c', text: 'Build one big program with no structure, and fix it later', feedback: 'Simple is good, but no structure makes later changes hard. Clear modules keep the door open.' },
          ],
          correct: ['a'],
          explanation: 'The constraints are a tiny team and an unknown future. A modular monolith is simple now, and its modules can become services later if needed.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'Month-end reports slow every page for about 40 minutes. Select ALL the reasonable steps.',
          options: [
            { id: 'a', text: 'Measure where the time goes before changing anything' },
            { id: 'b', text: 'Move report making into a separate worker, fed by a queue' },
            { id: 'c', text: 'Move to a bigger server for now, as a quick fix that is easy to undo' },
            { id: 'd', text: 'Split all nine modules into services this month', feedback: 'Only the reports cause the problem. Splitting everything adds a lot of cost and fixes nothing else.' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: 'Measuring comes first. A bigger server is a quick two-way door. Moving the heavy work behind a queue is the lasting fix. Splitting everything is not justified by any measurement.',
        },
        {
          id: 'q3', type: 'choice', style: 'concept',
          prompt: 'Which decision is the hardest to undo, a one-way door?',
          options: [
            { id: 'a', text: 'The shape of the data file you promise to send to 200 partner companies every night' },
            { id: 'b', text: 'How many copies of the app run behind the load balancer', feedback: 'You can add or remove copies in minutes. That is a two-way door.' },
            { id: 'c', text: 'Which library sends your emails, hidden behind your own function', feedback: 'Only your one function knows the library, so swapping it is cheap.' },
          ],
          correct: ['a'],
          explanation: 'Once 200 other companies depend on a data shape, changing it means all of them must change too. That deserves slow, careful thought.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'An ADR says only: "Decision: we use a message queue for reports." What is missing? Select ALL that apply.',
          options: [
            { id: 'a', text: 'The context: the problem and the numbers at the time' },
            { id: 'b', text: 'The alternatives that were turned down, and why' },
            { id: 'c', text: 'The consequences, including what gets worse' },
            { id: 'd', text: 'The full code of the report service', feedback: 'An ADR explains a decision. The code lives in the code.' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: 'Without context, alternatives and consequences, a later reader cannot tell why the choice was made, or when to revisit it.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'An internal tool is used by 20 staff, 9 to 5 on weekdays. A manager asks for 99.99% availability across three zones. What is the best response?',
          options: [
            { id: 'a', text: 'Ask what an hour of downtime really costs, then pick a target and design that match it' },
            { id: 'b', text: 'Build it across three zones: more availability is always better', feedback: 'Every extra nine costs more machines, more work and more money. Here the cost may far exceed the harm of an occasional hour down.' },
            { id: 'c', text: 'Run one server with no backups: it is only an internal tool', feedback: 'Cheap, but losing the data would hurt. Even a simple setup needs backups.' },
          ],
          correct: ['a'],
          explanation: 'Cost against resilience is a trade-off. 99.99% allows about 52.6 minutes of downtime a year; 99.9% allows about 8.76 hours. Let the real cost of downtime decide.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'A shop keeps stock and orders in different services. When an order is placed, both must change, or neither. Which approach fits best?',
          options: [
            { id: 'a', text: 'A saga: reserve stock, then create the order, with a compensating action to release the stock if the order step fails' },
            { id: 'b', text: 'One database transaction across both services', feedback: 'Each service has its own database, so one transaction cannot cover both.' },
            { id: 'c', text: 'Change both and hope nothing fails in between', feedback: 'Across a network, something will fail in between sooner or later.' },
          ],
          correct: ['a'],
          explanation: 'Across services, sagas replace one big transaction. If you wanted a single transaction instead, you would keep stock and orders in one service: another trade-off.',
        },
      ],
    },
  ],
  masteryRequires: ['adr-order', 'choice-match', 'trade-offs-check'],
};

/** Lessons keyed by topic id. */
export const archDistributedLessons: Record<TopicId, Lesson> = {
  'arch.fault-tolerance': faultTolerance,
  'arch.event-driven': eventDriven,
  'arch.distributed': distributed,
  'arch.consistency': consistency,
  'arch.trade-offs': tradeOffs,
};
