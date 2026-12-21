import type { Lesson, TopicId } from '../types';

/**
 * HTML, CSS & Frontend Fundamentals: fe.html-structure.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). This
 * topic has no prerequisites, so it uses no JavaScript and no words from other
 * modules. `npm test` checks every string for forward references and long
 * sentences, and runs every page lab's script checks; `npm run check:page-labs`
 * proves each page lab in a real browser.
 */

/* ================================================================== */
/* fe.html-structure                                                    */
/* ================================================================== */

const htmlStructure: Lesson = {
  estimatedMinutes: 30,
  objectives: [
    { id: 'o1', text: 'Write an element with a start tag, its content and an end tag.' },
    { id: 'o2', text: 'Add attributes, such as the address of a link and the alt text of a picture.' },
    { id: 'o3', text: 'Put elements inside each other correctly, and draw the tree they make.' },
    { id: 'o4', text: 'Build a small page with a heading, a paragraph, a list, a link and a picture.' },
  ],
  newTerms: [
    { term: 'HTML', plain: 'The language web pages are written in. Tags such as `<h1>` and `<p>` mark the parts of a page.', concept: 'html-css' },
    { term: 'CSS', plain: 'A second language that says how the parts look: colours, sizes, spacing. You meet it properly in the next topics.', concept: 'html-css' },
    { term: 'tag', plain: 'A name in angle brackets, such as `<p>`. A start tag opens a part of the page; an end tag, such as `</p>`, closes it.' },
    { term: 'element', plain: 'One part of the page: a start tag, what is inside it, and the end tag.' },
    { term: 'attribute', plain: 'Extra information written inside a start tag, as name="value". For example, `href` says where a link goes.' },
    { term: 'nesting', plain: 'Putting one element inside another. The inner one must close before the outer one does.' },
    { term: 'empty element', plain: 'An element that has no content and no end tag, such as `<img>` (a picture) or `<br>` (a line break).' },
    { term: 'alt text', plain: 'Words that describe a picture. They are shown when the picture cannot load, and read aloud for people who cannot see it.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'HTML is like packing labelled boxes',
      intro: 'Imagine moving house. You pack things into boxes and write on each box what is inside. A web page is packed the same way.',
      pairs: [
        { icon: '📦', everyday: 'A box with something in it', idea: 'An [[element]]: one part of the page, such as a heading' },
        { icon: '🏷️', everyday: 'The label on the box: "Books"', idea: 'The [[tag]] that names the element: `<h1>`, `<p>`, `<li>`' },
        { icon: '📝', everyday: 'A sticky note: "Fragile, this side up"', idea: 'An [[attribute]]: extra detail, such as where a link goes' },
        { icon: '🎁', everyday: 'A small box packed inside a big box', idea: '[[nesting|Nesting]]: list items inside a list' },
        { icon: '📋', everyday: 'The packing list for the whole move', idea: 'The [[HTML]] file: every box, in order' },
      ],
      limits: 'Real boxes can be opened in any order. In HTML, the inner box must always be closed before the outer one. And the labels never say how big or what colour a box is: that is the job of CSS.',
    },
    {
      kind: 'text',
      heading: 'What HTML is',
      body: 'A web page is a plain text file written in [[HTML]]. The text is marked with [[tag|tags]] that say what each part is: a heading, a paragraph, a list.\n\nThe browser reads the file from top to bottom. It draws each part with a sensible look of its own: headings big and bold, list items with bullets.',
    },
    {
      kind: 'code',
      heading: 'One element, piece by piece',
      language: 'html',
      code: '<p class="intro">Welcome to my page!</p>',
      caption: '`<p>` is the start tag and `</p>` is the end tag: the same name with a slash. Between them is the content. `class="intro"` is an attribute: a name, an equals sign and a value in quotes.',
    },
    {
      kind: 'preview',
      heading: 'A first page, drawn live',
      intro: 'This little page is drawn by your browser, right here. Choose "Show the boxes" to see the box around every element.',
      html: '<h1>My Plants</h1>\n<p>I look after three plants.</p>\n<ul>\n  <li>A cactus</li>\n  <li>A fern</li>\n  <li>A tiny lemon tree</li>\n</ul>\n<p>Read more on <a href="https://example.com">my blog</a>.</p>',
      css: 'body { font-family: system-ui, sans-serif; margin: 12px 16px; }',
      variants: [
        { label: 'As drawn', css: '', note: 'Each tag gets a sensible look: the `<h1>` heading is big and bold, and each `<li>` list item has a bullet.' },
        { label: 'Show the boxes', css: 'body * { outline: 2px dashed #d6336c; outline-offset: 2px; }', note: 'Every element is a box. The three `<li>` boxes sit inside the `<ul>` box, and the link sits inside its paragraph.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Elements inside elements',
      body: 'Elements can hold other elements. A list `<ul>` holds list items `<li>`. A paragraph can hold a link `<a>`.\n\nThis is called [[nesting]]. Indenting the inner lines makes it easy to see what sits inside what. The browser does not need the spaces, but people do.',
    },
    {
      kind: 'pipeline',
      heading: 'From tags to a tree',
      intro: 'Step through how the browser turns the plant page into a tree of boxes inside boxes.',
      stages: [
        { name: 'The page', detail: 'Every page starts with one box for the whole document, called `html`. The visible part goes in its `body`.', view: 'html\n└─ body' },
        { name: 'The heading', detail: 'The browser reads `<h1>My Plants</h1>`. It adds a heading box to the body, with the text inside it.', view: 'html\n└─ body\n   └─ h1  "My Plants"' },
        { name: 'A paragraph', detail: 'Next comes a `<p>`. It sits beside the heading, not inside it, because the heading was closed first.', view: 'html\n└─ body\n   ├─ h1  "My Plants"\n   └─ p   "I look after…"' },
        { name: 'A list', detail: 'The `<ul>` opens a list box. Each `<li>` goes inside the list, because the list is still open.', view: 'html\n└─ body\n   ├─ h1\n   ├─ p\n   └─ ul\n      ├─ li  "A cactus"\n      ├─ li  "A fern"\n      └─ li  "A tiny lemon…"' },
        { name: 'A link', detail: 'The last `<p>` holds some text and an `<a>` link. The link is a box inside the paragraph box.', view: '   └─ p\n      ├─ "Read more on "\n      └─ a  "my blog"' },
      ],
    },
    {
      kind: 'text',
      heading: 'Attributes add detail',
      body: 'An [[attribute]] goes inside the start tag. It looks like `name="value"`.\n\n- A link needs `href`, the address it goes to.\n- A picture needs `src`, the file to show, and `alt`, words that describe it.\n- Almost any element can take a `class`, a name for a group of elements.',
    },
    {
      kind: 'code',
      heading: 'A link and a picture',
      language: 'html',
      code: '<!-- A link: the text between the tags is what you click -->\n<a href="https://example.com">Visit my blog</a>\n\n<!-- A picture: an empty element, so no end tag -->\n<img src="fern.jpg" alt="A green fern in a blue pot">',
      caption: '`<img>` is an [[empty element]]: it holds no text, so it has no end tag. Its [[alt text]] is shown if the picture cannot load, and read aloud for people who cannot see it.',
    },
    {
      kind: 'text',
      heading: 'The skeleton of every page',
      body: 'A complete page always has the same outer boxes:\n\n- `<!DOCTYPE html>` tells the browser this is a modern page.\n- `<html lang="en">` holds everything, and says which language the page is in.\n- `<head>` holds facts about the page, such as its `<title>`, which appears on the browser tab.\n- `<body>` holds everything you see on the page.',
    },
    {
      kind: 'code',
      heading: 'A complete page',
      language: 'html',
      code: '<!DOCTYPE html>\n<html lang="en">\n  <head>\n    <title>My Plants</title>\n  </head>\n  <body>\n    <h1>My Plants</h1>\n    <p>I look after three plants.</p>\n  </body>\n</html>',
      caption: 'The title shows on the browser tab, not on the page. Everything in the body shows on the page.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Close the inner box first',
      body: '`<p><strong>Hello</p></strong>` is wrong: the paragraph closes while the bold text is still open. Write `<p><strong>Hello</strong></p>`. Close tags in the opposite order to the one you opened them in.',
    },
    {
      kind: 'summary',
      points: [
        'HTML marks the parts of a page with tags: a start tag, the content, then an end tag.',
        'Attributes go in the start tag as name="value", such as a link\'s href and a picture\'s alt.',
        'Elements sit inside other elements, making a tree. Close the inner one first.',
        'Every page has the same skeleton: html, then head (facts about the page) and body (what you see).',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Forgetting the end tag, as in `<p>Hello` with no `</p>`.', why: 'Some tags close themselves when the next block starts, but many do not. The rest of the page can end up inside the open element.', fix: 'Write the end tag as soon as you write the start tag, then fill in the content between them.' },
    { mistake: 'Closing tags in the wrong order: `<b><i>Hi</b></i>`.', why: 'The inner element must close before the outer one. The browser has to guess what you meant, and it may guess differently from you.', fix: 'Close in the reverse order: `<b><i>Hi</i></b>`. Indenting helps you see the order.' },
    { mistake: 'Leaving out alt text, or writing alt="image".', why: 'People who cannot see the picture hear only its alt text. "image" tells them nothing.', fix: 'Describe what the picture shows in a few words: alt="A green fern in a blue pot".' },
    { mistake: 'Putting page content in the `<head>`.', why: 'The head is for facts about the page, such as its title. The browser does not show its content on the page.', fix: 'Put everything that should appear on the page inside `<body>`.' },
  ],
  realWorld: [
    'Every website you visit, however fancy, arrives as an HTML file first. Press Ctrl+U in a browser to see a page\'s HTML.',
    'Search sites such as Google read the headings and links of a page to work out what it is about.',
    'Email newsletters are written in HTML too, which is why they can have headings, pictures and links.',
  ],
  activities: [
    {
      kind: 'match',
      id: 'tags-match',
      title: 'Name That Tag',
      brief: 'Drag each tag onto the part of the page it marks.',
      difficulty: 1,
      xp: 80,
      hints: ['`h` stands for heading, `p` for paragraph and `a` for anchor, an old word for a link.', '`ul` is an unordered list, a list with bullets. `li` is one item in a list.'],
      targets: [
        { id: 'heading', label: 'The main heading of the page' },
        { id: 'para', label: 'A paragraph of text' },
        { id: 'list', label: 'A list with bullet points' },
        { id: 'item', label: 'One item in a list' },
        { id: 'link', label: 'A link to another page' },
        { id: 'picture', label: 'A picture' },
      ],
      cards: [
        { id: 'c-h1', label: '<h1>', targetId: 'heading', wrongFeedback: '`<h1>` is the biggest heading: h for heading, 1 for the most important.' },
        { id: 'c-p', label: '<p>', targetId: 'para', wrongFeedback: '`<p>` is short for paragraph.' },
        { id: 'c-ul', label: '<ul>', targetId: 'list', wrongFeedback: '`<ul>` is an unordered list: the whole list, with bullets.' },
        { id: 'c-li', label: '<li>', targetId: 'item', wrongFeedback: '`<li>` is one list item, inside a list.' },
        { id: 'c-a', label: '<a>', targetId: 'link', wrongFeedback: '`<a>` makes a link. Its href attribute says where it goes.' },
        { id: 'c-img', label: '<img>', targetId: 'picture', wrongFeedback: '`<img>` shows a picture. It is an empty element, with no end tag.' },
      ],
    },
    {
      kind: 'page',
      id: 'about-me-page',
      title: 'Build an About Me Page',
      brief: 'Fill in the page: a main heading, a paragraph, a list of three things, a link and a picture with alt text. Watch the preview as you type.',
      difficulty: 2,
      xp: 140,
      hints: [
        'A heading looks like `<h1>Sam Lee</h1>`. A paragraph looks like `<p>I like hiking.</p>`.',
        'A list is a `<ul>` with `<li>` items inside it: `<ul><li>Tea</li><li>Maps</li><li>Cats</li></ul>`.',
        'A link is `<a href="https://example.com">My blog</a>`. A picture is `<img src="me.jpg" alt="Me on a hill">`. The preview cannot load picture files, so it shows the alt text in their place.',
      ],
      starter: {
        html: '<!DOCTYPE html>\n<html lang="en">\n  <head>\n    <title>About me</title>\n  </head>\n  <body>\n    <!-- 1. A main heading (h1) with your name -->\n\n    <!-- 2. A paragraph (p) about you -->\n\n    <!-- 3. A list (ul) of three things you like (li) -->\n\n    <!-- 4. A link (a) to a site you like, with an href -->\n\n    <!-- 5. A picture (img) with alt text that describes it -->\n\n  </body>\n</html>\n',
      },
      solution: {
        html: '<!DOCTYPE html>\n<html lang="en">\n  <head>\n    <title>About me</title>\n  </head>\n  <body>\n    <h1>Sam Lee</h1>\n    <p>I build bird boxes and walk in the hills.</p>\n    <ul>\n      <li>Strong tea</li>\n      <li>Old maps</li>\n      <li>Sleepy cats</li>\n    </ul>\n    <p>My favourite site is <a href="https://example.com">Example</a>.</p>\n    <img src="me.jpg" alt="Sam smiling on a windy hilltop">\n  </body>\n</html>\n',
      },
      tests: [
        { id: 'h1', description: 'There is exactly one main heading (h1), with some text in it', assert: '$t.count("h1") === 1 && $t.text("h1") !== ""' },
        { id: 'p', description: 'A paragraph (p) comes after the heading', assert: '$t.count("h1 ~ p") >= 1 && $t.text("h1 ~ p") !== ""' },
        { id: 'list', description: 'A list (ul) holds at least three items (li)', assert: '$t.count("ul > li") >= 3 && $t.all("ul > li").every((li) => li.textContent.trim() !== "")' },
        { id: 'link', description: 'A link (a) has an href that says where it goes, and text to click', assert: '$t.all("a").some((a) => (a.getAttribute("href") || "").trim() !== "" && a.textContent.trim() !== "")' },
        { id: 'img', description: 'Every picture (img) has alt text of at least a few words', assert: '$t.count("img") >= 1 && $t.all("img").every((img) => (img.getAttribute("alt") || "").trim().split(/\\s+/).length >= 2)' },
        { id: 'big', description: 'The browser draws the heading bigger than normal text', render: { check: 'style', selector: 'h1', property: 'font-size', equals: '32px' } },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'structure-check',
      title: 'Read the HTML',
      brief: 'Read each piece of HTML and say what the browser makes of it.',
      difficulty: 2,
      xp: 110,
      passThreshold: 0.8,
      hints: ['Close tags in the opposite order to the one you opened them in.', 'Attributes always go inside the start tag.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'Which line is nested correctly?',
          options: [
            { id: 'a', text: '<p><em>Hi</p></em>', feedback: 'The paragraph closes while `<em>` is still open. Close the inner element first.' },
            { id: 'b', text: '<p><em>Hi</em></p>' },
            { id: 'c', text: '<p><em>Hi</p>', feedback: '`<em>` is never closed.' },
          ],
          correct: ['b'],
          explanation: 'The inner element closes first, then the outer one: `</em>` before `</p>`.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'In this tree, what is the parent box of the link?',
          code: '<ul>\n  <li>Read <a href="/news">the news</a></li>\n</ul>',
          codeLanguage: 'html',
          options: [
            { id: 'a', text: 'The ul list', feedback: 'The list holds the item, and the item holds the link. The closest box around the link is the item.' },
            { id: 'b', text: 'The li item' },
            { id: 'c', text: 'Nothing: links are never inside other elements', feedback: 'Links often sit inside paragraphs and list items.' },
          ],
          correct: ['b'],
          explanation: 'The `<a>` sits directly inside the `<li>`, which sits inside the `<ul>`.',
        },
        {
          id: 'q3', type: 'choice', style: 'concept',
          prompt: 'Where does a link say which page it goes to?',
          options: [
            { id: 'a', text: 'In its href attribute' },
            { id: 'b', text: 'In the text between its tags', feedback: 'That is the text you click. The address goes in the href attribute.' },
            { id: 'c', text: 'In its alt attribute', feedback: 'alt describes a picture. A link\'s address goes in href.' },
          ],
          correct: ['a'],
          explanation: '`<a href="https://example.com">Example</a>`: the href holds the address; the text is what you click.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'A picture fails to load. What does the browser show for `<img src="dog.jpg" alt="A puppy asleep on a rug">`?',
          options: [
            { id: 'a', text: 'Nothing at all', feedback: 'The alt text is there for exactly this case.' },
            { id: 'b', text: 'The words "A puppy asleep on a rug"' },
            { id: 'c', text: 'The file name dog.jpg', feedback: 'The browser shows the alt text, not the file name.' },
          ],
          correct: ['b'],
          explanation: 'alt text stands in for the picture when it cannot load, and is read aloud for people who cannot see it.',
        },
        {
          id: 'q5', type: 'choice', style: 'code-reading',
          prompt: 'Which of these is an empty element, written without an end tag?',
          options: [
            { id: 'a', text: '<img>' },
            { id: 'b', text: '<p>', feedback: 'A paragraph holds text, so it needs `</p>` to close it.' },
            { id: 'c', text: '<li>', feedback: 'A list item holds text, so it has content and an end tag.' },
          ],
          correct: ['a'],
          explanation: '`<img>` holds no content: everything it needs is in its attributes. So it has no end tag.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'You put `<h1>Welcome</h1>` inside the `<head>`. What happens?',
          options: [
            { id: 'a', text: 'It shows at the top of the page, as normal', feedback: 'The head is not shown. Content belongs in the body.' },
            { id: 'b', text: 'It shows on the browser tab', feedback: 'Only the `<title>` shows on the tab.' },
            { id: 'c', text: 'It is in the wrong place: page content belongs in the body' },
          ],
          correct: ['c'],
          explanation: 'The head holds facts about the page, such as its title. Everything you want people to see goes in the body.',
        },
      ],
    },
  ],
  masteryRequires: ['about-me-page', 'structure-check'],
};

export const feStructureLessons: Record<TopicId, Lesson> = {
  'fe.html-structure': htmlStructure,
};
