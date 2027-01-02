import type { CodeTest, Lesson, TopicId } from '../types';
import { beCheck } from './be-kit';

/**
 * Lessons for: arch.caching, arch.queues, arch.scaling, arch.load-balancing, arch.db-scaling, arch.high-availability.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). Each
 * lesson only uses ideas from its own topic and its prerequisites; `npm test`
 * checks this, and runs every trace and code lab.
 *
 * Prerequisite chains worth knowing while editing:
 * - caching sits on web.caching and arch.layered. Databases, promises and
 *   try/catch are NOT in that chain: "database" is a new word, and the lab's
 *   slow database answers through a callback and setTimeout.
 * - queues sits on be.background-jobs, so promises, async/await, try/catch,
 *   idempotency, retries and workers are known.
 * - scaling, load-balancing and high-availability sit on arch.monolith only.
 *   Databases, sessions, caches, headers, deploying and the word "endpoint"
 *   are not in those chains: they are avoided or defined as new words. New
 *   words do not carry over between lessons, so each lesson defines its own.
 * - db-scaling adds the database module (SQL, PostgreSQL, indexes, pooling),
 *   but not transactions, promises or the word "asynchronous".
 * - `Date` is taught later, so clocks are plain numbers of seconds.
 */

/* ================================================================== */
/* arch.caching                                                         */
/* ================================================================== */

/* Checks for the labs of this file. Each says in plain words what it found. */

/** Each call (code) gives back exactly this value. */
const gives = (id: string, description: string, ...pairs: [call: string, want: unknown][]): CodeTest =>
  beCheck(id, description, pairs.map(([call, want]) => `gave(${JSON.stringify(call)}, ${call}, ${JSON.stringify(want)});`).join(' '));

/** Each number (code) is as good as equal to this one. Sums with decimals have tiny rounding errors. */
const near = (id: string, description: string, ...sums: [what: string, got: string, want: number][]): CodeTest =>
  beCheck(id, description, sums.map(([what, got, want]) => `{ const got = ${got}; must(got !== undefined, ${JSON.stringify(what)} + " is undefined. Is there a return?"); must(typeof got === "number" && Math.abs(got - ${want}) < 1e-9, ${JSON.stringify(what)} + " is " + show(got) + ". It should be about ${Number(want.toFixed(6))}."); }`).join(' '));

const CACHE_ASIDE_TRACE = `const cache = {};
let dbReads = 0;
function readDb(id) {
  dbReads = dbReads + 1;
  return "Lamp #" + id;
}
function getProduct(id, now) {
  const entry = cache[id];
  if (entry !== undefined && now < entry.expiresAt) {
    return entry.value + " (hit)";
  }
  const value = readDb(id);
  cache[id] = { value: value, expiresAt: now + 60 };
  return value + " (miss)";
}
console.log(getProduct(7, 0));
console.log(getProduct(7, 10));
console.log(getProduct(7, 75));
console.log("database reads:", dbReads);`;

const CACHE_LAB_CHECKS = `
// These lines check your work. Leave them as they are.
const results = { names: [] };
getProduct(7, (p) => results.names.push(p.name));
getProduct(7, (p) => results.names.push(p.name));
getProduct(7, (p) => results.names.push(p.name));
setTimeout(() => {
  results.afterBurst = dbCalls;
  getProduct(7, (p) => { results.hitName = p.name; });
  results.afterHit = dbCalls;
  now = 61; // jump past the TTL
  getProduct(7, () => { results.afterExpiry = dbCalls; });
}, 500);
setTimeout(() => {
  invalidate(7);
  getProduct(7, () => { results.afterInvalidate = dbCalls; });
  console.log("database calls:", dbCalls, "| answers to the first three requests:", results.names.length);
}, 1000);
`;

const CACHE_LAB_TOP = `// A small model of an application cache in front of a slow database.
// The "database" answers after 100 ms, through a callback.
// Real apps use a real database and often a shared cache such as Redis,
// but the steps are the same.
let dbCalls = 0;
function dbFindProduct(id, done) {
  dbCalls = dbCalls + 1;
  setTimeout(() => done({ id: id, name: "Product " + id }), 100);
}

let now = 0;        // the clock, in seconds. The checks below move it forward.
const TTL = 60;     // keep each copy for 60 seconds
const cache = {};   // key -> { value, expiresAt }
const waiting = {}; // key -> list of callbacks waiting for the same database read
`;

const caching: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Follow a cache-aside read through a hit, a miss and an expired copy.' },
    { id: 'o2', text: 'Choose how to keep cached data fresh after a write: a TTL, deleting the key, or a versioned key.' },
    { id: 'o3', text: 'Explain a cache stampede, and stop one with single flight.' },
    { id: 'o4', text: 'Decide where a cache should live, what its keys must contain, and what not to cache.' },
  ],
  newTerms: [
    { term: 'application cache', plain: 'A store of ready answers kept by your server code, so it does not ask the database again for the same thing.', concept: 'caching' },
    { term: 'database', plain: 'A program that stores an app\'s data safely, so it can be found again later. Asking it takes far longer than reading memory.', concept: 'database' },
    { term: 'cache hit', plain: 'The answer was already in the cache, so it is used straight away.' },
    { term: 'cache miss', plain: 'The answer was not in the cache, or was too old, so the app has to ask the database.' },
    { term: 'TTL', plain: 'Short for "time to live": how many seconds a cached copy may be used before it expires. It works like max-age.' },
    { term: 'cache-aside', plain: 'The most common caching pattern. Your code looks in the cache first. On a miss, it reads the database and puts a copy in the cache.', concept: 'cache-aside' },
    { term: 'invalidate', plain: 'Remove or replace a cached copy because the real data changed.' },
    { term: 'write-through', plain: 'Every write updates the database and the cache together, so the cache always holds the latest copy.', concept: 'cache-aside' },
    { term: 'write-behind', plain: 'Writes go to the cache first, and are saved to the database a little later. Fast, but recent writes are lost if the cache fails first.' },
    { term: 'cache stampede', plain: 'A popular cached copy expires, and many requests miss at the same moment. They all ask the database at once.', concept: 'cache-aside' },
    { term: 'single flight', plain: 'When many requests miss the same key at once, only the first one reads the database. The others wait and share its answer.' },
    { term: 'Redis', plain: 'A very fast program that keeps data in memory and shares it with many other programs. A popular choice for a shared cache.' },
    { term: 'eviction', plain: 'Removing entries from a full cache to make room for new ones.' },
    { term: 'LRU', plain: 'Short for "least recently used". When the cache is full, it removes the entry nobody has read for the longest time.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'An application cache is like a café counter',
      intro: 'A busy café does not make every sandwich from scratch while you wait. It keeps popular ones ready on the counter. Your app can do the same with its answers.',
      pairs: [
        { icon: '🍳', everyday: 'The kitchen: slow, but it can make anything', idea: 'The [[database]]: the real data, slow to ask' },
        { icon: '🥪', everyday: 'Ready sandwiches on the counter', idea: 'The [[application cache]]: ready answers in memory' },
        { icon: '📅', everyday: 'A "sell by 10:30" label on each sandwich', idea: 'A [[TTL]]: how long a copy may be used' },
        { icon: '🔔', everyday: 'Counter empty? Ask the kitchen, and put a spare on the counter', idea: '[[cache-aside]]: on a miss, read the database and keep a copy' },
        { icon: '🧑', everyday: 'At 10:30 fifty people shout at the kitchen at once', idea: 'A [[cache stampede]]: many misses at the same moment' },
      ],
      limits: 'You can see that a sandwich is old. A stale cached answer looks exactly like a fresh one, so nobody notices it is wrong. And a café bins old sandwiches, while a cache can keep serving an old answer until something removes it.',
    },
    {
      kind: 'text',
      heading: 'From the browser\'s cache to your own',
      body: 'You have seen how a browser keeps copies of files, as the server\'s Cache-Control header allows. Now the copies move inside your server.\n\nMany requests ask for the same data: the same product page, the same top-ten list. Each time, the server asks the [[database]]. That can take several milliseconds, and the database can only answer so many questions at once.\n\nAn **[[application cache]]** keeps recent answers in memory. Reading memory takes far less than a millisecond. In a layered app, the cache usually sits next to the data access code: the repository looks in the cache before it asks the database.',
    },
    {
      kind: 'text',
      heading: 'Cache-aside: look first, fill on a miss',
      body: 'The most common pattern is called **[[cache-aside]]**. Your code does four steps:\n\n1. Look in the cache for the key, such as `product:7`.\n2. A **[[cache hit]]**? Use the copy. You are done.\n3. A **[[cache miss]]**? Read the database.\n4. Store a copy in the cache with a **[[TTL]]**, then answer.\n\nThe TTL works like max-age. Once it runs out, the copy is treated as missing, and the next request reads fresh data.',
    },
    {
      kind: 'code',
      heading: 'Cache-aside in a few lines',
      language: 'js',
      code: 'function getProduct(id) {\n  const key = "product:" + id;\n  const copy = cache.get(key);            // 1. look in the cache\n  if (copy !== undefined) return copy;    // 2. hit: no database at all\n  const product = db.findProduct(id);     // 3. miss: ask the database\n  cache.set(key, product, 60);            // 4. keep a copy for 60 seconds\n  return product;\n}',
      caption: 'This model pretends the database answers at once. Real database calls take time, and the code lab handles that with a callback.',
    },
    {
      kind: 'trace',
      heading: 'Watch a hit, a miss and an expired copy',
      intro: 'The clock is a plain number of seconds. Each copy stays fresh for 60 seconds.',
      code: CACHE_ASIDE_TRACE,
      steps: [
        { line: 16, say: 'At second 0, someone asks for product 7.', vars: { dbReads: '0', cache: '{}' } },
        { line: 8, say: 'Nothing is stored under 7 yet, so entry is undefined.', vars: { dbReads: '0', cache: '{}', entry: 'undefined' } },
        { line: 12, say: 'A miss. The code reads the database, and dbReads goes up to 1.', vars: { dbReads: '1', cache: '{}', entry: 'undefined', value: '"Lamp #7"' } },
        { line: 13, say: 'It keeps a copy that expires at second 60.', vars: { dbReads: '1', cache: '{ 7: { value: "Lamp #7", expiresAt: 60 } }', entry: 'undefined', value: '"Lamp #7"' } },
        { line: 16, say: 'The answer is printed.', vars: { dbReads: '1', cache: '{ 7: { value: "Lamp #7", expiresAt: 60 } }' }, out: 'Lamp #7 (miss)' },
        { line: 9, say: 'At second 10, entry exists, and 10 is less than 60. The copy is fresh.', vars: { dbReads: '1', cache: '{ 7: { value: "Lamp #7", expiresAt: 60 } }', entry: '{ value: "Lamp #7", expiresAt: 60 }' } },
        { line: 17, say: 'A hit. No database read: dbReads is still 1.', vars: { dbReads: '1', cache: '{ 7: { value: "Lamp #7", expiresAt: 60 } }' }, out: 'Lamp #7 (hit)' },
        { line: 9, say: 'At second 75, the copy is still there, but 75 is not less than 60. It has expired.', vars: { dbReads: '1', cache: '{ 7: { value: "Lamp #7", expiresAt: 60 } }', entry: '{ value: "Lamp #7", expiresAt: 60 }' } },
        { line: 13, say: 'So the code reads the database again, and stores a new copy until second 135.', vars: { dbReads: '2', cache: '{ 7: { value: "Lamp #7", expiresAt: 135 } }', entry: '{ value: "Lamp #7", expiresAt: 60 }', value: '"Lamp #7"' } },
        { line: 18, say: 'Another miss is printed.', vars: { dbReads: '2', cache: '{ 7: { value: "Lamp #7", expiresAt: 135 } }' }, out: 'Lamp #7 (miss)' },
        { line: 19, say: 'Three requests, but only two database reads.', vars: { dbReads: '2', cache: '{ 7: { value: "Lamp #7", expiresAt: 135 } }' }, out: 'database reads: 2' },
      ],
    },
    {
      kind: 'text',
      heading: 'When the data changes',
      body: 'Suppose the lamp\'s price changes in the database. The cache still holds the old price. Every cache has this problem. An old programmers\' joke says there are only two hard things in computing: [[invalidate|invalidating]] caches and naming things.\n\nYou have a few choices:\n\n- **TTL only.** Accept old data for at most the TTL. Fine for a list of popular articles. Wrong for a price.\n- **Delete on write.** Update the database first, then delete the key. The next read misses and fetches the new data.\n- **[[write-through|Write-through]].** Write the new value to the database and the cache together.\n- **Versioned keys.** Put a version in the key, such as `product:7:v8`. A change bumps the version, so old copies are never read again. It is the same trick as versioned file names.\n\nKeep a TTL even when you delete on write. If a delete is ever missed, the TTL still limits how long the old copy lives.\n\nYou may also hear of **[[write-behind]]**: write to the cache now and save to the database later. It is fast, but if the cache fails first, recent writes are lost.',
    },
    {
      kind: 'code',
      heading: 'Delete on write',
      language: 'js',
      code: `function changePrice(id, price) {
  db.savePrice(id, price);          // 1. the real data first
  cache.delete("product:" + id);    // 2. then remove the old copy
}`,
      caption: 'The next reader misses, and fetches the new price. This cache has a delete function. In a plain object you write `delete cache[key];`.',
    },
    {
      kind: 'text',
      heading: 'Where the cache lives',
      body: '- **In your app\'s own memory.** The fastest choice: no network at all. But each running copy of your app has its own cache. Delete a key in one copy, and the others still hold the old value. A restart empties it.\n- **A shared cache, such as [[Redis]] or Memcached.** One cache that every copy of the app uses. Each read is a short trip over the network, still usually much faster than the database. A delete is seen by everyone.\n\nMemory is limited, so a cache cannot keep everything. When it is full, it removes entries: this is **[[eviction]]**. A common rule is **[[LRU]]**: remove what nobody has read for the longest time. Memcached does this by default. Redis does it only when you set an eviction policy, such as allkeys-lru.',
    },
    {
      kind: 'text',
      heading: 'Keys, and what not to cache',
      body: 'A key must include everything the answer depends on. A product page in French needs a different key from the English one: `page:product:7:fr`.\n\nBe most careful with private data. If a basket is cached under the key `basket`, the second user sees the first user\'s basket. Put the user in the key, `basket:user:42`, or do not cache it at all.\n\nSome data should not be cached:\n\n- data that changes every second, such as a live score;\n- numbers that must be exactly right at this moment, such as the stock left at checkout or an account balance.\n\nRead those straight from the database.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Put everything the answer depends on in the key',
      body: 'A key that forgets the user, the language or the page number serves one person\'s answer to someone else. With private data, that is a data leak. Before you cache an answer, ask: "Could two different requests share this key and need different answers?"',
    },
    {
      kind: 'text',
      heading: 'The stampede',
      body: 'Imagine the home page is cached with a TTL of 60 seconds. It gets 500 requests a second.\n\nAt second 60 the copy expires. In the time one database read takes, hundreds of requests arrive. Every one of them misses, and every one asks the database for the same thing. The database slows down under the load, so even more requests pile up. This is a **[[cache stampede]]**, also called a thundering herd.\n\nWays to stop it:\n\n- **[[single flight|Single flight]].** The first miss starts the database read. Later misses for the same key wait for that one answer.\n- **Refresh early.** Fetch a new copy shortly before the old one expires, while the old one is still served.\n- **Vary the TTLs.** Add a few random seconds to each TTL, so thousands of keys do not expire in the same second.\n- **A lock in a shared cache.** When many servers share a cache, the first server to take a lock refills the key. The others wait or briefly serve the old copy.',
    },
    {
      kind: 'sequence',
      heading: 'Single flight: three misses, one database read',
      intro: 'Three requests for the same product arrive in the same moment, just after its copy expired.',
      lanes: [
        { id: 'req', label: 'Requests', icon: '📬', sub: 'A, B and C' },
        { id: 'app', label: 'Your app', icon: '🖥️', sub: 'cache-aside code' },
        { id: 'cache', label: 'Cache', icon: '🗃️', sub: 'in memory' },
        { id: 'db', label: 'Database', icon: '🗄️', sub: 'slow to ask' },
      ],
      steps: [
        { from: 'req', to: 'app', label: 'A: product 7', note: 'Request A asks for product 7.' },
        { from: 'app', to: 'cache', label: 'product:7?', note: 'The app looks in the cache first.' },
        { from: 'cache', to: 'app', label: 'miss', note: 'The copy has just expired.', tone: 'bad' },
        { from: 'app', to: 'db', label: 'read product 7', note: 'A starts the database read, and the app notes that a read of product:7 is on its way.' },
        { from: 'req', to: 'app', label: 'B and C: product 7', note: 'B and C arrive and miss too. The app sees a read already on its way, so they join the wait. No new database reads.' },
        { from: 'db', to: 'app', label: 'product 7', note: 'The one database read answers.' },
        { from: 'app', to: 'cache', label: 'store for 60 s', note: 'The app keeps a fresh copy with a TTL.' },
        { from: 'app', to: 'req', label: 'product 7, to A, B and C', note: 'All three get the same answer. Without single flight, the database would have been asked three times.', tone: 'good' },
      ],
    },
    {
      kind: 'trace',
      heading: 'A list of callbacks that wait',
      intro: 'How can a request wait for the read of somebody else? It leaves its callback on a list. This model only shows the waiting, without the cache. In real code, the answer comes later by itself.',
      code: `const waiting = {};
let reads = 0;
function ask(key, done) {
  if (waiting[key] !== undefined) {
    waiting[key].push(done);
    return;
  }
  waiting[key] = [done];
  reads = reads + 1;
}
function answer(key, value) {
  const list = waiting[key];
  delete waiting[key];
  for (const done of list) done(value);
}
ask("product:7", (v) => console.log("A got " + v));
ask("product:7", (v) => console.log("B got " + v));
answer("product:7", "Lamp");
console.log("database reads: " + reads);`,
      steps: [
        { line: 1, say: 'For each key, this object will hold a list of callbacks. Nobody waits yet.', vars: { waiting: '{}' } },
        { line: 2, say: 'A counter for the database reads.', vars: { waiting: '{}', reads: '0' } },
        { line: 16, say: 'Request A misses, and asks. Its callback says what to do with the answer.', vars: { waiting: '{}', reads: '0' } },
        { line: 8, say: 'There is no list for this key, so A is the first. It starts a list with its own callback.', vars: { waiting: '{ "product:7": [A] }', reads: '0' } },
        { line: 9, say: 'A also starts the one database read.', vars: { waiting: '{ "product:7": [A] }', reads: '1' } },
        { line: 17, say: 'Request B misses too, a moment later.', vars: { waiting: '{ "product:7": [A] }', reads: '1' } },
        { line: 5, say: 'This time a list exists: a read is on its way. B adds its callback and returns. No second read.', vars: { waiting: '{ "product:7": [A, B] }', reads: '1' } },
        { line: 18, say: 'The database answers.', vars: { waiting: '{ "product:7": [A, B] }', reads: '1' } },
        { line: 12, say: 'First keep the list in a variable of its own.', vars: { waiting: '{ "product:7": [A, B] }', reads: '1', list: '[A, B]' } },
        { line: 13, say: 'Then clear the key. The next miss must start a new read.', vars: { waiting: '{}', reads: '1', list: '[A, B]' } },
        { line: 14, say: 'Call every callback with the answer. A is first.', vars: { waiting: '{}', reads: '1', list: '[A, B]' }, out: 'A got Lamp' },
        { line: 14, say: 'B gets the same answer.', vars: { waiting: '{}', reads: '1', list: '[A, B]' }, out: 'B got Lamp' },
        { line: 19, say: 'Two requests were answered with one read.', vars: { waiting: '{}', reads: '1' }, out: 'database reads: 1' },
      ],
    },
    {
      kind: 'summary',
      points: [
        'Cache-aside: look in the cache, and on a miss, read the database and keep a copy with a TTL.',
        'Cached data goes stale when the database changes. Delete the key on write, or use versioned keys, and keep a TTL as a safety net.',
        'A stampede is many misses for one key at the same moment. Single flight lets one request read the database while the others wait for its answer.',
        'An in-memory cache is fastest but separate in every copy of the app. A shared cache such as Redis is the same for everyone.',
        'Keys must include everything the answer depends on, especially the user. Do not cache numbers that must be exact right now.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Updating the database but leaving the old copy in the cache.', why: 'Users keep seeing the old data until the TTL runs out, which may be hours.', fix: 'Delete the key after every write that changes the data, and keep a TTL as a safety net.' },
    { mistake: 'Caching private data under a key without the user in it.', why: 'The next user who asks for that key gets someone else\'s data.', fix: 'Put the user id in the key, such as basket:user:42, or do not cache private data.' },
    { mistake: 'Giving thousands of keys exactly the same TTL, all filled at startup.', why: 'They all expire in the same second, and the database is hit by a wave of misses.', fix: 'Add a few random seconds to each TTL, and use single flight for popular keys.' },
  ],
  realWorld: [
    'Shops cache product pages for a minute or so, and delete the key when a product is edited.',
    'News sites keep their home page in a shared cache, so a sudden crowd hardly touches the database.',
    'Many teams run Redis next to their app as the shared cache for every running copy.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'cache-warmup',
      title: 'Fresh, Named and Deleted',
      brief: 'Three small jobs around a cache: see if a copy is fresh, build a good key, and repair a price that stays old.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: both must be true: `return entry !== undefined && now < entry.expiresAt;`.',
        'Job 2: the basket depends on the user, so the user goes in the key: `return "basket:user:" + userId;`.',
        'Job 3: after the line that changes the database, add `delete cache["product:" + id];`.',
      ],
      starterCode: `// 1. entry is a copy such as { value: "Lamp", expiresAt: 60 }.
//    It is undefined when the cache holds nothing.
//    Give back true when there is a copy and now is before expiresAt.
//    Otherwise give back false.
function isFresh(entry, now) {

}

// 2. Repair this key. Every user gets the same basket.
//    The key for user 42 must be "basket:user:42".
function basketKey(userId) {
  return "basket";
}

const database = { 7: 20 };                                   // id -> price
const cache = { "product:7": { value: 20, expiresAt: 600 } }; // the copies

// 3. Repair this. The price changes in the database,
//    but the cache keeps the old copy. Delete that copy too.
function changePrice(id, price) {
  database[id] = price;
}

console.log(isFresh(cache["product:7"], 10));
console.log(basketKey(42));
changePrice(7, 25);
console.log(cache);
`,
      tests: [
        gives('t1', 'A copy is fresh before its time runs out', ['isFresh({ value: "Lamp", expiresAt: 60 }, 59)', true], ['isFresh({ value: "Lamp", expiresAt: 60 }, 60)', false], ['isFresh({ value: "Lamp", expiresAt: 60 }, 75)', false]),
        gives('t2', 'A missing copy is not fresh', ['isFresh(undefined, 10)', false]),
        gives('t3', 'Each user has a key of their own', ['basketKey(42)', 'basket:user:42'], ['basketKey(7)', 'basket:user:7']),
        beCheck('t4', 'changePrice changes the database and deletes the old copy', 'cache["product:8"] = { value: 5, expiresAt: 600 }; cache["product:9"] = { value: 1, expiresAt: 600 }; changePrice(8, 6); same("The price of product 8 in the database", database[8], 6); must(!("product:8" in cache), "The cache still holds the old copy of product 8."); must("product:9" in cache, "The copy of product 9 is gone too. Delete only the one that changed.");'),
      ],
      solution: `function isFresh(entry, now) {
  return entry !== undefined && now < entry.expiresAt;
}

function basketKey(userId) {
  return "basket:user:" + userId;
}

const database = { 7: 20 };                                   // id -> price
const cache = { "product:7": { value: 20, expiresAt: 600 } }; // the copies

function changePrice(id, price) {
  database[id] = price;
  delete cache["product:" + id];
}

console.log(isFresh(cache["product:7"], 10));
console.log(basketKey(42));
changePrice(7, 25);
console.log(cache);
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'single-flight-lab',
      title: 'One Database Read, Not Three',
      brief: 'This cache-aside code works, but three misses at the same moment cause three database reads. Add `invalidate`, then add single flight so that only one read happens.',
      difficulty: 4,
      xp: 190,
      hints: [
        'invalidate needs one line: `delete cache["product:" + id];`',
        'Before calling dbFindProduct, check `waiting[key] !== undefined`. If so, `waiting[key].push(done);` and return.',
        'Otherwise set `waiting[key] = [done];` before you call dbFindProduct.',
        'Inside the database callback: `const callbacks = waiting[key];`, then `delete waiting[key];`, then loop over callbacks and call each one with product. Remove the old `done(product);` line.',
      ],
      starterCode: `${CACHE_LAB_TOP}
// getProduct already does cache-aside with a TTL.
// But three requests that miss at the same moment cause three database reads.
function getProduct(id, done) {
  const key = "product:" + id;
  const entry = cache[key];
  if (entry !== undefined && now < entry.expiresAt) {
    done(entry.value); // hit: answer from the cache
    return;
  }
  // 2. Single flight. If waiting[key] already exists, a read is on its way:
  //    push done onto that list and return.
  //    Otherwise start a new list: waiting[key] = [done].
  dbFindProduct(id, (product) => {
    cache[key] = { value: product, expiresAt: now + TTL };
    // 3. Take the list from waiting[key], delete waiting[key],
    //    then call every callback in the list with product.
    //    (This line then goes away.)
    done(product);
  });
}

// 1. invalidate(id): delete the cached copy of this product,
//    so the next request reads the database.
function invalidate(id) {
  // your code here
}
${CACHE_LAB_CHECKS}`,
      tests: [
        beCheck('t1', 'Three requests that miss at the same moment cause only one database read', 'same("After three requests at the same moment, the number of database reads", results.afterBurst, 1);'),
        beCheck('t2', 'All three of those requests still get the product', 'same("The list of answers to the first three requests", results.names, ["Product 7", "Product 7", "Product 7"]);'),
        beCheck('t3', 'A fresh copy is used without asking the database', 'same("The answer to a request with a fresh copy", results.hitName, "Product 7"); same("The number of extra database reads for a fresh copy", results.afterHit - results.afterBurst, 0);'),
        beCheck('t4', 'After the TTL runs out, the next request reads the database again', 'must(results.afterExpiry !== undefined, "The request after the TTL never got an answer. Was waiting[key] deleted?"); same("The number of new database reads after the TTL", results.afterExpiry - results.afterHit, 1);'),
        beCheck('t5', 'After invalidate, the next request reads the database again', 'must(results.afterInvalidate !== undefined, "The request after invalidate never got an answer."); same("The number of new database reads after invalidate", results.afterInvalidate - results.afterExpiry, 1);'),
        beCheck('t6', 'No request is left waiting at the end', 'same("The list of keys in waiting", Object.keys(waiting), []);'),
      ],
      solution: `${CACHE_LAB_TOP}
function getProduct(id, done) {
  const key = "product:" + id;
  const entry = cache[key];
  if (entry !== undefined && now < entry.expiresAt) {
    done(entry.value); // hit: answer from the cache
    return;
  }
  if (waiting[key] !== undefined) {
    waiting[key].push(done); // a read is on its way: wait for it
    return;
  }
  waiting[key] = [done];
  dbFindProduct(id, (product) => {
    cache[key] = { value: product, expiresAt: now + TTL };
    const callbacks = waiting[key];
    delete waiting[key];
    for (const callback of callbacks) {
      callback(product);
    }
  });
}

function invalidate(id) {
  delete cache["product:" + id];
}
${CACHE_LAB_CHECKS}`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'caching-app-check',
      title: 'Hit, Miss or Stale?',
      brief: 'Read caching code and scenarios, and decide what happens.',
      difficulty: 3,
      xp: 120,
      passThreshold: 0.8,
      hints: ['Cache-aside fills the cache on a miss.', 'A key must contain everything the answer depends on.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'This cache never seems to help: every request still reads the database. What is wrong?',
          code: 'function getUserName(id) {\n  const copy = cache.get("user:" + id);\n  if (copy !== undefined) return copy;\n  const name = db.findUserName(id);\n  return name;\n}',
          options: [
            { id: 'a', text: 'After a miss, it never stores the name in the cache, so every request misses.' },
            { id: 'b', text: 'It should read the database first, then the cache.', feedback: 'Then the cache would save nothing. Looking in the cache first is right.' },
            { id: 'c', text: 'The key "user:" + id is too long.', feedback: 'The key is fine. Short keys like this are normal.' },
          ],
          correct: ['a'],
          explanation: 'Cache-aside has four steps. Step 4, keeping a copy with a TTL, is missing, so the cache stays empty.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'Product pages are cached for 30 minutes. A price is changed in the database, but nothing touches the cache. What do customers see?',
          options: [
            { id: 'a', text: 'The old price, for up to 30 minutes' },
            { id: 'b', text: 'The new price at once, because the database changed', feedback: 'Requests are answered from the cache while the copy is fresh. The cache does not know the database changed.' },
            { id: 'c', text: 'An error, because the cache and database disagree', feedback: 'Nothing checks for that. The cache simply serves its copy.' },
          ],
          correct: ['a'],
          explanation: 'The cached copy stays in use until its TTL runs out. Deleting the key after the update would fix it.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading',
          prompt: 'Two users report seeing each other\'s basket. What is the bug?',
          code: 'function getBasket(userId) {\n  const copy = cache.get("basket");\n  if (copy !== undefined) return copy;\n  const basket = db.findBasket(userId);\n  cache.set("basket", basket, 300);\n  return basket;\n}',
          options: [
            { id: 'a', text: 'The key does not include the user, so every user shares one cached basket.' },
            { id: 'b', text: 'The TTL of 300 seconds is too long.', feedback: 'A shorter TTL would only make the leak shorter. Each user still gets the last stored basket.' },
            { id: 'c', text: 'The database returns the wrong basket.', feedback: 'The database is asked for the right user. The cache hands that answer to everyone after.' },
          ],
          correct: ['a'],
          explanation: 'Use a key such as "basket:" + userId. A key must include everything the answer depends on.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'Every hour, the cached home page expires, and the database is flooded for a few seconds. What is the best fix?',
          options: [
            { id: 'a', text: 'Single flight, so one request refills the key while the others wait for its answer' },
            { id: 'b', text: 'Make the TTL one minute instead of one hour', feedback: 'Then the flood happens every minute instead of every hour.' },
            { id: 'c', text: 'Give the cache more memory', feedback: 'The page is not being evicted. It expires, and the problem is how many requests miss at once.' },
          ],
          correct: ['a'],
          explanation: 'This is a cache stampede. Single flight (or refreshing early) means the database answers the question once, not hundreds of times.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'Your app runs as two copies, and each keeps an in-memory cache. After a name change, copy A deletes its key. Some users still see the old name. Why?',
          options: [
            { id: 'a', text: 'Copy B has its own cache, and still holds the old name until its TTL runs out.' },
            { id: 'b', text: 'Deleting a key does not work in memory.', feedback: 'It works, but only in the copy that did the delete.' },
            { id: 'c', text: 'The database did not save the change.', feedback: 'Users served by copy A see the new name, so the database has it.' },
          ],
          correct: ['a'],
          explanation: 'In-memory caches are separate in every copy of the app. A shared cache such as Redis would let one delete reach everyone.',
        },
        {
          id: 'q6', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? The copy expires at second 60, and the clock now says 60.',
          code: 'const entry = { value: "Lamp", expiresAt: 60 };\nconst now = 60;\nconsole.log(now < entry.expiresAt ? "hit" : "miss");',
          accept: ['miss'],
          explanation: '60 is not less than 60, so the copy has expired. That counts as a miss, and the database is read again.',
        },
      ],
    },
  ],
  masteryRequires: ['single-flight-lab', 'caching-app-check'],
};

/* ================================================================== */
/* arch.queues                                                          */
/* ================================================================== */

const QUEUE_LAB_TOP = `// A small model of a message broker, kept in plain arrays and objects.
// Real brokers, such as RabbitMQ or Amazon SQS, are separate programs
// that keep messages safe on disk. The rules are the same.
const MAX_RECEIVES = 3;
const queue = [];       // messages waiting, oldest first
const inFlight = {};    // id -> message handed out, but not acknowledged yet
const deadLetters = []; // messages that failed MAX_RECEIVES times
const processed = {};   // id -> true, for every message handled successfully

function send(id, body) {
  queue.push({ id: id, body: body, receives: 0 });
}
// The broker hands out the oldest message, and remembers it as in flight.
function receive() {
  const message = queue.shift();
  if (message === undefined) {
    return undefined;
  }
  message.receives = message.receives + 1;
  inFlight[message.id] = message;
  return message;
}
// ack: "done, forget this message".
function ack(id) {
  delete inFlight[id];
}
// nack: "this failed". Try again later, or give up after MAX_RECEIVES.
function nack(id) {
  const message = inFlight[id];
  delete inFlight[id];
  if (message.receives >= MAX_RECEIVES) {
    deadLetters.push(message);
  } else {
    queue.push(message);
  }
}
`;

const QUEUE_LAB_CHECKS = `
// These lines check your work. Leave them as they are.
const points = {};
let shakyTries = 0;
async function addPoints(body) {
  if (body.kind === "broken") {
    throw new Error("unknown kind of message");
  }
  if (body.kind === "shaky") {
    shakyTries++;
    if (shakyTries < 2) {
      throw new Error("points service busy");
    }
  }
  points[body.user] = (points[body.user] || 0) + body.points;
}
send("m1", { kind: "points", user: "ada", points: 5 });
send("m2", { kind: "shaky", user: "bo", points: 3 });
send("m1", { kind: "points", user: "ada", points: 5 }); // the same message, delivered twice
send("m3", { kind: "broken" });
const results = {};
async function consumeAll() {
  let runs = 0;
  while (runs < 20 && (await consumeOne(addPoints)) === true) {
    runs++;
  }
  results.runs = runs;
  results.emptyAnswer = await consumeOne(addPoints);
}
consumeAll()
  .then(() => console.log("points:", points, "dead letters:", deadLetters.length, "runs:", results.runs))
  .catch((error) => console.log("Your code stopped:", error.message));
`;

const queues: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Explain how a message queue lets producers and consumers work at different times and speeds.' },
    { id: 'o2', text: 'Predict what happens to a message when a consumer crashes before acknowledging it.' },
    { id: 'o3', text: 'Build a consumer that acknowledges only after success, skips duplicates and dead-letters a message after 3 failures.' },
    { id: 'o4', text: 'Read queue depth, and say what to do when it keeps growing.' },
  ],
  newTerms: [
    { term: 'message queue', plain: 'A program that holds messages from one part of a system until another part is ready to handle them.', concept: 'message-queue' },
    { term: 'message broker', plain: 'The program that runs message queues. Other programs connect to it to send and receive messages.', concept: 'message-queue' },
    { term: 'producer', plain: 'A program that sends messages to a queue.' },
    { term: 'consumer', plain: 'A program that takes messages from a queue and does the work they describe. A worker is one kind of consumer.' },
    { term: 'acknowledgement', plain: 'The consumer telling the broker "I finished this message, you can delete it". Often shortened to ack.' },
    { term: 'at-least-once delivery', plain: 'The broker promises every message is delivered, but some may be delivered more than once.' },
    { term: 'visibility timeout', plain: 'How long a received message stays hidden from other consumers. If it is not acknowledged in that time, it is handed out again.' },
    { term: 'dead-letter queue', plain: 'A separate queue for messages that failed too many times. A person can look at them, fix the cause and send them again.', concept: 'message-queue' },
    { term: 'poison message', plain: 'A message that fails every time, for example because its data is broken. Retrying it never helps.' },
    { term: 'queue depth', plain: 'How many messages are waiting in a queue right now.' },
    { term: 'back-pressure', plain: 'Slowing down or refusing new work when the system downstream cannot keep up, instead of letting the backlog grow forever.' },
    { term: 'Kafka', plain: 'A popular message system built as a log: messages are kept for a set time, even after they are read, and each consumer keeps its own place in the log.', concept: 'message-queue' },
    { term: 'partition', plain: 'In Kafka, one slice of the log. Messages with the same key always go to the same partition, and stay in order there.' },
    { term: 'database', plain: 'A program that stores an app\'s data safely, so it can be found again later.', concept: 'database' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A message queue is like the order rail in a restaurant kitchen',
      intro: 'In a busy restaurant, waiters do not stand next to a cook until the dish is ready. They clip the order to a rail and go back to the tables. Cooks take orders from the rail when they are free.',
      pairs: [
        { icon: '🧾', everyday: 'Waiters clip orders to the rail', idea: '[[producer|Producers]] send messages to the queue' },
        { icon: '🍳', everyday: 'Cooks take the oldest order when they are free', idea: '[[consumer|Consumers]] receive messages and do the work' },
        { icon: '✅', everyday: 'The ticket is spiked only when the dish leaves the kitchen', idea: 'An [[acknowledgement]] after the work is done' },
        { icon: '⏰', everyday: 'A cook vanishes with a ticket, so it goes back on the rail', idea: 'The [[visibility timeout]] runs out, and the message is handed out again' },
        { icon: '📋', everyday: 'An order nobody can cook goes to the manager', idea: 'A [[dead-letter queue]] for messages that keep failing' },
      ],
      limits: 'A cook rarely cooks the same order twice by accident. A queue may really deliver a message twice, so consumers must be ready for that. And the rail holds a few dozen tickets, while a queue can hold millions of messages.',
    },
    {
      kind: 'text',
      heading: 'From a job queue to a message broker',
      body: 'You have already built a job queue: a web server adds jobs, and workers run them. A **[[message queue]]** is the same idea, grown up. It runs inside a separate program, a **[[message broker]]**, and any number of programs can use it.\n\nA program that sends messages is a **[[producer]]**. A program that takes them and does the work is a **[[consumer]]**. The two never call each other. They only talk to the queue.\n\nWell-known brokers include RabbitMQ and Amazon SQS. [[Kafka]] is related, but built differently, as you will see below.',
    },
    {
      kind: 'text',
      heading: 'Why put a queue in the middle?',
      body: 'A queue separates the two sides **in time**. The producer does not wait for the consumer, and the consumer does not have to be running when the message is sent.\n\n- **Bursts are absorbed.** A sale brings 5,000 orders a minute, but consumers handle 1,000 a minute. The queue grows during the rush, then drains afterwards. Nothing is turned away.\n- **Failures are survived.** If the email service is down for ten minutes, messages simply wait.\n- **Each side grows on its own.** If the queue keeps growing, start more consumers. The producers do not change at all.',
    },
    {
      kind: 'text',
      heading: 'Acknowledge after the work, not before',
      body: 'When a consumer receives a message, the broker does not delete it yet. It waits for an **[[acknowledgement]]**, or ack: "done, you can delete it".\n\nIf no ack comes, the broker hands the message out again. Amazon SQS does this with a **[[visibility timeout]]**: a received message is hidden for a while, 30 seconds by default. If nobody deletes it in that time, it becomes visible again. RabbitMQ hands it out again if the consumer\'s connection drops before the ack.\n\nSo ack only **after** the work succeeds. Ack first, then crash, and the message is gone for good.\n\nSet the visibility timeout longer than your slowest message takes. Otherwise a second consumer receives the message while the first one is still working on it.',
    },
    {
      kind: 'trace',
      heading: 'A queue in miniature',
      intro: 'Besides ack there is nack: "this failed, give it to somebody again". Watch one message fail once, and then succeed. A message that was handed out but not acked is called in flight.',
      code: `const queue = [{ id: "m1", receives: 0 }];
const inFlight = {};
function receive() {
  const message = queue.shift();
  message.receives = message.receives + 1;
  inFlight[message.id] = message;
  return message;
}
function nack(id) {
  queue.push(inFlight[id]);
  delete inFlight[id];
}
function ack(id) {
  delete inFlight[id];
}
receive();
nack("m1");
console.log("waiting: " + queue.length);
const again = receive();
ack("m1");
console.log("receives: " + again.receives + ", waiting: " + queue.length);`,
      steps: [
        { line: 1, say: 'One message is waiting. It was never handed out, so receives is 0.', vars: { queue: '[m1]' } },
        { line: 2, say: 'This object remembers what was handed out, but not acked yet.', vars: { queue: '[m1]', inFlight: '{}' } },
        { line: 4, say: 'A consumer asks for work. shift takes the oldest message off the queue.', vars: { queue: '[]', inFlight: '{}', message: '{ id: "m1", receives: 0 }' } },
        { line: 5, say: 'The broker counts how often this message was handed out.', vars: { queue: '[]', inFlight: '{}', message: '{ id: "m1", receives: 1 }' } },
        { line: 6, say: 'The broker does not forget the message. It is in flight now.', vars: { queue: '[]', inFlight: '{ m1: … }', message: '{ id: "m1", receives: 1 }' } },
        { line: 17, say: 'The work fails, so the consumer says nack.', vars: { queue: '[]', inFlight: '{ m1: … }' } },
        { line: 10, say: 'The message goes back on the queue.', vars: { queue: '[m1]', inFlight: '{ m1: … }', id: '"m1"' } },
        { line: 11, say: 'It is no longer in flight.', vars: { queue: '[m1]', inFlight: '{}', id: '"m1"' } },
        { line: 18, say: 'One message is waiting again. Nothing was lost.', vars: { queue: '[m1]', inFlight: '{}' }, out: 'waiting: 1' },
        { line: 19, say: 'Second try. The same message is handed out, and receives becomes 2.', vars: { queue: '[]', inFlight: '{ m1: … }', again: '{ id: "m1", receives: 2 }' } },
        { line: 20, say: 'This time the work succeeds, and only then comes the ack.', vars: { queue: '[]', inFlight: '{ m1: … }', again: '{ id: "m1", receives: 2 }' } },
        { line: 14, say: 'The broker forgets the message. It is done.', vars: { queue: '[]', inFlight: '{}', id: '"m1"' } },
        { line: 21, say: 'Two receives for one piece of work, and nothing is left.', vars: { queue: '[]', inFlight: '{}', again: '{ id: "m1", receives: 2 }' }, out: 'receives: 2, waiting: 0' },
      ],
    },
    {
      kind: 'sequence',
      heading: 'A consumer crashes before its ack',
      intro: 'Follow one message through a crash. The broker is Amazon SQS, with a visibility timeout of 30 seconds.',
      lanes: [
        { id: 'shop', label: 'Producer', icon: '🛒', sub: 'the shop' },
        { id: 'broker', label: 'Broker', icon: '📬', sub: 'the queue' },
        { id: 'a', label: 'Consumer A', icon: '⚙️', sub: 'sends emails' },
        { id: 'b', label: 'Consumer B', icon: '⚙️', sub: 'sends emails' },
      ],
      steps: [
        { from: 'shop', to: 'broker', label: 'send m7: order 55 placed', note: 'The shop sends a message and carries on. It does not wait for the email.' },
        { from: 'broker', to: 'a', label: 'm7 (hidden for 30 s)', note: 'Consumer A receives m7. The broker hides it from everyone else for 30 seconds, but keeps it.' },
        { from: 'a', label: 'email sent, m7 recorded, then a crash', note: 'A sends the email and records m7 as handled. Then it crashes, before it can ack.', tone: 'bad' },
        { from: 'broker', label: '30 s pass, no ack: m7 is visible again', note: 'The broker never heard "done", so it assumes the work did not happen.' },
        { from: 'broker', to: 'b', label: 'm7 again (second delivery)', note: 'Consumer B receives the same message.' },
        { from: 'b', label: 'm7 already handled? yes: skip', note: 'B checks its record of handled message ids. A recorded m7 before it crashed, so B does not send a second email.', tone: 'good' },
        { from: 'b', to: 'broker', label: 'ack m7', note: 'In SQS, the ack is a request to delete the message. Now it is gone for good.', tone: 'good' },
      ],
    },
    {
      kind: 'text',
      heading: 'Expect every message twice',
      body: 'This is **[[at-least-once delivery]]**, and it is what most queues promise. Some offer "exactly once" features, but only inside their own system. An email your consumer sent cannot be taken back.\n\nSo make every consumer [[idempotency|idempotent]]. Give each message a unique id. Keep a record of the ids you have handled, and skip any message you have seen before.',
    },
    {
      kind: 'code',
      heading: 'An idempotent consumer',
      language: 'js',
      code: 'async function handle(message) {\n  if (await handledIds.has(message.id)) return;  // seen before: skip it\n  await addPoints(message.body.user, 10);        // the real work\n  await handledIds.add(message.id);              // remember it\n}\n// The caller sends the ack only after handle() has finished without an error.',
      caption: 'handledIds is a small model of a table in your [[database]]. In a real system, save the id and the work\'s result in one step. Otherwise a crash between those two lines can still repeat the work.',
    },
    {
      kind: 'text',
      heading: 'When a message keeps failing',
      body: 'Some failures are short-lived: a service was busy for a moment. A retry fixes those.\n\nOthers never go away. A message with broken data fails every single time. This is a **[[poison message]]**. Retried forever, it wastes consumers and may block the messages behind it.\n\nSo count the deliveries. After a limit, such as 3 or 5, move the message to a **[[dead-letter queue]]**. It is the same idea as the list of failed jobs. A person can read it, fix the cause and send the message again. Most brokers can do this for you. In SQS, for example, you set the limit on the queue.',
    },
    {
      kind: 'code',
      heading: 'Try again, or give up?',
      language: 'js',
      code: `const MAX_RECEIVES = 3;
function afterFailure(message) {
  if (message.receives >= MAX_RECEIVES) {
    return "dead-letter queue";   // three tries were enough
  }
  return "back on the queue";     // perhaps it works next time
}
console.log(afterFailure({ id: "m3", receives: 1 }));
console.log(afterFailure({ id: "m3", receives: 3 }));`,
      caption: 'The broker counts every receive. This is why a poison message cannot go round forever.',
    },
    {
      kind: 'text',
      heading: 'Order is not promised',
      body: 'Do not assume messages are handled in the order they were sent. Two consumers work side by side, and a failed message goes back for another try. Either way, later messages can finish first.\n\nIf order matters, ask for it on purpose. [[Kafka]] keeps a log, split into **[[partition|partitions]]**. Messages with the same key, such as a user id, always go to the same partition, and stay in order there. There is no order between different partitions. SQS FIFO queues keep order within a group in a similar way.\n\nKafka also keeps messages after they are read, for a set time such as 7 days. Each group of consumers keeps its own place in the log, so several systems can read the same messages.',
    },
    {
      kind: 'text',
      heading: 'Watch the depth',
      body: '**[[queue depth|Queue depth]]** is how many messages are waiting. Watch it on a chart, along with the age of the oldest message.\n\n- Depth rises in a rush, then falls: the queue is doing its job.\n- Depth rises steadily for hours: producers send faster than consumers can finish. Add consumers, or make each message cheaper to handle.\n- The oldest message gets older and older: something is stuck, perhaps a poison message.\n\nA queue cannot grow forever. **[[back-pressure|Back-pressure]]** means slowing down the producers when the backlog is too big. For example, the shop could answer "busy, try again in a minute" for low-priority work, instead of piling up millions of messages.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Ack last',
      body: 'The order of the steps matters: receive, do the work, save that it was done, and only then ack. If you ack first and crash, the message is lost. If you ack last and crash, the message comes back. That is safe, because your consumer is idempotent.',
    },
    {
      kind: 'summary',
      points: [
        'A message queue sits between producers and consumers, so they work at different times and speeds. It absorbs bursts and survives a consumer being down.',
        'Consumers ack a message only after the work succeeds. A message with no ack is handed out again.',
        'Most queues deliver at least once, so consumers must be idempotent: skip message ids already handled.',
        'Count failures. After a few, move the message to a dead-letter queue instead of retrying a poison message forever.',
        'Order is not promised unless you ask for it, such as per Kafka partition. A queue depth that grows for hours means consumers cannot keep up.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Acknowledging a message as soon as it arrives, before doing the work.', why: 'If the consumer crashes during the work, the broker has already deleted the message. The work never happens.', fix: 'Ack only after the work has succeeded and been recorded.' },
    { mistake: 'Writing consumers that assume each message arrives exactly once.', why: 'Queues deliver at least once. After a crash or a slow ack, a message comes again, and the work is done twice.', fix: 'Give messages ids, keep a record of handled ids, and skip repeats.' },
    { mistake: 'Retrying failed messages with no limit.', why: 'A poison message fails forever. It wastes consumers and can block other messages.', fix: 'Stop after a few tries and move the message to a dead-letter queue.' },
  ],
  realWorld: [
    'Shops put "order placed" messages on a queue. Separate consumers send the email, update stock and tell the warehouse.',
    'Video sites queue each upload. A large group of consumers turns it into several sizes, however many uploads arrive at once.',
    'Teams check their dead-letter queues every day, because each message there is work that has not happened.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'queue-warmup',
      title: 'Work First, Then Ack',
      brief: 'Repair a consumer that can lose messages, skip a message that comes twice, and watch the depth of a queue. It is a small model: the work here finishes at once, so there is no await.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: swap the two lines. `work(message.body);` comes first, then `ack(message.id);`.',
        'Job 2: start with `if (seen[message.id] === true) return "skipped";`. Then do the work, set `seen[message.id] = true;` and `return "done";`.',
        'Job 3: new messages come on top, handled ones go away: `return depth + sent - handled;`.',
      ],
      starterCode: `// 1. Repair this. When work stops with an error, the message is lost,
//    because the ack came first. Ack only after the work.
function onMessage(message, work, ack) {
  ack(message.id);
  work(message.body);
}

// 2. seen is an object such as { m1: true }.
//    Is seen[message.id] true? Then give back "skipped", without the work.
//    Otherwise call work(message.body), set seen[message.id] to true,
//    and give back "done".
function handleOnce(message, seen, work) {

}

// 3. depth messages are waiting. In the next minute, some are sent
//    and some are handled. Give back how many are waiting after it.
function depthAfter(depth, sent, handled) {

}

const seen = {};
const sendEmail = function (body) { console.log("email to " + body); };
console.log(handleOnce({ id: "m1", body: "Ada" }, seen, sendEmail));
console.log(handleOnce({ id: "m1", body: "Ada" }, seen, sendEmail));
console.log(depthAfter(100, 50, 20));
`,
      tests: [
        beCheck('t1', 'onMessage does the work, and then acks', 'const order = []; onMessage({ id: "m1", body: "Ada" }, (b) => order.push("work " + b), (id) => order.push("ack " + id)); same("The order of the calls", order, ["work Ada", "ack m1"]);'),
        beCheck('t2', 'When the work stops with an error, there is no ack', 'let acked = false; try { onMessage({ id: "m1", body: "Ada" }, () => { throw new Error("busy"); }, () => { acked = true; }); } catch (e) { /* expected */ } must(!acked, "The work failed, but the message was acked. The broker has deleted it.");'),
        beCheck('t3', 'handleOnce does the work of a new message and remembers it', 'const s = {}; const did = []; gave("For a new message, handleOnce", handleOnce({ id: "m5", body: "Bo" }, s, (b) => did.push(b)), "done"); same("The list of finished work", did, ["Bo"]); same("seen", s, { m5: true });'),
        beCheck('t4', 'handleOnce skips a message it has seen', 'const s = { m5: true }; const did = []; gave("For a message seen before, handleOnce", handleOnce({ id: "m5", body: "Bo" }, s, (b) => did.push(b)), "skipped"); same("The list of finished work", did, []);'),
        gives('t5', 'depthAfter counts what is left', ['depthAfter(100, 50, 20)', 130], ['depthAfter(100, 0, 60)', 40]),
      ],
      solution: `function onMessage(message, work, ack) {
  work(message.body);
  ack(message.id);
}

function handleOnce(message, seen, work) {
  if (seen[message.id] === true) return "skipped";
  work(message.body);
  seen[message.id] = true;
  return "done";
}

function depthAfter(depth, sent, handled) {
  return depth + sent - handled;
}

const seen = {};
const sendEmail = function (body) { console.log("email to " + body); };
console.log(handleOnce({ id: "m1", body: "Ada" }, seen, sendEmail));
console.log(handleOnce({ id: "m1", body: "Ada" }, seen, sendEmail));
console.log(depthAfter(100, 50, 20));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'consumer-lab',
      title: 'A Careful Consumer',
      brief: 'Write `consumeOne` for a small broker model. Ack only after success, skip messages already handled, and let the broker dead-letter a message that fails 3 times.',
      difficulty: 4,
      xp: 190,
      hints: [
        'Start with `const message = receive();` and `if (message === undefined) return false;`.',
        'For a duplicate: `if (processed[message.id] === true) { ack(message.id); return true; }`.',
        'Wrap `await handler(message.body);` in try/catch. In try, after the handler, set processed[message.id] = true, then ack. In catch, call nack(message.id).',
      ],
      starterCode: `${QUEUE_LAB_TOP}
// consumeOne(handler): handle the next message.
// 1. Receive a message. If there is none, give back false.
// 2. If processed[message.id] is true, it is a duplicate:
//    ack it and give back true, WITHOUT running the handler.
// 3. Otherwise run: await handler(message.body)
//    - If that works: set processed[message.id] = true, THEN ack it.
//    - If it throws: nack it. (nack retries it, or dead-letters it.)
// 4. Give back true.
async function consumeOne(handler) {
  // your code here
}
${QUEUE_LAB_CHECKS}`,
      tests: [
        beCheck('t1', 'The duplicate message m1 adds points only once', 'same("The number of points of ada", points.ada, 5);'),
        beCheck('t2', 'A message that fails once is tried again, and then works', 'same("The number of tries of m2", shakyTries, 2); same("The number of points of bo", points.bo, 3);'),
        beCheck('t3', 'A message that always fails is dead-lettered after 3 receives', 'same("The list of dead letters", deadLetters.map((m) => m.id), ["m3"]); same("The number of receives of m3", deadLetters[0].receives, 3);'),
        beCheck('t4', 'At the end, nothing is waiting and nothing is left without an ack', 'same("The number of messages still waiting", queue.length, 0); same("The list of messages handed out without an ack or nack", Object.keys(inFlight), []);'),
        beCheck('t5', 'consumeOne gives back false once the queue is empty', 'gave("With an empty queue, consumeOne", results.emptyAnswer, false);'),
        beCheck('t6', 'Seven receives in total: m1, m2 twice, the duplicate m1, m3 three times', 'same("The number of times consumeOne gave back true", results.runs, 7);'),
      ],
      solution: `${QUEUE_LAB_TOP}
async function consumeOne(handler) {
  const message = receive();
  if (message === undefined) {
    return false;
  }
  if (processed[message.id] === true) {
    ack(message.id); // seen before: skip the work, but still ack
    return true;
  }
  try {
    await handler(message.body);
    processed[message.id] = true; // remember it first...
    ack(message.id);              // ...then ack
  } catch (error) {
    nack(message.id);
  }
  return true;
}
${QUEUE_LAB_CHECKS}`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'queues-check',
      title: 'Delivered, Acked or Dead?',
      brief: 'Decide what happens to messages when consumers crash, fail or fall behind.',
      difficulty: 3,
      xp: 120,
      passThreshold: 0.8,
      hints: ['No ack means the message comes back.', 'Most queues deliver at least once.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'This consumer crashes half-way through sending an email. What happens to the message?',
          code: 'async function onMessage(message) {\n  await ack(message.id);\n  await sendEmail(message.body);\n}',
          options: [
            { id: 'a', text: 'It is lost. The ack already told the broker to delete it, so the email is never sent.' },
            { id: 'b', text: 'The broker hands it to another consumer after the timeout.', feedback: 'That only happens when there was no ack. Here the ack came first.' },
            { id: 'c', text: 'It goes to the dead-letter queue.', feedback: 'The broker thinks it succeeded. Nothing failed as far as the broker knows.' },
          ],
          correct: ['a'],
          explanation: 'Ack first means the message is deleted before the work is done. Ack after the work instead, and make the consumer idempotent.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'An SQS queue has a visibility timeout of 30 seconds. Making a report from one message takes about 45 seconds. What goes wrong?',
          options: [
            { id: 'a', text: 'After 30 seconds the message becomes visible again, so a second consumer starts the same report.' },
            { id: 'b', text: 'The report is cut off after 30 seconds.', feedback: 'The broker does not stop your code. It only hands the message out again.' },
            { id: 'c', text: 'Nothing. The timeout only matters if the consumer crashes.', feedback: 'The broker cannot tell slow from crashed. No ack in 30 seconds looks the same either way.' },
          ],
          correct: ['a'],
          explanation: 'Set the visibility timeout longer than the slowest message takes, or extend it while you work.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'One message has a broken address field, so the consumer fails on it every time. There is no limit on retries. What happens?',
          options: [
            { id: 'a', text: 'It is retried forever, wasting consumers. It is a poison message, and it belongs in a dead-letter queue.' },
            { id: 'b', text: 'It succeeds eventually, because retries fix most failures.', feedback: 'Retries fix short-lived problems. Broken data fails every time.' },
            { id: 'c', text: 'The broker fixes the address field.', feedback: 'The broker never changes a message. It only stores and delivers it.' },
          ],
          correct: ['a'],
          explanation: 'Limit the number of deliveries. After the limit, move the message to a dead-letter queue, where a person can look at it.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'Messages "user 9 created" and then "user 9 renamed" are sent to a queue with several consumers. The rename sometimes fails with "user not found". Why?',
          options: [
            { id: 'a', text: 'Order is not promised: another consumer can handle the rename before the create has finished.' },
            { id: 'b', text: 'The broker deleted the create message.', feedback: 'Then the user would never exist. The failures are only sometimes, which points to timing.' },
            { id: 'c', text: 'Messages are always handled newest first.', feedback: 'Most queues try to hand out older messages first, but order is not promised. Here the bigger problem is that several consumers work at once.' },
          ],
          correct: ['a'],
          explanation: 'With several consumers and retries, later messages can finish first. If order matters, use a key, such as the user id, with a system that keeps order per key.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'Queue depth has grown steadily for three hours. The consumers are healthy and no messages are failing. What does it mean?',
          options: [
            { id: 'a', text: 'Producers send messages faster than the consumers can handle them. Add consumers or make each message cheaper.' },
            { id: 'b', text: 'The broker is broken.', feedback: 'The broker is storing every message, which is its job. The backlog is the warning.' },
            { id: 'c', text: 'Nothing. Queues are meant to grow.', feedback: 'A queue absorbs short bursts. Growing for hours means it will never drain on its own.' },
          ],
          correct: ['a'],
          explanation: 'A short rise is a burst being absorbed. A steady rise means the consumers are too few or too slow.',
        },
        {
          id: 'q6', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? Message "a" is delivered twice.',
          code: 'const seen = {};\nlet total = 0;\nfor (const m of [{ id: "a", pts: 5 }, { id: "b", pts: 3 }, { id: "a", pts: 5 }]) {\n  if (seen[m.id]) continue;\n  seen[m.id] = true;\n  total += m.pts;\n}\nconsole.log(total);',
          accept: ['8'],
          explanation: 'The second "a" is skipped because its id was seen before. Only 5 and 3 are added.',
        },
      ],
    },
  ],
  masteryRequires: ['consumer-lab', 'queues-check'],
};

/* ================================================================== */
/* arch.scaling                                                         */
/* ================================================================== */

const scaling: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Explain vertical and horizontal scaling, and name a strength and a limit of each.' },
    { id: 'o2', text: 'Find the bottleneck before scaling, and predict how much a speed-up really saves.' },
    { id: 'o3', text: 'Spot what breaks when a second instance is added: in-memory sessions, local files, in-memory caches and timers.' },
    { id: 'o4', text: 'Explain what autoscaling does, and why it cannot react instantly.' },
  ],
  newTerms: [
    { term: 'scaling', plain: 'Changing your system so it can handle more work, such as more users or more requests.', concept: 'scaling' },
    { term: 'vertical scaling', plain: 'Moving your app to a bigger machine, with more processor power or more memory.', concept: 'scaling' },
    { term: 'horizontal scaling', plain: 'Running more copies of your app on more machines, and sharing the requests between them.', concept: 'scaling' },
    { term: 'instance', plain: 'One running copy of your app. Three instances means three copies running at once, often on three machines.' },
    { term: 'load balancer', plain: 'A server that stands in front of your instances and passes each incoming request to one of them.', concept: 'load-balancer' },
    { term: 'bottleneck', plain: 'The one part of a system that limits how fast the whole thing can go, like the narrow neck of a bottle.' },
    { term: 'stateless', plain: 'An instance is stateless when it keeps nothing important in its own memory or on its own disk between requests. Any instance can answer any request.' },
    { term: 'session', plain: 'The server\'s record that a user is signed in. Each request carries a session id, and the server looks it up.', concept: 'sessions' },
    { term: 'database', plain: 'A program that stores an app\'s data safely, so it can be found again later. Every instance can connect to the same one.', concept: 'database' },
    { term: 'cache', plain: 'A store of copies kept close by, so the next request for the same thing is fast.', concept: 'caching' },
    { term: 'Redis', plain: 'A very fast program that keeps data in memory and shares it with many other programs. A common place to keep sessions.' },
    { term: 'downtime', plain: 'Time when your app is not available to its users.' },
    { term: 'autoscaling', plain: 'Adding or removing instances automatically, based on a measured number such as how busy the processors are.', concept: 'scaling' },
    { term: 'Amdahl\'s law', plain: 'A rule about speed-ups: the part of the work you do not speed up limits how much faster the whole job can get.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Scaling is like growing a bakery',
      intro: 'A small bakery has one oven and one baker. When the queue goes out of the door, the owner has two ways to grow.',
      pairs: [
        { icon: '🔥', everyday: 'Swap the small oven for a giant one', idea: '[[vertical scaling|Vertical scaling]]: a bigger machine' },
        { icon: '🍞', everyday: 'Add more ovens, each with its own baker', idea: '[[horizontal scaling|Horizontal scaling]]: more [[instance|instances]]' },
        { icon: '🚪', everyday: 'A greeter sends each customer to a free baker', idea: 'A [[load balancer]] passes each request to an instance' },
        { icon: '📒', everyday: 'One shared order book, not notes in each baker\'s pocket', idea: '[[stateless|Stateless]] instances that keep shared data in one shared place' },
        { icon: '💰', everyday: 'One till that every customer must queue at', idea: 'The [[bottleneck]], often the [[database]]' },
      ],
      limits: 'Bakers can call across the room to each other. Instances share nothing at all unless you build it in. And a new oven takes weeks to arrive, while a new instance can start in a few minutes.',
    },
    {
      kind: 'text',
      heading: 'What scaling means',
      body: 'Your monolith runs as one program on one machine. Then more people use it, and pages get slow. **[[scaling|Scaling]]** means changing the system so it can handle more work.\n\nThere are two directions:\n\n- **Up**: give the app a bigger machine. This is **[[vertical scaling]]**.\n- **Out**: run more copies of the app. This is **[[horizontal scaling]]**. Each running copy is an **[[instance]]**.\n\nBut first, find out what is actually slow.',
    },
    {
      kind: 'text',
      heading: 'Find the bottleneck first',
      body: 'A system is only as fast as its slowest part, the **[[bottleneck]]**. Measure before you buy anything. Common bottlenecks:\n\n- **Processor**: it is busy close to 100% of the time.\n- **Memory**: it is full, and the machine slows to a crawl.\n- **Disk or network**: the app spends its time waiting for data to arrive.\n- **The [[database]]**: every request waits for the same slow query.\n- **Waiting in line**: many requests wait for one shared thing, one at a time.\n\nScaling the wrong part changes nothing. If every page waits on one slow query, ten app machines just wait ten times over.',
    },
    {
      kind: 'text',
      heading: 'The part you do not speed up sets the limit',
      body: 'Say a request takes 100 ms: 80 ms waiting for the database, and 20 ms in your own code.\n\nMake your code twice as fast, and it takes 10 ms. The request now takes 90 ms, only 10% faster. Even if your code took no time at all, the request would still take 80 ms.\n\nThis idea is known as **[[Amdahl\'s law]]**. Speed up the biggest part first.',
    },
    {
      kind: 'code',
      heading: 'The same sum in code',
      language: 'js',
      code: `const database = 80;   // ms of waiting for the database
const ownCode = 20;    // ms in your own code

console.log(database + ownCode);        // 100: the request today
console.log(database + ownCode / 2);    // 90: your code is twice as fast
console.log(database / 2 + ownCode);    // 60: the database is twice as fast`,
      caption: 'Twice as fast means: divide that part by 2. The same effort on the bigger part saves 40 ms instead of 10.',
    },
    {
      kind: 'text',
      heading: 'Vertical scaling: a bigger machine',
      body: 'Move the app to a machine with more processor cores or more memory.\n\n- **Simple.** No code changes. The app does not even know.\n- **It has a ceiling.** There is a biggest machine you can buy or rent, and the largest ones are expensive.\n- **One machine is still one machine.** If it breaks, everything is down.\n- **It often needs a restart**, so a little [[downtime]] while you switch.\n\nVertical scaling is often the right first step. It buys time cheaply.',
    },
    {
      kind: 'text',
      heading: 'Horizontal scaling: more machines',
      body: 'Run several instances of the same app, each on its own machine. Something must share the requests between them: a **[[load balancer]]**. It stands in front, and passes each request to one of the instances.\n\n- **No hard ceiling** for the app itself. Need more? Add instances.\n- **One instance can break** while the others keep serving.\n- **But the app must be ready for it.** Any instance can get any request, so instances must be **[[stateless]]**.',
    },
    {
      kind: 'code',
      heading: 'A sign-in that breaks with two instances',
      language: 'js',
      code: 'const sessions = {};                          // in THIS instance\'s memory only\napp.post("/login", (req, res) => {\n  sessions["s42"] = { user: "ada" };          // stored here, nowhere else\n  res.json({ session: "s42" });\n});\napp.get("/basket", (req, res) => {\n  const who = sessions[req.query.session];    // undefined on every other instance\n  if (who === undefined) return res.status(401).json({ error: "please sign in" });\n  res.json({ user: who.user });\n});',
      caption: 'A real app makes a random [[session]] id for each sign-in. With one instance this works. With two, the second instance has never heard of s42, and answers 401: not signed in.',
    },
    {
      kind: 'sequence',
      heading: 'Signed in on one instance, a stranger on the other',
      intro: 'Two instances sit behind a load balancer. Watch what happens to a session kept in memory, then the fix.',
      lanes: [
        { id: 'browser', label: 'Browser', icon: '🖥️', sub: 'Ada' },
        { id: 'lb', label: 'Load balancer', icon: '🚦', sub: 'shares requests' },
        { id: 'a', label: 'Instance A', icon: '⚙️', sub: 'copy 1' },
        { id: 'b', label: 'Instance B', icon: '⚙️', sub: 'copy 2' },
        { id: 'store', label: 'Session store', icon: '🗃️', sub: 'shared, e.g. Redis' },
      ],
      steps: [
        { from: 'browser', to: 'lb', label: 'POST /login', note: 'Ada signs in.' },
        { from: 'lb', to: 'a', label: 'POST /login', note: 'The load balancer passes this request to instance A.' },
        { from: 'a', label: 'sessions["s42"] in A\'s memory', note: 'A keeps the session in its own memory. B cannot see it.' },
        { from: 'a', to: 'browser', label: 'signed in, session s42', note: 'Ada is signed in.', tone: 'good' },
        { from: 'browser', to: 'lb', label: 'GET /basket, session s42', note: 'Ada opens her basket.' },
        { from: 'lb', to: 'b', label: 'GET /basket, session s42', note: 'This time the load balancer picks instance B.' },
        { from: 'b', to: 'browser', label: '401 please sign in', note: 'B has never heard of s42. Ada seems to be signed out at random.', tone: 'bad' },
        { from: 'a', to: 'store', label: 'save s42 = ada', note: 'The fix: every instance keeps sessions in one shared store instead of its own memory.' },
        { from: 'b', to: 'store', label: 's42?', note: 'Now B looks the session up in the shared store.' },
        { from: 'store', to: 'b', label: 'ada', note: 'Any instance can answer any request. The instances are stateless.', tone: 'good' },
      ],
    },
    {
      kind: 'trace',
      heading: 'Own memory, or one shared store',
      intro: 'Each instance gets an object for its sessions. A and B each get a new one. C and D get the same one. That is the whole difference.',
      code: `function createInstance(name, sessions) {
  return {
    signIn: function (id, user) { sessions[id] = user; },
    basket: function (id) {
      if (sessions[id] === undefined) return name + ": please sign in";
      return name + ": basket of " + sessions[id];
    },
  };
}
const a = createInstance("A", {});
const b = createInstance("B", {});
a.signIn("s42", "Ada");
console.log(a.basket("s42"));
console.log(b.basket("s42"));
const store = {};
const c = createInstance("C", store);
const d = createInstance("D", store);
c.signIn("s42", "Ada");
console.log(d.basket("s42"));`,
      steps: [
        { line: 10, say: 'Instance A gets a new, empty object for its sessions.', vars: { 'sessions of A': '{}' } },
        { line: 11, say: 'Instance B gets another new object.', vars: { 'sessions of A': '{}', 'sessions of B': '{}' } },
        { line: 12, say: 'Ada signs in, and A handles it.', vars: { 'sessions of A': '{ s42: "Ada" }', 'sessions of B': '{}' } },
        { line: 13, say: 'A knows her.', vars: { 'sessions of A': '{ s42: "Ada" }', 'sessions of B': '{}' }, out: 'A: basket of Ada' },
        { line: 14, say: 'B looks in its own object, and that one is empty. Ada seems to be signed out.', vars: { 'sessions of A': '{ s42: "Ada" }', 'sessions of B': '{}' }, out: 'B: please sign in' },
        { line: 15, say: 'Now the fix: one store outside the instances.', vars: { store: '{}' } },
        { line: 16, say: 'C uses the store.', vars: { store: '{}' } },
        { line: 17, say: 'D uses the very same store.', vars: { store: '{}' } },
        { line: 18, say: 'Ada signs in on C. The session goes into the store.', vars: { store: '{ s42: "Ada" }' } },
        { line: 19, say: 'D finds it there. Any instance can answer any request now.', vars: { store: '{ s42: "Ada" }' }, out: 'D: basket of Ada' },
      ],
    },
    {
      kind: 'text',
      heading: 'What breaks when you add a second instance',
      body: '- **Sessions in memory.** Users seem to sign out at random. Keep [[session|sessions]] in a shared store, such as [[Redis]] or the database.\n- **Files saved to the local disk.** A photo uploaded to instance A is missing on instance B, so it sometimes fails to load. Keep files in a shared file store that every instance can reach.\n- **A [[cache]] in memory.** Each instance has its own copy, so users see different data depending on which instance answers. Use a shared cache, or accept short-lived differences.\n- **Timers inside the app.** A `setInterval` that sends a daily email runs once in every instance. Three instances, three emails. Run timed jobs in one separate place, or make sure only one instance runs each one.\n\nThe pattern is the same each time. Anything an instance keeps for itself must move to a shared place.',
    },
    {
      kind: 'text',
      heading: 'The shared parts become the bottleneck',
      body: 'Stateless instances are easy to copy. The shared parts are not. Ten instances all use the same [[database]], so it now gets ten times the queries.\n\nThat is why measuring matters. After scaling out the app, the database is very often the next bottleneck.',
    },
    {
      kind: 'text',
      heading: 'Autoscaling',
      body: 'Traffic goes up and down during the day. **[[autoscaling|Autoscaling]]** adds and removes instances for you, following a rule you set. For example: "if the processors average over 70% busy for 5 minutes, add two instances". You also set a minimum and a maximum number of instances.\n\nIt is not instant. A new machine can take a few minutes to start and get ready. For a sudden rush, such as a TV advert, add capacity before it starts.',
    },
    {
      kind: 'code',
      heading: 'An autoscaling rule as code',
      language: 'js',
      code: `const min = 2;
const max = 10;
function nextCount(count, busy) {       // busy: how busy the processors are, in %
  if (busy > 70 && count < max) return count + 1;
  if (busy < 30 && count > min) return count - 1;
  return count;
}
console.log(nextCount(4, 85));    // 5: too busy, add one
console.log(nextCount(4, 20));    // 3: almost idle, remove one
console.log(nextCount(10, 95));   // 10: the maximum is reached`,
      caption: 'A model of the rule. The minimum keeps the app alive when one instance breaks. The maximum protects you from a huge bill.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Make instances stateless before you add the second one',
      body: 'Many apps work perfectly on one instance, then fail in odd ways on two: random sign-outs, missing photos, emails sent twice. Check for anything kept in memory or on the local disk before you scale out.',
    },
    {
      kind: 'summary',
      points: [
        'Measure first, and find the bottleneck. Speeding up anything else hardly helps.',
        'Vertical scaling buys a bigger machine: simple, but it has a ceiling, and one machine can still fail.',
        'Horizontal scaling runs more instances behind a load balancer. It needs stateless instances.',
        'Sessions, uploaded files, in-memory caches and timers all break with two instances unless they move to a shared place.',
        'Autoscaling adds and removes instances by a rule, but new instances take minutes to be ready.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Adding app instances when the database is the bottleneck.', why: 'Every instance waits on the same slow database, so pages stay slow and the database gets even busier.', fix: 'Measure first. Fix the slowest part before scaling anything.' },
    { mistake: 'Keeping sessions in an instance\'s memory, then adding a second instance.', why: 'A request that reaches the other instance finds no session, so users seem to sign out at random.', fix: 'Keep sessions in a shared store, such as Redis or the database.' },
    { mistake: 'Running a daily job from a timer inside the app.', why: 'Every instance runs the timer, so the job runs once per instance.', fix: 'Run timed jobs in one separate place, or make sure only one instance runs each one.' },
  ],
  realWorld: [
    'Many small companies run one big machine for years. Vertical scaling is cheap and simple until it is not.',
    'Online shops keep a minimum of instances running and let autoscaling add more during a sale.',
    'Teams moving to several instances often meet the same bugs: sessions, uploads and duplicate scheduled emails.',
  ],
  activities: [
    {
      kind: 'match',
      id: 'scaling-match',
      title: 'Up, Out or Measure?',
      brief: 'Drop each situation on the best next step.',
      difficulty: 2,
      xp: 90,
      hints: ['Nobody knows what is slow? Measure first.', 'Must keep running when one machine breaks? You need more than one machine.'],
      targets: [
        { id: 'vertical', label: 'Vertical scaling', detail: 'A bigger machine' },
        { id: 'horizontal', label: 'Horizontal scaling', detail: 'More instances behind a load balancer' },
        { id: 'measure', label: 'Measure and fix the bottleneck first', detail: 'Before buying anything' },
      ],
      cards: [
        { id: 'c1', label: 'An internal tool on one small machine. Its memory is always full, and nobody can change the code this month.', targetId: 'vertical', wrongFeedback: 'No code changes rules out making it stateless. A machine with more memory fixes the full memory today.' },
        { id: 'c2', label: 'The shop must keep running even when one machine breaks.', targetId: 'horizontal', wrongFeedback: 'One machine, however big, is down when it breaks. You need several instances.' },
        { id: 'c3', label: 'You already rent the largest machine on offer, and it is still not enough.', targetId: 'horizontal', wrongFeedback: 'There is no bigger machine to move to. The only way left is more machines.' },
        { id: 'c4', label: 'Pages got slow last week, and nobody knows why yet.', targetId: 'measure', wrongFeedback: 'Without knowing the bottleneck, you might scale the wrong part. Measure first.' },
        { id: 'c5', label: 'The app machine\'s processor is 10% busy, but every page waits two seconds for the same database query.', targetId: 'measure', wrongFeedback: 'The app machine is nearly idle. More or bigger app machines would wait on the same query. Fix the query.' },
      ],
    },
    {
      kind: 'code',
      id: 'scaling-lab',
      title: 'Ready for a Second Copy',
      brief: 'Predict what a speed-up saves, repair an app that breaks with two instances, and write an autoscaling rule. It is a model: the instances are objects in one program.',
      difficulty: 2,
      xp: 80,
      hints: [
        'Job 1: only the code part gets faster: `return database + ownCode / times;`.',
        'Job 2: the two functions must use store instead of sessions: `store[id] = user;` and `store[id]`. Then the line `const sessions = {};` can go.',
        'Job 3: first `if (busy <= 70) return count;`. Then `const more = count + 2;`.',
        'Job 3: last, keep it under the maximum: `if (more > max) return max;` and `return more;`.',
      ],
      starterCode: `// 1. A request takes database + ownCode milliseconds.
//    Now your own code gets faster: 2 times, 4 times, and so on.
//    Give back how long the whole request takes then.
function timeAfter(database, ownCode, times) {

}

// 2. Repair this. Every instance keeps its sessions in its own memory.
//    store is one object that all instances share. Use it instead.
function createInstance(store) {
  const sessions = {};
  return {
    signIn: function (id, user) { sessions[id] = user; },
    whoIs: function (id) { return sessions[id]; },
  };
}

// 3. An autoscaling rule. busy says how busy the processors are, in %.
//    More than 70: give back count + 2, but never more than max.
//    Otherwise: give back count as it is.
function nextCount(count, busy, max) {

}

console.log(timeAfter(80, 20, 2));

const store = {};
const a = createInstance(store);
const b = createInstance(store);
a.signIn("s42", "Ada");
console.log("A says: " + a.whoIs("s42"));
console.log("B says: " + b.whoIs("s42"));

console.log(nextCount(4, 85, 10));
`,
      tests: [
        gives('t1', 'Only the part that gets faster saves time', ['timeAfter(80, 20, 2)', 90], ['timeAfter(80, 20, 4)', 85], ['timeAfter(10, 90, 3)', 40]),
        beCheck('t2', 'A user who signs in on one instance is known on the other', 'const s = {}; const one = createInstance(s); const two = createInstance(s); one.signIn("s7", "Bo"); same("On the first instance, whoIs(\\"s7\\")", one.whoIs("s7"), "Bo"); same("On the second instance, whoIs(\\"s7\\")", two.whoIs("s7"), "Bo");'),
        beCheck('t3', 'An unknown session stays unknown', 'const one = createInstance({}); same("whoIs for a session that nobody made", one.whoIs("s99"), undefined);'),
        gives('t4', 'Busy processors bring two more instances', ['nextCount(4, 85, 10)', 6], ['nextCount(2, 71, 10)', 4]),
        gives('t5', 'There are never more instances than the maximum', ['nextCount(9, 95, 10)', 10], ['nextCount(10, 95, 10)', 10]),
        gives('t6', 'At 70% or less, nothing changes', ['nextCount(4, 70, 10)', 4], ['nextCount(4, 15, 10)', 4]),
      ],
      solution: `function timeAfter(database, ownCode, times) {
  return database + ownCode / times;
}

function createInstance(store) {
  return {
    signIn: function (id, user) { store[id] = user; },
    whoIs: function (id) { return store[id]; },
  };
}

function nextCount(count, busy, max) {
  if (busy <= 70) return count;
  const more = count + 2;
  if (more > max) return max;
  return more;
}

console.log(timeAfter(80, 20, 2));

const store = {};
const a = createInstance(store);
const b = createInstance(store);
a.signIn("s42", "Ada");
console.log("A says: " + a.whoIs("s42"));
console.log("B says: " + b.whoIs("s42"));

console.log(nextCount(4, 85, 10));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'scaling-check',
      title: 'What Breaks With Two?',
      brief: 'Predict what goes wrong when an app moves from one instance to several, and pick the fix.',
      difficulty: 3,
      xp: 120,
      passThreshold: 0.8,
      hints: ['Anything an instance keeps for itself is invisible to the others.', 'The part you do not speed up sets the limit.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'After adding a second instance, users say they are signed out at random. Sessions are kept in an object in memory. Why?',
          options: [
            { id: 'a', text: 'Each instance has its own sessions object. A request that reaches the other instance finds no session.' },
            { id: 'b', text: 'The load balancer deletes sessions.', feedback: 'The load balancer only passes requests on. The session is missing because it lives in one instance\'s memory.' },
            { id: 'c', text: 'Two instances use too much memory.', feedback: 'Memory is not running out. The other instance simply never saw the session.' },
          ],
          correct: ['a'],
          explanation: 'Keep sessions in a shared store, such as Redis or the database, so every instance can find them.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'Profile photos are saved to a folder on the instance that received the upload. With three instances, photos sometimes fail to load. What is the fix?',
          options: [
            { id: 'a', text: 'Save uploads to a shared file store that every instance can reach.' },
            { id: 'b', text: 'Ask users to upload each photo three times.', feedback: 'Even then, nothing makes each upload reach a different instance.' },
            { id: 'c', text: 'Make the photos smaller.', feedback: 'Size is not the problem. The file only exists on one of the three instances.' },
          ],
          correct: ['a'],
          explanation: 'A file on one instance\'s disk is invisible to the others. Shared files belong in a shared place.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading',
          prompt: 'This line runs when the app starts. The app now runs as three instances. What happens each day?',
          code: '// send everyone their daily summary, once every 24 hours\nsetInterval(sendDailySummaries, 24 * 60 * 60 * 1000);',
          options: [
            { id: 'a', text: 'Every user gets three summaries, one from each instance.' },
            { id: 'b', text: 'Every user gets one summary, because the code is the same.', feedback: 'The same code runs three times, once in each instance, so the timer exists three times.' },
            { id: 'c', text: 'No summaries are sent at all.', feedback: 'Each instance runs its own timer, so they are sent. Too many times, in fact.' },
          ],
          correct: ['a'],
          explanation: 'Timers inside the app run in every instance. Run timed jobs in one separate place, or make sure only one instance runs each one.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'A request takes 100 ms: 80 ms waiting for the database and 20 ms in your code. You make your code twice as fast. How long does the request take now?',
          options: [
            { id: 'a', text: '90 ms' },
            { id: 'b', text: '50 ms', feedback: 'Only the 20 ms part got faster. The 80 ms of waiting did not change.' },
            { id: 'c', text: '80 ms', feedback: 'That would need your code to take no time at all. Twice as fast means 10 ms, not 0.' },
          ],
          correct: ['a'],
          explanation: '80 ms + 10 ms = 90 ms, only 10% faster. The part you do not speed up sets the limit.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept',
          prompt: 'Select ALL the true statements about vertical scaling.',
          options: [
            { id: 'a', text: 'There is a biggest machine, so it has a ceiling.' },
            { id: 'b', text: 'If the one machine breaks, the app is down.' },
            { id: 'c', text: 'Switching to the bigger machine often needs a restart.' },
            { id: 'd', text: 'You must make the app stateless first.', feedback: 'That is needed for horizontal scaling. With one bigger machine, the app works as before.' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: 'Vertical scaling is simple and needs no code changes. But it has a ceiling, it is still one machine, and moving often means a short restart.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'Your TV advert airs at 20:00, and traffic will jump tenfold within a minute. Autoscaling adds instances when processors are busy for 5 minutes. New instances take about 3 minutes to be ready. What should you do?',
          options: [
            { id: 'a', text: 'Raise the number of running instances before 20:00.' },
            { id: 'b', text: 'Nothing. Autoscaling reacts instantly.', feedback: 'It waits 5 minutes to decide, then about 3 more for new instances to be ready. The rush arrives in one.' },
            { id: 'c', text: 'Turn autoscaling off during the advert.', feedback: 'Then nothing at all is added. You want more capacity, ready in advance.' },
          ],
          correct: ['a'],
          explanation: 'Autoscaling follows traffic with a delay. For a rush you know about, add capacity before it starts.',
        },
      ],
    },
  ],
  masteryRequires: ['scaling-match', 'scaling-check'],
};

/* ================================================================== */
/* arch.load-balancing                                                  */
/* ================================================================== */

const LB_LAB_CHECKS = `
// These lines check your work. Leave them as they are.
const nameOf = (instance) => (instance === null || instance === undefined ? instance : instance.name);
const results = {};
results.turns = [1, 2, 3, 4].map(() => nameOf(pickRoundRobin(instances)));
instances[1].healthy = false; // b stops passing its health checks
results.skipping = [1, 2, 3, 4].map(() => nameOf(pickRoundRobin(instances)));
instances[0].healthy = false;
instances[2].healthy = false;
results.noneHealthy = pickRoundRobin(instances);

const busy = [
  { name: "a", healthy: true, active: 5 },
  { name: "b", healthy: true, active: 2 },
  { name: "c", healthy: false, active: 0 },
  { name: "d", healthy: true, active: 2 },
];
results.least = nameOf(pickLeastConnections(busy));
results.tie = nameOf(pickLeastConnections([{ name: "x", healthy: true, active: 1 }, { name: "y", healthy: true, active: 1 }]));
results.leastNone = pickLeastConnections([{ name: "z", healthy: false, active: 0 }]);
console.log("turns:", results.turns, "skipping b:", results.skipping, "least:", results.least);
`;

const LB_LAB_TOP = `// A small model of how a load balancer picks an instance.
// A real load balancer makes this choice for every request.
// healthy: did it pass its recent health checks? active: requests it is busy with now.
const instances = [
  { name: "a", healthy: true, active: 0 },
  { name: "b", healthy: true, active: 0 },
  { name: "c", healthy: true, active: 0 },
];
let next = 0; // round robin: the index to look at first next time
`;

const loadBalancing: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Predict which instance round robin, least connections and hash-based balancing will pick.' },
    { id: 'o2', text: 'Explain how health checks take an instance out of rotation, and bring it back.' },
    { id: 'o3', text: 'Write pickers for round robin and least connections that skip unhealthy instances.' },
    { id: 'o4', text: 'Explain connection draining, why sticky sessions are best avoided, and why the balancer itself needs a twin.' },
  ],
  newTerms: [
    { term: 'load balancer', plain: 'A server that spreads incoming requests across several instances of an app, and skips instances that are not healthy.', concept: 'load-balancer' },
    { term: 'instance', plain: 'One running copy of your app.' },
    { term: 'round robin', plain: 'Taking turns: the first request goes to instance a, the next to b, then c, then back to a.', concept: 'load-balancer' },
    { term: 'weighted round robin', plain: 'Round robin where bigger instances get more turns, for example two requests for every one a smaller instance gets.', concept: 'load-balancer' },
    { term: 'least connections', plain: 'Send the request to the healthy instance that is busy with the fewest requests right now.' },
    { term: 'hash', plain: 'A number calculated from some text, such as a user id. The same text always gives the same number.' },
    { term: 'consistent hashing', plain: 'A way of matching hashes to instances so that adding or removing one instance moves only a small share of users.', concept: 'hashing' },
    { term: 'health check', plain: 'A tiny request, such as GET /health, that the load balancer sends to each instance every few seconds to ask "are you working?".', concept: 'health-checks' },
    { term: 'connection draining', plain: 'Letting an instance finish the requests it already has, while sending it no new ones, before it is stopped.' },
    { term: 'deploy', plain: 'Put a new version of your app onto the machines that run it, and start it there.', concept: 'deployment' },
    { term: 'sticky sessions', plain: 'The load balancer sends all of one user\'s requests to the same instance.', concept: 'load-balancer' },
    { term: 'session', plain: 'The server\'s record that a user is signed in.', concept: 'sessions' },
    { term: 'database', plain: 'A program that stores an app\'s data safely, so it can be found again later.', concept: 'database' },
    { term: 'layer 4', plain: 'Balancing by TCP connection. The balancer sees IP addresses and ports, but does not read the HTTP request.' },
    { term: 'layer 7', plain: 'Balancing by HTTP request. The balancer reads each request, such as its path, and can choose by it.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A load balancer is like the person directing shoppers to the tills',
      intro: 'At a busy supermarket, someone stands by the tills and points each shopper to one. A load balancer does that job for requests.',
      pairs: [
        { icon: '👉', everyday: 'The person by the tills, pointing', idea: 'The [[load balancer]]' },
        { icon: '🔁', everyday: '"You go to till 1, you to till 2, you to till 3…"', idea: '[[round robin|Round robin]]: take turns' },
        { icon: '🛒', everyday: '"Go to the till with the shortest line"', idea: '[[least connections|Least connections]]' },
        { icon: '💡', everyday: 'A till with its light off gets no shoppers', idea: 'An instance that fails its [[health check|health checks]] gets no requests' },
        { icon: '🕐', everyday: 'Closing a till: no new shoppers, but serve the ones already in line', idea: '[[connection draining|Connection draining]]' },
      ],
      limits: 'The person can see each line and each cashier. A load balancer only knows what it measures: open connections and the answers to its health checks. A till can look open while its card reader is broken, and an instance can pass a simple check while every real page fails.',
    },
    {
      kind: 'text',
      heading: 'Two questions for every request',
      body: 'With several [[instance|instances]] of your app, a **[[load balancer]]** stands in front. Every request reaches it first. For each one, it answers two questions:\n\n1. **Which instances are healthy?** Only those may get requests.\n2. **Which of them gets this request?** That is the balancing rule.\n\nThe instances stay hidden behind it. Users only ever see the load balancer\'s address.',
    },
    {
      kind: 'text',
      heading: 'Picking an instance',
      body: '- **[[round robin|Round robin]]**: take turns, a, b, c, a, b, c. Simple and fair when requests are alike. But it ignores how busy each instance is.\n- **[[weighted round robin|Weighted round robin]]**: a machine twice as big gets twice as many turns.\n- **[[least connections|Least connections]]**: send the request to the instance busy with the fewest requests right now. Better when some requests take 5 ms and others take 5 seconds.\n- **Hash-based**: calculate a [[hash]] from something in the request, such as the user id or the client\'s IP address. The same user then always lands on the same instance. That helps when each instance keeps copies of its users\' data in memory.\n\nWith a plain hash, adding a fifth instance to four moves most users to a different instance. **[[consistent hashing|Consistent hashing]]** fixes that: adding or removing one instance moves only a small share of users.',
    },
    {
      kind: 'trace',
      heading: 'Taking turns, and back to the start',
      intro: 'Round robin for two instances. The remainder sign % brings the turn back to 0 after the last one: 2 % 2 is 0.',
      code: `const names = ["a", "b"];
let next = 0;
function pick() {
  const name = names[next];
  next = (next + 1) % names.length;
  return name;
}
console.log(pick());
console.log(pick());
console.log(pick());`,
      steps: [
        { line: 1, say: 'Two instances, at index 0 and 1.', vars: { names: '["a", "b"]' } },
        { line: 2, say: 'next says whose turn it is. Index 0 begins.', vars: { names: '["a", "b"]', next: '0' } },
        { line: 4, say: 'The first request goes to a.', vars: { names: '["a", "b"]', next: '0', name: '"a"' } },
        { line: 5, say: '(0 + 1) % 2 is 1, so b is next.', vars: { names: '["a", "b"]', next: '1', name: '"a"' } },
        { line: 8, say: 'Request 1 is done.', vars: { names: '["a", "b"]', next: '1' }, out: 'a' },
        { line: 5, say: 'The second request goes to b. (1 + 1) % 2 is 0: back to the start.', vars: { names: '["a", "b"]', next: '0', name: '"b"' } },
        { line: 9, say: 'Without the %, next would be 2 now, and there is nothing at index 2.', vars: { names: '["a", "b"]', next: '0' }, out: 'b' },
        { line: 10, say: 'The third request goes to a again.', vars: { names: '["a", "b"]', next: '1' }, out: 'a' },
      ],
    },
    {
      kind: 'code',
      heading: 'A hash picks an instance',
      language: 'text',
      code: `hash of the user    with 4 instances    with 5 instances
10                  10 % 4 = 2          10 % 5 = 0
11                  11 % 4 = 3          11 % 5 = 1
12                  12 % 4 = 0          12 % 5 = 2
13                  13 % 4 = 1          13 % 5 = 3`,
      caption: 'The remainder is the index of the instance. The same user always gets the same one. But a fifth instance changes the answer for all four users here. That is the problem consistent hashing solves.',
    },
    {
      kind: 'text',
      heading: 'Health checks: is it working?',
      body: 'Every few seconds, the load balancer sends each instance a **[[health check]]**, such as `GET /health`. A 200 answer means "working". An error, or no answer in time, is a failure.\n\n- After a few failures in a row, such as 3, the instance is marked **unhealthy**. It gets no more requests.\n- The checks continue. After a few passes in a row, it is marked healthy again, and requests return.\n\nRequiring several results in a row stops one slow answer from throwing an instance out.\n\nWhat should /health test? Enough to show the instance can really serve. But be careful with shared parts, such as the [[database]]. If the database has a problem, every instance fails at once, and nothing is left to send to. Some balancers then send requests to all of them anyway.\n\nMany balancers also watch real requests, and back off from an instance whose requests keep failing.',
    },
    {
      kind: 'sequence',
      heading: 'An instance fails, and comes back',
      intro: 'Three instances behind a round-robin load balancer. Instance B gets stuck for a while.',
      lanes: [
        { id: 'users', label: 'Users', icon: '🧑', sub: 'many requests' },
        { id: 'lb', label: 'Load balancer', icon: '🚦', sub: 'round robin' },
        { id: 'a', label: 'Instance A', icon: '⚙️' },
        { id: 'b', label: 'Instance B', icon: '⚙️' },
        { id: 'c', label: 'Instance C', icon: '⚙️' },
      ],
      steps: [
        { from: 'users', to: 'lb', label: 'requests 1, 2, 3', note: 'Three requests arrive.' },
        { from: 'lb', to: 'a', label: 'request 1', note: 'Round robin: A first.' },
        { from: 'lb', to: 'b', label: 'request 2', note: 'Then B.' },
        { from: 'lb', to: 'c', label: 'request 3', note: 'Then C. The next turn will be A again.' },
        { from: 'lb', to: 'b', label: 'GET /health', note: 'Meanwhile, the health checks keep running. B has got stuck.' },
        { from: 'b', to: 'lb', label: 'no answer in time', note: 'This is B\'s third failure in a row. The load balancer marks B unhealthy.', tone: 'bad' },
        { from: 'lb', to: 'a', label: 'request 4', note: 'Requests now go to A and C only. Users never see the stuck instance.', tone: 'good' },
        { from: 'lb', to: 'c', label: 'request 5', note: 'B\'s turn is skipped.' },
        { from: 'lb', to: 'b', label: 'GET /health', note: 'Checks still go to B. After a restart, it answers again.' },
        { from: 'b', to: 'lb', label: '200 OK', note: 'After enough passes in a row, B is marked healthy.', tone: 'good' },
        { from: 'lb', to: 'b', label: 'request 6', note: 'B is back in turn with the others.', tone: 'good' },
      ],
    },
    {
      kind: 'text',
      heading: 'Taking an instance out gently',
      body: 'When you [[deploy]] a new version, old instances must stop. Stop one at once, and the requests it was working on are cut off. Those users see errors.\n\n**[[connection draining|Connection draining]]** fixes this. The load balancer stops sending the instance new requests, but lets it finish the ones it has, up to a time limit you set. Then the instance stops.',
    },
    {
      kind: 'text',
      heading: 'Sticky sessions: avoid them if you can',
      body: 'Some apps keep each user\'s [[session]] in one instance\'s memory. A quick patch is **[[sticky sessions]]**: the load balancer sends all of a user\'s requests to the same instance. Usually it gives the browser a small label to send back with each request.\n\nIt works, but it costs you:\n\n- **Uneven load.** A few heavy users can pile onto one instance.\n- **Lost sessions.** If that instance dies, its users are signed out.\n- **Harder changes.** An instance cannot be stopped until its users have gone.\n\nThe better fix is stateless instances, with sessions in a shared store.',
    },
    {
      kind: 'text',
      heading: 'Layer 4 or layer 7',
      body: 'The names come from a standard model of networks, in which TCP is layer 4 and HTTP is layer 7.\n\n- **[[layer 4|Layer 4]]** balancers pass whole TCP connections on. They see IP addresses and ports, but do not read the requests. They are very fast.\n- **[[layer 7|Layer 7]]** balancers read each HTTP request. They can send `/images` to one group of instances and `/api` to another, and see each answer\'s status code.\n\nCloud providers offer both kinds, and many load-balancing programs can work either way.',
    },
    {
      kind: 'text',
      heading: 'Who balances the balancer?',
      body: 'Every request passes through the load balancer. If it is a single machine and it breaks, the whole site is down, however many instances sit behind it.\n\nSo run at least two, ready to take over from each other. Load balancers rented from a cloud provider already run on many machines behind the scenes.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Sticky sessions hide the real problem',
      body: 'If your app only works with sticky sessions, it is keeping state in one instance. Users are signed out whenever that instance stops, including at every deploy. Move the state to a shared place, and let the load balancer pick freely.',
    },
    {
      kind: 'summary',
      points: [
        'A load balancer sends each request to one healthy instance, by a rule such as round robin, least connections or a hash.',
        'Least connections suits requests of very different lengths. A hash keeps a user on one instance, and consistent hashing moves few users when instances change.',
        'Health checks remove an instance after a few failures in a row, and bring it back after a few passes.',
        'Connection draining lets an instance finish its requests before it stops, so deploys cut nobody off.',
        'Avoid sticky sessions, and never run just one load balancer.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Stopping an instance without draining it first.', why: 'Requests it was working on are cut off, and those users see errors.', fix: 'Let the load balancer drain the instance, then stop it.' },
    { mistake: 'Using round robin when some requests take a thousand times longer than others.', why: 'An instance can end up with several slow requests while another sits idle.', fix: 'Use least connections, so busy instances get fewer new requests.' },
    { mistake: 'Running a single load balancer in front of many instances.', why: 'It is the one machine every request needs. When it breaks, everything is down.', fix: 'Run two that can take over from each other, or use a cloud load balancer.' },
  ],
  realWorld: [
    'Cloud load balancers check each instance every few seconds and stop sending to any that fail.',
    'During a deploy, each old instance is drained before it stops, so no request is cut off.',
    'Sites with very different request lengths, such as quick pages and slow reports, often use least connections.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'balancer-warmup',
      title: 'Whose Turn Is It?',
      brief: 'Four one-line jobs: find the next turn, keep the healthy instances, pick one by a hash, and judge health checks.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: add one, and start again at the end: `return (index + 1) % count;`.',
        'Job 2: `return list.filter((instance) => instance.healthy);`.',
        'Job 3: the remainder is the index: `return hash % count;`.',
        'Job 4: `return failures < 3;`. Two failures are still fine, three are not.',
      ],
      starterCode: `// 1. Round robin: it was the turn of this index. Whose turn is next?
//    There are count instances. After the last one comes index 0.
function nextTurn(index, count) {

}

// 2. Give back a list with only the healthy instances. Use filter.
function healthyOnly(list) {

}

// 3. Hash-based: give back the index of the instance for this hash.
//    It is the remainder of hash divided by count.
function instanceFor(hash, count) {

}

// 4. failures is the number of failed health checks in a row.
//    Give back true while the instance counts as healthy.
//    From 3 failures on, give back false.
function isHealthy(failures) {

}

console.log(nextTurn(2, 3));
console.log(healthyOnly([{ name: "a", healthy: true }, { name: "b", healthy: false }]));
console.log(instanceFor(13, 4));
console.log(isHealthy(3));
`,
      tests: [
        gives('t1', 'The turn moves on, and goes back to 0 after the last one', ['nextTurn(0, 3)', 1], ['nextTurn(1, 3)', 2], ['nextTurn(2, 3)', 0]),
        gives('t2', 'Only healthy instances stay in the list', ['healthyOnly([{ name: "a", healthy: true }, { name: "b", healthy: false }])', [{ name: 'a', healthy: true }]], ['healthyOnly([{ name: "b", healthy: false }])', []]),
        gives('t3', 'The hash decides the instance', ['instanceFor(13, 4)', 1], ['instanceFor(13, 5)', 3], ['instanceFor(12, 4)', 0]),
        gives('t4', 'Three failures in a row make an instance unhealthy', ['isHealthy(0)', true], ['isHealthy(2)', true], ['isHealthy(3)', false], ['isHealthy(8)', false]),
      ],
      solution: `function nextTurn(index, count) {
  return (index + 1) % count;
}

function healthyOnly(list) {
  return list.filter((instance) => instance.healthy);
}

function instanceFor(hash, count) {
  return hash % count;
}

function isHealthy(failures) {
  return failures < 3;
}

console.log(nextTurn(2, 3));
console.log(healthyOnly([{ name: "a", healthy: true }, { name: "b", healthy: false }]));
console.log(instanceFor(13, 4));
console.log(isHealthy(3));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'picker-lab',
      title: 'Pick a Healthy Instance',
      brief: 'Write two load-balancing rules, round robin and least connections. Both must skip unhealthy instances, and give back null when none is healthy.',
      difficulty: 3,
      xp: 170,
      hints: [
        'For round robin, loop i from 0 to list.length - 1, and look at index `(next + i) % list.length`.',
        'When you find a healthy one, set `next = (index + 1) % list.length` before you give it back.',
        'For least connections, keep `best = null`. Skip unhealthy instances. Replace best when it is null, or when `instance.active < best.active`. Using `<` keeps the first one on a tie.',
      ],
      starterCode: `${LB_LAB_TOP}
// 1. pickRoundRobin(list): take turns, skipping unhealthy instances.
//    Look at list[next] first, then the next index, going back to 0 after the end.
//    Look at most list.length times.
//    For the first healthy one: set next to the index AFTER it, and give it back.
//    If none is healthy, give back null.
function pickRoundRobin(list) {
  // your code here
}

// 2. pickLeastConnections(list): give back the healthy instance with the
//    smallest active number. On a tie, the one that comes first in the list.
//    If none is healthy, give back null.
function pickLeastConnections(list) {
  // your code here
}
${LB_LAB_CHECKS}`,
      tests: [
        beCheck('t1', 'Round robin takes turns: a, b, c, then a again', 'must(results.turns[0] !== undefined, "pickRoundRobin gave back undefined. Is there a return?"); same("The list of four picks", results.turns, ["a", "b", "c", "a"]);'),
        beCheck('t2', 'Round robin skips the unhealthy instance b', 'must(results.skipping[0] !== undefined, "pickRoundRobin gave back undefined. Is there a return?"); same("The list of four picks, after b became unhealthy", results.skipping, ["c", "a", "c", "a"]);'),
        beCheck('t3', 'Round robin gives back null when no instance is healthy', 'gave("Without a healthy instance, pickRoundRobin", results.noneHealthy, null);'),
        beCheck('t4', 'Least connections picks the healthy instance with the fewest active requests, never an unhealthy one', 'must(results.least !== undefined, "pickLeastConnections gave back undefined. Is there a return?"); same("The pick from a (5), b (2), c (unhealthy) and d (2)", results.least, "b");'),
        beCheck('t5', 'On a tie, least connections picks the instance that comes first', 'must(results.tie !== undefined, "pickLeastConnections gave back undefined. Is there a return?"); same("The pick from x and y, with 1 request each", results.tie, "x");'),
        beCheck('t6', 'Least connections gives back null when no instance is healthy', 'gave("Without a healthy instance, pickLeastConnections", results.leastNone, null);'),
      ],
      solution: `${LB_LAB_TOP}
function pickRoundRobin(list) {
  for (let i = 0; i < list.length; i++) {
    const index = (next + i) % list.length;
    if (list[index].healthy) {
      next = (index + 1) % list.length;
      return list[index];
    }
  }
  return null;
}

function pickLeastConnections(list) {
  let best = null;
  for (const instance of list) {
    if (!instance.healthy) {
      continue;
    }
    if (best === null || instance.active < best.active) {
      best = instance;
    }
  }
  return best;
}
${LB_LAB_CHECKS}`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'load-balancing-check',
      title: 'Which Instance, and Why?',
      brief: 'Predict what a load balancer does, and choose the right rule for each situation.',
      difficulty: 3,
      xp: 120,
      passThreshold: 0.8,
      hints: ['Round robin ignores how busy an instance is.', 'An unhealthy instance gets no requests until it passes its checks again.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'Most requests take 10 ms, but report requests take 20 seconds. With round robin, one instance sometimes has five reports running while another is idle. Which rule fits better?',
          options: [
            { id: 'a', text: 'Least connections, so busy instances get fewer new requests' },
            { id: 'b', text: 'Round robin with more instances', feedback: 'Round robin still ignores how busy each instance is. Slow requests can still pile up on one.' },
            { id: 'c', text: 'Sticky sessions', feedback: 'Sticky sessions pin users to instances. That makes uneven load worse, not better.' },
          ],
          correct: ['a'],
          explanation: 'Least connections looks at how many requests each instance is working on right now, so it steers around the busy one.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'Instance B failed three health checks in a row and was marked unhealthy. Ten minutes later it has been fixed, and answers 200 again. What happens?',
          options: [
            { id: 'a', text: 'After a few passing checks in a row, the load balancer sends B requests again.' },
            { id: 'b', text: 'B gets no requests until someone adds it back by hand.', feedback: 'The checks keep running on unhealthy instances, so B is added back automatically.' },
            { id: 'c', text: 'B gets all the requests, to make up for lost time.', feedback: 'B simply rejoins the normal rule, such as taking turns with the others.' },
          ],
          correct: ['a'],
          explanation: 'Health checks continue while an instance is out. Enough passes in a row put it back in rotation.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'During every deploy, a few users get errors. Old instances are stopped the moment new ones are ready. What is missing?',
          options: [
            { id: 'a', text: 'Connection draining: stop sending new requests to the old instance and let it finish its current ones first.' },
            { id: 'b', text: 'A faster health check.', feedback: 'The problem is requests already running when the instance is stopped. Checks do not save those.' },
            { id: 'c', text: 'Sticky sessions.', feedback: 'Sticky sessions would make it worse: users pinned to the old instance lose their session too.' },
          ],
          correct: ['a'],
          explanation: 'Stopping an instance cuts off the requests it is working on. Draining lets them finish first.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept',
          prompt: 'Select ALL the problems that sticky sessions can cause.',
          options: [
            { id: 'a', text: 'Load can become uneven, because some users are far busier than others.' },
            { id: 'b', text: 'When an instance dies, the users pinned to it lose their sessions.' },
            { id: 'c', text: 'An instance cannot be stopped cleanly until its users have gone.' },
            { id: 'd', text: 'Every request gets slower, because the load balancer reads the whole database.', feedback: 'The load balancer never reads your database. It only remembers which instance each user belongs to.' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: 'Sticky sessions keep state tied to one instance. Shared session storage avoids all three problems.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'You want requests for /images to go to one group of instances, and everything else to another. What kind of load balancer do you need?',
          options: [
            { id: 'a', text: 'Layer 7, because it reads each HTTP request, including its path.' },
            { id: 'b', text: 'Layer 4, because it is faster.', feedback: 'Layer 4 passes TCP connections on without reading the requests, so it never sees the path.' },
            { id: 'c', text: 'Any kind. Every load balancer sees the path.', feedback: 'Only a balancer that reads HTTP can see the path. Layer 4 sees addresses and ports only.' },
          ],
          correct: ['a'],
          explanation: 'Choosing by path means reading the request. That is what layer 7 balancers do.',
        },
        {
          id: 'q6', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'const names = ["a", "b", "c"];\nlet next = 0;\nconst picks = [];\nfor (let i = 0; i < 4; i++) {\n  picks.push(names[next]);\n  next = (next + 1) % names.length;\n}\nconsole.log(picks.join(","));',
          accept: ['a,b,c,a'],
          explanation: 'Round robin. After c, `(2 + 1) % 3` is 0, so the fourth pick is a again.',
        },
      ],
    },
  ],
  masteryRequires: ['picker-lab', 'load-balancing-check'],
};

/* ================================================================== */
/* arch.db-scaling                                                      */
/* ================================================================== */

const ROUTER_LAB_TOP = `// A small model of a query router in front of one primary and one replica.
// Real apps do this in their data access code, or with a proxy in front of the database.
// Times are plain numbers of seconds.
const WINDOW = 5;     // after a user writes, read from the primary for this many seconds
const lastWrite = {}; // userId -> the time of that user's latest write
`;

const ROUTER_LAB_CHECKS = `
// These lines check your work. Leave them as they are.
const results = {};
results.write = route({ userId: "ada", kind: "write" }, 100);
results.strangerRead = route({ userId: "bo", kind: "read" }, 101);
results.readSoon = route({ userId: "ada", kind: "read" }, 102);
results.readLater = route({ userId: "ada", kind: "read" }, 105);
route({ userId: "cy", kind: "write" }, 200);
route({ userId: "cy", kind: "write" }, 210);
results.afterSecondWrite = route({ userId: "cy", kind: "read" }, 212);
results.neverWrote = route({ userId: "dee", kind: "read" }, 3);
console.log(results);
`;

const dbScaling: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Put the ways of scaling a database in order, from cheapest to hardest.' },
    { id: 'o2', text: 'Explain replication lag, and predict when a user sees stale data from a replica.' },
    { id: 'o3', text: 'Write a query router that sends a user\'s reads to the primary just after that user writes.' },
    { id: 'o4', text: 'Tell partitioning from sharding, and choose a shard key that spreads the load.' },
  ],
  newTerms: [
    { term: 'primary', plain: 'The one database server that accepts writes. Every change happens here first.' },
    { term: 'replica', plain: 'A live copy of a database that follows every change made on the primary. You can read from it, but not write to it.', concept: 'replication' },
    { term: 'replication lag', plain: 'How far a replica is behind the primary. Usually well under a second, but it can grow to seconds or more when the replica is busy.', concept: 'replication' },
    { term: 'stale', plain: 'Out of date. A stale read shows data as it was before a recent change.' },
    { term: 'read-your-writes', plain: 'A guarantee that after you change something, your own next read shows that change.', concept: 'consistency' },
    { term: 'cache', plain: 'A store of ready answers kept close by, so the database is not asked again for the same thing.', concept: 'caching' },
    { term: 'partitioning', plain: 'Splitting one big table into smaller pieces, called partitions, on the same database server. Queries still use the one table name.' },
    { term: 'sharding', plain: 'Splitting the rows of your data across several database servers, called shards. Each shard holds only some of the rows.', concept: 'replication' },
    { term: 'shard key', plain: 'The column that decides which shard a row lives on, such as user_id.', concept: 'replication' },
    { term: 'hot spot', plain: 'One server, or shard, that gets far more of the work than the others.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Scaling a database is like growing a library',
      intro: 'A town library gets busier every year. The librarians have many options, from cheap to very hard.',
      pairs: [
        { icon: '🗂️', everyday: 'A better catalogue, so books are found fast', idea: 'Indexes and better queries' },
        { icon: '📚', everyday: 'Copies of the popular books in a reading room', idea: '[[replica|Read replicas]]: copies that answer reads' },
        { icon: '🕐', everyday: 'New editions reach the reading room a little later', idea: '[[replication lag|Replication lag]]: replicas are slightly behind' },
        { icon: '🗄️', everyday: 'Splitting the shelves by year, in the same building', idea: '[[partitioning|Partitioning]]: one table in pieces, one server' },
        { icon: '🏛️', everyday: 'Opening branch libraries, each with some of the books', idea: '[[sharding|Sharding]]: rows split across servers' },
      ],
      limits: 'A reader can see that a reading-room copy is an old edition. A stale row from a replica looks exactly like a fresh one. And moving books between branches takes a van, while moving rows between shards must happen while the app keeps running.',
    },
    {
      kind: 'text',
      heading: 'Cheapest first',
      body: 'When the database gets slow, try these roughly in this order. Each step costs more effort than the one before.\n\n1. **Fix queries and add indexes.** On a big table, one missing index can make a query many times slower.\n2. **Use a connection pool**, sized so that every copy of the app together stays under max_connections.\n3. **Add a [[cache]]** for answers that are read often and change rarely.\n4. **Vertical scaling**: a bigger database machine.\n5. **Read [[replica|replicas]]**: copies that take the reads.\n6. **[[partitioning|Partitioning]]**: split huge tables into pieces.\n7. **[[sharding|Sharding]]**: split the data across several servers.\n\nMany apps never need steps 6 and 7. A single well-tuned PostgreSQL server on a big machine handles a lot.',
    },
    {
      kind: 'text',
      heading: 'Read replicas',
      body: 'Most apps read far more than they write. A product page is viewed thousands of times for every edit.\n\nSo keep one **[[primary]]** that takes every write, and add one or more **[[replica|replicas]]**. In PostgreSQL, a replica receives a stream of every change from the primary, and replays it. Replicas accept reads only.\n\nBy default, the primary does not wait for its replicas. It saves the change, answers your app, and sends the change on. So a replica is always a little behind: this is **[[replication lag]]**. It is usually well under a second. When a replica is busy, it can grow to seconds or more.\n\nPostgreSQL can be told to wait until a replica confirms each change. Then the copy is safe on two servers, but every write is slower.',
    },
    {
      kind: 'trace',
      heading: 'A copy that is a moment behind',
      intro: 'A model: two objects stand for two database servers. A list holds the changes that are still on their way.',
      code: `const primary = { name: "Ada" };
const replica = { name: "Ada" };
const onTheWay = [];
function rename(name) {
  primary.name = name;
  onTheWay.push(name);
}
function catchUp() {
  replica.name = onTheWay.shift();
}
rename("Ada L.");
console.log("primary: " + primary.name + " | replica: " + replica.name);
catchUp();
console.log("primary: " + primary.name + " | replica: " + replica.name);`,
      steps: [
        { line: 1, say: 'The primary holds the real data.', vars: { primary: '{ name: "Ada" }' } },
        { line: 2, say: 'The replica holds a copy. Both agree.', vars: { primary: '{ name: "Ada" }', replica: '{ name: "Ada" }' } },
        { line: 3, say: 'No change is on its way.', vars: { primary: '{ name: "Ada" }', replica: '{ name: "Ada" }', onTheWay: '[]' } },
        { line: 5, say: 'A write changes the primary.', vars: { primary: '{ name: "Ada L." }', replica: '{ name: "Ada" }', onTheWay: '[]' } },
        { line: 6, say: 'The change is sent, but the primary does not wait until it arrives.', vars: { primary: '{ name: "Ada L." }', replica: '{ name: "Ada" }', onTheWay: '["Ada L."]' } },
        { line: 12, say: 'Who reads from the replica now sees the old name. This moment is the lag.', vars: { primary: '{ name: "Ada L." }', replica: '{ name: "Ada" }', onTheWay: '["Ada L."]' }, out: 'primary: Ada L. | replica: Ada' },
        { line: 9, say: 'The change arrives, and the replica repeats it.', vars: { primary: '{ name: "Ada L." }', replica: '{ name: "Ada L." }', onTheWay: '[]' } },
        { line: 14, say: 'Both agree again.', vars: { primary: '{ name: "Ada L." }', replica: '{ name: "Ada L." }', onTheWay: '[]' }, out: 'primary: Ada L. | replica: Ada L.' },
      ],
    },
    {
      kind: 'sequence',
      heading: 'A rename, and a stale read',
      intro: 'The app sends writes to the primary and reads to a replica. Watch what Ada sees.',
      lanes: [
        { id: 'browser', label: 'Browser', icon: '🖥️', sub: 'Ada' },
        { id: 'app', label: 'App', icon: '⚙️', sub: 'routes queries' },
        { id: 'primary', label: 'Primary', icon: '🗄️', sub: 'takes writes' },
        { id: 'replica', label: 'Replica', icon: '📚', sub: 'takes reads' },
      ],
      steps: [
        { from: 'browser', to: 'app', label: 'rename me to "Ada L."', note: 'Ada changes her display name.' },
        { from: 'app', to: 'primary', label: 'UPDATE users SET name = …', note: 'Writes always go to the primary.' },
        { from: 'primary', to: 'app', label: 'saved', note: 'The primary answers at once. The change is still on its way to the replica.', tone: 'good' },
        { from: 'browser', to: 'app', label: 'GET /profile', note: 'Ada\'s page reloads straight away.' },
        { from: 'app', to: 'replica', label: 'SELECT name FROM users …', note: 'The read goes to the replica.' },
        { from: 'replica', to: 'app', label: '"Ada"', note: 'The replica has not received the change yet. Ada sees her old name, and thinks the save failed.', tone: 'bad' },
        { from: 'primary', to: 'replica', label: 'the rename arrives', note: 'A moment later, the replica catches up.' },
        { from: 'app', to: 'primary', label: 'Fix: Ada wrote 1 s ago, so read from the primary', note: 'For a few seconds after a user writes, send that user\'s reads to the primary.' },
        { from: 'primary', to: 'app', label: '"Ada L."', note: 'Ada sees her own change. Everyone else can keep reading from the replica.', tone: 'good' },
      ],
    },
    {
      kind: 'text',
      heading: 'Seeing your own changes',
      body: 'Users expect **[[read-your-writes]]**: after they change something, they see the change. Other users seeing it a second later is usually fine.\n\nA simple way to give users that: remember when each user last wrote. For a few seconds after, send that user\'s reads to the primary. Everyone else reads from replicas.\n\nPick the few seconds to be safely longer than your usual lag. Some data should always come from the primary, such as a balance just before a payment.',
    },
    {
      kind: 'code',
      heading: 'Did this user just write?',
      language: 'js',
      code: `const WINDOW = 5;     // seconds, safely longer than the usual lag
const lastWrite = { ada: 100 };    // ada wrote at second 100

console.log(102 - lastWrite["ada"] < WINDOW);   // true: 2 seconds ago, use the primary
console.log(105 - lastWrite["ada"] < WINDOW);   // false: long enough, use the replica
console.log(lastWrite["bo"]);                   // undefined: bo never wrote`,
      caption: 'Now minus the last write gives the seconds in between. A user who never wrote has no entry, so check for undefined first.',
    },
    {
      kind: 'text',
      heading: 'Partitioning: one table in pieces',
      body: 'Some tables grow huge, such as a table of events with billions of rows. PostgreSQL can split such a table into **partitions**: smaller tables behind one table name. You choose how:\n\n- **by range**, such as one partition per month;\n- **by list**, such as one partition per country;\n- **by hash**, which spreads rows evenly.\n\nA query that asks for December can skip every other partition. Deleting old data becomes easy too: drop an old month\'s partition instead of deleting millions of rows.\n\nAll partitions still live on **the same server**. Partitioning makes big tables easier to handle. It does not add more machines.',
    },
    {
      kind: 'code',
      heading: 'A table split by month',
      language: 'sql',
      code: 'CREATE TABLE events (id bigint, happened_on date, body text)\n  PARTITION BY RANGE (happened_on);\n\nCREATE TABLE events_2026_12 PARTITION OF events\n  FOR VALUES FROM (\'2026-12-01\') TO (\'2027-01-01\');',
      caption: 'Rows for December 2026 are stored in events_2026_12. The end date is not included, so 1 January belongs to the next partition. Queries still say FROM events.',
    },
    {
      kind: 'text',
      heading: 'Sharding: rows on many servers',
      body: 'When one server cannot keep up with the writes, even at its biggest, you can split the rows across several servers. Each server is a **shard**, and holds only some of the rows.\n\nThe **[[shard key]]** decides where each row lives, for example `user_id`. A good shard key:\n\n- **spreads the work evenly**, so no shard becomes a **[[hot spot]]**;\n- **keeps related rows together**, so most queries need only one shard. With user_id, all of one user\'s orders sit on the same shard.\n\nSharding is hard to undo:\n\n- A query across all users, such as "total sales today", must ask every shard and add up the answers.\n- Joins between rows on different shards are slow or impossible.\n- Adding a shard means moving rows while the app keeps running.\n\nPostgreSQL does not shard by itself. Tools such as the Citus extension add it.',
    },
    {
      kind: 'code',
      heading: 'Which shard holds this user?',
      language: 'js',
      code: `const shards = 4;
console.log(42 % shards);    // 2: user 42 lives on shard 2, every time
console.log(43 % shards);    // 3: the next user lives on another shard

// A question about all users: ask every shard, then add up.
const salesPerShard = [120, 80, 200, 100];
let total = 0;
for (const sales of salesPerShard) total = total + sales;
console.log(total);          // 500`,
      caption: 'The remainder % spreads ids over the shards 0 to 3. Real systems often put a hash in front, so that any kind of key spreads well.',
    },
    {
      kind: 'text',
      heading: 'Count the connections again',
      body: 'Every copy of your app has its own connection pool. Scale the app out, and the connections multiply.\n\n- 12 copies × a pool of 10 = 120 connections. With max_connections at 100, some are refused.\n\nThe rule is the same as before: pool size × copies of the app must stay under max_connections, with room to spare. Each replica has its own limit as well. A shared pooler such as PgBouncer helps when there are many copies.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Replicas are a little behind',
      body: 'Sending every read to a replica means a user can save a change and not see it on the very next page. Route a user\'s reads to the primary for a few seconds after they write, and read data that must be exact from the primary.',
    },
    {
      kind: 'summary',
      points: [
        'Fix queries, add indexes and pool connections first. Then cache, buy a bigger machine, add replicas, partition and, last of all, shard.',
        'Replicas take reads, but lag a little behind the primary, so a read can be stale.',
        'Keep read-your-writes by sending a user\'s reads to the primary for a few seconds after they write.',
        'Partitioning splits a table on one server. Sharding splits rows across servers by a shard key that spreads load and keeps related rows together.',
        'Pool size × copies of the app must stay under max_connections.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Adding replicas or shards before fixing slow queries.', why: 'A missing index is just as slow on every copy. You pay for more servers and stay slow.', fix: 'Fix queries and indexes first. They are the cheapest step.' },
    { mistake: 'Reading from a replica right after the same user wrote.', why: 'Replication lag means the replica may not have the change yet. The user thinks the save failed.', fix: 'Send that user\'s reads to the primary for a few seconds after a write.' },
    { mistake: 'Choosing a shard key that puts most of the work on one shard, such as country when most users live in one country.', why: 'That shard becomes a hot spot, while the others sit idle.', fix: 'Choose a key with many evenly used values, such as a user id, that also keeps related rows together.' },
  ],
  realWorld: [
    'Many busy sites run one primary with several read replicas, and nothing more.',
    'Apps that store events or logs often partition the table by month and drop old months.',
    'Very large apps shard by user or by customer, so one customer\'s data always lives on one shard.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'shards-warmup',
      title: 'Connections, Shards and a Total',
      brief: 'Three short jobs with numbers: count the connections, find the shard of a user, and add up the answers of all shards.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: multiply, then compare: `return copies * poolSize <= maxConnections;`.',
        'Job 2: the remainder: `return userId % shards;`.',
        'Job 3: start with `let total = 0;`. In the loop, `total = total + shard.sales;`. After the loop, `return total;`.',
      ],
      starterCode: `// 1. Every copy of the app opens its own pool of connections.
//    Give back true when all of them together are not more
//    than maxConnections. Otherwise false.
function connectionsFit(copies, poolSize, maxConnections) {

}

// 2. Give back the number of the shard that holds this user:
//    the remainder of userId divided by the number of shards.
function shardFor(userId, shards) {

}

// 3. No shard knows the sales of all users. Ask every shard.
//    list looks like [{ sales: 120 }, { sales: 80 }].
//    Give back all sales together.
function totalSales(list) {
  return list[0].sales;
}

console.log(connectionsFit(12, 10, 100));
console.log(shardFor(42, 4));
console.log(totalSales([{ sales: 120 }, { sales: 80 }]));
`,
      tests: [
        gives('t1', 'connectionsFit compares all connections with the limit', ['connectionsFit(12, 10, 100)', false], ['connectionsFit(4, 10, 100)', true], ['connectionsFit(10, 10, 100)', true]),
        gives('t2', 'shardFor always gives the same shard for the same user', ['shardFor(42, 4)', 2], ['shardFor(8, 4)', 0], ['shardFor(42, 5)', 2], ['shardFor(43, 4)', 3]),
        gives('t3', 'totalSales adds the sales of every shard', ['totalSales([{ sales: 120 }, { sales: 80 }])', 200], ['totalSales([{ sales: 1 }, { sales: 2 }, { sales: 3 }])', 6]),
      ],
      solution: `function connectionsFit(copies, poolSize, maxConnections) {
  return copies * poolSize <= maxConnections;
}

function shardFor(userId, shards) {
  return userId % shards;
}

function totalSales(list) {
  let total = 0;
  for (const shard of list) {
    total = total + shard.sales;
  }
  return total;
}

console.log(connectionsFit(12, 10, 100));
console.log(shardFor(42, 4));
console.log(totalSales([{ sales: 120 }, { sales: 80 }]));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'router-lab',
      title: 'Primary or Replica?',
      brief: 'Write `route`, which decides where each query goes. Writes go to the primary. Reads go to the replica, unless that same user wrote less than WINDOW seconds ago.',
      difficulty: 3,
      xp: 160,
      hints: [
        'For a write: set `lastWrite[query.userId] = now;` and return "primary".',
        'For a read: `const last = lastWrite[query.userId];`.',
        'If last is not undefined and `now - last < WINDOW`, return "primary". Otherwise return "replica".',
      ],
      starterCode: `${ROUTER_LAB_TOP}
// route(query, now): give back "primary" or "replica".
// query looks like { userId: "ada", kind: "write" } or { userId: "ada", kind: "read" }.
// 1. A write goes to "primary". Also remember: lastWrite[query.userId] = now.
// 2. A read goes to "primary" if this user wrote less than WINDOW seconds ago.
//    Otherwise it goes to "replica".
// This version sends every read to the replica, so users can miss their own changes.
function route(query, now) {
  if (query.kind === "write") {
    return "primary";
  }
  return "replica";
}
${ROUTER_LAB_CHECKS}`,
      tests: [
        beCheck('t1', 'A write goes to the primary', 'gave("For a write, route", results.write, "primary");'),
        beCheck('t2', 'A read by a user who has not written goes to the replica', 'gave("For a read by bo, who never wrote, route", results.strangerRead, "replica"); gave("For a read by dee, who never wrote, route", results.neverWrote, "replica");'),
        beCheck('t3', 'A read 2 seconds after the same user\'s write goes to the primary', 'gave("2 seconds after a write by the same user, route", results.readSoon, "primary");'),
        beCheck('t4', 'A read 5 seconds after the write goes back to the replica', 'gave("5 seconds after a write by the same user, route", results.readLater, "replica");'),
        beCheck('t5', 'The window counts from the user\'s latest write', 'gave("After writes at 200 and 210, a read at 212: route", results.afterSecondWrite, "primary");'),
      ],
      solution: `${ROUTER_LAB_TOP}
function route(query, now) {
  if (query.kind === "write") {
    lastWrite[query.userId] = now;
    return "primary";
  }
  const last = lastWrite[query.userId];
  if (last !== undefined && now - last < WINDOW) {
    return "primary"; // this user just wrote: the replica may be behind
  }
  return "replica";
}
${ROUTER_LAB_CHECKS}`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'db-scaling-check',
      title: 'Copies, Pieces and Shards',
      brief: 'Choose the next step for a struggling database, and predict what replicas and shards do.',
      difficulty: 3,
      xp: 120,
      passThreshold: 0.8,
      hints: ['Cheapest first: queries and indexes.', 'Replicas are a little behind the primary.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'Ada changes her name and the page reloads straight away, still showing the old name. A second later it is right. Reads go to a replica. Why?',
          options: [
            { id: 'a', text: 'Replication lag: the replica had not received the change yet.' },
            { id: 'b', text: 'The primary lost the change.', feedback: 'A second later the name is right, so the change was saved. It just reached the replica late.' },
            { id: 'c', text: 'The browser kept an old page.', feedback: 'The app really read the old name from the replica. The fix belongs in how reads are routed.' },
          ],
          correct: ['a'],
          explanation: 'The primary answers before the replica has the change. Send Ada\'s reads to the primary for a few seconds after she writes.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'The orders page is slow. The database machine is busy, and the query searches orders by customer_id, which has no index. What should you try first?',
          options: [
            { id: 'a', text: 'Add an index on customer_id.' },
            { id: 'b', text: 'Shard the orders table across four servers.', feedback: 'Sharding is the hardest step. Without the index, each shard still reads its whole table.' },
            { id: 'c', text: 'Add three read replicas.', feedback: 'Each replica would run the same slow query. Fix the query first.' },
          ],
          correct: ['a'],
          explanation: 'Queries and indexes come first: they are the cheapest fix and often the biggest.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'A shop with customers all over the world must shard its orders. 70% of customers live in one country. Which shard key is best?',
          options: [
            { id: 'a', text: 'customer_id, run through a hash, so load is even and each customer\'s orders stay together' },
            { id: 'b', text: 'country', feedback: 'One shard would get 70% of the work: a hot spot.' },
            { id: 'c', text: 'order date', feedback: 'Every new order would go to the shard holding today, so one shard takes all the writes.' },
          ],
          correct: ['a'],
          explanation: 'A good shard key spreads work evenly and keeps related rows together. A customer id does both.',
        },
        {
          id: 'q4', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? There are 12 copies of the app, each with a pool of 10 connections, and max_connections is 100.',
          code: 'const total = 12 * 10;\nconsole.log(total <= 100 ? "fits" : "too many: " + total);',
          accept: ['too many: 120'],
          explanation: '12 × 10 = 120, which is more than 100. Some connections would be refused. Use smaller pools, or a shared pooler such as PgBouncer.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept',
          prompt: 'What is the main difference between partitioning and sharding?',
          options: [
            { id: 'a', text: 'Partitions of a table live on one server. Shards are separate servers, each with some of the rows.' },
            { id: 'b', text: 'Partitioning copies every row, and sharding does not.', feedback: 'Neither copies rows. Copies are what replicas are for.' },
            { id: 'c', text: 'There is none. They are two names for the same thing.', feedback: 'Only sharding adds more servers. Partitioning splits a table within one server.' },
          ],
          correct: ['a'],
          explanation: 'Partitioning makes a huge table easier to handle on one server. Sharding spreads the rows, and the work, across several.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'Orders are sharded by customer_id across 8 shards. A report needs total sales for today, across all customers. What has to happen?',
          options: [
            { id: 'a', text: 'Every shard is asked for its total, and the app adds the 8 answers together.' },
            { id: 'b', text: 'One shard is asked, because it holds a copy of everything.', feedback: 'Each shard holds only its own customers\' orders. No shard has them all.' },
            { id: 'c', text: 'It cannot be done once data is sharded.', feedback: 'It can, but it touches every shard, so it is slower and more work.' },
          ],
          correct: ['a'],
          explanation: 'Queries that span all customers must visit every shard. That is one cost of sharding.',
        },
      ],
    },
  ],
  masteryRequires: ['router-lab', 'db-scaling-check'],
};

/* ================================================================== */
/* arch.high-availability                                               */
/* ================================================================== */

const AVAILABILITY_TRACE = `function series(list) {
  let up = 1;
  for (const a of list) {
    up = up * a;
  }
  return up;
}
const chain = series([0.999, 0.999, 0.999]);
console.log((chain * 100).toFixed(2) + "%");
const pair = 1 - (1 - 0.99) * (1 - 0.99);
console.log((pair * 100).toFixed(2) + "%");`;

const HA_LAB_CHECKS = `
// These lines check your work. Leave them as they are.
const results = {
  chain: series([0.999, 0.999, 0.999]),
  single: series([0.99]),
  pair: parallel([0.99, 0.99]),
  three: parallel([0.9, 0.9, 0.9]),
  monthly: downtimeMinutesPerMonth(0.999),
  // two load balancers, then three app instances, then one database
  system: series([parallel([0.999, 0.999]), parallel([0.99, 0.99, 0.99]), 0.9995]),
};
console.log(results);
`;

const HA_LAB_TOP = `// Availability is written as a fraction: 0.999 means 99.9%.
// This lab assumes failures are independent: one part failing
// does not make another part more likely to fail.
`;

const highAvailability: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Turn an availability percentage into minutes of downtime per month and hours per year.' },
    { id: 'o2', text: 'Calculate the availability of parts in series and in parallel.' },
    { id: 'o3', text: 'Find the single points of failure in a system, and say how to remove each one.' },
    { id: 'o4', text: 'Explain what can go wrong in a failover: lost writes, split brain and a failover nobody tested.' },
  ],
  newTerms: [
    { term: 'high availability', plain: 'Designing a system so that it keeps working when parts of it fail.', concept: 'high-availability' },
    { term: 'availability', plain: 'The share of time a system is working for its users, written as a percentage such as 99.9%.' },
    { term: 'redundancy', plain: 'Having more than one of something, so another can carry on when one fails.' },
    { term: 'single point of failure', plain: 'One part that, if it breaks, takes the whole system down with it.', concept: 'high-availability' },
    { term: 'availability zone', plain: 'One of several separate data centres in the same region of a cloud provider, each with its own power and network.' },
    { term: 'database', plain: 'A program that stores an app\'s data safely, so it can be found again later.', concept: 'database' },
    { term: 'primary', plain: 'The one database server that accepts writes.' },
    { term: 'replica', plain: 'A live copy of a database that follows every change made on the primary.', concept: 'replication' },
    { term: 'failover', plain: 'Switching work from a failed part to its standby, such as making a replica the new primary.', concept: 'high-availability' },
    { term: 'split brain', plain: 'Two servers both believe they are the primary, and both accept writes. Their data then disagrees.', concept: 'distributed' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'High availability is like keeping a hospital\'s lights on',
      intro: 'A hospital cannot simply close when something breaks. It plans for every failure it can think of.',
      pairs: [
        { icon: '💡', everyday: 'The lights must stay on, whatever happens', idea: '[[high availability|High availability]]: keep working when parts fail' },
        { icon: '🚪', everyday: 'Two entrances, in case one is blocked', idea: '[[redundancy|Redundancy]]: two or more of everything' },
        { icon: '🔋', everyday: 'A generator that starts when the mains power fails', idea: '[[failover|Failover]] to a standby' },
        { icon: '🔗', everyday: 'A chain is only as strong as its weakest link', idea: 'Parts that are all needed multiply their weaknesses' },
        { icon: '🔧', everyday: 'Testing the generator every month', idea: 'Practising failover before you need it' },
      ],
      limits: 'A generator is either running or not. A standby database may be a little behind, so a failover can lose the last few changes. And two generators never both think they are the only one in charge, while two database servers can.',
    },
    {
      kind: 'text',
      heading: 'Availability in numbers',
      body: '**[[availability|Availability]]** is the share of time your system works for its users. It is usually written with "nines". The numbers look close together, but the downtime they allow is very different:',
    },
    {
      kind: 'code',
      heading: 'What each number allows',
      language: 'text',
      code: 'availability    down per year     down per 30-day month\n99%             about 3.65 days   about 7.2 hours\n99.9%           about 8.76 hours  about 43 minutes\n99.99%          about 53 minutes  about 4.3 minutes\n99.999%         about 5.3 minutes about 26 seconds',
      caption: 'A year has 8,760 hours. 0.1% of that is 8.76 hours. A 30-day month has 43,200 minutes, and 0.1% of that is 43.2 minutes.',
    },
    {
      kind: 'code',
      heading: 'From a percentage to minutes',
      language: 'js',
      code: `const up = 0.999;                         // 99.9% as a fraction: divide by 100
const down = 1 - up;                      // the rest: about 0.001
const minutesInMonth = 30 * 24 * 60;      // days, hours, minutes: 43200
const downtime = down * minutesInMonth;
console.log(downtime.toFixed(1));         // "43.2"`,
      caption: 'JavaScript makes tiny rounding errors with decimals, such as 0.0010000000000000009. `toFixed(1)` gives a text with one decimal. The checks in the labs accept such tiny errors.',
    },
    {
      kind: 'text',
      heading: 'Parts in series multiply',
      body: 'A request often needs several parts, one after another: the load balancer, the app and the [[database]]. If any one of them is down, the request fails. These parts are **in series**.\n\nTo get the availability of the whole chain, multiply the parts. Three parts at 99.9% each give 0.999 × 0.999 × 0.999 ≈ 0.997, so about 99.7%. That is roughly three times the downtime of one part.\n\nEvery part you add in series makes the whole a little less available, never more.',
    },
    {
      kind: 'text',
      heading: 'Parts in parallel cover for each other',
      body: 'Now run two app instances, either of which can serve. The app is down only if **both** are down at once. These parts are **in parallel**.\n\nIf each is up 99% of the time, each is down 1% of the time. Both down together: 0.01 × 0.01 = 0.0001. So the pair is up 99.99% of the time.\n\nThis only holds when the failures are **independent**. Two instances in the same building share its power. A bad release reaches every instance at once. Then they fail together, and the pair is barely better than one.',
    },
    {
      kind: 'trace',
      heading: 'Work out a chain and a pair',
      intro: 'Watch the series rule multiply three parts, then the parallel rule combine two instances.',
      code: AVAILABILITY_TRACE,
      steps: [
        { line: 8, say: 'series is called with three parts, each up 99.9% of the time.', vars: {} },
        { line: 2, say: 'up starts at 1, meaning 100%.', vars: { up: '1' } },
        { line: 4, say: 'First part: 1 × 0.999.', vars: { up: '0.999', a: '0.999' } },
        { line: 4, say: 'Second part: 0.999 × 0.999.', vars: { up: '0.998001', a: '0.999' } },
        { line: 4, say: 'Third part: × 0.999 again.', vars: { up: '0.997002999', a: '0.999' } },
        { line: 6, say: 'series gives back the product.', vars: { up: '0.997002999' } },
        { line: 9, say: 'As a percentage, rounded to two places: about 99.7%. Lower than any single part.', vars: { chain: '0.997002999' }, out: '99.70%' },
        { line: 10, say: 'Two instances, each down 1% of the time. Both are down together 0.01 × 0.01 = 0.0001 of the time.', vars: { chain: '0.997002999', pair: '0.9999' } },
        { line: 11, say: 'So the pair is up 99.99% of the time, if their failures are independent.', vars: { chain: '0.997002999', pair: '0.9999' }, out: '99.99%' },
      ],
    },
    {
      kind: 'text',
      heading: 'Remove every single point of failure',
      body: 'A **[[single point of failure]]** is a part with no backup. When it breaks, everything stops. Look for one at every layer:\n\n- **Load balancer**: run two, or rent one that already runs on many machines.\n- **App**: at least two instances, with health checks, so a broken one gets no requests.\n- **Machines and buildings**: place instances in two or more **[[availability zone|availability zones]]**. A zone is a separate data centre with its own power and network.\n- **[[database]]**: keep a **[[replica]]** in another zone, ready to take over.\n- **Everything else you call**: a payment service or a mail service is part of the chain too.\n\nPlanned work counts as well. If an upgrade needs the site switched off, that is downtime too.',
    },
    {
      kind: 'text',
      heading: 'Failover',
      body: 'Instances are easy to make redundant: they are stateless, and the load balancer simply skips a broken one. A database is harder, because it holds the data.\n\nThe usual setup is one **[[primary]]** and a replica that follows every change. When the primary fails, the replica is made the new primary. This switch is a **[[failover]]**. Managed database services can do it automatically. It typically takes from a few seconds to a couple of minutes, because the failure must first be noticed.',
    },
    {
      kind: 'text',
      heading: 'What can go wrong in a failover',
      body: '- **Lost writes.** By default, a replica is a little behind the primary. Changes the primary saved but had not yet sent are lost when it dies. If that is not acceptable, make the primary wait for a replica to confirm each write. Writes get slower.\n- **[[split brain|Split brain]].** The network between the two servers breaks, but both keep running. The replica thinks the primary is dead and takes over. The old primary is still accepting writes too. Now two servers accept different writes, and the data disagrees. Good setups use a majority vote among three or more members, and make sure the old primary is shut off.\n- **A failover nobody tested.** The standby was misconfigured, or nobody remembers the steps. Practise failover on purpose, on a schedule, so the real one is boring.',
    },
    {
      kind: 'code',
      heading: 'Why three members, not two',
      language: 'js',
      code: `// A server may be the primary only with more than half of all votes.
const members = 3;
console.log(2 > members / 2);   // true: the side with two servers goes on
console.log(1 > members / 2);   // false: the side with one server must stop

console.log(1 > 2 / 2);         // false: with two members, neither side goes on`,
      caption: 'The network breaks a group into two sides. Only one side can have more than half, so there is never a second primary. With two members, each side has exactly half.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Two copies that fail together count as one',
      body: 'Two instances on the same machine, in the same zone, or running the same broken release, can all fail at the same moment. Redundancy only helps when the copies fail independently. Put them in different places, and change them one at a time.',
    },
    {
      kind: 'summary',
      points: [
        '99.9% availability allows about 43 minutes of downtime in a 30-day month. 99.99% allows about 4.3 minutes.',
        'Parts in series multiply: three parts at 99.9% give about 99.7%.',
        'Parts in parallel are down only when all are down, which helps only if their failures are independent.',
        'Remove single points of failure at every layer: load balancers, instances, zones and the database.',
        'Failover can lose the latest writes, can cause split brain, and fails when it was never tested.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Running two instances in the same zone, and calling it highly available.', why: 'One power cut or network failure in that zone takes both down together.', fix: 'Place instances in at least two availability zones.' },
    { mistake: 'Forgetting that every dependency is in series.', why: 'Your app can never be more available than the parts it cannot work without.', fix: 'Count every part a request needs, and multiply their availabilities.' },
    { mistake: 'Setting up a database failover and never trying it.', why: 'When the primary finally dies, the standby turns out to be broken, or nobody knows the steps.', fix: 'Practise failover on a schedule, and write down what you learn.' },
  ],
  realWorld: [
    'Cloud providers publish how available each service aims to be, and teams multiply those numbers to plan their own.',
    'Managed databases can keep a standby in a second zone and switch to it automatically.',
    'Some companies switch off parts of their own systems on purpose, to prove the backups really take over.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'weak-links-warmup',
      title: 'Find the Weak Link',
      brief: 'Three short jobs: how long is a part down, which parts have no backup, and who may be the primary?',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `return 1 - up;`.',
        'Job 2: `return parts.filter((part) => part.copies === 1);`.',
        'Job 3: more than half, so `>` and not `>=`: `return votes > members / 2;`.',
      ],
      starterCode: `// 1. up is a fraction: 0.99 means the part works 99% of the time.
//    Give back the fraction of the time that it is down.
function downShare(up) {

}

// 2. Give back a list of the single points of failure:
//    the parts that have exactly 1 copy. Use filter.
function singlePoints(parts) {
  return parts;
}

// 3. The network is broken, and a server counts its votes.
//    Give back true when it has more than half of all members.
function mayBePrimary(votes, members) {

}

console.log(downShare(0.75));
console.log(singlePoints([{ name: "app", copies: 3 }, { name: "database", copies: 1 }]));
console.log(mayBePrimary(1, 2));
`,
      tests: [
        near('t1', 'downShare gives the rest of the time', ['downShare(0.75)', 'downShare(0.75)', 0.25], ['downShare(0.99)', 'downShare(0.99)', 0.01]),
        beCheck('t2', 'singlePoints lists the parts with one copy', 'const names = (list) => { must(Array.isArray(list), "singlePoints gave back " + show(list) + ". It should be a list."); return list.map((p) => p.name); }; same("The list of single points of failure", names(singlePoints([{ name: "load balancer", copies: 1 }, { name: "app", copies: 3 }, { name: "database", copies: 1 }])), ["load balancer", "database"]); same("The list for a system with two of everything", names(singlePoints([{ name: "app", copies: 2 }])), []);'),
        gives('t3', 'Only more than half of the votes is enough', ['mayBePrimary(2, 3)', true], ['mayBePrimary(1, 3)', false], ['mayBePrimary(1, 2)', false], ['mayBePrimary(3, 5)', true]),
      ],
      solution: `function downShare(up) {
  return 1 - up;
}

function singlePoints(parts) {
  return parts.filter((part) => part.copies === 1);
}

function mayBePrimary(votes, members) {
  return votes > members / 2;
}

console.log(downShare(0.75));
console.log(singlePoints([{ name: "app", copies: 3 }, { name: "database", copies: 1 }]));
console.log(mayBePrimary(1, 2));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'availability-lab',
      title: 'Count the Nines',
      brief: 'Write three small functions: availability in series, availability in parallel, and minutes of downtime in a 30-day month.',
      difficulty: 3,
      xp: 160,
      hints: [
        'series: start with `let up = 1;` and multiply by every value in the list.',
        'parallel: start with `let down = 1;`, multiply by `(1 - a)` for every a, then return `1 - down`.',
        'A 30-day month has 30 * 24 * 60 = 43200 minutes. Downtime is (1 - a) times that.',
      ],
      starterCode: `${HA_LAB_TOP}
// 1. series(list): every part is needed. Multiply all the values together.
function series(list) {
  // your code here
}

// 2. parallel(list): any one part is enough. The group is down only when
//    every part is down. Multiply all the (1 - a) values, then give back 1 minus that.
function parallel(list) {
  // your code here
}

// 3. downtimeMinutesPerMonth(a): minutes of downtime allowed in a 30-day month.
function downtimeMinutesPerMonth(a) {
  // your code here
}
${HA_LAB_CHECKS}`,
      tests: [
        near('t1', 'Three parts at 99.9% in series give about 99.7%', ['series([0.999, 0.999, 0.999])', 'results.chain', 0.997002999]),
        near('t2', 'One part alone in series keeps its own availability', ['series([0.99])', 'results.single', 0.99]),
        near('t3', 'Two parts at 99% in parallel give 99.99%', ['parallel([0.99, 0.99])', 'results.pair', 0.9999]),
        near('t4', 'Three parts at 90% in parallel give 99.9%', ['parallel([0.9, 0.9, 0.9])', 'results.three', 0.999]),
        near('t5', '99.9% allows 43.2 minutes of downtime in a 30-day month', ['downtimeMinutesPerMonth(0.999)', 'results.monthly', 43.2]),
        near('t6', 'A whole system of two load balancers, three instances and one database comes out right', ['The availability of the whole system', 'results.system', 0.999999 * 0.999999 * 0.9995]),
      ],
      solution: `${HA_LAB_TOP}
function series(list) {
  let up = 1;
  for (const a of list) {
    up = up * a;
  }
  return up;
}

function parallel(list) {
  let down = 1;
  for (const a of list) {
    down = down * (1 - a); // the chance this part is down too
  }
  return 1 - down;
}

function downtimeMinutesPerMonth(a) {
  return (1 - a) * 30 * 24 * 60;
}
${HA_LAB_CHECKS}`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'match',
      id: 'ha-match',
      title: 'What Saves You?',
      brief: 'Drop each failure on the protection that keeps the site running through it.',
      difficulty: 2,
      xp: 90,
      hints: ['Ask what breaks: one program, one machine, one building, or the one database.'],
      targets: [
        { id: 'instances', label: 'Several instances behind a load balancer, with health checks' },
        { id: 'zones', label: 'Instances in two or more availability zones' },
        { id: 'replica', label: 'A database replica that can take over' },
        { id: 'lb', label: 'A second load balancer, or one rented from a cloud provider' },
      ],
      cards: [
        { id: 'c1', label: 'One instance runs out of memory and stops answering.', targetId: 'instances', wrongFeedback: 'Only one instance failed. Health checks remove it, and the other instances keep serving.' },
        { id: 'c2', label: 'A data centre loses power for an hour.', targetId: 'zones', wrongFeedback: 'Every machine in that building goes down together. You need copies in another zone.' },
        { id: 'c3', label: 'The disk in the database server dies.', targetId: 'replica', wrongFeedback: 'The data lives on that server. A replica that follows every change can become the new primary.' },
        { id: 'c4', label: 'The one machine running the load balancer breaks.', targetId: 'lb', wrongFeedback: 'Every request passes through the load balancer, so it needs a twin of its own.' },
        { id: 'c5', label: 'A flood takes out one building and every machine in it.', targetId: 'zones', wrongFeedback: 'Several instances in the same building all drown together. Put them in different zones.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'ha-check',
      title: 'Nines and Weak Links',
      brief: 'Calculate availability, and find what can still take the system down.',
      difficulty: 3,
      xp: 120,
      passThreshold: 0.8,
      hints: ['In series, multiply. In parallel, multiply the chances of being down.', 'Copies only help if they fail independently.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'concept',
          prompt: 'Your service aims for 99.9% availability. About how much downtime does that allow in a 30-day month?',
          options: [
            { id: 'a', text: 'About 43 minutes' },
            { id: 'b', text: 'About 4 minutes', feedback: 'That is 99.99%. Each extra nine allows ten times less downtime.' },
            { id: 'c', text: 'About 9 hours', feedback: 'That is the downtime 99.9% allows in a whole year, not a month.' },
          ],
          correct: ['a'],
          explanation: '0.1% of 43,200 minutes is 43.2 minutes.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'A checkout needs three services, one after another. Each is available 99.9% of the time, and they fail independently. What is the best the checkout can manage?',
          options: [
            { id: 'a', text: 'About 99.7%' },
            { id: 'b', text: '99.9%, the same as each service', feedback: 'All three must be up at once. Each one adds its own downtime.' },
            { id: 'c', text: 'About 99.9999%', feedback: 'That is closer to the parallel rule (three parts in parallel give about 99.9999999%). These parts are all needed, so they are in series.' },
          ],
          correct: ['a'],
          explanation: '0.999 × 0.999 × 0.999 ≈ 0.997. Parts in series multiply, so the whole is weaker than any part.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'Two instances, each 99% available, should give 99.99% together. But a power cut in their one data centre took both down at once. What went wrong with the sum?',
          options: [
            { id: 'a', text: 'The parallel rule assumes independent failures. In one building, they share the same power.' },
            { id: 'b', text: 'The multiplication was wrong.', feedback: 'The sum was right for independent failures. These two can fail together.' },
            { id: 'c', text: 'Two instances are never enough.', feedback: 'Two can be enough, if they cannot fail together. Put them in different zones.' },
          ],
          correct: ['a'],
          explanation: 'Redundancy only helps when copies fail independently. Put them in different availability zones.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'The network between the primary and its replica breaks. The replica takes over and accepts writes. The old primary is still running and accepting writes from some app instances. What is this?',
          options: [
            { id: 'a', text: 'Split brain: two servers both act as primary, and their data disagrees.' },
            { id: 'b', text: 'A normal, healthy failover.', feedback: 'In a healthy failover the old primary stops. Here both accept writes.' },
            { id: 'c', text: 'Replication lag.', feedback: 'Lag is a replica being a little behind. Here two servers take different writes.' },
          ],
          correct: ['a'],
          explanation: 'Good setups use a majority vote among three or more members, and make sure the old primary is shut off before a new one takes writes.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'The primary database crashes. The replica takes over within a minute, but the last few seconds of orders are missing. Why?',
          options: [
            { id: 'a', text: 'The replica was a little behind. Changes the primary had saved but not yet sent were lost with it.' },
            { id: 'b', text: 'The load balancer deleted them.', feedback: 'The load balancer does not store orders. The data was on the primary only.' },
            { id: 'c', text: 'Failover always deletes the newest rows.', feedback: 'Failover deletes nothing. The replica simply never received those changes.' },
          ],
          correct: ['a'],
          explanation: 'By default the primary does not wait for replicas. To lose nothing, make it wait for a replica to confirm each write, at the cost of slower writes.',
        },
        {
          id: 'q6', type: 'choice', style: 'code-reading',
          prompt: 'Here is a system. Select ALL the single points of failure.',
          code: '1 load balancer\n3 app instances in 2 zones, with health checks\n1 database server, with no replica',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: 'The load balancer' },
            { id: 'b', text: 'The database server' },
            { id: 'c', text: 'The app instances', feedback: 'There are three, in two zones, and broken ones are skipped. Losing one does not stop the site.' },
          ],
          correct: ['a', 'b'],
          explanation: 'Anything that exists once, with no backup, is a single point of failure. Add a second load balancer and a database replica.',
        },
      ],
    },
  ],
  masteryRequires: ['availability-lab', 'ha-check'],
};

/** Lessons keyed by topic id. */
export const archScaleLessons: Record<TopicId, Lesson> = {
  'arch.caching': caching,
  'arch.queues': queues,
  'arch.scaling': scaling,
  'arch.load-balancing': loadBalancing,
  'arch.db-scaling': dbScaling,
  'arch.high-availability': highAvailability,
};
