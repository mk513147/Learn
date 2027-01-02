import type { Lesson, TopicId } from '../types';
import { givesBack } from './fund-kit';
import { reactCheck } from './react-kit';

/**
 * Lessons for: react.state-management, react.react-query, react.lazy-loading, react.performance, react.architecture.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). Each
 * lesson only uses ideas from its own topic and its prerequisites; `npm test`
 * checks this, and runs every trace and code lab.
 *
 * Prerequisite chains worth knowing while editing:
 * - state-management: context + server-vs-local-state. Spread (js.copying) is
 *   not in the chain, so "spread" is a new word. Rendering words such as
 *   "Strict Mode" and refs are not in the chain. `switch` is taught here:
 *   no lesson before it does.
 * - react-query: server-vs-local-state only. No context, so the provider is
 *   described in plain words. "cache" is a new word (web.caching is not in the
 *   chain), and so is "new", because classes are not taught.
 * - lazy-loading: components + routing only. No props, state, hooks,
 *   promises, error handling or closures: the lab is a plain object model, and
 *   "promise", "lazy loading", "build tool" and "error boundary" are new words.
 * - performance: reconciliation + refs. No effects, timers, callbacks (as a
 *   word), context or caching words. "memoise" is a new word.
 * - architecture: composition + state-management + performance. React Query,
 *   lazy and error boundaries are NOT in the chain, so they are new words.
 */

/* ================================================================== */
/* react.state-management                                               */
/* ================================================================== */

/** For the checks of tiny-query-cache: invalidate(prefix) marks exactly these keys, and counts them. */
const MARKED = 'const marks = (keys, prefix, want) => { const c = keys.map((key) => ({ key: key, invalidated: false })); const n = invalidate(c, prefix); const got = c.filter((e) => e.invalidated).map((e) => e.key); must(show(got) === show(want), "For " + show(prefix) + ", it marked " + show(got) + "."); must(n === want.length, "It marked the right entries, but gave back " + show(n) + "."); }; ';

const stateManagement: Lesson = {
  estimatedMinutes: 60,
  objectives: [
    { id: 'o1', text: 'Decide where a piece of state should live: in one component, a shared parent, context, a store or a server-data tool.' },
    { id: 'o2', text: 'Write a reducer that handles each action by returning a new state, without changing the old one.' },
    { id: 'o3', text: 'Explain what an external store adds, and when an app does not need one.' },
    { id: 'o4', text: 'Spot state that was made global "just in case", and move it closer to where it is used.' },
  ],
  newTerms: [
    { term: 'colocate', plain: 'To keep state inside the component that uses it, as close as possible to where it is shown.' },
    { term: 'lift state up', plain: 'To move state out of two sibling components into their closest shared parent. The parent passes it down as props.' },
    { term: 'reducer', plain: 'A function that takes the current state and an action, and returns the next state. It must not change the state it was given.' },
    { term: 'action', plain: 'A plain object that describes what happened, such as `{ type: "added", text: "Milk" }`. Its type says which kind of change it is.' },
    { term: 'dispatch', plain: 'The function that useReducer gives you. You call it with an action, and React runs your reducer to work out the new state.' },
    { term: 'spread', plain: 'The three dots `...` copy the items of an array, or the fields of an object, into a new one: `[...todos, newTodo]`.', concept: 'copying' },
    { term: 'store', plain: 'One shared home for state that lives outside all your components. Components read the parts they need from it.' },
    { term: 'subscribe', plain: 'To ask to be told whenever something changes. A component that subscribes to a store renders again when its part changes.' },
    { term: 'global state', plain: 'State that every component in the app can read and change.' },
    { term: 'switch', plain: 'A way to compare one value with several fixed values. Each `case` names one value, and the code to run for it.', concept: 'switch' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Where do you keep things at home?',
      intro: 'A tidy home has a place for everything. Your own notebook sits in your desk drawer. Things the whole family needs go where everyone can see them. State in an app works the same way.',
      pairs: [
        { icon: '🗄️', everyday: 'Your notebook in your own desk drawer', idea: 'State kept in the one component that uses it: you [[colocate]] it' },
        { icon: '📅', everyday: 'The family calendar on the fridge', idea: 'State that two components share, [[lift state up|lifted up]] to their closest shared parent' },
        { icon: '📻', everyday: 'The house radio that every room can hear', idea: 'Context: a value that many distant components need, such as the theme' },
        { icon: '📒', everyday: 'A household book where every change is written down as a line: "bought milk"', idea: 'A [[reducer]] that works out the new state from each [[action]]' },
        { icon: '🏦', everyday: 'Your bank account, which the bank keeps for you', idea: 'Server data: the server owns it, and you only hold a copy' },
      ],
      limits: 'At home you can walk into any room and grab anything. In React, data only flows down. It reaches a component through props from its parent, or from a context or store that it reads.',
    },
    {
      kind: 'text',
      heading: 'Where should state live?',
      body: 'As an app grows, every piece of state needs a home. One rule answers most questions: keep state **as low as possible, and as high as necessary**.\n\n"Low" means close to where it is used. Then only that part of the screen renders again when it changes. You can also read the component on its own and understand it.\n\n"High" means far enough up that every component that needs it can reach it. Data flows down, so the state must sit above everyone who reads it.',
    },
    {
      kind: 'steps',
      heading: 'Five homes for state, from lowest to highest',
      steps: [
        { title: 'In the component itself', detail: 'Only one component uses it, such as whether a menu is open. Keep it right there with useState.' },
        { title: 'In the closest shared parent', detail: 'Two siblings need the same value. Lift it up to their closest shared parent, and pass it down as props. Pass the set function down too, so a child can change it.' },
        { title: 'In context', detail: 'Many components far apart need a value that rarely changes, such as the theme, the language or the signed-in user.' },
        { title: 'In a reducer or a store', detail: 'Complex state that changes in many different ways, often used by many screens. A shopping basket, or the document in an editor.' },
        { title: 'Not in your own state at all: server data', detail: 'A list of notes belongs to the server. It needs loading, error and refresh handling. A later lesson shows a library built for exactly that.' },
      ],
    },
    {
      kind: 'code',
      heading: 'Lifting state up',
      language: 'jsx',
      code: `// Both children need the search text, so their parent owns it.
function NotesPage() {
  const [query, setQuery] = useState('');
  return (
    <>
      <SearchBox query={query} onQueryChange={setQuery} />
      <NoteList query={query} />
    </>
  );
}`,
      caption: 'SearchBox shows the text and changes it. NoteList uses it to filter. Neither keeps its own copy, so they can never disagree.',
    },
    {
      kind: 'text',
      heading: 'One function for every change: reducers',
      body: 'Some state changes in many ways. A to-do list can have items added, ticked off and deleted. With useState, those updates end up scattered across many click handlers. It gets hard to see every way the list can change.\n\nA [[reducer]] puts all of them in one function. It takes two things: the current state, and an [[action]] that says what happened. It gives back the next state.\n\nThe action is a plain object. Its `type` names the kind of change, and it carries the data for it: `{ type: "added", text: "Eggs" }`.\n\nA reducer must be a pure function. It must never change the state it was given. Instead it builds a new array or object, often with [[spread]] `...`, `map` or `filter`.',
    },
    {
      kind: 'trace',
      heading: 'Watch a reducer work',
      intro: 'This is plain JavaScript, with no React at all. A reducer is just a function, so you can call it yourself and look at what comes back.',
      code: `function reducer(todos, action) {
  if (action.type === 'added') {
    return [...todos, action.text];
  }
  if (action.type === 'deleted') {
    return todos.filter((t) => t !== action.text);
  }
  throw new Error('Unknown action: ' + action.type);
}
const start = ['Milk'];
const afterAdd = reducer(start, { type: 'added', text: 'Eggs' });
console.log(afterAdd);
console.log(start);
const afterDelete = reducer(afterAdd, { type: 'deleted', text: 'Milk' });
console.log(afterDelete);
reducer(afterDelete, { type: 'adde', text: 'Tea' });`,
      steps: [
        { line: 10, say: 'The list starts with one to-do.', vars: { start: '[ "Milk" ]' } },
        { line: 11, say: 'Call the reducer with the current list and an "added" action.', vars: { start: '[ "Milk" ]' } },
        { line: 2, say: 'The action type is "added", so this branch runs.', vars: { todos: '[ "Milk" ]', action: '{ type: "added", text: "Eggs" }' } },
        { line: 3, say: 'It builds a NEW array: every old item, then "Eggs". The old array is left alone.', vars: { todos: '[ "Milk" ]', action: '{ type: "added", text: "Eggs" }' } },
        { line: 12, say: '`afterAdd` holds the new list.', vars: { start: '[ "Milk" ]', afterAdd: '[ "Milk", "Eggs" ]' }, out: '[ "Milk", "Eggs" ]' },
        { line: 13, say: '`start` has not changed. Old and new are different arrays, so React can see that something changed.', vars: { start: '[ "Milk" ]', afterAdd: '[ "Milk", "Eggs" ]' }, out: '[ "Milk" ]' },
        { line: 14, say: 'Now a "deleted" action for "Milk".', vars: { start: '[ "Milk" ]', afterAdd: '[ "Milk", "Eggs" ]' } },
        { line: 6, say: '`filter` makes another new array, without "Milk".', vars: { todos: '[ "Milk", "Eggs" ]', action: '{ type: "deleted", text: "Milk" }' } },
        { line: 15, say: 'The result has only "Eggs".', vars: { start: '[ "Milk" ]', afterAdd: '[ "Milk", "Eggs" ]', afterDelete: '[ "Eggs" ]' }, out: '[ "Eggs" ]' },
        { line: 16, say: 'A typo: "adde" matches no branch.', vars: { start: '[ "Milk" ]', afterAdd: '[ "Milk", "Eggs" ]', afterDelete: '[ "Eggs" ]' } },
        { line: 8, say: 'The reducer stops with an error. The typo shows up at once, instead of a click quietly doing nothing.', out: 'Error: Unknown action: adde' },
      ],
    },
    {
      kind: 'text',
      heading: 'Many ifs on one value: switch',
      body: 'The reducer above asks the same question again and again: is `action.type` this? Or is it that? With ten kinds of change, that is ten ifs on the same value.\n\nJavaScript has a form for exactly this: [[switch]]. You name the value once, at the top. Then you list what it can be. Most reducers that you meet are written in this way.',
    },
    {
      kind: 'code',
      heading: 'The long way, then the same with switch',
      language: 'js',
      code: `// The long way: if and else
function price(size) {
  if (size === "small") {
    return 2;
  } else if (size === "large") {
    return 4;
  } else {
    return 3;
  }
}

// The same with switch
function price2(size) {
  switch (size) {        // the value to compare
    case "small":        // is it "small"?
      return 2;
    case "large":        // is it "large"?
      return 4;
    default:             // it was none of them
      return 3;
  }
}

console.log(price("large"), price2("large"));       // 4 4
console.log(price("medium"), price2("medium"));     // 3 3`,
      caption: 'Each `case` compares like ===, and ends with a colon. `default` is the else of a switch. Both functions always give the same answer.',
    },
    {
      kind: 'text',
      heading: 'Leave the switch: return or break',
      body: 'JavaScript jumps to the `case` that fits and runs on from there. It does **not** stop by itself at the next case. You have to say where it ends.\n\n- `return` leaves the whole function, and the switch with it. In a reducer, every case ends like this.\n- `break` leaves only the switch. The program carries on after the closing curly brace.',
    },
    {
      kind: 'trace',
      heading: 'With break, and without it',
      intro: 'The first two cases end with `break`. In the third one, somebody forgot it. Watch what happens to the evening and to the night.',
      code: `function drink(time) {
  let text = "";
  switch (time) {
    case "morning":
      text = "coffee";
      break;
    case "evening":
      text = "tea";
      break;
    case "night":
      text = "warm milk";
    default:
      text = "water";
  }
  return text;
}
console.log(drink("evening"));
console.log(drink("night"));`,
      steps: [
        { line: 17, say: 'Call drink with "evening".', vars: {} },
        { line: 3, say: 'The switch looks for the case that fits "evening". It passes "morning" by.', vars: { time: '"evening"', text: '""' } },
        { line: 8, say: 'This case fits, so its code runs.', vars: { time: '"evening"', text: '"tea"' } },
        { line: 9, say: 'break leaves the switch.', vars: { time: '"evening"', text: '"tea"' } },
        { line: 15, say: 'The function carries on after the switch, and gives back "tea".', vars: { time: '"evening"', text: '"tea"' } },
        { line: 17, say: 'That is the answer we wanted.', vars: {}, out: 'tea' },
        { line: 18, say: 'Now call drink with "night".', vars: {} },
        { line: 11, say: 'The case "night" fits. But no break follows.', vars: { time: '"night"', text: '"warm milk"' } },
        { line: 13, say: 'So JavaScript runs straight on, into the code of default. The milk is replaced.', vars: { time: '"night"', text: '"water"' } },
        { line: 18, say: 'The wrong drink, and no error message. Check that every case ends with break or return.', vars: {}, out: 'water' },
      ],
    },
    {
      kind: 'code',
      heading: 'Change one item of a list',
      language: 'js',
      code: `const todos = [
  { id: 1, text: "Milk", done: false },
  { id: 2, text: "Eggs", done: false },
];

// The long way: give back a changed copy for number 2, and the rest as they are
const longWay = todos.map((t) => {
  if (t.id === 2) {
    return { ...t, done: !t.done };
  }
  return t;
});

// The short way: condition ? this : that
const shortWay = todos.map((t) => (t.id === 2 ? { ...t, done: !t.done } : t));

console.log(longWay[1].done, shortWay[1].done);   // true true
console.log(todos[1].done);                       // false: the old one is unchanged`,
      caption: '`{ ...t, done: !t.done }` copies one to-do and flips `done`. The `!` turns false into true, and true into false.',
    },
    {
      kind: 'code',
      heading: 'A reducer for a to-do list',
      language: 'js',
      code: `function todosReducer(todos, action) {
  switch (action.type) {
    case 'added':
      return [...todos, { id: action.id, text: action.text, done: false }];
    case 'toggled':
      return todos.map((t) => (t.id === action.id ? { ...t, done: !t.done } : t));
    case 'deleted':
      return todos.filter((t) => t.id !== action.id);
    default:
      throw new Error('Unknown action: ' + action.type);
  }
}`,
      caption: 'Now you can read all of it. Each case returns a new array. "Toggled" means switched from on to off, or back. An unknown action type is a bug, so the reducer stops with an error at once.',
    },
    {
      kind: 'code',
      heading: 'Using it in a component',
      language: 'jsx',
      code: `import { useReducer } from "react";

function TodoApp() {
  // the reducer, and the state to start with: an empty list
  const [todos, dispatch] = useReducer(todosReducer, []);

  function handleAdd() {
    dispatch({ type: 'added', id: crypto.randomUUID(), text: 'Milk' });
  }

  return <button onClick={handleAdd}>Add milk ({todos.length} so far)</button>;
}`,
      caption: '`useReducer` gives back the current state and a [[dispatch]] function. When you call dispatch with an action, React runs your reducer, keeps the result and renders again. `crypto.randomUUID()` is a browser tool that makes a new id each time.',
    },
    {
      kind: 'text',
      heading: 'Stores: shared state outside the tree',
      body: 'Context works well for values that rarely change. But when a context value changes, every component that reads it renders again. For big state that changes often, that can be a lot of work.\n\nAn external [[store]] keeps state in one place, outside all your components. Each component [[subscribe|subscribes]] to just the part it needs. It renders again only when that part changes.\n\nTwo popular libraries:\n\n- **Redux Toolkit**: one store for the whole app. Every change is an action handled by reducers, the idea you just learned. Its browser tools can list every action that ever ran. It has more rules and more code to write.\n- **Zustand**: a small library with less ceremony. A store is a hook you create, and each component picks the part it wants.\n\nNeither one is "the right one". A library is one more thing every teammate must learn, and many apps need neither.',
    },
    {
      kind: 'code',
      heading: 'A small Zustand store',
      language: 'jsx',
      code: `import { create } from 'zustand';

// One store, outside every component.
const useBasket = create((set) => ({
  items: [],
  add: (item) => set((state) => ({ items: [...state.items, item] })),
}));

function BasketCount() {
  // Subscribes to one small part: it renders again only when the count changes.
  const count = useBasket((state) => state.items.length);
  return <span>{count} items</span>;
}`,
      caption: 'Any component can call `useBasket` to read from the store. The function you pass it picks the part that component needs. In `=> ({ ... })`, the round brackets say that the curly braces make an object, not the body of a function.',
    },
    {
      kind: 'text',
      heading: 'Server data does not belong in your store',
      body: 'It is tempting to fetch the notes once and put them in a global store. But the notes belong to the server. Your copy goes out of date, and you must handle loading, errors and refreshing yourself.\n\nKeep server data in a tool made for it. A later lesson shows one. Use reducers and stores for state that really belongs to the browser.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Do not make state global "just in case"',
      body: '[[global state|Global state]] feels handy, because everything can reach everything. But any component can change it, so a bug can come from anywhere. More components render when it changes. And a component that reads global state is hard to reuse somewhere else.\n\nStart with state in the component that uses it. Move it up only when a second component really needs it.',
    },
    {
      kind: 'summary',
      points: [
        'Keep state as low as possible and as high as necessary: in one component, then a shared parent, then context or a store.',
        'Lift state up when siblings need the same value. The parent owns it and passes it down as props.',
        'A reducer takes the state and an action, and returns a new state. It never changes the old one.',
        'A switch compares one value with several cases. End each case with return or break, and use default for everything else.',
        'A store lets each component subscribe to just the part it needs. Many apps do not need one, and server data has its own tools.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Putting every piece of state in a global store from day one.', why: 'Any component can change it, so bugs are hard to trace. More of the app renders on every change.', fix: 'Keep state local. Lift it up, or move it to context or a store, only when another component needs it.' },
    { mistake: 'Changing the old state inside a reducer, such as `todos.push(item); return todos;`.', why: 'React compares the old and new state with `Object.is`. It is the same array, so React may skip the update and the screen stays old.', fix: 'Return a new array or object, with `[...todos, item]`, `map` or `filter`.' },
    { mistake: 'Forgetting `break` or `return` at the end of a case.', why: 'JavaScript runs on into the next case, and its code replaces your result. No error appears.', fix: 'End every case with return, as reducers do, or with break.' },
    { mistake: 'Giving two sibling components their own copy of the same value.', why: 'Each copy changes on its own, so the two parts of the screen disagree.', fix: 'Lift the state up to their closest shared parent, and pass it down as props.' },
  ],
  realWorld: [
    'A shop keeps "is the menu open" inside the menu, the basket in a store, and the product list in a server-data tool.',
    'Editors and drawing apps often use reducers. Every change is an action, so keeping a list of past states for Undo is straightforward.',
    'With the Redux browser tools, developers can step back through every action to find the one that broke the state.',
  ],
  activities: [
    {
      kind: 'match',
      id: 'state-homes',
      title: 'A Home for Every Value',
      brief: 'Drop each piece of state onto the place where it should live.',
      difficulty: 2,
      xp: 90,
      hints: [
        'Ask first: how many components need it? One, a few nearby ones, or many far apart?',
        'Ask next: who owns it, the browser or the server?',
      ],
      targets: [
        { id: 'local', label: 'The component itself', detail: 'Only one component uses it' },
        { id: 'parent', label: 'The closest shared parent', detail: 'A few nearby components share it' },
        { id: 'context', label: 'Context', detail: 'Many distant components; it rarely changes' },
        { id: 'store', label: 'A reducer or a store', detail: 'Complex, and changes in many ways' },
        { id: 'server', label: 'A server-data tool', detail: 'The server owns it' },
      ],
      cards: [
        { id: 'c1', label: 'Whether one dropdown menu is open', targetId: 'local', wrongFeedback: 'Nothing else needs it. Keep it in the dropdown.' },
        { id: 'c2', label: 'Whether a tooltip is showing', targetId: 'local', wrongFeedback: 'Only the tooltip cares. Keep it there.' },
        { id: 'c3', label: 'The text typed in a search box, which the results list next to it also uses', targetId: 'parent', wrongFeedback: 'Two siblings need it: the box and the list. Their shared parent should own it.' },
        { id: 'c4', label: 'The colour theme, read by most components', targetId: 'context', wrongFeedback: 'Many components far apart read it, and it rarely changes.' },
        { id: 'c5', label: 'The language the app is shown in', targetId: 'context', wrongFeedback: 'Almost every component shows text in it, and it rarely changes.' },
        { id: 'c6', label: 'The shapes in a drawing app, changed by moving, resizing, grouping and Undo', targetId: 'store', wrongFeedback: 'Many kinds of change to one big piece of state: a reducer keeps them all in one place.' },
        { id: 'c7', label: 'The list of notes saved on the server', targetId: 'server', wrongFeedback: 'The server owns it, and your copy can go out of date.' },
      ],
    },
    {
      kind: 'code',
      id: 'switch-warmup',
      title: 'Warm-Up: Switch and Return',
      brief: 'Three small jobs: repair a switch, write your first tiny reducer, and add to a list without changing it.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: after the first case, JavaScript runs on into the next one. Put `break;` on its own line after `text = "Stop";`.',
        'Job 2: start with `switch (action.type) {`. Then `case "added": return count + 1;`, and the same way for "reset".',
        'The end of job 2: `default: throw new Error("Unknown action: " + action.type);`, and then the closing curly brace.',
        'Job 3: three dots, then the new item: `return [...list, item];`.',
      ],
      starterCode: `// 1. Repair this one. "red" should give "Stop", but it gives "Go".
function lightText(colour) {
  let text = "";
  switch (colour) {
    case "red":
      text = "Stop";
    case "green":
      text = "Go";
      break;
    default:
      text = "Wait";
  }
  return text;
}

// 2. Write a reducer for a counter, with a switch on action.type:
//    "added" gives back count + 1, and "reset" gives back 0.
//    Anything else: throw new Error("Unknown action: " + action.type)
function countReducer(count, action) {

}

// 3. Give back a NEW array: every item of list, then item at the end.
function withItem(list, item) {

}

console.log(lightText("red"), lightText("green"), lightText("yellow"));

let count = 0;
count = countReducer(count, { type: "added" });
count = countReducer(count, { type: "added" });
console.log("After two clicks:", count);

const list = ["Milk"];
console.log(withItem(list, "Eggs"), "from", list);
`,
      tests: [
        reactCheck('t1', 'lightText is right for red, green and yellow', 'gave(lightText("red"), "Stop", "For \\"red\\", it"); gave(lightText("green"), "Go", "For \\"green\\", it"); gave(lightText("yellow"), "Wait", "For \\"yellow\\", it");'),
        reactCheck('t2', 'countReducer adds 1, or goes back to 0', 'gave(countReducer(4, { type: "added" }), 5, "For 4 and \\"added\\", it"); gave(countReducer(4, { type: "reset" }), 0, "For 4 and \\"reset\\", it");'),
        reactCheck('t3', 'countReducer stops with an error for an unknown action', 'let stopped = ""; let result; try { result = countReducer(4, { type: "adde" }); } catch (error) { stopped = error.message; } must(stopped !== "", "For \\"adde\\", it did not stop. It gave back " + show(result) + "."); must(stopped === "Unknown action: adde", "The message of the error is: " + stopped);'),
        reactCheck('t4', 'withItem gives back a new array, and leaves the old one alone', 'const old = ["Milk"]; const next = withItem(old, "Eggs"); must(old.length === 1, "The old array was changed: it is now " + show(old) + "."); gave(next, ["Milk", "Eggs"]);'),
      ],
      solution: `function lightText(colour) {
  let text = "";
  switch (colour) {
    case "red":
      text = "Stop";
      break;
    case "green":
      text = "Go";
      break;
    default:
      text = "Wait";
  }
  return text;
}

function countReducer(count, action) {
  switch (action.type) {
    case "added":
      return count + 1;
    case "reset":
      return 0;
    default:
      throw new Error("Unknown action: " + action.type);
  }
}

function withItem(list, item) {
  return [...list, item];
}

console.log(lightText("red"), lightText("green"), lightText("yellow"));

let count = 0;
count = countReducer(count, { type: "added" });
count = countReducer(count, { type: "added" });
console.log("After two clicks:", count);

const list = ["Milk"];
console.log(withItem(list, "Eggs"), "from", list);
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'todo-reducer',
      title: 'The To-Do Reducer',
      brief: 'Finish `todosReducer` so it handles "added", "toggled" and "deleted" by returning a new array, and stops with an error for any other action.',
      difficulty: 3,
      xp: 150,
      hints: [
        'For "added": `[...todos, newTodo]` makes a new array with every old to-do, then the new one.',
        'For "toggled": `map` gives back a new array. For the matching to-do return `{ ...t, done: !t.done }`. Return the others as they are.',
        'For "deleted": `filter` keeps every to-do whose id is NOT `action.id`.',
        'For anything else: `throw new Error("Unknown action: " + action.type);`',
      ],
      starterCode: `// A to-do looks like { id: 1, text: 'Milk', done: false }.
// The golden rule: never change \`todos\`, or any to-do inside it.
// Always return a NEW array.
// The curly braces after each case only group its lines. They are optional.

function todosReducer(todos, action) {
  switch (action.type) {
    case 'added': {
      // 1. Return a new array: every old to-do, then
      //    { id: action.id, text: action.text, done: false } at the end.
      todos.push({ id: action.id, text: action.text, done: false });
      return todos;
    }
    case 'toggled': {
      // 2. Return a new array where the to-do with id === action.id
      //    has done flipped. Leave the other to-dos as they are.
      return todos;
    }
    case 'deleted': {
      // 3. Return a new array without the to-do whose id === action.id.
      return todos;
    }
    default: {
      // 4. An unknown action type is a bug: throw an Error.
      return todos;
    }
  }
}

const one = todosReducer([], { type: 'added', id: 1, text: 'Milk' });
console.log(one);
console.log(todosReducer(one, { type: 'toggled', id: 1 }));
`,
      tests: [
        reactCheck('t1', '"added" puts the new to-do at the end, with done: false', 'gave(todosReducer([{ id: 1, text: "Milk", done: false }], { type: "added", id: 2, text: "Eggs" }), [{ id: 1, text: "Milk", done: false }, { id: 2, text: "Eggs", done: false }]);'),
        reactCheck('t2', '"added" gives back a new array and leaves the old one alone', 'const old = []; const r = todosReducer(old, { type: "added", id: 1, text: "Tea" }); must(old.length === 0, "The old array was changed: it is now " + show(old) + "."); must(r !== old, "It gave back the old array, not a new one."); gave(r, [{ id: 1, text: "Tea", done: false }]);'),
        reactCheck('t3', '"toggled" flips done for the matching to-do only', 'gave(todosReducer([{ id: 1, text: "A", done: false }, { id: 2, text: "B", done: false }], { type: "toggled", id: 2 }), [{ id: 1, text: "A", done: false }, { id: 2, text: "B", done: true }], "For id 2, it");'),
        reactCheck('t4', '"toggled" never changes the old array or the old to-do', 'const a = { id: 1, text: "A", done: false }; const old = [a]; const r = todosReducer(old, { type: "toggled", id: 1 }); must(a.done === false, "The old to-do was changed: its done is now true."); must(r !== old, "It gave back the old array, not a new one."); gave(r, [{ id: 1, text: "A", done: true }]);'),
        reactCheck('t5', 'Toggling twice turns it back off', 'const once = todosReducer([{ id: 7, text: "A", done: false }], { type: "toggled", id: 7 }); gave(once, [{ id: 7, text: "A", done: true }], "The first time, it"); gave(todosReducer(once, { type: "toggled", id: 7 }), [{ id: 7, text: "A", done: false }], "The second time, it");'),
        reactCheck('t6', '"deleted" removes only the matching to-do', 'gave(todosReducer([{ id: 1, text: "A", done: false }, { id: 2, text: "B", done: false }], { type: "deleted", id: 1 }), [{ id: 2, text: "B", done: false }], "For id 1, it");'),
        reactCheck('t7', '"deleted" leaves the old array alone', 'const old = [{ id: 1, text: "A", done: false }]; const r = todosReducer(old, { type: "deleted", id: 1 }); must(old.length === 1, "The old array was changed: it is now " + show(old) + "."); must(r !== old, "It gave back the old array, not a new one."); gave(r, []);'),
        reactCheck('t8', 'An unknown action type stops with an Error', 'let stopped = null; let r; try { r = todosReducer([], { type: "renamed" }); } catch (error) { stopped = error; } must(stopped !== null, "For \\"renamed\\", it did not stop. It gave back " + show(r) + "."); must(stopped instanceof Error, "It stopped with " + show(stopped) + ", which is not an Error.");'),
      ],
      solution: `function todosReducer(todos, action) {
  switch (action.type) {
    case 'added': {
      return [...todos, { id: action.id, text: action.text, done: false }];
    }
    case 'toggled': {
      return todos.map((t) => (t.id === action.id ? { ...t, done: !t.done } : t));
    }
    case 'deleted': {
      return todos.filter((t) => t.id !== action.id);
    }
    default: {
      throw new Error('Unknown action: ' + action.type);
    }
  }
}

const one = todosReducer([], { type: 'added', id: 1, text: 'Milk' });
console.log(one);
console.log(todosReducer(one, { type: 'toggled', id: 1 }));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'state-check',
      title: 'Where Does It Live?',
      brief: 'Decide where state belongs, and read a few reducers.',
      difficulty: 2,
      xp: 100,
      passThreshold: 0.8,
      hints: ['As low as possible, as high as necessary.', 'A reducer must return a new value. It must never change the old one.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'Only the Dropdown component uses `isOpen`. A teammate wants to move it into a global store, "in case something needs it later". What do you suggest?',
          options: [
            { id: 'a', text: 'Keep it in Dropdown with useState. Move it only when another component needs it.' },
            { id: 'b', text: 'Move it to the store now, to be safe.', feedback: 'Global state can be changed from anywhere, and more of the app renders when it changes. Nothing needs it yet.' },
            { id: 'c', text: 'Put it in context.', feedback: 'Context is for values that many distant components read. Only one component uses this.' },
          ],
          correct: ['a'],
          explanation: 'Keep state as low as possible. Moving it up later, when a second component needs it, is a small change.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'SearchBox and ResultList are siblings. Each keeps its own `query` state, and they keep disagreeing. What is the fix?',
          options: [
            { id: 'a', text: 'Lift `query` up to their closest shared parent, and pass it down as props.' },
            { id: 'b', text: 'Copy the value from one to the other every time it changes.', feedback: 'Two copies that must be kept in step will drift apart. Keep one copy.' },
            { id: 'c', text: 'Make `query` an ordinary variable outside React.', feedback: 'React does not know when an outside variable changes, so it would not render again.' },
          ],
          correct: ['a'],
          explanation: 'When siblings need the same value, their closest shared parent owns it. Both children get it as props, so there is only one copy.',
        },
        {
          id: 'q3', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: `function reducer(count, action) {
  switch (action.type) {
    case 'added':
      return count + action.amount;
    case 'reset':
      return 0;
    default:
      throw new Error('Unknown action: ' + action.type);
  }
}
let count = 0;
count = reducer(count, { type: 'added', amount: 2 });
count = reducer(count, { type: 'added', amount: 3 });
console.log(count);
count = reducer(count, { type: 'reset' });
console.log(count);`,
          accept: ['5 0', '5, 0'],
          explanation: 'Two "added" actions give 0 + 2 + 3 = 5. Then "reset" returns 0. The reducer only works out the next value; the code keeps it in `count`.',
        },
        {
          id: 'q4', type: 'choice', style: 'code-reading',
          prompt: 'This reducer has a bug. The new to-do is in the array, but the screen does not update. Why?',
          code: `function reducer(todos, action) {
  if (action.type === 'added') {
    todos.push(action.text);
    return todos;
  }
  throw new Error('Unknown action: ' + action.type);
}`,
          options: [
            { id: 'a', text: 'It changes the old array and returns that same array, so React sees no change.' },
            { id: 'b', text: '`push` cannot add text to an array.', feedback: '`push` works with any value. The problem is which array it changes.' },
            { id: 'c', text: 'Reducers must not use if.', feedback: 'if and switch are both fine. The problem is changing the old array.' },
          ],
          correct: ['a'],
          explanation: 'React compares the old and new state with `Object.is`. The same array means "nothing changed". Return a new array: `[...todos, action.text]`.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept',
          prompt: 'What does an external store such as Zustand or Redux Toolkit add?',
          options: [
            { id: 'a', text: 'One shared home for state, outside the components. Each component subscribes to the part it needs.' },
            { id: 'b', text: 'It makes every app faster.', feedback: 'It can save renders for big shared state. It also adds code, and something new to learn.' },
            { id: 'c', text: 'It removes the need for useState.', feedback: 'State that one component uses still belongs in that component.' },
            { id: 'd', text: 'It fetches data from the server for you.', feedback: 'Stores hold state the browser owns. Server data is better kept in a tool made for it.' },
          ],
          correct: ['a'],
          explanation: 'A store lives outside the component tree. Components subscribe to a part of it, and render again only when that part changes.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'Your app shows a list of notes that is saved on the server. Where should that list live?',
          options: [
            { id: 'a', text: 'In a tool built for server data, which handles loading, errors and refreshing.' },
            { id: 'b', text: 'In a global store, fetched once when the app starts.', feedback: 'That copy goes out of date, and you must write all the loading and refreshing yourself.' },
            { id: 'c', text: 'In a reducer inside the App component.', feedback: 'A reducer is for state the browser owns. This list belongs to the server.' },
          ],
          correct: ['a'],
          explanation: 'Server data is only a borrowed copy. A server-data tool keeps that copy fresh for you. A later lesson shows one.',
        },
      ],
    },
  ],
  masteryRequires: ['todo-reducer', 'state-check'],
};

/* ================================================================== */
/* react.react-query                                                    */
/* ================================================================== */

const reactQuery: Lesson = {
  estimatedMinutes: 55,
  objectives: [
    { id: 'o1', text: 'Read a `useQuery` call and say what its query key and its query function do.' },
    { id: 'o2', text: 'Predict when TanStack Query shows data from its cache, fetches it again, or removes it.' },
    { id: 'o3', text: 'Refresh the right data after a change with `invalidateQueries`.' },
    { id: 'o4', text: 'Fix two classic bugs: a query key that leaves out a value, and query data copied into useState.' },
  ],
  newTerms: [
    { term: 'TanStack Query', plain: 'A library that fetches server data for your components, keeps it in a cache and refreshes it when it may be out of date. Many people still call it React Query, its old name.' },
    { term: 'cache', plain: 'A store of copies kept close by. The next time you need the same thing, it is there at once.', concept: 'caching' },
    { term: 'query', plain: 'One piece of server data that TanStack Query looks after, such as "note 42" or "all notes".' },
    { term: 'query key', plain: 'An array that names a query, such as `["notes", 42]`. The same key always means the same cache entry.' },
    { term: 'query function', plain: 'The async function that really fetches the data. TanStack Query decides when to call it.' },
    { term: 'stale', plain: 'Data that may be out of date. Stale data is still shown, but it is fetched again when a good moment comes.' },
    { term: 'deduplication', plain: 'Noticing that several components want the same data at the same time, and sending only one request for all of them.' },
    { term: 'mutation', plain: 'A change you send to the server, such as adding, editing or deleting a note.' },
    { term: 'invalidate', plain: 'To mark data in the cache as stale on purpose, so it is fetched again.' },
    { term: 'optimistic update', plain: 'Showing a change on screen before the server confirms it, and undoing it if the server says no.' },
    { term: 'new', plain: '`new QueryClient()` makes a fresh object of a kind that a library or the browser provides.', concept: 'classes' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A library reading room',
      intro: 'Picture a reading room with a shelf of popular books. Readers take a copy straight from the shelf. A librarian keeps the shelf up to date.',
      pairs: [
        { icon: '📚', everyday: 'The shelf in the reading room', idea: 'The [[cache]]: copies of server data that every component can use' },
        { icon: '🏷️', everyday: 'The label on each shelf slot, such as "Notes, 42"', idea: 'The [[query key]] that names each piece of data' },
        { icon: '🙋', everyday: 'The librarian who fetches a book from the store room', idea: 'The [[query function]] that fetches from the server' },
        { icon: '📖', everyday: 'You start reading the shelf copy while the librarian checks for a newer edition', idea: '[[stale]] data is shown at once, and fetched again in the background' },
        { icon: '📤', everyday: 'Books nobody has opened for a while go back to the store room', idea: 'Data that no component uses is removed after a few minutes' },
      ],
      limits: 'A real shelf stays full overnight. The cache lives in the memory of one open page, so reloading the page empties it. And the librarian does not check all day long. TanStack Query only fetches again at certain moments, which you will meet below.',
    },
    {
      kind: 'text',
      heading: 'Why a library for server data?',
      body: 'You have seen what server data needs. It needs loading and error states, and refreshing when it may be out of date. Two components that ask for the same thing should share one answer. After a change, the old copies must be refreshed.\n\nYou can build all of that yourself with useState and useEffect. But you would write it again for every screen, and race conditions are easy to miss.\n\n[[TanStack Query]] does that work for you. You tell it two things: a name for the data, and how to fetch it.',
    },
    {
      kind: 'code',
      heading: 'Reading a note with useQuery',
      language: 'jsx',
      code: `import { useQuery } from '@tanstack/react-query';

function Note({ id }) {
  const { data, isPending, isError, error } = useQuery({
    queryKey: ['notes', id],
    queryFn: async () => {
      const response = await fetch('/notes/' + id);
      if (!response.ok) throw new Error('Could not load note ' + id);
      return response.json();
    },
  });

  if (isPending) return <p>Loading…</p>;
  if (isError) return <p>Something went wrong: {error.message}</p>;
  return <h1>{data.title}</h1>;
}`,
      caption: 'The [[query key]] names the data. The [[query function]] fetches it, and must throw when the response is not ok, because `fetch` does not do that by itself.',
    },
    {
      kind: 'steps',
      heading: 'The call, piece by piece',
      steps: [
        { title: '`useQuery({ ... })`', detail: 'A hook, so it stands at the top of your component. It takes one object with your wishes in it.' },
        { title: '`queryKey: [\'notes\', id]`', detail: 'The name of this piece of data. For note 42, it is `["notes", 42]`.' },
        { title: '`queryFn: async () => { ... }`', detail: 'How to fetch it. You do not call this function. TanStack Query calls it when it needs the data.' },
        { title: '`const { data, isPending, ... } =`', detail: 'The hook gives back one object. Here you take out the parts you need, as you do with props.' },
      ],
    },
    {
      kind: 'text',
      heading: 'What useQuery gives back',
      body: '- `data`: the data, once it has arrived.\n- `isPending`: true while there is no data yet, such as on the very first load.\n- `isError` and `error`: true, and the error itself, when fetching failed.\n- `isFetching`: true whenever a fetch is running, even a quiet refresh in the background.\n\nSo there is no useState, no useEffect and no ignore flag in your component. The library keeps the state and deals with late answers.',
    },
    {
      kind: 'code',
      heading: 'Once per app: the query client',
      language: 'jsx',
      code: `import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient();   // holds the cache

root.render(
  <QueryClientProvider client={queryClient}>
    <App />
  </QueryClientProvider>
);`,
      caption: 'You write this once, in the file that starts the app. [[new]] makes the client, which holds the cache. The wrapper around App lets every component inside it use that one cache.',
    },
    {
      kind: 'text',
      heading: 'Query keys: a name for each piece of data',
      body: 'A [[query key]] is an array. Put in it every value that the query function uses, just like an effect lists its dependencies. `["notes", 42]` and `["notes", 7]` are two different entries.\n\nKeys are compared by what is inside them, not by which array they are. Two components that both write `["notes", 42]` share one cache entry.\n\nIf both ask at the same moment, only one request goes out. That is [[deduplication]].',
    },
    {
      kind: 'code',
      heading: 'Same key, different key',
      language: 'js',
      code: `const a = ['notes', 42];   // written in one component
const b = ['notes', 42];   // written in another component

console.log(a === b);      // false: two separate arrays

// So a cache compares the items, one place at a time
let same = a.length === b.length;
for (let i = 0; i < a.length; i++) {
  if (a[i] !== b[i]) {
    same = false;
  }
}
console.log(same);         // true: the same name, so the same entry`,
      caption: '`===` only asks whether it is the very same array. The cache looks inside instead. A key such as `["notes", 7]` differs in its second place, so it is another entry.',
    },
    {
      kind: 'sequence',
      heading: 'Two components, one request',
      intro: 'Watch two components on one screen ask for the same note. Then the reader switches to another browser tab, and comes back.',
      lanes: [
        { id: 'title', label: 'NoteTitle', icon: '🏷️', sub: 'a component' },
        { id: 'body', label: 'NoteBody', icon: '📄', sub: 'another component' },
        { id: 'cache', label: 'Query cache', icon: '📚', sub: 'in the browser' },
        { id: 'server', label: 'Server', icon: '🗄️', sub: 'owns the notes' },
      ],
      steps: [
        { from: 'title', to: 'cache', label: "useQuery ['notes', 42]", note: 'NoteTitle appears and asks for note 42. Nothing is stored under that key yet, so `isPending` is true.' },
        { from: 'cache', to: 'server', label: 'fetch note 42', note: 'TanStack Query calls the query function.' },
        { from: 'body', to: 'cache', label: "useQuery ['notes', 42]", note: 'NoteBody asks for the same key while the request is still running. No second request is sent: this is deduplication.', tone: 'good' },
        { from: 'server', to: 'cache', label: 'note 42', note: 'The answer is stored under `["notes", 42]`, with the time it arrived.' },
        { from: 'cache', to: 'title', label: 'data', note: 'NoteTitle gets the data and shows it.', tone: 'good' },
        { from: 'cache', to: 'body', label: 'data', note: 'NoteBody gets the very same data. One request served both.', tone: 'good' },
        { from: 'cache', label: 'Now stale', note: 'By default, data counts as stale as soon as it arrives. It is still shown. TanStack Query just knows it may be out of date.' },
        { from: 'cache', to: 'server', label: 'fetch note 42 again', note: 'The reader comes back to this tab. The data is stale, so a refresh starts in the background. The screen keeps showing the old note meanwhile.' },
        { from: 'server', to: 'cache', label: 'note 42 (edited)', note: 'Someone changed the title on another device. Both components render again with the new title.', tone: 'good' },
      ],
    },
    {
      kind: 'text',
      heading: 'Fresh, stale and removed',
      body: 'Two settings control how long data lives. Both are in milliseconds.\n\n- **staleTime**: how long data counts as fresh. The default is 0, so data is stale as soon as it arrives. Fresh data is used as it is, with no refresh.\n- **gcTime**: how long data that no component uses stays in the cache. The default is 5 minutes. After that, the entry is removed.\n\nStale data is still shown at once. TanStack Query then fetches it again in the background at three moments:\n\n- when a component that uses it appears;\n- when you come back to the window;\n- when the network returns.',
    },
    {
      kind: 'pipeline',
      heading: 'The life of one entry',
      intro: 'Follow the list of notes through a few minutes, with the default settings.',
      stages: [
        { name: 'First visit', detail: 'You open the notes page. The cache has no entry for the notes, so you see "Loading…" while the request runs.', view: 'cache:   nothing\nscreen:  Loading…\nrequest: running' },
        { name: 'The data arrives', detail: 'The notes are stored and shown. staleTime is 0, so they count as stale right away. Nothing else happens for now.', view: 'cache:   3 notes (stale)\nscreen:  3 notes\nrequest: none' },
        { name: 'You leave the page', detail: 'No component uses the notes now. The entry stays, and the 5 minutes of gcTime begin.', view: 'cache:   3 notes (not in use)\nscreen:  another page' },
        { name: 'Back after 2 minutes', detail: 'The old notes appear at once. They are stale, so a fresh copy is fetched in the background.', view: 'cache:   3 notes (stale)\nscreen:  3 notes\nrequest: running quietly' },
        { name: 'Away for 6 minutes', detail: 'You leave again, and nobody uses the notes for more than 5 minutes. The entry is removed.', view: 'cache:   nothing\nscreen:  another page' },
        { name: 'Back once more', detail: 'The story starts again, with "Loading…".', view: 'cache:   nothing\nscreen:  Loading…\nrequest: running' },
      ],
    },
    {
      kind: 'text',
      heading: 'When a fetch fails',
      body: 'Connections drop for a second all the time. So in the browser, a failed fetch is tried 3 more times, with a longer wait before each try.\n\nOnly when the last try fails does `isError` become true. That is why an error message can take several seconds to appear.',
    },
    {
      kind: 'code',
      heading: 'Changing the default',
      language: 'jsx',
      code: `useQuery({
  queryKey: ['notes'],
  queryFn: fetchNotes,
  staleTime: 60000, // fresh for one minute: no refresh before that
});`,
      caption: 'With staleTime set to one minute, a component that appears within that minute uses the notes in the cache and sends no request.',
    },
    {
      kind: 'text',
      heading: 'Changing data: mutations',
      body: 'Reading uses `useQuery`. Changing uses `useMutation`. A [[mutation]] sends a change, such as a new note, to the server.\n\nAfter it succeeds, the list in the cache is out of date. You tell TanStack Query so: you [[invalidate]] the queries that might have changed. Those that are on screen are fetched again at once.',
    },
    {
      kind: 'code',
      heading: 'Add a note, then refresh the list',
      language: 'jsx',
      code: `import { useMutation, useQueryClient } from '@tanstack/react-query';

function AddNote() {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: (text) => saveNote(text), // sends the note to the server
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
    },
  });

  return (
    <button disabled={mutation.isPending} onClick={() => mutation.mutate('Buy milk')}>
      Add note
    </button>
  );
}`,
      caption: '`["notes"]` matches every key that starts with "notes", such as `["notes"]` and `["notes", 42]`. One call refreshes the list and every single note.',
    },
    {
      kind: 'text',
      heading: 'Showing the change before the server answers',
      body: 'Waiting for the server can feel slow. An [[optimistic update]] shows the new note at once. If the server then says no, you put the old data back.\n\nTanStack Query supports this. The simplest way is to show `mutation.variables`, the note being saved, while `mutation.isPending` is true. Use it for changes that almost always succeed.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Never copy query data into useState',
      body: '`const [notes, setNotes] = useState(data);` looks harmless. But useState only uses its starting value on the first render. On a first load, `data` is still undefined on that render, and later answers never reach `notes`.\n\nEven when it seems to work, you now have two copies that drift apart. Use `data` straight from `useQuery`. To change server data, use a mutation.',
    },
    {
      kind: 'summary',
      points: [
        'useQuery takes a query key that names the data, and a query function that fetches it.',
        'Components that use the same key share one cache entry, and one request.',
        'Stale data is shown at once, then fetched again when a component appears, the window gets focus or the network returns.',
        'staleTime (default 0) says how long data stays fresh. gcTime (default 5 minutes) says how long unused data is kept.',
        'After a mutation, invalidate the matching queries, so the screen shows the new data.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Leaving a value out of the query key, such as `queryKey: ["note"]` with a query function that uses `id`.', why: 'Every note shares one cache entry. Opening note 7 can show note 42 from the cache.', fix: 'Put every value the query function uses in the key: `["notes", id]`.' },
    { mistake: 'Copying `data` into useState.', why: 'The copy is set once, and then never follows the cache. Two copies drift apart.', fix: 'Read `data` from useQuery on every render. Change it with a mutation.' },
    { mistake: 'Forgetting to invalidate after a mutation.', why: 'The server has the new note, but the list in the cache is still the old one.', fix: 'Call `queryClient.invalidateQueries` in `onSuccess`.' },
  ],
  realWorld: [
    'A mail or chat tab often refreshes by itself when you come back to it. That is a refresh on window focus.',
    'Shops set a long staleTime for product details that rarely change, and a short one for how many are in stock.',
    'A "like" button that turns red at once, before the server answers, is an optimistic update.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'query-warmup',
      title: 'Warm-Up: Keys and Answers',
      brief: 'Three small jobs: repair a query key, work out the age of an entry, and choose what the screen shows.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: the key needs every value that the fetch uses. Put id into the array: `return ["notes", id];`.',
        'Job 2: now minus the time of the last answer: `return now - entry.updatedAt;`.',
        'Job 3: two ifs. `if (query.isPending) { return "Loading"; }` comes first, then the same shape for isError.',
        'The message of an error is in `query.error.message`. After both ifs, `return query.data.title;`.',
      ],
      starterCode: `// 1. Repair this one. Every note gets the same key,
//    so note 7 would show the data of note 42.
function noteKey(id) {
  return ["notes"];
}

// 2. Give back how old the entry is, in milliseconds.
//    entry.updatedAt is the time when its data arrived.
function ageOf(entry, now) {

}

// 3. query is what useQuery gives back. Give back the text for the screen:
//    - isPending is true: "Loading"
//    - isError is true:   "Error: " and the message of query.error
//    - otherwise:         the title of query.data
function screenText(query) {

}

console.log(noteKey(42), noteKey(7));
console.log(ageOf({ data: "Milk", updatedAt: 1000 }, 4000));
console.log(screenText({ isPending: true, isError: false }));
console.log(screenText({ isPending: false, isError: false, data: { title: "Milk" } }));
`,
      tests: [
        reactCheck('t1', 'Every note has its own key', 'gave(noteKey(42), ["notes", 42], "For note 42, it"); gave(noteKey(7), ["notes", 7], "For note 7, it");'),
        givesBack('t2', 'ageOf({ data: "x", updatedAt: 500 }, 2000)', 1500, 'Data that arrived at 500 is 1500 ms old at time 2000'),
        reactCheck('t3', 'screenText fits the loading, the error and the success state', 'gave(screenText({ isPending: true, isError: false }), "Loading", "While the first load runs, it"); gave(screenText({ isPending: false, isError: true, error: new Error("No connection") }), "Error: No connection", "After a failed fetch, it"); gave(screenText({ isPending: false, isError: false, data: { title: "Eggs" } }), "Eggs", "With data, it");'),
      ],
      solution: `function noteKey(id) {
  return ["notes", id];
}

function ageOf(entry, now) {
  return now - entry.updatedAt;
}

function screenText(query) {
  if (query.isPending) {
    return "Loading";
  }
  if (query.isError) {
    return "Error: " + query.error.message;
  }
  return query.data.title;
}

console.log(noteKey(42), noteKey(7));
console.log(ageOf({ data: "Milk", updatedAt: 1000 }, 4000));
console.log(screenText({ isPending: true, isError: false }));
console.log(screenText({ isPending: false, isError: false, data: { title: "Milk" } }));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'tiny-query-cache',
      title: 'A Tiny Query Cache',
      brief: 'Build two parts of a small model of the TanStack Query cache: `status`, which says whether an entry is fresh, stale or missing, and `invalidate`, which marks entries by key prefix.',
      difficulty: 3,
      xp: 150,
      hints: [
        'In `status`, check the cases in order: no entry, then invalidated, then age. The age of an entry is `now - entry.updatedAt`.',
        'Stale means the age is staleTime or more. So with staleTime 0, every entry is stale at once.',
        'A key starts with a prefix when the key is at least as long, and `key[i] === prefix[i]` for every index of the prefix.',
        'Write a helper `startsWith(key, prefix)` and use it in `invalidate` instead of `sameKey`.',
      ],
      starterCode: `// A small model of the TanStack Query cache, in plain JavaScript.
// An entry looks like:
//   { key: ['notes', 42], data: { title: 'Milk' }, updatedAt: 1000, invalidated: false }
// Times are in milliseconds.

// Done for you: are two keys the same? Same length, same items, same order.
function sameKey(a, b) {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

// 1. status(entry, now, staleTime) returns:
//    'missing' when there is no entry (entry is undefined),
//    'stale'   when it was invalidated, OR it is staleTime old or older,
//    'fresh'   otherwise.
function status(entry, now, staleTime) {
  if (entry === undefined) return 'missing';
  return 'fresh';
}

// 2. invalidate(cache, prefix): mark every entry whose key STARTS WITH the
//    items of prefix as invalidated. Return how many entries it marked.
//    ['notes'] matches ['notes'] and ['notes', 42], but not ['users', 1].
function invalidate(cache, prefix) {
  let count = 0;
  for (const entry of cache) {
    if (sameKey(entry.key, prefix)) {
      entry.invalidated = true;
      count++;
    }
  }
  return count;
}

const cache = [
  { key: ['notes'], data: ['Milk', 'Eggs'], updatedAt: 1000, invalidated: false },
  { key: ['notes', 42], data: { title: 'Milk' }, updatedAt: 1000, invalidated: false },
  { key: ['users', 1], data: { name: 'Ada' }, updatedAt: 1000, invalidated: false },
];
console.log(status(cache[1], 1000, 0));   // should print stale
console.log(invalidate(cache, ['notes'])); // should print 2
`,
      tests: [
        givesBack('t1', 'status(undefined, 5000, 0)', 'missing', 'A missing entry is "missing"'),
        givesBack('t2', 'status({ key: ["a"], data: 1, updatedAt: 1000, invalidated: false }, 1000, 0)', 'stale', 'With staleTime 0, data is stale as soon as it arrives'),
        givesBack('t3', 'status({ key: ["a"], data: 1, updatedAt: 1000, invalidated: false }, 31000, 60000)', 'fresh', 'Data younger than staleTime is fresh'),
        givesBack('t4', 'status({ key: ["a"], data: 1, updatedAt: 1000, invalidated: false }, 61000, 60000)', 'stale', 'Data exactly staleTime old is stale'),
        givesBack('t5', 'status({ key: ["a"], data: 1, updatedAt: 1000, invalidated: true }, 2000, 60000)', 'stale', 'An invalidated entry is stale, even when it is young'),
        reactCheck('t6', 'invalidate with ["notes"] marks every notes entry, and returns how many', MARKED + 'marks([["notes"], ["notes", 1], ["notes", 2], ["users", 1]], ["notes"], [["notes"], ["notes", 1], ["notes", 2]]);'),
        reactCheck('t7', 'A longer prefix only matches keys that start with all of it', MARKED + 'marks([["notes"], ["notes", 1], ["notes", 1, "comments"], ["notes", 2]], ["notes", 1], [["notes", 1], ["notes", 1, "comments"]]);'),
        reactCheck('t8', 'When nothing matches, invalidate returns 0 and marks nothing', MARKED + 'marks([["users", 1]], ["notes"], []);'),
      ],
      solution: `// Done for you: are two keys the same? Same length, same items, same order.
function sameKey(a, b) {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

function status(entry, now, staleTime) {
  if (entry === undefined) return 'missing';
  if (entry.invalidated) return 'stale';
  if (now - entry.updatedAt >= staleTime) return 'stale';
  return 'fresh';
}

// Does key start with every item of prefix, in order?
function startsWith(key, prefix) {
  if (prefix.length > key.length) return false;
  for (let i = 0; i < prefix.length; i++) {
    if (key[i] !== prefix[i]) return false;
  }
  return true;
}

function invalidate(cache, prefix) {
  let count = 0;
  for (const entry of cache) {
    if (startsWith(entry.key, prefix)) {
      entry.invalidated = true;
      count++;
    }
  }
  return count;
}

const cache = [
  { key: ['notes'], data: ['Milk', 'Eggs'], updatedAt: 1000, invalidated: false },
  { key: ['notes', 42], data: { title: 'Milk' }, updatedAt: 1000, invalidated: false },
  { key: ['users', 1], data: { name: 'Ada' }, updatedAt: 1000, invalidated: false },
];
console.log(status(cache[1], 1000, 0));   // stale
console.log(invalidate(cache, ['notes'])); // 2
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'query-check',
      title: 'Cache Detective',
      brief: 'Predict what TanStack Query does, and find the bugs in a few query calls.',
      difficulty: 3,
      xp: 120,
      passThreshold: 0.8,
      hints: ['staleTime says when data stops being fresh. gcTime says when unused data is removed.', 'The query key must hold every value the query function uses.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'NoteTitle and NoteBody are on the same screen. Both call useQuery with the key `["notes", 42]` at the same moment. How many requests reach the server?',
          options: [
            { id: 'a', text: 'One. Both use the same cache entry, so the second one waits for the first request.' },
            { id: 'b', text: 'Two, one for each component.', feedback: 'The same key means the same cache entry. TanStack Query sends one request and shares the answer.' },
            { id: 'c', text: 'None, until the user clicks something.', feedback: 'useQuery starts fetching as soon as a component that uses it appears.' },
          ],
          correct: ['a'],
          explanation: 'This is deduplication. The key names one cache entry, so a request that is already running is shared.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'You open note 1, then note 2. The page still shows the title of note 1. What is wrong?',
          code: `function Note({ id }) {
  const { data } = useQuery({
    queryKey: ['note'],
    queryFn: () => fetchNote(id),
  });
  // ...shows data.title
}`,
          codeLanguage: 'jsx',
          options: [
            { id: 'a', text: 'The key leaves out `id`, so every note shares one cache entry.' },
            { id: 'b', text: '`fetchNote` gets the wrong id.', feedback: 'The function would get the right id. But the entry is only named "note", so the note 1 already in the cache is shown.' },
            { id: 'c', text: 'useQuery cannot be used with props.', feedback: 'It can. Put the prop in the key: `["notes", id]`.' },
          ],
          correct: ['a'],
          explanation: 'The query key must hold every value the query function uses. With `["notes", id]`, each note gets its own entry.',
        },
        {
          id: 'q3', type: 'choice', style: 'concept',
          prompt: 'With the default settings, when does fetched data become stale?',
          options: [
            { id: 'a', text: 'As soon as it arrives. It is still shown, and fetched again at the next good moment.' },
            { id: 'b', text: 'After 5 minutes.', feedback: 'That is gcTime: how long unused data is kept. staleTime is 0 by default.' },
            { id: 'c', text: 'Never, unless you invalidate it.', feedback: 'That is what a very long staleTime would do. The default is 0.' },
          ],
          correct: ['a'],
          explanation: 'staleTime defaults to 0. Stale data is still shown at once, then refreshed when a component appears, the window gets focus or the network returns.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'After adding a note with useMutation, the server has it, but the list on screen still shows the old notes. What is missing?',
          options: [
            { id: 'a', text: 'Calling `queryClient.invalidateQueries({ queryKey: ["notes"] })` after the mutation succeeds.' },
            { id: 'b', text: 'Reloading the whole page.', feedback: 'That works, but it throws away everything else on the page too. Invalidate the notes queries instead.' },
            { id: 'c', text: 'Copying the new note into useState.', feedback: 'That makes a second copy that drifts away from the cache. Let TanStack Query fetch the list again.' },
          ],
          correct: ['a'],
          explanation: 'Invalidating marks the matching queries as stale. Those on screen are fetched again at once.',
        },
        {
          id: 'q5', type: 'choice', style: 'code-reading',
          prompt: 'The notes arrive, but `notes` stays undefined. Why?',
          code: `const { data } = useQuery({ queryKey: ['notes'], queryFn: fetchNotes });
const [notes, setNotes] = useState(data);`,
          codeLanguage: 'jsx',
          options: [
            { id: 'a', text: 'useState only uses its starting value on the first render, when `data` was still undefined.' },
            { id: 'b', text: 'useQuery gives back undefined forever.', feedback: '`data` does fill in once the answer arrives. `notes` just never hears about it.' },
            { id: 'c', text: 'The query key is wrong.', feedback: 'The key is fine. The problem is the copy in useState.' },
          ],
          correct: ['a'],
          explanation: 'A starting value is read once. Use `data` straight from useQuery instead of a copy.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'You leave the notes page, so no component uses `["notes"]`. Two minutes later you come back. The settings are the defaults. What do you see?',
          options: [
            { id: 'a', text: 'The old notes at once, while a fresh copy is fetched in the background.' },
            { id: 'b', text: 'A loading message, because the data was removed.', feedback: 'Unused data is kept for 5 minutes by default. Two minutes is not long enough to remove it.' },
            { id: 'c', text: 'The old notes, and no new request.', feedback: 'The data is stale, because staleTime is 0. So it is fetched again when the component appears.' },
          ],
          correct: ['a'],
          explanation: 'The entry is still in the cache (gcTime is 5 minutes), so it shows at once. It is stale, so a refresh starts in the background.',
        },
      ],
    },
  ],
  masteryRequires: ['tiny-query-cache', 'query-check'],
};

/* ================================================================== */
/* react.lazy-loading                                                   */
/* ================================================================== */

/** For the checks of chunk-loader: a fresh app, and a look at the chunks it asked for. */
const ASKED = 'const a = { requested: [], ready: {} }; const asked = (want, when) => must(show(a.requested) === show(want), when + ", the requested chunks are " + show(a.requested) + "."); ';

const lazyLoading: Lesson = {
  estimatedMinutes: 45,
  objectives: [
    { id: 'o1', text: 'Explain why one big JavaScript file makes the first visit slow, and how code splitting helps.' },
    { id: 'o2', text: 'Load a screen only when it is needed with `lazy`, and show a fallback with `Suspense`.' },
    { id: 'o3', text: 'Put the events of a first visit to a lazy screen in order.' },
    { id: 'o4', text: 'Fix a `lazy` call that sits inside a component.' },
  ],
  newTerms: [
    { term: 'build tool', plain: 'The program that prepares your code for the browser. It turns JSX into plain JavaScript and joins your modules into a few files.', concept: 'build-tools' },
    { term: 'code splitting', plain: 'Cutting an app\'s JavaScript into several smaller files, so each part downloads only when it is needed.' },
    { term: 'chunk', plain: 'One of the smaller JavaScript files that code splitting makes.' },
    { term: 'lazy loading', plain: 'Downloading a part of the app only when it is first needed, instead of at the start.', concept: 'web-vitals' },
    { term: 'dynamic import', plain: '`import("./Settings.jsx")`, written like a function call. It loads a module while the app runs, instead of at the start.' },
    { term: 'promise', plain: 'A value that is not ready yet, like a ticket for an order. `import()` gives back one, and React waits for it for you.', concept: 'promises' },
    { term: 'Suspense', plain: 'A React component that shows a stand-in, called its fallback, while something inside it is still loading.' },
    { term: 'fallback', plain: 'What Suspense shows while it waits, such as "Loading…" or a spinning circle.' },
    { term: 'preload', plain: 'To start downloading a chunk early, before anyone needs it, so it is ready when they do.' },
    { term: 'waterfall', plain: 'Downloads that happen one after another, because each one only starts after the one before it has finished.' },
    { term: 'error boundary', plain: 'A component that catches a failure in the part of the page inside it, and shows a message instead of an empty page.', concept: 'error-boundaries' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A kitchen that cooks to order',
      intro: 'Imagine a restaurant that cooked every dish on its menu before opening the doors. The first guest would wait a long time. Real kitchens cook each dish when someone orders it.',
      pairs: [
        { icon: '📜', everyday: 'The whole menu', idea: 'Every screen in your app' },
        { icon: '🥖', everyday: 'Bread on the table the moment you sit down', idea: 'The main [[chunk]]: the code for the first screen, downloaded at the start' },
        { icon: '🍳', everyday: 'Each dish cooked only when someone orders it', idea: '[[lazy loading]]: a screen\'s chunk downloads the first time someone opens it' },
        { icon: '⏳', everyday: 'A waiter saying "your food is on its way"', idea: 'The [[fallback]] that [[Suspense]] shows while the chunk downloads' },
        { icon: '👀', everyday: 'The kitchen starts your dessert when you glance at the dessert menu', idea: 'To [[preload]]: start the download when the pointer moves over a link' },
      ],
      limits: 'A dish is eaten and gone, but a downloaded chunk stays in the open page, so the second visit to that screen is instant. Also, a kitchen can cook many dishes at once for free. Each extra chunk costs one more request.',
    },
    {
      kind: 'text',
      heading: 'One big file',
      body: 'Before your app reaches the browser, a [[build tool]] turns your modules into files the browser can download. By default, it joins them into one big JavaScript file.\n\nEvery visitor downloads all of it before the app can start. That includes code for screens they may never open, such as settings, reports or an admin area. On a slow phone, a big file means a long, blank wait.',
    },
    {
      kind: 'code',
      heading: 'What a visitor downloads at the start',
      language: 'text',
      code: `One big file
  app.js          900 KB    Home, Settings, Reports, charts

After splitting
  main.js         250 KB    Home, and what every screen needs
  settings.js      50 KB    only when somebody opens Settings
  reports.js      600 KB    only when somebody opens Reports`,
      caption: 'The numbers are only an example. KB means kilobyte, a size for files. A visitor who only looks at Home downloads 250 KB instead of 900 KB.',
    },
    {
      kind: 'text',
      heading: 'Cut it into chunks',
      body: '[[code splitting|Code splitting]] cuts the app into smaller files called [[chunk|chunks]]. The first screen comes in the main chunk. Other screens come later, each in its own chunk, the first time someone opens them.\n\nYou mark where to cut with a [[dynamic import]]: `import("./Settings.jsx")`, written like a function call. The build tool puts that module, and code that only it uses, in a separate chunk. The chunk downloads only when that line runs.\n\nA chunk takes time to arrive, so `import()` cannot hand back the module at once. It gives back a [[promise]]: a ticket for the module, which arrives later.',
    },
    {
      kind: 'steps',
      heading: 'One line, piece by piece',
      steps: [
        { title: '`import("./Settings.jsx")`', detail: 'The dynamic import. When it runs, the download of this module starts.' },
        { title: '`() => import("./Settings.jsx")`', detail: 'A function around it. Writing it down starts nothing. The download only starts when somebody calls the function.' },
        { title: '`lazy(...)`', detail: 'You hand that function to React. React calls it when it needs the screen for the first time.' },
        { title: '`const Settings = ...`', detail: 'What you get back is a component. You use it like any other: `<Settings />`.' },
      ],
    },
    {
      kind: 'code',
      heading: 'One lazy screen',
      language: 'jsx',
      code: `import { lazy, Suspense } from 'react';

const Settings = lazy(() => import('./Settings.jsx'));

function App() {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <Settings />
    </Suspense>
  );
}`,
      caption: '[[Suspense]] stands around the screen that may not be ready. Until the chunk arrives, the page shows "Loading…". Then Settings takes its place.',
    },
    {
      kind: 'code',
      heading: 'With a router: one chunk per screen',
      language: 'jsx',
      code: `import { lazy, Suspense } from 'react';
import Home from './Home.jsx'; // a normal import: Home is in the main chunk
// Routes and Route come from the router, as in the routing lesson.

// Made once, at the top of the file: never inside a component.
const Settings = lazy(() => import('./Settings.jsx'));
const Reports = lazy(() => import('./Reports.jsx'));

const loading = <p>Loading…</p>;

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/settings" element={<Suspense key="settings" fallback={loading}><Settings /></Suspense>} />
      <Route path="/reports" element={<Suspense key="reports" fallback={loading}><Reports /></Suspense>} />
    </Routes>
  );
}`,
      caption: '`lazy` takes a function that does the dynamic import. React calls that function the first time it needs to show Settings, and never again after that.',
    },
    {
      kind: 'text',
      heading: 'The rules of lazy',
      body: '- Call `lazy` once, at the top level of a module, never inside a component.\n- The module must have a default export that is a component: `export default function Settings() { … }`.\n- Somewhere above the lazy component, put a `<Suspense>` with a [[fallback]]. While the chunk downloads, React shows the fallback in its place.\n- One Suspense can cover many lazy screens. React uses the nearest one above the screen that is loading.\n- With a router, give each lazy screen its own Suspense with its own `key`, as above. Without the keys, React may reuse the first Suspense. Then the old screen stays until the new one is ready, and no fallback appears.',
    },
    {
      kind: 'sequence',
      heading: 'The first visit to Settings',
      intro: 'Follow one visitor who opens the Settings screen twice.',
      lanes: [
        { id: 'you', label: 'Visitor', icon: '👤', sub: 'clicks links' },
        { id: 'app', label: 'App', icon: '🖥️', sub: 'React in the browser' },
        { id: 'server', label: 'Server', icon: '🗄️', sub: 'holds the chunks' },
      ],
      steps: [
        { from: 'app', to: 'server', label: 'Send the main chunk', note: 'The first visit downloads only the main chunk: React, the router and the Home screen.' },
        { from: 'server', to: 'app', label: 'main chunk', note: 'It is smaller than the whole app, so Home appears sooner.', tone: 'good' },
        { from: 'you', to: 'app', label: 'Click "Settings"', note: 'The router changes the address and asks React to show Settings.' },
        { from: 'app', to: 'server', label: 'Send the settings chunk', note: 'React calls the function you gave `lazy`, so the dynamic import starts the download.' },
        { from: 'app', label: 'Shows "Loading…"', note: 'Settings is not ready yet, so the Suspense around it shows its fallback while it waits.' },
        { from: 'server', to: 'app', label: 'settings chunk', note: 'The chunk arrives. React swaps the fallback for the real Settings screen.', tone: 'good' },
        { from: 'you', to: 'app', label: 'Home, then Settings again', note: 'The visitor goes back to Home, then opens Settings a second time.' },
        { from: 'app', label: 'Shows Settings at once', note: 'The chunk is already in the page. No request, and no fallback.', tone: 'good' },
      ],
    },
    {
      kind: 'steps',
      heading: 'Where to split',
      steps: [
        { title: 'Split by screen first', detail: 'Each screen is a natural chunk. People open one screen at a time, and the first screen stays quick.' },
        { title: 'Then split big parts that few people use', detail: 'A chart library, a rich text editor, or a dialog that only some people ever open.' },
        { title: 'Keep what everyone needs at the start', detail: 'Splitting the first screen only adds a wait. The main chunk arrives, and then it has to ask for another one.' },
        { title: 'Do not cut it into tiny pieces', detail: 'Each chunk is another request. When one chunk only asks for the next after it arrives, the waits add up in a [[waterfall]].' },
      ],
    },
    {
      kind: 'text',
      heading: 'Preloading: start before the click',
      body: 'You can start a download early. Calling the import function yourself begins the download. The browser keeps the module, so when `lazy` asks for it later, it is already there or on its way.\n\nA good moment is when the pointer moves over the link. People usually pause on a link for a moment before they click.',
    },
    {
      kind: 'code',
      heading: 'Preload on hover',
      language: 'jsx',
      code: `const loadSettings = () => import('./Settings.jsx');
const Settings = lazy(loadSettings);

// Start the download when the pointer moves over the link.
<Link to="/settings" onMouseEnter={loadSettings}>Settings</Link>`,
      caption: '`onMouseEnter` names a function for the browser to call when the pointer moves over the element.',
    },
    {
      kind: 'code',
      heading: 'For the exercise: ask once, keep what arrives',
      language: 'js',
      code: `const requested = ["settings"];          // names we already asked for
console.log(requested.includes("settings"));  // true: it is in the list
console.log(requested.includes("reports"));   // false

const ready = {};                        // nothing has arrived yet
const name = "settings";
console.log(ready[name]);                // undefined
ready[name] = "<settings screen>";       // the chunk arrives
console.log(ready[name] !== undefined);  // true: now it is there`,
      caption: '`includes` asks whether an array contains a value. Square brackets look up a property whose name is in a variable. With these two you can model what lazy does.',
    },
    {
      kind: 'text',
      heading: 'When a chunk will not load',
      body: 'A chunk can fail to arrive. The network may drop. Or you may have put a new version of the app online, and the old chunk files are gone. Someone who still has the old page open then asks for a chunk that no longer exists.\n\nThen React cannot show the screen, and without help the whole app disappears. Put an [[error boundary]] around lazy screens. It can show a message such as "This screen did not load. Please reload the page." Reloading gets the new version.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Never call lazy inside a component',
      body: 'If you write `const Settings = lazy(…)` inside `App`, every call of `App` makes a brand-new Settings component. React sees a different component in the same spot. It removes the old one, along with anything typed into it, and builds it again.\n\nMake every lazy component once, at the top level of a module.',
    },
    {
      kind: 'summary',
      points: [
        'Without splitting, every visitor downloads the code for every screen before the app starts.',
        'A dynamic import marks a cut. That module goes into its own chunk, which downloads when the line runs.',
        '`lazy` makes a component from a dynamic import. `Suspense` shows a fallback while its chunk downloads.',
        'Split by screen first, and call `lazy` once, at the top level of a module.',
        'Preload likely next screens, and catch failed downloads with an error boundary.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Calling `lazy` inside a component.', why: 'Every call of that component makes a new lazy component, so React builds it again and anything typed into it is lost.', fix: 'Call `lazy` once, at the top level of the module.' },
    { mistake: 'Splitting the first screen, or cutting the app into dozens of tiny chunks.', why: 'Each chunk is another request, and chunks that ask for each other wait in a row.', fix: 'Keep the first screen in the main chunk. Split by screen, and by big parts that few people use.' },
    { mistake: 'Using `lazy` with a module that only has a named export.', why: '`lazy` uses the module\'s default export. Without one, React has no component to show, and reports an error.', fix: 'Give the screen a default export: `export default function Settings() { … }`.' },
  ],
  realWorld: [
    'In DevTools, the Network panel shows a new JavaScript file arriving the first time you open a screen. That file is a chunk.',
    'Dashboards often put their chart library in its own chunk, because it is large and only some screens draw charts.',
    'Many sites preload the next screen when you rest the pointer on a link, so the click feels instant.',
  ],
  activities: [
    {
      kind: 'order',
      id: 'first-visit-order',
      title: 'The First Click',
      brief: 'A visitor opens the lazy Settings screen for the very first time. Put what happens in order.',
      difficulty: 2,
      xp: 80,
      hints: ['React can only start the download once it tries to show Settings.', 'The fallback fills the gap between asking for the chunk and getting it.'],
      items: [
        { id: 'click', label: 'The visitor clicks the Settings link', detail: 'The router changes the address' },
        { id: 'meet', label: 'React tries to show Settings', detail: 'Its chunk has never been downloaded' },
        { id: 'request', label: 'The browser asks the server for the settings chunk', detail: 'React called the function given to lazy' },
        { id: 'fallback', label: 'Suspense shows the fallback', detail: '"Loading…" appears' },
        { id: 'arrive', label: 'The settings chunk arrives', detail: 'Its default export is ready' },
        { id: 'show', label: 'React shows the Settings screen', detail: 'In place of the fallback' },
      ],
      orderingRules: [
        { before: 'click', after: 'meet', reason: 'React only needs Settings once the address has changed to /settings.' },
        { before: 'meet', after: 'request', reason: 'The download starts when React first tries to show Settings, and calls the function you gave lazy.' },
        { before: 'request', after: 'fallback', reason: 'React starts the download, finds that Settings is not ready, and shows the fallback while it waits.' },
        { before: 'fallback', after: 'arrive', reason: 'The fallback stays on screen until the chunk arrives.' },
        { before: 'arrive', after: 'show', reason: 'React can only show Settings once its code has arrived.' },
      ],
    },
    {
      kind: 'code',
      id: 'chunk-warmup',
      title: 'Warm-Up: Is It There Yet?',
      brief: 'Four small jobs about chunks: count what a visitor downloads, and keep track of what was asked for and what has arrived.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: only the main chunk and the chunk of that screen are needed: `return sizes.main + sizes[screen];`.',
        'Job 2: `return requested.includes(name);`.',
        'Job 3: a name that is not in ready gives undefined. So `return ready[name] !== undefined;`.',
        'Job 4: put an if around the push: `if (!requested.includes(name)) { ... }`. The ! means not.',
      ],
      starterCode: `// The size of each chunk, in kilobytes.
const sizes = { main: 250, settings: 50, reports: 600 };

// 1. A visitor starts the app and opens one screen, such as "settings".
//    Give back how much they download: the main chunk and that one chunk.
function downloadFor(screen) {

}

// 2. requested is an array of names. Give back true
//    when somebody already asked for the chunk called name.
function wasAsked(requested, name) {

}

// 3. ready is an object with the chunks that have arrived.
//    Give back true when the chunk called name is there.
function hasArrived(ready, name) {

}

// 4. Repair this one. It should add the name only once,
//    but every call adds it again.
function ask(requested, name) {
  requested.push(name);
}

console.log(downloadFor("settings"));
console.log(wasAsked(["settings"], "settings"), wasAsked(["settings"], "reports"));
console.log(hasArrived({ settings: "<settings screen>" }, "settings"));

const requested = [];
ask(requested, "reports");
ask(requested, "reports");
console.log(requested);
`,
      tests: [
        reactCheck('t1', 'downloadFor adds the main chunk and the chunk of the screen', 'gave(downloadFor("settings"), 300, "For settings, it"); gave(downloadFor("reports"), 850, "For reports, it");'),
        reactCheck('t2', 'wasAsked finds a name in the list', 'gave(wasAsked(["help", "settings"], "settings"), true, "For a name in the list, it"); gave(wasAsked(["help"], "settings"), false, "For a name that is not in the list, it");'),
        reactCheck('t3', 'hasArrived is true only for a chunk that is there', 'gave(hasArrived({ help: "<help screen>" }, "help"), true, "For a chunk that has arrived, it"); gave(hasArrived({ help: "<help screen>" }, "reports"), false, "For a chunk that has not arrived, it");'),
        reactCheck('t4', 'ask adds each name only once', 'const list = []; ask(list, "help"); ask(list, "help"); ask(list, "reports"); must(show(list) === show(["help", "reports"]), "After asking for help, help and reports, the list is " + show(list) + ".");'),
      ],
      solution: `// The size of each chunk, in kilobytes.
const sizes = { main: 250, settings: 50, reports: 600 };

function downloadFor(screen) {
  return sizes.main + sizes[screen];
}

function wasAsked(requested, name) {
  return requested.includes(name);
}

function hasArrived(ready, name) {
  return ready[name] !== undefined;
}

function ask(requested, name) {
  if (!requested.includes(name)) {
    requested.push(name);
  }
}

console.log(downloadFor("settings"));
console.log(wasAsked(["settings"], "settings"), wasAsked(["settings"], "reports"));
console.log(hasArrived({ settings: "<settings screen>" }, "settings"));

const requested = [];
ask(requested, "reports");
ask(requested, "reports");
console.log(requested);
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'chunk-loader',
      title: 'Ask Only Once',
      brief: 'Model what `lazy` does with a plain object: show "Loading..." until a chunk arrives, and never ask for the same chunk twice.',
      difficulty: 3,
      xp: 140,
      hints: [
        '`app.requested.includes(name)` tells you whether someone already asked for that chunk.',
        '`app.ready[name] !== undefined` tells you whether the chunk has arrived.',
        'In `open`, check ready first. If it is not ready, call `preload(app, name)`, then return "Loading...".',
      ],
      starterCode: `// A small model of what lazy does, in plain JavaScript.
// app.requested: the names of the chunks the browser has asked for.
// app.ready:     the chunks that have arrived, name → the screen.

// Done for you: the browser calls this when a chunk has arrived.
function arrive(app, name) {
  app.ready[name] = '<' + name + ' screen>';
}

// 1. preload(app, name): start the download early.
//    Push name onto app.requested, but only if the chunk is not
//    ready yet AND nobody has asked for it yet.
function preload(app, name) {
  // your code here
}

// 2. open(app, name): what React shows for this screen.
//    - If the chunk is ready, return the screen: app.ready[name].
//    - Otherwise start the download (use preload) and return 'Loading...'.
function open(app, name) {
  app.requested.push(name);
  return 'Loading...';
}

const app = { requested: [], ready: {} };
console.log(open(app, 'settings')); // Loading...
console.log(open(app, 'settings')); // Loading... (but no second request!)
arrive(app, 'settings');
console.log(open(app, 'settings')); // <settings screen>
console.log(app.requested);         // [ "settings" ]
`,
      tests: [
        givesBack('t1', 'open({ requested: [], ready: {} }, "settings")', 'Loading...', 'Opening a screen whose chunk has not arrived shows "Loading..."'),
        reactCheck('t2', 'Opening it asks for its chunk', ASKED + 'open(a, "settings"); asked(["settings"], "After opening settings once");'),
        reactCheck('t3', 'Opening it twice before it arrives still asks only once', ASKED + 'open(a, "settings"); open(a, "settings"); asked(["settings"], "After opening settings twice");'),
        reactCheck('t4', 'Once the chunk has arrived, open shows the screen', ASKED + 'open(a, "settings"); arrive(a, "settings"); gave(open(a, "settings"), "<settings screen>", "After the chunk arrived, it");'),
        reactCheck('t5', 'Opening a screen that has arrived asks for nothing new', ASKED + 'open(a, "settings"); arrive(a, "settings"); open(a, "settings"); open(a, "settings"); asked(["settings"], "After one download and two more visits");'),
        reactCheck('t6', 'preload asks for the chunk, and a later open does not ask again', ASKED + 'preload(a, "reports"); asked(["reports"], "After preload"); gave(open(a, "reports"), "Loading...", "After preload, open"); asked(["reports"], "After preload and open");'),
        reactCheck('t7', 'preload asks for nothing when the chunk has already arrived', ASKED + 'a.ready.help = "<help screen>"; preload(a, "help"); asked([], "After preloading a chunk that is already there");'),
        reactCheck('t8', 'Different screens each get their own request', ASKED + 'open(a, "settings"); open(a, "reports"); asked(["settings", "reports"], "After opening settings and reports");'),
      ],
      solution: `// Done for you: the browser calls this when a chunk has arrived.
function arrive(app, name) {
  app.ready[name] = '<' + name + ' screen>';
}

function preload(app, name) {
  const isReady = app.ready[name] !== undefined;
  const isAsked = app.requested.includes(name);
  if (!isReady && !isAsked) {
    app.requested.push(name);
  }
}

function open(app, name) {
  if (app.ready[name] !== undefined) {
    return app.ready[name];
  }
  preload(app, name);
  return 'Loading...';
}

const app = { requested: [], ready: {} };
console.log(open(app, 'settings')); // Loading...
console.log(open(app, 'settings')); // Loading... (but no second request!)
arrive(app, 'settings');
console.log(open(app, 'settings')); // <settings screen>
console.log(app.requested);         // [ "settings" ]
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'lazy-check',
      title: 'Split It Right',
      brief: 'Decide what code splitting changes, and spot the bugs in a few lazy screens.',
      difficulty: 2,
      xp: 100,
      passThreshold: 0.8,
      hints: ['`lazy` belongs at the top level of a module, and needs a default export.', 'A chunk downloads once, the first time it is needed.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'concept',
          prompt: 'What does code splitting change for someone visiting the app for the first time?',
          options: [
            { id: 'a', text: 'They download less at the start. Other screens download the first time they are opened.' },
            { id: 'b', text: 'The app no longer needs any JavaScript.', feedback: 'The code still has to arrive. It just arrives in pieces, when it is needed.' },
            { id: 'c', text: 'Every screen opens faster, every single time.', feedback: 'The first visit to a split screen waits for its chunk. Splitting speeds up the start of the app.' },
          ],
          correct: ['a'],
          explanation: 'The main chunk is smaller, so the first screen appears sooner. The other chunks come later, only if they are needed.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'Text typed into the Settings screen keeps disappearing. What is wrong?',
          code: `function App() {
  const Settings = lazy(() => import('./Settings.jsx'));
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <Settings />
    </Suspense>
  );
}`,
          codeLanguage: 'jsx',
          options: [
            { id: 'a', text: '`lazy` is called inside App, so every call of App makes a new Settings component.' },
            { id: 'b', text: 'The fallback is too short.', feedback: 'The fallback only shows while waiting. The problem is where `lazy` is called.' },
            { id: 'c', text: 'Settings needs a Suspense of its own.', feedback: 'One Suspense above it is enough. Move `lazy` out of App, to the top of the file.' },
          ],
          correct: ['a'],
          explanation: 'React sees a different component each time and builds it again, losing what was typed. Call `lazy` once, at the top level of the module.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'Opening Reports shows "Loading…" the first time, but not the second time. Why?',
          options: [
            { id: 'a', text: 'The chunk downloaded the first time and stays in the page, so the second visit needs no request.' },
            { id: 'b', text: 'React leaves out the Suspense the second time.', feedback: 'Suspense is still there. It only shows the fallback while something is loading.' },
            { id: 'c', text: 'The server answers faster the second time.', feedback: 'There is no second request at all. The chunk is already in the page.' },
          ],
          correct: ['a'],
          explanation: 'React calls the import function only once. After that, the chunk is ready, so the screen shows at once.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'You put a new version of the app online. Someone who opened the app yesterday, and never reloaded, clicks Reports. The screen fails to load. Why, and what helps?',
          options: [
            { id: 'a', text: 'Their page asks for an old chunk file that is gone. An error boundary can ask them to reload.' },
            { id: 'b', text: 'Their browser is too old.', feedback: 'The browser is fine. The page asked for a file that the new version removed.' },
            { id: 'c', text: 'Nothing can be done.', feedback: 'An error boundary catches the failure and can offer a reload, which gets the new version.' },
          ],
          correct: ['a'],
          explanation: 'Old pages know the names of old chunks. Catch the failure with an error boundary, and offer a reload.',
        },
        {
          id: 'q5', type: 'choice', style: 'code-reading',
          prompt: 'React reports an error when it tries to show Settings. What is wrong?',
          code: `// In Settings.jsx
export function Settings() {
  return <h1>Settings</h1>;
}

// In App.jsx
const Settings = lazy(() => import('./Settings.jsx'));`,
          codeLanguage: 'jsx',
          options: [
            { id: 'a', text: '`lazy` needs a default export, and Settings.jsx only has a named one.' },
            { id: 'b', text: 'The file name must not end in .jsx.', feedback: 'The file name is fine. `lazy` looks for the default export.' },
            { id: 'c', text: '`lazy` only works with routes.', feedback: 'It works with any component. Screens are just a good place to start.' },
          ],
          correct: ['a'],
          explanation: 'Write `export default function Settings()`, and `lazy` will find it.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'Which part of an app is the best first choice for a chunk of its own?',
          options: [
            { id: 'a', text: 'A reports screen with a big chart library, which few people open.' },
            { id: 'b', text: 'The Home screen, which every visitor sees first.', feedback: 'Everyone needs it at once. Splitting it only adds a second wait.' },
            { id: 'c', text: 'A tiny button used on every screen.', feedback: 'It is small and needed everywhere. A separate chunk would cost a request and save nothing.' },
          ],
          correct: ['a'],
          explanation: 'The best chunks are big and rarely needed. Code that everyone needs right away belongs in the main chunk.',
        },
      ],
    },
  ],
  masteryRequires: ['chunk-loader', 'lazy-check'],
};

/* ================================================================== */
/* react.performance                                                    */
/* ================================================================== */

const reactPerformance: Lesson = {
  estimatedMinutes: 55,
  objectives: [
    { id: 'o1', text: 'Use the React DevTools Profiler to find which components render, and how long they take, before changing any code.' },
    { id: 'o2', text: 'Predict when `memo` skips a render, using a shallow comparison with `Object.is`.' },
    { id: 'o3', text: 'Choose between `memo`, `useMemo`, `useCallback` and a better structure for a slow screen.' },
    { id: 'o4', text: 'Fix a memo component that never skips, because it gets a new object or function on every render.' },
  ],
  newTerms: [
    { term: 'Profiler', plain: 'A tab in the React DevTools browser extension. It records what happens while you use the page, and shows which components rendered and how long each took.' },
    { term: 'memo', plain: 'Wraps a component so that React skips rendering it when all its props are the same as last time.' },
    { term: 'shallow comparison', plain: 'Comparing two objects one property at a time with `Object.is`, without looking inside any nested objects.' },
    { term: 'memoise', plain: 'To remember the result of some work, so you can reuse it instead of doing the same work again for the same inputs.', concept: 'memoisation' },
    { term: 'useMemo', plain: 'A hook that keeps a calculated value between renders. It works the value out again only when one of its dependencies changed.' },
    { term: 'useCallback', plain: 'A hook that keeps the same function between renders, until one of its dependencies changes.' },
    { term: 'dependencies', plain: 'The values a calculation uses, listed in an array such as `[notes, query]`. React redoes the work only when one of them changed.' },
    { term: 'virtualisation', plain: 'Drawing only the rows of a long list that are on screen, and swapping rows in and out as you scroll.' },
    { term: 'React Compiler', plain: 'An optional tool from the React team. It runs when your app is built, and adds memo-style skipping to your components for you.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A chef who checks the ingredients',
      intro: 'A busy chef gets an updated order for a table. Must every dish on it be cooked again? A smart chef only cooks again the dishes whose ingredients changed.',
      pairs: [
        { icon: '🍳', everyday: 'Cooking every dish on the order again, each time it is updated', idea: 'React rendering a component, and all its children, each time its state changes' },
        { icon: '📋', everyday: 'Checking each dish\'s ingredients against last time', idea: '[[memo]] comparing each new prop with the old one' },
        { icon: '🍲', everyday: 'Same ingredients, so the dish kept warm is served', idea: 'Same props, so React skips the render and reuses the last result' },
        { icon: '📦', everyday: 'The chef only checks whether it is the very same box, not what is inside', idea: '[[shallow comparison]]: a new object with the same contents still counts as different' },
        { icon: '⏱️', everyday: 'Checking takes a moment too', idea: 'memo, useMemo and useCallback cost a little time on every render' },
      ],
      limits: 'Cooking takes minutes, but most renders take a tiny moment. Rendering again is usually the cheap option. That is why you measure before you add any checks.',
    },
    {
      kind: 'text',
      heading: 'Measure first',
      body: 'Rendering again is normal, and usually cheap. React only changes the page where the result differs. Many apps never need the tools in this lesson.\n\nWhen a screen does feel slow, measure before you change anything. Open the [[Profiler]] tab in React DevTools, press record, do the slow thing, then stop. You see each component that rendered, and how long it took. A setting can also record why each one rendered.\n\nThe browser\'s own Performance panel shows the whole picture, including work outside React. Development mode adds extra checks, so judge real speed in the built app.',
    },
    {
      kind: 'text',
      heading: 'Why a component renders',
      body: 'Remember from the rendering lesson: when a component\'s state changes, React renders it again. By default, it also renders every component inside it, even when their props did not change.\n\nUsually that is fine. It becomes a problem when a child is slow to render, or when there are thousands of children.',
    },
    {
      kind: 'trace',
      heading: 'A function that remembers its last answer',
      intro: 'Plain JavaScript, no React. `remember` wraps a slow function in a new one. The new one first asks: is this the same question as last time?',
      code: `function remember(work) {
  let lastInput = null;
  let lastAnswer = null;
  return (input) => {
    if (input === lastInput) {
      return lastAnswer;
    }
    lastInput = input;
    lastAnswer = work(input);
    return lastAnswer;
  };
}
const double = remember((n) => {
  console.log("working on", n);
  return n * 2;
});
console.log(double(4));
console.log(double(4));
console.log(double(5));`,
      steps: [
        { line: 13, say: 'Wrap a small function. remember gives back a new function, which we call double.', vars: { lastInput: 'null', lastAnswer: 'null' } },
        { line: 17, say: 'The first question: 4.', vars: { lastInput: 'null', lastAnswer: 'null' } },
        { line: 9, say: 'It is not the same as last time, so the real work is done. The answer is kept.', vars: { lastInput: '4', lastAnswer: '8' }, out: 'working on 4' },
        { line: 17, say: 'The answer is 8.', vars: { lastInput: '4', lastAnswer: '8' }, out: '8' },
        { line: 6, say: 'The same question again. The kept answer comes back, and nobody works.', vars: { lastInput: '4', lastAnswer: '8' } },
        { line: 18, say: '8 again, without "working on 4".', vars: { lastInput: '4', lastAnswer: '8' }, out: '8' },
        { line: 9, say: 'A new question: 5. Now the work is done again, and the old answer is replaced.', vars: { lastInput: '5', lastAnswer: '10' }, out: 'working on 5' },
        { line: 19, say: 'Only the last answer is kept. React\'s tools for skipping work follow the same idea.', vars: { lastInput: '5', lastAnswer: '10' }, out: '10' },
      ],
    },
    {
      kind: 'code',
      heading: 'Skipping a child with memo',
      language: 'jsx',
      code: `import { memo } from 'react';

const NoteRow = memo(function NoteRow({ note }) {
  return <li>{note.title}</li>;
});`,
      caption: 'When the parent renders again, React compares each new prop of NoteRow with the old one. If every prop is the same, React skips NoteRow and reuses its last result.',
    },
    {
      kind: 'text',
      heading: 'Same means Object.is',
      body: '[[memo]] uses a [[shallow comparison]]. For each prop it asks `Object.is(oldValue, newValue)`. For numbers and strings, that means equal values. For objects, arrays and functions, it means the very same one, not just one that looks the same.\n\nThat is the catch. An object written inside the parent, such as `style={{ color: "gray" }}`, is a new object on every render. So is an arrow function written there. memo sees a changed prop every time, and never skips.\n\nA memo component still renders when its own state changes. memo only skips the renders that its parent causes.',
    },
    {
      kind: 'trace',
      heading: 'Watch Object.is compare props',
      intro: 'This plain JavaScript compares the props that a memo row got in two renders, the way memo does.',
      code: `const before = { title: 'Milk', style: { color: 'gray' } };
const after = { title: 'Milk', style: { color: 'gray' } };
console.log(Object.is(before.title, after.title));
console.log(Object.is(before.style, after.style));
const gray = { color: 'gray' };
const before2 = { title: 'Milk', style: gray };
const after2 = { title: 'Milk', style: gray };
console.log(Object.is(before2.style, after2.style));`,
      steps: [
        { line: 1, say: 'The props from the first render. The style object was written inline, inside the parent.', vars: { before: '{ title: "Milk", style: { color: "gray" } }' } },
        { line: 2, say: 'The next render writes the same thing again. That makes a brand-new style object.', vars: { before: '{ title: "Milk", style: { color: "gray" } }', after: '{ title: "Milk", style: { color: "gray" } }' } },
        { line: 3, say: 'Two equal strings, so `Object.is` says true.', vars: { before: '{ title: "Milk", style: { color: "gray" } }', after: '{ title: "Milk", style: { color: "gray" } }' }, out: 'true' },
        { line: 4, say: 'Two different style objects, even though they look the same: false. memo would render the row again.', vars: { before: '{ title: "Milk", style: { color: "gray" } }', after: '{ title: "Milk", style: { color: "gray" } }' }, out: 'false' },
        { line: 5, say: 'The fix: make the style object once, outside the component.', vars: { gray: '{ color: "gray" }' } },
        { line: 6, say: 'The first render uses `gray`.', vars: { gray: '{ color: "gray" }', before2: '{ title: "Milk", style: gray }' } },
        { line: 7, say: 'The next render uses the very same `gray` object.', vars: { gray: '{ color: "gray" }', before2: '{ title: "Milk", style: gray }', after2: '{ title: "Milk", style: gray }' } },
        { line: 8, say: 'The very same object, so true. Now every prop matches, and memo can skip the row.', vars: { gray: '{ color: "gray" }', before2: '{ title: "Milk", style: gray }', after2: '{ title: "Milk", style: gray }' }, out: 'true' },
      ],
    },
    {
      kind: 'code',
      heading: 'Going through every prop of an object',
      language: 'js',
      code: `const before = { title: "Milk", done: false };
const after = { title: "Milk", done: true };

const names = Object.keys(before);   // the names of all properties
console.log(names);                  // [ "title", "done" ]

for (const name of names) {
  // before[name] reads the property whose name is in the variable
  console.log(name, Object.is(before[name], after[name]));
}
// title true
// done false`,
      caption: 'This is the heart of a [[shallow comparison]]. One false is enough: the props have changed. Both objects must also have the same number of names, or a new prop would go unnoticed.',
    },
    {
      kind: 'text',
      heading: 'How is that different from ===?',
      body: 'For nearly everything, `Object.is(a, b)` and `a === b` give the same answer. One difference matters for your exercise.\n\nThe value `NaN` means "not a number". You get it from sums that make no sense, such as `Number("tea")`. Oddly, `NaN === NaN` is false. `Object.is(NaN, NaN)` is true, so memo sees no change there.',
    },
    {
      kind: 'code',
      heading: 'The same style object every time',
      language: 'jsx',
      code: `// Defeats memo: a new object on every render of NoteList
function NoteList({ notes }) {
  return notes.map((n) => (
    <NoteRow key={n.id} note={n} style={{ color: "gray" }} />
  ));
}

// Works: one object, made once, outside the component
const gray = { color: "gray" };

function NoteList2({ notes }) {
  return notes.map((n) => <NoteRow key={n.id} note={n} style={gray} />);
}`,
      caption: 'This is the simplest repair, and it needs no hook. It works for every value that never changes.',
    },
    {
      kind: 'text',
      heading: 'Keeping values the same: useMemo and useCallback',
      body: 'Two hooks help you pass the very same value on the next render.\n\n- [[useMemo]] keeps a calculated value. React works it out again only when one of its [[dependencies]] changed. Use it for a slow calculation, or for an object you pass to a memo child.\n- [[useCallback]] keeps the same function. Use it for a function you pass to a memo child.\n\nBoth [[memoise]]: they remember the last result for the last dependencies. React still compares the dependencies on every render, so each one costs a little.',
    },
    {
      kind: 'code',
      heading: 'useMemo and useCallback together',
      language: 'jsx',
      code: `function NotesPage({ query }) {
  const [notes, setNotes] = useState(startingNotes);

  // Worked out again only when notes or query changed.
  const visible = useMemo(
    () => notes.filter((n) => n.title.includes(query)),
    [notes, query]
  );

  // The same function on every render. It uses no changing values,
  // so it has no dependencies.
  const handleDelete = useCallback((id) => {
    setNotes((all) => all.filter((n) => n.id !== id));
  }, []);

  return visible.map((n) => <NoteRow key={n.id} note={n} onDelete={handleDelete} />);
}`,
      caption: 'NoteRow is wrapped in memo. Each `note` object and `handleDelete` stay the same between renders, so a row only renders again when its own note changes.',
    },
    {
      kind: 'steps',
      heading: 'Better structure often beats memo',
      steps: [
        { title: 'Move state down', detail: 'If only the search box uses the typed text, keep that state inside the search box. Typing then renders the box, not the whole page.' },
        { title: 'Pass slow parts in as children', detail: 'Write `<Panel><SlowChart /></Panel>`. When Panel\'s own state changes, SlowChart was made by the parent, which did not render again. React sees the same element, and skips it.' },
        { title: 'Keep keys stable', detail: 'Stable ids as keys let React keep each row, instead of building rows again that only moved.' },
        { title: 'Show less at once', detail: 'A list of 10,000 rows is slow however quick each row is. Draw only what is on screen.' },
      ],
    },
    {
      kind: 'code',
      heading: 'Move state down',
      language: 'jsx',
      code: `// Before: every key press renders Page, and SlowChart with it
function Page() {
  const [text, setText] = useState("");
  return (
    <div>
      <input value={text} onChange={(e) => setText(e.target.value)} />
      <SlowChart />
    </div>
  );
}

// After: the text lives in SearchBox, so only SearchBox renders
function SearchBox() {
  const [text, setText] = useState("");
  return <input value={text} onChange={(e) => setText(e.target.value)} />;
}

function Page2() {
  return (
    <div>
      <SearchBox />
      <SlowChart />
    </div>
  );
}`,
      caption: 'No memo, no extra hooks. The state just moved to the only component that uses it. This works as long as nothing else on the page needs the text.',
    },
    {
      kind: 'text',
      heading: 'Very long lists',
      body: 'Drawing every row of a long list is slow, even when each row is quick. [[virtualisation|List virtualisation]] draws only the rows you can see, plus a few more. As you scroll, it swaps rows in and out. Libraries such as react-window and TanStack Virtual do this for you.',
    },
    {
      kind: 'text',
      heading: 'React Compiler',
      body: 'The [[React Compiler]] is an optional tool from the React team. It runs when your app is built, and adds memo-style skipping to your components automatically. Code that follows the rules of React gets faster without hand-written useMemo calls. Those rules include pure components and the rules of hooks.\n\nIt is a helper, not a reason to stop measuring.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Measure before you memo',
      body: 'Wrapping everything in memo, useMemo and useCallback feels safe, but it is not free. Each one adds a comparison on every render, and makes the code harder to read. Many do nothing at all, such as useCallback for a function passed to a child that is not wrapped in memo.\n\nProfile first. Find the slow component. Fix that one, then measure again.',
    },
    {
      kind: 'summary',
      points: [
        'Rendering again is normal and usually cheap. Measure with the Profiler before you change anything.',
        'memo skips a child when every prop passes `Object.is`: equal numbers and strings, or the very same object or function.',
        'Objects and arrow functions written inside a component are new on every render, so they defeat memo.',
        'useMemo keeps a calculated value, and useCallback keeps a function, until a dependency changes.',
        'Better structure often beats memo: move state down, pass slow parts in as children, and draw only the visible rows of long lists.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Wrapping every component in memo and every value in useMemo, without measuring.', why: 'Each one costs a comparison on every render, and makes code harder to read. Most renders were cheap already.', fix: 'Profile first. Speed up only the components the Profiler shows are slow.' },
    { mistake: 'Passing `style={{ color: "gray" }}` or `onClick={() => save()}` to a memo component.', why: 'Both are new on every render, so `Object.is` says the prop changed, and memo never skips.', fix: 'Move constant objects outside the component. Use useMemo for objects, and useCallback for functions, that must be made inside.' },
    { mistake: 'Using useCallback for a function passed to a child that is not wrapped in memo.', why: 'The child renders again anyway, because its parent rendered. The useCallback only adds work.', fix: 'Use useCallback when something compares the function, such as a memo child or the list of values given to useMemo. Otherwise leave it out.' },
  ],
  realWorld: [
    'Chat and email apps draw only the visible messages of a long list, so thousands of them scroll smoothly.',
    'Teams share Profiler recordings to show a problem, such as one keystroke rendering 400 components.',
    'Some teams turn on React Compiler, and then delete most of their hand-written useMemo and useCallback calls.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'memo-warmup',
      title: 'Warm-Up: Same or Different?',
      brief: 'Four small jobs about comparing values. They are the parts of the memo that you build in the next exercise.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `return Object.is(a, b);`.',
        'Job 2: `return Object.keys(props).length;`.',
        'Job 3: square brackets read a property whose name is in a variable: `return Object.is(before[name], after[name]);`.',
        'Job 4: move the object out. Write `const gray = { color: "gray" };` above the function, and use `style: gray` inside.',
      ],
      starterCode: `// 1. Compare two values the way React does, with Object.is.
function same(a, b) {

}

// 2. Give back how many props there are: { title: "Milk", done: true } has 2.
function countProps(props) {

}

// 3. name is the name of one prop, such as "title".
//    Give back true when this prop is the same in both objects.
function sameProp(before, after, name) {

}

// 4. Repair this one. It makes a new style object on every call,
//    so memo would never skip. Make the object once, outside the function.
function rowProps(title) {
  return { title: title, style: { color: "gray" } };
}

console.log(same("Milk", "Milk"), same({}, {}));
console.log(countProps({ title: "Milk", done: true }));
console.log(sameProp({ title: "Milk" }, { title: "Eggs" }, "title"));
console.log(rowProps("Milk").style === rowProps("Milk").style);
`,
      tests: [
        reactCheck('t1', 'same is true for equal texts, and false for two separate objects', 'gave(same("Milk", "Milk"), true, "For two equal texts, it"); gave(same({ a: 1 }, { a: 1 }), false, "For two separate objects, it");'),
        givesBack('t2', 'countProps({ id: 1, title: "Milk", done: true })', 3, 'countProps counts three props'),
        reactCheck('t3', 'sameProp compares one prop of both objects', 'const before = { title: "Milk", done: false }; const after = { title: "Milk", done: true }; gave(sameProp(before, after, "title"), true, "For the same title, it"); gave(sameProp(before, after, "done"), false, "For done, which changed, it");'),
        reactCheck('t4', 'Two calls of rowProps give the very same style object', 'const one = rowProps("Milk"); const two = rowProps("Eggs"); must(one !== undefined && two !== undefined, "rowProps gave back undefined."); must(one.title === "Milk" && two.title === "Eggs", "The titles are " + show(one.title) + " and " + show(two.title) + "."); must(show(one.style) === show({ color: "gray" }), "The style is " + show(one.style) + "."); must(one.style === two.style, "The two calls gave two separate style objects.");'),
      ],
      solution: `function same(a, b) {
  return Object.is(a, b);
}

function countProps(props) {
  return Object.keys(props).length;
}

function sameProp(before, after, name) {
  return Object.is(before[name], after[name]);
}

const gray = { color: "gray" };
function rowProps(title) {
  return { title: title, style: gray };
}

console.log(same("Milk", "Milk"), same({}, {}));
console.log(countProps({ title: "Milk", done: true }));
console.log(sameProp({ title: "Milk" }, { title: "Eggs" }, "title"));
console.log(rowProps("Milk").style === rowProps("Milk").style);
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'memo-model',
      title: 'Build Your Own memo',
      brief: 'Write `shallowEqual(a, b)` the way React compares props, then use it to build a small `memo` that skips calls when the props are the same.',
      difficulty: 3,
      xp: 160,
      hints: [
        '`Object.keys(a)` gives an array of the property names of `a`. Compare the lengths of both arrays first.',
        'Then loop over the keys of `a`. As soon as `Object.is(a[key], b[key])` is false, return false.',
        'In `memo`, keep two variables outside the returned function: `lastProps` (start with null) and `lastResult`.',
        'In the returned function: if `lastProps !== null && shallowEqual(lastProps, props)`, return `lastResult`. Otherwise call the component and remember both.',
      ],
      starterCode: `// A small model of React's memo, in plain JavaScript.
// A "component" here is a function that takes a props object and returns text.

// 1. shallowEqual(a, b): true when both objects have the same number of keys,
//    and Object.is(a[key], b[key]) is true for every key.
//    Object.keys(obj) gives an array of an object's property names.
function shallowEqual(a, b) {
  return a === b;
}

// 2. memo(component): returns a new function that takes props.
//    - The first time, call component(props). Remember the props and the result.
//    - Later, if shallowEqual(lastProps, props), return the remembered result
//      WITHOUT calling component.
//    - Otherwise call component again, and remember the new props and result.
function memo(component) {
  return function (props) {
    return component(props);
  };
}

let calls = 0;
const Row = memo((props) => {
  calls++;
  return 'row: ' + props.title;
});
console.log(Row({ title: 'Milk' }));
console.log(Row({ title: 'Milk' }));
console.log('calls:', calls); // should print calls: 1
`,
      tests: [
        givesBack('t1', 'shallowEqual({ a: 1, b: "x" }, { a: 1, b: "x" })', true, 'shallowEqual: the same keys and values give true'),
        givesBack('t2', 'shallowEqual({ a: 1 }, { a: 2 })', false, 'shallowEqual: a different value gives false'),
        reactCheck('t3', 'shallowEqual: a different number of keys gives false', 'gave(shallowEqual({ a: 1 }, { a: 1, b: 2 }), false, "When the second object has one key more, it"); gave(shallowEqual({ a: 1, b: 2 }, { a: 1 }), false, "When the first object has one key more, it");'),
        givesBack('t4', 'shallowEqual({ s: { c: 1 } }, { s: { c: 1 } })', false, 'shallowEqual: two separate objects inside, even equal-looking ones, give false'),
        reactCheck('t5', 'shallowEqual: the very same object inside gives true', 'const s = { c: 1 }; gave(shallowEqual({ s: s }, { s: s }), true);'),
        reactCheck('t6', 'shallowEqual uses Object.is, like React: NaN matches NaN', 'gave(shallowEqual({ n: NaN }, { n: NaN }), true, "For NaN and NaN, it");'),
        reactCheck('t7', 'memo calls the component only once for the same props twice', 'let n = 0; const C = memo((p) => { n++; return p.title; }); C({ title: "A" }); C({ title: "A" }); must(n === 1, "For the same props twice, the component was called " + n + " times.");'),
        reactCheck('t8', 'When memo skips, it gives back the remembered result', 'const C = memo((p) => "hi " + p.name); gave(C({ name: "Ada" }), "hi Ada", "The first call"); gave(C({ name: "Ada" }), "hi Ada", "The second call");'),
        reactCheck('t9', 'memo calls the component again when a prop changes', 'let n = 0; const C = memo((p) => { n++; return "hi " + p.name; }); C({ name: "Ada" }); gave(C({ name: "Bo" }), "hi Bo", "After the name changed to Bo, it"); must(n === 2, "For two different names, the component was called " + n + " times.");'),
        reactCheck('t10', 'A new object prop on every call makes memo call the component every time', 'let n = 0; const C = memo((p) => { n++; return "x"; }); C({ style: { c: 1 } }); C({ style: { c: 1 } }); C({ style: { c: 1 } }); must(n === 3, "For three calls with three separate style objects, the component was called " + n + " times.");'),
        reactCheck('t11', 'Each memo component remembers its own props', 'let n = 0; const A = memo((p) => { n++; return p.v; }); const B = memo((p) => { n++; return p.v; }); A({ v: 1 }); B({ v: 1 }); A({ v: 1 }); B({ v: 1 }); must(n === 2, "Two components got the same props twice each. They ran " + n + " times together, not 2. Do they share their memory?");'),
      ],
      solution: `function shallowEqual(a, b) {
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  for (const key of keysA) {
    if (!Object.is(a[key], b[key])) return false;
  }
  return true;
}

function memo(component) {
  let lastProps = null;
  let lastResult = null;
  return function (props) {
    if (lastProps !== null && shallowEqual(lastProps, props)) {
      return lastResult;
    }
    lastProps = props;
    lastResult = component(props);
    return lastResult;
  };
}

let calls = 0;
const Row = memo((props) => {
  calls++;
  return 'row: ' + props.title;
});
console.log(Row({ title: 'Milk' }));
console.log(Row({ title: 'Milk' }));
console.log('calls:', calls); // calls: 1
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'performance-check',
      title: 'Slow or Not?',
      brief: 'Find out what really makes a screen slow, and pick the right fix.',
      difficulty: 3,
      xp: 120,
      passThreshold: 0.8,
      hints: ['memo compares each prop with Object.is: equal values, or the very same object.', 'Measure first. Structure often beats memo.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'Typing in a search box feels slow. What should you do first?',
          options: [
            { id: 'a', text: 'Record the typing with the React DevTools Profiler, and see which components render and how long they take.' },
            { id: 'b', text: 'Wrap every component in memo.', feedback: 'That adds a cost everywhere, and may not touch the slow part. Measure first.' },
            { id: 'c', text: 'Rewrite the app with a different library.', feedback: 'You do not know what is slow yet. The Profiler will tell you.' },
          ],
          correct: ['a'],
          explanation: 'Measure first. The Profiler shows exactly which components rendered and how long each one took.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'NoteList renders again, but no note has changed. Does memo skip the rows?',
          code: `const NoteRow = memo(function NoteRow({ note, style }) {
  return <li style={style}>{note.title}</li>;
});

function NoteList({ notes }) {
  return notes.map((n) => (
    <NoteRow key={n.id} note={n} style={{ color: 'gray' }} />
  ));
}`,
          codeLanguage: 'jsx',
          options: [
            { id: 'a', text: 'No. `style` is a new object on every render, so `Object.is` says it changed.' },
            { id: 'b', text: 'Yes. The style looks the same every time.', feedback: 'memo does not look inside objects. A new object is a different object.' },
            { id: 'c', text: 'Yes, because the key did not change.', feedback: 'Keys help React match rows. memo still compares every prop, and `style` is new.' },
          ],
          correct: ['a'],
          explanation: 'An object written inside the parent is new on every render. Make it once, outside the component, and memo can skip.',
        },
        {
          id: 'q3', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: `const a = { size: 2 };
const b = { size: 2 };
console.log(Object.is(a, b), Object.is(a.size, b.size));`,
          accept: ['false true'],
          explanation: '`a` and `b` are two different objects, so the first is false. Their `size` values are both the number 2, so the second is true.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept',
          prompt: 'When does useCallback actually help?',
          options: [
            { id: 'a', text: 'When the function is passed to a child wrapped in memo, so that child can skip.' },
            { id: 'b', text: 'Always, because it makes every function faster.', feedback: 'It does not make the function run faster. It only keeps the same function between renders.' },
            { id: 'c', text: 'When the function is only used inside the same component.', feedback: 'If nothing compares it, such as a memo child or the list of values given to useMemo, keeping the same function gains nothing.' },
          ],
          correct: ['a'],
          explanation: 'useCallback keeps the very same function. That only matters when something compares it, such as a memo child.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'A list shows 10,000 messages, and scrolling stutters. Each row is already simple. What helps most?',
          options: [
            { id: 'a', text: 'List virtualisation, so only the rows on screen are drawn.' },
            { id: 'b', text: 'Wrap each row in memo.', feedback: 'That helps when rows render again. But 10,000 rows still have to be drawn the first time.' },
            { id: 'c', text: 'Use useMemo for the array of messages.', feedback: 'Keeping the same array does not change how many rows are drawn.' },
          ],
          correct: ['a'],
          explanation: 'Drawing fewer rows is the biggest win for a very long list. Virtualisation draws only what you can see.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'App keeps `query` in state for a search box, and also draws a slow chart. Only the search box uses `query`, but every keystroke renders the chart. What is the simplest fix?',
          options: [
            { id: 'a', text: 'Move `query` into the search box component, so typing only renders the box.' },
            { id: 'b', text: 'Wrap App in memo.', feedback: 'memo skips renders that a parent causes. App renders because of its own state.' },
            { id: 'c', text: 'Keep `query` somewhere even higher up.', feedback: 'That would make even more of the app render. Move it down, not up.' },
          ],
          correct: ['a'],
          explanation: 'Moving state down to where it is used means less of the page renders. No memo needed.',
        },
      ],
    },
  ],
  masteryRequires: ['memo-model', 'performance-check'],
};

/* ================================================================== */
/* react.architecture                                                   */
/* ================================================================== */

/** For the checks of pull-out-logic: the ids of the visible notes, in order. */
const IDS = 'const ids = (notes, query, showDone, want, when) => { const r = visibleNotes(notes, { query: query, showDone: showDone }); must(Array.isArray(r), "It gave back " + show(r) + ", not an array."); const got = r.map((n) => n.id); must(show(got) === show(want), when + ", the ids should be " + show(want) + ". They are " + show(got) + "."); }; ';

const architecture: Lesson = {
  estimatedMinutes: 60,
  objectives: [
    { id: 'o1', text: 'Organise a React app into feature folders and a small shared ui folder.' },
    { id: 'o2', text: 'Separate presentational components from logic in custom hooks and plain functions.' },
    { id: 'o3', text: 'Choose one home for each kind of data: server data, shared state, local state and derived values.' },
    { id: 'o4', text: 'Judge a component design for growing lists of flags, or for abstraction that came too early.' },
  ],
  newTerms: [
    { term: 'feature folder', plain: 'A folder that holds everything for one feature of the app, such as notes: its components, hooks and plain functions.' },
    { term: 'presentational component', plain: 'A component that only turns props into what you see. It fetches nothing and owns no app data.' },
    { term: 'single source of truth', plain: 'Each piece of data has one owner. Everyone else reads it from there, instead of keeping their own copy.' },
    { term: 'derived value', plain: 'A value you can work out from other data, such as a count from a list. You calculate it while rendering, instead of storing it.' },
    { term: 'abstraction', plain: 'A general, reusable piece that hides the details, such as one component that can draw any table.' },
    { term: 'TanStack Query', plain: 'A library that fetches server data for components, and keeps one shared copy of it that it refreshes when needed.', concept: 'react-query' },
    { term: 'error boundary', plain: 'A component that catches a failure in the part of the page inside it, and shows a message instead of an empty page.', concept: 'error-boundaries' },
    { term: 'code splitting', plain: 'Cutting the app\'s JavaScript into smaller files, so each feature downloads only when it is first needed.', concept: 'code-splitting' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A well-run kitchen',
      intro: 'A kitchen that feeds hundreds of people a night is not a pile of pans. Every station, tool and order has its place. A growing React app needs the same kind of order.',
      pairs: [
        { icon: '🥗', everyday: 'A station for each kind of dish: salads, grill, desserts', idea: '[[feature folder|Feature folders]]: notes, settings, billing' },
        { icon: '🔪', everyday: 'A shared rack of knives and pans that every station uses', idea: 'A small ui folder of plain, shared components such as Button' },
        { icon: '📋', everyday: 'One order board that every cook reads', idea: 'A [[single source of truth]] for each piece of data' },
        { icon: '🍽️', everyday: 'One cook prepares the food, and another plates it nicely', idea: 'Logic in hooks and plain functions, display in [[presentational component|presentational components]]' },
        { icon: '🔥', everyday: 'A fire blanket at each station, so one burnt pan does not close the kitchen', idea: 'An [[error boundary]] around each feature' },
      ],
      limits: 'A kitchen is hard to rebuild once it is finished. Code is easy to move. You can start simple, and reorganise when the app grows and you know what it needs.',
    },
    {
      kind: 'text',
      heading: 'What architecture means here',
      body: 'Earlier lessons gave you the pieces: components, props, state, context, reducers and memo. Architecture is deciding where each piece goes, so the app stays easy to change as it grows.\n\nThere is no single right answer. One guide helps most: **things that change together should live together.**',
    },
    {
      kind: 'code',
      heading: 'Folders by feature',
      language: 'text',
      code: `src/
  features/
    notes/
      NotesPage.jsx
      NoteList.jsx
      NoteEditor.jsx
      useNotes.js
      filterNotes.js
    settings/
      SettingsPage.jsx
      ThemePicker.jsx
  ui/
    Button.jsx
    Modal.jsx
  App.jsx`,
      caption: 'Everything about notes lives in one folder. To change how notes work, you open one place. The ui folder only holds plain, shared pieces that know nothing about notes or settings.',
    },
    {
      kind: 'text',
      heading: 'By feature, not by kind',
      body: 'Many projects start with folders by kind of file: components, hooks, helpers. That is fine for a tiny app. As it grows, one change to notes means editing files in four folders.\n\nWith [[feature folder|feature folders]], a feature is easy to find, change or delete. Keep the shared ui folder small. Only move a piece there once two features really use it.',
    },
    {
      kind: 'text',
      heading: 'Three kinds of code',
      body: '- **[[presentational component|Presentational components]]** turn props into what you see. They are easy to reuse, and easy to check by giving them different props.\n- **Custom hooks** hold the logic that needs React, such as state, effects and fetching. A component calls the hook and gets back what it needs.\n- **Plain functions** hold rules that need no React at all: filtering, sorting, totals and reducers. They are the easiest code to check, because you just call them.',
    },
    {
      kind: 'code',
      heading: 'Before: one component does it all',
      language: 'jsx',
      code: `function NotesPage({ notes }) {
  const [query, setQuery] = useState('');

  const visible = notes.filter((n) => n.title.includes(query)); // a rule

  return (                                                      // display
    <div>
      <input value={query} onChange={(e) => setQuery(e.target.value)} />
      <ul>{visible.map((n) => <li key={n.id}>{n.title}</li>)}</ul>
    </div>
  );
}`,
      caption: 'This is fine while it is so small. But imagine ten rules and ten parts of display in here. To check one rule, you would have to open the page and type. So now we take it apart.',
    },
    {
      kind: 'code',
      heading: 'Logic and display, split apart',
      language: 'jsx',
      code: `// Plain function: no React. Easy to check by calling it.
function filterNotes(notes, query) {
  return notes.filter((n) => n.title.includes(query));
}

// Custom hook: the logic that needs React.
function useNoteSearch(notes) {
  const [query, setQuery] = useState('');
  const visible = useMemo(() => filterNotes(notes, query), [notes, query]);
  return { query: query, setQuery: setQuery, visible: visible };
}

// Presentational: props in, display out.
function NoteList({ notes }) {
  return <ul>{notes.map((n) => <li key={n.id}>{n.title}</li>)}</ul>;
}

// The feature component joins the pieces.
function NotesPage({ notes }) {
  const search = useNoteSearch(notes);
  return (
    <>
      <SearchBox value={search.query} onChange={search.setQuery} />
      <NoteList notes={search.visible} />
    </>
  );
}`,
      caption: 'Each piece has one job. You can check `filterNotes` with a few lists, reuse `useNoteSearch` on another screen, and draw NoteList with any notes.',
    },
    {
      kind: 'code',
      heading: 'Three tools for plain functions',
      language: 'js',
      code: `// 1. Ignore capital letters: make both texts small first
console.log("Buy MILK".toLowerCase());                    // buy milk
console.log("Buy MILK".toLowerCase().includes("milk"));   // true

// 2. Sort numbers, the biggest first. slice() makes a copy to sort.
const times = [100, 300, 200];
const newestFirst = times.slice().sort((a, b) => b - a);
console.log(newestFirst);   // [ 300, 200, 100 ]
console.log(times);         // [ 100, 300, 200 ]: unchanged

// 3. The same with objects: compare one property of each
const notes = [{ id: 1, time: 100 }, { id: 2, time: 300 }];
const sorted = notes.slice().sort((a, b) => b.time - a.time);
console.log(sorted[0].id);  // 2`,
      caption: '`sort` takes two items at a time, a and b, and asks your function which comes first. Above zero means: b comes first. So `b - a` puts the bigger one in front.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'sort changes the array itself',
      body: '`sort` does not give you a new array. It puts the old one in a new order. When that array belongs to your props or your state, you have just changed it behind the back of React.\n\nSo copy first: `notes.slice().sort(...)`. The results of `filter` and `map` are new arrays already, so you may sort those.',
    },
    {
      kind: 'steps',
      heading: 'One home for each kind of data',
      steps: [
        { title: 'Server data', detail: 'Kept by a server-data library such as [[TanStack Query]]. One shared copy, refreshed when needed, and never copied into a store as well.' },
        { title: 'State for one part of the screen', detail: 'Whether a menu is open, or the text in a field. Colocated in its component, or in that component\'s custom hook.' },
        { title: 'State that several components share', detail: 'Lifted to their closest shared parent. If it is big and changes in many ways, a reducer or a store.' },
        { title: 'App-wide values that rarely change', detail: 'The theme, the language, the signed-in user. These go in context.' },
        { title: 'Derived values', detail: 'Counts, totals and filtered lists are worked out while rendering, and never stored. A [[derived value]] can never disagree with its source.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Designing a component\'s props',
      body: 'A component\'s props are how the rest of the app uses it. Good props are few and clear.\n\nWatch out for flags that keep growing: `showIcon`, `iconLeft`, `big`, `danger`, `compact`. Each new need adds another one, and some mixes make no sense. Composition is often better. Let the caller pass in the pieces, as `children` or as elements in named props.',
    },
    {
      kind: 'code',
      heading: 'Flags versus pieces',
      language: 'jsx',
      code: `// Hard to grow: every new need adds another flag.
<Card title="Notes" showIcon iconLeft big danger />

// Easier: the caller passes the pieces in.
<Card title={<h2><NotesIcon /> Notes</h2>}>
  <NoteList notes={notes} />
</Card>

// Card only puts them in their places.
function Card({ title, children }) {
  return <section>{title}<div>{children}</div></section>;
}`,
      caption: 'The second Card does not need to know about icons at all. It places whatever title and content it is given.',
    },
    {
      kind: 'text',
      heading: 'Boundaries around features',
      body: 'Each feature should fail, and load, on its own.\n\n- Wrap each feature in an [[error boundary]]. If the chart widget breaks, the rest of the page keeps working.\n- Use [[code splitting]] for each feature screen. The settings code downloads only when someone opens Settings.',
    },
    {
      kind: 'pipeline',
      heading: 'Untangling one giant component',
      intro: 'NotesScreen has grown to 600 lines. It fetches notes, filters them, edits them and draws everything. Step through one safe way to untangle it.',
      stages: [
        { name: 'Find the jobs', detail: 'Read it and list what it does: fetching, filtering, editing and drawing. Each job is a candidate to move out.', view: 'NotesScreen.jsx   (600 lines)\n  fetches notes\n  filters and sorts\n  edits a note\n  draws everything' },
        { name: 'Pull out the rules', detail: 'Move the filtering and sorting into a plain function. Check it by calling it with a few lists.', view: 'filterNotes(notes, query)\n  → a new array\n  no React, no screen' },
        { name: 'Move server data to its library', detail: 'The fetching moves into a custom hook built on the server-data library. The copy kept in local state is deleted.', view: 'useNotes()\n  → { data, isPending, isError }' },
        { name: 'Split the display', detail: 'Cut the drawing into presentational components, each with clear props.', view: 'NoteList   ({ notes })\nNoteRow    ({ note, onOpen })\nSearchBox  ({ value, onChange })' },
        { name: 'Colocate the rest', detail: 'State that only the search needs moves into its hook. NotesScreen just joins the pieces.', view: 'NotesScreen.jsx   (40 lines)\n  useNotes()\n  useNoteSearch()\n  <SearchBox />  <NoteList />' },
        { name: 'Give it a home', detail: 'Everything moves into features/notes. Run the app after each step, so a mistake is easy to find.', view: 'features/notes/\n  NotesScreen.jsx\n  NoteList.jsx\n  useNotes.js\n  filterNotes.js' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Do not build for problems you do not have yet',
      body: 'It is tempting to make every component general and configurable from day one. But you cannot know yet which parts will need to vary. A wrong [[abstraction]] is harder to undo than some repeated code.\n\nA common rule: wait until you have written something similar three times. Then you know what the shared part really is.',
    },
    {
      kind: 'summary',
      points: [
        'Group code by feature. Keep a small shared ui folder for plain pieces that two features really use.',
        'Presentational components show things. Custom hooks hold the logic that needs React. Plain functions hold the rules.',
        'Give each piece of data one home: server data in its library, local state colocated, shared state lifted or in a store, app-wide values in context.',
        'Work out derived values while rendering, instead of storing a second copy.',
        'Prefer few props and composition over a growing list of flags. Do not abstract before you need to.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Organising a growing app only by kind of file: components, hooks, helpers.', why: 'One change to a feature means editing files scattered across many folders.', fix: 'Group the code by feature, with a small shared ui folder.' },
    { mistake: 'Keeping server data in a store and in the server-data library at the same time.', why: 'The two copies drift apart, and parts of the screen disagree.', fix: 'Give each piece of data a single owner, and read it from there.' },
    { mistake: 'Adding a new true-or-false prop for every new need.', why: 'The component fills up with flags, and some mixes of them make no sense.', fix: 'Let callers pass in pieces, as children or as elements in named props.' },
  ],
  realWorld: [
    'Large React apps often have a features folder, with one folder for each product area that one team looks after.',
    'A company design system is a very large ui folder: Button, Modal and Input, shared by every team.',
    'Teams that pull their rules out into plain functions can check them by calling them, without drawing any screen.',
  ],
  activities: [
    {
      kind: 'match',
      id: 'where-it-goes',
      title: 'Everything in Its Place',
      brief: 'Drop each piece of an app onto the kind of code where it belongs.',
      difficulty: 2,
      xp: 90,
      hints: [
        'Does it need React (state, effects, fetching)? Then it is a component or a hook. If not, it can be a plain function.',
        'Is it shared by several features and knows none of them? Then it belongs in ui.',
      ],
      targets: [
        { id: 'ui', label: 'The ui folder', detail: 'Plain, shared, knows no feature' },
        { id: 'feature', label: 'A feature folder component', detail: 'Belongs to one feature' },
        { id: 'hook', label: 'A custom hook', detail: 'Reusable logic that needs React' },
        { id: 'plain', label: 'A plain function', detail: 'A rule with no React at all' },
        { id: 'context', label: 'Context', detail: 'App-wide, rarely changes' },
      ],
      cards: [
        { id: 'c1', label: 'A Button used on every screen', targetId: 'ui', wrongFeedback: 'It is plain, and shared by every feature.' },
        { id: 'c2', label: 'A Modal box that both notes and settings open', targetId: 'ui', wrongFeedback: 'Two features use it, and it knows nothing about either one.' },
        { id: 'c3', label: 'The NoteEditor screen', targetId: 'feature', wrongFeedback: 'Only the notes feature uses it.' },
        { id: 'c4', label: 'Fetching the notes, with their loading and error state, used by three screens', targetId: 'hook', wrongFeedback: 'It needs React, and several screens reuse it. That is a custom hook.' },
        { id: 'c5', label: 'Working out a basket total from its items', targetId: 'plain', wrongFeedback: 'It is a rule about data. It needs no React at all.' },
        { id: 'c6', label: 'Sorting notes, newest first', targetId: 'plain', wrongFeedback: 'Sorting needs no React. A plain function is the easiest to check.' },
        { id: 'c7', label: 'The colour theme that most components read', targetId: 'context', wrongFeedback: 'Many components far apart read it, and it rarely changes.' },
      ],
    },
    {
      kind: 'code',
      id: 'rules-warmup',
      title: 'Warm-Up: Small Plain Functions',
      brief: 'Three rules from an app, each in its own plain function. You need no screen to check them.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: make both texts small: `return title.toLowerCase().includes(query.toLowerCase());`.',
        'Job 2: only the copy is missing. Put `.slice()` between `times` and `.sort(...)`.',
        'Job 3: start with `let total = 0;`. In a loop over items, add `item.price`. Return the total after the loop.',
      ],
      starterCode: `// 1. Give back true when the title contains the query.
//    Capital letters do not matter: "MILK" is found in "Buy milk".
function matches(title, query) {

}

// 2. Repair this one. The order is right, the newest time first.
//    But it also changes the array that it was given.
function newestFirst(times) {
  return times.sort((a, b) => b - a);
}

// 3. A derived value: add up the prices of all items.
//    Each item looks like { name: "Tea", price: 3 }.
function basketTotal(items) {

}

console.log(matches("Buy milk", "MILK"));

const times = [100, 300, 200];
console.log(newestFirst(times), "from", times);

console.log(basketTotal([{ name: "Tea", price: 3 }, { name: "Jam", price: 4 }]));
`,
      tests: [
        reactCheck('t1', 'matches ignores capital letters', 'gave(matches("Buy milk", "MILK"), true, "For \\"Buy milk\\" and \\"MILK\\", it"); gave(matches("Call Ada", "ada"), true, "For \\"Call Ada\\" and \\"ada\\", it"); gave(matches("Call Ada", "milk"), false, "For \\"Call Ada\\" and \\"milk\\", it");'),
        reactCheck('t2', 'newestFirst sorts a copy, and leaves the old array as it was', 'const old = [5, 9, 7]; gave(newestFirst(old), [9, 7, 5]); must(show(old) === show([5, 9, 7]), "The old array was changed: it is now " + show(old) + ".");'),
        reactCheck('t3', 'basketTotal adds up all prices', 'gave(basketTotal([{ name: "Tea", price: 3 }, { name: "Jam", price: 4 }]), 7, "For prices 3 and 4, it"); gave(basketTotal([]), 0, "For an empty basket, it");'),
      ],
      solution: `function matches(title, query) {
  return title.toLowerCase().includes(query.toLowerCase());
}

function newestFirst(times) {
  return times.slice().sort((a, b) => b - a);
}

function basketTotal(items) {
  let total = 0;
  for (const item of items) {
    total = total + item.price;
  }
  return total;
}

console.log(matches("Buy milk", "MILK"));

const times = [100, 300, 200];
console.log(newestFirst(times), "from", times);

console.log(basketTotal([{ name: "Tea", price: 3 }, { name: "Jam", price: 4 }]));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'pull-out-logic',
      title: 'Pull Out the Rules',
      brief: 'A notes screen mixes its rules with its drawing. Pull the rules out into one plain function, `visibleNotes(notes, options)`, that you can check just by calling it.',
      difficulty: 3,
      xp: 150,
      hints: [
        'Lower-case both sides before comparing: `n.title.toLowerCase().includes(options.query.toLowerCase())`.',
        'When `options.showDone` is false, `filter` out the notes where `n.done` is true.',
        '`sort` changes the array it is called on. Call it on a new array: the result of `filter` is new, or use `slice()` first.',
        'Newest first means the biggest `updatedAt` first: `.sort((a, b) => b.updatedAt - a.updatedAt)`.',
      ],
      starterCode: `// A note looks like { id: 1, title: 'Milk', done: false, updatedAt: 300 }.
// A bigger updatedAt means a more recent change.

// visibleNotes(notes, { query, showDone }) returns a NEW array:
//   1. Keep notes whose title includes query, ignoring upper and lower case.
//      (Turn both into lower case first: 'Milk'.toLowerCase() is 'milk'.)
//   2. If showDone is false, also drop the notes whose done is true.
//   3. Sort the result newest first (the biggest updatedAt first).
//   4. Never change the notes array you were given.
function visibleNotes(notes, options) {
  return notes.sort((a, b) => b.updatedAt - a.updatedAt);
}

const notes = [
  { id: 1, title: 'Buy milk', done: false, updatedAt: 100 },
  { id: 2, title: 'Call Ada', done: true, updatedAt: 300 },
  { id: 3, title: 'Milk the goat', done: false, updatedAt: 200 },
];
const shown = visibleNotes(notes, { query: 'milk', showDone: false });
console.log(shown.map((n) => n.id)); // should print [ 3, 1 ]
`,
      tests: [
        reactCheck('t1', 'Keeps only the notes whose title includes the query', IDS + 'ids([{ id: 1, title: "Buy milk", done: false, updatedAt: 1 }, { id: 2, title: "Call Ada", done: false, updatedAt: 2 }], "call", true, [2], "Of \\"Buy milk\\" and \\"Call Ada\\", with the query \\"call\\"");'),
        reactCheck('t2', 'Ignores upper and lower case', IDS + 'ids([{ id: 1, title: "Buy milk", done: false, updatedAt: 1 }, { id: 3, title: "Milk the goat", done: false, updatedAt: 2 }], "MILK", true, [3, 1], "Of \\"Buy milk\\" and \\"Milk the goat\\", with the query \\"MILK\\"");'),
        reactCheck('t3', 'Hides done notes when showDone is false', IDS + 'ids([{ id: 1, title: "A", done: true, updatedAt: 1 }, { id: 2, title: "B", done: false, updatedAt: 2 }], "", false, [2], "When note 1 is done and showDone is false");'),
        reactCheck('t4', 'Shows done notes when showDone is true', IDS + 'ids([{ id: 1, title: "A", done: true, updatedAt: 1 }, { id: 2, title: "B", done: false, updatedAt: 2 }], "", true, [2, 1], "When note 1 is done and showDone is true");'),
        reactCheck('t5', 'Sorts the result newest first', IDS + 'ids([{ id: 1, title: "a", done: false, updatedAt: 5 }, { id: 2, title: "b", done: false, updatedAt: 9 }, { id: 3, title: "c", done: false, updatedAt: 7 }], "", true, [2, 3, 1], "For the times 5, 9 and 7");'),
        reactCheck('t6', 'An empty query keeps every note', IDS + 'ids([{ id: 1, title: "a", done: false, updatedAt: 1 }, { id: 2, title: "b", done: false, updatedAt: 2 }], "", false, [2, 1], "For an empty query and two open notes");'),
        reactCheck('t7', 'Never changes the notes array it was given', 'const list = [{ id: 1, title: "a", done: false, updatedAt: 1 }, { id: 2, title: "b", done: false, updatedAt: 2 }]; const r = visibleNotes(list, { query: "", showDone: true }); must(r !== undefined, "It gave back undefined. Is there a return?"); must(list.length === 2 && list[0].id === 1, "The array it was given is now in another order."); must(r !== list, "It gave back the same array, not a new one.");'),
      ],
      solution: `function visibleNotes(notes, options) {
  const query = options.query.toLowerCase();
  const matching = notes.filter((n) => n.title.toLowerCase().includes(query));
  const shown = options.showDone ? matching : matching.filter((n) => !n.done);
  return shown.slice().sort((a, b) => b.updatedAt - a.updatedAt);
}

const notes = [
  { id: 1, title: 'Buy milk', done: false, updatedAt: 100 },
  { id: 2, title: 'Call Ada', done: true, updatedAt: 300 },
  { id: 3, title: 'Milk the goat', done: false, updatedAt: 200 },
];
const shown = visibleNotes(notes, { query: 'milk', showDone: false });
console.log(shown.map((n) => n.id)); // [ 3, 1 ]
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'architecture-check',
      title: 'Design Review',
      brief: 'Look at a few app designs, and decide what would make each one easier to change.',
      difficulty: 3,
      xp: 120,
      passThreshold: 0.8,
      hints: ['Things that change together should live together.', 'Every piece of data needs one owner.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'To change how notes are tagged, you edit files in components/, hooks/, helpers/ and reducers/. What would make the next change easier?',
          options: [
            { id: 'a', text: 'A features/notes folder that holds all the notes code.' },
            { id: 'b', text: 'One more folder, called tags/.', feedback: 'That adds a fifth place to look. Group the code by feature instead.' },
            { id: 'c', text: 'Putting all the code in one big file.', feedback: 'One file is easy to find, but hard to read and change. A feature folder keeps the code together and tidy.' },
          ],
          correct: ['a'],
          explanation: 'Things that change together should live together. A feature folder puts one change in one place.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'What is the problem with this Button design?',
          code: '<Button primary secondary small large outline iconLeft iconRight loading />',
          codeLanguage: 'jsx',
          options: [
            { id: 'a', text: 'It has a flag for every need, and some mixes, such as small and large, make no sense.' },
            { id: 'b', text: 'Buttons should never take props.', feedback: 'Props are fine. The trouble is a growing list of true-or-false flags.' },
            { id: 'c', text: 'Nothing: more options make it more reusable.', feedback: 'Each flag adds cases to handle and to check. A few clear props, or passing pieces in, work better as the app grows.' },
          ],
          correct: ['a'],
          explanation: 'Fewer, clearer props, such as `size="small"`, and passing an icon in as an element, keep the component simple.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'The notes list is kept by TanStack Query, and also copied into a store. After an edit, the sidebar shows the new title, but the main list shows the old one. What is the real problem?',
          options: [
            { id: 'a', text: 'There are two copies of the same data, with no single source of truth.' },
            { id: 'b', text: 'The sidebar renders too often.', feedback: 'How often it renders is not the problem. Two copies disagree.' },
            { id: 'c', text: 'The store needs a reducer.', feedback: 'A reducer would not stop the copies drifting apart. Keep the server data in one place.' },
          ],
          correct: ['a'],
          explanation: 'Server data should have one home: the server-data library. Every component reads it from there.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'Your app has one table. A teammate wants to spend a week on a general table that can sort, group, filter and edit anything. What do you suggest?',
          options: [
            { id: 'a', text: 'Build the one table you need now. Make it general once you have several real tables to learn from.' },
            { id: 'b', text: 'Build the general table first, to save time later.', feedback: 'You cannot know yet what later tables will need. A wrong abstraction is hard to undo.' },
            { id: 'c', text: 'Copy the table code into every new screen, forever.', feedback: 'Some repetition is fine at first. After three similar tables, pull out what they share.' },
          ],
          correct: ['a'],
          explanation: 'Wait until you have written something similar about three times. Then you know which parts really need to vary.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'A chart widget sometimes breaks on bad data, and then the whole page goes blank. What helps?',
          options: [
            { id: 'a', text: 'Wrap the chart feature in an error boundary, so only the chart shows an error message.' },
            { id: 'b', text: 'Wrap the chart in memo.', feedback: 'memo skips renders. It does not catch failures.' },
            { id: 'c', text: 'Move the chart into the ui folder.', feedback: 'Where the file lives does not change what happens when it breaks.' },
          ],
          correct: ['a'],
          explanation: 'An error boundary around each feature keeps one failure from taking down the whole page.',
        },
        {
          id: 'q6', type: 'choice', style: 'code-reading',
          prompt: 'The basket gains an item, but the count on screen stays the same. What is the best fix?',
          code: `function Basket({ items }) {
  const [count, setCount] = useState(items.length);
  return <p>{count} items</p>;
}`,
          codeLanguage: 'jsx',
          options: [
            { id: 'a', text: 'Delete the state, and work it out while rendering: `const count = items.length;`' },
            { id: 'b', text: 'Add an effect that copies `items.length` into `count`.', feedback: 'That works, but adds an extra render and a second copy. A derived value needs no state.' },
            { id: 'c', text: 'Pass the count in as a second prop.', feedback: 'Now two props must be kept in step. Work the count out from `items` instead.' },
          ],
          correct: ['a'],
          explanation: 'The count is a derived value. Working it out while rendering means it can never disagree with `items`.',
        },
      ],
    },
  ],
  masteryRequires: ['pull-out-logic', 'architecture-check'],
};

/** Lessons keyed by topic id. */
export const reactScaleLessons: Record<TopicId, Lesson> = {
  'react.state-management': stateManagement,
  'react.react-query': reactQuery,
  'react.lazy-loading': lazyLoading,
  'react.performance': reactPerformance,
  'react.architecture': architecture,
};
