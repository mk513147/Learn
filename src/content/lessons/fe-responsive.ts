import type { Lesson, TopicId } from '../types';
import { givesBack } from './fund-kit';
import { check, drawn, fail } from './proj-kit';

/**
 * HTML, CSS & Frontend Fundamentals: fe.responsive, fe.compat, fe.performance.
 *
 * Written for complete beginners (docs/product/content-style-guide.md).
 * fe.responsive knows HTML, selectors, the box model, flexbox and grid, but no
 * JavaScript. fe.compat adds the DOM and JavaScript basics; fe.performance
 * adds the rendering pipeline. `npm test` checks every string for forward
 * references and long sentences, and runs every page lab's script checks;
 * `npm run check:page-labs` proves each page lab in a real browser.
 */

/* ================================================================== */
/* fe.responsive                                                        */
/* ================================================================== */

const responsive: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Explain why a page needs to fit screens from a small phone to a wide monitor.' },
    { id: 'o2', text: 'Use fluid sizes and max-width so boxes shrink instead of spilling off the screen.' },
    { id: 'o3', text: 'Write mobile-first media queries that change the layout at a breakpoint.' },
    { id: 'o4', text: 'Add the viewport tag, and use a container query to style a box by its own width.' },
  ],
  newTerms: [
    { term: 'responsive design', plain: 'Building one page that rearranges itself to fit any screen, from a small phone to a wide monitor.', concept: 'responsive' },
    { term: 'viewport', plain: 'The part of the browser window that shows the page. On a phone it is narrow; on a laptop it is wide.' },
    { term: 'viewport tag', plain: 'A `<meta>` tag in the head that tells phones to use their real width, instead of pretending to be a wide screen.' },
    { term: 'fluid', plain: 'A size given as a share of the space, such as `100%` or `1fr`. It stretches and shrinks with the screen.' },
    { term: 'max-width', plain: 'A CSS property that sets the widest a box may be. The box may still be narrower.' },
    { term: 'media query', plain: 'A CSS block of rules that only apply when the screen matches a condition, such as "at least 700px wide".', concept: 'responsive' },
    { term: 'breakpoint', plain: 'The width at which a media query starts to apply, so the layout changes there. For example, 700px.', concept: 'breakpoints' },
    { term: 'mobile first', plain: 'Writing the phone layout as the normal rules, then adding media queries for wider screens.' },
    { term: 'container query', plain: 'Like a media query, but it checks the width of the box an element sits in, not the whole screen.', concept: 'responsive' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A café that rearranges its tables',
      intro: 'A café owns the same tables every day. On a quiet morning they stand in one long row by the window. When a big group arrives, the staff push them into a square.',
      pairs: [
        { icon: '🪑', everyday: 'The same tables every day', idea: 'The same HTML on every screen' },
        { icon: '📐', everyday: 'How much floor space there is', idea: 'The [[viewport]]: how wide the screen is' },
        { icon: '📋', everyday: 'A rule on the wall: "Big group? Make a square."', idea: 'A [[media query]]: "At least 700px wide? Use three columns."' },
        { icon: '🔢', everyday: 'The group size where the layout changes', idea: 'A [[breakpoint]]: the width where the layout changes' },
        { icon: '🧵', everyday: 'Tablecloths that stretch to fit any table', idea: '[[fluid|Fluid]] sizes, such as `100%` and `1fr`' },
      ],
      limits: 'Staff move tables slowly, one at a time. The browser rearranges the whole page at once, every time the window changes width. A page can even react to the size of one box, which no café can do.',
    },
    {
      kind: 'text',
      heading: 'One page, every screen',
      body: 'People open the same page on a phone 360px wide and on a monitor 1600px wide. A page built for just one of them looks broken on the other.\n\n[[responsive design|Responsive design]] means one page that fits them all. You use three tools:\n\n- [[fluid|Fluid]] sizes, so boxes stretch and shrink.\n- The [[viewport tag]], so phones show the page at their real width.\n- [[media query|Media queries]], so the layout can change at a [[breakpoint]].',
    },
    {
      kind: 'text',
      heading: 'Fluid sizes',
      body: 'A box with `width: 600px` is always 600px wide. On a 360px phone it spills off the screen, and the reader has to scroll sideways.\n\nA percentage is a share of the box around it. `50%` is half of that space, and `100%` is all of it.\n\nSo say how big a box **may** be, not how big it **must** be. That is the job of [[max-width]]. `max-width: 100%` means "never wider than the space you are in".\n\nGrid columns sized with `fr` share the space, so they shrink too.',
    },
    {
      kind: 'preview',
      heading: 'The same banner on a small phone',
      intro: 'The dashed box stands for a phone screen, 260px wide. The orange banner has `width: 400px`.',
      html: '<div class="phone">\n  <div class="banner">Walks every Saturday</div>\n  <p>Meet us at the old mill.</p>\n</div>',
      css: 'body { font-family: system-ui, sans-serif; margin: 12px 16px; }\n.phone { width: 260px; border: 2px dashed #868e96; }\n.banner { width: 400px; box-sizing: border-box; padding: 20px 12px; background: #ffa94d; }\np { margin: 8px; }',
      variants: [
        { label: 'width only', css: '', note: 'The banner must be 400px wide, so it sticks out of the phone. On a real phone, the page would scroll sideways.' },
        { label: 'with max-width: 100%', css: '.banner { max-width: 100%; }', note: 'The banner still wants 400px, but it may not be wider than the phone. So it stops at the edge.' },
      ],
    },
    {
      kind: 'code',
      heading: 'Boxes that shrink',
      language: 'css',
      code: '/* At most 600px, but never wider than the screen */\n.banner {\n  width: 600px;\n  max-width: 100%;\n  box-sizing: border-box; /* the padding counts too */\n}\n\n/* Pictures shrink to fit, and keep their shape */\nimg {\n  max-width: 100%;\n  height: auto;\n}',
      caption: 'On a wide screen the banner is 600px. On a phone, `max-width: 100%` wins, so the banner shrinks to fit. Without `border-box`, its padding would be added on top, and it would still stick out. `height: auto` keeps a picture from being squashed.',
    },
    {
      kind: 'code',
      heading: 'Not too wide on a big monitor',
      language: 'css',
      code: 'main {\n  max-width: 700px;  /* lines stay short enough to read */\n  margin: 0 auto;    /* the same space left and right */\n}',
      caption: 'Very long lines are tiring to read. `margin: 0 auto` means no margin at the top and bottom. The space left over is shared between the left and the right, so the box sits in the middle.',
    },
    {
      kind: 'text',
      heading: 'The viewport tag',
      body: 'Years ago, most pages were built for wide screens only. So phones pretend to be about 980px wide, and shrink the whole page to fit. The text ends up tiny.\n\nThe [[viewport tag]] turns that pretending off. Put it in the head of every page you build.',
    },
    {
      kind: 'code',
      heading: 'One line in the head',
      language: 'html',
      code: '<head>\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>Trail Club</title>\n</head>',
      caption: '`width=device-width` says "use the real width of the screen". `initial-scale=1` says "start at normal size, not zoomed out".',
    },
    {
      kind: 'text',
      heading: 'Media queries',
      body: 'Shrinking is not always enough. Three cards side by side are fine on a monitor, but far too thin on a phone. There you want another layout.\n\nA [[media query]] wraps some rules in a condition. The rules are only used when the condition is true.',
    },
    {
      kind: 'steps',
      heading: 'A media query, piece by piece: @media (min-width: 700px) { … }',
      steps: [
        { title: '@media', detail: 'Says: "here comes a condition about the screen".' },
        { title: '(min-width: 700px)', detail: 'The condition. Min is short for minimum, the smallest width that counts. So it is true at 700px, 701px, 1400px and so on. It is false at 699px.' },
        { title: '{ … }', detail: 'Whole CSS rules go between these brackets, each with its own selector and its own brackets. So there are two closing brackets at the end.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Start with the phone',
      body: 'Work [[mobile first]]. Write the phone layout as your normal rules, with one simple column. Then add a media query that rearranges things for wider screens. Phones get the simple rules, and wide screens get extra ones.',
    },
    {
      kind: 'code',
      heading: 'One column, then three',
      language: 'css',
      code: '/* Phones first: one column */\n.cards {\n  display: grid;\n  grid-template-columns: 1fr;\n  gap: 12px;\n}\n\n/* From 700px wide: three columns */\n@media (min-width: 700px) {\n  .cards {\n    grid-template-columns: 1fr 1fr 1fr;\n  }\n}',
      caption: 'Below 700px the media query does not match, so the cards stack in one column. At 700px and wider its rule is used too, and it comes later, so three columns win. Put a media query after the normal rule it changes: when both apply, the later one wins.',
    },
    {
      kind: 'pipeline',
      heading: 'The same page as the window widens',
      intro: 'Step through one page at three widths. The HTML never changes; only the rules in use do.',
      stages: [
        { name: 'Phone, 360px', detail: 'The media query does not match. Only the normal rules apply: the cards stack in one column, and the banner shrinks to fit.', view: '┌──────────────┐\n│ Trail Club   │\n│ ▕ banner   ▏ │\n│ ▕ card 1   ▏ │\n│ ▕ card 2   ▏ │\n│ ▕ card 3   ▏ │\n└──────────────┘' },
        { name: 'Tablet, 700px', detail: 'The width reaches the 700px breakpoint. The media query now matches, so its rule is added: three columns.', view: '┌────────────────────────────┐\n│ Trail Club                 │\n│ ▕ banner           ▏       │\n│ ▕card 1▏ ▕card 2▏ ▕card 3▏ │\n└────────────────────────────┘' },
        { name: 'Monitor, 1400px', detail: 'Still three columns. A `max-width` on the page keeps lines short enough to read, and `margin: 0 auto` keeps it in the middle.', view: '┌─────────────────────────────────────────┐\n│      Trail Club                         │\n│      ▕ banner           ▏               │\n│      ▕card 1 ▏ ▕card 2 ▏ ▕card 3 ▏      │\n└─────────────────────────────────────────┘' },
      ],
    },
    {
      kind: 'text',
      heading: 'Choosing breakpoints',
      body: 'Do not pick breakpoints from a list of phone models. New models arrive every year.\n\nInstead, make the window slowly wider and watch your page. When the layout starts to look stretched or cramped, that width is your [[breakpoint]]. Most pages need only one or two.',
    },
    {
      kind: 'text',
      heading: 'Container queries',
      body: 'A media query asks about the whole screen. But the same card might sit in a narrow sidebar on one page and a wide main area on another.\n\nA [[container query]] asks about the box around the card. It takes two steps:\n\n1. Give the box around it `container-type: inline-size`. This tells the browser to watch how wide that box is. (Inline size is another name for the width.)\n2. Write `@container (min-width: 400px) { … }`. Its rules apply when that box is at least 400px wide.\n\nThe rules can change what is **inside** the box, but not the box itself.',
    },
    {
      kind: 'preview',
      heading: 'One card, two box widths',
      intro: 'This card uses a container query. Switch between the two box widths and watch the card rearrange itself.',
      html: '<div class="shelf">\n  <article class="card">\n    <div class="pic"></div>\n    <div>\n      <h3>Mountain hut</h3>\n      <p>Two nights by the lake, with breakfast.</p>\n    </div>\n  </article>\n</div>',
      css: 'body { font-family: system-ui, sans-serif; margin: 12px 16px; }\n.shelf { container-type: inline-size; width: 240px; padding: 8px; border: 2px dashed #adb5bd; }\n.card { display: grid; gap: 10px; background: #f1f3f5; padding: 10px; border-radius: 8px; }\n.pic { min-height: 80px; background: #74c0fc; border-radius: 6px; }\nh3 { margin: 0 0 4px; }\np { margin: 0; }\n@container (min-width: 400px) {\n  .card { grid-template-columns: 140px 1fr; }\n}',
      variants: [
        { label: 'Narrow box', css: '', note: 'The box is 240px wide, under 400px. The container query does not match, so the picture sits above the words.' },
        { label: 'Wide box', css: '.shelf { width: 460px; }', note: 'Same card, same screen, but now its box is 460px wide. The container query matches, so the picture moves beside the words.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Test by changing the width',
      body: 'Drag the edge of your browser window until it is narrow, then slowly wider again. Watch for text that spills out, boxes that scroll sideways and lines that get too long.',
    },
    {
      kind: 'summary',
      points: [
        'Responsive design means one page that fits every screen width.',
        'Use fluid sizes: `max-width: 100%`, `%` and `fr` let boxes shrink instead of spilling off the screen.',
        'Put the viewport tag in the head of every page, so phones use their real width.',
        'Work mobile first: phone rules first, then `@media (min-width: …)` for wider screens.',
        'Choose breakpoints where your content starts to look wrong, not from a list of phones.',
        'A container query looks at the box around a card, not at the screen.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Giving boxes fixed widths, such as `width: 800px`.', why: 'On a screen narrower than 800px, the box spills off the side and the reader must scroll sideways.', fix: 'Add `max-width: 100%`, or size the box with `%` or `fr` so it can shrink.' },
    { mistake: 'Forgetting the viewport tag.', why: 'Without it, phones pretend to be about 980px wide. Your media queries for phones never match, and the text is tiny.', fix: 'Add `<meta name="viewport" content="width=device-width, initial-scale=1">` to the head of every page.' },
    { mistake: 'Writing the media query above the normal rule.', why: 'At a wide screen both rules apply, and the later one wins. So the phone layout wins everywhere.', fix: 'Write the normal rule first, and the media query below it.' },
    { mistake: 'Building the wide layout first, then undoing it for phones.', why: 'You end up writing rules that undo other rules. That is more to write, and easy to get wrong.', fix: 'Write the simple phone layout first, then add `min-width` media queries for wider screens.' },
    { mistake: 'Picking breakpoints from the widths of popular phones.', why: 'Screen sizes change every year. Your page breaks at widths you never tested.', fix: 'Widen the window slowly and add a breakpoint where your own content starts to look wrong.' },
  ],
  realWorld: [
    'More than half of all visits to websites now come from phones, so most teams design the phone layout first.',
    'Online shops often show one column of products on a phone and four or five on a monitor, all from the same HTML.',
    'Large teams share one set of ready-made cards and menus. With container queries, each piece works in a sidebar and in the main area.',
  ],
  activities: [
    {
      kind: 'page',
      id: 'fit-the-phone',
      title: 'Make It Fit',
      brief: 'Three small jobs in the CSS, one or two lines each. Drag the preview narrower and wider to see what they do.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: add `max-width: 100%;` below `width: 500px;`. Leave the width as it is.',
        'Job 2: add two lines to the `main` rule: `max-width: 700px;` and `margin: 0 auto;`.',
        'Job 3: inside the media query, `.cards` needs `grid-template-columns: 1fr 1fr;`.',
      ],
      starter: {
        html: '<main>\n  <h1>Book Club</h1>\n  <div class="notice">We meet on Monday at seven.</div>\n  <div class="cards">\n    <div class="card">This month: a story about the sea</div>\n    <div class="card">Next month: a book of poems</div>\n  </div>\n</main>\n',
        css: 'body { font-family: system-ui, sans-serif; margin: 16px; }\n\n/* 1. This box is wider than a phone.\n      Add one line, so that it is never wider than its space. */\n.notice {\n  width: 500px;\n  box-sizing: border-box;\n  padding: 16px;\n  background: #ffe066;\n}\n\n/* 2. On a big monitor the page is too wide.\n      Let main be at most 700px wide, and put it in the middle. */\nmain {\n\n}\n\n.cards {\n  display: grid;\n  grid-template-columns: 1fr;\n  gap: 12px;\n  margin-top: 12px;\n}\n\n/* 3. From 600px wide, show the cards in two equal columns.\n      The media query is ready. Write the missing line. */\n@media (min-width: 600px) {\n  .cards {\n\n  }\n}\n\n.card { padding: 12px; background: #e7f5ff; }\n',
      },
      solution: {
        html: '<main>\n  <h1>Book Club</h1>\n  <div class="notice">We meet on Monday at seven.</div>\n  <div class="cards">\n    <div class="card">This month: a story about the sea</div>\n    <div class="card">Next month: a book of poems</div>\n  </div>\n</main>\n',
        css: 'body { font-family: system-ui, sans-serif; margin: 16px; }\n\n.notice {\n  width: 500px;\n  max-width: 100%;\n  box-sizing: border-box;\n  padding: 16px;\n  background: #ffe066;\n}\n\nmain {\n  max-width: 700px;\n  margin: 0 auto;\n}\n\n.cards {\n  display: grid;\n  grid-template-columns: 1fr;\n  gap: 12px;\n  margin-top: 12px;\n}\n\n@media (min-width: 600px) {\n  .cards {\n    grid-template-columns: 1fr 1fr;\n  }\n}\n\n.card { padding: 12px; background: #e7f5ff; }\n',
      },
      tests: [
        drawn('fits', 'On a 360px phone, nothing sticks out at the side', { check: 'fits' }, 360),
        drawn('wanted', 'On a wide screen, the yellow box is still 500px wide', { check: 'size', selector: '.notice', width: 500 }, 1000),
        drawn('limit', 'On a 1200px monitor, main is 700px wide', { check: 'size', selector: 'main', width: 700 }, 1200),
        drawn('middle', 'On a 1200px monitor, main sits in the middle', { check: 'centred', selector: 'main' }, 1200),
        drawn('one', 'On a 360px phone, the cards sit in one column', { check: 'columns', selector: '.card', equals: 1 }, 360),
        drawn('two', 'On an 800px screen, the cards sit in two columns', { check: 'columns', selector: '.card', equals: 2 }, 800),
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'page',
      id: 'responsive-cards',
      title: 'Make the Trail Page Responsive',
      brief: 'This page only works on wide screens. Add the viewport tag, stop the banner spilling off small screens, and make the cards one column on phones and three on wide screens.',
      difficulty: 3,
      xp: 160,
      hints: [
        'The viewport tag goes in the head: `<meta name="viewport" content="width=device-width, initial-scale=1">`.',
        'Keep `width: 600px` on the banner, and add `max-width: 100%` so it can shrink on a phone.',
        'Set `.cards` to `grid-template-columns: 1fr;` for phones. Then add `@media (min-width: 700px) { .cards { grid-template-columns: 1fr 1fr 1fr; } }`.',
      ],
      starter: {
        html: '<!DOCTYPE html>\n<html lang="en">\n  <head>\n    <!-- 1. Add the viewport tag here -->\n    <title>Trail Club</title>\n  </head>\n  <body>\n    <h1>Trail Club</h1>\n    <div class="banner">Walks every Saturday</div>\n    <div class="cards">\n      <div class="card"><h2>Pine ridge</h2><p>An easy walk through tall pines.</p></div>\n      <div class="card"><h2>Lake path</h2><p>Flat and quiet, with a picnic spot.</p></div>\n      <div class="card"><h2>Summit</h2><p>A steep climb with a great view.</p></div>\n    </div>\n  </body>\n</html>\n',
        css: 'body { font-family: system-ui, sans-serif; margin: 16px; }\n\n/* 2. The banner spills off small screens. Let it shrink. */\n.banner {\n  width: 600px;\n  box-sizing: border-box;\n  padding: 32px 16px;\n  margin-bottom: 12px;\n  background: #ffa94d;\n  border-radius: 8px;\n  font-weight: bold;\n}\n\n/* 3. Phones first: one column here.\n      Then add a media query for three columns from 700px wide. */\n.cards {\n  display: grid;\n  grid-template-columns: 1fr 1fr 1fr;\n  gap: 12px;\n}\n\n.card { padding: 12px; background: #e7f5ff; border-radius: 8px; }\n.card h2 { margin: 0 0 4px; font-size: 18px; }\n.card p { margin: 0; }\n',
      },
      solution: {
        html: '<!DOCTYPE html>\n<html lang="en">\n  <head>\n    <meta name="viewport" content="width=device-width, initial-scale=1">\n    <title>Trail Club</title>\n  </head>\n  <body>\n    <h1>Trail Club</h1>\n    <div class="banner">Walks every Saturday</div>\n    <div class="cards">\n      <div class="card"><h2>Pine ridge</h2><p>An easy walk through tall pines.</p></div>\n      <div class="card"><h2>Lake path</h2><p>Flat and quiet, with a picnic spot.</p></div>\n      <div class="card"><h2>Summit</h2><p>A steep climb with a great view.</p></div>\n    </div>\n  </body>\n</html>\n',
        css: 'body { font-family: system-ui, sans-serif; margin: 16px; }\n\n/* At most 600px, but never wider than the screen */\n.banner {\n  width: 600px;\n  max-width: 100%;\n  box-sizing: border-box;\n  padding: 32px 16px;\n  margin-bottom: 12px;\n  background: #ffa94d;\n  border-radius: 8px;\n  font-weight: bold;\n}\n\n/* Phones first: one column */\n.cards {\n  display: grid;\n  grid-template-columns: 1fr;\n  gap: 12px;\n}\n\n/* From 700px wide: three columns */\n@media (min-width: 700px) {\n  .cards {\n    grid-template-columns: 1fr 1fr 1fr;\n  }\n}\n\n.card { padding: 12px; background: #e7f5ff; border-radius: 8px; }\n.card h2 { margin: 0 0 4px; font-size: 18px; }\n.card p { margin: 0; }\n',
      },
      tests: [
        check('viewport', 'The head has a viewport tag with width=device-width', `const tag = $t.q('meta[name="viewport"]'); ${fail('!tag', '"There is no meta tag with name=\\"viewport\\" yet."')} const content = tag.getAttribute("content") || ""; ${fail('!/width=device-width/.test(content)', '"The content of the tag is: " + (content || "empty") + ". It needs width=device-width."')}`),
        check('media', 'The CSS has a mobile-first media query, using min-width', `const css = $t.css.replace(/\\/\\*[\\s\\S]*?\\*\\//g, ""); ${fail('!/@media/.test(css)', '"There is no @media in the CSS yet."')} ${fail('!/@media[^{]*min-width/.test(css)', '"The media query does not use min-width."')}`),
        { id: 'phone', description: 'On a 400px phone, the cards sit in one column', render: { check: 'columns', selector: '.card', equals: 1 }, viewport: 400 },
        { id: 'wide', description: 'On a 1000px screen, the cards sit in three columns', render: { check: 'columns', selector: '.card', equals: 3 }, viewport: 1000 },
        { id: 'banner', description: 'On a 400px phone, the banner fits inside the screen', render: { check: 'size', selector: '.banner', maxWidth: 368 }, viewport: 400 },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'responsive-check',
      title: 'Read the Responsive CSS',
      brief: 'Read each rule and say what the page does at different widths.',
      difficulty: 2,
      xp: 110,
      passThreshold: 0.8,
      hints: ['A `min-width` media query applies at that width and above.', 'Mobile first means the normal rules are the phone rules.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'The screen is 500px wide. How many columns do the cards have?',
          code: '.cards { display: grid; grid-template-columns: 1fr; }\n\n@media (min-width: 700px) {\n  .cards { grid-template-columns: 1fr 1fr 1fr; }\n}',
          codeLanguage: 'css',
          options: [
            { id: 'a', text: 'One' },
            { id: 'b', text: 'Three', feedback: 'Three columns only apply from 700px wide. At 500px the media query does not match.' },
            { id: 'c', text: 'None: the grid breaks', feedback: 'The normal rule still applies: one column.' },
          ],
          correct: ['a'],
          explanation: 'At 500px the media query does not match, so only the normal rule applies: one column.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'On a phone, the page scrolls sideways a little. What is the most likely cause?',
          options: [
            { id: 'a', text: 'A box has a fixed width wider than the phone' },
            { id: 'b', text: 'The page has too many media queries', feedback: 'Media queries do not make a page wider. A box that cannot shrink does.' },
            { id: 'c', text: 'The text is too long', feedback: 'Text wraps onto new lines. A fixed-width box cannot.' },
          ],
          correct: ['a'],
          explanation: 'Something like `width: 600px` cannot shrink below 600px. Add `max-width: 100%` so it fits.',
        },
        {
          id: 'q3', type: 'choice', style: 'concept',
          prompt: 'What does the viewport tag do?',
          code: '<meta name="viewport" content="width=device-width, initial-scale=1">',
          codeLanguage: 'html',
          options: [
            { id: 'a', text: 'Tells phones to use their real width, not pretend to be a wide screen' },
            { id: 'b', text: 'Makes every box on the page fluid', feedback: 'Boxes still need fluid sizes in the CSS. The tag only sets the width the phone uses.' },
            { id: 'c', text: 'Hides the page on small screens', feedback: 'It does the opposite: it lets the page show properly on small screens.' },
          ],
          correct: ['a'],
          explanation: 'Without it, phones pretend to be about 980px wide and shrink the page. With it, your phone layout and media queries work.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept',
          prompt: 'What does mobile first mean?',
          options: [
            { id: 'a', text: 'Write the phone layout as the normal rules, then add min-width media queries' },
            { id: 'b', text: 'Build the phone version as a separate page', feedback: 'Responsive design uses one page for every screen.' },
            { id: 'c', text: 'Write the wide layout, then undo it for phones', feedback: 'That is the opposite. It means more rules that undo other rules.' },
          ],
          correct: ['a'],
          explanation: 'Phones get the simple rules. Wider screens get those plus extra rules from `min-width` media queries.',
        },
        {
          id: 'q5', type: 'choice', style: 'code-reading',
          prompt: 'The screen is 1200px wide, but `.shelf` is 300px wide. Is the card drawn in two columns?',
          code: '.shelf { container-type: inline-size; }\n\n@container (min-width: 400px) {\n  .card { grid-template-columns: 1fr 2fr; }\n}',
          codeLanguage: 'css',
          options: [
            { id: 'a', text: 'Yes, because the screen is wider than 400px', feedback: 'A container query checks the box, not the screen.' },
            { id: 'b', text: 'No, because its box is only 300px wide' },
          ],
          correct: ['b'],
          explanation: 'A container query asks about the box the card sits in. The shelf is 300px, under 400px, so the rule does not apply.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'How should you choose where to put a breakpoint?',
          options: [
            { id: 'a', text: 'At the exact width of the most popular phone', feedback: 'Phone sizes change every year. Let your content decide.' },
            { id: 'b', text: 'Where your layout starts to look cramped or stretched' },
            { id: 'c', text: 'Every 100px, to be safe', feedback: 'More breakpoints mean more rules to look after. Most pages need one or two.' },
          ],
          correct: ['b'],
          explanation: 'Widen the window slowly. Where the content starts to look wrong is where a breakpoint belongs.',
        },
      ],
    },
  ],
  masteryRequires: ['responsive-cards', 'responsive-check'],
};

/* ================================================================== */
/* fe.compat                                                            */
/* ================================================================== */

const compat: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Explain why the same page can work in one browser and not in another.' },
    { id: 'o2', text: 'Build pages in layers: a basic version that works everywhere, then extras on top.' },
    { id: 'o3', text: 'Write CSS fallbacks, and use @supports to add rules only where they work.' },
    { id: 'o4', text: 'Check for a JavaScript feature before using it, and know what a polyfill does.' },
  ],
  newTerms: [
    { term: 'engine', plain: 'The part of a browser that reads the HTML, CSS and JavaScript, and draws the page.' },
    { term: 'navigator', plain: 'A ready-made object that describes the browser, such as its language and what it can do.' },
    { term: 'browser support', plain: 'Which browsers, and which versions of them, understand a feature.' },
    { term: 'progressive enhancement', plain: 'Building a basic page that works everywhere first, then adding extras for browsers that can use them.', concept: 'compat' },
    { term: 'fallback', plain: 'A simpler choice that is used when the better one is not available.' },
    { term: '@supports', plain: 'A CSS block of rules that only apply if the browser understands a given feature.', concept: 'compat' },
    { term: 'feature detection', plain: 'Checking in code whether a feature exists before using it.', concept: 'compat' },
    { term: 'polyfill', plain: 'A piece of code that adds a missing feature to an older browser, built from things it already has.', concept: 'compat' },
    { term: 'vendor prefix', plain: 'A browser name added to the front of a CSS property, such as `-webkit-`. Browsers used it for features that were still being tried out.', concept: 'compat' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Stairs first, then a lift',
      intro: 'Think of a building with stairs and a lift. The lift is quicker, but the stairs always work, even when the lift is broken or was never built.',
      pairs: [
        { icon: '👣', everyday: 'Stairs that every building has', idea: 'The basic page: plain HTML and simple CSS that every browser understands' },
        { icon: '🔼', everyday: 'A lift, added where it can be', idea: 'Newer features, added on top for browsers that have them' },
        { icon: '🔍', everyday: 'Looking for a lift button before pressing it', idea: '[[feature detection|Feature detection]]: checking before using' },
        { icon: '🔧', everyday: 'A ramp brought in where there is no lift', idea: 'A [[polyfill]]: code that adds the missing feature' },
        { icon: '🏗️', everyday: 'Planning the stairs before the lift', idea: '[[progressive enhancement|Progressive enhancement]]: basics first, extras second' },
      ],
      limits: 'Nobody adds a lift while you are on the stairs. A browser checks for features each time the page loads, and picks a path in an instant. Also, a polyfill is real code that runs: it is not a sign pointing elsewhere.',
    },
    {
      kind: 'text',
      heading: 'Why browsers differ',
      body: 'Each browser draws pages with an [[engine]]. Chrome and Edge share one, Safari uses another and Firefox a third. Each adds new features at its own pace.\n\nPeople also keep old versions. An office computer or an old phone may run a browser from years ago. So a brand-new feature might work for you and not for your visitors.',
    },
    {
      kind: 'text',
      heading: 'Checking browser support',
      body: 'Before you use a newer feature, look up its [[browser support]]. The site caniuse.com shows which browser versions have it.\n\nMDN, the big reference site for web developers, has a label called "Baseline". It comes in two steps:\n\n- **Newly available**: the newest version of every major browser has the feature. Older versions may not.\n- **Widely available**: all major browsers have had it for two and a half years or more. You can normally use it without a [[fallback]].',
    },
    {
      kind: 'text',
      heading: 'CSS skips what it does not know',
      body: 'When a browser meets a CSS line it does not understand, it skips that line and carries on. Nothing crashes.\n\nYou can use that. Write the safe line first, then the newer line. Old browsers keep the first; newer browsers use the second, because it comes later.',
    },
    {
      kind: 'pipeline',
      heading: 'An older browser reads two lines',
      intro: 'Step through how a browser that does not know grid reads this rule.',
      stages: [
        { name: 'The rule', detail: 'The rule sets `display` twice: first to `flex`, then to `grid`. The last one the browser understands wins.', view: '.gallery {\n  display: flex;\n  display: grid;\n}' },
        { name: 'First line', detail: 'The browser knows `flex`. It sets the gallery to a flex layout.', view: '.gallery {\n  display: flex;   ✓ used\n  display: grid;\n}' },
        { name: 'Second line', detail: 'This old browser has never heard of `grid`. It skips the line without any error.', view: '.gallery {\n  display: flex;   ✓ used\n  display: grid;   ✗ skipped\n}' },
        { name: 'The result', detail: 'The gallery is a flex layout. A newer browser would use the grid line instead, because it comes last.', view: 'old browser → flex\nnew browser → grid' },
      ],
    },
    {
      kind: 'text',
      heading: 'Adding whole blocks with @supports',
      body: 'Sometimes a newer layout needs several lines, and they only make sense together. Wrap them in [[@supports]].\n\n`@supports (display: grid) { … }` means "use these rules only if this browser understands `display: grid`". Put the [[fallback]] outside, before it.',
    },
    {
      kind: 'code',
      heading: 'A fallback, then the extra layer',
      language: 'css',
      code: '/* The basic layer: works in almost every browser */\n.gallery {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 8px;\n}\n.tile { flex: 1 1 40%; }\n\n/* The extra layer: only where grid works */\n@supports (display: grid) {\n  .gallery {\n    display: grid;\n    grid-template-columns: 1fr 1fr;\n  }\n}',
      caption: '`flex: 1 1 40%` is three flex settings in one line. The tile may grow (1), may shrink (1) and starts at 40% of the row. So two tiles fit next to each other. Browsers that know grid get neater, even columns.',
    },
    {
      kind: 'preview',
      heading: 'Two layers, drawn live',
      intro: 'Your browser understands grid, so it would use the extra layer. Switch it on and off to compare.',
      html: '<div class="gallery">\n  <div class="tile">Pine ridge</div>\n  <div class="tile">Lake path</div>\n  <div class="tile">Old bridge, a long walk</div>\n  <div class="tile">Summit</div>\n  <div class="tile">Waterfall</div>\n</div>',
      css: 'body { font-family: system-ui, sans-serif; margin: 12px 16px; }\n.gallery { display: flex; flex-wrap: wrap; gap: 8px; }\n.tile { flex: 1 1 40%; padding: 18px 8px; background: #d3f9d8; border-radius: 8px; text-align: center; }',
      variants: [
        { label: 'Basic layer only', css: '', note: 'This is what an older browser shows. It works: two tiles across, and the last tile stretches to fill its row.' },
        { label: 'With the extra layer', css: '@supports (display: grid) { .gallery { display: grid; grid-template-columns: 1fr 1fr; } }', note: 'Your browser knows grid, so the `@supports` block applies. Every tile now lines up in two even columns.' },
      ],
    },
    {
      kind: 'text',
      heading: 'JavaScript does not skip',
      body: 'JavaScript is different. Calling a feature that is missing stops your script with an error. Everything after that line never runs.\n\nSo check first. Many browser features are properties of an object called [[navigator]]. You only need a way to ask whether an object has a property.',
    },
    {
      kind: 'trace',
      heading: 'Asking an object with "in"',
      intro: 'Two plain objects stand in for two browsers. Only the new one can share pages.',
      code: 'const oldBrowser = { print: true };\nconst newBrowser = { print: true, share: true };\n\nconsole.log("share" in oldBrowser);\nconsole.log("share" in newBrowser);\n\nif ("share" in oldBrowser) {\n  console.log("Show the Share button");\n} else {\n  console.log("Show the address to copy");\n}',
      steps: [
        { line: 1, say: 'The old browser has one property: print.', vars: { oldBrowser: '{ print: true }' } },
        { line: 2, say: 'The new browser has two properties.', vars: { oldBrowser: '{ print: true }', newBrowser: '{ print: true, share: true }' } },
        { line: 4, say: 'Read it like a question: is there a property called "share" in this object? No. The name goes in quotes.', vars: { oldBrowser: '{ print: true }', newBrowser: '{ print: true, share: true }' }, out: 'false' },
        { line: 5, say: 'The same question for the new browser. Yes.', vars: { oldBrowser: '{ print: true }', newBrowser: '{ print: true, share: true }' }, out: 'true' },
        { line: 7, say: 'The answer is true or false, so it fits into an `if`. Here it is false.', vars: { oldBrowser: '{ print: true }', newBrowser: '{ print: true, share: true }' } },
        { line: 10, say: 'The `else` part runs: the choice that works in every browser.', vars: { oldBrowser: '{ print: true }', newBrowser: '{ print: true, share: true }' }, out: 'Show the address to copy' },
      ],
    },
    {
      kind: 'code',
      heading: 'The same check on a real page',
      language: 'js',
      code: 'const message = document.querySelector("#status");\n\nif ("share" in navigator) {\n  // The extra layer: this browser can share pages.\n  message.textContent = "Tap Share to send this page.";\n} else {\n  // The basic layer: works everywhere.\n  message.textContent = "Copy the address bar to share this page.";\n}',
      caption: 'This is [[feature detection]]. Every visitor gets a sensible message, and nobody hits an error.',
    },
    {
      kind: 'code',
      heading: 'A button that waits for its feature',
      language: 'js',
      code: '// The HTML: <button id="share" hidden>Share this page</button>\nconst button = document.querySelector("#share");\n\nif ("share" in navigator) {\n  button.hidden = false; // now people can see it\n}',
      caption: 'The `hidden` attribute keeps an element off the screen. Setting `hidden` to false shows it. The button starts hidden, so nobody ever sees a button that cannot work.',
    },
    {
      kind: 'text',
      heading: 'Polyfills',
      body: 'Sometimes you really need a feature everywhere. A [[polyfill]] adds it to browsers that lack it. It checks for the feature, and only adds its own version when the feature is missing.\n\nMost teams use ready-made polyfills instead of writing their own. But each one adds code that visitors must download, so add only those you need.',
    },
    {
      kind: 'code',
      heading: 'A tiny polyfill',
      language: 'js',
      code: '// Math.trunc cuts off the part after the decimal point.\n// Very old browsers do not have it, so add a version.\nif (!Math.trunc) {\n  Math.trunc = (n) => {\n    if (n < 0) {\n      return Math.ceil(n); // -4.7 goes up to -4\n    }\n    return Math.floor(n);  // 4.7 goes down to 4\n  };\n}\n\nconsole.log(Math.trunc(4.7));  // 4\nconsole.log(Math.trunc(-4.7)); // -4',
      caption: 'Read `!Math.trunc` as "there is no Math.trunc". A modern browser has it, so the `if` is skipped. In an old browser, the polyfill stores a function under that name, before any code needs it.',
    },
    {
      kind: 'pipeline',
      heading: 'The same file in two browsers',
      intro: 'Step through what the polyfill does in an old browser, and then in a new one.',
      stages: [
        { name: 'Old browser: look', detail: 'The script asks whether `Math.trunc` is there. It is not, so the `if` part runs.', view: 'Math:  floor ✓   ceil ✓   trunc ✗' },
        { name: 'Old browser: add', detail: 'The polyfill builds `trunc` from `floor` and `ceil`, which this browser already has.', view: 'Math:  floor ✓   ceil ✓   trunc ✓ (ours)' },
        { name: 'New browser: look', detail: 'Here `Math.trunc` is already there. The `if` part is skipped, so the browser\'s own fast version stays.', view: 'Math:  floor ✓   ceil ✓   trunc ✓ (built in)' },
        { name: 'The rest of the script', detail: 'From here on, the code is the same for both. It can use `Math.trunc` and never has to ask again.', view: 'old browser → 4\nnew browser → 4' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Check for the feature, not the browser name',
      body: 'Do not write code like "if this is Safari, do X". Browsers change between versions, and some pretend to be others. Asking "is this feature here?" stays right as browsers change.',
    },
    {
      kind: 'text',
      heading: 'Vendor prefixes',
      body: 'In older CSS you may see lines such as `-webkit-user-select: none`, which stops people from selecting text. That `-webkit-` is a [[vendor prefix]]. Browsers once used prefixes for features that were still experiments.\n\nToday browsers rarely add new ones. You only need a prefix when a support table tells you to.',
    },
    {
      kind: 'summary',
      points: [
        'Browsers add features at different times, and people keep old versions, so check support before relying on something new.',
        'Progressive enhancement: build a basic page that works everywhere, then add extras on top.',
        'CSS skips lines it does not understand. Put the fallback first and the newer line after it.',
        'Wrap a group of newer rules in `@supports (…)`, with the fallback outside it.',
        'In JavaScript, check that a feature exists before using it, such as `"share" in navigator`.',
        'A polyfill adds a missing feature, but only to browsers that lack it.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Using a brand-new feature because it works in your own browser.', why: 'Your visitors may use other browsers, or older versions. For them the page breaks.', fix: 'Look the feature up on caniuse.com or MDN, and add a fallback if support is not wide.' },
    { mistake: 'Putting the fallback after the newer CSS line.', why: 'Browsers use the last line they understand. Every browser knows the fallback, so it wins and the newer line is wasted.', fix: 'Write the fallback first and the newer line second, or put the newer rules in `@supports`.' },
    { mistake: 'Calling a JavaScript feature without checking that it exists.', why: 'In a browser without it, the script stops with an error, and nothing after that line runs.', fix: 'Wrap it in a check such as `if ("share" in navigator) { … } else { … }`.' },
    { mistake: 'Checking the browser name instead of the feature.', why: 'Browser names and versions change, and some browsers pretend to be others. The check goes wrong.', fix: 'Ask whether the feature itself is there, with `in` in JavaScript or `@supports` in CSS.' },
  ],
  realWorld: [
    'Large sites check caniuse.com and the Baseline labels on MDN before they use a new CSS or JavaScript feature.',
    'Websites of governments and banks must work for everybody, also on old phones. So they build the basic layer first.',
    'Share buttons on news sites use the phone\'s own share menu where it exists, and show a "copy link" button where it does not.',
  ],
  activities: [
    {
      kind: 'match',
      id: 'compat-match',
      title: 'Name the Safety Net',
      brief: 'Drag each piece of code onto the idea it shows.',
      difficulty: 2,
      xp: 90,
      hints: ['`@supports` and `in` both ask a question before using something.', 'A polyfill only adds its version when the feature is missing.'],
      targets: [
        { id: 'fallback', label: 'A CSS fallback line, before the newer line' },
        { id: 'supports', label: 'CSS rules used only where a feature works' },
        { id: 'detect', label: 'Feature detection in JavaScript' },
        { id: 'polyfill', label: 'A polyfill' },
      ],
      cards: [
        { id: 'c-fallback', label: 'display: flex; display: grid;', targetId: 'fallback', wrongFeedback: 'Two lines in a row: old browsers keep the first, newer ones use the second.' },
        { id: 'c-supports', label: '@supports (display: grid) { … }', targetId: 'supports', wrongFeedback: 'The rules inside `@supports` only apply if the browser knows the feature.' },
        { id: 'c-detect', label: 'if ("share" in navigator) { … }', targetId: 'detect', wrongFeedback: 'This checks for a feature in JavaScript before using it.' },
        { id: 'c-polyfill', label: 'if (!Math.trunc) { Math.trunc = … }', targetId: 'polyfill', wrongFeedback: 'This adds a missing feature, but only when the browser lacks it: a polyfill.' },
      ],
    },
    {
      kind: 'code',
      id: 'ask-the-browser',
      title: 'Ask Before You Use',
      brief: 'In this small model, each browser is a plain object, and its features are properties. Write the two checks and one polyfill.',
      difficulty: 2,
      xp: 60,
      hints: [
        'Job 1 is one line: `return "share" in browser;`. Share goes in quotes, because it is the name of a property.',
        'Job 2: use the same check in an `if`. Give back "Tap Share" inside it, and "Copy the address" after it.',
        'Job 3: the condition is `if (!browser.double)`. Inside it, store a function: `browser.double = (n) => n * 2;`.',
      ],
      starterCode: `const oldBrowser = { print: true };
const newBrowser = { print: true, share: true };

// 1. Give back true when the browser has a property called "share",
//    and false when it has none. Use: in
function canShare(browser) {

}

// 2. Give back "Tap Share" when the browser can share.
//    Otherwise give back "Copy the address".
function shareText(browser) {

}

// 3. A polyfill. When the browser has no double, add it:
//    a function that takes n and gives back n * 2.
//    When the browser has its own double, leave it alone.
function addDouble(browser) {

}

console.log(canShare(newBrowser));
console.log(shareText(oldBrowser));
addDouble(oldBrowser);
console.log("double" in oldBrowser);
`,
      tests: [
        givesBack('t1', 'canShare({ print: true, share: true })', true, 'canShare says true for a browser that can share'),
        givesBack('t2', 'canShare({ print: true })', false, 'canShare says false for a browser that cannot share'),
        givesBack('t3', 'shareText({ share: true })', 'Tap Share', 'A browser that can share gets "Tap Share"'),
        givesBack('t4', 'shareText({ print: true })', 'Copy the address', 'Every other browser gets "Copy the address"'),
        { id: 't5', description: 'After addDouble, an old browser can double 4', assert: '(() => { const b = { print: true }; addDouble(b); if (typeof b.double !== "function") throw new Error("The old browser still has no function called double."); const got = b.double(4); if (got !== 8) throw new Error("double(4) gave back " + got + "."); return true; })()' },
        { id: 't6', description: 'A browser with its own double keeps it', assert: '(() => { const own = (n) => n + n; const b = { double: own }; addDouble(b); if (b.double !== own) throw new Error("The browser had its own double, and it was replaced."); return true; })()' },
      ],
      solution: `const oldBrowser = { print: true };
const newBrowser = { print: true, share: true };

function canShare(browser) {
  return "share" in browser;
}

function shareText(browser) {
  if (canShare(browser)) {
    return "Tap Share";
  }
  return "Copy the address";
}

function addDouble(browser) {
  if (!browser.double) {
    browser.double = (n) => n * 2;
  }
}

console.log(canShare(newBrowser));
console.log(shareText(oldBrowser));
addDouble(oldBrowser);
console.log("double" in oldBrowser);`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'page',
      id: 'safe-gallery',
      title: 'Build a Gallery That Works Everywhere',
      brief: 'Give the gallery a flex fallback with grid as an extra layer. Then make the share button appear only where sharing works. The practice page cannot share, so your fallback message should show.',
      difficulty: 3,
      xp: 160,
      hints: [
        'In the CSS, change `.gallery` to `display: flex; flex-wrap: wrap; gap: 8px;`. Then add `@supports (display: grid) { .gallery { display: grid; grid-template-columns: 1fr 1fr; } }` below it.',
        'In the JavaScript, wrap the two lines in `if ("share" in navigator) { … }`.',
        'Add an `else { … }` that leaves the button hidden and sets the message to "Copy the address bar to share this page."',
      ],
      starter: {
        html: '<h1>Trail Club gallery</h1>\n<div class="gallery">\n  <div class="tile">Pine ridge</div>\n  <div class="tile">Lake path</div>\n  <div class="tile">Old bridge</div>\n  <div class="tile">Summit</div>\n</div>\n<button id="share" hidden>Share this page</button>\n<p id="status"></p>\n',
        css: 'body { font-family: system-ui, sans-serif; margin: 16px; }\n.tile { flex: 1 1 40%; padding: 24px 8px; background: #d3f9d8; border-radius: 8px; text-align: center; }\n\n/* 1. Older browsers skip display: grid.\n      Give .gallery a flex layout here, with flex-wrap and a gap.\n      Then move the grid lines into an @supports block below it. */\n.gallery {\n  display: grid;\n  grid-template-columns: 1fr 1fr;\n  gap: 8px;\n}\n',
        js: 'const button = document.querySelector("#share");\nconst message = document.querySelector("#status");\n\n// 2. This code takes for granted that every browser can share.\n//    Only show the button if "share" is in navigator.\n//    Otherwise keep it hidden, and make the message say:\n//    "Copy the address bar to share this page."\nbutton.hidden = false;\nmessage.textContent = "Tap the button to share this page.";\n',
      },
      solution: {
        html: '<h1>Trail Club gallery</h1>\n<div class="gallery">\n  <div class="tile">Pine ridge</div>\n  <div class="tile">Lake path</div>\n  <div class="tile">Old bridge</div>\n  <div class="tile">Summit</div>\n</div>\n<button id="share" hidden>Share this page</button>\n<p id="status"></p>\n',
        css: 'body { font-family: system-ui, sans-serif; margin: 16px; }\n.tile { flex: 1 1 40%; padding: 24px 8px; background: #d3f9d8; border-radius: 8px; text-align: center; }\n\n/* The basic layer: works in almost every browser */\n.gallery {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 8px;\n}\n\n/* The extra layer: only where grid works */\n@supports (display: grid) {\n  .gallery {\n    display: grid;\n    grid-template-columns: 1fr 1fr;\n  }\n}\n',
        js: 'const button = document.querySelector("#share");\nconst message = document.querySelector("#status");\n\nif ("share" in navigator) {\n  // The extra layer: this browser can share pages.\n  button.hidden = false;\n  message.textContent = "Tap the button to share this page.";\n} else {\n  // The basic layer: works everywhere.\n  message.textContent = "Copy the address bar to share this page.";\n}\n',
      },
      tests: [
        check('fallback', 'Before any @supports, .gallery has a flex layout as the fallback', `const before = $t.css.replace(/\\/\\*[\\s\\S]*?\\*\\//g, "").split("@supports")[0]; ${fail('!/\\.gallery\\s*\\{[^}]*display:\\s*flex/.test(before)', '"The first .gallery rule has no display: flex yet."')}`),
        check('supports', 'The grid rules sit inside @supports (display: grid)', `const css = $t.css.replace(/\\/\\*[\\s\\S]*?\\*\\//g, ""); ${fail('!/@supports/.test(css)', '"There is no @supports in the CSS yet."')} ${fail('!/@supports\\s*\\(\\s*display:\\s*grid\\s*\\)\\s*\\{[\\s\\S]*display:\\s*grid/.test(css)', '"It should start with @supports (display: grid) and have display: grid inside."')}`),
        { id: 'grid', description: 'A browser that knows grid still draws the gallery as a grid', render: { check: 'style', selector: '.gallery', property: 'display', equals: 'grid' } },
        { id: 'two', description: 'The tiles sit in two columns', render: { check: 'columns', selector: '.tile', equals: 2 } },
        check('detect', 'The script checks that "share" is in navigator before showing the button', fail('!/["\']share["\']\\s+in\\s+navigator/.test($t.js.replace(/\\/\\/.*$/gm, ""))', '"The script does not ask \\"share\\" in navigator yet."')),
        check('hidden', 'Here, where sharing is missing, the button stays hidden', fail('$t.q("#share").hidden !== true', '"The button is shown, but it cannot work here."')),
        check('message', 'The message says "Copy the address bar to share this page."', `const got = $t.text("#status"); ${fail('got !== "Copy the address bar to share this page."', '"The message says: " + (got || "nothing")')}`),
        { id: 'not-drawn', description: 'The browser does not draw the hidden button', render: { check: 'visible', selector: '#share', visible: false } },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'compat-check',
      title: 'Will It Work Everywhere?',
      brief: 'Read each piece of code and say what an older browser does with it.',
      difficulty: 3,
      xp: 120,
      passThreshold: 0.8,
      hints: ['CSS skips lines it does not understand; JavaScript stops with an error.', 'The last CSS line a browser understands is the one it uses.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'A browser that does not know grid reads this rule. How is the box laid out?',
          code: '.box {\n  display: flex;\n  display: grid;\n}',
          codeLanguage: 'css',
          options: [
            { id: 'a', text: 'As flex' },
            { id: 'b', text: 'As grid', feedback: 'This browser does not know grid, so it skips that line.' },
            { id: 'c', text: 'The whole rule is ignored', feedback: 'Only the line it does not understand is skipped. The flex line still works.' },
          ],
          correct: ['a'],
          explanation: 'The browser skips the grid line it does not know, so the flex line stays in force.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'Here the order is swapped. What does a modern browser that knows grid use?',
          code: '.box {\n  display: grid;\n  display: flex;\n}',
          codeLanguage: 'css',
          options: [
            { id: 'a', text: 'Grid, because it is newer', feedback: 'The browser does not prefer newer features. It uses the last line it understands.' },
            { id: 'b', text: 'Flex, because it comes last' },
          ],
          correct: ['b'],
          explanation: 'Both lines are understood, so the last one wins. Put the fallback first, then the newer line.',
        },
        {
          id: 'q3', type: 'choice', style: 'predict-output',
          prompt: 'This browser has no share feature. What does the page say?',
          code: 'const message = document.querySelector("#status");\n\nif ("share" in navigator) {\n  message.textContent = "Tap Share";\n} else {\n  message.textContent = "Copy the link";\n}',
          options: [
            { id: 'a', text: 'Tap Share', feedback: '"share" in navigator is false here, so the else branch runs.' },
            { id: 'b', text: 'Copy the link' },
            { id: 'c', text: 'Nothing: the script stops with an error', feedback: 'Asking with `in` never errors. It just gives false.' },
          ],
          correct: ['b'],
          explanation: 'The check gives false, so the fallback branch runs. That is feature detection doing its job.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept',
          prompt: 'What is progressive enhancement?',
          options: [
            { id: 'a', text: 'A basic page that works everywhere, with extras added where browsers can use them' },
            { id: 'b', text: 'Building only for the newest browsers', feedback: 'That leaves visitors with older browsers stuck.' },
            { id: 'c', text: 'Making a separate page for each browser', feedback: 'It is one page, built in layers.' },
          ],
          correct: ['a'],
          explanation: 'Basics first, extras on top. Everyone gets a working page; newer browsers get a nicer one.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept',
          prompt: 'What does a polyfill do?',
          options: [
            { id: 'a', text: 'Adds a missing feature to browsers that lack it' },
            { id: 'b', text: 'Makes every browser look the same', feedback: 'A polyfill adds one missing feature. It does not change how pages look in general.' },
            { id: 'c', text: 'Removes features that old browsers cannot use', feedback: 'It adds, rather than removes: it fills the gap.' },
          ],
          correct: ['a'],
          explanation: 'A polyfill checks for a feature and, only if it is missing, adds its own version built from older pieces.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'A teammate writes "if the browser is Safari, use the simple layout". What is the problem?',
          options: [
            { id: 'a', text: 'Nothing: checking the browser name is the safest way', feedback: 'Names and versions change, and some browsers pretend to be others.' },
            { id: 'b', text: 'It checks the browser instead of the feature, so it goes wrong as browsers change' },
          ],
          correct: ['b'],
          explanation: 'Ask about the feature itself, with `@supports` or `in`. That answer stays right as browsers add features.',
        },
      ],
    },
  ],
  masteryRequires: ['safe-gallery', 'compat-check'],
};

/* ================================================================== */
/* fe.performance                                                       */
/* ================================================================== */

const frontendPerformance: Lesson = {
  estimatedMinutes: 55,
  objectives: [
    { id: 'o1', text: 'Name the three Core Web Vitals and what each one measures.' },
    { id: 'o2', text: 'Stop scripts from holding up the page, with the defer attribute.' },
    { id: 'o3', text: 'Give pictures a width and height, and load the lower ones only when needed.' },
    { id: 'o4', text: 'Build many elements off the page, then add them in one change.' },
  ],
  newTerms: [
    { term: 'Core Web Vitals', plain: 'Three scores that measure how a page feels to use: how fast it shows, how still it stays and how quickly it reacts.', concept: 'web-vitals' },
    { term: 'LCP', plain: 'Largest Contentful Paint: how long until the biggest thing near the top, often a picture or heading, appears. Aim for 2.5 seconds or less.', concept: 'web-vitals' },
    { term: 'CLS', plain: 'Cumulative Layout Shift: how much things jump around without the reader asking for it. Aim for 0.1 or less.', concept: 'web-vitals' },
    { term: 'INP', plain: 'Interaction to Next Paint: how long the page takes to show a change after a tap, click or key press. Aim for 200 milliseconds or less.', concept: 'web-vitals' },
    { term: 'render-blocking', plain: 'Something the browser must finish before it can draw the page, such as a plain script tag in the head.', concept: 'web-vitals' },
    { term: 'defer', plain: 'An attribute for script tags: download the script while the page is read, and run it once the HTML is finished.' },
    { term: 'lazy loading', plain: 'Waiting to download a picture until the reader scrolls near it. In HTML: `loading="lazy"`.', concept: 'web-vitals' },
    { term: 'layout shift', plain: 'Content jumping to a new place after it has appeared, often because a picture arrived late and pushed it down.' },
    { term: 'DocumentFragment', plain: 'A light holder for elements that is not on the page. You fill it, then add everything to the page in one go.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Hosting a dinner well',
      intro: 'A good host does not make guests stare at an empty table. They bring food quickly, keep everyone in one seat and answer the moment someone asks.',
      pairs: [
        { icon: '🍞', everyday: 'Bread on the table as guests sit down', idea: '[[LCP]]: the main content shows up fast' },
        { icon: '📇', everyday: 'Name cards that save each seat', idea: '[[CLS]]: space is saved, so nothing gets pushed around' },
        { icon: '🛎️', everyday: 'A waiter who comes the moment you wave', idea: '[[INP]]: the page reacts quickly to a tap' },
        { icon: '🍰', everyday: 'Dessert made only when someone orders it', idea: '[[lazy loading|Lazy loading]]: lower pictures load when needed' },
        { icon: '📝', everyday: 'Taking the whole table\'s order in one trip', idea: 'Building elements off the page and adding them in one go' },
      ],
      limits: 'A waiter can serve two tables at once. A page has mostly one worker: while it runs your script, it cannot react to taps. And unlike dinner, you can measure every second with tools.',
    },
    {
      kind: 'text',
      heading: 'What "fast" means',
      body: 'A page can feel slow in three different ways, and Google measures all three as the [[Core Web Vitals]]:\n\n- [[LCP]]: how long until the main content appears.\n- [[CLS]]: how much things jump around as the page loads.\n- [[INP]]: how long the page takes to react to a tap or click.\n\nGoogle also uses these scores, a little, when it sorts its search results.',
    },
    {
      kind: 'steps',
      heading: 'Three scores, and what is good enough',
      steps: [
        { title: 'LCP: 2.5 seconds or less', detail: 'The clock starts when the reader opens the page. It stops when the biggest picture or piece of text is on the screen.' },
        { title: 'CLS: 0.1 or less', detail: 'This is not a time. It is a score for how far things moved, and how much of the screen moved. 0 means that nothing jumped.' },
        { title: 'INP: 200 milliseconds or less', detail: 'That is a fifth of a second. The clock runs from a tap until the screen shows a change.' },
      ],
    },
    {
      kind: 'text',
      heading: 'The plan for this lesson',
      body: 'Each score has its own usual cause, so each needs its own repair:\n\n- Slow to appear? Look at the scripts, and at the picture at the top.\n- Things jump? Look for pictures without a size.\n- Slow to react? Look for scripts that do too much at once.',
    },
    {
      kind: 'text',
      heading: 'Scripts that hold up the page',
      body: 'The browser reads HTML from top to bottom. A plain `<script src="app.js">` makes it stop reading. It downloads the script, runs it, and only then carries on.\n\nThat makes the script [[render-blocking]]. While it waits, the reader stares at a blank page.',
    },
    {
      kind: 'pipeline',
      heading: 'A plain script, then the same script with defer',
      intro: 'Step through how the browser reads the same page in two ways. Each row is time passing, left to right.',
      stages: [
        { name: 'Plain script', detail: 'The browser reaches the script tag and stops reading HTML. It must download and run the script first.', view: 'HTML    ███▒▒▒▒▒▒▒▒\nscript     ↓↓↓↓▶▶\n           wait…' },
        { name: 'Reading again', detail: 'Only after the script has run does the browser read the rest of the HTML. The page appears late.', view: 'HTML    ███······█████\nscript     ↓↓↓↓▶▶\npage                  ✓ shown' },
        { name: 'With defer', detail: 'With `defer`, the script downloads while the browser keeps reading. Nothing stops.', view: 'HTML    ██████████\nscript     ↓↓↓↓' },
        { name: 'Defer runs last', detail: 'Once the HTML is fully read, the deferred script runs. The page appeared much sooner.', view: 'HTML    ██████████\nscript     ↓↓↓↓    ▶▶\npage          ✓ shown' },
      ],
    },
    {
      kind: 'code',
      heading: 'One word fixes it',
      language: 'html',
      code: '<head>\n  <title>Trail photos</title>\n  <!-- Downloads while the page is read, runs at the end -->\n  <script src="app.js" defer></script>\n</head>',
      caption: '[[defer]] scripts also run in the order they appear, after the whole page is read. So your script can find every element.',
    },
    {
      kind: 'text',
      heading: 'Pictures: save their space',
      body: 'A picture without a size takes no room until it arrives. Then it pushes the text below it down. That jump is a [[layout shift]], and it is what [[CLS]] measures.\n\nGive every `<img>` a `width` and a `height`. The browser saves the right space before the picture arrives, so nothing jumps.',
    },
    {
      kind: 'preview',
      heading: 'Watch the text jump',
      intro: 'The blue box stands in for a picture. Step through the three states and watch the second paragraph.',
      html: '<p>Our walk starts at the old mill.</p>\n<div class="pic"></div>\n<p class="below">This text sits under the picture.</p>',
      css: 'body { font-family: system-ui, sans-serif; margin: 12px 16px; }\n.pic { width: 240px; background: #a5d8ff; border-radius: 6px; }\n.below { background: #fff3bf; padding: 4px 6px; }',
      variants: [
        { label: 'Before it loads, no size', css: '.pic { height: 0; }', note: 'No size was given, so the picture takes no room yet. The yellow text sits right under the first line.' },
        { label: 'Picture arrives', css: '.pic { height: 135px; }', note: 'The picture arrives and the yellow text jumps down. If you were about to tap it, you would miss: a layout shift.' },
        { label: 'Before it loads, size given', css: '.pic { height: 135px; background: #e9ecef; }', note: 'With width and height set, the space is saved from the start. When the picture arrives, nothing moves.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Pictures: load lower ones later',
      body: 'Pictures far down the page are not seen at first. Add `loading="lazy"` to them, and the browser waits until the reader scrolls near.\n\nDo not lazy-load the main picture at the top, though. It is often the [[LCP]] element, so it should start loading at once. Also save pictures at the size they are shown; a huge file shown small is wasted download.',
    },
    {
      kind: 'code',
      heading: 'Sized, and lazy where it helps',
      language: 'html',
      code: '<!-- The main picture: sized, and loaded straight away -->\n<img src="trail.jpg" alt="The trail at sunrise" width="800" height="450">\n\n<!-- Further down: sized, and loaded only when needed -->\n<img src="lake.jpg" alt="A still lake below the trail" width="800" height="450" loading="lazy">',
      caption: 'The numbers are the picture\'s real size in pixels, written without px. The browser uses them for the shape, even if CSS makes the picture smaller.',
    },
    {
      kind: 'text',
      heading: 'Keep the page quick to react',
      body: 'A page has one worker for your script, for taps and for drawing. While your script is busy, a tap has to wait. That waiting is what [[INP]] measures.\n\n- Do less at once. Show the first 50 results, not all 5,000.\n- Do not repeat work in a loop that you can do once before it.\n- Change the live page in one go, as the next part shows.',
    },
    {
      kind: 'text',
      heading: 'Changing the page in one go',
      body: 'Adding 100 list items one by one means 100 changes to the live page. Often the browser waits and works out the layout once, when your script is done. But if the script asks for a size in between, the layout runs again each time.\n\nYou avoid that trap when you build everything first. A [[DocumentFragment]] is a holder that is not on the page, so filling it costs little. Then you add the fragment once. Its items move onto the page, and the fragment is left empty.',
    },
    {
      kind: 'trace',
      heading: 'Counting the changes',
      intro: 'A model with plain lists. `page` stands for the live page, and `basket` for the fragment. Every call of `addToPage` is one change.',
      code: 'const page = [];\nlet changes = 0;\nfunction addToPage(items) {\n  changes++;\n  page.push(items);\n}\n\nfor (const name of ["Lake", "Hill"]) {\n  addToPage(name);\n}\nconsole.log("One by one: " + changes);\n\nchanges = 0;\nconst basket = [];\nfor (const name of ["Mill", "Bridge"]) {\n  basket.push(name);\n}\naddToPage(basket);\nconsole.log("In one go: " + changes);',
      steps: [
        { line: 2, say: 'The page is empty, and nothing has changed yet.', vars: { page: '[ ]', changes: '0' } },
        { line: 9, say: 'The first way: put "Lake" straight onto the page. That is one change.', vars: { page: '[ "Lake" ]', changes: '1' } },
        { line: 9, say: 'The next round puts "Hill" on the page. Another change.', vars: { page: '[ "Lake", "Hill" ]', changes: '2' } },
        { line: 11, say: 'Two items, two changes. With 100 items, it would be 100.', vars: { changes: '2' }, out: 'One by one: 2' },
        { line: 14, say: 'Now the second way. Start counting again, with an empty basket that is not on the page.', vars: { changes: '0', basket: '[ ]' } },
        { line: 16, say: '"Mill" goes into the basket. The page has not changed.', vars: { changes: '0', basket: '[ "Mill" ]' } },
        { line: 16, say: '"Bridge" goes into the basket too. Still no change.', vars: { changes: '0', basket: '[ "Mill", "Bridge" ]' } },
        { line: 18, say: 'Put the whole basket on the page. That is the only change.', vars: { changes: '1', basket: '[ "Mill", "Bridge" ]' } },
        { line: 19, say: 'However many items there are, it stays at one change.', vars: { changes: '1' }, out: 'In one go: 1' },
      ],
    },
    {
      kind: 'code',
      heading: 'Build off the page, add once',
      language: 'js',
      code: 'const names = ["Pine ridge", "Lake path", "Old bridge"];\nconst list = document.querySelector("#photos");\n\nconst fragment = document.createDocumentFragment();\nfor (const name of names) {\n  const li = document.createElement("li");\n  li.textContent = name;\n  fragment.append(li); // not on the page yet\n}\n\nlist.append(fragment); // one change to the live page',
      caption: 'The loop fills the fragment, which nobody can see. The last line moves every item onto the page at once.',
    },
    {
      kind: 'steps',
      heading: 'Measure before you fix',
      steps: [
        { title: 'Open DevTools', detail: 'Open your page in Chrome or Edge and press F12.' },
        { title: 'Run Lighthouse', detail: 'Choose the Lighthouse tab and press "Analyze page load". It loads the page, gives it a score and lists what slowed it down. You see LCP and CLS there.' },
        { title: 'Tap around in the Performance panel', detail: 'Lighthouse does not tap anything, so it cannot tell you the INP. The Performance panel shows it while you use the page yourself.' },
        { title: 'Fix one thing, then measure again', detail: 'Start with the biggest problem. A second measurement shows whether it helped.' },
      ],
    },
    {
      kind: 'summary',
      points: [
        'Core Web Vitals: LCP (main content shows fast), CLS (nothing jumps) and INP (quick reactions).',
        'A plain script tag blocks the page. Add `defer` so it downloads while the page is read.',
        'Give every picture a width and height, so its space is saved before it arrives.',
        'Add `loading="lazy"` to pictures lower down, but not to the main picture at the top.',
        'Build many elements in a DocumentFragment, then add them to the page in one change.',
        'Measure with DevTools and Lighthouse before and after each fix.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Putting a plain `<script src>` in the head.', why: 'The browser stops reading the page until the script has downloaded and run, so the page appears late.', fix: 'Add `defer` to the script tag.' },
    { mistake: 'Leaving out width and height on pictures.', why: 'The browser cannot save space for them, so text jumps when they arrive. That raises CLS.', fix: 'Add `width` and `height` with the picture\'s real size. CSS can still make it smaller.' },
    { mistake: 'Adding `loading="lazy"` to the main picture at the top.', why: 'The browser waits before loading it, so the most important content appears later. LCP gets worse.', fix: 'Load the top picture straight away. Use lazy loading only for pictures further down.' },
    { mistake: 'Adding many elements to the live page one at a time.', why: 'If the script also asks for sizes in between, the browser redoes the layout after every addition. With hundreds of elements, that adds up.', fix: 'Build them in a DocumentFragment, then add the fragment to the page once.' },
  ],
  realWorld: [
    'News sites save the space for an advert before it arrives, so the article does not jump while you read.',
    'Online shops have found that people buy more when pages appear sooner.',
    'Lighthouse is built into DevTools in Chrome and Edge, and teams run it before every release.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'read-the-scores',
      title: 'Read the Three Scores',
      brief: 'A report holds the three scores of a page. Write small functions that say what is good enough and what needs work.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `return lcp <= 2.5;`. The sign `<=` means "less than or equal to".',
        'Jobs 2 and 3 look the same, with 0.1 and with 200.',
        'Job 4: start with `const list = [];`. Then, for example, `if (!goodLcp(report.lcp)) { list.push("LCP"); }`. Give back the list at the end.',
      ],
      starterCode: `// 1. LCP is good at 2.5 seconds or less. Give back true or false.
function goodLcp(lcp) {

}

// 2. CLS is good at 0.1 or less.
function goodCls(cls) {

}

// 3. INP is good at 200 milliseconds or less.
function goodInp(inp) {

}

// 4. Give back a list with the names of the scores that are NOT good,
//    in this order: "LCP", "CLS", "INP". All good? Give back an empty list.
function needsWork(report) {

}

console.log(needsWork({ lcp: 4.2, cls: 0.02, inp: 350 })); // should be LCP and INP
`,
      tests: [
        givesBack('t1', 'goodLcp(1.8)', true),
        givesBack('t2', 'goodLcp(4.2)', false),
        givesBack('t3', 'goodCls(0.1)', true, 'goodCls(0.1) gives back true: exactly 0.1 is still good'),
        givesBack('t4', 'goodCls(0.3)', false),
        givesBack('t5', 'goodInp(90)', true),
        givesBack('t6', 'goodInp(350)', false),
        givesBack('t7', 'needsWork({ lcp: 4.2, cls: 0.02, inp: 350 })', ['LCP', 'INP'], 'A page with a slow LCP and a slow INP needs work on both'),
        givesBack('t8', 'needsWork({ lcp: 1.5, cls: 0.4, inp: 80 })', ['CLS'], 'A page that only jumps needs work on CLS'),
        givesBack('t9', 'needsWork({ lcp: 1.5, cls: 0, inp: 80 })', [], 'A good page gives back an empty list'),
      ],
      solution: `function goodLcp(lcp) {
  return lcp <= 2.5;
}

function goodCls(cls) {
  return cls <= 0.1;
}

function goodInp(inp) {
  return inp <= 200;
}

function needsWork(report) {
  const list = [];
  if (!goodLcp(report.lcp)) {
    list.push("LCP");
  }
  if (!goodCls(report.cls)) {
    list.push("CLS");
  }
  if (!goodInp(report.inp)) {
    list.push("INP");
  }
  return list;
}

console.log(needsWork({ lcp: 4.2, cls: 0.02, inp: 350 }));`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'page',
      id: 'speed-up-page',
      title: 'Speed Up the Photo Page',
      brief: 'This page works, but it loads slowly and jumps around. Fix the script tag and the pictures in the HTML, then make the script add the list in one change.',
      difficulty: 3,
      xp: 170,
      hints: [
        'The script tag needs one more attribute: `<script src="app.js" defer></script>`.',
        'Give each `<img>` the attributes `width="800" height="450"`. Add `loading="lazy"` only to the two pictures further down.',
        'In the script, make `const fragment = document.createDocumentFragment();` before the loop. Append each li to the fragment, then append the fragment to the list after the loop.',
      ],
      starter: {
        html: '<!DOCTYPE html>\n<html lang="en">\n  <head>\n    <title>Trail photos</title>\n    <!-- 1. This script holds up the page. Make it wait until the end. -->\n    <script src="app.js"></script>\n  </head>\n  <body>\n    <h1>Trail photos</h1>\n    <!-- 2. Give every picture width="800" and height="450".\n         3. Load the two lower pictures only when needed. -->\n    <img src="trail.jpg" alt="The trail at sunrise">\n    <ul id="photos"></ul>\n    <img src="lake.jpg" alt="A still lake below the trail">\n    <img src="summit.jpg" alt="Friends at the top of the hill">\n  </body>\n</html>\n',
        css: 'body { font-family: system-ui, sans-serif; margin: 16px; }\nimg { display: block; max-width: 100%; height: auto; margin: 8px 0; background: #e9ecef; }\n',
        js: 'const names = ["Pine ridge", "Lake path", "Old bridge", "Summit", "Waterfall", "Meadow"];\nconst list = document.querySelector("#photos");\n\n// 4. This changes the live page once for every name.\n//    Build the items in a DocumentFragment instead,\n//    then add it to the list in one change.\nfor (const name of names) {\n  const li = document.createElement("li");\n  li.textContent = name;\n  list.append(li);\n}\n',
      },
      solution: {
        html: '<!DOCTYPE html>\n<html lang="en">\n  <head>\n    <title>Trail photos</title>\n    <script src="app.js" defer></script>\n  </head>\n  <body>\n    <h1>Trail photos</h1>\n    <img src="trail.jpg" alt="The trail at sunrise" width="800" height="450">\n    <ul id="photos"></ul>\n    <img src="lake.jpg" alt="A still lake below the trail" width="800" height="450" loading="lazy">\n    <img src="summit.jpg" alt="Friends at the top of the hill" width="800" height="450" loading="lazy">\n  </body>\n</html>\n',
        css: 'body { font-family: system-ui, sans-serif; margin: 16px; }\nimg { display: block; max-width: 100%; height: auto; margin: 8px 0; background: #e9ecef; }\n',
        js: 'const names = ["Pine ridge", "Lake path", "Old bridge", "Summit", "Waterfall", "Meadow"];\nconst list = document.querySelector("#photos");\n\nconst fragment = document.createDocumentFragment();\nfor (const name of names) {\n  const li = document.createElement("li");\n  li.textContent = name;\n  fragment.append(li); // not on the page yet\n}\nlist.append(fragment); // one change to the live page\n',
      },
      tests: [
        check('defer', 'The script tag has the defer attribute', `${fail('$t.count("script[src]") !== 1', '"The page needs exactly one script tag with a src."')} ${fail('!$t.q("script[src]").hasAttribute("defer")', '"The script tag has no defer yet."')}`),
        check('sizes', 'Every picture has a width and a height in pixels', `${fail('$t.count("img") !== 3', '"There should be three pictures. Found: " + $t.count("img")')} for (const img of $t.all("img")) for (const name of ["width", "height"]) { const v = img.getAttribute(name); ${fail('v === null', 'img.getAttribute("src") + " has no " + name + " yet."')} ${fail('!/^\\d+$/.test(v)', 'img.getAttribute("src") + " has the " + name + " " + v + ". Write only the number."')} }`),
        check('lazy', 'The two lower pictures have loading="lazy"', `for (const img of $t.all("img").slice(1)) ${fail('img.getAttribute("loading") !== "lazy"', 'img.getAttribute("src") + " does not have loading=\\"lazy\\" yet."')}`),
        check('top', 'The main picture at the top is not lazy, so it loads straight away', `${fail('$t.count("img") < 1', '"There is no picture on the page."')} ${fail('$t.all("img")[0].getAttribute("loading") === "lazy"', '"The picture at the top is lazy, so it would start too late."')}`),
        check('list', 'The list shows all six names, in order', `const got = $t.all("#photos > li").map((li) => li.textContent).join(", "); ${fail('got !== "Pine ridge, Lake path, Old bridge, Summit, Waterfall, Meadow"', '"The list shows: " + (got || "nothing")')}`),
        check('fragment', 'The script builds the items in a DocumentFragment', fail('!/createDocumentFragment\\s*\\(/.test($t.js.replace(/\\/\\/.*$/gm, ""))', '"The script does not call document.createDocumentFragment() yet."')),
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'performance-check',
      title: 'Find the Slow Part',
      brief: 'Read each piece of code or story and spot what makes the page feel slow.',
      difficulty: 3,
      xp: 120,
      passThreshold: 0.8,
      hints: ['LCP is about showing, CLS about jumping and INP about reacting.', 'A DocumentFragment is not on the page until you add it.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'You go to tap a link, but an advert loads above it and the link jumps down. Which Core Web Vital measures this?',
          options: [
            { id: 'a', text: 'LCP', feedback: 'LCP measures how soon the main content appears, not jumping.' },
            { id: 'b', text: 'CLS' },
            { id: 'c', text: 'INP', feedback: 'INP measures how fast the page reacts to a tap. Here the problem is movement.' },
          ],
          correct: ['b'],
          explanation: 'CLS, Cumulative Layout Shift, measures how much content jumps around as the page loads.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'What does the browser do when it reaches this tag in the head?',
          code: '<script src="app.js" defer></script>',
          codeLanguage: 'html',
          options: [
            { id: 'a', text: 'Stops reading until the script has downloaded and run', feedback: 'That is what a plain script tag does. `defer` changes it.' },
            { id: 'b', text: 'Downloads the script while reading on, then runs it once the HTML is finished' },
            { id: 'c', text: 'Never runs the script', feedback: 'A deferred script still runs: just later, once the page is read.' },
          ],
          correct: ['b'],
          explanation: '`defer` lets the download happen alongside reading, and runs the script once the whole page is read.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'A page has one big photo at the very top. Should it have `loading="lazy"`?',
          options: [
            { id: 'a', text: 'Yes: lazy loading always makes pages faster', feedback: 'Lazy loading delays the download. For the top photo, that makes LCP worse.' },
            { id: 'b', text: 'No: it is seen straight away, so it should load at once' },
          ],
          correct: ['b'],
          explanation: 'The top photo is often the LCP element. Lazy loading suits pictures further down the page.',
        },
        {
          id: 'q4', type: 'choice', style: 'code-reading',
          prompt: 'How many times does this code change the live page?',
          code: 'const fragment = document.createDocumentFragment();\nfor (const name of ["A", "B", "C", "D"]) {\n  const li = document.createElement("li");\n  li.textContent = name;\n  fragment.append(li);\n}\ndocument.querySelector("ul").append(fragment);',
          options: [
            { id: 'a', text: 'Once' },
            { id: 'b', text: 'Four times', feedback: 'The loop adds items to the fragment, which is not on the page.' },
            { id: 'c', text: 'Five times', feedback: 'Only the last line touches the live page.' },
          ],
          correct: ['a'],
          explanation: 'The fragment is off the page. Only `append(fragment)` changes the live page, adding all four items at once.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept',
          prompt: 'Why give an `<img>` its width and height?',
          options: [
            { id: 'a', text: 'So the browser can save its space before it arrives, and nothing jumps' },
            { id: 'b', text: 'So the picture downloads faster', feedback: 'The size attributes do not change the download. They tell the browser how much room to save.' },
            { id: 'c', text: 'So CSS cannot resize it', feedback: 'CSS can still resize it. The attributes give the browser its shape.' },
          ],
          correct: ['a'],
          explanation: 'Knowing the size early lets the browser save the space, so the text below never jumps. That keeps CLS low.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'After you tap "Add to basket", nothing happens for a whole second. Which Core Web Vital suffers?',
          options: [
            { id: 'a', text: 'INP' },
            { id: 'b', text: 'CLS', feedback: 'Nothing jumped. The page was slow to react.' },
            { id: 'c', text: 'LCP', feedback: 'LCP is about the first load. This is about reacting to a tap.' },
          ],
          correct: ['a'],
          explanation: 'INP, Interaction to Next Paint, measures how long a page takes to show a change after a tap or click.',
        },
      ],
    },
  ],
  masteryRequires: ['speed-up-page', 'performance-check'],
};

export const feResponsiveLessons: Record<TopicId, Lesson> = {
  'fe.responsive': responsive,
  'fe.compat': compat,
  'fe.performance': frontendPerformance,
};
