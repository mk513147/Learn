import type { Lesson } from '../types';
import { givesBack, holds, printsLine } from './fund-kit';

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
  estimatedMinutes: 20,
  objectives: [
    { id: 'o1', text: 'Describe a program as a list of exact instructions that the computer follows in order.' },
    { id: 'o2', text: 'Use `console.log` to print text and the result of a sum.' },
    { id: 'o3', text: 'Read a short program from top to bottom and predict exactly what it prints.' },
  ],
  newTerms: [
    { term: 'program', plain: 'A list of instructions for a computer, written in a language it can follow.' },
    { term: 'JavaScript', plain: 'The programming language you learn here. Every web browser can run it.' },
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
      body: 'A [[program]] is a list of [[instruction|instructions]]. The computer follows them **exactly**. It does not guess what you meant.\n\nIf you tell it to add when you meant to multiply, it adds. It will not notice your mistake. That is why programmers check their steps carefully.\n\nComputers do not understand English. So we write the instructions in a programming language. Here you learn [[JavaScript]]. It has few words and strict spelling.',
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
      body: '`console.log(...)` means "show this". Whatever you put inside the brackets appears as one line of [[output]]. Programmers say that the line is **printed**. No paper is involved: it appears on the screen.',
    },
    {
      kind: 'steps',
      heading: 'The same line, piece by piece: console.log("Hello!");',
      steps: [
        { title: '`console`', detail: 'The place where a program writes its messages. In the exercises it is the box called Console.' },
        { title: '`.log`', detail: 'Write something down there. The dot joins the two words: the `log` of the `console`.' },
        { title: '`(` and `)`', detail: 'Round brackets. What you want to show goes between them. Every opening bracket needs a closing one.' },
        { title: '`"Hello!"`', detail: 'A text. The quotes show where it starts and where it ends. They are not printed.' },
        { title: '`;`', detail: 'A semicolon. It ends the instruction, like the full stop at the end of a sentence.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Text and sums',
      body: 'A piece of text in a program is called a [[string]]. It always goes inside quotes. Numbers and sums go in without quotes.\n\nYou can use `+` (add), `-` (subtract), `*` (multiply) and `/` (divide). The star means "times", because the letter x would look like a word.',
    },
    {
      kind: 'trace',
      heading: 'Watch a program run, line by line',
      intro: 'A shop sells books for 12 dollars each. This program prints the price of one book and of three books. Press **Play** or **Next**.',
      code: 'console.log("One book costs:");\nconsole.log(12);\nconsole.log("Three books cost:");\nconsole.log(12 * 3);',
      steps: [
        { line: 1, say: 'The computer starts at the top. This line prints the text inside the quotes.', out: 'One book costs:' },
        { line: 2, say: 'Next line. 12 is a number, so it is printed as a number.', out: '12' },
        { line: 3, say: 'Another piece of text is printed.', out: 'Three books cost:' },
        { line: 4, say: 'First the sum is worked out: 12 × 3 = 36. Then 36 is printed.', out: '36' },
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'You learn this by doing it',
      body: 'You do not have to remember everything on this page. In the exercises you type code yourself, and you can come back here at any time.\n\nMake mistakes on purpose, too. Nothing you type there can damage your computer.',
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
    'A ticket machine runs a program. Your choice goes in, the price rules run, and a ticket comes out.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'first-lines',
      title: 'Write Your First Program',
      brief: 'A warm-up. Type your own instructions, press **Run tests** and see what they print.',
      difficulty: 1,
      xp: 30,
      hints: [
        'Copy the finished line and change only the part between the quotes.',
        'Line 2 could be `console.log("My name is Ada");`.',
        'Line 3 is `console.log(6 * 7);`, without quotes, so that the computer works it out.',
      ],
      starterCode: '// Lines that start with // are notes for people. The computer skips them.\n\n// 1. This instruction is finished. Press "Run tests" and look at the Console box.\nconsole.log("Hello!");\n\n// 2. Below this note, print a text of your own, such as your name.\n\n// 3. Below this note, print the answer to 6 times 7. Let the computer do the sum.\n',
      tests: [
        printsLine('t1', 1, 'Hello!'),
        { id: 't2', description: 'Line 2 of the output is a text of your own', assert: '(() => { const got = $printed[1]; if (got === undefined) throw new Error("The program did not print a second line yet."); if (got.trim() === "" || got === "42") throw new Error("Line 2 should be your own text."); return true; })()' },
        printsLine('t3', 3, '42', 'Line 3 of the output is the answer to 6 times 7'),
      ],
      solution: 'console.log("Hello!");\nconsole.log("My name is Ada");\nconsole.log(6 * 7);',
      solutionAfterAttempts: 3,
    },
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
          prompt: 'A program should print 36, but it prints 12 * 3 instead. What is the most likely mistake?',
          options: [
            { id: 'a', text: 'The sum was written inside quotes, so it was printed as text.' },
            { id: 'b', text: 'The computer made a mistake in the maths.', feedback: 'Computers do arithmetic exactly. The instruction itself must be different from what was meant.' },
            { id: 'c', text: 'The numbers are too big for the computer.', feedback: '36 is a small number for a computer.' },
          ],
          correct: ['a'],
          explanation: '`console.log("12 * 3")` prints the text. `console.log(12 * 3)` prints 36.',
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
      body: 'The code you write is just text, like a letter. Inside every browser is an [[engine]]: a program that reads JavaScript and runs it.\n\nThe engine works in two rounds:\n\n1. **Check.** It reads all of your code and checks the grammar. This is called [[parsing]].\n2. **Run.** Only if the grammar is right does it start at line 1 and follow your instructions.\n\nThat is why there are two kinds of error: one for each round.',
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
      title: 'Errors are normal',
      body: 'An error message is not a telling-off. It is help. Every programmer sees several of them every day. Read the message, repair one thing and run the program again.',
    },
    {
      kind: 'steps',
      heading: 'How to read "ReferenceError: oops is not defined (line 3)"',
      steps: [
        { title: 'ReferenceError', detail: 'The **kind** of error. This kind means: "You used a name that I do not know."' },
        { title: 'oops is not defined', detail: 'The **reason**. The unknown name is `oops`. "Not defined" means that nothing in the program has that name.' },
        { title: 'line 3', detail: 'The **place**. Count the lines from the top, or look at the numbers beside your code. A SyntaxError comes without a line in this app. Then look for a bracket or a quote without its partner.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Three names you will see often',
      body: '- **SyntaxError:** the grammar is wrong. Look for a missing bracket or quote. Nothing has run.\n- **ReferenceError:** a name is unknown. Look for a typing mistake, or for text without quotes.\n- **TypeError:** you tried something that this kind of value cannot do. You will meet it later.',
    },
    {
      kind: 'summary',
      points: [
        'An engine runs your JavaScript. It reads and checks the whole file first (parsing), then runs it.',
        'A syntax error is a grammar mistake. Nothing runs, not even the first line.',
        'A runtime error happens while running. Lines before it have already run; lines after it do not run.',
        'An error message tells you the kind of error, the reason and often the line. Start there.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Thinking the lines before a grammar mistake still run.', why: 'Parsing happens before running. One syntax error stops the whole file from starting.', fix: 'Fix syntax errors first. Look for a bracket or a quote without its partner.' },
    { mistake: 'Ignoring the error message and guessing.', why: 'The message already says what kind of error happened and where.', fix: 'Read the first line of the message, then go to the line, if it gives one.' },
    { mistake: 'Assuming nothing happened because the program crashed.', why: 'With a runtime error, every line before it has already run.', fix: 'Check the output: it shows how far the program got.' },
  ],
  realWorld: [
    'Code editors underline grammar mistakes as you type. They run the same grammar check before you even save.',
    'When a program crashes, the error message names the kind of error and the line. Programmers read that first.',
    'Browsers each contain a JavaScript engine. Chrome and Edge use V8; Firefox uses SpiderMonkey.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'repair-two-errors',
      title: 'Repair a Broken Program',
      brief: 'A warm-up. This program has two mistakes. Run it, read the message, repair one mistake, and run it again.',
      difficulty: 1,
      xp: 40,
      hints: [
        'The first message is "missing ) after argument list". It gives no line, so search for it: somewhere a `(` has no closing `)`.',
        'Repair line 6: `console.log(3 * 4);`. Then run it again: you get a new message. That is progress!',
        'The new message says that Goodbye is not defined. It is a text, so it needs quotes: `console.log("Goodbye");`.',
      ],
      starterCode: '// This program should print three lines:\n//   Good morning\n//   12\n//   Goodbye\nconsole.log("Good morning");\nconsole.log(3 * 4;\nconsole.log(Goodbye);\n',
      tests: [printsLine('t1', 1, 'Good morning'), printsLine('t2', 2, '12'), printsLine('t3', 3, 'Goodbye')],
      solution: 'console.log("Good morning");\nconsole.log(3 * 4);\nconsole.log("Goodbye");',
      solutionAfterAttempts: 3,
    },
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
          explanation: 'Parsing comes first. Only a file with correct grammar is run.',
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
      kind: 'text',
      heading: 'Choosing a name',
      body: 'You choose the name yourself. There are a few rules:\n\n- Use letters and digits, and start with a letter. `player1` is fine, `1player` is not.\n- No spaces. Join the words and start each new word with a capital letter: `heroName`, `ticketPrice`.\n- Small and capital letters are different. `score` and `Score` are two names.\n\nPick a name that says what is inside. `price` helps the next reader. `x` does not.',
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
      body: '- `let` makes a variable you can give a new value later.\n- `const` makes a variable that keeps its first value. Trying to change it stops the program with a TypeError.\n\nUse `const` unless the value really needs to change. Then, when you read the code, you know it stays the same.\n\nWrite `let` only **once**, when you make the variable. After that, use the name alone: `score = 10`. Writing `let score` a second time is a SyntaxError.\n\nOlder code uses `var`. It behaves in surprising ways, so use `let` or `const` instead.',
    },
    {
      kind: 'trace',
      heading: 'Copying a value into another variable',
      intro: 'What happens to `b` when `a` changes? Make a guess before you press **Play**.',
      code: 'let a = 5;\nlet b = a;\na = 9;\nconsole.log(a);\nconsole.log(b);',
      steps: [
        { line: 1, say: 'Make `a` and store 5 in it.', vars: { a: '5' } },
        { line: 2, say: 'Right side first: what is in `a`? It is 5. So 5 is stored in `b`. Now there are two boxes, each with its own 5.', vars: { a: '5', b: '5' } },
        { line: 3, say: 'Store 9 in `a`. Nobody touches the box `b`.', vars: { a: '9', b: '5' } },
        { line: 4, say: 'Print what is in `a`.', vars: { a: '9', b: '5' }, out: '9' },
        { line: 5, say: 'Print what is in `b`. It still holds 5. `b` got a copy of the value, not a link to `a`.', vars: { a: '9', b: '5' }, out: '5' },
      ],
    },
    {
      kind: 'text',
      heading: 'Kinds of value',
      body: 'Every value has a [[type]]. These are the ones you will use most:\n\n- **string**: text, in quotes: `"Ada"`\n- **number**: `42` or `3.5`\n- **boolean**: `true` or `false`\n- **undefined**: nothing has been stored here yet. Nobody has used the box.\n- **null**: empty on purpose. Somebody put a note in the box that says "empty".\n\nThe first three are the ones you need every day.',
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
        '`let b = a` copies the value. Changing `a` afterwards does not change `b`.',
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
      body: 'You have met `+ - * /` already. A piece of code that works out to a value is called an [[expression]].\n\nJavaScript follows the school rule: `*` and `/` are done before `+` and `-`. So `2 + 3 * 4` is 14, not 20. Use brackets to choose the order: `(2 + 3) * 4` is 20.\n\nThe `%` operator gives the remainder. Share 10 sweets between 3 children. Each child gets 3, and 1 sweet is left. So `10 % 3` is 1. A number is even when `% 2` gives 0.',
    },
    {
      kind: 'code',
      heading: 'Joining text with +',
      language: 'js',
      code: 'const name = "Ada";\nconst coins = 7;\n\nconsole.log("Hello, " + name);             // Hello, Ada\nconsole.log(name + " has " + coins + " coins");  // Ada has 7 coins\nconsole.log("Total: " + (2 + 3));          // Total: 5\nconsole.log("Total: " + 2 + 3);            // Total: 23  (oops!)',
      caption: 'Between numbers, + adds. Next to text, it joins the pieces into one longer text. It adds no spaces, so write them inside the quotes. Put sums in brackets, or the digits are joined too.',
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
      heading: 'And, or, not: see the difference',
      language: 'js',
      code: 'const isRaining = true;\nconst isCold = false;\n\nconsole.log(isRaining && isCold);   // false: only one of them is true\nconsole.log(isRaining || isCold);   // true:  one is enough\nconsole.log(!isCold);               // true:  not cold',
      caption: 'Read the lines aloud: "raining and cold", "raining or cold", "not cold".',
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
      kind: 'callout',
      tone: 'insight',
      title: 'Why programs count money in cents',
      body: 'Try `0.1 + 0.2`. The answer is 0.30000000000000004. Computers store most decimal numbers only approximately.\n\nWhole numbers are exact. So a price of 12.50 is often kept as 1250 cents, and only shown as 12.50.',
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
      kind: 'code',
      id: 'cinema-trip',
      title: 'A Trip to the Cinema',
      brief: 'Work out what the trip costs and whether you can go. Let the computer do every sum and every comparison.',
      difficulty: 1,
      xp: 80,
      hints: [
        'Step 1: `const total = ticketPrice * people;`. Use the names, not the numbers.',
        'Step 3 has two questions with "and" between them: `total <= money && isOpen`.',
        'Step 4: `const message = "Total: " + total;`. The space goes inside the quotes.',
      ],
      starterCode: 'const ticketPrice = 8;\nconst people = 3;\nconst money = 30;\nconst isOpen = true;\n\n// 1. Make a const called total: the ticket price times the number of people.\n\n// 2. Make a const called moneyLeft: the money minus the total.\n\n// 3. Make a const called canGo. It is true when the total is at most the money\n//    AND the cinema is open.\n\n// 4. Make a const called message: the text "Total: " joined with the total.\n',
      tests: [
        holds('t1', 'total', 24),
        holds('t2', 'moneyLeft', 6),
        holds('t3', 'canGo', true),
        holds('t4', 'message', 'Total: 24'),
      ],
      solution: 'const ticketPrice = 8;\nconst people = 3;\nconst money = 30;\nconst isOpen = true;\n\nconst total = ticketPrice * people;\nconst moneyLeft = money - total;\nconst canGo = total <= money && isOpen;\nconst message = "Total: " + total;',
      solutionAfterAttempts: 3,
    },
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
  masteryRequires: ['cinema-trip', 'operators-check'],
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
      kind: 'callout',
      tone: 'tip',
      title: 'Keep the brackets tidy',
      body: 'Every `{` needs its `}`. Start the lines between them two spaces further to the right. The computer ignores those spaces. But you can see at a glance which lines belong together.\n\nThere is no semicolon after the closing `}`.',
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
      body: 'A condition does not have to be a comparison. Any value works. These count as false: `false`, `0`, `""` (empty text), `undefined` and `null`. They are called **falsy**.\n\nNearly everything else counts as true (**truthy**), even `"0"` and `"false"`, because they are non-empty text.',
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
        '`false`, `0`, `""`, `undefined` and `null` count as false. Nearly everything else counts as true.',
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
      kind: 'code',
      id: 'shop-decisions',
      title: 'Three Decisions in a Shop',
      brief: 'Write three small decisions for an online shop. When they work, change the numbers at the top of each part and see what happens.',
      difficulty: 2,
      xp: 90,
      hints: [
        'Part 1: `if (basket >= 50) { delivery = 0; }`. There is no `let` inside: the variable exists already.',
        'Part 2: check the most special case first. `if (stock === 0)`, then `else if (stock < 5)`, then `else`.',
        'Part 3: one of the two is enough, so use `||`: `if (isMember || hasCoupon)`.',
      ],
      starterCode: '// 1. Delivery costs 4. It is free (0) for a basket of 50 or more.\nconst basket = 62;\nlet delivery = 4;\n// Write an if here that changes delivery.\n// Do not write let again: the variable is already there.\n\n// 2. The stock message is "Sold out" when stock is 0,\n//    "Almost gone" when it is below 5, and "In stock" otherwise.\nconst stock = 3;\nlet stockMessage = "";\n// Write if, else if and else here.\n\n// 3. The discount is 10 for members. People with a coupon get it too.\nconst isMember = false;\nconst hasCoupon = true;\nlet discount = 0;\n// Write one if here, with || in it.\n\nconsole.log(delivery);\nconsole.log(stockMessage);\nconsole.log(discount);\n',
      tests: [
        { id: 't1', description: 'Delivery is free from 50, and costs 4 below that', assert: '(() => { const want = basket >= 50 ? 0 : 4; if (delivery !== want) throw new Error("With a basket of " + basket + ", delivery is " + delivery + ". It should be " + want + "."); return true; })()' },
        { id: 't2', description: 'The stock message fits the stock', assert: '(() => { const want = stock === 0 ? "Sold out" : stock < 5 ? "Almost gone" : "In stock"; if (stockMessage !== want) throw new Error("With a stock of " + stock + ", the message is \\"" + stockMessage + "\\". It should be \\"" + want + "\\"."); return true; })()' },
        { id: 't3', description: 'Members and people with a coupon get 10 off', assert: '(() => { const want = isMember || hasCoupon ? 10 : 0; if (discount !== want) throw new Error("The discount is " + discount + ". It should be " + want + "."); return true; })()' },
      ],
      solution: 'const basket = 62;\nlet delivery = 4;\nif (basket >= 50) {\n  delivery = 0;\n}\n\nconst stock = 3;\nlet stockMessage = "";\nif (stock === 0) {\n  stockMessage = "Sold out";\n} else if (stock < 5) {\n  stockMessage = "Almost gone";\n} else {\n  stockMessage = "In stock";\n}\n\nconst isMember = false;\nconst hasCoupon = true;\nlet discount = 0;\nif (isMember || hasCoupon) {\n  discount = 10;\n}\n\nconsole.log(delivery);\nconsole.log(stockMessage);\nconsole.log(discount);',
      solutionAfterAttempts: 3,
    },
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
  masteryRequires: ['shop-decisions', 'conditionals-check'],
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
    { term: 'call', plain: 'To run a function, by writing its name and brackets: `addTip(20)`.' },
    { term: 'parameter', plain: 'A name in the function\'s brackets that stands for an input, such as `bill`.' },
    { term: 'argument', plain: 'The actual value you pass in when you call the function, such as `20`.' },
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
      limits: 'A real machine uses up the fruit. A function does not use up its inputs. You can call it again and again with the same ones.',
    },
    {
      kind: 'text',
      heading: 'Why functions exist',
      body: 'Imagine adding tax to prices in ten places. You would write the same sum ten times. If the tax changed, you would need to fix all ten.\n\nA function gives a set of instructions a **name**. You write them once, then use the name wherever you need them.\n\nWe build one up in three small steps: a function that only does something, one with an input, and one that gives a result back.',
    },
    {
      kind: 'code',
      heading: 'Step 1: a function that does something',
      language: 'js',
      code: 'function sayHello() {\n  console.log("Hello!");\n}\n\nsayHello();   // Hello!\nsayHello();   // Hello!',
      caption: 'The first three lines only teach JavaScript the name `sayHello`. They print nothing. Each `sayHello();` below is a call: it runs the lines between the curly brackets.',
    },
    {
      kind: 'code',
      heading: 'Step 2: a function with an input',
      language: 'js',
      code: 'function greet(name) {\n  console.log("Hello, " + name + "!");\n}\n\ngreet("Ada");   // Hello, Ada!\ngreet("Bo");    // Hello, Bo!',
      caption: '`name` is the parameter: an empty box that waits for a value. "Ada" and "Bo" are the arguments. Each call puts a new value into the box.',
    },
    {
      kind: 'code',
      heading: 'Step 3: a function that gives a result back',
      language: 'js',
      code: '//       name   parameter\nfunction addTip(bill) {\n  const total = bill + 5;\n  return total;              // hand the result back\n}\n\nconsole.log(addTip(20));     // 25\nconsole.log(addTip(50));     // 55',
      caption: 'After `return`, the result takes the place of the call. So `console.log(addTip(20))` becomes `console.log(25)`.',
    },
    {
      kind: 'trace',
      heading: 'Follow one call',
      intro: 'Watch the program jump into the function and back out again. Notice when `bill` exists.',
      code: 'function addTip(bill) {\n  return bill + 5;\n}\n\nconst lunch = addTip(20);\nconsole.log(lunch);',
      steps: [
        { line: 1, say: 'JavaScript learns the function. Nothing inside it runs yet. It waits until it is called.', vars: {} },
        { line: 5, say: '`addTip(20)` is a call. The program jumps into the function, and 20 goes into the parameter `bill`.', vars: {} },
        { line: 2, say: 'Inside the function, `bill` is 20. 20 + 5 = 25. `return` hands 25 back and ends the call.', vars: { bill: '20' } },
        { line: 5, say: 'Back where the call was. The returned 25 is stored in `lunch`. `bill` is gone: it only existed during the call.', vars: { lunch: '25' } },
        { line: 6, say: 'Print the result.', vars: { lunch: '25' }, out: '25' },
      ],
    },
    {
      kind: 'text',
      heading: 'Printing is not returning',
      body: 'This is the point where most beginners get stuck, so take your time.\n\n- `console.log` shows a value to a **person**. The program itself cannot use it any more.\n- `return` hands a value back to the **program**. Nobody sees it, but the next line can use it.\n\nThink of a shop assistant. Printing is saying the price aloud. Returning is handing you a note with the price on it. You can take the note to the till.',
    },
    {
      kind: 'code',
      heading: 'The difference in code',
      language: 'js',
      code: 'function showDouble(n) {\n  console.log(n * 2);\n}\nfunction getDouble(n) {\n  return n * 2;\n}\n\nconst a = showDouble(4);   // prints 8, but hands nothing back\nconst b = getDouble(4);    // prints nothing, but hands 8 back\n\nconsole.log(a);            // undefined\nconsole.log(b + 1);        // 9',
      caption: 'Only the result of `getDouble` can be used in the next sum.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'No return means undefined',
      body: 'If a function has no `return`, it gives back `undefined`. The sum inside still happens, but its answer is lost. Forgetting `return` is one of the most common beginner bugs.',
    },
    {
      kind: 'code',
      heading: 'More than one input',
      language: 'js',
      code: 'function area(width, height) {\n  return width * height;\n}\n\nconsole.log(area(3, 4));   // 12',
      caption: 'Put a comma between the inputs. The order decides which is which: 3 goes into `width` and 4 goes into `height`.',
    },
    {
      kind: 'code',
      heading: 'A shorter way: arrow functions',
      language: 'js',
      code: '// The way you know:\nfunction double(n) {\n  return n * 2;\n}\n\n// The same function, written with an arrow:\nconst twice = (n) => n * 2;\n\nconsole.log(double(4));   // 8\nconsole.log(twice(4));    // 8',
      caption: 'Read `(n) => n * 2` as "take n, give back n times 2". After the arrow, a single sum is returned without the word `return`. Both ways are fine.',
    },
    {
      kind: 'text',
      heading: 'Ready-made functions',
      body: 'JavaScript comes with many functions you can call:\n\n- `Math.round(2.6)` gives 3: the nearest whole number.\n- `Math.floor(2.6)` gives 2: it always rounds down.\n- `Math.max(4, 9)` gives 9, and `Math.min(4, 9)` gives 4.\n- `Math.random()` gives a number between 0 and 1, a different one each time.\n\nEven `console.log` is a function. You have been calling one since the first lesson.',
    },
    {
      kind: 'text',
      heading: 'Names inside a function stay inside',
      body: 'A parameter, or a variable made inside a function, only exists inside that function. The part of a program where a name can be used is its [[scope]].\n\nCode inside a function **can** use names from outside it. Code outside **cannot** see names inside. To get a value out, `return` it. A later lesson looks at this more closely.',
    },
    {
      kind: 'text',
      heading: 'Pure functions and side effects',
      body: 'A **pure function** only uses its inputs and only gives back a result. Same inputs, same result, every time. `addTip` is pure.\n\nAnything else a function does is a **side effect**. Printing with `console.log` is one: it changes what is on the screen. Changing a variable outside the function is another.\n\nSide effects are often needed: a program that shows nothing is no use. But pure functions are much easier to check and to trust.',
    },
    {
      kind: 'summary',
      points: [
        'A function is a named set of instructions. Define it once, call it many times.',
        'Arguments go into parameters. `return` sends a result back to where the call was.',
        '`console.log` shows a value to a person. `return` hands it to the program.',
        'Without `return`, a function gives back `undefined`.',
        'Names made inside a function only exist inside it.',
        'A pure function depends only on its inputs and changes nothing outside itself.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Forgetting to `return` the result.', why: 'The function gives back `undefined`, and the problem shows up later, where the value is used.', fix: 'Check that every function meant to produce a value ends with `return`.' },
    { mistake: 'Writing the name without brackets: `addTip` instead of `addTip(5)`.', why: 'Without brackets, the function is not called. You get the function itself, not its result.', fix: 'Add brackets, with the arguments inside them.' },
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
      kind: 'code',
      id: 'small-machines',
      title: 'Three Small Machines',
      brief: 'A warm-up. Each function needs just one line between its curly brackets.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Each line starts with `return`. Printing with `console.log` is not enough here.',
        '`double`: `return n * 2;`.',
        '`greet`: join three pieces of text: "Hello, " and `name` and "!".',
      ],
      starterCode: '// 1. double(4) gives back 8.\nfunction double(n) {\n\n}\n\n// 2. greet("Ada") gives back the text "Hello, Ada!"\nfunction greet(name) {\n\n}\n\n// 3. area(3, 4) gives back 12: the width times the height.\nfunction area(width, height) {\n\n}\n\nconsole.log(double(4));\nconsole.log(greet("Ada"));\nconsole.log(area(3, 4));\n',
      tests: [
        givesBack('t1', 'double(4)', 8),
        givesBack('t2', 'double(50)', 100),
        givesBack('t3', 'greet("Ada")', 'Hello, Ada!'),
        givesBack('t4', 'greet("Bo")', 'Hello, Bo!'),
        givesBack('t5', 'area(3, 4)', 12),
      ],
      solution: 'function double(n) {\n  return n * 2;\n}\n\nfunction greet(name) {\n  return "Hello, " + name + "!";\n}\n\nfunction area(width, height) {\n  return width * height;\n}\n\nconsole.log(double(4));\nconsole.log(greet("Ada"));\nconsole.log(area(3, 4));',
      solutionAfterAttempts: 3,
    },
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
      starterCode: '// priceInCents: a whole number, such as 1000 for $10.00\n// taxRate: 0.2 means 20% tax\n//\n// The sum: the price, plus 20% of the price, is the price times 1.2.\n// Where does 1.2 come from? It is 1 + taxRate.\n//\n// Return the price including tax, rounded to whole cents.\nfunction priceWithTax(priceInCents, taxRate) {\n  // your code here\n}\n\nconsole.log(priceWithTax(1000, 0.2)); // should print 1200\n',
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
      kind: 'callout',
      tone: 'tip',
      title: 'Colon inside, equals sign outside',
      body: 'While you write the object, use a colon and end each line with a comma: `name: "Ada",`.\n\nLater, when you change it, use a dot and an equals sign: `user.age = 37;`.',
    },
    {
      kind: 'code',
      heading: 'An object inside an object',
      language: 'js',
      code: 'const user = {\n  name: "Ada",\n  address: { city: "London", street: "Main Street" },\n};\n\nconsole.log(user.address.city);   // London',
      caption: 'The value of a property can be another object. Read `user.address.city` from left to right: take the user, then the address, then its city.',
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
      kind: 'code',
      id: 'make-a-pet',
      title: 'Make a Pet',
      brief: 'Make an object for a dog called Rex. Then change it as his day goes on.',
      difficulty: 1,
      xp: 80,
      hints: [
        'Step 1: `const pet = { name: "Rex", age: 3, isHungry: true };`. Put a comma between the properties.',
        'Steps 2 to 4 use a dot and an equals sign, such as `pet.age = 4;`. There is no `let` or `const` before it.',
        'Step 5: `const label = pet.name + " belongs to " + pet.owner;`. Mind the spaces inside the quotes.',
      ],
      starterCode: '// 1. Make a const called pet. It is an object with three properties:\n//    name is "Rex", age is 3 and isHungry is true.\n\n// 2. It is his birthday. Change his age to 4.\n\n// 3. He has had his dinner. Change isHungry to false.\n\n// 4. Add a new property called owner with the text "Ada".\n\n// 5. Make a const called label with the text "Rex belongs to Ada".\n//    Build it from the name and the owner of the pet.\n',
      tests: [
        holds('t1', 'pet.name', 'Rex'),
        holds('t2', 'pet.age', 4),
        holds('t3', 'pet.isHungry', false),
        holds('t4', 'pet.owner', 'Ada'),
        holds('t5', 'label', 'Rex belongs to Ada'),
      ],
      solution: 'const pet = { name: "Rex", age: 3, isHungry: true };\n\npet.age = 4;\npet.isHungry = false;\npet.owner = "Ada";\n\nconst label = pet.name + " belongs to " + pet.owner;',
      solutionAfterAttempts: 3,
    },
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
  masteryRequires: ['make-a-pet', 'objects-check'],
};
