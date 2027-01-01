import type { Lesson } from '../types';
import { printsLine } from './fund-kit';

/**
 * Programming Fundamentals, part 2: controlling the flow of a program.
 * Loops, lexical scope, closures and recursion.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). Each
 * lesson only uses ideas from its own topic and its prerequisites; `npm test`
 * checks this, and runs every trace, lab and "what does this print?" question.
 */

/* ================================================================== */
/* fund.loops                                                          */
/* ================================================================== */

export const loops: Lesson = {
  estimatedMinutes: 30,
  objectives: [
    { id: 'o1', text: 'Write a `for` loop that repeats an exact number of times.' },
    { id: 'o2', text: 'Use a `while` loop when you do not know in advance how many rounds you need.' },
    { id: 'o3', text: 'Go through each letter of a piece of text with `for ... of`.' },
    { id: 'o4', text: 'Spot an off-by-one mistake and a loop that never ends.' },
  ],
  newTerms: [
    { term: 'loop', plain: 'Code that repeats a block of instructions, again and again, until a condition says stop.' },
    { term: 'iteration', plain: 'One trip through the body of a loop. A loop that runs 3 times has 3 iterations.' },
    { term: 'counter', plain: 'A variable that keeps track of which round the loop is on, often called `i`.' },
    { term: 'infinite loop', plain: 'A loop whose condition never becomes false, so it never stops by itself.' },
    { term: 'off-by-one', plain: 'A mistake where a loop runs one time too many or one time too few.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A loop is like running laps',
      intro: 'A coach says: "Run 4 laps." You do not need 4 separate instructions. You repeat one instruction and count. A [[loop]] works the same way.',
      pairs: [
        { icon: '🏃', everyday: 'Running one lap of the track', idea: 'The body of the loop: the code inside `{ }` that repeats' },
        { icon: '✋', everyday: 'Counting laps on your fingers', idea: 'The [[counter]] variable, usually called `i`' },
        { icon: '🏁', everyday: 'The rule "stop after lap 4"', idea: 'The condition, such as `i <= 4`. It is checked before every lap' },
        { icon: '🍲', everyday: 'Stirring soup until it boils', idea: 'A `while` loop: repeat until something changes, not a fixed number of times' },
      ],
      limits: 'A runner gets tired and stops anyway. A loop never gets tired. If its condition never becomes false, it keeps going forever.',
    },
    {
      kind: 'text',
      heading: 'Why loops exist',
      body: 'Say you want to print the numbers 1 to 100. You could write `console.log` 100 times. That is slow to write and easy to get wrong.\n\nA loop lets you write the instruction **once** and tell JavaScript how many times to repeat it. Each trip through the loop is called an [[iteration]].',
    },
    {
      kind: 'code',
      heading: 'The shape of a for loop',
      language: 'js',
      code: '//   start       keep going while   after each round\nfor (let i = 1; i <= 3;            i++) {\n  console.log("Lap " + i);\n}\n// Lap 1\n// Lap 2\n// Lap 3',
      caption: 'A `for` loop has three parts in its brackets, separated by semicolons: where the counter starts, when to keep going, and how to change the counter. The name `i` is only a habit. Any name works.',
    },
    {
      kind: 'text',
      heading: 'How a for loop runs',
      body: '1. The start part runs **once**: `let i = 1`.\n2. The condition is checked: is `i <= 3`? If it is `false`, the loop ends.\n3. If it is `true`, the body runs.\n4. The last part runs: `i++` adds one to `i`.\n5. Go back to step 2.\n\nThe condition is checked **before** every round. That includes the very first round.',
    },
    {
      kind: 'trace',
      heading: 'Adding up 1 + 2 + 3',
      intro: 'Watch `i` and `total` change on every round. Notice the check on line 2 before each round.',
      code: 'let total = 0;\nfor (let i = 1; i <= 3; i++) {\n  total = total + i;\n}\nconsole.log(total);',
      steps: [
        { line: 1, say: 'Start the total at 0.', vars: { total: '0' } },
        { line: 2, say: 'The loop starts: `i` is 1. Is 1 <= 3? Yes, so the body runs.', vars: { total: '0', i: '1' } },
        { line: 3, say: 'Add `i` to the total: 0 + 1 = 1.', vars: { total: '1', i: '1' } },
        { line: 2, say: '`i++` makes `i` 2. Is 2 <= 3? Yes, so run the body again.', vars: { total: '1', i: '2' } },
        { line: 3, say: '1 + 2 = 3.', vars: { total: '3', i: '2' } },
        { line: 2, say: '`i` becomes 3. Is 3 <= 3? Yes, one more round.', vars: { total: '3', i: '3' } },
        { line: 3, say: '3 + 3 = 6.', vars: { total: '6', i: '3' } },
        { line: 2, say: '`i` becomes 4. Is 4 <= 3? No. The loop ends. `i` only existed inside the loop, so it is gone now.', vars: { total: '6' } },
        { line: 5, say: 'Print the total.', vars: { total: '6' }, out: '6' },
      ],
    },
    {
      kind: 'trace',
      heading: 'Building a text, piece by piece',
      intro: 'A loop can also make a text longer on every round. Start with an empty text, and add to it.',
      code: 'let stars = "";\nfor (let i = 1; i <= 3; i++) {\n  stars = stars + "*";\n}\nconsole.log(stars);',
      steps: [
        { line: 1, say: 'Two quotes with nothing between them: an empty text.', vars: { stars: '""' } },
        { line: 2, say: '`i` is 1. Is 1 <= 3? Yes.', vars: { stars: '""', i: '1' } },
        { line: 3, say: 'Take the old text, join a star to its end, and store the longer text.', vars: { stars: '"*"', i: '1' } },
        { line: 2, say: '`i` is 2. Is 2 <= 3? Yes.', vars: { stars: '"*"', i: '2' } },
        { line: 3, say: 'One more star.', vars: { stars: '"**"', i: '2' } },
        { line: 2, say: '`i` is 3. Is 3 <= 3? Yes.', vars: { stars: '"**"', i: '3' } },
        { line: 3, say: 'And another one.', vars: { stars: '"***"', i: '3' } },
        { line: 2, say: '`i` is 4. Is 4 <= 3? No. The loop ends.', vars: { stars: '"***"' } },
        { line: 5, say: 'Print the finished text. This line stands after the loop, so it runs only once.', vars: { stars: '"***"' }, out: '***' },
      ],
    },
    {
      kind: 'text',
      heading: 'while: repeat until something changes',
      body: 'Sometimes you do not know how many rounds you need. A `while` loop only has a condition. It repeats **while** the condition is true.\n\nThe body must change something the condition depends on. Otherwise the condition stays true forever.',
    },
    {
      kind: 'code',
      heading: 'Doubling until we pass 100',
      language: 'js',
      code: 'let coins = 1;\nwhile (coins < 100) {\n  coins = coins * 2;   // 2, 4, 8, ... 128\n}\nconsole.log(coins);    // 128',
      caption: 'Nobody told the loop to run 7 times. It stops as soon as `coins < 100` is false. That happens when coins reaches 128.',
    },
    {
      kind: 'text',
      heading: 'for ... of: each letter in a piece of text',
      body: '`for ... of` gives you each item of something, one at a time, without a counter. With text, each item is one letter:\n\n`for (const letter of "cat") { console.log(letter); }` prints c, then a, then t.\n\nYou can use `const` here, because each round gets a brand new `letter`.',
    },
    {
      kind: 'text',
      heading: 'Leaving early, or skipping a round',
      body: '- `break` stops the whole loop at once. The program carries on after the loop.\n- `continue` skips the rest of **this** round and jumps to the next one.\n\nBoth are usually inside an `if`, so they only happen in some rounds.',
    },
    {
      kind: 'code',
      heading: 'break and continue',
      language: 'js',
      code: 'for (let i = 1; i <= 6; i++) {\n  if (i === 2) {\n    continue;      // skip 2, go on with 3\n  }\n  if (i === 5) {\n    break;         // stop the loop completely\n  }\n  console.log(i);  // prints 1, 3, 4\n}',
      caption: 'Round 2 is skipped by `continue`. In round 5, `break` ends the loop, so 5 and 6 are never printed.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Loops that never end',
      body: 'If the condition never becomes false, you have an [[infinite loop]]. The program stops responding. In the code lab, Code Odyssey stops your code after 2 seconds, so nothing breaks. You can change that limit in Settings.\n\nThe usual cause: the body of a `while` never changes the variable in its condition.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Count the rounds: < or <=?',
      body: '`for (let i = 0; i < 5; i++)` runs 5 times, with `i` going 0, 1, 2, 3, 4. `for (let i = 1; i <= 5; i++)` also runs 5 times, with 1 to 5.\n\nMixing these up gives an [[off-by-one]] mistake. Check the first and the last value of `i` by hand.',
    },
    {
      kind: 'summary',
      points: [
        'A loop repeats a block of code. Each round is one iteration.',
        'A `for` loop has a start, a condition and a step. The condition is checked before every round.',
        'Use `while` when you do not know how many rounds you need. Make sure the body changes the condition.',
        '`for ... of` gives you each letter of a piece of text in turn.',
        '`break` ends the loop. `continue` skips to the next round.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Using `<=` when you meant `<` (or the other way round).', why: 'The loop runs one time too many or too few. This is the off-by-one mistake.', fix: 'Write down the first and last value of the counter. Then count the rounds.' },
    { mistake: 'A `while` loop that never changes the variable in its condition.', why: 'The condition stays true, so the loop never ends and the program stops responding.', fix: 'Make sure every round moves the condition closer to false.' },
    { mistake: 'Writing `for (const i = 0; i < 3; i++)`.', why: '`i++` tries to change a `const`. The first round runs, then the program stops with a TypeError.', fix: 'Use `let` for a counter that changes. `const` is fine in `for ... of`.' },
    { mistake: 'Using the counter after the loop has ended.', why: 'A counter made with `let` in the loop brackets only exists inside the loop. Outside it, you get a ReferenceError.', fix: 'If you need a value after the loop, store it in a variable made before the loop.' },
  ],
  realWorld: [
    'A game redraws the screen about 60 times a second, in a loop that runs until you quit.',
    'An email app sends the same newsletter to each person who signed up, one at a time.',
    'A download that fails is often retried a few times in a loop before the app gives up.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'first-loop',
      title: 'Your First Loops',
      brief: 'A warm-up. Change a loop that works. Then write a second one that looks almost the same.',
      difficulty: 1,
      xp: 50,
      hints: [
        'For 5 laps, change one number: the 3 in `i <= 3`.',
        'The second loop starts with `let i = 2` and goes on while `i <= 6`.',
        'Its last part is `i += 2`, which adds 2 instead of 1. Inside, write `console.log(i);`.',
      ],
      starterCode: '// 1. This loop prints 3 laps. Run it. Then change it, so that it prints 5 laps.\nfor (let i = 1; i <= 3; i++) {\n  console.log("Lap " + i);\n}\n\n// 2. Write a loop that prints the numbers 2, 4 and 6.\n//    Start at 2 and add 2 after each round: i += 2\n',
      tests: [
        { id: 't1', description: 'The first loop prints Lap 1 to Lap 5', assert: '(() => { const laps = $printed.filter((x) => x.startsWith("Lap ")); if (laps.length !== 5) throw new Error("It printed " + laps.length + " laps."); return laps.join() === "Lap 1,Lap 2,Lap 3,Lap 4,Lap 5"; })()' },
        printsLine('t2', 6, '2', 'After the laps comes 2'),
        printsLine('t3', 7, '4', 'Then comes 4'),
        { id: 't4', description: 'Then comes 6, and nothing after it', assert: '(() => { if ($printed.length < 8) throw new Error("The program printed only " + $printed.length + " lines."); if ($printed.length > 8) throw new Error("The program printed " + $printed.length + " lines. It should be 8."); return $printed[7] === "6"; })()' },
      ],
      solution: 'for (let i = 1; i <= 5; i++) {\n  console.log("Lap " + i);\n}\n\nfor (let i = 2; i <= 6; i += 2) {\n  console.log(i);\n}',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'loops-check',
      title: 'Round and Round',
      brief: 'Follow each loop round by round and predict what it prints.',
      difficulty: 2,
      xp: 80,
      passThreshold: 0.8,
      hints: ['Write down the value of the counter at the start of each round.', 'The condition is checked before every round, including the first.'],
      questions: [
        {
          id: 'q1', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'let total = 0;\nfor (let i = 1; i <= 4; i++) {\n  total = total + i;\n}\nconsole.log(total);',
          accept: ['10'],
          explanation: '`i` takes the values 1, 2, 3 and 4. 1 + 2 + 3 + 4 = 10.',
        },
        {
          id: 'q2', type: 'choice', style: 'predict-output',
          prompt: 'How many times is "Hi" printed?',
          code: 'for (let i = 0; i < 3; i++) {\n  console.log("Hi");\n}',
          options: [
            { id: 'a', text: '2', feedback: 'Count the values of `i`: 0, 1 and 2. That is three rounds.' },
            { id: 'b', text: '3' },
            { id: 'c', text: '4', feedback: 'When `i` is 3, `3 < 3` is false, so there is no fourth round.' },
          ],
          correct: ['b'],
          explanation: '`i` is 0, 1 and 2. Starting at 0 with `<` gives exactly 3 rounds.',
        },
        {
          id: 'q3', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'let n = 1;\nwhile (n < 20) {\n  n = n * 3;\n}\nconsole.log(n);',
          accept: ['27'],
          explanation: '`n` goes 1, 3, 9, 27. Is 27 < 20? No, so the loop stops and 27 is printed.',
        },
        {
          id: 'q4', type: 'choice', style: 'code-reading',
          prompt: 'This program never stops. Why?',
          code: 'let i = 0;\nwhile (i < 5) {\n  console.log(i);\n}',
          options: [
            { id: 'a', text: '`i` never changes, so `i < 5` is always true.' },
            { id: 'b', text: 'A `while` loop cannot use `<`.', feedback: 'Any condition works in a `while` loop.' },
            { id: 'c', text: '`console.log` stops loops from ending.', feedback: 'Printing does not affect the condition.' },
          ],
          correct: ['a'],
          explanation: 'Nothing in the body changes `i`. Add `i++` inside the loop so it eventually reaches 5.',
        },
        {
          id: 'q5', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? Type each printed line, with a space between them.',
          code: 'for (let i = 1; i <= 10; i++) {\n  if (i === 4) {\n    break;\n  }\n  console.log(i);\n}',
          accept: ['1 2 3', '1, 2, 3', '123'],
          explanation: 'Rounds 1, 2 and 3 print. In round 4, `break` ends the loop before `console.log` runs.',
        },
        {
          id: 'q6', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'let count = 0;\nfor (const letter of "banana") {\n  if (letter === "a") {\n    count++;\n  }\n}\nconsole.log(count);',
          accept: ['3'],
          explanation: '`for ... of` visits b, a, n, a, n, a. Three of them are "a".',
        },
      ],
    },
    {
      kind: 'code',
      id: 'countdown',
      title: 'Countdown',
      brief: 'Use a loop to build the text "5 4 3 2 1 Go!" in a variable called `countdown`.',
      difficulty: 2,
      xp: 100,
      hints: [
        'Start the counter at 5 and keep going while it is at least 1: `i >= 1`.',
        'Count down with `i--`, which takes one away each round.',
        'Each round, add the number and a space: `countdown = countdown + i + " ";`. Add "Go!" after the loop.',
      ],
      starterCode: '// 1. countdown starts as empty text.\nlet countdown = "";\n\n// 2. Write a for loop that counts down from 5 to 1.\n// 3. Each round, add the number and a space to countdown.\n// 4. After the loop, add "Go!" to the end.\n\nconsole.log(countdown); // should print: 5 4 3 2 1 Go!\n',
      tests: [
        { id: 't1', description: 'countdown is exactly "5 4 3 2 1 Go!"', assert: 'countdown === "5 4 3 2 1 Go!"' },
        { id: 't2', description: 'It starts with 5', assert: 'countdown.startsWith("5")' },
        { id: 't3', description: 'It ends with "Go!"', assert: 'countdown.endsWith("Go!")' },
      ],
      solution: 'let countdown = "";\nfor (let i = 5; i >= 1; i--) {\n  countdown = countdown + i + " ";\n}\ncountdown = countdown + "Go!";\nconsole.log(countdown);',
      solutionAfterAttempts: 3,
    },
  ],
  masteryRequires: ['loops-check', 'countdown'],
};

/* ================================================================== */
/* fund.scope                                                          */
/* ================================================================== */

export const scope: Lesson = {
  estimatedMinutes: 30,
  objectives: [
    { id: 'o1', text: 'Say where a name made with `let` or `const` can be used.' },
    { id: 'o2', text: 'Follow how JavaScript searches for a name, from the inside out.' },
    { id: 'o3', text: 'Predict what happens when an inner name hides an outer one.' },
    { id: 'o4', text: 'Explain why `var` behaves differently inside blocks.' },
  ],
  newTerms: [
    { term: 'global', plain: 'Made outside every function and block. Every part of the program can use a global name.' },
    { term: 'block scope', plain: 'A name made with `let` or `const` inside `{ }` only exists inside those curly brackets.' },
    { term: 'scope chain', plain: 'The order JavaScript searches for a name: the current block, then the one around it, out to the global level.' },
    { term: 'shadowing', plain: 'When an inner name is the same as an outer one. Inside, the inner one hides the outer one.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Rooms inside a house',
      intro: 'You met [[scope]] in the Functions lesson: names made inside a function stay inside. Here is the full picture, using a house.',
      pairs: [
        { icon: '🏠', everyday: 'The whole house', idea: 'The [[global]] level: names made outside everything' },
        { icon: '🚪', everyday: 'A room in the house', idea: 'A function: names made inside it stay in the room' },
        { icon: '🗄️', everyday: 'A cupboard inside the room', idea: 'A block, such as the `{ }` of an `if` or a loop' },
        { icon: '🔑', everyday: 'Looking for keys: cupboard first, then the room, then the house', idea: 'The [[scope chain]]: JavaScript searches from the inside out' },
        { icon: '👯', everyday: 'Two people called Sam: "Sam" means the one in your room', idea: '[[shadowing]]: the nearest name wins' },
      ],
      limits: 'In a real house you can walk into any room. In code, the outside can never look into an inner block. Searching only goes outwards.',
    },
    {
      kind: 'text',
      heading: 'Three levels',
      body: '- **Global:** made outside every function and block. Usable everywhere.\n- **Function:** made inside a function, including its parameters. Usable only inside that function.\n- **Block:** made with `let` or `const` inside any `{ }`, such as an `if` or a loop. Usable only inside that block.\n\nThe last one is called [[block scope]]. Each `{ }` is a new, smaller room.',
    },
    {
      kind: 'code',
      heading: 'All three levels at once',
      language: 'js',
      code: 'const greeting = "Hello";             // global\n\nfunction greet(name) {                // name: inside greet only\n  const message = greeting + ", " + name;\n  if (name === "Ada") {\n    const extra = "!";                // only inside this if\n    return message + extra;\n  }\n  return message;                     // extra does not exist here\n}\n\nconsole.log(greet("Ada"));            // Hello, Ada!\nconsole.log(greet("Bo"));             // Hello, Bo',
      caption: '`greet` can use `greeting` from outside. The `if` block can use `message` from the function around it. Nothing outside can see `extra`.',
    },
    {
      kind: 'text',
      heading: 'How JavaScript finds a name',
      body: 'When code uses a name, JavaScript looks in the current block first. If the name is not there, it looks in the block around it. It keeps going outwards to the global level.\n\n"Around" means where the function is **written**. Where it is called from makes no difference.\n\nIf the name is nowhere, the program stops with a ReferenceError. JavaScript never looks **inwards**. That is why the outside cannot see names inside a function.',
    },
    { kind: 'diagram', diagramId: 'scope-chain', caption: 'Click a name in the innermost box. JavaScript searches the current box first, then each box around it.' },
    {
      kind: 'trace',
      heading: 'Two variables with the same name',
      intro: 'There are two different variables called `colour` here. Watch which one each line uses.',
      code: 'const colour = "red";\nfunction paint() {\n  const colour = "blue";\n  console.log(colour);\n}\npaint();\nconsole.log(colour);',
      steps: [
        { line: 1, say: 'A global `colour` is made: "red".', vars: { colour: '"red"' } },
        { line: 2, say: 'JavaScript learns the function. Nothing inside it runs yet.', vars: { colour: '"red"' } },
        { line: 6, say: 'Call `paint`. Its body starts to run.', vars: { colour: '"red"' } },
        { line: 3, say: 'A **second** `colour` is made, inside `paint`. It hides the global one while we are in here.', vars: { 'colour (global)': '"red"', 'colour (inside paint)': '"blue"' } },
        { line: 4, say: 'Which `colour`? Search starts inside `paint` and finds "blue" at once.', vars: { 'colour (global)': '"red"', 'colour (inside paint)': '"blue"' }, out: 'blue' },
        { line: 7, say: 'The call is over, so the inner `colour` is gone. Out here, the only `colour` is the global one.', vars: { colour: '"red"' }, out: 'red' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Shadowing by accident',
      body: 'Writing `let total = 0` inside a function makes a **new** `total`. It does not change the `total` outside. If you meant to change the outer one, leave out `let`: write `total = 0`.',
    },
    {
      kind: 'text',
      heading: 'A name exists from its line downwards',
      body: 'You cannot use a `let` or `const` name before the line that makes it. Even in the same block, this stops the program:\n\n`console.log(score);` then `let score = 5;` gives **ReferenceError: Cannot access \'score\' before initialization**.\n\nThe fix is simple: make names before you use them.',
    },
    {
      kind: 'text',
      heading: 'var ignores blocks',
      body: 'The old keyword `var` does not respect blocks. A `var` made inside an `if` or a loop can still be used after the closing `}`. It only stays inside **functions**.\n\nThat surprises people, and it causes bugs. This is one reason modern code uses `let` and `const` instead.',
    },
    {
      kind: 'code',
      heading: 'let stays in the block; var leaks out',
      language: 'js',
      code: 'if (true) {\n  var leaky = "I escaped";\n  let tidy = "I stay inside";\n}\nconsole.log(leaky);   // I escaped\nconsole.log(tidy);    // ReferenceError: tidy is not defined',
      caption: 'The `var` is still there after the block. The `let` is gone.',
    },
    {
      kind: 'summary',
      points: [
        'Every `{ }` makes a new, smaller area for names made with `let` and `const`.',
        'JavaScript searches for a name from the inside out, and never looks inwards.',
        'An inner name with the same spelling hides the outer one. This is shadowing.',
        'Use a `let` or `const` name only after its line.',
        '`var` ignores blocks and only stays inside functions. Prefer `let` and `const`.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Adding `let` when you meant to change an outer variable.', why: '`let` makes a new variable that hides the outer one. The outer one never changes.', fix: 'To change an existing variable, write `name = value` with no `let`.' },
    { mistake: 'Using a loop counter after the loop.', why: 'A `let` made in the loop brackets only exists inside the loop.', fix: 'Make a variable before the loop and store the value you need in it.' },
    { mistake: 'Giving inner and outer variables the same name.', why: 'It works, but readers mix them up, and so do you.', fix: 'Use clear, different names unless the hiding is on purpose.' },
    { mistake: 'Using `var` inside a block and expecting it to stay there.', why: '`var` ignores blocks, so the name leaks out and can clash with others.', fix: 'Use `let` or `const`.' },
  ],
  realWorld: [
    'Large programs have thousands of names. Scope keeps each name in its own small area, so two parts of a program can both use `total` safely.',
    'When a value is unexpectedly `undefined` or unchanged, an accidental second variable with the same name is a common cause.',
    'Style rules in many companies ban `var` because of the way it leaks out of blocks.',
  ],
  activities: [
    {
      kind: 'quiz',
      id: 'scope-chain-check',
      title: 'Which Name Wins?',
      brief: 'Work out which variable each line uses, and whether it can be seen at all.',
      difficulty: 3,
      xp: 90,
      passThreshold: 0.8,
      hints: ['Start where the name is used, then look outwards, one `{ }` at a time.', '`let` and `const` stay inside their block. `var` only stays inside functions.'],
      questions: [
        {
          id: 'q1', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'const level = 1;\nfunction play() {\n  const level = 2;\n  return level;\n}\nconsole.log(play() + level);',
          accept: ['3'],
          explanation: '`play()` returns its own `level`, which is 2. Outside, `level` is the global 1. 2 + 1 = 3.',
        },
        {
          id: 'q2', type: 'choice', style: 'predict-output',
          prompt: 'What happens?',
          code: 'if (true) {\n  const secret = 42;\n}\nconsole.log(secret);',
          options: [
            { id: 'a', text: 'It prints 42', feedback: '`const` stays inside the block it was made in.' },
            { id: 'b', text: 'It prints undefined', feedback: 'Outside the block there is no `secret` at all, not even an empty one.' },
            { id: 'c', text: 'ReferenceError: secret is not defined' },
          ],
          correct: ['c'],
          explanation: '`secret` only exists inside the `if` block. Outside, JavaScript cannot find it.',
        },
        {
          id: 'q3', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'let count = 0;\nfunction add() {\n  let count = 10;\n  count = count + 1;\n}\nadd();\nconsole.log(count);',
          accept: ['0'],
          explanation: 'The `let` inside `add` makes a new `count`. Only that one changes. The outer `count` stays 0.',
        },
        {
          id: 'q4', type: 'choice', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'if (true) {\n  var note = "hi";\n}\nconsole.log(note);',
          options: [
            { id: 'a', text: 'hi' },
            { id: 'b', text: 'ReferenceError: note is not defined', feedback: 'That is what `let` would do. `var` ignores blocks.' },
            { id: 'c', text: 'undefined', feedback: 'The line inside the block did run, so `note` holds "hi".' },
          ],
          correct: ['a'],
          explanation: '`var` only stays inside functions, not blocks. So `note` is still there after the `if`.',
        },
        {
          id: 'q5', type: 'choice', style: 'predict-output',
          prompt: 'What happens?',
          code: 'console.log(score);\nlet score = 5;',
          options: [
            { id: 'a', text: 'It prints 5', feedback: 'Line 1 runs before line 2 has made `score`.' },
            { id: 'b', text: 'It prints undefined', feedback: 'That is what an old `var` would give. A `let` cannot be used before its line.' },
            { id: 'c', text: 'ReferenceError: Cannot access \'score\' before initialization' },
          ],
          correct: ['c'],
          explanation: 'A `let` or `const` name cannot be used before the line that makes it.',
        },
        {
          id: 'q6', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'const name = "outer";\nfunction a() {\n  return name;\n}\nfunction b() {\n  const name = "inner";\n  return a();\n}\nconsole.log(b());',
          accept: ['outer'],
          explanation: '`a` was written outside `b`, so it searches its own body, then the global level. Where it is called from does not matter.',
        },
      ],
    },
    {
      kind: 'debug',
      id: 'score-stays-zero',
      title: 'The Score That Never Goes Up',
      brief: 'Players report that their score is always 0. Read the ticket and the evidence, then fix `addPoints`.',
      difficulty: 2,
      xp: 120,
      hints: [
        'How many different variables called `score` are there?',
        'Inside `addPoints`, which `score` does the line `score = score + points` change?',
        'Remove the `let score = 0;` inside the function, so it uses the outer score.',
      ],
      ticket: {
        title: 'GAME-17: Score stays at 0 no matter what',
        reporter: 'Player support',
        severity: 'medium',
        body: 'Players collect coins, and the "+5" message appears each time. But the score at the top of the screen always shows 0.',
      },
      evidence: [
        { label: 'What was printed during one game', content: 'Collected a coin: addPoints(5) returned 5\nCollected a coin: addPoints(5) returned 5\nScore shown on screen: 0' },
      ],
      buggyCode: 'let score = 0;\n\nfunction addPoints(points) {\n  let score = 0;\n  score = score + points;\n  return score;\n}\n',
      tests: [
        { id: 't1', description: 'Two coins of 5 make the score 10', assert: '(() => { score = 0; addPoints(5); addPoints(5); return score === 10; })()' },
        { id: 't2', description: 'addPoints gives back the new total', assert: '(() => { score = 3; return addPoints(4) === 7; })()' },
        { id: 't3', description: 'Adding 0 leaves the score unchanged', assert: '(() => { score = 8; addPoints(0); return score === 8; })()' },
      ],
      rootCause: '`let score = 0;` inside `addPoints` made a **second** variable called `score`. It hid the outer one: that is shadowing.\n\nEach call started a fresh inner score at 0, added the points and returned it. The outer `score`, the one on screen, never changed. Removing the inner `let` makes the function use the outer score.',
      solution: 'let score = 0;\n\nfunction addPoints(points) {\n  score = score + points;\n  return score;\n}\n',
      solutionAfterAttempts: 3,
    },
  ],
  masteryRequires: ['scope-chain-check', 'score-stays-zero'],
};

/* ================================================================== */
/* fund.closures                                                        */
/* ================================================================== */

export const closures: Lesson = {
  estimatedMinutes: 35,
  objectives: [
    { id: 'o1', text: 'Explain how an inner function keeps using variables after its outer function has finished.' },
    { id: 'o2', text: 'Predict that each call to an outer function makes a separate set of variables.' },
    { id: 'o3', text: 'Use a closure to keep a value private.' },
    { id: 'o4', text: 'Write a function that makes and returns other functions.' },
  ],
  newTerms: [
    { term: 'closure', plain: 'A function together with the variables around it that it remembers. It can keep using them later.' },
    { term: 'outer function', plain: 'A function that has another function written inside it.' },
    { term: 'private', plain: 'Hidden. Only the code inside a function can reach a private variable.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A backpack of variables',
      intro: 'When a function is made inside another function, it packs a backpack. The backpack holds the variables around it. That function plus its backpack is a [[closure]].',
      pairs: [
        { icon: '🎒', everyday: 'The backpack', idea: 'The remembered variables from the [[outer function]]' },
        { icon: '🏫', everyday: 'Leaving school at the end of the day', idea: 'The outer function finishing and returning' },
        { icon: '✏️', everyday: 'Still using the pencil from your backpack at home', idea: 'The inner function still reading and changing those variables later' },
        { icon: '👫', everyday: 'Two pupils, two separate backpacks', idea: 'Each call to the outer function makes a new, separate set of variables' },
      ],
      limits: 'A backpack holds copies of things. A closure holds the variables themselves. If the variable changes, the closure sees the new value.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'This one takes time',
      body: 'Closures are hard for nearly everybody at first. Read the lesson, try the walk-through, and come back tomorrow if it does not click. You can build a lot of programs before you need them.',
    },
    {
      kind: 'code',
      heading: 'First: a function is a value',
      language: 'js',
      code: 'const greet = () => "Hi!";\n\nconst sameGreet = greet;     // no brackets: the function itself\nconst text = greet();        // brackets: run it, and keep the result\n\nconsole.log(sameGreet());    // Hi!\nconsole.log(text);           // Hi!',
      caption: '`() => "Hi!"` is an arrow function. Its empty brackets mean: no input. You can store a function in a variable, like a number or a text. The brackets make the difference between "the machine" and "what the machine makes".',
    },
    {
      kind: 'text',
      heading: 'A function can return a function',
      body: 'So a function can also make another function inside it and return it. Normally, a function\'s variables vanish when it finishes.\n\nBut if an inner function still uses them, JavaScript keeps them alive. The inner function can read and change them, every time it is called.',
    },
    {
      kind: 'code',
      heading: 'A counter that remembers',
      language: 'js',
      code: 'function makeCounter() {\n  let count = 0;              // will be remembered\n  return function () {\n    count = count + 1;\n    return count;\n  };\n}\n\nconst next = makeCounter();   // makeCounter is finished now...\nconsole.log(next());          // 1  ...but count lives on\nconsole.log(next());          // 2\nconsole.log(next());          // 3',
      caption: '`return function () { ... }` hands back a function without a name. It gets its name outside: `next`. `makeCounter` is finished, but `next` still has `count` in its backpack, and keeps adding to it.',
    },
    {
      kind: 'trace',
      heading: 'Two counters, two backpacks',
      intro: '`() => { ... }` in line 3 is the same as `function () { ... }`, only shorter. Each call to `makeCounter` makes a brand new `count`. Watch `a` and `b` keep separate totals.',
      code: 'function makeCounter() {\n  let count = 0;\n  return () => {\n    count++;\n    return count;\n  };\n}\nconst a = makeCounter();\nconst b = makeCounter();\nconsole.log(a());\nconsole.log(a());\nconsole.log(b());',
      steps: [
        { line: 1, say: 'JavaScript learns `makeCounter`. Nothing runs yet.', vars: {} },
        { line: 8, say: 'First call. A new `count` is made, set to 0, and an inner function is returned. That function is now `a`. Its backpack holds this `count`.', vars: { 'a': 'a function', "a's count": '0' } },
        { line: 9, say: 'Second call. **Another** new `count`, also 0. The function returned is `b`, with its own backpack.', vars: { 'a': 'a function', "a's count": '0', 'b': 'a function', "b's count": '0' } },
        { line: 10, say: 'Call `a`. It adds one to the `count` in **its** backpack and returns 1.', vars: { 'a': 'a function', "a's count": '1', 'b': 'a function', "b's count": '0' }, out: '1' },
        { line: 11, say: 'Call `a` again. Same backpack, so its count goes to 2.', vars: { 'a': 'a function', "a's count": '2', 'b': 'a function', "b's count": '0' }, out: '2' },
        { line: 12, say: 'Call `b`. Its count was never touched, so it goes from 0 to 1.', vars: { 'a': 'a function', "a's count": '2', 'b': 'a function', "b's count": '1' }, out: '1' },
      ],
    },
    {
      kind: 'text',
      heading: 'Keeping a value private',
      body: 'Nothing outside `makeCounter` can reach `count` directly. You cannot write `count = 100` from outside. The only way to change it is to call the returned function.\n\nThat makes `count` [[private]]. It is a safe way to protect a value from accidental changes.',
    },
    {
      kind: 'code',
      heading: 'A wallet with a private balance',
      language: 'js',
      code: 'function makeWallet(start) {\n  let balance = start;                 // private\n  return {\n    pay: (amount) => {\n      if (amount > balance) {\n        return false;                  // not enough money\n      }\n      balance = balance - amount;\n      return true;\n    },\n    check: () => balance,\n  };\n}\n\nconst wallet = makeWallet(20);\nwallet.pay(5);\nconsole.log(wallet.check());   // 15\nconsole.log(wallet.balance);   // undefined: it is private',
      caption: '`pay` and `check` are properties that hold functions, so you call them with a dot and brackets: `wallet.pay(5)`. Both share one backpack. Only `pay` can lower the balance, and it refuses to go below zero.',
    },
    {
      kind: 'text',
      heading: 'Functions that make functions',
      body: 'Closures let you build ready-made, customised functions:\n\n`function makeMultiplier(n) { return (x) => x * n; }`\n\n`const double = makeMultiplier(2);` remembers `n` as 2. `const triple = makeMultiplier(3);` remembers 3. Now `double(5)` is 10 and `triple(5)` is 15.',
    },
    {
      kind: 'callout',
      tone: 'insight',
      title: 'A closure keeps the variable, not a copy',
      body: 'A closure does not take a snapshot. It keeps a link to the variable itself.\n\nThis matters in loops. With `let`, each round of a loop makes a fresh counter, so a function made in that round remembers its own value. With `var`, all rounds share **one** variable. Every function made in the loop sees its final value.',
    },
    {
      kind: 'code',
      heading: 'let and var in a loop',
      language: 'js',
      code: 'let saved;\nfor (let i = 0; i < 3; i++) {\n  if (i === 0) {\n    saved = () => i;    // made in round 0\n  }\n}\nconsole.log(saved());   // 0: round 0 had its own i\n\n// With var instead of let, the same code prints 3:\n// there is only one i, and the loop left it at 3.',
      caption: 'Prefer `let` for loop counters. It gives each round its own variable.',
    },
    {
      kind: 'summary',
      points: [
        'A function made inside another function remembers the variables around it. That is a closure.',
        'The variables stay alive after the outer function finishes, for as long as the inner function exists.',
        'Each call to the outer function makes a new, separate set of variables.',
        'Closures can keep a value private: only the returned functions can reach it.',
        'A closure keeps the variable itself, not a copy, so it always sees the latest value.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Expecting two counters made by the same function to share a total.', why: 'Each call to the outer function makes a fresh set of variables.', fix: 'Make one counter and pass it to everyone who needs it.' },
    { mistake: 'Returning the result of the inner function instead of the function: `return inner();`.', why: 'That runs it once and returns a number. There is nothing left to call later.', fix: 'Return the function itself, without brackets: `return inner;`.' },
    { mistake: 'Making functions in a `var` loop and expecting each to remember its own round.', why: 'A `var` counter is one shared variable. Every function sees its last value.', fix: 'Use `let` for the counter.' },
    { mistake: 'Trying to read a private variable from outside: `wallet.balance`.', why: 'It lives only in the closure. The object does not have that property.', fix: 'Add a function that returns it, such as `check()`.' },
  ],
  realWorld: [
    'Buttons on a web page often run a small function later, when clicked. Closures let that function remember which item the button belongs to.',
    'Code libraries use closures to hide their inner workings, so other code cannot break them by accident.',
    'Settings like a tax rate or a language can be "baked in" once: `const formatPrice = makeFormatter("EUR");`.',
  ],
  activities: [
    {
      kind: 'quiz',
      id: 'closures-check',
      title: 'What Is in the Backpack?',
      brief: 'Predict what functions that remember their surroundings will return.',
      difficulty: 3,
      xp: 90,
      passThreshold: 0.8,
      hints: ['Each call to the outer function packs a new backpack.', 'The inner function sees the variable itself, so it sees the latest value.'],
      questions: [
        {
          id: 'q1', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'function makeCounter() {\n  let count = 0;\n  return () => {\n    count++;\n    return count;\n  };\n}\nconst c = makeCounter();\nc();\nc();\nconsole.log(c());',
          accept: ['3'],
          explanation: '`c` is called three times. Its `count` goes 1, 2, 3. Only the last result is printed.',
        },
        {
          id: 'q2', type: 'choice', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'function makeCounter() {\n  let count = 0;\n  return () => {\n    count++;\n    return count;\n  };\n}\nconst a = makeCounter();\nconst b = makeCounter();\na();\na();\nconsole.log(b());',
          options: [
            { id: 'a', text: '1' },
            { id: 'b', text: '3', feedback: '`a` and `b` have separate counts. `b` has not been called before.' },
            { id: 'c', text: '0', feedback: 'Calling `b` adds one before returning.' },
          ],
          correct: ['a'],
          explanation: 'Each `makeCounter()` call makes its own `count`. This is the first call to `b`.',
        },
        {
          id: 'q3', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'function makeMultiplier(n) {\n  return (x) => x * n;\n}\nconst triple = makeMultiplier(3);\nconsole.log(triple(4));',
          accept: ['12'],
          explanation: '`triple` remembers `n` as 3. `triple(4)` is 4 × 3 = 12.',
        },
        {
          id: 'q4', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'let rate = 2;\nfunction makeCalc() {\n  return (x) => x * rate;\n}\nconst calc = makeCalc();\nrate = 10;\nconsole.log(calc(3));',
          accept: ['30'],
          explanation: 'A closure keeps the variable, not a copy. By the time `calc` runs, `rate` is 10, so 3 × 10 = 30.',
        },
        {
          id: 'q5', type: 'choice', style: 'code-reading',
          prompt: 'Why is `pin` private here?',
          code: 'function makeLock(pin) {\n  return (guess) => guess === pin;\n}\nconst lock = makeLock(1234);',
          options: [
            { id: 'a', text: 'Only the returned function can reach `pin`; there is no way to read it from outside.' },
            { id: 'b', text: 'Because it is a number.', feedback: 'Any kind of value can be kept private like this.' },
            { id: 'c', text: 'It is not private: `lock.pin` gives 1234.', feedback: '`lock` is a function with no `pin` property. `lock.pin` is undefined.' },
          ],
          correct: ['a'],
          explanation: 'Outside code can only call `lock(guess)` and get true or false. The pin itself stays hidden.',
        },
      ],
    },
    {
      kind: 'code',
      id: 'make-limiter',
      title: 'Only So Many Tries',
      brief: 'Write `makeLimiter(max)`. It returns a function that gives `true` the first `max` times it is called, then `false` from then on.',
      difficulty: 3,
      xp: 130,
      hints: [
        'Inside `makeLimiter`, make a variable to count the calls: `let used = 0;`.',
        'Return a function. Each time it runs, compare `used` with `max`.',
        'If `used < max`, add one to `used` and return true. Otherwise return false.',
      ],
      starterCode: '// makeLimiter(2) returns a function.\n// That function returns true the first 2 times it is called,\n// and false every time after that.\nfunction makeLimiter(max) {\n  // your code here\n}\n\nconst tryLogin = makeLimiter(2);\nconsole.log(tryLogin()); // true\nconsole.log(tryLogin()); // true\nconsole.log(tryLogin()); // false\n',
      tests: [
        { id: 't1', description: 'makeLimiter gives back a function', assert: "typeof makeLimiter(1) === 'function'" },
        { id: 't2', description: 'With max 2: true, true, then false', assert: '(() => { const f = makeLimiter(2); return f() === true && f() === true && f() === false; })()' },
        { id: 't3', description: 'It keeps saying false after the limit', assert: '(() => { const f = makeLimiter(1); f(); f(); return f() === false; })()' },
        { id: 't4', description: 'Two limiters count separately', assert: '(() => { const a = makeLimiter(1); const b = makeLimiter(1); a(); return b() === true && a() === false; })()' },
        { id: 't5', description: 'With max 0, the first call is already false', assert: 'makeLimiter(0)() === false' },
      ],
      solution: 'function makeLimiter(max) {\n  let used = 0;\n  return () => {\n    if (used < max) {\n      used++;\n      return true;\n    }\n    return false;\n  };\n}',
      solutionAfterAttempts: 3,
    },
  ],
  masteryRequires: ['closures-check', 'make-limiter'],
};

/* ================================================================== */
/* fund.recursion                                                       */
/* ================================================================== */

export const recursion: Lesson = {
  estimatedMinutes: 35,
  objectives: [
    { id: 'o1', text: 'Write a function that calls itself, with a base case that stops it.' },
    { id: 'o2', text: 'Trace the calls going down and the results coming back up.' },
    { id: 'o3', text: 'Explain what happens when the base case is missing.' },
    { id: 'o4', text: 'Choose between a loop and a function that calls itself.' },
  ],
  newTerms: [
    { term: 'recursion', plain: 'When a function solves a problem by calling itself on a smaller piece of the same problem.' },
    { term: 'base case', plain: 'The simplest case, which the function answers directly without calling itself. It is what makes the calls stop.' },
    { term: 'recursive case', plain: 'The case where the function calls itself with a smaller input.' },
    { term: 'call stack', plain: 'JavaScript\'s list of function calls that have started but not finished yet. The newest call is on top.', concept: 'call-stack' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Which row am I in?',
      intro: 'You sit in a dark cinema and want to know your row number. You cannot count the rows. So you ask the person in front of you. This is [[recursion]].',
      pairs: [
        { icon: '🙋', everyday: 'Asking the person in front: "Which row are you in?"', idea: 'The function calling itself with a smaller problem: the [[recursive case]]' },
        { icon: '1️⃣', everyday: 'The front row just knows: "Row 1"', idea: 'The [[base case]]: answered directly, no more asking' },
        { icon: '➕', everyday: 'Each person adds one to the answer they hear, then passes it back', idea: 'Each call uses the smaller answer to build its own' },
        { icon: '⏳', everyday: 'Everyone behind is waiting for an answer', idea: 'The [[call stack]]: calls that have started but not finished' },
      ],
      limits: 'A cinema has a few dozen rows. JavaScript can only keep a limited number of calls waiting, often around ten thousand. Go deeper and the program stops.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'It feels strange at first',
      body: 'Nobody thinks in recursion naturally. Do not try to keep every call in your head. Trust that the smaller call gives the right answer, and only ask what this one call does with it.',
    },
    {
      kind: 'text',
      heading: 'Two parts, every time',
      body: 'A function that calls itself needs two parts:\n\n1. **A base case.** For the smallest input, it returns the answer directly.\n2. **A recursive case.** For anything bigger, it calls itself with a **smaller** input, then uses that answer.\n\nEach call must get closer to the base case. Otherwise the calls never stop.',
    },
    {
      kind: 'code',
      heading: 'Counting down by calling itself',
      language: 'js',
      code: 'function countdown(n) {\n  if (n === 0) {          // base case\n    console.log("Go!");\n    return;              // stop here: nothing to hand back\n  }\n  console.log(n);\n  countdown(n - 1);       // recursive case: a smaller n\n}\n\ncountdown(3);   // 3, 2, 1, Go!',
      caption: 'Each call prints its number, then asks a smaller countdown to do the rest. The call with 0 prints "Go!" and stops.',
    },
    {
      kind: 'trace',
      heading: 'Factorial: down, then back up',
      intro: 'The factorial of 3 is 3 × 2 × 1 = 6. Watch the calls pile up until the base case. Then watch the answers come back.',
      code: 'function factorial(n) {\n  if (n === 1) {\n    return 1;\n  }\n  return n * factorial(n - 1);\n}\nconsole.log(factorial(3));',
      steps: [
        { line: 1, say: 'JavaScript learns the function. Nothing runs yet.', vars: {} },
        { line: 7, say: 'Call `factorial(3)`.', vars: { 'current call': 'factorial(3)', waiting: 'nothing' } },
        { line: 2, say: 'Is 3 === 1? No. Not the base case.', vars: { 'current call': 'factorial(3)', waiting: 'nothing' } },
        { line: 5, say: 'It needs `factorial(2)` before it can multiply. `factorial(3)` waits.', vars: { 'current call': 'factorial(2)', waiting: 'factorial(3)' } },
        { line: 2, say: 'Is 2 === 1? No.', vars: { 'current call': 'factorial(2)', waiting: 'factorial(3)' } },
        { line: 5, say: 'It needs `factorial(1)`. Now two calls are waiting.', vars: { 'current call': 'factorial(1)', waiting: 'factorial(3), factorial(2)' } },
        { line: 2, say: 'Is 1 === 1? Yes! This is the base case.', vars: { 'current call': 'factorial(1)', waiting: 'factorial(3), factorial(2)' } },
        { line: 3, say: 'Return 1 directly. No more calls are made.', vars: { 'current call': 'factorial(2)', waiting: 'factorial(3)', 'answer passed back': '1' } },
        { line: 5, say: 'Back in `factorial(2)`: 2 × 1 = 2. Return 2.', vars: { 'current call': 'factorial(3)', waiting: 'nothing', 'answer passed back': '2' } },
        { line: 5, say: 'Back in `factorial(3)`: 3 × 2 = 6. Return 6.', vars: { 'answer passed back': '6' } },
        { line: 7, say: 'Print the final answer.', vars: {}, out: '6' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'No base case: the calls never stop',
      body: 'If the base case is missing, or the input never reaches it, the function keeps calling itself. Each waiting call takes up room. Soon JavaScript runs out of room, and the program stops with **RangeError: Maximum call stack size exceeded**.\n\nCheck two things: is there a base case? Does every call get closer to it?',
    },
    {
      kind: 'text',
      heading: 'Recursion or a loop?',
      body: 'Anything a function that calls itself can do, a loop can do too. A loop is often simpler, and it never runs out of room for waiting calls.\n\nRecursion shines when the problem is made of smaller copies of itself. Examples are folders inside folders, or a family tree. Later lessons use it to search and sort.',
    },
    {
      kind: 'code',
      heading: 'The same job, two ways',
      language: 'js',
      code: 'function sumTo(n) {           // recursion\n  if (n === 0) {\n    return 0;\n  }\n  return n + sumTo(n - 1);\n}\n\nfunction sumToLoop(n) {       // a loop\n  let total = 0;\n  for (let i = 1; i <= n; i++) {\n    total = total + i;\n  }\n  return total;\n}\n\nconsole.log(sumTo(4), sumToLoop(4));   // 10 10',
      caption: 'Both add up 1 + 2 + 3 + 4. The loop keeps one running total. The other keeps four calls waiting at the deepest point.',
    },
    {
      kind: 'callout',
      tone: 'insight',
      title: 'Short code is not always fast code',
      body: 'This version of Fibonacci looks neat: `fib(n) = fib(n - 1) + fib(n - 2)`. But each call makes two more calls, and they repeat the same work.\n\nWorking out `fib(40)` this way makes hundreds of millions of calls. A simple loop needs 40 steps.',
    },
    {
      kind: 'summary',
      points: [
        'Recursion means a function calls itself on a smaller piece of the problem.',
        'Every such function needs a base case that answers directly and stops the calls.',
        'Each call must move closer to the base case.',
        'Calls wait on the call stack until the smaller answer comes back. Too many, and the program stops.',
        'A loop can do the same work. Choose recursion when the problem is made of smaller copies of itself.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Forgetting the base case.', why: 'The function calls itself forever, until JavaScript runs out of room and stops with a RangeError.', fix: 'Write the base case first. Then write the case that calls itself.' },
    { mistake: 'Calling itself with the same input: `factorial(n)` instead of `factorial(n - 1)`.', why: 'The input never gets smaller, so it never reaches the base case.', fix: 'Make sure every call moves towards the base case.' },
    { mistake: 'Forgetting to `return` the result of the call.', why: 'The smaller answer is worked out, then lost. The function gives back `undefined`.', fix: 'Write `return n * factorial(n - 1);`, not just `n * factorial(n - 1);`.' },
    { mistake: 'Using recursion for a simple count of thousands of steps.', why: 'Each step keeps a call waiting. Very deep calls stop the program.', fix: 'Use a loop for long, simple repetition.' },
  ],
  realWorld: [
    'Finding every file inside a folder, and inside its folders, is a natural fit: each folder is a smaller copy of the problem.',
    'Fast sorting methods split a list in half, sort each half the same way, then join them.',
    'Programs that read a family tree or an organisation chart often walk it this way.',
  ],
  activities: [
    {
      kind: 'quiz',
      id: 'recursion-check',
      title: 'Down and Back Up',
      brief: 'Trace functions that call themselves and spot the ones that never stop.',
      difficulty: 3,
      xp: 90,
      passThreshold: 0.8,
      hints: ['Write each call on its own line, with its input. Stop at the base case.', 'Then work back up, from the base case to the first call.'],
      questions: [
        {
          id: 'q1', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'function sumTo(n) {\n  if (n === 0) {\n    return 0;\n  }\n  return n + sumTo(n - 1);\n}\nconsole.log(sumTo(5));',
          accept: ['15'],
          explanation: '5 + 4 + 3 + 2 + 1 + 0 = 15. The call with 0 is the base case.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'What happens when you call `shrink(5)`?',
          code: 'function shrink(n) {\n  if (n === 0) {\n    return "done";\n  }\n  return shrink(n + 1);\n}',
          options: [
            { id: 'a', text: 'It returns "done" after 5 calls.', feedback: 'Look at the call: `n + 1` makes n bigger, so it never reaches 0.' },
            { id: 'b', text: 'It never reaches the base case and stops with a RangeError.' },
            { id: 'c', text: 'It returns undefined.', feedback: 'Every path either returns "done" or the result of another call. The problem is that the calls never end.' },
          ],
          correct: ['b'],
          explanation: 'Each call moves **away** from 0. Eventually JavaScript runs out of room: Maximum call stack size exceeded.',
        },
        {
          id: 'q3', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? Type each printed line, with a space between them.',
          code: 'function countdown(n) {\n  if (n === 0) {\n    console.log("Go");\n    return;\n  }\n  console.log(n);\n  countdown(n - 1);\n}\ncountdown(2);',
          accept: ['2 1 Go', '2, 1, Go'],
          explanation: '`countdown(2)` prints 2, `countdown(1)` prints 1, and `countdown(0)` is the base case, which prints Go.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept',
          prompt: 'Which part stops a function from calling itself forever?',
          options: [
            { id: 'a', text: 'The base case' },
            { id: 'b', text: 'The recursive case', feedback: 'The recursive case is the part that calls itself again.' },
            { id: 'c', text: 'The `return` keyword on its own', feedback: 'Returning the result of another call still makes another call.' },
          ],
          correct: ['a'],
          explanation: 'The base case answers directly, without another call. Every chain of calls must end there.',
        },
        {
          id: 'q5', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'function power(base, exp) {\n  if (exp === 0) {\n    return 1;\n  }\n  return base * power(base, exp - 1);\n}\nconsole.log(power(2, 4));',
          accept: ['16'],
          explanation: '2 × 2 × 2 × 2 × 1 = 16. Anything to the power 0 is 1, which is the base case.',
        },
      ],
    },
    {
      kind: 'code',
      id: 'sum-digits',
      title: 'Add Up the Digits',
      brief: 'Write `sumDigits(n)`, which adds up the digits of a whole number by calling itself. For example, `sumDigits(472)` is 4 + 7 + 2 = 13.',
      difficulty: 3,
      xp: 130,
      hints: [
        'The base case: a number below 10 is a single digit. Return it as it is.',
        'The last digit of `n` is `n % 10`. The rest of the number is `Math.floor(n / 10)`.',
        'Recursive case: `return (n % 10) + sumDigits(Math.floor(n / 10));`',
      ],
      starterCode: '// sumDigits(472) → 4 + 7 + 2 = 13\n// 1. Base case: if n is less than 10, return n.\n// 2. Otherwise: last digit + sumDigits(the rest).\n//    Last digit:   n % 10\n//    The rest:     Math.floor(n / 10)   (472 / 10 is 47.2, rounded down: 47)\nfunction sumDigits(n) {\n  // your code here\n}\n\nconsole.log(sumDigits(472)); // should print 13\n',
      tests: [
        { id: 't1', description: 'sumDigits(472) is 13', assert: 'sumDigits(472) === 13' },
        { id: 't2', description: 'A single digit gives itself: sumDigits(7) is 7', assert: 'sumDigits(7) === 7' },
        { id: 't3', description: 'sumDigits(0) is 0', assert: 'sumDigits(0) === 0' },
        { id: 't4', description: 'Zeros in the middle: sumDigits(1005) is 6', assert: 'sumDigits(1005) === 6' },
        { id: 't5', description: 'A big number: sumDigits(99999) is 45', assert: 'sumDigits(99999) === 45' },
      ],
      solution: 'function sumDigits(n) {\n  if (n < 10) {\n    return n;\n  }\n  return (n % 10) + sumDigits(Math.floor(n / 10));\n}',
      solutionAfterAttempts: 3,
    },
  ],
  masteryRequires: ['recursion-check', 'sum-digits'],
};
