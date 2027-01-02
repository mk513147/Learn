import type { DevtoolsRow, Lesson, TopicId } from '../types';
import { printsLine } from './fund-kit';

/**
 * Lessons for: devtools.open, devtools.elements, devtools.styles, devtools.layout, devtools.device-mode, devtools.accessibility.
 *
 * Written for complete beginners (docs/product/content-style-guide.md).
 * Every lesson has a small page to paste into a file and open. `devtools.open`
 * explains how; the other lessons build on that. Line numbers such as
 * `tea.html:6` in the DevTools drawings belong to those pages.
 */

/* ================================================================== */
/* devtools.open                                                        */
/* ================================================================== */

/** The page of devtools.open, as the Elements panel draws it. */
const PLANT_ROWS: DevtoolsRow[] = [
  { text: '<!DOCTYPE html>' },
  { text: '<html lang="en">' },
  { text: '▶ <head>…</head>' },
  { text: '▼ <body>' },
  { text: '    <h1>Plant shop</h1>' },
  { text: '    <p>Three plants, all easy to look after.</p>' },
  { text: '  ▶ <ul>…</ul>' },
  { text: '  ▶ <script>…</script>' },
  { text: '  </body>' },
  { text: '</html>' },
];
const PLANT_PAGE = 'Plant shop\nThree plants, all easy to look after.\n • Cactus   • Fern   • Lemon tree';

const open: Lesson = {
  estimatedMinutes: 30,
  objectives: [
    { id: 'o1', text: 'Open and close DevTools in four different ways.' },
    { id: 'o2', text: 'Make a small practice page on your own computer and open it in the browser.' },
    { id: 'o3', text: 'Say what the main panels are for, and choose the right one for a problem.' },
    { id: 'o4', text: 'Move DevTools to another side of the window, and find any tool by its name.' },
  ],
  newTerms: [
    { term: 'DevTools', plain: 'Short for developer tools. They are built into every browser and show what a page is made of and what it is doing.', concept: 'devtools' },
    { term: 'panel', plain: 'One tab of DevTools, such as Elements or Console. Each panel answers a different kind of question.' },
    { term: 'inspect', plain: 'To pick one thing on a page and look at it in DevTools.' },
    { term: 'dock', plain: 'To fix DevTools to one side of the browser window: the right, the bottom or the left.' },
    { term: 'Command Menu', plain: 'A search box for DevTools itself. You type what you want, and it finds the tool.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A page is the dining room, DevTools is the kitchen',
      intro: 'In a restaurant you see only what arrives on your plate. If the soup is cold, you find out why in the kitchen.',
      pairs: [
        { icon: '🍽️', everyday: 'The dining room, tidy and finished', idea: 'The page, as every visitor sees it' },
        { icon: '🚪', everyday: 'The door to the kitchen', idea: 'The F12 key, which opens [[DevTools]]' },
        { icon: '🔪', everyday: 'Separate work places for soup, meat and cakes', idea: 'The [[panel|panels]]: each one does a single job' },
        { icon: '📢', everyday: 'The cook who calls out what went wrong', idea: 'The Console panel, which shows errors' },
        { icon: '🥄', everyday: 'Adding salt to your own plate', idea: 'Changing the page in DevTools: only your copy changes' },
      ],
      limits: 'A restaurant keeps guests out of its kitchen. A browser lets everybody in, on every site. You need no password, and you cannot break anything for other visitors.',
    },
    {
      kind: 'text',
      heading: 'What DevTools is',
      body: 'A page shows you the result, but not how it was made. When a button does nothing, the page itself seldom tells you why.\n\n[[DevTools]] is a second window inside your browser that does tell you. It shows the HTML of the page, its colours and sizes, its errors and every file it loaded.\n\nYou do not have to install anything. Chrome, Edge, Firefox and Safari all have it. These lessons use **Chrome**. Edge looks almost the same.',
    },
    {
      kind: 'steps',
      heading: 'Four ways to open it',
      steps: [
        { title: 'Press F12', detail: 'On many laptops you hold the Fn key as well: Fn+F12. Press the same key again to close DevTools.' },
        { title: 'Or press three keys', detail: 'Ctrl+Shift+I on Windows and Linux, Cmd+Option+I on a Mac. This works where F12 is used for something else.' },
        { title: 'Or start from one thing', detail: 'Right-click a heading or a button on the page and choose **Inspect**. DevTools opens with exactly that part selected. This is the way you will use most.' },
        { title: 'Or use the menu', detail: 'Click the three dots at the top right of Chrome, then **More tools**, then **Developer tools**.' },
      ],
    },
    {
      kind: 'code',
      heading: 'A page to practise on',
      language: 'html',
      code: '<!DOCTYPE html>\n<html lang="en">\n  <head>\n    <title>My practice page</title>\n  </head>\n  <body>\n    <h1>Plant shop</h1>\n    <p>Three plants, all easy to look after.</p>\n    <ul>\n      <li>Cactus</li>\n      <li>Fern</li>\n      <li>Lemon tree</li>\n    </ul>\n    <script>\n      console.log("The shop is open");\n      console.log(Closed);\n    </script>\n  </body>\n</html>',
      caption: 'You know the HTML already. The `<script>` element holds JavaScript, which the browser runs when it gets there. Line 16 has a mistake on purpose, so that you have an error to find.',
    },
    {
      kind: 'steps',
      heading: 'Save the page and open it',
      steps: [
        { title: 'Copy the code', detail: 'Press the Copy button on the code above.' },
        { title: 'Paste it into a plain text editor', detail: 'On Windows, open Notepad. On a Mac, open TextEdit and choose **Format**, then **Make Plain Text**. Then paste.' },
        { title: 'Save it as a page', detail: 'Choose **File**, then **Save as**. Name it `practice.html`. In Notepad, set "Save as type" to **All files**, or you get `practice.html.txt`.' },
        { title: 'Open it', detail: 'Find the file, for example on your Desktop, and double-click it. Your browser shows the plant shop. If another program opens, right-click the file and choose **Open with**, then Chrome.' },
        { title: 'Change it later', detail: 'Edit the text in the editor, save it, then go to the browser and press F5 (Mac: Cmd+R) to load the page again.' },
      ],
    },
    {
      kind: 'devtools',
      heading: 'A first walk through the panels',
      intro: 'This is a drawing of DevTools with the practice page open. Step through it before you try the real one.',
      steps: [
        { panel: 'Elements', page: PLANT_PAGE, rows: PLANT_ROWS, note: 'You press F12. The tabs along the top are the [[panel|panels]]. **Elements** shows the HTML of the page as a tree. Click a small triangle to open or close a part.' },
        { panel: 'Elements', page: PLANT_PAGE, rows: PLANT_ROWS.map((r, i) => (i === 4 ? { ...r, here: true } : r)), side: { title: 'Styles', rows: [{ text: 'h1 {' }, { text: '  display: block;' }, { text: '  font-size: 2em;' }, { text: '  font-weight: bold;' }, { text: '}' }] }, note: 'You click the `<h1>` line. Beside it, the **Styles** part shows the CSS of that one element: why it is big and bold.' },
        { panel: 'Console', page: PLANT_PAGE, rows: [{ text: 'The shop is open', at: 'practice.html:15' }, { text: 'Uncaught ReferenceError: Closed is not defined\n    at practice.html:16:19', tone: 'error', at: 'practice.html:16' }], note: 'You click **Console**. Here are the messages of the page. The first is from `console.log`. The red one is an error, and it names the file and the line: 16.' },
        { panel: 'Sources', page: PLANT_PAGE, rows: [{ line: 15, text: 'console.log("The shop is open");' }, { line: 16, text: 'console.log(Closed);', here: true }], note: 'You click the blue `practice.html:16`. The **Sources** panel opens at that line. There is the mistake: the text `Closed` has no quotes, so the browser takes it for a name that it does not know.' },
        { panel: 'Network', page: PLANT_PAGE, columns: ['Name', 'Type', 'Time'], rows: [{ text: ['practice.html', 'document', '4 ms'] }], note: '**Network** lists every file the page loads. You open it, then press F5, because it only notes files while DevTools is open. Our page is one file. A big site loads hundreds.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Which panel answers which question?',
      body: 'Do not learn all the panels now. Start from your question:\n\n- "What is this part of the page, and why does it look like that?" **Elements**\n- "Why does nothing happen?" **Console**\n- "What does the code on that line say?" **Sources**\n- "Did the picture arrive?" **Network**\n- "What has this site kept on my computer?" **Application**\n- "Why is the page so slow?" **Performance**, and for a quick report **Lighthouse**\n\nIf you do not see a tab, the window is too narrow for all of them. Click the **»** sign at the end of the tabs for the rest.',
    },
    {
      kind: 'text',
      heading: 'Give yourself room',
      body: 'DevTools opens at one side of the window and makes the page smaller. You can [[dock]] it somewhere else.\n\nClick the **three dots** at the top right of DevTools. Beside **Dock side** are four small pictures: a window of its own, left, bottom and right. At the bottom is best for a wide page. A window of its own is best with two screens.\n\nDrag the edge of DevTools to make it bigger. To make its text bigger, click inside DevTools and press Ctrl and + (Mac: Cmd and +).',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Find any tool by its name',
      body: 'With DevTools open, press **Ctrl+Shift+P** (Mac: Cmd+Shift+P). This is the [[Command Menu]]. Type a word, such as `dark` or `screenshot`, and choose a line from the list.\n\nDo you think you have changed a setting by accident? Press F1 inside DevTools. At the end of the first page is a button that restores the defaults.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Never paste code from a stranger into the Console',
      body: 'The Console runs code as if you had written it yourself. On a site where you are signed in, that code can read your messages or send them away.\n\n"Paste this to see who visited your profile" is always a trick. Chrome warns you too, the first time you paste something there.',
    },
    {
      kind: 'steps',
      heading: 'Try it in your own browser',
      steps: [
        { title: 'Open your practice page', detail: 'Double-click `practice.html`, then press F12.' },
        { title: 'Open the tree', detail: 'In Elements, click the triangle beside `<ul>`. Three `<li>` lines appear. Move the mouse over them: each part lights up on the page.' },
        { title: 'Read the error', detail: 'Click **Console**. You see "The shop is open" and one red message. A small red sign at the top of DevTools counts the errors.' },
        { title: 'Jump to the line', detail: 'Click `practice.html:16` at the right of the red message. Sources opens, and the line is marked.' },
        { title: 'Repair it', detail: 'In your editor, change line 16 to `console.log("Closed on Sunday");` and save. Press F5 in the browser. The red message is gone, and the second text is there.' },
        { title: 'Move the window', detail: 'Use the three dots in DevTools to dock it at the bottom, then at the right again. Keep the one you like.' },
      ],
    },
    {
      kind: 'summary',
      points: [
        'DevTools is built into every browser. Open it with F12, or right-click something and choose Inspect.',
        'Each panel has one job. Looks: Elements. Errors: Console. Code: Sources. Files: Network.',
        'An error in the Console names the file and the line. Click the name to go there.',
        'Changes in DevTools are only in your own copy of the page. Loading the page again brings the old one back.',
        'Never paste code from a stranger into the Console.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Saving the practice page as `practice.html.txt`.', why: 'Notepad adds .txt by itself. The browser then shows the code as text instead of a page.', fix: 'In the Save window, set "Save as type" to All files, and type the full name with .html at the end.' },
    { mistake: 'Editing the file and wondering why the page looks the same.', why: 'The browser still shows the page it read before. It does not look at the file again by itself.', fix: 'Save the file first, then press F5 in the browser.' },
    { mistake: 'Opening DevTools on one tab and expecting it on the others.', why: 'DevTools belongs to one tab. Every other tab has its own.', fix: 'Go to the tab with the page you want to look at, and press F12 there.' },
    { mistake: 'Closing DevTools at once because it looks too difficult.', why: 'It shows hundreds of things. Even people who use it daily need only a few of them.', fix: 'Start with your question, open the one panel for it, and ignore the rest.' },
  ],
  realWorld: [
    'People who build websites keep DevTools open all day. It is the first place they look when something is wrong.',
    'When you report a fault in a website, a picture of its Console often helps more than a long description.',
    'You can look at how any site is built. Many people learned a lot of their HTML and CSS by inspecting pages they liked.',
  ],
  activities: [
    {
      kind: 'match',
      id: 'pick-panel',
      title: 'Which Panel First?',
      brief: 'Drag each question onto the panel that answers it.',
      difficulty: 1,
      xp: 70,
      hints: ['Elements is about the parts of the page and how they look.', 'Messages and errors are in the Console. Loaded files are in Network.'],
      targets: [
        { id: 'elements', label: 'Elements', detail: 'The HTML and CSS of the page' },
        { id: 'console', label: 'Console', detail: 'Messages and errors' },
        { id: 'sources', label: 'Sources', detail: 'The code, with line numbers' },
        { id: 'network', label: 'Network', detail: 'The files the page loaded' },
      ],
      cards: [
        { id: 'c1', label: 'Is this line a heading or a paragraph?', targetId: 'elements', wrongFeedback: 'Heading or paragraph is a question about HTML. Which panel shows the HTML tree?' },
        { id: 'c2', label: 'Why is this text so big?', targetId: 'elements', wrongFeedback: 'Size is part of the CSS. Which panel shows the CSS beside the HTML?' },
        { id: 'c3', label: 'I press the button and nothing happens. Is there an error?', targetId: 'console', wrongFeedback: 'Red error messages are collected in one panel. It also shows what console.log prints.' },
        { id: 'c4', label: 'What did console.log print?', targetId: 'console', wrongFeedback: 'Printed messages go to the panel with almost the same name.' },
        { id: 'c5', label: 'What does line 16 of the code say?', targetId: 'sources', wrongFeedback: 'Which panel opens when you click a name such as practice.html:16?' },
        { id: 'c6', label: 'Did the picture logo.png arrive?', targetId: 'network', wrongFeedback: 'A picture is a file. Which panel lists every file that the page loads?' },
      ],
    },
    {
      kind: 'debug',
      id: 'clue-in-console',
      title: 'The Clue in the Console',
      brief: 'A page should show four messages, but stops after the first. Use the line number in the Console to repair the code.',
      difficulty: 1,
      xp: 90,
      hints: [
        'The message ends with `shop.js:2`. That means: file shop.js, line 2. Look only at that line first.',
        'On line 2, `consolelog` needs a dot in the middle: `console.log("Open from 9 to 17");`. Now run the code again. A new message appears.',
        'The next message says that `Closed` is not defined. Text needs quotes: `console.log("Closed on Sunday");`.',
      ],
      ticket: {
        title: 'The opening times are missing',
        reporter: 'Rosa, plant shop',
        body: 'The page greets our visitors, but the opening times never appear. I pressed F12 and made a copy of the Console for you.',
        severity: 'medium',
      },
      evidence: [
        { label: 'Console', content: 'Welcome to the plant shop                             shop.js:1\n✕ Uncaught ReferenceError: consolelog is not defined   shop.js:2\n    at shop.js:2:1' },
        { label: 'How to read it', content: 'shop.js:1    file shop.js, line 1: this line worked\nshop.js:2    file shop.js, line 2: the program stopped here\n\nThe lines after the error never ran. They may hide another mistake.' },
      ],
      buggyCode: 'console.log("Welcome to the plant shop");\nconsolelog("Open from 9 to 17");\nconsole.log("Free parking");\nconsole.log(Closed);\n',
      solution: 'console.log("Welcome to the plant shop");\nconsole.log("Open from 9 to 17");\nconsole.log("Free parking");\nconsole.log("Closed on Sunday");\n',
      tests: [
        printsLine('t1', 1, 'Welcome to the plant shop'),
        printsLine('t2', 2, 'Open from 9 to 17'),
        printsLine('t3', 3, 'Free parking'),
        printsLine('t4', 4, 'Closed on Sunday'),
      ],
      rootCause: 'Line 2 said `consolelog` without the dot, so the program stopped there. Line 4 had a second mistake: the text had no quotes. The browser shows only the first error, because nothing after it runs. So repair one error, run again, and look for the next.',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'open-check',
      title: 'Your First Look Inside',
      brief: 'Show that you can open DevTools and find your way.',
      difficulty: 1,
      xp: 90,
      passThreshold: 0.8,
      hints: ['F12 is not the only way in.', 'Changes in DevTools touch only your own copy of the page.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'You want to look at one particular button. What is the quickest way?',
          options: [
            { id: 'a', text: 'Right-click the button and choose Inspect' },
            { id: 'b', text: 'Open the page in Notepad', feedback: 'You would have to search for the button yourself. Inspect takes you straight to it.' },
            { id: 'c', text: 'Press F5', feedback: 'F5 only loads the page again.' },
          ],
          correct: ['a'],
          explanation: 'Inspect opens DevTools with exactly that element selected in the Elements panel.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'The Console shows this. Where is the mistake?',
          code: 'Uncaught ReferenceError: pric is not defined    cart.js:27',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: 'In the file cart.js, on line 27' },
            { id: 'b', text: 'In 27 different files', feedback: 'The number after the colon is a line number, not a count.' },
            { id: 'c', text: 'The message does not say', feedback: 'It does. Look at the right end: the file, a colon and the line.' },
          ],
          correct: ['a'],
          explanation: 'The name before the colon is the file, and the number after it is the line. Click it, and Sources opens there.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'In DevTools, you change the heading of a news site to your own name. Who sees it?',
          options: [
            { id: 'a', text: 'Everybody who visits the site', feedback: 'The news site keeps its own files. You changed only the copy in your browser.' },
            { id: 'b', text: 'Only you, until you load the page again' },
            { id: 'c', text: 'Everybody in your house', feedback: 'Their browsers have copies of their own.' },
          ],
          correct: ['b'],
          explanation: 'DevTools changes the copy of the page in this tab. Loading the page again brings the original back.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'You double-click practice.html, and the browser shows the code instead of the plant shop. What happened?',
          options: [
            { id: 'a', text: 'The file is really called practice.html.txt' },
            { id: 'b', text: 'The heading is missing', feedback: 'Without a heading, you would still see the rest of the page.' },
            { id: 'c', text: 'DevTools is closed', feedback: 'A page is drawn the same way, with DevTools open or closed.' },
          ],
          correct: ['a'],
          explanation: 'Notepad added .txt. Save the file again with "Save as type" set to All files.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'Somebody in a chat writes: "Paste this line into your Console to get free coins." What do you do?',
          options: [
            { id: 'a', text: 'Do not paste it' },
            { id: 'b', text: 'Paste it, because DevTools changes only my own copy', feedback: 'Code in the Console can do more than change the page. It can act as you on that site.' },
            { id: 'c', text: 'Paste it and close the tab quickly', feedback: 'The code runs at once. Closing the tab is too late.' },
          ],
          correct: ['a'],
          explanation: 'Code in the Console runs with everything you are allowed to do on that site. This is a well-known way to steal accounts.',
        },
      ],
    },
  ],
  masteryRequires: ['clue-in-console', 'open-check'],
};

/* ================================================================== */
/* devtools.elements                                                    */
/* ================================================================== */

const PARTY_PAGE = 'Garden party\nSaturday at four.\nPlease bring:\n • A chair   • A cake\n[ I will come ]\nThis line was added by a script.';
const PARTY_ROWS: DevtoolsRow[] = [
  { text: '▼ <body>' },
  { text: '    <h1>Garden party</h1>' },
  { text: '    <p class="when">Saturday at four.</p>' },
  { text: '    <p>Please bring:</p>' },
  { text: '  ▼ <ul>' },
  { text: '      <li>A chair</li>' },
  { text: '      <li>A cake</li>' },
  { text: '    </ul>' },
  { text: '    <p></p>' },
  { text: '    <button>I will come</button>' },
  { text: '  ▶ <script>…</script>' },
  { text: '    "This line was added by a script."' },
];
/** The tree with one row selected, and some rows changed. */
const party = (here: number, changed: Record<number, string> = {}): DevtoolsRow[] =>
  PARTY_ROWS.map((r, i) => ({ text: changed[i] ?? r.text, ...(i === here ? { here: true } : {}) }));

const elements: Lesson = {
  estimatedMinutes: 35,
  objectives: [
    { id: 'o1', text: 'Find any part of a page in the Elements tree, in three different ways.' },
    { id: 'o2', text: 'Change text, attributes and whole elements on the live page, and undo it.' },
    { id: 'o3', text: 'Explain why the Elements tree can differ from the HTML file.' },
    { id: 'o4', text: 'Recognise an element that was closed in the wrong place, and repair it in the file.' },
  ],
  newTerms: [
    { term: 'select tool', plain: 'The arrow in a box at the top left of DevTools. After a click on it, you can pick any part of the page with the mouse.' },
    { term: 'path', plain: 'The line at the bottom of the Elements panel, such as html, body, ul, li. It shows which elements the selected one sits inside.' },
    { term: 'page source', plain: 'The HTML exactly as it was written in the file. Ctrl+U shows it (Mac: Cmd+Option+U).' },
    { term: 'live page', plain: 'The page as it is in the browser at this moment, with every repair and every change.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A recipe and the cake on the table',
      intro: 'The HTML file is a recipe. What you see in the browser is the cake. They belong together, but they are not the same thing.',
      pairs: [
        { icon: '📜', everyday: 'The recipe in the book', idea: 'The [[page source]]: the HTML in the file' },
        { icon: '🎂', everyday: 'The cake on the table', idea: 'The [[live page]], which the Elements panel shows' },
        { icon: '👉', everyday: 'Pointing at one cherry: "What is that?"', idea: 'The [[select tool]]: click something, and see its HTML' },
        { icon: '🍒', everyday: 'Putting one more cherry on top', idea: 'Changing the page in Elements' },
        { icon: '📖', everyday: 'The recipe stays as it was', idea: 'The file does not change' },
      ],
      limits: 'Nobody can take an egg back out of a cake. In the Elements panel you can undo every change with Ctrl+Z, or load the page again.',
    },
    {
      kind: 'text',
      heading: 'The tree on the screen',
      body: 'The Elements panel shows the [[live page]] as a tree of elements. Each line is one element. Elements that sit inside it are moved a little to the right.\n\n- **▶** means closed: there is more inside. Click it to open that part.\n- **▼** means open.\n- **…** stands for content that is not shown yet.\n\nMove the mouse over a line, without clicking. That part lights up on the page. So you always see which line belongs to which part.',
    },
    {
      kind: 'steps',
      heading: 'Three ways to find an element',
      steps: [
        { title: 'Point at it', detail: 'Click the [[select tool]] at the top left of DevTools, or press Ctrl+Shift+C (Mac: Cmd+Shift+C). Then click the part of the page that you want.' },
        { title: 'Right-click it', detail: 'Choose **Inspect**. Use this when DevTools is still closed.' },
        { title: 'Search for it', detail: 'Click inside the Elements panel and press Ctrl+F (Mac: Cmd+F). Type a word of the text or the name of a class. Enter goes to the next match.' },
      ],
    },
    {
      kind: 'code',
      heading: 'The page for this lesson',
      language: 'html',
      code: '<!DOCTYPE html>\n<html lang="en">\n  <head>\n    <title>Party</title>\n  </head>\n  <body>\n    <h1>Garden party</h1>\n    <p class="when">Saturday at four.</p>\n    <p>Please bring:\n      <ul>\n        <li>A chair</li>\n        <li>A cake</li>\n      </ul>\n    </p>\n    <button>I will come</button>\n    <script>\n      document.body.append("This line was added by a script.");\n    </script>\n  </body>\n</html>',
      caption: 'You do not have to understand the script. It adds one line of text at the end of the page. Look at lines 9 to 14 too: a list inside a paragraph. That is not allowed, and you will see what the browser does about it.',
    },
    {
      kind: 'devtools',
      heading: 'Find it, change it, undo it',
      intro: 'The party page is open. Watch the tree and the page change together.',
      steps: [
        { panel: 'Elements', page: PARTY_PAGE, rows: party(-1), note: 'DevTools is open on the party page. Every part of the page is one line in the tree.' },
        { panel: 'Elements', page: PARTY_PAGE, rows: party(6, { 6: '      <li>A cake</li>   == $0' }), note: 'You use the [[select tool]] and click "A cake". Its line is selected. The grey `== $0` only marks the selected line. It is not part of the page.' },
        { panel: 'Elements', page: PARTY_PAGE.replace('A cake', 'A lemon cake'), rows: party(6, { 6: '      <li>A lemon cake</li>' }), note: 'You double-click the text, type "A lemon cake" and press Enter. The page changes at once.' },
        { panel: 'Elements', page: PARTY_PAGE.replace('A cake', 'A lemon cake').replace('\n[ I will come ]', ''), rows: party(-1, { 6: '      <li>A lemon cake</li>' }).filter((_, i) => i !== 9), note: 'You click the `<button>` line and press the Delete key. The button is gone from the tree and from the page.' },
        { panel: 'Elements', page: PARTY_PAGE.replace('A cake', 'A lemon cake'), rows: party(9, { 6: '      <li>A lemon cake</li>' }), note: 'You press Ctrl+Z (Mac: Cmd+Z). The button is back. Press it again to undo the older change as well.' },
      ],
    },
    {
      kind: 'text',
      heading: 'What you can do with a line',
      body: '- **Change text:** double-click the text, type, press Enter.\n- **Change an attribute:** double-click its value, such as `when`. Press Enter to keep it, or Esc to leave it as it was.\n- **Add an attribute:** right-click the line and choose **Add attribute**.\n- **Rewrite a whole part:** right-click and choose **Edit as HTML**, or press F2. Click somewhere else when you are done.\n- **Hide it for a moment:** press H. Press H again to show it.\n- **Remove it:** press Delete.\n- **Move it:** drag the line to another place.\n- **Copy it:** right-click, then **Copy**, then **Copy element**.',
    },
    {
      kind: 'text',
      heading: 'Where am I? Look at the path',
      body: 'In a big page it is easy to get lost in the tree. At the bottom of the panel is the [[path]]. For the cake, it says `html  body  ul  li`.\n\nRead it from left to right: the `li` is inside a `ul`, which is inside the `body`. Click any name to go there.\n\nIs the element far down the page, where you cannot see it? Right-click its line and choose **Scroll into view**.',
    },
    {
      kind: 'devtools',
      heading: 'Why the tree is not the same as the file',
      intro: 'Compare the file with the Elements panel. There are two differences in this small page.',
      steps: [
        { panel: 'Elements', page: 'The page source (Ctrl+U):\n\n<p>Please bring:\n  <ul>\n    <li>A chair</li>\n    <li>A cake</li>\n  </ul>\n</p>', rows: party(3), note: 'In the file, the list sits **inside** the paragraph. In the tree, the paragraph ends before the list. The two do not match.' },
        { panel: 'Elements', page: 'The page source (Ctrl+U):\n\n<p>Please bring:\n  <ul>\n    <li>A chair</li>\n    <li>A cake</li>\n  </ul>\n</p>', rows: party(8), note: 'A paragraph may not hold a list. So the browser closes it when the `<ul>` starts. The `</p>` that is left over becomes an empty paragraph. The browser repairs, and says nothing.' },
        { panel: 'Elements', page: 'The page source (Ctrl+U):\n\n<button>I will come</button>\n<script> … </script>\n</body>', rows: party(11), note: 'The last line is a second difference. In the file it stands only inside the script. The script ran and put the text on the page, so the tree has it.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Two views, two questions',
      body: 'The [[page source]] answers: "What is written in my file?"\n\nThe Elements panel answers: "What did the browser make of it?" It shows the page after two kinds of change:\n\n- The browser **repaired** HTML that was not correct.\n- A script **changed** the page.\n\nWhen a page looks strange, start with Elements. If the tree is not what you wrote, look for a tag that is closed too late, too early or not at all.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Your file does not change',
      body: 'Everything you do in Elements is gone when you load the page again. That makes it a safe place to try things.\n\nDo you like the result? Then make the same change in your editor and save the file.',
    },
    {
      kind: 'steps',
      heading: 'Try it in your own browser',
      steps: [
        { title: 'Make the page', detail: 'Copy the code above into a text file, save it as `party.html`, open it and press F12.' },
        { title: 'Pick an element', detail: 'Click the select tool, then "A cake" on the page. Look at its line in the tree and at the path below it.' },
        { title: 'Change the heading', detail: 'Double-click the text "Garden party" in the tree. Type something else and press Enter.' },
        { title: 'Add a guest gift', detail: 'Right-click the `<ul>` line and choose **Edit as HTML**. Write one more line, `<li>A song</li>`, before `</ul>`. Then click outside the box.' },
        { title: 'Compare with the file', detail: 'Press Ctrl+U (Mac: Cmd+Option+U). A new tab shows the page source. Your changes are not there, and the last line of the page is not there as text either.' },
        { title: 'Load the page again', detail: 'Go back and press F5. Your changes are gone.' },
      ],
    },
    {
      kind: 'summary',
      points: [
        'The Elements panel shows the live page as a tree. Move the mouse over a line, and that part lights up.',
        'Find an element with the select tool (Ctrl+Shift+C), with Inspect, or with Ctrl+F inside the panel.',
        'Double-click to change text or attributes, press Delete to remove, and press Ctrl+Z to undo.',
        'The tree can differ from your file, because the browser repairs mistakes and scripts change the page.',
        'Changes are lost when you load the page again. Put the good ones into your file.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Looking only at the file when a page looks strange.', why: 'The browser may have repaired your HTML in a way you did not expect. The file does not show that.', fix: 'Look at the same place in Elements, and compare which element sits inside which.' },
    { mistake: 'Improving a page in Elements for an hour, then pressing F5.', why: 'Loading the page again reads the file. Everything you changed in DevTools is lost.', fix: 'Copy each good change into your file at once. Right-click, Copy, Copy element helps.' },
    { mistake: 'Pressing Ctrl+F and finding nothing in the tree.', why: 'If you clicked on the page last, the browser searches the text of the page instead of the tree.', fix: 'Click a line in the Elements panel first, then press Ctrl+F. The search box appears at the bottom of the panel.' },
    { mistake: 'Thinking that `== $0` is part of the HTML.', why: 'DevTools writes it beside the line that is selected. Nobody typed it into the page.', fix: 'Ignore it. It moves with your selection.' },
  ],
  realWorld: [
    'Before they change any code, designers try a longer heading in Elements to see whether it still fits.',
    'People who make help pages change names in Elements before they take a picture, so that no real customer is shown.',
    'When a site is built by large programs, its page source can be almost empty. Only the Elements panel shows what is really there.',
  ],
  activities: [
    {
      kind: 'page',
      id: 'make-it-last',
      title: 'Make the Changes Last',
      brief: 'You tried three changes in the Elements panel, and everybody liked them. Then somebody pressed F5. Put them into the file.',
      difficulty: 1,
      xp: 60,
      hints: [
        'Each job is one line of the HTML. Change the text between the start tag and the end tag.',
        'For job 2, write one more line before `</ul>`: `<li>A song</li>`.',
        'For job 3, delete the whole line with the `<p>` in it, from `<p>` to `</p>`.',
      ],
      starter: {
        html: '<!-- 1. Change the heading to: Big garden party -->\n<h1>Garden party</h1>\n\n<!-- 2. Add a third item to the list: A song -->\n<p>Please bring:</p>\n<ul>\n  <li>A chair</li>\n  <li>A cake</li>\n</ul>\n\n<!-- 3. Delete this paragraph -->\n<p>This page is not ready.</p>\n',
      },
      solution: {
        html: '<h1>Big garden party</h1>\n\n<p>Please bring:</p>\n<ul>\n  <li>A chair</li>\n  <li>A cake</li>\n  <li>A song</li>\n</ul>\n',
      },
      tests: [
        { id: 'heading', description: 'The heading says: Big garden party', assert: '(() => { const t = $t.q("h1") ? $t.text("h1").trim() : ""; if (t !== "Big garden party") throw new Error("The heading says: " + (t || "nothing")); return true; })()' },
        { id: 'item', description: 'The third item of the list says: A song', assert: '(() => { const n = $t.count("ul > li"); if (n !== 3) throw new Error("The list has " + n + " items."); const t = $t.all("ul > li")[2].textContent.trim(); if (t !== "A song") throw new Error("The third item says: " + t); return true; })()' },
        { id: 'gone', description: 'The paragraph "This page is not ready." is gone', assert: '(() => { if ($t.all("p").some((p) => p.textContent.includes("not ready"))) throw new Error("It is still on the page."); return true; })()' },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'match',
      id: 'elements-moves',
      title: 'What Do You Press?',
      brief: 'Drag each wish onto the action that does it in the Elements panel.',
      difficulty: 2,
      xp: 80,
      hints: ['To change a thing, double-click it.', 'Delete removes for good, until you undo it. H only hides.'],
      targets: [
        { id: 'select', label: 'Ctrl+Shift+C, then click on the page' },
        { id: 'double', label: 'Double-click in the tree' },
        { id: 'undo', label: 'Ctrl+Z' },
        { id: 'search', label: 'Ctrl+F in the panel' },
        { id: 'source', label: 'Ctrl+U' },
      ],
      cards: [
        { id: 'c1', label: 'I see a strange box on the page and want its line in the tree', targetId: 'select', wrongFeedback: 'You can point at the box with the mouse. Which keys start the select tool?' },
        { id: 'c2', label: 'I want to try a longer heading', targetId: 'double', wrongFeedback: 'You change text right there in the tree, with two quick clicks.' },
        { id: 'c3', label: 'I want to change the value of a class attribute', targetId: 'double', wrongFeedback: 'An attribute is changed in the same way as text.' },
        { id: 'c4', label: 'I deleted the wrong element', targetId: 'undo', wrongFeedback: 'DevTools can undo, with the same keys as most programs.' },
        { id: 'c5', label: 'I know a word of the text, but not where it is', targetId: 'search', wrongFeedback: 'Search the tree for that word.' },
        { id: 'c6', label: 'I want to see what is really written in the file', targetId: 'source', wrongFeedback: 'The tree shows the live page. The file is the page source.' },
      ],
    },
    {
      kind: 'page',
      id: 'repair-the-tree',
      title: 'Repair the Tree',
      brief: 'Three things on this page look wrong. The comments show what the Elements panel says about each. Find the mistakes in the HTML and repair them.',
      difficulty: 2,
      xp: 130,
      hints: [
        'Job 1: in the tree, the third `<li>` comes after `</ul>`. Move `</ul>` down, so that it stands after all three items.',
        'Job 2: an end tag has a slash. The second `<strong>` should be `</strong>`.',
        'Job 3: read the name of the attribute letter by letter. A link needs `href`.',
      ],
      starter: {
        html: '<h1>Garden party</h1>\n\n<!-- 1. One item stands outside the list. Elements shows:\n     <ul>\n       <li>A chair</li>\n       <li>A cake</li>\n     </ul>\n     <li>A song</li>\n-->\n<ul>\n  <li>A chair</li>\n  <li>A cake</li>\n</ul>\n<li>A song</li>\n\n<!-- 2. Everything after "at four" is bold. Elements shows:\n     <strong>at four<strong> on Saturday. ...\n     One bold element sits inside another, and nothing closes them.\n-->\n<p>We start <strong>at four<strong> on Saturday.</p>\n<p>It ends when the cake is gone.</p>\n\n<!-- 3. The link cannot be clicked. Elements shows:\n     <a herf="map.html">The way to the garden</a>\n-->\n<p><a herf="map.html">The way to the garden</a></p>\n',
      },
      solution: {
        html: '<h1>Garden party</h1>\n\n<ul>\n  <li>A chair</li>\n  <li>A cake</li>\n  <li>A song</li>\n</ul>\n\n<p>We start <strong>at four</strong> on Saturday.</p>\n<p>It ends when the cake is gone.</p>\n\n<p><a href="map.html">The way to the garden</a></p>\n',
      },
      tests: [
        { id: 'list', description: 'All three items are inside the list', assert: '(() => { const inside = $t.count("ul > li"); const all = $t.count("li"); if (all !== 3) throw new Error("There are " + all + " items on the page. Keep all three."); if (inside !== 3) throw new Error("Only " + inside + " of the 3 items are inside the list."); return true; })()' },
        { id: 'bold', description: 'Only the words "at four" are bold', assert: '(() => { const n = $t.count("strong"); if (n !== 1) throw new Error("The tree has " + n + " bold elements. There should be 1."); const t = $t.text("strong").trim(); if (t !== "at four") throw new Error("The bold text is: " + t); return true; })()' },
        { id: 'link', description: 'The link goes to map.html', assert: '(() => { const to = $t.q("a") && $t.attr("a", "href"); if (!to) throw new Error("The link has no href attribute."); if (to !== "map.html") throw new Error("The link goes to: " + to); return true; })()' },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'elements-check',
      title: 'Read the Tree',
      brief: 'Decide what the Elements panel tells you.',
      difficulty: 2,
      xp: 100,
      passThreshold: 0.8,
      hints: ['Elements shows the live page. The page source shows the file.', 'Moved to the right means: inside the element above.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'Your file has no `<p></p>`, but the Elements panel shows an empty one. What is the most likely reason?',
          options: [
            { id: 'a', text: 'The browser repaired HTML that was not correct' },
            { id: 'b', text: 'DevTools adds one to every page', feedback: 'DevTools shows what the browser made. It adds nothing of its own.' },
            { id: 'c', text: 'Somebody changed the file', feedback: 'You just looked at the file, and it is not there.' },
          ],
          correct: ['a'],
          explanation: 'A paragraph that held a list is a typical cause. The browser ends it early, and the extra `</p>` becomes an empty paragraph.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'This is part of the Elements tree. What sits directly inside the `<div>`?',
          code: '▼ <div>\n    <h2>Soup</h2>\n  ▼ <ul>\n      <li>Tomato</li>\n      <li>Onion</li>\n    </ul>\n  </div>',
          codeLanguage: 'html',
          options: [
            { id: 'a', text: 'The heading and the list' },
            { id: 'b', text: 'Only the heading', feedback: 'The `<ul>` stands as far to the right as the heading. So it is inside the div too.' },
            { id: 'c', text: 'The heading and the two items', feedback: 'The items are one step further to the right. They are inside the list.' },
          ],
          correct: ['a'],
          explanation: 'Lines with the same distance from the left are neighbours. The items are inside the list, one level deeper.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'You see a text on the page, but Ctrl+U does not show it anywhere. Where does it come from?',
          options: [
            { id: 'a', text: 'A script put it on the page' },
            { id: 'b', text: 'It is a mistake of your screen', feedback: 'The text is really on the page. Look in Elements: it has a place in the tree.' },
            { id: 'c', text: 'From the title of the page', feedback: 'The title is on the browser tab, and you would find it in the page source.' },
          ],
          correct: ['a'],
          explanation: 'The page source is the file as it was written. Scripts change the live page later, and Elements shows the result.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'In Elements, you gave the heading a better text. What must you do to keep it?',
          options: [
            { id: 'a', text: 'Make the same change in the HTML file and save it' },
            { id: 'b', text: 'Press F5', feedback: 'That does the opposite: the page is read from the file again, and your change is lost.' },
            { id: 'c', text: 'Press Enter twice', feedback: 'Enter ends the typing in DevTools. The file still has the old text.' },
          ],
          correct: ['a'],
          explanation: 'Elements changes only the live page in this tab. The file is what everybody gets.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'You want to know how the page looks without a big picture, and then have it back. What is the easiest?',
          options: [
            { id: 'a', text: 'Select its line and press H, then H again' },
            { id: 'b', text: 'Delete the picture file from your computer', feedback: 'That is hard to undo, and you need the file later.' },
            { id: 'c', text: 'Close the browser', feedback: 'Then you see nothing at all.' },
          ],
          correct: ['a'],
          explanation: 'H hides an element and shows it again. Delete and Ctrl+Z would work as well.',
        },
      ],
    },
  ],
  masteryRequires: ['repair-the-tree', 'elements-check'],
};

/* ================================================================== */
/* devtools.styles                                                      */
/* ================================================================== */

const TEA_PAGE = 'Tea house\nMint tea 2.50      (grey, not green)\nOpen until six.';
const TEA_TREE: DevtoolsRow[] = [
  { text: '▼ <body>' },
  { text: '    <h1>Tea house</h1>' },
  { text: '  ▼ <div id="menu">' },
  { text: '      <p class="price">Mint tea 2.50</p>', here: true },
  { text: '      <p>Open until six.</p>' },
  { text: '    </div>' },
  { text: '  </body>' },
];
const TEA_STYLES: DevtoolsRow[] = [
  { text: 'element.style {\n}' },
  { text: '#menu p {', at: 'tea.html:9' },
  { text: '  color: gray;' },
  { text: '}' },
  { text: '.price {', at: 'tea.html:8' },
  { text: '  ⚠ font-wieght: bold;', tone: 'off' },
  { text: '}' },
  { text: '.price {', at: 'tea.html:7' },
  { text: '  color: green;', tone: 'off' },
  { text: '}' },
  { text: 'p {', at: 'user agent stylesheet' },
  { text: '  display: block;' },
  { text: '}' },
  { text: 'Inherited from body' },
  { text: 'body {', at: 'tea.html:6' },
  { text: '  font-family: Arial;' },
  { text: '  color: navy;', tone: 'off' },
  { text: '}' },
];
/** The Styles list with one row marked. */
const teaStyles = (here: number): DevtoolsRow[] => TEA_STYLES.map((r, i) => (i === here ? { ...r, here: true } : r));

const styles: Lesson = {
  estimatedMinutes: 40,
  objectives: [
    { id: 'o1', text: 'Read the Styles list from top to bottom, and say which rule wins.' },
    { id: 'o2', text: 'Tell from the signs why a line is not used: another rule wins, or the browser does not understand it.' },
    { id: 'o3', text: 'Find out why a rule is missing from the list.' },
    { id: 'o4', text: 'Try a repair on the live page, then write it into the CSS file.' },
  ],
  newTerms: [
    { term: 'Styles tab', plain: 'The part of the Elements panel that lists every CSS rule for the selected element, with the strongest at the top.' },
    { term: 'Computed tab', plain: 'The tab beside Styles. It shows only the final result: one value for each property.' },
    { term: 'element.style', plain: 'The first entry in the Styles tab. It holds styles for this one element only, such as those you try out there.' },
    { term: 'user agent stylesheet', plain: 'The name DevTools gives to the browser\'s own rules, such as bold headings and blue links. "User agent" is an old word for browser.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A shopping list that several people wrote on',
      intro: 'A list hangs on the fridge. Everybody in the family has written on it, and some lines are crossed out. With a good look, you can tell what will be bought, and why.',
      pairs: [
        { icon: '✍️', everyday: 'The name beside each line: who wrote it', idea: 'The file and line of each rule, such as `tea.html:7`' },
        { icon: '❌', everyday: 'A line crossed out, because a newer wish counts', idea: 'A crossed-out style: another rule wins' },
        { icon: '❓', everyday: 'A word that nobody can read', idea: 'A crossed-out style with a warning sign: a spelling mistake' },
        { icon: '🖨️', everyday: 'What the shop had printed on the paper already', idea: 'The [[user agent stylesheet]]: the browser\'s own rules' },
        { icon: '🏠', everyday: 'A wish on the fridge of the neighbours', idea: 'A rule whose selector does not match: it is not in the list at all' },
      ],
      limits: 'On a family list, people can argue about what counts. In CSS the order is always settled by the same rules, which you know already: !important, specificity, then the order in the file.',
    },
    {
      kind: 'text',
      heading: 'Do not guess. Look it up.',
      body: '"I wrote `color: green`, but the text is grey." It is tempting to change the CSS again and again until something works.\n\nThe browser knows the answer. Select the element in the Elements panel and look at the [[Styles tab]] beside the tree. It lists **every** rule that matches this element:\n\n- The strongest rule is at the top, the weakest at the bottom.\n- At the right of each rule is the file and the line where it is written. Click it to go there.\n- A line that is not used is **crossed out**.',
    },
    {
      kind: 'code',
      heading: 'A page with three lost styles',
      language: 'html',
      code: '<!DOCTYPE html>\n<html lang="en">\n  <head>\n    <title>Tea house</title>\n    <style>\n      body { font-family: Arial; color: navy; }\n      .price { color: green; }\n      .price { font-wieght: bold; }\n      #menu p { color: gray; }\n      .prise { font-size: 24px; }\n    </style>\n  </head>\n  <body>\n    <h1>Tea house</h1>\n    <div id="menu">\n      <p class="price">Mint tea 2.50</p>\n      <p>Open until six.</p>\n    </div>\n  </body>\n</html>',
      caption: 'The price should be green, bold and big. It is none of these. Lines 7, 8 and 10 each fail for a different reason.',
    },
    {
      kind: 'devtools',
      heading: 'Three lost styles, three reasons',
      intro: 'You right-click the price and choose Inspect. Read the Styles tab from top to bottom.',
      steps: [
        { panel: 'Elements', page: TEA_PAGE, rows: TEA_TREE, side: { title: 'Styles', rows: teaStyles(-1) }, note: 'The price is selected. Beside the tree are all the rules that match it. The strongest stand at the top.' },
        { panel: 'Elements', page: TEA_PAGE, rows: TEA_TREE, side: { title: 'Styles', rows: teaStyles(8) }, note: '**Reason 1: another rule wins.** `color: green` is crossed out, without a warning sign. So look further up for a `color` that is not crossed out.' },
        { panel: 'Elements', page: TEA_PAGE, rows: TEA_TREE, side: { title: 'Styles', rows: teaStyles(2) }, note: 'There it is: `#menu p` sets `color: gray`. Its selector has an id, so it scores higher than `.price`. The winner is in `tea.html`, line 9.' },
        { panel: 'Elements', page: TEA_PAGE, rows: TEA_TREE, side: { title: 'Styles', rows: teaStyles(5) }, note: '**Reason 2: the browser does not understand it.** This line is crossed out **and** has a warning sign. Read it letter by letter: `wieght` should be `weight`.' },
        { panel: 'Elements', page: TEA_PAGE, rows: TEA_TREE, side: { title: 'Styles', rows: teaStyles(-1) }, note: '**Reason 3: the rule is not in the list.** You look for `font-size: 24px` and it is nowhere. So its selector does not match this element. It says `.prise`, but the class is `price`.' },
        { panel: 'Elements', page: TEA_PAGE, rows: TEA_TREE, side: { title: 'Styles', rows: teaStyles(13) }, note: 'At the bottom is what the element gets from its parents, under **Inherited from body**. The font comes from there. The navy colour loses, because inherited values are the weakest.' },
      ],
    },
    {
      kind: 'text',
      heading: 'What each sign means',
      body: '- **Crossed out:** another rule sets the same property and wins. Find the winner higher up. Or give your rule a stronger selector.\n- **Crossed out, with a warning sign:** a name or a value is wrong. Rest the mouse on the sign to read which one. Typical: a spelling mistake, `font-size: 20` without `px`, or a missing semicolon on the line before.\n- **A pale line with a small "i":** the line is correct, but has no effect here. Rest the mouse on the "i", and Chrome says why.\n- **Not in the list:** the selector does not match, or the browser has not read this rule yet.\n- **user agent stylesheet:** a rule of the browser itself. You cannot edit it, but any rule of yours beats it.',
    },
    {
      kind: 'text',
      heading: 'My rule is not in the list. What now?',
      body: 'Check these four things in this order:\n\n1. Did you save the file, and load the page again?\n2. Is the selector written exactly like the class or id in the tree? Capital letters count.\n3. Did you select the right element? Perhaps you clicked the box around it.\n4. Is a `}` missing just before your rule? Then your rule counts as a part of the one before it, and no longer matches.\n\nSometimes the browser still uses an old copy of a CSS file. Press **Ctrl+F5** (Mac: Cmd+Shift+R) to fetch everything anew.',
    },
    {
      kind: 'preview',
      heading: 'Try the repairs one by one',
      intro: 'This is the tea house with its CSS. Each button does what you would do in the Styles tab.',
      html: '<h2>Tea house</h2>\n<div id="menu">\n  <p class="price">Mint tea 2.50</p>\n  <p>Open until six.</p>\n</div>',
      css: 'body { font-family: Arial, sans-serif; color: navy; margin: 12px 16px; }\n.price { color: green; }\n.price { font-wieght: bold; }\n#menu p { color: gray; }\n.prise { font-size: 24px; }',
      variants: [
        { label: 'As written', css: '', note: 'The price is grey, thin and small. All three wishes are lost.' },
        { label: 'Untick gray', css: '#menu p { color: inherit; }\n#menu .price { color: green; }', note: 'You take the tick away beside `color: gray`. Now green shows that it was only waiting. But "Open until six." loses its grey too, and turns navy.' },
        { label: '#menu .price', css: '#menu .price { color: green; }', note: 'Better: change the selector `.price` to `#menu .price`. It now scores higher than `#menu p`, and the other line stays grey.' },
        { label: '+ font-weight', css: '#menu .price { color: green; font-weight: bold; }', note: 'You double-click the misspelt name and correct it. The warning sign disappears, and the price is bold.' },
        { label: '+ font-size', css: '#menu .price { color: green; font-weight: bold; font-size: 24px; }', note: 'You correct the class name `.prise` in the file. Now the rule matches, and the price is big.' },
      ],
      height: 170,
    },
    {
      kind: 'steps',
      heading: 'What you can do in the Styles tab',
      steps: [
        { title: 'Switch a line off and on', detail: 'Move the mouse over a rule. A tick box appears beside each line. Untick it, and the page shows at once what that line did.' },
        { title: 'Change a value', detail: 'Click the value and type. With a number, press the up and down arrow keys to change it by 1. Hold Shift to change it by 10.' },
        { title: 'Add a line', detail: 'Click the empty space just after the last line of a rule. Type a property, press Enter, type the value, press Enter.' },
        { title: 'Pick a colour', detail: 'Click the small coloured square beside a colour. A colour picker opens.' },
        { title: 'See the score of a selector', detail: 'Rest the mouse on a selector. Chrome shows its specificity, for example (1,0,1).' },
        { title: 'See the look under the mouse', detail: 'Click **:hov** at the top and tick `:hover`. The element now looks as if the mouse were on it, and stays that way while you work.' },
      ],
    },
    {
      kind: 'text',
      heading: 'The Computed tab: only the result',
      body: 'The Styles tab shows the whole argument. The [[Computed tab]] shows only how it ended: one value for each property, from A to Z.\n\nUse it when you ask "how big is this text **really**?" Type `font-size` into its filter box. Click the small triangle beside the property, and you see every rule that had a say, with the winner first.\n\nA colour looks different here: `gray` becomes `rgb(128, 128, 128)`. It is the same colour, written as numbers.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Do not reach for !important',
      body: 'When you see your line crossed out, `!important` looks like a quick way to win. It only hides the reason.\n\nYou have just seen which rule wins, and where it is. Give your selector a slightly higher score, or change the winning rule itself.',
    },
    {
      kind: 'steps',
      heading: 'Try it in your own browser',
      steps: [
        { title: 'Make the page', detail: 'Save the code above as `tea.html`, open it, right-click the price and choose **Inspect**.' },
        { title: 'Find the winner', detail: 'In Styles, find the crossed-out `color: green`. Then find the `color` above it that is not crossed out.' },
        { title: 'Switch it off', detail: 'Untick `color: gray`. The price turns green. Tick it again.' },
        { title: 'Read the warning', detail: 'Rest the mouse on the warning sign beside `font-wieght`. Chrome says that it does not know this property.' },
        { title: 'Ask for the result', detail: 'Open the **Computed** tab and type `color` into the filter. Click the triangle beside it to see all the rules.' },
        { title: 'Repair the file', detail: 'Correct lines 7, 8 and 10 in your editor, save, and press F5. The price is green, bold and big.' },
      ],
    },
    {
      kind: 'summary',
      points: [
        'Select an element, and the Styles tab lists every rule that matches it, with the strongest first.',
        'Crossed out means that another rule wins. Look for the same property further up.',
        'Crossed out with a warning sign means that the browser does not understand the line.',
        'If your rule is not in the list, its selector does not match, or the file was not read again.',
        'The Computed tab shows the final value of each property.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Changing the CSS again and again without looking at the Styles tab.', why: 'You repair a rule that may not even match, while another one wins.', fix: 'Inspect the element first. One look tells you which of the three reasons it is.' },
    { mistake: 'Treating every crossed-out line as a specificity problem.', why: 'With a warning sign, the line has a spelling mistake. A stronger selector does not help.', fix: 'Look for the warning sign first, and rest the mouse on it.' },
    { mistake: 'Inspecting the box around the text instead of the text.', why: 'Each element has its own list of rules. The rule you look for belongs to another one.', fix: 'Check in the tree which line is selected, then click the right one.' },
    { mistake: 'Searching for a mistake on the line with the warning sign, when it is on the line before.', why: 'If a semicolon is missing, the browser reads two lines as one long value.', fix: 'If the crossed-out line shows two properties at once, add the semicolon between them.' },
  ],
  realWorld: [
    'Many sites use a ready-made style kit. The Styles tab is the quick way to see which of its many rules is in the way.',
    'Designers sit beside a developer and change sizes with the arrow keys in Styles until both are happy.',
    'Email programs and site builders add rules of their own. The file name beside each rule shows where a strange style comes from.',
  ],
  activities: [
    {
      kind: 'match',
      id: 'sign-and-reason',
      title: 'What Does the Sign Mean?',
      brief: 'Drag what you see in the Styles tab onto the reason.',
      difficulty: 2,
      xp: 80,
      hints: ['A warning sign is about spelling: the browser cannot read the line.', 'A rule that does not match the element is not shown at all.'],
      targets: [
        { id: 'loses', label: 'Another rule wins' },
        { id: 'typo', label: 'The browser does not understand the line' },
        { id: 'nomatch', label: 'The selector does not match this element' },
        { id: 'browser', label: 'The browser brought this rule itself' },
        { id: 'parent', label: 'The value comes from a parent element' },
      ],
      cards: [
        { id: 'c1', label: 'color: green is crossed out, with no warning sign', targetId: 'loses', wrongFeedback: 'The line is written correctly. So something stronger must set the same property.' },
        { id: 'c2', label: 'font-size: 20 is crossed out, with a warning sign', targetId: 'typo', wrongFeedback: 'The warning sign marks a wrong name or value. What is missing after 20?' },
        { id: 'c3', label: 'Your rule .price is not in the list', targetId: 'nomatch', wrongFeedback: 'The list shows every rule that matches. Yours is not there.' },
        { id: 'c4', label: 'At the right, it says "user agent stylesheet"', targetId: 'browser', wrongFeedback: '"User agent" is an old word for browser.' },
        { id: 'c5', label: 'The rule stands under "Inherited from body"', targetId: 'parent', wrongFeedback: 'Inherited means: passed down from an element further out.' },
      ],
    },
    {
      kind: 'page',
      id: 'four-lost-styles',
      title: 'Four Lost Styles',
      brief: 'Four styles of the tea house do not work. The comments show what the Styles tab says about each. Repair styles.css, without !important.',
      difficulty: 2,
      xp: 140,
      hints: [
        'Job 1: the browser reads two lines as one. Put a semicolon after `rgb(0, 90, 60)`.',
        'Job 2: `#menu p` has an id and wins. Change the selector `.price` to `#menu .price`, which scores higher.',
        'Job 3: compare the selector with the class in the HTML, letter by letter. The class is `offer`.',
        'Job 4: a size needs a unit. Write `font-size: 20px;`.',
      ],
      locked: ['html'],
      starter: {
        html: '<h1 class="title">Tea house</h1>\n<div id="menu">\n  <p class="price">Mint tea 2.50</p>\n  <p class="offer">Today: a free biscuit</p>\n  <p class="hours">Open until six.</p>\n</div>\n<p class="book">Book a table: 555 0123</p>\n',
        css: 'body { font-family: system-ui, sans-serif; margin: 16px; }\n\n/* 1. The title should be dark green and 36px. Styles shows:\n      ⚠ color: rgb(0, 90, 60) font-size: 36px;     (crossed out) */\n.title {\n  color: rgb(0, 90, 60)\n  font-size: 36px;\n}\n\n/* The text of the menu is grey. Keep this rule. */\n#menu p {\n  color: rgb(90, 90, 90);\n}\n\n/* 2. The price should be green. Styles shows:\n      #menu p   color: rgb(90, 90, 90);\n      .price    color: rgb(0, 130, 60);             (crossed out) */\n.price {\n  color: rgb(0, 130, 60);\n}\n\n/* 3. The offer should be bold.\n      Styles does not show this rule at all. */\n.ofer {\n  font-weight: bold;\n}\n\n/* 4. The phone number should be 20px. Styles shows:\n      ⚠ font-size: 20;                              (crossed out) */\n.book {\n  font-size: 20;\n}\n',
      },
      solution: {
        html: '<h1 class="title">Tea house</h1>\n<div id="menu">\n  <p class="price">Mint tea 2.50</p>\n  <p class="offer">Today: a free biscuit</p>\n  <p class="hours">Open until six.</p>\n</div>\n<p class="book">Book a table: 555 0123</p>\n',
        css: 'body { font-family: system-ui, sans-serif; margin: 16px; }\n\n.title {\n  color: rgb(0, 90, 60);\n  font-size: 36px;\n}\n\n/* The text of the menu is grey. Keep this rule. */\n#menu p {\n  color: rgb(90, 90, 90);\n}\n\n/* An id and a class: 1-1-0 beats 1-0-1. */\n#menu .price {\n  color: rgb(0, 130, 60);\n}\n\n.offer {\n  font-weight: bold;\n}\n\n.book {\n  font-size: 20px;\n}\n',
      },
      tests: [
        { id: 'title-colour', description: 'The title is dark green', render: { check: 'style', selector: '.title', property: 'color', equals: 'rgb(0, 90, 60)' } },
        { id: 'title-size', description: 'The title is 36px', render: { check: 'style', selector: '.title', property: 'font-size', equals: '36px' } },
        { id: 'price', description: 'The price is green', render: { check: 'style', selector: '.price', property: 'color', equals: 'rgb(0, 130, 60)' } },
        { id: 'hours', description: 'The opening hours are still grey', render: { check: 'style', selector: '.hours', property: 'color', equals: 'rgb(90, 90, 90)' } },
        { id: 'offer', description: 'The offer is bold', render: { check: 'style', selector: '.offer', property: 'font-weight', equals: '700' } },
        { id: 'book', description: 'The phone number is 20px', render: { check: 'style', selector: '.book', property: 'font-size', equals: '20px' } },
        { id: 'no-important', description: 'There is no !important in styles.css', assert: '(() => { if (/!\\s*important/i.test($t.css)) throw new Error("There is an !important. A stronger selector does the job."); return true; })()' },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'styles-check',
      title: 'Who Wins, and Why?',
      brief: 'Read what the Styles tab shows, and find the reason.',
      difficulty: 2,
      xp: 110,
      passThreshold: 0.8,
      hints: ['The strongest rule is at the top of the list.', 'First look for a warning sign. Then look for the same property further up.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'This is the Styles tab for a button. The last line is crossed out, without a warning sign. Which colour does the button have?',
          code: '.shop .buy        shop.css:40\n  background: orange;\n\n.buy              shop.css:12\n  background: blue;      (crossed out)',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: 'Orange' },
            { id: 'b', text: 'Blue', feedback: 'Blue is crossed out, so it is not used.' },
            { id: 'c', text: 'None', feedback: 'One of the two lines is not crossed out. That one is used.' },
          ],
          correct: ['a'],
          explanation: 'The line that is not crossed out wins. `.shop .buy` has two classes, so it scores higher than `.buy`.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'The Styles tab shows one long crossed-out line with a warning sign. What is wrong?',
          code: '⚠ color: red margin-top: 8px;',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: 'A semicolon is missing after red' },
            { id: 'b', text: 'Another rule sets a stronger colour', feedback: 'Then there would be no warning sign, and only one property on the line.' },
            { id: 'c', text: 'Red is not a colour', feedback: 'Red is fine. But the browser read "red margin-top: 8px" as one value.' },
          ],
          correct: ['a'],
          explanation: 'Without the semicolon, both lines become one value that makes no sense. So neither of the two works.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'You wrote a new rule for `.Price`. The element is `<p class="price">`. What do you see in the Styles tab?',
          options: [
            { id: 'a', text: 'The rule is not in the list' },
            { id: 'b', text: 'The rule is crossed out', feedback: 'Only rules that match are shown at all. Capital letters count in class names.' },
            { id: 'c', text: 'The rule has a warning sign', feedback: 'The rule is written correctly. It is just meant for a class that this element does not have.' },
          ],
          correct: ['a'],
          explanation: '`.Price` and `.price` are two different classes. The selector does not match, so the rule is not listed.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'You only want to know how big a text is in the end, not why. Where do you look?',
          options: [
            { id: 'a', text: 'In the Computed tab, at font-size' },
            { id: 'b', text: 'In the CSS file', feedback: 'The file may have five different sizes for this text. It does not say which one won.' },
            { id: 'c', text: 'In the Console', feedback: 'The Console shows messages and errors, not sizes.' },
          ],
          correct: ['a'],
          explanation: 'The Computed tab shows one final value for each property.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'You unticked `color: gray` in Styles, and the text turned green. What does that tell you?',
          options: [
            { id: 'a', text: 'The gray line was the winner, and green was waiting below it' },
            { id: 'b', text: 'The file is repaired now', feedback: 'The file is unchanged. You tried something on the live page only.' },
            { id: 'c', text: 'Green was spelt wrongly', feedback: 'Then it could not show up now. The browser understood it all the time.' },
          ],
          correct: ['a'],
          explanation: 'Switching lines off is a quick test. When the winner is gone, the next rule takes its place.',
        },
      ],
    },
  ],
  masteryRequires: ['four-lost-styles', 'styles-check'],
};

/* ================================================================== */
/* devtools.layout                                                      */
/* ================================================================== */

const MARKET_PAGE = '[ Apples ]  [ Pears ]        [ Plums ]\n\n[ Our farm           ]\n[ Field  ] [ Barn   ] [ Pond   ]';
const MARKET_ROWS: DevtoolsRow[] = [
  { text: '▼ <body>' },
  { text: '  ▼ <div class="stall">   (flex)' },
  { text: '      <div class="card">Apples</div>' },
  { text: '      <div class="card">Pears</div>' },
  { text: '      <div class="card sale">Plums</div>' },
  { text: '    </div>' },
  { text: '  ▼ <div class="photos">   (grid)' },
  { text: '      <h2>Our farm</h2>' },
  { text: '      <p>Field</p>' },
  { text: '      <p>Barn</p>' },
  { text: '      <p>Pond</p>' },
  { text: '    </div>' },
  { text: '  </body>' },
];
const market = (here: number): DevtoolsRow[] => MARKET_ROWS.map((r, i) => (i === here ? { ...r, here: true } : r));

const layout: Lesson = {
  estimatedMinutes: 40,
  objectives: [
    { id: 'o1', text: 'Tell from the colours and numbers whether a space is padding, margin or gap.' },
    { id: 'o2', text: 'Show the lines and gaps of a flex row and of a grid on top of the page.' },
    { id: 'o3', text: 'Explain why a layout line is pale and has no effect.' },
    { id: 'o4', text: 'Find the element that makes a page too wide.' },
  ],
  newTerms: [
    { term: 'box drawing', plain: 'The picture at the top of the Computed tab. It shows one element as boxes inside boxes: margin, border, padding and content, with their sizes.' },
    { term: 'badge', plain: 'A small label beside a line in the Elements tree, such as flex or grid. Click it to draw the layout on the page.' },
    { term: 'overlay', plain: 'Lines and colours that DevTools draws on top of the page for you. They are not part of the page.' },
    { term: 'Layout tab', plain: 'A tab beside Styles and Computed. It lists every flex and grid element of the page, and says what to draw on top.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'An X-ray of a suitcase',
      intro: 'A suitcase is full, but why? From outside you see only its shape. The X-ray at the airport shows each thing in it, and the padding around it.',
      pairs: [
        { icon: '🧳', everyday: 'The suitcase from outside', idea: 'The page: you see a strange space, but not what causes it' },
        { icon: '🔍', everyday: 'The X-ray picture', idea: 'The [[overlay]]: coloured areas on top of the page' },
        { icon: '📏', everyday: 'The sizes written beside each thing', idea: 'The [[box drawing]] with the numbers of margin, border and padding' },
        { icon: '🔖', everyday: 'A label: "packed in rows"', idea: 'The [[badge]] that says flex or grid' },
        { icon: '🧦', everyday: 'The one sock that keeps the lid from closing', idea: 'The one element that makes the whole page too wide' },
      ],
      limits: 'An X-ray only shows. In DevTools you can also change every number you see, and the page moves at once.',
    },
    {
      kind: 'text',
      heading: 'Every space belongs to somebody',
      body: 'A space on a page never comes from nowhere. It is always one of these:\n\n- **padding**, inside an element\n- **margin**, outside an element\n- **gap**, between the items of a flex row or a grid\n- spare room that **justify-content** or **align-items** has shared out\n\nOn the page, all four look the same: empty. DevTools gives each one a colour of its own. So the question "where does this space come from?" takes you a few seconds.',
    },
    {
      kind: 'text',
      heading: 'The four colours',
      body: 'Move the mouse over a line in the Elements tree. The element lights up on the page:\n\n- **blue**: the content\n- **green**: the padding\n- **yellow**: the border\n- **orange**: the margin\n\nWith a flex row or a grid, the gaps are drawn in **purple** stripes.\n\nA small box beside the element shows its size, such as `154 × 52`: 154 pixels wide and 52 tall, with padding and border included.',
    },
    {
      kind: 'code',
      heading: 'A page with two faults',
      language: 'html',
      code: '<!DOCTYPE html>\n<html lang="en">\n  <head>\n    <title>Market</title>\n    <style>\n      .stall { display: flex; gap: 20px; }\n      .card { width: 120px; padding: 16px; border: 1px solid gray; }\n      .sale { margin-left: 40px; }\n      .photos { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; }\n      .photos h2 { grid-column: 1 / 3; background: gold; }\n    </style>\n  </head>\n  <body>\n    <div class="stall">\n      <div class="card">Apples</div>\n      <div class="card">Pears</div>\n      <div class="card sale">Plums</div>\n    </div>\n    <div class="photos">\n      <h2>Our farm</h2>\n      <p>Field</p> <p>Barn</p> <p>Pond</p>\n    </div>\n  </body>\n</html>',
      caption: 'Fault 1: the space before "Plums" is too big. Fault 2: the gold title should reach across all three columns, but stops after two.',
    },
    {
      kind: 'devtools',
      heading: 'Fault 1: where does the space come from?',
      intro: 'The space between Pears and Plums is 60 pixels. The gap is only 20.',
      steps: [
        { panel: 'Elements', page: MARKET_PAGE, rows: market(3), note: 'First you move the mouse over the Pears card. Blue, green and yellow light up, but no orange. So this card has no margin. It is not the cause.' },
        { panel: 'Elements', page: '[ Apples ]  [ Pears ]  ▒▒▒▒▒▒[ Plums ]\n                       orange', rows: market(4), note: 'Now the Plums card. An orange area appears on its left. The space is a margin of this card.' },
        { panel: 'Elements', page: MARKET_PAGE, rows: market(4), side: { title: 'Computed', rows: [{ text: 'margin         left 40', here: true }, { text: '  border       1' }, { text: '    padding    16' }, { text: '      content  120 × 18' }] }, note: 'You click the card and open the **Computed** tab. The [[box drawing]] shows the numbers: a left margin of 40. Together with the gap of 20, that makes 60.' },
        { panel: 'Elements', page: '[ Apples ]  [ Pears ]  [ Plums ]', rows: market(4), side: { title: 'Styles', rows: [{ text: '.sale {', at: 'market.html:8' }, { text: '  margin-left: 40px;', tone: 'off', here: true }, { text: '}' }, { text: '.card {', at: 'market.html:7' }, { text: '  width: 120px;' }, { text: '  padding: 16px;' }, { text: '  border: 1px solid gray;' }, { text: '}' }] }, note: 'In **Styles** you look for the margin. It is in `market.html`, line 8. You untick it, and the card moves into place. That is the line to delete in the file.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Badges: see how a row or a grid is built',
      body: 'Beside some lines in the tree is a small [[badge]] that says **flex** or **grid**. In this lesson it is written as `(flex)`.\n\nClick the badge. DevTools draws an [[overlay]] on the page, and it stays until you click the badge again:\n\n- For **flex**, you see each item, the gaps and the spare room.\n- For **grid**, you see every line with its number, counted from both ends.\n\nNo badge beside the box around your items? Then `display: flex` or `display: grid` is missing on it. That alone explains many faults.',
    },
    {
      kind: 'devtools',
      heading: 'Fault 2: the title is too short',
      intro: 'The gold title should fill the whole row. Let DevTools draw the grid lines.',
      steps: [
        { panel: 'Elements', page: '[ Our farm           ]\n[ Field  ] [ Barn   ] [ Pond   ]', rows: market(6), note: 'The box around the photos has a **grid** badge. You click it.' },
        { panel: 'Elements', page: '1          2          3          4\n| Our farm            |          |\n|----------|----------|----------|\n| Field    | Barn     | Pond     |\n-4        -3         -2         -1', rows: market(6), note: 'The overlay shows four lines for three columns. Above are the numbers from the start. Below are the numbers from the end: the last line is also -1.' },
        { panel: 'Elements', page: '1          2          3          4\n| Our farm            |          |\n|----------|----------|----------|\n| Field    | Barn     | Pond     |\n-4        -3         -2         -1', rows: market(7), side: { title: 'Styles', rows: [{ text: '.photos h2 {', at: 'market.html:10' }, { text: '  grid-column: 1 / 3;', here: true }, { text: '  background: gold;' }, { text: '}' }] }, note: 'You click the title. Its rule says `grid-column: 1 / 3`: from line 1 to line 3. In the overlay you see that line 3 comes before the last column.' },
        { panel: 'Elements', page: '1          2          3          4\n| Our farm                       |\n|----------|----------|----------|\n| Field    | Barn     | Pond     |\n-4        -3         -2         -1', rows: market(7), side: { title: 'Styles', rows: [{ text: '.photos h2 {', at: 'market.html:10' }, { text: '  grid-column: 1 / -1;', here: true }, { text: '  background: gold;' }, { text: '}' }] }, note: 'You click the value and type `1 / -1`. Now the title runs to the last line. That is the change for the file.' },
      ],
    },
    {
      kind: 'text',
      heading: 'The Layout tab and two small helpers',
      body: 'The [[Layout tab]] stands beside Styles and Computed. If you do not see it, click the **»** sign. It lists every grid and every flex element of the page, with a tick box for its overlay. For grids, you can also choose whether to show line numbers and the width of each track.\n\nIn the Styles tab, a small picture stands beside `display: flex` and `display: grid`. Click it, and you can try every kind of alignment with one click each.',
    },
    {
      kind: 'text',
      heading: 'Pale lines: correct, but without effect',
      body: 'Sometimes your layout line is not crossed out, but pale, with a small "i" beside it. It is written correctly. It just cannot do anything here.\n\nRest the mouse on the "i". Chrome says which other property is in the way. Typical cases:\n\n- `align-items` or `justify-content` on a box without `display: flex` or `display: grid`\n- `width` or `height` on an element inside a line of text, such as `<a>` or `<span>`\n- `grid-column` on an element whose parent is not a grid',
    },
    {
      kind: 'steps',
      heading: 'When the page scrolls sideways',
      steps: [
        { title: 'Draw a line around everything', detail: 'In Styles, click the **+** at the top to make a new rule. Change its selector to `*` and add `outline: 1px solid red`. An outline takes up no room, so nothing moves.' },
        { title: 'Scroll to the right', detail: 'Look for the red box that reaches further than all the others.' },
        { title: 'Inspect it', detail: 'Look at its size in the box drawing. Add up content, padding, border and margin.' },
        { title: 'Not sure which one it is?', detail: 'Select a part of the page in the tree and press H to hide it. If the page no longer scrolls sideways, the cause is inside that part. Press H again and go one level deeper.' },
        { title: 'Find the reason', detail: 'Usual causes are a fixed width, or `width: 100%` together with padding. With `box-sizing: border-box`, the padding counts as part of the width.' },
      ],
    },
    {
      kind: 'steps',
      heading: 'Try it in your own browser',
      steps: [
        { title: 'Make the page', detail: 'Save the code above as `market.html`, open it and press F12.' },
        { title: 'Look at the colours', detail: 'Move the mouse slowly over the three cards in the tree. Only Plums shows orange.' },
        { title: 'Use the box drawing', detail: 'Click the Plums line, open **Computed**, and double-click the 40 in the drawing. Type 0 and press Enter.' },
        { title: 'Show the grid', detail: 'Click the **grid** badge. Count the lines. Then change the title to `grid-column: 1 / -1`.' },
        { title: 'Make a line pale', detail: 'Click `<div class="stall">` and untick `display: flex`. The cards stack, and `gap: 20px` becomes pale. Rest the mouse on the "i" and read it.' },
      ],
    },
    {
      kind: 'summary',
      points: [
        'Every empty space is padding, margin, gap or spare room. Move the mouse over the tree, and the colour tells you which.',
        'The box drawing in the Computed tab shows the sizes of one element.',
        'Click the flex or grid badge to draw the layout on the page, with numbered lines for a grid.',
        'A pale line is correct but has no effect here. The small "i" says why.',
        'If a page scrolls sideways, put an outline around everything and look for the box that sticks out.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Adding a margin on one side to make up for a space on the other.', why: 'Now two wrong spaces hide each other. On another screen width, both show.', fix: 'Find out which element owns the first space, and change it there.' },
    { mistake: 'Looking for the cause only in the element that stands in the wrong place.', why: 'In flex and grid, the parent decides where the items go.', fix: 'Select the box around it too, and look at its badge and its styles.' },
    { mistake: 'Writing `align-items: center` and wondering why nothing happens.', why: 'Without `display: flex` or `display: grid` on the same box, the line has no effect. Chrome shows it pale.', fix: 'Rest the mouse on the small "i", and add the missing display line.' },
    { mistake: 'Hiding what sticks out with `overflow-x: hidden`.', why: 'The page no longer scrolls sideways, but the part that sticks out is cut off, and the cause is still there.', fix: 'Find the element that is too wide, and repair its width.' },
  ],
  realWorld: [
    'A designer\'s drawing says 24 pixels between two cards. Developers check the real number in the box drawing.',
    'On a shop page, one long product name can push a whole grid apart. The grid overlay shows at once which column grew.',
    'Pages that scroll a little to the side on a phone are one of the most common faults on the web.',
  ],
  activities: [
    {
      kind: 'match',
      id: 'whose-space',
      title: 'Whose Space Is It?',
      brief: 'Drag what you see in DevTools onto what it tells you.',
      difficulty: 2,
      xp: 80,
      hints: ['Green is inside the border, orange is outside.', 'Purple stripes appear only between the items of a flex row or a grid.'],
      targets: [
        { id: 'padding', label: 'It is padding' },
        { id: 'margin', label: 'It is margin' },
        { id: 'gap', label: 'It is a gap' },
        { id: 'noeffect', label: 'The line has no effect here' },
        { id: 'nodisplay', label: 'The box is not a flex parent' },
      ],
      cards: [
        { id: 'c1', label: 'The space between the text and the border lights up green', targetId: 'padding', wrongFeedback: 'This space is inside the border.' },
        { id: 'c2', label: 'An orange area appears left of the card', targetId: 'margin', wrongFeedback: 'Orange is the space outside the border of an element.' },
        { id: 'c3', label: 'Purple stripes stand between two items', targetId: 'gap', wrongFeedback: 'Purple belongs to neither item. The parent puts this space between them.' },
        { id: 'c4', label: 'width: 200px is pale, with a small "i" beside it', targetId: 'noeffect', wrongFeedback: 'Pale does not mean wrong. Something else keeps the line from working.' },
        { id: 'c5', label: 'Items stack, and the box around them has no flex badge', targetId: 'nodisplay', wrongFeedback: 'The badge appears only on a box with display: flex.' },
      ],
    },
    {
      kind: 'page',
      id: 'straighten-the-market',
      title: 'Straighten the Market Page',
      brief: 'This page has four layout faults. The comments show what you would find in DevTools. Repair styles.css, and watch the preview.',
      difficulty: 3,
      xp: 160,
      hints: [
        'Job 1: the extra space is a margin of `.sale`. Delete the line `margin-left: 40px;`.',
        'Job 2: the line is pale because its box is not a flex parent. Add `display: flex;` to `.total`.',
        'Job 3: a grid with three columns has four lines. Write `grid-column: 1 / -1;`.',
        'Job 4: 100% plus two times 20px of padding is too wide. Add `box-sizing: border-box;` to `.banner`.',
      ],
      locked: ['html'],
      starter: {
        html: '<div class="banner">Fresh from the farm</div>\n<div class="stall">\n  <div class="card">Apples</div>\n  <div class="card">Pears</div>\n  <div class="card sale">Plums</div>\n</div>\n<div class="total">\n  <span class="label">Total</span>\n  <span class="sum">12.50</span>\n</div>\n<div class="photos">\n  <h2>Our farm</h2>\n  <p>Field</p>\n  <p>Barn</p>\n  <p>Pond</p>\n</div>\n',
        css: 'body { font-family: system-ui, sans-serif; margin: 16px; }\n\n/* 1. The space before Plums is too big.\n      Box drawing of the card:  margin  left 40 */\n.stall { display: flex; gap: 20px; }\n.card { width: 120px; padding: 16px; border: 1px solid #868e96; }\n.sale {\n  background: #fff3bf;\n  margin-left: 40px;\n}\n\n/* 2. The sum should stand at the right end of the row.\n      Styles shows this line pale, with a small "i".\n      The box has no flex badge. */\n.total {\n  justify-content: space-between;\n  margin: 16px 0;\n  padding: 8px 0;\n  border-bottom: 2px solid #495057;\n}\n\n/* 3. The title should reach across all three columns.\n      Grid overlay: the lines are 1, 2, 3 and 4. The title stops at line 3. */\n.photos { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; }\n.photos h2 {\n  grid-column: 1 / 3;\n  margin: 0;\n  background: #ffe066;\n}\n.photos p { margin: 0; background: #e9ecef; }\n\n/* 4. The page scrolls sideways.\n      Box drawing of the banner:  content 768, padding 20 on each side */\n.banner {\n  width: 100%;\n  padding: 20px;\n  margin-bottom: 16px;\n  background: #d3f9d8;\n}\n',
      },
      solution: {
        html: '<div class="banner">Fresh from the farm</div>\n<div class="stall">\n  <div class="card">Apples</div>\n  <div class="card">Pears</div>\n  <div class="card sale">Plums</div>\n</div>\n<div class="total">\n  <span class="label">Total</span>\n  <span class="sum">12.50</span>\n</div>\n<div class="photos">\n  <h2>Our farm</h2>\n  <p>Field</p>\n  <p>Barn</p>\n  <p>Pond</p>\n</div>\n',
        css: 'body { font-family: system-ui, sans-serif; margin: 16px; }\n\n.stall { display: flex; gap: 20px; }\n.card { width: 120px; padding: 16px; border: 1px solid #868e96; }\n.sale {\n  background: #fff3bf;\n}\n\n.total {\n  display: flex;\n  justify-content: space-between;\n  margin: 16px 0;\n  padding: 8px 0;\n  border-bottom: 2px solid #495057;\n}\n\n.photos { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; }\n.photos h2 {\n  grid-column: 1 / -1;\n  margin: 0;\n  background: #ffe066;\n}\n.photos p { margin: 0; background: #e9ecef; }\n\n.banner {\n  width: 100%;\n  box-sizing: border-box;\n  padding: 20px;\n  margin-bottom: 16px;\n  background: #d3f9d8;\n}\n',
      },
      tests: [
        { id: 'sale', description: 'The Plums card has no extra margin on its left', render: { check: 'style', selector: '.sale', property: 'margin-left', equals: '0px' } },
        { id: 'gap', description: 'The row of cards still has its gap of 20px', render: { check: 'style', selector: '.stall', property: 'column-gap', equals: '20px' } },
        { id: 'sum', description: 'The sum stands at the right end of its row', render: { check: 'offset', selector: '.sum', within: '.total', right: 0 } },
        { id: 'title', description: 'The title reaches from the first column to the last', render: { check: 'offset', selector: '.photos h2', within: '.photos', left: 0, right: 0 } },
        { id: 'padding', description: 'The banner still has its padding of 20px', render: { check: 'style', selector: '.banner', property: 'padding-left', equals: '20px' } },
        { id: 'fits', description: 'Nobody has to scroll sideways', render: { check: 'fits' } },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'layout-check',
      title: 'Find the Culprit',
      brief: 'Use what DevTools shows to explain each layout.',
      difficulty: 2,
      xp: 110,
      passThreshold: 0.8,
      hints: ['Add up content, padding and border on both sides.', 'A parent decides where flex and grid items go.'],
      questions: [
        {
          id: 'q1', type: 'fill', style: 'fill-gap',
          prompt: 'The box drawing shows: content 200, padding 10 on each side, border 2 on each side. How many pixels wide is the box, border included?',
          accept: ['224', '224px', '224 px', '224 pixels'],
          explanation: '200 + 10 + 10 + 2 + 2 = 224. Padding and border count on both sides.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'There is too much space between two cards. Neither card shows any orange. Purple stripes fill the space. What do you change?',
          options: [
            { id: 'a', text: 'The gap of the box around the cards' },
            { id: 'b', text: 'The margin of the second card', feedback: 'A margin would be orange. Neither card has one.' },
            { id: 'c', text: 'The padding of the first card', feedback: 'Padding would be green, and inside the card.' },
          ],
          correct: ['a'],
          explanation: 'Purple marks a gap. It is set on the parent, the flex row or the grid.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading',
          prompt: 'In the Styles tab, the second line is pale and has a small "i". Why?',
          code: '.bar {\n  display: block;\n  justify-content: center;\n}',
          codeLanguage: 'css',
          options: [
            { id: 'a', text: 'justify-content works only on a flex or grid box' },
            { id: 'b', text: 'center is spelt wrongly', feedback: 'Then the line would be crossed out, with a warning sign.' },
            { id: 'c', text: 'Another rule wins', feedback: 'Then the line would be crossed out, not pale.' },
          ],
          correct: ['a'],
          explanation: 'The line is correct, but a block has no row of items to share out. With `display: flex` it works.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'A grid has four columns. The overlay shows the line numbers. Which value stretches a title across all four?',
          options: [
            { id: 'a', text: 'grid-column: 1 / 4', feedback: 'Four columns have five lines. This one stops before the last column.' },
            { id: 'b', text: 'grid-column: 1 / -1' },
            { id: 'c', text: 'grid-column: 4', feedback: 'This puts the title into the fourth column only.' },
          ],
          correct: ['b'],
          explanation: '-1 is always the last line. `1 / 5` would work too, because four columns have five lines.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'A page scrolls a little to the side. You hide the footer with H, and it stops. What do you do next?',
          options: [
            { id: 'a', text: 'Show the footer again and look at the elements inside it' },
            { id: 'b', text: 'Delete the footer from the file', feedback: 'Visitors need the footer. Only one thing inside it is too wide.' },
            { id: 'c', text: 'Make the heading smaller', feedback: 'The heading was still there when the scrolling stopped. It is not the cause.' },
          ],
          correct: ['a'],
          explanation: 'The cause is somewhere in the footer. Go one level deeper each time, until one element is left.',
        },
      ],
    },
  ],
  masteryRequires: ['straighten-the-market', 'layout-check'],
};

/* ================================================================== */
/* devtools.device-mode                                                 */
/* ================================================================== */

const boatTree = (viewport: boolean, here: number): DevtoolsRow[] => {
  const lines = [
    '▼ <head>',
    viewport ? '    <meta name="viewport" content="width=device-width, initial-scale=1">' : '    <title>Boat trips</title>',
    '  </head>',
    '▼ <body>',
    '    <h1>Boat trips</h1>',
    '    <div class="banner">Every day at ten</div>',
    '  ▶ <div class="trips">…</div>   (grid)',
    '  </body>',
  ];
  return lines.map((text, i) => (i === here ? { text, here: true } : { text }));
};

const deviceMode: Lesson = {
  estimatedMinutes: 35,
  objectives: [
    { id: 'o1', text: 'Show a page at the size of a phone or a tablet, and turn it on its side.' },
    { id: 'o2', text: 'Recognise a missing viewport tag and a box that is too wide for a phone.' },
    { id: 'o3', text: 'Find the width where a layout changes, and the media query behind it.' },
    { id: 'o4', text: 'Say what only a real phone can show you.' },
  ],
  newTerms: [
    { term: 'device toolbar', plain: 'The bar above the page with the size of a phone in it. Ctrl+Shift+M switches it on and off.' },
    { term: 'Responsive', plain: 'A choice in the device toolbar. The page gets handles at its edges, and you drag it to any size.', concept: 'responsive' },
    { term: 'tap', plain: 'A short touch with a finger. On a phone it takes the place of a mouse click.' },
    { term: 'portrait and landscape', plain: 'Portrait means that the phone stands upright. Landscape means that it lies on its side.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Trying on clothes in front of a mirror',
      intro: 'A tailor does not wait until the wedding to see whether a jacket fits. He tries it on a dummy, in every size, in his own workshop.',
      pairs: [
        { icon: '👔', everyday: 'The jacket', idea: 'Your page: one page for everybody' },
        { icon: '📏', everyday: 'A dummy that can be set to any size', idea: 'The [[device toolbar]], which makes the page as narrow as a phone' },
        { icon: '🏷️', everyday: 'Labels for the usual sizes: S, M, L', idea: 'The list of phones and tablets' },
        { icon: '✂️', everyday: 'Seeing at once where it is too tight', idea: 'Seeing at once what sticks out at the side' },
        { icon: '🚶', everyday: 'The last fitting, on the real person', idea: 'The last test, on a real phone' },
      ],
      limits: 'A dummy does not move or complain. The device toolbar is no real phone either: it is still your computer, with a smaller page.',
    },
    {
      kind: 'text',
      heading: 'A phone on your desk',
      body: 'You know how to make one page fit every screen. But how do you **see** it on a small screen, twenty times an hour?\n\nMaking the browser window narrow helps only a little. Chrome does not let it get as narrow as a phone. And on a computer, a missing viewport tag does not show at all.\n\nThe [[device toolbar]] solves both. It draws the page in a small frame, at the exact size of a phone, and behaves like a phone in the things that matter most.',
    },
    {
      kind: 'steps',
      heading: 'Switch it on',
      steps: [
        { title: 'Open DevTools', detail: 'Press F12 on the page you want to test.' },
        { title: 'Press Ctrl+Shift+M', detail: 'Mac: Cmd+Shift+M. Or click the small picture of a phone and a tablet at the top left of DevTools. The same keys switch it off.' },
        { title: 'Choose a size', detail: 'The bar above the page says **Dimensions**. Open that list and choose a phone, or choose [[Responsive]] to drag the edges yourself. You can also type a width.' },
        { title: 'Load the page again', detail: 'Press F5. Some sites decide only while loading what to send to a phone.' },
        { title: 'Turn it', detail: 'The button with a turning arrow switches between [[portrait and landscape]].' },
      ],
    },
    {
      kind: 'text',
      heading: 'What changes besides the size',
      body: '- The mouse pointer becomes a small **circle**, about as big as a fingertip. A click counts as a [[tap]].\n- There is no mouse on a phone, so nothing can **rest** on a button. A `:hover` style is not a good place for something important.\n- The page uses the viewport tag, or misses it, as on a phone.\n- The percentage in the bar, such as 75%, is only how big the phone is **drawn** for you. The page still thinks that it has its full width.',
    },
    {
      kind: 'code',
      heading: 'A page that fails on phones',
      language: 'html',
      code: '<!DOCTYPE html>\n<html lang="en">\n  <head>\n    <title>Boat trips</title>\n    <style>\n      body { font-family: Arial; margin: 16px; }\n      .banner { width: 600px; background: gold; }\n      .trips { display: grid; gap: 12px; }\n      .trips p { background: lightblue; padding: 16px; }\n      @media (min-width: 700px) {\n        .trips { grid-template-columns: 1fr 1fr 1fr; }\n      }\n    </style>\n  </head>\n  <body>\n    <h1>Boat trips</h1>\n    <div class="banner">Every day at ten</div>\n    <div class="trips">\n      <p>Island</p> <p>Harbour</p> <p>Sunset</p>\n    </div>\n  </body>\n</html>',
      caption: 'On a wide screen it looks fine. It has two faults that you see only on a phone.',
    },
    {
      kind: 'devtools',
      heading: 'Two faults, found in a minute',
      intro: 'The boat page is open, and the device toolbar is switched on. Follow the search.',
      steps: [
        { panel: 'Elements', page: 'Dimensions: iPhone SE   375 × 667\n\nboat trips            (very tiny)\n[every day at ten  ]\n[island] [harbour] [sunset]', rows: boatTree(false, -1), note: 'You choose iPhone SE, which is 375 wide. The page appears, but everything is tiny, and the trips stand in **three** columns. The phone layout has only one.' },
        { panel: 'Elements', page: 'Dimensions: iPhone SE   375 × 667\n\nboat trips            (very tiny)\n[every day at ten  ]\n[island] [harbour] [sunset]', rows: boatTree(false, 0), note: 'Tiny text means: look in the head. There is no viewport tag. So the phone pretends to be 980 wide, and the rule for wide screens applies.' },
        { panel: 'Elements', page: 'Dimensions: iPhone SE   375 × 667\n\nBoat trips\n[ Every day at ten          ▒▒▒▒▒▒→\n[ Island                ]\n[ Harbour               ]\n[ Sunset                ]', rows: boatTree(true, 1), note: 'You add the viewport tag in the file and load the page again. The text has its normal size, and there is one column. But now the page scrolls sideways.' },
        { panel: 'Elements', page: 'Dimensions: iPhone SE   375 × 667\n\nBoat trips\n[ Every day at ten          ▒▒▒▒▒▒→\n[ Island                ]\n[ Harbour               ]\n[ Sunset                ]', rows: boatTree(true, 5), side: { title: 'Styles', rows: [{ text: '.banner {', at: 'boats.html:8' }, { text: '  width: 600px;', here: true }, { text: '  background: gold;' }, { text: '}' }] }, note: 'The gold banner sticks out. Its rule says `width: 600px`, and the phone has only 375.' },
        { panel: 'Elements', page: 'Dimensions: iPhone SE   375 × 667\n\nBoat trips\n[ Every day at ten      ]\n[ Island                ]\n[ Harbour               ]\n[ Sunset                ]', rows: boatTree(true, 5), side: { title: 'Styles', rows: [{ text: '.banner {', at: 'boats.html:8' }, { text: '  width: 600px;' }, { text: '  max-width: 100%;', here: true, tone: 'good' }, { text: '  background: gold;' }, { text: '}' }] }, note: 'You add `max-width: 100%` and the banner fits. Both repairs now go into the file.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Do not test phones only. Test widths.',
      body: 'A page can look fine on two phones and break between them. So choose [[Responsive]], start at 320 and slowly drag the right edge until 1400. Stop when something looks wrong, and read the width in the bar.\n\nAt some widths the whole layout jumps. Those are your breakpoints.\n\nDevTools can show them. Click the **three dots** at the right end of the device toolbar and choose **Show media queries**. Coloured bars appear above the page, one for each media query. Click a bar, and the page takes exactly that width.',
    },
    {
      kind: 'text',
      heading: 'Is my media query used?',
      body: 'Select an element and look at the Styles tab. A rule from a media query has an extra line above its selector: `@media (min-width: 700px)`.\n\n- You **see** the rule: the query matches at this width.\n- You do **not** see it: at this width, the query does not match.\n\nChange the width while you look at the list. The rule appears and disappears at 700. If it appears on the wrong side, you have mixed up `min-width` ("at least") and `max-width` ("at most").',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'A picture of the whole page',
      body: 'The three dots in the device toolbar also hold **Capture full size screenshot**. It saves a picture of the complete page, even the part that you would have to scroll to.\n\nThat is handy when you want to show somebody how the page looks on a phone.',
    },
    {
      kind: 'text',
      heading: 'What only a real phone can show',
      body: 'The device toolbar changes the size. It does not turn your computer into a phone:\n\n- It is still Chrome. An iPhone uses Safari, which draws some things differently.\n- A real phone is slower. A page that is quick here can feel slow there.\n- When you type, the keyboard of the phone covers half of the screen.\n- A finger is thick. A button should be at least about 44 pixels high, or people hit the one beside it.\n\nSo use the toolbar all day, and try the page on a real phone before you show it to others.',
    },
    {
      kind: 'steps',
      heading: 'Try it in your own browser',
      steps: [
        { title: 'Make the page', detail: 'Save the code above as `boats.html`, open it, press F12 and then Ctrl+Shift+M (Mac: Cmd+Shift+M).' },
        { title: 'See the first fault', detail: 'Choose iPhone SE in the Dimensions list and press F5. Everything is tiny.' },
        { title: 'Repair it', detail: 'Add `<meta name="viewport" content="width=device-width, initial-scale=1">` before line 4 of the file. Save, then press F5.' },
        { title: 'See the second fault', detail: 'Scroll to the right. Inspect the gold banner and add `max-width: 100%` in Styles.' },
        { title: 'Find the breakpoint', detail: 'Choose Responsive, and drag the right edge slowly from 320 to 900. At 700, one column becomes three.' },
        { title: 'Show the bars', detail: 'Open the three dots and choose **Show media queries**. Click the coloured bar.' },
      ],
    },
    {
      kind: 'summary',
      points: [
        'Ctrl+Shift+M shows the page at the size of a phone. Choose a phone, or choose Responsive and drag.',
        'Tiny text and the layout of a wide screen mean that the viewport tag is missing.',
        'If the page scrolls sideways, look for a fixed width that is bigger than the phone.',
        'The Styles tab shows a media query rule only while its condition is true.',
        'It is still your computer. Try the page on a real phone in the end.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Testing only on the newest big phone.', why: 'Many people have smaller or older phones. What fits into 430 pixels may not fit into 360.', fix: 'Start with Responsive at 320 or 360, then go wider.' },
    { mistake: 'Forgetting that the device toolbar is on, and wondering why the site looks narrow.', why: 'It stays on for this tab while DevTools is open.', fix: 'Press Ctrl+Shift+M again to switch it off.' },
    { mistake: 'Writing `max-width` in a media query when you mean "from this width on".', why: '`max-width: 700px` means at most 700. The rule for wide screens then applies to phones.', fix: 'Read it aloud: min-width is "at least", max-width is "at most".' },
    { mistake: 'Showing important text only on `:hover`.', why: 'Nobody can rest a finger on a button the way a mouse rests on it.', fix: 'Show the text always, or show it after a tap.' },
  ],
  realWorld: [
    'More than half of all visits to websites come from phones. Many teams look at the phone view first.',
    'Testers keep a short list of widths, such as 360, 768 and 1280, and check every new page at each of them.',
    'When a customer writes "the button is missing on my phone", the first step is to choose the same phone in the Dimensions list.',
  ],
  activities: [
    {
      kind: 'match',
      id: 'phone-faults',
      title: 'What Is Wrong on the Phone?',
      brief: 'Drag what you see in the device toolbar onto the most likely cause.',
      difficulty: 2,
      xp: 80,
      hints: ['Everything tiny: the phone pretends to be a wide screen.', 'min-width means "at least". max-width means "at most".'],
      targets: [
        { id: 'viewport', label: 'The viewport tag is missing' },
        { id: 'fixed', label: 'A box has a fixed width' },
        { id: 'query', label: 'min-width and max-width are mixed up' },
        { id: 'finger', label: 'Something is too small for a finger' },
        { id: 'hover', label: 'It needs a mouse' },
      ],
      cards: [
        { id: 'c1', label: 'The whole page is shown, but the text is tiny', targetId: 'viewport', wrongFeedback: 'The phone pretends to be about 980 pixels wide. Which line in the head stops that?' },
        { id: 'c2', label: 'The page scrolls sideways, and one picture sticks out', targetId: 'fixed', wrongFeedback: 'One element is wider than the phone and does not shrink.' },
        { id: 'c3', label: 'Three columns on the phone, one column on the wide screen', targetId: 'query', wrongFeedback: 'The rule applies on the wrong side of the breakpoint.' },
        { id: 'c4', label: 'People often hit the link beside the one they want', targetId: 'finger', wrongFeedback: 'A finger covers about 44 pixels.' },
        { id: 'c5', label: 'The price appears only while the pointer rests on the picture', targetId: 'hover', wrongFeedback: 'What does a phone not have?' },
      ],
    },
    {
      kind: 'page',
      id: 'festival-on-a-phone',
      title: 'The Festival on a Phone',
      brief: 'This page looks fine on a wide screen and bad on a phone. The comments show what the device toolbar found. The checks measure the page at 360 and at 900 pixels.',
      difficulty: 3,
      xp: 160,
      hints: [
        'Job 1: put `<meta name="viewport" content="width=device-width, initial-scale=1">` into the head, before the title.',
        'Job 2: keep `width: 500px;` and add `max-width: 100%;`. Job 3: let the links move onto a new line with `flex-wrap: wrap;`.',
        'Job 4: three columns are for wide screens, so the query needs "at least": `@media (min-width: 700px)`.',
        'Job 5: add `min-height: 44px;` to `.buy`.',
      ],
      starter: {
        html: '<!DOCTYPE html>\n<html lang="en">\n  <head>\n    <!-- 1. On iPhone SE, the whole page is tiny.\n         Something is missing in this head. -->\n    <title>River Festival</title>\n  </head>\n  <body>\n    <nav class="menu">\n      <a href="#">Programme</a>\n      <a href="#">Tickets</a>\n      <a href="#">Camping</a>\n      <a href="#">Food</a>\n      <a href="#">Directions</a>\n    </nav>\n    <h1>River Festival</h1>\n    <div class="stage">Music from noon till night</div>\n    <div class="days">\n      <p>Friday</p>\n      <p>Saturday</p>\n      <p>Sunday</p>\n    </div>\n    <button class="buy">Buy a ticket</button>\n  </body>\n</html>\n',
        css: 'body { font-family: system-ui, sans-serif; margin: 16px; }\n\n/* 2. At 360, this box sticks out on the right.\n      Box drawing: content 500 */\n.stage {\n  width: 500px;\n  padding: 24px 0;\n  background: #ffe8cc;\n}\n\n/* 3. At 360, the last links are outside the screen.\n      Flex overlay: all five links stay on one line. */\n.menu { display: flex; gap: 8px; }\n.menu a { padding: 12px; background: #e7f5ff; }\n\n/* 4. At 360 there are three columns, at 900 only one.\n      It should be the other way round. */\n.days { display: grid; gap: 12px; }\n.days p { margin: 0; padding: 16px; background: #d3f9d8; }\n@media (max-width: 700px) {\n  .days { grid-template-columns: 1fr 1fr 1fr; }\n}\n\n/* 5. People miss this button with their finger.\n      Its height is only about 20px. It needs at least 44px. */\n.buy {\n  margin-top: 16px;\n  padding: 0 12px;\n}\n',
      },
      solution: {
        html: '<!DOCTYPE html>\n<html lang="en">\n  <head>\n    <meta name="viewport" content="width=device-width, initial-scale=1">\n    <title>River Festival</title>\n  </head>\n  <body>\n    <nav class="menu">\n      <a href="#">Programme</a>\n      <a href="#">Tickets</a>\n      <a href="#">Camping</a>\n      <a href="#">Food</a>\n      <a href="#">Directions</a>\n    </nav>\n    <h1>River Festival</h1>\n    <div class="stage">Music from noon till night</div>\n    <div class="days">\n      <p>Friday</p>\n      <p>Saturday</p>\n      <p>Sunday</p>\n    </div>\n    <button class="buy">Buy a ticket</button>\n  </body>\n</html>\n',
        css: 'body { font-family: system-ui, sans-serif; margin: 16px; }\n\n.stage {\n  width: 500px;\n  max-width: 100%;\n  padding: 24px 0;\n  background: #ffe8cc;\n}\n\n.menu { display: flex; flex-wrap: wrap; gap: 8px; }\n.menu a { padding: 12px; background: #e7f5ff; }\n\n.days { display: grid; gap: 12px; }\n.days p { margin: 0; padding: 16px; background: #d3f9d8; }\n@media (min-width: 700px) {\n  .days { grid-template-columns: 1fr 1fr 1fr; }\n}\n\n.buy {\n  margin-top: 16px;\n  padding: 0 12px;\n  min-height: 44px;\n}\n',
      },
      tests: [
        { id: 'viewport', description: 'The head has a viewport tag with width=device-width', assert: '(() => { const m = $t.q("meta[name=viewport]"); if (!m) throw new Error("There is no meta tag with the name viewport."); const c = m.getAttribute("content") || ""; if (!/width\\s*=\\s*device-width/.test(c)) throw new Error("Its content is: " + (c || "empty")); return true; })()' },
        { id: 'stage', description: 'On a phone, the stage box fits the screen', render: { check: 'size', selector: '.stage', maxWidth: 328 }, viewport: 360 },
        { id: 'fits', description: 'On a phone, nobody has to scroll sideways', render: { check: 'fits' }, viewport: 360 },
        { id: 'phone', description: 'On a phone, the days stand in one column', render: { check: 'columns', selector: '.days p', equals: 1 }, viewport: 360 },
        { id: 'wide', description: 'At 900 pixels, the days stand in three columns', render: { check: 'columns', selector: '.days p', equals: 3 }, viewport: 900 },
        { id: 'stage-wide', description: 'At 900 pixels, the stage box is still 500 pixels wide', render: { check: 'size', selector: '.stage', width: 500 }, viewport: 900 },
        { id: 'finger', description: 'The button is at least 44 pixels high', render: { check: 'number', selector: '.buy', property: 'height', min: 44 }, viewport: 360 },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'device-check',
      title: 'Small Screens',
      brief: 'Decide what the device toolbar tells you, and what it cannot.',
      difficulty: 2,
      xp: 100,
      passThreshold: 0.8,
      hints: ['First check the viewport tag, then the widths.', 'The toolbar changes the size, not the computer.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'You choose iPhone SE. The page looks like on a wide screen, only very small. What do you check first?',
          options: [
            { id: 'a', text: 'Whether the head has a viewport tag' },
            { id: 'b', text: 'Whether the font size is too small in the CSS', feedback: 'Everything is small, not only the text. The whole page has been shrunk.' },
            { id: 'c', text: 'Whether the phone is turned on its side', feedback: 'Turning the phone changes its width, but does not shrink the page like this.' },
          ],
          correct: ['a'],
          explanation: 'Without the tag, a phone pretends to be about 980 pixels wide and shrinks the page to fit.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'The device toolbar is set to 500 pixels. Do you see this rule in the Styles tab of `.menu`?',
          code: '@media (min-width: 700px) {\n  .menu { gap: 24px; }\n}',
          codeLanguage: 'css',
          options: [
            { id: 'a', text: 'Yes', feedback: '500 is less than 700, and min-width means "at least 700".' },
            { id: 'b', text: 'No' },
            { id: 'c', text: 'Yes, but crossed out', feedback: 'Crossed out means that another rule wins. Here the condition is not true at all.' },
          ],
          correct: ['b'],
          explanation: 'At 500 pixels the condition is false, so the rule is not in the list. It appears from 700 on.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'The bar says "50%". Is your page now half as wide as it will be on the phone?',
          options: [
            { id: 'a', text: 'No, it is only drawn smaller for you' },
            { id: 'b', text: 'Yes', feedback: 'The page still has the width in the bar, such as 375. Only the drawing on your screen is smaller.' },
          ],
          correct: ['a'],
          explanation: 'The percentage helps a tall phone fit on your screen. It changes nothing for the page.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'Your page looks fine at 360 and at 1280. What should you still do in DevTools?',
          options: [
            { id: 'a', text: 'Drag through all the widths in between' },
            { id: 'b', text: 'Nothing: two widths are enough', feedback: 'Just before a breakpoint, things are often cramped. You would miss that.' },
            { id: 'c', text: 'Test every phone in the list', feedback: 'That takes long, and still leaves out the widths between them. Dragging shows them all.' },
          ],
          correct: ['a'],
          explanation: 'Layouts often break just before a breakpoint. With Responsive, you see every width in a few seconds.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'Which of these can the device toolbar NOT show you?',
          options: [
            { id: 'a', text: 'How the page looks in Safari on an iPhone' },
            { id: 'b', text: 'How the page looks at 390 pixels', feedback: 'That is exactly what it can do: choose or type the width.' },
            { id: 'c', text: 'How the page looks in landscape', feedback: 'The button with the turning arrow does that.' },
          ],
          correct: ['a'],
          explanation: 'Even when it says "iPhone", it is still Chrome that draws the page. For Safari you need a real device.',
        },
      ],
    },
  ],
  masteryRequires: ['festival-on-a-phone', 'device-check'],
};

/* ================================================================== */
/* devtools.accessibility                                               */
/* ================================================================== */

const CINEMA_PAGE = 'Cinema\nDoors open at seven.      (pale grey)\nSeats  [        ]\n[ Buy ]';
const cinemaTree = (here: number, buy = '    <div class="buy">Buy</div>'): DevtoolsRow[] =>
  ['▼ <body>', '    <h1>Cinema</h1>', '    <p class="note">Doors open at seven.</p>', '    <p>Seats</p>', '    <input id="seats">', buy, '  </body>']
    .map((text, i) => (i === here ? { text, here: true } : { text }));

const accessibilityCheck: Lesson = {
  estimatedMinutes: 35,
  objectives: [
    { id: 'o1', text: 'Test a page with the keyboard alone, and say what is missing.' },
    { id: 'o2', text: 'Read the name and the role that a screen reader gets for an element.' },
    { id: 'o3', text: 'Measure the contrast of a text, and pick a colour that is good enough.' },
    { id: 'o4', text: 'See a page as people with weak or different eyesight see it.' },
  ],
  newTerms: [
    { term: 'Accessibility tab', plain: 'A tab beside Styles and Computed. It shows what a screen reader learns about the selected element.' },
    { term: 'name', plain: 'The words a screen reader says for an element, such as the text of a button or the label of a field.' },
    { term: 'role', plain: 'What kind of thing an element is for a screen reader: a button, a link, a heading.' },
    { term: 'generic', plain: 'The role of an element without a meaning of its own, such as a div. For a screen reader it is just a box.', concept: 'generics' },
    { term: 'accessibility tree', plain: 'The page as a screen reader gets it: only the parts that matter, each with its role and its name.', concept: 'accessibility-tree' },
    { term: 'contrast ratio', plain: 'A number from 1 to 21 that says how far apart in brightness two colours are. Normal text needs at least 4.5.', concept: 'contrast-ratio' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Walking through a house with the lights off',
      intro: 'You know your own house so well that you never notice the step in the hall. Switch off the light, and you find it at once.',
      pairs: [
        { icon: '💡', everyday: 'Switching off the light', idea: 'Putting the mouse away and using only the keyboard' },
        { icon: '🚪', everyday: 'A door without a handle', idea: 'A box that looks like a button, but cannot be reached with Tab' },
        { icon: '🏷️', everyday: 'A switch without a label: what does it do?', idea: 'A button or a field without a [[name]]' },
        { icon: '👓', everyday: 'Putting on the glasses of somebody else', idea: 'Letting DevTools draw the page with blurred or changed colours' },
        { icon: '📏', everyday: 'Measuring the step instead of guessing', idea: 'Reading the [[contrast ratio]] as a number' },
      ],
      limits: 'Five minutes in the dark do not make you blind. These tests find many faults, but people who use a screen reader every day will find more.',
    },
    {
      kind: 'text',
      heading: 'Faults that you do not see',
      body: 'You know what makes a page work for everybody: names, labels, real buttons and strong contrast. The trouble is that missing ones are invisible. On your screen, with your mouse and your eyes, the page is fine.\n\nDevTools makes them visible. There are four short tests, and each takes about a minute:\n\n1. Use the page with the **keyboard** only.\n2. Look at the **name and role** of each control.\n3. Measure the **contrast** of the text.\n4. Look at the page through **other eyes**.',
    },
    {
      kind: 'code',
      heading: 'A page with three hidden faults',
      language: 'html',
      code: '<!DOCTYPE html>\n<html lang="en">\n  <head>\n    <title>Cinema</title>\n    <style>\n      .note { color: #aaaaaa; }\n      .buy { background: gold; width: 80px; text-align: center; }\n    </style>\n  </head>\n  <body>\n    <h1>Cinema</h1>\n    <p class="note">Doors open at seven.</p>\n    <p>Seats</p>\n    <input id="seats">\n    <div class="buy">Buy</div>\n  </body>\n</html>',
      caption: 'With a mouse and good eyes, you notice nothing. Three of the lines in the body shut somebody out.',
    },
    {
      kind: 'steps',
      heading: 'Test 1: the keyboard',
      steps: [
        { title: 'Click at the very top of the page', detail: 'Then put the mouse away.' },
        { title: 'Press Tab again and again', detail: 'Each press moves the focus to the next link, button or field. Shift+Tab goes back.' },
        { title: 'Can you always see where you are?', detail: 'There should be a clear outline around the focused element. If there is none, somebody has probably written `outline: none`.' },
        { title: 'Did Tab reach everything?', detail: 'In the cinema page, Tab goes to the field and then leaves the page. It never stops at "Buy".' },
        { title: 'Press Enter on a button', detail: 'It should do the same as a click.' },
      ],
    },
    {
      kind: 'devtools',
      heading: 'Test 2: name and role',
      intro: 'Select an element and open the Accessibility tab beside Styles. If you do not see it, click the » sign.',
      steps: [
        { panel: 'Elements', page: CINEMA_PAGE, rows: cinemaTree(4), side: { title: 'Accessibility', rows: [{ text: 'Computed Properties' }, { text: 'Name: ""', here: true, tone: 'warning' }, { text: 'Role: textbox' }, { text: 'Focusable: true' }] }, note: 'You select the field. Its role is `textbox`, which is right. But its name is empty. A screen reader says only "edit text", and nobody knows what to type.' },
        { panel: 'Elements', page: CINEMA_PAGE, rows: cinemaTree(3), side: { title: 'Accessibility', rows: [{ text: 'Computed Properties' }, { text: 'Name: ""' }, { text: 'Role: paragraph', here: true }] }, note: 'The word "Seats" stands beside the field, but it is an ordinary paragraph. Nothing ties it to the field. It should be a `<label for="seats">`.' },
        { panel: 'Elements', page: CINEMA_PAGE, rows: cinemaTree(5), side: { title: 'Accessibility', rows: [{ text: 'Computed Properties' }, { text: 'Name: ""', tone: 'warning' }, { text: 'Role: generic', here: true, tone: 'warning' }] }, note: 'Now "Buy". Its role is [[generic]], which means "just a box". It is not a button for anybody who cannot see it. And there is no line "Focusable: true", so Tab passes it by.' },
        { panel: 'Elements', page: CINEMA_PAGE, rows: cinemaTree(5, '    <button class="buy">Buy</button>'), side: { title: 'Accessibility', rows: [{ text: 'Computed Properties' }, { text: 'Name: "Buy"', tone: 'good' }, { text: 'Role: button', tone: 'good', here: true }, { text: 'Focusable: true', tone: 'good' }] }, note: 'You right-click the line, choose **Edit as HTML** and write a `<button>`. Now all three are right: a name, the role `button`, and Tab can reach it.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Read it like a screen reader',
      body: 'For every control, ask three questions in the [[Accessibility tab]]:\n\n- **Name:** is there one, and does it say what the thing is for? An empty name, or one such as "✕", helps nobody.\n- **Role:** is it what it looks like? Something that looks like a button should have the role `button`.\n- **Focusable:** can the keyboard reach it?\n\nThe tab also shows **where** the name comes from: from the text inside, from a label, or from `aria-label`.',
    },
    {
      kind: 'text',
      heading: 'The whole page as a list',
      body: 'DevTools can show the whole page as a screen reader gets it. This is the [[accessibility tree]]. In the Accessibility tab, tick **Enable full-page accessibility tree** and follow the note that appears.\n\nAfter that there is a button with a small person at the top right of the Elements tree. It switches between the HTML and the accessibility tree.\n\nRead the tree from top to bottom. Does it still make sense? Colours, positions and boxes are gone. Only roles and names are left.',
    },
    {
      kind: 'devtools',
      heading: 'Test 3: measure the contrast',
      intro: 'Pale grey looks elegant, but can people read it? You do not have to guess.',
      steps: [
        { panel: 'Elements', page: 'Cinema\nDoors open at seven.\n  ┌─────────────────────────┐\n  │ p.note                  │\n  │ Contrast   Aa 2.32  ⚠   │\n  │ Role       paragraph    │\n  └─────────────────────────┘', rows: cinemaTree(-1), note: 'You click the select tool and move the mouse over the grey text. A small card appears. It says that the contrast is 2.32, with a warning sign. Normal text needs 4.5.' },
        { panel: 'Elements', page: CINEMA_PAGE, rows: cinemaTree(2), side: { title: 'Styles', rows: [{ text: '.note {', at: 'cinema.html:6' }, { text: '  color: ■ #aaaaaa;', here: true }, { text: '}' }] }, note: 'You click the text. In Styles, you click the small coloured square beside the colour. The colour picker opens.' },
        { panel: 'Elements', page: CINEMA_PAGE, rows: cinemaTree(2), side: { title: 'Colour picker', rows: [{ text: '■ #aaaaaa' }, { text: 'Contrast ratio  2.32', tone: 'warning', here: true }, { text: 'AA:  4.5', tone: 'warning' }, { text: 'AAA: 7.0', tone: 'warning' }] }, note: 'The picker has a line **Contrast ratio**. Click it to open the details. **AA** is the level that most laws ask for: 4.5. **AAA** is stricter: 7.' },
        { panel: 'Elements', page: 'Cinema\nDoors open at seven.      (dark grey)\nSeats  [        ]\n[ Buy ]', rows: cinemaTree(2), side: { title: 'Colour picker', rows: [{ text: '■ #595959' }, { text: 'Contrast ratio  7.00', tone: 'good', here: true }, { text: 'AA:  4.5', tone: 'good' }, { text: 'AAA: 7.0', tone: 'good' }] }, note: 'You drag the circle towards black until both lines have a tick. A dark grey, `#595959`, is enough for both levels. Copy it into your CSS file.' },
      ],
    },
    {
      kind: 'preview',
      heading: 'Numbers that you can feel',
      intro: 'The same sentence in three greys on white. Go a step back from your screen and try each.',
      html: '<h2>Cinema</h2>\n<p class="note">Doors open at seven. Please bring your ticket.</p>',
      css: 'body { font-family: system-ui, sans-serif; margin: 12px 16px; }\nh2 { margin: 0 0 6px; }',
      variants: [
        { label: '2.32', css: '.note { color: #aaaaaa; }', note: '`#aaaaaa` on white: 2.32. Too faint for any text.' },
        { label: '4.54', css: '.note { color: #767676; }', note: '`#767676` on white: 4.54. It only just passes level AA.' },
        { label: '12.63', css: '.note { color: #333333; }', note: '`#333333` on white: 12.63. Easy to read for nearly everybody.' },
      ],
      height: 120,
    },
    {
      kind: 'steps',
      heading: 'Test 4: look through other eyes',
      steps: [
        { title: 'Open the Rendering tab', detail: 'Press Ctrl+Shift+P (Mac: Cmd+Shift+P), type `rendering` and choose **Show Rendering**.' },
        { title: 'Find the eyesight list', detail: 'Scroll down to **Emulate vision deficiencies**. To emulate means to imitate.' },
        { title: 'Choose Blurred vision', detail: 'The page looks as it does without glasses. Can you still tell what is a button?' },
        { title: 'Choose one of the colour choices', detail: 'About one man in twelve sees red and green differently from most people. Is a red error still different from a green "OK"?' },
        { title: 'Switch it off', detail: 'Choose **No emulation** at the end.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'insight',
      title: 'Never use colour alone',
      body: 'If a field is wrong, do not only make it red. Add a word or a sign as well: "✕ Please enter a number."\n\nThen it works without colours, in bright sun and on a black and white print.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'DevTools cannot judge everything',
      body: 'DevTools can see **that** a picture has alt text, but not whether the words are any good. `alt="picture 7"` has a name, and it is useless.\n\nSo read the names yourself, and use the page with the keyboard yourself.',
    },
    {
      kind: 'steps',
      heading: 'Try it in your own browser',
      steps: [
        { title: 'Make the page', detail: 'Save the code above as `cinema.html`, open it and press Tab a few times. Only the field gets an outline.' },
        { title: 'Look at the field', detail: 'Right-click the field, choose **Inspect**, and open the **Accessibility** tab. The name is empty.' },
        { title: 'Give it a name', detail: 'In the file, change `<p>Seats</p>` to `<label for="seats">Seats</label>`. Save, press F5 and look again: the name is "Seats".' },
        { title: 'Make a real button', detail: 'Change the div to `<button class="buy">Buy</button>`. Now Tab stops there.' },
        { title: 'Measure the grey', detail: 'Use the select tool on "Doors open at seven." Then change the colour to `#595959` and measure again.' },
      ],
    },
    {
      kind: 'summary',
      points: [
        'Put the mouse away and press Tab. You must reach everything and always see where you are.',
        'The Accessibility tab shows the name and the role of the selected element. An empty name is a fault.',
        'The select tool and the colour picker measure contrast. Normal text needs at least 4.5.',
        'The Rendering tab shows the page blurred or with other colours. Never use colour alone.',
        'DevTools finds missing names, but only you can tell whether a name is good.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Judging contrast by eye, on a good screen in a dark room.', why: 'Other people have older screens, sunlight on them, or weaker eyes.', fix: 'Read the number. Below 4.5, choose a darker or a lighter colour.' },
    { mistake: 'Writing `outline: none` because the outline is ugly.', why: 'People who use the keyboard no longer see where they are.', fix: 'Keep the outline, or give `:focus` a clear outline of your own.' },
    { mistake: 'Thinking that a word beside a field is its name.', why: 'You see that they belong together. A screen reader does not, unless a label ties them.', fix: 'Use `<label for="...">` with the id of the field, and check the name in the Accessibility tab.' },
    { mistake: 'Repairing a div with `role="button"` only.', why: 'The role looks right in the Accessibility tab, but Tab still passes the element by.', fix: 'Use a real `<button>`. It brings the name, the role and the keyboard with it.' },
  ],
  realWorld: [
    'In many countries, websites of shops and public offices must reach level AA. Testers use exactly these tools to check it.',
    'Many teams do the keyboard test before every release, because it takes one minute and finds the worst faults.',
    'Maps and charts are often drawn in red and green. A look through the Rendering tab shows who cannot read them.',
  ],
  activities: [
    {
      kind: 'match',
      id: 'pick-the-test',
      title: 'Which Test Finds It?',
      brief: 'Drag each fault onto the quickest way to find it.',
      difficulty: 2,
      xp: 80,
      hints: ['What a screen reader says is in the Accessibility tab.', 'Brightness can be measured. Colours that look alike must be seen.'],
      targets: [
        { id: 'tab', label: 'Press Tab through the page' },
        { id: 'acc', label: 'Look in the Accessibility tab' },
        { id: 'contrast', label: 'Measure the contrast' },
        { id: 'render', label: 'Use the Rendering tab' },
      ],
      cards: [
        { id: 'c1', label: 'You cannot see where the focus is', targetId: 'tab', wrongFeedback: 'The focus moves when you use the keyboard. Try that first.' },
        { id: 'c2', label: 'A menu opens with the mouse, but not with the keyboard', targetId: 'tab', wrongFeedback: 'Put the mouse away and try to open it.' },
        { id: 'c3', label: 'A button with only a picture in it has no name', targetId: 'acc', wrongFeedback: 'Where does DevTools show the name of an element?' },
        { id: 'c4', label: 'Something looks like a link, but has the role generic', targetId: 'acc', wrongFeedback: 'The role stands beside the name.' },
        { id: 'c5', label: 'The small print is pale grey on white', targetId: 'contrast', wrongFeedback: 'There is a number for this. It should be at least 4.5.' },
        { id: 'c6', label: 'Red and green dots may look the same to some people', targetId: 'render', wrongFeedback: 'DevTools can draw the page with other colours. Where?' },
      ],
    },
    {
      kind: 'page',
      id: 'open-the-cinema',
      title: 'Open the Cinema for Everybody',
      brief: 'You tested this page with DevTools. The comments hold your notes. Repair the HTML and the CSS until every check passes.',
      difficulty: 2,
      xp: 150,
      hints: [
        'Job 1: change the paragraph to `<label for="seats">Seats</label>`. In quotes stands the id of the field.',
        'Job 2: change the div to `<button class="buy">Buy</button>`.',
        'Job 3: add `aria-label="Close"` to the start tag of the ✕ button.',
        'Job 4: choose a darker grey, such as `#595959`. Job 5: delete the whole rule with `outline: none`.',
      ],
      starter: {
        html: '<h1>Cinema</h1>\n<p class="note">Doors open at seven.</p>\n\n<!-- 1. Accessibility tab of the field:\n     Name: ""     Role: textbox -->\n<p>Seats</p>\n<input id="seats">\n\n<!-- 2. Tab never stops here. Accessibility tab:\n     Name: ""     Role: generic -->\n<div class="buy">Buy</div>\n\n<!-- 3. Accessibility tab:\n     Name: "✕"    Role: button\n     It should be called Close. -->\n<button class="close">✕</button>\n',
        css: 'body { font-family: system-ui, sans-serif; margin: 16px; }\n\n/* 4. The colour picker says:\n      Contrast ratio 2.32, and it needs 4.5 */\n.note { color: #aaaaaa; }\n\n/* 5. While pressing Tab, you cannot see where you are. */\n:focus { outline: none; }\n\n.buy { background: gold; color: black; width: 80px; text-align: center; }\n',
      },
      solution: {
        html: '<h1>Cinema</h1>\n<p class="note">Doors open at seven.</p>\n\n<label for="seats">Seats</label>\n<input id="seats">\n\n<button class="buy">Buy</button>\n\n<button class="close" aria-label="Close">✕</button>\n',
        css: 'body { font-family: system-ui, sans-serif; margin: 16px; }\n\n.note { color: #595959; }\n\n.buy { background: gold; color: black; width: 80px; text-align: center; }\n',
      },
      tests: [
        { id: 'label', description: 'The field gets its name from a label: Seats', assert: '(() => { const f = $t.q("input"); if (!f) throw new Error("The field is gone."); const l = [...f.labels]; if (l.length === 0) throw new Error("No label belongs to the field. Compare for and id."); const t = l[0].textContent.trim(); if (t !== "Seats") throw new Error("The label says: " + (t || "nothing")); return true; })()' },
        { id: 'button', description: 'Buy is a real button', assert: '(() => { if ($t.all("button").some((b) => b.textContent.trim() === "Buy")) return true; throw new Error($t.q(".buy") ? "The element with the class buy is a " + $t.q(".buy").tagName.toLowerCase() + "." : "There is no button with the text Buy."); })()' },
        { id: 'close', description: 'The ✕ button has the name Close', assert: '(() => { const b = $t.q("button.close"); if (!b) throw new Error("There is no button with the class close."); const n = (b.getAttribute("aria-label") || b.textContent).trim(); if (n.toLowerCase() !== "close") throw new Error("Its name is: " + n); return true; })()' },
        { id: 'contrast', description: 'The note has a contrast ratio of at least 4.5', render: { check: 'contrast', selector: '.note', min: 4.5 } },
        { id: 'outline', description: 'The focus outline is no longer switched off', assert: '(() => { const css = $t.css.replace(/\\/\\*[\\s\\S]*?\\*\\//g, ""); if (/outline(-width|-style)?\\s*:\\s*(none|0)/i.test(css)) throw new Error("The CSS still switches the outline off."); return true; })()' },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'a11y-tools-check',
      title: 'Does It Work for Everybody?',
      brief: 'Read what DevTools shows, and decide what to do.',
      difficulty: 2,
      xp: 110,
      passThreshold: 0.8,
      hints: ['A control needs a name, the right role, and a place in the Tab order.', 'AA for normal text is 4.5.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'This is the Accessibility tab of something that looks like a "Send" button. What is wrong?',
          code: 'Name: ""\nRole: generic',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: 'It is only a box, not a real button' },
            { id: 'b', text: 'Its contrast is too low', feedback: 'The tab says nothing about colours here. Look at the role.' },
            { id: 'c', text: 'Nothing: generic is a kind of button', feedback: 'Generic means "a box without a meaning". A button has the role button.' },
          ],
          correct: ['a'],
          explanation: 'The role generic belongs to elements such as a div. With a real `<button>`, name, role and keyboard come by themselves.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'The colour picker shows a contrast ratio of 3.9 for the normal text of your page. What do you do?',
          options: [
            { id: 'a', text: 'Move the text colour further from the background, until the number is at least 4.5' },
            { id: 'b', text: 'Nothing: 3.9 is nearly 4.5', feedback: 'The limit is 4.5. Below it, many people have trouble reading.' },
            { id: 'c', text: 'Add an aria-label', feedback: 'That helps a screen reader. People who read with their eyes still see faint text.' },
          ],
          correct: ['a'],
          explanation: 'Level AA asks for 4.5 for normal text. The picker shows the new number while you drag.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'A field has the word "City" in a paragraph just above it. What does the Accessibility tab show as its name?',
          options: [
            { id: 'a', text: 'Nothing: the name is empty' },
            { id: 'b', text: '"City"', feedback: 'Standing close to it is not enough. Only a label ties the word to the field.' },
            { id: 'c', text: '"paragraph"', feedback: 'That is the role of the text above, not the name of the field.' },
          ],
          correct: ['a'],
          explanation: 'Write `<label for="city">City</label>` and give the field `id="city"`. Then the name is "City".',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'You press Tab ten times. The page scrolls, but you never see which link is active. What is the likely cause?',
          options: [
            { id: 'a', text: 'The CSS switches the focus outline off' },
            { id: 'b', text: 'The links have no names', feedback: 'You would still see the outline move, even around a link without a name.' },
            { id: 'c', text: 'The page has no links', feedback: 'The page scrolls while you press Tab, so the focus does move from one to the next.' },
          ],
          correct: ['a'],
          explanation: 'Look for `outline: none` in the styles of a focused link, and remove it.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'DevTools shows no empty names and good contrast. Is the page now ready for everybody?',
          options: [
            { id: 'a', text: 'Not surely: I still have to read the names and use the page with the keyboard' },
            { id: 'b', text: 'Yes, DevTools checks everything', feedback: 'It cannot tell whether a name makes sense. "picture 7" counts as a name too.' },
            { id: 'c', text: 'No, because DevTools is often wrong', feedback: 'What it measures is right. But it can measure only a part.' },
          ],
          correct: ['a'],
          explanation: 'Tools find what is missing. Whether the words help, and whether the order makes sense, only a person can tell.',
        },
      ],
    },
  ],
  masteryRequires: ['open-the-cinema', 'a11y-tools-check'],
};

export const devtoolsLookLessons: Record<TopicId, Lesson> = {
  'devtools.open': open,
  'devtools.elements': elements,
  'devtools.styles': styles,
  'devtools.layout': layout,
  'devtools.device-mode': deviceMode,
  'devtools.accessibility': accessibilityCheck,
};
