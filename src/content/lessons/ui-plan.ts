import type { Lesson, TopicId } from '../types';
import { check, drawn, fail } from './proj-kit';

/**
 * Lessons for: ui.user-flows, ui.wireframes, ui.screen-states, ui.form-design,
 * ui.usability-testing, ui.design-systems.
 *
 * Written for complete beginners (docs/product/content-style-guide.md).
 * `npm run check:lessons` checks every string for forward references and long
 * sentences; `npm run check:page-labs` proves each page lab in a real browser.
 */

/* ================================================================== */
/* ui.user-flows                                                        */
/* ================================================================== */

/** The addresses of the links between the heading with this id and the next heading. */
const LINKS_OF = 'const linksOf = (id) => { const h = $t.all("h2").find((e) => e.id === id); if (!h) throw new Error("There is no heading with id=" + id + "."); const found = []; for (let n = h.nextElementSibling; n && n.tagName !== "H2"; n = n.nextElementSibling) { if (n.tagName === "A") found.push(n); else found.push(...n.querySelectorAll("a")); } return found.map((a) => a.getAttribute("href")); };';

const userFlows: Lesson = {
  estimatedMinutes: 40,
  objectives: [
    { id: 'o1', text: 'Explain what a user flow is, and why you draw it before any screen.' },
    { id: 'o2', text: 'Draw a flow with four shapes: start or end, screen, question and arrow.' },
    { id: 'o3', text: 'Add the paths where something goes wrong, and give each one a way back.' },
    { id: 'o4', text: 'Find steps you can remove, and dead ends you must fix.' },
  ],
  newTerms: [
    { term: 'user flow', plain: 'A drawing of every step a person takes to finish one task, from start to end.', concept: 'user-flow' },
    { term: 'happy path', plain: 'The route through a flow when everything goes right.', concept: 'user-flow' },
    { term: 'error path', plain: 'A route people take when something goes wrong, such as a card that is refused.', concept: 'user-flow' },
    { term: 'decision point', plain: 'A place in a flow where the route splits, because a question has more than one answer.', concept: 'user-flow' },
    { term: 'dead end', plain: 'A step with no way forward and no way back. People get stuck there and leave.' },
    { term: 'id', plain: 'An attribute that gives one element a name of its own, such as `id="time"`. Two elements on a page never share an id.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A user flow is like planning a trip',
      intro: 'Before a long trip, you plan the whole route, not only the first road. You also think about what could go wrong. A [[user flow]] does this for a task on a website or in an app.',
      pairs: [
        { icon: '🏠', everyday: 'Leaving home', idea: 'The start: the moment a person begins the task' },
        { icon: '🚉', everyday: 'Each station you pass through', idea: 'A screen the person sees on the way' },
        { icon: '🔀', everyday: 'A fork: train or bus?', idea: 'A [[decision point]], where the route splits' },
        { icon: '🚧', everyday: 'A closed road, with a detour sign', idea: 'An [[error path]], with a way back to the route' },
        { icon: '🏁', everyday: 'Arriving', idea: 'The end: the person has what they came for' },
      ],
      limits: 'You choose the route of your own trip. In a flow, the person using your site chooses, so you must plan for every route they could take.',
    },
    {
      kind: 'text',
      heading: 'Why draw it first?',
      body: 'It is tempting to start with one beautiful screen. But people do not come to look at one screen. They come to finish a task, and a task often takes several screens.\n\nDrawing the whole route first shows you three things:\n\n- **Missing screens.** What does someone see after they pay?\n- **Extra steps.** Do they really need an account to buy a sandwich?\n- **Traps.** Where can someone get stuck?\n\nA change on paper takes a minute. The same change in a finished site can take days.',
    },
    {
      kind: 'text',
      heading: 'Four shapes are enough',
      body: 'You need only a pen and four shapes:\n\n- **Rounded box:** the start or the end.\n- **Rectangle:** a screen, or something the person does.\n- **Diamond:** a question with two or more answers. This is a [[decision point]].\n- **Arrow:** what comes next. Write the answer on each arrow that leaves a diamond, such as "yes" or "no".\n\nMany teams use these shapes, so other people can read your drawing.',
    },
    {
      kind: 'pipeline',
      heading: 'Booking a haircut, step by step',
      intro: 'This is the [[happy path]] for one task: "book a haircut for Saturday". Walk through it, one step at a time.',
      stages: [
        { name: 'Start', detail: 'Sam opens the salon\'s site. The goal is clear: a haircut on Saturday.', view: '(  Start: Sam wants a haircut  )' },
        { name: 'Choose a service', detail: 'Sam picks "Haircut" from a short list. The price is beside each one.', view: '| Choose a service |\n\n  Haircut   $25\n  Colour    $60' },
        { name: 'Choose a time', detail: 'Sam sees the free times on Saturday and picks 10:30.', view: '| Choose a time |\n\n  Saturday:  9:00   10:30   14:00' },
        { name: 'Is it still free?', detail: 'This is a question, so it is a diamond. On the happy path, the answer is yes.', view: '< Is 10:30 still free? >\n\n  yes -> Your details\n  no  -> back to Choose a time' },
        { name: 'Your details', detail: 'Sam types a name and a phone number. The salon needs nothing else.', view: '| Your details |\n\n  Name\n  Phone number' },
        { name: 'Done', detail: 'The last screen says the haircut is booked, and repeats the day, time and place. Sam can close the page with no doubts.', view: '(  End: "Booked. Saturday, 10:30, 5 High Street"  )' },
      ],
    },
    {
      kind: 'text',
      heading: 'Now ask "what if?"',
      body: 'The happy path is only half of the work. Go to every step and ask what else could happen:\n\n- What if there are **no free times** on Saturday?\n- What if someone else **takes the time** a moment earlier?\n- What if Sam types a phone number with **a digit missing**?\n- What if Sam **changes their mind** and wants to go back?\n- What if **the internet drops** at the last step?\n\nEach answer is an [[error path]]. Draw it too, and make sure it leads somewhere useful. A step with no way out is a [[dead end]].',
    },
    {
      kind: 'code',
      heading: 'The full flow, with the paths that go wrong',
      language: 'text',
      code: '( Start )\n    |\n[ Choose a service ]\n    |\n[ Choose a time ] <---------------------------+\n    |                                         |\n< Any free times? >-- no --> [ Show the next free day ]\n    |                                         |\n   yes                                        |\n    |                                         |\n[ Your details ] <-- "Add the missing digit"  |\n    |                       |                 |\n< Phone number OK? >-- no --+                 |\n    |                                         |\n   yes                                        |\n    |                                         |\n< Time still free? >-- no --------------------+\n    |\n   yes\n    |\n( Booked! )',
      caption: 'Every "no" arrow goes back to a step where Sam can fix the problem. When the time is taken, Sam picks a new one and does not start again.',
    },
    {
      kind: 'sequence',
      heading: 'The same problem, handled badly and well',
      intro: 'Someone else has just taken the 10:30 time. Watch what Sam sees in each version.',
      lanes: [
        { id: 'sam', label: 'Sam', icon: '🧑', sub: 'wants a haircut' },
        { id: 'site', label: 'Salon site', icon: '💈', sub: 'takes bookings' },
      ],
      steps: [
        { from: 'sam', to: 'site', label: 'Book 10:30', note: 'Sam presses "Book". The 10:30 time has gone, but Sam does not know that yet.' },
        { from: 'site', to: 'sam', label: '"Error. Try again."', note: 'The first version says only that something failed. It is a [[dead end]]: there is no reason, and no next step.', tone: 'bad' },
        { from: 'sam', label: 'Gives up', note: 'Sam closes the page and calls a different salon.', tone: 'bad' },
        { from: 'sam', to: 'site', label: 'Book 10:30', note: 'Now the better version. The problem is the same.' },
        { from: 'site', to: 'sam', label: '"10:30 was just taken"', note: 'It says what happened, and shows the times that are still free. The name and phone number are still there.', tone: 'good' },
        { from: 'sam', to: 'site', label: 'Book 11:00', note: 'Sam taps a new time and is done in two seconds.', tone: 'good' },
      ],
    },
    {
      kind: 'steps',
      heading: 'How to draw your own flow',
      steps: [
        { title: 'Pick one person and one task', detail: 'Write it at the top: "Sam wants to book a haircut for Saturday." One flow is for one task.' },
        { title: 'Mark the start and the end', detail: 'Where does the person come from? What do they have when they are done?' },
        { title: 'Draw the happy path', detail: 'Add the fewest screens that join the start to the end.' },
        { title: 'Ask "what if?" at every step', detail: 'Add a diamond and an arrow for each thing that can go wrong.' },
        { title: 'Follow every arrow with your finger', detail: 'Each one must reach the end, or go back to a step that helps. If you stop, you have found a dead end.' },
        { title: 'Try to remove a step', detail: 'For each screen, ask what happens without it. If the answer is "nothing bad", take it out.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'insight',
      title: 'Fewer steps is a good aim, not a rule',
      body: 'Three clear screens are often easier than one crowded screen. Count the moments when people must stop and think, not only the taps.',
    },
    {
      kind: 'text',
      heading: 'In HTML, an arrow is a link',
      body: 'You can write a small flow in HTML and click through it. All the screens stand on one page, one below the other.\n\n- **A screen** starts with a heading. Give the heading an [[id]], which is a name of its own: `<h2 id="time">`.\n- **An arrow** is a link to that name, with a hash sign in front: `<a href="#time">`. Click it, and the browser jumps to the heading.\n\nOn a real site, each screen is often a page of its own. Then the link holds the address of that page.',
    },
    {
      kind: 'code',
      heading: 'Three screens and their arrows',
      language: 'html',
      code: '<h2 id="time">Choose a time</h2>\n<p><a href="#details">Take 10:30</a></p>\n\n<h2 id="details">Your details</h2>\n<p><a href="#booked">Book it</a></p>\n<p><a href="#time">Choose another time</a></p>\n\n<h2 id="booked">Booked!</h2>\n<p>Saturday, 10:30, 5 High Street</p>',
      caption: '"Your details" has two arrows: one goes on, and one goes back. "Booked!" has none, because it is the end. Any other screen without a link would be a [[dead end]].',
    },
    {
      kind: 'summary',
      points: [
        'A user flow shows every step of one task, from start to end.',
        'Rounded boxes are the start and end, rectangles are screens, and diamonds are questions.',
        'Draw the happy path first, then ask "what if?" at every step.',
        'Every error path needs a way back. A dead end makes people leave.',
        'Remove any step the person does not need.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Drawing only the happy path', why: 'Real people meet full calendars, typing mistakes and weak internet. Those screens then get made in a hurry, or not at all.', fix: 'Ask "what if?" at every step, and draw a route for each answer.' },
    { mistake: 'Sending people back to the beginning after a problem', why: 'They must do all their work again, and many will not.', fix: 'Go back only to the step with the problem, and keep everything they have typed.' },
    { mistake: 'Putting many tasks in one drawing', why: 'It becomes a map of the whole site that nobody can follow.', fix: 'Draw one flow for one person doing one task.' },
  ],
  realWorld: [
    'Online shops study each step between the cart and "Thank you", because some people leave at every one.',
    'Many shops let you buy as a guest. Someone looked at the flow and saw that the account step was not needed.',
    'Teams often draw flows together on a whiteboard, so everyone agrees on the steps before the work starts.',
  ],
  activities: [
    {
      kind: 'order',
      id: 'flow-order',
      title: 'Put the Flow in Order',
      brief: 'Mia wants to borrow a book from the library\'s site. Put the steps of her flow in order, from start to end.',
      difficulty: 2,
      xp: 90,
      hints: [
        'Start with the goal, and finish with the moment Mia knows she is done.',
        'Mia must find the book before the site can say if it is free.',
        'The site repeats the details only after Mia has chosen where to collect the book.',
      ],
      items: [
        { id: 'start', label: 'Start: Mia wants a book to read', detail: 'rounded box' },
        { id: 'search', label: 'Search for the book by its title', detail: 'rectangle' },
        { id: 'open', label: 'Open the page of the right book', detail: 'rectangle' },
        { id: 'free', label: 'Is a copy free right now?', detail: 'diamond' },
        { id: 'branch', label: 'Choose which library to collect it from', detail: 'rectangle, after "yes"' },
        { id: 'done', label: 'End: "Your book is ready at Hill Library until Friday"', detail: 'rounded box' },
      ],
      orderingRules: [
        { before: 'start', after: 'search', reason: 'A flow begins with the person and the goal, before any screen.' },
        { before: 'search', after: 'open', reason: 'Mia has to find the book before she can open its page.' },
        { before: 'open', after: 'free', reason: 'The question is about one book, so Mia must pick the book first.' },
        { before: 'free', after: 'branch', reason: 'There is nothing to collect until the answer is "yes".' },
        { before: 'branch', after: 'done', reason: 'The last message names the library, so Mia must have chosen it already.' },
      ],
    },
    {
      kind: 'match',
      id: 'what-if-match',
      title: 'Give Every Problem a Way Back',
      brief: 'Each card is a problem in a pizza-ordering flow. Match it to the step that helps the person most.',
      difficulty: 2,
      xp: 90,
      hints: [
        'Ask what the person needs in order to continue, without doing work again.',
        'Send people to the step with the problem, not to the beginning.',
      ],
      targets: [
        { id: 'fix-field', label: 'Stay on the same screen', detail: 'and point to the part to correct' },
        { id: 'swap', label: 'Offer something similar', detail: 'and keep the rest of the order' },
        { id: 'pay-again', label: 'Back to the payment step', detail: 'with the order still there' },
        { id: 'collect', label: 'Offer to collect it instead', detail: 'and show the nearest shop' },
      ],
      cards: [
        { id: 'c-phone', label: 'The phone number has a digit missing', targetId: 'fix-field', wrongFeedback: 'Only one small thing is wrong. The person can correct it right where they are.' },
        { id: 'c-out', label: 'The kitchen has no more mushrooms', targetId: 'swap', wrongFeedback: 'Correcting or paying again will not bring mushrooms. What could the person have in their place?' },
        { id: 'c-card', label: 'The bank refuses the card', targetId: 'pay-again', wrongFeedback: 'The order is fine. Only the payment failed, so that is the step to repeat.' },
        { id: 'c-far', label: 'The address is too far away for delivery', targetId: 'collect', wrongFeedback: 'The address is typed correctly, but nobody can drive there. How else can the person get the pizza?' },
      ],
    },
    {
      kind: 'page',
      id: 'click-through-flow',
      title: 'Give Every Screen a Way On',
      brief: 'This pizza shop has four screens, but some arrows are missing. Repair the flow. The preview does not jump: when you click a link, it tells you where the link goes.',
      difficulty: 2,
      xp: 80,
      hints: [
        'For step 1, write the name of the next screen inside the quotes: `href="#pay"`.',
        'For step 2, add a new line: `<p><a href="#choose">Change my pizza</a></p>`. Step 4 works in the same way, with `#pay`.',
        'For step 3, say what happened and what is safe: "Your bank refused the card. Your pizza is still in the order."',
        'For step 5, the start tag becomes `<h2 id="placed">`. For step 6, name the pizza and a time.',
      ],
      starter: {
        html: `<!-- The flow:

       Choose a pizza  ->  Pay  ->  Order placed (the end)
                            |
                            no
                            |
                       Card refused -->

<h1>Pizza to go</h1>

<h2 id="choose">Choose a pizza</h2>
<!-- 1. This arrow leads nowhere. Let it go to the Pay screen: #pay -->
<p><a href="#">Order a Margherita</a></p>

<h2 id="pay">Pay</h2>
<p><a href="#placed">Pay $9</a></p>
<!-- 2. What if people want another pizza?
        Add a link back to #choose: Change my pizza -->

<h2 id="refused">Card refused</h2>
<!-- 3. Say what happened, and that the order is not lost. -->
<p class="why">Error.</p>
<!-- 4. This screen is a dead end.
        Add a link back to #pay: Try another card -->

<!-- 5. The link "Pay $9" looks for a screen with the name placed.
        Give this heading that id. -->
<h2>Order placed</h2>
<!-- 6. Say which pizza is coming, and at what time. -->
<p class="end">Thanks!</p>
`,
      },
      solution: {
        html: `<h1>Pizza to go</h1>

<h2 id="choose">Choose a pizza</h2>
<p><a href="#pay">Order a Margherita</a></p>

<h2 id="pay">Pay</h2>
<p><a href="#placed">Pay $9</a></p>
<p><a href="#choose">Change my pizza</a></p>

<h2 id="refused">Card refused</h2>
<p class="why">Your bank refused the card. Your pizza is still in the order.</p>
<p><a href="#pay">Try another card</a></p>

<h2 id="placed">Order placed</h2>
<p class="end">Your Margherita is ready at 18:30.</p>
`,
      },
      tests: [
        check('choose-pay', '"Choose a pizza" leads to the Pay screen', `${LINKS_OF} const links = linksOf("choose"); ${fail('!links.includes("#pay")', '"The links of this screen go to: " + (links.join(", ") || "nowhere")')}`),
        check('pay-back', 'The Pay screen has a way back to the pizzas', `${LINKS_OF} const links = linksOf("pay"); ${fail('!links.includes("#choose")', '"The links of this screen go to: " + (links.join(", ") || "nowhere")')}`),
        check('refused-words', '"Card refused" says what happened, and that the order is safe', `const t = $t.text(".why"); ${fail('t.length < 20 || /^error/i.test(t)', '"It says only: " + (t || "nothing")')} ${fail('!/order|pizza/i.test(t)', '"It does not say what happens to the order."')}`),
        check('refused-back', '"Card refused" has a way back to the Pay screen', `${LINKS_OF} const links = linksOf("refused"); ${fail('!links.includes("#pay")', '"The links of this screen go to: " + (links.join(", ") || "nowhere. It is a dead end")')}`),
        check('end-id', 'The last screen has the name "placed"', `const h = $t.all("h2").find((e) => /order placed/i.test(e.textContent)); ${fail('!h', '"The heading Order placed is missing."')} ${fail('h.id !== "placed"', 'h.id ? "Its id is: " + h.id : "The heading has no id yet."')}`),
        check('end-words', 'The last screen names the pizza and a time', `const t = $t.text(".end"); ${fail('!/margherita/i.test(t)', '"It does not name the pizza. It says: " + (t || "nothing")')} ${fail('!/[0-9]/.test(t)', '"It does not say a time. It says: " + t')}`),
        check('no-lost-link', 'Every link leads to a screen that exists', `const names = $t.all("[id]").map((e) => "#" + e.id); const lost = $t.all("a").map((a) => a.getAttribute("href")).filter((h) => !names.includes(h)); ${fail('lost.length > 0', '"No screen has the name that this link looks for: " + lost[0]')}`),
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'flows-check',
      title: 'User Flows Check',
      brief: 'Six questions about drawing the steps of a task, including the steps that go wrong.',
      difficulty: 2,
      xp: 110,
      passThreshold: 0.8,
      hints: [
        'A flow is about one person finishing one task.',
        'For every problem, ask: what can this person do next?',
      ],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'concept',
          prompt: 'What does a user flow show?',
          options: [
            { id: 'a', text: 'Every step a person takes to finish one task' },
            { id: 'b', text: 'The colours and pictures on the home page', feedback: 'That is how one screen looks. A flow shows the route between screens.' },
            { id: 'c', text: 'A list of every page on the site', feedback: 'A list of pages does not say who goes where, or why.' },
          ],
          correct: ['a'],
          explanation: 'A user flow follows one person through one task, from start to end.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'Look at this part of a flow. What is wrong with it?',
          code: '[ Pay by card ]\n      |\n< Card accepted? >-- yes --> ( Order placed )\n      |\n      no\n      |\n[ "Payment failed" ]',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: 'A diamond must have three arrows', feedback: 'Two answers are fine. "Yes" and "no" cover this question.' },
            { id: 'b', text: '"Payment failed" is a dead end: no arrow leaves it' },
            { id: 'c', text: 'The happy path is missing', feedback: 'It is there: pay, "yes", then "Order placed".' },
          ],
          correct: ['b'],
          explanation: 'Someone whose card is refused has nowhere to go. An arrow back to the payment step would let them try another card.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'A cinema site asks people to create an account before they can see film times. Many leave at that step. What is the best change to the flow?',
          options: [
            { id: 'a', text: 'Make the account form look nicer', feedback: 'The form is still in the way. People came for film times.' },
            { id: 'b', text: 'Add a screen that explains why accounts are useful', feedback: 'Now there is one more step before the thing they want.' },
            { id: 'c', text: 'Show the film times first, and offer an account at the end' },
          ],
          correct: ['c'],
          explanation: 'People do not need an account to look at times. Remove the step, or move it to a place where it helps.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'Someone fills in a long order. At the last step, one item is sold out. What should happen next?',
          options: [
            { id: 'a', text: 'Say which item is sold out, and let them remove or swap it' },
            { id: 'b', text: 'Empty the order and go back to the home page', feedback: 'They lose all their work because of one item.' },
            { id: 'c', text: 'Take the payment, and write to them later', feedback: 'They pay for something they cannot have, and find out too late.' },
          ],
          correct: ['a'],
          explanation: 'Name the problem, keep the rest of the order, and give a next step.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept',
          prompt: 'When is the best time to draw the error paths?',
          options: [
            { id: 'a', text: 'After the first person complains', feedback: 'By then people are already stuck, and the change costs much more.' },
            { id: 'b', text: 'Right after the happy path, before you make the screens' },
            { id: 'c', text: 'Never: good sites do not have problems', feedback: 'Things go wrong on every site. Cards are refused, and people make typing mistakes.' },
          ],
          correct: ['b'],
          explanation: 'Problems found on paper are cheap to fix. They also show you which screens you still need.',
        },
        {
          id: 'q6', type: 'fill', style: 'fill-gap',
          prompt: 'The route through a flow when everything goes right is called the ____ path.',
          accept: ['happy', 'Happy', 'happy path'],
          explanation: 'It is the happy path. The routes for problems are the error paths.',
        },
      ],
    },
  ],
  masteryRequires: ['flow-order', 'flows-check'],
};

/* ================================================================== */
/* ui.wireframes                                                        */
/* ================================================================== */

/** One café page, drawn as a wireframe by the shared CSS and "finished" by the variants. */
const cafePage =
  '<main>\n<div class="nav"><strong>Corner Café</strong><span>Menu</span><span>Visit us</span></div>\n<div class="photo">Photo: the café in the morning</div>\n<h2>Fresh bread and coffee, every day</h2>\n<p>Open from 7:00 to 16:00. Find us at 5 High Street.</p>\n<button>Order for pickup</button>\n</main>';

const wireframes: Lesson = {
  estimatedMinutes: 45,
  objectives: [
    { id: 'o1', text: 'Explain what a wireframe shows, and what it leaves out on purpose.' },
    { id: 'o2', text: 'Sketch several ideas on paper before you choose one.' },
    { id: 'o3', text: 'Turn a user flow into a set of screens, starting with the phone size.' },
    { id: 'o4', text: 'Choose the right tool for each stage: paper, a drawing tool, then code.' },
  ],
  newTerms: [
    { term: 'wireframe', plain: 'A simple drawing of one screen, made of boxes and lines. It shows what goes where, without colours or pictures.', concept: 'wireframe' },
    { term: 'low fidelity', plain: 'Rough and quick, such as a pen sketch. It shows the idea, not the final look.', concept: 'wireframe' },
    { term: 'high fidelity', plain: 'Close to the finished screen, with real colours, text and pictures.', concept: 'wireframe' },
    { term: 'prototype', plain: 'Here, a set of drawn screens you can click through, to try a design before it is built.', concept: 'classes' },
    { term: 'Figma', plain: 'A popular drawing tool for screens. It works in the browser, and you can start for free.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A wireframe is like a floor plan',
      intro: 'Nobody builds a house and then asks where the kitchen should go. First there is a floor plan. A [[wireframe]] is the floor plan of a screen.',
      pairs: [
        { icon: '📐', everyday: 'The floor plan, drawn with simple lines', idea: 'The wireframe: boxes that show what goes where' },
        { icon: '🍳', everyday: 'Is the kitchen near the dining room?', idea: 'Are the things people use together close together?' },
        { icon: '🎨', everyday: 'Paint and curtains, chosen later', idea: 'Colours, fonts and pictures, added at the end' },
        { icon: '✏️', everyday: 'Moving a wall with a rubber', idea: 'Moving a part of the screen in seconds' },
        { icon: '🧱', everyday: 'Moving a wall made of brick', idea: 'Changing a screen that is already built: slow and costly' },
      ],
      limits: 'A house has one size. Your page must fit phones and wide screens, so you often need more than one drawing of the same page.',
    },
    {
      kind: 'text',
      heading: 'Boxes and lines, on purpose',
      body: 'A [[wireframe]] answers three questions about one screen:\n\n- **What is on it?** The heading, the words, the buttons.\n- **Where is it?** What comes first, and what sits side by side.\n- **What matters most?** The biggest, clearest thing is the one people came for.\n\nIt leaves out colours, photos and fonts. That is not laziness. When people see a colour, they talk about the colour. When they see grey boxes, they talk about whether the page makes sense.',
    },
    {
      kind: 'preview',
      heading: 'From wireframe to finished screen',
      intro: 'The HTML is the same each time. Switch between the three versions. Notice that the places of things hardly change.',
      html: cafePage,
      css:
        'body { font-family: system-ui, sans-serif; margin: 12px 16px; color: #333; }\n.nav { display: flex; gap: 16px; padding: 8px; border: 2px solid #999; }\n.nav strong { margin-right: auto; }\n.photo { margin: 12px 0; height: 80px; display: flex; align-items: center; justify-content: center; border: 2px dashed #999; background: #eee; }\nh2 { margin: 8px 0; font-size: 22px; }\np { margin: 8px 0; }\nbutton { padding: 10px 16px; border: 2px solid #333; background: white; font: inherit; }',
      variants: [
        { label: 'Wireframe', css: '', note: 'Lines and grey only. You can already ask: is the button easy to find? Is the address in a good place?' },
        { label: 'Better wireframe', css: 'main { display: flex; flex-direction: column; }\nbutton { align-self: flex-start; }\n.photo { order: 1; height: 50px; }', note: 'The photo moved below the button, so people see the words and the button first. Trying this idea took seconds.' },
        { label: 'Finished', css: 'body { background: #fffaf3; color: #3b2a1a; }\nmain { display: flex; flex-direction: column; }\n.nav { border: 0; border-bottom: 1px solid #e3d3bd; }\n.photo { order: 1; height: 70px; border: 0; border-radius: 12px; background: linear-gradient(120deg, #f2c48d, #b8693d); color: #3b2a1a; }\nh2 { font-size: 26px; }\nbutton { align-self: flex-start; border: 0; border-radius: 8px; background: #8a3b12; color: white; font-weight: 700; }', note: 'Colour and style come last. The plan underneath is the one you agreed on.' },
      ],
      height: 330,
    },
    {
      kind: 'pipeline',
      heading: 'Cheap first, costly last',
      intro: 'Move to the next stage only when the current one makes sense. Mistakes cost more at every stage.',
      stages: [
        { name: 'Paper sketch', detail: 'Draw with a pen. Each sketch takes about a minute, so most of them can go in the bin.', view: 'Time to change it: seconds\nGood for: trying many ideas' },
        { name: 'Tidy wireframe', detail: 'Draw the best idea again with straight lines and real words. Use paper or a tool such as [[Figma]].', view: 'Time to change it: minutes\nGood for: agreeing what goes where' },
        { name: 'Clickable screens', detail: 'Join the drawings, so a tap on a button opens the next one. This is a [[prototype]]. People can try it, but nothing works behind it.', view: 'Time to change it: minutes to hours\nGood for: watching someone try the flow' },
        { name: 'Finished design', detail: 'Add the colours, text sizes and pictures. This is [[high fidelity]].', view: 'Time to change it: hours\nGood for: agreeing how it looks' },
        { name: 'Code', detail: 'Now write the HTML and CSS. The big questions already have answers.', view: 'Time to change it: hours to days\nGood for: the real thing' },
      ],
    },
    {
      kind: 'text',
      heading: 'Start with paper, and draw more than one',
      body: 'Your first idea is rarely your best one. Try this exercise, which designers call **Crazy Eights**:\n\n1. Fold a sheet of paper three times, then open it. You have eight boxes.\n2. Draw one idea for the same screen in each box.\n3. Give yourself eight minutes in total.\n\nThe sketches will be ugly. That is fine. You do not need to draw well: a box, a line and a word are enough. After the fourth box, the easy ideas are gone and the interesting ones begin.',
    },
    {
      kind: 'code',
      heading: 'The common signs in a wireframe',
      language: 'text',
      code: '+--------------------------------+\n|  Corner Café       Menu  Visit |   <- top bar\n+--------------------------------+\n|  +--------------------------+  |\n|  | \\                      / |  |\n|  |    \\       X        /    |  |   <- box with a cross: a picture\n|  | /                      \\ |  |\n|  +--------------------------+  |\n|                                |\n|  FRESH BREAD EVERY DAY         |   <- big text: a heading\n|  ~~~~~~~~~~~~~~~~~~~~~~~       |   <- wavy lines: a paragraph\n|  ~~~~~~~~~~~~~~~~              |\n|                                |\n|  [ Order for pickup ]          |   <- box with words: a button\n+--------------------------------+',
      caption: 'Use wavy lines for long text, but write the real words for headings and buttons. "Order for pickup" can be judged. "Button" cannot.',
    },
    {
      kind: 'steps',
      heading: 'From flow to wireframes',
      steps: [
        { title: 'Take your user flow', detail: 'Each rectangle in the flow is a screen you need to draw. The error paths need screens too.' },
        { title: 'List what each screen needs', detail: 'Write the list before you draw. Put the most important thing at the top.' },
        { title: 'Draw the phone size first', detail: 'A small screen makes you choose what matters. There is no room for the rest.' },
        { title: 'Then draw the wide size', detail: 'Decide which parts move side by side. This will become your responsive CSS.' },
        { title: 'Show it to someone', detail: 'Ask them what they would tap first. If they are not sure, change the drawing, not the person.' },
      ],
    },
    {
      kind: 'code',
      heading: 'A grey box in CSS',
      language: 'css',
      code: '/* Stands where a photo will be */\n.photo {\n  height: 120px;\n  border: 2px dashed gray;\n  background: #eeeeee;\n}\n\n/* Phones: the parts stand one below the other.\n   From 700px wide: side by side. */\n@media (min-width: 700px) {\n  .top {\n    display: flex;\n    gap: 16px;\n  }\n}',
      caption: 'You can also make a tidy wireframe with the HTML and CSS you know. `dashed` draws the border as short lines, a common sign for "something comes here". Keep everything grey until the plan is right.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Which tool should you use?',
      body: 'Start with paper. When you want tidy, shareable screens, [[Figma]] is the tool many teams use, and you can start for free. Other tools work too. The thinking matters more than the tool.',
    },
    {
      kind: 'summary',
      points: [
        'A wireframe shows what goes where, and leaves out colours and pictures on purpose.',
        'Sketch on paper first, and draw several ideas before you choose one.',
        'Each rectangle in your user flow becomes a screen to draw.',
        'Draw the phone size first. It makes you choose what matters.',
        'Write real words on headings and buttons.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Starting with colours and fonts', why: 'You spend hours on the look of a page, then find that the order is wrong.', fix: 'Stay with grey boxes until the plan makes sense.' },
    { mistake: 'Filling the drawing with "Lorem ipsum"', why: 'This fake text always fits. Real headings are longer or shorter, and they change the page.', fix: 'Write real words for headings, buttons and labels, even in a sketch.' },
    { mistake: 'Falling in love with the first idea', why: 'With only one drawing, you have nothing to compare it with.', fix: 'Draw at least three different versions, then choose.' },
  ],
  realWorld: [
    'Many app teams sketch on paper or a whiteboard before anyone opens a drawing tool.',
    'Developers often receive wireframes or Figma screens, and turn them into HTML and CSS.',
    'Customers say more useful things about a rough sketch. A polished picture looks finished, so people are shy about changing it.',
  ],
  activities: [
    {
      kind: 'order',
      id: 'cheap-first',
      title: 'Cheap First, Costly Last',
      brief: 'You are planning a page for a small gym. Put the work in the order that finds mistakes when they are still cheap.',
      difficulty: 2,
      xp: 90,
      hints: [
        'Know the task before you draw any screen.',
        'Many rough ideas come before one tidy drawing.',
        'Colour comes after the plan, and code comes last.',
      ],
      items: [
        { id: 'flow', label: 'Draw the user flow for "join the gym"' },
        { id: 'sketch', label: 'Sketch six quick ideas on paper' },
        { id: 'tidy', label: 'Pick the best idea and draw a tidy wireframe' },
        { id: 'try', label: 'Join the wireframes, and watch a friend tap through them' },
        { id: 'look', label: 'Add the gym\'s colours, fonts and photos' },
        { id: 'code', label: 'Write the HTML and CSS' },
      ],
      orderingRules: [
        { before: 'flow', after: 'sketch', reason: 'The flow tells you which screens you need to sketch.' },
        { before: 'sketch', after: 'tidy', reason: 'You can only pick the best idea when you have several.' },
        { before: 'tidy', after: 'try', reason: 'Your friend needs readable screens to tap through.' },
        { before: 'try', after: 'look', reason: 'Find the confusing parts first. Changing grey boxes is much faster than changing finished art.' },
        { before: 'look', after: 'code', reason: 'Code is the slowest thing to change, so it comes last.' },
      ],
    },
    {
      kind: 'page',
      id: 'taxi-wireframe',
      title: 'Turn a Sketch into Grey Boxes',
      brief: 'You have a paper sketch for a taxi site. Build it as a wireframe: real words, grey boxes, phone size first. Steps 1 and 2 are in index.html, and steps 3 to 5 are in styles.css.',
      difficulty: 2,
      xp: 80,
      hints: [
        'For step 1, change only the words between the tags of `<h1>` and `<button>`.',
        'For step 2, cut the whole line with `class="history"`. Paste it below the last `</div>`, before `</body>`.',
        'Step 3 needs two lines in `.photo`: `height: 120px;` and `border: 2px dashed gray;`. Step 4 needs `width: 100%;` in `button`.',
        'For step 5, write `display: flex;` and `gap: 16px;` in the `.top` rule inside the media query.',
      ],
      starter: {
        html: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>City Taxis</title>
  </head>
  <body>
    <!-- The sketch, phone size:

         +---------------------------+
         |  A TAXI IN 10 MINUTES     |
         |  From $8 in the city.     |
         |  [      Book a taxi     ] |
         |  +---------------------+  |
         |  |        photo        |  |
         |  +---------------------+  |
         |  Our history              |
         +---------------------------+

         1. Write the real words on the heading and the button.
         2. People come to book a taxi, not to read.
            Move the history down, below the photo. -->
    <p class="history">We have been driving people home since 1982.</p>
    <div class="top">
      <div class="words">
        <h1>Heading</h1>
        <p>From $8 in the city.</p>
        <button>Button</button>
      </div>
      <div class="photo">Photo: a taxi at night</div>
    </div>
  </body>
</html>
`,
        css: `body {
  font-family: system-ui, sans-serif;
  margin: 16px;
  color: #333333;
}

/* 3. Make this a grey box: 120px high,
      with the border 2px dashed gray. */
.photo {
  background: #eeeeee;
}

/* 4. Booking matters most.
      Make the button as wide as its space: 100%. */
button {
  padding: 12px;
  margin-bottom: 16px;
  border: 2px solid #333333;
  background: white;
  font-size: 18px;
}

/* Both parts share a wide screen. Leave this rule as it is. */
.words, .photo {
  flex-grow: 1;
}

/* 5. From 700px wide, put the words and the photo
      side by side, with a gap of 16px. */
@media (min-width: 700px) {
  .top {
  }
}
`,
      },
      solution: {
        html: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>City Taxis</title>
  </head>
  <body>
    <div class="top">
      <div class="words">
        <h1>A taxi in 10 minutes</h1>
        <p>From $8 in the city.</p>
        <button>Book a taxi</button>
      </div>
      <div class="photo">Photo: a taxi at night</div>
    </div>
    <p class="history">We have been driving people home since 1982.</p>
  </body>
</html>
`,
        css: `body {
  font-family: system-ui, sans-serif;
  margin: 16px;
  color: #333333;
}

.photo {
  height: 120px;
  border: 2px dashed gray;
  background: #eeeeee;
}

button {
  width: 100%;
  padding: 12px;
  margin-bottom: 16px;
  border: 2px solid #333333;
  background: white;
  font-size: 18px;
}

.words, .photo {
  flex-grow: 1;
}

@media (min-width: 700px) {
  .top {
    display: flex;
    gap: 16px;
  }
}
`,
      },
      tests: [
        check('heading', 'The heading has the words of the sketch', fail('!/a taxi in (10|ten) minutes/i.test($t.text("h1"))', '"The heading says: " + ($t.text("h1") || "nothing")')),
        check('button', 'The button has the words of the sketch', fail('!/book a taxi/i.test($t.text("button"))', '"The button says: " + ($t.text("button") || "nothing")')),
        drawn('history', 'On a phone, the history comes below the photo', { check: 'relation', selector: '.history', relation: 'below', other: '.photo' }, 360),
        drawn('photo-height', 'The photo box is 120px high', { check: 'style', selector: '.photo', property: 'height', equals: '120px' }),
        drawn('photo-border', 'The photo box has a dashed border', { check: 'style', selector: '.photo', property: 'border-top-style', equals: 'dashed' }),
        drawn('wide-button', 'On a phone, the button is as wide as its space', { check: 'size', selector: 'button', minWidth: 300 }, 360),
        drawn('phone', 'On a phone, the photo is below the words', { check: 'relation', selector: '.photo', relation: 'below', other: '.words' }, 360),
        drawn('wide', 'On a wide screen, the photo is to the right of the words', { check: 'relation', selector: '.photo', relation: 'right-of', other: '.words' }, 900),
        drawn('gap', 'On a wide screen, the gap between them is 16px', { check: 'style', selector: '.top', property: 'column-gap', equals: '16px' }, 900),
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'wireframes-check',
      title: 'Wireframes Check',
      brief: 'Six questions about planning screens cheaply.',
      difficulty: 2,
      xp: 110,
      passThreshold: 0.8,
      hints: [
        'Ask what is cheapest to change at this moment.',
        'A wireframe is about what goes where, not how it looks.',
      ],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'concept',
          prompt: 'Why does a wireframe leave out colours and photos?',
          options: [
            { id: 'a', text: 'So people talk about the plan of the page, not its look' },
            { id: 'b', text: 'Because drawing tools cannot show colours', feedback: 'They can. Leaving them out is a choice.' },
            { id: 'c', text: 'Because the finished page will have no colours', feedback: 'Colours come later, once the plan is agreed.' },
          ],
          correct: ['a'],
          explanation: 'Grey boxes keep everyone on the first question: is the right thing in the right place?',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'You have one hour to plan a new home page. What is the best way to begin?',
          options: [
            { id: 'a', text: 'Write the HTML, because you will need it anyway', feedback: 'Code is the slowest way to try an idea. You will want to keep it, even if it is wrong.' },
            { id: 'b', text: 'Draw several quick sketches on paper' },
            { id: 'c', text: 'Spend the hour on one perfect drawing', feedback: 'With one idea you have nothing to compare.' },
          ],
          correct: ['b'],
          explanation: 'Sketches take a minute each. You can try many ideas and lose nothing when one goes in the bin.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading',
          prompt: 'This phone wireframe is for a taxi site. People come to book a taxi. What should change first?',
          code: '+----------------------------+\n|  City Taxis                |\n+----------------------------+\n|  OUR HISTORY               |\n|  ~~~~~~~~~~~~~~~~~~~~~~    |\n|  ~~~~~~~~~~~~~~~~~~~~~~    |\n|  ~~~~~~~~~~~~~~~~~~~~~~    |\n|                            |\n|  book a taxi               |   <- small link\n+----------------------------+',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: 'Add a photo of a taxi at the top', feedback: 'This pushes the thing people came for even further down.' },
            { id: 'b', text: 'Choose a better colour for the link', feedback: 'The place and size are wrong. Colour is a question for later.' },
            { id: 'c', text: 'Move "Book a taxi" to the top, and make it a large button' },
          ],
          correct: ['c'],
          explanation: 'The most important thing goes first and looks most important. The history can go below it.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept',
          prompt: 'Why is it useful to draw the phone size first?',
          options: [
            { id: 'a', text: 'Little space makes you decide what matters most' },
            { id: 'b', text: 'Wide screens are no longer used', feedback: 'Many people still use laptops. You will draw that size next.' },
            { id: 'c', text: 'Phone pages need no CSS', feedback: 'Every size needs CSS. That is not the reason.' },
          ],
          correct: ['a'],
          explanation: 'On a small screen there is no room for extras. It is easier to add space later than to remove things.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'In a sketch, which text is the most useful on the main button?',
          options: [
            { id: 'a', text: 'Button', feedback: 'Nobody can tell what it does, so nobody can say if it is right.' },
            { id: 'b', text: 'Lorem ipsum', feedback: 'This is fake text. It hides problems with length and meaning.' },
            { id: 'c', text: 'Send my order' },
          ],
          correct: ['c'],
          explanation: 'Real words let people judge the screen. They also show you if the text fits.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'You want to see if people can follow your five wireframes. Nothing is built yet. What do you do?',
          options: [
            { id: 'a', text: 'Build all five screens first, so the test is fair', feedback: 'Then every problem you find is expensive to fix.' },
            { id: 'b', text: 'Join the drawings so taps open the next one, and watch someone try' },
            { id: 'c', text: 'Send the drawings and ask, "Do you like them?"', feedback: 'People can like a screen that they cannot use.' },
          ],
          correct: ['b'],
          explanation: 'Clickable drawings, or even paper screens that you swap by hand, show you where people get lost.',
        },
      ],
    },
  ],
  masteryRequires: ['cheap-first', 'wireframes-check'],
};

/* ================================================================== */
/* ui.screen-states                                                     */
/* ================================================================== */

const stateCss =
  'body { font-family: system-ui, sans-serif; margin: 12px 16px; color: #1f2933; }\nh2 { margin: 0 0 12px; font-size: 20px; }\n.ideal, .loading, .empty, .error { display: none; }\nul { margin: 0; padding: 0; list-style: none; }\nli { padding: 10px 12px; margin-bottom: 8px; border: 1px solid #cbd2d9; border-radius: 8px; }\n.bar { height: 42px; margin-bottom: 8px; border-radius: 8px; background: #e4e7eb; }\n.error { padding: 12px; border: 2px solid #b42318; border-radius: 8px; background: #fef3f2; }\n.empty { padding: 16px; border: 1px dashed #7b8794; border-radius: 8px; }\np { margin: 0 0 8px; }\nbutton { padding: 8px 14px; font: inherit; }';

const statesLabCss =
  'body { font-family: system-ui, sans-serif; margin: 16px; color: #1f2933; }\n.card { padding: 16px; margin-bottom: 16px; border: 1px solid #cbd2d9; border-radius: 8px; }\n';

const screenStates: Lesson = {
  estimatedMinutes: 35,
  objectives: [
    { id: 'o1', text: 'Name the main states of a screen: loading, empty, error, partial and ideal.' },
    { id: 'o2', text: 'Write an empty screen that tells people what to do next.' },
    { id: 'o3', text: 'Write an error message that says what happened and how to continue.' },
    { id: 'o4', text: 'Show errors and progress with words, not only with colour or movement.' },
  ],
  newTerms: [
    { term: 'screen state', plain: 'One of the ways the same screen can look, such as loading, empty or full.', concept: 'screen-states' },
    { term: 'empty state', plain: 'What a screen shows when there is nothing in it yet.', concept: 'screen-states' },
    { term: 'loading state', plain: 'What a screen shows while people wait for its content.', concept: 'screen-states' },
    { term: 'error state', plain: 'What a screen shows when something has gone wrong.', concept: 'screen-states' },
    { term: 'skeleton', plain: 'Grey shapes in the places where the content will appear. They show what is coming.', concept: 'screen-states' },
    { term: 'alert role', plain: 'The attribute `role="alert"`. It marks an urgent message, so a screen reader says it right away.', concept: 'logging' },
    { term: 'ideal state', plain: 'The screen with all its content, exactly as you imagined it.', concept: 'screen-states' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A screen is like a restaurant',
      intro: 'A restaurant is not always full of happy people eating. Staff plan for quiet days, slow kitchens and broken ovens too. A screen needs the same planning. Each situation is a [[screen state]].',
      pairs: [
        { icon: '🍽️', everyday: 'Your food is on the table', idea: 'The [[ideal state]]: all the content is there' },
        { icon: '⏳', everyday: '"Your food will be ten minutes"', idea: 'The [[loading state]]: it is coming, please wait' },
        { icon: '🪑', everyday: 'An empty table with a menu on it', idea: 'The [[empty state]]: nothing yet, and here is how to start' },
        { icon: '🔥', everyday: '"The oven is broken, but we have salads"', idea: 'The [[error state]]: what went wrong, and what you can still do' },
      ],
      limits: 'A waiter can see your face and explain. A screen cannot, so its words must do all the explaining.',
    },
    {
      kind: 'text',
      heading: 'The screens nobody draws',
      body: 'When you design a list of messages, you probably imagine five nice messages. But think of the first day. A new person has **no** messages. On a slow phone, they see **nothing** for six seconds. In a tunnel, the list **cannot load** at all.\n\nIf you do not design these moments, people still see them. They see a white page, and they think your site is broken.',
    },
    {
      kind: 'preview',
      heading: 'One screen, five states',
      intro: 'This is one list of plants. Switch between its states, and read what each one tells the person.',
      html:
        '<h2>My plants</h2>\n<div class="loading"><p>Loading your plants…</p><div class="bar"></div><div class="bar"></div><div class="bar"></div></div>\n<div class="empty"><p><strong>No plants yet</strong></p><p>Add your first plant, and we will remind you when to water it.</p><button>Add a plant</button></div>\n<div class="error"><p><strong>We could not load your plants</strong></p><p>Check your internet connection, then try again. Your plants are safe.</p><button>Try again</button></div>\n<ul class="ideal"><li>Fern: water today</li><li class="more">Cactus: water in 9 days</li><li class="more">Basil: water tomorrow</li></ul>',
      css: stateCss,
      variants: [
        { label: 'Ideal', css: '.ideal { display: block; }', note: 'The screen everyone imagines first. It is only one of five.' },
        { label: 'Loading', css: '.loading { display: block; }', note: 'Grey bars, called a skeleton, sit where the plants will be. The words say what is happening.' },
        { label: 'Empty', css: '.empty { display: block; }', note: 'It says what belongs here, why it is useful, and gives one button to begin.' },
        { label: 'Error', css: '.error { display: block; }', note: 'It says what failed, what to do, and that nothing is lost.' },
        { label: 'Partial', css: '.ideal { display: block; }\n.more { display: none; }', note: 'Only one plant. Does your screen still look right with one item, or with two hundred?' },
      ],
      height: 260,
    },
    {
      kind: 'text',
      heading: 'Empty: an invitation',
      body: 'A good [[empty state]] has three parts:\n\n- **What goes here:** "No plants yet".\n- **Why it is worth it:** "We will remind you when to water them."\n- **One clear next step:** a button, "Add a plant".\n\nThere is more than one kind of empty. A search with no results is empty too. Repeat what the person searched for, then suggest something: "No results for *firn*. Check the spelling, or see all plants."',
    },
    {
      kind: 'text',
      heading: 'Loading: show that something is happening',
      body: 'People can wait, if they know that something is happening. These limits are a useful guide:\n\n- **About 0.1 seconds** feels instant. Show nothing.\n- **About 1 second** is noticeable, but people stay with their thought.\n- **More than 1 second** needs a sign, such as a [[skeleton]] or the word "Loading…".\n- **About 10 seconds** is the limit of attention. Show how much is done, such as "3 of 8 photos sent".\n\nA skeleton is good for lists and cards, because it keeps the space ready. The page then does not jump when the content arrives.',
    },
    {
      kind: 'text',
      heading: 'Error: help, do not blame',
      body: 'A good [[error state]] answers three questions, in everyday words:\n\n1. **What happened?** "We could not send your message."\n2. **What can I do now?** "Check your connection, then try again."\n3. **Is my work safe?** "We have kept your text."\n\nAvoid codes such as "Error 0x80" and words such as "invalid" or "illegal". Never blame the person. Say "We need a date in the future", not "You entered a wrong date".',
    },
    {
      kind: 'code',
      heading: 'Three states in HTML',
      language: 'html',
      code: '<!-- Loading: role="status" lets a screen reader read it aloud -->\n<p role="status">Loading your plants…</p>\n\n<!-- Empty: what, why, and one next step -->\n<section class="empty">\n  <h2>No plants yet</h2>\n  <p>Add your first plant, and we will remind you to water it.</p>\n  <a href="/plants/new">Add a plant</a>\n</section>\n\n<!-- Error: role="alert" is read aloud right away -->\n<section class="error" role="alert">\n  <h2>We could not load your plants</h2>\n  <p>Check your connection, then try again. Your plants are safe.</p>\n  <button>Try again</button>\n</section>',
      caption: '`role="status"` marks a calm update. `role="alert"` marks something urgent. Screen readers can speak both when they appear on the page, so people who cannot see the change still hear it.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Red is not a message',
      body: 'Some people cannot tell red from green, and some cannot see the screen. A red box alone tells them nothing. Always add words. An icon helps too.',
    },
    {
      kind: 'steps',
      heading: 'A checklist for every screen',
      steps: [
        { title: 'Ideal', detail: 'What does it look like with normal, real content?' },
        { title: 'Empty', detail: 'What does a new person see on day one? What does a search with no results show?' },
        { title: 'Loading', detail: 'What do people see if it takes five seconds?' },
        { title: 'Error', detail: 'What if the internet drops? Can they try again, and is their work safe?' },
        { title: 'Too little and too much', detail: 'Try one item, then two hundred. Try a very long name, and a photo that is missing.' },
      ],
    },
    {
      kind: 'summary',
      points: [
        'Every screen has several states: ideal, loading, empty, error and partial.',
        'An empty state says what goes here, why, and what to do first.',
        'After about a second of waiting, show a sign that something is happening.',
        'An error says what happened, what to do now, and whether work is safe.',
        'Never show a state with colour alone. Use words.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Designing only the ideal state', why: 'New people see the empty screen first. A blank page looks broken.', fix: 'Draw all five states before you call the screen finished.' },
    { mistake: 'Writing "Something went wrong" and nothing else', why: 'People do not know if they should wait, try again or give up.', fix: 'Say what failed, and add a next step such as a "Try again" button.' },
    { mistake: 'Showing a turning circle that never stops', why: 'If the content never comes, people wait forever.', fix: 'After some time, change to the error state and offer another try.' },
  ],
  realWorld: [
    'Email apps show a friendly picture and a few words when your inbox is empty.',
    'Many video and social apps show grey boxes in the shape of posts while the real ones load.',
    'Chat apps mark a message that was not sent, and let you tap to try again. Your text is never lost.',
  ],
  activities: [
    {
      kind: 'page',
      id: 'states-lab',
      title: 'Design the Empty and Error States',
      brief: 'A recipe site shows a blank box for new people, and a code when loading fails. Write a helpful empty state and a helpful error state.',
      difficulty: 3,
      xp: 150,
      hints: [
        'The empty box needs a heading, a short paragraph and a link: `<h2>No recipes yet</h2>`, then `<p>…</p>`, then `<a href="/recipes/new">Add a recipe</a>`.',
        'In the error box, replace the code with a heading that says what happened. Add a paragraph that says what to do.',
        'The button text is "Try again": `<button>Try again</button>`. Add `role="alert"` to the error box itself.',
        'In the CSS: `.empty { text-align: center; }` and `.error { border: 2px solid #b42318; }`.',
      ],
      starter: {
        html:
          '<!DOCTYPE html>\n<html lang="en">\n  <head>\n    <title>My recipes</title>\n  </head>\n  <body>\n    <h1>My recipes</h1>\n\n    <!-- 1. Empty state: add an h2, a paragraph that says why\n            recipes are useful here, and a link "Add a recipe". -->\n    <section class="card empty">\n    </section>\n\n    <!-- 2. Error state: replace the code. Use an h2 for what happened,\n            a paragraph for what to do, and a button "Try again".\n         3. Add role="alert" to this section. -->\n    <section class="card error">\n      <p>ERR_0x80042</p>\n    </section>\n  </body>\n</html>\n',
        css: `${statesLabCss}\n/* 4. Put the text of the empty state in the center. */\n.empty {\n}\n\n/* 5. Give the error state a border: 2px solid #b42318. */\n.error {\n}\n`,
      },
      solution: {
        html:
          '<!DOCTYPE html>\n<html lang="en">\n  <head>\n    <title>My recipes</title>\n  </head>\n  <body>\n    <h1>My recipes</h1>\n\n    <section class="card empty">\n      <h2>No recipes yet</h2>\n      <p>Save the meals you love, and find them again in seconds.</p>\n      <a href="/recipes/new">Add a recipe</a>\n    </section>\n\n    <section class="card error" role="alert">\n      <h2>We could not load your recipes</h2>\n      <p>Check your internet connection, then try again. Your recipes are safe.</p>\n      <button>Try again</button>\n    </section>\n  </body>\n</html>\n',
        css: `${statesLabCss}\n.empty {\n  text-align: center;\n}\n\n.error {\n  border: 2px solid #b42318;\n}\n`,
      },
      tests: [
        check('empty-words', 'The empty state has a heading and a paragraph, both with words', `${fail('$t.count(".empty h2") !== 1', '"The empty box needs one h2. It has " + $t.count(".empty h2") + "."')} ${fail('$t.text(".empty h2") === ""', '"The h2 in the empty box has no words yet."')} ${fail('$t.text(".empty p").length <= 10', '"The paragraph in the empty box is missing or very short."')}`),
        check('empty-step', 'The empty state gives one next step: "Add a recipe"', `${fail('$t.count(".empty a, .empty button") !== 1', '"The empty box needs one link or button. It has " + $t.count(".empty a, .empty button") + "."')} ${fail('!/add a recipe/i.test($t.text(".empty a, .empty button"))', '"The next step says: " + ($t.text(".empty a, .empty button") || "nothing")')}`),
        check('error-words', 'The error state says what happened in a heading, and what to do in a paragraph', `${fail('$t.count(".error h2") !== 1', '"The error box needs one h2. It has " + $t.count(".error h2") + "."')} ${fail('$t.text(".error h2").length <= 5', '"The h2 in the error box does not say what happened yet."')} ${fail('$t.text(".error p").length <= 10', '"The error box needs a paragraph that says what to do."')} ${fail('$t.text(".error p").includes("0x80042")', '"The paragraph still shows the code."')}`),
        check('no-code', 'The code ERR_0x80042 is gone', fail('$t.text("body").includes("0x80042")', '"The code is still on the page."')),
        check('retry', 'The error state has a "Try again" button', `${fail('$t.count(".error button") !== 1', '"The error box needs one button. It has " + $t.count(".error button") + "."')} ${fail('!/try again/i.test($t.text(".error button"))', '"The button says: " + ($t.text(".error button") || "nothing")')}`),
        check('alert', 'The error section has role="alert", so a screen reader reads it aloud', `const role = $t.attr("section.error", "role"); ${fail('role !== "alert"', 'role ? "The role is: " + role : "The error section has no role yet."')}`),
        { id: 'empty-center', description: 'The text of the empty state is in the center', render: { check: 'style', selector: '.empty', property: 'text-align', equals: 'center' } },
        { id: 'error-border', description: 'The error state has a 2px red border', render: { check: 'style', selector: '.error', property: 'border-top-width', equals: '2px' } },
        { id: 'error-colour', description: 'The border colour is #b42318', render: { check: 'style', selector: '.error', property: 'border-top-color', equals: 'rgb(180, 35, 24)' } },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'states-check',
      title: 'Screen States Check',
      brief: 'Six questions about screens that are empty, slow or broken.',
      difficulty: 2,
      xp: 110,
      passThreshold: 0.8,
      hints: [
        'For each message, ask: does the person know what to do next?',
        'Think of a new person, a slow phone and a tunnel with no internet.',
      ],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'A new person opens a photo app for the first time. They have no photos. What should they see?',
          options: [
            { id: 'a', text: 'A blank white screen', feedback: 'It looks broken. The person does not know what to do.' },
            { id: 'b', text: '"No photos yet. Add one to start your album." and an "Add a photo" button' },
            { id: 'c', text: '"Error: 0 photos found"', feedback: 'Nothing is wrong. Having no photos on day one is normal.' },
          ],
          correct: ['b'],
          explanation: 'A good empty state says what goes here, and gives one next step.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'Which error message helps the most?',
          options: [
            { id: 'a', text: 'Error 504', feedback: 'A code means nothing to most people.' },
            { id: 'b', text: 'You did something wrong.', feedback: 'It blames the person, and does not say what to do.' },
            { id: 'c', text: 'We could not save your note. Your text is still here. Try again.' },
          ],
          correct: ['c'],
          explanation: 'It says what happened, says the work is safe, and gives a next step.',
        },
        {
          id: 'q3', type: 'choice', style: 'concept',
          prompt: 'A list usually takes about three seconds to load. What is the best thing to show?',
          options: [
            { id: 'a', text: 'Grey shapes where the items will be, and the word "Loading…"' },
            { id: 'b', text: 'Nothing, because three seconds is short', feedback: 'Three seconds of white page is long enough for people to think it is broken.' },
            { id: 'c', text: 'The error state, until the list arrives', feedback: 'Nothing has failed. A false error makes people worry.' },
          ],
          correct: ['a'],
          explanation: 'After about a second, people need a sign. A skeleton also keeps the space ready.',
        },
        {
          id: 'q4', type: 'choice', style: 'code-reading',
          prompt: 'This box appears when a payment fails. What is the main problem?',
          code: '<div style="background: red; height: 40px;"></div>',
          codeLanguage: 'html',
          options: [
            { id: 'a', text: 'The box is not tall enough', feedback: 'A bigger red box still says nothing.' },
            { id: 'b', text: 'It uses colour alone, with no words' },
            { id: 'c', text: 'Red is the wrong colour for an error', feedback: 'Red is a common choice for errors. The problem is that there is nothing else.' },
          ],
          correct: ['b'],
          explanation: 'People who cannot see the colour get no message at all. Everyone else must guess what it means.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'Someone searches a shop for "snekers" and there are no results. Which screen is best?',
          options: [
            { id: 'a', text: '"No results for snekers. Did you mean sneakers?" with a link to all shoes' },
            { id: 'b', text: '"No results."', feedback: 'It is true, but it is a dead end.' },
            { id: 'c', text: 'The home page, without a message', feedback: 'The person does not know what happened to the search.' },
          ],
          correct: ['a'],
          explanation: 'It repeats the search, so the person can spot the mistake. It also offers two ways forward.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'Your profile card looks perfect with the name "Ana Li". What should you try before you call it finished?',
          options: [
            { id: 'a', text: 'A different background colour', feedback: 'That is a question of taste. It will not show you a broken card.' },
            { id: 'b', text: 'Another short name', feedback: 'A similar name will fit in the same way. Try something that could break the card.' },
            { id: 'c', text: 'A very long name, and a person with no photo' },
          ],
          correct: ['c'],
          explanation: 'Real content is messy. Long names and missing photos are where neat designs break.',
        },
      ],
    },
  ],
  masteryRequires: ['states-lab', 'states-check'],
};

/* ================================================================== */
/* ui.form-design                                                       */
/* ================================================================== */

const formLabCss =
  'body { font-family: system-ui, sans-serif; margin: 16px; color: #1f2933; }\ninput { display: block; width: 260px; padding: 10px; border: 1px solid #52606d; border-radius: 6px; font: inherit; }\nbutton { display: block; margin-top: 16px; padding: 12px 20px; font: inherit; }\n.error { margin: 4px 0 0; color: #b42318; }\n';

/** Sends the booking form with an email that has no @. */
const BAD_EMAIL = '$t.type("#name", "Ana"); $t.type("#email", "ana.example.com"); $t.click("form button");';

const formDesign: Lesson = {
  estimatedMinutes: 45,
  objectives: [
    { id: 'o1', text: 'Cut every question a form does not need.' },
    { id: 'o2', text: 'Put a visible label above each field, and choose the right kind of field.' },
    { id: 'o3', text: 'Place each error beside its field, and say how to fix it.' },
    { id: 'o4', text: 'Choose a good moment to show an error, and never clear what people typed.' },
  ],
  newTerms: [
    { term: 'inline error', plain: 'An error message placed right beside the field it is about.', concept: 'inline-error' },
    { term: 'placeholder', plain: 'Grey example text inside an empty field. It disappears when you type.' },
    { term: 'autocomplete', plain: 'An HTML attribute that names the kind of answer, so the browser can fill it in for the person.' },
    { term: 'primary button', plain: 'The one button for the main action on the screen. It stands out from the others.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A form is a conversation',
      intro: 'Imagine that you book a table by phone. A good host asks a few short questions, one at a time. A form is the same conversation, written down.',
      pairs: [
        { icon: '📞', everyday: '"What name, please?"', idea: 'A clear label for every field' },
        { icon: '🤐', everyday: 'The host does not ask your age', idea: 'Ask only for what you need' },
        { icon: '👂', everyday: '"Sorry, I heard only nine digits"', idea: 'An error that says exactly what is missing' },
        { icon: '📝', everyday: 'The host keeps their notes', idea: 'One mistake never clears the other answers' },
        { icon: '✅', everyday: '"See you on Friday at seven!"', idea: 'A clear message when the form is sent' },
      ],
      limits: 'A host can hear that you are confused, and explain. A form cannot, so its words must be clear the first time.',
    },
    {
      kind: 'text',
      heading: 'Ask for less',
      body: 'Every field is work. Someone must read it, think, and type. Each extra field gives people one more reason to leave.\n\nFor each question, ask yourself:\n\n- **What will we do with the answer?** If you do not know, remove it.\n- **Can we ask later?** A shop needs your address when it sends something, not before.\n- **Can we work it out?** The first digits of a card number already show which kind of card it is.\n\nAsking for less also protects people. Details that you never collect cannot be stolen or lost.',
    },
    {
      kind: 'preview',
      heading: 'The same form, step by step',
      intro: 'This form books a table. Start with the first version, then switch on each improvement.',
      html:
        '<div class="form">\n<div class="field"><label for="p-name">Full name</label><input id="p-name" placeholder="Full name"></div>\n<div class="field extra"><label for="p-fax">Fax number</label><input id="p-fax" placeholder="Fax number"></div>\n<div class="field"><label for="p-phone">Phone number</label><input id="p-phone" value="07700 90" placeholder="Phone number"><p class="error">Add the missing digits. A phone number here has 11.</p></div>\n<div class="field extra"><label for="p-hear">How did you hear about us?</label><input id="p-hear" placeholder="How did you hear about us?"></div>\n<button>Book my table</button>\n</div>',
      css:
        'body { font-family: system-ui, sans-serif; margin: 12px 16px; color: #1f2933; }\n.form { display: flex; flex-wrap: wrap; gap: 8px; }\nlabel, .error { display: none; }\ninput { box-sizing: border-box; width: 200px; padding: 6px; border: 1px solid #aab; font: inherit; }\nbutton { padding: 6px 10px; font: inherit; }',
      variants: [
        { label: 'First version', css: '', note: 'Four questions, squeezed together. The phone field is half full, and its name has vanished. What was it for?' },
        { label: '+ Ask less', css: '.extra { display: none; }', note: 'The two questions that nobody needs are gone. The form is already half as long.' },
        { label: '+ Labels above', css: '.extra { display: none; }\n.form { flex-direction: column; gap: 16px; }\nlabel { display: block; margin-bottom: 4px; font-weight: 600; }\ninput { width: 280px; padding: 10px; border-color: #52606d; border-radius: 6px; }', note: 'One column, with a label above each field. You always know what each field is for.' },
        { label: '+ Clear error', css: '.extra { display: none; }\n.form { flex-direction: column; gap: 16px; }\nlabel { display: block; margin-bottom: 4px; font-weight: 600; }\ninput { width: 280px; padding: 10px; border-color: #52606d; border-radius: 6px; }\n#p-phone { border: 2px solid #b42318; }\n.error { display: block; margin: 4px 0 0; color: #b42318; }\nbutton { align-self: flex-start; padding: 12px 20px; border: 0; border-radius: 6px; background: #1d4ed8; color: white; font-weight: 600; }', note: 'The error sits under its field and says how to fix it. The digits are still there. One button stands out.' },
      ],
      height: 310,
    },
    {
      kind: 'text',
      heading: 'Labels go above, and they stay',
      body: 'Put a real `<label>` above every field. A label on top is close to its field, works on narrow phones, and leaves room for long words.\n\nDo not use a [[placeholder]] as the only label. It causes three problems:\n\n- It **disappears** as soon as you type, so you cannot check your answer.\n- It is often **pale grey**, so it is hard to read.\n- It can look like an **answer that is already there**.\n\nIf people need help, write a short hint below the label: "Your booking number is in the email we sent you."',
    },
    {
      kind: 'text',
      heading: 'Pick the field that makes typing easy',
      body: 'The right field does half of the work:\n\n- `type="email"` and `type="tel"` open a better keyboard on phones.\n- [[autocomplete]] lets the browser fill in an answer that it already knows. Its value names the answer: `name`, `email` or `tel`.\n- **Radio buttons** suit two to five choices, because you see them all. Use a dropdown list for many choices.\n- **The width is a hint.** A short field for a postcode says "this answer is short".\n\nOn the button, write what happens: "Book my table" or "Send message". "Submit" says nothing.',
    },
    {
      kind: 'code',
      heading: 'One well-made field',
      language: 'html',
      code: '<label for="email">Email address</label>\n<p id="email-hint">We send your booking here, and nothing else.</p>\n<input id="email" name="email" type="email" autocomplete="email"\n       aria-describedby="email-hint email-error" required>\n<p id="email-error" class="error"></p>\n\n<button type="submit">Book my table</button>',
      caption: 'The empty paragraph is the place for an [[inline error]]. `aria-describedby` ties the hint and the error to the field, so a screen reader reads them with it.',
    },
    {
      kind: 'pipeline',
      heading: 'When should an error appear?',
      intro: 'Someone types an email address. Good timing feels like help. Bad timing feels like nagging.',
      stages: [
        { name: 'Typing starts', detail: 'They have typed "an". Of course it is not finished. Say nothing yet.', view: 'Email address\n| an|              |' },
        { name: 'They leave the field', detail: 'Now they think it is finished. This is a good moment to check it.', view: 'Email address\n| ana.example.com  |' },
        { name: 'The error appears', detail: 'It sits right under the field, and says what to add.', view: 'Email address\n| ana.example.com  |\n! Add the @ sign, like ana@example.com' },
        { name: 'They fix it', detail: 'Remove the error as soon as the answer is right. Do not make them press the button to find out.', view: 'Email address\n| ana@example.com  |' },
        { name: 'They send the form', detail: 'Check everything once more. If something is wrong, move to the first field with a problem. Keep all the answers.', view: 'Booked! We sent the details to ana@example.com' },
      ],
    },
    {
      kind: 'text',
      heading: 'Errors that help',
      body: 'A helpful error names the problem and the fix, in the words you would use at a desk:\n\n- Not "Invalid date", but **"Choose a date after today."**\n- Not "Required", but **"Enter your name, so we can hold the table."**\n- Not "Wrong format", but **"Use 8 or more characters. You have 6."**\n\nBetter still, do not create the error at all. Accept a phone number with spaces or without. Your code can remove the spaces, so people do not have to.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Never clear the form',
      body: 'Someone types ten answers, and one is wrong. If the form comes back empty, many people leave for good. Keep every answer. Only passwords and card codes are usually typed again.\n\nIn a script, `form.reset()` empties every field. Never call it after a mistake.',
    },
    {
      kind: 'code',
      heading: 'Show and remove an error from a script',
      language: 'js',
      code: 'const email = document.querySelector("#email");\nconst emailError = document.querySelector("#email-error");\n\n// "change" comes when somebody has typed and then leaves the field\nemail.addEventListener("change", () => {\n  if (email.value.includes("@")) {\n    emailError.textContent = ""; // all is well: no message\n  } else {\n    emailError.textContent = "Add the @ sign, like ana@example.com";\n  }\n});',
      caption: '`includes("@")` gives true when the text has an @ in it. The same `if` can also run when the form is sent. Write `novalidate` in the `<form>` tag to switch off the browser\'s own messages, so that only yours appear.',
    },
    {
      kind: 'summary',
      points: [
        'Ask only for what you need now.',
        'Put a visible label above every field. A placeholder is not a label.',
        'Use the right field type and autocomplete, so people type less.',
        'Show each error beside its field, and say how to fix it.',
        'Check a field when the person leaves it, not while they type.',
        'Keep every answer when something goes wrong.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Using a placeholder as the only label', why: 'It disappears when people type, so they forget what the field is for.', fix: 'Add a `<label>` above the field. Use a hint below it for examples.' },
    { mistake: 'Showing all the errors in one list at the top', why: 'People must remember the list, then search for each field.', fix: 'Put each message beside its field. On a long form, add a short list with links too.' },
    { mistake: 'A grey button that cannot be pressed until the form is perfect', why: 'People press it, nothing happens, and nothing says why.', fix: 'Let them press it, then show what is missing.' },
  ],
  realWorld: [
    'Government sites often ask one question per page, because long forms confuse people in stressful moments.',
    'Shops let the browser fill in your address, so you can pay on a phone with a few taps.',
    'Airlines ask for your passport details close to the flight, not when you compare prices.',
  ],
  activities: [
    {
      kind: 'page',
      id: 'one-good-field',
      title: 'Warm-up: One Good Field',
      brief: 'A form with one field, and it is already hard to use. Repair it in four small steps. The CSS is ready, and you can only read it.',
      difficulty: 1,
      xp: 50,
      hints: [
        'The label goes on the line above the input. Its `for` is the same word as the `id` of the field.',
        'Step 1 is `<label for="phone">Phone number</label>`. For step 2, delete `placeholder="Phone"`.',
        'After step 3, the field is `<input id="phone" name="phone" type="tel" autocomplete="tel">`.',
      ],
      starter: {
        html: `<h1>We call you back</h1>

<!-- 1. Put a label above the field: Phone number
     2. Take the placeholder out. The label does its job now.
     3. Tell the browser what the answer is:
        type="tel" and autocomplete="tel"
     4. Say what the button does: Call me back -->
<form>
  <input id="phone" name="phone" type="text" placeholder="Phone">
  <button type="submit">Submit</button>
</form>
`,
        css: formLabCss,
      },
      solution: {
        html: `<h1>We call you back</h1>

<form>
  <label for="phone">Phone number</label>
  <input id="phone" name="phone" type="tel" autocomplete="tel">
  <button type="submit">Call me back</button>
</form>
`,
        css: formLabCss,
      },
      locked: ['css'],
      tests: [
        check('label', 'The field has a label with the words "Phone number"', `${fail('$t.count("label") !== 1', '"The form needs one label. It has " + $t.count("label") + "."')} ${fail('$t.attr("label", "for") !== "phone"', '"The label is not tied to the field. Its for is: " + ($t.attr("label", "for") || "missing")')} ${fail('!/phone number/i.test($t.text("label"))', '"The label says: " + ($t.text("label") || "nothing")')}`),
        drawn('above', 'The label sits above the field', { check: 'relation', selector: 'label', relation: 'above', other: '#phone' }),
        check('placeholder', 'The placeholder is gone', `const p = $t.attr("#phone", "placeholder"); ${fail('p !== null', '"The field still has the placeholder: " + p')}`),
        check('kind', 'The field has type="tel" and autocomplete="tel"', `for (const name of ["type", "autocomplete"]) { const v = $t.attr("#phone", name); ${fail('v !== "tel"', 'v ? "The " + name + " is: " + v : "The field has no " + name + " yet."')} }`),
        check('button', 'The button says "Call me back"', fail('!/call me back/i.test($t.text("button"))', '"The button says: " + ($t.text("button") || "nothing")')),
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'page',
      id: 'booking-form-lab',
      title: 'Rescue the Booking Form',
      brief: 'This form has no labels, asks for a fax number, and clears everything after one mistake. Turn it into a form that helps.',
      difficulty: 4,
      xp: 170,
      hints: [
        'Each label is linked to its field: `<label for="name">Your name</label>`, right before the input.',
        'The email field needs `type="email"`, `autocomplete="email"` and `aria-describedby="email-error"`. After it, add `<p id="email-error" class="error"></p>`.',
        'In the CSS, `label { display: block; margin-top: 16px; }` gives each label its own line.',
        'In the script, delete the line `form.reset();`. Find the new paragraph with `document.querySelector("#email-error")`.',
        'When the email has no @, set `emailError.textContent` to a message such as "Add the @ sign, like ana@example.com". Otherwise set it to "".',
      ],
      starter: {
        html:
          '<!DOCTYPE html>\n<html lang="en">\n  <head>\n    <title>Book a table</title>\n  </head>\n  <body>\n    <h1>Book a table</h1>\n    <!-- 1. Give the name and email fields a label, and remove the placeholders.\n         2. Remove the fax number. Nobody needs it.\n         3. Email field: type="email", autocomplete="email"\n            and aria-describedby="email-error".\n         4. Right after the email field, add an empty\n            paragraph with id="email-error" and class="error".\n         5. Change the button text to "Book my table". -->\n    <form id="booking" novalidate>\n      <input type="text" id="name" name="name" autocomplete="name" placeholder="Name">\n      <input type="text" id="email" name="email" placeholder="Email">\n      <input type="text" id="fax" name="fax" placeholder="Fax number">\n      <button type="submit">Submit</button>\n    </form>\n    <p id="result"></p>\n  </body>\n</html>\n',
        css: `${formLabCss}\n/* 6. Put each label on its own line: display: block and margin-top: 16px. */\nlabel {\n}\n`,
        js: 'const form = document.querySelector("#booking");\nconst email = document.querySelector("#email");\nconst result = document.querySelector("#result");\n\nform.addEventListener("submit", (event) => {\n  event.preventDefault();\n\n  if (!email.value.includes("@")) {\n    // 7. Do not clear the form.\n    // 8. Show a helpful message in #email-error, not here.\n    form.reset();\n    result.textContent = "Invalid input";\n  } else {\n    // 9. Empty the #email-error paragraph again.\n    result.textContent = "Your table is booked!";\n  }\n});\n',
      },
      solution: {
        html:
          '<!DOCTYPE html>\n<html lang="en">\n  <head>\n    <title>Book a table</title>\n  </head>\n  <body>\n    <h1>Book a table</h1>\n    <form id="booking" novalidate>\n      <label for="name">Your name</label>\n      <input type="text" id="name" name="name" autocomplete="name">\n      <label for="email">Email address</label>\n      <input type="email" id="email" name="email" autocomplete="email" aria-describedby="email-error">\n      <p id="email-error" class="error"></p>\n      <button type="submit">Book my table</button>\n    </form>\n    <p id="result"></p>\n  </body>\n</html>\n',
        css: `${formLabCss}\nlabel {\n  display: block;\n  margin-top: 16px;\n}\n`,
        js: 'const form = document.querySelector("#booking");\nconst email = document.querySelector("#email");\nconst emailError = document.querySelector("#email-error");\nconst result = document.querySelector("#result");\n\nform.addEventListener("submit", (event) => {\n  event.preventDefault();\n\n  if (!email.value.includes("@")) {\n    emailError.textContent = "Add the @ sign, like ana@example.com";\n    result.textContent = "";\n  } else {\n    emailError.textContent = "";\n    result.textContent = "Your table is booked!";\n  }\n});\n',
      },
      tests: [
        check('labels', 'The name and email fields each have a linked label with words in it', `for (const s of ["name", "email"]) { const f = $t.q("#" + s); ${fail('!f', '"The field with the id " + s + " is missing."')} ${fail('f.labels.length !== 1', '"The " + s + " field needs one label. It has " + f.labels.length + "."')} ${fail('f.labels[0].textContent.trim() === ""', '"The label of the " + s + " field has no words."')} }`),
        check('placeholders', 'No field uses a placeholder any more', fail('$t.count("form input[placeholder]") > 0', '"Fields that still have a placeholder: " + $t.count("form input[placeholder]")')),
        check('less', 'The fax number is gone, and only two fields are left', `${fail('$t.count("#fax") > 0', '"The fax field is still there."')} ${fail('$t.count("form input") !== 2', '"The form should have two fields. It has " + $t.count("form input") + "."')}`),
        check('email-kind', 'The email field has type="email" and autocomplete="email"', `for (const name of ["type", "autocomplete"]) { const v = $t.attr("#email", name); ${fail('v !== "email"', 'v ? "The " + name + " is: " + v : "The field has no " + name + " yet."')} }`),
        check('error-place', 'The error paragraph comes right after the email field, and is tied to it', `const f = $t.q("#email"); ${fail('!f', '"The field with the id email is missing."')} const e = f.nextElementSibling; ${fail('!e || e.id !== "email-error"', '"The element right after the email field does not have the id email-error."')} ${fail('!(f.getAttribute("aria-describedby") || "").includes("email-error")', '"The email field has no aria-describedby=email-error yet."')}`),
        check('button', 'The button says "Book my table"', fail('!/book my table/i.test($t.text("form button"))', '"The button says: " + ($t.text("form button") || "nothing")')),
        check('helpful', 'An email without an @ shows a message about the @ sign, beside the field', `${BAD_EMAIL} ${fail('$t.count("#email-error") !== 1', '"There is no paragraph with the id email-error yet."')} ${fail('!$t.text("#email-error").includes("@")', '"After a wrong email, the error paragraph says: " + ($t.text("#email-error") || "nothing")')} ${fail('$t.text("#result").includes("Invalid")', '"The old message Invalid input still appears below the form."')}`),
        check('kept', 'After an error, both answers are still in the form', `${BAD_EMAIL} ${fail('$t.q("#name").value !== "Ana" || $t.q("#email").value !== "ana.example.com"', '"The answers were cleared after the mistake."')}`),
        check('fixed', 'Once the email is right, the error goes away and the table is booked', `${BAD_EMAIL} $t.type("#email", "ana@example.com"); $t.click("form button"); ${fail('$t.count("#email-error") !== 1', '"There is no paragraph with the id email-error yet."')} ${fail('$t.text("#email-error") !== ""', '"The email is right now, but the error still says: " + $t.text("#email-error")')} ${fail('!$t.text("#result").includes("booked")', '"The message below the form says: " + ($t.text("#result") || "nothing")')}`),
        { id: 'label-line', description: 'Each label is on its own line', render: { check: 'style', selector: 'label', property: 'display', equals: 'block', all: true } },
        { id: 'label-above', description: 'The email label sits above the email field', render: { check: 'relation', selector: 'label[for="email"]', relation: 'above', other: '#email' } },
        { id: 'label-gap', description: 'There are 16px above each label', render: { check: 'style', selector: 'label', property: 'margin-top', equals: '16px', all: true } },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'form-design-check',
      title: 'Form Design Check',
      brief: 'Six questions about forms that people can finish without help.',
      difficulty: 2,
      xp: 110,
      passThreshold: 0.8,
      hints: [
        'Think of someone in a hurry, with a small phone.',
        'A good error answers: what is wrong, and how do I fix it?',
      ],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'A site sends a weekly email about gardening. Which sign-up form is best?',
          options: [
            { id: 'a', text: 'Name, email, phone, birthday and address', feedback: 'None of these but the email is needed to send an email.' },
            { id: 'b', text: 'Email address only' },
            { id: 'c', text: 'Email and phone, in case the email fails', feedback: 'You would ask everyone for a private detail that you may never use.' },
          ],
          correct: ['b'],
          explanation: 'To send an email, you need an email address. Ask for more only when you have a real use for it.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'What is the main problem with this field?',
          code: '<input type="email" name="email" placeholder="Email address">',
          codeLanguage: 'html',
          options: [
            { id: 'a', text: 'Its only name disappears when someone types' },
            { id: 'b', text: 'The type should be "text"', feedback: 'The email type is right. It opens a better keyboard on phones.' },
            { id: 'c', text: 'The placeholder is too long', feedback: 'Two words are fine. The problem is that nothing else names the field.' },
          ],
          correct: ['a'],
          explanation: 'A placeholder is not a label. Add a visible `<label>` above the field.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'Someone chooses a date in the past for a hotel. Which message is best?',
          options: [
            { id: 'a', text: 'Invalid date', feedback: 'It does not say what is wrong with the date.' },
            { id: 'b', text: 'You made a mistake. Try again.', feedback: 'It blames the person, and gives no help.' },
            { id: 'c', text: 'That date has passed. Choose today or later.' },
          ],
          correct: ['c'],
          explanation: 'It says what is wrong and how to fix it, in everyday words.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept',
          prompt: 'When is the best time to first show an error for one field?',
          options: [
            { id: 'a', text: 'At the first letter', feedback: 'Nobody has finished typing at that point. The error is only noise.' },
            { id: 'b', text: 'When the person leaves the field' },
            { id: 'c', text: 'Only after the whole form is sent, for every field', feedback: 'It works, but people find out late and must go back.' },
          ],
          correct: ['b'],
          explanation: 'Leaving the field means "I am done here". The question is still fresh in the person\'s mind.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'A person fills in eight fields and gets one wrong. What should the form do?',
          options: [
            { id: 'a', text: 'Clear all the fields, so the person starts fresh', feedback: 'The person loses seven good answers.' },
            { id: 'b', text: 'Clear only the wrong field', feedback: 'Often one letter is wrong. The person should see it and correct it.' },
            { id: 'c', text: 'Keep every answer, and show the error beside the wrong field' },
          ],
          correct: ['c'],
          explanation: 'Keep the work, point to the problem, and say how to fix it.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'People type phone numbers as "07700 900123" and "07700900123". What is the best design?',
          options: [
            { id: 'a', text: 'Accept both, and remove the spaces in the code' },
            { id: 'b', text: 'Show an error when there is a space', feedback: 'A computer can remove a space. Do not give that job to the person.' },
            { id: 'c', text: 'Use five small boxes for parts of the number', feedback: 'Many boxes make it hard to type, paste and correct a number.' },
          ],
          correct: ['a'],
          explanation: 'The best error is one that never happens. Accept the different ways people write.',
        },
      ],
    },
  ],
  masteryRequires: ['booking-form-lab', 'form-design-check'],
};

/* ================================================================== */
/* ui.usability-testing                                                 */
/* ================================================================== */

const usabilityTesting: Lesson = {
  estimatedMinutes: 45,
  objectives: [
    { id: 'o1', text: 'Explain why watching people beats asking for their opinion.' },
    { id: 'o2', text: 'Write a task that gives a goal without giving away the answer.' },
    { id: 'o3', text: 'Ask neutral questions, and stay quiet while someone tries your design.' },
    { id: 'o4', text: 'Ask for consent, and protect the people who help you.' },
    { id: 'o5', text: 'Sort what you saw, and fix the worst problems first.' },
  ],
  newTerms: [
    { term: 'usability test', plain: 'Watching real people try to finish a task with your design, to find what stops them.', concept: 'usability-test' },
    { term: 'participant', plain: 'A person who tries your design during a test.' },
    { term: 'leading question', plain: 'A question that pushes someone towards one answer, such as "Is this easy?"', concept: 'usability-test' },
    { term: 'think aloud', plain: 'To say your thoughts as you work, such as "I am looking for the price".' },
    { term: 'consent', plain: 'A clear, free "yes" from someone who knows what will happen. They can change their mind at any time.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Testing is like watching someone follow your recipe',
      intro: 'You write a recipe for your best soup. It is clear to you. Then a friend cooks it while you watch, and stops at "add the usual amount of salt". A [[usability test]] finds those moments in your design.',
      pairs: [
        { icon: '📖', everyday: 'Your recipe', idea: 'Your design: a sketch, some clickable screens or a real site' },
        { icon: '🧑', everyday: 'A friend who has never made the soup', idea: 'A [[participant]]: someone who has not seen the design' },
        { icon: '🤐', everyday: 'You watch, and do not help', idea: 'You stay quiet, so you see where they stop' },
        { icon: '🧂', everyday: '"How much is the usual amount?"', idea: 'A problem you could not see, because you knew the answer' },
        { icon: '✏️', everyday: 'You rewrite the recipe', idea: 'You change the design, not the person' },
      ],
      limits: 'A friend may be too kind to tell you the soup is bad. So in a test, trust what people do more than what they say.',
    },
    {
      kind: 'text',
      heading: 'Watch, do not only ask',
      body: 'If you ask "Do you like it?", most people say yes. They want to be nice. They also cannot tell you about a button they never noticed.\n\nSo give them something to do, and watch. You will see where they stop, tap the wrong thing, or go back. One person stuck for a minute teaches you more than ten people saying "looks good".\n\nYou do not need a finished site. Paper sketches work too: the person taps with a finger, and you swap the sheets by hand.',
    },
    {
      kind: 'pipeline',
      heading: 'One round of testing',
      intro: 'A round is short. You can do the whole thing in a few days, and then do it again.',
      stages: [
        { name: 'Pick a question', detail: 'Decide what you want to learn. One round cannot answer everything.', view: 'Can people book a haircut\nwithout calling the salon?' },
        { name: 'Write the tasks', detail: 'Turn it into two to four real situations. Do not use the words that are on your buttons.', view: '"You need a haircut before a wedding\nthis Saturday. Please arrange it."' },
        { name: 'Find people', detail: 'Look for about five people who are like your real users. Your own team knows too much.', view: '5 people who go to a salon\n0 people who work on the site' },
        { name: 'Watch', detail: 'Sit beside one person at a time, for about half an hour. Say little, and write down what they do.', view: 'Ben   stopped at "Slots" for 40 seconds\nMaya  tapped the photo, not the button' },
        { name: 'Sort and fix', detail: 'Group the same problems. Fix the worst ones first, then test again.', view: '4 of 5 did not understand "Slots"\nFix: call it "Free times"' },
      ],
    },
    {
      kind: 'text',
      heading: 'Why about five people?',
      body: 'Jakob Nielsen, a well-known expert, suggests about five people per round. The first person shows you many problems. The second shows some of the same ones, and a few new ones. After about five, you mostly see things you have already seen.\n\nSo with fifteen people, three rounds of five are usually better than one big round. You fix problems between the rounds, and check that your fixes work.\n\n**Five is a rule of thumb, not a law.** It has limits:\n\n- If you have very different groups, such as patients and doctors, test about five from **each** group.\n- Rare problems can stay hidden.\n- Five people cannot give you numbers. "60% of people prefer blue" needs many more.',
    },
    {
      kind: 'code',
      heading: 'Good and bad tasks',
      language: 'text',
      code: 'BAD:   Click "Book now", then choose a slot on Saturday.\nWhy:   It tells the person which button to press.\n\nGOOD:  You need a haircut before a wedding this Saturday.\n       Show me how you would arrange it.\nWhy:   It gives a goal and a reason. The person must find the way.\n\nBAD:   Look at the site and tell me what you think.\nWhy:   There is no goal, so you get opinions.\n\nGOOD:  Your friend cannot come at 10:30 any more.\n       Please help them change it.\nWhy:   It is a real situation, with a clear end.',
      caption: 'A good task describes a situation and a goal. It never uses the words on the screen, because then the person only has to match words.',
    },
    {
      kind: 'sequence',
      heading: 'Two ways to run the same moment',
      intro: 'Ben is looking for the free times, and stops. First, watch what happens when the tester helps.',
      lanes: [
        { id: 'tester', label: 'You', icon: '📝', sub: 'run the test' },
        { id: 'ben', label: 'Ben', icon: '🧔', sub: 'participant' },
        { id: 'screen', label: 'Screen', icon: '📱', sub: 'your design' },
      ],
      steps: [
        { from: 'ben', to: 'screen', label: 'Looks… stops', note: 'Ben has read the page twice. He does not see where the times are.' },
        { from: 'tester', to: 'ben', label: '"It is under Slots!"', note: 'You help. Now you will never know if Ben would have found it alone.', tone: 'bad' },
        { from: 'tester', to: 'ben', label: '"That is easy, right?"', note: 'This is a [[leading question]]. Ben is polite, so he says yes. You have learned nothing.', tone: 'bad' },
        { from: 'ben', to: 'screen', label: 'Looks… stops', note: 'Now the same moment again, run well. You wait. Count to ten in your head.' },
        { from: 'tester', to: 'ben', label: '"What are you looking for?"', note: 'This question is neutral. It does not say where to look, or that anything is wrong.', tone: 'good' },
        { from: 'ben', to: 'tester', label: '"The free times"', note: 'Ben says he expected the words "free times". That is your fix, in his own words.', tone: 'good' },
      ],
    },
    {
      kind: 'text',
      heading: 'What to say, and what not to say',
      body: 'Begin with this: **"We are testing the design, not you. You cannot do anything wrong."** Then ask the person to [[think aloud]].\n\nNeutral questions help you learn:\n\n- "What are you thinking now?"\n- "What do you expect to happen if you tap that?"\n- "What does this word mean to you?"\n\nLeading questions give you the answer you wanted:\n\n- "Is this easy to use?"\n- "Did you see the blue button?"\n- "Don\'t you prefer the new version?"\n\nIf the person asks "Should I press this?", you can say: "What would you do if I were not here?"',
    },
    {
      kind: 'steps',
      heading: 'Take care of the people who help you',
      steps: [
        { title: 'Ask first', detail: 'Say what will happen, how long it takes, and what you will write down. Get clear [[consent]] before you begin.' },
        { title: 'Ask again before you record', detail: 'A video shows a face and a voice. If the person says no, take notes on paper.' },
        { title: 'Let them stop', detail: 'They can stop at any moment, without a reason. If you promised a gift, they still get it.' },
        { title: 'Use invented details', detail: 'Give them a made-up name and card number to type. Never ask for a real password.' },
        { title: 'Keep little, and delete it', detail: 'Write "Person 3", not a full name. Delete videos on the date you promised.' },
        { title: 'Be extra careful with children', detail: 'You need a clear yes from a parent or guardian, and from the child too.' },
      ],
    },
    {
      kind: 'text',
      heading: 'From notes to fixes',
      body: 'Write each problem on its own note. Put the same problems together, and ask two questions about each group:\n\n- **How bad is it?** Did it stop people, slow them down, or only annoy them?\n- **How many people had it?** One of five, or four of five?\n\nFix first what stops many people. But do not ignore a problem because only one person had it. If one of five could not pay at all, many real people may not be able to pay either.\n\nWrite down what you **saw**, not what you guess. "Maya tapped the photo three times" is a fact. "Maya does not like buttons" is a guess.',
    },
    {
      kind: 'code',
      heading: 'Three notes and what to do about them',
      language: 'text',
      code: 'SAW:   Did not understand "Slots".\nHow:   stopped them, 4 of 5\nDo:    Fix it first. Call it "Free times".\n\nSAW:   Read the price twice, very close to the screen.\nHow:   slowed them down, 2 of 5\nDo:    Fix it next. Make the price bigger and darker.\n\nSAW:   Said that green is a boring colour.\nHow:   annoyed them, 1 of 5\nDo:    Nothing for now. It is a taste, and it stopped nobody.',
      caption: 'Each fix is small and repairs one thing that you saw. In the next round, you check that it really helped.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'A small test today beats a big test never',
      body: 'Ask one person who has not seen your design. Give one task, and watch for ten minutes. You will almost always find something to fix.',
    },
    {
      kind: 'summary',
      points: [
        'Watch people do a task. Do not only ask what they think.',
        'A good task gives a goal, and never uses the words on your buttons.',
        'About five people per round is a good rule of thumb. Fix, then test again.',
        'Ask neutral questions, wait, and do not help.',
        'Get consent, use invented details, and delete what you do not need.',
        'Fix first what stops the most people.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Helping as soon as someone is stuck', why: 'The moment they are stuck is exactly what you came to see.', fix: 'Count to ten. Then ask, "What are you looking for?"' },
    { mistake: 'Testing only with your own team', why: 'They know what every word and button means.', fix: 'Find people who have never seen the design, and who are like your real users.' },
    { mistake: 'Explaining the design before the test', why: 'Real visitors will not have you beside them to explain it.', fix: 'Give only the task. If the design needs a speech, that is a finding.' },
  ],
  realWorld: [
    'Many teams test clickable screens before any code is written, because changes are still cheap.',
    'Some tests happen over a video call. The person shares their screen and thinks aloud at home.',
    'Teams often invite developers to watch. Seeing one person struggle convinces them faster than a long report.',
  ],
  activities: [
    {
      kind: 'order',
      id: 'session-order',
      title: 'Run a Test With One Person',
      brief: 'You are about to test a sketch of a cinema site with one person. Put the steps in order.',
      difficulty: 2,
      xp: 90,
      hints: [
        'Nothing starts before the person has said yes.',
        'Give the task, then watch, then ask your last questions.',
      ],
      items: [
        { id: 'welcome', label: 'Welcome the person, and explain what will happen' },
        { id: 'consent', label: 'Ask for consent, and ask if you may record' },
        { id: 'warm', label: 'Say "We are testing the design, not you", and ask them to think aloud' },
        { id: 'task', label: 'Read the task: "You want to see a film with two friends tonight"' },
        { id: 'watch', label: 'Watch quietly, and write down what they do' },
        { id: 'end', label: 'Ask what was hardest, then thank them' },
      ],
      orderingRules: [
        { before: 'welcome', after: 'consent', reason: 'People can only agree to something that you have explained.' },
        { before: 'consent', after: 'warm', reason: 'Get a clear yes before any part of the test begins.' },
        { before: 'warm', after: 'task', reason: 'The person should feel calm, and know how to think aloud, before the first task.' },
        { before: 'task', after: 'watch', reason: 'There is nothing to watch until they have a goal.' },
        { before: 'watch', after: 'end', reason: 'Questions about the whole experience come after it, or they give hints.' },
      ],
    },
    {
      kind: 'match',
      id: 'neutral-match',
      title: 'What Is Wrong With This Question?',
      brief: 'Each card is something a tester says. Match it to the best description.',
      difficulty: 3,
      xp: 90,
      hints: [
        'Does the sentence push the person towards one answer?',
        'Does it tell them where to look or what to press?',
      ],
      targets: [
        { id: 'neutral', label: 'Good: neutral', detail: 'it does not hint at an answer' },
        { id: 'leading', label: 'Leading', detail: 'it pushes towards one opinion' },
        { id: 'gives', label: 'Gives the answer away', detail: 'it says where to go' },
        { id: 'blames', label: 'Blames the person', detail: 'they will feel tested' },
      ],
      cards: [
        { id: 'c-expect', label: '"What do you expect to happen if you tap that?"', targetId: 'neutral', wrongFeedback: 'Read it again. It does not say what should happen, or what to think.' },
        { id: 'c-think', label: '"What are you thinking right now?"', targetId: 'neutral', wrongFeedback: 'This question is open. Any answer is fine.' },
        { id: 'c-easy', label: '"This new page is much clearer, isn\'t it?"', targetId: 'leading', wrongFeedback: 'The tester says their own opinion first. A polite person will agree.' },
        { id: 'c-menu', label: '"Try the menu in the top corner."', targetId: 'gives', wrongFeedback: 'Look at what the person learns from it: where to tap next.' },
        { id: 'c-how', label: '"How did you miss that? It is right there."', targetId: 'blames', wrongFeedback: 'Imagine hearing this. It says that you failed, not the design.' },
      ],
    },
    {
      kind: 'page',
      id: 'fair-test-sheet',
      title: 'Write a Fair Test Sheet',
      brief: 'This sheet is for testing a salon site, but its sentences blame people and give answers away. Rewrite the four sentences in your own words.',
      difficulty: 2,
      xp: 70,
      hints: [
        'Step 1 has a well-known sentence in the lesson: "We are testing the design, not you."',
        'For step 2, ask a question, then say that they may stop: "May I take notes? You can stop at any time."',
        'For step 3, give a reason and a goal: "You need a haircut before a wedding this Saturday. Show me how you would arrange it."',
        'For step 4, ask something that fits every answer, such as "What are you looking for?"',
      ],
      starter: {
        html: `<h1>Test sheet: the salon site</h1>

<h2>Before we start</h2>
<!-- 1. Say what you are testing, and what you are not testing. -->
<p class="opening">We want to see if you are good with computers.</p>

<!-- 2. Ask if you may take notes.
        Say that the person can stop at any time. -->
<p class="consent">I will write down everything you do.</p>

<h2>The task</h2>
<!-- 3. The site has a button "Book now" and a list "Slots".
        Give a goal instead: a haircut, and a reason for it.
        Do not use the words of the site. -->
<p class="task">Click "Book now" and choose a slot.</p>

<h2>When the person stops</h2>
<!-- 4. Ask a neutral question. Begin with: What -->
<p class="question">Is this page confusing?</p>
`,
      },
      solution: {
        html: `<h1>Test sheet: the salon site</h1>

<h2>Before we start</h2>
<p class="opening">We are testing the design, not you. You cannot do anything wrong.</p>

<p class="consent">May I take notes while you work? You can stop at any time.</p>

<h2>The task</h2>
<p class="task">You need a haircut before a wedding this Saturday. Show me how you would arrange it.</p>

<h2>When the person stops</h2>
<p class="question">What are you looking for?</p>
`,
      },
      tests: [
        check('opening', 'The opening says that you test the design, not the person', `const t = $t.text(".opening"); ${fail('!/design|site|page/i.test(t)', '"It does not say what you are testing."')} ${fail('!/not (testing )?you/i.test(t)', '"It does not say that you are not testing the person. Use the words: not you"')}`),
        check('consent', 'You ask before you take notes, and the person may stop', `const t = $t.text(".consent"); ${fail('!t.includes("?")', '"There is no question yet, so the person cannot say no."')} ${fail('!/note|write|record/i.test(t)', '"The question does not mention your notes."')} ${fail('!/stop/i.test(t)', '"It does not say that the person can stop."')}`),
        check('task', 'The task gives a goal, without the words of the site', `const t = $t.text(".task"); const given = t.match(/book now|slots?|click|button/i); ${fail('given', '"This gives the answer away: " + given[0]')} ${fail('!/haircut/i.test(t)', '"It does not say what the person needs: a haircut."')} ${fail('t.split(" ").length < 8', '"Add a reason, such as a wedding on Saturday."')}`),
        check('question', 'The question is neutral', `const t = $t.text(".question"); const push = t.match(/easy|confus[a-z]*|clear|difficult|hard|slots?|button|menu/i); ${fail('push', '"This word pushes the person towards an answer: " + push[0]')} ${fail('!/^what/i.test(t) || !t.includes("?")', '"Begin with What, and end with a question mark. It says: " + (t || "nothing")')}`),
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'page',
      id: 'fix-after-test',
      title: 'Fix What the Test Found',
      brief: 'Five people have tried this salon page. Read your notes at the top of index.html, and fix what got in their way. Leave the matter of taste alone.',
      difficulty: 2,
      xp: 80,
      hints: [
        'Steps 1 and 2 change words in index.html. The tags stay as they are.',
        'For step 3, write `background-color: rgb(22, 101, 52);` and `color: white;` in the `.book` rule.',
        'For step 4, change the two values in `.price` to `18px` and `rgb(31, 41, 55)`.',
        'The rule for `h1` stays as it is. One person found green boring, but it stopped nobody.',
      ],
      starter: {
        html: `<!-- Your notes:
       4 of 5  did not understand "Slots". They said "free times".
       3 of 5  did not see that "Go" is a button.
       2 of 5  could hardly read the price.
       1 of 5  said that green is a boring colour.

     1. Use the words that people said: Free times
     2. Say what the button does: Book a haircut
     Steps 3 and 4 are in styles.css. -->
<h1>Hill Street Salon</h1>

<h2>Haircut</h2>
<p class="price">$25, about 40 minutes</p>

<h2 class="times">Slots</h2>
<p>Saturday: 9:00, 10:30 or 14:00</p>

<button class="book">Go</button>
`,
        css: `body {
  font-family: system-ui, sans-serif;
}

/* One person does not like green. Is that a reason to change it? */
h1 {
  color: rgb(22, 101, 52);
}

/* 3. This looks like plain text. Make it look like a button:
      the background rgb(22, 101, 52), and white words. */
.book {
  padding: 12px 20px;
  border: none;
  background-color: white;
  color: rgb(31, 41, 55);
  font-size: 18px;
}

/* 4. Make the price 18px, in the dark colour rgb(31, 41, 55). */
.price {
  font-size: 11px;
  color: rgb(190, 190, 190);
}
`,
      },
      solution: {
        html: `<h1>Hill Street Salon</h1>

<h2>Haircut</h2>
<p class="price">$25, about 40 minutes</p>

<h2 class="times">Free times</h2>
<p>Saturday: 9:00, 10:30 or 14:00</p>

<button class="book">Book a haircut</button>
`,
        css: `body {
  font-family: system-ui, sans-serif;
}

h1 {
  color: rgb(22, 101, 52);
}

.book {
  padding: 12px 20px;
  border: none;
  background-color: rgb(22, 101, 52);
  color: white;
  font-size: 18px;
}

.price {
  font-size: 18px;
  color: rgb(31, 41, 55);
}
`,
      },
      tests: [
        check('times', 'The heading uses the words that people said', fail('!/free times/i.test($t.text(".times"))', '"The heading says: " + ($t.text(".times") || "nothing")')),
        check('button', 'The button says what it does', fail('!/book a haircut/i.test($t.text(".book"))', '"The button says: " + ($t.text(".book") || "nothing")')),
        drawn('button-back', 'The button has the green background', { check: 'style', selector: '.book', property: 'background-color', equals: 'rgb(22, 101, 52)' }),
        drawn('button-words', 'The words on the button are white', { check: 'style', selector: '.book', property: 'color', equals: 'rgb(255, 255, 255)' }),
        drawn('price-size', 'The price is 18px', { check: 'style', selector: '.price', property: 'font-size', equals: '18px' }),
        drawn('price-colour', 'The price has the dark colour', { check: 'style', selector: '.price', property: 'color', equals: 'rgb(31, 41, 55)' }),
        drawn('taste', 'The title is still green, because that was only a taste', { check: 'style', selector: 'h1', property: 'color', equals: 'rgb(22, 101, 52)' }),
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'testing-check',
      title: 'Usability Testing Check',
      brief: 'Six questions about watching people and learning from it.',
      difficulty: 3,
      xp: 120,
      passThreshold: 0.8,
      hints: [
        'What people do tells you more than what they say.',
        'Ask if the sentence would change what the person does next.',
      ],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'Your page has a button called "My basket". Which task is best?',
          options: [
            { id: 'a', text: 'Open "My basket" and check the price.', feedback: 'It uses the words on the button, so the person only has to match them.' },
            { id: 'b', text: 'You have chosen two books. Find out what you would pay in total.' },
            { id: 'c', text: 'Tell me what you think of the basket.', feedback: 'There is no goal here. You will get an opinion.' },
          ],
          correct: ['b'],
          explanation: 'It gives a situation and a goal. The person must find the way without your words.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'A participant has been quiet for fifteen seconds and looks lost. What do you say?',
          options: [
            { id: 'a', text: 'The link is at the bottom of the page.', feedback: 'You gave the answer away. Now you cannot learn if they would find it.' },
            { id: 'b', text: 'Is the page confusing?', feedback: 'This is a leading question. It puts the word "confusing" in their mind.' },
            { id: 'c', text: 'What are you looking for?' },
          ],
          correct: ['c'],
          explanation: 'It is neutral, and it shows you the words the person has in mind.',
        },
        {
          id: 'q3', type: 'choice', style: 'concept',
          prompt: 'You can invite fifteen people who all use your site in the same way. What is usually the best plan?',
          options: [
            { id: 'a', text: 'Three rounds of five, with fixes between them' },
            { id: 'b', text: 'One round of fifteen', feedback: 'After about five, you mostly see the same problems. And you cannot check your fixes.' },
            { id: 'c', text: 'One round of one person, to save time', feedback: 'One person is better than nobody, but you would miss a lot. You have fifteen people.' },
          ],
          correct: ['a'],
          explanation: 'Each round finds new problems, and shows if the last fixes worked.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'You tested with five people, and three liked the green button. What can you say?',
          options: [
            { id: 'a', text: '60% of all our users want a green button', feedback: 'Five people are far too few for a number like this.' },
            { id: 'b', text: 'Too little to say. Look at whether they could use the button' },
            { id: 'c', text: 'The green button is better, because most people chose it', feedback: 'One different person would change the result. And liking is not the same as using.' },
          ],
          correct: ['b'],
          explanation: 'Small tests find problems. They do not measure what everyone prefers.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'You want to record a video of the test. What do you do?',
          options: [
            { id: 'a', text: 'Record, and tell the person at the end', feedback: 'They never had a chance to say no.' },
            { id: 'b', text: 'Record without telling them, so they act naturally', feedback: 'This breaks their trust, and in many places it breaks the law.' },
            { id: 'c', text: 'Say why and for how long you keep it, then record only if they agree' },
          ],
          correct: ['c'],
          explanation: 'Consent comes before recording. If they say no, take notes on paper.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'After a round, you have four problems. Which one do you fix first?',
          options: [
            { id: 'a', text: 'Four of five people could not find how to pay' },
            { id: 'b', text: 'Two of five people said the photo was boring', feedback: 'It did not stop anyone from doing their task.' },
            { id: 'c', text: 'One of five people needed a moment to find the phone number', feedback: 'They were slowed down, but not stopped. It can wait a little.' },
            { id: 'd', text: 'Three of five people prefer a different font', feedback: 'This is taste. It did not get in the way of the task.' },
          ],
          correct: ['a'],
          explanation: 'It is bad and it is common. Fix first what stops the most people.',
        },
      ],
    },
  ],
  masteryRequires: ['session-order', 'testing-check'],
};

/* ================================================================== */
/* ui.design-systems                                                    */
/* ================================================================== */

const tokensHtml = (saveClass: string, cancelClass: string, step: string) =>
  `<!DOCTYPE html>\n<html lang="en">\n  <head>\n    <title>Settings</title>\n  </head>\n  <body>\n    <article class="card">\n      <h2>Your profile</h2>\n      <p>Change your name or photo.</p>${step}\n      <button class="${saveClass}">Save</button>\n      <button class="${cancelClass}">Cancel</button>\n    </article>\n\n    <article class="card">\n      <h2>Your plan</h2>\n      <p>You are on the free plan.</p>\n      <button class="${saveClass}">Upgrade</button>\n    </article>\n  </body>\n</html>\n`;

/** The learner's CSS without comments, and the tokens it should have. */
const TOKENS = 'const css = $t.css.replace(/[/][*][^]*?[*][/]/g, ""); const names = ["--action", "--space-1", "--space-2", "--radius"];';

const designSystems: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Explain what a design system is, and which problem it solves.' },
    { id: 'o2', text: 'Name your colours and sizes once, with CSS custom properties.' },
    { id: 'o3', text: 'Choose names that say what a value is for, not what it looks like.' },
    { id: 'o4', text: 'Build a button with variants and states, and reuse it everywhere.' },
    { id: 'o5', text: 'Decide when a new part belongs in the system, and when it does not.' },
  ],
  newTerms: [
    { term: 'design system', plain: 'A shared set of colours, sizes, parts and rules that a team uses on every screen.', concept: 'design-system' },
    { term: 'design token', plain: 'One design decision with a name, such as "the action colour is this blue".', concept: 'design-system' },
    { term: 'custom property', plain: 'A named value in CSS, such as `--action`. Many rules can use it, and you change it in one place.', concept: 'custom-properties' },
    { term: 'component', plain: 'Here, a ready-made part of a screen that you use again and again, such as a button or a card.' },
    { term: 'variant', plain: 'A planned version of one part, such as a main button and a quiet button.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A design system is like a box of building bricks',
      intro: 'You can build a castle or a car from the same box of bricks. The pieces always fit, because someone agreed on the sizes once. A [[design system]] is that box, for screens.',
      pairs: [
        { icon: '🎨', everyday: 'The bricks come in a few fixed colours', idea: 'A short list of colours with names' },
        { icon: '📏', everyday: 'Every bump has the same size', idea: 'One spacing scale and one type scale' },
        { icon: '🧱', everyday: 'Ready pieces: a wheel, a window, a door', idea: 'A [[component]], such as a button, a field or a card' },
        { icon: '📘', everyday: 'The booklet that shows how pieces fit', idea: 'Rules: when to use which part, and when not to' },
      ],
      limits: 'A box of bricks never changes. A design system grows, because the team keeps learning what people need.',
    },
    {
      kind: 'text',
      heading: 'The problem: eleven blues',
      body: 'A site often starts tidy. Then one person picks a blue for a button. A month later, someone else picks a blue that is almost the same. After a year, the site has eleven blues, nine text sizes and six kinds of button.\n\nNobody planned this. But now people must learn each screen again, and one small colour change means a search through every file.\n\nThe cure is simple: **decide once, give the decision a name, and reuse it.**',
    },
    {
      kind: 'pipeline',
      heading: 'What is inside a design system',
      intro: 'It grows from small to large. Each layer is made from the one before it.',
      stages: [
        { name: 'Tokens', detail: 'The smallest decisions: colours, spaces and text sizes. Each [[design token]] has a name.', view: 'action   #1d4ed8\nspace-2  16px\nradius   8px' },
        { name: 'Components', detail: 'Parts made from the tokens. A button uses the action colour, the spaces and the radius.', view: 'Button = action + space-2 + radius' },
        { name: 'Patterns', detail: 'Parts that work together to do a job: a sign-in form, an error with a "Try again" button.', view: 'Sign-in = label + field + error + button' },
        { name: 'Rules', detail: 'Short advice in words. Without it, people use the right parts in the wrong way.', view: 'One main button per screen.\nErrors always say how to fix them.' },
        { name: 'Screens', detail: 'New screens come together quickly, because most decisions are already made.', view: 'Settings = 2 cards + 3 buttons' },
      ],
    },
    {
      kind: 'text',
      heading: 'Name a value once: custom properties',
      body: 'CSS has a tool for this. A [[custom property]] is a name that you choose, with a value. The name always begins with two dashes.\n\n1. **Make it:** `--action: #1d4ed8;`\n2. **Use it:** `background: var(--action);`\n\nPut the names inside `:root`. This selector means the `<html>` element, the parent of everything on the page. All the elements inside it can use the names.\n\nTo change the colour on the whole site, you now change **one** line.',
    },
    {
      kind: 'code',
      heading: 'Without a name, and with one',
      language: 'css',
      code: '/* Without: the same blue, written twice */\na { color: #1d4ed8; }\n.join { background: #1d4ed8; }\n\n/* With: written once, used twice */\n:root { --action: #1d4ed8; }\na { color: var(--action); }\n.join { background: var(--action); }',
      caption: 'Both ways look the same on the screen. The difference comes later. To change the blue, the first way needs two edits, and the second needs one.',
    },
    {
      kind: 'code',
      heading: 'Tokens and a button made from them',
      language: 'css',
      code: '/* The tokens: every decision, once */\n:root {\n  --action: #1d4ed8;\n  --on-action: #ffffff;   /* text on top of --action */\n  --border: #52606d;\n  --space-1: 8px;\n  --space-2: 16px;\n  --radius: 8px;\n}\n\n/* The component: what every button shares */\n.button {\n  padding: var(--space-1) var(--space-2);\n  border: 1px solid var(--border);\n  border-radius: var(--radius);\n  background: white;\n  font: inherit;\n}\n\n/* A variant: only what is different */\n.button-main {\n  background: var(--action);\n  border-color: var(--action);\n  color: var(--on-action);\n}\n\n/* A state: keyboard users must see where they are */\n.button:focus-visible {\n  outline: 3px solid var(--action);\n  outline-offset: 2px;\n}',
      caption: 'The main button is `<button class="button button-main">`. The first class gives it the shared shape, and the second adds the difference.',
    },
    {
      kind: 'preview',
      heading: 'Change the tokens, change everything',
      intro: 'The HTML and the button rules stay the same. Each version changes only a few lines in `:root`.',
      html:
        '<article class="card"><h2>Autumn walk</h2><p>Sunday at 9:00, by the old bridge.</p><button class="button button-main">Join</button> <button class="button">Share</button></article>\n<article class="card"><h2>Soup evening</h2><p>Friday at 18:00, in the kitchen.</p><button class="button button-main">Join</button> <button class="button">Share</button></article>',
      css:
        ':root { --page: #ffffff; --card: #f5f7fa; --text: #1f2933; --action: #1d4ed8; --on-action: #ffffff; --space: 16px; --radius: 8px; }\nbody { font-family: system-ui, sans-serif; margin: 0; padding: 12px 16px; background: var(--page); color: var(--text); }\n.card { padding: var(--space); margin-bottom: var(--space); background: var(--card); border-radius: var(--radius); }\nh2 { margin: 0 0 4px; font-size: 18px; }\np { margin: 0 0 12px; }\n.button { padding: 8px 16px; border: 1px solid var(--text); border-radius: var(--radius); background: transparent; color: var(--text); font: inherit; }\n.button-main { background: var(--action); border-color: var(--action); color: var(--on-action); }',
      variants: [
        { label: 'Blue', css: '', note: 'The first set of tokens.' },
        { label: 'Forest', css: ':root { --card: #eef6ee; --action: #166534; --radius: 20px; }', note: 'Three lines changed. Every card and every button followed.' },
        { label: 'Dark', css: ':root { --page: #111827; --card: #1f2937; --text: #f3f4f6; --action: #93c5fd; --on-action: #111827; }', note: 'A dark theme is a second set of values for the same names. The action colour is lighter here, so its text is dark.' },
        { label: 'Roomy', css: ':root { --space: 28px; }', note: 'One line changed, and all the cards have more room.' },
      ],
      height: 360,
    },
    {
      kind: 'text',
      heading: 'Name the job, not the look',
      body: 'Compare two names for the same colour: `--blue` and `--action`.\n\nNext year the brand turns green. Now `--blue` holds a green, and the name lies. But `--action` is still right, because it says what the colour is **for**.\n\nGood names answer the question "when do I use this?":\n\n- `--action` for the main buttons and links\n- `--danger` for errors, and for buttons that delete\n- `--text-quiet` for less important text\n- `--space-1`, `--space-2`, `--space-3` for steps on a scale',
    },
    {
      kind: 'text',
      heading: 'A part is more than its normal look',
      body: 'You learned that a screen has states. A part has states too. For a button, plan at least these:\n\n- **Normal:** waiting for a tap.\n- **Hover:** the mouse is over it.\n- **Focus:** the keyboard is on it. Never hide this one.\n- **Busy:** "Saving…", so nobody presses twice.\n- **Off:** it cannot be used now, and the screen says why.\n\nIn CSS, `.button:hover` picks the hover state, and `.button:focus-visible` picks the focus state. An `outline` draws a line around the button and moves nothing.\n\nYou plan them once. After that, every button on every screen has them for free. The same is true for good contrast and clear labels.',
    },
    {
      kind: 'steps',
      heading: 'Start small',
      steps: [
        { title: 'Collect what you have', detail: 'Take a picture of every button, colour and heading on your site. Put them side by side.' },
        { title: 'Choose the tokens', detail: 'Turn eleven blues into one or two. Pick one spacing scale and one type scale.' },
        { title: 'Build the parts you use most', detail: 'A button, a field with a label and an error, and a card go a long way.' },
        { title: 'Write one short rule for each', detail: 'For example: "Use one main button per screen."' },
        { title: 'Replace old parts step by step', detail: 'Change one screen at a time. You do not need to stop all other work.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'insight',
      title: 'When should a new part join the system?',
      body: 'Use it on one screen first. When a second or third screen needs the same thing, add it. A part made "just in case" often fits nobody.',
    },
    {
      kind: 'summary',
      points: [
        'A design system is a shared set of values, parts and rules.',
        'Make a custom property with `--name: value`, and use it with `var(--name)`.',
        'Name a token for its job, such as `--action`, not for its look.',
        'A component has a shared base, a few variants, and planned states.',
        'Start with a few tokens and the parts you use most.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Naming tokens after their look, such as `--blue`', why: 'When the colour changes, the name is wrong everywhere.', fix: 'Name the job: `--action`, `--danger`, `--text-quiet`.' },
    { mistake: 'Writing `background: --action`', why: 'CSS does not look up the name, so the line does nothing.', fix: 'Put the name inside var: `background: var(--action)`.' },
    { mistake: 'Building fifty parts before the first screen', why: 'You guess what people need, and most guesses are wrong.', fix: 'Start with what you already repeat, and grow from real screens.' },
  ],
  realWorld: [
    'Google shares its system, Material Design, so that many apps can use the same parts.',
    'The UK government shares the GOV.UK Design System. Its parts were tested with many real people.',
    'In Figma, designers save colours and parts with names. Developers can use the same names in their CSS.',
  ],
  activities: [
    {
      kind: 'page',
      id: 'first-tokens',
      title: 'Warm-up: Your First Tokens',
      brief: 'One name is ready, but no rule uses it yet. Add a second name, then use both. You can read the HTML, but not change it.',
      difficulty: 1,
      xp: 50,
      hints: [
        'For step 1, add the line `--radius: 8px;` below `--action`, inside the same curly brackets.',
        'To use a name, write it inside var: `background: var(--action);`.',
        'For step 3, both rules get the same line: `border-radius: var(--radius);`.',
      ],
      starter: {
        html: `<div class="card">
  <h2>Plant club</h2>
  <p>We meet every Friday.</p>
  <button class="join">Join</button>
</div>
`,
        css: `/* 1. Add a second name here: --radius, with the value 8px. */
:root {
  --action: #1d4ed8;
}

body { font-family: system-ui, sans-serif; margin: 16px; }

/* 2. Use --action for the background, in place of this pale blue. */
.join {
  background: #60a5fa;
  border-radius: 2px;
  padding: 8px 16px;
  border: none;
  color: white;
  font: inherit;
}

.card {
  border-radius: 13px;
  padding: 16px;
  background: #eef2f7;
}

/* 3. Use --radius for the corners of .join and of .card.
   4. Did every check pass? Change the value of --radius to 24px,
      look at the preview, and change it back. */
`,
      },
      solution: {
        html: `<div class="card">
  <h2>Plant club</h2>
  <p>We meet every Friday.</p>
  <button class="join">Join</button>
</div>
`,
        css: `:root {
  --action: #1d4ed8;
  --radius: 8px;
}

body { font-family: system-ui, sans-serif; margin: 16px; }

.join {
  background: var(--action);
  border-radius: var(--radius);
  padding: 8px 16px;
  border: none;
  color: white;
  font: inherit;
}

.card {
  border-radius: var(--radius);
  padding: 16px;
  background: #eef2f7;
}
`,
      },
      locked: ['html'],
      tests: [
        check('use-action', 'The button uses the name --action', fail('!/var[(] *--action *[)]/.test($t.css)', '"var(--action) is not in your CSS yet."')),
        drawn('blue', 'The button has the blue of --action', { check: 'style', selector: '.join', property: 'background-color', equals: 'rgb(29, 78, 216)' }),
        check('make-radius', 'There is a second name, --radius', fail('!/--radius *:/.test($t.css)', '"--radius has no value yet."')),
        check('use-radius', 'Two rules use the name --radius', `const uses = ($t.css.match(/var[(] *--radius *[)]/g) || []).length; ${fail('uses < 2', '"var(--radius) should be there twice. It is there this many times: " + uses')}`),
        drawn('join-corners', 'The button has 8px corners', { check: 'style', selector: '.join', property: 'border-top-left-radius', equals: '8px' }),
        drawn('card-corners', 'The card has 8px corners', { check: 'style', selector: '.card', property: 'border-top-left-radius', equals: '8px' }),
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'page',
      id: 'tokens-lab',
      title: 'Build a Tiny Design System',
      brief: 'This settings page repeats the same values, and its blues do not match. Name the values once, then make two buttons from them.',
      difficulty: 4,
      xp: 170,
      hints: [
        'Inside `:root`, each token is one line: `--action: #1d4ed8;`.',
        'To use a token, put its name inside var: `padding: var(--space-2);`.',
        'The shared `.button` rule needs `padding: var(--space-1) var(--space-2);` and `border-radius: var(--radius);`.',
        'In `.button-main`, set `background: var(--action);` and `color: white;`.',
        'In the HTML, "Save" and "Upgrade" get `class="button button-main"`. "Cancel" gets `class="button"`.',
      ],
      starter: {
        html: tokensHtml('blue-btn', 'btn2', '\n      <!-- 5. Save and Upgrade: class="button button-main".\n              Cancel: class="button". -->'),
        css: '/* 1. Add four tokens here:\n      --action: #1d4ed8, --space-1: 8px,\n      --space-2: 16px and --radius: 8px */\n:root {\n}\n\nbody { font-family: system-ui, sans-serif; margin: 16px; }\n\n/* 2. Use --space-2 for the padding and --radius for the corners. */\n.card {\n  padding: 15px;\n  border-radius: 7px;\n  margin-bottom: 16px;\n  background: #eef2f7;\n}\n\n/* 3. Turn this into .button, the shape that all buttons share.\n      Padding: --space-1 and --space-2. Corners: --radius. */\n.btn2 {\n  padding: 6px 13px;\n  border-radius: 3px;\n  border: 1px solid #52606d;\n  background: white;\n  font: inherit;\n}\n\n/* 4. Turn this into .button-main, with only what is different:\n      an --action background and white text. */\n.blue-btn {\n  padding: 9px 15px;\n  background: #2563eb;\n  color: white;\n}\n',
      },
      solution: {
        html: tokensHtml('button button-main', 'button', ''),
        css: ':root {\n  --action: #1d4ed8;\n  --space-1: 8px;\n  --space-2: 16px;\n  --radius: 8px;\n}\n\nbody { font-family: system-ui, sans-serif; margin: 16px; }\n\n.card {\n  padding: var(--space-2);\n  border-radius: var(--radius);\n  margin-bottom: 16px;\n  background: #eef2f7;\n}\n\n.button {\n  padding: var(--space-1) var(--space-2);\n  border-radius: var(--radius);\n  border: 1px solid #52606d;\n  background: white;\n  font: inherit;\n}\n\n.button-main {\n  background: var(--action);\n  color: white;\n}\n',
      },
      tests: [
        check('tokens', 'The four tokens are made: --action, --space-1, --space-2 and --radius', `${TOKENS} const missing = names.filter((n) => !new RegExp(n + "[ ]*:[ ]*[^; ]").test(css)); ${fail('missing.length > 0', '"No value yet for: " + missing.join(", ")')}`),
        check('used', 'Each token is used at least once with var(...)', `${TOKENS} const unused = names.filter((n) => !new RegExp("var[(][ ]*" + n + "[ ]*[,)]").test(css)); ${fail('unused.length > 0', '"Not used with var yet: " + unused.join(", ")')}`),
        check('all-buttons', 'All three buttons share the class "button"', `${fail('$t.count("button") !== 3', '"The page needs three buttons. It has " + $t.count("button") + "."')} const other = $t.all("button").filter((b) => !b.classList.contains("button")).map((b) => b.textContent.trim()); ${fail('other.length > 0', '"Without the class button: " + other.join(", ")')}`),
        check('main-buttons', 'Save and Upgrade are main buttons, and Cancel is not', `const m = $t.all("button.button-main").map((b) => b.textContent.trim()); ${fail('m.length !== 2 || !m.includes("Save") || !m.includes("Upgrade")', '"Buttons with the class button-main: " + (m.join(", ") || "none")')}`),
        { id: 'card-padding', description: 'The cards have 16px of padding', render: { check: 'style', selector: '.card', property: 'padding-top', equals: '16px', all: true } },
        { id: 'card-radius', description: 'The cards have 8px corners', render: { check: 'style', selector: '.card', property: 'border-top-left-radius', equals: '8px', all: true } },
        { id: 'button-top', description: 'Every button has 8px of padding at the top', render: { check: 'style', selector: 'button', property: 'padding-top', equals: '8px', all: true } },
        { id: 'button-side', description: 'Every button has 16px of padding at the side', render: { check: 'style', selector: 'button', property: 'padding-left', equals: '16px', all: true } },
        { id: 'button-radius', description: 'Every button has 8px corners', render: { check: 'style', selector: 'button', property: 'border-top-left-radius', equals: '8px', all: true } },
        { id: 'main-colour', description: 'The main buttons use the action colour, #1d4ed8', render: { check: 'style', selector: '.button-main', property: 'background-color', equals: 'rgb(29, 78, 216)', all: true } },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'match',
      id: 'token-names',
      title: 'Pick the Right Token',
      brief: 'A team has four tokens. Match each part of the screen to the token it should use.',
      difficulty: 2,
      xp: 90,
      hints: [
        'Read each name as a job: what is this value for?',
        'Do not think about which colour you like. Think about what the part means.',
      ],
      targets: [
        { id: 'action', label: '--action', detail: 'the main thing to press' },
        { id: 'danger', label: '--danger', detail: 'errors and deleting' },
        { id: 'quiet', label: '--text-quiet', detail: 'less important text' },
        { id: 'space', label: '--space-2', detail: 'a step on the spacing scale' },
      ],
      cards: [
        { id: 'c-buy', label: 'The background of the "Buy ticket" button', targetId: 'action', wrongFeedback: 'This is the main thing people come to press. Which token names that job?' },
        { id: 'c-delete', label: 'The "Delete my account" button', targetId: 'danger', wrongFeedback: 'People can lose something here, so it should not look like a normal button.' },
        { id: 'c-date', label: 'The small "Posted 3 days ago" under a title', targetId: 'quiet', wrongFeedback: 'It is words, and it matters less than the title.' },
        { id: 'c-pad', label: 'The padding inside a card', targetId: 'space', wrongFeedback: 'Padding is a size, not a colour.' },
        { id: 'c-error', label: 'The message "We could not save your photo"', targetId: 'danger', wrongFeedback: 'Something went wrong. Which token is for errors?' },
      ],
    },
    {
      kind: 'quiz',
      id: 'systems-check',
      title: 'Design Systems Check',
      brief: 'Six questions about naming, reusing and growing a shared set of parts.',
      difficulty: 3,
      xp: 120,
      passThreshold: 0.8,
      hints: [
        'Ask what happens when a decision changes next year.',
        'Remember the two steps: make the name with two dashes, then use it with var.',
      ],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'predict-output',
          prompt: 'What colour is the background of the button?',
          code: ':root {\n  --action: green;\n}\n\nbutton {\n  background: var(--action);\n}',
          codeLanguage: 'css',
          options: [
            { id: 'a', text: 'Green' },
            { id: 'b', text: 'The normal grey of the browser', feedback: 'That would happen without var, or with a wrong name. Here the name matches.' },
            { id: 'c', text: 'Blue', feedback: 'Nothing here says blue. Look at the value of `--action`.' },
          ],
          correct: ['a'],
          explanation: '`var(--action)` is replaced by the value of `--action`, which is green.',
        },
        {
          id: 'q2', type: 'fill', style: 'fill-gap',
          prompt: 'Complete the line, so the card uses the token for its padding.',
          code: ':root {\n  --space-2: 16px;\n}\n\n.card {\n  padding: ____(--space-2);\n}',
          codeLanguage: 'css',
          accept: ['var'],
          explanation: 'To read a custom property, put its name inside `var(...)`.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'Your brand colour may change next year. Which token name is best for the main buttons?',
          options: [
            { id: 'a', text: '`--blue`', feedback: 'If the brand turns green, this name is wrong on every screen.' },
            { id: 'b', text: '`--1d4ed8`', feedback: 'This repeats the value. It does not say when to use it.' },
            { id: 'c', text: '`--action`' },
          ],
          correct: ['c'],
          explanation: 'It names the job. The value can change, and the name stays true.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'A designer needs a wide green button for one holiday page. It will never be used again. What is best?',
          options: [
            { id: 'a', text: 'Make it on that page only' },
            { id: 'b', text: 'Add it to the design system at once', feedback: 'Everyone would then see a part that only one page needs.' },
            { id: 'c', text: 'Make every button wide and green', feedback: 'One special page should not change all the others.' },
          ],
          correct: ['a'],
          explanation: 'A part joins the system when several screens need it. One use is not enough.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept',
          prompt: 'What is the biggest reason to have a design system?',
          options: [
            { id: 'a', text: 'Every screen looks exactly the same', feedback: 'Screens can differ. It is the parts and the rules that stay the same.' },
            { id: 'b', text: 'Decisions are made once, so screens match and changes are quick' },
            { id: 'c', text: 'You never need to test with people again', feedback: 'Good parts can still be put together in a confusing way. Keep testing.' },
          ],
          correct: ['b'],
          explanation: 'People learn a part once and know it everywhere. The team changes it in one place.',
        },
        {
          id: 'q6', type: 'choice', style: 'code-reading',
          prompt: 'The main button should be the action colour, but it stays white. Why?',
          code: ':root {\n  --action: #1d4ed8;\n}\n\n.button { background: white; }\n.button-main { background: --action; }',
          codeLanguage: 'css',
          options: [
            { id: 'a', text: 'The token must be made inside .button-main', feedback: 'Names in `:root` work for the whole page.' },
            { id: 'b', text: 'The name is not inside var(...)' },
            { id: 'c', text: 'The name --action is not allowed', feedback: 'You can choose any name that begins with two dashes.' },
          ],
          correct: ['b'],
          explanation: 'Without `var(...)`, the line is not a real colour, so the browser ignores it. The white background stays.',
        },
      ],
    },
  ],
  masteryRequires: ['tokens-lab', 'systems-check'],
};

export const uiPlanLessons: Record<TopicId, Lesson> = {
  'ui.user-flows': userFlows,
  'ui.wireframes': wireframes,
  'ui.screen-states': screenStates,
  'ui.form-design': formDesign,
  'ui.usability-testing': usabilityTesting,
  'ui.design-systems': designSystems,
};
