import type { Lesson, TopicId } from '../types';
import { check, fail } from './proj-kit';

/**
 * HTML, CSS & Frontend Fundamentals: fe.forms, fe.validation.
 *
 * Written for complete beginners (docs/product/content-style-guide.md).
 * `npm test` checks every string for forward references and long sentences,
 * and runs every page lab's script checks; `npm run check:page-labs` proves
 * each page lab in a real browser.
 */

/* ================================================================== */
/* fe.forms                                                             */
/* ================================================================== */

const forms: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Build a form from fields, labels and a submit button.' },
    { id: 'o2', text: 'Link every label to its field, so a click on the label picks the field.' },
    { id: 'o3', text: 'Give each field a name, and read the answers by name with FormData.' },
    { id: 'o4', text: 'Handle the submit event and keep the browser on the page with preventDefault.' },
  ],
  newTerms: [
    { term: 'form', plain: 'A part of the page that collects answers and sends them off. It is written `<form>` and holds the fields.' },
    { term: 'field', plain: 'One place to answer in a form: a text box, a tick box or a drop-down list. Most are `<input>` elements.' },
    { term: 'label', plain: 'The words that name a field, written `<label>`. A linked label can be clicked to pick its field, and is read aloud with it.' },
    { term: 'name attribute', plain: 'The name a field\'s answer is filed under when the form is sent, such as `name="email"`.' },
    { term: 'submit', plain: 'To send a form. Clicking its button, or pressing Enter in a text box, submits it.' },
    { term: 'submit event', plain: 'The event the browser fires at the form just before it is sent. Your listener can handle the answers there.' },
    { term: 'default action', plain: 'What the browser does by itself after an event. For a form, it sends the answers and loads a new page.' },
    { term: 'FormData', plain: 'A browser object that reads every named field of a form in one go. `data.get("email")` gives one answer.', concept: 'form-data' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A web form is like a paper form at a counter',
      intro: 'Think of filling in a paper form to join a library. Every part of that paper form has a twin in an HTML form.',
      pairs: [
        { icon: '📄', everyday: 'The sheet of paper itself', idea: 'The [[form]]: the `<form>` element that holds everything' },
        { icon: '⬜', everyday: 'An empty box to write in', idea: 'A [[field]]: an `<input>`, a `<select>` or a `<textarea>`' },
        { icon: '🏷️', everyday: 'The printed words beside the box: "Your name"', idea: 'A [[label]]: the `<label>` that says what goes in the field' },
        { icon: '🗂️', everyday: 'The drawer the clerk files each answer in', idea: 'The [[name attribute]]: the name each answer is sent under' },
        { icon: '🛎️', everyday: 'Handing the form over the counter', idea: 'To [[submit]] the form, with its button or the Enter key' },
        { icon: '🧐', everyday: 'A clerk who reads it at the counter, so you never leave', idea: 'Your [[submit event]] listener, which handles the answers on the page' },
      ],
      limits: 'A paper form can say "write clearly", but it cannot stop you. A web form can check answers as you type, which is the next topic.',
    },
    {
      kind: 'text',
      heading: 'What a form is made of',
      body: 'A [[form]] is a `<form>` element with [[field|fields]] inside it. Each field is a place for one answer.\n\nNext to each field sits a [[label]] that says what to write. At the bottom, a button sends the whole form.',
    },
    {
      kind: 'code',
      heading: 'A small sign-up form',
      language: 'html',
      code: '<form id="signup">\n  <label for="name">Your name</label>\n  <input type="text" id="name" name="name">\n\n  <label for="email">Email</label>\n  <input type="email" id="email" name="email">\n\n  <label for="plan">Plan</label>\n  <select id="plan" name="plan">\n    <option>Free</option>\n    <option>Pro</option>\n  </select>\n\n  <button>Sign up</button>\n</form>',
      caption: 'Each label\'s `for` matches its field\'s `id`: that links them. Each field\'s `name` is the name its answer is sent under. A `<button>` inside a form sends it.',
    },
    {
      kind: 'preview',
      heading: 'The same form in your browser',
      intro: 'The code from above, as your browser draws it. Try the buttons to change how it is laid out.',
      html: '<form>\n  <label for="p-name">Your name</label>\n  <input type="text" id="p-name" name="name" value="Ada">\n  <label for="p-email">Email</label>\n  <input type="email" id="p-email" name="email">\n  <label for="p-plan">Plan</label>\n  <select id="p-plan" name="plan">\n    <option>Free</option>\n    <option>Pro</option>\n  </select>\n  <button>Sign up</button>\n</form>',
      css: 'body { font-family: system-ui, sans-serif; margin: 12px 16px; }\ninput, select, button { font: inherit; }',
      variants: [
        { label: 'As drawn', css: '', note: 'Labels, fields and the button all sit in one line, and wrap when they run out of room. That is how the browser draws them by itself.' },
        { label: 'Labels on top', css: 'label { display: block; margin-top: 10px; }\nbutton { display: block; margin-top: 12px; }', note: 'One small CSS rule puts each label on its own line, above its field. Most sign-up forms look like this.' },
        { label: 'Show the boxes', css: 'label { display: block; margin-top: 10px; }\nform * { outline: 2px dashed #d6336c; outline-offset: 2px; }', note: 'Each label and each field is a separate box. Only the `for` and `id` link them, not where they sit.' },
      ],
    },
    {
      kind: 'steps',
      heading: 'One field, piece by piece: <input type="email" id="email" name="email">',
      steps: [
        { title: 'type="email"', detail: 'What kind of answer it takes. Without a type, it is a plain text box.' },
        { title: 'id="email"', detail: 'For use on this page. The label finds its field by the id, and so can your script.' },
        { title: 'name="email"', detail: 'For the answer. When the form is sent, this name goes with it: email is ada@example.com.' },
        { title: 'No end tag', detail: 'An `<input>` has nothing inside, so there is no `</input>`. The label is a separate element.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Kinds of field',
      body: 'Most fields are `<input>` elements. Their `type` attribute picks the kind:\n\n- `type="text"`: one line of text, such as a name.\n- `type="email"`: an email address. Phones show a keyboard with an @ key.\n- `type="password"`: the letters are hidden as you type.\n- `type="number"`: a number, with small arrows to change it.\n- `type="checkbox"`: a tick box for yes or no.\n- `type="radio"`: one choice from a few. Radio buttons with the same name form one group.\n\nTwo more elements are fields too. `<select>` is a drop-down list of `<option>` elements. `<textarea>` holds several lines of text, and it does need its end tag.',
    },
    {
      kind: 'code',
      heading: 'One choice from a few, and a tick box',
      language: 'html',
      code: '<p>Size</p>\n<label><input type="radio" name="size" value="small"> Small</label>\n<label><input type="radio" name="size" value="large"> Large</label>\n\n<label><input type="checkbox" name="news" value="yes"> Send me news</label>',
      caption: 'Both radio buttons have the name "size", so choosing one clears the other. Nobody types into these fields, so `value` says what is sent: size is small, for example. A tick box that is not ticked sends nothing at all.',
    },
    {
      kind: 'text',
      heading: 'Every field needs a label',
      body: 'A [[label]] tells people what to type. There are two ways to link it to its field:\n\n- Give the field an `id`, and the label a matching `for`: `<label for="email">`.\n- Or put the field inside the label: `<label>Email <input type="email"></label>`.\n\nA linked label does two jobs. Clicking it puts the cursor in its field, which helps on small screens. And software that reads pages aloud says the label when the field is picked.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Placeholder text is not a label',
      body: 'A `placeholder` shows grey words inside an empty field, such as "name@example.com". They vanish as soon as you type, so people forget what the field was for. Use a real label, and keep placeholders for examples.',
    },
    {
      kind: 'sequence',
      heading: 'What happens when you press "Sign up"',
      intro: 'Step through one form being sent, from your click to the greeting on the page.',
      lanes: [
        { id: 'you', label: 'You', icon: '🧑', sub: 'filling in the form' },
        { id: 'browser', label: 'Browser', icon: '🖥️', sub: 'draws the page' },
        { id: 'script', label: 'Your script', icon: '📜', sub: 'the submit listener' },
        { id: 'server', label: 'Server', icon: '🗄️', sub: 'far away' },
      ],
      steps: [
        { from: 'you', to: 'browser', label: 'Click "Sign up"', note: 'You click the button. Pressing Enter in a text box does exactly the same thing.' },
        { from: 'browser', to: 'script', label: 'submit event', note: 'Before sending anything, the browser fires a submit event at the form. Your listener runs now.' },
        { from: 'script', label: 'event.preventDefault()', note: 'Your listener cancels the default action. The browser will not send the form away or load a new page.' },
        { from: 'script', label: 'new FormData(form)', note: 'Your listener reads the answers by their names. `data.get("name")` gives "Ada".' },
        { from: 'script', to: 'browser', label: 'Show "Welcome, Ada!"', note: 'Your listener puts a greeting on the page. The page never reloaded, so nothing else was lost.', tone: 'good' },
        { from: 'browser', to: 'server', label: 'Without preventDefault: send', note: 'Had the listener not cancelled it, the browser would send every named answer to the server, then load the page it sends back.', tone: 'bad' },
      ],
    },
    {
      kind: 'text',
      heading: 'Handling the submit event',
      body: 'Listen for the [[submit event]] on the form itself. In the listener, call `event.preventDefault()` first. That cancels the [[default action]], so the page stays put.',
    },
    {
      kind: 'code',
      heading: 'Step 1: stay on the page',
      language: 'js',
      code: 'const form = document.querySelector("#signup");\nconst greeting = document.querySelector("#greeting");\n\nform.addEventListener("submit", (event) => {\n  event.preventDefault();\n  greeting.textContent = "Thank you!";\n});',
      caption: 'The listener is on the form, not on the button. At this point it greets everybody in the same way.',
    },
    {
      kind: 'text',
      heading: 'Reading the answers',
      body: 'You could read each field with its `value`, as you did with a text box. In a form with ten fields, that is a lot of lines.\n\n[[FormData]] collects all the answers at once:\n\n- `const data = new FormData(form);` makes an object with the answers of every field that has a name. The word `new` tells JavaScript to make a fresh one.\n- `data.get("plan")` gives the answer filed under "plan", as text.\n- If there is no such name, `get` gives `null`.',
    },
    {
      kind: 'code',
      heading: 'Step 2: read the answers and say hello',
      language: 'js',
      code: 'const form = document.querySelector("#signup");\nconst greeting = document.querySelector("#greeting");\n\nform.addEventListener("submit", (event) => {\n  event.preventDefault(); // stay on this page\n\n  const data = new FormData(form);\n  const name = data.get("name"); // "Ada"\n  const plan = data.get("plan"); // "Pro"\n\n  greeting.textContent = "Welcome, " + name + "! You chose the " + plan + " plan.";\n});',
      caption: 'A field without a `name` is left out of FormData, even if it has an `id`. The `id` links the label; the `name` files the answer.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Listen to the form, not the button',
      body: 'A click listener on the button misses forms sent in other ways. The submit event on the form fires however the form is sent. It also waits for the browser\'s own checks, which you meet in the next lesson.',
    },
    {
      kind: 'text',
      heading: 'Every button in a form sends it',
      body: 'A `<button>` inside a form is a submit button unless you say otherwise. A "Clear" button would send the form too!\n\nGive buttons that should not send the form `type="button"`. For the button that sends it, `type="submit"` makes your meaning clear.',
    },
    {
      kind: 'summary',
      points: [
        'A form holds fields: inputs, drop-down lists and text areas, plus a button to send them.',
        'Link each label to its field with for and id, or by putting the field inside the label.',
        'Each field\'s name is the name its answer is sent under. FormData reads the answers by name.',
        'Listen for submit on the form, and call event.preventDefault() to keep the browser on the page.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Leaving out the `name` attribute, so `data.get("email")` gives null.', why: 'FormData and the browser only collect fields that have a name. An `id` is not enough.', fix: 'Give every field a name: `<input id="email" name="email">`.' },
    { mistake: 'Forgetting `event.preventDefault()` in the submit listener.', why: 'The browser carries on with its default action: it sends the form and loads a new page. Your greeting flashes and is gone. Often you can see the answers in the address bar, as in `?name=Ada`.', fix: 'Call `event.preventDefault()` as the first line of the submit listener.' },
    { mistake: 'A label whose `for` does not match the field\'s `id`.', why: 'The label is just words then. Clicking it does nothing, and the field is read aloud without a name.', fix: 'Copy the id exactly into the label\'s for, or put the field inside the label.' },
    { mistake: 'A "Clear" button that sends the form.', why: 'Every `<button>` inside a form sends it, unless its type says otherwise.', fix: 'Write `<button type="button">Clear</button>` for buttons that should not send the form.' },
  ],
  realWorld: [
    'Every sign-up page, search box and checkout is a form. A search box is often a form with one field.',
    'Shops keep the shopper on the page with preventDefault, then update the basket without a reload.',
    'Browsers can fill in your name and address for you, because fields use well-known names such as "email".',
  ],
  activities: [
    {
      kind: 'match',
      id: 'field-match',
      title: 'Pick the Right Field',
      brief: 'Drag each field onto the answer it is best for.',
      difficulty: 1,
      xp: 80,
      hints: ['The type attribute of an input says what kind of answer it takes.', 'Radio buttons allow one choice from a few; a drop-down list suits a long list of choices.'],
      targets: [
        { id: 'email', label: 'An email address' },
        { id: 'secret', label: 'A password, hidden as you type' },
        { id: 'tick', label: 'Yes or no: "Send me news"' },
        { id: 'one-of-few', label: 'One size: small, medium or large' },
        { id: 'long-list', label: 'Your country, from a long list' },
        { id: 'many-lines', label: 'A message of a few lines' },
      ],
      cards: [
        { id: 'c-email', label: '<input type="email">', targetId: 'email', wrongFeedback: 'type="email" is for email addresses. Phones show a keyboard with an @ key.' },
        { id: 'c-password', label: '<input type="password">', targetId: 'secret', wrongFeedback: 'type="password" hides each letter as you type it.' },
        { id: 'c-checkbox', label: '<input type="checkbox">', targetId: 'tick', wrongFeedback: 'A checkbox is a single tick box: yes or no.' },
        { id: 'c-radio', label: '<input type="radio">', targetId: 'one-of-few', wrongFeedback: 'Radio buttons with the same name allow exactly one choice from a few.' },
        { id: 'c-select', label: '<select>', targetId: 'long-list', wrongFeedback: 'A drop-down list keeps a long list of choices tidy.' },
        { id: 'c-textarea', label: '<textarea>', targetId: 'many-lines', wrongFeedback: 'A textarea holds several lines of text.' },
      ],
    },
    {
      kind: 'page',
      id: 'first-form',
      title: 'Finish a Small Form',
      brief: 'This form for a pet hotel is almost ready, and its script works. Only the HTML has gaps. Fill them, then try the form in the preview.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: the field has `id="pet"`, so its label needs `for="pet"`.',
        'Job 2: write `name="nights"` inside the tag of the number field, next to its id.',
        'Job 3: the button becomes `<button type="button" id="clear">Clear</button>`.',
      ],
      starter: {
        html: '<h1>Pet Hotel</h1>\n<form id="booking">\n  <!-- 1. Link this label to the field below it -->\n  <label>Name of your pet</label>\n  <input type="text" id="pet" name="pet">\n\n  <!-- 2. This field has no name, so its answer gets lost.\n          Call it "nights" -->\n  <label for="nights">How many nights?</label>\n  <input type="number" id="nights">\n\n  <!-- 3. This button sends the form, but it should not.\n          Give it the type "button" -->\n  <button id="clear">Clear</button>\n\n  <button type="submit">Book</button>\n</form>\n<p id="answer"></p>\n',
        css: 'body { font-family: system-ui, sans-serif; margin: 16px; }\nlabel { display: block; margin-top: 10px; }\nbutton { margin-top: 14px; }\n',
        js: '// This script works. Read it, but leave it as it is.\nconst form = document.querySelector("#booking");\nconst answer = document.querySelector("#answer");\n\nform.addEventListener("submit", (event) => {\n  event.preventDefault();\n  const data = new FormData(form);\n  answer.textContent = data.get("pet") + " stays for " + data.get("nights") + " nights.";\n});\n\ndocument.querySelector("#clear").addEventListener("click", () => {\n  document.querySelector("#pet").value = "";\n});\n',
      },
      solution: {
        html: '<h1>Pet Hotel</h1>\n<form id="booking">\n  <label for="pet">Name of your pet</label>\n  <input type="text" id="pet" name="pet">\n\n  <label for="nights">How many nights?</label>\n  <input type="number" id="nights" name="nights">\n\n  <button type="button" id="clear">Clear</button>\n\n  <button type="submit">Book</button>\n</form>\n<p id="answer"></p>\n',
        css: 'body { font-family: system-ui, sans-serif; margin: 16px; }\nlabel { display: block; margin-top: 10px; }\nbutton { margin-top: 14px; }\n',
        js: '// This script works. Read it, but leave it as it is.\nconst form = document.querySelector("#booking");\nconst answer = document.querySelector("#answer");\n\nform.addEventListener("submit", (event) => {\n  event.preventDefault();\n  const data = new FormData(form);\n  answer.textContent = data.get("pet") + " stays for " + data.get("nights") + " nights.";\n});\n\ndocument.querySelector("#clear").addEventListener("click", () => {\n  document.querySelector("#pet").value = "";\n});\n',
      },
      tests: [
        check('label', 'The first label is linked to the field for the pet', fail('$t.q("#pet").labels.length !== 1', '"No label belongs to the field with the id pet."')),
        check('booked', 'Booking Rex for 3 nights says "Rex stays for 3 nights."', `$t.type("#pet", "Rex"); $t.type("#nights", "3"); $t.click("button[type=submit]"); const got = $t.text("#answer"); ${fail('got !== "Rex stays for 3 nights."', '"The page says: " + (got || "nothing")')}`),
        check('clear', 'Clear does not send the form', `const answer = $t.q("#answer"); answer.textContent = ""; $t.click("#clear"); ${fail('answer.textContent !== ""', '"A click on Clear sent the form."')}`),
        check('empties', 'Clear empties the name of the pet', `$t.type("#pet", "Rex"); $t.click("#clear"); const got = $t.q("#pet").value; ${fail('got !== ""', '"The field still holds: " + got')}`),
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'page',
      id: 'signup-form',
      title: 'Build a Sign-up Form',
      brief: 'Link a label to each field and give each field a name. Then write a submit listener that stays on the page and greets the new member.',
      difficulty: 3,
      xp: 160,
      hints: [
        'A linked label looks like `<label for="email">Email</label>`, where email is the id of its field.',
        'Names go on the fields: `<input type="email" id="email" name="email">`. The select needs `name="plan"` too.',
        'In the script: `form.addEventListener("submit", (event) => { event.preventDefault(); ... })`.',
        'Inside the listener: `const data = new FormData(form);` then `data.get("name")` and `data.get("plan")`. Set `greeting.textContent` to the message.',
      ],
      starter: {
        html: '<!DOCTYPE html>\n<html lang="en">\n  <head>\n    <title>Sign up</title>\n  </head>\n  <body>\n    <h1>Join the Plant Club</h1>\n    <form id="signup">\n      <!-- 1. Give each field a label, linked with for="..." -->\n      <!-- 2. Give each field a name: "name", "email" and "plan" -->\n      <input type="text" id="name">\n      <input type="email" id="email">\n      <select id="plan">\n        <option>Free</option>\n        <option>Pro</option>\n      </select>\n      <button type="submit">Sign up</button>\n    </form>\n    <p id="greeting"></p>\n  </body>\n</html>\n',
        css: 'body { font-family: system-ui, sans-serif; margin: 16px; }\nlabel { display: block; margin-top: 10px; }\nbutton { display: block; margin-top: 14px; }\n#greeting { font-weight: bold; color: #2b8a3e; }\n',
        js: '// The form, and the paragraph for the greeting\nconst form = document.querySelector("#signup");\nconst greeting = document.querySelector("#greeting");\n\n// 3. Listen for the form\'s "submit" event.\n// 4. In the listener, call event.preventDefault() to stay on this page.\n// 5. Read the answers: new FormData(form), then data.get("name") and data.get("plan").\n// 6. Show "Welcome, NAME! You chose the PLAN plan." in the greeting.\n',
      },
      solution: {
        html: '<!DOCTYPE html>\n<html lang="en">\n  <head>\n    <title>Sign up</title>\n  </head>\n  <body>\n    <h1>Join the Plant Club</h1>\n    <form id="signup">\n      <label for="name">Your name</label>\n      <input type="text" id="name" name="name">\n      <label for="email">Email</label>\n      <input type="email" id="email" name="email">\n      <label for="plan">Plan</label>\n      <select id="plan" name="plan">\n        <option>Free</option>\n        <option>Pro</option>\n      </select>\n      <button type="submit">Sign up</button>\n    </form>\n    <p id="greeting"></p>\n  </body>\n</html>\n',
        css: 'body { font-family: system-ui, sans-serif; margin: 16px; }\nlabel { display: block; margin-top: 10px; }\nbutton { display: block; margin-top: 14px; }\n#greeting { font-weight: bold; color: #2b8a3e; }\n',
        js: '// The form, and the paragraph for the greeting\nconst form = document.querySelector("#signup");\nconst greeting = document.querySelector("#greeting");\n\nform.addEventListener("submit", (event) => {\n  event.preventDefault(); // stay on this page\n\n  const data = new FormData(form);\n  const name = data.get("name");\n  const plan = data.get("plan");\n\n  greeting.textContent = "Welcome, " + name + "! You chose the " + plan + " plan.";\n});\n',
      },
      tests: [
        check('labels', 'Each of the three fields has one label linked to it, with words in it', `const fields = $t.all("form input, form select"); ${fail('fields.length !== 3', '"The form should have three fields. Found: " + fields.length')} for (const f of fields) { ${fail('f.labels.length !== 1', '"Labels linked to the field with the id " + f.id + ": " + f.labels.length')} ${fail('f.labels[0].textContent.trim() === ""', '"The label of the field " + f.id + " has no words in it."')} }`),
        check('names', 'The fields are named "name", "email" and "plan"', `for (const id of ["name", "email", "plan"]) { const got = $t.attr("#" + id, "name"); ${fail('got !== id', '"The field with the id " + id + (got ? " has the name " + got + "." : " has no name yet.")')} }`),
        check('label-click', 'Clicking the email label puts the cursor in the email field', `const f = $t.q("#email"); ${fail('!f.labels.length', '"No label is linked to the email field yet."')} $t.click(f.labels[0]); ${fail('document.activeElement !== f', '"The cursor did not go to the email field."')}`),
        check('stays', 'Sending the form keeps the browser on this page: no new page loads', `const n = $t.notices.length; $t.type("#name", "Ada"); $t.click("form button"); ${fail('$t.notices.slice(n).some((x) => x.kind === "navigate")', '"The browser sent the form and wanted to load a new page."')}`),
        check('greeting', 'After sending, the greeting says "Welcome," with the name typed and the plan chosen', `$t.type("#name", "Grace"); $t.choose("#plan", "Pro"); $t.click("form button"); const g = $t.text("#greeting"); ${fail('!g.includes("Welcome, Grace") || !g.includes("Pro")', '"With Grace and Pro, the greeting says: " + (g || "nothing")')}`),
        check('any-way', 'The script listens for the form\'s submit event, so the form works however it is sent', `$t.type("#name", "Linus"); $t.choose("#plan", "Free"); const n = $t.notices.length; $t.q("form").requestSubmit(); ${fail('$t.notices.slice(n).some((x) => x.kind === "navigate")', '"Sent without a click, the form wanted to load a new page."')} const g = $t.text("#greeting"); ${fail('!g.includes("Welcome, Linus")', '"Sent without a click, the greeting says: " + (g || "nothing")')}`),
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'forms-check',
      title: 'Read the Form',
      brief: 'Read each form and say what the browser and the script will do.',
      difficulty: 2,
      xp: 120,
      passThreshold: 0.8,
      hints: ['FormData only reads fields that have a name.', 'Without event.preventDefault(), the browser sends the form and loads a new page.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'The script runs `new FormData(form).get("email")` on this form. What does it give?',
          code: '<form>\n  <label for="email">Email</label>\n  <input type="email" id="email" value="ada@example.com">\n</form>',
          codeLanguage: 'html',
          options: [
            { id: 'a', text: '"ada@example.com"', feedback: 'Look for the name attribute. The field only has an id.' },
            { id: 'b', text: 'null' },
            { id: 'c', text: '"email"', feedback: 'get gives the answer, not the name. And here there is no name at all.' },
          ],
          correct: ['b'],
          explanation: 'FormData collects fields by their name. This field has an id but no name, so there is no "email" answer and get gives null.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'Your greeting appears for a moment after "Sign up", then the page goes blank and reloads. What is missing?',
          options: [
            { id: 'a', text: 'event.preventDefault() in the submit listener' },
            { id: 'b', text: 'A label for every field', feedback: 'Labels help people, but they do not stop the page reloading.' },
            { id: 'c', text: 'type="email" on the email field', feedback: 'The type picks the kind of field. It does not stop the form being sent.' },
          ],
          correct: ['a'],
          explanation: 'Without preventDefault, the browser carries on with its default action: it sends the form and loads a new page.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading',
          prompt: 'Which label is linked to this field: `<input id="city" name="town">`?',
          options: [
            { id: 'a', text: '<label for="town">City</label>', feedback: 'for must match the field\'s id, not its name.' },
            { id: 'b', text: '<label for="city">City</label>' },
            { id: 'c', text: '<label name="city">City</label>', feedback: 'Labels link with for, not name.' },
          ],
          correct: ['b'],
          explanation: 'A label\'s for matches its field\'s id. The name is only used when the answers are sent.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'You add `<button>Clear</button>` inside your form. Clicking it sends the form. Why?',
          options: [
            { id: 'a', text: 'Every button inside a form sends it, unless its type says otherwise' },
            { id: 'b', text: 'The button has no click listener', feedback: 'The button sends the form even with no listener. That is its default.' },
            { id: 'c', text: 'The word "Clear" is not allowed on buttons', feedback: 'Any words are fine. The button\'s type is what matters.' },
          ],
          correct: ['a'],
          explanation: 'Inside a form, a button is a submit button unless it says otherwise. Write `<button type="button">Clear</button>` to stop it sending the form.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept',
          prompt: 'Where should the listener that handles the answers go?',
          options: [
            { id: 'a', text: 'A click listener on the button', feedback: 'That misses forms sent in other ways, and it runs before the browser\'s own checks.' },
            { id: 'b', text: 'A submit listener on the form' },
            { id: 'c', text: 'An input listener on every field', feedback: 'That runs on every key press, long before the person is done.' },
          ],
          correct: ['b'],
          explanation: 'The submit event fires on the form however it is sent: a click, the Enter key, or a script.',
        },
        {
          id: 'q6', type: 'fill', style: 'fill-gap',
          prompt: 'Fill the gap to read the answer from the field named "city".',
          code: 'const data = new FormData(form);\nconst city = data.____("city");',
          accept: ['get'],
          explanation: '`data.get("city")` gives the answer filed under the name "city".',
        },
      ],
    },
  ],
  masteryRequires: ['signup-form', 'forms-check'],
};

/* ================================================================== */
/* fe.validation                                                        */
/* ================================================================== */

/**
 * A page-lab check for the join form: clears the welcome, fills the four
 * fields in order, presses "Join", and gives back the welcome text and the
 * notices that one press made.
 */
function joinWith(name: string, email: string, password: string, repeat: string): string {
  const q = JSON.stringify;
  return `(() => { const g = $t.q("#greeting"); g.textContent = ""; $t.type("#name", ${q(name)}); $t.type("#email", ${q(email)}); $t.type("#password", ${q(password)}); $t.type("#repeat", ${q(repeat)}); const n = $t.notices.length; $t.click("form button"); return { welcome: g.textContent, fresh: $t.notices.slice(n) }; })()`;
}

/** The body of a check: the press was stopped, and a message of the browser passes `text` (code about t). */
function stopped(press: string, text = 'true'): string {
  return `const r = ${press}; const told = r.fresh.filter((x) => x.kind === "invalid").map((x) => x.text); `
    + fail('r.welcome !== ""', '"The form was sent. The page says: " + r.welcome')
    + fail('told.length === 0', '"The form was not sent, but the browser showed no message."')
    + fail(`!told.some((t) => ${text})`, '"The form was stopped by another message: " + told[0]');
}

/** Code that fills the booking form of the warm-up lab and presses "Book". It makes `answer` and `day`, unless `first` is false. */
function book(name: string, people: string, day: string, first = true): string {
  const q = JSON.stringify;
  return `${first ? 'const answer = $t.q("#answer"); const day = $t.q("#day");' : ''} answer.textContent = ""; $t.type("#name", ${q(name)}); $t.type("#people", ${q(people)}); $t.type(day, ${q(day)}); $t.click("form button");`;
}

const validation: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Add the browser\'s built-in checks with required, type="email" and minlength.' },
    { id: 'o2', text: 'Say what happens, step by step, when a form with a broken answer is sent.' },
    { id: 'o3', text: 'Add your own rule with setCustomValidity, and clear it again when the answer is fixed.' },
    { id: 'o4', text: 'Write error messages that say what is wrong and how to fix it.' },
  ],
  newTerms: [
    { term: 'validation', plain: 'Checking that an answer is acceptable before using it, such as an email address that has an @ in it.', concept: 'validation' },
    { term: 'constraint validation', plain: 'The browser\'s built-in checks for form fields. Attributes such as required and minlength set the rules.', concept: 'constraint-validation' },
    { term: 'required', plain: 'An attribute that says a field must not be left empty: `<input required>`.' },
    { term: 'minlength', plain: 'An attribute that sets the fewest characters a typed answer may have: `minlength="8"`.' },
    { term: 'setCustomValidity', plain: 'A field method that adds your own rule. Give it a message to block the form; give it "" to clear the message.', concept: 'constraint-validation' },
    { term: 'validationMessage', plain: 'A property of a field that holds the browser\'s message about it. It is "" when the answer is fine.', concept: 'constraint-validation' },
    { term: ':invalid', plain: 'A CSS pseudo-class that picks fields whose answer breaks a rule, so you can style them.', concept: 'constraint-validation' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Validation is like a careful clerk at the counter',
      intro: 'Picture handing a form to a careful clerk. Before taking it, the clerk reads every box. The browser does the same with a web form.',
      pairs: [
        { icon: '🔍', everyday: 'The clerk reads every box before taking the form', idea: '[[constraint validation|Constraint validation]]: the browser checks each field when you press Send' },
        { icon: '❗', everyday: '"You missed this box", with a finger on it', idea: 'A [[required]] field left empty: the browser points at it with a message' },
        { icon: '📧', everyday: '"That is not an email address"', idea: '`type="email"`: the answer must look like name@example.com' },
        { icon: '📏', everyday: '"Your code must be at least 8 letters"', idea: '[[minlength]] and maxlength: limits on how long an answer is' },
        { icon: '📝', everyday: 'A rule only this office has: "Both signatures must match"', idea: 'Your own rule, added with [[setCustomValidity]]' },
        { icon: '🏢', everyday: 'The back office checks again before filing', idea: 'The server checks every answer again: it cannot trust the browser' },
      ],
      limits: 'A clerk can be talked round, but they cannot be skipped. The browser\'s checks can be switched off by anyone, which is why the server checks again.',
    },
    {
      kind: 'text',
      heading: 'Let the browser check first',
      body: '[[validation|Validation]] means checking answers before using them. The browser has [[constraint validation]] built in: you add rules as attributes, and it does the checking.\n\n- [[required]]: the field must not be empty.\n- `type="email"` or `type="url"`: the answer must look like one.\n- [[minlength]]: the fewest characters. With `maxlength`, the browser does not let you type more than that.\n- `min` and `max`: the smallest and largest number, in a field with `type="number"`.\n\nThere is also `pattern`, for answers with a fixed shape such as a postcode. It has a small language of its own, so leave it for later.',
    },
    {
      kind: 'code',
      heading: 'Rules written as attributes',
      language: 'html',
      code: '<form id="join">\n  <label for="email">Email</label>\n  <input type="email" id="email" name="email" required>\n\n  <label for="password">Password (8 or more characters)</label>\n  <input type="password" id="password" name="password"\n         required minlength="8">\n\n  <button type="submit">Join</button>\n</form>',
      caption: 'No script is needed for these rules. Press "Join" with an empty email and the browser stops the form and says "Please fill out this field." `required` stands alone: it needs no value.',
    },
    {
      kind: 'code',
      heading: 'Limits for a number',
      language: 'html',
      code: '<label for="seats">Seats (1 to 6)</label>\n<input type="number" id="seats" name="seats" required min="1" max="6">',
      caption: 'With 9 in the box, the form is stopped: the value must be 6 or less. Say the limits in the label too, so nobody has to guess.',
    },
    {
      kind: 'callout',
      tone: 'insight',
      title: 'The shape is checked, not the truth',
      body: '`type="email"` only looks at the shape. "nobody@example.com" passes, even if that address does not exist. To be sure, sites send a message with a link to click.',
    },
    {
      kind: 'preview',
      heading: 'Spot the broken fields',
      intro: 'This form has three fields. The name is empty but required, and the email is missing its @. Try the buttons.',
      html: '<form>\n  <label for="v-name">Name</label>\n  <input type="text" id="v-name" name="name" required>\n  <label for="v-email">Email</label>\n  <input type="email" id="v-email" name="email" value="ada.example.com">\n  <label for="v-city">City</label>\n  <input type="text" id="v-city" name="city" value="Leeds">\n  <button>Join</button>\n</form>',
      css: 'body { font-family: system-ui, sans-serif; margin: 12px 16px; }\nlabel { display: block; margin-top: 10px; }\ninput, button { font: inherit; }\nbutton { display: block; margin-top: 12px; }\ninput { border: 2px solid #868e96; border-radius: 4px; padding: 3px 6px; }',
      variants: [
        { label: 'Plain', css: '', note: 'All three fields look the same. The browser knows two of them break a rule, but it only says so when the form is sent.' },
        { label: 'Mark broken fields', css: 'input:invalid { border-color: #d6336c; background: #fff0f3; }', note: 'The `:invalid` pseudo-class picks every field whose answer breaks a rule: the empty name and the email without an @.' },
        { label: 'Mark good fields too', css: 'input:invalid { border-color: #d6336c; background: #fff0f3; }\ninput:valid { border-color: #2b8a3e; }', note: '`:valid` picks the fields that pass. Only the city passes here. Use colour as an extra hint, never the only one.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Not red from the start',
      body: '`:invalid` also picks a required field that nobody has touched yet. So a new form greets people with red boxes. `:user-invalid` waits until the person has had a go. On real pages, it is often the kinder choice.',
    },
    {
      kind: 'pipeline',
      heading: 'What happens when you press Send',
      intro: 'Step through the browser\'s checks for a form where the email has no @ in it.',
      stages: [
        { name: 'You press Send', detail: 'You click "Join" or press Enter. The form is not sent yet: the browser checks it first.', view: 'name:     "Ada"             required\nemail:    "ada.example.com" type="email"\npassword: "lettuce-123"     minlength="8"' },
        { name: 'Check each field', detail: 'The browser checks every field against its rules, from top to bottom.', view: 'name      ✔ not empty\nemail     ✘ no @ in it\npassword  ✔ 11 characters' },
        { name: 'Stop at the first problem', detail: 'One field broke a rule, so the form is not sent. No submit event fires, so your listener does not run.', view: 'submit event: not fired\nform:         not sent' },
        { name: 'Point at the field', detail: 'The browser moves the cursor to the first broken field, and shows its message in a bubble beside it.', view: 'email  [ada.example.com]\n       ⚠ Please include an \'@\' in the email address.' },
        { name: 'Fix it and press Send again', detail: 'Now every field passes. The submit event fires, and your listener handles the answers.', view: 'name ✔  email ✔  password ✔\nsubmit event: fired' },
      ],
    },
    {
      kind: 'text',
      heading: 'Rules the browser cannot know',
      body: 'Some rules need a script. "Type your password twice, and they must match" is one. The browser cannot know which two fields should match.\n\nCall [[setCustomValidity]] on the field. It works like a note stuck to the field:\n\n- A note with words on it means "broken", and the form is stopped.\n- An empty note, `""`, means "fine".\n\nThe browser never changes this note by itself. Your script puts it on, and your script must take it off.',
    },
    {
      kind: 'code',
      heading: 'One field, one rule of your own',
      language: 'js',
      code: '// The HTML: <input id="code" name="code">\nconst code = document.querySelector("#code");\n\ncode.addEventListener("input", () => {\n  if (code.value === "FERN") {\n    code.setCustomValidity("");   // fine\n  } else {\n    code.setCustomValidity("This is not the club code. It is on your card.");\n  }\n});',
      caption: 'The rule runs again with every letter, so the note always fits what is in the box right now.',
    },
    {
      kind: 'trace',
      heading: 'Why you must clear the message',
      intro: 'A plain object stands in for the field, and its `note` for the message. Watch what happens when nobody clears it.',
      code: 'const field = { value: "rose", note: "" };\n\nif (field.value !== "fern") {\n  field.note = "Wrong code";\n}\nconsole.log("Can send: " + (field.note === ""));\n\nfield.value = "fern"; // the person fixes it\nconsole.log("Can send: " + (field.note === ""));\n\nfield.note = "";      // the script clears the note\nconsole.log("Can send: " + (field.note === ""));',
      steps: [
        { line: 1, say: 'The person typed "rose". There is no note on the field yet.', vars: { field: '{ value: "rose", note: "" }' } },
        { line: 4, say: 'The code is wrong, so the script writes a note.', vars: { field: '{ value: "rose", note: "Wrong code" }' } },
        { line: 6, say: 'The note is not empty, so the form is stopped. That is right.', vars: { field: '{ value: "rose", note: "Wrong code" }' }, out: 'Can send: false' },
        { line: 8, say: 'The person types the right code. The note is still there: nobody has touched it.', vars: { field: '{ value: "fern", note: "Wrong code" }' } },
        { line: 9, say: 'The answer is right, and the form is stopped all the same. This is the classic bug.', vars: { field: '{ value: "fern", note: "Wrong code" }' }, out: 'Can send: false' },
        { line: 11, say: 'Now the script clears the note.', vars: { field: '{ value: "fern", note: "" }' } },
        { line: 12, say: 'The form can be sent at last.', vars: { field: '{ value: "fern", note: "" }' }, out: 'Can send: true' },
      ],
    },
    {
      kind: 'code',
      heading: 'Two passwords must match',
      language: 'js',
      code: 'const password = document.querySelector("#password");\nconst repeat = document.querySelector("#repeat");\n\nfunction comparePasswords() {\n  if (repeat.value !== password.value) {\n    repeat.setCustomValidity("The passwords do not match.");\n  } else {\n    repeat.setCustomValidity(""); // fixed: clear the message\n  }\n}\n\n// Compare again whenever either field changes\npassword.addEventListener("input", comparePasswords);\nrepeat.addEventListener("input", comparePasswords);',
      caption: 'The rule needs both fields, so it has a function with a name. Both listeners use it. Note that it is `comparePasswords` without brackets: you hand the function over.',
    },
    {
      kind: 'text',
      heading: 'Checking from a script',
      body: 'Your script can ask about any field too:\n\n- `field.checkValidity()` gives true when the field passes every rule. A form has one as well, for all its fields.\n- `field.validity.valueMissing` is true when a required field is empty. There is one such true or false for each rule.\n- [[validationMessage]] is the message the browser would show, or `""`.',
    },
    {
      kind: 'code',
      heading: 'Show the message next to the field',
      language: 'js',
      code: '// The HTML: <input id="email" type="email" required>  <p id="email-hint"></p>\nconst email = document.querySelector("#email");\nconst hint = document.querySelector("#email-hint");\n\n// "change" fires when the person has finished with the field\nemail.addEventListener("change", () => {\n  hint.textContent = email.validationMessage;\n});',
      caption: 'With a broken answer, the hint shows the message. With a good answer, the message is `""`, so the hint is empty again. No `if` is needed.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'The server must check again',
      body: 'The browser\'s checks help honest people fix mistakes. They do not stop anyone determined: DevTools can delete a required attribute in a second. The server must check every answer again before it keeps it.',
    },
    {
      kind: 'text',
      heading: 'Write messages people can act on',
      body: 'A good error message says what is wrong and how to fix it. Compare "Invalid input" with "Use 8 or more characters. You have typed 5."\n\n- Put the message next to the field it is about.\n- Show it after the person has had a go, not while the page is still blank.\n- Never use colour alone. Some people cannot tell red from green, so add words too.',
    },
    {
      kind: 'summary',
      points: [
        'Add the browser\'s checks as attributes: required, type="email", minlength, maxlength, min, max and pattern.',
        'When a field breaks a rule, the browser stops the form, points at the field and fires no submit event.',
        'For rules of your own, call setCustomValidity with a message, and with "" once the answer is fixed.',
        'The server must check every answer again, and good messages say what is wrong and how to fix it.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Calling `setCustomValidity("The passwords do not match.")` but never clearing it.', why: 'The message stays on the field until you replace it. The form is blocked forever, even after the person fixes it.', fix: 'Call `setCustomValidity("")` when the answer is fixed, and compare again on every input event.' },
    { mistake: 'Checking answers only in the browser.', why: 'Anyone can switch off the browser\'s checks, or send answers without using your page at all.', fix: 'Keep the browser\'s checks for friendly, fast help, and check everything again on the server.' },
    { mistake: 'Putting `minlength` on a field and expecting it to block an empty answer.', why: 'minlength only checks answers that have been typed. An empty field passes it.', fix: 'Add `required` as well: `<input required minlength="8">`.' },
    { mistake: 'Showing problems with a red border and nothing else.', why: 'People who cannot tell red from other colours see no problem at all. And a red border does not say how to fix it.', fix: 'Add words next to the field: what is wrong and what to do about it.' },
  ],
  realWorld: [
    'Sign-up pages check that an email has an @ and a password is long enough, before anything is sent.',
    'Banks and shops check every answer again on their servers, because browser checks are easy to skip.',
    'Good forms show a message beside the field as soon as you move on, not a list of problems at the top.',
  ],
  activities: [
    {
      kind: 'order',
      id: 'send-order',
      title: 'Put the Checks in Order',
      brief: 'Someone forgets the @ in their email and presses "Join". Drag the steps into the order they happen.',
      difficulty: 2,
      xp: 100,
      hints: [
        'The browser always checks the fields before the submit event fires.',
        'The server checks last, because it only sees the answers once the form has been sent.',
      ],
      items: [
        { id: 'press', label: 'The person presses "Join"', detail: 'The email field says "ada.example.com"' },
        { id: 'check', label: 'The browser checks every field', detail: 'required, type="email", minlength…' },
        { id: 'stop', label: 'The browser stops and points at the email field', detail: '"Please include an \'@\' in the email address."' },
        { id: 'fix', label: 'The person fixes the email and presses "Join" again', detail: 'ada@example.com' },
        { id: 'submit', label: 'Every field passes, so the submit event fires', detail: 'Your listener runs now' },
        { id: 'listener', label: 'Your listener reads the answers with FormData', detail: 'event.preventDefault() keeps the page' },
        { id: 'server', label: 'The server checks every answer again', detail: 'It never trusts the browser\'s checks alone' },
      ],
      orderingRules: [
        { before: 'press', after: 'check', reason: 'The browser checks the fields when the form is about to be sent, so the press comes first.' },
        { before: 'check', after: 'stop', reason: 'The browser can only point at a problem after it has checked the fields.' },
        { before: 'stop', after: 'fix', reason: 'The person needs to see the message before they know what to fix.' },
        { before: 'fix', after: 'submit', reason: 'The submit event only fires once every field passes.' },
        { before: 'submit', after: 'listener', reason: 'Your listener runs because the submit event fired.' },
        { before: 'listener', after: 'server', reason: 'The server only sees the answers once they are sent, so it checks last.' },
      ],
    },
    {
      kind: 'page',
      id: 'book-a-table',
      title: 'Your First Checks',
      brief: 'A café takes bookings. Add the rules in the HTML, and finish one rule in the script. Then try to send wrong answers in the preview.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: write the word `required` inside the tag of the name field: `<input type="text" id="name" name="name" required>`.',
        'Job 2: the number field needs `required min="1" max="6"`.',
        'Job 3: between the brackets after `else`, write `day.setCustomValidity("");`.',
      ],
      starter: {
        html: '<h1>Book a table</h1>\n<form id="booking">\n  <!-- 1. The name must not be empty -->\n  <label for="name">Your name</label>\n  <input type="text" id="name" name="name">\n\n  <!-- 2. The number must not be empty. From 1 to 6 people -->\n  <label for="people">People (1 to 6)</label>\n  <input type="number" id="people" name="people">\n\n  <label for="day">Day</label>\n  <input type="text" id="day" name="day" required>\n\n  <button type="submit">Book</button>\n</form>\n<p id="answer"></p>\n',
        css: 'body { font-family: system-ui, sans-serif; margin: 16px; }\nlabel { display: block; margin-top: 10px; }\nbutton { display: block; margin-top: 14px; }\n',
        js: 'const form = document.querySelector("#booking");\nconst day = document.querySelector("#day");\nconst answer = document.querySelector("#answer");\n\n// This part works: it runs when every check has passed.\nform.addEventListener("submit", (event) => {\n  event.preventDefault();\n  answer.textContent = "Your table is booked!";\n});\n\n// 3. The café is closed on Monday. The message is set,\n//    but nothing clears it when the person picks another day.\nday.addEventListener("input", () => {\n  if (day.value === "Monday") {\n    day.setCustomValidity("We are closed on Monday. Please pick another day.");\n  } else {\n\n  }\n});\n',
      },
      solution: {
        html: '<h1>Book a table</h1>\n<form id="booking">\n  <label for="name">Your name</label>\n  <input type="text" id="name" name="name" required>\n\n  <label for="people">People (1 to 6)</label>\n  <input type="number" id="people" name="people" required min="1" max="6">\n\n  <label for="day">Day</label>\n  <input type="text" id="day" name="day" required>\n\n  <button type="submit">Book</button>\n</form>\n<p id="answer"></p>\n',
        css: 'body { font-family: system-ui, sans-serif; margin: 16px; }\nlabel { display: block; margin-top: 10px; }\nbutton { display: block; margin-top: 14px; }\n',
        js: 'const form = document.querySelector("#booking");\nconst day = document.querySelector("#day");\nconst answer = document.querySelector("#answer");\n\n// This part works: it runs when every check has passed.\nform.addEventListener("submit", (event) => {\n  event.preventDefault();\n  answer.textContent = "Your table is booked!";\n});\n\nday.addEventListener("input", () => {\n  if (day.value === "Monday") {\n    day.setCustomValidity("We are closed on Monday. Please pick another day.");\n  } else {\n    day.setCustomValidity("");\n  }\n});\n',
      },
      tests: [
        check('name', 'An empty name stops the form', `${book('', '2', 'Friday')} ${fail('answer.textContent !== ""', '"The table was booked without a name."')}`),
        check('people', 'An empty number of people stops the form', `${book('Ada', '', 'Friday')} ${fail('answer.textContent !== ""', '"The table was booked without a number of people."')}`),
        check('none', 'A table for 0 people stops the form', `${book('Ada', '0', 'Friday')} ${fail('answer.textContent !== ""', '"A table for 0 people was booked."')}`),
        check('many', 'A table for 7 people stops the form', `${book('Ada', '7', 'Friday')} ${fail('answer.textContent !== ""', '"A table for 7 people was booked."')}`),
        check('monday', 'Monday stops the form', `${book('Ada', '2', 'Monday')} ${fail('answer.textContent !== ""', '"A table on Monday was booked."')}`),
        check('fixed', 'After Monday is changed to Friday, the table is booked', `${book('Ada', '2', 'Monday')} ${book('Ada', '6', 'Friday', false)} ${fail('answer.textContent === ""', '"The form is still stopped. The browser says: " + (day.validationMessage || $t.q("#people").validationMessage || "nothing")')}`),
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'page',
      id: 'join-form',
      title: 'Guard the Join Form',
      brief: 'The join form sends anything at all. Add the browser\'s checks, and a rule that both passwords must match.',
      difficulty: 3,
      xp: 170,
      hints: [
        'Add `required` to every field. The email field also needs `type="email"`.',
        'The password needs `minlength="8"` as well as `required`.',
        'In the script, write a function that compares `password.value` with `repeat.value`. Call `repeat.setCustomValidity(...)` with a message when they differ, and with "" when they match.',
        'Run that function on the "input" event of both password fields: `password.addEventListener("input", comparePasswords);`.',
      ],
      starter: {
        html: '<!DOCTYPE html>\n<html lang="en">\n  <head>\n    <title>Join</title>\n  </head>\n  <body>\n    <h1>Join the Plant Club</h1>\n    <!-- 1. Every field is required.\n         2. The email field must hold an email address.\n         3. The password needs 8 or more characters. -->\n    <form id="join">\n      <label for="name">Your name</label>\n      <input type="text" id="name" name="name">\n      <label for="email">Email</label>\n      <input type="text" id="email" name="email">\n      <label for="password">Password (8 or more characters)</label>\n      <input type="password" id="password" name="password">\n      <label for="repeat">Password again</label>\n      <input type="password" id="repeat" name="repeat">\n      <button type="submit">Join</button>\n    </form>\n    <p id="greeting"></p>\n  </body>\n</html>\n',
        css: 'body { font-family: system-ui, sans-serif; margin: 16px; }\nlabel { display: block; margin-top: 10px; }\nbutton { display: block; margin-top: 14px; }\n#greeting { font-weight: bold; color: #2b8a3e; }\n',
        js: 'const form = document.querySelector("#join");\nconst password = document.querySelector("#password");\nconst repeat = document.querySelector("#repeat");\nconst greeting = document.querySelector("#greeting");\n\n// This part already works: it greets the new member.\nform.addEventListener("submit", (event) => {\n  event.preventDefault();\n  const data = new FormData(form);\n  greeting.textContent = "Welcome to the club, " + data.get("name") + "!";\n});\n\n// 4. When either password field changes, compare the two.\n//    Different: repeat.setCustomValidity("The passwords do not match.");\n//    The same:  repeat.setCustomValidity("");\n',
      },
      solution: {
        html: '<!DOCTYPE html>\n<html lang="en">\n  <head>\n    <title>Join</title>\n  </head>\n  <body>\n    <h1>Join the Plant Club</h1>\n    <form id="join">\n      <label for="name">Your name</label>\n      <input type="text" id="name" name="name" required>\n      <label for="email">Email</label>\n      <input type="email" id="email" name="email" required>\n      <label for="password">Password (8 or more characters)</label>\n      <input type="password" id="password" name="password" required minlength="8">\n      <label for="repeat">Password again</label>\n      <input type="password" id="repeat" name="repeat" required>\n      <button type="submit">Join</button>\n    </form>\n    <p id="greeting"></p>\n  </body>\n</html>\n',
        css: 'body { font-family: system-ui, sans-serif; margin: 16px; }\nlabel { display: block; margin-top: 10px; }\nbutton { display: block; margin-top: 14px; }\n#greeting { font-weight: bold; color: #2b8a3e; }\n',
        js: 'const form = document.querySelector("#join");\nconst password = document.querySelector("#password");\nconst repeat = document.querySelector("#repeat");\nconst greeting = document.querySelector("#greeting");\n\n// This part already works: it greets the new member.\nform.addEventListener("submit", (event) => {\n  event.preventDefault();\n  const data = new FormData(form);\n  greeting.textContent = "Welcome to the club, " + data.get("name") + "!";\n});\n\nfunction comparePasswords() {\n  if (repeat.value !== password.value) {\n    repeat.setCustomValidity("The passwords do not match.");\n  } else {\n    repeat.setCustomValidity("");\n  }\n}\n\npassword.addEventListener("input", comparePasswords);\nrepeat.addEventListener("input", comparePasswords);\n',
      },
      tests: [
        check('name-required', 'An empty name stops the form, and the browser asks for it', stopped(joinWith('', 'ada@example.com', 'lettuce-123', 'lettuce-123'))),
        check('email-required', 'An empty email stops the form', stopped(joinWith('Ada', '', 'lettuce-123', 'lettuce-123'))),
        check('email-type', 'An email without an @ stops the form with the browser\'s email message', stopped(joinWith('Ada', 'ada.example.com', 'lettuce-123', 'lettuce-123'), 't.includes("\'@\'")')),
        check('password-required', 'An empty password stops the form', stopped(joinWith('Ada', 'ada@example.com', '', ''))),
        check('password-length', 'A password shorter than 8 characters stops the form', stopped(joinWith('Ada', 'ada@example.com', 'fern12', 'fern12'), 't.includes("8 characters")')),
        check('mismatch', 'Two different passwords stop the form, with your own message', `${stopped(joinWith('Ada', 'ada@example.com', 'lettuce-123', 'lettuce-321'), 't.trim() !== ""')} ${fail('!$t.q("#repeat").validity.customError && !$t.q("#password").validity.customError', '"The form was stopped, but not by a message from setCustomValidity."')}`),
        check('all-good', 'Once the passwords match again, the form is sent and the welcome appears', `${joinWith('Ada', 'ada@example.com', 'lettuce-123', 'lettuce-321')}; const r = ${joinWith('Ada', 'ada@example.com', 'lettuce-123', 'lettuce-123')}; const told = r.fresh.find((x) => x.kind === "invalid"); ${fail('told', '"The form is still stopped. The browser says: " + told.text')} ${fail('!r.welcome.includes("Ada")', '"The form was sent, but the welcome says: " + (r.welcome || "nothing")')}`),
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'validation-check',
      title: 'Will the Form Be Sent?',
      brief: 'Read each field and its answer, and say what the browser does when the form is sent.',
      difficulty: 2,
      xp: 120,
      passThreshold: 0.8,
      hints: ['minlength only checks answers that have been typed; required checks for empty ones.', 'A message from setCustomValidity stays until you set it back to "".'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'This field is left empty and the form is sent. What happens?',
          code: '<input type="email" name="email" required>',
          codeLanguage: 'html',
          options: [
            { id: 'a', text: 'The form is sent with an empty email', feedback: 'required means the field must not be empty.' },
            { id: 'b', text: 'The browser stops the form and asks you to fill out the field' },
            { id: 'c', text: 'The submit event fires, and your listener has to check it', feedback: 'The browser checks first. When a field fails, no submit event fires.' },
          ],
          correct: ['b'],
          explanation: 'The required field is empty, so the browser stops the form, moves the cursor there and says "Please fill out this field."',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'This field is left empty and the form is sent. What happens?',
          code: '<input type="password" name="password" minlength="8">',
          codeLanguage: 'html',
          options: [
            { id: 'a', text: 'The browser stops the form: 0 is fewer than 8 characters', feedback: 'minlength only checks answers that have been typed. An empty field passes it.' },
            { id: 'b', text: 'The form is sent with an empty password' },
          ],
          correct: ['b'],
          explanation: 'minlength does not block an empty field. Add required as well: `<input required minlength="8">`.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'After a mismatch, a person fixes their second password, but the form still will not send. What did the script forget?',
          options: [
            { id: 'a', text: 'To call setCustomValidity("") once the passwords match' },
            { id: 'b', text: 'To add type="email" to the password field', feedback: 'type="email" is for email addresses. The problem is the old message.' },
            { id: 'c', text: 'To call event.preventDefault()', feedback: 'That keeps the page from reloading. It does not clear a field\'s message.' },
          ],
          correct: ['a'],
          explanation: 'A message from setCustomValidity stays until it is replaced. Setting it to "" tells the browser the field is fine again.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept',
          prompt: 'Your form already checks every field in the browser. Why must the server check the answers again?',
          options: [
            { id: 'a', text: 'Anyone can switch off the browser\'s checks, or send answers without the page' },
            { id: 'b', text: 'Browsers often get the checks wrong', feedback: 'The checks are reliable for honest people. The trouble is people who skip them on purpose.' },
            { id: 'c', text: 'It does not need to: the browser\'s checks are enough', feedback: 'DevTools can remove a required attribute in a second.' },
          ],
          correct: ['a'],
          explanation: 'The browser\'s checks are help for honest people. The server cannot see whether they ran, so it checks everything again.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'Which error message is most helpful for a password that is too short?',
          options: [
            { id: 'a', text: 'Invalid input.', feedback: 'It says something is wrong, but not what or how to fix it.' },
            { id: 'b', text: 'Use 8 or more characters. You have typed 5.' },
            { id: 'c', text: 'A red border, with no words', feedback: 'Some people cannot tell the colour apart, and a border does not say what to do.' },
          ],
          correct: ['b'],
          explanation: 'A good message says what is wrong and how to fix it, in words, next to the field.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept',
          prompt: 'A field breaks a rule when the form is sent. Does your submit listener run?',
          options: [
            { id: 'a', text: 'Yes, and it should check the fields itself', feedback: 'The browser checks before the submit event. A failed check stops it firing.' },
            { id: 'b', text: 'No: the browser stops before the submit event fires' },
          ],
          correct: ['b'],
          explanation: 'The browser checks every field first. Only when they all pass does it fire the submit event.',
        },
      ],
    },
  ],
  masteryRequires: ['join-form', 'validation-check'],
};

export const feFormsLessons: Record<TopicId, Lesson> = {
  'fe.forms': forms,
  'fe.validation': validation,
};
