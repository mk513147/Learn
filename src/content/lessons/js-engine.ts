import type { Lesson, TopicId } from '../types';
import { givesBack, holds, printsLine } from './fund-kit';

/**
 * JavaScript & TypeScript Deep Dive, part 1: the engine room.
 * Execution contexts, the call stack, the heap, hoisting and closures in practice.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). Each
 * lesson only uses ideas from its own topic and its prerequisites; `npm test`
 * checks this, and runs every trace, lab and "what does this print?" question.
 * Error messages quoted here are the exact ones V8 (Chrome, Edge, WebView2)
 * produces, so they match what the code lab shows.
 */

/* ================================================================== */
/* js.execution-context                                                 */
/* ================================================================== */

const executionContext: Lesson = {
  estimatedMinutes: 35,
  objectives: [
    { id: 'o1', text: 'Explain what an execution context is, and when JavaScript makes one.' },
    { id: 'o2', text: 'Predict that each call starts with a fresh set of local names.' },
    { id: 'o3', text: 'Follow the outer link to find a name that is not in the current context.' },
    { id: 'o4', text: 'Fix a function that wrongly keeps a running total outside itself.' },
  ],
  newTerms: [
    { term: 'execution context', plain: 'The workspace JavaScript makes to run some code. It holds the names that code can use, and a link to the scope outside.', concept: 'execution-context' },
    { term: 'global context', plain: 'The first execution context. JavaScript makes it once, when the program starts. It holds the names written outside every function.' },
    { term: 'outer link', plain: 'Each context points to the scope where its function was written. JavaScript follows it when a name is not found locally.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A fresh desk for every job',
      intro: 'Picture a workshop. Every new job gets its own clean desk, with its own notes. When the job is done, the desk is cleared.',
      pairs: [
        { icon: '🏛️', everyday: 'The main hall, set up once when the workshop opens', idea: 'The [[global context]], made once when the program starts' },
        { icon: '🪑', everyday: 'A fresh desk for each new job', idea: 'A new [[execution context]] for each function call' },
        { icon: '📝', everyday: 'The notes on that desk', idea: 'The call\'s own names: its parameters and local variables' },
        { icon: '📌', everyday: 'A pinned card: "Not on this desk? Check the hall."', idea: 'The [[outer link]] to the scope where the function was written' },
        { icon: '🧹', everyday: 'Clearing the desk when the job is done', idea: 'The context goes away when the function returns' },
      ],
      limits: 'A real desk is reused for the next job, notes and all. JavaScript always makes a brand new context, even for the same function.',
    },
    {
      kind: 'text',
      heading: 'What JavaScript keeps track of',
      body: 'While a program runs, JavaScript must always know two things. Which names exist right now? And what value does each one hold?\n\nIt keeps that information in an **execution context**. Think of it as a workspace with a list of names and values.\n\n- When the program starts, JavaScript makes the **global context**. It holds the names written outside every function.\n- Each time a function is **called**, JavaScript makes a **new** context for that call. It holds the parameters and the local variables.\n- When the call returns, its context is cleared away.',
    },
    {
      kind: 'code',
      heading: 'Two calls, two contexts',
      language: 'js',
      code: `let greeting = "Hello";          // lives in the global context

function greet(name) {
  let message = greeting + ", " + name;   // name and message live in this call's context
  return message;
}

console.log(greet("Ada"));       // Hello, Ada
console.log(greet("Grace"));     // Hello, Grace`,
      caption: 'Each call gets its own `name` and `message`. The second call knows nothing about the first one.',
    },
    {
      kind: 'trace',
      heading: 'Contexts come and go',
      intro: 'The "running in" row shows which context is active. Watch `points` and `total` appear for each call, then vanish.',
      code: `let bonus = 10;
function addBonus(points) {
  let total = points + bonus;
  return total;
}
let first = addBonus(5);
let second = addBonus(20);
console.log(first, second);`,
      steps: [
        { line: 1, say: 'The program starts. JavaScript makes the global context and stores `bonus` in it.', vars: { 'running in': 'global', bonus: '10' } },
        { line: 2, say: 'JavaScript learns the function `addBonus`. Nothing inside it runs yet.', vars: { 'running in': 'global', bonus: '10', addBonus: 'a function' } },
        { line: 6, say: 'Call `addBonus(5)`. A new context is made for this call. Its first name is `points`, set to 5.', vars: { 'running in': 'addBonus, call 1', points: '5' } },
        { line: 3, say: '`total` is made in this context. `bonus` is not here, so JavaScript follows the outer link to the global context and finds 10.', vars: { 'running in': 'addBonus, call 1', points: '5', total: '15', 'bonus (outer)': '10' } },
        { line: 4, say: 'The call returns 15. Its context is cleared away, with `points` and `total` inside it. Back in the global context, `first` is 15.', vars: { 'running in': 'global', bonus: '10', addBonus: 'a function', first: '15' } },
        { line: 7, say: 'Call `addBonus(20)`. A **brand new** context. Nothing is left over from call 1.', vars: { 'running in': 'addBonus, call 2', points: '20' } },
        { line: 3, say: 'A new `total`: 20 + 10 is 30.', vars: { 'running in': 'addBonus, call 2', points: '20', total: '30', 'bonus (outer)': '10' } },
        { line: 4, say: 'Return 30 and clear this context. `second` is 30.', vars: { 'running in': 'global', bonus: '10', addBonus: 'a function', first: '15', second: '30' } },
        { line: 8, say: 'Print both results.', vars: { 'running in': 'global', bonus: '10', addBonus: 'a function', first: '15', second: '30' }, out: '15 30' },
      ],
    },
    {
      kind: 'code',
      heading: 'After the call, its names are gone',
      language: 'js',
      code: `function addTip(bill) {
  let total = bill + 5;
  return total;
}

console.log(addTip(20));     // 25
console.log(typeof total);   // undefined: there is no total out here`,
      caption: 'The 25 came out through `return`. The name `total` did not. `typeof` is the one safe way to ask about a name that may not exist. Writing `console.log(total)` would stop the program with a ReferenceError.',
    },
    {
      kind: 'text',
      heading: 'The outer link points to where the function was written',
      body: 'When a name is not in the current context, JavaScript follows the **outer link**. That link points to the scope where the function was **written**, not to the code that called it.\n\nYou met this search in the lesson Where Names Can Be Used. Here you see it from the inside.',
    },
    {
      kind: 'trace',
      heading: 'Called from inside, but written outside',
      intro: 'There are two variables called `level`. Which one does `show` print? Make a guess before you press **Play**.',
      code: `let level = "global";
function show() {
  console.log(level);
}
function run() {
  let level = "inside run";
  show();
}
run();`,
      steps: [
        { line: 1, say: 'The first `level` is made in the global context.', vars: { 'running in': 'global', level: '"global"' } },
        { line: 9, say: 'Call `run`. It gets a new context, still empty.', vars: { 'running in': 'run' } },
        { line: 6, say: '`run` makes a `level` of its own. It lives in the context of this call only.', vars: { 'running in': 'run', level: '"inside run"' } },
        { line: 7, say: '`run` calls `show`. Another new context, for `show`. It has no names of its own.', vars: { 'running in': 'show' } },
        { line: 3, say: '`level` is not here, so follow the outer link. `show` was **written** in the global scope, so that is where the link goes. The `level` of `run` is never seen.', vars: { 'running in': 'show', 'level (outer)': '"global"' }, out: 'global' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Every call starts empty',
      body: 'Local variables never keep their values between calls. Each call makes them again from scratch.\n\nThe opposite trap is just as common. A running total kept **outside** the function is shared by every call. Old results then leak into new ones.',
    },
    {
      kind: 'text',
      heading: 'Several contexts at once',
      body: 'When one function calls another, both contexts exist at the same time. The caller is paused, waiting for the answer. Only the newest one is running.\n\nA later lesson shows how JavaScript keeps track of all the paused contexts.',
    },
    {
      kind: 'callout',
      tone: 'insight',
      title: 'One special case',
      body: 'Sometimes a call makes another function inside it and hands that function out. Then JavaScript keeps the names which that inner function still uses. Everything else is cleared away as usual.',
    },
    {
      kind: 'summary',
      points: [
        'An execution context is a workspace: the names some code can use, plus a link to the scope outside.',
        'The global context is made once, when the program starts.',
        'Every function call gets a brand new context. It is cleared away when the call returns.',
        'A name that is not found locally is looked up through the outer link: where the function was written.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Expecting a local variable to remember its value from the last call.', why: 'Each call makes a new context, so local variables start again from their first value.', fix: 'Return the value and store it outside, or pass it in as a parameter next time.' },
    { mistake: 'Thinking a function can see the local variables of the code that called it.', why: 'The outer link points to where the function was written, not to where it was called.', fix: 'Pass the value in as a parameter.' },
    { mistake: 'Keeping a running total in a global variable used by a function.', why: 'Every call adds to the same total, so the second call starts with the first call\'s result.', fix: 'Declare the total inside the function, so each call gets a fresh one.' },
  ],
  realWorld: [
    'When a browser runs a page, it first makes a global context for the page\'s script.',
    'Each click on a button calls a function, and each of those calls gets its own fresh context.',
    'The browser\'s developer tools have a Scope panel. When code is paused, it lists the current call\'s names and the global names.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'fresh-desks',
      title: 'A Fresh Desk for Each Order',
      brief: 'A warm-up. Write one small function, call it twice, and see what is left of its names.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Inside the function: `const total = price + deliveryFee;`, and then `return total;`.',
        'Job 2: `const book = withDelivery(10);`. The lamp works the same way.',
        'Job 3: `const leftOver = typeof total;`. It is one line, outside the function.',
      ],
      starterCode: `const deliveryFee = 4;

// 1. Inside the function, make a const called total:
//    the price plus the delivery fee. Then return it.
function withDelivery(price) {

}

// 2. Make two consts with two calls:
//    book is the price 10 with delivery, lamp is the price 30 with delivery.

// 3. Does total exist out here? Make a const called leftOver.
//    Store typeof total in it.
`,
      tests: [
        givesBack('t1', 'withDelivery(10)', 14),
        holds('t2', 'book', 14),
        holds('t3', 'lamp', 34),
        holds('t4', 'leftOver', 'undefined', 'leftOver shows that total does not exist outside the function'),
      ],
      solution: `const deliveryFee = 4;

function withDelivery(price) {
  const total = price + deliveryFee;
  return total;
}

const book = withDelivery(10);
const lamp = withDelivery(30);

const leftOver = typeof total;`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'context-check',
      title: 'Whose Desk Is It?',
      brief: 'Predict what each call can see, and what it starts with.',
      difficulty: 2,
      xp: 80,
      passThreshold: 0.8,
      hints: ['Every call starts with fresh local variables.', 'A missing name is looked up where the function was written.'],
      questions: [
        {
          id: 'q1', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? Type each printed line, with a space between them.',
          code: `let count = 0;
function add() {
  let count = 5;
  count = count + 1;
  return count;
}
console.log(add());
console.log(add());
console.log(count);`,
          accept: ['6 6 0', '6, 6, 0', '6,6,0', '660'],
          explanation: 'Each call makes its own `count`, starting at 5, so both calls give 6. The global `count` is a different variable and stays 0.',
        },
        {
          id: 'q2', type: 'choice', style: 'predict-output',
          prompt: 'What does this print?',
          code: `let level = "global";
function show() {
  console.log(level);
}
function run() {
  let level = "inside run";
  show();
}
run();`,
          options: [
            { id: 'a', text: 'global' },
            { id: 'b', text: 'inside run', feedback: '`show` cannot see the variables of the code that called it. Its outer link goes to where it was written.' },
            { id: 'c', text: 'undefined', feedback: '`level` is found in the global context, so it has a value.' },
          ],
          correct: ['a'],
          explanation: '`show` was written in the global scope. Its outer link leads there, where `level` is "global".',
        },
        {
          id: 'q3', type: 'choice', style: 'concept',
          prompt: 'When does JavaScript make a new execution context for a function?',
          options: [
            { id: 'a', text: 'Every time the function is called.' },
            { id: 'b', text: 'Once, when the function is written.', feedback: 'Writing a function only teaches JavaScript about it. Nothing runs yet.' },
            { id: 'c', text: 'Once, when the program starts.', feedback: 'That is the global context. Functions get a new one per call.' },
          ],
          correct: ['a'],
          explanation: 'Each call gets its own fresh context. Two calls of the same function never share local variables.',
        },
        {
          id: 'q4', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? Type each printed line, with a space between them.',
          code: `function double(n) {
  let result = n * 2;
  return result;
}
console.log(double(4));
console.log(typeof result);`,
          accept: ['8 undefined', '8, undefined', '8,undefined'],
          explanation: '`result` lived in the call\'s context, which was cleared away. The global context has no `result`, so `typeof` gives "undefined".',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'A function `countDays` gives the right answer the first time. After that, its answers keep getting bigger. What is the most likely cause?',
          options: [
            { id: 'a', text: 'It adds to a total that was declared outside the function.' },
            { id: 'b', text: 'JavaScript reuses the old context for the second call.', feedback: 'It never does. Every call gets a fresh context.' },
            { id: 'c', text: 'The function is called too quickly.', feedback: 'Speed has nothing to do with it. Look at where the total lives.' },
          ],
          correct: ['a'],
          explanation: 'A total kept outside the function is shared by all calls, so each call starts where the last one stopped.',
        },
      ],
    },
    {
      kind: 'debug',
      id: 'leftover-total',
      title: 'The Total That Keeps Growing',
      brief: 'The same question gives a different answer the second time. Find out why, and fix it.',
      difficulty: 2,
      xp: 120,
      hints: [
        'Where is `total` declared? Which contexts can see it?',
        'Each call should start counting from 0.',
        'Move `let total = 0;` inside the function.',
      ],
      ticket: {
        title: 'sumTo(3) gives 6, then 12',
        reporter: 'Quality team',
        severity: 'medium',
        body: '`sumTo(n)` should add up every whole number from 1 to n. The first call is right. Calling it again with the same number gives a bigger answer.',
      },
      evidence: [
        { label: 'Console', content: '6\n12' },
        { label: 'Expected', content: '6\n6' },
      ],
      buggyCode: `let total = 0;

function sumTo(n) {
  for (let i = 1; i <= n; i++) {
    total += i;
  }
  return total;
}

console.log(sumTo(3));   // expected 6
console.log(sumTo(3));   // expected 6 again`,
      tests: [
        { id: 't1', description: 'sumTo(3) gives 6, even when called twice in a row', assert: '(() => { const one = sumTo(3); const two = sumTo(3); if (one !== 6 || two !== 6) throw new Error("One call gave back " + one + ", and the next one " + two + "."); return true; })()' },
        givesBack('t2', 'sumTo(4)', 10, 'sumTo(4) gives 10'),
        givesBack('t3', 'sumTo(1)', 1, 'sumTo(1) gives 1'),
      ],
      rootCause: '`total` lived in the global context, so every call added to the same variable. Declaring it inside `sumTo` gives each call its own fresh `total`, starting at 0.',
      solution: `function sumTo(n) {
  let total = 0;
  for (let i = 1; i <= n; i++) {
    total += i;
  }
  return total;
}

console.log(sumTo(3));   // 6
console.log(sumTo(3));   // 6`,
      solutionAfterAttempts: 3,
    },
  ],
  masteryRequires: ['context-check', 'leftover-total'],
};

/* ================================================================== */
/* js.call-stack                                                        */
/* ================================================================== */

/** Calls one function of the trail lab and says which trail it left. */
const trailIs = (name: string, want: string) => `(() => { trail = ""; ${name}(); if (trail === "") throw new Error("${name}() left no trail."); if (trail.trim() !== "${want}") throw new Error("${name}() left this trail: " + trail); return true; })()`;

const callStack: Lesson = {
  estimatedMinutes: 30,
  objectives: [
    { id: 'o1', text: 'Describe how the call stack tracks calls that are paused and running.' },
    { id: 'o2', text: 'Predict the order of output when functions call other functions.' },
    { id: 'o3', text: 'Explain what a stack overflow is and what usually causes it.' },
  ],
  newTerms: [
    { term: 'call stack', plain: 'The pile of function calls that have started but not finished. The newest call is on top, and only the top one runs.', concept: 'call-stack' },
    { term: 'stack frame', plain: 'One entry on the call stack: a call\'s execution context, plus the line to come back to when it finishes.', concept: 'call-stack' },
    { term: 'stack overflow', plain: 'What happens when the call stack gets too tall. JavaScript stops the program with a RangeError.', concept: 'call-stack' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A pile of paused jobs',
      intro: 'You are cooking. The phone rings, so you pause cooking and answer it. During the call, the doorbell rings. You pause the call and open the door.',
      pairs: [
        { icon: '📚', everyday: 'A pile of sticky notes, one per paused job', idea: 'The [[call stack]]' },
        { icon: '🗒️', everyday: 'A note saying "cooking: stopped at step 3"', idea: 'A [[stack frame]]: one call, and the line to come back to' },
        { icon: '⬆️', everyday: 'A new interruption goes on top of the pile', idea: 'Calling a function adds a new frame on top' },
        { icon: '✅', everyday: 'Finish the top job, bin its note, carry on with the next one', idea: 'When a call returns, its frame comes off and the caller carries on' },
        { icon: '📦', everyday: 'So many notes that the pile falls over', idea: 'A [[stack overflow]]' },
      ],
      limits: 'People can pick any note from the pile. JavaScript cannot. It always finishes the newest call first.',
    },
    {
      kind: 'text',
      heading: 'Paused calls need to be remembered',
      body: 'Every call gets its own execution context. When one function calls another, the first one **pauses**. It waits for the answer.\n\nJavaScript must remember every paused call, and the line where each one stopped. It keeps them on the **call stack**.\n\n- Calling a function puts a new frame on **top**.\n- Only the top frame runs.\n- When it returns, its frame comes off. The frame below carries on from where it paused.',
    },
    {
      kind: 'code',
      heading: 'One function calls another',
      language: 'js',
      code: `function boilWater() {
  console.log("Boiling water");
}
function makeTea() {
  console.log("Start tea");
  boilWater();             // makeTea pauses here until boilWater is done
  console.log("Pour tea");
}
makeTea();
console.log("Done");`,
      caption: 'It prints Start tea, Boiling water, Pour tea, Done. `makeTea` cannot finish until `boilWater` has finished.',
    },
    {
      kind: 'trace',
      heading: 'Watch the stack grow and shrink',
      intro: 'The "call stack" row lists the frames from the bottom to the top. The newest frame is on the right.',
      code: `function boilWater() {
  console.log("Boiling water");
}
function makeTea() {
  console.log("Start tea");
  boilWater();
  console.log("Pour tea");
}
makeTea();
console.log("Done");`,
      steps: [
        { line: 1, say: 'JavaScript learns both functions. Only the global frame is on the stack.', vars: { 'call stack': 'global' } },
        { line: 9, say: 'Call `makeTea`. A new frame goes on top.', vars: { 'call stack': 'global → makeTea' } },
        { line: 5, say: 'The top frame runs.', vars: { 'call stack': 'global → makeTea' }, out: 'Start tea' },
        { line: 6, say: '`makeTea` calls `boilWater`. `makeTea` pauses at line 6, and a frame for `boilWater` goes on top.', vars: { 'call stack': 'global → makeTea → boilWater' } },
        { line: 2, say: 'Only the top frame runs: `boilWater`.', vars: { 'call stack': 'global → makeTea → boilWater' }, out: 'Boiling water' },
        { line: 3, say: '`boilWater` has finished. Its frame comes off. `makeTea` carries on from line 6, where it paused.', vars: { 'call stack': 'global → makeTea' } },
        { line: 7, say: 'The rest of `makeTea` runs.', vars: { 'call stack': 'global → makeTea' }, out: 'Pour tea' },
        { line: 8, say: '`makeTea` finishes. Its frame comes off too.', vars: { 'call stack': 'global' } },
        { line: 10, say: 'Back in the global code.', vars: { 'call stack': 'global' }, out: 'Done' },
      ],
    },
    {
      kind: 'text',
      heading: 'Newest in, first out',
      body: 'The newest call always finishes first. A call lower down can only carry on when everything above it is done.\n\nThat is why the output above has "Pour tea" **after** "Boiling water". The rest of `makeTea` had to wait.',
    },
    {
      kind: 'trace',
      heading: 'Recursion uses the same stack',
      intro: 'A recursive call is just another call. It gets its own frame, with its own `n`.',
      code: `function countDown(n) {
  if (n === 0) {
    console.log("Lift off!");
    return;
  }
  console.log(n);
  countDown(n - 1);
}
countDown(3);`,
      steps: [
        { line: 9, say: 'Call `countDown(3)`. A frame with n = 3 goes on.', vars: { 'call stack': 'global → countDown(3)', n: '3' } },
        { line: 6, say: 'n is not 0, so print it.', vars: { 'call stack': 'global → countDown(3)', n: '3' }, out: '3' },
        { line: 7, say: 'The frame with n = 3 pauses here. A new frame, with its own n = 2, goes on top.', vars: { 'call stack': 'global → countDown(3) → countDown(2)', n: '2' } },
        { line: 6, say: 'The top frame prints its n.', vars: { 'call stack': 'global → countDown(3) → countDown(2)', n: '2' }, out: '2' },
        { line: 7, say: 'Another frame goes on top, with n = 1.', vars: { 'call stack': 'global → countDown(3) → countDown(2) → countDown(1)', n: '1' } },
        { line: 6, say: 'Print 1.', vars: { 'call stack': 'global → countDown(3) → countDown(2) → countDown(1)', n: '1' }, out: '1' },
        { line: 7, say: 'One more frame, with n = 0. The stack is now five frames tall.', vars: { 'call stack': 'global → countDown(3) → countDown(2) → countDown(1) → countDown(0)', n: '0' } },
        { line: 3, say: 'This is the base case. Print the message.', vars: { 'call stack': 'global → countDown(3) → countDown(2) → countDown(1) → countDown(0)', n: '0' }, out: 'Lift off!' },
        { line: 4, say: 'The frame for n = 0 returns and comes off. Each paused frame now finishes, newest first, until only global is left.', vars: { 'call stack': 'global' } },
      ],
    },
    {
      kind: 'text',
      heading: 'When the pile gets too tall',
      body: 'The call stack has a size limit. It is big enough for several thousand frames, but not for an endless number.\n\nA function that keeps calling itself, and never reaches a base case, adds frame after frame. When the limit is reached, JavaScript stops the program with a **stack overflow**.',
    },
    {
      kind: 'code',
      heading: 'A stack overflow',
      language: 'js',
      code: `function forever(n) {
  return forever(n + 1);   // no base case: it never stops calling itself
}
forever(1);
// RangeError: Maximum call stack size exceeded`,
      caption: 'Every call adds a frame and none of them ever finishes. The message names the problem exactly.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'A missing base case overflows the stack',
      body: 'If you see "Maximum call stack size exceeded", look for a function that calls itself. Check that it has a base case, and that every call moves closer to it.\n\nAn endless **loop** does not do this. It adds no frames, so the program just hangs instead.',
    },
    {
      kind: 'text',
      heading: 'The stack in error messages',
      body: 'When an error stops a program, the message often lists the functions that were running. The newest call comes first.\n\nThat list is a snapshot of the call stack at that moment. It tells you the path the program took to reach the problem.',
    },
    {
      kind: 'code',
      language: 'text',
      code: `TypeError: price is not a function
    at addTax        (the newest call: the error happened here)
    at showBasket    (it called addTax, and was waiting)
    at openPage      (it called showBasket, and was waiting)`,
      caption: 'Read it from the top. The notes in brackets are ours. A real message shows the file and the line there.',
    },
    {
      kind: 'summary',
      points: [
        'The call stack holds every call that has started but not finished.',
        'Calling a function adds a frame on top. Only the top frame runs.',
        'When a call returns, its frame comes off and the caller carries on where it paused.',
        'Too many frames cause a stack overflow: "RangeError: Maximum call stack size exceeded".',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Thinking the caller keeps running while the called function works.', why: 'JavaScript runs one call at a time. The caller is paused until the called function returns.', fix: 'Read the code as a pile: finish the top call before going back down.' },
    { mistake: 'Writing a recursive function with no base case, or one it never reaches.', why: 'Each call adds a frame, so the stack grows until it overflows.', fix: 'Add a base case, and make sure each call moves closer to it.' },
    { mistake: 'Reading the list of running functions in an error message from the wrong end.', why: 'The newest call is listed first, which can feel upside down.', fix: 'Start at the top of the list: that is where the program was when it stopped.' },
  ],
  realWorld: [
    'Browser error messages list the calls that were running, newest first, so you can see how the program got there.',
    'Developer tools show a "Call Stack" panel when code is paused. Clicking a frame shows that call\'s variables.',
    'Walking a very deeply nested folder tree with recursion can overflow the stack. Programmers then switch to a loop.',
  ],
  activities: [
    {
      kind: 'quiz',
      id: 'stack-check',
      title: 'Top of the Pile',
      brief: 'Follow the stack as functions call each other.',
      difficulty: 2,
      xp: 90,
      passThreshold: 0.8,
      hints: ['A caller pauses until the function it called has finished.', 'The newest call is on top, and it finishes first.'],
      questions: [
        {
          id: 'q1', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? Type each printed line, with a comma between them.',
          code: `function a() {
  console.log("a start");
  b();
  console.log("a end");
}
function b() {
  console.log("b");
}
a();`,
          accept: ['a start, b, a end', 'a start b a end', 'a start,b,a end'],
          explanation: '`a` prints "a start", then pauses while `b` runs and prints "b". Then `a` carries on and prints "a end".',
        },
        {
          id: 'q2', type: 'choice', style: 'concept',
          prompt: 'What is on the call stack while `b` is running? List it from bottom to top.',
          code: `function a() {
  console.log("a start");
  b();
  console.log("a end");
}
function b() {
  console.log("b");
}
a();`,
          options: [
            { id: 'a', text: 'global → a → b' },
            { id: 'b', text: 'global → b', feedback: '`a` has not finished. It is paused under `b`, waiting.' },
            { id: 'c', text: 'b → a → global', feedback: 'That is top to bottom. The global frame is always at the bottom.' },
          ],
          correct: ['a'],
          explanation: 'The global code called `a`, and `a` called `b`. All three frames are on the stack, with `b` on top.',
        },
        {
          id: 'q3', type: 'choice', style: 'predict-output',
          prompt: 'What does this print, in order?',
          code: `function first() {
  second();
  console.log(1);
}
function second() {
  third();
  console.log(2);
}
function third() {
  console.log(3);
}
first();`,
          options: [
            { id: 'a', text: '1, 2, 3', feedback: 'Each function calls the next one **before** it prints.' },
            { id: 'b', text: '3, 2, 1' },
            { id: 'c', text: '1, 3, 2', feedback: '`first` cannot print until `second` has finished.' },
          ],
          correct: ['b'],
          explanation: 'The stack grows to global → first → second → third. `third` prints 3 and finishes, then `second` prints 2, then `first` prints 1.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'A program stops with "RangeError: Maximum call stack size exceeded". What is the most likely cause?',
          options: [
            { id: 'a', text: 'A function keeps calling itself and never reaches its base case.' },
            { id: 'b', text: 'A loop runs a million times.', feedback: 'A loop adds no frames. An endless loop hangs, but it does not overflow the stack.' },
            { id: 'c', text: 'A variable holds a very big number.', feedback: 'Big numbers have nothing to do with the stack.' },
          ],
          correct: ['a'],
          explanation: 'Each call adds a frame. Without a base case, frames pile up until the limit is reached.',
        },
        {
          id: 'q5', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: `function down(n) {
  if (n === 0) {
    return "done";
  }
  return down(n - 1);
}
console.log(down(3));`,
          accept: ['done'],
          explanation: 'The calls go down(3), down(2), down(1), down(0). The last one returns "done", and each frame passes it back down.',
        },
        {
          id: 'q6', type: 'choice', style: 'code-reading',
          prompt: 'How many frames for `down` are on the stack when `n` is 0?',
          code: `function down(n) {
  if (n === 0) {
    return "done";
  }
  return down(n - 1);
}
console.log(down(3));`,
          options: [
            { id: 'a', text: '1', feedback: 'The earlier calls have not finished yet. They are paused below.' },
            { id: 'b', text: '3', feedback: 'Count them: n = 3, 2, 1 and 0.' },
            { id: 'c', text: '4' },
          ],
          correct: ['c'],
          explanation: 'The frames for n = 3, 2 and 1 are all paused, waiting. The frame for n = 0 is on top.',
        },
      ],
    },
    {
      kind: 'order',
      id: 'frame-order',
      title: 'Frames On, Frames Off',
      brief: 'The global code calls `makeTea`, which calls `boilWater`. Put the events in the order they happen.',
      difficulty: 2,
      xp: 70,
      hints: ['A function cannot carry on until the function it called has finished.'],
      items: [
        { id: 'tea-on', label: 'A frame for makeTea goes on the stack' },
        { id: 'tea-pause', label: 'makeTea pauses at its call to boilWater' },
        { id: 'water-on', label: 'A frame for boilWater goes on top' },
        { id: 'water-off', label: 'boilWater finishes and its frame comes off' },
        { id: 'tea-resume', label: 'makeTea carries on from where it paused' },
        { id: 'tea-off', label: 'makeTea finishes and its frame comes off' },
      ],
      orderingRules: [
        { before: 'tea-on', after: 'tea-pause', reason: 'makeTea must start running before it can pause.' },
        { before: 'tea-pause', after: 'water-on', reason: 'boilWater only starts when makeTea calls it.' },
        { before: 'water-on', after: 'water-off', reason: 'A frame must go on before it can come off.' },
        { before: 'water-off', after: 'tea-resume', reason: 'makeTea waits until boilWater has finished.' },
        { before: 'tea-resume', after: 'tea-off', reason: 'makeTea finishes the rest of its lines before its frame comes off.' },
      ],
    },
    {
      kind: 'code',
      id: 'trail',
      title: 'Leave a Trail',
      brief: 'Make three functions call each other, so the trail shows each frame going on and coming off.',
      difficulty: 2,
      xp: 110,
      hints: [
        'Start with `inner`: it only needs one line.',
        '`middle` calls `note("middle in")`, then `inner()`, then `note("middle out")`.',
        '`outer` works the same way, but calls `middle()` in the middle.',
      ],
      starterCode: `// trail records each step as text.
let trail = "";

function note(step) {
  trail = trail + step + " ";
}

// 1. inner() should call note("inner").
// 2. middle() should call note("middle in"), then inner(), then note("middle out").
// 3. outer() should call note("outer in"), then middle(), then note("outer out").
function inner() {
  // your code here
}

function middle() {
  // your code here
}

function outer() {
  // your code here
}

outer();
console.log(trail);
`,
      tests: [
        { id: 't1', description: 'outer() leaves the trail: outer in, middle in, inner, middle out, outer out', assert: trailIs('outer', 'outer in middle in inner middle out outer out') },
        { id: 't2', description: 'inner() on its own only notes "inner"', assert: trailIs('inner', 'inner') },
        { id: 't3', description: 'middle() notes "middle in", then "inner", then "middle out"', assert: trailIs('middle', 'middle in inner middle out') },
      ],
      solution: `let trail = "";

function note(step) {
  trail = trail + step + " ";
}

function inner() {
  note("inner");
}

function middle() {
  note("middle in");
  inner();
  note("middle out");
}

function outer() {
  note("outer in");
  middle();
  note("outer out");
}

outer();
console.log(trail);`,
      solutionAfterAttempts: 3,
    },
  ],
  masteryRequires: ['stack-check', 'trail'],
};

/* ================================================================== */
/* js.heap                                                              */
/* ================================================================== */

const heap: Lesson = {
  estimatedMinutes: 40,
  objectives: [
    { id: 'o1', text: 'Explain which objects JavaScript keeps, using the idea of reachability.' },
    { id: 'o2', text: 'Predict when an object can be freed by garbage collection.' },
    { id: 'o3', text: 'Describe how mark and sweep finds the objects to free.' },
    { id: 'o4', text: 'Fix a memory leak caused by a list that only ever grows.' },
  ],
  newTerms: [
    { term: 'reachable', plain: 'An object is reachable if you can get to it by following arrows, starting from a root.' },
    { term: 'roots', plain: 'The starting points: global variables, and the variables of every call on the call stack.' },
    { term: 'mark and sweep', plain: 'How garbage collection works. Mark every reachable object, then free everything left unmarked.' },
    { term: 'memory leak', plain: 'Memory a program no longer needs, but cannot free, because something still points to it.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Balloons on strings',
      intro: 'Picture a room full of people holding balloons. Some balloons are tied to other balloons. Any balloon that nobody can pull back floats away.',
      pairs: [
        { icon: '🎈', everyday: 'A balloon', idea: 'An object in the heap' },
        { icon: '✋', everyday: 'A hand holding a string', idea: 'A variable that points to the object' },
        { icon: '🔗', everyday: 'A balloon tied to another balloon', idea: 'An object with a property that points to another object' },
        { icon: '🧍', everyday: 'The people in the room', idea: 'The [[roots]]: global variables and the calls on the call stack' },
        { icon: '🌬️', everyday: 'A balloon nobody can pull back floats away', idea: 'Garbage collection frees objects that are not [[reachable]]' },
      ],
      limits: 'A real balloon floats away at once. JavaScript frees memory later, when it chooses, and you cannot see the moment it happens.',
    },
    {
      kind: 'text',
      heading: 'Who decides when an object is freed?',
      body: 'In Memory & References you saw that objects and arrays live in the heap. Variables only hold arrows to them.\n\nYou never free an object yourself. JavaScript does it for you, with **garbage collection**. Its rule is simple:\n\n- An object that is **reachable** is kept.\n- An object that is not reachable can never be used again. So it can be freed.',
    },
    {
      kind: 'text',
      heading: 'Where the search starts',
      body: 'Each call on the call stack has a frame, and the frame holds the variables of that call. A small value such as 7 sits right inside its variable. For an object or an array, the variable holds only an arrow into the heap.\n\nJavaScript starts from the **roots**. These are the global variables, plus the variables of every call on the call stack.\n\nFrom each root it follows every arrow, and every arrow inside the objects it finds. Anything it can reach this way is still in use.',
    },
    {
      kind: 'code',
      heading: 'Removing arrows one by one',
      language: 'js',
      code: `let user = { name: "Ada" };   // reachable through user
let backup = user;            // two arrows, one object
user = null;                  // still reachable through backup
backup = null;                // no arrows left: it can be freed`,
      caption: 'Setting a variable to `null` removes one arrow. The object is only freed when the last arrow is gone.',
    },
    {
      kind: 'trace',
      heading: 'A call ends, and its objects can go',
      intro: 'Watch the heap rows. When `makeReport` returns, its frame comes off the stack. The objects only its frame pointed to become unreachable.',
      code: `function makeReport() {
  const big = { title: "Sales", rows: 5000 };
  const summary = { title: big.title, total: 42 };
  return summary;
}
let kept = makeReport();
console.log(kept.title, kept.total);
kept = null;
console.log(kept);`,
      steps: [
        { line: 6, say: 'Call `makeReport`. A frame for it goes on the call stack. The heap is empty so far.', vars: { 'call stack': 'global → makeReport' } },
        { line: 2, say: 'A big object is made in the heap. The local variable `big` points to it.', vars: { 'call stack': 'global → makeReport', big: 'arrow to #1', 'heap #1': '{ title: "Sales", rows: 5000 }' } },
        { line: 3, say: 'A small summary object is made. `summary` points to it.', vars: { 'call stack': 'global → makeReport', big: 'arrow to #1', summary: 'arrow to #2', 'heap #1': '{ title: "Sales", rows: 5000 }', 'heap #2': '{ title: "Sales", total: 42 }' } },
        { line: 4, say: 'Return the arrow to #2. The frame comes off, so `big` and `summary` are gone. Nothing points to #1 now: it can be freed. `kept` points to #2.', vars: { 'call stack': 'global', kept: 'arrow to #2', 'heap #1': 'unreachable: can be freed', 'heap #2': '{ title: "Sales", total: 42 }' } },
        { line: 7, say: 'Read the summary through `kept`.', vars: { 'call stack': 'global', kept: 'arrow to #2', 'heap #2': '{ title: "Sales", total: 42 }' }, out: 'Sales 42' },
        { line: 8, say: 'Remove the last arrow to #2. Now it is unreachable too.', vars: { 'call stack': 'global', kept: 'null', 'heap #2': 'unreachable: can be freed' } },
        { line: 9, say: '`kept` holds `null`. The garbage collector will free both objects whenever it next runs.', vars: { 'call stack': 'global', kept: 'null' }, out: 'null' },
      ],
    },
    {
      kind: 'pipeline',
      heading: 'How mark and sweep works',
      intro: 'Three objects are in the heap: Ada, Bo and Cy. The variable `user` points to Ada, and Ada has an arrow to Bo.',
      stages: [
        { name: 'Start at the roots', detail: 'Take the global variables, and the variables of every call on the call stack. Here there is only one: `user`.', view: 'root:  user\nheap:  [ Ada ]  [ Bo ]  [ Cy ]' },
        { name: 'Mark', detail: 'Follow every arrow from the roots. Put a mark on each object you reach, and follow its arrows too.', view: 'user → Ada → Bo\nheap:  [ Ada ✓ ]  [ Bo ✓ ]  [ Cy ]' },
        { name: 'Sweep', detail: 'Go through the whole heap. Every object without a mark is freed. Nothing led to Cy.', view: 'heap:  [ Ada ]  [ Bo ]\nfreed: Cy' },
        { name: 'Repeat later', detail: 'JavaScript does this again from time to time, usually when the heap is getting full.', view: 'heap:  [ Ada ]  [ Bo ]  [ ... ]' },
      ],
    },
    {
      kind: 'code',
      heading: 'Objects that point to each other',
      language: 'js',
      code: `let a = { name: "A" };
let b = { name: "B" };
a.friend = b;
b.friend = a;    // a loop of arrows
a = null;
b = null;        // no root reaches either one: both can be freed`,
      caption: 'Two objects pointing at each other do not keep each other alive. What matters is whether a root can reach them.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Memory leaks: kept by accident',
      body: 'Garbage collection only frees what is unreachable. If your code keeps an arrow to something it no longer needs, that thing stays forever.\n\nThe classic [[memory leak]] is a global list that only grows: every saved item stays reachable through it.',
    },
    {
      kind: 'code',
      heading: 'Letting go of an old item',
      language: 'js',
      code: `const line = ["old", "newer", "newest"];

line.shift();          // remove the first item
console.log(line);     // [ "newer", "newest" ]`,
      caption: '`push` adds at the end, and `shift` takes away from the front. Once an item is out of the list, the arrow to it is gone. If it was the last arrow, the item can be freed.',
    },
    {
      kind: 'text',
      heading: 'Spotting a leak',
      body: 'A leak shows up as memory use that keeps rising while the app is open. The app gets slower, and may eventually crash.\n\nBrowsers have a Memory panel in their developer tools. It lists the objects in the heap, and the chain of arrows that keeps each one reachable.',
    },
    {
      kind: 'summary',
      points: [
        'Objects live in the heap. JavaScript frees them for you with garbage collection.',
        'An object is kept while it is reachable from a root: a global variable, or a variable of a call on the stack.',
        'Mark and sweep marks every reachable object, then frees the rest.',
        'Objects that point to each other are still freed if no root can reach them.',
        'A memory leak is an arrow you forgot to remove, such as a list that only grows.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Thinking `user = null` deletes the object.', why: 'It only removes one arrow. Another variable or object may still point to it.', fix: 'Remember the rule: an object is freed only when nothing reachable points to it.' },
    { mistake: 'Adding to a global list forever, such as a history of every change.', why: 'Every item stays reachable through the list, so none of them can be freed.', fix: 'Keep only what you need: remove old items, or limit the list to a fixed size.' },
    { mistake: 'Looking for a command to free memory by hand.', why: 'JavaScript has none. It decides when to free memory.', fix: 'Remove the arrows to things you no longer need, and let garbage collection do the rest.' },
  ],
  realWorld: [
    'A chat app that keeps every message in one array gets slower over a long day. Keeping only the newest few hundred fixes it.',
    'The Memory panel in browser developer tools shows why each object is still reachable.',
    'A drawing app keeps only the last 50 undo steps, so its memory use stays steady.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'cut-the-arrows',
      title: 'Cut the Arrows',
      brief: 'A warm-up. Three arrows keep one photo in memory. Remove them one by one.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Jobs 1 and 2: `photo = null;` and `copy = null;`. There is no `let` in front: the variables exist already.',
        'Job 3: `album.pop();` takes away the last item, and there is only one.',
        'Job 4: no root reaches the photo any more. So what is the answer?',
      ],
      starterCode: `let photo = { title: "Beach" };
let copy = photo;
const album = [photo];

// 1. Set photo to null. One arrow is gone.

// 2. Set copy to null. Another one is gone.

// 3. Take the photo out of the album, with pop.

// 4. Can JavaScript free the photo object now?
//    Make a const called canBeFreed: true or false.
`,
      tests: [
        { id: 't1', description: 'photo no longer points to the object', assert: '(() => { if (photo !== null) throw new Error("photo still points to the photo."); return true; })()' },
        { id: 't2', description: 'copy no longer points to the object', assert: '(() => { if (copy !== null) throw new Error("copy still points to the photo."); return true; })()' },
        { id: 't3', description: 'The album is empty', assert: '(() => { if (album.length !== 0) throw new Error("The album still holds " + album.length + " item."); return true; })()' },
        { id: 't4', description: 'canBeFreed has the right answer', assert: '(() => { if (typeof canBeFreed === "undefined") throw new Error("There is no canBeFreed yet."); if (canBeFreed !== true) throw new Error("Look again: does any variable or list still point to the photo?"); return true; })()' },
      ],
      solution: `let photo = { title: "Beach" };
let copy = photo;
const album = [photo];

photo = null;
copy = null;
album.pop();

const canBeFreed = true;`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'heap-check',
      title: 'Can It Float Away?',
      brief: 'Decide which objects are still reachable, and which can be freed.',
      difficulty: 3,
      xp: 90,
      passThreshold: 0.8,
      hints: ['Start from the variables that still exist. Follow the arrows.', 'An object is freed only when no arrow from a root leads to it.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'After these three lines, can the `{ name: "Tom" }` object be freed?',
          code: `let cat = { name: "Tom" };
let pet = cat;
cat = null;`,
          options: [
            { id: 'a', text: 'Yes: `cat` is null now.', feedback: 'Setting `cat` to null removed one arrow. Another arrow is left.' },
            { id: 'b', text: 'No: `pet` still points to it.' },
          ],
          correct: ['b'],
          explanation: '`pet` still holds an arrow to the object, so it is reachable and must be kept.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'After `make()` has returned, can the `{ size: 100 }` object be freed?',
          code: `function make() {
  const temp = { size: 100 };
  return 5;
}
let n = make();`,
          options: [
            { id: 'a', text: 'Yes: only `temp` pointed to it, and its frame is gone.' },
            { id: 'b', text: 'No: objects made inside a function live forever.', feedback: 'Objects are kept only while they are reachable.' },
            { id: 'c', text: 'No: `n` points to it.', feedback: '`n` holds the number 5, not the object.' },
          ],
          correct: ['a'],
          explanation: 'When `make` returned, its frame came off the stack. No root points to the object any more.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading',
          prompt: 'After the last line, what happens to the two objects?',
          code: `let a = { name: "A" };
let b = { name: "B" };
a.friend = b;
b.friend = a;
a = null;
b = null;`,
          options: [
            { id: 'a', text: 'Both can be freed.' },
            { id: 'b', text: 'Neither can be freed, because they point to each other.', feedback: 'Arrows between them do not count. No root can reach either one.' },
            { id: 'c', text: 'Only one of them can be freed.', feedback: 'They are in exactly the same situation.' },
          ],
          correct: ['a'],
          explanation: 'Mark and sweep starts at the roots. Neither object is reached, so neither is marked, and both are freed.',
        },
        {
          id: 'q4', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: `let a = { score: 1 };
let b = a;
a = null;
console.log(b.score);`,
          accept: ['1'],
          explanation: 'Setting `a` to null did not touch the object. `b` still points to it, and its score is 1.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept',
          prompt: 'Which of these are roots? Select all that apply.',
          options: [
            { id: 'a', text: 'A global variable' },
            { id: 'b', text: 'A local variable of a call that is on the call stack' },
            { id: 'c', text: 'A property of an object that nothing else points to', feedback: 'That object is itself unreachable, so its arrows do not count.' },
          ],
          correct: ['a', 'b'],
          explanation: 'Roots are the variables that still exist: globals, and the variables of every running or paused call.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'An app\'s memory use rises all day and never falls. Which is the most likely cause?',
          options: [
            { id: 'a', text: 'A global array that gets a new item for every action and never removes any.' },
            { id: 'b', text: 'Too many local variables inside functions.', feedback: 'Local variables go away when their call returns.' },
            { id: 'c', text: 'The garbage collector is turned off.', feedback: 'You cannot turn it off. It only frees what is unreachable.' },
          ],
          correct: ['a'],
          explanation: 'Everything in that array stays reachable, so garbage collection can never free it. That is a memory leak.',
        },
      ],
    },
    {
      kind: 'match',
      id: 'stack-or-heap',
      title: 'Stack or Heap?',
      brief: 'Drop each thing onto the place where it lives, using the picture from this lesson.',
      difficulty: 2,
      xp: 70,
      hints: ['Objects and arrays live in the heap. Frames, and the variables inside them, live on the stack.'],
      targets: [
        { id: 'stack', label: 'Call stack', detail: 'Frames, with each call\'s variables' },
        { id: 'heap', label: 'Heap', detail: 'Objects and arrays' },
      ],
      cards: [
        { id: 'c1', label: 'The frame for the function running now', targetId: 'stack', wrongFeedback: 'Frames are what the call stack is made of.' },
        { id: 'c2', label: 'The object { name: "Ada" }', targetId: 'heap', wrongFeedback: 'Objects live in the heap. Variables only hold arrows to them.' },
        { id: 'c3', label: 'A local variable holding the number 7', targetId: 'stack', wrongFeedback: 'Simple values sit right inside the variable, in its frame.' },
        { id: 'c4', label: 'An array of 5,000 rows', targetId: 'heap', wrongFeedback: 'Arrays live in the heap, like objects.' },
        { id: 'c5', label: 'A local variable holding an arrow to an object', targetId: 'stack', wrongFeedback: 'The variable is in its frame. Only the object it points to is in the heap.' },
      ],
    },
    {
      kind: 'debug',
      id: 'growing-history',
      title: 'The Editor That Never Forgets',
      brief: 'The undo history keeps every version forever. Make it keep only the 3 newest.',
      difficulty: 3,
      xp: 130,
      hints: [
        'After adding a version, check how long `history` is.',
        'If it holds more than 3 versions, remove the oldest one.',
        '`history.shift()` removes the first item of an array.',
      ],
      ticket: {
        title: 'The editor gets slower every hour',
        reporter: 'Support',
        severity: 'high',
        body: 'People keep the editor open all day. After a few hours it uses lots of memory and feels slow. The undo history only needs the 3 newest versions.',
      },
      evidence: [
        { label: 'Memory use', content: '9:00   40 MB\n11:00  310 MB\n13:00  590 MB' },
        { label: 'Note from a teammate', content: 'Every save adds a copy of the whole document to history.' },
      ],
      buggyCode: `const history = [];

function save(text) {
  const version = { text: text };
  history.push(version);
}

for (let i = 1; i <= 10; i++) {
  save("draft " + i);
}
console.log(history.length);   // should be 3`,
      tests: [
        { id: 't1', description: 'after 10 saves, only 3 versions are kept', assert: '(() => { if (history.length !== 3) throw new Error("history holds " + history.length + " versions."); return true; })()' },
        { id: 't2', description: 'the newest version, draft 10, is last', assert: '(() => { if (history.length === 0) throw new Error("history is empty."); const got = history[history.length - 1].text; if (got !== "draft 10") throw new Error("The last version is " + got + "."); return true; })()' },
        { id: 't3', description: 'the oldest kept version is draft 8', assert: '(() => { if (history.length === 0) throw new Error("history is empty."); const got = history[0].text; if (got !== "draft 8") throw new Error("The first version is " + got + "."); return true; })()' },
      ],
      rootCause: 'Every version stayed reachable through the global `history` array, so garbage collection could never free it. Removing the oldest version drops the last arrow to it, so it can be freed.',
      solution: `const history = [];

function save(text) {
  const version = { text: text };
  history.push(version);
  if (history.length > 3) {
    history.shift();
  }
}

for (let i = 1; i <= 10; i++) {
  save("draft " + i);
}
console.log(history.length);   // 3`,
      solutionAfterAttempts: 3,
    },
  ],
  masteryRequires: ['heap-check', 'growing-history'],
};

/* ================================================================== */
/* js.hoisting                                                          */
/* ================================================================== */

const hoisting: Lesson = {
  estimatedMinutes: 35,
  objectives: [
    { id: 'o1', text: 'Explain that JavaScript notes every declaration in a scope before running it.' },
    { id: 'o2', text: 'Predict what happens when `var`, `let`, `const` or a function is used before its line.' },
    { id: 'o3', text: 'Recognise a temporal dead zone error and fix it.' },
  ],
  newTerms: [
    { term: 'declaration', plain: 'A line that creates a name, such as `let x`, `const y`, `var z` or `function f() { }`.' },
    { term: 'hoisting', plain: 'JavaScript notes every declaration in a scope before it runs the first line, so the names exist early.', concept: 'hoisting' },
    { term: 'temporal dead zone', plain: 'The lines before a `let` or `const` declaration. The name exists there, but using it is an error.', concept: 'tdz' },
    { term: 'function declaration', plain: 'A function written as `function name() { }` on its own. It can be called before its line.' },
    { term: 'function expression', plain: 'A function stored in a variable, such as `const f = () => { }`. It follows the rules of that variable.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Reading the guest list first',
      intro: 'Before a dinner party starts, the host reads the guest list. They put a name card on a seat for every guest.',
      pairs: [
        { icon: '📋', everyday: 'Reading the whole guest list before the doors open', idea: '[[hoisting]]: noting every declaration before running any line' },
        { icon: '🪑', everyday: 'A seat with a name card, and the guest already sitting there', idea: 'A [[function declaration]]: ready to use from the first line' },
        { icon: '🏷️', everyday: 'A seat with a name card, but the chair is empty', idea: '`var`: the name exists, but it holds `undefined` until its line runs' },
        { icon: '🚧', everyday: 'A seat marked "Reserved: do not sit yet"', idea: '`let` and `const`: using the name before its line is an error' },
      ],
      limits: 'The host does not move any guests. Your code is not moved either. JavaScript only notes the names before it starts.',
    },
    {
      kind: 'text',
      heading: 'Two passes over the code',
      body: 'You know that JavaScript makes an execution context before running some code. While making it, JavaScript reads the scope and notes every [[declaration]].\n\nOnly then does it run the lines, top to bottom. So some names exist **before** the line that declares them. This is called **hoisting**.\n\nWhat a name holds that early depends on how it was declared.',
    },
    {
      kind: 'code',
      heading: 'Calling a function before its line',
      language: 'js',
      code: `console.log(double(4));    // 8: it works!

function double(n) {
  return n * 2;
}`,
      caption: 'A function declaration is ready, body and all, before the first line runs.',
    },
    {
      kind: 'trace',
      heading: 'A var before its line',
      intro: 'Line 1 uses `score`, but `score` only gets its value in line 2. Watch what line 1 prints.',
      code: `console.log(score);
var score = 10;
console.log(score);`,
      steps: [
        { line: 2, say: 'First pass: JavaScript finds this declaration and notes the name `score`. It does not store the 10 yet. A `var` holds `undefined` until its line runs.', vars: { score: 'undefined' } },
        { line: 1, say: 'Second pass: run the lines from the top. The name exists, but there is nothing in it yet.', vars: { score: 'undefined' }, out: 'undefined' },
        { line: 2, say: 'Now this line runs, and 10 goes into `score`.', vars: { score: '10' } },
        { line: 3, say: 'Print `score` again.', vars: { score: '10' }, out: '10' },
      ],
    },
    {
      kind: 'text',
      heading: 'let and const: the temporal dead zone',
      body: '`let` and `const` names are noted early too. But they cannot be used until their line has run. The lines before that are their **temporal dead zone**, or TDZ. "Temporal" only means that it is about time: too early.',
    },
    {
      kind: 'trace',
      heading: 'A let before its line',
      intro: 'The same mistake, this time with `let`.',
      code: `console.log("Start");
console.log(level);
let level = 1;`,
      steps: [
        { line: 3, say: 'First pass: note the name `level`. It is a `let`, so nobody may use it yet.', vars: { level: '(dead zone)' } },
        { line: 1, say: 'Second pass: run the lines from the top. This one does not use `level`, so all is well.', vars: { level: '(dead zone)' }, out: 'Start' },
        { line: 2, say: 'Line 3 has not run yet, so `level` is still in its dead zone. Using it stops the program.', vars: { level: '(dead zone)' }, out: "ReferenceError: Cannot access 'level' before initialization" },
      ],
    },
    {
      kind: 'steps',
      heading: 'Two messages that look alike',
      steps: [
        { title: "Cannot access 'level' before initialization", detail: 'The name exists, but you are too early. "Initialization" is the moment a variable gets its first value. Move the declaration up, or the line that uses it down.' },
        { title: 'level is not defined', detail: 'There is no such name at all. Look for a typing mistake, or for a declaration inside another function.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Why an error is better than undefined',
      body: 'The dead zone is a good thing. With `var`, a mistake gives a silent `undefined`. With `let` and `const`, you get a clear error that points at the line.',
    },
    {
      kind: 'code',
      heading: 'A function stored in a variable',
      language: 'js',
      code: `sayHi();    // ReferenceError: Cannot access 'sayHi' before initialization

const sayHi = () => {
  console.log("Hi!");
};`,
      caption: 'This is a function expression: a function stored in a variable. It follows the rules of its variable. Here that is a `const`, so it is in its dead zone on line 1.',
    },
    {
      kind: 'code',
      heading: 'The same with var',
      language: 'js',
      code: `wave();     // TypeError: wave is not a function

var wave = () => {
  console.log("Bye!");
};`,
      caption: 'Only the **name** `wave` is noted early, not the function. On line 1 it holds `undefined`. The brackets try to call `undefined`, and that is not a function.',
    },
    {
      kind: 'text',
      heading: 'It happens in every scope',
      body: 'Hoisting is not only for the global code. Each function call notes the declarations in its own scope first.\n\nThis creates a surprising trap. A `let` inside a function hides an outer name with the same name, **even before its line**.',
    },
    {
      kind: 'code',
      heading: 'The inner name hides the outer one early',
      language: 'js',
      code: `let color = "red";
function paint() {
  console.log(color);   // ReferenceError: Cannot access 'color' before initialization
  let color = "blue";
}
paint();`,
      caption: 'The inner `color` already exists in the dead zone, so JavaScript does not look outside for "red".',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Declare before you use',
      body: 'Put your `let` and `const` lines above the code that uses them. Then the dead zone never bites.\n\nPrefer `let` and `const` over `var`. A clear error is much easier to fix than a silent `undefined`.',
    },
    {
      kind: 'summary',
      points: [
        'Before running a scope, JavaScript notes every declaration in it. This is hoisting.',
        'A function declaration can be called before its line.',
        'A `var` exists early but holds `undefined` until its line runs.',
        'A `let` or `const` used before its line stops the program with a ReferenceError. Those lines are its temporal dead zone.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Calling a function stored in a `const` before its line.', why: 'The `const` is still in its temporal dead zone, so JavaScript stops with a ReferenceError.', fix: 'Move the call below the definition, or write it as a function declaration.' },
    { mistake: 'Expecting an outer variable to be used until the inner `let` line runs.', why: 'The inner name exists from the start of its scope, and hides the outer one even in its dead zone.', fix: 'Give the inner variable a different name, or declare it before you use it.' },
    { mistake: 'Using `var` and getting a silent `undefined`.', why: 'A `var` exists early and holds `undefined`, so the mistake does not stop the program.', fix: 'Use `let` or `const`. The dead zone turns the mistake into a clear error.' },
  ],
  realWorld: [
    'Many files put the main code at the top and small helper function declarations at the bottom. Hoisting makes this work.',
    'Most style guides ask for `let` and `const` instead of `var`, because the dead zone catches mistakes early.',
    'Older code written with `var` can hide bugs where a value is `undefined` too early. Switching to `let` often reveals them.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'right-order',
      title: 'Put the Lines Right',
      brief: 'A warm-up. Run the program first and look at what it prints. Then repair it, one job at a time.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: put `var score = 10;` above the line that prints it.',
        'Job 2: the same for `let level = 3;`. Run it again after each job.',
        'Job 3: write `cheer();` where the note is. The function stands below it, and that is fine.',
      ],
      starterCode: `// 1. This prints "Score: undefined". Swap two lines, so that it prints "Score: 10".
console.log("Score: " + score);
var score = 10;

// 2. This stops the program. Swap two lines, so that it prints "Level: 3".
console.log("Level: " + level);
let level = 3;

// 3. Call the function cheer here, ABOVE the function. Does it work?

function cheer() {
  console.log("Well done!");
}
`,
      tests: [
        printsLine('t1', 1, 'Score: 10'),
        printsLine('t2', 2, 'Level: 3'),
        printsLine('t3', 3, 'Well done!'),
      ],
      solution: `var score = 10;
console.log("Score: " + score);

let level = 3;
console.log("Level: " + level);

cheer();

function cheer() {
  console.log("Well done!");
}`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'hoisting-check',
      title: 'Too Early?',
      brief: 'Predict what happens when a name is used before its line.',
      difficulty: 3,
      xp: 90,
      passThreshold: 0.8,
      hints: ['Function declarations are ready at once. `var` holds undefined. `let` and `const` stop the program.'],
      questions: [
        {
          id: 'q1', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? Type each printed line, with a space between them.',
          code: `console.log(total);
var total = 5;
console.log(total);`,
          accept: ['undefined 5', 'undefined, 5', 'undefined,5'],
          explanation: 'A `var` exists from the start but holds `undefined` until line 2 runs.',
        },
        {
          id: 'q2', type: 'choice', style: 'predict-output',
          prompt: 'What happens?',
          code: `greet();
function greet() {
  console.log("Hello");
}`,
          options: [
            { id: 'a', text: 'It prints "Hello".' },
            { id: 'b', text: "ReferenceError: Cannot access 'greet' before initialization", feedback: 'That happens to `let` and `const`. A function declaration is ready from the first line.' },
            { id: 'c', text: 'It prints undefined.', feedback: 'The whole function is noted early, body and all.' },
          ],
          correct: ['a'],
          explanation: 'Function declarations are fully ready before the first line runs.',
        },
        {
          id: 'q3', type: 'choice', style: 'predict-output',
          prompt: 'What happens?',
          code: `console.log(points);
let points = 3;`,
          options: [
            { id: 'a', text: 'It prints undefined.', feedback: 'That is what `var` does. A `let` is in its dead zone.' },
            { id: 'b', text: 'It prints 3.', feedback: 'Line 2 has not run yet, so 3 has not been stored.' },
            { id: 'c', text: "ReferenceError: Cannot access 'points' before initialization" },
          ],
          correct: ['c'],
          explanation: '`points` exists, but it is in its temporal dead zone until line 2 runs.',
        },
        {
          id: 'q4', type: 'choice', style: 'predict-output',
          prompt: 'What happens?',
          code: `let color = "red";
function paint() {
  console.log(color);
  let color = "blue";
}
paint();`,
          options: [
            { id: 'a', text: 'It prints "red".', feedback: 'The inner `color` already exists in `paint`, so JavaScript does not look outside.' },
            { id: 'b', text: "ReferenceError: Cannot access 'color' before initialization" },
            { id: 'c', text: 'It prints "blue".', feedback: 'Line 4 has not run yet when line 3 runs.' },
          ],
          correct: ['b'],
          explanation: 'Inside `paint`, the name `color` means the inner one from the start. It is in its dead zone on line 3.',
        },
        {
          id: 'q5', type: 'choice', style: 'predict-output',
          prompt: 'What happens?',
          code: `shout();
var shout = function () {
  console.log("HEY");
};`,
          options: [
            { id: 'a', text: 'It prints "HEY".', feedback: 'Only the name `shout` is noted early, not the function.' },
            { id: 'b', text: 'TypeError: shout is not a function' },
            { id: 'c', text: 'ReferenceError: shout is not defined', feedback: 'The name does exist early, because it is a `var`. It just holds `undefined`.' },
          ],
          correct: ['b'],
          explanation: '`shout` is a `var`, so it holds `undefined` on line 1. Calling `undefined` gives a TypeError.',
        },
      ],
    },
    {
      kind: 'debug',
      id: 'too-early',
      title: 'Called Too Soon',
      brief: 'The price calculator stops before it prints anything. Fix it without changing what it prints.',
      difficulty: 2,
      xp: 110,
      hints: [
        'Read the error message. Which name is being used too early?',
        '`withShipping` is a `const`. It is in its dead zone until its line runs.',
        'Move the definition above the first call, or turn it into a function declaration.',
      ],
      ticket: {
        title: 'Price calculator stops at once',
        reporter: 'Shop team',
        severity: 'high',
        body: 'The calculator should print the price with $5 shipping added, twice. Instead it stops on line 2.',
      },
      evidence: [
        { label: 'Console', content: "ReferenceError: Cannot access 'withShipping' before initialization (line 2)" },
      ],
      buggyCode: `const price = 20;
console.log(withShipping(price));

const withShipping = (amount) => {
  return amount + 5;
};

const label = "Total";
console.log(label + ": " + withShipping(50));`,
      tests: [
        givesBack('t1', 'withShipping(20)', 25, 'withShipping(20) gives 25'),
        givesBack('t2', 'withShipping(50)', 55, 'withShipping(50) gives 55'),
        printsLine('t3', 1, '25'),
        printsLine('t4', 2, 'Total: 55'),
      ],
      rootCause: '`withShipping` was a `const`, so it was in its temporal dead zone on line 2. A function declaration is ready from the first line, so it can be called before its line.',
      solution: `const price = 20;
console.log(withShipping(price));

function withShipping(amount) {
  return amount + 5;
}

const label = "Total";
console.log(label + ": " + withShipping(50));`,
      solutionAfterAttempts: 3,
    },
  ],
  masteryRequires: ['hoisting-check', 'too-early'],
};

/* ================================================================== */
/* js.closures-practice                                                 */
/* ================================================================== */

const closuresPractice: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Use a closure to keep private state behind a few functions.' },
    { id: 'o2', text: 'Write a function that remembers its last answer, so slow work is not repeated.' },
    { id: 'o3', text: 'Write a function that runs only once.' },
    { id: 'o4', text: 'Spot a stale closure and fix it.' },
  ],
  newTerms: [
    { term: 'factory function', plain: 'A function that makes and returns new functions or objects.' },
    { term: 'memoisation', plain: 'Remembering the answer to a slow calculation. When the same question comes again, you give back the remembered answer at once.', concept: 'memoisation' },
    { term: 'stale', plain: 'Out of date. A stale closure keeps using an old value after the real one has changed.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'An assistant with a private notebook',
      intro: 'Imagine an assistant who keeps a small notebook that nobody else may read. The notebook makes them useful in several ways.',
      pairs: [
        { icon: '📒', everyday: 'Only the assistant can write in the notebook', idea: 'Private state: variables only the closure\'s functions can reach' },
        { icon: '💡', everyday: '"You asked that a minute ago: the answer is 81."', idea: '[[memoisation]]: remembering the last answer' },
        { icon: '🎟️', everyday: 'A ticket that is torn after one use', idea: 'A "once" function: it remembers that it already ran' },
        { icon: '📸', everyday: 'An old photo of the fridge, used to check what is inside', idea: 'A [[stale]] closure: it holds an old value, not the current one' },
      ],
      limits: 'A real assistant would notice that the world has changed. A closure cannot. It only sees the variables it was made with.',
    },
    {
      kind: 'text',
      heading: 'Closures at work',
      body: 'In Closures you saw that a function remembers the variables around it. This lesson shows four everyday jobs built on that idea.\n\n- Keeping a value **private** behind a few functions.\n- **Remembering** an answer so slow work is not repeated.\n- Running something only **once**.\n- And one trap to watch for: **stale** values.',
    },
    {
      kind: 'code',
      heading: 'Private state behind several functions',
      language: 'js',
      code: `function makeAccount(start) {
  let balance = start;                         // private
  return {
    deposit: (amount) => { balance += amount; },
    getBalance: () => balance,
  };
}
const account = makeAccount(100);
account.deposit(50);
console.log(account.getBalance());   // 150
console.log(account.balance);        // undefined: it is private`,
      caption: '`makeAccount` is a [[factory function]]. Both functions in the object share the same private `balance`. Nothing else can reach it.',
    },
    {
      kind: 'text',
      heading: 'Remembering the last answer',
      body: 'Some functions are slow. If you ask the same question twice in a row, why work it out twice?\n\nA closure can remember the last input and the last answer. If the next input is the same, it gives back the remembered answer at once. This is a simple kind of **memoisation**.\n\nWe build it in two steps.',
    },
    {
      kind: 'code',
      heading: 'Step 1: a square that remembers',
      language: 'js',
      code: `function makeSquare() {
  let lastInput;               // empty for now: undefined
  let lastResult;
  return (n) => {
    if (n === lastInput) {
      return lastResult;       // asked just before: no work
    }
    lastInput = n;             // remember the question...
    lastResult = n * n;        // ...and the answer
    return lastResult;
  };
}
const square = makeSquare();
console.log(square(9));   // 81: worked out
console.log(square(9));   // 81: remembered`,
      caption: 'The two variables above `return` are the notebook. The inner function checks it first. It only does the sum when the question is new.',
    },
    {
      kind: 'text',
      heading: 'Step 2: the same for any function',
      body: '`makeSquare` can only square numbers. To help **any** slow function, hand that function in as `fn`. Only one line changes: `n * n` becomes `fn(n)`.',
    },
    {
      kind: 'trace',
      heading: 'Skipping the slow work',
      intro: '`rememberLast` gets the slow function in `fn`. The `work` counter shows how often that one really runs. Watch it stay the same on the second call with 9.',
      code: `let work = 0;
function slowSquare(n) {
  work++;
  return n * n;
}
function rememberLast(fn) {
  let lastInput;
  let lastResult;
  return (n) => {
    if (n === lastInput) {
      return lastResult;
    }
    lastInput = n;
    lastResult = fn(n);
    return lastResult;
  };
}
const fastSquare = rememberLast(slowSquare);
console.log(fastSquare(9));
console.log(fastSquare(9));
console.log(fastSquare(4));
console.log("work done:", work);`,
      steps: [
        { line: 18, say: '`rememberLast` runs once. It makes `lastInput` and `lastResult`, both empty, and returns the inner function. That function is `fastSquare`.', vars: { work: '0', lastInput: 'undefined', lastResult: 'undefined' } },
        { line: 19, say: 'Call `fastSquare(9)`. 9 is not the last input, so it skips the `if`.', vars: { work: '0', lastInput: 'undefined', lastResult: 'undefined' } },
        { line: 14, say: 'It remembers 9, and calls the slow function. `slowSquare` adds 1 to `work` and gives back 81.', vars: { work: '1', lastInput: '9', lastResult: '81' } },
        { line: 15, say: 'Return 81.', vars: { work: '1', lastInput: '9', lastResult: '81' }, out: '81' },
        { line: 11, say: 'Call `fastSquare(9)` again. 9 matches `lastInput`, so it returns 81 at once. `slowSquare` is not called.', vars: { work: '1', lastInput: '9', lastResult: '81' }, out: '81' },
        { line: 14, say: 'Call `fastSquare(4)`. A new input, so the slow function runs again. Now it remembers 4 and 16.', vars: { work: '2', lastInput: '4', lastResult: '16' } },
        { line: 15, say: 'Return 16.', vars: { work: '2', lastInput: '4', lastResult: '16' }, out: '16' },
        { line: 22, say: 'Three calls, but the slow work ran only twice.', vars: { work: '2', lastInput: '4', lastResult: '16' }, out: 'work done: 2' },
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Only remember pure functions',
      body: 'Memoise a function only if it always gives the same answer for the same input. Squaring a number is fine.\n\nA function that uses `Math.random()` is not. Remembering its answer would break it.',
    },
    {
      kind: 'text',
      heading: 'Running only once',
      body: 'Some set-up work must happen only one time, however often it is asked for. A closure can remember whether it has already run, and what the result was.',
    },
    {
      kind: 'code',
      heading: 'A once function',
      language: 'js',
      code: `function once(fn) {
  let done = false;
  let result;
  return () => {
    if (!done) {
      done = true;
      result = fn();
    }
    return result;
  };
}
const setup = once(() => {
  console.log("Setting up...");
  return "ready";
});
console.log(setup());   // Setting up...  then ready
console.log(setup());   // ready: no set-up the second time`,
      caption: '`done` and `result` are private to this one `setup` function. Making another `once` function gives it its own pair.',
    },
    {
      kind: 'text',
      heading: 'The trap: stale closures',
      body: 'A closure remembers **variables**. If a variable got a copy of a value when the closure was made, that copy never changes.\n\nSo the closure keeps showing the old value, even after the real one has changed. That closure is **stale**.',
    },
    {
      kind: 'code',
      heading: 'An out-of-date theme',
      language: 'js',
      code: `const settings = { theme: "dark" };

function makeShowTheme(theme) {
  return () => console.log("Theme:", theme);   // remembers its own parameter
}

const showTheme = makeShowTheme(settings.theme);
settings.theme = "light";
showTheme();   // Theme: dark  (stale!)`,
      caption: 'The parameter `theme` got the text "dark" when `makeShowTheme` was called. Changing `settings` later does not change it.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Read the current value when you need it',
      body: 'To always see the latest value, read it inside the inner function, at the moment it runs: `() => console.log("Theme:", settings.theme)`.\n\nNow the closure remembers the `settings` object, not a copy of one of its values.',
    },
    {
      kind: 'summary',
      points: [
        'A factory function can return several functions that share one private variable.',
        'Memoisation remembers an answer, so slow work is not repeated for the same input.',
        'A once function remembers that it has already run.',
        'A closure that copied a value when it was made can go stale. Read the current value inside the function instead.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Memoising a function whose answer should change, such as one using `Math.random()`.', why: 'The remembered answer is given back every time, so the function stops working properly.', fix: 'Only memoise functions that always give the same answer for the same input.' },
    { mistake: 'Making a new remembering function inside every call.', why: 'Each new one starts with an empty memory, so it never remembers anything.', fix: 'Make it once, outside, and reuse the same function.' },
    { mistake: 'Expecting a closure to see a value that changed after it was made.', why: 'It remembers its own variable, which got a copy of the old value.', fix: 'Read the current value inside the inner function, when it runs.' },
  ],
  realWorld: [
    'Popular helper libraries offer "memoize" and "once" functions built exactly like the ones in this lesson.',
    'Apps use a once function for set-up work, such as loading settings or showing a welcome tip a single time.',
    'Stale closures are a famous bug in screen code: a button shows a count from earlier, not the current one.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'private-points',
      title: 'Private Points and a Fresh Price',
      brief: 'A warm-up. Finish two short functions that share a private variable. Then repair a stale closure.',
      difficulty: 1,
      xp: 60,
      hints: [
        'Job 1: `points = points + n;`. There is no `let`: the variable stands above.',
        'Job 2: `return points;`. Use the name only. `points` is not part of the object.',
        'Job 3: `const label = () => "Price: " + price;`. Now it reads `price` each time it runs.',
      ],
      starterCode: `function makeScore() {
  let points = 0;            // private
  return {
    // 1. add(n) adds n to points.
    add: (n) => {

    },
    // 2. get() gives back points.
    get: () => {

    },
  };
}

const game = makeScore();
game.add(5);
game.add(2);
console.log(game.get());     // should print 7

// 3. This label is stale: it still shows 10. Change the line "const label = ...".
//    Store an arrow function in label that reads price itself.
let price = 10;
function makeLabel(p) {
  return () => "Price: " + p;
}
const label = makeLabel(price);
price = 20;
console.log(label());        // should print Price: 20
`,
      tests: [
        { id: 't1', description: 'After add(5) and add(2), get() gives back 7', assert: '(() => { const s = makeScore(); s.add(5); s.add(2); const got = s.get(); if (got === undefined) throw new Error("get() gave back undefined. Is there a return?"); if (got !== 7) throw new Error("get() gave back " + got + "."); return true; })()' },
        { id: 't2', description: 'Two scores do not mix', assert: '(() => { const a = makeScore(); const b = makeScore(); a.add(1); b.add(10); if (a.get() !== 1 || b.get() !== 10) throw new Error("One score got 1 point and the other 10. They give back " + a.get() + " and " + b.get() + "."); return true; })()' },
        { id: 't3', description: 'The label always shows the current price', assert: '(() => { const before = price; price = 35; const got = label(); price = before; if (got !== "Price: 35") throw new Error("The price changed to 35, but the label says: " + got); return true; })()' },
      ],
      solution: `function makeScore() {
  let points = 0;
  return {
    add: (n) => {
      points = points + n;
    },
    get: () => {
      return points;
    },
  };
}

const game = makeScore();
game.add(5);
game.add(2);
console.log(game.get());

let price = 10;
const label = () => "Price: " + price;
price = 20;
console.log(label());`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'practice-check',
      title: 'Closures on the Job',
      brief: 'Predict what private state, once functions and stale closures do.',
      difficulty: 3,
      xp: 100,
      passThreshold: 0.8,
      hints: ['Each closure sees its own variables, and only those.', 'A parameter holds whatever it was given when the outer function was called.'],
      questions: [
        {
          id: 'q1', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: `function makeTally() {
  let count = 0;
  return {
    add: () => { count += 2; },
    get: () => count,
  };
}
const t = makeTally();
t.add();
t.add();
console.log(t.get(), t.count);`,
          accept: ['4 undefined', '4, undefined', '4,undefined'],
          explanation: 'Both functions share the private `count`, now 4. The object itself has no `count` property, so `t.count` is undefined.',
        },
        {
          id: 'q2', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? Type each printed line, with a space between them.',
          code: `function once(fn) {
  let done = false;
  return () => {
    if (!done) {
      done = true;
      fn();
    }
  };
}
const hello = once(() => console.log("hi"));
hello();
hello();
hello();`,
          accept: ['hi'],
          explanation: 'The first call sets `done` to true and runs `fn`. Later calls see `done` is true and do nothing.',
        },
        {
          id: 'q3', type: 'choice', style: 'predict-output',
          prompt: 'What does this print?',
          code: `let price = 10;
function makeLabel(p) {
  return () => "Price: " + p;
}
const label = makeLabel(price);
price = 20;
console.log(label());`,
          options: [
            { id: 'a', text: 'Price: 10' },
            { id: 'b', text: 'Price: 20', feedback: '`p` got a copy of 10 when `makeLabel` was called. Changing `price` later does not change `p`.' },
            { id: 'c', text: 'Price: undefined', feedback: '`p` holds 10. It was given a value when `makeLabel` was called.' },
          ],
          correct: ['a'],
          explanation: 'The closure remembers its own variable `p`, which still holds 10. This closure is stale.',
        },
        {
          id: 'q4', type: 'choice', style: 'predict-output',
          prompt: 'This label reads `price` directly. What does it print?',
          code: `let price = 10;
const label = () => "Price: " + price;
price = 20;
console.log(label());`,
          options: [
            { id: 'a', text: 'Price: 10', feedback: 'This closure reads the variable `price` itself, at the moment it runs.' },
            { id: 'b', text: 'Price: 20' },
          ],
          correct: ['b'],
          explanation: 'The inner function reads `price` when it is called. By then, `price` is 20.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'Which function is safe to memoise?',
          options: [
            { id: 'a', text: 'A slow function that adds tax to a price.' },
            { id: 'b', text: 'A function that rolls a dice with `Math.random()`.', feedback: 'It should give a different answer each time. Remembering one would break it.' },
            { id: 'c', text: 'A function that tells you the current time.', feedback: 'The time keeps changing, so an old answer would be wrong.' },
          ],
          correct: ['a'],
          explanation: 'Adding tax always gives the same answer for the same price, so a remembered answer is still correct.',
        },
        {
          id: 'q6', type: 'choice', style: 'code-reading',
          prompt: 'This code never skips any slow work. Why?',
          code: `function getSquare(n) {
  const fast = rememberLast(slowSquare);
  return fast(n);
}
getSquare(9);
getSquare(9);`,
          options: [
            { id: 'a', text: 'A new remembering function, with an empty memory, is made on every call.' },
            { id: 'b', text: 'rememberLast only works with numbers above 10.', feedback: 'It works with any input.' },
            { id: 'c', text: 'Closures forget their variables when the outer function ends.', feedback: 'They do not. But here each call builds a brand new closure.' },
          ],
          correct: ['a'],
          explanation: 'Each call to `getSquare` makes a fresh `fast` with fresh `lastInput` and `lastResult`. Make it once, outside, and reuse it.',
        },
      ],
    },
    {
      kind: 'code',
      id: 'memo-lab',
      title: 'Remember and Run Once',
      brief: 'Write `rememberLast(fn)`, which skips repeated slow work, and `once(fn)`, which runs its function only the first time.',
      difficulty: 3,
      xp: 150,
      hints: [
        'Both functions return a new arrow function. The variables they remember go just above that `return`.',
        'In `rememberLast`, keep `lastInput` and `lastResult`. If `n === lastInput`, return `lastResult`.',
        'In `once`, keep `done` and `result`. Only call `fn` when `done` is false.',
      ],
      starterCode: `// slowDouble counts how often it really works.
let calls = 0;
function slowDouble(n) {
  calls++;
  return n * 2;
}

// 1. rememberLast(fn): give back a new function.
//    If it gets the same input as last time, give back the last result
//    without calling fn. Otherwise call fn, and remember the input and result.
function rememberLast(fn) {
  // your code here
}

// 2. once(fn): give back a new function that calls fn the first time only.
//    Every call gives back the result of that first call.
function once(fn) {
  // your code here
}

const fastDouble = rememberLast(slowDouble);
// Until rememberLast gives back a function, the program stops here
// and says "fastDouble is not a function".
console.log(fastDouble(5), fastDouble(5), calls);   // 10 10 1
`,
      tests: [
        { id: 't1', description: 'the same input twice runs the slow function only once', assert: '(() => { calls = 0; const f = rememberLast(slowDouble); const one = f(7); const two = f(7); if (one !== 14 || two !== 14) throw new Error("With 7 twice, it gave back " + one + " and " + two + ". Both should be 14."); if (calls !== 1) throw new Error("The slow function ran " + calls + " times."); return true; })()' },
        { id: 't2', description: 'a new input runs the slow function again', assert: '(() => { calls = 0; const f = rememberLast(slowDouble); f(1); const got = f(2); if (got !== 4) throw new Error("With 1 and then 2, it gave back " + got + " for the 2. It should be 4."); f(2); if (calls !== 2) throw new Error("With 1, 2 and 2, the slow function ran " + calls + " times. It should be 2."); return true; })()' },
        { id: 't3', description: 'two remembering functions keep separate memories', assert: '(() => { calls = 0; const f = rememberLast(slowDouble); const g = rememberLast(slowDouble); f(3); g(3); if (calls !== 2) throw new Error("Two functions got a 3 each. The slow function ran " + calls + " times. It should be 2."); return true; })()' },
        { id: 't4', description: 'once runs its function the first time only', assert: '(() => { let runs = 0; const go = once(() => { runs++; return "ok"; }); go(); go(); go(); if (runs !== 1) throw new Error("After three calls, fn had run " + runs + " times."); return true; })()' },
        { id: 't5', description: 'once gives back the first result every time', assert: '(() => { const go = once(() => 42); const one = go(); const two = go(); if (one !== 42 || two !== 42) throw new Error("The function gives 42. The first call gave back " + one + ", the second one " + two + "."); return true; })()' },
      ],
      solution: `let calls = 0;
function slowDouble(n) {
  calls++;
  return n * 2;
}

function rememberLast(fn) {
  let lastInput;
  let lastResult;
  return (n) => {
    if (n === lastInput) {
      return lastResult;
    }
    lastInput = n;
    lastResult = fn(n);
    return lastResult;
  };
}

function once(fn) {
  let done = false;
  let result;
  return () => {
    if (!done) {
      done = true;
      result = fn();
    }
    return result;
  };
}

const fastDouble = rememberLast(slowDouble);
console.log(fastDouble(5), fastDouble(5), calls);   // 10 10 1`,
      solutionAfterAttempts: 3,
    },
  ],
  masteryRequires: ['practice-check', 'memo-lab'],
};

/** JavaScript & TypeScript Deep Dive lessons, keyed by topic id. */
export const jsEngineLessons: Record<TopicId, Lesson> = {
  'js.execution-context': executionContext,
  'js.call-stack': callStack,
  'js.heap': heap,
  'js.hoisting': hoisting,
  'js.closures-practice': closuresPractice,
};
