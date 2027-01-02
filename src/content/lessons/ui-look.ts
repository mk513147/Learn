import type { Lesson, TopicId } from '../types';
import { check, fail } from './proj-kit';

/** Lessons for: ui.good-design, ui.users, ui.hierarchy, ui.spacing, ui.typography, ui.colour. */

/* ================================================================== */
/* ui.good-design                                                       */
/* ================================================================== */

const goodDesign: Lesson = {
  estimatedMinutes: 35,
  objectives: [
    { id: 'o1', text: 'Explain why design is about how a thing works for people, not only how it looks.' },
    { id: 'o2', text: 'Judge a screen with four questions: can people find it, understand it, do it, and know it worked?' },
    { id: 'o3', text: 'Say what is wrong with a screen by naming who gets stuck and where.' },
    { id: 'o4', text: 'Tell a design reason apart from a personal taste.' },
  ],
  newTerms: [
    { term: 'design', plain: 'Deciding how a thing should work and look, so that people can do what they came to do.' },
    { term: 'user', plain: 'A person who uses the thing you make.' },
    { term: 'user interface', plain: 'The part of a program that a person sees and uses: the words, buttons, pictures and fields. UI for short.', concept: 'user-experience' },
    { term: 'user experience', plain: 'How the whole visit goes for a person, from arriving to being finished. UX for short.', concept: 'user-experience' },
    { term: 'task', plain: 'One job a person wants to finish, such as booking a ticket.' },
    { term: 'feedback', plain: 'What the screen tells you after you do something, such as "Your ticket is booked".' },
    { term: 'clutter', plain: 'Things on a screen that help nobody do their task and get in the way of what does.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Good design is like a good door',
      intro: 'You have walked through thousands of doors. You only remember the ones that made you push when you should have pulled.',
      pairs: [
        { icon: '🚪', everyday: 'You see at once where the door is', idea: 'People can find the thing they came for' },
        { icon: '✋', everyday: 'A flat plate says "push"; a handle says "pull"', idea: 'The look of a button tells you what to do with it' },
        { icon: '🎨', everyday: 'A beautiful door that nobody can open', idea: 'A pretty screen where people get stuck' },
        { icon: '🔔', everyday: 'A click tells you the door has shut', idea: '[[feedback|Feedback]]: the screen tells you that it worked' },
        { icon: '📝', everyday: 'A note taped to the door: "PULL!"', idea: 'Long instructions are often a sign that the design needs fixing' },
      ],
      limits: 'A door has one job. A screen often has several, so part of the work is choosing which job comes first.',
    },
    {
      kind: 'text',
      heading: 'Design is how it works',
      body: 'Many people think [[design]] means picking nice colours at the end. Colours matter, but they come late.\n\nDesign starts with a question: what is this person trying to do? Then you decide what goes on the screen, in which order and in which words. The look comes from those choices.\n\nSo a plain page can be well designed. A beautiful page can be badly designed.',
    },
    {
      kind: 'text',
      heading: 'UI and UX',
      body: 'You will often see two short names together.\n\n- **UI** is the [[user interface]]: what a person sees and uses on the screen.\n- **UX** is the [[user experience]]: how the whole visit goes for them.\n\nThink of a restaurant. The menu, the plates and the table are like the UI. Finding the place, waiting, eating and paying are all part of the UX. A lovely plate does not make up for a two-hour wait.',
    },
    {
      kind: 'preview',
      heading: 'The same swimming pool, two ways',
      intro: 'You want to swim after work. You have one question: is the pool open at 7pm? Find the answer in each version.',
      html: '<div class="show">\n  <h2>🌊 Splash into Wonder 🌊</h2>\n  <p>Welcome to a world of water, where every wave tells a story.</p>\n  <p>Since 1974, our family has loved to swim. Dive into our story.</p>\n  <p class="tiny">pool hrs: see board, or wkdys 0630–2100 exc. hols</p>\n</div>\n<div class="work">\n  <h2>Hill Street Pool</h2>\n  <p><strong>Open today until 9pm</strong></p>\n  <p>Monday to Friday: 6:30am to 9pm<br>Saturday and Sunday: 8am to 6pm</p>\n  <p><a href="https://example.com/prices">Prices</a> · <a href="https://example.com/map">How to find us</a></p>\n</div>',
      css: 'body { font-family: system-ui, sans-serif; margin: 12px 16px; color: #1f2937; }\nh2 { margin: 0 0 8px; }\np { margin: 0 0 8px; }\n.show { padding: 16px; border-radius: 12px; background: #dbeafe; font-family: Georgia, serif; text-align: center; }\n.show h2 { color: #1d4ed8; }\n.show .tiny { font-size: 11px; }',
      variants: [
        { label: 'Decorated', css: '.work { display: none; }', note: 'It looks cheerful, but the answer is in tiny letters at the bottom, in short forms you must decode.' },
        { label: 'Designed', css: '.show { display: none; }', note: 'It looks plain, but the answer is the first thing you read. The other likely questions, prices and the way there, come next.' },
      ],
    },
    {
      kind: 'code',
      heading: 'Put the answer first',
      language: 'html',
      code: '<!-- Before: the answer comes last -->\n<h1>Splash into Wonder</h1>\n<p>Welcome to a world of water.</p>\n<p>Open today until 9pm</p>\n\n<!-- After: the answer comes first -->\n<h1>Hill Street Pool</h1>\n<p><strong>Open today until 9pm</strong></p>',
      caption: 'The browser draws the page from top to bottom, so people see what you write first. `<strong>` makes the answer bold. The welcome text answered no question, so it is gone.',
    },
    {
      kind: 'steps',
      heading: 'Four questions to ask about any screen',
      steps: [
        { title: 'Can people find it?', detail: 'The thing they came for should be easy to see, not hidden under a picture or a long welcome.' },
        { title: 'Can they understand it?', detail: 'Use the words they would use. "Pay" is clearer than "Proceed to settlement".' },
        { title: 'Can they do it?', detail: 'Keep the steps few. Make mistakes hard to make and easy to undo.' },
        { title: 'Do they know it worked?', detail: 'Give [[feedback]]. If nothing seems to happen, people press the button again or give up.' },
      ],
    },
    {
      kind: 'pipeline',
      heading: 'One person, one task',
      intro: 'Sam wants to book a swimming class. Follow the [[task]], and see where each of the four questions matters.',
      stages: [
        { name: 'Arrive', detail: 'Sam opens the page while standing at a bus stop. Sam will look for a few seconds, not read every word.', view: 'Sam: "I want a class for beginners."' },
        { name: 'Find', detail: 'The page has a link called "Beginner classes". It uses the same words that Sam has in mind.', view: 'Hill Street Pool\n> Beginner classes\n> Prices' },
        { name: 'Understand', detail: 'The day, the time and the price are all shown before the button. Sam does not have to guess.', view: 'Beginner class\nTuesday, 6pm · 8 places left\nPrice: £6' },
        { name: 'Do', detail: 'The button says exactly what will happen. "Submit" or "OK" would leave Sam wondering.', view: '( Book a place )' },
        { name: 'Know', detail: 'The page says that it worked and what comes next. Sam can put the phone away.', view: '✔ You are booked for Tuesday, 6pm.\n  We have emailed your ticket.' },
      ],
    },
    {
      kind: 'code',
      heading: 'Words are design too',
      language: 'html',
      code: '<!-- What happens if I press this? -->\n<button>Submit</button>\n\n<!-- Now I know -->\n<button>Book a place</button>\n\n<!-- Where does this go? -->\n<a href="prices.html">Click here</a>\n\n<!-- Now I know -->\n<a href="prices.html">See all prices</a>\n\n<!-- I pressed the button. Did it work? -->\n<p>OK</p>\n\n<!-- Now I know -->\n<p>You are booked for Tuesday, 6pm.</p>',
      caption: 'The `<button>` element makes a button. Nothing about the colours has changed here. Better words alone make the page easier to use.',
    },
    {
      kind: 'text',
      heading: 'Reasons, not tastes',
      body: '"I don\'t like green" is a taste. Somebody else loves green, and neither of you can win.\n\n"People miss the button, because it looks the same as the text around it" is a reason. It names who gets stuck and where. You can check it by watching someone use the page.\n\nWhen you talk about a design, try this shape: **who** has a problem, **where** they meet it, and **what** it stops them doing.',
    },
    {
      kind: 'callout',
      tone: 'insight',
      title: 'Taking away is designing too',
      body: 'Every extra thing on a screen asks for a little attention. For each part, ask: "Which task does this help with?" If the answer is "none", it is [[clutter]], and the page is probably better without it.',
    },
    {
      kind: 'summary',
      points: [
        'Design is how a thing works for people. How it looks is only one part of that.',
        'UI is what people see and use. UX is how the whole visit goes.',
        'Ask four questions: can people find it, understand it, do it, and know it worked?',
        'Clear words on buttons and links are one of the cheapest ways to improve a page.',
        'Give reasons, not tastes: say who gets stuck, where, and what it stops them doing.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Starting with colours and pictures.', why: 'You end up decorating a page before you know what it is for. The important parts then get squeezed in at the end.', fix: 'First write down the main task in one sentence. Then choose what must be on the screen to finish it.' },
    { mistake: 'Explaining a confusing screen with more instructions.', why: 'Most people skip long instructions, so they stay stuck.', fix: 'Change the thing that confuses them. Rename the button, remove a step or move the answer higher up.' },
    { mistake: 'Copying a famous site because it looks good.', why: 'That site was designed for its own users and tasks. Yours may be quite different.', fix: 'Ask why each part is there. Keep an idea only if it helps with your own users\' task.' },
  ],
  realWorld: [
    'A supermarket checkout beeps when an item is scanned. That tiny sound is feedback, and it stops people from scanning twice.',
    'Many public service websites look very plain on purpose, so that everyone can find what they need quickly.',
    'Doors with a pull handle on the side you push are called "Norman doors", after the design writer Don Norman.',
  ],
  activities: [
    {
      kind: 'match',
      id: 'design-questions-match',
      title: 'Which Question Does It Fail?',
      brief: 'Each target is a real problem on a page. Drag the question that the page fails onto it.',
      difficulty: 1,
      xp: 80,
      hints: ['Ask where the person gets stuck: looking, reading, doing, or after they are done.', 'If the person has already pressed the button, the problem is about feedback.'],
      targets: [
        { id: 'hidden', label: 'The opening times are at the very bottom, in tiny letters' },
        { id: 'jargon', label: 'A button says "Commence purchase procedure"' },
        { id: 'steps', label: 'Buying one ticket takes nine pages, and Back empties every box' },
        { id: 'silent', label: 'After you press "Send", the page looks exactly the same' },
      ],
      cards: [
        { id: 'c-find', label: 'Can people find it?', targetId: 'hidden', wrongFeedback: 'This question is about seeing the thing you came for.' },
        { id: 'c-understand', label: 'Can they understand it?', targetId: 'jargon', wrongFeedback: 'This question is about words and signs that people know.' },
        { id: 'c-do', label: 'Can they do it?', targetId: 'steps', wrongFeedback: 'This question is about how much work the task takes, and how easy it is to recover from a slip.' },
        { id: 'c-know', label: 'Do they know it worked?', targetId: 'silent', wrongFeedback: 'This question is about what the screen tells you afterwards.' },
      ],
    },
    {
      kind: 'page',
      id: 'pool-page-repair',
      title: 'Repair the Pool Page',
      brief: 'People cannot find the opening times, and the words do not help them. Follow the six steps in the file. The message of step 4 is always visible here, so that you can work on it.',
      difficulty: 1,
      xp: 60,
      hints: [
        'In steps 1, 3, 4 and 5 you only change the words between two tags. The tags stay as they are.',
        'For step 2, delete the whole line, from `<p class="welcome">` to `</p>`.',
        'For step 4, name the class and the day, such as "You are booked for the beginner class on Tuesday, 6pm."',
        'For step 6, cut the whole line with "Open today until 9pm". Paste it right below the line with `</h1>`.',
      ],
      starter: {
        html: `<!-- 1. Say what this page is about. Change the heading to:
        Hill Street Pool -->
<h1>Splash into Wonder</h1>

<!-- 2. This sentence helps nobody. Take it out. -->
<p class="welcome">Welcome to a world of water, where every wave tells a story.</p>

<h2>Beginner class</h2>
<p>Tuesday, 6pm. 8 places left.</p>

<!-- 3. Say what the button does: Book a place -->
<button>Submit</button>

<!-- 4. People see this message after they press the button.
        Say what they booked, and for which day. -->
<p class="after">OK</p>

<!-- 5. Say where the link goes: See all prices -->
<p><a href="https://example.com/prices">Click here</a></p>

<!-- 6. Most people come for this line.
        Move it up, right below the big heading. -->
<p class="hours"><strong>Open today until 9pm</strong></p>
`,
      },
      solution: {
        html: `<h1>Hill Street Pool</h1>
<p class="hours"><strong>Open today until 9pm</strong></p>

<h2>Beginner class</h2>
<p>Tuesday, 6pm. 8 places left.</p>

<button>Book a place</button>

<p class="after">You are booked for the beginner class on Tuesday, 6pm.</p>

<p><a href="https://example.com/prices">See all prices</a></p>
`,
      },
      tests: [
        check('heading', 'The heading says "Hill Street Pool"', `${fail('$t.count("h1") !== 1', '"The page needs one h1 heading. It has " + $t.count("h1") + "."')} ${fail('!/hill street pool/i.test($t.text("h1"))', '"The heading says: " + $t.text("h1")')}`),
        check('clutter', 'The welcome sentence is gone', fail('/every wave tells/i.test($t.text("body"))', '"The sentence about the waves is still on the page."')),
        check('button', 'The button says "Book a place"', `${fail('$t.count("button") !== 1', '"The page needs one button. It has " + $t.count("button") + "."')} ${fail('!/book a place/i.test($t.text("button"))', '"The button says: " + $t.text("button")')}`),
        check('message', 'The message says what was booked, and for which day', `${fail('$t.count(".after") !== 1', '"The paragraph with the class after is missing."')} ${fail('!/book|class|place/i.test($t.text(".after"))', '"It does not say what was booked. The message is: " + $t.text(".after")')} ${fail('!/tuesday/i.test($t.text(".after"))', '"It does not name the day. The message is: " + $t.text(".after")')}`),
        check('link', 'The link says "See all prices"', `${fail('$t.count("a") !== 1', '"The page needs one link. It has " + $t.count("a") + "."')} ${fail('!/see all prices/i.test($t.text("a"))', '"The link says: " + $t.text("a")')}`),
        check('first', 'The opening time comes right below the heading', `const h = $t.q("h1"); const next = h && h.nextElementSibling; ${fail('!next', '"There is nothing below the h1 heading."')} ${fail('!/open today until 9pm/i.test(next.textContent)', '"Right below the heading is: " + next.textContent.trim()')}`),
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'good-design-check',
      title: 'Design or Decoration?',
      brief: 'Choose the answer that helps the person using the page.',
      difficulty: 1,
      xp: 100,
      passThreshold: 0.8,
      hints: ['Ask what the person is trying to do.', 'A good design reason names who gets stuck and where.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'People visit a bus company\'s home page mostly to see when the next bus leaves. What should come first on the page?',
          options: [
            { id: 'a', text: 'The next buses, or a way to look them up' },
            { id: 'b', text: 'A large photo of a new bus', feedback: 'A photo looks nice, but it does not answer the question people came with.' },
            { id: 'c', text: 'The history of the company', feedback: 'A few people may want this. It can live on its own page.' },
          ],
          correct: ['a'],
          explanation: 'Put the main task first. Most visitors want bus times, so the page should start there.',
        },
        {
          id: 'q2', type: 'choice', style: 'concept',
          prompt: 'Which of these is a design reason, not a taste?',
          options: [
            { id: 'a', text: '"Blue is a boring colour."', feedback: 'That is a taste. Someone else may love blue.' },
            { id: 'b', text: '"It should look more modern."', feedback: 'This does not say who has a problem, or where.' },
            { id: 'c', text: '"New visitors miss the Join button, because it looks like the text around it."' },
          ],
          correct: ['c'],
          explanation: 'A design reason names who gets stuck and why. You can check it by watching people use the page.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading',
          prompt: 'This button deletes a photo for ever. Which words are best on it?',
          code: '<p>This photo will be gone for ever.</p>\n<button>____</button>',
          codeLanguage: 'html',
          options: [
            { id: 'a', text: 'OK', feedback: 'OK to what? People press OK without reading the text above it.' },
            { id: 'b', text: 'Delete photo' },
            { id: 'c', text: 'Submit', feedback: 'This says nothing about what will happen.' },
          ],
          correct: ['b'],
          explanation: 'The button names the action, so it is clear even to someone who skipped the sentence above.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'People press "Pay" twice and are charged twice. After the first press, the page does not change for five seconds. What is the main design problem?',
          options: [
            { id: 'a', text: 'The button is not colourful enough', feedback: 'They found the button. In fact, they pressed it twice.' },
            { id: 'b', text: 'There is no feedback after the first press' },
            { id: 'c', text: 'People are too impatient', feedback: 'Blaming people fixes nothing. The page gave them no sign that it was working.' },
          ],
          correct: ['b'],
          explanation: 'People need to see that something is happening. A message such as "Paying…" would stop most second presses.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept',
          prompt: 'An online shop has lovely pages, but the parcel comes late and nobody answers questions. What is true?',
          options: [
            { id: 'a', text: 'The UI may be good, but the UX is poor' },
            { id: 'b', text: 'The UX is good, but the UI is poor', feedback: 'It is the other way round. The UI is the pages, and those are lovely.' },
            { id: 'c', text: 'UI and UX mean the same, so both are good', feedback: 'UI is what you see on the screen. UX is the whole visit, including the parcel.' },
          ],
          correct: ['a'],
          explanation: 'UX covers everything the person goes through, from arriving to being finished.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'Many people cannot work out how to cancel a booking. What is the best first fix?',
          options: [
            { id: 'a', text: 'Write a long help page about cancelling', feedback: 'People must first find the help page, then read it. Most will not.' },
            { id: 'b', text: 'Make the page more beautiful', feedback: 'They are stuck because they cannot find something, not because it looks plain.' },
            { id: 'c', text: 'Put a clear "Cancel booking" button next to the booking' },
          ],
          correct: ['c'],
          explanation: 'Fix the screen where people get stuck. A clear button in the right place needs no instructions.',
        },
      ],
    },
  ],
  masteryRequires: ['design-questions-match', 'good-design-check'],
};

/* ================================================================== */
/* ui.users                                                             */
/* ================================================================== */

const users: Lesson = {
  estimatedMinutes: 40,
  objectives: [
    { id: 'o1', text: 'Describe who a screen is for, what they want to finish, and where they will use it.' },
    { id: 'o2', text: 'Ask questions about what people really did, not about what they might do.' },
    { id: 'o3', text: 'Tell a fact about your users apart from a guess.' },
    { id: 'o4', text: 'Write a user need in one sentence, and use it to choose what goes on a screen.' },
  ],
  newTerms: [
    { term: 'goal', plain: 'What a person wants in the end, such as "be at the airport on time". Your screen is only a step on the way.' },
    { term: 'setting', plain: 'Where and how someone uses your page: on a phone, in a noisy shop, in a hurry, with one hand.' },
    { term: 'assumption', plain: 'Something you believe about your users but have not checked.' },
    { term: 'interview', plain: 'A talk with one user, where you ask about their life and mostly listen.' },
    { term: 'leading question', plain: 'A question that pushes people towards the answer you hope for, such as "Isn\'t this easy?"' },
    { term: 'user need', plain: 'One sentence that says who the person is, what they need to do, and why.' },
    { term: 'persona', plain: 'A short description of one typical user, built from what real people told you.', concept: 'persona' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Designing for users is like cooking for guests',
      intro: 'You would not choose a meal for guests without asking a few things first. Making a screen is the same.',
      pairs: [
        { icon: '👥', everyday: 'Who is coming? Two children and a grandmother', idea: 'Who will use this screen?' },
        { icon: '🍽', everyday: 'A quick lunch, or a birthday dinner?', idea: 'The [[goal]]: what do they want in the end?' },
        { icon: '⛺', everyday: 'At a table, or at a campsite in the rain?', idea: 'The [[setting]]: where and how will they use it?' },
        { icon: '🥜', everyday: 'Asking "Is there anything you cannot eat?"', idea: 'An [[interview]]: finding out before you make anything' },
        { icon: '🌶', everyday: 'Making it very spicy, because you like it that way', idea: 'Designing for yourself and not for your users' },
      ],
      limits: 'You can see your guests\' faces when they taste the soup. Most users just leave without a word, so you have to go and ask.',
    },
    {
      kind: 'text',
      heading: 'You are not your users',
      body: 'You know your page better than anyone. You know where every link is, and what every word means. That makes you a poor judge of whether it is clear.\n\nYour users see it for the first time. They may be older or younger than you, in a hurry, or reading in their second language.\n\nWhat you believe about them is an [[assumption]] until you check it. Assumptions are fine to start with. They are risky to finish with.',
    },
    {
      kind: 'steps',
      heading: 'Three things to find out',
      steps: [
        { title: 'Who are they?', detail: 'Not only their age. Ask what they already know, and what is hard for them. "Has never booked online" tells you more than "aged 60".' },
        { title: 'What are they trying to do?', detail: 'Look for the [[goal]] behind the click. Nobody wants a train timetable. They want to get to a wedding on time.' },
        { title: 'Where and how will they do it?', detail: 'A nurse on a busy ward and a student at a desk need different screens, even for the same task.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Ask about the past, not the future',
      body: 'In an [[interview]], people want to be kind to you. Ask "Would you use this?" and most will say yes. It costs them nothing.\n\nSo ask what they really did. "Tell me about the last time you booked a class" gives you a true story. Listen for the parts where they got stuck, gave up or found a way round the problem.\n\nAlso watch out for a [[leading question]]. "Is the menu confusing?" puts an idea in their head. "What did you do next?" does not.',
    },
    {
      kind: 'sequence',
      heading: 'Two ways to ask',
      intro: 'You want to know whether people need a booking page for the pool. Step through a weak talk, then a better one.',
      lanes: [
        { id: 'you', label: 'You', icon: '🙋', sub: 'asking' },
        { id: 'maya', label: 'Maya', icon: '👩', sub: 'swims every week' },
        { id: 'notes', label: 'Your notes', icon: '📝', sub: 'what you learned' },
      ],
      steps: [
        { from: 'you', to: 'maya', label: '"Would you book online?"', note: 'This asks Maya to guess about the future. It is also easy to see which answer you hope for.' },
        { from: 'maya', to: 'you', label: '"Sure, sounds great!"', note: 'Maya is being kind. Saying yes costs her nothing.', tone: 'bad' },
        { from: 'you', to: 'notes', label: '"Maya wants it"', note: 'You write down a guess as if it were a fact. You still know nothing about how Maya books.', tone: 'bad' },
        { from: 'you', to: 'maya', label: '"Tell me about your last booking"', note: 'Now you ask about something that really happened.' },
        { from: 'maya', to: 'you', label: '"I rang three times…"', note: 'Maya called in her lunch break, and the line was busy. The class was full by the time she got through.', tone: 'good' },
        { from: 'you', to: 'notes', label: 'Wants to know: any places left?', note: 'This is a real problem, and it surprises you. Maya needs to see free places, not only a way to book.', tone: 'good' },
      ],
    },
    {
      kind: 'text',
      heading: 'How many people should you ask?',
      body: 'Fewer than you might think. After about five good talks with the same kind of user, you will often hear the same problems again. Five is a rule of thumb, not a law.\n\nWho you ask matters more than how many. Friends and workmates are easy to reach, but they are kind to you and know too much. Ask people who really do the task.\n\nIf you have two very different groups, such as pupils and teachers, talk to some of each.',
    },
    {
      kind: 'code',
      heading: 'Write the need in one sentence',
      language: 'text',
      code: 'Shape:\n  [Who] needs to [do what], so that [why it matters].\n\nToo vague:\n  Users need a good website.\n\nA feature, not a need:\n  Maya needs a big green booking button.\n\nUseful:\n  A swimmer with a short lunch break needs to see which\n  classes have places left, so that they do not waste a call.',
      caption: 'A good [[user need]] does not mention buttons or pages. It leaves you free to find the best answer.',
    },
    {
      kind: 'text',
      heading: 'Keeping one person in mind',
      body: 'Some teams turn what they learned into a [[persona]]: a short page about one typical user. It gives everyone the same person to think about.\n\nFor example: "Maya, 34, works in a shop. She swims every Tuesday. She books on her phone at lunch, with ten minutes to spare."\n\nA persona is only as good as the talks behind it. If you made it up at your desk, it is a list of assumptions with a name on top.',
    },
    {
      kind: 'pipeline',
      heading: 'From a talk to a screen',
      intro: 'See how one thing that Maya said changes what goes on the page.',
      stages: [
        { name: 'What she said', detail: 'Start with her own words, not your summary of them.', view: '"I rang three times. When I got\nthrough, the class was full."' },
        { name: 'What you learned', detail: 'Look for the problem under the story. Keep it close to the facts.', view: 'Maya cannot see how full a class is\nuntil it is too late.' },
        { name: 'The need', detail: 'Write it as one sentence: who, what and why.', view: 'A swimmer with a short break needs to\nsee which classes have places left,\nso that they do not waste a call.' },
        { name: 'What must be on the screen', detail: 'Now each part of the page has a reason to be there.', view: '- the class, day and time\n- places left\n- a way to book' },
        { name: 'The screen', detail: 'The places left are easy to see, because that is what Maya came for.', view: 'Beginners\nTuesday, 6pm\n3 places left      ( Book a place )' },
      ],
    },
    {
      kind: 'code',
      heading: 'The same screen in HTML',
      language: 'html',
      code: '<h1>Beginner classes</h1>\n<ul>\n  <li>Tuesday, 6pm: <strong>3 places left</strong></li>\n  <li>Thursday, 7pm: full</li>\n</ul>\n<button>Book a place</button>',
      caption: 'Maya\'s question is "Are there any places left?" Every line of the list answers it. The history of the pool is left out on purpose, because no need asks for it.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Look after what people tell you',
      body: 'Ask before you write down or record what someone says, and tell them what it is for. Keep only what you need. In your notes, use a made-up name if the real one is not needed.',
    },
    {
      kind: 'summary',
      points: [
        'You know too much about your own page to judge it alone. Check what you believe with real people.',
        'Find out three things: who they are, what they are trying to do, and where they will do it.',
        'Ask about the last time something happened, not about what people might do one day.',
        'Write each need as one sentence: who needs to do what, so that why.',
        'A persona is useful only when it is built from what real people told you.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Saying the page is for "everyone".', why: 'If it is for everyone, you cannot decide what comes first. Every idea seems equally good.', fix: 'Choose the main group and their main task. Design for them first, then check that nobody else is shut out.' },
    { mistake: 'Asking "Do you like it?"', why: 'People say yes to be kind. You learn nothing about whether they can use it.', fix: 'Ask them to tell you about the last time they did the task. Then listen.' },
    { mistake: 'Building exactly what people ask for.', why: 'People know their problems well, but their first idea for a fix may not be the best one.', fix: 'Ask "What would that help you do?" Design for the need behind the idea.' },
  ],
  realWorld: [
    'Before changing a hospital form, a team may spend a day watching nurses fill it in. They often see things that nobody thought to mention.',
    'Pavements often have a worn path across the grass beside them. It shows where people really walk, whatever the plan said.',
    'Large companies hire people whose whole job is to talk to users and share what they learn.',
  ],
  activities: [
    {
      kind: 'order',
      id: 'users-order',
      title: 'From a Guess to a Screen',
      brief: 'Put the steps for a new class page in a sensible order, first step at the top.',
      difficulty: 2,
      xp: 90,
      hints: ['You cannot learn from people until you have decided who to ask.', 'The need comes from what people told you, and the screen comes from the need.'],
      items: [
        { id: 'who', label: 'Decide who the page is mainly for', detail: 'People who swim every week' },
        { id: 'talk', label: 'Ask five of them about their last booking', detail: 'Mostly listen, and write down their own words' },
        { id: 'patterns', label: 'Look for problems that came up again and again', detail: 'Four of the five found a class full' },
        { id: 'need', label: 'Write the need in one sentence', detail: 'Who needs to do what, so that why' },
        { id: 'screen', label: 'Choose what goes on the screen', detail: 'Places left, day, time and a way to book' },
      ],
      orderingRules: [
        { before: 'who', after: 'talk', reason: 'You must know who the page is for before you can choose people to talk to.' },
        { before: 'talk', after: 'patterns', reason: 'The problems come from the talks. Until you have talked to people, you only have guesses.' },
        { before: 'patterns', after: 'need', reason: 'Look at everything you heard first. Then write the need that matters most.' },
        { before: 'need', after: 'screen', reason: 'The need tells you what must be on the screen, and what can be left out.' },
      ],
    },
    {
      kind: 'page',
      id: 'market-page',
      title: 'From a Need to a Page',
      brief: 'You talked to five people who shop at a Saturday market. Write down the need they share, then give the page what it is missing.',
      difficulty: 2,
      xp: 70,
      hints: [
        'For step 1, ask two things. What did Omar not know before he left home? What did that cost him?',
        'One good need is: "People who cycle to the market need to know which stalls are there, so that they do not make the trip for nothing."',
        'For step 4, write the answer inside each `<li>`, after the name: `<li>Bread: here</li>`.',
        'For step 5, add `<p>Open from 8am to 1pm</p>` on a new line after `</ul>`.',
      ],
      starter: {
        html: `<!-- Your notes from the talks:
       Omar: "Last Saturday I cycled there for bread,
              but the baker had stayed at home."
       Four of the five people had lost a trip like this.

     1. Finish the need. Write your own words over both gaps:
        what must people know, and why? -->
<p class="need">People who cycle to the market need to ____, so that ____.</p>

<!-- 2. Make the heading the question that people have:
        Who is at the market this Saturday? -->
<h1>Welcome!</h1>

<!-- 3. No need asks for this. Take it out. -->
<p class="history">The mayor opened the market in 1902. He loved cheese.</p>

<!-- 4. Answer the question on each line:
        Bread: here
        Fish: not this week
        Vegetables: here -->
<ul>
  <li>Bread</li>
  <li>Fish</li>
  <li>Vegetables</li>
</ul>

<!-- 5. People also need to know when to come.
        Add a paragraph here: Open from 8am to 1pm -->
`,
      },
      solution: {
        html: `<p class="need">People who cycle to the market need to know which stalls are there, so that they do not make the trip for nothing.</p>

<h1>Who is at the market this Saturday?</h1>

<ul>
  <li>Bread: here</li>
  <li>Fish: not this week</li>
  <li>Vegetables: here</li>
</ul>

<p>Open from 8am to 1pm</p>
`,
      },
      tests: [
        check('need', 'The need says what people must know, and why', `const need = $t.text(".need"); ${fail('need === ""', '"The paragraph with the class need is missing."')} ${fail('need.includes("__")', '"There is still a gap in the need."')} const parts = need.split(/so that/i); ${fail('parts.length !== 2 || !/need to/i.test(parts[0])', '"Keep the words need to and so that in the sentence."')} ${fail('parts[0].split(/need to/i)[1].trim().length < 8', '"Say more about what people need to do or know."')} ${fail('parts[1].trim().length < 8', '"Say more after the words so that: why does it matter?"')}`),
        check('heading', 'The heading asks who is at the market this Saturday', fail('!/who is at the market this saturday/i.test($t.text("h1"))', '"The heading says: " + ($t.text("h1") || "nothing")')),
        check('history', 'The history is gone', fail('/1902|cheese/i.test($t.text("body"))', '"The history of the market is still on the page."')),
        check('answers', 'Each line says whether the stall is there', `const lines = $t.all("li").map((li) => li.textContent.trim()); ${fail('lines.length !== 3', '"The list needs three lines. It has " + lines.length + "."')} for (const [name, want] of [["Bread", "here"], ["Fish", "not this week"], ["Vegetables", "here"]]) { const line = lines.find((l) => l.toLowerCase().startsWith(name.toLowerCase())); ${fail('!line', '"No line begins with " + name + "."')} ${fail('!line.toLowerCase().includes(want)', '"This line gives no answer yet, or the wrong one: " + line')} }`),
        check('times', 'A paragraph below the list says when the market is open', `const list = $t.q("ul"); let p = list && list.nextElementSibling; while (p && p.tagName !== "P") p = p.nextElementSibling; ${fail('!p', '"There is no paragraph below the list yet."')} ${fail('!/8 ?am/i.test(p.textContent) || !/1 ?pm/i.test(p.textContent)', '"The paragraph below the list says: " + p.textContent.trim()')}`),
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'users-check',
      title: 'Do You Know Your Users?',
      brief: 'Spot good questions, real facts and clear needs.',
      difficulty: 2,
      xp: 110,
      passThreshold: 0.8,
      hints: ['Questions about the past give you facts. Questions about the future give you guesses.', 'A need says what a person must do and why. It does not name a button.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'You are thinking of making an app for sharing recipes. Which question will teach you the most?',
          options: [
            { id: 'a', text: '"Would you use an app like this?"', feedback: 'Most people will say yes to be kind. It is a guess about the future.' },
            { id: 'b', text: '"Tell me about the last recipe you shared with someone."' },
            { id: 'c', text: '"Don\'t you hate losing recipes?"', feedback: 'This is a leading question. It tells people what to answer.' },
          ],
          correct: ['b'],
          explanation: 'A question about a real event gives you a true story, with real problems in it.',
        },
        {
          id: 'q2', type: 'choice', style: 'concept',
          prompt: 'Which of these is a fact about users, not an assumption?',
          options: [
            { id: 'a', text: 'Four of the five people we watched missed the search box' },
            { id: 'b', text: 'Older people do not like apps', feedback: 'This is a belief about a whole group. Nobody has checked it.' },
            { id: 'c', text: 'Everybody knows what the three-line icon means', feedback: 'It feels true to you, because you know it. That is exactly why it needs checking.' },
          ],
          correct: ['a'],
          explanation: 'Somebody saw this happen. The other two are beliefs that still need to be checked.',
        },
        {
          id: 'q3', type: 'choice', style: 'concept',
          prompt: 'Which sentence is the best user need?',
          options: [
            { id: 'a', text: 'Parents need a blue button at the top of the page.', feedback: 'That is an answer already. It does not say what the parents are trying to do.' },
            { id: 'b', text: 'Users need the site to be good.', feedback: 'Nobody could disagree, and nobody could use it to make a choice.' },
            { id: 'c', text: 'Parents need to know at once if school is closed, so that they can plan who stays at home.' },
          ],
          correct: ['c'],
          explanation: 'It says who, what and why, and it leaves you free to find the best way to do it.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'Bus drivers will use your page outdoors, in thick gloves, to report a problem. What should shape the design most?',
          options: [
            { id: 'a', text: 'The colours of the bus company', feedback: 'Colours can come later. They do not help someone in gloves.' },
            { id: 'b', text: 'The setting: large buttons and very little typing' },
            { id: 'c', text: 'What your own team finds easy at a desk', feedback: 'Your team is warm, dry and sitting down. The drivers are not.' },
          ],
          correct: ['b'],
          explanation: 'Where and how people use a page changes what works. Small links and long text boxes are hard to use in gloves.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'A user says, "You should add a button to print the timetable." What is the best next step?',
          options: [
            { id: 'a', text: 'Ask what they do with the printed timetable' },
            { id: 'b', text: 'Add the button today', feedback: 'It may be right, but you do not yet know what the problem is.' },
            { id: 'c', text: 'Ignore it, because users are not designers', feedback: 'There is a real need behind the idea. Find it before you decide.' },
          ],
          correct: ['a'],
          explanation: 'Perhaps they have no signal at the bus stop. Then a page that works offline could help even more than printing.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'Your page is for people who have just moved to the country. Who should you talk to first?',
          options: [
            { id: 'a', text: 'Your workmates, because they are nearby', feedback: 'They are easy to reach, but they do not do this task and they know too much.' },
            { id: 'b', text: 'A few people who moved here this year' },
            { id: 'c', text: 'A thousand people chosen by chance', feedback: 'Most of them have never done this task, so you would learn very little about it.' },
          ],
          correct: ['b'],
          explanation: 'A few talks with the right people teach you more than many talks with the wrong ones.',
        },
      ],
    },
  ],
  masteryRequires: ['users-order', 'users-check'],
};

/* ================================================================== */
/* ui.hierarchy                                                         */
/* ================================================================== */

const hierarchy: Lesson = {
  estimatedMinutes: 35,
  objectives: [
    { id: 'o1', text: 'Explain visual hierarchy: what people notice first, second and third.' },
    { id: 'o2', text: 'Use size, weight, colour and place to make one thing stand out from another.' },
    { id: 'o3', text: 'Give each screen one main action, and make the other actions quieter.' },
    { id: 'o4', text: 'Test a page with the squint test, and fix it when nothing stands out.' },
  ],
  newTerms: [
    { term: 'visual hierarchy', plain: 'Making the most important thing on a screen stand out most, then the next most important, and so on.', concept: 'visual-hierarchy' },
    { term: 'scan', plain: 'To move your eyes quickly over a page, looking for the part you need, without reading every word.' },
    { term: 'px', plain: 'Pixels, the unit for most sizes in CSS. `16px` is a normal text size.' },
    { term: 'weight', plain: 'How thick the letters are. In CSS, `font-weight: bold` is thick and `font-weight: normal` is not.' },
    { term: 'main action', plain: 'The one thing you most want people to be able to do on this screen, such as "Book a ticket".' },
    { term: 'squint test', plain: 'Half closing your eyes until the words blur, to see what still stands out.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A page is like the front of a newspaper',
      intro: 'You can tell the biggest story of the day from across the street. You have not read a word of it yet.',
      pairs: [
        { icon: '📰', everyday: 'The huge headline at the top', idea: 'The most important thing: big, bold and first' },
        { icon: '📌', everyday: 'Smaller headlines for the other stories', idea: 'The next level: still easy to spot, but quieter' },
        { icon: '📄', everyday: 'Plain text in the columns', idea: 'The details, for people who want to read on' },
        { icon: '🔎', everyday: 'Tiny print for the date and page number', idea: 'Things that must be there, but that few people look for' },
        { icon: '📢', everyday: 'A page where every story shouts', idea: 'No [[visual hierarchy]]: when all is loud, nothing stands out' },
      ],
      limits: 'A newspaper only has to be read. A screen also has to be used, so the main button needs a place in the order too.',
    },
    {
      kind: 'text',
      heading: 'People scan before they read',
      body: 'Most people do not start at the top and read every word. They [[scan]]: their eyes jump to whatever stands out, and they decide whether to stay.\n\nSo you need to choose what stands out. That is [[visual hierarchy]]. It turns your list of what matters into something people can see.\n\nStart on paper. Write down what is on the screen, and number it: first, second, third. Only then open your CSS.',
    },
    {
      kind: 'preview',
      heading: 'The same words, three ways',
      intro: 'Here is a page for a concert. Choose each button, and notice where your eyes go first.',
      html: '<h1>Jazz in the Park</h1>\n<p class="when">Saturday 12 July, 7pm</p>\n<p class="details">Bring a blanket and something to eat. Dogs are welcome.</p>\n<p><a class="main" href="https://example.com/book">Book a ticket</a> <a class="other" href="https://example.com/share">Share</a></p>',
      css: 'body { font-family: system-ui, sans-serif; margin: 12px 16px; color: #1f2937; }\nh1, p { margin: 0 0 10px; }\na { display: inline-block; padding: 8px 16px; border-radius: 8px; }',
      variants: [
        { label: 'All equal', css: 'h1, p, a { font-size: 18px; font-weight: normal; }\na { color: #1f2937; }', note: 'Everything has the same size and weight. Your eyes have nowhere to land, so you must read it all.' },
        { label: 'All loud', css: 'h1, p, a { font-size: 26px; font-weight: bold; color: #b91c1c; }\na { background: #fde68a; }', note: 'Now everything shouts. This is no better than "all equal": nothing stands out, and it is tiring to look at.' },
        { label: 'Clear order', css: 'h1 { font-size: 36px; }\n.when { font-size: 22px; font-weight: bold; }\n.details { font-size: 16px; color: #4b5563; }\n.main { background: #1d4ed8; color: white; font-weight: bold; }\n.other { color: #1d4ed8; }', note: 'What, when, then the button. The details wait quietly for people who want them.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Four tools that make things stand out',
      body: '- **Size.** Bigger things are seen first. Make the steps clear: 36 [[px]] next to 16px is a level, but 18px next to 16px looks like a mistake.\n- **[[weight|Weight]].** Bold words stand out from normal ones, even at the same size.\n- **Colour.** One strong colour on a quiet page pulls the eye. Grey text steps back.\n- **Place.** In languages read from left to right, people tend to start at the top left. Things higher up are seen sooner.\n\nYou rarely need all four at once. One or two are enough.',
    },
    {
      kind: 'preview',
      heading: 'One tool at a time',
      intro: 'The first line should stand out from the second. Try each tool alone, then two together.',
      html: '<p class="price">£12 a ticket</p>\n<p class="note">Children under five go free.</p>',
      css: 'body { font-family: system-ui, sans-serif; margin: 12px 16px; color: #1f2937; }\np { margin: 0 0 6px; font-size: 16px; }',
      variants: [
        { label: 'None', css: '', note: 'Two lines with the same look. Neither of them seems to matter more.' },
        { label: 'Size', css: '.price { font-size: 28px; }', note: 'The price is now much bigger, and you see it first.' },
        { label: 'Weight', css: '.price { font-weight: bold; }', note: 'The price is the same size, but thicker. This is quieter than size, and handy inside a list.' },
        { label: 'Colour', css: '.note { color: #6b7280; }', note: 'Here nothing got louder. The note got quieter, and that makes the price stand out.' },
        { label: 'Size and colour', css: '.price { font-size: 28px; }\n.note { color: #6b7280; }', note: 'Two tools working together. The order is now very clear.' },
      ],
    },
    {
      kind: 'code',
      heading: 'The same tools in CSS',
      language: 'css',
      code: '.price {\n  font-size: 28px;         /* size */\n  font-weight: bold;       /* weight */\n}\n\n.note {\n  color: rgb(75, 85, 99);  /* colour: a quiet grey */\n}\n\n.buy {\n  color: white;                        /* the words */\n  background-color: rgb(29, 78, 216);  /* behind them: blue */\n}',
      caption: '`rgb(...)` mixes a colour from red, green and blue. Each number goes from 0 to 255. The fourth tool, place, needs no CSS here: what you write first in the HTML comes first on the page.',
    },
    {
      kind: 'callout',
      tone: 'insight',
      title: 'Make the rest quieter',
      body: 'When something does not stand out, most people make it louder. Often it is better to make the things around it quieter. Remove some bold, use grey for the small print, and the important part appears by itself.',
    },
    {
      kind: 'text',
      heading: 'One main action',
      body: 'Most screens have one [[main action]]. It is the button that finishes the task the person came for.\n\nGive that button a strong background colour. Give the other actions a plain style, such as text with no background. Then people can see the usual choice at a glance.\n\nTwo strong buttons side by side make people stop and compare. As a rule of thumb, use one filled button for each screen.',
    },
    {
      kind: 'preview',
      heading: 'Which button do I press?',
      intro: 'You have finished choosing your seats. Find the button that moves you on.',
      html: '<h2>2 seats, row F</h2>\n<p>\n  <a class="pay" href="https://example.com/pay">Pay £24</a>\n  <a class="extra" href="https://example.com/seats">Change seats</a>\n  <a class="extra" href="https://example.com/cancel">Cancel</a>\n</p>',
      css: 'body { font-family: system-ui, sans-serif; margin: 12px 16px; color: #1f2937; }\nh2 { margin: 0 0 12px; }\np { margin: 0; }\na { display: inline-block; padding: 10px 16px; border-radius: 8px; font-weight: bold; text-decoration: none; }',
      variants: [
        { label: 'Three strong buttons', css: 'a { background: #1d4ed8; color: white; }', note: 'All three look equally important. You have to read each one, and it is easy to press "Cancel" by mistake.' },
        { label: 'One main action', css: '.pay { background: #1d4ed8; color: white; }\n.extra { color: #1d4ed8; font-weight: normal; }', note: 'You see "Pay £24" at once. The other two are still there, and still easy to find when you need them.' },
      ],
    },
    {
      kind: 'pipeline',
      heading: 'The squint test, step by step',
      intro: 'Use the [[squint test]] on the concert page. Half close your eyes until you cannot read the words.',
      stages: [
        { name: 'Look normally', detail: 'You can read every word, so everything seems clear. That is why you cannot trust this view.', view: 'Jazz in the Park\nSaturday 12 July, 7pm\nBring a blanket and something to eat.\n( Book a ticket )   Share' },
        { name: 'Squint', detail: 'The words blur into grey lines. Only big, dark and colourful things are left.', view: '████████████████\n▓▓▓▓▓▓▓▓▓▓▓\n░░░░░░░░░░░░░░░░░░░░\n██████████   ░░░' },
        { name: 'Name what you see', detail: 'Say what stands out first, second and third. Here it is the title, the button and then the date.', view: '1. ████████████████   the title\n2. ██████████         the button\n3. ▓▓▓▓▓▓▓▓▓▓▓        the date' },
        { name: 'Compare with your list', detail: 'Does it match the order you wrote on paper? If the small print wins, make it quieter. If the button is lost, make it stronger.', view: 'Your list:  1 title  2 date  3 button\nYou saw:    1 title  2 button  3 date\n→ close enough: all three stand out' },
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Look and meaning are two different jobs',
      body: 'Choose `<h1>` or `<h2>` because of what the text is, then set its size in CSS. Do not pick a heading tag only because it looks big. And do not use a bold `<p>` where a real heading belongs.',
    },
    {
      kind: 'summary',
      points: [
        'People scan a page before they read it. Visual hierarchy decides what they see first.',
        'Write down what comes first, second and third before you touch the CSS.',
        'Size, weight, colour and place all make things stand out. Clear steps work better than tiny ones.',
        'If everything is loud, nothing stands out. Making other things quieter often works best.',
        'Give each screen one main action, and check your page with the squint test.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Making everything bold and big because it is all important.', why: 'Things stand out only when they differ from what is around them. If all of it is bold, none of it is.', fix: 'Choose one thing to come first. Make the rest plain, and add a second level only if you need it.' },
    { mistake: 'Using sizes that are almost the same, such as 17px and 18px.', why: 'People cannot tell whether the difference means something. It looks like a slip.', fix: 'Make each level clearly different, such as 36px, 22px and 16px.' },
    { mistake: 'Giving "Cancel" the same strong style as "Pay".', why: 'People must stop and read both. Some will press the wrong one.', fix: 'Fill the main button with colour, and show the others as plain text or with a thin border.' },
  ],
  realWorld: [
    'On a road sign, the town name is large and the distance is small. Drivers have only a second or two to look.',
    'In a phone\'s list of messages, new ones are bold and old ones are not. You can see what is unread without reading.',
    'Food labels show the name of the food in big letters, while the long list of what is in it stays small.',
  ],
  activities: [
    {
      kind: 'page',
      id: 'concert-hierarchy',
      title: 'Give the Concert Page an Order',
      brief: 'Every line on this page looks the same, so nothing stands out. Follow the five steps in styles.css to give the page a clear first, second and third.',
      difficulty: 2,
      xp: 140,
      hints: [
        'Each step names the rule to change. Change the values that are there, and add a new line where a property is missing.',
        'For step 3 you need three declarations in `.details`: `font-size`, `font-weight` and `color`.',
        'For step 4, add `background-color: rgb(29, 78, 216);` and change `color` to `white`. For step 5, change the weight to `normal`.',
      ],
      starter: {
        html: '<h1>Jazz in the Park</h1>\n<p class="when">Saturday 12 July, 7pm</p>\n<p class="details">Bring a blanket and something to eat. Dogs are welcome.</p>\n<p>\n  <a class="main-action" href="https://example.com/book">Book a ticket</a>\n  <a class="other-action" href="https://example.com/share">Share</a>\n</p>\n',
        css: 'body {\n  font-family: system-ui, sans-serif;\n  color: rgb(31, 41, 55);\n}\n\n/* 1. First: the title. Make it 36px. */\nh1 {\n  font-size: 18px;\n  font-weight: bold;\n}\n\n/* 2. Second: the date. Make it 22px, and keep it bold. */\n.when {\n  font-size: 18px;\n  font-weight: bold;\n}\n\n/* 3. The details should step back: 16px, normal weight,\n      and the grey rgb(75, 85, 99). */\n.details {\n  font-size: 18px;\n  font-weight: bold;\n}\n\n/* Room around the words of each link. Leave this rule as it is. */\na {\n  display: inline-block;\n  padding: 8px 16px;\n  border-radius: 8px;\n}\n\n/* 4. The main action: white text on the blue\n      background rgb(29, 78, 216). */\n.main-action {\n  color: rgb(29, 78, 216);\n  font-weight: bold;\n}\n\n/* 5. The other action should be quieter: normal weight. */\n.other-action {\n  color: rgb(29, 78, 216);\n  font-weight: bold;\n}\n',
      },
      solution: {
        html: '<h1>Jazz in the Park</h1>\n<p class="when">Saturday 12 July, 7pm</p>\n<p class="details">Bring a blanket and something to eat. Dogs are welcome.</p>\n<p>\n  <a class="main-action" href="https://example.com/book">Book a ticket</a>\n  <a class="other-action" href="https://example.com/share">Share</a>\n</p>\n',
        css: 'body {\n  font-family: system-ui, sans-serif;\n  color: rgb(31, 41, 55);\n}\n\nh1 {\n  font-size: 36px;\n  font-weight: bold;\n}\n\n.when {\n  font-size: 22px;\n  font-weight: bold;\n}\n\n.details {\n  font-size: 16px;\n  font-weight: normal;\n  color: rgb(75, 85, 99);\n}\n\n/* Room around the words of each link. Leave this rule as it is. */\na {\n  display: inline-block;\n  padding: 8px 16px;\n  border-radius: 8px;\n}\n\n.main-action {\n  color: white;\n  background-color: rgb(29, 78, 216);\n  font-weight: bold;\n}\n\n.other-action {\n  color: rgb(29, 78, 216);\n  font-weight: normal;\n}\n',
      },
      tests: [
        { id: 'title', description: 'First: the title is 36px, the biggest text on the page', render: { check: 'style', selector: 'h1', property: 'font-size', equals: '36px' } },
        { id: 'when-size', description: 'Second: the date is 22px', render: { check: 'style', selector: '.when', property: 'font-size', equals: '22px' } },
        { id: 'when-bold', description: 'The date is still bold', render: { check: 'style', selector: '.when', property: 'font-weight', equals: '700' } },
        { id: 'details-size', description: 'The details are 16px', render: { check: 'style', selector: '.details', property: 'font-size', equals: '16px' } },
        { id: 'details-weight', description: 'The details are not bold', render: { check: 'style', selector: '.details', property: 'font-weight', equals: '400' } },
        { id: 'details-colour', description: 'The details are grey, so they step back', render: { check: 'style', selector: '.details', property: 'color', equals: 'rgb(75, 85, 99)' } },
        { id: 'main-fill', description: 'The main action has the blue background', render: { check: 'style', selector: '.main-action', property: 'background-color', equals: 'rgb(29, 78, 216)' } },
        { id: 'main-text', description: 'The words of the main action are white', render: { check: 'style', selector: '.main-action', property: 'color', equals: 'rgb(255, 255, 255)' } },
        { id: 'other-weight', description: 'The other action is not bold', render: { check: 'style', selector: '.other-action', property: 'font-weight', equals: '400' } },
        { id: 'other-plain', description: 'The other action has no background, so only one button is filled', render: { check: 'style', selector: '.other-action', property: 'background-color', equals: 'rgba(0, 0, 0, 0)' } },
        { id: 'css-only', description: 'You only changed styles.css: the HTML has no style attributes or style elements', assert: '$t.count("[style], style") === 0 && $t.count("h1") === 1 && $t.count(".when") === 1 && $t.count(".details") === 1' },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'hierarchy-check',
      title: 'What Do They See First?',
      brief: 'Decide what stands out on each page, and how to fix it.',
      difficulty: 2,
      xp: 110,
      passThreshold: 0.8,
      hints: ['A thing stands out when it is different from what is around it.', 'Ask what the person came to do. That comes first.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'All three lines are black, on a white page. Which one do people most likely see first?',
          code: '.name  { font-size: 16px; font-weight: normal; }\n.price { font-size: 32px; font-weight: bold; }\n.stock { font-size: 14px; font-weight: normal; }',
          codeLanguage: 'css',
          options: [
            { id: 'a', text: 'The name, because its rule comes first', feedback: 'The order of the rules in the CSS file does not change what people notice.' },
            { id: 'b', text: 'The price' },
            { id: 'c', text: 'The stock line', feedback: 'It is the smallest text, and it is not bold. It steps back.' },
          ],
          correct: ['b'],
          explanation: 'The price is twice the size of the name, and bold too. Size and weight work together here.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'A page has a bold title, bold paragraphs and five bold links. The team says the title does not stand out. What should you try first?',
          options: [
            { id: 'a', text: 'Remove the bold from the paragraphs and links' },
            { id: 'b', text: 'Make the title red and underlined as well', feedback: 'That adds more noise. The real problem is that everything around the title is bold.' },
            { id: 'c', text: 'Add the word "Important" to the title', feedback: 'People will still scan past it, because it looks like everything else.' },
          ],
          correct: ['a'],
          explanation: 'Making the rest quieter lets the title stand out, and the page becomes calmer too.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'A screen has three actions: "Save", "Print" and "Close". Most people come to save. How should they look?',
          options: [
            { id: 'a', text: 'All three filled with the same strong blue', feedback: 'Then none of them stands out, and people must read all three.' },
            { id: 'b', text: 'Each one filled with a different bright colour', feedback: 'Three bright colours compete with each other. There is still no first.' },
            { id: 'c', text: '"Save" filled with colour, and the other two plain' },
          ],
          correct: ['c'],
          explanation: 'One main action gets the strong style. The others stay easy to find, but quiet.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept',
          prompt: 'What does the squint test tell you?',
          options: [
            { id: 'a', text: 'Whether the spelling is right', feedback: 'You cannot read the words while you squint. That is the point of it.' },
            { id: 'b', text: 'What stands out before anyone reads a word' },
            { id: 'c', text: 'Whether people like the colours', feedback: 'It says nothing about taste. It shows what is easy to notice.' },
          ],
          correct: ['b'],
          explanation: 'When the words blur, only size, weight, colour and place are left. That is your visual hierarchy.',
        },
        {
          id: 'q5', type: 'choice', style: 'code-reading',
          prompt: 'The team wants the heading to be clearly more important than the text. What is wrong with this CSS?',
          code: 'h2 { font-size: 17px; font-weight: normal; }\np  { font-size: 16px; font-weight: normal; }',
          codeLanguage: 'css',
          options: [
            { id: 'a', text: 'The difference is too small to notice' },
            { id: 'b', text: 'A heading should always be smaller than the text', feedback: 'It is the other way round: a heading names the text below, so it should stand out.' },
            { id: 'c', text: 'Nothing, because 17 is more than 16', feedback: 'It is true for the browser, but people will not see a step of one pixel.' },
          ],
          correct: ['a'],
          explanation: 'Make each level clearly different. Bold and 22px would show at once that this is a heading.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'You need a small, quiet heading for a section. What is the best way to make it?',
          options: [
            { id: 'a', text: 'Use a `<p>` and make it bold', feedback: 'It looks like a heading, but the HTML says it is just a paragraph.' },
            { id: 'b', text: 'Leave the heading out', feedback: 'People who scan the page need it to find the section.' },
            { id: 'c', text: 'Use `<h2>`, and set its size in CSS' },
          ],
          correct: ['c'],
          explanation: 'The tag says what the text is. The CSS says how it looks. Keep those two jobs apart.',
        },
      ],
    },
  ],
  masteryRequires: ['concert-hierarchy', 'hierarchy-check'],
};

/* ================================================================== */
/* ui.spacing                                                           */
/* ================================================================== */

const spacing: Lesson = {
  estimatedMinutes: 35,
  objectives: [
    { id: 'o1', text: 'Use space to show which things belong together and which do not.' },
    { id: 'o2', text: 'Keep the space inside a group smaller than the space between groups.' },
    { id: 'o3', text: 'Choose every space from a short spacing scale instead of guessing.' },
    { id: 'o4', text: 'Line things up on a shared edge, and spot when something is slightly out of line.' },
  ],
  newTerms: [
    { term: 'white space', plain: 'Empty space on a page, whatever its colour. It separates things and gives the eyes a rest.' },
    { term: 'proximity', plain: 'How close things are to each other. People see things that are close together as one group.' },
    { term: 'spacing scale', plain: 'A short list of sizes, such as 4, 8, 16, 24 and 32 pixels, used for every space on a site.', concept: 'spacing-scale' },
    { term: 'alignment', plain: 'Lining things up along the same edge, or along the same middle line.' },
    { term: 'shared edge', plain: 'An invisible straight line that several things start from, such as the left side of a list.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Space on a page is like people at a party',
      intro: 'You walk into a room full of strangers. Nobody wears a sign, yet you can see at once who came with whom.',
      pairs: [
        { icon: '👥', everyday: 'Three people standing close together', idea: '[[proximity|Proximity]]: things that are close look like one group' },
        { icon: '↔', everyday: 'The empty floor between two groups', idea: '[[white space|White space]]: it shows where one group ends' },
        { icon: '🧍', everyday: 'Someone standing halfway between two groups', idea: 'A heading that floats: does it belong to the text above or below?' },
        { icon: '📏', everyday: 'People lined up neatly for a photo', idea: '[[alignment|Alignment]]: a straight edge makes a page look calm' },
        { icon: '🚇', everyday: 'A packed train, with everyone squeezed together', idea: 'No space at all: you cannot tell who belongs with whom' },
      ],
      limits: 'People at a party can move closer when you look puzzled. A page stays as you made it, so the space has to be right from the start.',
    },
    {
      kind: 'text',
      heading: 'Close means "together"',
      body: 'People group things by [[proximity]], without thinking about it. Two lines that almost touch look like one thing. Two lines far apart look like two things.\n\nThis gives you the most useful rule in this lesson: **the space inside a group should be smaller than the space between groups.**\n\nSo a heading sits close to the text it names, and further from the text above it. A label sits close to its own box, and further from the next one.',
    },
    {
      kind: 'preview',
      heading: 'Who does this phone number belong to?',
      intro: 'Two people, six lines of text. Only the space changes between the versions.',
      html: '<div class="person">\n  <h3>Ana Costa</h3>\n  <p>Front desk</p>\n  <p>555 0101</p>\n</div>\n<div class="person">\n  <h3>Ben Okoro</h3>\n  <p>Repairs</p>\n  <p>555 0102</p>\n</div>',
      css: 'body { font-family: system-ui, sans-serif; margin: 12px 16px; color: #1f2937; }\nh3, p { font-size: 16px; line-height: 20px; }',
      variants: [
        { label: 'Equal space', css: 'h3, p { margin: 0 0 14px; }', note: 'Every gap is 14px. You have to read the words to find out where one person ends.' },
        { label: 'Wrong groups', css: 'h3 { margin: 0 0 24px; }\np { margin: 0 0 4px; }', note: 'Worse: the name "Ben Okoro" now sits right under Ana\'s phone number, far from his own details.' },
        { label: 'Clear groups', css: 'h3, p { margin: 0 0 4px; }\n.person { margin-bottom: 24px; }', note: 'There is 4px inside each group, and 24px between them. You see two people before you read a word.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Choose from a scale',
      body: 'Is 13px better than 14px? Nobody can tell, and you can waste an hour on it. Worse, a page with 13px here and 15px there looks untidy, even if people cannot say why.\n\nSo decide once. A [[spacing scale]] is a short list of sizes, and every space comes from it. A common one is **4, 8, 16, 24 and 32 pixels**.\n\nThis list is a habit, not a law. Other teams use other numbers. What matters is that the list is short, and that each step is easy to tell from the next.',
    },
    {
      kind: 'code',
      heading: 'One scale, used everywhere',
      language: 'css',
      code: '.list {\n  display: flex;\n  flex-direction: column;\n  gap: 24px;          /* between cards: the biggest space */\n}\n\n.card {\n  padding: 16px;      /* between the card\'s edge and its text */\n}\n\n.card h2 {\n  margin: 0 0 8px;    /* between a heading and its text */\n}\n\n.card p {\n  margin: 0 0 4px;    /* between lines that belong together */\n}',
      caption: 'Read the numbers from the bottom up: 4, 8, 16, 24. The closer two things belong together, the smaller the space between them. A margin with three numbers, such as `0 0 8px`, means: top, then left and right, then bottom.',
    },
    {
      kind: 'pipeline',
      heading: 'Spacing a card from the inside out',
      intro: 'Start with the things that belong together most, then work outwards.',
      stages: [
        { name: 'No space', detail: 'All the margins and padding are 0. The words touch the edges, and nothing is grouped.', view: '┌──────────────────┐\n│Yoga              │\n│Monday, 6pm       │\n│Room 2            │\n├──────────────────┤\n│Boxing            │\n└──────────────────┘' },
        { name: '4px: close lines', detail: 'The time and the room belong together, so they get the smallest space.', view: 'Yoga\nMonday, 6pm\n  ↕ 4px\nRoom 2' },
        { name: '8px: the heading', detail: 'The heading names the lines below it. It sits near them, with a little more space.', view: 'Yoga\n  ↕ 8px\nMonday, 6pm\n  ↕ 4px\nRoom 2' },
        { name: '16px: the edge', detail: 'Padding keeps the text away from the edge of the card, by the same amount on every side.', view: '┌──────────────────┐\n│                  │ ↕ 16px\n│  Yoga            │\n│  Monday, 6pm     │\n│  Room 2          │\n│                  │ ↕ 16px\n└──────────────────┘' },
        { name: '24px: between cards', detail: 'The next card is a different thing, so it gets the biggest space of all.', view: '┌──────────────────┐\n│  Yoga  …         │\n└──────────────────┘\n        ↕ 24px\n┌──────────────────┐\n│  Boxing  …       │\n└──────────────────┘' },
      ],
    },
    {
      kind: 'text',
      heading: 'Line things up',
      body: 'Good [[alignment]] gives your eyes a straight line to follow. When every line starts at the same [[shared edge]], people can run down it quickly.\n\nUse as few edges as you can. Text that starts on the left is easiest to follow, because each new line begins in the same place. Centred text is fine for a short title. It is hard work for a list or a long paragraph.\n\nIn CSS, `text-align` chooses this: `left`, `center` or `right`. A `margin-left` on one line only would push it off the shared edge.\n\nBeware of "almost". Something 3px out of line looks like an accident. Line it up exactly, or move it clearly away.',
    },
    {
      kind: 'preview',
      heading: 'Follow the edge',
      intro: 'Look down the left side of each version, and count how many different edges you see.',
      html: '<div class="card">\n  <h3>Pick up your parcel</h3>\n  <p class="a">Bring the card we left at your door.</p>\n  <p class="b">Bring something with your name on it.</p>\n  <a href="https://example.com/map">Find the shop</a>\n</div>',
      css: 'body { font-family: system-ui, sans-serif; margin: 12px 16px; color: #1f2937; }\n.card { max-width: 340px; padding: 16px; background: #f3f4f6; border-radius: 12px; }\nh3, p { margin: 0 0 8px; }\na { display: inline-block; padding: 8px 16px; background: #1d4ed8; color: white; border-radius: 8px; text-decoration: none; }',
      variants: [
        { label: 'Four edges', css: 'h3 { text-align: center; }\n.a { margin-left: 7px; }\n.b { text-align: right; }\na { margin-left: 60px; }', note: 'Every part starts somewhere else. Your eyes have to look for each new line.' },
        { label: 'All centred', css: '.card { text-align: center; }', note: 'This is tidier, but the left edge is still ragged. It works for a few short lines, not for more.' },
        { label: 'One edge', css: '', note: 'The heading, the text and the button all start at the same line. It looks calm, and it is quick to read.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Start with too much space',
      body: 'Beginners nearly always use too little space. Try giving things more room than feels right, then take some away. Empty space is not wasted: it is what makes the groups easy to see.',
    },
    {
      kind: 'summary',
      points: [
        'People see things that are close together as one group.',
        'Keep the space inside a group smaller than the space between groups.',
        'Pick every space from a short scale, such as 4, 8, 16, 24 and 32 pixels.',
        'Line things up on as few edges as possible. For lists and paragraphs, start each line on the left.',
        'Something almost in line looks like a mistake. Line it up exactly.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Putting the same space above and below a heading.', why: 'The heading floats halfway. People cannot see whether it belongs to the text above or below.', fix: 'Use less space below the heading than above it, such as 8px below and 24px above.' },
    { mistake: 'Drawing a border around everything to separate it.', why: 'Many lines make a page busy, and each one asks for attention.', fix: 'Try more space first. Add a line or a background only if the groups are still unclear.' },
    { mistake: 'Adjusting each space by eye until it looks right.', why: 'You end up with 11px, 13px and 15px on one page. It looks untidy, and nobody knows which number to copy.', fix: 'Choose the nearest size on your scale, and move on.' },
  ],
  realWorld: [
    'On a restaurant menu, each price sits next to its dish, and there is a clear gap before the next part of the meal.',
    'The buttons on a TV remote are grouped by space: numbers in one block, sound and channels in another.',
    'Many design teams use sizes that divide by 4 or 8, so that every page they make fits together.',
  ],
  activities: [
    {
      kind: 'page',
      id: 'class-cards-spacing',
      title: 'Tidy the Class Cards',
      brief: 'These cards have random spaces and three different edges. Follow the five steps in styles.css, using only sizes from the scale 4, 8, 16, 24 and 32.',
      difficulty: 3,
      xp: 150,
      hints: [
        'Step 1 changes the `gap` in `.classes`. Step 2 needs only one number: `padding: 16px;`.',
        'For step 3, keep the heading\'s other margins at 0 and change only the bottom one: `margin: 0 0 8px;`.',
        'For steps 4 and 5, change both `center` and `right` to `left`, then remove the odd `margin-left` from `.time`, or set it to 0.',
      ],
      starter: {
        html: '<div class="classes">\n  <div class="card">\n    <h2>Yoga</h2>\n    <p class="time">Monday, 6pm</p>\n    <p class="place">Room 2, first floor</p>\n  </div>\n  <div class="card">\n    <h2>Boxing</h2>\n    <p class="time">Thursday, 7pm</p>\n    <p class="place">Main hall</p>\n  </div>\n</div>\n',
        css: 'body {\n  font-family: system-ui, sans-serif;\n}\n\n/* 1. The cards are different things.\n      Put 24px between them. */\n.classes {\n  display: flex;\n  flex-direction: column;\n  gap: 5px;\n  width: 320px;\n}\n\n/* 2. Give the text the same room on every side: 16px. */\n.card {\n  padding: 3px 19px 11px 7px;\n  background: rgb(243, 244, 246);\n  border-radius: 12px;\n}\n\n/* 3. The heading belongs to the lines below it.\n      Leave only 8px under it.\n   4. Start the heading on the left edge. */\n.card h2 {\n  margin: 0 0 22px;\n  font-size: 20px;\n  text-align: center;\n}\n\n/* 5. Start both lines on the same left edge as the heading. */\n.time {\n  margin: 0 0 4px;\n  margin-left: 9px;\n}\n\n.place {\n  margin: 0;\n  text-align: right;\n}\n',
      },
      solution: {
        html: '<div class="classes">\n  <div class="card">\n    <h2>Yoga</h2>\n    <p class="time">Monday, 6pm</p>\n    <p class="place">Room 2, first floor</p>\n  </div>\n  <div class="card">\n    <h2>Boxing</h2>\n    <p class="time">Thursday, 7pm</p>\n    <p class="place">Main hall</p>\n  </div>\n</div>\n',
        css: 'body {\n  font-family: system-ui, sans-serif;\n}\n\n.classes {\n  display: flex;\n  flex-direction: column;\n  gap: 24px;\n  width: 320px;\n}\n\n.card {\n  padding: 16px;\n  background: rgb(243, 244, 246);\n  border-radius: 12px;\n}\n\n.card h2 {\n  margin: 0 0 8px;\n  font-size: 20px;\n  text-align: left;\n}\n\n.time {\n  margin: 0 0 4px;\n}\n\n.place {\n  margin: 0;\n  text-align: left;\n}\n',
      },
      tests: [
        { id: 'gap', description: 'There is 24px between the cards', render: { check: 'style', selector: '.classes', property: 'row-gap', equals: '24px' } },
        { id: 'pad-top', description: 'The heading sits 16px from the top and left of its card', render: { check: 'offset', selector: '.card h2', within: '.card', top: 16, left: 16 } },
        { id: 'pad-bottom', description: 'The last line sits 16px from the bottom and right of its card', render: { check: 'offset', selector: '.place', within: '.card', right: 16, bottom: 16 } },
        { id: 'heading-gap', description: 'There is 8px under each heading', render: { check: 'style', selector: '.card h2', property: 'margin-bottom', equals: '8px', all: true } },
        { id: 'line-gap', description: 'There is still 4px between the time and the place', render: { check: 'style', selector: '.time', property: 'margin-bottom', equals: '4px', all: true } },
        { id: 'heading-left', description: 'The headings have text-align: left', render: { check: 'style', selector: '.card h2', property: 'text-align', equals: 'left', all: true } },
        { id: 'place-left', description: 'The places have text-align: left', render: { check: 'style', selector: '.place', property: 'text-align', equals: 'left', all: true } },
        { id: 'edge', description: 'The time starts on the same left edge as the heading', render: { check: 'relation', selector: '.time', relation: 'same-column', other: '.card h2', tolerance: 0.5 } },
        { id: 'css-only', description: 'You only changed styles.css: the HTML has no style attributes or style elements', assert: '$t.count("[style], style") === 0 && $t.count(".card") === 2 && $t.count(".time") === 2 && $t.count(".place") === 2' },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'spacing-check',
      title: 'Together or Apart?',
      brief: 'Use space and edges to fix each page.',
      difficulty: 2,
      xp: 110,
      passThreshold: 0.8,
      hints: ['Less space means "these belong together".', 'Compare the space inside a group with the space around it.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'A page has several sections, each with a heading and a paragraph. What is wrong with this spacing?',
          code: 'h2 { margin: 8px 0 32px; }\np  { margin: 0; }',
          codeLanguage: 'css',
          options: [
            { id: 'a', text: 'Each heading looks like part of the section above it' },
            { id: 'b', text: 'The numbers are not on a common scale', feedback: '8 and 32 are both on the usual scale. The problem is where they are used.' },
            { id: 'c', text: 'Paragraphs must always have a margin', feedback: 'There is no such rule. The heading\'s margins are the problem.' },
          ],
          correct: ['a'],
          explanation: 'There is 8px above the heading and 32px below it. Swap the two, and each heading joins the text it names.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'On a form, each label sits exactly halfway between two boxes. People type their name in the wrong one. What is the best fix?',
          options: [
            { id: 'a', text: 'Make the labels bold', feedback: 'Bold labels are easier to see, but they still float between two boxes.' },
            { id: 'b', text: 'Move each label close to its own box, with more space before the next one' },
            { id: 'c', text: 'Add a note that says "labels are above the boxes"', feedback: 'If the page needs a note like this, the spacing is not doing its job.' },
          ],
          correct: ['b'],
          explanation: 'Space inside a pair should be smaller than space between pairs. Then nobody has to guess.',
        },
        {
          id: 'q3', type: 'choice', style: 'concept',
          prompt: 'Why do teams use a spacing scale?',
          options: [
            { id: 'a', text: 'Browsers can only draw sizes that divide by 4', feedback: 'Browsers will happily draw 13px. The scale is for people.' },
            { id: 'b', text: 'It makes pages load faster', feedback: 'The numbers you choose make no difference to loading.' },
            { id: 'c', text: 'Pages look consistent, and nobody has to argue about 13px or 14px' },
          ],
          correct: ['c'],
          explanation: 'A short list makes each choice quick, and makes every page look like part of the same site.',
        },
        {
          id: 'q4', type: 'choice', style: 'code-reading',
          prompt: 'The spacing scale is 4, 8, 16, 24 and 32. Which rule should be changed to fit it?',
          code: '.menu   { gap: 16px; }\n.card   { padding: 24px; }\n.notice { padding: 13px; }',
          codeLanguage: 'css',
          options: [
            { id: 'a', text: '.menu', feedback: '16 is on the scale.' },
            { id: 'b', text: '.card', feedback: '24 is on the scale.' },
            { id: 'c', text: '.notice' },
          ],
          correct: ['c'],
          explanation: '13 is not on the scale. The nearest size is 16px, so use that.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'A page shows a list of twelve opening times. Which alignment is easiest to read down?',
          options: [
            { id: 'a', text: 'Every line starts at the same left edge' },
            { id: 'b', text: 'Every line is centred', feedback: 'Then each line starts in a different place, and your eyes must search for it.' },
            { id: 'c', text: 'Lines take turns: left, then right', feedback: 'Your eyes would have to jump across the page for every line.' },
          ],
          correct: ['a'],
          explanation: 'One shared edge lets your eyes run straight down the list.',
        },
      ],
    },
  ],
  masteryRequires: ['class-cards-spacing', 'spacing-check'],
};

/* ================================================================== */
/* ui.typography                                                        */
/* ================================================================== */

const typography: Lesson = {
  estimatedMinutes: 35,
  objectives: [
    { id: 'o1', text: 'Choose a comfortable size for body text: 16px or more.' },
    { id: 'o2', text: 'Set the line height and the line length so that long text is easy to follow.' },
    { id: 'o3', text: 'Pick one or two fonts, and give the browser a backup font.' },
    { id: 'o4', text: 'Build a small set of text sizes, and use it on every page.' },
  ],
  newTerms: [
    { term: 'typography', plain: 'Choosing how text looks, so that it is easy to read: its font, its size and the space around its lines.' },
    { term: 'font', plain: 'A set of letters drawn in one style, such as Arial or Georgia.' },
    { term: 'body text', plain: 'The normal text that people read for a while: paragraphs, not headings.' },
    { term: 'line height', plain: 'The distance from one line of text to the next. `line-height: 1.5` means one and a half times the text size.', concept: 'line-height' },
    { term: 'line length', plain: 'How many characters fit across one line of text, counting the spaces.', concept: 'line-height' },
    { term: 'serif', plain: 'A small stroke at the end of a letter\'s lines. Georgia has serifs. Arial has none, so it is called sans-serif.' },
    { term: 'backup font', plain: 'The next font in the list, used when the first one is not on the reader\'s computer.' },
    { term: 'type scale', plain: 'A short list of text sizes, such as 16, 20, 24 and 32 pixels, used for all the text on a site.' },
    { term: 'ch', plain: 'A CSS unit: the width of the digit 0 in the current font. Handy for setting how long a line may be.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Reading a page is like walking a path',
      intro: 'On a good path you look at the view, not at your feet. Good [[typography]] is the same: you notice the story, not the letters.',
      pairs: [
        { icon: '👣', everyday: 'Stepping stones big enough for your feet', idea: '[[body text|Body text]] of 16px or more' },
        { icon: '↕', everyday: 'Enough room between the stones', idea: '[[line height|Line height]]: space between the lines' },
        { icon: '🛑', everyday: 'A bench every so often, so you can rest', idea: '[[line length|Line length]]: short enough to find your way back' },
        { icon: '🥾', everyday: 'The same kind of path all the way', idea: 'One or two [[font|fonts]], used in the same way on every page' },
        { icon: '🚏', everyday: 'Signs you can see from far away', idea: 'Headings that are clearly bigger than the text' },
      ],
      limits: 'Everyone on a path sees the same stones. On the web, readers can change the text size and the fonts, so your page must cope with that.',
    },
    {
      kind: 'text',
      heading: 'Start with the body text',
      body: 'Most of a page is [[body text]], so get that right first. Browsers show normal text at **16px** unless you change it. Treat that as the smallest size for paragraphs. For long articles, 18px or 20px is often more comfortable.\n\nSmaller text is fine for a short note, such as a date under a photo. Even there, try not to go below 12px or 13px.\n\nThese numbers are rules of thumb. Fonts differ, and so do eyes. When in doubt, go bigger.',
    },
    {
      kind: 'text',
      heading: 'Line height: room between lines',
      body: 'When lines are too close, your eyes slip onto the wrong one. When they are too far apart, the paragraph falls to pieces.\n\nFor body text, a [[line height]] of about **1.5** works well. In CSS you write `line-height: 1.5` with no unit. It means "one and a half times the text size", so it still works if the size changes.\n\nLarge headings need less, about 1.2. Their lines are short, and too much space makes them look like separate headings.',
    },
    {
      kind: 'text',
      heading: 'Line length: not too wide',
      body: 'At the end of a line, your eyes jump back to the start of the next one. If the line is very long, that jump is hard, and you may land on the wrong line.\n\nA good [[line length]] is about **45 to 75 characters**, counting the spaces. This is a well-known rule of thumb, not a law.\n\nIn CSS, `max-width` says how wide a box may become. On a small screen the box can be narrower, but it never grows wider than that.\n\nThe [[ch]] unit fits this job well. `max-width: 60ch` stops the text at about the width of 60 zeros. Most letters are a little narrower than a 0, so a line holds slightly more than 60 of them.',
    },
    {
      kind: 'preview',
      heading: 'One paragraph, four settings',
      intro: 'Read the paragraph in each version. Notice when your eyes have to work.',
      html: '<h2>The night train</h2>\n<p>The night train leaves at ten. By the time the last houses slide past, most people have pulled down the blinds. I never do. I like to watch the small stations go by, each with one lamp and nobody under it. Somewhere after midnight we cross the river, and the sound of the wheels changes. That is when I know we are halfway home.</p>',
      css: 'body { font-family: system-ui, sans-serif; margin: 12px 16px; color: #1f2937; }\nh2 { margin: 0 0 8px; line-height: 1.2; }\np { margin: 0; }',
      variants: [
        { label: 'Small and tight', css: 'p { font-size: 12px; line-height: 1.1; }', note: 'The text is tiny, the lines nearly touch, and they run right across the page. It is easy to lose your place.' },
        { label: 'Bigger', css: 'p { font-size: 17px; line-height: 1.1; }', note: 'The size is better, but the lines are still squeezed together.' },
        { label: 'Bigger, with room', css: 'p { font-size: 17px; line-height: 1.5; }', note: 'Now each line has space around it. On a wide screen the lines are still very long.' },
        { label: 'Comfortable', css: 'p { font-size: 17px; line-height: 1.5; max-width: 60ch; }', note: 'All three together: 17px text, a line height of 1.5, and lines that stop at 60ch.' },
        { label: 'Too narrow', css: 'p { font-size: 17px; line-height: 1.5; max-width: 18ch; }', note: 'You can go too far. With so few words on each line, your eyes jump back all the time.' },
      ],
    },
    {
      kind: 'code',
      heading: 'Comfortable text in CSS',
      language: 'css',
      code: '.story {\n  font-family: Georgia, serif;  /* first choice, then a backup */\n  font-size: 18px;              /* 16px or more */\n  line-height: 1.5;             /* no unit: 1.5 × the text size */\n  max-width: 60ch;              /* stop lines getting too long */\n}\n\n.story h1 {\n  font-size: 32px;\n  line-height: 1.2;             /* headings need less */\n}',
      caption: 'Four lines do most of the work. `max-width` lets the box shrink on a small screen, but never grow past 60ch.',
    },
    {
      kind: 'text',
      heading: 'Choosing fonts',
      body: 'Fonts come in a few big families. A [[serif]] font, such as Georgia, has small strokes at the ends of its letters. A sans-serif font, such as Arial, does not. Both are fine for reading on a screen.\n\nHandwriting and other fancy fonts are for a few large words, never for paragraphs.\n\n**Use one font, or two at most**: perhaps one for headings and one for text. End each list with a [[backup font]] that every computer has, such as `serif` or `sans-serif`. The name `system-ui` means "the font this computer uses for its own menus". It is a safe first choice.',
    },
    {
      kind: 'preview',
      heading: 'Fonts change the feeling, and the effort',
      intro: 'The words and the sizes are the same in each version.',
      html: '<h2>How to look after your plant</h2>\n<p>Water it once a week. Keep it near a window, but out of the hot sun. If the leaves turn yellow, give it less water.</p>',
      css: 'body { margin: 12px 16px; color: #1f2937; }\nh2 { font-size: 24px; line-height: 1.2; margin: 0 0 8px; }\np { font-size: 17px; line-height: 1.5; max-width: 60ch; margin: 0; }',
      variants: [
        { label: 'Fancy', css: 'body { font-family: "Segoe Script", "Brush Script MT", cursive; }', note: 'A handwriting font may suit a party invitation. In a paragraph, every word takes more effort.' },
        { label: 'ALL CAPITALS', css: 'body { font-family: system-ui, sans-serif; }\np { text-transform: uppercase; }', note: 'In capitals, all words become plain blocks of the same height. Long text in capitals is slow to read.' },
        { label: 'Sans-serif', css: 'body { font-family: system-ui, sans-serif; }', note: 'Plain and clear. This is the font your computer uses for its own menus.' },
        { label: 'Serif', css: 'body { font-family: Georgia, serif; }', note: 'A little more like a book. It is just as easy to read at this size.' },
      ],
    },
    {
      kind: 'pipeline',
      heading: 'Building a type scale',
      intro: 'A [[type scale]] is a short list of text sizes. Build one from the body text upwards.',
      stages: [
        { name: 'Body text', detail: 'Start with the size people read most. Everything else is measured against it.', view: '16px  body text' },
        { name: 'Page title', detail: 'Next, choose the biggest size. About twice the body text is a safe start.', view: '32px  page title\n16px  body text' },
        { name: 'In between', detail: 'Add one or two steps for smaller headings. Each step must look clearly different from the next.', view: '32px  page title\n24px  section heading\n20px  small heading\n16px  body text' },
        { name: 'Small print', detail: 'Add one smaller size, only for short notes such as dates and captions.', view: '32px  page title\n24px  section heading\n20px  small heading\n16px  body text\n14px  short notes' },
        { name: 'Use only these', detail: 'Need another size? Take the nearest one from the list. Five sizes are enough for most sites.', view: 'New box needs 19px?  → use 20px\nNew note needs 13px? → use 14px' },
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Left edge straight, right edge loose',
      body: 'Keep long text lined up on the left, for languages read from left to right. In CSS, that is `text-align: left`. Centred paragraphs make every line start in a new place. `text-align: justify` makes both edges straight, but it can leave ugly holes between the words.',
    },
    {
      kind: 'summary',
      points: [
        'Make body text 16px or bigger. When in doubt, go bigger.',
        'Use a line height of about 1.5 for paragraphs, and about 1.2 for large headings.',
        'Keep lines to about 45 to 75 characters. `max-width: 60ch` is a good start.',
        'Use one or two fonts, with a backup at the end of the list. Save fancy fonts for a few big words.',
        'Pick four or five text sizes once, and use only those.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Making the text small so that more fits on the screen.', why: 'People do not mind scrolling, but they do mind straining their eyes. Many will simply leave.', fix: 'Keep body text at 16px or more. If the page is too long, cut words, not the size.' },
    { mistake: 'Letting paragraphs run across the whole width of a big screen.', why: 'Lines of 150 characters or more are hard to follow. Eyes lose the start of the next line.', fix: 'Give the text a limit, such as `max-width: 60ch`.' },
    { mistake: 'Writing `line-height: 20px` for all text.', why: 'It is fixed. When a heading is 32px tall, its lines crash into each other.', fix: 'Use a number with no unit, such as `line-height: 1.5`. It grows with the text.' },
  ],
  realWorld: [
    'Open a printed novel and count the characters on one line. You will often find about 60 to 70, for the same reason as on a screen.',
    'Phones let people choose a larger text size in their settings, and many people do.',
    'News sites keep each story in a narrow column, even on a very wide screen.',
  ],
  activities: [
    {
      kind: 'page',
      id: 'readable-story',
      title: 'Make the Story Easy to Read',
      brief: 'This story is hard work: small letters in a fancy font, squeezed lines, and text right across the screen. Follow the six steps in styles.css to fix it.',
      difficulty: 2,
      xp: 140,
      hints: [
        'Steps 1 to 5 all belong in the `.story` rule. Change the values that are there, and add `max-width`.',
        'Write the line height with no unit: `line-height: 1.5;`. For the width, use `max-width: 60ch;`.',
        'For step 6, change the two values in `.story h1`: `font-size: 32px;` and `line-height: 1.2;`.',
      ],
      starter: {
        html: '<div class="story">\n  <h1>The Night Train</h1>\n  <p>The night train leaves at ten. By the time the last houses slide past, most people have pulled down the blinds. I never do. I like to watch the small stations go by, each with one lamp and nobody under it.</p>\n  <p>Somewhere after midnight we cross the river, and the sound of the wheels changes. That is when I know we are halfway home.</p>\n</div>\n',
        css: 'body {\n  color: rgb(31, 41, 55);\n}\n\n/* 1. Use a plain font: system-ui, with sans-serif as a backup.\n   2. Make the text 18px.\n   3. Set the line height to 1.5 (no unit).\n   4. Line the text up on the left.\n   5. Limit the width of the text to 60ch. */\n.story {\n  font-family: cursive;\n  font-size: 12px;\n  line-height: 1;\n  text-align: center;\n}\n\n/* 6. The heading: 32px, with a line height of 1.2. */\n.story h1 {\n  font-size: 14px;\n  line-height: 1;\n}\n',
      },
      solution: {
        html: '<div class="story">\n  <h1>The Night Train</h1>\n  <p>The night train leaves at ten. By the time the last houses slide past, most people have pulled down the blinds. I never do. I like to watch the small stations go by, each with one lamp and nobody under it.</p>\n  <p>Somewhere after midnight we cross the river, and the sound of the wheels changes. That is when I know we are halfway home.</p>\n</div>\n',
        css: 'body {\n  color: rgb(31, 41, 55);\n}\n\n.story {\n  font-family: system-ui, sans-serif;\n  font-size: 18px;\n  line-height: 1.5;\n  text-align: left;\n  max-width: 60ch;\n}\n\n.story h1 {\n  font-size: 32px;\n  line-height: 1.2;\n}\n',
      },
      tests: [
        { id: 'font', description: 'The story uses system-ui, with sans-serif as the backup', render: { check: 'style', selector: '.story p', property: 'font-family', equals: 'system-ui, sans-serif', all: true } },
        { id: 'size', description: 'The paragraphs are 18px', render: { check: 'style', selector: '.story p', property: 'font-size', equals: '18px', all: true } },
        { id: 'line', description: 'The lines are 27px apart: 1.5 × 18px', render: { check: 'style', selector: '.story p', property: 'line-height', equals: '27px', all: true } },
        { id: 'left', description: 'The text has text-align: left', render: { check: 'style', selector: '.story p', property: 'text-align', equals: 'left', all: true } },
        { id: 'width', description: 'On a 1200px screen, the text stops at a comfortable width', render: { check: 'size', selector: '.story', minWidth: 400, maxWidth: 760 }, viewport: 1200 },
        { id: 'phone', description: 'On a 360px phone, the text still fits on the screen', render: { check: 'size', selector: '.story', maxWidth: 360 }, viewport: 360 },
        { id: 'title-size', description: 'The heading is 32px', render: { check: 'style', selector: '.story h1', property: 'font-size', equals: '32px' } },
        { id: 'title-line', description: 'The heading has a line height of 1.2, which makes 38.4px', render: { check: 'style', selector: '.story h1', property: 'line-height', equals: '38.4px' } },
        { id: 'css-only', description: 'You only changed styles.css: the HTML has no style attributes or style elements', assert: '$t.count("[style], style") === 0 && $t.count(".story h1") === 1 && $t.count(".story p") === 2' },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'typography-check',
      title: 'Easy on the Eyes',
      brief: 'Find what makes each text hard to read, and choose the fix.',
      difficulty: 2,
      xp: 110,
      passThreshold: 0.8,
      hints: ['Check three things: text size, line height and line length.', 'A line height with no unit is multiplied by the text size.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'Readers of this article say they keep losing their place when they move to the next line. The screen is 1800px wide. What is the most likely cause?',
          code: '.article {\n  font-size: 18px;\n  line-height: 1.5;\n  width: 100%;\n}',
          codeLanguage: 'css',
          options: [
            { id: 'a', text: 'The text is too small', feedback: '18px is a comfortable size for body text.' },
            { id: 'b', text: 'The lines are too long' },
            { id: 'c', text: 'The lines are too close together', feedback: 'A line height of 1.5 gives enough room.' },
          ],
          correct: ['b'],
          explanation: 'The text runs across the whole screen, so each line is far longer than 75 characters. Add `max-width: 60ch`.',
        },
        {
          id: 'q2', type: 'fill', style: 'fill-gap',
          prompt: 'The text is 20px. How many pixels apart are its lines? Type only the number.',
          code: 'p {\n  font-size: 20px;\n  line-height: 1.5; /* = ____ px */\n}',
          codeLanguage: 'css',
          accept: ['30', '30px'],
          explanation: 'A line height with no unit is multiplied by the text size: 1.5 × 20 = 30.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'A wedding site uses a curly handwriting font everywhere. Guests say the travel details are hard to read. What is the best fix?',
          options: [
            { id: 'a', text: 'Keep it for the couple\'s names, and use a plain font for the rest' },
            { id: 'b', text: 'Make all the text bold', feedback: 'Bold curly letters are still curly letters. They may be even harder to read.' },
            { id: 'c', text: 'Add a third font for the details, and a fourth for the dates', feedback: 'Many fonts make a page look messy. One or two are enough.' },
          ],
          correct: ['a'],
          explanation: 'A fancy font works for a few large words. Text that people must read needs a plain font.',
        },
        {
          id: 'q4', type: 'choice', style: 'code-reading',
          prompt: 'What happens if the reader\'s computer does not have the font Lora?',
          code: 'p { font-family: Lora, Georgia, serif; }',
          codeLanguage: 'css',
          options: [
            { id: 'a', text: 'The text does not show at all', feedback: 'The browser always finds something. It moves on to the next name in the list.' },
            { id: 'b', text: 'The browser installs Lora', feedback: 'A name in font-family does not install anything.' },
            { id: 'c', text: 'The browser tries Georgia, and then any serif font' },
          ],
          correct: ['c'],
          explanation: 'The list is read from left to right. The browser uses the first font that it has.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'A site uses text in 14, 15, 16, 17, 18, 19 and 21 pixels. What is the best advice?',
          options: [
            { id: 'a', text: 'Choose four or five clearly different sizes, and use only those' },
            { id: 'b', text: 'Use 16px for everything, even the page title', feedback: 'Then the headings no longer stand out, and people cannot scan the page.' },
            { id: 'c', text: 'Add more sizes, so that every text can have its own', feedback: 'More sizes make it harder to see what matters most.' },
          ],
          correct: ['a'],
          explanation: 'A short type scale makes the levels easy to see, and every page looks like part of the same site.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept',
          prompt: 'Why is `line-height: 1.5` usually better than `line-height: 24px`?',
          options: [
            { id: 'a', text: 'It is shorter to type', feedback: 'It is, but that is not what helps the reader.' },
            { id: 'b', text: 'It still fits when the text size changes' },
            { id: 'c', text: 'Browsers do not understand 24px here', feedback: 'They do. It is allowed, but it stays 24px whatever the text size is.' },
          ],
          correct: ['b'],
          explanation: 'With 24px, a 32px heading would have lines that overlap. With 1.5, the space grows with the text.',
        },
      ],
    },
  ],
  masteryRequires: ['readable-story', 'typography-check'],
};

/* ================================================================== */
/* ui.colour                                                            */
/* ================================================================== */

const colour: Lesson = {
  estimatedMinutes: 40,
  objectives: [
    { id: 'o1', text: 'Build a small palette in which every colour has a job.' },
    { id: 'o2', text: 'Say what contrast ratio normal and large text need, and check a pair of colours.' },
    { id: 'o3', text: 'Never let colour be the only way to tell something.' },
    { id: 'o4', text: 'Fix faint text and unclear buttons by changing one colour.' },
  ],
  newTerms: [
    { term: 'palette', plain: 'The short list of colours that a site uses.' },
    { term: 'neutral', plain: 'A quiet colour, such as white, black or a grey. Most of a page is made of neutrals.' },
    { term: 'accent colour', plain: 'One strong colour, kept for the things people can press and the things they must notice.' },
    { term: 'contrast ratio', plain: 'A number from 1 to 21 that says how far apart in brightness two colours are. 21 is black on white.', concept: 'contrast-ratio' },
    { term: 'large text', plain: 'In the WCAG rules, text of at least 24px, or bold text of at least about 18.7px.' },
    { term: 'colour blindness', plain: 'Seeing some colours as almost the same. Mixing up red and green is the most common kind.' },
    { term: 'hex colour', plain: 'A colour written as # and six digits or letters, such as `#1d4ed8`. The pairs say how much red, green and blue.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A palette is like the paint in a train station',
      intro: 'A station has grey floors and white walls. So when you see one yellow sign, you look at it.',
      pairs: [
        { icon: '🧱', everyday: 'Grey floors and white walls', idea: '[[neutral|Neutrals]]: calm colours for most of the page' },
        { icon: '🟨', everyday: 'Yellow, used only on the signs', idea: 'An [[accent colour]]: one strong colour with one job' },
        { icon: '🔠', everyday: 'Black letters on the yellow, readable from far away', idea: '[[contrast ratio|Contrast ratio]]: text clearly darker or lighter than its background' },
        { icon: '🚻', everyday: 'Doors with a picture as well as a colour', idea: 'Never colour alone: add a word or a sign' },
        { icon: '🎪', everyday: 'A wall painted in twelve bright colours', idea: 'Too many colours: the signs disappear' },
      ],
      limits: 'A station has the same lamps every day. Your page is read on dim phones, on old screens and in bright sun, so its contrast needs some room to spare.',
    },
    {
      kind: 'text',
      heading: 'Give every colour a job',
      body: 'A [[palette]] is a short list of colours, and each one has a job. You do not need many:\n\n- **Neutrals** for text, backgrounds and lines: nearly black, a middle grey, a very light grey and white.\n- **One [[accent colour]]** for links and the main button.\n- **A few meaning colours**, such as red for problems and green for "all is well".\n\nWhen a colour has one job, people learn it quickly. If blue always means "you can press this", do not make a plain heading blue.',
    },
    {
      kind: 'preview',
      heading: 'Many colours, or a few?',
      intro: 'Find the thing you can press. How quickly can you see it in each version?',
      html: '<h2>Swimming classes</h2>\n<p class="day">Tuesday, 6pm</p>\n<p class="note">For beginners. Bring a towel.</p>\n<p><a href="https://example.com/book">Book a place</a></p>',
      css: 'body { font-family: system-ui, sans-serif; margin: 12px 16px; }\nh2, p { margin: 0 0 10px; }\na { display: inline-block; padding: 8px 16px; border-radius: 8px; font-weight: bold; text-decoration: none; color: white; }',
      variants: [
        { label: 'Six colours', css: 'body { background: #fef3c7; }\nh2 { color: #be185d; }\n.day { color: #6d28d9; }\n.note { color: #15803d; }\na { background: #c2410c; }', note: 'Everything is colourful, so colour tells you nothing. The button has to fight with the rest.' },
        { label: 'Neutrals and one accent', css: 'h2, .day { color: #1f2937; }\n.note { color: #4b5563; }\na { background: #1d4ed8; }', note: 'The page is dark grey on white, and blue has one job: "press here". You see the button at once.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Contrast you can measure',
      body: 'You already know that faint text is hard to read. You do not have to judge this by eye, because contrast can be measured.\n\nThe [[contrast ratio]] goes from 1 to 21. White on white is 1, and black on white is 21. The WCAG rules ask for:\n\n- at least **4.5 to 1** for normal text\n- at least **3 to 1** for [[large text]], which means 24px, or bold from about 18.7px\n- at least **3 to 1** for the parts you need to see to use a button or a field, such as its border\n\nThese are the lowest numbers allowed, not a target. More is easier to read.',
    },
    {
      kind: 'preview',
      heading: 'Greys on white, with their ratios',
      intro: 'All five lines have the same size. Each grey is written as a [[hex colour]], with its contrast ratio against white.',
      html: '<p class="g1">#bbbbbb is 1.92 to 1. Too faint for any text.</p>\n<p class="g2">#949494 is 3.03 to 1. Enough for large text only.</p>\n<p class="g3">#767676 is 4.54 to 1. It just passes for normal text.</p>\n<p class="g4">#595959 is 7 to 1. Comfortable to read.</p>\n<p class="g5">#222222 is 15.91 to 1. Very clear.</p>',
      css: 'body { font-family: system-ui, sans-serif; margin: 12px 16px; background: #ffffff; }\np { margin: 0 0 8px; font-size: 16px; }\n.g1 { color: #bbbbbb; }\n.g2 { color: #949494; }\n.g3 { color: #767676; }\n.g4 { color: #595959; }\n.g5 { color: #222222; }',
    },
    {
      kind: 'text',
      heading: 'It is about the pair',
      body: 'A colour is never "readable" on its own. What counts is the pair: the text and what is behind it.\n\nYellow is the classic trap. White text on the yellow `#facc15` has a ratio of only **1.53 to 1**. Dark grey `#1f2937` on the same yellow has **9.59 to 1**.\n\nYou do not need to do the maths. Your browser does it for you, and many free websites do it too.',
    },
    {
      kind: 'steps',
      heading: 'Let the browser measure it',
      steps: [
        { title: 'Inspect the text', detail: 'In Chrome or Edge, right-click some words on a page and choose **Inspect**.' },
        { title: 'Find the colour', detail: 'The Styles panel lists the rules for this text. Look for the line that starts with `color:`.' },
        { title: 'Open the colour picker', detail: 'Click the small coloured square beside the value.' },
        { title: 'Read the ratio', detail: 'The picker shows the words "Contrast ratio" and a number. A tick means that the pair passes.' },
      ],
    },
    {
      kind: 'preview',
      heading: 'Same yellow, different words',
      intro: 'Only the colour of the text changes. Try reading each one with your screen turned down.',
      html: '<p class="sign">Platform 4: next train in 3 minutes</p>',
      css: 'body { font-family: system-ui, sans-serif; margin: 12px 16px; }\n.sign { margin: 0; padding: 12px 16px; border-radius: 8px; background: #facc15; font-size: 18px; }',
      variants: [
        { label: 'White text', css: '.sign { color: #ffffff; }', note: '1.53 to 1. It fails for every text size.' },
        { label: 'Dark text', css: '.sign { color: #1f2937; }', note: '9.59 to 1. It passes easily, and the yellow is still just as bright.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Never colour alone',
      body: 'In northern Europe, about 1 man in 12 has some form of [[colour blindness]]. It is less common in some other places, and much rarer in women. For many of them, red and green look very alike. A screen reader does not mention colours at all.\n\nSo colour may help, but it must not be the only sign. Add a word, an icon or a different shape.\n\n- A field with a mistake gets a red border **and** a message.\n- A link inside a paragraph gets a colour **and** an underline.\n- A free seat is green **and** says "Free".',
    },
    {
      kind: 'preview',
      heading: 'What if you could not see the colours?',
      intro: 'Which class still has places? The middle and right buttons show the page in greys only.',
      html: '<ul>\n  <li>Beginners <span class="open">●<span class="word"> Places left</span></span></li>\n  <li>Improvers <span class="full">●<span class="word"> Full</span></span></li>\n  <li>Lengths <span class="open">●<span class="word"> Places left</span></span></li>\n</ul>',
      css: 'body { font-family: system-ui, sans-serif; margin: 12px 16px; background: #ffffff; color: #1f2937; }\nul { margin: 0; line-height: 1.8; }\n.open { color: #15803d; }\n.full { color: #b91c1c; }',
      variants: [
        { label: 'Colour only', css: '.word { display: none; }', note: 'Green and red dots. It seems clear, as long as you see both colours and know what they mean.' },
        { label: 'Colour only, in greys', css: '.word { display: none; }\nul { filter: grayscale(1); }', note: 'The dots now look almost the same. The page no longer tells you which class is full.' },
        { label: 'With words, in greys', css: 'ul { filter: grayscale(1); }', note: 'The words carry the message, so it survives without any colour. With colour, it is even quicker to see.' },
      ],
    },
    {
      kind: 'pipeline',
      heading: 'Choosing a palette',
      intro: 'Build the colours for the swimming page, one job at a time. Each ratio is measured against white.',
      stages: [
        { name: 'Text', detail: 'Start with the colour of most words. A very dark grey is a little softer than pure black.', view: '#1f2937  text          14.68 to 1  ✔' },
        { name: 'Quiet text', detail: 'Add a lighter grey for notes. It should step back, but still pass 4.5.', view: '#1f2937  text          14.68 to 1  ✔\n#4b5563  quiet text     7.56 to 1  ✔' },
        { name: 'Backgrounds', detail: 'White for the page and a very light grey for boxes. Check the quiet text on the grey box too.', view: '#ffffff  page\n#f3f4f6  boxes\n\n#4b5563 on #f3f4f6      6.87 to 1  ✔' },
        { name: 'Accent', detail: 'Choose one strong colour for links and the main button. White words on it must pass as well.', view: '#1d4ed8  accent         6.70 to 1  ✔' },
        { name: 'Meaning', detail: 'Add red and green only for messages, and always together with words.', view: '#b91c1c  "Class is full"      6.47 to 1  ✔\n#15803d  "You are booked"     5.02 to 1  ✔' },
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'How much of each?',
      body: 'A popular rule of thumb is 60, 30, 10. About 60% of the page is the main background, 30% a second quiet colour, and 10% the accent. Do not measure it. Just keep the strong colour rare.',
    },
    {
      kind: 'summary',
      points: [
        'Use a few colours, and give each one a job. Neutrals do most of the work.',
        'Keep one accent colour for the things people can press.',
        'Normal text needs a contrast ratio of at least 4.5 to 1. Large text needs at least 3 to 1.',
        'Contrast belongs to a pair of colours. Check each text colour on the background it really sits on.',
        'Never use colour alone. Add a word, an icon or a shape.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Using very light grey text because it looks elegant.', why: 'It may look fine on your bright new screen. In the sun, or with tired eyes, it disappears.', fix: 'Check the ratio. On white, `#767676` is about the lightest grey that passes for normal text.' },
    { mistake: 'Marking a wrong field only with a red border.', why: 'Some people cannot see that the border is red, and a screen reader will not say it.', fix: 'Add a message in words next to the field, such as "Enter your email address".' },
    { mistake: 'Using the accent colour for headings and decoration as well.', why: 'People learn that blue means "press me". Then they press a heading, and nothing happens.', fix: 'Keep headings in a dark neutral, and save the accent for links and buttons.' },
  ],
  realWorld: [
    'On an upright traffic light, red is at the top. Drivers who mix up red and green can go by its place.',
    'Maps of underground trains print the name of each line as well as its colour.',
    'Browsers show the contrast ratio in their colour picker, so developers can check it while they work.',
  ],
  activities: [
    {
      kind: 'page',
      id: 'pool-colours',
      title: 'Fix the Colours of the Pool Page',
      brief: 'The intro is too faint, the button is hard to read, and the dots mean nothing without colour. Fix three rules in styles.css, then add words in index.html.',
      difficulty: 3,
      xp: 150,
      hints: [
        'Steps 1 to 3 each change one colour. Copy the new colour exactly from the comment above the rule.',
        'For step 4, open index.html and type the word after the ●, inside the same `<span>`.',
        'The first status becomes `<span class="open">● Places left</span>`, and the second `<span class="full">● Full</span>`.',
      ],
      starter: {
        html: '<h1>Swimming classes</h1>\n<p class="intro">Choose a class and book your place.</p>\n\n<!-- 4. The dots tell people nothing without their colour.\n        After each green dot, add the words: Places left\n        After the red dot, add the word: Full -->\n<ul>\n  <li>Beginners <span class="open">●</span></li>\n  <li>Improvers <span class="full">●</span></li>\n  <li>Lengths <span class="open">●</span></li>\n</ul>\n\n<p><a class="book" href="https://example.com/book">Book a place</a></p>\n',
        css: 'body {\n  font-family: system-ui, sans-serif;\n  color: rgb(31, 41, 55);\n  background-color: white;\n}\n\n/* 1. A heading is not something you can press.\n      Use the dark text colour: rgb(31, 41, 55) */\nh1 {\n  color: rgb(29, 78, 216);\n}\n\n/* 2. This grey is only 2.32 to 1 on white.\n      Use a grey with 7.56 to 1: rgb(75, 85, 99) */\n.intro {\n  color: rgb(170, 170, 170);\n}\n\n.open {\n  color: rgb(21, 128, 61);\n}\n\n.full {\n  color: rgb(185, 28, 28);\n}\n\n/* 3. White on this yellow is only 1.53 to 1.\n      Use the accent as the background: rgb(29, 78, 216) */\n.book {\n  display: inline-block;\n  padding: 8px 16px;\n  border-radius: 8px;\n  color: white;\n  background-color: rgb(250, 204, 21);\n}\n',
      },
      solution: {
        html: '<h1>Swimming classes</h1>\n<p class="intro">Choose a class and book your place.</p>\n\n<ul>\n  <li>Beginners <span class="open">● Places left</span></li>\n  <li>Improvers <span class="full">● Full</span></li>\n  <li>Lengths <span class="open">● Places left</span></li>\n</ul>\n\n<p><a class="book" href="https://example.com/book">Book a place</a></p>\n',
        css: 'body {\n  font-family: system-ui, sans-serif;\n  color: rgb(31, 41, 55);\n  background-color: white;\n}\n\nh1 {\n  color: rgb(31, 41, 55);\n}\n\n.intro {\n  color: rgb(75, 85, 99);\n}\n\n.open {\n  color: rgb(21, 128, 61);\n}\n\n.full {\n  color: rgb(185, 28, 28);\n}\n\n.book {\n  display: inline-block;\n  padding: 8px 16px;\n  border-radius: 8px;\n  color: white;\n  background-color: rgb(29, 78, 216);\n}\n',
      },
      tests: [
        { id: 'heading', description: 'The heading uses the dark text colour, so blue only means "press here"', render: { check: 'style', selector: 'h1', property: 'color', equals: 'rgb(31, 41, 55)' } },
        { id: 'intro', description: 'The intro uses the darker grey, with a ratio of 7.56 to 1', render: { check: 'style', selector: '.intro', property: 'color', equals: 'rgb(75, 85, 99)' } },
        { id: 'book-back', description: 'The button has the blue accent as its background', render: { check: 'style', selector: '.book', property: 'background-color', equals: 'rgb(29, 78, 216)' } },
        { id: 'book-text', description: 'The words on the button are still white, now with a ratio of 6.7 to 1', render: { check: 'style', selector: '.book', property: 'color', equals: 'rgb(255, 255, 255)' } },
        check('open-word', 'Both green dots also say "Places left"', `${fail('$t.count(".open") !== 2', '"The page needs two spans with the class open. It has " + $t.count(".open") + "."')} $t.all(".open").forEach((e, i) => { ${fail('!/places left/i.test(e.textContent)', '"Green dot " + (i + 1) + " says only: " + e.textContent.trim()')} });`),
        check('full-word', 'The red dot also says "Full"', `${fail('$t.count(".full") !== 1', '"The page needs one span with the class full. It has " + $t.count(".full") + "."')} ${fail('!/full/i.test($t.text(".full"))', '"The red dot says only: " + $t.text(".full")')}`),
        { id: 'colours-stay', description: 'The green and red are still there to help', render: { check: 'style', selector: '.full', property: 'color', equals: 'rgb(185, 28, 28)' } },
        { id: 'no-inline', description: 'The HTML has no style attributes or style elements', assert: '$t.count("[style], style") === 0' },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'colour-check',
      title: 'Can Everyone Read It?',
      brief: 'Use the contrast numbers and the "never colour alone" rule to judge each page.',
      difficulty: 2,
      xp: 110,
      passThreshold: 0.8,
      hints: ['Normal text needs 4.5 to 1. Large text needs 3 to 1.', 'Imagine the page printed in black and white. What can you no longer tell?'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'This grey on white has a contrast ratio of 2.85 to 1. Is it good enough for this paragraph?',
          code: 'p {\n  font-size: 16px;\n  color: #999999;\n  background-color: #ffffff;\n}',
          codeLanguage: 'css',
          options: [
            { id: 'a', text: 'Yes, because it is above 1 to 1', feedback: '1 to 1 means the same colour twice. Text needs far more than that.' },
            { id: 'b', text: 'No, normal text needs at least 4.5 to 1' },
            { id: 'c', text: 'Yes, but only because it is grey', feedback: 'The rule is the same for every colour. Only the ratio counts.' },
          ],
          correct: ['b'],
          explanation: '16px is normal text, so it needs 4.5 to 1. At 2.85, it does not even pass for large text.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'A pair of colours has a ratio of 3.5 to 1. Where may you use it?',
          options: [
            { id: 'a', text: 'For a 32px heading' },
            { id: 'b', text: 'For 16px paragraphs', feedback: 'Normal text needs 4.5 to 1, so 3.5 is too low.' },
            { id: 'c', text: 'For small notes of 13px', feedback: 'Small text is the hardest to read. It needs at least 4.5 to 1.' },
          ],
          correct: ['a'],
          explanation: 'Text of 24px or more counts as large, and large text needs only 3 to 1.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'A map shows open shops in green and closed shops in red, with the same dot for both. What is the best fix?',
          options: [
            { id: 'a', text: 'Use a brighter red and a brighter green', feedback: 'People who mix up red and green will still mix them up.' },
            { id: 'b', text: 'Add a sentence at the top that explains the colours', feedback: 'It does not help someone who cannot tell the two dots apart.' },
            { id: 'c', text: 'Use a tick for open and a cross for closed, as well as the colours' },
          ],
          correct: ['c'],
          explanation: 'The shape now carries the message too, so it works without colour.',
        },
        {
          id: 'q4', type: 'choice', style: 'code-reading',
          prompt: 'White text on this yellow button has a ratio of 1.53 to 1. The team wants to keep the yellow. What should you change?',
          code: '.buy {\n  background-color: #facc15;\n  color: #ffffff;\n}',
          codeLanguage: 'css',
          options: [
            { id: 'a', text: 'Make the text dark, such as #1f2937' },
            { id: 'b', text: 'Make the text bold', feedback: 'Bold helps a little, but 1.53 is far below 3, even for large text.' },
            { id: 'c', text: 'Make the button wider', feedback: 'The size of the button does not change the contrast of its words.' },
          ],
          correct: ['a'],
          explanation: 'Dark grey on this yellow is 9.59 to 1. Contrast is about the pair, so changing one of the two is enough.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'On a site, blue is used for links, headings, prices and borders. People keep pressing the headings. Why?',
          options: [
            { id: 'a', text: 'The blue is too dark', feedback: 'A darker or lighter blue would cause the same problem.' },
            { id: 'b', text: 'Blue has too many jobs, so it no longer means "press here"' },
            { id: 'c', text: 'Headings should always be links', feedback: 'They do not have to be. They only need to look different from links.' },
          ],
          correct: ['b'],
          explanation: 'Keep the accent colour for things people can press, and use a dark neutral for headings and prices.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept',
          prompt: 'Your grey text passes on the white page. Now you put the same text inside a grey box. What should you do?',
          options: [
            { id: 'a', text: 'Nothing, because the text colour already passed', feedback: 'It passed on white. A darker background gives it a lower ratio.' },
            { id: 'b', text: 'Check the ratio again with the new background' },
            { id: 'c', text: 'Remove the box, because text in boxes always fails', feedback: 'It may well pass. You only need to check it.' },
          ],
          correct: ['b'],
          explanation: 'A ratio belongs to a pair of colours. When one of them changes, measure again.',
        },
      ],
    },
  ],
  masteryRequires: ['pool-colours', 'colour-check'],
};

export const uiLookLessons: Record<TopicId, Lesson> = {
  'ui.good-design': goodDesign,
  'ui.users': users,
  'ui.hierarchy': hierarchy,
  'ui.spacing': spacing,
  'ui.typography': typography,
  'ui.colour': colour,
};
