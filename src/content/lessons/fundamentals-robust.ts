import type { Lesson } from '../types';

/**
 * Programming Fundamentals, part 4: when things go wrong.
 * Error handling and debugging.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). Each
 * lesson only uses ideas from its own topic and its prerequisites; `npm test`
 * checks this, and runs every trace, lab and "what does this print?" question.
 * Error messages quoted here are the exact ones V8 (Chrome, Edge, WebView2 and
 * Node.js) produces, so they match what the code lab shows.
 */

/* ================================================================== */
/* fund.error-handling                                                  */
/* ================================================================== */

export const errorHandling: Lesson = {
  estimatedMinutes: 35,
  objectives: [
    { id: 'o1', text: 'Stop a function on purpose with `throw` when it cannot do its job.' },
    { id: 'o2', text: 'Recover from an error with `try` and `catch`, and read its `name` and `message`.' },
    { id: 'o3', text: 'Use `finally` for clean-up that must always happen.' },
    { id: 'o4', text: 'Decide where an error should be caught, and where it should not.' },
  ],
  newTerms: [
    { term: 'error', plain: 'An object that describes what went wrong. It has a `name`, such as TypeError, and a `message`.' },
    { term: 'throw', plain: 'To report an error. The current function stops at once, and JavaScript looks for code that will handle it.' },
    { term: 'try/catch', plain: '`try` runs some code. If an error is thrown inside it, the `catch` block runs instead of the program stopping.' },
    { term: 'finally', plain: 'A block after `try`/`catch` that always runs, whether there was an error or not.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A problem in the kitchen',
      intro: 'A cook is making an omelette and finds there are no eggs. They cannot just carry on. They stop and shout for help.',
      pairs: [
        { icon: '📣', everyday: 'The cook stops and shouts "No eggs!"', idea: '`throw`: the function stops and reports an [[error]]' },
        { icon: '🧯', everyday: 'The head chef hears it and offers another dish', idea: '`catch`: code that handles the error and carries on' },
        { icon: '🧽', everyday: 'Wiping the counter, whatever happened', idea: '[[finally]]: clean-up that always runs' },
        { icon: '🚨', everyday: 'Nobody hears the shout, so the whole kitchen stops', idea: 'An error that nothing catches stops the whole program' },
      ],
      limits: 'A cook can shout about anything. In code, [[throw]] only when a function truly cannot do its job. Use a normal `if` for situations you expect.',
    },
    {
      kind: 'text',
      heading: 'You have already met errors',
      body: 'ReferenceError and TypeError are errors that JavaScript throws by itself. When nothing handles them, the program stops and shows the message.\n\nIn this lesson you will **throw your own** errors, and **catch** errors so the program can recover.',
    },
    {
      kind: 'code',
      heading: 'Throwing your own error',
      language: 'js',
      code: 'function withdraw(balance, amount) {\n  if (amount > balance) {\n    throw new Error("Not enough money");\n  }\n  return balance - amount;\n}\n\nconsole.log(withdraw(50, 20));   // 30\nconsole.log(withdraw(50, 80));   // stops: Error: Not enough money',
      caption: '`new Error("...")` makes an error object with your message. `throw` reports it. The function stops at once: the `return` line never runs.',
    },
    {
      kind: 'text',
      heading: 'Catching an error',
      body: 'Put code that might fail inside `try { }`. Add a `catch (error) { }` block after it.\n\n- If nothing goes wrong, the `catch` block is skipped.\n- If an error is thrown, the rest of the `try` block is skipped. The `catch` block runs, with the error in the variable `error`.\n\nAfter that, the program carries on normally.',
    },
    {
      kind: 'trace',
      heading: 'try, catch and finally',
      intro: 'Watch the jump from line 3 straight to the `catch` block. Line 10 never runs.',
      code: 'function divide(a, b) {\n  if (b === 0) {\n    throw new Error("Cannot divide by zero");\n  }\n  return a / b;\n}\ntry {\n  console.log(divide(10, 2));\n  console.log(divide(1, 0));\n  console.log("This line is skipped");\n} catch (error) {\n  console.log("Problem:", error.message);\n} finally {\n  console.log("Done");\n}',
      steps: [
        { line: 1, say: 'JavaScript learns the function.', vars: {} },
        { line: 8, say: 'Inside `try`. `divide(10, 2)`: b is not 0, so it returns 5.', vars: {}, out: '5' },
        { line: 9, say: 'Now `divide(1, 0)` is called.', vars: { a: '1', b: '0' } },
        { line: 3, say: 'b is 0, so the function throws an error. It stops here: line 5 does not run.', vars: { a: '1', b: '0' } },
        { line: 11, say: 'The rest of the `try` block is skipped, including line 10. The error lands in `catch`, in the variable `error`.', vars: { error: 'Error: Cannot divide by zero' } },
        { line: 12, say: 'Print the error\'s message.', vars: { error: 'Error: Cannot divide by zero' }, out: 'Problem: Cannot divide by zero' },
        { line: 14, say: '`finally` always runs, error or not.', vars: {}, out: 'Done' },
      ],
    },
    {
      kind: 'code',
      heading: 'Checking text before you trust it',
      language: 'js',
      code: '// Number(...) turns text into a number.\nconsole.log(Number("42"));            // 42\nconsole.log(Number("abc"));           // NaN: "not a number"\nconsole.log(Number(""));              // 0: a surprise!\n\n// Number.isInteger(...) asks: is this a whole number?\nconsole.log(Number.isInteger(42));    // true\nconsole.log(Number.isInteger(4.5));   // false\nconsole.log(Number.isInteger(NaN));   // false\n\n// trim() gives back the text without spaces at its ends.\nconsole.log("  42 ".trim());          // 42\nconsole.log("   ".trim() === "");     // true: nothing but spaces',
      caption: 'People type all kinds of things. None of these lines throws an error, so your code has to check and then `throw` by itself. In an `if`, `NaN` counts as false. You use all three in the exercise below.',
    },
    {
      kind: 'text',
      heading: 'What is inside an error?',
      body: 'An error is an object. Its two most useful properties are:\n\n- `error.name`: the kind of error, such as "Error", "TypeError" or "RangeError".\n- `error.message`: the text that explains it, such as "Cannot divide by zero".\n\nJavaScript has a few kinds built in. Use `new TypeError(...)` when a value is the wrong kind of thing, and `new RangeError(...)` when a number is outside the allowed range.',
    },
    {
      kind: 'text',
      heading: 'Errors travel up through calls',
      body: 'If a function throws and does not catch, the error goes back to the code that called it. If that code does not catch it either, it goes back further.\n\nSo you can catch an error far from where it was thrown. Catch it where you can actually **do** something useful: show a message, use a default value, or try again.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Never hide errors',
      body: 'An empty `catch { }` makes the error disappear. The program carries on with wrong or missing data, and nobody knows why.\n\nIf you catch an error, handle it. If you cannot handle it there, do not catch it: let it travel up to code that can.',
    },
    {
      kind: 'text',
      heading: 'finally: always tidy up',
      body: 'A `finally` block runs in every case: after `try` succeeds, after `catch` handles an error, and even when there is a `return` inside `try`. Then `finally` runs first, and only after that is the value handed back.\n\nYou can leave out `catch`. Then `try` and `finally` tidy up, and an error travels on.\n\nUse it for things that must always happen, such as hiding a "Loading…" message or closing something you opened.',
    },
    {
      kind: 'text',
      heading: 'Throw, or just use if?',
      body: 'Not every problem is an error. If a user types the wrong password, that is normal. Use an `if` and show a message.\n\nThrow when a function is asked to do something it **cannot** do, such as dividing by zero or reading an age from "banana". The caller then decides what to do.',
    },
    {
      kind: 'summary',
      points: [
        '`throw new Error("message")` stops the function and reports a problem.',
        '`try { } catch (error) { }` lets the program recover. The rest of `try` is skipped when an error happens.',
        '`error.name` says what kind of error it is; `error.message` explains it.',
        '`finally` always runs. Use it for clean-up.',
        'Catch errors where you can handle them. Never hide them with an empty catch.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'An empty `catch { }` block.', why: 'The error is silently lost. The program continues with bad data, and the real cause is hidden.', fix: 'Handle the error (show a message, use a default), or do not catch it at all.' },
    { mistake: 'Throwing text: `throw "oops"`.', why: 'Plain text has no `name` or `message` property, so code that reads `error.message` gets `undefined`.', fix: 'Always throw an error object: `throw new Error("oops")`.' },
    { mistake: 'Putting lots of unrelated code inside one big `try`.', why: 'You cannot tell which line failed, and you may catch errors you did not expect.', fix: 'Wrap only the line or two that can fail in that way.' },
    { mistake: 'Throwing for things that are not really errors, such as a wrong password.', why: 'It makes normal situations look like failures, and the code gets harder to follow.', fix: 'Use an `if` for expected situations. Throw only when the function cannot do its job.' },
  ],
  realWorld: [
    'A banking app throws when a payment would overdraw an account. The screen catches it and shows "Insufficient funds".',
    'Reading a file or a network message can fail. Apps catch those errors and offer a "Try again" button.',
    'Apps use `finally` to hide a loading spinner, so it never spins forever after a failure.',
  ],
  activities: [
    {
      kind: 'quiz',
      id: 'errors-check',
      title: 'Catch It If You Can',
      brief: 'Follow the jumps that `throw`, `catch` and `finally` make.',
      difficulty: 3,
      xp: 90,
      passThreshold: 0.8,
      hints: ['After a throw, skip the rest of the `try` block and go straight to `catch`.', '`finally` always runs last.'],
      questions: [
        {
          id: 'q1', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? Type each printed line, with a space between them.',
          code: 'try {\n  console.log("A");\n  throw new Error("oops");\n  console.log("B");\n} catch (error) {\n  console.log("C");\n}',
          accept: ['A C', 'A, C', 'AC'],
          explanation: '"A" prints. The throw skips the rest of the `try` block, so "B" never prints. Then `catch` prints "C".',
        },
        {
          id: 'q2', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'try {\n  throw new Error("Out of stock");\n} catch (error) {\n  console.log(error.message);\n}',
          accept: ['Out of stock'],
          explanation: '`error.message` is the text given to `new Error(...)`.',
        },
        {
          id: 'q3', type: 'choice', style: 'predict-output',
          prompt: 'What does this print, in order?',
          code: 'function check() {\n  try {\n    return "from try";\n  } finally {\n    console.log("tidy up");\n  }\n}\nconsole.log(check());',
          options: [
            { id: 'a', text: 'from try', feedback: '`finally` still runs, even after a `return`.' },
            { id: 'b', text: 'tidy up, then from try' },
            { id: 'c', text: 'from try, then tidy up', feedback: 'The `finally` block runs before the function actually hands back its result.' },
          ],
          correct: ['b'],
          explanation: 'The `return` is waiting while `finally` runs and prints "tidy up". Then the value comes back and is printed.',
        },
        {
          id: 'q4', type: 'choice', style: 'predict-output',
          prompt: 'What happens?',
          code: 'function load(id) {\n  throw new Error("Not found: " + id);\n}\nload(7);\nconsole.log("after");',
          options: [
            { id: 'a', text: 'It prints "after".', feedback: 'Nothing catches the error, so the program stops at `load(7)`.' },
            { id: 'b', text: 'The program stops with "Error: Not found: 7". "after" is never printed.' },
            { id: 'c', text: 'It prints undefined, then "after".', feedback: 'Throwing does not give back undefined. It stops the program unless caught.' },
          ],
          correct: ['b'],
          explanation: 'An error that nothing catches stops the whole program.',
        },
        {
          id: 'q5', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'try {\n  const user = undefined;\n  console.log(user.name);\n} catch (error) {\n  console.log(error.name);\n}',
          accept: ['TypeError'],
          explanation: 'Reading a property of `undefined` makes JavaScript throw a TypeError. `catch` prints its name.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'A sign-in form gets the wrong password. What should the code do?',
          options: [
            { id: 'a', text: 'Check with an `if` and show "Wrong password, try again".' },
            { id: 'b', text: 'Throw an error and let the whole app stop.', feedback: 'A wrong password is a normal, expected situation, not a failure.' },
            { id: 'c', text: 'Catch every error with an empty catch block.', feedback: 'That hides real problems.' },
          ],
          correct: ['a'],
          explanation: 'Expected situations are handled with ordinary `if`s. Throw when a function cannot do its job at all.',
        },
      ],
    },
    {
      kind: 'code',
      id: 'parse-age',
      title: 'A Careful Age Reader',
      brief: 'Write `parseAge(text)`, which turns text into an age or throws a helpful error. Then write `ageOrNull(text)`, which catches that error and gives back `null`.',
      difficulty: 3,
      xp: 140,
      hints: [
        '`Number(text)` turns text into a number. `Number.isInteger(n)` checks for a whole number.',
        'Check the empty case first: `text.trim() === ""`. Note that `Number("")` is 0, not an error!',
        'In `ageOrNull`: `try { return parseAge(text); } catch (error) { return null; }`',
      ],
      starterCode: '// Your tools (see "Checking text before you trust it" in the lesson):\n//    text.trim()            the text without spaces at its ends\n//    Number(text)           turns text into a number\n//    Number.isInteger(n)    true for a whole number\n\n// 1. parseAge(text): give back the age as a number.\n//    Throw an Error if the text is empty ("" or only spaces).\n//    Throw an Error if it is not a whole number, such as "abc" or "4.5".\n//    Throw a RangeError if it is below 0 or above 150.\nfunction parseAge(text) {\n  // your code here\n}\n\n// 2. ageOrNull(text): like parseAge, but gives back null instead of throwing.\nfunction ageOrNull(text) {\n  // your code here\n}\n\nconsole.log(parseAge("42"));     // 42\nconsole.log(ageOrNull("abc"));   // null\n',
      tests: [
        { id: 't1', description: 'parseAge("42") gives the number 42', assert: 'parseAge("42") === 42' },
        { id: 't2', description: 'parseAge("abc") throws an error', assert: '(() => { try { parseAge("abc"); return false; } catch (e) { return e instanceof Error; } })()' },
        { id: 't3', description: 'parseAge("") throws: empty text is not an age', assert: '(() => { try { parseAge(""); return false; } catch (e) { return e instanceof Error; } })()' },
        { id: 't4', description: 'parseAge("4.5") throws: an age is a whole number', assert: '(() => { try { parseAge("4.5"); return false; } catch (e) { return e instanceof Error; } })()' },
        { id: 't5', description: 'parseAge("200") throws a RangeError', assert: '(() => { try { parseAge("200"); return false; } catch (e) { return e instanceof RangeError; } })()' },
        { id: 't6', description: 'parseAge("-5") throws a RangeError', assert: '(() => { try { parseAge("-5"); return false; } catch (e) { return e instanceof RangeError; } })()' },
        { id: 't7', description: 'ageOrNull gives back the age, or null instead of throwing', assert: 'ageOrNull("30") === 30 && ageOrNull("abc") === null && ageOrNull("999") === null' },
      ],
      solution: 'function parseAge(text) {\n  if (text.trim() === "") {\n    throw new Error("Age is missing");\n  }\n  const age = Number(text);\n  if (!Number.isInteger(age)) {\n    throw new Error("Age must be a whole number");\n  }\n  if (age < 0 || age > 150) {\n    throw new RangeError("Age must be between 0 and 150");\n  }\n  return age;\n}\n\nfunction ageOrNull(text) {\n  try {\n    return parseAge(text);\n  } catch (error) {\n    return null;\n  }\n}',
      solutionAfterAttempts: 3,
    },
  ],
  masteryRequires: ['errors-check', 'parse-age'],
};

/* ================================================================== */
/* fund.debugging                                                       */
/* ================================================================== */

export const debugging: Lesson = {
  estimatedMinutes: 40,
  objectives: [
    { id: 'o1', text: 'Follow a calm, repeatable method to find the cause of a bug.' },
    { id: 'o2', text: 'Read an error message: its kind, its meaning and its line.' },
    { id: 'o3', text: 'Use `console.log` to see what the program is really doing.' },
    { id: 'o4', text: 'Fix the cause of a bug, then prove the fix works.' },
  ],
  newTerms: [
    { term: 'bug', plain: 'A mistake in a program that makes it do something other than what you meant.' },
    { term: 'reproduce', plain: 'To make a bug happen again, on purpose, by repeating the same steps.' },
    { term: 'hypothesis', plain: 'Your best guess about the cause, written so that a test can prove it right or wrong.' },
    { term: 'stack trace', plain: 'The list of function calls that led to an error, newest first. It shows the path the program took.' },
    { term: 'breakpoint', plain: 'A marker that pauses a program at a chosen line, so you can look at every variable.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Be a detective, not a guesser',
      intro: 'A detective does not arrest the first person they see. They collect evidence, form a theory and test it. Finding a [[bug]] works the same way.',
      pairs: [
        { icon: '🔁', everyday: 'Asking a witness to show exactly what happened', idea: '[[reproduce|Reproduce]] the bug: make it happen again on purpose' },
        { icon: '🔍', everyday: 'Collecting clues at the scene', idea: 'Reading the error message and printing values' },
        { icon: '💡', everyday: 'A theory: "the butler did it"', idea: 'A [[hypothesis]] about the cause' },
        { icon: '🧪', everyday: 'Checking the butler\'s alibi', idea: 'A test that proves the guess right or wrong' },
        { icon: '✅', everyday: 'The case is closed only with proof', idea: 'Run the failing case again and see it pass' },
      ],
      limits: 'A detective cannot rewind time. You can run a program again and again. That makes bugs much easier to solve than crimes.',
    },
    {
      kind: 'steps',
      heading: 'The method',
      steps: [
        { title: '1. Reproduce it', detail: 'Find the exact steps or input that make the bug happen every time. If you cannot make it happen, you cannot prove you fixed it.' },
        { title: '2. Read the evidence', detail: 'Read the whole error message, including the line number. Compare what happened with what should have happened.' },
        { title: '3. Find where it first goes wrong', detail: 'Print values along the way. Find the first point where a value is not what you expected.' },
        { title: '4. Form one hypothesis', detail: 'Make one clear guess: "total is wrong because the loop starts at 1."' },
        { title: '5. Test it with one change', detail: 'Change one thing only. If the guess was wrong, undo the change and form a new guess.' },
        { title: '6. Fix the cause and check', detail: 'Fix the real cause, not just the symptom. Run the failing case again, then check other cases still work.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Read the error message: all of it',
      body: 'An error message has three parts. All three are clues.\n\n- **The kind:** ReferenceError, TypeError, RangeError or SyntaxError.\n- **The message:** what exactly went wrong.\n- **The line:** where it was noticed. The code lab shows it, for example "line 5".\n\nOutside this app, errors also come with a [[stack trace]]. It lists the function calls that led to the error, newest first.',
    },
    {
      kind: 'steps',
      heading: 'Common messages and what they usually mean',
      steps: [
        { title: 'ReferenceError: totl is not defined', detail: 'A name was never made. Usually a typo, or the name only exists inside another block or function.' },
        { title: 'TypeError: Cannot read properties of undefined (reading \'price\')', detail: 'The thing **before** `.price` is undefined. Ask why it is missing, such as an index past the end of an array.' },
        { title: 'TypeError: user.getName is not a function', detail: 'You tried to call something that is not a function. Check the spelling, and what the value really is.' },
        { title: 'TypeError: Assignment to constant variable.', detail: 'A `const` was given a new value. Use `let` if it really needs to change.' },
        { title: 'SyntaxError: Unexpected end of input', detail: 'The code ended too early, so JavaScript could not run any of it. Usually a `{` was never closed. For a missing `)`, the message is "missing ) after argument list".' },
      ],
    },
    {
      kind: 'callout',
      tone: 'insight',
      title: 'The line in the message is where it was noticed',
      body: 'The line number shows where JavaScript **noticed** the problem. The real mistake is often earlier. For example, an index went past the end two lines before the TypeError.',
    },
    {
      kind: 'text',
      heading: 'Make the invisible visible',
      body: 'Most bugs are a value that is not what you think. `console.log` shows you the truth.\n\nGive every print a label, such as `console.log("total after item", i, total);`. Otherwise a screen full of bare numbers is a puzzle of its own.',
    },
    {
      kind: 'trace',
      heading: 'Printing finds the bug',
      intro: 'This should add up 4 + 6 + 10 = 20. But it prints 16. The labelled prints show exactly why.',
      code: 'const prices = [4, 6, 10];\nlet total = 0;\nfor (let i = 1; i < prices.length; i++) {\n  console.log("adding", prices[i]);\n  total = total + prices[i];\n}\nconsole.log("total", total);',
      steps: [
        { line: 1, say: 'Three prices. We expect a total of 20.', vars: { prices: '[ 4, 6, 10 ]' } },
        { line: 2, say: 'Start the total at 0.', vars: { prices: '[ 4, 6, 10 ]', total: '0' } },
        { line: 3, say: 'The loop starts with `i` = 1.', vars: { prices: '[ 4, 6, 10 ]', total: '0', i: '1' } },
        { line: 4, say: 'The print shows which price is being added: 6.', vars: { prices: '[ 4, 6, 10 ]', total: '0', i: '1' }, out: 'adding 6' },
        { line: 5, say: 'Total is now 6.', vars: { prices: '[ 4, 6, 10 ]', total: '6', i: '1' } },
        { line: 4, say: 'Next round, `i` = 2: adding 10.', vars: { prices: '[ 4, 6, 10 ]', total: '6', i: '2' }, out: 'adding 10' },
        { line: 5, say: 'Total is now 16. Then `i` becomes 3, and 3 < 3 is false, so the loop ends.', vars: { prices: '[ 4, 6, 10 ]', total: '16' } },
        { line: 7, say: 'The total is 16. The prints never said "adding 4". The clue: the loop starts at index 1, but the first item is at index 0.', vars: { prices: '[ 4, 6, 10 ]', total: '16' }, out: 'total 16' },
      ],
    },
    {
      kind: 'text',
      heading: 'Cut the problem down',
      body: 'When you do not know where to look, make the problem smaller:\n\n- Print a value halfway through. Is it already wrong there? Then the bug is in the first half. If not, it is in the second half. Repeat.\n- Try the smallest input that still shows the bug, such as a list with one item.\n- Remove code that has nothing to do with the bug, one piece at a time.',
    },
    {
      kind: 'text',
      heading: 'Explain it to a rubber duck',
      body: 'Explain your code, line by line, out loud, to anyone. Programmers famously use a rubber duck on their desk.\n\nSaying exactly what each line does forces you to notice the line that does not do what you assumed. It works surprisingly often.',
    },
    {
      kind: 'text',
      heading: 'Pausing the program',
      body: 'Browsers and code editors have debugging tools. You can set a [[breakpoint]] on a line. The program pauses there, and you can look at every variable, then run one line at a time.\n\nWriting `debugger;` in your code sets a breakpoint, but only while those tools are open. The code lab here ignores it, so use `console.log` instead.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Fix the cause, not the symptom',
      body: 'Adding `total = total + 4` at the end would make the example print 20. But it only hides the bug, and breaks for every other list.\n\nFix the real cause: start the loop at 0. Then ask: "Could the same mistake be anywhere else?"',
    },
    {
      kind: 'summary',
      points: [
        'Reproduce the bug first. Then you can prove your fix works.',
        'Read the whole error message: the kind, the message and the line.',
        'Print labelled values to find the first place a value goes wrong.',
        'Make one guess, change one thing, and test it.',
        'Fix the cause, not the symptom. Then run the failing case again.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Changing several things at once until it works.', why: 'You do not know which change fixed it, and the others may have added new bugs.', fix: 'Change one thing at a time, and undo changes that did not help.' },
    { mistake: 'Skimming the error message.', why: 'The message usually names the exact problem and the line. Skipping it throws away the best clue.', fix: 'Read the kind, the message and the line, every time.' },
    { mistake: 'Assuming you know a value instead of checking it.', why: 'Most bugs are a value that is not what you think.', fix: 'Print it with a label and look.' },
    { mistake: 'Patching the symptom.', why: 'The bug stays, and shows up again with other data.', fix: 'Find why the value is wrong, and fix that.' },
  ],
  realWorld: [
    'Professional developers spend a large part of their time debugging. A good method saves hours.',
    'Bug reports usually start with "steps to reproduce", because a bug that can be repeated can be fixed.',
    'Teams often add an automatic check for each fixed bug, so the same bug cannot quietly return.',
  ],
  activities: [
    {
      kind: 'order',
      id: 'debug-method',
      title: 'The Detective\'s Method',
      brief: 'A user reports a wrong basket total. Put the debugging steps in order.',
      difficulty: 2,
      xp: 80,
      hints: ['You cannot investigate a bug you cannot see happen.', 'Guess first, then test the guess, then fix.'],
      items: [
        { id: 'repro', label: 'Make the wrong total happen again', detail: 'Same basket, same steps' },
        { id: 'read', label: 'Read the evidence', detail: 'Error messages, and what was shown versus expected' },
        { id: 'locate', label: 'Print values to find where it first goes wrong', detail: 'Is the total already wrong halfway through?' },
        { id: 'guess', label: 'Form one hypothesis', detail: '"The first item is never added."' },
        { id: 'test', label: 'Test it with one change', detail: 'Start the loop at 0 and run it again' },
        { id: 'verify', label: 'Check the fix, and check other cases', detail: 'Empty basket, one item, many items' },
      ],
      orderingRules: [
        { before: 'repro', after: 'read', reason: 'First make the bug happen. Then you have fresh evidence to read.' },
        { before: 'read', after: 'locate', reason: 'The error message and the wrong result tell you where to start printing.' },
        { before: 'locate', after: 'guess', reason: 'A good guess comes from knowing where the value first goes wrong.' },
        { before: 'guess', after: 'test', reason: 'You test a guess. Changing code without one is just guessing.' },
        { before: 'test', after: 'verify', reason: 'Only after a change works do you check it properly, including other cases.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'error-messages-check',
      title: 'Read the Clues',
      brief: 'Work out what each error message is telling you.',
      difficulty: 2,
      xp: 80,
      passThreshold: 0.8,
      hints: ['ReferenceError: a name. TypeError: the wrong kind of value.', 'In "reading \'x\'", look at what comes before `.x`.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'You see "ReferenceError: totl is not defined". What is the most likely cause?',
          options: [
            { id: 'a', text: 'A typo: the variable is called `total`, but the code says `totl`.' },
            { id: 'b', text: '`totl` is 0.', feedback: 'If it were 0, it would be defined. The name itself is unknown.' },
            { id: 'c', text: 'The computer is out of memory.', feedback: 'A ReferenceError is about a name that cannot be found.' },
          ],
          correct: ['a'],
          explanation: 'A ReferenceError means JavaScript searched for the name and found nothing. Typos are the most common cause.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'You see "TypeError: Cannot read properties of undefined (reading \'price\')" for the line `total = total + items[i].price;`. What is undefined?',
          options: [
            { id: 'a', text: '`items[i]`' },
            { id: 'b', text: '`price`', feedback: 'The message says it was **reading** price from something undefined.' },
            { id: 'c', text: '`total`', feedback: '`total` is not being read with a dot here.' },
          ],
          correct: ['a'],
          explanation: 'The thing before `.price` is undefined. Often `i` has gone past the end of the array.',
        },
        {
          id: 'q3', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'const prices = [4, 6, 10];\nlet total = 0;\nfor (let i = 1; i < prices.length; i++) {\n  total = total + prices[i];\n}\nconsole.log(total);',
          accept: ['16'],
          explanation: 'The loop starts at index 1, so the 4 at index 0 is never added: 6 + 10 = 16.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'A user says "the total is sometimes wrong". What should you do first?',
          options: [
            { id: 'a', text: 'Find the exact basket and steps that make it wrong, so you can repeat it.' },
            { id: 'b', text: 'Rewrite the total function from scratch.', feedback: 'You do not yet know what is wrong. The new code may have the same bug.' },
            { id: 'c', text: 'Add 1 to the total, to be safe.', feedback: 'That patches a symptom you have not even seen yet.' },
          ],
          correct: ['a'],
          explanation: 'Reproduce first. A bug you can repeat is a bug you can investigate and prove fixed.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'You changed three lines at once and now the bug is gone. What is the problem?',
          options: [
            { id: 'a', text: 'You do not know which change fixed it, or whether the others broke something.' },
            { id: 'b', text: 'There is no problem: it works now.', feedback: 'It works for this case. You cannot explain why, so you cannot trust it.' },
            { id: 'c', text: 'Changing code is not allowed while debugging.', feedback: 'Changing code is fine. Change one thing at a time.' },
          ],
          correct: ['a'],
          explanation: 'Change one thing, test, and keep only changes you understand.',
        },
      ],
    },
    {
      kind: 'debug',
      id: 'cart-total-bug',
      title: 'The Broken Basket',
      brief: 'The basket total is broken. Read the ticket and the evidence, find the causes, and fix `cartTotal` so every test passes.',
      difficulty: 3,
      xp: 150,
      hints: [
        'Start with the error: "reading \'price\'" means `items[i]` is undefined. Which value of `i` has no item?',
        'An array of 2 items has indexes 0 and 1. Should the loop use `<` or `<=`?',
        'After that is fixed, print `total` inside the loop. Is it adding up, or being replaced each time?',
        'The total should grow: `total = total + items[i].price * items[i].qty;`.',
      ],
      ticket: {
        title: 'SHOP-204: Checkout page crashes; basket total is wrong',
        reporter: 'Customer support',
        severity: 'high',
        body: 'Customers cannot check out. The page shows an error. A developer tried a quick fix on their own computer: the error went away, but a basket of 2 pens (2 each) and 1 notebook (5) showed a total of 5 instead of 9.',
      },
      evidence: [
        { label: 'Error shown at checkout', content: "TypeError: Cannot read properties of undefined (reading 'price') (line 5)" },
        { label: 'Basket that was used', content: '[\n  { name: "pen", price: 2, qty: 2 },\n  { name: "notebook", price: 5, qty: 1 }\n]\nExpected total: 2 × 2 + 5 × 1 = 9' },
      ],
      buggyCode: '// items: an array of { name, price, qty }\nfunction cartTotal(items) {\n  let total = 0;\n  for (let i = 0; i <= items.length; i++) {\n    total = items[i].price * items[i].qty;\n  }\n  return total;\n}\n',
      tests: [
        { id: 't1', description: '2 pens at 2 and 1 notebook at 5 → 9', assert: 'cartTotal([{ name: "pen", price: 2, qty: 2 }, { name: "notebook", price: 5, qty: 1 }]) === 9' },
        { id: 't2', description: 'An empty basket → 0', assert: 'cartTotal([]) === 0' },
        { id: 't3', description: 'One item → its price × quantity', assert: 'cartTotal([{ name: "mug", price: 7, qty: 3 }]) === 21' },
        { id: 't4', description: 'Three items are all added', assert: 'cartTotal([{ name: "a", price: 1, qty: 1 }, { name: "b", price: 2, qty: 1 }, { name: "c", price: 3, qty: 1 }]) === 6' },
      ],
      rootCause: 'There were two bugs.\n\n**Off-by-one.** The loop ran while `i <= items.length`. With 2 items, the last round had `i` = 2, but the last item is at index 1. `items[2]` is undefined, so reading `.price` threw a TypeError.\n\n**Replacing instead of adding.** `total = items[i].price * items[i].qty` replaced the total each round, so only the last item counted. The fix uses `<` and adds to the total.',
      solution: '// items: an array of { name, price, qty }\nfunction cartTotal(items) {\n  let total = 0;\n  for (let i = 0; i < items.length; i++) {\n    total = total + items[i].price * items[i].qty;\n  }\n  return total;\n}\n',
      solutionAfterAttempts: 3,
    },
  ],
  masteryRequires: ['error-messages-check', 'cart-total-bug'],
};
