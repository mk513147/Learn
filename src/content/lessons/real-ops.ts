import type { CodeTest, Lesson, TopicId } from '../types';
import { beCheck } from './be-kit';

/**
 * Lessons for: real.memory-leaks, real.bottlenecks, real.deploy-failures, real.bad-migrations, real.restore-backup, real.data-recovery.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). Each
 * lesson only uses ideas from its own topic and its prerequisites; `npm test`
 * checks this, and runs every trace and code lab.
 *
 * The Real-World module is incident-based: each lesson starts from a realistic
 * incident, then teaches how to diagnose it and how to stop it happening again.
 */

/* ================================================================== */
/* real.memory-leaks                                                    */
/* ================================================================== */

const LEAK_FEED = `// A small model of a live price feed, a React-style effect and a cache.
// It is not React's real code.

// The price feed: other code subscribes to hear every new price.
const listeners = [];
function subscribe(fn) {
  listeners.push(fn);
  // Gives back a function that unsubscribes fn again.
  return () => {
    const i = listeners.indexOf(fn);
    if (i !== -1) listeners.splice(i, 1);
  };
}
function publish(price) {
  listeners.forEach((fn) => fn(price));
}

// mount() runs an effect and keeps the cleanup it gives back.
// unmount() calls that cleanup, if there is one.
let cleanup;
function mount(effect) {
  cleanup = effect();
}
function unmount() {
  if (typeof cleanup === "function") cleanup();
  cleanup = undefined;
}
`;

const LEAK_RUN = `
// What the user did: open the Prices tab and close it again, 20 times.
for (let i = 0; i < 20; i++) {
  mount(tickerEffect);
  unmount();
}
mount(tickerEffect);                   // open it one more time
publish(101.5);                        // one new price arrives
for (let minute = 0; minute < 500; minute++) {
  getChart("ZETA@" + minute);          // a chart for each minute viewed
}
console.log("listeners:", listeners.length);
console.log("updates from one price:", updates);
console.log("charts kept:", charts.size);
`;

const memoryLeaks: Lesson = {
  estimatedMinutes: 55,
  objectives: [
    { id: 'o1', text: 'Explain how a listener, a timer or a cache keeps memory reachable after it is no longer needed.' },
    { id: 'o2', text: 'Read a memory graph and a heap snapshot comparison to find what is growing, and what keeps it alive.' },
    { id: 'o3', text: 'Fix a leak with a cleanup function, and limit a cache so it cannot grow forever.' },
    { id: 'o4', text: 'Prove a fix by repeating the action and checking that memory stops climbing.' },
  ],
  newTerms: [
    { term: 'event listener', plain: 'A function you ask something to call every time an event happens, such as a window resize. You add it with addEventListener and remove it with removeEventListener.', concept: 'events' },
    { term: 'setInterval', plain: 'setInterval(fn, ms) calls fn again and again, every ms milliseconds. It gives back an id. clearInterval(id) stops it.', concept: 'timers' },
    { term: 'subscribe', plain: 'To ask a source of news, such as a live price feed, to call your function every time something new arrives. Unsubscribing asks it to stop.' },
    { term: 'cache', plain: 'A store of answers you already worked out, kept so the next request for the same thing is fast.', concept: 'caching' },
    { term: 'Map', plain: 'A built-in lookup: you store a value under a key with set, and read it back with get. A Map remembers the order in which keys were added.', concept: 'map-set' },
    { term: 'heap snapshot', plain: 'A saved list of every object in the heap at one moment, with its size and the chain of arrows that keeps it reachable.', concept: 'heap-snapshot' },
    { term: 'retainers', plain: 'In a heap snapshot, the objects and variables that point to an object and so keep it reachable. Following them back leads to a root.' },
    { term: 'detached element', plain: 'A page element that has been removed from the page, but is still reachable from your code. It cannot be seen, yet its memory cannot be freed.', concept: 'detached-element' },
    { term: 'LRU', plain: 'Least recently used. An LRU cache has a size limit. When it is full, it removes the entry that nobody has used for the longest time.' },
    { term: 'WeakMap', plain: 'A built-in lookup whose keys must be objects. An entry does not keep its key reachable: once nothing else points to the key, the entry can be freed.' },
    { term: 'Node.js', plain: 'A program that runs JavaScript outside the browser, most often on servers. It uses the same kind of heap and garbage collection.', concept: 'node' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A leak is like a hotel that never checks guests out',
      intro: 'Picture a hotel where guests arrive every hour, but the front desk never marks anyone as gone. Soon every room looks taken, even though most are empty.',
      pairs: [
        { icon: '🏨', everyday: 'The hotel\'s rooms', idea: 'The heap, where every object lives' },
        { icon: '📒', everyday: 'The guest book at the front desk', idea: 'A list, such as the listeners of a price feed, that points to objects' },
        { icon: '🧳', everyday: 'A guest who left, but is still in the book', idea: 'A listener nobody unsubscribed: still reachable, so never freed' },
        { icon: '🔑', everyday: 'Checking a guest out when they leave', idea: 'A cleanup function that removes the listener or stops the timer' },
        { icon: '🚪', everyday: 'A hotel that only has 50 rooms', idea: 'A [[cache]] with a size limit, which removes the oldest entry' },
      ],
      limits: 'A full hotel turns new guests away at once. A leaking app keeps going, slower and slower, until the browser tab or the server runs out of memory.',
    },
    {
      kind: 'text',
      heading: 'The incident',
      body: 'Traders keep a share-price dashboard open all day. Support gets the same complaint every afternoon: "after an hour or two, the tab gets slow, and clicks take seconds."\n\nThe team opens the dashboard and watches its memory. It starts at 80 MB. Every time someone opens and closes the Prices tab, it grows. By the afternoon it passes 1 GB.\n\nNothing crashes and no error appears. That is typical of a **memory leak**: the app keeps working, just worse and worse.',
    },
    {
      kind: 'text',
      heading: 'Garbage collection only frees what is unreachable',
      body: 'You know the rule from Heap Memory & Garbage Collection. An object is kept while a root can still reach it, by following arrows.\n\nA leak is never "memory JavaScript forgot to free". It is memory your code still points to, by accident. So the question is always the same: **what is still holding an arrow to it?**',
    },
    {
      kind: 'steps',
      heading: 'The usual suspects',
      steps: [
        { title: 'Listeners nobody removes', detail: 'An effect calls addEventListener on window, or subscribes to a feed, with no cleanup. The window and the feed are always reachable, so every [[event listener]] stays too. So does everything its closure uses.' },
        { title: 'Timers nobody stops', detail: 'A [[setInterval]] keeps its function reachable until clearInterval is called. If the component is gone, the timer still runs, and still holds on to its data.' },
        { title: 'Caches without a limit', detail: 'A [[Map]] used as a cache gets a new entry for every new key. If nothing ever removes entries, it only grows.' },
        { title: 'Closures that keep big objects', detail: 'A small function can keep a huge array alive, just by using one value from the scope around it. The whole variable stays reachable while the function does.' },
        { title: 'Lists that only grow', detail: 'A global array of log messages or undo steps, with nothing ever taken out.' },
        { title: 'Detached elements', detail: 'Your code removes an element from the page, but keeps it in a variable or an array. It is a [[detached element]]: invisible, but still in memory, with all its children.' },
      ],
    },
    {
      kind: 'code',
      heading: 'Joining a list, and leaving it again',
      language: 'js',
      code: `const listeners = [];
const onPrice = (price) => console.log("new price: " + price);

listeners.push(onPrice);                     // join
console.log(listeners.length);               // 1

const place = listeners.indexOf(onPrice);    // where is it in the list?
console.log(place);                          // 0: the first place
listeners.splice(place, 1);                  // from there, take out 1 entry
console.log(listeners.length);               // 0`,
      caption: '`indexOf` gives the place of a value in a list, or -1 if it is not there. `splice(place, count)` takes entries out. Only these two lines let go of the function. Nobody does it for you.',
    },
    {
      kind: 'trace',
      heading: 'The healthy way: join, then leave',
      intro: 'A tidy `subscribe` gives back a second function that undoes the first step. Keep it, and call it when you are done.',
      code: `const listeners = [];
function subscribe(fn) {
  listeners.push(fn);
  return () => listeners.splice(listeners.indexOf(fn), 1);
}
const leave = subscribe(() => "draw");
console.log(listeners.length);
leave();
console.log(listeners.length);`,
      steps: [
        { line: 1, say: 'Nobody is listening yet.', vars: { listeners: '[]' } },
        { line: 3, say: 'The new listener joins the list.', vars: { listeners: '[listener]' } },
        { line: 4, say: '`subscribe` gives back a function. That function does not run now. It remembers which listener to take out later.', vars: { listeners: '[listener]' } },
        { line: 6, say: 'We keep it under the name `leave`.', vars: { listeners: '[listener]', leave: 'a function' } },
        { line: 7, say: 'While the panel is open, there is one listener.', vars: { listeners: '[listener]', leave: 'a function' }, out: '1' },
        { line: 8, say: 'The panel closes, so we call `leave`. It takes the listener out of the list.', vars: { listeners: '[]', leave: 'a function' } },
        { line: 9, say: 'No arrow from the list any more. The listener can be freed.', vars: { listeners: '[]', leave: 'a function' }, out: '0' },
      ],
    },
    {
      kind: 'trace',
      heading: 'A panel that leaves its listener behind',
      intro: 'Each time the panel opens, it subscribes a listener. Nothing ever unsubscribes it. Watch the list of listeners.',
      code: `const listeners = [];
function subscribe(fn) {
  listeners.push(fn);
  return () => listeners.splice(listeners.indexOf(fn), 1);
}
function openPanel() {
  const rows = ["row 1", "row 2", "row 3"];  // the panel's data
  subscribe(() => rows.length);              // the listener uses rows
}
openPanel();
openPanel();
openPanel();
console.log(listeners.length);`,
      steps: [
        { line: 1, say: 'The feed keeps its listeners in an array. A global variable is a root, so everything in it stays reachable.', vars: { listeners: '[]' } },
        { line: 10, say: 'The panel opens for the first time.', vars: { listeners: '[]' } },
        { line: 7, say: 'It makes its data. In a real app this could be thousands of rows.', vars: { listeners: '[]', rows: '["row 1", "row 2", "row 3"]' } },
        { line: 8, say: 'It subscribes a small function. That function uses `rows`, so its closure keeps `rows` reachable. The unsubscribe function that comes back is ignored.', vars: { listeners: '[listener 1]', rows: '["row 1", "row 2", "row 3"]' } },
        { line: 11, say: '`openPanel` has returned, so its `rows` variable is gone. But listener 1 still points to that array, and the global list points to listener 1. Nothing can be freed. The panel opens again.', vars: { listeners: '[listener 1]' } },
        { line: 12, say: 'A third time. Each visit adds one more listener, and one more copy of the data it keeps alive.', vars: { listeners: '[listener 1, listener 2, listener 3]' } },
        { line: 13, say: 'Three listeners for a panel that is open once at most. Every new price now runs all three.', vars: { listeners: '[listener 1, listener 2, listener 3]' }, out: '3' },
      ],
    },
    {
      kind: 'code',
      heading: 'The fix: give back the cleanup',
      language: 'jsx',
      code: `function PriceTicker() {
  useEffect(() => {
    const unsubscribe = feed.subscribe(drawPrice);   // start listening
    window.addEventListener("resize", redraw);       // and watch the window
    return () => {                                    // the cleanup
      unsubscribe();
      window.removeEventListener("resize", redraw);   // the very same function
    };
  }, []);
  return <canvas />;
}`,
      caption: 'Whatever the effect starts, its cleanup stops. removeEventListener only works when you pass the same function you added. A new arrow function written in the cleanup would remove nothing.',
    },
    {
      kind: 'text',
      heading: 'Seeing a leak: the memory graph',
      body: 'Garbage collection runs from time to time. So memory use always rises, then drops when garbage is freed, like the teeth of a saw.\n\nThat sawtooth is healthy. Look at the **low points**, just after each collection. If they stay level, nothing is leaking. If every low point is higher than the last, something is being kept that should not be.',
    },
    {
      kind: 'code',
      heading: 'Healthy and leaking, side by side',
      language: 'text',
      code: 'Healthy: the low points stay level\n  MB  120 |  /\\    /\\    /\\    /\\\n       80 | /  \\  /  \\  /  \\  /  \\\n\nLeaking: every low point is higher\n  MB  400 |                    /\\\n      240 |          /\\    /\\ /\n       80 |  /\\  /\\ /  \\  /\n            ---- time ---->',
      caption: 'Do the same action again and again, such as opening and closing the tab, while you watch. A leak grows with every repeat.',
    },
    {
      kind: 'pipeline',
      heading: 'Finding what is kept: compare two heap snapshots',
      intro: 'Browser DevTools have a Memory panel that can take a [[heap snapshot]]. Here is the routine the team followed. A server running [[Node.js]] can be checked the same way: start it with node --inspect, and connect the browser\'s DevTools to it.',
      stages: [
        { name: 'Warm up', detail: 'Open and close the Prices tab once, so the first-time work is done and does not look like a leak.', view: 'open tab, close tab\n(first-time setup is now done)' },
        { name: 'Snapshot 1', detail: 'Take a heap snapshot. DevTools runs garbage collection first, so the snapshot only holds reachable objects.', view: 'Snapshot 1   82 MB' },
        { name: 'Repeat the action', detail: 'Open and close the tab 20 times. If it leaks, each repeat leaves something behind.', view: 'open, close  × 20' },
        { name: 'Snapshot 2', detail: 'Take a second snapshot after the same action, with the tab closed again.', view: 'Snapshot 2   131 MB' },
        { name: 'Compare', detail: 'Pick the Comparison view. It lists which kinds of object were added between the snapshots. Look for a count that matches your 20 repeats.', view: 'Constructor      # New   # Deleted\n(closure)          20        0\nArray              20        0' },
        { name: 'Follow the retainers', detail: 'Click one of the new objects. The [[retainers]] list shows the chain of arrows that keeps it alive, back to a root.', view: 'Array (5,000 rows)\n  ← drawn in a closure\n  ← index 7 in listeners\n  ← listeners in feed.js' },
      ],
    },
    {
      kind: 'text',
      heading: 'Limit every cache',
      body: 'A cache trades memory for speed. Without a limit, it trades **all** your memory. Three common ways to stop the growth:\n\n- **A size limit with [[LRU]].** When the cache is full, remove the entry used least recently. A Map makes this easy, because it remembers the order keys were added.\n- **An expiry time.** Each entry is removed after, say, 10 minutes.\n- **A [[WeakMap]], for extra facts about objects.** Its keys must be objects, and an entry does not keep its key alive. When the object is gone, its entry can go too. You cannot loop over a WeakMap, so it is no use as a general cache.',
    },
    {
      kind: 'code',
      heading: 'A Map in a few lines',
      language: 'js',
      code: `const cache = new Map();
cache.set("a", "picture of a");        // store a value under a key
cache.set("b", "picture of b");

console.log(cache.get("a"));           // picture of a
console.log(cache.has("z"));           // false: no such key
console.log(cache.size);               // 2

const oldest = cache.keys().next().value;
console.log(oldest);                   // a: the key that was added first

cache.delete(oldest);
console.log(cache.size);               // 1`,
      caption: '`keys()` lets you walk through the keys in the order they were added. `next()` takes one step, and `value` is the key found there. So the long line simply means: give me the first key.',
    },
    {
      kind: 'code',
      heading: 'A cache with a limit of 50',
      language: 'js',
      code: `const MAX = 50;
const cache = new Map();
function remember(key, value) {
  cache.delete(key);                    // re-adding a key moves it to the end
  cache.set(key, value);                // the end holds the newest entries
  if (cache.size > MAX) {
    const oldest = cache.keys().next().value;   // the first key is the oldest
    cache.delete(oldest);
  }
}`,
      caption: '`cache.keys()` walks the keys in the order they were added. `.next().value` takes only the first one. To make reading count as a use, delete and set the key again when you read it.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Closing the screen does not stop what it started',
      body: 'The most common leak is an effect with no cleanup. The component disappears, but its listener, subscription or timer lives on, and keeps its data reachable. Before you finish any effect, ask: "what did I start, and where do I stop it?"',
    },
    {
      kind: 'summary',
      points: [
        'A leak is memory your code still points to by accident. Garbage collection can only free what is unreachable.',
        'The usual causes are listeners, subscriptions and timers with no cleanup, caches with no limit, and lists that only grow.',
        'Watch the low points of the memory graph while you repeat one action. Low points that keep rising mean a leak.',
        'Compare two heap snapshots taken around the repeated action. Follow the retainers of the new objects back to the root that holds them.',
        'Fix the cause: clean up in every effect, limit every cache, and check again that memory stays level.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Removing a listener with a new function, such as removeEventListener("resize", () => redraw()).', why: 'removeEventListener only removes the exact function that was added. A new arrow function is a different object, so nothing is removed.', fix: 'Keep the function in a variable. Pass that same variable to addEventListener and removeEventListener.' },
    { mistake: 'Taking one heap snapshot and staring at the biggest objects.', why: 'Big is not the same as leaking. A large array that the app really needs looks just as big.', fix: 'Take a snapshot, repeat one action several times, take another, and compare. Look for objects whose count grows with the repeats.' },
    { mistake: 'Adding a cache "to make it faster" with no limit.', why: 'Every new key adds an entry, and nothing removes any. It is a list that only grows, with a nicer name.', fix: 'Give every cache a size limit, an expiry time, or both.' },
  ],
  realWorld: [
    'Single-page apps stay open for hours, so a small leak per screen change adds up. Tabs that need a reload every afternoon are a classic sign.',
    'Servers leak too. A server that keeps a cache per user, with no limit, can grow until it runs out of memory and is restarted.',
    'Many teams add an automated check that repeats one action many times and fails if memory keeps climbing.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'let-go',
      title: 'Warm-Up: Letting Go',
      brief: 'Write the three small moves that prevent most leaks: leave a list, hand on the cleanup, and keep a cache small.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `listeners.splice(listeners.indexOf(fn), 1);`.',
        'Job 2: give back what `subscribe` gives you: `return subscribe(draw);`.',
        'Job 3: `if (cache.size > max) cache.delete(cache.keys().next().value);`.',
      ],
      starterCode: `// 1. Take the function fn out of the list listeners.
function leave(listeners, fn) {

}

// 2. subscribe(draw) starts listening. It gives back a function that stops it.
//    Call subscribe(draw), and give that function back.
function startTicker(subscribe, draw) {

}

// 3. cache is a Map. If it holds more than max entries,
//    delete the key that was added first.
function trim(cache, max) {

}

// Try it:
const cache = new Map();
cache.set("a", 1);
cache.set("b", 2);
cache.set("c", 3);
trim(cache, 2);
console.log(cache.size, cache.has("a"));
`,
      tests: [
        beCheck('t1', 'leave takes out the right function, and no other', 'const a = () => 1; const b = () => 2; const c = () => 3; const list = [a, b, c]; leave(list, b); must(list.length === 2, "The list holds " + list.length + " functions. It should hold 2."); must(list[0] === a && list[1] === c, "The wrong function was taken out.");'),
        beCheck('t2', 'startTicker starts listening with draw', 'let got = null; const draw = () => 1; startTicker((fn) => { got = fn; return () => 0; }, draw); must(got !== null, "subscribe was never called."); must(got === draw, "subscribe should get the function draw itself.");'),
        beCheck('t3', 'startTicker gives back the function that stops it', 'const stop = () => 0; const got = startTicker(() => stop, () => 1); must(got !== undefined, "startTicker gave back undefined. Is there a return?"); must(got === stop, "startTicker should give back what subscribe gave it.");'),
        beCheck('t4', 'A cache over its limit loses its oldest entry', 'const m = new Map(); m.set("x", 1); m.set("y", 2); m.set("z", 3); trim(m, 2); same("The size of the cache", m.size, 2); must(!m.has("x"), "The oldest key, x, is still there."); must(m.has("z"), "The newest key, z, was deleted.");'),
        beCheck('t5', 'A cache within its limit keeps everything', 'const m = new Map(); m.set("x", 1); m.set("y", 2); trim(m, 2); same("The size of the cache", m.size, 2);'),
      ],
      solution: `function leave(listeners, fn) {
  listeners.splice(listeners.indexOf(fn), 1);
}

function startTicker(subscribe, draw) {
  return subscribe(draw);
}

function trim(cache, max) {
  if (cache.size > max) cache.delete(cache.keys().next().value);
}

const cache = new Map();
cache.set("a", 1);
cache.set("b", 2);
cache.set("c", 3);
trim(cache, 2);
console.log(cache.size, cache.has("a"));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'debug',
      id: 'leaky-ticker',
      title: 'The Dashboard That Eats Memory',
      brief: 'Read the ticket and the evidence. Find why memory climbs every time the Prices tab is opened, and fix the code so every test passes.',
      difficulty: 4,
      xp: 180,
      hints: [
        'What does `subscribe` give back? What does `tickerEffect` give back to `mount`?',
        'An effect that gives back the unsubscribe function lets `unmount` remove the listener. Try `return subscribe(...)`.',
        'For the cache: after adding a chart, check `charts.size`. If it is over `MAX_CHARTS`, delete the oldest key: `charts.keys().next().value`.',
        'To make a cache hit count as "recently used", delete the key and set it again before you give it back.',
      ],
      ticket: {
        title: 'DASH-311: Prices dashboard slows down over the day',
        reporter: 'Trading desk support',
        severity: 'high',
        body: 'The dashboard starts quickly, but after an hour or two every click is slow. A developer reproduced it: open the Prices tab and close it again 20 times, then open it once more. After that, a single new price is drawn 21 times. Memory also grows with every minute of chart history viewed. The chart cache is meant to keep at most 50 charts.',
      },
      evidence: [
        { label: 'Console output after the reproduction', content: 'listeners: 21\nupdates from one price: 21\ncharts kept: 500' },
        { label: 'Memory graph, low points after each garbage collection', content: '09:00   82 MB\n10:00  240 MB\n11:00  410 MB\n12:00  590 MB' },
        { label: 'Heap snapshot comparison (before and after 20 visits)', content: 'Constructor      # New   # Deleted\n(closure)          20        0\nArray              20        0\n\nRetainers of one new Array:\n  drawn       in a closure made by tickerEffect\n  index 7     in listeners\n  listeners   (global, feed.js)' },
      ],
      buggyCode: `${LEAK_FEED}
// The PriceTicker's effect: draw every new price.
let updates = 0;
function tickerEffect() {
  const drawn = [];                    // every price this ticker has drawn
  subscribe((price) => {
    drawn.push(price);
    updates = updates + 1;
  });
}

// Chart pictures, cached by a key such as "ZETA@605".
const MAX_CHARTS = 50;
const charts = new Map();
function getChart(key) {
  if (charts.has(key)) return charts.get(key);
  const chart = "picture of " + key;   // stands for a big picture
  charts.set(key, chart);
  return chart;
}
${LEAK_RUN}`,
      tests: [
        beCheck('t1', 'After 20 visits and one more open, the feed has exactly 1 listener', 'must(listeners.length === 1, "The feed has " + listeners.length + " listeners. Only one tab is open, so there should be 1.");'),
        beCheck('t2', 'One new price is drawn once, not 21 times', 'must(updates === 1, "One new price was drawn " + updates + " times. It should be drawn once.");'),
        beCheck('t3', 'After 500 different charts, the cache keeps only 50', 'same("The number of charts in the cache", charts.size, MAX_CHARTS);'),
        beCheck('t4', 'The cache removes the oldest charts first', 'must(!charts.has("ZETA@0"), "The oldest chart, ZETA@0, is still in the cache."); must(charts.has("ZETA@499"), "The newest chart, ZETA@499, is not in the cache.");'),
        beCheck('t5', 'A chart that keeps being used is never removed', 'getChart("FAV"); for (let k = 0; k < 120; k++) { getChart("X" + k); getChart("FAV"); } must(charts.has("FAV"), "The chart FAV was used all the time, but it was removed. Move a chart to the newest end when it is used."); same("The number of charts in the cache", charts.size, MAX_CHARTS);'),
        beCheck('t6', 'Closing the tab removes its listener', 'unmount(); must(listeners.length === 0, "The tab is closed, but " + listeners.length + " listeners are still there.");'),
      ],
      rootCause: 'There were two leaks.\n\n**A subscription with no cleanup.** `tickerEffect` subscribed a listener, but threw away the unsubscribe function that `subscribe` gave back. So `unmount` had nothing to call. Each visit left one more listener in the global list, and its closure kept its own `drawn` array alive. The fix gives back the unsubscribe function as the cleanup.\n\n**A cache with no limit.** `getChart` added an entry for every new key and never removed one. The fix keeps at most 50. When the cache is full, it deletes the first key, which is the least recently used, because every hit is moved to the end.',
      solution: `${LEAK_FEED}
// The PriceTicker's effect: draw every new price.
let updates = 0;
function tickerEffect() {
  const drawn = [];                    // every price this ticker has drawn
  return subscribe((price) => {        // the unsubscribe function is the cleanup
    drawn.push(price);
    updates = updates + 1;
  });
}

// Chart pictures, cached by a key such as "ZETA@605".
const MAX_CHARTS = 50;
const charts = new Map();
function getChart(key) {
  if (charts.has(key)) {
    const found = charts.get(key);
    charts.delete(key);                // move it to the newest end
    charts.set(key, found);
    return found;
  }
  const chart = "picture of " + key;   // stands for a big picture
  charts.set(key, chart);
  if (charts.size > MAX_CHARTS) {
    const oldest = charts.keys().next().value;   // the least recently used
    charts.delete(oldest);
  }
  return chart;
}
${LEAK_RUN}`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'leak-check',
      title: 'Hunt the Leak',
      brief: 'Read the evidence, spot the code that leaks, and choose the right fix.',
      difficulty: 3,
      xp: 120,
      passThreshold: 0.8,
      hints: ['Ask what still holds an arrow to the object.', 'A leak grows with every repeat of the same action.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'This component is shown and hidden many times. What is wrong?',
          code: 'function Clock() {\n  useEffect(() => {\n    setInterval(() => tick(), 1000);\n  }, []);\n  return <p>Time</p>;\n}',
          codeLanguage: 'jsx',
          options: [
            { id: 'a', text: 'The timer is never stopped. Each time Clock appears, one more timer runs forever.' },
            { id: 'b', text: 'The empty dependency array makes the effect run after every render.', feedback: 'An empty array means the effect runs once, after the first render. The problem is the missing cleanup.' },
            { id: 'c', text: 'Nothing. The timer stops by itself when Clock is removed.', feedback: 'React cannot know about your timer. Only a cleanup that calls clearInterval stops it.' },
          ],
          correct: ['a'],
          explanation: 'The effect should keep the id and give back `() => clearInterval(id)`. Without that, every timer keeps running, and keeps whatever its function uses reachable.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'The cleanup runs, but the listener is still there afterwards. Why?',
          code: 'useEffect(() => {\n  window.addEventListener("resize", () => redraw());\n  return () => window.removeEventListener("resize", () => redraw());\n}, []);',
          codeLanguage: 'jsx',
          options: [
            { id: 'a', text: 'The cleanup passes a new function, not the one that was added, so nothing is removed.' },
            { id: 'b', text: 'removeEventListener only works on page elements, not on window.', feedback: 'It works on window too. The problem is which function it is given.' },
            { id: 'c', text: 'The cleanup never runs because the array is empty.', feedback: 'With an empty array, the cleanup runs when the component unmounts.' },
          ],
          correct: ['a'],
          explanation: 'Two arrow functions that look the same are two different objects. Keep the function in a variable, such as `const onResize = () => redraw();`, and pass that variable both times.',
        },
        {
          id: 'q3', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'const cache = new Map();\nfunction remember(key) {\n  cache.set(key, key + "!");\n  if (cache.size > 2) cache.delete(cache.keys().next().value);\n}\nremember("a");\nremember("b");\nremember("c");\nconsole.log(cache.has("a"), cache.size);',
          accept: ['false 2'],
          explanation: 'When "c" is added, the cache holds three keys, which is over the limit of 2. The first key, "a", is the oldest, so it is deleted. "b" and "c" are left.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'Memory rises and falls in a sawtooth. Each low point, right after garbage collection, is about 15 MB higher than the one before. What does this tell you?',
          options: [
            { id: 'a', text: 'Something keeps objects reachable that should have been freed: a leak.' },
            { id: 'b', text: 'Nothing is wrong. Memory always rises and falls like that.', feedback: 'The rising and falling is normal. Low points that keep climbing are not.' },
            { id: 'c', text: 'Garbage collection is broken and must be restarted.', feedback: 'Garbage collection frees exactly what is unreachable. The climbing low points come from objects your code still points to.' },
          ],
          correct: ['a'],
          explanation: 'The low points show what survives each collection. If they keep climbing, objects are piling up that are still reachable.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept',
          prompt: 'You compared two heap snapshots and found 20 new arrays you did not expect. How do you find out what keeps them in memory?',
          options: [
            { id: 'a', text: 'Look at their retainers: the chain of arrows back to a root.' },
            { id: 'b', text: 'Sort by size and delete the biggest object.', feedback: 'You cannot delete objects in a snapshot, and size alone does not tell you who holds them.' },
            { id: 'c', text: 'Take a third snapshot without repeating the action.', feedback: 'That shows the same objects again. The retainers show why they are kept.' },
          ],
          correct: ['a'],
          explanation: 'The retainers list leads from the object back to whatever reachable thing points to it, such as a global list of listeners. That is the line of code to fix.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept',
          prompt: 'Select ALL the changes that stop memory from growing without limit.',
          options: [
            { id: 'a', text: 'Giving back an unsubscribe function from every effect that subscribes' },
            { id: 'b', text: 'Giving a cache a size limit that removes the least recently used entry' },
            { id: 'c', text: 'Keeping extra facts about page elements in a WeakMap, keyed by the element' },
            { id: 'd', text: 'Pushing every log message into a global array, so you can read them later', feedback: 'That is a list that only grows. Keep only the newest few hundred, or send them somewhere else.' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: 'Cleanups remove listeners. A size limit stops a cache growing. A WeakMap entry does not keep its key alive, so it can be freed with the element.',
        },
      ],
    },
  ],
  masteryRequires: ['leaky-ticker', 'leak-check'],
};

/* ================================================================== */
/* real.bottlenecks                                                     */
/* ================================================================== */

const SPANS_DATA = `// One trace of a slow checkout. Each span is one timed step.
// parent: the id of the span it sits inside (null for the whole request).
// Child spans of one parent ran one after another, never at the same time.
const spans = [
  { id: 1, name: "checkout", parent: null, ms: 4100 },
  { id: 2, name: "load basket", parent: 1, ms: 60 },
  { id: 3, name: "price items", parent: 1, ms: 3900 },
  { id: 4, name: "120 price queries", parent: 3, ms: 3600 },
  { id: 5, name: "save order", parent: 1, ms: 120 },
  { id: 6, name: "INSERT order", parent: 5, ms: 90 },
];
`;

const SPANS_RUN = `
console.log("self time of price items:", selfTime(spans, 3));
console.log("biggest step:", biggestStep(spans));
console.log("best case without the price queries:", bestCase(spans, "120 price queries"));
`;

const SLOW_PLAN = 'Seq Scan on prices  (cost=0.00..9459.00 rows=1 width=8) (actual time=0.031..29.874 rows=1 loops=1)\n  Filter: (product_id = 4417)\n  Rows Removed by Filter: 499999\nPlanning Time: 0.080 ms\nExecution Time: 29.902 ms';

const bottlenecks: Lesson = {
  estimatedMinutes: 55,
  objectives: [
    { id: 'o1', text: 'Follow the evidence from a metric to a trace, a span and a query, instead of guessing.' },
    { id: 'o2', text: 'Work out the self time of a step from span timings, and find the biggest contributor.' },
    { id: 'o3', text: 'Use Amdahl\'s law to predict how much a speed-up can save, before you build it.' },
    { id: 'o4', text: 'Read a flame graph and an EXPLAIN ANALYZE plan to name the cause of a slowdown.' },
  ],
  newTerms: [
    { term: 'server', plain: 'A computer program that waits for messages from other programs, such as browsers, and answers them.', concept: 'client-server' },
    { term: 'request', plain: 'One message asking a server to do something, such as "place this order". The server sends back an answer.', concept: 'request-response' },
    { term: 'bottleneck', plain: 'The one slowest part that holds everything else up, like the narrow neck of a bottle that limits how fast it pours.' },
    { term: 'trace', plain: 'The record of one request\'s journey through the system, showing every step it took and how long each step lasted.' },
    { term: 'span', plain: 'One timed step inside a trace, such as "price items: 3,900 ms". Spans can sit inside other spans.' },
    { term: 'self time', plain: 'The time a step spent on its own work: its whole time, minus the time of the steps inside it.', concept: 'self-time' },
    { term: 'profiler', plain: 'A tool that notes which function is running, many times a second, while a program works. Functions that show up often are the ones using the time.' },
    { term: 'flame graph', plain: 'A picture of a profiler\'s results. Each box is a function, sitting on top of the function that called it. The wider the box, the more time.', concept: 'flame-graph' },
    { term: 'Amdahl\'s law', plain: 'Speeding up one part can only save the time that part takes. A step that takes 5% of the total can save at most 5%, however fast you make it.' },
    { term: 'cache', plain: 'A store of answers you already worked out, kept so the next request for the same thing is fast.', concept: 'caching' },
    { term: 'lock', plain: 'A claim on a row or a table while a change is made. Other changes that need it wait in line until the lock is let go.', concept: 'locks' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Finding a bottleneck is like finding the slow till',
      intro: 'A supermarket gets complaints that the checkout takes ages. The manager does not hire more staff at random. She stands at the end of the line with a stopwatch.',
      pairs: [
        { icon: '⏱️', everyday: 'Timing how long customers take to get through', idea: 'A metric, such as p95 time for checkout' },
        { icon: '🛒', everyday: 'Following one customer from the line to the door', idea: 'A [[trace]] of one slow [[request]]' },
        { icon: '🧾', everyday: 'Noting each stage: wait, scan, pay, bag', idea: 'The [[span|spans]] inside the trace, each with its time' },
        { icon: '🐢', everyday: 'The card reader that takes 40 seconds per payment', idea: 'The [[bottleneck]]: the one step that holds everything up' },
        { icon: '📏', everyday: 'Faster bagging cannot help if bagging takes 5 seconds', idea: '[[Amdahl\'s law]]: you can only save the time a step takes' },
      ],
      limits: 'A manager can watch the whole shop at once. In software, the slow step is invisible until you measure it. And a computer may work on many requests at the same time, which makes the picture harder to read.',
    },
    {
      kind: 'text',
      heading: 'The incident',
      body: 'Release 5.12 of an online shop went out on Monday morning. By lunchtime, the checkout dashboard looked bad. **p95 time for checkout jumped from 300 ms to 4.1 s.** The p50 barely moved, at 180 ms.\n\nThe team\'s first ideas were all guesses. "The [[server|servers]] are too small." "The database needs more memory." Buying bigger machines might even have helped a little. But it would have cost money every month, and left the real cause in place.\n\nSo instead, they measured.',
    },
    {
      kind: 'pipeline',
      heading: 'Measure, narrow down, then change one thing',
      intro: 'Each tool answers a narrower question than the one before. Follow the checkout incident from the first graph to the fix.',
      stages: [
        { name: 'Metrics: which request?', detail: 'The dashboard splits p95 time by request. Only checkout got slower. Search and product pages are as fast as last week.', view: 'p95 by request (ms)\nsearch      120 → 125\nproduct      90 →  92\ncheckout    300 → 4100  ✗' },
        { name: 'Trace: which step?', detail: 'Open the trace of one slow checkout. One span takes almost all of the 4.1 seconds.', view: 'checkout            4100 ms\n├ load basket         60\n├ price items       3900  ✗\n│ └ 120 price queries  3600\n└ save order         120' },
        { name: 'Look inside the step', detail: 'The price step now runs one query per basket item. A big trade order has 120 items, so 120 queries run one after another. That is the N+1 problem.', view: 'for each of 120 items:\n  SELECT price FROM prices\n  WHERE product_id = ...;\n≈ 30 ms each' },
        { name: 'EXPLAIN: why is one query slow?', detail: 'EXPLAIN ANALYZE on one of them shows a Seq Scan. To find one price, the database reads all 500,000 rows.', view: 'Seq Scan on prices\nRows Removed by Filter: 499999\nExecution Time: 29.902 ms' },
        { name: 'Change one thing, measure again', detail: 'Add an index on product_id, and measure. Then fetch all prices in one query, and measure again. p95 falls to 310 ms.', view: 'p95 checkout (ms)\nbefore        4100\n+ index        420\n+ one query    310  ✓' },
      ],
    },
    {
      kind: 'text',
      heading: 'Self time: whose time is it?',
      body: 'A span\'s time includes every span inside it. "price items" took 3,900 ms, but 3,600 ms of that was its 120 queries.\n\nSo look at **[[self time]]**: a span\'s time minus the time of the spans directly inside it. "price items" has a self time of only 300 ms. The queries are where the time really goes.\n\nThis simple subtraction works when the inner steps run one after another. When they run at the same time, the slowest one decides how long the parent waits.',
    },
    {
      kind: 'trace',
      heading: 'Work out a self time',
      intro: 'A trace can be written as a list of spans. `parent` is the id of the span around this one. The whole request has no span around it, so its parent is `null`. We want the self time of span 3.',
      code: `const spans = [
  { id: 1, name: "checkout", parent: null, ms: 4100 },
  { id: 3, name: "price items", parent: 1, ms: 3900 },
  { id: 4, name: "120 price queries", parent: 3, ms: 3600 },
];
let own = 0;
let inner = 0;
for (const span of spans) {
  if (span.id === 3) own = span.ms;
  if (span.parent === 3) inner = inner + span.ms;
}
console.log(own - inner);`,
      steps: [
        { line: 1, say: 'Three spans. Span 4 sits inside span 3, and span 3 sits inside span 1.', vars: { spans: '3 spans' } },
        { line: 6, say: '`own` will hold the whole time of span 3.', vars: { spans: '3 spans', own: '0' } },
        { line: 7, say: '`inner` will add up the time of everything directly inside it.', vars: { spans: '3 spans', own: '0', inner: '0' } },
        { line: 8, say: 'Span 1 is not span 3, and it does not sit inside span 3. Nothing changes.', vars: { spans: '3 spans', own: '0', inner: '0', span: 'span 1' } },
        { line: 9, say: 'This is span 3 itself. Keep its time.', vars: { spans: '3 spans', own: '3900', inner: '0', span: 'span 3' } },
        { line: 10, say: 'The parent of span 4 is 3. So its time belongs to the inner steps.', vars: { spans: '3 spans', own: '3900', inner: '3600', span: 'span 4' } },
        { line: 12, say: 'What is left is the self time: 300 ms. "price items" itself is not the slow part.', vars: { spans: '3 spans', own: '3900', inner: '3600' }, out: '300' },
      ],
    },
    {
      kind: 'code',
      heading: 'Keep the biggest one so far',
      language: 'js',
      code: `const steps = [
  { name: "load basket", self: 60 },
  { name: "price queries", self: 3600 },
  { name: "save order", self: 30 },
];

let biggest = steps[0];                 // start with the first one
for (const step of steps) {
  if (step.self > biggest.self) {
    biggest = step;                     // a bigger one: keep this instead
  }
}
console.log(biggest.name);              // price queries`,
      caption: 'The variable holds a whole object, not just a number. So at the end you still know its name.',
    },
    {
      kind: 'text',
      heading: 'Amdahl\'s law: what can a speed-up save?',
      body: 'Before you speed anything up, ask how much time that part takes. [[Amdahl\'s law]] says you can only save that much.\n\n"save order" takes 120 ms of 4,100 ms. Make it ten times faster, and checkout still takes about 4 seconds. "price items" takes 3,900 ms. Make that ten times faster, and checkout drops below 600 ms.\n\nSo find the biggest step first. Work on anything else, and the users will not feel it.',
    },
    {
      kind: 'trace',
      heading: 'Two speed-ups, very different results',
      intro: 'Watch what making each step ten times faster does to the whole checkout.',
      code: `const total = 4100;                          // ms for the whole checkout
const save = 120;                            // ms for "save order"
const prices = 3900;                         // ms for "price items"
const fasterSave = total - save + save / 10;
console.log(fasterSave);
const fasterPrices = total - prices + prices / 10;
console.log(fasterPrices);`,
      steps: [
        { line: 1, say: 'The whole checkout takes 4,100 ms.', vars: { total: '4100' } },
        { line: 2, say: '"save order" is a small part of it.', vars: { total: '4100', save: '120' } },
        { line: 3, say: '"price items" is most of it.', vars: { total: '4100', save: '120', prices: '3900' } },
        { line: 4, say: 'Make "save order" ten times faster. Take out its 120 ms, put back 12 ms.', vars: { total: '4100', save: '120', prices: '3900', fasterSave: '3992' } },
        { line: 5, say: 'Still almost 4 seconds. A big effort, and no user would notice.', vars: { total: '4100', save: '120', prices: '3900', fasterSave: '3992' }, out: '3992' },
        { line: 6, say: 'Now make "price items" ten times faster instead. Take out 3,900 ms, put back 390 ms.', vars: { total: '4100', save: '120', prices: '3900', fasterSave: '3992', fasterPrices: '590' } },
        { line: 7, say: 'Under 600 ms. The same effort, spent on the bottleneck, makes checkout seven times faster.', vars: { total: '4100', save: '120', prices: '3900', fasterSave: '3992', fasterPrices: '590' }, out: '590' },
      ],
    },
    {
      kind: 'text',
      heading: 'When the time is spent in your own code: flame graphs',
      body: 'Sometimes a span is slow, but it makes no queries at all. The time is spent inside your own functions. A [[profiler]] tells you which ones. It notes which function is running, many times a second.\n\nThe results are often drawn as a **[[flame graph]]**:\n\n- Each box is a function. It sits on top of the function that called it.\n- **Width is time.** A box that is half as wide as the whole graph was on the stack in half of the samples.\n- Left to right is **not** time order. Boxes are usually sorted by name, so only the width matters.\n- Look for **wide boxes along the top edge**. Nothing sits on top of them, so they spend that time on their own work.\n\nBrowser developer tools also draw a flame chart, where left to right **is** time. Check which kind you are reading.',
    },
    {
      kind: 'code',
      heading: 'A flame graph, drawn in text',
      language: 'text',
      code: '[      sortByDiscount       ]  [ formatPrice ]       top edge\n[    applyDiscounts           ][    renderList     ]\n[                handleCheckout                    ]   bottom: the caller\n|<-------------- 100% of the samples ------------->|',
      caption: 'handleCheckout is wide only because of what it calls. sortByDiscount is wide along the top edge: it is busy on its own work. That is the function to look at first.',
    },
    {
      kind: 'steps',
      heading: 'The usual culprits',
      steps: [
        { title: 'N+1 queries', detail: 'One query per item instead of one for the whole list. Each extra round trip adds its full time.' },
        { title: 'A missing index', detail: 'A Seq Scan that reads every row to keep a few. EXPLAIN ANALYZE shows a big "Rows Removed by Filter".' },
        { title: 'Waiting for locks', detail: 'Requests wait in line behind one long change that holds a [[lock]] on a busy row or table. The time is spent waiting, not working.' },
        { title: 'Long calculations', detail: 'JavaScript runs one piece of code at a time. A long loop on the server makes every other request wait until it finishes.' },
        { title: 'Chatty calls to other services', detail: 'Many small calls over the network, one after another, where one bigger call would do.' },
        { title: 'Doing the same work again and again', detail: 'Working out the same answer for every request, where a [[cache]] could keep it.' },
        { title: 'Huge answers', detail: 'Sending 5 MB of data when the page shows 20 rows. The time goes into sending and reading it.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Measure before you change anything',
      body: 'The most common mistake is fixing what you guess is slow. Guesses are often wrong, and a "fix" in the wrong place costs effort and adds risk. Measure, find the biggest step, change one thing, and measure again.',
    },
    {
      kind: 'summary',
      points: [
        'Narrow it down with evidence: metrics show which request, a trace shows which step, a profiler or EXPLAIN ANALYZE shows why.',
        'Self time is a span\'s time minus the spans inside it. It shows where the time really goes.',
        'Amdahl\'s law: a speed-up can only save the time that part takes. Work on the biggest step first.',
        'In a flame graph, width is time. Wide boxes along the top edge are busy on their own work.',
        'Change one thing at a time, and measure again after each change.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Buying bigger machines before measuring.', why: 'It costs money every month, and often barely helps. An N+1 problem or a missing index stays just as slow.', fix: 'Find the bottleneck first. Bigger machines are for when the work itself is truly needed.' },
    { mistake: 'Speeding up the step that is easiest to change.', why: 'If it takes 3% of the time, the users will save at most 3%.', fix: 'Use self times to find the biggest step, and start there.' },
    { mistake: 'Reading the left-to-right order of a flame graph as time.', why: 'In a flame graph, boxes are usually sorted by name. Only width means time.', fix: 'Compare widths. Look for wide boxes along the top edge.' },
  ],
  realWorld: [
    'Many teams record a trace for a share of all requests. When a metric jumps, they open a slow trace from that moment.',
    'Release notes plus a graph of p95 time often point straight at the change that caused a slowdown.',
    'Profilers are built into browsers and into the tools of most languages. Most of them can draw a flame graph.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'stopwatch-sums',
      title: 'Warm-Up: Stopwatch Sums',
      brief: 'Four small sums with milliseconds. They are all you need to find a bottleneck.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `return whole - inner;`.',
        'Job 2: divide the part by the total, then make it a percentage: `return part / total * 100;`.',
        'Job 3: take the old part out and put the faster part in: `return total - part + part / times;`.',
        'Job 4: `if (b.ms > a.ms) return b;`, and below it `return a;`.',
      ],
      starterCode: `// 1. Self time: the whole time of a step, minus the time of the steps inside it.
function selfTimeOf(whole, inner) {

}

// 2. How many percent of the total does this part take?
//    200 of 1000 is 20.
function percentOf(part, total) {

}

// 3. Amdahl: one part gets faster (times = 10 means ten times faster).
//    How long does the whole thing take then?
//    Take out the old part, and put in part / times.
function afterSpeedUp(total, part, times) {

}

// 4. Two steps, such as { name: "save", ms: 120 }.
//    Give back the one with the larger ms.
function slower(a, b) {

}

// Try it:
console.log(selfTimeOf(3900, 3600));
console.log(percentOf(200, 1000));
console.log(afterSpeedUp(4100, 3900, 10));
console.log(slower({ name: "save", ms: 120 }, { name: "price", ms: 3900 }));
`,
      tests: [
        beCheck('t1', '3900 ms with 3600 ms inside leaves 300', 'gave("selfTimeOf(3900, 3600)", selfTimeOf(3900, 3600), 300);'),
        beCheck('t2', '200 of 1000 is 20 percent', 'gave("percentOf(200, 1000)", percentOf(200, 1000), 20); gave("percentOf(500, 1000)", percentOf(500, 1000), 50);'),
        beCheck('t3', 'A big part, ten times faster: 4100 becomes 590', 'gave("afterSpeedUp(4100, 3900, 10)", afterSpeedUp(4100, 3900, 10), 590);'),
        beCheck('t4', 'A small part, ten times faster: 4100 becomes 3992', 'gave("afterSpeedUp(4100, 120, 10)", afterSpeedUp(4100, 120, 10), 3992);'),
        beCheck('t5', 'slower finds the larger one, wherever it stands', 'const small = { name: "save", ms: 120 }; const big = { name: "price", ms: 3900 }; gave("slower, with the big one second,", slower(small, big), big); gave("slower, with the big one first,", slower(big, small), big);'),
      ],
      solution: `function selfTimeOf(whole, inner) {
  return whole - inner;
}

function percentOf(part, total) {
  return part / total * 100;
}

function afterSpeedUp(total, part, times) {
  return total - part + part / times;
}

function slower(a, b) {
  if (b.ms > a.ms) return b;
  return a;
}

console.log(selfTimeOf(3900, 3600));
console.log(percentOf(200, 1000));
console.log(afterSpeedUp(4100, 3900, 10));
console.log(slower({ name: "save", ms: 120 }, { name: "price", ms: 3900 }));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'span-detective',
      title: 'Find the Slow Step',
      brief: 'Write three functions that read a trace\'s spans: the self time of a step, the step with the biggest self time, and the best possible total if one step took no time at all.',
      difficulty: 3,
      xp: 160,
      hints: [
        'In selfTime, loop over every span. If its id matches, keep its ms. If its parent matches, add its ms to a children total.',
        'In biggestStep, start with the first span, and keep whichever span has the larger selfTime.',
        'In bestCase, the whole request is the span whose parent is null: `if (span.parent === null) total = span.ms;`. Find the named step in the same loop.',
        'Then give back `total - step`. The time of the inner spans is already part of the step, so do not take it away twice.',
      ],
      starterCode: `${SPANS_DATA}
// 1. selfTime(spans, id): the span's ms, minus the ms of every span whose
//    parent is that id. For "price items" (id 3) that is 3900 - 3600 = 300.
function selfTime(spans, id) {
  return 0;
}

// 2. biggestStep(spans): the name of the span with the largest self time.
function biggestStep(spans) {
  return spans[0].name;
}

// 3. bestCase(spans, name): the total time of the whole request (the span
//    whose parent is null) if the named step, and everything inside it,
//    took no time at all.
function bestCase(spans, name) {
  return 0;
}
${SPANS_RUN}`,
      tests: [
        beCheck('t1', 'The self time of "price items" is 3900 - 3600 = 300', 'gave("selfTime(spans, 3)", selfTime(spans, 3), 300);'),
        beCheck('t2', 'A step with nothing inside it keeps all its time', 'gave("selfTime(spans, 4)", selfTime(spans, 4), 3600); gave("selfTime(spans, 2)", selfTime(spans, 2), 60);'),
        beCheck('t3', 'The whole checkout has a self time of 20 ms', 'gave("selfTime(spans, 1)", selfTime(spans, 1), 20);'),
        beCheck('t4', 'The biggest step is the 120 price queries', 'gave("biggestStep(spans)", biggestStep(spans), "120 price queries");'),
        beCheck('t5', 'Without the price queries, checkout could be no faster than 500 ms', 'gave("bestCase without the price queries", bestCase(spans, "120 price queries"), 500);'),
        beCheck('t6', 'Removing "save order" also removes the INSERT inside it', 'gave(\'bestCase without "save order"\', bestCase(spans, "save order"), 3980);'),
        beCheck('t7', 'It works for a different trace too', 'const t = [{ id: 1, name: "search", parent: null, ms: 900 }, { id: 2, name: "query", parent: 1, ms: 200 }, { id: 3, name: "rank results", parent: 1, ms: 650 }, { id: 4, name: "sort", parent: 3, ms: 50 }]; gave("For another trace, selfTime of step 3", selfTime(t, 3), 600); gave("For another trace, biggestStep", biggestStep(t), "rank results"); gave(\'For another trace, bestCase without "query"\', bestCase(t, "query"), 700);'),
      ],
      solution: `${SPANS_DATA}
function selfTime(spans, id) {
  let own = 0;
  let children = 0;
  for (const s of spans) {
    if (s.id === id) own = s.ms;
    if (s.parent === id) children = children + s.ms;
  }
  return own - children;
}

function biggestStep(spans) {
  let best = spans[0];
  for (const s of spans) {
    if (selfTime(spans, s.id) > selfTime(spans, best.id)) best = s;
  }
  return best.name;
}

function bestCase(spans, name) {
  let total = 0;
  let step = 0;
  for (const s of spans) {
    if (s.parent === null) total = s.ms;
    if (s.name === name) step = s.ms;
  }
  return total - step;
}
${SPANS_RUN}`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'bottleneck-check',
      title: 'Where Did the Time Go?',
      brief: 'Read metrics, spans, a flame graph and a query plan, and decide what to fix first.',
      difficulty: 3,
      xp: 130,
      passThreshold: 0.8,
      hints: ['Narrow down from the request, to the step, to the cause.', 'You can only save the time a step takes.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'EXPLAIN ANALYZE for one of the 120 price queries gives this plan. What is the best first fix?',
          code: `EXPLAIN ANALYZE SELECT price FROM prices WHERE product_id = 4417;\n\n${SLOW_PLAN}`,
          codeLanguage: 'text',
          options: [
            { id: 'a', text: 'Add an index on prices (product_id), then measure again.' },
            { id: 'b', text: 'Give the database machine more memory.', feedback: 'The plan shows the real problem: it reads 500,000 rows to find 1. More memory does not change that.' },
            { id: 'c', text: 'Nothing. 30 ms is fast for one query.', feedback: '30 ms, 120 times in a row, is 3.6 seconds for one checkout.' },
          ],
          correct: ['a'],
          explanation: 'A Seq Scan that removes 499,999 rows to keep 1 needs an index on the column in the WHERE. Fetching all 120 prices in one query would help too.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'A trace shows: page 2,000 ms in total. Inside it, one after another: "load user" 50 ms, "build report" 1,800 ms, "send email" 150 ms. Which change can save the most time?',
          options: [
            { id: 'a', text: 'Speeding up "build report"' },
            { id: 'b', text: 'Speeding up "send email"', feedback: 'It takes 150 ms. Even at zero, the page still takes 1,850 ms.' },
            { id: 'c', text: 'Speeding up "load user"', feedback: 'It takes 50 ms, so it can save at most 50 ms.' },
          ],
          correct: ['a'],
          explanation: 'Amdahl\'s law: a step can only save the time it takes. "build report" is 90% of the total, so it is the place to start.',
        },
        {
          id: 'q3', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'const spans = [\n  { id: 1, parent: null, ms: 1000 },\n  { id: 2, parent: 1, ms: 300 },\n  { id: 3, parent: 1, ms: 500 },\n];\nlet children = 0;\nfor (const s of spans) {\n  if (s.parent === 1) children = children + s.ms;\n}\nconsole.log(spans[0].ms - children);',
          accept: ['200'],
          explanation: 'The two inner spans take 300 + 500 = 800 ms. The outer span\'s self time is 1000 - 800 = 200 ms.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept',
          prompt: 'In a flame graph, one box along the top edge covers 40% of the width. What does that tell you?',
          options: [
            { id: 'a', text: 'That function was busy with its own work in about 40% of the samples.' },
            { id: 'b', text: 'That function ran first, because it is on the left.', feedback: 'In a flame graph, left to right is not time order. Only width matters.' },
            { id: 'c', text: 'That function was called 40 times.', feedback: 'Width shows time spent, not the number of calls. One long call and many short ones can look the same.' },
          ],
          correct: ['a'],
          explanation: 'Width means time. A box with nothing on top of it spends that time on its own work, so it is a good place to look first.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'After release 5.12, p95 time for checkout jumped. Which order of investigation makes sense?',
          options: [
            { id: 'a', text: 'Metrics to see which request is slow, a trace to find the slow step, then EXPLAIN ANALYZE or a profiler on that step.' },
            { id: 'b', text: 'Rewrite the slowest-looking code first, then check the metrics.', feedback: 'That is guessing. You may rewrite code that was never the problem.' },
            { id: 'c', text: 'Make every query in the app faster, one by one.', feedback: 'Most of them are not the bottleneck. Find the one that is.' },
          ],
          correct: ['a'],
          explanation: 'Each tool answers a narrower question. Together they lead you to one cause, which you change and then measure again.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept',
          prompt: 'A teammate suggests adding three new indexes and rewriting the price lookup, all in one release. What is the weakness of this plan?',
          options: [
            { id: 'a', text: 'Nobody can tell which change helped, or whether all of them were needed.' },
            { id: 'b', text: 'Nothing. Fewer releases are always better.', feedback: 'Fewer releases are nice, but afterwards nobody knows which change did the work.' },
            { id: 'c', text: 'An index stops working when the query is rewritten.', feedback: 'An index on product_id helps a rewritten query too. The problem is knowing which change helped.' },
          ],
          correct: ['a'],
          explanation: 'Change one thing, measure, then the next. Then you keep only what helped. An unneeded index still slows down every write.',
        },
      ],
    },
  ],
  masteryRequires: ['span-detective', 'bottleneck-check'],
};

/* ================================================================== */
/* real.deploy-failures                                                 */
/* ================================================================== */

const CONFIG_APP = `
function startApp(env) {
  const config = loadConfig(env);
  // The health check only asks "did the app start?"
  return {
    health: "ok",
    checkout: (orderId) => {
      if (typeof config.paymentUrl !== "string") {
        return "error: cannot reach payment service at " + config.paymentUrl;
      }
      return "charged order " + orderId;
    },
  };
}

// The live machines: PAYMENT_URL was set on the test machines, but never here.
const liveEnv = { SHOP_NAME: "Corner Shop", PAYMENT_TIMEOUT_MS: "3000" };
try {
  const app = startApp(liveEnv);
  console.log("health check:", app.health);
  console.log("checkout:", app.checkout(5512));
} catch (e) {
  console.log("startup failed:", e.message);
}
`;

const GOOD_ENV = '{ SHOP_NAME: "Corner Shop", PAYMENT_URL: "https://pay.example.com", PAYMENT_TIMEOUT_MS: "3000" }';

/** Starts loadConfig with these settings. It must stop with an error that names every one of these words. */
const refuses = (id: string, description: string, words: string[], ...envs: [what: string, env: string][]): CodeTest =>
  beCheck(id, description, envs.map(([what, env]) => `{ let message = null; try { loadConfig(${env}); } catch (e) { message = e.message; } must(message !== null, "With ${what}, loadConfig did not stop with an error."); for (const word of ${JSON.stringify(words)}) must(message.includes(word), "With ${what}, the error message is: " + message + ". It should name " + word + "."); }`).join(' '));

const deployFailures: Lesson = {
  estimatedMinutes: 55,
  objectives: [
    { id: 'o1', text: 'Respond to a bad release in the right order: detect, roll back, tell users, check the recovery, then investigate.' },
    { id: 'o2', text: 'Fix an app so it checks its settings when it starts, and refuses to start if one is missing or wrong.' },
    { id: 'o3', text: 'Explain how a canary release, a smoke test and backward-compatible changes would each have caught or prevented a failure.' },
    { id: 'o4', text: 'Write a blameless postmortem with a timeline, a root cause and action items.' },
  ],
  newTerms: [
    { term: 'production', plain: 'The live copy of the app that real users use, with their real data.', concept: 'production' },
    { term: 'instance', plain: 'One running copy of your app. A busy app often runs several at the same time.' },
    { term: 'request', plain: 'One message from a user\'s browser asking the app for something, such as "pay for this order".', concept: 'request-response' },
    { term: 'environment variable', plain: 'A named setting, such as SHOP_NAME=Corner Shop, that a program reads from the machine it runs on, instead of from its code. Each machine can set its own.', concept: 'env-vars' },
    { term: 'alert', plain: 'An automatic message that calls a person when a number crosses a limit, such as "checkout errors above 2%". It is part of monitoring.', concept: 'logging' },
    { term: 'health check', plain: 'A tiny automatic question to an instance, such as visiting its /health page, to see whether it is ready for traffic.', concept: 'health-checks' },
    { term: 'error rate', plain: 'The share of requests that fail, such as 3 out of every 100: 3%.' },
    { term: 'status page', plain: 'A public web page where a company tells its users what is broken and when it will be fixed.' },
    { term: 'smoke test', plain: 'A short automatic check run right after a deploy, such as signing in and placing a test order, to prove the main paths work.' },
    { term: 'fail fast', plain: 'Stop at once, with a clear error, the moment something is wrong, instead of carrying on and failing later in a confusing place.' },
    { term: 'backward compatible', plain: 'A change is backward compatible when the version that is already running still works with it.' },
    { term: 'postmortem', plain: 'A written review after an incident: what happened, why, and what will change so it does not happen again.', concept: 'postmortem' },
    { term: 'blameless', plain: 'A way of reviewing incidents that asks how the system let a mistake through, not who to blame for it.' },
    { term: 'action item', plain: 'One concrete task that comes out of a postmortem, with an owner and a due date.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A bad release is like a kitchen fire',
      intro: 'A restaurant kitchen has a plan for fires. Nobody holds a meeting about the cause while the pan is burning.',
      pairs: [
        { icon: '🚨', everyday: 'The smoke alarm goes off', idea: 'An [[alert]] fires: the [[error rate]] is over the limit' },
        { icon: '🧯', everyday: 'Put the fire out first', idea: 'Roll back to the last version that worked' },
        { icon: '📢', everyday: 'Tell the diners there will be a short delay', idea: 'Post an update on the [[status page]]' },
        { icon: '👃', everyday: 'Check that the smoke has really cleared', idea: 'Watch the error rate fall back to normal' },
        { icon: '📋', everyday: 'Next morning: why did it start, and what will stop it next time?', idea: 'A [[blameless]] [[postmortem]] with [[action item|action items]]' },
      ],
      limits: 'A kitchen fire is easy to see. A bad release can hurt only some users, or only one page, so you need alerts to notice it at all. And a rollback takes minutes, not a fire extinguisher.',
    },
    {
      kind: 'text',
      heading: 'The incident',
      body: 'Release 3.8 of a shop added a new payment provider. It passed every test in the pipeline. At 14:02 a rolling update put it on all 10 [[instance|instances]]. Each one passed its [[health check]].\n\nAt 14:11 an alert fired. About 30% of all [[request|requests]] were failing. Every one of them was a checkout. Browsing still worked, so the home page looked fine.\n\nThe cause turned out to be one missing setting. Release 3.8 reads the payment address from an [[environment variable]] called PAYMENT_URL. Someone set it on the test machines, but nobody set it in [[production]].',
    },
    {
      kind: 'sequence',
      heading: 'Responding to the incident',
      intro: 'Follow the person on duty from the alert to the all-clear. The order matters more than the speed.',
      lanes: [
        { id: 'alert', label: 'Alerts', icon: '🚨', sub: 'watching the numbers' },
        { id: 'eng', label: 'Engineer', icon: '📟', sub: 'on duty' },
        { id: 'pipe', label: 'Pipeline', icon: '🔧', sub: 'deploys builds' },
        { id: 'status', label: 'Status page', icon: '📢', sub: 'what users read' },
      ],
      steps: [
        { from: 'alert', to: 'eng', label: 'Errors 0.2% → 30%', note: 'The alert fires at 14:11, nine minutes after the deploy began.', tone: 'bad' },
        { from: 'eng', label: 'Acknowledge, check what changed', note: 'The engineer takes charge of the incident. The errors started right after the deploy of 3.8. That is enough to act on.' },
        { from: 'eng', to: 'status', label: '"Checkout is failing"', note: 'A short, honest post: what is broken, and that a fix is under way. Users stop guessing.' },
        { from: 'eng', to: 'pipe', label: 'Roll back to 3.7', note: 'Redeploy the saved build of the last good version. Nobody debugs the cause yet.' },
        { from: 'pipe', to: 'eng', label: 'Errors back to 0.2%', note: 'At 14:19 the error rate is normal again. The engineer keeps watching for a few more minutes.', tone: 'good' },
        { from: 'eng', to: 'status', label: '"Resolved"', note: 'Only after the numbers have recovered does the status page say so.', tone: 'good' },
        { from: 'eng', label: 'Investigate, then postmortem', note: 'Now, calmly, find the root cause and write it up.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Three ways a release goes wrong',
      body: '- **The code is wrong.** A bug the tests did not cover. Rolling back fixes it at once.\n- **The setup is wrong.** The code is fine, but a setting, a password or a file it needs is missing on the live machines. This incident was one of those.\n- **Two versions do not fit together.** The new page asks the back end for a field that the old back end does not send yet. During a rolling update, old and new versions run side by side, so this happens even when each version is fine on its own.\n\nThe response is the same for all three: roll back first, investigate second.',
    },
    {
      kind: 'text',
      heading: 'Why did every health check pass?',
      body: 'The health check asked one question: "did the app start?" It did. The missing setting was only read when someone paid. So the problem stayed hidden until real users reached checkout.\n\nThe fix is to [[fail fast]]. At startup, the app checks every setting it needs. If one is missing or wrong, it refuses to start, with a clear message. Then the very first new instance fails, the rolling update stops, and the old version keeps serving.',
    },
    {
      kind: 'code',
      heading: 'Questions to ask about a setting',
      language: 'js',
      code: `const env = { SHOP_NAME: "Corner Shop", TIMEOUT: "soon", CITY: "" };

// Is it there? A missing value and an empty one both count as "no".
console.log(!env.PAYMENT_URL);    // true: undefined, so it is missing
console.log(!env.CITY);           // true: empty
console.log(!env.SHOP_NAME);      // false: it has a value

// Does it start the right way?
console.log("https://pay.example".startsWith("https://"));   // true

// Is it a number? Settings always arrive as text.
console.log(Number("3000") > 0);  // true
console.log(Number("soon"));      // NaN: "not a number"
console.log(Number("soon") > 0);  // false: no comparison with NaN is true

// Put a list into one readable line.
console.log(["CITY", "PAYMENT_URL"].join(", "));   // CITY, PAYMENT_URL`,
      caption: 'Small questions, asked once at the start. Each one would otherwise be answered later, by an unhappy customer.',
    },
    {
      kind: 'trace',
      heading: 'Checking settings at startup',
      intro: 'Watch the same check run on a machine with every setting, then on one that is missing PAYMENT_URL.',
      code: `const REQUIRED = ["SHOP_NAME", "PAYMENT_URL"];
function checkConfig(env) {
  const missing = REQUIRED.filter((name) => !env[name]);
  if (missing.length > 0) {
    throw new Error("Missing settings: " + missing.join(", "));
  }
  return "settings ok";
}
console.log(checkConfig({ SHOP_NAME: "Corner Shop", PAYMENT_URL: "https://pay.example" }));
console.log(checkConfig({ SHOP_NAME: "Corner Shop" }));`,
      steps: [
        { line: 1, say: 'The list of every setting this version needs.', vars: { REQUIRED: '["SHOP_NAME", "PAYMENT_URL"]' } },
        { line: 9, say: 'First, a machine where both settings exist.', vars: { REQUIRED: '["SHOP_NAME", "PAYMENT_URL"]' } },
        { line: 3, say: 'Keep each name whose value is missing or empty. Both are there, so the list is empty.', vars: { REQUIRED: '["SHOP_NAME", "PAYMENT_URL"]', missing: '[]' } },
        { line: 7, say: 'Nothing is missing, so the app may start.', vars: { REQUIRED: '["SHOP_NAME", "PAYMENT_URL"]', missing: '[]' }, out: 'settings ok' },
        { line: 10, say: 'Now the production machine, where PAYMENT_URL was never set.', vars: { REQUIRED: '["SHOP_NAME", "PAYMENT_URL"]' } },
        { line: 3, say: '`env.PAYMENT_URL` is undefined, so its name is kept.', vars: { REQUIRED: '["SHOP_NAME", "PAYMENT_URL"]', missing: '["PAYMENT_URL"]' } },
        { line: 5, say: 'The app stops before it serves a single user, and the message names exactly what is missing.', vars: { REQUIRED: '["SHOP_NAME", "PAYMENT_URL"]', missing: '["PAYMENT_URL"]' }, out: 'Error: Missing settings: PAYMENT_URL' },
      ],
    },
    {
      kind: 'steps',
      heading: 'Catch it before most users do',
      steps: [
        { title: 'Check settings at startup', detail: 'Fail fast on anything missing or malformed, such as an address that does not start with https://. The rollout stops at the first instance.' },
        { title: 'Release to a canary first', detail: 'Send 5% of traffic to the new version, and compare its error rate with the old one. Here, the canary\'s checkouts would all have failed within minutes, for 5% of users instead of all of them.' },
        { title: 'Run a smoke test after every deploy', detail: 'A [[smoke test]] places a test order on the new version before it gets real traffic. It would have failed at once.' },
        { title: 'Put risky features behind a feature flag', detail: 'Ship the new payment code switched off. Turn it on for a few users, and switch it off in seconds if it fails.' },
        { title: 'Keep versions backward compatible', detail: 'Make every change [[backward compatible]]. Change the back end first so it accepts the old and the new shape. Only then ship the page that uses the new shape.' },
      ],
    },
    {
      kind: 'text',
      heading: 'The postmortem',
      body: 'After the incident, the team writes a **[[blameless]] [[postmortem]]**. It asks "how did our system let this through?", not "who forgot the setting?". Someone always forgets something. The system should catch it.\n\nA good postmortem has:\n\n- **A timeline**, with times: deploy started, alert fired, rollback, recovery.\n- **The impact**: who was hurt, how many, for how long.\n- **The root cause**, and why nothing caught it earlier.\n- **[[action item|Action items]]**, each with an owner and a date, such as "check settings at startup" and "add a smoke test that places an order".',
    },
    {
      kind: 'code',
      heading: 'A short postmortem',
      language: 'text',
      code: 'Checkout failures after release 3.8\n\nImpact: from 14:02 to 14:19, checkouts failed on every\ninstance that ran 3.8. By 14:09 that was all of them.\nBrowsing worked.\n\nTimeline\n  14:02  Rolling update of 3.8 starts\n  14:09  All 10 instances healthy\n  14:11  Alert: errors 0.2% to 30%\n  14:13  Status page updated\n  14:14  Rollback to 3.7 starts\n  14:19  Errors back to normal\n\nRoot cause\n  3.8 needs PAYMENT_URL. It was set on test machines only.\n  The app started without it, and the health check passed.\n\nAction items\n  1. Check every setting at startup (Priya, Friday)\n  2. Smoke test places a test order (Tom, next week)\n  3. Canary step before full rollout (Ana, this month)',
      caption: 'No names in the cause, only in the action items, where they show who owns each fix.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Do not debug while users are failing',
      body: 'The urge is to find the bug first. But every minute of debugging is another minute of failed checkouts. If trouble starts right after a deploy, roll back first. The broken version will still be there to study afterwards.',
    },
    {
      kind: 'summary',
      points: [
        'When a release goes wrong: notice it, roll back, tell users, check the recovery, and only then investigate.',
        'A health check that only asks "did it start?" misses broken settings. Check every setting at startup and fail fast.',
        'Canaries, smoke tests and feature flags catch a bad release while it reaches only a few users.',
        'Keep versions backward compatible, because old and new run side by side during a rollout.',
        'Write a blameless postmortem with a timeline, impact, root cause and owned action items.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Reading settings only at the moment they are used.', why: 'The app starts happily, passes its health check, and fails later in front of users.', fix: 'Read and check every setting at startup. Refuse to start if one is missing or malformed.' },
    { mistake: 'Marking the incident resolved as soon as the rollback finishes.', why: 'The rollback might not have fixed it, or something else may be broken too.', fix: 'Watch the error rate return to normal, and stay normal for a while, before you say it is resolved.' },
    { mistake: 'Writing "Tom forgot to set the variable" as the root cause.', why: 'Blame makes people hide mistakes, and it does not stop the next person forgetting.', fix: 'Ask why the system let it through, and add a check that catches it for everyone.' },
  ],
  realWorld: [
    'Large companies publish postmortems of their outages. Many of them begin with a setting changed in one place and not another.',
    'Some deploy tools stop a rollout by themselves when a canary\'s error rate is worse than the old version\'s.',
    'Libraries exist that check every setting against a list of rules when an app starts.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'ready-to-start',
      title: 'Warm-Up: Ready to Start?',
      brief: 'Write three questions an app asks about its settings, and the one decision a team makes after a deploy.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `return !env[name];`. Both undefined and "" count as "no".',
        'Job 2: `return address.startsWith("https://");`.',
        'Job 3: `return Number(text) > 0;`.',
        'Job 4: `if (errorRate > limit) return "roll back";`, and below it `return "carry on";`.',
      ],
      starterCode: `// env is an object with the settings of one machine.

// 1. Is the setting with this name missing or empty? Give back true or false.
function isMissing(env, name) {

}

// 2. Does the address start with https:// ?
function isSafeAddress(address) {

}

// 3. Settings are text. Does this text stand for a number above 0?
function isPositiveNumber(text) {

}

// 4. Just after a deploy: errorRate and limit are percentages.
//    Give back "roll back" if errorRate is above the limit,
//    and "carry on" if not.
function afterDeploy(errorRate, limit) {

}

// Try it:
const env = { SHOP_NAME: "Corner Shop", CITY: "" };
console.log(isMissing(env, "CITY"));
console.log(isSafeAddress("pay.example.com"));
console.log(isPositiveNumber("soon"));
console.log(afterDeploy(30, 2));
`,
      tests: [
        beCheck('t1', 'A setting that is not there, or empty, is missing', 'gave("isMissing for a setting that is not there", isMissing({ A: "1" }, "B"), true); gave("isMissing for an empty setting", isMissing({ A: "" }, "A"), true);'),
        beCheck('t2', 'A setting with a value is not missing', 'gave("isMissing for a setting with a value", isMissing({ A: "1" }, "A"), false);'),
        beCheck('t3', 'Only an address with https:// at the start is safe', 'gave(\'isSafeAddress("https://pay.example.com")\', isSafeAddress("https://pay.example.com"), true); gave(\'isSafeAddress("pay.example.com")\', isSafeAddress("pay.example.com"), false);'),
        beCheck('t4', '"3000" is a number above 0; "soon" and "0" are not', 'gave(\'isPositiveNumber("3000")\', isPositiveNumber("3000"), true); gave(\'isPositiveNumber("soon")\', isPositiveNumber("soon"), false); gave(\'isPositiveNumber("0")\', isPositiveNumber("0"), false);'),
        beCheck('t5', 'Above the limit we roll back, otherwise we carry on', 'gave("afterDeploy(30, 2)", afterDeploy(30, 2), "roll back"); gave("afterDeploy(0.2, 2)", afterDeploy(0.2, 2), "carry on");'),
      ],
      solution: `function isMissing(env, name) {
  return !env[name];
}

function isSafeAddress(address) {
  return address.startsWith("https://");
}

function isPositiveNumber(text) {
  return Number(text) > 0;
}

function afterDeploy(errorRate, limit) {
  if (errorRate > limit) return "roll back";
  return "carry on";
}

const env = { SHOP_NAME: "Corner Shop", CITY: "" };
console.log(isMissing(env, "CITY"));
console.log(isSafeAddress("pay.example.com"));
console.log(isPositiveNumber("soon"));
console.log(afterDeploy(30, 2));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'debug',
      id: 'missing-setting',
      title: 'The Setting Nobody Set',
      brief: 'Read the ticket and the evidence. Change `loadConfig` so the app checks its settings and refuses to start when one is missing or wrong.',
      difficulty: 3,
      xp: 170,
      hints: [
        'Make a list of the required names. Use filter to keep each name where `!env[name]` is true.',
        'If any are missing, throw an Error whose message lists them, such as "Missing settings: PAYMENT_URL".',
        'Then check the shape: `env.PAYMENT_URL.startsWith("https://")`, and that `Number(env.PAYMENT_TIMEOUT_MS)` is greater than 0.',
      ],
      ticket: {
        title: 'INC-207: Every checkout fails after release 3.8',
        reporter: 'On-duty engineer',
        severity: 'critical',
        body: 'We rolled back to 3.7 and checkout works again. Release 3.8 needs three settings: SHOP_NAME, PAYMENT_URL (must start with https://) and PAYMENT_TIMEOUT_MS (a number above 0). PAYMENT_URL was missing on the live machines, yet the app started and passed every health check. Make the app refuse to start, with a clear message, when any setting is missing or wrong.',
      },
      evidence: [
        { label: 'Timeline', content: '14:02  Rolling update of 3.8 starts on 10 instances\n14:09  All 10 instances pass their health check\n14:11  Alert: error rate 0.2% to 30%, all on checkout\n14:14  Rollback to 3.7 starts\n14:19  Error rate back to 0.2%' },
        { label: 'Output of the reproduction, with the live machines\' settings', content: 'health check: ok\ncheckout: error: cannot reach payment service at undefined' },
        { label: 'Settings on a live machine', content: 'SHOP_NAME=Corner Shop\nPAYMENT_TIMEOUT_MS=3000' },
      ],
      buggyCode: `// A small model of an app starting up with its settings.
// env stands for the environment variables of one machine.

// Release 3.8 added the payment settings.
function loadConfig(env) {
  return {
    shopName: env.SHOP_NAME,
    paymentUrl: env.PAYMENT_URL,
    paymentTimeoutMs: Number(env.PAYMENT_TIMEOUT_MS),
  };
}
${CONFIG_APP}`,
      tests: [
        beCheck('t1', 'With every setting present, loadConfig gives back the settings, with numbers as numbers', `const c = loadConfig(${GOOD_ENV}); must(c !== undefined, "loadConfig gave back undefined. Is there a return?"); same("shopName", c.shopName, "Corner Shop"); same("paymentUrl", c.paymentUrl, "https://pay.example.com"); same("paymentTimeoutMs", c.paymentTimeoutMs, 3000);`),
        refuses('t2', 'A missing PAYMENT_URL stops startup with a message that names it', ['PAYMENT_URL'], ['no PAYMENT_URL', '{ SHOP_NAME: "Corner Shop", PAYMENT_TIMEOUT_MS: "3000" }']),
        refuses('t3', 'Two missing settings are both named in one message', ['SHOP_NAME', 'PAYMENT_TIMEOUT_MS'], ['two settings missing', '{ PAYMENT_URL: "https://pay.example.com" }']),
        refuses('t4', 'An empty value counts as missing', ['PAYMENT_URL'], ['an empty PAYMENT_URL', '{ SHOP_NAME: "Corner Shop", PAYMENT_URL: "", PAYMENT_TIMEOUT_MS: "3000" }']),
        refuses('t5', 'A PAYMENT_URL that does not start with https:// is refused', ['PAYMENT_URL'], ['the PAYMENT_URL pay.example.com', '{ SHOP_NAME: "Corner Shop", PAYMENT_URL: "pay.example.com", PAYMENT_TIMEOUT_MS: "3000" }']),
        refuses('t6', 'A PAYMENT_TIMEOUT_MS that is not a number above 0 is refused', ['PAYMENT_TIMEOUT_MS'], ['the PAYMENT_TIMEOUT_MS soon', '{ SHOP_NAME: "Corner Shop", PAYMENT_URL: "https://pay.example.com", PAYMENT_TIMEOUT_MS: "soon" }'], ['the PAYMENT_TIMEOUT_MS 0', '{ SHOP_NAME: "Corner Shop", PAYMENT_URL: "https://pay.example.com", PAYMENT_TIMEOUT_MS: "0" }']),
        beCheck('t7', 'With the live machines\' settings, the app now fails at startup, not at checkout', 'let started = true; try { startApp(liveEnv); } catch (e) { started = false; } must(!started, "The app started without a PAYMENT_URL. It should stop with an error.");'),
      ],
      rootCause: 'Release 3.8 read PAYMENT_URL only when someone paid. On the live machines it was missing, so `config.paymentUrl` was undefined. The app still started, and the health check only asked whether it had started. So every instance looked healthy, and every checkout failed.\n\nThe fix makes `loadConfig` fail fast. It lists every missing setting in one message, and refuses an address without https:// or a timeout that is not a number above 0. Now the first new instance fails to start, and the rollout stops before any user is affected.',
      solution: `// A small model of an app starting up with its settings.
// env stands for the environment variables of one machine.

const REQUIRED = ["SHOP_NAME", "PAYMENT_URL", "PAYMENT_TIMEOUT_MS"];

function loadConfig(env) {
  // 1. Every required setting must be present and not empty.
  const missing = REQUIRED.filter((name) => !env[name]);
  if (missing.length > 0) {
    throw new Error("Missing settings: " + missing.join(", "));
  }
  // 2. Each setting must have the right shape.
  if (!env.PAYMENT_URL.startsWith("https://")) {
    throw new Error("PAYMENT_URL must start with https://");
  }
  const timeout = Number(env.PAYMENT_TIMEOUT_MS);
  if (!(timeout > 0)) {
    throw new Error("PAYMENT_TIMEOUT_MS must be a number above 0");
  }
  return {
    shopName: env.SHOP_NAME,
    paymentUrl: env.PAYMENT_URL,
    paymentTimeoutMs: timeout,
  };
}
${CONFIG_APP}`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'order',
      id: 'incident-order',
      title: 'Handle the Incident',
      brief: 'Put the steps of handling a bad release in order, from the alert to the last action item.',
      difficulty: 2,
      xp: 100,
      hints: [
        'Stop the harm before you look for the cause.',
        'Only say "resolved" once you have seen the numbers recover.',
        'The postmortem comes after the incident, and the action items come out of it.',
      ],
      items: [
        { id: 'alert', label: 'The alert fires: checkout errors are over the limit' },
        { id: 'ack', label: 'Acknowledge the alert and take charge of the incident' },
        { id: 'changed', label: 'Check what changed: errors began right after the deploy of 3.8' },
        { id: 'rollback', label: 'Roll back to 3.7, the last version that worked' },
        { id: 'verify', label: 'Watch the error rate return to normal and stay there' },
        { id: 'resolved', label: 'Mark the incident resolved on the status page' },
        { id: 'postmortem', label: 'Write a blameless postmortem with a timeline and the root cause' },
        { id: 'actions', label: 'Give each action item an owner and a date, and follow it up' },
      ],
      orderingRules: [
        { before: 'alert', after: 'ack', reason: 'You cannot acknowledge an alert that has not fired yet.' },
        { before: 'ack', after: 'changed', reason: 'First someone takes charge, so two people do not act at once without knowing it.' },
        { before: 'changed', after: 'rollback', reason: 'A quick look at what changed tells you a rollback is the right move.' },
        { before: 'rollback', after: 'verify', reason: 'You can only check the recovery after the rollback.' },
        { before: 'verify', after: 'resolved', reason: 'Say it is resolved only once the numbers prove it.' },
        { before: 'resolved', after: 'postmortem', reason: 'The careful review happens after users are safe again.' },
        { before: 'postmortem', after: 'actions', reason: 'Action items come out of the postmortem.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'deploy-failure-check',
      title: 'Bad Release Drill',
      brief: 'Decide what to do during and after a failed deploy, and what would have caught it.',
      difficulty: 3,
      xp: 130,
      passThreshold: 0.8,
      hints: ['Stop the harm first.', 'Ask what would have caught the problem while it reached only a few users.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'Five minutes after a deploy, the error rate jumps from 0.3% to 12%. A teammate says "give me ten minutes, I think I see the bug". What should happen?',
          options: [
            { id: 'a', text: 'Roll back now. The teammate can study the bug afterwards.' },
            { id: 'b', text: 'Wait ten minutes for the fix.', feedback: 'That is ten more minutes of failures, for a fix nobody has tested yet.' },
            { id: 'c', text: 'Restart every instance and hope it settles.', feedback: 'Restarting runs the same broken version again.' },
          ],
          correct: ['a'],
          explanation: 'If trouble starts right after a deploy, roll back first. The bad version is not going anywhere, so it can be studied calmly.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'An app reads its settings like this. PAYMENT_URL is missing. When does the problem show up?',
          code: 'function startApp(env) {\n  const config = { paymentUrl: env.PAYMENT_URL };\n  return { checkout: () => fetchPayment(config.paymentUrl) };\n}',
          options: [
            { id: 'a', text: 'Only when a user checks out. The app starts and looks healthy.' },
            { id: 'b', text: 'At startup, with an error naming PAYMENT_URL.', feedback: 'Nothing checks the value at startup. It is simply copied, even when it is undefined.' },
            { id: 'c', text: 'Never. JavaScript fills in a default address.', feedback: 'A missing value is undefined. Nothing fills it in.' },
          ],
          correct: ['a'],
          explanation: 'The value is only used at checkout, so that is where it fails, in front of a user. Checking it at startup would stop the rollout instead.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'Which practice would have limited this incident to about 5% of users?',
          options: [
            { id: 'a', text: 'A canary release that compares the new version\'s error rate with the old one' },
            { id: 'b', text: 'A faster rolling update', feedback: 'Faster only means every user reaches the broken version sooner.' },
            { id: 'c', text: 'More unit tests of the payment code', feedback: 'The code was fine. The setting was missing on the live machines, which unit tests never see.' },
          ],
          correct: ['a'],
          explanation: 'A canary sends a small share of traffic to the new version first. Its failing checkouts would have shown up within minutes, before the full rollout.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'A new page asks the back end for a field called discount. The back end that adds it ships in the same release. During the rolling update, some pages break. Why?',
          options: [
            { id: 'a', text: 'Old and new versions run side by side, so new pages sometimes reach an old back end without the field.' },
            { id: 'b', text: 'Rolling updates always break pages.', feedback: 'They do not, as long as each change is backward compatible.' },
            { id: 'c', text: 'The browser kept an old copy of the page.', feedback: 'Possible in other cases, but here the new page is talking to an old back end.' },
          ],
          correct: ['a'],
          explanation: 'Ship the back end first, so it sends the field to everyone. Only then ship the page that needs it. Each step then works with the version before it.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept',
          prompt: 'Which is the best root cause for the postmortem?',
          options: [
            { id: 'a', text: 'The app did not check its settings at startup, so a missing PAYMENT_URL passed every check until checkout.' },
            { id: 'b', text: 'Tom forgot to set PAYMENT_URL.', feedback: 'That blames a person. The next person could forget too. Ask why the system let it through.' },
            { id: 'c', text: 'Bad luck with the deploy.', feedback: 'This tells nobody what to change.' },
          ],
          correct: ['a'],
          explanation: 'A blameless root cause points at the gap in the system. That leads straight to action items that protect everyone.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept',
          prompt: 'Select ALL the good action items for this incident.',
          options: [
            { id: 'a', text: 'Check every required setting at startup, and refuse to start if one is missing (owner: Priya, Friday)' },
            { id: 'b', text: 'Add a smoke test that places a test order after each deploy (owner: Tom, next week)' },
            { id: 'c', text: 'Add a canary step before the full rollout (owner: Ana, this month)' },
            { id: 'd', text: 'Be more careful next time', feedback: 'There is nothing to do, no owner and no date. Nobody can check whether it happened.' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: 'Good action items are concrete changes, each with an owner and a date. "Be more careful" is a wish, not a fix.',
        },
      ],
    },
  ],
  masteryRequires: ['missing-setting', 'incident-order', 'deploy-failure-check'],
};

/* ================================================================== */
/* real.bad-migrations                                                  */
/* ================================================================== */

const PLAN_CHECKER = `
// The checker. During each rollout, the old release and the new one run
// at the same time, against the database after the new release's steps.
function checkPlan(plan) {
  const problems = [];
  const columns = ["name"];      // columns that exist today
  const filled = ["name"];       // columns that hold a value in every row
  for (let i = 1; i < plan.length; i++) {
    const old = plan[i - 1];
    const next = plan[i];
    for (const step of next.before) {
      const action = step.split(" ")[0];
      const column = step.split(" ")[1];
      if (action === "ADD") columns.push(column);
      if (action === "DROP") {
        columns.splice(columns.indexOf(column), 1);
        filled.splice(filled.indexOf(column), 1);
      }
      if (action === "BACKFILL") {
        if (old.writes.includes(column)) filled.push(column);
        else problems.push("Release " + next.release + ": backfilling " + column + " while release " + old.release + " still runs and does not write it");
      }
    }
    for (const version of [old, next]) {
      for (const column of version.reads.concat(version.writes)) {
        if (!columns.includes(column)) {
          problems.push("Release " + next.release + ": release " + version.release + " uses " + column + ", which does not exist");
        }
      }
    }
    for (const column of next.reads) {
      if (!filled.includes(column)) problems.push("Release " + next.release + ": reads " + column + " before every row has a value");
      else if (!old.writes.includes(column)) problems.push("Release " + next.release + ": reads " + column + ", but release " + old.release + " does not write it");
    }
    for (const column of old.reads) {
      if (!next.writes.includes(column)) problems.push("Release " + next.release + ": stops writing " + column + ", but release " + old.release + " still reads it");
    }
  }
  return problems;
}

const problems = checkPlan(plan);
console.log(problems.length === 0 ? "plan is safe" : problems.join("\\n"));
`;

const PLAN_HEAD = `// The plan for renaming users.name to users.full_name.
// Each release lists the migration steps that run BEFORE its rollout,
// and the columns its code reads and writes.
// Release 0 is the version running today. Do not change it.
// You may change, add or move releases 1 and later. Leave checkPlan alone:
// you do not have to understand it, only what it prints.
`;

const BAD_PLAN = '[{ release: 0, before: [], reads: ["name"], writes: ["name"] }, { release: 1, before: ["ADD full_name", "BACKFILL full_name"], reads: ["name"], writes: ["name", "full_name"] }, { release: 2, before: [], reads: ["full_name"], writes: ["name", "full_name"] }, { release: 3, before: ["DROP name"], reads: ["full_name"], writes: ["full_name"] }]';

const badMigrations: Lesson = {
  estimatedMinutes: 55,
  objectives: [
    { id: 'o1', text: 'Explain how one migration can lock a busy table, break the running version, or quietly damage data.' },
    { id: 'o2', text: 'Fix a migration plan so every release works alongside the one before it.' },
    { id: 'o3', text: 'Use lock_timeout, statement_timeout, CREATE INDEX CONCURRENTLY, batches and a rehearsal on a full-size copy to make a migration safe.' },
    { id: 'o4', text: 'Choose a recovery when a migration has already gone wrong: stop it, restore lost data, or roll forward.' },
  ],
  newTerms: [
    { term: 'PostgreSQL', plain: 'A popular free relational database, often called Postgres. The examples in this lesson follow how version 16 behaves.', concept: 'postgres' },
    { term: 'production', plain: 'The live copy of the app that real users use, with their real data.', concept: 'production' },
    { term: 'lock', plain: 'A claim on a table while a command changes it. Other queries that need the table wait in line until the lock is let go.', concept: 'locks' },
    { term: 'transaction', plain: 'A group of database changes that happen all together or not at all. If it is stopped part-way, every change in it is undone.', concept: 'transactions' },
    { term: 'index', plain: 'A sorted lookup list for a column, so the database finds rows without reading the whole table.', concept: 'db-index' },
    { term: 'statement_timeout', plain: 'A PostgreSQL setting: the longest any one command may run. After that it is stopped with an error, and its changes are undone.' },
    { term: 'table rewrite', plain: 'When PostgreSQL has to write a whole new copy of a table, row by row, to make a change. On a big table this takes minutes, and the table stays locked.' },
    { term: 'rehearsal', plain: 'Running a migration first on a copy of the production database, of the same size, to see how long it takes and what it does.' },
    { term: 'roll forward', plain: 'Fixing a bad release by quickly shipping a new version with the fix, instead of going back.', concept: 'roll-forward' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A migration is like roadworks on a busy road',
      intro: 'A council needs to resurface the main road into town. Do it badly, and the whole town is stuck. Do it well, and most drivers never notice.',
      pairs: [
        { icon: '🚧', everyday: 'Closing the whole road for a day', idea: 'A migration that takes a [[lock]] on a busy table for minutes' },
        { icon: '🛣️', everyday: 'Building the new lane first, then moving traffic across', idea: 'Expand–contract: add the new column, move across, and only then remove the old one' },
        { icon: '🪧', everyday: 'Taking down a road sign while drivers still follow it', idea: 'Dropping a column while the running version still uses it' },
        { icon: '⏰', everyday: 'Rule: if work is not done by 6 a.m., stop and reopen the road', idea: 'lock_timeout and [[statement_timeout]]: give up rather than block everyone' },
        { icon: '🗺️', everyday: 'Trying the plan on a test road first', idea: 'A [[rehearsal]] on a full-size copy of the database' },
      ],
      limits: 'Roadworks are visible, and drivers can take another road. A locked table has no other road: every query that needs it simply waits.',
    },
    {
      kind: 'text',
      heading: 'Three incidents, one cause',
      body: 'Here are three real kinds of migration incident. Each looked harmless in review.\n\n- **The table that froze.** A migration changed `orders.total` from integer to numeric. On the developer\'s laptop it took 2 seconds. In [[production]], with 40 million rows, it locked the orders table for 12 minutes. Nobody could check out.\n- **The column that vanished too soon.** A release dropped `users.name` in the same rollout as the code that stopped using it. The old version, still running, failed on every save.\n- **The names that got shorter.** A data migration copied names into a new 20-character column. Long names were silently cut off. Nobody noticed for a week.\n\nThe shared cause: each migration was only tested on a small, quiet database, by itself. Production is big, busy, and runs two versions at once during a deploy.',
    },
    {
      kind: 'text',
      heading: 'Why the table froze',
      body: 'Changing a column from integer to numeric is a **[[table rewrite]]**. [[PostgreSQL]] writes a new copy of every row. While it does, it holds its strongest lock on the table. Nobody else can even read it.\n\nThere is a second trap. Before the ALTER can start, it must wait for queries already using the table. Every new query on the table then waits behind the ALTER. So one slow report can stall your busiest table, even for a change that only takes a moment.',
    },
    {
      kind: 'sequence',
      heading: 'One slow report, one ALTER, and a stuck checkout',
      intro: 'A long report is reading the orders table when the migration starts. Watch who waits for whom.',
      lanes: [
        { id: 'report', label: 'Report', icon: '📊', sub: 'a slow read' },
        { id: 'mig', label: 'Migration', icon: '🔧', sub: 'ALTER TABLE orders' },
        { id: 'db', label: 'Database', icon: '🗄️', sub: 'PostgreSQL' },
        { id: 'shop', label: 'Checkout', icon: '🛒', sub: 'live users' },
      ],
      steps: [
        { from: 'report', to: 'db', label: 'SELECT … FROM orders', note: 'A monthly report starts reading the orders table. It will take 3 minutes.' },
        { from: 'mig', to: 'db', label: 'ALTER TABLE orders …', note: 'The migration asks for the strongest lock. It must wait until the report is finished.' },
        { from: 'shop', to: 'db', label: 'INSERT INTO orders …', note: 'A customer checks out. Their query must wait behind the waiting ALTER.', tone: 'bad' },
        { from: 'db', to: 'shop', label: 'still waiting…', note: 'Every checkout now piles up. The site looks down, although the ALTER has not even started.', tone: 'bad' },
        { from: 'mig', label: 'lock_timeout = 5s: give up', note: 'With lock_timeout set, the migration stops after 5 seconds of waiting, with an error. Nothing has changed.', tone: 'good' },
        { from: 'db', to: 'shop', label: 'INSERT done', note: 'The checkouts go through at once. The team runs the migration again at a quieter moment.', tone: 'good' },
      ],
    },
    {
      kind: 'code',
      heading: 'Guard rails at the top of every migration',
      language: 'sql',
      code: "-- Give up if the lock does not come within 5 seconds.\nSET lock_timeout = '5s';\n-- Stop if any one command runs longer than the rehearsal said it would.\nSET statement_timeout = '30s';\n\n-- Expand, instead of rewriting the table in place:\nALTER TABLE orders ADD COLUMN total_exact numeric(12,2);",
      caption: 'Both settings only last for this connection to the database. When a command is stopped, PostgreSQL undoes its changes, so the table is left exactly as it was.',
    },
    {
      kind: 'steps',
      heading: 'Making the type change safe',
      steps: [
        { title: '1. Add a new column', detail: 'Add total_exact next to total. Adding a column that allows empty values only changes the table\'s description, so it takes a moment.' },
        { title: '2. Write both', detail: 'Release the code that writes every new or changed order to both columns.' },
        { title: '3. Backfill in batches', detail: 'Copy total into total_exact 1,000 rows at a time. Each batch is a short [[transaction]], so other queries slip in between.' },
        { title: '4. Switch, then contract', detail: 'Read total_exact in the next release. Drop total in a later one, once no running version uses it.' },
      ],
    },
    {
      kind: 'trace',
      heading: 'Why an early backfill misses rows',
      intro: 'A small model of renaming name to full_name. The backfill runs at once. But the old version of the app is still running, and it only knows name.',
      code: `const rows = [{ name: "Ada" }];
function saveWithOldVersion(name) {
  rows.push({ name: name });
}
function backfill() {
  for (const row of rows) {
    row.full_name = row.name;
  }
}
backfill();
saveWithOldVersion("Bo");
console.log(rows[0].full_name);
console.log(rows[1].full_name);`,
      steps: [
        { line: 1, say: 'One user is in the table so far.', vars: { rows: '[ { name: "Ada" } ]' } },
        { line: 7, say: 'The backfill copies the name of every row that exists now.', vars: { rows: '[ { name: "Ada", full_name: "Ada" } ]' } },
        { line: 11, say: 'A moment later, Bo signs up through an old instance. That version has never heard of full_name.', vars: { rows: '[ { name: "Ada", full_name: "Ada" }, { name: "Bo" } ]' } },
        { line: 12, say: 'Ada is fine.', vars: { rows: '[ { name: "Ada", full_name: "Ada" }, { name: "Bo" } ]' }, out: 'Ada' },
        { line: 13, say: 'Bo came too late for the backfill, so his full_name is empty. The next release would show him without a name.', vars: { rows: '[ { name: "Ada", full_name: "Ada" }, { name: "Bo" } ]' }, out: 'undefined' },
      ],
    },
    {
      kind: 'pipeline',
      heading: 'Two releases are always running',
      intro: 'While a release rolls out, old and new instances run side by side. Follow the orders table through four releases, and ask each time: what do both of them need?',
      stages: [
        { name: 'Release 1: write both', detail: 'First the migration adds total_exact. Then the code starts to write both columns. Release 0 is still running and knows only total. That is fine, because total is still there.', view: 'running: 0 and 1\n0 writes total\n1 writes total + total_exact' },
        { name: 'Release 2: backfill, read new', detail: 'Now every instance is on release 1 and fills both columns. So a backfill can no longer miss a row. Then release 2 starts to read total_exact.', view: 'running: 1 and 2\n1 writes total + total_exact\n2 writes total + total_exact' },
        { name: 'Release 3: stop writing old', detail: 'Release 3 uses only total_exact. But release 2 is still running, and it still writes total. So the old column has to stay for now.', view: 'running: 2 and 3\n2 writes total + total_exact\n3 writes total_exact' },
        { name: 'Release 4: drop the old one', detail: 'The last instance of release 2 is gone. Releases 3 and 4 do not use total. Now it can go.', view: 'running: 3 and 4\nneither uses total\nDROP COLUMN total  ✓' },
      ],
    },
    {
      kind: 'text',
      heading: 'Why the names got shorter',
      body: 'The data migration said: `UPDATE users SET display_name = full_name::varchar(20);`\n\nThe `::varchar(20)` is an explicit cast. When you cast a longer text to varchar(20) like this, PostgreSQL cuts it to 20 characters **without an error**. Without the cast, storing a 30-character name in that column would have stopped with "value too long".\n\nData migrations need their own checks. Count the rows that will be affected **before** you run it. Compare the data **after**, such as how many display names now differ from the full name.',
    },
    {
      kind: 'code',
      heading: 'Check a data migration before and after',
      language: 'sql',
      code: "-- Before: how many names will not fit in 20 characters?\nSELECT count(*) FROM users WHERE length(full_name) > 20;\n--  count: 1873   <- stop here and decide what to do with them\n\n-- After: did anything change that should not have?\nSELECT count(*) FROM users WHERE display_name <> full_name;",
      caption: 'Two cheap queries. The first one would have stopped this incident before it started.',
    },
    {
      kind: 'steps',
      heading: 'A review checklist for every migration',
      steps: [
        { title: 'Does the running version still work?', detail: 'Old and new code share the database during the rollout. No rename or drop in the same release as the code change.' },
        { title: 'Which lock does it take, and for how long?', detail: 'Watch for type changes, NOT NULL on a big table, and plain CREATE INDEX. Use CREATE INDEX CONCURRENTLY for an [[index]] on a live table.' },
        { title: 'Are lock_timeout and statement_timeout set?', detail: 'So it gives up rather than blocking the app.' },
        { title: 'Is the backfill done in batches?', detail: 'Never one huge UPDATE over millions of rows.' },
        { title: 'Was it rehearsed on a full-size copy?', detail: 'Write down how long it took. A migration that took 2 seconds on 1,000 rows can take 12 minutes on 40 million.' },
        { title: 'Is there a fresh backup, and a way back?', detail: 'Take a backup just before a risky change. Know how you would undo it, or how you would roll forward.' },
      ],
    },
    {
      kind: 'steps',
      heading: 'When it has already gone wrong',
      steps: [
        { title: 'A migration is blocking the app: stop it', detail: 'Cancel it, for example with pg_cancel_backend and the migration\'s process id. PostgreSQL undoes the whole statement. The table is as it was before.' },
        { title: 'The running version breaks: put the column back', detail: 'If a column was dropped too early, add it back at once so the old code works again. Then plan the change properly.' },
        { title: 'Data was lost or damaged: restore it from a backup', detail: 'Restore the latest backup into a separate database. Copy the lost values back, matching rows by id. Never restore over the live database: newer changes would be lost.' },
        { title: 'Going back is impossible: roll forward', detail: '[[roll forward|Roll forward]] with a new release that works with the data as it is now, through the normal pipeline.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Your laptop is not production',
      body: 'A migration that takes 2 seconds on a laptop can lock a table for 12 minutes in production. Production has millions more rows, steady traffic, and two versions running during a deploy. Rehearse every risky migration on a full-size copy, and time it.',
    },
    {
      kind: 'summary',
      points: [
        'Type changes and some other ALTERs rewrite the whole table under a strong lock. On a big table, that stops everyone for minutes.',
        'An ALTER waiting for its lock makes every later query wait too. Set lock_timeout and statement_timeout, so it gives up instead.',
        'Every release must work alongside the one before it. Add first, backfill after the writing release is out, and drop last.',
        'Data migrations can fail silently, such as a cast that cuts text short. Count before, compare after.',
        'If it goes wrong: cancel, put back what the old code needs, restore lost data into a separate database, or roll forward.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Testing a migration on a small development database only.', why: 'Small tables hide slow rewrites and long locks. 2 seconds there can mean 12 minutes in production.', fix: 'Rehearse on a full-size copy, write down the time, and set statement_timeout to match.' },
    { mistake: 'Dropping a column in the same release as the code that stops using it.', why: 'The old version still runs during the rollout and still uses the column. It fails at once, and a rollback cannot bring the data back.', fix: 'Drop it in a later release, once no running version uses it.' },
    { mistake: 'Backfilling a new column straight after adding it, while the old version still runs.', why: 'The old version keeps saving rows without the new column. Those rows end up empty or out of date.', fix: 'Release the code that writes both columns first. Backfill once every instance runs it.' },
  ],
  realWorld: [
    'Several well-known outages began with an ALTER waiting behind a long query, while every other query on the table waited behind it.',
    'Many teams add a check to their pipeline that rejects a migration without lock_timeout, or with a plain CREATE INDEX.',
    'Some teams keep a copy of production with real-sized data, only for rehearsing migrations.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'who-still-uses-it',
      title: 'Warm-Up: Who Still Uses It?',
      brief: 'Write the small questions of a migration review. A release is a plain object here, with a list of the columns its code writes.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `return release.writes.includes(column);`.',
        'Job 2: use job 1 twice: `return !writesColumn(oldRelease, column) && !writesColumn(newRelease, column);`.',
        'Job 3: `return name.length <= max;`.',
      ],
      starterCode: `// A release looks like { release: 2, writes: ["name", "full_name"] }.

// 1. Does this release write the column? Give back true or false.
function writesColumn(release, column) {

}

// 2. During a rollout, two releases run. May the column be dropped?
//    Only if neither of them writes it. (A real review looks at reads too.)
function canDrop(oldRelease, newRelease, column) {

}

// 3. A data migration: does this name fit into max characters?
function fits(name, max) {

}

// Try it:
const two = { release: 2, writes: ["name", "full_name"] };
const three = { release: 3, writes: ["full_name"] };
console.log(writesColumn(three, "name"));
console.log(canDrop(two, three, "name"));
console.log(fits("Ada", 20));
`,
      tests: [
        beCheck('t1', 'writesColumn looks in the list of the release', 'const r = { release: 5, writes: ["city", "street"] }; gave("writesColumn for a column in the list", writesColumn(r, "street"), true); gave("writesColumn for another column", writesColumn(r, "phone"), false);'),
        beCheck('t2', 'A column the old release still writes must stay', 'gave("canDrop, while the old release writes the column,", canDrop({ writes: ["a", "b"] }, { writes: ["b"] }, "a"), false);'),
        beCheck('t3', 'A column the new release writes must stay too', 'gave("canDrop, while the new release writes the column,", canDrop({ writes: ["b"] }, { writes: ["a", "b"] }, "a"), false);'),
        beCheck('t4', 'A column that neither of them writes can go', 'gave("canDrop, when neither release writes the column,", canDrop({ writes: ["b"] }, { writes: ["b"] }, "a"), true);'),
        beCheck('t5', 'A name fits up to the limit, and not beyond', 'gave(\'fits("Ada", 3)\', fits("Ada", 3), true); gave(\'fits("Grace", 3)\', fits("Grace", 3), false);'),
      ],
      solution: `function writesColumn(release, column) {
  return release.writes.includes(column);
}

function canDrop(oldRelease, newRelease, column) {
  return !writesColumn(oldRelease, column) && !writesColumn(newRelease, column);
}

function fits(name, max) {
  return name.length <= max;
}

const two = { release: 2, writes: ["name", "full_name"] };
const three = { release: 3, writes: ["full_name"] };
console.log(writesColumn(three, "name"));
console.log(canDrop(two, three, "name"));
console.log(fits("Ada", 20));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'debug',
      id: 'fix-the-plan',
      title: 'The Rename That Broke Saving',
      brief: 'The migration plan below caused two incidents. Read the evidence, then fix the plan itself (not the checker) so every release works alongside the one before it.',
      difficulty: 4,
      xp: 180,
      hints: [
        'Backfill only copies rows that exist at that moment. Which release must already be fully rolled out, so that every new row gets full_name too?',
        'Move "BACKFILL full_name" to the steps before release 2. By then every instance runs release 1, which writes both columns.',
        'Release 2 still writes name, and release 3 stops. While release 2 runs, name must exist. So the drop needs a release of its own.',
        'Give release 3 no steps. Add release 4, with before: ["DROP name"], reading and writing only full_name.',
      ],
      ticket: {
        title: 'DB-88: Saving profiles failed during the deploy, and some names are blank',
        reporter: 'Platform team',
        severity: 'high',
        body: 'Two problems came from the plan to rename users.name to users.full_name. First, some users who signed up or changed their name during the release 1 rollout now see a blank or old name. Second, during the release 3 rollout, every profile save on an old instance failed for four minutes. Fix the plan so the checker reports no problems. The plan must still end with name dropped and only full_name in use.',
      },
      evidence: [
        { label: 'Deploy log, release 3', content: '10:02:11  migrate: ALTER TABLE users DROP COLUMN name  (9 ms)\n10:02:12  rollout of release 3 starts: 0 of 8 instances updated\n10:02:13  release 2 instance: ERROR: column "name" of relation "users" does not exist\n10:02:13  release 2 instance: ERROR: column "name" of relation "users" does not exist\n10:06:40  rollout finished: 8 of 8 instances on release 3, errors stop' },
        { label: 'Support ticket', content: '"My profile shows no name since Tuesday. I signed up that morning." Tuesday morning was the release 1 rollout.' },
        { label: 'Output of the plan checker', content: 'Release 1: backfilling full_name while release 0 still runs and does not write it\nRelease 2: reads full_name before every row has a value\nRelease 3: release 2 uses name, which does not exist\nRelease 3: reads full_name before every row has a value' },
      ],
      buggyCode: `${PLAN_HEAD}const plan = [
  { release: 0, before: [], reads: ["name"], writes: ["name"] },
  { release: 1, before: ["ADD full_name", "BACKFILL full_name"], reads: ["name"], writes: ["name", "full_name"] },
  { release: 2, before: [], reads: ["full_name"], writes: ["name", "full_name"] },
  { release: 3, before: ["DROP name"], reads: ["full_name"], writes: ["full_name"] },
];
${PLAN_CHECKER}`,
      tests: [
        beCheck('t1', 'The checker finds no problems in the plan', 'const found = checkPlan(plan); must(found.length === 0, "The checker still finds " + found.length + " problems. The first one: " + found[0]);'),
        beCheck('t2', 'Release 0, the version running today, is unchanged', 'same("The first entry of the plan", plan[0], { release: 0, before: [], reads: ["name"], writes: ["name"] });'),
        beCheck('t3', 'The plan still adds full_name and still drops name', 'must(plan.some((r) => r.before.includes("ADD full_name")), "No release has the step ADD full_name."); must(plan.some((r) => r.before.includes("DROP name")), "No release has the step DROP name.");'),
        beCheck('t4', 'The last release reads and writes only full_name', 'const last = plan[plan.length - 1]; same("What the last release reads", last.reads, ["full_name"]); same("What the last release writes", last.writes, ["full_name"]);'),
        beCheck('t5', 'The checker still catches the original, broken plan', `must(checkPlan(${BAD_PLAN}).length === 4, "checkPlan was changed. Repair the plan, and leave the checker as it was.");`),
      ],
      rootCause: 'The plan broke the rule that every release must work alongside the one before it.\n\n**The backfill ran too early.** It ran right after full_name was added, while release 0 was still running. Release 0 only writes name, so rows saved during that rollout never got a full_name. The fix backfills just before release 2, when every instance runs release 1 and writes both columns.\n\n**The drop came too soon.** Release 3 dropped name while release 2, which still writes name, was running during the rollout. Every save on a release 2 instance failed. The fix moves the drop to its own release 4. By then no running version uses name.',
      solution: `${PLAN_HEAD}const plan = [
  { release: 0, before: [], reads: ["name"], writes: ["name"] },
  { release: 1, before: ["ADD full_name"], reads: ["name"], writes: ["name", "full_name"] },
  { release: 2, before: ["BACKFILL full_name"], reads: ["full_name"], writes: ["name", "full_name"] },
  { release: 3, before: [], reads: ["full_name"], writes: ["full_name"] },
  { release: 4, before: ["DROP name"], reads: ["full_name"], writes: ["full_name"] },
];
${PLAN_CHECKER}`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'migration-check',
      title: 'Review the Migration',
      brief: 'Spot the risky migrations, and pick the safe way to run them or recover from them.',
      difficulty: 3,
      xp: 130,
      passThreshold: 0.8,
      hints: ['Ask what the running version needs, and which lock the change takes.', 'Small test databases hide slow migrations.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'This migration runs on a live table of 40 million orders. What is the risk?',
          code: 'ALTER TABLE orders ALTER COLUMN total TYPE numeric(12,2);',
          codeLanguage: 'sql',
          options: [
            { id: 'a', text: 'It rewrites the whole table while holding a lock that blocks every read and write of orders.' },
            { id: 'b', text: 'None. Changing a type only changes the table\'s description.', feedback: 'That is true for adding a column that allows empty values. A change from integer to numeric rewrites every row.' },
            { id: 'c', text: 'It deletes the orders.', feedback: 'It keeps the data, but locks the table for as long as the rewrite takes.' },
          ],
          correct: ['a'],
          explanation: 'Add a new column, backfill it in batches, switch reads, then drop the old one in a later release. Each step is short.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'A quick ALTER waits behind a 3-minute report. Meanwhile every checkout hangs. Which setting would have prevented the hang?',
          options: [
            { id: 'a', text: "SET lock_timeout = '5s'; before the ALTER" },
            { id: 'b', text: 'A bigger database machine', feedback: 'The queries are waiting for a lock, not for the processor. More power does not shorten the wait.' },
            { id: 'c', text: 'Running the ALTER twice', feedback: 'The second try would wait in exactly the same way.' },
          ],
          correct: ['a'],
          explanation: 'With lock_timeout, the ALTER gives up after 5 seconds of waiting. The queries behind it then go through, and you retry later.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading',
          prompt: 'full_name holds names up to 60 characters long. What does this data migration do to a 30-character name?',
          code: 'UPDATE users SET display_name = full_name::varchar(20);',
          codeLanguage: 'sql',
          options: [
            { id: 'a', text: 'Cuts it to 20 characters, with no error.' },
            { id: 'b', text: 'Stops with the error "value too long".', feedback: 'That happens when you store a long text without a cast. An explicit cast to varchar(20) cuts the text short instead.' },
            { id: 'c', text: 'Leaves display_name empty for that row.', feedback: 'It stores the first 20 characters.' },
          ],
          correct: ['a'],
          explanation: 'An explicit cast to varchar(n) shortens longer text without complaint. Count the rows that will not fit before you run a data migration.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'A migration on a live table has been running for 6 minutes, and the app is stuck. What is the first thing to do?',
          options: [
            { id: 'a', text: 'Cancel the migration. PostgreSQL undoes the whole statement, and the app recovers.' },
            { id: 'b', text: 'Wait. It must be nearly done.', feedback: 'Nobody knows that. Every minute, more users fail. Cancel it, rehearse it, and plan a safer way.' },
            { id: 'c', text: 'Restore last night\'s backup over the live database.', feedback: 'That throws away every change since last night. Cancelling the migration is enough here.' },
          ],
          correct: ['a'],
          explanation: 'A cancelled statement is undone, so the table is as it was. Then rehearse the change on a full-size copy and use a safer recipe.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'A migration dropped a column of phone numbers that was still needed. The code has been fixed. How do you get the numbers back?',
          options: [
            { id: 'a', text: 'Restore the latest backup into a separate database, then copy the numbers back into the live table, matching rows by id.' },
            { id: 'b', text: 'Roll back the code to the previous release.', feedback: 'Code goes back, data does not. The column and its values are gone from the database.' },
            { id: 'c', text: 'Restore the backup over the live database.', feedback: 'Every change made since the backup, such as new orders, would be lost.' },
          ],
          correct: ['a'],
          explanation: 'Restore to the side, then copy back only the lost values. Rows created after the backup have no old value to restore, so check them separately.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept',
          prompt: 'Select ALL the things a migration review should check.',
          options: [
            { id: 'a', text: 'The running version still works with the new schema' },
            { id: 'b', text: 'It was rehearsed on a full-size copy, and timed' },
            { id: 'c', text: 'lock_timeout and statement_timeout are set' },
            { id: 'd', text: 'A fresh backup exists, and there is a plan to undo or roll forward' },
            { id: 'e', text: 'It ran in under a second on a laptop, so it is safe', feedback: 'A laptop database is tiny and quiet. It says nothing about locks and timing on 40 million rows.' },
          ],
          correct: ['a', 'b', 'c', 'd'],
          explanation: 'Compatibility, a timed rehearsal, guard rails and a way back are the four questions. Laptop timings prove nothing about production.',
        },
      ],
    },
  ],
  masteryRequires: ['fix-the-plan', 'migration-check'],
};

/* ================================================================== */
/* real.restore-backup                                                  */
/* ================================================================== */

const DRILL_HEAD = `// A teaching stand-in for a real checksum such as SHA-256.
// It turns a row into one number. If any value changes, the number almost surely changes.
// You only have to use it: checksum(row). How it works does not matter here.
function checksum(row) {
  const text = Object.keys(row).sort().map((k) => k + "=" + row[k]).join("|");
  let sum = 7;
  for (let i = 0; i < text.length; i++) {
    sum = (sum * 31 + text.charCodeAt(i)) % 1000000007;
  }
  return sum;
}

// The live database, and the copy restored in the drill. Each table is a list of rows.
const source = {
  users: [{ id: 1, name: "Ada" }, { id: 2, name: "Grace" }, { id: 3, name: "Alan" }],
  orders: [{ id: 1, userId: 1, total: 40 }, { id: 2, userId: 3, total: 15 }],
};
const restored = {
  users: [{ id: 1, name: "Ada" }, { id: 2, name: "Grac" }, { id: 3, name: "Alan" }],
  orders: [{ id: 1, userId: 1, total: 40 }],
};
`;

const DRILL_RUN = `
console.log(verifyRestore(source, restored, [1, 2]));
console.log(drillReport({ startedAt: 0, servingAt: 280, failureAt: 600, newestRecordAt: 595 }, { rtoMinutes: 60, rpoMinutes: 5 }));
`;

const restoreBackup: Lesson = {
  estimatedMinutes: 55,
  objectives: [
    { id: 'o1', text: 'Plan and run a restore drill: choose a backup and a target moment, restore it somewhere isolated, and check it.' },
    { id: 'o2', text: 'Explain the settings of a point-in-time recovery: restore_command, recovery_target_time and recovery.signal.' },
    { id: 'o3', text: 'Write a check that compares a restored database with the original, using row counts and checksums.' },
    { id: 'o4', text: 'Measure the real RTO and RPO of a drill, and turn every surprise into a fix.' },
  ],
  newTerms: [
    { term: 'checksum', plain: 'A short fingerprint calculated from some data. If even one character changes, the fingerprint changes.', concept: 'checksum' },
    { term: 'isolated environment', plain: 'A separate set of machines with no path to the live app, its users or the outside services it talks to.' },
    { term: 'base backup', plain: 'A full copy of the database\'s files, made with pg_basebackup. Point-in-time recovery starts from one, then replays the WAL.' },
    { term: 'restore_command', plain: 'The PostgreSQL setting that says how to fetch one archived WAL file back from safe storage during a recovery.' },
    { term: 'recovery_target_time', plain: 'The PostgreSQL setting for the moment where WAL replay should stop, such as one second before a mistake.' },
    { term: 'recovery.signal', plain: 'An empty file you put in the database\'s data folder. When PostgreSQL starts and finds it, it runs a recovery from the archived WAL.' },
    { term: 'role', plain: 'A login inside PostgreSQL, such as the account your app uses, with its own permissions.' },
    { term: 'extension', plain: 'An add-on that gives PostgreSQL extra abilities, such as new data types. Its program files must be installed on each machine that uses it.' },
    { term: 'encryption key', plain: 'The secret needed to unlock an encrypted file. Without it, an encrypted backup is just noise.' },
    { term: 'smoke test', plain: 'A short check of the main paths through the app, such as signing in and opening an order, to prove it really works.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A restore drill is like a fire drill',
      intro: 'A school does not wait for a real fire to find out whether everyone can leave the building. It practises, with a stopwatch, and fixes whatever went wrong.',
      pairs: [
        { icon: '🔔', everyday: 'The drill alarm on a normal Tuesday', idea: 'A planned restore drill, not a real disaster' },
        { icon: '🚪', everyday: 'Finding that one fire door is locked', idea: 'Finding that the [[encryption key]] or the access is missing' },
        { icon: '⏱️', everyday: 'Timing how long it takes to get everyone out', idea: 'Measuring the real RTO of the restore' },
        { icon: '📋', everyday: 'Counting the children at the meeting point', idea: 'Checking row counts and [[checksum|checksums]] of the restored data' },
        { icon: '🛠️', everyday: 'Fixing the locked door before the next drill', idea: 'Turning every surprise into a fix, then drilling again' },
      ],
      limits: 'A school knows a fire drill went well when everyone is outside. A restored database can look fine while missing a table or a day of data, so you must check it carefully.',
    },
    {
      kind: 'text',
      heading: 'The incident that never happened',
      body: 'This lesson starts with an incident that was avoided. A shop\'s backup job had reported "success" every night for a year. Its restore test loaded the newest dump into a scratch database each night, and passed.\n\nThen the team ran a full drill: "pretend someone ran a bad UPDATE at 14:03:10 today. Get the data back to 14:03:09." Their RTO was 1 hour.\n\nIt took 4 hours and 40 minutes. The WAL archive was fine. Almost everything around it was not.',
    },
    {
      kind: 'steps',
      heading: 'What the drill found',
      steps: [
        { title: 'Nobody had access', detail: 'The off-site backups needed a login that only one person had. She was on holiday.' },
        { title: 'The key was in the wrong place', detail: 'The backups were encrypted. The encryption key was stored on the database machine, the one you lose in a real disaster.' },
        { title: 'Logins were missing', detail: 'The nightly test used pg_dump, which saves one database. It does not save [[role|roles]], which belong to the whole PostgreSQL install. The app could not log in until someone made them by hand. pg_dumpall --globals-only saves them.' },
        { title: 'An extension was missing', detail: 'The dump says CREATE EXTENSION, but the [[extension]]\'s files were not installed on the drill machine.' },
        { title: 'It took far longer than anyone guessed', detail: 'Copying 900 GB from off-site storage took two hours before replay could even start.' },
        { title: 'The restored app sent emails', detail: 'Its scheduled jobs woke up and emailed real customers. The drill machine should never have been able to reach the email service.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Why the nightly test was not enough',
      body: 'The nightly restore test proved one thing: last night\'s dump loads. That is valuable. But a real disaster asks more:\n\n- Can **people** get to the backups, with the right keys, when the usual machines are gone?\n- Can you reach a **chosen moment**, not just last night?\n- Does the **app** work against the restored data?\n- How long does **all** of it take?\n\nOnly a drill that follows the written steps, from start to finish, answers these.',
    },
    {
      kind: 'text',
      heading: 'Point-in-time recovery, in practice',
      body: 'From Backups & Recovery you know the idea: restore a [[base backup]], then replay the WAL up to a moment you choose. In PostgreSQL 16, you tell it what to do with a few settings on the machine you restore to:\n\n- **[[restore_command]]**: how to copy each archived WAL file back. PostgreSQL fills in %f with the file\'s name and %p with where to put it.\n- **[[recovery_target_time]]**: where replay stops.\n- **recovery_target_action = pause**: stop at the target and wait, so you can check the data before you finish.\n\nThen you create an empty **[[recovery.signal]]** file in the data folder, and start PostgreSQL.',
    },
    {
      kind: 'code',
      heading: 'The recovery settings on the drill machine',
      language: 'text',
      code: "# postgresql.conf on the drill machine, after copying in the base backup\nrestore_command = 'cp /backups/wal/%f \"%p\"'\nrecovery_target_time = '2026-12-15 14:03:09+00'\nrecovery_target_action = 'pause'\n\n# Then create an empty file called recovery.signal in the data folder\n# and start PostgreSQL. It replays the WAL, stops at 14:03:09 and waits.\n# Check the data. If it is right, run SELECT pg_wal_replay_resume();\n# to end the recovery.",
      caption: 'The base backup must have finished before the target time. Every WAL file from the backup to the target must be in the archive. One missing file and replay stops early.',
    },
    {
      kind: 'pipeline',
      heading: 'One drill, start to finish',
      intro: 'Follow the team\'s second drill, after they fixed the first one\'s surprises.',
      stages: [
        { name: 'Choose', detail: 'Pick a scenario and a target moment. Pick a backup from the off-site copy, and not always the newest.', view: 'scenario: bad UPDATE at 14:03:10\ntarget:   14:03:09\nbackup:   Sunday 02:00 (off-site)' },
        { name: 'Fetch', detail: 'Get the base backup, the WAL and the key using only the written runbook, as if the live machines were gone.', view: 'started 09:00\nbase backup + WAL copied\nkey from the safe store  ✓' },
        { name: 'Restore', detail: 'Restore into an [[isolated environment]], with no path to real users, emails or payments.', view: 'drill network: no outside access  ✓\nrecovery.signal created' },
        { name: 'Replay and pause', detail: 'PostgreSQL replays the WAL and stops at the target, then waits.', view: 'replayed to 14:03:09, paused' },
        { name: 'Check', detail: 'Compare row counts and checksums of sample rows with what you expect. Then run a [[smoke test]] of the app.', view: 'users:  48,211 rows  ✓\norders: 80,000 rows  ✓\nsample checksums match  ✓\nsign-in, open order  ✓' },
        { name: 'Measure and write down', detail: 'Real RTO: from starting to the app working. Real RPO: how much time before the failure is missing.', view: 'serving at 09:52 → RTO 52 min (target 60)  ✓\nnewest order 14:02:58 → RPO 12 s  ✓' },
      ],
    },
    {
      kind: 'trace',
      heading: 'The right number of rows, and still damaged',
      intro: 'Two small copies of one table. Counting is quick, but it cannot see everything.',
      code: `const live = [{ id: 1, name: "Ada" }, { id: 2, name: "Grace" }];
const restored = [{ id: 1, name: "Ada" }, { id: 2, name: "Grac" }];
console.log(live.length === restored.length);
const original = live.find((row) => row.id === 2);
const copy = restored.find((row) => row.id === 2);
console.log(original.name === copy.name);`,
      steps: [
        { line: 1, say: 'The live table has two rows.', vars: { live: 'Ada, Grace' } },
        { line: 2, say: 'The restored table has two rows as well. Look closely at the second one.', vars: { live: 'Ada, Grace', restored: 'Ada, Grac' } },
        { line: 3, say: 'The first check compares the row counts. Two and two: it passes.', vars: { live: 'Ada, Grace', restored: 'Ada, Grac' }, out: 'true' },
        { line: 4, say: 'The second check takes a sample: the row with id 2 from the live table.', vars: { live: 'Ada, Grace', restored: 'Ada, Grac', original: '{ id: 2, name: "Grace" }' } },
        { line: 5, say: 'And the row with the same id from the restored table.', vars: { live: 'Ada, Grace', restored: 'Ada, Grac', original: '{ id: 2, name: "Grace" }', copy: '{ id: 2, name: "Grac" }' } },
        { line: 6, say: 'They differ: one letter got lost. That is why a drill compares sample rows too.', vars: { live: 'Ada, Grace', restored: 'Ada, Grac', original: '{ id: 2, name: "Grace" }', copy: '{ id: 2, name: "Grac" }' }, out: 'false' },
      ],
    },
    {
      kind: 'text',
      heading: 'One number for a whole row',
      body: 'A real row may have 40 columns. Comparing each of them by hand is tedious. So we work out a [[checksum]] of each row, and compare two numbers instead.\n\nThe same row always gives the same number. If one letter differs, the number almost surely differs too. You need not know how the number is made. In the exercise below, `checksum(row)` is ready for you to use.',
    },
    {
      kind: 'code',
      heading: 'Every table in turn',
      language: 'js',
      code: `const source = { users: [{ id: 1 }, { id: 2 }], orders: [{ id: 1 }] };
const restored = { users: [{ id: 1 }] };

for (const table of Object.keys(source)) {   // "users", then "orders"
  const rows = restored[table];              // the same table in the copy
  if (!rows) {
    console.log(table + ": table missing");
    continue;                                // go on with the next table
  }
  console.log(table + ": " + rows.length + " of " + source[table].length + " rows");
}
// users: 1 of 2 rows
// orders: table missing`,
      caption: 'Here a database is an object, and each table is a list in it. `Object.keys(source)` gives the names of the tables. We loop over the source, not over the copy. Otherwise a missing table would never be noticed.',
    },
    {
      kind: 'text',
      heading: 'Measuring the real RTO and RPO',
      body: 'Your RTO and RPO are targets. A drill measures what you can really do:\n\n- **Real RTO**: the time from "we start" to "the app works on the restored data". Count everything: finding people, fetching keys, copying files, checks.\n- **Real RPO**: the time between the failure and the newest record you got back. With WAL archiving it can be seconds. With a nightly dump alone, up to a day.\n\nIf a real number is worse than its target, that is the most useful result a drill can give. Fix the cause, and drill again.',
    },
    {
      kind: 'trace',
      heading: 'Working out the real numbers',
      intro: 'Times here are minutes on one clock. The first drill started at minute 0.',
      code: `const startedAt = 0;          // the drill begins
const servingAt = 280;        // the app works on the restored data
const failureAt = 600;        // the pretend failure moment
const newestRecordAt = 600;   // newest record that came back
const rto = servingAt - startedAt;
const rpo = failureAt - newestRecordAt;
console.log("real RTO:", rto, "min, target 60");
console.log("real RPO:", rpo, "min, target 5");`,
      steps: [
        { line: 1, say: 'The clock starts when the drill starts, not when the copying begins.', vars: { startedAt: '0' } },
        { line: 2, say: 'The app worked again 280 minutes later: 4 hours 40 minutes.', vars: { startedAt: '0', servingAt: '280' } },
        { line: 3, say: 'The pretend failure happened at minute 600.', vars: { startedAt: '0', servingAt: '280', failureAt: '600' } },
        { line: 4, say: 'Replay reached the target, so the newest record is from the same minute. Measured in minutes, nothing is missing.', vars: { startedAt: '0', servingAt: '280', failureAt: '600', newestRecordAt: '600' } },
        { line: 5, say: 'Real RTO: 280 - 0.', vars: { startedAt: '0', servingAt: '280', failureAt: '600', newestRecordAt: '600', rto: '280' } },
        { line: 6, say: 'Real RPO: 600 - 600.', vars: { startedAt: '0', servingAt: '280', failureAt: '600', newestRecordAt: '600', rto: '280', rpo: '0' } },
        { line: 7, say: 'Almost five times the target. The data was safe, but the business would have been closed all afternoon.', vars: { startedAt: '0', servingAt: '280', failureAt: '600', newestRecordAt: '600', rto: '280', rpo: '0' }, out: 'real RTO: 280 min, target 60' },
        { line: 8, say: 'The RPO target is met. The WAL archive did its job.', vars: { startedAt: '0', servingAt: '280', failureAt: '600', newestRecordAt: '600', rto: '280', rpo: '0' }, out: 'real RPO: 0 min, target 5' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Restore where it cannot reach anything real',
      body: 'A restored copy holds real customers\' emails and addresses. Its jobs will happily send them messages, take payments or call partners. Always restore into an isolated environment, with outside services switched off or pointed at test versions.',
    },
    {
      kind: 'summary',
      points: [
        'Only a restore proves a backup works, and only a full drill proves you can restore in time, with the right people, access and keys.',
        'Point-in-time recovery uses restore_command, recovery_target_time and a recovery.signal file. Pause at the target and check before you finish.',
        'Check the restored data with row counts and checksums of sample rows, then a smoke test of the app.',
        'Measure the real RTO and RPO. Count every step, not just the copying.',
        'Restore into an isolated environment, write down every surprise, fix it, and drill again on a schedule.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Testing only that last night\'s dump loads.', why: 'It does not test access, keys, a chosen moment, the app, or the total time.', fix: 'Also run full drills that follow the runbook from start to finish, to a chosen moment.' },
    { mistake: 'Keeping the encryption key or the only login next to the database.', why: 'The disaster that takes the database takes the key with it, and the backups become useless.', fix: 'Store keys and access separately, and check in every drill that someone on duty can reach them.' },
    { mistake: 'Restoring a copy on a machine that can reach real services.', why: 'Its jobs can email customers, take payments or overwrite partner data.', fix: 'Restore into an isolated environment, with outside services cut off or replaced by test versions.' },
  ],
  realWorld: [
    'Teams that drill often keep a short list of "drill findings" and fix them like any other bug.',
    'Some companies run a full restore drill every quarter, and a smaller automatic restore test every night.',
    'Hosted databases make point-in-time recovery a few clicks, but you still need to check the data and time the whole process.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'drill-numbers',
      title: 'Warm-Up: Numbers of a Drill',
      brief: 'Write the small sums and questions that come up in every restore drill. All times are minutes on one clock.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `return servingAt - startedAt;`.',
        'Job 2: `return failureAt - newestRecordAt;`.',
        'Job 3: exactly on target counts as good: `return real <= target;`.',
        'Job 4: `return tables[name] === undefined;`.',
      ],
      starterCode: `// 1. Real RTO: how many minutes from the start of the drill
//    until the app works again?
function realRto(startedAt, servingAt) {

}

// 2. Real RPO: how many minutes of data are lost?
//    That is the time from the newest record to the failure.
function realRpo(failureAt, newestRecordAt) {

}

// 3. Is the real number within its target?
//    Exactly on target is fine. Give back true or false.
function onTarget(real, target) {

}

// 4. tables is an object, such as { users: [...], orders: [...] }.
//    Is the table with this name missing? Give back true or false.
function tableMissing(tables, name) {

}

// Try it:
console.log(realRto(0, 280));
console.log(realRpo(600, 595));
console.log(onTarget(280, 60));
console.log(tableMissing({ users: [] }, "orders"));
`,
      tests: [
        beCheck('t1', 'From minute 100 to minute 152 is an RTO of 52', 'gave("realRto(100, 152)", realRto(100, 152), 52);'),
        beCheck('t2', 'Failure at 600, newest record from 595: 5 minutes are lost', 'gave("realRpo(600, 595)", realRpo(600, 595), 5);'),
        beCheck('t3', '52 is within a target of 60, and so is 60 itself', 'gave("onTarget(52, 60)", onTarget(52, 60), true); gave("onTarget(60, 60)", onTarget(60, 60), true);'),
        beCheck('t4', '280 misses a target of 60', 'gave("onTarget(280, 60)", onTarget(280, 60), false);'),
        beCheck('t5', 'A missing table is noticed, and an empty one is not missing', 'gave("tableMissing for a table that is not there", tableMissing({ users: [] }, "orders"), true); gave("tableMissing for an empty table", tableMissing({ users: [] }, "users"), false);'),
      ],
      solution: `function realRto(startedAt, servingAt) {
  return servingAt - startedAt;
}

function realRpo(failureAt, newestRecordAt) {
  return failureAt - newestRecordAt;
}

function onTarget(real, target) {
  return real <= target;
}

function tableMissing(tables, name) {
  return tables[name] === undefined;
}

console.log(realRto(0, 280));
console.log(realRpo(600, 595));
console.log(onTarget(280, 60));
console.log(tableMissing({ users: [] }, "orders"));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'verify-restore',
      title: 'Check the Restored Copy',
      brief: 'Write the two checks of a restore drill: one that compares the restored tables with the originals, and one that measures the real RTO and RPO.',
      difficulty: 3,
      xp: 170,
      hints: [
        'Loop over Object.keys(source). If restored has no such table, add "orders: table missing" and go on to the next table.',
        'Compare the lengths of the two row lists. For each id in sampleIds, find the row in both, and compare checksum(original) with checksum(copy).',
        'In drillReport, rto is servingAt - startedAt and rpo is failureAt - newestRecordAt. met is true only if both are within their targets.',
      ],
      starterCode: `${DRILL_HEAD}
// 1. verifyRestore(source, restored, sampleIds): give back a list of problems,
//    in this order for each table of source:
//    - the table is missing from restored:   "orders: table missing"
//      (then skip the other checks for that table)
//    - the row counts differ:                "orders: 2 rows expected, 1 restored"
//    - for each id in sampleIds that exists in the source table:
//      - no row with that id in restored:    "orders id 2: missing"
//      - checksums differ:                   "users id 2: checksum differs"
//    An empty list means the restore passed.
function verifyRestore(source, restored, sampleIds) {
  return [];
}

// 2. drillReport(times, targets): times are minutes on one clock.
//    rto = servingAt - startedAt, rpo = failureAt - newestRecordAt.
//    Give back { rto, rpo, met }: met is true if rto <= targets.rtoMinutes
//    and rpo <= targets.rpoMinutes.
function drillReport(times, targets) {
  return { rto: 0, rpo: 0, met: true };
}
${DRILL_RUN}`,
      tests: [
        beCheck('t1', 'An exact copy passes with no problems', 'gave("verifyRestore for an exact copy", verifyRestore(source, source, [1, 2, 3]), []);'),
        beCheck('t2', 'A changed row is caught by its checksum', 'const p = verifyRestore(source, restored, [2]); must(p && p.includes("users id 2: checksum differs"), "The list of problems is " + show(p) + ". It should hold \\"users id 2: checksum differs\\".");'),
        beCheck('t3', 'A missing row is caught by the row count and by the sample', 'const p = verifyRestore(source, restored, [2]); for (const text of ["orders: 2 rows expected, 1 restored", "orders id 2: missing"]) must(p && p.includes(text), "The list of problems is " + show(p) + ". It should hold \\"" + text + "\\".");'),
        beCheck('t4', 'A missing table is reported once, by name', 'gave("verifyRestore without the orders table", verifyRestore(source, { users: source.users }, [1]), ["orders: table missing"]);'),
        beCheck('t5', 'Problems come in the order the brief describes', 'gave("verifyRestore(source, restored, [1, 2])", verifyRestore(source, restored, [1, 2]), ["users id 2: checksum differs", "orders: 2 rows expected, 1 restored", "orders id 2: missing"]);'),
        beCheck('t6', 'drillReport works out the real RTO and RPO', 'gave("drillReport for the first drill", drillReport({ startedAt: 0, servingAt: 280, failureAt: 600, newestRecordAt: 595 }, { rtoMinutes: 60, rpoMinutes: 5 }), { rto: 280, rpo: 5, met: false });'),
        beCheck('t7', 'A drill within both targets is met, even exactly at a target', 'const r = drillReport({ startedAt: 100, servingAt: 152, failureAt: 700, newestRecordAt: 695 }, { rtoMinutes: 60, rpoMinutes: 5 }); same("With an RTO of 52 (target 60) and an RPO of 5 (target 5), met", r.met, true);'),
        beCheck('t8', 'Missing the RPO target alone means the drill did not meet its targets', 'const r = drillReport({ startedAt: 0, servingAt: 30, failureAt: 700, newestRecordAt: 600 }, { rtoMinutes: 60, rpoMinutes: 5 }); same("With an RPO of 100 (target 5), met", r.met, false);'),
      ],
      solution: `${DRILL_HEAD}
function verifyRestore(source, restored, sampleIds) {
  const problems = [];
  for (const table of Object.keys(source)) {
    const rows = restored[table];
    if (!rows) {
      problems.push(table + ": table missing");
      continue;
    }
    if (rows.length !== source[table].length) {
      problems.push(table + ": " + source[table].length + " rows expected, " + rows.length + " restored");
    }
    for (const id of sampleIds) {
      const original = source[table].find((r) => r.id === id);
      if (!original) continue;
      const copy = rows.find((r) => r.id === id);
      if (!copy) {
        problems.push(table + " id " + id + ": missing");
      } else if (checksum(copy) !== checksum(original)) {
        problems.push(table + " id " + id + ": checksum differs");
      }
    }
  }
  return problems;
}

function drillReport(times, targets) {
  const rto = times.servingAt - times.startedAt;
  const rpo = times.failureAt - times.newestRecordAt;
  return { rto: rto, rpo: rpo, met: rto <= targets.rtoMinutes && rpo <= targets.rpoMinutes };
}
${DRILL_RUN}`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'order',
      id: 'drill-order',
      title: 'Run the Drill',
      brief: 'Put the steps of a full restore drill in order, from choosing the scenario to planning the next drill.',
      difficulty: 2,
      xp: 100,
      hints: ['You need somewhere safe to restore to before you replay anything.', 'Check the data itself before you trust the app on top of it.'],
      items: [
        { id: 'choose', label: 'Choose a scenario, a target moment and a backup from the off-site copy' },
        { id: 'fetch', label: 'Fetch the backup, the WAL and the key, using only the runbook' },
        { id: 'restore', label: 'Restore the base backup into an isolated environment' },
        { id: 'replay', label: 'Replay the WAL up to the target time, and pause there' },
        { id: 'check', label: 'Compare row counts and sample checksums' },
        { id: 'smoke', label: 'Run a smoke test of the app against the restored data' },
        { id: 'measure', label: 'Write down the real RTO and RPO' },
        { id: 'fix', label: 'List every surprise, fix it, and book the next drill' },
      ],
      orderingRules: [
        { before: 'choose', after: 'fetch', reason: 'You need to know which backup and which moment before you fetch anything.' },
        { before: 'fetch', after: 'restore', reason: 'You can only restore files you have fetched, with the key to open them.' },
        { before: 'restore', after: 'replay', reason: 'WAL replay starts from the restored base backup.' },
        { before: 'replay', after: 'check', reason: 'The data is only complete once replay has reached the target.' },
        { before: 'check', after: 'smoke', reason: 'Check the data itself first. An app can look fine on top of a missing table.' },
        { before: 'smoke', after: 'measure', reason: 'The real RTO ends when the app works, so you can only write it down afterwards.' },
        { before: 'measure', after: 'fix', reason: 'The numbers and the surprises are what the fixes are based on.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'drill-check',
      title: 'Drill Debrief',
      brief: 'Explain what a drill found, and what to change.',
      difficulty: 3,
      xp: 130,
      passThreshold: 0.8,
      hints: ['A drill tests people, access and time, not only files.', 'Real RTO counts every step.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'The nightly test restores last night\'s pg_dump into a scratch database and passes. In the drill, the app cannot log in to the restored database. Why?',
          options: [
            { id: 'a', text: 'pg_dump saves one database, not the roles, so the app\'s login does not exist on the new machine.' },
            { id: 'b', text: 'The dump was empty.', feedback: 'The nightly test checked the row counts. The data was there. The logins were not.' },
            { id: 'c', text: 'Restored databases never accept logins.', feedback: 'They do, once the roles exist. Save them with pg_dumpall --globals-only.' },
          ],
          correct: ['a'],
          explanation: 'Roles belong to the whole PostgreSQL install, not to one database. A drill that runs the real app finds this. A row-count test does not.',
        },
        {
          id: 'q2', type: 'choice', style: 'concept',
          prompt: 'In a point-in-time recovery, what does restore_command do?',
          options: [
            { id: 'a', text: 'It tells PostgreSQL how to fetch each archived WAL file it needs to replay.' },
            { id: 'b', text: 'It says the moment where replay should stop.', feedback: 'That is recovery_target_time.' },
            { id: 'c', text: 'It makes a new base backup.', feedback: 'Base backups are made with pg_basebackup, before any disaster.' },
          ],
          correct: ['a'],
          explanation: 'PostgreSQL runs restore_command once per WAL file, with %f as the file name and %p as where to put it.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'A bad UPDATE ran at 14:03:10. What should recovery_target_time be?',
          options: [
            { id: 'a', text: 'Just before it, such as 14:03:09' },
            { id: 'b', text: '14:03:10 exactly', feedback: 'By default, replay includes changes committed at the target time itself, so the bad UPDATE could come back.' },
            { id: 'c', text: 'The time of the base backup', feedback: 'Then you lose every change between the backup and the mistake.' },
          ],
          correct: ['a'],
          explanation: 'Stop just before the mistake, pause, and check the data before you finish the recovery.',
        },
        {
          id: 'q4', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'const startedAt = 540;\nconst servingAt = 790;\nconsole.log(servingAt - startedAt <= 60 ? "RTO met" : "RTO missed by " + (servingAt - startedAt - 60));',
          accept: ['RTO missed by 190'],
          explanation: 'The restore took 790 - 540 = 250 minutes. The target is 60, so it missed by 190 minutes.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'During a drill, the restored copy emails 3,000 real customers. What should change?',
          options: [
            { id: 'a', text: 'Restore into an isolated environment, with email and other outside services cut off or pointed at test versions.' },
            { id: 'b', text: 'Stop running drills.', feedback: 'Then you learn about the other problems during a real disaster instead.' },
            { id: 'c', text: 'Delete the customers\' emails from the backups.', feedback: 'Then the backups are no longer a complete copy of your data.' },
          ],
          correct: ['a'],
          explanation: 'A restored copy holds real data and runs real jobs. Keep it away from anything that reaches real people.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept',
          prompt: 'Select ALL the things a full drill can find that a nightly "does the dump load?" test cannot.',
          options: [
            { id: 'a', text: 'Nobody on duty can reach the off-site backups' },
            { id: 'b', text: 'The encryption key is stored on the machine you would lose' },
            { id: 'c', text: 'The whole recovery takes far longer than the RTO' },
            { id: 'd', text: 'Last night\'s dump file is empty', feedback: 'The nightly restore test catches that one too: an empty dump fails its row-count checks.' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: 'A drill tests the people, the access, the keys and the total time. The nightly test only proves the newest file loads.',
        },
      ],
    },
  ],
  masteryRequires: ['verify-restore', 'drill-order', 'drill-check'],
};

/* ================================================================== */
/* real.data-recovery (capstone)                                        */
/* ================================================================== */

const RECOVERY_DATA = `// snapshot: customers restored into a side database, as they were on
// 13 Dec at 01:59, one minute before the job's first run.
const snapshot = [
  { id: 1, name: "Ada", email: "ada@example.com", address: "1 Mill Lane" },
  { id: 2, name: "Grace", email: "grace@example.com", address: "2 High St" },
  { id: 3, name: "Alan", email: "alan@example.com", address: "3 Park Rd" },
  { id: 4, name: "Edsger", email: "ed@example.com", address: "4 Bridge St" },
  { id: 6, name: "Hedy", email: "hedy@example.com", address: "6 Elm Rd" },
];

// current: the live customers table today.
const current = [
  { id: 1, name: "Ada", email: "ada@example.com", address: "" },
  { id: 2, name: "Grace", email: "grace@new.example", address: "9 River Rd" },
  { id: 3, name: "Alan", email: "alan@example.com", address: "3 Park Rd" },
  { id: 5, name: "Barbara", email: "barbara@example.com", address: "5 Hill Rd" },
];

// audit: every change since the snapshot, oldest first.
// field "row" means the whole row was created or deleted.
const audit = [
  { id: 1, field: "address", by: "cleanup-job", at: "13 Dec 02:00" },
  { id: 2, field: "address", by: "cleanup-job", at: "13 Dec 02:00" },
  { id: 4, field: "row", by: "cleanup-job", at: "13 Dec 02:00" },
  { id: 2, field: "address", by: "customer", at: "13 Dec 18:20" },
  { id: 2, field: "email", by: "customer", at: "14 Dec 09:00" },
  { id: 5, field: "row", by: "customer", at: "14 Dec 11:00" },
  { id: 6, field: "row", by: "customer", at: "14 Dec 16:45" },
];

const JOB = "cleanup-job";
const FIELDS = ["name", "email", "address"];

// The newest audit entry for one field of one row, or null if there is none.
function lastChange(audit, id, field) {
  let last = null;
  for (const entry of audit) {
    if (entry.id === id && entry.field === field) last = entry;
  }
  return last;
}
`;

const RECOVERY_RUN = `
const repaired = repair(snapshot, current, audit);
for (const row of repaired) console.log(row.id, row.email, row.address);
`;

/** Repairs the data of the lab. customer(id) is one row of the result, or stops with a plain sentence. */
const repairing = (id: string, description: string, body: string): CodeTest =>
  beCheck(id, description, `const result = repair(snapshot, current, audit); must(Array.isArray(result), "repair should give back a list. It gave back " + show(result) + "."); const customer = (id, name) => { const row = result.find((r) => r.id === id); must(row !== undefined, name + " (id " + id + ") is not in the result."); return row; }; ${body}`);

const dataRecovery: Lesson = {
  estimatedMinutes: 65,
  objectives: [
    { id: 'o1', text: 'Lead a data recovery in order: stop the damage, find its scope, restore to the side, repair, check and tell people.' },
    { id: 'o2', text: 'Choose a source of truth for each damaged field, from a point-in-time copy, the audit log and other systems.' },
    { id: 'o3', text: 'Write an idempotent repair that restores damaged values while keeping newer, legitimate changes.' },
    { id: 'o4', text: 'Explain why restoring a backup over the live database would make the incident worse.' },
  ],
  newTerms: [
    { term: 'audit log', plain: 'The record of who changed what, and when, that cannot be quietly edited afterwards.', concept: 'audit-log' },
    { term: 'stop the bleeding', plain: 'The first step of any incident: stop the harm from growing, before you repair what already happened.' },
    { term: 'blast radius', plain: 'Everything an incident touched: which rows, which fields, which customers, and over what time.' },
    { term: 'side database', plain: 'A separate database, next to the live one, where you restore a backup to read from. Users never touch it.' },
    { term: 'source of truth', plain: 'The place you trust to hold the right value for a piece of data, when two places disagree.' },
    { term: 'repair script', plain: 'A program written for one incident that puts damaged data right. It is reviewed and tested like any other code.' },
    { term: 'dry run', plain: 'Running a script so that it only reports what it would change, without changing anything.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Recovering data is like restoring a flooded library',
      intro: 'A burst pipe soaked one shelf of a library two days ago. Since then, people have borrowed and returned books, and some new books have arrived. The librarian cannot just put back last week\'s photo of the whole library.',
      pairs: [
        { icon: '🚰', everyday: 'Turn off the burst pipe first', idea: '[[stop the bleeding|Stop the bleeding]]: switch off the job that does the damage' },
        { icon: '🔍', everyday: 'Find exactly which shelves got wet, and since when', idea: 'Find the [[blast radius]]: which rows and fields, from when' },
        { icon: '📷', everyday: 'Look at last week\'s photos to see what each shelf held', idea: 'Restore a point-in-time copy into a [[side database]]' },
        { icon: '📚', everyday: 'Replace only the soaked books, and keep this week\'s returns and new arrivals', idea: 'Repair damaged values, and keep newer legitimate changes' },
        { icon: '📝', everyday: 'Tell readers what happened, then fix the pipes for good', idea: 'Tell the customers affected, and write a blameless postmortem' },
      ],
      limits: 'Wet books are easy to spot. Damaged data often looks perfectly normal, such as an empty address, so you need records of who changed what to tell damage from real changes.',
    },
    {
      kind: 'text',
      heading: 'The incident',
      body: 'A new nightly job was meant to tidy up customer addresses. It had a bug. On 13 and 14 December at 02:00, it cleared the address of thousands of customers. It also deleted some customers it wrongly thought were duplicates.\n\nNobody noticed until 15 December. Then parcels started coming back, and support got calls from customers who could not find their accounts.\n\nThe damage is two days old. Since then, customers have kept changing their details. Some fixed their own address already. New customers have signed up. Some others closed their accounts on purpose.',
    },
    {
      kind: 'steps',
      heading: 'The recovery, step by step',
      steps: [
        { title: '1. Stop the bleeding', detail: 'Switch the job off before anything else. Otherwise it runs again tonight, while you are still repairing last night.' },
        { title: '2. Find the blast radius', detail: 'Use the [[audit log]], the job\'s own logs, and differences between tables. Which rows, which fields, and between which times?' },
        { title: '3. Restore to the side', detail: 'Use point-in-time recovery to rebuild a copy as it was just before the first bad run: 13 December, 01:59. Put it in a side database.' },
        { title: '4. Choose a source of truth for each field', detail: 'Damaged and untouched since: take the value from the side database. Changed again by the customer: keep today\'s value.' },
        { title: '5. Write, review and test the repair', detail: 'Write an idempotent [[repair script]]. Get it reviewed. Do a [[dry run]] on a copy of the live data, and read what it would change.' },
        { title: '6. Repair, then check', detail: 'Run it on the live database in small batches. Afterwards, run the same comparison again: no damaged rows should be left.' },
        { title: '7. Tell people, then learn', detail: 'Tell the customers affected and the support team. Write a blameless postmortem with action items.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Never restore over the live database',
      body: 'The tempting shortcut is to restore the 13 December backup straight over the live database. Everything damaged comes back at once.\n\nBut so does everything else from that moment. Every change made in the two days since would be lost: new customers, new orders, the addresses customers fixed themselves. You would fix one incident by causing a bigger one.\n\nSo restore to the **side**, and copy back only what was damaged.',
    },
    {
      kind: 'text',
      heading: 'One source of truth per field',
      body: 'For each damaged value, ask: where is the right value now? This is its **[[source of truth]]**.\n\n- **The side database** knows what each field held before the damage.\n- **The audit log** knows who changed each field afterwards: the job, or a person.\n- **Other systems** may hold copies too, such as the delivery service, which keeps the address of every parcel it carried.\n\nIf the job was the last to touch a field, the side database is right. If a customer changed it after the job, today\'s value is right. That decision is made field by field, not row by row.',
    },
    {
      kind: 'trace',
      heading: 'Deciding one field: Grace\'s address',
      intro: 'The job cleared Grace\'s address. That evening, she typed in her new one. Which value should the repair keep?',
      code: `const audit = [
  { id: 2, field: "address", by: "cleanup-job" },
  { id: 2, field: "address", by: "customer" },
];
let last = null;
for (const entry of audit) {
  if (entry.id === 2 && entry.field === "address") last = entry;
}
console.log(last.by === "cleanup-job" ? "restore from snapshot" : "keep current value");`,
      steps: [
        { line: 1, say: 'Two audit entries for Grace\'s address, oldest first: the job cleared it, then Grace changed it.', vars: { audit: '[job, customer]' } },
        { line: 5, say: 'Start with no "last change" found.', vars: { audit: '[job, customer]', last: 'null' } },
        { line: 7, say: 'The first entry matches: the job\'s change.', vars: { audit: '[job, customer]', last: '{ by: "cleanup-job" }' } },
        { line: 7, say: 'The second entry matches too, and it is newer. It replaces the first.', vars: { audit: '[job, customer]', last: '{ by: "customer" }' } },
        { line: 9, say: 'The last change was Grace\'s own. Her new address is the truth, so the repair must not touch it.', vars: { audit: '[job, customer]', last: '{ by: "customer" }' }, out: 'keep current value' },
      ],
    },
    {
      kind: 'pipeline',
      heading: 'Five customers, five decisions',
      intro: 'The job touched some customers, and others changed things themselves. Go through them one at a time. Ask each time: who was the last to change this?',
      stages: [
        { name: 'Ada: damaged', detail: 'The job cleared her address, and nobody has changed it since. So the old value comes back from the side database.', view: 'last change: cleanup-job\nlive:  address ""\nside:  address "1 Mill Lane"  ← use this' },
        { name: 'Grace: fixed it herself', detail: 'The job cleared her address too. But then she typed in a new one. Her own value stays.', view: 'last change: customer\nlive:  address "9 River Rd"  ← keep this\nside:  address "2 High St"' },
        { name: 'Barbara: new', detail: 'She signed up after the snapshot. The side database does not know her at all. Her row stays as it is.', view: 'live:  Barbara  ← keep this\nside:  (nothing)' },
        { name: 'Edsger: deleted by the job', detail: 'His whole row is gone from the live table. The audit log says that the job deleted it. So his row comes back.', view: 'last change: cleanup-job, whole row\nlive:  (nothing)\nside:  Edsger  ← bring back' },
        { name: 'Hedy: left on purpose', detail: 'Her row is gone as well. But she closed her account herself. Bringing her back would be wrong.', view: 'last change: customer, whole row\nlive:  (nothing)  ← leave it\nside:  Hedy' },
      ],
    },
    {
      kind: 'code',
      heading: 'Four tools for the repair',
      language: 'js',
      code: `const live = [{ id: 3, address: "" }, { id: 1, address: "1 Mill Lane" }];

// Work on a copy of a row. The live row stays as it is.
const copy = Object.assign({}, live[0]);
copy.address = "3 Park Rd";
console.log(live[0].address === "");              // true: not changed

// Is there a row with this id?
console.log(live.some((row) => row.id === 4));    // false

// "Was there a change at all, and was it by the job?"
const last = null;                                // no entry was found
if (last && last.by === "cleanup-job") console.log("restore");

// Put rows in order of their id, smallest first.
live.sort((a, b) => a.id - b.id);
console.log(live[0].id);                          // 1`,
      caption: 'In `last && last.by`, the second part only runs if the first one holds something. Without it, `null.by` would stop the program. `sort` gets a function that compares two rows: below 0 means a comes first.',
    },
    {
      kind: 'text',
      heading: 'Make the repair safe to run twice',
      body: 'Repairs get interrupted: a timeout, a lost connection, a batch that failed. You must be able to simply run the script again.\n\nSo make it **idempotent**. It should decide what to write from the side database and the audit log, never from "what it did last time". Running it twice then gives exactly the same result as running it once.\n\nAlso, let it report what it would change before it changes anything. Read that dry run. Does the count match the blast radius you found?',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Copy back only what was damaged',
      body: 'A full restore over the live database throws away every legitimate change since the backup. Restore into a side database, decide field by field, and copy back only the damaged values.',
    },
    {
      kind: 'summary',
      points: [
        'Stop the bleeding first: switch off whatever causes the damage.',
        'Find the blast radius with audit logs, job logs and comparisons, before you change anything.',
        'Restore a point-in-time copy into a side database. Never restore it over the live one.',
        'Choose a source of truth for each field: the side database if the damage was the last change, today\'s value if someone changed it since.',
        'Repair with a reviewed, tested, idempotent script. Check the result, tell the people affected, and write a postmortem.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Restoring the backup over the live database.', why: 'Every change since the backup is lost: new customers, new orders, and fixes customers made themselves.', fix: 'Restore into a side database, and copy back only the damaged values.' },
    { mistake: 'Starting the repair before switching off the job.', why: 'The job runs again and damages more data, perhaps including rows you already repaired.', fix: 'Stop the bleeding first. Then repair.' },
    { mistake: 'Running a one-off repair script straight on the live data.', why: 'An untested script can do more damage than the incident, and nobody has seen what it will change.', fix: 'Get it reviewed, dry-run it on a copy, compare its counts with the blast radius, then run it in batches.' },
  ],
  realWorld: [
    'Teams that keep an audit log of changes can usually repair damaged data field by field. Teams without one often have to guess.',
    'Hosted databases can restore a point-in-time copy as a new database, made for exactly this kind of side-by-side repair.',
    'After an incident like this, teams often make risky jobs report what they would change first. They also try them on a small sample before the full run.',
  ],
  activities: [
    {
      kind: 'order',
      id: 'recovery-order',
      title: 'Lead the Recovery',
      brief: 'Put the steps of the data recovery in order, from the first alarm to the postmortem.',
      difficulty: 3,
      xp: 120,
      hints: ['Stop the damage before you repair it.', 'You cannot repair what you have not measured, or check what you have not repaired.'],
      items: [
        { id: 'stop', label: 'Switch off the cleanup job' },
        { id: 'scope', label: 'Find which rows and fields the job changed, using the audit log' },
        { id: 'side', label: 'Restore a copy from just before the first bad run into a side database' },
        { id: 'script', label: 'Write the repair script, deciding each field from the audit log' },
        { id: 'test', label: 'Get the script reviewed, and dry-run it on a copy of the live data' },
        { id: 'run', label: 'Run the repair on the live database in small batches' },
        { id: 'verify', label: 'Compare again: no damaged rows are left' },
        { id: 'tell', label: 'Tell the customers affected what happened and what was repaired' },
        { id: 'postmortem', label: 'Write a blameless postmortem with action items' },
      ],
      orderingRules: [
        { before: 'stop', after: 'scope', reason: 'While the job still runs, the damage keeps growing, so the scope keeps changing.' },
        { before: 'scope', after: 'side', reason: 'You need to know when the damage began to choose the moment to restore to.' },
        { before: 'side', after: 'script', reason: 'The script reads the old values from the side database.' },
        { before: 'script', after: 'test', reason: 'You can only review and test a script once it is written.' },
        { before: 'test', after: 'run', reason: 'Never run an untested repair on the live data.' },
        { before: 'run', after: 'verify', reason: 'You can only check a repair after running it.' },
        { before: 'verify', after: 'tell', reason: 'Only once it is checked can you tell customers exactly what was repaired.' },
        { before: 'tell', after: 'postmortem', reason: 'The postmortem looks back on the whole incident, including how people were told.' },
      ],
    },
    {
      kind: 'code',
      id: 'small-decisions',
      title: 'Warm-Up: Small Decisions',
      brief: 'Write the small parts of a repair. `last` is the newest entry of the audit log for one value, such as `{ by: "customer" }`, or `null` if there is none.',
      difficulty: 2,
      xp: 50,
      hints: [
        'Job 1: `return Object.assign({}, row);`.',
        'Job 2: `if (last && last.by === "cleanup-job") return "side";`, and below it `return "live";`.',
        'Job 3: `if (stillThere) return false;`. Then use job 2: `return whichValue(last) === "side";`.',
        'Job 4: `return rows.sort((a, b) => a.id - b.id);`.',
      ],
      starterCode: `// 1. Give back a copy of the row, so that the original stays as it is.
function copyRow(row) {

}

// 2. Which value is right? Give back "side" if the newest change
//    was made by "cleanup-job", and "live" in all other cases.
//    last may be null: then nobody changed the value.
function whichValue(last) {

}

// 3. Must a whole row come back from the side database?
//    Only if it is not there any more, and "cleanup-job" deleted it.
//    stillThere is true or false. Give back true or false.
function mustComeBack(stillThere, last) {

}

// 4. Give back the rows in order of their id, smallest first.
function inOrder(rows) {

}

// Try it:
console.log(whichValue({ by: "customer" }));
console.log(whichValue(null));
console.log(mustComeBack(false, { by: "cleanup-job" }));
console.log(inOrder([{ id: 2 }, { id: 1 }]));
`,
      tests: [
        beCheck('t1', 'copyRow gives a copy, not the same object', 'const row = { id: 1, address: "A" }; const copy = copyRow(row); gave("copyRow", copy, { id: 1, address: "A" }); must(copy !== row, "copyRow gave back the same object. Changing it would change the live row too.");'),
        beCheck('t2', 'The job was last: the side database is right', 'gave("whichValue, when the job was last,", whichValue({ by: "cleanup-job" }), "side");'),
        beCheck('t3', 'A customer was last, or nobody: the live value is right', 'gave("whichValue, when a customer was last,", whichValue({ by: "customer" }), "live"); let got; try { got = whichValue(null); } catch (e) { must(false, "whichValue(null) stopped with an error. Check first whether last holds something."); } gave("whichValue(null)", got, "live");'),
        beCheck('t4', 'Only a row that the job deleted comes back', 'gave("mustComeBack for a row the job deleted", mustComeBack(false, { by: "cleanup-job" }), true); gave("mustComeBack for a row the customer deleted", mustComeBack(false, { by: "customer" }), false); gave("mustComeBack for a row that is still there", mustComeBack(true, { by: "cleanup-job" }), false);'),
        beCheck('t5', 'The rows are sorted by id', 'gave("inOrder for the ids 10, 9, 2", inOrder([{ id: 10 }, { id: 9 }, { id: 2 }]), [{ id: 2 }, { id: 9 }, { id: 10 }]);'),
      ],
      solution: `function copyRow(row) {
  return Object.assign({}, row);
}

function whichValue(last) {
  if (last && last.by === "cleanup-job") return "side";
  return "live";
}

function mustComeBack(stillThere, last) {
  if (stillThere) return false;
  return whichValue(last) === "side";
}

function inOrder(rows) {
  return rows.sort((a, b) => a.id - b.id);
}

console.log(whichValue({ by: "customer" }));
console.log(whichValue(null));
console.log(mustComeBack(false, { by: "cleanup-job" }));
console.log(inOrder([{ id: 2 }, { id: 1 }]));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'merge-repair',
      title: 'Repair Without Losing Anything',
      brief: 'The starter restores the whole snapshot, which throws away two days of real changes. Write a repair that puts back only what the cleanup job damaged.',
      difficulty: 5,
      xp: 240,
      hints: [
        'Go through current. Copy each row with Object.assign({}, row), so you do not change the input.',
        'For each field in FIELDS, find lastChange(audit, row.id, field). If it exists and its by is JOB, take the value from the snapshot row with the same id.',
        'Then go through snapshot. A row that is missing from current, whose last "row" change was by JOB, was deleted by the job: add a copy back. If a customer deleted it, leave it out.',
        'Finish with result.sort((a, b) => a.id - b.id).',
      ],
      starterCode: `${RECOVERY_DATA}
// repair(snapshot, current, audit): give back a NEW list of customers, sorted by id.
// 1. Start from current, so every new or changed row is kept. Do not change
//    the current list or its rows: work on copies.
// 2. For each field in FIELDS: if the newest audit entry for that field of that
//    row is by JOB, put back the value from the snapshot.
// 3. Rows in the snapshot but missing from current: if the newest "row" entry
//    is by JOB, the job deleted it, so add it back. Otherwise leave it out.
// The repair must be idempotent: running it again on its own result changes nothing.
function repair(snapshot, current, audit) {
  // For now: restore everything from the snapshot, like a full restore would.
  return snapshot.map((row) => Object.assign({}, row));
}
${RECOVERY_RUN}`,
      tests: [
        repairing('t1', 'Ada\'s address, cleared by the job, comes back from the snapshot', 'same("The address of Ada", customer(1, "Ada").address, "1 Mill Lane");'),
        repairing('t2', 'Grace keeps the address and email she changed after the job ran', 'same("The address of Grace", customer(2, "Grace").address, "9 River Rd"); same("The email of Grace", customer(2, "Grace").email, "grace@new.example");'),
        repairing('t3', 'Barbara, who signed up after the snapshot, is kept', 'same("The name of customer 5", customer(5, "Barbara").name, "Barbara");'),
        repairing('t4', 'Edsger, deleted by the job, comes back', 'same("The address of Edsger", customer(4, "Edsger").address, "4 Bridge St");'),
        repairing('t5', 'Hedy, who closed her own account, stays deleted', 'must(!result.some((r) => r.id === 6), "Hedy (id 6) is in the result, but she closed her account herself.");'),
        repairing('t6', 'The result holds customers 1 to 5, sorted by id, with Alan untouched', 'same("The list of ids", result.map((x) => x.id), [1, 2, 3, 4, 5]); same("The address of Alan", customer(3, "Alan").address, "3 Park Rd");'),
        repairing('t7', 'Running the repair again on its own result changes nothing', 'const before = JSON.stringify(result); const twice = JSON.stringify(repair(snapshot, result, audit)); must(twice === before, "The second run gave a different list: " + twice);'),
        repairing('t8', 'The live list given to repair is not changed', 'same("The number of rows in the live list", current.length, 4); same("The address of Ada in the live list", current[0].address, "");'),
      ],
      solution: `${RECOVERY_DATA}
function repair(snapshot, current, audit) {
  const result = [];
  // 1 and 2: keep every current row, and put back fields the job damaged.
  for (const row of current) {
    const copy = Object.assign({}, row);
    const before = snapshot.find((r) => r.id === row.id);
    if (before) {
      for (const field of FIELDS) {
        const last = lastChange(audit, row.id, field);
        if (last && last.by === JOB) copy[field] = before[field];
      }
    }
    result.push(copy);
  }
  // 3: put back rows that the job deleted.
  for (const before of snapshot) {
    const stillThere = current.some((r) => r.id === before.id);
    const last = lastChange(audit, before.id, "row");
    if (!stillThere && last && last.by === JOB) result.push(Object.assign({}, before));
  }
  return result.sort((a, b) => a.id - b.id);
}
${RECOVERY_RUN}`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'recovery-check',
      title: 'Recovery Review',
      brief: 'Make the hard calls of a data recovery, and explain them.',
      difficulty: 4,
      xp: 150,
      passThreshold: 0.8,
      hints: ['Ask what else would be lost or damaged by each choice.', 'Decide field by field, from who changed it last.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'A manager says: "We have a backup from 13 December, 01:59. Restore it over the live database, and we are done." What is wrong with that?',
          options: [
            { id: 'a', text: 'Every change since then would be lost: new customers, new orders and addresses customers fixed themselves.' },
            { id: 'b', text: 'Nothing. A backup from just before the damage is exactly right.', feedback: 'It is right for the damaged fields only. Everything else in the database has moved on since.' },
            { id: 'c', text: 'Backups cannot be restored after two days.', feedback: 'They can. The problem is what a full restore would throw away.' },
          ],
          correct: ['a'],
          explanation: 'Restore into a side database, and copy back only what the job damaged.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'You find the bug at 16:00. The job runs at 02:00 every night. What do you do first?',
          options: [
            { id: 'a', text: 'Switch the job off, so it cannot run again tonight.' },
            { id: 'b', text: 'Start writing the repair script, since it will take hours.', feedback: 'If the job runs again tonight, it damages more rows, perhaps ones you have just repaired.' },
            { id: 'c', text: 'Email every customer.', feedback: 'Telling people matters, but first stop the damage from growing.' },
          ],
          correct: ['a'],
          explanation: 'Stop the bleeding first. Every other step assumes the damage has stopped.',
        },
        {
          id: 'q3', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'const audit = [\n  { id: 7, field: "email", by: "customer" },\n  { id: 7, field: "email", by: "cleanup-job" },\n];\nlet last = null;\nfor (const entry of audit) {\n  if (entry.id === 7 && entry.field === "email") last = entry;\n}\nconsole.log(last.by === "cleanup-job" ? "restore" : "keep");',
          accept: ['restore'],
          explanation: 'The newest entry is the job\'s change. Nobody fixed it afterwards, so the value from the side database is the truth.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'The audit log shows the job cleared Omar\'s address, and Omar has not changed it since. The side database has his old address. The delivery service has the address of the parcel he received yesterday, which is different. Which source is most likely right?',
          options: [
            { id: 'a', text: 'Check with care: the delivery address may be a gift or a work address. Prefer the side database, and treat the difference as a question for support.' },
            { id: 'b', text: 'Always the delivery service, because it is newer.', feedback: 'A parcel can go to a friend or an office. Newer is not always the customer\'s own address.' },
            { id: 'c', text: 'Leave it empty, since the sources disagree.', feedback: 'Then the damage stays. A careful choice plus a follow-up beats doing nothing.' },
          ],
          correct: ['a'],
          explanation: 'The side database holds what Omar himself had saved. Other systems are useful evidence, but each has its own meaning. Flag real conflicts for a person to check.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept',
          prompt: 'The repair script fails half-way, after 3,000 of 7,000 rows. Why is it important that it is idempotent?',
          options: [
            { id: 'a', text: 'You can simply run it again from the start. Rows already repaired come out exactly the same.' },
            { id: 'b', text: 'Idempotent scripts can never fail.', feedback: 'They can fail like any other code. Being idempotent means a re-run is safe.' },
            { id: 'c', text: 'It makes the script faster.', feedback: 'It is about being safe to repeat, not about speed.' },
          ],
          correct: ['a'],
          explanation: 'Because it decides from the side database and the audit log, not from what it did before, running it twice gives the same result as once.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept',
          prompt: 'Select ALL the good action items for this incident\'s postmortem.',
          options: [
            { id: 'a', text: 'Jobs that change customer data first report what they would change, and a person checks the count' },
            { id: 'b', text: 'Run new jobs on a small sample before the full run' },
            { id: 'c', text: 'Alert when a nightly job changes far more rows than usual' },
            { id: 'd', text: 'Ask developers to write fewer bugs', feedback: 'There is nothing concrete to do or to check. Good action items change the system.' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: 'Each of these would have caught the bug on its first night, or limited the damage to a few rows.',
        },
      ],
    },
  ],
  masteryRequires: ['merge-repair', 'recovery-order', 'recovery-check'],
};

/** Lessons keyed by topic id. */
export const realOpsLessons: Record<TopicId, Lesson> = {
  'real.memory-leaks': memoryLeaks,
  'real.bottlenecks': bottlenecks,
  'real.deploy-failures': deployFailures,
  'real.bad-migrations': badMigrations,
  'real.restore-backup': restoreBackup,
  'real.data-recovery': dataRecovery,
};
