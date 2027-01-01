import type { CodeTest, Lesson, TopicId } from '../types';
import { givesBack, holds, printsLine } from './fund-kit';

/**
 * JavaScript & TypeScript Deep Dive, part 2: code that finishes later.
 * Callbacks, the event loop, promises, microtasks and async/await.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). Each
 * lesson only uses ideas from its own topic and its prerequisites; `npm test`
 * checks this, and runs every trace, lab and "what does this print?" question
 * (timers run on a virtual clock, so their order is real but no time passes).
 */

/** A line that must be among the printed ones, wherever it stands. */
const prints = (id: string, want: string, description = `The program prints: ${want}`): CodeTest => ({
  id,
  description,
  assert: `(() => { if ($printed.includes(${JSON.stringify(want)})) return true; throw new Error($printed.length === 0 ? "The program printed nothing." : "The program printed: " + $printed.join(" | ")); })()`,
});

/** A value that must have arrived in the `results` list of the promise lab. */
const arrived = (id: string, description: string, want: string | number): CodeTest => ({
  id,
  description,
  assert: `(() => { if (results.includes(${JSON.stringify(want)})) return true; throw new Error(results.length === 0 ? "No value has arrived." : "These values arrived: " + results.join(", ")); })()`,
});

/* ================================================================== */
/* js.callbacks                                                         */
/* ================================================================== */

const callbacks: Lesson = {
  estimatedMinutes: 40,
  objectives: [
    { id: 'o1', text: 'Pass a function to another function, without calling it.' },
    { id: 'o2', text: 'Write a function that takes a callback and calls it with a value.' },
    { id: 'o3', text: 'Use `setTimeout` to run code later, and predict what prints first.' },
    { id: 'o4', text: 'Explain why a value made later must be handed to a callback, not returned.' },
  ],
  newTerms: [
    { term: 'callback', plain: 'A function you hand to another function, so that function can call it when it is ready.', concept: 'callbacks' },
    { term: 'higher-order function', plain: 'A function that takes another function as an input, or gives one back. `map` and `filter` are examples.' },
    { term: 'setTimeout', plain: '`setTimeout(fn, ms)` asks JavaScript to call `fn` once, after about `ms` milliseconds. It does not pause your code.', concept: 'timers' },
    { term: 'millisecond', plain: 'A thousandth of a second. 1000 milliseconds (ms) make one second.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Leave your number',
      intro: 'A busy restaurant has no free table. You do not stand at the door for an hour. You leave your phone number, go for a walk, and they ring you when a table is ready.',
      pairs: [
        { icon: '📞', everyday: 'Writing your phone number on their list', idea: 'Passing a function to another function: a [[callback]]' },
        { icon: '🍽️', everyday: 'The restaurant decides when to ring', idea: 'The other function decides when to call your function' },
        { icon: '⏰', everyday: '"Ring me in ten minutes"', idea: '[[setTimeout]]: call this function after a delay' },
        { icon: '🚶', everyday: 'You go for a walk while you wait', idea: 'The rest of your code keeps running. Nothing pauses.' },
      ],
      limits: 'A restaurant might forget to ring you. JavaScript never forgets a timer. And you can hand over the same function many times, to many places.',
    },
    {
      kind: 'text',
      heading: 'Functions are values too',
      body: 'A function is a value, just like a number or some text. You can store it in a variable, put it in an array, or **pass it to another function**.\n\nThe brackets make the difference:\n\n- `greet` is the function itself. Nothing runs yet.\n- `greet()` calls it now, and gives you its result.\n\nWhen you pass `greet` without brackets, you hand over the instructions. The other function can call them whenever it likes. A function passed like this is called a [[callback]].',
    },
    {
      kind: 'code',
      heading: 'Handing a function over',
      language: 'js',
      code: `function knock() {
  console.log("Knock!");
}

function twice(action) {
  action();          // the brackets are here: this is the call
  action();
}

twice(knock);        // no brackets after knock: hand it over
// Knock!
// Knock!`,
      caption: '`twice` receives `knock` in its parameter `action`. So inside `twice`, `action()` means `knock()`. `twice` does not know or care what the function does.',
    },
    {
      kind: 'code',
      heading: 'A callback that gets a value',
      language: 'js',
      code: `function applyTo(price, change) {
  return change(price);      // call the callback, and hand back its result
}

function addTip(n) {
  return n + 5;
}

console.log(applyTo(20, addTip));         // 25
console.log(applyTo(20, (n) => n * 2));   // 40`,
      caption: 'The function that **calls** the callback chooses the value for it. Here that is `price`. You can write a short arrow function right in the brackets, without giving it a name.',
    },
    {
      kind: 'text',
      heading: 'You have used callbacks already',
      body: 'In `prices.map((p) => p * 2)`, the arrow function is a callback. `map` calls it once for every item.\n\nA function like `map`, which takes another function as an input, is called a [[higher-order function]]. It does the boring part, such as going through a list. Your callback does the interesting part.',
    },
    {
      kind: 'trace',
      heading: 'Watch a callback being called',
      intro: 'Follow the jump from line 3 into `greet`, and back again.',
      code: 'function each(list, action) {\n  for (const item of list) {\n    action(item);\n  }\n}\nfunction greet(name) {\n  console.log("Hello, " + name);\n}\neach(["Ada", "Lin"], greet);\nconsole.log("Done");',
      steps: [
        { line: 1, say: 'JavaScript learns the function `each`. Nothing runs yet.', vars: {} },
        { line: 6, say: 'It learns `greet` too.', vars: {} },
        { line: 9, say: 'Call `each`. The list goes into `list`. The function `greet`, not called, goes into `action`.', vars: { list: '[ "Ada", "Lin" ]', action: 'greet' } },
        { line: 2, say: 'The loop takes the first item.', vars: { list: '[ "Ada", "Lin" ]', action: 'greet', item: '"Ada"' } },
        { line: 3, say: '`action(item)` calls the callback. Since `action` is `greet`, this is `greet("Ada")`.', vars: { list: '[ "Ada", "Lin" ]', action: 'greet', item: '"Ada"' } },
        { line: 7, say: 'Inside `greet`, `name` is "Ada".', vars: { name: '"Ada"' }, out: 'Hello, Ada' },
        { line: 2, say: 'Back in the loop. Next item.', vars: { list: '[ "Ada", "Lin" ]', action: 'greet', item: '"Lin"' } },
        { line: 3, say: 'Call the callback again, this time with "Lin".', vars: { list: '[ "Ada", "Lin" ]', action: 'greet', item: '"Lin"' } },
        { line: 7, say: '`greet` prints again.', vars: { name: '"Lin"' }, out: 'Hello, Lin' },
        { line: 10, say: 'The list is finished, so `each` ends. The last line runs.', vars: {}, out: 'Done' },
      ],
    },
    {
      kind: 'code',
      heading: 'forEach: the ready-made version',
      language: 'js',
      code: `const names = ["Ada", "Lin"];

names.forEach((name) => console.log("Hello, " + name));
// Hello, Ada
// Hello, Lin

names.forEach((name, i) => console.log(i, name));
// 0 Ada
// 1 Lin`,
      caption: 'Arrays have a method that works like `each`. It is called `forEach`. It hands over a second value too: the index of the item. A callback that does not need the index just leaves it out.',
    },
    {
      kind: 'text',
      heading: 'Later, not now: setTimeout',
      body: 'Some callbacks are not called straight away. [[setTimeout]] takes a callback and a delay in [[millisecond|milliseconds]]:\n\n`setTimeout(ring, 2000)` means "call `ring` in about two seconds".\n\n`setTimeout` does **not** pause your program. It notes the callback and finishes at once. The next line runs immediately. Two seconds later, the callback runs.',
    },
    {
      kind: 'trace',
      heading: 'The code after setTimeout does not wait',
      intro: 'Watch the order of the printed lines. Line 3 prints last, even though it sits in the middle.',
      code: 'console.log("Order placed");\nsetTimeout(() => {\n  console.log("Pizza is ready");\n}, 2000);\nconsole.log("Reading a book...");',
      steps: [
        { line: 1, say: 'Print the first line.', out: 'Order placed' },
        { line: 2, say: '`setTimeout` notes the arrow function and the delay: 2000 ms. It does not run the function. It finishes straight away.' },
        { line: 5, say: 'The very next line runs at once. Nobody is waiting for the pizza.', out: 'Reading a book...' },
        { line: 3, say: 'Two seconds later, JavaScript calls the callback. Now it prints.', out: 'Pizza is ready' },
      ],
    },
    {
      kind: 'text',
      heading: 'Even a delay of 0 waits',
      body: '`setTimeout(fn, 0)` does not mean "now". It means "as soon as possible, **after** the code that is running now has finished".\n\nSo a timer callback never runs in the middle of your other lines. All the lines of the script finish first. A later lesson shows exactly why.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Pass the function, do not call it',
      body: '`setTimeout(ring(), 1000)` is a classic slip. The brackets call `ring` **now**. Then its result, usually `undefined`, is handed to `setTimeout`. Nothing happens a second later.\n\nWrite `setTimeout(ring, 1000)`, or wrap it in an arrow: `setTimeout(() => ring("Ada"), 1000)`.',
    },
    {
      kind: 'text',
      heading: 'Values that arrive later',
      body: 'A function cannot `return` a value that does not exist yet. By the time a timer fires, the function that started it has long finished.\n\nFirst look at what goes wrong. Then see how a callback solves it.',
    },
    {
      kind: 'code',
      heading: 'This does not work',
      language: 'js',
      code: `function cook(dish) {
  setTimeout(() => {
    return dish + " is ready";    // goes nowhere
  }, 1000);
}

console.log(cook("Soup"));        // undefined`,
      caption: 'The `return` belongs to the small arrow function inside, not to `cook`. `cook` itself has no `return`, and it is finished long before the soup is.',
    },
    {
      kind: 'trace',
      heading: 'This works: pass the value to a callback',
      intro: 'The caller hands in a second function, `onDone`. It says what to do with the result.',
      code: `function cook(dish, onDone) {
  setTimeout(() => {
    onDone(dish + " is ready");
  }, 1000);
}
cook("Soup", (message) => {
  console.log(message);
});
console.log("Setting the table");`,
      steps: [
        { line: 6, say: 'Call `cook`. "Soup" goes into `dish`. The arrow function goes into `onDone`, and nobody runs it yet.', vars: { dish: '"Soup"', onDone: 'the function from line 6' } },
        { line: 2, say: '`setTimeout` notes the timer and finishes. Then `cook` is finished too.', vars: {} },
        { line: 9, say: 'The script goes on at once.', vars: {}, out: 'Setting the table' },
        { line: 3, say: 'One second later the timer fires. Now the value exists, so it is passed to `onDone`.', vars: { dish: '"Soup"', onDone: 'the function from line 6' } },
        { line: 7, say: 'The callback runs, with the text in `message`.', vars: { message: '"Soup is ready"' }, out: 'Soup is ready' },
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Callbacks inside callbacks',
      body: 'If step two needs the result of step one, its code goes inside step one\'s callback. Three or four steps make deeply nested code that is hard to read. Later lessons show tidier tools for exactly this.',
    },
    {
      kind: 'summary',
      points: [
        'A function is a value. Pass it without brackets to hand it over; add brackets to call it now.',
        'A callback is a function you give to another function, which calls it when it is ready.',
        '`setTimeout(fn, ms)` calls `fn` later. It does not pause: the next line runs at once.',
        'A timer callback runs only after the current code has finished, even with a delay of 0.',
        'A value that arrives later is passed to a callback. It cannot be returned.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Writing `setTimeout(ring(), 1000)`.', why: 'The brackets call `ring` straight away. `setTimeout` gets its result, not the function.', fix: 'Pass the function itself: `setTimeout(ring, 1000)`, or `setTimeout(() => ring(), 1000)`.' },
    { mistake: 'Expecting `setTimeout` to pause the program.', why: 'It only notes the callback. Every line after it runs immediately.', fix: 'Put the code that must wait inside the callback.' },
    { mistake: 'Returning a result from inside a timer callback and expecting the outer function to give it back.', why: 'The outer function finished long before the timer fired. It already gave back `undefined`.', fix: 'Take a callback parameter and call it with the result.' },
    { mistake: 'Expecting the delay to be exact.', why: 'The delay is the shortest wait. The callback can run later if other code is still busy.', fix: 'Treat the delay as "no sooner than", never as an exact time.' },
  ],
  realWorld: [
    'Every button on a web page runs a callback: you hand the browser a function, and it calls it on each click.',
    'A "Saved!" message often disappears after three seconds, using `setTimeout` to hide it.',
    'Shopping carts use `map`, `filter` and `reduce` with callbacks to list items and add up prices.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'hand-it-over',
      title: 'Hand It Over',
      brief: 'A warm-up. Three short jobs with functions that get a function.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: write `action();` two times.',
        'Job 2: `return change(n);`. You call the function that is in `change`.',
        'Job 3: `setTimeout(() => console.log("Ding!"), 500);`. The function comes first, then the delay.',
      ],
      starterCode: `// 1. callTwice(action) calls the function it gets two times.
function callTwice(action) {

}

// 2. applyTo(n, change) calls change with n, and gives back the result.
function applyTo(n, change) {

}

callTwice(() => console.log("Knock!"));
console.log(applyTo(5, (x) => x * 3));   // should print 15

// 3. Below this note, use setTimeout to print "Ding!" after 500 milliseconds.

console.log("Waiting...");
`,
      tests: [
        { id: 't1', description: 'callTwice calls the function two times', assert: '(() => { let times = 0; callTwice(() => { times++; }); if (times !== 2) throw new Error("It called the function " + times + " times."); return true; })()' },
        givesBack('t2', 'applyTo(5, (x) => x * 3)', 15),
        givesBack('t3', 'applyTo("Ada", (x) => "Hi " + x)', 'Hi Ada'),
        { id: 't4', description: '"Ding!" is printed once, and after "Waiting..."', assert: '(() => { const times = $printed.filter((x) => x === "Ding!").length; if (times !== 1) throw new Error("Ding! was printed " + times + " times."); if ($printed.indexOf("Ding!") < $printed.indexOf("Waiting...")) throw new Error("Ding! came before Waiting... Is it inside the setTimeout?"); return true; })()' },
      ],
      solution: `function callTwice(action) {
  action();
  action();
}

function applyTo(n, change) {
  return change(n);
}

callTwice(() => console.log("Knock!"));
console.log(applyTo(5, (x) => x * 3));

setTimeout(() => console.log("Ding!"), 500);

console.log("Waiting...");`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'callbacks-check',
      title: 'Call Me Later',
      brief: 'Predict when callbacks run, and spot the difference between passing and calling.',
      difficulty: 2,
      xp: 80,
      passThreshold: 0.8,
      hints: ['`setTimeout` never pauses. Every normal line runs before any timer callback.', 'Brackets after a name mean "call it now".'],
      questions: [
        {
          id: 'q1', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? Type each printed line, with a space between them.',
          code: 'console.log("A");\nsetTimeout(() => console.log("B"), 0);\nconsole.log("C");',
          accept: ['A C B', 'A, C, B', 'A,C,B', 'ACB'],
          explanation: 'Even with a delay of 0, the timer callback waits until the current code has finished. So "C" prints before "B".',
        },
        {
          id: 'q2', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'function apply(n, fn) {\n  return fn(n);\n}\nconsole.log(apply(5, (x) => x * 3));',
          accept: ['15'],
          explanation: '`apply` calls the callback with 5. The arrow function gives back 5 * 3, which is 15.',
        },
        {
          id: 'q3', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? Type each printed line, with a space between them.',
          code: 'setTimeout(() => console.log("slow"), 200);\nsetTimeout(() => console.log("fast"), 50);\nconsole.log("now");',
          accept: ['now fast slow', 'now, fast, slow', 'now,fast,slow'],
          explanation: '"now" prints first: it is not in a timer. Then the 50 ms timer fires before the 200 ms one.',
        },
        {
          id: 'q4', type: 'choice', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'function getScore() {\n  setTimeout(() => {\n    return 42;\n  }, 100);\n}\nconsole.log(getScore());',
          options: [
            { id: 'a', text: '42', feedback: 'The `return 42` is inside the timer callback. It gives 42 back to the timer, not to `getScore`.' },
            { id: 'b', text: 'undefined' },
            { id: 'c', text: 'Nothing: it waits 100 ms, then prints 42', feedback: '`setTimeout` never makes the outer function wait.' },
          ],
          correct: ['b'],
          explanation: '`getScore` finishes at once without a `return` of its own, so it gives back `undefined`. The callback runs 100 ms later, and its 42 goes nowhere.',
        },
        {
          id: 'q5', type: 'choice', style: 'code-reading',
          prompt: 'Which line rings the bell about one second from now?',
          code: 'function ring() {\n  console.log("Ring!");\n}',
          options: [
            { id: 'a', text: 'setTimeout(ring(), 1000);', feedback: 'The brackets call `ring` now. `setTimeout` gets `undefined`.' },
            { id: 'b', text: 'setTimeout(ring, 1000);' },
            { id: 'c', text: 'setTimeout(1000, ring);', feedback: 'The callback comes first, then the delay.' },
            { id: 'd', text: 'ring(setTimeout, 1000);', feedback: 'This calls `ring` straight away. `ring` ignores its inputs.' },
          ],
          correct: ['b'],
          explanation: 'Pass the function itself, without brackets, followed by the delay in milliseconds.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept',
          prompt: 'What is a callback?',
          options: [
            { id: 'a', text: 'A function you give to another function, which calls it when it is ready.' },
            { id: 'b', text: 'A function that calls itself.', feedback: 'That is something else. A callback is handed over to someone else to call.' },
            { id: 'c', text: 'The value a function gives back.', feedback: 'That is a return value.' },
          ],
          correct: ['a'],
          explanation: 'You hand the function over. The other function decides when to call it, and with what.',
        },
      ],
    },
    {
      kind: 'code',
      id: 'callback-helpers',
      title: 'Two Callback Helpers',
      brief: 'Write `forEachItem`, which calls a callback for every item, and `delayed`, which calls a callback later with a message.',
      difficulty: 2,
      xp: 120,
      hints: [
        'In `forEachItem`, loop with a counter: `for (let i = 0; i < list.length; i++)`. Then call `action(list[i], i)`.',
        'In `delayed`, call `setTimeout` with an arrow function. Inside it, call `onDone(message)`.',
        'Do not call `onDone` directly in `delayed`: it must wait for the timer.',
      ],
      starterCode: '// 1. forEachItem(list, action): call action(item, index) for every item, in order.\nfunction forEachItem(list, action) {\n  // your code here\n}\n\n// 2. delayed(message, ms, onDone): after ms milliseconds, call onDone(message).\nfunction delayed(message, ms, onDone) {\n  // your code here\n}\n\n// These lines check your work. Leave them as they are.\nlet later = "";\ndelayed("Ding!", 100, (text) => {\n  later = text;\n});\nconst rightAway = later;   // should still be "" here\n\nforEachItem(["a", "b"], (item, i) => console.log(i, item));\n',
      tests: [
        { id: 't1', description: 'forEachItem calls the callback once for each item, in order', assert: '(() => { const seen = []; forEachItem(["x", "y", "z"], (item) => seen.push(item)); if (seen.length === 0) throw new Error("The callback was never called."); if (seen.join() !== "x,y,z") throw new Error("With x, y and z, the callback got: " + seen.join(", ")); return true; })()' },
        { id: 't2', description: 'forEachItem passes the index as the second input', assert: '(() => { const seen = []; forEachItem(["x", "y"], (item, i) => seen.push(i)); if (seen.length === 0) throw new Error("The callback was never called."); if (seen.join() !== "0,1") throw new Error("For two items, the second inputs were: " + seen.map((i) => String(i)).join(", ")); return true; })()' },
        { id: 't3', description: 'forEachItem never calls the callback for an empty list', assert: '(() => { let calls = 0; forEachItem([], () => calls++); if (calls !== 0) throw new Error("The callback was called " + calls + " times."); return true; })()' },
        { id: 't4', description: 'delayed calls the callback with the message', assert: '(() => { if (later === "") throw new Error("The callback was never called with a message."); if (later !== "Ding!") throw new Error("The callback got: " + later); return true; })()' },
        { id: 't5', description: 'delayed waits: the callback is not called straight away', assert: '(() => { if (rightAway !== "") throw new Error("The callback ran at once. Call onDone inside the setTimeout."); return true; })()' },
      ],
      solution: 'function forEachItem(list, action) {\n  for (let i = 0; i < list.length; i++) {\n    action(list[i], i);\n  }\n}\n\nfunction delayed(message, ms, onDone) {\n  setTimeout(() => {\n    onDone(message);\n  }, ms);\n}\n\nlet later = "";\ndelayed("Ding!", 100, (text) => {\n  later = text;\n});\nconst rightAway = later;\n\nforEachItem(["a", "b"], (item, i) => console.log(i, item));',
      solutionAfterAttempts: 3,
    },
  ],
  masteryRequires: ['callbacks-check', 'callback-helpers'],
};

/* ================================================================== */
/* js.event-loop                                                        */
/* ================================================================== */

const eventLoop: Lesson = {
  estimatedMinutes: 40,
  objectives: [
    { id: 'o1', text: 'Explain why JavaScript runs only one piece of code at a time.' },
    { id: 'o2', text: 'Describe how a timer callback travels from the timer, to the task queue, to the call stack.' },
    { id: 'o3', text: 'Predict the order of output when timers and normal code mix.' },
    { id: 'o4', text: 'Explain why a long-running loop makes a page stop responding, and how to avoid it.' },
  ],
  newTerms: [
    { term: 'event loop', plain: 'The part of JavaScript that waits until the call stack is empty, then runs the next waiting job.', concept: 'event-loop' },
    { term: 'task queue', plain: 'The line of callbacks that are ready to run. The oldest one goes first.' },
    { term: 'thread', plain: 'One worker that does one thing at a time. JavaScript has a single thread for your code.' },
    { term: 'blocking', plain: 'Code that keeps the call stack busy for a long time, so nothing else can run.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A café with one barista',
      intro: 'A small café has exactly one barista. They can only make one drink at a time. Yet the café still serves everyone, because of a simple routine.',
      pairs: [
        { icon: '☕', everyday: 'The one barista, making one drink at a time', idea: 'JavaScript runs one piece of code at a time: a single [[thread]]' },
        { icon: '⏰', everyday: 'The oven has a timer, so the barista does not stand and watch it', idea: 'The browser watches timers while your code keeps running' },
        { icon: '🎫', everyday: 'When the oven beeps, a ticket goes on the rail', idea: 'A ready callback joins the [[task queue]]' },
        { icon: '👀', everyday: 'Hands free? Take the oldest ticket', idea: 'The [[event loop]] runs the next job when the [[call stack]] is empty' },
        { icon: '🐌', everyday: 'One huge order holds up every other customer', idea: '[[blocking|Blocking]] code: the page stops responding' },
      ],
      limits: 'A real barista might glance at the rail mid-drink. JavaScript never does. It always finishes the current job completely before it looks at the queue.',
    },
    {
      kind: 'text',
      heading: 'One thing at a time',
      body: 'JavaScript has one [[call stack]]. Only the function on top of it is running. Nothing else can happen until it finishes. Programmers say that JavaScript has a single [[thread]].\n\nSo who counts down a timer while your code runs? Not JavaScript. The **browser** keeps the timer, outside your code. JavaScript just hands it the callback and moves on.',
    },
    {
      kind: 'steps',
      heading: 'The journey of a timer callback',
      steps: [
        { title: '1. Handed over', detail: '`setTimeout(fn, 100)` gives `fn` and the delay to the browser. `setTimeout` finishes straight away.' },
        { title: '2. Waiting', detail: 'The browser counts down 100 ms. Meanwhile, your other code keeps running on the call stack.' },
        { title: '3. Ready', detail: 'When the time is up, `fn` joins the back of the task queue. It does not run yet.' },
        { title: '4. Its turn', detail: 'The event loop waits until the call stack is completely empty. Then it moves the oldest job from the queue onto the stack, and it runs.' },
      ],
    },
    {
      kind: 'diagram',
      diagramId: 'event-loop-board',
      caption: 'Step through the code. Watch each callback move from "Timers waiting" to the task queue, and only then onto the call stack.',
    },
    {
      kind: 'text',
      heading: 'The event loop in one sentence',
      body: 'Over and over, forever: **if the call stack is empty, take the oldest job from the task queue and run it.**\n\nClicks and key presses work the same way. When you click a button, its callback joins the task queue. It runs when the stack is free.',
    },
    {
      kind: 'trace',
      heading: 'A busy stack makes the timer wait',
      intro: 'The timer asks for 0 ms. Watch it wait for the whole loop and the last line anyway.',
      code: 'setTimeout(() => {\n  console.log("Timer fired");\n}, 0);\nlet total = 0;\nfor (let i = 1; i <= 3; i++) {\n  total += i;\n  console.log("Working... total is " + total);\n}\nconsole.log("Script done");',
      steps: [
        { line: 1, say: 'Hand the callback to the browser with a 0 ms delay. It is ready almost at once, so it joins the task queue.', vars: { 'call stack': 'main script', 'task queue': 'timer callback' } },
        { line: 4, say: 'The script carries on. The queued callback must wait: the stack is not empty.', vars: { 'call stack': 'main script', 'task queue': 'timer callback', total: '0' } },
        { line: 7, say: 'First round of the loop.', vars: { 'call stack': 'main script', 'task queue': 'timer callback', total: '1', i: '1' }, out: 'Working... total is 1' },
        { line: 7, say: 'Second round. Still waiting.', vars: { 'call stack': 'main script', 'task queue': 'timer callback', total: '3', i: '2' }, out: 'Working... total is 3' },
        { line: 7, say: 'Third round.', vars: { 'call stack': 'main script', 'task queue': 'timer callback', total: '6', i: '3' }, out: 'Working... total is 6' },
        { line: 9, say: 'The last line of the script.', vars: { 'call stack': 'main script', 'task queue': 'timer callback', total: '6' }, out: 'Script done' },
        { line: 2, say: 'The script has finished, so the stack is empty. The event loop takes the callback from the queue and runs it.', vars: { 'call stack': 'timer callback', 'task queue': '(empty)', total: '6' }, out: 'Timer fired' },
      ],
    },
    {
      kind: 'text',
      heading: 'Why a long task locks up the page',
      body: 'While your code runs, the browser cannot run anything else. Clicks wait in the queue. The page cannot even redraw itself.\n\nA loop that takes three seconds means three seconds where buttons do nothing and nothing moves. Browsers may even show a "Page unresponsive" warning.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Never make the call stack wait',
      body: 'Do not "wait" with a loop that just counts until time passes. It keeps the stack busy, so nothing else can run, including the timer you are waiting for.\n\nTo wait, use `setTimeout`. To do a huge job, split it into small pieces, with a `setTimeout` between them. Clicks can then slip in between the pieces.',
    },
    {
      kind: 'trace',
      heading: 'Splitting a big job into pieces',
      intro: 'This job has three pieces. Each piece asks for the next one with a timer. Imagine that line 8 is a visitor who clicks a button.',
      code: `function work(piece) {
  console.log("Piece " + piece);
  if (piece < 3) {
    setTimeout(() => work(piece + 1), 0);
  }
}
work(1);
setTimeout(() => console.log("Click answered"), 0);`,
      steps: [
        { line: 2, say: '`work(1)` does the first piece. In a real program, this could be 100 rows of a long list.', vars: { 'call stack': 'main script → work(1)', 'task queue': '(empty)' }, out: 'Piece 1' },
        { line: 4, say: 'It does not go on with piece 2. It puts piece 2 into the queue and steps aside.', vars: { 'call stack': 'main script → work(1)', 'task queue': 'piece 2' } },
        { line: 8, say: 'Somebody clicks. The click joins the queue behind piece 2. Now the script is finished.', vars: { 'call stack': 'main script', 'task queue': 'piece 2, click' } },
        { line: 2, say: 'The stack is empty, so the oldest job runs.', vars: { 'call stack': 'work(2)', 'task queue': 'click' }, out: 'Piece 2' },
        { line: 4, say: 'Piece 3 joins the queue, **behind** the click.', vars: { 'call stack': 'work(2)', 'task queue': 'click, piece 3' } },
        { line: 8, say: 'The click gets its turn in the middle of the big job. The page feels alive.', vars: { 'call stack': 'click', 'task queue': 'piece 3' }, out: 'Click answered' },
        { line: 2, say: 'The last piece. Nothing is left to do after it.', vars: { 'call stack': 'work(3)', 'task queue': '(empty)' }, out: 'Piece 3' },
      ],
    },
    {
      kind: 'summary',
      points: [
        'JavaScript runs one thing at a time, on one call stack.',
        'Timers are counted by the browser. A ready callback joins the task queue.',
        'The event loop runs the oldest queued job only when the call stack is empty.',
        'So a timer\'s delay is a minimum. It cannot run while other code is running.',
        'Long-running code blocks everything, including clicks. Split big jobs into pieces.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Thinking `setTimeout(fn, 0)` runs `fn` immediately.', why: '`fn` must wait in the task queue until the current code, all of it, has finished.', fix: 'Expect every line of the current script to run before any timer callback.' },
    { mistake: 'Thinking two pieces of your code run at the same time.', why: 'There is one call stack. One job runs to the end before the next one starts.', fix: 'Picture the barista: one drink, finished, then the next ticket.' },
    { mistake: 'Waiting with a loop that counts until enough time passes.', why: 'The loop keeps the stack busy, so the page cannot respond and timers cannot run.', fix: 'Use `setTimeout` to run code later.' },
    { mistake: 'Expecting a timer to fire exactly on time.', why: 'If the stack is busy when it is ready, the callback waits in the queue.', fix: 'Treat the delay as the shortest possible wait.' },
  ],
  realWorld: [
    'When a web page "hangs" and ignores clicks, some code is hogging the call stack.',
    'Games and drawing apps do a little work, then step aside, so the screen can redraw smoothly.',
    'Typing feels slow on a page when heavy code runs after every key press.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'timer-lineup',
      title: 'Who Speaks First?',
      brief: 'A warm-up. Add three timers to a program. Before each run, guess the order of the lines.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `setTimeout(() => console.log("Timer"), 0);`.',
        'Jobs 2 and 3 look the same, with 200 and 50 as the delay.',
        'The finished program prints Start, End, Timer, Fast, Slow. The place in the code does not decide the order. The delay does.',
      ],
      starterCode: `console.log("Start");

// 1. Here, set a timer that prints "Timer" after 0 milliseconds.

// 2. Here, set a timer that prints "Slow" after 200 milliseconds.

// 3. Here, set a timer that prints "Fast" after 50 milliseconds.

console.log("End");
`,
      tests: [
        printsLine('t1', 1, 'Start'),
        printsLine('t2', 2, 'End', 'End comes second, before every timer'),
        printsLine('t3', 3, 'Timer', 'Then comes Timer'),
        printsLine('t4', 4, 'Fast', 'Then comes Fast'),
        printsLine('t5', 5, 'Slow', 'Slow comes last'),
      ],
      solution: `console.log("Start");

setTimeout(() => console.log("Timer"), 0);

setTimeout(() => console.log("Slow"), 200);

setTimeout(() => console.log("Fast"), 50);

console.log("End");`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'event-loop-check',
      title: 'Whose Turn Is It?',
      brief: 'Predict the order in which code runs when timers join the queue.',
      difficulty: 3,
      xp: 100,
      passThreshold: 0.8,
      hints: ['All normal lines of the script run first.', 'Then the queued callbacks run, in the order they became ready.'],
      questions: [
        {
          id: 'q1', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? Type each printed line, with a space between them.',
          code: 'console.log(1);\nsetTimeout(() => console.log(2), 0);\nsetTimeout(() => console.log(3), 0);\nconsole.log(4);',
          accept: ['1 4 2 3', '1, 4, 2, 3', '1,4,2,3', '1423'],
          explanation: 'The script prints 1 and 4. Then the two callbacks run in the order they joined the queue: 2, then 3.',
        },
        {
          id: 'q2', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? Type each printed line, with a space between them.',
          code: 'setTimeout(() => console.log("A"), 100);\nsetTimeout(() => {\n  console.log("B");\n  setTimeout(() => console.log("C"), 0);\n}, 10);\nconsole.log("D");',
          accept: ['D B C A', 'D, B, C, A', 'D,B,C,A', 'DBCA'],
          explanation: '"D" prints first. At 10 ms "B" runs and starts a new 0 ms timer, so "C" is ready long before the 100 ms timer prints "A".',
        },
        {
          id: 'q3', type: 'choice', style: 'concept',
          prompt: 'When does the event loop move a callback from the task queue onto the call stack?',
          options: [
            { id: 'a', text: 'As soon as its timer is up, even in the middle of other code.', feedback: 'It never interrupts. Running code always finishes first.' },
            { id: 'b', text: 'When the call stack is empty.' },
            { id: 'c', text: 'Every 0 ms, on a fixed schedule.', feedback: 'There is no fixed schedule. It waits for the stack to be free.' },
          ],
          correct: ['b'],
          explanation: 'Only an empty stack lets the next job in. That is why a timer\'s delay is only a minimum.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'A page runs a loop that takes 5 seconds. During that time, a user clicks a button. What happens?',
          options: [
            { id: 'a', text: 'The click\'s callback runs at once, in the middle of the loop.', feedback: 'Nothing can interrupt running code. There is only one call stack.' },
            { id: 'b', text: 'The click waits in the queue. Its callback runs after the loop finishes.' },
            { id: 'c', text: 'The click is lost forever.', feedback: 'The click is not lost. It waits its turn in the queue.' },
          ],
          correct: ['b'],
          explanation: 'The click joins the task queue. The page seems stuck until the stack is free.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept',
          prompt: 'Who counts down the time for `setTimeout(fn, 1000)`?',
          options: [
            { id: 'a', text: 'Your JavaScript code, line by line, while it waits.', feedback: 'If it did, nothing else could run for a whole second.' },
            { id: 'b', text: 'The browser, outside your code, while your code keeps running.' },
            { id: 'c', text: 'The event loop, by pausing the call stack.', feedback: 'The event loop never pauses running code.' },
          ],
          correct: ['b'],
          explanation: 'The browser keeps the timer. When it is up, the callback joins the task queue.',
        },
      ],
    },
    {
      kind: 'order',
      id: 'timer-journey',
      title: 'The Journey of a Callback',
      brief: 'Put the steps of `setTimeout(fn, 100)` in the order they happen.',
      difficulty: 2,
      xp: 70,
      hints: ['The callback is handed over first, and runs last.'],
      items: [
        { id: 'a', label: 'setTimeout hands fn and the delay to the browser', detail: 'setTimeout finishes at once.' },
        { id: 'b', label: 'The rest of the script keeps running' },
        { id: 'c', label: 'After 100 ms, fn joins the task queue' },
        { id: 'd', label: 'The call stack becomes empty' },
        { id: 'e', label: 'The event loop moves fn onto the call stack, and it runs' },
      ],
      orderingRules: [
        { before: 'a', after: 'b', reason: 'setTimeout finishes first; only then does the next line run.' },
        { before: 'c', after: 'e', reason: 'A callback must be in the queue before the event loop can pick it.' },
        { before: 'd', after: 'e', reason: 'The event loop only runs a job when the stack is empty.' },
      ],
    },
    {
      kind: 'debug',
      id: 'welcome-too-early',
      title: 'The Welcome That Came Too Early',
      brief: 'The welcome message always greets "guest", even though the name arrives a moment later. Fix the order.',
      difficulty: 3,
      xp: 140,
      hints: [
        'The last line calls `show`. Does it run before or after the timer callback?',
        'Code that needs `userName` must run after the timer callback has set it.',
        'Move the `show(...)` call inside the timer callback, after the name is set.',
      ],
      ticket: {
        title: 'Welcome banner says "Hello, guest" for signed-in people',
        reporter: 'Support team',
        severity: 'medium',
        body: 'Ada signs in, and the banner says "Hello, guest". Her name loads a moment after the page starts. The banner should greet her by name, and show only once.',
      },
      evidence: [
        { label: 'What the banner showed', content: 'Hello, guest' },
        { label: 'Note from a teammate', content: 'The name really does arrive: if I print userName inside the timer callback, it says Ada.' },
      ],
      buggyCode: 'const shown = [];\nfunction show(message) {\n  shown.push(message);\n}\n\nlet userName = "guest";\nsetTimeout(() => {\n  userName = "Ada";        // the name arrives a moment later\n}, 100);\nshow("Hello, " + userName);\n',
      tests: [
        { id: 't1', description: 'The banner greets Ada by name', assert: '(() => { if (shown.length === 0) throw new Error("The banner was never shown."); const got = shown[shown.length - 1]; if (got !== "Hello, Ada") throw new Error("The banner says: " + got); return true; })()' },
        { id: 't2', description: 'The banner is shown exactly once, never with "guest"', assert: '(() => { if (shown.length !== 1 || shown[0] !== "Hello, Ada") throw new Error("Times shown: " + shown.length + ". It said: " + shown.join(" | ")); return true; })()' },
      ],
      rootCause: '`setTimeout` does not pause the script. The last line runs straight away, while `userName` is still "guest". The timer callback changes the name later, but nobody shows the banner again. Code that needs a value from a callback must run inside that callback.',
      solution: 'const shown = [];\nfunction show(message) {\n  shown.push(message);\n}\n\nlet userName = "guest";\nsetTimeout(() => {\n  userName = "Ada";\n  show("Hello, " + userName);\n}, 100);',
      solutionAfterAttempts: 3,
    },
  ],
  masteryRequires: ['event-loop-check', 'welcome-too-early'],
};

/* ================================================================== */
/* js.promises                                                          */
/* ================================================================== */

const promises: Lesson = {
  estimatedMinutes: 55,
  objectives: [
    { id: 'o1', text: 'Explain what a promise is, and name its three states.' },
    { id: 'o2', text: 'Make a promise with `new Promise`, and settle it with `resolve` or `reject`.' },
    { id: 'o3', text: 'Chain steps with `.then`, and pass values from one step to the next.' },
    { id: 'o4', text: 'Handle failures with `.catch` and clean up with `.finally`.' },
    { id: 'o5', text: 'Wait for several promises together with `Promise.all`.' },
  ],
  newTerms: [
    { term: 'promise', plain: 'An object that stands for a value that is not ready yet. Later it either delivers the value or reports an error.', concept: 'promises' },
    { term: 'pending', plain: 'A promise that has not finished yet.' },
    { term: 'fulfilled', plain: 'A promise that finished well and delivered its value.' },
    { term: 'rejected', plain: 'A promise that failed. It carries the error that explains why.' },
    { term: 'settled', plain: 'Finished, either fulfilled or rejected. A promise settles only once.' },
    { term: 'asynchronous', plain: 'Code that starts now and finishes later, while other code keeps running.', concept: 'promises' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'The food-court buzzer',
      intro: 'At a food court you order, pay, and get a buzzer straight away. You do not have your food yet. But the buzzer is a promise that you will.',
      pairs: [
        { icon: '📟', everyday: 'The buzzer you get at once', idea: 'A [[promise]]: an object you get now, for a value that comes later' },
        { icon: '⏳', everyday: 'The buzzer is quiet: still cooking', idea: '[[pending|Pending]]: not finished yet' },
        { icon: '🍔', everyday: 'It buzzes: your food is ready', idea: '[[fulfilled|Fulfilled]]: the value has arrived, so `.then` runs' },
        { icon: '❌', everyday: '"Sorry, we are out of burgers"', idea: '[[rejected|Rejected]]: an error, so `.catch` runs' },
        { icon: '🔂', everyday: 'A buzzer only buzzes once', idea: 'A promise [[settled|settles]] once, and never changes again' },
      ],
      limits: 'You might ignore a buzzer. A rejected promise that nobody handles is reported as an error, so always say what to do when it fails.',
    },
    {
      kind: 'text',
      heading: 'Why not just callbacks?',
      body: 'Callbacks work, but each step that waits for the one before goes **inside** its callback. Soon the code is nested five levels deep. Each level also needs its own error checks.\n\nA [[promise]] is a tidier tool for [[asynchronous]] code. It is an object that you get **now**, standing for a value that will arrive **later**. You attach what to do next to it.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Using comes before making',
      body: 'Most of the time, somebody else makes the promise and you only use it. So start with `.then`. Making your own promise comes after that, and it feels strange to nearly everybody at first.',
    },
    {
      kind: 'code',
      heading: 'Step 1: use a promise',
      language: 'js',
      code: `const order = Promise.resolve("Pizza");   // a promise that is ready at once

order.then((food) => {
  console.log("Got " + food);             // Got Pizza
});`,
      caption: '`Promise.resolve(value)` is the quickest way to get a promise to practise with. `.then` takes a callback and says: when the value is here, call this with it. `Promise.reject(error)` makes one that has already failed.',
    },
    {
      kind: 'trace',
      heading: 'Step 2: make a promise',
      intro: '`new Promise` takes a function. JavaScript runs that function at once, and hands it another function called `resolve`. Call `resolve(value)` when the value is ready.',
      code: `console.log("Hungry");
const order = new Promise((resolve) => {
  console.log("Order taken");
  setTimeout(() => resolve("Pizza"), 1000);
});
order.then((food) => console.log("Got " + food));
console.log("Reading a book");`,
      steps: [
        { line: 1, say: 'Print the first line.', vars: {}, out: 'Hungry' },
        { line: 3, say: 'Make a promise. The function inside it runs **at once**, not later.', vars: {}, out: 'Order taken' },
        { line: 4, say: 'It starts a timer. `resolve` has not been called yet, so the promise is not ready.', vars: { order: 'a promise, not ready' } },
        { line: 6, say: '`.then` notes what to do with the food. It does not wait.', vars: { order: 'a promise, not ready' } },
        { line: 7, say: 'The script goes on.', vars: { order: 'a promise, not ready' }, out: 'Reading a book' },
        { line: 4, say: 'One second later, the timer calls `resolve("Pizza")`. Now the promise has its value.', vars: { order: 'a promise with "Pizza"' } },
        { line: 6, say: 'So the callback runs, with "Pizza" in `food`.', vars: { order: 'a promise with "Pizza"', food: '"Pizza"' }, out: 'Got Pizza' },
      ],
    },
    {
      kind: 'code',
      heading: 'Step 3: a function that gives back a promise',
      language: 'js',
      code: `function wait(ms) {
  return new Promise((resolve) => {
    setTimeout(() => resolve("waited " + ms + " ms"), ms);
  });
}

wait(500).then((message) => {
  console.log(message);   // waited 500 ms
});`,
      caption: 'This is the usual shape. The function returns the promise straight away. The value comes later, through `resolve`, and not through `return`.',
    },
    {
      kind: 'text',
      heading: 'Three states',
      body: 'Every promise is in one of three states:\n\n- [[pending|Pending]]: not finished yet.\n- [[fulfilled|Fulfilled]]: it worked, and holds a value. `resolve(value)` does this.\n- [[rejected|Rejected]]: it failed, and holds an error. `reject(error)` does this.\n\nOnce it is fulfilled or rejected, it is [[settled]]. It never changes again. Calling `resolve` a second time does nothing.',
    },
    {
      kind: 'text',
      heading: 'then: the next step',
      body: '`.then(fn)` says "when this promise is fulfilled, call `fn` with its value".\n\nThe clever part: `.then` gives back a **new** promise. Whatever `fn` returns becomes the value of that new promise. So you can line steps up, one after another, without nesting. This is a **chain**.',
    },
    {
      kind: 'trace',
      heading: 'A chain of steps',
      intro: 'Notice that "End" prints before the rice is cooked. The chain runs later.',
      code: 'function cook(dish) {\n  return new Promise((resolve) => {\n    setTimeout(() => resolve(dish + " cooked"), 100);\n  });\n}\nconsole.log("Start");\ncook("Rice")\n  .then((food) => {\n    console.log(food);\n    return food + " and served";\n  })\n  .then((result) => console.log(result));\nconsole.log("End");',
      steps: [
        { line: 1, say: 'JavaScript learns `cook`.' },
        { line: 6, say: 'Print "Start".', out: 'Start' },
        { line: 7, say: 'Call `cook("Rice")`. It starts a timer and gives back a pending promise straight away.' },
        { line: 8, say: 'Attach the first step. It will run when the promise is fulfilled. Nothing runs yet.' },
        { line: 12, say: 'Attach the second step to the promise that the first `.then` gave back.' },
        { line: 13, say: 'The script carries on. Nothing waited.', out: 'End' },
        { line: 3, say: '100 ms later, the timer calls `resolve("Rice cooked")`. The promise is fulfilled.' },
        { line: 9, say: 'The first step runs, with `food` set to "Rice cooked".', out: 'Rice cooked' },
        { line: 10, say: 'It returns a new value. That value goes to the next step.' },
        { line: 12, say: 'The second step runs with that value.', out: 'Rice cooked and served' },
      ],
    },
    {
      kind: 'code',
      heading: 'A step that takes time itself',
      language: 'js',
      code: `cook("Rice")
  .then((food) => {
    console.log(food);          // Rice cooked
    return cook("Beans");       // give back another promise
  })
  .then((food) => {
    console.log(food);          // Beans cooked (after another 100 ms)
  });`,
      caption: 'This uses `cook` from above. When a step returns a promise, the chain waits for it. The next step gets the value, not the promise.',
    },
    {
      kind: 'text',
      heading: 'When it goes wrong: catch',
      body: 'The function inside `new Promise` can take a second input: `reject`. Call `reject(new Error("..."))` when the work fails.\n\nA rejected promise skips every `.then` step until it reaches a `.catch(fn)`. Then `fn` gets the error. It works just like `try` and `catch`, but for code that finishes later.\n\n`.finally(fn)` runs at the end either way, like the `finally` block.',
    },
    {
      kind: 'trace',
      heading: 'Skipping to catch',
      intro: 'Watch the chain skip the `.then` step completely.',
      code: 'function checkStock(item) {\n  return new Promise((resolve, reject) => {\n    if (item === "eggs") {\n      reject(new Error("Out of eggs"));\n    } else {\n      resolve(item + " in stock");\n    }\n  });\n}\ncheckStock("eggs")\n  .then((msg) => console.log(msg))\n  .catch((error) => console.log("Problem: " + error.message))\n  .finally(() => console.log("Checked"));',
      steps: [
        { line: 10, say: 'Call `checkStock("eggs")`. The function inside `new Promise` runs at once.' },
        { line: 4, say: 'The item is "eggs", so it calls `reject` with an error. The promise is rejected.' },
        { line: 11, say: 'The promise was rejected, so this `.then` step is skipped.' },
        { line: 12, say: 'The error lands in `.catch`. It prints the message.', out: 'Problem: Out of eggs' },
        { line: 13, say: '`.finally` runs whatever happened.', out: 'Checked' },
      ],
    },
    {
      kind: 'code',
      heading: 'An error inside a step',
      language: 'js',
      code: `Promise.resolve(3)
  .then((eggs) => {
    if (eggs < 5) {
      throw new Error("Only " + eggs + " eggs");
    }
    return "cake";
  })
  .then((cake) => console.log(cake))             // skipped
  .catch((error) => console.log(error.message)); // Only 3 eggs`,
      caption: 'Throwing an error inside a step does the same as `reject`. The rest of the chain is skipped until the `.catch`.',
    },
    {
      kind: 'text',
      heading: 'Waiting for several at once: Promise.all',
      body: '`Promise.all([a, b, c])` takes an array of promises. It gives back one promise that is fulfilled when **all** of them are. Its value is an array of their values, in the same order.\n\nIf **any** of them is rejected, the whole thing is rejected straight away, with that error.',
    },
    {
      kind: 'code',
      language: 'js',
      code: 'Promise.all([cook("Rice"), cook("Beans")])\n  .then((dishes) => console.log(dishes))   // [ "Rice cooked", "Beans cooked" ]\n  .catch((error) => console.log("A dish failed: " + error.message));',
      caption: 'This uses `cook` from above. Both dishes cook at the same time. The `.then` runs once, when both are ready.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Return inside then, and always add a catch',
      body: 'If a `.then` step forgets to `return`, the next step gets `undefined`. And it will not wait for any promise you started there.\n\nEnd every chain with `.catch`. A rejected promise that nothing handles is reported as an error, and the failure is easy to miss.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'then always runs later',
      body: 'A `.then` callback never runs straight away, even if the promise is already fulfilled. It always waits until the current code has finished. So code after the chain always runs first.',
    },
    {
      kind: 'summary',
      points: [
        'A promise is an object you get now for a value that arrives later.',
        'It is pending, then settles once: fulfilled with a value, or rejected with an error.',
        '`.then` runs the next step with the value, and gives back a new promise, so steps chain.',
        'A rejection skips to the nearest `.catch`. `.finally` runs either way.',
        '`Promise.all` waits for several promises together, and fails if any one fails.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Forgetting `return` inside a `.then` step.', why: 'The next step gets `undefined`, and does not wait for the work you started.', fix: 'Return the value, or the promise, that the next step needs.' },
    { mistake: 'A chain with no `.catch`.', why: 'A failure becomes an unhandled rejection. Nothing shows the user what went wrong.', fix: 'End every chain with `.catch(...)`.' },
    { mistake: 'Nesting `.then` inside `.then`.', why: 'It brings back the deep nesting that promises were meant to remove.', fix: 'Return the inner promise, and add the next `.then` to the outer chain.' },
    { mistake: 'Trying to use the value right after the chain, outside it.', why: 'The chain runs later. On the next line, the value does not exist yet.', fix: 'Use the value inside a `.then` step.' },
  ],
  realWorld: [
    'Browsers give back a promise when a page downloads data from the internet, with `fetch`.',
    'A photo app loads ten thumbnails at once with `Promise.all`, and shows them when all have arrived.',
    'Apps hide a loading spinner in `.finally`, so it disappears whether loading worked or failed.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'first-promises',
      title: 'Your First Promises',
      brief: 'A warm-up. Two functions that give back a promise are ready. You only use them.',
      difficulty: 1,
      xp: 60,
      hints: [
        'Job 1: `makeTea().then((drink) => console.log(drink));`.',
        'Job 2: `makeToast().catch((error) => console.log("Problem: " + error.message));`.',
        'Job 3: write two steps in a row. `.then((n) => n * 2)` and after it `.then((n) => console.log(n))`.',
      ],
      starterCode: `// These two are ready. You do not have to change them.
function makeTea() {       // works: gives a promise of "Tea is ready"
  return new Promise((resolve) => {
    setTimeout(() => resolve("Tea is ready"), 100);
  });
}
function makeToast() {     // fails: the promise is rejected with the error "No bread"
  return new Promise((resolve, reject) => {
    setTimeout(() => reject(new Error("No bread")), 200);
  });
}

// 1. Call makeTea(). Add a .then that prints the value.

// 2. Call makeToast(). Add a .catch that prints "Problem: " and the error's message.

// 3. Add two steps to this promise. The first gives back the number times 2.
//    The second prints it.
Promise.resolve(4);
`,
      tests: [
        prints('t1', 'Tea is ready'),
        prints('t2', 'Problem: No bread'),
        prints('t3', '8', 'The chain prints 8'),
      ],
      solution: `function makeTea() {
  return new Promise((resolve) => {
    setTimeout(() => resolve("Tea is ready"), 100);
  });
}
function makeToast() {
  return new Promise((resolve, reject) => {
    setTimeout(() => reject(new Error("No bread")), 200);
  });
}

makeTea().then((drink) => console.log(drink));

makeToast().catch((error) => console.log("Problem: " + error.message));

Promise.resolve(4)
  .then((n) => n * 2)
  .then((n) => console.log(n));`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'promises-check',
      title: 'Keep Your Promises',
      brief: 'Predict what promise chains print, and in which order.',
      difficulty: 3,
      xp: 100,
      passThreshold: 0.8,
      hints: ['`.then` callbacks run after the current script has finished.', 'A rejection skips the `.then` steps until a `.catch`.'],
      questions: [
        {
          id: 'q1', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? Type each printed line, with a space between them.',
          code: 'Promise.resolve(1)\n  .then((n) => n + 1)\n  .then((n) => console.log(n));\nconsole.log("first");',
          accept: ['first 2', 'first, 2', 'first,2'],
          explanation: 'The chain runs after the script finishes, so "first" prints first. Then 1 becomes 2, and 2 is printed.',
        },
        {
          id: 'q2', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'Promise.reject(new Error("Sold out"))\n  .then(() => console.log("bought"))\n  .catch((error) => console.log(error.message));',
          accept: ['Sold out'],
          explanation: 'The promise is rejected, so the `.then` step is skipped. `.catch` prints the message.',
        },
        {
          id: 'q3', type: 'choice', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'Promise.resolve(5)\n  .then((n) => {\n    n * 2;\n  })\n  .then((n) => console.log(n));',
          options: [
            { id: 'a', text: '10', feedback: 'The first step has curly brackets but no `return`, so it gives back nothing.' },
            { id: 'b', text: 'undefined' },
            { id: 'c', text: '5', feedback: 'Each step passes on what it returns, not what it received.' },
          ],
          correct: ['b'],
          explanation: 'Without `return`, the first step gives back `undefined`, so the next step gets `undefined`.',
        },
        {
          id: 'q4', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? Type each printed line, with a space between them.',
          code: 'new Promise((resolve) => {\n  console.log("A");\n  resolve("B");\n}).then((value) => console.log(value));\nconsole.log("C");',
          accept: ['A C B', 'A, C, B', 'A,C,B', 'ACB'],
          explanation: 'The function given to `new Promise` runs at once, so "A" prints first. Then "C". The `.then` runs last.',
        },
        {
          id: 'q5', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? Type each printed line, with a space between them.',
          code: 'Promise.resolve(1)\n  .then((n) => {\n    throw new Error("Broken at " + n);\n  })\n  .then(() => console.log("next step"))\n  .catch((error) => console.log(error.message))\n  .finally(() => console.log("done"));',
          accept: ['Broken at 1 done', 'Broken at 1, done', 'Broken at 1,done'],
          explanation: 'Throwing inside `.then` rejects the chain. "next step" is skipped. `.catch` prints the message, then `.finally` runs.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept',
          prompt: 'One of three promises given to `Promise.all` is rejected. What happens?',
          options: [
            { id: 'a', text: 'The promise from `Promise.all` is rejected with that error.' },
            { id: 'b', text: 'It is fulfilled with the two values that worked.', feedback: '`Promise.all` needs every one to work.' },
            { id: 'c', text: 'It stays pending forever.', feedback: 'It settles as soon as one is rejected.' },
          ],
          correct: ['a'],
          explanation: '`Promise.all` is all or nothing. One failure rejects the whole thing.',
        },
      ],
    },
    {
      kind: 'code',
      id: 'promise-tools',
      title: 'Promise Toolkit',
      brief: 'Write `delay(ms, value)`, which gives back a promise of `value` after `ms` milliseconds. Then write `safeDivide(a, b)`, which gives back a promise that is rejected when `b` is 0.',
      difficulty: 3,
      xp: 140,
      hints: [
        '`delay` returns `new Promise((resolve) => { ... })`. Inside, call `setTimeout` and then `resolve(value)`.',
        '`safeDivide` returns `new Promise((resolve, reject) => { ... })`. Use an `if` on `b`.',
        'Reject with an error object: `reject(new Error("Cannot divide by zero"))`.',
      ],
      starterCode: '// 1. delay(ms, value): give back a promise that is fulfilled\n//    with value after ms milliseconds.\nfunction delay(ms, value) {\n  // your code here\n}\n\n// 2. safeDivide(a, b): give back a promise.\n//    Fulfil it with a / b.\n//    If b is 0, reject it with new Error("Cannot divide by zero").\nfunction safeDivide(a, b) {\n  // your code here\n}\n\n// These lines check your work. Leave them as they are.\n// Until delay gives back a promise, the program stops here and says:\n// "Cannot read properties of undefined (reading \'then\')".\nconst results = [];\ndelay(50, "late").then((v) => results.push(v));\ndelay(10, 2).then((n) => n * 10).then((n) => results.push(n));\nsafeDivide(10, 2).then((v) => results.push(v));\nsafeDivide(1, 0)\n  .then(() => results.push("should not happen"))\n  .catch((error) => results.push(error.message));\n',
      tests: [
        arrived('t1', 'delay gives back a promise of the value', 'late'),
        arrived('t2', 'A delay promise can be chained with then', 20),
        arrived('t3', 'safeDivide(10, 2) is fulfilled with 5', 5),
        { id: 't4', description: 'safeDivide(1, 0) is rejected with "Cannot divide by zero"', assert: '(() => { if (results.includes("should not happen")) throw new Error("safeDivide(1, 0) was fulfilled. It should be rejected."); if (!results.includes("Cannot divide by zero")) throw new Error("These values arrived: " + results.join(", ")); return true; })()' },
        { id: 't5', description: 'The quick results arrive before the 50 ms delay', assert: '(() => { if (results[results.length - 1] !== "late") throw new Error("They arrived in this order: " + results.join(", ") + ". The text late should be last."); return true; })()' },
      ],
      solution: 'function delay(ms, value) {\n  return new Promise((resolve) => {\n    setTimeout(() => resolve(value), ms);\n  });\n}\n\nfunction safeDivide(a, b) {\n  return new Promise((resolve, reject) => {\n    if (b === 0) {\n      reject(new Error("Cannot divide by zero"));\n    } else {\n      resolve(a / b);\n    }\n  });\n}\n\nconst results = [];\ndelay(50, "late").then((v) => results.push(v));\ndelay(10, 2).then((n) => n * 10).then((n) => results.push(n));\nsafeDivide(10, 2).then((v) => results.push(v));\nsafeDivide(1, 0)\n  .then(() => results.push("should not happen"))\n  .catch((error) => results.push(error.message));',
      solutionAfterAttempts: 3,
    },
  ],
  masteryRequires: ['promises-check', 'promise-tools'],
};

/* ================================================================== */
/* js.micro-macro                                                       */
/* ================================================================== */

const microMacro: Lesson = {
  estimatedMinutes: 35,
  objectives: [
    { id: 'o1', text: 'Name the two queues: microtasks (promise jobs) and macrotasks (timers and clicks).' },
    { id: 'o2', text: 'Explain why promise callbacks run before timer callbacks.' },
    { id: 'o3', text: 'Predict the output of code that mixes `setTimeout`, promises and `queueMicrotask`.' },
    { id: 'o4', text: 'Explain how endless microtasks can starve the page.' },
  ],
  newTerms: [
    { term: 'macrotask', plain: 'A job in the task queue: a timer callback, a click, or the main script itself.', concept: 'microtasks' },
    { term: 'microtask', plain: 'A small job that must run as soon as the current job ends, such as a promise\'s `.then` callback.', concept: 'microtasks' },
    { term: 'microtask queue', plain: 'The line of microtasks. JavaScript empties it completely after every macrotask.' },
    { term: 'queueMicrotask', plain: '`queueMicrotask(fn)` puts `fn` straight into the microtask queue.', concept: 'microtasks' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'The supermarket checkout',
      intro: 'A cashier serves one customer at a time. But just as they finish, the customer says "Oh, and a bag, please". The next customer in line has to wait for that.',
      pairs: [
        { icon: '🛒', everyday: 'The customer being served now', idea: 'The current [[macrotask]]: the script, or one timer callback' },
        { icon: '🛍️', everyday: '"And a bag, please": handled before the next customer', idea: 'A [[microtask]], such as a `.then` callback' },
        { icon: '🧍', everyday: 'The line of customers waiting', idea: 'The task queue of macrotasks: timers and clicks' },
        { icon: '🔁', everyday: 'A customer who keeps asking for "one more thing"', idea: 'Microtasks that add more microtasks hold up everything' },
      ],
      limits: 'A cashier might say "please ask at the desk". JavaScript never says no. It runs every microtask, even new ones, before it moves on.',
    },
    {
      kind: 'text',
      heading: 'Two queues, not one',
      body: 'In The Event Loop there was one queue. The full picture has two:\n\n- The **task queue** holds [[macrotask|macrotasks]]: timer callbacks, clicks, and the main script itself.\n- The [[microtask queue]] holds [[microtask|microtasks]]: promise callbacks from `.then`, `.catch` and `.finally`.\n\nMicrotasks are urgent. They are follow-up work for the job that just ran.',
    },
    {
      kind: 'steps',
      heading: 'The full event loop',
      steps: [
        { title: '1. Run one macrotask', detail: 'Take the oldest job from the task queue (at the start, the script itself) and run it to the end.' },
        { title: '2. Empty the microtask queue', detail: 'Run every microtask, one by one. If one adds another microtask, run that too, until the queue is empty.' },
        { title: '3. Redraw the page', detail: 'The browser may now update the screen.' },
        { title: '4. Repeat', detail: 'Go back to step 1 with the next macrotask.' },
      ],
    },
    {
      kind: 'trace',
      heading: 'Promises jump ahead of timers',
      intro: 'The timer was set up first, and asks for 0 ms. It still runs last.',
      code: 'console.log("A: script");\nsetTimeout(() => console.log("E: timer"), 0);\nPromise.resolve()\n  .then(() => console.log("C: then 1"))\n  .then(() => console.log("D: then 2"));\nconsole.log("B: script end");',
      steps: [
        { line: 1, say: 'The script is the first macrotask. It prints straight away.', vars: { 'running now': 'script', microtasks: '(empty)', 'task queue': '(empty)' }, out: 'A: script' },
        { line: 2, say: 'The timer callback is ready almost at once. It joins the task queue.', vars: { 'running now': 'script', microtasks: '(empty)', 'task queue': 'timer' } },
        { line: 4, say: 'The promise is already fulfilled, so "then 1" joins the microtask queue.', vars: { 'running now': 'script', microtasks: 'then 1', 'task queue': 'timer' } },
        { line: 5, say: '"then 2" waits for "then 1" to finish. It is not queued yet.', vars: { 'running now': 'script', microtasks: 'then 1', 'task queue': 'timer' } },
        { line: 6, say: 'The last line of the script.', vars: { 'running now': 'script', microtasks: 'then 1', 'task queue': 'timer' }, out: 'B: script end' },
        { line: 4, say: 'The macrotask is over. Now empty the microtask queue: "then 1" runs.', vars: { 'running now': 'then 1', microtasks: '(empty)', 'task queue': 'timer' }, out: 'C: then 1' },
        { line: 5, say: '"then 1" finished, so "then 2" joins the microtask queue. The queue must be emptied, so it runs too.', vars: { 'running now': 'then 2', microtasks: '(empty)', 'task queue': 'timer' }, out: 'D: then 2' },
        { line: 2, say: 'No microtasks left. Only now does the next macrotask, the timer, get its turn.', vars: { 'running now': 'timer', microtasks: '(empty)', 'task queue': '(empty)' }, out: 'E: timer' },
      ],
    },
    {
      kind: 'text',
      heading: 'After every macrotask, not just the script',
      body: 'The microtask queue is emptied after **each** macrotask. So if a timer callback starts a promise, that promise\'s `.then` runs before the next timer.\n\nThe timers themselves take turns as before. Two timers with the same delay run in the order they were set up.',
    },
    {
      kind: 'code',
      language: 'js',
      code: 'setTimeout(() => {\n  console.log("timer 1");\n  Promise.resolve().then(() => console.log("promise from timer 1"));\n}, 0);\nsetTimeout(() => console.log("timer 2"), 0);\n\n// timer 1\n// promise from timer 1\n// timer 2',
      caption: 'Timer 1 is a macrotask. Its promise callback runs right after it, before timer 2.',
    },
    {
      kind: 'code',
      heading: 'Adding a microtask yourself',
      language: 'js',
      code: `queueMicrotask(() => console.log("soon"));
console.log("now");

// now
// soon`,
      caption: '[[queueMicrotask]] puts a function straight into the microtask queue. It runs as soon as the current job ends, just like a `.then` callback. You will rarely need it, but you may see it in other people\'s code.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Endless microtasks starve the page',
      body: 'If each microtask adds another one, the microtask queue never empties. Timers never run, clicks never run, and the page never redraws.\n\nIt is just as stuck as a loop that never ends. To give other work a turn, use `setTimeout` instead: that waits in the task queue.',
    },
    {
      kind: 'summary',
      points: [
        'Macrotasks are timer callbacks, clicks and the main script. They wait in the task queue.',
        'Microtasks are promise callbacks and `queueMicrotask` jobs.',
        'After each macrotask, JavaScript runs every microtask, including new ones, before the next macrotask.',
        'So a `.then` callback runs before a `setTimeout(fn, 0)` callback set up at the same time.',
        'Microtasks that keep adding microtasks block timers, clicks and redrawing.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Thinking `setTimeout(fn, 0)` runs before a `.then` callback because it was written first.', why: 'Timer callbacks are macrotasks. They wait until the microtask queue is completely empty.', fix: 'Remember: microtasks first, then the next macrotask.' },
    { mistake: 'Thinking only the first `.then` of a chain runs before the timer.', why: 'Each finished step queues the next one as a microtask, and the queue is emptied completely.', fix: 'Expect the whole chain of already-fulfilled steps to run before the timer.' },
    { mistake: 'Using `queueMicrotask` or promises to "give the page a break".', why: 'Microtasks run before redrawing and before clicks, so the page still waits.', fix: 'Use `setTimeout` to let other work run in between.' },
  ],
  realWorld: [
    'Interface libraries collect many small changes, then apply them together in one microtask, so the screen updates once.',
    'Code that reads a promise result and then sets a timer can rely on the promise step running first.',
    'A chain of promises that keeps going forever can lock up a tab just like a loop that never ends.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'jump-the-queue',
      title: 'Jump the Queue',
      brief: 'A warm-up. Add three callbacks to a script, and see which of them goes first.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `setTimeout(() => console.log("timer"), 0);`.',
        'Job 2: `Promise.resolve().then(() => console.log("promise"));`.',
        'Job 3: `queueMicrotask(() => console.log("microtask"));`. Write the jobs in this order, and compare it with the order of the output.',
      ],
      starterCode: `// 1. Here, set a timer of 0 milliseconds that prints "timer".

// 2. Here, take Promise.resolve() and add a .then that prints "promise".

// 3. Here, use queueMicrotask to print "microtask".

console.log("script");
`,
      tests: [
        printsLine('t1', 1, 'script', 'The script itself prints first'),
        printsLine('t2', 2, 'promise', 'Then comes the promise callback'),
        printsLine('t3', 3, 'microtask', 'Then comes the other microtask'),
        printsLine('t4', 4, 'timer', 'The timer comes last, although it was written first'),
      ],
      solution: `setTimeout(() => console.log("timer"), 0);

Promise.resolve().then(() => console.log("promise"));

queueMicrotask(() => console.log("microtask"));

console.log("script");`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'micro-macro-check',
      title: 'Who Jumps the Queue?',
      brief: 'Predict the order of output when timers, promises and microtasks mix.',
      difficulty: 4,
      xp: 110,
      passThreshold: 0.8,
      hints: ['Order: the current script, then all microtasks, then one timer, then all microtasks again.', 'A `.then` step is queued only when the step before it has finished.'],
      questions: [
        {
          id: 'q1', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? Type each printed line, with a space between them.',
          code: 'setTimeout(() => console.log("timer"), 0);\nPromise.resolve().then(() => console.log("promise"));\nconsole.log("script");',
          accept: ['script promise timer', 'script, promise, timer', 'script,promise,timer'],
          explanation: 'The script runs first. Then the microtask (the promise). The timer is a macrotask, so it runs last.',
        },
        {
          id: 'q2', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? Type each printed line, with a space between them.',
          code: 'setTimeout(() => {\n  console.log("timer 1");\n  Promise.resolve().then(() => console.log("promise in timer 1"));\n}, 0);\nsetTimeout(() => console.log("timer 2"), 0);',
          accept: ['timer 1 promise in timer 1 timer 2', 'timer 1, promise in timer 1, timer 2', 'timer 1,promise in timer 1,timer 2'],
          explanation: 'After the first timer (a macrotask), its microtask runs before the second timer.',
        },
        {
          id: 'q3', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? Type each printed line, with a space between them.',
          code: 'queueMicrotask(() => console.log(2));\nsetTimeout(() => console.log(4), 0);\nPromise.resolve().then(() => console.log(3));\nconsole.log(1);',
          accept: ['1 2 3 4', '1, 2, 3, 4', '1,2,3,4', '1234'],
          explanation: '1 is in the script. Then the two microtasks, in the order they were queued: 2, then 3. The timer prints 4 last.',
        },
        {
          id: 'q4', type: 'choice', style: 'predict-output',
          prompt: 'What does this print, in order?',
          code: 'Promise.resolve()\n  .then(() => console.log("a1"))\n  .then(() => console.log("a2"));\nPromise.resolve()\n  .then(() => console.log("b1"))\n  .then(() => console.log("b2"));',
          options: [
            { id: 'a', text: 'a1, a2, b1, b2', feedback: '"a2" is only queued after "a1" has finished. By then, "b1" is already waiting.' },
            { id: 'b', text: 'a1, b1, a2, b2' },
            { id: 'c', text: 'b1, b2, a1, a2', feedback: 'The "a" chain was set up first, so "a1" is first in the queue.' },
          ],
          correct: ['b'],
          explanation: 'The script queues "a1" and "b1". Running "a1" queues "a2" behind "b1". Running "b1" queues "b2". So they take turns.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'A callback keeps calling `queueMicrotask` with itself, forever. What happens to a `setTimeout` callback that is ready?',
          options: [
            { id: 'a', text: 'It runs between two of the microtasks.', feedback: 'Timers are macrotasks. They must wait until the microtask queue is empty.' },
            { id: 'b', text: 'It never runs, and the page stops responding.' },
            { id: 'c', text: 'JavaScript stops the microtasks after one second.', feedback: 'There is no such limit.' },
          ],
          correct: ['b'],
          explanation: 'The microtask queue never empties, so no macrotask ever gets a turn.',
        },
      ],
    },
    {
      kind: 'order',
      id: 'print-order',
      title: 'Put the Output in Order',
      brief: 'This code runs: `setTimeout(() => log("T"), 0); Promise.resolve().then(() => log("P")); queueMicrotask(() => log("Q")); log("S");`. Put the printed letters in order.',
      difficulty: 3,
      xp: 80,
      hints: ['The script itself first. Then microtasks in the order they were queued. Then timers.'],
      items: [
        { id: 's', label: 'S', detail: 'printed by the script itself' },
        { id: 'p', label: 'P', detail: 'a promise callback' },
        { id: 'q', label: 'Q', detail: 'a queueMicrotask callback' },
        { id: 't', label: 'T', detail: 'a timer callback' },
      ],
      orderingRules: [
        { before: 's', after: 'p', reason: 'The current script always finishes before any microtask.' },
        { before: 'p', after: 'q', reason: 'Both are microtasks. P was queued first, so it runs first.' },
        { before: 'q', after: 't', reason: 'The timer is a macrotask. It waits until every microtask has run.' },
      ],
    },
    {
      kind: 'debug',
      id: 'receipt-total',
      title: 'The Receipt That Forgot the Fee',
      brief: 'The receipt should show the item price plus a delivery fee. It always leaves the fee out. Fix the order.',
      difficulty: 4,
      xp: 150,
      hints: [
        'Which runs first: the promise callback, or the timer callback?',
        'The receipt line is written inside the promise callback. Has the fee been added by then?',
        'Write the receipt in a new timer, set up after the fee timer: timers run in the order they were set up.',
      ],
      ticket: {
        title: 'Receipts show Total: 20 instead of Total: 25',
        reporter: 'Finance team',
        severity: 'high',
        body: 'Every receipt is missing the 5 delivery fee. The items cost 20, the fee is 5, so the receipt should say "Total: 25". It should be written exactly once.',
      },
      evidence: [
        { label: 'Receipt', content: 'Total: 20' },
        { label: 'Note from a teammate', content: 'If I print total at the very end, it is 25. So the fee IS added. Just too late?' },
      ],
      buggyCode: 'const receipt = [];\nlet total = 0;\n\n// The delivery fee is added by a timer.\nsetTimeout(() => {\n  total += 5;\n}, 0);\n\n// The item price is already known.\nPromise.resolve(20).then((price) => {\n  total += price;\n  receipt.push("Total: " + total);\n});\n',
      tests: [
        { id: 't1', description: 'The receipt shows the price plus the fee: Total: 25', assert: '(() => { if (receipt.length === 0) throw new Error("No receipt was written."); const got = receipt[receipt.length - 1]; if (got !== "Total: 25") throw new Error("The receipt says: " + got); return true; })()' },
        { id: 't2', description: 'The receipt is written exactly once', assert: '(() => { if (receipt.length !== 1) throw new Error("It was written " + receipt.length + " times."); return true; })()' },
      ],
      rootCause: 'The `.then` callback is a microtask, so it runs before any timer. It wrote the receipt while `total` was still 20. The timer added the fee afterwards. Writing the receipt in a timer set up after the fee timer makes it run after the fee is added.',
      solution: 'const receipt = [];\nlet total = 0;\n\nsetTimeout(() => {\n  total += 5;\n}, 0);\n\nPromise.resolve(20).then((price) => {\n  total += price;\n});\n\n// Timers run in the order they were set up, after all microtasks.\nsetTimeout(() => {\n  receipt.push("Total: " + total);\n}, 0);',
      solutionAfterAttempts: 3,
    },
  ],
  masteryRequires: ['micro-macro-check', 'receipt-total'],
};

/* ================================================================== */
/* js.async-await                                                       */
/* ================================================================== */

const asyncAwait: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Write an `async` function and explain that it always gives back a promise.' },
    { id: 'o2', text: 'Use `await` to pause an async function until a promise settles.' },
    { id: 'o3', text: 'Handle failures in async functions with `try`, `catch` and `finally`.' },
    { id: 'o4', text: 'Choose between waiting one after another and waiting together with `Promise.all`.' },
  ],
  newTerms: [
    { term: 'async function', plain: 'A function marked with `async`. It always gives back a promise, and it may use `await` inside.', concept: 'async-await' },
    { term: 'await', plain: 'Pauses the async function until a promise settles, then gives you its value. The rest of the program keeps running.', concept: 'async-await' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A recipe with a bookmark',
      intro: 'A recipe says "bake for 20 minutes, then add the icing". You put a bookmark in the recipe and go and do other jobs. When the oven beeps, you come back to the bookmark.',
      pairs: [
        { icon: '🔖', everyday: 'Putting a bookmark in the recipe', idea: '[[await]]: this function pauses at this line' },
        { icon: '🧹', everyday: 'Tidying the kitchen while the cake bakes', idea: 'The rest of the program keeps running' },
        { icon: '🎂', everyday: 'The oven beeps: back to the bookmark', idea: 'The promise settles, and the function carries on with its value' },
        { icon: '🍳', everyday: 'Cooking two dishes side by side, not one after the other', idea: '`Promise.all`: start several things, then wait for all' },
      ],
      limits: 'A cook might forget the bookmark. JavaScript never forgets: it always comes back to exactly that line.',
    },
    {
      kind: 'text',
      heading: 'Promises that read like normal code',
      body: 'Promise chains work, but every step lives in its own `.then` callback. `async` and `await` let you write the same steps top to bottom, like ordinary code.\n\n- Put `async` before a function. It becomes an [[async function]].\n- Inside it, put `await` before a promise. The function **pauses** there until the promise settles. Then `await` gives you the value.',
    },
    {
      kind: 'code',
      heading: 'The same steps, two ways',
      language: 'js',
      code: `// cook("Rice") gives back a promise, as in the lesson about promises.

// The way you know:
function showDinner() {
  return cook("Rice").then((food) => {
    console.log(food);
  });
}

// The same with async and await:
async function showDinnerToo() {
  const food = await cook("Rice");   // pause until cooked
  console.log(food);
}`,
      caption: 'Both do the same thing. In the second one, `food` is a normal variable, and the code reads from top to bottom. No callback is needed.',
    },
    {
      kind: 'code',
      heading: 'What an async function gives back',
      language: 'js',
      code: `async function getNumber() {
  return 7;
}

console.log(getNumber());                     // Promise {}
getNumber().then((n) => console.log(n));      // 7`,
      caption: 'It says `return 7`, but the caller gets a **promise** of 7. To reach the 7, use `.then` or `await`. The Console of this app shows a promise as `Promise {}`.',
    },
    {
      kind: 'text',
      heading: 'Only the function pauses',
      body: '`await` pauses **this one function**, not the whole program. While it waits, the code that called it carries on. When the promise settles, the function continues from the line where it stopped.\n\nAn async function **always** gives back a promise. Its `return` value becomes the value of that promise. So the caller uses `.then`, or `await`s it.',
    },
    {
      kind: 'trace',
      heading: 'Pausing and coming back',
      intro: '`wait` gives back a promise of any value you hand it. Notice where "Meanwhile" prints: the function paused at line 8, and the rest of the script ran.',
      code: 'function wait(ms, value) {\n  return new Promise((resolve) => {\n    setTimeout(() => resolve(value), ms);\n  });\n}\nasync function makeTea() {\n  console.log("Boil water");\n  const water = await wait(100, "hot water");\n  console.log("Got " + water);\n  return "tea";\n}\nmakeTea().then((drink) => console.log("Enjoy your " + drink));\nconsole.log("Meanwhile, set the table");',
      steps: [
        { line: 12, say: 'Call `makeTea`. An async function starts running at once, like any function.', vars: {} },
        { line: 7, say: 'The first line of the function prints.', vars: {}, out: 'Boil water' },
        { line: 8, say: '`wait` gives back a pending promise. `await` pauses `makeTea` here. `makeTea` hands its caller a pending promise.', vars: { water: '(not yet)' } },
        { line: 13, say: 'The caller is not paused. The script carries on.', vars: { water: '(not yet)' }, out: 'Meanwhile, set the table' },
        { line: 8, say: '100 ms later, the promise is fulfilled. `makeTea` wakes up at the bookmark. `await` gives back "hot water".', vars: { water: '"hot water"' } },
        { line: 9, say: 'The function carries on.', vars: { water: '"hot water"' }, out: 'Got hot water' },
        { line: 10, say: '`return "tea"` fulfils the promise that `makeTea` gave back.', vars: { water: '"hot water"' } },
        { line: 12, say: 'So the `.then` callback runs with "tea".', vars: {}, out: 'Enjoy your tea' },
      ],
    },
    {
      kind: 'text',
      heading: 'Errors: try and catch again',
      body: 'If the promise is rejected, `await` throws its error, right on that line. So you handle it with the `try`, `catch` and `finally` you already know.\n\nIf nothing catches it, the async function\'s own promise is rejected. Then the caller must handle it.',
    },
    {
      kind: 'trace',
      heading: 'A rejected promise jumps to catch',
      intro: 'There is no order 99. Watch which line is skipped.',
      code: `function loadOrder(id) {
  return new Promise((resolve, reject) => {
    if (id === 7) {
      resolve("2 pizzas");
    } else {
      reject(new Error("No order " + id));
    }
  });
}
async function showOrder(id) {
  try {
    const order = await loadOrder(id);
    console.log("Order: " + order);
  } catch (error) {
    console.log("Could not load: " + error.message);
  } finally {
    console.log("Hide the spinner");
  }
}
showOrder(99);`,
      steps: [
        { line: 20, say: 'Call `showOrder` with 99.', vars: { id: '99' } },
        { line: 12, say: 'Inside `try`, call `loadOrder(99)` and wait for its promise.', vars: { id: '99' } },
        { line: 6, say: '99 is not 7, so the promise is rejected with an error.', vars: { id: '99' } },
        { line: 12, say: '`await` throws that error, right here. `order` never gets a value, and line 13 is skipped.', vars: { id: '99' } },
        { line: 15, say: 'The error lands in `catch`, just like any thrown error.', vars: { id: '99', 'error.message': '"No order 99"' }, out: 'Could not load: No order 99' },
        { line: 17, say: '`finally` runs either way.', vars: { id: '99' }, out: 'Hide the spinner' },
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Inside try, write return await',
      body: '`try { return await loadOrder(id); }` waits **inside** the `try`. If the promise is rejected, `catch` gets the error.\n\nWithout `await`, the function hands the promise out at once and leaves the `try`. Then `catch` never sees the error.',
    },
    {
      kind: 'code',
      heading: 'Waiting inside a loop',
      language: 'js',
      code: `async function cookAll(dishes) {
  let menu = "";
  for (const dish of dishes) {
    const food = await cook(dish);   // wait for this one...
    menu = menu + food + ". ";       // ...then use it
  }
  return menu;
}`,
      caption: '`await` works in a `for ... of` loop. Each round waits for its own promise before the next round starts.',
    },
    {
      kind: 'text',
      heading: 'One after another, or all together?',
      body: 'Each `await` waits for the one before. That is right when step two needs step one\'s result.\n\nBut if the steps do not depend on each other, waiting in turn wastes time. Two 1-second jobs take 2 seconds. Start them both, then `await Promise.all([...])`: they take about 1 second together.',
    },
    {
      kind: 'code',
      language: 'js',
      code: '// One after another: about 2 seconds\nconst rice = await cook("Rice");     // 1 second\nconst beans = await cook("Beans");   // another second\n\n// Together: about 1 second\nconst [rice2, beans2] = await Promise.all([cook("Rice"), cook("Beans")]);',
      caption: 'These lines belong inside an async function. `const [a, b] = ...` takes the two values out of the array.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Forgetting await',
      body: 'Without `await`, you get the promise, not its value. `const name = getName();` puts a promise in `name`. Printing it shows `Promise {}`.\n\nAlso, `await` only works inside an `async` function. Anywhere else, the program will not start: "SyntaxError: await is only valid in async functions and the top level bodies of modules".',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'forEach does not wait',
      body: '`list.forEach(async (item) => { await save(item); })` starts every save at once, and does not wait for any of them.\n\nTo go one at a time, use a `for ... of` loop with `await` inside. To go together, use `Promise.all` with `map`.',
    },
    {
      kind: 'summary',
      points: [
        'An `async` function always gives back a promise. Its `return` value fulfils it.',
        '`await` pauses only that function until the promise settles, then gives you the value.',
        'A rejected promise makes `await` throw, so use `try` and `catch`.',
        'Steps that depend on each other: `await` one after another. Independent steps: `Promise.all`.',
        'Forget `await` and you get a promise, not the value.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Forgetting `await` before a promise.', why: 'The variable holds the promise itself, not its value. The code carries on before the work is done.', fix: 'Write `await` in front of every promise whose value you need.' },
    { mistake: 'Using `await` outside an async function.', why: 'It is only allowed inside `async` functions, so the program stops with a SyntaxError.', fix: 'Mark the surrounding function `async`.' },
    { mistake: 'Awaiting independent jobs one after another.', why: 'Each one waits for the last, so the total time adds up.', fix: 'Start them together with `Promise.all`, then await that once.' },
    { mistake: 'Using `forEach` with an async callback and expecting it to wait.', why: '`forEach` ignores the promises the callback gives back.', fix: 'Use `for ... of` with `await`, or `Promise.all` with `map`.' },
    { mistake: 'Forgetting that the caller gets a promise.', why: 'An async function never gives back its value directly, even if it returns at once.', fix: 'Use `await` or `.then` on the result.' },
  ],
  realWorld: [
    'Most modern code that loads data from the internet is written with `async` and `await`.',
    'A checkout page awaits each step in turn: check stock, then take payment, then confirm.',
    'A dashboard loads its five charts with `Promise.all`, so the page is ready in the time of the slowest one.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'first-await',
      title: 'Your First Await',
      brief: 'A warm-up. Three short async functions. `getName`, `getAge` and `pay` are ready, and each gives back a promise.',
      difficulty: 1,
      xp: 60,
      hints: [
        'Job 1: `const name = await getName();`, and then `return "Hello, " + name + "!";`.',
        'Job 2: `const age = await getAge();`, and then `return age + 1;`.',
        'Job 3: put `return await pay();` inside `try { }`. In `catch (error) { }`, write `return error.message;`.',
      ],
      starterCode: `// These three are ready. You do not have to change them.
function getName() { return Promise.resolve("Ada"); }
function getAge() { return Promise.resolve(36); }
function pay() { return Promise.reject(new Error("Card expired")); }

// 1. Wait for getName(). Then give back the text "Hello, Ada!", built from the name.
async function greet() {

}

// 2. Wait for getAge(). Then give back the age plus 1.
async function nextBirthday() {

}

// 3. Wait for pay() inside try. It fails, so catch the error and give back its message.
async function tryToPay() {

}

// These lines check your work. Leave them as they are.
const results = {};
greet().then((v) => { results.greeting = v; });
nextBirthday().then((v) => { results.birthday = v; });
tryToPay().then((v) => { results.payment = v; });
`,
      tests: [
        holds('t1', 'results.greeting', 'Hello, Ada!', 'greet() gives a promise of "Hello, Ada!"'),
        holds('t2', 'results.birthday', 37, 'nextBirthday() gives a promise of 37'),
        holds('t3', 'results.payment', 'Card expired', 'tryToPay() gives a promise of the message "Card expired"'),
      ],
      solution: `function getName() { return Promise.resolve("Ada"); }
function getAge() { return Promise.resolve(36); }
function pay() { return Promise.reject(new Error("Card expired")); }

async function greet() {
  const name = await getName();
  return "Hello, " + name + "!";
}

async function nextBirthday() {
  const age = await getAge();
  return age + 1;
}

async function tryToPay() {
  try {
    return await pay();
  } catch (error) {
    return error.message;
  }
}

const results = {};
greet().then((v) => { results.greeting = v; });
nextBirthday().then((v) => { results.birthday = v; });
tryToPay().then((v) => { results.payment = v; });`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'async-await-check',
      title: 'Await Your Turn',
      brief: 'Predict what async functions print, and spot the missing `await`.',
      difficulty: 3,
      xp: 100,
      passThreshold: 0.8,
      hints: ['An async function runs normally until its first `await`. Then its caller carries on.', 'Without `await`, you get a promise.'],
      questions: [
        {
          id: 'q1', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? Type each printed line, with a space between them.',
          code: 'async function run() {\n  console.log("B");\n  await Promise.resolve();\n  console.log("D");\n}\nconsole.log("A");\nrun();\nconsole.log("C");',
          accept: ['A B C D', 'A, B, C, D', 'A,B,C,D', 'ABCD'],
          explanation: '"A" prints, then `run` starts and prints "B". At `await` it pauses, so "C" prints. Then `run` carries on and prints "D".',
        },
        {
          id: 'q2', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'async function getName() {\n  return "Ada";\n}\nconst name = getName();\nconsole.log(name);',
          accept: ['Promise {}', 'Promise{}', 'Promise { }', 'Promise', 'a promise', '[object Promise]', 'Promise { "Ada" }', "Promise { 'Ada' }"],
          explanation: 'An async function always gives back a promise. Without `await`, `name` holds the promise, not "Ada".',
        },
        {
          id: 'q3', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'async function getName() {\n  return "Ada";\n}\nasync function greet() {\n  const name = await getName();\n  console.log("Hi " + name);\n}\ngreet();',
          accept: ['Hi Ada'],
          explanation: 'With `await`, `name` gets the value of the promise: "Ada".',
        },
        {
          id: 'q4', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? Type each printed line, with a space between them.',
          code: 'async function load() {\n  try {\n    await Promise.reject(new Error("Offline"));\n    console.log("loaded");\n  } catch (error) {\n    console.log(error.message);\n  } finally {\n    console.log("done");\n  }\n}\nload();',
          accept: ['Offline done', 'Offline, done', 'Offline,done'],
          explanation: 'The rejected promise makes `await` throw. "loaded" is skipped. `catch` prints the message, then `finally` runs.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: '`getUser()` and `getWeather()` each take 1 second, and do not need each other. How do you get both fastest?',
          options: [
            { id: 'a', text: 'const user = await getUser(); const weather = await getWeather();', feedback: 'The second only starts after the first finishes: about 2 seconds.' },
            { id: 'b', text: 'const [user, weather] = await Promise.all([getUser(), getWeather()]);' },
            { id: 'c', text: 'const user = getUser(); const weather = getWeather();', feedback: 'Without `await`, these hold promises, not the values.' },
          ],
          correct: ['b'],
          explanation: '`Promise.all` lets both run at the same time, so they finish in about 1 second.',
        },
        {
          id: 'q6', type: 'choice', style: 'code-reading',
          prompt: 'Why will this program not start?',
          code: 'function start() {\n  const data = await loadData();\n  console.log(data);\n}',
          options: [
            { id: 'a', text: '`await` is used in a function that is not marked `async`.' },
            { id: 'b', text: '`loadData` has not been given a callback.', feedback: 'Promises do not need a callback here. The problem is where `await` is used.' },
            { id: 'c', text: '`console.log` cannot print the result of a promise.', feedback: '`console.log` is fine. The program fails before it runs.' },
          ],
          correct: ['a'],
          explanation: '`await` only works inside `async` functions. Write `async function start()`.',
        },
      ],
    },
    {
      kind: 'code',
      id: 'async-totals',
      title: 'Add Up the Prices',
      brief: '`getPrice(id)` gives back a promise of a price, and is rejected for an unknown id. Write `totalPrice(ids)` and `safeTotal(ids)` with `async` and `await`.',
      difficulty: 3,
      xp: 150,
      hints: [
        'In `totalPrice`, start with `let total = 0;`. Loop with `for (const id of ids)`. Inside, `const price = await getPrice(id);`, and then add it to the total.',
        'Return `total` at the end. The async function turns it into a promise for you.',
        'In `safeTotal`, wrap `return await totalPrice(ids);` in `try`, and `return -1;` in `catch`.',
      ],
      starterCode: 'const prices = { 1: 10, 2: 20, 3: 5 };\n\n// Gives back a promise of the price. Rejected if the id is unknown.\nfunction getPrice(id) {\n  return new Promise((resolve, reject) => {\n    setTimeout(() => {\n      if (id in prices) {\n        resolve(prices[id]);\n      } else {\n        reject(new Error("Unknown item " + id));\n      }\n    }, 10);\n  });\n}\n\n// 1. totalPrice(ids): add up the price of every id. Use await.\nasync function totalPrice(ids) {\n  // your code here\n}\n\n// 2. safeTotal(ids): like totalPrice, but gives -1 if any id is unknown.\nasync function safeTotal(ids) {\n  // your code here\n}\n\n// These lines check your work. Leave them as they are.\nconst results = {};\ntotalPrice([1, 2]).then((t) => { results.total = t; });\ntotalPrice([]).then((t) => { results.empty = t; });\nsafeTotal([1, 3]).then((t) => { results.safeGood = t; });\nsafeTotal([1, 99]).then((t) => { results.safeBad = t; });\n',
      tests: [
        holds('t1', 'results.total', 30, 'totalPrice([1, 2]) is 30'),
        holds('t2', 'results.empty', 0, 'totalPrice([]) is 0'),
        holds('t3', 'results.safeGood', 15, 'safeTotal([1, 3]) is 15'),
        holds('t4', 'results.safeBad', -1, 'safeTotal gives -1 when an id is unknown'),
      ],
      solution: 'const prices = { 1: 10, 2: 20, 3: 5 };\n\nfunction getPrice(id) {\n  return new Promise((resolve, reject) => {\n    setTimeout(() => {\n      if (id in prices) {\n        resolve(prices[id]);\n      } else {\n        reject(new Error("Unknown item " + id));\n      }\n    }, 10);\n  });\n}\n\nasync function totalPrice(ids) {\n  let total = 0;\n  for (const id of ids) {\n    const price = await getPrice(id);\n    total = total + price;\n  }\n  return total;\n}\n\nasync function safeTotal(ids) {\n  try {\n    return await totalPrice(ids);\n  } catch (error) {\n    return -1;\n  }\n}\n\nconst results = {};\ntotalPrice([1, 2]).then((t) => { results.total = t; });\ntotalPrice([]).then((t) => { results.empty = t; });\nsafeTotal([1, 3]).then((t) => { results.safeGood = t; });\nsafeTotal([1, 99]).then((t) => { results.safeBad = t; });',
      solutionAfterAttempts: 3,
    },
  ],
  masteryRequires: ['async-await-check', 'async-totals'],
};

/** JavaScript & TypeScript Deep Dive lessons, keyed by topic id. */
export const jsAsyncLessons: Record<TopicId, Lesson> = {
  'js.callbacks': callbacks,
  'js.event-loop': eventLoop,
  'js.promises': promises,
  'js.micro-macro': microMacro,
  'js.async-await': asyncAwait,
};
