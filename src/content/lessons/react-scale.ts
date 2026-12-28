import type { Lesson, TopicId } from '../types';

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
 *   "Strict Mode" and refs are not in the chain.
 * - react-query: server-vs-local-state only. No context, so the provider is
 *   described in plain words. "cache" is a new word (web.caching is not in the
 *   chain). `new QueryClient()` is not shown, because classes are not taught.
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

const stateManagement: Lesson = {
  estimatedMinutes: 35,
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
      body: 'Some state changes in many ways. A to-do list can have items added, ticked off and deleted. With useState, those updates end up scattered across many click handlers. It gets hard to see every way the list can change.\n\nA [[reducer]] puts all of them in one function. It takes the current state and an [[action]], and gives back the next state. React gives you `useReducer` to use one in a component.\n\nA reducer must be a pure function. It must never change the state it was given. Instead it builds a new array or object, often with [[spread]] `...`, `map` or `filter`.',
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
      caption: 'Each case returns a new array. `{ ...t, done: !t.done }` copies one to-do and flips `done`. An unknown action type is a bug, so the reducer stops with an error at once.',
    },
    {
      kind: 'code',
      heading: 'Using it in a component',
      language: 'jsx',
      code: `function TodoApp() {
  const [todos, dispatch] = useReducer(todosReducer, []);
  return (
    <button onClick={() => dispatch({ type: 'added', id: crypto.randomUUID(), text: 'Milk' })}>
      Add milk ({todos.length} so far)
    </button>
  );
}`,
      caption: '`useReducer` gives back the current state and a [[dispatch]] function. Calling `dispatch` with an action makes React run your reducer, keep the result and render again.',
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
      caption: 'Any component can call `useBasket` to read from the store. The function you pass it picks the part that component needs.',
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
        'An external store lets each component subscribe to just the part it needs. Many apps do not need one.',
        'Server data belongs in a tool built for server data, not in your own global state.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Putting every piece of state in a global store from day one.', why: 'Any component can change it, so bugs are hard to trace. More of the app renders on every change.', fix: 'Keep state local. Lift it up, or move it to context or a store, only when another component needs it.' },
    { mistake: 'Changing the old state inside a reducer, such as `todos.push(item); return todos;`.', why: 'React compares the old and new state with `Object.is`. It is the same array, so React may skip the update and the screen stays old.', fix: 'Return a new array or object, with `[...todos, item]`, `map` or `filter`.' },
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
        { id: 't1', description: '"added" puts the new to-do at the end, with done: false', assert: '(() => { const r = todosReducer([{ id: 1, text: "Milk", done: false }], { type: "added", id: 2, text: "Eggs" }); return r.length === 2 && r[0].id === 1 && r[1].id === 2 && r[1].text === "Eggs" && r[1].done === false; })()' },
        { id: 't2', description: '"added" gives back a new array and leaves the old one alone', assert: '(() => { const old = Object.freeze([]); const r = todosReducer(old, { type: "added", id: 1, text: "Tea" }); return r !== old && old.length === 0 && r.length === 1; })()' },
        { id: 't3', description: '"toggled" flips done for the matching to-do only', assert: '(() => { const r = todosReducer([{ id: 1, text: "A", done: false }, { id: 2, text: "B", done: false }], { type: "toggled", id: 2 }); return r.length === 2 && r[0].done === false && r[1].done === true && r[1].text === "B"; })()' },
        { id: 't4', description: '"toggled" never changes the old array or the old to-do', assert: '(() => { const a = Object.freeze({ id: 1, text: "A", done: false }); const old = Object.freeze([a]); const r = todosReducer(old, { type: "toggled", id: 1 }); return r !== old && a.done === false && r[0].done === true; })()' },
        { id: 't5', description: 'Toggling twice turns it back off', assert: '(() => { const once = todosReducer([{ id: 7, text: "A", done: false }], { type: "toggled", id: 7 }); return todosReducer(once, { type: "toggled", id: 7 })[0].done === false; })()' },
        { id: 't6', description: '"deleted" removes only the matching to-do', assert: '(() => { const r = todosReducer([{ id: 1, text: "A", done: false }, { id: 2, text: "B", done: false }], { type: "deleted", id: 1 }); return r.length === 1 && r[0].id === 2; })()' },
        { id: 't7', description: '"deleted" leaves the old array alone', assert: '(() => { const old = Object.freeze([Object.freeze({ id: 1, text: "A", done: false })]); const r = todosReducer(old, { type: "deleted", id: 1 }); return r !== old && old.length === 1 && r.length === 0; })()' },
        { id: 't8', description: 'An unknown action type stops with an Error', assert: '(() => { try { todosReducer([], { type: "renamed" }); return false; } catch (e) { return e instanceof Error; } })()' },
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
  estimatedMinutes: 35,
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
      kind: 'text',
      heading: 'What useQuery gives back',
      body: '- `data`: the data, once it has arrived.\n- `isPending`: true while there is no data yet, such as on the very first load.\n- `isError` and `error`: true, and the error itself, when fetching failed.\n- `isFetching`: true whenever a fetch is running, even a quiet refresh in the background.\n\nYour app sets up one query client once, at the top. It holds the cache that every component shares.',
    },
    {
      kind: 'text',
      heading: 'Query keys: a name for each piece of data',
      body: 'A [[query key]] is an array. Put in it every value that the query function uses, just like an effect lists its dependencies. `["notes", 42]` and `["notes", 7]` are two different entries.\n\nKeys are compared by what is inside them, not by which array they are. Two components that both write `["notes", 42]` share one cache entry.\n\nIf both ask at the same moment, only one request goes out. That is [[deduplication]].',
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
      body: 'Two settings control how long data lives. Both are in milliseconds.\n\n- **staleTime**: how long data counts as fresh. The default is 0, so data is stale as soon as it arrives. Fresh data is used as it is, with no refresh.\n- **gcTime**: how long data that no component uses stays in the cache. The default is 5 minutes. After that, the entry is removed.\n\nStale data is still shown at once. TanStack Query then fetches it again in the background at three moments. It does so when a component that uses it appears, when you come back to the window, and when the network reconnects.\n\nIn the browser, a failed fetch is tried 3 more times, with a longer wait before each try. Only then does `isError` become true.',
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
        { id: 't1', description: 'A missing entry is "missing"', assert: 'status(undefined, 5000, 0) === "missing"' },
        { id: 't2', description: 'With staleTime 0, data is stale as soon as it arrives', assert: 'status({ key: ["a"], data: 1, updatedAt: 1000, invalidated: false }, 1000, 0) === "stale"' },
        { id: 't3', description: 'Data younger than staleTime is fresh', assert: 'status({ key: ["a"], data: 1, updatedAt: 1000, invalidated: false }, 31000, 60000) === "fresh"' },
        { id: 't4', description: 'Data exactly staleTime old is stale', assert: 'status({ key: ["a"], data: 1, updatedAt: 1000, invalidated: false }, 61000, 60000) === "stale"' },
        { id: 't5', description: 'An invalidated entry is stale, even when it is young', assert: 'status({ key: ["a"], data: 1, updatedAt: 1000, invalidated: true }, 2000, 60000) === "stale"' },
        { id: 't6', description: 'invalidate with ["notes"] marks every notes entry, and returns how many', assert: '(() => { const c = [{ key: ["notes"], invalidated: false }, { key: ["notes", 1], invalidated: false }, { key: ["notes", 2], invalidated: false }, { key: ["users", 1], invalidated: false }]; const n = invalidate(c, ["notes"]); return n === 3 && c[0].invalidated && c[1].invalidated && c[2].invalidated && !c[3].invalidated; })()' },
        { id: 't7', description: 'A longer prefix only matches keys that start with all of it', assert: '(() => { const c = [{ key: ["notes"], invalidated: false }, { key: ["notes", 1], invalidated: false }, { key: ["notes", 1, "comments"], invalidated: false }, { key: ["notes", 2], invalidated: false }]; const n = invalidate(c, ["notes", 1]); return n === 2 && !c[0].invalidated && c[1].invalidated && c[2].invalidated && !c[3].invalidated; })()' },
        { id: 't8', description: 'When nothing matches, invalidate returns 0 and marks nothing', assert: '(() => { const c = [{ key: ["users", 1], invalidated: false }]; return invalidate(c, ["notes"]) === 0 && !c[0].invalidated; })()' },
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

const lazyLoading: Lesson = {
  estimatedMinutes: 30,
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
      kind: 'text',
      heading: 'Cut it into chunks',
      body: '[[code splitting|Code splitting]] cuts the app into smaller files called [[chunk|chunks]]. The first screen comes in the main chunk. Other screens come later, each in its own chunk, the first time someone opens them.\n\nYou mark where to cut with a [[dynamic import]]: `import("./Settings.jsx")`, written like a function call. The build tool puts that module, and code that only it uses, in a separate chunk. The chunk downloads only when that line runs.\n\nA chunk takes time to arrive, so `import()` cannot hand back the module at once. It gives back a [[promise]]: a ticket for the module, which arrives later.',
    },
    {
      kind: 'code',
      heading: 'lazy and Suspense',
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
      <Route path="/settings" element={<Suspense fallback={loading}><Settings /></Suspense>} />
      <Route path="/reports" element={<Suspense fallback={loading}><Reports /></Suspense>} />
    </Routes>
  );
}`,
      caption: '`lazy` takes a function that does the dynamic import. React calls that function the first time it needs to show Settings, and never again after that.',
    },
    {
      kind: 'text',
      heading: 'The rules of lazy',
      body: '- Call `lazy` once, at the top level of a module, never inside a component.\n- The module must have a default export that is a component: `export default function Settings() { … }`.\n- Somewhere above the lazy component, put a `<Suspense>` with a [[fallback]]. While the chunk downloads, React shows the fallback in its place.\n- One Suspense can cover many lazy screens. React uses the nearest one above the screen that is loading.\n- With a router, wrap each lazy screen in its own Suspense, as above. A Suspense that already shows a screen keeps showing it while the router moves on, so its fallback would never appear.',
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
        { id: 't1', description: 'Opening a screen whose chunk has not arrived shows "Loading..."', assert: 'open({ requested: [], ready: {} }, "settings") === "Loading..."' },
        { id: 't2', description: 'Opening it asks for its chunk', assert: '(() => { const a = { requested: [], ready: {} }; open(a, "settings"); return a.requested.length === 1 && a.requested[0] === "settings"; })()' },
        { id: 't3', description: 'Opening it twice before it arrives still asks only once', assert: '(() => { const a = { requested: [], ready: {} }; open(a, "settings"); open(a, "settings"); return a.requested.length === 1; })()' },
        { id: 't4', description: 'Once the chunk has arrived, open shows the screen', assert: '(() => { const a = { requested: [], ready: {} }; open(a, "settings"); arrive(a, "settings"); return open(a, "settings") === "<settings screen>"; })()' },
        { id: 't5', description: 'Opening a screen that has arrived asks for nothing new', assert: '(() => { const a = { requested: [], ready: {} }; open(a, "settings"); arrive(a, "settings"); open(a, "settings"); open(a, "settings"); return a.requested.length === 1; })()' },
        { id: 't6', description: 'preload asks for the chunk, and a later open does not ask again', assert: '(() => { const a = { requested: [], ready: {} }; preload(a, "reports"); const shown = open(a, "reports"); return shown === "Loading..." && a.requested.length === 1 && a.requested[0] === "reports"; })()' },
        { id: 't7', description: 'preload asks for nothing when the chunk has already arrived', assert: '(() => { const a = { requested: [], ready: { help: "<help screen>" } }; preload(a, "help"); return a.requested.length === 0; })()' },
        { id: 't8', description: 'Different screens each get their own request', assert: '(() => { const a = { requested: [], ready: {} }; open(a, "settings"); open(a, "reports"); return a.requested.length === 2 && a.requested[0] === "settings" && a.requested[1] === "reports"; })()' },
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
  estimatedMinutes: 35,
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
        { id: 't1', description: 'shallowEqual: the same keys and values give true', assert: 'shallowEqual({ a: 1, b: "x" }, { a: 1, b: "x" }) === true' },
        { id: 't2', description: 'shallowEqual: a different value gives false', assert: 'shallowEqual({ a: 1 }, { a: 2 }) === false' },
        { id: 't3', description: 'shallowEqual: a different number of keys gives false', assert: 'shallowEqual({ a: 1 }, { a: 1, b: 2 }) === false && shallowEqual({ a: 1, b: 2 }, { a: 1 }) === false' },
        { id: 't4', description: 'shallowEqual: two separate objects inside, even equal-looking ones, give false', assert: 'shallowEqual({ s: { c: 1 } }, { s: { c: 1 } }) === false' },
        { id: 't5', description: 'shallowEqual: the very same object inside gives true', assert: '(() => { const s = { c: 1 }; return shallowEqual({ s: s }, { s: s }) === true; })()' },
        { id: 't6', description: 'shallowEqual uses Object.is, like React: NaN matches NaN', assert: 'shallowEqual({ n: NaN }, { n: NaN }) === true' },
        { id: 't7', description: 'memo calls the component only once for the same props twice', assert: '(() => { let n = 0; const C = memo((p) => { n++; return p.title; }); C({ title: "A" }); C({ title: "A" }); return n === 1; })()' },
        { id: 't8', description: 'When memo skips, it gives back the remembered result', assert: '(() => { const C = memo((p) => "hi " + p.name); const r1 = C({ name: "Ada" }); const r2 = C({ name: "Ada" }); return r1 === "hi Ada" && r2 === "hi Ada"; })()' },
        { id: 't9', description: 'memo calls the component again when a prop changes', assert: '(() => { let n = 0; const C = memo((p) => { n++; return "hi " + p.name; }); C({ name: "Ada" }); const r = C({ name: "Bo" }); return n === 2 && r === "hi Bo"; })()' },
        { id: 't10', description: 'A new object prop on every call makes memo call the component every time', assert: '(() => { let n = 0; const C = memo((p) => { n++; return "x"; }); C({ style: { c: 1 } }); C({ style: { c: 1 } }); C({ style: { c: 1 } }); return n === 3; })()' },
        { id: 't11', description: 'Each memo component remembers its own props', assert: '(() => { let n = 0; const A = memo((p) => { n++; return p.v; }); const B = memo((p) => { n++; return p.v; }); A({ v: 1 }); B({ v: 1 }); A({ v: 1 }); B({ v: 1 }); return n === 2; })()' },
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

const architecture: Lesson = {
  estimatedMinutes: 40,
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
<Card title={<Title icon={<NotesIcon />}>Notes</Title>}>
  <NoteList notes={notes} />
</Card>`,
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
        { id: 't1', description: 'Keeps only the notes whose title includes the query', assert: 'JSON.stringify(visibleNotes([{ id: 1, title: "Buy milk", done: false, updatedAt: 1 }, { id: 2, title: "Call Ada", done: false, updatedAt: 2 }], { query: "call", showDone: true }).map((n) => n.id)) === "[2]"' },
        { id: 't2', description: 'Ignores upper and lower case', assert: 'JSON.stringify(visibleNotes([{ id: 1, title: "Buy milk", done: false, updatedAt: 1 }, { id: 3, title: "Milk the goat", done: false, updatedAt: 2 }], { query: "MILK", showDone: true }).map((n) => n.id)) === "[3,1]"' },
        { id: 't3', description: 'Hides done notes when showDone is false', assert: 'JSON.stringify(visibleNotes([{ id: 1, title: "A", done: true, updatedAt: 1 }, { id: 2, title: "B", done: false, updatedAt: 2 }], { query: "", showDone: false }).map((n) => n.id)) === "[2]"' },
        { id: 't4', description: 'Shows done notes when showDone is true', assert: 'visibleNotes([{ id: 1, title: "A", done: true, updatedAt: 1 }, { id: 2, title: "B", done: false, updatedAt: 2 }], { query: "", showDone: true }).length === 2' },
        { id: 't5', description: 'Sorts the result newest first', assert: 'JSON.stringify(visibleNotes([{ id: 1, title: "a", done: false, updatedAt: 5 }, { id: 2, title: "b", done: false, updatedAt: 9 }, { id: 3, title: "c", done: false, updatedAt: 7 }], { query: "", showDone: true }).map((n) => n.id)) === "[2,3,1]"' },
        { id: 't6', description: 'An empty query keeps every note', assert: 'visibleNotes([{ id: 1, title: "a", done: false, updatedAt: 1 }, { id: 2, title: "b", done: false, updatedAt: 2 }], { query: "", showDone: false }).length === 2' },
        { id: 't7', description: 'Never changes the notes array it was given', assert: '(() => { const list = Object.freeze([Object.freeze({ id: 1, title: "a", done: false, updatedAt: 1 }), Object.freeze({ id: 2, title: "b", done: false, updatedAt: 2 })]); const r = visibleNotes(list, { query: "", showDone: true }); return r !== list && list[0].id === 1 && r[0].id === 2; })()' },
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
