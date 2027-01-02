import type { DevtoolsRow, Lesson, TopicId } from '../types';
import { givesBack } from './fund-kit';

/**
 * Lessons for: devtools.network, devtools.failed-requests, devtools.blocked-requests, devtools.slow-network, devtools.storage.
 *
 * Written for complete beginners (docs/product/content-style-guide.md).
 * Labels, rows and error texts were read from the real DevTools of Chrome 159,
 * with the practice pages below. The places (practice.html:5) are the line
 * numbers of those pages: change both together.
 */

/* ================================================================== */
/* devtools.network                                                     */
/* ================================================================== */

const LIST_COLUMNS = ['Name', 'Status', 'Type', 'Initiator', 'Size', 'Time'];
const LUNCH_PAGE = 'Lunch menu\n[broken picture]\n[ Load the menu ]';
const LUNCH_LIST: DevtoolsRow[] = [
  { text: ['practice.html', '200', 'document', 'Other', '0.3 kB', '7 ms'] },
  { text: ['soup.png', '(failed) net::ERR_FIL…', '', 'practice.html:4', '0.0 kB', '6 ms'], tone: 'error' },
  { text: ['data:text/css,h1{co…', '200', 'stylesheet', 'practice.html:2', '(memory cache)', '0 ms'] },
  { text: ['data:application/js…', '200', 'json', 'practice.html:7', '0.0 kB', '2 ms'] },
];
const ORDER_PAGE = 'Table 4\n[ Order 2 soups ]';
const ORDER_LIST: DevtoolsRow[] = [
  { text: ['shop.html', '200'] },
  { text: ['shop.js', '200'] },
  { text: ['orders?table=4', '201'], here: true },
];

const network: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Open the Network panel and get a complete list of what a page asks for.' },
    { id: 'o2', text: 'Read one row of the list: what was asked, how it went, who asked, how big and how long.' },
    { id: 'o3', text: 'Open one request, and see exactly what was sent and what came back.' },
    { id: 'o4', text: 'Find the one request you need in a long list.' },
  ],
  newTerms: [
    { term: 'Network panel', plain: 'The part of DevTools that lists every request of a page, one row for each.' },
    { term: 'initiator', plain: 'Whoever started a request: a line of the HTML, a line of a script, or you.' },
    { term: 'payload', plain: 'The data that a request takes along to the server, such as the order of a guest.' },
    { term: 'fetch', plain: 'A function of the browser. A script calls it to send a request: `fetch("/menu")`.' },
    { term: 'data address', plain: 'An address that holds the data itself and starts with `data:`. Nothing has to travel. It is handy for practice.' },
    { term: 'cache', plain: 'The browser\'s store of copies. A file from there does not have to be sent again.', concept: 'caching' },
    { term: 'GET', plain: 'The kind of request that only asks for something.', concept: 'http-methods' },
    { term: 'net::ERR_', plain: 'How Chrome begins the name of a problem when no answer came. The rest of the name says why.', concept: 'net-errors' },
    { term: 'call stack', plain: 'The list of functions that led to this moment: who called whom. The newest is at the top.', concept: 'call-stack' },
    { term: 'cookie', plain: 'A small piece of text that a site leaves in your browser. Often it is the pass that keeps you signed in.', concept: 'cookies' },
    { term: 'Authorization', plain: 'A request header that carries proof of who is asking.', concept: 'authn-authz' },
    { term: 'POST', plain: 'The kind of request that brings new data to the server, such as an order.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'The post book of an office',
      intro: 'An office sends letters all day and gets answers. At the door lies a book. Somebody writes down every letter that goes out, and what came back.',
      pairs: [
        { icon: '📒', everyday: 'The post book, one line for each letter', idea: 'The [[Network panel]], one row for each request' },
        { icon: '🧑', everyday: 'Who in the office sent the letter', idea: 'The [[initiator]]: the line of code that asked' },
        { icon: '✉️', everyday: 'What was inside the envelope', idea: 'The [[payload]]: the data that was sent' },
        { icon: '📨', everyday: 'The answer, with its date and its stamp', idea: 'The response, with its status and its headers' },
      ],
      limits: 'An office opens its book in the morning. DevTools opens it only when you open DevTools. Earlier requests may be missing.',
    },
    {
      kind: 'text',
      heading: 'Open it first, then load the page',
      body: 'Open DevTools with F12 (Mac: Cmd+Option+I), and click the **Network** tab. Is there no such tab? Click the `>>` at the end of the row.\n\nThe list is probably empty. That is normal: the [[Network panel]] writes down only what happens **while DevTools is open**.\n\nSo press F5 now (Mac: Cmd+R). The page loads again, and the rows appear from top to bottom.',
    },
    {
      kind: 'code',
      heading: 'A page that asks for three things',
      language: 'html',
      code: `<!DOCTYPE html>
<link rel="stylesheet" href="data:text/css,h1{color:teal}">
<h1>Lunch menu</h1>
<img src="soup.png" alt="Soup of the day">
<button onclick="fetch('data:text/plain,Soup 5')">Load the menu</button>
<script>
  fetch('data:application/json,{"dish":"Soup","price":5}');
</script>`,
      caption: 'Line 2 asks for a style sheet, line 4 for a picture, and line 7 for the menu, with [[fetch]]. The text in `onclick` runs when you click the button. Two things come from a [[data address]], so this page works without any server. The picture does not exist, on purpose.',
    },
    {
      kind: 'devtools',
      heading: 'Reading the list',
      intro: 'This is what you see after pressing F5 on the page above.',
      steps: [
        { panel: 'Network', page: LUNCH_PAGE, columns: LIST_COLUMNS, rows: LUNCH_LIST, note: 'Four rows. The first one is nearly always the page itself. Its HTML names the other three.' },
        { panel: 'Network', page: LUNCH_PAGE, columns: LIST_COLUMNS, rows: LUNCH_LIST.map((r, i) => (i === 1 ? { ...r, here: true } : r)), note: 'The red row failed. There is no `soup.png` beside the page, so there is no status number. It says `(failed)` and the reason: the file was not found.' },
        { panel: 'Network', page: LUNCH_PAGE, columns: LIST_COLUMNS, rows: LUNCH_LIST.map((r, i) => (i === 3 ? { ...r, here: true } : r)), note: 'The [[initiator]] of this row is `practice.html:7`. That is the line with `fetch`. Click it, and you see the code.' },
        { panel: 'Network', page: LUNCH_PAGE, columns: LIST_COLUMNS, rows: LUNCH_LIST.map((r, i) => (i === 2 ? { ...r, here: true } : r)), note: 'This size says `(memory cache)`. Chrome took the style sheet from its own store of copies, the [[cache]].' },
        { panel: 'Network', page: LUNCH_PAGE, columns: LIST_COLUMNS, rows: [...LUNCH_LIST, { text: ['data:text/plain,Soup…', '200', 'text/plain', 'practice.html:5', '0.0 kB', '1 ms'], here: true }], note: 'You clicked the button, and a fifth row appears at the bottom. The page did not change, but now you know that the click really asked for something.' },
      ],
    },
    {
      kind: 'steps',
      heading: 'What each column says',
      steps: [
        { title: 'Name', detail: 'The last part of the address. Rest the mouse on it to see the whole address.' },
        { title: 'Status', detail: 'The status code of the answer, such as 200 or 404. Words in brackets, such as `(failed)`, mean that the page got **no** answer.' },
        { title: 'Type', detail: 'What kind of thing it is: `document` for a page, then `stylesheet`, `script`, `png`. Requests from a script say `fetch`, `xhr` or `json`.' },
        { title: 'Initiator', detail: 'Who asked. `menu.js:12` means line 12 of that file. `Other` is often you, with F5 or the address bar.' },
        { title: 'Size', detail: 'How much travelled, in kB or MB. `(memory cache)` and `(disk cache)` mean: a copy that was here already.' },
        { title: 'Time', detail: 'How long it took from the start to the end. 1,000 ms is one second. `Pending` means that it is still running.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Open one request',
      body: 'Click the **name** of a row. A part with tabs opens beside the list. Each tab answers one question:\n\n- **Headers**: which address was it, which status came back, and which headers went both ways?\n- **Payload**: which data did the page send? The tab is missing when nothing was sent.\n- **Preview**: the answer, tidied up. You can unfold data and see pictures.\n- **Response**: the answer exactly as it came, as text.\n- **Initiator**: which function asked, and who called that function?\n- **Timing**: what was the time spent on?\n\nThe small cross at the left of the tabs closes this part again.',
    },
    {
      kind: 'devtools',
      heading: 'One order, from click to answer',
      intro: 'A guest at table 4 clicks "Order 2 soups". The shop is made up. Follow the order through the tabs.',
      steps: [
        { panel: 'Network', page: ORDER_PAGE, columns: ['Name', 'Status'], rows: ORDER_LIST, note: 'After the click there is a new row. 201 means "created": the server has made an order. Click its name.' },
        { panel: 'Network', page: ORDER_PAGE, columns: ['Name', 'Status'], rows: ORDER_LIST, side: { title: 'Headers · General', rows: [{ text: 'Request URL: https://shop.example/orders?table=4', here: true }, { text: 'Request method: POST' }, { text: 'Status code: 201 Created' }] }, note: '**Headers**, top part. Here is the whole address. Always read it letter by letter: many faults are typos in it. [[POST]] means that data was sent along.' },
        { panel: 'Network', page: ORDER_PAGE, columns: ['Name', 'Status'], rows: ORDER_LIST, side: { title: 'Headers · Request headers', rows: [{ text: 'content-type: application/json', here: true }, { text: 'user-agent: Mozilla/5.0 (Windows NT 10.0; …' }] }, note: 'Further down stand the response headers, and then the request headers. This one tells the server that the data is JSON.' },
        { panel: 'Network', page: ORDER_PAGE, columns: ['Name', 'Status'], rows: ORDER_LIST, side: { title: 'Payload', rows: [{ text: 'Query string parameters' }, { text: '  table: 4', here: true }, { text: 'Request payload' }, { text: '  {dish: "Soup", count: 2}', here: true }] }, note: '**Payload** shows both places where data can travel. One is the address after the `?`. The other is the body of the request.' },
        { panel: 'Network', page: ORDER_PAGE, columns: ['Name', 'Status'], rows: ORDER_LIST, side: { title: 'Response', rows: [{ text: '{"order": 871, "ready": "12:40"}' }] }, note: '**Response** is the plain answer. The server gave the order the number 871.' },
        { panel: 'Network', page: 'Table 4\nReady at 12:40', columns: ['Name', 'Status'], rows: ORDER_LIST, side: { title: 'Initiator', rows: [{ text: 'Request call stack' }, { text: '  sendOrder  @ shop.js:31', here: true }] }, note: '**Initiator** leads back into the code. The function `sendOrder` asked, in line 31 of `shop.js`.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Whose fault is it?',
      body: 'Two people often argue: "Your page is wrong!" "No, your server is wrong!" The Network panel settles it.\n\n- The **payload** is wrong? Then the page sent wrong data. Look at the code of the page.\n- The payload is right, but the **response** is wrong? Then look at the server.\n- Both are right, but the **page shows** something wrong? Then the page reads the answer wrongly.\n- There is **no row** at all? Then the page never asked. Look at the Console, and at the code of the button.',
    },
    {
      kind: 'text',
      heading: 'Find one row among two hundred',
      body: 'Large sites make hundreds of requests. Below the top bar you find two helpers:\n\n- The **buttons** show one kind only. **Fetch/XHR** is the most useful: it shows the requests that scripts make for data. **Img** shows pictures, **Doc** pages. **All** shows everything again.\n- The **Filter** box takes a part of an address, such as `menu`. It also understands `status-code:404`.\n\nThree switches at the top help as well:\n\n- The circle with a line through it empties the list. Do that just **before** you click the button you want to test. Then only the new rows are there.\n- **Keep log** keeps the rows when another page loads. You need it for links and for signing in. Older versions call it **Preserve log**.\n- The round button at the far left stops and starts the recording. Red means that it is recording.',
    },
    {
      kind: 'trace',
      heading: 'What the filter does',
      intro: 'A filter goes through the rows and keeps those that fit. Here is a small model of it.',
      code: 'const rows = [\n  { name: "shop.html", type: "document", status: 200 },\n  { name: "menu", type: "fetch", status: 404 },\n  { name: "prices", type: "fetch", status: 200 },\n];\nfor (const row of rows) {\n  if (row.type === "fetch") {\n    console.log(row.name, row.status);\n  }\n}',
      steps: [
        { line: 1, say: 'Three requests, each with a name, a type and a status.', vars: { rows: '3 rows' } },
        { line: 7, say: 'The page itself has the type "document". It does not fit, so nothing is printed.', vars: { rows: '3 rows', row: 'shop.html, document, 200' } },
        { line: 7, say: 'The next one is a fetch. It fits.', vars: { rows: '3 rows', row: 'menu, fetch, 404' } },
        { line: 8, say: 'The filter shows it. It is also the one that failed.', vars: { rows: '3 rows', row: 'menu, fetch, 404' }, out: 'menu 404' },
        { line: 7, say: 'The last one fits too.', vars: { rows: '3 rows', row: 'prices, fetch, 200' } },
        { line: 8, say: 'Two rows are left of three. Nothing is deleted: the button **All** brings back the rest.', vars: { rows: '3 rows', row: 'prices, fetch, 200' }, out: 'prices 200' },
      ],
    },
    {
      kind: 'steps',
      heading: 'Try it in your own browser',
      steps: [
        { title: 'Open the lunch menu', detail: 'Save the page above as `practice.html` and open it. Press F12 (Mac: Cmd+Option+I), click **Network**, then press F5 (Mac: Cmd+R).' },
        { title: 'Find the red row', detail: 'You see four rows. Click `soup.png`. Under **Headers**, read the whole address at which Chrome looked for the picture.' },
        { title: 'Read the menu', detail: 'Click the row that begins with `data:application`. Look at **Response**, then at **Preview**. Close the part with its cross, and click the button on the page: a new row comes.' },
        { title: 'Try the buttons', detail: 'Click **Img**: only the picture is left. Click **Fetch/XHR**, then **All**.' },
        { title: 'Visit a real server', detail: 'Open `https://example.com` in a new tab, with DevTools and the Network panel open. Press F5. Click the first row and find `content-type` among the response headers.' },
        { title: 'Ask for something yourself', detail: 'Still on that page, open the Console and type `fetch("/menu.json")`. Back in Network there is a red row with status 404. This site has no menu.' },
        { title: 'Send something along', detail: 'Type `fetch("/?table=4")` in the Console. Click the new row in Network, then **Payload**. There is your `table: 4`.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'A picture of your requests can hold your secrets',
      body: 'The request headers often contain a pass that proves who you are, in lines such as `cookie` and `authorization`. Whoever has it can act in your name.\n\nSomebody helps you and wants to see a request? Show them the address, the status and the response. Cover those two lines. Do not send a whole saved list to strangers.',
    },
    {
      kind: 'summary',
      points: [
        'Open the Network panel first, then load the page. It only records while DevTools is open.',
        'Each row is one request: Name, Status, Type, Initiator, Size and Time.',
        'Click a name. Headers shows the full address, Payload what was sent, Response what came back.',
        'Compare the payload with the response. Then you know whether the page or the server is wrong.',
        'Empty the list before you click the button that you want to test.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Opening the Network panel after the page has loaded, and thinking that the page asks for nothing.', why: 'DevTools writes down requests only while it is open.', fix: 'Leave it open and press F5 (Mac: Cmd+R).' },
    { mistake: 'Searching for a request while a filter is still on.', why: 'A word in the Filter box, or a button such as Img, hides all other rows.', fix: 'Empty the box and click **All**. The bottom line says, for example, "3 / 40 requests".' },
    { mistake: 'Looking only at the status, and not at the response.', why: 'Status 200 says that an answer came. It does not say that the answer is what you need.', fix: 'Open **Response** and read it.' },
    { mistake: 'Losing the rows because a click leads to another page.', why: 'With a new page, Chrome starts a new list.', fix: 'Tick **Keep log** before you click.' },
  ],
  realWorld: [
    'Developers of a page and of its server often sit in different teams. A picture of the Payload and Response tabs ends many of their arguments.',
    'Open the Network panel on a news site and load it again. Hundreds of rows are normal, many of them for adverts.',
    'Curious people use this panel to learn where a page gets its data, for example the times of the next buses.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'read-the-list',
      title: 'Warm-up: Read the Request List',
      brief: 'Write three small functions that answer questions about a list of requests. This is a model of the list: nothing is sent.',
      difficulty: 2,
      xp: 70,
      hints: [
        'All three go through the list with `for (const row of rows)`, and ask an `if` about each row.',
        'Job 1: a row went wrong when `row.status >= 400`. Then `found.push(row.name);`.',
        'Job 2: compare the type and push the name: `if (row.type === type) { found.push(row.name); }`.',
        'Job 3: start with `let total = 0;`, add `row.kB` in the loop, and give back the total after the loop.',
      ],
      starterCode: 'const page = [\n  { name: "shop.html", status: 200, type: "document", kB: 4 },\n  { name: "logo.png", status: 404, type: "png", kB: 1 },\n  { name: "shop.js", status: 200, type: "script", kB: 20 },\n  { name: "menu", status: 200, type: "fetch", kB: 2 },\n  { name: "prices", status: 500, type: "fetch", kB: 1 },\n];\n\n// 1. Give back a list with the names of all rows with a status of 400 or more.\nfunction failedNames(rows) {\n  const found = [];\n  // your loop here\n  return found;\n}\n\n// 2. Give back the names of all rows of this type, like the filter buttons.\nfunction namesOfType(rows, type) {\n  const found = [];\n  // your loop here\n  return found;\n}\n\n// 3. Give back how many kB all rows have together.\nfunction totalSize(rows) {\n  return 0;\n}\n\nconsole.log("failed:", failedNames(page));\nconsole.log("fetch:", namesOfType(page, "fetch"));\nconsole.log("kB:", totalSize(page));\n',
      tests: [
        givesBack('failed', 'failedNames(page)', ['logo.png', 'prices'], '1. Two rows failed: logo.png (404) and prices (500)'),
        givesBack('failed-none', 'failedNames([{ name: "a.html", status: 200, type: "document", kB: 1 }, { name: "b", status: 304, type: "fetch", kB: 1 }])', [], '1. Status 200 and 304 are no failures'),
        givesBack('type', 'namesOfType(page, "fetch")', ['menu', 'prices'], '2. The rows of type "fetch" are menu and prices'),
        givesBack('type-png', 'namesOfType(page, "png")', ['logo.png'], '2. The only row of type "png" is logo.png'),
        givesBack('size', 'totalSize(page)', 28, '3. All rows together have 28 kB'),
      ],
      solution: 'const page = [\n  { name: "shop.html", status: 200, type: "document", kB: 4 },\n  { name: "logo.png", status: 404, type: "png", kB: 1 },\n  { name: "shop.js", status: 200, type: "script", kB: 20 },\n  { name: "menu", status: 200, type: "fetch", kB: 2 },\n  { name: "prices", status: 500, type: "fetch", kB: 1 },\n];\n\nfunction failedNames(rows) {\n  const found = [];\n  for (const row of rows) {\n    if (row.status >= 400) {\n      found.push(row.name);\n    }\n  }\n  return found;\n}\n\nfunction namesOfType(rows, type) {\n  const found = [];\n  for (const row of rows) {\n    if (row.type === type) {\n      found.push(row.name);\n    }\n  }\n  return found;\n}\n\nfunction totalSize(rows) {\n  let total = 0;\n  for (const row of rows) {\n    total = total + row.kB;\n  }\n  return total;\n}\n\nconsole.log("failed:", failedNames(page));\nconsole.log("fetch:", namesOfType(page, "fetch"));\nconsole.log("kB:", totalSize(page));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'debug',
      id: 'order-without-count',
      title: 'The Kitchen Gets Half an Order',
      brief: 'The kitchen refuses every order. Compare what the page sent with what the server wants, and repair the two functions.',
      difficulty: 2,
      xp: 120,
      ticket: {
        title: 'Nobody can order',
        reporter: 'Ivo, waiter',
        severity: 'high',
        body: 'A guest at table 4 orders 2 soups. The page says "Sorry, that did not work".\n\nThe team of the server says: "We need the table in the address, and the dish and the count in the body. Something is missing."',
      },
      evidence: [
        { label: 'Network, Headers', content: 'Request URL      https://shop.example/orders?tabel=4\nRequest method   POST\nStatus code      422 Unprocessable Content' },
        { label: 'Network, Payload', content: 'Query string parameters\n  tabel: 4\nRequest payload\n  {dish: "Soup", cuont: 2}' },
        { label: 'Network, Response', content: '{"error": "table is missing, count is missing"}' },
      ],
      buggyCode: '// The address for an order, such as /orders?table=4\nfunction orderAddress(table) {\n  return "/orders?tabel=" + table;\n}\n\n// The data that goes into the body\nfunction orderData(dish, count) {\n  return { dish: dish, cuont: count };\n}\n\nconsole.log(orderAddress(4));\nconsole.log(orderData("Soup", 2));\n',
      tests: [
        givesBack('address', 'orderAddress(4)', '/orders?table=4', 'The address for table 4 is /orders?table=4'),
        givesBack('data', 'orderData("Soup", 2)', { dish: 'Soup', count: 2 }, 'The body for 2 soups is {"dish":"Soup","count":2}'),
        givesBack('other', 'orderData("Pie", 1)', { dish: 'Pie', count: 1 }, 'One pie works as well'),
      ],
      rootCause: 'Two names were misspelled: `tabel` in the address and `cuont` in the body. JavaScript does not complain about that. Only the Payload tab showed what really left the page.',
      hints: [
        'The response names two things that are missing. Look for them in the Payload tab.',
        'They are there, but spelled wrongly. Read `tabel` and `cuont` letter by letter.',
        'The repaired lines are `return "/orders?table=" + table;` and `return { dish: dish, count: count };`.',
      ],
      solution: '// The address for an order, such as /orders?table=4\nfunction orderAddress(table) {\n  return "/orders?table=" + table;\n}\n\n// The data that goes into the body\nfunction orderData(dish, count) {\n  return { dish: dish, count: count };\n}\n\nconsole.log(orderAddress(4));\nconsole.log(orderData("Soup", 2));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'match',
      id: 'which-tab',
      title: 'Which Tab Answers That?',
      brief: 'You clicked a request. Match each question with the tab that answers it.',
      difficulty: 1,
      xp: 70,
      hints: ['What the page sent is the payload. What came back is the response.', 'The initiator is whoever asked.'],
      targets: [
        { id: 'headers', label: 'Headers' },
        { id: 'payload', label: 'Payload' },
        { id: 'response', label: 'Response' },
        { id: 'initiator', label: 'Initiator' },
        { id: 'timing', label: 'Timing' },
      ],
      cards: [
        { id: 'c1', label: 'What was the whole address?', targetId: 'headers', wrongFeedback: 'The address stands in the top part of the first tab, as Request URL.' },
        { id: 'c2', label: 'Did the form really send the name of the guest?', targetId: 'payload', wrongFeedback: 'This is about data that left the page.' },
        { id: 'c3', label: 'What exactly did the server write back?', targetId: 'response', wrongFeedback: 'You want the answer itself, as plain text.' },
        { id: 'c4', label: 'Which line of code asked for this?', targetId: 'initiator', wrongFeedback: 'Look for the one who started the request.' },
        { id: 'c5', label: 'What took two seconds here?', targetId: 'timing', wrongFeedback: 'This question is about time.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'network-check',
      title: 'Reading Requests',
      brief: 'Say what the rows and the tabs of the Network panel tell you.',
      difficulty: 2,
      xp: 90,
      passThreshold: 0.8,
      hints: ['The panel records only while DevTools is open.', 'Ask: did the wrong thing leave the page, or did it come back?'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'A page has loaded. You open DevTools, click Network, and the list is empty. What do you do?',
          options: [
            { id: 'a', text: 'Load the page again with DevTools open' },
            { id: 'b', text: 'Nothing: this page makes no requests', feedback: 'At least the page itself was a request. DevTools was not open then.' },
            { id: 'c', text: 'Tick Keep log', feedback: 'That keeps rows when a page changes. It cannot bring back what was never written down.' },
          ],
          correct: ['a'],
          explanation: 'The panel writes down requests only while DevTools is open.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'What does this row tell you?',
          code: 'Name      Status   Type    Initiator    Size     Time\nprices    500      fetch   shop.js:18   0.4 kB   62 ms',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: 'Line 18 of shop.js asked for prices, and the server failed' },
            { id: 'b', text: 'The file shop.js was not found', feedback: '`shop.js:18` is the one who asked. And "not found" would be 404.' },
            { id: 'c', text: 'The page waited 500 ms', feedback: '500 is the status. The time is 62 ms.' },
          ],
          correct: ['a'],
          explanation: 'Status 500 means that something went wrong inside the server. The initiator names the line that asked.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading',
          prompt: 'A visitor typed 3 tickets, but got 1. Who is wrong?',
          code: 'Payload\n  {film: "Up", tickets: 1}\n\nResponse\n  {"booked": 1}',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: 'The page: it sent a 1' },
            { id: 'b', text: 'The server: it booked only 1', feedback: 'It booked what it was asked for. Look at the payload.' },
            { id: 'c', text: 'Nobody, both say 1', feedback: 'They agree with each other, but not with the visitor, who typed 3.' },
          ],
          correct: ['a'],
          explanation: 'The payload is what left the page. It already has the wrong number, so look at the code of the page.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'You want to see only the data that scripts ask for. Which button do you click?',
          options: [
            { id: 'a', text: 'Fetch/XHR' },
            { id: 'b', text: 'JS', feedback: 'That shows the script files themselves, not what the scripts ask for.' },
            { id: 'c', text: 'Doc', feedback: 'That shows pages.' },
          ],
          correct: ['a'],
          explanation: 'Fetch/XHR shows requests made by scripts. XHR is an older way to do the same as `fetch`.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'You click "Save". No new row appears in the Network panel, and no filter is on. What does that mean?',
          options: [
            { id: 'a', text: 'The page never asked the server, so look at the Console and the code of the button' },
            { id: 'b', text: 'The server is switched off', feedback: 'Then there would be a red row with (failed).' },
            { id: 'c', text: 'It was saved very fast', feedback: 'Even a fast request gets a row.' },
          ],
          correct: ['a'],
          explanation: 'Every request gets a row, even a failed one. No row means that nothing was sent.',
        },
      ],
    },
  ],
  masteryRequires: ['order-without-count', 'network-check'],
};

/* ================================================================== */
/* devtools.failed-requests                                             */
/* ================================================================== */

const FAIL_COLUMNS = ['Name', 'Status', 'Type', 'Initiator', 'Time'];
const SHOP_PAGE = 'Broken shop\n[ 1. Wrong name ]  [ 2. Nobody is listening ]';
const NAME_ROW: DevtoolsRow = { text: ['menu', '(failed) net::ERR_NAME_NOT_RESOLVED', 'fetch', 'practice.html:3', '149 ms'], tone: 'error' };
const REFUSED_ROW: DevtoolsRow = { text: ['menu', '(failed) net::ERR_CONNECTION_REFUSED', 'fetch', 'practice.html:4', '7 ms'], tone: 'error' };
const BOOKING_PAGE = 'Book a table\n[ 2030-02-31 ]  [ Book ]\nSorry, something went wrong.';
const BOOKING_ROWS: DevtoolsRow[] = [
  { text: ['booking.html', '200'] },
  { text: ['bookings', '422'], tone: 'error', here: true },
];

const failedRequests: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Tell apart a request that got a bad answer and one that got no answer at all.' },
    { id: 'o2', text: 'Know for each status code which tab to open next.' },
    { id: 'o3', text: 'Read the `net::ERR_` messages, and say what is wrong with the connection.' },
    { id: 'o4', text: 'Find the usual mistakes in an address: a missing part, a wrong slash, the word undefined.' },
    { id: 'o5', text: 'Test on purpose how your page behaves without internet.' },
  ],
  newTerms: [
    { term: 'fetch', plain: 'A function of the browser. A script calls it to send a request: `fetch("/menu")`.' },
    { term: 'net::ERR_', plain: 'How Chrome begins the name of a connection problem. The rest of the name says which one.' },
    { term: 'localhost', plain: 'The name that every computer uses for itself. `http://localhost:9999` is a program on your own computer.' },
    { term: 'promise', plain: 'What `fetch` gives back: a ticket for an answer that comes later. The words "in promise" in a red message mean that it went wrong later.', concept: 'promises' },
    { term: 'in promise', plain: 'The failure came while the page was waiting for an answer.', concept: 'in-promise' },
    { term: 'GET', plain: 'The kind of request that only asks for something.', concept: 'http-methods' },
    { term: 'CORS', plain: 'The browser rule about reading answers from other sites. It is the subject of the next lesson.', concept: 'cors' },
    { term: 'throttling', plain: 'Making the connection slower on purpose, or switching it off, to test a page.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Why did my letter get no good answer?',
      intro: 'You write to a company and nothing good comes back. There are two very different cases. Either the company answered "no", or your letter never got there.',
      pairs: [
        { icon: '📬', everyday: '"We have no such department"', idea: 'Status 404: the server answered, but has nothing at this address' },
        { icon: '📝', everyday: '"You forgot to fill in the date"', idea: 'Status 400 or 422: the data you sent is not right' },
        { icon: '🤒', everyday: '"Our office is in chaos today"', idea: 'Status 500: the server itself failed' },
        { icon: '🚧', everyday: 'The letter comes back: no such street', idea: '`(failed)`: no server was reached at all' },
      ],
      limits: 'With letters you wait for days and wonder. The Network panel tells you which case it is, at once.',
    },
    {
      kind: 'text',
      heading: 'First question: is there a number?',
      body: 'Open the Network panel, do the thing that fails, and look at the **Status** of the red row.\n\n- **A number, such as 404 or 500**: the connection works. A server read your request and answered. Now find out what it did not like.\n- **(failed)**: there was no answer. The reason stands beside it, and begins with [[net::ERR_]]. Is the column too narrow? Rest the mouse on it.\n- **(blocked:...)** or **CORS error**: the browser itself stepped in. These cases have a lesson of their own, right after this one.\n- **(pending)**: no answer **yet**. Wait, or find out why the server takes so long.\n- **(canceled)**: the page gave up on the request, for example because you left for another page. Often that is harmless.',
    },
    {
      kind: 'steps',
      heading: 'With a number: where to look next',
      steps: [
        { title: '400 or 422: the server does not like the data', detail: 'Open **Response** first. Good servers write there what is missing. Then compare with **Payload**: is the field there, spelled correctly, and of the right kind?' },
        { title: '401 or 403: you may not do that', detail: '401 means that the server does not know who you are. Sign in again. 403 means that it knows you, and still says no.' },
        { title: '404: nothing at this address', detail: 'Open **Headers** and read the **Request URL** letter by letter. The mistake is nearly always there.' },
        { title: '405: the address is right, the kind of request is wrong', detail: 'The page wanted to send data to an address that can only be read, or the other way round. Look at **Request method**.' },
        { title: '429: too many requests', detail: 'Is your page asking again and again? Count the rows with the same name.' },
        { title: '500, 502, 503, 504: the server side', detail: 'Your page may be fine. Note the time and the address, and pass them on to whoever looks after the server. But check the payload too: strange data can upset a server.' },
      ],
    },
    {
      kind: 'devtools',
      heading: 'A booking that is refused',
      intro: 'A guest wants a table on the 31st of February. The page says only "something went wrong". Find out what.',
      steps: [
        { panel: 'Console', page: BOOKING_PAGE, rows: [{ text: 'POST https://shop.example/bookings 422 (Unprocessable Content)', tone: 'error', at: 'booking.js:12' }], note: 'Chrome writes one red line for each bad answer. Read it in three parts: the kind of request, the address and the status. Now go to Network.' },
        { panel: 'Network', page: BOOKING_PAGE, columns: ['Name', 'Status'], rows: BOOKING_ROWS, note: 'The red row has a **number**. So the connection is fine, and a server answered. 422 means that it did not like the data.' },
        { panel: 'Network', page: BOOKING_PAGE, columns: ['Name', 'Status'], rows: BOOKING_ROWS, side: { title: 'Response', rows: [{ text: '{"error": "date does not exist"}', here: true }] }, note: 'The **Response** tab knows more than the page told the guest. This server explains itself well.' },
        { panel: 'Network', page: BOOKING_PAGE, columns: ['Name', 'Status'], rows: BOOKING_ROWS, side: { title: 'Payload', rows: [{ text: 'Request payload' }, { text: '  {date: "2030-02-31", people: 4}', here: true }] }, note: '**Payload** confirms it. The page sent a day that does not exist.' },
        { panel: 'Sources', page: BOOKING_PAGE, rows: [{ line: 10, text: 'function book(date, people) {' }, { line: 11, text: '  const data = { date: date, people: people };' }, { line: 12, text: '  fetch("/bookings", { method: "POST", body: JSON.stringify(data) });', here: true }, { line: 13, text: '}' }], note: 'The place at the right, `booking.js:12`, leads to the code. Nobody checks the date before it is sent. That is the repair: check it, and tell the guest.' },
      ],
    },
    {
      kind: 'steps',
      heading: 'Without a number: what net::ERR_ says',
      steps: [
        { title: 'net::ERR_NAME_NOT_RESOLVED', detail: 'There is no site with this name. **Look for** a typo in the first part of the address. If every site fails like this, your own connection has a problem.' },
        { title: 'net::ERR_CONNECTION_REFUSED', detail: 'The computer is there, but no program is listening at this port. With `localhost`, you probably forgot to start your server, or the number after the colon is wrong.' },
        { title: 'net::ERR_INTERNET_DISCONNECTED', detail: 'Your computer has no internet, or you switched it off in DevTools yourself.' },
        { title: 'net::ERR_CONNECTION_TIMED_OUT', detail: 'Nobody answered for a long time. The server is overloaded or switched off, or something on the way swallows the requests.' },
        { title: 'net::ERR_CERT_DATE_INVALID', detail: 'The server could not prove who it is, because its proof has run out. The owner of the site has to renew it. Is the clock of your own computer right?' },
        { title: 'net::ERR_FILE_NOT_FOUND', detail: 'A page from your own disk names a file that is not there. Check the folder and the spelling.' },
      ],
    },
    {
      kind: 'code',
      heading: 'Two ways to reach nobody',
      language: 'html',
      code: `<!DOCTYPE html>
<h1>Broken shop</h1>
<button onclick="fetch('https://no-such-shop.example/menu')">1. Wrong name</button>
<button onclick="fetch('http://localhost:9999/menu')">2. Nobody is listening</button>`,
      caption: 'Names that end in `.example` belong to nobody, and never will. They were set aside for lessons like this one. [[localhost]] is your own computer, and there is hardly ever a program at port 9999.',
    },
    {
      kind: 'devtools',
      heading: 'The same red text, two different causes',
      steps: [
        { panel: 'Console', page: SHOP_PAGE, rows: [{ text: 'GET https://no-such-shop.example/menu net::ERR_NAME_NOT_RESOLVED', tone: 'error', at: 'practice.html:3' }, { text: 'Uncaught (in promise) TypeError: Failed to fetch', tone: 'error', at: 'practice.html:3' }], note: 'You clicked the first button. There are two red rows. "Failed to fetch" tells you nearly nothing. The row **above** it has the reason.' },
        { panel: 'Console', page: SHOP_PAGE, rows: [{ text: 'GET http://localhost:9999/menu net::ERR_CONNECTION_REFUSED', tone: 'error', at: 'practice.html:4', here: true }, { text: 'Uncaught (in promise) TypeError: Failed to fetch', tone: 'error', at: 'practice.html:4' }], note: 'The second button, after emptying the list. Again "Failed to fetch", but another reason above it.' },
        { panel: 'Network', page: SHOP_PAGE, columns: FAIL_COLUMNS, rows: [NAME_ROW, REFUSED_ROW], note: 'Both rows in the Network panel. No number anywhere, so nobody answered.' },
        { panel: 'Network', page: SHOP_PAGE, columns: FAIL_COLUMNS, rows: [{ ...NAME_ROW, here: true }, REFUSED_ROW], note: 'The **name** of the site could not be found. Repair the address.' },
        { panel: 'Network', page: SHOP_PAGE, columns: FAIL_COLUMNS, rows: [NAME_ROW, { ...REFUSED_ROW, here: true }], note: 'The name is fine, but nobody opens the door. Start the server, or correct the port.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Why does it say "in promise"?',
      body: '`fetch` does not wait for the answer. It gives back a [[promise]], a ticket for the answer, and the script goes on. The failure comes later. That is why Chrome writes "Uncaught ([[in promise]])".\n\n"Failed to fetch" appears only when **no** usable answer came. With a 404 or a 500 it does not appear, because there was an answer. Then you see only the red line that Chrome writes itself, with the status in it.',
    },
    {
      kind: 'code',
      heading: 'The address is not what you think',
      language: 'text',
      code: 'The page is      https://shop.example/tables/4\n\nfetch("menu")    asks for  https://shop.example/tables/menu\nfetch("/menu")   asks for  https://shop.example/menu\n\nOther things that you find in a Request URL:\n\nhttps://shop.example//menu             one slash too many\nhttps://shop.example/lunch%20menu      a space inside (%20 is a space)\nhttps://shop.example/guests/undefined  a value was missing\nhttp://localhost:3000/menu             your own computer, on a page for everybody',
      caption: 'Without a slash at the start, an address continues from the **folder of the page**. With a slash, it starts at the top of the site. So the same code can work on one page and give 404 on the next.',
    },
    {
      kind: 'trace',
      heading: 'How "undefined" gets into an address',
      intro: 'JavaScript joins whatever it gets. It does not warn you.',
      code: 'const guest = { guestId: 12, name: "Ada" };\nconst id = guest.id;\nconst address = "/guests/" + id;\nconsole.log(address);\nconsole.log("/guests/" + guest.guestId);',
      steps: [
        { line: 1, say: 'The guest has a number. Its name is `guestId`.', vars: { guest: '{ guestId: 12, name: "Ada" }' } },
        { line: 2, say: 'The code asks for `id`. There is no such property, so it gets undefined. No error.', vars: { guest: '{ guestId: 12, name: "Ada" }', id: 'undefined' } },
        { line: 3, say: 'Text plus undefined gives text with the word "undefined" in it. Still no error.', vars: { guest: '{ guestId: 12, name: "Ada" }', id: 'undefined', address: '"/guests/undefined"' } },
        { line: 4, say: 'A `fetch` with this address gets a 404. The server is right: nobody has the number "undefined".', vars: { guest: '{ guestId: 12, name: "Ada" }', id: 'undefined', address: '"/guests/undefined"' }, out: '/guests/undefined' },
        { line: 5, say: 'With the right property, the address is right.', vars: { guest: '{ guestId: 12, name: "Ada" }', id: 'undefined', address: '"/guests/undefined"' }, out: '/guests/12' },
      ],
    },
    {
      kind: 'text',
      heading: 'Repeat a request without clicking again',
      body: 'Sometimes you want to send the same request once more, perhaps with a small change. Right-click its row in the Network panel:\n\n- **Copy**, then **Copy URL**, gives you the address. Paste it into the address bar to see the answer by itself. This works for requests that only ask for something.\n- **Copy**, then **Copy as fetch**, gives you the whole request as code. Paste it into the Console, change a value, and press Enter.\n\nBe careful: an order that you send again is a second order. And the copied code can contain your pass, so keep it to yourself.',
    },
    {
      kind: 'text',
      heading: 'Switch off the internet, on purpose',
      body: 'Everybody loses the connection sometimes: in a tunnel, in a lift, in the cellar. What does your page do then?\n\nAt the top of the Network panel is a list that says **No throttling**. [[throttling|Throttling]] means slowing down. Choose **Offline**. Now the page has no connection, while the rest of your computer still does.\n\nClick around. A good page says "No connection, please try again". A bad one shows nothing, or a wheel that turns forever.\n\nAfterwards set the list back to **No throttling**! As a reminder, Chrome shows a small warning sign on the Network tab.',
    },
    {
      kind: 'steps',
      heading: 'Try it in your own browser',
      steps: [
        { title: 'Open the broken shop', detail: 'Save the page with the two buttons as `practice.html`, open it, and open DevTools with the Network panel.' },
        { title: 'Click both buttons', detail: 'Two red rows appear, both with `(failed)`. Find the two different reasons. Then look at the same failures in the Console.' },
        { title: 'Get a real 404', detail: 'Open `https://example.com` in a new tab. Type `fetch("/menu.json")` in the Console. This time the row has a number, and "Failed to fetch" is missing.' },
        { title: 'Get a 405', detail: 'Type `fetch("/", { method: "POST" })`. This site can only be read, so it answers 405.' },
        { title: 'Go offline', detail: 'In the Network panel, choose **Offline**. Type `fetch("/?test=1")`. The reason is `net::ERR_INTERNET_DISCONNECTED`.' },
        { title: 'Go back online', detail: 'Choose **No throttling**. Press the arrow up in the Console, then Enter. Now the status is 200.' },
      ],
    },
    {
      kind: 'summary',
      points: [
        'A number means that a server answered. `(failed)` means that nobody did.',
        'With 400 and 422, read the response and the payload. With 404, read the address letter by letter.',
        'With 500 to 504, the server failed. Pass on the address and the time.',
        '"Failed to fetch" says little. The reason, `net::ERR_...`, stands in the row above it.',
        'Choose Offline to see what your page does without internet. Switch it back afterwards.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Searching your code for a mistake because of "Failed to fetch".', why: 'The message only says that no usable answer came. The reason is in another place.', fix: 'Read the red row above it, or the Status in the Network panel.' },
    { mistake: 'Writing to the team of the server about every 404.', why: 'A 404 mostly comes from an address that the page put together wrongly.', fix: 'Look at the Request URL first. Is there a typo, a double slash or the word undefined?' },
    { mistake: 'Forgetting that Offline is still switched on.', why: 'Then nothing loads, and you search for hours.', fix: 'Look for the warning sign on the Network tab, and choose **No throttling**.' },
    { mistake: 'Telling visitors only "Something went wrong".', why: 'They cannot know whether they should correct something, wait or call you.', fix: 'Say what they can do: "This day does not exist. Please choose another one."' },
  ],
  realWorld: [
    'The most frequent cause of `ERR_CONNECTION_REFUSED` among developers: they forgot to start their own server.',
    'When a big service breaks down, sites all over the world show 502 and 503 at the same time. Nobody has to search in their own page then.',
    'Support teams love a message such as "POST /bookings, 422, at 12:40". It saves them an hour of questions.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'where-to-look',
      title: 'Warm-up: Where Do I Look?',
      brief: 'Write down your way of thinking as a function. It gets one row of the Network panel and says where to look first. It is a model: nothing is sent.',
      difficulty: 2,
      xp: 80,
      hints: [
        'Ask the questions in order, each with its own `if` and `return`. After a `return`, the rest is skipped.',
        'The first one is about text: `if (status === "(failed)") { return "connection"; }`.',
        'For two numbers, use "or": `if (status === 400 || status === 422) { return "payload"; }`.',
        'After the numbers 401, 403 and 404, one check is left: `if (status >= 500) { return "server"; }`. At the end comes `return "fine";`.',
      ],
      starterCode: '// status is a number such as 404, or the text "(failed)"\n//\n//  1. "(failed)"     gives  "connection"\n//  2. 400 and 422    give   "payload"\n//  3. 401 and 403    give   "sign-in"\n//  4. 404            gives  "address"\n//  5. 500 and above  gives  "server"\n//  6. all others     give   "fine"\nfunction whereToLook(status) {\n  // your ifs here\n  return "fine";\n}\n\nconsole.log("404:", whereToLook(404));\nconsole.log("503:", whereToLook(503));\n',
      tests: [
        givesBack('failed', 'whereToLook("(failed)")', 'connection', '1. (failed): look at the connection'),
        givesBack('bad-data', 'whereToLook(422)', 'payload', '2. 422: look at the payload'),
        givesBack('bad-request', 'whereToLook(400)', 'payload', '2. 400: look at the payload too'),
        givesBack('signin', 'whereToLook(401)', 'sign-in', '3. 401: look at the sign-in'),
        givesBack('forbidden', 'whereToLook(403)', 'sign-in', '3. 403: look at the sign-in too'),
        givesBack('address', 'whereToLook(404)', 'address', '4. 404: look at the address'),
        givesBack('server', 'whereToLook(503)', 'server', '5. 503: look at the server'),
        givesBack('fine', 'whereToLook(200)', 'fine', '6. 200: all is well'),
      ],
      solution: 'function whereToLook(status) {\n  if (status === "(failed)") {\n    return "connection";\n  }\n  if (status === 400 || status === 422) {\n    return "payload";\n  }\n  if (status === 401 || status === 403) {\n    return "sign-in";\n  }\n  if (status === 404) {\n    return "address";\n  }\n  if (status >= 500) {\n    return "server";\n  }\n  return "fine";\n}\n\nconsole.log("404:", whereToLook(404));\nconsole.log("503:", whereToLook(503));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'debug',
      id: 'undefined-in-address',
      title: 'The Guest Called Undefined',
      brief: 'Guests no longer see their orders. Read the request list, and repair the function that builds the address.',
      difficulty: 3,
      xp: 140,
      ticket: {
        title: '"My orders" is always empty',
        reporter: 'Noor, guest',
        severity: 'high',
        body: 'Since this morning I see no orders, and I ordered twice this week.\n\nThe team of the server writes: "We only renamed one field last night. Our server runs fine."',
      },
      evidence: [
        { label: 'Network', content: 'Name       Status   Type    Initiator\nme         200      fetch   orders.js:3\norders     404      fetch   orders.js:9\norders     404      fetch   orders.js:9' },
        { label: 'Response of "me"', content: '{"guestId": 12, "name": "Noor"}' },
        { label: 'Headers of the first "orders", for Noor', content: 'Request URL      https://shop.example/guests/undefined/orders' },
        { label: 'Headers of the second "orders", for a visitor without a name', content: 'Request URL      https://shop.example/guests/undefined/orders' },
      ],
      buggyCode: '// Gives back the address of the orders of this guest.\n// A visitor who is not signed in has no number. Then give back null,\n// so that the page does not ask at all.\nfunction ordersAddress(guest) {\n  return "/guests/" + guest.id + "/orders";\n}\n\nconsole.log(ordersAddress({ guestId: 12, name: "Noor" }));\nconsole.log(ordersAddress({}));\n',
      tests: [
        givesBack('noor', 'ordersAddress({ guestId: 12, name: "Noor" })', '/guests/12/orders', 'The address for Noor is /guests/12/orders'),
        givesBack('other', 'ordersAddress({ guestId: 7, name: "Ben" })', '/guests/7/orders', 'The address for guest 7 is /guests/7/orders'),
        givesBack('nobody', 'ordersAddress({})', null, 'A visitor without a number gives null, so that no request is made'),
      ],
      rootCause: 'The server renamed `id` to `guestId`. The page still read `guest.id`, got undefined and put that word into the address. The 404 was correct. The Request URL showed the cause in one look.',
      hints: [
        'Read the Request URL. Which word does not belong there?',
        'Compare the response of "me" with the code. What is the number of the guest called now?',
        'Before building the address, ask `if (guest.guestId === undefined) { return null; }`.',
        'The last line is `return "/guests/" + guest.guestId + "/orders";`.',
      ],
      solution: '// Gives back the address of the orders of this guest.\n// A visitor who is not signed in has no number. Then give back null,\n// so that the page does not ask at all.\nfunction ordersAddress(guest) {\n  if (guest.guestId === undefined) {\n    return null;\n  }\n  return "/guests/" + guest.guestId + "/orders";\n}\n\nconsole.log(ordersAddress({ guestId: 12, name: "Noor" }));\nconsole.log(ordersAddress({}));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'order',
      id: 'investigate-in-order',
      title: 'One Question After the Other',
      brief: 'A form says "Something went wrong". Put the steps of your search into a sensible order.',
      difficulty: 2,
      xp: 80,
      hints: ['Without DevTools open, nothing is written down.', 'First find the row, then its status, then the details, then the code.'],
      items: [
        { id: 'open', label: 'Open the Network panel and empty the list' },
        { id: 'do', label: 'Send the form again' },
        { id: 'row', label: 'Find the red row and read its status: 422' },
        { id: 'response', label: 'Open Response: "email is missing"' },
        { id: 'payload', label: 'Open Payload: the field is called "mail"' },
        { id: 'code', label: 'Correct the name of the field in the code' },
      ],
      orderingRules: [
        { before: 'open', after: 'do', reason: 'The panel records only while it is open. Open it before you send the form.' },
        { before: 'do', after: 'row', reason: 'There is no row before something was sent.' },
        { before: 'row', after: 'response', reason: 'First find the right row. Its status tells you that the response is worth reading.' },
        { before: 'response', after: 'payload', reason: 'The response says what to look for in the payload.' },
        { before: 'payload', after: 'code', reason: 'Change the code when you know what is wrong, not before.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'failed-requests-quiz',
      title: 'Who Is to Blame?',
      brief: 'The address, the data, the server or the connection? Decide from what DevTools shows.',
      difficulty: 3,
      xp: 110,
      passThreshold: 0.8,
      hints: ['A number means that somebody answered.', 'Read every address letter by letter.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'You are working on your own computer. What is the most likely cause?',
          code: 'GET http://localhost:3000/menu net::ERR_CONNECTION_REFUSED',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: 'Your own server is not running, or it uses another port' },
            { id: 'b', text: 'There is no menu at this address', feedback: 'Then a server would answer with 404. Here nobody answered.' },
            { id: 'c', text: 'Your internet is broken', feedback: '`localhost` is your own computer. No internet is needed.' },
          ],
          correct: ['a'],
          explanation: 'Refused means that no program listens at this port. Start the server, and check the number 3000.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'The status is 404. Where is the mistake?',
          code: 'Request URL      https://shop.example//products/undefined\nRequest method   GET',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: 'In the code of the page, which put the address together' },
            { id: 'b', text: 'In the server, which has lost a product', feedback: 'No product has the number "undefined". The server is right.' },
            { id: 'c', text: 'In the connection', feedback: 'A status with a number means that the connection works.' },
          ],
          correct: ['a'],
          explanation: 'A value was missing when the address was built, and there is a slash too many.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'A form gets status 422. What do you open first?',
          options: [
            { id: 'a', text: 'Response, to read what the server did not like' },
            { id: 'b', text: 'Timing, to see what took so long', feedback: 'The problem is the data, not the time.' },
            { id: 'c', text: 'The settings of your internet', feedback: 'You got an answer with a number. So the connection works.' },
          ],
          correct: ['a'],
          explanation: '422 means that the data breaks a rule. The response often says which one. Then check the payload.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'The page `https://shop.example/tables/4` calls `fetch("prices")`. Which address does it ask for?',
          options: [
            { id: 'a', text: 'https://shop.example/tables/prices' },
            { id: 'b', text: 'https://shop.example/prices', feedback: 'That would be `fetch("/prices")`, with a slash at the start.' },
            { id: 'c', text: 'https://shop.example/tables/4/prices', feedback: 'The last part, `4`, is the page itself. It is replaced.' },
          ],
          correct: ['a'],
          explanation: 'Without a slash at the start, the address continues from the folder of the page: `/tables/`.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'The Console says "Uncaught (in promise) TypeError: Failed to fetch". What do you know for sure?',
          options: [
            { id: 'a', text: 'No usable answer came; the reason stands elsewhere' },
            { id: 'b', text: 'The server answered with 500', feedback: 'With a 500 there is an answer, and this message does not appear.' },
            { id: 'c', text: 'The word fetch is misspelled', feedback: 'Then it would be a ReferenceError: "ftech is not defined".' },
          ],
          correct: ['a'],
          explanation: 'Look at the red row above it, or at the Status in the Network panel. There is the `net::ERR_` name.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'Nothing loads any more, on one tab only. Each row says net::ERR_INTERNET_DISCONNECTED. Other tabs work. What do you check?',
          options: [
            { id: 'a', text: 'Whether Offline is still chosen in the Network panel' },
            { id: 'b', text: 'Whether the cable is plugged in', feedback: 'The other tabs work, so the computer is connected.' },
            { id: 'c', text: 'Whether the server is down', feedback: 'Then the message would not speak of your internet.' },
          ],
          correct: ['a'],
          explanation: 'Offline works for the tab whose DevTools is open. Choose **No throttling** again.',
        },
      ],
    },
  ],
  masteryRequires: ['where-to-look', 'undefined-in-address', 'failed-requests-quiz'],
};

/* ================================================================== */
/* devtools.blocked-requests                                            */
/* ================================================================== */

const THREE_PAGE = 'Three requests\n[broken picture]\n[ 1. No permission ]  [ 2. Allowed ]  [ 3. Asks first ]';
const BLOCK_COLUMNS = ['Name', 'Status', 'Type', 'Initiator'];
const CAT_ROW: DevtoolsRow = { text: ['cat.png', '(blocked:csp)', '', 'practice.html:7'], tone: 'error' };
const NO_HEADER: DevtoolsRow = { text: 'Access to fetch at \'https://example.com/\' from origin \'null\' has been blocked by CORS policy: No \'Access-Control-Allow-Origin\' header is present on the requested resource.', tone: 'error', at: 'practice.html:1' };
const PLAIN_CORS: DevtoolsRow = { text: ['example.com', 'CORS error', 'fetch', 'practice.html:5'], tone: 'error' };
const ALLOWED: DevtoolsRow = { text: ['package.json', '200', 'fetch', 'practice.html:6'] };

const blockedRequests: Lesson = {
  estimatedMinutes: 55,
  objectives: [
    { id: 'o1', text: 'Recognise when the browser, and not the server, keeps an answer from your page.' },
    { id: 'o2', text: 'Take a CORS message apart: who asked, whom, and what is missing.' },
    { id: 'o3', text: 'Say what has to change, and on which side.' },
    { id: 'o4', text: 'Find a failed preflight in the Network panel.' },
    { id: 'o5', text: 'Recognise other blocks: mixed content, the rules of a page, and ad blockers.' },
  ],
  newTerms: [
    { term: 'fetch', plain: 'A function of the browser. A script calls it to send a request: `fetch("/menu")`.' },
    { term: 'promise', plain: 'What `fetch` gives back: a ticket for an answer that comes later.', concept: 'promises' },
    { term: 'in promise', plain: 'Part of a red message. The failure came while the page was waiting for an answer.', concept: 'in-promise' },
    { term: 'mixed content', plain: 'A safe page (`https://`) that asks for something over an unsafe address (`http://`).' },
    { term: 'HTTPS', plain: 'The private form of HTTP. Nobody on the way can read or change the messages.', concept: 'tls' },
    { term: 'Content Security Policy', plain: 'Rules that a page gives the browser about itself: from where it may load pictures, scripts and data. Short: CSP.', concept: 'security-headers' },
    { term: 'ad blocker', plain: 'An extra program in the browser that stops requests to known advertisers.' },
    { term: 'cookie', plain: 'A small piece of text the browser keeps for a site, and sends back with every request to it.', concept: 'cookies' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'The porter who keeps your letter',
      intro: 'You live in a house with a strict porter. You wrote to a stranger, and the answer has arrived. But the porter does not hand it to you.',
      pairs: [
        { icon: '🏠', everyday: 'The house where you live', idea: 'The origin of your page' },
        { icon: '📨', everyday: 'The answer, which did arrive', idea: 'The response. The server did its work' },
        { icon: '💂', everyday: 'The porter with his rule', idea: 'The browser with the same-origin policy' },
        { icon: '🖋️', everyday: 'A note on the envelope: "For the people of house 7"', idea: 'The header `Access-Control-Allow-Origin`' },
      ],
      limits: 'You could argue with a porter. Code in your page cannot argue with the browser. Only the **sender** can write the note.',
    },
    {
      kind: 'text',
      heading: 'The answer came, and you may not see it',
      body: 'A CORS error is a strange failure. The address is right, the server is running, and often it even answered 200. Still your page gets nothing but "Failed to fetch".\n\nThe reason: your page asked **another origin**, and the answer does not say that your origin may read it. So the browser keeps it.\n\nYou recognise it in two places:\n\n- **Console**: a long red message with "has been blocked by CORS policy".\n- **Network**: the Status says **CORS error** instead of a number.\n\nThis lesson is about reading those messages. They look frightening, but they name the cause quite exactly.',
    },
    {
      kind: 'code',
      heading: 'A page with three requests',
      language: 'html',
      code: `<!DOCTYPE html>
<meta http-equiv="Content-Security-Policy" content="img-src 'none'">
<h1>Three requests</h1>
<img src="https://example.com/cat.png" alt="A cat">
<button onclick="fetch('https://example.com/')">1. No permission</button>
<button onclick="fetch('https://cdn.jsdelivr.net/gh/jquery/jquery@3.7.1/package.json')">2. Allowed</button>
<button onclick="fetch('https://example.com/', { method: 'PUT' })">3. Asks first</button>`,
      caption: 'Both addresses are public. The one of button 2 belongs to a service that lends files to everybody, so it allows every origin. Line 2 is a rule of the page about itself. We come to it later.',
    },
    {
      kind: 'devtools',
      heading: 'Three clicks, three endings',
      intro: 'The page above, opened from your own disk.',
      steps: [
        { panel: 'Console', page: THREE_PAGE, rows: [NO_HEADER, { text: 'GET https://example.com/ net::ERR_FAILED 200 (OK)', tone: 'error', at: 'practice.html:5', here: true }, { text: 'Uncaught (in promise) TypeError: Failed to fetch', tone: 'error', at: 'practice.html:5' }], note: 'Button 1. Look at the middle row: `200 (OK)`. The server answered, and all was well. Yet the page gets "Failed to fetch".' },
        { panel: 'Network', page: THREE_PAGE, columns: BLOCK_COLUMNS, rows: [CAT_ROW, { ...PLAIN_CORS, here: true }], side: { title: 'Headers · Response headers', rows: [{ text: 'content-type: text/html' }, { text: 'server: cloudflare' }, { text: '(no access-control-allow-origin)', tone: 'warning' }] }, note: 'The same in Network, below the blocked cat picture. Click the row and read the response headers. The one that gives permission is missing.' },
        { panel: 'Network', page: THREE_PAGE, columns: BLOCK_COLUMNS, rows: [CAT_ROW, PLAIN_CORS, { ...ALLOWED, here: true }], side: { title: 'Headers · Response headers', rows: [{ text: 'access-control-allow-origin: *', here: true }, { text: 'content-type: application/json; charset=utf-8' }] }, note: 'Button 2 also asks another origin. But this server writes the note: `*` means that everybody may read the answer. It works.' },
        { panel: 'Network', page: THREE_PAGE, columns: BLOCK_COLUMNS, rows: [CAT_ROW, PLAIN_CORS, ALLOWED, { text: ['example.com', 'CORS error', 'fetch', 'practice.html:7'], tone: 'error' }, { text: ['example.com', '405', 'preflight', 'Preflight'], tone: 'error', here: true }], note: 'Button 3 makes **two** rows. Because of `PUT`, the browser asked first. Its question has the type `preflight`. The server did not agree, so the real request was never sent.' },
      ],
    },
    {
      kind: 'steps',
      heading: 'Take the message apart',
      steps: [
        { title: 'Access to fetch at \'https://prices.example/list\'', detail: '**Whom** did you ask? Check the address first. Perhaps you meant your own server, and a wrong address stands in the code.' },
        { title: 'from origin \'https://shop.example\'', detail: '**Who** asked? This is the origin of your page. The other server has to allow exactly this text. `null` means: a page opened from your disk.' },
        { title: 'has been blocked by CORS policy:', detail: 'The browser stepped in. This part is always the same.' },
        { title: 'No \'Access-Control-Allow-Origin\' header is present ...', detail: '**Why?** The important part comes after the colon. The next list explains the usual endings.' },
      ],
    },
    {
      kind: 'steps',
      heading: 'The usual endings, and what to change',
      steps: [
        { title: 'No \'Access-Control-Allow-Origin\' header is present on the requested resource.', detail: 'The server gives no permission at all. It has to send the header. But look at the status as well: with 404 or 500, the header is often missing only because the server failed. Then repair **that**.' },
        { title: 'The \'Access-Control-Allow-Origin\' header has a value \'https://shop.example/\' that is not equal to the supplied origin.', detail: 'The server allows somebody else, or wrote your origin a little differently. Here it is the slash at the end. An origin never has one. `http` instead of `https` and a wrong port are just as common.' },
        { title: 'The \'Access-Control-Allow-Origin\' header contains multiple values \'*, https://shop.example\', but only one is allowed.', detail: 'Two parts of the server each added the header. One of them has to stop.' },
        { title: '... must not be the wildcard \'*\' when the request\'s credentials mode is \'include\'.', detail: 'Your page sends a [[cookie]] along. Then `*` is not enough. The server has to name your origin, and allow credentials.' },
        { title: 'Method PUT is not allowed by Access-Control-Allow-Methods in preflight response.', detail: 'The preflight was answered, but `PUT` is not on the list. The server has to add it.' },
        { title: 'Request header field content-type is not allowed by Access-Control-Allow-Headers in preflight response.', detail: 'Your page wants to send JSON or a header of its own. The server has to allow that header.' },
        { title: 'Response to preflight request doesn\'t pass access control check: It does not have HTTP ok status.', detail: 'The server does not know what to do with the question. It answers OPTIONS with an error such as 404 or 405.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Who has to change something?',
      body: 'Nearly always the **other server**. Nothing that you write into your page can give your page the permission.\n\n- **Is the other server yours?** Then let it send `Access-Control-Allow-Origin` with the origin of your page.\n- **Does it belong to somebody else?** Read its documentation. Perhaps you need another address. If it allows no pages at all, your **own server** can ask for the data and pass it on. The rule is a rule of browsers, and servers are free to ask each other.\n- **Did you mean your own origin?** Then correct the address. `fetch("/menu")` always asks the site of the page, and needs no permission.',
    },
    {
      kind: 'code',
      heading: 'What the other server has to answer',
      language: 'http',
      code: '── the question before a PUT, from a page on https://shop.example ──\nOPTIONS /orders/7 HTTP/1.1\nHost: api.example\nOrigin: https://shop.example\nAccess-Control-Request-Method: PUT\nAccess-Control-Request-Headers: content-type\n\n── the answer that allows it ──\nHTTP/1.1 204 No Content\nAccess-Control-Allow-Origin: https://shop.example\nAccess-Control-Allow-Methods: GET, PUT\nAccess-Control-Allow-Headers: content-type',
      caption: 'Each `Request` line needs its `Allow` line. After this, the browser sends the real PUT. Its answer needs `Access-Control-Allow-Origin` once more.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Advice from the internet that does not help',
      body: '- **`mode: "no-cors"`**: the red message goes away. But your page gets an **empty** answer, with the status 0. That is not a repair.\n- **An extension that switches CORS off**: it works in **your** browser only. All your visitors still see the error. And it takes away the protection of your own accounts.\n- **`*` on a server with private data**: then every page on the internet may read it.',
    },
    {
      kind: 'steps',
      heading: 'Other answers that the browser keeps from you',
      steps: [
        { title: '(blocked:mixed-content)', detail: 'The page came over `https://` and wants a script or data from `http://`. That is [[mixed content]]. The Console says: "This request has been blocked; the content must be served over HTTPS." **Repair:** write `https://` in the address.' },
        { title: '(blocked:csp)', detail: 'The page itself forbids it, with a [[Content Security Policy]]. The Console names the rule: "violates the following Content Security Policy directive". **Repair:** the owner of the page adds the address to the rule, if it is wanted.' },
        { title: 'net::ERR_BLOCKED_BY_CLIENT', detail: 'Something in **your** browser stopped it, mostly an [[ad blocker]]. It reacts to words such as `ads` in an address. **Test:** open the page in a window without extensions, or ask a colleague.' },
        { title: '(blocked:devtools)', detail: 'You blocked it yourself: with a right-click on a request you can block its address, to test a page without it. Remove it again in the part that opened at the bottom.' },
        { title: 'net::ERR_BLOCKED_BY_ORB', detail: 'A picture or a script from another origin turned out to be something else, such as a page that says "not found". **Repair:** open the address by itself, and look at what comes.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'From your own disk, the origin is null',
      body: 'A page that you open with a double click has no site. In the message it says `from origin \'null\'`.\n\nSuch a page may not even `fetch` a file that lies beside it. The Console then says: "Cross origin requests are only supported for protocol schemes: ..." Nothing is wrong with your code. Let a small server on your computer deliver the page, and the message is gone.',
    },
    {
      kind: 'steps',
      heading: 'Try it in your own browser',
      steps: [
        { title: 'Open the page', detail: 'Save the page with the three buttons as `practice.html`, open it, and open DevTools with the Network panel. Press F5 (Mac: Cmd+R).' },
        { title: 'Look at the cat', detail: 'The row `cat.png` says `(blocked:csp)`. In the Console you read which rule forbids it: `img-src \'none\'`. That means: no pictures from anywhere. It stands in line 2 of the page.' },
        { title: 'Click button 1', detail: 'The Status is **CORS error**. In the Console, find the three parts: whom you asked, who asked, and why it was blocked.' },
        { title: 'Click button 2', detail: 'Status 200. Click the row, and find `access-control-allow-origin` among the response headers.' },
        { title: 'Click button 3', detail: 'Two new rows: the real request, and its `preflight`. Click the preflight. Under the request headers stands `access-control-request-method: PUT`.' },
        { title: 'See that it depends on the page', detail: 'Open `https://example.com` itself and type `fetch("https://example.com/")` in its Console. Now it works: the page and the address have the same origin.' },
      ],
    },
    {
      kind: 'summary',
      points: [
        'With a CORS error the server was reached. The browser keeps the answer, because permission is missing.',
        'Read the message in parts: whom you asked, who asked, and the reason after the colon.',
        'The permission is a response header. So the other server has to change, not your page.',
        'Two rows, one of type preflight: the browser asked first. If that fails, the real request is never sent.',
        'Also check the status. Behind a missing header there is often a plain 404 or 500.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Adding `Access-Control-Allow-Origin` to the request, in the code of the page.', why: 'It is a **response** header. Nobody can give permission to himself. The extra header even causes a preflight.', fix: 'Let the server send it with its answer.' },
    { mistake: 'Writing the origin with a slash or a path: `https://shop.example/`.', why: 'The browser compares the text exactly. An origin is only scheme, name and port.', fix: 'Write `https://shop.example`.' },
    { mistake: 'Working on CORS for hours when the address is wrong.', why: 'An error page has no permission header either. So a simple 404 looks like a CORS problem.', fix: 'Look at the status behind `net::ERR_FAILED`, and at the address.' },
    { mistake: 'Testing with an extension that switches the rule off.', why: 'It works for you, and for nobody else.', fix: 'Test in a browser without extensions, and repair the server.' },
  ],
  realWorld: [
    'CORS errors are one of the most frequent questions of web developers. Most of them are solved by one header on the server.',
    'Ad blockers sometimes stop a harmless file, only because it is called `ads.js` or `banner.png`. Some teams avoid such names.',
    'When a site moves from `http://` to `https://`, forgotten old addresses in its pages suddenly show up as mixed content.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'be-the-browser',
      title: 'Warm-up: Explain the Block',
      brief: 'Write the part of the browser that says why an answer is kept back. It is a model in plain JavaScript: nothing is sent.',
      difficulty: 2,
      xp: 90,
      hints: [
        'Ask the questions in order, and use `return` as soon as you know the answer.',
        'No permission at all: `if (allowed === undefined) { return "no header"; }`.',
        'The star: `if (allowed === "*") { return "ok"; }`. The same answer fits when `allowed === origin`.',
        'What is left is a header with another value: `return "not equal";`.',
      ],
      starterCode: '// origin:  the page that asks, such as "https://shop.example"\n// allowed: the value of Access-Control-Allow-Origin in the answer,\n//          or undefined when the header is missing\n//\n//  1. The header is missing        gives  "no header"\n//  2. The header is "*"            gives  "ok"\n//  3. It is the same as origin     gives  "ok"\n//  4. Anything else                gives  "not equal"\nfunction explain(origin, allowed) {\n  // your ifs here\n  return "ok";\n}\n\nconsole.log(explain("https://shop.example", undefined));\nconsole.log(explain("https://shop.example", "https://shop.example/"));\n',
      tests: [
        givesBack('missing', 'explain("https://shop.example", undefined)', 'no header', '1. Without the header: "no header"'),
        givesBack('star', 'explain("https://shop.example", "*")', 'ok', '2. The star allows everybody'),
        givesBack('same', 'explain("https://shop.example", "https://shop.example")', 'ok', '3. The same origin in the header is allowed'),
        givesBack('slash', 'explain("https://shop.example", "https://shop.example/")', 'not equal', '4. One slash too many: "not equal"'),
        givesBack('scheme', 'explain("https://shop.example", "http://shop.example")', 'not equal', '4. http instead of https: "not equal"'),
      ],
      solution: 'function explain(origin, allowed) {\n  if (allowed === undefined) {\n    return "no header";\n  }\n  if (allowed === "*") {\n    return "ok";\n  }\n  if (allowed === origin) {\n    return "ok";\n  }\n  return "not equal";\n}\n\nconsole.log(explain("https://shop.example", undefined));\nconsole.log(explain("https://shop.example", "https://shop.example/"));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'debug',
      id: 'one-slash-too-many',
      title: 'Allowed, and Still Blocked',
      brief: 'The server sends permission, but the browser does not accept it. Read both messages, and repair the function of the server.',
      difficulty: 3,
      xp: 150,
      ticket: {
        title: 'The shop cannot change prices',
        reporter: 'Tarek, shop team',
        severity: 'high',
        body: 'Our page on https://shop.example asks api.example. Since the update both reading and changing a price fail.\n\nThe colleague of the server says: "I allowed you! It must be your page."',
      },
      evidence: [
        { label: 'Console, when reading a price', content: 'Access to fetch at \'https://api.example/prices/7\' from origin \'https://shop.example\' has been blocked by CORS policy: The \'Access-Control-Allow-Origin\' header has a value \'https://shop.example/\' that is not equal to the supplied origin.\n\nGET https://api.example/prices/7 net::ERR_FAILED 200 (OK)' },
        { label: 'Console after the first repair, when changing a price', content: 'Access to fetch at \'https://api.example/prices/7\' from origin \'https://shop.example\' has been blocked by CORS policy: Method PUT is not allowed by Access-Control-Allow-Methods in preflight response.' },
        { label: 'Network', content: 'Name    Status       Type\n7       CORS error   fetch\n7       204          preflight' },
      ],
      buggyCode: '// This runs on the server api.example.\n// It gives back the headers of an answer, for the origin that asks.\nconst friends = ["https://shop.example", "https://office.example"];\n\nfunction corsHeaders(origin) {\n  const headers = {};\n  for (const friend of friends) {\n    if (friend === origin) {\n      headers["Access-Control-Allow-Origin"] = origin + "/";\n      headers["Access-Control-Allow-Methods"] = "GET";\n    }\n  }\n  return headers;\n}\n\nconsole.log(corsHeaders("https://shop.example"));\nconsole.log(corsHeaders("https://stranger.example"));\n',
      tests: [
        givesBack('origin', 'corsHeaders("https://shop.example")["Access-Control-Allow-Origin"]', 'https://shop.example', 'The shop is allowed under exactly its own origin'),
        givesBack('methods', 'corsHeaders("https://shop.example")["Access-Control-Allow-Methods"]', 'GET, PUT', 'The allowed methods are "GET, PUT"'),
        givesBack('office', 'corsHeaders("https://office.example")["Access-Control-Allow-Origin"]', 'https://office.example', 'The office is allowed under its own origin'),
        givesBack('stranger', 'corsHeaders("https://stranger.example")', {}, 'A stranger still gets no permission at all'),
      ],
      rootCause: 'The server added a slash to the origin. The browser compares the two texts exactly, so they were not equal. Behind it hid a second fault: PUT was not on the list of allowed methods. Both repairs belong on the server.',
      hints: [
        'Compare the two addresses in the first message, sign by sign. Where do they differ?',
        'In the code, `origin + "/"` adds the slash. The origin alone is right.',
        'The second message names `PUT`. Look at the line with `Access-Control-Allow-Methods`, and make its value `"GET, PUT"`.',
      ],
      solution: '// This runs on the server api.example.\n// It gives back the headers of an answer, for the origin that asks.\nconst friends = ["https://shop.example", "https://office.example"];\n\nfunction corsHeaders(origin) {\n  const headers = {};\n  for (const friend of friends) {\n    if (friend === origin) {\n      headers["Access-Control-Allow-Origin"] = origin;\n      headers["Access-Control-Allow-Methods"] = "GET, PUT";\n    }\n  }\n  return headers;\n}\n\nconsole.log(corsHeaders("https://shop.example"));\nconsole.log(corsHeaders("https://stranger.example"));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'match',
      id: 'who-blocked-it',
      title: 'Who Stopped This Request?',
      brief: 'Match each sign with the one who stopped the request, or kept the answer.',
      difficulty: 2,
      xp: 90,
      hints: ['CSP is a rule that the page makes about itself.', '"Client" in an error name means your own browser and its extensions.'],
      targets: [
        { id: 'permission', label: 'The browser: the other server gave no permission' },
        { id: 'page', label: 'A rule of the page itself' },
        { id: 'adblock', label: 'An extension in your browser' },
        { id: 'http', label: 'The browser: an unsafe address on a safe page' },
        { id: 'you', label: 'You, with DevTools' },
      ],
      cards: [
        { id: 'c1', label: 'No \'Access-Control-Allow-Origin\' header is present', targetId: 'permission', wrongFeedback: 'This header is the permission of the other server. It is missing.' },
        { id: 'c2', label: '(blocked:csp)', targetId: 'page', wrongFeedback: 'CSP is short for Content Security Policy. Who writes that?' },
        { id: 'c3', label: 'net::ERR_BLOCKED_BY_CLIENT', targetId: 'adblock', wrongFeedback: 'The client is your browser, with everything you installed in it.' },
        { id: 'c4', label: '(blocked:mixed-content)', targetId: 'http', wrongFeedback: 'Mixed means: a page with `https://` and a request with `http://`.' },
        { id: 'c5', label: '(blocked:devtools)', targetId: 'you', wrongFeedback: 'The word in the brackets names the tool.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'blocked-requests-quiz',
      title: 'Blocked, but by Whom?',
      brief: 'Read the messages, and decide what has to change.',
      difficulty: 3,
      xp: 120,
      passThreshold: 0.8,
      hints: ['The permission comes with the response.', 'After the colon stands the reason.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'Did the server api.example get this request?',
          code: 'Access to fetch at \'https://api.example/menu\' from origin \'https://shop.example\' has been blocked by CORS policy: No \'Access-Control-Allow-Origin\' header is present on the requested resource.\n\nGET https://api.example/menu net::ERR_FAILED 200 (OK)',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: 'Yes, and it answered with 200, but the browser keeps the answer' },
            { id: 'b', text: 'No, the browser never sent it', feedback: 'Then there would be no status. `200 (OK)` comes from the server.' },
            { id: 'c', text: 'No, the address does not exist', feedback: 'The status would be 404, or the name would not be found.' },
          ],
          correct: ['a'],
          explanation: 'The 200 proves that the server answered. Only the permission for shop.example is missing.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'You own both the page and the server of the last question. What do you change?',
          options: [
            { id: 'a', text: 'The server sends Access-Control-Allow-Origin: https://shop.example' },
            { id: 'b', text: 'The page sends Access-Control-Allow-Origin with its request', feedback: 'It is a response header. A page cannot give itself permission.' },
            { id: 'c', text: 'The page uses mode: "no-cors"', feedback: 'The message goes away, but the page gets an empty answer.' },
          ],
          correct: ['a'],
          explanation: 'The one who owns the data gives the permission, in a header of the response.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading',
          prompt: 'Why is this blocked?',
          code: 'The page:    http://shop.example\nThe header:  Access-Control-Allow-Origin: https://shop.example',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: 'The page has http, the header has https, so the origins are different' },
            { id: 'b', text: 'The header needs a slash at the end', feedback: 'An origin never has a slash at the end.' },
            { id: 'c', text: 'Only * is allowed in this header', feedback: 'A single exact origin is allowed too, and it is safer.' },
          ],
          correct: ['a'],
          explanation: 'Scheme, name and port must all be the same. The scheme differs.',
        },
        {
          id: 'q4', type: 'choice', style: 'code-reading',
          prompt: 'What happened here?',
          code: 'Name    Status       Type\n7       CORS error   fetch\n7       404          preflight',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: 'The browser asked first, got no permission, and did not send the real request' },
            { id: 'b', text: 'The page sent the same request twice by mistake', feedback: 'The types differ. The browser adds the preflight by itself.' },
            { id: 'c', text: 'Record 7 was deleted', feedback: 'The 404 belongs to the question, the preflight. The real request never arrived.' },
          ],
          correct: ['a'],
          explanation: 'The server does not answer the OPTIONS question properly. That has to be repaired there.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'One customer sees no order button. In the Console stands: GET https://shop.example/ads/order.js net::ERR_BLOCKED_BY_CLIENT. What is likely?',
          options: [
            { id: 'a', text: 'The ad blocker of the customer stopped the file, because of "ads" in its address' },
            { id: 'b', text: 'The server does not allow the origin', feedback: 'Then there would be a CORS message. And the address is the same site.' },
            { id: 'c', text: 'The file was deleted', feedback: 'That would be a 404, and for all customers.' },
          ],
          correct: ['a'],
          explanation: '"Client" is the browser of the customer. Give the folder another name, and the button comes back.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'Your page is on https://shop.example. A script at http://old.example/map.js does not load: (blocked:mixed-content). What do you try first?',
          options: [
            { id: 'a', text: 'Use https:// in the address of the script' },
            { id: 'b', text: 'Put your page on http://', feedback: 'Then your whole page would be unsafe, only for one script.' },
            { id: 'c', text: 'Ask old.example for a CORS header', feedback: 'The message is not about permission. It is about the unsafe address.' },
          ],
          correct: ['a'],
          explanation: 'A safe page may load scripts only from safe addresses. Most servers offer both.',
        },
      ],
    },
  ],
  masteryRequires: ['be-the-browser', 'one-slash-too-many', 'blocked-requests-quiz'],
};

/* ================================================================== */
/* devtools.slow-network                                                */
/* ================================================================== */

const WINDOWS_PAGE = 'Three windows\n[ example.com ]  [ example.com ]  [ example.com ]';
const SPEED_COLUMNS = ['Name', 'Status', 'Size', 'Time'];
const windowsList = (size: string, times: [string, string, string]): DevtoolsRow[] => [
  { text: ['practice.html', '200', '0.2 kB', '3 ms'] },
  { text: ['?window=1', '200', size, times[0]] },
  { text: ['?window=2', '200', size, times[1]] },
  { text: ['?window=3', '200', size, times[2]] },
];
const FALL_COLUMNS = ['Name', 'Size', 'Time', 'Waterfall'];
const TRAVEL_FALL: DevtoolsRow[] = [
  { text: ['travel.html', '9 kB', '300 ms', '███·················'] },
  { text: ['style.css', '30 kB', '200 ms', '···██···············'] },
  { text: ['beach.jpg', '6.2 MB', '1.50 s', '···███████████████··'] },
  { text: ['user', '1 kB', '300 ms', '·····███············'] },
  { text: ['trips', '4 kB', '900 ms', '········█████████···'] },
  { text: ['weather', '1 kB', '300 ms', '·················███'] },
];
const marked = (rows: DevtoolsRow[], ...at: number[]): DevtoolsRow[] => rows.map((r, i) => (at.includes(i) ? { ...r, here: true } : r));

const slowNetwork: Lesson = {
  estimatedMinutes: 55,
  objectives: [
    { id: 'o1', text: 'Say from the numbers in the bottom line how much a page loads, and how long it takes.' },
    { id: 'o2', text: 'Switch off the cache and slow down the connection, to see what a first visitor sees.' },
    { id: 'o3', text: 'Read the waterfall: what runs side by side, and what waits for something else.' },
    { id: 'o4', text: 'Find out with the Timing tab whether the server, the size or the waiting line is slow.' },
    { id: 'o5', text: 'Choose the repair that fits the cause.' },
  ],
  newTerms: [
    { term: 'waterfall', plain: 'A picture with one bar for each request. The bar shows when it started and how long it took.' },
    { term: 'throttling', plain: 'Making the connection slower on purpose, to see how a page feels on a bad one.' },
    { term: 'transferred', plain: 'How much data really travelled. Copies from the cache do not count.' },
    { term: 'queueing', plain: 'The time a request waits in the browser before it may leave.' },
    { term: 'fetch', plain: 'A function of the browser. A script calls it to ask a server for data.' },
    { term: 'DNS', plain: 'How the browser finds the computer that belongs to a name such as example.com.', concept: 'dns' },
    { term: 'SSL', plain: 'The part of the connection that makes it private. It belongs to `https://`.', concept: 'tls' },
    { term: 'iframe', plain: 'An HTML element that shows another page in a small window inside your page.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Why is dinner so late?',
      intro: 'You wait an hour for your meal. "Slow" is not a cause yet. Somebody has to look into the kitchen.',
      pairs: [
        { icon: '🕰️', everyday: 'A slip that says when each dish was started and finished', idea: 'The [[waterfall]]: one bar for each request' },
        { icon: '🍲', everyday: 'The cook thinks for a long time before he begins', idea: 'The server needs long to answer' },
        { icon: '🛒', everyday: 'A cart so full that it takes forever to unload', idea: 'A file that is far too big' },
        { icon: '🥔', everyday: 'Nobody peels potatoes until the soup is done', idea: 'Requests that wait for each other without need' },
      ],
      limits: 'In a kitchen, every dish has to be cooked again. A browser can use a stored copy, and is done at once.',
    },
    {
      kind: 'text',
      heading: 'Four numbers in the bottom line',
      body: 'Load a page with the Network panel open, and look at its bottom line. For a travel site it may say:\n\n`84 requests   7.1 MB transferred   9.8 MB resources   Finish: 4.20 s`\n\n- **requests**: how many things the page asked for.\n- **transferred**: how much really travelled to you. [[transferred|Copies from the cache]] do not count.\n- **resources**: how big everything is once it is unpacked.\n- **Finish**: when the last request ended.\n\nTwo more times may follow. **DOMContentLoaded**, in blue, is when the HTML was read. **Load**, in red, is when its pictures and styles were there too.\n\nA page with 7 MB needs many seconds on a phone with a weak signal. That is your first hint.',
    },
    {
      kind: 'text',
      heading: 'Your computer shows you the best case',
      body: 'You have a fast connection, and you visited your own page a hundred times. So nearly everything comes from the cache. A new visitor on a train sees something else entirely.\n\nTwo switches at the top of the Network panel make it honest:\n\n- **Disable cache**: the browser does not use its copies. Each load is like the first visit.\n- The list with **No throttling**: choose **Slow 4G** or **3G**, and the connection gets slower. This is called [[throttling]].\n\nBoth work only while DevTools is open, and only for this tab. While one of them is on, Chrome shows a small warning sign on the Network tab.',
    },
    {
      kind: 'code',
      heading: 'A page with three windows',
      language: 'html',
      code: `<!DOCTYPE html>
<h1>Three windows</h1>
<iframe src="https://example.com/?window=1"></iframe>
<iframe src="https://example.com/?window=2"></iframe>
<iframe src="https://example.com/?window=3"></iframe>`,
      caption: 'Each [[iframe]] loads a whole page from a real server. The part after the `?` changes nothing there. It makes the three addresses different, so that the browser asks three times.',
    },
    {
      kind: 'devtools',
      heading: 'The same page, four times',
      intro: 'These times were measured with the page above. Yours will differ, but the pattern is the same. You may see more rows, if the site adds a script of its own.',
      steps: [
        { panel: 'Network', page: WINDOWS_PAGE, columns: SPEED_COLUMNS, rows: windowsList('0.5 kB', ['453 ms', '440 ms', '435 ms']), note: 'The first visit. Each window takes nearly half a second.' },
        { panel: 'Network', page: WINDOWS_PAGE, columns: SPEED_COLUMNS, rows: marked(windowsList('(disk cache)', ['1 ms', '1 ms', '1 ms']), 1, 2, 3), note: 'After F5. Now all three come from the cache, in 1 ms. This is what **you** see all day, and a new visitor does not.' },
        { panel: 'Network', page: WINDOWS_PAGE, columns: SPEED_COLUMNS, rows: windowsList('(disk cache)', ['1 ms', '1 ms', '1 ms']), note: 'You choose **Slow 4G** and load again. Nothing changes! What comes from the cache does not need the connection.' },
        { panel: 'Network', page: WINDOWS_PAGE, columns: SPEED_COLUMNS, rows: marked(windowsList('0.5 kB', ['578 ms', '585 ms', '581 ms']), 1, 2, 3), note: 'You tick **Disable cache** as well. Now the slow connection shows. Always use both switches together.' },
        { panel: 'Network', page: WINDOWS_PAGE, columns: SPEED_COLUMNS, rows: marked(windowsList('0.5 kB', ['2.03 s', '2.04 s', '2.06 s']), 1, 2, 3), note: 'With **3G**, each window takes two seconds. And these pages are tiny. Imagine a picture of 6 MB.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Switch on the waterfall',
      body: 'Numbers say how long each request took. The [[waterfall]] also shows **when** it ran.\n\nIs there no column **Waterfall** at the right? Right-click the heading of any column, such as **Name**, and choose **Waterfall** in the list. Make DevTools wide, so that there is room.\n\n- Each bar starts where the request started, and ends where it ended.\n- Bars **below each other at the same place** ran side by side. That is good.\n- Bars that form a **staircase** waited for each other. Each step costs time.\n- One **very long** bar: this request needs a closer look.\n\nClick the heading **Size** or **Time**, and the biggest or slowest rows come to the top. Click **Waterfall** to get back to the order of time.',
    },
    {
      kind: 'devtools',
      heading: 'Reading a waterfall',
      intro: 'The start page of a small travel site, which is made up. Each block stands for 100 ms.',
      steps: [
        { panel: 'Network', page: 'Hello Ada\nYour trips …', columns: FALL_COLUMNS, rows: TRAVEL_FALL, note: 'The page needs two seconds. Look at the shape first, not at the numbers. What stands below each other, and where is a staircase?' },
        { panel: 'Network', page: 'Hello Ada\nYour trips …', columns: FALL_COLUMNS, rows: marked(TRAVEL_FALL, 1, 2), note: 'The style sheet and the picture start together, as soon as the HTML is there. They run side by side. That is how it should be.' },
        { panel: 'Network', page: 'Hello Ada\nYour trips …', columns: FALL_COLUMNS, rows: marked(TRAVEL_FALL, 2), note: 'The longest bar: 1.5 seconds for one picture. The size says why. 6.2 MB is a photo straight from a camera.' },
        { panel: 'Network', page: 'Hello Ada\nYour trips …', columns: FALL_COLUMNS, rows: marked(TRAVEL_FALL, 3, 4, 5), note: 'A staircase: `user`, then `trips`, then `weather`. Each one starts only when the one before has ended.' },
        { panel: 'Network', page: 'Hello Ada\nYour trips …', columns: FALL_COLUMNS, rows: marked(TRAVEL_FALL, 4), side: { title: 'Timing', rows: [{ text: ['Queueing', '1 ms'] }, { text: ['Waiting for server response', '880 ms'], here: true }, { text: ['Content download', '2 ms'] }] }, note: '`trips` is small, but took 900 ms. The **Timing** tab knows more: nearly all of it was waiting for the server.' },
        { panel: 'Network', page: 'Hello Ada\nYour trips …', columns: FALL_COLUMNS, rows: [TRAVEL_FALL[0]!, TRAVEL_FALL[1]!, { text: ['beach.jpg', '180 kB', '200 ms', '···██···············'] }, { text: ['user', '1 kB', '300 ms', '·····███············'] }, { text: ['trips', '4 kB', '900 ms', '········█████████···'] }, { text: ['weather', '1 kB', '300 ms', '·····███············'] }], note: 'Two repairs: a smaller picture, and `weather` no longer waits for the trips. `trips` needs the user first, so that step stays. The next job is the slow server.' },
      ],
    },
    {
      kind: 'steps',
      heading: 'The parts of one bar',
      steps: [
        { title: 'Queueing and Stalled', detail: 'The request waits in the browser. More important things go first, or too many requests go to the same server at once. This is [[queueing]].' },
        { title: 'DNS lookup, Initial connection, SSL', detail: 'The browser finds the server and opens a connection. That happens once for each new site. Files from ten different sites cost this ten times.' },
        { title: 'Request sent', detail: 'Your request leaves. That is nearly always very short.' },
        { title: 'Waiting for server response', detail: 'The green part: the way there, the work of the server, and the way back of the first piece. Is it long? Then the server is slow, or far away.' },
        { title: 'Content download', detail: 'The blue part: the answer arrives. Is it long? Then the file is big, or the connection is slow.' },
      ],
    },
    {
      kind: 'trace',
      heading: 'Staircase or side by side?',
      intro: 'Three requests take 300, 900 and 300 ms. How long does the visitor wait?',
      code: 'const times = [300, 900, 300];\nlet staircase = 0;\nlet longest = 0;\nfor (const ms of times) {\n  staircase = staircase + ms;\n  if (ms > longest) {\n    longest = ms;\n  }\n}\nconsole.log("one after the other:", staircase);\nconsole.log("side by side:", longest);',
      steps: [
        { line: 1, say: 'The times of the three requests.', vars: { times: '[300, 900, 300]' } },
        { line: 5, say: 'In a staircase, the times add up.', vars: { ms: '300', staircase: '300', longest: '0' } },
        { line: 7, say: 'Side by side, only the longest one counts. So far that is 300.', vars: { ms: '300', staircase: '300', longest: '300' } },
        { line: 5, say: 'The second one adds 900 to the staircase.', vars: { ms: '900', staircase: '1200', longest: '300' } },
        { line: 7, say: 'It is also the new longest one.', vars: { ms: '900', staircase: '1200', longest: '900' } },
        { line: 5, say: 'The last one makes the staircase longer, but it is not the longest.', vars: { ms: '300', staircase: '1500', longest: '900' } },
        { line: 10, say: 'One after the other, the visitor waits 1.5 seconds.', vars: { staircase: '1500', longest: '900' }, out: 'one after the other: 1500' },
        { line: 11, say: 'Side by side, 0.9 seconds. No request became faster for it.', vars: { staircase: '1500', longest: '900' }, out: 'side by side: 900' },
      ],
    },
    {
      kind: 'steps',
      heading: 'From the picture to the repair',
      steps: [
        { title: 'A huge picture', detail: 'Make it as small as it is shown, and save it in a format such as WebP. A photo of 6 MB often becomes 200 kB, and nobody sees a difference.' },
        { title: 'A staircase', detail: 'Ask: does the second request need something from the first? If not, start both at once. The **Initiator** column says which line starts them.' },
        { title: 'The same name many times', detail: 'The page asks for the same thing again and again, often in a loop. Ask once, and keep the answer.' },
        { title: 'Long waiting for the server', detail: 'Your page cannot repair that. Tell the people of the server which address is slow.' },
        { title: 'Every visit loads everything again', detail: 'After F5, big files should say `(memory cache)` or `(disk cache)`, or have the status 304. If not, look at the response header `cache-control`.' },
        { title: 'A hundred small files', detail: 'Do you need all of them? Scripts of other companies, such as adverts and counters, are often the biggest part.' },
      ],
    },
    {
      kind: 'steps',
      heading: 'Try it in your own browser',
      steps: [
        { title: 'Load the three windows', detail: 'Save the page above as `practice.html` and open it. Open DevTools with the Network panel and press F5 twice (Mac: Cmd+R). Look at the Size column: the copies come from the cache.' },
        { title: 'Make it honest', detail: 'Tick **Disable cache** and choose **3G**. Press F5. Watch the windows fill up slowly, and read the times.' },
        { title: 'Look into one request', detail: 'Click `?window=1`, then **Timing**. Which part is the longest?' },
        { title: 'Switch on the waterfall', detail: 'Right-click the heading **Name** and choose **Waterfall**. The three windows start together, so their bars stand below each other.' },
        { title: 'Visit a big page', detail: 'Choose **No throttling**, and open a news site that you like. Read the bottom line: how many requests, how many MB? Click the heading **Size** to find the biggest file.' },
        { title: 'Clean up', detail: 'Untick **Disable cache**, and check that the list says **No throttling**. The warning sign on the tab goes away.' },
      ],
    },
    {
      kind: 'summary',
      points: [
        'The bottom line says how many requests there were and how much was transferred.',
        'Use Disable cache and a slow connection together. Only then do you see what a first visitor sees.',
        'In the waterfall, bars below each other are good. A staircase costs time.',
        'In Timing, a long wait means a slow server. A long download means a big file.',
        'Repair the longest bar first, and switch everything back afterwards.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Saying "it is fast" after testing your own page on your own computer.', why: 'Everything comes from your cache, over a fast connection.', fix: 'Test with **Disable cache** and **Slow 4G**.' },
    { mistake: 'Choosing Slow 4G without Disable cache.', why: 'Copies from the cache need no connection, so the page still looks fast.', fix: 'Use both, and read the Size column.' },
    { mistake: 'Making a small script even smaller, while a picture of 6 MB stays.', why: 'The small things are easy to change, but hardly count.', fix: 'Sort by **Size** and by **Time**. Begin at the top.' },
    { mistake: 'Forgetting to switch the throttling off.', why: 'The next day everything seems slow, and you blame the server.', fix: 'Look for the warning sign on the Network tab.' },
  ],
  realWorld: [
    'Shops lose customers with every second of waiting. That is why many companies measure the loading time of their pages all the time.',
    'The most frequent cause of slow pages is simple: pictures that are much larger than the place where they are shown.',
    'Developers in big cities often have the best phones and connections. Some teams have a "slow day", on which everybody works with 3G.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'read-the-numbers',
      title: 'Warm-up: Read the Numbers',
      brief: 'Do by hand what the bottom line and the waterfall do. Three short functions about a list of requests, without any real request.',
      difficulty: 2,
      xp: 80,
      hints: [
        'Job 1: add up only the rows that did not come from the cache: `if (row.cached === false) { total = total + row.kB; }`.',
        'Job 2: add `row.ms` of every row to a total that starts with 0.',
        'Job 3: keep the biggest number so far. `if (row.ms > longest) { longest = row.ms; }`.',
      ],
      starterCode: 'const rows = [\n  { name: "travel.html", kB: 9, ms: 300, cached: false },\n  { name: "style.css", kB: 30, ms: 1, cached: true },\n  { name: "beach.jpg", kB: 6200, ms: 1500, cached: false },\n  { name: "user", kB: 1, ms: 300, cached: false },\n];\n\n// 1. How many kB were transferred? Rows from the cache do not count.\nfunction transferred(list) {\n  let total = 0;\n  // your loop here\n  return total;\n}\n\n// 2. How many ms does it take when the requests run one after the other?\nfunction staircase(list) {\n  let total = 0;\n  // your loop here\n  return total;\n}\n\n// 3. How many ms does it take when they all run side by side?\nfunction sideBySide(list) {\n  let longest = 0;\n  // your loop here\n  return longest;\n}\n\nconsole.log("transferred:", transferred(rows));\nconsole.log("staircase:", staircase(rows));\nconsole.log("side by side:", sideBySide(rows));\n',
      tests: [
        givesBack('kb', 'transferred(rows)', 6210, '1. 6210 kB were transferred; style.css came from the cache'),
        givesBack('kb-none', 'transferred([{ name: "a.css", kB: 5, ms: 1, cached: true }])', 0, '1. Only copies: 0 kB'),
        givesBack('stairs', 'staircase(rows)', 2101, '2. One after the other: 2101 ms'),
        givesBack('side', 'sideBySide(rows)', 1500, '3. Side by side: 1500 ms'),
      ],
      solution: 'const rows = [\n  { name: "travel.html", kB: 9, ms: 300, cached: false },\n  { name: "style.css", kB: 30, ms: 1, cached: true },\n  { name: "beach.jpg", kB: 6200, ms: 1500, cached: false },\n  { name: "user", kB: 1, ms: 300, cached: false },\n];\n\nfunction transferred(list) {\n  let total = 0;\n  for (const row of list) {\n    if (row.cached === false) {\n      total = total + row.kB;\n    }\n  }\n  return total;\n}\n\nfunction staircase(list) {\n  let total = 0;\n  for (const row of list) {\n    total = total + row.ms;\n  }\n  return total;\n}\n\nfunction sideBySide(list) {\n  let longest = 0;\n  for (const row of list) {\n    if (row.ms > longest) {\n      longest = row.ms;\n    }\n  }\n  return longest;\n}\n\nconsole.log("transferred:", transferred(rows));\nconsole.log("staircase:", staircase(rows));\nconsole.log("side by side:", sideBySide(rows));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'debug',
      id: 'same-face-five-times',
      title: 'The Same Face Five Times',
      brief: 'A page with comments loads slowly. The request list shows why. Repair the function that decides what to ask for.',
      difficulty: 3,
      xp: 140,
      ticket: {
        title: 'The comments need ages to appear',
        reporter: 'Jonas, travel blog',
        severity: 'medium',
        body: 'Five comments, and the page needs more than two seconds on my phone. The pictures of the people come in one by one.\n\nOn a page with 200 comments nobody waits for the end.',
      },
      evidence: [
        { label: 'Network, with Disable cache and Slow 4G', content: 'Name        Status   Size    Time     Waterfall\ncomments    200      2 kB    580 ms   ██████\nface/ada    200      40 kB   610 ms   ······██████\nface/ben    200      38 kB   600 ms   ······██████\nface/ada    200      40 kB   620 ms   ······██████\nface/ada    200      40 kB   900 ms   ·········█████████\nface/ben    200      38 kB   910 ms   ·········█████████' },
        { label: 'Response of "comments", shortened', content: '[{"from": "ada", ...}, {"from": "ben", ...}, {"from": "ada", ...}, {"from": "ada", ...}, {"from": "ben", ...}]' },
      ],
      buggyCode: '// Gives back the list of pictures that the page asks for.\nfunction facesToLoad(comments) {\n  const faces = [];\n  for (const comment of comments) {\n    const address = "face/" + comment.from;\n    faces.push(address);\n  }\n  return faces;\n}\n\nconst comments = [{ from: "ada" }, { from: "ben" }, { from: "ada" }, { from: "ada" }, { from: "ben" }];\nconsole.log(facesToLoad(comments));\n\n// A tool you can use: ["tea", "pie"].includes("pie") gives true\n',
      tests: [
        givesBack('two', 'facesToLoad([{ from: "ada" }, { from: "ben" }, { from: "ada" }, { from: "ada" }, { from: "ben" }])', ['face/ada', 'face/ben'], 'Five comments by two people: only two pictures'),
        givesBack('one', 'facesToLoad([{ from: "eve" }])', ['face/eve'], 'One comment: one picture'),
        givesBack('none', 'facesToLoad([])', [], 'No comments: no pictures'),
      ],
      rootCause: 'The page asked once for each **comment**, not once for each **person**. With 200 comments that makes 200 requests, and most of them have to wait. In the list, the same name many times is the sign for it.',
      hints: [
        'Look at the names in the request list. How many **different** pictures are there?',
        'Put an address into the list only if it is not in there yet.',
        '`faces.includes(address)` is true when the address is there already. You want the opposite: `if (!faces.includes(address)) { faces.push(address); }`.',
      ],
      solution: '// Gives back the list of pictures that the page asks for.\nfunction facesToLoad(comments) {\n  const faces = [];\n  for (const comment of comments) {\n    const address = "face/" + comment.from;\n    if (!faces.includes(address)) {\n      faces.push(address);\n    }\n  }\n  return faces;\n}\n\nconst comments = [{ from: "ada" }, { from: "ben" }, { from: "ada" }, { from: "ada" }, { from: "ben" }];\nconsole.log(facesToLoad(comments));\n\n// A tool you can use: ["tea", "pie"].includes("pie") gives true\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'match',
      id: 'slow-cause',
      title: 'What Slows It Down?',
      brief: 'Match each thing you see in the Network panel with its cause.',
      difficulty: 2,
      xp: 90,
      hints: ['Green is waiting for the server, blue is the download.', 'A staircase means that one waits for the other.'],
      targets: [
        { id: 'big', label: 'The file is too big' },
        { id: 'server', label: 'The server is slow' },
        { id: 'chain', label: 'Requests wait for each other' },
        { id: 'repeat', label: 'The page asks for the same thing again and again' },
        { id: 'copy', label: 'Nothing: it is a stored copy' },
      ],
      cards: [
        { id: 'c1', label: 'photo.jpg, 8.4 MB, Content download 3.1 s', targetId: 'big', wrongFeedback: 'Look at the size. The download is the long part.' },
        { id: 'c2', label: 'search, 2 kB, Waiting for server response 2.8 s', targetId: 'server', wrongFeedback: 'Only 2 kB, so the size is fine. What was the time spent on?' },
        { id: 'c3', label: 'Four bars like the steps of a stair', targetId: 'chain', wrongFeedback: 'Each bar starts where the one before ends.' },
        { id: 'c4', label: '60 rows named icon.svg', targetId: 'repeat', wrongFeedback: 'Look at the names of the rows.' },
        { id: 'c5', label: 'style.css, (memory cache), 0 ms', targetId: 'copy', wrongFeedback: 'The size column says where it came from. It took no time at all.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'slow-network-quiz',
      title: 'Find the Slow Part',
      brief: 'Read the numbers and bars, and choose what to do.',
      difficulty: 3,
      xp: 110,
      passThreshold: 0.8,
      hints: ['First ask whether the cache was in play.', 'Look for the longest bar, and then for what fills it.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'You choose 3G and load your page again. It is as fast as before. The Size column says (disk cache) everywhere. What now?',
          options: [
            { id: 'a', text: 'Tick Disable cache and load again' },
            { id: 'b', text: 'Nothing: the page is fast for everybody', feedback: 'A new visitor has no copies yet.' },
            { id: 'c', text: 'Choose Offline', feedback: 'That shows what happens without internet, not how slow a first visit is.' },
          ],
          correct: ['a'],
          explanation: 'Copies need no connection. Without the cache, you see the first visit.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'This request took 2 seconds. What is the cause?',
          code: 'Queueing                        2 ms\nRequest sent                    1 ms\nWaiting for server response  1950 ms\nContent download               12 ms',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: 'The server needed long to answer' },
            { id: 'b', text: 'The file is very big', feedback: 'Then "Content download" would be long. It took 12 ms.' },
            { id: 'c', text: 'The browser held the request back', feedback: 'That would be "Queueing". It took 2 ms.' },
          ],
          correct: ['a'],
          explanation: 'Nearly all the time is waiting for the first piece of the answer.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading',
          prompt: 'None of these needs the others. How long would it take if all three started at once?',
          code: 'menu      400 ms   ████\nprices    600 ms   ····██████\nopening   200 ms   ··········██',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: 'About 600 ms' },
            { id: 'b', text: 'About 1200 ms', feedback: 'That is the sum: how long it takes now, as a staircase.' },
            { id: 'c', text: 'About 200 ms', feedback: 'The longest one decides, not the shortest.' },
          ],
          correct: ['a'],
          explanation: 'Side by side, only the longest request counts: 600 ms.',
        },
        {
          id: 'q4', type: 'choice', style: 'code-reading',
          prompt: 'You have one hour to make this page faster. Where do you begin?',
          code: 'Name         Size      Time\nshop.html    12 kB     180 ms\nshop.js      45 kB     220 ms\nhero.png     9.1 MB    4.60 s\nmenu         3 kB      240 ms',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: 'Make hero.png much smaller' },
            { id: 'b', text: 'Shorten shop.js', feedback: 'Even without it, the page would still need 4.6 seconds.' },
            { id: 'c', text: 'Ask for a faster server', feedback: 'The server answers the other requests quickly. One file is simply too big.' },
          ],
          correct: ['a'],
          explanation: 'The longest bar first. 9.1 MB for one picture is far too much.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'The bottom line says: 2.1 kB transferred, 3.4 MB resources. What does that mean?',
          options: [
            { id: 'a', text: 'Nearly everything came from the cache' },
            { id: 'b', text: 'Most of the page failed to load', feedback: 'Failed requests would be red. The 3.4 MB are there, they just did not travel.' },
            { id: 'c', text: 'The page is very small', feedback: 'A new visitor has to load much more than 2.1 kB.' },
          ],
          correct: ['a'],
          explanation: '"Transferred" counts only what travelled. Stored copies count only as resources.',
        },
      ],
    },
  ],
  masteryRequires: ['read-the-numbers', 'same-face-five-times', 'slow-network-quiz'],
};

/* ================================================================== */
/* devtools.storage                                                     */
/* ================================================================== */

const TEA_PAGE = 'Tea shop';
const KEY_VALUE = ['Key', 'Value'];
const COOKIE_COLUMNS = ['Name', 'Value', 'Domain', 'Expires / Max-Age', 'HttpOnly', 'Secure', 'SameSite'];

const storage: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Find everything that a site has stored in your browser.' },
    { id: 'o2', text: 'Add, change and delete stored values, and watch what the page does with them.' },
    { id: 'o3', text: 'Read the table of cookies: how long each one lives, and who may see it.' },
    { id: 'o4', text: 'Recognise a fault that comes from old stored data, and test a page like a new visitor.' },
  ],
  newTerms: [
    { term: 'Application panel', plain: 'The part of DevTools that shows what a site keeps in your browser.' },
    { term: 'private window', plain: 'A browser window that starts with nothing stored, and forgets everything when you close it. Chrome calls it Incognito.' },
    { term: 'document.cookie', plain: 'The text with all cookies that the scripts of a page may see.', concept: 'dom-api' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'The lockers at a swimming pool',
      intro: 'Every guest has a locker, and nobody else can open it. Sometimes a guest finds something in there that is years old, and wonders why the door no longer closes.',
      pairs: [
        { icon: '🔐', everyday: 'One locker for each guest', idea: 'One storage for each site. Others cannot look inside' },
        { icon: '🎒', everyday: 'Things that stay until you take them out', idea: 'localStorage' },
        { icon: '🧺', everyday: 'A basket that you give back when you leave', idea: 'sessionStorage: gone when the tab closes' },
        { icon: '🗝️', everyday: 'The master key of the staff', idea: 'The [[Application panel]]: you can look into every locker of the page, and tidy it up' },
      ],
      limits: 'The staff at a pool can open all lockers. DevTools opens only those of the page in front of you, on your own computer.',
    },
    {
      kind: 'text',
      heading: 'Where to find it',
      body: 'Open DevTools with F12 (Mac: Cmd+Option+I), and click the **Application** tab. Is it not there? Click the `>>` at the end of the row.\n\nAt the left is a list. Find the heading **Storage** in it. Below stand, among others:\n\n- **Local storage**: kept until somebody deletes it.\n- **Session storage**: kept until this tab is closed.\n- **Cookies**: sent to the server with every request.\n\nClick the small triangle beside a name. Then you see the site, such as `https://shop.example`. Click the site, and a table appears at the right.\n\nThe other names in the list are for special cases. You can leave them alone.',
    },
    {
      kind: 'code',
      heading: 'A shop that remembers you',
      language: 'html',
      code: `<!DOCTYPE html>
<h1>Tea shop</h1>
<script>
  let visits = 0;
  const saved = localStorage.getItem("visits");
  if (saved !== null) {
    visits = Number(saved);
  }
  visits = visits + 1;
  localStorage.setItem("visits", visits);
  sessionStorage.setItem("step", "menu");
  console.log("Visit number", visits);

  let basket = [];
  const text = localStorage.getItem("basket");
  if (text !== null) {
    basket = JSON.parse(text);
  }
  console.log("In the basket:", basket);
</script>`,
      caption: 'The page counts your visits. It also looks for a basket, but never saves one. You will put one there yourself, by hand.',
    },
    {
      kind: 'devtools',
      heading: 'Looking into the lockers of the tea shop',
      steps: [
        { panel: 'Console', page: TEA_PAGE, rows: [{ text: 'Visit number 1', at: 'practice.html:12' }, { text: 'In the basket: []', at: 'practice.html:19' }], note: 'The first visit. Where does the page keep the 1?' },
        { panel: 'Application', page: TEA_PAGE, rows: [{ text: 'Storage' }, { text: '  ▼ Local storage' }, { text: '      file:///', here: true }, { text: '  ▶ Session storage' }, { text: '  ▶ Cookies' }], note: 'This is the list at the left of the Application panel. Your page comes from your own disk, so the site is called `file:///`. Click it.' },
        { panel: 'Application', page: TEA_PAGE, columns: KEY_VALUE, rows: [{ text: ['visits', '1'], here: true }], note: 'The table at the right. Each row is one stored value: its key, and its text.' },
        { panel: 'Application', page: TEA_PAGE, columns: KEY_VALUE, rows: [{ text: ['visits', '99'], here: true }], note: 'Double-click the `1`, type `99` and press Enter. The value is stored at once. The page does not notice yet.' },
        { panel: 'Console', page: TEA_PAGE, rows: [{ text: 'Visit number 100', at: 'practice.html:12', here: true }, { text: 'In the basket: []', at: 'practice.html:19' }], note: 'After F5 the page reads the value again, and believes it: visit number 100. So never trust a stored value blindly. Every visitor can do this.' },
        { panel: 'Application', page: TEA_PAGE, columns: KEY_VALUE, rows: [{ text: ['visits', '100'] }, { text: ['basket', '["green tea", "mint"]'], here: true }], note: 'Double-click the empty space below the last row. Now you can type a new key and a new value. This one is a list, written as JSON.' },
        { panel: 'Console', page: TEA_PAGE, rows: [{ text: 'Visit number 101', at: 'practice.html:12' }, { text: 'In the basket: (2) [\'green tea\', \'mint\']', at: 'practice.html:19', here: true }], note: 'After F5 the page finds your basket. You tested this part of the page without a button that fills the basket.' },
      ],
    },
    {
      kind: 'steps',
      heading: 'Change, add, delete',
      steps: [
        { title: 'Change a value', detail: 'Double-click it, type, and press Enter. Load the page again, because most pages read their storage only once, at the start.' },
        { title: 'Add a value', detail: 'Double-click the empty space below the last row. Type the key, press Tab, type the value, and press Enter.' },
        { title: 'Delete one value', detail: 'Click the row, and press the Delete key. The small cross above the table does the same.' },
        { title: 'Delete all values of this table', detail: 'Click the circle with a line through it, above the table. Chrome does not ask whether you are sure.' },
        { title: 'See the newest state', detail: 'The round arrow above the table reads everything again.' },
        { title: 'Read a long value', detail: 'Click its row once. The whole text appears below the table. If it is JSON, you can unfold it there.' },
      ],
    },
    {
      kind: 'text',
      heading: 'The table of cookies',
      body: 'Click the triangle beside **Cookies**, and then the site. This table has more columns, because a cookie has settings:\n\n- **Domain** and **Path**: to which addresses the cookie is sent.\n- **Expires / Max-Age**: until when it lives. `Session` means: until the browser closes.\n- **HttpOnly**: with a tick, the scripts of the page cannot see it.\n- **Secure**: with a tick, it travels only over `https://`.\n- **SameSite**: whether it goes along when another site starts the request.\n\nDo you miss a cookie here that should be there? Perhaps it has expired, or the browser refused it. The Network panel helps: click the request, and look for `set-cookie` among the response headers.',
    },
    {
      kind: 'devtools',
      heading: 'Two cookies, and what scripts see of them',
      intro: 'You are signed in to a shop, which is made up.',
      steps: [
        { panel: 'Application', page: 'Hello Ada', columns: COOKIE_COLUMNS, rows: [{ text: ['theme', 'dark', 'shop.example', '2031-05-01T09:00:00Z', '', '', 'Lax'] }, { text: ['sid', '7f3a9c0e2b', 'shop.example', 'Session', '✓', '✓', 'Lax'] }], note: 'Two cookies. `theme` is a harmless choice. `sid` is the pass that proves who you are.' },
        { panel: 'Application', page: 'Hello Ada', columns: COOKIE_COLUMNS, rows: [{ text: ['theme', 'dark', 'shop.example', '2031-05-01T09:00:00Z', '', '', 'Lax'] }, { text: ['sid', '7f3a9c0e2b', 'shop.example', 'Session', '✓', '✓', 'Lax'], here: true }], note: 'The pass is well protected: HttpOnly and Secure both have a tick. If they were empty for such a cookie, you should report it.' },
        { panel: 'Console', page: 'Hello Ada', rows: [{ text: 'document.cookie', tone: 'input' }, { text: '<· \'theme=dark\'' }], note: 'You ask for the cookies as a script would, with [[document.cookie]]. `sid` is missing. HttpOnly does its job.' },
        { panel: 'Application', page: 'Hello Ada', columns: COOKIE_COLUMNS, rows: [{ text: ['theme', 'dark', 'shop.example', '2031-05-01T09:00:00Z', '', '', 'Lax'] }], note: 'You select `sid` and press the Delete key. The page still says "Hello Ada", because it was loaded before.' },
        { panel: 'Application', page: 'Please sign in', columns: COOKIE_COLUMNS, rows: [{ text: ['theme', 'dark', 'shop.example', '2031-05-01T09:00:00Z', '', '', 'Lax'] }], note: 'After F5 the server no longer knows you. So you can test what happens when somebody is signed out.' },
      ],
    },
    {
      kind: 'text',
      heading: '"It works for me": the trouble with old data',
      body: 'Some faults happen to one visitor only. Nobody else can see them. Very often, **old stored data** is the reason:\n\n- An older version of the page stored something in another form. The new version cannot read it.\n- A value was stored half, or by mistake: `undefined`, `NaN` or `[object Object]`.\n- You changed the code, but your browser still has the value from before.\n\nIt works the other way round as well. Your page works for **you**, because something was stored long ago. For a new visitor it is broken.\n\nSo ask two questions about strange faults. What is stored here? And does it also happen with an empty storage?',
    },
    {
      kind: 'devtools',
      heading: 'One bad value stops the page',
      intro: 'The tea shop again. This time the basket is not a proper list.',
      steps: [
        { panel: 'Application', page: TEA_PAGE, columns: KEY_VALUE, rows: [{ text: ['visits', '101'] }, { text: ['basket', 'soup'], here: true }], note: 'An old version of the shop stored only a word. Now the page expects JSON.' },
        { panel: 'Console', page: TEA_PAGE, rows: [{ text: 'Visit number 102', at: 'practice.html:12' }, { text: 'Uncaught SyntaxError: Unexpected token \'s\', "soup" is not valid JSON', tone: 'error', at: 'practice.html:17' }], note: 'After F5 the script stops in line 17, at `JSON.parse`. The message even shows the stored text: "soup". The code is the same as before. Only the data is different.' },
        { panel: 'Application', page: TEA_PAGE, columns: KEY_VALUE, rows: [{ text: ['visits', '102'] }], note: 'You delete the row `basket`.' },
        { panel: 'Console', page: TEA_PAGE, rows: [{ text: 'Visit number 103', at: 'practice.html:12' }, { text: 'In the basket: []', at: 'practice.html:19', tone: 'good' }], note: 'After F5 all is well again. Now you have the proof: it was the stored value. In the end the code must cope with it, because you cannot tidy up at every visitor\'s home.' },
      ],
    },
    {
      kind: 'steps',
      heading: 'Test like a new visitor',
      steps: [
        { title: 'Empty everything of one site', detail: 'In the Application panel, click **Storage** in the upper part of the list, below the heading Application. Under "Clear site data" you choose what goes. Then click **Clear selected** (older versions: **Clear site data**). You are signed out after that.' },
        { title: 'Or use a private window', detail: 'Ctrl+Shift+N (Mac: Cmd+Shift+N) opens a [[private window]]. It starts with nothing stored, and your normal windows keep their data.' },
        { title: 'Compare', detail: 'Is the fault gone there? Then it comes from stored data, or from an extension. Is it still there? Then search in the code.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Cookies are keys',
      body: 'Whoever has your sign-in cookie can be you, without a password. So never send anybody a picture of your cookies, and do not read out their values.\n\nAnd test with care: deleting data on a real site can empty your basket, or sign you out. Nothing in this panel can be undone.',
    },
    {
      kind: 'steps',
      heading: 'Try it in your own browser',
      steps: [
        { title: 'Visit the tea shop', detail: 'Save the page above as `practice.html` and open it with the Console open. Press F5 three times (Mac: Cmd+R). The number of visits goes up.' },
        { title: 'Cheat', detail: 'Open **Application**, then **Local storage**, then the row below it. Change `visits` to `99`. Press F5 and look at the Console.' },
        { title: 'Fill the basket', detail: 'Add the key `basket` with the value `["green tea", "mint"]`. Press F5. The list is there.' },
        { title: 'Break it, and repair it', detail: 'Change the basket to `soup` and press F5. Read the red message. Then delete that row, and load the page again.' },
        { title: 'Compare the two storages', detail: 'Look into **Session storage**: there is `step`. Copy the address of the page into a new tab. `visits` goes on counting, for the local storage is shared.' },
        { title: 'Make a cookie', detail: 'Pages from your disk cannot keep cookies. So open `https://example.com`, and type `document.cookie = "theme=dark; max-age=60"` in its Console. Look at **Cookies**. Wait a minute, and click the round arrow: it is gone.' },
      ],
    },
    {
      kind: 'summary',
      points: [
        'The Application panel shows local storage, session storage and cookies of the page in front of you.',
        'Double-click a value to change it, and press F5 so that the page reads it again.',
        'For cookies, check the lifetime and the ticks for HttpOnly and Secure.',
        'A fault that only one person has often comes from old stored data. Test with an empty storage.',
        'Never show anybody the values of your cookies.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Changing a stored value, and wondering why the page looks the same.', why: 'Most pages read their storage once, when they load.', fix: 'Press F5 after the change.' },
    { mistake: 'Looking for a value under the wrong site.', why: 'Each origin has its own storage. `http://localhost:3000` and `http://localhost:5000` are two different ones.', fix: 'Compare the site in the list with the address bar, letter by letter.' },
    { mistake: 'Deleting your own stored data, and calling the fault repaired.', why: 'The next visitor with old data has the same fault.', fix: 'Use it as proof. Then change the code, so that it copes with old values.' },
    { mistake: 'Testing only in your own browser, which has been full of data for months.', why: 'You never see what a new visitor sees.', fix: 'Open the page in a private window as well.' },
  ],
  realWorld: [
    '"Please delete your cookies" is a classic answer of support teams. Now you know why it helps so often.',
    'Developers of games and shops put values into the storage by hand, to test a full basket or level 50 within seconds.',
    'The banner that asks you about cookies stores your answer too: as a cookie, or in the local storage. Delete it, and the banner is back.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'read-the-tables',
      title: 'Warm-up: Read the Tables',
      brief: 'The two tables of the Application panel as lists. Write three functions that answer questions about them.',
      difficulty: 2,
      xp: 80,
      hints: [
        'Job 1: go through the rows. When `row.key === key`, give back `row.value`. After the loop comes `return null;`.',
        'Job 2: a script sees a cookie only when `cookie.httpOnly === false`. Push its name into the list.',
        'Job 3: push the name when `cookie.expires === "Session"`.',
      ],
      starterCode: 'const local = [\n  { key: "theme", value: "dark" },\n  { key: "visits", value: "12" },\n];\nconst cookies = [\n  { name: "sid", httpOnly: true, expires: "Session" },\n  { name: "theme", httpOnly: false, expires: "2031-05-01" },\n  { name: "cart", httpOnly: false, expires: "Session" },\n];\n\n// 1. Like getItem: give back the value of this key, or null if there is none.\nfunction valueOf(rows, key) {\n  // your loop here\n  return null;\n}\n\n// 2. Give back the names of the cookies that the scripts of the page can see.\nfunction seenByScripts(list) {\n  const names = [];\n  // your loop here\n  return names;\n}\n\n// 3. Give back the names of the cookies that go away when the browser closes.\nfunction goneAfterClosing(list) {\n  const names = [];\n  // your loop here\n  return names;\n}\n\nconsole.log("visits:", valueOf(local, "visits"));\nconsole.log("seen:", seenByScripts(cookies));\nconsole.log("gone:", goneAfterClosing(cookies));\n',
      tests: [
        givesBack('value', 'valueOf(local, "visits")', '12', '1. The value of "visits" is "12"'),
        givesBack('value-theme', 'valueOf(local, "theme")', 'dark', '1. The value of "theme" is "dark"'),
        givesBack('value-none', 'valueOf(local, "basket")', null, '1. There is no "basket", so the answer is null'),
        givesBack('seen', 'seenByScripts(cookies)', ['theme', 'cart'], '2. Scripts see theme and cart, but not sid'),
        givesBack('gone', 'goneAfterClosing(cookies)', ['sid', 'cart'], '3. sid and cart go away with the browser'),
      ],
      solution: 'const local = [\n  { key: "theme", value: "dark" },\n  { key: "visits", value: "12" },\n];\nconst cookies = [\n  { name: "sid", httpOnly: true, expires: "Session" },\n  { name: "theme", httpOnly: false, expires: "2031-05-01" },\n  { name: "cart", httpOnly: false, expires: "Session" },\n];\n\nfunction valueOf(rows, key) {\n  for (const row of rows) {\n    if (row.key === key) {\n      return row.value;\n    }\n  }\n  return null;\n}\n\nfunction seenByScripts(list) {\n  const names = [];\n  for (const cookie of list) {\n    if (cookie.httpOnly === false) {\n      names.push(cookie.name);\n    }\n  }\n  return names;\n}\n\nfunction goneAfterClosing(list) {\n  const names = [];\n  for (const cookie of list) {\n    if (cookie.expires === "Session") {\n      names.push(cookie.name);\n    }\n  }\n  return names;\n}\n\nconsole.log("visits:", valueOf(local, "visits"));\nconsole.log("seen:", seenByScripts(cookies));\nconsole.log("gone:", goneAfterClosing(cookies));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'debug',
      id: 'points-that-explode',
      title: 'The Points That Explode',
      brief: 'A reading app counts points, and the numbers get absurd. Look at what is stored, and repair the function.',
      difficulty: 2,
      xp: 120,
      ticket: {
        title: 'I have 5111 points after one day',
        reporter: 'Mila, reader',
        severity: 'medium',
        body: 'I get one point for each page. I had 5 points and read three more pages. Now the app says 5111.\n\nMy brother opened the app for the first time. He read one page, and it says "null1".',
      },
      evidence: [
        { label: 'Application, Local storage, Mila', content: 'Key       Value\npoints    5111' },
        { label: 'Application, Local storage, her brother', content: 'Key       Value\npoints    null1' },
        { label: 'Console, asked before the next page', content: '> localStorage.getItem("points")\n<· \'5111\'' },
      ],
      buggyCode: '// saved is what localStorage.getItem("points") gave back:\n// a text such as "5", or null on the first visit.\n// Give back the new number of points: one more than before.\nfunction addPoint(saved) {\n  return saved + "1";\n}\n\nconsole.log(addPoint("5"));\nconsole.log(addPoint(null));\n',
      tests: [
        givesBack('more', 'addPoint("5")', 6, 'With "5" stored, the new number is 6'),
        givesBack('carry', 'addPoint("99")', 100, 'With "99" stored, the new number is 100'),
        givesBack('first', 'addPoint(null)', 1, 'On the first visit nothing is stored, and the new number is 1'),
      ],
      rootCause: 'Web storage keeps only text, and the quotes in the Console showed it: \'5111\'. Text plus text joins. On the first visit there is no text at all, but null, and that was joined too.',
      hints: [
        'Look at the answer in the Console. What do the quotes mean?',
        'Turn the text into a number first: `Number(saved)`. Then add the number 1, without quotes.',
        'For the first visit, ask before that: `if (saved === null) { return 1; }`. Then comes `return Number(saved) + 1;`.',
      ],
      solution: '// saved is what localStorage.getItem("points") gave back:\n// a text such as "5", or null on the first visit.\n// Give back the new number of points: one more than before.\nfunction addPoint(saved) {\n  if (saved === null) {\n    return 1;\n  }\n  return Number(saved) + 1;\n}\n\nconsole.log(addPoint("5"));\nconsole.log(addPoint(null));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'match',
      id: 'where-is-it-kept',
      title: 'Where Do You Look?',
      brief: 'Match each question with the place in DevTools that answers it.',
      difficulty: 2,
      xp: 80,
      hints: ['Cookies have settings, the two storages have only key and value.', 'What a server sends stands in the Network panel.'],
      targets: [
        { id: 'local', label: 'Application, Local storage' },
        { id: 'session', label: 'Application, Session storage' },
        { id: 'cookies', label: 'Application, Cookies' },
        { id: 'clear', label: 'Application, Storage, Clear selected' },
        { id: 'network', label: 'Network, response headers' },
      ],
      cards: [
        { id: 'c1', label: 'The dark theme is still there after a week. Where is it?', targetId: 'local', wrongFeedback: 'The page keeps it for itself, with no end date.' },
        { id: 'c2', label: 'This value is different in every tab.', targetId: 'session', wrongFeedback: 'Which storage belongs to one tab only?' },
        { id: 'c3', label: 'Can scripts see the sign-in pass?', targetId: 'cookies', wrongFeedback: 'You need the column HttpOnly.' },
        { id: 'c4', label: 'I want to see the page like a new visitor.', targetId: 'clear', wrongFeedback: 'Everything of this site has to go, all in one step.' },
        { id: 'c5', label: 'Did the server send a cookie at all?', targetId: 'network', wrongFeedback: 'Look for the header set-cookie in the answer of the server.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'storage-panel-check',
      title: 'What Is Stored Here?',
      brief: 'Read the tables, and decide what they mean for the page.',
      difficulty: 2,
      xp: 90,
      passThreshold: 0.8,
      hints: ['Stored values are always text.', 'Ask: would a new visitor have this value?'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'You change `theme` from light to dark in the table. The page stays light. Why?',
          options: [
            { id: 'a', text: 'The page reads the value only when it loads, so press F5' },
            { id: 'b', text: 'DevTools cannot really change stored values', feedback: 'It can, and the change is stored at once.' },
            { id: 'c', text: 'The value has to be a cookie', feedback: 'Many pages keep a theme in localStorage. That is fine.' },
          ],
          correct: ['a'],
          explanation: 'The value is changed, but nobody told the page. At the next load it reads the new one.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'What is wrong with this stored value?',
          code: 'Key         Value\nsettings    [object Object]',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: 'An object was saved without JSON.stringify, and its content is lost' },
            { id: 'b', text: 'Nothing, DevTools just shows objects like that', feedback: 'DevTools shows the real text. That is all there is.' },
            { id: 'c', text: 'The key is misspelled', feedback: 'The key is fine. Look at the value.' },
          ],
          correct: ['a'],
          explanation: 'Storage keeps only text. Without `JSON.stringify`, an object becomes this useless text.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading',
          prompt: 'What does `document.cookie` give in the Console of this page?',
          code: 'Name     Value    Expires / Max-Age   HttpOnly\nlang     en       2031-05-01\nsid      8c1f     Session             ✓',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: 'lang=en' },
            { id: 'b', text: 'lang=en; sid=8c1f', feedback: '`sid` has a tick at HttpOnly. Scripts cannot see it.' },
            { id: 'c', text: 'sid=8c1f', feedback: 'It is the other way round: the tick hides a cookie from scripts.' },
          ],
          correct: ['a'],
          explanation: 'HttpOnly hides `sid` from scripts. The Application panel still shows it to you.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'One customer sees an empty page. You cannot repeat it. What is the best first question?',
          options: [
            { id: 'a', text: 'Does it also happen in a private window?' },
            { id: 'b', text: 'Can you send me a picture of all your cookies?', feedback: 'Never ask for that. Whoever has the sign-in cookie can act as the customer.' },
            { id: 'c', text: 'Can you buy a new computer?', feedback: 'The computer is most likely fine.' },
          ],
          correct: ['a'],
          explanation: 'A private window starts with nothing stored. If the page works there, old data or an extension is the cause.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'Your own page works perfectly, but every new visitor gets an error about null. What is likely?',
          options: [
            { id: 'a', text: 'The page relies on a stored value that only old visitors have' },
            { id: 'b', text: 'New visitors have slow computers', feedback: 'A slow computer does not turn a value into null.' },
            { id: 'c', text: 'Your cookies were sent to them', feedback: 'Each browser has its own storage. Nothing is shared.' },
          ],
          correct: ['a'],
          explanation: '`getItem` gives null when nothing is stored. Test with an empty storage, and handle the first visit in the code.',
        },
      ],
    },
  ],
  masteryRequires: ['read-the-tables', 'points-that-explode', 'storage-panel-check'],
};

export const devtoolsNetworkLessons: Record<TopicId, Lesson> = {
  'devtools.network': network,
  'devtools.failed-requests': failedRequests,
  'devtools.blocked-requests': blockedRequests,
  'devtools.slow-network': slowNetwork,
  'devtools.storage': storage,
};
