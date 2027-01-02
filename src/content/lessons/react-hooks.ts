import type { Lesson, TopicId } from '../types';
import { holds } from './fund-kit';
import { reactCheck } from './react-kit';

/**
 * Lessons for: react.hooks, react.effects, react.refs, react.context, react.composition.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). Each
 * lesson only uses ideas from its own topic and its prerequisites; `npm test`
 * checks this, and runs every trace and code lab.
 *
 * Prerequisite chains worth knowing while editing:
 * - hooks needs state and closures. Rendering is NOT in the chain, so
 *   "Strict Mode" and "commit phase" are avoided (effects defines Strict Mode
 *   as a new word). Browser events, timers, errors (throw), spread and Map are
 *   not in the chain either: "event handler" is written "click handler".
 * - effects and refs add only hooks, so setInterval and setTimeout are new
 *   words in both.
 * - context adds props and hooks; composition (children, slots) is not in its
 *   chain, so "the children prop" is avoided there.
 * - composition needs only props: no state, no hooks, no "re-render", and no
 *   "prop drilling" (a context word). Its examples never call a hook.
 *
 * React cannot run in the sandbox, so labs and traces use small plain
 * JavaScript models of React, and say so.
 */

/* ================================================================== */
/* react.hooks                                                          */
/* ================================================================== */

/** For the checks of custom-hook-lab: the drawn component shows this text. */
const SHOWS = 'const shows = (drawn, text, who) => must(drawn.text === text, who + " shows " + show(drawn.text) + "."); ';

const hooks: Lesson = {
  estimatedMinutes: 55,
  objectives: [
    { id: 'o1', text: 'Spot code that breaks the rules of hooks, and say which rule it breaks.' },
    { id: 'o2', text: 'Explain how React matches each hook call to its saved value by the order of the calls.' },
    { id: 'o3', text: 'Write a custom hook that several components share, each with its own state.' },
    { id: 'o4', text: 'Predict which values a function sees when it was made during an earlier render.' },
  ],
  newTerms: [
    { term: 'hook', plain: 'A special React function whose name starts with use, such as useState. It lets a component keep something between renders.', concept: 'hooks' },
    { term: 'top level', plain: 'Directly inside the component function: not inside an if, a loop or another function, and before any early return.' },
    { term: 'slot', plain: 'One place in the list React keeps for a component. Each hook call gets one slot, in order.' },
    { term: 'custom hook', plain: 'Your own function whose name starts with use, and which calls other hooks inside. It lets several components share the same logic.', concept: 'hooks' },
    { term: 'stale value', plain: 'An old value that a function still sees, because the function was made during an earlier render.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Hooks are like numbered pegs in a cloakroom',
      intro: 'Picture a cloakroom with a row of numbered pegs for one class. The attendant never reads name tags. The first coat goes on the first peg, the second coat on the second, and so on. React keeps hook values the same way.',
      pairs: [
        { icon: '🧥', everyday: 'A row of pegs for one class', idea: 'A list of [[slot|slots]] that React keeps for one component' },
        { icon: '🔢', everyday: 'The first coat goes on the first peg', idea: 'The first [[hook]] call gets the first slot, the second call gets the second' },
        { icon: '🚶', everyday: 'Every day, the pupils line up in the same order', idea: 'Every render must call the hooks in the same order' },
        { icon: '🙈', everyday: 'The attendant only counts, and never reads names', idea: 'React does not know your variable names, only the order of the calls' },
        { icon: '❌', everyday: 'One pupil skips the line, and everyone after gets the wrong coat', idea: 'A hook skipped on one render makes later hooks read the wrong slot' },
      ],
      limits: 'An attendant might notice a mix-up. React can spot a change in how many hooks were called, and it stops with an error. A change in the order alone often goes unnoticed. Also, each copy of a component on the screen has its own row of pegs.',
    },
    {
      kind: 'text',
      heading: 'A family of use functions',
      body: 'You have already met `useState`. It lets a component remember a value between renders. `useState` is one of a family of special functions called [[hook|hooks]].\n\nEvery hook name starts with `use`. React has a few more built in, and you will meet them in the next lessons. You can also write your own.',
    },
    {
      kind: 'text',
      heading: 'The two rules of hooks',
      body: '**Rule 1: only call hooks at the [[top level]].** Call them directly inside your component, before any early `return`. Never call a hook inside an `if`, inside a loop, or inside a function within your component, such as a click handler.\n\n**Rule 2: only call hooks from React functions.** That means from a component, or from a [[custom hook]]. Never from an ordinary JavaScript function.\n\nBoth rules have one goal: every render calls the same hooks, in the same order.\n\nYou do not have to watch for this alone. Most React projects use a code checker: a tool that reads your code and warns you about a broken rule.',
    },
    {
      kind: 'code',
      heading: 'Breaking rule 1',
      language: 'jsx',
      code: 'function Profile({ showAge }) {\n  if (showAge) {\n    const [age, setAge] = useState(36);        // a hook inside an if\n    return <p>Age: {age}</p>;\n  }\n  const [city, setCity] = useState("Paris");   // a hook after an early return\n  return <p>City: {city}</p>;\n}',
      caption: 'Each render calls only one of the two hooks. Which one depends on `showAge`, so the order changes from render to render.',
    },
    {
      kind: 'code',
      heading: 'Keeping rule 1',
      language: 'jsx',
      code: 'function Profile({ showAge }) {\n  const [age, setAge] = useState(36);          // always the first hook\n  const [city, setCity] = useState("Paris");   // always the second hook\n  if (showAge) {\n    return <p>Age: {age}</p>;                  // the if comes after the hooks\n  }\n  return <p>City: {city}</p>;\n}',
      caption: 'Both hooks run on every render, in the same order. The `if` now only decides what to show.',
    },
    {
      kind: 'text',
      heading: 'Why the order matters',
      body: 'React does not see your variable names. For each component, it keeps a list of [[slot|slots]]: one slot per hook call.\n\nOn every render, React starts again at the first slot. The first hook call gets slot 0, the second gets slot 1, and so on. That is how `useState` finds the value it stored last time.',
    },
    {
      kind: 'code',
      heading: 'Two hooks, two slots',
      language: 'text',
      code: `Your code                                      React's list

const [age, setAge]   = useState(36);       →  slot 0: 36
const [city, setCity] = useState("Paris");  →  slot 1: "Paris"

After setAge(37), on the next render:

the first useState call                     →  slot 0: 37
the second useState call                    →  slot 1: "Paris"`,
      caption: 'Nothing in the list says "age" or "city". React only knows: first call, first slot. Second call, second slot.',
    },
    {
      kind: 'text',
      heading: 'When the order changes',
      body: 'If a render calls more or fewer hooks than the one before, React notices and stops with an error. If the number stays the same but two hooks of the same kind, such as two `useState` calls, swap places, React cannot tell. The values quietly land in the wrong place.',
    },
    {
      kind: 'trace',
      heading: 'A model of hook slots',
      intro: 'This is a small model of what React does inside. It is not React\'s real code. `useSlot` plays the part of `useState`, but it only gives back the value. Watch what goes wrong when the second render runs the `else` part instead of the `if` part.',
      code: 'const slots = [];\nlet next = 0;\nfunction useSlot(initial) {\n  const i = next;\n  next = next + 1;\n  if (i === slots.length) {\n    slots.push(initial);\n  }\n  return slots[i];\n}\nfunction Profile(showAge) {\n  let detail;\n  if (showAge) {\n    detail = "age " + useSlot(36);\n  } else {\n    detail = "city " + useSlot("Paris");\n  }\n  const name = useSlot("Ada");\n  console.log(name + ", " + detail);\n}\nfunction render(showAge) {\n  next = 0;\n  Profile(showAge);\n}\nrender(true);\nrender(false);',
      steps: [
        { line: 1, say: 'React keeps a list of slots for each component. This one starts empty.', vars: { slots: '[]' } },
        { line: 2, say: '`next` is the number of the slot that the next hook call will get.', vars: { slots: '[]', next: '0' } },
        { line: 25, say: 'The first render, with the age shown.', vars: { slots: '[]', next: '0' } },
        { line: 22, say: 'Every render starts again at slot 0.', vars: { slots: '[]', next: '0' } },
        { line: 14, say: '`showAge` is true, so this hook runs. It is the first call, so it gets slot 0. The slot is empty, so 36 is stored there.', vars: { slots: '[ 36 ]', next: '1' } },
        { line: 18, say: 'The name hook is the second call. It gets slot 1, and stores "Ada" there.', vars: { slots: '[ 36, "Ada" ]', next: '2' } },
        { line: 19, say: 'Everything is right so far.', vars: { slots: '[ 36, "Ada" ]', next: '2' }, out: 'Ada, age 36' },
        { line: 26, say: 'The second render. This time the city should be shown.', vars: { slots: '[ 36, "Ada" ]', next: '2' } },
        { line: 22, say: 'Back to slot 0.', vars: { slots: '[ 36, "Ada" ]', next: '0' } },
        { line: 16, say: 'This hook asks for "Paris". But it is now the **first** call, so it gets slot 0. That slot already holds 36.', vars: { slots: '[ 36, "Ada" ]', next: '1' } },
        { line: 18, say: 'The name hook is still the second call, so it still gets "Ada".', vars: { slots: '[ 36, "Ada" ]', next: '2' } },
        { line: 19, say: 'The city shows 36. Two different hooks took turns on the same slot. React could not tell, because it only counts calls.', vars: { slots: '[ 36, "Ada" ]', next: '2' }, out: 'Ada, city 36' },
      ],
    },
    {
      kind: 'code',
      heading: 'The same lines, twice',
      language: 'jsx',
      code: `function Lamp() {
  const [on, setOn] = useState(false);
  const flip = () => setOn(!on);          // ! turns true into false, and back
  return <button onClick={flip}>{on ? "On" : "Off"}</button>;
}

function Menu() {
  const [open, setOpen] = useState(false);
  const flip = () => setOpen(!open);      // the same idea again
  return <button onClick={flip}>{open ? "Close menu" : "Open menu"}</button>;
}`,
      caption: 'Both components need an on/off switch. The first two lines of each do the same job, with other names.',
    },
    {
      kind: 'text',
      heading: 'Custom hooks: share the logic, not the values',
      body: 'When two components need the same logic, move it into a [[custom hook]]. A custom hook is a function whose name starts with `use`, followed by a capital letter. Inside, it calls other hooks.\n\nEach component that calls a custom hook gets its **own** state. The hook shares the code, not the values. It is like calling `makeCounter` twice in the closures lesson: two calls, two separate sets of variables.',
    },
    {
      kind: 'code',
      heading: 'A custom hook for an on/off switch',
      language: 'jsx',
      code: 'function useToggle(start) {\n  const [on, setOn] = useState(start);   // a hook inside a hook: allowed\n  const flip = () => setOn(!on);\n  return [on, flip];\n}\n\nfunction Lamp() {\n  const [lit, flipLit] = useToggle(false);   // this Lamp gets its own state\n  return <button onClick={flipLit}>{lit ? "On" : "Off"}</button>;\n}',
      caption: 'useToggle gives back an array with the value and a function, like useState does. `Lamp` gives them its own names. `Menu` can use the same hook. The name starts with `use`, so the code checker knows that the rules of hooks apply to it.',
    },
    {
      kind: 'text',
      heading: 'Each render has its own values',
      body: 'Each render is a separate call of your component function. A function made during a render is a [[closures|closure]]. It remembers the values from **that** render.\n\nReact usually gives you a fresh click handler on every render, so it sees the newest values. But if an old function is kept and called later, it still sees the old values. These are [[stale value|stale values]].',
    },
    {
      kind: 'code',
      heading: 'A function remembers its own render',
      language: 'js',
      code: 'function render(count) {\n  return () => console.log("count is " + count);   // a click handler made during this render\n}\nconst first = render(0);    // render 1: count is 0\nconst second = render(1);   // render 2: count is 1\nfirst();                    // count is 0: a stale value from render 1\nsecond();                   // count is 1',
      caption: 'This model shows two renders as two calls. Each handler keeps the `count` of the render that made it.',
    },
    {
      kind: 'text',
      heading: 'How to avoid an old value',
      body: 'When a function may run later, do not count on a value it remembers. Hand an [[updater function]] to the set function: `setCount((c) => c + 1)`. React calls it with the newest value, however old the function is.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Never put a hook inside an if',
      body: 'It is tempting to write `if (signedIn) { useState(0); }`. Do not. Call every hook at the top of the component, every time. Then use an `if` on the values, after the hooks. Skip work by checking a value, never by skipping a hook.',
    },
    {
      kind: 'summary',
      points: [
        'Hooks are special functions whose names start with use. useState is one of them.',
        'Call hooks only at the top level of a component or a custom hook: never inside an if, a loop or another function.',
        'React matches each hook call to its saved value by order, so every render must call the same hooks in the same order.',
        'A custom hook shares logic between components. Each component that calls it gets its own state.',
        'A function made during a render remembers that render\'s values. Called later, it can see stale values.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Calling a hook inside an if, or after an early return.', why: 'On renders where it is skipped, the later hooks read the wrong slots, or React stops with an error.', fix: 'Call every hook at the top of the component, before any return. Use the if on the values afterwards.' },
    { mistake: 'Calling a hook inside a click handler or a loop.', why: 'The number and order of the calls can change from render to render.', fix: 'Call the hook once, at the top. Use its value or its set function inside the handler.' },
    { mistake: 'Naming a helper getToggle when it calls useState.', why: 'Without use at the start, React\'s code checker does not know that the rules of hooks apply, so it cannot warn you.', fix: 'Start every custom hook name with use, then a capital letter, such as useToggle.' },
  ],
  realWorld: [
    'Most React projects switch on a code checker, eslint-plugin-react-hooks, that flags hooks called in the wrong place.',
    'Teams collect custom hooks such as useToggle or useOnlineStatus, so each component stays short.',
    'Many bugs where a button shows an old number turn out to be stale values from an earlier render.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'hooks-warmup',
      title: 'Warm-Up: Slots and Renders',
      brief: 'Three small jobs about order and memory. The last one repairs a component that breaks a rule of hooks.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: indexOf gives the place of an item in a list: `return calls.indexOf(name);`.',
        'Job 2: give back a function without calling it: `return () => "count is " + count;`.',
        'Job 3: the hook comes after an early return. Move the line with `useSlot` to the top, above the `if`.',
      ],
      starterCode: `// 1. calls is a list of hook calls in order, such as ["age", "city"].
//    Give back the number of the slot that the hook called name gets.
//    The first call gets slot 0. calls.indexOf(name) finds the place.
function slotOf(calls, name) {

}

// 2. Give back a function. When somebody calls it, it gives back
//    "count is " and the count of this render.
function makeHandler(count) {

}

// A small model of React's slots. You do not have to change it.
const slots = [];
let next = 0;
function useSlot(start) {
  const i = next;
  next = next + 1;
  if (i === slots.length) {
    slots.push(start);
  }
  return slots[i];
}
function render(props) {
  next = 0;
  return Welcome(props);
}

// 3. Repair Welcome: it must call its hook on every render.
function Welcome(props) {
  if (props.name === "") {
    return "Who are you?";
  }
  const greeting = useSlot("Hello");
  return greeting + ", " + props.name;
}

console.log(slotOf(["age", "city"], "city"));
console.log(render({ name: "" }));
console.log(render({ name: "Ada" }));
`,
      tests: [
        reactCheck('t1', 'The first hook gets slot 0, and the third gets slot 2', 'const calls = ["age", "city", "name"]; gave(slotOf(calls, "age"), 0, "For the first call, it"); gave(slotOf(calls, "name"), 2, "For the third call, it");'),
        reactCheck('t2', 'Each function remembers the count of its own render', 'const one = makeHandler(0); const two = makeHandler(1); must(typeof one === "function", "It gave back " + show(one) + ", not a function."); gave(one(), "count is 0", "The function of render 1"); gave(two(), "count is 1", "The function of render 2");'),
        reactCheck('t3', 'Welcome calls its hook on a render without a name too', 'render({ name: "" }); must(next === 1, "On a render without a name, Welcome called " + next + " hooks. It must call 1 every time.");'),
        reactCheck('t4', 'Welcome still shows the right texts', 'gave(render({ name: "" }), "Who are you?", "Without a name, it"); gave(render({ name: "Ada" }), "Hello, Ada", "For Ada, it");'),
      ],
      solution: `function slotOf(calls, name) {
  return calls.indexOf(name);
}

function makeHandler(count) {
  return () => "count is " + count;
}

// A small model of React's slots. You do not have to change it.
const slots = [];
let next = 0;
function useSlot(start) {
  const i = next;
  next = next + 1;
  if (i === slots.length) {
    slots.push(start);
  }
  return slots[i];
}
function render(props) {
  next = 0;
  return Welcome(props);
}

function Welcome(props) {
  const greeting = useSlot("Hello");
  if (props.name === "") {
    return "Who are you?";
  }
  return greeting + ", " + props.name;
}

console.log(slotOf(["age", "city"], "city"));
console.log(render({ name: "" }));
console.log(render({ name: "Ada" }));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'debug',
      id: 'hook-order-bug',
      title: 'The Swapped Drafts',
      brief: 'An editor mixes up its email draft and its chat draft. Read the ticket, find the hook that breaks the rules, and fix `Editor` so every test passes.',
      difficulty: 3,
      xp: 150,
      hints: [
        'Look at where each `useSlot` call sits. Is any of them inside an `if` or an `else`?',
        'On the chat tab, which call is the first hook call? Which slot does it get?',
        'Call both draft hooks every time, at the top. Then choose which draft to show with an `if` or with `? :`.',
      ],
      ticket: {
        title: 'EDIT-118: The chat tab shows the email draft',
        reporter: 'Support team',
        severity: 'medium',
        body: 'Users type an email draft, then switch to the chat tab. The chat tab shows the email text instead of the chat text. Switching back to email looks fine. Nobody changed the drafts.',
      },
      evidence: [
        { label: 'What the screen showed, render by render', content: 'Render 1, email tab: email: Dear team, (14px)\nRender 2, chat tab: chat: Dear team, (14px)\nRender 3, email tab: email: Dear team, (14px)\n\nExpected on render 2: chat: Quick note: (14px)' },
        { label: 'Slots after render 1', content: 'slot 0: "Dear team,"\nslot 1: 14' },
      ],
      buggyCode: '// A small model of React\'s hook slots (not React\'s real code).\n// You only need to fix Editor, at the bottom.\nconst slots = [];\nlet next = 0;\nlet calls = [];   // which hooks ran in the last render, for the tests\nfunction useSlot(initial) {\n  const i = next;\n  next = next + 1;\n  calls.push(initial);\n  if (i === slots.length) {\n    slots.push(initial);\n  }\n  return slots[i];\n}\nfunction render(component, props) {\n  next = 0;\n  calls = [];\n  return component(props);\n}\n\n// The component. It gives back the text it shows.\nfunction Editor(props) {\n  let text;\n  if (props.tab === "email") {\n    text = useSlot("Dear team,");     // the email draft\n  } else {\n    text = useSlot("Quick note:");    // the chat draft\n  }\n  const fontSize = useSlot(14);\n  return props.tab + ": " + text + " (" + fontSize + "px)";\n}\n\nconst first = render(Editor, { tab: "email" });\nconst second = render(Editor, { tab: "chat" });\nconst third = render(Editor, { tab: "email" });\nconsole.log(first);\nconsole.log(second);\nconsole.log(third);\n',
      tests: [
        holds('t1', 'first', 'email: Dear team, (14px)', 'The email tab shows "email: Dear team, (14px)"'),
        holds('t2', 'second', 'chat: Quick note: (14px)', 'The chat tab shows its own draft: "chat: Quick note: (14px)"'),
        holds('t3', 'third', 'email: Dear team, (14px)', 'Going back to the email tab still shows the email draft'),
        reactCheck('t4', 'Editor calls the same hooks, in the same order, on every render', 'render(Editor, { tab: "email" }); const onEmail = show(calls); render(Editor, { tab: "chat" }); const onChat = show(calls); must(onEmail === onChat, "On the email tab, the hooks were called with " + onEmail + ". On the chat tab, they were called with " + onChat + ".");'),
      ],
      rootCause: 'The two draft hooks sat in the two branches of an `if`. On the email tab, the email hook was the first call. On the chat tab, the chat hook was the first call instead. Both got slot 0, which held "Dear team,".\n\nThe fix calls both draft hooks on every render, at the top. Each one now always gets its own slot. The `if` (or `? :`) only chooses which draft to show.',
      solution: '// A small model of React\'s hook slots (not React\'s real code).\n// You only need to fix Editor, at the bottom.\nconst slots = [];\nlet next = 0;\nlet calls = [];   // which hooks ran in the last render, for the tests\nfunction useSlot(initial) {\n  const i = next;\n  next = next + 1;\n  calls.push(initial);\n  if (i === slots.length) {\n    slots.push(initial);\n  }\n  return slots[i];\n}\nfunction render(component, props) {\n  next = 0;\n  calls = [];\n  return component(props);\n}\n\n// The component. It gives back the text it shows.\nfunction Editor(props) {\n  const emailDraft = useSlot("Dear team,");   // always slot 0\n  const chatDraft = useSlot("Quick note:");   // always slot 1\n  const fontSize = useSlot(14);               // always slot 2\n  const text = props.tab === "email" ? emailDraft : chatDraft;\n  return props.tab + ": " + text + " (" + fontSize + "px)";\n}\n\nconst first = render(Editor, { tab: "email" });\nconst second = render(Editor, { tab: "chat" });\nconst third = render(Editor, { tab: "email" });\nconsole.log(first);\nconsole.log(second);\nconsole.log(third);\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'custom-hook-lab',
      title: 'Write a Custom Hook',
      brief: 'Using a small model of React, write a custom hook `useCounter` that two different components share. Each copy of a component must keep its own count.',
      difficulty: 3,
      xp: 160,
      hints: [
        'Start with `const [count, setCount] = useState(start);`.',
        '`add` is a function that calls `setCount(count + 1)`. `reset` calls `setCount(start)`.',
        'Give back an object: `{ count: count, add: add, reset: reset }`.',
      ],
      starterCode: '// A small model of React (not React\'s real code).\n// Each copy of a component on the screen has its own list of slots.\nlet slots = [];\nlet next = 0;\nfunction useState(initial) {\n  const mySlots = slots;\n  const i = next;\n  next = next + 1;\n  if (i === mySlots.length) {\n    mySlots.push(initial);\n  }\n  const setValue = (value) => {\n    mySlots[i] = value;\n  };\n  return [mySlots[i], setValue];\n}\n// render(component, componentSlots) draws one copy of a component.\n// In real React, a set function asks React to render again.\n// Here, you and the tests call render yourselves.\nfunction render(component, componentSlots) {\n  slots = componentSlots;\n  next = 0;\n  return component();\n}\n\n// 1. Write useCounter(start). It must call useState(start), then give back\n//    an object with three properties:\n//    - count: the current count\n//    - add: a function that sets the count to count + 1\n//    - reset: a function that sets the count back to start\nfunction useCounter(start) {\n  // your code here\n  return { count: start, add: () => {}, reset: () => {} };\n}\n\n// These two components use your custom hook. Do not change them.\nfunction Clicker() {\n  const counter = useCounter(0);\n  return { text: "Clicks: " + counter.count, add: counter.add, reset: counter.reset };\n}\nfunction Stars() {\n  const stars = useCounter(5);\n  return { text: "Stars: " + stars.count, add: stars.add, reset: stars.reset };\n}\n\n// Try it: one Clicker, clicked once, then drawn again.\nconst mine = [];\nrender(Clicker, mine).add();\nconsole.log(render(Clicker, mine).text);   // should print Clicks: 1\n',
      tests: [
        reactCheck('t1', 'A new Clicker shows "Clicks: 0"', SHOWS + 'shows(render(Clicker, []), "Clicks: 0", "A new Clicker");'),
        reactCheck('t2', 'Each add, followed by a new render, adds one', SHOWS + 'const s = []; render(Clicker, s).add(); render(Clicker, s).add(); shows(render(Clicker, s), "Clicks: 2", "After two clicks, it");'),
        reactCheck('t3', 'Two Clickers keep separate counts', SHOWS + 'const a = []; const b = []; render(Clicker, a).add(); render(Clicker, b); shows(render(Clicker, a), "Clicks: 1", "The Clicker that was clicked"); shows(render(Clicker, b), "Clicks: 0", "The other Clicker");'),
        reactCheck('t4', 'Stars starts at 5, counts up, and reset goes back to 5', SHOWS + 'const s = []; shows(render(Stars, s), "Stars: 5", "At the start, it"); render(Stars, s).add(); render(Stars, s).add(); shows(render(Stars, s), "Stars: 7", "After two clicks, it"); render(Stars, s).reset(); shows(render(Stars, s), "Stars: 5", "After reset, it");'),
      ],
      solution: '// A small model of React (not React\'s real code).\n// Each copy of a component on the screen has its own list of slots.\nlet slots = [];\nlet next = 0;\nfunction useState(initial) {\n  const mySlots = slots;\n  const i = next;\n  next = next + 1;\n  if (i === mySlots.length) {\n    mySlots.push(initial);\n  }\n  const setValue = (value) => {\n    mySlots[i] = value;\n  };\n  return [mySlots[i], setValue];\n}\n// render(component, componentSlots) draws one copy of a component.\n// In real React, a set function asks React to render again.\n// Here, you and the tests call render yourselves.\nfunction render(component, componentSlots) {\n  slots = componentSlots;\n  next = 0;\n  return component();\n}\n\nfunction useCounter(start) {\n  const [count, setCount] = useState(start);\n  const add = () => setCount(count + 1);\n  const reset = () => setCount(start);\n  return { count: count, add: add, reset: reset };\n}\n\n// These two components use your custom hook. Do not change them.\nfunction Clicker() {\n  const counter = useCounter(0);\n  return { text: "Clicks: " + counter.count, add: counter.add, reset: counter.reset };\n}\nfunction Stars() {\n  const stars = useCounter(5);\n  return { text: "Stars: " + stars.count, add: stars.add, reset: stars.reset };\n}\n\n// Try it: one Clicker, clicked once, then drawn again.\nconst mine = [];\nrender(Clicker, mine).add();\nconsole.log(render(Clicker, mine).text);   // should print Clicks: 1\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'hooks-check',
      title: 'Hook Rules Check',
      brief: 'Spot broken hook rules, and predict what functions from earlier renders see.',
      difficulty: 2,
      xp: 110,
      passThreshold: 0.8,
      hints: ['Every render must call the same hooks in the same order.', 'A function remembers the values of the render that made it.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'Which line breaks the rules of hooks?',
          code: 'function Search({ query }) {\n  const [text, setText] = useState(query);\n  if (text === "") {\n    return <p>Type something</p>;\n  }\n  const [page, setPage] = useState(1);\n  return <p>{text}, page {page}</p>;\n}',
          codeLanguage: 'jsx',
          options: [
            { id: 'a', text: 'Line 2: the first useState', feedback: 'This hook runs on every render, at the top. It is fine.' },
            { id: 'b', text: 'Line 4: the early return', feedback: 'An early return is fine by itself. The trouble is a hook that comes after it.' },
            { id: 'c', text: 'Line 6: the second useState, which the early return skips on some renders' },
            { id: 'd', text: 'None of them: no hook is inside an if', feedback: 'The second hook is not inside the if, but the early return still skips it whenever text is empty.' },
          ],
          correct: ['c'],
          explanation: 'When text is empty, React sees one hook. Otherwise it sees two. React notices the change in number and stops with an error. Move the second useState above the if.',
        },
        {
          id: 'q2', type: 'choice', style: 'concept',
          prompt: 'Select ALL the places where you may call a hook.',
          options: [
            { id: 'a', text: 'At the top of a component function' },
            { id: 'b', text: 'At the top of a custom hook, such as useToggle' },
            { id: 'c', text: 'Inside an if, when you only need the value sometimes', feedback: 'Then some renders skip it, and the order changes. Call it every time.' },
            { id: 'd', text: 'Inside a click handler within the component', feedback: 'A handler is a function inside the component. Call the hook at the top, and use its value in the handler.' },
            { id: 'e', text: 'Inside an ordinary function called formatPrice', feedback: 'Hooks may only be called from components and custom hooks.' },
            { id: 'f', text: 'Inside a for loop', feedback: 'The number of rounds can change between renders, and the slots would shift.' },
          ],
          correct: ['a', 'b'],
          explanation: 'Hooks belong at the top level of components and custom hooks. Anywhere else, the number or order of calls can change between renders.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'Two `Lamp` components on one page both call `useToggle(false)`. You switch on the first lamp. What happens to the second?',
          options: [
            { id: 'a', text: 'It stays off. Each component that calls a custom hook gets its own state.' },
            { id: 'b', text: 'It switches on too, because both share useToggle.', feedback: 'They share the code, not the values. Each Lamp has its own slots.' },
            { id: 'c', text: 'React stops with an error: a custom hook may only be used once.', feedback: 'You can call a custom hook from as many components as you like.' },
          ],
          correct: ['a'],
          explanation: 'A custom hook is shared logic. Every component that calls it gets its own, separate state.',
        },
        {
          id: 'q4', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? Type each printed line, with a space between them.',
          code: 'function render(count) {\n  return () => console.log(count);\n}\nconst first = render(0);\nconst second = render(1);\nfirst();\nsecond();',
          accept: ['0 1', '0, 1'],
          explanation: 'Each returned function is a closure. `first` was made when count was 0, so it prints 0, even though a later render had 1.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'A component calls `useState("blue")` in the if branch and `useState("big")` in the else branch. Render 1 takes the if branch. Render 2 takes the else branch. What does the else hook give back on render 2?',
          options: [
            { id: 'a', text: '"blue"' },
            { id: 'b', text: '"big"', feedback: 'The else hook is now the first call, so it gets slot 0. That slot already holds "blue".' },
            { id: 'c', text: 'React stops with an error', feedback: 'Both renders call one hook, so the number did not change. React cannot tell that the hooks swapped.' },
          ],
          correct: ['a'],
          explanation: 'React matches hooks by order. The else hook is the first call on render 2, so it reads the first slot, which holds "blue".',
        },
        {
          id: 'q6', type: 'choice', style: 'concept',
          prompt: 'Why must a custom hook\'s name start with use?',
          options: [
            { id: 'a', text: 'So React\'s code checker knows the rules of hooks apply to it, and can warn you' },
            { id: 'b', text: 'Because React looks up hooks by name while it runs', feedback: 'React only counts calls. The name is for the code checker, and for people reading the code.' },
            { id: 'c', text: 'It makes the function run faster', feedback: 'The name changes nothing about speed.' },
          ],
          correct: ['a'],
          explanation: 'The use prefix tells people and the code checker that this function calls hooks, so the same rules apply to it.',
        },
      ],
    },
  ],
  masteryRequires: ['hook-order-bug', 'custom-hook-lab', 'hooks-check'],
};

/* ================================================================== */
/* react.effects                                                        */
/* ================================================================== */

const effects: Lesson = {
  estimatedMinutes: 60,
  objectives: [
    { id: 'o1', text: 'Explain what an effect is for, and when React runs it.' },
    { id: 'o2', text: 'Predict when an effect and its cleanup run, from its dependency array.' },
    { id: 'o3', text: 'Write a cleanup function that stops a timer or closes a connection.' },
    { id: 'o4', text: 'Decide when you do not need an effect at all.' },
  ],
  newTerms: [
    { term: 'effect', plain: 'Code that keeps your component in step with something outside React, such as a timer, a connection or the page title.', concept: 'react-effects' },
    { term: 'useEffect', plain: 'The hook for writing an effect. React runs the effect after it has updated the page.', concept: 'react-effects' },
    { term: 'dependency array', plain: 'The list you give useEffect after the effect, such as [roomId]. React runs the effect again only when a value in the list has changed.', concept: 'react-effects' },
    { term: 'cleanup function', plain: 'A function your effect gives back. React calls it to undo the effect: before running the effect again, and when the component is removed.', concept: 'react-effects' },
    { term: 'mount', plain: 'When a component appears on the screen for the first time.' },
    { term: 'unmount', plain: 'When a component is removed from the screen.' },
    { term: 'setInterval', plain: 'setInterval(fn, ms) calls fn again and again, every ms milliseconds. It gives back an id. clearInterval(id) stops it.', concept: 'timers' },
    { term: 'Strict Mode', plain: 'A React setting for development only. It runs some of your code twice, so mistakes show up early. It changes nothing in the finished app that users get.', concept: 'react-render' },
    { term: 'setTimeout', plain: 'setTimeout(fn, ms) calls fn once, after ms milliseconds.', concept: 'timers' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'An effect is like the lights in a hotel room',
      intro: 'When you arrive in a hotel room, you switch on the lights. When you leave, you switch them off. An effect works the same way: whatever it starts, it must stop again.',
      pairs: [
        { icon: '🏨', everyday: 'Arriving in the room', idea: 'The component appears on the screen: it [[mount|mounts]]' },
        { icon: '💡', everyday: 'Switching on the lights', idea: 'The [[effect]] starts something outside React, such as a timer' },
        { icon: '🔌', everyday: 'Switching everything off as you leave', idea: 'The [[cleanup function]] stops it again' },
        { icon: '🔁', everyday: 'Moving rooms: lights off here, then on in the new room', idea: 'A value in the [[dependency array]] changed: React runs the cleanup, then the effect again' },
        { icon: '🚪', everyday: 'Checking out for good', idea: 'The component is removed: it [[unmount|unmounts]], and the cleanup runs one last time' },
      ],
      limits: 'A guest decides when to move rooms. You never call an effect yourself: React decides when to run it, from the dependency array. And lights left on only waste power. A timer left running keeps running your code.',
    },
    {
      kind: 'text',
      heading: 'Jobs outside React',
      body: 'Your component function should only work out what the screen looks like. React may call it many times. So it must not start timers or open connections while it does that.\n\nSome jobs must still happen, though. A chat needs a connection to its server. A clock needs a timer. These are [[effect|effects]]: code that keeps your component in step with something **outside** React.\n\nYou write one with [[useEffect]]. React runs it **after** it has updated the page, not while your component is working out the screen.',
    },
    {
      kind: 'code',
      heading: 'An effect that sets the page title',
      language: 'jsx',
      code: 'function Inbox({ unread }) {\n  useEffect(() => {\n    document.title = unread + " new messages";   // outside React: the tab title\n  }, [unread]);                                 // run again when unread changes\n  return <h1>Inbox</h1>;\n}',
      caption: 'The first argument is the effect. The second is the [[dependency array]]. React runs the effect after the first render, then again whenever `unread` has changed.',
    },
    {
      kind: 'steps',
      heading: 'useEffect, piece by piece',
      steps: [
        { title: '`useEffect(`', detail: 'A hook, so it goes at the top level of your component. It takes two things.' },
        { title: '`() => { ... }`', detail: 'First a function: the effect itself. You do not call it. You hand it to React, and React calls it later.' },
        { title: '`, [unread]`', detail: 'Then the [[dependency array]]: the values that matter to this effect. When one of them has changed after a render, React runs the effect again.' },
        { title: '`);`', detail: 'The end of the call. `useEffect` gives nothing back, so you do not store it in a variable.' },
      ],
    },
    {
      kind: 'steps',
      heading: 'Three ways to write the dependency array',
      steps: [
        { title: 'No array: `useEffect(fn)`', detail: 'The effect runs after **every** render.' },
        { title: 'An empty array: `useEffect(fn, [])`', detail: 'The effect runs once, after the first render. Its cleanup runs when the component unmounts.' },
        { title: 'Some values: `useEffect(fn, [a, b])`', detail: 'The effect runs after the first render, then after any render where a or b changed. React compares each value with its value from the last render, using `Object.is`. For nearly every value, that works like `===`.' },
      ],
    },
    {
      kind: 'text',
      heading: 'List everything the effect uses',
      body: 'Put **every** value from your component that the effect reads into the dependency array. That means props, state, and anything you worked out from them.\n\nIf you leave one out, the effect keeps the value from an older render: a stale value. React\'s code checker warns you when something is missing.',
    },
    {
      kind: 'text',
      heading: 'Cleaning up',
      body: 'An effect can give back a function: the [[cleanup function]]. React calls it to undo the effect.\n\n- Before running the effect again, React first runs the **old** cleanup.\n- When the component unmounts, React runs the cleanup one last time.\n\nWhatever your effect starts, its cleanup should stop.',
    },
    {
      kind: 'trace',
      heading: 'An effect and its cleanup, by hand',
      intro: 'Plain JavaScript, no React. `connect` plays an effect: it starts something, and gives back a function that stops it. Here we do the work of React and call both ourselves.',
      code: `function connect(room) {
  console.log("connect " + room);
  return () => console.log("disconnect " + room);
}
let cleanup = connect("music");
cleanup();
cleanup = connect("travel");
cleanup();`,
      steps: [
        { line: 1, say: 'JavaScript learns the effect. Nothing runs yet.', vars: {} },
        { line: 5, say: 'The first render is done, so React runs the effect for the room "music".', vars: {} },
        { line: 2, say: 'The effect starts its job.', vars: { room: '"music"' }, out: 'connect music' },
        { line: 5, say: 'The effect gave back a function. React keeps it for later. It remembers the room "music".', vars: { cleanup: 'a function (music)' } },
        { line: 6, say: 'The room changes to "travel". First, React runs the old cleanup. It still says "music".', vars: { cleanup: 'a function (music)' }, out: 'disconnect music' },
        { line: 7, say: 'Then React runs the effect again, for the new room. It keeps the new cleanup.', vars: { cleanup: 'a function (travel)' }, out: 'connect travel' },
        { line: 8, say: 'The component is removed. React runs the last cleanup, and nothing is left open.', vars: { cleanup: 'a function (travel)' }, out: 'disconnect travel' },
      ],
    },
    {
      kind: 'code',
      heading: 'A timer that starts and stops',
      language: 'js',
      code: `let ticks = 0;

const id = setInterval(() => {
  ticks = ticks + 1;
  console.log("tick " + ticks);
}, 1000);                       // call the function every second

setTimeout(() => {
  clearInterval(id);            // stop it, using its id
}, 3500);                       // once, after three and a half seconds`,
      caption: 'This prints tick 1, tick 2 and tick 3. 1000 milliseconds are one second. [[setInterval]] repeats until you stop it, and [[setTimeout]] runs only once. Without `clearInterval`, the ticks would never end.',
    },
    {
      kind: 'code',
      heading: 'A clock that stops itself',
      language: 'jsx',
      code: 'function Clock() {\n  const [seconds, setSeconds] = useState(0);\n  useEffect(() => {\n    const id = setInterval(() => setSeconds((s) => s + 1), 1000);   // start\n    return () => clearInterval(id);                                   // cleanup: stop\n  }, []);\n  return <p>{seconds} seconds</p>;\n}',
      caption: 'The effect uses the updater form `(s) => s + 1`, so it never needs to read `seconds`. With `seconds + 1`, it would only ever see the first render\'s `seconds`, which is 0. The clock would stick at 1.',
    },
    {
      kind: 'sequence',
      heading: 'A chat room connection, step by step',
      intro: 'A ChatRoom component connects to the room named in its roomId prop. Follow it through a room change, and then removal.',
      lanes: [
        { id: 'chat', label: 'ChatRoom', icon: '💬', sub: 'your component' },
        { id: 'react', label: 'React', icon: '⚙️', sub: 'runs effects' },
        { id: 'server', label: 'Chat server', icon: '🗄️', sub: 'outside React' },
      ],
      steps: [
        { from: 'react', to: 'chat', label: 'Render: roomId is "music"', note: 'React calls ChatRoom to work out the screen. No connection is made during the render.' },
        { from: 'react', label: 'Updates the page', note: 'React puts the chat box on the page. The component has mounted.' },
        { from: 'react', to: 'server', label: 'Effect: connect to "music"', note: 'Now React runs the effect. It opens a connection to the music room.', tone: 'good' },
        { from: 'chat', label: 'roomId becomes "travel"', note: 'The user picks another room. ChatRoom renders again with the new roomId.' },
        { from: 'react', to: 'server', label: 'Cleanup: disconnect "music"', note: 'roomId is in the dependency array, and it changed. React first runs the old cleanup. It still sees "music", the value from its own render.' },
        { from: 'react', to: 'server', label: 'Effect: connect to "travel"', note: 'Then React runs the effect again, with the new roomId.', tone: 'good' },
        { from: 'chat', label: 'Renders again, same room', note: 'Something else changes, such as the text in the message box. roomId is still "travel", so React skips the effect.' },
        { from: 'react', label: 'ChatRoom is removed', note: 'The user closes the chat. The component unmounts.' },
        { from: 'react', to: 'server', label: 'Cleanup: disconnect "travel"', note: 'React runs the cleanup one last time. No connection is left open.', tone: 'good' },
      ],
    },
    {
      kind: 'code',
      heading: 'The chat room effect',
      language: 'jsx',
      code: 'function ChatRoom({ roomId }) {\n  useEffect(() => {\n    const connection = createConnection(roomId);   // a made-up helper\n    connection.connect();\n    return () => connection.disconnect();          // the cleanup\n  }, [roomId]);\n  return <h1>Welcome to {roomId}</h1>;\n}',
      caption: '`createConnection` stands for any code that talks to a chat server. The effect reads `roomId`, so `roomId` goes in the dependency array.',
    },
    {
      kind: 'text',
      heading: 'Strict Mode runs it twice on purpose',
      body: 'In development, React\'s [[Strict Mode]] runs every effect an extra time when a component mounts. You see: effect, cleanup, effect.\n\nThis is a test, not a bug. If your cleanup really undoes the effect, the user sees no difference. If you see two connections, or a clock going twice as fast, your cleanup is missing. The extra run never happens in the finished app.',
    },
    {
      kind: 'text',
      heading: 'You might not need an effect',
      body: 'Effects are for things **outside** React. Two common jobs do not need one:\n\n- **Working out a value from props or state.** Calculate it during the render instead. Copying it into state with an effect costs an extra render, and the screen shows the old value for a moment.\n- **Answering something the user did.** Put that code in the click handler. The handler knows exactly what happened. An effect only knows that something changed.',
    },
    {
      kind: 'code',
      heading: 'Not like this, but like this',
      language: 'jsx',
      code: '// Not needed: an effect that copies props into state\nconst [fullName, setFullName] = useState("");\nuseEffect(() => {\n  setFullName(first + " " + last);\n}, [first, last]);\n\n// Better: work it out during the render\nconst name = first + " " + last;',
      caption: 'The second version is shorter, and it is never out of date.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'An effect that changes its own trigger never stops',
      body: 'This effect has no dependency array, so it runs after every render: `useEffect(() => { setCount(count + 1); });`\n\nIt changes `count`, which causes a render, which runs the effect again, forever. Adding `[count]` does not help: the effect changes `count` itself. Ask first whether you need an effect at all.',
    },
    {
      kind: 'summary',
      points: [
        'An effect keeps a component in step with something outside React, such as a timer, a connection or the page title.',
        'React runs effects after it has updated the page. The dependency array decides when they run again.',
        'No array: after every render. An empty array: only after the first render. [a, b]: whenever a or b changed.',
        'The cleanup function undoes the effect. It runs before the effect runs again, and when the component unmounts.',
        'Do not use an effect to work out values or to answer clicks. Calculate during the render, or use the click handler.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Leaving a value out of the dependency array.', why: 'The effect keeps using that value from an old render, and never sees the new one.', fix: 'List every prop, state value and calculated value the effect reads. Let React\'s code checker help.' },
    { mistake: 'Starting a timer or a connection with no cleanup.', why: 'It keeps running after the component is gone. In Strict Mode you even get two of them.', fix: 'Give back a cleanup function that stops exactly what the effect started.' },
    { mistake: 'Using an effect to copy props into state.', why: 'It costs an extra render, and the screen shows an old value first.', fix: 'Calculate the value directly during the render.' },
  ],
  realWorld: [
    'Chat apps connect to a room in an effect, and disconnect in its cleanup when you switch rooms.',
    'Tabs that read "(3) Inbox" often set the page title from an effect.',
    'Clocks and live score boxes start setInterval in an effect, and call clearInterval in its cleanup.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'effects-warmup',
      title: 'Warm-Up: Start and Stop',
      brief: 'Three small jobs: compare a value, write an effect with its cleanup, and replace an effect that nobody needs. It is a model in plain JavaScript.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `Object.is` is true for the same value. You need the opposite: `return !Object.is(oldValue, newValue);`.',
        'Job 2: first `room.light = "on";`. Then give back a function that switches it off.',
        'The cleanup of job 2: `return () => { room.light = "off"; };`.',
        'Job 3: no effect and no state, only a sum of texts: `return first + " " + last;`.',
      ],
      starterCode: `// 1. Give back true when the value has changed since the last render.
//    Compare with Object.is.
function changed(oldValue, newValue) {

}

// 2. An effect with a cleanup. Set room.light to "on".
//    Then give back a function that sets room.light to "off".
const room = { light: "off" };
function lightEffect() {

}

// 3. Somebody used an effect to put a full name together. That is not needed.
//    Work it out directly: fullName("Ada", "King") gives "Ada King".
function fullName(first, last) {

}

// We play React: run the effect, then the cleanup.
const cleanup = lightEffect();
console.log("While the component is there:", room.light);
if (typeof cleanup === "function") {
  cleanup();
}
console.log("After it is removed:", room.light);
`,
      tests: [
        reactCheck('t1', 'changed is true for a new value, and false for the same one', 'gave(changed("music", "travel"), true, "For \\"music\\" and \\"travel\\", it"); gave(changed("music", "music"), false, "For \\"music\\" twice, it");'),
        reactCheck('t2', 'The effect switches the light on', 'room.light = "off"; lightEffect(); must(room.light === "on", "After the effect, the light is " + show(room.light) + ".");'),
        reactCheck('t3', 'The effect gives back a cleanup that switches the light off', 'room.light = "off"; const stop = lightEffect(); must(typeof stop === "function", "The effect gave back " + show(stop) + ", not a function."); must(room.light === "on", "The light is off before the cleanup ran."); stop(); must(room.light === "off", "After the cleanup, the light is " + show(room.light) + ".");'),
        reactCheck('t4', 'fullName puts the two names together', 'gave(fullName("Ada", "King"), "Ada King");'),
      ],
      solution: `function changed(oldValue, newValue) {
  return !Object.is(oldValue, newValue);
}

const room = { light: "off" };
function lightEffect() {
  room.light = "on";
  return () => {
    room.light = "off";
  };
}

function fullName(first, last) {
  return first + " " + last;
}

// We play React: run the effect, then the cleanup.
const cleanup = lightEffect();
console.log("While the component is there:", room.light);
if (typeof cleanup === "function") {
  cleanup();
}
console.log("After it is removed:", room.light);
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'effect-runner',
      title: 'Be the Effect Runner',
      brief: 'Write the two checks React makes to decide when an effect and its cleanup run. You work with a small model, not real React.',
      difficulty: 3,
      xp: 160,
      hints: [
        'In depsChanged, loop over the items. As soon as `Object.is(oldDeps[i], newDeps[i])` is false, give back true.',
        'In effectLog, the first render (i === 0) always adds "effect".',
        'For a later render, compare `renders[i - 1]` with `renders[i]`. If they changed, add "cleanup" and then "effect".',
        'After the loop, the component unmounts: add one last "cleanup".',
      ],
      starterCode: '// A small model of how React decides when to run an effect.\n// It is not React\'s real code.\n\n// 1. depsChanged(oldDeps, newDeps): both are arrays of the same length.\n//    Give back true if any item is different, comparing with Object.is.\n//    Give back false if every item is the same.\nfunction depsChanged(oldDeps, newDeps) {\n  return false;\n}\n\n// 2. effectLog(renders): renders is a list of dependency arrays, one for\n//    each render, in order. After the last render, the component unmounts.\n//    Give back a list of what React does, using the words "effect" and "cleanup":\n//    - after the first render: "effect"\n//    - after a later render whose deps changed: "cleanup", then "effect"\n//    - after a later render whose deps did not change: nothing\n//    - at the end, when the component unmounts: "cleanup"\n//    (This model leaves out effects with no array, which run after every render.)\nfunction effectLog(renders) {\n  const log = [];\n  return log;\n}\n\nconsole.log(depsChanged(["music"], ["travel"]));\nconsole.log(effectLog([["music"], ["music"], ["travel"]]));\n',
      tests: [
        reactCheck('t1', 'Arrays with the same items have not changed', 'gave(depsChanged(["music"], ["music"]), false, "For [\\"music\\"] twice, it"); gave(depsChanged([1, "a"], [1, "a"]), false, "For [1, \\"a\\"] twice, it");'),
        reactCheck('t2', 'A different item means the deps changed', 'gave(depsChanged(["music"], ["travel"]), true, "For [\\"music\\"] and [\\"travel\\"], it"); gave(depsChanged([1, 2], [1, 3]), true, "For [1, 2] and [1, 3], it");'),
        reactCheck('t3', 'Two different objects count as changed, even when they look alike, but the same object does not', 'const box = { size: 1 }; gave(depsChanged([{ size: 1 }], [{ size: 1 }]), true, "For two objects that look alike, it"); gave(depsChanged([box], [box]), false, "For the very same object, it");'),
        reactCheck('t4', 'One render, then unmount: "effect", then "cleanup"', 'gave(effectLog([["music"]]), ["effect", "cleanup"], "For one render, it");'),
        reactCheck('t5', 'An empty array: the effect runs once, however many renders follow', 'gave(effectLog([[], [], []]), ["effect", "cleanup"], "For three renders with [], it");'),
        reactCheck('t6', 'A changed value runs the old cleanup, then the effect again', 'gave(effectLog([["music"], ["music"], ["travel"]]), ["effect", "cleanup", "effect", "cleanup"], "For music, music, travel, it");'),
      ],
      solution: '// A small model of how React decides when to run an effect.\n// It is not React\'s real code.\n\nfunction depsChanged(oldDeps, newDeps) {\n  for (let i = 0; i < newDeps.length; i++) {\n    if (!Object.is(oldDeps[i], newDeps[i])) {\n      return true;\n    }\n  }\n  return false;\n}\n\nfunction effectLog(renders) {\n  const log = [];\n  for (let i = 0; i < renders.length; i++) {\n    if (i === 0) {\n      log.push("effect");\n    } else if (depsChanged(renders[i - 1], renders[i])) {\n      log.push("cleanup");\n      log.push("effect");\n    }\n  }\n  log.push("cleanup");\n  return log;\n}\n\nconsole.log(depsChanged(["music"], ["travel"]));\nconsole.log(effectLog([["music"], ["music"], ["travel"]]));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'debug',
      id: 'leaky-clock',
      title: 'The Clock That Never Stops',
      brief: 'A clock keeps ticking after it has been closed. Read the ticket and the evidence, then fix `clockEffect` so every test passes.',
      difficulty: 3,
      xp: 150,
      hints: [
        'What does `unmount` call? What does `clockEffect` give back?',
        '`setInterval` gives back an id. Keep it in a const.',
        'Give back a cleanup function: `return () => clearInterval(id);`.',
      ],
      ticket: {
        title: 'CLOCK-42: The clock keeps ticking after it is closed',
        reporter: 'Support team',
        severity: 'medium',
        body: 'Users open the clock panel and close it again. The app gets slower the longer it stays open. A developer counted the ticks: the seconds keep going up long after the panel is gone. In the practice run, the tests never finish, because the timer never stops.',
      },
      evidence: [
        { label: 'Counter readings', content: 'Panel closed at 35 ms: seconds = 3\nChecked again at 100 ms: seconds = 10\nExpected at 100 ms: still 3' },
      ],
      buggyCode: '// A small model of React running one effect (not React\'s real code).\n// mount() runs the effect, and keeps the cleanup function it gives back.\n// unmount() calls that cleanup, if there is one.\nlet cleanup;\nfunction mount(effect) {\n  cleanup = effect();\n}\nfunction unmount() {\n  if (typeof cleanup === "function") {\n    cleanup();\n  }\n}\n\n// The clock\'s effect: add one to seconds every 10 ms.\nlet seconds = 0;\nfunction clockEffect() {\n  setInterval(() => {\n    seconds = seconds + 1;\n  }, 10);\n}\n\n// The user opens the clock, then closes it after 35 ms.\n// setTimeout(fn, 35) calls fn once, after 35 ms.\nmount(clockEffect);\nlet atUnmount;\nlet later;\nsetTimeout(() => {\n  unmount();\n  atUnmount = seconds;\n}, 35);\nsetTimeout(() => {\n  later = seconds;\n}, 100);\n',
      tests: [
        reactCheck('t1', 'The effect gives back a cleanup function', 'must(typeof cleanup === "function", "The effect gave back " + show(cleanup) + ", not a function.");'),
        reactCheck('t2', 'The clock counted while it was open', 'must(atUnmount > 0, "When the clock was closed, seconds was " + show(atUnmount) + ".");'),
        reactCheck('t3', 'After unmount, the clock stops counting', 'must(later === atUnmount, "When the clock was closed, seconds was " + show(atUnmount) + ". A moment later, it was " + show(later) + ".");'),
      ],
      rootCause: 'The effect started a timer with `setInterval`, but gave nothing back. So `unmount` had no cleanup to call, and the timer ran forever.\n\nThe fix keeps the id that `setInterval` gives back, and returns a cleanup function that calls `clearInterval(id)`. Whatever an effect starts, its cleanup must stop.',
      solution: '// A small model of React running one effect (not React\'s real code).\n// mount() runs the effect, and keeps the cleanup function it gives back.\n// unmount() calls that cleanup, if there is one.\nlet cleanup;\nfunction mount(effect) {\n  cleanup = effect();\n}\nfunction unmount() {\n  if (typeof cleanup === "function") {\n    cleanup();\n  }\n}\n\n// The clock\'s effect: add one to seconds every 10 ms.\nlet seconds = 0;\nfunction clockEffect() {\n  const id = setInterval(() => {\n    seconds = seconds + 1;\n  }, 10);\n  return () => clearInterval(id);   // the cleanup stops the timer\n}\n\n// The user opens the clock, then closes it after 35 ms.\n// setTimeout(fn, 35) calls fn once, after 35 ms.\nmount(clockEffect);\nlet atUnmount;\nlet later;\nsetTimeout(() => {\n  unmount();\n  atUnmount = seconds;\n}, 35);\nsetTimeout(() => {\n  later = seconds;\n}, 100);\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'effects-check',
      title: 'Effect Timing',
      brief: 'Predict when effects and cleanups run, and spot effects that should not exist.',
      difficulty: 3,
      xp: 120,
      passThreshold: 0.8,
      hints: ['Look at the dependency array first: none, empty, or some values?', 'The old cleanup always runs before the effect runs again.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'When does this effect run?',
          code: 'useEffect(() => {\n  document.title = "Hello, " + name;\n});',
          codeLanguage: 'jsx',
          options: [
            { id: 'a', text: 'After every render' },
            { id: 'b', text: 'Only after the first render', feedback: 'That needs an empty array: [].' },
            { id: 'c', text: 'Only when name changes', feedback: 'That needs [name]. With no array at all, it runs after every render.' },
            { id: 'd', text: 'Before React updates the page', feedback: 'Effects run after React has updated the page.' },
          ],
          correct: ['a'],
          explanation: 'With no dependency array, React runs the effect after every render. Here [name] would be better: the title only needs to change when name does.',
        },
        {
          id: 'q2', type: 'choice', style: 'predict-output',
          prompt: 'Strict Mode is off. roomId starts as "music", then becomes "travel", then the component is removed. What does the console show, in order?',
          code: 'useEffect(() => {\n  console.log("connect " + roomId);\n  return () => console.log("disconnect " + roomId);\n}, [roomId]);',
          codeLanguage: 'jsx',
          options: [
            { id: 'a', text: 'connect music, disconnect music, connect travel, disconnect travel' },
            { id: 'b', text: 'connect music, connect travel, disconnect music, disconnect travel', feedback: 'React runs the old cleanup before it runs the effect again.' },
            { id: 'c', text: 'connect music, disconnect travel, connect travel, disconnect travel', feedback: 'The first cleanup was made in the first render, so it remembers "music".' },
            { id: 'd', text: 'connect music, connect travel', feedback: 'The cleanup runs too: when roomId changes, and when the component is removed.' },
          ],
          correct: ['a'],
          explanation: 'Each cleanup sees the values of its own render. When roomId changes, the "music" cleanup runs first, then the "travel" effect. On removal, the "travel" cleanup runs.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'In development, a chat component logs "connect music", "disconnect music", "connect music" the moment it appears. What does this tell you?',
          options: [
            { id: 'a', text: 'Nothing is wrong. Strict Mode runs the effect, the cleanup, then the effect again, to check the cleanup.' },
            { id: 'b', text: 'The dependency array is missing.', feedback: 'Then it would run after every render. This pattern, right at the start, is Strict Mode.' },
            { id: 'c', text: 'React has a bug.', feedback: 'It happens on purpose, and only in development.' },
          ],
          correct: ['a'],
          explanation: 'Strict Mode adds one extra effect and cleanup when a component mounts. A correct cleanup makes this harmless.',
        },
        {
          id: 'q4', type: 'choice', style: 'code-reading',
          prompt: 'What is wrong with this clock effect?',
          code: 'useEffect(() => {\n  setInterval(() => setSeconds((s) => s + 1), 1000);\n}, []);',
          codeLanguage: 'jsx',
          options: [
            { id: 'a', text: 'It never stops the timer. It needs a cleanup that calls clearInterval.' },
            { id: 'b', text: 'seconds is missing from the dependency array.', feedback: 'It uses the updater form, so it never reads seconds. The real problem is the missing cleanup.' },
            { id: 'c', text: 'setInterval cannot be used inside an effect.', feedback: 'It can. Starting a timer is a typical job for an effect.' },
          ],
          correct: ['a'],
          explanation: 'Without a cleanup, the timer keeps running after the component is removed. In Strict Mode, two timers run at once, so the clock goes twice as fast.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept',
          prompt: 'Select ALL the jobs that need an effect.',
          options: [
            { id: 'a', text: 'Keeping a connection to a chat server open while the chat is on screen' },
            { id: 'b', text: 'Working out a total price from the items in state', feedback: 'Calculate it during the render. No effect needed.' },
            { id: 'c', text: 'Starting a timer for a clock' },
            { id: 'd', text: 'Saving the form when the user clicks Save', feedback: 'That answers a click. Put it in the click handler.' },
            { id: 'e', text: 'Setting the page title to match the unread count' },
          ],
          correct: ['a', 'c', 'e'],
          explanation: 'Effects keep the component in step with things outside React: connections, timers, the page title. Values you can calculate, and answers to clicks, need no effect.',
        },
        {
          id: 'q6', type: 'choice', style: 'code-reading',
          prompt: 'userId changes from 1 to 2. What happens?',
          code: 'useEffect(() => {\n  const connection = createConnection(userId);\n  connection.connect();\n  return () => connection.disconnect();\n}, []);',
          codeLanguage: 'jsx',
          options: [
            { id: 'a', text: 'Nothing. It stays connected as user 1, because userId is missing from the dependency array.' },
            { id: 'b', text: 'React reconnects as user 2.', feedback: 'Only if userId is in the array. [] means: only after the first render.' },
            { id: 'c', text: 'React stops with an error.', feedback: 'React does not check this while it runs. Its code checker would warn you, though.' },
          ],
          correct: ['a'],
          explanation: 'The effect reads userId, so userId belongs in the dependency array: [userId]. Then React would disconnect user 1 and connect user 2.',
        },
      ],
    },
  ],
  masteryRequires: ['effect-runner', 'leaky-clock', 'effects-check'],
};

/* ================================================================== */
/* react.refs                                                           */
/* ================================================================== */

const refs: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Choose between a ref and state for a value, from whether the screen shows it.' },
    { id: 'o2', text: 'Predict that changing ref.current does not make the component render again.' },
    { id: 'o3', text: 'Use a ref to keep a timer id, and to reach an element on the page, such as an input.' },
    { id: 'o4', text: 'Explain why you should not read or change ref.current while the component renders.' },
  ],
  newTerms: [
    { term: 'ref', plain: 'A box that React keeps for your component between renders. You read and change what is inside through its current property.', concept: 'react-refs' },
    { term: 'useRef', plain: 'The hook that gives you a ref. useRef(0) gives a box whose current starts at 0.', concept: 'react-refs' },
    { term: 'setInterval', plain: 'setInterval(fn, ms) calls fn again and again, every ms milliseconds. It gives back an id. clearInterval(id) stops it.', concept: 'timers' },
    { term: 'setTimeout', plain: 'setTimeout(fn, ms) calls fn once, after ms milliseconds.', concept: 'timers' },
    { term: 'focus', plain: 'An element method that puts the typing cursor in a field, so the user can type straight away.' },
    { term: 'forwardRef', plain: 'An older React function that lets your component pass a ref on to an element inside it. Since React 19 you rarely need it.', concept: 'forward-ref' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A ref is like a note in your pocket',
      intro: 'State is like the noticeboard in a classroom: when it changes, everyone looks up. A ref is a note in your own pocket. You can rewrite it whenever you like, and nobody looks.',
      pairs: [
        { icon: '📋', everyday: 'The noticeboard everyone watches', idea: 'State: changing it makes React render again' },
        { icon: '📝', everyday: 'A note in your pocket', idea: 'A [[ref]]: a box React keeps for your component between renders' },
        { icon: '✏️', everyday: 'Rewriting the note', idea: 'Changing `ref.current`: no new render happens' },
        { icon: '🎫', everyday: 'Writing down a ticket number to use later', idea: 'Keeping a timer id, so you can stop the timer later' },
        { icon: '📍', everyday: 'A note saying where you parked', idea: 'A ref that points at an element on the page, such as an input' },
      ],
      limits: 'You can read a pocket note at any moment. A ref should be read and changed in click handlers, not while the component works out the screen. If the screen showed a ref, it would go out of date, because changing a ref never causes a render.',
    },
    {
      kind: 'text',
      heading: 'A box that survives renders',
      body: 'Ordinary variables in a component start fresh on every render. State survives between renders, but every change makes React render again.\n\nSometimes you need a value that survives renders, but that the screen does **not** show. For that, React has [[useRef]]. It gives you a [[ref]]: a plain object with one property, `current`.\n\nReact hands you the **same** object on every render. You can read and change `ref.current` freely. Changing it never makes React render again.',
    },
    {
      kind: 'steps',
      heading: 'One line, piece by piece: const clicks = useRef(0);',
      steps: [
        { title: '`useRef(0)`', detail: 'Ask React for a box that starts with 0 inside. Only the first render uses the 0. Later renders get the same box back.' },
        { title: '`const clicks`', detail: 'Your name for the box. It is the box, not the number, so const is fine.' },
        { title: '`clicks.current`', detail: 'What is in the box now. Read it, or give it a new value: `clicks.current = 5`.' },
      ],
    },
    {
      kind: 'code',
      heading: 'Counting clicks without a render',
      language: 'jsx',
      code: 'function LikeButton() {\n  const clicks = useRef(0);                  // the same box on every render\n  function handleClick() {\n    clicks.current = clicks.current + 1;     // no new render\n    console.log("Clicked " + clicks.current + " times");\n  }\n  return <button onClick={handleClick}>Like</button>;\n}',
      caption: 'The console shows the count going up. The button itself never changes, so no render is needed.',
    },
    {
      kind: 'trace',
      heading: 'Why the screen does not change',
      intro: 'This plain JavaScript model shows a ref used the **wrong** way: its value is shown on the screen. `render` stands for React drawing the component.',
      code: 'const clicks = { current: 0 };\nfunction render() {\n  console.log("Screen: " + clicks.current + " likes");\n}\nfunction handleClick() {\n  clicks.current = clicks.current + 1;\n}\nrender();\nhandleClick();\nhandleClick();\nconsole.log("Box: " + clicks.current);\nrender();',
      steps: [
        { line: 1, say: 'This is what `useRef(0)` gives: a box with `current` set to 0. React keeps this one object for the component.', vars: { clicks: '{ current: 0 }' } },
        { line: 8, say: 'The first render.', vars: { clicks: '{ current: 0 }' } },
        { line: 3, say: 'The screen shows the box\'s value, 0.', vars: { clicks: '{ current: 0 }' }, out: 'Screen: 0 likes' },
        { line: 9, say: 'The user clicks.', vars: { clicks: '{ current: 0 }' } },
        { line: 6, say: 'The click handler changes the box. Nothing asks React to render.', vars: { clicks: '{ current: 1 }' } },
        { line: 10, say: 'The user clicks again.', vars: { clicks: '{ current: 1 }' } },
        { line: 6, say: 'The box holds 2 now. The screen still says 0.', vars: { clicks: '{ current: 2 }' } },
        { line: 11, say: 'The value really did change.', vars: { clicks: '{ current: 2 }' }, out: 'Box: 2' },
        { line: 12, say: 'Later, some other change, such as a state update, makes React render.', vars: { clicks: '{ current: 2 }' } },
        { line: 3, say: 'Only now does the screen catch up. A value the screen shows belongs in state.', vars: { clicks: '{ current: 2 }' }, out: 'Screen: 2 likes' },
      ],
    },
    {
      kind: 'steps',
      heading: 'State or ref?',
      steps: [
        { title: 'State', detail: 'For anything the screen shows. Changing it makes React render again. Inside one render, its value is a fixed snapshot.' },
        { title: 'Ref', detail: 'For values the screen does not show, such as a timer id. Changing it does not make React render. You always read its latest value.' },
      ],
    },
    {
      kind: 'code',
      heading: 'A timer, and why it needs an id',
      language: 'js',
      code: `let seconds = 0;

const id = setInterval(() => {
  seconds = seconds + 1;
  console.log(seconds);
}, 1000);                 // call the function every second

setTimeout(() => {
  clearInterval(id);      // stop the timer that has this id
}, 3500);                 // once, after three and a half seconds`,
      caption: 'This prints 1, 2 and 3. [[setInterval]] repeats, and [[setTimeout]] runs once. 1000 milliseconds are one second. The id is the ticket for your timer: without it, nobody can stop it.',
    },
    {
      kind: 'code',
      heading: 'A stopwatch uses both',
      language: 'jsx',
      code: 'function Stopwatch() {\n  const [seconds, setSeconds] = useState(0);   // shown on screen: state\n  const timerRef = useRef(null);               // not shown: a ref\n  function start() {\n    timerRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);\n  }\n  function stop() {\n    clearInterval(timerRef.current);\n  }\n  return <p>{seconds} s <button onClick={start}>Start</button> <button onClick={stop}>Stop</button></p>;\n}',
      caption: 'The seconds are shown, so they live in state. Only `stop` needs the timer id, so it lives in a ref. A plain `let` variable would not work: on the next render it would be made fresh and empty.',
    },
    {
      kind: 'text',
      heading: 'Reaching an element on the page',
      body: 'Refs have a second job. Put a ref on a JSX element with `ref={inputRef}`. After React has put the element on the page, `inputRef.current` is that real element. Now you can call its methods, such as [[focus]].\n\nDuring the first render, the element is not on the page yet, so `inputRef.current` is still `null`. When the element is removed, React sets it back to `null`.',
    },
    {
      kind: 'code',
      heading: 'Putting the cursor in a field',
      language: 'jsx',
      code: 'function SearchBox() {\n  const inputRef = useRef(null);\n  function handleClick() {\n    inputRef.current.focus();        // the real input element\n  }\n  return (\n    <div>\n      <input ref={inputRef} />\n      <button onClick={handleClick}>Search</button>\n    </div>\n  );\n}',
      caption: 'By the time anyone can click the button, React has filled in `inputRef.current` with the input element.',
    },
    {
      kind: 'text',
      heading: 'Three rules for refs',
      body: '- **Do not read or change `ref.current` while rendering.** The screen would show a value React does not know about. The one allowed case: filling an empty ref the first time, such as `if (ref.current === null) { ref.current = makePlayer(); }`. Here `makePlayer` stands for anything that is slow to make.\n- **Do use refs in click handlers**, and in other code that runs after the render.\n- **Since React 19, `ref` is an ordinary prop for your own components.** You can write `function MyInput({ ref }) { return <input ref={ref} />; }`. Older code wraps such components in [[forwardRef]] instead.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'A ref will not update the screen',
      body: 'If the screen shows a value, keep it in state. Keeping it in a ref seems to work at first: the value changes. But React is never told, so the screen shows the old value until something else causes a render.',
    },
    {
      kind: 'summary',
      points: [
        'useRef gives a box, { current: value }, that React keeps for your component between renders.',
        'Changing ref.current never makes React render again. Changing state does.',
        'Use state for what the screen shows. Use a ref for values it does not show, such as a timer id.',
        'A ref on a JSX element points at the real element once it is on the page. Then you can call methods such as focus().',
        'Read and change refs in click handlers, not while the component renders.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Keeping a value that the screen shows in a ref.', why: 'Changing a ref does not cause a render, so the screen shows an old value.', fix: 'Use state for anything shown on the screen.' },
    { mistake: 'Calling inputRef.current.focus() while the component renders.', why: 'During the first render the element is not on the page yet, so current is still null.', fix: 'Call it from a click handler, once the element exists.' },
    { mistake: 'Keeping a timer id in an ordinary let variable inside the component.', why: 'The variable is made fresh on every render, so a later render cannot find the id to stop the timer.', fix: 'Keep the id in a ref.' },
  ],
  realWorld: [
    'Search pages use a ref to put the cursor in the search box when you press a button.',
    'Video players keep the video element in a ref, so the Play and Pause buttons can control it.',
    'Stopwatches and games keep timer ids in refs, so a Stop button can find them later.',
  ],
  activities: [
    {
      kind: 'match',
      id: 'state-or-ref',
      title: 'State, Ref or Plain Variable?',
      brief: 'Drop each value onto the best place to keep it.',
      difficulty: 2,
      xp: 100,
      hints: [
        'Ask first: does the screen show it? Then it needs state, unless you can work it out from other values.',
        'Values the screen never shows, but that must survive renders, go in a ref.',
        'Anything you can calculate from props or state is a plain variable, worked out on each render.',
      ],
      targets: [
        { id: 'state', label: 'State', detail: 'The screen shows it, and it changes' },
        { id: 'ref', label: 'Ref', detail: 'Kept between renders, never shown' },
        { id: 'plain', label: 'Plain variable', detail: 'Worked out fresh on every render' },
      ],
      cards: [
        { id: 'c1', label: 'The text typed into a visible search box', targetId: 'state', wrongFeedback: 'The screen shows it, and it changes, so React must render again when it does.' },
        { id: 'c2', label: 'The id of a running timer, needed later to stop it', targetId: 'ref', wrongFeedback: 'It must survive renders, but the screen never shows it.' },
        { id: 'c3', label: 'The number of unread messages shown in a badge', targetId: 'state', wrongFeedback: 'It is shown on the screen, so changing it must cause a render.' },
        { id: 'c4', label: 'The input element you want to put the cursor in', targetId: 'ref', wrongFeedback: 'A ref on the element gives you the real element on the page.' },
        { id: 'c5', label: 'The total price, worked out from the items in state', targetId: 'plain', wrongFeedback: 'You can calculate it on every render, so there is nothing to keep.' },
        { id: 'c6', label: 'How many times a button was clicked, sent to the server later but never shown', targetId: 'ref', wrongFeedback: 'It must survive renders, but changing it should not cause a render.' },
        { id: 'c7', label: 'Whether a menu is open or closed', targetId: 'state', wrongFeedback: 'The screen looks different when it changes, so it needs a render.' },
        { id: 'c8', label: 'A full name joined from first and last name props', targetId: 'plain', wrongFeedback: 'It comes straight from the props, so just calculate it.' },
      ],
    },
    {
      kind: 'code',
      id: 'refs-warmup',
      title: 'Warm-Up: Use the Box',
      brief: 'Three small jobs with refs. The refs are plain objects here, just like the ones that useRef gives you.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `clicksRef.current = clicksRef.current + 1;`.',
        'Job 2: first ask whether the input is there: `if (inputRef.current !== null) { ... }`.',
        'Inside that if, call the method of the element: `inputRef.current.focus();`.',
        'Job 3: read the old value into a variable, put the new value into the box, then return the variable.',
      ],
      starterCode: `// 1. Add 1 to the number in the box.
const clicksRef = { current: 0 };
function countClick() {

}

// 2. Put the cursor in the input: call focus() on the element in the box.
//    When the box holds null, there is no element yet. Then do nothing.
const inputRef = { current: null };
function goToSearch() {

}

// 3. Put value into the box, and give back what was in it before.
function swap(ref, value) {

}

countClick();
countClick();
console.log("Clicks:", clicksRef.current);

goToSearch();   // nothing is on the page yet: this must not stop the program

// Now React puts the input on the page. This object plays the element.
inputRef.current = { focus: () => console.log("The cursor is in the box") };
goToSearch();

const nameRef = { current: "Ada" };
console.log(swap(nameRef, "Bo"), "was replaced by", nameRef.current);
`,
      tests: [
        reactCheck('t1', 'Each click adds 1 to the number in the box', 'clicksRef.current = 4; countClick(); must(clicksRef.current === 5, "The box held 4. After a click, it holds " + show(clicksRef.current) + ".");'),
        reactCheck('t2', 'goToSearch calls focus once on the element in the box', 'let calls = 0; inputRef.current = { focus: () => { calls = calls + 1; } }; goToSearch(); must(calls === 1, "focus was called " + calls + " times.");'),
        reactCheck('t3', 'goToSearch does nothing while the box holds null', 'let calls = 0; inputRef.current = { focus: () => { calls = calls + 1; } }; goToSearch(); must(calls === 1, "With an element in the box, focus was called " + calls + " times."); inputRef.current = null; goToSearch();'),
        reactCheck('t4', 'swap gives back the old value, and the box holds the new one', 'const ref = { current: "old" }; gave(swap(ref, "new"), "old"); must(ref.current === "new", "The box now holds " + show(ref.current) + ".");'),
      ],
      solution: `const clicksRef = { current: 0 };
function countClick() {
  clicksRef.current = clicksRef.current + 1;
}

const inputRef = { current: null };
function goToSearch() {
  if (inputRef.current !== null) {
    inputRef.current.focus();
  }
}

function swap(ref, value) {
  const old = ref.current;
  ref.current = value;
  return old;
}

countClick();
countClick();
console.log("Clicks:", clicksRef.current);

goToSearch();   // nothing is on the page yet: this must not stop the program

// Now React puts the input on the page. This object plays the element.
inputRef.current = { focus: () => console.log("The cursor is in the box") };
goToSearch();

const nameRef = { current: "Ada" };
console.log(swap(nameRef, "Bo"), "was replaced by", nameRef.current);
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'stopwatch-lab',
      title: 'Build a Stopwatch',
      brief: 'Finish `start` and `stop` for a stopwatch that keeps its timer id in a ref. Pressing Start twice must not start two timers.',
      difficulty: 3,
      xp: 160,
      hints: [
        'At the top of start: `if (timerRef.current !== null) { return; }`.',
        'Keep the id: `timerRef.current = setInterval(...)`.',
        'In stop: `clearInterval(timerRef.current);`, then `timerRef.current = null;`.',
      ],
      starterCode: '// A stopwatch, modelled in plain JavaScript.\n// In React, timerRef would come from useRef(null), and elapsed would be state.\nconst timerRef = { current: null };\nlet elapsed = 0;\n\n// 1. start(): if timerRef.current is not null, a timer is already running,\n//    so do nothing. Otherwise start a timer with setInterval that adds 1 to\n//    elapsed every 10 ms, and keep its id in timerRef.current.\nfunction start() {\n  setInterval(() => {\n    elapsed = elapsed + 1;\n  }, 10);\n}\n\n// 2. stop(): stop the timer whose id is in timerRef.current,\n//    then set timerRef.current back to null.\nfunction stop() {\n  // your code here\n}\n\n// A test run: Start is pressed twice by accident, then Stop after 55 ms.\n// setTimeout(fn, 55) calls fn once, after 55 ms.\nstart();\nstart();\nlet atStop;\nlet later;\nsetTimeout(() => {\n  stop();\n  atStop = elapsed;\n}, 55);\nsetTimeout(() => {\n  later = elapsed;\n}, 120);\n',
      tests: [
        reactCheck('t1', 'Stop really stops it: elapsed does not grow after Stop', 'must(later === atStop, "At Stop, elapsed was " + show(atStop) + ". A moment later, it was " + show(later) + ".");'),
        reactCheck('t2', 'The stopwatch counted while it ran', 'must(atStop > 0, "At Stop, elapsed was " + show(atStop) + ".");'),
        reactCheck('t3', 'Pressing Start twice does not start a second timer (at most 5 ticks in 55 ms)', 'must(atStop <= 5, "There were " + show(atStop) + " ticks, so two timers were running.");'),
        reactCheck('t4', 'After Stop, timerRef.current is null again', 'must(timerRef.current === null, "timerRef.current still holds the id of a timer.");'),
        reactCheck('t5', 'Start works again after Stop, and keeps the new id in the ref', 'start(); const running = timerRef.current !== null; stop(); must(running, "After a new Start, timerRef.current is still null."); must(timerRef.current === null, "After Stop, timerRef.current still holds an id.");'),
      ],
      solution: '// A stopwatch, modelled in plain JavaScript.\n// In React, timerRef would come from useRef(null), and elapsed would be state.\nconst timerRef = { current: null };\nlet elapsed = 0;\n\nfunction start() {\n  if (timerRef.current !== null) {\n    return;                         // already running\n  }\n  timerRef.current = setInterval(() => {\n    elapsed = elapsed + 1;\n  }, 10);\n}\n\nfunction stop() {\n  clearInterval(timerRef.current);\n  timerRef.current = null;\n}\n\n// A test run: Start is pressed twice by accident, then Stop after 55 ms.\n// setTimeout(fn, 55) calls fn once, after 55 ms.\nstart();\nstart();\nlet atStop;\nlet later;\nsetTimeout(() => {\n  stop();\n  atStop = elapsed;\n}, 55);\nsetTimeout(() => {\n  later = elapsed;\n}, 120);\n',
      solutionAfterAttempts: 3,
      timeoutMs: 3000,
    },
    {
      kind: 'quiz',
      id: 'refs-check',
      title: 'Ref Reasoning',
      brief: 'Predict what the screen shows, and choose between refs and state.',
      difficulty: 2,
      xp: 110,
      passThreshold: 0.8,
      hints: ['Changing a ref never causes a render.', 'A ref on an element is null until React puts the element on the page.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'predict-output',
          prompt: 'The button is clicked three times, and nothing else happens. What does the button show?',
          code: 'function Counter() {\n  const count = useRef(0);\n  function handleClick() {\n    count.current = count.current + 1;\n  }\n  return <button onClick={handleClick}>{count.current}</button>;\n}',
          codeLanguage: 'jsx',
          options: [
            { id: 'a', text: '0' },
            { id: 'b', text: '3', feedback: 'The box does hold 3. But changing a ref never makes React render, so the screen still shows 0.' },
            { id: 'c', text: '1', feedback: 'No render happens after any of the clicks, so the screen stays as it was.' },
          ],
          correct: ['a'],
          explanation: 'Only state changes make React render again. This is also why you should not show ref.current on the screen: use state for the count.',
        },
        {
          id: 'q2', type: 'choice', style: 'concept',
          prompt: 'Select ALL the true statements about useRef.',
          options: [
            { id: 'a', text: 'It gives back the same object on every render.' },
            { id: 'b', text: 'Changing ref.current makes the component render again.', feedback: 'That is what state does. Refs never cause a render.' },
            { id: 'c', text: 'It is a good place to keep a timer id.' },
            { id: 'd', text: 'Inside one render, its value is a fixed snapshot, like state.', feedback: 'That describes state. A ref always gives you its latest value.' },
            { id: 'e', text: 'A ref on an element is null until React puts the element on the page.' },
          ],
          correct: ['a', 'c', 'e'],
          explanation: 'A ref is one box kept for the whole life of the component. You can change it without a render, and an element ref is filled in once the element is on the page.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'A Stop button cannot stop a timer. The timer id was kept in `let timerId` inside the component. Why does Stop fail?',
          options: [
            { id: 'a', text: 'The seconds changed, so the component rendered again. That made a fresh, empty timerId, so Stop has no id to clear.' },
            { id: 'b', text: 'clearInterval only works inside an effect.', feedback: 'clearInterval works anywhere. The problem is that the id was lost.' },
            { id: 'c', text: 'Timer ids cannot be kept in variables.', feedback: 'They can, but an ordinary variable inside a component does not survive a render.' },
          ],
          correct: ['a'],
          explanation: 'Each render runs the component function again, with fresh variables. A ref survives renders, so keep the id in a ref.',
        },
        {
          id: 'q4', type: 'fill', style: 'fill-gap',
          prompt: 'Fill the gap so that clicking the button puts the cursor in the input.',
          code: 'function handleClick() {\n  inputRef.current.____();\n}',
          codeLanguage: 'jsx',
          accept: ['focus'],
          explanation: '`inputRef.current` is the real input element. Its `focus()` method puts the cursor in it.',
        },
        {
          id: 'q5', type: 'choice', style: 'code-reading',
          prompt: 'What is wrong here?',
          code: 'function NameField() {\n  const inputRef = useRef(null);\n  inputRef.current.focus();\n  return <input ref={inputRef} />;\n}',
          codeLanguage: 'jsx',
          options: [
            { id: 'a', text: 'It runs during the render. On the first render the input is not on the page yet, so inputRef.current is null.' },
            { id: 'b', text: 'useRef must be given a number, not null.', feedback: 'useRef(null) is the usual start for an element ref.' },
            { id: 'c', text: 'Nothing is wrong.', feedback: 'It stops with an error on the first render: null has no focus method.' },
          ],
          correct: ['a'],
          explanation: 'Do not use refs while rendering. Call focus() from a click handler, once the element exists.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept',
          prompt: 'Your own `FancyInput` component must accept a ref and pass it to the input inside it. In React 19, what is the simplest way?',
          options: [
            { id: 'a', text: 'Read ref like any other prop: function FancyInput({ ref }) { return <input ref={ref} />; }' },
            { id: 'b', text: 'You must always wrap FancyInput in forwardRef.', feedback: 'That was needed before React 19. It still works, but you no longer need it.' },
            { id: 'c', text: 'It cannot be done: refs only work on HTML elements.', feedback: 'Your own components can take a ref and pass it on.' },
          ],
          correct: ['a'],
          explanation: 'Since React 19, ref is an ordinary prop for function components. Older code uses forwardRef for the same job.',
        },
      ],
    },
  ],
  masteryRequires: ['state-or-ref', 'stopwatch-lab', 'refs-check'],
};

/* ================================================================== */
/* react.context                                                        */
/* ================================================================== */

const context: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Spot prop drilling, and explain when context removes it.' },
    { id: 'o2', text: 'Create a context, provide a value, and read it with useContext.' },
    { id: 'o3', text: 'Predict which value a component reads: from the nearest provider above it, or the default.' },
    { id: 'o4', text: 'Explain which components render again when a provided value changes.' },
  ],
  newTerms: [
    { term: 'prop drilling', plain: 'Passing a prop down through many components that do not use it, only so that one component deep inside can read it.', concept: 'react-context' },
    { term: 'context', plain: 'A way for a component to hand a value to every component inside it, at any depth, without passing props.', concept: 'react-context' },
    { term: 'createContext', plain: 'The React function that makes a new context. Its argument is the default value.', concept: 'react-context' },
    { term: 'provider', plain: 'A component that wraps part of the tree and gives a context value to everything inside it.' },
    { term: 'useContext', plain: 'The hook that reads a context. It gives back the value from the nearest provider above.', concept: 'react-context' },
    { term: 'default value', plain: 'The value useContext gives back when there is no provider above the component at all.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Context is like the speakers in an office building',
      intro: 'In an office block, you could pass a note from desk to desk until it reaches the right person. Or you could use the speakers in the ceiling. Context is the speakers.',
      pairs: [
        { icon: '✉️', everyday: 'Passing a note desk to desk, through people who never read it', idea: '[[prop drilling]]: a prop passed through components that do not use it' },
        { icon: '📢', everyday: 'The speakers in the ceiling', idea: 'A [[context]]: every component inside can hear the value' },
        { icon: '🏢', everyday: 'One floor that plays its own announcement', idea: 'A [[provider]] wraps part of the tree and gives it its own value' },
        { icon: '👂', everyday: 'Listening to the nearest speaker', idea: '[[useContext]] reads the value from the nearest provider above' },
        { icon: '🔇', everyday: 'No speaker at all: you read the printed notice instead', idea: 'With no provider above, you get the [[default value]]' },
      ],
      limits: 'Everyone in a building hears an announcement. In React, only the components that call useContext read the value. And a context value only flows down the tree, never up or sideways.',
    },
    {
      kind: 'text',
      heading: 'The problem: prop drilling',
      body: 'Imagine a theme, "light" or "dark", chosen at the top of the app. A `Button` deep inside needs it. With props, every component in between must accept `theme` and pass it on.\n\nMost of them never use it. They only carry it. This is [[prop drilling]]. It makes every component in the chain longer, and harder to move around.',
    },
    {
      kind: 'code',
      heading: 'Passing a value by hand',
      language: 'jsx',
      code: 'function App() {\n  return <Page theme="dark" />;\n}\nfunction Page({ theme }) {\n  return <Toolbar theme={theme} />;   // Page does not use theme\n}\nfunction Toolbar({ theme }) {\n  return <Button theme={theme} />;    // neither does Toolbar\n}',
      caption: 'Only `Button` cares about the theme, but `Page` and `Toolbar` must both pass it along.',
    },
    {
      kind: 'steps',
      heading: 'Context in three steps',
      steps: [
        { title: 'Create it', detail: '`const ThemeContext = createContext("light");` makes a context, outside any component. "light" is its [[default value]].' },
        { title: 'Provide it', detail: 'Wrap part of the tree in a [[provider]]: `<ThemeContext value="dark">…</ThemeContext>`. Everything inside can now read "dark". Code written before React 19 uses `<ThemeContext.Provider value="dark">`, which still works.' },
        { title: 'Read it', detail: 'In any component inside, write `const theme = useContext(ThemeContext);`. You get the value from the nearest provider above.' },
      ],
    },
    {
      kind: 'code',
      heading: 'The same app with context',
      language: 'jsx',
      code: 'const ThemeContext = createContext("light");\n\nfunction App() {\n  return (\n    <ThemeContext value="dark">\n      <Page />\n    </ThemeContext>\n  );\n}\nfunction Page() {\n  return <Toolbar />;                          // no theme prop any more\n}\nfunction Toolbar() {\n  return <Button />;\n}\nfunction Button() {\n  const theme = useContext(ThemeContext);     // "dark"\n  return <button className={theme}>Save</button>;\n}',
      caption: '`Page` and `Toolbar` no longer mention the theme. `Button` asks for it directly.',
    },
    {
      kind: 'code',
      heading: 'A theme that the user can switch',
      language: 'jsx',
      code: `function App() {
  const [theme, setTheme] = useState("light");

  return (
    <ThemeContext value={theme}>
      <button onClick={() => setTheme("dark")}>Dark, please</button>
      <Page />
    </ThemeContext>
  );
}`,
      caption: 'Context only carries a value. Here the value itself is ordinary state in `App`. A click changes the state, so the provider gets a new value, and every reader below follows.',
    },
    {
      kind: 'sequence',
      heading: 'How Button finds its value',
      intro: 'Follow Button as it reads the theme, then watch what happens when the theme changes.',
      lanes: [
        { id: 'app', label: 'App', icon: '🏢', sub: 'the provider' },
        { id: 'middle', label: 'Page and Toolbar', icon: '📄', sub: 'in between' },
        { id: 'button', label: 'Button', icon: '🔘', sub: 'reads the theme' },
        { id: 'react', label: 'React', icon: '⚙️', sub: 'looks up values' },
      ],
      steps: [
        { from: 'app', to: 'middle', label: 'Renders Page, inside the provider', note: 'App wraps everything in a ThemeContext provider with the value "dark". It passes no theme prop.' },
        { from: 'middle', to: 'button', label: 'Renders Button', note: 'Page and Toolbar never mention the theme. They just show their own parts, as usual.' },
        { from: 'button', to: 'react', label: 'useContext(ThemeContext)', note: 'Button asks React for the current theme.' },
        { from: 'react', label: 'Looks upward', note: 'React looks up the tree from Button for the nearest ThemeContext provider. It finds the one in App.' },
        { from: 'react', to: 'button', label: '"dark"', note: 'Button gets "dark", and draws a dark button.', tone: 'good' },
        { from: 'app', label: 'The theme becomes "light"', note: 'The user flips the theme. App now provides "light".' },
        { from: 'react', to: 'button', label: 'Render again with "light"', note: 'React makes sure every component that reads ThemeContext renders again with the new value.', tone: 'good' },
      ],
    },
    {
      kind: 'text',
      heading: 'The nearest provider wins',
      body: 'Providers can sit inside other providers. A component always reads from the **nearest** provider above it. So one part of the page can have its own theme.\n\nIf there is **no** provider anywhere above, `useContext` gives back the [[default value]] from `createContext`. There is no error and no warning. That is why a missing provider is the most common context bug.',
    },
    {
      kind: 'code',
      heading: 'Two providers, nested',
      language: 'jsx',
      code: '<>\n  <ThemeContext value="dark">\n    <Button />                      {/* reads "dark" */}\n    <ThemeContext value="light">\n      <Button />                    {/* reads "light": the nearest provider */}\n    </ThemeContext>\n  </ThemeContext>\n  <Button />                        {/* no provider above: reads the default */}\n</>',
      caption: 'Each `Button` looks upward and stops at the first ThemeContext provider it meets.',
    },
    {
      kind: 'text',
      heading: 'When the value changes',
      body: 'When a provider gets a new value, React renders every component that reads that context again. It compares the old and the new value with `Object.is`.\n\nWatch out for objects. `value={{ user, theme }}` makes a **new** object every time the provider renders. Even when nothing inside changed, `Object.is` sees a different object, so every reader renders again. Pass simple values, such as text, where you can. Or split one big context into several smaller ones.',
    },
    {
      kind: 'text',
      heading: 'Use context sparingly',
      body: 'Context is great for values that many components need: the theme, the signed-in user, the language. It is not a replacement for every prop.\n\nProps show clearly where data comes from. With context, a component quietly depends on a provider somewhere above it. When only one or two levels need a value, plain props are simpler.',
    },
    {
      kind: 'code',
      heading: 'For the exercise: from the last item to the first',
      language: 'js',
      code: `const floors = ["cellar", "kitchen", "bedroom", "attic"];

for (let i = floors.length - 1; i >= 0; i--) {
  console.log(i, floors[i]);
}
// 3 attic
// 2 bedroom
// 1 kitchen
// 0 cellar`,
      caption: 'The last place is the length minus one. `i--` takes one away each round, and the loop goes on while i is 0 or more. Use it when the last match is the one you want.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Getting the default? Check the provider',
      body: 'If `useContext` keeps giving back the default value, check that the component really sits **inside** the provider. A provider in a different branch of the tree does not count. Nor does a provider that the component itself returns: that one is below it. React only looks upward.',
    },
    {
      kind: 'summary',
      points: [
        'Prop drilling means passing a prop through many components that do not use it.',
        'createContext makes a context with a default value. A provider gives a value to everything inside it.',
        'useContext gives back the value from the nearest provider above, or the default value if there is none.',
        'When the provided value changes, every component that reads it renders again. A new object each time means every reader renders every time.',
        'Use context for values that many components need, such as the theme or the signed-in user.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Reading a context in a component that is not inside its provider.', why: 'useContext finds no provider above, so it quietly gives back the default value.', fix: 'Move the provider higher up, so that it wraps every component that reads it.' },
    { mistake: 'Passing a new object as the value on every render, such as value={{ user, theme }}.', why: 'Object.is sees a different object each time, so every reader renders again.', fix: 'Pass simple values, or split the context into smaller ones.' },
    { mistake: 'Putting everything into one big app-wide context.', why: 'Any change, however small, renders every reader again. It also hides where data comes from.', fix: 'Keep context for widely shared values. Use props for the rest.' },
  ],
  realWorld: [
    'Design systems give every button and card its colours through a theme context.',
    'Apps keep the signed-in user in a context, so any screen can show their name and picture.',
    'Translation tools provide the chosen language through context, so every label can use it.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'context-warmup',
      title: 'Warm-Up: The Parts of a Context',
      brief: 'Write three small helpers for a model of context. They are the parts of the next exercise.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `return { defaultValue: defaultValue };`. Without a return, the object is lost.',
        'Job 2: compare the two with ===. The answer is already true or false: `return item.provider === context;`.',
        'Job 3: the last place is the length minus one: `return above[above.length - 1];`.',
      ],
      starterCode: `// 1. Make a context: an object with one property called defaultValue.
function createContext(defaultValue) {

}

// 2. A provider looks like { provider: ThemeContext, value: "dark" }.
//    Any other component looks like { name: "Page" }.
//    Give back true when item is a provider for this context.
function isProviderOf(item, context) {

}

// 3. above lists the components above a reader, from the top of the app down.
//    Give back the nearest one: the last item of the list.
function nearest(above) {

}

const ThemeContext = createContext("light");
console.log(ThemeContext);
console.log(isProviderOf({ provider: ThemeContext, value: "dark" }, ThemeContext));
console.log(nearest([{ name: "App" }, { name: "Page" }]));
`,
      tests: [
        reactCheck('t1', 'A context remembers its default value', 'gave(createContext("light"), { defaultValue: "light" });'),
        reactCheck('t2', 'isProviderOf is true for a provider of this context', 'const A = { defaultValue: 1 }; gave(isProviderOf({ provider: A, value: 5 }, A), true);'),
        reactCheck('t3', 'It is false for another context, and for an ordinary component', 'const A = { defaultValue: 1 }; const B = { defaultValue: 1 }; gave(isProviderOf({ provider: B, value: 5 }, A), false, "For a provider of another context, it"); gave(isProviderOf({ name: "Page" }, A), false, "For an ordinary component, it");'),
        reactCheck('t4', 'nearest gives back the last item', 'gave(nearest([{ name: "App" }, { name: "Page" }, { name: "Card" }]), { name: "Card" }, "For App, Page, Card, it");'),
      ],
      solution: `function createContext(defaultValue) {
  return { defaultValue: defaultValue };
}

function isProviderOf(item, context) {
  return item.provider === context;
}

function nearest(above) {
  return above[above.length - 1];
}

const ThemeContext = createContext("light");
console.log(ThemeContext);
console.log(isProviderOf({ provider: ThemeContext, value: "dark" }, ThemeContext));
console.log(nearest([{ name: "App" }, { name: "Page" }]));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'context-lookup',
      title: 'Find the Nearest Provider',
      brief: 'Write the lookup that useContext does: find the nearest provider above a component, or fall back to the default value. You work with a small model, not real React.',
      difficulty: 3,
      xp: 150,
      hints: [
        'The nearest provider is the one closest to the end of the list. Loop backwards: `for (let i = above.length - 1; i >= 0; i--)`.',
        'An item is a provider for this context when `above[i].provider === context`.',
        'If the loop finds nothing, give back `context.defaultValue`.',
      ],
      starterCode: '// A small model of how useContext finds its value (not React\'s real code).\n\n// createContext(defaultValue) makes a context object.\nfunction createContext(defaultValue) {\n  return { defaultValue: defaultValue };\n}\n\n// above lists the components above the reader, from the top of the app down.\n// A provider looks like { provider: SomeContext, value: "dark" }.\n// Any other component looks like { name: "Page" }.\n\n// readContext(context, above):\n// 1. Give back the value of the nearest provider for this context.\n//    "Nearest" means closest to the reader: the last matching item in the list.\n// 2. Providers for other contexts do not count.\n// 3. If there is no provider for this context, give back its defaultValue.\nfunction readContext(context, above) {\n  return context.defaultValue;\n}\n\nconst ThemeContext = createContext("light");\nconst above = [{ name: "App" }, { provider: ThemeContext, value: "dark" }, { name: "Page" }];\nconsole.log(readContext(ThemeContext, above));   // should print dark\n',
      tests: [
        reactCheck('t1', 'With no provider above, the default value comes back', 'gave(readContext(ThemeContext, [{ name: "App" }, { name: "Page" }]), "light");'),
        reactCheck('t2', 'With one provider above, its value comes back', 'gave(readContext(ThemeContext, [{ name: "App" }, { provider: ThemeContext, value: "dark" }, { name: "Page" }]), "dark", "With a provider for \\"dark\\", it");'),
        reactCheck('t3', 'With two providers above, the nearest one wins', 'gave(readContext(ThemeContext, [{ provider: ThemeContext, value: "dark" }, { name: "Sidebar" }, { provider: ThemeContext, value: "blue" }, { name: "Card" }]), "blue", "With \\"dark\\" far away and \\"blue\\" nearer, it");'),
        reactCheck('t4', 'A provider for a different context is ignored', 'const LangContext = createContext("en"); gave(readContext(ThemeContext, [{ provider: LangContext, value: "fr" }]), "light", "With only a language provider above, the theme lookup"); gave(readContext(LangContext, [{ provider: LangContext, value: "fr" }, { provider: ThemeContext, value: "dark" }]), "fr", "With a theme provider nearer, the language lookup");'),
        reactCheck('t5', 'A component at the very top (nothing above it) gets the default', 'gave(readContext(createContext(0), []), 0, "For an empty list and the default 0, it");'),
      ],
      solution: '// A small model of how useContext finds its value (not React\'s real code).\n\n// createContext(defaultValue) makes a context object.\nfunction createContext(defaultValue) {\n  return { defaultValue: defaultValue };\n}\n\nfunction readContext(context, above) {\n  for (let i = above.length - 1; i >= 0; i--) {   // nearest first\n    if (above[i].provider === context) {\n      return above[i].value;\n    }\n  }\n  return context.defaultValue;                    // no provider found\n}\n\nconst ThemeContext = createContext("light");\nconst above = [{ name: "App" }, { provider: ThemeContext, value: "dark" }, { name: "Page" }];\nconsole.log(readContext(ThemeContext, above));   // should print dark\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'context-check',
      title: 'Context Check',
      brief: 'Predict which value each component reads, and decide when context is the right tool.',
      difficulty: 2,
      xp: 110,
      passThreshold: 0.8,
      hints: ['Look upward from the component that calls useContext. The first provider wins.', 'No provider above means the default from createContext.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'What does Label show?',
          code: 'const LangContext = createContext("en");\n\nfunction App() {\n  return (\n    <LangContext value="fr">\n      <Panel />\n    </LangContext>\n  );\n}\nfunction Panel() {\n  return (\n    <LangContext value="de">\n      <Label />\n    </LangContext>\n  );\n}\nfunction Label() {\n  const lang = useContext(LangContext);\n  return <p>{lang}</p>;\n}',
          codeLanguage: 'jsx',
          options: [
            { id: 'a', text: 'de' },
            { id: 'b', text: 'fr', feedback: 'The provider in App is further away. The one in Panel is nearer to Label.' },
            { id: 'c', text: 'en', feedback: 'The default is only used when there is no provider above at all.' },
          ],
          correct: ['a'],
          explanation: 'Label looks upward and meets the provider in Panel first, with the value "de".',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'Label is shown with no LangContext provider anywhere above it. What does it show?',
          code: 'const LangContext = createContext("en");\n\nfunction Label() {\n  const lang = useContext(LangContext);\n  return <p>{lang}</p>;\n}',
          codeLanguage: 'jsx',
          options: [
            { id: 'a', text: 'en' },
            { id: 'b', text: 'Nothing, because lang is undefined', feedback: 'With no provider, you get the default from createContext, which is "en".' },
            { id: 'c', text: 'React stops with an error', feedback: 'There is no error. The default is used quietly, which is why a missing provider is easy to miss.' },
          ],
          correct: ['a'],
          explanation: 'Without a provider above, useContext gives back the default value that was passed to createContext.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'Which of these is prop drilling?',
          options: [
            { id: 'a', text: 'App passes user to Layout, which passes it to Sidebar, which passes it to Avatar. Only Avatar uses it.' },
            { id: 'b', text: 'App passes title to Banner, and Banner shows it.', feedback: 'That is one ordinary prop, used where it arrives.' },
            { id: 'c', text: 'Button reads the theme with useContext.', feedback: 'That is the fix for prop drilling, not the problem.' },
          ],
          correct: ['a'],
          explanation: 'Prop drilling is a value carried through components that do not use it, only to reach one deep inside.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept',
          prompt: 'Select ALL the good uses of context.',
          options: [
            { id: 'a', text: 'The colour theme used by buttons all over the app' },
            { id: 'b', text: 'The signed-in user, shown in many places' },
            { id: 'c', text: 'The language the user has chosen' },
            { id: 'd', text: 'The text typed into one search box, used only by that box', feedback: 'Only one component uses it. Keep it in that component\'s own state.' },
            { id: 'e', text: 'A label that a parent passes to its direct child', feedback: 'One level down is exactly what props are for.' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: 'Context suits values that many components, at many depths, need. Values used in one place travel better as state or props.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'A provider uses value={{ user, theme }}. Its component renders again because of an unrelated change. What happens to the components that read this context?',
          options: [
            { id: 'a', text: 'They all render again, because the value is a brand-new object.' },
            { id: 'b', text: 'Nothing happens, because user and theme did not change.', feedback: 'React compares the whole value with Object.is. A new object never equals the old one.' },
            { id: 'c', text: 'Only the components that read theme render again.', feedback: 'React compares the whole value, not each property inside it.' },
          ],
          correct: ['a'],
          explanation: 'Each render of the provider builds a new object, so Object.is sees a change every time. Simple values, or smaller contexts, avoid this.',
        },
        {
          id: 'q6', type: 'fill', style: 'fill-gap',
          prompt: 'Fill the gap so that the component reads the theme from the nearest provider.',
          code: 'const theme = ____(ThemeContext);',
          codeLanguage: 'jsx',
          accept: ['useContext'],
          explanation: '`useContext(ThemeContext)` gives back the value from the nearest ThemeContext provider above.',
        },
      ],
    },
  ],
  masteryRequires: ['context-lookup', 'context-check'],
};

/* ================================================================== */
/* react.composition                                                    */
/* ================================================================== */

/** For the checks of card-lab: one child of an element, when its children are an array. */
const CHILD = 'const child = (e, place) => { isElement(e, e && e.type); const kids = e.props.children; must(Array.isArray(kids), "children is " + show(kids) + ", not an array."); must(kids[place] !== undefined, "children has " + kids.length + " items, so nothing is at place " + place + "."); return kids[place]; }; ';

const composition: Lesson = {
  estimatedMinutes: 45,
  objectives: [
    { id: 'o1', text: 'Build a wrapper component that shows whatever is placed between its tags, using children.' },
    { id: 'o2', text: 'Pass ready-made elements through named props, as slots.' },
    { id: 'o3', text: 'Replace a pile of true/false props with pieces that the caller supplies.' },
    { id: 'o4', text: 'Explain why React reuses components by putting them inside each other, not by extending them.' },
  ],
  newTerms: [
    { term: 'composition', plain: 'Building a component out of other components, by putting them inside each other.', concept: 'composition' },
    { term: 'children', plain: 'A special prop. It holds whatever you write between a component\'s opening and closing tags.', concept: 'composition' },
    { term: 'slot', plain: 'A prop that takes a ready-made element, such as banner={<Logo />}, so the caller decides what appears in that spot.' },
    { term: 'inversion of control', plain: 'Letting the caller decide what goes inside a component, instead of the component deciding everything itself.', concept: 'composition' },
    { term: 'inheritance', plain: 'Making a new kind of thing by extending an existing one. Some languages reuse code this way. React does not.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A component with children is like a picture frame',
      intro: 'A poster comes with its picture already printed on it. A picture frame is empty: you choose what goes inside. Components can work like frames.',
      pairs: [
        { icon: '🖼️', everyday: 'A picture frame', idea: 'A wrapper component, such as `Card`' },
        { icon: '🌄', everyday: 'The picture you put in it', idea: 'The [[children]]: whatever you write between the tags' },
        { icon: '📑', everyday: 'A frame with two openings: one for a photo, one for a caption', idea: '[[slot|Slots]]: named props that each take a ready-made element' },
        { icon: '🖨️', everyday: 'A poster printed with one fixed picture', idea: 'A component that decides everything itself, with a switch for every option' },
        { icon: '🏠', everyday: 'The same kind of frame on many walls, each with a different picture', idea: 'One `Card` used all over the app, with different content inside' },
      ],
      limits: 'A frame holds one picture. A component can take children and several slots at once. And unlike a frame, a component can add its own things around the content, such as a heading.',
    },
    {
      kind: 'text',
      heading: 'Whatever is between the tags',
      body: 'So far, your components took simple props, such as `label="Save"`. But you can also write content **between** a component\'s tags: `<Card><p>Buy milk</p></Card>`.\n\nReact hands that content to `Card` as a special prop called [[children]]. `Card` decides **where** it goes. It does not need to know **what** it is.',
    },
    {
      kind: 'code',
      heading: 'A Card that wraps anything',
      language: 'jsx',
      code: 'function Card({ children }) {\n  return <section className="card">{children}</section>;   // the content goes here\n}\n\nfunction App() {\n  return (\n    <Card>\n      <h2>Shopping</h2>\n      <p>Buy milk</p>\n    </Card>\n  );\n}',
      caption: '`Card` adds the frame: a section with the card class. `App` decides what goes inside.',
    },
    {
      kind: 'trace',
      heading: 'What children really is',
      intro: 'JSX turns each tag into a plain object, called an element. This model writes those objects by hand, and calls `Card` directly. Real React calls `Card` for you, with the same props object.',
      code: 'function Card(props) {\n  return { type: "section", props: { className: "card", children: props.children } };\n}\nconst note = { type: "p", props: { children: "Buy milk" } };\nconst card = Card({ children: note });\nconsole.log(card.type);\nconsole.log(card.props.children.type);\nconsole.log(card.props.children.props.children);\nconst photo = { type: "img", props: { src: "cat.png" } };\nconst card2 = Card({ children: photo });\nconsole.log(card2.props.children.type);',
      steps: [
        { line: 1, say: 'JavaScript learns the `Card` component. It puts `props.children` inside a section, without looking at it.', vars: {} },
        { line: 4, say: 'This object is what JSX makes from `<p>Buy milk</p>`: an element.', vars: { note: '{ type: "p", props: { children: "Buy milk" } }' } },
        { line: 5, say: 'Call `Card` with the note as its children. This is what `<Card><p>Buy milk</p></Card>` means.', vars: { note: '{ type: "p", … }' } },
        { line: 2, say: '`Card` builds a section element, and drops the children inside it.', vars: { note: '{ type: "p", … }', card: '{ type: "section", props: { className: "card", children: note } }' } },
        { line: 6, say: 'The outside is the section that `Card` added.', vars: { note: '{ type: "p", … }', card: '{ type: "section", … }' }, out: 'section' },
        { line: 7, say: 'Inside it is the note element, exactly as it was passed in.', vars: { note: '{ type: "p", … }', card: '{ type: "section", … }' }, out: 'p' },
        { line: 8, say: 'And inside the note is its text.', vars: { note: '{ type: "p", … }', card: '{ type: "section", … }' }, out: 'Buy milk' },
        { line: 9, say: 'A completely different element: a picture.', vars: { note: '{ type: "p", … }', card: '{ type: "section", … }', photo: '{ type: "img", props: { src: "cat.png" } }' } },
        { line: 10, say: 'The very same `Card`, given different children.', vars: { note: '{ type: "p", … }', card: '{ type: "section", … }', photo: '{ type: "img", … }', card2: '{ type: "section", … }' } },
        { line: 11, say: '`Card` never changed, but now it holds a picture. That is the whole idea of children.', vars: { note: '{ type: "p", … }', card: '{ type: "section", … }', photo: '{ type: "img", … }', card2: '{ type: "section", … }' }, out: 'img' },
      ],
    },
    {
      kind: 'text',
      heading: 'Slots: more than one opening',
      body: 'Sometimes a component has several places for content. Then pass each piece in its own named prop. Each such prop is a [[slot]].\n\nA slot holds a ready-made element, just as `children` does. The component places each one where it belongs.',
    },
    {
      kind: 'code',
      heading: 'A layout with slots',
      language: 'jsx',
      code: 'function Layout({ banner, sidebar, children }) {\n  return (\n    <div className="layout">\n      <div className="banner">{banner}</div>\n      <nav>{sidebar}</nav>\n      <main>{children}</main>\n    </div>\n  );\n}\n\n<Layout banner={<Logo />} sidebar={<Menu />}>\n  <Article />\n</Layout>',
      caption: '`banner` and `sidebar` are slots, and `children` fills the main part. The caller picks all three pieces.',
    },
    {
      kind: 'text',
      heading: 'Too many switches',
      body: 'Imagine a `Button` that grew one true/false prop at a time: `showIcon`, `iconLeft`, `big`, `rounded`, `loading`. Each new need adds another switch. Soon nobody knows which mixes work together.\n\nThe composition way hands control back to the caller. Instead of `showIcon` and `iconLeft`, the button takes `children`, and the caller puts the icon wherever it should go. This is called [[inversion of control]].',
    },
    {
      kind: 'code',
      heading: 'Switches versus pieces',
      language: 'jsx',
      code: '// Before: Button decides everything, through switches\n<Button showIcon iconLeft big label="Save" />\n\n// After: the caller supplies the pieces\n<Button size="big">\n  <SaveIcon /> Save\n</Button>',
      caption: 'The second `Button` needs no icon props at all. An icon on the right is just `Save <SaveIcon />`.',
    },
    {
      kind: 'text',
      heading: 'Shorter paths for props',
      body: 'Sometimes a value travels through several components that only pass it on. Composition can shorten that path.\n\nSay only `Avatar` needs `user`, but it sits inside `Page`. Instead of handing `user` to `Page`, build the `Avatar` element at the top, where `user` is known. Then pass the finished element down as a slot. `Page` just places it.',
    },
    {
      kind: 'code',
      heading: 'Build it at the top, place it below',
      language: 'jsx',
      code: 'function App({ user }) {\n  return <Page sidebar={<Avatar user={user} />} />;   // Avatar is built here\n}\n\nfunction Page({ sidebar }) {\n  return <div className="page">{sidebar}</div>;      // Page never sees user\n}',
      caption: '`Page` no longer needs a `user` prop. It shows whatever it gets in its slot.',
    },
    {
      kind: 'text',
      heading: 'Composition, not inheritance',
      body: 'Some languages reuse code with [[inheritance]]: a `DangerButton` would be a special kind of `Button`. React does not work like that.\n\nIn React, a `DangerButton` is simply a component that **uses** `Button` with certain props. Every reuse in React is a component inside another component.',
    },
    {
      kind: 'code',
      heading: 'A special button, built from the ordinary one',
      language: 'jsx',
      code: `function Button({ color, children }) {
  return <button className={color}>{children}</button>;
}

function DangerButton({ children }) {
  return <Button color="red">{children}</Button>;   // an ordinary Button, always red
}

<DangerButton>Delete</DangerButton>`,
      caption: 'The text "Delete" travels through both components as children: first to `DangerButton`, then to `Button`. When `Button` gets a better look, `DangerButton` gets it too.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Watch for a pile of switches',
      body: 'When a component keeps gaining true/false props, stop and look. Five switches make 32 possible mixes, and most of them were never tried. Ask whether the caller could pass the piece itself, as children or as a slot.',
    },
    {
      kind: 'summary',
      points: [
        'children holds whatever you write between a component\'s tags. The component decides where it goes.',
        'Slots are named props that take ready-made elements, such as banner={<Logo />}.',
        'Letting the caller supply the pieces beats piling up true/false props.',
        'Building an element at the top, and passing it down as a slot, saves passing props through many layers.',
        'React reuses code by putting components inside each other, never by inheritance.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Adding another true/false prop for every new need.', why: 'The combinations multiply, and the component becomes hard to read and to check.', fix: 'Take the piece that varies as children, or as a slot.' },
    { mistake: 'Writing content between the tags, but never using children inside the component.', why: 'React hands the content over as children, but the component never places it, so it never appears.', fix: 'Put {children} where the content should go.' },
    { mistake: 'Passing the component itself instead of an element: banner={Logo}.', why: 'That passes the function, not something to show. React cannot show a function, so nothing appears there.', fix: 'Pass an element: banner={<Logo />}.' },
  ],
  realWorld: [
    'Dialogs, cards and panels are almost always wrappers that take children.',
    'Page layouts often take slots for the banner, the sidebar and the footer.',
    'Component libraries prefer composition to long lists of switches, so each app can arrange the pieces its own way.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'composition-warmup',
      title: 'Warm-Up: Wrap It',
      brief: 'Write three tiny wrapper components. In this model, a component gives back the plain object that its JSX would become.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `return { type: "div", props: { className: "frame", children: props.children } };`.',
        'Job 2 is the same idea, but the content comes from the slot: `children: props.banner`.',
        'Job 3: call Button with a props object of your own: `return Button({ color: "red", children: props.children });`.',
      ],
      starterCode: `// 1. Frame puts its children inside a div:
//      <div className="frame">{props.children}</div>
//    Give back { type: ..., props: { className: ..., children: ... } }
function Frame(props) {

}

// 2. TopBar puts the element from its slot called banner inside a nav:
//      <nav>{props.banner}</nav>
function TopBar(props) {

}

// This one is finished: <button className={props.color}>{props.children}</button>
function Button(props) {
  return { type: "button", props: { className: props.color, children: props.children } };
}

// 3. DangerButton uses Button, with the color "red" and its own children:
//      <Button color="red">{props.children}</Button>
//    Call Button yourself here. Real React does it for you.
function DangerButton(props) {

}

console.log(Frame({ children: "Hello" }));
console.log(TopBar({ banner: { type: "b", props: { children: "My Shop" } } }));
console.log(DangerButton({ children: "Delete" }));
`,
      tests: [
        reactCheck('t1', 'Frame gives back a div with the className frame', 'const e = Frame({ children: "x" }); isElement(e, "div"); must(e.props.className === "frame", "className is " + show(e.props.className) + ".");'),
        reactCheck('t2', 'Frame places its children, whatever they are', 'const pic = { type: "img", props: { src: "cat.png" } }; const e = Frame({ children: pic }); isElement(e, "div"); must(e.props.children === pic, "With a picture as children, the div holds " + show(e.props.children) + ".");'),
        reactCheck('t3', 'TopBar places the element from its banner slot inside a nav', 'const logo = { type: "b", props: { children: "My Shop" } }; const e = TopBar({ banner: logo }); isElement(e, "nav"); must(e.props.children === logo, "The nav holds " + show(e.props.children) + ".");'),
        reactCheck('t4', 'DangerButton is a red button with the same text', 'const e = DangerButton({ children: "Delete" }); isElement(e, "button"); must(e.props.className === "red", "The color is " + show(e.props.className) + "."); must(e.props.children === "Delete", "The button holds " + show(e.props.children) + ".");'),
      ],
      solution: `function Frame(props) {
  return { type: "div", props: { className: "frame", children: props.children } };
}

function TopBar(props) {
  return { type: "nav", props: { children: props.banner } };
}

// This one is finished: <button className={props.color}>{props.children}</button>
function Button(props) {
  return { type: "button", props: { className: props.color, children: props.children } };
}

function DangerButton(props) {
  return Button({ color: "red", children: props.children });
}

console.log(Frame({ children: "Hello" }));
console.log(TopBar({ banner: { type: "b", props: { children: "My Shop" } } }));
console.log(DangerButton({ children: "Delete" }));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'card-lab',
      title: 'Build a Card and a Layout',
      brief: 'Write two wrapper components that place their children and slots in the right spots. Elements are modelled as plain objects.',
      difficulty: 3,
      xp: 160,
      hints: [
        'Build the heading first: `const heading = { type: "h2", props: { children: props.title } };`.',
        'The Card\'s children array is `[heading, props.children]`. Do not copy or change props.children.',
        'Layout\'s children array holds three objects, one per spot, in the order banner, sidebar, main.',
      ],
      starterCode: '// A small model of React elements: plain objects with a type and props.\n// JSX like <h2>Hi</h2> becomes { type: "h2", props: { children: "Hi" } }.\n\n// 1. Card(props): give back a "section" element with className "card".\n//    Its children are an array of two things:\n//    first an "h2" element whose children is props.title,\n//    then props.children, exactly as it was given.\nfunction Card(props) {\n  return { type: "section", props: { className: "card", children: [] } };\n}\n\n// 2. Layout(props): give back a "div" element with className "layout".\n//    Its children are an array of three elements, in this order:\n//    - a "div" with className "banner", whose children is props.banner\n//    - a "nav", whose children is props.sidebar\n//    - a "main", whose children is props.children\nfunction Layout(props) {\n  return { type: "div", props: { className: "layout", children: [] } };\n}\n\nconst note = { type: "p", props: { children: "Buy milk" } };\nconsole.log(Card({ title: "Shopping", children: note }).props.children.length);   // should print 2\n',
      tests: [
        reactCheck('t1', 'Card gives back a section with className "card"', 'const c = Card({ title: "T", children: "x" }); isElement(c, "section"); must(c.props.className === "card", "className is " + show(c.props.className) + ".");'),
        reactCheck('t2', 'The first child of a Card is an h2 showing the title', CHILD + 'const h = child(Card({ title: "Shopping", children: "x" }), 0); isElement(h, "h2"); must(h.props.children === "Shopping", "For the title \\"Shopping\\", the h2 holds " + show(h.props.children) + ".");'),
        reactCheck('t3', 'The second child is exactly the children that were passed in', CHILD + 'const n = { type: "p", props: { children: "Buy milk" } }; const c = Card({ title: "T", children: n }); const second = child(c, 1); must(second === n, "The second child is " + show(second) + "."); must(c.props.children.length === 2, "There are " + c.props.children.length + " children.");'),
        reactCheck('t4', 'Card works with any content, such as a picture', CHILD + 'const img = { type: "img", props: { src: "cat.png" } }; const second = child(Card({ title: "Cat", children: img }), 1); must(second === img, "With a picture as children, the second child is " + show(second) + ".");'),
        reactCheck('t5', 'Layout puts the banner, the sidebar and the main content in the right spots', CHILD + 'const b = { type: "Logo", props: {} }; const s = { type: "Menu", props: {} }; const m = { type: "Article", props: {} }; const l = Layout({ banner: b, sidebar: s, children: m }); isElement(l, "div"); must(l.props.className === "layout", "The className of the outer div is " + show(l.props.className) + "."); const spot = (place, type, want, name) => { const e = child(l, place); must(e.type === type, "At place " + place + " the type is " + show(e.type) + ", not " + show(type) + "."); isElement(e, type); must(e.props.children === want, "The " + type + " at place " + place + " holds " + show(e.props.children) + ", not the " + name + "."); }; spot(0, "div", b, "banner"); must(l.props.children[0].props.className === "banner", "The className of the first div inside is " + show(l.props.children[0].props.className) + "."); spot(1, "nav", s, "sidebar"); spot(2, "main", m, "main content"); must(l.props.children.length === 3, "There are " + l.props.children.length + " children.");'),
      ],
      solution: '// A small model of React elements: plain objects with a type and props.\n// JSX like <h2>Hi</h2> becomes { type: "h2", props: { children: "Hi" } }.\n\nfunction Card(props) {\n  const heading = { type: "h2", props: { children: props.title } };\n  return { type: "section", props: { className: "card", children: [heading, props.children] } };\n}\n\nfunction Layout(props) {\n  return {\n    type: "div",\n    props: {\n      className: "layout",\n      children: [\n        { type: "div", props: { className: "banner", children: props.banner } },\n        { type: "nav", props: { children: props.sidebar } },\n        { type: "main", props: { children: props.children } },\n      ],\n    },\n  };\n}\n\nconst note = { type: "p", props: { children: "Buy milk" } };\nconsole.log(Card({ title: "Shopping", children: note }).props.children.length);   // should print 2\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'match',
      id: 'composition-match',
      title: 'Children, Slot or Plain Prop?',
      brief: 'Drop each need onto the best way for a component to receive it.',
      difficulty: 2,
      xp: 90,
      hints: [
        'One main area for any content: children.',
        'A second, separate area for a ready-made element: a slot.',
        'A simple value such as a number or a colour name: a plain prop.',
      ],
      targets: [
        { id: 'children', label: 'children', detail: 'Whatever is written between the tags' },
        { id: 'slot', label: 'A slot', detail: 'A named prop that holds an element' },
        { id: 'plain', label: 'A plain prop', detail: 'A simple value, such as text or a number' },
      ],
      cards: [
        { id: 'c1', label: 'A Dialog that can show any content in its body', targetId: 'children', wrongFeedback: 'It is the one main area, and it can hold anything: that is children.' },
        { id: 'c2', label: 'A Page with a separate spot for a sidebar the caller chooses', targetId: 'slot', wrongFeedback: 'It is a second, named area that takes a ready-made element.' },
        { id: 'c3', label: 'How many stars a Rating shows', targetId: 'plain', wrongFeedback: 'It is just a number, such as stars={4}.' },
        { id: 'c4', label: 'A Panel whose footer shows buttons the caller picks', targetId: 'slot', wrongFeedback: 'The footer is a separate, named spot for elements.' },
        { id: 'c5', label: 'The colour of a Badge, such as "red"', targetId: 'plain', wrongFeedback: 'A colour name is simple text.' },
        { id: 'c6', label: 'A Tooltip wrapped around whatever element should get the tip', targetId: 'children', wrongFeedback: 'The wrapped element goes between the tags.' },
        { id: 'c7', label: 'A Card with a picture area at the top, separate from its text', targetId: 'slot', wrongFeedback: 'The picture area is a second spot, so it gets its own named prop.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'composition-check',
      title: 'Composition Check',
      brief: 'Predict what wrapper components show, and pick the composition fix.',
      difficulty: 2,
      xp: 110,
      passThreshold: 0.8,
      hints: ['Content between the tags only appears where the component puts {children}.', 'A slot takes an element, such as <Logo />, not the bare component name.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'What appears on the page?',
          code: 'function Box({ title }) {\n  return <div className="box"><h2>{title}</h2></div>;\n}\n\n<Box title="Notes">\n  <p>Buy milk</p>\n</Box>',
          codeLanguage: 'jsx',
          options: [
            { id: 'a', text: 'Only the heading "Notes". Box never places its children, so "Buy milk" does not appear.' },
            { id: 'b', text: 'The heading "Notes" and the text "Buy milk"', feedback: 'React hands the paragraph to Box as children, but Box never uses children.' },
            { id: 'c', text: 'Nothing, because React stops with an error', feedback: 'There is no error. The content is simply ignored.' },
          ],
          correct: ['a'],
          explanation: 'Box must write {children} somewhere, such as after the heading, for "Buy milk" to appear.',
        },
        {
          id: 'q2', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'function Frame(props) {\n  return { type: "div", props: { children: props.children } };\n}\nconst pic = { type: "img", props: { src: "cat.png" } };\nconst frame = Frame({ children: pic });\nconsole.log(frame.props.children.type);',
          accept: ['img'],
          explanation: 'Frame puts its children inside a div without changing them. The children is the picture element, whose type is "img".',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'A Button has grown these props: showIcon, iconLeft, iconRight, big and small. What is the composition fix?',
          options: [
            { id: 'a', text: 'Let the caller put the icon in children, wherever it should go, and keep one size prop.' },
            { id: 'b', text: 'Add a sixth prop for the next case that comes up', feedback: 'That makes the pile of switches even bigger.' },
            { id: 'c', text: 'Copy Button into five separate components', feedback: 'Then every fix must be made five times.' },
          ],
          correct: ['a'],
          explanation: 'Handing the icon to the caller removes three switches at once. This is inversion of control.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept',
          prompt: 'Select ALL the true statements.',
          options: [
            { id: 'a', text: 'children is a prop like any other, with its own special way of writing it.' },
            { id: 'b', text: 'A component can take several slots and children at the same time.' },
            { id: 'c', text: 'React encourages making new components by extending old ones.', feedback: 'React reuses components by putting them inside each other, not by inheritance.' },
            { id: 'd', text: 'A slot prop can hold an element, such as <Logo />.' },
            { id: 'e', text: 'children can only be text.', feedback: 'It can be text, one element, or several elements.' },
          ],
          correct: ['a', 'b', 'd'],
          explanation: 'children and slots are both just props that hold content. React builds bigger pieces by composition, never by inheritance.',
        },
        {
          id: 'q5', type: 'choice', style: 'code-reading',
          prompt: 'Layout has a slot called banner. Which of these passes the Logo component into it correctly?',
          options: [
            { id: 'a', text: 'banner={<Logo />}' },
            { id: 'b', text: 'banner={Logo}', feedback: 'That passes the function itself, not an element to show.' },
            { id: 'c', text: 'banner="Logo"', feedback: 'That passes the text "Logo", not the component.' },
          ],
          correct: ['a'],
          explanation: 'A slot takes an element. <Logo /> makes the element. The bare name Logo is just the function.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'App knows the user. Page and Sidebar do not need the user, but Avatar, deep inside them, does. How can composition help?',
          options: [
            { id: 'a', text: 'Build <Avatar user={user} /> inside App, and pass that element down as a slot or as children.' },
            { id: 'b', text: 'Give Page, Sidebar and Avatar all a user prop', feedback: 'That is exactly the long path that composition avoids.' },
            { id: 'c', text: 'Make Avatar extend Page', feedback: 'React does not use inheritance.' },
          ],
          correct: ['a'],
          explanation: 'The element is built where the data is known. The middle components only place it, so they never need the user.',
        },
      ],
    },
  ],
  masteryRequires: ['card-lab', 'composition-check'],
};

/** Hooks, effects, refs, context and composition lessons, keyed by topic id. */
export const reactHooksLessons: Record<TopicId, Lesson> = {
  'react.hooks': hooks,
  'react.effects': effects,
  'react.refs': refs,
  'react.context': context,
  'react.composition': composition,
};
