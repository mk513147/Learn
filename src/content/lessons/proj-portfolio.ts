import type { Lesson, PageActivity, PageFiles } from '../types';
import { check, drawn, fail } from './proj-kit';

/**
 * Guided project 2: a portfolio page, in HTML and CSS only. The words, colours
 * and fonts are the learner's own, so the checks measure what every good page
 * has (contrast, sizes, columns, no sideways scrolling) and never ask for one
 * certain look.
 */

const HTML1_START = `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>My page</title>
    <link rel="stylesheet" href="styles.css">
  </head>
  <body>
    <!-- Step 1: the parts of your page.
         header:  your name in an h1, one line about you, and a nav
         main:    three sections, each with an id and an h2:
                  id="about", id="projects" and id="contact"
         footer:  one line, such as the year

         The nav has a link to each section.
         #projects has three articles, each with an h3 and a p.
         #contact has a link that starts an email.
         Do not forget the language of the page, and its title. -->
  </body>
</html>
`;

const article = (title: string, text: string, tags: string[], link: string, deep: boolean, story: boolean) => {
  const pad = deep ? '          ' : '        ';
  return `${pad}<article>
${pad}  <h3>${title}</h3>
${pad}  <p>${text}</p>
${story ? `${pad}  <ul class="tags">
${tags.map((t) => `${pad}    <li>${t}</li>\n`).join('')}${pad}  </ul>
${pad}  <a href="https://example.com/${title.toLowerCase().replaceAll(' ', '-')}">${link}</a>
` : ''}${pad}</article>
`;
};

const PROJECTS: [title: string, short: string, story: string, tags: string[], link: string][] = [
  ['Quiz Night', 'A quiz game with my own questions.', 'My friends wanted a quiz for the train. I built one that shuffles its questions and says what was wrong. I learned to plan a program in small steps.', ['JavaScript', 'Functions'], 'Play Quiz Night'],
  ['Garden Club', 'A page for the garden club in my street.', 'The club had only a paper list. Now new members find the next meeting on their phone. I learned to put the most important thing first.', ['HTML', 'CSS'], 'Visit the Garden Club page'],
  ['Recipe Cards', 'Seven family recipes, easy to read while cooking.', 'My aunt cooks with her phone on the table. So the text is big, and every step is short. I learned to test a page with a real person.', ['HTML', 'CSS', 'Design'], 'Read the Recipe Cards'],
];

function page({ cards = false, stories = false, everyone = false } = {}): string {
  const articles = PROJECTS.map(([title, short, story, tags, link]) => article(title, stories ? story : short, tags, link, cards, stories)).join('');
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Sam Rivera: web developer</title>
    <link rel="stylesheet" href="styles.css">
  </head>
  <body>
${everyone ? '    <a class="skip" href="#content">Skip to the content</a>\n' : ''}    <header>
      <h1>Sam Rivera</h1>
      <p>I build small, friendly websites.</p>
      <nav>
        <a href="#about">About me</a>
        <a href="#projects">Projects</a>
        <a href="#contact">Contact</a>
      </nav>
    </header>
    <main${everyone ? ' id="content"' : ''}>
      <section id="about">
        <h2>About me</h2>
        <p>I worked in a bakery for six years. There I learned to start early and to check everything twice. Now I do the same with code.</p>
      </section>
      <section id="projects">
        <h2>Projects</h2>
${cards ? '        <div class="cards">\n' : ''}${articles}${cards ? '        </div>\n' : ''}      </section>
      <section id="contact">
        <h2>Contact</h2>
        <p>Do you have a project for me? <a href="mailto:sam@example.com">Write to sam@example.com</a></p>
      </section>
    </main>
    <footer>
      <p>Made by Sam Rivera</p>
    </footer>
  </body>
</html>
`;
}

const CSS1 = `/* Step 1 happens in index.html. Your styles start in step 2. */
`;

const CSS2_START = `${CSS1}
/* Step 2: easy to read, and yours.
   Choose your own font and colours. Every page needs these:
     text of at least 16px, with a line height of at least 1.5
     lines that are not too long: main is at most 760px wide
     main in the middle of a wide screen
     an h1 that is bigger than every h2
     enough contrast between each text and what is behind it */
`;

const CSS2_DONE = `${CSS1}
/* Step 2: easy to read, and yours. */
body {
  margin: 0;
  font-family: system-ui, sans-serif;
  font-size: 18px;
  line-height: 1.6;
  color: #1f2937;
  background-color: #f8fafc;
}

header, main, footer {
  max-width: 720px;
  margin: 0 auto;
  padding: 16px;
}

h1 {
  margin: 24px 0 0;
  font-size: 40px;
  line-height: 1.2;
}

h2 {
  margin: 32px 0 8px;
  font-size: 26px;
}

a {
  color: #1d4ed8;
}
`;

const CSS3_START = `${CSS2_DONE}
/* Step 3: cards that fit every screen.
   First, in index.html: put your three articles into one <div class="cards">.
   Then, here:
     a phone shows one card per row
     a wide screen shows two or three next to each other
     each card has space inside, and there is a gap between the cards
     the links of the nav stand in one row, with space between them */
`;

const CSS3_DONE = `${CSS2_DONE}
/* Step 3: cards that fit every screen. */
nav {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.cards {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
}

article {
  padding: 16px;
  background-color: #ffffff;
  border: 1px solid #cbd5e1;
  border-radius: 12px;
}

article h3 {
  margin: 0;
}

@media (min-width: 640px) {
  .cards {
    grid-template-columns: 1fr 1fr;
  }
}
`;

const CSS4_START = `${CSS3_DONE}
/* Step 4: tell the story of each project.
   First, in index.html, in each article:
     a text that says for whom it is, what you did, and what you learned
     a <ul class="tags"> with the tools you used
     a link whose words say where it goes
   Then style the tags here, without bullet points. */
`;

const CSS4_DONE = `${CSS3_DONE}
/* Step 4: tell the story of each project. */
.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 0 0 12px;
  padding: 0;
  list-style: none;
}

.tags li {
  padding: 2px 10px;
  font-size: 16px;
  color: #3730a3;
  background-color: #e0e7ff;
  border-radius: 999px;
}
`;

const CSS5_START = `${CSS4_DONE}
/* Step 5: a page for everyone.
   Make it work well without a mouse, and for big thumbs.
   What is missing? The checks give you the list. */
`;

const CSS5_DONE = `${CSS4_DONE}
/* Step 5: a page for everyone. */
a:focus-visible {
  outline: 3px solid #b45309;
  outline-offset: 2px;
}

.skip {
  position: absolute;
  left: -999px;
  padding: 8px 16px;
  background-color: #ffffff;
}

.skip:focus {
  left: 16px;
}

nav a {
  padding: 10px 0;
}
`;

const files = (html: string, css: string): PageFiles => ({ html, css });

function step(a: Pick<PageActivity, 'id' | 'title' | 'brief' | 'hints' | 'tests' | 'difficulty' | 'continues'>, starter: PageFiles, solution: PageFiles): PageActivity {
  return { kind: 'page', xp: 70, solutionAfterAttempts: 4, ...a, starter, solution };
}

/** Code for a check: the visible words of an element. */
const words = "const words = (e) => (e ? e.textContent.replace(/\\s+/g, ' ').trim() : '');";
const contrast = drawn('contrast', 'Every text stands out clearly from its background', { check: 'contrast', selector: 'body *', min: 4.5 });
const phone = drawn('phone', 'On a small phone (320px), nobody has to scroll sideways', { check: 'fits' }, 320);

const steps: PageActivity[] = [
  step({
    id: 'parts',
    title: 'Step 1: The Parts of Your Page',
    brief: 'Write the page in plain HTML, with your own words. Use a made-up name if you like. It will look plain at first, and that is fine.',
    difficulty: 2,
    hints: [
      'Begin with three empty elements inside the body: `<header>`, `<main>` and `<footer>`. Fill them one by one.',
      'A link to a section uses its id: `<a href="#about">About me</a>` goes to `<section id="about">`.',
      'No projects yet? You have built a quiz game. For the other two, describe pages that you would like to build.',
      'A link that starts an email looks like this: `<a href="mailto:you@example.com">Write to me</a>`.',
    ],
    tests: [
      check('page', 'The page says its language and has a title of its own', `${fail("!($t.attr('html', 'lang') || '').trim()", "'The html tag has no lang'")} ${fail("['', 'My page'].includes($t.text('title'))", "'Give the page a title of its own'")}`),
      check('name', 'The header has your name, in the only h1', `${fail("$t.count('h1') !== 1", "'There are ' + $t.count('h1') + ' h1 elements. A page needs exactly 1'")} ${fail("!$t.text('header h1')", "'The h1 is empty, or it is not in the header'")}`),
      check('frame', 'There is one main, and a footer with some words', `${fail("$t.count('main') !== 1", "'The page needs exactly 1 main'")} ${fail("!$t.text('footer')", "'The footer is missing or empty'")}`),
      check('sections', 'About, projects and contact each have a heading', `for (const id of ['about', 'projects', 'contact']) { ${fail("$t.count('main section#' + id) !== 1", "'main has no section with id=\"' + id + '\"'")} ${fail("!$t.text('#' + id + ' h2')", "'The section ' + id + ' has no h2'")} }`),
      check('nav', 'The nav leads to all three sections', `for (const id of ['about', 'projects', 'contact']) ${fail("!$t.text('nav a[href=\"#' + id + '\"]')", "'The nav has no link to #' + id")}`),
      check('projects', 'There are three projects, each with a name and a text', `${words} const all = $t.all('#projects article'); ${fail('all.length < 3', "'There are ' + all.length + ' of 3 articles in #projects'")} all.forEach((a, i) => { ${fail("!words(a.querySelector('h3')) || !words(a.querySelector('p'))", "'Project ' + (i + 1) + ' needs an h3 and a p with words'")} });`),
      check('email', 'The contact section has a link that starts an email', fail("!$t.text('#contact a[href^=\"mailto:\"]')", "'There is no link with mailto: in #contact'")),
    ],
  }, files(HTML1_START, CSS1), files(page(), CSS1)),

  step({
    id: 'look',
    continues: 'parts',
    title: 'Step 2: Easy to Read, and Yours',
    brief: 'Give the page your colours and your font. Any style is fine, as long as people can read it with ease.',
    difficulty: 2,
    hints: [
      'Set `font-family`, `font-size`, `line-height`, `color` and `background-color` on `body`. Everything inside takes them over.',
      '`max-width: 720px;` together with `margin: 0 auto;` keeps an element narrow and in the middle.',
      'Is a contrast too low? Make the text darker or the background lighter, until the check is happy.',
    ],
    tests: [
      drawn('size', 'The text in your sections is at least 16px', { check: 'number', selector: 'main p', property: 'font-size', min: 16, all: true }),
      drawn('height', 'Its lines have room: a line height of at least 24px', { check: 'number', selector: 'main p', property: 'line-height', min: 24, all: true }),
      drawn('width', 'On a wide screen, main is at most 760px wide', { check: 'size', selector: 'main', maxWidth: 760 }, 1200),
      drawn('middle', 'On a wide screen, main is in the middle', { check: 'centred', selector: 'main' }, 1200),
      check('own', 'The page has a font, a text colour and a background colour that you chose', `const css = $t.css.replace(/\\/\\*[\\s\\S]*?\\*\\//g, ''); for (const [name, rule] of [['font-family', /font(-family)?\\s*:/], ['color', /[{;\\s]color\\s*:/], ['background-color', /background(-color)?\\s*:/]]) ${fail('!rule.test(css)', "'Your CSS never sets ' + name")}`),
      drawn('h1', 'Your name is big: at least 32px', { check: 'number', selector: 'h1', property: 'font-size', min: 32 }),
      drawn('h2', 'The h2 headings are between 20px and 30px', { check: 'number', selector: 'h2', property: 'font-size', min: 20, max: 30, all: true }),
      contrast,
    ],
  }, files(page(), CSS2_START), files(page(), CSS2_DONE)),

  step({
    id: 'cards',
    continues: 'look',
    title: 'Step 3: Cards That Fit Every Screen',
    brief: 'Turn your projects into cards. On a phone they stand below each other. On a wide screen they stand side by side.',
    difficulty: 3,
    hints: [
      'Begin with the phone: `.cards` is a grid with one column, and it has a `gap`.',
      'Then add `@media (min-width: 640px)` with two columns.',
      'Something sticks out at 320px? Look for a fixed `width`. Use `max-width` instead.',
    ],
    tests: [
      check('wrapped', 'The three articles are inside one element with the class cards', fail("$t.count('#projects .cards > article') < 3", "'There are ' + $t.count('#projects .cards > article') + ' articles directly inside .cards'")),
      drawn('one', 'On a phone (360px), there is one card per row', { check: 'columns', selector: '.cards > article', equals: 1 }, 360),
      drawn('more', 'On a wide screen (1000px), cards stand side by side', { check: 'columns', selector: '.cards > article', atLeast: 2 }, 1000),
      drawn('inside', 'Each card has at least 12px of space inside', { check: 'number', selector: '.cards > article', property: 'padding-left', min: 12, all: true }),
      drawn('gap', 'There is a gap of at least 8px between the cards', { check: 'number', selector: '.cards', property: 'row-gap', min: 8 }),
      drawn('nav', 'The links of the nav stand in one row', { check: 'rows', selector: 'nav a', equals: 1 }, 800),
      phone,
      contrast,
    ],
  }, files(page(), CSS3_START), files(page({ cards: true }), CSS3_DONE)),

  step({
    id: 'stories',
    continues: 'cards',
    title: 'Step 4: Tell the Story',
    brief: 'A name alone does not show what you can do. Say for each project who needed it, what you built, and what you learned.',
    difficulty: 2,
    hints: [
      'Three short sentences are enough: the problem, your work, what you learned.',
      'Good link words still make sense when you read only the link, such as "Play Quiz Night".',
      '`list-style: none;` removes the bullet points. `flex-wrap: wrap;` lets the tags go on in the next line.',
    ],
    tests: [
      check('text', 'Each project tells its story in at least 80 characters', `${words} $t.all('.cards > article').forEach((a, i) => { const n = Array.from(a.querySelectorAll('p')).map(words).join(' ').length; ${fail('n < 80', "'The text of project ' + (i + 1) + ' has ' + n + ' of 80 characters'")} });`),
      check('tags', 'Each project names at least 2 tools or skills', `${words} $t.all('.cards > article').forEach((a, i) => { const n = Array.from(a.querySelectorAll('ul.tags li')).filter(words).length; ${fail('n < 2', "'Project ' + (i + 1) + ' has ' + n + ' of 2 tags'")} });`),
      check('links', 'Each project has a link that says where it goes', `${words} const seen = []; $t.all('.cards > article').forEach((a, i) => { const text = words(a.querySelector('a[href]')).toLowerCase(); ${fail('!text', "'Project ' + (i + 1) + ' has no link with words'")} ${fail("/^(click )?(here|link|more|read more|see more|view|open)[.!]?$/.test(text)", "'Somebody who hears only \"' + text + '\" does not know where it goes'")} ${fail('seen.includes(text)', "'Two links have the same words: ' + text")} seen.push(text); });`),
      drawn('bullets', 'The tags have no bullet points', { check: 'style', selector: '.tags', property: 'list-style-type', equals: 'none', all: true }),
      phone,
      contrast,
    ],
  }, files(page({ cards: true }), CSS4_START), files(page({ cards: true, stories: true }), CSS4_DONE)),

  step({
    id: 'everyone',
    continues: 'stories',
    title: 'Step 5: A Page for Everyone',
    brief: 'Put the mouse away. Can you still use your page? This time the checks are your list, and you find the way.',
    difficulty: 4,
    hints: [
      'The section "Without a mouse" above shows both new ideas.',
      'The skip link is the first thing in the body. Its `href` is the id that you give to `main`.',
    ],
    tests: [
      check('skip', 'The first link of the page jumps to main', `const first = $t.q('a[href]'); const main = $t.q('main'); ${fail("!main.getAttribute('id')", "'main needs an id, so that a link can jump to it'")} ${fail("first.getAttribute('href') !== '#' + main.getAttribute('id')", "'The first link goes to ' + first.getAttribute('href')")} ${fail("!first.textContent.trim()", "'The first link has no words'")}`),
      check('focus', 'Your CSS draws an outline around the link that has the focus', fail("!/:focus(-visible)?[^{}]*\\{[^}]*outline(-style|-width)?\\s*:\\s*(?!none|0)/.test($t.css.replace(/\\/\\*[\\s\\S]*?\\*\\//g, ''))", "'There is no rule with :focus-visible that sets an outline'")),
      check('order', 'No heading level is skipped', `let last = 0; for (const h of $t.all('h1, h2, h3, h4, h5, h6')) { const level = Number(h.tagName[1]); ${fail('level > last + 1', "'An h' + level + ' follows an h' + last + ': ' + h.textContent.trim()")} last = level; }`),
      drawn('thumb', 'The links of the nav are easy to hit: at least 8px of padding above the words', { check: 'number', selector: 'nav a', property: 'padding-top', min: 8, all: true }),
      drawn('thumb-below', 'And at least 8px below them', { check: 'number', selector: 'nav a', property: 'padding-bottom', min: 8, all: true }),
      phone,
      contrast,
    ],
  }, files(page({ cards: true, stories: true }), CSS5_START), files(page({ cards: true, stories: true, everyone: true }), CSS5_DONE)),
];

export const portfolio: Lesson = {
  estimatedMinutes: 150,
  objectives: [
    { id: 'o1', text: 'Build a whole page from an empty body, with the right element for each part.' },
    { id: 'o2', text: 'Choose fonts, sizes and colours that people can read with ease.' },
    { id: 'o3', text: 'Make one page fit a small phone and a wide screen.' },
    { id: 'o4', text: 'Write about your work so that others see what you can do.' },
    { id: 'o5', text: 'Check a page without a mouse, and repair what is missing.' },
  ],
  newTerms: [
    { term: 'portfolio', plain: 'A page that shows who you are and what you have made.' },
    { term: 'header', plain: 'The `<header>` element: the top part of a page, with its name. Not the same as a heading.', concept: 'headers' },
    { term: 'skip link', plain: 'A first link that jumps over the menu, straight to the content of a page.' },
    { term: ':focus-visible', plain: 'A CSS selector for the element that the keyboard has reached with Tab.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Your own shop window',
      intro: 'A shop window does not show everything in the shop. It shows a few good things, well lit, with a clear way to the door.',
      pairs: [
        { icon: '🪧', everyday: 'The name above the door', idea: 'Your name in the h1, and one line about you' },
        { icon: '🧥', everyday: 'Three good pieces, not thirty', idea: 'Three projects that you can talk about' },
        { icon: '💡', everyday: 'Good light', idea: 'Text that is big enough, with clear contrast' },
        { icon: '🚪', everyday: 'A door that everyone can open', idea: 'A page that works on a phone and without a mouse' },
      ],
      limits: 'You can rebuild a shop window once a week. You can change your page every day.',
    },
    {
      kind: 'text',
      heading: 'What you will build',
      body: 'You build your own [[portfolio]]: one page about you and your work. People who give you a job or a project look at a page like this first.\n\nThe quiz game had ready-made parts. This time, **every line is yours**. The words, the colours and the fonts are your choice too. The checks measure only what every good page needs.',
    },
    {
      kind: 'text',
      heading: 'Words before colours',
      body: 'Many people begin with colours. Then they write texts that fit the boxes. Do it the other way round.\n\nAnswer these questions on paper first:\n\n- **Who** will read this page?\n- What should they **remember** about you?\n- What should they **do** at the end? Write to you, most likely.\n\nA page with good words and plain looks still works. A pretty page without words does not.',
    },
    {
      kind: 'preview',
      heading: 'One project, told two ways',
      intro: 'Both cards show the same work. Which one would make you ask for more?',
      html: '<article>\n  <h3>Garden Club</h3>\n  <p class="short">A website I made.</p>\n  <p class="story">The club had only a paper list. Now new members find the next meeting on their phone. I learned to put the most important thing first.</p>\n</article>',
      css: 'article { max-width: 360px; padding: 16px; font-family: system-ui, sans-serif; line-height: 1.6; border: 1px solid #cbd5e1; border-radius: 12px; }\nh3 { margin: 0; }\np { margin: 8px 0 0; }',
      variants: [
        { label: 'Only a name', css: '.story { display: none; }', note: 'The reader learns nothing about you. Was it hard? Did anybody use it?' },
        { label: 'A story', css: '.short { display: none; }', note: 'The problem, the result and the lesson, in three sentences.' },
      ],
    },
    {
      kind: 'steps',
      heading: 'How to work',
      steps: [
        { title: 'Change one thing, then look', detail: 'The preview changes while you type. Read your own page as if you saw it for the first time.' },
        { title: 'Use your own words', detail: 'Do not copy our example. A page about somebody else is of no use to you.' },
        { title: 'Run the checks when it looks right to you', detail: 'They measure the page at several widths, from a small phone to a wide screen.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Without a mouse',
      body: 'Some people move through a page with the Tab key. It goes from link to link. Two small things help them, and you need both in step 5.\n\n**They must see where they are.** The link that Tab has reached needs a clear outline. In CSS, [[:focus-visible]] selects exactly this link.\n\n**They should not walk through the menu every time.** A [[skip link]] is the first link of the page. It jumps straight to the content.',
    },
    {
      kind: 'code',
      heading: 'Both ideas in code',
      language: 'html',
      code: '<style>\n  a:focus-visible { outline: 3px solid orange; }\n\n  /* Out of sight, until Tab reaches it */\n  .skip { position: absolute; left: -999px; }\n  .skip:focus { left: 16px; }\n</style>\n\n<a class="skip" href="#recipes">Skip to the recipes</a>\n<nav>...</nav>\n<main id="recipes">...</main>',
      caption: 'The skip link stands outside the screen. It comes in when somebody presses Tab.',
    },
    {
      kind: 'text',
      heading: 'When all five steps work',
      body: 'Take the page with you. On your computer, make a folder with two files, `index.html` and `styles.css`. Copy the text of each tab into its file. Then double-click `index.html`, and your browser shows it.\n\nNow make it better, without any checks:\n\n- Ask one person to look at it for ten seconds. What do they remember?\n- Look at it on a real phone.\n- Come back after every project in this app, and add it.\n\nIn later lessons you will learn how to put a page on the internet. Then this one is ready to go.',
    },
    {
      kind: 'summary',
      points: [
        'First the words, then the right elements, then the looks.',
        'Few colours, big enough text and short lines make a page easy to read.',
        'Begin with the phone. Then use the extra room of a wide screen.',
        'Say who needed it, what you did and what you learned.',
        'Try every page with the Tab key.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Showing ten half-finished projects.', why: 'People look at two or three. If those are weak, they stop.', fix: 'Pick three that you can explain well. Leave the others out.' },
    { mistake: 'Giving a box a fixed width, such as 700px.', why: 'A phone is about 360px wide. The box sticks out, and people must scroll sideways.', fix: 'Use `max-width: 700px`. The box can then get narrower.' },
    { mistake: 'Removing the outline because it does not look nice.', why: 'Without it, people who use the Tab key do not know where they are.', fix: 'Choose an outline that fits your colours, but keep one that is easy to see.' },
  ],
  realWorld: [
    'Many developers got their first job because of a small page with three projects that they could explain.',
    'Teams check contrast, text size and phone width with automatic tools, much like the checks in this project.',
    'In many countries, the websites of public offices must work without a mouse. It is the law.',
  ],
  activities: [
    {
      kind: 'order',
      id: 'plan',
      title: 'Plan Your Page',
      brief: 'Put the work in a good order, so that you never have to do a part twice.',
      difficulty: 1,
      xp: 40,
      hints: ['You can only choose an element for words that you already have.', 'A layout for wide screens is something extra on top of the one for phones.'],
      items: [
        { id: 'words', label: 'Write what you want to say' },
        { id: 'html', label: 'Give each part the right HTML element' },
        { id: 'look', label: 'Choose font, sizes and colours' },
        { id: 'wide', label: 'Put the cards side by side on wide screens' },
        { id: 'friend', label: 'Show the finished page to a friend' },
      ],
      orderingRules: [
        { before: 'words', after: 'html', reason: 'The words decide which parts the page needs.' },
        { before: 'html', after: 'look', reason: 'CSS needs elements that it can style.' },
        { before: 'look', after: 'wide', reason: 'The size of the text decides how much room a card needs.' },
        { before: 'wide', after: 'friend', reason: 'A friend can judge the page best when all parts are there.' },
      ],
    },
    ...steps,
    {
      kind: 'quiz',
      id: 'look-back',
      title: 'Look Back at Your Page',
      brief: 'Five questions about the choices you made.',
      difficulty: 2,
      xp: 80,
      hints: ['Think of the person who reads the page, not of the code.', 'Try it out on your own page if you are not sure.'],
      passThreshold: 0.8,
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading', codeLanguage: 'css', prompt: 'On a phone that is 360px wide, this page scrolls sideways. Which line is the reason?',
          code: 'main {\n  width: 720px;\n  margin: 0 auto;\n  padding: 16px;\n}',
          options: [
            { id: 'a', text: 'width: 720px;' },
            { id: 'b', text: 'margin: 0 auto;', feedback: 'It only shares out the free space left and right.' },
            { id: 'c', text: 'padding: 16px;', feedback: 'That is little space. Compare the big number with the phone.' },
          ],
          correct: ['a'], explanation: 'The box stays 720px wide on every screen. With `max-width`, it can shrink.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario', prompt: 'Your page has three links that all say "Read more". Who has a problem?',
          options: [
            { id: 'a', text: 'Nobody, the cards explain them', feedback: 'That is true only for people who see the cards.' },
            { id: 'b', text: 'People who let the page be read aloud, and hear only the links' },
            { id: 'c', text: 'People with a wide screen', feedback: 'The width changes nothing about the words.' },
          ],
          correct: ['b'], explanation: 'They hear "Read more" three times and cannot tell the links apart. Put the name of the project into each link.',
        },
        {
          id: 'q3', type: 'choice', style: 'concept', prompt: 'Why did you write the rules for the phone first, and then add `@media (min-width: 640px)`?',
          options: [
            { id: 'a', text: 'Browsers do not read a rule for wide screens if it comes first', feedback: 'They do read it. Think about how much you have to write.' },
            { id: 'b', text: 'One column is the simple case, and wide screens only add to it' },
            { id: 'c', text: 'Phones do not understand `@media`', feedback: 'They do. They simply do not use a rule that asks for more width.' },
          ],
          correct: ['b'], explanation: 'It is easier to add columns than to take them away again.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept', prompt: 'Light grey text on white looks elegant to you, but the contrast check fails. What do you do?',
          options: [
            { id: 'a', text: 'Keep it, because it is a matter of taste', feedback: 'Taste decides between colours that everyone can read.' },
            { id: 'b', text: 'Make the grey darker until the contrast is high enough' },
            { id: 'c', text: 'Make the page shorter', feedback: 'Then there is less to read, but it is just as hard to read.' },
          ],
          correct: ['b'], explanation: 'A darker grey can still look calm. In bright sunlight, or with tired eyes, it makes the difference.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario', prompt: 'Which text about a project says most about you?',
          options: [
            { id: 'a', text: '"Garden website. HTML and CSS."', feedback: 'That names the tools, but not what you did with them.' },
            { id: 'b', text: '"This is an amazing and modern website."', feedback: 'Anybody can say that. It holds no facts.' },
            { id: 'c', text: '"Members could not find the next meeting. Now it stands at the top. I learned to ask before I build."' },
          ],
          correct: ['c'], explanation: 'It holds a problem, a result and something you learned. People can ask you about each of them.',
        },
      ],
    },
  ],
  masteryRequires: [...steps.map((s) => s.id), 'look-back'],
};
