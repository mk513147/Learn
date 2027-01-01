import type { Lesson, TopicId } from '../types';
import { givesBack } from './fund-kit';

/**
 * How the Web Works: how browsers work, the DOM, the CSSOM, the rendering pipeline.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). These
 * topics build on Client–Server Architecture and on arrays, loops, functions and
 * objects, which their small models in JavaScript use. They define HTML and CSS
 * as new words. `npm test` checks every string for forward references and long
 * sentences, and runs the code.
 */

/* ================================================================== */
/* web.how-browsers-work                                                */
/* ================================================================== */

const howBrowsersWork: Lesson = {
  estimatedMinutes: 35,
  objectives: [
    { id: 'o1', text: 'Name the main parts of a browser and the job each one does.' },
    { id: 'o2', text: 'Put the steps from typing an address to seeing the page in order.' },
    { id: 'o3', text: 'Explain why one stuck tab usually does not stop the other tabs.' },
    { id: 'o4', text: 'Use DevTools to see the files a page fetched.' },
  ],
  newTerms: [
    { term: 'HTML', plain: 'The language a web page is written in. Tags such as `<h1>` and `<p>` mark its parts: headings, paragraphs, links.', concept: 'html-css' },
    { term: 'CSS', plain: 'The language that says how a page looks: colours, sizes, fonts and where things go.', concept: 'html-css' },
    { term: 'script', plain: 'A small program that comes with a page and runs inside the browser. Scripts are written in JavaScript.' },
    { term: 'pixel', plain: 'One tiny dot of colour on the screen. A screen is made of millions of them.' },
    { term: 'layout', plain: 'Working out the size and position of every box on the page.' },
    { term: 'paint', plain: 'Filling in the pixels of each box: its text, colours, borders and pictures.' },
    { term: 'process', plain: 'A running program with its own private memory. The computer keeps processes apart, so one cannot crash another.' },
    { term: 'DevTools', plain: 'Tools built into the browser for looking inside a page. Press F12 to open them.', concept: 'devtools' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A browser is like a print shop',
      intro: 'A server only sends text files. Your browser turns them into the page you see. A shop that prints a newspaper works in a similar way.',
      pairs: [
        { icon: '🏪', everyday: 'The shop counter, where you ask for a paper', idea: 'The browser window: tabs and the address bar' },
        { icon: '🚚', everyday: 'The van that collects the articles', idea: 'The networking part, which fetches the page\'s files' },
        { icon: '📐', everyday: 'The desk that decides where each article goes', idea: '[[layout|Layout]]: the size and place of every box' },
        { icon: '🖨️', everyday: 'The printing press that puts ink on paper', idea: '[[paint|Paint]]: filling in the [[pixel|pixels]]' },
        { icon: '✏️', everyday: 'An editor who changes the page at the last minute', idea: 'The script runner, which runs the page\'s [[script|scripts]]' },
      ],
      limits: 'A newspaper is printed once. A browser draws the page again whenever something on it changes, many times a second. And every tab is its own little shop.',
    },
    {
      kind: 'text',
      heading: 'Several parts working together',
      body: 'The tabs and the address bar are only the front of the browser. Behind them, separate parts do separate jobs:\n\n- The **networking part** sends requests and collects the files that come back.\n- The **drawing part** turns those files into [[pixel|pixels]] on your screen.\n- The **script runner** runs the page\'s [[script|scripts]], which can change the page while you use it.',
    },
    {
      kind: 'pipeline',
      heading: 'From an address to pixels',
      intro: 'Step through what happens after you type an address and press Enter.',
      stages: [
        { name: 'Type the address', detail: 'You type an address and press Enter. The browser works out which server to ask.', view: 'example.com/news  ⏎' },
        { name: 'Fetch the page', detail: 'The networking part sends a request to that server. The response is the page\'s [[HTML]] file.', view: 'request   →  server\nresponse  ←  news page (HTML)' },
        { name: 'Read the HTML', detail: 'The browser reads the HTML from top to bottom. It finds links to more files, such as [[CSS]] and pictures, and fetches those too.', view: '<h1>News</h1>\n<p>Rain today</p>\n+ style file, 2 pictures' },
        { name: 'Build the tree', detail: 'It turns the tags into a tree of page parts. Each part knows what is inside it, and what it sits inside.', view: 'page\n└─ html\n   └─ body\n      ├─ h1   News\n      └─ p    Rain today' },
        { name: 'Work out the styles', detail: 'It matches the CSS to each part of the page. Now every part knows its colour, font and size.', view: 'h1  →  big, bold, navy\np   →  grey, normal size' },
        { name: 'Layout', detail: 'It works out where each box goes, and how wide and tall it is. This step is called [[layout]].', view: '┌────────────────┐\n│ News           │\n│ Rain today     │\n└────────────────┘' },
        { name: 'Paint', detail: 'It fills in the pixels: text, colours, borders and pictures. This step is called [[paint]]. Now you can see the page.', view: '████ News\n░░░░ Rain today' },
      ],
    },
    {
      kind: 'trace',
      heading: 'Layout in a few lines of code',
      intro: 'A browser is a program, so each of its steps is code. This small model does one step: layout. Every box starts where the box above it ends.',
      code: `const boxes = [
  { name: "heading", height: 40 },
  { name: "picture", height: 200 },
  { name: "text", height: 60 },
];
let nextTop = 0;
for (const box of boxes) {
  console.log(box.name + " starts at " + nextTop);
  nextTop = nextTop + box.height;
}
console.log("The page is " + nextTop + " high");`,
      steps: [
        { line: 1, say: 'Three boxes, in the order they stand on the page. Each one knows its height in pixels.', vars: {} },
        { line: 6, say: 'The first box starts at the very top of the page: 0.', vars: { nextTop: '0' } },
        { line: 8, say: 'The heading starts at 0.', vars: { nextTop: '0', box: 'heading, 40 high' }, out: 'heading starts at 0' },
        { line: 9, say: '0 + 40 = 40. The next box starts below the heading.', vars: { nextTop: '40', box: 'heading, 40 high' } },
        { line: 8, say: 'The picture starts at 40.', vars: { nextTop: '40', box: 'picture, 200 high' }, out: 'picture starts at 40' },
        { line: 9, say: '40 + 200 = 240.', vars: { nextTop: '240', box: 'picture, 200 high' } },
        { line: 8, say: 'The text starts at 240. A taller picture would push it further down.', vars: { nextTop: '240', box: 'text, 60 high' }, out: 'text starts at 240' },
        { line: 9, say: '240 + 60 = 300.', vars: { nextTop: '300', box: 'text, 60 high' } },
        { line: 11, say: 'No boxes are left. Every box has its place, so paint can begin.', vars: { nextTop: '300' }, out: 'The page is 300 high' },
      ],
    },
    {
      kind: 'text',
      heading: 'Each tab in its own process',
      body: 'Modern browsers usually run each tab in its own [[process]]. If one page crashes, only its tab shows an error. The other tabs keep working.\n\nThis also protects you. A harmful page in one tab cannot simply read what another tab is showing.',
    },
    {
      kind: 'text',
      heading: 'The steps run again and again',
      body: 'These steps do not happen only once. A script might change the page, or you might make the window smaller.\n\nEach time, the browser redoes the steps it needs and draws the page again.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Look inside with DevTools',
      body: 'Press **F12**, or right-click the page and choose **Inspect**, to open [[DevTools]].\n\n- The **Elements** tab shows the tree of the page\'s parts.\n- The **Network** tab lists the files the page fetched, and how long each one took.\n\nYou cannot break a website with these tools. They only show and change your own copy of the page.',
    },
    {
      kind: 'steps',
      heading: 'Try it: see the files of a page',
      steps: [
        { title: 'Open DevTools', detail: 'Go to any website in your browser and press F12.' },
        { title: 'Choose Network', detail: 'The list may be empty. It only shows files that are fetched while DevTools is open.' },
        { title: 'Load the page again', detail: 'Press F5. Now the list fills up, one row for every file.' },
        { title: 'Read a row', detail: 'It shows the name of the file, its kind, its size and the time it took. A file that failed is shown in red.' },
        { title: 'Look at the first row', detail: 'That is the page itself, the HTML. Every other file was fetched because of it.' },
      ],
    },
    {
      kind: 'summary',
      points: [
        'A browser has several parts: the window, the networking part, the drawing part and the script runner.',
        'To show a page, it fetches the HTML, reads it, builds a tree, works out the styles, then does layout and paint.',
        'Each tab usually runs in its own process, so one crash rarely takes down the others.',
        'DevTools (F12) shows the tree of the page and every file it fetched.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Thinking the server sends a finished picture of the page.', why: 'The server only sends files such as HTML, CSS and pictures. Your browser builds the picture itself, on your computer.', fix: 'When a page looks wrong, check the files it received in the Network tab of DevTools.' },
    { mistake: 'Thinking the whole page arrives in one file.', why: 'The first file is only the HTML. Styles, scripts and pictures are separate files, each with its own request.', fix: 'Open the Network tab. Even a simple page often needs dozens of requests.' },
    { mistake: 'Closing the whole browser when one tab stops responding.', why: 'Each tab usually runs in its own process. The other tabs are usually fine.', fix: 'Close only the stuck tab, or end it in the browser\'s own task manager (Shift+Esc in Chrome and Edge).' },
  ],
  realWorld: [
    'When a page shows empty boxes where pictures should be, the picture files failed to arrive. The rest of the page still worked.',
    'Web developers keep DevTools open while they work, to watch each request and the tree of the page.',
    'A tab that uses too much memory shows up in the browser\'s task manager, so you can close just that one.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'mini-browser',
      title: 'A Very Small Browser',
      brief: 'Here is a page after the browser has read its HTML: a list of parts. In this model you write two steps, fetching the files and measuring the page.',
      difficulty: 2,
      xp: 80,
      hints: [
        'Go through the parts with `for (const part of page.parts) { ... }`.',
        'A part without a file has `undefined` there, and that counts as false. So `if (part.file) { files.push(part.file); }` skips it.',
        'In pageHeight, start with `let total = 0;`. Add `part.height` only if the part has one, and return the total at the end.',
      ],
      starterCode: `const news = {
  file: "news.html",
  parts: [
    { name: "style", file: "news.css" },
    { name: "heading", height: 40 },
    { name: "picture", file: "rain.png", height: 200 },
    { name: "text", height: 60 },
  ],
};

// 1. filesToFetch(page): a list of every file the browser has to ask for.
//    The page's own file comes first. Then comes the file of each part that has one.
function filesToFetch(page) {
  const files = [page.file];
  // your loop here
  return files;
}

// 2. pageHeight(page): the heights of all parts added up.
//    A part without a height takes up no space.
function pageHeight(page) {
  // your code here
}

console.log(filesToFetch(news));
console.log(pageHeight(news));
`,
      tests: [
        givesBack('t1', 'filesToFetch(news)', ['news.html', 'news.css', 'rain.png'], 'The news page needs three files: news.html, news.css and rain.png'),
        givesBack('t2', 'filesToFetch({ file: "plain.html", parts: [{ name: "text", height: 20 }] })', ['plain.html'], 'A page with only text needs one file: the page itself'),
        givesBack('t3', 'pageHeight(news)', 300, 'The news page is 300 high'),
        givesBack('t4', 'pageHeight({ file: "empty.html", parts: [] })', 0, 'A page without parts is 0 high'),
      ],
      solution: `const news = {
  file: "news.html",
  parts: [
    { name: "style", file: "news.css" },
    { name: "heading", height: 40 },
    { name: "picture", file: "rain.png", height: 200 },
    { name: "text", height: 60 },
  ],
};

function filesToFetch(page) {
  const files = [page.file];
  for (const part of page.parts) {
    if (part.file) {
      files.push(part.file);
    }
  }
  return files;
}

function pageHeight(page) {
  let total = 0;
  for (const part of page.parts) {
    if (part.height) {
      total = total + part.height;
    }
  }
  return total;
}

console.log(filesToFetch(news));
console.log(pageHeight(news));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'order',
      id: 'browser-steps-order',
      title: 'From Address to Pixels',
      brief: 'Drag the steps into the order the browser follows to show a new page.',
      difficulty: 2,
      xp: 100,
      hints: [
        'Nothing can be read until the page file has arrived.',
        'The browser needs to know each box\'s styles before it can decide its size.',
        'Paint fills in pixels, so it must know where every box goes first.',
      ],
      items: [
        { id: 'address', label: 'You type the address and press Enter', detail: 'example.com/news' },
        { id: 'fetch', label: 'The networking part fetches the page file', detail: 'A request goes out, the HTML comes back' },
        { id: 'read', label: 'The browser reads the HTML', detail: 'From top to bottom, fetching any files it mentions' },
        { id: 'tree', label: 'It builds the tree of page parts', detail: 'Each part knows what it sits inside' },
        { id: 'styles', label: 'It works out the styles for each part', detail: 'Colour, font, size' },
        { id: 'layout', label: 'Layout', detail: 'Where each box goes, and how big it is' },
        { id: 'paint', label: 'Paint', detail: 'The pixels are filled in' },
      ],
      orderingRules: [
        { before: 'address', after: 'fetch', reason: 'The browser only knows which server to ask once you have given it the address.' },
        { before: 'fetch', after: 'read', reason: 'The HTML has to arrive before the browser can read it.' },
        { before: 'read', after: 'tree', reason: 'The tree is built from the tags the browser reads.' },
        { before: 'tree', after: 'styles', reason: 'Styles are matched to the parts of the tree, so the tree must exist first.' },
        { before: 'styles', after: 'layout', reason: 'A box\'s size depends on its styles, such as its font size.' },
        { before: 'layout', after: 'paint', reason: 'Paint fills in each box, so it needs to know where every box is.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'browser-check',
      title: 'Inside the Browser',
      brief: 'Show that you know what each part of the browser does, and where to look when a page goes wrong.',
      difficulty: 2,
      xp: 90,
      passThreshold: 0.8,
      hints: ['The server sends files. The browser does the drawing.', 'Each tab usually runs in its own process.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'One tab is stuck on a heavy page. Why do your other tabs keep working?',
          options: [
            { id: 'a', text: 'Each tab usually runs in its own process, kept apart from the others.' },
            { id: 'b', text: 'The server pauses the stuck tab.', feedback: 'A server cannot pause your browser. It only answers requests.' },
            { id: 'c', text: 'The other tabs are only saved pictures.', feedback: 'They are live pages. They keep working because they run in separate processes.' },
          ],
          correct: ['a'],
          explanation: 'Separate processes mean a crash or a hang in one tab stays in that tab.',
        },
        {
          id: 'q2', type: 'choice', style: 'concept',
          prompt: 'What does the server actually send when you open a page?',
          options: [
            { id: 'a', text: 'A finished picture of the page', feedback: 'The server sends files. Your browser draws the picture.' },
            { id: 'b', text: 'Files such as HTML, CSS and pictures, which your browser turns into pixels' },
            { id: 'c', text: 'Only the pixels that changed since your last visit', feedback: 'The server never sends pixels for the page. It sends the files the page is made from.' },
          ],
          correct: ['b'],
          explanation: 'Reading the files, building the tree, layout and paint all happen in your browser.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'A page loads, but all its pictures are missing. Where in DevTools should you look first?',
          options: [
            { id: 'a', text: 'The Network tab, to see whether the picture files failed to arrive' },
            { id: 'b', text: 'The Elements tab, to change the page\'s text', feedback: 'The text is fine. The question is whether the picture files arrived.' },
            { id: 'c', text: 'Nowhere: DevTools only shows colours', feedback: 'DevTools shows much more, including every file the page fetched.' },
          ],
          correct: ['a'],
          explanation: 'Each picture is a separate file with its own request. The Network tab shows which ones failed.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept',
          prompt: 'Which step decides where each box goes and how big it is?',
          options: [
            { id: 'a', text: 'Layout' },
            { id: 'b', text: 'Paint', feedback: 'Paint fills in the pixels. It needs to know where the boxes are first.' },
            { id: 'c', text: 'Fetching the page', feedback: 'Fetching only brings the files. Nothing has a size yet.' },
          ],
          correct: ['a'],
          explanation: 'Layout works out sizes and positions. Paint then fills in each box.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'A page\'s HTML mentions one CSS file and two pictures. How many files does the browser fetch to show it?',
          options: [
            { id: 'a', text: '1', feedback: 'The HTML is only the first file. Everything it mentions is fetched too.' },
            { id: 'b', text: '3', feedback: 'Do not forget the HTML file itself.' },
            { id: 'c', text: '4' },
          ],
          correct: ['c'],
          explanation: 'The HTML file, the CSS file and two pictures: four files, each with its own request.',
        },
      ],
    },
  ],
  masteryRequires: ['browser-steps-order', 'browser-check'],
};

/* ================================================================== */
/* web.dom                                                              */
/* ================================================================== */

const dom: Lesson = {
  estimatedMinutes: 35,
  objectives: [
    { id: 'o1', text: 'Draw the tree the browser builds from a short piece of HTML.' },
    { id: 'o2', text: 'Name the parent, children and siblings of an element.' },
    { id: 'o3', text: 'Explain why view source and the Elements tab in DevTools can show different things.' },
  ],
  newTerms: [
    { term: 'HTML', plain: 'The language a web page is written in. Tags such as `<h1>` and `<p>` mark its parts.', concept: 'html-css' },
    { term: 'tag', plain: 'A marker in angle brackets, such as `<p>`, that starts a part of the page. A matching end tag, such as `</p>`, closes it.' },
    { term: 'element', plain: 'One part of the page, from its start tag to its end tag, such as a heading or a paragraph.' },
    { term: 'DOM', plain: 'The browser\'s live tree of the page\'s parts, built from the HTML. Scripts can read it and change it.', concept: 'dom' },
    { term: 'node', plain: 'One point in the tree. Every element is a node, and so is each piece of text.' },
    { term: 'parent', plain: 'The node that directly holds another node.' },
    { term: 'child', plain: 'A node that sits directly inside another node.' },
    { term: 'sibling', plain: 'Nodes with the same parent, side by side.' },
    { term: 'script', plain: 'A small program that comes with a page and runs inside the browser.' },
    { term: 'view source', plain: 'A browser option that shows the HTML file exactly as the server sent it.' },
    { term: 'screen reader', plain: 'A program that reads the page aloud, for people who cannot see the screen.', concept: 'accessibility' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'The DOM is like a family tree',
      intro: 'A list of names says little on its own. Draw a family tree from it, and you can see who belongs to whom. The browser does the same with a page.',
      pairs: [
        { icon: '📜', everyday: 'A written list of names and who belongs to whom', idea: 'The [[HTML]] text the server sends' },
        { icon: '🌳', everyday: 'The family tree drawn from that list', idea: 'The [[DOM]]: a tree of the page\'s parts' },
        { icon: '👤', everyday: 'One person on the tree', idea: 'A [[node]]: one element, or one piece of text' },
        { icon: '👪', everyday: 'Parents and their children', idea: 'A [[parent]] element and the [[child]] elements inside it' },
        { icon: '👫', everyday: 'Brothers and sisters', idea: '[[sibling|Siblings]]: elements side by side, with the same parent' },
        { icon: '✏️', everyday: 'Adding a new baby to the drawing', idea: 'A [[script]] adding an element. The page changes at once.' },
      ],
      limits: 'A family tree only grows. Scripts can also remove parts of the DOM or move them. And every node has exactly one parent, never two.',
    },
    {
      kind: 'text',
      heading: 'From text to a tree',
      body: 'The server sends [[HTML]]: plain text with [[tag|tags]] in it. The browser reads that text and builds a tree. That tree is the [[DOM]].\n\nEvery [[element]] becomes a [[node]] in the tree. The text inside an element becomes a node too.',
    },
    {
      kind: 'code',
      heading: 'A tiny page',
      language: 'html',
      code: '<body>\n  <h1>Notes</h1>\n  <ul>\n    <li>Buy milk</li>\n    <li>Call Sam</li>\n  </ul>\n</body>',
      caption: 'A `<ul>` is a list, and each `<li>` is one item in it. Indenting shows what sits inside what.',
    },
    {
      kind: 'pipeline',
      heading: 'Building the tree, tag by tag',
      intro: 'Watch the browser read the tiny page above and grow its tree. (The spaces between the tags become text nodes too. The pictures leave them out.)',
      stages: [
        { name: 'Start', detail: 'The browser starts with an almost empty tree. Its top stands for the whole document.', view: 'document' },
        { name: 'Read <body>', detail: 'The browser adds html and head nodes itself, even if the file leaves them out. Then it meets `<body>` and adds a body node.', view: 'document\n└─ html\n   ├─ head\n   └─ body' },
        { name: 'Read <h1>', detail: '`<h1>` sits inside body, so it becomes a [[child]] of body. Its text, Notes, becomes a text node inside it.', view: 'document\n└─ html\n   ├─ head\n   └─ body\n      └─ h1\n         └─ "Notes"' },
        { name: 'Read <ul>', detail: '`<ul>` starts after `</h1>` has closed. So it is not inside h1. It is h1\'s [[sibling]], with the same [[parent]]: body.', view: 'document\n└─ html\n   ├─ head\n   └─ body\n      ├─ h1\n      │  └─ "Notes"\n      └─ ul' },
        { name: 'Read the two <li> items', detail: 'Each `<li>` sits inside the list, so each is a child of ul. The two items are siblings of each other.', view: 'document\n└─ html\n   ├─ head\n   └─ body\n      ├─ h1\n      │  └─ "Notes"\n      └─ ul\n         ├─ li ─ "Buy milk"\n         └─ li ─ "Call Sam"' },
        { name: 'Done', detail: 'The tree now matches the page. Scripts and DevTools both work with this tree, not with the original text.', view: 'html, head, body, h1, ul, two li items\nplus the text inside them\none tree: the DOM' },
      ],
    },
    {
      kind: 'text',
      heading: 'The DOM is live',
      body: 'The HTML file is only the starting point. A [[script]] can add, remove or change nodes at any time. The page on screen updates to match the tree.\n\nSo [[view source]] and the Elements tab in DevTools can show different things. View source shows the file the server sent. DevTools shows the tree as it is right now.',
    },
    {
      kind: 'code',
      heading: 'Before and after a script',
      language: 'html',
      code: '<!-- View source: the file the server sent -->\n<ul id="list"></ul>\n\n<!-- DevTools: after a script added two items -->\n<ul id="list">\n  <li>Buy milk</li>\n  <li>Call Sam</li>\n</ul>',
      caption: 'The file never changed. The tree did.',
    },
    {
      kind: 'trace',
      heading: 'A script changes the tree',
      intro: 'For a script, every node is an object. This model keeps only the tag, the text and the children. Real scripts use ready-made commands, which a later lesson teaches.',
      code: `const list = {
  tag: "ul",
  children: [
    { tag: "li", text: "Buy milk" },
    { tag: "li", text: "Call Sam" },
  ],
};
list.children.push({ tag: "li", text: "Feed cat" });
list.children[0].text = "Buy bread";
for (const item of list.children) {
  console.log(item.text);
}`,
      steps: [
        { line: 1, say: 'The list is one node. Its `children` property holds the nodes inside it.', vars: { 'list.children': 'Buy milk, Call Sam' } },
        { line: 8, say: 'The script adds a new li. On a real page, a third item would appear on the screen.', vars: { 'list.children': 'Buy milk, Call Sam, Feed cat' } },
        { line: 9, say: 'It goes to the first child and changes its text. The file on the server knows nothing about this.', vars: { 'list.children': 'Buy bread, Call Sam, Feed cat' } },
        { line: 11, say: 'Now visit the children one by one. First the changed item.', vars: { 'list.children': 'Buy bread, Call Sam, Feed cat', item: 'Buy bread' }, out: 'Buy bread' },
        { line: 11, say: 'Its sibling was not touched.', vars: { 'list.children': 'Buy bread, Call Sam, Feed cat', item: 'Call Sam' }, out: 'Call Sam' },
        { line: 11, say: 'And the new item, which exists only in the tree.', vars: { 'list.children': 'Buy bread, Call Sam, Feed cat', item: 'Feed cat' }, out: 'Feed cat' },
      ],
    },
    {
      kind: 'callout',
      tone: 'insight',
      title: 'Broken HTML still makes a tree',
      body: 'Browsers are forgiving. Suppose you forget to close a `<div>`. The browser follows fixed rules to repair the HTML, and builds a tree anyway. The Elements tab in DevTools shows the tree it really built.',
    },
    {
      kind: 'summary',
      points: [
        'The browser reads the HTML and builds a tree from it: the DOM.',
        'Every element and every piece of text becomes a node in the tree.',
        'An element inside another is its child. Elements with the same parent are siblings.',
        'The DOM is live. Scripts change it, so DevTools can show more than view source.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Using view source to check what a script changed.', why: 'View source shows the original file. Changes made by scripts only exist in the DOM.', fix: 'Use the Elements tab in DevTools to see the live tree.' },
    { mistake: 'Calling two elements side by side "parent and child".', why: 'Elements next to each other, with the same parent, are siblings. Only an element inside another is its child.', fix: 'Look at where each element closes. It is a child only if it starts and ends inside the other.' },
    { mistake: 'Forgetting a closing tag and expecting an error message.', why: 'The browser does not stop. It quietly repairs the HTML, and the tree may not be what you meant.', fix: 'Check the Elements tab to see the tree the browser actually built.' },
  ],
  realWorld: [
    'When a shop adds an item to your basket without reloading the page, a script has changed the DOM.',
    'Screen readers read the page from the browser\'s tree. A clear tree helps people who cannot see the screen.',
    'Developers right-click any part of a page and choose Inspect. DevTools jumps straight to its node.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'tree-of-objects',
      title: 'Climb Around in the Tree',
      brief: 'The Notes page as a model: every node is an object with its children inside. Be the script that reads the tree and changes it.',
      difficulty: 2,
      xp: 80,
      hints: [
        'Walk down step by step: `page.children[0]` is the h1, and `page.children[1]` is the ul.',
        'Job 2: `page.children[1].children.push({ tag: "li", text: "Feed cat", children: [] });`.',
        'Job 3: start with an empty list. For each `child` of `node.children`, push `child.tag`. Or use `map`.',
      ],
      starterCode: `const page = {
  tag: "body",
  children: [
    { tag: "h1", text: "Notes", children: [] },
    {
      tag: "ul",
      children: [
        { tag: "li", text: "Buy milk", children: [] },
        { tag: "li", text: "Call Sam", children: [] },
      ],
    },
  ],
};

// 1. Change the text of the h1 to "My notes".
//    Start at page and walk down to it.

// 2. Add a third li to the end of the ul. Its text is "Feed cat",
//    and it has no children: an empty list.

// 3. childTags(node): a list with the tag of each child of this node.
//    childTags(page) gives back ["h1", "ul"].
function childTags(node) {
  // your code here
}

console.log(childTags(page));
`,
      tests: [
        { id: 't1', description: 'The text of the h1 is "My notes"', assert: '(() => { const got = page.children[0].text; if (got !== "My notes") throw new Error("The text of the h1 is: " + got); return true; })()' },
        { id: 't2', description: 'The ul has a third li with the text "Feed cat"', assert: '(() => { const items = page.children[1].children; if (items.length !== 3) throw new Error("The ul has " + items.length + " children. It should have 3."); if (items[2].tag !== "li") throw new Error("The tag of the new node is: " + items[2].tag); if (items[2].text !== "Feed cat") throw new Error("The text of the new node is: " + items[2].text); return true; })()' },
        givesBack('t3', 'childTags(page)', ['h1', 'ul']),
        givesBack('t4', 'childTags(page.children[1])', ['li', 'li', 'li'], 'childTags of the ul gives back three times "li"'),
        givesBack('t5', 'childTags(page.children[0])', [], 'childTags of the h1 gives back an empty list'),
      ],
      solution: `const page = {
  tag: "body",
  children: [
    { tag: "h1", text: "Notes", children: [] },
    {
      tag: "ul",
      children: [
        { tag: "li", text: "Buy milk", children: [] },
        { tag: "li", text: "Call Sam", children: [] },
      ],
    },
  ],
};

page.children[0].text = "My notes";

page.children[1].children.push({ tag: "li", text: "Feed cat", children: [] });

function childTags(node) {
  const tags = [];
  for (const child of node.children) {
    tags.push(child.tag);
  }
  return tags;
}

console.log(childTags(page));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'match',
      id: 'dom-family-match',
      title: 'Who Is Related to Whom?',
      brief: 'Use the Notes page tree: body holds h1 and ul, and ul holds two li items. Each card reads "A → B". Drop it on what A is to B, or on "A text node".',
      difficulty: 2,
      xp: 90,
      hints: ['A parent directly holds its children.', 'Siblings share the same parent, like the two li items.', 'Words in quotes are the text inside an element.'],
      targets: [
        { id: 'parent', label: 'Parent of', detail: 'A directly holds B' },
        { id: 'child', label: 'Child of', detail: 'A sits directly inside B' },
        { id: 'sibling', label: 'Sibling of', detail: 'A and B have the same parent' },
        { id: 'text', label: 'A text node', detail: 'The words inside an element' },
      ],
      cards: [
        { id: 'c1', label: 'body → h1', targetId: 'parent', wrongFeedback: 'h1 sits directly inside body, so body holds it.' },
        { id: 'c2', label: 'h1 → body', targetId: 'child', wrongFeedback: 'h1 is inside body. That makes h1 the one inside.' },
        { id: 'c3', label: 'h1 → ul', targetId: 'sibling', wrongFeedback: 'h1 closes before ul starts. Both sit directly inside body.' },
        { id: 'c4', label: 'first li → second li', targetId: 'sibling', wrongFeedback: 'The two items sit side by side inside the same list.' },
        { id: 'c5', label: 'ul → first li', targetId: 'parent', wrongFeedback: 'The list directly holds its items.' },
        { id: 'c6', label: 'second li → ul', targetId: 'child', wrongFeedback: 'Each item sits directly inside the list.' },
        { id: 'c7', label: '"Notes"', targetId: 'text', wrongFeedback: 'These are words inside the h1, not a tag.' },
        { id: 'c8', label: '"Call Sam"', targetId: 'text', wrongFeedback: 'These are words inside the second li, not a tag.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'dom-check',
      title: 'Read the Tree',
      brief: 'Work out the tree behind some HTML, and explain what you see in DevTools.',
      difficulty: 2,
      xp: 100,
      passThreshold: 0.8,
      hints: ['An element is a child only if it starts and ends inside the other one.', 'View source shows the file. DevTools shows the live tree.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'In the tree built from this HTML, what is the parent of the paragraph?',
          code: '<div>\n  <h2>Menu</h2>\n  <p>Soup</p>\n</div>',
          codeLanguage: 'html',
          options: [
            { id: 'a', text: 'The div' },
            { id: 'b', text: 'The h2', feedback: 'The h2 closes before the paragraph starts. They are siblings.' },
            { id: 'c', text: 'It has no parent', feedback: 'Every node except the very top has exactly one parent.' },
          ],
          correct: ['a'],
          explanation: 'The paragraph starts and ends inside the div, so the div directly holds it.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'Which two elements are siblings?',
          code: '<body>\n  <nav>Links</nav>\n  <main>\n    <p>Hello</p>\n  </main>\n</body>',
          codeLanguage: 'html',
          options: [
            { id: 'a', text: 'nav and main' },
            { id: 'b', text: 'main and p', feedback: 'The paragraph is inside main, so it is main\'s child.' },
            { id: 'c', text: 'body and nav', feedback: 'nav is inside body, so body is its parent.' },
          ],
          correct: ['a'],
          explanation: 'nav and main both sit directly inside body, side by side.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'A script added a new item to a list. You open view source and cannot find it. Why?',
          options: [
            { id: 'a', text: 'View source shows the file the server sent. The new item exists only in the live DOM.' },
            { id: 'b', text: 'The script must have failed.', feedback: 'It may have worked fine. Check the Elements tab, which shows the live tree.' },
            { id: 'c', text: 'Browsers hide new items from view source for safety.', feedback: 'Nothing is hidden. View source simply never shows changes made after the page arrived.' },
          ],
          correct: ['a'],
          explanation: 'The DOM starts from the HTML file, then scripts change it. The file itself never changes.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept',
          prompt: 'Select ALL the things that become nodes in the DOM.',
          options: [
            { id: 'a', text: 'Each element, such as a heading' },
            { id: 'b', text: 'The text inside an element' },
            { id: 'c', text: 'The colour of a heading', feedback: 'Colours come from styles. They are not part of the tree of the page\'s parts.' },
            { id: 'd', text: 'The server that sent the page', feedback: 'The server is another computer. The tree only holds the page\'s parts.' },
          ],
          correct: ['a', 'b'],
          explanation: 'Elements and their text both become nodes. Styles are kept separately.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'You forgot to close a `<div>` tag. What does the browser do?',
          options: [
            { id: 'a', text: 'It repairs the HTML by following fixed rules, builds a tree anyway, and shows the page.' },
            { id: 'b', text: 'It shows an error and a blank page.', feedback: 'Browsers are forgiving. They almost never refuse to show a page.' },
            { id: 'c', text: 'It asks the server for a corrected file.', feedback: 'The server only sends what it has. The browser fixes things up itself.' },
          ],
          correct: ['a'],
          explanation: 'Browsers repair broken HTML with fixed rules that they all share. DevTools shows the tree it really built.',
        },
      ],
    },
  ],
  masteryRequires: ['dom-family-match', 'dom-check'],
};

/* ================================================================== */
/* web.cssom                                                            */
/* ================================================================== */

const cssom: Lesson = {
  estimatedMinutes: 35,
  objectives: [
    { id: 'o1', text: 'Explain what the CSSOM is and how it combines with the DOM.' },
    { id: 'o2', text: 'Decide which of several matching rules sets a value.' },
    { id: 'o3', text: 'Tell inherited values, such as text colour, from values that are not, such as borders.' },
    { id: 'o4', text: 'Explain why a slow CSS file delays the whole page.' },
  ],
  newTerms: [
    { term: 'HTML', plain: 'The language a web page is written in. Tags such as `<h1>` and `<p>` mark its parts.', concept: 'html-css' },
    { term: 'CSS', plain: 'The language that says how a page looks: colours, sizes, fonts and where things go.', concept: 'html-css' },
    { term: 'rule', plain: 'One instruction in CSS: a selector, then the styles to use, inside curly brackets.' },
    { term: 'selector', plain: 'The part of a rule that says which elements it is for, such as `p` for every paragraph.', concept: 'css-selectors' },
    { term: 'class', plain: 'A name you give some elements in the HTML, such as "warning", so CSS can pick them out with `.warning`.' },
    { term: 'DOM', plain: 'The browser\'s tree of the page\'s parts, built from the HTML.', concept: 'dom' },
    { term: 'CSSOM', plain: 'The browser\'s tree of style rules, built from the page\'s CSS.', concept: 'cssom' },
    { term: 'parent', plain: 'The element that directly holds another element.' },
    { term: 'inherit', plain: 'To take a value from the parent element. Text colour is inherited. A border is not.' },
    { term: 'computed style', plain: 'The final value of every style for one element, after all the matching rules are combined.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Styles are like a school\'s dress code',
      intro: 'A school has a rulebook for what pupils wear. Some rules are for everyone, some for a few pupils. The browser sorts out [[CSS]] in a similar way.',
      pairs: [
        { icon: '📕', everyday: 'The school\'s rulebook', idea: 'The page\'s CSS [[rule|rules]]' },
        { icon: '👥', everyday: '"All pupils wear grey"', idea: 'A broad [[selector]]: `p` is for every paragraph' },
        { icon: '🏅', everyday: '"Prefects wear a red tie", which beats the general rule', idea: 'A more exact selector, such as a [[class]], wins' },
        { icon: '🏠', everyday: 'A family name that passes to the children', idea: '[[inherit|Inherited]] values, such as text colour, pass from [[parent]] to child' },
        { icon: '🗂️', everyday: 'The office folder with every rule, sorted', idea: 'The [[CSSOM]]: all the rules, read and organised' },
      ],
      limits: 'School rules rarely clash. CSS rules clash all the time, so the browser needs strict tie-breakers. In CSS, how exact a rule is depends on the kind of selector, not on how many elements it matches.',
    },
    {
      kind: 'text',
      heading: 'Styles become a tree too',
      body: 'The browser builds the [[DOM]] from the [[HTML]]. Alongside it, it reads every CSS file and builds a second tree: the [[CSSOM]]. It holds all the rules, organised so they are quick to match.\n\nThen the browser combines the two. Each element gets its [[computed style]]: one final value for every style.',
    },
    {
      kind: 'code',
      heading: 'Three rules, two kinds of paragraph',
      language: 'css',
      code: 'p {\n  color: grey;\n  font-size: 16px;\n}\n\n.warning {\n  color: red;\n}\n\np {\n  color: black;\n}',
      caption: 'Which colour does a plain paragraph get? And a paragraph with the class "warning"? Read on.',
    },
    {
      kind: 'text',
      heading: 'When rules disagree',
      body: 'Often several [[rule|rules]] match the same element. The browser uses two tie-breakers:\n\n- **The more exact selector wins.** A class, such as `.warning`, counts as more exact than a plain tag name, such as `p`. That holds however many elements each one matches.\n- **Between equally exact selectors, the later rule wins.** The second `p` rule comes last.\n\nSo a paragraph with the class "warning" is red. Every other paragraph is black.',
    },
    {
      kind: 'trace',
      heading: 'Why the later rule wins',
      intro: 'A model of the browser at work on a plain paragraph. It goes through the rules from top to bottom and keeps the last colour that fits.',
      code: `const rules = [
  { selector: "p", colour: "grey" },
  { selector: "h1", colour: "navy" },
  { selector: "p", colour: "black" },
];
let colour = "not set";
for (const rule of rules) {
  if (rule.selector === "p") {
    colour = rule.colour;
  }
}
console.log(colour);`,
      steps: [
        { line: 1, say: 'Three rules, in the order of the CSS file.', vars: {} },
        { line: 6, say: 'No rule has been looked at yet.', vars: { colour: '"not set"' } },
        { line: 9, say: 'The first rule is for p. It fits, so the colour is grey for now.', vars: { colour: '"grey"', 'rule.selector': '"p"' } },
        { line: 8, say: 'The second rule is for h1. It does not fit a paragraph, so nothing changes.', vars: { colour: '"grey"', 'rule.selector': '"h1"' } },
        { line: 9, say: 'The third rule is for p again. It is just as exact, so it replaces the grey.', vars: { colour: '"black"', 'rule.selector': '"p"' } },
        { line: 12, say: 'The last rule that fitted has won.', vars: { colour: '"black"' }, out: 'black' },
      ],
    },
    {
      kind: 'pipeline',
      heading: 'Working out one paragraph\'s styles',
      intro: 'Follow the browser as it works out the styles of a paragraph with the class "warning".',
      stages: [
        { name: 'Read the CSS', detail: 'The browser reads the three rules and stores them in the CSSOM.', view: 'p          grey, 16px\n.warning   red\np          black' },
        { name: 'Find the matching rules', detail: 'The paragraph has the class "warning". So all three rules match it.', view: '✓ the first p rule\n✓ the .warning rule\n✓ the second p rule' },
        { name: 'Settle the colour', detail: 'A class counts as more exact than a plain tag name like `p`. So its colour, red, beats both p rules.', view: 'red     ← .warning wins\ngrey    ✗\nblack   ✗' },
        { name: 'Fill in the other values', detail: 'Only the first p rule sets the size, so there is nothing to settle. The size is 16px.', view: 'size   16px   (only one rule)' },
        { name: 'Take inherited values', detail: 'No rule here sets the font. So the paragraph [[inherit|inherits]] the font of its [[parent]].', view: 'font   same as the parent' },
        { name: 'The computed style', detail: 'Every style now has exactly one value. This is the paragraph\'s [[computed style]], ready for the next steps.', view: 'colour   red\nsize     16px\nfont     inherited\nborder   none' },
      ],
    },
    {
      kind: 'text',
      heading: 'Inherited, or not?',
      body: 'Some values pass from a parent to everything inside it. Text colour and font are [[inherit|inherited]]. Set them once on the body, and the whole page follows.\n\nOthers are not. A border, or a margin (the space outside a box), stays on that one box. Imagine every word inside a bordered box getting its own border!',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'CSS holds up the first picture',
      body: 'The browser does not draw the page until it has the CSS. Otherwise you would see a plain, unstyled page, which then suddenly jumps into shape. So a slow CSS file delays the whole page.',
    },
    {
      kind: 'summary',
      points: [
        'The browser reads the CSS into the CSSOM, then combines it with the DOM.',
        'When rules clash, the more exact selector wins. Between equally exact ones, the later rule wins.',
        'Some values, like text colour and font, are inherited. Others, like borders, are not.',
        'The browser waits for the CSS before it draws the page.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Expecting the first matching rule to win.', why: 'Between equally exact selectors, the last rule wins, not the first.', fix: 'Look for a later rule with the same selector, or use a more exact selector.' },
    { mistake: 'Setting a border on a list and expecting every item to get one.', why: 'Borders are not inherited. Only the element you set it on gets one.', fix: 'Write a rule that selects the items themselves.' },
    { mistake: 'Loading many large CSS files before the page can show anything.', why: 'The browser waits for all of them before it draws anything.', fix: 'Keep the CSS needed for the first screen small, so the page appears quickly.' },
  ],
  realWorld: [
    'In DevTools, the Styles panel lists every rule that matched an element. Values that lost are crossed out.',
    'Most sites set the font once on the body. Every heading and paragraph inherits it.',
    'Big sites measure how long their CSS takes to arrive, because it delays the first picture of every page.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'find-the-winner',
      title: 'Find the Winning Rule',
      brief: 'Write a model of how the browser picks the colour of an element: matching rules, exact selectors, later rules and inherited colours.',
      difficulty: 2,
      xp: 90,
      hints: [
        'In matches, compare twice and join with `||`: `rule.selector === element.tag || rule.selector === "." + element.className`.',
        'In the loop, a rule takes over when it matches **and** `rule.exact >= best`. With `>=`, a later rule wins a tie.',
        'When a rule takes over, store two things: `colour = rule.colour;` and `best = rule.exact;`.',
      ],
      starterCode: `// exact is 1 for a tag name and 2 for a class. The higher number wins.
const rules = [
  { selector: "p", exact: 1, colour: "grey" },
  { selector: ".warning", exact: 2, colour: "red" },
  { selector: "p", exact: 1, colour: "black" },
];

// 1. matches(rule, element): true if the rule is for this element.
//    An element looks like this: { tag: "p", className: "warning" }
//    It matches if the selector is the tag ("p"),
//    or a dot and the class name (".warning").
function matches(rule, element) {
  // your code here
}

// 2. colourOf(element, parentColour): the colour the element really gets.
//    If no rule matches, the element inherits the colour of its parent.
function colourOf(element, parentColour) {
  let colour = parentColour;
  let best = 0;   // how exact the winning rule is so far
  for (const rule of rules) {
    // Does this rule match, and is it at least as exact as best?
    // Then store its colour and its exact number.
  }
  return colour;
}

console.log(colourOf({ tag: "p", className: "warning" }, "navy"));   // red
console.log(colourOf({ tag: "p", className: "" }, "navy"));          // black
console.log(colourOf({ tag: "h1", className: "" }, "navy"));         // navy
`,
      tests: [
        givesBack('t1', 'matches({ selector: "p", exact: 1, colour: "grey" }, { tag: "p", className: "" })', true, 'The selector p matches a paragraph'),
        givesBack('t2', 'matches({ selector: ".warning", exact: 2, colour: "red" }, { tag: "p", className: "warning" })', true, 'The selector .warning matches a paragraph with that class'),
        givesBack('t3', 'matches({ selector: ".warning", exact: 2, colour: "red" }, { tag: "p", className: "" })', false, 'The selector .warning does not match a plain paragraph'),
        givesBack('t4', 'colourOf({ tag: "p", className: "warning" }, "navy")', 'red', 'A warning paragraph is red, because a class is more exact'),
        givesBack('t5', 'colourOf({ tag: "p", className: "" }, "navy")', 'black', 'A plain paragraph is black, because the later rule wins'),
        givesBack('t6', 'colourOf({ tag: "h1", className: "" }, "navy")', 'navy', 'No rule matches an h1, so it inherits navy from its parent'),
      ],
      solution: `const rules = [
  { selector: "p", exact: 1, colour: "grey" },
  { selector: ".warning", exact: 2, colour: "red" },
  { selector: "p", exact: 1, colour: "black" },
];

function matches(rule, element) {
  return rule.selector === element.tag || rule.selector === "." + element.className;
}

function colourOf(element, parentColour) {
  let colour = parentColour;
  let best = 0;
  for (const rule of rules) {
    if (matches(rule, element) && rule.exact >= best) {
      colour = rule.colour;
      best = rule.exact;
    }
  }
  return colour;
}

console.log(colourOf({ tag: "p", className: "warning" }, "navy"));
console.log(colourOf({ tag: "p", className: "" }, "navy"));
console.log(colourOf({ tag: "h1", className: "" }, "navy"));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'match',
      id: 'cssom-match',
      title: 'Which Rule Wins?',
      brief: 'Drop each card on the reason that explains it.',
      difficulty: 2,
      xp: 90,
      hints: ['Colour and font pass down to children. Borders and margins do not.', 'A class, such as .warning, counts as more exact than a plain tag name, such as p.'],
      targets: [
        { id: 'inherited', label: 'Inherited', detail: 'Passes from a parent to the elements inside it' },
        { id: 'not', label: 'Not inherited', detail: 'Stays on the element it is set on' },
        { id: 'exact', label: 'The more exact selector wins', detail: 'A class beats a plain tag name' },
        { id: 'later', label: 'The later rule wins', detail: 'Equally exact, so the last one counts' },
      ],
      cards: [
        { id: 'c1', label: 'Text colour', targetId: 'inherited', wrongFeedback: 'Set the text colour on a box, and the words inside it take that colour too.' },
        { id: 'c2', label: 'Font', targetId: 'inherited', wrongFeedback: 'Set the font once on the body, and the whole page uses it.' },
        { id: 'c3', label: 'Border', targetId: 'not', wrongFeedback: 'Only the box you set it on gets a border, not everything inside it.' },
        { id: 'c4', label: 'Margin, the space outside a box', targetId: 'not', wrongFeedback: 'A margin stays on its own box.' },
        { id: 'c5', label: 'A warning paragraph is red, not black', targetId: 'exact', wrongFeedback: 'A class such as .warning counts as more exact than a plain tag name such as p, however many elements each one matches.' },
        { id: 'c6', label: 'Two p rules, and the second one sets the colour', targetId: 'later', wrongFeedback: 'Both rules use the same selector, so neither is more exact. The order settles it.' },
        { id: 'c7', label: 'A .title rule beats an h2 rule, for an h2 with that class', targetId: 'exact', wrongFeedback: 'A class counts as more exact than a plain tag name, however many elements each one matches.' },
        { id: 'c8', label: 'The same selector in two CSS files, and the file linked later in the page counts', targetId: 'later', wrongFeedback: 'Same selector, so they are equally exact. The later one wins.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'cssom-check',
      title: 'Settle the Styles',
      brief: 'Work out which values elements really get, and explain why.',
      difficulty: 2,
      xp: 100,
      passThreshold: 0.8,
      hints: ['First compare how exact the selectors are. Only if they tie, look at the order.', 'Text colour passes down to children.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'A heading is an h1 with the class "title". What colour is it?',
          code: 'h1 {\n  color: blue;\n}\n\n.title {\n  color: green;\n}\n\nh1 {\n  color: orange;\n}',
          codeLanguage: 'css',
          options: [
            { id: 'a', text: 'Green' },
            { id: 'b', text: 'Orange', feedback: 'Orange comes last, but order only settles a tie. .title is more exact than h1.' },
            { id: 'c', text: 'Blue', feedback: 'Blue is set first, and two other rules also match this heading.' },
          ],
          correct: ['a'],
          explanation: 'A class counts as more exact than a plain tag name such as h1, so its colour wins whatever the order.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'Using the same CSS, what colour is a plain h1 with no class?',
          code: 'h1 {\n  color: blue;\n}\n\n.title {\n  color: green;\n}\n\nh1 {\n  color: orange;\n}',
          codeLanguage: 'css',
          options: [
            { id: 'a', text: 'Blue', feedback: 'Both h1 rules are equally exact, so the later one wins.' },
            { id: 'b', text: 'Green', feedback: 'The .title rule only matches elements with that class.' },
            { id: 'c', text: 'Orange' },
          ],
          correct: ['c'],
          explanation: 'Only the two h1 rules match. They tie, so the later one, orange, wins.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'You set a red text colour on a box. The paragraphs inside it turn red too. Why?',
          options: [
            { id: 'a', text: 'Text colour is inherited by the elements inside.' },
            { id: 'b', text: 'The browser copies every style to every element inside.', feedback: 'Only some values are inherited. A border would stay on the box.' },
            { id: 'c', text: 'Red always wins over other colours.', feedback: 'No colour beats another. What counts is which rule sets it.' },
          ],
          correct: ['a'],
          explanation: 'Colour and font are inherited, so the paragraphs take the box\'s colour unless a rule of their own sets one.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'A page\'s CSS file takes three seconds to arrive. What does the visitor usually see in the meantime?',
          options: [
            { id: 'a', text: 'Nothing yet: the browser waits for the CSS before it draws the page.' },
            { id: 'b', text: 'The page with no styles, which then jumps into shape.', feedback: 'Browsers wait for the CSS to avoid exactly that jump.' },
            { id: 'c', text: 'The page with the styles from the last site visited.', feedback: 'Styles from one site never apply to another.' },
          ],
          correct: ['a'],
          explanation: 'CSS holds up the first picture of the page. A slow CSS file makes the whole page slow to appear.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept',
          prompt: 'What is an element\'s computed style?',
          options: [
            { id: 'a', text: 'The final value of every style for that element, after all the rules are combined' },
            { id: 'b', text: 'The CSS file exactly as it was written', feedback: 'The file can hold many clashing rules. The computed style is the settled result.' },
            { id: 'c', text: 'The rule that was fastest to read', feedback: 'Speed plays no part. Exactness and order settle each value.' },
          ],
          correct: ['a'],
          explanation: 'After matching, settling clashes and inheriting, each style has one final value.',
        },
      ],
    },
  ],
  masteryRequires: ['cssom-match', 'cssom-check'],
};

/* ================================================================== */
/* web.rendering                                                        */
/* ================================================================== */

const rendering: Lesson = {
  estimatedMinutes: 40,
  objectives: [
    { id: 'o1', text: 'Put the four drawing steps in order: style, layout, paint, composite.' },
    { id: 'o2', text: 'Predict which steps a change makes the browser run again.' },
    { id: 'o3', text: 'Explain the 16 ms frame budget and why missing it makes pages stutter.' },
    { id: 'o4', text: 'Choose a smooth way to move things on screen.' },
  ],
  newTerms: [
    { term: 'position: relative', plain: 'A CSS setting that lets you nudge a box away from its normal place with left or top.', concept: 'positioning' },
    { term: 'CSS', plain: 'The language that says how a page looks: colours, sizes, fonts and where things go.', concept: 'html-css' },
    { term: 'pixel', plain: 'One tiny dot of colour on the screen.' },
    { term: 'layout', plain: 'Working out the size and position of every box on the page.' },
    { term: 'paint', plain: 'Filling in the pixels of each box: its text, colours, borders and pictures.' },
    { term: 'layer', plain: 'A part of the page that the browser paints on its own, like a clear sheet, so it can move without being painted again.' },
    { term: 'composite', plain: 'Stacking the painted layers in the right order to make the final picture.', concept: 'rendering-steps' },
    { term: 'frame', plain: 'One picture of the page on screen. Smooth movement needs about 60 new frames each second.' },
    { term: 'transform', plain: 'A CSS setting that moves, turns or resizes an element\'s picture, without changing the layout.' },
    { term: 'opacity', plain: 'A CSS setting for how see-through something is, from 0 (invisible) to 1 (solid).' },
    { term: 'jank', plain: 'Visible stutter, when the browser misses frames.' },
    { term: 'forced layout', plain: 'When a script asks for a size right after a change, so the browser must redo layout at once.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Drawing a cartoon',
      intro: 'Old cartoons were drawn by hand, on clear sheets stacked on top of each other. A browser makes each picture of a page in much the same way.',
      pairs: [
        { icon: '📜', everyday: 'Reading who appears in the scene, and in which costume', idea: 'Style: which CSS applies to each element' },
        { icon: '📏', everyday: 'Deciding where each character stands', idea: '[[layout|Layout]]: the size and position of every box' },
        { icon: '🎨', everyday: 'Colouring in each drawing', idea: '[[paint|Paint]]: filling in the [[pixel|pixels]]' },
        { icon: '🎞️', everyday: 'Stacking clear sheets to make one picture', idea: '[[composite|Compositing]]: stacking the [[layer|layers]]' },
        { icon: '🎬', everyday: 'Showing many drawings each second', idea: 'About 60 [[frame|frames]] a second, for smooth movement' },
      ],
      limits: 'A cartoonist draws every picture from scratch. The browser is smarter: it only redoes the steps a change needs. Sliding a clear sheet needs no new colouring at all.',
    },
    {
      kind: 'text',
      heading: 'Four steps for every picture',
      body: 'Once the [[DOM]] and the [[CSSOM]] are ready, the browser makes a picture in four steps:\n\n1. **Style**: work out the final styles of every element.\n2. **Layout**: work out where each box goes, and how big it is.\n3. **Paint**: fill in the pixels of each box.\n4. **Composite**: stack the painted layers into the final picture.',
    },
    {
      kind: 'pipeline',
      heading: 'One frame, step by step',
      intro: 'Follow one picture of a simple page through the steps.',
      stages: [
        { name: 'Style', detail: 'Match the CSS rules to each element. Every element gets its final styles.', view: 'heading  →  32px, navy\nbutton   →  blue, 120px wide' },
        { name: 'Layout', detail: 'Work out the size and position of every box. Changing one box can push the others around.', view: '┌──────────────────┐\n│ Heading          │\n│ ▭ Button         │\n└──────────────────┘' },
        { name: 'Paint', detail: 'Fill in the pixels: text, colours, borders and pictures. Each layer is painted on its own.', view: 'layer 1   ████ page and heading\nlayer 2   ▓▓▓▓ button' },
        { name: 'Composite', detail: 'Stack the layers in the right order, like clear sheets. This step is quick, and the graphics chip does most of it.', view: 'layer 2  ▓▓  on top\nlayer 1  ██  underneath\n→ one finished picture' },
        { name: 'Show the frame', detail: 'The finished frame goes to the screen. For smooth movement, this happens about 60 times a second.', view: 'frame 1 → frame 2 → frame 3 …' },
      ],
    },
    {
      kind: 'text',
      heading: 'Not every change redoes every step',
      body: 'When something changes, the browser works out the styles again. Then it runs only the steps that the change affects:\n\n- **Size or position** (width, height, margin, adding an element): layout, paint and composite all run again.\n- **Colour** (of text or a background): no box moves, so layout is skipped. Paint and composite run.\n- **[[transform]] or [[opacity]]**: usually only composite runs. The browser slides or fades a layer that is already painted.',
    },
    {
      kind: 'code',
      heading: 'Two ways to slide a panel',
      language: 'css',
      code: '/* Slow: animating left reruns layout and paint in every frame */\n.slow-panel {\n  position: relative;\n  left: 0;\n  transition: left 0.5s;\n}\n.slow-panel.open {\n  left: 300px;\n}\n\n/* Smooth: animating transform usually only reruns composite */\n.smooth-panel {\n  transition: transform 0.5s;\n}\n.smooth-panel.open {\n  transform: translateX(300px);\n}',
      caption: '`transition` tells the browser to glide to the new value instead of jumping there. `translateX(300px)` means "300 pixels to the right". When the class "open" is added, both panels glide for half a second. Only the transform one usually skips layout and paint in each frame.',
    },
    {
      kind: 'text',
      heading: 'A frame every 16 milliseconds',
      body: 'Screens usually show about 60 [[frame|frames]] a second. That leaves about 16 milliseconds for each one.\n\nIf the work for a frame takes longer, the browser misses that frame, and movement stutters. This stutter is called [[jank]].',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Asking for a size right after changing one',
      body: 'A script changes a box\'s width, then asks how tall the box is now. To answer, the browser must run layout at once, instead of once per frame.\n\nDo that for many boxes, one after another, and layout runs many times. This is called [[forced layout]]. Read all the sizes first, then make all the changes.',
    },
    {
      kind: 'trace',
      heading: 'Counting the forced layouts',
      intro: 'A model of a script that changes a size, reads a size, and does both again. Layout only has to run when a read comes after a change.',
      code: `const actions = ["change", "read", "change", "read"];
let upToDate = true;
let layouts = 0;
for (const action of actions) {
  if (action === "change") {
    upToDate = false;
  } else if (!upToDate) {
    layouts++;
    upToDate = true;
  }
}
console.log("Forced layouts: " + layouts);`,
      steps: [
        { line: 1, say: 'Four actions, mixed: change, read, change, read.', vars: {} },
        { line: 3, say: 'At the start, the layout is up to date. Nothing has been forced yet.', vars: { upToDate: 'true', layouts: '0' } },
        { line: 6, say: 'A change. The old sizes may be wrong now. Nobody has asked for them, so the browser can wait.', vars: { action: '"change"', upToDate: 'false', layouts: '0' } },
        { line: 8, say: 'A read. The script wants a size that is out of date. Layout must run at once.', vars: { action: '"read"', upToDate: 'true', layouts: '1' } },
        { line: 6, say: 'Another change. The sizes are out of date again.', vars: { action: '"change"', upToDate: 'false', layouts: '1' } },
        { line: 8, say: 'Another read, so layout runs a second time.', vars: { action: '"read"', upToDate: 'true', layouts: '2' } },
        { line: 12, say: 'Two forced layouts. With both reads first, there would be none. Layout would then run once, for the next frame.', vars: { layouts: '2' }, out: 'Forced layouts: 2' },
      ],
    },
    {
      kind: 'summary',
      points: [
        'Each picture goes through style, layout, paint and composite.',
        'A size change reruns layout, paint and composite. A colour change skips layout.',
        'transform and opacity changes usually only need composite, so they are the smoothest to animate.',
        'At 60 frames a second, each frame has about 16 ms. Missing it causes jank.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Animating width or left to move something across the screen.', why: 'Every frame then reruns layout and paint, which may not fit in 16 ms.', fix: 'Move it with transform instead. Usually only composite runs, so it stays smooth.' },
    { mistake: 'Thinking every change costs the same.', why: 'A size change can move many other boxes. A transform change only moves one layer.', fix: 'Know which step each change starts from. Use the cheaper ones for animations.' },
    { mistake: 'Changing sizes and reading them back, one element at a time.', why: 'Each read after a change forces a fresh layout, so the browser lays out the page many times.', fix: 'Read all the sizes you need first. Then make all the changes together.' },
  ],
  realWorld: [
    'The Performance panel in DevTools shows each frame. It marks slow layout and paint work so you can find it.',
    'Menus that slide in smoothly on phones are usually moved with transform, not by changing their position.',
    'A page that stutters while scrolling is often redoing layout or paint in every frame.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'steps-again',
      title: 'How Much Work Is This Change?',
      brief: 'Three small functions that model what you know about the browser\'s drawing steps.',
      difficulty: 2,
      xp: 80,
      hints: [
        'stepsFor: `if (change === "size") { return ["layout", "paint", "composite"]; }`. The other kinds need fewer steps.',
        'isSmooth is one comparison: `return workMs <= 16;`.',
        'readsFirst: use `filter` or a loop to collect the reads first. Then go through the list again and add the changes.',
      ],
      starterCode: `// 1. stepsFor(change): a list of the steps that run again, in order.
//    change is "size", "colour", "transform" or "opacity".
//    Style always runs, so leave it out. The other steps are
//    "layout", "paint" and "composite".
function stepsFor(change) {
  // your code here
}

// 2. isSmooth(workMs): true if the work fits into one frame.
//    A frame has 16 milliseconds.
function isSmooth(workMs) {
  // your code here
}

// 3. readsFirst(actions): a new list with the same actions in a better order:
//    first every "read", then every "change".
function readsFirst(actions) {
  // your code here
}

console.log(stepsFor("colour"));
console.log(isSmooth(40));
console.log(readsFirst(["change", "read", "change", "read"]));
`,
      tests: [
        givesBack('t1', 'stepsFor("size")', ['layout', 'paint', 'composite']),
        givesBack('t2', 'stepsFor("colour")', ['paint', 'composite']),
        givesBack('t3', 'stepsFor("transform")', ['composite']),
        givesBack('t4', 'stepsFor("opacity")', ['composite']),
        givesBack('t5', 'isSmooth(10)', true),
        givesBack('t6', 'isSmooth(40)', false),
        givesBack('t7', 'readsFirst(["change", "read", "change", "read"])', ['read', 'read', 'change', 'change'], 'readsFirst puts both reads before both changes'),
      ],
      solution: `function stepsFor(change) {
  if (change === "size") {
    return ["layout", "paint", "composite"];
  }
  if (change === "colour") {
    return ["paint", "composite"];
  }
  return ["composite"];
}

function isSmooth(workMs) {
  return workMs <= 16;
}

function readsFirst(actions) {
  const ordered = actions.filter((a) => a === "read");
  for (const a of actions) {
    if (a === "change") {
      ordered.push(a);
    }
  }
  return ordered;
}

console.log(stepsFor("colour"));
console.log(isSmooth(40));
console.log(readsFirst(["change", "read", "change", "read"]));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'match',
      id: 'rendering-match',
      title: 'What Runs Again?',
      brief: 'Drop each change on the steps the browser has to run again after it.',
      difficulty: 3,
      xp: 110,
      hints: ['Does any box change size or move? Then layout must run.', 'If only the pixels change colour, layout is skipped.', 'transform and opacity only move or fade a layer that is already painted.'],
      targets: [
        { id: 'all', label: 'Layout, paint and composite', detail: 'Sizes or positions change' },
        { id: 'paint', label: 'Paint and composite', detail: 'Only the pixels change' },
        { id: 'composite', label: 'Composite only', detail: 'A painted layer moves or fades' },
      ],
      cards: [
        { id: 'c1', label: 'Make a box wider', targetId: 'all', wrongFeedback: 'A wider box can push other boxes around, so layout must run.' },
        { id: 'c2', label: 'Add a new paragraph to the page', targetId: 'all', wrongFeedback: 'A new paragraph takes up space and moves what comes after it.' },
        { id: 'c3', label: 'Make a heading\'s text bigger', targetId: 'all', wrongFeedback: 'Bigger text makes the heading\'s box bigger, so layout must run.' },
        { id: 'c4', label: 'Change the text colour', targetId: 'paint', wrongFeedback: 'Nothing moves, but the pixels of the text change, so they must be painted again.' },
        { id: 'c5', label: 'Change a button\'s background colour', targetId: 'paint', wrongFeedback: 'The button stays the same size. Only its pixels change.' },
        { id: 'c6', label: 'Slide a menu in with transform', targetId: 'composite', wrongFeedback: 'transform moves the menu\'s painted layer. No sizes or pixels change.' },
        { id: 'c7', label: 'Fade a picture out with opacity', targetId: 'composite', wrongFeedback: 'opacity fades a layer that is already painted.' },
        { id: 'c8', label: 'Make the browser window narrower', targetId: 'all', wrongFeedback: 'A narrower window changes how wide the boxes can be, so layout must run.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'rendering-check',
      title: 'Smooth or Stuttering?',
      brief: 'Predict the work each change causes, and pick the smooth way to animate.',
      difficulty: 3,
      xp: 110,
      passThreshold: 0.8,
      hints: ['Layout comes before paint, and paint before composite.', '1000 ms shared between 60 frames is about 16 ms each.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'concept',
          prompt: 'In what order does the browser make a picture?',
          options: [
            { id: 'a', text: 'Style → layout → paint → composite' },
            { id: 'b', text: 'Paint → layout → style → composite', feedback: 'Paint needs to know where every box is, so layout must come first.' },
            { id: 'c', text: 'Layout → style → composite → paint', feedback: 'A box\'s size depends on its styles, so style comes first.' },
          ],
          correct: ['a'],
          explanation: 'Styles decide sizes, sizes decide where the pixels go, and the painted layers are then stacked.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'A menu slides in by changing its left value in every frame. On slow laptops it stutters. What is the best fix?',
          options: [
            { id: 'a', text: 'Move it with transform, so usually only composite runs each frame' },
            { id: 'b', text: 'Change its colour as it slides', feedback: 'That adds paint work. It does not remove any.' },
            { id: 'c', text: 'Make the menu smaller', feedback: 'A smaller box still needs layout and paint in every frame.' },
          ],
          correct: ['a'],
          explanation: 'Changing left reruns layout and paint each frame. transform only moves an already painted layer.',
        },
        {
          id: 'q3', type: 'choice', style: 'concept',
          prompt: 'At 60 frames a second, roughly how long does the browser have for each frame?',
          options: [
            { id: 'a', text: 'About 16 ms' },
            { id: 'b', text: 'About 1 second', feedback: 'One second has to hold all 60 frames.' },
            { id: 'c', text: 'About 60 ms', feedback: '60 is the number of frames. 1000 ms shared by 60 frames is about 16 ms.' },
          ],
          correct: ['a'],
          explanation: 'One second is 1000 ms. Shared between 60 frames, that is about 16 ms each.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'Only a button\'s background colour changes. Which steps run again?',
          options: [
            { id: 'a', text: 'Paint and composite. Layout is skipped.' },
            { id: 'b', text: 'Layout, paint and composite', feedback: 'No box changed size or place, so layout can be skipped.' },
            { id: 'c', text: 'Composite only', feedback: 'The button\'s pixels change colour, so they must be painted again.' },
          ],
          correct: ['a'],
          explanation: 'A colour change alters pixels but moves nothing. Paint and composite are enough.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'A script makes 100 boxes taller, one by one. After each change it reads that box\'s new height. Why is this slow?',
          options: [
            { id: 'a', text: 'Each read forces a fresh layout, so layout runs about 100 times instead of once.' },
            { id: 'b', text: 'Reading a height is always slow.', feedback: 'Reading is quick when the layout is already up to date. The change just before it is the problem.' },
            { id: 'c', text: 'The browser paints each box 100 times.', feedback: 'The extra work is layout, forced by each read straight after a change.' },
          ],
          correct: ['a'],
          explanation: 'This is forced layout. Read all the heights first, then make all the changes, and layout runs once.',
        },
      ],
    },
  ],
  masteryRequires: ['rendering-match', 'rendering-check'],
};

/** How the Web Works lessons, keyed by topic id. */
export const webBrowserLessons: Record<TopicId, Lesson> = {
  'web.how-browsers-work': howBrowsersWork,
  'web.dom': dom,
  'web.cssom': cssom,
  'web.rendering': rendering,
};
