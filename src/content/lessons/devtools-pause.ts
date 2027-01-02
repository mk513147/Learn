import type { DevtoolsRow, Lesson, TopicId } from '../types';
import { givesBack, holds, printsLine } from './fund-kit';

/**
 * Lessons for: devtools.breakpoints, devtools.stepping, devtools.watch, devtools.smart-breakpoints, devtools.source-maps, devtools.keep-changes.
 *
 * Written for complete beginners (docs/product/content-style-guide.md).
 * Labels, values and the lines where the code pauses were compared with Chrome 159.
 * The code lines in the drawings are cut out of the practice page of the same
 * lesson (`lines`), so their numbers always fit.
 */

/** Lines `from` to `to` of a practice page as the Sources panel shows them. `values` are the small boxes at the end of a line. */
const lines = (page: string, from: number, to: number, o: { here?: number; stops?: number[]; values?: Record<number, string> } = {}): DevtoolsRow[] =>
  page.split('\n').slice(from - 1, to).map((text, i) => {
    const line = from + i;
    return {
      line,
      text: page.startsWith('<') ? text.replace(/^ {2}/, '') : text,
      ...(line === o.here ? { here: true } : {}),
      ...(o.stops?.includes(line) ? { breakpoint: true } : {}),
      ...(o.values?.[line] ? { at: o.values[line] } : {}),
    };
  });

/** Plain rows, one per line of text. */
const rows = (text: string): DevtoolsRow[] => text.split('\n').map((t) => ({ text: t }));

/* ================================================================== */
/* devtools.breakpoints                                                 */
/* ================================================================== */

const LUNCH = `<!DOCTYPE html>
<h1>Lunch bill</h1>
<script>
  const items = [
    { name: "Soup", price: 6, count: 2 },
    { name: "Cake", price: 4, count: 3 },
  ];
  let total = 0;
  for (const item of items) {
    const cost = item.price + item.count;
    total = total + cost;
  }
  console.log("To pay:", total);
</script>`;

const breakpoints: Lesson = {
  estimatedMinutes: 40,
  objectives: [
    { id: 'o1', text: 'Set a breakpoint on a line, pause the page there, and let it go on.' },
    { id: 'o2', text: 'Say which lines have run already when the page is paused, and which have not.' },
    { id: 'o3', text: 'Read the value of any name while the page is paused, in four ways.' },
    { id: 'o4', text: 'Choose a good line to pause at, and find the line that makes a wrong value.' },
  ],
  newTerms: [
    { term: 'breakpoint', plain: 'A mark on a line of code. When the browser reaches that line, it pauses just before it runs the line.', concept: 'breakpoints' },
    { term: 'paused', plain: 'The script stands still in the middle of its work. Nothing is lost, and it can go on at any moment.' },
    { term: 'resume', plain: 'To let a paused script go on. The button looks like a play button, and the key is F8.' },
    { term: 'Scope', plain: 'The part of the Sources panel that lists names and their values while the script is paused.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Stop the cook before the next step',
      intro: 'The cake tastes wrong every time. Tasting the finished cake does not tell you why. So you stand in the kitchen, and call "Stop!" in the middle of the work.',
      pairs: [
        { icon: '✋', everyday: 'You call "Stop!" just before the cook adds the sugar', idea: 'A [[breakpoint]]: the script stops just before that line' },
        { icon: '🧍', everyday: 'The cook stands still, spoon in hand', idea: 'The page is [[paused]]' },
        { icon: '🥣', everyday: 'You look into every bowl', idea: 'You read the value of every name' },
        { icon: '▶️', everyday: '"Go on!"', idea: '[[resume|Resume]]: the script runs on' },
        { icon: '🧂', everyday: 'There is salt in the sugar bowl', idea: 'A value is wrong already, so the mistake came earlier' },
      ],
      limits: 'A cake can burn while you look around. A paused script waits as long as you like, and only on your own computer.',
    },
    {
      kind: 'text',
      heading: 'When printing is not enough',
      body: 'With `console.log` you must know beforehand which value you want to see. If you chose the wrong one, you edit the file, save it and load the page again.\n\nA [[breakpoint]] turns this round. You choose a **line**. The script stops there, and you can look at **every** value, also those you did not think of.\n\nYour file stays as it is. The breakpoint is a mark in DevTools, not a change in the code.',
    },
    {
      kind: 'code',
      heading: 'A bill that is wrong',
      language: 'html',
      code: LUNCH,
      caption: 'Two soups for 6 and three cakes for 4. That makes 12 + 12 = 24. But the Console says "To pay: 15". There is no red message to help you.',
    },
    {
      kind: 'steps',
      heading: 'How to set a breakpoint',
      steps: [
        { title: 'Open the file in Sources', detail: 'Press F12 and click **Sources**. In the list on the left, click `practice.html`. You see your code, with line numbers.' },
        { title: 'Click the line number', detail: 'Click the number itself, not the code. It gets a blue mark. That is the breakpoint.' },
        { title: 'Make the line run', detail: 'This script runs while the page loads. So load the page again with F5 (Mac: Cmd+R). Keep DevTools open.' },
        { title: 'Look around', detail: 'The line has a coloured background. The script is paused there, and the values are all around you.' },
        { title: 'Go on', detail: 'Press F8, or click the blue play button at the top of the right side. This is [[resume]].' },
      ],
    },
    {
      kind: 'devtools',
      heading: 'Finding the mistake in the bill',
      intro: 'A breakpoint on line 11, where the cost of one thing is added. The small text at the end of a line is a value that Chrome writes there while paused.',
      steps: [
        { panel: 'Console', page: 'Lunch bill', rows: [{ text: 'To pay: 15', at: 'practice.html:13' }], note: 'It should be 24. No error, only a wrong number. Somewhere on the way, a value goes wrong.' },
        { panel: 'Sources', page: 'Lunch bill', rows: lines(LUNCH, 8, 13, { stops: [11] }), side: { title: 'Scope', rows: rows('Not paused') }, note: 'You click the number 11. It gets a mark. Nothing else happens, because the script has finished already. Load the page again.' },
        {
          panel: 'Sources', page: 'Lunch bill', rows: lines(LUNCH, 8, 13, { stops: [11], here: 11, values: { 8: 'total = 0', 10: 'cost = 8' } }),
          side: { title: 'Scope', rows: [{ text: 'cost: 8', here: true }, { text: 'item: {name: \'Soup\', price: 6, count: 2}' }, { text: 'total: 0' }] },
          note: '[[paused|Paused]] on line 11, in the first round. Line 11 has **not** run yet, so `total` is still 0. But look at `cost`: 8. Two soups for 6 should cost 12.',
        },
        {
          panel: 'Sources', page: 'Lunch bill', rows: lines(LUNCH, 8, 13, { stops: [11], here: 11, values: { 8: 'total = 8', 10: 'cost = 7' } }),
          side: { title: 'Scope', rows: [{ text: 'cost: 7', here: true }, { text: 'item: {name: \'Cake\', price: 4, count: 3}' }, { text: 'total: 8' }] },
          note: 'You press F8. The script goes on, and stops at the same line in the second round. `cost` is 7, and should be 12. Wrong again.',
        },
        { panel: 'Sources', page: 'Lunch bill', rows: lines(LUNCH, 8, 13, { stops: [11], here: 11, values: { 10: 'cost = 7' } }), side: { title: 'Scope', rows: rows('cost: 7\nitem: {name: \'Cake\', price: 4, count: 3}\ntotal: 8') }, note: 'Price and count are right. `cost` is wrong. Only one line lies between them: line 10. And there is the mistake, a `+` where a `*` belongs.' },
        { panel: 'Console', page: 'Lunch bill', rows: [{ text: 'To pay: 24', at: 'practice.html:13', tone: 'good' }], note: 'You change line 10 in your editor, save, and click the mark on line 11 to remove it. After F5 the bill is right.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'insight',
      title: 'The marked line has not run yet',
      body: 'This confuses everybody once. The script pauses **before** the coloured line. All lines above it are done. The coloured line and everything below it are still to come.\n\nDo you want to see what line 10 puts into `cost`? Then set the breakpoint on line **11**, the next one.',
    },
    {
      kind: 'text',
      heading: 'What changes while you are paused',
      body: 'The page goes a little dark. At the top it says **Paused in debugger**, with a small play button. You cannot click or scroll in the page. That is normal: the whole page waits.\n\nOn the right side of Sources stands **Paused on breakpoint**. Below it is a list with parts that you can open and close. The part called [[Scope]] shows the names and their values. When nothing is paused, it says "Not paused".',
    },
    {
      kind: 'steps',
      heading: 'Four ways to read a value',
      steps: [
        { title: 'At the end of the line', detail: 'While paused, Chrome writes values in small boxes behind your code, such as `cost = 8`.' },
        { title: 'With the mouse', detail: 'Hold the mouse still over a name, for example `item`. A small window shows what it holds.' },
        { title: 'In the Scope part', detail: 'All names that exist at this moment, with their values. Click a small triangle to open an object.' },
        { title: 'In the Console', detail: 'Press Esc. The Console opens at the bottom, and you can still see the code. Type `item.price * item.count` and press Enter. You get 12, which is what `cost` should have been.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Where should I pause?',
      body: 'You need not guess the exact line. Cut the problem in half:\n\n- Pick a line in the middle, between "all is well" and "now it is wrong".\n- Pause there, and check the values.\n- Are they **right**? Then the mistake comes **later**. Move the breakpoint down.\n- Are they **wrong** already? Then the mistake came **earlier**. Move it up.\n\nEach pause halves the code that is left. Even in a hundred lines, you are there after about seven pauses.',
    },
    {
      kind: 'text',
      heading: 'Breakpoints come and go',
      body: '- **Remove** one: click the blue mark again.\n- **Switch one off** for a while: on the right is a part called **Breakpoints**. It lists them all, each with a box to tick.\n- **Switch all off**: press Ctrl+F8 (Mac: Cmd+F8). The same keys switch them on again.\n\nChrome keeps your breakpoints when you load the page again, and even when you close DevTools. They only work while DevTools is open.\n\nAn empty line, a comment or a lonely bracket cannot pause. The mark does not stay there. It jumps to the next line that does something, or does not appear at all.',
    },
    {
      kind: 'text',
      heading: 'A breakpoint inside the code',
      body: 'You can also write the word `debugger;` on a line of your own file. While DevTools is open, the script pauses there, as if you had set a breakpoint.\n\nThat helps when the line is hard to find in Sources. But it is a real change in your code. Take it out again before you share the file.',
    },
    {
      kind: 'text',
      heading: 'It does not pause!',
      body: 'Go through this list:\n\n1. Is DevTools **open** in this tab?\n2. Did the line run **again**? A script that is finished does not pause. Load the page again.\n3. Are breakpoints switched off? Press Ctrl+F8 (Mac: Cmd+F8).\n4. Did you edit the file? The mark may now sit on another line.\n\nIf all this is fine, you have learned something: **the line never runs**. Then move the breakpoint up. Look at the `if` or the function around it, and find out why.',
    },
    {
      kind: 'steps',
      heading: 'Try it in your own browser',
      steps: [
        { title: 'Open the lunch page', detail: 'Save it as `practice.html` and open it. Press F12 and read the Console: "To pay: 15".' },
        { title: 'Set the breakpoint', detail: 'Click **Sources**, then `practice.html`, then the number 11. Press F5 (Mac: Cmd+R).' },
        { title: 'Read the values', detail: 'Find `cost`, `item` and `total` in the Scope part. Then hold the mouse over `item` in line 10.' },
        { title: 'Ask a question', detail: 'Press Esc for the Console. Type `item.price * item.count`. You see 12, while `cost` says 8.' },
        { title: 'Go on', detail: 'Press F8. You are in the second round. Press F8 again: the script runs to its end, and prints 15.' },
        { title: 'Repair it', detail: 'In your editor, change the `+` in line 10 to `*` and save. Press F5. While paused, `cost` is now 12. Click the mark away, and press F8. The Console shows 24.' },
      ],
    },
    {
      kind: 'summary',
      points: [
        'Click a line number in Sources to set a breakpoint. Then make the line run, for example with F5.',
        'The script pauses before the marked line. That line has not run yet.',
        'While paused, read values at the end of the line, with the mouse, in Scope or in the Console.',
        'Values right here? The mistake is further down. Wrong already? It is further up.',
        'F8 lets the script go on. A second click on the mark removes it.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Setting a breakpoint and waiting for something to happen.', why: 'The script ran when the page loaded. It is finished, so it never comes to your line.', fix: 'Load the page again with F5, or do the thing on the page that starts the code.' },
    { mistake: 'Believing that the coloured line has already run.', why: 'The script stops before that line. Its new value does not exist yet.', fix: 'To see what a line does, pause on the line after it.' },
    { mistake: 'Thinking that the page is broken, because nothing can be clicked.', why: 'The page is paused. Everything waits for you.', fix: 'Look at the top of the page. If it says "Paused in debugger", press F8.' },
    { mistake: 'Leaving `debugger;` in the finished code.', why: 'Everybody who opens the page with DevTools open gets stuck on that line.', fix: 'Search your file for the word before you share it. A mark in DevTools is usually better.' },
  ],
  realWorld: [
    'Online shops have long calculations with discounts, tax and postage. A breakpoint in the middle shows quickly which part is wrong.',
    'When people start in an old project, they often pause in it to see what really happens. That is faster than reading everything.',
    'Editors such as VS Code have breakpoints too. What you learn here works there in the same way.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'before-or-after',
      title: 'Has This Line Run Yet?',
      brief: 'Play the browser. You see a small program with a breakpoint. Write down what each name holds at that moment.',
      difficulty: 1,
      xp: 50,
      hints: [
        'The script pauses **before** line 3. Only the lines 1 and 2 have run.',
        'Line 1 puts 10 into `price`. Line 2 adds 5. So at the pause `price` is 15.',
        'After line 3 it is 15 times 2, which is 30. Nothing was printed at the pause, because line 4 comes later: `printedYet = false`.',
      ],
      starterCode: '// The program (only to read). The breakpoint is on line 3.\n//\n//   1   let price = 10;\n//   2   price = price + 5;\n// > 3   price = price * 2;\n//   4   console.log(price);\n\n// 1. What does price hold while the program is paused?\nlet priceAtPause = 0;\n\n// 2. You press F8. What does price hold after line 3 has run?\nlet priceAfterLine3 = 0;\n\n// 3. At the pause, has anything been printed yet? true or false\nlet printedYet = true;\n',
      solution: '// 1. Lines 1 and 2 have run: 10 + 5\nlet priceAtPause = 15;\n\n// 2. Now line 3 has run too: 15 * 2\nlet priceAfterLine3 = 30;\n\n// 3. Line 4 is still to come\nlet printedYet = false;\n',
      tests: [
        holds('pause', 'priceAtPause', 15, 'priceAtPause is what the browser shows at the pause'),
        holds('after', 'priceAfterLine3', 30, 'priceAfterLine3 is the value after line 3'),
        holds('printed', 'printedYet', false, 'printedYet says whether line 4 has run'),
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'debug',
      id: 'ticket-pauses',
      title: 'Three Pauses, One Mistake',
      brief: 'An older member pays too much. A friend paused the code at three lines and wrote down the values. Find the line that spoils the price, and repair the function.',
      difficulty: 2,
      xp: 120,
      hints: [
        'Go through the three pauses. Where is the price still right, and where is it wrong for the first time?',
        'At line 10 the price is 10. At line 13 it is 8. So the lines 10 to 12 changed it: they throw away the member discount.',
        'The member discount must come last. Move the whole block `if (age > 65) { price = 8; }` above `if (isMember)`.',
      ],
      ticket: {
        title: 'My member discount is gone',
        reporter: 'Wilma (70), member of the film club',
        body: 'People over 65 pay 8. Members pay 2 less. I am both, so I should pay 6. The page asks me for 8.',
        severity: 'medium',
      },
      evidence: [
        { label: 'Pauses for ticketPrice(70, true)', content: 'Paused on line 6      price: 12     age: 70   isMember: true\nPaused on line 10     price: 10     age: 70   isMember: true\nPaused on line 13     price: 8      age: 70   isMember: true' },
        { label: 'Line numbers', content: ' 1  function ticketPrice(age, isMember) {\n 2    let price = 12;\n 3    if (age < 18) {\n 4      price = 8;\n 5    }\n 6    if (isMember) {\n 7      price = price - 2;\n 8    }\n 9    // People over 65 pay 8.\n10    if (age > 65) {\n11      price = 8;\n12    }\n13    return price;\n14  }' },
      ],
      buggyCode: 'function ticketPrice(age, isMember) {\n  let price = 12;\n  if (age < 18) {\n    price = 8;\n  }\n  if (isMember) {\n    price = price - 2;\n  }\n  // People over 65 pay 8.\n  if (age > 65) {\n    price = 8;\n  }\n  return price;\n}\n\nconsole.log("Wilma:", ticketPrice(70, true));\n',
      solution: 'function ticketPrice(age, isMember) {\n  let price = 12;\n  if (age < 18) {\n    price = 8;\n  }\n  // People over 65 pay 8.\n  if (age > 65) {\n    price = 8;\n  }\n  // The discount comes last, so nothing can overwrite it.\n  if (isMember) {\n    price = price - 2;\n  }\n  return price;\n}\n\nconsole.log("Wilma:", ticketPrice(70, true));\n',
      tests: [
        givesBack('wilma', 'ticketPrice(70, true)', 6, 'Wilma (70, a member) pays 6'),
        givesBack('senior', 'ticketPrice(70, false)', 8, 'Somebody of 70 who is no member pays 8'),
        givesBack('child', 'ticketPrice(12, true)', 6, 'A child who is a member pays 6'),
        givesBack('adult', 'ticketPrice(30, true)', 10, 'An adult member still pays 10'),
      ],
      rootCause: 'The member discount was right at the second pause: 10. Then the block for people over 65 put a fixed price over it. Two pauses, one before and one after a block, show what that block does. Here it came too late.',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'order',
      id: 'pause-order',
      title: 'From Wrong Number to Repair',
      brief: 'Put the steps of a hunt with a breakpoint in the right order.',
      difficulty: 1,
      xp: 70,
      hints: ['The line must run again after you set the mark.', 'Look first, then go on, then repair.'],
      items: [
        { id: 'open', label: 'Open the file in Sources' },
        { id: 'mark', label: 'Click a line number in the middle of the calculation' },
        { id: 'reload', label: 'Load the page again' },
        { id: 'read', label: 'Compare the values with what you expect' },
        { id: 'edit', label: 'Repair the line in your editor and save' },
        { id: 'check', label: 'Load the page again and check the result' },
      ],
      orderingRules: [
        { before: 'open', after: 'mark', reason: 'You need to see the code before you can click one of its line numbers.' },
        { before: 'mark', after: 'reload', reason: 'The script has finished already. It pauses only when it runs again after you set the mark.' },
        { before: 'reload', after: 'read', reason: 'There are no values to read until the script is paused.' },
        { before: 'read', after: 'edit', reason: 'First find out which line is wrong. Then change it.' },
        { before: 'edit', after: 'check', reason: 'The browser knows nothing of your repair until it loads the file again.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'breakpoints-quiz',
      title: 'Paused!',
      brief: 'Show that you can pause a page and read what you see.',
      difficulty: 2,
      xp: 100,
      passThreshold: 0.8,
      hints: ['The coloured line is the next one to run.', 'Right values: look further down. Wrong values: look further up.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'The script is paused on line 3. What does `stock` hold?',
          code: 'let stock = 20;        // line 1\nstock = stock - 5;     // line 2\nstock = stock - 5;     // line 3, paused here\nconsole.log(stock);    // line 4',
          options: [
            { id: 'a', text: '15' },
            { id: 'b', text: '10', feedback: 'That is the value after line 3. But line 3 has not run yet.' },
            { id: 'c', text: '20', feedback: 'Line 2 has run already, and took away 5.' },
          ],
          correct: ['a'],
          explanation: 'The script pauses before the marked line. Lines 1 and 2 are done: 20 - 5 is 15.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'You set a breakpoint in a script that runs when the page loads. Nothing happens. What do you do first?',
          options: [
            { id: 'a', text: 'Load the page again, with DevTools open' },
            { id: 'b', text: 'Close DevTools', feedback: 'Breakpoints only work while DevTools is open.' },
            { id: 'c', text: 'Click the number a second time', feedback: 'That removes the breakpoint.' },
          ],
          correct: ['a'],
          explanation: 'The script has finished. It must run again to reach your line.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'A calculation has 40 lines, and the result is wrong. You pause on line 20, and all values are right. Where do you look next?',
          options: [
            { id: 'a', text: 'Between line 20 and line 40' },
            { id: 'b', text: 'Between line 1 and line 19', feedback: 'Those lines did their work well. The values at line 20 are right.' },
            { id: 'c', text: 'At line 1, and then every line in turn', feedback: 'You know already that the first half is fine. Use that.' },
          ],
          correct: ['a'],
          explanation: 'The values were still right at line 20. So something after it spoils them.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'You want to see what line 8 puts into `tax`. On which line do you set the breakpoint?',
          options: [
            { id: 'a', text: 'On the next line that runs, line 9' },
            { id: 'b', text: 'On line 8', feedback: 'Then the script stops before line 8 has done its work.' },
            { id: 'c', text: 'On line 7', feedback: 'That is even earlier. `tax` has no value yet.' },
          ],
          correct: ['a'],
          explanation: 'On line 9, line 8 has just run, and its result is there to read.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'DevTools is open, and the page has just been loaded again. All breakpoints are switched on. Still, the script never pauses on line 12. What does that tell you?',
          code: 'if (age > 100) {\n  price = 0;     // line 12, with a breakpoint\n}',
          options: [
            { id: 'a', text: 'Line 12 is never reached. Look at the if above it' },
            { id: 'b', text: 'Breakpoints do not work inside an if', feedback: 'They work on every line that does something.' },
            { id: 'c', text: 'Line 12 has run already', feedback: 'Then the script would have paused before it.' },
          ],
          correct: ['a'],
          explanation: 'No pause is an answer too. Set a breakpoint on the `if` line, and look at the value of `age`.',
        },
      ],
    },
  ],
  masteryRequires: ['ticket-pauses', 'breakpoints-quiz'],
};

/* ================================================================== */
/* devtools.stepping                                                    */
/* ================================================================== */

const PARCEL = `<!DOCTYPE html>
<h1>Parcel shop</h1>
<script>
  function withTax(price) {
    const tax = price * 0.2;
    return price + tax;
  }
  function parcelPrice(weight) {
    let price = 5;
    if (weight > 2) {
      price = price + weight;
    }
    return withTax(price);
  }
  const small = parcelPrice(1);
  const big = parcelPrice(5);
  console.log("Small:", small);
  console.log("Big:", big);
</script>`;

const stepping: Lesson = {
  estimatedMinutes: 40,
  objectives: [
    { id: 'o1', text: 'Move through paused code one line at a time.' },
    { id: 'o2', text: 'Choose between stepping over, into and out of a function.' },
    { id: 'o3', text: 'Say on which line the script pauses after each step.' },
    { id: 'o4', text: 'Follow the path through an if or a loop, and notice where it goes wrong.' },
  ],
  newTerms: [
    { term: 'step over', plain: 'Run the coloured line completely, with every function it calls, and pause at the next line. Key: F10.' },
    { term: 'step into', plain: 'Go inside the function that the coloured line calls, and pause at its first line. Key: F11.' },
    { term: 'step out', plain: 'Run the rest of this function, and pause where it was called. Key: Shift+F11.' },
    { term: 'library', plain: 'Ready-made code by other people that a page uses.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A recipe with a recipe inside',
      intro: 'You follow a recipe for lasagne, one line at a time, with your finger on the page. One line says "Make the sauce (see page 40)".',
      pairs: [
        { icon: '👉', everyday: 'Your finger on the next line', idea: 'The coloured line: the next one to run' },
        { icon: '🥫', everyday: 'A friend makes the sauce, and you go on with the next line', idea: '[[step over|Step over]]: the function runs, and you do not watch' },
        { icon: '📖', everyday: 'You turn to page 40 and read how the sauce is made', idea: '[[step into|Step into]]: you go inside the function' },
        { icon: '↩️', everyday: 'The sauce looks fine. Finish it, and back to the lasagne', idea: '[[step out|Step out]]: the function runs to its end, and you are back' },
        { icon: '🏃', everyday: 'Cook on until the next page with a bookmark', idea: 'Resume: run until the next breakpoint' },
      ],
      limits: 'In a recipe book you can turn back a page. A script only goes forward. To see a line again, you run the page again.',
    },
    {
      kind: 'text',
      heading: 'One breakpoint is enough',
      body: 'A breakpoint stops the script at one line. But often you want to see what happens **after** it, line by line.\n\nYou need not put a breakpoint on each line. Pause once, near the place that interests you. From there you walk. Each walk of one line is called a **step**.',
    },
    {
      kind: 'code',
      heading: 'A page with functions inside functions',
      language: 'html',
      code: PARCEL,
      caption: 'A parcel costs 5. Above 2 kilos, each kilo costs 1 more. Then 20 percent tax is added. The page prints "Small: 6" and "Big: 12". It has no mistake: it is a good road to walk on.',
    },
    {
      kind: 'steps',
      heading: 'The buttons, from left to right',
      steps: [
        { title: 'Resume: F8', detail: 'The play button. The script runs on, until the next breakpoint or the end.' },
        { title: 'Step over: F10', detail: 'An arrow that jumps over a dot. The coloured line runs completely. You pause at the line after it.' },
        { title: 'Step into: F11', detail: 'An arrow down to a dot. If the line calls one of your functions, you land on the first line inside it. If it does not, F11 does the same as F10.' },
        { title: 'Step out: Shift+F11', detail: 'An arrow up, away from a dot. The rest of the function runs. You pause in the line that called it.' },
        { title: 'Step: F9', detail: 'An arrow to the right. It is almost the same as step into. You can forget it for now.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Where are these buttons, and what if a key does nothing?',
      body: 'They are at the top of the right side of Sources. Hold the mouse over a button to see its name and its key.\n\nOn many laptops you hold Fn as well: Fn+F10. On a Mac, F11 may show the desktop instead. Then use Cmd+; to step into and Cmd+\' to step over. On Windows, Ctrl+; and Ctrl+\' do the same.',
    },
    {
      kind: 'devtools',
      heading: 'A walk through the big parcel',
      intro: 'There is one breakpoint, on line 16. Watch the coloured line, and which key was pressed.',
      steps: [
        { panel: 'Sources', rows: lines(PARCEL, 8, 18, { stops: [16], here: 16 }), side: { title: 'Scope', rows: rows('small: 6\nbig: <value unavailable>') }, note: 'Paused on line 16. `small` is done. Line 16 calls `parcelPrice(5)`, and we want to see how that works. So we go **into** it.' },
        { panel: 'Sources', rows: lines(PARCEL, 8, 18, { stops: [16], here: 9, values: { 8: 'weight = 5' } }), side: { title: 'Scope', rows: rows('price: <value unavailable>\nweight: 5') }, note: 'After **F11**. We are at the first line inside `parcelPrice`. `weight` is 5. `price` has no value yet, because line 9 is still to come. Chrome writes "value unavailable".' },
        { panel: 'Sources', rows: lines(PARCEL, 8, 18, { stops: [16], here: 10, values: { 8: 'weight = 5', 9: 'price = 5' } }), side: { title: 'Scope', rows: rows('price: 5\nweight: 5') }, note: 'After **F10**. Line 9 has run, and `price` is 5. Now comes the question: is 5 more than 2?' },
        { panel: 'Sources', rows: lines(PARCEL, 8, 18, { stops: [16], here: 11, values: { 8: 'weight = 5', 9: 'price = 5' } }), side: { title: 'Scope', rows: rows('price: 5\nweight: 5') }, note: 'After **F10**. Yes, it is. You see the answer by looking where the coloured line went: **inside** the `if`.' },
        { panel: 'Sources', rows: lines(PARCEL, 8, 18, { stops: [16], here: 13, values: { 8: 'weight = 5', 9: 'price = 10' } }), side: { title: 'Scope', rows: [{ text: 'price: 10', here: true }, { text: 'weight: 5' }] }, note: 'After **F10**. `price` is 10 now. Line 13 calls another function, `withTax`. We trust that one, so we step over it, or simply leave.' },
        { panel: 'Sources', rows: lines(PARCEL, 8, 18, { stops: [16], here: 17, values: { 16: 'big = 12' } }), side: { title: 'Scope', rows: rows('small: 6\nbig: 12') }, note: 'After **Shift+F11** and one F10. `parcelPrice` ran to its end, and its answer is in `big`. We are back in the line below the call.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Over or into?',
      body: 'Both keys run the same code. The only difference is what **you** get to see.\n\n- You trust the function, or it is not interesting: **over** (F10).\n- The mistake may be inside it: **into** (F11).\n- You went in by accident, or have seen enough: **out** (Shift+F11).\n\nA good habit: step **over** first, and look at the result. If the result is right, the function is fine. If it is wrong, run the page again, and step **into** it this time.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Over does not mean skip',
      body: 'The name is misleading. "Step over" does **not** leave the function out. It runs, with everything it prints and changes. You are only spared from watching.',
    },
    {
      kind: 'trace',
      heading: 'The path is the message',
      intro: 'When you step, the coloured line itself tells you a lot. Watch which lines are left out. Each step here is one F10.',
      code: 'const temperature = 30;\nlet advice = "coat";\nif (temperature > 15) {\n  advice = "sweater";\n}\nif (temperature > 35) {\n  advice = "T-shirt";\n}\nconsole.log(advice);',
      steps: [
        { line: 1, say: 'The first line runs.', vars: { temperature: '30' } },
        { line: 2, say: 'We start with a coat.', vars: { temperature: '30', advice: '"coat"' } },
        { line: 3, say: 'Is 30 more than 15? Yes. So the next coloured line is 4.', vars: { temperature: '30', advice: '"coat"' } },
        { line: 4, say: 'A sweater at 30 degrees is too warm. Something better must come.', vars: { temperature: '30', advice: '"sweater"' } },
        { line: 6, say: 'Is 30 more than 35? No. The coloured line jumps to 9, and line 7 is left out. **That jump is the clue**: the 35 was meant to be 25.', vars: { temperature: '30', advice: '"sweater"' } },
        { line: 9, say: 'The wrong advice is printed. You knew it before it appeared.', vars: { temperature: '30', advice: '"sweater"' }, out: 'sweater' },
      ],
    },
    {
      kind: 'text',
      heading: 'Jumping further',
      body: 'Sometimes a step is too small. A loop with 200 rounds needs hundreds of F10s. Do this instead:\n\n- **Right-click the number** of a line further down, and choose **Continue to here**. The script runs to that line and pauses.\n- Or set a second breakpoint after the loop, and press F8.\n\nIf you went too far, you cannot go back. Press F5 (Mac: Cmd+R) to run the page again. Your breakpoint is still there.',
    },
    {
      kind: 'text',
      heading: 'Help, I do not know this code!',
      body: 'You pressed F11 once too often, and now you are in a file you have never seen. It probably belongs to a [[library]].\n\nPress **Shift+F11** to get out. If you land there again and again, right-click anywhere in that code and choose **Add script to ignore list**. From then on, F11 walks past that file.\n\nFunctions that are built into the browser, such as `console.log`, have no lines to show. F11 steps over them by itself.',
    },
    {
      kind: 'steps',
      heading: 'Try it in your own browser',
      steps: [
        { title: 'Open the parcel page', detail: 'Save it as `practice.html` and open it. In Sources, set a breakpoint on line 16. Press F5 (Mac: Cmd+R).' },
        { title: 'Go in', detail: 'Press F11. The coloured line jumps up to line 9. Look at the right side: `weight` is 5.' },
        { title: 'Walk', detail: 'Press F10 three times, and say aloud which line comes next. You end on line 13, and `price` is 10.' },
        { title: 'Go in deeper', detail: 'Press F11. You are in `withTax`, on line 5. Press F10, and read `tax`: it is 2.' },
        { title: 'Get out', detail: 'Press Shift+F11. You are back in line 13. In the Scope part, **Return value: 12** shows what `withTax` gave back.' },
        { title: 'The short way', detail: 'Press F5 and wait for the pause on line 16. This time press F10. You land on line 17 at once, and `big` is 12. Same work, less to see.' },
      ],
    },
    {
      kind: 'summary',
      points: [
        'Pause once with a breakpoint, then walk line by line.',
        'F10 steps over: the line runs completely. F11 steps into the function that it calls.',
        'Shift+F11 finishes the function and brings you back to the line that called it.',
        'Watch where the coloured line goes. It shows which way an `if` decided.',
        'You cannot step back. Load the page again, and your breakpoint waits for you.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Pressing F11 all the time.', why: 'You end up inside every small function, and lose the thread.', fix: 'Use F10 as your normal key. Take F11 only when you want to look inside.' },
    { mistake: 'Pressing F10 very fast until something is wrong.', why: 'You run past the interesting line, and there is no way back.', fix: 'Before each step, say what you expect. Stop as soon as the page does something else.' },
    { mistake: 'Believing that step over leaves the function out.', why: 'The function runs as always. You only do not see its lines.', fix: 'Look at the value it gave back. It is there after the step.' },
    { mistake: 'Stepping through 200 rounds of a loop.', why: 'It takes ages, and you stop paying attention after ten.', fix: 'Right-click a line after the loop and choose Continue to here.' },
  ],
  realWorld: [
    'Stepping is the best way to understand code that somebody else wrote. You see the order in which it really runs.',
    'The keys F10, F11 and Shift+F11 are the same in VS Code and in many other tools.',
    'Teachers step through a program in front of the class, because everybody can see what one line does.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'where-next',
      title: 'Where Do I Land?',
      brief: 'The program below is paused on line 7. Write down the number of the line where you land after each key.',
      difficulty: 1,
      xp: 50,
      hints: [
        'F10 runs the whole line 7, with `double` and everything. What is the next line?',
        'F11 goes inside `double`. Its first line that does something is line 2.',
        'Shift+F11 runs the rest of `double` and goes back to the line that called it: 7. The answers are 8, 2 and 7.',
      ],
      starterCode: '// The program (only to read). It is paused on line 7.\n//\n//   1   function double(n) {\n//   2     const answer = n * 2;\n//   3     return answer;\n//   4   }\n//   5\n//   6   let score = 4;\n// > 7   score = double(score);\n//   8   console.log(score);\n\n// 1. You press F10 (step over). On which line are you now?\nlet afterStepOver = 0;\n\n// 2. Back on line 7, you press F11 (step into). On which line are you now?\nlet afterStepInto = 0;\n\n// 3. You are inside double, and press Shift+F11 (step out).\n//    To which line do you come back?\nlet afterStepOut = 0;\n',
      solution: '// 1. Line 7 runs completely, and the next line is 8\nlet afterStepOver = 8;\n\n// 2. The first line inside double\nlet afterStepInto = 2;\n\n// 3. The line that called double\nlet afterStepOut = 7;\n',
      tests: [
        holds('over', 'afterStepOver', 8, 'afterStepOver is the line after F10'),
        holds('into', 'afterStepInto', 2, 'afterStepInto is the line after F11'),
        holds('out', 'afterStepOut', 7, 'afterStepOut is the line after Shift+F11'),
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'match',
      id: 'which-key',
      title: 'Which Key Now?',
      brief: 'You are paused. Match each wish with the key for it.',
      difficulty: 1,
      xp: 70,
      hints: ['Over: I trust it. Into: show me. Out: enough.', 'F8 is for running on, until the next breakpoint.'],
      targets: [
        { id: 'over', label: 'F10', detail: 'Step over' },
        { id: 'into', label: 'F11', detail: 'Step into' },
        { id: 'out', label: 'Shift+F11', detail: 'Step out' },
        { id: 'resume', label: 'F8', detail: 'Resume' },
      ],
      cards: [
        { id: 'c1', label: 'Run this line. I know that its function works', targetId: 'over', wrongFeedback: 'You trust the function, so you need not watch it. But you want to pause at the next line.' },
        { id: 'c2', label: 'This line has no function in it. On to the next line', targetId: 'over', wrongFeedback: 'For plain lines there is one normal key. It runs one line.' },
        { id: 'c3', label: 'I think the mistake is inside the function on this line', targetId: 'into', wrongFeedback: 'You want to see the lines inside the function.' },
        { id: 'c4', label: 'I have seen enough of this function. Back to where I came from', targetId: 'out', wrongFeedback: 'The rest of the function should run, and then you want to be back at the call.' },
        { id: 'c5', label: 'I am in a strange file by accident', targetId: 'out', wrongFeedback: 'You stepped in, so now you want to leave again.' },
        { id: 'c6', label: 'Done here. Run until the next breakpoint', targetId: 'resume', wrongFeedback: 'This is not a single step. The script should run on by itself.' },
      ],
    },
    {
      kind: 'debug',
      id: 'step-diary',
      title: 'The Step Diary',
      brief: 'A runner with 120 points gets silver instead of gold. Somebody stepped through the code and kept a diary. Find the step where it goes wrong, and repair the function.',
      difficulty: 2,
      xp: 120,
      hints: [
        'At which step is `name` right? And which line changes it after that?',
        'After line 4 the name is "gold". Then the script goes on to the second `if`. 120 is also at least 50, so "gold" is overwritten.',
        'The second question should only be asked when the first answer was no. Write `} else if (points >= 50) {` instead of a new `if`.',
      ],
      ticket: {
        title: 'Gold runners get silver',
        reporter: 'Jonas, city run',
        body: 'From 100 points you get gold, from 50 points silver. Our best runner has 120 points, and the page shows silver.',
        severity: 'high',
      },
      evidence: [
        { label: 'Diary of medal(120), F10 each time', content: 'paused on line 2                          points: 120\npaused on line 3    name: "none"          points: 120\npaused on line 4    name: "none"          points: 120\npaused on line 6    name: "gold"          points: 120\npaused on line 7    name: "gold"          points: 120\npaused on line 9    name: "silver"        points: 120' },
        { label: 'Line numbers', content: ' 1  function medal(points) {\n 2    let name = "none";\n 3    if (points >= 100) {\n 4      name = "gold";\n 5    }\n 6    if (points >= 50) {\n 7      name = "silver";\n 8    }\n 9    return name;\n10  }' },
      ],
      buggyCode: 'function medal(points) {\n  let name = "none";\n  if (points >= 100) {\n    name = "gold";\n  }\n  if (points >= 50) {\n    name = "silver";\n  }\n  return name;\n}\n\nconsole.log("120 points:", medal(120));\n',
      solution: 'function medal(points) {\n  let name = "none";\n  if (points >= 100) {\n    name = "gold";\n  } else if (points >= 50) {\n    name = "silver";\n  }\n  return name;\n}\n\nconsole.log("120 points:", medal(120));\n',
      tests: [
        givesBack('gold', 'medal(120)', 'gold', '120 points give gold'),
        givesBack('edge', 'medal(100)', 'gold', 'Exactly 100 points give gold'),
        givesBack('silver', 'medal(70)', 'silver', '70 points give silver'),
        givesBack('none', 'medal(10)', 'none', '10 points give no medal'),
      ],
      rootCause: 'The diary shows the path: lines 4 **and** 7 both ran. Only one of them should. With two separate `if`s, a big number fits both, and the last one wins. `else if` is asked only when the first answer was no.',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'stepping-quiz',
      title: 'Step by Step',
      brief: 'Show that you know where each step leads.',
      difficulty: 2,
      xp: 100,
      passThreshold: 0.8,
      hints: ['Ask for each key: what runs, and where do I pause next?', 'The coloured line has not run yet.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'You are paused on line 5, and press F10. What happens?',
          code: 'function greet(name) {          // line 1\n  console.log("Hello " + name);  // line 2\n}                               // line 3\n                                // line 4\ngreet("Ada");                   // line 5, paused here\nconsole.log("Done");            // line 6',
          options: [
            { id: 'a', text: '"Hello Ada" is printed, and you pause on line 6' },
            { id: 'b', text: 'Nothing is printed, and you pause on line 6', feedback: 'Step over does not leave the function out. It runs.' },
            { id: 'c', text: 'You pause on line 2', feedback: 'That is what F11 does.' },
          ],
          correct: ['a'],
          explanation: 'F10 runs the whole line, with the function in it. You just do not watch.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'You step over `const tax = taxFor(price);` and `tax` has a wrong value. What next?',
          options: [
            { id: 'a', text: 'Run the page again, and step into taxFor this time' },
            { id: 'b', text: 'Press F10 until tax is right', feedback: 'The lines below do not repair it. The wrong value comes from the function.' },
            { id: 'c', text: 'Press a key to go one line back', feedback: 'There is no such key. A script only goes forward.' },
          ],
          correct: ['a'],
          explanation: 'The result is wrong, so the function needs a closer look. First check the `price` that goes in, then press F11.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading',
          prompt: 'You press F10 on line 1, and the coloured line jumps to line 4. What do you know?',
          code: 'if (stock > 0) {             // line 1\n  sell();                    // line 2\n}                            // line 3\nconsole.log("Next guest");   // line 4',
          options: [
            { id: 'a', text: 'stock is not more than 0' },
            { id: 'b', text: 'sell() ran without being shown', feedback: 'Line 2 would have been the coloured line first.' },
            { id: 'c', text: 'The breakpoint is broken', feedback: 'The path is right. The `if` decided it.' },
          ],
          correct: ['a'],
          explanation: 'The path shows the answer of the `if`. It was false, so line 2 was left out.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'You are paused before a loop with 500 rounds. You want to see the values after it. What is the easiest way?',
          options: [
            { id: 'a', text: 'Right-click a line below the loop and choose Continue to here' },
            { id: 'b', text: 'Press F10 until the loop is over', feedback: 'That takes more than 500 steps.' },
            { id: 'c', text: 'Press Shift+F11', feedback: 'That leaves the whole function. You would run past the line you want.' },
          ],
          correct: ['a'],
          explanation: 'The script runs through all rounds by itself, and pauses at the line you chose.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'After F11 you are suddenly in a file called `chart-library.js`. What do you do?',
          options: [
            { id: 'a', text: 'Press Shift+F11 to get back to your own code' },
            { id: 'b', text: 'Repair that file', feedback: 'It is the work of other people, and used by thousands of pages. Your own code is the better suspect.' },
            { id: 'c', text: 'Close the browser', feedback: 'One key is enough to leave.' },
          ],
          correct: ['a'],
          explanation: 'Step out finishes that function and brings you back. To stay out for good, add the script to the ignore list.',
        },
      ],
    },
  ],
  masteryRequires: ['step-diary', 'stepping-quiz'],
};

/* ================================================================== */
/* devtools.watch                                                       */
/* ================================================================== */

const CONCERT = `<!DOCTYPE html>
<h1>Concert tickets</h1>
<script>
  const fee = 2;
  function ticketPrice(age) {
    let price = 30;
    if (age < 18) {
      const discount = 10;
      price = price - discount;
    }
    return price + fee;
  }
  function orderPrice(ages) {
    let total = 0;
    for (const age of ages) {
      total = total + ticketPrice(age);
    }
    return total;
  }
  console.log("Family:", orderPrice([41, 12]));
  console.log("Friends:", orderPrice([25, 26]));
</script>`;
const CONCERT_STACK = '→ ticketPrice        practice.html:9\n  orderPrice         practice.html:16\n  (anonymous)        practice.html:20';

const watch: Lesson = {
  estimatedMinutes: 40,
  objectives: [
    { id: 'o1', text: 'Read the groups of the Scope part, and say where each name belongs.' },
    { id: 'o2', text: 'Write watch expressions that answer your own questions at every pause.' },
    { id: 'o3', text: 'Use the Call Stack to find out who called this function, and with which values.' },
    { id: 'o4', text: 'Change a value while paused, to test an idea before you edit the code.' },
  ],
  newTerms: [
    { term: 'Scope', plain: 'The part of Sources that lists every name you can use at the paused line, with its value.' },
    { term: 'watch expression', plain: 'A small piece of code that you write into DevTools. Its answer is worked out again at every pause.' },
    { term: 'Call Stack', plain: 'The part of Sources that shows the open calls. The newest is at the top, and each one was called by the one below it.', concept: 'call-stack' },
    { term: 'caller', plain: 'The function (or line) that called this function.' },
    { term: 'closure', plain: 'A function together with the names around it that it remembers.', concept: 'closures' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A detective stops the clock',
      intro: 'A letter with a wrong number lies on a desk. The detective stops the clock, and everybody in the building stands still. Now there is time to look around.',
      pairs: [
        { icon: '🗄️', everyday: 'Everything that lies on this desk and in this room', idea: 'The [[Scope]] part: all names, and what they hold' },
        { icon: '📓', everyday: 'The notebook with the detective\'s own questions', idea: 'The Watch part: your own [[watch expression|watch expressions]]' },
        { icon: '📞', everyday: '"Who gave you this letter?" "The office upstairs."', idea: 'The [[Call Stack]]: who called this function' },
        { icon: '🚪', everyday: 'Going upstairs, to look at the desk there', idea: 'Clicking a lower row of the Call Stack' },
        { icon: '✏️', everyday: 'Putting the right number in the letter, to see what happens', idea: 'Changing a value while paused' },
      ],
      limits: 'People in an office may remember yesterday. The Call Stack shows only the calls that are open **now**. A function that has finished is no longer on it.',
    },
    {
      kind: 'text',
      heading: 'Three parts, three questions',
      body: 'While the page is paused, the right side of Sources answers three questions:\n\n- **Scope**: what does every name hold here?\n- **Watch**: what is the answer to **my** question?\n- **Call Stack**: how did we get here?\n\nClick the small triangle in front of a part to open or close it. If you do not see the parts at the right, look below the code. DevTools puts them there when the window is narrow.',
    },
    {
      kind: 'code',
      heading: 'A page with two functions and a loop',
      language: 'html',
      code: CONCERT,
      caption: 'A ticket costs 30, and 10 less below 18. A fee of 2 comes on top. The page prints "Family: 54" and "Friends: 64". Both are right. We use it to look around.',
    },
    {
      kind: 'devtools',
      heading: 'One pause, seen from three sides',
      intro: 'The breakpoint is on line 9. It is only reached for somebody below 18.',
      steps: [
        {
          panel: 'Sources', rows: lines(CONCERT, 5, 12, { stops: [9], here: 9, values: { 5: 'age = 12', 6: 'price = 30', 8: 'discount = 10' } }),
          side: { title: 'Scope', rows: rows('▼ Block\n    discount: 10\n▼ Local\n    this: Window\n    age: 12\n    price: 30\n▶ Script\n▶ Global') },
          note: '**Scope.** The names are in groups. **Block** holds what was made inside the nearest curly brackets. **Local** holds the other names of this function.',
        },
        {
          panel: 'Sources', rows: lines(CONCERT, 5, 12, { stops: [9], here: 9, values: { 5: 'age = 12', 6: 'price = 30', 8: 'discount = 10' } }),
          side: { title: 'Watch', rows: rows('age < 18: true\nprice - discount + fee: 22\ntotal: <not available>') },
          note: '**Watch.** You typed three questions. The child should pay 22, so all is well. `total` belongs to `orderPrice`. It cannot be seen from here, so the answer is "not available".',
        },
        {
          panel: 'Sources', rows: lines(CONCERT, 5, 12, { stops: [9], here: 9, values: { 5: 'age = 12', 6: 'price = 30', 8: 'discount = 10' } }),
          side: { title: 'Call Stack', rows: rows(CONCERT_STACK) },
          note: '**Call Stack.** Read it from the top: we are in `ticketPrice`. It was called by `orderPrice`, in line 16. That one was called in line 20, outside any function. Chrome calls this "(anonymous)".',
        },
        {
          panel: 'Sources', rows: lines(CONCERT, 13, 21, { here: 16, values: { 13: 'ages = (2) [41, 12]', 14: 'total = 32', 15: 'age = 12' } }),
          side: { title: 'Scope', rows: rows('▼ Block\n    age: 12\n▼ Local\n    this: Window\n    ages: (2) [41, 12]\n    total: 32\n▶ Script\n▶ Global') },
          note: 'You click **orderPrice** in the Call Stack. The code jumps to line 16, where it waits for its answer. Scope now shows **its** names. The first ticket is in `total` already.',
        },
        {
          panel: 'Sources', rows: lines(CONCERT, 13, 21, { here: 16, values: { 13: 'ages = (2) [41, 12]', 14: 'total = 32', 15: 'age = 12' } }),
          side: { title: 'Watch', rows: rows('age < 18: true\nprice - discount + fee: <not available>\ntotal: 32') },
          note: 'Your watch expressions have moved with you. Now `total` has an answer, and `price` has none. Nothing has run in the meantime. You only looked at another open call.',
        },
      ],
    },
    {
      kind: 'text',
      heading: 'The groups in Scope',
      body: '- **Local**: the names of this function, with the values that were handed in. Look here first.\n- **Block**: names made with `let` or `const` inside the brackets of an `if` or a loop.\n- **Script**: names made with `let` or `const` outside all functions, such as `fee`.\n- **Global**: hundreds of names that belong to the browser. Leave it closed.\n- **Closure**: you see it only now and then. It holds names from a function around this one. See [[closure]].\n\nThe row `this` appears in every function. You can ignore it for now.\n\nWhen a function is about to end, one more row can appear: **Return value**. It is what the function gives back.',
    },
    {
      kind: 'steps',
      heading: 'Writing a watch expression',
      steps: [
        { title: 'Open the Watch part', detail: 'At the right of its title are two small buttons: a plus sign, and a round arrow that works everything out again.' },
        { title: 'Press the plus sign', detail: 'Type a name or a small piece of code, for example `age < 18`. Press Enter.' },
        { title: 'Walk on', detail: 'Press F10 or F8. At each pause the answer is worked out again. You need not open anything.' },
        { title: 'Remove it', detail: 'Hold the mouse over the line, and click the small cross at its end.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Good questions to watch',
      body: 'A plain name is fine. But a **question** is better, because you see at once when the answer changes:\n\n- `ages.length`: how many are there?\n- `total > 1000`: has it grown too big?\n- `typeof price`: is it "number", or has it turned into "string"?\n- `cart[i]`: which one is it in this round?\n\nThe third one finds a very common fault. `30 + "2"` gives the text "302", and no error.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'A watch expression is real code',
      body: 'It runs at every pause. So only **look**, and never change anything.\n\n`total = 0` with one equals sign does not ask a question. It empties `total` again and again. Write `total === 0`. And do not watch `list.pop()`, which takes a thing out of the list each time.',
    },
    {
      kind: 'text',
      heading: 'Follow a wrong value upwards',
      body: 'You pause in a function, and a value that was **handed in** is wrong already. Then the function is innocent. The mistake is in its [[caller]], or even higher up.\n\n1. Look at the top row of the Call Stack. That is where you are.\n2. Click the row below it. You see the line that made the call.\n3. Look at the values **there**. Are they wrong too? Then go one row down again.\n4. Stop at the first row where the values are right. The mistake is between this row and the one above it.\n\nClick the top row to come back.',
    },
    {
      kind: 'text',
      heading: 'Try a repair without touching the file',
      body: 'Double-click a value in Scope, type another one and press Enter. Then press F8. The script goes on with your value.\n\nSo you can ask: "If `price` were 20 here, would the rest be right?" If yes, you have found the place. The change is gone when the page loads again.\n\nRight-click a row of the Call Stack for two more helpers. **Restart frame** starts that function again from its first line. **Copy stack trace** puts the list on your clipboard, for example for a message to a colleague.',
    },
    {
      kind: 'steps',
      heading: 'Try it in your own browser',
      steps: [
        { title: 'Pause', detail: 'Save the concert page as `practice.html` and open it. In Sources, set a breakpoint on line 9. Press F5 (Mac: Cmd+R).' },
        { title: 'Read Scope', detail: 'Find `discount` in Block, and `age` and `price` in Local. Open Script, and find `fee`.' },
        { title: 'Ask your own question', detail: 'In Watch, press the plus sign, type `price - discount + fee` and press Enter. The answer is 22. Add `total` as well: it is not available here.' },
        { title: 'Go to the caller', detail: 'In Call Stack, click **orderPrice**. Line 16 is marked, and `total` is 32 in both Scope and Watch.' },
        { title: 'Change a value', detail: 'Click **ticketPrice** in the Call Stack again. Double-click the 30 behind `price` in Scope, type 100 and press Enter.' },
        { title: 'See the result', detail: 'Press F8, and open the Console. It now says "Family: 124". Load the page again, press F8, and it is 54 as before.' },
      ],
    },
    {
      kind: 'summary',
      points: [
        'Scope shows every name at the paused line. Look at Local and Block first.',
        'Watch answers your own questions at each pause. Questions such as `typeof price` find silent mistakes.',
        'The Call Stack shows who called whom. Click a lower row to see the caller and its values.',
        'Is a value wrong when it comes in? Then look for the mistake in the caller.',
        'You can change a value while paused. It is only a test, and lasts until you load the page again.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Repairing the function in which the wrong value was noticed.', why: 'The value was wrong when it came in. The function only used it.', fix: 'Click the next row of the Call Stack, and check the values in the caller.' },
    { mistake: 'Writing `total = 50` into Watch to compare.', why: 'One equals sign gives `total` a new value at every pause. You spoil what you want to look at.', fix: 'Use three: `total === 50`. The answer is true or false.' },
    { mistake: 'Thinking that "not available" is an error in the page.', why: 'The name belongs to another function, or has not been made yet.', fix: 'Click the row of the Call Stack where the name lives.' },
    { mistake: 'Opening Global and getting lost.', why: 'It holds everything the browser brings along, and that is a lot.', fix: 'Keep it closed. Your own names are in Local, Block and Script.' },
  ],
  realWorld: [
    'In big programs, the same function is called from twenty places. The Call Stack tells you which one it was this time.',
    'Changing a value while paused is a quick test for rare cases, such as an empty cart or a guest who is 100 years old.',
    'A copied stack trace in a fault report saves your colleagues the search for the right place.',
  ],
  activities: [
    {
      kind: 'match',
      id: 'which-part',
      title: 'Scope, Watch or Call Stack?',
      brief: 'The page is paused. Match each question with the part that answers it best.',
      difficulty: 1,
      xp: 70,
      hints: ['Scope lists everything by itself. Watch shows only what you typed.', 'Who called whom? That is the pile of open calls.'],
      targets: [
        { id: 'scope', label: 'Scope', detail: 'All names here, with their values' },
        { id: 'watch', label: 'Watch', detail: 'Answers to your own questions' },
        { id: 'stack', label: 'Call Stack', detail: 'The open calls' },
      ],
      cards: [
        { id: 'c1', label: 'Which names does this function have, and what do they hold?', targetId: 'scope', wrongFeedback: 'You want the full list, without typing anything.' },
        { id: 'c2', label: 'Which values were handed in to this function?', targetId: 'scope', wrongFeedback: 'They are names of this function. One part lists them under Local.' },
        { id: 'c3', label: 'At every pause: is total still below 100?', targetId: 'watch', wrongFeedback: 'This is a question of your own, and you want the answer again and again.' },
        { id: 'c4', label: 'Is price a number or text? I want to see it in each round', targetId: 'watch', wrongFeedback: 'Write typeof price once, and its answer follows you.' },
        { id: 'c5', label: 'Which line called this function?', targetId: 'stack', wrongFeedback: 'Look at the pile of open calls. The caller is one row below the top.' },
        { id: 'c6', label: 'I want to see the values of the caller', targetId: 'stack', wrongFeedback: 'First you have to go to the caller, by clicking its row.' },
      ],
    },
    {
      kind: 'code',
      id: 'write-watches',
      title: 'Write Four Watch Expressions',
      brief: 'A cart adds up to "3212" instead of 44. Write the questions that you would put into Watch, each after its equals sign. The answers show you the culprit.',
      difficulty: 2,
      xp: 90,
      hints: [
        'An expression is only the question itself. For the first one it is `cart.length`.',
        '`cart[i]` is one thing of the cart, so its price is `cart[i].price`. Put `typeof` in front of it for the third one.',
        'The last one: `cart[i].price === 12`. It is false, because "12" in quotes is text.',
      ],
      starterCode: '// The script is paused in the third round of a loop. These names exist:\nconst cart = [\n  { name: "Pen", price: 2 },\n  { name: "Bag", price: 30 },\n  { name: "Cap", price: "12" },\n];\nconst i = 2;\n\n// Replace each null with a watch expression.\n\n// 1. How many things are in the cart?\nconst watch1 = null;\n\n// 2. What is the price of the thing with index i?\nconst watch2 = null;\n\n// 3. What type does that price have? (use typeof)\nconst watch3 = null;\n\n// 4. Is that price exactly the number 12? (true or false)\nconst watch4 = null;\n\nconsole.log(watch1, watch2, watch3, watch4);\n',
      solution: '// The script is paused in the third round of a loop. These names exist:\nconst cart = [\n  { name: "Pen", price: 2 },\n  { name: "Bag", price: 30 },\n  { name: "Cap", price: "12" },\n];\nconst i = 2;\n\n// 1. How many things are in the cart?\nconst watch1 = cart.length;\n\n// 2. What is the price of the thing with index i?\nconst watch2 = cart[i].price;\n\n// 3. What type does that price have?\nconst watch3 = typeof cart[i].price;\n\n// 4. Is that price exactly the number 12?\nconst watch4 = cart[i].price === 12;\n\nconsole.log(watch1, watch2, watch3, watch4);\n',
      tests: [
        holds('length', 'watch1', 3, 'watch1 says how many things there are'),
        holds('price', 'watch2', '12', 'watch2 shows the price of the Cap'),
        holds('type', 'watch3', 'string', 'watch3 shows the type of that price'),
        holds('compare', 'watch4', false, 'watch4 says whether the price is the number 12'),
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'debug',
      id: 'who-sent-it',
      title: 'Who Sent the Wrong Number?',
      brief: 'A hotel asks too much. The evidence shows one pause, seen from two rows of the Call Stack. Find the call where the values get mixed up, and repair it.',
      difficulty: 3,
      xp: 140,
      hints: [
        'Compare the two Scope lists. In the caller, the booking has 2 nights and 4 guests. What arrives in `roomPrice`?',
        'In `roomPrice` it is 4 nights and 2 guests. So `roomPrice` is innocent: the values are swapped in the call.',
        '`roomPrice` wants the nights first. In line 5, write `roomPrice(booking.nights, booking.guests)`.',
      ],
      ticket: {
        title: 'Two nights cost 340 instead of 200',
        reporter: 'Hotel Seaview, front desk',
        body: 'A night costs 80, and each guest pays 10 once. Four guests for two nights should pay 2 x 80 + 4 x 10 = 200. The page says 340.',
        severity: 'high',
      },
      evidence: [
        { label: 'Top row: roomPrice (line 2)', content: 'Call Stack\n→ roomPrice          hotel.js:2\n  bookingText        hotel.js:5\n  (anonymous)        hotel.js:9\n\nScope, Local\n  guests: 2\n  nights: 4' },
        { label: 'After a click on bookingText (line 5)', content: 'Call Stack\n  roomPrice          hotel.js:2\n→ bookingText        hotel.js:5\n  (anonymous)        hotel.js:9\n\nScope, Local\n  booking: {name: \'Lee\', guests: 4, nights: 2}' },
      ],
      buggyCode: 'function roomPrice(nights, guests) {\n  return nights * 80 + guests * 10;\n}\nfunction bookingText(booking) {\n  const price = roomPrice(booking.guests, booking.nights);\n  return booking.name + " pays " + price;\n}\n\nconsole.log(bookingText({ name: "Lee", guests: 4, nights: 2 }));\n',
      solution: 'function roomPrice(nights, guests) {\n  return nights * 80 + guests * 10;\n}\nfunction bookingText(booking) {\n  const price = roomPrice(booking.nights, booking.guests);\n  return booking.name + " pays " + price;\n}\n\nconsole.log(bookingText({ name: "Lee", guests: 4, nights: 2 }));\n',
      tests: [
        givesBack('lee', 'bookingText({ name: "Lee", guests: 4, nights: 2 })', 'Lee pays 200', 'Lee, 4 guests, 2 nights: pays 200'),
        givesBack('ana', 'bookingText({ name: "Ana", guests: 1, nights: 3 })', 'Ana pays 250', 'Ana, 1 guest, 3 nights: pays 250'),
        givesBack('innocent', 'roomPrice(2, 4)', 200, 'roomPrice still takes the nights first: roomPrice(2, 4) gives back 200'),
      ],
      rootCause: 'The values were right in `bookingText` and wrong in `roomPrice`. So they were mixed up on the way, in the call in line 5. JavaScript hands values over by **position**, not by name. One click on the lower row of the Call Stack showed it.',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'watch-quiz',
      title: 'Look Around While Paused',
      brief: 'Show that you can find any value, and where it came from.',
      difficulty: 2,
      xp: 100,
      passThreshold: 0.8,
      hints: ['The top row of the Call Stack is where you are.', 'Local belongs to the function. Block belongs to the nearest brackets.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'The Call Stack shows this. Which line called `addTax`?',
          code: '→ addTax          shop.js:3\n  billTotal       shop.js:12\n  (anonymous)     shop.js:30',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: 'Line 12, inside billTotal' },
            { id: 'b', text: 'Line 3', feedback: 'That is where you are paused, inside addTax.' },
            { id: 'c', text: 'Line 30', feedback: 'Line 30 called billTotal. The caller is always the row just below.' },
          ],
          correct: ['a'],
          explanation: 'Each row was called by the row below it. `billTotal` waits in line 12 for the answer.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'You want to know at every pause whether `total` is text by mistake. What do you write into Watch?',
          options: [
            { id: 'a', text: 'typeof total' },
            { id: 'b', text: 'total = "text"', feedback: 'That puts the word "text" into `total`. It does not ask anything.' },
            { id: 'c', text: 'console.log(total)', feedback: 'It prints at every pause, and the answer in Watch is only undefined.' },
          ],
          correct: ['a'],
          explanation: 'The answer is "number" or "string", and you see it at each pause.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading',
          prompt: 'You are paused on line 4. In which group of Scope do you find `bonus`?',
          code: 'function score(points) {     // line 1\n  if (points > 10) {         // line 2\n    const bonus = 5;         // line 3\n    points = points + bonus; // line 4, paused here\n  }\n  return points;\n}',
          options: [
            { id: 'a', text: 'Block' },
            { id: 'b', text: 'Local', feedback: '`points` is there. But `bonus` was made inside the brackets of the `if`.' },
            { id: 'c', text: 'Global', feedback: 'That group holds the names of the browser.' },
          ],
          correct: ['a'],
          explanation: 'A `const` inside the brackets of an `if` lives only there. Scope lists it under Block.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'You pause on the first line of `ship(weight)`, and `weight` is undefined. Where do you look?',
          options: [
            { id: 'a', text: 'In the caller: click the second row of the Call Stack' },
            { id: 'b', text: 'Further down in ship', feedback: 'The value was missing when it came in. Nothing in `ship` has run yet.' },
            { id: 'c', text: 'In Global', feedback: 'Your own values are not there.' },
          ],
          correct: ['a'],
          explanation: 'A value that is wrong at the start was handed in wrong. The caller shows you what it sent.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'While paused, you double-click `price` in Scope and change it from 12 to 20. What have you changed?',
          options: [
            { id: 'a', text: 'Only this one run of the page' },
            { id: 'b', text: 'The code in your file', feedback: 'The file is untouched. You still have to repair it in your editor.' },
            { id: 'c', text: 'The price for all visitors', feedback: 'Each visitor has a page of their own.' },
          ],
          correct: ['a'],
          explanation: 'It is a quick test of an idea. After loading the page again, the old value is back.',
        },
      ],
    },
  ],
  masteryRequires: ['who-sent-it', 'watch-quiz'],
};

/* ================================================================== */
/* devtools.smart-breakpoints                                           */
/* ================================================================== */

const STICKER = `<!DOCTYPE html>
<h1>Sticker shop</h1>
<button id="add">Add a sticker</button>
<button id="empty">Empty the basket</button>
<p id="basket">Basket: 0</p>
<script>
  const basket = document.querySelector("#basket");
  let count = 0;
  function show() {
    basket.textContent = "Basket: " + count;
  }
  document.querySelector("#add").addEventListener("click", () => {
    count = count + 1;
    show();
  });
  document.querySelector("#empty").addEventListener("click", () => {
    count = 0;
    basket.label.textContent = "Basket: empty";
  });
</script>`;
const stickerPage = (n: number) => 'Sticker shop\n[ Add a sticker ] [ Empty the basket ]\nBasket: ' + n;

const smartBreakpoints: Lesson = {
  estimatedMinutes: 45,
  objectives: [
    { id: 'o1', text: 'Write a condition, so that a breakpoint pauses only in the case you care about.' },
    { id: 'o2', text: 'Print values from a running page without changing its code.' },
    { id: 'o3', text: 'Pause at the moment of an error, with all values still there.' },
    { id: 'o4', text: 'Find the code that answers a click, or that changes a part of the page.' },
  ],
  newTerms: [
    { term: 'conditional breakpoint', plain: 'A breakpoint with a question. The script pauses only when the answer is true.', concept: 'conditional-breakpoint' },
    { term: 'logpoint', plain: 'A mark on a line that prints a message in the Console each time, and does not pause.' },
    { term: 'exception', plain: 'Another word for an error that stops the code. DevTools uses this word.' },
    { term: 'subtree', plain: 'An element with everything inside it.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A doorbell camera',
      intro: 'You want to know who takes your newspaper. You could stand at the window all day. Or you set a camera that wakes you up only when it matters.',
      pairs: [
        { icon: '🪟', everyday: 'Standing at the window, looking at everybody who passes', idea: 'A normal breakpoint in a busy line: it pauses every time' },
        { icon: '🎯', everyday: 'Ring only for people with a red hat', idea: 'A [[conditional breakpoint]]' },
        { icon: '📝', everyday: 'Let everybody pass, but write down the time', idea: 'A [[logpoint]]' },
        { icon: '🚨', everyday: 'Ring when a window breaks', idea: 'Pause on exceptions: stop at the moment of an error' },
        { icon: '📰', everyday: 'Ring when somebody touches the newspaper', idea: 'Break on: stop when this element changes' },
      ],
      limits: 'A camera keeps the recording. A breakpoint does not. It stops the moment itself, so you must look while the page is paused.',
    },
    {
      kind: 'text',
      heading: 'Why a normal breakpoint is not always enough',
      body: 'A line in a loop may run 500 times, and only one round is wrong. You do not want to press F8 499 times.\n\nAnd often you do not know the line at all. You only know **what** happens: "this text changes", "there is an error when I click". For these cases, DevTools can wait for the event instead of the line.',
    },
    {
      kind: 'code',
      heading: 'A shop with one fault',
      language: 'html',
      code: STICKER,
      caption: '"Add a sticker" works. "Empty the basket" does not: the number on the page stays as it was, and a red message appears in the Console.',
    },
    {
      kind: 'steps',
      heading: 'Pause only if something is true',
      steps: [
        { title: 'Right-click the line number', detail: 'In Sources, right-click 14 and choose **Add conditional breakpoint…**. A small box opens below the line.' },
        { title: 'Type a question', detail: 'Write something that is true or false, such as `count === 3`. You can use every name that the line itself can use.' },
        { title: 'Press Enter', detail: 'The mark is orange and has a question mark. The script pauses only when your question has the answer true.' },
        { title: 'Change it later', detail: 'Right-click the mark and choose **Edit breakpoint…**. To remove the mark, click it.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Three equals signs, please',
      body: '`count = 3` is not a question. It **puts** 3 into `count`, each time the line is reached. So it changes your page, and pauses every time. Write `count === 3`.\n\nAnd if a name in your condition is misspelled, there is no pause and no help. Does it never pause? Check the spelling first.',
    },
    {
      kind: 'text',
      heading: 'Print without touching the file',
      body: 'Right-click a line number and choose **Add logpoint…**. Type what you would write between the brackets of `console.log`, for example:\n\n`"count is", count`\n\nThe mark is pink and has two dots. Each time the line is reached, the message appears in the Console, and the page does not stop.\n\nA [[logpoint]] has two advantages over `console.log`. You need not edit, save and load again. And you cannot forget it in your file.',
    },
    {
      kind: 'devtools',
      heading: 'Five ways to wait for the right moment',
      intro: 'All five with the sticker shop. Each step begins with a freshly loaded page.',
      steps: [
        { panel: 'Sources', page: stickerPage(2), rows: lines(STICKER, 12, 15, { stops: [14], here: 14, values: { 14: 'pauses if count === 3' } }), side: { title: 'Scope', rows: rows('▼ Script\n    basket: p#basket\n    count: 3') }, note: '**Condition.** You clicked "Add a sticker" three times. The first two clicks went through. At the third one, `count` is 3, and the script pauses.' },
        { panel: 'Console', page: stickerPage(3), rows: [{ text: 'count is 1', at: 'practice.html:14' }, { text: 'count is 2', at: 'practice.html:14' }, { text: 'count is 3', at: 'practice.html:14' }], note: '**Logpoint** on line 14. Three clicks, three messages, no pause. The file has no `console.log` in it.' },
        { panel: 'Sources', page: stickerPage(0), rows: lines(STICKER, 16, 19, { here: 18 }), side: { title: 'Paused on exception', rows: [{ text: 'TypeError: Cannot set properties of undefined (setting \'textContent\')', tone: 'error' }] }, note: '**Exception.** You clicked "Empty the basket". The script pauses on the line that fails, **at the moment** it fails. Hold the mouse over `basket.label`: undefined. A paragraph has no `label`.' },
        { panel: 'Sources', page: stickerPage(0), rows: lines(STICKER, 12, 15, { here: 13 }), side: { title: 'Paused on event listener', rows: rows('▼ Mouse\n    ☑ click') }, note: '**Event.** You ticked "click" and then clicked "Add a sticker". The script pauses on the first line that answers the click. You did not need to know where it is.' },
        { panel: 'Elements', page: stickerPage(0), rows: [{ text: '<h1>Sticker shop</h1>' }, { text: '<button id="add">Add a sticker</button>' }, { text: '<button id="empty">Empty the basket</button>' }, { text: '<p id="basket">Basket: 0</p>', here: true }], side: { title: 'Break on', rows: rows('✓ subtree modifications\n  attribute modifications\n  node removal') }, note: '**Change.** Who changes this paragraph? In Elements, right-click it, choose **Break on**, then **subtree modifications**.' },
        { panel: 'Sources', page: 'Sticker shop\n[ Add a sticker ] [ Empty the basket ]', rows: lines(STICKER, 9, 15, { here: 10 }), side: { title: 'Call Stack', rows: rows('→ show              practice.html:10\n  (anonymous)       practice.html:14') }, note: 'Now a click on "Add a sticker" pauses in line 10: **this** line changes the text. The Call Stack says who asked for it: line 14.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Stop at the moment of an error',
      body: 'A red message tells you the line. But the values are gone by then. Would it not be good to stand there when it happens?\n\nOpen the part **Breakpoints** at the right side of Sources. Tick **Pause on uncaught exceptions**. [[exception|Exceptions]] are errors. "Uncaught" means that no `catch` takes care of them.\n\nNow make the error happen again. The script pauses on the line that fails, and Scope and the Call Stack are full.\n\nThe second box, **Pause on caught exceptions**, also stops for errors that your code handles by itself. Use it when a `catch` hides something from you.',
    },
    {
      kind: 'text',
      heading: 'Which code answers this click?',
      body: 'Further down on the right side is the part **Event listener breakpoints**. Open it, then open **Mouse**, and tick **click**. The next click on the page pauses in the first line of the function that answers it.\n\nThere are groups for the keyboard, for timers and for many others. Untick the box when you are done, or every click will pause.\n\nIf you land in a strange file, it belongs to a tool that the page uses. Press F8 to go on to the next function that listens.',
    },
    {
      kind: 'text',
      heading: 'Who changes this part of the page?',
      body: 'In Elements, right-click the element and choose **Break on**. There are three kinds:\n\n- **subtree modifications**: something **inside** it changes, such as its text. See [[subtree]].\n- **attribute modifications**: its class, its style or another attribute changes.\n- **node removal**: the element itself is taken away.\n\nThe list of these marks is in Sources, under **DOM breakpoints**. Untick one to switch it off.\n\nNew text often pauses twice in the same line. The old text is taken out first, and then the new one is put in.',
    },
    {
      kind: 'text',
      heading: 'Two more for your pocket',
      body: '- **Pause in a function by its name.** Type `debug(show)` in the Console. Each call of `show` now pauses in its first line. `undebug(show)` ends it.\n- **Never pause here.** A `debugger;` line or an error keeps stopping you, and you do not care about it? Right-click its line number and choose **Never pause here**.\n\nThere is also a part called **XHR/fetch breakpoints**. It pauses when the page asks another computer for data. Remember that it exists for the day you work with such requests.',
    },
    {
      kind: 'steps',
      heading: 'Try it in your own browser',
      steps: [
        { title: 'Wait for the third click', detail: 'Save the sticker page as `practice.html` and open it. In Sources, right-click the number 14, choose **Add conditional breakpoint…**, type `count === 3` and press Enter. Click "Add a sticker" three times.' },
        { title: 'Print instead', detail: 'Press F8, and click the orange mark away. Right-click 14 again, choose **Add logpoint…** and type `"count is", count`. Click the button a few times, and read the Console.' },
        { title: 'Catch the error', detail: 'In **Breakpoints**, tick **Pause on uncaught exceptions**. Click "Empty the basket". You pause on line 18. Hold the mouse over `basket`, then over `label`. Press F8, and untick the box.' },
        { title: 'Catch the change', detail: 'In Elements, right-click `<p id="basket">`, choose **Break on**, then **subtree modifications**. Click "Add a sticker". Read the Call Stack. Press F8 until the page runs again.' },
        { title: 'Repair the page', detail: 'In your editor, replace line 18 with `show();`. Save, and load the page again. Both buttons work.' },
      ],
    },
    {
      kind: 'summary',
      points: [
        'Right-click a line number for a breakpoint with a condition, or for a logpoint.',
        'A condition is a question with `===`, never with a single equals sign.',
        'Pause on uncaught exceptions stops at the error, while all values are still there.',
        'Event listener breakpoints find the code that answers a click.',
        'Break on, in Elements, finds the code that changes a part of the page.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Pressing F8 fifty times to reach the interesting round.', why: 'You press it once too often, run past it, and start again.', fix: 'Write a condition that is true only in that round, such as `item.name === "Cake"`.' },
    { mistake: 'Writing one equals sign in a condition.', why: 'It changes the value, so the page behaves differently from before. You now hunt a fault that you made yourself.', fix: 'Use `===` to compare.' },
    { mistake: 'Forgetting to untick "click" in the event listener breakpoints.', why: 'From then on every click pauses, and the page seems broken.', fix: 'Look at the yellow label on the right side. "Paused on event listener" tells you which box to untick.' },
    { mistake: 'Ticking "Pause on caught exceptions" all the time.', why: 'Many pages catch errors on purpose. You stop at things that are no problem.', fix: 'Normally tick only the first box, for uncaught exceptions.' },
  ],
  realWorld: [
    'In a list with thousands of orders, one has no address. The condition `order.address === undefined` stops at exactly that one.',
    'Logpoints are handy on a site whose files you cannot change. You still get your messages.',
    'When something on a page vanishes for no visible reason, Break on with node removal usually finds the guilty line in a minute.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'write-conditions',
      title: 'Write the Conditions',
      brief: 'Each function here plays a conditional breakpoint. It gets one order, and gives back true when the page should pause. This is a small model: in DevTools you type only the part after return.',
      difficulty: 2,
      xp: 80,
      hints: [
        'Look at the example. Only the part after `return` changes. For job 1 it is `order.total < 0`.',
        'A property that is missing has the value undefined: `order.address === undefined`.',
        '`typeof order.total` gives "string" when the total is text. So job 3 is `typeof order.total === "string"`.',
      ],
      starterCode: '// Example: pause only at the order of Ada.\nfunction pauseForAda(order) {\n  return order.name === "Ada";\n}\n\n// 1. Pause only when the total is below 0.\nfunction pauseBelowZero(order) {\n  return false;\n}\n\n// 2. Pause only when the order has no address (it is undefined).\nfunction pauseWithoutAddress(order) {\n  return false;\n}\n\n// 3. Pause only when the total is text instead of a number.\nfunction pauseForText(order) {\n  return false;\n}\n\n// A few orders to try it with.\nconst orders = [\n  { name: "Ada", total: 20, address: "Mill Road 9" },\n  { name: "Ben", total: -5, address: "Lake Street 2" },\n  { name: "Cem", total: 12 },\n  { name: "Dora", total: "31", address: "Park Lane 4" },\n];\nfor (const order of orders) {\n  if (pauseForAda(order)) console.log("Ada: paused at", order.name);\n  if (pauseBelowZero(order)) console.log("1: paused at", order.name);\n  if (pauseWithoutAddress(order)) console.log("2: paused at", order.name);\n  if (pauseForText(order)) console.log("3: paused at", order.name);\n}\n',
      solution: '// Example: pause only at the order of Ada.\nfunction pauseForAda(order) {\n  return order.name === "Ada";\n}\n\n// 1. Pause only when the total is below 0.\nfunction pauseBelowZero(order) {\n  return order.total < 0;\n}\n\n// 2. Pause only when the order has no address (it is undefined).\nfunction pauseWithoutAddress(order) {\n  return order.address === undefined;\n}\n\n// 3. Pause only when the total is text instead of a number.\nfunction pauseForText(order) {\n  return typeof order.total === "string";\n}\n\n// A few orders to try it with.\nconst orders = [\n  { name: "Ada", total: 20, address: "Mill Road 9" },\n  { name: "Ben", total: -5, address: "Lake Street 2" },\n  { name: "Cem", total: 12 },\n  { name: "Dora", total: "31", address: "Park Lane 4" },\n];\nfor (const order of orders) {\n  if (pauseForAda(order)) console.log("Ada: paused at", order.name);\n  if (pauseBelowZero(order)) console.log("1: paused at", order.name);\n  if (pauseWithoutAddress(order)) console.log("2: paused at", order.name);\n  if (pauseForText(order)) console.log("3: paused at", order.name);\n}\n',
      tests: [
        givesBack('below', 'pauseBelowZero({ name: "Ben", total: -5, address: "Lake Street 2" })', true, 'Job 1 pauses at a total of -5'),
        givesBack('zero', 'pauseBelowZero({ name: "Eva", total: 0, address: "Hill 1" })', false, 'Job 1 does not pause at a total of 0'),
        givesBack('missing', 'pauseWithoutAddress({ name: "Cem", total: 12 })', true, 'Job 2 pauses at an order without an address'),
        givesBack('present', 'pauseWithoutAddress({ name: "Ada", total: 20, address: "Mill Road 9" })', false, 'Job 2 does not pause at an order with an address'),
        givesBack('text', 'pauseForText({ name: "Dora", total: "31", address: "Park Lane 4" })', true, 'Job 3 pauses at the total "31" in quotes'),
        givesBack('number', 'pauseForText({ name: "Ada", total: 31, address: "Mill Road 9" })', false, 'Job 3 does not pause at the total 31 without quotes'),
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'page',
      id: 'who-changed-it',
      title: 'Who Changed the Total?',
      brief: 'One click should show "Total: 4". Instead the total turns into "Free postage". A friend used two smart breakpoints, and left notes at the top of the script. Use them to repair the page.',
      difficulty: 3,
      xp: 150,
      hints: [
        'The notes say that `showNote` changes the total. It should write into `note`, not into `total`.',
        'The logpoints say that `boxes` jumps from 1 to 3 in the line with `if`. One equals sign puts 3 into `boxes`.',
        'The note belongs to 3 boxes **or more**. So write `if (boxes >= 3) {` and inside it `note.textContent = "Free postage";`.',
      ],
      starter: {
        html: '<h1>Tea shop</h1>\n<button id="add">Add a box</button>\n<p id="total">Total: 0</p>\n<p id="note"></p>\n',
        js: '// Notes from DevTools, after ONE click on the button:\n//\n//   Break on, for #total: paused in showTotal, and then again in showNote.\n//   Logpoint before the if in showNote:  boxes is 1\n//   Logpoint inside the if:              boxes is 3\n//\n// What the page should do:\n//   1. Each box costs 4. Three boxes: "Total: 12".\n//   2. From 3 boxes on, #note says "Free postage". Before that it is empty.\n\nconst total = document.querySelector("#total");\nconst note = document.querySelector("#note");\nlet boxes = 0;\n\nfunction showTotal() {\n  total.textContent = "Total: " + boxes * 4;\n}\n\nfunction showNote() {\n  if (boxes = 3) {\n    total.textContent = "Free postage";\n  }\n}\n\ndocument.querySelector("#add").addEventListener("click", () => {\n  boxes = boxes + 1;\n  showTotal();\n  showNote();\n});\n',
      },
      solution: {
        html: '<h1>Tea shop</h1>\n<button id="add">Add a box</button>\n<p id="total">Total: 0</p>\n<p id="note"></p>\n',
        js: '// 1. Each box costs 4. Three boxes: "Total: 12".\n// 2. From 3 boxes on, #note says "Free postage". Before that it is empty.\n\nconst total = document.querySelector("#total");\nconst note = document.querySelector("#note");\nlet boxes = 0;\n\nfunction showTotal() {\n  total.textContent = "Total: " + boxes * 4;\n}\n\nfunction showNote() {\n  if (boxes >= 3) {\n    note.textContent = "Free postage";\n  }\n}\n\ndocument.querySelector("#add").addEventListener("click", () => {\n  boxes = boxes + 1;\n  showTotal();\n  showNote();\n});\n',
      },
      tests: [
        { id: 'one', description: 'After one click the total is "Total: 4", and there is no note', assert: '(() => { $t.click("#add"); const got = $t.text("#total"); if (got !== "Total: 4") throw new Error("After one click the total says: " + got); const n = $t.text("#note"); if (n !== "") throw new Error("After one click there is already a note: " + n); return true; })()' },
        { id: 'three', description: 'After three clicks the total is "Total: 12", and the note says "Free postage"', assert: '(() => { $t.click("#add"); $t.click("#add"); const got = $t.text("#total"); if (got !== "Total: 12") throw new Error("After three clicks the total says: " + got); const n = $t.text("#note"); if (n !== "Free postage") throw new Error(n ? "After three clicks the note says: " + n : "After three clicks the note is still empty."); return true; })()' },
        { id: 'four', description: 'After four clicks the total is "Total: 16", and the note is still there', assert: '(() => { $t.click("#add"); const got = $t.text("#total"); if (got !== "Total: 16") throw new Error("After four clicks the total says: " + got); const n = $t.text("#note"); if (n !== "Free postage") throw new Error("After four clicks the note says: " + (n || "nothing")); return true; })()' },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'match',
      id: 'right-trap',
      title: 'Set the Right Trap',
      brief: 'Match each problem with the breakpoint that catches it.',
      difficulty: 2,
      xp: 80,
      hints: ['Do you know the line? Then right-click its number.', 'Do you only know what happens? Then wait for the error, the click or the change.'],
      targets: [
        { id: 'condition', label: 'Conditional breakpoint' },
        { id: 'log', label: 'Logpoint' },
        { id: 'exception', label: 'Pause on uncaught exceptions' },
        { id: 'event', label: 'Event listener breakpoint' },
        { id: 'change', label: 'Break on, in Elements' },
      ],
      cards: [
        { id: 'c1', label: 'Line 20 runs 800 times. Only the order number 417 is wrong', targetId: 'condition', wrongFeedback: 'You know the line, and you can describe the one round you want.' },
        { id: 'c2', label: 'I want a list of all values of count, and the page must not stop', targetId: 'log', wrongFeedback: 'Printing without a pause, and without editing the file: which mark does that?' },
        { id: 'c3', label: 'There is a red error, and I want to see the values at that moment', targetId: 'exception', wrongFeedback: 'Error and exception mean the same. Let the script stop when one happens.' },
        { id: 'c4', label: 'I press a button on a strange page. Which code answers?', targetId: 'event', wrongFeedback: 'You do not know the line, but you know the event: a click.' },
        { id: 'c5', label: 'Something gives my heading another class. Who?', targetId: 'change', wrongFeedback: 'You want to catch a change of one element. Start at that element.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'smart-quiz',
      title: 'Waiting for the Right Moment',
      brief: 'Choose the breakpoint that saves you the most work.',
      difficulty: 3,
      xp: 110,
      passThreshold: 0.8,
      hints: ['A condition must ask, not change.', 'Break on watches an element. Event listener breakpoints watch the mouse and the keyboard.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'The line runs for 300 guests. You want to pause only at the guest called "Lee". What do you type as the condition?',
          options: [
            { id: 'a', text: 'guest.name === "Lee"' },
            { id: 'b', text: 'guest.name = "Lee"', feedback: 'One equals sign gives every guest the name Lee, and pauses each time.' },
            { id: 'c', text: 'Lee', feedback: 'Without quotes, Lee is a name that does not exist. The script would never pause.' },
          ],
          correct: ['a'],
          explanation: 'The condition is a question. It is true for one guest only.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'What is the difference between a logpoint and a breakpoint?',
          options: [
            { id: 'a', text: 'A logpoint prints and lets the page run on' },
            { id: 'b', text: 'A logpoint writes console.log into your file', feedback: 'Your file stays untouched. The mark lives only in DevTools.' },
            { id: 'c', text: 'A logpoint pauses for a second', feedback: 'It does not pause at all.' },
          ],
          correct: ['a'],
          explanation: 'It is `console.log` without editing the file. The page never stops.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading',
          prompt: 'This error appears after a click. You want to see what `cart` holds at that moment. What is the quickest way?',
          code: 'Uncaught TypeError: Cannot read properties of undefined (reading \'price\')   shop.js:88',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: 'Tick "Pause on uncaught exceptions" and click again' },
            { id: 'b', text: 'Type cart into the Console afterwards', feedback: 'By then the function has ended. Its names are gone, or hold something else.' },
            { id: 'c', text: 'Tick "click" in the event listener breakpoints and step', feedback: 'That works, but you may have to walk a long way until line 88.' },
          ],
          correct: ['a'],
          explanation: 'The script stops on the line that fails, before anything is thrown away.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'A banner disappears from the page after a few seconds. You have no idea which script does it. What do you use?',
          options: [
            { id: 'a', text: 'Break on, with node removal, on the banner' },
            { id: 'b', text: 'A logpoint', feedback: 'For a logpoint you need to know the line.' },
            { id: 'c', text: 'Break on, with attribute modifications, on the heading', feedback: 'You must watch the banner itself, and it is taken away, not changed.' },
          ],
          correct: ['a'],
          explanation: 'The script pauses on the line that takes the banner away. The Call Stack shows who asked for it. If nothing pauses, the banner may only be hidden: try attribute modifications.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'Every click on the page pauses, and the label says "Paused on event listener". What do you do?',
          options: [
            { id: 'a', text: 'Untick "click" in the event listener breakpoints' },
            { id: 'b', text: 'Load the page again', feedback: 'The box stays ticked. The next click pauses again.' },
            { id: 'c', text: 'Remove all listeners from the code', feedback: 'The code is fine. It is a setting in DevTools.' },
          ],
          correct: ['a'],
          explanation: 'The label names the reason for the pause. The box is under Mouse.',
        },
      ],
    },
  ],
  masteryRequires: ['who-changed-it', 'smart-quiz'],
};

/* ================================================================== */
/* devtools.source-maps                                                 */
/* ================================================================== */

/** The learner's own file. It is packed into BILL_MAP, so both must change together. */
const BILL = `// The price of every dish.
const prices = { soup: 6, cake: 4 };

function priceOf(dish) {
  const price = prices[dish];
  return price.toFixed(2);
}

console.log("Soup:", priceOf("soup"));
console.log("Pie:", priceOf("pie"));`;
const BILL_SQUEEZED = 'const o={soup:6,cake:4};function c(c){const e=o[c];return e.toFixed(2)}console.log("Soup:",c("soup"));console.log("Pie:",c("pie"));';
/** A real source map for the script of the practice page (made by hand, checked in Chrome): bill.js and its positions. */
const BILL_MAP = 'data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbImJpbGwuanMiXSwic291cmNlc0NvbnRlbnQiOlsiLy8gVGhlIHByaWNlIG9mIGV2ZXJ5IGRpc2guXG5jb25zdCBwcmljZXMgPSB7IHNvdXA6IDYsIGNha2U6IDQgfTtcblxuZnVuY3Rpb24gcHJpY2VPZihkaXNoKSB7XG4gIGNvbnN0IHByaWNlID0gcHJpY2VzW2Rpc2hdO1xuICByZXR1cm4gcHJpY2UudG9GaXhlZCgyKTtcbn1cblxuY29uc29sZS5sb2coXCJTb3VwOlwiLCBwcmljZU9mKFwic291cFwiKSk7XG5jb25zb2xlLmxvZyhcIlBpZTpcIiwgcHJpY2VPZihcInBpZVwiKSk7XG4iXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6IjtBQUNBLHdCQUVBLGNBQ0UsYUFDQSxPQUFPLGFBR1Qsb0JBQXFCLFdBQ3JCLG1CQUFvQiJ9';
const squeezedPage = (extra = '') => `<!DOCTYPE html>\n<h1>Lunch menu</h1>\n<script>\n${BILL_SQUEEZED}\n${extra}</script>`;
const BILL_PRETTY: DevtoolsRow[] = [
  { line: 4, text: 'const o = {' },
  { text: '    soup: 6,' },
  { text: '    cake: 4' },
  { text: '};' },
  { text: 'function c(c) {' },
  { text: '    const e = o[c];' },
  { text: '    return e.toFixed(2)', here: true },
  { text: '}' },
  { text: 'console.log("Soup:", c("soup"));' },
  { text: 'console.log("Pie:", c("pie"));' },
];

const sourceMaps: Lesson = {
  estimatedMinutes: 40,
  objectives: [
    { id: 'o1', text: 'Explain why the code of a finished site often looks unreadable.' },
    { id: 'o2', text: 'Make squeezed code readable again with one button, and say what that cannot bring back.' },
    { id: 'o3', text: 'Explain what a source map does, and find your own files in Sources.' },
    { id: 'o4', text: 'Find out why a source map is missing or does not fit.' },
  ],
  newTerms: [
    { term: 'build tool', plain: 'A program that turns the files you write into the files that visitors get.', concept: 'build-tools' },
    { term: 'minified', plain: 'Squeezed: spaces, line ends and comments are gone, and names are as short as possible. The code still does the same.' },
    { term: 'pretty print', plain: 'To put the line ends and spaces back into squeezed code. The button shows two curly brackets: { }.' },
    { term: 'source map', plain: 'A file that says, for each place in the squeezed code, where it was in your own file.' },
    { term: 'column', plain: 'How far from the left a place is. 4:61 means line 4, character 61.' },
    { term: 'deployed', plain: 'Put online, for everybody to use.', concept: 'deployment' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A suitcase and its packing list',
      intro: 'For a flight, you roll up your clothes, press out the air and push everything into one suitcase. It takes little room. But now try to find your blue socks.',
      pairs: [
        { icon: '👕', everyday: 'Your cupboard, with everything in its place', idea: 'The files that you write' },
        { icon: '🧳', everyday: 'The full suitcase', idea: 'The [[minified]] file that visitors load' },
        { icon: '🛏️', everyday: 'Spreading everything out on the bed', idea: '[[pretty print|Pretty print]]: easier to see, but not sorted as at home' },
        { icon: '📋', everyday: 'A list: "blue socks: second drawer"', idea: 'A [[source map]]: each place in the squeezed file, and where it came from' },
      ],
      limits: 'You unpack a suitcase to use your clothes. The browser never unpacks. It always runs the squeezed file. The list only helps **you** to read it.',
    },
    {
      kind: 'text',
      heading: 'Why code gets squeezed',
      body: 'You write code for people: clear names, spaces, comments, many small files. The browser needs none of that. And each letter has to travel to every visitor.\n\nSo before a site goes online, a [[build tool]] makes a second version. It joins many modules into a few files, and squeezes them. The result is called [[minified]]. Such files often have "min" in their name, such as `app.min.js`.\n\nThe page loads faster. But an error message now points into one endless line.',
    },
    {
      kind: 'code',
      heading: 'Before: the file you write',
      language: 'js',
      code: BILL,
      caption: 'This is `bill.js`. Ten lines, and you can read them. There is no pie in the list, so the last line stops with an error.',
    },
    {
      kind: 'code',
      heading: 'After: the same code, squeezed',
      language: 'js',
      code: BILL_SQUEEZED,
      caption: 'The comment and the line ends are gone. `prices` is now `o`, and `priceOf` is `c`. Names of properties, such as `soup`, stay. So do texts in quotes.',
    },
    {
      kind: 'pipeline',
      heading: 'From your files to the suitcase, and back',
      intro: 'This is what the build tool does, and what DevTools does with it.',
      stages: [
        { name: 'You write', detail: 'Clear names, comments and one file for each job.', view: 'prices.js   bill.js   menu.js' },
        { name: 'Join', detail: 'The tool follows every `import`, and puts the modules into one file.', view: 'app.js' },
        { name: 'Squeeze', detail: 'Spaces and comments go, long names become short.', view: 'app.min.js\nconst o={soup:6,cake:4};function c(c){...' },
        { name: 'Write the list', detail: 'While squeezing, the tool notes where each piece came from. That is the source map.', view: 'app.min.js.map\nline 1, column 52  ->  bill.js, line 6' },
        { name: 'Read it again', detail: 'The browser runs the squeezed file. DevTools reads the map, and shows you your own file.', view: 'Error in  app.min.js:1:61\nyou see   bill.js:6' },
      ],
    },
    {
      kind: 'code',
      heading: 'Practice page 1: squeezed, without a map',
      language: 'html',
      code: squeezedPage(),
      caption: 'The script is the squeezed line from above.',
    },
    {
      kind: 'code',
      heading: 'Practice page 2: the same, with a map',
      language: 'html',
      code: squeezedPage(`//# sourceMappingURL=${BILL_MAP}\n`),
      caption: 'Only one line is new. It says where the map is. Normally that is the name of a file, such as `app.min.js.map`. Here the whole map is packed into the line itself, so you need only one file.',
    },
    {
      kind: 'devtools',
      heading: 'One error, seen three ways',
      intro: 'First page 1, then page 2. The browser runs exactly the same code in both.',
      steps: [
        { panel: 'Console', page: 'Lunch menu', rows: [{ text: 'Soup: 6.00', at: 'squeezed.html:4' }, { text: 'Uncaught TypeError: Cannot read properties of undefined (reading \'toFixed\')\n    at c (squeezed.html:4:61)\n    at squeezed.html:4:122', tone: 'error', at: 'squeezed.html:4' }], note: '**Without a map.** All places are in line 4, because there is only one line. The second number, the [[column]], tells them apart: 61 and 122. And what is `c`?' },
        { panel: 'Sources', page: 'Lunch menu', rows: [{ line: 4, text: BILL_SQUEEZED, here: true }], side: { title: 'Bottom left of the code', rows: [{ text: '{ }   Pretty print', here: true }] }, note: 'You click the place. Everything is in one line, and a breakpoint on it would pause at the very beginning. Now click the two curly brackets below the code.' },
        { panel: 'Sources', page: 'Lunch menu', rows: BILL_PRETTY, side: { title: 'Bottom left of the code', rows: [{ text: '{ }   Pretty print is on', tone: 'good' }] }, note: '**Pretty print.** The lines are back, and you can set a breakpoint on each. But the names `o`, `c` and `e` tell you nothing. Nobody can guess the old names.' },
        { panel: 'Console', page: 'Lunch menu', rows: [{ text: 'Soup: 6.00', at: 'bill.js:9' }, { text: 'Uncaught TypeError: Cannot read properties of undefined (reading \'toFixed\')\n    at c (bill.js:6:10)\n    at bill.js:10:21', tone: 'error', at: 'bill.js:6' }], note: '**With a map.** The same error on page 2. Now it says `bill.js:6`, the line in your own file. The page never loaded a file with that name. DevTools read it from the map. Only `c` keeps its short name, because this small map holds places, not names. Real maps often hold both.' },
        { panel: 'Sources', page: 'Lunch menu', rows: lines(BILL, 1, 10, { here: 6 }), side: { title: 'Page', rows: rows('▼ file://\n    mapped.html\n    bill.js') }, note: 'You click it, and there is your file, with its comment and its real names. You can set breakpoints here and step. At the bottom it says "From mapped.html": that is where the squeezed code lives.' },
      ],
    },
    {
      kind: 'text',
      heading: 'What pretty print can do, and what not',
      body: '[[pretty print|Pretty print]] works on every site, also on those that are not yours. Chrome even does it by itself for many squeezed files. The dash in place of a line number means: this still belongs to the line above.\n\nIt brings back lines and spaces. It **cannot** bring back names and comments, because they are not in the file any more.\n\nTwo things help you to find your way in squeezed code. Names of properties survive, and so do texts. Search for a text that you see on the page, with Ctrl+F (Mac: Cmd+F).',
    },
    {
      kind: 'text',
      heading: 'How DevTools finds the map',
      body: 'The last line of a squeezed file can look like this:\n\n`//# sourceMappingURL=app.min.js.map`\n\nFor the browser it is a comment. DevTools reads it, and loads the map from there. This happens only while DevTools is open. Visitors do not load the map, so it costs them nothing.\n\nYou do not write this line yourself. The build tool does, if you switch source maps on in its settings. Look for the words "source map" in its guide.',
    },
    {
      kind: 'text',
      heading: 'Where are my files?',
      body: 'In Sources, the list on the left shows **both**: the squeezed file, and your own files from the map.\n\nIs the list too long? Click the three dots above it, and choose **Group by authored/deployed**. "Authored" means written by you. "Deployed" means what the visitors get.\n\nOften the quickest way is the keyboard. Press Ctrl+P (Mac: Cmd+P), type a part of the file name, and press Enter.',
    },
    {
      kind: 'steps',
      heading: 'The map does not work: what to check',
      steps: [
        { title: 'Is the setting on?', detail: 'Press F1 in DevTools. Under **Preferences**, in the part **Sources**, the box **JavaScript source maps** must be ticked.' },
        { title: 'Does the squeezed file name a map?', detail: 'Open it and go to its last line. Is there no `sourceMappingURL`? Then the build tool made no map.' },
        { title: 'Did the map arrive?', detail: 'The Console may say "DevTools failed to load source map", with an address. Then the line is there, but the map file is missing at that address.' },
        { title: 'Does it fit?', detail: 'Does DevTools mark an empty line or a comment as the place of an error? Then the map is older than the code. Build the site again, and put **both** files online.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'insight',
      title: '"Failed to load source map" is not your bug',
      body: 'This message is yellow, and harmless. The page works in the same way without the map. Only you, in DevTools, see less.\n\nIt often comes from a [[build tool]] or an extension of other people. When you hunt for a fault in your page, read past it, and look for the red messages.',
    },
    {
      kind: 'steps',
      heading: 'Try it in your own browser',
      steps: [
        { title: 'Save both pages', detail: 'Save page 1 as `squeezed.html` and page 2 as `mapped.html`. Use the Copy buttons: the long line in page 2 must stay complete.' },
        { title: 'Open the squeezed one', detail: 'Press F12 and read the Console. Every place is in line 4. Click `squeezed.html:4` at the right.' },
        { title: 'Unfold it', detail: 'At the bottom left of the code, click `{ }`. If the brackets are blue already, it is switched on. Now you see ten short lines.' },
        { title: 'Open the one with a map', detail: 'Open `mapped.html` and press F12. The Console says `bill.js:6`. Click it, and read the real names.' },
        { title: 'Pause in your own file', detail: 'Set a breakpoint on line 5 of `bill.js`, and press F5 (Mac: Cmd+R). Press F8 once, to get to the pie, then F10. In Scope you find `c: "pie"` and `e: undefined`. So there is no price for pie.' },
        { title: 'Look at a real site', detail: 'Open any big site, press F12, go to Sources, and open one of its files. Is it squeezed? Look at its last line. Does it name a map?' },
      ],
    },
    {
      kind: 'summary',
      points: [
        'Finished sites load squeezed code: one long line with short names. It does the same as your own code.',
        'The two curly brackets below the code bring back lines and spaces, but not names.',
        'A source map tells DevTools where each piece came from. So you see your own file and line.',
        'Without a map, look at the column: 1:2041 means line 1, character 2041.',
        'A message that a source map could not be loaded does not harm the page.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Repairing the squeezed file.', why: 'The build tool writes it again the next time, and your repair is gone.', fix: 'Repair your own file, and let the tool build the site again.' },
    { mistake: 'Hunting for "DevTools failed to load source map" as if it were the fault.', why: 'It only tells you that a helper for DevTools is missing. Your page does not use it.', fix: 'Look for the red message that belongs to your code.' },
    { mistake: 'Believing that squeezed code is secret.', why: 'Everybody can load it and unfold it with one click. Texts and addresses are readable at once.', fix: 'Never write a password or a secret key into the code of a page, squeezed or not.' },
    { mistake: 'Putting the new code online, but not the new map.', why: 'The old map points to wrong lines. That is worse than no map.', fix: 'Always put the two files online together.' },
  ],
  realWorld: [
    'Almost every big site loads squeezed code. With source maps, its makers can still read their errors.',
    'Some people write in other languages that a tool translates to JavaScript. Source maps lead them back to the file they really wrote.',
    'Some companies keep their maps private. They use them only at work, and do not put them online.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'unsqueeze',
      title: 'Give the Names Back',
      brief: 'Three functions have been squeezed. Nobody can restore the old names, but you can read what the code does. Write it again with the names given in the comments.',
      difficulty: 1,
      xp: 60,
      hints: [
        'Begin with the second letters: in `function a(t,n){return t*n}` the first value is `t` and the second `n`. In your version they are called `price` and `count`.',
        'Job 1 is one line: `return price * count;`. Now replace the letters of the second function in the same way: `e` is `price`.',
        'Job 3: `t` is `name` and `n` is `isMember`. So: `if (isMember) { return "Welcome back, " + name; }` and below it `return "Hello, " + name;`.',
      ],
      starterCode: '// 1. Squeezed:  function a(t,n){return t*n}\nfunction cost(price, count) {\n  return 0;\n}\n\n// 2. Squeezed:  function r(e){return e-e*.1}      (.1 is the same as 0.1)\nfunction withDiscount(price) {\n  return 0;\n}\n\n// 3. Squeezed:  function u(t,n){if(n)return"Welcome back, "+t;return"Hello, "+t}\nfunction greeting(name, isMember) {\n  return "";\n}\n\nconsole.log(cost(4, 3));\nconsole.log(withDiscount(50));\nconsole.log(greeting("Ada", true));\n',
      solution: '// 1. Two values, multiplied\nfunction cost(price, count) {\n  return price * count;\n}\n\n// 2. The price minus ten percent of it\nfunction withDiscount(price) {\n  return price - price * 0.1;\n}\n\n// 3. Another greeting for members\nfunction greeting(name, isMember) {\n  if (isMember) {\n    return "Welcome back, " + name;\n  }\n  return "Hello, " + name;\n}\n\nconsole.log(cost(4, 3));\nconsole.log(withDiscount(50));\nconsole.log(greeting("Ada", true));\n',
      tests: [
        givesBack('cost', 'cost(4, 3)', 12),
        givesBack('discount', 'withDiscount(50)', 45),
        givesBack('member', 'greeting("Ada", true)', 'Welcome back, Ada'),
        givesBack('guest', 'greeting("Ben", false)', 'Hello, Ben'),
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'read-the-map',
      title: 'Be the Source Map',
      brief: 'DevTools gets "column 61" and has to answer "bill.js, line 6". Write the function that looks it up. The list is a small model: a real map is packed much more tightly, but works like this.',
      difficulty: 3,
      xp: 130,
      hints: [
        'Each entry says: "from this column on, the code comes from this line". Column 61 lies after 52 and before 72. So the entry with 52 is the right one.',
        'Go through the list with `for (const entry of map)`. If `entry.column <= column`, this entry may be the one. Remember its line.',
        'A later entry that also fits replaces the earlier one. Inside the loop: `if (entry.column <= column) { line = entry.line; }`. After the loop: `return line;`.',
      ],
      starterCode: '// From which column of the squeezed line on does which line of bill.js begin?\nconst map = [\n  { column: 1, line: 2 },     // const o={soup:6,cake:4};\n  { column: 25, line: 4 },    // function c(c){\n  { column: 39, line: 5 },    // const e=o[c];\n  { column: 52, line: 6 },    // return e.toFixed(2)}\n  { column: 72, line: 9 },    // console.log("Soup:",c("soup"));\n  { column: 103, line: 10 },  // console.log("Pie:",c("pie"));\n];\n\nfunction originalLine(column) {\n  let line = 0;\n  // 1. Go through the map.\n  // 2. Does an entry begin at this column, or before it?\n  //    Then remember its line.\n\n  // 3. The last line you remembered is the answer.\n  return line;\n}\n\nconsole.log("4:61  -> bill.js:" + originalLine(61));\nconsole.log("4:122 -> bill.js:" + originalLine(122));\n',
      solution: '// From which column of the squeezed line on does which line of bill.js begin?\nconst map = [\n  { column: 1, line: 2 },     // const o={soup:6,cake:4};\n  { column: 25, line: 4 },    // function c(c){\n  { column: 39, line: 5 },    // const e=o[c];\n  { column: 52, line: 6 },    // return e.toFixed(2)}\n  { column: 72, line: 9 },    // console.log("Soup:",c("soup"));\n  { column: 103, line: 10 },  // console.log("Pie:",c("pie"));\n];\n\nfunction originalLine(column) {\n  let line = 0;\n  for (const entry of map) {\n    if (entry.column <= column) {\n      line = entry.line;\n    }\n  }\n  return line;\n}\n\nconsole.log("4:61  -> bill.js:" + originalLine(61));\nconsole.log("4:122 -> bill.js:" + originalLine(122));\n',
      tests: [
        givesBack('error', 'originalLine(61)', 6, 'Column 61 comes from line 6'),
        givesBack('caller', 'originalLine(122)', 10, 'Column 122 comes from line 10'),
        givesBack('exact', 'originalLine(25)', 4, 'Column 25 is exactly where line 4 begins'),
        givesBack('first', 'originalLine(1)', 2, 'Column 1 comes from line 2'),
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'debug',
      id: 'error-in-line-one',
      title: 'Error in Line 1, Column 2041',
      brief: 'A finished shop stops with an error. You get the Console twice: as the customer sees it, and with the source map. Use the second one to repair your own file.',
      difficulty: 2,
      xp: 120,
      hints: [
        'Without the map you have only `app.min.js:1:2041`. With the map it is `delivery.js:4`. Go to that line of the code.',
        'Line 4 reads `.price` from `zones[zone]`. Which zone does the order of the customer have? None: she collects it herself.',
        'Collecting is free. At the beginning of `deliveryPrice` write `if (zone === undefined) { return 0; }`.',
      ],
      ticket: {
        title: 'I cannot order if I collect it myself',
        reporter: 'Nadia, customer',
        body: 'I want to fetch my order from the shop, so I chose no delivery zone. Then the total stays empty. With a zone it works. Collecting should cost nothing extra.',
        severity: 'high',
      },
      evidence: [
        { label: 'Console without a source map', content: '✕ Uncaught TypeError: Cannot read properties of undefined (reading \'price\')   app.min.js:1\n    at r (app.min.js:1:2041)\n    at i (app.min.js:1:2097)' },
        { label: 'Console with the source map', content: '✕ Uncaught TypeError: Cannot read properties of undefined (reading \'price\')   delivery.js:4\n    at r (delivery.js:4:22)\n    at i (delivery.js:7:24)' },
        { label: 'The order of the customer', content: '{ goods: 20 }\n\nAn order with delivery looks like this:\n{ goods: 20, zone: "near" }' },
      ],
      buggyCode: 'const zones = { near: { price: 3 }, far: { price: 8 } };\n\nfunction deliveryPrice(zone) {\n  return zones[zone].price;\n}\nfunction orderTotal(order) {\n  return order.goods + deliveryPrice(order.zone);\n}\n\nconsole.log("Near:", orderTotal({ goods: 20, zone: "near" }));\nconsole.log("Collected:", orderTotal({ goods: 20 }));\n',
      solution: 'const zones = { near: { price: 3 }, far: { price: 8 } };\n\nfunction deliveryPrice(zone) {\n  if (zone === undefined) {\n    return 0;   // collected in the shop\n  }\n  return zones[zone].price;\n}\nfunction orderTotal(order) {\n  return order.goods + deliveryPrice(order.zone);\n}\n\nconsole.log("Near:", orderTotal({ goods: 20, zone: "near" }));\nconsole.log("Collected:", orderTotal({ goods: 20 }));\n',
      tests: [
        printsLine('near-line', 1, 'Near: 23'),
        printsLine('collected-line', 2, 'Collected: 20'),
        givesBack('far', 'orderTotal({ goods: 10, zone: "far" })', 18, 'An order for 10 in the far zone costs 18'),
        givesBack('collected', 'orderTotal({ goods: 35 })', 35, 'A collected order for 35 costs 35'),
      ],
      rootCause: 'Without a zone, `zones[zone]` is undefined, and undefined has no `price`. The squeezed message said the same, but pointed to character 2041 of one long line. The source map turned that into `delivery.js:4`. You repair your own file, and then the site is built again.',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'source-maps-quiz',
      title: 'Squeezed and Unfolded',
      brief: 'Show that you can find your way in the code of a finished site.',
      difficulty: 2,
      xp: 100,
      passThreshold: 0.8,
      hints: ['What is in the squeezed file, and what is not?', 'The map is for you. The visitor does not need it.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'concept',
          prompt: 'You click the two curly brackets below a squeezed file. What do you get back?',
          options: [
            { id: 'a', text: 'Lines and spaces' },
            { id: 'b', text: 'Lines, spaces and the old names', feedback: 'The old names are not in the file any more. Only a source map knows them.' },
            { id: 'c', text: 'The comments', feedback: 'They were thrown away when the code was squeezed.' },
          ],
          correct: ['a'],
          explanation: 'Pretty print only changes how the code is laid out. It cannot invent what is missing.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'The Console says "DevTools failed to load source map". The page works well. What do you do?',
          options: [
            { id: 'a', text: 'Nothing for the visitors. Only DevTools misses a helper' },
            { id: 'b', text: 'Take the site offline at once', feedback: 'Visitors do not notice anything. Their browsers do not even ask for the map.' },
            { id: 'c', text: 'Search your code for the mistake', feedback: 'The code is fine. A file that belongs to the build tool is missing.' },
          ],
          correct: ['a'],
          explanation: 'The map is only used by DevTools. If it is your site, you can still put the missing file online for yourself.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading',
          prompt: 'What does the number 812 tell you here?',
          code: 'at t (app.min.js:1:812)',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: 'The place is at character 812 of line 1' },
            { id: 'b', text: 'The place is in line 812', feedback: 'The line comes first, and it is 1. Squeezed files often have only one line.' },
            { id: 'c', text: 'The error happened 812 times', feedback: 'Both numbers after the file name are places.' },
          ],
          correct: ['a'],
          explanation: 'File, line, column. In squeezed code, the column is the only useful number.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'With a source map you find the mistake in `cart.js`, line 30. Where do you repair it?',
          options: [
            { id: 'a', text: 'In your own cart.js. Then the site is built again' },
            { id: 'b', text: 'In app.min.js', feedback: 'That file is made by the tool. Your change would be gone after the next build.' },
            { id: 'c', text: 'In the source map', feedback: 'The map only describes places. It contains no code that runs.' },
          ],
          correct: ['a'],
          explanation: 'The squeezed file and the map are both made from your files. So the repair belongs into your files.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'A friend hides a password in the code of a page. "It is squeezed, so nobody can read it." Is that right?',
          options: [
            { id: 'a', text: 'No. Texts in quotes stay as they are, and everybody can load the file' },
            { id: 'b', text: 'Yes, if there is no source map', feedback: 'The map is not needed for that. The password is in the squeezed file itself.' },
            { id: 'c', text: 'Yes, because names are shortened', feedback: 'Names are. Texts in quotes are not.' },
          ],
          correct: ['a'],
          explanation: 'Squeezing makes a file small, not secret. All code of a page reaches the visitor.',
        },
      ],
    },
  ],
  masteryRequires: ['error-in-line-one', 'source-maps-quiz'],
};

/* ================================================================== */
/* devtools.keep-changes                                                */
/* ================================================================== */

const COFFEE_CSS = `.card {
  padding: 4px;
  background: #eeeeee;
  color: #999999;
}
h1 {
  font-size: 20px;
}`;
const COFFEE_PAGE = 'Coffee\nFresh every morning.';
const FACTS = `// What is on this page?
console.log("Title:", document.title);
console.log("Links:", document.links.length);
console.log("Pictures:", document.images.length);`;

const keepChanges: Lesson = {
  estimatedMinutes: 45,
  objectives: [
    { id: 'o1', text: 'Say what happens to a change in DevTools when the page loads again.' },
    { id: 'o2', text: 'List everything you tried out, and copy it into your files.' },
    { id: 'o3', text: 'Connect a folder, so that DevTools writes straight into your files.' },
    { id: 'o4', text: 'Keep changes to a site that is not yours, for yourself alone.' },
    { id: 'o5', text: 'Save a small script, and run it on any page.' },
  ],
  newTerms: [
    { term: 'Changes', plain: 'A part of DevTools that lists what you changed since the page was loaded: the old line and the new one.' },
    { term: 'workspace', plain: 'A folder on your computer that you connect with DevTools. Changes are then saved in the real files.' },
    { term: 'override', plain: 'Your own copy of a file of a site. Your browser uses it instead of the one from the site.' },
    { term: 'snippet', plain: 'A small script that is saved inside DevTools. You can run it on any page.' },
    { term: 'document', plain: 'The name that scripts use for the page itself. `document.title` is the text of its title.', concept: 'dom-api' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Trying on clothes in a shop',
      intro: 'In the fitting room you can try ten jackets. But if you walk out in your old one, nothing has changed. You have to take the right jacket to the till.',
      pairs: [
        { icon: '👔', everyday: 'Trying on a jacket', idea: 'Changing a page in DevTools' },
        { icon: '🚪', everyday: 'You leave the fitting room, and the jacket stays there', idea: 'Loading the page again: the change is gone' },
        { icon: '🧾', everyday: 'A list of what you tried, with sizes', idea: 'The [[Changes]] part' },
        { icon: '🛍️', everyday: 'Buying it', idea: 'Writing the change into your file, by hand or with a [[workspace]]' },
        { icon: '🪡', everyday: 'Your own copy at home, of a jacket that belongs to the shop', idea: 'An [[override]] of a site that is not yours' },
      ],
      limits: 'A shop lets you think about it until tomorrow. DevTools does not. The next loading of the page empties the fitting room.',
    },
    {
      kind: 'text',
      heading: 'Why a change disappears',
      body: 'DevTools changes the copy of the page in this tab. Your files know nothing of it. When you press F5, the browser reads the files again, and your work is gone.\n\nThat is good for trying things out: you cannot break anything. But sooner or later you have found the right colour, and want to keep it.\n\nThere are four ways. Which one is right depends on two questions. Is it **your** page? And is it one change, or a whole afternoon of them?',
    },
    {
      kind: 'code',
      heading: 'The page: practice.html',
      language: 'html',
      code: '<!DOCTYPE html>\n<html lang="en">\n  <head>\n    <title>Coffee card</title>\n    <link rel="stylesheet" href="style.css">\n  </head>\n  <body>\n    <div class="card">\n      <h1>Coffee</h1>\n      <p>Fresh every morning.</p>\n    </div>\n  </body>\n</html>',
      caption: 'Make a new folder called `coffee`, and save this page in it. This time the CSS is in a file of its own.',
    },
    {
      kind: 'code',
      heading: 'Its styles: style.css',
      language: 'css',
      code: COFFEE_CSS,
      caption: 'Save this as `style.css` in the same folder. The text is pale and sits too close to the edge. You will repair both in DevTools.',
    },
    {
      kind: 'text',
      heading: 'Way 1: copy it by hand',
      body: 'For one or two changes, this is enough:\n\n1. Change the style in the Styles tab, until you like it.\n2. Look at the place beside the rule, such as `style.css:2`. That is the file and the line.\n3. Write the same value into your file, and save.\n4. Load the page again, and check.\n\nCareful with lines under `element.style`. They belong to **one** element only. If all cards should change, write the line into the rule of the class, here `.card`.',
    },
    {
      kind: 'text',
      heading: 'Way 2: the list of changes',
      body: 'After half an hour of trying, nobody remembers every value. DevTools does.\n\nPress Ctrl+Shift+P (Mac: Cmd+Shift+P), type `changes` and choose **Show Changes**. A list opens at the bottom. On the left are the files you changed. On the right, a line with a minus is the old one, and a line with a plus is the new one.\n\nWith the **Copy** button you take all changes of a CSS file at once. The round arrow at the bottom takes back all changes of this file.\n\nOpen the list **before** you load the page again. After that it is empty.',
    },
    {
      kind: 'devtools',
      heading: 'Lost, listed, saved',
      intro: 'The same change three times. Watch what is left of it at the end.',
      steps: [
        { panel: 'Elements', page: COFFEE_PAGE, rows: [{ text: '▼ <div class="card">', here: true }, { text: '    <h1>Coffee</h1>' }, { text: '    <p>Fresh every morning.</p>' }, { text: '  </div>' }], side: { title: 'Styles', rows: [{ text: '.card {', at: 'style.css:1' }, { text: '  padding: 16px;' }, { text: '  background: #eeeeee;' }, { text: '  color: #333333;' }, { text: '}' }] }, note: 'You set the padding to 16px and the colour to #333333. The card looks good. But so far, this is only in the browser.' },
        { panel: 'Elements', page: COFFEE_PAGE, rows: [{ text: '▼ <div class="card">', here: true }, { text: '    <h1>Coffee</h1>' }, { text: '    <p>Fresh every morning.</p>' }, { text: '  </div>' }], side: { title: 'Changes: style.css', rows: rows('  .card {\n-   padding: 4px;\n+   padding: 16px;\n    background: #eeeeee;\n-   color: #999999;\n+   color: #333333;\n  }') }, note: '**Show Changes.** Both changes, with the old and the new value. Copy them into your file now.' },
        { panel: 'Elements', page: COFFEE_PAGE, rows: [{ text: '▼ <div class="card">', here: true }, { text: '    <h1>Coffee</h1>' }, { text: '    <p>Fresh every morning.</p>' }, { text: '  </div>' }], side: { title: 'Styles', rows: [{ text: '.card {', at: 'style.css:1' }, { text: '  padding: 4px;' }, { text: '  background: #eeeeee;' }, { text: '  color: #999999;' }, { text: '}' }] }, note: 'If you press F5 without copying, this is what you get: the old values. The list of changes is empty too.' },
        { panel: 'Sources', page: COFFEE_PAGE, rows: lines(COFFEE_CSS, 1, 8), side: { title: 'Workspace', rows: [{ text: '▼ coffee' }, { text: '    practice.html', tone: 'good' }, { text: '    style.css', tone: 'good' }] }, note: 'Now the other way. You have connected the folder `coffee`. A green dot beside a file (drawn here as a tick) says: this is the real file on your disk.' },
        { panel: 'Elements', page: COFFEE_PAGE, rows: [{ text: '▼ <div class="card">', here: true }, { text: '    <h1>Coffee</h1>' }, { text: '    <p>Fresh every morning.</p>' }, { text: '  </div>' }], side: { title: 'Styles', rows: [{ text: '.card {', at: 'style.css:1' }, { text: '  padding: 16px;', tone: 'good' }, { text: '  background: #eeeeee;' }, { text: '  color: #333333;', tone: 'good' }, { text: '}' }] }, note: 'You make the same two changes again. This time DevTools writes them into `style.css`. Press F5: they are still there. Open the file in your editor: there too.' },
      ],
    },
    {
      kind: 'steps',
      heading: 'Way 3: connect your folder',
      steps: [
        { title: 'Open the Workspace tab', detail: 'In Sources, above the list on the left, click **Workspace**. If you do not see it, click the **»** sign.' },
        { title: 'Choose the folder', detail: 'Click **Add folder manually**, and choose the folder `coffee`. Chrome asks whether DevTools may change the files in it. Agree. It is your own folder.' },
        { title: 'Check the dots', detail: 'Green dots beside `practice.html` and `style.css` say that page and folder fit together. If there is no dot, load the page again.' },
        { title: 'Work as usual', detail: 'Changes in the Styles tab are saved at once. In Sources you can edit a file, and save it with Ctrl+S (Mac: Cmd+S).' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Two things that a workspace does not do',
      body: 'Changes in the **HTML tree** of the Elements panel are not saved. The tree is made from your HTML, and scripts may have changed it. So DevTools cannot know where your change belongs. Edit the HTML file in Sources instead.\n\nAnd it does not ask "Are you sure?". Each try is in your file at once. Keep a copy of the folder before a long afternoon of changes, or press Ctrl+Z (Mac: Cmd+Z) to take back a step.',
    },
    {
      kind: 'text',
      heading: 'Way 4: a page that is not yours',
      body: 'You cannot change the files of a news site. But you can keep a copy of one file, and let **your** browser use that copy. This is an [[override]].\n\n1. In Sources, above the list on the left, click **Overrides**. It may be behind the **»** sign.\n2. Click **Select folder for overrides**, and choose an empty folder. Allow the access when Chrome asks.\n3. Click the tab **Page**, right-click a file, and choose **Override content**.\n4. Change it, and press Ctrl+S (Mac: Cmd+S).\n\nFrom now on you see your version, also after F5. Nobody else does. It works as long as DevTools is open. To see the real site again, untick **Enable Local Overrides** in the same place.',
    },
    {
      kind: 'text',
      heading: 'What are overrides good for?',
      body: 'With an override you can test a repair on the real site, before anybody changes the site itself. You can also show somebody an idea: "Look, this is how it would be with a bigger heading."\n\nForget that it is switched on, and you will wonder why you see something else than everybody else. So switch it off when you are done.\n\nA picture of a changed site can mislead people. Say that it is only a try.',
    },
    {
      kind: 'text',
      heading: 'Saving small scripts',
      body: 'You type the same five lines into the Console every day? Save them as a [[snippet]].\n\nSnippets live inside DevTools, not in a page. So you can run them on **every** page, also on those that are not yours. They are still there tomorrow.\n\nAgain the rule from the beginning: a snippet can do everything that you may do on that site. Save only code that you understand, and never code from a stranger.',
    },
    {
      kind: 'code',
      heading: 'A useful first snippet',
      language: 'js',
      code: FACTS,
      caption: '[[document]] is the browser\'s name for the page. `document.links` is the list of its links, and `document.images` the list of its pictures. `length` counts them, as with every list.',
    },
    {
      kind: 'steps',
      heading: 'Write and run a snippet',
      steps: [
        { title: 'Open the list', detail: 'Press Ctrl+Shift+P (Mac: Cmd+Shift+P), type `snippet`, and choose **Create new snippet**.' },
        { title: 'Paste and save', detail: 'Paste the code from above. Press Ctrl+S (Mac: Cmd+S).' },
        { title: 'Give it a name', detail: 'In the list on the left, right-click it, choose **Rename**, and call it `facts`.' },
        { title: 'Run it', detail: 'Press Ctrl+Enter (Mac: Cmd+Enter). The answers appear in the Console.' },
        { title: 'Run it somewhere else', detail: 'Open another site and DevTools. Press Ctrl+P (Mac: Cmd+P), type `!facts` and press Enter. The exclamation mark means: run a snippet.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Which way for which job?',
      body: '- One or two small changes to your page: **by hand**.\n- Many tries, and you forgot what you did: **Changes**.\n- A whole afternoon of polishing your own page: **workspace**.\n- A page that is not yours, or that is online already: **overrides**.\n- The same lines of code again and again: **snippets**.',
    },
    {
      kind: 'steps',
      heading: 'Try it in your own browser',
      steps: [
        { title: 'Make the folder', detail: 'Save `practice.html` and `style.css` in a new folder `coffee`. Open the page, and press F12.' },
        { title: 'Try something out', detail: 'In Elements, click `<div class="card">`. In Styles, set the padding to `16px` and the colour to `#333333`.' },
        { title: 'See the list', detail: 'Press Ctrl+Shift+P (Mac: Cmd+Shift+P), type `changes`, and choose **Show Changes**. You see two old and two new lines.' },
        { title: 'Lose it', detail: 'Press F5 (Mac: Cmd+R). The page is pale again, and the list is empty.' },
        { title: 'Connect the folder', detail: 'In Sources, click **Workspace**, then **Add folder manually**, and choose `coffee`. Look for the green dots.' },
        { title: 'Keep it', detail: 'Make the same two changes again, and press F5. This time they stay. Open `style.css` in your editor: the new values are in the file.' },
      ],
    },
    {
      kind: 'summary',
      points: [
        'A change in DevTools is gone when the page loads again, unless you save it somewhere.',
        'Show Changes lists every old and new line. Copy them before you press F5.',
        'A workspace connects DevTools with your folder. Then style changes go straight into your files.',
        'Overrides keep your version of a site that is not yours, and only you see it.',
        'A snippet is a small script inside DevTools that runs on any page.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Trying things out for an hour, and then pressing F5.', why: 'Loading the page again throws away every change, and the list of changes too.', fix: 'Open Show Changes and copy first. Or connect a workspace before you begin.' },
    { mistake: 'Copying a line from `element.style`, and wondering why only one card looks right.', why: 'Styles there belong to one single element.', fix: 'Write the line into the rule of the class, such as `.card`.' },
    { mistake: 'Changing a text in the Elements tree, and expecting it in the HTML file.', why: 'Changes in the tree are never saved, even with a workspace.', fix: 'Open the HTML file in Sources or in your editor, and change it there.' },
    { mistake: 'Forgetting that overrides are switched on.', why: 'You look at your old copy of the site, while everybody else sees the new version.', fix: 'Untick Enable Local Overrides when you have finished.' },
  ],
  realWorld: [
    'Designers and programmers often sit together in front of DevTools, try out spaces and colours, and then copy the list of changes.',
    'With an override you can test whether a repair works on the real site, before it goes online for everybody.',
    'Many people who build sites have a handful of snippets, for example one that lists all pictures or measures how big the page is.',
  ],
  activities: [
    {
      kind: 'page',
      id: 'from-list-to-file',
      title: 'From the List into the File',
      brief: 'You tried out some styles, and have a list of them. Now write them into the CSS file, so that they are still there tomorrow. All three cards should look the same.',
      difficulty: 2,
      xp: 110,
      hints: [
        'In the list, a minus is the old line and a plus is the new one. Change `font-size: 20px;` of the `h2` rule to `28px`.',
        'The same with `color` in the rule `.card`: the new value is `#333333`.',
        'The last two lines were tried out under `element.style`, so they reached one card only. Write them into the rule `.card`, and every card gets them: `padding: 16px;` in place of 4px, and `border-radius: 8px;` as a new line.',
      ],
      starter: {
        html: '<h1>Our drinks</h1>\n<div class="card">\n  <h2>Coffee</h2>\n  <p>Fresh every morning.</p>\n</div>\n<div class="card">\n  <h2>Tea</h2>\n  <p>Nine kinds.</p>\n</div>\n<div class="card">\n  <h2>Juice</h2>\n  <p>Apple or orange.</p>\n</div>\n',
        css: '/* What you tried out in DevTools:\n\n   style.css\n     h2     - font-size: 20px;      + font-size: 28px;\n     .card  - color: #999999;       + color: #333333;\n\n   element.style of the first card (all cards should get it)\n            + padding: 16px;\n            + border-radius: 8px;\n*/\n\n.card {\n  margin-bottom: 12px;\n  padding: 4px;\n  background: #eeeeee;\n  color: #999999;\n}\nh2 {\n  margin: 0;\n  font-size: 20px;\n}\n',
      },
      solution: {
        html: '<h1>Our drinks</h1>\n<div class="card">\n  <h2>Coffee</h2>\n  <p>Fresh every morning.</p>\n</div>\n<div class="card">\n  <h2>Tea</h2>\n  <p>Nine kinds.</p>\n</div>\n<div class="card">\n  <h2>Juice</h2>\n  <p>Apple or orange.</p>\n</div>\n',
        css: '.card {\n  margin-bottom: 12px;\n  padding: 16px;\n  border-radius: 8px;\n  background: #eeeeee;\n  color: #333333;\n}\nh2 {\n  margin: 0;\n  font-size: 28px;\n}\n',
      },
      tests: [
        { id: 'size', description: 'Every drink has a name of 28px', render: { check: 'style', selector: 'h2', property: 'font-size', equals: '28px', all: true } },
        { id: 'colour', description: 'The text on every card is #333333, which the browser calls rgb(51, 51, 51)', render: { check: 'style', selector: '.card', property: 'color', equals: 'rgb(51, 51, 51)', all: true } },
        { id: 'padding', description: 'Every card has a padding of 16px, not only the first', render: { check: 'style', selector: '.card', property: 'padding-left', equals: '16px', all: true } },
        { id: 'corners', description: 'Every card has round corners of 8px', render: { check: 'style', selector: '.card', property: 'border-top-left-radius', equals: '8px', all: true } },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'first-snippet',
      title: 'A Snippet That Checks a Page',
      brief: 'Write a snippet that looks for forgotten things. This is a small model: the object `page` plays the page, because there is no real one in this editor.',
      difficulty: 2,
      xp: 90,
      hints: [
        'Job 1 is one line: `console.log("Links: " + page.links.length);`. The list `page.links` has a length, like every list.',
        'Job 2: an empty title is `""`. So `if (page.title === "") { console.log("The title is missing"); }`.',
        'Job 3: go through the pictures with `for (const picture of page.images)`. If `picture.alt === ""`, print `"No text for " + picture.file`.',
      ],
      starterCode: '// This object plays the page.\nconst page = {\n  title: "",\n  links: ["home", "menu", "contact"],\n  images: [\n    { file: "cup.jpg", alt: "A cup of coffee" },\n    { file: "shop.jpg", alt: "" },\n    { file: "cake.jpg", alt: "" },\n  ],\n};\n\n// 1. Print how many links there are:  Links: 3\n\n// 2. If the title is empty, print:    The title is missing\n\n// 3. For each picture with an empty alt, print:\n//    No text for shop.jpg\n',
      solution: '// This object plays the page.\nconst page = {\n  title: "",\n  links: ["home", "menu", "contact"],\n  images: [\n    { file: "cup.jpg", alt: "A cup of coffee" },\n    { file: "shop.jpg", alt: "" },\n    { file: "cake.jpg", alt: "" },\n  ],\n};\n\n// 1. Count the links\nconsole.log("Links: " + page.links.length);\n\n// 2. An empty title\nif (page.title === "") {\n  console.log("The title is missing");\n}\n\n// 3. Pictures without a text\nfor (const picture of page.images) {\n  if (picture.alt === "") {\n    console.log("No text for " + picture.file);\n  }\n}\n',
      tests: [
        printsLine('links', 1, 'Links: 3'),
        printsLine('title', 2, 'The title is missing'),
        printsLine('shop', 3, 'No text for shop.jpg'),
        printsLine('cake', 4, 'No text for cake.jpg'),
        { id: 'cup', description: 'cup.jpg has a text, so it is not reported', assert: '(() => { if ($printed.length === 0) throw new Error("Nothing has been printed yet."); if ($printed.some((line) => line.includes("cup.jpg"))) throw new Error("cup.jpg is reported, but it has a text."); return true; })()' },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'match',
      id: 'which-way',
      title: 'Which Way to Keep It?',
      brief: 'Match each situation with the best way.',
      difficulty: 1,
      xp: 70,
      hints: ['First ask: is it your own page?', 'Is it about a change to a page, or about code that you run again and again?'],
      targets: [
        { id: 'changes', label: 'Show Changes' },
        { id: 'workspace', label: 'Workspace' },
        { id: 'overrides', label: 'Overrides' },
        { id: 'snippet', label: 'Snippet' },
      ],
      cards: [
        { id: 'c1', label: 'I have tried a lot, and no longer know which values I changed', targetId: 'changes', wrongFeedback: 'You need a list with the old and the new lines.' },
        { id: 'c2', label: 'I will polish the styles of my own page all afternoon', targetId: 'workspace', wrongFeedback: 'It is your page, and you do not want to copy each value. Connect your folder.' },
        { id: 'c3', label: 'I want to see a news site with bigger text, also after F5', targetId: 'overrides', wrongFeedback: 'The site is not yours, so you cannot save into its files. Keep a copy for your own browser.' },
        { id: 'c4', label: 'I want to try a repair on the real site before it goes online', targetId: 'overrides', wrongFeedback: 'The site runs on a computer far away. Only your browser should use the repaired file.' },
        { id: 'c5', label: 'Every morning I type the same lines into the Console', targetId: 'snippet', wrongFeedback: 'It is about code that you run again. DevTools can store it for you.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'keep-quiz',
      title: 'Still There Tomorrow?',
      brief: 'Decide what is left of each change.',
      difficulty: 2,
      xp: 100,
      passThreshold: 0.8,
      hints: ['Ask each time: where is this change stored?', 'The HTML tree in Elements is never saved.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'You change a colour in the Styles tab, without a workspace, and press F5. What do you see?',
          options: [
            { id: 'a', text: 'The old colour' },
            { id: 'b', text: 'The new colour', feedback: 'The change was only in this tab. F5 reads the files again.' },
            { id: 'c', text: 'An error', feedback: 'Nothing is broken. The page is just as it was before.' },
          ],
          correct: ['a'],
          explanation: 'The file still has the old colour, and the browser reads the file.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'Your folder is connected as a workspace. In the Elements tree you change the text of a heading. Is it in your HTML file?',
          options: [
            { id: 'a', text: 'No. Changes in the tree are not saved' },
            { id: 'b', text: 'Yes, as with styles', feedback: 'Styles are saved. For the tree, DevTools cannot know where the change belongs.' },
            { id: 'c', text: 'Yes, after F5', feedback: 'After F5 the old text is back.' },
          ],
          correct: ['a'],
          explanation: 'Open the HTML file in Sources, change it there, and press Ctrl+S (Mac: Cmd+S).',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading',
          prompt: 'The Changes list shows this. What do you write into your file?',
          code: '  .menu {\n-   gap: 4px;\n+   gap: 20px;\n  }',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: 'gap: 20px; in place of gap: 4px;' },
            { id: 'b', text: 'Both lines', feedback: 'The line with the minus is the old one. It goes away.' },
            { id: 'c', text: '+ gap: 20px; with the plus sign', feedback: 'The plus only marks the new line. It does not belong into your CSS.' },
          ],
          correct: ['a'],
          explanation: 'Minus is old, plus is new. The signs themselves are not part of the code.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'With an override, you give a shop site a blue heading. Your sister opens the same site at home. What does she see?',
          options: [
            { id: 'a', text: 'The heading as the shop made it' },
            { id: 'b', text: 'The blue heading', feedback: 'Your copy is on your computer. Her browser does not know it.' },
            { id: 'c', text: 'The blue heading, if she opens DevTools', feedback: 'Her DevTools has no override. It is in yours.' },
          ],
          correct: ['a'],
          explanation: 'An override changes what your browser shows. The site itself stays as it is.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'On which pages can you run a snippet?',
          options: [
            { id: 'a', text: 'On any page you open' },
            { id: 'b', text: 'Only on the page where you wrote it', feedback: 'It is stored in DevTools, not in the page.' },
            { id: 'c', text: 'Only on your own pages', feedback: 'It works on every site. That is why you should only save code that you understand.' },
          ],
          correct: ['a'],
          explanation: 'Open the page, press Ctrl+P (Mac: Cmd+P), and type an exclamation mark and the name.',
        },
      ],
    },
  ],
  masteryRequires: ['from-list-to-file', 'keep-quiz'],
};

export const devtoolsPauseLessons: Record<TopicId, Lesson> = {
  'devtools.breakpoints': breakpoints,
  'devtools.stepping': stepping,
  'devtools.watch': watch,
  'devtools.smart-breakpoints': smartBreakpoints,
  'devtools.source-maps': sourceMaps,
  'devtools.keep-changes': keepChanges,
};
