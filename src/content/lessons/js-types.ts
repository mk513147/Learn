import type { CodeTest, Lesson, TopicId } from '../types';
import { givesBack, holds } from './fund-kit';

/**
 * JavaScript & TypeScript Deep Dive, part 4: the type system.
 * TypeScript types and interfaces, generics, narrowing, discriminated unions
 * and runtime validation.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). Each
 * lesson only uses ideas from its own topic and its prerequisites; `npm test`
 * checks this, and runs every trace, lab and "what does this print?" question.
 *
 * The sandbox runs JavaScript only. TypeScript appears in `ts` code sections
 * and quiz code; traces and labs are plain JavaScript that runs. TypeScript
 * error messages quoted here are the exact ones `tsc --strict` prints.
 */

/** A check made of statements. It fails with the plain message of the Error it throws. */
const check = (id: string, description: string, body: string): CodeTest => ({ id, description, assert: `(() => { ${body} return true; })()` });

/** `call` must stop with a TypeError. */
const turnsAway = (id: string, call: string, description: string): CodeTest => check(id, description, `let got; let error; try { got = ${call}; } catch (e) { error = e; } if (!error) throw new Error("It was let through. The function gave back " + JSON.stringify(got)); if (!(error instanceof TypeError)) throw new Error("It stopped with another kind of error: " + error.name); if (/^Cannot |is not a function|not iterable/.test(error.message)) throw new Error("The code crashed before your check: " + error.message);`);

/* ================================================================== */
/* js.ts-types                                                          */
/* ================================================================== */

const tsTypes: Lesson = {
  estimatedMinutes: 40,
  objectives: [
    { id: 'o1', text: 'Explain what TypeScript adds to JavaScript, and when it finds mistakes.' },
    { id: 'o2', text: 'Add type annotations to variables, function parameters and results.' },
    { id: 'o3', text: 'Describe the shape of an object with an interface, including optional properties.' },
    { id: 'o4', text: 'Read a TypeScript error and find the line it points at.' },
  ],
  newTerms: [
    { term: 'TypeScript', plain: 'JavaScript with type labels added. A checker reads the labels and points out mistakes before the code runs.', concept: 'typescript' },
    { term: 'type annotation', plain: 'A label after a name that says what kind of value it holds, such as `: number`.' },
    { term: 'type checker', plain: 'The part of TypeScript that reads your code and its labels, and reports anything that does not fit.' },
    { term: 'interface', plain: 'A description of an object\'s shape: which properties it has, and the type of each one.' },
    { term: 'optional property', plain: 'A property marked with `?`. It may be missing from the object.' },
    { term: 'union type', plain: 'A type that allows one of several types, written with `|`, such as `string | number`.', concept: 'union-types' },
    { term: 'type alias', plain: 'A name you give to a type with `type`, so you can reuse it: `type Id = string | number;`.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A spell-checker for your code',
      intro: 'A word processor underlines spelling mistakes in red while you type. You fix them before anyone reads the letter. [[TypeScript]] does the same for code.',
      pairs: [
        { icon: '📝', everyday: 'Writing a letter', idea: 'Writing your code' },
        { icon: '🏷️', everyday: 'A jar labelled "Sugar"', idea: 'A [[type annotation]]: `let price: number`' },
        { icon: '🖍️', everyday: 'A red underline before you print', idea: 'The [[type checker]] reports a mistake before the code runs' },
        { icon: '📋', everyday: 'A form with fixed boxes: Name, Age', idea: 'An [[interface]]: the shape an object must have' },
        { icon: '🖨️', everyday: 'The printed letter has no red lines on it', idea: 'The labels are removed, and plain JavaScript runs' },
      ],
      limits: 'A spell-checker cannot tell whether your story is true. In the same way, TypeScript only checks the code you wrote. It cannot see values that arrive later, such as what a user types.',
    },
    {
      kind: 'text',
      heading: 'Some mistakes are found too late',
      body: 'JavaScript finds many mistakes only when the line runs. A typo in a property name gives `undefined`. Calling a method on the wrong kind of value gives a TypeError.\n\nThat line might run rarely, so the mistake can hide for weeks.\n\n[[TypeScript]] reads your whole program **before** it runs. Each value has a type, and it checks that every use fits.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Here you read TypeScript',
      body: 'The exercises in this app run plain JavaScript. So in these lessons you read TypeScript, and you practise the ideas behind it in JavaScript.\n\nThat is useful on its own. A lot of the code you will meet at work is written in TypeScript.',
    },
    {
      kind: 'code',
      heading: 'Type annotations on variables',
      language: 'ts',
      code: 'let score: number = 10;\nlet player: string = "Ada";\nlet finished: boolean = false;\n\nscore = 25;       // fine: still a number\nscore = "high";   // ✗ error',
      caption: 'The error on the last line reads: Type \'string\' is not assignable to type \'number\'. "Assignable" means "allowed to be stored in".',
    },
    {
      kind: 'steps',
      heading: 'How to read "app.ts(6,1): error TS2322: Type \'string\' is not assignable to type \'number\'."',
      steps: [
        { title: 'app.ts', detail: 'The file with the mistake. TypeScript files end with `.ts`.' },
        { title: '(6,1)', detail: 'The place: line 6, first character. Go there first.' },
        { title: 'error TS2322', detail: 'The number of this kind of error. You can search for it on the web.' },
        { title: 'Type \'string\' is not assignable to type \'number\'.', detail: 'The reason. The first type is what you gave. The second type is what was wanted there.' },
      ],
    },
    {
      kind: 'text',
      heading: 'You do not have to label everything',
      body: 'TypeScript can often work the type out by itself. After `let score = 10;` it already knows `score` is a number. This is called **inference**.\n\nAdd labels where TypeScript cannot guess. The most important place is a function\'s [[parameters]].',
    },
    {
      kind: 'code',
      heading: 'Types on functions',
      language: 'ts',
      code: 'function area(width: number, height: number): number {\n  return width * height;\n}\n\narea(3, 4);     // fine: 12\narea("3", 4);   // ✗ error',
      caption: 'Each parameter has a type. The `: number` after the brackets is the type of the result. The last line gives: Argument of type \'string\' is not assignable to parameter of type \'number\'.',
    },
    {
      kind: 'code',
      heading: 'Interfaces describe objects',
      language: 'ts',
      code: 'interface User {\n  name: string;\n  age: number;\n  email?: string;   // optional: may be missing\n}\n\nconst ada: User = { name: "Ada", age: 36 };   // fine\nconst bob: User = { name: "Bob" };            // ✗ error',
      caption: 'Bob has no age. TypeScript says: Property \'age\' is missing in type \'{ name: string; }\' but required in type \'User\'. Leaving out `email` is fine, because the `?` makes it an [[optional property]].',
    },
    {
      kind: 'code',
      heading: 'Types for arrays',
      language: 'ts',
      code: 'const prices: number[] = [5, 12, 8];\nconst names: string[] = ["Ada", "Bo"];\n\nprices.push(3);       // fine\nprices.push("3");     // ✗ error',
      caption: 'Read `number[]` as "a list of numbers". Every item has to be a number.',
    },
    {
      kind: 'code',
      heading: 'One of several types: a union',
      language: 'ts',
      code: 'let id: string | number = 7;\nid = "A-7";    // fine too\nid = true;     // ✗ error',
      caption: 'A [[union type]] allows several types. Read the line `|` as "or": text or a number. The value `true` is neither.',
    },
    {
      kind: 'code',
      heading: 'A name for a type',
      language: 'ts',
      code: 'type Theme = "light" | "dark";\n\nlet theme: Theme = "dark";\ntheme = "blue";   // ✗ error',
      caption: 'A [[type alias]] gives a type a name, so that you can use it again. This one is a union of exact values. Only these two texts fit. The error is: Type \'"blue"\' is not assignable to type \'Theme\'.',
    },
    {
      kind: 'trace',
      heading: 'The bug TypeScript would have caught',
      intro: 'This is plain JavaScript, with no types. Watch the typo on line 2 slip through silently.',
      code: 'function greet(user) {\n  return "Hello, " + user.nmae;\n}\nconst ada = { name: "Ada", age: 36 };\nconsole.log(greet(ada));\nconsole.log(greet("Ada"));',
      steps: [
        { line: 1, say: 'JavaScript learns the function `greet`. Nothing says what `user` should be.', vars: {} },
        { line: 4, say: 'An object with a name and an age.', vars: { ada: '{ name: "Ada", age: 36 }' } },
        { line: 2, say: '`greet(ada)` runs. `user.nmae` is a typo. There is no property called nmae, so JavaScript quietly gives `undefined`.', vars: { ada: '{ name: "Ada", age: 36 }', user: '{ name: "Ada", age: 36 }' } },
        { line: 5, say: 'No error at all. The wrong text is printed.', vars: { ada: '{ name: "Ada", age: 36 }' }, out: 'Hello, undefined' },
        { line: 6, say: 'Now `greet` gets plain text instead of an object. Text has no nmae property either.', vars: { ada: '{ name: "Ada", age: 36 }' }, out: 'Hello, undefined' },
        { line: 2, say: 'With TypeScript you would write `user: User`. The checker would underline `user.nmae` before running: Property \'nmae\' does not exist on type \'User\'.', vars: { ada: '{ name: "Ada", age: 36 }' } },
      ],
    },
    {
      kind: 'text',
      heading: 'Types disappear when the code runs',
      body: 'Browsers run JavaScript, not TypeScript. So a tool first **removes every type label**. What is left is plain JavaScript.\n\n`function area(width: number, height: number): number` becomes `function area(width, height)`.\n\nThis means types cost nothing while the program runs. It also means they cannot check anything while it runs.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'The type `any` switches the checker off',
      body: 'A value of type `any` can be used in every way, and TypeScript never complains. It is an escape hatch, and mistakes walk straight through it.\n\nAvoid `any`. If you truly do not know a type yet, there are safer choices, which later lessons show.',
    },
    {
      kind: 'summary',
      points: [
        'TypeScript is JavaScript with type labels. Its checker finds mistakes before the code runs.',
        'Write `name: type` to label a variable or a parameter. TypeScript can infer many types by itself.',
        'An interface describes an object\'s shape. A `?` marks a property that may be missing.',
        '`string | number` is a union: one of several types. `type` gives a type a name.',
        'The labels are removed before the code runs, so they cannot check values that arrive later.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Using `any` to make an error go away.', why: 'It switches checking off for that value, so the real mistake is hidden instead of fixed.', fix: 'Read the error and fix the type or the code. Give the value the type it really has.' },
    { mistake: 'Thinking TypeScript checks values while the program runs.', why: 'All type labels are removed first. Plain JavaScript runs, with no checks.', fix: 'Remember that types check your code, not the data a user types in.' },
    { mistake: 'Labelling everything, such as `let count: number = 0`.', why: 'TypeScript already infers that. Extra labels make code longer and harder to read.', fix: 'Label function parameters and object shapes. Let TypeScript infer simple variables.' },
    { mistake: 'Forgetting the `?` on a property that can be missing.', why: 'TypeScript then demands it everywhere, and you invent fake values just to please it.', fix: 'Mark it optional: `email?: string`.' },
  ],
  realWorld: [
    'Large apps use TypeScript so that renaming a property shows every place that must change.',
    'Code editors read the types to suggest property names as you type, and to show what a function expects.',
    'Teams describe shared data, such as a `User` or an `Order`, with interfaces that everyone uses.',
  ],
  activities: [
    {
      kind: 'quiz',
      id: 'ts-types-check',
      title: 'Read the Labels',
      brief: 'Decide what TypeScript accepts, what it rejects, and what plain JavaScript does.',
      difficulty: 2,
      xp: 80,
      passThreshold: 0.8,
      hints: ['Compare each value with the label it must fit.', 'A `?` means the property may be missing.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'Which line does TypeScript reject?',
          code: 'let total: number = 0;   // line 1\ntotal = total + 5;       // line 2\ntotal = "5";             // line 3\nlet label = "Total";     // line 4',
          options: [
            { id: 'a', text: 'Line 2', feedback: 'Adding 5 to a number gives a number, which fits.' },
            { id: 'b', text: 'Line 3' },
            { id: 'c', text: 'Line 4', feedback: 'TypeScript infers that `label` is a string. That is fine.' },
          ],
          correct: ['b'],
          explanation: '`total` is a number. `"5"` is text, so line 3 gives: Type \'string\' is not assignable to type \'number\'.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'Which of these objects fit the `Product` interface? Choose all that apply.',
          code: 'interface Product {\n  title: string;\n  price: number;\n  onSale?: boolean;\n}',
          options: [
            { id: 'a', text: '{ title: "Pen", price: 2 }' },
            { id: 'b', text: '{ title: "Pen", price: 2, onSale: true }' },
            { id: 'c', text: '{ title: "Pen" }', feedback: '`price` has no `?`, so it must be there.' },
            { id: 'd', text: '{ title: "Pen", price: "2" }', feedback: '`price` must be a number, not text.' },
          ],
          correct: ['a', 'b'],
          explanation: '`title` and `price` are required. `onSale` is optional, so it may be there or not.',
        },
        {
          id: 'q3', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? (This is plain JavaScript, with no types.)',
          code: 'const book = { title: "Dune", pages: 412 };\nconsole.log(book.titel);',
          accept: ['undefined'],
          explanation: 'There is no property called `titel`, so JavaScript gives `undefined`. TypeScript would have reported the typo before running.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept',
          prompt: 'When does TypeScript find a type mistake?',
          options: [
            { id: 'a', text: 'Before the code runs, while it reads your program.' },
            { id: 'b', text: 'Only when the wrong line runs.', feedback: 'That is how plain JavaScript behaves. TypeScript checks earlier.' },
            { id: 'c', text: 'Whenever a user types something wrong.', feedback: 'The labels are removed before running, so TypeScript never sees what users type.' },
          ],
          correct: ['a'],
          explanation: 'TypeScript checks your code ahead of time. Then the labels are removed, and plain JavaScript runs.',
        },
        {
          id: 'q5', type: 'choice', style: 'code-reading',
          prompt: 'What does this line describe?',
          code: 'type Size = "small" | "medium" | "large";',
          options: [
            { id: 'a', text: 'A type with exactly three allowed text values.' },
            { id: 'b', text: 'An array holding three strings.', feedback: 'An array would use square brackets. `|` means "or".' },
            { id: 'c', text: 'Any text at all.', feedback: 'Only these three exact values fit. `"huge"` would be an error.' },
          ],
          correct: ['a'],
          explanation: 'A union of exact values. A variable of type `Size` can only hold one of the three.',
        },
        {
          id: 'q6', type: 'choice', style: 'code-reading',
          prompt: 'What is left after TypeScript removes the types from this line?',
          code: 'function double(n: number): number { return n * 2; }',
          options: [
            { id: 'a', text: 'function double(n) { return n * 2; }' },
            { id: 'b', text: 'function double(n: number) { return n * 2; }', feedback: 'Every label goes, including the ones on parameters.' },
            { id: 'c', text: 'Nothing: TypeScript code cannot run.', feedback: 'It runs after the labels are removed.' },
          ],
          correct: ['a'],
          explanation: 'All type labels are removed. The plain JavaScript that remains is what runs.',
        },
      ],
    },
    {
      kind: 'match',
      id: 'ts-types-match',
      title: 'Label Maker',
      brief: 'Match each piece of TypeScript with what it means.',
      difficulty: 2,
      xp: 60,
      hints: ['`[]` after a type means "an array of".', '`|` means "or".'],
      targets: [
        { id: 'arr', label: 'An array of numbers' },
        { id: 'union', label: 'Text or a number' },
        { id: 'opt', label: 'A property that may be missing' },
        { id: 'result', label: 'The type of a function\'s result' },
      ],
      cards: [
        { id: 'c1', label: 'number[]', targetId: 'arr', wrongFeedback: 'The square brackets after a type mean "a list of these".' },
        { id: 'c2', label: 'string | number', targetId: 'union', wrongFeedback: 'The `|` joins two types: either one fits.' },
        { id: 'c3', label: 'nickname?: string', targetId: 'opt', wrongFeedback: 'The `?` after the name marks it as optional.' },
        { id: 'c4', label: 'function f(): boolean', targetId: 'result', wrongFeedback: 'A type after the brackets of a function describes what it gives back.' },
      ],
    },
    {
      kind: 'debug',
      id: 'ts-types-cart',
      title: 'The NaN Cart',
      brief: 'The cart total shows NaN. TypeScript would have caught this. Find the mistake and fix it.',
      difficulty: 2,
      xp: 110,
      hints: ['Compare the property names in the code with the item shape in the evidence.', 'Reading a property that does not exist gives undefined. A number times undefined is NaN.'],
      ticket: {
        title: 'Cart total says "NaN"',
        reporter: 'Shop support',
        severity: 'high',
        body: 'Customers see "Total: NaN" at the checkout. The prices on each item look right.',
      },
      evidence: [
        { label: 'The item shape, from the TypeScript version of the code', content: 'interface Item {\n  name: string;\n  price: number;\n  qty: number;\n}' },
        { label: 'What the checker said', content: 'Property \'quantity\' does not exist on type \'Item\'.' },
      ],
      buggyCode: '// Every item looks like: { name: "Pen", price: 2, qty: 3 }\nfunction cartTotal(items) {\n  let total = 0;\n  for (const item of items) {\n    total = total + item.price * item.quantity;\n  }\n  return total;\n}\n\nconsole.log(cartTotal([{ name: "Pen", price: 2, qty: 3 }]));   // should be 6\n',
      tests: [
        givesBack('t1', 'cartTotal([{ name: "Pen", price: 2, qty: 3 }])', 6, 'One item: 3 pens at 2 each cost 6'),
        givesBack('t2', 'cartTotal([{ name: "Pen", price: 2, qty: 3 }, { name: "Pad", price: 5, qty: 1 }])', 11, 'Two items are added together: 6 and 5 make 11'),
        givesBack('t3', 'cartTotal([])', 0, 'An empty cart costs 0'),
      ],
      rootCause: 'The code read `item.quantity`, but items have `qty`. A missing property gives `undefined`, and `2 * undefined` is NaN. With `items: Item[]`, TypeScript reports the wrong name before the code ever runs.',
      solution: '// Every item looks like: { name: "Pen", price: 2, qty: 3 }\nfunction cartTotal(items) {\n  let total = 0;\n  for (const item of items) {\n    total = total + item.price * item.qty;\n  }\n  return total;\n}\n\nconsole.log(cartTotal([{ name: "Pen", price: 2, qty: 3 }]));   // 6\n',
      solutionAfterAttempts: 3,
    },
  ],
  masteryRequires: ['ts-types-check', 'ts-types-cart'],
};

/* ================================================================== */
/* js.generics                                                          */
/* ================================================================== */

const generics: Lesson = {
  estimatedMinutes: 35,
  objectives: [
    { id: 'o1', text: 'Explain why a function like `first(list)` needs a type parameter.' },
    { id: 'o2', text: 'Read and write a generic function such as `first<T>(list: T[]): T | undefined`.' },
    { id: 'o3', text: 'Predict the type TypeScript infers when you call a generic function.' },
    { id: 'o4', text: 'Limit a type parameter with `extends`, so only fitting types are allowed.' },
  ],
  newTerms: [
    { term: 'generic', plain: 'A function or type with a blank for a type. You fill in the blank each time you use it.', concept: 'generics' },
    { term: 'type parameter', plain: 'The blank itself, usually called `T`. It is written in angle brackets: `<T>`.', concept: 'generics' },
    { term: 'constraint', plain: 'A rule on a type parameter, written with `extends`, such as "T must have a length".' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A box with a blank label',
      intro: 'A shop sells storage boxes with a label that reads "Box of ______". You write in what goes inside. One box design works for anything.',
      pairs: [
        { icon: '📦', everyday: 'A box labelled "Box of ______"', idea: 'A [[generic]] type such as `Box<T>`' },
        { icon: '✍️', everyday: 'The blank on the label', idea: 'The [[type parameter]] `T`' },
        { icon: '🧦', everyday: 'Writing "socks" in the blank', idea: 'Filling the blank: `Box<string>`' },
        { icon: '🚫', everyday: 'Only socks go in the sock box', idea: 'TypeScript checks that everything fits the filled-in type' },
        { icon: '🏭', everyday: 'One design for socks, books and toys', idea: 'One definition that works for every type' },
      ],
      limits: 'A real label can be ignored. TypeScript checks every single use. Also, the blank is for a type, never for a value.',
    },
    {
      kind: 'text',
      heading: 'The problem',
      body: 'Here is a function that gives back the first item of an array: `function first(list) { return list[0]; }`.\n\nWhat type should `list` be? If you write `number[]`, it only works for numbers. If you write `any[]`, TypeScript forgets what comes out.\n\nYou want to say: "whatever kind of item goes in, the same kind comes out".',
    },
    {
      kind: 'code',
      heading: 'The long way: one function for each type',
      language: 'ts',
      code: 'function firstNumber(list: number[]): number | undefined {\n  return list[0];\n}\nfunction firstWord(list: string[]): string | undefined {\n  return list[0];\n}',
      caption: 'The same code twice. Only the type is different: `number` in one, `string` in the other. That is the part we turn into a blank.',
    },
    {
      kind: 'code',
      heading: 'A generic function',
      language: 'ts',
      code: 'function first<T>(list: T[]): T | undefined {\n  return list[0];\n}\n\nconst n = first([10, 20, 30]);      // n: number | undefined\nconst s = first(["red", "green"]);  // s: string | undefined',
      caption: '`<T>` adds a blank called T. `list: T[]` means "an array of T". The result is a T, or `undefined` when the array is empty.',
    },
    {
      kind: 'steps',
      heading: 'Piece by piece: function first<T>(list: T[]): T | undefined',
      steps: [
        { title: '`first<T>`', detail: 'The function has one blank, and its name is T.' },
        { title: '`list: T[]`', detail: 'The input is a list. Its items have the type from the blank.' },
        { title: '`: T | undefined`', detail: 'The result has the same type as one item, or it is `undefined`.' },
        { title: 'Now put `number` in the blank', detail: 'Replace every T: `list: number[]` goes in, and `number | undefined` comes out. That is `firstNumber` from above.' },
      ],
    },
    {
      kind: 'text',
      heading: 'TypeScript fills in the blank for you',
      body: 'You rarely write the type yourself. TypeScript looks at what you pass in. `[10, 20, 30]` is an array of numbers, so T becomes `number`.\n\nYou may also fill it in by hand: `first<string>(names)`. This is useful when TypeScript cannot guess.\n\nThe name `T` is just a habit. It is short for "type". You can use any name, such as `Item`.',
    },
    {
      kind: 'trace',
      heading: 'One function, many types',
      intro: 'The types are gone when this runs. Watch the same code handle numbers, text and objects. TypeScript knows a different result type for each call.',
      code: 'function first(list) {\n  return list[0];\n}\nfunction wrap(value) {\n  return { value: value };\n}\nconsole.log(first([10, 20, 30]));\nconsole.log(first(["red", "green"]));\nconsole.log(wrap(true));\nconsole.log(first([]));',
      steps: [
        { line: 1, say: 'In TypeScript this is `first<T>(list: T[]): T | undefined`. After the types are removed, it is plain code.', vars: {} },
        { line: 4, say: 'In TypeScript: `wrap<T>(value: T): { value: T }`.', vars: {} },
        { line: 7, say: 'T is `number` here, so TypeScript knows the result is a number.', vars: {}, out: '10' },
        { line: 8, say: 'Same code, but now T is `string`.', vars: {}, out: 'red' },
        { line: 9, say: 'T is `boolean`. The result has the type `{ value: boolean }`.', vars: {}, out: '{ value: true }' },
        { line: 10, say: 'An empty array has no first item. This is why the result type includes `| undefined`.', vars: {}, out: 'undefined' },
      ],
    },
    {
      kind: 'text',
      heading: 'Generic types',
      body: 'Types can have blanks too. You have used one without knowing it: `number[]` is a short way to write `Array<number>`.\n\nYou can also write your own. The next example is a box with a label. The blank decides what may go inside.',
    },
    {
      kind: 'code',
      heading: 'Box<T>: your own generic type',
      language: 'ts',
      code: 'interface Box<T> {\n  label: string;\n  value: T;\n}\n\nconst age: Box<number> = { label: "age", value: 36 };\nconst nick: Box<string> = { label: "nickname", value: "Ada" };\nconst bad: Box<number> = { label: "age", value: "old" };   // ✗ error',
      caption: 'In the last line, TypeScript says: Type \'string\' is not assignable to type \'number\'.',
    },
    {
      kind: 'text',
      heading: 'Rules for the blank: constraints',
      body: 'Sometimes not every type makes sense. A function that compares lengths needs values that **have** a length.\n\nA [[constraint]] says so: `<T extends { length: number }>`. Read `extends` as "must have at least".',
    },
    {
      kind: 'code',
      heading: 'Only things with a length',
      language: 'ts',
      code: 'function longest<T extends { length: number }>(a: T, b: T): T {\n  return a.length >= b.length ? a : b;\n}\n\nlongest("apple", "fig");    // fine: text has a length\nlongest([1, 2], [3]);       // fine: arrays have a length\nlongest(10, 20);            // ✗ error',
      caption: 'Numbers have no length. The error is: Argument of type \'number\' is not assignable to parameter of type \'{ length: number; }\'.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Only add a type parameter when it links things',
      body: 'A type parameter earns its place when it connects two things. For example, the type going in matches the type coming out.\n\nIf `T` appears only once, you probably do not need it. A plain type is simpler.',
    },
    {
      kind: 'summary',
      points: [
        'A generic has a blank for a type, written `<T>`. You fill it in each time you use it.',
        '`first<T>(list: T[]): T | undefined` says "the same kind of item comes out as goes in".',
        'TypeScript usually fills in T by looking at what you pass.',
        'Types can be generic too: `Array<number>`, or your own `Box<T>`.',
        '`extends` adds a constraint: only types that fit the rule are allowed.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Using `any` instead of a type parameter.', why: '`any` loses the type. After `first(numbers)`, TypeScript no longer knows the result is a number.', fix: 'Use `<T>` so the type going in is carried through to the result.' },
    { mistake: 'Adding `<T>` when T is used only once.', why: 'It links nothing, so it only makes the code harder to read.', fix: 'Use a plain type, such as `string`.' },
    { mistake: 'Using a property of T that not every type has, such as `value.length`.', why: 'T could be a number, which has no length. TypeScript reports an error.', fix: 'Add a constraint: `<T extends { length: number }>`.' },
    { mistake: 'Forgetting that an empty array has no first item.', why: '`list[0]` gives `undefined` for `[]`, and later code may crash on it.', fix: 'Include `| undefined` in the result type, and check for it.' },
  ],
  realWorld: [
    '`Array<T>` is a generic: one definition works for arrays of numbers, text or users.',
    'Helper functions such as "group these items" or "find the last one" are written once as generics.',
    'Generic types describe wrappers, such as `Box<T>` or a list of saved items of any kind.',
  ],
  activities: [
    {
      kind: 'quiz',
      id: 'generics-check',
      title: 'Fill in the Blank',
      brief: 'Work out what T becomes, and what TypeScript accepts.',
      difficulty: 3,
      xp: 90,
      passThreshold: 0.8,
      hints: ['Look at what is passed in: that decides T.', 'An empty array is why many results include `| undefined`.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'What type does TypeScript give `x`?',
          code: 'function first<T>(list: T[]): T | undefined {\n  return list[0];\n}\nconst x = first([true, false]);',
          options: [
            { id: 'a', text: 'boolean | undefined' },
            { id: 'b', text: 'any', feedback: 'The point of the type parameter is that the type is kept, not lost.' },
            { id: 'c', text: 'boolean[]', feedback: 'The function gives back one item, not the whole array.' },
          ],
          correct: ['a'],
          explanation: 'The array holds booleans, so T is `boolean`. The result is `T | undefined`.',
        },
        {
          id: 'q2', type: 'fill', style: 'fill-gap',
          prompt: 'Fill the gap so the function gives back the same type it was given.',
          code: 'function same<T>(value: T): ____ {\n  return value;\n}',
          accept: ['T'],
          explanation: 'The result has the same type as the input, so it is `T`.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading',
          prompt: 'Which line does TypeScript reject?',
          code: 'interface Box<T> { value: T; }\nconst a: Box<string> = { value: "hi" };   // line 2\nconst b: Box<number> = { value: 7 };      // line 3\nconst c: Box<number> = { value: "7" };    // line 4',
          options: [
            { id: 'a', text: 'Line 2', feedback: 'T is `string` and "hi" is text, so it fits.' },
            { id: 'b', text: 'Line 3', feedback: 'T is `number` and 7 is a number, so it fits.' },
            { id: 'c', text: 'Line 4' },
          ],
          correct: ['c'],
          explanation: 'T is `number`, but `"7"` is text. TypeScript says: Type \'string\' is not assignable to type \'number\'.',
        },
        {
          id: 'q4', type: 'choice', style: 'code-reading',
          prompt: 'Which calls does TypeScript accept? Choose all that apply.',
          code: 'function size<T extends { length: number }>(value: T): number {\n  return value.length;\n}',
          options: [
            { id: 'a', text: 'size("hello")' },
            { id: 'b', text: 'size([1, 2, 3])' },
            { id: 'c', text: 'size(42)', feedback: 'A number has no length, so it breaks the constraint.' },
            { id: 'd', text: 'size(true)', feedback: 'A boolean has no length either.' },
          ],
          correct: ['a', 'b'],
          explanation: 'The constraint says T must have a `length`. Text and arrays do. Numbers and booleans do not.',
        },
        {
          id: 'q5', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? (Plain JavaScript: the types are gone.)',
          code: 'function first(list) {\n  return list[0];\n}\nconsole.log(first([]));',
          accept: ['undefined'],
          explanation: 'An empty array has nothing at position 0, so the result is `undefined`.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept',
          prompt: 'Why is `first<T>(list: T[]): T` better than `first(list: any[]): any`?',
          options: [
            { id: 'a', text: 'TypeScript keeps track of the item type, so it can check how you use the result.' },
            { id: 'b', text: 'It makes the code run faster.', feedback: 'All types are removed before running. They change nothing about speed.' },
            { id: 'c', text: 'It stops the array from being empty.', feedback: 'Types cannot stop an array from being empty.' },
          ],
          correct: ['a'],
          explanation: 'With `any`, the type is lost. With T, a list of numbers gives back a number, and TypeScript checks it.',
        },
      ],
    },
    {
      kind: 'code',
      id: 'generics-lab',
      title: 'Works for Anything',
      brief: 'Write two helpers that work for any kind of value, like generic functions do.',
      difficulty: 2,
      xp: 120,
      hints: [
        'The last item is at position `list.length - 1`. For an empty list, that is position -1, which gives undefined.',
        'For `repeat`, start with an empty array and push the value inside a loop.',
      ],
      starterCode: '// In TypeScript these would be:\n//   function lastItem<T>(list: T[]): T | undefined\n//   function repeat<T>(value: T, times: number): T[]\n// The types are gone in JavaScript, but the idea is the same:\n// they must work for ANY kind of value.\n\n// 1. lastItem(list): give back the last item, or undefined for an empty list.\nfunction lastItem(list) {\n  // your code here\n}\n\n// 2. repeat(value, times): give back a new array that holds value, times times.\nfunction repeat(value, times) {\n  // your code here\n}\n\nconsole.log(lastItem([1, 2, 3]));   // 3\nconsole.log(repeat("hi", 2));       // [ "hi", "hi" ]\n',
      tests: [
        givesBack('t1', 'lastItem([1, 2, 3])', 3, 'lastItem works for numbers: [1, 2, 3] gives 3'),
        givesBack('t2', 'lastItem(["a", "b"])', 'b', 'lastItem works for text: ["a", "b"] gives "b"'),
        check('t3', 'lastItem works for a list of one item, and gives undefined for an empty list', 'const one = lastItem([7]); if (one !== 7) throw new Error("lastItem([7]) gave back " + one + "."); const none = lastItem([]); if (none !== undefined) throw new Error("lastItem([]) gave back " + none + ".");'),
        givesBack('t4', 'repeat("hi", 2)', ['hi', 'hi'], 'repeat("hi", 2) gives [ "hi", "hi" ]'),
        givesBack('t5', '[repeat(0, 3), repeat(true, 1)]', [[0, 0, 0], [true]], 'repeat works for numbers and for true: [ 0, 0, 0 ] and [ true ]'),
        givesBack('t6', 'repeat("x", 0)', [], 'repeat("x", 0) gives an empty array'),
      ],
      solution: 'function lastItem(list) {\n  return list[list.length - 1];\n}\n\nfunction repeat(value, times) {\n  const result = [];\n  for (let i = 0; i < times; i++) {\n    result.push(value);\n  }\n  return result;\n}\n\nconsole.log(lastItem([1, 2, 3]));   // 3\nconsole.log(repeat("hi", 2));       // [ "hi", "hi" ]\n',
      solutionAfterAttempts: 3,
    },
  ],
  masteryRequires: ['generics-check', 'generics-lab'],
};

/* ================================================================== */
/* js.narrowing                                                         */
/* ================================================================== */

const narrowing: Lesson = {
  estimatedMinutes: 35,
  objectives: [
    { id: 'o1', text: 'Explain why TypeScript rejects `value.toUpperCase()` when `value` is `string | number`.' },
    { id: 'o2', text: 'Narrow a union with `typeof`, `===`, truthiness, `in` and `Array.isArray`.' },
    { id: 'o3', text: 'Predict the type of a value inside each branch of an `if`.' },
    { id: 'o4', text: 'Use an early `return` so the rest of a function knows the narrower type.' },
  ],
  newTerms: [
    { term: 'narrowing', plain: 'Making a type more exact with a check. After `typeof x === "string"`, TypeScript knows x is a string.', concept: 'narrowing' },
    { term: 'type guard', plain: 'The check that does the narrowing, such as `typeof x === "number"`.', concept: 'narrowing' },
    { term: 'control flow', plain: 'The path the program takes through ifs and returns. TypeScript follows it to know each type.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'The mystery gift',
      intro: 'Someone hands you a wrapped gift. You know it is either a book or a scarf. You would not try to wear it before you peek.',
      pairs: [
        { icon: '🎁', everyday: 'A gift that is a book or a scarf', idea: 'A value of type `string | number`' },
        { icon: '👀', everyday: 'Peeking under the wrapping', idea: 'A [[type guard]]: `typeof value === "string"`' },
        { icon: '📖', everyday: 'It is a book, so you read it', idea: 'Inside the `if`, TypeScript knows it is a string' },
        { icon: '🧣', everyday: 'Not a book? Then it is the scarf', idea: 'In the `else`, TypeScript knows it is a number' },
      ],
      limits: 'You can peek in many ways. TypeScript only trusts checks it can see written in the code. A comment such as "this is text" does not count.',
    },
    {
      kind: 'text',
      heading: 'A union limits what you can do',
      body: 'A value of type `string | number` might be either. So TypeScript only allows things that work for **both**.\n\nHere are three built-in tools, as an example:\n\n- `toUpperCase()` belongs to text. `"hi".toUpperCase()` gives `"HI"`.\n- `toFixed(1)` belongs to numbers. `(2.345).toFixed(1)` gives the text `"2.3"`, with one digit after the point.\n- `toString()` turns a value into text. Both have it.\n\nSo with `string | number`, TypeScript allows only the last one.',
    },
    {
      kind: 'code',
      heading: 'Not allowed: it could be a number',
      language: 'ts',
      code: 'function shout(value: string | number) {\n  return value.toUpperCase();   // ✗ error\n}',
      caption: 'The error is: Property \'toUpperCase\' does not exist on type \'string | number\'. Then: Property \'toUpperCase\' does not exist on type \'number\'.',
    },
    {
      kind: 'text',
      heading: 'Check first, then use',
      body: 'The fix is to check which type you have. You already know the check: `typeof`.\n\nTypeScript follows the [[control flow]] of your code. Inside `if (typeof value === "string")`, it knows `value` is a string. Past that `if`, only `number` is left.\n\nThis is called [[narrowing]]: the type gets more exact.',
    },
    {
      kind: 'code',
      heading: 'Allowed: checked first',
      language: 'ts',
      code: 'function shout(value: string | number) {\n  if (typeof value === "string") {\n    return value.toUpperCase();   // value: string\n  }\n  return value.toFixed(1);        // value: number\n}',
      caption: 'After the `return` inside the `if`, any code below can only be reached with a number.',
    },
    {
      kind: 'trace',
      heading: 'Narrowing at work',
      intro: 'The types are gone when this runs, but the checks remain. Each check picks the right path for the value.',
      code: 'function describe(value) {\n  if (typeof value === "string") {\n    return "Text of length " + value.length;\n  }\n  return "Number doubled: " + value * 2;\n}\nconsole.log(describe("hello"));\nconsole.log(describe(21));',
      steps: [
        { line: 1, say: 'In TypeScript: `describe(value: string | number)`.', vars: {} },
        { line: 7, say: 'Call it with "hello".', vars: { value: '"hello"' } },
        { line: 2, say: '`typeof value` is "string". The check is true.', vars: { value: '"hello"' } },
        { line: 3, say: 'Here TypeScript knows `value` is a string, so `.length` is allowed.', vars: { value: '"hello"' } },
        { line: 7, say: 'The result is printed.', vars: {}, out: 'Text of length 5' },
        { line: 8, say: 'Now call it with 21.', vars: { value: '21' } },
        { line: 2, say: '`typeof value` is "number". The check is false, so the `if` block is skipped.', vars: { value: '21' } },
        { line: 5, say: 'Only `number` is left, so TypeScript allows `value * 2`.', vars: { value: '21' } },
        { line: 8, say: 'The result is printed.', vars: {}, out: 'Number doubled: 42' },
      ],
    },
    {
      kind: 'text',
      heading: 'More type guards',
      body: '`typeof` tells strings, numbers and booleans apart. For other jobs there are other checks:\n\n- **Truthiness**: `if (name)` rules out `undefined`, `null` and `""`. Careful with numbers: it rules out 0 as well.\n- **`===`**: after `if (size === "small")`, TypeScript knows `size` is exactly `"small"`.\n- **`in`**: `"email" in contact` is true when the object has an `email` property.\n- **`Array.isArray(x)`** tells an array apart from a single value.\n\nYou may also see `instanceof`. It works with a kind of object that a later lesson shows.',
    },
    {
      kind: 'code',
      heading: 'What the checks answer',
      language: 'js',
      code: 'console.log(typeof "hi");                  // string\nconsole.log(typeof 42);                    // number\nconsole.log(typeof [1, 2]);                // object: not "array"!\nconsole.log(typeof null);                  // object: a surprise\n\nconsole.log(Array.isArray([1, 2]));        // true\nconsole.log("email" in { phone: "555" });  // false',
      caption: '`typeof` has no answer for lists. That is why `Array.isArray` exists.',
    },
    {
      kind: 'code',
      heading: 'The in operator',
      language: 'ts',
      code: 'type Contact = { email: string } | { phone: string };\n\nfunction reach(contact: Contact) {\n  if ("email" in contact) {\n    return "Emailing " + contact.email;   // has email\n  }\n  return "Calling " + contact.phone;      // has phone\n}',
      caption: 'Each object type has a different property. `in` checks which one is there.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'typeof null is "object"',
      body: 'An old quirk of JavaScript: `typeof null` gives `"object"`. So `typeof x === "object"` does not rule out `null`.\n\nAdd a second check: `typeof x === "object" && x !== null`.',
    },
    {
      kind: 'summary',
      points: [
        'With a union, TypeScript only allows what works for every type in it.',
        'A check such as `typeof x === "string"` narrows the type inside that branch.',
        'TypeScript follows ifs and returns. After an early return, only the other types are left.',
        'Other guards: truthiness, `===`, `in` and `Array.isArray`.',
        '`typeof null` is "object", so check for `null` separately.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Checking with `typeof x === "array"`.', why: '`typeof` an array gives "object". There is no "array" answer, so the check is never true.', fix: 'Use `Array.isArray(x)`.' },
    { mistake: 'Using `if (count)` to rule out `undefined` when count is a number.', why: '0 is falsy too, so a real count of 0 is treated as missing.', fix: 'Compare exactly: `if (count !== undefined)`.' },
    { mistake: 'Forgetting that `typeof null` is "object".', why: 'Code then reads a property of `null` and crashes with a TypeError.', fix: 'Check `x !== null` as well.' },
    { mistake: 'Writing the check in one function and using the value in another.', why: 'TypeScript narrows inside the branch it can see. The other function still sees the wide union.', fix: 'Pass the already-narrowed value, or check where you use it.' },
  ],
  realWorld: [
    'A search box may give a number or some text. Code narrows it before formatting it.',
    'Settings that accept "one value or a list" use `Array.isArray` to handle both forms.',
    'Contact forms that allow email or phone use `in` to pick the right way to reach someone.',
  ],
  activities: [
    {
      kind: 'quiz',
      id: 'narrowing-check',
      title: 'Peek Inside',
      brief: 'Work out the type at each point, and which checks narrow correctly.',
      difficulty: 3,
      xp: 90,
      passThreshold: 0.8,
      hints: ['Ask: which types can still reach this line?', 'Remember the quirks of `typeof` for arrays and `null`.'],
      questions: [
        {
          id: 'q1', type: 'fill', style: 'fill-gap',
          prompt: 'In TypeScript, what is the type of `id` on the marked line? Type the type.',
          code: 'function show(id: string | number) {\n  if (typeof id === "number") {\n    return id.toFixed(0);\n  }\n  return id;   // ← here: ____\n}',
          accept: ['string'],
          explanation: 'Numbers leave through the early `return`. Only `string` can reach the last line.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'Which line does TypeScript reject?',
          code: 'function f(x: string | number) {\n  x.toString();       // line 2\n  x.toUpperCase();    // line 3\n  if (typeof x === "string") {\n    x.toUpperCase();  // line 5\n  }\n}',
          options: [
            { id: 'a', text: 'Line 2', feedback: 'Both strings and numbers have `toString`, so it is allowed.' },
            { id: 'b', text: 'Line 3' },
            { id: 'c', text: 'Line 5', feedback: 'Inside the `if`, x has been narrowed to a string.' },
          ],
          correct: ['b'],
          explanation: 'On line 3, x could still be a number, and numbers have no `toUpperCase`.',
        },
        {
          id: 'q3', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'console.log(typeof [1, 2, 3]);',
          accept: ['object'],
          explanation: 'Arrays are objects, so `typeof` gives "object". Use `Array.isArray` to spot an array.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept',
          prompt: 'Which check safely rules out both `null` and non-objects?',
          options: [
            { id: 'a', text: 'typeof x === "object" && x !== null' },
            { id: 'b', text: 'typeof x === "object"', feedback: '`typeof null` is also "object", so `null` gets through.' },
            { id: 'c', text: 'x === "object"', feedback: 'That compares x with the text "object". It does not check its type.' },
          ],
          correct: ['a'],
          explanation: 'Because of the `typeof null` quirk, you need the extra `x !== null`.',
        },
        {
          id: 'q5', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'function reach(contact) {\n  if ("email" in contact) {\n    return "Email";\n  }\n  return "Phone";\n}\nconsole.log(reach({ phone: "555-0100" }));',
          accept: ['Phone'],
          explanation: 'The object has no `email` property, so `in` gives false and the function gives back "Phone".',
        },
        {
          id: 'q6', type: 'choice', style: 'predict-output',
          prompt: 'A score can be a number or `undefined`. What does this print?',
          code: 'function label(score) {\n  if (score) {\n    return "Score: " + score;\n  }\n  return "No score yet";\n}\nconsole.log(label(0));',
          options: [
            { id: 'a', text: 'Score: 0', feedback: '0 is falsy, so the `if` block is skipped.' },
            { id: 'b', text: 'No score yet' },
            { id: 'c', text: 'undefined', feedback: 'Both paths give back text.' },
          ],
          correct: ['b'],
          explanation: '0 is falsy, so a real score of 0 is treated as missing. `score !== undefined` would be the correct check.',
        },
      ],
    },
    {
      kind: 'code',
      id: 'narrowing-lab',
      title: 'One of Several',
      brief: 'Each function gets a value that could be more than one type. Check which one you have, then handle it.',
      difficulty: 3,
      xp: 130,
      hints: [
        'In `formatId`, use `typeof id === "number"`. `.toUpperCase()` makes text into capitals.',
        'In `contactLine`, use `"email" in contact`.',
        'In `toList`, use `Array.isArray(value)`. Wrap a single value as `[value]`.',
      ],
      starterCode: '// 1. formatId(id): id is a string OR a number.\n//    Number: give back "#" and the number, such as "#42".\n//    String: give back the text in capital letters, such as "AB-7".\nfunction formatId(id) {\n  // your code here\n}\n\n// 2. contactLine(contact): contact is { email: "..." } OR { phone: "..." }.\n//    Give back "Email: ..." or "Phone: ...".\nfunction contactLine(contact) {\n  // your code here\n}\n\n// 3. toList(value): value is one item OR an array of items.\n//    Always give back an array.\nfunction toList(value) {\n  // your code here\n}\n\nconsole.log(formatId(42));                     // #42\nconsole.log(contactLine({ phone: "555-0100" })); // Phone: 555-0100\nconsole.log(toList("a"));                      // [ "a" ]\n',
      tests: [
        givesBack('t1', 'formatId(42)', '#42'),
        givesBack('t2', 'formatId("ab-7")', 'AB-7'),
        givesBack('t3', 'contactLine({ email: "ada@example.com" })', 'Email: ada@example.com', 'contactLine works for an email'),
        givesBack('t4', 'contactLine({ phone: "555-0100" })', 'Phone: 555-0100', 'contactLine works for a phone number'),
        givesBack('t5', 'toList("a")', ['a'], 'toList wraps a single value in an array: "a" becomes [ "a" ]'),
        givesBack('t6', 'toList([1, 2])', [1, 2], 'toList gives back an array as it is'),
      ],
      solution: 'function formatId(id) {\n  if (typeof id === "number") {\n    return "#" + id;\n  }\n  return id.toUpperCase();\n}\n\nfunction contactLine(contact) {\n  if ("email" in contact) {\n    return "Email: " + contact.email;\n  }\n  return "Phone: " + contact.phone;\n}\n\nfunction toList(value) {\n  if (Array.isArray(value)) {\n    return value;\n  }\n  return [value];\n}\n\nconsole.log(formatId(42));                     // #42\nconsole.log(contactLine({ phone: "555-0100" })); // Phone: 555-0100\nconsole.log(toList("a"));                      // [ "a" ]\n',
      solutionAfterAttempts: 3,
    },
  ],
  masteryRequires: ['narrowing-check', 'narrowing-lab'],
};

/* ================================================================== */
/* js.discriminated-unions                                              */
/* ================================================================== */

const discriminatedUnions: Lesson = {
  estimatedMinutes: 45,
  objectives: [
    { id: 'o1', text: 'Spot an object type that allows impossible combinations of properties.' },
    { id: 'o2', text: 'Model each state as its own object type with a shared `kind` field.' },
    { id: 'o3', text: 'Handle every state with a `switch` on that field.' },
    { id: 'o4', text: 'Use a `never` check so TypeScript reports a state you forgot.' },
  ],
  newTerms: [
    { term: 'discriminated union', plain: 'A union of object types that all share one field, such as `kind`, with a different exact value in each.', concept: 'discriminated-unions' },
    { term: 'literal type', plain: 'A type that allows exactly one value, such as `"loading"` or `42`.' },
    { term: 'never', plain: 'The type with no values at all. A value can only be `never` in code that can never run.' },
    { term: 'exhaustive', plain: 'Covering every case. An exhaustive switch has a branch for every possible state.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Order tickets in a restaurant',
      intro: 'A restaurant uses paper tickets for orders. Each ticket has one box ticked: "dine in" or "delivery". The ticked box decides what else the ticket must say.',
      pairs: [
        { icon: '🧾', everyday: 'Every ticket has one box ticked', idea: 'Every object has a shared `kind` field' },
        { icon: '🍽️', everyday: 'Dine-in tickets have a table number', idea: '`{ kind: "dineIn", table: 4 }`' },
        { icon: '🛵', everyday: 'Delivery tickets have an address', idea: '`{ kind: "delivery", address: "..." }`' },
        { icon: '🍳', everyday: 'The cook reads the ticked box first', idea: '`switch (order.kind)` picks the right branch' },
        { icon: '🚫', everyday: 'A ticket cannot be both at once', idea: 'Impossible combinations cannot be written' },
      ],
      limits: 'A paper ticket can still be filled in wrongly. TypeScript checks every object your code builds. It cannot check data that arrives while the program runs.',
    },
    {
      kind: 'text',
      heading: 'The problem: a bag of optional properties',
      body: 'Imagine a screen that loads photos. A first try at its type might be:\n\n`{ loading: boolean; photos?: string[]; error?: string }`\n\nThis allows nonsense. It could be loading **and** have an error. It could be finished with neither photos nor an error. Every part of your code must guard against these impossible mixes.',
    },
    {
      kind: 'code',
      heading: 'One type per state',
      language: 'ts',
      code: 'type LoadState =\n  | { status: "loading" }\n  | { status: "done"; photos: string[] }\n  | { status: "failed"; message: string };',
      caption: 'Three states, each with exactly the fields it needs. `"loading"` here is a literal type: the only value allowed is that exact text.',
    },
    {
      kind: 'text',
      heading: 'The shared field is the label',
      body: 'Every option has a `status` field with a different [[literal type]]. That makes it a [[discriminated union]]. The shared field is called the **discriminant**.\n\nNow impossible states cannot be written. `{ status: "loading", message: "x" }` is an error. A done state without photos is an error too.\n\nThe label is often text. It can also be `true` or `false`, such as a field `ok` that says whether something worked.',
    },
    {
      kind: 'text',
      heading: 'A new tool: switch',
      body: 'To handle the states, you could write a chain of `if` and `else if`. Each one compares the same label with another text.\n\nJavaScript has a tidier form for exactly that. It is called `switch`. You name the value once, and then list the cases.',
    },
    {
      kind: 'code',
      heading: 'The same choice, written twice',
      language: 'js',
      code: 'const light = "green";\n\n// The way you know:\nif (light === "red") {\n  console.log("Stop");\n} else if (light === "green") {\n  console.log("Go");\n} else {\n  console.log("Look out");\n}\n\n// The same with switch:\nswitch (light) {\n  case "red":\n    console.log("Stop");\n    break;\n  case "green":\n    console.log("Go");\n    break;\n  default:\n    console.log("Look out");\n}',
      caption: 'Each `case` ends with a colon. `default` is the `else`. `break` leaves the switch. Without it, JavaScript would run on into the next case. Inside a function, `return` leaves it too, so you need no `break`.',
    },
    {
      kind: 'code',
      heading: 'switch narrows to one state',
      language: 'ts',
      code: 'function render(state: LoadState): string {\n  switch (state.status) {\n    case "loading":\n      return "Loading…";\n    case "done":\n      return state.photos.length + " photos";   // has photos\n    case "failed":\n      return "Error: " + state.message;         // has message\n  }\n}',
      caption: 'In each `case`, TypeScript knows exactly which state you have. It lets you use only that state\'s fields.',
    },
    {
      kind: 'trace',
      heading: 'Each state takes its own path',
      intro: 'The types are gone when this runs. The `switch` reads the label and takes the matching branch.',
      code: 'function render(state) {\n  switch (state.status) {\n    case "loading":\n      return "Loading…";\n    case "done":\n      return "Got " + state.photos.length + " photos";\n    case "failed":\n      return "Error: " + state.message;\n  }\n}\nconsole.log(render({ status: "loading" }));\nconsole.log(render({ status: "done", photos: ["a.jpg", "b.jpg"] }));\nconsole.log(render({ status: "failed", message: "Offline" }));',
      steps: [
        { line: 1, say: 'In TypeScript: `render(state: LoadState): string`.', vars: {} },
        { line: 11, say: 'First, a loading state.', vars: { state: '{ status: "loading" }' } },
        { line: 3, say: 'The label is "loading". This state has no other fields, and needs none.', vars: { state: '{ status: "loading" }' } },
        { line: 11, say: 'Printed.', vars: {}, out: 'Loading…' },
        { line: 5, say: 'Next, a done state. The label is "done", so TypeScript knows `photos` exists.', vars: { state: '{ status: "done", photos: [ "a.jpg", "b.jpg" ] }' } },
        { line: 12, say: 'Two photos.', vars: {}, out: 'Got 2 photos' },
        { line: 7, say: 'Last, a failed state. Only this branch may read `message`.', vars: { state: '{ status: "failed", message: "Offline" }' } },
        { line: 13, say: 'Printed.', vars: {}, out: 'Error: Offline' },
      ],
    },
    {
      kind: 'text',
      heading: 'Never forget a state',
      body: 'Later, someone adds a fourth state, such as `{ status: "empty" }`. Every `switch` must now handle it. How do you find them all?\n\nAdd a `default` branch that stores the state in a variable of type [[never]]. If every case is handled, that line can never run, so it is fine. If a case is missing, TypeScript reports an error there.',
    },
    {
      kind: 'code',
      heading: 'A forgotten state is reported',
      language: 'ts',
      code: 'switch (state.status) {\n  case "loading": return "Loading…";\n  case "done":    return state.photos.length + " photos";\n  // "failed" was forgotten!\n  default: {\n    const unreachable: never = state;   // ✗ error\n    return unreachable;\n  }\n}',
      caption: 'TypeScript says: Type \'{ status: "failed"; message: string; }\' is not assignable to type \'never\'. The message even names the state you forgot.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Make impossible states impossible',
      body: 'When you see several optional properties that "go together", ask which states really exist. Write one object type per state, with a shared label.\n\nThen the code that reads the data no longer needs defensive checks for nonsense combinations.',
    },
    {
      kind: 'summary',
      points: [
        'Many optional properties allow impossible combinations.',
        'A discriminated union has one object type per state, all sharing a label field such as `kind` or `status`.',
        'A `switch` on that field narrows to exactly one state in each case.',
        'A `never` check in `default` makes the switch exhaustive: a forgotten state becomes an error.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Using several booleans, such as `isLoading` and `hasError`.', why: 'Two booleans allow four combinations, including impossible ones like "loading and failed".', fix: 'Use one `status` field with a literal type for each real state.' },
    { mistake: 'Reading `state.message` before checking the status.', why: 'Only the failed state has a message. TypeScript reports that the property does not exist on the union.', fix: 'Check `state.status === "failed"` first, or use a `switch`.' },
    { mistake: 'A `switch` with no `default` check.', why: 'When a new state is added, this `switch` silently does nothing for it.', fix: 'Add the `never` check, so TypeScript lists every switch that needs updating.' },
    { mistake: 'Giving the label field different names in different states.', why: 'TypeScript needs one shared field to tell the states apart.', fix: 'Use the same field name, such as `kind`, in every option.' },
  ],
  realWorld: [
    'Screens that load data use loading, done and failed states, so a spinner and an error never show together.',
    'Payment forms model steps such as "entering", "paying", "paid" and "declined" as a discriminated union.',
    'Drawing apps store shapes such as circles and rectangles with a `kind` field, and use a `switch` to draw each one.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'order-tickets',
      title: 'The Kitchen Reads Tickets',
      brief: 'A warm-up. Add two cases to a switch, and make an order of your own.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Copy the two lines of the first case. Change the label and the text.',
        'Job 1: `case "delivery":` and below it `return "Bring to " + order.address;`.',
        'Job 3: `const mine = { kind: "pickup", name: "Bo" };`.',
      ],
      starterCode: '// An order is one of:\n//   { kind: "dineIn", table: 4 }\n//   { kind: "delivery", address: "Main Street" }\n//   { kind: "pickup", name: "Ada" }\n\nfunction ticket(order) {\n  switch (order.kind) {\n    case "dineIn":\n      return "Table " + order.table;\n\n    // 1. Add the case "delivery". It gives back: Bring to Main Street\n\n    // 2. Add the case "pickup". It gives back: Ready for Ada\n\n  }\n}\n\n// 3. Make a const called mine: a pickup order for Bo.\n\nconsole.log(ticket({ kind: "dineIn", table: 4 }));\n',
      tests: [
        givesBack('t1', 'ticket({ kind: "dineIn", table: 4 })', 'Table 4', 'The case "dineIn" still works'),
        givesBack('t2', 'ticket({ kind: "delivery", address: "Main Street" })', 'Bring to Main Street', 'A delivery order gives "Bring to Main Street"'),
        givesBack('t3', 'ticket({ kind: "pickup", name: "Ada" })', 'Ready for Ada', 'A pickup order gives "Ready for Ada"'),
        holds('t4', 'mine.kind', 'pickup'),
        holds('t5', 'mine.name', 'Bo'),
      ],
      solution: 'function ticket(order) {\n  switch (order.kind) {\n    case "dineIn":\n      return "Table " + order.table;\n    case "delivery":\n      return "Bring to " + order.address;\n    case "pickup":\n      return "Ready for " + order.name;\n  }\n}\n\nconst mine = { kind: "pickup", name: "Bo" };\n\nconsole.log(ticket({ kind: "dineIn", table: 4 }));',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'unions-check',
      title: 'Read the Label',
      brief: 'Decide which objects fit, which fields can be used, and what runs.',
      difficulty: 3,
      xp: 90,
      passThreshold: 0.8,
      hints: ['Each state allows only its own fields.', 'Look at the label field first.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'Which objects fit this type? Choose all that apply.',
          code: 'type Shape =\n  | { kind: "circle"; radius: number }\n  | { kind: "square"; side: number };',
          options: [
            { id: 'a', text: '{ kind: "circle", radius: 2 }' },
            { id: 'b', text: '{ kind: "square", side: 3 }' },
            { id: 'c', text: '{ kind: "circle", side: 3 }', feedback: 'A circle needs a radius, and has no side.' },
            { id: 'd', text: '{ kind: "triangle", side: 3 }', feedback: '"triangle" is not one of the allowed labels.' },
          ],
          correct: ['a', 'b'],
          explanation: 'The label decides which fields are needed. A circle has a radius; a square has a side.',
        },
        {
          id: 'q2', type: 'choice', style: 'concept',
          prompt: 'A screen has `isLoading: boolean` and `hasError: boolean`. What is the problem?',
          options: [
            { id: 'a', text: 'Both could be true at once, which makes no sense.' },
            { id: 'b', text: 'Booleans cannot be used in TypeScript.', feedback: 'They can. The problem is the impossible combinations.' },
            { id: 'c', text: 'Nothing, this is the best design.', feedback: 'Two booleans give four combinations, but only three states are real.' },
          ],
          correct: ['a'],
          explanation: 'One `status` field with exact values allows only the real states.',
        },
        {
          id: 'q3', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'function area(shape) {\n  switch (shape.kind) {\n    case "circle":\n      return 3 * shape.radius * shape.radius;\n    case "square":\n      return shape.side * shape.side;\n  }\n}\nconsole.log(area({ kind: "square", side: 4 }));',
          accept: ['16'],
          explanation: 'The label is "square", so the second case runs: 4 times 4 is 16.',
        },
        {
          id: 'q4', type: 'choice', style: 'code-reading',
          prompt: 'Which line does TypeScript reject?',
          code: 'type Result =\n  | { ok: true; value: number }\n  | { ok: false; message: string };\nfunction show(r: Result) {\n  if (r.ok) {\n    return r.value;     // line 6\n  }\n  return r.value;       // line 8\n}',
          options: [
            { id: 'a', text: 'Line 6', feedback: 'Inside `if (r.ok)`, r is the `ok: true` state, which has a value.' },
            { id: 'b', text: 'Line 8' },
          ],
          correct: ['b'],
          explanation: 'After the `if`, only the `ok: false` state is left. It has a message, not a value.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept',
          prompt: 'Why add `const unreachable: never = state;` in the `default` branch?',
          options: [
            { id: 'a', text: 'So TypeScript reports an error if a state is not handled.' },
            { id: 'b', text: 'So the program stops when it runs.', feedback: 'It is a check before running. When every state is handled, that line never runs.' },
            { id: 'c', text: 'To make the code faster.', feedback: 'Types are removed before running, so they do not change speed.' },
          ],
          correct: ['a'],
          explanation: 'If a state can reach `default`, it is not `never`, and TypeScript reports it. That makes the switch exhaustive.',
        },
      ],
    },
    {
      kind: 'match',
      id: 'unions-match',
      title: 'Which Fields Go Where?',
      brief: 'Each field belongs to exactly one state of a music player. Match them.',
      difficulty: 2,
      xp: 60,
      hints: ['Ask: does this field make sense in that state?'],
      targets: [
        { id: 'stopped', label: '{ kind: "stopped" }', detail: 'Nothing is playing.' },
        { id: 'playing', label: '{ kind: "playing" }', detail: 'A song is playing right now.' },
        { id: 'failed', label: '{ kind: "failed" }', detail: 'The song could not be played.' },
      ],
      cards: [
        { id: 'c1', label: 'song: "Blue Sky"', targetId: 'playing', wrongFeedback: 'A song name only makes sense while something is playing.' },
        { id: 'c2', label: 'secondsIn: 42', targetId: 'playing', wrongFeedback: 'How far into the song you are only matters while it plays.' },
        { id: 'c3', label: 'reason: "File missing"', targetId: 'failed', wrongFeedback: 'A reason explains what went wrong, so it belongs to the failed state.' },
      ],
    },
    {
      kind: 'code',
      id: 'unions-lab',
      title: 'Shapes by Label',
      brief: 'Write `area(shape)` and `describe(shape)` for three kinds of shape. Use a `switch` on `shape.kind`.',
      difficulty: 3,
      xp: 130,
      hints: [
        'Start with `switch (shape.kind) {` and add a `case` for each label.',
        'A circle\'s area is `Math.PI * shape.radius * shape.radius`.',
        'In `describe`, each case gives back text built from that shape\'s own fields.',
      ],
      starterCode: '// A shape is one of:\n//   { kind: "circle", radius: 2 }\n//   { kind: "rect", width: 3, height: 4 }\n//   { kind: "square", side: 5 }\n\n// 1. area(shape): give back the area.\n//    circle: Math.PI * radius * radius\n//    rect: width * height\n//    square: side * side\nfunction area(shape) {\n  // your code here\n}\n\n// 2. describe(shape): give back text like these:\n//    "circle, radius 2"   "rect, 3 by 4"   "square, side 5"\nfunction describe(shape) {\n  // your code here\n}\n\nconsole.log(area({ kind: "rect", width: 3, height: 4 }));   // 12\nconsole.log(describe({ kind: "square", side: 5 }));         // square, side 5\n',
      tests: [
        givesBack('t1', 'area({ kind: "rect", width: 3, height: 4 })', 12, 'The area of a 3 by 4 rect is 12'),
        givesBack('t2', 'area({ kind: "square", side: 5 })', 25, 'The area of a square with side 5 is 25'),
        check('t3', 'The area of a circle with radius 2 is about 12.57', 'const got = area({ kind: "circle", radius: 2 }); if (got === undefined) throw new Error("It gave back undefined. Is there a return?"); if (Math.round(got * 100) !== 1257) throw new Error("It gave back " + got + ".");'),
        givesBack('t4', 'describe({ kind: "circle", radius: 2 })', 'circle, radius 2', 'describe works for a circle'),
        givesBack('t5', 'describe({ kind: "rect", width: 3, height: 4 })', 'rect, 3 by 4', 'describe works for a rect'),
        givesBack('t6', 'describe({ kind: "square", side: 5 })', 'square, side 5', 'describe works for a square'),
      ],
      solution: 'function area(shape) {\n  switch (shape.kind) {\n    case "circle":\n      return Math.PI * shape.radius * shape.radius;\n    case "rect":\n      return shape.width * shape.height;\n    case "square":\n      return shape.side * shape.side;\n  }\n}\n\nfunction describe(shape) {\n  switch (shape.kind) {\n    case "circle":\n      return "circle, radius " + shape.radius;\n    case "rect":\n      return "rect, " + shape.width + " by " + shape.height;\n    case "square":\n      return "square, side " + shape.side;\n  }\n}\n\nconsole.log(area({ kind: "rect", width: 3, height: 4 }));   // 12\nconsole.log(describe({ kind: "square", side: 5 }));         // square, side 5\n',
      solutionAfterAttempts: 3,
    },
  ],
  masteryRequires: ['unions-check', 'unions-lab'],
};

/* ================================================================== */
/* js.runtime-validation                                                */
/* ================================================================== */

const runtimeValidation: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Explain why TypeScript types cannot check data that arrives while the program runs.' },
    { id: 'o2', text: 'Treat outside data as `unknown`, and check it before use.' },
    { id: 'o3', text: 'Write a function that validates data and throws a clear error when it does not fit.' },
    { id: 'o4', text: 'Give back a result object, `{ ok: true, value }` or `{ ok: false, error }`, instead of crashing.' },
  ],
  newTerms: [
    { term: 'runtime', plain: 'The time while the program is running, as opposed to before it runs.' },
    { term: 'JSON', plain: 'A text format for data that looks like JavaScript objects. `JSON.parse(text)` turns such text into a value.', concept: 'json' },
    { term: 'validate', plain: 'To check that data has the shape and values you need, before you use it.', concept: 'validation' },
    { term: 'type assertion', plain: 'Writing `as User` to tell TypeScript "trust me, this is a User". TypeScript does not check it.' },
    { term: 'unknown', plain: 'A TypeScript type for "could be anything". You must check it before you can use it.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Passport control',
      intro: 'At a border, every traveller is checked once, at the desk. After that, people move around the country freely. Nobody checks them again on every street.',
      pairs: [
        { icon: '🛂', everyday: 'The passport desk at the border', idea: 'Checking data where it enters your program' },
        { icon: '🗺️', everyday: 'Moving freely inside the country', idea: 'Inside the program, code can trust the types' },
        { icon: '🎫', everyday: 'A ticket saying "VIP" does not make you a VIP', idea: 'Writing `as User` does not make data a User' },
        { icon: '🚫', everyday: 'Turned away, with a reason', idea: 'Throw an error with a clear message' },
      ],
      limits: 'Border staff check a person. Code checks only the shape and the values. A well-formed but made-up email address still passes.',
    },
    {
      kind: 'text',
      heading: 'Types vanish at runtime',
      body: 'You learned that TypeScript removes every type before the code runs. So at [[runtime]], nothing checks types.\n\nThat is fine for values your own code creates. TypeScript checked those. But some data comes from **outside**: a form a user fills in, a saved settings file, or text from another website. TypeScript never saw it.',
    },
    {
      kind: 'code',
      heading: 'How outside data arrives: as JSON text',
      language: 'js',
      code: '// This is one long text. It only looks like an object.\nconst text = \'{"name":"Ada","age":36}\';\nconsole.log(typeof text);      // string\n\nconst user = JSON.parse(text); // now it is a real object\nconsole.log(typeof user);      // object\nconsole.log(user.name);        // Ada',
      caption: '[[JSON]] is a way to write data as text, so that it can be saved or sent. The text is full of double quotes. That is why single quotes go around it here. Both kinds of quotes make a text.',
    },
    {
      kind: 'code',
      heading: 'A type assertion is only a note to yourself',
      language: 'ts',
      code: 'interface User {\n  name: string;\n  age: number;\n}\n\nconst text = \'{"name":"Ada"}\';           // age is missing!\nconst user = JSON.parse(text) as User;   // TypeScript trusts you\nconsole.log(user.age.toFixed(0));        // crashes at runtime',
      caption: '`as User` is a [[type assertion]]. TypeScript believes it, so there is no error before running. When it runs, `user.age` is undefined, and the last line stops with a TypeError.',
    },
    {
      kind: 'text',
      heading: 'Start from unknown',
      body: 'A safer type for outside data is [[unknown]]. It means "this could be anything".\n\nTypeScript lets you do almost nothing with an `unknown` value until you check it. `x.name` gives the error: \'x\' is of type \'unknown\'. That is exactly what you want. It forces you to [[validate]] first.\n\nYou already know the tools: `typeof`, `!== null`, `Array.isArray` and `throw`.',
    },
    {
      kind: 'trace',
      heading: 'A check at the border',
      intro: 'Three pieces of [[JSON]] text arrive. Only one fits. Watch each check let it through or turn it away.',
      code: 'function parseUser(data) {\n  if (typeof data !== "object" || data === null) {\n    throw new TypeError("User must be an object");\n  }\n  if (typeof data.name !== "string") {\n    throw new TypeError("name must be text");\n  }\n  if (typeof data.age !== "number") {\n    throw new TypeError("age must be a number");\n  }\n  return { name: data.name, age: data.age };\n}\nfunction load(text) {\n  try {\n    const user = parseUser(JSON.parse(text));\n    console.log("OK:", user.name);\n  } catch (error) {\n    console.log("Rejected:", error.message);\n  }\n}\nload(\'{"name":"Ada","age":36}\');\nload(\'{"name":"Bob","age":"forty"}\');\nload("null");',
      steps: [
        { line: 1, say: 'In TypeScript: `parseUser(data: unknown): User`. It checks everything before trusting it.', vars: {} },
        { line: 21, say: 'The first text arrives. `JSON.parse` turns it into an object.', vars: { text: '\'{"name":"Ada","age":36}\'' } },
        { line: 2, say: 'It is an object, and not null. Check passed.', vars: { data: '{ name: "Ada", age: 36 }' } },
        { line: 8, say: 'The name is text and the age is a number. Every check passed.', vars: { data: '{ name: "Ada", age: 36 }' } },
        { line: 11, say: 'Copy only the checked fields into a new object.', vars: { data: '{ name: "Ada", age: 36 }' } },
        { line: 16, say: 'Back in `load`, the user is safe to use.', vars: { user: '{ name: "Ada", age: 36 }' }, out: 'OK: Ada' },
        { line: 8, say: 'Bob\'s age is the text "forty", not a number.', vars: { data: '{ name: "Bob", age: "forty" }' } },
        { line: 9, say: 'Throw a TypeError. The message says exactly what is wrong.', vars: { data: '{ name: "Bob", age: "forty" }' } },
        { line: 18, say: 'The `catch` in `load` handles it. The program keeps running.', vars: { error: 'TypeError: age must be a number' }, out: 'Rejected: age must be a number' },
        { line: 2, say: 'The text "null" becomes `null`. `typeof null` is "object", but the `=== null` check catches it.', vars: { data: 'null' } },
        { line: 18, say: 'Turned away at the first check.', vars: { error: 'TypeError: User must be an object' }, out: 'Rejected: User must be an object' },
      ],
    },
    {
      kind: 'text',
      heading: 'Check once, at the edge',
      body: 'Do the checks where data **enters** your program: right after `JSON.parse`, or when a form is sent. Inside, pass around the checked value, typed as `User`.\n\nThen the rest of your code does not need to check again, just like travellers past the border.',
    },
    {
      kind: 'text',
      heading: 'Errors or results?',
      body: 'Throwing is good when bad data should stop the job. Sometimes you would rather give back a clear answer: "it worked, here is the value", or "it failed, here is the reason".\n\nThose are two states, so a discriminated union fits well. The label is `ok`.',
    },
    {
      kind: 'code',
      heading: 'A function that never crashes',
      language: 'ts',
      code: 'type Result =\n  | { ok: true; value: User }\n  | { ok: false; error: string };\n\nfunction safeParseUser(text: string): Result {\n  try {\n    return { ok: true, value: parseUser(JSON.parse(text)) };\n  } catch (error) {\n    return { ok: false, error: (error as Error).message };\n  }\n}',
      caption: 'If `JSON.parse` or `parseUser` throws, the `catch` turns the error into a result. TypeScript does not know what was caught, so `as Error` is needed there. In JavaScript you write just `error.message`.',
    },
    {
      kind: 'code',
      heading: 'Using the result',
      language: 'ts',
      code: 'const result = safeParseUser(text);\nif (result.ok) {\n  console.log("Hello, " + result.value.name);\n} else {\n  console.log("Sorry: " + result.error);\n}',
      caption: 'You must check `ok` before you read `value`. TypeScript makes sure of it, as you saw with discriminated unions.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'JSON.parse can fail too',
      body: 'If the text is not valid JSON, such as `"{name: Ada"`, `JSON.parse` throws a SyntaxError. Treat it like any other bad data: catch it and report it.',
    },
    {
      kind: 'summary',
      points: [
        'Types are removed before the code runs, so they cannot check outside data.',
        'Writing `as User` does not check anything. It only silences TypeScript.',
        'Type outside data as `unknown`, then check it with `typeof`, `!== null` and `Array.isArray`.',
        'Validate once, where data enters. Throw a clear error, or give back `{ ok: false, error }`.',
        'Copy only the fields you checked into the value you pass on.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Writing `JSON.parse(text) as User` and moving on.', why: 'Nothing is checked. Wrong data travels deep into the program and crashes far from the cause.', fix: 'Type it as `unknown`, then validate it with a function such as `parseUser`.' },
    { mistake: 'Checking `typeof data === "object"` only.', why: '`typeof null` is "object" too, so `null` gets through and crashes on the next property read.', fix: 'Add `&& data !== null`.' },
    { mistake: 'Passing on the whole outside object after checking it.', why: 'Extra, unchecked fields come along, such as `isAdmin: true`.', fix: 'Build a new object with only the fields you checked.' },
    { mistake: 'Vague errors such as "Invalid data".', why: 'Nobody can tell which field was wrong, or why.', fix: 'Name the field and the problem: "age must be a number".' },
  ],
  realWorld: [
    'Apps check saved settings when they start. A damaged settings file falls back to the defaults instead of crashing.',
    'Sign-up forms are checked field by field, with a message next to each field that is wrong.',
    'Libraries such as Zod let you describe a shape once, and get both the check and the TypeScript type from it.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'pet-at-the-border',
      title: 'A Pet at the Border',
      brief: 'A warm-up. Repair one check, add a second one, and let only the checked part through.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `typeof null` is "object". Add `|| data === null` inside the brackets of the `if`.',
        'Job 2 looks like the check above it: `if (typeof data.name !== "string") { throw new TypeError("name must be text"); }`.',
        'Job 3: `return { name: data.name };`.',
      ],
      starterCode: '// parsePet(data) turns away everything that is not a pet with a name.\nfunction parsePet(data) {\n  // 1. This check lets null through. Repair it.\n  if (typeof data !== "object") {\n    throw new TypeError("A pet must be an object");\n  }\n\n  // 2. If data.name is not text, throw a TypeError: "name must be text".\n\n  // 3. This gives back everything that came in, checked or not.\n  //    Give back a new object with only the name.\n  return data;\n}\n\nconsole.log(parsePet({ name: "Rex", isKing: true }));   // { name: "Rex" }\n',
      tests: [
        turnsAway('t1', 'parsePet(null)', 'null is turned away with a TypeError'),
        turnsAway('t2', 'parsePet("Rex")', 'Plain text is still turned away'),
        turnsAway('t3', 'parsePet({ name: 7 })', 'A name that is a number is turned away'),
        givesBack('t4', 'parsePet({ name: "Rex", isKing: true })', { name: 'Rex' }, 'A good pet comes back with its name only'),
      ],
      solution: 'function parsePet(data) {\n  if (typeof data !== "object" || data === null) {\n    throw new TypeError("A pet must be an object");\n  }\n  if (typeof data.name !== "string") {\n    throw new TypeError("name must be text");\n  }\n  return { name: data.name };\n}\n\nconsole.log(parsePet({ name: "Rex", isKing: true }));',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'validation-check',
      title: 'Border Control',
      brief: 'Decide what is safe, what crashes, and where checks belong.',
      difficulty: 3,
      xp: 100,
      passThreshold: 0.8,
      hints: ['Ask: did anything actually check this data while the program runs?', 'Remember: `typeof null` is "object".'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'concept',
          prompt: 'What does `JSON.parse(text) as User` check while the program runs?',
          options: [
            { id: 'a', text: 'Nothing. The assertion is removed with the other types.' },
            { id: 'b', text: 'That every field of User is there.', feedback: 'Types, including `as User`, are removed before running. Nothing is checked.' },
            { id: 'c', text: 'Only that the text is valid JSON.', feedback: '`JSON.parse` checks that. The `as User` part adds nothing at runtime.' },
          ],
          correct: ['a'],
          explanation: 'A type assertion only tells TypeScript what to believe. It disappears before the code runs.',
        },
        {
          id: 'q2', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'const data = JSON.parse(\'{"name":"Ada"}\');\nconsole.log(data.age);',
          accept: ['undefined'],
          explanation: 'There is no `age` in the text, so reading it gives `undefined`. No type check stops this.',
        },
        {
          id: 'q3', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'function check(data) {\n  if (typeof data !== "object" || data === null) {\n    throw new TypeError("Not an object");\n  }\n  return "OK";\n}\ntry {\n  console.log(check(null));\n} catch (error) {\n  console.log(error.message);\n}',
          accept: ['Not an object'],
          explanation: '`data === null` is true, so the check throws. The `catch` prints the message.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'Where should an app check settings loaded from a file?',
          options: [
            { id: 'a', text: 'Once, right after loading and parsing them.' },
            { id: 'b', text: 'In every function that reads a setting.', feedback: 'That repeats the same checks everywhere, and one will be forgotten.' },
            { id: 'c', text: 'Nowhere: TypeScript already checked them.', feedback: 'TypeScript never saw the file. Its types are gone at runtime.' },
          ],
          correct: ['a'],
          explanation: 'Check at the point where data enters. After that, the rest of the code can trust the typed value.',
        },
        {
          id: 'q5', type: 'choice', style: 'code-reading',
          prompt: 'This check is meant to accept only `{ name: text }`. Which input slips through and causes trouble later?',
          code: 'function parseName(data) {\n  if (typeof data !== "object") {\n    throw new TypeError("Not an object");\n  }\n  return data.name;\n}',
          options: [
            { id: 'a', text: 'null' },
            { id: 'b', text: '"Ada"', feedback: '`typeof "Ada"` is "string", so this one is turned away.' },
            { id: 'c', text: '42', feedback: '`typeof 42` is "number", so this one is turned away.' },
          ],
          correct: ['a'],
          explanation: '`typeof null` is "object", so `null` passes. Then `data.name` crashes with a TypeError. Add `|| data === null`.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept',
          prompt: 'Why is `unknown` safer than `any` for outside data?',
          options: [
            { id: 'a', text: 'TypeScript makes you check an `unknown` value before using it.' },
            { id: 'b', text: '`unknown` checks the data while the program runs.', feedback: 'No type runs. `unknown` only forces you to write the checks yourself.' },
            { id: 'c', text: 'There is no difference.', feedback: '`any` allows everything with no checks. `unknown` allows almost nothing until you check.' },
          ],
          correct: ['a'],
          explanation: '`any` switches checking off. `unknown` does the opposite: you can do almost nothing until you have checked the value.',
        },
      ],
    },
    {
      kind: 'order',
      id: 'validation-order',
      title: 'Through the Border',
      brief: 'Put the journey of outside data into your program in the right order.',
      difficulty: 2,
      xp: 60,
      hints: ['You cannot check a value before you have turned the text into one.'],
      items: [
        { id: 'arrive', label: 'Text arrives from outside', detail: 'For example, a saved settings file.' },
        { id: 'parse', label: 'JSON.parse turns the text into a value', detail: 'It may fail if the text is broken.' },
        { id: 'check', label: 'Check the shape and every field', detail: 'Throw a clear error if anything does not fit.' },
        { id: 'copy', label: 'Build a new object from the checked fields', detail: 'Unchecked extra fields are left behind.' },
        { id: 'use', label: 'The rest of the program uses the typed value', detail: 'No more checks are needed inside.' },
      ],
      orderingRules: [
        { before: 'parse', after: 'check', reason: 'Until JSON.parse runs, you only have text, with no fields to check.' },
        { before: 'check', after: 'copy', reason: 'Copy fields only after you know they are correct.' },
        { before: 'check', after: 'use', reason: 'Using data before checking it is exactly the bug this lesson prevents.' },
        { before: 'arrive', after: 'parse', reason: 'There is nothing to parse until the text arrives.' },
      ],
    },
    {
      kind: 'code',
      id: 'validation-lab',
      title: 'Safe Settings',
      brief: 'Write `parseSettings(data)`, which checks settings and throws a TypeError when they do not fit. Then write `loadSettings(text)`, which gives back a result object instead of crashing.',
      difficulty: 4,
      xp: 160,
      hints: [
        'Start with `if (typeof data !== "object" || data === null) { throw new TypeError("..."); }`.',
        'For the theme: `data.theme !== "light" && data.theme !== "dark"`. For the size: `Number.isInteger(data.fontSize)`, then check the range.',
        'In `loadSettings`, put both `JSON.parse` and `parseSettings` inside one `try`. In `catch`, give back `{ ok: false, error: error.message }`.',
      ],
      starterCode: '// 1. parseSettings(data): data came from outside, so it could be anything.\n//    Give back a NEW object with only theme and fontSize, if:\n//      - data is an object, and not null\n//      - data.theme is "light" or "dark"\n//      - data.fontSize is a whole number from 10 to 32\n//        (Number.isInteger(x) is true for a whole number)\n//    Otherwise throw a TypeError with a clear message.\nfunction parseSettings(data) {\n  // your code here\n}\n\n// 2. loadSettings(text): JSON.parse the text, then check it with parseSettings.\n//    Give back { ok: true, value: settings } when it works,\n//    or { ok: false, error: message } when anything goes wrong.\nfunction loadSettings(text) {\n  // your code here\n}\n\nconsole.log(loadSettings(\'{"theme":"dark","fontSize":14}\'));\nconsole.log(loadSettings(\'{"theme":"pink","fontSize":14}\'));\n',
      tests: [
        check('t1', 'Good settings come back with the same theme and size', 'const s = parseSettings({ theme: "dark", fontSize: 14 }); if (s === undefined) throw new Error("It gave back undefined. Is there a return?"); if (s === null || s.theme !== "dark" || s.fontSize !== 14) throw new Error("It gave back " + JSON.stringify(s));'),
        check('t2', 'Only theme and fontSize are copied: extra fields are left behind', 'const s = parseSettings({ theme: "light", fontSize: 12, isAdmin: true }); if (!s) throw new Error("It gave back " + s + "."); const keys = Object.keys(s).sort().join(", "); if (keys !== "fontSize, theme") throw new Error("The new object has: " + (keys || "nothing"));'),
        turnsAway('t3', 'parseSettings(null)', 'null is turned away with a TypeError'),
        turnsAway('t4', 'parseSettings({ theme: "pink", fontSize: 14 })', 'A theme other than "light" or "dark" is turned away with a TypeError'),
        check('t5', 'fontSize must be a whole number from 10 to 32', 'for (const size of [9, 33, 14.5, "14"]) { let error; try { parseSettings({ theme: "dark", fontSize: size }); } catch (e) { error = e; } if (!error) throw new Error("This fontSize was let through: " + JSON.stringify(size)); if (!(error instanceof TypeError)) throw new Error("It stopped with another kind of error: " + error.name); } for (const size of [10, 32]) { try { parseSettings({ theme: "dark", fontSize: size }); } catch (e) { throw new Error("The fontSize " + size + " is fine, but it was turned away."); } }'),
        check('t6', 'loadSettings gives { ok: true, value: settings } for good text', 'const r = loadSettings(JSON.stringify({ theme: "light", fontSize: 12 })); if (!r) throw new Error("It gave back " + r + ". Is there a return?"); if (r.ok !== true || !r.value || r.value.theme !== "light" || r.value.fontSize !== 12) throw new Error("It gave back " + JSON.stringify(r));'),
        check('t7', 'loadSettings gives { ok: false, error: message } for bad settings and for broken text', 'for (const text of [JSON.stringify({ theme: "pink", fontSize: 12 }), "not json"]) { let r; try { r = loadSettings(text); } catch (e) { throw new Error("It crashed for this text: " + text); } if (!r) throw new Error("It gave back " + r + ". Is there a return?"); if (r.ok !== false || typeof r.error !== "string") throw new Error("For the text " + text + " it gave back " + JSON.stringify(r)); }'),
      ],
      solution: 'function parseSettings(data) {\n  if (typeof data !== "object" || data === null) {\n    throw new TypeError("Settings must be an object");\n  }\n  if (data.theme !== "light" && data.theme !== "dark") {\n    throw new TypeError("theme must be \\"light\\" or \\"dark\\"");\n  }\n  if (!Number.isInteger(data.fontSize) || data.fontSize < 10 || data.fontSize > 32) {\n    throw new TypeError("fontSize must be a whole number from 10 to 32");\n  }\n  return { theme: data.theme, fontSize: data.fontSize };\n}\n\nfunction loadSettings(text) {\n  try {\n    return { ok: true, value: parseSettings(JSON.parse(text)) };\n  } catch (error) {\n    return { ok: false, error: error.message };\n  }\n}\n\nconsole.log(loadSettings(\'{"theme":"dark","fontSize":14}\'));\nconsole.log(loadSettings(\'{"theme":"pink","fontSize":14}\'));\n',
      solutionAfterAttempts: 3,
    },
  ],
  masteryRequires: ['validation-check', 'validation-lab'],
};

/** JavaScript & TypeScript Deep Dive lessons, keyed by topic id. */
export const jsTypeLessons: Record<TopicId, Lesson> = {
  'js.ts-types': tsTypes,
  'js.generics': generics,
  'js.narrowing': narrowing,
  'js.discriminated-unions': discriminatedUnions,
  'js.runtime-validation': runtimeValidation,
};
