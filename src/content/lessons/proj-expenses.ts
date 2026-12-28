import type { Lesson, PageActivity, PageFiles } from '../types';
import { check, fail } from './proj-kit';

/**
 * Guided project 3: an expense tracker. The learner writes the form and the
 * whole script; only the CSS is ready-made. The categories and texts are their
 * own, so the checks read the form instead of expecting certain words.
 */

const CSS = `body { margin: 0; padding: 16px; background: #eef2f0; font-family: system-ui, sans-serif; color: #17301f; }
main { max-width: 520px; margin: 0 auto; padding: 20px; background: #ffffff; border-radius: 16px; }
h1 { margin: 0 0 12px; font-size: 26px; }
label { display: block; margin: 10px 0 4px; font-weight: 600; }
input, select { box-sizing: border-box; width: 100%; padding: 8px; font: inherit; border: 1px solid #5c7566; border-radius: 8px; }
button { padding: 8px 14px; font: inherit; color: #17301f; background: #ffffff; border: 1px solid #5c7566; border-radius: 8px; cursor: pointer; }
form button { margin-top: 14px; color: #ffffff; background: #1c6b3c; border-color: #1c6b3c; }
#problem { min-height: 1.5em; margin: 10px 0; color: #a11b1b; font-weight: 600; }
#total { font-size: 24px; }
ul { margin: 8px 0; padding: 0; list-style: none; }
#by-category { color: #40594a; }
#list li { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; justify-content: space-between; padding: 8px 0; border-top: 1px solid #cfdad3; }
`;

const html = (form: string) => `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>My expenses</title>
    <link rel="stylesheet" href="styles.css">
  </head>
  <body>
    <main>
      <h1>My expenses</h1>

      <form id="expense-form">
${form}      </form>

      <!-- Your script fills the rest, step by step. -->
      <p id="problem" role="alert"></p>
      <p>Total: <strong id="total"></strong></p>
      <ul id="by-category"></ul>

      <label for="show">Show</label>
      <select id="show">
        <option value="">Everything</option>
      </select>
      <ul id="list"></ul>
    </main>
  </body>
</html>
`;

const HTML_START = html(`        <!-- Step 1: three fields, each with a label, and a button.
             name="what"      what you paid for: a text
             name="amount"    a number with cents, and more than 0
             name="category"  a list with at least 3 choices of your own
             All three are required. The button says what it does. -->
`);

const HTML_DONE = html(`        <label for="what">What did you pay for?</label>
        <input type="text" id="what" name="what" required>

        <label for="amount">Amount</label>
        <input type="number" id="amount" name="amount" min="0.01" step="0.01" required>

        <label for="category">Category</label>
        <select id="category" name="category" required>
          <option value="Food">Food</option>
          <option value="Travel">Travel</option>
          <option value="Home">Home</option>
        </select>

        <button type="submit">Add expense</button>
`);

const JS1 = `// Step 1 happens in index.html. Your script starts in step 2.
`;

const JS2_START = `${JS1}
// Step 2: add an expense, and show the list.
// An expense is an object: { what: 'Bus ticket', amount: 280, category: 'Travel' }
// The amount is in cents, so 280 means 2.80.
const form = document.querySelector('#expense-form');
const list = document.querySelector('#list');
const expenses = [];

// Ready-made: money(280) gives '2.80'. toFixed(2) always writes two digits after the point.
function money(cents) {
  return (cents / 100).toFixed(2);
}

// Give back an expense with the answers from the form.
// Cut the spaces off the text. Turn the amount into whole cents with Math.round.
function readForm() {
}

// Empty the list on the page. Then add one li for each expense,
// with its text, its category and its amount.
function showExpenses() {
}

// When the form is sent: stay on the page, put the new expense into expenses,
// show the list, and empty the form.
`;

const JS2_DONE = `${JS1}
// Step 2: add an expense, and show the list.
// An expense is an object: { what: 'Bus ticket', amount: 280, category: 'Travel' }
// The amount is in cents, so 280 means 2.80.
const form = document.querySelector('#expense-form');
const list = document.querySelector('#list');
const expenses = [];

// Ready-made: money(280) gives '2.80'. toFixed(2) always writes two digits after the point.
function money(cents) {
  return (cents / 100).toFixed(2);
}

function readForm() {
  const answers = new FormData(form);
  return {
    what: answers.get('what').trim(),
    amount: Math.round(Number(answers.get('amount')) * 100),
    category: answers.get('category'),
  };
}

function showExpenses() {
  list.textContent = '';
  for (const expense of expenses) {
    const item = document.createElement('li');
    const text = document.createElement('span');
    text.textContent = expense.what + ' (' + expense.category + '): ' + money(expense.amount);
    item.append(text);
    list.append(item);
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  expenses.push(readForm());
  showExpenses();
  form.reset();
});
`;

const JS3_START = `${JS2_DONE}
// Step 3: refuse what makes no sense.
// Give back a helpful sentence when something is wrong, and '' when all is well.
//   The text is empty.
//   The amount is not a number above 0.
function problemWith(expense) {
}

// Then change your submit listener. If there is a problem, show it in #problem,
// add nothing, and leave the answers in the form. If not, empty #problem.
`;

const PROBLEM = `
// Step 3: refuse what makes no sense.
const problemText = document.querySelector('#problem');

function problemWith(expense) {
  if (expense.what === '') {
    return 'Write what you paid for, such as Bus ticket.';
  }
  if (!(expense.amount > 0)) {
    return 'Write an amount above 0, such as 2.80.';
  }
  return '';
}
`;

const JS3_DONE = `${JS2_DONE.replace(`  expenses.push(readForm());
  showExpenses();`, `  const expense = readForm();
  const problem = problemWith(expense);
  problemText.textContent = problem;
  if (problem !== '') {
    return;
  }
  expenses.push(expense);
  showExpenses();`)}${PROBLEM}`;

const JS4_START = `${JS3_DONE}
// Step 4: where does the money go?
// Give back the sum of all amounts in a list, in cents.
function totalOf(someExpenses) {
}

// Give back an object with one sum for each category that is used:
//   { Food: 1250, Travel: 280 }
function totalsByCategory(someExpenses) {
}

// Show the total in #total, and one li for each category in #by-category.
// Do this every time the list is shown.
`;

const TOTALS = `
// Step 4: where does the money go?
function totalOf(someExpenses) {
  let sum = 0;
  for (const expense of someExpenses) {
    sum += expense.amount;
  }
  return sum;
}

function totalsByCategory(someExpenses) {
  const totals = {};
  for (const expense of someExpenses) {
    const before = totals[expense.category] || 0;
    totals[expense.category] = before + expense.amount;
  }
  return totals;
}

function showTotals() {
  document.querySelector('#total').textContent = money(totalOf(expenses));
  const area = document.querySelector('#by-category');
  area.textContent = '';
  const totals = totalsByCategory(expenses);
  for (const category of Object.keys(totals)) {
    const item = document.createElement('li');
    item.textContent = category + ': ' + money(totals[category]);
    area.append(item);
  }
}

showTotals();
`;

const JS4_DONE = `${JS3_DONE.replace(`    list.append(item);
  }
}`, `    list.append(item);
  }
  showTotals();
}`)}${TOTALS}`;

const JS5_START = `${JS4_DONE}
// Step 5: find it, and delete it.
const show = document.querySelector('#show');

// Ready-made: #show gets the same choices as your form.
for (const option of form.elements.category.options) {
  if (option.value !== '') {
    show.append(option.cloneNode(true));
  }
}

// When somebody picks a category in #show, the list has only those expenses.
// The total still counts everything.

// Each expense gets a Delete button. For somebody who cannot see the page,
// the name of the button must also say what it deletes.
`;

const JS5_DONE = `${JS4_DONE.replace(`  for (const expense of expenses) {
    const item = document.createElement('li');
    const text = document.createElement('span');`, `  const wanted = expenses.filter((expense) => show.value === '' || expense.category === show.value);
  for (const expense of wanted) {
    const item = document.createElement('li');
    const text = document.createElement('span');`).replace(`    item.append(text);
`, `    item.append(text, deleteButton(expense));
`)}
// Step 5: find it, and delete it.
const show = document.querySelector('#show');

// Ready-made: #show gets the same choices as your form.
for (const option of form.elements.category.options) {
  if (option.value !== '') {
    show.append(option.cloneNode(true));
  }
}

show.addEventListener('change', showExpenses);

function deleteButton(expense) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = 'Delete';
  button.setAttribute('aria-label', 'Delete ' + expense.what);
  button.addEventListener('click', () => {
    expenses.splice(expenses.indexOf(expense), 1);
    showExpenses();
  });
  return button;
}
`;

const JS6_START = `${JS5_DONE}
// Step 6: still there tomorrow.
// Keep the list in localStorage, as text, under the name 'expenses'.
function saveExpenses() {
}

// Give back the saved list. Give back an empty list when nothing is saved,
// or when the saved text is broken.
function loadExpenses() {
}

// Save after every change. When the page opens, load the list and show it.
`;

const JS6_DONE = `${JS5_DONE.replace(`  expenses.push(expense);
  showExpenses();`, `  expenses.push(expense);
  saveExpenses();
  showExpenses();`).replace(`    expenses.splice(expenses.indexOf(expense), 1);
`, `    expenses.splice(expenses.indexOf(expense), 1);
    saveExpenses();
`)}
// Step 6: still there tomorrow.
function saveExpenses() {
  localStorage.setItem('expenses', JSON.stringify(expenses));
}

function loadExpenses() {
  try {
    const saved = JSON.parse(localStorage.getItem('expenses'));
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    return [];
  }
}

for (const expense of loadExpenses()) {
  expenses.push(expense);
}
showExpenses();
`;

const files = (page: string, js: string): PageFiles => ({ html: page, css: CSS, js });

function step(a: Pick<PageActivity, 'id' | 'title' | 'brief' | 'hints' | 'tests' | 'difficulty' | 'continues' | 'savedData'>, starter: PageFiles, solution: PageFiles): PageActivity {
  return { kind: 'page', xp: 80, solutionAfterAttempts: 4, locked: ['css'], ...a, starter, solution };
}
const jsStep = (a: Parameters<typeof step>[0], starter: string, solution: string) => step(a, files(HTML_DONE, starter), files(HTML_DONE, solution));

/** Code for the checks: fill in the form and send it, look at the list. The categories are the learner's own. */
const KIT = `
  const kinds = Array.from($t.q('[name="category"]').options).map((o) => o.value).filter((v) => v !== '');
  const send = (what, amount, kind) => { $t.type('[name="what"]', what); $t.type('[name="amount"]', amount); $t.choose('[name="category"]', kind || kinds[0]); $t.q('#expense-form').requestSubmit(); };
  const rows = () => Array.from($t.all('#list li')).map((li) => li.textContent.replace(/\\s+/g, ' ').trim());
  const row = (...parts) => Array.from($t.all('#list li')).find((li) => parts.every((p) => li.textContent.includes(p)));
`;
const uses = (id: string, description: string, body: string) => check(id, description, KIT + body);

const steps: PageActivity[] = [
  step({
    id: 'form',
    title: 'Step 1: The Form',
    brief: 'Write the form in index.html. The names of the fields must match the comment, because your script will ask for them.',
    difficulty: 2,
    hints: [
      'A label belongs to a field when its `for` is the same as the `id` of the field.',
      'A number field allows only whole numbers at first. `step="0.01"` allows cents, and `min="0.01"` refuses 0.',
      'Each choice is an option inside the select: `<option value="Food">Food</option>`.',
    ],
    tests: [
      check('fields', 'The form has the fields what, amount and category', `for (const name of ['what', 'amount', 'category']) ${fail("$t.count('#expense-form [name=\"' + name + '\"]') !== 1", "'The form needs exactly 1 field with name=\"' + name + '\"'")}`),
      check('labels', 'Each field has a label with words', `for (const name of ['what', 'amount', 'category']) { const f = $t.q('#expense-form [name="' + name + '"]'); ${fail("!f || !Array.from(f.labels || []).some((l) => l.textContent.trim())", "'The field ' + name + ' has no label'")} }`),
      check('number', 'The amount takes cents, and refuses 0', `const f = $t.q('[name="amount"]'); ${fail("f.type !== 'number'", "'The amount is not a number field'")} ${fail("!['0.01', '.01', 'any'].includes(f.step)", "'The amount does not allow cents yet'")} ${fail("!(Number(f.min) > 0)", "'The amount still allows 0'")}`),
      check('choices', 'There are at least 3 categories', `const f = $t.q('[name="category"]'); ${fail("!f.options", "'The category is not a select'")} const n = Array.from(f.options).filter((o) => o.value !== '').length; ${fail('n < 3', "'There are ' + n + ' of 3 choices'")}`),
      check('required', 'Nobody can forget a field', `for (const name of ['what', 'amount', 'category']) ${fail("!$t.q('[name=\"' + name + '\"]').required", "'The field ' + name + ' is not required'")}`),
      check('button', 'A button with clear words sends the form', `const b = Array.from($t.all('#expense-form button')).find((x) => x.type === 'submit'); ${fail("!b || !b.textContent.trim()", "'There is no button with words that sends the form'")} ${fail("/^(submit|send|ok)$/i.test(b.textContent.trim())", "'Say what happens, such as: Add expense'")}`),
    ],
  }, files(HTML_START, JS1), files(HTML_DONE, JS1)),

  jsStep({
    id: 'add',
    continues: 'form',
    title: 'Step 2: Add and Show',
    brief: 'Now the form does something. Keep all expenses in one list of objects, and draw the page from that list.',
    difficulty: 3,
    hints: [
      '`new FormData(form).get(\'what\')` gives you the answer of the field called what.',
      'Answers are always text. `Number(...)` turns the text into a number. Multiply by 100, then round.',
      'Use `document.createElement(\'li\')` and `textContent`. Then nobody can sneak HTML into your page.',
      'In the listener: `event.preventDefault()`, push, show, `form.reset()`.',
    ],
    tests: [
      uses('shows', 'A new expense appears in the list, with its text and amount', `const n = rows().length; send('Bus ticket', '2.80'); ${fail('rows().length !== n + 1', "'The list had ' + n + ' items, and now it has ' + rows().length")} ${fail("!row('Bus ticket', '2.80')", "'No item holds both Bus ticket and 2.80'")}`),
      uses('category', 'The item names its category', `send('Lamp', '12.00', kinds[1]); ${fail("!row('Lamp', kinds[1])", "'The item for the lamp does not say ' + kinds[1]")}`),
      uses('cents', 'Amounts are whole cents', `send('Book', '19.99'); const last = expenses.find((e) => e.what === 'Book'); ${fail('!last', "'The book is not in expenses, or its text is not called what'")} ${fail('last.amount !== 1999', "'19.99 should become 1999 cents, but it is ' + last.amount")}`),
      uses('both', 'Earlier expenses stay, and nothing appears twice', `const n = rows().length; send('Apple', '0.50'); send('Pear', '0.60'); ${fail('rows().length !== n + 2', "'After two new expenses, the list grew by ' + (rows().length - n)")} ${fail("!row('Apple') || !row('Pear')", "'One of the two is missing'")}`),
      uses('trim', 'Spaces around the text are cut off', `send('  Coffee  ', '3.10'); ${fail("!expenses.some((e) => e.what === 'Coffee')", "'The text was kept with its spaces'")}`),
      uses('text', 'A text with HTML in it is shown as it was typed', `send('<b>Tea</b>', '1.00'); ${fail("!row('<b>Tea</b>')", "'The text was used as HTML. Use textContent'")}`),
      uses('empty', 'The form is empty again, and the page stays open', `send('Soap', '1.20'); ${fail("$t.q('[name=\"what\"]').value !== ''", "'The old text is still in the form'")} ${fail("$t.notices.some((n) => n.kind === 'navigate')", "'The browser would leave the page. Use event.preventDefault()'")}`),
    ],
  }, JS2_START, JS2_DONE),

  jsStep({
    id: 'refuse',
    continues: 'add',
    title: 'Step 3: Refuse What Makes No Sense',
    brief: 'The browser refuses an empty field. But a text of three spaces gets through. Write the last check yourself, and say what to do.',
    difficulty: 3,
    hints: [
      '`readForm` has already cut the spaces off. So a text of only spaces is now `\'\'`.',
      '`!(expense.amount > 0)` is true for 0, for numbers below 0, and also for `NaN`.',
      'In the listener, call `readForm()` once and keep the result. Use `return` to stop early.',
    ],
    tests: [
      check('fine', 'A good expense has no problem', `const p = problemWith({ what: 'Bus', amount: 280, category: 'x' }); ${fail("p !== ''", "'For a good expense, problemWith should give back an empty text, but it gave ' + p")}`),
      check('no-text', 'An empty text is refused', `const p = problemWith({ what: '', amount: 280, category: 'x' }); ${fail("typeof p !== 'string' || p.length < 10", "'There is no helpful sentence for an empty text'")}`),
      check('no-amount', 'An amount of 0, below 0, or not a number is refused', `for (const amount of [0, -5, NaN]) { const p = problemWith({ what: 'Bus', amount: amount, category: 'x' }); ${fail("typeof p !== 'string' || p.length < 10", "'There is no helpful sentence for the amount ' + amount")} } ${fail("problemWith({ what: 'Bus', amount: 0 }) === problemWith({ what: '', amount: 5 })", "'Both problems have the same sentence. Say which field is wrong'")}`),
      uses('page', 'The page shows the problem, adds nothing, and keeps the answers', `const n = expenses.length; send('   ', '4.20'); ${fail('expenses.length !== n', "'A text of three spaces was added to the list'")} ${fail("!$t.text('#problem')", "'#problem is empty'")} ${fail("$t.q('[name=\"amount\"]').value !== '4.20'", "'The amount is gone. The person must type it again'")}`),
      uses('gone', 'After a good expense, the problem is gone', `send('   ', '4.20'); send('Bread', '4.20'); ${fail("!row('Bread')", "'The good expense was not added'")} ${fail("$t.text('#problem') !== ''", "'#problem still says: ' + $t.text('#problem')")}`),
    ],
  }, JS3_START, JS3_DONE),

  jsStep({
    id: 'totals',
    continues: 'refuse',
    title: 'Step 4: Where Does the Money Go?',
    brief: 'Add up everything, and add up each category. Two functions do the sums, and a third one shows them.',
    difficulty: 3,
    hints: [
      'A sum starts at 0, outside the loop.',
      'For a category that you see for the first time, `totals[expense.category]` is `undefined`. `|| 0` turns that into 0.',
      '`Object.keys(totals)` gives you the list of all category names.',
    ],
    tests: [
      check('sum', 'totalOf adds up all amounts', `const t = totalOf([{ amount: 10, category: 'a' }, { amount: 20, category: 'b' }, { amount: 5, category: 'a' }]); ${fail('t !== 35', "'10 + 20 + 5 should be 35, but it is ' + t")}`),
      check('none', 'The total of an empty list is 0', fail('totalOf([]) !== 0', "'For an empty list, totalOf gave back ' + totalOf([])")),
      check('groups', 'totalsByCategory has one sum for each category', `const t = totalsByCategory([{ amount: 10, category: 'a' }, { amount: 20, category: 'b' }, { amount: 5, category: 'a' }]); ${fail("!t || t.a !== 15 || t.b !== 20 || Object.keys(t).length !== 2", "'It should be a: 15 and b: 20, but it is ' + JSON.stringify(t)")}`),
      uses('total', 'The page shows the new total after each expense', `send('Bus', '2.80'); send('Tram', '3.10'); const want = money(expenses.reduce((sum, e) => sum + e.amount, 0)); ${fail("!$t.text('#total').includes(want)", "'#total should show ' + want + ', but it shows ' + $t.text('#total')")}`),
      uses('lines', 'The page shows one line for each category', `send('Soup', '5.50', kinds[0]); send('Lamp', '7.25', kinds[1]); const used = Array.from(new Set(expenses.map((e) => e.category))); ${fail("$t.count('#by-category li') !== used.length", "'There are ' + $t.count('#by-category li') + ' lines for ' + used.length + ' categories'")} for (const kind of used) { const sum = money(expenses.filter((e) => e.category === kind).reduce((s, e) => s + e.amount, 0)); ${fail("!Array.from($t.all('#by-category li')).some((li) => li.textContent.includes(kind) && li.textContent.includes(sum))", "'No line holds both ' + kind + ' and ' + sum")} }`),
    ],
  }, JS4_START, JS4_DONE),

  jsStep({
    id: 'find',
    continues: 'totals',
    title: 'Step 5: Find It, Delete It',
    brief: 'Let people see one category only, and remove an expense. Be careful: in a shortened list, the third row is not the third expense.',
    difficulty: 4,
    hints: [
      '`expenses.filter(...)` gives you a new, shorter list. Draw that one, and leave `expenses` as it is.',
      'Create the button inside the loop. Its listener then still knows which `expense` it belongs to.',
      '`expenses.indexOf(expense)` finds the position in the full list. `splice(position, 1)` removes one item there.',
    ],
    tests: [
      uses('filter', 'Picking a category shows only its expenses', `send('Rice', '1.10', kinds[0]); send('Train', '9.90', kinds[1]); $t.choose('#show', kinds[1]); const seen = [Boolean(row('Rice')), Boolean(row('Train'))]; $t.choose('#show', ''); ${fail("seen[0]", "'Rice is in ' + kinds[0] + ', but it is still there after picking ' + kinds[1]")} ${fail("!seen[1]", "'Train is in ' + kinds[1] + ', but it is not shown'")} ${fail("!row('Rice') || !row('Train')", "'Everything should show all expenses again'")}`),
      uses('all', 'The total still counts everything', `send('Milk', '1.30', kinds[0]); const before = $t.text('#total'); $t.choose('#show', kinds[1]); const now = $t.text('#total'); $t.choose('#show', ''); ${fail('before !== now', "'The total changed from ' + before + ' to ' + now")}`),
      uses('name', 'Each Delete button says what it deletes', `send('Honey', '4.40'); const b = row('Honey').querySelector('button'); ${fail('!b', "'The item has no button'")} const name = b.getAttribute('aria-label') || b.textContent; ${fail("!name.includes('Honey') || !/delete|remove/i.test(name)", "'The name of the button is: ' + name")}`),
      uses('right', 'Delete removes exactly that expense', `send('Pen', '1.00'); send('Pen', '2.00'); send('Pen', '3.00'); const n = expenses.length; $t.click(row('Pen', '2.00').querySelector('button')); ${fail('expenses.length !== n - 1', "'There were ' + n + ' expenses, and now there are ' + expenses.length")} ${fail("row('Pen', '2.00') || !row('Pen', '1.00') || !row('Pen', '3.00')", "'The wrong pen is gone'")}`),
      uses('in-filter', 'It removes the right one in a shortened list too', `send('Rug', '30.00', kinds[0]); send('Taxi', '15.00', kinds[1]); $t.choose('#show', kinds[1]); $t.click(row('Taxi', '15.00').querySelector('button')); $t.choose('#show', ''); ${fail("row('Taxi', '15.00')", "'The taxi is still there'")} ${fail("!row('Rug', '30.00')", "'The rug is gone, but the button belonged to the taxi'")}`),
    ],
  }, JS5_START, JS5_DONE),

  jsStep({
    id: 'keep',
    continues: 'find',
    savedData: { expenses: JSON.stringify([{ what: 'Soup from before', amount: 450, category: 'Food' }, { what: 'Bus from before', amount: 280, category: 'Travel' }]) },
    title: 'Step 6: Still There Tomorrow',
    brief: 'Save the list, so that it survives when the page closes. Try it: add something, then press Reload page above the preview.',
    difficulty: 4,
    hints: [
      '`JSON.stringify(expenses)` makes one text from the list. `JSON.parse(text)` makes a list from the text.',
      'Broken text makes `JSON.parse` stop with an error. Catch it, and give back `[]`.',
      '`expenses` is a const, so you cannot give it a new list. But you can push the saved items into it.',
      'There are two places where the list changes: adding and deleting.',
    ],
    tests: [
      uses('open', 'When the page opens, the saved expenses are there', `${fail("!row('Soup from before', '4.50') || !row('Bus from before', '2.80')", "'Two expenses were saved earlier, but the list does not show them'")} ${fail("!$t.text('#total').includes('7.30')", "'The total should be 7.30, but it is ' + $t.text('#total')")}`),
      uses('add', 'A new expense is saved', `send('Cheese', '6.00'); const saved = JSON.parse(localStorage.getItem('expenses')); ${fail("!Array.isArray(saved) || !saved.some((e) => e.what === 'Cheese' && e.amount === 600)", "'The cheese is not in the saved list'")} ${fail('saved.length !== expenses.length', "'Saved: ' + saved.length + ', on the page: ' + expenses.length")}`),
      uses('delete', 'A deleted expense does not come back', `send('Jam', '2.20'); $t.click(row('Jam').querySelector('button')); const saved = JSON.parse(localStorage.getItem('expenses')); ${fail("saved.some((e) => e.what === 'Jam')", "'The jam is still in the saved list'")}`),
      check('nothing', 'loadExpenses gives an empty list when nothing is saved', `const kept = localStorage.getItem('expenses'); localStorage.removeItem('expenses'); let out; try { out = loadExpenses(); } finally { if (kept !== null) localStorage.setItem('expenses', kept); } ${fail('!Array.isArray(out) || out.length !== 0', "'It gave back ' + JSON.stringify(out)")}`),
      check('broken', 'Broken text does not stop the page', `const kept = localStorage.getItem('expenses'); let out; try { localStorage.setItem('expenses', '[{"what": "So'); out = loadExpenses(); } finally { if (kept === null) localStorage.removeItem('expenses'); else localStorage.setItem('expenses', kept); } ${fail('!Array.isArray(out) || out.length !== 0', "'It gave back ' + JSON.stringify(out)")}`),
    ],
  }, JS6_START, JS6_DONE),
];

export const expenseTracker: Lesson = {
  estimatedMinutes: 180,
  objectives: [
    { id: 'o1', text: 'Build a form that people can fill in without trouble.' },
    { id: 'o2', text: 'Keep the data in one list, and draw the page from it.' },
    { id: 'o3', text: 'Store money in whole cents, and add it up by category.' },
    { id: 'o4', text: 'Refuse bad answers with a sentence that helps.' },
    { id: 'o5', text: 'Save data in the browser, and cope when it is missing or broken.' },
  ],
  newTerms: [
    { term: 'state', plain: 'Everything a program must remember right now. Here, it is the list of expenses.' },
    { term: 'alert role', plain: 'The attribute `role="alert"`. It marks an urgent message, so a screen reader says it right away.', concept: 'logging' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'One notebook, many windows',
      intro: 'A small shop writes every sale into one notebook. The board with today\'s total, the list for the owner and the pile per product all come from that notebook.',
      pairs: [
        { icon: '📓', everyday: 'The notebook', idea: 'The list `expenses`: the one place that is always right' },
        { icon: '📋', everyday: 'The board on the wall', idea: 'What the page shows' },
        { icon: '🧽', everyday: 'Wipe the board and write it again', idea: '`showExpenses` empties the list on the page and draws it anew' },
        { icon: '🔐', everyday: 'The notebook goes into the drawer at night', idea: 'Saving to localStorage' },
      ],
      limits: 'Writing a board again takes a person minutes. The browser does it before you notice.',
    },
    {
      kind: 'text',
      heading: 'What you will build',
      body: 'You build a page that answers one question: where did my money go? You type in what you paid. The page keeps the list, adds it up, and still knows it tomorrow.\n\nIn the quiz game, a ready-made script drew the page. **Now you write that part too.** Only the CSS is ready-made.',
    },
    {
      kind: 'text',
      heading: 'One place that is right',
      body: 'It is tempting to read the total from the page, add the new amount, and write it back. Then the page is your memory, and one small slip makes it wrong for ever.\n\nKeep the [[state]] in one list instead. Every change follows the same three steps:\n\n1. Change the list.\n2. Save the list.\n3. Draw the page again from the list.',
    },
    {
      kind: 'pipeline',
      heading: 'From a click to the page',
      intro: 'Somebody adds a bus ticket. Follow the data.',
      stages: [
        { name: 'The form', detail: 'Everything that comes out of a form is text.', view: 'what: "Bus ticket "\namount: "2.80"\ncategory: "Travel"' },
        { name: 'readForm', detail: 'The spaces go away, and the amount becomes whole cents.', view: 'what: Bus ticket\namount: 280\ncategory: Travel' },
        { name: 'problemWith', detail: 'It finds nothing wrong, so the expense may come in.', view: 'problem: none' },
        { name: 'The list', detail: 'The new expense goes to the end, and the list is saved.', view: 'before: 3 expenses\nafter:  4 expenses' },
        { name: 'showExpenses', detail: 'The page is drawn from the list. The totals follow by themselves.', view: 'Bus ticket (Travel): 2.80\n\nTotal: 21.30' },
      ],
    },
    {
      kind: 'trace',
      heading: 'Why cents?',
      intro: 'Computers store numbers with a point only roughly. Look at what happens to ten cents and twenty cents.',
      code: `const wrong = 0.1 + 0.2;
console.log(wrong);
const right = 10 + 20;
console.log((right / 100).toFixed(2));
console.log(19.99 * 100);
console.log(Math.round(19.99 * 100));`,
      steps: [
        { line: 1, say: 'Add 0.1 and 0.2, as if they were money.', vars: { wrong: '0.30000000000000004' } },
        { line: 2, say: 'A tiny bit too much. After many sums, it can become a whole cent.', vars: { wrong: '0.30000000000000004' }, out: '0.30000000000000004' },
        { line: 3, say: 'Now the same money in cents. Whole numbers are exact.', vars: { wrong: '0.30000000000000004', right: '30' } },
        { line: 4, say: 'Only for the eyes, we turn cents back into a number with a point.', vars: { wrong: '0.30000000000000004', right: '30' }, out: '0.30' },
        { line: 5, say: 'Careful on the way in: this is not 1999 either.', vars: { wrong: '0.30000000000000004', right: '30' }, out: '1998.9999999999998' },
        { line: 6, say: 'So round once, when the amount comes in.', vars: { wrong: '0.30000000000000004', right: '30' }, out: '1999' },
      ],
    },
    {
      kind: 'text',
      heading: 'Two checks at the door',
      body: 'The browser checks `required`, `min` and `step` for you. That is good for people, because the message stands next to the field.\n\nBut it does not know everything. Three spaces count as an answer. So your script checks again, and it has the last word.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Your page remembers here too',
      body: 'From step 6 on, the preview keeps what your page saves. Press **Reload page** to open it again, as if you came back tomorrow. **Reset** also clears what was saved.',
    },
    {
      kind: 'text',
      heading: 'When all six steps work',
      body: 'Copy the three files into a folder on your computer, and add this line before `</body>`: `<script src="script.js"></script>`. Then the tracker runs in your own browser, with your own data.\n\nIdeas that no check looks at:\n\n- Add a date field, and sort the list by it.\n- Set a limit for a category, and warn when it is reached.\n- Let people change an expense, not only delete it.\n- Add an undo for the last delete.\n\nThen add it to your portfolio page. Say what was hard, and how you solved it.',
    },
    {
      kind: 'summary',
      points: [
        'Keep the data in one list. The page only shows it.',
        'Every change follows the same way: change, save, draw.',
        'Money is stored in whole cents.',
        'A good message says which field is wrong and what to write.',
        'Saved data can be missing or broken. The page must open anyway.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Deleting by the row number on the page.', why: 'As soon as the list is filtered, row 3 is a different expense. The wrong one disappears.', fix: 'Let the button remember its expense, and look up its position in the full list.' },
    { mistake: 'Building the list with `innerHTML` and the typed text.', why: 'A text with a `<` in it breaks the page. Somebody could even bring in their own code.', fix: 'Create elements, and set `textContent`.' },
    { mistake: 'Emptying the form when something is wrong.', why: 'The person must type everything again because of one slip.', fix: 'Call `form.reset()` only after the expense was added.' },
  ],
  realWorld: [
    'Banks and shops store money as whole numbers of the smallest unit, for the reason you saw above.',
    'Most big websites are built on the idea you used here: change the data, then draw the page from it.',
    'This tracker sends nothing anywhere. The data stays in one browser, which is good for privacy. But it is gone when somebody clears the browser.',
  ],
  activities: [
    {
      kind: 'order',
      id: 'plan',
      title: 'What Happens First?',
      brief: 'Somebody presses "Add expense". Put the work of your script in the right order.',
      difficulty: 2,
      xp: 40,
      hints: ['You can only check answers that you have already read.', 'The page is drawn from the list, so the list must change first.'],
      items: [
        { id: 'stay', label: 'Tell the browser to stay on the page' },
        { id: 'read', label: 'Read the answers from the form' },
        { id: 'check', label: 'Look for a problem' },
        { id: 'push', label: 'Put the expense into the list' },
        { id: 'draw', label: 'Draw the page from the list' },
      ],
      orderingRules: [
        { before: 'stay', after: 'read', reason: 'If a later line stops with an error, the browser must already know that it should stay.' },
        { before: 'read', after: 'check', reason: 'There is nothing to check before you have the answers.' },
        { before: 'check', after: 'push', reason: 'A bad expense must never get into the list.' },
        { before: 'push', after: 'draw', reason: 'Drawn too early, the page would show the old list.' },
      ],
    },
    ...steps,
    {
      kind: 'quiz',
      id: 'look-back',
      title: 'Look Back at Your Tracker',
      brief: 'Five questions about how the parts work together.',
      difficulty: 3,
      xp: 90,
      hints: ['Ask each time: what is in the list, and what is on the page?', 'Try it in your last step.'],
      passThreshold: 0.8,
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario', prompt: 'You delete an expense. It disappears, but the total stays the same until you reload the page. What is missing?',
          options: [
            { id: 'a', text: 'The totals are not drawn again after a delete' },
            { id: 'b', text: 'The list was not saved', feedback: 'After reloading, the total is right. So the saved list is right too.' },
            { id: 'c', text: '`totalOf` adds up wrongly', feedback: 'Then the total would be wrong after reloading as well.' },
          ],
          correct: ['a'], explanation: 'The list is right, but one part of the page is old. If `showExpenses` always draws the totals too, this cannot happen.',
        },
        {
          id: 'q2', type: 'fill', style: 'predict-output', prompt: 'What does this print?',
          code: `const totals = {};
for (const e of [{ c: 'Food', a: 200 }, { c: 'Food', a: 50 }]) {
  totals[e.c] = (totals[e.c] || 0) + e.a;
}
console.log(totals.Food);`,
          accept: ['250'], explanation: 'The first time, there is no sum yet, so it starts at 0. Then 200 and 50 are added.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading', prompt: 'The list on the page is filtered. What does this delete?',
          code: `const rows = expenses.filter((e) => e.category === 'Travel');
rows.forEach((expense, i) => {
  addDeleteButton(() => expenses.splice(i, 1));
});`,
          options: [
            { id: 'a', text: 'The right expense', feedback: 'Compare: `i` counts in `rows`, but `splice` works on `expenses`.' },
            { id: 'b', text: 'Whatever stands at the same position in the full list' },
            { id: 'c', text: 'Nothing', feedback: 'It does remove one item. The question is which one.' },
          ],
          correct: ['b'], explanation: 'Position 0 in the short list may be position 7 in the full one. Look the expense up with `indexOf`.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept', prompt: 'Why does `loadExpenses` catch errors?',
          options: [
            { id: 'a', text: 'localStorage always throws an error the first time', feedback: 'The first time, it gives back `null`. That is not an error.' },
            { id: 'b', text: 'So that nobody notices mistakes in the code', feedback: 'Catching should never hide your own mistakes. Think about what is stored.' },
            { id: 'c', text: 'The saved text may be broken, and the page must open anyway' },
          ],
          correct: ['c'], explanation: 'Data that comes from outside your program can always be broken. Even your own data from yesterday counts as outside.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario', prompt: 'A friend types 12,50 with a comma, and the browser leaves the amount empty. Which message helps most?',
          options: [
            { id: 'a', text: '"Invalid input"', feedback: 'It does not say which field, or what to do.' },
            { id: 'b', text: '"Write the amount with a point, such as 12.50"' },
            { id: 'c', text: '"Error: amount is NaN"', feedback: 'That helps you, but not your friend.' },
          ],
          correct: ['b'], explanation: 'It names the field, and it shows a good answer that your friend can copy.',
        },
      ],
    },
  ],
  masteryRequires: [...steps.map((s) => s.id), 'look-back'],
};
