import type { Lesson } from '../types';

/*
 * Fundamentals lessons. Every lesson follows docs/product/content-style-guide.md:
 * short sentences, every new word defined before it is used, one everyday
 * analogy, one animated walk-through or diagram, and nothing from later
 * lessons. `npm test` enforces the checkable parts (src/content/lint.ts).
 */

/* ================================================================== */
/* fund.what-is-programming                                            */
/* ================================================================== */

export const whatIsProgramming: Lesson = {
  estimatedMinutes: 15,
  objectives: [
    { id: 'o1', text: 'Describe a program as a list of exact instructions that the computer follows in order.' },
    { id: 'o2', text: 'Use `console.log` to print text and the result of a sum.' },
    { id: 'o3', text: 'Read a short program from top to bottom and predict exactly what it prints.' },
  ],
  newTerms: [
    { term: 'program', plain: 'A list of instructions for a computer, written in a language it can follow.' },
    { term: 'instruction', plain: 'One step in a program, usually one line. In code it is also called a **statement**.' },
    { term: 'output', plain: 'What a program shows or produces. Here, the lines it prints.' },
    { term: 'string', plain: 'A piece of text in a program. You write it inside quotes: `"Hello"`.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A program is like a recipe',
      intro: 'You already follow programs. A recipe is a list of steps that a cook follows in order.',
      pairs: [
        { icon: '📜', everyday: 'The recipe', idea: 'The program: a list of steps, written down' },
        { icon: '👩‍🍳', everyday: 'The cook, who follows every step exactly', idea: 'The computer' },
        { icon: '🔢', everyday: 'Steps are done from the top down', idea: 'Instructions run one after another, from the first line to the last' },
        { icon: '🥕', everyday: 'The ingredients you start with', idea: 'The **input**: the data the program starts with' },
        { icon: '🍰', everyday: 'The finished cake', idea: 'The **output**: what the program produces' },
      ],
      limits: 'A human cook fixes obvious mistakes. If a recipe says "2 kg of salt", they use 2 g. A computer never does that. It does exactly what is written, even when it is wrong.',
    },
    {
      kind: 'text',
      heading: 'The computer does exactly what you write',
      body: 'A [[program]] is a list of [[instruction|instructions]]. The computer follows them **exactly**. It does not guess what you meant.\n\nIf you tell it to add a price to a quantity, it adds them. It will not notice that you meant to multiply. That is why programmers check their steps carefully.',
    },
    {
      kind: 'code',
      heading: 'Your first instruction: console.log',
      language: 'js',
      code: 'console.log("Hello!");\nconsole.log(2 + 3);\nconsole.log("2 + 3");',
      caption: 'This prints three lines: Hello!, then 5, then 2 + 3. Text in quotes is printed as it is. Without quotes, JavaScript works out the sum first.',
    },
    {
      kind: 'text',
      heading: 'What console.log does',
      body: '`console.log(...)` means "show this". Whatever you put inside the brackets is printed as one line of [[output]].\n\nText goes inside quotes. A piece of text in a program is called a [[string]]. Numbers and sums go in without quotes.\n\nYou can use `+` (add), `-` (subtract), `*` (multiply) and `/` (divide).',
    },
    {
      kind: 'trace',
      heading: 'Watch a program run, line by line',
      intro: 'A shop sells books for 1250 cents each. This program prints the price of one book and of three books. Press **Play** or **Next**.',
      code: 'console.log("One book costs:");\nconsole.log(1250);\nconsole.log("Three books cost:");\nconsole.log(1250 * 3);',
      steps: [
        { line: 1, say: 'The computer starts at the top. This line prints the text inside the quotes.', out: 'One book costs:' },
        { line: 2, say: 'Next line. 1250 is a number, so it is printed as a number.', out: '1250' },
        { line: 3, say: 'Another piece of text is printed.', out: 'Three books cost:' },
        { line: 4, say: 'First the sum is worked out: 1250 × 3 = 3750. Then 3750 is printed.', out: '3750' },
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Why cents and not dollars?',
      body: 'Computers store some decimal numbers, like 0.1, only approximately. Counting money in whole cents (1250 instead of 12.50) keeps sums exact.',
    },
    {
      kind: 'callout',
      tone: 'insight',
      title: 'Input → rules → output',
      body: 'Almost every program has this shape. Data comes in. Rules change it. A result comes out. When you read any program, ask: *what comes in, what rules are applied, and what comes out?*',
    },
    {
      kind: 'summary',
      points: [
        'A program is a list of exact instructions. The computer follows them in order, from top to bottom.',
        'The computer never guesses what you meant. It does what is written.',
        '`console.log(...)` prints one line. Text goes in quotes; sums do not.',
        'To predict what a program prints, read it one line at a time, like a recipe.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Forgetting the quotes around text, as in `console.log(Hello)`.', why: 'Without quotes, JavaScript thinks Hello is a name for something. Nothing has that name, so the program stops with an error.', fix: 'Put text inside quotes: `console.log("Hello")`.' },
    { mistake: 'Putting a sum inside quotes, as in `console.log("2 + 3")`.', why: 'Anything in quotes is text. The computer prints it as it is and does no maths.', fix: 'Leave sums outside quotes: `console.log(2 + 3)` prints 5.' },
    { mistake: 'Expecting the computer to "know what you meant".', why: 'It follows the instructions exactly as written. A wrong step gives a wrong answer, every time.', fix: 'Read your program line by line and check each step does what you want.' },
  ],
  realWorld: [
    'A shopping app adds up your basket with the same kind of multiply-and-add rules you saw here.',
    'When an app shows a wrong number, programmers read its instructions one line at a time. That is exactly what the walk-through above did.',
    'Shops and banks store prices in whole cents to keep their sums exact.',
  ],
  activities: [
    {
      kind: 'quiz',
      id: 'trace-check',
      title: 'Read the Program',
      brief: 'Predict exactly what each short program prints.',
      difficulty: 1,
      xp: 60,
      passThreshold: 0.8,
      hints: ['Read from the top. Each `console.log` prints one line.', 'Text in quotes is printed exactly as written. Sums without quotes are worked out first.'],
      questions: [
        {
          id: 'q1', type: 'fill', style: 'predict-output',
          prompt: 'What is the **second** line this program prints?',
          code: 'console.log("Start");\nconsole.log(4 * 25);\nconsole.log("End");',
          accept: ['100'],
          explanation: 'Line 1 prints Start. Line 2 works out 4 × 25 = 100 and prints 100. Line 3 prints End.',
        },
        {
          id: 'q2', type: 'choice', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'console.log("4 * 25");',
          options: [
            { id: 'a', text: '100', feedback: 'The sum is inside quotes, so it is text. No maths is done.' },
            { id: 'b', text: '4 * 25' },
            { id: 'c', text: 'Nothing; the program stops with an error', feedback: 'Text in quotes is fine. It is printed as it is.' },
          ],
          correct: ['b'],
          explanation: 'Anything inside quotes is text. The computer prints the characters exactly as written.',
        },
        {
          id: 'q3', type: 'choice', style: 'predict-output',
          prompt: 'In what order do the lines appear?',
          code: 'console.log("B");\nconsole.log("A");\nconsole.log("C");',
          options: [
            { id: 'a', text: 'A, B, C', feedback: 'The computer does not sort anything. It runs the lines in the order they are written.' },
            { id: 'b', text: 'B, A, C' },
            { id: 'c', text: 'C, A, B', feedback: 'Programs run from the top line down, not from the bottom up.' },
          ],
          correct: ['b'],
          explanation: 'Instructions run one after another, from top to bottom.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept',
          prompt: 'Which sentence best describes a program?',
          options: [
            { id: 'a', text: 'A list of exact instructions that the computer follows in order.' },
            { id: 'b', text: 'A description of what you want. The computer works out the details.', feedback: 'The computer never fills in details. You have to write every step.' },
            { id: 'c', text: 'A picture of what the screen should look like.', feedback: 'A program can draw pictures, but it is made of instructions.' },
          ],
          correct: ['a'],
          explanation: 'A program is a precise list of steps. The computer follows them exactly, in order.',
        },
        {
          id: 'q5', type: 'fill', style: 'fill-gap',
          prompt: 'A cake needs 3 eggs. Fill the gap so the program prints the number of eggs for 4 cakes.',
          code: 'console.log(____);',
          accept: ['3 * 4', '4 * 3', '3*4', '4*3', '12'],
          explanation: '`3 * 4` (or `4 * 3`) works out to 12. Writing 12 directly also prints the right number.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'A program should print 3750, but it prints 1250 * 3 instead. What is the most likely mistake?',
          options: [
            { id: 'a', text: 'The sum was written inside quotes, so it was printed as text.' },
            { id: 'b', text: 'The computer made a mistake in the maths.', feedback: 'Computers do arithmetic exactly. The instruction itself must be different from what was meant.' },
            { id: 'c', text: 'The numbers are too big for the computer.', feedback: '3750 is a small number for a computer.' },
          ],
          correct: ['a'],
          explanation: '`console.log("1250 * 3")` prints the text. `console.log(1250 * 3)` prints 3750.',
        },
      ],
    },
  ],
  masteryRequires: ['trace-check'],
};

/* ================================================================== */
/* fund.how-code-executes                                              */
/* ================================================================== */

export const howCodeExecutes: Lesson = {
  estimatedMinutes: 20,
  objectives: [
    { id: 'o1', text: 'Explain that JavaScript reads and checks your whole program before running any of it.' },
    { id: 'o2', text: 'Tell a syntax error (nothing runs) from a runtime error (the lines before it have run).' },
    { id: 'o3', text: 'Use an error message to find the kind of error and the line it happened on.' },
  ],
  newTerms: [
    { term: 'engine', plain: 'The program inside a browser that reads your JavaScript and runs it. Chrome and Edge use one called V8.' },
    { term: 'parsing', plain: 'Reading code and checking its grammar before running it. The part that does this is the **parser**.' },
    { term: 'syntax error', plain: 'A grammar mistake in code, such as a missing bracket. The program cannot start until it is fixed.' },
    { term: 'runtime error', plain: 'A problem found while the program is running. The lines before it have already run.' },
    { term: 'bytecode', plain: 'Short, simple instructions that the engine makes from your code, so it can run them quickly.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Read the whole recipe before you start cooking',
      intro: 'A careful cook reads the whole recipe first. Then they cook, one step at a time. JavaScript works the same way.',
      pairs: [
        { icon: '📖', everyday: 'Reading the whole recipe first', idea: '**Parsing**: JavaScript reads your whole file and checks its grammar' },
        { icon: '❓', everyday: 'A sentence that makes no sense: "Add the and to"', idea: 'A **syntax error**: the code cannot be understood, so nothing runs at all' },
        { icon: '🍳', everyday: 'Cooking, step by step', idea: '**Running** the code, one instruction after another' },
        { icon: '🥚', everyday: 'Finding out halfway that there are no eggs', idea: 'A **runtime error**: the code made sense, but something went wrong. Earlier steps are already done.' },
      ],
      limits: 'A cook can improvise when the eggs run out. JavaScript cannot. When it meets a runtime error, it stops.',
    },
    {
      kind: 'text',
      heading: 'Your code is text until something runs it',
      body: 'The file you write is just text. Inside every browser is an [[engine]]: a program that reads JavaScript and runs it.\n\nThe engine never starts at line 1 straight away. First it reads the whole file and checks the grammar. This is called [[parsing]]. Only then does it run your instructions.',
    },
    { kind: 'diagram', diagramId: 'execution-pipeline', caption: 'Click each stage, or use Next, to follow one line from text to result.' },
    {
      kind: 'code',
      heading: 'A syntax error: nothing runs',
      language: 'js',
      code: 'console.log("Step 1");\nconsole.log(4 +);\nconsole.log("Step 3");',
      caption: 'This prints nothing, not even Step 1. Line 2 breaks the grammar (4 plus what?), so parsing fails and the program never starts.',
    },
    {
      kind: 'trace',
      heading: 'A runtime error: the program stops part-way',
      intro: 'This program has correct grammar, so it starts. Watch what happens at line 3.',
      code: 'console.log("Step 1");\nconsole.log("Step 2");\nconsole.log(oops);\nconsole.log("Step 4");',
      steps: [
        { line: 1, say: 'Parsing found no grammar mistakes, so the program starts. Line 1 prints.', out: 'Step 1' },
        { line: 2, say: 'Line 2 prints.', out: 'Step 2' },
        { line: 3, say: 'There are no quotes, so `oops` is a name. Nothing in the program has that name. The engine stops with a **ReferenceError**.', out: 'ReferenceError: oops is not defined (line 3)' },
        { line: 3, say: 'Line 4 never runs. The steps before the error have already happened, and they stay done.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Read the error message first',
      body: 'An error message tells you two things: the **kind** of error and the **line** it happened on. `SyntaxError` means fix the grammar. Names like `ReferenceError` and `TypeError` mean a problem while running.',
    },
    {
      kind: 'summary',
      points: [
        'An engine runs your JavaScript. It reads and checks the whole file first (parsing), then runs it.',
        'A syntax error is a grammar mistake. Nothing runs, not even the first line.',
        'A runtime error happens while running. Lines before it have already run; lines after it do not run.',
        'Error messages tell you the kind of error and the line number. Start there.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Thinking the lines before a grammar mistake still run.', why: 'Parsing happens before running. One syntax error stops the whole file from starting.', fix: 'Fix syntax errors first. The message names the line.' },
    { mistake: 'Ignoring the error message and guessing.', why: 'The message already says what kind of error happened and where.', fix: 'Read the first line of the message, then go to the line number it gives.' },
    { mistake: 'Assuming nothing happened because the program crashed.', why: 'With a runtime error, every line before it has already run.', fix: 'Check the output: it shows how far the program got.' },
  ],
  realWorld: [
    'Code editors underline grammar mistakes as you type. They run the same grammar check before you even save.',
    'When a program crashes, the error message names the kind of error and the line. Programmers read that first.',
    'Browsers each contain a JavaScript engine. Chrome and Edge use V8; Firefox uses SpiderMonkey.',
  ],
  activities: [
    {
      kind: 'quiz',
      id: 'execution-check',
      title: 'Spot the Error',
      brief: 'Decide what each program prints, and what kind of error stops it.',
      difficulty: 1,
      xp: 60,
      passThreshold: 0.8,
      hints: ['First ask: does the grammar make sense? If not, nothing runs.', 'If the grammar is fine, run the lines in order until something goes wrong.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'predict-output',
          prompt: 'What appears?',
          code: 'console.log("start");\nconsole.log(4 +);\nconsole.log("end");',
          options: [
            { id: 'a', text: 'start, then a SyntaxError', feedback: 'Parsing happens before anything runs. The first line never gets a chance.' },
            { id: 'b', text: 'Only a SyntaxError; nothing is printed' },
            { id: 'c', text: 'start, end', feedback: 'The engine never skips broken code.' },
          ],
          correct: ['b'],
          explanation: 'The whole file is parsed first. `4 +` breaks the grammar, so the program fails before line 1 runs.',
        },
        {
          id: 'q2', type: 'choice', style: 'predict-output',
          prompt: 'What appears?',
          code: 'console.log("start");\nconsole.log(total);\nconsole.log("end");',
          options: [
            { id: 'a', text: 'start, then a ReferenceError' },
            { id: 'b', text: 'Only a ReferenceError', feedback: 'The grammar is fine, so the program starts and line 1 runs.' },
            { id: 'c', text: 'start, end', feedback: 'The program stops at the error. Line 3 never runs.' },
          ],
          correct: ['a'],
          explanation: 'The grammar is correct, so running begins. Line 1 prints. On line 2, nothing is called `total`, so the engine stops.',
        },
        {
          id: 'q3', type: 'choice', style: 'concept',
          prompt: 'What does the engine do first with your file?',
          options: [
            { id: 'a', text: 'Runs line 1 straight away, then reads line 2.', feedback: 'If that were true, a grammar mistake on line 2 would still let line 1 run.' },
            { id: 'b', text: 'Reads the whole file and checks the grammar (parsing).' },
            { id: 'c', text: 'Sends it to another computer to be checked.', feedback: 'The engine is inside your browser. It does the work itself.' },
          ],
          correct: ['b'],
          explanation: 'Parsing comes first. Only a file with correct grammar is turned into bytecode and run.',
        },
        {
          id: 'q4', type: 'fill', style: 'predict-output',
          prompt: 'How many lines are printed before the program stops?',
          code: 'console.log("one");\nconsole.log("two");\nconsole.log(three);\nconsole.log("four");',
          accept: ['2', 'two'],
          explanation: '"one" and "two" print. `three` has no quotes and nothing has that name, so line 3 stops the program.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept',
          prompt: 'Which kind of error stops a program before **any** line runs?',
          options: [
            { id: 'a', text: 'SyntaxError' },
            { id: 'b', text: 'ReferenceError', feedback: 'That happens while running, so earlier lines have already run.' },
            { id: 'c', text: 'TypeError', feedback: 'That happens while running, so earlier lines have already run.' },
          ],
          correct: ['a'],
          explanation: 'Syntax errors are found during parsing, before running starts.',
        },
      ],
    },
  ],
  masteryRequires: ['execution-check'],
};

/* ================================================================== */
/* fund.variables                                                       */
/* ================================================================== */

export const variables: Lesson = {
  estimatedMinutes: 25,
  objectives: [
    { id: 'o1', text: 'Create variables with `let` and `const`, and give a `let` variable a new value.' },
    { id: 'o2', text: 'Name the basic kinds of value (string, number, boolean, undefined, null) and check one with `typeof`.' },
    { id: 'o3', text: 'Predict what happens when one variable is copied into another and then changed.' },
  ],
  newTerms: [
    { term: 'variable', plain: 'A name for a value, so you can use the value later. Like a labelled box.' },
    { term: 'value', plain: 'A piece of data, such as the number 3 or the text "Ada".' },
    { term: 'assign', plain: 'To store a value in a variable, using `=`. Read `x = 5` as "x becomes 5".' },
    { term: 'boolean', plain: 'A value that is either `true` or `false`. Useful for yes/no facts.' },
    { term: 'type', plain: 'The kind of a value: text (string), number, true/false (boolean) and so on.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A variable is a labelled box',
      intro: 'Programs need to remember things: a score, a name, a price. They keep each one in a **variable**.',
      pairs: [
        { icon: '📦', everyday: 'A box with a name written on it', idea: 'A [[variable]]: a name the program can use' },
        { icon: '🍪', everyday: 'What is inside the box', idea: 'The variable\'s [[value]], such as 5 or "Ada"' },
        { icon: '🔁', everyday: 'Taking out the old thing and putting in a new one', idea: 'Giving a `let` variable a new value' },
        { icon: '🔒', everyday: 'A box sealed with tape', idea: 'A `const` variable: it keeps its first value' },
      ],
      limits: 'Reading a real box\'s contents means opening it. Reading a variable leaves its value where it is. You can read it as many times as you like.',
    },
    {
      kind: 'text',
      heading: 'Making a variable',
      body: '`let score = 0;` means: make a variable called `score` and put 0 in it.\n\nThe `=` sign does not mean "is equal to". It means **store**. Read `score = 10` as "score becomes 10". Storing a value is called [[assign|assigning]] it.\n\nAfter that, writing `score` anywhere means "the value in score".',
    },
    {
      kind: 'trace',
      heading: 'Watch the variables change',
      intro: 'Look at the **Variables** panel. It shows what the computer remembers after each line.',
      code: 'let coins = 5;\nconst price = 2;\ncoins = coins - price;\nconsole.log(coins);\ncoins = coins + 10;\nconsole.log(coins);',
      steps: [
        { line: 1, say: 'Make a variable called `coins` and store 5 in it.', vars: { coins: '5' } },
        { line: 2, say: 'Make a `const` called `price` holding 2. It can never get a new value.', vars: { coins: '5', price: '2' } },
        { line: 3, say: 'Work out the right side first: 5 − 2 = 3. Then store 3 in `coins`. The old 5 is gone.', vars: { coins: '3', price: '2' } },
        { line: 4, say: 'Print the value in `coins`.', vars: { coins: '3', price: '2' }, out: '3' },
        { line: 5, say: 'Again, right side first: 3 + 10 = 13. Store it in `coins`.', vars: { coins: '13', price: '2' } },
        { line: 6, say: 'Print the new value.', vars: { coins: '13', price: '2' }, out: '13' },
      ],
    },
    {
      kind: 'text',
      heading: 'let or const?',
      body: '- `let` makes a variable you can give a new value later.\n- `const` makes a variable that keeps its first value. Trying to change it stops the program with a TypeError.\n\nUse `const` unless the value really needs to change. Then, when you read the code, you know it stays the same.\n\nOlder code uses `var`. It behaves in surprising ways, so use `let` or `const` instead.',
    },
    {
      kind: 'text',
      heading: 'Kinds of value',
      body: 'Every value has a [[type]]. These are the ones you will use most:\n\n- **string**: text, in quotes: `"Ada"`\n- **number**: `42` or `3.5`\n- **boolean**: `true` or `false`\n- **undefined**: "nothing has been stored here yet"\n- **null**: "empty", set on purpose\n\nThese simple values are called **primitives**. JavaScript has two rarer ones, bigint and symbol. You can ignore them for now.',
    },
    {
      kind: 'code',
      heading: 'Asking for the type with typeof',
      language: 'js',
      code: 'console.log(typeof "hello");  // string\nconsole.log(typeof 42);       // number\nconsole.log(typeof true);     // boolean\n\nlet notSetYet;\nconsole.log(notSetYet);       // undefined\nconsole.log(typeof "42");     // string: quotes make it text!',
      caption: '`typeof` gives back the type of a value, as text. Anything after `//` is a comment: a note for people that the computer ignores.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: '"5" is not 5',
      body: '`"5"` with quotes is text. `5` without quotes is a number. Mixing them up is a very common bug. `"5" + 1` gives `"51"`, because `+` joins text together.',
    },
    {
      kind: 'summary',
      points: [
        'A variable is a name for a value. `let` values can change; `const` values cannot.',
        '`=` means "store". The right side is worked out first, then stored on the left.',
        'Values have types: string, number, boolean, undefined and null. `typeof` tells you which.',
        'Copying a variable copies its value. Changing one afterwards does not change the other.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Reading `=` as "equals".', why: '`x = x + 1` looks impossible as maths. In code it means "work out x + 1, then store it in x".', fix: 'Read `x = ...` aloud as "x becomes ...".' },
    { mistake: 'Trying to change a `const`.', why: 'A `const` keeps its first value. Giving it a new one stops the program with a TypeError.', fix: 'Use `let` for values that must change, such as a score.' },
    { mistake: 'Using a variable before creating it.', why: 'The name does not exist yet, so the program stops with a ReferenceError.', fix: 'Create variables (with `let` or `const`) above the lines that use them.' },
    { mistake: 'Writing numbers in quotes, as in `let age = "36"`.', why: 'In quotes, it is text. Sums with it behave strangely: `"36" + 1` gives `"361"`.', fix: 'Leave numbers without quotes: `let age = 36`.' },
  ],
  realWorld: [
    'A game keeps your score in a variable. It gives the variable a new value each time you earn points.',
    'Values that never change while a program runs, like the number of minutes in an hour, are written with `const`.',
    'Many bugs in sign-up forms come from treating "5" (text) as if it were the number 5.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'make-variables',
      title: 'Set Up a Game Character',
      brief: 'Follow the four numbered steps to create and change the variables for a game hero.',
      difficulty: 1,
      xp: 80,
      hints: [
        'Steps 1 and 2 are done for you. Read them, then do step 3 below its comment.',
        'Step 3: give `lives` a new value that is one less. `lives = lives - 1;`',
        'Step 4: `let hasKey = false;` (no quotes: false is a boolean, not text).',
      ],
      starterCode: '// 1. A const called heroName holding the text "Ada".\nconst heroName = "Ada";\n\n// 2. A let called lives holding the number 3.\nlet lives = 3;\n\n// 3. The hero loses a life. Give lives a new value: one less than now.\n\n// 4. A let called hasKey holding the boolean false.\n\nconsole.log(heroName);\nconsole.log(lives);\n',
      tests: [
        { id: 't1', description: 'heroName holds the text "Ada"', assert: "heroName === 'Ada'" },
        { id: 't2', description: 'lives is 2 after losing one life', assert: 'lives === 2' },
        { id: 't3', description: 'hasKey holds the boolean false (not the text "false")', assert: 'hasKey === false' },
        { id: 't4', description: 'lives can be given a new value (it was made with let)', assert: '(() => { try { lives = lives; return true; } catch { return false; } })()' },
        { id: 't5', description: 'heroName cannot be changed (it was made with const)', assert: "(() => { try { heroName = heroName; return false; } catch { return true; } })()" },
      ],
      solution: '// 1.\nconst heroName = "Ada";\n\n// 2.\nlet lives = 3;\n\n// 3.\nlives = lives - 1;\n\n// 4.\nlet hasKey = false;\n\nconsole.log(heroName);\nconsole.log(lives);',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'variables-check',
      title: 'Boxes and Values',
      brief: 'Predict what each program prints as variables are created and changed.',
      difficulty: 1,
      xp: 70,
      passThreshold: 0.8,
      hints: ['Keep a small table of each variable and its current value. Update it after every `=`.', 'The right side of `=` is worked out first, using the current values.'],
      questions: [
        {
          id: 'q1', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'let a = 2;\nlet b = a;\na = 7;\nconsole.log(b);',
          accept: ['2'],
          explanation: '`let b = a` copies the value 2 into `b`. Changing `a` later does not change `b`.',
        },
        {
          id: 'q2', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'let score = 10;\nscore = score + 5;\nscore = score * 2;\nconsole.log(score);',
          accept: ['30'],
          explanation: '10, then 10 + 5 = 15, then 15 × 2 = 30.',
        },
        {
          id: 'q3', type: 'choice', style: 'predict-output',
          prompt: 'What happens?',
          code: 'const limit = 5;\nlimit = 6;\nconsole.log(limit);',
          options: [
            { id: 'a', text: 'It prints 6.', feedback: 'A `const` cannot get a new value.' },
            { id: 'b', text: 'Line 2 stops the program with a TypeError.' },
            { id: 'c', text: 'Nothing runs: it is a SyntaxError.', feedback: 'The grammar is fine. The problem only appears while running line 2.' },
          ],
          correct: ['b'],
          explanation: 'Giving a `const` a new value is a runtime error: "TypeError: Assignment to constant variable."',
        },
        {
          id: 'q4', type: 'choice', style: 'concept',
          prompt: 'Select ALL values whose type is "number".',
          options: [
            { id: 'a', text: '42' },
            { id: 'b', text: '"42"', feedback: 'The quotes make it a string (text).' },
            { id: 'c', text: '3.5' },
            { id: 'd', text: 'true', feedback: 'true is a boolean.' },
          ],
          correct: ['a', 'c'],
          explanation: 'Numbers are written without quotes. Whole numbers and decimals are both numbers.',
        },
        {
          id: 'q5', type: 'choice', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'let city;\nconsole.log(city);',
          options: [
            { id: 'a', text: 'null', feedback: 'null is only there if you store it on purpose.' },
            { id: 'b', text: 'undefined' },
            { id: 'c', text: 'A ReferenceError', feedback: 'The variable exists. It just has no value stored yet.' },
          ],
          correct: ['b'],
          explanation: 'A variable created without a value holds `undefined`: "nothing stored here yet".',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'Which of these should be a `const`?',
          options: [
            { id: 'a', text: 'The number of days in a week' },
            { id: 'b', text: 'A player\'s current score', feedback: 'The score changes during the game, so it needs `let`.' },
            { id: 'c', text: 'The seconds left on a countdown timer', feedback: 'That changes every second, so it needs `let`.' },
          ],
          correct: ['a'],
          explanation: 'Use `const` for values that never change while the program runs.',
        },
      ],
    },
  ],
  masteryRequires: ['make-variables', 'variables-check'],
};

/* ================================================================== */
/* fund.operators                                                       */
/* ================================================================== */

export const operators: Lesson = {
  estimatedMinutes: 25,
  objectives: [
    { id: 'o1', text: 'Work out sums that use `+ - * / %`, including which part is done first.' },
    { id: 'o2', text: 'Compare values with `===`, `!==`, `<`, `>`, `<=` and `>=`, and predict the true/false result.' },
    { id: 'o3', text: 'Combine true/false answers with `&&` (and), `||` (or) and `!` (not).' },
  ],
  newTerms: [
    { term: 'operator', plain: 'A symbol that does something with values, such as `+` (add) or `===` (compare).' },
    { term: 'expression', plain: 'Any piece of code that works out to a value, such as `2 + 3` or `age >= 18`.' },
    { term: 'remainder', plain: 'What is left over after dividing. 7 % 3 is 1, because 7 = 3 + 3 + 1.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Operators are like calculator buttons, plus a few questions',
      intro: 'An [[operator]] is a symbol that does something with values. Some do sums. Others ask a yes/no question.',
      pairs: [
        { icon: '🧮', everyday: 'The + − × ÷ buttons on a calculator', idea: 'Arithmetic operators: `+ - * /`' },
        { icon: '🍕', everyday: 'Slices left over when a pizza is shared out', idea: 'The [[remainder]] operator `%`' },
        { icon: '⚖️', everyday: 'A scale that tells you which side is heavier', idea: 'Comparisons such as `>` and `===`. The answer is `true` or `false`.' },
        { icon: '🎟️', everyday: '"You need a ticket AND your ID to get in"', idea: '`&&` (and): true only if both sides are true' },
        { icon: '☂️', everyday: '"Take an umbrella if it is raining OR snowing"', idea: '`||` (or): true if at least one side is true' },
      ],
      limits: 'A calculator only does maths with numbers. JavaScript operators also work on text, sometimes in surprising ways: `"5" + 1` gives `"51"`.',
    },
    {
      kind: 'text',
      heading: 'Doing sums',
      body: 'You have met `+ - * /` already. A piece of code that works out to a value is called an [[expression]].\n\nJavaScript follows the school rule: `*` and `/` are done before `+` and `-`. So `2 + 3 * 4` is 14, not 20. Use brackets to choose the order: `(2 + 3) * 4` is 20.\n\nThe `%` operator gives the remainder. `10 % 3` is 1. A number is even when `% 2` gives 0.',
    },
    {
      kind: 'code',
      heading: 'Comparing values',
      language: 'js',
      code: 'console.log(5 > 3);      // true\nconsole.log(5 < 3);      // false\nconsole.log(4 >= 4);     // true  (greater than OR equal)\nconsole.log(7 === 7);    // true  (equal)\nconsole.log(7 !== 8);    // true  (not equal)\nconsole.log("7" === 7);  // false (text is not a number)',
      caption: 'A comparison is a question. Its answer is always a boolean: `true` or `false`.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: '= stores, === compares',
      body: 'One `=` stores a value in a variable. Three `===` ask "are these equal?". You will also see `==` (two). It changes types before comparing, which causes surprises, so use `===`.',
    },
    {
      kind: 'trace',
      heading: 'Can this visitor go in?',
      intro: 'The rule: visitors must be at least 13 **and** have a ticket. Watch the true/false values.',
      code: 'let age = 15;\nconst hasTicket = true;\nconst oldEnough = age >= 13;\nconst canEnter = oldEnough && hasTicket;\nconsole.log(canEnter);\nage = 10;\nconsole.log(age >= 13 && hasTicket);',
      steps: [
        { line: 1, say: 'The visitor is 15.', vars: { age: '15' } },
        { line: 2, say: 'They have a ticket.', vars: { age: '15', hasTicket: 'true' } },
        { line: 3, say: 'Is 15 >= 13? Yes, so `oldEnough` stores `true`.', vars: { age: '15', hasTicket: 'true', oldEnough: 'true' } },
        { line: 4, say: '`true && true` is `true`: both conditions hold.', vars: { age: '15', hasTicket: 'true', oldEnough: 'true', canEnter: 'true' } },
        { line: 5, say: 'Print the answer.', vars: { age: '15', hasTicket: 'true', oldEnough: 'true', canEnter: 'true' }, out: 'true' },
        { line: 6, say: 'Now try a 10-year-old. Only `age` changes. `oldEnough` keeps its old answer, because nothing worked it out again.', vars: { age: '10', hasTicket: 'true', oldEnough: 'true', canEnter: 'true' } },
        { line: 7, say: 'Is 10 >= 13? No: `false`. `false && true` is `false`, so the visitor cannot go in.', vars: { age: '10', hasTicket: 'true', oldEnough: 'true', canEnter: 'true' }, out: 'false' },
      ],
    },
    {
      kind: 'text',
      heading: 'And, or, not',
      body: '- `a && b` is true only when **both** are true.\n- `a || b` is true when **at least one** is true.\n- `!a` flips the answer: `!true` is `false`.\n\nThese let you build rules from smaller questions. For example: `age >= 13 && hasTicket`.',
    },
    {
      kind: 'code',
      heading: 'Shortcuts for changing a number',
      language: 'js',
      code: 'let points = 10;\npoints += 5;   // same as: points = points + 5   → 15\npoints -= 3;   // same as: points = points - 3   → 12\npoints++;      // add one                        → 13\npoints--;      // take one away                  → 12\nconsole.log(points);',
      caption: 'You will see these shortcuts everywhere. They only save typing; they do nothing new.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Turning text into a number',
      body: '`"5" * 2` gives 10, but `"5" + 1` gives `"51"`, because `+` joins text. To be safe, turn text into a number first: `Number("5") + 1` gives 6.',
    },
    {
      kind: 'summary',
      points: [
        '`* /` happen before `+ -`. Brackets change the order. `%` gives the remainder.',
        'Comparisons (`=== !== < > <= >=`) always give `true` or `false`.',
        '`&&` needs both sides true, `||` needs at least one, and `!` flips true and false.',
        'Use `===` to compare, never `=`. And watch out: `+` joins text.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Writing `=` when you mean `===`.', why: '`=` stores a value; it does not ask a question.', fix: 'Use `===` to compare and `=` only to store.' },
    { mistake: 'Forgetting that `*` comes before `+`.', why: '`2 + 3 * 4` is 14. Reading it left to right gives the wrong answer, 20.', fix: 'Add brackets when you want a different order, or just to make it clear.' },
    { mistake: 'Adding numbers that are really text.', why: '`"10" + 5` gives `"105"`, because `+` joins text.', fix: 'Convert first with `Number(...)`.' },
    { mistake: 'Mixing up `&&` and `||`.', why: '`&&` needs every part true; `||` needs only one.', fix: 'Say the rule out loud with "and" or "or", then pick the operator.' },
  ],
  realWorld: [
    'A booking site checks rules like `age >= 18 && hasCard` before letting you pay.',
    'The remainder operator `%` decides things like "every 3rd row is shaded" or "is this year a leap year?"',
    'Prices arriving from a form are often text. Shops convert them to numbers before doing any sums.',
  ],
  activities: [
    {
      kind: 'quiz',
      id: 'operators-check',
      title: 'Work It Out',
      brief: 'Predict the result of each expression.',
      difficulty: 1,
      xp: 70,
      passThreshold: 0.8,
      hints: ['Multiply and divide come before add and subtract.', 'A comparison always gives true or false. `&&` needs both sides true.'],
      questions: [
        {
          id: 'q1', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'console.log(2 + 3 * 4);',
          accept: ['14'],
          explanation: '`3 * 4` is done first (12), then 2 + 12 = 14.',
        },
        {
          id: 'q2', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'console.log(17 % 5);',
          accept: ['2'],
          explanation: '17 = 5 + 5 + 5 + 2. The remainder is 2.',
        },
        {
          id: 'q3', type: 'choice', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'console.log("5" + 1);',
          options: [
            { id: 'a', text: '6', feedback: '"5" is text, so `+` joins instead of adding.' },
            { id: 'b', text: '51' },
            { id: 'c', text: 'An error', feedback: 'JavaScript happily joins text and numbers.' },
          ],
          correct: ['b'],
          explanation: 'When either side of `+` is text, JavaScript joins them: "5" and 1 become "51".',
        },
        {
          id: 'q4', type: 'choice', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'let x = 5;\nconsole.log(x === 5 && x > 10);',
          options: [
            { id: 'a', text: 'true', feedback: '`&&` needs both sides to be true. Is 5 > 10?' },
            { id: 'b', text: 'false' },
          ],
          correct: ['b'],
          explanation: '`x === 5` is true, but `x > 10` is false. `true && false` is false.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept',
          prompt: 'What is the difference between `=` and `===`?',
          options: [
            { id: 'a', text: '`=` stores a value in a variable; `===` compares two values and gives true or false.' },
            { id: 'b', text: 'They mean the same thing; `===` is just more careful.', feedback: 'They do completely different jobs.' },
            { id: 'c', text: '`===` stores a value three times.', feedback: '`===` never stores anything. It only compares.' },
          ],
          correct: ['a'],
          explanation: 'One `=` stores. Three `===` compare.',
        },
        {
          id: 'q6', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'let lives = 3;\nlives -= 1;\nlives++;\nconsole.log(lives);',
          accept: ['3'],
          explanation: '3, then 3 − 1 = 2, then 2 + 1 = 3.',
        },
      ],
    },
  ],
  masteryRequires: ['operators-check'],
};

/* ================================================================== */
/* fund.conditionals                                                    */
/* ================================================================== */

export const conditionals: Lesson = {
  estimatedMinutes: 25,
  objectives: [
    { id: 'o1', text: 'Write `if`, `else if` and `else` to run different code in different situations.' },
    { id: 'o2', text: 'Predict which branch runs, including when several conditions could match.' },
    { id: 'o3', text: 'Recognise the values that count as false in a condition.' },
  ],
  newTerms: [
    { term: 'condition', plain: 'A question with a true/false answer, such as `age >= 18`.' },
    { term: 'branch', plain: 'One of the possible paths through an `if`. Only one branch of an if/else chain runs.' },
    { term: 'block', plain: 'The lines between `{` and `}`. They run together, as a group.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A fork in the road',
      intro: 'So far, every line has run. Real programs need to choose. An `if` lets the program pick a path.',
      pairs: [
        { icon: '🚦', everyday: 'A green light: you go only if it is green', idea: '`if`: run some code only when a [[condition]] is true' },
        { icon: '🛣️', everyday: 'A fork in the road: you take one path or the other', idea: '`if ... else`: exactly one of two [[branch|branches]] runs' },
        { icon: '🎟️', everyday: 'Ticket prices: child, senior, otherwise adult', idea: '`else if`: checked from the top; the first match wins' },
      ],
      limits: 'A driver might squeeze through on amber. A program never bends the rule. It checks the condition exactly as written.',
    },
    {
      kind: 'code',
      heading: 'The shape of an if',
      language: 'js',
      code: 'const temperature = 30;\n\nif (temperature > 25) {\n  console.log("Wear a hat");\n} else {\n  console.log("Bring a jumper");\n}',
      caption: 'The condition goes in round brackets. The code to run goes in curly brackets: a block. This prints "Wear a hat".',
    },
    {
      kind: 'text',
      heading: 'How it works',
      body: '1. JavaScript works out the condition. The answer is `true` or `false`.\n2. If it is `true`, the first [[block]] runs.\n3. If it is `false`, the `else` block runs instead.\n\nThe `else` part is optional. Without it, nothing happens when the condition is false.',
    },
    {
      kind: 'trace',
      heading: 'Choosing a ticket price',
      intro: 'Children under 12 pay 5. People 65 and over pay 6. Everyone else pays 10. Watch which lines run.',
      code: 'const age = 70;\nlet price = 10;\nif (age < 12) {\n  price = 5;\n} else if (age >= 65) {\n  price = 6;\n} else {\n  price = 10;\n}\nconsole.log(price);',
      steps: [
        { line: 1, say: 'This visitor is 70.', vars: { age: '70' } },
        { line: 2, say: 'Start with the normal price, 10.', vars: { age: '70', price: '10' } },
        { line: 3, say: 'Is 70 < 12? No, `false`. So line 4 is skipped.', vars: { age: '70', price: '10' } },
        { line: 5, say: 'Next check: is 70 >= 65? Yes, `true`. This branch runs.', vars: { age: '70', price: '10' } },
        { line: 6, say: 'Price becomes 6.', vars: { age: '70', price: '6' } },
        { line: 10, say: 'A branch ran, so the `else` is skipped. The chain is finished. Print the price.', vars: { age: '70', price: '6' }, out: '6' },
      ],
    },
    {
      kind: 'callout',
      tone: 'insight',
      title: 'Order matters in else if',
      body: 'The checks run from the top, and the **first** true one wins. If you check `age >= 0` first, everyone matches it, and the later checks never run. Put the most specific checks first.',
    },
    {
      kind: 'text',
      heading: 'Values that count as false',
      body: 'A condition does not have to be a comparison. Any value works. These count as false: `false`, `0`, `""` (empty text), `undefined` and `null`. They are called **falsy**.\n\nEverything else counts as true (**truthy**), even `"0"` and `"false"`, because they are non-empty text.',
    },
    {
      kind: 'code',
      heading: 'A short form: the ternary',
      language: 'js',
      code: 'const age = 20;\nconst label = age >= 18 ? "adult" : "child";\nconsole.log(label);  // adult',
      caption: 'Read it as: "Is age >= 18? If so, use adult. Otherwise, use child." It is handy for choosing between two values.',
    },
    {
      kind: 'summary',
      points: [
        '`if (condition) { ... }` runs the block only when the condition is true.',
        '`else` runs when it is false. In an `else if` chain, the first true check wins and the rest are skipped.',
        '`false`, `0`, `""`, `undefined` and `null` count as false. Everything else counts as true.',
        'Use `===` in conditions. A single `=` stores a value instead of comparing.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Writing `if (lives = 0)`.', why: 'One `=` stores 0 in `lives`. The condition is then 0, which counts as false, and your data has changed.', fix: 'Compare with `===`: `if (lives === 0)`.' },
    { mistake: 'Putting a general check before a specific one.', why: 'The first true check wins, so the specific one never runs.', fix: 'Order checks from most specific to most general.' },
    { mistake: 'Using two separate `if`s when only one path should run.', why: 'Separate `if`s are each checked, so both can run.', fix: 'Use `else if` when the cases should exclude each other.' },
  ],
  realWorld: [
    'A shop shows "Free delivery" only if the basket total is over a limit.',
    'A game ends when `lives === 0`. Until then, it keeps going.',
    'Apps choose which message to show, such as "Good morning" or "Good evening", based on the hour.',
  ],
  activities: [
    {
      kind: 'quiz',
      id: 'conditionals-check',
      title: 'Which Way?',
      brief: 'Predict which branch runs in each program.',
      difficulty: 2,
      xp: 70,
      passThreshold: 0.8,
      hints: ['Work out each condition to true or false, from the top.', 'In an else if chain, stop at the first true one.'],
      questions: [
        {
          id: 'q1', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'const score = 75;\nif (score >= 90) {\n  console.log("A");\n} else if (score >= 70) {\n  console.log("B");\n} else {\n  console.log("C");\n}',
          accept: ['B'],
          explanation: '75 >= 90 is false. 75 >= 70 is true, so "B" prints and the rest is skipped.',
        },
        {
          id: 'q2', type: 'choice', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'const temperature = 30;\nif (temperature > 25) {\n  console.log("Hot");\n}\nif (temperature > 15) {\n  console.log("Warm");\n}',
          options: [
            { id: 'a', text: 'Hot', feedback: 'These are two separate `if`s, not an else if chain. Each one is checked.' },
            { id: 'b', text: 'Hot, then Warm' },
            { id: 'c', text: 'Warm', feedback: 'The first `if` is true too.' },
          ],
          correct: ['b'],
          explanation: 'Two separate `if`s are both checked. Both conditions are true, so both lines print.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading',
          prompt: 'This should print "Game over" only when lives is 0. What is wrong?',
          code: 'let lives = 3;\nif (lives = 0) {\n  console.log("Game over");\n}',
          options: [
            { id: 'a', text: 'It uses `=` (store) instead of `===` (compare).' },
            { id: 'b', text: 'It needs an `else`.', feedback: '`else` is optional. The problem is in the condition.' },
            { id: 'c', text: 'Nothing; it is correct.', feedback: 'Look at what happens to `lives` on line 2.' },
          ],
          correct: ['a'],
          explanation: '`lives = 0` stores 0 in lives. The condition is then 0, which is falsy. Use `lives === 0`.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept',
          prompt: 'Select ALL values that count as false in a condition.',
          options: [
            { id: 'a', text: '0' },
            { id: 'b', text: '"" (empty text)' },
            { id: 'c', text: '"0" (text containing a zero)', feedback: 'Any non-empty text counts as true, even "0".' },
            { id: 'd', text: 'undefined' },
          ],
          correct: ['a', 'b', 'd'],
          explanation: 'The falsy values are false, 0, "", undefined and null. "0" is non-empty text, so it is truthy.',
        },
        {
          id: 'q5', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'const age = 20;\nconst label = age >= 18 ? "adult" : "child";\nconsole.log(label);',
          accept: ['adult'],
          explanation: '20 >= 18 is true, so the value before the `:` is chosen.',
        },
      ],
    },
  ],
  masteryRequires: ['conditionals-check'],
};

/* ================================================================== */
/* fund.functions                                                       */
/* ================================================================== */

export const functions: Lesson = {
  estimatedMinutes: 35,
  objectives: [
    { id: 'o1', text: 'Write a function with parameters (inputs) that returns a result (output).' },
    { id: 'o2', text: 'Trace a function call: where the values go in, and where the result comes back.' },
    { id: 'o3', text: 'Explain why names created inside a function cannot be used outside it.' },
    { id: 'o4', text: 'Tell a pure function from one with side effects.' },
  ],
  newTerms: [
    { term: 'function', plain: 'A named set of instructions. You give it inputs, it does its job, and it can give back a result.' },
    { term: 'call', plain: 'To run a function, by writing its name and brackets: `addTax(100)`.' },
    { term: 'parameter', plain: 'A name in the function\'s brackets that stands for an input, such as `price`.' },
    { term: 'argument', plain: 'The actual value you pass in when you call the function, such as `100`.' },
    { term: 'return', plain: 'To send a result back out of a function, to the place that called it.' },
    { term: 'scope', plain: 'The part of the program where a name can be used. Names made inside a function stay inside it.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A function is like a juice machine',
      intro: 'You do not need to know how a juice machine works inside. You put fruit in, press the button and get juice out. A [[function]] works the same way.',
      pairs: [
        { icon: '🏭', everyday: 'Building the machine once', idea: 'Writing (defining) the function' },
        { icon: '🍊', everyday: 'The fruit you put in', idea: 'The [[argument|arguments]]: the values you pass in' },
        { icon: '🏷️', everyday: 'The slot labelled "fruit goes here"', idea: 'A [[parameter]]: the input\'s name inside the function' },
        { icon: '🔘', everyday: 'Pressing the button', idea: '[[call|Calling]] the function: `makeJuice(orange)`' },
        { icon: '🧃', everyday: 'The juice that comes out', idea: 'The [[return]] value: the result handed back' },
      ],
      limits: 'A real machine uses up the fruit. A function does not use up its inputs. You can call it again and again, and the same inputs give the same result.',
    },
    {
      kind: 'text',
      heading: 'Why functions exist',
      body: 'Imagine adding tax to prices in ten places. You would write the same sum ten times. If the tax rate changed, you would need to fix all ten.\n\nA function gives a set of instructions a **name**. You write them once, then use the name wherever you need them.',
    },
    {
      kind: 'code',
      heading: 'Writing and calling a function',
      language: 'js',
      code: '//       name    parameter\nfunction addTax(price) {\n  const withTax = price * 1.2;\n  return withTax;            // send the result back\n}\n\nconsole.log(addTax(100));    // 120\nconsole.log(addTax(50));     // 60',
      caption: '`price` is the parameter. 100 and 50 are the arguments. Each call runs the function again with a new value for `price`.',
    },
    {
      kind: 'trace',
      heading: 'Follow one call',
      intro: 'Watch the program jump into the function and back out again. Notice when `price` exists.',
      code: 'function addTax(price) {\n  return Math.round(price * 1.2);\n}\n\nconst book = addTax(1250);\nconsole.log(book);',
      steps: [
        { line: 1, say: 'JavaScript learns the function. Nothing inside it runs yet. It waits until it is called.', vars: {} },
        { line: 5, say: '`addTax(1250)` is a call. The program jumps into the function, and 1250 goes into the parameter `price`.', vars: {} },
        { line: 2, say: 'Inside the function, `price` is 1250. 1250 × 1.2 = 1500. `Math.round` rounds to a whole number. `return` sends 1500 back.', vars: { price: '1250' } },
        { line: 5, say: 'Back where the call was. The returned 1500 is stored in `book`. `price` is gone: it only existed during the call.', vars: { book: '1500' } },
        { line: 6, say: 'Print the result.', vars: { book: '1500' }, out: '1500' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'No return means undefined',
      body: 'If a function has no `return`, it gives back `undefined`. The sum inside still happens, but its answer is lost. Forgetting `return` is one of the most common beginner bugs.',
    },
    {
      kind: 'text',
      heading: 'A shorter way to write a function',
      body: 'You will also see **arrow functions**. They do the same job with less typing:\n\n`const addTax = (price) => price * 1.2;`\n\nWhen the arrow is followed by one expression, its value is returned automatically.',
    },
    {
      kind: 'text',
      heading: 'Ready-made functions',
      body: 'JavaScript comes with many functions you can call. `Math.round(2.6)` gives 3. `Math.max(4, 9)` gives 9. `Math.min(4, 9)` gives 4.\n\nEven `console.log` is a function. You have been calling one since the first lesson.',
    },
    {
      kind: 'text',
      heading: 'Names inside a function stay inside',
      body: 'A parameter, or a variable made inside a function, only exists inside that function. The part of a program where a name can be used is its [[scope]].\n\nCode inside a function **can** use names from outside it. Code outside **cannot** see names inside. The diagram below shows how JavaScript searches.',
    },
    { kind: 'diagram', diagramId: 'scope-chain', caption: 'Click a name in the innermost box. JavaScript looks in the current box first, then the box around it, and so on.' },
    {
      kind: 'text',
      heading: 'Pure functions and side effects',
      body: 'A **pure function** only uses its inputs and only gives back a result. Same inputs, same result, every time. `addTax` is pure.\n\nAnything else a function does is a **side effect**. Printing with `console.log` is one: it changes what is on the screen. Changing a variable outside the function is another.\n\nSide effects are often needed. But pure functions are much easier to check and to trust.',
    },
    {
      kind: 'summary',
      points: [
        'A function is a named set of instructions. Define it once, call it many times.',
        'Arguments go into parameters. `return` sends a result back to where the call was.',
        'Without `return`, a function gives back `undefined`.',
        'Names made inside a function only exist inside it.',
        'A pure function depends only on its inputs and changes nothing outside itself.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Forgetting to `return` the result.', why: 'The function gives back `undefined`, and the problem shows up later, where the value is used.', fix: 'Check that every function meant to produce a value ends with `return`.' },
    { mistake: 'Writing the name without brackets: `addTax` instead of `addTax(5)`.', why: 'Without brackets, the function is not called. You get the function itself, not its result.', fix: 'Add brackets, with the arguments inside them.' },
    { mistake: 'Using a variable from inside a function, outside it.', why: 'It only exists inside, so the program stops with a ReferenceError.', fix: 'Return the value from the function and store it outside.' },
    { mistake: 'Relying on a variable outside the function that keeps changing.', why: 'Then the same call can give different results. That is a hidden input.', fix: 'Pass everything the function needs in as arguments.' },
  ],
  realWorld: [
    'Shopping apps have one function for tax, one for delivery and one for discounts. Each can be checked on its own.',
    'Programmers write small automatic checks for pure functions: give an input, check the result.',
    '`Math.round`, `Math.max` and `console.log` are functions other people wrote, so you do not have to.',
  ],
  activities: [
    {
      kind: 'quiz',
      id: 'scope-check',
      title: 'Follow the Call',
      brief: 'Trace each function call and predict what is printed.',
      difficulty: 2,
      xp: 80,
      passThreshold: 0.8,
      hints: ['When a function is called, put the argument into the parameter, then run the body.', 'A function without return gives undefined.'],
      questions: [
        {
          id: 'q1', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'function double(n) {\n  return n * 2;\n}\nconsole.log(double(4) + double(1));',
          accept: ['10'],
          explanation: '`double(4)` returns 8 and `double(1)` returns 2. 8 + 2 = 10.',
        },
        {
          id: 'q2', type: 'choice', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'function double(n) {\n  n * 2;\n}\nconsole.log(double(4));',
          options: [
            { id: 'a', text: '8', feedback: 'The sum is worked out but never returned.' },
            { id: 'b', text: 'undefined' },
            { id: 'c', text: 'A ReferenceError', feedback: '`n` is a parameter, so it exists inside the function.' },
          ],
          correct: ['b'],
          explanation: 'Without `return`, a function gives back undefined. `n * 2` is worked out, then lost.',
        },
        {
          id: 'q3', type: 'choice', style: 'predict-output',
          prompt: 'What happens?',
          code: 'function makeGreeting(name) {\n  const greeting = "Hi " + name;\n  return greeting;\n}\nmakeGreeting("Ada");\nconsole.log(greeting);',
          options: [
            { id: 'a', text: 'It prints Hi Ada', feedback: '`greeting` only exists inside the function.' },
            { id: 'b', text: 'It prints undefined', feedback: 'Outside the function, there is no `greeting` at all.' },
            { id: 'c', text: 'ReferenceError: greeting is not defined' },
          ],
          correct: ['c'],
          explanation: 'Names made inside a function stay inside. To use the result, store it: `const g = makeGreeting("Ada");`.',
        },
        {
          id: 'q4', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'let count = 0;\nfunction addOne(n) {\n  return n + 1;\n}\naddOne(count);\nconsole.log(count);',
          accept: ['0'],
          explanation: '`addOne` returns 1, but the result is not stored anywhere. `count` itself never changed.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'Which function is pure?',
          options: [
            { id: 'a', text: 'function f(price) { return Math.round(price * 1.2); }' },
            { id: 'b', text: 'function f(price) { console.log(price); return price; }', feedback: 'Printing is a side effect: it changes the screen.' },
            { id: 'c', text: 'function f() { return Math.random(); }', feedback: '`Math.random()` gives a different number each time, so the same call gives different results.' },
          ],
          correct: ['a'],
          explanation: 'Only (a) depends just on its input and changes nothing outside itself.',
        },
        {
          id: 'q6', type: 'choice', style: 'code-reading',
          prompt: 'What does this print?',
          code: 'let total = 0;\nfunction addToTotal(price) {\n  total = total + price;\n  return total;\n}\nconsole.log(addToTotal(5));\nconsole.log(addToTotal(5));',
          options: [
            { id: 'a', text: '5, then 5', feedback: '`total` lives outside the function, so it keeps its value between calls.' },
            { id: 'b', text: '5, then 10' },
            { id: 'c', text: '10, then 10', feedback: 'The first call starts from 0.' },
          ],
          correct: ['b'],
          explanation: 'The function changes a variable outside itself. Same argument, different result: it is not pure.',
        },
      ],
    },
    {
      kind: 'code',
      id: 'price-with-tax',
      title: 'Price With Tax',
      brief: 'Write `priceWithTax(priceInCents, taxRate)`. It should return the price including tax, rounded to whole cents.',
      difficulty: 2,
      xp: 110,
      hints: [
        'For 20% tax, multiply by 1.2. In general, multiply by `(1 + taxRate)`.',
        '`Math.round(x)` rounds x to the nearest whole number.',
        'Do not forget `return`. Without it, the function gives back undefined.',
      ],
      starterCode: '// priceInCents: a whole number, e.g. 1000 for $10.00\n// taxRate: e.g. 0.2 for 20% tax\n// Return the price including tax, rounded to whole cents.\nfunction priceWithTax(priceInCents, taxRate) {\n  // your code here\n}\n\nconsole.log(priceWithTax(1000, 0.2)); // should print 1200\n',
      tests: [
        { id: 't1', description: '1000 cents with 20% tax → 1200', assert: 'priceWithTax(1000, 0.2) === 1200' },
        { id: 't2', description: 'Rounds to whole cents: 333 with 10% tax → 366', assert: 'priceWithTax(333, 0.1) === 366' },
        { id: 't3', description: 'A free item stays free: 0 → 0', assert: 'priceWithTax(0, 0.2) === 0' },
        { id: 't4', description: '1250 with 12.5% tax → 1406', assert: 'priceWithTax(1250, 0.125) === 1406' },
        { id: 't5', description: 'Gives back a number (uses return)', assert: "typeof priceWithTax(100, 0.2) === 'number'" },
      ],
      solution: 'function priceWithTax(priceInCents, taxRate) {\n  return Math.round(priceInCents * (1 + taxRate));\n}',
      solutionAfterAttempts: 3,
    },
  ],
  masteryRequires: ['scope-check', 'price-with-tax'],
};

/* ================================================================== */
/* fund.objects                                                         */
/* ================================================================== */

export const objects: Lesson = {
  estimatedMinutes: 30,
  objectives: [
    { id: 'o1', text: 'Create an object, then read, change and add its properties.' },
    { id: 'o2', text: 'Predict that reading a missing property gives `undefined`.' },
    { id: 'o3', text: 'Explain why copying an object variable shares one object instead of making a new one.' },
  ],
  newTerms: [
    { term: 'object', plain: 'A group of named values kept together under one name, like a form with labelled fields.' },
    { term: 'property', plain: 'One named value inside an object, such as `name: "Ada"`. Read it with a dot: `user.name`.' },
    { term: 'reference', plain: 'What an object variable really holds: an arrow pointing at the object, not a copy of it.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'An object is like an ID card',
      intro: 'A person has a name, an age and a city. Keeping them in three separate variables gets messy. An [[object]] keeps them together.',
      pairs: [
        { icon: '🆔', everyday: 'The ID card', idea: 'The object' },
        { icon: '🏷️', everyday: 'The labels printed on the card: "Name", "Age"', idea: 'The [[property]] names' },
        { icon: '✍️', everyday: 'What is written next to each label', idea: 'The property values' },
        { icon: '🔍', everyday: 'Looking at the "Name" line', idea: 'Reading a property: `card.name`' },
      ],
      limits: 'You cannot write a new line onto a real ID card. You can add new properties to an object at any time.',
    },
    {
      kind: 'code',
      heading: 'Making and using an object',
      language: 'js',
      code: 'const user = {\n  name: "Ada",\n  age: 36,\n  isAdmin: false,\n};\n\nconsole.log(user.name);   // Ada\nconsole.log(user.age);    // 36\n\nuser.age = 37;            // change a property\nuser.city = "London";     // add a new property\nconsole.log(user.city);   // London\nconsole.log(user.email);  // undefined: no such property',
      caption: 'Curly brackets make an object. Each property is a name, a colon and a value. A dot reads or changes one property.',
    },
    {
      kind: 'text',
      heading: 'Reading what is not there',
      body: 'Reading a property that does not exist gives `undefined`. It does not stop the program.\n\nThat makes typos sneaky. `user.nmae` gives `undefined` instead of an error. If a value is unexpectedly `undefined`, check the spelling of the property name first.',
    },
    {
      kind: 'analogy',
      title: 'Two remote controls, one TV',
      intro: 'Something surprising happens when you copy an object variable. A TV remote explains it.',
      pairs: [
        { icon: '📺', everyday: 'The TV', idea: 'The object itself' },
        { icon: '🎮', everyday: 'A remote control for the TV', idea: 'An object variable: it holds a [[reference]] to the object' },
        { icon: '🎮', everyday: 'Giving a friend a second remote', idea: '`const other = user;` copies the reference, not the object' },
        { icon: '🔊', everyday: 'Turning the volume up with either remote', idea: 'Changing a property through either variable changes the one shared object' },
      ],
      limits: 'Numbers and text do not work like this. Copying a number is like photocopying a note: the copies are separate.',
    },
    { kind: 'diagram', diagramId: 'reference-boxes', caption: 'Step through the code. Numbers are copied; objects are shared through arrows.' },
    {
      kind: 'trace',
      heading: 'Watch both names change',
      intro: 'There is only one book object here. Watch both variables when line 3 runs.',
      code: 'const book = { title: "Dune", pages: 412 };\nconst sameBook = book;\nsameBook.pages = 500;\nconsole.log(book.pages);',
      steps: [
        { line: 1, say: 'Make one object. `book` holds an arrow to it.', vars: { book: '→ { title: "Dune", pages: 412 }' } },
        { line: 2, say: 'Copy `book` into `sameBook`. Only the arrow is copied. Both point at the same object.', vars: { book: '→ { title: "Dune", pages: 412 }', sameBook: '→ { title: "Dune", pages: 412 }' } },
        { line: 3, say: 'Change pages through `sameBook`. There is only one object, so `book` sees the change too.', vars: { book: '→ { title: "Dune", pages: 500 }', sameBook: '→ { title: "Dune", pages: 500 }' } },
        { line: 4, say: 'Reading through `book` gives the new value.', vars: { book: '→ { title: "Dune", pages: 500 }', sameBook: '→ { title: "Dune", pages: 500 }' }, out: '500' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'const does not lock an object\'s contents',
      body: '`const` stops the variable from pointing at a different object. It does not stop you changing the object\'s properties. `user.age = 37` works even when `user` is a `const`.',
    },
    {
      kind: 'summary',
      points: [
        'An object groups related values. Each value is a property with a name.',
        'Read or change a property with a dot: `user.name`. A missing property gives `undefined`.',
        'An object variable holds a reference (an arrow). Copying it shares the same object.',
        '`const` stops the arrow moving. It does not stop the object\'s properties changing.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Copying an object with `=` and expecting a separate copy.', why: 'Only the reference is copied. Both names point at one object, so a change through one shows through the other.', fix: 'Remember there is only one object. Making a real copy is covered in a later topic.' },
    { mistake: 'Misspelling a property name.', why: 'A missing property gives `undefined`, not an error, so the typo goes unnoticed.', fix: 'When a value is unexpectedly `undefined`, check the spelling first.' },
    { mistake: 'Reading a property of something that is `undefined`.', why: '`user.address.city` stops the program with a TypeError if `user.address` is missing.', fix: 'Make sure the object exists before reading its properties.' },
  ],
  realWorld: [
    'Almost all data in an app is kept in objects: a user, a product, a message.',
    'When two parts of a program share one settings object, a change made by one surprises the other. This is a common source of bugs.',
    'Data sent between apps over the internet is usually written in a text format that looks just like these objects.',
  ],
  activities: [
    {
      kind: 'quiz',
      id: 'objects-check',
      title: 'Shared or Separate?',
      brief: 'Predict what happens when objects are read, changed and copied.',
      difficulty: 2,
      xp: 70,
      passThreshold: 0.8,
      hints: ['Ask: is this value a number or text (copied), or an object (shared)?', 'Draw an arrow from each variable to the object it points at.'],
      questions: [
        {
          id: 'q1', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'const a = { count: 1 };\nconst b = a;\nb.count = 5;\nconsole.log(a.count);',
          accept: ['5'],
          explanation: '`b = a` copies the reference. There is one object, and both names point at it.',
        },
        {
          id: 'q2', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'let x = "cat";\nlet y = x;\ny = "dog";\nconsole.log(x);',
          accept: ['cat'],
          explanation: 'Text is copied, not shared. Giving `y` a new value leaves `x` alone.',
        },
        {
          id: 'q3', type: 'choice', style: 'predict-output',
          prompt: 'What happens?',
          code: 'const settings = { theme: "dark" };\nsettings.theme = "light";\nsettings = { theme: "blue" };',
          options: [
            { id: 'a', text: 'Both changes succeed.', feedback: 'The last line points a `const` at a new object.' },
            { id: 'b', text: 'Line 2 stops the program with a TypeError.', feedback: 'Changing a property of a `const` object is allowed.' },
            { id: 'c', text: 'Line 2 works; line 3 stops the program with a TypeError.' },
          ],
          correct: ['c'],
          explanation: '`const` stops the variable pointing at a different object. It does not stop property changes.',
        },
        {
          id: 'q4', type: 'choice', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'const user = { name: "Ada" };\nconsole.log(user.email);',
          options: [
            { id: 'a', text: 'undefined' },
            { id: 'b', text: 'A ReferenceError', feedback: '`user` exists. Only the property is missing, and that gives undefined.' },
            { id: 'c', text: 'An empty line', feedback: 'There is no such property, so the value is undefined.' },
          ],
          correct: ['a'],
          explanation: 'A missing property gives `undefined`.',
        },
        {
          id: 'q5', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'const pet = { name: "Rex", legs: 4 };\npet.legs = 3;\nconsole.log(pet.name + " has " + pet.legs + " legs");',
          accept: ['Rex has 3 legs'],
          explanation: 'Line 2 changes `legs` to 3. `+` joins the pieces of text and the number together.',
        },
      ],
    },
  ],
  masteryRequires: ['objects-check'],
};
