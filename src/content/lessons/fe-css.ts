import type { Lesson, TopicId } from '../types';
import { check, fail } from './proj-kit';

/** For labs where only styles.css may change. `same` is code that is true while the HTML is as it was. */
const htmlUntouched = (same: string) =>
  fail('$t.count("[style], style") > 0', '"There are styles in index.html. Write them in styles.css instead."')
  + fail(`!(${same})`, '"Something in index.html has changed. Press Reset to get it back, but copy your CSS first."');

/**
 * HTML, CSS & Frontend Fundamentals: fe.selectors, fe.specificity, fe.box-model.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). These
 * topics build only on HTML Structure, so they use no JavaScript. Specificity
 * and the box model both follow selectors, but not each other, so neither
 * uses the other's words. `npm test` checks every string for forward
 * references and long sentences, and runs every page lab's script checks;
 * `npm run check:page-labs` proves each page lab in a real browser.
 */

/* ================================================================== */
/* fe.selectors                                                         */
/* ================================================================== */

const selectors: Lesson = {
  estimatedMinutes: 40,
  objectives: [
    { id: 'o1', text: 'Write a CSS rule: a selector, then property: value pairs inside curly brackets.' },
    { id: 'o2', text: 'Pick elements by their tag, class, id or attribute.' },
    { id: 'o3', text: 'Combine selectors to pick elements inside, or right after, other elements.' },
    { id: 'o4', text: 'Use pseudo-classes such as :first-child to pick an element by its place.' },
  ],
  newTerms: [
    { term: 'CSS', plain: 'The language that says how a page looks: colours, sizes, fonts and spacing.', concept: 'html-css' },
    { term: 'rule', plain: 'One instruction in CSS: a selector, then curly brackets holding the styles to use.' },
    { term: 'selector', plain: 'The part of a rule that picks which elements it styles, such as `p` for every paragraph.', concept: 'css-selectors' },
    { term: 'property', plain: 'The name of one thing you can set, such as `color` or `font-size`.', concept: 'properties' },
    { term: 'declaration', plain: 'One property and its value, such as `color: navy;`.' },
    { term: 'px', plain: 'Short for pixels, tiny dots on the screen. It is the unit for most sizes in CSS: `16px` is a normal text size.' },
    { term: 'class', plain: 'An attribute that puts an element in a named group, such as `class="fruit"`. Many elements can share a class.' },
    { term: 'id', plain: 'An attribute that gives one element a unique name, such as `id="title"`. No two elements on a page may share it.' },
    { term: 'combinator', plain: 'A symbol between two selectors that says how the elements are related: a space, `>`, `+` or `~`.', concept: 'css-selectors' },
    { term: 'pseudo-class', plain: 'A word after a colon that picks elements by their place or state, such as `:first-child`.', concept: 'css-selectors' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Selectors are like calls in a school hall',
      intro: 'A teacher in a busy hall never walks up to each child. They call out who should listen. A selector does the same for a page.',
      pairs: [
        { icon: '📢', everyday: '"Everyone, sit down!"', idea: 'A type selector: `p` picks every paragraph' },
        { icon: '👕', everyday: '"Blue team, stand up!"', idea: 'A [[class]] selector: `.fruit` picks every element in the fruit group' },
        { icon: '📛', everyday: '"Sam Lee, come here!"', idea: 'An [[id]] selector: `#title` picks the one element with that name' },
        { icon: '🎒', everyday: '"Anyone with a red bag, wait here!"', idea: 'An attribute selector: `a[href]` picks links that have an address' },
        { icon: '🏫', everyday: '"Children from room 3, line up!"', idea: 'A [[combinator]]: `nav a` picks links inside the navigation' },
        { icon: '🥇', everyday: '"The first child in each row, step forward!"', idea: 'A [[pseudo-class]]: `li:first-child` picks the first item in each list' },
      ],
      limits: 'A teacher can point at a child. CSS cannot point: it can only describe. If your description fits nobody, nothing happens, and the browser does not tell you.',
    },
    {
      kind: 'text',
      heading: 'What a CSS rule looks like',
      body: 'A [[rule]] has two parts. The [[selector]] says which elements to style. The curly brackets hold the styles.\n\nEach style is a [[declaration]]: a [[property]], a colon, a value and a semicolon. A rule can hold as many declarations as you like.\n\nThe curly brackets are the signs `{` and `}`. Everything between them belongs to the selector in front.',
    },
    {
      kind: 'code',
      heading: 'One rule, piece by piece',
      language: 'css',
      code: '/* selector */\np {\n  color: navy;      /* property: value; */\n  font-size: 18px;\n}',
      caption: 'The text of every paragraph becomes navy, which is dark blue, and 18 pixels tall. What stands between `/*` and `*/` is a comment: a note for people, which the browser skips.',
    },
    {
      kind: 'steps',
      heading: 'Six properties to start with',
      steps: [
        { title: '`color: navy;`', detail: 'The colour of the text. Many colours have a name: red, green, gray, orange.' },
        { title: '`background: yellow;`', detail: 'The colour behind the text.' },
        { title: '`font-size: 20px;`', detail: 'The size of the letters, in [[px]].' },
        { title: '`font-weight: bold;`', detail: 'Thick letters. The value normal gives ordinary letters.' },
        { title: '`font-style: italic;`', detail: 'Slanted letters.' },
        { title: '`text-decoration: none;`', detail: 'Takes away the line under a link.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Colours can also be numbers',
      body: 'You will also see colours such as `rgb(200, 0, 0)`. The numbers say how much red, green and blue to mix, each from 0 to 255. So this one is a strong red.\n\n`#ffe066` is the same idea in a shorter code. Nobody knows these codes by heart. Editors and design tools let you pick a colour and give you its code.',
    },
    {
      kind: 'text',
      heading: 'Connecting CSS to a page',
      body: 'CSS usually lives in its own file, such as `styles.css`. The page links to it from its head with a `<link>` tag.\n\nYou can also write CSS inside a `<style>` element in the head. In the labs here, `styles.css` is already connected for you.',
    },
    {
      kind: 'code',
      heading: 'Linking a style file',
      language: 'html',
      code: '<head>\n  <title>My Shop</title>\n  <link rel="stylesheet" href="styles.css">\n</head>',
      caption: '`rel="stylesheet"` says what the linked file is for, and `href` says where to find it.',
    },
    {
      kind: 'pipeline',
      heading: 'How the browser uses a rule',
      intro: 'The page has a heading and two paragraphs. Step through what the browser does with one rule.',
      stages: [
        { name: 'Read the selector', detail: 'The rule starts with `p`. So it is about paragraphs.', view: 'p { color: navy; }' },
        { name: 'Look at every element', detail: 'The browser goes through the page and asks each time: does this element fit?', view: 'h1  Our Shop      no\np   Open today    yes\np   Closed Sunday yes' },
        { name: 'Use the styles', detail: 'Each element that fits gets the styles between the curly brackets. The others stay as they were.', view: 'h1  Our Shop      black\np   Open today    navy\np   Closed Sunday navy' },
        { name: 'On to the next rule', detail: 'Then it does the same with the next rule in the file. One element can get styles from many rules.', view: 'h1 { font-size: 40px; }' },
      ],
    },
    {
      kind: 'text',
      heading: 'Names you give yourself',
      body: 'Often you want to style some elements, but not all with the same tag. Then you give them a name in the HTML.\n\n- A [[class]] is a group name. Write `class="fruit"` on every element of the group. You choose the word.\n- An element can be in several groups. Put spaces between the names: `class="fruit sale"`.\n- An [[id]] is a name for one single element, such as `id="title"`.',
    },
    {
      kind: 'steps',
      heading: 'The basic selectors',
      steps: [
        { title: 'Type: `li`', detail: 'Picks every element with that tag name.' },
        { title: 'Class: `.fruit`', detail: 'A dot, then the class name. Picks every element with `class="fruit"`.' },
        { title: 'Id: `#title`', detail: 'A hash, then the id. Picks the one element with `id="title"`.' },
        { title: 'Attribute: `a[href]`', detail: 'Square brackets. Picks elements that have that attribute. The sign `^=` means "starts with", so `a[href^="https"]` picks links whose address starts with https.' },
        { title: 'Everything: `*`', detail: 'A star picks every element on the page.' },
      ],
    },
    {
      kind: 'preview',
      heading: 'Try each selector',
      intro: 'Each button styles the page with a different selector. The elements it picks turn yellow.',
      html: '<h2 id="today">Shopping</h2>\n<ul>\n  <li class="fruit">Apples</li>\n  <li>Bread</li>\n  <li class="fruit">Pears</li>\n  <li><a href="https://example.com/cheese">Cheese</a></li>\n</ul>\n<p>The shop shuts at <strong>six</strong>.</p>',
      css: 'body { font-family: system-ui, sans-serif; margin: 10px 16px; }\nh2 { margin: 4px 0; }',
      variants: [
        { label: 'li', css: 'li { background: #ffe066; }', note: 'A type selector picks every list item.' },
        { label: '.fruit', css: '.fruit { background: #ffe066; }', note: 'A class selector picks only the items with `class="fruit"`: Apples and Pears.' },
        { label: '#today', css: '#today { background: #ffe066; }', note: 'An id selector picks the one element with `id="today"`: the heading.' },
        { label: 'li:first-child', css: 'li:first-child { background: #ffe066; }', note: 'The pseudo-class :first-child picks an element only if it is the first inside its parent.' },
        { label: 'a[href]', css: 'a[href] { background: #ffe066; }', note: 'An attribute selector picks every link that has an href.' },
        { label: 'p strong', css: 'p strong { background: #ffe066; }', note: 'A space means "inside": this picks `<strong>` elements anywhere inside a paragraph.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Combining selectors',
      body: 'You can join selectors to be more exact:\n\n- `li.fruit`, with no space, picks list items that also have the fruit class.\n- `nav a`, with a space, picks links anywhere inside a nav.\n- `ul > li` picks list items that sit directly inside a ul, not deeper.\n- `h2 + p` picks a paragraph that comes right after an h2.\n- `h2 ~ p` picks every paragraph that comes later beside the same h2.\n- `h1, h2` picks both: the comma means "and also".',
    },
    {
      kind: 'text',
      heading: 'Picking by place or state',
      body: 'A [[pseudo-class]] starts with a colon. It picks an element because of where it stands, or what is happening to it.\n\n- `li:first-child` picks an item that comes first in its list.\n- `li:last-child` picks an item that comes last in its list.\n- `a:hover` picks a link while the mouse pointer is over it.\n\nYou can join all of these. Read `.menu li:first-child` from the right: the first item of a list, somewhere inside the element with the class menu.',
    },
    {
      kind: 'preview',
      heading: 'Inside, or directly inside?',
      intro: 'This list has a smaller list inside it. Compare a space with the > symbol.',
      html: '<ul class="menu">\n  <li>Starters</li>\n  <li>Mains\n    <ul>\n      <li>Pie</li>\n      <li>Curry</li>\n    </ul>\n  </li>\n</ul>',
      css: 'body { font-family: system-ui, sans-serif; margin: 8px 16px; }',
      variants: [
        { label: '.menu li', css: '.menu li { color: #c2255c; font-weight: bold; }', note: 'A space means "anywhere inside", so all four items turn pink, even the ones in the inner list.' },
        { label: '.menu > li', css: '.menu > li { color: #c2255c; font-weight: bold; }', note: 'The > means "directly inside", so only Starters and Mains turn pink. The inner items are one level too deep.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'A typo fails in silence',
      body: 'If you write `.frut` instead of `.fruit`, nothing breaks and nothing warns you. The selector simply picks nothing. When a style does not show up, check the spelling, the dot or hash, and the spaces first.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Prefer classes for styling',
      body: 'An id must be unique, so a rule for `#title` can only ever style one element. A class can be reused on as many elements as you like. Most CSS is written with classes.',
    },
    {
      kind: 'summary',
      points: [
        'A CSS rule is a selector followed by declarations in curly brackets, such as `p { color: navy; }`.',
        'Pick elements by tag (`p`), class (`.note`), id (`#title`) or attribute (`a[href]`).',
        'A space means "inside", `>` means "directly inside", and a comma lists several selectors.',
        'Pseudo-classes such as `:first-child` pick elements by their place.',
        'A selector that matches nothing fails without any warning.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Writing `fruit { }` for a class.', why: 'Without the dot, CSS looks for a tag called fruit. There is none, so nothing changes.', fix: 'Start a class selector with a dot (`.fruit`) and an id selector with a hash (`#title`).' },
    { mistake: 'Writing `li .fruit` when you meant `li.fruit`.', why: 'The space means "inside". `li .fruit` looks for fruit elements inside a list item, not list items with that class.', fix: 'No space joins two parts that describe the same element: `li.fruit`.' },
    { mistake: 'Giving two elements the same id.', why: 'An id is meant to name exactly one element. Pages and tools that rely on that break in confusing ways.', fix: 'Use a class for anything that appears more than once.' },
    { mistake: 'Forgetting the semicolon between declarations.', why: 'Without it, two declarations run together and the browser ignores both.', fix: 'End every declaration with a semicolon, even the last one.' },
  ],
  realWorld: [
    'Large sites name their classes carefully, such as `.card` and `.card-title`, so anyone can guess what a rule styles.',
    'Browsers have a built-in style for every tag. That is why headings are bold and links are blue before you write any CSS.',
    'Changing one rule in a shared style file can restyle every page of a site at once.',
  ],
  activities: [
    {
      kind: 'match',
      id: 'selector-match',
      title: 'Who Gets Picked?',
      brief: 'Drag each selector onto the elements it picks.',
      difficulty: 1,
      xp: 80,
      hints: ['A dot starts a class, and a hash starts an id.', 'A space means "anywhere inside"; > means "directly inside".'],
      targets: [
        { id: 'all-p', label: 'Every paragraph' },
        { id: 'cls', label: 'Every element with the class special' },
        { id: 'one', label: 'The one element with the id title' },
        { id: 'first', label: 'Each list item that is the first in its list' },
        { id: 'inside', label: 'Links anywhere inside a paragraph' },
        { id: 'attr', label: 'Links that have an href attribute' },
      ],
      cards: [
        { id: 'c-p', label: 'p', targetId: 'all-p', wrongFeedback: 'A bare tag name picks every element of that type.' },
        { id: 'c-cls', label: '.special', targetId: 'cls', wrongFeedback: 'The dot means class: every element in the special group.' },
        { id: 'c-id', label: '#title', targetId: 'one', wrongFeedback: 'The hash means id, and an id names exactly one element.' },
        { id: 'c-first', label: 'li:first-child', targetId: 'first', wrongFeedback: ':first-child picks an element only when it comes first inside its parent.' },
        { id: 'c-inside', label: 'p a', targetId: 'inside', wrongFeedback: 'The space means "inside": links somewhere inside a paragraph.' },
        { id: 'c-attr', label: 'a[href]', targetId: 'attr', wrongFeedback: 'Square brackets pick elements by an attribute they have.' },
      ],
    },
    {
      kind: 'page',
      id: 'first-rules',
      title: 'Your First CSS Rules',
      brief: 'Four small jobs in styles.css. Change a value, repair a selector, add a declaration and write one rule of your own. Look at index.html for the tags and classes.',
      difficulty: 1,
      xp: 50,
      hints: [
        'For job 1, the line becomes `color: navy;`.',
        'For job 2, a class selector starts with a dot: `.fruit`.',
        'For job 3, add a line above the closing curly bracket: `font-size: 30px;`.',
        'For job 4, the whole rule is `li { font-style: italic; }`.',
      ],
      starter: {
        html: '<h1 id="title">Market Day</h1>\n<p>Fresh from the farm.</p>\n<ul>\n  <li class="fruit">Apples</li>\n  <li>Bread</li>\n  <li class="fruit">Pears</li>\n</ul>\n',
        css: '/* 1. Make the paragraph navy: change the value. */\np {\n  color: black;\n}\n\n/* 2. The fruit should be green, but this rule picks nothing.\n      fruit is a class. What is missing in front of it? */\nfruit {\n  color: green;\n}\n\n/* 3. Add a second declaration: font-size 30px. */\n#title {\n  color: crimson;\n}\n\n/* 4. Write a whole rule: every li gets font-style italic. */\n',
      },
      solution: {
        html: '<h1 id="title">Market Day</h1>\n<p>Fresh from the farm.</p>\n<ul>\n  <li class="fruit">Apples</li>\n  <li>Bread</li>\n  <li class="fruit">Pears</li>\n</ul>\n',
        css: 'p {\n  color: navy;\n}\n\n.fruit {\n  color: green;\n}\n\n#title {\n  color: crimson;\n  font-size: 30px;\n}\n\nli {\n  font-style: italic;\n}\n',
      },
      tests: [
        { id: 'navy', description: 'The paragraph is navy, which the browser calls rgb(0, 0, 128)', render: { check: 'style', selector: 'p', property: 'color', equals: 'rgb(0, 0, 128)' } },
        { id: 'fruit', description: 'Apples and Pears are green, which the browser calls rgb(0, 128, 0)', render: { check: 'style', selector: '.fruit', property: 'color', equals: 'rgb(0, 128, 0)', all: true } },
        { id: 'bread', description: 'Bread stays black', render: { check: 'style', selector: 'li:not(.fruit)', property: 'color', equals: 'rgb(0, 0, 0)' } },
        { id: 'size', description: 'The heading is 30px tall', render: { check: 'style', selector: '#title', property: 'font-size', equals: '30px' } },
        { id: 'heading-colour', description: 'The heading is still crimson, which the browser calls rgb(220, 20, 60)', render: { check: 'style', selector: '#title', property: 'color', equals: 'rgb(220, 20, 60)' } },
        { id: 'italic', description: 'Every item of the list is italic', render: { check: 'style', selector: 'li', property: 'font-style', equals: 'italic', all: true } },
        check('html', 'You only changed styles.css', htmlUntouched('$t.count("#title") === 1 && $t.count("li") === 3 && $t.count(".fruit") === 2')),
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'page',
      id: 'style-the-menu',
      title: 'Style the Menu Without Touching the HTML',
      brief: 'Write five rules in styles.css. Each one must pick exactly the right elements, using only the classes, ids and tags already in the HTML.',
      difficulty: 2,
      xp: 150,
      hints: [
        'The heading has `id="title"`, so its selector starts with a hash: `#title { color: navy; }`.',
        'For step 3, combine the list\'s class with a pseudo-class: `.menu li:first-child`.',
        'For step 4, a space means "inside": `p a` picks links inside paragraphs. For step 5, use the class: `.note`.',
      ],
      starter: {
        html: '<h1 id="title">Daily Menu</h1>\n<ul class="menu">\n  <li>Tomato soup</li>\n  <li class="special">Mushroom pie</li>\n  <li>Apple crumble</li>\n</ul>\n<p>Ask us about <a href="https://example.com/allergies">allergies</a>.</p>\n<p class="note">Prices include a drink.</p>\n',
        css: '/* Change only this file. Write one rule for each step. */\n\n/* 1. The heading with the id "title": color navy */\n\n/* 2. The item with the class "special": bold (font-weight: bold) */\n\n/* 3. Only the FIRST item of the menu list: italic (font-style: italic) */\n\n/* 4. Links inside a paragraph: color green */\n\n/* 5. The paragraph with the class "note": color gray */\n',
      },
      solution: {
        html: '<h1 id="title">Daily Menu</h1>\n<ul class="menu">\n  <li>Tomato soup</li>\n  <li class="special">Mushroom pie</li>\n  <li>Apple crumble</li>\n</ul>\n<p>Ask us about <a href="https://example.com/allergies">allergies</a>.</p>\n<p class="note">Prices include a drink.</p>\n',
        css: '#title {\n  color: navy;\n}\n\n.special {\n  font-weight: bold;\n}\n\n.menu li:first-child {\n  font-style: italic;\n}\n\np a {\n  color: green;\n}\n\n.note {\n  color: gray;\n}\n',
      },
      tests: [
        { id: 'title', description: 'The heading with the id title is navy', render: { check: 'style', selector: '#title', property: 'color', equals: 'rgb(0, 0, 128)' } },
        { id: 'special', description: 'The special item is bold', render: { check: 'style', selector: '.special', property: 'font-weight', equals: '700' } },
        { id: 'first', description: 'The first menu item is italic', render: { check: 'style', selector: '.menu li:first-child', property: 'font-style', equals: 'italic' } },
        { id: 'only-first', description: 'The other menu items are not italic', render: { check: 'style', selector: '.menu li + li', property: 'font-style', equals: 'normal', all: true } },
        { id: 'link', description: 'The link inside the paragraph is green', render: { check: 'style', selector: 'p a', property: 'color', equals: 'rgb(0, 128, 0)' } },
        { id: 'note', description: 'The note paragraph is gray', render: { check: 'style', selector: '.note', property: 'color', equals: 'rgb(128, 128, 128)' } },
        { id: 'other-p', description: 'The other paragraph keeps its normal black text', render: { check: 'style', selector: 'p:not(.note)', property: 'color', equals: 'rgb(0, 0, 0)' } },
        check('html', 'You only changed styles.css: the HTML has no style attributes or style elements', htmlUntouched('$t.count("#title") === 1 && $t.count(".special") === 1 && $t.count(".note") === 1')),
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'selectors-check',
      title: 'Read the Selectors',
      brief: 'Work out exactly which elements each selector picks.',
      difficulty: 2,
      xp: 110,
      passThreshold: 0.8,
      hints: ['A dot means class, a hash means id, and square brackets mean attribute.', 'A space means "anywhere inside"; > means "directly inside".'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'Which items turn green?',
          code: '<style>\n  .fruit { color: green; }\n</style>\n<ul>\n  <li class="fruit">Apples</li>\n  <li>Bread</li>\n  <li class="fruit">Pears</li>\n</ul>',
          codeLanguage: 'html',
          options: [
            { id: 'a', text: 'Only Apples', feedback: 'A class can be shared. Every element in the fruit group is picked.' },
            { id: 'b', text: 'Apples and Pears' },
            { id: 'c', text: 'All three items', feedback: 'Bread has no fruit class, so the rule does not pick it.' },
          ],
          correct: ['b'],
          explanation: '`.fruit` picks every element with the class fruit: Apples and Pears.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'This rule has no effect. Why?',
          code: 'special {\n  font-weight: bold;\n}',
          codeLanguage: 'css',
          options: [
            { id: 'a', text: 'It needs a dot: `.special` picks the class' },
            { id: 'b', text: 'bold is not a real value', feedback: 'bold is a fine value. The problem is the selector.' },
            { id: 'c', text: 'Rules need at least two declarations', feedback: 'One declaration is enough.' },
          ],
          correct: ['a'],
          explanation: 'Without the dot, CSS looks for a tag called special. There is none, so the rule picks nothing.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading',
          prompt: 'Which items does `.menu > li` pick?',
          code: '<ul class="menu">\n  <li>Starters</li>\n  <li>Mains\n    <ul>\n      <li>Pie</li>\n    </ul>\n  </li>\n</ul>',
          codeLanguage: 'html',
          options: [
            { id: 'a', text: 'Starters, Mains and Pie', feedback: 'That is what `.menu li`, with a space, would pick. The > means directly inside.' },
            { id: 'b', text: 'Starters and Mains' },
            { id: 'c', text: 'Only Pie', feedback: 'Pie is inside a second list, so it is not directly inside .menu.' },
          ],
          correct: ['b'],
          explanation: '`>` picks only children that sit directly inside the menu list. Pie is one level deeper.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept',
          prompt: 'Which selector picks a paragraph only when it comes straight after an h2?',
          options: [
            { id: 'a', text: 'h2 p', feedback: 'A space means "inside an h2". Paragraphs are not usually inside headings.' },
            { id: 'b', text: 'h2, p', feedback: 'The comma picks every h2 and also every paragraph.' },
            { id: 'c', text: 'h2 + p' },
          ],
          correct: ['c'],
          explanation: '`+` picks the element that comes right after the first one, with the same parent.',
        },
        {
          id: 'q5', type: 'choice', style: 'code-reading',
          prompt: 'Which links does `a[href^="https"]` pick?',
          code: '<a href="https://example.com">One</a>\n<a href="/about">Two</a>\n<a>Three</a>',
          codeLanguage: 'html',
          options: [
            { id: 'a', text: 'Only One' },
            { id: 'b', text: 'One and Two', feedback: '`^=` means "starts with". The address /about does not start with https.' },
            { id: 'c', text: 'All three', feedback: 'Three has no href at all, and Two does not start with https.' },
          ],
          correct: ['a'],
          explanation: '`^=` means "the attribute starts with". Only the first address starts with https.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'You want the same look on many buttons across the site. What should you put in the HTML?',
          options: [
            { id: 'a', text: 'The same id on every button', feedback: 'An id must be unique: only one element may have it.' },
            { id: 'b', text: 'The same class on every button' },
            { id: 'c', text: 'A different tag for each button', feedback: 'You would need a rule per tag. A shared class needs only one rule.' },
          ],
          correct: ['b'],
          explanation: 'A class is made for groups: one rule for `.btn` styles every element with that class.',
        },
      ],
    },
  ],
  masteryRequires: ['style-the-menu', 'selectors-check'],
};

/* ================================================================== */
/* fe.specificity                                                       */
/* ================================================================== */

const specificity: Lesson = {
  estimatedMinutes: 40,
  objectives: [
    { id: 'o1', text: 'Predict which rule wins when two rules set the same property on one element.' },
    { id: 'o2', text: 'Work out a selector\'s specificity as three numbers: ids, classes, then tags.' },
    { id: 'o3', text: 'Explain how the order of rules settles a tie.' },
    { id: 'o4', text: 'Fix a style that does not apply, without reaching for !important.' },
  ],
  newTerms: [
    { term: 'the cascade', plain: 'The browser\'s way of choosing one value when several rules set the same property on an element.', concept: 'specificity' },
    { term: 'specificity', plain: 'A score for how exact a selector is. Ids count most, then classes, then tags.', concept: 'specificity' },
    { term: '!important', plain: 'A flag added to a declaration that makes it beat every normal declaration, whatever its specificity.', concept: 'specificity' },
    { term: 'inherit', plain: 'To take a value from the parent element. Text colour and font are passed down; borders and backgrounds are not.' },
    { term: 'browser styles', plain: 'The browser\'s own built-in rules, such as blue underlined links and bold headings.' },
    { term: 'DevTools', plain: 'Tools built into the browser for looking inside a page. Press F12 to open them.', concept: 'devtools' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Who gives the final instruction?',
      intro: 'At school, you might hear several instructions about the same thing. The most exact one wins. CSS settles arguments between rules in a similar way.',
      pairs: [
        { icon: '🏫', everyday: 'A note to the whole school: "Wear a coat"', idea: 'A tag selector such as `p`: it speaks to everyone' },
        { icon: '📒', everyday: 'A note to one class: "Class 3, wear red coats"', idea: 'A class selector such as `.note`: more exact, so it wins' },
        { icon: '📛', everyday: 'A note to one pupil: "Sam, wear the green coat"', idea: 'An id selector such as `#intro`: the most exact of all' },
        { icon: '🕒', everyday: 'Two notes to the same class: the newer one counts', idea: 'A tie in [[specificity]]: the rule written later wins' },
        { icon: '🚨', everyday: 'A note stamped URGENT that beats all the others', idea: '[[!important]]: beats every normal rule' },
        { icon: '👪', everyday: 'Children picking up their parents\' accent', idea: 'Values that [[inherit]] from the parent element, such as text colour' },
      ],
      limits: 'At school, people can discuss which note counts. The browser never discusses: it compares scores and takes the highest, even when that is not what you meant.',
    },
    {
      kind: 'text',
      heading: 'When two rules disagree',
      body: 'Often more than one rule picks the same element. If they set different properties, the element simply gets all of them.\n\nBut if two rules set the *same* property, only one value can win. The browser\'s way of choosing is called [[the cascade]]. It is the C in CSS: Cascading Style Sheets.',
    },
    {
      kind: 'steps',
      heading: 'How the browser picks the winner',
      steps: [
        { title: 'Importance', detail: 'A declaration marked !important beats every normal one.' },
        { title: 'Whose rule', detail: 'Among normal rules, yours beat the [[browser styles]], whatever the scores are.' },
        { title: 'Specificity', detail: 'Between two rules of yours, the more exact selector wins: ids beat classes, and classes beat tags.' },
        { title: 'Order', detail: 'If the scores are equal, the rule written later in the file wins.' },
      ],
    },
    {
      kind: 'steps',
      heading: 'Score a selector with three counts',
      steps: [
        { title: 'Count the ids', detail: 'Look for hashes. `#menu .item a` has one.' },
        { title: 'Count the classes', detail: 'Look for dots, colons and square brackets. Classes, pseudo-classes and attribute selectors all count here. `#menu .item a` has one.' },
        { title: 'Count the tags', detail: 'Look for plain tag names. `#menu .item a` has one: the a.' },
        { title: 'Write the three numbers side by side', detail: 'That gives 1-1-1. Spaces and the signs `>`, `+` and `~` score nothing, and neither does the star.' },
      ],
    },
    {
      kind: 'code',
      heading: 'Scoring specificity',
      language: 'css',
      code: '/* Count: ids - classes - tags */\np              { }  /* 0-0-1 */\n.note          { }  /* 0-1-0 */\np.note         { }  /* 0-1-1 */\nul li a        { }  /* 0-0-3 */\n.menu a:hover  { }  /* 0-2-1 */\n#intro         { }  /* 1-0-0 */',
      caption: 'The curly brackets are empty because only the selectors matter here. Each comment shows the score.',
    },
    {
      kind: 'text',
      heading: 'Comparing two scores',
      body: 'Compare the first numbers. The bigger one wins, and you are done. Only when they are equal do you look at the second numbers, and then at the third.\n\nSo 1-0-0 beats 0-3-5, because 1 is more than 0. The rest does not matter. One id beats any number of classes, and one class beats any number of tags.',
    },
    {
      kind: 'preview',
      heading: 'Which colour wins?',
      intro: 'This paragraph has `id="intro"` and `class="note"`. Each button adds rules that fight over its colour.',
      html: '<p id="intro" class="note">Which colour am I?</p>',
      css: 'body { font-family: system-ui, sans-serif; margin: 12px 16px; }\np { color: gray; font-size: 24px; font-weight: bold; }',
      variants: [
        { label: 'p only', css: '', note: 'Only the `p` rule sets a colour, so the paragraph is grey.' },
        { label: '+ .note', css: '.note { color: green; }', note: '`.note` scores 0-1-0 and `p` scores 0-0-1. The class is more exact, so the text turns green.' },
        { label: '+ #intro', css: '.note { color: green; }\n#intro { color: crimson; }', note: '`#intro` scores 1-0-0. One id beats any number of classes, so the text is crimson.' },
        { label: 'a tie', css: '.note { color: green; }\n.note { color: darkorange; }', note: 'Two rules score exactly the same. The one written later wins, so the text is orange.' },
        { label: '!important', css: '#intro { color: crimson; }\np { color: gray !important; }', note: '!important beats every normal rule, even an id. That is exactly why it is so hard to undo later.' },
      ],
    },
    {
      kind: 'pipeline',
      heading: 'Settling one argument',
      intro: 'Follow the browser as it decides the colour of the paragraph above. Three of your rules fight over it.',
      stages: [
        { name: 'Collect', detail: 'The browser finds every rule that picks this element and sets `color`.', view: 'p       → gray\n.note   → green\n#intro  → crimson' },
        { name: 'Importance', detail: 'None of them is marked !important, so all three stay in the running.', view: 'gray     normal\ngreen    normal\ncrimson  normal' },
        { name: 'Specificity', detail: 'It scores each selector. The id scores highest.', view: 'p       0-0-1\n.note   0-1-0\n#intro  1-0-0   ← highest' },
        { name: 'Order', detail: 'There is no tie, so the order in the file does not matter this time.', view: '1-0-0 is alone at the top' },
        { name: 'Winner', detail: 'The paragraph is drawn crimson. The losing values are simply ignored for this property.', view: 'color: crimson ✓' },
      ],
    },
    {
      kind: 'text',
      heading: 'Values passed down from parents',
      body: 'Some properties [[inherit]]: an element takes the value from its parent unless a rule sets it. Text colour, font and font size work this way. Borders, backgrounds and spacing do not.\n\nAn inherited value is the weakest of all. Any rule that picks the element itself beats it, even the [[browser styles|browser\'s own styles]]. That is why `body { color: red; }` does not turn links red: the browser\'s own rule makes links blue.',
    },
    {
      kind: 'preview',
      heading: 'Does the colour reach the link?',
      intro: 'No rule here picks the paragraph itself. Choose each button, and watch the paragraph and the link.',
      html: '<p>Read <a href="https://example.com">our rules</a> first.</p>',
      css: 'body { font-family: system-ui, sans-serif; margin: 12px 16px; font-size: 20px; }',
      variants: [
        { label: 'No colours', css: '', note: 'The text is black. The browser\'s own rule makes the link blue.' },
        { label: 'body is crimson', css: 'body { color: crimson; }', note: 'The paragraph inherits crimson from the body. The link stays blue, because the browser\'s rule picks the link itself.' },
        { label: '+ a rule for links', css: 'body { color: crimson; }\na { color: crimson; }', note: 'Now your own rule picks the link too. It beats the browser\'s rule, so the link turns crimson.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Two ways to win without a score',
      body: 'A style can also stand in the HTML, as an attribute: `<p style="color: red">`. It has no selector, and it beats every normal rule in your CSS file. Avoid it, because nobody looks for styles there.\n\nThe flag [[!important]] stands after a value, before the semicolon: `color: red !important;`. That declaration beats all the normal ones.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Avoid !important',
      body: '`!important` makes a style win today, but the next fix then needs another `!important`. Soon nothing can be changed without a fight. Write a more exact selector instead, or move the rule later in the file.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'See the losers in DevTools',
      body: 'Right-click an element and choose **Inspect** to open [[DevTools]]. The Styles panel lists every rule that picks the element. Values that lost are crossed out.',
    },
    {
      kind: 'summary',
      points: [
        'When two rules set the same property, the cascade picks one winner.',
        'First !important, then specificity (ids, then classes, then tags), then the order in the file.',
        'One id beats any number of classes, and one class beats any number of tags.',
        'Inherited values lose to any rule that picks the element itself, even the browser\'s own.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Adding !important whenever a style does not apply.', why: 'It hides the real reason, and the next change needs an even stronger fix.', fix: 'Find the rule that wins (DevTools shows it), then write a selector that scores higher.' },
    { mistake: 'Thinking the order of classes in the HTML matters, as in `class="sale big"`.', why: 'The order inside the class attribute makes no difference. Only the order of the rules in the CSS file does.', fix: 'To settle a tie, change the order of the rules, or their selectors.' },
    { mistake: 'Styling everything with ids.', why: 'Id selectors score so high that later rules with classes cannot beat them.', fix: 'Style with classes, and keep scores low and even. That way, later rules can still win.' },
    { mistake: 'Expecting `body { color: red; }` to turn links red.', why: 'Inherited values lose to the browser\'s own rule for links.', fix: 'Write a rule that picks the links themselves, such as `a { color: red; }`.' },
  ],
  realWorld: [
    'Teams often agree to style only with classes, so that every rule has a similar score and changes stay predictable.',
    'When a site uses a ready-made style kit, its own rules must score at least as high as the kit\'s to change anything.',
    'Most "my CSS does not work" questions turn out to be another rule winning. DevTools shows it crossed out.',
  ],
  activities: [
    {
      kind: 'match',
      id: 'score-match',
      title: 'Score the Selectors',
      brief: 'Drag each selector onto its specificity: ids, classes, then tags.',
      difficulty: 2,
      xp: 90,
      hints: ['Count ids first, then classes, pseudo-classes and attributes, then tag names.', '`:first-child` counts as a class.'],
      targets: [
        { id: 's001', label: '0-0-1' },
        { id: 's010', label: '0-1-0' },
        { id: 's011', label: '0-1-1' },
        { id: 's003', label: '0-0-3' },
        { id: 's021', label: '0-2-1' },
        { id: 's100', label: '1-0-0' },
      ],
      cards: [
        { id: 'c1', label: 'p', targetId: 's001', wrongFeedback: 'One tag name and nothing else: 0-0-1.' },
        { id: 'c2', label: '.note', targetId: 's010', wrongFeedback: 'One class and nothing else: 0-1-0.' },
        { id: 'c3', label: 'p.note', targetId: 's011', wrongFeedback: 'One class and one tag: 0-1-1.' },
        { id: 'c4', label: 'ul li a', targetId: 's003', wrongFeedback: 'Three tag names: 0-0-3.' },
        { id: 'c5', label: '.menu li:first-child', targetId: 's021', wrongFeedback: 'A class and a pseudo-class count as two classes, plus one tag: 0-2-1.' },
        { id: 'c6', label: '#intro', targetId: 's100', wrongFeedback: 'One id: 1-0-0.' },
      ],
    },
    {
      kind: 'page',
      id: 'three-small-fights',
      title: 'Three Small Fights',
      brief: 'In each job, the wrong rule wins. The scores are in the comments. Change styles.css so that the right one wins, without `!important`.',
      difficulty: 1,
      xp: 50,
      hints: [
        'For job 1, both selectors score 0-1-0. Cut the navy rule and paste it below the gray one.',
        'For job 2, add the tag in front of the class, with no space: `p.note`. Now both score 0-1-1, and yours comes later.',
        'For job 3, pick the link by its tag: `a { color: crimson; }`.',
      ],
      starter: {
        html: '<h1 class="title">Book Club</h1>\n<p class="note">We meet on Monday.</p>\n<p>Read <a href="https://example.com">our rules</a> first.</p>\n',
        css: '/* 1. Both rules score 0-1-0. The title should be navy.\n      Change the order of these two rules. */\n.title {\n  color: navy;\n}\n\n.title {\n  color: gray;\n}\n\n/* 2. The note should be green. p.note scores 0-1-1, and\n      .note only 0-1-0. Make the second selector as exact\n      as the first. */\np.note {\n  color: gray;\n}\n\n.note {\n  color: green;\n}\n\n/* 3. The link should be crimson too, but it does not take\n      the colour of the body. Write a rule for links. */\nbody {\n  color: crimson;\n}\n',
      },
      solution: {
        html: '<h1 class="title">Book Club</h1>\n<p class="note">We meet on Monday.</p>\n<p>Read <a href="https://example.com">our rules</a> first.</p>\n',
        css: '.title {\n  color: gray;\n}\n\n.title {\n  color: navy;\n}\n\np.note {\n  color: gray;\n}\n\np.note {\n  color: green;\n}\n\nbody {\n  color: crimson;\n}\n\na {\n  color: crimson;\n}\n',
      },
      tests: [
        { id: 'title', description: 'The title is navy, which the browser calls rgb(0, 0, 128)', render: { check: 'style', selector: '.title', property: 'color', equals: 'rgb(0, 0, 128)' } },
        { id: 'note', description: 'The note is green, which the browser calls rgb(0, 128, 0)', render: { check: 'style', selector: '.note', property: 'color', equals: 'rgb(0, 128, 0)' } },
        { id: 'link', description: 'The link is crimson, which the browser calls rgb(220, 20, 60)', render: { check: 'style', selector: 'a', property: 'color', equals: 'rgb(220, 20, 60)' } },
        check('no-important', 'There is no !important in styles.css', fail('/!\\s*important/i.test($t.css)', '"There is an !important in styles.css. Change the order or the selector instead."')),
        check('html', 'You only changed styles.css', htmlUntouched('$t.count("h1.title") === 1 && $t.count("p.note") === 1 && $t.count("p a") === 1 && $t.count("[id]") === 0')),
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'page',
      id: 'sale-link-fix',
      title: 'Why Is the Sale Link Still Grey?',
      brief: 'The Sale link should be red, but it stays grey, even though its bold style works. Find the rule that wins and fix it in styles.css, without !important.',
      difficulty: 3,
      xp: 160,
      hints: [
        'Score both selectors that set the colour of the Sale link: `#topbar a` and `.sale`.',
        '`#topbar a` scores 1-0-1 and `.sale` scores 0-1-0. The id wins, so the link stays grey.',
        'Make the sale rule more exact than 1-0-1, for example `#topbar .sale` (1-1-0) or `#topbar a.sale` (1-1-1).',
      ],
      starter: {
        html: '<nav id="topbar">\n  <a href="https://example.com" class="link">Home</a>\n  <a href="https://example.com/shop" class="link sale">Sale</a>\n</nav>\n<p class="intro">Big savings this week.</p>\n',
        css: '/* The site\'s existing styles: keep these rules as they are. */\n#topbar a {\n  color: rgb(90, 90, 90);\n  text-decoration: none;\n}\n\n.intro {\n  color: rgb(40, 40, 40);\n}\n\n/* New: the Sale link should be red. It is bold, but still grey. Why? */\n.sale {\n  color: rgb(200, 0, 0);\n  font-weight: bold;\n}\n',
      },
      solution: {
        html: '<nav id="topbar">\n  <a href="https://example.com" class="link">Home</a>\n  <a href="https://example.com/shop" class="link sale">Sale</a>\n</nav>\n<p class="intro">Big savings this week.</p>\n',
        css: '/* The site\'s existing styles: keep these rules as they are. */\n#topbar a {\n  color: rgb(90, 90, 90);\n  text-decoration: none;\n}\n\n.intro {\n  color: rgb(40, 40, 40);\n}\n\n/* #topbar .sale scores 1-1-0, which beats #topbar a (1-0-1). */\n#topbar .sale {\n  color: rgb(200, 0, 0);\n  font-weight: bold;\n}\n',
      },
      tests: [
        { id: 'red', description: 'The Sale link is red', render: { check: 'style', selector: '.sale', property: 'color', equals: 'rgb(200, 0, 0)' } },
        { id: 'bold', description: 'The Sale link is still bold', render: { check: 'style', selector: '.sale', property: 'font-weight', equals: '700' } },
        { id: 'home', description: 'The Home link stays grey', render: { check: 'style', selector: '#topbar a:first-child', property: 'color', equals: 'rgb(90, 90, 90)' } },
        check('no-important', 'No !important anywhere in styles.css', fail('/!\\s*important/i.test($t.css)', '"There is an !important in styles.css. Write a more exact selector instead."')),
        check('kept', 'The existing #topbar a rule is still there, unchanged', fail('!/#topbar\\s+a\\s*\\{[^}]*color\\s*:\\s*rgb\\(\\s*90\\s*,\\s*90\\s*,\\s*90\\s*\\)/.test($t.css)', '"The rule #topbar a with the color rgb(90, 90, 90) is not there any more. Put it back, and change only the rule for the Sale link."')),
        check('html', 'The fix is in styles.css: the HTML has no style attributes and no new ids', htmlUntouched('$t.count("[id]") === 1 && $t.count(".sale") === 1')),
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'cascade-check',
      title: 'Predict the Winner',
      brief: 'For each pair of rules, predict which value the browser uses.',
      difficulty: 3,
      xp: 120,
      passThreshold: 0.8,
      hints: ['Compare ids first, then classes, then tags.', 'Only when the scores are equal does the order in the file decide.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'The paragraph is `<p class="note">Hi</p>`. What colour is it?',
          code: '.note { color: green; }\np { color: blue; }',
          codeLanguage: 'css',
          options: [
            { id: 'a', text: 'Green' },
            { id: 'b', text: 'Blue', feedback: 'The p rule is later, but order only matters in a tie. A class (0-1-0) beats a tag (0-0-1).' },
          ],
          correct: ['a'],
          explanation: '`.note` scores 0-1-0 and `p` scores 0-0-1. The class wins, wherever the rules are written.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'The paragraph is `<p class="note">Hi</p>`. What colour is it?',
          code: '.note { color: green; }\n.note { color: orange; }',
          codeLanguage: 'css',
          options: [
            { id: 'a', text: 'Green', feedback: 'Both rules score 0-1-0, so it is a tie. The later rule wins.' },
            { id: 'b', text: 'Orange' },
            { id: 'c', text: 'A mix of both', feedback: 'Only one value can win for each property.' },
          ],
          correct: ['b'],
          explanation: 'Equal scores, so the order decides: the rule written later wins.',
        },
        {
          id: 'q3', type: 'choice', style: 'concept',
          prompt: 'Which selector has the highest specificity?',
          options: [
            { id: 'a', text: '.nav .menu .item a', feedback: 'That is three classes and a tag: 0-3-1. It still loses to one id.' },
            { id: 'b', text: '#nav a' },
            { id: 'c', text: 'body div ul li a', feedback: 'Five tags score only 0-0-5.' },
          ],
          correct: ['b'],
          explanation: '`#nav a` scores 1-0-1. One id beats any number of classes, so it is the highest here.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'You set `body { color: red; }`, but the links on the page stay blue. Why?',
          options: [
            { id: 'a', text: 'Links never take a colour from CSS', feedback: 'They do: `a { color: red; }` works.' },
            { id: 'b', text: 'The link inherits red, but the browser\'s own rule for links picks the link itself, so it wins' },
            { id: 'c', text: 'The body rule needs !important', feedback: 'That would not help: an inherited value is not the link\'s own value at all.' },
          ],
          correct: ['b'],
          explanation: 'Inherited values are the weakest. Any rule that picks the element itself, even a browser style, beats them.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'A teammate fixes every style problem by adding !important. What will happen over time?',
          options: [
            { id: 'a', text: 'Nothing: !important is the normal way to write CSS', feedback: 'It is meant as a rare last resort, not the normal way.' },
            { id: 'b', text: 'The next change needs another !important, and styles become very hard to change' },
            { id: 'c', text: 'The browser starts ignoring the file', feedback: 'The browser still reads it. The trouble is for the people who must change it later.' },
          ],
          correct: ['b'],
          explanation: '!important beats every normal rule, so the only way past it is another !important. Exact selectors are easier to live with.',
        },
        {
          id: 'q6', type: 'fill', style: 'fill-gap',
          prompt: 'Score `nav .menu a:hover` as ids-classes-tags, such as 0-1-0.',
          accept: ['0-2-2', '0 2 2', '0,2,2', '022'],
          explanation: 'No ids; `.menu` and `:hover` are two classes; `nav` and `a` are two tags. So 0-2-2.',
        },
      ],
    },
  ],
  masteryRequires: ['sale-link-fix', 'cascade-check'],
};

/* ================================================================== */
/* fe.box-model                                                         */
/* ================================================================== */

const boxModel: Lesson = {
  estimatedMinutes: 40,
  objectives: [
    { id: 'o1', text: 'Name the four layers of every box: content, padding, border and margin.' },
    { id: 'o2', text: 'Work out how wide a box really is from its width, padding and border.' },
    { id: 'o3', text: 'Use box-sizing: border-box so that width means the whole box.' },
    { id: 'o4', text: 'Choose between padding and margin for the space you want.' },
  ],
  newTerms: [
    { term: 'box model', plain: 'The rule that every element is a box: content, then padding, then a border, then margin around the outside.', concept: 'box-model' },
    { term: 'content', plain: 'The middle of the box: the text or picture itself.' },
    { term: 'padding', plain: 'Space inside the box, between the content and the border. It shows the box\'s background colour.' },
    { term: 'border', plain: 'A line around the padding. It can be thick or thin, solid or dashed.' },
    { term: 'margin', plain: 'Space outside the border that pushes other boxes away. It is always see-through.' },
    { term: 'box-sizing', plain: 'A property that says what width means: the content alone (content-box), or the whole box with its border (border-box).', concept: 'box-model' },
    { term: 'px', plain: 'Pixels, the unit for most sizes in CSS. `16px` is a normal text size.' },
    { term: 'block element', plain: 'An element that starts on its own line and is as wide as it can be, such as `<h2>`, `<p>` or `<div>`.' },
    { term: 'inline element', plain: 'An element that sits inside a line of text, such as `<a>`, `<strong>` or `<span>`. It ignores width and height.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A box is like a framed picture',
      intro: 'Think of a picture hanging on a wall. It is more than the picture itself, and the same is true of every box on a page.',
      pairs: [
        { icon: '🖼️', everyday: 'The picture itself', idea: 'The [[content]]: the text or image' },
        { icon: '📄', everyday: 'The white card mount around the picture', idea: '[[padding|Padding]]: space inside the box, in the box\'s own colour' },
        { icon: '🔲', everyday: 'The wooden frame', idea: 'The [[border]]: a line around the padding' },
        { icon: '↔️', everyday: 'The bare wall between two frames', idea: '[[margin|Margin]]: see-through space that keeps other boxes away' },
      ],
      limits: 'A frame on a wall stays the size you bought. In CSS, adding padding or a border can make the whole box bigger, unless you tell the browser otherwise.',
    },
    {
      kind: 'text',
      heading: 'Every element is a box',
      body: 'The browser draws every element as a rectangle, even a link in the middle of a sentence. This is called the [[box model]].\n\nFrom the inside out, each box has four layers: [[content]], [[padding]], [[border]] and [[margin]]. Padding shows the box\'s background colour. Margin is always see-through.',
    },
    {
      kind: 'code',
      heading: 'A card with all four layers',
      language: 'css',
      code: '.card {\n  width: 200px;                 /* the content */\n  padding: 20px;                /* inside the border */\n  border: 5px solid steelblue;  /* the line */\n  margin: 16px;                 /* outside the border */\n}',
      caption: 'Sizes are in [[px]], pixels. `border` takes three values: how thick the line is, its style and its colour. `solid` is an unbroken line; `dashed` gives little strokes.',
    },
    {
      kind: 'preview',
      heading: 'Padding or margin?',
      intro: 'Two blue boxes stand one under the other, each with a dark border. Give them more space, first inside and then outside.',
      html: '<div class="box">First box</div>\n<div class="box">Second box</div>',
      css: 'body { font-family: system-ui, sans-serif; margin: 12px 16px; }\n.box { background: #d0ebff; border: 2px solid #1c7ed6; }',
      variants: [
        { label: 'No space', css: '', note: 'The text touches the border, and the two boxes touch each other.' },
        { label: 'padding: 20px', css: '.box { padding: 20px; }', note: 'The space is inside the border, and it is blue. The boxes grew, but they still touch each other.' },
        { label: 'margin: 20px', css: '.box { margin: 20px; }', note: 'The space is outside the border, and you see the white page through it. The text still touches its border.' },
        { label: 'both', css: '.box { padding: 20px; margin: 20px; }', note: 'Now there is room inside each box and around it.' },
      ],
    },
    {
      kind: 'pipeline',
      heading: 'How wide is that card, really?',
      intro: 'By default, width means only the content. Step through what the browser adds.',
      stages: [
        { name: 'Content', detail: '`width: 200px` sets the width of the content only.', view: 'content 200' },
        { name: 'Add padding', detail: '20px on the left and 20px on the right. The box is now 240px wide.', view: '20 + 200 + 20 = 240' },
        { name: 'Add the border', detail: '5px on each side. The box you see is now 250px wide, not 200px.', view: '5 + 20 + 200 + 20 + 5 = 250' },
        { name: 'Add margin', detail: 'Margin sits outside the border. It is not part of the box you see, but it takes 16px of space on each side.', view: 'margin 16 · box 250 · margin 16' },
      ],
    },
    {
      kind: 'preview',
      heading: 'content-box or border-box?',
      intro: 'The yellow ruler is 200px wide. The blue card has `width: 200px`, 20px of padding and a 6px border.',
      html: '<div class="ruler">200px</div>\n<div class="card">Card text</div>',
      css: 'body { font-family: system-ui, sans-serif; margin: 12px 16px; }\n.ruler { width: 200px; background: #ffe066; text-align: center; font-size: 13px; margin-bottom: 8px; }\n.card { width: 200px; padding: 20px; border: 6px solid #1c7ed6; background: #d0ebff; }',
      variants: [
        { label: 'content-box', css: '.card { box-sizing: content-box; }', note: 'The default. Width means only the content, so the card is 200 + 40 + 12 = 252px wide: wider than the ruler.' },
        { label: 'border-box', css: '.card { box-sizing: border-box; }', note: 'Now width means the whole box, border included. The card lines up with the ruler, and the content shrinks to make room.' },
        { label: 'border-box, more padding', css: '.card { box-sizing: border-box; padding: 40px; }', note: 'Still exactly 200px wide. Extra padding now squeezes the content instead of widening the box.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Make width mean the whole box',
      body: 'Working out 200 + 40 + 12 every time is tiring, and easy to get wrong. The [[box-sizing]] property changes what width means.\n\nWith `box-sizing: border-box`, width is the size of the whole box, border included. The padding and border fit inside it. Many sites switch this on for every element.',
    },
    {
      kind: 'code',
      heading: 'Switching it on everywhere',
      language: 'css',
      code: '/* Width now means the whole box, for every element */\n* {\n  box-sizing: border-box;\n}',
      caption: 'The star selector picks every element on the page.',
    },
    {
      kind: 'text',
      heading: 'One side or all four',
      body: 'Padding, border and margin each have four sides. You can set them one at a time, such as `padding-left: 8px`, or all at once:\n\n- `padding: 10px` sets all four sides.\n- `padding: 10px 20px` sets top and bottom to 10px, and left and right to 20px.\n- `padding: 1px 2px 3px 4px` goes clockwise: top, right, bottom, left.',
    },
    {
      kind: 'text',
      heading: 'Space that you did not ask for',
      body: 'Headings, paragraphs and lists already have a margin before you write any CSS. It comes from the browser, which has its own small set of rules. The page itself has a margin of 8px too.\n\nTo take such a space away, set it to zero: `margin: 0`. Zero needs no px.',
    },
    {
      kind: 'text',
      heading: 'Boxes inside lines of text',
      body: 'Headings, paragraphs and lists are [[block element|block elements]]. They stack down the page, each as wide as it can be. An [[inline element]] such as `<a>` or `<strong>` sits inside a line of text instead.\n\nInline elements ignore width and height. Their top and bottom padding does not push the lines apart. Pictures are different: an `<img>` sits in a line, but you can set its size.',
    },
    {
      kind: 'text',
      heading: 'Changing the kind of box',
      body: 'The `display` property decides which kind a box is:\n\n- `display: block` puts it on a line of its own.\n- `display: inline` puts it inside the line of text.\n- `display: inline-block` is a bit of both. The box stays in the line, but width and height work.\n\nSo a link with `display: inline-block` can be 200px wide, like a button.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Four properties you will see in examples',
      body: '- `border-radius: 12px` rounds the corners of a box.\n- `text-align: center` puts the text in the middle of its box.\n- `line-height: 20px` sets how high each line of text is.\n- `font-family: system-ui` chooses the font, here the one your computer uses itself.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Margins above and below can overlap',
      body: 'Two paragraphs, one with a 24px bottom margin and one with a 16px top margin, end up 24px apart, not 40px. The larger margin wins. Left and right margins never overlap like this.',
    },
    {
      kind: 'summary',
      points: [
        'Every element is a box: content, padding, border and margin, from the inside out.',
        'By default, width means only the content, so padding and border make the box bigger.',
        'box-sizing: border-box makes width mean the whole box, which is much easier to plan.',
        'Padding is space inside the border; margin is see-through space outside it.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Setting `width: 300px` and adding padding, then wondering why the box is wider than 300px.', why: 'By default, width covers only the content. Padding and border are added on top.', fix: 'Use `box-sizing: border-box`, or take the padding and border away from the width yourself.' },
    { mistake: 'Using margin when you wanted the background colour to fill the space.', why: 'Margin is see-through: it sits outside the border. Only padding shows the box\'s background.', fix: 'Use padding for space inside the coloured area, and margin for space between boxes.' },
    { mistake: 'Setting a width on a link or a `<span>` and seeing no change.', why: 'They are inline elements, which ignore width and height.', fix: 'Add `display: inline-block` to the element, or set the width on the block element around it.' },
    { mistake: 'Expecting two vertical margins to add up.', why: 'Top and bottom margins between blocks overlap: the larger one wins.', fix: 'Put the space on one side only, such as margin-bottom on every block.' },
  ],
  realWorld: [
    'Most modern sites start their CSS with `* { box-sizing: border-box; }`, so that widths mean what designers expect.',
    'Designers measure spacing in padding and margin, often in steps such as 4, 8, 16 and 32 pixels.',
    'The browser\'s inspector draws a box diagram for each element, with the content, padding, border and margin in different colours.',
  ],
  activities: [
    {
      kind: 'order',
      id: 'layers-order',
      title: 'Inside Out',
      brief: 'Drag the layers of a box into order, from the middle of the box to the outside.',
      difficulty: 1,
      xp: 70,
      hints: ['The text is in the very middle.', 'Margin is the only layer outside the border.'],
      items: [
        { id: 'content', label: 'Content', detail: 'The text or picture itself' },
        { id: 'padding', label: 'Padding', detail: 'Space that shows the background colour' },
        { id: 'border', label: 'Border', detail: 'The line around the box' },
        { id: 'margin', label: 'Margin', detail: 'See-through space between boxes' },
      ],
      orderingRules: [
        { before: 'content', after: 'padding', reason: 'Padding surrounds the content, inside the border.' },
        { before: 'padding', after: 'border', reason: 'The border is drawn around the padding.' },
        { before: 'border', after: 'margin', reason: 'Margin is outside the border, keeping other boxes away.' },
      ],
    },
    {
      kind: 'page',
      id: 'pack-the-ticket',
      title: 'Give the Ticket Some Room',
      brief: 'A concert ticket is squeezed: no space, no line around it. Add its layers one by one, from the inside to the outside. Each job is one line in styles.css.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Write your lines inside the curly brackets of `.ticket`. Job 1 is `padding: 20px;`.',
        'Job 2 sets the thickness, the style and the colour: `border: 2px solid navy;`.',
        'Space below, outside the border, is `margin-bottom: 30px;`. For job 4, write `margin: 0;` inside the rule for `h2`.',
      ],
      starter: {
        html: '<div class="ticket">\n  <h2>Jazz Night</h2>\n  <p>Friday at eight. Row 3, seat 12.</p>\n</div>\n<p class="info">Doors open at seven.</p>\n',
        css: 'body {\n  font-family: system-ui, sans-serif;\n}\n\n.ticket {\n  background: rgb(255, 244, 214);\n\n  /* 1. 20px of space inside the ticket, on all four sides. */\n\n  /* 2. A border: 2px thick, solid, navy. */\n\n  /* 3. 30px of space below the ticket, outside its border. */\n}\n\nh2 {\n  /* 4. Take away the margin that the browser gives the heading. */\n}\n',
      },
      solution: {
        html: '<div class="ticket">\n  <h2>Jazz Night</h2>\n  <p>Friday at eight. Row 3, seat 12.</p>\n</div>\n<p class="info">Doors open at seven.</p>\n',
        css: 'body {\n  font-family: system-ui, sans-serif;\n}\n\n.ticket {\n  background: rgb(255, 244, 214);\n  padding: 20px;\n  border: 2px solid navy;\n  margin-bottom: 30px;\n}\n\nh2 {\n  margin: 0;\n}\n',
      },
      tests: [
        { id: 'padding-left', description: 'There are 20px of padding at the left', render: { check: 'style', selector: '.ticket', property: 'padding-left', equals: '20px' } },
        { id: 'padding-top', description: 'There are 20px of padding at the top', render: { check: 'style', selector: '.ticket', property: 'padding-top', equals: '20px' } },
        { id: 'border', description: 'The border is 2px thick', render: { check: 'style', selector: '.ticket', property: 'border-top-width', equals: '2px' } },
        { id: 'border-colour', description: 'The border is navy, which the browser calls rgb(0, 0, 128)', render: { check: 'style', selector: '.ticket', property: 'border-top-color', equals: 'rgb(0, 0, 128)' } },
        { id: 'margin', description: 'There are 30px of margin below the ticket', render: { check: 'style', selector: '.ticket', property: 'margin-bottom', equals: '30px' } },
        { id: 'heading', description: 'The heading has no margin at the top any more', render: { check: 'style', selector: 'h2', property: 'margin-top', equals: '0px' } },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'page',
      id: 'card-300',
      title: 'Make the Cards Exactly 300px',
      brief: 'The design says each card is 300px wide in total, border included, with its padding and border kept. Fix the width with box-sizing, then add 16px of space below each card.',
      difficulty: 2,
      xp: 150,
      hints: [
        'Right now the card is 300 + 20 + 20 + 4 + 4 = 348px wide, because width covers only the content.',
        'Add `box-sizing: border-box;` to the .card rule, so that width means the whole box.',
        'Space outside the border is margin: `margin-bottom: 16px;`.',
      ],
      starter: {
        html: '<div class="card">\n  <h2>Night Train</h2>\n  <p>Sleep in Paris, wake up in Vienna.</p>\n</div>\n<div class="card">\n  <h2>Ferry</h2>\n  <p>Island hopping, one sunset at a time.</p>\n</div>\n',
        css: 'body {\n  font-family: system-ui, sans-serif;\n}\n\n.card {\n  width: 300px;\n  padding: 20px;\n  border: 4px solid rgb(51, 102, 153);\n  background: rgb(240, 246, 255);\n\n  /* 1. The card must be 300px wide in total, border included.\n        Keep the width, padding and border, and fix it with box-sizing. */\n\n  /* 2. Put 16px of space below each card, outside its border. */\n}\n',
      },
      solution: {
        html: '<div class="card">\n  <h2>Night Train</h2>\n  <p>Sleep in Paris, wake up in Vienna.</p>\n</div>\n<div class="card">\n  <h2>Ferry</h2>\n  <p>Island hopping, one sunset at a time.</p>\n</div>\n',
        css: 'body {\n  font-family: system-ui, sans-serif;\n}\n\n.card {\n  width: 300px;\n  padding: 20px;\n  border: 4px solid rgb(51, 102, 153);\n  background: rgb(240, 246, 255);\n  box-sizing: border-box;\n  margin-bottom: 16px;\n}\n',
      },
      tests: [
        { id: 'width', description: 'Each card is exactly 300px wide, border included', render: { check: 'size', selector: '.card', width: 300, all: true } },
        { id: 'inner', description: 'The text inside has 252px left: 300 minus the padding and border', render: { check: 'size', selector: '.card p', width: 252, all: true } },
        { id: 'padding', description: 'The 20px padding is kept', render: { check: 'style', selector: '.card', property: 'padding-left', equals: '20px', all: true } },
        { id: 'border', description: 'The 4px border is kept', render: { check: 'style', selector: '.card', property: 'border-left-width', equals: '4px', all: true } },
        { id: 'margin', description: 'Each card has 16px of margin below it', render: { check: 'style', selector: '.card', property: 'margin-bottom', equals: '16px', all: true } },
        check('sizing', 'The fix uses box-sizing: border-box', fail('!/box-sizing\\s*:\\s*border-box/.test($t.css)', '"There is no box-sizing: border-box in styles.css yet."')),
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'box-check',
      title: 'Measure the Box',
      brief: 'Work out the real size of each box, and choose the right kind of space.',
      difficulty: 2,
      xp: 110,
      passThreshold: 0.8,
      hints: ['With content-box, add padding and border on both sides to the width.', 'With border-box, the width already includes them.'],
      questions: [
        {
          id: 'q1', type: 'fill', style: 'fill-gap',
          prompt: 'With the default content-box, how many pixels wide is this box on screen, border included?',
          code: '.box {\n  width: 200px;\n  padding: 10px;\n  border: 2px solid black;\n}',
          codeLanguage: 'css',
          accept: ['224', '224px'],
          explanation: '200 for the content, plus 10 + 10 padding, plus 2 + 2 border: 224px.',
        },
        {
          id: 'q2', type: 'fill', style: 'fill-gap',
          prompt: 'The same box gets `box-sizing: border-box`. How many pixels wide is it now?',
          code: '.box {\n  width: 200px;\n  padding: 10px;\n  border: 2px solid black;\n  box-sizing: border-box;\n}',
          codeLanguage: 'css',
          accept: ['200', '200px'],
          explanation: 'With border-box, width is the whole box. The content shrinks to 176px to make room.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'You want the blue background of a button to stretch further around its text. Which property do you change?',
          options: [
            { id: 'a', text: 'padding' },
            { id: 'b', text: 'margin', feedback: 'Margin is outside the border and see-through, so the blue would not grow.' },
            { id: 'c', text: 'width of the border', feedback: 'A thicker border is a thicker line, not more blue background.' },
          ],
          correct: ['a'],
          explanation: 'Padding is inside the border, so it shows the box\'s background colour.',
        },
        {
          id: 'q4', type: 'choice', style: 'code-reading',
          prompt: 'How much padding does the left side get?',
          code: '.tag {\n  padding: 4px 12px;\n}',
          codeLanguage: 'css',
          options: [
            { id: 'a', text: '4px', feedback: 'With two values, the first is top and bottom.' },
            { id: 'b', text: '12px' },
            { id: 'c', text: 'Nothing: two values are not allowed', feedback: 'One to four values are all allowed.' },
          ],
          correct: ['b'],
          explanation: 'Two values mean top and bottom, then left and right. So the left gets 12px.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'You set `width: 200px` on a link, but it does not get any wider. Why?',
          options: [
            { id: 'a', text: 'Links are inline elements, which ignore width' },
            { id: 'b', text: 'The width needs border-box', feedback: 'box-sizing changes what width means, but inline elements ignore width completely.' },
            { id: 'c', text: 'Widths only work in percent', feedback: 'Widths in pixels work fine on block elements such as paragraphs.' },
          ],
          correct: ['a'],
          explanation: 'Inline elements such as links sit inside a line of text, and ignore width and height.',
        },
        {
          id: 'q6', type: 'choice', style: 'code-reading',
          prompt: 'How far apart are these two paragraphs?',
          code: '.first  { margin-bottom: 24px; }\n.second { margin-top: 16px; }',
          codeLanguage: 'css',
          options: [
            { id: 'a', text: '40px', feedback: 'Top and bottom margins between blocks overlap instead of adding up.' },
            { id: 'b', text: '24px' },
            { id: 'c', text: '16px', feedback: 'When margins overlap, the larger one wins, not the smaller.' },
          ],
          correct: ['b'],
          explanation: 'Vertical margins between blocks overlap, and the larger one wins: 24px.',
        },
      ],
    },
  ],
  masteryRequires: ['card-300', 'box-check'],
};

export const feCssLessons: Record<TopicId, Lesson> = {
  'fe.selectors': selectors,
  'fe.specificity': specificity,
  'fe.box-model': boxModel,
};
