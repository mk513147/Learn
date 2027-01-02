import type { Lesson, TopicId } from '../types';
import { givesBack, holds } from './fund-kit';
import { reactCheck } from './react-kit';

/**
 * Lessons for: react.components, react.props, react.state, react.rendering, react.reconciliation.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). Each
 * lesson only uses ideas from its own topic and its prerequisites; `npm test`
 * checks this, and runs every trace and code lab.
 *
 * Prerequisite chains worth knowing while editing:
 * - react.components needs fe.dom-manipulation and js.modules. Browser events,
 *   closures, callbacks, error handling, JSON and spread are NOT in the chain
 *   of any lesson here. So "event handler" and "spread" are new words where
 *   they are needed, and words such as "throws", "queue" and "hook" are avoided.
 * - The code sandbox runs plain JavaScript, so every lab and trace is a small
 *   model of React written in plain JavaScript, and says so. The checks of the
 *   labs (react-kit.ts) say what they found.
 * - state teaches array destructuring, spread and passing a function; rendering
 *   and reconciliation teach obj[name], and map with an index, for their labs.
 */

/* ================================================================== */
/* react.components                                                     */
/* ================================================================== */

const components: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Explain how describing the screen for some data differs from changing the page by hand.' },
    { id: 'o2', text: 'Write a component: a capitalised function that gives back JSX.' },
    { id: 'o3', text: 'Fix JSX that breaks its rules: className, curly braces, closed tags and one outer element.' },
    { id: 'o4', text: 'Predict the plain object that a piece of JSX becomes.' },
  ],
  newTerms: [
    { term: 'React', plain: 'A JavaScript library for building pages out of components. You describe what the screen should show, and React changes the page to match.', concept: 'react' },
    { term: 'component', plain: 'A function whose name starts with a capital letter. It gives back a description of one part of the screen.' },
    { term: 'JSX', plain: 'HTML-like tags written inside JavaScript, such as <h1>Hi</h1>. A tool turns them into ordinary function calls before the code runs.', concept: 'jsx' },
    { term: 'React element', plain: 'The plain object a piece of JSX becomes. It describes one thing to draw, such as an h1 with some text. It is not on the page.' },
    { term: 'className', plain: 'How JSX writes the HTML class attribute. The word class already has another meaning in JavaScript.' },
    { term: 'fragment', plain: 'An empty wrapper, written <>…</>. It groups elements without adding anything to the page.' },
    { term: 'props', plain: 'The field of a React element that holds its settings and what goes inside it. The next lesson is all about props.', concept: 'props' },
    { term: 'root', plain: 'The one element on the page where React draws your whole app. It is usually an empty <div id="root">.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A component is like a recipe card',
      intro: 'A restaurant kitchen does not cook from memory. Each dish has a recipe card, and the chef follows it. React works the same way: you write the cards, and React does the cooking.',
      pairs: [
        { icon: '📜', everyday: 'A recipe card that describes one dish', idea: 'A [[component]]: a function that describes one part of the screen' },
        { icon: '🍳', everyday: 'The chef, who reads the card and cooks', idea: '[[React]], which reads your description and builds the page' },
        { icon: '🍽️', everyday: 'The dish on the table', idea: 'The real elements in the DOM, which the user sees' },
        { icon: '📋', everyday: 'A card can say "add one portion of the house sauce"', idea: 'A component can use another component, such as `<TopBar />`' },
        { icon: '📃', everyday: 'The first order of the evening: "one App, please"', idea: '`root.render(<App />)` starts the whole app' },
      ],
      limits: 'A chef cooks each dish from scratch. React is smarter: when data changes, it changes only the parts of the page that differ. And a recipe card is only paper, while a component is a function that runs.',
    },
    {
      kind: 'text',
      heading: 'Why React?',
      body: 'In the DOM lessons, you changed the page by hand. You found an element with querySelector, then changed its text. That works well for one change.\n\nReal pages show the same data in many places. A shop shows the number of items in your basket on a button, at the top of the page and at the checkout.',
    },
    {
      kind: 'code',
      heading: 'By hand: every place, every time',
      language: 'jsx',
      code: `function showBasket(count) {
  document.querySelector("#basket-button").textContent = count + " items";
  document.querySelector("#top-line").textContent = count + " items";
  document.querySelector("#checkout").textContent = count + " items";
}`,
      caption: 'Each time the number changes, every place must change too. Forget one line, and the page shows two different numbers.',
    },
    {
      kind: 'text',
      heading: 'React turns it around',
      body: '[[React]] works the other way round. You describe what the screen *should* look like for the current data. React then finds the elements and changes them for you.\n\nSo you no longer write "find this, then change that". You write "with 3 items, the button says 3 items".',
    },
    {
      kind: 'text',
      heading: 'Components are functions',
      body: 'A [[component]] is a JavaScript function that gives back a description of part of the screen. Its name must start with a capital letter, such as Greeting or ShoppingList.\n\nThe description is written in [[JSX]]. JSX looks like HTML, but it lives inside your JavaScript. It is not a string: there are no quotes around it.',
    },
    {
      kind: 'code',
      heading: 'Your first component',
      language: 'jsx',
      code: `// A component: a function whose name starts with a capital letter
function Greeting() {
  // It gives back JSX: a description of what to show
  return <h1 className="title">Hello, Ada!</h1>;
}`,
      caption: 'Greeting does not put anything on the page by itself. It only describes a heading. React does the drawing.',
    },
    {
      kind: 'steps',
      heading: 'One line, piece by piece: return <h1 className="title">Hello, Ada!</h1>;',
      steps: [
        { title: 'return', detail: 'The function gives something back, as always. Here it is a description.' },
        { title: '<h1', detail: 'The kind of element: a big heading, as in HTML.' },
        { title: 'className="title"', detail: 'An attribute. It does the same as class="title" in HTML.' },
        { title: 'Hello, Ada!', detail: 'What goes inside the heading.' },
        { title: '</h1>', detail: 'The end of the heading, as in HTML.' },
      ],
    },
    {
      kind: 'steps',
      heading: 'The rules of JSX',
      steps: [
        { title: 'className, not class', detail: 'The word class already means something in JavaScript, so JSX uses [[className]]. In HTML, a label has an attribute called for. It names the input that the label belongs to. JSX writes it as htmlFor.' },
        { title: 'Curly braces run JavaScript', detail: 'Inside { }, you can put any JavaScript expression: a variable, a sum or a function call. React shows its value.' },
        { title: 'Close every tag', detail: 'In HTML, <img> (a picture) and <br> (a new line) stand on their own. JSX needs them closed, with a slash before the end: <img /> and <br />.' },
        { title: 'One outer element', detail: 'A component gives back one element. To give back two side by side, wrap them in a div, or in an empty [[fragment]]: <>…</>.' },
        { title: 'Capital letters for components', detail: '<footer> is the HTML element. <Footer /> is your component. React tells them apart by the first letter.' },
      ],
    },
    {
      kind: 'code',
      heading: 'Curly braces in action',
      language: 'jsx',
      code: `const name = "Ada";
const read = 4;
const unread = 3;

function Welcome() {
  return (
    <div className="card">
      <h2>Welcome back, {name}</h2>
      <p>You have {read + unread} messages, {unread} of them new.</p>
      <img src="avatar.png" alt="Your photo" />
    </div>
  );
}`,
      caption: 'The page shows "Welcome back, Ada" and "You have 7 messages, 3 of them new." Everything outside the curly braces is plain text. The round brackets after return let the JSX run over several lines.',
    },
    {
      kind: 'code',
      heading: 'This or that',
      language: 'jsx',
      code: `const unread = 0;

function Inbox() {
  return (
    <div>
      {unread > 0 ? <p>{unread} new messages</p> : <p>Nothing new</p>}
      {unread > 99 ? <p>Time to tidy up!</p> : null}
    </div>
  );
}`,
      caption: 'An if does not fit inside curly braces, because it is not a value. Use condition ? this : that. Here the page shows "Nothing new". The last line gives null, and React shows nothing for null.',
    },
    {
      kind: 'text',
      heading: 'JSX becomes plain objects',
      body: 'The browser cannot read JSX. Before your code runs, a tool turns each tag into an ordinary function call. When that call runs, it gives back a plain object, called a [[React element]].\n\nA React element is only a description, like a note that says "an h1 with the text Hi". It is not on the page. React reads these objects, then creates real DOM elements to match.',
    },
    {
      kind: 'code',
      heading: 'One tag, one object',
      language: 'jsx',
      code: `// What you write:
const heading = <h1 className="title">Hi</h1>;

// Roughly the object it becomes (simplified):
const same = {
  type: "h1",
  props: { className: "title", children: "Hi" },
};`,
      caption: 'Real React elements carry a few more fields. The idea is the same: a tag becomes an object with a type, its settings and what goes inside it. The second field is called [[props]]. What goes inside the tag has the name children.',
    },
    {
      kind: 'code',
      heading: 'Tags inside tags',
      language: 'jsx',
      code: `// What you write:
const card = <div><h1>Hi</h1><p>Bye</p></div>;

// Roughly what it becomes:
const same = {
  type: "div",
  props: {
    children: [
      { type: "h1", props: { children: "Hi" } },
      { type: "p", props: { children: "Bye" } },
    ],
  },
};`,
      caption: 'Two things inside a tag become an array of two elements. Each one is an object of its own, so the whole screen is a tree of objects.',
    },
    {
      kind: 'trace',
      heading: 'A component is just a function that gives back an object',
      intro: 'A small model in plain JavaScript. Title plays a component, and toHtml plays React turning an element into a page. Real React builds DOM elements, not text, but the idea is the same.',
      code: `function Title() {
  return { type: "h1", props: { className: "title", children: "Hello" } };
}
function toHtml(element) {
  const p = element.props;
  return "<" + element.type + " class='" + p.className + "'>" + p.children + "</" + element.type + ">";
}
const element = Title();
console.log(typeof element);
console.log(element.type);
console.log(toHtml(element));`,
      steps: [
        { line: 1, say: 'Define the Title component. Nothing runs yet: it is only a function, waiting to be called.', vars: {} },
        { line: 4, say: 'Define toHtml. It plays the part of React, turning a description into a page.', vars: {} },
        { line: 8, say: 'Call Title. It gives back a plain object that describes an h1.', vars: { element: '{ type: "h1", props: { className: "title", children: "Hello" } }' } },
        { line: 9, say: 'The element really is an ordinary object. Nothing is on the page yet.', vars: { element: '{ type: "h1", props: { className: "title", children: "Hello" } }' }, out: 'object' },
        { line: 10, say: 'Its type says which tag to make.', vars: { element: '{ type: "h1", props: { className: "title", children: "Hello" } }' }, out: 'h1' },
        { line: 11, say: 'toHtml reads the object and builds the tag. Notice that className turns back into the HTML class attribute.', vars: { element: '{ type: "h1", props: { className: "title", children: "Hello" } }' }, out: '<h1 class=\'title\'>Hello</h1>' },
      ],
    },
    {
      kind: 'text',
      heading: 'Components use other components',
      body: 'A component can use another component in its JSX, just like a tag. React then calls that one too. This is how a big screen is built from small pieces.\n\nEach component usually lives in its own module. You export it from its file, and import it where you need it.',
    },
    {
      kind: 'code',
      heading: 'Two components in two files',
      language: 'jsx',
      code: `// TopBar.jsx
export function TopBar() {
  return <div className="top-bar"><h1>My Notes</h1></div>;
}

// App.jsx
import { TopBar } from "./TopBar.jsx";

export function App() {
  return (
    <main>
      <TopBar />
      <p>No notes yet.</p>
    </main>
  );
}`,
      caption: 'App uses TopBar like a tag: <TopBar />. When React draws App, it calls TopBar and puts its heading inside main.',
    },
    {
      kind: 'text',
      heading: 'Why the capital letter matters',
      body: 'The tool that reads your JSX looks at the first letter of each tag.\n\n- `<h1 />` has a small letter. Its type becomes the text `"h1"`, so React makes an HTML element.\n- `<TopBar />` has a capital letter. Its type becomes the function `TopBar` itself, so React calls it.',
    },
    {
      kind: 'code',
      heading: 'Starting the app',
      language: 'jsx',
      code: `// main.jsx: runs once, when the page loads
import { createRoot } from "react-dom/client";
import { App } from "./App.jsx";

const root = createRoot(document.getElementById("root"));
root.render(<App />);`,
      caption: 'The page has one empty <div id="root">. createRoot hands it to React, and render draws App inside it. You do this once, at the start.',
    },
    {
      kind: 'pipeline',
      heading: 'From JSX to the screen',
      intro: 'Step through what happens to one small piece of JSX.',
      stages: [
        { name: 'You write JSX', detail: 'Your component gives back a tag, written inside your JavaScript.', view: 'return <h1>Hi</h1>;' },
        { name: 'A tool turns it into a call', detail: 'Before the code runs, each tag becomes an ordinary function call. This is roughly what it looks like.', view: 'return jsx("h1", { children: "Hi" });' },
        { name: 'The call gives back an element', detail: 'When your component runs, the call gives back a plain object: a React element.', view: '{ type: "h1", props: { children: "Hi" } }' },
        { name: 'React creates DOM elements', detail: 'React reads the object and creates a real h1 element in the DOM, with the text Hi.', view: 'document.createElement("h1")' },
        { name: 'The browser draws it', detail: 'The new element is on the page, so the browser draws it. The user sees the heading.', view: 'Hi' },
      ],
    },
    {
      kind: 'code',
      heading: 'For the exercise: a text with quotes in it',
      language: 'js',
      code: `const name = "note";

const tag = '<p class="' + name + '">';
console.log(tag);   // <p class="note">`,
      caption: 'A text in single quotes may hold double quotes. So the double quotes of the HTML are just part of the text.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Where does React run?',
      body: 'JSX needs a tool that turns it into function calls. So real React lives in a project on your own computer. The exercises here use plain JavaScript instead. You build small models that follow the same rules, and see what React does inside.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Component names need a capital letter',
      body: 'If you call your component footer and write `<footer />`, React makes an empty HTML footer element. Your function never runs. A capital letter, `<Footer />`, tells React to call your component.',
    },
    {
      kind: 'summary',
      points: [
        'With React, you describe what the screen should look like. React changes the page to match.',
        'A component is a function with a capital first letter. It gives back JSX.',
        'JSX looks like HTML, but uses className, runs JavaScript inside { }, closes every tag and has one outer element.',
        'JSX becomes plain objects called React elements. React reads them and creates the real DOM elements.',
        'Components use other components like tags. createRoot(...).render(<App />) starts the app, once.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Naming a component with a small first letter, such as navBar.', why: 'React treats a lowercase tag as an HTML element. Your function is never called.', fix: 'Start every component name with a capital letter: NavBar.' },
    { mistake: 'Giving back two elements side by side, such as an h1 followed by a p.', why: 'A component must give back one element. Two side by side is a syntax error.', fix: 'Wrap them in one parent element, or in an empty fragment: <>…</>.' },
    { mistake: 'Writing class="note" in JSX.', why: 'JSX is JavaScript, where class has another meaning. React expects className.', fix: 'Write className="note". For a label, write htmlFor instead of for.' },
  ],
  realWorld: [
    'Big sites, such as online shops and chat apps, are built from hundreds of small components.',
    'Teams often keep one shared set of components, such as Button and Card, so every page looks the same.',
    'Popular website frameworks, such as Next.js, are built on React components, so this way of thinking goes a long way.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'first-elements',
      title: 'Warm-Up: What JSX Becomes',
      brief: 'Write three tiny components. In this model, each one gives back the plain object that its JSX would become.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Look at Hello. Title is the same, with another text: `return { type: "h1", props: { children: "My Notes" } };`.',
        'The setting of a tag is one more field inside props: `props: { className: "big", children: "Save" }`.',
        'Job 3: the curly braces in the JSX mean "the value of unread". So write `children: unread`, without quotes.',
      ],
      starterCode: `// A finished example. The JSX <h1>Hello</h1> becomes this object:
function Hello() {
  return { type: "h1", props: { children: "Hello" } };
}

// 1. Title: give back the object for <h1>My Notes</h1>
function Title() {

}

// 2. SaveButton: the object for <button className="big">Save</button>
function SaveButton() {

}

// 3. Inbox: the object for <p>{unread}</p>
const unread = 3;
function Inbox() {

}

console.log(Title());
console.log(SaveButton());
console.log(Inbox());
`,
      tests: [
        reactCheck('t1', 'Title describes an h1 with the text My Notes', 'const e = Title(); isElement(e, "h1"); must(e.props.children === "My Notes", "children is " + show(e.props.children) + ".");'),
        reactCheck('t2', 'SaveButton describes a button with the text Save', 'const e = SaveButton(); isElement(e, "button"); must(e.props.children === "Save", "children is " + show(e.props.children) + ".");'),
        reactCheck('t3', 'The button has the className big', 'const e = SaveButton(); isElement(e, "button"); must(e.props.className === "big", "className is " + show(e.props.className) + ".");'),
        reactCheck('t4', 'Inbox describes a p that holds the value of unread', 'const e = Inbox(); isElement(e, "p"); must(e.props.children === unread, "children is " + show(e.props.children) + ", but unread is " + unread + ".");'),
      ],
      solution: `// A finished example. The JSX <h1>Hello</h1> becomes this object:
function Hello() {
  return { type: "h1", props: { children: "Hello" } };
}

function Title() {
  return { type: "h1", props: { children: "My Notes" } };
}

function SaveButton() {
  return { type: "button", props: { className: "big", children: "Save" } };
}

const unread = 3;
function Inbox() {
  return { type: "p", props: { children: unread } };
}

console.log(Title());
console.log(SaveButton());
console.log(Inbox());
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'match',
      id: 'jsx-rules',
      title: 'JSX or HTML?',
      brief: 'Each card is something you want to do in JSX. Drop it on the JSX rule that makes it work.',
      difficulty: 1,
      xp: 80,
      hints: [
        'Two cards are about attributes that JSX spells differently.',
        'Curly braces are for showing the value of JavaScript.',
        'Tags that have no closing tag in HTML need a slash in JSX.',
      ],
      targets: [
        { id: 'classname', label: 'className', detail: 'Instead of class' },
        { id: 'htmlfor', label: 'htmlFor', detail: 'Instead of for on a label' },
        { id: 'braces', label: '{ }', detail: 'Show a JavaScript value' },
        { id: 'close', label: 'Close the tag', detail: 'Such as <br />' },
        { id: 'wrap', label: 'One outer element', detail: 'Wrap things that sit side by side' },
        { id: 'capital', label: 'Capital letter', detail: 'For your own components' },
      ],
      cards: [
        { id: 'c1', label: 'Make the CSS rule .card apply to a div', targetId: 'classname', wrongFeedback: 'This is about the class attribute, which JSX spells differently.' },
        { id: 'c2', label: 'Make a label point at the input whose id is email', targetId: 'htmlfor', wrongFeedback: 'A label uses the for attribute in HTML. JSX spells it differently.' },
        { id: 'c3', label: 'Show the value of the variable total', targetId: 'braces', wrongFeedback: 'Showing a JavaScript value needs curly braces.' },
        { id: 'c4', label: 'Show 2 + 2 worked out as 4', targetId: 'braces', wrongFeedback: 'A sum is a JavaScript expression, so it goes inside curly braces.' },
        { id: 'c5', label: 'Add a line break with br', targetId: 'close', wrongFeedback: 'br has no closing tag in HTML. In JSX every tag must be closed.' },
        { id: 'c6', label: 'Add a picture with img', targetId: 'close', wrongFeedback: 'img has no closing tag in HTML. JSX needs the slash: <img />.' },
        { id: 'c7', label: 'Give back an h1 and a p, side by side', targetId: 'wrap', wrongFeedback: 'A component gives back exactly one element.' },
        { id: 'c8', label: 'Use your component navBar, which React treats like an HTML tag', targetId: 'capital', wrongFeedback: 'React decides between your component and an HTML tag by the first letter.' },
      ],
    },
    {
      kind: 'code',
      id: 'elements-lab',
      title: 'Build Elements by Hand',
      brief: 'Write a tiny model of React in plain JavaScript: a function that makes element objects, a component that uses it, and a function that turns an element into HTML text.',
      difficulty: 2,
      xp: 140,
      hints: [
        'el only needs one line: return { type: type, props: { className: className, children: children } };',
        'Badge is a component, so it gives back an element: return el("span", "badge", "New");',
        'In toHtml, read element.type, element.props.className and element.props.children, and join them with +.',
        'The finished text for Badge is <span class="badge">New</span>. Use single quotes around the parts that hold double quotes.',
      ],
      starterCode: `// A tiny model of React. Real React elements carry a few more fields.

// 1. el(type, className, children): give back an element object:
//      { type: type, props: { className: className, children: children } }
function el(type, className, children) {
  // your code here
}

// 2. Badge(): a component. It gives back the element for
//      <span className="badge">New</span>
//    Use el to make it.
function Badge() {
  // your code here
}

// 3. toHtml(element): turn an element into HTML text.
//    The children are always text here. className becomes class.
//      toHtml(el("p", "note", "Hi")) gives <p class="note">Hi</p>
function toHtml(element) {
  // your code here
}

console.log(toHtml(Badge()));
`,
      tests: [
        reactCheck('t1', 'el gives back an object with the right type', 'isElement(el("p", "note", "Hi"), "p");'),
        reactCheck('t2', 'el puts the class and the children inside props', 'const e = el("p", "note", "Hi"); isElement(e, "p"); must(e.props.className === "note" && e.props.children === "Hi", "For el(\\"p\\", \\"note\\", \\"Hi\\"), props is " + show(e.props) + ".");'),
        reactCheck('t3', 'Badge gives back a span element with the class badge and the text New', 'const e = Badge(); isElement(e, "span"); must(e.props.className === "badge" && e.props.children === "New", "props is " + show(e.props) + ".");'),
        reactCheck('t4', 'toHtml turns a p element into <p class="note">Hi</p>', `const e = { type: "p", props: { className: "note", children: "Hi" } }; const got = toHtml(e); must(got !== undefined, "It gave back undefined. Is there a return?"); must(got === '<p class="note">Hi</p>', "It gave back: " + got);`),
        reactCheck('t5', 'toHtml works for any type of element', `const e = { type: "h2", props: { className: "big", children: "Menu" } }; const got = toHtml(e); must(got !== undefined, "It gave back undefined. Is there a return?"); must(got === '<h2 class="big">Menu</h2>', "For an h2 with the class big and the text Menu, it gave back: " + got);`),
        reactCheck('t6', 'toHtml(Badge()) gives <span class="badge">New</span>', `const e = Badge(); isElement(e, "span"); const got = toHtml(e); must(got !== undefined, "toHtml gave back undefined. Is there a return?"); must(got === '<span class="badge">New</span>', "It gave back: " + got);`),
      ],
      solution: `// A tiny model of React. Real React elements carry a few more fields.

function el(type, className, children) {
  return { type: type, props: { className: className, children: children } };
}

function Badge() {
  return el("span", "badge", "New");
}

function toHtml(element) {
  const p = element.props;
  return '<' + element.type + ' class="' + p.className + '">' + p.children + '</' + element.type + '>';
}

console.log(toHtml(Badge()));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'components-check',
      title: 'Read the JSX',
      brief: 'Read small components and decide what React does with them.',
      difficulty: 2,
      xp: 100,
      passThreshold: 0.8,
      hints: ['Only what is inside curly braces is run as JavaScript.', 'React tells components from HTML tags by the first letter.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'What is wrong with this component?',
          code: 'function Profile() {\n  return (\n    <h2>Ada</h2>\n    <p>Engineer</p>\n  );\n}',
          codeLanguage: 'jsx',
          options: [
            { id: 'a', text: 'It gives back two elements side by side. Wrap them in one parent, such as a div or <>…</>.' },
            { id: 'b', text: 'p elements are not allowed in JSX.', feedback: 'Any HTML element works in JSX. The problem is that there are two at the top.' },
            { id: 'c', text: 'The name Profile must start with a small letter.', feedback: 'It is the other way round: component names start with a capital letter.' },
            { id: 'd', text: 'The round brackets are not allowed.', feedback: 'Round brackets are fine. They let the JSX run over several lines.' },
          ],
          correct: ['a'],
          explanation: 'A component gives back exactly one element. Wrap the h2 and the p in a div, or in an empty fragment <>…</>, which adds nothing to the page.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'You wrote a component named footer and used it as <footer />. The page shows an empty footer element, without your text. Why?',
          options: [
            { id: 'a', text: 'A lowercase tag means an HTML element, so React never calls your function.' },
            { id: 'b', text: 'The component must be imported twice.', feedback: 'Importing once is enough. The problem is the first letter of the name.' },
            { id: 'c', text: 'Components cannot give back a footer element.', feedback: 'They can give back any element. React simply did not call your component.' },
          ],
          correct: ['a'],
          explanation: 'Rename it Footer and write <Footer />. The capital letter tells React to call your function.',
        },
        {
          id: 'q3', type: 'choice', style: 'predict-output',
          prompt: 'What text appears on the page?',
          code: 'const count = 3;\n\nfunction Inbox() {\n  return <p>{count} + 1 messages</p>;\n}',
          codeLanguage: 'jsx',
          options: [
            { id: 'a', text: '3 + 1 messages' },
            { id: 'b', text: '4 messages', feedback: 'Only what is inside the curly braces is run. The + 1 is outside them, so it is plain text.' },
            { id: 'c', text: '{count} + 1 messages', feedback: 'Curly braces are replaced by the value of what is inside them.' },
          ],
          correct: ['a'],
          explanation: 'React shows the value of count, then the plain text " + 1 messages". To show 4, the sum must be inside the braces: {count + 1}.',
        },
        {
          id: 'q4', type: 'choice', style: 'code-reading',
          prompt: 'Which line is correct JSX?',
          options: [
            { id: 'a', text: '<p class="note">Hi</p>', feedback: 'JSX uses className, because class already means something in JavaScript.' },
            { id: 'b', text: '<p className="note">Hi</p>' },
            { id: 'c', text: '<br>', feedback: 'Every tag must be closed in JSX: <br />.' },
            { id: 'd', text: '<img src="cat.png">', feedback: 'img must be closed in JSX: <img src="cat.png" />.' },
          ],
          correct: ['b'],
          explanation: 'JSX writes the class attribute as className, and closes every tag.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept',
          prompt: 'What does a piece of JSX, such as <h1>Hi</h1>, become when the code runs?',
          options: [
            { id: 'a', text: 'A plain object that describes what to draw: its type and what goes inside it' },
            { id: 'b', text: 'A real DOM element, already on the page', feedback: 'It is only a description. React creates the real DOM elements from it.' },
            { id: 'c', text: 'A string of HTML text', feedback: 'It is an object, not text. React builds DOM elements from the object.' },
          ],
          correct: ['a'],
          explanation: 'JSX becomes a React element: a plain object such as { type: "h1", props: { children: "Hi" } }. React reads it and makes the page match.',
        },
        {
          id: 'q6', type: 'fill', style: 'fill-gap',
          prompt: 'Fill the gap so the paragraph shows the value of the variable city.',
          code: 'const city = "Paris";\n\nfunction Home() {\n  return <p>You live in ____</p>;\n}',
          codeLanguage: 'jsx',
          accept: ['{city}', '{ city }'],
          explanation: 'Curly braces run JavaScript inside JSX. {city} shows "Paris".',
        },
      ],
    },
  ],
  masteryRequires: ['elements-lab', 'components-check'],
};

/* ================================================================== */
/* react.props                                                          */
/* ================================================================== */

const props: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Pass props to a component, with quotes for text and curly braces for every other value.' },
    { id: 'o2', text: 'Read props in a component with destructuring, and give a prop a default value.' },
    { id: 'o3', text: 'Explain why a component must never change its props, and which way data flows.' },
    { id: 'o4', text: 'Build a list from an array with map, giving every item a key.' },
  ],
  newTerms: [
    { term: 'props', plain: 'The inputs a component gets from the component that uses it. You write them like HTML attributes, and they arrive as one object.', concept: 'props' },
    { term: 'parent', plain: 'A component that uses another component in its JSX. The one it uses is its child.' },
    { term: 'destructuring', plain: 'A short way to take properties out of an object into variables with the same names: `const { label } = props;`.' },
    { term: 'default value', plain: 'A value a parameter uses when nothing was passed for it, such as `size = "medium"`.' },
    { term: 'read-only', plain: 'Something you may look at, but must not change.' },
    { term: 'one-way data flow', plain: 'Data travels down only: from a parent to its children, through props.' },
    { term: 'key', plain: 'A special attribute for each item of a list, such as key={drink.id}. Each item needs a different one, so React can tell the items apart.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Props are like an order slip at a café',
      intro: 'At a café, you fill in an order slip. The barista reads it and makes your drink. The barista follows the slip, but never rewrites it.',
      pairs: [
        { icon: '☕', everyday: 'The barista, who knows how to make any coffee', idea: 'A component, which knows how to draw one kind of thing' },
        { icon: '📝', everyday: 'The order slip: "large, oat milk, for Ada"', idea: '[[props]]: the inputs written on the component, such as size="large"' },
        { icon: '🙋', everyday: 'You hand the slip over the counter', idea: 'A [[parent]] component passes props down to its child' },
        { icon: '🚫', everyday: 'The barista never crosses out your order', idea: 'A component must never change its props: they are [[read-only]]' },
        { icon: '🥛', everyday: 'No milk written? The barista uses the usual milk', idea: 'A [[default value]] fills in a prop that was not given' },
      ],
      limits: 'A barista might make each coffee a little differently. A component should give exactly the same result for the same props, every time. And props travel one way only: from parent to child.',
    },
    {
      kind: 'text',
      heading: 'Inputs for components',
      body: 'A component without inputs always shows the same thing. [[props|Props]] change that. You write them on the component like HTML attributes.\n\nReact collects them into one object, and passes that object to your function. So one component can show many different things.',
    },
    {
      kind: 'code',
      heading: 'One component, two badges',
      language: 'jsx',
      code: `// The child: it gets every prop in one object
function Badge(props) {
  return <span className="badge">{props.label}</span>;
}

// The parent: it passes a label to each Badge
function Shop() {
  return (
    <div>
      <Badge label="New" />
      <Badge label="Sale" />
    </div>
  );
}`,
      caption: 'React calls Badge twice: once with { label: "New" }, and once with { label: "Sale" }. One component gives two results.',
    },
    {
      kind: 'text',
      heading: 'Taking an object apart',
      body: 'Writing props.label again and again gets long. Most React code uses [[destructuring]] instead: a short way to take properties out of an object. It works with every object, so look at an ordinary one first.',
    },
    {
      kind: 'code',
      heading: 'The long way, then the short way',
      language: 'js',
      code: `const user = { name: "Ada", city: "Paris" };

// The long way: one line for each property
const longName = user.name;
const longCity = user.city;
console.log(longName, longCity);   // Ada Paris

// The short way: both in one line
const { name, city } = user;
console.log(name, city);           // Ada Paris`,
      caption: 'Curly braces on the left of = mean "take these properties out". The new variables get the names of the properties. The object itself does not change.',
    },
    {
      kind: 'code',
      heading: 'The same with props, in three steps',
      language: 'jsx',
      code: `// 1. What you know
function Badge(props) {
  return <span className={props.color}>{props.label}</span>;
}

// 2. Take the props out first
function Badge2(props) {
  const { label, color } = props;
  return <span className={color}>{label}</span>;
}

// 3. Take them out right in the round brackets
function Badge3({ label, color }) {
  return <span className={color}>{label}</span>;
}`,
      caption: 'All three do the same. You will see the third way most often. Now label and color are ordinary variables inside the function.',
    },
    {
      kind: 'text',
      heading: 'Quotes for text, braces for everything else',
      body: '- Text goes in quotes: `label="New"`.\n- Every other value goes in curly braces: `count={3}`, `done={true}`, `tags={["tea", "jam"]}`.\n- An object needs two pairs: `user={{ name: "Ada" }}`. The outer braces mean "JavaScript here". The inner ones make the object.',
    },
    {
      kind: 'code',
      heading: 'When a prop is missing',
      language: 'js',
      code: `function Button({ label, size = "medium" }) {
  return label + ", " + size;
}

console.log(Button({ label: "Save", size: "big" }));   // Save, big
console.log(Button({ label: "Save" }));                // Save, medium`,
      caption: 'A prop that nobody passes is undefined. A [[default value]] fills the gap. The = here means "if nothing comes in, use this". (In this model, Button gives back text.)',
    },
    {
      kind: 'trace',
      heading: 'What each prop really holds',
      intro: 'In JSX you write `<Stars count={3} />`. React then calls `Stars({ count: 3 })`. Here we call the functions ourselves. They give back text instead of JSX, so you can watch what each prop does.',
      code: `function Stars(props) {
  return "Stars: " + (props.count + 1);
}
function Badge({ label, size = "medium" }) {
  return label + " (" + size + ")";
}
console.log(Stars({ count: 3 }));
console.log(Stars({ count: "3" }));
console.log(Badge({ label: "New" }));
console.log(Badge({ label: "Sale", size: "large" }));`,
      steps: [
        { line: 1, say: 'Define Stars. It reads the count prop and adds one.' },
        { line: 4, say: 'Define Badge. Destructuring takes out label and size. If no size arrives, it falls back to "medium".' },
        { line: 7, say: 'This is what `<Stars count={3} />` does. count is the number 3, so 3 + 1 gives 4.', out: 'Stars: 4' },
        { line: 8, say: 'This is what `<Stars count="3" />` does. The quotes make count the text "3". Text + 1 sticks a 1 on the end.', out: 'Stars: 31' },
        { line: 9, say: 'No size was passed, so size would be undefined. The default value "medium" is used instead.', out: 'New (medium)' },
        { line: 10, say: 'A size was passed, so the default value is not used.', out: 'Sale (large)' },
      ],
    },
    {
      kind: 'text',
      heading: 'Read-only, and pure',
      body: 'Props belong to the [[parent]]. A component must treat them as [[read-only]]: look, but never change. While you develop, React even locks the props object. Changing a prop stops your code with an error.\n\nThis keeps components pure, like the pure functions you met earlier: the same props always give the same result. If you need a different value, make a new variable.',
    },
    {
      kind: 'code',
      heading: 'A new variable, not a changed prop',
      language: 'jsx',
      code: `function Title({ text }) {
  const loud = text.toUpperCase();   // "Notes" becomes "NOTES"
  return <h1>{loud}</h1>;
}`,
      caption: '`toUpperCase()` gives back the same text in capital letters. It leaves the old text as it was, so the prop stays untouched.',
    },
    {
      kind: 'sequence',
      heading: 'Data flows down',
      intro: 'Follow a user\'s photo from App, through ProfileCard, down to Avatar. This is [[one-way data flow]].',
      lanes: [
        { id: 'app', label: 'App', icon: '🏠', sub: 'holds the user' },
        { id: 'card', label: 'ProfileCard', icon: '📇', sub: 'child of App' },
        { id: 'avatar', label: 'Avatar', icon: '🖼️', sub: 'child of ProfileCard' },
      ],
      steps: [
        { from: 'app', label: 'Holds the user', note: 'App has the data: the name "Ada" and the photo "ada.png". It is the parent at the top.' },
        { from: 'app', to: 'card', label: 'user={user}', note: 'App passes the whole user object down, as a prop called user.' },
        { from: 'card', label: 'Shows the name', note: 'ProfileCard reads user.name and shows "Ada". It only reads. It changes nothing.', tone: 'good' },
        { from: 'card', to: 'avatar', label: 'photo={user.photo}', note: 'ProfileCard passes just the photo on to its own child.' },
        { from: 'avatar', label: 'Draws the picture', note: 'Avatar gets { photo: "ada.png" } and shows the picture.', tone: 'good' },
        { from: 'avatar', label: 'props.photo = "bob.png"', note: 'Avatar tries to change its prop. That is not allowed: props belong to the parent. While you develop, React stops with an error.', tone: 'bad' },
        { from: 'app', label: 'Changes start at the top', note: 'To show another photo, the change must happen where the data lives, in App. The next lesson shows how.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Lists from arrays',
      body: 'Curly braces can also hold an array of JSX. React shows its items in order. So to show a list, you turn an array of data into an array of JSX.\n\nEach item needs a [[key]]: a value that is different for every item, usually an id from the data. React uses keys to tell the items apart. A later lesson shows exactly why.',
    },
    {
      kind: 'code',
      heading: 'The long way: a loop',
      language: 'jsx',
      code: `const drinks = [
  { id: 1, name: "Tea" },
  { id: 2, name: "Coffee" },
];

function DrinkList() {
  const rows = [];
  for (const drink of drinks) {
    rows.push(<li key={drink.id}>{drink.name}</li>);
  }
  return <ul>{rows}</ul>;
}`,
      caption: 'The loop builds one li for each drink. Then the curly braces put them all inside the ul.',
    },
    {
      kind: 'code',
      heading: 'The short way: map',
      language: 'jsx',
      code: `function DrinkList() {
  return (
    <ul>
      {drinks.map((drink) => (
        <li key={drink.id}>{drink.name}</li>
      ))}
    </ul>
  );
}`,
      caption: 'This does the same as the loop. map gives back a new array with one li for each drink. The round bracket after => lets the JSX start on a new line. React keeps the key for itself, so a component never finds it in its props.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Quotes make text',
      body: '`count="3"` passes the text "3", not the number 3. Text behaves differently: "3" + 1 gives "31". Use curly braces for anything that is not text: `count={3}`.',
    },
    {
      kind: 'summary',
      points: [
        'Props are a component\'s inputs. You write them like attributes, and the component gets them as one object.',
        'Text goes in quotes. Numbers, true and false, arrays, objects and other values go in curly braces.',
        'Data flows one way: from parent to child. A component must never change its own props.',
        'Destructuring takes props out by name. A default value fills in a prop that was not given.',
        'Build lists with map, and give every item a key that is different for each item.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Changing a prop inside the component, such as props.label = "Hi".', why: 'Props belong to the parent. While you develop, React locks them, so this stops with an error. It also breaks "same props, same result".', fix: 'Make a new variable from the prop, and show that one: const loud = props.label.toUpperCase();' },
    { mistake: 'Writing count="3" when you mean the number 3.', why: 'Quotes always pass text. Sums then glue text together: "3" + 1 gives "31".', fix: 'Put numbers, true and false, and every other value in curly braces: count={3}.' },
    { mistake: 'Leaving out the key when you build a list with map.', why: 'React cannot tell the items apart, and it shows a warning in the console.', fix: 'Give each item a key from its data, such as key={item.id}.' },
  ],
  realWorld: [
    'Design teams often build one Button component, then use it everywhere with props such as size and colour.',
    'Online shops draw every product card with one ProductCard component. The name, price and photo are passed as props.',
    'React Developer Tools, a browser add-on, shows the props of every component on the page. It is the first place to look when something shows the wrong thing.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'props-lab',
      title: 'Components with Inputs',
      brief: 'Write three small components that read their props. In this model they give back text instead of JSX, so you can run them. None of them may change its props.',
      difficulty: 2,
      xp: 150,
      hints: [
        'Greeting: return "Hello, " + props.name + "!";',
        'PriceTag: give currency a default value in the brackets: function PriceTag({ amount, currency = "EUR" }).',
        'ItemList: map gives back a new array and leaves the old one alone: return items.map((name) => "- " + name);',
        'Do not write into props or into items. Make new values instead.',
      ],
      starterCode: `// A small model: these components give back text instead of JSX,
// so you can run them here. React would call each one with a props object.
// Rule: never change the props object, or anything inside it.

// 1. Greeting(props): give back "Hello, " + the name prop + "!"
//      Greeting({ name: "Ada" }) gives "Hello, Ada!"
function Greeting(props) {
  // your code here
}

// 2. PriceTag({ amount, currency }): give back the amount, a space,
//    then the currency. When no currency is given, use "EUR".
//      PriceTag({ amount: 5 }) gives "5 EUR"
function PriceTag({ amount, currency }) {
  // your code here
}

// 3. ItemList({ items }): items is an array of names.
//    Give back a NEW array with "- " in front of each name.
//      ItemList({ items: ["tea", "milk"] }) gives ["- tea", "- milk"]
//    Do not change the items array: it belongs to the parent.
function ItemList({ items }) {
  // your code here
}

console.log(Greeting({ name: "Ada" }));
console.log(PriceTag({ amount: 5 }));
console.log(ItemList({ items: ["tea", "milk"] }));
`,
      tests: [
        reactCheck('t1', 'Greeting uses the name prop', 'gave(Greeting({ name: "Ada" }), "Hello, Ada!", "For Ada, it"); gave(Greeting({ name: "Bo" }), "Hello, Bo!", "For Bo, it");'),
        givesBack('t2', 'PriceTag({ amount: 12, currency: "USD" })', '12 USD', 'PriceTag shows the amount and the currency it is given'),
        givesBack('t3', 'PriceTag({ amount: 5 })', '5 EUR', 'PriceTag uses "EUR" when no currency is given'),
        reactCheck('t4', 'PriceTag works with a locked props object, so it never writes into its props', 'gave(PriceTag(Object.freeze({ amount: 7 })), "7 EUR");'),
        givesBack('t5', 'ItemList({ items: ["tea", "milk"] })', ['- tea', '- milk'], 'ItemList gives back a new array with "- " before each name'),
        reactCheck('t6', 'ItemList leaves the parent\'s array exactly as it was', 'const items = ["tea", "jam"]; const got = ItemList({ items: items }); must(show(items) === show(["tea", "jam"]), "The parent\'s array is now " + show(items) + "."); must(got !== items, "It gave back the parent\'s own array. Make a new one.");'),
        reactCheck('t7', 'Same props, same result: calling ItemList twice gives the same names', 'const p = { items: ["a"] }; gave(ItemList(p), ["- a"], "The first call"); gave(ItemList(p), ["- a"], "The second call");'),
      ],
      solution: `// A small model: these components give back text instead of JSX,
// so you can run them here. React would call each one with a props object.

function Greeting(props) {
  return "Hello, " + props.name + "!";
}

function PriceTag({ amount, currency = "EUR" }) {
  return amount + " " + currency;
}

function ItemList({ items }) {
  return items.map((name) => "- " + name);
}

console.log(Greeting({ name: "Ada" }));
console.log(PriceTag({ amount: 5 }));
console.log(ItemList({ items: ["tea", "milk"] }));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'keyed-list',
      title: 'A List with Keys',
      brief: 'Turn a list of drinks into a list of elements, each with its own key. In this model, components give back plain objects instead of JSX.',
      difficulty: 2,
      xp: 70,
      hints: [
        'Row reads two props: `return { type: "li", key: drink.id, props: { children: drink.name } };`.',
        'DrinkList makes the children first: `const rows = drinks.map((drink) => Row({ drink: drink }));`.',
        'Then put the array inside a ul: `return { type: "ul", props: { children: rows } };`.',
      ],
      starterCode: `const allDrinks = [
  { id: "t1", name: "Tea" },
  { id: "c2", name: "Coffee" },
];

// 1. Row gets one drink as a prop. Give back the object for
//      <li key={drink.id}>{drink.name}</li>
//    The key has a place of its own, beside type and props:
//      { type: "li", key: ..., props: { children: ... } }
function Row({ drink }) {

}

// 2. DrinkList gets an array of drinks. Give back an object of type "ul".
//    Its children are an array with one Row for each drink.
//    Call Row yourself here: Row({ drink: drink }). Real React does it for you.
function DrinkList({ drinks }) {

}

console.log(Row({ drink: allDrinks[0] }));
console.log(DrinkList({ drinks: allDrinks }));
`,
      tests: [
        reactCheck('t1', 'Row describes an li with the name of the drink', 'const e = Row({ drink: { id: "m9", name: "Milk" } }); isElement(e, "li"); must(e.props.children === "Milk", "For Milk, children is " + show(e.props.children) + ".");'),
        reactCheck('t2', 'The key of a row is the id of its drink', 'const e = Row({ drink: { id: "m9", name: "Milk" } }); isElement(e, "li"); must(e.key === "m9", "For the id \\"m9\\", the key is " + show(e.key) + ".");'),
        reactCheck('t3', 'DrinkList describes a ul with one row for each drink', 'const e = DrinkList({ drinks: allDrinks }); isElement(e, "ul"); const rows = e.props.children; must(Array.isArray(rows), "children is " + show(rows) + ", not an array."); must(rows.length === 2, "For 2 drinks, there are " + rows.length + " rows."); isElement(rows[0], "li"); must(rows[0].props.children === "Tea" && rows[1].props.children === "Coffee", "The rows are " + show(rows) + ".");'),
        reactCheck('t4', 'Every row in the list has a different key', 'const e = DrinkList({ drinks: [{ id: "a", name: "Tea" }, { id: "b", name: "Tea" }] }); isElement(e, "ul"); const keys = e.props.children.map((row) => row.key); must(show(keys) === show(["a", "b"]), "For the ids a and b, the keys are " + show(keys) + ".");'),
      ],
      solution: `const allDrinks = [
  { id: "t1", name: "Tea" },
  { id: "c2", name: "Coffee" },
];

function Row({ drink }) {
  return { type: "li", key: drink.id, props: { children: drink.name } };
}

function DrinkList({ drinks }) {
  const rows = drinks.map((drink) => Row({ drink: drink }));
  return { type: "ul", props: { children: rows } };
}

console.log(Row({ drink: allDrinks[0] }));
console.log(DrinkList({ drinks: allDrinks }));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'props-check',
      title: 'Prop Check',
      brief: 'Read components that use props, and decide what they show and what is wrong.',
      difficulty: 2,
      xp: 100,
      passThreshold: 0.8,
      hints: ['Quotes always pass text. Curly braces pass any JavaScript value.', 'A component only reads its props. It never changes them.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'predict-output',
          prompt: 'What does the page show?',
          code: 'function Stars(props) {\n  return <p>{props.count + 1} stars</p>;\n}\n\n// Somewhere else:\n<Stars count="4" />',
          codeLanguage: 'jsx',
          options: [
            { id: 'a', text: '41 stars' },
            { id: 'b', text: '5 stars', feedback: 'That needs count={4}. With quotes, count is the text "4", so + 1 glues a 1 on the end.' },
            { id: 'c', text: '4 + 1 stars', feedback: 'The sum is inside the braces, so it is worked out. The surprise comes from the kind of value count holds.' },
            { id: 'd', text: 'Nothing: React stops with an error', feedback: 'Adding text and a number is allowed in JavaScript. It just glues them together.' },
          ],
          correct: ['a'],
          explanation: 'count="4" passes the text "4". "4" + 1 gives "41". Write count={4} to pass the number.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'What is wrong with this component?',
          code: 'function Title(props) {\n  props.text = props.text.toUpperCase();\n  return <h1>{props.text}</h1>;\n}',
          codeLanguage: 'jsx',
          options: [
            { id: 'a', text: 'It changes a prop. Props are read-only, so it should make a new variable instead.' },
            { id: 'b', text: 'toUpperCase cannot be used in a component.', feedback: 'Any JavaScript works in a component. The problem is writing into props.' },
            { id: 'c', text: 'An h1 needs a className.', feedback: 'className is optional. The problem is on the line above.' },
          ],
          correct: ['a'],
          explanation: 'Write const loud = props.text.toUpperCase(); and show {loud}. The props object stays as the parent gave it. While you develop, React locks props, so the original line stops with an error.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'App holds the user. Avatar sits inside ProfileCard, which sits inside App. Avatar needs the user\'s photo. How does the photo get there?',
          options: [
            { id: 'a', text: 'App passes it to ProfileCard as a prop, and ProfileCard passes it on to Avatar.' },
            { id: 'b', text: 'Avatar reads it from App\'s props.', feedback: 'A component only sees its own props. Data is passed down one level at a time.' },
            { id: 'c', text: 'Avatar sets its own photo prop.', feedback: 'Props come from the parent, and a component never changes them.' },
          ],
          correct: ['a'],
          explanation: 'Data flows one way, from parent to child. Each level passes on what the level below needs.',
        },
        {
          id: 'q4', type: 'choice', style: 'code-reading',
          prompt: 'Which line passes the number 2 as count?',
          options: [
            { id: 'a', text: '<Cart count="2" />', feedback: 'The quotes make it the text "2".' },
            { id: 'b', text: '<Cart count={2} />' },
            { id: 'c', text: '<Cart count=2 />', feedback: 'JSX needs quotes or curly braces around every value. This line is a syntax error.' },
            { id: 'd', text: '<Cart {count: 2} />', feedback: 'Props are written like attributes: the name, an equals sign, then the value.' },
          ],
          correct: ['b'],
          explanation: 'Curly braces pass a JavaScript value. {2} is the number 2.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept',
          prompt: 'Why does each li in a list made with map need a key?',
          options: [
            { id: 'a', text: 'So React can tell the items apart. Each key must be different, such as an id from the data.' },
            { id: 'b', text: 'To set the order on the screen.', feedback: 'The order comes from the array. A key only names an item.' },
            { id: 'c', text: 'To style the items with CSS.', feedback: 'That is what className does. A key is only for React.' },
            { id: 'd', text: 'Keys are optional, and React never mentions them.', feedback: 'Without keys, React shows a warning in the console.' },
          ],
          correct: ['a'],
          explanation: 'Keys let React tell list items apart. Use a value that is different for every item, such as its id.',
        },
        {
          id: 'q6', type: 'fill', style: 'fill-gap',
          prompt: 'Fill the gap with destructuring, so the function can use label directly.',
          code: 'function Badge(____) {\n  return <span>{label}</span>;\n}',
          codeLanguage: 'jsx',
          accept: ['{ label }', '{label}'],
          explanation: '{ label } takes the label property out of the props object, into a variable called label.',
        },
      ],
    },
  ],
  masteryRequires: ['props-lab', 'props-check'],
};

/* ================================================================== */
/* react.state                                                          */
/* ================================================================== */

const state: Lesson = {
  estimatedMinutes: 65,
  objectives: [
    { id: 'o1', text: 'Explain why a normal variable cannot remember a value between renders, and what state does instead.' },
    { id: 'o2', text: 'Predict the value shown after several set function calls, with values and with updater functions.' },
    { id: 'o3', text: 'Fix code that changes a state array or object in place, by making a new one.' },
    { id: 'o4', text: 'Pass an event handler to a button without calling it.' },
  ],
  newTerms: [
    { term: 'render', plain: 'One call of your component function. React calls it to find out what the screen should show now.' },
    { term: 'state', plain: 'Data a component remembers between renders, such as a count. When it changes, React draws the component again.', concept: 'react-state' },
    { term: 'useState', plain: 'A function from React that gives a component one piece of state. It gives back the current value and a set function.', concept: 'react-state' },
    { term: 'set function', plain: 'The second thing useState gives back, such as setCount. Calling it asks React to render again with a new value.' },
    { term: 'event handler', plain: 'A function you give React to run when something happens on the page, such as a click on a button.', concept: 'events' },
    { term: 'snapshot', plain: 'The values fixed at one moment. Inside one render, state never changes.' },
    { term: 'updater function', plain: 'A function you pass to a set function, such as (c) => c + 1. React calls it with the latest value to work out the next one.', concept: 'updater-function' },
    { term: 'Object.is', plain: 'Compares two values. For arrays and objects, it is true only when both are the very same object, not two that look alike.', concept: 'object-is' },
    { term: 'spread', plain: 'Three dots that copy every item of an array, or every property of an object, into a new one: [...items, "jam"].', concept: 'copying' },
    { term: 'instance', plain: 'One use of a component on the page. Two <Counter /> tags make two instances, and each has its own state.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'State is like a whiteboard in a meeting room',
      intro: 'A team meets in the same room every day. Notes on scrap paper go in the bin after each meeting. The whiteboard on the wall stays. State is that whiteboard.',
      pairs: [
        { icon: '📝', everyday: 'Notes on scrap paper, binned after each meeting', idea: 'Normal variables: made fresh each time React calls your component' },
        { icon: '📋', everyday: 'The whiteboard that stays in the room', idea: '[[state]]: memory React keeps for your component' },
        { icon: '🙋', everyday: 'Asking the secretary to write a new number on the board', idea: 'Calling the [[set function]], such as setCount(5)' },
        { icon: '📅', everyday: 'The secretary updates the board, then calls a new meeting', idea: 'React stores the new value, then [[render|renders]] the component again' },
        { icon: '📸', everyday: 'During a meeting, everyone works from a photo of the board', idea: 'Inside one render, state is a [[snapshot]]: it does not change' },
      ],
      limits: 'In a real office, someone could wipe the board in the middle of a meeting. In React, state only changes through its set function. And the new meeting starts a moment after you ask, not at once.',
    },
    {
      kind: 'text',
      heading: 'Why a normal variable is not enough',
      body: 'Here is a button that should count clicks. It always shows 0. Read it, then see the two problems below it.',
    },
    {
      kind: 'code',
      heading: 'A counter that does not count',
      language: 'jsx',
      code: `function Counter() {
  let count = 0;                 // made fresh on every render

  function handleClick() {
    count = count + 1;           // changes only this copy
  }

  return <button onClick={handleClick}>Clicked {count} times</button>;
}`,
      caption: 'Every click runs handleClick, but the button keeps showing 0.',
    },
    {
      kind: 'text',
      heading: 'Two problems',
      body: '- Changing a normal variable tells React nothing. React does not know it should draw the button again.\n- Even if React called Counter again, the first line would set count back to 0.\n\nYou need memory that lasts between calls, and a way to tell React to draw again. That is [[state]].\n\nThe onClick attribute takes an [[event handler]]: a function React runs when the button is clicked.',
    },
    {
      kind: 'code',
      heading: 'A counter with state',
      language: 'jsx',
      code: `import { useState } from "react";

function Counter() {
  const [count, setCount] = useState(0);   // start at 0

  function handleClick() {
    setCount(count + 1);                   // ask for a new render with count + 1
  }

  return <button onClick={handleClick}>Clicked {count} times</button>;
}`,
      caption: 'Now each click adds one. React keeps count between renders.',
    },
    {
      kind: 'text',
      heading: 'How useState works',
      body: '[[useState]] gives back an array with two things in it:\n\n- count is the current value. On the first [[render]] it is 0, the value you passed in.\n- setCount is the [[set function]]. Calling it asks React to render Counter again, with the new value.\n\nYou choose both names. Most people write the second one as "set" plus the first one: city and setCity.\n\nOn the next render, `useState(0)` does not start again from 0. React hands back the value it kept.',
    },
    {
      kind: 'code',
      heading: 'The square brackets on the left',
      language: 'js',
      code: `const pair = ["tea", 3];

// The long way
const firstThing = pair[0];
const secondThing = pair[1];
console.log(firstThing, secondThing);   // tea 3

// The short way
const [drink, cups] = pair;
console.log(drink, cups);               // tea 3`,
      caption: 'This is destructuring for arrays. Curly braces take properties out by name. Square brackets take items out by position, so you may call them what you like.',
    },
    {
      kind: 'code',
      heading: 'A function, or the result of a function?',
      language: 'js',
      code: `function sayHi() {
  return "Hi!";
}

const later = sayHi;     // no brackets: the function itself. Nothing runs.
const now = sayHi();     // brackets: run it now, and keep the result

console.log(typeof later);   // function
console.log(now);            // Hi!
console.log(later());        // Hi!`,
      caption: 'A function is a value, like a number or a text. You can store it and hand it on. Only the brackets run it.',
    },
    {
      kind: 'text',
      heading: 'Pass the function, do not call it',
      body: 'So write `onClick={handleClick}`, without brackets. That hands the function to React, to call when a click happens.\n\n`onClick={handleClick()}` calls it straight away, while the component renders. In this counter, that sets state during every render. So React renders again, and again. It gives up with an error: "Too many re-renders".',
    },
    {
      kind: 'text',
      heading: 'State is a snapshot',
      body: 'Calling a set function does not change the variable you already have. In this render, count is a const. It keeps its value until the render is over.\n\nThe new value appears in the *next* render, when React calls your component again. So this click handler adds only one:',
    },
    {
      kind: 'code',
      heading: 'Three calls, one step',
      language: 'jsx',
      code: `function handleClick() {
  setCount(count + 1);   // count is 0, so: "please make it 1"
  setCount(count + 1);   // count is still 0: "please make it 1"
  setCount(count + 1);   // and again: "please make it 1"
  console.log(count);    // prints 0: this render's snapshot
}
// After the click, the button shows 1, not 3.`,
    },
    {
      kind: 'text',
      heading: 'Updater functions',
      body: 'To build on the latest value, pass an [[updater function]] instead of a value. React calls it with the newest value, including the changes you asked for a moment ago. React works through the updates in the order you asked for them.',
    },
    {
      kind: 'code',
      heading: 'Three calls, three steps',
      language: 'jsx',
      code: `function handleClick() {
  setCount((c) => c + 1);   // React gives 0, you give back 1
  setCount((c) => c + 1);   // React gives 1, you give back 2
  setCount((c) => c + 1);   // React gives 2, you give back 3
}
// After the click, the button shows 3.`,
    },
    {
      kind: 'trace',
      heading: 'A tiny model of useState',
      intro: 'Plain JavaScript, no React. memory plays the value React keeps. `typeof next === "function"` asks whether setCount got an updater function or a plain value. Lines 9 and 13 play two renders, and each reads its own snapshot. This model stores each update at once. Real React waits and works through them at the next render, with the same result.',
      code: `let memory = 0;
function setCount(next) {
  if (typeof next === "function") {
    memory = next(memory);
  } else {
    memory = next;
  }
}
const count = memory;
setCount(count + 1);
setCount(count + 1);
console.log(count, memory);
const count2 = memory;
setCount((c) => c + 1);
setCount((c) => c + 1);
console.log(count2, memory);`,
      steps: [
        { line: 1, say: 'memory is the value React keeps for this component. It starts at 0.', vars: { memory: '0' } },
        { line: 2, say: 'setCount stores a new value. If it gets a function, it calls that function with the latest value first.', vars: { memory: '0' } },
        { line: 9, say: 'The first render reads its snapshot. count is 0 for this whole render.', vars: { memory: '0', count: '0' } },
        { line: 10, say: 'A click asks for count + 1. count is 0, so the request is "make it 1".', vars: { memory: '1', count: '0' } },
        { line: 11, say: 'The same request again. count is still 0, so it asks for 1 again.', vars: { memory: '1', count: '0' } },
        { line: 12, say: 'count did not change: it is a snapshot. The next render will show 1, not 2.', vars: { memory: '1', count: '0' }, out: '0 1' },
        { line: 13, say: 'The second render reads a new snapshot. count2 stands for count in that render. It is 1.', vars: { memory: '1', count: '0', count2: '1' } },
        { line: 14, say: 'An updater function. setCount calls it with the latest value, 1, and stores 2.', vars: { memory: '2', count: '0', count2: '1' } },
        { line: 15, say: 'The next updater gets 2, the value just stored, and gives back 3.', vars: { memory: '3', count: '0', count2: '1' } },
        { line: 16, say: 'The snapshot is still 1, but both updates counted. The next render will show 3.', vars: { memory: '3', count: '0', count2: '1' }, out: '1 3' },
      ],
    },
    {
      kind: 'text',
      heading: 'New arrays and objects, not changed ones',
      body: 'React checks whether state changed by comparing the old and new values with [[Object.is]]. For an array or an object, that only asks: is it the very same object?\n\nSo if you change an array in place with push, then pass the same array back, React sees no change. It skips the render, and the screen stays old.\n\nMake a new array or object instead.',
    },
    {
      kind: 'code',
      heading: 'Three dots copy an array or an object',
      language: 'js',
      code: `const items = ["tea", "jam"];

// The long way: a new array, filled by a loop
const longCopy = [];
for (const item of items) {
  longCopy.push(item);
}
longCopy.push("milk");
console.log(longCopy);                 // [ "tea", "jam", "milk" ]

// The short way: ...items means "all the items of items, here"
console.log([...items, "milk"]);       // [ "tea", "jam", "milk" ]
console.log(items);                    // [ "tea", "jam" ]: unchanged

// It works for objects too. What comes later wins.
const user = { name: "Ada", city: "Paris" };
console.log({ ...user, name: "Bo" });  // { name: "Bo", city: "Paris" }`,
      caption: 'The three dots are called [[spread]]. The object keeps its city, and gets a new name.',
    },
    {
      kind: 'code',
      heading: 'Changing an array or object in state',
      language: 'jsx',
      code: `const [items, setItems] = useState(["tea"]);
const [user, setUser] = useState({ name: "Ada", city: "Paris" });

// Wrong: changes the same array, so React sees no change
items.push("milk");
setItems(items);

// Right: a new array with the old items, then one more
setItems([...items, "milk"]);

// Right: a new array without the milk
setItems(items.filter((item) => item !== "milk"));

// Right: a new object with every old property, and a new name
setUser({ ...user, name: "Bo" });`,
      caption: 'filter and map give back new arrays, so they are safe with state. push, pop and sort change the old array, so they are not.',
    },
    {
      kind: 'text',
      heading: 'Each component has its own state',
      body: 'State belongs to one place on the screen, not to the function. Put two `<Counter />` tags on a page, and you get two [[instance|instances]]. Each keeps its own count. Clicking one does not change the other.\n\nSometimes two components must show the same value. Then the state lives in their parent. The parent passes the value down as a prop. It can pass a function down too, so that a child can ask for a change.',
    },
    {
      kind: 'code',
      heading: 'One count for two components',
      language: 'jsx',
      code: `function Shop() {
  const [count, setCount] = useState(0);   // the parent keeps the state

  return (
    <div>
      <Total count={count} />
      <AddButton onAdd={() => setCount(count + 1)} />
    </div>
  );
}

function Total({ count }) {
  return <p>{count} items</p>;
}

function AddButton({ onAdd }) {
  return <button onClick={onAdd}>Add</button>;
}`,
      caption: 'AddButton never sees the count. A click calls onAdd, the function it got from Shop. Shop changes its state, and Total gets the new number. Data still flows down only.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'The variable does not change straight away',
      body: 'After `setCount(count + 1)`, count still holds the old value until the next render. If you need the new value right now, work it out in a variable first: `const next = count + 1;`. Then call `setCount(next)` and use next.',
    },
    {
      kind: 'summary',
      points: [
        'Normal variables start fresh on every render. State is memory React keeps for a component between renders.',
        'useState gives back the current value and a set function. Calling the set function asks React to render again.',
        'Inside one render, state is a snapshot. The new value only appears in the next render.',
        'To build on the latest value several times, pass an updater function: setCount((c) => c + 1).',
        'Never change a state array or object in place. Make a new one, for example with spread.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Reading state right after calling its set function, and expecting the new value.', why: 'The set function asks for the next render. In this render, the variable is a snapshot and keeps its old value.', fix: 'Work out the new value in a variable first. Pass that variable to the set function, and use it.' },
    { mistake: 'Changing a state array with push, then passing the same array to the set function.', why: 'React compares with Object.is. It is the same array, so React sees no change and skips the render.', fix: 'Make a new array: setItems([...items, newItem]).' },
    { mistake: 'Writing onClick={handleClick()} with brackets.', why: 'That calls the function during the render, not on a click. If it sets state, React renders again and again, then gives up with an error.', fix: 'Pass the function itself: onClick={handleClick}.' },
  ],
  realWorld: [
    'A like button keeps whether you liked a post, and how many likes it has, in state.',
    'Tabs, menus and pop-up windows keep "which one is open?" in state.',
    'A to-do app keeps its list in state, and adds each item by making a new array.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'state-warmup',
      title: 'Warm-Up: Your First State',
      brief: 'Four one-line jobs with a tiny model of useState. You take the pair apart, ask for a change, and make new arrays and objects.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: square brackets on the left: `const [likes, setLikes] = useState(5);`.',
        'Job 2: hand an updater function to the set function: `setLikes((n) => n + 1);`.',
        'Job 3: the old items first, then the new one: `const more = [...items, "jam"];`.',
        'Job 4: copy the old properties first, then write the new city: `const moved = { ...user, city: "Rome" };`.',
      ],
      starterCode: `// A tiny model of useState. You do not have to change it.
// memory plays the value that React keeps.
let memory;
function useState(start) {
  memory = start;
  function set(next) {
    memory = typeof next === "function" ? next(memory) : next;
  }
  return [memory, set];
}

// 1. Call useState(5). Take the two things it gives back apart:
//    call them likes and setLikes.

// 2. Ask for one more like: call setLikes with an updater function.

// 3. Make a new array called more: all of items, then "jam".
const items = ["tea", "milk"];

// 4. Make a new object called moved: a copy of user with the city "Rome".
const user = { name: "Ada", city: "Paris" };

console.log("React keeps:", memory);
`,
      tests: [
        reactCheck('t1', 'likes is 5, and setLikes is a function', 'must(typeof likes !== "undefined", "There is no likes yet."); must(likes === 5, "likes is " + show(likes) + "."); must(typeof setLikes === "function", "setLikes is " + (typeof setLikes === "undefined" ? "not there yet." : show(setLikes) + "."));'),
        reactCheck('t2', 'After the update, React keeps 6', 'must(memory !== undefined, "useState has not been called yet."); must(memory === 6, "React keeps " + show(memory) + ".");'),
        reactCheck('t3', 'more is a new array with tea, milk and jam', 'must(typeof more !== "undefined", "There is no more yet."); must(show(more) === show(["tea", "milk", "jam"]), "more is " + show(more) + "."); must(items.length === 2, "items changed too: it is now " + show(items) + ".");'),
        reactCheck('t4', 'moved is a new object: Ada in Rome', 'must(typeof moved !== "undefined", "There is no moved yet."); must(moved.name === "Ada" && moved.city === "Rome", "moved is " + show(moved) + "."); must(user.city === "Paris", "user changed too: its city is now " + show(user.city) + ".");'),
      ],
      solution: `// A tiny model of useState. You do not have to change it.
// memory plays the value that React keeps.
let memory;
function useState(start) {
  memory = start;
  function set(next) {
    memory = typeof next === "function" ? next(memory) : next;
  }
  return [memory, set];
}

const [likes, setLikes] = useState(5);

setLikes((n) => n + 1);

const items = ["tea", "milk"];
const more = [...items, "jam"];

const user = { name: "Ada", city: "Paris" };
const moved = { ...user, city: "Rome" };

console.log("React keeps:", memory);
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'state-lab',
      title: 'Be React: Apply the Updates',
      brief: 'Write what React does with the set function calls from one click, then add an item to a list the safe way.',
      difficulty: 3,
      xp: 160,
      hints: [
        'In applyUpdates, start with let value = start; then go through updates with a for loop.',
        'For each update: if typeof update === "function", the new value is update(value). Otherwise it is update itself.',
        'Return value after the loop.',
        'For addItem, spread copies the old items into a new array: return [...items, item];',
      ],
      starterCode: `// A small model of what React does with set function calls.
// During one click, your code asked for several updates. Each update is
// either a value (it becomes the new state) or an updater function
// (React calls it with the latest state; it gives back the new state).

// 1. applyUpdates(start, updates): start is the state before the click.
//    Go through updates in order, and give back the final state.
//      applyUpdates(0, [5, (c) => c + 1]) gives 6
function applyUpdates(start, updates) {
  // your code here
}

// 2. addItem(items, item): give back a NEW array with item at the end.
//    Do not change items: React would not notice the change.
//      addItem(["tea"], "milk") gives ["tea", "milk"]
function addItem(items, item) {
  // your code here
}

console.log(applyUpdates(0, [1, 1, 1]));
console.log(applyUpdates(0, [(c) => c + 1, (c) => c + 1, (c) => c + 1]));
console.log(addItem(["tea"], "milk"));
`,
      tests: [
        reactCheck('t1', 'Three values of 1 give 1, like setCount(count + 1) three times when count is 0', 'gave(applyUpdates(0, [1, 1, 1]), 1);'),
        reactCheck('t2', 'Three updater functions that add one give 3', 'gave(applyUpdates(0, [(c) => c + 1, (c) => c + 1, (c) => c + 1]), 3);'),
        reactCheck('t3', 'The value 5, then an updater that adds one, gives 6', 'gave(applyUpdates(0, [5, (c) => c + 1]), 6);'),
        reactCheck('t4', 'An updater, then the value 42: the value wins, because it comes last', 'gave(applyUpdates(10, [(c) => c * 2, 42]), 42);'),
        reactCheck('t5', 'No updates leave the state as it was', 'gave(applyUpdates(7, []), 7, "For 7 and no updates, it");'),
        givesBack('t6', 'addItem(["tea"], "milk")', ['tea', 'milk'], 'addItem gives back an array with the new item at the end'),
        reactCheck('t7', 'addItem leaves the old array unchanged, so Object.is sees a new array', 'const old = ["tea"]; const got = addItem(old, "jam"); must(old.length === 1, "The old array is now " + show(old) + "."); must(got !== undefined, "It gave back undefined. Is there a return?"); must(Array.isArray(got) && !Object.is(old, got), "It gave back " + (got === old ? "the very same array." : show(got) + "."));'),
      ],
      solution: `// A small model of what React does with set function calls.

function applyUpdates(start, updates) {
  let value = start;
  for (const update of updates) {
    if (typeof update === "function") {
      value = update(value);
    } else {
      value = update;
    }
  }
  return value;
}

function addItem(items, item) {
  return [...items, item];
}

console.log(applyUpdates(0, [1, 1, 1]));
console.log(applyUpdates(0, [(c) => c + 1, (c) => c + 1, (c) => c + 1]));
console.log(addItem(["tea"], "milk"));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'debug',
      id: 'push-bug',
      title: 'The Add Button That Does Nothing',
      brief: 'Clicking Add changes the list, but the screen never updates. Read the ticket and the evidence, then fix addItem so every test passes.',
      difficulty: 3,
      xp: 150,
      hints: [
        'The evidence shows items has milk, but the screen does not. So the data changed, but no render happened.',
        'Look at setItems. When does it return early, without a render?',
        'push changes the array you already have. Is next then a different array from items?',
        'Make a new array instead of pushing: setItems([...items, name]);',
      ],
      ticket: {
        title: 'LIST-311: The Add button does nothing',
        reporter: 'A tester',
        severity: 'medium',
        body: 'On the shopping list page, I type "milk" and click Add. Nothing happens: the list still shows only tea. The console says milk was added, but the screen never changes.',
      },
      evidence: [
        { label: 'Console output after one click', content: 'items: [ "tea", "milk" ]\nscreen: tea' },
        { label: 'What the model compares', content: 'Old state: array A\nNew state: array A again, now with one more item\nObject.is(A, A) is true, so the render is skipped' },
      ],
      buggyCode: `// A small model of React. Like React, setItems only renders again
// when the new value is a different array, checked with Object.is.
let items = ["tea"];
let renders = 0;
let screen = "tea";

function setItems(next) {
  if (Object.is(items, next)) {
    return; // the very same array: skip the render
  }
  items = next;
  renders = renders + 1;
  screen = next.join(", "); // join puts ", " between the items
}

// The event handler for the Add button
function addItem(name) {
  items.push(name);
  setItems(items);
}

addItem("milk");
console.log("items:", items);
console.log("screen:", screen);
`,
      tests: [
        holds('t1', 'screen', 'tea, milk', 'After adding milk, the screen shows "tea, milk"'),
        reactCheck('t2', 'Adding milk caused exactly one render', 'must(renders === 1, "There were " + renders + " renders.");'),
        reactCheck('t3', 'Adding jam makes a new array, and leaves the old array as it was', 'const old = items; const before = show(old); addItem("jam"); must(show(old) === before, "The old array changed from " + before + " to " + show(old) + "."); must(items.length === 3, "After adding jam, items is " + show(items) + "."); must(screen === "tea, milk, jam", "The screen shows: " + screen);'),
      ],
      rootCause: 'addItem changed the state array in place with push. Then it passed the very same array to setItems. Object.is(old, new) was true, so the model, like React, decided nothing had changed. It skipped the render: the data changed, but the screen did not.\n\nThe fix makes a new array: `setItems([...items, name])`. The old array stays as it was. Object.is now sees two different arrays, so the render happens.',
      solution: `// A small model of React. Like React, setItems only renders again
// when the new value is a different array, checked with Object.is.
let items = ["tea"];
let renders = 0;
let screen = "tea";

function setItems(next) {
  if (Object.is(items, next)) {
    return; // the very same array: skip the render
  }
  items = next;
  renders = renders + 1;
  screen = next.join(", "); // join puts ", " between the items
}

// The event handler for the Add button
function addItem(name) {
  setItems([...items, name]);
}

addItem("milk");
console.log("items:", items);
console.log("screen:", screen);
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'state-check',
      title: 'Predict the Number',
      brief: 'Work out what each counter shows after a click.',
      difficulty: 3,
      xp: 120,
      passThreshold: 0.8,
      hints: ['In one render, state is a snapshot. It never changes until the next render.', 'An updater function gets the latest value, including updates asked for a moment ago.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'predict-output',
          prompt: 'count is 0. The button is clicked once. What does it show after the next render?',
          code: 'const [count, setCount] = useState(0);\n\nfunction handleClick() {\n  setCount(count + 1);\n  setCount(count + 1);\n  setCount(count + 1);\n}',
          codeLanguage: 'jsx',
          options: [
            { id: 'a', text: '1' },
            { id: 'b', text: '3', feedback: 'Each call asks for count + 1, and count is 0 in this render every time.' },
            { id: 'c', text: '0', feedback: 'The set function did ask for a new value: 0 + 1.' },
          ],
          correct: ['a'],
          explanation: 'All three calls ask for 0 + 1, because count is a snapshot of this render. The next render shows 1.',
        },
        {
          id: 'q2', type: 'choice', style: 'predict-output',
          prompt: 'count is 5. What does the click print?',
          code: 'function handleClick() {\n  setCount(count + 1);\n  console.log(count);\n}',
          codeLanguage: 'jsx',
          options: [
            { id: 'a', text: '5' },
            { id: 'b', text: '6', feedback: 'The set function does not change count in this render. It is a snapshot.' },
            { id: 'c', text: 'undefined', feedback: 'count still holds its value from this render: 5.' },
          ],
          correct: ['a'],
          explanation: 'setCount asks for the next render. In this render, count is still 5. The next render shows 6.',
        },
        {
          id: 'q3', type: 'choice', style: 'predict-output',
          prompt: 'count is 0. What does the button show after the next render?',
          code: 'function handleClick() {\n  setCount(count + 5);\n  setCount((c) => c + 1);\n}',
          codeLanguage: 'jsx',
          options: [
            { id: 'a', text: '6' },
            { id: 'b', text: '1', feedback: 'The updater function gets the latest value, 5, not the snapshot 0.' },
            { id: 'c', text: '5', feedback: 'The updater runs after the 5, so it adds one to it.' },
          ],
          correct: ['a'],
          explanation: 'React works through the updates in order. First "make it 0 + 5", then "add one to the latest value": 5 + 1 = 6.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'A page shows two <Counter /> components. You click the first one three times. What does the second one show?',
          options: [
            { id: 'a', text: '0' },
            { id: 'b', text: '3', feedback: 'Each instance has its own state. Clicking one does not change the other.' },
            { id: 'c', text: '6', feedback: 'The two counters do not share or add up their counts.' },
          ],
          correct: ['a'],
          explanation: 'State belongs to one instance of a component. Two Counter tags means two separate counts.',
        },
        {
          id: 'q5', type: 'choice', style: 'code-reading',
          prompt: 'todos is a state array. After a click, the list on the screen does not change. Why?',
          code: 'function addTodo(text) {\n  todos.push(text);\n  setTodos(todos);\n}',
          codeLanguage: 'jsx',
          options: [
            { id: 'a', text: 'push changed the same array. React compares with Object.is, sees the same array, and skips the render.' },
            { id: 'b', text: 'push does not work on arrays in state.', feedback: 'push did change the array. React was just never given a new array.' },
            { id: 'c', text: 'setTodos must be called twice.', feedback: 'Calling it twice with the same array changes nothing.' },
          ],
          correct: ['a'],
          explanation: 'Make a new array instead: setTodos([...todos, text]). Then Object.is sees a different array, and React renders again.',
        },
        {
          id: 'q6', type: 'choice', style: 'code-reading',
          prompt: 'What goes wrong with this button?',
          code: '<button onClick={handleClick()}>Add</button>',
          codeLanguage: 'jsx',
          options: [
            { id: 'a', text: 'handleClick runs during every render, instead of when the button is clicked.' },
            { id: 'b', text: 'Nothing. The brackets are optional.', feedback: 'The brackets call the function straight away. Without them, React gets the function to call later.' },
            { id: 'c', text: 'The button cannot show text.', feedback: 'The text is fine. The problem is inside the curly braces.' },
          ],
          correct: ['a'],
          explanation: 'Write onClick={handleClick}. With brackets, the function runs while rendering. If it sets state, React renders again and again, then gives up with an error.',
        },
      ],
    },
  ],
  masteryRequires: ['state-lab', 'state-check'],
};

/* ================================================================== */
/* react.rendering                                                      */
/* ================================================================== */

/** whoRenders(tree, changed) finds exactly these components (sorted by name), in any order. */
const whoRendersIs = (id: string, changed: string, want: string[], description: string) =>
  reactCheck(id, description, `const got = whoRenders(tree, "${changed}"); must(got !== undefined, "It gave back undefined. Is there a return?"); must(Array.isArray(got), "It gave back " + show(got) + ", not an array."); must(show([...got].sort()) === show(${JSON.stringify(want)}), "For ${changed}, it gave back " + show(got) + ".");`);

const rendering: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Name the three things that make a component render.' },
    { id: 'o2', text: 'Predict which components render when one component\'s state changes.' },
    { id: 'o3', text: 'Explain the difference between rendering and changing the DOM.' },
    { id: 'o4', text: 'Spot a component that is not pure, and explain why Strict Mode shows odd results for it.' },
  ],
  newTerms: [
    { term: 'render', plain: 'React calling your component function to find out what it should show now.' },
    { term: 'trigger', plain: 'The reason a render happens: the app starting, or a set function being called.' },
    { term: 'event handler', plain: 'A function React runs when something happens on the page, such as a click on a button.', concept: 'events' },
    { term: 'render phase', plain: 'The step where React calls your components and works out what changed. Nothing on the page changes yet.', concept: 'react-render' },
    { term: 'commit', plain: 'The step after rendering. React changes the real DOM, but only where the new result differs.', concept: 'react-render' },
    { term: 'commit phase', plain: 'Another name for the commit: the step where React changes the DOM.', concept: 'react-render' },
    { term: 'paint', plain: 'The browser drawing the new pixels on the screen, after the DOM has changed.' },
    { term: 'batching', plain: 'React waiting until your event handler has finished, then doing one render for all the state changes in it.' },
    { term: 'Strict Mode', plain: 'A React wrapper, <StrictMode>, that adds extra checks while you develop. One check calls each component twice.', concept: 'react-render' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Rendering is like an architect redrawing a plan',
      intro: 'To change a house, an architect first redraws the plan on paper. Then builders change only what differs. React splits its work the same way.',
      pairs: [
        { icon: '📞', everyday: 'The owner phones: "make the kitchen blue"', idea: 'A [[trigger]]: a set function is called' },
        { icon: '📐', everyday: 'The architect redraws the plan on paper', idea: 'A [[render]]: React calls your components for a new description' },
        { icon: '🔍', everyday: 'Comparing the new plan with the old one', idea: 'React compares the new result with the last one' },
        { icon: '🔨', everyday: 'Builders paint only the kitchen walls', idea: 'The [[commit]]: React changes only the DOM parts that differ' },
        { icon: '🏠', everyday: 'Visitors see the finished room', idea: 'The browser [[paint|paints]] the new pixels' },
      ],
      limits: 'Redrawing a plan touches nothing in the house, and a render must not touch anything either. Also, React does not redraw the whole house each time. It redraws the component whose state changed, and the ones inside it.',
    },
    {
      kind: 'text',
      heading: 'What a render is',
      body: 'A [[render]] is React calling your component function. Nothing more. The function gives back JSX, and React now knows what that part of the screen should look like.\n\nRendering does not change the page by itself. Changing the page is a separate step, which comes later.',
    },
    {
      kind: 'steps',
      heading: 'When does a component render?',
      steps: [
        { title: 'The first render', detail: 'When the app starts, root.render(<App />) renders App and every component inside it.' },
        { title: 'Its own state changes', detail: 'Calling a set function asks React to render that component again.' },
        { title: 'Its parent renders', detail: 'When a component renders, every component inside it renders too. This happens even if their props did not change.' },
      ],
    },
    {
      kind: 'code',
      heading: 'Who renders when Main changes?',
      language: 'text',
      code: `App
├─ Nav
│  └─ Logo
└─ Main        ← a set function of Main is called
   ├─ List
   │  └─ Item
   └─ Footer`,
      caption: 'Each line is a component, with the ones inside it below and to the right. Main renders, then everything inside it: List, Item and Footer. App is above Main, and Nav is beside it. They do not render.',
    },
    {
      kind: 'pipeline',
      heading: 'From a click to new pixels',
      intro: 'Follow one click on a counter button, from the set function call to the new text on the screen.',
      stages: [
        { name: 'Trigger', detail: 'An [[event handler]] calls setCount(1). React notes the new value, and waits for the handler to finish.', view: 'click → setCount(1)' },
        { name: 'Render', detail: 'React calls Counter again. This time useState gives back 1, so Counter gives back new JSX.', view: 'Counter() → <button>Clicked 1 times</button>' },
        { name: 'Compare', detail: 'React compares the new result with the last one. Only the text inside the button differs.', view: 'before: Clicked 0 times\nafter:  Clicked 1 times' },
        { name: 'Commit', detail: 'React changes just that text in the DOM. The button element itself stays the same element.', view: 'text "0" → "1"  (the rest of the button is untouched)' },
        { name: 'Paint', detail: 'The browser draws the changed text on the screen. Now the user sees it.', view: '[ Clicked 1 times ]' },
      ],
    },
    {
      kind: 'text',
      heading: 'Two phases',
      body: 'React does its work in two phases:\n\n- In the [[render phase]], React calls your components and works out what changed. Nothing on the page changes yet.\n- In the [[commit phase]], React changes the DOM, but only the parts that differ. If the result is the same, React leaves the DOM alone.\n\nSo a render is like paperwork. A component can render many times without the page changing at all.',
    },
    {
      kind: 'text',
      heading: 'Batching: one render for many changes',
      body: 'Several set function calls in one event handler do not cause several renders. React waits until the handler has finished. Then it does one render with all the changes. This is called [[batching]].\n\nIt saves work. It also means the screen never shows a half-finished update.',
    },
    {
      kind: 'code',
      heading: 'Three changes, one render',
      language: 'jsx',
      code: `function handleSave() {
  setName("Bo");     // React notes it: no render yet
  setAge(36);        // notes this too
  setSaved(true);    // and this
}                    // the handler is done: now ONE render, with all three`,
    },
    {
      kind: 'text',
      heading: 'Setting the same value',
      body: 'If the new value is the same as the old one, compared with Object.is, React skips the update. Calling `setCount(3)` when count is already 3 does not render the component or its children.\n\nNow and then React still calls the component once before it skips the rest. Nothing on the page changes, so you can treat it as skipped.',
    },
    {
      kind: 'text',
      heading: 'Same array, same answer',
      body: 'For arrays and objects, the same rule has a sharp edge. Object.is looks at the array itself, not at what is in it.\n\n- The very same array again: no change, even if you pushed something into it.\n- A new array with equal items: a change, so React renders.',
    },
    {
      kind: 'text',
      heading: 'A render must be pure',
      body: 'React may call your component at any time, and more than once. So the render itself must be pure, like the pure functions you met earlier:\n\n- Only work out the JSX from props and state.\n- Do not change variables outside the component.\n- Do not change the DOM yourself, and do not call set functions while rendering.\n\nWork that changes things belongs in event handlers. They run after a click, not during a render.',
    },
    {
      kind: 'code',
      heading: 'Turning on Strict Mode',
      language: 'jsx',
      code: `import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);`,
      caption: 'While you develop, you can wrap your app in StrictMode. It adds nothing to the page. It only turns on extra checks.',
    },
    {
      kind: 'text',
      heading: 'Strict Mode catches impure components',
      body: '[[Strict Mode]] calls each component function twice, and uses only one of the results. A pure component gives the same JSX both times, so nothing looks different. An impure one, which changes things outside itself, shows odd results. That helps you spot it.\n\nStrict Mode only does this while you develop, on your own computer. The version your users get calls each component once.',
    },
    {
      kind: 'trace',
      heading: 'Strict Mode and an impure component',
      intro: 'A model in plain JavaScript. strictRender plays Strict Mode: it calls a component twice and keeps the second result. Our components give back text here instead of JSX.',
      code: `let guest = 0;
function Cup() {
  guest = guest + 1;
  return "Tea cup for guest #" + guest;
}
function strictRender(component, props) {
  component(props);
  return component(props);
}
console.log(strictRender(Cup));
console.log(strictRender(Cup));
function PureCup(props) {
  return "Tea cup for guest #" + props.guest;
}
console.log(strictRender(PureCup, { guest: 1 }));
console.log(strictRender(PureCup, { guest: 2 }));`,
      steps: [
        { line: 1, say: 'A variable outside any component. Cup will change it, which is a side effect.', vars: { guest: '0' } },
        { line: 6, say: 'strictRender plays Strict Mode: call the component twice, and keep the last result.', vars: { guest: '0' } },
        { line: 10, say: 'Render the first cup in Strict Mode.', vars: { guest: '0' } },
        { line: 7, say: 'The first call: guest goes from 0 to 1. This result is not used.', vars: { guest: '1' } },
        { line: 8, say: 'The second call: guest goes to 2. This result is kept.', vars: { guest: '2' } },
        { line: 10, say: 'You wanted guest #1, but you see #2.', vars: { guest: '2' }, out: 'Tea cup for guest #2' },
        { line: 11, say: 'The second cup: two more calls, so guest jumps to 4. Without Strict Mode, you would see #1 and #2, and the bug would stay hidden.', vars: { guest: '4' }, out: 'Tea cup for guest #4' },
        { line: 12, say: 'PureCup only uses its props. It changes nothing outside itself.', vars: { guest: '4' } },
        { line: 15, say: 'Called twice, it gives guest #1 both times. Strict Mode changes nothing.', vars: { guest: '4' }, out: 'Tea cup for guest #1' },
        { line: 16, say: 'Each cup gets its number from its props, so the result is always right.', vars: { guest: '4' }, out: 'Tea cup for guest #2' },
      ],
    },
    {
      kind: 'trace',
      heading: 'For the exercise: find everything inside',
      intro: 'A box holds a bag and a tin. The bag holds a pen. We want a list of everything, starting with the box. `inside["bag"]` reads the property called bag, just like `inside.bag`. With square brackets, the name may come from a variable.',
      code: `const inside = { box: ["bag", "tin"], bag: ["pen"], tin: [], pen: [] };
const found = ["box"];
for (let i = 0; i < found.length; i++) {
  const name = found[i];
  for (const thing of inside[name]) {
    found.push(thing);
  }
}
console.log(found);`,
      steps: [
        { line: 1, say: 'For each thing, a list of what is directly inside it. The tin and the pen hold nothing.', vars: {} },
        { line: 2, say: 'The list of things found so far. It starts with the box alone.', vars: { found: '[ "box" ]' } },
        { line: 4, say: 'The first round looks at place 0: the box.', vars: { found: '[ "box" ]', i: '0', name: '"box"' } },
        { line: 6, say: 'The box holds a bag and a tin. Both go to the end of the list, one after the other.', vars: { found: '[ "box", "bag", "tin" ]', i: '0', name: '"box"' } },
        { line: 3, say: 'The list is longer now. So the loop has more places to visit.', vars: { found: '[ "box", "bag", "tin" ]', i: '1' } },
        { line: 6, say: 'Place 1 is the bag. It holds a pen, so the pen joins the list.', vars: { found: '[ "box", "bag", "tin", "pen" ]', i: '1', name: '"bag"' } },
        { line: 5, say: 'Place 2 is the tin. Its list is empty, so nothing is added.', vars: { found: '[ "box", "bag", "tin", "pen" ]', i: '2', name: '"tin"' } },
        { line: 5, say: 'Place 3 is the pen. It holds nothing either, and it is the last place.', vars: { found: '[ "box", "bag", "tin", "pen" ]', i: '3', name: '"pen"' } },
        { line: 9, say: 'The list visited its own new items, until there were none left.', vars: { found: '[ "box", "bag", "tin", "pen" ]' }, out: '[ "box", "bag", "tin", "pen" ]' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'A render is not a page rebuild',
      body: 'Rendering does not mean the page is built again. React calls your functions, compares the results, then changes only the DOM parts that differ. A component can render many times while its element on the page stays exactly the same.',
    },
    {
      kind: 'summary',
      points: [
        'A render is React calling your component function. It happens at the start, when its state changes, or when its parent renders.',
        'When a component renders, every component inside it renders too, even if their props did not change.',
        'Rendering only works out the new JSX. In the commit, React changes just the DOM parts that differ. Then the browser paints.',
        'Several set function calls in one event handler are batched into one render.',
        'Renders must be pure. While you develop, Strict Mode calls components twice to help you spot ones that are not.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Thinking a render rebuilds the whole page.', why: 'React compares the new JSX with the last one, and changes only what differs. Many renders change little or nothing in the DOM.', fix: 'Think of a render as React asking your component a question. Only the commit touches the page.' },
    { mistake: 'Changing an outside variable during a render, such as counting renders.', why: 'React may call a component more than once. In Strict Mode it calls it twice, so the numbers jump.', fix: 'While rendering, only work out JSX from props and state. Make changes in event handlers.' },
    { mistake: 'Expecting each set function call to cause its own render.', why: 'React batches the calls from one event handler into one render, after the handler finishes.', fix: 'Treat the whole handler as one change. To build on the latest value several times, use an updater function.' },
  ],
  realWorld: [
    'React Developer Tools can flash each component as it renders, so you can see what one click really renders.',
    'New React projects usually start with Strict Mode turned on, so impure components show up early.',
    'A slow screen is often a big component that renders far more often than it needs to. Counting renders is the first step to fixing it.',
  ],
  activities: [
    {
      kind: 'order',
      id: 'render-order',
      title: 'From Click to Pixels',
      brief: 'Drag the steps into the order they happen after a click on a counter button.',
      difficulty: 2,
      xp: 100,
      hints: [
        'React waits for the click handler to finish before it renders.',
        'React has to call the components before it can compare their results.',
        'The browser can only paint after the DOM has changed.',
      ],
      items: [
        { id: 'trigger', label: 'The click handler calls setCount(1)', detail: 'The trigger' },
        { id: 'wait', label: 'The handler finishes, and React starts one render', detail: 'All the updates from the click, together' },
        { id: 'render', label: 'React calls Counter, then the components inside it', detail: 'The render phase' },
        { id: 'compare', label: 'React compares the new JSX with the last one', detail: 'It finds what differs' },
        { id: 'commit', label: 'React changes only the DOM parts that differ', detail: 'The commit phase' },
        { id: 'paint', label: 'The browser paints the new pixels', detail: 'The user sees the change' },
      ],
      orderingRules: [
        { before: 'trigger', after: 'wait', reason: 'React only starts rendering after the click handler has asked for a change and finished.' },
        { before: 'wait', after: 'render', reason: 'React batches the updates first, then does one render.' },
        { before: 'render', after: 'compare', reason: 'React needs the new JSX before it can compare it with the old.' },
        { before: 'compare', after: 'commit', reason: 'React must know what differs before it changes the DOM.' },
        { before: 'commit', after: 'paint', reason: 'The browser paints what is in the DOM, so the DOM must change first.' },
      ],
    },
    {
      kind: 'code',
      id: 'render-warmup',
      title: 'Warm-Up: To Render or Not',
      brief: 'Write two rules that React follows, then repair a component that is not pure. It is a small model in plain JavaScript.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1 is one line: `return Object.is(oldValue, newValue);`.',
        'Job 2: React does one render for the whole click, or none. `if (changes === 0) { return 0; }`, then `return 1;`.',
        'Job 3: the number must come in as a prop. Use `props.number`, and delete the line that changes `ticket`.',
      ],
      starterCode: `// 1. Give back true when React skips the render, because the new value
//    is the same as the old one. Compare them with Object.is.
function skips(oldValue, newValue) {

}

// 2. One click changes this many different pieces of state.
//    How many renders does React do? Remember: it batches them.
//    With 0 changes, there is no render.
function rendersAfterClick(changes) {

}

// 3. Repair Ticket. It changes a variable outside itself during the render.
//    Use the prop called number instead: Ticket({ number: 7 }) gives "Ticket 7".
let ticket = 0;
function Ticket(props) {
  ticket = ticket + 1;
  return "Ticket " + ticket;
}

console.log(skips(3, 3), rendersAfterClick(3));
console.log(Ticket({ number: 7 }));
console.log(Ticket({ number: 7 }));
`,
      tests: [
        reactCheck('t1', 'The same number twice: the render is skipped', 'gave(skips(3, 3), true, "skips(3, 3)");'),
        reactCheck('t2', 'A new number, or a new array that looks the same, is not skipped', 'gave(skips(3, 4), false, "skips(3, 4)"); gave(skips([1], [1]), false, "skips([1], [1])");'),
        reactCheck('t3', 'Three changes in one click cause one render', 'gave(rendersAfterClick(3), 1, "For 3 changes, it"); gave(rendersAfterClick(1), 1, "For 1 change, it");'),
        reactCheck('t4', 'No change means no render', 'gave(rendersAfterClick(0), 0, "For 0 changes, it");'),
        reactCheck('t5', 'Ticket gives the same text twice for the same number', 'const one = Ticket({ number: 7 }); const two = Ticket({ number: 7 }); must(one === "Ticket 7" && two === "Ticket 7", "For the number 7, it gave back " + show(one) + ", then " + show(two) + ".");'),
      ],
      solution: `function skips(oldValue, newValue) {
  return Object.is(oldValue, newValue);
}

function rendersAfterClick(changes) {
  if (changes === 0) {
    return 0;
  }
  return 1;
}

function Ticket(props) {
  return "Ticket " + props.number;
}

console.log(skips(3, 3), rendersAfterClick(3));
console.log(Ticket({ number: 7 }));
console.log(Ticket({ number: 7 }));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'render-lab',
      title: 'Who Renders?',
      brief: 'Given a model of a component tree, work out which components render when one component\'s state changes. Then write the check React uses to skip a render.',
      difficulty: 3,
      xp: 160,
      hints: [
        'Start with const result = [changed];',
        'Loop as in the walk-through with the box: for (let i = 0; i < result.length; i++). result grows as you push, so the loop also visits the children you add.',
        'Inside the loop, go through the children: for (const child of tree[result[i]]) { result.push(child); }. Return result at the end.',
        'needsRender is one line: return !Object.is(oldValue, newValue);',
      ],
      starterCode: `// A small model of a component tree. Each name lists the components
// it uses in its JSX: its children.
const tree = {
  App: ["Nav", "Main"],
  Nav: ["Logo"],
  Main: ["List", "Footer"],
  List: ["Item"],
  Logo: [],
  Footer: [],
  Item: [],
};

// 1. whoRenders(tree, changed): the state of the component named changed
//    has changed. Give back an array with changed and every component
//    inside it: its children, their children, and so on.
//      whoRenders(tree, "Main") gives ["Main", "List", "Footer", "Item"]
//    Any order is fine. Do not change tree.
function whoRenders(tree, changed) {
  // your code here
}

// 2. needsRender(oldValue, newValue): true when React would render again.
//    React renders again only when Object.is(oldValue, newValue) is false.
function needsRender(oldValue, newValue) {
  // your code here
}

console.log(whoRenders(tree, "Main"));
console.log(needsRender(3, 3));
`,
      tests: [
        whoRendersIs('t1', 'Main', ['Footer', 'Item', 'List', 'Main'], 'When Main changes, Main, List, Footer and Item render'),
        whoRendersIs('t2', 'App', ['App', 'Footer', 'Item', 'List', 'Logo', 'Main', 'Nav'], 'When App changes, every component renders'),
        whoRendersIs('t3', 'Nav', ['Logo', 'Nav'], 'When Nav changes, only Nav and Logo render, and Main is left alone'),
        whoRendersIs('t4', 'Item', ['Item'], 'A component with no children renders only itself'),
        reactCheck('t5', 'whoRenders does not change the tree', 'const before = show(tree); whoRenders(tree, "App"); must(show(tree) === before, "The tree is now " + show(tree) + ".");'),
        reactCheck('t6', 'needsRender is false for the same number, or for the very same array', 'const a = [1]; gave(needsRender(3, 3), false, "needsRender(3, 3)"); gave(needsRender(a, a), false, "For the very same array, it");'),
        reactCheck('t7', 'needsRender is true for a new value, or for a new array that only looks the same', 'gave(needsRender(3, 4), true, "needsRender(3, 4)"); gave(needsRender([1], [1]), true, "needsRender([1], [1])");'),
      ],
      solution: `// A small model of a component tree. Each name lists the components
// it uses in its JSX: its children.
const tree = {
  App: ["Nav", "Main"],
  Nav: ["Logo"],
  Main: ["List", "Footer"],
  List: ["Item"],
  Logo: [],
  Footer: [],
  Item: [],
};

function whoRenders(tree, changed) {
  const result = [changed];
  for (let i = 0; i < result.length; i++) {
    for (const child of tree[result[i]]) {
      result.push(child);
    }
  }
  return result;
}

function needsRender(oldValue, newValue) {
  return !Object.is(oldValue, newValue);
}

console.log(whoRenders(tree, "Main"));
console.log(needsRender(3, 3));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'rendering-check',
      title: 'Render Detective',
      brief: 'Decide what renders, how often, and what really changes on the page.',
      difficulty: 3,
      xp: 120,
      passThreshold: 0.8,
      hints: ['A render runs the component and everything inside it, never the components above it.', 'Set function calls in one event handler are batched.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'App contains Nav and Main. Main contains List. A set function inside Main is called. Which components render?',
          options: [
            { id: 'a', text: 'Main and List' },
            { id: 'b', text: 'Only Main', feedback: 'Components inside Main render too, even when their props did not change.' },
            { id: 'c', text: 'App, Nav, Main and List', feedback: 'Only the component whose state changed renders, with the ones inside it. App is above Main, and Nav sits beside it.' },
          ],
          correct: ['a'],
          explanation: 'Main renders because its state changed. List renders because its parent rendered. App and Nav are not inside Main, so they do not render.',
        },
        {
          id: 'q2', type: 'choice', style: 'predict-output',
          prompt: 'How many renders does one click cause?',
          code: 'function handleClick() {\n  setName("Bo");\n  setAge(40);\n  setCity("Rome");\n}',
          codeLanguage: 'jsx',
          options: [
            { id: 'a', text: '1' },
            { id: 'b', text: '3', feedback: 'React batches all the set function calls from one event handler into one render.' },
            { id: 'c', text: '0', feedback: 'Each call asks for a change, so React does render, but only once.' },
          ],
          correct: ['a'],
          explanation: 'React waits until the handler finishes, then does one render with all three changes.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'count is 3. A click calls setCount(3). What does React do?',
          options: [
            { id: 'a', text: 'It compares with Object.is, sees no change, and skips the render.' },
            { id: 'b', text: 'It renders the component and its children again.', feedback: 'React checks first. 3 and 3 are the same, so there is nothing to do.' },
            { id: 'c', text: 'It builds the whole page again.', feedback: 'React never builds the whole page again for a state change.' },
          ],
          correct: ['a'],
          explanation: 'Setting state to the value it already has changes nothing, so React skips the update.',
        },
        {
          id: 'q4', type: 'choice', style: 'code-reading',
          prompt: 'With Strict Mode on, the page first says "Rendered 2 times". Why?',
          code: 'let renders = 0;\n\nfunction Clock() {\n  renders = renders + 1;\n  return <p>Rendered {renders} times</p>;\n}',
          codeLanguage: 'jsx',
          options: [
            { id: 'a', text: 'Strict Mode called Clock twice, which shows that Clock changes an outside variable.' },
            { id: 'b', text: 'React has a bug that renders everything twice.', feedback: 'It is on purpose. Strict Mode calls components twice to expose impure code.' },
            { id: 'c', text: 'The browser painted the page twice.', feedback: 'Painting draws pixels. It never calls your component.' },
          ],
          correct: ['a'],
          explanation: 'Clock is impure: it changes renders, a variable outside itself. Strict Mode calls it twice while you develop, so the problem shows up at once.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept',
          prompt: 'Select ALL the statements about a render that are true.',
          options: [
            { id: 'a', text: 'It is React calling your component function.' },
            { id: 'b', text: 'It must not change anything outside the component.' },
            { id: 'c', text: 'It always changes the DOM.', feedback: 'The commit changes the DOM, and only where the result differs.' },
            { id: 'd', text: 'It can happen without the page changing at all.' },
            { id: 'e', text: 'Each component renders only once.', feedback: 'A component renders again whenever its state changes or its parent renders.' },
          ],
          correct: ['a', 'b', 'd'],
          explanation: 'A render is a pure function call. React changes the DOM later, in the commit, and only where something differs.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept',
          prompt: 'A click changes some state. In which order do these happen?',
          options: [
            { id: 'a', text: 'render, commit, paint' },
            { id: 'b', text: 'commit, render, paint', feedback: 'React must render first, to know what to change in the DOM.' },
            { id: 'c', text: 'paint, render, commit', feedback: 'The browser can only paint what is already in the DOM.' },
          ],
          correct: ['a'],
          explanation: 'React renders to work out the new JSX, commits the changes to the DOM, then the browser paints.',
        },
      ],
    },
  ],
  masteryRequires: ['render-lab', 'rendering-check'],
};

/* ================================================================== */
/* react.reconciliation                                                 */
/* ================================================================== */

type Keys = (string | number)[];

/** diffList(before, after) sorts the keys into these three lists. */
const diffIs = (id: string, before: Keys, after: Keys, want: { kept: Keys; added: Keys; removed: Keys }, description: string) =>
  reactCheck(id, description, `const got = diffList(${JSON.stringify(before)}, ${JSON.stringify(after)}); must(got !== undefined, "It gave back undefined. Is there a return?"); const want = ${JSON.stringify(want)}; for (const part of ["kept", "added", "removed"]) must(show(got[part]) === show(want[part]), "Before: " + show(${JSON.stringify(before)}) + ", after: " + show(${JSON.stringify(after)}) + ". Your list " + part + " is " + show(got[part]) + ".");`);

const reconciliation: Lesson = {
  estimatedMinutes: 55,
  objectives: [
    { id: 'o1', text: 'Predict whether a component keeps or loses its state when the JSX around it changes.' },
    { id: 'o2', text: 'Explain how keys let React match list items between renders.' },
    { id: 'o3', text: 'Fix a list that uses the index as its key, so state stays with the right item.' },
    { id: 'o4', text: 'Use a changed key on purpose to give a component fresh state.' },
  ],
  newTerms: [
    { term: 'reconciliation', plain: 'React comparing the new tree of elements with the one from the last render, to find what to change in the DOM.', concept: 'reconciliation' },
    { term: 'virtual DOM', plain: 'A popular name for React\'s tree of elements: the plain-object picture of the screen that React compares. It is not a second, hidden DOM.', concept: 'reconciliation' },
    { term: 'position', plain: 'Where an element sits in the tree: which parent it is in, and whether it is the first child, the second, and so on.' },
    { term: 'key', plain: 'A name you give each item of a list, such as key={todo.id}. React uses it to match the items between renders.', concept: 'reconciliation' },
    { term: 'stable id', plain: 'An id that belongs to one item and never changes. The item keeps it when the list is sorted, or when other items come and go.' },
    { term: 'event handler', plain: 'A function React runs when something happens on the page, such as a click on a button.', concept: 'events' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Keys are like name tags in a classroom',
      intro: 'A teacher hands back homework after the class has changed seats. Matching by seat number goes wrong. Matching by name tag always works. React matches list items the same way.',
      pairs: [
        { icon: '💺', everyday: 'Seat numbers: first seat, second seat…', idea: 'Positions in the list (0, 1, 2…) used as keys' },
        { icon: '🏷️', everyday: 'A name tag on each student', idea: 'A [[key]]: an id that stays with one item' },
        { icon: '📓', everyday: 'Each student\'s homework', idea: 'Each item\'s state, such as the text typed into its box' },
        { icon: '🚶', everyday: 'A student leaves, and everyone moves up a seat', idea: 'An item is removed, or the list is sorted' },
        { icon: '✅', everyday: 'Hand homework back by name, and everyone gets their own', idea: 'Match by key, and state stays with the right item' },
      ],
      limits: 'A teacher can see faces. React only sees each element\'s type, its position and its key. And name tags only need to be different within one classroom: keys only need to differ within one list.',
    },
    {
      kind: 'text',
      heading: 'Comparing two trees',
      body: 'After each render, React has two trees of elements: the one from the last render, and the new one. It compares them, element by element, from the top. This comparing is called [[reconciliation]].\n\nThen React changes only what differs. Some people call this tree of elements the [[virtual DOM]].',
    },
    {
      kind: 'steps',
      heading: 'React\'s three rules',
      steps: [
        { title: 'Same type, same place: keep it', detail: 'If an h1 is still an h1, React keeps the same DOM element. It only updates what changed, such as the text or the className. A component of the same type keeps its state.' },
        { title: 'Different type, same place: replace it', detail: 'If a div becomes a section, or a Counter becomes a Timer, React removes the old one with everything inside it. All their state is lost. Then it builds the new one from scratch.' },
        { title: 'Lists: match by key', detail: 'For the items of a list, React matches old and new items by their keys, not by their [[position]].' },
      ],
    },
    {
      kind: 'text',
      heading: 'State belongs to a position',
      body: 'React does not know which line of your code made an element. It only sees what sits at each [[position]] in the tree. So state is tied to that position, not to a line of code.\n\nIn the two versions below, a Counter is shown either way. Only one of them keeps the count.',
    },
    {
      kind: 'code',
      heading: 'Same place, or a new wrapper?',
      language: 'jsx',
      code: `// Version 1: a Counter sits in the same place either way.
// Switching isFancy keeps the count.
function Panel({ isFancy }) {
  return (
    <div>
      {isFancy ? <Counter color="gold" /> : <Counter color="grey" />}
    </div>
  );
}

// Version 2: the wrapper changes type, div or section.
// Switching isFancy loses the count: Counter starts again at 0.
function Panel2({ isFancy }) {
  return isFancy ? <div><Counter /></div> : <section><Counter /></section>;
}`,
      caption: 'In version 1, React sees "a Counter inside a div" both times, and only the color prop changes. In version 2, the div becomes a section, so React removes everything inside it.',
    },
    {
      kind: 'text',
      heading: 'Lists need keys',
      body: 'In a list, items move. One is deleted, another is added at the top, the whole list is sorted. React needs to know which new item is which old item.\n\nA [[key]] tells it. With `key={todo.id}`, React matches items by id. An item keeps its DOM element and its state, even when it moves.\n\nWithout keys, React matches items by position: first with first, second with second. While you develop, it also shows a warning in the console.',
    },
    {
      kind: 'code',
      heading: 'Delete the first row: what React thinks',
      language: 'text',
      code: `The index as key                An id as key

before   0 tea                  before   t1 tea
         1 milk                          m2 milk
         2 jam                           j3 jam

after    0 milk                 after    m2 milk
         1 jam                           j3 jam

React:   "row 2 is gone"        React:   "row t1 is gone"`,
      caption: 'You deleted tea both times. With the index as key, the numbers move up, so React believes that the last row was deleted. With an id, React sees what really happened.',
    },
    {
      kind: 'code',
      heading: 'Where the index comes from',
      language: 'js',
      code: `const items = ["tea", "milk"];

const rows = items.map((item, index) => index + ": " + item);
console.log(rows);           // [ "0: tea", "1: milk" ]

const notes = { tea: "green" };
const name = "milk";
console.log(notes["tea"]);       // green: the property called tea
console.log(notes[name]);        // undefined: there is no property called milk
console.log(notes[name] || "-"); // -`,
      caption: 'map can give your function a second value: the index. Square brackets read a property whose name is in a text or a variable. And `a || b` gives b when a is undefined or empty. You will meet all three below.',
    },
    {
      kind: 'trace',
      heading: 'Notes stored by position, or by key',
      intro: 'A model in plain JavaScript. Each row of a shopping list has a box where you typed a note. byIndex keeps the notes the way key={index} would. byKey keeps them the way a real key would. Watch what happens when tea, the first row, is removed.',
      code: `let items = ["tea", "milk", "jam"];
const byIndex = ["green", "oat", "strawberry"];
const byKey = { tea: "green", milk: "oat", jam: "strawberry" };
items = items.filter((item) => item !== "tea");
console.log(items[0] + " shows " + byIndex[0]);
console.log(items[1] + " shows " + byIndex[1]);
console.log(items[0] + " shows " + byKey[items[0]]);
console.log(items[1] + " shows " + byKey[items[1]]);`,
      steps: [
        { line: 1, say: 'Three items, in this order.', vars: { items: '[ "tea", "milk", "jam" ]' } },
        { line: 2, say: 'Notes stored by position: row 0 has "green", row 1 has "oat", row 2 has "strawberry".', vars: { items: '[ "tea", "milk", "jam" ]', byIndex: '[ "green", "oat", "strawberry" ]' } },
        { line: 3, say: 'Notes stored by key: each note is filed under its own item.', vars: { items: '[ "tea", "milk", "jam" ]', byIndex: '[ "green", "oat", "strawberry" ]', byKey: '{ tea: "green", milk: "oat", jam: "strawberry" }' } },
        { line: 4, say: 'Remove tea. Now milk is in position 0, and jam is in position 1.', vars: { items: '[ "milk", "jam" ]', byIndex: '[ "green", "oat", "strawberry" ]', byKey: '{ tea: "green", milk: "oat", jam: "strawberry" }' } },
        { line: 5, say: 'By position, row 0 still has the note "green". But row 0 is now milk!', vars: { items: '[ "milk", "jam" ]', byIndex: '[ "green", "oat", "strawberry" ]', byKey: '{ tea: "green", milk: "oat", jam: "strawberry" }' }, out: 'milk shows green' },
        { line: 6, say: 'Jam gets milk\'s old note. Every note has slid onto the wrong item.', vars: { items: '[ "milk", "jam" ]', byIndex: '[ "green", "oat", "strawberry" ]', byKey: '{ tea: "green", milk: "oat", jam: "strawberry" }' }, out: 'jam shows oat' },
        { line: 7, say: 'By key, milk finds its own note.', vars: { items: '[ "milk", "jam" ]', byIndex: '[ "green", "oat", "strawberry" ]', byKey: '{ tea: "green", milk: "oat", jam: "strawberry" }' }, out: 'milk shows oat' },
        { line: 8, say: 'And jam keeps "strawberry". The notes stayed with their items.', vars: { items: '[ "milk", "jam" ]', byIndex: '[ "green", "oat", "strawberry" ]', byKey: '{ tea: "green", milk: "oat", jam: "strawberry" }' }, out: 'jam shows strawberry' },
      ],
    },
    {
      kind: 'text',
      heading: 'Choosing a good key',
      body: '- Use a [[stable id]] that belongs to the item, such as todo.id.\n- Keys only need to differ among the items of one list. Two different lists may use the same ids.\n- The index is only safe for a list that never changes order, and where nothing is added or removed except at the end.\n- Never make keys up during a render, such as `key={Math.random()}`. Every render brings new keys, so React removes and rebuilds every item. Typed text and other state are lost.\n\nReact keeps the key for itself. If a component needs the id too, pass it again as a normal prop, such as `id={todo.id}`.',
    },
    {
      kind: 'text',
      heading: 'Resetting a component on purpose',
      body: 'Keys decide which component is which. So a new key means a new component, with fresh state.\n\n`<Profile key={userId} />` starts again from scratch whenever userId changes. That is handy for a form that should empty itself when you switch to another person.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Index keys in a list that changes',
      body: 'With `key={index}`, React matches rows by position. Remove or add an item near the top, or sort the list, and each row\'s state slides onto its neighbour. Use a stable id from the data instead.',
    },
    {
      kind: 'summary',
      points: [
        'After each render, React compares the new element tree with the old one. This is reconciliation. Then it changes only what differs.',
        'Same type in the same place: React keeps the element and its state. A different type: React removes the old one, state and all.',
        'State belongs to a position in the tree, not to a line of your code.',
        'Keys match list items between renders. Use a stable id that differs among the items of that list.',
        'Index keys break when items move. Changing a key on purpose gives a component fresh state.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Using the index as the key in a list that can be sorted, filtered or edited.', why: 'React matches rows by position, so state such as typed text ends up on the wrong item.', fix: 'Use a stable id from the data: key={item.id}.' },
    { mistake: 'Making keys with Math.random() during a render.', why: 'Every render brings new keys. React rebuilds every item, which is slow and loses their state.', fix: 'Give each item its id once, when the item is created, and keep it.' },
    { mistake: 'Changing the wrapper around a component, such as div to section, just for a new look.', why: 'A different type in the same place means React removes the old tree. The state inside it is lost.', fix: 'Keep the same element type, and change its className instead.' },
  ],
  realWorld: [
    'Chat apps key every message by its id, so new messages can arrive without disturbing the old ones.',
    'A sortable table with a text box in each row needs id keys. Otherwise typed text jumps between rows when you sort.',
    'A profile page often puts key={userId} on its form, so switching users starts the form from a clean slate.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'keys-warmup',
      title: 'Warm-Up: Same or New?',
      brief: 'Write three one-line rules that React uses when it compares two renders. It is a small model in plain JavaScript.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `return oldType === newType ? "keep" : "replace";`. An if with two returns is fine too.',
        'Job 2: map gives back a new array: `return todos.map((todo) => todo.id);`.',
        'Job 3: includes tells you whether the key is there. The ! turns the answer around: `return !newKeys.includes(key);`.',
      ],
      starterCode: `// 1. The element at one place had the type oldType, and now has newType.
//    Give back "keep" when the types are the same, and "replace" when not.
function keepOrReplace(oldType, newType) {

}

// 2. todos is a list such as [{ id: "a", text: "Milk" }].
//    Give back an array with the key of every item: its id.
function keysOf(todos) {

}

// 3. Give back true when this key is no longer in newKeys, so that
//    React removes the item. newKeys.includes(key) tells you if it is there.
function isRemoved(key, newKeys) {

}

console.log(keepOrReplace("div", "section"));
console.log(keysOf([{ id: "a", text: "Milk" }, { id: "b", text: "Eggs" }]));
console.log(isRemoved("a", ["b", "c"]));
`,
      tests: [
        reactCheck('t1', 'An h1 that stays an h1 is kept', 'gave(keepOrReplace("h1", "h1"), "keep");'),
        reactCheck('t2', 'A div that becomes a section is replaced', 'gave(keepOrReplace("div", "section"), "replace");'),
        reactCheck('t3', 'keysOf gives back the ids, in order', 'gave(keysOf([{ id: "m2", text: "Milk" }, { id: "e7", text: "Eggs" }]), ["m2", "e7"], "For the ids m2 and e7, it");'),
        reactCheck('t4', 'isRemoved is true for a key that is gone, and false for one that is still there', 'gave(isRemoved("a", ["b", "c"]), true, "isRemoved(\\"a\\", [\\"b\\", \\"c\\"])"); gave(isRemoved("b", ["b", "c"]), false, "isRemoved(\\"b\\", [\\"b\\", \\"c\\"])");'),
      ],
      solution: `function keepOrReplace(oldType, newType) {
  return oldType === newType ? "keep" : "replace";
}

function keysOf(todos) {
  return todos.map((todo) => todo.id);
}

function isRemoved(key, newKeys) {
  return !newKeys.includes(key);
}

console.log(keepOrReplace("div", "section"));
console.log(keysOf([{ id: "a", text: "Milk" }, { id: "b", text: "Eggs" }]));
console.log(isRemoved("a", ["b", "c"]));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'keys-lab',
      title: 'Match by Key',
      brief: 'Write the matching step React does for a list: given the keys before and after a render, find which items are kept, added and removed.',
      difficulty: 3,
      xp: 160,
      hints: [
        'Go through newKeys. If oldKeys includes the key, push it onto kept. If not, push it onto added.',
        'Then go through oldKeys. If newKeys does not include the key, push it onto removed.',
        '!newKeys.includes(key) is true when key is missing from newKeys.',
      ],
      starterCode: `// A small model of how React matches list items by key.
// oldKeys and newKeys are the keys of a list before and after a render.
//
// diffList(oldKeys, newKeys) gives back an object with three arrays:
//   kept:    keys in both lists (React keeps those items and their state)
//   added:   keys only in newKeys (React creates new items)
//   removed: keys only in oldKeys (React removes those items)
// kept and added follow the order of newKeys. removed follows oldKeys.
// list.includes(x) is true when x is in the list.
//
//   diffList(["a", "b", "c"], ["b", "c", "d"]) gives
//   { kept: ["b", "c"], added: ["d"], removed: ["a"] }
function diffList(oldKeys, newKeys) {
  const kept = [];
  const added = [];
  const removed = [];
  // your code here
  return { kept: kept, added: added, removed: removed };
}

console.log(diffList(["a", "b", "c"], ["b", "c", "d"]));
`,
      tests: [
        diffIs('t1', ['a', 'b', 'c'], ['b', 'c', 'd'], { kept: ['b', 'c'], added: ['d'], removed: ['a'] }, 'One item removed at the start and one added at the end'),
        diffIs('t2', ['a', 'b', 'c'], ['c', 'a', 'b'], { kept: ['c', 'a', 'b'], added: [], removed: [] }, 'A sorted list keeps every item: nothing is added or removed'),
        diffIs('t3', ['a', 'b'], ['x', 'a', 'b'], { kept: ['a', 'b'], added: ['x'], removed: [] }, 'A new item at the top is added, and the others are kept'),
        diffIs('t4', ['a', 'b'], [], { kept: [], added: [], removed: ['a', 'b'] }, 'An empty new list removes every item'),
        diffIs('t5', [0, 1, 2], [0, 1], { kept: [0, 1], added: [], removed: [2] }, 'With index keys, removing the first of three rows looks like removing the last one'),
      ],
      solution: `// A small model of how React matches list items by key.

function diffList(oldKeys, newKeys) {
  const kept = [];
  const added = [];
  const removed = [];
  for (const key of newKeys) {
    if (oldKeys.includes(key)) {
      kept.push(key);
    } else {
      added.push(key);
    }
  }
  for (const key of oldKeys) {
    if (!newKeys.includes(key)) {
      removed.push(key);
    }
  }
  return { kept: kept, added: added, removed: removed };
}

console.log(diffList(["a", "b", "c"], ["b", "c", "d"]));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'debug',
      id: 'index-key-bug',
      title: 'The Wandering Notes',
      brief: 'Notes jump to the wrong item when a row is deleted. Read the ticket and the evidence, then fix keyFor so every test passes.',
      difficulty: 3,
      xp: 150,
      hints: [
        'Compare the keys before and after deleting tea. Which key does milk have afterwards?',
        'The key comes from keyFor. It uses the position. Does the position stay with an item when the list changes?',
        'Each item has an id that never changes. Use it as the key: return item.id;',
      ],
      ticket: {
        title: 'LIST-58: Notes jump to the wrong item',
        reporter: 'A customer',
        severity: 'medium',
        body: 'I wrote "green" next to tea and "oat" next to milk. Then I deleted tea. Now milk says "green" and jam says "oat". My notes moved down the list!',
      },
      evidence: [
        { label: 'Screen before deleting tea', content: 'tea: green\nmilk: oat\njam: -' },
        { label: 'Screen after deleting tea', content: 'milk: green\njam: oat' },
        { label: 'Keys used for the rows', content: 'Before: tea is 0, milk is 1, jam is 2\nAfter: milk is 0, jam is 1' },
      ],
      buggyCode: `// A small model of a shopping list. Each row has a box for a note.
// Like React, the model keeps each row's note under the row's key.
let items = [
  { id: "t1", name: "tea" },
  { id: "m2", name: "milk" },
  { id: "j3", name: "jam" },
];
const notes = {}; // key → the note typed in that row

function keyFor(item, index) {
  return index;
}

function typeNote(index, text) {
  notes[keyFor(items[index], index)] = text;
}

function removeItem(id) {
  items = items.filter((item) => item.id !== id);
}

function screen() {
  return items.map((item, index) => item.name + ": " + (notes[keyFor(item, index)] || "-"));
}

typeNote(0, "green");
typeNote(1, "oat");
removeItem("t1");
console.log(screen());
`,
      tests: [
        reactCheck('t1', 'After tea is deleted, milk still shows its own note, "oat"', 'const s = screen(); must(s[0] === "milk: oat", "The first row shows " + show(s[0]) + ".");'),
        reactCheck('t2', 'Jam shows no note, because nobody typed one for it', 'const s = screen(); must(s[1] === "jam: -", "The second row shows " + show(s[1]) + ".");'),
        reactCheck('t3', 'Adding bread at the top of the list moves no notes', 'items = [{ id: "b4", name: "bread" }, ...items]; const s = screen(); must(show(s) === show(["bread: -", "milk: oat", "jam: -"]), "With bread at the top, the rows show " + show(s) + ".");'),
      ],
      rootCause: 'Each row used its position as its key. When tea was deleted, milk moved up to position 0. So its key became 0: the key that tea\'s note was stored under. Milk showed tea\'s note, and jam showed milk\'s.\n\nThe fix uses the item\'s own id as its key. The id stays with the item wherever it moves, so its note does too.',
      solution: `// A small model of a shopping list. Each row has a box for a note.
// Like React, the model keeps each row's note under the row's key.
let items = [
  { id: "t1", name: "tea" },
  { id: "m2", name: "milk" },
  { id: "j3", name: "jam" },
];
const notes = {}; // key → the note typed in that row

function keyFor(item, index) {
  return item.id;
}

function typeNote(index, text) {
  notes[keyFor(items[index], index)] = text;
}

function removeItem(id) {
  items = items.filter((item) => item.id !== id);
}

function screen() {
  return items.map((item, index) => item.name + ": " + (notes[keyFor(item, index)] || "-"));
}

typeNote(0, "green");
typeNote(1, "oat");
removeItem("t1");
console.log(screen());
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'reconciliation-check',
      title: 'Keep or Rebuild?',
      brief: 'Predict when React keeps a component and its state, and when it starts again.',
      difficulty: 3,
      xp: 120,
      passThreshold: 0.8,
      hints: ['React only sees the type, the position and the key of each element.', 'A key that changes means a new component.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'The Counter shows 5. Then isFancy changes from false to true. What does the Counter show now?',
          code: 'function Panel({ isFancy }) {\n  return (\n    <div>\n      {isFancy ? <Counter color="gold" /> : <Counter color="grey" />}\n    </div>\n  );\n}',
          codeLanguage: 'jsx',
          options: [
            { id: 'a', text: '5: it is the same type in the same place, so React keeps it and its state' },
            { id: 'b', text: '0: it comes from a different part of the code', feedback: 'React does not see your code, only the result. Both times there is a Counter in the same place.' },
            { id: 'c', text: 'Nothing: React stops with an error', feedback: 'Switching between two Counters is fine. Only the color prop changes.' },
          ],
          correct: ['a'],
          explanation: 'React sees "a Counter, first inside the div" before and after. Same type, same position, so the state is kept.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'The Counter shows 5. Then isFancy changes. What does the Counter show now?',
          code: 'function Panel({ isFancy }) {\n  return isFancy\n    ? <div><Counter /></div>\n    : <section><Counter /></section>;\n}',
          codeLanguage: 'jsx',
          options: [
            { id: 'a', text: '0: the wrapper changed type, so React removed the old Counter and made a new one' },
            { id: 'b', text: '5: the Counter itself did not change', feedback: 'Its parent switched between section and div. React removes everything inside an element whose type changes.' },
          ],
          correct: ['a'],
          explanation: 'A different type at the same position means React removes the old element and everything inside it. The new Counter starts at 0.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'A list uses key={index}, and each row has a text box. You type in the first row, then delete the first item. Where does your text appear?',
          options: [
            { id: 'a', text: 'In the new first row, which shows a different item' },
            { id: 'b', text: 'Nowhere: it goes with the deleted item', feedback: 'That is what a stable id key would do. With index keys, React thinks the last row was removed.' },
            { id: 'c', text: 'In the last row', feedback: 'The last row is the one React removes. Row 0 is kept, with its text.' },
          ],
          correct: ['a'],
          explanation: 'The keys go from 0, 1, 2 to 0, 1. React keeps rows 0 and 1, and removes row 2. Row 0 keeps your text, but now shows the next item.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'A list uses key={Math.random()}. What happens on every render?',
          options: [
            { id: 'a', text: 'Every item gets a new key, so React rebuilds every item and their state is lost.' },
            { id: 'b', text: 'Nothing special: random keys are always different, which is all keys need.', feedback: 'Keys must also stay the same for an item between renders. Random keys change every time.' },
            { id: 'c', text: 'React sorts the items into random order.', feedback: 'Keys never change the order. The order comes from the array.' },
          ],
          correct: ['a'],
          explanation: 'A key must be stable. New keys on every render mean React treats every item as new.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept',
          prompt: 'Select ALL the statements about keys that are true.',
          options: [
            { id: 'a', text: 'Keys only need to differ among the items of one list.' },
            { id: 'b', text: 'A good key stays the same for an item across renders.' },
            { id: 'c', text: 'Your component can read its own key as props.key.', feedback: 'React keeps the key for itself. Pass the id again as a normal prop if the component needs it.' },
            { id: 'd', text: 'Giving a component a new key gives it fresh state.' },
            { id: 'e', text: 'Every key must differ from every other key in the whole app.', feedback: 'Two separate lists may use the same keys. They only need to differ within one list.' },
          ],
          correct: ['a', 'b', 'd'],
          explanation: 'Keys are stable names that React keeps for itself. They only need to differ among siblings, and a new key means a new component.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'A chat page shows <ChatInput key={friendId} />. You type a message to Ada, then switch to Bo before sending it. What happens to the typed text?',
          options: [
            { id: 'a', text: 'It is cleared: a new key means a brand-new ChatInput with fresh state.' },
            { id: 'b', text: 'It stays in the box, ready to send to Bo.', feedback: 'That is what would happen without the key. The key changed, so React made a new ChatInput.' },
          ],
          correct: ['a'],
          explanation: 'friendId changed, so the key changed. React removes the old ChatInput and creates a new one. Your half-written message to Ada is not sent to Bo by mistake.',
        },
      ],
    },
  ],
  masteryRequires: ['keys-lab', 'reconciliation-check'],
};

/** Lessons keyed by topic id. */
export const reactBasicsLessons: Record<TopicId, Lesson> = {
  'react.components': components,
  'react.props': props,
  'react.state': state,
  'react.rendering': rendering,
  'react.reconciliation': reconciliation,
};
