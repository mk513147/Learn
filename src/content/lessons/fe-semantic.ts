import type { Lesson, TopicId } from '../types';
import { check, fail } from './proj-kit';

/**
 * HTML, CSS & Frontend Fundamentals: fe.semantic-html, fe.accessibility.
 *
 * Written for complete beginners (docs/product/content-style-guide.md).
 * `npm test` checks every string for forward references and long sentences,
 * and runs every page lab's script checks; `npm run check:page-labs` proves
 * each page lab in a real browser.
 *
 * These topics build only on HTML Structure, so they use no JavaScript. The
 * `<header>` element shares its name with HTTP headers, so each lesson that
 * mentions it defines it as a new word.
 */

/** True when no heading skips a level on the way down: h1, then h2, then h3. */
const HEADINGS_IN_ORDER = [
  'const heads = $t.all("h1, h2, h3, h4, h5, h6"); const levels = heads.map((h) => Number(h.tagName[1]));',
  fail('levels.length === 0', '"There are no headings on the page."'),
  fail('levels[0] !== 1', '"The first heading is an h" + levels[0] + ". It should be the h1."'),
  'const jump = levels.findIndex((l, i) => i > 0 && l > levels[i - 1] + 1);',
  fail('jump > 0', '"An h" + levels[jump] + " (" + heads[jump].textContent.trim() + ") comes after an h" + levels[jump - 1] + ". That skips a level."'),
].join(' ');

/** Words on a control that must be a real button. */
const realButton = (words: string) =>
  fail(`$t.all("div").some((d) => d.textContent.trim() === "${words}")`, `"${words} is still a div."`)
  + fail(`!$t.all("button").some((b) => b.textContent.trim() === "${words}")`, `"There is no button with the word ${words}."`);

/* ================================================================== */
/* fe.semantic-html                                                     */
/* ================================================================== */

const semanticHtml: Lesson = {
  estimatedMinutes: 40,
  objectives: [
    { id: 'o1', text: 'Choose the element that says what a part of the page is, not just how it looks.' },
    { id: 'o2', text: 'Mark out a page with header, nav, main, article, aside and footer.' },
    { id: 'o3', text: 'Order headings from h1 down without skipping a level.' },
    { id: 'o4', text: 'Explain why a real button beats a div that looks like one.' },
  ],
  newTerms: [
    { term: 'semantic HTML', plain: 'HTML where each element says what its part of the page is: a menu, an article, a button.', concept: 'semantic-html' },
    { term: 'div', plain: 'A plain box with no meaning of its own. Useful for grouping things, but it tells nobody what is inside.' },
    { term: 'span', plain: 'Like a div, but for a few words inside a line of text. It has no meaning of its own either.' },
    { term: 'header', plain: 'The `<header>` element: the top part of a page, with its name or logo. Not the same as a heading.', concept: 'headers' },
    { term: 'landmark', plain: 'A big named region of a page, such as the menu or the main content, that people can jump straight to.', concept: 'semantic-html' },
    { term: 'heading level', plain: 'How important a heading is: `<h1>` is the page title, `<h2>` starts a section, `<h3>` a part of that section.' },
    { term: 'Tab key', plain: 'The key at the left of the keyboard with two arrows on it. In a browser it moves you to the next link or button.' },
    { term: 'screen reader', plain: 'A program that reads a page aloud, for people who cannot see the screen. It uses the page\'s elements to explain it.', concept: 'accessibility' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A page is laid out like a newspaper',
      intro: 'Open any newspaper and you know where things are, without reading a word. Semantic HTML gives a web page the same clear parts.',
      pairs: [
        { icon: '📰', everyday: 'The name across the top of the front page', idea: 'The [[header]]: the page\'s name and logo' },
        { icon: '📑', everyday: 'The list of sections: News, Sport, Weather', idea: '`<nav>`: the menu of links to other pages' },
        { icon: '🗞️', everyday: 'The main story that fills the page', idea: '`<main>`: the content this page is really about' },
        { icon: '📄', everyday: 'One complete story you could cut out and keep', idea: '`<article>`: a piece that makes sense on its own' },
        { icon: '📌', everyday: 'A box at the side: "Also today"', idea: '`<aside>`: extra content beside the main story' },
        { icon: '🔖', everyday: 'The small print at the very bottom', idea: '`<footer>`: contact details, copyright, links' },
      ],
      limits: 'A newspaper\'s look tells you its parts. On the web, the look comes from CSS, and some people never see it at all. So the parts must be named in the HTML itself.',
    },
    {
      kind: 'text',
      heading: 'Say what it is, not how it looks',
      body: 'You can build a whole page from [[div|divs]] and make it look fine. But a div says nothing about what it holds.\n\n[[semantic HTML|Semantic HTML]] uses elements whose names carry meaning. `<nav>` says "this is the menu". `<button>` says "you can press this".\n\nThe browser, search sites and [[screen reader|screen readers]] all read those names. A pile of divs leaves them guessing.',
    },
    {
      kind: 'code',
      heading: 'The same page, twice',
      language: 'html',
      code: '<!-- Before: only divs -->\n<div class="top">Hill Walks</div>\n<div class="menu">...</div>\n<div class="content">...</div>\n\n<!-- After: every part has a name -->\n<header>Hill Walks</header>\n<nav>...</nav>\n<main>...</main>',
      caption: 'The three dots stand for more HTML. Only the names of the elements changed, in the start tag and in the end tag. Both versions can look the same. Only the second one tells the browser which part is the menu.',
    },
    {
      kind: 'steps',
      heading: 'Which element for which part?',
      steps: [
        { title: '`<header>`', detail: 'The top of the page: its name, its logo.' },
        { title: '`<nav>`', detail: 'The menu. The name is short for navigation, which means finding your way.' },
        { title: '`<main>`', detail: 'The part this page is really about. A page has only one.' },
        { title: '`<article>`', detail: 'One piece that makes sense on its own, such as a news story or a recipe.' },
        { title: '`<section>`', detail: 'One part of something bigger, with its own heading, such as "Opening times" on a shop page.' },
        { title: '`<aside>`', detail: 'Something extra beside the main content, such as the weather next to a story.' },
        { title: '`<footer>`', detail: 'The bottom of the page: who made it, contact details.' },
      ],
    },
    {
      kind: 'preview',
      heading: 'The parts of a page',
      intro: 'This page uses semantic elements. Choose "Name the parts" to see each one marked out. The links have the address `#`, which stands for "no real page yet".',
      html: '<header><h1>Hill Walks</h1></header>\n<nav><a href="#">Home</a> · <a href="#">Routes</a> · <a href="#">Maps</a></nav>\n<main>\n  <article>\n    <h2>The Ridge Path</h2>\n    <p>A short walk with a long view.</p>\n  </article>\n  <aside><h2>Weather</h2><p>Dry and bright.</p></aside>\n</main>\n<footer>Made by the walking club</footer>',
      css: 'body { font-family: system-ui, sans-serif; margin: 10px 14px; }\nh1 { margin: 0; font-size: 1.4em; }\nh2 { font-size: 1.05em; margin: 0 0 4px; }\np { margin: 0; }\nheader, nav, main, article, aside, footer { margin: 6px 0; }',
      variants: [
        { label: 'As drawn', css: '', note: 'On its own, the page looks plain. The meaning is there all the same, in the element names.' },
        {
          label: 'Name the parts',
          css: 'header, nav, main, article, aside, footer { outline: 2px solid #d6336c; outline-offset: 2px; padding: 4px 6px; }\nheader::before, nav::before, main::before, article::before, aside::before, footer::before { display: block; font: bold 11px monospace; color: #d6336c; }\nheader::before { content: "<header>"; }\nnav::before { content: "<nav>"; }\nmain::before { content: "<main>"; }\narticle::before { content: "<article>"; }\naside::before { content: "<aside>"; }\nfooter::before { content: "<footer>"; }',
          note: 'Each region has its own element. A screen reader can list these regions and jump straight to the one you want.',
        },
      ],
    },
    {
      kind: 'text',
      heading: 'Headings make an outline',
      body: 'Headings are the page\'s table of contents. Each one has a [[heading level]]:\n\n- Use one `<h1>` for the title of the page.\n- Start each section with an `<h2>`.\n- Use `<h3>` for a part inside an `<h2>` section, and so on.\n\nGoing back up is fine: an `<h2>` can follow an `<h3>`. But never skip down, from `<h2>` straight to `<h4>`.',
    },
    {
      kind: 'pipeline',
      heading: 'How a screen reader finds its way',
      intro: 'Step through how someone who cannot see the screen gets around a semantic page.',
      stages: [
        { name: 'Arrive', detail: 'The [[screen reader]] reads the page title from the `<title>` tag, so you know where you are.', view: '🔊 "Hill Walks: The Ridge Path"' },
        { name: 'List the landmarks', detail: 'A key press lists every [[landmark]]. Each one comes from a semantic element. The screen reader has its own words for some: it calls the header "banner".', view: 'banner      (header)\nnavigation  (nav)\nmain        (main)\ncontent info (footer)' },
        { name: 'Jump to main', detail: 'You skip the menu and go straight to the main content, like glancing at the middle of a newspaper.', view: '→ main\n  The Ridge Path…' },
        { name: 'List the headings', detail: 'Another key press lists the headings, indented by level. It works like a table of contents.', view: 'h1 Hill Walks\n  h2 The Ridge Path\n  h2 Weather' },
        { name: 'Press a button', detail: 'A real `<button>` is announced as "button". You can reach it with the [[Tab key]] and press it with Enter.', view: '🔊 "Subscribe, button"' },
      ],
    },
    {
      kind: 'code',
      heading: 'An outline in HTML',
      language: 'html',
      code: '<h1>Hill Walks</h1>\n  <h2>The Ridge Path</h2>\n    <h3>What to bring</h3>\n    <h3>How to get there</h3>\n  <h2>The Lake Path</h2>',
      caption: 'The two h3 headings belong to The Ridge Path. Then an h2 starts the next section. The spaces at the start of the lines are only there to show the levels.',
    },
    {
      kind: 'text',
      heading: 'Buttons, links and divs',
      body: 'Pick the element by what it does:\n\n- A **link** `<a href>` takes you to another page or place.\n- A **button** `<button>` does something on this page: send, open, close.\n- A **div** does nothing. It only groups things. A [[span]] does the same for a few words in a line.\n\nA div styled to look like a button is a trap. You cannot reach it with the Tab key, Enter does not press it, and screen readers do not call it a button.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Never pick a heading for its size',
      body: 'Do not use `<h4>` because you want small bold text. The level says how important the heading is. Choose the right level, and change the size later with CSS.',
    },
    {
      kind: 'summary',
      points: [
        'Semantic HTML uses elements that say what each part is: header, nav, main, article, aside, footer.',
        'A div says nothing. Use it only to group things when no element with a meaning fits.',
        'Use one h1, then h2 for sections and h3 inside them. Never skip a level on the way down.',
        'Links go somewhere; buttons do something. A div that looks like a button is not one.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Building every part of the page from divs with class names like "menu" and "footer".', why: 'Class names mean nothing to the browser or a screen reader. Only element names do.', fix: 'Use `<nav>`, `<footer>` and the other semantic elements. Keep the class names for styling if you like.' },
    { mistake: 'Skipping heading levels, such as an `<h1>` followed by an `<h4>`.', why: 'People who move by headings think they missed a section. The outline of the page stops making sense.', fix: 'Go down one level at a time. If the heading looks too big, change its size with CSS.' },
    { mistake: 'Using a `<div>` or a `<span>` as a button.', why: 'It cannot be reached with Tab, Enter does not press it, and screen readers do not say it is a button.', fix: 'Use `<button>`. It does all of that for free.' },
    { mistake: 'Putting more than one `<main>` on a page.', why: 'There is only one main part. Two leave readers unsure where the real content starts.', fix: 'Use one `<main>`. Group the pieces inside it with `<article>` or `<section>`.' },
  ],
  realWorld: [
    'News sites wrap each story in `<article>`, so reading apps can show it on its own, without menus and adverts.',
    'Search sites use headings and main content to work out what a page is about, which helps it be found.',
    'Many people use screen readers every day. They move around sites by landmarks and headings, just as you skim with your eyes.',
  ],
  activities: [
    {
      kind: 'match',
      id: 'semantic-match',
      title: 'Which Element Fits?',
      brief: 'Drag each element onto the part of a page it is made for.',
      difficulty: 1,
      xp: 80,
      hints: ['`<nav>` is short for navigation: getting around the site.', '`<aside>` is for content beside the main story, such as a box of related links.'],
      targets: [
        { id: 'top', label: 'The site name and logo at the top' },
        { id: 'menu', label: 'The menu of links to the other pages' },
        { id: 'main', label: 'The main content of this page' },
        { id: 'story', label: 'A blog post that makes sense on its own' },
        { id: 'side', label: 'A box of related links beside the post' },
        { id: 'bottom', label: 'Copyright and contact details at the bottom' },
        { id: 'action', label: 'Something you press to send a message' },
      ],
      cards: [
        { id: 'c-header', label: '<header>', targetId: 'top', wrongFeedback: '`<header>` is the top part of the page, with its name or logo.' },
        { id: 'c-nav', label: '<nav>', targetId: 'menu', wrongFeedback: '`<nav>` holds the menu of links for getting around.' },
        { id: 'c-main', label: '<main>', targetId: 'main', wrongFeedback: '`<main>` wraps the content the page is really about. There is only one.' },
        { id: 'c-article', label: '<article>', targetId: 'story', wrongFeedback: '`<article>` is a complete piece you could share on its own, like a post or a story.' },
        { id: 'c-aside', label: '<aside>', targetId: 'side', wrongFeedback: '`<aside>` is extra content beside the main story.' },
        { id: 'c-footer', label: '<footer>', targetId: 'bottom', wrongFeedback: '`<footer>` is the small print at the bottom.' },
        { id: 'c-button', label: '<button>', targetId: 'action', wrongFeedback: '`<button>` is for doing something on this page, like sending.' },
      ],
    },
    {
      kind: 'page',
      id: 'rename-the-boxes',
      title: 'Rename the Boxes',
      brief: 'The page of a small tea shop is built from divs. Give five boxes a better name. Each job changes one element: its start tag and its end tag.',
      difficulty: 1,
      xp: 50,
      hints: [
        'For job 1, `<div>` becomes `<header>` and `</div>` becomes `</header>`. Leave the h1 inside it alone.',
        'Job 2 works the same way with `<nav>`, and job 3 with `<main>`. The end tag of job 3 is near the bottom, after the button.',
        'For job 4, the line becomes `<h2>Green tea</h2>`. For job 5, it becomes `<button>Order</button>`.',
      ],
      starter: {
        html: '<!-- 1. The top of the page: make this div a header. -->\n<div>\n  <h1>Tea Corner</h1>\n</div>\n\n<!-- 2. The menu: make this div a nav. -->\n<div>\n  <a href="#">Home</a>\n  <a href="#">Teas</a>\n</div>\n\n<!-- 3. What the page is about: make this div a main. -->\n<div>\n  <!-- 4. An h4 after an h1 skips two levels. Make it an h2. -->\n  <h4>Green tea</h4>\n  <p>Light and fresh.</p>\n\n  <!-- 5. People press this: make it a real button. -->\n  <div>Order</div>\n\n<!-- This is the end tag of job 3. -->\n</div>\n',
      },
      solution: {
        html: '<header>\n  <h1>Tea Corner</h1>\n</header>\n\n<nav>\n  <a href="#">Home</a>\n  <a href="#">Teas</a>\n</nav>\n\n<main>\n  <h2>Green tea</h2>\n  <p>Light and fresh.</p>\n\n  <button>Order</button>\n</main>\n',
      },
      tests: [
        check('header', 'The name of the shop sits in a <header>', fail('$t.count("header") === 0', '"There is no header on the page yet."') + fail('$t.text("header") !== "Tea Corner"', '"The header holds: " + $t.text("header").slice(0, 60) + ". Is its end tag </header>?"')),
        check('nav', 'The two links sit in a <nav>', fail('$t.count("nav") === 0', '"There is no nav on the page yet."') + fail('$t.count("nav a") !== 2 || $t.count("nav p") > 0', '"The nav should hold the two links and nothing else. Is its end tag </nav>?"')),
        check('main', 'The tea and the button sit in one <main>', fail('$t.count("main") !== 1', '"The page has " + $t.count("main") + " main elements."') + fail('!$t.text("main").includes("Light and fresh.") || !$t.text("main").includes("Order")', '"The main holds: " + $t.text("main").slice(0, 60)')),
        check('heading', 'Green tea is a heading of level 2 (h2)', fail('$t.text("h2") !== "Green tea"', '$t.count("h2") === 0 ? "There is no h2 on the page yet." : "The h2 holds: " + $t.text("h2").slice(0, 60)')),
        check('button', 'Order is a real <button>', realButton('Order')),
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'page',
      id: 'semantic-page',
      title: 'Give the Page Its Parts',
      brief: 'This page is built only from divs. Replace them with semantic elements, fix the headings, and turn the fake button into a real one. The file styles.css only holds the colours: leave it as it is.',
      difficulty: 2,
      xp: 150,
      hints: [
        'Swap each div for the element that matches its class: `<div class="site-top">` becomes `<header class="site-top">`. Remember to change the end tag too.',
        'The site name should be the only `<h1>`. The article and the side box each start with an `<h2>`.',
        'Make the subscribe box a real `<button>`: `<button class="subscribe">Subscribe</button>`.',
      ],
      starter: {
        html: '<!DOCTYPE html>\n<html lang="en">\n  <head>\n    <title>Hill Walks</title>\n  </head>\n  <body>\n    <div class="site-top">\n      <div class="site-name">Hill Walks</div>\n    </div>\n    <div class="menu">\n      <a href="#">Home</a>\n      <a href="#">Routes</a>\n      <a href="#">Maps</a>\n    </div>\n    <div class="content">\n      <div class="post">\n        <h3>The Ridge Path</h3>\n        <p>A short walk with a long view over the valley.</p>\n        <div class="subscribe">Subscribe</div>\n      </div>\n      <div class="side">\n        <h4>Weather</h4>\n        <p>Dry and bright all day.</p>\n      </div>\n    </div>\n    <div class="bottom">Made by the walking club</div>\n  </body>\n</html>\n',
        css: 'body { font-family: system-ui, sans-serif; margin: 0; }\n.site-top { background: #2b2d42; color: white; padding: 12px 16px; }\n.site-name, h1 { margin: 0; font-weight: bold; }\n.menu { padding: 8px 16px; background: #edf2f4; }\n.menu a { margin-right: 12px; }\n.content { padding: 8px 16px; }\n.side { border-left: 4px solid #8d99ae; padding-left: 10px; }\n.subscribe { display: inline-block; background: #ef233c; color: white; padding: 6px 12px; border: 0; border-radius: 6px; font: inherit; }\n.bottom { padding: 12px 16px; color: #555; }\n',
      },
      solution: {
        html: '<!DOCTYPE html>\n<html lang="en">\n  <head>\n    <title>Hill Walks</title>\n  </head>\n  <body>\n    <header class="site-top">\n      <h1 class="site-name">Hill Walks</h1>\n    </header>\n    <nav class="menu">\n      <a href="#">Home</a>\n      <a href="#">Routes</a>\n      <a href="#">Maps</a>\n    </nav>\n    <main class="content">\n      <article class="post">\n        <h2>The Ridge Path</h2>\n        <p>A short walk with a long view over the valley.</p>\n        <button class="subscribe">Subscribe</button>\n      </article>\n      <aside class="side">\n        <h2>Weather</h2>\n        <p>Dry and bright all day.</p>\n      </aside>\n    </main>\n    <footer class="bottom">Made by the walking club</footer>\n  </body>\n</html>\n',
        css: 'body { font-family: system-ui, sans-serif; margin: 0; }\n.site-top { background: #2b2d42; color: white; padding: 12px 16px; }\n.site-name, h1 { margin: 0; font-weight: bold; }\n.menu { padding: 8px 16px; background: #edf2f4; }\n.menu a { margin-right: 12px; }\n.content { padding: 8px 16px; }\n.side { border-left: 4px solid #8d99ae; padding-left: 10px; }\n.subscribe { display: inline-block; background: #ef233c; color: white; padding: 6px 12px; border: 0; border-radius: 6px; font: inherit; }\n.bottom { padding: 12px 16px; color: #555; }\n',
      },
      tests: [
        check('header', 'A <header> at the top holds the site name as the page\'s only h1', fail('$t.count("header") === 0', '"There is no header on the page yet."') + fail('$t.count("h1") !== 1', '"The page has " + $t.count("h1") + " h1 headings. The site name should be the only one."') + fail('$t.text("header h1") !== "Hill Walks"', '"The h1 is not the site name inside the header. It holds: " + $t.text("h1")')),
        check('nav', 'The menu links sit inside a <nav>', fail('$t.count("nav") === 0', '"There is no nav on the page yet."') + fail('$t.count("nav a") < 3', '"The nav holds " + $t.count("nav a") + " links."')),
        check('main', 'There is exactly one <main>, and the post inside it is an <article> with an h2', fail('$t.count("main") !== 1', '"The page has " + $t.count("main") + " main elements."') + fail('$t.count("main article") !== 1', '"The main holds " + $t.count("main article") + " article elements."') + fail('$t.text("main article h2") !== "The Ridge Path"', '"The article should start with the h2 The Ridge Path."')),
        check('aside', 'The weather box is an <aside>', fail('$t.count("aside") !== 1', '"The page has " + $t.count("aside") + " aside elements."') + fail('!$t.text("aside").includes("Weather")', '"The aside does not hold the weather."')),
        check('footer', 'The small print at the bottom is a <footer>', fail('$t.count("footer") !== 1', '"The page has " + $t.count("footer") + " footer elements."') + fail('!$t.text("footer").includes("walking club")', '"The footer does not hold the last line of the page."')),
        check('order', 'Headings go down one level at a time: h1, then h2', HEADINGS_IN_ORDER),
        check('button', 'Subscribe is a real <button>, not a div', realButton('Subscribe')),
        { id: 'big', description: 'The site name is drawn as a main heading, at full size', render: { check: 'style', selector: 'header h1', property: 'font-size', equals: '32px' } },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'semantic-check',
      title: 'Meaning, Not Looks',
      brief: 'Read each piece of HTML and decide which element says what the part really is.',
      difficulty: 2,
      xp: 110,
      passThreshold: 0.8,
      hints: ['Ask "what is this part?", not "how should it look?".', 'Links go somewhere; buttons do something here.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'Which is the best way to mark up the menu of links at the top of a site?',
          options: [
            { id: 'a', text: '<div class="nav">…links…</div>', feedback: 'The class name means nothing to the browser. Use the element made for menus.' },
            { id: 'b', text: '<nav>…links…</nav>' },
            { id: 'c', text: '<footer>…links…</footer>', feedback: '`<footer>` is for the bottom of the page, not the main menu.' },
          ],
          correct: ['b'],
          explanation: '`<nav>` says "this is a menu for getting around", so people can jump straight to it or skip past it.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'What is wrong with these headings?',
          code: '<h1>Recipes</h1>\n<h4>Soups</h4>\n<h4>Cakes</h4>',
          codeLanguage: 'html',
          options: [
            { id: 'a', text: 'Nothing: h4 is a good size for these', feedback: 'The level is about importance, not size. Size comes from CSS.' },
            { id: 'b', text: 'They skip from h1 to h4; the sections should be h2' },
            { id: 'c', text: 'A page may only have one heading', feedback: 'A page has one h1, but can have many h2 and h3 headings.' },
          ],
          correct: ['b'],
          explanation: 'Each section under the h1 starts with an h2. Skipping levels makes people think they missed part of the page.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'A "Send" control is made from `<div class="btn">Send</div>`. Someone who uses only the keyboard presses Tab. What happens?',
          options: [
            { id: 'a', text: 'Tab reaches it, and Enter presses it', feedback: 'A div is not in the Tab order, and Enter does nothing on it.' },
            { id: 'b', text: 'Tab skips right past it, so they cannot send' },
            { id: 'c', text: 'The browser turns it into a button by itself', feedback: 'The browser only knows what the element name says. A div is just a box.' },
          ],
          correct: ['b'],
          explanation: 'A real `<button>` can be reached with Tab and pressed with Enter or Space. A div cannot.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept',
          prompt: 'Which part of a blog page fits `<article>` best?',
          options: [
            { id: 'a', text: 'One blog post, which makes sense on its own' },
            { id: 'b', text: 'The menu of links to other pages', feedback: 'That is `<nav>`.' },
            { id: 'c', text: 'The copyright line at the very bottom', feedback: 'That is `<footer>`.' },
          ],
          correct: ['a'],
          explanation: 'An article is a complete piece you could share or print on its own.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept',
          prompt: 'How many `<main>` elements should a page have?',
          options: [
            { id: 'a', text: 'One' },
            { id: 'b', text: 'One for each article', feedback: 'Wrap the articles in a single main. Each piece inside it can be an article.' },
            { id: 'c', text: 'None: main is only for styling', feedback: 'main has a meaning: "the content this page is about".' },
          ],
          correct: ['a'],
          explanation: 'There is only one main part of a page, so there is one `<main>`. People jump straight to it.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'You want "Read the full guide" to open another page. Which element fits?',
          options: [
            { id: 'a', text: '<button>Read the full guide</button>', feedback: 'Buttons do things on this page. Going to another page is a link\'s job.' },
            { id: 'b', text: '<a href="/guide">Read the full guide</a>' },
            { id: 'c', text: '<div>Read the full guide</div>', feedback: 'A div does nothing when clicked, and has no address.' },
          ],
          correct: ['b'],
          explanation: 'A link goes somewhere, so it has an href. A button does something on the current page.',
        },
      ],
    },
  ],
  masteryRequires: ['semantic-page', 'semantic-check'],
};

/* ================================================================== */
/* fe.accessibility                                                     */
/* ================================================================== */

const accessibility: Lesson = {
  estimatedMinutes: 45,
  objectives: [
    { id: 'o1', text: 'Explain who accessibility helps, and how people use the web without a mouse or without sight.' },
    { id: 'o2', text: 'Give every picture alt text and every form field a label.' },
    { id: 'o3', text: 'Make every control work with the keyboard by using real buttons and links.' },
    { id: 'o4', text: 'Use ARIA only where HTML has no element for the job, such as a name for an icon button.' },
    { id: 'o5', text: 'Spot text that is too small or too faint to read.' },
  ],
  newTerms: [
    { term: 'accessibility', plain: 'Making a page work for everyone, including people who use a keyboard, a screen reader or zoom.', concept: 'accessibility' },
    { term: 'screen reader', plain: 'A program that reads the page aloud, for people who cannot see the screen.', concept: 'accessibility' },
    { term: 'keyboard focus', plain: 'The one element that is ready for the keyboard right now. Tab moves focus to the next link, button or field. The browser draws an outline around it.' },
    { term: 'form field', plain: 'A place to type or choose something, such as `<input>` for a short line of text.' },
    { term: 'id', plain: 'An attribute that gives one element a name of its own, such as `id="email"`. No other element on the page may have the same one.' },
    { term: 'placeholder', plain: 'Pale example text inside an empty field. It disappears as soon as you type.' },
    { term: 'label', plain: 'The `<label>` element: the visible name of a form field, tied to it so screen readers read them together.' },
    { term: 'accessible name', plain: 'What a screen reader calls an element: a button\'s text, a picture\'s alt text, a field\'s label.' },
    { term: 'role', plain: 'What kind of thing an element is: a button, a link, a heading. A screen reader says it after the name.' },
    { term: 'ARIA', plain: 'Extra attributes, such as aria-label, that give a screen reader information HTML cannot. Use them only when no element fits.', concept: 'accessibility' },
    { term: 'contrast', plain: 'How different the text colour is from the background. Faint grey on white has low contrast and is hard to read.' },
    { term: 'WCAG', plain: 'The Web Content Accessibility Guidelines: the rule book most countries and companies use to check a site.', concept: 'accessibility' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A web page is like a public building',
      intro: 'A good public building works for everyone: people in wheelchairs, people who cannot see, people pushing a pram. [[accessibility|Accessibility]] does the same for web pages.',
      pairs: [
        { icon: '♿', everyday: 'A ramp beside the steps', idea: 'Every control works with the keyboard, not only the mouse' },
        { icon: '🔤', everyday: 'Signs in braille next to each door', idea: 'Alt text and labels a [[screen reader]] can read aloud' },
        { icon: '🪧', everyday: 'Clear signposts: "Exit", "Lifts", "Floor 2"', idea: 'Landmarks and headings to find your way around' },
        { icon: '💡', everyday: 'Bright lighting and big, clear lettering', idea: 'Text with strong [[contrast]], large enough to read' },
        { icon: '🔘', everyday: 'A lift button you can find by touch', idea: 'A real `<button>`, which every tool knows how to press' },
      ],
      limits: 'A building is fixed once it is built. A web page can change every day, so accessibility is checked again with every change, not once.',
    },
    {
      kind: 'text',
      heading: 'Who it helps',
      body: 'Around one person in six lives with a disability. Many use the web differently:\n\n- People who cannot see use a [[screen reader]], which reads the page aloud.\n- People who cannot use a mouse move with the keyboard: Tab, Enter and the arrow keys.\n- People with low vision zoom the page to twice its size or more.\n\nIt helps everyone else too. Think of reading in bright sunlight, or holding a baby in one arm.',
    },
    {
      kind: 'sequence',
      heading: 'Pressing a button without a mouse',
      intro: 'Follow someone using the keyboard and a screen reader on a page with a real button, then with a fake one.',
      lanes: [
        { id: 'person', label: 'Ana', icon: '👩', sub: 'uses the keyboard' },
        { id: 'reader', label: 'Screen reader', icon: '🔊', sub: 'reads aloud' },
        { id: 'page', label: 'The page', icon: '📄', sub: 'the HTML' },
      ],
      steps: [
        { from: 'person', to: 'page', label: 'Tab', note: 'Ana presses Tab. [[keyboard focus|Keyboard focus]] moves to the next link, button or field.' },
        { from: 'page', to: 'reader', label: '<button>Join</button>', note: 'Focus lands on a real button. The page tells the screen reader its name and what it is.' },
        { from: 'reader', to: 'person', label: '"Join, button"', note: 'The screen reader says the button\'s [[accessible name]] and its [[role]]. Ana knows she can press it.', tone: 'good' },
        { from: 'person', to: 'page', label: 'Enter', note: 'Ana presses Enter, and the button does its job.', tone: 'good' },
        { from: 'person', to: 'page', label: 'Tab', note: 'Now try a page where "Join" is a `<div>` styled to look like a button.' },
        { from: 'page', to: 'reader', label: '(skipped)', note: 'Focus jumps straight past the div. It is just a box, so it is not in the Tab order.', tone: 'bad' },
        { from: 'reader', to: 'person', label: '"Footer, Contact us"', note: 'Ana never hears about the Join button. For her, it is not there at all.', tone: 'bad' },
      ],
    },
    {
      kind: 'text',
      heading: 'Five habits that fix most problems',
      body: '- **Alt text on pictures.** Describe what the picture shows. A purely decorative picture gets `alt=""`, so screen readers skip it.\n- **A label for every field.** Tie a `<label>` to its field. A [[placeholder]] inside the box is not enough: it disappears as you type.\n- **Real buttons and links.** They work with Tab, Enter and screen readers for free.\n- **Link text that makes sense alone.** Screen reader users often list all the links. Ten links called "click here" tell them nothing.\n- **The language of the page.** Write `<html lang="en">` for English. A screen reader then uses the right voice, instead of reading English as if it were French.',
    },
    {
      kind: 'text',
      heading: 'How a label is tied to its field',
      body: 'A [[form field]] is made with `<input>`. It is an empty element, so it has no end tag.\n\nGive the field an [[id]], a name of its own. Then write the same name in the **for** attribute of the [[label]]. Now the two belong together.\n\nThe `type` attribute says what people type in the field. With `type="email"`, a phone shows a keyboard with the @ sign.',
    },
    {
      kind: 'code',
      heading: 'Labels, alt text and a named icon button',
      language: 'html',
      code: '<!-- The label\'s "for" matches the field\'s id -->\n<label for="email">Email address</label>\n<input id="email" type="email">\n\n<!-- Describe the picture; skip ones that are only decoration -->\n<img src="team.jpg" alt="Our five volunteers at the river clean-up">\n<img src="swirl.png" alt="">\n\n<!-- An icon has no words, so give the button a name -->\n<button aria-label="Close">✕</button>',
      caption: 'Clicking a label also puts the cursor in its field, which helps people with shaky hands. The `aria-label` gives the ✕ button a name a screen reader can say.',
    },
    {
      kind: 'text',
      heading: 'Text that people can read',
      body: 'Two things make text hard to read: small letters and faint colours. Normal text in a browser is 16 pixels high, written `16px`. Try not to go below that for text people need.\n\n[[contrast|Contrast]] is measured as a number. Text in the same colour as its background scores 1 to 1, so nobody can see it. Black on white scores 21 to 1, the most there is. Normal text needs at least 4.5 to 1.',
    },
    {
      kind: 'code',
      heading: 'Where sizes and colours are written',
      language: 'css',
      code: '.note {\n  color: #c8c8c8;    /* light grey letters */\n  font-size: 13px;   /* small letters */\n}',
      caption: 'This is CSS, from the file styles.css. You learn it in its own topic, so for now you only change values. `.note` means every element with `class="note"`. `#c8c8c8` is a code for a light grey, and `#333333` is a dark grey.',
    },
    {
      kind: 'preview',
      heading: 'Can you read this?',
      intro: 'Text needs strong [[contrast]] with its background. Try each version.',
      html: '<h2>Opening times</h2>\n<p class="note">Monday to Friday, 9am to 5pm. Closed on public holidays.</p>',
      css: 'body { font-family: system-ui, sans-serif; margin: 12px 16px; }\nh2 { margin: 0 0 6px; }',
      variants: [
        { label: 'Faint grey', css: '.note { color: #c8c8c8; font-size: 13px; }', note: 'Light grey on white, and small: many people cannot read this at all. It fails the [[WCAG]] contrast rule.' },
        { label: 'Dark and larger', css: '.note { color: #3d3d3d; font-size: 17px; }', note: 'Dark grey on white, at a comfortable size. Its contrast is about 10 to 1, far above the 4.5 to 1 that the rule asks for.' },
      ],
    },
    {
      kind: 'text',
      heading: 'ARIA: only when HTML has no answer',
      body: '[[ARIA]] attributes start with `aria-` or are called `role`. They add information for screen readers. They do not change how a page works.\n\nThe first rule of ARIA is: do not use ARIA if an HTML element does the job. `<button>` beats `<div role="button">`, because the div still cannot be reached with Tab.\n\nGood uses are small: `aria-label` names a button that has only an icon.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Test it yourself in two minutes',
      body: 'Put the mouse away and press **Tab** through the page. Can you reach and use everything? Can you always see where focus is?\n\nThen zoom to 200% with **Ctrl and +** (on a Mac, **Command and +**). Is everything still readable, with nothing cut off?',
    },
    {
      kind: 'summary',
      points: [
        'Accessibility means everyone can use the page: with a keyboard, a screen reader or zoom.',
        'Give pictures alt text that describes them, and give every form field a label.',
        'Use real buttons and links, so Tab and Enter work. Write link text that makes sense on its own.',
        'Use ARIA only when no HTML element fits, such as aria-label on an icon button.',
        'Keep text large enough, with strong contrast against its background.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Using placeholder text instead of a label.', why: 'The placeholder vanishes as soon as you type, and is often too faint to read. Some screen readers skip it.', fix: 'Add a `<label>` tied to the field with matching for and id values. Keep a placeholder only as an extra example.' },
    { mistake: 'Adding `role="button"` to a div instead of using a button.', why: 'The role only changes what a screen reader says. The div still cannot be reached with Tab or pressed with Enter.', fix: 'Use `<button>`. It comes with the keyboard support built in.' },
    { mistake: 'Writing alt="image of a photo" or the file name as alt text.', why: 'Screen readers already say it is a picture. The file name tells nobody what it shows.', fix: 'Describe what matters in the picture in a few words. For pure decoration, use alt="".' },
    { mistake: 'Removing the focus outline because it looks untidy.', why: 'Keyboard users then cannot see where they are on the page.', fix: 'Keep the outline, or design a clearer one of your own. Never remove it without a replacement.' },
  ],
  realWorld: [
    'In many countries, public services and large shops must meet the WCAG rules by law, and are checked against them.',
    'Captions were made for deaf viewers, yet most people watching videos on their phones have them switched on.',
    'Teams test with real screen readers, such as NVDA on Windows and VoiceOver on Apple devices, before a big launch.',
  ],
  activities: [
    {
      kind: 'match',
      id: 'a11y-fix-match',
      title: 'Problem and Fix',
      brief: 'Drag each fix onto the problem it solves.',
      difficulty: 2,
      xp: 90,
      hints: ['Think about who meets each problem: someone who cannot see, or someone who cannot use a mouse.', 'An icon button has no words, so something else must give it a name.'],
      targets: [
        { id: 'pic', label: 'A screen reader says only "image" for a photo' },
        { id: 'field', label: 'A screen reader says "edit text" with no idea what to type' },
        { id: 'tab', label: 'Tab skips right past the "Buy" control' },
        { id: 'icon', label: 'A button shows only a ✕ and is read as "button"' },
        { id: 'links', label: 'The list of links says "click here" five times' },
        { id: 'faint', label: 'Light grey text on white is hard to read' },
      ],
      cards: [
        { id: 'c-alt', label: 'Add alt text that describes it', targetId: 'pic', wrongFeedback: 'Alt text is what a screen reader says for a picture.' },
        { id: 'c-label', label: 'Tie a <label> to the field', targetId: 'field', wrongFeedback: 'A label gives a field its name.' },
        { id: 'c-button', label: 'Use a real <button>', targetId: 'tab', wrongFeedback: 'Real buttons are in the Tab order. Divs are not.' },
        { id: 'c-aria', label: 'Add aria-label="Close"', targetId: 'icon', wrongFeedback: 'An icon has no words, so aria-label gives the button its name.' },
        { id: 'c-text', label: 'Say where each link goes', targetId: 'links', wrongFeedback: 'Link text should make sense on its own, out of the page.' },
        { id: 'c-contrast', label: 'Use darker text', targetId: 'faint', wrongFeedback: 'Stronger contrast makes text readable for more people.' },
      ],
    },
    {
      kind: 'page',
      id: 'a11y-warm-up',
      title: 'Five Small Repairs',
      brief: 'The page of a choir has five problems, one in each job. Jobs 1 to 4 are in index.html. Job 5 is in styles.css, where you change one value.',
      difficulty: 1,
      xp: 50,
      hints: [
        'For job 1, write a few words between the quotes: `alt="The choir singing in a church"`.',
        'For job 2, the **for** of the label must be the same word as the `id` of the field: `<label for="phone">`.',
        'For job 3, change both tags: `<button>Sign up</button>`. For job 4, the start tag becomes `<button aria-label="Search">`.',
        'For job 5, open styles.css and write `#333333` instead of `#cccccc`.',
      ],
      starter: {
        html: '<h1>Town Choir</h1>\n\n<!-- 1. Describe the picture between the quotes of alt.\n        It shows the choir singing in a church. -->\n<img src="choir.jpg" alt="">\n\n<!-- 2. Tie the label to the field: write the id of the field\n        between the quotes of for. -->\n<label for="">Phone number</label>\n<input id="phone">\n\n<!-- 3. Make this div a real button. -->\n<div>Sign up</div>\n\n<!-- 4. This button shows only a picture of a magnifying glass.\n        Add aria-label="Search" to its start tag. -->\n<button>🔍</button>\n\n<!-- 5. This text is too faint. Repair it in styles.css. -->\n<p class="note">We sing every Tuesday at seven.</p>\n',
        css: 'body {\n  font-family: system-ui, sans-serif;\n}\n\n/* 5. Make the letters dark grey: change #cccccc to #333333. */\n.note {\n  color: #cccccc;\n}\n',
      },
      solution: {
        html: '<h1>Town Choir</h1>\n\n<img src="choir.jpg" alt="The choir singing in a church">\n\n<label for="phone">Phone number</label>\n<input id="phone">\n\n<button>Sign up</button>\n\n<button aria-label="Search">🔍</button>\n\n<p class="note">We sing every Tuesday at seven.</p>\n',
        css: 'body {\n  font-family: system-ui, sans-serif;\n}\n\n.note {\n  color: #333333;\n}\n',
      },
      tests: [
        check('alt', 'The picture has alt text of at least two words', fail('$t.count("img") === 0', '"The picture is gone. Press Reset to get it back."') + fail('($t.attr("img", "alt") || "").trim().split(/\\s+/).length < 2', '"The alt text is: \\"" + ($t.attr("img", "alt") || "") + "\\""')),
        check('label', 'The label is tied to the phone field', fail('!$t.q("input") || !$t.q("label")', '"The label or the field is gone. Press Reset to get it back."') + fail('$t.q("input").labels.length === 0', '"The label has for=\\"" + ($t.attr("label", "for") || "") + "\\", but the field has id=\\"" + ($t.attr("input", "id") || "") + "\\"."')),
        check('button', 'Sign up is a real <button>', realButton('Sign up')),
        check('name', 'The search button has a name that a screen reader can say', 'const icon = $t.all("button").find((b) => b.textContent.includes("🔍"));' + fail('!icon', '"The button with the magnifying glass is gone. Press Reset to get it back."') + fail('(icon.getAttribute("aria-label") || "").trim() === ""', '"The search button has no aria-label yet."')),
        { id: 'contrast', description: 'The note stands out from the white page: a contrast of at least 4.5 to 1', render: { check: 'contrast', selector: '.note', min: 4.5 } },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'page',
      id: 'a11y-page',
      title: 'Fix the Sign-up Page',
      brief: 'This sign-up page looks fine with a mouse, but many people cannot use it. Fix every problem the checks list.',
      difficulty: 3,
      xp: 180,
      hints: [
        'Start at the top: the `<html>` tag needs `lang="en"`, and the logo needs alt text that names the club.',
        'Give each field a label: `<label for="name">Your name</label>` before `<input id="name">`. The for and the id must match.',
        'Turn the Join div into `<button class="join">Join</button>`, give the ✕ button `aria-label="Close"`, and change "click here" to words such as "Read the club rules".',
        'The headings jump from h1 to h4: make them h2. In styles.css, set the small print to `font-size: 16px`.',
      ],
      starter: {
        html: '<!DOCTYPE html>\n<html>\n  <head>\n    <title>Join the Book Club</title>\n  </head>\n  <body>\n    <button class="close">✕</button>\n    <img class="logo" src="logo.png">\n    <h1>Join the Book Club</h1>\n    <h4>Your details</h4>\n    <input id="name" placeholder="Your name">\n    <input id="email" type="email" placeholder="Email address">\n    <div class="join">Join</div>\n    <h4>Before you join</h4>\n    <p>To read the club rules, <a href="/rules">click here</a>.</p>\n    <p class="small-print">We never share your email address.</p>\n  </body>\n</html>\n',
        css: 'body { font-family: system-ui, sans-serif; margin: 16px; }\nlabel, input { display: block; margin: 4px 0; }\ninput { padding: 6px; }\n.join { display: inline-block; margin-top: 10px; background: #2b6cb0; color: white; padding: 8px 16px; border: 0; border-radius: 6px; font: inherit; }\n.close { float: right; }\n.small-print { font-size: 10px; color: #555; }\n',
      },
      solution: {
        html: '<!DOCTYPE html>\n<html lang="en">\n  <head>\n    <title>Join the Book Club</title>\n  </head>\n  <body>\n    <button class="close" aria-label="Close">✕</button>\n    <img class="logo" src="logo.png" alt="Book Club logo: an open book">\n    <h1>Join the Book Club</h1>\n    <h2>Your details</h2>\n    <label for="name">Your name</label>\n    <input id="name" placeholder="Your name">\n    <label for="email">Email address</label>\n    <input id="email" type="email" placeholder="Email address">\n    <button class="join">Join</button>\n    <h2>Before you join</h2>\n    <p>Please <a href="/rules">read the club rules</a> first.</p>\n    <p class="small-print">We never share your email address.</p>\n  </body>\n</html>\n',
        css: 'body { font-family: system-ui, sans-serif; margin: 16px; }\nlabel, input { display: block; margin: 4px 0; }\ninput { padding: 6px; }\n.join { display: inline-block; margin-top: 10px; background: #2b6cb0; color: white; padding: 8px 16px; border: 0; border-radius: 6px; font: inherit; }\n.close { float: right; }\n.small-print { font-size: 16px; color: #555; }\n',
      },
      tests: [
        check('lang', 'The <html> tag says which language the page is in', fail('($t.q("html").getAttribute("lang") || "").trim() === ""', '"The html tag has no lang attribute yet."')),
        check('alt', 'The logo has alt text of at least two words', fail('!$t.q("img.logo")', '"The logo is gone. Press Reset to get it back."') + fail('$t.attr("img.logo", "alt") === null', '"The logo has no alt attribute yet."') + fail('$t.attr("img.logo", "alt").trim().split(/\\s+/).length < 2', '"The alt text of the logo is: \\"" + $t.attr("img.logo", "alt") + "\\""') + fail('!$t.all("img").every((i) => i.hasAttribute("alt"))', '"One picture has no alt attribute."')),
        check('labels', 'Every form field has a label tied to it', fail('$t.count("input") < 2', '"The page should have two fields, but it has " + $t.count("input") + "."') + 'const bare = $t.all("input").find((i) => i.labels.length === 0 || i.labels[0].textContent.trim() === "");' + fail('bare', '"The field with id=\\"" + bare.id + "\\" has no label with words in it."')),
        check('join', 'Join is a real <button>, so Tab and Enter reach it', realButton('Join')),
        check('close', 'The ✕ button has a name a screen reader can say', fail('!$t.q("button.close")', '"The ✕ button is gone. Press Reset to get it back."') + fail('($t.attr("button.close", "aria-label") || "").trim() === ""', '"The ✕ button has no aria-label yet."')),
        check('order', 'Headings go down one level at a time: h1, then h2', HEADINGS_IN_ORDER),
        check('links', 'Every link says where it goes (no "click here")', 'const vague = $t.all("a").find((a) => /^(click here|here|read more|more)?$/i.test(a.textContent.trim()));' + fail('$t.count("a") === 0', '"The link to the club rules is gone."') + fail('vague', '"A link says only: \\"" + vague.textContent.trim() + "\\""')),
        { id: 'size', description: 'The small print is large enough to read: 16px or more', render: { check: 'number', selector: '.small-print', property: 'font-size', min: 16 } },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'a11y-check',
      title: 'Pages for Everyone',
      brief: 'Decide what helps people who use a keyboard, a screen reader or zoom.',
      difficulty: 2,
      xp: 120,
      passThreshold: 0.8,
      hints: ['Ask: can someone who cannot see, or cannot use a mouse, still do this?', 'If an HTML element does the job, it beats ARIA.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'Which is the best alt text for a photo of a red bike leaning on a fence, in a "Bike for sale" advert?',
          options: [
            { id: 'a', text: 'alt="image"', feedback: 'Screen readers already say it is a picture. "image" adds nothing.' },
            { id: 'b', text: 'alt="bike-photo-01.jpg"', feedback: 'A file name tells nobody what the picture shows.' },
            { id: 'c', text: 'alt="Red bike for sale, leaning on a fence"' },
          ],
          correct: ['c'],
          explanation: 'Good alt text says what matters in the picture, in a few words.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'Which field is properly labelled?',
          options: [
            { id: 'a', text: '<input id="city" placeholder="City">', feedback: 'The placeholder vanishes as you type, and is not a real label.' },
            { id: 'b', text: '<label for="city">City</label> <input id="city">' },
            { id: 'c', text: '<p>City</p> <input id="city">', feedback: 'The text is near the field, but nothing ties the two together.' },
          ],
          correct: ['b'],
          explanation: 'The label\'s for value matches the field\'s id, so they are tied together. Screen readers read the label with the field.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading',
          prompt: 'This button shows only a magnifying glass picture, drawn with CSS. A screen reader says just "button". What fixes it best?',
          code: '<button class="search-icon"></button>',
          codeLanguage: 'html',
          options: [
            { id: 'a', text: '<button class="search-icon" aria-label="Search"></button>' },
            { id: 'b', text: '<div role="button" class="search-icon"></div>', feedback: 'The div loses keyboard support, and still has no name.' },
            { id: 'c', text: 'Make the icon bigger', feedback: 'Size helps people who can see. A screen reader still has no words to say.' },
          ],
          correct: ['a'],
          explanation: 'The icon has no words, so `aria-label` gives the button a name: "Search, button".',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'A screen reader user lists all the links on a page and hears "click here, click here, click here". What is the fix?',
          options: [
            { id: 'a', text: 'Write link text that says where each link goes' },
            { id: 'b', text: 'Make the links bold', feedback: 'Bold text looks different, but sounds the same.' },
            { id: 'c', text: 'Remove the links', feedback: 'The links are useful. They just need better words.' },
          ],
          correct: ['a'],
          explanation: '"Read the club rules" makes sense on its own, even out of the page.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept',
          prompt: 'When should you reach for ARIA?',
          options: [
            { id: 'a', text: 'On every element, to be safe', feedback: 'Wrong ARIA can make a page worse. Use it only where it is needed.' },
            { id: 'b', text: 'Only when no HTML element can do the job' },
            { id: 'c', text: 'To make a div work like a button', feedback: 'role="button" does not add keyboard support. Use a real button.' },
          ],
          correct: ['b'],
          explanation: 'The first rule of ARIA: if an HTML element does the job, use the element.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'A designer asks you to remove the outline that appears around buttons when you press Tab. What should you say?',
          options: [
            { id: 'a', text: 'Fine, nobody needs it', feedback: 'Keyboard users need it to see where they are.' },
            { id: 'b', text: 'Keep it, or replace it with an outline that is just as clear' },
            { id: 'c', text: 'Remove it, but only on the home page', feedback: 'Keyboard users visit the home page too.' },
          ],
          correct: ['b'],
          explanation: 'The focus outline shows keyboard users where they are. Never remove it without a clear replacement.',
        },
      ],
    },
  ],
  masteryRequires: ['a11y-page', 'a11y-check'],
};

export const feSemanticLessons: Record<TopicId, Lesson> = {
  'fe.semantic-html': semanticHtml,
  'fe.accessibility': accessibility,
};
