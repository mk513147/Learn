import type { Lesson, PageActivity, PageFiles, PageTest } from '../types';

/**
 * Guided project 1: a quiz game. The learner has finished Programming
 * Fundamentals, but knows nothing about HTML or the DOM. So they write the
 * rules of the game as functions, and the ready-made page.js draws it.
 *
 * Every step goes on from the learner's own code (`continues`): the starter of
 * a step is the solution of the step before plus a new part.
 */

const HTML = `<main class="card">
  <h1>Quiz Night</h1>
  <section id="quiz"></section>
  <section id="add"></section>
</main>
`;

const CSS = `body { margin: 0; padding: 24px; background: #1b1f3b; font-family: system-ui, sans-serif; color: #1b1f3b; }
.card { max-width: 480px; margin: 0 auto; padding: 24px; background: #ffffff; border-radius: 16px; }
h1 { margin: 0 0 16px; font-size: 26px; }
h2 { margin: 12px 0; font-size: 20px; }
.place { margin: 0; color: #565b7a; font-size: 14px; }
.message { margin: 0 0 12px; padding: 10px 12px; background: #e8ecff; border-radius: 8px; }
.problem { background: #ffe3e0; }
button { display: block; width: 100%; margin: 8px 0; padding: 12px; font: inherit; text-align: left; color: #1b1f3b; background: #f3f4fb; border: 2px solid #8a90b8; border-radius: 10px; cursor: pointer; }
button:hover, button:focus { border-color: #3442c4; }
button.main { text-align: center; color: #ffffff; background: #3442c4; border-color: #3442c4; }
#add form { margin-top: 24px; padding-top: 16px; border-top: 1px solid #c9cce0; }
label { display: block; margin: 8px 0; font-size: 14px; }
input, select { display: block; box-sizing: border-box; width: 100%; margin-top: 4px; padding: 8px; font: inherit; border: 1px solid #8a90b8; border-radius: 6px; }
`;

/** Draws whatever the learner has so far. A missing function never stops it. */
const PAGE = `/* ---- page.js: ready-made. It shows the game and calls your functions. ---- */
(function () {
  const quizArea = document.querySelector('#quiz');
  const addArea = document.querySelector('#add');
  const list = typeof questions !== 'undefined' && Array.isArray(questions) ? questions : [];
  let game = null;
  let place = 0; // which question we look at while there is no game yet
  let message = '';
  let isProblem = false;

  function make(tag, text, className) {
    const element = document.createElement(tag);
    if (text !== undefined) element.textContent = String(text);
    if (className) element.className = className;
    return element;
  }

  function button(text, className, whenClicked) {
    const b = make('button', text, className);
    b.type = 'button';
    b.addEventListener('click', () => { safely(whenClicked); show(); });
    return b;
  }

  /** Runs a piece of your code. If it stops with an error, the page says so. */
  function safely(work) {
    try {
      work();
    } catch (error) {
      message = 'Your code stopped with an error: ' + (error && error.message ? error.message : error);
      isProblem = true;
    }
  }

  function start() {
    game = null;
    message = '';
    isProblem = false;
    safely(() => {
      const made = typeof newGame === 'function' ? newGame() : null;
      if (made && Array.isArray(made.questions) && typeof answerQuestion === 'function') game = made;
    });
  }

  function questionCard(question, number, total, whenPicked) {
    if (!question || !Array.isArray(question.options)) {
      quizArea.append(make('p', 'Question ' + number + ' is not finished: it needs a text, options and an answer.', 'message problem'));
      return;
    }
    const score = game ? ' · Score ' + game.score : '';
    quizArea.append(make('p', 'Question ' + number + ' of ' + total + score, 'place'));
    quizArea.append(make('h2', question.text));
    question.options.forEach((option, i) => quizArea.append(button(option, 'option', () => whenPicked(i))));
  }

  function draw() {
    if (list.length === 0) {
      quizArea.append(make('p', 'There are no questions yet.'));
      return;
    }
    if (!game) {
      questionCard(list[place], place + 1, list.length, (choice) => {
        const right = typeof isRight === 'function' ? isRight(list[place], choice) : undefined;
        if (right === true) message = 'isRight says: true';
        else if (right === false) message = 'isRight says: false';
        else message = 'You picked an option. Soon, your code will say whether it is right.';
      });
      quizArea.append(button('Next question', 'main', () => { place = (place + 1) % list.length; message = ''; }));
      return;
    }
    const over = (typeof isOver === 'function' && isOver(game) === true) || game.position >= game.questions.length;
    if (over) {
      const text = typeof resultText === 'function' ? resultText(game) : undefined;
      quizArea.append(make('h2', typeof text === 'string' ? text : 'That was the last question.'));
      quizArea.append(button('Play again', 'main', start));
      return;
    }
    questionCard(game.questions[game.position], game.position + 1, game.questions.length, (choice) => {
      const text = answerQuestion(game, choice);
      message = typeof text === 'string' ? text : '';
    });
  }

  function show() {
    quizArea.innerHTML = '';
    const note = make('p', message, 'message' + (isProblem ? ' problem' : ''));
    note.setAttribute('role', 'status');
    if (message) quizArea.append(note);
    isProblem = false;
    try {
      draw();
    } catch (error) {
      quizArea.append(make('p', 'Your code stopped with an error: ' + (error && error.message ? error.message : error), 'message problem'));
    }
  }

  function field(form, label, input) {
    const l = make('label', label);
    l.append(input);
    form.append(l);
    return input;
  }

  function showForm() {
    const form = make('form');
    form.append(make('h2', 'Add a question'));
    const text = field(form, 'Question', make('input'));
    const options = [1, 2, 3].map((n) => field(form, 'Option ' + n, make('input')));
    const answer = field(form, 'Right option', make('select'));
    [1, 2, 3].forEach((n) => { const o = make('option', 'Option ' + n); o.value = String(n - 1); answer.append(o); });
    const send = make('button', 'Add it', 'main');
    send.type = 'submit';
    form.append(send);
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const question = { text: text.value, options: options.map((o) => o.value).filter((o) => o !== ''), answer: Number(answer.value) };
      try {
        const before = list.length;
        addQuestion(question);
        start(); // a new game, with the new question in it
        message = list.length > before ? 'Added. Your quiz now has ' + list.length + ' questions.' : 'addQuestion did not add anything yet.';
        [text, ...options].forEach((o) => { o.value = ''; });
      } catch (error) {
        message = 'Not added: ' + (error && error.message ? error.message : error);
        isProblem = true;
      }
      show();
    });
    addArea.append(form);
  }

  start();
  show();
  if (typeof addQuestion === 'function') showForm();
})();
`;

const STEP1_START = `// Step 1: your questions.
// Each question is an object with three parts:
//   text      the question itself
//   options   a list of possible answers
//   answer    the position of the right option (counting starts at 0)

const questions = [
  {
    text: 'Which planet is closest to the sun?',
    options: ['Venus', 'Mercury', 'Mars'],
    answer: 1,
  },
  // Write at least two more questions here.
];
`;

const STEP1_DONE = STEP1_START.replace('  // Write at least two more questions here.\n', `  {
    text: 'How many legs does a spider have?',
    options: ['Six', 'Eight', 'Ten'],
    answer: 1,
  },
  {
    text: 'What do bees make?',
    options: ['Honey', 'Milk', 'Silk'],
    answer: 0,
  },
`);

const STEP2_START = `${STEP1_DONE}
// Step 2: is this choice right?
//   question   one question from the list
//   choice     the position of the option that the player picked
// Give back true or false.
function isRight(question, choice) {
  // Write your code here.
}
`;

const STEP2_DONE = STEP2_START.replace('  // Write your code here.\n', '  return choice === question.answer;\n');

const STEP3_START = `${STEP2_DONE}
// Step 3: a game that remembers.
// Give back a new object with three parts:
//   questions: your list, position: 0, score: 0
function newGame() {
  // Write your code here.
}

// The player picked an option of the current question.
function answerQuestion(game, choice) {
  // 1. Get the current question: it stands at game.position in game.questions.
  // 2. If the choice is right, add 1 to game.score. The message is 'Right!'
  // 3. If it is wrong, the message names the right option:
  //    'Not quite. The answer is Mercury.'
  // 4. Add 1 to game.position, so the next question is up.
  // 5. Give back the message.
}
`;

const NEW_GAME = `function newGame() {
  return { questions: questions, position: 0, score: 0 };
}`;

const STEP3_DONE = STEP3_START.replace(`function newGame() {
  // Write your code here.
}`, NEW_GAME).replace(/ {2}\/\/ 1\. Get the current[\s\S]*?Give back the message\.\n/, `  const question = game.questions[game.position];
  let message = 'Not quite. The answer is ' + question.options[question.answer] + '.';
  if (isRight(question, choice)) {
    game.score = game.score + 1;
    message = 'Right!';
  }
  game.position = game.position + 1;
  return message;
`);

const STEP4_START = `${STEP3_DONE}
// Step 4: the end of the game.
// Give back true when every question was answered, and false before that.
function isOver(game) {
  // Write your code here.
}

// Give back a text such as 'You got 2 of 3. Nice work!'
// The second sentence is yours. Use a different one for:
//   everything right, at least half right, and less than half right.
function resultText(game) {
  // Write your code here.
}
`;

const STEP4_DONE = STEP4_START.replace(`function isOver(game) {
  // Write your code here.`, `function isOver(game) {
  return game.position >= game.questions.length;`).replace(`function resultText(game) {
  // Write your code here.
`, `function resultText(game) {
  const total = game.questions.length;
  const start = 'You got ' + game.score + ' of ' + total + '. ';
  if (game.score === total) {
    return start + 'Perfect!';
  }
  if (game.score >= total / 2) {
    return start + 'Nice work!';
  }
  return start + 'Try again, you will do better!';
`);

const STEP5_START = `${STEP4_DONE}
// Step 5: a new order in every game.
// Give back a new list with the same items in a random order.
// The list that comes in must stay as it is.
function shuffled(list) {
  // 1. Make a copy: list.slice()
  // 2. Go through the copy from the last position down to 1.
  // 3. For each position, pick a random position from 0 up to this one:
  //    Math.floor(Math.random() * (i + 1))
  // 4. Swap the two items.
  // 5. Give back the copy.
}

// Then go up to newGame and use shuffled(questions) there.
`;

const STEP5_DONE = STEP5_START.replace(/ {2}\/\/ 1\. Make a copy[\s\S]*?Give back the copy\.\n/, `  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const other = Math.floor(Math.random() * (i + 1));
    const kept = copy[i];
    copy[i] = copy[other];
    copy[other] = kept;
  }
  return copy;
`).replace('return { questions: questions,', 'return { questions: shuffled(questions),').replace('\n// Then go up to newGame and use shuffled(questions) there.\n', '');

const STEP6_START = `${STEP5_DONE}
// Step 6: let a friend add questions, but only good ones.
// Throw an Error with a helpful message when:
//   the text is empty
//   there are fewer than 2 options
//   there is no option at the position in answer
// If all is well, put the question at the end of the list.
function addQuestion(question) {
  // Write your code here.
}
`;

const STEP6_DONE = STEP6_START.replace(`function addQuestion(question) {
  // Write your code here.
`, `function addQuestion(question) {
  if (question.text.trim() === '') {
    throw new Error('Write the question first.');
  }
  if (question.options.length < 2) {
    throw new Error('A question needs at least 2 options.');
  }
  if (question.options[question.answer] === undefined) {
    throw new Error('The right answer must be one of the options.');
  }
  questions.push(question);
`);

const files = (js: string): PageFiles => ({ html: HTML, css: CSS, js });

/** A check with its own small program. It throws an Error that says what is wrong. */
const check = (id: string, description: string, body: string): PageTest => ({ id, description, assert: `(() => { ${body} return true; })()` });
const fail = (condition: string, message: string) => `if (${condition}) throw new Error(${message});`;

/** Questions for the checks, so that they do not depend on the learner's own. */
const SAMPLE = `const sample = [{ text: 'A?', options: ['x', 'y'], answer: 1 }, { text: 'B?', options: ['p', 'q', 'r'], answer: 0 }, { text: 'C?', options: ['m', 'n'], answer: 1 }];`;

function step(a: Pick<PageActivity, 'id' | 'title' | 'brief' | 'hints' | 'tests' | 'difficulty' | 'continues'>, starter: string, solution: string): PageActivity {
  return { kind: 'page', xp: 60, solutionAfterAttempts: 4, locked: ['html', 'css'], pageScript: PAGE, ...a, starter: files(starter), solution: files(solution) };
}

const steps: PageActivity[] = [
  step({
    id: 'questions',
    title: 'Step 1: Your Questions',
    brief: 'Write at least two more questions, about anything you like. The preview shows your quiz. Press Next question to see each one.',
    difficulty: 1,
    hints: [
      'Copy the whole first question, from the opening curly bracket to the comma after the closing one. Then change the words.',
      'The first option has position 0, the second has position 1, and so on.',
      'Does the script stop with an error? Look for a missing comma between two questions, or a missing quote.',
    ],
    tests: [
      check('three', 'The list has at least 3 questions', fail('questions.length < 3', "'Your list has ' + questions.length + ' of 3 questions'")),
      check('texts', 'Every question has a text', `questions.forEach((q, i) => { ${fail("typeof q.text !== 'string' || q.text.trim() === ''", "'Question ' + (i + 1) + ' has no text'")} });`),
      check('options', 'Every question has at least 2 options', `questions.forEach((q, i) => { ${fail('!Array.isArray(q.options) || q.options.length < 2', "'Question ' + (i + 1) + ' needs a list with at least 2 options'")} });`),
      check('answers', 'Every answer is the position of one of the options', `questions.forEach((q, i) => { ${fail("typeof q.answer !== 'number' || !q.options || q.options[q.answer] === undefined", "'Question ' + (i + 1) + ' has no option at position ' + q.answer + '. Counting starts at 0'")} });`),
    ],
  }, STEP1_START, STEP1_DONE),

  step({
    id: 'is-right',
    continues: 'questions',
    title: 'Step 2: Right or Wrong?',
    brief: 'Write the function that decides whether a choice is right. Run the checks, then click an option in the preview to see what your function says.',
    difficulty: 1,
    hints: [
      'The right position is already in the question: `question.answer`.',
      'Comparing two values with `===` gives `true` or `false`. You can give that back directly.',
    ],
    tests: [
      check('right', 'The right choice gives true', `${SAMPLE} ${fail('isRight(sample[0], 1) !== true', "'For the right option, isRight gave back ' + isRight(sample[0], 1)")}`),
      check('wrong', 'A wrong choice gives false', `${SAMPLE} ${fail('isRight(sample[0], 0) !== false', "'For a wrong option, isRight gave back ' + isRight(sample[0], 0)")}`),
      check('first', 'It also works when the first option is right', `${SAMPLE} ${fail('isRight(sample[1], 0) !== true || isRight(sample[1], 2) !== false', "'It goes wrong when the answer is at position 0'")}`),
    ],
  }, STEP2_START, STEP2_DONE),

  step({
    id: 'game',
    continues: 'is-right',
    title: 'Step 3: A Game That Remembers',
    brief: 'A game must know which question is up and how many points you have. Write `newGame` and `answerQuestion`. After that, you can play.',
    difficulty: 3,
    hints: [
      '`newGame` only gives back an object: `return { questions: questions, position: ..., score: ... };`',
      'The current question is `game.questions[game.position]`. Put it into a variable first.',
      'You already have a function that decides whether a choice is right. Call it inside an `if`.',
      'The right option of a question is `question.options[question.answer]`.',
    ],
    tests: [
      check('fresh', 'newGame starts at the first question with no points', `const g = newGame(); ${fail('!g || g.position !== 0 || g.score !== 0', "'newGame should give back an object with position 0 and score 0'")} ${fail('!Array.isArray(g.questions) || g.questions.length !== questions.length', "'The part called questions should hold your list'")}`),
      check('separate', 'Two games do not share their score', `const a = newGame(); const b = newGame(); a.score = 5; ${fail('b.score !== 0', "'Changing one game changed the other. Make a new object in every call'")}`),
      check('point', 'A right answer gives one point and says so', `${SAMPLE} const g = { questions: sample, position: 0, score: 0 }; const m = answerQuestion(g, 1); ${fail('g.score !== 1', "'After one right answer, the score is ' + g.score")} ${fail("!String(m).includes('Right')", "'The message should be Right!, but it is ' + m")}`),
      check('no-point', 'A wrong answer gives no point and names the right option', `${SAMPLE} const g = { questions: sample, position: 1, score: 1 }; const m = answerQuestion(g, 2); ${fail('g.score !== 1', "'A wrong answer changed the score to ' + g.score")} ${fail("!/is p\\b/.test(String(m))", "'The right option is p, but the message is: ' + m")}`),
      check('moves', 'After each answer, the next question is up', `${SAMPLE} const g = { questions: sample, position: 0, score: 0 }; answerQuestion(g, 1); answerQuestion(g, 1); ${fail('g.position !== 2', "'After two answers, the position is ' + g.position")}`),
    ],
  }, STEP3_START, STEP3_DONE),

  step({
    id: 'ending',
    continues: 'game',
    title: 'Step 4: The End of the Game',
    brief: 'Say when the game is over, and write a closing text that fits the score.',
    difficulty: 2,
    hints: [
      'With 3 questions, the positions are 0, 1 and 2. When the position is 3, everything was answered.',
      '`game.questions.length` tells you how many questions there are.',
      'Ask for the best result first: `if (game.score === total)`. Then ask for at least half. What is left is the rest.',
    ],
    tests: [
      check('not-over', 'The game is not over while a question is left', `${SAMPLE} ${fail('isOver({ questions: sample, position: 0, score: 0 }) !== false || isOver({ questions: sample, position: 2, score: 0 }) !== false', "'At the first and at the last question, isOver should give back false'")}`),
      check('over', 'The game is over after the last answer', `${SAMPLE} ${fail('isOver({ questions: sample, position: 3, score: 0 }) !== true', "'After 3 answers to 3 questions, isOver should give back true'")}`),
      check('numbers', 'The text holds the score and the number of questions', `${SAMPLE} const t = String(resultText({ questions: sample, position: 3, score: 2 })); ${fail("!t.includes('2 of 3')", "'For 2 points and 3 questions, the text should hold: 2 of 3. It is: ' + t")}`),
      check('different', 'Everything, at least half and less than half each get their own sentence', `${SAMPLE} const say = (score, list) => String(resultText({ questions: list, position: list.length, score: score })).replace(/\\d+ of \\d+/, ''); const all = say(3, sample); const some = say(2, sample); const few = say(1, sample); ${fail('all === some || some === few || all === few', "'Two of the three sentences are the same'")} const half = say(1, sample.slice(0, 2)); ${fail('half !== some', "'1 of 2 is exactly half. It should get the sentence for at least half'")}`),
    ],
  }, STEP4_START, STEP4_DONE),

  step({
    id: 'shuffle',
    continues: 'ending',
    title: 'Step 5: Shuffle the Questions',
    brief: 'A quiz with the same order every time gets boring. Write `shuffled`, then use it in `newGame`.',
    difficulty: 4,
    hints: [
      'The loop counts down: `for (let i = copy.length - 1; i > 0; i--)`.',
      'To swap two items, you need a third place. Put `copy[i]` into a variable, overwrite it, then put the kept value into the other position.',
      'Do not forget to give back `copy` after the loop.',
      'In `newGame`, change `questions: questions` to `questions: shuffled(questions)`.',
    ],
    tests: [
      check('same-items', 'The new list has the same items', `const out = shuffled([1, 2, 3, 4, 5]); ${fail("!Array.isArray(out) || out.slice().sort().join() !== '1,2,3,4,5'", "'From 1,2,3,4,5 it made ' + out")}`),
      check('original', 'The list that comes in is not changed', `const list = [1, 2, 3, 4, 5, 6, 7, 8]; for (let i = 0; i < 20; i++) shuffled(list); ${fail("list.join() !== '1,2,3,4,5,6,7,8'", "'The first list was changed. Work on a copy'")}`),
      check('fair', 'Each item can end up in each position', `const seen = {}; for (let i = 0; i < 600; i++) shuffled(['a', 'b', 'c']).forEach((x, at) => { seen[x + at] = true; }); ${fail('Object.keys(seen).length !== 9', "'In 600 tries, some items never reached some positions'")}`),
      check('empty', 'It copes with an empty list', fail('shuffled([]).length !== 0', "'An empty list should stay empty'")),
      check('used', 'Every new game has its own order', `const orders = {}; for (let i = 0; i < 200; i++) orders[newGame().questions.map((q) => questions.indexOf(q)).join()] = true; ${fail('Object.keys(orders).length < 2', "'200 new games all had the same order. Use shuffled in newGame'")} ${fail("orders['-1'] || newGame().questions.length !== questions.length", "'A new game should have all your questions'")}`),
    ],
  }, STEP5_START, STEP5_DONE),

  step({
    id: 'add-question',
    continues: 'shuffle',
    title: 'Step 6: Only Good Questions',
    brief: 'Now a friend can add questions in a form below the quiz. Write `addQuestion`. It refuses broken questions and says why. The page catches your error and shows its message.',
    difficulty: 3,
    hints: [
      'To refuse a question, write `throw new Error(\'...\')` inside an `if`.',
      'A text of only spaces is empty too. `question.text.trim()` cuts the spaces off.',
      'If there is no option at a position, `question.options[question.answer]` is `undefined`.',
      'Do all three checks first. Only then use `questions.push(question)`.',
    ],
    tests: [
      ...([
        ['no-text', 'A question without a text is refused', "{ text: '  ', options: ['x', 'y'], answer: 0 }", 'an empty text'],
        ['few-options', 'A question with only 1 option is refused', "{ text: 'A?', options: ['x'], answer: 0 }", 'only 1 option'],
        ['no-answer', 'A question without a right option is refused', "{ text: 'A?', options: ['x', 'y'], answer: 2 }", 'an answer at a position that does not exist'],
      ] as const).map(([id, description, question, what]) => check(id, description, `const before = questions.slice(); let error = null; try { addQuestion(${question}); } catch (e) { error = e; } const now = questions.length; questions.length = 0; before.forEach((q) => questions.push(q)); ${fail('!error', `'A question with ${what} was not refused'`)} ${fail('!(error instanceof Error) || !error.message', "'Throw an Error with a message, such as: throw new Error(...)'")} ${fail('error instanceof TypeError || error instanceof ReferenceError', "'Your code stopped by accident: ' + error.message")} ${fail('now !== before.length', "'The question was refused, but it is in the list'")}`)),
      check('good', 'A good question goes to the end of the list', `const q = { text: 'New?', options: ['x', 'y'], answer: 0 }; const before = questions.length; addQuestion(q); const last = questions[questions.length - 1]; const now = questions.length; if (last === q) questions.pop(); ${fail('last !== q || now !== before + 1', "'The new question is not at the end of the list'")}`),
    ],
  }, STEP6_START, STEP6_DONE),
];

export const quizGame: Lesson = {
  estimatedMinutes: 120,
  objectives: [
    { id: 'o1', text: 'Split a whole program into small steps, and build them in a good order.' },
    { id: 'o2', text: 'Describe a game with objects and lists.' },
    { id: 'o3', text: 'Write small functions that work together.' },
    { id: 'o4', text: 'Refuse bad data with a message that helps.' },
    { id: 'o5', text: 'Finish a program that other people can play.' },
  ],
  newTerms: [
    { term: 'project', plain: 'A whole program that you build in several steps.' },
    { term: 'state', plain: 'Everything a program must remember right now, such as the score.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Building a table',
      intro: 'You know how to saw, drill and sand. That is not a table yet. To build one, you need a plan, and you put the parts together one by one.',
      pairs: [
        { icon: '🔨', everyday: 'Sawing, drilling, sanding', idea: 'Lists, functions, loops: what you learned so far' },
        { icon: '📐', everyday: 'The plan on paper', idea: 'The steps of the [[project]]' },
        { icon: '✅', everyday: 'After each part, you check whether it wobbles', idea: 'After each step, you run the checks and play' },
        { icon: '🎨', everyday: 'At the end, you paint it in your colour', idea: 'Your own questions, texts and ideas' },
      ],
      limits: 'A hole in wood stays there. Code can be changed as often as you like, so try things out.',
    },
    {
      kind: 'text',
      heading: 'What you will build',
      body: 'You build a quiz game with your own questions. It keeps the score, says what was wrong, and shuffles the questions for every game. In the end, a friend can add questions too.\n\nIn the lessons, every exercise began with new code. Here it is different: **this is one program, and it grows.** Each step goes on with the code that you wrote in the step before.',
    },
    {
      kind: 'text',
      heading: 'Who does what',
      body: 'You write the rules of the game, as functions. A second file, `page.js`, is ready-made. It draws the buttons and calls your functions when somebody clicks.\n\nYou do not need to understand `page.js` yet. You will learn how pages work in a later module. Real teams share work like this too: one person writes the rules, and another person writes what people see.',
    },
    {
      kind: 'pipeline',
      heading: 'One click in your game',
      intro: 'Follow one click. The parts with your function names are yours.',
      stages: [
        { name: 'The player clicks', detail: 'The question is on the page. The player picks the second option.', view: 'What do bees make?\n\n[ Honey ]\n[ Milk ]   <- click\n[ Silk ]' },
        { name: 'page.js calls you', detail: 'It hands your function the game and the position of the option.', view: 'answerQuestion(game, 1)' },
        { name: 'You decide', detail: 'Your function asks `isRight`. The answer stands at position 0, so this choice is wrong.', view: 'isRight(question, 1)\n\nresult: false' },
        { name: 'You change the game', detail: 'There is no point this time. But the next question is up.', view: 'before: position 2, score 1\nafter:  position 3, score 1' },
        { name: 'page.js shows it', detail: 'It shows your message and looks at the game again.', view: 'Not quite. The answer is Honey.' },
      ],
    },
    {
      kind: 'text',
      heading: 'What must the game remember?',
      body: 'Ask this question at the start of every program. The answer is called its [[state]].\n\nA quiz must remember very little:\n\n- the questions;\n- which question is up;\n- how many points you have.\n\nWe put all of it into one object. Then every function gets the whole game, and nothing is hidden somewhere else.',
    },
    {
      kind: 'trace',
      heading: 'The state in motion',
      intro: 'A tiny game with two answers. Watch how the object changes.',
      code: `const game = { position: 0, score: 0 };

function answer(game, right) {
  if (right) {
    game.score = game.score + 1;
  }
  game.position = game.position + 1;
}

answer(game, true);
answer(game, false);
console.log(game.score + ' of ' + game.position);`,
      steps: [
        { line: 1, say: 'A new game. The first question is up, and there are no points.', vars: { 'game.position': '0', 'game.score': '0' } },
        { line: 10, say: 'The first answer is right.', vars: { 'game.position': '0', 'game.score': '0', right: 'true' } },
        { line: 5, say: 'So the score goes up.', vars: { 'game.position': '0', 'game.score': '1', right: 'true' } },
        { line: 7, say: 'The next question is up.', vars: { 'game.position': '1', 'game.score': '1', right: 'true' } },
        { line: 11, say: 'The second answer is wrong. The score line is skipped.', vars: { 'game.position': '1', 'game.score': '1', right: 'false' } },
        { line: 7, say: 'The position goes up all the same.', vars: { 'game.position': '2', 'game.score': '1', right: 'false' } },
        { line: 12, say: 'Both numbers together tell the result.', vars: { 'game.position': '2', 'game.score': '1' }, out: '1 of 2' },
      ],
    },
    {
      kind: 'steps',
      heading: 'How to work',
      steps: [
        { title: 'Read the whole step', detail: 'Look at the comments and at the names of the checks. Say in your own words what is missing.' },
        { title: 'Write a little, then run', detail: 'Two or three lines are enough. The console shows what you print with `console.log`.' },
        { title: 'Play your game', detail: 'Click through the preview. You often notice things there that no check tells you.' },
        { title: 'Stuck? Make it smaller', detail: 'Print one value and see whether it is what you expect. Then print the next one. The hints come after that.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Your code or ours',
      body: 'Each step starts with your own code. If something in it holds you back, press **Start from our code**. It gives you a working version of all earlier steps. You can go back to your own at any time.',
    },
    {
      kind: 'text',
      heading: 'When all six steps work',
      body: 'Then the game is yours. Open the last step again and change it. No check will tell you whether it is right, and that is the point.\n\n- Give each question a number of points, and add those up.\n- Say something special after three right answers in a row.\n- Add a part called `hint` to a question, and print it with `console.log`.\n- Shuffle the options too. Careful: the position of the right answer changes with them.\n\nThe last one is harder than it looks. Plan it on paper first.',
    },
    {
      kind: 'summary',
      points: [
        'A big program is a row of small steps. After each one, it still runs.',
        'Decide first what the program must remember.',
        'Small functions with clear names are easy to check and to join.',
        'Check data at the door, and say what is wrong with it.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Writing the whole game before running it once.', why: 'If ten new lines are wrong together, you cannot tell which one breaks the game.', fix: 'Run after every few lines. The last thing you changed is the first thing to look at.' },
    { mistake: 'Counting positions from 1.', why: 'The first item of a list is at position 0. With 1, every answer is off by one, and the last question is `undefined`.', fix: 'Say it aloud: "position 0 is the first one". Add 1 only in texts for people.' },
    { mistake: 'Shuffling the list of questions itself.', why: 'Other parts of the program use the same list. They all see the change.', fix: 'Make a copy with `slice()` and shuffle the copy.' },
  ],
  realWorld: [
    'Language apps, driving test trainers and TV shows run on the same idea: a list of questions and a small object that remembers the game.',
    'Developers build in slices like these, so there is something to show after every day of work.',
    'Keeping the rules apart from what people see lets a team change the look without breaking the game.',
  ],
  activities: [
    {
      kind: 'order',
      id: 'plan',
      title: 'Plan Before You Build',
      brief: 'Put the parts of the quiz in a good building order. After each part, you should have something that runs.',
      difficulty: 1,
      xp: 40,
      hints: ['Ask for each part: what must be there before I can try it out?', 'Nice extras come after the game can be played from start to end.'],
      items: [
        { id: 'data', label: 'Write a few questions as objects in a list' },
        { id: 'right', label: 'Decide whether one choice is right' },
        { id: 'game', label: 'Count points and move to the next question' },
        { id: 'end', label: 'Notice the end and show the result' },
        { id: 'extra', label: 'Shuffle the questions' },
      ],
      orderingRules: [
        { before: 'data', after: 'right', reason: 'Without a question, there is nothing you could compare a choice with.' },
        { before: 'right', after: 'game', reason: 'You can only count points when you know whether a choice is right.' },
        { before: 'game', after: 'end', reason: 'The game ends after the last question, so it must be able to move on first.' },
        { before: 'end', after: 'extra', reason: 'Shuffling is an extra. First make a game that works from start to end.' },
      ],
    },
    ...steps,
    {
      kind: 'quiz',
      id: 'look-back',
      title: 'Look Back at Your Game',
      brief: 'Five questions about the program you built, and why it is built this way.',
      difficulty: 2,
      xp: 80,
      hints: ['Open your last step next to this if you want to look something up.', 'Follow the code line by line with real numbers.'],
      passThreshold: 0.8,
      questions: [
        {
          id: 'q1', type: 'choice', style: 'concept', prompt: 'Why does `newGame` make a new object each time, and not use one object for ever?',
          options: [
            { id: 'a', text: 'So that every game starts with 0 points at the first question' },
            { id: 'b', text: 'Because an object cannot be changed', feedback: 'It can. `answerQuestion` changes the score and the position all the time.' },
            { id: 'c', text: 'Because it is faster', feedback: 'You would not notice a difference. Think about what the old object still remembers.' },
          ],
          correct: ['a'], explanation: 'The old object still holds the old score and position. A new one starts clean.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading', prompt: 'A quiz with 3 questions stops with an error after the last answer. What is wrong here?',
          code: `function isOver(game) {
  return game.position > game.questions.length;
}`,
          options: [
            { id: 'a', text: 'It must compare the score', feedback: 'The score says how many were right. The end has nothing to do with that.' },
            { id: 'b', text: 'After the last answer the position is 3, and 3 is not greater than 3' },
            { id: 'c', text: 'Lists have no `length`', feedback: 'They do. Here it is 3.' },
          ],
          correct: ['b'], explanation: 'The game goes on and looks for a question at position 3, but there is none. With `>=` it ends at the right moment.',
        },
        {
          id: 'q3', type: 'fill', style: 'predict-output', prompt: 'What does this print?',
          code: `const game = { position: 0, score: 0 };
const right = [true, false, true];
for (let i = 0; i < right.length; i++) {
  if (right[i]) {
    game.score = game.score + 1;
  }
  game.position = game.position + 1;
}
console.log(game.score + ' of ' + game.position);`,
          accept: ['2 of 3'], explanation: 'Two of the three answers are right, and the position goes up after every answer.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept', prompt: 'Why does `shuffled` begin with `list.slice()`?',
          options: [
            { id: 'a', text: 'It makes the list shorter', feedback: 'Without numbers in the brackets, `slice` copies the whole list.' },
            { id: 'b', text: 'It mixes the items', feedback: 'The copy has the same order. The loop does the mixing.' },
            { id: 'c', text: 'It makes a copy, so the list of your questions keeps its order' },
          ],
          correct: ['c'], explanation: 'Two names can point to the same list. Without a copy, a change through one is seen through the other.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario', prompt: 'A friend adds a question, and the page says only "Error". Your friend asks you for help. How do you improve `addQuestion`?',
          options: [
            { id: 'a', text: 'Accept every question, so there is no error', feedback: 'Then the broken question causes trouble later, in the middle of a game.' },
            { id: 'b', text: 'Throw an Error whose message says what to change' },
            { id: 'c', text: 'Print the problem with `console.log`', feedback: 'Your friend looks at the page. Nobody who plays sees the console.' },
          ],
          correct: ['b'], explanation: 'A good message says what is wrong and how to repair it. Then nobody has to ask you.',
        },
      ],
    },
  ],
  masteryRequires: [...steps.map((s) => s.id), 'look-back'],
};
