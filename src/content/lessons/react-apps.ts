import type { Lesson, TopicId } from '../types';
import { givesBack, holds } from './fund-kit';
import { reactCheck } from './react-kit';

/**
 * Lessons for: react.routing, react.forms, react.api-integration, react.server-vs-local-state, react.error-boundaries.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). Each
 * lesson only uses ideas from its own topic and its prerequisites; `npm test`
 * checks this, and runs every trace and code lab.
 *
 * Prerequisite chains worth knowing while editing:
 * - routing needs only components: no props, state, hooks or events. "hook"
 *   is a new word there, and HTTP words (status codes) are avoided.
 * - forms adds state and fe.forms (events, FormData), but not js.copying or
 *   any validation topic, so "spread" and "validation" are new words.
 * - api-integration adds effects and async/await, but not HTTP, JSON, events
 *   or rendering, so "API", "JSON", "status code", "event handler" and
 *   "Strict Mode" are new words.
 * - server-vs-local-state sits on api-integration: "cache" is a new word,
 *   and no Map, Date or context.
 * - error-boundaries needs only components and error handling: "props",
 *   "class", "this", "event handler", "setTimeout" and "asynchronous" are
 *   new words. No recursion in its lab.
 */

/* ================================================================== */
/* react.routing                                                        */
/* ================================================================== */

const routing: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Explain why a single-page app still changes the address when the screen changes.' },
    { id: 'o2', text: 'Read a list of React Router routes and predict which component shows for an address.' },
    { id: 'o3', text: 'Read a route parameter such as :id with useParams, and remember that it is text.' },
    { id: 'o4', text: 'Fix links that reload the whole app, and a server that answers "Not Found" on refresh.' },
  ],
  newTerms: [
    { term: 'single-page app', plain: 'A web app that loads one HTML page once. After that, JavaScript swaps what is on screen instead of loading new pages.' },
    { term: 'path', plain: 'The part of a web address after the site name, such as /notes/42. It says which screen you want.' },
    { term: 'route', plain: 'A rule that pairs a path pattern, such as /notes/:id, with the component to show for it.' },
    { term: 'router', plain: 'The part of an app that reads the address, finds the matching route and shows its component.' },
    { term: 'React Router', plain: 'The most widely used router for React. It gives you Routes, Route, Link and a few helper functions.' },
    { term: 'History API', plain: 'The browser\'s built-in tools for changing the address without loading a page. `history.pushState` adds a new entry to the Back button\'s list.', concept: 'api' },
    { term: 'route parameter', plain: 'A part of a path pattern that starts with a colon, such as :id. It matches any text, and the router hands you that text.' },
    { term: 'hook', plain: 'A special React function whose name starts with use, such as useParams. Call it at the top of your component, never inside an if or a loop.', concept: 'hooks' },
    { term: 'catch-all route', plain: 'A route with the path "*". It matches any address that no other route matched, so it can show a "Page not found" screen.' },
    { term: 'server fallback', plain: 'A server setting that sends the app\'s index.html for every path it has no file for. The router in the browser then picks the screen.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A router is like the directory board in an office building',
      intro: 'Picture a big office building with one front door. A board in the lobby says which room is where. A single-page app works the same way.',
      pairs: [
        { icon: '🏢', everyday: 'One building with one front door', idea: 'A [[single-page app]]: one HTML page, loaded once' },
        { icon: '📋', everyday: 'The lobby board: "Notes, room 42"', idea: 'The [[route|routes]]: each [[path]] paired with a component' },
        { icon: '🚶', everyday: 'Walking between rooms without leaving the building', idea: 'A `<Link>`: a new screen, without loading a new page' },
        { icon: '🔢', everyday: 'The room number on your visitor pass', idea: 'A [[route parameter]]: the 42 in /notes/42' },
        { icon: '🚧', everyday: 'A sign that says "No such room, ask at the desk"', idea: 'The [[catch-all route]]: a "Page not found" screen' },
        { icon: '📮', everyday: 'The front desk takes every visitor in, whatever room they ask for', idea: 'The [[server fallback]]: index.html for every app path' },
      ],
      limits: 'Rooms in a building exist before you arrive. In an app, the router builds each screen only when you ask for it. And the address is just text: the router reads it to choose a component.',
    },
    {
      kind: 'text',
      heading: 'One page, many screens',
      body: 'On an old-style website, every click loads a brand-new HTML page from the server. Everything on screen is cleared and built again.\n\nA [[single-page app]] loads one HTML page, once. After that, JavaScript swaps components in and out. It is faster, and nothing you typed is lost between screens.\n\nThe address must still change with the screen. Without that, three things break:\n\n- You cannot share or bookmark a link to one screen.\n- The Back button leaves the app instead of going to the last screen.\n- Refreshing the page always lands you on the first screen.',
    },
    {
      kind: 'text',
      heading: 'Changing the address without loading a page',
      body: 'The browser has tools for this, called the [[History API]]. `history.pushState` changes the address bar and adds an entry to the Back button\'s list. It does not ask the server for anything.\n\nWhen you press Back, the browser changes the address again and tells the page. The [[router]] notices, reads the new [[path]] and shows the matching screen.',
    },
    {
      kind: 'code',
      heading: 'The browser\'s own tool',
      language: 'js',
      code: '// Change the address to /notes/42, without loading a page\nhistory.pushState({}, "", "/notes/42");\n\nconsole.log(location.pathname); // "/notes/42"',
      caption: 'You rarely call this yourself. A router calls it for you, then shows the right component.',
    },
    {
      kind: 'text',
      heading: 'Routes in React Router',
      body: '[[React Router]] is the router most React apps use. You list your [[route|routes]] inside `<Routes>`. Each `<Route>` has a `path` and an `element`: the component to show for that path.\n\nFor moving between screens, use `<Link to="/notes">` instead of `<a href="/notes">`. A Link still draws a real `<a>` element. But when you click it, it stops the browser loading a new page. It changes the address with the History API, and the router swaps the screen.',
    },
    {
      kind: 'steps',
      heading: 'One route, piece by piece',
      steps: [
        { title: '`<Route`', detail: 'One line of the lobby board: this address, that screen.' },
        { title: '`path="/notes"`', detail: 'The address this route is for.' },
        { title: '`element={<NoteList />}`', detail: 'What to show there. The curly braces hold JSX: your own component.' },
        { title: '`/>`', detail: 'A route has nothing inside it here, so it closes itself.' },
      ],
    },
    {
      kind: 'code',
      heading: 'An app with four routes',
      language: 'jsx',
      code: 'import { BrowserRouter, Routes, Route, Link } from "react-router";\n\nfunction App() {\n  return (\n    <BrowserRouter>\n      <nav>\n        <Link to="/">Home</Link>\n        <Link to="/notes">Notes</Link>\n      </nav>\n      <Routes>\n        <Route path="/" element={<Home />} />\n        <Route path="/notes" element={<NoteList />} />\n        <Route path="/notes/:id" element={<Note />} />\n        <Route path="*" element={<NotFound />} />\n      </Routes>\n    </BrowserRouter>\n  );\n}',
      caption: 'BrowserRouter watches the address. Routes shows the one Route that matches. The nav sits outside Routes, so it stays on screen for every path. Older code imports from "react-router-dom" instead.',
    },
    {
      kind: 'pipeline',
      heading: 'What happens when you click a Link',
      intro: 'Step through one click on "Note 42", from the click to the new screen.',
      stages: [
        { name: 'You click the link', detail: 'You click "Note 42" in the list. It is a real `<a href="/notes/42">`, drawn by `<Link>`.', view: 'address:  /notes\nscreen:   <NoteList />\nclick →   Note 42' },
        { name: 'No new page', detail: 'Normally the browser would ask the server for a new page. Link stops that from happening.', view: 'server request:  none\npage:            still loaded' },
        { name: 'The address changes', detail: 'Link calls `history.pushState`. The address bar now says /notes/42, and the Back button has a new entry.', view: 'address:  /notes/42\nBack →    /notes' },
        { name: 'The router matches', detail: 'The router compares the new path with every route. /notes/:id matches, with id = "42".', view: '/             ✘\n/notes        ✘\n/notes/:id    ✔  id = "42"\n*             (only if nothing else)' },
        { name: 'The new screen', detail: 'React swaps `<NoteList />` for `<Note />`. The nav is outside Routes, so it stays exactly as it was.', view: 'address:  /notes/42\nscreen:   <nav> + <Note />' },
      ],
    },
    {
      kind: 'trace',
      heading: 'How a router compares a path',
      intro: 'A small model in plain JavaScript. `split("/")` cuts a text at every slash and gives back an array of the parts. Then the parts are compared, one pair at a time.',
      code: `const pattern = "/notes/:id".split("/");
const path = "/notes/42".split("/");
console.log(pattern);
console.log(path);
console.log(pattern[1] === path[1]);
console.log(pattern[2].startsWith(":"));
console.log(pattern[2].slice(1), "is", path[2]);`,
      steps: [
        { line: 1, say: 'Cut the pattern at every slash.', vars: { pattern: '[ "", "notes", ":id" ]' } },
        { line: 2, say: 'Cut the address in the same way.', vars: { pattern: '[ "", "notes", ":id" ]', path: '[ "", "notes", "42" ]' } },
        { line: 3, say: 'There are three parts. The first is an empty text, because nothing stands before the first slash.', vars: { pattern: '[ "", "notes", ":id" ]', path: '[ "", "notes", "42" ]' }, out: '[ "", "notes", ":id" ]' },
        { line: 4, say: 'The address has three parts too. With a different number, the route could not match.', vars: { pattern: '[ "", "notes", ":id" ]', path: '[ "", "notes", "42" ]' }, out: '[ "", "notes", "42" ]' },
        { line: 5, say: 'An ordinary part must be exactly the same. "notes" is "notes", so this pair fits.', vars: { pattern: '[ "", "notes", ":id" ]', path: '[ "", "notes", "42" ]' }, out: 'true' },
        { line: 6, say: '`startsWith(":")` asks whether the text begins with a colon. It does, so this part fits anything.', vars: { pattern: '[ "", "notes", ":id" ]', path: '[ "", "notes", "42" ]' }, out: 'true' },
        { line: 7, say: '`slice(1)` gives the text without its first character: "id". So the router remembers that id is "42".', vars: { pattern: '[ "", "notes", ":id" ]', path: '[ "", "notes", "42" ]' }, out: 'id is 42' },
      ],
    },
    {
      kind: 'text',
      heading: 'Reading the id from the address',
      body: 'In `/notes/:id`, the `:id` part is a [[route parameter]]. It matches any text in that place: /notes/42, /notes/7 or /notes/shopping.\n\nInside the screen, call `useParams()`. It gives back an object with one property per parameter. On /notes/42 that is `{ id: "42" }`.\n\n`useParams` is a [[hook]]: a special React function whose name starts with use. Call it at the top of your component, not inside an `if`.',
    },
    {
      kind: 'code',
      heading: 'A screen that reads its parameter',
      language: 'jsx',
      code: 'import { useParams } from "react-router";\n\nfunction Note() {\n  const params = useParams(); // on /notes/42: { id: "42" }\n  const id = Number(params.id); // parameters are always text\n  return <h1>Note number {id}</h1>;\n}',
      caption: 'Parameters always arrive as text, because the address is text. Turn them into a number with Number() before you compare them with numbers.',
    },
    {
      kind: 'code',
      heading: 'For the exercise: fill an object as you go',
      language: 'js',
      code: `const params = {};        // an empty object
const name = "id";

params[name] = "42";      // the name of the property is in a variable
console.log(params);      // { id: "42" }
console.log(params.id);   // 42`,
      caption: 'Square brackets use the value of the variable as the name. `params.name = "42"` would make a property called "name" instead. A router fills its params object in this way.',
    },
    {
      kind: 'text',
      heading: 'When no route matches',
      body: 'People mistype addresses, and old links point to screens that are gone. The [[catch-all route]] `path="*"` matches any address that no other route matched.\n\nIts place in the list does not matter. React Router picks the route that fits the address most exactly, so "*" only wins when nothing else does.',
    },
    {
      kind: 'text',
      heading: 'Screens inside screens',
      body: 'Sometimes one part should stay while another part changes. Think of a list of notes on the left, and the open note on the right.\n\nFor this, put a route inside another route. The outer component shows an `<Outlet />`. That is an empty place, which the router fills with the inner screen.',
    },
    {
      kind: 'code',
      heading: 'A list that stays, a note that changes',
      language: 'jsx',
      code: `function NotesLayout() {
  return (
    <div>
      <NoteList />
      <Outlet />
    </div>
  );
}

// Inside <Routes>:
<Route path="/notes" element={<NotesLayout />}>
  <Route path=":id" element={<Note />} />
</Route>`,
      caption: 'The inner path continues the outer one, so together they mean /notes/:id. On /notes/42 you see the list and note 42. On /notes you see only the list, and the Outlet stays empty.',
    },
    {
      kind: 'text',
      heading: 'Changing the screen from your code',
      body: 'Sometimes nobody clicks a link, and the screen must change anyway. After a note is saved, for example, you want to go back to the list.\n\nThe [[hook]] `useNavigate()` gives you a function for that. Call it `navigate`. Then `navigate("/notes")` does the same as a click on a Link to /notes.',
    },
    {
      kind: 'sequence',
      heading: 'Refreshing /notes/42',
      intro: 'Links work, but what happens when someone refreshes the page or opens a shared link? Step through it, first without a server fallback, then with one.',
      lanes: [
        { id: 'browser', label: 'Browser', icon: '🖥️', sub: 'address: /notes/42' },
        { id: 'server', label: 'Server', icon: '🗄️', sub: 'has index.html and the app\'s code' },
      ],
      steps: [
        { from: 'browser', to: 'server', label: 'Send me /notes/42', note: 'A refresh clears the page. The browser asks the server for the path in the address bar.' },
        { from: 'server', label: 'Looks for a file called notes/42', note: 'Without a fallback, the server looks for a file at that path. The screen only exists inside the app, so there is no such file.' },
        { from: 'server', to: 'browser', label: 'Not Found', note: 'The visitor sees the server\'s error page. The app never even starts.', tone: 'bad' },
        { from: 'browser', to: 'server', label: 'Send me /notes/42 (again)', note: 'Now the server has a [[server fallback]]: for any path it has no file for, it sends index.html.' },
        { from: 'server', to: 'browser', label: 'index.html', note: 'The same one page as always. It loads the app\'s code.', tone: 'good' },
        { from: 'browser', label: 'Router reads /notes/42', note: 'The app starts. The router reads the address and shows Note 42.', tone: 'good' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Use Link for screens inside your app',
      body: 'A plain `<a href="/settings">` makes the browser load the whole page again. The app starts from scratch: anything typed is lost, and everything is downloaded again.\n\nUse `<Link to="/settings">` for screens inside your app. Keep `<a href>` for links to other websites.',
    },
    {
      kind: 'summary',
      points: [
        'A single-page app loads one page, then swaps screens with JavaScript. The address still changes, so links, bookmarks and Back keep working.',
        'A router pairs paths with components. In React Router you write `<Route path="/notes" element={<NoteList />} />` inside `<Routes>`.',
        'Use `<Link to>` for screens inside the app. A plain `<a href>` reloads the whole app.',
        'A route parameter such as :id matches any text. `useParams()` gives it to you, always as text.',
        'The server must send index.html for every app path. Without that fallback, a refresh shows "Not Found".',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Using `<a href="/notes">` to move between screens of your own app.', why: 'The browser loads the whole page again. The app restarts, so anything typed or opened is lost.', fix: 'Use `<Link to="/notes">`. Keep `<a href>` for other websites.' },
    { mistake: 'Putting the app online without a server fallback.', why: 'Clicking links works, because no page is loaded. But a refresh or a shared link asks the server for /notes/42, and it has no such file.', fix: 'Set the host to send index.html for every path it has no file for. Most hosts have a setting for single-page apps.' },
    { mistake: 'Comparing a route parameter with a number: `params.id === 42`.', why: 'The address is text, so `params.id` is the text "42". Text is never === to a number.', fix: 'Turn it into a number first: `Number(params.id) === 42`.' },
  ],
  realWorld: [
    'Email apps change the address for every message you open, so you can bookmark one message or send its link to a colleague.',
    'A Link draws a real `<a>`, so a middle-click or Ctrl+click still opens that screen in a new tab.',
    'Shops use a catch-all route to show a friendly "We cannot find that page" screen with a search box.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'routing-warmup',
      title: 'Warm-Up: Take a Path Apart',
      brief: 'Four one-line jobs with addresses. They are the parts of the router that you build in the next exercise.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `return path.split("/");`.',
        'Job 2: `return part.startsWith(":");`. It is already true or false, so no if is needed.',
        'Job 3: `slice(1)` leaves out the first character: `return part.slice(1);`.',
        'Job 4: turn the text into a number before you compare: `return Number(params.id) === 42;`.',
      ],
      starterCode: `// 1. Cut the path at every slash, and give back the parts.
//    "/notes/42" gives ["", "notes", "42"].
function partsOf(path) {

}

// 2. Give back true when a part of a pattern begins with a colon.
//    ":id" gives true, "notes" gives false.
function isParameter(part) {

}

// 3. Give back the name of a parameter, without the colon.
//    ":id" gives "id".
function nameOf(part) {

}

// 4. Repair this one. params is what useParams() gives on /notes/42.
//    It should be true for note 42, but it is always false. Why?
function isNote42(params) {
  return params.id === 42;
}

console.log(partsOf("/notes/42"));
console.log(isParameter(":id"), isParameter("notes"));
console.log(nameOf(":id"));
console.log(isNote42({ id: "42" }));
`,
      tests: [
        givesBack('t1', 'partsOf("/users/7/edit")', ['', 'users', '7', 'edit']),
        reactCheck('t2', 'isParameter is true for ":id" and false for "notes"', 'gave(isParameter(":id"), true, "For \\":id\\", it"); gave(isParameter("notes"), false, "For \\"notes\\", it");'),
        givesBack('t3', 'nameOf(":noteId")', 'noteId'),
        reactCheck('t4', 'isNote42 is true on /notes/42 and false on /notes/7', 'gave(isNote42({ id: "42" }), true, "For { id: \\"42\\" }, it"); gave(isNote42({ id: "7" }), false, "For { id: \\"7\\" }, it");'),
      ],
      solution: `function partsOf(path) {
  return path.split("/");
}

function isParameter(part) {
  return part.startsWith(":");
}

function nameOf(part) {
  return part.slice(1);
}

function isNote42(params) {
  return Number(params.id) === 42;
}

console.log(partsOf("/notes/42"));
console.log(isParameter(":id"), isParameter("notes"));
console.log(nameOf(":id"));
console.log(isNote42({ id: "42" }));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'route-matcher',
      title: 'Build a Tiny Router',
      brief: 'Write the heart of a router in plain JavaScript: `matchRoute` compares a path pattern with an address, and `findScreen` picks the screen to show. It is a small model of what React Router does for you.',
      difficulty: 3,
      xp: 150,
      hints: [
        '`"/notes/42".split("/")` gives `["", "notes", "42"]`. Split the pattern the same way, then compare the two arrays part by part.',
        'If the two arrays have different lengths, there is no match: give back null straight away.',
        'For a part that starts with ":", store the address part in params: `params[part.slice(1)] = pathParts[i];`. Any other part must be exactly equal.',
        'In findScreen, remember the "*" route\'s screen as you go, but do not return it. Return it only after the loop, when nothing else matched.',
      ],
      starterCode: '// 1. matchRoute(pattern, path)\n//    Split both at "/". If they have a different number of parts, give back null.\n//    A pattern part that starts with ":" matches anything: store it in params.\n//    Every other part must be exactly equal, or give back null.\n//    At the end, give back params ({} when the pattern has no parameters).\nfunction matchRoute(pattern, path) {\n  // your code here\n}\n\n// 2. findScreen(routes, path)\n//    routes is an array of { path, screen }.\n//    Give back the screen of the first route that matches.\n//    If none matches, give back the screen of the route whose path is "*".\nfunction findScreen(routes, path) {\n  // your code here\n}\n\nconsole.log(matchRoute("/notes/:id", "/notes/42")); // { id: "42" }\nconsole.log(matchRoute("/notes/:id", "/about"));    // null\n',
      tests: [
        givesBack('t1', 'matchRoute("/notes/:id", "/notes/42")', { id: '42' }, '/notes/:id matches /notes/42 and gives { id: "42" }'),
        reactCheck('t2', 'The parameter is text, not a number', 'const p = matchRoute("/notes/:id", "/notes/42"); must(p !== undefined && p !== null, "It gave back " + show(p) + ", so there is no id to look at."); must(typeof p.id === "string", "id is " + show(p.id) + ", which is not text.");'),
        reactCheck('t3', 'A different number of parts gives null: /notes/:id does not match /notes', 'gave(matchRoute("/notes/:id", "/notes"), null, "For /notes, it"); gave(matchRoute("/notes/:id", "/notes/42/edit"), null, "For /notes/42/edit, it");'),
        reactCheck('t4', 'Fixed parts must be equal: /about matches /about, but not /contact', 'gave(matchRoute("/about", "/about"), {}, "For the pattern /about and the address /about, it"); gave(matchRoute("/about", "/contact"), null, "For the pattern /about and the address /contact, it");'),
        reactCheck('t5', 'Two parameters are both read', 'const p = matchRoute("/users/:userId/notes/:noteId", "/users/7/notes/3"); must(p !== undefined && p !== null, "It gave back " + show(p) + "."); must(p.userId === "7" && p.noteId === "3", "For /users/7/notes/3, it gave back " + show(p) + ".");'),
        reactCheck('t6', 'findScreen picks the screen of the route that matches', 'gave(findScreen([{ path: "/", screen: "Home" }, { path: "/notes/:id", screen: "Note" }, { path: "*", screen: "NotFound" }], "/notes/9"), "Note", "For /notes/9, it");'),
        reactCheck('t7', 'The "*" route is only used when nothing else matches, even when it is listed first', 'const routes = [{ path: "*", screen: "NotFound" }, { path: "/", screen: "Home" }, { path: "/notes", screen: "NoteList" }]; gave(findScreen(routes, "/notes"), "NoteList", "For /notes, it"); gave(findScreen(routes, "/nope"), "NotFound", "For /nope, it");'),
      ],
      solution: 'function matchRoute(pattern, path) {\n  const patternParts = pattern.split("/");\n  const pathParts = path.split("/");\n  if (patternParts.length !== pathParts.length) {\n    return null;\n  }\n  const params = {};\n  for (let i = 0; i < patternParts.length; i++) {\n    const part = patternParts[i];\n    if (part.startsWith(":")) {\n      params[part.slice(1)] = pathParts[i];\n    } else if (part !== pathParts[i]) {\n      return null;\n    }\n  }\n  return params;\n}\n\nfunction findScreen(routes, path) {\n  let notFound = null;\n  for (const route of routes) {\n    if (route.path === "*") {\n      notFound = route.screen;\n    } else if (matchRoute(route.path, path) !== null) {\n      return route.screen;\n    }\n  }\n  return notFound;\n}\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'routing-check',
      title: 'Which Screen Shows?',
      brief: 'Read routes and addresses, and say what the app and the server will do.',
      difficulty: 2,
      xp: 120,
      passThreshold: 0.8,
      hints: ['A route parameter matches any text in its place, and always gives you text.', 'A refresh always asks the server for the path in the address bar.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'These are the app\'s routes. The address is /notes/7. Which component shows, and what does `useParams()` give it?',
          code: '<Routes>\n  <Route path="/" element={<Home />} />\n  <Route path="/notes" element={<NoteList />} />\n  <Route path="/notes/:id" element={<Note />} />\n  <Route path="*" element={<NotFound />} />\n</Routes>',
          codeLanguage: 'jsx',
          options: [
            { id: 'a', text: '<Note />, with { id: "7" }' },
            { id: 'b', text: '<Note />, with { id: 7 }', feedback: 'Right component, but the address is text. The parameter is the text "7".' },
            { id: 'c', text: '<NoteList />, because the path starts with /notes', feedback: '/notes only matches the address /notes exactly. /notes/7 has one more part.' },
            { id: 'd', text: '<NotFound />', feedback: '/notes/:id matches /notes/7, so the catch-all route is not needed.' },
          ],
          correct: ['a'],
          explanation: '/notes/:id matches /notes/7, with id set to the text "7". The "*" route only wins when nothing else matches.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'Same routes as before. The address is /notes/7/edit. Which component shows?',
          code: '<Route path="/notes/:id" element={<Note />} />\n<Route path="*" element={<NotFound />} />',
          codeLanguage: 'jsx',
          options: [
            { id: 'a', text: '<Note />, with id "7"', feedback: '/notes/:id has three parts. /notes/7/edit has four, so it does not match.' },
            { id: 'b', text: '<Note />, with id "7/edit"', feedback: 'A parameter matches only one part of the path, between two slashes.' },
            { id: 'c', text: '<NotFound />' },
          ],
          correct: ['c'],
          explanation: 'No route has four parts, so only the catch-all route "*" matches. Add a route such as /notes/:id/edit for that screen.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'Someone is halfway through typing a note. They click `<a href="/settings">` in the app\'s menu. What happens?',
          options: [
            { id: 'a', text: 'The browser loads the whole page again. The app restarts and the typing is lost.' },
            { id: 'b', text: 'The router swaps the screen and keeps the typing.', feedback: 'That is what `<Link>` does. A plain `<a href>` makes the browser load a new page.' },
            { id: 'c', text: 'Nothing: plain links do not work in React.', feedback: 'They work, for other websites. Inside the app they reload everything.' },
          ],
          correct: ['a'],
          explanation: 'A plain `<a href>` asks the server for a new page, so the app starts from scratch. `<Link to="/settings">` changes the screen without a reload.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'On the live site, clicking around works fine. But refreshing on /notes/7 shows the server\'s "Not Found" page. What is wrong?',
          options: [
            { id: 'a', text: 'The server has no fallback that sends index.html for app paths' },
            { id: 'b', text: 'The /notes/:id route is missing', feedback: 'Clicking to note 7 works, so the route is there. The app never even starts after the refresh.' },
            { id: 'c', text: 'The links should be plain `<a href>` links', feedback: 'That would make every click reload the page, and every click would fail the same way.' },
          ],
          correct: ['a'],
          explanation: 'A refresh asks the server for /notes/7. Without a fallback, it looks for a file with that name and finds none. With a fallback, it sends index.html, and the router shows note 7.',
        },
        {
          id: 'q5', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? Type each printed line, with a space between them.',
          code: 'const params = { id: "42" }; // what useParams gives on /notes/42\nconsole.log(params.id === 42);\nconsole.log(Number(params.id) === 42);',
          accept: ['false true', 'false, true'],
          explanation: '`params.id` is the text "42", which is never === to the number 42. After `Number(...)`, it is the number 42.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept',
          prompt: 'A single-page app never loads a second page. Select ALL the reasons it should still change the address for each screen.',
          options: [
            { id: 'a', text: 'So people can bookmark or share a link to one screen' },
            { id: 'b', text: 'So the Back button goes to the previous screen' },
            { id: 'c', text: 'So a refresh shows the same screen again' },
            { id: 'd', text: 'So the app downloads its code faster', feedback: 'Changing the address does not change how fast the code downloads.' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: 'The address is how the browser remembers where you are. Links, bookmarks, Back and refresh all rely on it.',
        },
      ],
    },
  ],
  masteryRequires: ['route-matcher', 'routing-check'],
};

/* ================================================================== */
/* react.forms                                                          */
/* ================================================================== */

const forms: Lesson = {
  estimatedMinutes: 55,
  objectives: [
    { id: 'o1', text: 'Build a controlled input from `value` and `onChange`, and explain who holds its value.' },
    { id: 'o2', text: 'Choose between a controlled and an uncontrolled field for a given form.' },
    { id: 'o3', text: 'Update one field of a form object by making a new object, without changing the old one.' },
    { id: 'o4', text: 'Fix a field that will not change, and a field that switches from uncontrolled to controlled.' },
  ],
  newTerms: [
    { term: 'controlled input', plain: 'A field whose value comes from React state. Every key press updates the state, and React draws the field again with the new value.' },
    { term: 'uncontrolled input', plain: 'A field that keeps its own value inside the page, like plain HTML. You read the value when the form is sent.' },
    { term: 'onChange', plain: 'In React, the function to call whenever a field changes. For a text box, that means on every key press.' },
    { term: 'single source of truth', plain: 'The one place where a value really lives. Everything else reads it from there, so nothing can disagree.' },
    { term: 'defaultValue', plain: 'Gives an uncontrolled field its starting text, without React taking charge of it afterwards.' },
    { term: 'spread', plain: '`{ ...form }` copies every property of form into a new object. Write a change after it: `{ ...form, email: "a@b.c" }`.', concept: 'copying' },
    { term: 'computed key', plain: 'A key in square brackets, such as `[name]: value`. JavaScript uses the value of name as the key, so one line can update any field.' },
    { term: 'validation', plain: 'Checking that answers are acceptable before using them, such as an email that has an @ in it.', concept: 'validation' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A controlled input is like an assistant who writes down every word',
      intro: 'Picture booking a trip at a travel desk. You can tell an assistant your details while they write, or fill in a paper form alone and hand it over. React forms offer the same two choices.',
      pairs: [
        { icon: '📝', everyday: 'The assistant writes down every word as you say it', idea: 'A [[controlled input]]: every key press goes into React state' },
        { icon: '📒', everyday: 'Their notepad is the official copy', idea: 'State is the [[single source of truth]]. The field only shows what state says' },
        { icon: '✋', everyday: '"Wait, that postcode is too long"', idea: 'Checking and tidying the answer while the person types' },
        { icon: '📄', everyday: 'Filling in a paper form alone, then handing it over', idea: 'An [[uncontrolled input]]: the page keeps the value, and you read it on submit' },
        { icon: '🔇', everyday: 'An assistant who never writes anything down', idea: 'A `value` with no [[onChange]]: the field can never change' },
      ],
      limits: 'An assistant might mishear you. React copies exactly what you type, unless your own code changes it. And React draws the field again after every key press, far faster than anyone can write.',
    },
    {
      kind: 'text',
      heading: 'Who holds the value?',
      body: 'In a plain HTML page, the browser keeps the text of each field. Your script reads it when it needs it.\n\nIn React you choose who holds it:\n\n- **React state**, in a [[controlled input]]. You give the field its `value`, and update the state in [[onChange]].\n- **The page itself**, in an [[uncontrolled input]]. React leaves the field alone, and you read it when the form is sent.',
    },
    {
      kind: 'code',
      heading: 'A controlled input',
      language: 'jsx',
      code: 'import { useState } from "react";\n\nfunction NameForm() {\n  const [name, setName] = useState(""); // the value lives here\n\n  return (\n    <>\n      <label htmlFor="name">Your name</label>\n      <input\n        id="name"\n        value={name}\n        onChange={(e) => setName(e.target.value)}\n      />\n      <p>Hello, {name}!</p>\n    </>\n  );\n}',
      caption: '`value={name}` makes the field show the state. `onChange` runs on every key press: `e.target` is the field, and `e.target.value` is its new text. In JSX a label uses `htmlFor`, not `for`.',
    },
    {
      kind: 'steps',
      heading: 'One line, piece by piece: onChange={(e) => setName(e.target.value)}',
      steps: [
        { title: '`onChange={...}`', detail: 'Give React a function. React calls it each time the field changes.' },
        { title: '`(e) =>`', detail: 'The function gets the event object, just like a listener in a plain page. Here it has the short name e.' },
        { title: '`e.target.value`', detail: 'e.target is the field that changed. Its value is the whole new text, not only the last letter.' },
        { title: '`setName(...)`', detail: 'Store that text in state. React draws the component again, and the field shows the new text.' },
      ],
    },
    {
      kind: 'pipeline',
      heading: 'One key press in a controlled field',
      intro: 'The field says "Ad". Step through what happens when you press "a".',
      stages: [
        { name: 'You press a key', detail: 'You type "a" into the field. The browser tells React that the field changed.', view: 'state name:  "Ad"\nyou type:    a' },
        { name: 'onChange runs', detail: 'React calls your onChange function. `e.target.value` is the text with the new letter: "Ada".', view: 'e.target.value:  "Ada"\nsetName("Ada")' },
        { name: 'State changes', detail: 'Calling setName asks React to draw the component again, with the new value.', view: 'state name:  "Ada"' },
        { name: 'React draws again', detail: 'NameForm runs again. This time `name` is "Ada", so `value={name}` is "Ada" and the greeting says "Hello, Ada!".', view: '<input value="Ada">\n<p>Hello, Ada!</p>' },
        { name: 'The field shows state', detail: 'The field always shows what state says. If onChange did not update the state, React would put the old text "Ad" back.', view: 'field:  [Ada]   ← from state' },
      ],
    },
    {
      kind: 'text',
      heading: 'Why hold the value in state?',
      body: 'Because state is the [[single source of truth]], your component always knows what is in the field. That makes some jobs easy:\n\n- **Check while typing.** Show "Too short" as soon as the text is under 8 characters. This kind of check is called [[validation]].\n- **Tidy the answer.** Turn a postcode into capital letters as it is typed.\n- **Switch the button off** until every answer is acceptable.\n- **Clear the form** after sending, by setting the state back to "".',
    },
    {
      kind: 'code',
      heading: 'Tidy while typing, and switch the button off',
      language: 'jsx',
      code: 'const [code, setCode] = useState("");\n\n<input\n  value={code}\n  onChange={(e) => setCode(e.target.value.toUpperCase())}\n/>\n<button disabled={code.length < 5}>Send</button>',
      caption: 'Whatever you type appears in capitals, because the state holds the capital version. The button stays off until there are at least 5 characters.',
    },
    {
      kind: 'code',
      heading: 'Checking answers with plain JavaScript',
      language: 'js',
      code: `const name = "   ";
const email = "ada.example.com";

console.log(name.trim() === "");   // true: trim takes the spaces off both ends
console.log(email.includes("@"));  // false: there is no @ in the text
console.log(!email.includes("@")); // true: ! turns false into true

const errors = {};
errors.email = "Email needs an @";
console.log(Object.keys(errors));        // [ "email" ]: the names of the properties
console.log(Object.keys(errors).length); // 1: one problem found`,
      caption: 'A common habit: collect one message for each problem in an object called errors. When it has no properties, the form can be sent.',
    },
    {
      kind: 'text',
      heading: 'Sending the form',
      body: 'Put `onSubmit` on the `<form>`, not on the button. It runs however the form is sent: a click or the Enter key.\n\nCall `e.preventDefault()` first, just as in a plain page. Otherwise the browser sends the form away and loads a new page, and the app starts again. Then use the values you already have in state.',
    },
    {
      kind: 'code',
      heading: 'Handling submit',
      language: 'jsx',
      code: 'function handleSubmit(e) {\n  e.preventDefault(); // stay on this page\n  console.log("Sending", name);\n  setName(""); // clear the field\n}\n\nreturn (\n  <form onSubmit={handleSubmit}>\n    <input value={name} onChange={(e) => setName(e.target.value)} />\n    <button type="submit">Send</button>\n  </form>\n);',
      caption: 'The value is already in state, so there is nothing to read from the page.',
    },
    {
      kind: 'text',
      heading: 'Many fields, one state object',
      body: 'A form with ten fields would need ten states and ten functions. So larger forms often keep all answers in one object: `{ name: "", email: "" }`.\n\nOne function can then serve every field. It needs to know which field changed. For that, each field gets a `name` attribute, and the function reads `e.target.name`.\n\nNever change the old object, as in `form.email = "a@b.c"`. React compares the old and new state. If it is the same object, React thinks nothing changed and does not draw again. Make a new one with a [[spread]].',
    },
    {
      kind: 'code',
      heading: 'When the name of the property is in a variable',
      language: 'js',
      code: `const form = { name: "Ada", email: "" };
const field = "email";                  // which property to change

// The long way: copy the object, then change the copy
const longWay = { ...form };
longWay[field] = "ada@example.com";
console.log(longWay);    // { name: "Ada", email: "ada@example.com" }

// The short way: both in one line
const shortWay = { ...form, [field]: "ada@example.com" };
console.log(shortWay);   // { name: "Ada", email: "ada@example.com" }
console.log(form);       // { name: "Ada", email: "" }: unchanged`,
      caption: 'The square brackets in `[field]: ...` make a [[computed key]]. They mean "use the value of field as the name". Without them, the new property would be called "field".',
    },
    {
      kind: 'code',
      heading: 'One handler for every field',
      language: 'jsx',
      code: 'const [form, setForm] = useState({ name: "", email: "" });\n\nfunction handleChange(e) {\n  // a new object: every old property, plus the one that changed\n  setForm({ ...form, [e.target.name]: e.target.value });\n}\n\n<input name="name" value={form.name} onChange={handleChange} />\n<input name="email" value={form.email} onChange={handleChange} />',
      caption: 'Typing in the email field calls handleChange with `e.target.name` equal to "email". The new object has the same name and a new email.',
    },
    {
      kind: 'code',
      heading: 'Tick boxes, drop-down lists and text areas',
      language: 'jsx',
      code: `<input
  type="checkbox"
  checked={agree}
  onChange={(e) => setAgree(e.target.checked)}
/>

<select value={size} onChange={(e) => setSize(e.target.value)}>
  <option value="s">Small</option>
  <option value="l">Large</option>
</select>

<textarea value={note} onChange={(e) => setNote(e.target.value)} />`,
      caption: 'A tick box uses `checked`, which is true or false, in both places. A select takes `value`, and React picks the matching option for you. A textarea takes `value` too, instead of text between its tags.',
    },
    {
      kind: 'text',
      heading: 'Uncontrolled fields',
      body: 'Sometimes you only need the answers at the end. Then leave out `value`, and let the page keep the text, as in plain HTML. That is an [[uncontrolled input]].\n\nTo give it starting text, use [[defaultValue]], not value. When the form is sent, read every named field at once with `new FormData(e.target)`. In a submit handler, `e.target` is the form.',
    },
    {
      kind: 'code',
      heading: 'Read the answers on submit',
      language: 'jsx',
      code: 'function handleSubmit(e) {\n  e.preventDefault();\n  const data = new FormData(e.target); // e.target is the form\n  console.log(data.get("email"));\n}\n\nreturn (\n  <form onSubmit={handleSubmit}>\n    <input name="email" defaultValue="ada@example.com" />\n    <button type="submit">Join</button>\n  </form>\n);',
      caption: 'No state at all: the field keeps its own text. Use this for simple forms where nothing on screen depends on the answer while it is typed.',
    },
    {
      kind: 'text',
      heading: 'A newer way: a function as the form\'s action',
      body: 'React 19 can also take a function as the action of a form: `<form action={save}>`. When the form is sent, React calls save with the form\'s FormData. You do not need preventDefault.\n\nWhen save finishes without an error, React clears the uncontrolled fields. You will meet this in larger apps.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'A value with no onChange locks the field',
      body: 'Write `<input value={name} />` without onChange, and typing does nothing. React puts the field back to `name` after every key press. It also warns in the console that you gave a value without an onChange handler.\n\nAdd onChange to update the state. Or, if React does not need the value while typing, use defaultValue instead.',
    },
    {
      kind: 'summary',
      points: [
        'A controlled input gets `value` from state and updates that state in `onChange`. State is the single source of truth.',
        'Controlled inputs let you check, tidy and react to answers while they are typed.',
        'An uncontrolled input keeps its own text. Give it a defaultValue, and read it on submit with FormData.',
        'Keep many fields in one object. Update it with a new object, `{ ...form, [e.target.name]: e.target.value }`, never by changing the old one.',
        'Put onSubmit on the form and call `e.preventDefault()` first.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Giving a field `value={name}` but no onChange.', why: 'React sets the field back to the state after every key press, and nothing ever changes the state. The field is stuck.', fix: 'Add `onChange={(e) => setName(e.target.value)}`, or use defaultValue for an uncontrolled field.' },
    { mistake: 'Starting state as undefined: `useState()`, then typing.', why: 'With value undefined, React treats the field as uncontrolled. The first key press gives it a value, so it switches to controlled, and React warns about the switch.', fix: 'Start text fields with an empty string: `useState("")`.' },
    { mistake: 'Changing the state object, then setting it: `form.email = text; setForm(form);`.', why: 'It is still the same object, so React sees no change and does not draw again. The screen shows old text.', fix: 'Make a new object: `setForm({ ...form, email: text })`.' },
  ],
  realWorld: [
    'A search box that filters a list as you type is a controlled input. The list is worked out from the state on every key press.',
    'Sign-up forms keep the "Create account" button switched off until every answer passes its checks.',
    'Long, simple forms, such as a feedback form, often use uncontrolled fields and read everything with FormData at the end.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'forms-warmup',
      title: 'Warm-Up: From Key Press to State',
      brief: 'Four small jobs from a React form. The state is a plain variable here, and `setName` stores a new value in it.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: the new text is in e.target.value. Hand it over: `setName(e.target.value);`.',
        'Job 2: a tick box keeps its answer in `checked`, not in `value`.',
        'Job 3: two steps, one after the other: `return text.trim().toUpperCase();`.',
        'Job 4: copy the old object, then write the change after it: `return { ...form, city: city };`.',
      ],
      starterCode: `// A model of two pieces of state. You do not have to change it.
let name = "";
let agree = false;
function setName(next) { name = next; }
function setAgree(next) { agree = next; }

// 1. React calls this on every key press in the name field.
//    Store the new text of the field with setName.
function handleName(e) {

}

// 2. Repair this one. It runs when somebody clicks the tick box,
//    but agree becomes the text "on" instead of true or false.
function handleAgree(e) {
  setAgree(e.target.value);
}

// 3. Tidy a postcode: no spaces at the ends, and all capital letters.
//    " ab12 " gives "AB12".
function tidy(text) {

}

// 4. Give back a NEW form object with the same answers and a new city.
function withCity(form, city) {

}

// We play the browser: type a name, then tick the box.
handleName({ target: { value: "Ada" } });
handleAgree({ target: { value: "on", checked: true } });
console.log("name:", name);
console.log("agree:", agree);
console.log(tidy(" ab12 "));
console.log(withCity({ name: "Ada", city: "Paris" }, "Rome"));
`,
      tests: [
        reactCheck('t1', 'Typing in the name field changes the state', 'setName(""); handleName({ target: { value: "Grace" } }); must(name === "Grace", "After typing Grace, name is " + show(name) + ".");'),
        reactCheck('t2', 'The tick box stores true or false', 'handleAgree({ target: { value: "on", checked: true } }); must(agree === true, "After a tick, agree is " + show(agree) + "."); handleAgree({ target: { value: "on", checked: false } }); must(agree === false, "After the tick is removed, agree is " + show(agree) + ".");'),
        givesBack('t3', 'tidy("  sw1a 1aa ")', 'SW1A 1AA'),
        reactCheck('t4', 'withCity gives back a new object, and leaves the old one as it was', 'const old = { name: "Ada", city: "Paris" }; const next = withCity(old, "Rome"); gave(next, { name: "Ada", city: "Rome" }); must(next !== old, "It gave back the same object, not a new one."); must(old.city === "Paris", "The old object now has the city " + show(old.city) + ".");'),
      ],
      solution: `// A model of two pieces of state. You do not have to change it.
let name = "";
let agree = false;
function setName(next) { name = next; }
function setAgree(next) { agree = next; }

function handleName(e) {
  setName(e.target.value);
}

function handleAgree(e) {
  setAgree(e.target.checked);
}

function tidy(text) {
  return text.trim().toUpperCase();
}

function withCity(form, city) {
  return { ...form, city: city };
}

// We play the browser: type a name, then tick the box.
handleName({ target: { value: "Ada" } });
handleAgree({ target: { value: "on", checked: true } });
console.log("name:", name);
console.log("agree:", agree);
console.log(tidy(" ab12 "));
console.log(withCity({ name: "Ada", city: "Paris" }, "Rome"));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'form-state',
      title: 'Form State in Plain JavaScript',
      brief: 'React forms keep their answers in one state object. Write the functions behind such a form: update one field without changing the old object, check the answers, and decide whether the form can be sent.',
      difficulty: 3,
      xp: 150,
      hints: [
        'updateField can be one line: `return { ...form, [name]: value };`.',
        'In validate, start with `const errors = {};`. Add `errors.name = "Name is required"` when `form.name.trim() === ""`.',
        '`text.includes("@")` is true when the text has an @ in it.',
        'canSend: `Object.keys(validate(form)).length === 0`.',
      ],
      starterCode: '// form is the state object, for example { name: "Ada", email: "ada@example.com" }\n\n// 1. updateField(form, name, value)\n//    Give back a NEW object with that one field changed.\n//    Do not change form itself.\nfunction updateField(form, name, value) {\n  form[name] = value; // wrong: this changes the old object\n  return form;\n}\n\n// 2. validate(form)\n//    Give back an object with one message per problem:\n//    errors.name  = "Name is required"   when the name is empty or only spaces\n//    errors.email = "Email needs an @"   when the email has no @ in it\n//    No problems: give back {}\nfunction validate(form) {\n  // your code here\n}\n\n// 3. canSend(form): true only when validate(form) finds no problems.\nfunction canSend(form) {\n  // your code here\n}\n\nconst start = { name: "", email: "" };\nconst next = updateField(start, "name", "Ada");\nconsole.log(start.name, "→", next.name); // "" → Ada\n',
      tests: [
        reactCheck('t1', 'updateField gives back the new value', 'const g = updateField({ name: "", email: "" }, "name", "Ada"); must(g !== undefined, "It gave back undefined. Is there a return?"); must(g.name === "Ada", "The name in the result is " + show(g.name) + ".");'),
        reactCheck('t2', 'updateField keeps the other fields', 'gave(updateField({ name: "Ada", email: "a@b.c" }, "name", "Grace"), { name: "Grace", email: "a@b.c" });'),
        reactCheck('t3', 'updateField gives back a new object and leaves the old one as it was', 'const f = { name: "", email: "" }; const g = updateField(f, "email", "x@y.z"); must(f.email === "", "The old object was changed: its email is now " + show(f.email) + "."); must(g !== f, "It gave back the same object, not a new one."); gave(g, { name: "", email: "x@y.z" });'),
        reactCheck('t4', 'validate says "Name is required" for an empty name, or one with only spaces', 'for (const name of ["", "   "]) { const e = validate({ name: name, email: "a@b.c" }); must(e !== undefined, "It gave back undefined. Is there a return?"); must(e.name === "Name is required", "For the name " + show(name) + ", errors.name is " + show(e.name) + "."); }'),
        reactCheck('t5', 'validate says "Email needs an @" for an email without an @', 'const e = validate({ name: "Ada", email: "ada.example.com" }); must(e !== undefined, "It gave back undefined. Is there a return?"); must(e.email === "Email needs an @", "errors.email is " + show(e.email) + ".");'),
        givesBack('t6', 'validate({ name: "Ada", email: "ada@example.com" })', {}, 'validate gives back an empty object when every answer is fine'),
        reactCheck('t7', 'canSend is true only when there are no problems', 'gave(canSend({ name: "Ada", email: "ada@example.com" }), true, "For two good answers, it"); gave(canSend({ name: "Ada", email: "nope" }), false, "For an email without an @, it"); gave(canSend({ name: "", email: "a@b.c" }), false, "For an empty name, it");'),
      ],
      solution: 'function updateField(form, name, value) {\n  return { ...form, [name]: value };\n}\n\nfunction validate(form) {\n  const errors = {};\n  if (form.name.trim() === "") {\n    errors.name = "Name is required";\n  }\n  if (!form.email.includes("@")) {\n    errors.email = "Email needs an @";\n  }\n  return errors;\n}\n\nfunction canSend(form) {\n  return Object.keys(validate(form)).length === 0;\n}\n\nconst start = { name: "", email: "" };\nconst next = updateField(start, "name", "Ada");\nconsole.log(start.name, "→", next.name);\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'forms-check',
      title: 'Read the Form',
      brief: 'Read each piece of a React form and say what the person typing will see.',
      difficulty: 2,
      xp: 120,
      passThreshold: 0.8,
      hints: ['A controlled field always shows what state says.', 'React only draws again when the new state is a different value or a different object.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'name starts as "Ada". What happens when someone types into this field?',
          code: 'const [name, setName] = useState("Ada");\n\nreturn <input value={name} />;',
          codeLanguage: 'jsx',
          options: [
            { id: 'a', text: 'Nothing changes: the field keeps showing "Ada", and React warns in the console' },
            { id: 'b', text: 'The field changes, and name changes with it', feedback: 'Nothing calls setName, so name stays "Ada". The field always shows name.' },
            { id: 'c', text: 'The field changes, but name stays "Ada"', feedback: 'React puts the field back to the state after every key press, so the field cannot drift away from it.' },
          ],
          correct: ['a'],
          explanation: 'A field with a value but no onChange is stuck. Add an onChange that calls setName, or use defaultValue.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'A password field must show "Too short" while the person is still typing. Which kind of field fits best?',
          options: [
            { id: 'a', text: 'A controlled input, so the component knows the text after every key press' },
            { id: 'b', text: 'An uncontrolled input read with FormData', feedback: 'FormData reads the answers when the form is sent. That is too late for a message while typing.' },
            { id: 'c', text: 'A field with defaultValue only', feedback: 'defaultValue sets the starting text. React would not know what is typed after that.' },
          ],
          correct: ['a'],
          explanation: 'With a controlled input, the text is in state. The component can compare its length with 8 on every render and show the message.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading',
          prompt: 'Typing in the email field does not update the screen. What is wrong?',
          code: 'function handleChange(e) {\n  form.email = e.target.value;\n  setForm(form);\n}',
          codeLanguage: 'jsx',
          options: [
            { id: 'a', text: 'It changes the old object and sets the same object again, so React sees no change' },
            { id: 'b', text: 'e.target.value is empty in onChange', feedback: 'e.target.value is the field\'s new text. The problem is how the state is updated.' },
            { id: 'c', text: 'setForm can only be called once per form', feedback: 'You can call it on every key press. It needs a new object each time.' },
          ],
          correct: ['a'],
          explanation: 'React compares the new state with the old one. The same object means "no change", so it does not draw again. Write `setForm({ ...form, email: e.target.value })`.',
        },
        {
          id: 'q4', type: 'fill', style: 'fill-gap',
          prompt: 'Fill the gap so this tick box is controlled by the agree state.',
          code: '<input\n  type="checkbox"\n  ____={agree}\n  onChange={(e) => setAgree(e.target.checked)}\n/>',
          codeLanguage: 'jsx',
          accept: ['checked'],
          explanation: 'A tick box shows its state through `checked`, and its new state is `e.target.checked`.',
        },
        {
          id: 'q5', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? Type each printed line, with a space between them.',
          code: 'const form = { name: "Ada", email: "" };\nconst next = { ...form, email: "ada@example.com" };\nconsole.log(form.email === "");\nconsole.log(next.name);',
          accept: ['true Ada', 'true, Ada'],
          explanation: 'The spread makes a new object, so form keeps its empty email. next copied name from form, then got the new email.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'A field starts with `useState()`, so its value is undefined. When someone types, React warns that the field changed from uncontrolled to controlled. What is the fix?',
          options: [
            { id: 'a', text: 'Start the state with an empty string: `useState("")`' },
            { id: 'b', text: 'Remove onChange', feedback: 'Then the field could not update the state at all.' },
            { id: 'c', text: 'Use both value and defaultValue on the field', feedback: 'React does not allow both on one field: pick controlled or uncontrolled.' },
          ],
          correct: ['a'],
          explanation: 'A value of undefined makes React treat the field as uncontrolled. Start with "" so it is controlled from the very first render.',
        },
      ],
    },
  ],
  masteryRequires: ['form-state', 'forms-check'],
};

/* ================================================================== */
/* react.api-integration                                                */
/* ================================================================== */

const apiIntegration: Lesson = {
  estimatedMinutes: 60,
  objectives: [
    { id: 'o1', text: 'Fetch data inside an effect, and show a loading, an error and a success state.' },
    { id: 'o2', text: 'Explain why fetch does not fail on a 404 or a 500, and check response.ok.' },
    { id: 'o3', text: 'Predict what the screen shows when two answers arrive in the wrong order.' },
    { id: 'o4', text: 'Fix a race condition with an ignore flag in the cleanup, or with AbortController.' },
  ],
  newTerms: [
    { term: 'API', plain: 'The set of requests a server agrees to answer, and how to ask for them. For example: ask for /api/users/7, and get user 7 back.', concept: 'api' },
    { term: 'fetch', plain: 'The browser\'s built-in function for sending a request. `fetch(url)` gives back a promise of the response.' },
    { term: 'JSON', plain: 'A text format for data that looks like JavaScript objects. `response.json()` turns it into a real object.', concept: 'json' },
    { term: 'status code', plain: 'A three-digit number in every response that says how it went. 200 means OK, 404 means "not found", 500 means the server failed.', concept: 'status-codes' },
    { term: 'response.ok', plain: 'true when the status code is between 200 and 299, which means the request worked. false for a 404 or a 500.' },
    { term: 'race condition', plain: 'A bug where the result depends on which of two things happens to finish first.' },
    { term: 'stale answer', plain: 'An answer to an old request that arrives after you stopped wanting it, for example after the person typed more.' },
    { term: 'AbortController', plain: 'A browser object that can cancel a fetch. Give its `signal` to fetch, then call `abort()` to cancel.' },
    { term: 'new', plain: '`new AbortController()` makes a fresh object of a built-in kind, the same way `new Error("…")` makes a fresh error.', concept: 'classes' },
    { term: 'Strict Mode', plain: 'A React setting for development only. It runs some of your code twice on purpose, to bring hidden bugs into the open.', concept: 'react-render' },
    { term: 'event handler', plain: 'A function React runs when something happens on the page, such as a click: `onClick={save}`.', concept: 'events' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Fetching data is like ordering food for delivery',
      intro: 'Think of ordering dinner through a delivery app. You never know exactly when it will arrive, or whether it will arrive at all. Fetching data from a server is the same.',
      pairs: [
        { icon: '📱', everyday: 'Placing the order in the app', idea: 'Calling [[fetch]]: a request goes to the server\'s [[API]]' },
        { icon: '⏳', everyday: '"Your order is on its way"', idea: 'The loading state: show that something is happening' },
        { icon: '❌', everyday: '"Sorry, the restaurant is closed"', idea: 'The error state, including answers such as 404 where [[response.ok]] is false' },
        { icon: '📦', everyday: 'The food arrives', idea: 'Success: the data goes into state, and the screen shows it' },
        { icon: '🔀', everyday: 'You change your order, but the first one still turns up, late', idea: 'A [[race condition]]: an old answer arrives after the new one' },
        { icon: '🚫', everyday: 'Cancelling the old order, or refusing it at the door', idea: '[[AbortController]], or an ignore flag set in the cleanup' },
      ],
      limits: 'A refused parcel goes back to the shop. A stale answer still arrives, and your code must choose to ignore it. Cancelling with abort only stops your browser waiting: the server may already have done the work.',
    },
    {
      kind: 'text',
      heading: 'Data lives on a server',
      body: 'Most apps show data that lives on a server: notes, messages, the weather. The browser asks for it with [[fetch]]. The server\'s [[API]] answers, usually with [[JSON]].\n\nThe answer takes time to arrive, so fetch gives back a promise. You already know how to wait for one: `await`.',
    },
    {
      kind: 'code',
      heading: 'What the answer looks like',
      language: 'js',
      code: `// Inside an async function:
const response = await fetch("/api/users/7");   // 1. wait for the answer

response.status;   // 200, the status code
response.ok;       // true, because 200 means it worked

const user = await response.json();             // 2. wait for the data in it
user.name;         // "Ada"`,
      caption: 'There are two waits. First the answer arrives, with its [[status code]]. Then `response.json()` reads the text in it, and turns that [[JSON]] into an object.',
    },
    {
      kind: 'code',
      heading: 'Ask the server for one user',
      language: 'js',
      code: 'async function loadUser(id) {\n  const response = await fetch("/api/users/" + id);\n  if (!response.ok) {\n    throw new Error("Request failed: " + response.status);\n  }\n  return await response.json(); // the user, as an object\n}',
      caption: '`response.status` is the [[status code]], such as 200 or 404. `response.json()` reads the body and turns the JSON into an object. It gives back a promise too, so it needs await.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'fetch does not fail on a 404 or a 500',
      body: 'fetch only rejects when no answer arrives at all: you are offline, the server cannot be reached, or the request was cancelled.\n\nA 404 or a 500 is still an answer, so the promise is fulfilled. If you skip the check, you treat the server\'s error message as your data. Always check `response.ok` before you use the body.',
    },
    {
      kind: 'code',
      heading: 'Two kinds of failure',
      language: 'js',
      code: `async function checkAddress(url) {
  let response;                    // made here, so the last lines can use it
  try {
    response = await fetch(url);
  } catch (error) {
    return "No answer at all";     // offline, or the server is unreachable
  }
  if (!response.ok) {
    return "An answer, but a bad one: " + response.status;
  }
  return "It worked";
}`,
      caption: 'The `!` turns false into true, so `!response.ok` means "the request did not work". Only the fetch stands inside try. So the catch part means one thing: no answer came. `let response` stands above try, because a variable made inside the curly braces is gone after them.',
    },
    {
      kind: 'text',
      heading: 'When should a component ask?',
      body: 'A component cannot simply call fetch in its body. The body runs on every render. The answer changes the state, which causes a render, which sends the next request. It would never stop.\n\nSo you ask in an effect. It runs after the render, and only again when one of its dependencies changed.',
    },
    {
      kind: 'code',
      heading: 'The smallest version',
      language: 'jsx',
      code: `const [user, setUser] = useState(null);   // null: nothing here yet

useEffect(() => {
  async function load() {
    const data = await loadUser(userId);
    setUser(data);                        // causes a render with the data
  }
  load();
}, [userId]);                             // again when userId changes`,
      caption: 'The effect function itself cannot be async: React expects it to give back nothing or a cleanup function. So it makes an async function inside, and calls it.',
    },
    {
      kind: 'text',
      heading: 'Show every state',
      body: 'While a request is on its way, your component has three possible states. Show each one on screen:\n\n- **Loading**: the answer has not arrived yet. Show "Loading…" or a grey placeholder.\n- **Error**: something went wrong. Say so, and offer a way to try again.\n- **Success**: show the data. If it is an empty list, say "No notes yet" instead of showing nothing.\n\nOne `status` state with the text "loading", "error" or "success" keeps this simple. It can never be loading and failed at the same time.',
    },
    {
      kind: 'code',
      heading: 'A component that shows all three',
      language: 'jsx',
      code: `function UserCard(props) {
  const userId = props.userId;
  const [status, setStatus] = useState("loading");
  const [user, setUser] = useState(null);

  useEffect(() => {
    async function load() {
      setStatus("loading");
      try {
        const data = await loadUser(userId);
        setUser(data);
        setStatus("success");
      } catch (error) {
        setStatus("error");
      }
    }
    load();
  }, [userId]);

  if (status === "loading") return <p>Loading…</p>;
  if (status === "error") return <p>Could not load the user.</p>;
  return <h2>{user.name}</h2>;
}`,
      caption: 'Only the last line reads `user.name`. By then the status is "success", so the user is there. This version still has one hidden mistake, which comes next.',
    },
    {
      kind: 'text',
      heading: 'When answers arrive in the wrong order',
      body: 'Picture a search box that fetches results as you type. You type "ca", and a request starts. You type "t", and a second request starts, for "cat".\n\nNothing promises that answers come back in order. If the "ca" answer is slower, it arrives last and replaces the "cat" results. The box says "cat", but the screen shows results for "ca". This is a [[race condition]], and the late answer is a [[stale answer]].',
    },
    {
      kind: 'trace',
      heading: 'The old answer wins the race',
      intro: 'This is plain JavaScript. fakeFetch stands in for fetch: it answers after `ms` milliseconds. Watch the slow answer arrive last.',
      code: 'let shown = "";\nfunction fakeFetch(query, ms) {\n  return new Promise((resolve) => {\n    setTimeout(() => resolve("results for " + query), ms);\n  });\n}\nasync function search(query, ms) {\n  const result = await fakeFetch(query, ms);\n  shown = result;\n  console.log("screen:", shown);\n}\nsearch("ca", 300); // typed "ca": a slow answer\nsearch("cat", 100); // typed "cat": a fast answer',
      steps: [
        { line: 12, say: 'The person types "ca". search starts a request. Its answer will take 300 ms.', vars: { shown: '""' } },
        { line: 8, say: 'search waits at await. While it waits, the rest of the program carries on.', vars: { shown: '""' } },
        { line: 13, say: 'The person types one more letter. A second search starts, for "cat". Its answer takes only 100 ms.', vars: { shown: '""' } },
        { line: 8, say: 'At 100 ms the "cat" answer arrives first. The second search carries on, with result set to "results for cat".', vars: { shown: '""', result: '"results for cat"' } },
        { line: 10, say: 'The screen shows the results for "cat". Correct, so far.', vars: { shown: '"results for cat"' }, out: 'screen: results for cat' },
        { line: 8, say: 'At 300 ms the old "ca" answer finally arrives. The first search carries on too.', vars: { shown: '"results for cat"', result: '"results for ca"' } },
        { line: 9, say: 'It replaces shown with the old results.', vars: { shown: '"results for ca"', result: '"results for ca"' } },
        { line: 10, say: 'The box says "cat", but the screen shows results for "ca". The stale answer won the race.', vars: { shown: '"results for ca"' }, out: 'screen: results for ca' },
      ],
    },
    {
      kind: 'text',
      heading: 'Fix 1: ignore stale answers',
      body: 'You cannot stop a late answer from arriving. But you can refuse it at the door.\n\nEach run of the effect makes its own variable `ignore`, set to false. Its cleanup sets that same variable to true. Before the code stores an answer, it looks at `ignore`.\n\nWhen userId changes, React runs the old cleanup before it runs the effect again. So the old request\'s `ignore` becomes true, and its late answer changes nothing.',
    },
    {
      kind: 'trace',
      heading: 'The cleanup marks the old request',
      intro: 'The same race, now with an ignore flag. runEffect plays the part of React: it runs the last cleanup, then the effect.',
      code: 'let shown = "";\nlet cleanup = () => {};\nfunction fakeFetch(query, ms) {\n  return new Promise((resolve) => {\n    setTimeout(() => resolve("results for " + query), ms);\n  });\n}\nfunction runEffect(query, ms) {\n  cleanup(); // React runs the last cleanup first\n  let ignore = false;\n  cleanup = () => { ignore = true; };\n  fakeFetch(query, ms).then((result) => {\n    if (ignore) {\n      console.log("ignored:", result);\n      return;\n    }\n    shown = result;\n    console.log("screen:", shown);\n  });\n}\nrunEffect("ca", 300);\nrunEffect("cat", 100);',
      steps: [
        { line: 21, say: 'The query becomes "ca", so React runs the effect. This answer will take 300 ms.', vars: { shown: '""' } },
        { line: 10, say: 'This run of the effect gets its own ignore variable, set to false.', vars: { shown: '""', ignore: 'false' } },
        { line: 11, say: 'Its cleanup will set this same ignore to true. The closure remembers which ignore it belongs to.', vars: { shown: '""', ignore: 'false' } },
        { line: 22, say: 'The query becomes "cat". React must run the effect again.', vars: { shown: '""' } },
        { line: 9, say: 'First, React runs the old cleanup. The "ca" request\'s ignore is now true.', vars: { shown: '""' } },
        { line: 12, say: 'A new request starts for "cat". It has its own fresh ignore, set to false.', vars: { shown: '""', ignore: 'false' } },
        { line: 17, say: 'At 100 ms the "cat" answer arrives. Its ignore is false, so it updates the screen.', vars: { shown: '"results for cat"', result: '"results for cat"' } },
        { line: 18, say: 'The screen shows the right results.', vars: { shown: '"results for cat"' }, out: 'screen: results for cat' },
        { line: 13, say: 'At 300 ms the old "ca" answer arrives. Its ignore is true.', vars: { shown: '"results for cat"', ignore: 'true', result: '"results for ca"' } },
        { line: 14, say: 'So the old answer is ignored. The screen keeps the results for "cat".', vars: { shown: '"results for cat"' }, out: 'ignored: results for ca' },
      ],
    },
    {
      kind: 'code',
      heading: 'UserCard with the ignore flag',
      language: 'jsx',
      code: `useEffect(() => {
  let ignore = false;                 // new: this run is still wanted
  async function load() {
    setStatus("loading");
    try {
      const data = await loadUser(userId);
      if (!ignore) {                  // new: is it still wanted?
        setUser(data);
        setStatus("success");
      }
    } catch (error) {
      if (!ignore) setStatus("error");
    }
  }
  load();
  return () => { ignore = true; };    // new: the cleanup
}, [userId]);`,
      caption: 'Three small additions repair the hidden mistake in UserCard. An old error is ignored too. Otherwise an old failure could hide the new data.',
    },
    {
      kind: 'text',
      heading: 'Fix 2: cancel the old request',
      body: 'Ignoring an answer still lets it download. [[AbortController]] can cancel the request itself.\n\nCreate one with [[new]] at the start of the effect, and hand its `signal` to fetch. In the cleanup, call `controller.abort()`. The cancelled fetch then rejects with an error named "AbortError". You cancelled it on purpose, so do not show it as a failure.',
    },
    {
      kind: 'code',
      heading: 'A search that cancels its old request',
      language: 'jsx',
      code: 'useEffect(() => {\n  const controller = new AbortController();\n  async function load() {\n    try {\n      const url = "/api/search?q=" + encodeURIComponent(query);\n      const response = await fetch(url, { signal: controller.signal });\n      if (!response.ok) throw new Error("Search failed: " + response.status);\n      setResults(await response.json());\n      setStatus("success");\n    } catch (error) {\n      if (error.name === "AbortError") return; // we cancelled it ourselves\n      setStatus("error");\n    }\n  }\n  load();\n  return () => controller.abort(); // cancel when the query changes\n}, [query]);',
      caption: '`encodeURIComponent` makes typed text safe to put in an address, so a space or an & cannot break it.',
    },
    {
      kind: 'text',
      heading: 'Strict Mode fetches twice',
      body: 'In development, when a component first appears, [[Strict Mode]] runs each effect, then its cleanup, then the effect again. So you will see two requests for the same data in DevTools.\n\nThat is on purpose. It checks that your cleanup works. With an ignore flag or an abort, the first answer is ignored or cancelled, and nothing goes wrong. Real users never see this: it only happens in development.',
    },
    {
      kind: 'text',
      heading: 'Effect or event handler?',
      body: 'Fetch in an effect when the component needs data simply because it is on screen, such as a profile page.\n\nWhen the person **does** something, such as clicking "Save", send the request in the [[event handler]] instead. You know exactly when it should happen, and there is nothing to keep in step.',
    },
    {
      kind: 'summary',
      points: [
        'fetch gives back a promise of the response. It only rejects when no answer arrives, so check `response.ok` for errors such as 404 and 500.',
        'Show every state on screen: loading, error and success, and say so when a list is empty.',
        'Fetch in an effect when the screen needs data. Send requests from an event handler when the person acts.',
        'Answers can arrive in any order. Ignore stale ones with a flag the cleanup sets, or cancel them with AbortController.',
        'Strict Mode runs effects twice in development. A good cleanup makes that harmless.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Using the body without checking `response.ok`.', why: 'fetch is fulfilled for a 404 or a 500 too. The server\'s error message is treated as your data, and the screen breaks later, far from the cause.', fix: 'Check `if (!response.ok)` first, and show the error state.' },
    { mistake: 'Fetching in an effect with no cleanup.', why: 'When the input changes quickly, an old, slow answer can arrive last and replace the right data.', fix: 'Set an ignore flag in the cleanup, or cancel the request with AbortController.' },
    { mistake: 'Writing `useEffect(async () => { ... })`.', why: 'An async function always gives back a promise. React expects an effect to give back nothing or a cleanup function.', fix: 'Define an async function inside the effect, and call it.' },
    { mistake: 'Showing only the success state.', why: 'While loading, the screen is blank or crashes on missing data. After a failure, it stays blank forever.', fix: 'Keep a status state, and draw something for "loading", "error" and "success".' },
  ],
  realWorld: [
    'Search boxes cancel the previous request on every key press, so old results never flash on screen.',
    'Shops and news sites show grey placeholder boxes while loading, and a "Try again" button when a request fails.',
    'Larger apps hand this work to a data library, which you meet in a later lesson. The ideas underneath are the same.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'api-warmup',
      title: 'Warm-Up: Read the Answer',
      brief: 'Four small jobs around one request. The answers are plain objects that look like the ones from fetch, so no network is needed.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `return "/api/users/" + id;`.',
        'Job 2: ask `if (response.ok)` first. After it, return the text with response.status at the end.',
        'Job 3: two ifs, one for "loading" and one for "error". After them, only success is left: `return user.name;`.',
        'Job 4: json() gives back a promise, so wait for it: `const user = await response.json();`.',
      ],
      starterCode: `// 1. Give back the address of one user: 7 gives "/api/users/7".
function userUrl(id) {

}

// 2. Give back "OK" when the request worked.
//    Otherwise give back "Request failed: " and the status code.
function report(response) {

}

// 3. Give back what the screen shows:
//    "loading" gives "Please wait", "error" gives "Something went wrong",
//    and "success" gives the name of the user.
function screen(status, user) {

}

// 4. Repair this one. It should give back the name of the user,
//    but it forgets to wait for the data.
async function nameFrom(response) {
  const user = response.json();
  return user.name;
}

// An answer like the ones that fetch gives you.
const good = { ok: true, status: 200, json: () => Promise.resolve({ name: "Ada" }) };
const bad = { ok: false, status: 404 };

console.log(userUrl(7));
console.log(report(good));
console.log(report(bad));
console.log(screen("loading", null));

// This line keeps the result of job 4. Leave it as it is.
let loadedName = "";
nameFrom(good).then((name) => { loadedName = name; console.log("Loaded:", name); });
`,
      tests: [
        givesBack('t1', 'userUrl(42)', '/api/users/42'),
        reactCheck('t2', 'report says "OK", or "Request failed: 404"', 'gave(report({ ok: true, status: 200 }), "OK", "For status 200, it"); gave(report({ ok: false, status: 404 }), "Request failed: 404", "For status 404, it"); gave(report({ ok: false, status: 500 }), "Request failed: 500", "For status 500, it");'),
        reactCheck('t3', 'screen shows the right text for each status', 'gave(screen("loading", null), "Please wait", "For \\"loading\\", it"); gave(screen("error", null), "Something went wrong", "For \\"error\\", it"); gave(screen("success", { name: "Grace" }), "Grace", "For \\"success\\" and Grace, it");'),
        reactCheck('t4', 'nameFrom waits for the data, and gives the name "Ada"', 'must(loadedName !== undefined, "nameFrom gave undefined. It read the name before the data was there."); must(loadedName === "Ada", loadedName === "" ? "nameFrom stopped with an error." : "nameFrom gave " + show(loadedName) + ".");'),
      ],
      solution: `function userUrl(id) {
  return "/api/users/" + id;
}

function report(response) {
  if (response.ok) {
    return "OK";
  }
  return "Request failed: " + response.status;
}

function screen(status, user) {
  if (status === "loading") {
    return "Please wait";
  }
  if (status === "error") {
    return "Something went wrong";
  }
  return user.name;
}

async function nameFrom(response) {
  const user = await response.json();
  return user.name;
}

// An answer like the ones that fetch gives you.
const good = { ok: true, status: 200, json: () => Promise.resolve({ name: "Ada" }) };
const bad = { ok: false, status: 404 };

console.log(userUrl(7));
console.log(report(good));
console.log(report(bad));
console.log(screen("loading", null));

// This line keeps the result of job 4. Leave it as it is.
let loadedName = "";
nameFrom(good).then((name) => { loadedName = name; console.log("Loaded:", name); });
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'load-user',
      title: 'Load a User Safely',
      brief: 'Write `loadUser`, which fetches one user and always gives back a clear state object: success, a failed request, or no connection. The fetch here is a fake, so the lab runs without a network.',
      difficulty: 3,
      xp: 160,
      hints: [
        'Wrap only the `await fetchFn(...)` line in try and catch. The catch is for "no answer at all".',
        'After the try block, check `if (!response.ok)`. A 404 is an answer, so it must not end up in the catch.',
        'Declare the response before the try block, so you can use it after: `let response;`.',
        'On success: `const user = await response.json(); return { status: "success", user: user };`.',
      ],
      starterCode: '// A fake fetch. After 50 ms it answers with a response object,\n// just like the real fetch: ok, status and json().\n// You do not have to understand or change the two fakes.\nconst users = { 7: { id: 7, name: "Ada" } };\n\nfunction fakeFetch(url) {\n  return new Promise((resolve) => {\n    setTimeout(() => {\n      const id = url.split("/").pop(); // the last part of the address\n      const user = users[id];\n      resolve({\n        ok: user !== undefined,\n        status: user ? 200 : 404,\n        json: () => Promise.resolve(user ? user : { error: "Not found" }),\n      });\n    }, 50);\n  });\n}\n\n// Another fake fetch, for when the network is down: no answer ever arrives.\nfunction offlineFetch(url) {\n  return new Promise((resolve, reject) => {\n    setTimeout(() => reject(new TypeError("Failed to fetch")), 50);\n  });\n}\n\n// loadUser(fetchFn, id). fetchFn works like fetch.\n// 1. Await fetchFn("/api/users/" + id).\n// 2. If fetchFn rejects (no answer at all),\n//    give back { status: "error", message: "No connection" }.\n// 3. If response.ok is false,\n//    give back { status: "error", message: "Request failed: " + response.status }.\n// 4. Otherwise give back { status: "success", user: (the body, from response.json()) }.\nasync function loadUser(fetchFn, id) {\n  // your code here\n}\n\n// These lines check your work. Leave them as they are.\nconst results = {};\nloadUser(fakeFetch, 7).then((r) => { results.found = r; });\nloadUser(fakeFetch, 99).then((r) => { results.missing = r; });\nloadUser(offlineFetch, 7).then((r) => { results.offline = r; });\n',
      tests: [
        reactCheck('t1', 'User 7 exists: success, with the user from the body', 'const r = results.found; must(r !== undefined, "For user 7, loadUser gave back undefined. Is there a return?"); must(r.status === "success", "For user 7, the status is " + show(r.status) + "."); must(r.user !== undefined, "For user 7, the result has no user."); must(r.user.name === "Ada", "For user 7, user is " + show(r.user) + ". Did you wait for response.json()?");'),
        reactCheck('t2', 'User 99 gets a 404: an error saying "Request failed: 404"', 'const r = results.missing; must(r !== undefined, "For user 99, loadUser gave back undefined."); must(r.status === "error", "For user 99, the status is " + show(r.status) + "."); must(r.message === "Request failed: 404", "For user 99, the message is " + show(r.message) + ".");'),
        reactCheck('t3', 'The 404 body is not treated as a user', 'const r = results.missing; must(r !== undefined, "For user 99, loadUser gave back undefined."); must(r.user === undefined, "For user 99, the result has the user " + show(r.user) + ".");'),
        reactCheck('t4', 'No answer at all: an error saying "No connection"', 'const r = results.offline; must(r !== undefined, "Without a network, loadUser gave back nothing. Did fetchFn stop it with an error?"); must(r.status === "error", "Without a network, the status is " + show(r.status) + "."); must(r.message === "No connection", "Without a network, the message is " + show(r.message) + ".");'),
      ],
      solution: 'const users = { 7: { id: 7, name: "Ada" } };\n\nfunction fakeFetch(url) {\n  return new Promise((resolve) => {\n    setTimeout(() => {\n      const id = url.split("/").pop();\n      const user = users[id];\n      resolve({\n        ok: user !== undefined,\n        status: user ? 200 : 404,\n        json: () => Promise.resolve(user ? user : { error: "Not found" }),\n      });\n    }, 50);\n  });\n}\n\nfunction offlineFetch(url) {\n  return new Promise((resolve, reject) => {\n    setTimeout(() => reject(new TypeError("Failed to fetch")), 50);\n  });\n}\n\nasync function loadUser(fetchFn, id) {\n  let response;\n  try {\n    response = await fetchFn("/api/users/" + id);\n  } catch (error) {\n    return { status: "error", message: "No connection" };\n  }\n  if (!response.ok) {\n    return { status: "error", message: "Request failed: " + response.status };\n  }\n  const user = await response.json();\n  return { status: "success", user: user };\n}\n\nconst results = {};\nloadUser(fakeFetch, 7).then((r) => { results.found = r; });\nloadUser(fakeFetch, 99).then((r) => { results.missing = r; });\nloadUser(offlineFetch, 7).then((r) => { results.offline = r; });\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'debug',
      id: 'stale-search',
      title: 'The Search That Shows the Wrong Word',
      brief: 'People type "cat" but see results for "ca". Read the ticket and the timeline, then fix the effect so stale answers are ignored.',
      difficulty: 3,
      xp: 160,
      hints: [
        'Compare the timeline: which answer arrives last? Is it the one for the last thing typed?',
        'Each run of the effect needs its own flag: `let ignore = false;` inside runEffect.',
        'The cleanup should set that flag: `cleanup = () => { ignore = true; };`.',
        'In the then callback, only update shown when ignore is still false.',
      ],
      ticket: {
        title: 'SEARCH-31: Results do not match the search box',
        reporter: 'Customer support',
        severity: 'medium',
        body: 'A customer typed "cat" and got results for "ca". It happens most when people type quickly. Typing slowly seems to work.',
      },
      evidence: [
        { label: 'Network timeline from DevTools', content: 'time     what happened\n0 ms     request: search for "ca"\n40 ms    request: search for "cat"\n140 ms   answer for "cat" arrives → screen shows: results for cat\n300 ms   answer for "ca" arrives  → screen shows: results for ca' },
        { label: 'Note from a developer', content: 'Two-letter searches are slow on our server, because they match so many items.' },
      ],
      buggyCode: '// A small model of a search box. Each time the query changes,\n// React runs the last cleanup, then runs the effect again.\nlet shown = "";\nlet cleanup = () => {};\n\n// A fake fetch: two-letter searches take 300 ms, others take 100 ms.\nfunction fakeFetch(query) {\n  const ms = query.length === 2 ? 300 : 100;\n  return new Promise((resolve) => {\n    setTimeout(() => resolve("results for " + query), ms);\n  });\n}\n\nfunction runEffect(query) {\n  cleanup(); // React runs the last cleanup first\n  fakeFetch(query).then((result) => {\n    shown = result;\n  });\n  cleanup = () => {}; // this cleanup does nothing\n}\n\n// The person types. Leave these lines as they are.\nrunEffect("ca");                                  // at 0 ms\nsetTimeout(() => runEffect("cat"), 40);           // at 40 ms\nlet atHalfSecond = "";\nsetTimeout(() => { atHalfSecond = shown; }, 500); // the screen at 500 ms\nsetTimeout(() => runEffect("cats"), 1000);        // at 1000 ms\n',
      tests: [
        holds('t1', 'atHalfSecond', 'results for cat', 'At 500 ms the screen shows the results for "cat", the last word typed by then'),
        holds('t2', 'shown', 'results for cats', 'The newest answer still reaches the screen: it ends with the results for "cats"'),
      ],
      rootCause: 'The answers arrived in a different order from the requests. The "ca" request was slower, so its answer came last and replaced the "cat" results. That is a race condition.\n\nThe cleanup did nothing, so nothing marked the old request as stale. The fix gives each run of the effect its own `ignore` flag. The cleanup sets it to true, and a stale answer is dropped.',
      solution: '// A small model of a search box. Each time the query changes,\n// React runs the last cleanup, then runs the effect again.\nlet shown = "";\nlet cleanup = () => {};\n\n// A fake fetch: two-letter searches take 300 ms, others take 100 ms.\nfunction fakeFetch(query) {\n  const ms = query.length === 2 ? 300 : 100;\n  return new Promise((resolve) => {\n    setTimeout(() => resolve("results for " + query), ms);\n  });\n}\n\nfunction runEffect(query) {\n  cleanup(); // React runs the last cleanup first\n  let ignore = false;\n  fakeFetch(query).then((result) => {\n    if (!ignore) {\n      shown = result;\n    }\n  });\n  cleanup = () => { ignore = true; }; // mark this request as stale\n}\n\n// The person types. Leave these lines as they are.\nrunEffect("ca");                                  // at 0 ms\nsetTimeout(() => runEffect("cat"), 40);           // at 40 ms\nlet atHalfSecond = "";\nsetTimeout(() => { atHalfSecond = shown; }, 500); // the screen at 500 ms\nsetTimeout(() => runEffect("cats"), 1000);        // at 1000 ms\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'api-check',
      title: 'Requests in the Real World',
      brief: 'Read each piece of fetching code and say what really happens.',
      difficulty: 3,
      xp: 130,
      passThreshold: 0.8,
      hints: ['fetch only rejects when no answer arrives at all.', 'React runs the old cleanup before it runs the effect again.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'Note 99 does not exist, so the server answers with status 404 and `{ "error": "Not found" }`. What does `loadNote(99)` give back?',
          code: 'async function loadNote(id) {\n  try {\n    const response = await fetch("/api/notes/" + id);\n    return await response.json();\n  } catch (error) {\n    return null;\n  }\n}',
          options: [
            { id: 'a', text: 'The object { error: "Not found" }, as if it were a note' },
            { id: 'b', text: 'null', feedback: 'The catch only runs when fetch rejects. A 404 is still an answer, so fetch is fulfilled.' },
            { id: 'c', text: 'It throws an error', feedback: 'Nothing here throws: fetch is fulfilled, and the body is valid JSON.' },
          ],
          correct: ['a'],
          explanation: 'fetch only rejects when no answer arrives. Without a `response.ok` check, the error body is handed on as if it were the note.',
        },
        {
          id: 'q2', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'async function demo() {\n  try {\n    const response = { ok: false, status: 404 }; // what fetch gave back\n    if (!response.ok) {\n      throw new Error("Failed: " + response.status);\n    }\n    console.log("got the data");\n  } catch (error) {\n    console.log(error.message);\n  }\n}\ndemo();',
          accept: ['Failed: 404'],
          explanation: 'response.ok is false, so the code throws. The rest of the try block is skipped, and catch prints the message.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'A search effect has no cleanup. People who type "cat" quickly sometimes see the results for "ca". What is the best fix?',
          options: [
            { id: 'a', text: 'Set an ignore flag in the effect\'s cleanup, or abort the old request there' },
            { id: 'b', text: 'Wait 1 second before every request', feedback: 'That makes the race rarer and every search slower. A slow server can still answer out of order.' },
            { id: 'c', text: 'Remove the dependency array', feedback: 'Then the effect runs after every render, which starts even more requests.' },
          ],
          correct: ['a'],
          explanation: 'React runs the old cleanup before the new effect. Marking or cancelling the old request there means a stale answer can never reach the screen.',
        },
        {
          id: 'q4', type: 'choice', style: 'code-reading',
          prompt: 'What is wrong with this effect?',
          code: 'useEffect(async () => {\n  const data = await loadUser(userId);\n  setUser(data);\n}, [userId]);',
          codeLanguage: 'jsx',
          options: [
            { id: 'a', text: 'An async function gives back a promise, but React expects nothing or a cleanup function' },
            { id: 'b', text: 'await cannot be used with useEffect at all', feedback: 'It can, inside an async function that you define in the effect and call.' },
            { id: 'c', text: 'userId should not be in the dependency array', feedback: 'It should: the effect uses userId, so it must run again when userId changes.' },
          ],
          correct: ['a'],
          explanation: 'Write `async function load() { ... }` inside the effect and call `load()`. Then the effect can still give back a cleanup.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'A note should be saved on the server when the person clicks "Save". Where should the request be sent?',
          options: [
            { id: 'a', text: 'In the click\'s event handler' },
            { id: 'b', text: 'In an effect that runs when the note changes', feedback: 'That would save on every key press, and not because the person asked.' },
            { id: 'c', text: 'Directly in the body of the component', feedback: 'The component body runs on every render. It must not send requests.' },
          ],
          correct: ['a'],
          explanation: 'Send requests that the person asks for from the event handler. Effects are for keeping the screen in step with data it needs.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'The cleanup calls `controller.abort()`. The cancelled fetch rejects with an error named "AbortError". What should the catch block do with it?',
          options: [
            { id: 'a', text: 'Nothing: it was cancelled on purpose, so it is not a failure to show' },
            { id: 'b', text: 'Show "Could not load" on screen', feedback: 'The person did nothing wrong. Their newer request is already on its way.' },
            { id: 'c', text: 'Send the request again', feedback: 'You cancelled it because you no longer want it. The new effect sends the request you need.' },
          ],
          correct: ['a'],
          explanation: 'Check `error.name === "AbortError"` and return. Show the error state only for real failures.',
        },
      ],
    },
  ],
  masteryRequires: ['load-user', 'stale-search', 'api-check'],
};

/* ================================================================== */
/* react.server-vs-local-state                                          */
/* ================================================================== */

const serverVsLocalState: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Sort values into local state, server state and values you can work out from other state.' },
    { id: 'o2', text: 'Explain why a copy of server data can go stale, and what server state needs that local state does not.' },
    { id: 'o3', text: 'Replace stored copies with one source of truth: calculate derived values, and store ids instead of objects.' },
    { id: 'o4', text: 'Write a tiny cache that knows when its data is stale.' },
  ],
  newTerms: [
    { term: 'local state', plain: 'Data that belongs to this screen alone, such as whether a menu is open or the text in a search box. Nobody else can change it.' },
    { term: 'server state', plain: 'Data that really lives on a server, such as your saved notes. Your app only holds a copy of it.' },
    { term: 'snapshot', plain: 'A copy of data taken at one moment. It does not change when the original changes.' },
    { term: 'stale', plain: 'Out of date: the server may have newer data than your copy.' },
    { term: 'derived state', plain: 'A value you can work out from other state, such as the notes that match a search. Calculate it; do not store it.' },
    { term: 'single source of truth', plain: 'The one place where a value really lives. Everything else reads it from there, so nothing can disagree.' },
    { term: 'cache', plain: 'A store of copies kept close by, so you can show data at once instead of asking the server again.', concept: 'caching' },
    { term: 'invalidate', plain: 'To mark a copy in the cache as out of date, so the next read fetches it again.' },
    { term: 'deduplicate', plain: 'To send one request when several parts of the screen ask for the same data at the same time.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Server state is like a printed train timetable',
      intro: 'Think of a railway\'s timetable, and your own plan for the day. Both are about trains, but only one of them belongs to you.',
      pairs: [
        { icon: '🚆', everyday: 'The railway\'s live timetable', idea: '[[server state]]: the real data, owned by the server' },
        { icon: '📄', everyday: 'The printout in your pocket', idea: 'Your app\'s copy: a [[snapshot]] that can go [[stale]]' },
        { icon: '🕗', everyday: '"Printed at 08:00" in the corner', idea: 'Remembering when you fetched the data, so you know how old it is' },
        { icon: '🔄', everyday: 'Checking the board again before you travel', idea: 'Fetching again when your copy is stale' },
        { icon: '🗓️', everyday: 'Your own plan: "the 9:15 train, then coffee"', idea: '[[local state]]: yours alone, nobody else changes it' },
        { icon: '☕', everyday: '"Coffee at train time plus 10 minutes", worked out in your head', idea: '[[derived state]]: calculate it, do not write down a second copy' },
      ],
      limits: 'A printout never updates itself, but code can fetch again by itself. And on a server, other people really are changing the data while you look at your copy.',
    },
    {
      kind: 'text',
      heading: 'Two kinds of state',
      body: '**[[local state]]** belongs to this screen alone. Is the menu open? What is typed in the search box? Which tab is chosen? Nobody else can change it, so your copy is always right.\n\n**[[server state]]** really lives on a server: your notes, your messages, the prices in a shop. Your app only holds a [[snapshot]]. Someone else can change the real data at any moment, on another device.\n\nTo tell them apart, ask: "Could this change without anything happening on this screen?" If yes, it is server state.',
    },
    {
      kind: 'code',
      heading: 'Sorting the values of a notes app',
      language: 'text',
      code: 'Value                            Kind      Who owns it\n───────────────────────────────  ────────  ──────────────────\nIs the menu open?                local     this screen\nText typed in the search box     local     this screen\nWhich note is chosen (its id)    local     this screen\nThe list of saved notes          server    the server\nThe signed-in person\'s name      server    the server\nNotes that match the search      derived   work it out',
      caption: 'Derived values are not a third place to store things. They are worked out from the other two, every time.',
    },
    {
      kind: 'text',
      heading: 'Server state is borrowed',
      body: 'Your copy of server state starts going out of date the moment it arrives. A colleague renames a note on their laptop, and your screen still shows the old name. Your copy is [[stale]].\n\nSo server state needs jobs that local state never does.',
    },
    {
      kind: 'steps',
      heading: 'What server state needs',
      steps: [
        { title: 'One shared copy', detail: 'Every component that needs the notes reads the same copy, so they always agree.' },
        { title: 'Know how old it is', detail: 'Remember when each copy was fetched, so you can tell when it has gone stale.' },
        { title: 'Show old data, then fetch again', detail: 'Show the copy you have at once, and fetch a fresh one in the background. Old data now beats a blank screen.' },
        { title: 'One request, not five', detail: 'When several components ask for the same data at the same time, [[deduplicate]]: send a single request.' },
        { title: 'Fetch again after a change', detail: 'After you save a change, [[invalidate]] the copy, so the next read fetches the new data.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Copies in useState drift apart',
      body: 'The easy way is to fetch in each component that needs the data, into its own useState. Each component then has its own copy. Change one, and the others do not know.',
    },
    {
      kind: 'sequence',
      heading: 'Two copies of the same notes',
      intro: 'A note list and a sidebar both show the notes. Each one fetched its own copy. Step through what happens when you rename a note.',
      lanes: [
        { id: 'list', label: 'Note list', icon: '📋', sub: 'its own useState' },
        { id: 'side', label: 'Sidebar', icon: '📌', sub: 'its own useState' },
        { id: 'server', label: 'Server', icon: '🗄️', sub: 'the real notes' },
      ],
      steps: [
        { from: 'list', to: 'server', label: 'Send me the notes', note: 'The note list fetches the notes in its effect.' },
        { from: 'side', to: 'server', label: 'Send me the notes', note: 'The sidebar does exactly the same. That is two requests for the same data.' },
        { from: 'server', to: 'list', label: 'Note 1: "Shopping"', note: 'Each component stores its own copy in its own state.' },
        { from: 'server', to: 'side', label: 'Note 1: "Shopping"', note: 'The two copies match, for now.' },
        { from: 'list', to: 'server', label: 'Rename note 1 to "Groceries"', note: 'You rename the note in the list. The list changes its own copy and saves the change.', tone: 'good' },
        { from: 'side', label: 'Still shows "Shopping"', note: 'Nobody told the sidebar. Its copy is stale, and the two parts of the screen disagree.', tone: 'bad' },
      ],
    },
    {
      kind: 'text',
      heading: 'Keep one copy',
      body: 'The fix is a [[single source of truth]]: one copy that every component reads.\n\n- In a small app, fetch once in the closest parent of both components, and pass the notes down as props.\n- Bigger apps use a server-state library. It keeps one [[cache]] of every answer, remembers how old each one is, and fetches again when needed. You will meet one in a later lesson.',
    },
    {
      kind: 'text',
      heading: 'Do not store what you can calculate',
      body: 'Some values can be worked out from other state, such as the notes that match the search text. That is [[derived state]].\n\nDo not keep it in its own useState. You would have to update it every time the notes or the search change, and one day you would forget. Calculate it during the render instead. It is always right, and it costs one line.',
    },
    {
      kind: 'code',
      heading: 'Which titles contain the search text?',
      language: 'js',
      code: `const notes = [
  { id: 1, title: "Shopping list" },
  { id: 2, title: "Garden" },
];

console.log("Shopping list".includes("list"));  // true: the text is in there
console.log("Garden".includes("list"));         // false

// Keep only the notes whose title includes "list"
const shown = notes.filter((note) => note.title.includes("list"));
console.log(shown.length);                      // 1
console.log("Garden".includes(""));             // true: an empty search fits all`,
      caption: '`includes` asks whether one text contains another. `filter` keeps every item for which the answer is true.',
    },
    {
      kind: 'code',
      heading: 'Calculate during render',
      language: 'jsx',
      code: 'const [notes, setNotes] = useState([]);    // server data (a copy)\nconst [search, setSearch] = useState("");  // local state\n\n// Derived: worked out on every render, never stored\nconst shown = notes.filter((note) => note.title.includes(search));\nconst count = shown.length;',
      caption: 'Avoid `const [shown, setShown] = useState([])` kept in step by an effect. That needs an extra render, and for a moment it can disagree with the notes.',
    },
    {
      kind: 'text',
      heading: 'Store ids, not copies of objects',
      body: 'Which note is chosen? Store its id, `selectedId`, not the note object itself.\n\nA stored note object is one more copy. When fresh notes arrive from the server, the stored object still holds the old title. With an id, you look the note up in the latest list, every render.',
    },
    {
      kind: 'code',
      heading: 'Find one item by its id',
      language: 'js',
      code: `const notes = [
  { id: 1, title: "Shopping" },
  { id: 2, title: "Garden" },
];

// The long way: look at each note until the id fits
let found;
for (const note of notes) {
  if (note.id === 2) {
    found = note;
  }
}
console.log(found.title);                                // Garden

// The short way: find gives back the first item that fits
console.log(notes.find((note) => note.id === 2).title);  // Garden
console.log(notes.find((note) => note.id === 9));        // undefined`,
      caption: '`filter` gives back an array. `find` gives back one item, or undefined when nothing fits. So check for undefined when the note may have been deleted.',
    },
    {
      kind: 'trace',
      heading: 'An old object versus an id',
      intro: 'Plain JavaScript. One variable keeps the chosen note object, the other keeps only its id. Then fresh data arrives.',
      code: 'let notes = [{ id: 1, title: "Shopping" }];\nconst selectedNote = notes[0]; // keeps the whole object\nconst selectedId = 1;          // keeps only the id\n// fresh data arrives from the server:\nnotes = [{ id: 1, title: "Shopping list" }];\nconsole.log(selectedNote.title);\nconsole.log(notes.find((note) => note.id === selectedId).title);',
      steps: [
        { line: 1, say: 'The notes arrive from the server: one note, called "Shopping".', vars: { notes: '[ { id: 1, title: "Shopping" } ]' } },
        { line: 2, say: 'selectedNote points at that note object.', vars: { notes: '[ { id: 1, title: "Shopping" } ]', selectedNote: '{ id: 1, title: "Shopping" }' } },
        { line: 3, say: 'selectedId keeps only the number 1.', vars: { notes: '[ { id: 1, title: "Shopping" } ]', selectedNote: '{ id: 1, title: "Shopping" }', selectedId: '1' } },
        { line: 5, say: 'Fresh data arrives: a brand-new list, with new objects. Someone renamed the note.', vars: { notes: '[ { id: 1, title: "Shopping list" } ]', selectedNote: '{ id: 1, title: "Shopping" }', selectedId: '1' } },
        { line: 6, say: 'selectedNote still points at the old object, so it shows the old title.', vars: { notes: '[ { id: 1, title: "Shopping list" } ]', selectedNote: '{ id: 1, title: "Shopping" }', selectedId: '1' }, out: 'Shopping' },
        { line: 7, say: 'The id is looked up in the latest list, so it finds the new title.', vars: { notes: '[ { id: 1, title: "Shopping list" } ]', selectedNote: '{ id: 1, title: "Shopping" }', selectedId: '1' }, out: 'Shopping list' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'A copy in useState stops following the server',
      body: '`useState(note.title)` only uses `note.title` on the first render. When fresh data arrives later, the state keeps the old title. Now the screen and the server disagree.\n\nRead server data straight from its one copy. An edit form is the exception: there, the copy is a draft. Call it a draft, send it to the server on Save, then fetch again.',
    },
    {
      kind: 'text',
      heading: 'How a cache knows the age of its data',
      body: 'A [[cache]] can be a plain object. The name of each entry is the address the data came from. Next to the data, it stores the time of the fetch, in milliseconds.\n\nLater you ask: is "now minus the time of the fetch" more than the age I allow? If so, the copy is [[stale]].\n\nTo [[invalidate]] an entry, you do not delete it. You only mark it. The old data can stay on screen until the new data arrives.',
    },
    {
      kind: 'trace',
      heading: 'Fresh, stale or missing',
      intro: 'The notes were fetched at time 1000. Here a copy may be 5000 ms old, which is five seconds.',
      code: `const maxAge = 5000;
const cache = {};
cache["/api/notes"] = { data: "3 notes", fetchedAt: 1000 };
const entry = cache["/api/notes"];
console.log(3000 - entry.fetchedAt > maxAge);
console.log(9000 - entry.fetchedAt > maxAge);
console.log(cache["/api/users"]);`,
      steps: [
        { line: 1, say: 'A copy counts as stale when it is older than 5000 ms.', vars: { maxAge: '5000' } },
        { line: 2, say: 'The cache starts as an empty object.', vars: { maxAge: '5000', cache: '{}' } },
        { line: 3, say: 'Store the data under its address, with the time of the fetch.', vars: { maxAge: '5000', cache: '{ "/api/notes": … }' } },
        { line: 4, say: 'Read the entry back, with the same address in square brackets.', vars: { maxAge: '5000', cache: '{ "/api/notes": … }', entry: '{ data: "3 notes", fetchedAt: 1000 }' } },
        { line: 5, say: 'The time is now 3000, so the copy is 2000 ms old. That is not more than 5000: it is still fresh.', vars: { maxAge: '5000', entry: '{ data: "3 notes", fetchedAt: 1000 }' }, out: 'false' },
        { line: 6, say: 'At time 9000, the copy is 8000 ms old. Now it is stale.', vars: { maxAge: '5000', entry: '{ data: "3 notes", fetchedAt: 1000 }' }, out: 'true' },
        { line: 7, say: 'Nobody fetched the users yet. An entry that is not there is undefined.', vars: { maxAge: '5000', cache: '{ "/api/notes": … }' }, out: 'undefined' },
      ],
    },
    {
      kind: 'summary',
      points: [
        'Local state belongs to one screen, such as an open menu or typed text. Server state lives on a server, and your app only holds a snapshot of it.',
        'A snapshot goes stale. Server state needs one shared copy, a record of its age, fetching again, and invalidating after changes.',
        'Separate copies in useState drift apart. Keep a single source of truth that every component reads.',
        'Do not store what you can calculate. Work out derived values during render.',
        'Store ids, not copies of objects, and look them up in the latest data.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Fetching the same data into useState in several components.', why: 'Each one has its own copy. Change one copy, and the others keep showing old data. It also sends one request per component.', fix: 'Fetch once in a shared parent and pass the data down, or use a server-state library with one cache.' },
    { mistake: 'Storing a filtered list in its own state, and keeping it in step with an effect.', why: 'It is a second copy of the same facts. For one render it shows old results, and a missed update leaves it wrong.', fix: 'Calculate it during render: `const shown = notes.filter(...)`.' },
    { mistake: 'Storing the chosen note object: `useState(note)`.', why: 'When fresh notes arrive, the stored object still has the old data.', fix: 'Store the id, and look the note up: `notes.find((n) => n.id === selectedId)`.' },
  ],
  realWorld: [
    'Mail apps show your saved messages at once, then fetch new ones in the background. The list is server state; the open folder is local state.',
    'After you post a comment, good apps invalidate the comment list, so it is fetched again and shows yours.',
    'Shopping baskets work out the total from the items every time, instead of storing a total that can drift.',
  ],
  activities: [
    {
      kind: 'match',
      id: 'state-kinds',
      title: 'Local, Server or Derived?',
      brief: 'Drop each value onto the kind of state it is.',
      difficulty: 2,
      xp: 100,
      hints: [
        'Ask: could this change without anything happening on this screen? Then it is server state.',
        'Ask: can I work it out from other values I already have? Then it is derived.',
      ],
      targets: [
        { id: 'local', label: 'Local state', detail: 'Belongs to this screen alone' },
        { id: 'server', label: 'Server state', detail: 'Lives on a server; you hold a copy' },
        { id: 'derived', label: 'Derived', detail: 'Worked out from other state' },
      ],
      cards: [
        { id: 'c1', label: 'Whether the menu is open', targetId: 'local', wrongFeedback: 'Only this screen knows or cares whether its menu is open.' },
        { id: 'c2', label: 'The text typed in the search box', targetId: 'local', wrongFeedback: 'The person is typing it right here. Nobody else can change it.' },
        { id: 'c3', label: 'Which tab is chosen', targetId: 'local', wrongFeedback: 'A choice made on this screen, for this screen.' },
        { id: 'c4', label: 'The notes saved in your account', targetId: 'server', wrongFeedback: 'They live on the server, and you could change them from another device.' },
        { id: 'c5', label: 'The prices in a shop', targetId: 'server', wrongFeedback: 'The shop can change a price at any moment. Your copy can go stale.' },
        { id: 'c6', label: 'Messages that other people send you', targetId: 'server', wrongFeedback: 'Other people add to them, far from your screen.' },
        { id: 'c7', label: 'The notes that match the search text', targetId: 'derived', wrongFeedback: 'You can work this out from the notes and the search text.' },
        { id: 'c8', label: 'How many notes there are, shown in a badge', targetId: 'derived', wrongFeedback: 'It is just the length of the notes list. Calculate it.' },
      ],
    },
    {
      kind: 'code',
      id: 'derive-warmup',
      title: 'Warm-Up: Work It Out',
      brief: 'Four one-line jobs for a notes app. Each one works a value out of the data, so nothing has to be stored twice.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: the count is the length of the list: `return notes.length;`. The variable `count` can go.',
        'Job 2: `return notes.filter((note) => note.title.includes(search));`.',
        'Job 3: find the note first, then read its title: `notes.find((note) => note.id === selectedId).title`.',
        'Job 4: `return now - entry.fetchedAt;`.',
      ],
      starterCode: `let notes = [
  { id: 1, title: "Shopping list" },
  { id: 2, title: "Garden" },
];

// 1. Repair this one. It gives back a count that was stored once,
//    so it is wrong as soon as a note is added. Work the count out.
const count = 2;
function noteCount(notes) {
  return count;
}

// 2. Give back the notes whose title includes the search text.
function matching(notes, search) {

}

// 3. Give back the title of the note with the id selectedId.
function selectedTitle(notes, selectedId) {

}

// 4. Give back how many milliseconds old an entry of the cache is.
//    entry.fetchedAt is the time of the fetch.
function ageOf(entry, now) {

}

// Fresh data arrives: one note has a new title, and there is a third note.
notes = [
  { id: 1, title: "Shopping list" },
  { id: 2, title: "Garden plan" },
  { id: 3, title: "Packing list" },
];
console.log(noteCount(notes));
console.log(matching(notes, "list"));
console.log(selectedTitle(notes, 2));
console.log(ageOf({ data: notes, fetchedAt: 1000 }, 1500));
`,
      tests: [
        reactCheck('t1', 'noteCount is always the length of the list', 'gave(noteCount([1, 2, 3].map((id) => ({ id: id, title: "x" }))), 3, "For three notes, it"); gave(noteCount([]), 0, "For an empty list, it");'),
        reactCheck('t2', 'matching keeps the notes whose title includes the text', 'const list = [{ id: 1, title: "Tea" }, { id: 2, title: "Teapot" }, { id: 3, title: "Jam" }]; const r = matching(list, "Tea"); must(Array.isArray(r), "It gave back " + show(r) + ", not a list."); gave(r.map((n) => n.title), ["Tea", "Teapot"], "For the search \\"Tea\\", it");'),
        givesBack('t3', 'selectedTitle([{ id: 4, title: "Tea" }, { id: 7, title: "Jam" }], 7)', 'Jam', 'selectedTitle finds the note by its id'),
        givesBack('t4', 'ageOf({ data: "x", fetchedAt: 2000 }, 9000)', 7000, 'An entry fetched at 2000 is 7000 ms old at time 9000'),
      ],
      solution: `let notes = [
  { id: 1, title: "Shopping list" },
  { id: 2, title: "Garden" },
];

function noteCount(notes) {
  return notes.length;
}

function matching(notes, search) {
  return notes.filter((note) => note.title.includes(search));
}

function selectedTitle(notes, selectedId) {
  return notes.find((note) => note.id === selectedId).title;
}

function ageOf(entry, now) {
  return now - entry.fetchedAt;
}

// Fresh data arrives: one note has a new title, and there is a third note.
notes = [
  { id: 1, title: "Shopping list" },
  { id: 2, title: "Garden plan" },
  { id: 3, title: "Packing list" },
];
console.log(noteCount(notes));
console.log(matching(notes, "list"));
console.log(selectedTitle(notes, 2));
console.log(ageOf({ data: notes, fetchedAt: 1000 }, 1500));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'tiny-cache',
      title: 'A Tiny Cache That Knows Its Age',
      brief: 'Write a small cache for server data. It stores each answer with the time it was fetched. It says whether a copy is fresh or stale, and can mark a copy as out of date.',
      difficulty: 3,
      xp: 150,
      hints: [
        'saveToCache is one line: `cache[url] = { data: data, fetchedAt: now, invalid: false };`.',
        'isStale: `return entry.invalid || now - entry.fetchedAt > maxAgeMs;`.',
        'readCache: look up `const entry = cache[url];`. If it is undefined, the status is "missing". Otherwise ask isStale.',
        'invalidate: only change the entry if it exists: `if (cache[url]) { cache[url].invalid = true; }`.',
      ],
      starterCode: '// A tiny cache for server data. Each key is an address (url).\n// Each entry looks like { data, fetchedAt, invalid }.\n// fetchedAt and now are times in milliseconds.\n\n// 1. saveToCache(cache, url, data, now)\n//    Store a fresh entry: { data: data, fetchedAt: now, invalid: false }.\nfunction saveToCache(cache, url, data, now) {\n  // your code here\n}\n\n// 2. isStale(entry, now, maxAgeMs)\n//    true when the entry is invalid,\n//    or when it is older than maxAgeMs: now - fetchedAt > maxAgeMs.\nfunction isStale(entry, now, maxAgeMs) {\n  // your code here\n}\n\n// 3. readCache(cache, url, now, maxAgeMs)\n//    No entry:     give back { status: "missing" }\n//    Stale entry:  give back { status: "stale", data: entry.data }\n//                  (show it, but fetch again)\n//    Otherwise:    give back { status: "fresh", data: entry.data }\nfunction readCache(cache, url, now, maxAgeMs) {\n  // your code here\n}\n\n// 4. invalidate(cache, url)\n//    Mark the entry as invalid, so the next read fetches again.\n//    Keep its data. If there is no entry, do nothing.\nfunction invalidate(cache, url) {\n  // your code here\n}\n\nconst cache = {};\nsaveToCache(cache, "/api/notes", ["Shopping"], 1000);\nconsole.log(readCache(cache, "/api/notes", 1500, 5000)); // fresh\n',
      tests: [
        reactCheck('t1', 'saveToCache stores the data, the time and invalid: false', 'const c = {}; saveToCache(c, "/a", 42, 100); const e = c["/a"]; must(e !== undefined, "After saving under /a, the cache has no entry with that name."); must(e.data === 42, "data is " + show(e.data) + ", not 42."); must(e.fetchedAt === 100, "fetchedAt is " + show(e.fetchedAt) + ", not 100."); must(e.invalid === false, "invalid is " + show(e.invalid) + ".");'),
        reactCheck('t2', 'isStale is false for a young entry, and true for an old one', 'gave(isStale({ data: 1, fetchedAt: 1000, invalid: false }, 1500, 1000), false, "For an entry that is 500 ms old, with 1000 allowed, it"); gave(isStale({ data: 1, fetchedAt: 1000, invalid: false }, 2500, 1000), true, "For an entry that is 1500 ms old, with 1000 allowed, it");'),
        reactCheck('t3', 'An entry exactly maxAgeMs old is not stale yet', 'gave(isStale({ data: 1, fetchedAt: 1000, invalid: false }, 2000, 1000), false, "For an entry that is exactly 1000 ms old, with 1000 allowed, it");'),
        reactCheck('t4', 'An invalid entry is always stale, however young', 'gave(isStale({ data: 1, fetchedAt: 1000, invalid: true }, 1000, 1000), true, "For a new entry marked as invalid, it");'),
        reactCheck('t5', 'readCache says "missing" when there is no entry', 'gave(readCache({}, "/a", 0, 1000), { status: "missing" }, "For an empty cache, it");'),
        reactCheck('t6', 'readCache gives "fresh" with the data for a young entry', 'const c = { "/a": { data: "x", fetchedAt: 100, invalid: false } }; const r = readCache(c, "/a", 500, 1000); must(r !== undefined, "It gave back undefined. Is there a return?"); must(r.status === "fresh", "For a young entry, the status is " + show(r.status) + "."); must(r.data === "x", "The status is right, but data is " + show(r.data) + ".");'),
        reactCheck('t7', 'readCache gives "stale" for an old entry, and still gives its data', 'const c = { "/a": { data: "x", fetchedAt: 100, invalid: false } }; const r = readCache(c, "/a", 5000, 1000); must(r !== undefined, "It gave back undefined. Is there a return?"); must(r.status === "stale", "For an old entry, the status is " + show(r.status) + "."); must(r.data === "x", "The status is right, but data is " + show(r.data) + ".");'),
        reactCheck('t8', 'invalidate makes the next read stale, keeps the data, and ignores a missing url', 'const c = { "/a": { data: "x", fetchedAt: 100, invalid: false } }; invalidate(c, "/a"); invalidate(c, "/nothing"); must(c["/nothing"] === undefined, "invalidate made an entry for an address that was never saved."); must(c["/a"] !== undefined, "The entry is gone. Mark it, but keep it."); must(c["/a"].invalid === true, "After invalidate, invalid is " + show(c["/a"].invalid) + "."); const r = readCache(c, "/a", 100, 1000); must(r !== undefined, "readCache gave back undefined."); must(r.status === "stale" && r.data === "x", "After invalidate, readCache gave back " + show(r) + ".");'),
      ],
      solution: 'function saveToCache(cache, url, data, now) {\n  cache[url] = { data: data, fetchedAt: now, invalid: false };\n}\n\nfunction isStale(entry, now, maxAgeMs) {\n  return entry.invalid || now - entry.fetchedAt > maxAgeMs;\n}\n\nfunction readCache(cache, url, now, maxAgeMs) {\n  const entry = cache[url];\n  if (entry === undefined) {\n    return { status: "missing" };\n  }\n  if (isStale(entry, now, maxAgeMs)) {\n    return { status: "stale", data: entry.data };\n  }\n  return { status: "fresh", data: entry.data };\n}\n\nfunction invalidate(cache, url) {\n  if (cache[url]) {\n    cache[url].invalid = true;\n  }\n}\n\nconst cache = {};\nsaveToCache(cache, "/api/notes", ["Shopping"], 1000);\nconsole.log(readCache(cache, "/api/notes", 1500, 5000));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'server-state-check',
      title: 'Whose Data Is It?',
      brief: 'Decide where each value belongs, and spot copies that will go out of date.',
      difficulty: 3,
      xp: 120,
      passThreshold: 0.8,
      hints: ['Server state can change without anything happening on your screen.', 'Every stored copy is one more thing that can disagree.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'concept',
          prompt: 'Which of these is server state?',
          options: [
            { id: 'a', text: 'The orders saved in a customer\'s account' },
            { id: 'b', text: 'Whether the "Filter" panel is open', feedback: 'Only this screen cares about that. It is local state.' },
            { id: 'c', text: 'The total number of orders shown in a heading', feedback: 'That can be worked out from the orders. It is derived.' },
          ],
          correct: ['a'],
          explanation: 'The orders live on the server, and they can change without anything happening on this screen.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'What is the simplest correct way to write this?',
          code: 'const [count, setCount] = useState(0);\nuseEffect(() => {\n  setCount(items.length);\n}, [items]);',
          codeLanguage: 'jsx',
          options: [
            { id: 'a', text: 'const count = items.length;' },
            { id: 'b', text: 'Keep it as it is: it works', feedback: 'It needs an extra render, and for one render the count is wrong. It is a second copy of a fact you already have.' },
            { id: 'c', text: 'Store count on the server', feedback: 'It is not server data at all. It is worked out from items.' },
          ],
          correct: ['a'],
          explanation: 'count is derived from items. Calculate it during render, and it can never disagree.',
        },
        {
          id: 'q3', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'let notes = [{ id: 1, title: "Draft" }];\nconst selectedNote = notes[0];\nnotes = [{ id: 1, title: "Final" }]; // fresh data from the server\nconsole.log(selectedNote.title);',
          accept: ['Draft'],
          explanation: 'selectedNote still points at the old object. Store the id, and look the note up in the latest list.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'A note list and a sidebar each fetch the notes into their own useState. You rename a note in the list, and the sidebar still shows the old name. What is the root of the problem?',
          options: [
            { id: 'a', text: 'There are two copies of the same server data, and nothing keeps them in step' },
            { id: 'b', text: 'The server did not save the new name', feedback: 'The server may well have saved it. The sidebar simply never asked again.' },
            { id: 'c', text: 'The sidebar should fetch more often', feedback: 'That narrows the gap but keeps two copies, and sends more requests.' },
          ],
          correct: ['a'],
          explanation: 'Keep one source of truth: fetch once in a shared parent, or use one shared cache. Invalidate it after the rename.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept',
          prompt: 'What does it mean when cached server data is stale?',
          options: [
            { id: 'a', text: 'The server may have newer data than your copy, so it should be fetched again' },
            { id: 'b', text: 'The data is wrong and must be thrown away at once', feedback: 'Stale data is often still useful. Show it, and fetch a fresh copy in the background.' },
            { id: 'c', text: 'The data was never fetched', feedback: 'That is a missing entry, not a stale one.' },
          ],
          correct: ['a'],
          explanation: 'Stale means "possibly out of date". Showing it while fetching again beats a blank screen.',
        },
        {
          id: 'q6', type: 'choice', style: 'code-reading',
          prompt: 'This component first draws with note.title = "Shopping". Later it draws again with fresh data where note.title is "Groceries". What does title hold now?',
          code: 'const [title, setTitle] = useState(note.title);',
          codeLanguage: 'jsx',
          options: [
            { id: 'a', text: '"Shopping"' },
            { id: 'b', text: '"Groceries"', feedback: 'useState only uses its starting value on the first render. Later values of note.title are not used.' },
          ],
          correct: ['a'],
          explanation: 'The starting value is read once. After that, the state is a separate copy that no longer follows the server.',
        },
      ],
    },
  ],
  masteryRequires: ['tiny-cache', 'server-state-check'],
};

/* ================================================================== */
/* react.error-boundaries                                               */
/* ================================================================== */

const errorBoundaries: Lesson = {
  estimatedMinutes: 45,
  objectives: [
    { id: 'o1', text: 'Explain what happens to the page when a component throws while React draws it.' },
    { id: 'o2', text: 'Wrap a part of the page in an error boundary with a fallback and a "Try again" button.' },
    { id: 'o3', text: 'Predict which errors a boundary catches, and which it does not, such as errors in a click handler.' },
    { id: 'o4', text: 'Choose where to put boundaries so one broken part does not blank the whole page.' },
  ],
  newTerms: [
    { term: 'error boundary', plain: 'A component that catches errors thrown while the components inside it are drawn. It shows a fallback instead of the broken part.' },
    { term: 'fallback', plain: 'What a boundary shows in place of the broken part, such as "Something went wrong" and a "Try again" button.' },
    { term: 'unmount', plain: 'To remove a component from the screen, together with everything inside it.' },
    { term: 'props', plain: 'The settings you give a component, written like HTML attributes: `<ErrorBoundary fallback={...}>`.', concept: 'props' },
    { term: 'react-error-boundary', plain: 'A small, widely used library that gives you a ready-made ErrorBoundary component, so you do not have to write one.' },
    { term: 'class component', plain: 'An older way to write a component: a class with a render method, instead of a function. Error boundaries still need one.', concept: 'classes' },
    { term: 'this', plain: 'Inside a class component, `this` means the component itself. `this.props` are its settings, and `this.state` is what it remembers.', concept: 'this' },
    { term: 'event handler', plain: 'A function React runs when something happens on the page, such as a click: `onClick={save}`.', concept: 'events' },
    { term: 'setTimeout', plain: '`setTimeout(fn, ms)` asks JavaScript to call fn once, after about ms milliseconds.', concept: 'timers' },
    { term: 'asynchronous', plain: 'Code that starts now and finishes later, such as a timer, or code that runs once data arrives from a server.', concept: 'promises' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'An error boundary is like the breakers in a fuse box',
      intro: 'In a house, each room has its own breaker in the fuse box. When a faulty kettle trips the kitchen breaker, only the kitchen goes dark. Error boundaries do this for parts of a page.',
      pairs: [
        { icon: '🏠', everyday: 'The wiring of the whole house', idea: 'The whole tree of components on the page' },
        { icon: '⚡', everyday: 'A faulty kettle shorts the kitchen', idea: 'A component throws an error while React draws it' },
        { icon: '🌑', everyday: 'With no breakers, the whole house goes dark', idea: 'With no boundary, React removes the whole app: a blank page' },
        { icon: '💡', everyday: 'The kitchen breaker trips; the other rooms stay lit', idea: 'An [[error boundary]] shows its [[fallback]]; the rest of the page keeps working' },
        { icon: '🔁', everyday: 'Fix the kettle, then flip the breaker back', idea: 'A "Try again" button resets the boundary' },
      ],
      limits: 'A breaker trips for any fault on its wires. A boundary only catches errors thrown while React draws the components inside it. An error in a click, or in code that runs later, passes it by.',
    },
    {
      kind: 'text',
      heading: 'One error, blank page',
      body: 'React draws your components by calling them. Sometimes one of them throws: the data is missing, and it reads `user.name` from undefined.\n\nIf nothing catches that error, React does not keep a half-broken page on screen. It removes the whole app, so the person sees a blank white page. A broken screen that looks fine could mislead them, so React chooses to show nothing.',
    },
    {
      kind: 'code',
      heading: 'A component that throws while drawing',
      language: 'jsx',
      code: 'function UserBadge() {\n  const user = undefined; // imagine the data is missing\n  return <p>Hello, {user.name}</p>; // TypeError while drawing\n}',
      caption: 'Reading a property of undefined throws a TypeError. Without a boundary, this one badge would blank the whole app.',
    },
    {
      kind: 'code',
      heading: 'First aid: check before you read',
      language: 'jsx',
      code: `function UserBadge() {
  const user = undefined; // imagine the data is missing
  if (user === undefined) {
    return <p>No user yet</p>;
  }
  return <p>Hello, {user.name}</p>;
}`,
      caption: 'When you know that data can be missing, ask first. This is always better than an error. But nobody thinks of every case, so you also need a safety net.',
    },
    {
      kind: 'text',
      heading: 'Catch it with a boundary',
      body: 'An [[error boundary]] is a component you wrap around part of the page. If a component inside it throws while React draws it, the boundary catches the error. It shows its [[fallback]] instead, and only that part is lost.\n\nReact itself only lets a [[class component]] be a boundary. Most apps use the [[react-error-boundary]] library, which gives you a ready-made one. You give it the fallback as one of its [[props]].',
    },
    {
      kind: 'code',
      heading: 'Wrap the risky part',
      language: 'jsx',
      code: 'import { ErrorBoundary } from "react-error-boundary";\n\nfunction App() {\n  return (\n    <main>\n      <Menu />\n      <ErrorBoundary fallback={<p>Could not show the badge.</p>}>\n        <UserBadge />\n      </ErrorBoundary>\n      <Footer />\n    </main>\n  );\n}',
      caption: 'When UserBadge throws, the boundary shows "Could not show the badge." The Menu and the Footer stay on screen.',
    },
    {
      kind: 'trace',
      heading: 'A boundary is a try and catch around drawing',
      intro: 'Plain JavaScript, as a small model. Components give back text, and drawBoundary plays the part of an error boundary.',
      code: 'function UserBadge() {\n  const user = undefined;\n  return "Hello, " + user.name;\n}\nfunction Menu() {\n  return "Menu";\n}\nfunction drawBoundary(child, fallback) {\n  try {\n    return child();\n  } catch (error) {\n    console.log("caught:", error.message);\n    return fallback;\n  }\n}\nconsole.log(Menu());\nconsole.log(drawBoundary(UserBadge, "Could not show the badge."));\nconsole.log("the rest of the page still works");',
      steps: [
        { line: 16, say: 'Draw the menu. Nothing goes wrong.', out: 'Menu' },
        { line: 17, say: 'Draw the badge inside a boundary.' },
        { line: 10, say: 'Inside try, the boundary calls the badge component.' },
        { line: 3, say: 'user is undefined, so reading user.name throws a TypeError. The badge stops here.' },
        { line: 11, say: 'The error travels back up to the boundary\'s catch.' },
        { line: 12, say: 'A real boundary would send the error to your error log here.', out: 'caught: Cannot read properties of undefined (reading \'name\')' },
        { line: 13, say: 'The boundary gives back its fallback instead of the badge.', out: 'Could not show the badge.' },
        { line: 18, say: 'The program carries on. Only the badge was replaced.', out: 'the rest of the page still works' },
      ],
    },
    {
      kind: 'pipeline',
      heading: 'An error looks for the nearest boundary',
      intro: 'A page can have several boundaries, one inside another. Follow one error on its way up.',
      stages: [
        { name: 'The page', detail: 'One boundary stands around the whole app. A second one stands around the comments only.', view: 'outer boundary\n  Menu\n  inner boundary\n    Comments\n      Comment' },
        { name: 'A component throws', detail: 'Comment stands two levels inside the inner boundary. It throws while React draws it.', view: 'outer boundary\n  Menu\n  inner boundary\n    Comments\n      Comment   ✘ error' },
        { name: 'The error travels up', detail: 'React looks at the components above it, one by one. Comments is not a boundary, so the search goes on.', view: 'outer boundary\n  Menu\n  inner boundary\n    Comments    ↑ not a boundary\n      Comment   ✘' },
        { name: 'The nearest boundary catches it', detail: 'The inner boundary shows its fallback in place of everything inside it. The error stops there.', view: 'outer boundary\n  Menu\n  inner boundary  ✔ caught\n    "Could not show the comments."' },
        { name: 'The rest stays', detail: 'The outer boundary never notices. The menu still works.', view: 'Menu\nCould not show the comments.' },
      ],
    },
    {
      kind: 'text',
      heading: 'What a boundary does not catch',
      body: 'A boundary catches errors that happen while React draws the components inside it, and errors in their effects. These pass it by:\n\n- **Errors in an [[event handler]]**, such as a click. React is not drawing at that moment.\n- **Errors in [[asynchronous]] code**: code inside a [[setTimeout]], or code that runs once data arrives. It runs later, long after drawing has finished.\n- **Errors in the boundary itself**, including its own fallback. The next boundary further up catches those.\n\nFor these, use try and catch where the error happens, and show a message yourself.',
    },
    {
      kind: 'code',
      heading: 'Catch click errors in the handler',
      language: 'jsx',
      code: 'function SaveButton() {\n  function handleClick() {\n    try {\n      saveNote();\n    } catch (error) {\n      alert("Could not save: " + error.message);\n    }\n  }\n  return <button onClick={handleClick}>Save</button>;\n}',
      caption: 'The click happens after drawing. A boundary around SaveButton would never see this error, so the handler catches it itself.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'A boundary will not catch a click',
      body: 'The most common surprise: you wrap a button in a boundary, its click handler throws, and no fallback appears. That is expected. Boundaries watch React drawing your components, not clicks.\n\nCatch errors in event handlers and in asynchronous code with try and catch, right where they happen.',
    },
    {
      kind: 'text',
      heading: 'Where to put boundaries',
      body: 'Put a boundary around each part of the page that can fail on its own: a chart, the comments, a sidebar. If one breaks, the others keep working.\n\nAlso put one boundary around the whole app, as a last resort. Its fallback can say "Something went wrong" with a "Reload" button. That beats a blank page.\n\nYou do not need one around every small component. A fallback in the middle of a sentence helps nobody.',
    },
    {
      kind: 'text',
      heading: 'Try again, and keep a record',
      body: 'Give the library a `fallbackRender` function instead of a fixed fallback. It receives the error and a `resetErrorBoundary` function. Calling resetErrorBoundary draws the children again, which helps if the problem has gone away.\n\nAn `onError` function runs every time the boundary catches an error. Send the error to your error log there, so you learn about crashes that people really saw.',
    },
    {
      kind: 'code',
      heading: 'A fallback with a "Try again" button',
      language: 'jsx',
      code: '<ErrorBoundary\n  fallbackRender={(info) => (\n    <div>\n      <p>The comments could not be shown.</p>\n      <button onClick={info.resetErrorBoundary}>Try again</button>\n    </div>\n  )}\n  onError={(error) => console.log("Logged:", error.message)}\n>\n  <Comments />\n</ErrorBoundary>',
      caption: 'info.error holds the error. Show people a plain message, and keep the details for your log.',
    },
    {
      kind: 'text',
      heading: 'What the fallback function does',
      body: 'Look at `fallbackRender` once more. Its value is a function: `(info) => ( ... )`. The library calls it after an error, and shows the JSX that it gives back.\n\nThe library hands it an object, here called info. You find two things in it: `info.error` is the error, and `info.resetErrorBoundary` is a function.\n\nThe button gets that function without round brackets. So it runs on the click, not straight away.',
    },
    {
      kind: 'text',
      heading: 'Inside the box: a class component',
      body: 'React has no function version of a boundary yet. A boundary must be a [[class component]], with a method called getDerivedStateFromError. This is roughly what the library does for you. You only need to recognise it.',
    },
    {
      kind: 'code',
      heading: 'An error boundary written by hand',
      language: 'jsx',
      code: 'import { Component } from "react";\n\nclass ErrorBoundary extends Component {\n  state = { hasError: false };\n\n  static getDerivedStateFromError(error) {\n    return { hasError: true }; // switch to the fallback\n  }\n\n  componentDidCatch(error, info) {\n    console.log("Logged:", error.message); // send it to your error log\n  }\n\n  render() {\n    if (this.state.hasError) {\n      return this.props.fallback;\n    }\n    return this.props.children; // the components inside the boundary\n  }\n}',
      caption: 'getDerivedStateFromError flips hasError to true, so render shows the fallback. componentDidCatch is for keeping a record. [[this]] means the boundary itself.',
    },
    {
      kind: 'code',
      heading: 'For the exercise: three small tools',
      language: 'js',
      code: `function Menu() {
  return "Menu";
}

// 1. Is it a function, or something else?
console.log(typeof Menu);              // function
console.log(typeof { child: Menu });   // object

// 2. A function can be a property. Call it with round brackets.
const box = { child: Menu };
console.log(box.child());              // Menu

// 3. join makes one text of an array, with your text between the items
const parts = ["Menu", "Footer"];
console.log(parts.join(" | "));        // Menu | Footer`,
      caption: 'In the exercise, a page is an array with two kinds of items: components (functions) and boundaries (objects).',
    },
    {
      kind: 'summary',
      points: [
        'If a component throws while React draws it and nothing catches the error, React removes the whole app: a blank page.',
        'An error boundary catches errors thrown while the components inside it are drawn, and shows a fallback instead.',
        'Boundaries do not catch errors in event handlers, in asynchronous code or in the boundary itself. Use try and catch there.',
        'Put boundaries around parts that can fail on their own, plus one around the whole app.',
        'Most apps use the react-error-boundary library. Its fallbackRender can offer a "Try again" button.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Expecting a boundary to catch an error thrown in onClick or in a function run by setTimeout.', why: 'Boundaries only catch errors while React draws. Clicks and timers run later, outside drawing.', fix: 'Wrap that code in try and catch, and show a message yourself.' },
    { mistake: 'Having just one boundary, around the whole app.', why: 'Any small failure replaces the whole page with the fallback.', fix: 'Add boundaries around parts that can fail on their own, such as a chart or the comments.' },
    { mistake: 'Showing the raw error message to people.', why: 'Messages such as "Cannot read properties of undefined" mean nothing to them, and can reveal details of your code.', fix: 'Show a plain message and a way to try again. Send the details to your log in onError.' },
  ],
  realWorld: [
    'Dashboards wrap each chart in its own boundary. One broken chart shows "Could not load", and the others still work.',
    'Apps send what onError or componentDidCatch receives to an error log, so developers hear about crashes people saw.',
    'Many apps have one boundary around everything, with a friendly "Something went wrong. Reload the page." screen.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'boundary-warmup',
      title: 'Warm-Up: Stop the Fall',
      brief: 'Three small jobs: check for missing data, catch an error while drawing, and catch an error in a click. Components give back text here.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: put this above the return: `if (user === undefined) { return "No user yet"; }`.',
        'Job 2: `try { return component(); } catch (error) { return fallback; }`.',
        'Job 3: the same shape. In the try part, call save() and return "Saved". In the catch part, use error.message.',
      ],
      starterCode: `// 1. Repair badge. Without a user, it stops with an error.
//    Then it should give back "No user yet".
function badge(user) {
  return "Hello, " + user.name;
}

// 2. You are the boundary. Call component() and give back its text.
//    If it stops with an error, give back the fallback instead.
function drawSafely(component, fallback) {

}

// 3. A click handler. Call save(), then give back "Saved".
//    If save stops with an error, give back
//    "Could not save: " and the message of the error.
function handleClick(save) {

}

function Chart() { throw new Error("No data"); }
function Menu() { return "Menu"; }
function brokenSave() { throw new Error("You are offline"); }

console.log(drawSafely(Menu, "Oh no"));
console.log(drawSafely(Chart, "Could not show the chart."));
console.log(handleClick(brokenSave));
console.log(badge({ name: "Ada" }));
// When job 1 is done, take away the two slashes in front of the next line:
// console.log(badge(undefined));
`,
      tests: [
        reactCheck('t1', 'badge works with a user and without one', 'gave(badge({ name: "Ada" }), "Hello, Ada", "For Ada, it"); let text = ""; try { text = badge(undefined); } catch (error) { throw new Error("Without a user, it stopped with an error: " + error.message); } gave(text, "No user yet", "Without a user, it");'),
        reactCheck('t2', 'drawSafely gives back the text of a component that works', 'gave(drawSafely(() => "Menu", "Oh no"), "Menu", "For a working component, it");'),
        reactCheck('t3', 'drawSafely gives back the fallback for a broken component', 'let text = ""; try { text = drawSafely(() => { throw new Error("No data"); }, "Oh no"); } catch (error) { throw new Error("The error was not caught."); } gave(text, "Oh no", "For a broken component, it");'),
        reactCheck('t4', 'handleClick says "Saved", or says what went wrong', 'let count = 0; gave(handleClick(() => { count = count + 1; }), "Saved", "When save works, it"); must(count === 1, "save was called " + count + " times."); let text = ""; try { text = handleClick(() => { throw new Error("You are offline"); }); } catch (error) { throw new Error("The error was not caught."); } gave(text, "Could not save: You are offline", "When save fails, it");'),
      ],
      solution: `function badge(user) {
  if (user === undefined) {
    return "No user yet";
  }
  return "Hello, " + user.name;
}

function drawSafely(component, fallback) {
  try {
    return component();
  } catch (error) {
    return fallback;
  }
}

function handleClick(save) {
  try {
    save();
    return "Saved";
  } catch (error) {
    return "Could not save: " + error.message;
  }
}

function Chart() { throw new Error("No data"); }
function Menu() { return "Menu"; }
function brokenSave() { throw new Error("You are offline"); }

console.log(drawSafely(Menu, "Oh no"));
console.log(drawSafely(Chart, "Could not show the chart."));
console.log(handleClick(brokenSave));
console.log(badge({ name: "Ada" }));
console.log(badge(undefined));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'safe-render',
      title: 'Draw a Page That Survives',
      brief: 'Write `renderPage`, a small model of React drawing a page. Boundaries catch errors from their child and use the fallback, while an error outside any boundary still stops everything.',
      difficulty: 3,
      xp: 150,
      hints: [
        'Make an array of texts, push one text per item, then `return parts.join(" | ");`.',
        'Tell the two kinds apart with `typeof item === "function"`. Anything else is a boundary.',
        'For a boundary: `try { parts.push(item.child()); } catch (error) { ... }`.',
        'In the catch, push `error.message` into errorLog, then push `item.fallback` into parts. Do not put a try around plain components.',
      ],
      starterCode: '// A small model of React drawing a page.\n// It runs as it is, but it draws an empty page.\n// A component is a function that gives back its text.\n// A boundary is an object: { fallback: "text to show", child: aComponent }.\n\nfunction Menu() { return "Menu"; }\nfunction Comments() { return "3 comments"; }\nfunction BrokenChart() { throw new Error("Chart failed"); }\nfunction Footer() { return "Footer"; }\n\n// errorLog plays the part of componentDidCatch: it collects error messages.\nconst errorLog = [];\n\n// renderPage(items): items is an array of components and boundaries.\n// 1. Draw each item, then join their texts with " | ".\n// 2. A component (typeof item === "function"): call it and use its text.\n// 3. A boundary: call item.child() inside try.\n//    If it throws, push error.message into errorLog and use item.fallback.\n// 4. Do not catch errors from components outside a boundary.\n//    As in React, an error with no boundary must stop renderPage.\nfunction renderPage(items) {\n  return "";\n}\n\nconsole.log(renderPage([Menu, { fallback: "Chart unavailable", child: BrokenChart }, Footer]));\n',
      tests: [
        givesBack('t1', 'renderPage([Menu, Footer])', 'Menu | Footer', 'Plain components are drawn in order: "Menu | Footer"'),
        givesBack('t2', 'renderPage([Menu, { fallback: "x", child: Comments }])', 'Menu | 3 comments', 'A boundary with a working child shows the child'),
        reactCheck('t3', 'A boundary around a broken child shows its fallback, and the rest still draws', 'let text = ""; try { text = renderPage([Menu, { fallback: "Chart unavailable", child: BrokenChart }, Footer]); } catch (error) { throw new Error("The boundary did not catch the error: " + error.message); } gave(text, "Menu | Chart unavailable | Footer");'),
        reactCheck('t4', 'Each boundary only replaces its own child', 'let text = ""; try { text = renderPage([{ fallback: "No chart", child: BrokenChart }, { fallback: "No comments", child: Comments }]); } catch (error) { throw new Error("The boundary did not catch the error: " + error.message); } gave(text, "No chart | 3 comments");'),
        reactCheck('t5', 'A caught error\'s message is added to errorLog', 'errorLog.length = 0; try { renderPage([{ fallback: "x", child: BrokenChart }]); } catch (error) { throw new Error("The boundary did not catch the error: " + error.message); } must(show(errorLog) === show(["Chart failed"]), "After one broken chart, errorLog is " + show(errorLog) + ".");'),
        reactCheck('t6', 'An error outside any boundary is not caught: it stops renderPage', 'let stopped = "nothing"; let text; try { text = renderPage([Menu, BrokenChart]); } catch (error) { stopped = error.message; } must(stopped !== "nothing", "renderPage did not stop. It gave back " + show(text) + "."); must(stopped === "Chart failed", "It stopped with another error: " + stopped);'),
      ],
      solution: 'function Menu() { return "Menu"; }\nfunction Comments() { return "3 comments"; }\nfunction BrokenChart() { throw new Error("Chart failed"); }\nfunction Footer() { return "Footer"; }\n\nconst errorLog = [];\n\nfunction renderPage(items) {\n  const parts = [];\n  for (const item of items) {\n    if (typeof item === "function") {\n      parts.push(item()); // no boundary: an error here stops everything\n    } else {\n      try {\n        parts.push(item.child());\n      } catch (error) {\n        errorLog.push(error.message);\n        parts.push(item.fallback);\n      }\n    }\n  }\n  return parts.join(" | ");\n}\n\nconsole.log(renderPage([Menu, { fallback: "Chart unavailable", child: BrokenChart }, Footer]));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'boundary-check',
      title: 'Caught or Not?',
      brief: 'Decide which errors a boundary catches, and what the person sees.',
      difficulty: 2,
      xp: 120,
      passThreshold: 0.8,
      hints: ['A boundary only watches React drawing the components inside it.', 'Clicks and timers run after drawing has finished.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'A component throws while React draws it. There is no error boundary anywhere. What does the person see?',
          options: [
            { id: 'a', text: 'A blank page: React removes the whole app' },
            { id: 'b', text: 'The page, with only that component missing', feedback: 'That is what a boundary gives you. Without one, React removes everything.' },
            { id: 'c', text: 'The page as it was before the error', feedback: 'React does not keep a half-broken screen. It removes the whole app.' },
          ],
          correct: ['a'],
          explanation: 'With nothing to catch the error, React unmounts the whole app. A boundary limits the damage to one part.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'The person clicks Delete. What happens?',
          code: 'function DeleteButton() {\n  function handleClick() {\n    throw new Error("Delete failed");\n  }\n  return <button onClick={handleClick}>Delete</button>;\n}\n\n<ErrorBoundary fallback={<p>Something went wrong.</p>}>\n  <DeleteButton />\n</ErrorBoundary>',
          codeLanguage: 'jsx',
          options: [
            { id: 'a', text: 'The boundary does not catch it. No fallback appears, and the error goes uncaught.' },
            { id: 'b', text: 'The boundary shows "Something went wrong."', feedback: 'The error happens in an event handler, after drawing. Boundaries only catch errors while drawing.' },
            { id: 'c', text: 'The whole page goes blank', feedback: 'React was not drawing when the click happened, so the page stays. The error is simply not caught.' },
          ],
          correct: ['a'],
          explanation: 'Errors in event handlers pass boundaries by. Catch them in the handler with try and catch, and show a message yourself.',
        },
        {
          id: 'q3', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? Type each printed line, with a space between them.',
          code: 'function Broken() {\n  throw new Error("Chart failed");\n}\nfunction boundary(child, fallback) {\n  try {\n    return child();\n  } catch (error) {\n    return fallback;\n  }\n}\nconsole.log(boundary(Broken, "Chart unavailable"));\nconsole.log("Menu");',
          accept: ['Chart unavailable Menu', 'Chart unavailable, Menu'],
          explanation: 'Broken throws, so the catch gives back the fallback. The program carries on and prints "Menu".',
        },
        {
          id: 'q4', type: 'choice', style: 'concept',
          prompt: 'Select ALL the errors that an error boundary catches.',
          options: [
            { id: 'a', text: 'A component inside it throws while React draws it' },
            { id: 'b', text: 'A component deep inside it, several levels down, throws while React draws it' },
            { id: 'c', text: 'A click handler inside it throws', feedback: 'Event handlers run after drawing. Boundaries do not see them.' },
            { id: 'd', text: 'A function run by setTimeout inside it throws', feedback: 'Timers run later, outside drawing.' },
            { id: 'e', text: 'The boundary\'s own fallback throws', feedback: 'A boundary cannot catch its own errors. The next boundary up catches them.' },
          ],
          correct: ['a', 'b'],
          explanation: 'A boundary catches errors from drawing any component below it, at any depth. Clicks, timers and its own errors pass it by.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'A dashboard has a sales chart, a news feed and a to-do list. Each gets its data separately. Where should the error boundaries go?',
          options: [
            { id: 'a', text: 'One around each of the three parts, plus one around the whole app' },
            { id: 'b', text: 'Only one, around the whole app', feedback: 'Then a broken chart replaces the whole dashboard with the fallback.' },
            { id: 'c', text: 'One around every single component, however small', feedback: 'That is far more than needed, and fallbacks in tiny places are confusing.' },
          ],
          correct: ['a'],
          explanation: 'Wrap parts that can fail on their own, so one failure does not take the others down. The outer boundary is the last resort.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept',
          prompt: 'Why do most apps use the react-error-boundary library instead of a function component?',
          options: [
            { id: 'a', text: 'React only lets a class component be a boundary, and the library has one ready-made' },
            { id: 'b', text: 'Function components cannot throw errors', feedback: 'They can, and often do. They just cannot catch errors from other components while drawing.' },
            { id: 'c', text: 'The library makes the errors stop happening', feedback: 'It only catches them and shows the fallback. You still need to fix the cause.' },
          ],
          correct: ['a'],
          explanation: 'Catching drawing errors needs getDerivedStateFromError, which only class components have. The library wraps that up for you.',
        },
      ],
    },
  ],
  masteryRequires: ['safe-render', 'boundary-check'],
};

/** Lessons keyed by topic id. */
export const reactAppsLessons: Record<TopicId, Lesson> = {
  'react.routing': routing,
  'react.forms': forms,
  'react.api-integration': apiIntegration,
  'react.server-vs-local-state': serverVsLocalState,
  'react.error-boundaries': errorBoundaries,
};
