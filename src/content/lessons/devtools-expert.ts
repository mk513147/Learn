import type { DevtoolsRow, Lesson, TopicId } from '../types';
import { givesBack, printsLine } from './fund-kit';
import { check, checkLater, drawn, fail } from './proj-kit';

/**
 * Lessons for: devtools.performance, devtools.memory, devtools.lighthouse, devtools.other-browsers, devtools.broken-page.
 *
 * Written for complete beginners (docs/product/content-style-guide.md).
 * Labels, tables and messages were compared with Chrome 159, with the practice
 * pages of these lessons. Times in the drawings are rounded: every computer
 * measures others.
 */

/* ================================================================== */
/* devtools.performance                                                 */
/* ================================================================== */

const RAFFLE = `<!DOCTYPE html>
<h1>Raffle</h1>
<button id="draw">Draw a winner</button>
<button id="show">Show all tickets</button>
<p id="info">Ready</p>
<ul id="list"></ul>
<script>
  const info = document.querySelector("#info");
  const list = document.querySelector("#list");
  function drawWinner() {
    let winner = 0;
    for (let i = 0; i < 200000000; i++) {
      winner = (winner + i) % 1000;
    }
    info.textContent = "The winner is ticket " + winner;
  }
  function showTickets() {
    for (let i = 1; i <= 1500; i++) {
      const item = document.createElement("li");
      item.textContent = "Ticket " + i;
      list.append(item);
      info.textContent = "Height: " + list.offsetHeight;
    }
  }
  document.querySelector("#draw").addEventListener("click", drawWinner);
  document.querySelector("#show").addEventListener("click", showTickets);
</script>`;
const RAFFLE_PAGE = 'Raffle\n[ Draw a winner ]  [ Show all tickets ]\nReady';
const LIVE: DevtoolsRow[] = [
  { text: 'Largest Contentful Paint (LCP)     0.15 s   good', tone: 'good' },
  { text: 'Cumulative Layout Shift (CLS)      0        good', tone: 'good' },
];
const BOTTOM_UP = ['Self time', 'Total time', 'Activity'];

const performancePanel: Lesson = {
  estimatedMinutes: 55,
  objectives: [
    { id: 'o1', text: 'Measure how long a page needs to answer a click.' },
    { id: 'o2', text: 'Record a slow moment, and find the long task in the recording.' },
    { id: 'o3', text: 'Say whether the script or the layout takes the time, and go to the guilty line.' },
    { id: 'o4', text: 'Choose a repair: do less, do it once, or do it in pieces.' },
  ],
  newTerms: [
    { term: 'recording', plain: 'A list of everything that the browser did for a few seconds, with the time each thing took.' },
    { term: 'long task', plain: 'A piece of work that takes more than 50 milliseconds without a break. The page cannot answer during that time.' },
    { term: 'INP', plain: 'Interaction to Next Paint: the time from a click or a key until the page shows something new.', concept: 'web-vitals' },
    { term: 'LCP', plain: 'Largest Contentful Paint: the time until the biggest thing on the screen has appeared.', concept: 'web-vitals' },
    { term: 'CLS', plain: 'Cumulative Layout Shift: a number for how much the page jumps around by itself.', concept: 'web-vitals' },
    { term: 'addEventListener', plain: 'Tells the browser which function to call when something happens, such as a click on this button.', concept: 'events' },
    { term: 'self time', plain: 'The time a function needed for its own lines, without the functions it called.' },
    { term: 'offsetHeight', plain: 'The height of an element in pixels. To answer, the browser needs an up-to-date layout.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A camera in the kitchen',
      intro: 'Guests wait twenty minutes for a soup. Everybody in the kitchen says: "It was not me." So you put up a camera, order one soup, and watch the film.',
      pairs: [
        { icon: '⏱️', everyday: 'How long does a guest wait after ordering?', idea: '[[INP]]: the time from a click to an answer on the screen' },
        { icon: '🎥', everyday: 'The film of that one order', idea: 'A [[recording]] in the Performance panel' },
        { icon: '🧑', everyday: 'A single cook, who does one thing at a time', idea: 'The one thread of the page: your code, layout and paint share it' },
        { icon: '🧅', everyday: 'For fifteen minutes he cuts onions, and hears nobody', idea: 'A [[long task]]' },
        { icon: '🔎', everyday: 'You see who did it, and for how long', idea: 'The name of the function, and its line' },
      ],
      limits: 'A camera does not slow the cook down. A recording does, a little. So compare recordings with each other, and do not trust single milliseconds.',
    },
    {
      kind: 'text',
      heading: 'Why a page stands still',
      body: 'A page has one thread. It runs your scripts, works out the layout and paints, one thing after the other.\n\nWhile one thing is running, everything else waits. A click gets no answer. Nothing moves.\n\nChrome calls every piece of work a **task**. A task of more than 50 milliseconds is a [[long task]]. People notice a wait of about 100 milliseconds. So 50 leaves a little room for the rest.\n\nYou could guess which code is slow. But guesses are wrong surprisingly often. **Measure first, then repair.**',
    },
    {
      kind: 'text',
      heading: 'Loading slowly or answering slowly?',
      body: 'These are two different illnesses:\n\n- The page **appears** late. Often the browser waits for files. Then you need the Network panel.\n- The page is there, but it **answers** late, or it stutters. Then the browser is busy. That is the job of the **Performance** panel.\n\nThis lesson is about the second one.',
    },
    {
      kind: 'code',
      heading: 'A page that hangs for two reasons',
      language: 'html',
      code: RAFFLE,
      caption: 'Each button makes the page hang for a second or so. [[offsetHeight]] in line 22 is the height of the list. The lines with [[addEventListener]] say which function answers a click on which button.',
    },
    {
      kind: 'text',
      heading: 'First look: the live numbers',
      body: 'Open the **Performance** panel. You do not have to record anything yet. Under **Local metrics** it shows three numbers of the page in front of you:\n\n- [[LCP]]: when was the biggest thing visible? Good: up to 2.5 seconds.\n- [[CLS]]: how much did the page jump? Good: up to 0.1.\n- [[INP]]: how long did the page need to answer? Good: up to 200 milliseconds. Above 500 is poor.\n\nINP is empty at first. Click something on the page, and it appears. Below it, the tab **Interactions** lists every click with its time. So you find the slow button within seconds.\n\nOlder articles speak of "First Input Delay". INP has taken its place. It looks at all clicks, not only at the first.',
    },
    {
      kind: 'steps',
      heading: 'Make a recording',
      steps: [
        { title: 'Get ready', detail: 'Open the Performance panel and have the slow button in sight. A short recording is easier to read than a long one.' },
        { title: 'Start', detail: 'Click **Record**, the round button at the top left. The keys are Ctrl+E (Mac: Cmd+E).' },
        { title: 'Do only the slow thing', detail: 'Click the slow button once, and wait for the answer.' },
        { title: 'Stop', detail: 'Click **Stop**. After a moment, the recording appears.' },
        { title: 'Is the page slow while it loads?', detail: 'Then use the button beside it, **Record and reload**: Ctrl+Shift+E (Mac: Cmd+Shift+E). It loads the page again, and stops by itself.' },
      ],
    },
    {
      kind: 'text',
      heading: 'How to read the picture',
      body: 'Time runs from left to right. A wide bar took long, a narrow one was quick.\n\nLook for the row **Main**. It shows the work of the one thread. At the top is the **Task**. Below it stands what the task did, and below that what was called from there. It is a call stack, hanging upside down.\n\nA long task has red stripes and a small red corner. Start there.\n\nThe colours tell you the kind of work:\n\n- **Yellow**, Scripting: your JavaScript.\n- **Purple**, Rendering: styles and layout.\n- **Green**, Painting: filling in the pixels.\n- **Grey**, System: things the browser does for itself.\n\nFunctions of your own have paler colours, and show their names. Press **W** to zoom in and **S** to zoom out. **A** and **D** move left and right.',
    },
    {
      kind: 'devtools',
      heading: 'Finding both culprits',
      intro: 'The raffle page. The times come from one computer. Yours will be different.',
      steps: [
        { panel: 'Performance', page: RAFFLE_PAGE, rows: [...LIVE, { text: 'Interaction to Next Paint (INP)    -' }], note: 'The live numbers. The page loaded quickly, and nothing jumped. INP is empty, because nobody has clicked yet.' },
        { panel: 'Performance', page: 'Raffle\n[ Draw a winner ]  [ Show all tickets ]\nThe winner is ticket 0', rows: [...LIVE, { text: 'Interaction to Next Paint (INP)    1,060 ms   poor', tone: 'error', here: true }], side: { title: 'Interactions', rows: [{ text: 'pointer   button#draw   1,060 ms', tone: 'error' }] }, note: 'You click "Draw a winner". The page needs a whole second to answer. Good would be 200 milliseconds. Now you know **which** button is slow. To learn **why**, you record it.' },
        { panel: 'Performance', page: RAFFLE_PAGE, rows: [{ text: 'Main' }, { text: '  Task             ////////////////////  1.05 s', tone: 'error', here: true }, { text: '  Event: click     ████████████████████' }, { text: '  Function call    ████████████████████' }, { text: '  drawWinner       ████████████████████' }], side: { title: 'Summary', rows: [{ text: 'Scripting   1,045 ms' }, { text: 'Rendering       2 ms' }, { text: 'Painting        1 ms' }] }, note: 'The recording. One task fills the whole second. Read it from top to bottom: a click started a function, and the function is `drawWinner`. Nearly all the time is Scripting.' },
        { panel: 'Performance', page: RAFFLE_PAGE, columns: BOTTOM_UP, rows: [{ text: ['1,043 ms', '1,043 ms', 'drawWinner'], at: 'practice.html:10', here: true }, { text: ['2 ms', '2 ms', 'Layout'] }], note: 'The tab **Bottom-up** is a list with the most expensive thing at the top. The name at the right leads to the line. The loop in this function runs two hundred million times.' },
        { panel: 'Performance', page: 'Raffle\n[ Draw a winner ]  [ Show all tickets ]\nHeight: 27000\n • Ticket 1 …', columns: BOTTOM_UP, rows: [{ text: ['1,460 ms', '1,460 ms', 'Layout'], here: true }, { text: ['182 ms', '1,801 ms', 'showTickets'], at: 'practice.html:17' }], note: 'A second recording, now with "Show all tickets". Another picture: the lines of `showTickets` itself need only 182 milliseconds. **Layout** takes the rest. Something makes the browser work out the sizes again and again.' },
        { panel: 'Performance', page: 'Raffle\n[ Draw a winner ]  [ Show all tickets ]\nHeight: 27000\n • Ticket 1 …', rows: [{ text: 'Insights' }, { text: '  INP breakdown' }, { text: '  Forced reflow', tone: 'error', here: true }], side: { title: 'Forced reflow', rows: [{ text: 'Top function call     Total reflow time' }, { text: 'showTickets           1.62 s' }, { text: 'Call frames that trigger reflow' }, { text: 'showTickets @ practice.html:22' }] }, note: 'At the left is the tab **Insights**. Chrome explains there what it noticed. "Forced reflow" is another name for the forced layout you know. It even names the line: 22, where the height is read in every round.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Self time and total time',
      body: 'The table under **Bottom-up** has two times:\n\n- [[self time|Self time]]: only the lines of this function itself.\n- **Total time**: the function, and everything it called.\n\nThink of a boss who spends the whole day on a project, but lets others do the work. His total time is large, his self time is small.\n\n`showTickets` was such a boss: 182 milliseconds of its own, 1,801 in total. So do not look only at the function with the big total. Look at what it **calls**, and how often.',
    },
    {
      kind: 'steps',
      heading: 'Three kinds of repair, in this order',
      steps: [
        { title: '1. Do less', detail: 'Is all this work needed? Nobody reads 1,500 tickets at once. Show 50, and a button for more.' },
        { title: '2. Do it once', detail: 'Work inside a loop is repeated in every round. Can it stand before or after the loop? In the raffle, line 22 belongs **below** the loop.' },
        { title: '3. Do it in pieces', detail: 'Some work really is long. Cut it up, and call the next piece with `setTimeout`. Between two pieces, the page can answer clicks.' },
      ],
    },
    {
      kind: 'code',
      heading: 'Repair by doing it once',
      language: 'js',
      code: 'function showTickets() {\n  for (let i = 1; i <= 1500; i++) {\n    const item = document.createElement("li");\n    item.textContent = "Ticket " + i;\n    list.append(item);\n  }\n  // Asked once, after all changes: one layout instead of 1,500.\n  info.textContent = "Height: " + list.offsetHeight;\n}',
      caption: 'Only one line moved. The page shows the same as before, and the wait is hardly noticeable.',
    },
    {
      kind: 'trace',
      heading: 'Repair by working in pieces',
      intro: 'Nine tickets have to be checked, three in each piece. The first timer plays a visitor who clicks in the middle of the work.',
      code: `setTimeout(() => console.log("Click answered"), 0);
function checkTickets(from) {
  console.log("Checked " + from + " to " + (from + 2));
  if (from + 3 <= 9) {
    setTimeout(() => checkTickets(from + 3), 0);
  }
}
checkTickets(1);`,
      steps: [
        { line: 1, say: 'A visitor clicks. The answer stands in the queue, and has to wait for its turn.', vars: { queue: 'click' } },
        { line: 8, say: 'The work begins with ticket 1.', vars: { queue: 'click' } },
        { line: 3, say: 'The first piece: tickets 1 to 3.', vars: { from: '1', queue: 'click' }, out: 'Checked 1 to 3' },
        { line: 5, say: 'There is more to do. But the next piece goes to the **end** of the queue, behind the click.', vars: { from: '1', queue: 'click, piece 4' } },
        { line: 1, say: 'The task is over, so the next one in the queue runs: the click. The visitor waited for one piece only.', vars: { queue: 'piece 4' }, out: 'Click answered' },
        { line: 3, say: 'The second piece.', vars: { from: '4', queue: '(empty)' }, out: 'Checked 4 to 6' },
        { line: 3, say: 'The third piece. `7 + 3` is more than 9, so nothing is added to the queue any more.', vars: { from: '7', queue: '(empty)' }, out: 'Checked 7 to 9' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Your computer is too fast',
      body: 'Many visitors have a cheap phone. It may need four times as long as your computer.\n\nClick the gear at the top right of the panel. Beside **CPU**, choose **4× slowdown**. Chrome then pretends to be a slower machine. When you have finished, set it back to the first choice in the list.\n\nExtensions of your browser show up in recordings too. In an Incognito window (Ctrl+Shift+N, Mac: Cmd+Shift+N) most of them are switched off.',
    },
    {
      kind: 'steps',
      heading: 'Try it in your own browser',
      steps: [
        { title: 'Open the raffle page', detail: 'Save it as `practice.html` and open it. Press F12 (Mac: Cmd+Option+I), and choose **Performance**.' },
        { title: 'Click both buttons', detail: 'Watch INP turn red. Under **Interactions** there is one row for each click.' },
        { title: 'Record the first button', detail: 'Click **Record**, then "Draw a winner", then **Stop**. In the row **Main**, look for the wide bar with the red stripes.' },
        { title: 'Ask for the culprit', detail: 'Click that bar. Below, open **Bottom-up**. The top row says `drawWinner`. Click the link beside it: Sources opens at the function.' },
        { title: 'Record the second button', detail: 'Click **Record** again, then "Show all tickets", then **Stop**. Now purple **Layout** is at the top. Open **Forced reflow** at the left.' },
        { title: 'Repair, and measure again', detail: 'Move line 22 below the loop, as shown above. Save, press F5 (Mac: Cmd+R), and record once more. Compare the two times. Only that proves your repair.' },
      ],
    },
    {
      kind: 'summary',
      points: [
        'A page has one thread. A task of more than 50 milliseconds makes it deaf for that time.',
        'The Performance panel shows live numbers first. INP says how long a click waits for its answer.',
        'Record only the slow moment. Then look in the row Main for the wide bar with red stripes.',
        'Yellow is your script, purple is layout. Bottom-up names the function and its line.',
        'Do less, do it once, or do it in pieces. Then measure again.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Speeding up code because it looks slow.', why: 'The eye is a bad judge. Often the time goes to a line that looks harmless.', fix: 'Record first. Repair only what stands at the top of the list.' },
    { mistake: 'Recording for half a minute and clicking everything.', why: 'The picture is full of bars, and you no longer know which click was which.', fix: 'Record one action, for two or three seconds.' },
    { mistake: 'Blaming the function with the biggest total time.', why: 'Its time may belong to something it called, such as layout.', fix: 'Compare self time and total time, and look one level further down.' },
    { mistake: 'Reading a size in every round of a loop that also changes the page.', why: 'Each time, the browser has to work out the whole layout at once.', fix: 'Make all changes first. Read the size once, after the loop.' },
  ],
  realWorld: [
    'Search machines look at LCP, CLS and INP too. So many companies watch these three numbers every day.',
    'In a list with a search box, the filter often runs at every key press. With 10,000 rows, typing starts to stutter.',
    'A file from an advertising company can block the thread as well. In a recording you see which file it was.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'read-a-recording',
      title: 'Warm-up: Read a Recording',
      brief: 'A small model of a recording: a list of tasks with their times in milliseconds. Write three functions that find the trouble.',
      difficulty: 1,
      xp: 60,
      hints: [
        'Job 1: inside the loop, write `if (task.ms > 50) { names.push(task.name); }`.',
        'Job 2: inside the loop, write `if (task.ms > slowest.ms) { slowest = task; }`. After it comes `return slowest.name;`.',
        'Job 3: `if (task.scripting > task.rendering) { return "Scripting"; }`, and after it `return "Rendering";`.',
      ],
      starterCode: '// scripting + rendering = ms\nconst tasks = [\n  { name: "load", ms: 40, scripting: 30, rendering: 10 },\n  { name: "click Draw", ms: 1050, scripting: 1045, rendering: 5 },\n  { name: "scroll", ms: 12, scripting: 2, rendering: 10 },\n  { name: "click Show", ms: 1800, scripting: 180, rendering: 1620 },\n];\n\n// 1. Give back the names of the long tasks: more than 50 ms.\nfunction longTasks(list) {\n  const names = [];\n  for (const task of list) {\n    // your line here\n  }\n  return names;\n}\n\n// 2. Give back the name of the task that took longest.\nfunction slowestTask(list) {\n  let slowest = list[0];\n  for (const task of list) {\n    // your line here\n  }\n  return slowest.name;\n}\n\n// 3. Where did the time go? Give back "Scripting" or "Rendering".\nfunction biggestPart(task) {\n  return "";\n}\n\nconsole.log("long:", longTasks(tasks));\nconsole.log("slowest:", slowestTask(tasks));\nconsole.log("its biggest part:", biggestPart(tasks[3]));\n',
      tests: [
        givesBack('long', 'longTasks(tasks)', ['click Draw', 'click Show'], '1. Two tasks are long: click Draw and click Show'),
        givesBack('edge', 'longTasks([{ name: "a", ms: 50 }, { name: "b", ms: 51 }])', ['b'], '1. Exactly 50 ms is not long yet, 51 ms is'),
        givesBack('slowest', 'slowestTask(tasks)', 'click Show', '2. The slowest task is click Show'),
        givesBack('script', 'biggestPart(tasks[1])', 'Scripting', '3. click Draw spends its time on Scripting'),
        givesBack('render', 'biggestPart(tasks[3])', 'Rendering', '3. click Show spends its time on Rendering'),
      ],
      solution: 'const tasks = [\n  { name: "load", ms: 40, scripting: 30, rendering: 10 },\n  { name: "click Draw", ms: 1050, scripting: 1045, rendering: 5 },\n  { name: "scroll", ms: 12, scripting: 2, rendering: 10 },\n  { name: "click Show", ms: 1800, scripting: 180, rendering: 1620 },\n];\n\nfunction longTasks(list) {\n  const names = [];\n  for (const task of list) {\n    if (task.ms > 50) {\n      names.push(task.name);\n    }\n  }\n  return names;\n}\n\nfunction slowestTask(list) {\n  let slowest = list[0];\n  for (const task of list) {\n    if (task.ms > slowest.ms) {\n      slowest = task;\n    }\n  }\n  return slowest.name;\n}\n\nfunction biggestPart(task) {\n  if (task.scripting > task.rendering) {\n    return "Scripting";\n  }\n  return "Rendering";\n}\n\nconsole.log("long:", longTasks(tasks));\nconsole.log("slowest:", slowestTask(tasks));\nconsole.log("its biggest part:", biggestPart(tasks[3]));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'debug',
      id: 'frozen-button',
      title: 'The Frozen Button',
      brief: 'A page hangs for three seconds after one click. Read the recording, and repair the code. The result must stay the same.',
      difficulty: 2,
      xp: 120,
      hints: [
        'In the table, `totalWeight` has the big self time. Which function calls it, and how often?',
        'The call stands inside the loop. But the total is the same in every round.',
        'Move `const total = totalWeight(parcels);` up, above the line that begins with `for`.',
      ],
      ticket: {
        title: 'The page hangs when I click "Show shares"',
        reporter: 'Emil, parcel service',
        severity: 'high',
        body: 'With ten parcels, the button works at once. Today we have 20,000 parcels, and the page is dead for three seconds.\n\nThe numbers it shows are right. I made a recording for you.',
      },
      evidence: [
        { label: 'Performance, Main', content: 'Task            ////////////////////  3.12 s\nEvent: click    ████████████████████\nshares          ████████████████████\ntotalWeight     █ █ █ █ █ █ █ █ █ █ █   (20,000 small bars)' },
        { label: 'Performance, Bottom-up', content: 'Self time    Total time   Activity\n3,098 ms     3,098 ms     totalWeight   parcels.js:6\n   14 ms     3,112 ms     shares        parcels.js:16\n    2 ms         2 ms     Layout' },
      ],
      buggyCode: '// Counts how many parcels were looked at. The checks read it.\nlet looks = 0;\n\n// The weight of all parcels together.\nfunction totalWeight(parcels) {\n  let sum = 0;\n  for (const parcel of parcels) {\n    looks = looks + 1;\n    sum = sum + parcel.weight;\n  }\n  return sum;\n}\n\n// For each parcel: which percentage of the whole weight is it?\nfunction shares(parcels) {\n  const result = [];\n  for (const parcel of parcels) {\n    const total = totalWeight(parcels);\n    result.push(Math.round((parcel.weight / total) * 100));\n  }\n  return result;\n}\n\nconsole.log(shares([{ weight: 1 }, { weight: 3 }]));\nconsole.log("Looks:", looks);\n',
      tests: [
        givesBack('same', 'shares([{ weight: 1 }, { weight: 3 }])', [25, 75], 'The shares are still right: 25 and 75'),
        givesBack('empty', 'shares([])', [], 'Without parcels, the list is empty'),
        { id: 'looks', description: '200 parcels are not looked at more than 200 times', assert: '(() => { const many = []; for (let i = 0; i < 200; i++) { many.push({ weight: 1 }); } looks = 0; shares(many); if (looks > 200) throw new Error("With 200 parcels, totalWeight looked at a parcel " + looks + " times."); return true; })()' },
      ],
      rootCause: 'The total was worked out again for every single parcel. 20,000 rounds with 20,000 looks each make 400 million. With ten parcels nobody noticed. The function `shares` had a tiny self time, but it called `totalWeight` far too often. Work whose result never changes belongs in front of the loop.',
      solution: '// Counts how many parcels were looked at. The checks read it.\nlet looks = 0;\n\n// The weight of all parcels together.\nfunction totalWeight(parcels) {\n  let sum = 0;\n  for (const parcel of parcels) {\n    looks = looks + 1;\n    sum = sum + parcel.weight;\n  }\n  return sum;\n}\n\n// For each parcel: which percentage of the whole weight is it?\nfunction shares(parcels) {\n  const result = [];\n  const total = totalWeight(parcels);\n  for (const parcel of parcels) {\n    result.push(Math.round((parcel.weight / total) * 100));\n  }\n  return result;\n}\n\nconsole.log(shares([{ weight: 1 }, { weight: 3 }]));\nconsole.log("Looks:", looks);\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'work-in-pieces',
      title: 'Let the Page Breathe',
      brief: 'This program stamps 300 letters in one long task, and a click has to wait for all of them. Cut the work into pieces of 100.',
      difficulty: 3,
      xp: 130,
      hints: [
        'The loop should do 100 letters only: from `from` up to, but not including, `from + 100`.',
        'After the loop, ask whether letters are left: `if (from + 100 < 300) { ... }`.',
        'Inside that `if`, order the next piece: `setTimeout(() => stampLetters(from + 100), 0);`.',
      ],
      starterCode: 'let stamped = 0;\n\n// A visitor clicks while the work is running.\nsetTimeout(() => console.log("Click answered"), 0);\n\nfunction stampLetters(from) {\n  // 1. Do only 100 letters here, not all 300.\n  for (let i = from; i < 300; i++) {\n    stamped = stamped + 1;\n  }\n  console.log(stamped + " of 300 done");\n\n  // 2. Are letters left? Then order the next piece with setTimeout.\n}\n\nstampLetters(0);\n',
      tests: [
        printsLine('first', 1, '100 of 300 done', 'The first piece ends after 100 letters'),
        printsLine('click', 2, 'Click answered', 'The click is answered right after the first piece'),
        printsLine('second', 3, '200 of 300 done', 'Then comes the second piece'),
        printsLine('third', 4, '300 of 300 done', 'The third piece finishes the work'),
        { id: 'end', description: 'After 300 letters it stops', assert: '(() => { if (stamped !== 300) throw new Error("Stamped letters at the end: " + stamped); return true; })()' },
      ],
      solution: 'let stamped = 0;\n\n// A visitor clicks while the work is running.\nsetTimeout(() => console.log("Click answered"), 0);\n\nfunction stampLetters(from) {\n  for (let i = from; i < from + 100; i++) {\n    stamped = stamped + 1;\n  }\n  console.log(stamped + " of 300 done");\n  if (from + 100 < 300) {\n    setTimeout(() => stampLetters(from + 100), 0);\n  }\n}\n\nstampLetters(0);\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'performance-check',
      title: 'Who Is So Slow?',
      brief: 'Read small parts of recordings, and find the cause.',
      difficulty: 3,
      xp: 100,
      passThreshold: 0.8,
      hints: ['Yellow is script, purple is layout.', 'A big total time with a small self time means: look at what was called.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'A page appears at once. But after a click on "Sort" nothing moves for two seconds. Where do you look first?',
          options: [
            { id: 'a', text: 'In the Performance panel: record that one click' },
            { id: 'b', text: 'In the Network panel: look at the sizes of the pictures', feedback: 'The pictures are there already. The page is busy with something after the click.' },
            { id: 'c', text: 'In the Application panel', feedback: 'That shows stored data. It does not measure time.' },
          ],
          correct: ['a'],
          explanation: 'The page loaded well, but it answers late. So its thread is busy, and a recording shows with what.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'This is the Bottom-up table of a slow click. What do you look at next?',
          code: 'Self time   Total time   Activity\n1,900 ms    1,900 ms     Layout\n   30 ms    1,930 ms     fillTable   table.js:12',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: 'Whether fillTable reads a size inside its loop' },
            { id: 'b', text: 'How to do the sums in fillTable faster', feedback: 'Its own lines need only 30 milliseconds. You could win next to nothing there.' },
            { id: 'c', text: 'Whether the server is slow', feedback: 'Waiting for a server does not keep the thread busy, and it is not called Layout.' },
          ],
          correct: ['a'],
          explanation: 'The time goes to Layout, called from `fillTable`. That is typical of a forced layout: a change and a question for a size, in turns.',
        },
        {
          id: 'q3', type: 'choice', style: 'concept',
          prompt: 'The live numbers show INP 620 ms, in red. What does it mean?',
          options: [
            { id: 'a', text: 'After a click, 620 milliseconds passed until the page showed something new' },
            { id: 'b', text: 'The page needed 620 milliseconds to load', feedback: 'For loading, look at LCP. INP is about clicks and keys.' },
            { id: 'c', text: 'The page jumped by 620 pixels', feedback: 'Jumping is measured by CLS, and not in milliseconds.' },
          ],
          correct: ['a'],
          explanation: 'INP stands for Interaction to Next Paint. Up to 200 milliseconds is good, and more than 500 is poor.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'A long calculation is really needed, and it takes two seconds. How does the page stay usable?',
          options: [
            { id: 'a', text: 'Do it in small pieces, and order each next piece with setTimeout' },
            { id: 'b', text: 'Put the whole calculation into one setTimeout', feedback: 'Then it starts a little later, but it still runs for two seconds without a break.' },
            { id: 'c', text: 'Ask the visitor not to click', feedback: 'The page would also stop moving and scrolling. And visitors do click.' },
          ],
          correct: ['a'],
          explanation: 'Between two pieces the thread is free, so waiting clicks get their turn.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'You have changed the slow function. How do you know that it helped?',
          options: [
            { id: 'a', text: 'Record the same action again, and compare the times' },
            { id: 'b', text: 'The code is shorter now', feedback: 'Short code can be slow. Only a measurement tells.' },
            { id: 'c', text: 'It feels faster', feedback: 'Feelings are easily fooled, above all on a fast computer.' },
          ],
          correct: ['a'],
          explanation: 'Same page, same action, same settings. Then the two numbers can be compared.',
        },
      ],
    },
  ],
  masteryRequires: ['frozen-button', 'work-in-pieces', 'performance-check'],
};

/* ================================================================== */
/* devtools.memory                                                      */
/* ================================================================== */

const PHOTOS = `<!DOCTYPE html>
<h1>Photo viewer</h1>
<button id="next">Next photo</button>
<div id="stage"></div>
<script>
  const stage = document.querySelector("#stage");
  const seen = [];
  let number = 0;
  function nextPhoto() {
    number = number + 1;
    const photo = document.createElement("section");
    photo.textContent = "Photo " + number;
    stage.replaceChildren(photo);
    seen.push(photo);
  }
  document.querySelector("#next").addEventListener("click", nextPhoto);
</script>`;
const PHOTO_PAGE = 'Photo viewer\n[ Next photo ]\nPhoto 11';
const SNAPSHOT = ['Constructor', 'Distance', 'Retained size'];

/** For the checks of the photo window: the number behind "Closed: ". */
const CLOSED = "const closedSoFar = () => Number($t.text('#info').split(': ')[1]);";

const memoryPanel: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Notice that a page keeps more and more memory, and prove it with two snapshots.' },
    { id: 'o2', text: 'Find elements that have left the page but are still kept.' },
    { id: 'o3', text: 'Read the Retainers list to learn who keeps them.' },
    { id: 'o4', text: 'Repair the three usual causes: lists, listeners and timers.' },
  ],
  newTerms: [
    { term: 'heap snapshot', plain: 'A list of everything that the page holds in memory at one moment.' },
    { term: 'detached', plain: 'Said of an element that is no longer on the page, but is still kept in memory.' },
    { term: 'retainer', plain: 'The thing that holds on to an object, so that it cannot be cleared away. Often a list or a variable.' },
    { term: 'delta', plain: 'The difference between before and after: what was added, minus what went away.' },
    { term: 'setInterval', plain: 'Like setTimeout, but it calls the function again and again, until clearInterval stops it.' },
    { term: 'replaceChildren', plain: 'Takes everything out of an element, and puts something new in.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'The cellar that fills up',
      intro: 'Every week you buy a new lamp and carry the old one to the cellar. The flat looks tidy. But after a year nobody gets through the cellar door.',
      pairs: [
        { icon: '🏠', everyday: 'The tidy flat', idea: 'The page, as the visitor sees it' },
        { icon: '💡', everyday: 'An old lamp in the cellar', idea: 'A [[detached]] element: off the page, but still in memory' },
        { icon: '📷', everyday: 'A photo of the cellar today, and one next week', idea: 'Two [[heap snapshot|heap snapshots]]' },
        { icon: '🏷️', everyday: 'A label on the lamp: "Keep! Your uncle"', idea: 'The [[retainer]]: who holds on to it' },
      ],
      limits: 'In a cellar you have to throw things away yourself. JavaScript does it for you, as soon as nobody holds on to them any more.',
    },
    {
      kind: 'text',
      heading: 'What you know already, and what is new',
      body: 'You know the rule: JavaScript clears away every object that nothing points to any more. An arrow that you forgot keeps the object forever. That is a memory leak.\n\nIn a short program nobody notices. But people leave a mail or chat page open for days. There it goes like this:\n\n- In the morning the page is quick.\n- By the afternoon it stutters.\n- After F5 all is well again, for a while.\n\nThat last point is the best clue. Loading the page again empties its memory.\n\nReading the code seldom shows the forgotten arrow. The **Memory** panel does.',
    },
    {
      kind: 'code',
      heading: 'A page with a leak',
      language: 'html',
      code: PHOTOS,
      caption: 'With [[replaceChildren]], each new photo takes the place of the old one. On the page there is only ever one. So why does the memory grow? The answer is in this code.',
    },
    {
      kind: 'steps',
      heading: 'The method: two photos, ten clicks',
      steps: [
        { title: '1. Warm up', detail: 'Do the action once. The first time, a page often loads things that it may keep.' },
        { title: '2. Take the first snapshot', detail: 'In the **Memory** panel, leave **Heap snapshot** chosen, and click **Take snapshot**. Chrome clears away all rubbish first. So only what is really held appears in the list.' },
        { title: '3. Repeat the action ten times', detail: 'Ten is a good number, because you can recognise it later. Do not pick something that should grow, such as writing ten messages.' },
        { title: '4. Take the second snapshot', detail: 'Click the round button at the top left.' },
        { title: '5. Look for ten', detail: 'Did something grow by exactly ten? Then each action leaves one behind.' },
      ],
    },
    {
      kind: 'devtools',
      heading: 'Following the leak to its line',
      intro: 'The photo page, after one click and then ten more.',
      steps: [
        { panel: 'Memory', page: 'Photo viewer\n[ Next photo ]\nPhoto 1', rows: [{ text: 'Select profiling type' }, { text: '  (•) Heap snapshot', here: true }, { text: '  ( ) Allocations on timeline' }, { text: '  ( ) Allocation sampling' }, { text: '  ( ) Detached elements' }], side: { title: 'Total JS heap size', rows: [{ text: '3.2 MB' }] }, note: 'The start of the Memory panel. Below the four choices you see how much the page holds right now. You need only the first choice. Click **Take snapshot**.' },
        { panel: 'Memory', page: PHOTO_PAGE, rows: [{ text: 'Heap snapshots' }, { text: '  Snapshot 1 (2.3 MB)' }, { text: '  Snapshot 2 (2.5 MB)', here: true }], note: 'You clicked ten times, and took the second one. It is a little larger. That alone proves nothing, for memory always goes up and down a bit.' },
        { panel: 'Memory', page: PHOTO_PAGE, columns: ['Constructor', '# New', '# Deleted', '# Delta'], rows: [{ text: ['Detached <section>', '10', '0', '+10'], tone: 'warning', here: true }, { text: ['Detached Text', '10', '0', '+10'], tone: 'warning' }], note: 'At the top, you change **Summary** to **Comparison**. Then you type `detached` into the filter box. Ten new sections, none deleted. Ten clicks, ten leftovers: that is no accident.' },
        { panel: 'Memory', page: PHOTO_PAGE, columns: SNAPSHOT, rows: [{ text: ['▼ Detached <section> ×10', '7', '9.9 kB'] }, { text: ['    Detached <section> @64361', '7', '1.0 kB'], here: true }, { text: ['    Detached <section> @112489', '7', '1.0 kB'] }], note: 'Back in **Summary**. You open the small triangle, and click one of the ten. The number after the `@` is only its name tag.' },
        { panel: 'Memory', page: PHOTO_PAGE, columns: SNAPSHOT, rows: [{ text: ['    Detached <section> @64361', '7', '1.0 kB'], here: true }], side: { title: 'Retainers', rows: [{ text: '▼ [0] in Array' }, { text: '  ▼ seen in system / Context', tone: 'warning' }, { text: '    ▼ …' }] }, note: 'The lower part is called **Retainers**. Read it from the top: the element is number 0 in a list, and that list is called `seen`. Here is the culprit. Everything below belongs to Chrome, and you can ignore it.' },
        { panel: 'Sources', page: PHOTO_PAGE, rows: [{ line: 13, text: '  stage.replaceChildren(photo);' }, { line: 14, text: '  seen.push(photo);', here: true }, { line: 15, text: '}' }], note: 'You search the code for `seen`. Every photo goes into this list, and nobody ever reads it. Delete the line, and the leak is gone.' },
      ],
    },
    {
      kind: 'text',
      heading: 'The words in the table',
      body: '- **Constructor**: what kind of thing it is, such as `Array`, `Detached <section>` or `(string)`. Names in round brackets belong to the browser itself.\n- **×10**: how many of them there are.\n- **Shallow size**: the memory of the thing alone.\n- **Retained size**: the memory that becomes free when this thing goes. That includes everything that only it holds.\n- **Distance**: how many arrows lie between the start and this thing.\n- **# Delta**, in Comparison: the [[delta]], new ones minus deleted ones.\n\nA snapshot has thousands of rows, even for a tiny page. Nobody reads them all. Use the filter, and look for your own names and for `Detached`.',
    },
    {
      kind: 'text',
      heading: 'Where forgotten arrows hide',
      body: 'Nearly always it is one of these three:\n\n- **A list or an object that only grows**, as in the photo page. Take things out when they are no longer needed, or keep only the last fifty.\n- **A listener on something that stays.** `document` and `window` live as long as the page. A listener on them lives just as long, with everything that it uses.\n- **A timer that nobody stops.** [[setInterval]] goes on until you call `clearInterval`. Its function is kept, and so is everything it uses.\n\nA listener on the element **itself** is harmless. When the element goes, its listeners go too.',
    },
    {
      kind: 'code',
      heading: 'Clean up when you close',
      language: 'js',
      code: 'function openPhoto(photo) {\n  function onKey(event) {\n    if (event.key === "Escape") {\n      close();\n    }\n  }\n  document.addEventListener("keydown", onKey);\n\n  function close() {\n    photo.remove();\n    document.removeEventListener("keydown", onKey); // the same function!\n  }\n}',
      caption: 'Whoever opens something also tidies up. `removeEventListener` needs the same event name and the **same function**. So give the function a name. A new arrow function that looks alike is another function, and nothing is removed.',
    },
    {
      kind: 'trace',
      heading: 'A timer that nobody stops',
      intro: 'A model with a list of running timers. The page "News" is opened and closed twice, but its timer is never stopped.',
      code: `const running = [];
function openNews(visit) {
  running.push("timer of visit " + visit);
}
function closeNews() {
  console.log("News closed");
}
openNews(1);
closeNews();
openNews(2);
closeNews();
console.log("Still running: " + running.length);`,
      steps: [
        { line: 1, say: 'At first, no timer is running.', vars: { running: '[]' } },
        { line: 3, say: 'The first visit starts a timer.', vars: { running: '["timer of visit 1"]' } },
        { line: 6, say: 'The news page closes. It looks closed, but nobody has stopped the timer.', vars: { running: '["timer of visit 1"]' }, out: 'News closed' },
        { line: 3, say: 'The second visit starts another one. Now there are two.', vars: { running: '["timer of visit 1", "timer of visit 2"]' } },
        { line: 6, say: 'Closed again, and again nothing was stopped.', vars: { running: '["timer of visit 1", "timer of visit 2"]' }, out: 'News closed' },
        { line: 12, say: 'Two timers work for a page that nobody sees. After a day it may be hundreds. They cost memory **and** time.', vars: { running: '["timer of visit 1", "timer of visit 2"]' }, out: 'Still running: 2' },
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'The quick way for elements',
      body: 'In the start view of the Memory panel, the fourth choice is **Detached elements**. Choose it, and click the button to take it.\n\nYou get a short list of all elements that are off the page but still kept. It does not tell you who keeps them. For that you need a heap snapshot.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Not everything that grows is a leak',
      body: 'A page may keep things on purpose: pictures that it will need again, or the messages of a chat.\n\nIt is a leak when it grows with **every** repeat and **never** stops. So repeat the action once more, and take a third snapshot. Ten more again? Then it is one.\n\nAnother trap: an element that you print with `console.log` is kept by the Console. Empty the Console before you take a snapshot.',
    },
    {
      kind: 'steps',
      heading: 'Try it in your own browser',
      steps: [
        { title: 'Open the photo page', detail: 'Save it as `practice.html` and open it. Press F12 (Mac: Cmd+Option+I) and choose **Memory**. Is the tab missing? Click `>>`.' },
        { title: 'First snapshot', detail: 'Click "Next photo" once. Then click **Take snapshot**, and wait until the table appears.' },
        { title: 'Ten clicks, second snapshot', detail: 'Click "Next photo" ten times. Click the round button at the top left of the Memory panel.' },
        { title: 'Filter', detail: 'Type `detached` into the box **Filter by class**. You see `Detached <section>`, and `×10` beside it.' },
        { title: 'Ask who keeps them', detail: 'Open the triangle, and click one of the rows. In the part **Retainers** below, find the name `seen`.' },
        { title: 'Repair, and prove it', detail: 'Delete the line `seen.push(photo);`. Save, press F5 (Mac: Cmd+R), and do the same again. The filter now finds no sections.' },
      ],
    },
    {
      kind: 'summary',
      points: [
        'A page that gets slower by the hour, and is quick again after F5, probably has a leak.',
        'Take a snapshot, repeat one action ten times, take another. Look for what grew by ten.',
        '`Detached` elements are off the page, but something still holds them.',
        'Retainers says who: read it from the top, and look for a name of your own.',
        'Empty your lists, remove listeners from `document`, and stop your timers.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Calling it a leak after one look at the size.', why: 'Memory goes up and down all the time. JavaScript clears away only now and then.', fix: 'Compare two snapshots, with the same action repeated in between.' },
    { mistake: 'Removing a listener with a new function that looks the same.', why: 'Two functions with equal text are still two functions. The browser finds nothing to remove, and says nothing.', fix: 'Give the function a name, and use that name for adding and for removing.' },
    { mistake: 'Setting one variable to null and expecting the object to go.', why: 'Another list or listener may still point to it.', fix: 'Look at the Retainers. Every arrow has to go.' },
    { mistake: 'Trying to understand every row of a snapshot.', why: 'Most rows belong to the browser itself.', fix: 'Filter for `detached`, or for a name from your own code.' },
  ],
  realWorld: [
    'Screens in shops and stations show the same page for weeks. A tiny leak is enough to stop them in the end.',
    'Mail and map pages are seldom loaded again. Their makers compare snapshots before every new version.',
    '"Please restart the app once a day" often means: there is a leak, and nobody has looked for it.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'compare-snapshots',
      title: 'Warm-up: Compare Two Snapshots',
      brief: 'The Comparison table as a list. Write three functions that find the leak in it.',
      difficulty: 2,
      xp: 70,
      hints: [
        'Job 1: `return row.added - row.deleted;`',
        'Job 2: inside the loop, `if (delta(row) === clicks) { names.push(row.name); }`.',
        'Job 3: the same loop, with the question `if (row.name.includes("Detached") && delta(row) > 0)`.',
      ],
      starterCode: '// Between the two snapshots, somebody clicked ten times.\nconst rows = [\n  { name: "(string)", added: 44, deleted: 41 },\n  { name: "Detached <section>", added: 10, deleted: 0 },\n  { name: "Detached <p>", added: 6, deleted: 6 },\n  { name: "Order", added: 12, deleted: 2 },\n  { name: "Array", added: 9, deleted: 8 },\n];\n\n// 1. The delta of a row: the added ones minus the deleted ones.\nfunction delta(row) {\n  return 0;\n}\n\n// 2. The names of the rows that grew by exactly the number of clicks.\nfunction suspects(list, clicks) {\n  const names = [];\n  // your loop here\n  return names;\n}\n\n// 3. The names of rows with "Detached" in them that did grow.\n//    name.includes("Detached") is true when the text contains that word.\nfunction leftBehind(list) {\n  const names = [];\n  // your loop here\n  return names;\n}\n\nconsole.log("delta:", delta(rows[0]));\nconsole.log("suspects:", suspects(rows, 10));\nconsole.log("left behind:", leftBehind(rows));\n',
      tests: [
        givesBack('delta', 'delta({ name: "a", added: 44, deleted: 41 })', 3, '1. 44 added and 41 deleted make a delta of 3'),
        givesBack('delta-minus', 'delta({ name: "a", added: 1, deleted: 5 })', -4, '1. 1 added and 5 deleted make a delta of -4'),
        givesBack('suspects', 'suspects(rows, 10)', ['Detached <section>', 'Order'], '2. Two rows grew by ten: Detached <section> and Order'),
        givesBack('suspects-3', 'suspects(rows, 3)', ['(string)'], '2. With three clicks it would be (string)'),
        givesBack('left', 'leftBehind(rows)', ['Detached <section>'], '3. Only Detached <section> was left behind'),
      ],
      solution: 'const rows = [\n  { name: "(string)", added: 44, deleted: 41 },\n  { name: "Detached <section>", added: 10, deleted: 0 },\n  { name: "Detached <p>", added: 6, deleted: 6 },\n  { name: "Order", added: 12, deleted: 2 },\n  { name: "Array", added: 9, deleted: 8 },\n];\n\nfunction delta(row) {\n  return row.added - row.deleted;\n}\n\nfunction suspects(list, clicks) {\n  const names = [];\n  for (const row of list) {\n    if (delta(row) === clicks) {\n      names.push(row.name);\n    }\n  }\n  return names;\n}\n\nfunction leftBehind(list) {\n  const names = [];\n  for (const row of list) {\n    if (row.name.includes("Detached") && delta(row) > 0) {\n      names.push(row.name);\n    }\n  }\n  return names;\n}\n\nconsole.log("delta:", delta(rows[0]));\nconsole.log("suspects:", suspects(rows, 10));\nconsole.log("left behind:", leftBehind(rows));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'debug',
      id: 'timers-left-running',
      title: 'The Timers That Stayed',
      brief: 'A page with live scores gets slower with every visit. Use the two tables to find out what stays behind, and repair the code.',
      difficulty: 2,
      xp: 120,
      hints: [
        'The Retainers say who holds the old tables: a timer. So each visit leaves a running timer.',
        '`startTimer` gives back a number, and nobody keeps it. Store it in `timer`: `timer = startTimer(...)`.',
        'In `closeScores`, stop it: `stopTimer(timer);`.',
      ],
      ticket: {
        title: 'The live scores make everything slow',
        reporter: 'Noor, sports news',
        severity: 'high',
        body: 'I open the scores, go back, open them again, all day long. In the evening the page hardly moves. After F5 it is quick again.\n\nI opened and closed the scores ten times between two snapshots.',
      },
      evidence: [
        { label: 'Memory, Comparison', content: 'Constructor        # New   # Deleted   # Delta\nDetached <table>      10           0       +10' },
        { label: 'Memory, Retainers of one table', content: 'Object\ntable in system / Context\n  context in () scores.js:22\n    in the timer of setInterval' },
      ],
      buggyCode: '// A small model of setInterval and clearInterval, so that timers can be counted.\nlet lastNumber = 0;\nlet running = []; // the numbers of all timers that are running\nfunction startTimer(job) {\n  lastNumber = lastNumber + 1;\n  running.push(lastNumber);\n  return lastNumber;\n}\nfunction stopTimer(number) {\n  running = running.filter((n) => n !== number);\n}\n\n// The page with the scores\nlet timer = null;\nlet open = false;\n\nfunction openScores() {\n  const table = { rows: 500 };\n  open = true;\n  // Every second, load the newest scores into the table.\n  startTimer(() => {\n    table.rows = table.rows + 1;\n  });\n}\n\nfunction closeScores() {\n  open = false;\n}\n\nopenScores();\ncloseScores();\nopenScores();\ncloseScores();\nconsole.log("Running timers:", running.length);\n',
      tests: [
        { id: 'open', description: 'While the scores are open, one timer is running', assert: '(() => { closeScores(); running = []; openScores(); const n = running.length; closeScores(); if (n !== 1) throw new Error("Running timers while the scores are open: " + n); return true; })()' },
        { id: 'closed', description: 'After closing, no timer is running', assert: '(() => { running = []; openScores(); closeScores(); if (running.length !== 0) throw new Error("Running timers after closing: " + running.length); return true; })()' },
        { id: 'ten', description: 'After ten visits, still no timer is running', assert: '(() => { running = []; for (let i = 0; i < 10; i++) { openScores(); closeScores(); } if (running.length !== 0) throw new Error("Running timers after ten visits: " + running.length); return true; })()' },
      ],
      rootCause: 'Every visit started a timer, and closing the page did not stop it. The timer held its function, and the function held the table. So ten visits left ten tables and ten timers behind. All ten went on loading scores, every second. Keep the number that starting a timer gives you. You need it to stop the timer.',
      solution: '// A small model of setInterval and clearInterval, so that timers can be counted.\nlet lastNumber = 0;\nlet running = []; // the numbers of all timers that are running\nfunction startTimer(job) {\n  lastNumber = lastNumber + 1;\n  running.push(lastNumber);\n  return lastNumber;\n}\nfunction stopTimer(number) {\n  running = running.filter((n) => n !== number);\n}\n\n// The page with the scores\nlet timer = null;\nlet open = false;\n\nfunction openScores() {\n  const table = { rows: 500 };\n  open = true;\n  // Every second, load the newest scores into the table.\n  timer = startTimer(() => {\n    table.rows = table.rows + 1;\n  });\n}\n\nfunction closeScores() {\n  open = false;\n  stopTimer(timer);\n}\n\nopenScores();\ncloseScores();\nopenScores();\ncloseScores();\nconsole.log("Running timers:", running.length);\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'page',
      id: 'window-that-stays',
      title: 'The Window That Never Quite Closes',
      brief: 'Open the photo and press Escape, three times in a row. The counter says 6 instead of 3. Find out what each visit leaves behind, and repair it.',
      difficulty: 3,
      xp: 140,
      hints: [
        'At the second Escape, two listeners answer: the new one, and the one of the first visit. Both call their own `closePhoto`.',
        'The listener sits on `document`, and that stays. So `closePhoto` has to take it away.',
        'Add this line in `closePhoto`: `document.removeEventListener("keydown", onKey);`.',
      ],
      starter: {
        html: '<h1>Photo</h1>\n<button id="open">Open the photo</button>\n<div id="stage"></div>\n<p id="info">Closed: 0</p>\n',
        css: 'section { padding: 24px; background: #e7f0fa; border-radius: 8px; }\n',
        js: 'const stage = document.querySelector("#stage");\nconst info = document.querySelector("#info");\nlet closed = 0;\n\nfunction openPhoto() {\n  const photo = document.createElement("section");\n  photo.textContent = "A photo of the sea. Press Escape to close it.";\n  stage.replaceChildren(photo);\n\n  function onKey(event) {\n    if (event.key === "Escape") {\n      closePhoto();\n    }\n  }\n  document.addEventListener("keydown", onKey);\n\n  function closePhoto() {\n    photo.remove();\n    closed = closed + 1;\n    info.textContent = "Closed: " + closed;\n    // What was opened above, and is still there?\n  }\n}\n\ndocument.querySelector("#open").addEventListener("click", openPhoto);\n',
      },
      solution: {
        html: '<h1>Photo</h1>\n<button id="open">Open the photo</button>\n<div id="stage"></div>\n<p id="info">Closed: 0</p>\n',
        css: 'section { padding: 24px; background: #e7f0fa; border-radius: 8px; }\n',
        js: 'const stage = document.querySelector("#stage");\nconst info = document.querySelector("#info");\nlet closed = 0;\n\nfunction openPhoto() {\n  const photo = document.createElement("section");\n  photo.textContent = "A photo of the sea. Press Escape to close it.";\n  stage.replaceChildren(photo);\n\n  function onKey(event) {\n    if (event.key === "Escape") {\n      closePhoto();\n    }\n  }\n  document.addEventListener("keydown", onKey);\n\n  function closePhoto() {\n    photo.remove();\n    closed = closed + 1;\n    info.textContent = "Closed: " + closed;\n    document.removeEventListener("keydown", onKey);\n  }\n}\n\ndocument.querySelector("#open").addEventListener("click", openPhoto);\n',
      },
      tests: [
        check('once', 'One visit counts once', `${CLOSED} const before = closedSoFar(); $t.click('#open'); $t.press('body', 'Escape'); const more = closedSoFar() - before; ${fail('more !== 1', "'After one visit, the counter went up by ' + more + '.'")} ${fail("$t.count('section') !== 0", "'The photo is still on the page after Escape.'")}`),
        check('three', 'Three visits count three times', `${CLOSED} const before = closedSoFar(); for (let i = 0; i < 3; i++) { $t.click('#open'); $t.press('body', 'Escape'); } const more = closedSoFar() - before; ${fail('more !== 3', "'After three visits, the counter went up by ' + more + ' instead of 3.'")}`),
        check('idle', 'With no photo open, Escape does nothing', `$t.click('#open'); $t.press('body', 'Escape'); const before = $t.text('#info'); $t.press('body', 'Escape'); const got = $t.text('#info'); ${fail('got !== before', "'No photo was open, but Escape changed the counter to: ' + got")}`),
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'memory-check',
      title: 'Who Holds On to It?',
      brief: 'Decide whether it is a leak, and who is to blame.',
      difficulty: 3,
      xp: 100,
      passThreshold: 0.8,
      hints: ['Look for what grows with every repeat.', 'The top rows of the Retainers hold the name you need.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'Which report sounds most like a memory leak?',
          options: [
            { id: 'a', text: 'The page gets slower during the day, and is quick again after F5' },
            { id: 'b', text: 'One button always needs two seconds, also right after loading', feedback: 'Always the same time means: slow code. Record it in the Performance panel.' },
            { id: 'c', text: 'The pictures appear late', feedback: 'That is about loading. Look in the Network panel.' },
          ],
          correct: ['a'],
          explanation: 'A leak grows with time and use. Loading the page again empties the memory, so it starts from zero.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'You opened and closed a menu ten times between two snapshots. Which row is suspicious?',
          code: 'Constructor        # New   # Deleted   # Delta\n(string)              52          49        +3\nDetached <ul>         10           0       +10\n<div>                 20          20         0',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: 'Detached <ul>' },
            { id: 'b', text: '(string)', feedback: 'Three more texts are nothing special. Names in round brackets mostly belong to the browser.' },
            { id: 'c', text: '<div>', feedback: 'Twenty came and twenty went. That is exactly as it should be.' },
          ],
          correct: ['a'],
          explanation: 'Ten times opened, ten lists left behind, and none deleted. They are off the page, but something holds them.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading',
          prompt: 'These are the Retainers of a detached element. Where do you search in your code?',
          code: 'Object\n[4] in Array\n  history in system / Context\n    …',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: 'Wherever something is put into the list history' },
            { id: 'b', text: 'For a list called Array', feedback: 'Array is only the kind of thing. Its name stands one row below.' },
            { id: 'c', text: 'In line 4', feedback: '`[4]` is the place in the list, not a line number.' },
          ],
          correct: ['a'],
          explanation: 'Read from the top: the element is number 4 in a list, and the name of the list is `history`.',
        },
        {
          id: 'q4', type: 'choice', style: 'code-reading',
          prompt: 'Why does this not remove the listener?',
          code: 'document.addEventListener("keydown", () => close());\ndocument.removeEventListener("keydown", () => close());',
          options: [
            { id: 'a', text: 'The second line has a new function, not the one that was added' },
            { id: 'b', text: 'Listeners on document can never be removed', feedback: 'They can, with the same function that was added.' },
            { id: 'c', text: 'The event must be called "Escape"', feedback: 'Escape is a key. The event is called "keydown".' },
          ],
          correct: ['a'],
          explanation: 'Both functions have the same text, but they are two different ones. Give the function a name, and use it in both lines.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'You remove an element that has a click listener of its own. Nothing else points to it. What about the listener?',
          options: [
            { id: 'a', text: 'It goes away together with the element' },
            { id: 'b', text: 'It stays forever, and you have to remove it by hand', feedback: 'That is true for listeners on `document` or `window`, because those stay.' },
            { id: 'c', text: 'It moves to the next element', feedback: 'A listener stays with its own element.' },
          ],
          correct: ['a'],
          explanation: 'The listener belongs to the element. When nobody can reach the element, both are cleared away.',
        },
      ],
    },
  ],
  masteryRequires: ['timers-left-running', 'window-that-stays', 'memory-check'],
};

/* ================================================================== */
/* devtools.lighthouse                                                  */
/* ================================================================== */

const EXAMPLE_PAGE = 'https://example.com\nExample Domain …';
const SCORES: DevtoolsRow[] = [
  { text: '( 99 )   Performance', tone: 'good' },
  { text: '( 96 )   Accessibility', tone: 'good' },
  { text: '( 100 )  Best Practices', tone: 'good' },
  { text: '( 80 )   SEO', tone: 'warning' },
];

const lighthouse: Lesson = {
  estimatedMinutes: 45,
  objectives: [
    { id: 'o1', text: 'Start a Lighthouse report with settings that fit your question.' },
    { id: 'o2', text: 'Read the scores, the colours and the list of faults.' },
    { id: 'o3', text: 'Decide what to repair first.' },
    { id: 'o4', text: 'Say what a good score does not prove.' },
  ],
  newTerms: [
    { term: 'Lighthouse', plain: 'A part of Chrome that tests a page by itself and writes a report with scores from 0 to 100.' },
    { term: 'audit', plain: 'One single test in the report, such as "Do all pictures have a text?"' },
    { term: 'SEO', plain: 'Everything that helps search machines to find and understand a page.' },
    { term: 'meta description', plain: 'One or two sentences about the page, in its head. Search machines often show them below the title.' },
    { term: 'FCP', plain: 'First Contentful Paint: the time until the first text or picture appears.' },
    { term: 'LCP', plain: 'Largest Contentful Paint: the time until the biggest thing on the screen has appeared.', concept: 'web-vitals' },
    { term: 'contrast ratio', plain: 'A number from 1 to 21 that says how far apart in brightness two colours are. Normal text needs at least 4.5.', concept: 'contrast-ratio' },
    { term: 'HTTPS', plain: 'The safe way to load a page. Its address begins with https://, and nobody on the way can read along.', concept: 'tls' },
    { term: 'TBT', plain: 'Total Blocking Time: how long the page was too busy to answer a click while it loaded.' },
    { term: 'CLS', plain: 'Cumulative Layout Shift: a number for how much the page jumps around by itself.', concept: 'web-vitals' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'The yearly check of a car',
      intro: 'Your car drives, so all seems well. Still, somebody checks it from time to time: lights, brakes, tyres. At the end you get a sheet with ticks and crosses.',
      pairs: [
        { icon: '🔧', everyday: 'The mechanic with a fixed list', idea: '[[Lighthouse]], which runs the same tests on every page' },
        { icon: '✅', everyday: 'One line on the list: "Left light works"', idea: 'An [[audit]]' },
        { icon: '📋', everyday: 'The sheet with the result', idea: 'The report with its scores' },
        { icon: '🛑', everyday: 'Brakes first, scratches later', idea: 'You decide what to repair first' },
        { icon: '🧭', everyday: 'The sheet does not say whether you like the car', idea: 'A good score does not mean that the page is useful' },
      ],
      limits: 'A car passes or fails. A Lighthouse score goes from 0 to 100, and it changes a little from test to test.',
    },
    {
      kind: 'text',
      heading: 'What Lighthouse does for you',
      body: 'So far you looked for faults one by one. [[Lighthouse]] does a whole round at once. It loads the page, runs more than a hundred tests, and writes a report.\n\nThe report has four parts:\n\n- **Performance**: how quickly does the page appear?\n- **Accessibility**: can everybody read and use it?\n- **Best practices**: does it do things in a safe, modern way?\n- **SEO**: can search machines understand it? [[SEO]] stands for "search engine optimization".\n\nIt is a good start for a page that you do not know, and a good last look before you show your own.',
    },
    {
      kind: 'steps',
      heading: 'Make a report',
      steps: [
        { title: 'Use an Incognito window', detail: 'Ctrl+Shift+N (Mac: Cmd+Shift+N). Extensions would change the result, and most of them are switched off there.' },
        { title: 'Open the page', detail: 'Its address must begin with `http://` or `https://`. A file from your disk does not work: the button stays grey.' },
        { title: 'Open the panel', detail: 'Press F12 (Mac: Cmd+Option+I), and choose **Lighthouse**. Often it hides behind the `>>` sign.' },
        { title: 'Choose', detail: 'Leave **Mode** at Navigation. Under **Device**, take Mobile first. Most visitors come with a phone, and the test is stricter. Keep the ticks under **Categories**.' },
        { title: 'Start, and keep your hands off', detail: 'Click **Analyze page load**. The page loads again and changes its size. Do not click in it, and stay in this tab. After less than a minute the report is there.' },
      ],
    },
    {
      kind: 'devtools',
      heading: 'The report of a tiny page',
      intro: 'The page is `https://example.com`. The scores come from one test. Yours may differ.',
      steps: [
        { panel: 'Lighthouse', page: 'practice.html, from your own disk', rows: [{ text: 'Generate a Lighthouse report          ( Analyze page load )', tone: 'off' }, { text: 'Can only audit pages on HTTP or HTTPS. Navigate to a different page.', tone: 'error', here: true }], note: 'With a file from your disk, the button is grey, and Chrome tells you why. So take a page with a real address.' },
        { panel: 'Lighthouse', page: EXAMPLE_PAGE, rows: [{ text: 'Generate a Lighthouse report          ( Analyze page load )', here: true }, { text: 'Mode         (•) Navigation (default)  ( ) Timespan  ( ) Snapshot' }, { text: 'Device       (•) Mobile  ( ) Desktop' }, { text: 'Categories   [x] Performance  [x] Accessibility' }, { text: '             [x] Best practices  [x] SEO' }], note: 'Now the button is blue. You click it, and wait.' },
        { panel: 'Lighthouse', page: EXAMPLE_PAGE, rows: SCORES, note: 'Four circles with four scores. Green means 90 to 100, orange 50 to 89, red 0 to 49. Click a circle to jump to its part of the report.' },
        { panel: 'Lighthouse', page: EXAMPLE_PAGE, rows: [{ text: 'METRICS' }, { text: '● First Contentful Paint     0.8 s', tone: 'good' }, { text: '● Largest Contentful Paint   0.9 s', tone: 'good' }, { text: '● Total Blocking Time        90 ms', tone: 'good' }, { text: '● Cumulative Layout Shift    0', tone: 'good' }, { text: '● Speed Index                0.8 s', tone: 'good' }], note: 'The part Performance. The score is worked out from these five measured times. Below them, **Insights** and **Diagnostics** say what you could do.' },
        { panel: 'Lighthouse', page: EXAMPLE_PAGE, rows: [{ text: '▲ Document does not have a meta description', tone: 'error', here: true }, { text: '▲ Links do not have descriptive text', tone: 'error' }, { text: '▶ Passed audits' }], note: 'The part SEO: here are the missing 20 points. Each line is one [[audit]]. The ones that failed stand at the top.' },
        { panel: 'Lighthouse', page: EXAMPLE_PAGE, rows: [{ text: '▲ Document does not have a main landmark.', tone: 'error', here: true }, { text: '    One main landmark helps screen reader users navigate a web page.' }, { text: '    Failing Elements:  <html>' }], note: 'You click a line in the part Accessibility, and it opens. It says why this matters, and **which element** failed. Click the element, and you land in the Elements panel.' },
      ],
    },
    {
      kind: 'text',
      heading: 'The five times behind Performance',
      body: '- **First Contentful Paint** ([[FCP]]): when did anything appear?\n- **Largest Contentful Paint** ([[LCP]]): when did the biggest thing appear? That is usually a picture or a heading.\n- **Total Blocking Time** ([[TBT]]): how long was the page too busy to answer a click?\n- **Cumulative Layout Shift** ([[CLS]]): how much did things jump around?\n- **Speed Index**: how quickly did the visible part fill up?\n\nTotal Blocking Time, Largest Contentful Paint and Cumulative Layout Shift count most.\n\nYou know how to find the reasons. Is LCP late? Then look at the waterfall in the Network panel. Does the page jump? Often a picture has no `width` and `height`, so the browser cannot keep its place free.',
    },
    {
      kind: 'text',
      heading: 'What to repair first',
      body: 'A report can have thirty lines. Do not start at the top and work down. Ask two questions for each line:\n\n1. **Whom does it hurt?** A button without a name shuts somebody out completely. A tenth of a second is hardly noticed.\n2. **How much work is it?** A missing `alt` takes a minute. Another way of loading pictures takes a day.\n\nSo begin with things that shut people out **and** are quick to repair. Then come things that hurt a lot but take longer. Small things come last, or never.\n\nAfter each repair, run the report again. So you see what it changed.',
    },
    {
      kind: 'code',
      heading: 'Four quick repairs',
      language: 'html',
      code: '<!-- "Image elements do not have [alt] attributes" -->\n<img src="cake.jpg" alt="Chocolate cake with cherries" width="400" height="300">\n\n<!-- "Form elements do not have associated labels" -->\n<label for="mail">Your email</label>\n<input id="mail" type="email">\n\n<!-- "Links do not have descriptive text" -->\n<a href="prices.html">See all prices</a>      <!-- not: "Click here" -->\n\n<!-- "Document does not have a meta description": this one goes into the head -->\n<meta name="description" content="Fresh cakes, baked every morning in Bergen.">',
      caption: 'The comments show the words of the report. `width` and `height` at the picture also keep its place free, so nothing jumps. The [[meta description]] tells search machines what the page is about.',
    },
    {
      kind: 'pipeline',
      heading: 'From a report to a better page',
      intro: 'One round of work with a report. Repeat it until you are content.',
      stages: [
        { name: 'Measure', detail: 'Make a report, and write down the scores.', view: 'Accessibility   71' },
        { name: 'Choose', detail: 'Pick one fault that hurts people and is quick to repair.', view: '▲ Buttons do not have an accessible name' },
        { name: 'Repair', detail: 'Change only this one thing.', view: '<button aria-label="Close">×</button>' },
        { name: 'Measure again', detail: 'The same page, the same settings. The line should be among the passed ones now.', view: 'Accessibility   79' },
        { name: 'Look for yourself', detail: 'Use the page with the keyboard, and on a phone. No report does that for you.', view: 'Tab, Tab, Enter   works' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Why the score jumps up and down',
      body: 'Run the same test twice, and Performance may show 84 and then 91. Nobody changed the page. Your computer was busier, or the connection was slower. The report says so itself: "Values are estimated and may vary."\n\nSo run it three times and take the middle number. Do not celebrate three points more, and do not panic about three less.',
    },
    {
      kind: 'callout',
      tone: 'insight',
      title: '100 points do not mean: perfect',
      body: 'Lighthouse finds only what a program can measure. It sees that a picture has an `alt`. It does not see that the text says "picture123".\n\nIt does not notice that your shop has no "Pay" button, or that nobody understands your menu. So the report lists things to check by hand, below "Additional items to manually check". Use the page yourself as well.',
    },
    {
      kind: 'text',
      heading: 'The other choices',
      body: 'Under **Mode** there are two more:\n\n- **Timespan**: you start it, use the page, and stop it. Good for what happens after clicks.\n- **Snapshot**: tests the page just as it is now, for example with an open menu. It measures no loading time.\n\n**Agentic browsing** is a new category. It asks whether AI programs can use the page. It is still being worked on, so you can leave it without a tick.\n\nThe three dots at the top right of a report let you save or print it.\n\nFor a page that is public, `https://pagespeed.web.dev` runs the same test on a computer of Google. If enough people visit the page, you also see what **real** visitors measured there.',
    },
    {
      kind: 'steps',
      heading: 'Try it in your own browser',
      steps: [
        { title: 'Open a tiny page', detail: 'In an Incognito window, open `https://example.com`. Press F12 (Mac: Cmd+Option+I), and choose **Lighthouse**.' },
        { title: 'First report', detail: 'Choose Mobile, and click **Analyze page load**. Note the four scores. They may differ from the drawing above.' },
        { title: 'Open a fault', detail: 'Scroll to SEO, and click the line about the description. Read why it matters.' },
        { title: 'A second report', detail: 'Click the plus sign at the top left, and run the same test once more. Compare Performance. Is it the same number?' },
        { title: 'Test a big page', detail: 'Do the same with the page of a newspaper or a shop. Find the three faults that you would repair first.' },
      ],
    },
    {
      kind: 'summary',
      points: [
        'Lighthouse tests a page by itself, and gives scores for speed, accessibility, good habits and search machines.',
        'Green begins at 90, orange at 50. Every failed line says which element is to blame.',
        'Repair first what shuts people out and is quick to do.',
        'Scores go up and down a little. Run the test three times, and take the middle one.',
        'A program cannot tell whether your page is useful. Test it yourself as well.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Testing with ten extensions switched on.', why: 'They add code of their own to the page, and the score gets worse for reasons that are not yours.', fix: 'Use an Incognito window.' },
    { mistake: 'Working for days to get from 97 to 100.', why: 'No visitor will notice. Meanwhile, real faults wait.', fix: 'Stop when everything important is green, and ask people who use the page.' },
    { mistake: 'Writing `alt="image"` only to please the test.', why: 'The line turns green, but a blind visitor learns nothing.', fix: 'Describe what the picture shows, as if you were on the phone.' },
    { mistake: 'Testing Desktop only.', why: 'A phone is slower, and its connection as well. The report looks better than life.', fix: 'Test Mobile first. Look at Desktop afterwards.' },
  ],
  realWorld: [
    'Many teams run Lighthouse by a program before every new version. If a score falls too far, the version has to wait.',
    'Agencies show customers a report before and after their work. Now you can read both.',
    'In many countries, shops and public offices must have pages that everybody can use. A report is a first check, not the last.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'read-the-report',
      title: 'Warm-up: Read the Report',
      brief: 'A small report as data. Write three functions that turn it into a plan.',
      difficulty: 1,
      xp: 60,
      hints: [
        'Job 1: first `if (score >= 90) { return "green"; }`, then the same with 50 and "orange". At the end comes `return "red";`.',
        'Job 2: inside the loop, `if (!audit.passed) { titles.push(audit.title); }`.',
        'Job 3: inside the loop, `if (category.score < worst.score) { worst = category; }`. After it comes `return worst.name;`.',
      ],
      starterCode: 'const categories = [\n  { name: "Performance", score: 91 },\n  { name: "Accessibility", score: 48 },\n  { name: "SEO", score: 80 },\n];\nconst audits = [\n  { title: "Images have alt", passed: false },\n  { title: "Page has a title", passed: true },\n  { title: "Buttons have a name", passed: false },\n];\n\n// 1. 90 and more is "green", 50 to 89 is "orange", less is "red".\nfunction colourOf(score) {\n  return "";\n}\n\n// 2. Give back the titles of all audits that did not pass.\nfunction failedOnes(list) {\n  const titles = [];\n  // your loop here\n  return titles;\n}\n\n// 3. Give back the name of the category with the lowest score.\nfunction weakest(list) {\n  let worst = list[0];\n  // your loop here\n  return worst.name;\n}\n\nconsole.log("SEO is", colourOf(80));\nconsole.log("failed:", failedOnes(audits));\nconsole.log("look first at:", weakest(categories));\n',
      tests: [
        givesBack('green', 'colourOf(90)', 'green', '1. 90 is green'),
        givesBack('orange', 'colourOf(89)', 'orange', '1. 89 is orange'),
        givesBack('orange-low', 'colourOf(50)', 'orange', '1. 50 is orange too'),
        givesBack('red', 'colourOf(49)', 'red', '1. 49 is red'),
        givesBack('failed', 'failedOnes(audits)', ['Images have alt', 'Buttons have a name'], '2. Two audits did not pass'),
        givesBack('weakest', 'weakest(categories)', 'Accessibility', '3. The weakest category is Accessibility'),
      ],
      solution: 'const categories = [\n  { name: "Performance", score: 91 },\n  { name: "Accessibility", score: 48 },\n  { name: "SEO", score: 80 },\n];\nconst audits = [\n  { title: "Images have alt", passed: false },\n  { title: "Page has a title", passed: true },\n  { title: "Buttons have a name", passed: false },\n];\n\nfunction colourOf(score) {\n  if (score >= 90) {\n    return "green";\n  }\n  if (score >= 50) {\n    return "orange";\n  }\n  return "red";\n}\n\nfunction failedOnes(list) {\n  const titles = [];\n  for (const audit of list) {\n    if (!audit.passed) {\n      titles.push(audit.title);\n    }\n  }\n  return titles;\n}\n\nfunction weakest(list) {\n  let worst = list[0];\n  for (const category of list) {\n    if (category.score < worst.score) {\n      worst = category;\n    }\n  }\n  return worst.name;\n}\n\nconsole.log("SEO is", colourOf(80));\nconsole.log("failed:", failedOnes(audits));\nconsole.log("look first at:", weakest(categories));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'page',
      id: 'raise-the-score',
      title: 'Raise the Score',
      brief: 'A bakery got 52 points for accessibility. The comment at the top of the HTML lists the five failed audits. Repair them all.',
      difficulty: 2,
      xp: 130,
      hints: [
        'Picture: add `alt="..."` with a few words about the cake, and `width="200" height="120"`.',
        'Field: give the input an id, such as `id="mail"`, and write `<label for="mail">Your email</label>` above it. Button: `aria-label="Close"`.',
        'Contrast: in the CSS, make the colour of `.note` darker, such as `#555555`. Link: write where it leads, such as "See all prices".',
      ],
      starter: {
        html: '<!-- Lighthouse, failed audits:\n  1. Image elements do not have [alt] attributes\n     (and no explicit width and height)\n  2. Form elements do not have associated labels\n  3. Buttons do not have an accessible name      (the one with the cross)\n  4. Links do not have descriptive text\n  5. Background and foreground colors do not have\n     a sufficient contrast ratio                 (.note, in the CSS)\n-->\n<h1>Bakery</h1>\n<img src="cake.jpg">\n<p class="note">Fresh every morning from seven.</p>\n<p>Our cakes cost less than you think. <a href="prices.html">Click here</a></p>\n<input type="email">\n<button id="send">Send me the news</button>\n<button id="close"><span aria-hidden="true">×</span></button>\n',
        css: 'body { background: #ffffff; font-family: sans-serif; }\n.note { color: #c8c8c8; }\n',
      },
      solution: {
        html: '<h1>Bakery</h1>\n<img src="cake.jpg" alt="Chocolate cake with cherries" width="200" height="120">\n<p class="note">Fresh every morning from seven.</p>\n<p>Our cakes cost less than you think. <a href="prices.html">See all prices</a></p>\n<label for="mail">Your email</label>\n<input id="mail" type="email">\n<button id="send">Send me the news</button>\n<button id="close" aria-label="Close"><span aria-hidden="true">×</span></button>\n',
        css: 'body { background: #ffffff; font-family: sans-serif; }\n.note { color: #555555; }\n',
      },
      tests: [
        check('alt', '1. The picture has a text that says what it shows', `const alt = ($t.attr('img', 'alt') || '').trim(); ${fail("alt === ''", "'The picture has no alt text yet.'")} ${fail('alt.length < 5 || /^(image|picture|photo)$/i.test(alt)', "'The alt text is \"' + alt + '\". Say what the picture shows.'")}`),
        check('size', '1. The picture has a width and a height', `${fail("!$t.attr('img', 'width') || !$t.attr('img', 'height')", "'The img tag has no width or no height.'")}`),
        check('label', '2. The email field has a label', `const input = $t.q('input'); const label = $t.all('label').find((l) => (input.id && l.getAttribute('for') === input.id) || l.contains(input)); ${fail('!label', "'No label belongs to the field. The for of the label must be the id of the input.'")} ${fail("label.textContent.trim() === ''", "'The label is empty.'")}`),
        check('name', '3. The button with the cross has a name', `const name = ($t.attr('#close', 'aria-label') || '').trim(); ${fail('name.length < 3', "'The button has no aria-label yet. A screen reader only says: button.'")}`),
        check('link', '4. The link says where it leads', `const text = $t.text('a').trim(); ${fail('/^(click )?here$|^more$|^$/i.test(text)', "'The link says: \"' + text + '\". Somebody who hears only this does not know where it leads.'")}`),
        drawn('contrast', '5. The note is easy to read (contrast at least 4.5)', { check: 'contrast', selector: '.note', min: 4.5 }),
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'order',
      id: 'repair-order',
      title: 'What Comes First?',
      brief: 'Five faults of a shop page. Put them in the order in which you would repair them: first what shuts people out, last what nobody notices.',
      difficulty: 2,
      xp: 80,
      hints: ['Who cannot buy anything at all because of this fault?', 'If two faults hurt equally, take the quick one first.'],
      items: [
        { id: 'pay', label: 'The "Pay" button has no name for screen readers', detail: 'One minute of work' },
        { id: 'keyboard', label: 'The menu opens only with a mouse', detail: 'Half a day of work' },
        { id: 'lcp', label: 'The biggest picture appears after 6 seconds', detail: 'Half a day of work' },
        { id: 'meta', label: 'The page has no description for search machines', detail: 'Five minutes of work' },
        { id: 'tiny', label: 'A file could be 2 kB smaller', detail: 'An hour of work' },
      ],
      orderingRules: [
        { before: 'pay', after: 'keyboard', reason: 'Both shut people out. But the button takes a minute, so it comes first.' },
        { before: 'keyboard', after: 'lcp', reason: 'A slow picture is annoying. A menu that does not open stops people completely.' },
        { before: 'lcp', after: 'meta', reason: 'Six seconds of waiting hurt every visitor. The description only matters to search machines.' },
        { before: 'meta', after: 'tiny', reason: 'The description is quick to write and helps people to find the page. Two kilobytes nobody notices.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'lighthouse-check',
      title: 'What Does the Report Say?',
      brief: 'Read parts of reports, and decide what follows from them.',
      difficulty: 2,
      xp: 90,
      passThreshold: 0.8,
      hints: ['The report shows the element that is to blame.', 'Ask what a program can measure, and what it cannot.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'The button "Analyze page load" is grey. In the address bar stands `file:///C:/practice.html`. Why?',
          options: [
            { id: 'a', text: 'Lighthouse needs a page whose address begins with http:// or https://' },
            { id: 'b', text: 'The page has too many faults', feedback: 'Lighthouse has not looked at the page yet. It cannot even start.' },
            { id: 'c', text: 'You must pay for Lighthouse', feedback: 'It is free, and part of Chrome.' },
          ],
          correct: ['a'],
          explanation: 'Chrome writes it below the heading: "Can only audit pages on HTTP or HTTPS."',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'On Monday, Performance says 88. On Tuesday it says 85. Nobody changed the page. What do you do?',
          options: [
            { id: 'a', text: 'Run the test a few times, and take the middle number' },
            { id: 'b', text: 'Look for the fault that somebody made on Monday night', feedback: 'Nobody changed anything. Small jumps are normal.' },
            { id: 'c', text: 'Delete some pictures', feedback: 'You do not know yet whether anything is wrong at all.' },
          ],
          correct: ['a'],
          explanation: 'The times depend on your computer and the connection. Only bigger changes, seen several times, mean something.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading',
          prompt: 'Which repair makes this line go away?',
          code: '▲ Form elements do not have associated labels\n    Failing Elements:  <input id="city">',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: '<label for="city">City</label>' },
            { id: 'b', text: '<p>City</p> above the field', feedback: 'You see that they belong together. A screen reader does not, because nothing connects them.' },
            { id: 'c', text: 'A darker text colour', feedback: 'That would help with contrast. This line is about a missing label.' },
          ],
          correct: ['a'],
          explanation: 'The `for` of the label is the id of the field. That connects the two.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept',
          prompt: 'A page has 100 points for accessibility. What do you know for sure?',
          options: [
            { id: 'a', text: 'The automatic tests found nothing. Other faults are still possible' },
            { id: 'b', text: 'Everybody can use the page', feedback: 'A program cannot judge everything, for example whether an alt text makes sense.' },
            { id: 'c', text: 'The page is fast', feedback: 'Speed has a score of its own: Performance.' },
          ],
          correct: ['a'],
          explanation: 'Use the page with the keyboard and with a screen reader as well. The report itself says that a program finds only some of the faults.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'The report shows a high Cumulative Layout Shift. What did the visitors see?',
          options: [
            { id: 'a', text: 'Text and buttons jumped while the page was loading' },
            { id: 'b', text: 'The colours were too pale', feedback: 'That would be a line about contrast.' },
            { id: 'c', text: 'The first text came late', feedback: 'That would be First Contentful Paint.' },
          ],
          correct: ['a'],
          explanation: 'A common reason is a picture without `width` and `height`. When it arrives, it pushes everything down.',
        },
      ],
    },
  ],
  masteryRequires: ['read-the-report', 'raise-the-score', 'lighthouse-check'],
};

/* ================================================================== */
/* devtools.other-browsers                                              */
/* ================================================================== */

const GREETING = `<!DOCTYPE html>
<html lang="en">
<meta name="viewport" content="width=device-width">
<h1>Greeting</h1>
<button id="hello">Say hello</button>
<button id="price">Show the price</button>
<script>
  const box = document.querySelector("#box");
  document.querySelector("#hello").addEventListener("click", () => {
    box.textContent = "Hello";
  });
  document.querySelector("#price").addEventListener("click", () => {
    console.log(pric);
  });
  console.log(navigator.userAgent);
</script>`;
const GREETING_PAGE = 'Greeting\n[ Say hello ]  [ Show the price ]';

const otherBrowsers: Lesson = {
  estimatedMinutes: 45,
  objectives: [
    { id: 'o1', text: 'Open the developer tools in Edge, Firefox and Safari, and find the panel you need.' },
    { id: 'o2', text: 'Recognise the same error in the words of three browsers.' },
    { id: 'o3', text: 'Look inside a page that is open on an Android phone or an iPhone.' },
    { id: 'o4', text: 'Repair faults that only show on a phone.' },
  ],
  newTerms: [
    { term: 'engine', plain: 'The part of a browser that reads the page and draws it. Chrome, Firefox and Safari each have their own.' },
    { term: 'Web Inspector', plain: 'The name of the developer tools in Safari.' },
    { term: 'USB debugging', plain: 'A setting of an Android phone. It allows a computer at the cable to look into the apps of the phone.' },
    { term: 'title', plain: 'An attribute with a short text. It appears in a small box when the mouse rests on the element.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A rented car',
      intro: 'You can drive. On holiday you get a car of another make. The lights are switched on somewhere else, and for a minute you search. But it is still a car.',
      pairs: [
        { icon: '🚗', everyday: 'Another make, the same pedals', idea: 'Firefox and Safari have the same tools as Chrome' },
        { icon: '💡', everyday: 'The light switch sits somewhere else', idea: 'Panels have other names, such as Debugger instead of Sources' },
        { icon: '🗣️', everyday: 'The warning on the display is worded differently', idea: 'The same error in other words' },
        { icon: '🛣️', everyday: 'Some noises come only on a real road', idea: 'Some faults come only on a real phone' },
      ],
      limits: 'In a car, the important things are always there. In Safari you have to switch on the developer tools first.',
    },
    {
      kind: 'text',
      heading: 'Why look into another browser at all?',
      body: 'Every browser has an [[engine]] that reads your page and draws it. There are three big ones:\n\n- **Chrome, Edge**, Opera, Samsung Internet and many others share one engine.\n- **Firefox** has its own.\n- **Safari** has its own. On an iPhone, Chrome and Firefox nearly always use the one of Safari too.\n\nMost pages look the same everywhere. But now and then somebody writes: "On my iPhone the button does nothing." In Chrome on your desk, all is well. Then you have to look where the fault is.',
    },
    {
      kind: 'steps',
      heading: 'Open the tools',
      steps: [
        { title: 'Edge', detail: 'Everything is as in Chrome: F12 or Ctrl+Shift+I (Mac: Cmd+Option+I). If a tab is missing, click the plus sign in the row of tabs.' },
        { title: 'Firefox', detail: 'F12 or Ctrl+Shift+I (Mac: Cmd+Option+I). Right-click and **Inspect** work as well. Straight to the Console: Ctrl+Shift+K (Mac: Cmd+Option+K).' },
        { title: 'Safari, once: switch them on', detail: 'On the Mac, open **Safari**, **Settings…**, **Advanced**. Tick **Show features for web developers**. Now there is a new menu, **Develop**.' },
        { title: 'Safari, from then on', detail: 'Press Cmd+Option+I, or right-click something and choose **Inspect Element**. Safari calls its tools [[Web Inspector]].' },
      ],
    },
    {
      kind: 'text',
      heading: 'The same tools, other names',
      body: 'What you call **Elements** is called **Inspector** in Firefox, and **Elements** in Safari.\n\nThe other panels:\n\n- **Console** has the same name everywhere.\n- **Sources** is called **Debugger** in Firefox, and **Sources** in Safari.\n- **Network** has the same name everywhere.\n- **Application** is called **Storage** in Firefox and in Safari.\n- The device toolbar is called **Responsive Design Mode** in both. In Firefox, the keys are Ctrl+Shift+M (Mac: Cmd+Option+M). In Safari, look in the Develop menu.\n\nFirefox has one thing that many people love: in its Inspector, a small sign beside a CSS line tells you why this line has **no effect**.',
    },
    {
      kind: 'code',
      heading: 'A page with two mistakes',
      language: 'html',
      code: GREETING,
      caption: 'Nothing on this page has the id `box`, so the first button fails. In the second one, a name is misspelled. The last line prints how the browser introduces itself.',
    },
    {
      kind: 'devtools',
      heading: 'One page, three browsers',
      intro: 'You click both buttons in each browser. The words may change a little from version to version.',
      steps: [
        { panel: 'Console', page: 'Chrome and Edge\n' + GREETING_PAGE, rows: [{ text: 'Uncaught TypeError: Cannot set properties of null (setting \'textContent\')', tone: 'error', at: 'practice.html:10', here: true }, { text: 'Uncaught ReferenceError: pric is not defined', tone: 'error', at: 'practice.html:13' }], note: 'You know these two. Something is null, and a name does not exist. Chrome does not say **which** name holds the null.' },
        { panel: 'Console', page: 'Firefox\n' + GREETING_PAGE, rows: [{ text: 'Uncaught TypeError: can\'t access property "textContent", box is null', tone: 'error', at: 'practice.html:10', here: true }, { text: 'Uncaught ReferenceError: pric is not defined', tone: 'error', at: 'practice.html:13' }], note: 'Firefox says it more clearly: `box` is null. The second message is the same as in Chrome.' },
        { panel: 'Console', page: 'Safari\n' + GREETING_PAGE, rows: [{ text: 'TypeError: null is not an object (evaluating \'box.textContent = "Hello"\')', tone: 'error', at: 'practice.html:10', here: true }, { text: 'ReferenceError: Can\'t find variable: pric', tone: 'error', at: 'practice.html:13' }], note: 'Safari shows the piece of code that failed. "Evaluating" means "while working this out". The line numbers are the same everywhere.' },
      ],
    },
    {
      kind: 'text',
      heading: 'A small dictionary of errors',
      body: '**Something is null.**\n\n- Chrome: Cannot read properties of null (reading \'value\')\n- Firefox: can\'t access property "value", box is null\n- Safari: null is not an object (evaluating \'box.value\')\n\n**A name does not exist.**\n\n- Chrome and Firefox: pric is not defined\n- Safari: Can\'t find variable: pric\n\n**A request got no answer.**\n\n- Chrome: Failed to fetch\n- Firefox: NetworkError when attempting to fetch resource.\n- Safari: Load failed\n\nDo not learn them by heart. Look for the first word, such as TypeError, for a name from your code, and for the line number. These three are always there, or nearly always.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Searching the web for a message',
      body: 'Leave out the names from your own code. Nobody else has a `pric`.\n\nSearch for the fixed part, and add the browser: `"null is not an object" Safari`. Then you find people with the same problem.',
    },
    {
      kind: 'steps',
      heading: 'Look into an Android phone',
      steps: [
        { title: '1. Open the hidden settings', detail: 'On the phone, open **Settings**, **About phone**, and tap **Build number** seven times. Now there is a part called **Developer options**. On some phones the names differ a little.' },
        { title: '2. Allow it', detail: 'In the Developer options, switch on [[USB debugging]].' },
        { title: '3. Connect', detail: 'Connect the phone to the computer with a USB cable. The phone asks whether it may trust this computer. Say yes.' },
        { title: '4. Open the list', detail: 'In Chrome on the **computer**, open the address `chrome://inspect/#devices`. Leave the tick at **Discover USB devices**. In Edge the address is `edge://inspect/#devices`.' },
        { title: '5. Inspect', detail: 'Open the page in Chrome on the **phone**. In the list on the computer, the phone appears with its pages. Click **inspect** below yours.' },
        { title: '6. Work as usual', detail: 'A DevTools window opens. It belongs to the page on the phone: Elements, Console, everything. Point at a line in Elements, and that part lights up **on the phone**.' },
      ],
    },
    {
      kind: 'steps',
      heading: 'Look into an iPhone',
      steps: [
        { title: 'You need a Mac', detail: 'This way works only with Safari on a Mac. Without one, see the next section.' },
        { title: '1. On the iPhone', detail: 'Open **Settings**, **Apps**, **Safari**, and at the very end **Advanced**. Switch on **Web Inspector**. In older versions, Safari stands directly in the Settings.' },
        { title: '2. Connect', detail: 'Use a cable. The iPhone asks whether it may trust this computer. Say yes.' },
        { title: '3. On the Mac', detail: 'Open the page in Safari on the iPhone. In Safari on the Mac, open the menu **Develop**. There is the name of your iPhone. Below it, choose the page.' },
        { title: 'For Chrome on the iPhone', detail: 'In the settings of Chrome on the phone, open **Content Settings** and switch on **Web Inspector**. Start Chrome again. Then go on with Safari on the Mac, as above.' },
      ],
    },
    {
      kind: 'text',
      heading: 'No Mac, no cable, no phone?',
      body: '- **Write on the page.** Put the message where you can see it: `status.textContent = error.message`. That helps on every phone.\n- **Ask for a picture.** Somebody with the fault can send you a photo of the screen, and the name and version of the browser.\n- **Borrow a phone.** There are services that lend you real phones over the internet. Search for "test website on real devices".\n- **Firefox and Edge cost nothing.** Install both. That way you have tried two engines already.\n\nRemember to switch off USB debugging when you have finished. Otherwise a strange computer at the cable could ask for access to your phone.',
    },
    {
      kind: 'text',
      heading: 'Four faults that only phones show',
      body: '- **It needs a mouse.** The text of a [[title]] attribute appears only while a mouse rests on the element. Nobody with a phone ever sees it. Write important things into the page.\n- **The page jumps closer.** When you tap a field with letters below 16 pixels, Safari on the iPhone zooms in. Give fields a `font-size` of 16px or more.\n- **Buttons are too small.** A finger needs about 44 pixels in height.\n- **The page can be pushed sideways.** One box has a fixed width that is larger than the screen. Use `max-width` instead of `width`.',
    },
    {
      kind: 'code',
      heading: 'The same four, repaired',
      language: 'css',
      code: '/* letters in fields: 16 pixels, so the iPhone does not zoom */\ninput { font-size: 16px; }\n\n/* big enough for a finger */\nbutton { min-height: 44px; }\n\n/* never wider than the screen */\n.offer { max-width: 600px; }',
      caption: 'The fourth repair is in the HTML. Instead of `<li title="with onions">Soup</li>`, write `<li>Soup, with onions</li>`. Then everybody can read it.',
    },
    {
      kind: 'pipeline',
      heading: '"It does not work on my phone"',
      intro: 'How to go about such a report, step by step.',
      stages: [
        { name: 'Ask', detail: 'Which phone, which browser, which page? What was tapped, and what happened?', view: 'iPhone, Safari, /menu\n"The menu does not open"' },
        { name: 'Try it small', detail: 'Open the page on your computer, with the device toolbar. Many faults show up there already.', view: 'Ctrl+Shift+M' },
        { name: 'Try the other engine', detail: 'Is all well in Chrome? Then open Firefox, and Safari if you can.', view: 'Chrome    works\nSafari    fails' },
        { name: 'Look inside', detail: 'Connect the phone, and read its Console.', view: 'TypeError: null is not an object …\nmenu.js:14' },
        { name: 'Repair, and try there again', detail: 'Test on the same phone, not only on your computer.', view: 'iPhone    works' },
      ],
    },
    {
      kind: 'steps',
      heading: 'Try it in your own browser',
      steps: [
        { title: 'Get a second browser', detail: 'Install Firefox if you do not have it. It is free, and does not disturb Chrome.' },
        { title: 'Open the greeting page in both', detail: 'Save it as `practice.html`. Right-click the file, choose **Open with**, first Chrome, then Firefox.' },
        { title: 'Compare the messages', detail: 'Open the Console in both, and click both buttons. Which message helps you more?' },
        { title: 'Who are you?', detail: 'Read the line that the page printed. Here each browser introduces itself. Nearly all of them say "Mozilla" first, for very old reasons.' },
        { title: 'Find your way in Firefox', detail: 'Open Inspector, Debugger, Network and Storage, one after the other. You know them all already.' },
        { title: 'With a phone and a cable', detail: 'Follow the steps for your phone. Open `https://example.com` on it, and change the heading from your computer. It changes in your hand.' },
      ],
    },
    {
      kind: 'summary',
      points: [
        'Edge is like Chrome. Firefox and Safari have the same tools with partly different names.',
        'In Safari, switch on the features for web developers first: Settings, Advanced.',
        'Errors are worded differently, but kind, name and line number are the same.',
        'Android: USB debugging, a cable, and `chrome://inspect`. iPhone: Web Inspector, a cable, and Safari on a Mac.',
        'Phones have no mouse and a small screen, and fingers are thick.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Testing only in the browser you like best.', why: 'Your visitors choose theirs without asking you. On iPhones it is nearly always Safari.', fix: 'Try every new page in two engines at least, such as Chrome and Firefox.' },
    { mistake: 'Looking for the Develop menu in Safari, and not finding it.', why: 'It is hidden until you switch it on.', fix: 'Safari, Settings, Advanced, **Show features for web developers**.' },
    { mistake: 'The phone does not appear in `chrome://inspect`.', why: 'Often the cable can only charge, or the question on the phone was never answered.', fix: 'Unlock the phone and look for the question. Try another cable. On Windows, some phones need a driver of their maker.' },
    { mistake: 'Thinking that the device toolbar is a real phone.', why: 'It changes the size, but the engine is still the one of Chrome.', fix: 'Use it for the first look. Before you publish a page, try a real phone.' },
  ],
  realWorld: [
    'Companies have a drawer full of old phones for testing. Now you know what the many cables are for.',
    'Reports of errors from all over the world arrive in the words of all browsers. Whoever knows them sees that three messages are one fault.',
    'About a third of all phones are iPhones, and in some countries more than half.',
  ],
  activities: [
    {
      kind: 'match',
      id: 'same-tool',
      title: 'What Is It Called Here?',
      brief: 'You know the panels of Chrome. Match each name or place with the one in Chrome.',
      difficulty: 1,
      xp: 60,
      hints: ['Inspector comes from "inspect": you look at the parts of the page.', 'Storage means: what the page keeps for later.'],
      targets: [
        { id: 'elements', label: 'Elements' },
        { id: 'sources', label: 'Sources' },
        { id: 'application', label: 'Application' },
        { id: 'device', label: 'Device toolbar' },
        { id: 'console', label: 'Console' },
      ],
      cards: [
        { id: 'c1', label: 'Inspector, in Firefox', targetId: 'elements', wrongFeedback: 'You see the HTML and the CSS of the page there.' },
        { id: 'c2', label: 'Debugger, in Firefox', targetId: 'sources', wrongFeedback: 'It shows the code, with line numbers.' },
        { id: 'c3', label: 'Storage, in Firefox and Safari', targetId: 'application', wrongFeedback: 'It shows what the site has saved in your browser.' },
        { id: 'c4', label: 'Responsive Design Mode', targetId: 'device', wrongFeedback: 'You use it to try out other sizes of the screen.' },
        { id: 'c5', label: 'Ctrl+Shift+K, in Firefox', targetId: 'console', wrongFeedback: 'This is where the messages and the errors are.' },
      ],
    },
    {
      kind: 'code',
      id: 'translate-the-error',
      title: 'The Error Translator',
      brief: 'Errors arrive in the words of three browsers. Write a function that says in plain words what they mean.',
      difficulty: 2,
      xp: 110,
      hints: [
        'Start with null: `if (message.includes("null")) { return "something is null"; }`. All three browsers use that word.',
        'For a name there are two wordings. Join them with `||`: `message.includes("is not defined") || message.includes("Can\'t find variable")`.',
        'For a request there are three: "Failed to fetch", "NetworkError" and "Load failed". The last line stays `return "unknown";`.',
      ],
      starterCode: '// message.includes("abc") is true when the text abc is somewhere in message.\n\nfunction translate(message) {\n  // 1. Something is null      -> "something is null"\n  // 2. A name does not exist  -> "unknown name"\n  // 3. A request got no answer -> "no answer"\n\n  // 4. Everything else\n  return "unknown";\n}\n\nconsole.log(translate("Cannot read properties of null (reading \'value\')"));\nconsole.log(translate("Can\'t find variable: pric"));\nconsole.log(translate("Load failed"));\n',
      tests: [
        givesBack('null-chrome', 'translate("Cannot read properties of null (reading \'value\')")', 'something is null', '1. Chrome: Cannot read properties of null'),
        givesBack('null-others', 'translate("null is not an object (evaluating \'box.value\')")', 'something is null', '1. Safari: null is not an object'),
        givesBack('name-chrome', 'translate("pric is not defined")', 'unknown name', '2. Chrome and Firefox: pric is not defined'),
        givesBack('name-safari', 'translate("Can\'t find variable: pric")', 'unknown name', '2. Safari: Can\'t find variable: pric'),
        givesBack('request-chrome', 'translate("Failed to fetch")', 'no answer', '3. Chrome: Failed to fetch'),
        givesBack('request-firefox', 'translate("NetworkError when attempting to fetch resource.")', 'no answer', '3. Firefox: NetworkError when attempting to fetch resource.'),
        givesBack('request-safari', 'translate("Load failed")', 'no answer', '3. Safari: Load failed'),
        givesBack('other', 'translate("The cat is on the keyboard")', 'unknown', '4. Other messages stay unknown'),
      ],
      solution: 'function translate(message) {\n  if (message.includes("null")) {\n    return "something is null";\n  }\n  if (message.includes("is not defined") || message.includes("Can\'t find variable")) {\n    return "unknown name";\n  }\n  if (message.includes("Failed to fetch") || message.includes("NetworkError") || message.includes("Load failed")) {\n    return "no answer";\n  }\n  return "unknown";\n}\n\nconsole.log(translate("Cannot read properties of null (reading \'value\')"));\nconsole.log(translate("Can\'t find variable: pric"));\nconsole.log(translate("Load failed"));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'page',
      id: 'only-on-the-phone',
      title: 'Only on the Phone',
      brief: 'On the computer this page works. On phones, four things go wrong. The comment in the HTML has the complaints. Repair all four.',
      difficulty: 2,
      xp: 130,
      hints: [
        'The toppings stand in `title`. Move them into the text: `<li>Margherita: tomato, mozzarella</li>`. Do the same with Funghi.',
        'The field needs `font-size: 16px`, and the button `min-height: 44px`.',
        'The offer: take away `width: 560px`, and write `max-width: 560px` instead.',
      ],
      starter: {
        html: '<!-- What people with phones wrote:\n  1. "I cannot find out what is on the pizzas."\n  2. "The page zooms in when I tap the field."\n  3. "I always miss the button."\n  4. "I can push the page sideways."\n-->\n<h1>Pizza at home</h1>\n<ul>\n  <li title="tomato, mozzarella">Margherita</li>\n  <li title="tomato, mushrooms">Funghi</li>\n</ul>\n<p class="offer">This week: two pizzas for the price of one.</p>\n<label for="street">Your street</label>\n<input id="street">\n<button id="order">Order</button>\n',
        css: 'body { margin: 8px; }\n.offer { width: 560px; padding: 8px; background: #fff1d6; }\ninput { font-size: 13px; }\nbutton { min-height: 22px; }\n',
      },
      solution: {
        html: '<h1>Pizza at home</h1>\n<ul>\n  <li>Margherita: tomato, mozzarella</li>\n  <li>Funghi: tomato, mushrooms</li>\n</ul>\n<p class="offer">This week: two pizzas for the price of one.</p>\n<label for="street">Your street</label>\n<input id="street">\n<button id="order">Order</button>\n',
        css: 'body { margin: 8px; }\n.offer { max-width: 560px; padding: 8px; background: #fff1d6; }\ninput { font-size: 16px; }\nbutton { min-height: 44px; }\n',
      },
      tests: [
        check('toppings', '1. The toppings stand in the page, so that nobody needs a mouse', `const text = $t.all('li').map((li) => li.textContent).join(' / '); ${fail("!/tomato, mozzarella/i.test(text) || !/tomato, mushrooms/i.test(text)", "'Without a mouse, people read only: ' + text")}`),
        drawn('font', '2. The letters in the field are at least 16 pixels high', { check: 'number', selector: 'input', property: 'font-size', min: 16 }, 375),
        drawn('finger', '3. The button is at least 44 pixels high', { check: 'number', selector: 'button', property: 'height', min: 44 }, 375),
        drawn('fits', '4. On a phone, nobody has to push the page sideways', { check: 'fits' }, 375),
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'other-browsers-check',
      title: 'At Home in Every Browser',
      brief: 'Find the right tool and the right words, whatever the browser.',
      difficulty: 2,
      xp: 90,
      passThreshold: 0.8,
      hints: ['Kind, name and line number are the same in every browser.', 'The phone must allow it first.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'A customer with an iPhone sends you this. What is wrong?',
          code: 'TypeError: null is not an object (evaluating \'total.textContent\')    cart.js:31',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: 'In line 31, total is null: the element was not found' },
            { id: 'b', text: 'The iPhone is too old', feedback: 'Chrome would stop at the same place. Only its words are different.' },
            { id: 'c', text: 'The word evaluating is misspelled in the code', feedback: 'That word belongs to the message of Safari. It means "while working this out".' },
          ],
          correct: ['a'],
          explanation: 'Chrome would say: Cannot read properties of null (reading \'textContent\'). It is the same fault, in the same line.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'In Firefox, you want to see what a page has saved in your browser. Where do you look?',
          options: [
            { id: 'a', text: 'In Storage' },
            { id: 'b', text: 'In Debugger', feedback: 'That is the panel with the code. Chrome calls it Sources.' },
            { id: 'c', text: 'Firefox cannot show them', feedback: 'It can. Only the name of the panel is different.' },
          ],
          correct: ['a'],
          explanation: 'What Chrome calls Application is called Storage in Firefox and in Safari.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'A new Mac, and Safari has no Develop menu. What do you do?',
          options: [
            { id: 'a', text: 'Tick "Show features for web developers" in Settings, Advanced' },
            { id: 'b', text: 'Install Web Inspector from the internet', feedback: 'It is there already. It only has to be switched on.' },
            { id: 'c', text: 'Press F12', feedback: 'In Safari, F12 does not open the tools. And they have to be switched on first.' },
          ],
          correct: ['a'],
          explanation: 'After that, the menu appears, and Cmd+Option+I opens Web Inspector.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'You want to read the Console of a page on your Android phone. What do you need?',
          options: [
            { id: 'a', text: 'USB debugging on the phone, a cable, and chrome://inspect on the computer' },
            { id: 'b', text: 'F12 on the phone', feedback: 'The phone has no such key, and Chrome on the phone shows no DevTools.' },
            { id: 'c', text: 'The device toolbar', feedback: 'That only makes the page on your computer as small as on a phone.' },
          ],
          correct: ['a'],
          explanation: 'The DevTools window opens on the computer, but it shows the page on the phone.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'In Chrome, a page works at every size. On an iPhone, the page zooms in as soon as somebody taps the search field. What helps?',
          options: [
            { id: 'a', text: 'Letters of at least 16 pixels in the field' },
            { id: 'b', text: 'A wider field', feedback: 'The width does not matter. The size of the letters does.' },
            { id: 'c', text: 'Another event than click', feedback: 'The zoom has nothing to do with your script.' },
          ],
          correct: ['a'],
          explanation: 'Safari on the iPhone wants to help with small letters, and zooms in. From 16 pixels on, it leaves the page as it is.',
        },
      ],
    },
  ],
  masteryRequires: ['translate-the-error', 'only-on-the-phone', 'other-browsers-check'],
};

/* ================================================================== */
/* devtools.broken-page                                                 */
/* ================================================================== */

const TEA_SHOP = `<!DOCTYPE html>
<html lang="en">
<style>
  .offer { width: 1600px; background: #fff3d6; }
  #shop p { color: gray; }
  .sale { color: red; }
</style>
<body id="shop">
<h1>Tea shop</h1>
<p id="hello"></p>
<div class="offer"><p class="sale">Today: mint tea, 3 euros</p></div>
<label>Cups <input id="cups" value="2"></label>
<button id="add">One more cup</button>
<p id="sum"></p>
<p id="news"></p>
<script>
  const guest = localStorage.getItem("guest");
  document.querySelector("#hello").textContent = "Hello " + guest;
  const total = document.querySelector("#total");
  total.textContent = "Nothing added yet";
  const input = document.querySelector("#cups");
  document.querySelector("#add").addEventListener("click", () => {
    const cups = input.value + 1;
    input.value = cups;
    total.textContent = "To pay: " + cups * 3 + " euros";
  });
  async function loadNews() {
    const response = await fetch("https://cdn.jsdelivr.net/gh/jquery/jquery@3.7.1/packages.json");
    const news = await response.json();
    document.querySelector("#news").textContent = "News: " + news.description;
  }
  loadNews();
</script>`;
const TEA_SHOP_ROWS = (from: number, to: number, here: number, stop = false): DevtoolsRow[] =>
  TEA_SHOP.split('\n').slice(from - 1, to).map((text, i) => ({
    line: from + i,
    text: text.replace(/^ {2}/, ''),
    ...(from + i === here ? { here: true, ...(stop ? { breakpoint: true } : {}) } : {}),
  }));
const TEA_SHOP_PAGE = 'Tea shop\nHello null\nToday: mint tea, 3 euros  (in grey)\nCups [ 2 ]  [ One more cup ]';

/** Ready-made for the lamp shop: answers like a server, and lists every request on the page. */
const LAMP_SERVER = `// The server of the shop, played by this page. You do not have to understand it.
function askShop(address, whenDone) {
  setTimeout(() => {
    const found = address === '/api/price';
    const status = found ? 200 : 404;
    const data = found ? { price: 20 } : { error: 'No such address. The price is at /api/price' };
    const row = document.createElement('li');
    row.textContent = 'GET ' + address + '   ' + status + '   ' + JSON.stringify(data);
    document.querySelector('#requests').append(row);
    whenDone(status, data);
  }, 50);
}
`;

/** The same for the ticket shop. */
const TICKET_SERVER = `// The server of the ticket shop, played by this page. You do not have to understand it.
function sendOrder(payload, whenDone) {
  setTimeout(() => {
    const good = typeof payload.count === 'number';
    const status = good ? 201 : 400;
    const data = good ? { message: 'Thank you for ' + payload.count + ' tickets' } : { error: 'count is missing' };
    const row = document.createElement('li');
    row.textContent = 'POST /api/orders   ' + status + '   sent: ' + JSON.stringify(payload) + '   answer: ' + JSON.stringify(data);
    document.querySelector('#requests').append(row);
    whenDone(status, data);
  }, 50);
}
`;

const brokenPage: Lesson = {
  estimatedMinutes: 75,
  objectives: [
    { id: 'o1', text: 'Follow a fixed routine when a page has a fault, instead of trying things at random.' },
    { id: 'o2', text: 'Choose the right panel from what you see on the page.' },
    { id: 'o3', text: 'Recognise that one fault can hide others.' },
    { id: 'o4', text: 'Repair a page with faults in its style, layout, script, requests and stored data.' },
  ],
  newTerms: [
    { term: 'symptom', plain: 'What you notice from outside: "The button does nothing." It is not the cause yet.' },
    { term: 'cause', plain: 'The place in the code or in the data that makes the symptom happen.' },
    { term: 'async', plain: 'A word in front of a function that has to wait for something, such as an answer from a server.', concept: 'async-await' },
    { term: 'await', plain: 'Means: wait here until the answer has come, then go on with the next line.', concept: 'async-await' },
    { term: 'in promise', plain: 'The failure came while the page was waiting for an answer.', concept: 'in-promise' },
    { term: 'promise', plain: 'What `fetch` gives back: a ticket for an answer that comes later.', concept: 'promises' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'The doctor asks before he cuts',
      intro: 'Six people sit in the waiting room, and all say: "I do not feel well." A good doctor does not hand out the same pill to everybody. He asks, looks, measures, and only then acts.',
      pairs: [
        { icon: '🤒', everyday: '"My head hurts"', idea: 'The [[symptom]]: what people see on the page' },
        { icon: '🩺', everyday: 'Listening, an X-ray, a blood test', idea: 'Console, Elements, Network: each panel answers its own kind of question' },
        { icon: '🦠', everyday: 'The illness behind the pain', idea: 'The [[cause]]: one line of code, or one stored value' },
        { icon: '💊', everyday: 'One medicine, then look again', idea: 'One repair, then load the page again' },
      ],
      limits: 'Patients often have one illness. A page can have six at once, and the first may hide the others.',
    },
    {
      kind: 'text',
      heading: 'You know all the tools. Now you need an order',
      body: 'By now you can read errors, look at styles, pause code, watch requests and change stored data. What beginners lack is not a tool. It is the question: **where do I begin?**\n\nWithout a plan, people change a line here and a line there. After an hour there are two faults instead of one.\n\nThis lesson gives you a routine that always works. You use it on one small shop page with six faults, each of a different kind.',
    },
    {
      kind: 'steps',
      heading: 'The routine',
      steps: [
        { title: '1. See it yourself', detail: 'Do exactly what the visitor did. Write down what you see, and what you expected to see.' },
        { title: '2. Read the Console first', detail: 'It costs five seconds. Is something red? Begin with the **first** red message. The others often follow from it.' },
        { title: '3. Nothing red? Let the symptom choose', detail: 'Looks wrong: Elements. Something from the server is missing: Network. A wrong number: a breakpoint in Sources. Only one visitor has it: Application.' },
        { title: '4. Say what you believe', detail: '"I think that `total` is null, because the id is misspelled." One sentence. If you cannot say it, you have not looked enough.' },
        { title: '5. Prove it', detail: 'Test it at the prompt, or change the value in DevTools. Only then touch your file.' },
        { title: '6. One repair, then look again', detail: 'Change one thing, save, load the page again. Is the fault gone? Is there a new message? Then begin at 2.' },
      ],
    },
    {
      kind: 'code',
      heading: 'The broken tea shop',
      language: 'html',
      code: TEA_SHOP,
      caption: 'Six faults are hidden in here. Lines 27 to 31 ask a server for news. A shop would ask its own, but here we borrow a public file. `[[async]]` and `[[await]]` only mean that the function waits for the answer. Read through the page once, but do not search yet.',
    },
    {
      kind: 'text',
      heading: 'What the visitors say',
      body: '1. "It says: Hello null."\n2. "The offer of the day should be red. It is grey."\n3. "I can push the page far to the right, and there is nothing."\n4. "The button does nothing."\n5. "There should be news at the bottom."\n\nFive complaints, and six faults. The sixth is invisible for now. It will show itself when another one is repaired.',
    },
    {
      kind: 'devtools',
      heading: 'Part 1: red messages first',
      intro: 'Step 2 of the routine: the Console.',
      steps: [
        { panel: 'Console', page: TEA_SHOP_PAGE, rows: [{ text: 'Uncaught TypeError: Cannot set properties of null (setting \'textContent\')\n    at practice.html:20:21', tone: 'error', at: 'practice.html:20', here: true }], note: 'One red message. In line 20, something is null. The script stopped there. So **everything below line 20 never ran**: the button, and the news too.' },
        { panel: 'Console', page: TEA_SHOP_PAGE, rows: [{ text: 'document.querySelector("#total")', tone: 'input' }, { text: '<· null', here: true }], note: 'You believe that `#total` does not exist, and you prove it at the prompt: `null`. The page is complete now, so the script did not come too early.' },
        { panel: 'Elements', page: TEA_SHOP_PAGE, rows: [{ text: '<button id="add">One more cup</button>' }, { text: '<p id="sum"></p>', here: true }, { text: '<p id="news"></p>' }], note: 'Here is the place for the sum. Its id is `sum`, not `total`. You repair line 19: `querySelector("#sum")`. Save, and load again.' },
        { panel: 'Console', page: TEA_SHOP_PAGE + '\nNothing added yet', rows: [{ text: 'Failed to load resource: the server responded with a status of 404 ()', tone: 'error', at: 'packages.json:1', here: true }, { text: 'Uncaught (in promise) SyntaxError: Unexpected token \'C\', "Couldn\'t f"... is not valid JSON', tone: 'error', at: 'practice.html:1' }], note: 'The old message is gone, and there are two **new** ones. That is progress! The script runs further now. Again you begin with the first: 404.' },
        { panel: 'Network', page: TEA_SHOP_PAGE + '\nNothing added yet', columns: ['Name', 'Status', 'Type'], rows: [{ text: ['practice.html', '200', 'document'] }, { text: ['packages.json', '404', 'fetch'], tone: 'error', here: true }], side: { title: 'Response', rows: [{ text: 'Couldn\'t find the requested file …' }] }, note: '404 means: nothing at this address. Under **Response** stands a sentence, not JSON. That explains the second message. The file is really called `package.json`, without the s. You repair line 28.' },
        { panel: 'Console', page: TEA_SHOP_PAGE + '\nNothing added yet\nNews: JavaScript library for DOM operations', rows: [], note: 'Two repairs, and no red is left. The news is there. But three complaints are still open. And does the button really do what it should? Now the symptoms choose the panel.' },
      ],
    },
    {
      kind: 'devtools',
      heading: 'Part 2: nothing is red any more',
      intro: 'Step 3 of the routine: what you see tells you where to look.',
      steps: [
        { panel: 'Elements', page: TEA_SHOP_PAGE, rows: [{ text: '<div class="offer">' }, { text: '  <p class="sale">Today: mint tea, 3 euros</p>', here: true }, { text: '</div>' }], side: { title: 'Styles', rows: [{ text: '#shop p {' }, { text: '  color: gray;' }, { text: '}' }, { text: '.sale {' }, { text: '  color: red;', tone: 'off' }, { text: '}' }] }, note: '"It should be red": a question of looks. You right-click the offer, and choose Inspect. `color: red` is crossed out. `#shop p` has an id in it, so it wins. Repair: `#shop .sale`.' },
        { panel: 'Elements', page: TEA_SHOP_PAGE, rows: [{ text: '<body id="shop">' }, { text: '  <h1>Tea shop</h1>' }, { text: '  <div class="offer">…</div>      1600 × 52', here: true, tone: 'warning' }], side: { title: 'Styles', rows: [{ text: '.offer {' }, { text: '  width: 1600px;', here: true }, { text: '  background: #fff3d6;' }, { text: '}' }] }, note: '"I can push the page to the right": one box is too wide. You move the mouse over the lines, and watch the page. The offer is 1600 pixels wide. Repair: delete the width.' },
        { panel: 'Sources', page: 'Tea shop\nCups [ 21 ]  [ One more cup ]\nTo pay: 63 euros', rows: TEA_SHOP_ROWS(22, 26, 24, true), side: { title: 'Scope', rows: [{ text: 'cups: \'21\'', here: true, tone: 'warning' }] }, note: 'Now the button works, and the **sixth** fault appears. One more than 2 gives 21 cups! No message, only a wrong number. You pause in line 24. `cups` is `\'21\'`, with quotes: a text. Line 23 joined "2" and 1. Repair: `Number(input.value) + 1`.' },
        { panel: 'Application', page: TEA_SHOP_PAGE, columns: ['Key', 'Value'], rows: [], note: '"Hello null": line 17 reads `guest` from the local storage. You look there, and the table is empty. The page works only for visitors who have a stored name.' },
        { panel: 'Application', page: 'Tea shop\nHello Ada', columns: ['Key', 'Value'], rows: [{ text: ['guest', 'Ada'], here: true }], note: 'The proof: you add `guest` with the value `Ada`, and load the page again. "Hello Ada". So the code must cope with a visitor who is new.' },
      ],
    },
    {
      kind: 'code',
      heading: 'The script, repaired',
      language: 'js',
      code: '// "Hello null": a new visitor has nothing stored.\nconst guest = localStorage.getItem("guest");\nlet greeting = "Hello";\nif (guest !== null) {\n  greeting = "Hello " + guest;\n}\ndocument.querySelector("#hello").textContent = greeting;\n\n// The id is "sum".\nconst total = document.querySelector("#sum");\n\n// A field always gives text. Make a number of it first.\nconst cups = Number(input.value) + 1;',
      caption: 'Every repair is one or two lines. Finding the place was the work. That is normal.',
    },
    {
      kind: 'text',
      heading: 'From the symptom to the panel',
      body: '- **The button does nothing.** Console. Nothing red? Then look at the listener.\n- **null, undefined or NaN stands on the page.** A value is missing. Find out where it comes from: the page, a request, or the storage.\n- **The colour or size is wrong.** Elements, Styles. Look for crossed-out lines.\n- **Something sticks out or overlaps.** Elements. Move over the lines, and look for the box that is too big.\n- **A part stays empty.** Console and Network. Look for red rows, then read the response.\n- **The number is wrong.** Sources. Pause one line later, and read the values.\n- **Only one person has it.** Application, or a private window.',
    },
    {
      kind: 'pipeline',
      heading: 'How one fault hides another',
      intro: 'The tea shop, from the point of view of its script. It runs from top to bottom.',
      stages: [
        { name: 'At the beginning', detail: 'The script stops in line 20. Nobody can see what is wrong further down.', view: 'line 18  Hello null\nline 20  ✕ stops here\nline 23  ?\nline 28  ?' },
        { name: 'After the first repair', detail: 'The script runs to its end. Now the wrong address shows itself.', view: 'line 20  ✓\nline 28  ✕ 404' },
        { name: 'After the second repair', detail: 'Nothing is red. But now the button can be used, and it calculates wrongly.', view: 'line 28  ✓\nline 23  21 cups?' },
        { name: 'After the third repair', detail: 'New symptoms after a repair do not mean that you broke something. Often they were there all the time.', view: 'line 23  ✓  3 cups' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Do not repair the symptom',
      body: 'You could write `if (total !== null)` around line 20. Then the red message is gone. But so is the sum, and now nobody tells you why.\n\nAsk yourself: **should** this value be missing sometimes? A stored name: yes, for new visitors. So the code must cope with it. The place for the sum: no, never. So find out why it was not found.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Stuck for twenty minutes?',
      body: 'Then the thing that you are "quite sure" of is probably wrong. Check it.\n\n- Did you save the file? Is this really the page you are changing?\n- Explain the fault aloud to somebody, or to a rubber duck. Halfway through you often find it yourself.\n- Write down what you have proved already. Then you do not test it twice.',
    },
    {
      kind: 'steps',
      heading: 'Try it in your own browser',
      steps: [
        { title: 'Open the broken shop', detail: 'Save it as `practice.html`, open it, and press F12 (Mac: Cmd+Option+I).' },
        { title: 'Red first', detail: 'Repair `#total`, load again, then `packages.json`. Read the Console after each repair.' },
        { title: 'Then the looks', detail: 'Inspect the offer. Find the crossed-out colour and the width of 1600 pixels. Try both repairs in Styles before you change the file.' },
        { title: 'Then the number', detail: 'In Sources, set a breakpoint in line 24 and click the button. Read `cups` under Scope. Press F8 to go on.' },
        { title: 'Then the storage', detail: 'In Application, add `guest` with your name, and load again. Delete it, and make the page greet new visitors as well.' },
        { title: 'The last check', detail: 'Go through all complaints once more. Then open the page in a private window (Ctrl+Shift+N, Mac: Cmd+Shift+N).' },
      ],
    },
    {
      kind: 'summary',
      points: [
        'See it yourself, read the Console, let the symptom choose the panel, prove it, repair one thing, look again.',
        'Begin with the first red message. The others often follow from it.',
        'A repair can uncover a fault that was hidden before. That is progress.',
        'Repair the cause, not the symptom. An `if` that hides an error hides the truth as well.',
        'At the end, test like a new visitor.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Changing five things at once, and then loading the page.', why: 'If it works, you do not know why. If it does not, you do not know which change was wrong.', fix: 'One change, save, load, look.' },
    { mistake: 'Starting with the last red message, because it stands at the bottom.', why: 'Later errors are often only consequences of the first one.', fix: 'Scroll up. Repair the first, and load the page again.' },
    { mistake: 'Believing that no red message means no fault.', why: 'The browser cannot know that 21 cups are wrong. It reports only what it cannot do.', fix: 'Compare what you see with what you expected, number by number.' },
    { mistake: 'Saying "It works" after testing only the repaired part.', why: 'The repair may have uncovered or caused something else.', fix: 'Go through the whole list of complaints again.' },
  ],
  realWorld: [
    'Teams work with lists of faults just like the one above. Each entry says what was done, what was expected and what happened.',
    'People with experience are not faster because they type faster. They look in the right place first.',
    'After a big fault, good teams write down the cause, and ask how they could have noticed it earlier.',
  ],
  activities: [
    {
      kind: 'match',
      id: 'symptom-to-panel',
      title: 'Warm-up: Where Do You Look First?',
      brief: 'In all these cases the Console shows nothing red. Match each symptom with the panel that helps most.',
      difficulty: 1,
      xp: 60,
      hints: ['Colours and sizes: Elements. Answers of a server: Network.', 'A wrong number means: read the values while the code is paused.'],
      targets: [
        { id: 'elements', label: 'Elements', detail: 'HTML, styles, sizes' },
        { id: 'sources', label: 'Sources', detail: 'Pause and read values' },
        { id: 'network', label: 'Network', detail: 'Requests and answers' },
        { id: 'application', label: 'Application', detail: 'Stored data' },
      ],
      cards: [
        { id: 'c1', label: 'The heading should be blue, but it is black', targetId: 'elements', wrongFeedback: 'A colour comes from the CSS. Where do you see which rule wins?' },
        { id: 'c2', label: 'The page can be pushed sideways', targetId: 'elements', wrongFeedback: 'One box is too wide. Where can you see the size of every box?' },
        { id: 'c3', label: 'Three things for 5 euros cost 53 euros', targetId: 'sources', wrongFeedback: 'The sum is worked out by the script. Where can you watch it at work?' },
        { id: 'c4', label: 'The page shows yesterday\'s prices. Did it ask for new ones?', targetId: 'network', wrongFeedback: 'Every question to the server is listed in one panel.' },
        { id: 'c5', label: 'Only Mila sees the wrong language. Everybody else is fine', targetId: 'application', wrongFeedback: 'What does Mila\'s browser have that others do not have?' },
        { id: 'c6', label: 'In a private window, the fault is gone', targetId: 'application', wrongFeedback: 'A private window begins with nothing stored.' },
      ],
    },
    {
      kind: 'page',
      id: 'shop-window',
      title: 'The Lamp Shop, Part 1: The Shop Window',
      brief: 'Three complaints, listed in the HTML. Begin with the red message under the preview. One of the faults hides another.',
      difficulty: 2,
      xp: 140,
      hints: [
        'The message says "of null". Compare the id in the script with the id in the HTML: it is `opening`, not `opening-hours`. After that, the button works as well.',
        'The prices: `.card p` beats `.price`, because it has a class **and** a tag. Write `.card .price` instead of `.price`.',
        'The lamps: the box `.cards` is 1400 pixels wide. Delete that line.',
      ],
      starter: {
        html: '<!-- Complaints:\n  1. "The opening hours are missing, and the button does nothing."\n  2. "The prices should be red (#b00020)."\n  3. "I have to push the page sideways to see all the lamps."\n-->\n<h1>Lamp shop</h1>\n<p id="opening"></p>\n<div class="cards">\n  <div class="card"><h2>Desk lamp</h2><p class="price">20 euros</p></div>\n  <div class="card"><h2>Floor lamp</h2><p class="price">45 euros</p></div>\n  <div class="card"><h2>Night light</h2><p class="price">8 euros</p></div>\n</div>\n<button id="where">Where are you?</button>\n<p id="address"></p>\n',
        css: 'body { margin: 8px; font-family: sans-serif; }\n.cards { display: flex; gap: 12px; width: 1400px; }\n.card { flex: 1; padding: 8px; background: #f3f0e8; }\n.card h2 { font-size: 18px; }\n.card p { color: #444444; }\n.price { color: #b00020; }\n',
        js: 'const opening = document.querySelector("#opening-hours");\nopening.textContent = "Open today until 18:00";\n\nconst address = document.querySelector("#address");\ndocument.querySelector("#where").addEventListener("click", () => {\n  address.textContent = "Harbour Street 4";\n});\n',
      },
      solution: {
        html: '<h1>Lamp shop</h1>\n<p id="opening"></p>\n<div class="cards">\n  <div class="card"><h2>Desk lamp</h2><p class="price">20 euros</p></div>\n  <div class="card"><h2>Floor lamp</h2><p class="price">45 euros</p></div>\n  <div class="card"><h2>Night light</h2><p class="price">8 euros</p></div>\n</div>\n<button id="where">Where are you?</button>\n<p id="address"></p>\n',
        css: 'body { margin: 8px; font-family: sans-serif; }\n.cards { display: flex; gap: 12px; }\n.card { flex: 1; padding: 8px; background: #f3f0e8; }\n.card h2 { font-size: 18px; }\n.card p { color: #444444; }\n.card .price { color: #b00020; }\n',
        js: 'const opening = document.querySelector("#opening");\nopening.textContent = "Open today until 18:00";\n\nconst address = document.querySelector("#address");\ndocument.querySelector("#where").addEventListener("click", () => {\n  address.textContent = "Harbour Street 4";\n});\n',
      },
      tests: [
        check('opening', '1. The page says "Open today until 18:00"', `const got = $t.text('#opening'); ${fail("got !== 'Open today until 18:00'", "'The place for the opening hours says: \"' + got + '\"'")}`),
        check('where', '1. The button shows the address', `$t.click('#where'); const got = $t.text('#address'); ${fail("got !== 'Harbour Street 4'", "'After the click, the address is: \"' + got + '\"'")}`),
        drawn('price', '2. All prices are red: #b00020, which is rgb(176, 0, 32)', { check: 'style', selector: '.price', property: 'color', equals: 'rgb(176, 0, 32)', all: true }),
        drawn('fits', '3. Nobody has to push the page sideways', { check: 'fits' }),
        drawn('row', '3. The three lamps still stand side by side', { check: 'columns', selector: '.card', equals: 3 }),
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'page',
      id: 'shop-basket',
      title: 'The Lamp Shop, Part 2: The Basket',
      brief: 'The same shop, one page further. Old stored data, a request and a sum are wrong. "Requests" on the page is a small Network panel. The server comes ready-made, and nobody has to understand it.',
      difficulty: 3,
      xp: 170,
      hints: [
        'The red message comes from `JSON.parse`: the old basket is no JSON. Put it into `try { ... } catch (error) { return []; }`. And before that: `if (text === null) { return []; }`.',
        'Now a row appears below "Requests", with 404. Read the answer: it names the right address. Repair the text in `askShop(...)`.',
        'The number: `field.value` is text, so "2" and 1 make "21". Write `const count = Number(field.value) + 1;`.',
      ],
      starter: {
        html: '<h1>Your basket</h1>\n<p id="basket"></p>\n<p>One desk lamp: <span id="price">...</span></p>\n<label for="count">How many?</label>\n<input id="count" value="2">\n<button id="add">One more</button>\n<p id="sum"></p>\n<h2>Requests</h2>\n<ul id="requests"></ul>\n',
        js: '// Last year, the old shop stored the basket like this. Keep this line:\n// it plays a visitor who comes back.\nlocalStorage.setItem("basket", "desk lamp");\n\n// 1. Stored is a list as JSON, or nothing at all, or something old.\n//    Give back the list. If there is none that can be read, give back [].\nfunction readBasket(text) {\n  return JSON.parse(text);\n}\n\nconst basket = readBasket(localStorage.getItem("basket"));\ndocument.querySelector("#basket").textContent = "In your basket: " + basket.length;\n\n// 2. Ask the server for the price.\nlet price = 0;\naskShop("/api/prices", (status, data) => {\n  price = data.price;\n  document.querySelector("#price").textContent = price + " euros";\n});\n\n// 3. One more lamp. 2 lamps should become 3, and 3 lamps cost 60 euros.\nconst field = document.querySelector("#count");\ndocument.querySelector("#add").addEventListener("click", () => {\n  const count = field.value + 1;\n  field.value = count;\n  document.querySelector("#sum").textContent = "To pay: " + count * price + " euros";\n});\n',
      },
      solution: {
        html: '<h1>Your basket</h1>\n<p id="basket"></p>\n<p>One desk lamp: <span id="price">...</span></p>\n<label for="count">How many?</label>\n<input id="count" value="2">\n<button id="add">One more</button>\n<p id="sum"></p>\n<h2>Requests</h2>\n<ul id="requests"></ul>\n',
        js: '// Last year, the old shop stored the basket like this. Keep this line:\n// it plays a visitor who comes back.\nlocalStorage.setItem("basket", "desk lamp");\n\n// 1. Stored is a list as JSON, or nothing at all, or something old.\n//    Give back the list. If there is none that can be read, give back [].\nfunction readBasket(text) {\n  if (text === null) {\n    return [];\n  }\n  try {\n    return JSON.parse(text);\n  } catch (error) {\n    return [];\n  }\n}\n\nconst basket = readBasket(localStorage.getItem("basket"));\ndocument.querySelector("#basket").textContent = "In your basket: " + basket.length;\n\n// 2. Ask the server for the price.\nlet price = 0;\naskShop("/api/price", (status, data) => {\n  price = data.price;\n  document.querySelector("#price").textContent = price + " euros";\n});\n\n// 3. One more lamp. 2 lamps should become 3, and 3 lamps cost 60 euros.\nconst field = document.querySelector("#count");\ndocument.querySelector("#add").addEventListener("click", () => {\n  const count = Number(field.value) + 1;\n  field.value = count;\n  document.querySelector("#sum").textContent = "To pay: " + count * price + " euros";\n});\n',
      },
      pageScript: LAMP_SERVER,
      tests: [
        check('old', '1. An old basket that is no JSON counts as empty', `const got = readBasket('desk lamp'); ${fail('!Array.isArray(got) || got.length !== 0', "'For the old text, readBasket gave back: ' + JSON.stringify(got)")}`),
        check('new', '1. A new visitor has an empty basket', `const got = readBasket(null); ${fail('!Array.isArray(got) || got.length !== 0', "'With nothing stored, readBasket gave back: ' + JSON.stringify(got)")}`),
        check('list', '1. A stored list still comes back', `const got = readBasket('["desk lamp","night light"]'); ${fail('!Array.isArray(got) || got.length !== 2', "'For a list with two lamps, readBasket gave back: ' + JSON.stringify(got)")}`),
        checkLater('price', '2. The page shows the price: 20 euros', `await wait(100); const got = $t.text('#price'); ${fail("got !== '20 euros'", "'The price on the page is: ' + got")}`),
        checkLater('sum', '3. One more than 2 is 3, and that costs 60 euros', `await wait(100); $t.type('#count', '2'); $t.click('#add'); const count = $t.q('#count').value; const got = $t.text('#sum'); ${fail("String(count) !== '3'", "'With 2 in the field, one more gives: ' + count")} ${fail("got !== 'To pay: 60 euros'", "'The page says: ' + got")}`),
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'page',
      id: 'ticket-shop',
      title: 'On Your Own: The Ticket Shop',
      brief: 'Another shop, five complaints, and no hint where to look. They are listed in the HTML. Use the routine. A visitor without a name should read "Hello guest".',
      difficulty: 4,
      xp: 200,
      hints: [
        'Complaint 1: the button has the **id** `buy`, and the CSS looks for a **class**. Complaint 2: no message at all, so read the name of the event letter by letter.',
        'Complaint 3: five tickets are not **more** than five. Which sign includes the five? Complaint 5: the text "undefined" was stored. Treat it like `null`.',
        'Complaint 4: read the row below "Requests". The server misses `count`, and the page sends `tickets`. Write `sendOrder({ count: count }, ...)`.',
      ],
      starter: {
        html: '<!-- Complaints:\n  1. "I cannot find the Buy button."\n  2. "The plus does nothing."\n  3. "Five tickets or more should be 10 euros cheaper.\n      I took five and paid the full price."\n  4. "I found the button in the end and pressed it. There was no thank-you."\n  5. "It calls me undefined. That is not my name."\n-->\n<h1>Concert tickets</h1>\n<p id="hello"></p>\n<p>Tickets: <strong id="count">1</strong> <button id="more">+</button></p>\n<p id="sum"></p>\n<button id="buy">Buy</button>\n<p id="answer"></p>\n<h2>Requests</h2>\n<ul id="requests"></ul>\n',
        css: 'body { margin: 8px; font-family: sans-serif; background: #ffffff; }\nbutton { padding: 8px 16px; border: 0; }\n#more { background: #dddddd; color: #222222; }\n#buy { background: #ffffff; color: #ffffff; }\n.buy { background: #1d4ed8; }\n',
        js: '// An older version of this page stored this. Keep the line.\nlocalStorage.setItem("name", "undefined");\n\nfunction greeting(name) {\n  return "Hello " + name;\n}\ndocument.querySelector("#hello").textContent = greeting(localStorage.getItem("name"));\n\n// One ticket costs 20 euros. Five or more: 10 euros off.\nfunction priceFor(tickets) {\n  let price = tickets * 20;\n  if (tickets > 5) {\n    price = price - 10;\n  }\n  return price;\n}\n\nlet count = 1;\nfunction show() {\n  document.querySelector("#count").textContent = count;\n  document.querySelector("#sum").textContent = "To pay: " + priceFor(count) + " euros";\n}\nshow();\n\ndocument.querySelector("#more").addEventListener("Click", () => {\n  count = count + 1;\n  show();\n});\n\ndocument.querySelector("#buy").addEventListener("click", () => {\n  sendOrder({ tickets: count }, (status, data) => {\n    document.querySelector("#answer").textContent = data.message;\n  });\n});\n',
      },
      solution: {
        html: '<h1>Concert tickets</h1>\n<p id="hello"></p>\n<p>Tickets: <strong id="count">1</strong> <button id="more">+</button></p>\n<p id="sum"></p>\n<button id="buy">Buy</button>\n<p id="answer"></p>\n<h2>Requests</h2>\n<ul id="requests"></ul>\n',
        css: 'body { margin: 8px; font-family: sans-serif; background: #ffffff; }\nbutton { padding: 8px 16px; border: 0; }\n#more { background: #dddddd; color: #222222; }\n#buy { background: #1d4ed8; color: #ffffff; }\n',
        js: '// An older version of this page stored this. Keep the line.\nlocalStorage.setItem("name", "undefined");\n\nfunction greeting(name) {\n  if (name === null || name === "undefined") {\n    return "Hello guest";\n  }\n  return "Hello " + name;\n}\ndocument.querySelector("#hello").textContent = greeting(localStorage.getItem("name"));\n\n// One ticket costs 20 euros. Five or more: 10 euros off.\nfunction priceFor(tickets) {\n  let price = tickets * 20;\n  if (tickets >= 5) {\n    price = price - 10;\n  }\n  return price;\n}\n\nlet count = 1;\nfunction show() {\n  document.querySelector("#count").textContent = count;\n  document.querySelector("#sum").textContent = "To pay: " + priceFor(count) + " euros";\n}\nshow();\n\ndocument.querySelector("#more").addEventListener("click", () => {\n  count = count + 1;\n  show();\n});\n\ndocument.querySelector("#buy").addEventListener("click", () => {\n  sendOrder({ count: count }, (status, data) => {\n    document.querySelector("#answer").textContent = data.message;\n  });\n});\n',
      },
      pageScript: TICKET_SERVER,
      tests: [
        drawn('buy-seen', '1. The Buy button is easy to see and to read', { check: 'contrast', selector: '#buy', min: 4.5 }),
        check('plus', '2. The plus adds one ticket', `const before = Number($t.text('#count')); $t.click('#more'); const after = Number($t.text('#count')); ${fail('after !== before + 1', "'Before the click there were ' + before + ' tickets, and after it ' + after + '.'")}`),
        check('five', '3. Five tickets cost 90 euros', `const got = priceFor(5); ${fail('got !== 90', "'priceFor(5) gives back ' + got + '.'")}`),
        check('others', '3. Four cost 80 and six cost 110 euros', `const four = priceFor(4); const six = priceFor(6); ${fail('four !== 80 || six !== 110', "'Four tickets cost ' + four + ' and six cost ' + six + '.'")}`),
        checkLater('order', '4. After Buy, the page says thank you', `$t.click('#buy'); await wait(100); const got = $t.text('#answer'); ${fail('!/^Thank you for \\d+ tickets$/.test(got)', "'After the click on Buy, the page says: \"' + got + '\"'")}`),
        check('guest', '5. Without a real name, it says "Hello guest"', `const first = greeting('undefined'); const second = greeting(null); ${fail("first !== 'Hello guest'", "'For the stored text undefined, it says: ' + first")} ${fail("second !== 'Hello guest'", "'With nothing stored, it says: ' + second")}`),
        check('ada', '5. Ada is still greeted by her name', `const got = greeting('Ada'); ${fail("got !== 'Hello Ada'", "'For Ada it says: ' + got")}`),
      ],
      solutionAfterAttempts: 4,
    },
    {
      kind: 'quiz',
      id: 'broken-page-check',
      title: 'The Last Ward Round',
      brief: 'Decide what to do next in each case.',
      difficulty: 3,
      xp: 110,
      passThreshold: 0.8,
      hints: ['Red first, and there the first message.', 'Ask whether the value may really be missing.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'You open a broken page and see this. Where do you begin?',
          code: 'Failed to load resource: the server responded with a status of 404 ()        api/menu:1\nUncaught TypeError: Cannot read properties of undefined (reading \'length\')   menu.js:9',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: 'With the 404: look at the address of the request' },
            { id: 'b', text: 'With line 9: put an if around it', feedback: 'The value is missing because the request failed. An `if` would only hide that.' },
            { id: 'c', text: 'With the styles of the page', feedback: 'Two red messages are waiting. Looks can come later.' },
          ],
          correct: ['a'],
          explanation: 'The first message explains the second: no menu came, so there was nothing with a `length`.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'You repair a null error. After loading again, another error appears in a line further down. What does that mean?',
          options: [
            { id: 'a', text: 'The script runs further now, and a fault shows that was hidden before' },
            { id: 'b', text: 'Your repair was wrong, so undo it', feedback: 'The first message is gone. The new one is from a line that never ran before.' },
            { id: 'c', text: 'The browser is broken', feedback: 'It only reports what it finds, one thing after the other.' },
          ],
          correct: ['a'],
          explanation: 'An error stops the script. Whatever is wrong below it can only show after the repair.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'No red message. The sum for two cakes at 4 euros says 44 instead of 8. What is the best next step?',
          options: [
            { id: 'a', text: 'Pause after the line that works out the sum, and read the values' },
            { id: 'b', text: 'Look at the styles of the sum', feedback: 'The CSS decides how the number looks, not which number it is.' },
            { id: 'c', text: 'Delete the stored data', feedback: 'Nothing says that stored data is involved. Look at the values first.' },
          ],
          correct: ['a'],
          explanation: 'You will find texts where numbers should be. "4" and "4" joined make 44.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'The shop works for everybody except Emil. In a private window it works for Emil too. What do you look at?',
          options: [
            { id: 'a', text: 'What the shop has stored in his browser' },
            { id: 'b', text: 'The CSS of the shop', feedback: 'Everybody gets the same CSS, and for them it works.' },
            { id: 'c', text: 'The server of the shop', feedback: 'It answers everybody else, and Emil in the private window too.' },
          ],
          correct: ['a'],
          explanation: 'A private window starts with nothing stored. So something in his normal window makes the difference.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: '`querySelector("#pay")` gives null, and the page must always have this button. Which repair is right?',
          options: [
            { id: 'a', text: 'Find out why it was not found, and correct the id or the moment' },
            { id: 'b', text: 'Write if (pay) around the code', feedback: 'The message is gone, but nobody can pay, and nobody tells you.' },
            { id: 'c', text: 'Put the code into try and catch', feedback: 'That hides the message too. The button stays dead.' },
          ],
          correct: ['a'],
          explanation: 'Use a guard only for things that may really be missing. A Pay button may not.',
        },
      ],
    },
  ],
  masteryRequires: ['shop-window', 'shop-basket', 'ticket-shop', 'broken-page-check'],
};

/* ================================================================== */

export const devtoolsExpertLessons: Record<TopicId, Lesson> = {
  'devtools.performance': performancePanel,
  'devtools.memory': memoryPanel,
  'devtools.lighthouse': lighthouse,
  'devtools.other-browsers': otherBrowsers,
  'devtools.broken-page': brokenPage,
};
