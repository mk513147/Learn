import type { Lesson, TopicId } from '../types';
import { check, fail } from './proj-kit';

/**
 * HTML, CSS & Frontend Fundamentals: fe.dom-manipulation, fe.events.
 *
 * Written for complete beginners (docs/product/content-style-guide.md).
 * `npm test` checks every string for forward references and long sentences,
 * and runs every page lab's script checks; `npm run check:page-labs` proves
 * each page lab in a real browser.
 *
 * Traces run as plain JavaScript without a page, so they never touch
 * `document`. The page itself is shown with pipelines, sequences and labs.
 */

/* ================================================================== */
/* fe.dom-manipulation                                                  */
/* ================================================================== */

const domManipulation: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Find elements on the page with querySelector, querySelectorAll and getElementById.' },
    { id: 'o2', text: 'Change an element\'s text, classes, attributes and styles from JavaScript.' },
    { id: 'o3', text: 'Create new elements, add them to the page and remove them.' },
    { id: 'o4', text: 'Explain why querySelector can give back null, and fix the error that follows.' },
  ],
  newTerms: [
    { term: 'document', plain: 'The object JavaScript uses to reach the page. `document.querySelector(...)` asks it to find an element.' },
    { term: 'querySelector', plain: 'Finds the first element that matches a CSS selector, such as `"#title"`. Gives back null when nothing matches.', concept: 'dom-api' },
    { term: 'querySelectorAll', plain: 'Finds every element that matches a CSS selector, as a list you can loop over.', concept: 'dom-api' },
    { term: 'textContent', plain: 'The text inside an element. Setting it replaces that text, and never turns it into tags.', concept: 'dom-api' },
    { term: 'classList', plain: 'The classes of an element, with methods to add, remove and toggle them.', concept: 'dom-api' },
    { term: 'attribute', plain: 'A named setting in an HTML tag, such as `href` in `<a href="/help">`.' },
    { term: 'null', plain: 'A value that means "nothing here". You get it when a search finds no element.' },
    { term: 'defer', plain: 'A word in a script tag: run this script only when the whole page has been read.' },
    { term: 'method', plain: 'A function that belongs to an object, called with a dot: `list.push(4)`.' },
    { term: 'element', plain: 'One part of the page, such as a heading or a list item. In JavaScript, each element is an object.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Your script is a stagehand',
      intro: 'A play is running on stage. A stagehand works behind the scenes, changing things while the audience watches. Your script does the same to a page.',
      pairs: [
        { icon: '🎭', everyday: 'The stage, with everything the audience can see', idea: 'The page, and the DOM tree behind it' },
        { icon: '🔦', everyday: 'Pointing a torch at one prop to find it', idea: '[[querySelector]]: find an element with a CSS selector' },
        { icon: '🎨', everyday: 'Painting new words on a sign', idea: 'Setting [[textContent]] to change an element\'s text' },
        { icon: '👗', everyday: 'Swapping an actor\'s costume', idea: 'Adding or removing a class with [[classList]]' },
        { icon: '🔨', everyday: 'Building a new prop and carrying it on stage', idea: '`createElement`, then `append` to put it on the page' },
      ],
      limits: 'A stagehand changes things by hand, one at a time. Your script does it in a blink. And a prop you build stays backstage until you put it on the stage: a new element is invisible until you append it.',
    },
    {
      kind: 'text',
      heading: 'The page is a tree of objects',
      body: 'The browser builds the DOM from the HTML. JavaScript sees each [[element]] in that tree as an object, with properties you can read and change.\n\nThe way in is [[document]]. You ask it to find an element, then change the element\'s properties. The browser notices and draws the page again.',
    },
    {
      kind: 'code',
      heading: 'Connecting a script to a page',
      language: 'html',
      code: '<head>\n  <title>My list</title>\n  <script src="app.js" defer></script>\n</head>\n<body>\n  <h1 id="title">Shopping list</h1>\n</body>',
      caption: '`src` names the file with your JavaScript. [[defer]] is important: without it, this script would run before the heading exists, and could not find it. In the labs here, the script is connected for you.',
    },
    {
      kind: 'steps',
      heading: 'One line, piece by piece: document.querySelector("#title").textContent = "Hi";',
      steps: [
        { title: 'document', detail: 'Start at the page.' },
        { title: '.querySelector("#title")', detail: 'Find the first [[element]] that fits this CSS selector. The selector is text, so it needs quotes.' },
        { title: '.textContent', detail: 'Pick one property of that element: the text inside it.' },
        { title: '= "Hi";', detail: 'Give the property a new value, as with any object. The page shows it at once.' },
      ],
    },
    {
      kind: 'code',
      heading: 'Find, then change',
      language: 'js',
      code: '// Find the first element that matches the selector\nconst title = document.querySelector("#title");\n\n// Change its text: the page updates at once\ntitle.textContent = "My shopping list";\n\n// Add a class, so the CSS for .big applies to it\ntitle.classList.add("big");',
      caption: '[[querySelector]] takes the same selectors as CSS: `"#title"` for an id, `".note"` for a class, `"li"` for a tag.',
    },
    {
      kind: 'trace',
      heading: 'An element is an object',
      intro: 'This plain object stands in for an `<h1>` element. Changing a real element works the same way: you set a property.',
      code: '// A plain object standing in for an <h1> element\nconst heading = { textContent: "Loading…", className: "" };\nconsole.log(heading.textContent);\nheading.textContent = "My list";\nheading.className = "big";\nconsole.log(heading.textContent, heading.className);',
      steps: [
        { line: 2, say: 'An object with two properties, like a heading that says "Loading…" and has no class yet.', vars: { heading: '{ textContent: "Loading…", className: "" }' } },
        { line: 3, say: 'Read the text property and print it.', vars: { heading: '{ textContent: "Loading…", className: "" }' }, out: 'Loading…' },
        { line: 4, say: 'Give the text property a new value. On a real page, the heading would now show "My list".', vars: { heading: '{ textContent: "My list", className: "" }' } },
        { line: 5, say: 'Set the class. On a real page, the CSS for `.big` would now apply to it.', vars: { heading: '{ textContent: "My list", className: "big" }' } },
        { line: 6, say: 'Print both properties.', vars: { heading: '{ textContent: "My list", className: "big" }' }, out: 'My list big' },
      ],
    },
    {
      kind: 'pipeline',
      heading: 'From one line of script to new pixels',
      intro: 'Step through what happens when a script adds an item to a list.',
      stages: [
        { name: 'The page loads', detail: 'The browser builds the tree from the HTML. The list is empty.', view: 'body\n├─ h1  "Shopping list"\n└─ ul#list  (empty)' },
        { name: 'Find the list', detail: '`document.querySelector("#list")` walks the tree and gives back the `<ul>` element.', view: 'list  →  ul#list' },
        { name: 'Make an item', detail: '`document.createElement("li")` makes a new element. It exists, but it is not on the page yet.', view: 'item  →  li  (not on the page)' },
        { name: 'Give it text', detail: 'Setting `item.textContent = "Milk"` puts the text inside the new element.', view: 'item  →  li  "Milk"' },
        { name: 'Add it to the page', detail: '`list.append(item)` puts the item inside the list. Now it is part of the tree.', view: 'body\n├─ h1  "Shopping list"\n└─ ul#list\n   └─ li  "Milk"' },
        { name: 'The browser redraws', detail: 'The browser sees that the tree changed. It works out the new sizes and draws the page again.', view: 'Shopping list\n • Milk' },
      ],
    },
    {
      kind: 'code',
      heading: 'Many elements at once',
      language: 'js',
      code: 'const items = ["Milk", "Bread", "Apples"];\nconst list = document.querySelector("#list");\n\n// Build one <li> for each item\nfor (const item of items) {\n  const li = document.createElement("li");\n  li.textContent = item;\n  list.append(li);\n}\n\n// querySelectorAll finds every match, as a list\nconst all = document.querySelectorAll("#list li");\nconsole.log(all.length); // 3',
      caption: '[[querySelectorAll]] gives back a list, so loop over it to change each element. `li.remove()` takes an element off the page again.',
    },
    {
      kind: 'text',
      heading: 'Classes: change the look',
      body: 'Let CSS decide how things look, and let JavaScript only switch a class on or off. Every element has a [[classList]] for that:\n\n- `el.classList.add("done")` puts the class on.\n- `el.classList.remove("done")` takes it off.\n- `el.classList.toggle("done")` switches it: on becomes off, and off becomes on.\n- `el.classList.contains("done")` tells you whether it is there: true or false.\n\nHere `el` stands for any element you found. The class name has no dot, because this is not a selector.',
    },
    {
      kind: 'preview',
      heading: 'What one class can do',
      intro: 'The same list, before and after a script adds a class to its first item.',
      html: '<ul>\n  <li class="task">Water the plants</li>\n  <li>Call Sam</li>\n</ul>',
      css: 'body { font-family: system-ui, sans-serif; margin: 12px 16px; }\nli { padding: 4px 0; }',
      variants: [
        { label: 'without the class', css: '', note: 'The first item looks like every other item.' },
        { label: 'with the class', css: '.task { text-decoration: line-through; color: #868e96; }', note: 'Now the CSS rule for that class applies: grey, with a line through it. The script changed one word, and the CSS did the rest.' },
      ],
    },
    {
      kind: 'code',
      heading: 'Attributes and single styles',
      language: 'js',
      code: '// The HTML: <a id="help" href="/old" data-id="42">Help</a>\nconst link = document.querySelector("#help");\n\nlink.setAttribute("href", "/help");      // now it leads to /help\nconsole.log(link.getAttribute("href"));  // /help\n\nlink.style.color = "red";                // one style, on this element only\nconsole.log(link.dataset.id);            // 42, from data-id',
      caption: 'An [[attribute]] is a setting in the tag. Attributes that start with `data-` are your own notes on an element, and `dataset` reads them as text. For more than one style, use a class instead.',
    },
    {
      kind: 'code',
      heading: 'Taking elements away',
      language: 'js',
      code: '// Take one element off the page\ndocument.querySelector("#old-note").remove();\n\n// Take every finished item off the page\nfor (const item of document.querySelectorAll("li.done")) {\n  item.remove();\n}',
      caption: '`remove()` needs nothing between its brackets: the element before the dot is the one that goes.',
    },
    {
      kind: 'text',
      heading: 'Another way to find by id',
      body: 'You will also see `document.getElementById("title")`. It does the same as `document.querySelector("#title")`. Notice that there is no `#`: it only looks for ids, so it needs no sign for that.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'textContent is safe; innerHTML reads tags',
      body: '`el.innerHTML = "<b>Hi</b>"` turns the text into real tags. That is handy for your own markup. But never use it with text someone typed: a stranger could slip their own script into your page. For text, always use `textContent`.\n\nThere is one everyday use that is safe: `list.innerHTML = ""` empties a list.',
    },
    {
      kind: 'text',
      heading: 'Why "Cannot set properties of null"?',
      body: 'When nothing fits the selector, [[querySelector]] gives back [[null]]. That line does not complain. The **next** use fails, because nothing has no properties:\n\n- "Cannot set properties of null (setting \'textContent\')": you tried to change it.\n- "Cannot read properties of null (reading \'append\')": you tried to use something of it.\n\nBoth messages mean: an element was not found. So look at the selector, not at the line that stopped.',
    },
    {
      kind: 'steps',
      heading: 'Finding the cause in three checks',
      steps: [
        { title: 'Is the sign right?', detail: '`#` for an id, `.` for a class, no sign for a tag.' },
        { title: 'Is the name the same?', detail: 'Compare it with the HTML letter by letter. Capital letters count: `#Title` does not find `id="title"`.' },
        { title: 'Was the element there already?', detail: 'A script without `defer` in the head runs too early. An element that your script makes must be on the page first.' },
      ],
    },
    {
      kind: 'code',
      heading: 'When an element may be missing',
      language: 'js',
      code: 'const banner = document.querySelector("#sale-banner");\n\n// Only some pages have a banner\nif (banner) {\n  banner.textContent = "Sale ends today!";\n}',
      caption: '`null` counts as false in an `if`, and an element counts as true. So the script skips pages that have no banner. If the element must always be there, repair the selector instead.',
    },
    {
      kind: 'summary',
      points: [
        'JavaScript reaches the page through document. Each element is an object with properties.',
        'querySelector finds the first match for a CSS selector; querySelectorAll finds them all.',
        'Change the text with textContent, the look with classList, and settings in the tag with setAttribute.',
        'createElement makes a new element; append puts it on the page; remove takes it off.',
        'querySelector gives back null when nothing matches, so check the selector first.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Writing `document.querySelector("title")` when you mean the element with id title.', why: 'Without `#`, the selector looks for a `<title>` tag. It finds the wrong element, or null.', fix: 'Use `#` for an id and `.` for a class, exactly as in CSS: `"#title"`, `".note"`.' },
    { mistake: 'Making an element with createElement and wondering why it never shows.', why: 'A new element is not part of the page until you put it there.', fix: 'Add it with `append` (or `prepend`) on the element it should sit inside.' },
    { mistake: 'Changing the list from querySelectorAll as if it were one element: `items.textContent = "x"`.', why: 'querySelectorAll gives back a list. A list has no textContent of its own, so nothing on the page changes.', fix: 'Loop over the list and change each element, or use querySelector when you only want one.' },
    { mistake: 'Putting text that people typed into innerHTML.', why: 'innerHTML turns text into tags. Someone could type tags that run their own script on your page.', fix: 'Use textContent for any text that did not come from you.' },
  ],
  realWorld: [
    'A "3 items in your basket" label updates when a script changes its textContent.',
    'Dark mode switches often work by adding one class to the body: CSS does the rest.',
    'Search results, chat messages and notifications are new elements a script builds and appends.',
  ],
  activities: [
    {
      kind: 'page',
      id: 'first-page-changes',
      title: 'Your First Changes',
      brief: 'Four small jobs in the JavaScript, one or two lines each. Each job finds an element and changes it. Watch the preview.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1 is already done. Copy its shape: find the element, then change one thing. Job 5 is almost the same line.',
        'Job 2: `document.querySelector("#offer").classList.add("loud");`. There is no dot in front of loud.',
        'Job 3: `document.querySelector("#map").setAttribute("href", "/map");`.',
        'Job 4: `document.querySelector("#old").remove();`.',
      ],
      starter: {
        html: '<h1 id="name">Shop</h1>\n<p id="offer">Fresh bread every morning</p>\n<a id="map" href="/nowhere">How to find us</a>\n<p id="old">Closed for the summer</p>\n<p id="hours">Loading…</p>\n',
        css: 'body { font-family: system-ui, sans-serif; margin: 16px; }\n.loud { background: #ffe066; font-weight: bold; padding: 8px; }\n',
        js: '// 1. Done for you: the heading gets a new text.\ndocument.querySelector("#name").textContent = "Mill Bakery";\n\n// 2. Give the element with the id "offer" the class "loud".\n\n// 3. Set the attribute href of the link (id "map") to "/map".\n\n// 4. The shop is open again. Remove the element with the id "old".\n\n// 5. Change the text of the element with the id "hours"\n//    to "Open from 7 to 18".\n',
      },
      solution: {
        html: '<h1 id="name">Shop</h1>\n<p id="offer">Fresh bread every morning</p>\n<a id="map" href="/nowhere">How to find us</a>\n<p id="old">Closed for the summer</p>\n<p id="hours">Loading…</p>\n',
        css: 'body { font-family: system-ui, sans-serif; margin: 16px; }\n.loud { background: #ffe066; font-weight: bold; padding: 8px; }\n',
        js: 'document.querySelector("#name").textContent = "Mill Bakery";\n\ndocument.querySelector("#offer").classList.add("loud");\n\ndocument.querySelector("#map").setAttribute("href", "/map");\n\ndocument.querySelector("#old").remove();\n\ndocument.querySelector("#hours").textContent = "Open from 7 to 18";\n',
      },
      tests: [
        check('name', 'The heading says "Mill Bakery"', `const got = $t.text("#name"); ${fail('got !== "Mill Bakery"', '"The heading says: " + (got || "nothing")')}`),
        check('offer', 'The offer has the class "loud"', `const got = $t.attr("#offer", "class"); ${fail('got !== "loud"', 'got ? "Its class is now: " + got : "It has no class yet."')}`),
        check('map', 'The link leads to /map', `const got = $t.attr("#map", "href"); ${fail('got !== "/map"', '"The link leads to: " + got')}`),
        check('old', 'The note about the summer is gone', fail('$t.q("#old")', '"The note is still on the page."')),
        check('hours', 'The last line says "Open from 7 to 18"', `const got = $t.text("#hours"); ${fail('got !== "Open from 7 to 18"', '"It says: " + (got || "nothing")')}`),
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'page',
      id: 'build-shopping-list',
      title: 'Build the Shopping List',
      brief: 'The page has an empty list. Use JavaScript to fill it from the array, mark the first item and write a summary.',
      difficulty: 2,
      xp: 150,
      hints: [
        'Find the heading with `document.querySelector("#title")`, then set its `textContent`.',
        'Inside a `for (const item of items)` loop: `const li = document.createElement("li");`, set `li.textContent = item;`, then `list.append(li);`.',
        'The first item is `document.querySelector("#list li")`. Add the class with `.classList.add("first")`. The summary text is `items.length + " items"`.',
      ],
      starter: {
        html: '<h1 id="title">Shopping list</h1>\n<p id="summary">Loading…</p>\n<ul id="list"></ul>\n',
        css: 'body { font-family: system-ui, sans-serif; margin: 16px; }\n.first { font-weight: bold; color: #c2255c; }\n',
        js: 'const items = ["Milk", "Bread", "Apples"];\n\n// 1. Change the heading (#title) to say "My shopping list".\n\n// 2. For each item, create an <li> with the item as its text,\n//    and append it to the list (#list).\n\n// 3. Give the first <li> the class "first".\n\n// 4. Make #summary say "3 items", using the length of the array.\n',
      },
      solution: {
        html: '<h1 id="title">Shopping list</h1>\n<p id="summary">Loading…</p>\n<ul id="list"></ul>\n',
        css: 'body { font-family: system-ui, sans-serif; margin: 16px; }\n.first { font-weight: bold; color: #c2255c; }\n',
        js: 'const items = ["Milk", "Bread", "Apples"];\n\n// 1. Change the heading\ndocument.querySelector("#title").textContent = "My shopping list";\n\n// 2. One <li> for each item\nconst list = document.querySelector("#list");\nfor (const item of items) {\n  const li = document.createElement("li");\n  li.textContent = item;\n  list.append(li);\n}\n\n// 3. Mark the first item\ndocument.querySelector("#list li").classList.add("first");\n\n// 4. The summary\ndocument.querySelector("#summary").textContent = items.length + " items";\n',
      },
      tests: [
        check('title', 'The heading says "My shopping list"', `const got = $t.text("#title"); ${fail('got !== "My shopping list"', '"The heading says: " + (got || "nothing")')}`),
        check('items', 'The list holds Milk, Bread and Apples, in that order', `const got = $t.all("#list > li").map((li) => li.textContent).join(", "); ${fail('got !== "Milk, Bread, Apples"', 'got ? "The list holds: " + got : "The list is still empty."')}`),
        check('first', 'Only the first item has the class "first"', `const n = $t.count("#list li.first"); ${fail('n !== 1', '"Items with the class first: " + n')} ${fail('!$t.q("#list li").classList.contains("first")', '"The class is on another item, not on the first one."')}`),
        check('summary', 'The summary says "3 items"', `const got = $t.text("#summary"); ${fail('got !== "3 items"', '"The summary says: " + (got || "nothing")')}`),
        check('length', 'The summary is built from items.length, so it stays right if the array changes', fail('!/items\\.length/.test($t.js)', '"The script does not use items.length yet."')),
        { id: 'bold', description: 'The browser draws the first item in bold', render: { check: 'style', selector: '#list li:first-child', property: 'font-weight', equals: '700' } },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'page',
      id: 'fix-empty-scores',
      title: 'Fix the Empty Scoreboard',
      brief: 'This page should list three scores and the best one, but it stays empty. Read the error under the preview, then fix the two broken selectors.',
      difficulty: 2,
      xp: 120,
      hints: [
        'The error says it cannot read a property of null. That means a querySelector found nothing.',
        'Look at the HTML. Is `scores` an id or a class? An id needs `#` in the selector.',
        '`"best"` looks for a `<best>` tag. The paragraph has the id best, so the selector is `"#best"`.',
      ],
      starter: {
        html: '<h1>Scores</h1>\n<ul id="scores"></ul>\n<p id="best"></p>\n',
        js: 'const scores = [12, 30, 18];\n\nconst list = document.querySelector(".scores");\nfor (const s of scores) {\n  const li = document.createElement("li");\n  li.textContent = s;\n  list.append(li);\n}\n\nlet best = 0;\nfor (const s of scores) {\n  if (s > best) {\n    best = s;\n  }\n}\ndocument.querySelector("best").textContent = "Best: " + best;\n',
      },
      solution: {
        html: '<h1>Scores</h1>\n<ul id="scores"></ul>\n<p id="best"></p>\n',
        js: 'const scores = [12, 30, 18];\n\nconst list = document.querySelector("#scores");\nfor (const s of scores) {\n  const li = document.createElement("li");\n  li.textContent = s;\n  list.append(li);\n}\n\nlet best = 0;\nfor (const s of scores) {\n  if (s > best) {\n    best = s;\n  }\n}\ndocument.querySelector("#best").textContent = "Best: " + best;\n',
      },
      tests: [
        check('list', 'The list shows 12, 30 and 18', `const got = $t.all("#scores li").map((li) => li.textContent).join(", "); ${fail('got !== "12, 30, 18"', 'got ? "The list shows: " + got : "The list is still empty."')}`),
        check('best', 'The paragraph says "Best: 30"', `const got = $t.text("#best"); ${fail('got !== "Best: 30"', '"The paragraph says: " + (got || "nothing")')}`),
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'dom-check',
      title: 'Reading Page Scripts',
      brief: 'Read each script and say what it does to the page.',
      difficulty: 2,
      xp: 110,
      passThreshold: 0.8,
      hints: ['querySelector gives back the first match, or null.', 'textContent never turns text into tags.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'The page has three `<li>` items. What does this line give back?',
          code: 'document.querySelector("li")',
          options: [
            { id: 'a', text: 'The first <li> on the page' },
            { id: 'b', text: 'A list of all three items', feedback: 'That is what querySelectorAll does. querySelector stops at the first match.' },
            { id: 'c', text: 'The last <li> on the page', feedback: 'It searches from the top of the page and stops at the first match.' },
          ],
          correct: ['a'],
          explanation: 'querySelector gives back the first element that matches, reading the page from top to bottom.',
        },
        {
          id: 'q2', type: 'choice', style: 'predict-output',
          prompt: 'What does the paragraph show after this line?',
          code: 'document.querySelector("p").textContent = "<b>Hi</b>";',
          options: [
            { id: 'a', text: 'Hi, in bold', feedback: 'That is what innerHTML would do. textContent never makes tags.' },
            { id: 'b', text: 'The text <b>Hi</b>, angle brackets and all' },
            { id: 'c', text: 'Nothing: the line stops with an error', feedback: 'Setting textContent to any text is fine.' },
          ],
          correct: ['b'],
          explanation: 'textContent puts the characters on the page exactly as written. That is why it is safe for text people type.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'This script stops with "Cannot set properties of null". The HTML has `<h1 id="title">`. What is wrong?',
          code: 'document.querySelector(".title").textContent = "Hello";',
          options: [
            { id: 'a', text: 'The selector looks for a class, but title is an id: use "#title"' },
            { id: 'b', text: 'textContent cannot be changed on headings', feedback: 'Any element\'s text can be changed. The problem is that nothing was found.' },
            { id: 'c', text: 'The script needs to create the heading first', feedback: 'The heading exists. The selector just does not match it.' },
          ],
          correct: ['a'],
          explanation: 'No element has the class title, so querySelector gives back null. Changing a property of null stops the script.',
        },
        {
          id: 'q4', type: 'choice', style: 'predict-output',
          prompt: 'The button starts with no classes. Which classes does it have after these lines?',
          code: 'const b = document.querySelector("button");\nb.classList.toggle("on");\nb.classList.toggle("on");\nb.classList.add("big");',
          options: [
            { id: 'a', text: 'on and big', feedback: 'The second toggle takes "on" away again.' },
            { id: 'b', text: 'big' },
            { id: 'c', text: 'on', feedback: 'Toggle twice and you are back where you started. Then "big" is added.' },
          ],
          correct: ['b'],
          explanation: 'toggle adds a class that is missing and removes one that is there. Two toggles cancel out.',
        },
        {
          id: 'q5', type: 'choice', style: 'code-reading',
          prompt: 'Why does no new item appear on the page?',
          code: 'const li = document.createElement("li");\nli.textContent = "Eggs";',
          options: [
            { id: 'a', text: 'The item was never added to the page with append' },
            { id: 'b', text: 'createElement only works for div elements', feedback: 'It can make any element, including li.' },
            { id: 'c', text: 'textContent must be set before createElement', feedback: 'The order is right. The item just never joined the page.' },
          ],
          correct: ['a'],
          explanation: 'A new element waits off the page until you append it to an element that is on the page.',
        },
        {
          id: 'q6', type: 'fill', style: 'fill-gap',
          prompt: 'Fill the gap so the line finds every element with the class note.',
          code: 'const notes = document.____(".note");',
          accept: ['querySelectorAll'],
          explanation: 'querySelectorAll gives back every match as a list; querySelector would give only the first.',
        },
      ],
    },
  ],
  masteryRequires: ['build-shopping-list', 'fix-empty-scores', 'dom-check'],
};

/* ================================================================== */
/* fe.events                                                            */
/* ================================================================== */

const events: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Run code when something happens on the page, with addEventListener.' },
    { id: 'o2', text: 'Use the event object: its target, and the key that was pressed.' },
    { id: 'o3', text: 'Explain how an event bubbles up the tree, and stop it when needed.' },
    { id: 'o4', text: 'Handle clicks on many items with one listener on their parent.' },
    { id: 'o5', text: 'Stop the browser\'s default action, such as following a link, with preventDefault.' },
  ],
  newTerms: [
    { term: 'event', plain: 'The browser\'s message that something happened: a click, a key press, typing in a box.', concept: 'events' },
    { term: 'listener', plain: 'A function you give the browser to run each time a certain event happens on an element.', concept: 'events' },
    { term: 'event object', plain: 'The object the browser passes to your listener. It says what happened, such as which element was clicked.', concept: 'events' },
    { term: 'value', plain: 'The property of a text box that holds what is typed in it: `input.value`.' },
    { term: 'target', plain: 'The element where the event really happened, such as the exact item that was clicked.' },
    { term: 'bubbling', plain: 'After an event happens on an element, it travels up to the element\'s parent, then its parent, all the way to the top.', concept: 'events' },
    { term: 'delegation', plain: 'One listener on a parent that handles events for all its children, even ones added later.', concept: 'events' },
    { term: 'default action', plain: 'What the browser does by itself after an event, such as opening a link when it is clicked.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Events are like a doorbell',
      intro: 'Nobody stands at the door all day. You go about your business, and the doorbell tells you when someone arrives. Pages work the same way.',
      pairs: [
        { icon: '🔔', everyday: 'Someone presses the doorbell', idea: 'An [[event]]: a click, a key press, some typing' },
        { icon: '👂', everyday: 'Whoever listens for the bell and goes to the door', idea: 'A [[listener]]: your function, run when the event happens' },
        { icon: '🏠', everyday: 'The bell is heard in the hall, then the whole house', idea: '[[bubbling|Bubbling]]: the event travels from the element up to its parents' },
        { icon: '🛎️', everyday: 'One receptionist greets visitors for every office', idea: '[[delegation|Delegation]]: one listener on a parent handles all its children' },
        { icon: '🚪', everyday: 'The door would swing open by itself, unless you hold it', idea: 'The [[default action]], which preventDefault holds back' },
      ],
      limits: 'A doorbell rings once and everyone hears it at the same moment. An event visits the elements one after another, in a fixed order, and any listener can stop it on the way.',
    },
    {
      kind: 'code',
      heading: 'First: a function without its brackets',
      language: 'js',
      code: 'function greet() {\n  console.log("Hello!");\n}\n\ngreet();               // brackets: run it now\nconst later = greet;   // no brackets: only hand it over\nlater();               // now it runs',
      caption: 'A function is a value, like a number or a text. Without brackets, nothing runs: you pass the function on. That is what you do when you give a function to the browser.',
    },
    {
      kind: 'text',
      heading: 'Listen, then wait',
      body: 'Most scripts do not run once and finish. They set up [[listener|listeners]], then wait.\n\n`button.addEventListener("click", fn)` tells the browser: each time this button is clicked, run `fn`. Your function gets an [[event object]] that says what happened.',
    },
    {
      kind: 'code',
      heading: 'A counter button',
      language: 'js',
      code: 'const button = document.querySelector("#like");\nlet likes = 0;\n\n// Run this function on every click of the button\nbutton.addEventListener("click", () => {\n  likes = likes + 1;\n  button.textContent = likes + " likes";\n});',
      caption: 'The arrow function is not run now. The browser keeps it and runs it on each click. Pass the function itself, never `fn()`: that runs it straight away.',
    },
    {
      kind: 'trace',
      heading: 'A function kept for later',
      intro: 'This small script copies what the browser does with a listener: it keeps the function, and calls it only when the moment comes.',
      code: 'const waiting = [];\nfunction listen(fn) {\n  waiting.push(fn);\n}\nlisten(() => console.log("Ding dong!"));\nconsole.log("Nobody has rung yet");\n// Now someone rings the bell:\nfor (const fn of waiting) {\n  fn();\n}',
      steps: [
        { line: 1, say: 'An empty array to keep the functions in, like the browser\'s own list of listeners.', vars: { waiting: '[]' } },
        { line: 2, say: 'Learn the function `listen`. It only stores the function it is given.', vars: { waiting: '[]' } },
        { line: 5, say: 'Hand `listen` an arrow function. It is stored, **not** run: nothing is printed.', vars: { waiting: '[ [Function (anonymous)] ]' } },
        { line: 6, say: 'The script carries on. This line prints first.', vars: { waiting: '[ [Function (anonymous)] ]' }, out: 'Nobody has rung yet' },
        { line: 8, say: 'Now the "event" happens. Go through every stored function.', vars: { waiting: '[ [Function (anonymous)] ]', fn: '[Function (anonymous)]' } },
        { line: 9, say: 'Call it. Only now does the stored function run.', vars: { waiting: '[ [Function (anonymous)] ]', fn: '[Function (anonymous)]' }, out: 'Ding dong!' },
      ],
    },
    {
      kind: 'text',
      heading: 'Events you will use often',
      body: '- `"click"`: somebody clicks the element, or presses Enter on a button.\n- `"input"`: the text in a box changes, with every letter.\n- `"change"`: somebody has finished with a box and moves on, or picks from a list.\n- `"keydown"`: a key goes down.\n\nWhat was typed is in the [[value]] of the box. It is always text, even if it looks like a number. An empty box has the value `""`. You can set it too: `box.value = ""` empties the box.',
    },
    {
      kind: 'code',
      heading: 'Follow what somebody types',
      language: 'js',
      code: '// The HTML: <input id="city">  <p id="echo"></p>\nconst box = document.querySelector("#city");\nconst echo = document.querySelector("#echo");\n\nbox.addEventListener("input", () => {\n  echo.textContent = "You typed: " + box.value;\n});',
      caption: 'Type L, e, e, d, s, and the listener runs five times. The text below the box follows along.',
    },
    {
      kind: 'code',
      heading: 'Ask the event what happened',
      language: 'js',
      code: 'box.addEventListener("keydown", (event) => {\n  if (event.key === "Enter") {\n    echo.textContent = "Searching for " + box.value;\n  }\n});',
      caption: 'The browser hands your listener the [[event object]], and you choose its name here: `event`. `event.key` is the name of the key, such as "a", "Enter" or "Escape". `event.target` is the element it happened on.',
    },
    {
      kind: 'sequence',
      heading: 'The journey of one click',
      intro: 'You click a button inside a list item, inside a list. Step through the order in which listeners get their turn.',
      lanes: [
        { id: 'doc', label: 'document', icon: '📄', sub: 'the whole page' },
        { id: 'ul', label: 'ul', icon: '📋', sub: 'the list' },
        { id: 'li', label: 'li', icon: '📌', sub: 'one item' },
        { id: 'btn', label: 'button', icon: '🔘', sub: 'the target' },
      ],
      steps: [
        { from: 'doc', to: 'ul', label: 'capture ↓', note: 'First the event travels down from the top. Only listeners that ask for this early turn run now. Most do not.' },
        { from: 'ul', to: 'li', label: 'capture ↓', note: 'It keeps going down, toward the element that was clicked.' },
        { from: 'li', to: 'btn', label: 'capture ↓', note: 'It reaches the button: the event\'s [[target]].' },
        { from: 'btn', label: 'at the target', note: 'The button\'s own listeners run. Here, the like counter goes up.', tone: 'good' },
        { from: 'btn', to: 'li', label: 'bubble ↑', note: 'Now the event [[bubbling|bubbles]] back up. The list item\'s listeners run, with `event.target` still the button.' },
        { from: 'li', to: 'ul', label: 'bubble ↑', note: 'The list\'s listeners run. This is where one listener can handle clicks on every item.' },
        { from: 'ul', to: 'doc', label: 'bubble ↑', note: 'Finally the document\'s listeners run. Any listener on the way could have called `event.stopPropagation()` to end the trip.' },
      ],
    },
    {
      kind: 'text',
      heading: 'One listener for a whole list',
      body: 'Because events bubble, you can put one listener on the `<ul>` instead of one on every `<li>`. Inside it, `event.target` is the element that was really clicked.\n\nThis is called [[delegation]]. It even works for items you add later, because they sit inside the same list.',
    },
    {
      kind: 'code',
      heading: 'Delegation in action',
      language: 'js',
      code: 'const list = document.querySelector("#tasks");\n\nlist.addEventListener("click", (event) => {\n  // closest finds the <li> that holds whatever was clicked\n  const item = event.target.closest("li");\n  if (item) {\n    item.classList.toggle("done");\n  }\n});',
      caption: '`event.target` might be a `<strong>` inside the item. `closest("li")` climbs up to the item itself. If there is no `<li>` on the way up, it gives back null, so the `if` skips it. That happens when somebody clicks between two items.',
    },
    {
      kind: 'text',
      heading: 'Stopping the browser\'s own action',
      body: 'Some events come with a [[default action]]. Clicking a link opens its page. A key press types a letter.\n\nCall `event.preventDefault()` in your listener to stop that action. The event still reaches your other listeners; only the browser\'s own action is skipped.',
    },
    {
      kind: 'code',
      heading: 'A link that stays on the page',
      language: 'js',
      code: '// The HTML: <a href="/more" id="more">Show more</a>\nconst more = document.querySelector("#more");\n\nmore.addEventListener("click", (event) => {\n  event.preventDefault();          // do not open /more\n  more.textContent = "Here is more!";\n});',
      caption: 'Without the first line of the listener, the browser would leave this page, and nobody would see the new text.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Pass the function, do not call it',
      body: '`button.addEventListener("click", save())` runs `save` straight away, once, and hands the browser its result. Write `button.addEventListener("click", save)`, with no brackets after `save`.',
    },
    {
      kind: 'summary',
      points: [
        'addEventListener("click", fn) asks the browser to run fn each time the event happens.',
        'Your listener gets an event object: event.target is the element where it happened.',
        'Events bubble from the target up through every parent. stopPropagation ends the trip.',
        'Delegation: one listener on a parent handles all its children, even new ones.',
        'preventDefault stops the browser\'s own action, such as following a link.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Writing `addEventListener("click", save())` with brackets.', why: 'The brackets call save at once. The browser is handed its result, not the function.', fix: 'Pass the function itself: `addEventListener("click", save)`, or wrap it: `() => save(1)`.' },
    { mistake: 'Adding a listener to each item in a loop, then wondering why new items do not respond.', why: 'Items added later never got a listener of their own.', fix: 'Put one listener on the parent list and use `event.target.closest("li")`.' },
    { mistake: 'Using `event.target` when the item has other elements inside it.', why: 'The target is the innermost element clicked, such as a `<strong>`, not the item.', fix: 'Climb to the element you want with `event.target.closest("li")`.' },
    { mistake: 'Calling stopPropagation when you meant preventDefault.', why: 'stopPropagation stops the event reaching parents. The link still opens.', fix: 'Use `event.preventDefault()` to stop the browser\'s own action.' },
  ],
  realWorld: [
    'Every button, menu and slider on the web works by listening for events.',
    'Long lists, such as an inbox, use one listener on the list instead of thousands on the rows.',
    'Single-page apps call preventDefault on link clicks, then change the page themselves without loading a new one.',
  ],
  activities: [
    {
      kind: 'page',
      id: 'first-listeners',
      title: 'Your First Listeners',
      brief: 'Make two buttons and a text box react. The elements are found for you, and the first listener is finished. Try everything in the preview.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Every job has the same shape as job 1: `element.addEventListener("name of the event", () => { ... });`.',
        'Job 2: inside the listener, write `count = count + 1;` and then `plusButton.textContent = count;`.',
        'Job 3: `box.addEventListener("input", () => { ... });`. Inside it: `hello.textContent = "Hello, " + box.value;`.',
      ],
      starter: {
        html: '<button id="lamp" type="button">Switch on</button>\n<button id="plus" type="button">0</button>\n<p>Your name: <input id="name"></p>\n<p id="hello">Hello!</p>\n',
        css: 'body { font-family: system-ui, sans-serif; margin: 16px; }\n.on { background: #ffe066; }\n',
        js: 'const lampButton = document.querySelector("#lamp");\nconst plusButton = document.querySelector("#plus");\nconst box = document.querySelector("#name");\nconst hello = document.querySelector("#hello");\n\n// 1. Done for you: a click switches the class "on".\nlampButton.addEventListener("click", () => {\n  lampButton.classList.toggle("on");\n});\n\n// 2. Each click on plusButton adds 1 to count,\n//    and shows the new number on the button.\nlet count = 0;\n\n// 3. While somebody types in the box ("input"),\n//    show "Hello, " and the name in the paragraph hello.\n',
      },
      solution: {
        html: '<button id="lamp" type="button">Switch on</button>\n<button id="plus" type="button">0</button>\n<p>Your name: <input id="name"></p>\n<p id="hello">Hello!</p>\n',
        css: 'body { font-family: system-ui, sans-serif; margin: 16px; }\n.on { background: #ffe066; }\n',
        js: 'const lampButton = document.querySelector("#lamp");\nconst plusButton = document.querySelector("#plus");\nconst box = document.querySelector("#name");\nconst hello = document.querySelector("#hello");\n\nlampButton.addEventListener("click", () => {\n  lampButton.classList.toggle("on");\n});\n\nlet count = 0;\nplusButton.addEventListener("click", () => {\n  count = count + 1;\n  plusButton.textContent = count;\n});\n\nbox.addEventListener("input", () => {\n  hello.textContent = "Hello, " + box.value;\n});\n',
      },
      tests: [
        check('lamp', 'A click on the lamp button switches its class "on"', `const before = $t.q("#lamp").classList.contains("on"); $t.click("#lamp"); ${fail('$t.q("#lamp").classList.contains("on") === before', '"A click did not change the class on."')}`),
        check('plus', 'A click on the second button makes its number 1 bigger', `const before = Number($t.text("#plus")); $t.click("#plus"); const got = $t.text("#plus"); ${fail('Number(got) !== before + 1', '"It showed " + before + ". After one click it shows " + (got || "nothing") + "."')}`),
        check('twice', 'Two more clicks make it 2 bigger', `const before = Number($t.text("#plus")); $t.click("#plus"); $t.click("#plus"); const got = $t.text("#plus"); ${fail('Number(got) !== before + 2', '"It showed " + before + ". After two clicks it shows " + (got || "nothing") + "."')}`),
        check('hello', 'Typing Ada in the box shows "Hello, Ada"', `$t.type("#name", "Ada"); const got = $t.text("#hello"); ${fail('got !== "Hello, Ada"', '"After typing Ada, the paragraph says: " + (got || "nothing")')}`),
        check('follow', 'The greeting follows when the name changes', `$t.type("#name", "Grace"); const got = $t.text("#hello"); ${fail('got !== "Hello, Grace"', '"After typing Grace, the paragraph says: " + (got || "nothing")')}`),
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'page',
      id: 'task-list-events',
      title: 'Make the Task List Respond',
      brief: 'Wire up the task list: the Add button adds what was typed, and clicking a task crosses it out. Try it in the preview as you go.',
      difficulty: 3,
      xp: 170,
      hints: [
        'Listen for clicks on the button: `addButton.addEventListener("click", () => { ... })`. Read the box with `input.value`.',
        'Only add when `input.value !== ""`. Make an `<li>`, set its textContent, append it to the list, then set `input.value = ""`.',
        'Put one listener on the `<ul>`. Inside it: `const item = event.target.closest("li"); if (item) { item.classList.toggle("done"); }`.',
      ],
      starter: {
        html: '<h1>Today</h1>\n<input id="new-task" placeholder="New task">\n<button id="add" type="button">Add</button>\n<ul id="tasks">\n  <li>Water the plants</li>\n  <li>Call Sam</li>\n</ul>\n',
        css: 'body { font-family: system-ui, sans-serif; margin: 16px; }\nli { cursor: pointer; padding: 4px 0; }\n.done { text-decoration: line-through; color: #868e96; }\n',
        js: 'const input = document.querySelector("#new-task");\nconst addButton = document.querySelector("#add");\nconst list = document.querySelector("#tasks");\n\n// 1. When Add is clicked: if the box is not empty, add an <li>\n//    with its text to the end of the list, then empty the box.\n\n// 2. With ONE listener on the list: clicking a task\n//    toggles the class "done" on that <li>.\n',
      },
      solution: {
        html: '<h1>Today</h1>\n<input id="new-task" placeholder="New task">\n<button id="add" type="button">Add</button>\n<ul id="tasks">\n  <li>Water the plants</li>\n  <li>Call Sam</li>\n</ul>\n',
        css: 'body { font-family: system-ui, sans-serif; margin: 16px; }\nli { cursor: pointer; padding: 4px 0; }\n.done { text-decoration: line-through; color: #868e96; }\n',
        js: 'const input = document.querySelector("#new-task");\nconst addButton = document.querySelector("#add");\nconst list = document.querySelector("#tasks");\n\n// 1. Add a task\naddButton.addEventListener("click", () => {\n  if (input.value !== "") {\n    const li = document.createElement("li");\n    li.textContent = input.value;\n    list.append(li);\n    input.value = "";\n  }\n});\n\n// 2. One listener for every task, even new ones\nlist.addEventListener("click", (event) => {\n  const item = event.target.closest("li");\n  if (item) {\n    item.classList.toggle("done");\n  }\n});\n',
      },
      tests: [
        check('add', 'Clicking Add puts the typed task at the end of the list', `$t.type("#new-task", "Buy bread"); $t.click("#add"); const last = $t.all("#tasks > li").slice(-1)[0]; ${fail('!last || last.textContent !== "Buy bread"', '"After adding Buy bread, the last task is: " + (last ? last.textContent : "nothing")')}`),
        check('clear', 'The box is empty again after adding', `$t.type("#new-task", "Read a book"); $t.click("#add"); const got = $t.q("#new-task").value; ${fail('got !== ""', '"The box still holds: " + got')}`),
        check('empty', 'Clicking Add with an empty box adds nothing', `const before = $t.count("#tasks > li"); $t.type("#new-task", ""); $t.click("#add"); ${fail('$t.count("#tasks > li") !== before', '"A click on Add with an empty box added an empty task."')}`),
        check('toggle', 'Clicking a task crosses it out (adds the class "done")', `const li = $t.q("#tasks > li"); li.classList.remove("done"); $t.click(li); ${fail('!li.classList.contains("done")', '"The clicked task did not get the class done."')}`),
        check('untoggle', 'Clicking it again takes the class away', `const li = $t.q("#tasks > li"); li.classList.remove("done"); $t.click(li); ${fail('!li.classList.contains("done")', '"The first click did not add the class done."')} $t.click(li); ${fail('li.classList.contains("done")', '"After the second click, the class done is still there."')}`),
        check('later', 'Tasks added later can be crossed out too', `const before = $t.count("#tasks > li"); $t.type("#new-task", "Late task"); $t.click("#add"); ${fail('$t.count("#tasks > li") === before', '"Add did not add a task, so there is nothing new to click."')} const last = $t.all("#tasks > li").slice(-1)[0]; $t.click(last); ${fail('!last.classList.contains("done")', '"The new task did not get the class done. Is the listener on the list?"')}`),
        check('one', 'Only the clicked task changes', `const items = $t.all("#tasks > li"); items.forEach((li) => li.classList.remove("done")); $t.click(items[1]); ${fail('!items[1].classList.contains("done")', '"The clicked task did not get the class done."')} ${fail('items[0].classList.contains("done")', '"Another task was crossed out too."')}`),
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'page',
      id: 'fix-list-clicks',
      title: 'Fix the Clicks',
      brief: 'Two bugs: clicking a bold word in a task does not cross the task out, and "Clear done" makes the browser try to leave the page. Fix both.',
      difficulty: 3,
      xp: 140,
      hints: [
        'Click the bold word in the preview. `event.target` is the `<strong>`, so the class lands on it instead of the `<li>`.',
        'Use `event.target.closest("li")` to reach the task itself.',
        'A link click opens its address unless you call `event.preventDefault()` in its listener.',
      ],
      starter: {
        html: '<ul id="tasks">\n  <li><strong>Buy</strong> milk</li>\n  <li><strong>Fix</strong> the bike</li>\n  <li><strong>Post</strong> the letter</li>\n</ul>\n<a href="/cleared" id="clear">Clear done</a>\n',
        css: 'body { font-family: system-ui, sans-serif; margin: 16px; }\nli { cursor: pointer; padding: 4px 0; }\n.done { text-decoration: line-through; color: #868e96; }\n',
        js: 'const list = document.querySelector("#tasks");\nconst clear = document.querySelector("#clear");\n\nlist.addEventListener("click", (event) => {\n  event.target.classList.toggle("done");\n});\n\nclear.addEventListener("click", (event) => {\n  for (const li of document.querySelectorAll("#tasks li.done")) {\n    li.remove();\n  }\n});\n',
      },
      solution: {
        html: '<ul id="tasks">\n  <li><strong>Buy</strong> milk</li>\n  <li><strong>Fix</strong> the bike</li>\n  <li><strong>Post</strong> the letter</li>\n</ul>\n<a href="/cleared" id="clear">Clear done</a>\n',
        css: 'body { font-family: system-ui, sans-serif; margin: 16px; }\nli { cursor: pointer; padding: 4px 0; }\n.done { text-decoration: line-through; color: #868e96; }\n',
        js: 'const list = document.querySelector("#tasks");\nconst clear = document.querySelector("#clear");\n\nlist.addEventListener("click", (event) => {\n  const item = event.target.closest("li");\n  if (item) {\n    item.classList.toggle("done");\n  }\n});\n\nclear.addEventListener("click", (event) => {\n  event.preventDefault();\n  for (const li of document.querySelectorAll("#tasks li.done")) {\n    li.remove();\n  }\n});\n',
      },
      tests: [
        check('bold', 'Clicking the bold word crosses out its whole task', `const word = $t.q("#tasks li strong"); const li = $t.q("#tasks li"); $t.click(word); ${fail('word.classList.contains("done")', '"Only the bold word got the class done, not the whole task."')} ${fail('!li.classList.contains("done")', '"The task did not get the class done."')}`),
        check('text', 'Clicking the plain text of a task still works', `const li = $t.all("#tasks li")[1]; $t.click(li); ${fail('!li.classList.contains("done")', '"The task did not get the class done."')}`),
        check('stay', 'Clear done keeps the browser on this page', `const before = $t.notices.length; $t.click("#clear"); ${fail('$t.notices.length !== before', '"The browser wanted to open the address of the link."')}`),
        check('cleared', 'Clear done removes the crossed-out tasks and keeps the rest', `for (const name of ["One", "Two"]) { const li = document.createElement("li"); li.textContent = name; $t.q("#tasks").append(li); } const all = $t.all("#tasks li"); all.forEach((li) => li.classList.remove("done")); const last = all[all.length - 1]; $t.click(last); $t.click("#clear"); ${fail('last.parentNode', '"The crossed-out task is still in the list."')} ${fail('$t.count("#tasks li") !== all.length - 1', '"Tasks that were not crossed out are gone too."')}`),
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'events-check',
      title: 'Follow the Event',
      brief: 'Predict which listeners run, in what order, and what the browser does next.',
      difficulty: 3,
      xp: 120,
      passThreshold: 0.8,
      hints: ['Events go down to the target, then bubble back up.', 'stopPropagation stops the trip; preventDefault stops the browser\'s own action.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'predict-output',
          prompt: 'The button sits inside the body. What is printed when you click the button?',
          code: 'document.body.addEventListener("click", () => console.log("body"));\nbutton.addEventListener("click", () => console.log("button"));',
          options: [
            { id: 'a', text: 'button, then body' },
            { id: 'b', text: 'body, then button', feedback: 'Normal listeners run as the event bubbles up: the button first, its parents after.' },
            { id: 'c', text: 'button only', feedback: 'The click bubbles up to the body, so its listener runs too.' },
          ],
          correct: ['a'],
          explanation: 'The target\'s listeners run first. Then the event bubbles up, and the body\'s listener runs.',
        },
        {
          id: 'q2', type: 'choice', style: 'predict-output',
          prompt: 'Now the button\'s listener calls stopPropagation. What is printed when you click the button?',
          code: 'document.body.addEventListener("click", () => console.log("body"));\nbutton.addEventListener("click", (event) => {\n  event.stopPropagation();\n  console.log("button");\n});',
          options: [
            { id: 'a', text: 'button, then body', feedback: 'stopPropagation ends the trip, so the event never reaches the body.' },
            { id: 'b', text: 'button' },
            { id: 'c', text: 'Nothing', feedback: 'The button\'s own listener still runs to the end.' },
          ],
          correct: ['b'],
          explanation: 'The button\'s listener finishes, but the event stops bubbling, so the body never hears it.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'A script puts a listener on each `<li>` when the page loads. Items added later do not respond to clicks. What is the best fix?',
          options: [
            { id: 'a', text: 'One listener on the `<ul>`, using event.target.closest("li")' },
            { id: 'b', text: 'Reload the page after adding each item', feedback: 'That wipes out everything the person did. One listener on the list handles new items for free.' },
            { id: 'c', text: 'Use stopPropagation on each item', feedback: 'That stops events, it does not add listeners. New items still have none.' },
          ],
          correct: ['a'],
          explanation: 'With delegation, clicks on any item bubble up to the list\'s one listener, including items added later.',
        },
        {
          id: 'q4', type: 'choice', style: 'code-reading',
          prompt: 'The list holds `<li><strong>Buy</strong> milk</li>`. You click the word Buy. What is event.target?',
          code: '// tagName is the name of the tag, in capital letters\nlist.addEventListener("click", (event) => {\n  console.log(event.target.tagName);\n});',
          options: [
            { id: 'a', text: 'UL', feedback: 'That is where the listener is. The target is where the click really happened.' },
            { id: 'b', text: 'LI', feedback: 'The click landed on something inside the item.' },
            { id: 'c', text: 'STRONG' },
          ],
          correct: ['c'],
          explanation: 'event.target is the innermost element clicked: the `<strong>`. Use closest("li") to reach the item.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'A "Delete" link should remove an item but stay on the page. Instead the browser opens the link\'s address. What is missing from its listener?',
          options: [
            { id: 'a', text: 'event.preventDefault()' },
            { id: 'b', text: 'event.stopPropagation()', feedback: 'That stops parents hearing the click. The browser still follows the link.' },
            { id: 'c', text: 'A second listener on the link', feedback: 'More listeners do not stop the browser\'s own action.' },
          ],
          correct: ['a'],
          explanation: 'Following a link is the default action of a click on it. preventDefault stops it.',
        },
        {
          id: 'q6', type: 'choice', style: 'code-reading',
          prompt: 'Why does "Saved!" print once when the page loads, and never on a click?',
          code: 'function save() {\n  console.log("Saved!");\n}\nbutton.addEventListener("click", save());',
          options: [
            { id: 'a', text: 'save() runs at once; the browser gets its result, not the function' },
            { id: 'b', text: 'Buttons cannot have click listeners', feedback: 'They can. The problem is the brackets after save.' },
            { id: 'c', text: 'console.log does not work inside listeners', feedback: 'It does. The function was simply never handed to the browser.' },
          ],
          correct: ['a'],
          explanation: 'Write `addEventListener("click", save)` to hand over the function itself.',
        },
      ],
    },
  ],
  masteryRequires: ['task-list-events', 'fix-list-clicks', 'events-check'],
};

export const feDomLessons: Record<TopicId, Lesson> = {
  'fe.dom-manipulation': domManipulation,
  'fe.events': events,
};
