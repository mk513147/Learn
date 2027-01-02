import type { DevtoolsRow, Lesson, TopicId } from '../types';
import { givesBack, holds, printsLine } from './fund-kit';

/**
 * Lessons for: devtools.console, devtools.error-messages, devtools.common-errors, devtools.page-errors, devtools.stack-traces, devtools.async-errors, devtools.console-tools.
 *
 * Written for complete beginners (docs/product/content-style-guide.md).
 * The error texts are the real ones of Chrome. The line numbers in the drawings
 * are the line numbers of the practice pages: change both together.
 */

/* ================================================================== */
/* devtools.console                                                     */
/* ================================================================== */

const BAKERY_LOG: DevtoolsRow[] = [
  { text: 'The page has started', at: 'practice.html:9' },
  { text: 'basket: (2) [{…}, {…}]', at: 'practice.html:10' },
  { text: 'adding Bread 3', at: 'practice.html:12' },
  { text: 'adding Cake 12', at: 'practice.html:12' },
  { text: 'Only 1 cake left', tone: 'warning', at: 'practice.html:14' },
  { text: 'The oven is off', tone: 'error', at: 'practice.html:15' },
  { text: 'The page is ready', at: 'practice.html:16' },
];

const consoleLesson: Lesson = {
  estimatedMinutes: 40,
  objectives: [
    { id: 'o1', text: 'Open the Console and tell normal messages, warnings and errors apart.' },
    { id: 'o2', text: 'Print your own messages with a label, so that you know later what they mean.' },
    { id: 'o3', text: 'Ask the Console what a name holds, and try out a line of code.' },
    { id: 'o4', text: 'See whether a value is a number or only text that looks like one.' },
  ],
  newTerms: [
    { term: 'Console', plain: 'The panel of DevTools that lists the messages of a page. You can also type code into it.' },
    { term: 'prompt', plain: 'The line at the bottom of the Console with a small > in front. Code you type there runs at once.' },
    { term: 'warning', plain: 'A yellow message. Something looks wrong, but the page carried on.' },
    { term: 'label', plain: 'A few words you print in front of a value, so that you know which value it is.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'The logbook and the radio of a ship',
      intro: 'The crew of a ship writes down what happens. The captain reads the book, and can also call the crew on the radio and ask.',
      pairs: [
        { icon: '📖', everyday: 'The logbook, with one line for each event', idea: 'The [[Console]]: a list of messages from the page' },
        { icon: '✏️', everyday: 'A note the crew writes on purpose', idea: 'A line that you print with `console.log`' },
        { icon: '🚨', everyday: 'An entry in red: "Engine has stopped"', idea: 'An error, often written by the browser itself' },
        { icon: '📻', everyday: 'The radio: "How much fuel is left?"', idea: 'The [[prompt]]: you type a question and get an answer' },
      ],
      limits: 'A logbook is kept for years. The Console is normally emptied each time the page loads.',
    },
    {
      kind: 'text',
      heading: 'Open the Console',
      body: 'Press Ctrl+Shift+J (Mac: Cmd+Option+J). DevTools opens with the [[Console]] in front. If DevTools is open already, click the **Console** tab.\n\nEvery message is one row:\n\n- At the left is the message.\n- At the right is the place it came from, such as `practice.html:12`. That means line 12 of `practice.html`. Click it to see that line.\n\nAre you working in another panel? Press Esc. A small Console opens at the bottom, below that panel.',
    },
    {
      kind: 'code',
      heading: 'A page that talks to you',
      language: 'html',
      code: `<!DOCTYPE html>
<h1>Corner Bakery</h1>
<p>Open the Console to see more.</p>
<script>
  const basket = [
    { name: "Bread", price: 3 },
    { name: "Cake", price: 12 },
  ];
  console.log("The page has started");
  console.log("basket:", basket);
  for (const item of basket) {
    console.log("adding", item.name, item.price);
  }
  console.warn("Only 1 cake left");
  console.error("The oven is off");
  console.log("The page is ready");
</script>`,
      caption: 'A visitor sees only the heading and one sentence. Everything else goes to the Console. `console.warn` and `console.error` print like `console.log`, in another colour.',
    },
    {
      kind: 'devtools',
      heading: 'The messages of this page',
      intro: 'This is what the Console shows for the page above.',
      steps: [
        { panel: 'Console', page: 'Corner Bakery\nOpen the Console to see more.', rows: BAKERY_LOG, note: 'Seven messages, oldest at the top. The page itself shows none of them.' },
        { panel: 'Console', page: 'Corner Bakery\nOpen the Console to see more.', rows: BAKERY_LOG.map((r, i) => (i === 2 || i === 3 ? { ...r, here: true } : r)), note: 'These two rows both come from line 12. That line sits in a loop, so it ran once for each item.' },
        { panel: 'Console', page: 'Corner Bakery\nOpen the Console to see more.', rows: BAKERY_LOG.map((r, i) => (i === 4 || i === 5 ? { ...r, here: true } : r)), note: 'Yellow is a [[warning]], red is an error. Here the page printed both on purpose. It carried on: "The page is ready" still appears.' },
        {
          panel: 'Console', page: 'Corner Bakery\nOpen the Console to see more.',
          rows: [BAKERY_LOG[0]!, { text: '▼ basket: (2) [{…}, {…}]', at: 'practice.html:10', here: true }, { text: '    ▶ 0: {name: \'Bread\', price: 3}' }, { text: '    ▶ 1: {name: \'Cake\', price: 12}' }, { text: '      length: 2' }, ...BAKERY_LOG.slice(2)],
          note: 'A list is folded up. Click the small triangle, and it opens. The (2) in front says that it has two items.',
        },
        {
          panel: 'Sources', page: 'Corner Bakery\nOpen the Console to see more.',
          rows: [{ line: 11, text: 'for (const item of basket) {' }, { line: 12, text: '  console.log("adding", item.name, item.price);', here: true }, { line: 13, text: '}' }, { line: 14, text: 'console.warn("Only 1 cake left");' }],
          note: 'You clicked `practice.html:12`. Sources opens and marks the line that printed the message.',
        },
      ],
    },
    {
      kind: 'text',
      heading: 'Four ways to print',
      body: '- `console.log("...")` is for everything you want to know while you work.\n- `console.info("...")` does the same. Chrome shows no difference.\n- `console.warn("...")` prints a yellow [[warning]]: odd, but the page can go on.\n- `console.error("...")` prints a red message: something really failed.\n\n`console.error` only **prints**. It does not stop your program, and it repairs nothing.\n\nIs the same message printed many times in a row? Chrome shows it once, with a number in a circle in front of it.',
    },
    {
      kind: 'code',
      heading: 'Give every value a label',
      language: 'js',
      code: 'const total = 15;\nconst count = 2;\n\nconsole.log(total);             // 15 ... but 15 what?\nconsole.log("total:", total);   // total: 15\nconsole.log("total:", total, "count:", count);\nconsole.log({ total, count });  // {total: 15, count: 2}',
      caption: 'Put a [[label]] in front, and separate the parts with commas. The last line is a trick: `{ total, count }` is short for `{ total: total, count: count }`. The names become the labels.',
    },
    {
      kind: 'devtools',
      heading: 'Ask the page a question',
      intro: 'Click beside the small > at the bottom of the Console. Type, then press Enter. The answer appears below your line.',
      steps: [
        { panel: 'Console', rows: [{ text: '2 + 3', tone: 'input' }, { text: '<· 5' }], note: 'The simplest question: a sum. Chrome marks the answer with a small arrow.' },
        { panel: 'Console', rows: [{ text: 'basket.length', tone: 'input' }, { text: '<· 2' }, { text: 'basket[1].name', tone: 'input' }, { text: '<· \'Cake\'' }], note: 'The Console knows the names that the script of the page made at its top level. Type a name to see what it holds right now.' },
        { panel: 'Console', rows: [{ text: 'basket[0].price', tone: 'input' }, { text: '<· 3' }, { text: '"3"', tone: 'input' }, { text: '<· \'3\'' }], note: 'Look at the quotes. `3` is a number. `\'3\'` is text, even though it looks like a number.' },
        { panel: 'Console', rows: [{ text: 'let tip = 2', tone: 'input' }, { text: '<· undefined' }, { text: 'tip + 1', tone: 'input' }, { text: '<· 3' }], note: 'You can make your own names too. Here `undefined` is not a fault. It means: this line has no answer to show.' },
        { panel: 'Console', rows: [{ text: 'basket.push({ name: "Tea", price: 2 })', tone: 'input' }, { text: '<· 3' }, { text: 'basket.length', tone: 'input' }, { text: '<· 3' }], note: 'Code typed here really changes the page. The list now has three items, until you load the page again.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Keys that save time',
      body: '- **Arrow up** brings back the line you typed before. Change it and press Enter again.\n- **Tab** accepts the grey suggestion while you type.\n- **Shift+Enter** starts a new line without running the code yet.\n- **Ctrl+L** clears the list. So does the button that looks like a circle with a line through it.\n\nClearing removes only the messages. The page does not change.',
    },
    {
      kind: 'trace',
      heading: 'Printing shows where it goes wrong',
      intro: 'This program should add 3 + 4 + 5. The answer should be 12. Watch the printed lines.',
      code: 'const prices = [3, "4", 5];\nlet total = 0;\nfor (const price of prices) {\n  total = total + price;\n  console.log("after", price, "total is", total);\n}',
      steps: [
        { line: 1, say: 'Three prices. The one in the middle has quotes, so it is text.', vars: { prices: '[ 3, "4", 5 ]' } },
        { line: 2, say: 'The total starts at 0.', vars: { prices: '[ 3, "4", 5 ]', total: '0' } },
        { line: 4, say: '0 + 3 is 3.', vars: { price: '3', total: '3' } },
        { line: 5, say: 'So far, so good.', vars: { price: '3', total: '3' }, out: 'after 3 total is 3' },
        { line: 4, say: 'A number plus text does not add. It joins: 3 and "4" become "34".', vars: { price: '"4"', total: '"34"' } },
        { line: 5, say: 'Here it goes wrong for the first time. That is the clue.', vars: { price: '"4"', total: '"34"' }, out: 'after 4 total is 34' },
        { line: 4, say: 'The total is text now, so the 5 is joined as well.', vars: { price: '5', total: '"345"' } },
        { line: 5, say: 'The wrong answer comes from the **second** round, not from this one.', vars: { price: '5', total: '"345"' }, out: 'after 5 total is 345' },
      ],
    },
    {
      kind: 'text',
      heading: 'Number or text? Look for the quotes',
      body: 'A piece of text printed alone has no quotes. So `console.log("4")` and `console.log(4)` look almost the same.\n\nTwo ways to be sure:\n\n- Type the name at the [[prompt]]. Text comes back with quotes: `\'4\'`.\n- Print the whole list or object. Inside them, text keeps its quotes: `[3, \'4\', 5]`.\n\nThe same is true for `true` and `\'true\'`. The second one is only a word. `\'true\' === true` is `false`.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'An object that you open later shows its later values',
      body: 'You print an object, and the page changes it afterwards. Then you click the triangle. The opened object shows the values of **now**, not those of the moment you printed it.\n\nDo you need the value of that moment? Print the one property: `console.log("total:", cart.total)`. Numbers and text never change afterwards.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Never paste code from a stranger',
      body: 'Code in the Console may do everything you may do on that page. It can read your messages or change your password.\n\nSomeone who says "paste this and get a gift" wants your account. Chrome warns you the first time you paste, and makes you type `allow pasting`. Do that only for code that you understand.',
    },
    {
      kind: 'steps',
      heading: 'Try it in your own browser',
      steps: [
        { title: 'Open the page', detail: 'Save the bakery page above as `practice.html`, and open it with a double click. Press Ctrl+Shift+J (Mac: Cmd+Option+J).' },
        { title: 'Read the messages', detail: 'You see seven rows. Find the yellow one and the red one.' },
        { title: 'Open the basket', detail: 'Click the triangle beside `basket:`. Open `0` as well, and find the price of the bread.' },
        { title: 'Ask a question', detail: 'Type `basket[0].price + basket[1].price` and press Enter. The answer is 15.' },
        { title: 'Change something', detail: 'Type `basket[0].price = 100` and press Enter. Press the arrow up twice and then Enter. Now the answer is 112.' },
        { title: 'Load the page again', detail: 'Press F5 (Mac: Cmd+R). The messages come back, and the bread costs 3 again.' },
      ],
    },
    {
      kind: 'text',
      heading: 'My message is not there',
      body: 'Go through this list:\n\n- Did you save the file and load the page again?\n- Is there a word in the **Filter** box at the top of the Console? Then only rows with that word are shown. Empty it.\n- Did the program get that far? Print something one line earlier.\n- Is there a red error above? It may have stopped the program before your line.',
    },
    {
      kind: 'summary',
      points: [
        'Ctrl+Shift+J (Mac: Cmd+Option+J) opens the Console.',
        'A plain row is a normal message, yellow is a warning, red is an error. The place is at the right.',
        'Print a label with each value: `console.log("total:", total)`.',
        'Type a name at the prompt to see what it holds now. Quotes mean that it is text.',
        'Never paste code that you do not understand.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Printing bare values: `console.log(a); console.log(b);`', why: 'Ten lines later you see "3" and "7", and nobody knows which is which.', fix: 'Add a label, such as `console.log("a:", a)`.' },
    { mistake: 'Joining an object to text with a plus: `console.log("basket: " + basket)`.', why: 'The plus turns the object into text. You see only `[object Object]`.', fix: 'Use a comma: `console.log("basket:", basket)`. Then you can open it.' },
    { mistake: 'Thinking that the grey `undefined` after your line is an error.', why: 'The Console shows the answer of every line. `let tip = 2` has no answer.', fix: 'Ignore it. Errors are red.' },
    { mistake: 'Believing that `console.error` stops the program.', why: 'It only prints a red row. The next line of your code runs as usual.', fix: 'Use `if` to skip the rest, when the program must not go on.' },
  ],
  realWorld: [
    'Most developers keep the Console open all day, and look there first when a page acts strangely.',
    'When you report a fault to a shop or a bank, the support team may ask for a picture of your Console.',
    'Some companies greet curious people in the Console of their site, with a picture made of letters or an invitation to apply for a job.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'print-with-labels',
      title: 'Warm-up: Print with Labels',
      brief: 'Write five short lines that print useful messages. Your output appears in the small console of this app.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Put a comma between the label and the value: `console.log("shop:", shop);`. The comma adds the space for you.',
        'Job 3 goes inside the loop: `console.log("item:", item.name);`.',
        'Job 4 is `console.warn("sold out:", "Cake");` and job 5 is `console.error("The oven is off");`.',
      ],
      starterCode: 'const shop = "Corner Bakery";\nconst items = [{ name: "Bread" }, { name: "Cake" }];\n\n// 1. Print the shop with a label. Wanted:   shop: Corner Bakery\n\n// 2. Print how many items there are. Wanted:   count: 2\n\nfor (const item of items) {\n  // 3. Print each name. Wanted:   item: Bread   and then   item: Cake\n\n}\n\n// 4. Print a warning (yellow). Wanted:   sold out: Cake\n\n// 5. Print an error (red). Wanted:   The oven is off\n',
      tests: [
        printsLine('shop', 1, 'shop: Corner Bakery'),
        printsLine('count', 2, 'count: 2'),
        printsLine('item1', 3, 'item: Bread'),
        printsLine('item2', 4, 'item: Cake'),
        printsLine('warn', 5, 'sold out: Cake'),
        printsLine('error', 6, 'The oven is off'),
      ],
      solution: 'const shop = "Corner Bakery";\nconst items = [{ name: "Bread" }, { name: "Cake" }];\n\nconsole.log("shop:", shop);\n\nconsole.log("count:", items.length);\n\nfor (const item of items) {\n  console.log("item:", item.name);\n}\n\nconsole.warn("sold out:", "Cake");\n\nconsole.error("The oven is off");',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'match',
      id: 'console-row-meaning',
      title: 'What Does This Row Tell You?',
      brief: 'Match each thing you see in the Console with its meaning.',
      difficulty: 1,
      xp: 70,
      hints: ['Quotes around an answer mean text.', 'The part at the right end of a row is a place.'],
      targets: [
        { id: 'place', label: 'The place it came from' },
        { id: 'text', label: 'The value is text' },
        { id: 'number', label: 'The value is a number' },
        { id: 'noanswer', label: 'The line has no answer to show' },
        { id: 'list', label: 'A folded list' },
      ],
      cards: [
        { id: 'c1', label: 'shop.js:27 at the right of a row', targetId: 'place', wrongFeedback: 'Read it as "file, then line": line 27 of shop.js.' },
        { id: 'c2', label: '\'12\'', targetId: 'text', wrongFeedback: 'Look at the quotes around it.' },
        { id: 'c3', label: '12', targetId: 'number', wrongFeedback: 'There are no quotes, so what kind of value is it?' },
        { id: 'c4', label: 'undefined, after you typed let a = 1', targetId: 'noanswer', wrongFeedback: 'The line worked. It just has nothing to give back.' },
        { id: 'c5', label: '(3) [{…}, {…}, {…}]', targetId: 'list', wrongFeedback: 'The square brackets and the (3) say what it is and how long it is.' },
      ],
    },
    {
      kind: 'debug',
      id: 'missing-discount',
      title: 'The Missing Discount',
      brief: 'Members should pay 5 less, but nobody does. Use what the Console shows, then repair the function.',
      difficulty: 2,
      xp: 120,
      ticket: {
        title: 'Members pay the full price',
        reporter: 'Mara, shop owner',
        severity: 'medium',
        body: 'Ada is a member. Her bread costs 20, so she should pay 15. The shop asks for 20.\n\nThere is no red message. The page just gives the wrong price.',
      },
      evidence: [
        { label: 'Questions typed into the Console', content: '> customer\n<· {name: \'Ada\', member: \'true\'}\n\n> customer.member === true\n<· false' },
      ],
      buggyCode: 'const customer = { name: "Ada", member: "true" };   // comes from the sign-up form\n\n// Members pay 5 less. Everybody else pays the full price.\nfunction priceFor(person, price) {\n  if (person.member === true) {\n    return price - 5;\n  }\n  return price;\n}\n\nconsole.log("Ada pays:", priceFor(customer, 20));\n',
      tests: [
        givesBack('ada', 'priceFor(customer, 20)', 15, 'Ada is a member, so she pays 15 instead of 20'),
        givesBack('ben', 'priceFor({ name: "Ben", member: "false" }, 20)', 20, 'Ben is not a member (the form says "false"), so he pays 20'),
      ],
      rootCause: 'The form stores the word "true", not the value true. `"true" === true` is false, so the discount never came. In the Console, the quotes around \'true\' gave it away.',
      hints: [
        'Look at the answer to the first question. What is around the word true?',
        'The form gives text: "true" or "false". The `if` compares it with the value `true`, without quotes.',
        'Compare with the text: `if (person.member === "true") {`.',
      ],
      solution: 'const customer = { name: "Ada", member: "true" };   // comes from the sign-up form\n\n// Members pay 5 less. Everybody else pays the full price.\nfunction priceFor(person, price) {\n  if (person.member === "true") {\n    return price - 5;\n  }\n  return price;\n}\n\nconsole.log("Ada pays:", priceFor(customer, 20));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'console-check',
      title: 'Reading the Console',
      brief: 'Say what each picture of the Console tells you.',
      difficulty: 2,
      xp: 90,
      passThreshold: 0.8,
      hints: ['Read the message first, then the place at the right.', 'Quotes mean text. A plus joins text.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'Where does this message come from?',
          code: 'after discount: 15                    shop.js:27',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: 'Line 27 of the file shop.js' },
            { id: 'b', text: 'Line 15 of the file shop.js', feedback: '15 belongs to the message. It is the value that was printed.' },
            { id: 'c', text: 'It is message number 27', feedback: 'Messages have no numbers. After the file name comes the line.' },
          ],
          correct: ['a'],
          explanation: 'The right side names the file and the line. Click it to jump there.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'You ask for the value of `count`. What do you learn?',
          code: '> count\n<· \'7\'',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: 'count holds text, so count + 1 gives "71"' },
            { id: 'b', text: 'count holds the number 7', feedback: 'A number has no quotes around it.' },
            { id: 'c', text: 'count is a list with 7 items', feedback: 'A list is shown with square brackets, such as (2) [1, 2].' },
          ],
          correct: ['a'],
          explanation: 'The quotes mean text. Text plus a number joins them, so you get "71".',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'You type `let price = 5` into the Console. It answers `undefined`. What should you do?',
          options: [
            { id: 'a', text: 'Nothing. The line worked; it has no answer to show' },
            { id: 'b', text: 'Type it again, because it failed', feedback: 'A failure would be red. Type `price` to see that it holds 5.' },
            { id: 'c', text: 'Load the page again', feedback: 'Then your new name would be gone.' },
          ],
          correct: ['a'],
          explanation: 'Making a name gives no answer, so the Console shows undefined. The name exists and holds 5.',
        },
        {
          id: 'q4', type: 'choice', style: 'code-reading',
          prompt: 'The list `cart` holds two items. Which line lets you open it in the Console?',
          options: [
            { id: 'a', text: 'console.log("cart:", cart)' },
            { id: 'b', text: 'console.log("cart: " + cart)', feedback: 'The plus turns the list into text, such as [object Object],[object Object].' },
            { id: 'c', text: 'console.log("cart")', feedback: 'This prints only the word cart.' },
          ],
          correct: ['a'],
          explanation: 'With a comma, the Console gets the list itself. You can open it with the triangle.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'A stranger writes: "Paste this line into the Console of your bank and get 50 euros." What is going on?',
          options: [
            { id: 'a', text: 'It is a trick: the code could act in your name' },
            { id: 'b', text: 'It is safe, because the Console only prints', feedback: 'The Console runs code. That code may do everything you may do on the page.' },
            { id: 'c', text: 'It is safe if you load the page again afterwards', feedback: 'By then the code may have sent your data away.' },
          ],
          correct: ['a'],
          explanation: 'Code in the Console works with your rights on that site. Only run code that you understand.',
        },
      ],
    },
  ],
  masteryRequires: ['missing-discount', 'console-check'],
};

/* ================================================================== */
/* devtools.error-messages                                              */
/* ================================================================== */

const TICKET_PAGE = 'Ticket price';
const TICKET_ERROR: DevtoolsRow = { text: 'Uncaught TypeError: Cannot read properties of undefined (reading \'toFixed\')\n    at practice.html:8:32', tone: 'error', at: 'practice.html:8' };
const TICKET_LOG: DevtoolsRow[] = [
  { text: 'The page has started', at: 'practice.html:4' },
  { text: 'price: undefined', at: 'practice.html:7' },
  TICKET_ERROR,
  { text: 'The second script still runs', at: 'practice.html:12' },
];

const errorMessages: Lesson = {
  estimatedMinutes: 40,
  objectives: [
    { id: 'o1', text: 'Take a red message apart into its kind, its text and its place.' },
    { id: 'o2', text: 'Jump from the message to the line of code, and check the names on that line.' },
    { id: 'o3', text: 'Explain why the mistake is often above the line that the message names.' },
    { id: 'o4', text: 'Repair errors one at a time, starting with the first one.' },
  ],
  newTerms: [
    { term: 'uncaught', plain: 'Nothing in the program caught this error. So the script stopped, and the browser wrote the error in the Console.' },
    { term: 'kind of error', plain: 'The word before the colon, such as TypeError. It says what sort of problem it is.' },
    { term: 'column', plain: 'How far from the left a place is. 8:32 means line 8, character 32.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A note from the postman',
      intro: 'A letter comes back. On it is a red note: "Cannot deliver: there is no house number 90. Mill Road." It is not rude. It tells you exactly what to check.',
      pairs: [
        { icon: '📮', everyday: '"Cannot deliver"', idea: 'The [[kind of error]], such as TypeError' },
        { icon: '📝', everyday: '"There is no house number 90"', idea: 'The text: what exactly went wrong' },
        { icon: '📍', everyday: '"Mill Road"', idea: 'The place: the file and the line' },
        { icon: '✍️', everyday: 'You wrote 90 and meant 9', idea: 'The real mistake, made earlier, when you wrote the address' },
      ],
      limits: 'A postman can guess what you meant. The browser never guesses. It tells you what it found, and you work out why.',
    },
    {
      kind: 'code',
      heading: 'One red message',
      language: 'text',
      code: 'Uncaught TypeError: Cannot read properties of undefined (reading \'toFixed\')     practice.html:8\n    at practice.html:8:32',
      caption: 'It looks like a lot. It is always built from the same few parts.',
    },
    {
      kind: 'steps',
      heading: 'The parts of a red message',
      steps: [
        { title: 'Uncaught', detail: 'No `catch` in your program took care of it, so the script stopped here. You see this word on nearly every red error. See [[uncaught]].' },
        { title: 'TypeError', detail: 'The [[kind of error]]. It stands before the first colon.' },
        { title: 'Cannot read properties of undefined (reading \'toFixed\')', detail: 'The text. It names what the program tried to do. Names from **your** code stand in it, here `toFixed`. They are your best clue.' },
        { title: 'practice.html:8', detail: 'The place: the file, then the line. It is at the right side, and you can click it.' },
        { title: 'at practice.html:8:32', detail: 'The same place with the [[column]] added. When functions call each other, there are more lines that start with "at".' },
      ],
    },
    {
      kind: 'text',
      heading: 'What the kind tells you',
      body: '- **ReferenceError**: the program used a **name** that does not exist here. Check the spelling of the name.\n- **TypeError**: the name exists, but the **value** is the wrong sort of thing. Check what it holds.\n- **SyntaxError**: a comma, quote or bracket is missing or too many. The browser could not even read the code.\n- **RangeError**: a number is far too big or too small for the job.\n- **Error**: your own code, or the code of somebody else, said `throw new Error("...")`. Read the text: a person wrote it.',
    },
    {
      kind: 'code',
      heading: 'A page with one mistake',
      language: 'html',
      code: `<!DOCTYPE html>
<h1>Ticket price</h1>
<script>
  console.log("The page has started");
  const ticket = { film: "Space Cats", price: 9 };
  const price = ticket.prize;
  console.log("price:", price);
  console.log("To pay:", price.toFixed(2));
  console.log("The page is ready");
</script>
<script>
  console.log("The second script still runs");
</script>`,
      caption: '`toFixed(2)` turns a number into text with two digits after the point: 9 becomes "9.00". Can you see the mistake already?',
    },
    {
      kind: 'devtools',
      heading: 'From the red message to the repair',
      intro: 'Follow the message of this page, step by step.',
      steps: [
        { panel: 'Console', page: TICKET_PAGE, rows: TICKET_LOG, note: 'One red message. "The page is ready" is missing, because the script stopped. The second script is not harmed: each script stops on its own.' },
        { panel: 'Console', page: TICKET_PAGE, rows: TICKET_LOG.map((r, i) => (i === 2 ? { ...r, here: true } : r)), note: 'Read it aloud: "I wanted to read `toFixed` from something, but that something is undefined." Now click `practice.html:8`.' },
        {
          panel: 'Sources', page: TICKET_PAGE,
          rows: [{ line: 5, text: 'const ticket = { film: "Space Cats", price: 9 };' }, { line: 6, text: 'const price = ticket.prize;' }, { line: 7, text: 'console.log("price:", price);' }, { line: 8, text: 'console.log("To pay:", price.toFixed(2));', here: true }],
          note: 'Sources marks line 8. Look at what stands before `.toFixed`. It is `price`. So `price` is undefined.',
        },
        {
          panel: 'Sources', page: TICKET_PAGE,
          rows: [{ line: 5, text: 'const ticket = { film: "Space Cats", price: 9 };' }, { line: 6, text: 'const price = ticket.prize;', here: true }, { line: 7, text: 'console.log("price:", price);' }, { line: 8, text: 'console.log("To pay:", price.toFixed(2));' }],
          note: 'Line 8 is innocent. Ask: where did `price` get its value? In line 6. There it says `prize`, and the ticket has no `prize`.',
        },
        { panel: 'Console', page: TICKET_PAGE, rows: [...TICKET_LOG.slice(0, 1), { text: 'price: 9', at: 'practice.html:7' }, { text: 'To pay: 9.00', at: 'practice.html:8' }, { text: 'The page is ready', at: 'practice.html:9' }, TICKET_LOG[3]!], note: 'You changed `prize` to `price`, saved, and loaded the page again. No red is left, and the last line appears.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'insight',
      title: 'The line is where it was noticed',
      body: 'The message names the line where the program could not go on. The mistake is often above it, where a value was made.\n\nReading a property that does not exist is allowed in JavaScript. You get `undefined`, and no error. The trouble starts only when you **use** it.',
    },
    {
      kind: 'trace',
      heading: 'Two lines between mistake and message',
      intro: '`toUpperCase()` gives back the text in capital letters. Which line has the mistake, and which line gets the blame?',
      code: 'const pets = ["cat", "dog"];\nconst last = pets[2];\nconsole.log("last:", last);\nconsole.log(last.toUpperCase());\nconsole.log("Done");',
      steps: [
        { line: 1, say: 'Two pets. Their indexes are 0 and 1.', vars: { pets: '[ "cat", "dog" ]' } },
        { line: 2, say: 'Here is the mistake: there is no index 2. But no error yet. `last` is simply undefined.', vars: { pets: '[ "cat", "dog" ]', last: 'undefined' } },
        { line: 3, say: 'The print already shows that something is wrong.', vars: { pets: '[ "cat", "dog" ]', last: 'undefined' }, out: 'last: undefined' },
        { line: 4, say: 'Now the program needs `last`, and cannot go on. The message names line 4. Line 5 never runs.', vars: { pets: '[ "cat", "dog" ]', last: 'undefined' }, out: 'TypeError: Cannot read properties of undefined (reading \'toUpperCase\')' },
      ],
    },
    {
      kind: 'text',
      heading: 'Several red messages? Start at the top',
      body: 'One mistake can cause many messages. The first one broke something, and the others trip over it.\n\n- Scroll up to the **first** red message.\n- Repair only that one.\n- Save, load the page again, and read afresh.\n\nOften the rest is gone. And sometimes a **new** message appears. That is good news: the script got further than before.',
    },
    {
      kind: 'text',
      heading: 'A SyntaxError stops everything',
      body: 'Before a script runs, the browser reads all of it. If a bracket is missing, it cannot understand the script, and runs **no line** of it. Not even a `console.log` in the first line.\n\nSo when none of your messages appears, look for a SyntaxError. The line it names is where the browser got lost. The missing sign is usually on that line or just above it.',
    },
    {
      kind: 'text',
      heading: 'Messages that are not about your code',
      body: 'Look at the file name at the right. Do you know it? If not, the message may come from an extension: a small program that you added to your browser, such as an ad blocker.\n\nTo be sure, open your page in an Incognito window, with Ctrl+Shift+N (Mac: Cmd+Shift+N). Extensions are normally switched off there. Is the message gone? Then it was not yours.\n\nIn a page whose address has no file name, the place may read `(index):12`. That is line 12 of the page itself.',
    },
    {
      kind: 'steps',
      heading: 'Try it in your own browser',
      steps: [
        { title: 'Open the ticket page', detail: 'Save it as `practice.html`, open it, and press Ctrl+Shift+J (Mac: Cmd+Option+J).' },
        { title: 'Read the red message', detail: 'Find its kind, its text and its place. Which line of the first script never ran?' },
        { title: 'Ask the page', detail: 'Type `price` at the prompt: the answer is `undefined`. Type `ticket`: you see that the property is called `price`.' },
        { title: 'Jump to the line', detail: 'Click `practice.html:8`. Sources opens with line 8 marked.' },
        { title: 'Repair it', detail: 'In your editor, change `prize` in line 6 to `price`. Save, and press F5 (Mac: Cmd+R). You see "To pay: 9.00".' },
        { title: 'Break it in another way', detail: 'Delete the last `)` of line 9 and load again. Now there is a SyntaxError, and "The page has started" is gone too.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Searching for a message',
      body: 'Copy the text into a search engine, but leave out the names from your own code. Search for "TypeError Cannot read properties of undefined reading". Thousands of people had it before you.\n\nFirefox and Safari use other words for the same error. Firefox says "can\'t access property "toFixed", price is undefined". Safari says "undefined is not an object".',
    },
    {
      kind: 'summary',
      points: [
        'Read three things: the kind, the text and the place.',
        'Click the place at the right to see the line.',
        'The line is where the error was noticed. Ask where the value came from, and go up.',
        'Repair the first red message, load the page again, and then look at the next one.',
        'After a SyntaxError, no line of that script runs.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Closing the Console because red text looks frightening.', why: 'The message names the line and the problem. Without it, you have to search everywhere.', fix: 'Read the first red message aloud, slowly, word by word.' },
    { mistake: 'Changing the line that the message names, although it is fine.', why: 'The bad value was made earlier. The named line only used it.', fix: 'Find the name that holds the wrong value, and look where it got that value.' },
    { mistake: 'Repairing five messages at once.', why: 'Four of them may come from the first. You change code that was right.', fix: 'Repair the first, load the page again, and read afresh.' },
    { mistake: 'Editing the code, but reading the old message.', why: 'The Console still shows the last run until you save the file and load the page.', fix: 'Save, press F5 (Mac: Cmd+R), and then read.' },
  ],
  realWorld: [
    'In a team, a good fault report contains the full text of the red message and its place. Often that is enough to find the cause.',
    'Experienced developers see red messages every day. They are not better at avoiding them, only faster at reading them.',
    'Big websites collect the error messages of their visitors, and repair those that appear most often first.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'take-it-apart',
      title: 'Warm-up: Take It Apart',
      brief: 'Two red messages stand in the comments. Fill in what you can read from them.',
      difficulty: 1,
      xp: 50,
      hints: [
        'The kind is the word just before the first colon, without "Uncaught": `const kind1 = "ReferenceError";`.',
        'The place is at the right: the file, a colon, then the line.',
        'In the second message, the text names the function that does not exist: `slcie`. The line is a number, so write 7 without quotes.',
      ],
      starterCode: '// Message 1:\n//   Uncaught ReferenceError: basket is not defined          shop.js:14\n\n// 1. The kind of error, as text\nconst kind1 = "";\n// 2. The name that the program does not know, as text\nconst unknownName = "";\n// 3. The line, as a number\nconst line1 = 0;\n\n// Message 2:\n//   Uncaught TypeError: cake.slcie is not a function        bakery.js:7\n\n// 4. The kind of error, as text\nconst kind2 = "";\n// 5. The file you open, as text\nconst file2 = "";\n// 6. The line, as a number\nconst line2 = 0;\n',
      tests: [
        holds('kind1', 'kind1', 'ReferenceError', 'The kind of message 1'),
        holds('name1', 'unknownName', 'basket', 'The unknown name in message 1'),
        holds('line1', 'line1', 14, 'The line of message 1, as a number'),
        holds('kind2', 'kind2', 'TypeError', 'The kind of message 2'),
        holds('file2', 'file2', 'bakery.js', 'The file of message 2'),
        holds('line2', 'line2', 7, 'The line of message 2, as a number'),
      ],
      solution: '// Message 1:\n//   Uncaught ReferenceError: basket is not defined          shop.js:14\n\nconst kind1 = "ReferenceError";\nconst unknownName = "basket";\nconst line1 = 14;\n\n// Message 2:\n//   Uncaught TypeError: cake.slcie is not a function        bakery.js:7\n\nconst kind2 = "TypeError";\nconst file2 = "bakery.js";\nconst line2 = 7;\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'debug',
      id: 'silent-scoreboard',
      title: 'The Scoreboard That Stops',
      brief: 'The winner is never announced. Repair the first error, run again, and read what comes next.',
      difficulty: 2,
      xp: 130,
      ticket: {
        title: 'No winner on the scoreboard',
        reporter: 'Tom, sports club',
        severity: 'high',
        body: 'The page should say "BEN wins", because Ben has the highest score. It says nothing at all.\n\nSomebody repaired one error last week. Maybe there is more than one.',
      },
      evidence: [
        { label: 'Console', content: 'Uncaught ReferenceError: bset is not defined        scores.js:10' },
      ],
      buggyCode: 'const players = [\n  { name: "Ada", score: 12 },\n  { name: "Ben", score: 30 },\n  { name: "Cleo", score: 21 },\n];\n\nfunction bestPlayer(list) {\n  let best = list[0];\n  for (const player of list) {\n    if (player.score > bset.score) {\n      best = player;\n    }\n  }\n  return best;\n}\n\nfunction announce(list) {\n  const winner = bestPlayer(list);\n  const shownName = winner.nmae;\n  return shownName.toUpperCase() + " wins";\n}\n\nconsole.log(announce(players));\n',
      tests: [
        givesBack('best', 'bestPlayer(players).name', 'Ben', 'bestPlayer finds Ben'),
        givesBack('announce', 'announce(players)', 'BEN wins', 'announce says "BEN wins"'),
        givesBack('other', 'announce([{ name: "Dan", score: 3 }])', 'DAN wins', 'It also works for a list with one player'),
      ],
      rootCause: 'There were two spelling mistakes. `bset` stopped the program first, so nobody could see the second one. `winner.nmae` gave undefined without an error, and only the line **below** it failed.',
      hints: [
        'The first message says that `bset` is not defined, in line 10. Which name did the author mean?',
        'Run it again. Now the message says "reading \'toUpperCase\'" of undefined. What stands before `.toUpperCase`, and where did it get its value?',
        'Change `bset` to `best` in line 10, and `winner.nmae` to `winner.name` in line 19.',
      ],
      solution: 'const players = [\n  { name: "Ada", score: 12 },\n  { name: "Ben", score: 30 },\n  { name: "Cleo", score: 21 },\n];\n\nfunction bestPlayer(list) {\n  let best = list[0];\n  for (const player of list) {\n    if (player.score > best.score) {\n      best = player;\n    }\n  }\n  return best;\n}\n\nfunction announce(list) {\n  const winner = bestPlayer(list);\n  const shownName = winner.name;\n  return shownName.toUpperCase() + " wins";\n}\n\nconsole.log(announce(players));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'order',
      id: 'error-routine',
      title: 'Your Routine for Red Messages',
      brief: 'Put the steps in the order in which you do them.',
      difficulty: 1,
      xp: 70,
      hints: ['You read before you change anything.', 'The last step proves that the repair worked.'],
      items: [
        { id: 'first', label: 'Find the first red message', detail: 'Scroll up if you have to' },
        { id: 'read', label: 'Read its kind and its text', detail: 'Which names from your code are in it?' },
        { id: 'jump', label: 'Click the place at the right', detail: 'Sources shows the line' },
        { id: 'value', label: 'Find out where the bad value was made', detail: 'Often some lines above' },
        { id: 'repair', label: 'Repair that one mistake and save', detail: 'Only this one' },
        { id: 'reload', label: 'Load the page again and look', detail: 'Is the message gone? Is there a new one?' },
      ],
      orderingRules: [
        { before: 'first', after: 'read', reason: 'Later messages may come from the first one. So choose the first before you read closely.' },
        { before: 'read', after: 'jump', reason: 'The text tells you what to look for on the line.' },
        { before: 'jump', after: 'value', reason: 'On the line you see which name holds the bad value. Then you can follow it upwards.' },
        { before: 'value', after: 'repair', reason: 'If you change code before you know the cause, you are guessing.' },
        { before: 'repair', after: 'reload', reason: 'The Console shows the last run. You need a new one to see whether it worked.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'error-messages-quiz',
      title: 'What Does It Say?',
      brief: 'Read the messages and decide where to look.',
      difficulty: 2,
      xp: 90,
      passThreshold: 0.8,
      hints: ['ReferenceError: a name. TypeError: a value. SyntaxError: a sign.', 'The named line uses the bad value. Where was it made?'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'What does this message tell you?',
          code: 'Uncaught ReferenceError: totalPrice is not defined        cart.js:22',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: 'Line 22 uses the name totalPrice, which does not exist there' },
            { id: 'b', text: 'totalPrice holds the value undefined', feedback: 'Then the name would exist. "Not defined" means that there is no such name.' },
            { id: 'c', text: 'The file cart.js was not found', feedback: 'The browser read at least 22 lines of it.' },
          ],
          correct: ['a'],
          explanation: 'A ReferenceError is about a name. Check its spelling, and where it was made.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'The message says: Cannot read properties of undefined (reading \'city\'), line 3. Which line has the mistake?',
          code: 'const user = { name: "Ada", address: { city: "Rome" } };\nconst home = user.adress;\nconsole.log(home.city);',
          options: [
            { id: 'a', text: 'Line 2: the property is spelled address' },
            { id: 'b', text: 'Line 3: city must be City', feedback: 'The message says that `home` is undefined. It never got as far as the city.' },
            { id: 'c', text: 'Line 1: the object is not allowed', feedback: 'An object inside an object is fine.' },
          ],
          correct: ['a'],
          explanation: '`user.adress` gives undefined without an error. Line 3 then tries to use it, and gets the blame.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'The first line of your script is `console.log("Hello")`, but nothing is printed. There is one SyntaxError in line 40. Why is there no "Hello"?',
          options: [
            { id: 'a', text: 'The browser could not read the script, so it ran no line of it' },
            { id: 'b', text: 'The script starts at line 40', feedback: 'Scripts start at the top. But this one never started.' },
            { id: 'c', text: 'The Console hides messages when there is an error', feedback: 'It shows everything that was printed. Here nothing was printed.' },
          ],
          correct: ['a'],
          explanation: 'The whole script is read before the first line runs. One missing bracket stops all of it.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'The Console shows eight red messages. What do you do?',
          options: [
            { id: 'a', text: 'Repair the first, load the page again, and look' },
            { id: 'b', text: 'Repair the last one, because it is the newest', feedback: 'The newest is often only a result of the first.' },
            { id: 'c', text: 'Delete the code that all eight name', feedback: 'You would lose working code, and the cause might remain.' },
          ],
          correct: ['a'],
          explanation: 'One mistake can cause many messages. After the first repair, often only few are left.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'You repaired a ReferenceError. Now there is a TypeError further down. What does that mean?',
          options: [
            { id: 'a', text: 'The script now gets further, and meets the next mistake' },
            { id: 'b', text: 'Your repair was wrong, so undo it', feedback: 'The first error is gone. The new one was waiting behind it.' },
            { id: 'c', text: 'The browser is confused and needs a restart', feedback: 'Messages describe your code. Read the new one.' },
          ],
          correct: ['a'],
          explanation: 'The script stopped at the first mistake before. So nobody could see the second one.',
        },
      ],
    },
  ],
  masteryRequires: ['silent-scoreboard', 'error-messages-quiz'],
};

/* ================================================================== */
/* devtools.common-errors                                               */
/* ================================================================== */

const FOUR_ERRORS: DevtoolsRow[] = [
  { text: 'Uncaught ReferenceError: shopname is not defined', tone: 'error', at: 'practice.html:5' },
  { text: 'Uncaught TypeError: Cannot read properties of undefined (reading \'toUpperCase\')', tone: 'error', at: 'practice.html:9' },
  { text: 'Uncaught TypeError: Assignment to constant variable.', tone: 'error', at: 'practice.html:13' },
  { text: 'Uncaught SyntaxError: missing ) after argument list', tone: 'error', at: 'practice.html:16' },
];

const commonErrors: Lesson = {
  estimatedMinutes: 55,
  objectives: [
    { id: 'o1', text: 'Recognise the most common red messages by their words.' },
    { id: 'o2', text: 'Know for each message where to look first, and how to repair it.' },
    { id: 'o3', text: 'Find out why a value is undefined or null, and go back to the cause.' },
    { id: 'o4', text: 'Explain the messages about JSON and about files that did not load.' },
    { id: 'o5', text: 'Find a fault that shows no red message at all.' },
  ],
  newTerms: [
    { term: 'JSON', plain: 'Text that holds data, written almost like a JavaScript object: `{"price": 5}`. Programs use it to send data to each other.', concept: 'json' },
    { term: 'server', plain: 'A computer on the internet that sends pages, pictures and data to your browser.', concept: 'client-server' },
    { term: 'status 404', plain: 'The answer "not found": the server works, but it has nothing at this address.' },
    { term: 'resource', plain: 'Any file a page needs, such as a picture, a script or a style sheet.' },
    { term: 'GET', plain: 'The word with which a browser asks for a file or for data.', concept: 'http-methods' },
    { term: 'guard', plain: 'An `if` that checks a value before the program uses it.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A doctor knows the common illnesses',
      intro: 'There are thousands of illnesses. But most people who visit a doctor have one of about twenty. The doctor knows those by heart.',
      pairs: [
        { icon: '🤒', everyday: 'The complaint: "It hurts when I swallow"', idea: 'The text of the red message' },
        { icon: '📋', everyday: 'The short list of usual causes', idea: 'The three or four usual mistakes behind that message' },
        { icon: '🔦', everyday: 'One look at the right place', idea: 'One question at the prompt of the Console' },
        { icon: '💊', everyday: 'Treating the cause, not the pain', idea: 'Repairing the line that made the bad value' },
      ],
      limits: 'A doctor can be unsure. With code you can always check: ask the Console what a name holds.',
    },
    {
      kind: 'text',
      heading: 'Two questions solve most of them',
      body: 'For every red message, ask:\n\n- **Which name is it about?** The message nearly always contains a name from your code.\n- **What does that name really hold?** Do not guess. Print it, or type it at the prompt.\n\nThe rest of this lesson is a list to look things up in. You do not have to learn it by heart. Come back to it when you meet one of these messages.',
    },
    {
      kind: 'steps',
      heading: 'Family 1: the name does not exist',
      steps: [
        { title: 'ReferenceError: totl is not defined', detail: 'Nobody made this name, at least not here. **Look for** a typo, or capitals: `userName` and `username` are two names. Perhaps the name was made inside `{ }` and does not exist outside. **Repair:** use the right name, or make it in a place that both can see.' },
        { title: 'ReferenceError: hello is not defined', detail: 'The same message, when you forgot the **quotes** around text. `console.log(hello)` looks for a name; `console.log("hello")` prints text.' },
        { title: 'ReferenceError: someFunction is not defined', detail: 'The function may be in another file that did not load. **Look for** a second red message about that file, often above this one.' },
        { title: 'ReferenceError: Cannot access \'total\' before initialization', detail: 'The name exists, but its `let` or `const` line comes further **down**. **Repair:** move that line above the first use.' },
      ],
    },
    {
      kind: 'steps',
      heading: 'Family 2: there is nothing there',
      steps: [
        { title: 'TypeError: Cannot read properties of undefined (reading \'name\')', detail: 'The code says `something.name`, and `something` is undefined. The word in brackets is **not** the problem. What stands **before** that dot is.' },
        { title: 'TypeError: Cannot read properties of null (reading \'name\')', detail: 'The same, with `null`. Somebody said on purpose: nothing here. Searches often answer `null` when they find nothing.' },
        { title: 'TypeError: Cannot set properties of undefined (setting \'name\')', detail: 'The code wanted to **write** `something.name = ...`. Again, `something` is undefined.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Why is it undefined?',
      body: 'These are the usual reasons. Go through them one by one:\n\n- The **property** is misspelled: `user.adress`.\n- The **index** is too big: `list[3]` in a list of three. The last index is 2.\n- A **search** found nothing. `list.find(...)` gives the first item that fits, or `undefined`.\n- A function has no **return**, so it gives back `undefined`.\n- The call left out an **input**: `greet()` instead of `greet("Ada")`.\n- The data looks different from what you expected. Print the whole object.',
    },
    {
      kind: 'devtools',
      heading: 'Chasing an undefined value',
      intro: 'A shop page wants to show the price of a pie. Follow the questions.',
      steps: [
        { panel: 'Console', page: 'Price of the pie: ', rows: [{ text: 'Uncaught TypeError: Cannot read properties of undefined (reading \'price\')', tone: 'error', at: 'shop.js:7' }], note: 'Something is undefined, and the code wanted its `price`. Click `shop.js:7`.' },
        { panel: 'Sources', page: 'Price of the pie: ', rows: [{ line: 1, text: 'const menu = [' }, { line: 2, text: '  { dish: "Soup", price: 5 },' }, { line: 3, text: '  { dish: "Pie", price: 8 },' }, { line: 4, text: '];' }, { line: 5, text: '' }, { line: 6, text: 'const found = menu.find((item) => item.name === "Pie");' }, { line: 7, text: 'console.log(found.price);', here: true }], note: 'Before `.price` stands `found`. So `found` is undefined. It was made in line 6.' },
        { panel: 'Console', page: 'Price of the pie: ', rows: [{ text: 'found', tone: 'input' }, { text: '<· undefined' }, { text: 'menu[1]', tone: 'input' }, { text: '<· {dish: \'Pie\', price: 8}', here: true }], note: 'The prompt confirms it. Now look at one item of the list: its property is called `dish`, not `name`.' },
        { panel: 'Console', page: 'Price of the pie: ', rows: [{ text: 'menu.find((item) => item.dish === "Pie")', tone: 'input' }, { text: '<· {dish: \'Pie\', price: 8}', tone: 'good' }], note: 'Try the repair at the prompt first. It finds the pie. Now put it into your file.' },
      ],
    },
    {
      kind: 'code',
      heading: 'Three ways to repair "nothing there"',
      language: 'js',
      code: 'const menu = [{ dish: "Soup", price: 5 }];\nconst found = menu.find((item) => item.dish === "Cake");   // undefined: no cake\n\n// 1. A mistake in the code? Correct the spelling or the index.\n\n// 2. Can it really be missing? Put a guard in front.\nif (found === undefined) {\n  console.log("We have no cake today");\n} else {\n  console.log(found.price);\n}\n\n// 3. The short form of a guard: ?. gives undefined instead of an error.\nconsole.log(found?.price);   // undefined',
      caption: 'A [[guard]] is right when a value **may** be missing, such as a dish that is sold out. `found?.price` means "the price, if there is something". Do not use it to hide a typo: then nothing is red, and the page is still wrong.',
    },
    {
      kind: 'steps',
      heading: 'Family 3: the wrong sort of value',
      steps: [
        { title: 'TypeError: text.toUppercase is not a function', detail: 'The brackets `( )` call something that is not a function. **Look for** a typo: it is `toUpperCase`. Capitals count.' },
        { title: 'TypeError: items.map is not a function', detail: 'The name is right, but `items` is not a list. Perhaps it is an object with the list inside. Type `items` at the prompt, and you may need `items.list.map(...)`.' },
        { title: 'TypeError: total is not a function', detail: 'You called a number or text: `total()`. Often two things have the same name, or a sign is missing: `5(a + b)` must be `5 * (a + b)`.' },
        { title: 'TypeError: basket is not iterable', detail: '"Iterable" means: you can go through it one by one. `for (const x of basket)` needs a list, and `basket` is an object, a number or undefined.' },
        { title: 'TypeError: Assignment to constant variable.', detail: 'A name made with `const` gets a second value. This message names nobody, so click the line. **Repair:** use `let` if the value must change.' },
        { title: 'RangeError: Invalid array length', detail: 'A number makes no sense for the job. Here a list should have, say, -1 items. Print the number, and ask how it was worked out.' },
      ],
    },
    {
      kind: 'steps',
      heading: 'Family 4: the code cannot be read',
      steps: [
        { title: 'SyntaxError: missing ) after argument list', detail: 'In a call, the closing `)` is missing. It is also shown when a comma or a quote is missing between two inputs.' },
        { title: 'SyntaxError: Unexpected end of input', detail: 'The file ended, but a `{` is still open. The named line is the **last** one and does not help. Check the `{ }` of the part that you changed last.' },
        { title: 'SyntaxError: Unexpected token \'}\'', detail: 'There is a sign where it does not fit. Here it is one `}` too many. Look at that sign and the line above it.' },
        { title: 'SyntaxError: Invalid or unexpected token', detail: 'Usually a quote that was opened and never closed. Curly quotes copied from a text document cause it as well.' },
        { title: 'SyntaxError: Unexpected identifier \'b\'', detail: '"Identifier" means name. A name stands where a comma, a plus or an operator should be, as in `{ a: 1 b: 2 }`.' },
        { title: 'SyntaxError: Identifier \'total\' has already been declared', detail: 'Two `let` or `const` lines make the same name. **Repair:** drop the second `let`, or choose another name.' },
        { title: 'SyntaxError: Cannot use import statement outside a module', detail: 'The script wants to load code from another file. The page has to say so: `<script type="module" src="app.js">`.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Let your editor count the brackets',
      body: 'Click beside a bracket in a code editor such as VS Code. It marks the partner of that bracket. If there is none, you have found the gap.\n\nClean spaces at the start of each line help too. Then a missing `}` is easy to see.',
    },
    {
      kind: 'code',
      heading: 'Four broken scripts to practise on',
      language: 'html',
      code: `<!DOCTYPE html>
<h1>Four broken scripts</h1>
<script>
  const shop = { name: "Corner Bakery" };
  console.log(shopname);
</script>
<script>
  const cakes = ["carrot", "lemon"];
  console.log(cakes[2].toUpperCase());
</script>
<script>
  const stock = 5;
  stock = stock - 1;
</script>
<script>
  console.log("This never prints";
</script>`,
      caption: 'Each script stands alone, so each one shows its own message. Cover the next drawing, and guess the four messages first.',
    },
    {
      kind: 'devtools',
      heading: 'One message after the other',
      steps: [
        { panel: 'Console', page: 'Four broken scripts', rows: FOUR_ERRORS, note: 'Four messages, one from each script. Read only the kinds first: a name, a value, a value, a sign.' },
        { panel: 'Console', page: 'Four broken scripts', rows: FOUR_ERRORS.map((r, i) => (i === 0 ? { ...r, here: true } : r)), note: 'Nobody made `shopname`. A dot is missing: `shop.name`.' },
        { panel: 'Console', page: 'Four broken scripts', rows: FOUR_ERRORS.map((r, i) => (i === 1 ? { ...r, here: true } : r)), note: 'Before `.toUpperCase` stands `cakes[2]`. There are two cakes, so the last index is 1.' },
        { panel: 'Console', page: 'Four broken scripts', rows: FOUR_ERRORS.map((r, i) => (i === 2 ? { ...r, here: true } : r)), note: '`stock` was made with `const`, and line 13 gives it a new value. The stock must change, so use `let`.' },
        { panel: 'Console', page: 'Four broken scripts', rows: FOUR_ERRORS.map((r, i) => (i === 3 ? { ...r, here: true } : r)), note: 'The `)` before the semicolon is missing. This script did not run at all.' },
        { panel: 'Console', page: 'Four broken scripts', rows: [{ text: 'Corner Bakery', at: 'practice.html:5' }, { text: 'LEMON', at: 'practice.html:9' }, { text: 'This never prints', at: 'practice.html:16' }], note: 'After four small repairs, nothing is red. The third script works too. It just prints nothing.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Family 5: data that is not JSON',
      body: '[[JSON]] is data written as text. `JSON.parse(text)` turns that text into a real object. If the text is not proper JSON, you get a **SyntaxError**. But your code is fine! The **text** is the problem.\n\nJSON is strict. Names and words need double quotes, and there is no comma after the last item: `{"name": "Ada", "age": 36}`.\n\nPrint the text just before you read it: `console.log("text:", text)`. Mostly you see the reason at once.',
    },
    {
      kind: 'steps',
      heading: 'What the JSON messages mean',
      steps: [
        { title: 'Unexpected token \'<\', "<!DOCTYPE "... is not valid JSON', detail: 'The most common one. The text begins with `<`, so it is a **web page**, not data. Usually the address was wrong, and a page such as "Not found" came back.' },
        { title: 'Unexpected end of JSON input', detail: 'The text is empty or was cut off.' },
        { title: '"undefined" is not valid JSON', detail: 'You gave `JSON.parse` no text at all, but `undefined`. Find out why the value is missing.' },
        { title: '"[object Object]" is not valid JSON', detail: 'It was an object already. Leave out `JSON.parse`. To turn an object into JSON, use `JSON.stringify`.' },
        { title: 'Expected property name or \'}\' in JSON at position 1 (line 1 column 2)', detail: 'The names have no double quotes, such as `{name: "Ada"}` or `{\'name\': \'Ada\'}`. The position says where reading stopped.' },
      ],
    },
    {
      kind: 'steps',
      heading: 'Family 6: a file did not arrive',
      steps: [
        { title: 'Failed to load resource: net::ERR_FILE_NOT_FOUND', detail: 'You opened a page from your own disk, and it names a [[resource]] that is not there. The right side shows which one. **Look for** a typo in `src` or `href`, a wrong folder, or capitals.' },
        { title: 'Failed to load resource: the server responded with a status of 404 (Not Found)', detail: 'The same on a real website. The [[server]] answered with [[status 404]]. Check the address.' },
        { title: 'Failed to load resource: the server responded with a status of 500 (Internal Server Error)', detail: 'The server itself failed. You cannot repair that in your page. Look at the code or the messages of the server.' },
        { title: 'GET file:///C:/site/cat.png net::ERR_FILE_NOT_FOUND', detail: 'Another way to write it, when DevTools was open while the page loaded. [[GET]] means: the page asked for this file.' },
      ],
    },
    {
      kind: 'text',
      heading: 'When nothing is red, but the page is wrong',
      body: 'JavaScript stays silent about many mistakes. But strange words on the page are clues:\n\n- **NaN** means "not a number". The program did sums with something that is no number, often `undefined`.\n- **undefined** in a sentence: a property was misspelled or an input is missing.\n- **[object Object]**: a whole object was joined to text. Use one of its properties.\n- **345 instead of 12**: text was joined, not added. Use `Number(text)` first.\n- **Nothing changes**: perhaps the code never ran. Put a `console.log` in its first line.\n- **An `if` is always true**: look for one `=` where `===` should be.\n\nPrint the value at each step. The first wrong one leads you to the cause.',
    },
    {
      kind: 'trace',
      heading: 'A silent mistake',
      intro: 'No red message, but the page says "To pay: NaN". Where does it start?',
      code: 'const item = { name: "Tea", price: 2, count: 3 };\nconst amount = item.cuont;\nconsole.log("amount:", amount);\nconst total = item.price * amount;\nconsole.log("To pay:", total);',
      steps: [
        { line: 1, say: 'A tea costs 2, and somebody wants 3.', vars: { item: '{ name: "Tea", price: 2, count: 3 }' } },
        { line: 2, say: 'A typo: `cuont`. Reading it is allowed and gives undefined.', vars: { item: '{ name: "Tea", price: 2, count: 3 }', amount: 'undefined' } },
        { line: 3, say: 'This print is the first wrong one. So the mistake is just above it.', vars: { item: '{ name: "Tea", price: 2, count: 3 }', amount: 'undefined' }, out: 'amount: undefined' },
        { line: 4, say: '2 times undefined is no number. JavaScript calls that NaN, and goes on.', vars: { item: '{ name: "Tea", price: 2, count: 3 }', amount: 'undefined', total: 'NaN' } },
        { line: 5, say: 'The visitor sees NaN, far away from the typo.', vars: { item: '{ name: "Tea", price: 2, count: 3 }', amount: 'undefined', total: 'NaN' }, out: 'To pay: NaN' },
      ],
    },
    {
      kind: 'steps',
      heading: 'Try it in your own browser',
      steps: [
        { title: 'Open the four broken scripts', detail: 'Save the page as `practice.html`, open it, and press Ctrl+Shift+J (Mac: Cmd+Option+J). Count the red messages: four.' },
        { title: 'Repair one script at a time', detail: 'Save and press F5 (Mac: Cmd+R) after each repair. One red message less each time.' },
        { title: 'Make a JSON error', detail: 'Type `JSON.parse("<h1>Hi</h1>")` at the prompt. Read the message. Which sign did it not expect?' },
        { title: 'Read proper JSON', detail: 'Type `JSON.parse(\'{"price": 5}\')`. Now you get an object.' },
        { title: 'Lose a picture', detail: 'Add `<img src="cat.png">` below the heading, save and load again. Read which file is missing.' },
      ],
    },
    {
      kind: 'summary',
      points: [
        '"is not defined": no such name. Check the spelling, the quotes and the place.',
        '"Cannot read properties of undefined": look at what stands before the dot.',
        '"is not a function" and "is not iterable": the value is not what you think. Print it.',
        'A SyntaxError means a missing or extra sign, unless it says JSON. Then the data is wrong.',
        'NaN, undefined and [object Object] on a page are clues too, without any red.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Searching for a mistake in the word in brackets: (reading \'price\').', why: 'The word in brackets is what the code **wanted**. The thing before the dot is missing.', fix: 'Find `.price` on the line, and check what stands in front of it.' },
    { mistake: 'Putting `?.` everywhere, so that nothing is red any more.', why: 'The error is hidden, not repaired. The page now shows nothing, or "undefined".', fix: 'Find out why the value is missing. Use `?.` or a guard only if it may be missing.' },
    { mistake: 'Searching your own code for a wrong sign when the message says "is not valid JSON".', why: 'The SyntaxError is about the text you wanted to read, not about your script.', fix: 'Print the text before `JSON.parse`, and look at how it begins.' },
    { mistake: 'Changing `const` to `let` in the whole file after one "Assignment to constant variable".', why: 'The message may have found a real mistake, such as `=` instead of `===`.', fix: 'Look at the named line. Should this name really get a new value there?' },
  ],
  realWorld: [
    '"Cannot read properties of undefined" is among the most frequent errors on real websites. Everybody meets it, all the time.',
    'When a company moves its data to a new address, old pages often report "Unexpected token \'<\'". They got a "Not found" page instead of data.',
    'You have surely seen "Hello undefined" or "NaN euros" in an email or a shop. Now you know what happened there.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'six-red-messages',
      title: 'Six Red Messages',
      brief: 'Each function has one mistake. Press Run: every check shows you the real message. Repair the functions one by one.',
      difficulty: 2,
      xp: 130,
      hints: [
        'Jobs 1 and 3 are typos. Compare the names letter by letter: `name`, and `toUpperCase`.',
        'Job 2: the total must change in the loop, so it cannot be `const`. Job 4: the items have a `dish`, not a `name`.',
        'Job 5: the basket is an object. The list is inside it: `for (const item of basket.items)`.',
        'Job 6: put the line into `try { return JSON.parse(text).price; } catch (error) { return 0; }`.',
      ],
      starterCode: '// 1. A name that does not exist\nfunction greet(name) {\n  return "Hello " + nmae;\n}\n\n// 2. A value that must not change\nfunction addUp(numbers) {\n  const total = 0;\n  for (const n of numbers) {\n    total = total + n;\n  }\n  return total;\n}\n\n// 3. Something that is not a function\nfunction shout(text) {\n  return text.toUppercase() + "!";\n}\n\n// 4. A search that finds nothing. Look at how the items are built.\nconst menu = [\n  { dish: "Soup", price: 5 },\n  { dish: "Pie", price: 8 },\n];\nfunction priceOf(dish) {\n  const found = menu.find((item) => item.name === dish);\n  return found.price;\n}\n\n// 5. The basket is an object such as { owner: "Ada", items: ["tea", "pie"] }\nfunction countItems(basket) {\n  let count = 0;\n  for (const item of basket) {\n    count = count + 1;\n  }\n  return count;\n}\n\n// 6. The text may not be JSON at all. Then give back 0.\nfunction readPrice(text) {\n  return JSON.parse(text).price;\n}\n',
      tests: [
        givesBack('greet', 'greet("Ada")', 'Hello Ada', '1. greet("Ada") says "Hello Ada"'),
        givesBack('addup', 'addUp([1, 2, 3])', 6, '2. addUp([1, 2, 3]) is 6'),
        givesBack('shout', 'shout("stop")', 'STOP!', '3. shout("stop") gives "STOP!"'),
        givesBack('price', 'priceOf("Pie")', 8, '4. The pie costs 8'),
        givesBack('count', 'countItems({ owner: "Ada", items: ["tea", "pie"] })', 2, '5. There are 2 items in the basket'),
        givesBack('json', 'readPrice("<!DOCTYPE html>")', 0, '6. A web page instead of JSON gives 0'),
        givesBack('jsongood', 'readPrice(\'{"price": 12}\')', 12, '6. Proper JSON still gives its price, 12'),
      ],
      solution: 'function greet(name) {\n  return "Hello " + name;\n}\n\nfunction addUp(numbers) {\n  let total = 0;\n  for (const n of numbers) {\n    total = total + n;\n  }\n  return total;\n}\n\nfunction shout(text) {\n  return text.toUpperCase() + "!";\n}\n\nconst menu = [\n  { dish: "Soup", price: 5 },\n  { dish: "Pie", price: 8 },\n];\nfunction priceOf(dish) {\n  const found = menu.find((item) => item.dish === dish);\n  return found.price;\n}\n\nfunction countItems(basket) {\n  let count = 0;\n  for (const item of basket.items) {\n    count = count + 1;\n  }\n  return count;\n}\n\nfunction readPrice(text) {\n  try {\n    return JSON.parse(text).price;\n  } catch (error) {\n    return 0;\n  }\n}\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'debug',
      id: 'never-starts',
      title: 'The Script That Never Starts',
      brief: 'The price list is empty, and not one line of the script runs. Find the two missing signs.',
      difficulty: 2,
      xp: 110,
      ticket: {
        title: 'The price list is empty',
        reporter: 'Lena, café',
        severity: 'high',
        body: 'Since yesterday the list of prices is gone. I only added the line that builds the list.\n\nEven the message "Price list starts" is missing, and that is the first line of the script.',
      },
      evidence: [
        { label: 'Console now', content: 'Uncaught SyntaxError: missing ) after argument list        prices.js:10' },
        { label: 'Console after the first repair', content: 'Uncaught SyntaxError: Unexpected end of input              prices.js:15' },
      ],
      buggyCode: 'console.log("Price list starts");\n\nfunction label(name, price) {\n  return name + ": " + price.toFixed(2);\n}\n\nfunction priceList(items) {\n  const lines = [];\n  for (const item of items) {\n    lines.push(label(item.name, item.price);\n  }\n  return lines;\n\nconsole.log(priceList([{ name: "Tea", price: 2 }, { name: "Pie", price: 4.5 }]));\n',
      tests: [
        givesBack('two', 'priceList([{ name: "Tea", price: 2 }, { name: "Pie", price: 4.5 }])', ['Tea: 2.00', 'Pie: 4.50'], 'Two items make two lines: "Tea: 2.00" and "Pie: 4.50"'),
        givesBack('none', 'priceList([])', [], 'No items make an empty list'),
      ],
      rootCause: 'Line 10 opened two round brackets and closed one. Behind that hid a second mistake: the function `priceList` was never closed with `}`. A SyntaxError stops the whole script, so not even line 1 ran.',
      hints: [
        'Look at line 10. Count the `(` and the `)`. There must be as many of each.',
        '"Unexpected end of input" means that a `{` is still open at the end. Look at the function `priceList`. Where does it end?',
        'Line 10 is `lines.push(label(item.name, item.price));`. And below `return lines;` comes a line with `}`.',
      ],
      solution: 'console.log("Price list starts");\n\nfunction label(name, price) {\n  return name + ": " + price.toFixed(2);\n}\n\nfunction priceList(items) {\n  const lines = [];\n  for (const item of items) {\n    lines.push(label(item.name, item.price));\n  }\n  return lines;\n}\n\nconsole.log(priceList([{ name: "Tea", price: 2 }, { name: "Pie", price: 4.5 }]));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'match',
      id: 'message-to-cause',
      title: 'From Message to Cause',
      brief: 'Match each message with the thing you check first.',
      difficulty: 2,
      xp: 90,
      hints: ['"Not defined" is about a name. "Undefined" is about a value.', '"Unexpected end of input" is about your code. "is not valid JSON" is about data.'],
      targets: [
        { id: 'spelling', label: 'The spelling of a name' },
        { id: 'before', label: 'The value before the dot' },
        { id: 'bracket', label: 'A bracket that was never closed' },
        { id: 'data', label: 'The text that should be data' },
        { id: 'const', label: 'A name made with const' },
        { id: 'address', label: 'The address of a file' },
      ],
      cards: [
        { id: 'c1', label: 'totl is not defined', targetId: 'spelling', wrongFeedback: 'The program does not know the name `totl`. What would you check about a name?' },
        { id: 'c2', label: 'Cannot read properties of undefined (reading \'city\')', targetId: 'before', wrongFeedback: 'The code says something.city. What is undefined here?' },
        { id: 'c3', label: 'Unexpected end of input', targetId: 'bracket', wrongFeedback: 'The file ended while the browser still waited for something to close.' },
        { id: 'c4', label: 'Unexpected token \'<\', "<!DOCTYPE "... is not valid JSON', targetId: 'data', wrongFeedback: 'The last words name it: some text should have been JSON.' },
        { id: 'c5', label: 'Assignment to constant variable.', targetId: 'const', wrongFeedback: '"Constant" is the long word for a keyword that you know.' },
        { id: 'c6', label: 'Failed to load resource: net::ERR_FILE_NOT_FOUND', targetId: 'address', wrongFeedback: 'A file was not found. What tells the browser where the file is?' },
      ],
    },
    {
      kind: 'quiz',
      id: 'common-errors-quiz',
      title: 'Diagnosis',
      brief: 'Read each message with its code, and find the cause.',
      difficulty: 3,
      xp: 110,
      passThreshold: 0.8,
      hints: ['Ask: which name is it about, and what does it hold?', 'For "Cannot read properties", look at what stands before the dot.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'The message is: TypeError: Cannot read properties of undefined (reading \'toUpperCase\'). What is undefined?',
          code: 'function firstName(user) {\n  return user.name.toUpperCase();\n}\nfirstName({ nmae: "Ada" });',
          options: [
            { id: 'a', text: 'user.name' },
            { id: 'b', text: 'user', feedback: 'Then the message would say: reading \'name\'.' },
            { id: 'c', text: 'toUpperCase', feedback: 'That is what the code wanted to read. Look one step to the left.' },
          ],
          correct: ['a'],
          explanation: 'The object has `nmae`, so `user.name` is undefined. The word in brackets names what was wanted from it.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'This stops with: TypeError: answer.map is not a function. What is the best repair?',
          code: 'const answer = { page: 1, results: ["tea", "pie"] };\nconst names = answer.map((x) => x + "!");',
          options: [
            { id: 'a', text: 'Use answer.results.map(...), because the list is inside the object' },
            { id: 'b', text: 'Write answer.Map(...)', feedback: 'The spelling `map` is right. Look at what `answer` is.' },
            { id: 'c', text: 'Use let instead of const', feedback: 'Nothing gets a new value here. The object simply has no map.' },
          ],
          correct: ['a'],
          explanation: '`map` belongs to lists. `answer` is an object, and the list is in its property `results`.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading',
          prompt: 'What does the Console say about this code?',
          code: 'console.log(count);\nlet count = 3;',
          options: [
            { id: 'a', text: 'ReferenceError: Cannot access \'count\' before initialization' },
            { id: 'b', text: 'It prints undefined', feedback: 'A name made with `let` cannot be used before its line at all.' },
            { id: 'c', text: 'It prints 3', feedback: 'Line 1 runs first. At that moment, line 2 has yet to run.' },
          ],
          correct: ['a'],
          explanation: 'The name exists, but its `let` line has not run yet. Move the line up.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'A page reads data and shows: SyntaxError: Unexpected token \'<\', "<!DOCTYPE "... is not valid JSON. What happened most likely?',
          options: [
            { id: 'a', text: 'The address was wrong, and a web page came back instead of data' },
            { id: 'b', text: 'There is a < too many in your script', feedback: 'Then the message would not mention JSON. It is about the text that was read.' },
            { id: 'c', text: 'The data was empty', feedback: 'For empty text, the message is "Unexpected end of JSON input".' },
          ],
          correct: ['a'],
          explanation: '`<!DOCTYPE` is how a web page begins. Check the address first.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'The page shows "Total: NaN euros". The Console has no red message. What do you do first?',
          options: [
            { id: 'a', text: 'Print each value that goes into the sum' },
            { id: 'b', text: 'Nothing, because without red there is no mistake', feedback: 'JavaScript goes on silently with NaN. The page is still wrong.' },
            { id: 'c', text: 'Write the number onto the page by hand', feedback: 'That hides the fault, and is wrong for the next visitor.' },
          ],
          correct: ['a'],
          explanation: 'NaN comes from sums with something that is no number, often undefined. Find the first value that is wrong.',
        },
        {
          id: 'q6', type: 'choice', style: 'code-reading',
          prompt: 'Which message does this code give?',
          code: 'const lights = { kitchen: true, hall: false };\nfor (const light of lights) {\n  console.log(light);\n}',
          options: [
            { id: 'a', text: 'TypeError: lights is not iterable' },
            { id: 'b', text: 'ReferenceError: light is not defined', feedback: 'The loop itself makes the name `light`.' },
            { id: 'c', text: 'SyntaxError: Unexpected end of input', feedback: 'Every bracket is closed. The code can be read.' },
          ],
          correct: ['a'],
          explanation: '`for ... of` goes through a list. `lights` is an object, so there is nothing to go through one by one.',
        },
      ],
    },
  ],
  masteryRequires: ['six-red-messages', 'never-starts', 'common-errors-quiz'],
};

/* ================================================================== */
/* devtools.page-errors                                                 */
/* ================================================================== */

const LIKE_PAGE = 'Cat photo\n[ Like ]';
const LIKE_ERROR: DevtoolsRow = { text: 'Uncaught TypeError: Cannot read properties of null (reading \'addEventListener\')', tone: 'error', at: 'practice.html:6' };

const pageErrors: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Explain why `querySelector` gives back `null`, and find out which reason it is.' },
    { id: 'o2', text: 'Repair a script that runs before the page is ready.' },
    { id: 'o3', text: 'Work through a checklist when a button does nothing and nothing is red.' },
    { id: 'o4', text: 'Write a script that copes with pages where an element is missing.' },
  ],
  newTerms: [
    { term: '$0', plain: 'A short name that only the Console knows: the element that is selected in the Elements panel.' },
    { term: 'defer', plain: 'A word in a script tag: load this file now, but run it only when the whole page has been read.' },
    // The word stands in a message of Chrome. It is not Node.js, but the checker cannot tell them apart.
    { term: 'Node', plain: 'In messages about the page: any part of it, an element or a piece of text.', concept: 'node' },
    { term: 'Keep log', plain: 'A setting of the Console. It keeps the messages when the page loads again.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Looking for somebody in an office',
      intro: 'You walk into an office and call: "Is Mr Save here?" Nobody answers. You ask anyway: "Mr Save, please sign this." Nobody signs, of course.',
      pairs: [
        { icon: '🗣️', everyday: 'Calling a name into the room', idea: '`document.querySelector("#save")`' },
        { icon: '🔇', everyday: 'Nobody answers', idea: 'The result is `null`: there is no such element' },
        { icon: '✍️', everyday: 'Asking nobody for a signature', idea: '"Cannot read properties of null"' },
        { icon: '🕗', everyday: 'You came at eight, and he starts at nine', idea: 'The script ran before the element was on the page' },
        { icon: '🏷️', everyday: 'His name is Saver, not Save', idea: 'A typo in the selector' },
      ],
      limits: 'In an office somebody would help you. The browser just says `null`. And it says so only in the next line, when you use it.',
    },
    {
      kind: 'text',
      heading: 'null means: I found nothing',
      body: '`document.querySelector(...)` never fails loudly. If nothing fits, it gives back `null`, and your script goes on.\n\nThe next line then uses that `null`, and you read one of these:\n\n- Cannot read properties of null (reading \'addEventListener\')\n- Cannot set properties of null (setting \'textContent\')\n\nSo the named line is fine. The search above it found nothing. And because the script stopped there, everything **below** it is missing too. That is why one typo can switch off five buttons.',
    },
    {
      kind: 'steps',
      heading: 'Five reasons why nothing was found',
      steps: [
        { title: '1. A typo', detail: 'The page says `id="save"`, and the script looks for `#safe`. Capitals count too.' },
        { title: '2. The wrong sign', detail: 'An id needs `#`, a class needs a dot. `querySelector("save")` looks for a tag `<save>`. With `getElementById` it is the other way round: no `#` there.' },
        { title: '3. Too early', detail: 'The script ran before the browser had read that part of the page.' },
        { title: '4. Not there yet', detail: 'Another piece of code adds the element later, for example after a click.' },
        { title: '5. Not on this page', detail: 'Several pages share one script, and only some of them have the element.' },
      ],
    },
    {
      kind: 'code',
      heading: 'A button that does nothing',
      language: 'html',
      code: `<!DOCTYPE html>
<html>
<head>
  <script>
    const button = document.querySelector("#like");
    button.addEventListener("click", () => {
      button.textContent = "Liked!";
    });
  </script>
</head>
<body>
  <h1>Cat photo</h1>
  <button id="like">Like</button>
</body>
</html>`,
      caption: 'The selector is right, and the button is there. Still, the button is dead.',
    },
    {
      kind: 'devtools',
      heading: 'Finding the reason',
      intro: 'You click Like, and nothing happens. Step through the search.',
      steps: [
        { panel: 'Console', page: LIKE_PAGE, rows: [LIKE_ERROR], note: 'The message came while the page loaded, before any click. In line 6, `button` is null. So the search in line 5 found nothing.' },
        { panel: 'Elements', page: LIKE_PAGE, rows: [{ text: '<body>' }, { text: '  <h1>Cat photo</h1>' }, { text: '  <button id="like">Like</button>', here: true }, { text: '</body>' }], note: 'Right-click the button, and choose Inspect. Its id is `like`. So the spelling is right.' },
        { panel: 'Console', page: LIKE_PAGE, rows: [LIKE_ERROR, { text: 'document.querySelector("#like")', tone: 'input' }, { text: '<· <button id="like">Like</button>', here: true }], note: 'Try the same search at the prompt. **Now** it finds the button. So the selector is right, and the script came too early.' },
        { panel: 'Elements', page: LIKE_PAGE, rows: [{ text: '<head>' }, { text: '  <script>…</script>', here: true }, { text: '</head>' }, { text: '<body>' }, { text: '  <h1>Cat photo</h1>' }, { text: '  <button id="like">Like</button>' }, { text: '</body>' }], note: 'The script stands in the head, above the button. That explains everything.' },
        { panel: 'Console', page: 'Cat photo\n[ Liked! ]', rows: [], note: 'You moved the script to the end of the body and loaded the page again. No red is left, and the button answers.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'insight',
      title: 'The best test: search at the prompt',
      body: 'Type the same `document.querySelector("...")` into the Console.\n\n- It answers `null`: the selector is wrong, or the element is not on this page.\n- It shows the element: the selector is right. Your script ran too early.',
    },
    {
      kind: 'pipeline',
      heading: 'The browser reads from top to bottom',
      intro: 'When the browser meets a script, it stops reading and runs it at once.',
      stages: [
        { name: 'Reading the head', detail: 'The browser starts at the top. There is no button yet.', view: '<head>\n  <script> ...   ← here now' },
        { name: 'The script runs', detail: 'It looks for `#like`. The page has no body so far, so the answer is null, and the script stops.', view: 'querySelector("#like")  →  null\nnull.addEventListener   →  error' },
        { name: 'Reading the body', detail: 'Only now does the browser read the button and add it to the page.', view: '<body>\n  <button id="like">   ← now it exists' },
        { name: 'The page is ready', detail: 'You see the button. But nobody listens for its clicks.', view: '[ Like ]   click... nothing' },
      ],
    },
    {
      kind: 'code',
      heading: 'Two ways to run later',
      language: 'html',
      code: `<!-- 1. Put the script at the end of the body -->
<body>
  <button id="like">Like</button>
  <script src="app.js"></script>
</body>

<!-- 2. Or keep it in the head, with the word defer -->
<head>
  <script src="app.js" defer></script>
</head>`,
      caption: '[[defer]] lets the browser load the file early and run it when the whole page has been read. It works only for a script with `src`. With a script inside the page, use the first way.',
    },
    {
      kind: 'steps',
      heading: 'Nothing happens, and nothing is red',
      steps: [
        { title: 'Does the script run at all?', detail: 'Put `console.log("app.js runs")` in its first line. No message? Look for a file that failed to load, or a wrong `src`.' },
        { title: 'Does the listener run?', detail: 'Put `console.log("clicked")` in the first line of the listener, and click. Do you see the message? Then the click works, and the fault is further down.' },
        { title: 'Does the button have a listener?', detail: 'Select the button in Elements. Then open the tab **Event Listeners**, beside Styles. If `click` is not in the list, nobody listens. The tab may hide behind the >> sign.' },
        { title: 'Is the event spelled right?', detail: 'It is `"click"`, in small letters. `"Click"` or `"onclick"` is no error. The browser waits for an event that never comes.' },
        { title: 'Did you hand over the function?', detail: '`addEventListener("click", save)` is right. With `save()`, the function runs once while the page loads, and never on a click.' },
        { title: 'Is something in front of the button?', detail: 'Right-click the button and choose Inspect. Is **another** element selected? Then that one lies on top, perhaps invisible, and catches the clicks.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Errors that wait for a click',
      body: 'The code inside a listener runs only when the event happens. So a mistake in it stays hidden until somebody clicks. Keep the Console open **while** you click.\n\nAn old page may have the call in the HTML: `<button onclick="save()">`. If the function has another name or its script stopped, you read this at the click:\n\n`Uncaught ReferenceError: save is not defined at HTMLButtonElement.onclick`\n\nThe last part tells you: the call stands in an `onclick` of a button.',
    },
    {
      kind: 'steps',
      heading: 'More messages about the page',
      steps: [
        { title: 'document.querySelectorAll(...).addEventListener is not a function', detail: '`querySelectorAll` gives a **list** of elements. A list has no `addEventListener`. Go through it with a loop, and add a listener to each one.' },
        { title: 'Failed to execute \'querySelector\' on \'Document\': \'#1a\' is not a valid selector.', detail: 'The selector breaks a rule of CSS. Here the name begins with a digit. Give the element another id, such as `row-1a`.' },
        { title: 'Failed to execute \'appendChild\' on \'Node\': parameter 1 is not of type \'Node\'.', detail: 'You wanted to add plain text or `undefined` instead of an element. Make one with `document.createElement`, or use `append`, which takes text as well.' },
        { title: 'Cannot set properties of undefined (setting \'textContent\')', detail: 'Undefined, not null: so it was no `querySelector`. Often it is an index that is too big, such as `items[5]` in a list of five.' },
      ],
    },
    {
      kind: 'code',
      heading: 'One script for several pages',
      language: 'js',
      code: '// Only the start page has a banner. Every page loads this script.\nconst banner = document.querySelector("#banner");\nif (banner) {\n  banner.textContent = "Sale today";\n}\n\n// This still runs on every page.\nconsole.log("The rest of the script");',
      caption: '`if (banner)` is true for an element and false for `null`. Use this guard only where the element may really be missing. If it should be there, let the error tell you.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'The message flashes and is gone',
      body: 'A button inside a `<form>` sends the form, and the page loads again. That empties the Console. Your error was there for a blink.\n\nClick the small gear in the Console, and tick [[Keep log]]. Older versions call it "Preserve log". Now the messages stay.\n\nDid you not want the page to load again? Call `event.preventDefault()` in the `submit` listener of the form.',
    },
    {
      kind: 'steps',
      heading: 'Try it in your own browser',
      steps: [
        { title: 'Open the cat page', detail: 'Save it as `practice.html`, open it, and press Ctrl+Shift+J (Mac: Cmd+Option+J). Read the red message.' },
        { title: 'Search at the prompt', detail: 'Type `document.querySelector("#like")`. The button appears. Then try `document.querySelector("#lik")`: you get `null`.' },
        { title: 'Use the selected element', detail: 'Right-click the button and choose Inspect. Go back to the Console and type `$0`. That is the button: [[$0]] always means the selected element.' },
        { title: 'Ask for its listeners', detail: 'Type `getEventListeners($0)`. The answer is `{}`: nobody listens to this button.' },
        { title: 'Repair the page', detail: 'Move the whole `<script>` part down, just above `</body>`. Save and press F5 (Mac: Cmd+R). Click Like.' },
        { title: 'Ask again', detail: 'Select the button and type `getEventListeners($0)` once more. Now there is a `click` in the answer.' },
      ],
    },
    {
      kind: 'summary',
      points: [
        '"... of null" on a page: the search above that line found nothing.',
        'Repeat the search at the prompt. Found now? Then the script ran too early.',
        'Put scripts at the end of the body, or use `defer` with a file.',
        'Nothing red? Check in turn: does the script run, does the listener run, is the event spelled right?',
        'Guard an element with `if` only when it may really be missing.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Checking the click code when the message came while the page loaded.', why: 'The listener was never added, so its code never had a chance to run.', fix: 'Look at when the message appears: at loading, or at the click?' },
    { mistake: 'Writing `addEventListener("click", save())`.', why: 'The brackets call `save` at once. The browser gets its result, which is no function.', fix: 'Hand over the function without brackets: `addEventListener("click", save)`.' },
    { mistake: 'Wrapping every line in `if (element)`.', why: 'A typo in a selector no longer shows an error. The button is silently dead.', fix: 'Guard only what may be missing on some pages.' },
    { mistake: 'Using the same id for two elements.', why: '`querySelector("#buy")` finds only the first. The second button never reacts.', fix: 'Use a class for things that appear more than once, and go through them with a loop.' },
  ],
  realWorld: [
    'A shop renames one id in its HTML, and the checkout button dies. That is a classic fault after a new design.',
    'Advertising and chat windows sometimes lie invisibly on top of a page, and swallow the clicks below them.',
    'Big sites load one script on hundreds of pages, so it must cope with missing elements.',
  ],
  activities: [
    {
      kind: 'page',
      id: 'three-dead-buttons',
      title: 'Three Dead Buttons',
      brief: 'None of the three buttons works. Repair the first message under the preview, look again, and go on. The last fault shows no red at all.',
      difficulty: 2,
      xp: 130,
      hints: [
        'The first message says "of null". Compare the selector in the script with the id in the HTML: `like`, not `like-button`.',
        'The Share button has a **class**, not an id. So its selector begins with a dot: `".share"`.',
        'The Hide button shows no error. Read the name of its event letter by letter. Events are written in small letters: `"click"`.',
      ],
      starter: {
        html: '<h1>Cat photo</h1>\n<button id="like">Like</button>\n<button class="share">Share</button>\n<button id="hide">Hide the message</button>\n<p id="message">Welcome!</p>\n',
        js: 'const message = document.querySelector("#message");\n\n// 1. Like: shows "You like this photo"\nconst likeButton = document.querySelector("#like-button");\nlikeButton.addEventListener("click", () => {\n  message.textContent = "You like this photo";\n});\n\n// 2. Share: shows "Link copied"\nconst shareButton = document.querySelector("#share");\nshareButton.addEventListener("click", () => {\n  message.textContent = "Link copied";\n});\n\n// 3. Hide: empties the message\nconst hideButton = document.querySelector("#hide");\nhideButton.addEventListener("Click", () => {\n  message.textContent = "";\n});\n',
      },
      solution: {
        html: '<h1>Cat photo</h1>\n<button id="like">Like</button>\n<button class="share">Share</button>\n<button id="hide">Hide the message</button>\n<p id="message">Welcome!</p>\n',
        js: 'const message = document.querySelector("#message");\n\n// 1. Like: shows "You like this photo"\nconst likeButton = document.querySelector("#like");\nlikeButton.addEventListener("click", () => {\n  message.textContent = "You like this photo";\n});\n\n// 2. Share: shows "Link copied"\nconst shareButton = document.querySelector(".share");\nshareButton.addEventListener("click", () => {\n  message.textContent = "Link copied";\n});\n\n// 3. Hide: empties the message\nconst hideButton = document.querySelector("#hide");\nhideButton.addEventListener("click", () => {\n  message.textContent = "";\n});\n',
      },
      tests: [
        { id: 'like', description: 'A click on Like shows "You like this photo"', assert: '(() => { $t.click("#like"); const got = $t.text("#message"); if (got !== "You like this photo") throw new Error("After the click the message is: " + got); return true; })()' },
        { id: 'share', description: 'A click on Share shows "Link copied"', assert: '(() => { $t.click(".share"); const got = $t.text("#message"); if (got !== "Link copied") throw new Error("After the click the message is: " + got); return true; })()' },
        { id: 'hide', description: 'A click on Hide empties the message', assert: '(() => { $t.click("#like"); $t.click("#hide"); const got = $t.text("#message"); if (got !== "") throw new Error("After the click the message is still: " + got); return true; })()' },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'page',
      id: 'page-without-banner',
      title: 'The Page Without a Banner',
      brief: 'This script also runs on the start page, which has a banner. The menu page has none. Make the script work here too, for every dish.',
      difficulty: 3,
      xp: 140,
      hints: [
        'The first message comes from the banner. It is null on this page, and that is allowed. Put `if (banner) { ... }` around the line that uses it.',
        'The second message says that something is not a function. `querySelectorAll` gives a list, and a list has no `addEventListener`.',
        'Go through the list: `for (const dish of dishes) { dish.addEventListener("click", () => { dish.classList.add("chosen"); }); }`.',
      ],
      starter: {
        html: '<h1>Menu</h1>\n<ul>\n  <li class="dish">Soup</li>\n  <li class="dish">Pie</li>\n  <li class="dish">Cake</li>\n</ul>\n',
        css: '.dish { cursor: pointer; }\n.chosen { font-weight: bold; color: #2b8a3e; }\n',
        js: '// 1. Only the start page has a #banner. Keep this part for that page,\n//    but let the script go on when there is no banner.\nconst banner = document.querySelector("#banner");\nbanner.textContent = "Sale today";\n\n// 2. A click on a dish gives that dish the class "chosen".\nconst dishes = document.querySelectorAll(".dish");\ndishes.addEventListener("click", () => {\n  dishes.classList.add("chosen");\n});\n',
      },
      solution: {
        html: '<h1>Menu</h1>\n<ul>\n  <li class="dish">Soup</li>\n  <li class="dish">Pie</li>\n  <li class="dish">Cake</li>\n</ul>\n',
        css: '.dish { cursor: pointer; }\n.chosen { font-weight: bold; color: #2b8a3e; }\n',
        js: '// 1. Only the start page has a #banner.\nconst banner = document.querySelector("#banner");\nif (banner) {\n  banner.textContent = "Sale today";\n}\n\n// 2. A click on a dish gives that dish the class "chosen".\nconst dishes = document.querySelectorAll(".dish");\nfor (const dish of dishes) {\n  dish.addEventListener("click", () => {\n    dish.classList.add("chosen");\n  });\n}\n',
      },
      tests: [
        { id: 'banner', description: 'The script still fills the banner for the start page', assert: '(() => { if (!/#banner/.test($t.js) || !/Sale today/.test($t.js)) throw new Error("The part for the banner is gone. The start page needs it."); return true; })()' },
        { id: 'one', description: 'A click on Pie chooses Pie, and only Pie', assert: '(() => { $t.click($t.all(".dish")[1]); const got = $t.all(".chosen").map((li) => li.textContent).join(", "); if (got !== "Pie") throw new Error("Chosen after the click: " + (got || "nothing")); return true; })()' },
        { id: 'another', description: 'A click on Cake chooses Cake as well', assert: '(() => { $t.click($t.all(".dish")[2]); const got = $t.all(".chosen").map((li) => li.textContent).join(", "); if (!got.includes("Cake")) throw new Error("Chosen after the click: " + (got || "nothing")); return true; })()' },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'match',
      id: 'why-dead',
      title: 'Why Is It Dead?',
      brief: 'Match each thing you found out with the cause.',
      difficulty: 2,
      xp: 80,
      hints: ['The search works at the prompt but not in the script: what is different? The moment.', '`getEventListeners($0)` shows who listens to the selected element.'],
      targets: [
        { id: 'early', label: 'The script ran too early' },
        { id: 'selector', label: 'The selector is wrong' },
        { id: 'event', label: 'The name of the event is wrong' },
        { id: 'cover', label: 'Something lies on top' },
        { id: 'file', label: 'The script file did not load' },
      ],
      cards: [
        { id: 'c1', label: 'The Console finds the button, but the script got null', targetId: 'early', wrongFeedback: 'The same selector works now. So the button was not there yet when the script asked.' },
        { id: 'c2', label: 'The Console also answers null, yet you see the button', targetId: 'selector', wrongFeedback: 'The page is complete now, and still nothing fits. Look at the search itself.' },
        { id: 'c3', label: 'The list of listeners shows "onclick" instead of "click"', targetId: 'event', wrongFeedback: 'Somebody listens, but for an event that the browser never sends.' },
        { id: 'c4', label: 'You inspect the button, and a big empty div is selected', targetId: 'cover', wrongFeedback: 'Inspect picks the thing under the mouse that is in front.' },
        { id: 'c5', label: 'Failed to load resource: net::ERR_FILE_NOT_FOUND, at ap.js', targetId: 'file', wrongFeedback: 'Look at the name at the end. What kind of file is that?' },
      ],
    },
    {
      kind: 'quiz',
      id: 'page-errors-quiz',
      title: 'Buttons and null',
      brief: 'Find the cause in each case.',
      difficulty: 3,
      xp: 100,
      passThreshold: 0.8,
      hints: ['null comes from a search that found nothing.', 'When does the message appear: at loading or at the click?'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'The HTML has `<p class="price">`. Line 2 fails with "Cannot set properties of null". What is the repair?',
          code: 'const price = document.querySelector("#price");\nprice.textContent = "5 euros";',
          options: [
            { id: 'a', text: 'Write ".price", because price is a class' },
            { id: 'b', text: 'Write price.innerHTML in line 2', feedback: '`price` is null. No property of it can be set.' },
            { id: 'c', text: 'Use let instead of const', feedback: 'Nothing gets a second value here.' },
          ],
          correct: ['a'],
          explanation: '`#` looks for an id. For a class, the selector begins with a dot.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'Your script gets `null` for `#menu`. At the prompt, the same search finds the element. What do you change?',
          options: [
            { id: 'a', text: 'Run the script later: at the end of the body, or with defer' },
            { id: 'b', text: 'The selector', feedback: 'It works at the prompt, so it is right.' },
            { id: 'c', text: 'Put if (menu) around the code', feedback: 'Then the error is gone, but so is your menu. The code would never run.' },
          ],
          correct: ['a'],
          explanation: 'The element was not on the page yet. When you type at the prompt, the page is complete.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading',
          prompt: 'The page says "Saved!" as soon as it loads. Later clicks do nothing. Why?',
          code: 'function save() {\n  message.textContent = "Saved!";\n}\nbutton.addEventListener("click", save());',
          options: [
            { id: 'a', text: 'save() runs at once. It should be handed over as save' },
            { id: 'b', text: 'The event must be called "onclick"', feedback: 'The event is called "click". That part is right.' },
            { id: 'c', text: 'button is null', feedback: 'Then there would be a red message.' },
          ],
          correct: ['a'],
          explanation: 'The brackets call the function while the page loads. Without them, the browser gets the function itself.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'You click Send in a form. Something red appears for a blink, and then the Console is empty. What helps?',
          options: [
            { id: 'a', text: 'Tick Keep log in the settings of the Console' },
            { id: 'b', text: 'Press Ctrl+L', feedback: 'That clears the Console even more.' },
            { id: 'c', text: 'Click faster', feedback: 'The page loads again each time, and empties the Console.' },
          ],
          correct: ['a'],
          explanation: 'The form loads the page again. With Keep log, the messages stay, and you can read them.',
        },
        {
          id: 'q5', type: 'choice', style: 'code-reading',
          prompt: 'Which message does this code give on a page with three `.card` elements?',
          code: 'const cards = document.querySelectorAll(".card");\ncards.addEventListener("click", open);',
          options: [
            { id: 'a', text: 'cards.addEventListener is not a function' },
            { id: 'b', text: 'Cannot read properties of null', feedback: '`querySelectorAll` never gives null. It gives a list, which may be empty.' },
            { id: 'c', text: 'None: all three cards react', feedback: 'You have to go through the list, and add a listener to each card.' },
          ],
          correct: ['a'],
          explanation: '`cards` is a list. Only the elements inside it have `addEventListener`.',
        },
      ],
    },
  ],
  masteryRequires: ['three-dead-buttons', 'page-without-banner', 'page-errors-quiz'],
};

/* ================================================================== */
/* devtools.stack-traces                                                */
/* ================================================================== */

const BASKET_LINES: DevtoolsRow[] = [
  { line: 5, text: 'function priceOf(name) {' },
  { line: 6, text: '  return prices[name].toFixed(2);' },
  { line: 7, text: '}' },
  { line: 8, text: 'function lineFor(name) {' },
  { line: 9, text: '  return name + " " + priceOf(name);' },
  { line: 10, text: '}' },
  { line: 11, text: 'function showBasket(names) {' },
  { line: 12, text: '  for (const name of names) {' },
  { line: 13, text: '    console.log(lineFor(name));' },
  { line: 14, text: '  }' },
  { line: 15, text: '}' },
  { line: 16, text: 'showBasket(["bread", "cak"]);' },
];
const basketAt = (line: number): DevtoolsRow[] => BASKET_LINES.map((r) => (r.line === line ? { ...r, here: true } : r));

const stackTraces: Lesson = {
  estimatedMinutes: 45,
  objectives: [
    { id: 'o1', text: 'Read a stack trace from top to bottom and say who called whom.' },
    { id: 'o2', text: 'Walk from the line that failed to the line that made the bad value.' },
    { id: 'o3', text: 'Skip the lines that are not from your own code.' },
    { id: 'o4', text: 'Let a function complain early, so that the trace points close to the cause.' },
  ],
  newTerms: [
    { term: 'stack trace', plain: 'The list of calls that were open when the error happened, newest first. It is a copy of the call stack.', concept: 'stack-trace' },
    { term: 'caller', plain: 'The function (or line) that called this function.' },
    { term: 'anonymous', plain: 'Without a name. Chrome writes it for a function that has no name.' },
    { term: 'library', plain: 'Ready-made code by other people that a page uses.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Who gave you that number?',
      intro: 'A driver cannot find Mill Road 90. He phones the office. The office asks the shop. The shop looks at the order: the customer had typed 90 instead of 9.',
      pairs: [
        { icon: '🚚', everyday: 'The driver, who cannot go on', idea: 'The top line of the trace: here the error happened' },
        { icon: '📞', everyday: 'The office, which gave him the address', idea: 'The next line: the [[caller]] of that function' },
        { icon: '🏪', everyday: 'The shop, which gave it to the office', idea: 'One more line down: the caller of the caller' },
        { icon: '✍️', everyday: 'The typo on the order form', idea: 'The cause. The function where it happened may be far from the top' },
      ],
      limits: 'People may forget who told them something. A trace never forgets a call that is still open. But calls that have finished are not in it.',
    },
    {
      kind: 'text',
      heading: 'A photo of the call stack',
      body: 'You know the call stack: the pile of calls that have started but not finished. When an error happens, JavaScript takes a photo of that pile. This photo is the [[stack trace]].\n\n- The **top** line is the newest call. There the program broke.\n- Each line **below** is the [[caller]] of the line above it.\n- The **last** line is where it all began.\n\nIn the Console, it stands below the message. Is it folded up? Click the small triangle in front of the message.',
    },
    {
      kind: 'code',
      heading: 'A page with three functions',
      language: 'html',
      code: `<!DOCTYPE html>
<h1>Basket</h1>
<script>
  const prices = { bread: 3, cake: 12 };
  function priceOf(name) {
    return prices[name].toFixed(2);
  }
  function lineFor(name) {
    return name + " " + priceOf(name);
  }
  function showBasket(names) {
    for (const name of names) {
      console.log(lineFor(name));
    }
  }
  showBasket(["bread", "cak"]);
</script>`,
      caption: '`prices[name]` looks up the price under that name. `toFixed(2)` writes a number with two digits after the point.',
    },
    {
      kind: 'code',
      heading: 'Its stack trace',
      language: 'text',
      code: 'Uncaught TypeError: Cannot read properties of undefined (reading \'toFixed\')\n    at priceOf (practice.html:6:25)\n    at lineFor (practice.html:9:25)\n    at showBasket (practice.html:13:19)\n    at practice.html:16:3',
      caption: 'Read "at" as "in". In `priceOf`, line 6, character 25. That was called in `lineFor`, line 9. That was called in `showBasket`, line 13. And that was called in line 16, outside any function.',
    },
    {
      kind: 'devtools',
      heading: 'Walking down the trace',
      intro: 'Every place in a trace is a link. Click them one after the other, from the top.',
      steps: [
        { panel: 'Console', page: 'Basket', rows: [{ text: 'bread 3.00', at: 'practice.html:13' }, { text: 'Uncaught TypeError: Cannot read properties of undefined (reading \'toFixed\')', tone: 'error', at: 'practice.html:6' }, { text: '    at priceOf (practice.html:6:25)' }, { text: '    at lineFor (practice.html:9:25)' }, { text: '    at showBasket (practice.html:13:19)' }, { text: '    at practice.html:16:3' }], note: 'The bread worked, and the second item did not. At the right stands the place of the top line.' },
        { panel: 'Sources', page: 'Basket', rows: basketAt(6), side: { title: 'Ask', rows: [{ text: 'What is undefined?' }, { text: 'prices[name]' }] }, note: 'Line 6, the top. There is no price under this name. Is this function wrong? No: it worked for the bread. Go on to its caller.' },
        { panel: 'Sources', page: 'Basket', rows: basketAt(9), side: { title: 'Ask', rows: [{ text: 'Who made the name?' }, { text: 'not this function' }] }, note: 'Line 9 only passes the name on. It got the name from its own caller. One more step.' },
        { panel: 'Sources', page: 'Basket', rows: basketAt(13), side: { title: 'Ask', rows: [{ text: 'Who made the name?' }, { text: 'it comes from names' }] }, note: 'Line 13 takes each name from the list `names`. And the list came in from outside.' },
        { panel: 'Sources', page: 'Basket', rows: basketAt(16), side: { title: 'Found', rows: [{ text: '"cak"', tone: 'error' }] }, note: 'Line 16, the last line of the trace. Here somebody typed "cak". Ten lines away from the message, and one letter short.' },
      ],
    },
    {
      kind: 'steps',
      heading: 'How to read any trace',
      steps: [
        { title: '1. Read the message first', detail: 'It tells you **what** to look for: an undefined value, a missing function.' },
        { title: '2. Go to the first line from your own code', detail: 'Skip file names you do not know. Your code is where you can change something.' },
        { title: '3. Ask: did the bad value begin here?', detail: 'If this function made the value, you have the cause. If the value came in as a parameter, go one line down.' },
        { title: '4. Stop where the value was made', detail: 'Repair it there, not at the top.' },
      ],
    },
    {
      kind: 'trace',
      heading: 'The pile while it happens',
      intro: 'The same basket, smaller. Compare the "call stack" row in the last step with the trace above.',
      code: 'const prices = { bread: 3, cake: 12 };\nfunction priceOf(name) {\n  return prices[name].toFixed(2);\n}\nfunction lineFor(name) {\n  return name + " " + priceOf(name);\n}\nconsole.log(lineFor("bread"));\nconsole.log(lineFor("cak"));',
      steps: [
        { line: 8, say: 'The first call: `lineFor("bread")`.', vars: { 'call stack': 'global → lineFor' } },
        { line: 6, say: '`lineFor` calls `priceOf` and waits.', vars: { 'call stack': 'global → lineFor → priceOf', name: '"bread"' } },
        { line: 3, say: 'There is a price: 3. Both calls finish, and the pile is empty again.', vars: { 'call stack': 'global' }, out: 'bread 3.00' },
        { line: 9, say: 'The second call, with the typo.', vars: { 'call stack': 'global → lineFor', name: '"cak"' } },
        { line: 6, say: '`lineFor` passes the name on, without checking it.', vars: { 'call stack': 'global → lineFor → priceOf', name: '"cak"' } },
        { line: 3, say: '`prices["cak"]` is undefined. Error! The trace lists the pile from the top: priceOf, lineFor, and then line 9.', vars: { 'call stack': 'global → lineFor → priceOf', name: '"cak"' }, out: 'TypeError: Cannot read properties of undefined (reading \'toFixed\')' },
      ],
    },
    {
      kind: 'steps',
      heading: 'Odd lines, and what they mean',
      steps: [
        { title: 'at shop.js:16:3', detail: 'No name: the line stands outside every function, or in a function without a name.' },
        { title: 'at HTMLButtonElement.<anonymous> (shop.js:20:5)', detail: 'A function without a name ([[anonymous]]) that ran because of a button. So it began with a click.' },
        { title: 'at Array.forEach (<anonymous>)', detail: 'JavaScript\'s own `forEach`. There is no file to look at. Go on to the next line.' },
        { title: 'at String.repeat (<anonymous>)', detail: 'Also built into JavaScript. The value you gave to it was not allowed. The next line says where you did that.' },
        { title: 'at Xe (react-dom.js:1:90211)', detail: 'A file you never wrote: a [[library]]. Skip such lines until you see a file of yours.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Lines that Chrome hides',
      body: 'Chrome may leave out the lines that come from libraries. Then you find a small link below the trace to show them.\n\nMostly you do not need them. A library rarely has the mistake. It usually got a wrong value from your code.',
    },
    {
      kind: 'code',
      heading: 'The same name again and again',
      language: 'text',
      code: 'Uncaught RangeError: Maximum call stack size exceeded\n    at countDown (timer.js:4:3)\n    at countDown (timer.js:4:3)\n    at countDown (timer.js:4:3)\n    at countDown (timer.js:4:3)',
      caption: 'A function calls itself and never stops, until the pile is full. Do two or three names take turns? Then those functions call each other in a circle. Look at the line, and find out why nothing ends it.',
    },
    {
      kind: 'code',
      heading: 'Complain early',
      language: 'js',
      code: 'const prices = { bread: 3, cake: 12 };\n\nfunction priceOf(name) {\n  if (prices[name] === undefined) {\n    throw new Error("No price for: " + name);\n  }\n  return prices[name].toFixed(2);\n}\n\nconsole.log(priceOf("bread"));   // 3.00\n// priceOf("cak") now says:  Error: No price for: cak',
      caption: 'Compare "Cannot read properties of undefined" with "No price for: cak". The second message tells you the cause at once. Check what comes in, and name the bad value in your message.',
    },
    {
      kind: 'code',
      heading: 'Ask for a trace without an error',
      language: 'js',
      code: 'function save(text) {\n  console.trace("save was called with", text);\n}\nfunction onTyping() {\n  save("draft");\n}\nonTyping();',
      caption: '`console.trace` prints a message and the calls that led to it: save, onTyping, and the last line. The program goes on. It is the answer to "Who keeps calling this function?"',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Catching can wipe out the trace',
      body: 'In a `catch`, `console.log(error.message)` prints only the text. The places are lost. Write `console.error(error)`: it prints the whole error with its trace.\n\nDo you throw a new error there? Pack the old one in: `throw new Error("Could not show the basket", { cause: error })`. Chrome then shows both.',
    },
    {
      kind: 'steps',
      heading: 'Try it in your own browser',
      steps: [
        { title: 'Open the basket page', detail: 'Save it as `practice.html`, open it, and press Ctrl+Shift+J (Mac: Cmd+Option+J).' },
        { title: 'Count the calls', detail: 'Below the red message you find four lines that start with "at". If not, click the small triangle in front of it.' },
        { title: 'Click from top to bottom', detail: 'Click `practice.html:6:25`, and go back to the Console. Do the same with the other three. In which line is the typo?' },
        { title: 'Complain early', detail: 'Add the check from "Complain early" to `priceOf`. Save, press F5 (Mac: Cmd+R), and read the new message.' },
        { title: 'Ask for a trace', detail: 'Put `console.trace("hello")` as the first line into `lineFor`. You get one trace for each item.' },
      ],
    },
    {
      kind: 'summary',
      points: [
        'The top line is where it broke. Each line below is the caller.',
        'Begin at the first line from your own file, and skip the others.',
        'Ask at each line: was the bad value made here, or did it come in? If it came in, go one line down.',
        'The same name many times means: a function calls itself without end.',
        'Check inputs early and throw a clear message. Then the trace is short and plain.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Repairing the top function, because its name stands first.', why: 'It often only received the bad value. The next wrong value breaks it again.', fix: 'Walk down the trace until you reach the line that made the value.' },
    { mistake: 'Giving up because the first lines name unknown files.', why: 'Those belong to a library or to JavaScript itself.', fix: 'Search the trace for the first file name that is yours.' },
    { mistake: 'Reading the trace from the bottom up, as if it were a diary.', why: 'The newest call stands at the top. You get cause and effect the wrong way round.', fix: 'Top: where it broke. Bottom: where it began.' },
    { mistake: 'Printing only `error.message` in a `catch`.', why: 'You know what happened, but no longer where.', fix: 'Print the error itself: `console.error(error)`.' },
  ],
  realWorld: [
    'When an app on your phone crashes, it can send a stack trace to its makers. They see the line without ever holding your phone.',
    'Good fault reports contain the whole trace as text, not as a photo, so that others can search for it.',
    'Java, Python and nearly all other languages have traces as well. Python prints them the other way round, with the newest call last.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'follow-the-path',
      title: 'Warm-up: Follow the Path',
      brief: 'Read the trace in the comments and answer five short questions about it.',
      difficulty: 1,
      xp: 50,
      hints: [
        'The top line names the function in which the program broke.',
        'The caller of a function stands one line below it.',
        'Lines with `<anonymous>` and no file belong to JavaScript. The last line has no function name, so that call stands outside every function: line 30.',
      ],
      starterCode: '// Uncaught TypeError: Cannot read properties of undefined (reading \'name\')\n//     at cardText (cards.js:4:17)\n//     at addCard (cards.js:11:22)\n//     at Array.forEach (<anonymous>)\n//     at showCards (cards.js:19:9)\n//     at cards.js:30:1\n\n// 1. In which function did the program break? (text)\nconst brokeIn = "";\n\n// 2. In which line of cards.js? (number)\nconst brokeLine = 0;\n\n// 3. Which function called cardText? (text)\nconst calledBy = "";\n\n// 4. Which of your own functions used forEach? (text)\nconst usedForEach = "";\n\n// 5. In which line did it all begin? (number)\nconst beganAt = 0;\n',
      tests: [
        holds('q1', 'brokeIn', 'cardText', '1. The function in which it broke'),
        holds('q2', 'brokeLine', 4, '2. The line in which it broke'),
        holds('q3', 'calledBy', 'addCard', '3. The caller of cardText'),
        holds('q4', 'usedForEach', 'showCards', '4. Your function that used forEach'),
        holds('q5', 'beganAt', 30, '5. The line where it all began'),
      ],
      solution: 'const brokeIn = "cardText";\n\nconst brokeLine = 4;\n\nconst calledBy = "addCard";\n\nconst usedForEach = "showCards";\n\nconst beganAt = 30;\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'debug',
      id: 'receipt-trace',
      title: 'The Receipt That Fails',
      brief: 'The trace names three functions. Only one of them has the mistake. Walk down until you find it.',
      difficulty: 2,
      xp: 130,
      ticket: {
        title: 'No receipt after paying',
        reporter: 'Ivo, tea shop',
        severity: 'high',
        body: 'Customers pay, but the receipt stays empty. It should say "Tea: 2.00 euros" and "Cake: 4.50 euros".\n\nSomebody already changed formatPrice twice. It did not help, so please leave that function alone.',
      },
      evidence: [
        { label: 'Console', content: 'Uncaught TypeError: amount.toFixed is not a function\n    at formatPrice (receipt.js:2:17)\n    at receiptLine (receipt.js:6:24)\n    at receipt (receipt.js:12:16)\n    at receipt.js:17:13' },
        { label: 'Questions typed into the Console', content: '> formatPrice(3)\n<· \'3.00 euros\'\n\n> receiptLine("Tea", 2)\n<· \'Tea: 2.00 euros\'' },
      ],
      buggyCode: 'function formatPrice(amount) {\n  return amount.toFixed(2) + " euros";\n}\n\nfunction receiptLine(name, price) {\n  return name + ": " + formatPrice(price);\n}\n\nfunction receipt(items) {\n  const lines = [];\n  for (const item of items) {\n    lines.push(receiptLine(item.price, item.name));\n  }\n  return lines;\n}\n\nconsole.log(receipt([{ name: "Tea", price: 2 }, { name: "Cake", price: 4.5 }]));\n',
      tests: [
        givesBack('receipt', 'receipt([{ name: "Tea", price: 2 }, { name: "Cake", price: 4.5 }])', ['Tea: 2.00 euros', 'Cake: 4.50 euros'], 'The receipt has two correct lines'),
        givesBack('line', 'receiptLine("Tea", 2)', 'Tea: 2.00 euros', 'receiptLine("Tea", 2) still works as before'),
        givesBack('format', 'formatPrice(3)', '3.00 euros', 'formatPrice(3) still works as before'),
      ],
      rootCause: 'Line 12 handed over the two inputs in the wrong order. So the name "Tea" travelled through `receiptLine` into `formatPrice`, where it was used as a number. The top function got the blame for a mistake two calls further down.',
      hints: [
        'The questions in the Console show that `formatPrice` and `receiptLine` work when they get good inputs.',
        'So look at the third line of the trace: `receipt`, line 12. Compare its inputs with the parameters of `receiptLine`.',
        '`receiptLine` wants the name first: `receiptLine(item.name, item.price)`.',
      ],
      solution: 'function formatPrice(amount) {\n  return amount.toFixed(2) + " euros";\n}\n\nfunction receiptLine(name, price) {\n  return name + ": " + formatPrice(price);\n}\n\nfunction receipt(items) {\n  const lines = [];\n  for (const item of items) {\n    lines.push(receiptLine(item.name, item.price));\n  }\n  return lines;\n}\n\nconsole.log(receipt([{ name: "Tea", price: 2 }, { name: "Cake", price: 4.5 }]));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'complain-early',
      title: 'Complain Early',
      brief: 'A wrong price slips into the basket, and the error appears much later. Make `addItem` check what comes in.',
      difficulty: 3,
      xp: 120,
      hints: [
        '`typeof item.price !== "number"` is true when the price is not a number.',
        'Throw before the `push`, so that the bad item never gets in: `throw new Error("Bad price for " + item.name);`.',
        'In job 2, use `try { addItem(basket, item); } catch (error) { problems.push(error.message); }` inside the loop.',
      ],
      starterCode: '// 1. addItem puts an item into the basket.\n//    If the price is not a number, throw an error instead.\n//    Its message: Bad price for Cake      (with the name of the item)\nfunction addItem(basket, item) {\n  basket.push(item);\n}\n\n// 2. addAll adds every item and goes on when one is bad.\n//    It gives back a list with the messages of all errors.\nfunction addAll(basket, items) {\n  const problems = [];\n  for (const item of items) {\n    addItem(basket, item);\n  }\n  return problems;\n}\n\nconst basket = [];\nconsole.log(addAll(basket, [{ name: "Tea", price: 2 }, { name: "Cake", price: "4,50" }, { name: "Pie", price: 3 }]));\nconsole.log("in the basket:", basket.length);\n',
      tests: [
        { id: 'good', description: 'A good item goes into the basket', assert: '(() => { const b = []; addItem(b, { name: "Tea", price: 2 }); if (b.length !== 1) throw new Error("The basket holds " + b.length + " items instead of 1."); return true; })()' },
        { id: 'throws', description: 'A price that is text makes addItem throw "Bad price for Cake"', assert: '(() => { const b = []; let message = ""; try { addItem(b, { name: "Cake", price: "4,50" }); } catch (error) { message = error.message; } if (message === "") throw new Error("addItem did not throw an error."); if (message !== "Bad price for Cake") throw new Error("The message is: " + message); if (b.length !== 0) throw new Error("The bad item is in the basket. Check before the push."); return true; })()' },
        givesBack('all', 'addAll([], [{ name: "Tea", price: 2 }, { name: "Cake", price: "4,50" }, { name: "Pie", price: 3 }])', ['Bad price for Cake'], 'addAll gives back the message about the cake'),
        { id: 'rest', description: 'addAll goes on after a bad item: Tea and Pie are in the basket', assert: '(() => { const b = []; addAll(b, [{ name: "Tea", price: 2 }, { name: "Cake", price: "4,50" }, { name: "Pie", price: 3 }]); const got = b.map((i) => i.name).join(", "); if (got !== "Tea, Pie") throw new Error("In the basket: " + (got || "nothing")); return true; })()' },
      ],
      solution: 'function addItem(basket, item) {\n  if (typeof item.price !== "number") {\n    throw new Error("Bad price for " + item.name);\n  }\n  basket.push(item);\n}\n\nfunction addAll(basket, items) {\n  const problems = [];\n  for (const item of items) {\n    try {\n      addItem(basket, item);\n    } catch (error) {\n      problems.push(error.message);\n    }\n  }\n  return problems;\n}\n\nconst basket = [];\nconsole.log(addAll(basket, [{ name: "Tea", price: 2 }, { name: "Cake", price: "4,50" }, { name: "Pie", price: 3 }]));\nconsole.log("in the basket:", basket.length);\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'stack-traces-quiz',
      title: 'Reading Traces',
      brief: 'Say where it broke, who called, and where you look next.',
      difficulty: 3,
      xp: 100,
      passThreshold: 0.8,
      hints: ['Newest at the top, oldest at the bottom.', 'Skip what is not your file.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'Which function called `readAge`?',
          code: 'Uncaught RangeError: Age cannot be -5\n    at checkAge (form.js:3:11)\n    at readAge (form.js:9:10)\n    at sendForm (form.js:15:15)\n    at form.js:22:1',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: 'sendForm' },
            { id: 'b', text: 'checkAge', feedback: 'It is the other way round: `readAge` called `checkAge`.' },
            { id: 'c', text: 'Nobody: it ran by itself', feedback: 'The caller always stands one line below.' },
          ],
          correct: ['a'],
          explanation: 'The line below is the caller. So `sendForm` called `readAge`, in line 15.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'Your own file is `app.js`. Which place do you open first?',
          code: 'Uncaught TypeError: date.split is not a function\n    at k (calendar.min.js:1:8841)\n    at Object.show (calendar.min.js:1:9020)\n    at openCalendar (app.js:31:12)\n    at app.js:50:3',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: 'app.js, line 31' },
            { id: 'b', text: 'calendar.min.js, because it is at the top', feedback: 'That is a library. It most likely got a wrong value from you.' },
            { id: 'c', text: 'app.js, line 50', feedback: 'That is the next step, if line 31 only passes the value on.' },
          ],
          correct: ['a'],
          explanation: 'Line 31 is the first line from your own code. See what it hands over to the calendar.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading',
          prompt: 'What is going on here?',
          code: 'Uncaught RangeError: Maximum call stack size exceeded\n    at total (sum.js:5:10)\n    at total (sum.js:5:10)\n    at total (sum.js:5:10)',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: 'total calls itself without ever stopping' },
            { id: 'b', text: 'total stands three times in the file', feedback: 'All lines name the same place, 5:10. It is one line that runs again and again.' },
            { id: 'c', text: 'The sum is too big for a number', feedback: 'The message is about the call stack, not about numbers.' },
          ],
          correct: ['a'],
          explanation: 'Each call puts another `total` on the pile, until the pile is full. The call that should end it is missing.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'At the top line, the bad value is a parameter of the function. What do you do?',
          options: [
            { id: 'a', text: 'Go one line down, to the caller that handed it over' },
            { id: 'b', text: 'Set the parameter to a good value right there', feedback: 'That hides the mistake. The caller still hands over nonsense.' },
            { id: 'c', text: 'Rename the parameter', feedback: 'The name is not the problem. The value is.' },
          ],
          correct: ['a'],
          explanation: 'A parameter gets its value from the caller. So the search goes on there.',
        },
        {
          id: 'q5', type: 'choice', style: 'code-reading',
          prompt: 'Which line in a `catch` block keeps the trace, so that you can read it?',
          options: [
            { id: 'a', text: 'console.error(error)' },
            { id: 'b', text: 'console.log(error.message)', feedback: 'This prints only the text, without any place.' },
            { id: 'c', text: 'console.log("error")', feedback: 'This prints only the word error.' },
          ],
          correct: ['a'],
          explanation: 'The error object carries its trace with it. Print the object, not just its message.',
        },
      ],
    },
  ],
  masteryRequires: ['receipt-trace', 'complain-early', 'stack-traces-quiz'],
};

/* ================================================================== */
/* devtools.async-errors                                                */
/* ================================================================== */

const SOUP_ERROR: DevtoolsRow = { text: 'Uncaught (in promise) Error: The pot is empty\n    at getSoup (practice.html:9:11)\n    at async serve (practice.html:12:18)', tone: 'error', at: 'practice.html:9' };

const asyncErrors: Lesson = {
  estimatedMinutes: 55,
  objectives: [
    { id: 'o1', text: 'Explain what "Uncaught (in promise)" means, and where the missing `catch` belongs.' },
    { id: 'o2', text: 'Recognise a forgotten `await` by what you see on the page and in the Console.' },
    { id: 'o3', text: 'Explain why `try` and `catch` miss an error in a timer or in a promise nobody waits for.' },
    { id: 'o4', text: 'Read the errors of a request for data, and check the answer before you use it.' },
  ],
  newTerms: [
    { term: 'stack trace', plain: 'The list of calls below an error, newest first.', concept: 'stack-trace' },
    { term: 'server', plain: 'A computer on the internet that sends pages and data to your browser.', concept: 'client-server' },
    { term: 'request', plain: 'The message in which a page asks a server for something. The answer is called the response.', concept: 'request-response' },
    { term: 'fetch', plain: 'A function of the browser that asks for data at an address. It gives back a promise of the answer.' },
    { term: 'GET', plain: 'The word with which a browser asks for a file or for data.', concept: 'http-methods' },
    { term: 'JSON', plain: 'Data written as text, almost like a JavaScript object: `{"price": 5}`.', concept: 'json' },
    { term: 'status', plain: 'The number in an answer that says how it went: 200 is fine, 404 means "not found", 500 means "the server failed".', concept: 'status-codes' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'The parcel that never arrives',
      intro: 'You order a lamp and go back to work. Two days later a message comes: "Your parcel is lost." By then you are in the middle of something else.',
      pairs: [
        { icon: '📦', everyday: 'Ordering, and getting a number', idea: 'Calling a function that gives back a promise' },
        { icon: '💼', everyday: 'Going on with your work', idea: 'The rest of the script runs at once' },
        { icon: '📭', everyday: '"Your parcel is lost", days later', idea: 'The promise is rejected, long after the call' },
        { icon: '🤷', everyday: 'Nobody at home takes the message', idea: '"Uncaught (in promise)": no `catch` was there for it' },
      ],
      limits: 'A lost parcel may still turn up. A promise settles only once. A rejected one stays rejected.',
    },
    {
      kind: 'text',
      heading: 'Uncaught (in promise)',
      body: 'This message has the same parts as every other. Only the beginning is new:\n\n`Uncaught (in promise) Error: The pot is empty`\n\nIt says: a promise was rejected, and **nobody handled it**. There was no `.catch`, and no `try` and `catch` around an `await`.\n\nTwo things need an answer. **Why** did it fail? And **who** should have dealt with it?',
    },
    {
      kind: 'code',
      heading: 'A kitchen that fails after a second',
      language: 'html',
      code: `<!DOCTYPE html>
<h1>Kitchen</h1>
<script>
  function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
  async function getSoup() {
    await wait(1000);
    throw new Error("The pot is empty");
  }
  async function serve() {
    const soup = await getSoup();
    console.log("Served:", soup);
  }
  serve();
  console.log("The kitchen is open");
</script>`,
      caption: '`wait(1000)` gives back a promise that is fulfilled after one second. An error thrown in an async function rejects its promise.',
    },
    {
      kind: 'devtools',
      heading: 'The error comes late',
      steps: [
        { panel: 'Console', page: 'Kitchen', rows: [{ text: 'The kitchen is open', at: 'practice.html:16' }], note: 'The page has loaded. The last line of the script has run already. Everything looks fine.' },
        { panel: 'Console', page: 'Kitchen', rows: [{ text: 'The kitchen is open', at: 'practice.html:16' }, SOUP_ERROR], note: 'One second later, the red message appears. "Served:" never comes, because `serve` stopped at its `await`.' },
        { panel: 'Sources', page: 'Kitchen', rows: [{ line: 7, text: 'async function getSoup() {' }, { line: 8, text: '  await wait(1000);' }, { line: 9, text: '  throw new Error("The pot is empty");', here: true }, { line: 10, text: '}' }], note: 'The top line of the trace answers "why": line 9 threw the error.' },
        { panel: 'Sources', page: 'Kitchen', rows: [{ line: 11, text: 'async function serve() {' }, { line: 12, text: '  const soup = await getSoup();', here: true }, { line: 13, text: '  console.log("Served:", soup);' }, { line: 14, text: '}' }], note: '`at async serve` answers "who": `serve` was waiting in line 12. Here a `try` and `catch` can deal with it.' },
        { panel: 'Console', page: 'Kitchen', rows: [{ text: 'The kitchen is open', at: 'practice.html:21' }, { text: 'Error: The pot is empty\n    at getSoup (practice.html:9:11)\n    at async serve (practice.html:13:20)', tone: 'error', at: 'practice.html:16' }, { text: 'No soup today, sorry.', at: 'practice.html:17' }], note: 'This is the page after the repair below. `serve` catches the error, prints it with `console.error`, and goes on. "Uncaught" is gone.' },
      ],
    },
    {
      kind: 'text',
      heading: '"at async" in a trace',
      body: 'While a function waits at an `await`, it is **not** on the call stack. So a normal [[stack trace]] would not show it. Chrome remembers it for you, and writes `at async serve`.\n\nRead it as: "`serve` was waiting for this."\n\nWith `.then` and timers, this help is often missing, and the trace ends early. Then look for the place where the function was handed over: the line with `.then(...)` or `setTimeout(...)`.',
    },
    {
      kind: 'code',
      heading: 'Where the catch belongs',
      language: 'js',
      code: 'async function getSoup() {\n  throw new Error("The pot is empty");\n}\n\nasync function serve() {\n  try {\n    const soup = await getSoup();\n    console.log("Served:", soup);\n  } catch (error) {\n    console.error(error);                    // for you: with its trace\n    console.log("No soup today, sorry.");    // for the visitor: plain words\n  }\n}\nserve();',
      caption: 'Catch it where you can do something useful. Here that is the function that talks to the visitor. Never leave a `catch` empty: then the soup is missing, and nobody knows why.',
    },
    {
      kind: 'text',
      heading: 'The forgotten await',
      body: 'Without `await` you hold the promise, not the value. There is often **no red message at all**. Look for these signs:\n\n- The Console prints `Promise {<pending>}`. "Pending" means: not finished yet.\n- The page shows `[object Promise]`.\n- A property is `undefined`, although the data is right: a promise has no `name` and no `price`.\n- `orders.map is not a function`: you are treating a promise like a list.\n- An `if` is always true, because a promise counts as true.\n\nGo to the line that made the value. Is a function with `async` called there, without `await`?',
    },
    {
      kind: 'trace',
      heading: 'A value that is still a promise',
      intro: 'Only one of the two lines has the `await`.',
      code: 'async function getUser() {\n  return { name: "Ada" };\n}\nasync function show() {\n  const wrong = getUser();\n  console.log("name:", wrong.name);\n  const right = await getUser();\n  console.log("name:", right.name);\n}\nshow();',
      steps: [
        { line: 10, say: 'Call `show`. It starts at once.', vars: {} },
        { line: 5, say: 'The `await` is missing. `wrong` is a promise, like a ticket for the meal instead of the meal.', vars: { wrong: 'a promise' } },
        { line: 6, say: 'A promise has no `name`. Reading it gives undefined, without an error.', vars: { wrong: 'a promise' }, out: 'name: undefined' },
        { line: 7, say: 'With `await`, the function pauses until the promise is fulfilled. Then it gets the value.', vars: { wrong: 'a promise', right: '{ name: "Ada" }' } },
        { line: 8, say: 'Now the name is there.', vars: { wrong: 'a promise', right: '{ name: "Ada" }' }, out: 'name: Ada' },
      ],
    },
    {
      kind: 'code',
      heading: 'try cannot catch what comes later',
      language: 'js',
      code: '// 1. A timer: the error happens when try is long over.\ntry {\n  setTimeout(() => {\n    console.log(missingName);   // Uncaught ReferenceError\n  }, 1000);\n} catch (error) {\n  console.log("This never runs");\n}\n\n// 2. A promise without await: the same problem.\nasync function save() {\n  throw new Error("Disk is full");\n}\ntry {\n  save();                       // Uncaught (in promise) Error: Disk is full\n} catch (error) {\n  console.log("This never runs either");\n}',
      caption: '`try` only watches while its lines run. Case 1: put `try` and `catch` **inside** the function of the timer. Case 2: write `await save();` in an async function, or `save().catch(...)`.',
    },
    {
      kind: 'text',
      heading: 'The data is not here yet',
      body: '"Cannot read properties of undefined" can also be a question of **time**. The data is on its way, and your code is too early.\n\nA typical case: a variable is filled inside a `.then` or a timer, and the line below uses it at once. You print it later at the prompt, and it is there! That is the clue: now it works, back then it did not.\n\n**Repair:** use the value where it arrives. Put the code after the `await`, or inside the `.then`.',
    },
    {
      kind: 'text',
      heading: 'Asking a server for data',
      body: 'A page asks a [[server]] for data with [[fetch]]. The answer comes later, so you need `await` **twice**:\n\n- `const answer = await fetch("/menu");` waits for the answer to begin.\n- `const menu = await answer.json();` waits for the rest, and reads the text as [[JSON]].\n\nHere is the trap. `fetch` is rejected only when **no** answer comes, for example without internet. An answer with [[status]] 404 or 500 counts as an answer. So no error is thrown, and your code goes on with a "Not found" page.\n\n`answer.ok` is `true` only for a good status. Check it yourself.',
    },
    {
      kind: 'code',
      heading: 'Check the answer first',
      language: 'js',
      code: 'async function loadMenu() {\n  const answer = await fetch("/menu");\n  if (!answer.ok) {\n    throw new Error("The menu did not load, status " + answer.status);\n  }\n  return await answer.json();\n}',
      caption: 'Now a wrong address says "The menu did not load, status 404". Without the check you would read "Unexpected token \'<\'", and search in the wrong place.',
    },
    {
      kind: 'steps',
      heading: 'Messages around requests and waiting',
      steps: [
        { title: 'Uncaught (in promise) TypeError: Failed to fetch', detail: 'No usable answer came. No internet, a wrong name of the site, the server is off, or the browser blocked the [[request]]. Look at the red line just above it for the reason, such as `net::ERR_CONNECTION_REFUSED`.' },
        { title: 'Uncaught (in promise) SyntaxError: Unexpected token \'<\', "<!DOCTYPE "... is not valid JSON', detail: 'An answer came, but it is a web page. Mostly the address is wrong. Check `answer.ok` before `answer.json()`.' },
        { title: 'GET https://example.com/menu 404 (Not Found)', detail: 'Chrome writes this red line by itself for a bad status. It is not an error in your program, and no `catch` removes it.' },
        { title: 'SyntaxError: await is only valid in async functions and the top level bodies of modules', detail: 'An `await` stands in a function without `async`. Write `async` in front of **that** function. In a callback, it goes in front of the callback.' },
        { title: 'Uncaught (in promise) undefined', detail: 'Somebody rejected without an error: `reject()`. There is no text and no place. Always write `reject(new Error("..."))`.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'A page from your own disk cannot fetch its neighbours',
      body: 'You open `practice.html` with a double click, and it calls `fetch("menu.json")`. The file lies right beside it. Still you read "Failed to fetch".\n\nThe browser forbids this for pages opened from the disk. Your code is not wrong. Such a page has to come from a server, which can be a small program on your own computer.',
    },
    {
      kind: 'steps',
      heading: 'Try it in your own browser',
      steps: [
        { title: 'Open the kitchen', detail: 'Save the page as `practice.html`, open it with the Console open, and press F5 (Mac: Cmd+R). Watch: the red message comes one second later.' },
        { title: 'Find the two places', detail: 'Click `practice.html:9` and then `practice.html:12` in the trace. Which one failed, and which one was waiting?' },
        { title: 'Catch it', detail: 'Put `try` and `catch` around the two lines in `serve`, as shown in "Where the catch belongs". Save and load again.' },
        { title: 'Forget the await', detail: 'Delete the word `await` in front of `getSoup()`. Now "Served:" appears at once, with a promise behind it. And "Uncaught (in promise)" is back.' },
        { title: 'Ask for something impossible', detail: 'Type `fetch("http://localhost:9999/menu")` at the prompt. Nobody answers there. Read both red messages.' },
      ],
    },
    {
      kind: 'summary',
      points: [
        '"Uncaught (in promise)": a promise failed, and nobody was there to catch it.',
        'The top line of the trace says why. `at async` says who was waiting.',
        '`Promise {<pending>}`, `[object Promise]` or a strange undefined: look for a missing `await`.',
        '`try` catches only what fails while it runs. Use `await` inside it.',
        '`fetch` does not fail for a 404. Check `answer.ok` before you read the data.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Putting `try` around a call without `await`.', why: 'The call gives back a promise at once, and `try` is over before it fails.', fix: 'Write `await` in front of the call, or add `.catch(...)` to it.' },
    { mistake: 'Searching for a wrong sign after "Unexpected token \'<\'" from a request.', why: 'The server sent a web page instead of data. Your script can be read perfectly.', fix: 'Check the address and `answer.status`.' },
    { mistake: 'Filling a variable in `.then` and using it in the next line of the script.', why: 'The next line runs first. The `.then` runs later.', fix: 'Use the value inside the `.then`, or after an `await`.' },
    { mistake: 'Writing `.catch(() => {})` to get rid of the red message.', why: 'The failure is still there. Now nobody can see it, and the page just stays empty.', fix: 'Print the error with `console.error(error)`, and tell the visitor something useful.' },
  ],
  realWorld: [
    'A spinner that turns forever is often a promise that failed without a `catch`. Nobody ever told the page to stop waiting.',
    '"Hello [object Promise]" has appeared in real emails. One `await` was missing.',
    'Apps on phones lose their connection in every tunnel. Good ones catch "Failed to fetch" and offer a button to try again.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'missing-waits',
      title: 'Warm-up: Wait for It',
      brief: 'Three small functions each miss one thing. Run the code, look at the strange results, and repair them.',
      difficulty: 2,
      xp: 80,
      hints: [
        'In `greeting`, `getName()` gives back a promise. Put `await` in front of the call.',
        'In `total`, both prices are promises. Each call needs its own `await`.',
        'In `safeStock`, the `try` is over before the promise fails. Write `return await getStock(item);`.',
      ],
      starterCode: 'async function getName() { return "Ada"; }\nasync function getPrice(item) { return item === "tea" ? 2 : 4; }\nasync function getStock(item) {\n  if (item === "cake") {\n    throw new Error("No list for cake");\n  }\n  return 7;\n}\n\n// 1. Should give "Hello Ada", but gives "Hello [object Promise]"\nasync function greeting() {\n  const name = getName();\n  return "Hello " + name;\n}\n\n// 2. Should give 6: a tea for 2 and a pie for 4\nasync function total() {\n  const tea = getPrice("tea");\n  const pie = getPrice("pie");\n  return tea + pie;\n}\n\n// 3. Should give 0 when the stock cannot be read\nasync function safeStock(item) {\n  try {\n    return getStock(item);\n  } catch (error) {\n    return 0;\n  }\n}\n\n// These lines show your results. Leave them as they are.\nconst results = {};\ngreeting().then((v) => { results.greeting = v; console.log("greeting:", v); });\ntotal().then((v) => { results.total = v; console.log("total:", v); });\nsafeStock("tea").then((v) => { results.tea = v; });\nsafeStock("cake")\n  .then((v) => { results.cake = v; console.log("cakes:", v); })\n  .catch((error) => { results.cake = "the error: " + error.message; console.log("not caught in safeStock:", error.message); });\n',
      tests: [
        holds('greeting', 'results.greeting', 'Hello Ada', '1. greeting() gives "Hello Ada"'),
        holds('total', 'results.total', 6, '2. total() gives the number 6'),
        holds('tea', 'results.tea', 7, '3. safeStock("tea") still gives 7'),
        holds('cake', 'results.cake', 0, '3. safeStock("cake") gives 0 instead of an error'),
      ],
      solution: 'async function getName() { return "Ada"; }\nasync function getPrice(item) { return item === "tea" ? 2 : 4; }\nasync function getStock(item) {\n  if (item === "cake") {\n    throw new Error("No list for cake");\n  }\n  return 7;\n}\n\nasync function greeting() {\n  const name = await getName();\n  return "Hello " + name;\n}\n\nasync function total() {\n  const tea = await getPrice("tea");\n  const pie = await getPrice("pie");\n  return tea + pie;\n}\n\nasync function safeStock(item) {\n  try {\n    return await getStock(item);\n  } catch (error) {\n    return 0;\n  }\n}\n\nconst results = {};\ngreeting().then((v) => { results.greeting = v; console.log("greeting:", v); });\ntotal().then((v) => { results.total = v; console.log("total:", v); });\nsafeStock("tea").then((v) => { results.tea = v; });\nsafeStock("cake")\n  .then((v) => { results.cake = v; console.log("cakes:", v); })\n  .catch((error) => { results.cake = "the error: " + error.message; console.log("not caught in safeStock:", error.message); });\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'debug',
      id: 'menu-wrong-address',
      title: 'The Menu That Is a Web Page',
      brief: 'The lunch menu stays empty, and the Console complains about JSON. Find out what really came back, and make the page tell the truth.',
      difficulty: 3,
      xp: 150,
      ticket: {
        title: 'Lunch menu is empty',
        reporter: 'Nora, canteen',
        severity: 'high',
        body: 'The dinner menu works. The lunch menu stays empty, and the visitors get no message.\n\nA colleague looked for a wrong sign in our script for an hour. There is none.\n\nWanted: if a menu cannot be loaded, the page says "Sorry, no menu (status 404)", with the real number.',
      },
      evidence: [
        { label: 'Console', content: 'GET https://canteen.example/lunhc 404 (Not Found)\n\nUncaught (in promise) SyntaxError: Unexpected token \'<\', "<!DOCTYPE "... is not valid JSON\n    at async loadMenu (menu.js:21:16)\n    at async showMenu (menu.js:25:16)' },
      ],
      buggyCode: '// A small model of a server. Leave this part as it is.\nconst pages = { "/lunch": \'["Soup", "Salad"]\', "/dinner": \'["Pasta"]\' };\nasync function getAnswer(address) {\n  const found = pages[address] !== undefined;\n  const text = found ? pages[address] : "<!DOCTYPE html><h1>Not found</h1>";\n  return {\n    ok: found,\n    status: found ? 200 : 404,\n    json: async () => JSON.parse(text),\n  };\n}\n\n// ---------- The code of the page ----------\nconst addresses = {\n  lunch: "/lunhc",\n  dinner: "/dinner",\n};\n\nasync function loadMenu(address) {\n  const answer = await getAnswer(address);\n  return await answer.json();\n}\n\nasync function showMenu(address) {\n  const menu = await loadMenu(address);\n  return "Today: " + menu.join(", ");\n}\n\n// These lines show your results. Leave them as they are.\nconst results = {};\nfor (const [name, address] of [["lunch", addresses.lunch], ["dinner", addresses.dinner], ["lost", "/brunch"]]) {\n  showMenu(address)\n    .then((text) => { results[name] = text; console.log(name + ":", text); })\n    .catch((error) => { results[name] = "not caught: " + error.message; console.log(name + ": not caught:", error.message); });\n}\n',
      tests: [
        holds('lunch', 'results.lunch', 'Today: Soup, Salad', 'The lunch menu says "Today: Soup, Salad"'),
        holds('dinner', 'results.dinner', 'Today: Pasta', 'The dinner menu still says "Today: Pasta"'),
        holds('lost', 'results.lost', 'Sorry, no menu (status 404)', 'A menu that does not exist says "Sorry, no menu (status 404)"'),
      ],
      rootCause: 'The address had a typo: "/lunhc". The server answered 404 with a web page. Nobody checked `answer.ok`, so the page was read as JSON, and the message pointed at the wrong thing. Nobody caught the error either, so the visitors saw nothing.',
      hints: [
        'The first line of the Console already names it: 404 for `/lunhc`. Repair that address in `addresses`.',
        'In `loadMenu`, check the answer before you read it: `if (!answer.ok) { throw new Error("status " + answer.status); }`.',
        'In `showMenu`, put the two lines into `try`. In `catch (error)`, use `return "Sorry, no menu (" + error.message + ")";`.',
      ],
      solution: '// A small model of a server. Leave this part as it is.\nconst pages = { "/lunch": \'["Soup", "Salad"]\', "/dinner": \'["Pasta"]\' };\nasync function getAnswer(address) {\n  const found = pages[address] !== undefined;\n  const text = found ? pages[address] : "<!DOCTYPE html><h1>Not found</h1>";\n  return {\n    ok: found,\n    status: found ? 200 : 404,\n    json: async () => JSON.parse(text),\n  };\n}\n\n// ---------- The code of the page ----------\nconst addresses = {\n  lunch: "/lunch",\n  dinner: "/dinner",\n};\n\nasync function loadMenu(address) {\n  const answer = await getAnswer(address);\n  if (!answer.ok) {\n    throw new Error("status " + answer.status);\n  }\n  return await answer.json();\n}\n\nasync function showMenu(address) {\n  try {\n    const menu = await loadMenu(address);\n    return "Today: " + menu.join(", ");\n  } catch (error) {\n    console.error(error);\n    return "Sorry, no menu (" + error.message + ")";\n  }\n}\n\n// These lines show your results. Leave them as they are.\nconst results = {};\nfor (const [name, address] of [["lunch", addresses.lunch], ["dinner", addresses.dinner], ["lost", "/brunch"]]) {\n  showMenu(address)\n    .then((text) => { results[name] = text; console.log(name + ":", text); })\n    .catch((error) => { results[name] = "not caught: " + error.message; console.log(name + ": not caught:", error.message); });\n}\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'match',
      id: 'async-signs',
      title: 'Signs of Waiting Gone Wrong',
      brief: 'Match what you see with its most likely cause.',
      difficulty: 2,
      xp: 90,
      hints: ['A promise in a place where you want a value: what was forgotten?', 'Did an answer come back or not?'],
      targets: [
        { id: 'await', label: 'An await is missing' },
        { id: 'catch', label: 'Nobody catches the failure' },
        { id: 'noanswer', label: 'No answer came at all' },
        { id: 'page', label: 'A web page came instead of data' },
        { id: 'async', label: 'The word async is missing' },
      ],
      cards: [
        { id: 'c1', label: 'The page says "Hello [object Promise]"', targetId: 'await', wrongFeedback: 'The code joined the promise itself to the text, not its value.' },
        { id: 'c2', label: 'Promise {<pending>} in the Console', targetId: 'await', wrongFeedback: 'You printed the promise, before it was finished.' },
        { id: 'c3', label: 'Uncaught (in promise) Error: Card expired', targetId: 'catch', wrongFeedback: 'The reason is clear: the card. But read the first word of the message.' },
        { id: 'c4', label: 'TypeError: Failed to fetch', targetId: 'noanswer', wrongFeedback: '`fetch` is rejected only in one case. Which one?' },
        { id: 'c5', label: 'Unexpected token \'<\', "<!DOCTYPE "... is not valid JSON', targetId: 'page', wrongFeedback: 'What begins with `<!DOCTYPE`?' },
        { id: 'c6', label: 'await is only valid in async functions and the top level bodies of modules', targetId: 'async', wrongFeedback: 'The message says in which functions `await` may stand.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'async-errors-quiz',
      title: 'Late Errors',
      brief: 'Decide what failed, who was waiting, and what to repair.',
      difficulty: 3,
      xp: 110,
      passThreshold: 0.8,
      hints: ['`try` watches only while its lines run.', '`fetch` is happy with every answer, even with a 404.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'In which function would you add `try` and `catch`?',
          code: 'Uncaught (in promise) Error: No user 7\n    at findUser (users.js:5:11)\n    at async showProfile (profile.js:12:16)',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: 'showProfile: it was waiting, and can tell the visitor' },
            { id: 'b', text: 'findUser: it is at the top', feedback: '`findUser` threw the error on purpose. It cannot do more than report it.' },
            { id: 'c', text: 'Nowhere. Errors in promises cannot be caught', feedback: 'They can: with `await` inside `try`, or with `.catch`.' },
          ],
          correct: ['a'],
          explanation: '`at async showProfile` names the function that waited. It knows what the visitor wanted to see.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: '`load` is an async function and fails. Why does `catch` not run?',
          code: 'try {\n  load();\n} catch (error) {\n  console.log("Sorry");\n}',
          options: [
            { id: 'a', text: 'There is no await, so try is over before load fails' },
            { id: 'b', text: 'catch needs the word async', feedback: '`catch` needs nothing extra. It just never sees the error.' },
            { id: 'c', text: 'The name error is already in use', feedback: 'The name does not matter here.' },
          ],
          correct: ['a'],
          explanation: '`load()` gives back a promise at once. Without `await`, `try` does not wait for it.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading',
          prompt: '`getCart()` gives back a promise of a list. What goes wrong here?',
          code: 'async function showCart() {\n  const cart = getCart();\n  const names = cart.map((item) => item.name);\n}',
          options: [
            { id: 'a', text: 'cart.map is not a function, because cart is a promise' },
            { id: 'b', text: 'getCart is not defined', feedback: 'The question says that it exists and gives back a promise.' },
            { id: 'c', text: 'Nothing. names is filled later', feedback: '`map` is called at once, on a promise. Promises have no `map`.' },
          ],
          correct: ['a'],
          explanation: 'The `await` is missing. With `await getCart()`, `cart` is the list.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'The address in `fetch` has a typo, and the server answers with status 404. What does `await fetch(...)` do?',
          options: [
            { id: 'a', text: 'It gives you an answer whose ok is false' },
            { id: 'b', text: 'It throws "Failed to fetch"', feedback: 'That happens only when no answer comes. A 404 is an answer.' },
            { id: 'c', text: 'It gives undefined', feedback: 'You get a normal answer object. Look at its `ok` and its `status`.' },
          ],
          correct: ['a'],
          explanation: 'For `fetch`, a 404 is an answer like any other. So check `answer.ok` yourself.',
        },
        {
          id: 'q5', type: 'choice', style: 'predict-output',
          prompt: 'What does this print, in order?',
          code: 'let user;\nsetTimeout(() => {\n  user = "Ada";\n  console.log("loaded");\n}, 100);\nconsole.log("user:", user);',
          options: [
            { id: 'a', text: 'user: undefined, then loaded' },
            { id: 'b', text: 'loaded, then user: Ada', feedback: 'The timer runs later. The last line does not wait for it.' },
            { id: 'c', text: 'user: Ada, then loaded', feedback: 'When the last line runs, nobody has filled `user` yet.' },
          ],
          correct: ['a'],
          explanation: 'The last line runs at once. The data arrives 100 milliseconds later. That is why it looked empty.',
        },
      ],
    },
  ],
  masteryRequires: ['menu-wrong-address', 'async-errors-quiz'],
};

/* ================================================================== */
/* devtools.console-tools                                               */
/* ================================================================== */

const SEAT_TABLE: DevtoolsRow[] = [
  { text: ['0', '\'A\'', '1', 'true'] },
  { text: ['1', '\'A\'', '2', 'false'] },
  { text: ['2', '\'B\'', '1', 'true'] },
];
const SEAT_PAGE = 'Seat booking\n[ Book a seat ]';
const NOISY: DevtoolsRow[] = [
  { text: 'loading pictures', at: 'gallery.js:8' },
  { text: 'picture 1 ready', at: 'gallery.js:15' },
  { text: 'cart: 2 items', at: 'cart.js:4' },
  { text: 'picture 2 ready', at: 'gallery.js:15' },
  { text: 'The picture is very big', tone: 'warning', at: 'gallery.js:19' },
  { text: 'cart: total is NaN', at: 'cart.js:11' },
  { text: 'picture 3 ready', at: 'gallery.js:15' },
];

const consoleTools: Lesson = {
  estimatedMinutes: 45,
  objectives: [
    { id: 'o1', text: 'Print a list of objects as a table, and fold messages that belong together.' },
    { id: 'o2', text: 'Count how often a line runs, and measure how long something takes.' },
    { id: 'o3', text: 'Print a message only when something is wrong, with `console.assert`.' },
    { id: 'o4', text: 'Find one message among hundreds with the filter and the levels.' },
    { id: 'o5', text: 'Use the short names of the Console, such as `$0` and `$$`.' },
  ],
  newTerms: [
    { term: 'filter', plain: 'The box at the top of the Console. Only the messages that contain your word are shown.' },
    { term: 'level', plain: 'How serious a message is: verbose, info, warning or error.' },
    { term: 'assert', plain: 'To claim that something is true. `console.assert` speaks up only when the claim is false.' },
    { term: 'live expression', plain: 'A line of code at the top of the Console whose answer is worked out again and again.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'From one hammer to a toolbox',
      intro: 'You can do a lot with a hammer. But with a ruler, a clock and a few labelled boxes, the work goes faster and tidier.',
      pairs: [
        { icon: '🔨', everyday: 'The hammer, which always works', idea: '`console.log`' },
        { icon: '📦', everyday: 'Labelled boxes, so that nothing lies around', idea: '`console.group` and `console.table`' },
        { icon: '⏱️', everyday: 'A stopwatch', idea: '`console.time`' },
        { icon: '🚨', everyday: 'A smoke detector: silent until there is smoke', idea: '`console.assert`' },
        { icon: '🧲', everyday: 'A magnet that finds the needle', idea: 'The [[filter]] box' },
      ],
      limits: 'Real tools wear out. These only print. They never change what your program does.',
    },
    {
      kind: 'code',
      heading: 'A page that uses them',
      language: 'html',
      code: `<!DOCTYPE html>
<h1>Seat booking</h1>
<button id="book">Book a seat</button>
<script>
  const seats = [
    { row: "A", number: 1, free: true },
    { row: "A", number: 2, free: false },
    { row: "B", number: 1, free: true },
  ];
  console.table(seats);
  console.group("Checking seats");
  for (const seat of seats) {
    console.log(seat.row + seat.number, seat.free ? "free" : "taken");
  }
  console.groupEnd();
  document.querySelector("#book").addEventListener("click", () => {
    console.count("click on Book");
    console.assert(seats.length > 5, "Fewer than 6 seats");
  });
</script>`,
      caption: 'Four new tools: `table`, `group` with `groupEnd`, `count` and `assert`. The next drawing shows what each one prints.',
    },
    {
      kind: 'devtools',
      heading: 'What they print',
      steps: [
        { panel: 'Console', page: SEAT_PAGE, columns: ['(index)', 'row', 'number', 'free'], rows: SEAT_TABLE, note: '`console.table(seats)` draws a table: one line for each object, one column for each property. Click the heading of a column to sort by it.' },
        { panel: 'Console', page: SEAT_PAGE, rows: [{ text: '▼ Checking seats', at: 'practice.html:11', here: true }, { text: '    A1 free', at: 'practice.html:13' }, { text: '    A2 taken', at: 'practice.html:13' }, { text: '    B1 free', at: 'practice.html:13' }], note: 'Everything between `console.group` and `console.groupEnd` is moved to the right, below one heading. Click the triangle to fold it up.' },
        { panel: 'Console', page: SEAT_PAGE, rows: [{ text: '▶ Checking seats', at: 'practice.html:11' }, { text: 'click on Book: 1', at: 'practice.html:17', here: true }, { text: 'Assertion failed: Fewer than 6 seats', tone: 'error', at: 'practice.html:18' }], note: 'You clicked once. `count` says how often it ran. `assert` claimed "more than 5 seats". That is false, so it complains in red.' },
        { panel: 'Console', page: SEAT_PAGE, rows: [{ text: '▶ Checking seats', at: 'practice.html:11' }, { text: 'click on Book: 1', at: 'practice.html:17' }, { text: 'Assertion failed: Fewer than 6 seats', tone: 'error', at: 'practice.html:18' }, { text: 'click on Book: 2', at: 'practice.html:17', here: true }, { text: 'Assertion failed: Fewer than 6 seats', tone: 'error', at: 'practice.html:18' }], note: 'A second click: the number goes up to 2. Would one click print two lines? Then the listener was added twice.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Tables and groups',
      body: '- `console.table(list)` is best for a list of objects with the same properties.\n- `console.table(list, ["row", "free"])` shows only these columns.\n- `console.group("Title")` opens a group, and `console.groupEnd()` closes it.\n- `console.groupCollapsed("Title")` opens one that is folded up already. That is good for details you rarely need.\n\nDo not forget `groupEnd`. Otherwise all later messages slide into the group as well.',
    },
    {
      kind: 'code',
      heading: 'Count and measure',
      language: 'js',
      code: '// How often does this run?\nfunction draw() {\n  console.count("draw");      // draw: 1, then draw: 2, then draw: 3\n}\n\n// How long does this take?\nconsole.time("sorting");      // start the stopwatch\nconst numbers = [5, 3, 9];\nnumbers.sort((a, b) => a - b);\nconsole.timeEnd("sorting");   // stop it: sorting: 0.02 ms',
      caption: 'Both calls need exactly the same label. 1000 ms are one second. The number is a little different each time, so measure more than once.',
    },
    {
      kind: 'text',
      heading: 'A smoke detector for your code',
      body: '`console.assert(claim, message)` means: "I am sure that this is true. Tell me if not."\n\n- Is the claim true? Nothing is printed.\n- Is it false? You read `Assertion failed:` and your message, in red.\n\nSo you can [[assert]] something in a loop that runs a thousand times, and read only the one case that is wrong:\n\n`console.assert(item.price > 0, "bad price", item)`\n\nIt only prints. The program goes on, unlike with `throw`.',
    },
    {
      kind: 'trace',
      heading: 'Speak only when it is wrong',
      intro: 'The function `check` is a small copy of `console.assert`. Three prices are checked, and one line is printed.',
      code: 'function check(claim, message) {\n  if (!claim) {\n    console.log("Assertion failed: " + message);\n  }\n}\nconst prices = [4, -2, 7];\nfor (const price of prices) {\n  check(price > 0, "price is " + price);\n}',
      steps: [
        { line: 6, say: 'Three prices. One of them makes no sense.', vars: { prices: '[ 4, -2, 7 ]' } },
        { line: 8, say: '4 is more than 0. The claim is true, so `check` stays silent.', vars: { prices: '[ 4, -2, 7 ]', price: '4' } },
        { line: 8, say: '-2 is not more than 0. The claim is false.', vars: { prices: '[ 4, -2, 7 ]', price: '-2' } },
        { line: 3, say: 'So it prints the message.', vars: { claim: 'false', message: '"price is -2"' }, out: 'Assertion failed: price is -2' },
        { line: 8, say: '7 is fine again. Silence.', vars: { prices: '[ 4, -2, 7 ]', price: '7' } },
      ],
    },
    {
      kind: 'devtools',
      heading: 'One message among many',
      intro: 'A page prints a lot, and you care only about the cart.',
      steps: [
        { panel: 'Console', rows: NOISY, side: { title: 'Filter', rows: [{ text: '(empty)' }] }, note: 'Seven messages from two files. A real page may have hundreds.' },
        { panel: 'Console', rows: NOISY.filter((r) => String(r.text).includes('cart')), side: { title: 'Filter', rows: [{ text: 'cart', tone: 'input' }] }, note: 'Type `cart` into the Filter box. Only rows with that word are left. Now the NaN is easy to see.' },
        { panel: 'Console', rows: NOISY.filter((r) => !String(r.text).includes('picture')), side: { title: 'Filter', rows: [{ text: '-picture', tone: 'input' }] }, note: 'A minus in front hides a word. Everything about pictures is gone.' },
        { panel: 'Console', rows: NOISY.filter((r) => r.at!.startsWith('gallery')), side: { title: 'Filter', rows: [{ text: 'url:gallery.js', tone: 'input' }] }, note: '`url:` shows only the messages from one file. `-url:gallery.js` hides that file.' },
        { panel: 'Console', rows: NOISY.filter((r) => r.tone === 'warning'), side: { title: 'Levels', rows: [{ text: 'Verbose', tone: 'off' }, { text: 'Info', tone: 'off' }, { text: 'Warnings', tone: 'good' }, { text: 'Errors', tone: 'good' }] }, note: 'Beside the box is a menu for the [[level|levels]], first called "Default levels". Without the tick at Info, only warnings and errors are left.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'The filter stays',
      body: 'The filter and the levels stay as you left them, even when you load the page again. Tomorrow you wonder why nothing is printed.\n\nChrome tells you at the top how many messages are hidden. Empty the Filter box, and set the levels back to "Default levels".\n\n`console.debug` prints at the level Verbose. That one is hidden from the start.',
    },
    {
      kind: 'steps',
      heading: 'Short names that only the Console knows',
      steps: [
        { title: '$0', detail: 'The element that is selected in the Elements panel. Try `$0.textContent`.' },
        { title: '$_', detail: 'The last answer. Type a sum, press Enter, then type `$_ * 2`.' },
        { title: '$("#book") and $$("li")', detail: 'Short for `document.querySelector` and `document.querySelectorAll`. `$$` gives a real list, so `$$("li").length` and `$$("li").map(...)` work.' },
        { title: 'copy(seats)', detail: 'Copies a value as text. Then you can paste it into an editor or a message.' },
        { title: 'getEventListeners($0)', detail: 'Who listens to the selected element?' },
        { title: 'monitorEvents($0, "click")', detail: 'Prints every click on this element. `unmonitorEvents($0)` stops it.' },
      ],
    },
    {
      kind: 'text',
      heading: 'A value you can watch',
      body: 'Near the Filter box is a button with an eye. It makes a [[live expression]]. Type a line such as `seats.length` or `document.activeElement`, and press Enter.\n\nThe answer stays at the top, and Chrome works it out again several times a second. So you can use the page and watch the value change. Click the small x to remove it.\n\n`document.activeElement` is the element that has the keyboard at this moment. This is useful when typed text goes to the wrong place.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Two more settings',
      body: 'Click the gear in the Console. **Keep log** keeps the messages when the page loads again. **Group similar messages in console** joins equal messages into one row. Switch it off when you need to see each one in its order.\n\nThe short names `$0`, `$$` and `copy` work only at the prompt. In your own files they do not exist.',
    },
    {
      kind: 'steps',
      heading: 'Try it in your own browser',
      steps: [
        { title: 'Open the seat page', detail: 'Save it as `practice.html`, open it, and press Ctrl+Shift+J (Mac: Cmd+Option+J). Click the heading `free` in the table, and the table sorts itself.' },
        { title: 'Click the button three times', detail: 'The counter goes up to 3, and you read "Assertion failed" each time.' },
        { title: 'Filter', detail: 'Type `Book` into the Filter box. Then type `-Book`. Empty the box again.' },
        { title: 'Watch a value', detail: 'Click the eye, type `seats.length` and press Enter. Then type `seats.push({ row: "C", number: 1, free: true })` at the prompt. The 3 turns into a 4.' },
        { title: 'Copy the list', detail: 'Type `copy(seats)`, and paste it into your text editor.' },
        { title: 'Measure', detail: 'Type `console.time("a")`, press Enter, wait a little, and type `console.timeEnd("a")`. You see how long you took.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Tidy up before you share',
      body: 'Visitors can open the Console too. Remove the prints that only helped you with one fault. Keep a few `console.error` lines for real failures.\n\nNever print passwords or private data. Anybody who stands at the computer can read them.',
    },
    {
      kind: 'summary',
      points: [
        '`console.table` for lists, `console.group` for messages that belong together.',
        '`console.count`: how often? `console.time` and `console.timeEnd`: how long?',
        '`console.assert(claim, message)` prints only when the claim is false.',
        'Filter with a word, hide with a minus, choose a file with `url:`. Empty the box afterwards.',
        '`$0` is the selected element, `$$` finds many, and `copy(...)` copies a value.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Turning the claim round: `console.assert(price < 0, "price is negative")`.', why: 'Assert speaks up when the claim is **false**. So this complains about every good price.', fix: 'Write what should be true: `console.assert(price >= 0, "price is negative")`.' },
    { mistake: 'Using different labels: `console.time("load")` and `console.timeEnd("loading")`.', why: 'The labels belong together. Chrome warns that a timer "loading" does not exist.', fix: 'Copy the label instead of typing it again.' },
    { mistake: 'Using `$$` or `$0` in a script file.', why: 'These names exist only at the prompt. In a file you get "$$ is not defined".', fix: 'Write `document.querySelectorAll(...)` in your files.' },
    { mistake: 'Leaving a word in the Filter box.', why: 'All other messages are hidden, even red ones.', fix: 'If the Console looks too quiet, look at the Filter box and the levels first.' },
  ],
  realWorld: [
    'Developers use `console.table` to check long lists of products or measurements at a glance.',
    'A rising `console.count` has uncovered many a page that did the same work fifty times instead of once.',
    'Testers filter the Console by file name, so that messages from advertising scripts do not get in their way.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'build-console-tools',
      title: 'Build Your Own Tools',
      brief: 'Write small copies of three Console tools. Then you know exactly how they think. This is a model: the real ones are part of the browser.',
      difficulty: 2,
      xp: 120,
      hints: [
        'In `check`, print only if the claim is false: `if (!claim) { console.log("Assertion failed: " + message); }`.',
        'In `count`, `tallies[label]` is undefined the first time. So begin with `if (tallies[label] === undefined) { tallies[label] = 0; }`, and then add 1.',
        'In `columns`, build a new small object for each row: `rows.map((row) => ({ name: row.name, price: row.price }))`. The round brackets around the object are needed.',
      ],
      starterCode: '// 1. check(claim, message) works like console.assert.\n//    Claim is false:  print   Assertion failed: and the message\n//    Claim is true:   print nothing\nfunction check(claim, message) {\n\n}\n\n// 2. count(label) works like console.count.\n//    It prints   click: 1   then   click: 2   and so on, for each label.\nconst tallies = {};\nfunction count(label) {\n\n}\n\n// 3. columns(rows) prepares a list for console.table.\n//    Give back a new list whose objects have only name and price.\nfunction columns(rows) {\n  return rows;\n}\n\ncheck(1 > 2, "one is not more than two");\ncheck(2 > 1, "this must not appear");\ncount("click");\ncount("click");\ncount("key");\nconsole.log("for the table:", columns([{ id: 71, name: "Tea", price: 2, color: "green" }]));\n',
      tests: [
        { id: 'fails', description: '1. A false claim prints "Assertion failed: one is not more than two"', assert: '(() => { if (!$printed.includes("Assertion failed: one is not more than two")) throw new Error("That line was not printed. The program printed: " + $printed.join(" / ")); return true; })()' },
        { id: 'silent', description: '1. A true claim prints nothing', assert: '(() => { const before = $printed.length; check(true, "quiet"); if ($printed.length !== before) throw new Error("check(true, ...) printed: " + $printed[$printed.length - 1]); let heard = false; check(false, "loud"); heard = $printed.length > before; if (!heard) throw new Error("check(false, ...) printed nothing either."); return true; })()' },
        { id: 'count', description: '2. count prints "click: 1" and then "click: 2"', assert: '(() => { const got = $printed.filter((l) => l.startsWith("click")).slice(0, 2).join(", "); if (got !== "click: 1, click: 2") throw new Error("Printed for click: " + (got || "nothing")); return true; })()' },
        { id: 'labels', description: '2. Each label has its own number: "key: 1"', assert: '(() => { const got = $printed.filter((l) => l.startsWith("key"))[0]; if (got !== "key: 1") throw new Error("Printed for key: " + (got || "nothing")); return true; })()' },
        givesBack('columns', 'columns([{ id: 71, name: "Tea", price: 2, color: "green" }, { id: 72, name: "Pie", price: 4, color: "brown" }])', [{ name: 'Tea', price: 2 }, { name: 'Pie', price: 4 }], '3. columns keeps only name and price'),
      ],
      solution: 'function check(claim, message) {\n  if (!claim) {\n    console.log("Assertion failed: " + message);\n  }\n}\n\nconst tallies = {};\nfunction count(label) {\n  if (tallies[label] === undefined) {\n    tallies[label] = 0;\n  }\n  tallies[label] = tallies[label] + 1;\n  console.log(label + ": " + tallies[label]);\n}\n\nfunction columns(rows) {\n  return rows.map((row) => ({ name: row.name, price: row.price }));\n}\n\ncheck(1 > 2, "one is not more than two");\ncheck(2 > 1, "this must not appear");\ncount("click");\ncount("click");\ncount("key");\nconsole.log("for the table:", columns([{ id: 71, name: "Tea", price: 2, color: "green" }]));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'page',
      id: 'counted-twice',
      title: 'One Click, Two Points',
      brief: 'Each click on the button adds two points instead of one. The Console picture in the comments shows why. Repair the script.',
      difficulty: 3,
      xp: 130,
      hints: [
        'One click printed "click: 1" and "click: 2". So the listener ran twice. Who adds it?',
        '`drawScore` adds a listener each time it is called. But it is called again after each click.',
        'Move the lines with `addEventListener` out of `drawScore`, so that they run only once. `drawScore` should only write the number.',
      ],
      starter: {
        html: '<h1>Points</h1>\n<button id="add">One point</button>\n<p id="score">0</p>\n',
        js: '// Somebody put console.count("click") into the listener.\n// The Console after ONE click on a page that had drawn itself twice:\n//     click: 1\n//     click: 2\n\nconst button = document.querySelector("#add");\nconst score = document.querySelector("#score");\nlet points = 0;\n\nfunction drawScore() {\n  score.textContent = points;\n  button.addEventListener("click", () => {\n    points = points + 1;\n    drawScore();\n  });\n}\n\ndrawScore();\ndrawScore();   // the page draws itself again when its size changes\n',
      },
      solution: {
        html: '<h1>Points</h1>\n<button id="add">One point</button>\n<p id="score">0</p>\n',
        js: 'const button = document.querySelector("#add");\nconst score = document.querySelector("#score");\nlet points = 0;\n\nfunction drawScore() {\n  score.textContent = points;\n}\n\nbutton.addEventListener("click", () => {\n  points = points + 1;\n  drawScore();\n});\n\ndrawScore();\ndrawScore();   // the page draws itself again when its size changes\n',
      },
      tests: [
        { id: 'one', description: 'The first click makes the score 1', assert: '(() => { $t.click("#add"); const got = $t.text("#score"); if (got !== "1") throw new Error("After one click the score is " + got); return true; })()' },
        { id: 'three', description: 'Two more clicks make it 3', assert: '(() => { $t.click("#add"); $t.click("#add"); const got = $t.text("#score"); if (got !== "3") throw new Error("After three clicks the score is " + got); return true; })()' },
        { id: 'twice', description: 'The script still draws the score twice at the start', assert: '(() => { const calls = ($t.js.match(/^drawScore\\(\\);/gm) || []).length; if (calls < 2) throw new Error("Keep both calls of drawScore at the end. The page has to survive being drawn again."); return true; })()' },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'match',
      id: 'pick-the-tool',
      title: 'Pick the Tool',
      brief: 'Match each question with the tool that answers it.',
      difficulty: 1,
      xp: 80,
      hints: ['How often, how long, only when wrong: each has its own tool.', 'The tools with a dollar sign are for elements.'],
      targets: [
        { id: 'table', label: 'console.table' },
        { id: 'count', label: 'console.count' },
        { id: 'time', label: 'console.time' },
        { id: 'assert', label: 'console.assert' },
        { id: 'filter', label: 'The Filter box' },
        { id: 'dollar', label: '$0' },
      ],
      cards: [
        { id: 'c1', label: 'Compare the prices of 30 products at a glance', targetId: 'table', wrongFeedback: 'You want rows and columns.' },
        { id: 'c2', label: 'Does this listener run once or twice per click?', targetId: 'count', wrongFeedback: 'The question is "how often?"' },
        { id: 'c3', label: 'Is sorting the slow part?', targetId: 'time', wrongFeedback: 'The question is "how long?"' },
        { id: 'c4', label: 'Tell me only when a price is below zero', targetId: 'assert', wrongFeedback: 'You want silence as long as all is well.' },
        { id: 'c5', label: 'Show only the messages from cart.js', targetId: 'filter', wrongFeedback: 'The messages are there already. You want to hide the others.' },
        { id: 'c6', label: 'Read the text of the element I have just selected', targetId: 'dollar', wrongFeedback: 'There is a short name for the selected element.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'console-tools-quiz',
      title: 'The Right Tool',
      brief: 'Say what each tool prints, and when.',
      difficulty: 2,
      xp: 90,
      passThreshold: 0.8,
      hints: ['Assert is silent when the claim is true.', 'Filter and levels stay until you change them.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'What does this print?',
          code: 'const stock = 4;\nconsole.assert(stock > 0, "Sold out");',
          options: [
            { id: 'a', text: 'Nothing' },
            { id: 'b', text: 'Assertion failed: Sold out', feedback: 'That appears only when the claim is false. 4 is more than 0.' },
            { id: 'c', text: 'true', feedback: 'Assert never prints the claim itself.' },
          ],
          correct: ['a'],
          explanation: 'The claim is true, so `console.assert` stays silent.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'You click Save once. `console.count("save")` prints "save: 1" and "save: 2". What does that tell you?',
          options: [
            { id: 'a', text: 'The code ran twice for one click' },
            { id: 'b', text: 'Two people clicked at the same time', feedback: 'The Console shows only your own browser.' },
            { id: 'c', text: 'The counter starts at 2', feedback: 'It starts at 1 and adds one each time it runs.' },
          ],
          correct: ['a'],
          explanation: 'Each line is one run. Perhaps the listener was added twice.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'Your `console.log` lines no longer appear. The page works, and nothing is red. What do you check first?',
          options: [
            { id: 'a', text: 'The Filter box and the levels at the top of the Console' },
            { id: 'b', text: 'Whether the internet works', feedback: 'Printing needs no internet.' },
            { id: 'c', text: 'Whether the computer needs a restart', feedback: 'Look at the top of the Console first. A word may still stand there.' },
          ],
          correct: ['a'],
          explanation: 'An old word in the Filter box hides everything else, even after you load the page again.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept',
          prompt: 'You want to hide all messages from `ads.js`. What do you type into the Filter box?',
          options: [
            { id: 'a', text: '-url:ads.js' },
            { id: 'b', text: 'url:ads.js', feedback: 'That shows only the messages from ads.js. You want the opposite.' },
            { id: 'c', text: 'console.clear()', feedback: 'That is code for the prompt, and it empties the whole list.' },
          ],
          correct: ['a'],
          explanation: '`url:` chooses a file, and the minus in front turns it round.',
        },
        {
          id: 'q5', type: 'choice', style: 'code-reading',
          prompt: 'A script file contains this line and stops with "$$ is not defined". Why?',
          code: 'const items = $$("li");',
          options: [
            { id: 'a', text: '$$ exists only at the prompt of the Console' },
            { id: 'b', text: 'There are no li elements', feedback: 'Then you would get an empty list, not a ReferenceError.' },
            { id: 'c', text: 'It must be written as $("li")', feedback: '`$` is also only for the Console.' },
          ],
          correct: ['a'],
          explanation: 'In your files, write `document.querySelectorAll("li")`.',
        },
      ],
    },
  ],
  masteryRequires: ['build-console-tools', 'counted-twice', 'console-tools-quiz'],
};

export const devtoolsErrorsLessons: Record<TopicId, Lesson> = {
  'devtools.console': consoleLesson,
  'devtools.error-messages': errorMessages,
  'devtools.common-errors': commonErrors,
  'devtools.page-errors': pageErrors,
  'devtools.stack-traces': stackTraces,
  'devtools.async-errors': asyncErrors,
  'devtools.console-tools': consoleTools,
};
