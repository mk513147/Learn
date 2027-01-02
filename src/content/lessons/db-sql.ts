import type { Lesson, TopicId } from '../types';
import { beCheck as dbCheck } from './be-kit';

/**
 * Lessons for: db.relational, db.sql-basics, db.postgres, db.design, db.relationships, db.normalisation.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). Each
 * lesson only uses ideas from its own topic and its prerequisites; `npm test`
 * checks this, and runs every trace and code lab.
 *
 * Prerequisite chains worth knowing while editing:
 * - db.relational needs only Fundamentals up to arrays. No web topics, so
 *   "server" is a new word there, and there is no throw/try (error handling).
 * - db.postgres and db.design both sit directly on db.sql-basics. Neither can
 *   rely on the other: design may not say "PostgreSQL", and postgres may not
 *   say "primary key" unless it defines it.
 * - The sandbox runs plain JavaScript only, so every lab is a small JavaScript
 *   model of a table: an array of row objects. Refusals are modelled with
 *   return values, because throw is not taught on this path.
 * - The http-methods concept matches the word DELETE, so SQL's DELETE is
 *   defined as a new word (with that concept) where a lesson needs it.
 */

/* ================================================================== */
/* db.relational                                                        */
/* ================================================================== */

const relational: Lesson = {
  estimatedMinutes: 40,
  objectives: [
    { id: 'o1', text: 'Explain why an app keeps its data in a database instead of a plain file.' },
    { id: 'o2', text: 'Name the table, rows, columns and id in a small example.' },
    { id: 'o3', text: 'Link two tables by a matching id instead of copying details.' },
    { id: 'o4', text: 'Find rows in a table modelled as an array of row objects.' },
  ],
  newTerms: [
    { term: 'database', plain: 'A program that stores data safely, lets many programs use it at once, and finds things in it quickly.' },
    { term: 'server', plain: 'A program that keeps running and waits for other programs to ask it for things. It often runs on another computer.', concept: 'client-server' },
    { term: 'relational database', plain: 'A database that keeps data in tables, and links the tables through matching values.' },
    { term: 'table', plain: 'One collection of similar things, such as all the customers. It looks like a spreadsheet with fixed columns.' },
    { term: 'row', plain: 'One record in a table: everything about one customer, or one order.' },
    { term: 'column', plain: 'One named piece of information that every row has, such as name or city. Each column holds one kind of value.' },
    { term: 'id', plain: 'A value that no other row in the table has, usually a number. It lets you point at exactly one row.' },
    { term: 'SQL', plain: 'The language you use to ask a relational database questions and to change its data. You will learn it next.', concept: 'sql' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A database is like a well-kept filing cabinet',
      intro: 'Picture an office filing cabinet. Every drawer holds one kind of card, and every card has the same printed boxes. A relational database works the same way.',
      pairs: [
        { icon: '🗄️', everyday: 'The whole filing cabinet', idea: 'The [[database]]' },
        { icon: '📁', everyday: 'A drawer labelled "Customers"', idea: 'A [[table]]: one kind of thing' },
        { icon: '📇', everyday: 'One card in the drawer', idea: 'A [[row]]: one customer' },
        { icon: '🏷️', everyday: 'The printed boxes on every card: Name, City', idea: 'The [[column|columns]]' },
        { icon: '🔢', everyday: 'The number in the corner of each card', idea: 'The [[id]]: no two cards share it' },
        { icon: '🔗', everyday: 'An order card that says "customer 2"', idea: 'Linking tables by a matching value' },
      ],
      limits: 'A clerk can write anything in a box, and only one person can use a drawer at a time. A database can refuse bad values, and many programs can use it at the same moment.',
    },
    {
      kind: 'text',
      heading: 'Why not just a file?',
      body: 'For a small program, saving data to a file works. Real apps soon hit four problems:\n\n- **Two writers at once.** Two programs save at the same moment, and one change wipes out the other.\n- **Crashes.** The power fails halfway through saving. Now the file is half old, half new.\n- **Searching.** To find one customer among millions, the program must read the whole file.\n- **Bad data.** Nothing stops a program saving an age of "banana".\n\nA [[database]] is a program built to solve these problems. Your app asks it to store data and to find data. The database keeps the data safe, correct and quick to search.',
    },
    {
      kind: 'text',
      heading: 'The database is its own program',
      body: 'A database usually runs as a [[server]]. It keeps running all the time, often on its own computer. Your app does not open the data files itself. It sends the database a question, and the database sends back an answer.\n\nBecause one program guards the data, many apps can use it at once without tripping over each other.',
    },
    {
      kind: 'text',
      heading: 'Tables, rows and columns',
      body: 'A [[relational database]] keeps data in [[table|tables]]. A table is like one sheet of a spreadsheet, with fixed columns.\n\n- Every row of a table has the same [[column|columns]]. Each column has a name and holds one kind of value. In a number column, every value must be a number.\n- Each [[row]] is one record, such as one customer.\n- Each row has an [[id]]. No other row in that table has the same id, so the id points at exactly one row.',
    },
    {
      kind: 'code',
      heading: 'Two small tables',
      language: 'text',
      code: 'customers\nid | name  | city\n---+-------+---------\n 1 | Ada   | London\n 2 | Grace | New York\n 3 | Ada   | Leeds\n\norders\nid | customer_id | item     | total\n---+-------------+----------+------\n10 | 2           | Keyboard | 45\n11 | 1           | Mouse    | 20\n12 | 2           | Monitor  | 180',
      caption: 'The line under the column names is only there to make the picture readable. Look at order 12. Its customer_id is 2, and customer 2 is Grace. The orders table does not copy her name or city. It stores her id.',
    },
    {
      kind: 'text',
      heading: 'Linking tables with ids',
      body: 'The word "relational" comes from this: tables relate to each other through matching values. The customer_id column in orders holds ids from the customers table.\n\nWhy not copy Grace\'s name and city into every order? Because then the same fact lives in many places. When Grace moves, you must find and change every copy. Miss one, and your data disagrees with itself.\n\nWith ids, her city is written once. Change one row, and every order sees the new city.\n\nIds also tell apart things that look the same. There are two customers called Ada. Their names match, but their ids, 1 and 3, never do.',
    },
    {
      kind: 'code',
      heading: 'The copying way, and the linked way',
      language: 'js',
      code: '// Copying: Grace\'s details are written twice.\nconst copiedOrders = [\n  { id: 10, item: "Keyboard", customer: { name: "Grace", city: "New York" } },\n  { id: 12, item: "Monitor", customer: { name: "Grace", city: "New York" } },\n];\n\n// Linked: two tables, each an array of row objects.\nconst customers = [\n  { id: 1, name: "Ada", city: "London" },\n  { id: 2, name: "Grace", city: "New York" },\n];\nconst orders = [\n  { id: 10, customer_id: 2, item: "Keyboard" },\n  { id: 12, customer_id: 2, item: "Monitor" },\n];',
      caption: 'In these lessons, a table is modelled as an array of objects. Each object is one row, and each property is one column. A real database stores tables in its own way, but the idea is the same.',
    },
    {
      kind: 'text',
      heading: 'Finding rows',
      body: 'To follow a link, you look up the row with the matching id. You could write a loop that looks at each row and stops at the right one. You know every part of that loop already.\n\nArrays have a method that does the same work: `find`. It calls your small function for each item, just as `filter` does. But it gives back only the **first** item where your function returns `true`. If no item matches, it gives back `undefined`.',
    },
    {
      kind: 'code',
      heading: 'The long way, then find',
      language: 'js',
      code: `const customers = [
  { id: 1, name: "Ada" },
  { id: 2, name: "Grace" },
];

// The long way: a loop that stops at the right row.
function findCustomer(id) {
  for (const c of customers) {
    if (c.id === id) {
      return c;
    }
  }
}
console.log(findCustomer(2));   // { id: 2, name: "Grace" }

// The short way: find does that loop for you.
const grace = customers.find((c) => c.id === 2);
console.log(grace);             // { id: 2, name: "Grace" }
console.log(grace.name);        // Grace

// No customer has id 99.
console.log(customers.find((c) => c.id === 99));   // undefined`,
      caption: 'Read `(c) => c.id === 2` as a question about one row: "is your id 2?". `find` asks each row in turn, and stops at the first yes.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'One row, or a list of rows?',
      body: 'Use `find` when you expect one row, such as the customer with id 2. You get the row itself.\n\nUse `filter` when there may be several, such as all orders of customer 2. You always get an array, even when it holds one row or none.',
    },
    {
      kind: 'trace',
      heading: 'Who placed order 12?',
      intro: 'Watch the program follow the link from an order to its customer, then back to all her orders.',
      code: 'const customers = [\n  { id: 1, name: "Ada" },\n  { id: 2, name: "Grace" },\n];\nconst orders = [\n  { id: 10, customer_id: 2, item: "Keyboard" },\n  { id: 11, customer_id: 1, item: "Mouse" },\n  { id: 12, customer_id: 2, item: "Monitor" },\n];\nconst order = orders[2];\nconst owner = customers.find((c) => c.id === order.customer_id);\nconsole.log(owner.name);\nconst hers = orders.filter((o) => o.customer_id === owner.id);\nconsole.log(hers.length);',
      steps: [
        { line: 1, say: 'The customers table: an array with one object per row.', vars: { customers: '[ Ada (id 1), Grace (id 2) ]' } },
        { line: 5, say: 'The orders table. Each order stores a customer_id, not a name.', vars: { customers: '[ Ada (id 1), Grace (id 2) ]', orders: '[ order 10, order 11, order 12 ]' } },
        { line: 10, say: 'Take the order at index 2. That is order 12, with customer_id 2.', vars: { customers: '[ Ada (id 1), Grace (id 2) ]', orders: '[ order 10, order 11, order 12 ]', order: '{ id: 12, customer_id: 2, item: "Monitor" }' } },
        { line: 11, say: '`find` checks each customer. Ada has id 1, not 2. Grace has id 2, so `find` stops and gives back Grace.', vars: { customers: '[ Ada (id 1), Grace (id 2) ]', orders: '[ order 10, order 11, order 12 ]', order: '{ id: 12, customer_id: 2, item: "Monitor" }', owner: '{ id: 2, name: "Grace" }' } },
        { line: 12, say: 'Print the owner\'s name.', vars: { customers: '[ Ada (id 1), Grace (id 2) ]', orders: '[ order 10, order 11, order 12 ]', order: '{ id: 12, customer_id: 2, item: "Monitor" }', owner: '{ id: 2, name: "Grace" }' }, out: 'Grace' },
        { line: 13, say: 'Now go the other way. `filter` keeps every order whose customer_id is 2: orders 10 and 12.', vars: { customers: '[ Ada (id 1), Grace (id 2) ]', orders: '[ order 10, order 11, order 12 ]', order: '{ id: 12, customer_id: 2, item: "Monitor" }', owner: '{ id: 2, name: "Grace" }', hers: '[ order 10, order 12 ]' } },
        { line: 14, say: 'Grace has placed two orders.', vars: { customers: '[ Ada (id 1), Grace (id 2) ]', orders: '[ order 10, order 11, order 12 ]', order: '{ id: 12, customer_id: 2, item: "Monitor" }', owner: '{ id: 2, name: "Grace" }', hers: '[ order 10, order 12 ]' }, out: '2' },
      ],
    },
    {
      kind: 'text',
      heading: 'Talking to a real database',
      body: 'A real database does this finding for you, and much faster. You describe what you want in [[SQL]], a language made for tables. For example: "give me the orders whose customer_id is 2". You will learn it in the next lesson.\n\nNot every database uses tables. Some store whole documents, and some store simple name and value pairs. Relational databases are a very common choice for an app\'s main data, and they are what this module teaches.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Point at rows by id, never by name',
      body: 'Names are not unique: two customers can both be called Ada. Names also change. Always link to a row by its id, which belongs to exactly one row and never changes.',
    },
    {
      kind: 'summary',
      points: [
        'A database is a program that keeps data safe, correct and quick to find, even when many programs use it at once.',
        'A relational database keeps data in tables. Each row is one record, and each column is one named piece of information.',
        'Every row has an id that no other row in its table has.',
        'Tables link to each other by storing ids, such as customer_id, instead of copying details.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Copying a customer\'s name and city into every order.', why: 'The same fact is now stored many times. When it changes, some copies get missed and the data disagrees with itself.', fix: 'Store the details once in the customers table. Orders store only the customer\'s id.' },
    { mistake: 'Linking an order to a customer by name.', why: 'Two customers can share a name, and names change.', fix: 'Link by id. Each id belongs to exactly one row.' },
    { mistake: 'Letting several programs write to one shared file.', why: 'Saves at the same moment can wipe each other out, and a crash halfway leaves a broken file.', fix: 'Use a database. It is built to handle many writers and crashes safely.' },
  ],
  realWorld: [
    'An online shop keeps tables such as customers, products and orders. An order row stores the ids of its customer and products.',
    'Banks keep accounts in tables, so every program sees the same balance.',
    'Many phone apps keep their data in a small relational database inside the app.',
  ],
  activities: [
    {
      kind: 'match',
      id: 'relational-words',
      title: 'Spreadsheet Words, Database Words',
      brief: 'You already know spreadsheets. Drop each spreadsheet idea onto the database word it matches.',
      difficulty: 1,
      xp: 80,
      hints: [
        'A whole workbook holds many sheets. A database holds many tables.',
        'Lines go across the sheet. Named slots go down it.',
        'The id is the value that is never shared, even when two names match.',
      ],
      targets: [
        { id: 'database', label: 'Database', detail: 'Holds all the tables' },
        { id: 'table', label: 'Table', detail: 'One kind of thing' },
        { id: 'row', label: 'Row', detail: 'One record' },
        { id: 'column', label: 'Column', detail: 'One named piece of information' },
        { id: 'id', label: 'Id', detail: 'Never shared by two rows' },
        { id: 'link', label: 'Link by id', detail: 'Tables relate through matching values' },
      ],
      cards: [
        { id: 'c1', label: 'The whole workbook, with all its sheets', targetId: 'database', wrongFeedback: 'This holds everything else: every sheet, so every table.' },
        { id: 'c2', label: 'The sheet called Customers', targetId: 'table', wrongFeedback: 'One sheet holds one kind of thing.' },
        { id: 'c3', label: 'The sheet called Orders', targetId: 'table', wrongFeedback: 'Orders are another kind of thing, so they get their own sheet.' },
        { id: 'c4', label: 'One line of the sheet: everything about one customer', targetId: 'row', wrongFeedback: 'A line across the sheet is one record.' },
        { id: 'c5', label: 'A named slot that every line fills in, such as City', targetId: 'column', wrongFeedback: 'Every record has this slot, so it runs down the whole sheet.' },
        { id: 'c6', label: 'The number that tells two customers called Ada apart', targetId: 'id', wrongFeedback: 'Names can match. This value never does.' },
        { id: 'c7', label: 'An order line that says "customer 2" instead of copying Grace\'s details', targetId: 'link', wrongFeedback: 'The order points at a customer through a matching value.' },
      ],
    },
    {
      kind: 'code',
      id: 'first-lookups',
      title: 'Your First Lookups',
      brief: 'Ask a small table four questions. Each answer is one line of code. The table is a model: an array with one object per row.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: you want one row, so use `find`. `const alan = members.find((m) => m.id === 2);`.',
        'Job 2: `alan` is a row, so a dot reads one of its columns: `const alanCity = alan.city;`.',
        'Job 3: you want several rows, so use `filter`. `const fromLeeds = members.filter((m) => m.city === "Leeds");`.',
        'Job 4: read the member_id of the loan, then look for the member with that id. `const borrower = members.find((m) => m.id === loan.member_id);`.',
      ],
      starterCode: `const members = [
  { id: 1, name: "Ada", city: "Leeds" },
  { id: 2, name: "Alan", city: "York" },
  { id: 3, name: "Grace", city: "Leeds" },
];
const loan = { id: 70, member_id: 3, book: "Dune" };

// 1. Make a const called alan: the row of members whose id is 2.

// 2. Make a const called alanCity: the city in that row.

// 3. Make a const called fromLeeds: an array with every member from Leeds.

// 4. Who borrowed Dune? Make a const called borrower: the row of members
//    that the loan points at. Use loan.member_id.

`,
      tests: [
        dbCheck('t1', 'alan is the row with id 2', 'must(typeof alan !== "undefined", "There is no alan yet."); must(!Array.isArray(alan), "alan is an array. find gives back the row itself."); same("alan", alan, { id: 2, name: "Alan", city: "York" });'),
        dbCheck('t2', 'alanCity is "York"', 'must(typeof alanCity !== "undefined", "There is no alanCity yet."); same("alanCity", alanCity, "York");'),
        dbCheck('t3', 'fromLeeds holds Ada and Grace', 'must(typeof fromLeeds !== "undefined", "There is no fromLeeds yet."); must(Array.isArray(fromLeeds), "fromLeeds is " + show(fromLeeds) + ". It should be an array. filter gives you one."); same("The list of names in fromLeeds", fromLeeds.map((m) => m.name), ["Ada", "Grace"]);'),
        dbCheck('t4', 'borrower is the member the loan points at: Grace', 'must(typeof borrower !== "undefined", "There is no borrower yet."); must(!Array.isArray(borrower), "borrower is an array. find gives back the row itself."); same("borrower", borrower, { id: 3, name: "Grace", city: "Leeds" });'),
      ],
      solution: `const members = [
  { id: 1, name: "Ada", city: "Leeds" },
  { id: 2, name: "Alan", city: "York" },
  { id: 3, name: "Grace", city: "Leeds" },
];
const loan = { id: 70, member_id: 3, book: "Dune" };

const alan = members.find((m) => m.id === 2);
const alanCity = alan.city;
const fromLeeds = members.filter((m) => m.city === "Leeds");
const borrower = members.find((m) => m.id === loan.member_id);
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'relational-lab',
      title: 'Follow the Links',
      brief: 'Two tables are modelled as arrays of row objects. Write three functions that find rows by id and follow the link from customers to their orders.',
      difficulty: 2,
      xp: 120,
      hints: [
        'findById: `rows.find((row) => row.id === id)` gives back the matching row, or undefined.',
        'ordersFor: `filter` keeps the orders whose customer_id equals customerId.',
        'totalSpent: first get the orders with `ordersFor(customerId)`. Then add up their totals, in a loop that starts from 0 or with `reduce`.',
        'With `reduce`, the whole body is `return ordersFor(customerId).reduce((sum, o) => sum + o.total, 0);`.',
      ],
      starterCode: '// A small model of two tables. Each table is an array of row objects.\nconst customers = [\n  { id: 1, name: "Ada", city: "London" },\n  { id: 2, name: "Grace", city: "New York" },\n  { id: 3, name: "Ada", city: "Leeds" },\n];\nconst orders = [\n  { id: 10, customer_id: 2, item: "Keyboard", total: 45 },\n  { id: 11, customer_id: 1, item: "Mouse", total: 20 },\n  { id: 12, customer_id: 2, item: "Monitor", total: 180 },\n];\n\n// 1. findById(rows, id): give back the row whose id is id.\n//    Give back undefined if no row has that id.\n//    It must work for any table, not just customers.\nfunction findById(rows, id) {\n  // your code here\n}\n\n// 2. ordersFor(customerId): a NEW array with every order\n//    whose customer_id is customerId. Do not change orders.\nfunction ordersFor(customerId) {\n  // your code here\n}\n\n// 3. totalSpent(customerId): the totals of that customer\'s\n//    orders, added up. A customer with no orders has spent 0.\nfunction totalSpent(customerId) {\n  // your code here\n}\n\nconsole.log(findById(customers, 3)); // the Ada who lives in Leeds\nconsole.log(ordersFor(2));           // orders 10 and 12\nconsole.log(totalSpent(2));          // should print 225\n',
      tests: [
        dbCheck('t1', 'findById(customers, 3) finds the Ada who lives in Leeds', 'gave("findById(customers, 3)", findById(customers, 3), { id: 3, name: "Ada", city: "Leeds" });'),
        dbCheck('t2', 'findById works on the orders table too: order 11 is the mouse', 'gave("findById(orders, 11)", findById(orders, 11), { id: 11, customer_id: 1, item: "Mouse", total: 20 });'),
        dbCheck('t3', 'findById gives back undefined for an id nobody has', 'gave("findById(customers, 99)", findById(customers, 99), undefined);'),
        dbCheck('t4', 'ordersFor(2) gives orders 10 and 12, in that order', 'const got = ordersFor(2); must(Array.isArray(got), "ordersFor(2) gave back " + show(got) + ". It should be an array."); same("The list of order ids", got.map((o) => o.id), [10, 12]);'),
        dbCheck('t5', 'ordersFor(3) gives an empty array: the Leeds Ada has no orders', 'gave("ordersFor(3)", ordersFor(3), []);'),
        dbCheck('t6', 'totalSpent adds up the right orders: 225 for Grace, 20 for customer 1, 0 for customer 3', 'gave("totalSpent(2)", totalSpent(2), 225); gave("totalSpent(1)", totalSpent(1), 20); gave("totalSpent(3)", totalSpent(3), 0);'),
        dbCheck('t7', 'The orders table still has all 3 rows', 'same("The number of orders", orders.length, 3);'),
      ],
      solution: '// A small model of two tables. Each table is an array of row objects.\nconst customers = [\n  { id: 1, name: "Ada", city: "London" },\n  { id: 2, name: "Grace", city: "New York" },\n  { id: 3, name: "Ada", city: "Leeds" },\n];\nconst orders = [\n  { id: 10, customer_id: 2, item: "Keyboard", total: 45 },\n  { id: 11, customer_id: 1, item: "Mouse", total: 20 },\n  { id: 12, customer_id: 2, item: "Monitor", total: 180 },\n];\n\nfunction findById(rows, id) {\n  return rows.find((row) => row.id === id);\n}\n\nfunction ordersFor(customerId) {\n  return orders.filter((o) => o.customer_id === customerId);\n}\n\nfunction totalSpent(customerId) {\n  return ordersFor(customerId).reduce((sum, o) => sum + o.total, 0);\n}\n\nconsole.log(findById(customers, 3));\nconsole.log(ordersFor(2));\nconsole.log(totalSpent(2));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'relational-check',
      title: 'Tables and Links',
      brief: 'Decide how data should be kept, and predict what lookups find.',
      difficulty: 2,
      xp: 100,
      passThreshold: 0.8,
      hints: ['A fact should be written in one place only.', '`find` gives back the first match, or undefined.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'Two programs save changes to the same file at the same moment. What can go wrong?',
          options: [
            { id: 'a', text: 'One program\'s change can wipe out the other\'s.' },
            { id: 'b', text: 'Nothing. The computer merges both changes.', feedback: 'A plain file has no way to merge changes. The last save simply wins.' },
            { id: 'c', text: 'The file becomes faster to search.', feedback: 'Saving twice does not help searching. The program still reads the whole file.' },
          ],
          correct: ['a'],
          explanation: 'A plain file has no rules for two writers. A database is built to let many programs change data safely at once.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'Every order row stores a copy of the customer\'s city. Grace moves to Boston, and her city is changed in one order only. What is the problem?',
          options: [
            { id: 'a', text: 'Her other orders still say New York, so the data disagrees with itself.' },
            { id: 'b', text: 'There is no problem: one order now has the right city.', feedback: 'The other copies are now wrong. Which city is true?' },
            { id: 'c', text: 'The database deletes the old orders.', feedback: 'Nothing is deleted. The old copies just stay wrong.' },
          ],
          correct: ['a'],
          explanation: 'A fact copied into many rows must be changed everywhere. Storing it once, in the customers table, avoids the problem.',
        },
        {
          id: 'q3', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'const users = [\n  { id: 1, name: "Ada" },\n  { id: 2, name: "Alan" },\n];\nconst order = { id: 7, user_id: 2 };\nconst owner = users.find((u) => u.id === order.user_id);\nconsole.log(owner.name);',
          accept: ['Alan'],
          explanation: 'The order\'s user_id is 2. `find` gives back the user with id 2, who is Alan.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept',
          prompt: 'What is the best way for an order row to say who placed it?',
          options: [
            { id: 'a', text: 'Store the customer\'s id, such as customer_id: 2.' },
            { id: 'b', text: 'Store the customer\'s name.', feedback: 'Names are not unique, and they change.' },
            { id: 'c', text: 'Store a full copy of the customer: name, city and all.', feedback: 'Copies go out of date. The details belong in the customers table, once.' },
          ],
          correct: ['a'],
          explanation: 'An id points at exactly one row. The customer\'s details stay in one place.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept',
          prompt: 'Select ALL the statements about a table that are true.',
          options: [
            { id: 'a', text: 'Every row has the same columns.' },
            { id: 'b', text: 'Each column holds one kind of value, such as numbers.' },
            { id: 'c', text: 'Two rows in one table may share an id.', feedback: 'An id is only useful because no other row in the table has it.' },
            { id: 'd', text: 'One row holds one record, such as one customer.' },
          ],
          correct: ['a', 'b', 'd'],
          explanation: 'A table has fixed columns, each with one kind of value. Each row is one record, with an id of its own.',
        },
        {
          id: 'q6', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'const orders = [\n  { id: 1, customer_id: 5, total: 10 },\n  { id: 2, customer_id: 6, total: 4 },\n  { id: 3, customer_id: 5, total: 7 },\n];\nconst mine = orders.filter((o) => o.customer_id === 5);\nconsole.log(mine.length, mine[1].total);',
          accept: ['2 7', '2, 7'],
          explanation: 'Orders 1 and 3 belong to customer 5, so `mine` has 2 rows. The second one, at index 1, is order 3 with a total of 7.',
        },
      ],
    },
  ],
  masteryRequires: ['relational-lab', 'relational-check'],
};

/* ================================================================== */
/* db.sql-basics                                                        */
/* ================================================================== */

const sqlBasics: Lesson = {
  estimatedMinutes: 65,
  objectives: [
    { id: 'o1', text: 'Predict which rows a SELECT with WHERE, ORDER BY and LIMIT gives back.' },
    { id: 'o2', text: 'Add, change and remove rows with INSERT, UPDATE and DELETE.' },
    { id: 'o3', text: 'Explain why `= NULL` finds nothing, and use IS NULL instead.' },
    { id: 'o4', text: 'Count and add up rows with COUNT, SUM and GROUP BY.' },
  ],
  newTerms: [
    { term: 'SQL', plain: 'The language for asking a relational database questions and changing its data. People say it as "S-Q-L" or "sequel".' },
    { term: 'query', plain: 'A question you ask the database, such as "which books did Le Guin write?". The answer is a set of rows.' },
    { term: 'statement', plain: 'One complete SQL command. It ends with a semicolon.' },
    { term: 'NULL', plain: 'SQL\'s marker for "no value here" or "not known". It is not zero, and it is not empty text.' },
    { term: 'DELETE', plain: 'The SQL command that removes rows from a table.', concept: 'http-methods' },
    { term: 'aggregate function', plain: 'A function that turns many rows into one value, such as COUNT (how many) or SUM (the total).' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'SQL is like asking a very literal librarian',
      intro: 'Imagine a librarian who knows every book on every shelf. They answer exactly the question you ask: nothing more, nothing less. That is how a database treats [[SQL]].',
      pairs: [
        { icon: '📚', everyday: 'The shelves full of books', idea: 'A table full of rows' },
        { icon: '🙋', everyday: 'Asking a precise question', idea: 'Writing a [[query]]' },
        { icon: '🔎', everyday: '"Only books by Le Guin"', idea: 'WHERE author = \'Le Guin\'' },
        { icon: '📅', everyday: '"Newest first, and just two of them"', idea: 'ORDER BY year DESC LIMIT 2' },
        { icon: '📗', everyday: 'Handing in a new book to shelve', idea: 'INSERT adds a row' },
        { icon: '🗑️', everyday: 'Taking a book off the shelf for good', idea: '[[DELETE]] removes rows' },
      ],
      limits: 'A real librarian would ask "which book do you mean?". A database never asks. If you tell it to change every row, it changes every row.',
    },
    {
      kind: 'text',
      heading: 'Say what you want, not how to find it',
      body: 'In JavaScript you write each step: loop, check, collect. In [[SQL]] you only describe the answer you want. The database looks for a fast way to find it.\n\nA few rules of the language:\n\n- Each [[statement]] ends with a semicolon.\n- Words such as SELECT and WHERE are usually written in capitals. That is a habit: SQL ignores the case of these words.\n- Text values go in **single** quotes: \'Le Guin\'. Numbers need no quotes.\n- Text after `--` is a comment, for people only.',
    },
    {
      kind: 'code',
      heading: 'The books table used in this lesson',
      language: 'text',
      code: 'books\nid | title                     | author    | year | price\n---+---------------------------+-----------+------+------\n 1 | The Hobbit                | Tolkien   | 1937 | 9\n 2 | A Wizard of Earthsea      | Le Guin   | 1968 | 8\n 3 | The Dispossessed          | Le Guin   | 1974 | 11\n 4 | Dune                      | Herbert   | 1965 | 12\n 5 | The Left Hand of Darkness | Le Guin   | 1969 | 10\n 6 | Mort                      | Pratchett | 1987 | NULL',
      caption: 'Mort\'s price is NULL: nobody has set it yet.',
    },
    {
      kind: 'code',
      heading: 'The shortest question: show me everything',
      language: 'sql',
      code: 'SELECT *\nFROM books;',
      caption: 'FROM says which table to look in. SELECT says which columns to show, and the star means "all of them". The answer is the whole table above.',
    },
    {
      kind: 'code',
      heading: 'Only some columns',
      language: 'sql',
      code: 'SELECT title, year\nFROM books;\n\n-- title                     | year\n-- The Hobbit                | 1937\n-- A Wizard of Earthsea      | 1968\n-- The Dispossessed          | 1974\n-- Dune                      | 1965\n-- The Left Hand of Darkness | 1969\n-- Mort                      | 1987',
      caption: 'Name the columns you want, with commas between them. You still get every row, but each row is narrower.',
    },
    {
      kind: 'code',
      heading: 'Only some rows',
      language: 'sql',
      code: 'SELECT title, year\nFROM books\nWHERE year < 1966;\n\n-- title      | year\n-- The Hobbit | 1937\n-- Dune       | 1965',
      caption: 'WHERE is a test for each row. Rows that pass are in the answer, and the others are left out. The table itself does not change: SELECT only looks.',
    },
    {
      kind: 'code',
      heading: 'All the parts together',
      language: 'sql',
      code: 'SELECT title, year          -- which columns to show\nFROM books                  -- which table to look in\nWHERE author = \'Le Guin\'    -- which rows to keep\nORDER BY year DESC          -- newest first\nLIMIT 2;                    -- at most two rows',
      caption: 'ORDER BY sorts the answer, and LIMIT cuts it short. The answer is two rows: The Dispossessed (1974) and The Left Hand of Darkness (1969). Always write the parts in this order.',
    },
    {
      kind: 'pipeline',
      heading: 'How the database works through a SELECT',
      intro: 'You write SELECT first, but the database thinks in a different order. Step through it.',
      stages: [
        { name: 'FROM books', detail: 'Start with every row of the table.', view: '1 The Hobbit            Tolkien    1937\n2 A Wizard of Earthsea  Le Guin    1968\n3 The Dispossessed      Le Guin    1974\n4 Dune                  Herbert    1965\n5 The Left Hand of ...  Le Guin    1969\n6 Mort                  Pratchett  1987' },
        { name: 'WHERE author = \'Le Guin\'', detail: 'Keep only the rows where the condition is true. Three rows are left.', view: '2 A Wizard of Earthsea  Le Guin    1968\n3 The Dispossessed      Le Guin    1974\n5 The Left Hand of ...  Le Guin    1969' },
        { name: 'SELECT title, year', detail: 'Keep only the columns you asked for.', view: 'A Wizard of Earthsea       1968\nThe Dispossessed           1974\nThe Left Hand of Darkness  1969' },
        { name: 'ORDER BY year DESC', detail: 'Sort the rows. DESC means biggest first. ASC, the normal order, means smallest first.', view: 'The Dispossessed           1974\nThe Left Hand of Darkness  1969\nA Wizard of Earthsea       1968' },
        { name: 'LIMIT 2', detail: 'Keep only the first two rows. This is the answer.', view: 'The Dispossessed           1974\nThe Left Hand of Darkness  1969' },
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'No ORDER BY, no promised order',
      body: 'Without ORDER BY, the rows can come back in any order. It may look sorted today and change tomorrow. If the order matters, always say ORDER BY.',
    },
    {
      kind: 'text',
      heading: 'Writing conditions',
      body: 'WHERE takes a condition, much like an `if` in JavaScript. The symbols are a little different:\n\n- `=` means "equals". SQL uses one equals sign, not three.\n- `<>` means "not equal". Most databases also accept `!=`.\n- `<`, `>`, `<=` and `>=` work as you expect.\n- AND, OR and NOT join conditions. AND is worked out before OR, so add brackets when you mix them.\n- `author IN (\'Le Guin\', \'Tolkien\')` means "one of these values".\n- `title LIKE \'The %\'` matches a pattern. `%` stands for any run of characters, even none. `_` stands for exactly one character.',
    },
    {
      kind: 'code',
      heading: 'Conditions, and the books they find',
      language: 'sql',
      code: 'WHERE author <> \'Le Guin\'\n-- The Hobbit, Dune, Mort\n\nWHERE author = \'Le Guin\' AND year < 1970\n-- A Wizard of Earthsea, The Left Hand of Darkness\n\nWHERE author IN (\'Tolkien\', \'Herbert\')\n-- The Hobbit, Dune\n\nWHERE title LIKE \'D%\'\n-- Dune\n\nWHERE (author = \'Tolkien\' OR author = \'Herbert\') AND year > 1950\n-- Dune',
      caption: 'Each line is only the WHERE part of a query. Look at the last one. Without the brackets, AND would go first, and The Hobbit would be in the answer too.',
    },
    {
      kind: 'trace',
      heading: 'The same question, in JavaScript',
      intro: 'A database does this work for you. Here is a small JavaScript model of `WHERE author = \'Le Guin\' ORDER BY year DESC LIMIT 1`, then picking the title. The model picks the column last, because it still needs the year to sort.',
      code: 'const books = [\n  { title: "Earthsea", author: "Le Guin", year: 1968 },\n  { title: "Dune", author: "Herbert", year: 1965 },\n  { title: "The Dispossessed", author: "Le Guin", year: 1974 },\n];\nconst found = books.filter((b) => b.author === "Le Guin");\nfound.sort((a, b) => b.year - a.year);\nconst top = found.slice(0, 1);\nconst titles = top.map((b) => b.title);\nconsole.log(titles);',
      steps: [
        { line: 1, say: 'The table: an array with one object per row.', vars: { books: '[ Earthsea 1968, Dune 1965, The Dispossessed 1974 ]' } },
        { line: 6, say: 'WHERE: `filter` keeps the rows whose author is Le Guin. Dune is left out.', vars: { books: '[ Earthsea 1968, Dune 1965, The Dispossessed 1974 ]', found: '[ Earthsea 1968, The Dispossessed 1974 ]' } },
        { line: 7, say: 'ORDER BY year DESC: `sort` hands your function two rows at a time, `a` and `b`. An answer above 0 means "b goes first". `b.year - a.year` is above 0 when b is newer, so newer books go first.', vars: { books: '[ Earthsea 1968, Dune 1965, The Dispossessed 1974 ]', found: '[ The Dispossessed 1974, Earthsea 1968 ]' } },
        { line: 8, say: 'LIMIT 1: `slice(0, 1)` copies the items from index 0 up to, but not including, index 1.', vars: { books: '[ Earthsea 1968, Dune 1965, The Dispossessed 1974 ]', found: '[ The Dispossessed 1974, Earthsea 1968 ]', top: '[ The Dispossessed 1974 ]' } },
        { line: 9, say: 'SELECT title: `map` keeps only the title of each row.', vars: { books: '[ Earthsea 1968, Dune 1965, The Dispossessed 1974 ]', found: '[ The Dispossessed 1974, Earthsea 1968 ]', top: '[ The Dispossessed 1974 ]', titles: '[ "The Dispossessed" ]' } },
        { line: 10, say: 'Print the answer: one title.', vars: { books: '[ Earthsea 1968, Dune 1965, The Dispossessed 1974 ]', found: '[ The Dispossessed 1974, Earthsea 1968 ]', top: '[ The Dispossessed 1974 ]', titles: '[ "The Dispossessed" ]' }, out: '[ "The Dispossessed" ]' },
      ],
    },
    {
      kind: 'text',
      heading: 'NULL means "not known"',
      body: 'Mort\'s price is [[NULL]]. NULL is not 0 and not empty text. It means "there is no value here".\n\nThis has a strange effect. Comparing anything with NULL gives "unknown", not true. Even `price = NULL` is unknown. WHERE keeps only rows where the condition is **true**, so `WHERE price = NULL` finds nothing at all.\n\nTo find missing values, write `WHERE price IS NULL`. For the same reason, `WHERE price > 10` skips Mort: nobody knows if his price is over 10.',
    },
    {
      kind: 'code',
      heading: 'Adding, changing and removing rows',
      language: 'sql',
      code: '-- Add a row. id is left out: in this table, the database picks the next id.\nINSERT INTO books (title, author, year, price)\nVALUES (\'Small Gods\', \'Pratchett\', 1992, 9);\n\n-- Change rows: give Mort a price.\nUPDATE books\nSET price = 10\nWHERE id = 6;\n\n-- Remove rows: take The Hobbit away.\nDELETE FROM books\nWHERE id = 1;',
      caption: 'INSERT lists the columns, then the values in the same order. UPDATE and DELETE use WHERE to choose which rows they touch.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'UPDATE or DELETE without WHERE touches every row',
      body: 'Leave out WHERE and the change goes to the whole table. `UPDATE books SET price = 0;` makes every book free. Before you change rows, run a SELECT with the same WHERE. Check that it shows exactly the rows you mean.',
    },
    {
      kind: 'text',
      heading: 'From loop to WHERE: what a change really does',
      body: 'An UPDATE is a loop inside the database. It goes through the rows, asks the WHERE question of each one, and changes the rows that say yes. In JavaScript, `UPDATE books SET price = 10 WHERE id = 6` would look like this:\n\n`for (const b of books) { if (b.id === 6) { b.price = 10; } }`\n\nTake the `if` away, and every book gets the new price. That is what a missing WHERE does.',
    },
    {
      kind: 'text',
      heading: 'Counting and adding up',
      body: 'An [[aggregate function]] turns many rows into one value:\n\n- `COUNT(*)` counts rows.\n- `SUM(price)` adds up a column. `AVG(price)` gives the average.\n- `MIN(year)` and `MAX(year)` give the smallest and the biggest value.\n\nSUM, AVG and COUNT(price) skip NULL values. So for the books above, `AVG(price)` is 50 divided by 5, which is 10. Mort is not counted.\n\nGROUP BY splits the rows into groups first, then gives one answer per group.',
    },
    {
      kind: 'code',
      heading: 'One answer per group',
      language: 'sql',
      code: 'SELECT author, COUNT(*) AS how_many\nFROM books\nGROUP BY author;\n\n-- author    | how_many\n-- Tolkien   | 1\n-- Le Guin   | 3\n-- Herbert   | 1\n-- Pratchett | 1',
      caption: 'Each author becomes one row. AS gives the new column a name. Add ORDER BY if you need the rows in a certain order.',
    },
    {
      kind: 'pipeline',
      heading: 'How GROUP BY makes one row per author',
      intro: 'Follow the query above, with one more column: the newest year of each author.',
      stages: [
        { name: 'FROM books', detail: 'Start with every row. Only the two columns we need are drawn here.', view: 'Tolkien    1937\nLe Guin    1968\nLe Guin    1974\nHerbert    1965\nLe Guin    1969\nPratchett  1987' },
        { name: 'GROUP BY author', detail: 'Put rows with the same author on one pile. There are four piles.', view: 'Tolkien    [1937]\nLe Guin    [1968, 1974, 1969]\nHerbert    [1965]\nPratchett  [1987]' },
        { name: 'SELECT author, COUNT(*), MAX(year)', detail: 'Boil each pile down to one row: how many rows it holds, and its biggest year.', view: 'author    | count | max\nTolkien   | 1     | 1937\nLe Guin   | 3     | 1974\nHerbert   | 1     | 1965\nPratchett | 1     | 1987' },
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'With GROUP BY, what may you SELECT?',
      body: 'Each pile becomes one row. So you can ask for the column you grouped by, or for something worked out from the whole pile, such as `COUNT(*)`.\n\nYou cannot ask for `title` here. Le Guin has three titles, and the database does not know which one you mean. Most databases refuse the query.',
    },
    {
      kind: 'code',
      heading: 'For the exercise: a column name kept in a variable',
      language: 'js',
      code: `const book = { title: "Dune", year: 1965 };

console.log(book.year);      // 1965: a dot, when you know the name

const column = "year";
console.log(book[column]);   // 1965: square brackets read the name from the variable
console.log(book.column);    // undefined: this looks for a property called "column"`,
      caption: 'A query can sort by any column, so the code that sorts cannot know the name in advance. It gets the name as text. `book[column]` means "the property whose name is in column".',
    },
    {
      kind: 'code',
      heading: 'For the exercise: a function inside an object',
      language: 'js',
      code: `// An object can hold a function, just like a number or a text.
const options = { limit: 2, where: (b) => b.year > 1970 };

console.log(options.where({ year: 1974 }));   // true
console.log(options.where({ year: 1965 }));   // false
console.log(options.orderBy);                 // undefined: nobody asked for an order`,
      caption: 'This object describes a query. `where` holds the test for one row. Call it with a dot and round brackets. A part that was left out is `undefined`.',
    },
    {
      kind: 'code',
      heading: 'For the exercise: sort a copy, by any column',
      language: 'js',
      code: `const books = [
  { title: "Mort", year: 1987 },
  { title: "Dune", year: 1965 },
];
const column = "title";

const copy = books.slice();   // slice() with nothing in the brackets copies the whole array
copy.sort((a, b) => {
  if (a[column] < b[column]) {
    return -1;                // below 0: a goes first
  }
  if (a[column] > b[column]) {
    return 1;                 // above 0: b goes first
  }
  return 0;                   // equal: leave them as they are
});

console.log(copy[0].title);    // Dune
console.log(books[0].title);   // Mort: the table itself did not change`,
      caption: 'You cannot subtract texts, so `a.title - b.title` does not work. But `<` and `>` can compare texts as well as numbers: "Dune" < "Mort" is true, because D comes before M.',
    },
    {
      kind: 'summary',
      points: [
        'SELECT columns FROM table WHERE condition ORDER BY column LIMIT n asks a question. Without ORDER BY, the order is not promised.',
        'INSERT adds rows, UPDATE changes them and DELETE removes them. Without WHERE, UPDATE and DELETE touch every row.',
        'Text goes in single quotes. One = means equals, and <> means not equal.',
        'NULL means "not known". Comparing with NULL is never true, so use IS NULL to find it.',
        'COUNT, SUM and AVG boil many rows down to one value. GROUP BY gives one value per group.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Running UPDATE or DELETE without a WHERE.', why: 'The change goes to every row in the table.', fix: 'Write the WHERE first, as a SELECT. Check the rows it finds, then turn it into UPDATE or DELETE.' },
    { mistake: 'Writing WHERE price = NULL.', why: 'Comparing with NULL gives "unknown", never true, so no row is kept.', fix: 'Write WHERE price IS NULL.' },
    { mistake: 'Putting text in double quotes: WHERE author = "Le Guin".', why: 'In SQL, double quotes mean a name, such as a column name. Many databases then look for a column called Le Guin.', fix: 'Put text values in single quotes: \'Le Guin\'.' },
  ],
  realWorld: [
    'A shop\'s search page turns your choices into a query, such as WHERE price < 20 ORDER BY price LIMIT 20.',
    'Every report that says "orders per day" or "total sales" is a GROUP BY with COUNT or SUM behind it.',
    'Careful teams run a SELECT before every UPDATE or DELETE on real data, to see which rows it would touch.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'sql-in-javascript',
      title: 'Be the Database',
      brief: 'Six SQL statements arrive at a small model of a database. For each one, write the line or the loop of JavaScript that does the same.',
      difficulty: 1,
      xp: 60,
      hints: [
        'Job 1: WHERE keeps rows, so use `filter`: `const old = books.filter((b) => b.year < 1966);`.',
        'Job 2: SELECT title keeps one column, so use `map`: `const titles = books.map((b) => b.title);`.',
        'Job 3: filter first, then count with length: `const howMany = books.filter((b) => b.author === "Le Guin").length;`.',
        'Job 4: INSERT adds a row. `books.push({ id: 5, title: "Small Gods", author: "Pratchett", year: 1992, price: 9 });`.',
        'Job 5: loop over the books. Inside, `if (b.id === 4) { b.price = 13; }`.',
        'Job 6: DELETE removes the rows that match, so keep all the others: `books = books.filter((b) => b.id !== 1);`.',
      ],
      starterCode: `let books = [
  { id: 1, title: "The Hobbit", author: "Tolkien", year: 1937, price: 9 },
  { id: 2, title: "A Wizard of Earthsea", author: "Le Guin", year: 1968, price: 8 },
  { id: 3, title: "The Dispossessed", author: "Le Guin", year: 1974, price: 11 },
  { id: 4, title: "Dune", author: "Herbert", year: 1965, price: 12 },
];

// 1. SELECT * FROM books WHERE year < 1966;
//    Keep the answer in a const called old.

// 2. SELECT title FROM books;
//    Keep the answer in a const called titles: an array of texts.

// 3. SELECT COUNT(*) FROM books WHERE author = 'Le Guin';
//    Keep the answer in a const called howMany: a number.

// 4. INSERT INTO books (id, title, author, year, price)
//    VALUES (5, 'Small Gods', 'Pratchett', 1992, 9);

// 5. UPDATE books SET price = 13 WHERE id = 4;

// 6. DELETE FROM books WHERE id = 1;

console.log(books.length);   // 4 at the start, and 4 again at the end: one in, one out
`,
      tests: [
        dbCheck('t1', 'old holds the two books from before 1966', 'must(typeof old !== "undefined", "There is no old yet."); must(Array.isArray(old), "old is " + show(old) + ". It should be an array."); same("The list of titles in old", old.map((b) => b.title), ["The Hobbit", "Dune"]);'),
        dbCheck('t2', 'titles holds the four titles', 'must(typeof titles !== "undefined", "There is no titles yet."); same("titles", titles, ["The Hobbit", "A Wizard of Earthsea", "The Dispossessed", "Dune"]);'),
        dbCheck('t3', 'howMany is 2', 'must(typeof howMany !== "undefined", "There is no howMany yet."); same("howMany", howMany, 2);'),
        dbCheck('t4', 'Small Gods is in the table', 'const b = books.find((x) => x.title === "Small Gods"); must(b !== undefined, "No row has the title Small Gods."); same("The new row", b, { id: 5, title: "Small Gods", author: "Pratchett", year: 1992, price: 9 });'),
        dbCheck('t5', 'Dune costs 13, and no other price changed', 'const b = books.find((x) => x.id === 4); must(b !== undefined, "Dune is gone. An UPDATE removes nothing."); same("The price of Dune", b.price, 13); const c = books.find((x) => x.id === 2); must(c !== undefined, "A Wizard of Earthsea is gone."); same("The price of A Wizard of Earthsea", c.price, 8);'),
        dbCheck('t6', 'The Hobbit is gone, and only The Hobbit', 'must(books.find((x) => x.id === 1) === undefined, "The Hobbit is still in the table."); must([2, 3, 4].every((id) => books.find((x) => x.id === id) !== undefined), "Too many rows are gone. Only the row with id 1 should go.");'),
      ],
      solution: `let books = [
  { id: 1, title: "The Hobbit", author: "Tolkien", year: 1937, price: 9 },
  { id: 2, title: "A Wizard of Earthsea", author: "Le Guin", year: 1968, price: 8 },
  { id: 3, title: "The Dispossessed", author: "Le Guin", year: 1974, price: 11 },
  { id: 4, title: "Dune", author: "Herbert", year: 1965, price: 12 },
];

const old = books.filter((b) => b.year < 1966);
const titles = books.map((b) => b.title);
const howMany = books.filter((b) => b.author === "Le Guin").length;

books.push({ id: 5, title: "Small Gods", author: "Pratchett", year: 1992, price: 9 });

for (const b of books) {
  if (b.id === 4) {
    b.price = 13;
  }
}

books = books.filter((b) => b.id !== 1);

console.log(books.length);
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'sql-select-lab',
      title: 'Build a Tiny SELECT',
      brief: 'Write `select(rows, options)`: a small JavaScript model of WHERE, ORDER BY and LIMIT. It gives back a new array and never changes the table.',
      difficulty: 3,
      xp: 150,
      hints: [
        'Start with a copy: `let result = rows.slice();`. Now you can sort it without changing rows.',
        'WHERE: if `options.where` is there, write `result = result.filter((row) => options.where(row));`.',
        'ORDER BY: if `options.orderBy` is there, put it in a const called column. Then sort result with the comparing function from the lesson: -1 if a comes first, 1 if b comes first, 0 if they are equal.',
        'LIMIT: if `options.limit` is not undefined, write `result = result.slice(0, options.limit);`.',
      ],
      starterCode: 'const books = [\n  { id: 1, title: "The Hobbit", author: "Tolkien", year: 1937, price: 9 },\n  { id: 2, title: "A Wizard of Earthsea", author: "Le Guin", year: 1968, price: 8 },\n  { id: 3, title: "The Dispossessed", author: "Le Guin", year: 1974, price: 11 },\n  { id: 4, title: "Dune", author: "Herbert", year: 1965, price: 12 },\n  { id: 5, title: "The Left Hand of Darkness", author: "Le Guin", year: 1969, price: 10 },\n];\n\n// select(rows, options): a small model of WHERE, ORDER BY and LIMIT.\n// options is an object. Each of its properties may be missing:\n//   where:   a function that gets one row and returns true to keep it\n//   orderBy: a column name, such as "year". Sort smallest first.\n//   limit:   the most rows to give back\n// Give back a NEW array. Never change rows itself.\n// Tip: row[column] reads the property whose name is stored in column.\nfunction select(rows, options) {\n  // 1. Keep the rows that pass options.where (all rows if there is no where).\n  // 2. If there is an orderBy, sort by that column, smallest first.\n  // 3. If there is a limit, keep only that many rows from the start.\n  return rows;\n}\n\nconst leGuin = select(books, { where: (b) => b.author === "Le Guin", orderBy: "year", limit: 2 });\nconsole.log(leGuin.map((b) => b.title)); // should print the 1968 and 1969 books\n',
      tests: [
        dbCheck('t1', 'where keeps only the rows that pass: 3 books by Le Guin', 'const got = select(books, { where: (b) => b.author === "Le Guin" }); must(Array.isArray(got), "select gave back " + show(got) + ". It should be an array."); same("The list of ids", got.map((b) => b.id), [2, 3, 5]);'),
        dbCheck('t2', 'orderBy "year" sorts oldest first: ids 1, 4, 2, 5, 3', 'same("The list of ids", select(books, { orderBy: "year" }).map((b) => b.id), [1, 4, 2, 5, 3]);'),
        dbCheck('t3', 'orderBy works on text too: "title" gives ids 2, 4, 3, 1, 5', 'same("The list of ids", select(books, { orderBy: "title" }).map((b) => b.id), [2, 4, 3, 1, 5]);'),
        dbCheck('t4', 'limit keeps only the first rows: the two cheapest books are 2 and 1', 'same("The list of ids", select(books, { orderBy: "price", limit: 2 }).map((b) => b.id), [2, 1]);'),
        dbCheck('t5', 'All three together: the two oldest Le Guin books are 2 and 5', 'same("The list of ids", select(books, { where: (b) => b.author === "Le Guin", orderBy: "year", limit: 2 }).map((b) => b.id), [2, 5]);'),
        dbCheck('t6', 'With no options, every row comes back in a new array', 'const all = select(books, {}); must(all !== books, "select gave back the table itself, not a copy. Start with rows.slice()."); same("The number of rows", all.length, 5);'),
        dbCheck('t7', 'The books table itself is never changed or re-ordered', 'select(books, { orderBy: "year" }); same("The list of ids in books", books.map((b) => b.id), [1, 2, 3, 4, 5]);'),
      ],
      solution: 'const books = [\n  { id: 1, title: "The Hobbit", author: "Tolkien", year: 1937, price: 9 },\n  { id: 2, title: "A Wizard of Earthsea", author: "Le Guin", year: 1968, price: 8 },\n  { id: 3, title: "The Dispossessed", author: "Le Guin", year: 1974, price: 11 },\n  { id: 4, title: "Dune", author: "Herbert", year: 1965, price: 12 },\n  { id: 5, title: "The Left Hand of Darkness", author: "Le Guin", year: 1969, price: 10 },\n];\n\nfunction select(rows, options) {\n  let result = rows.slice();\n  if (options.where) {\n    result = result.filter((row) => options.where(row));\n  }\n  if (options.orderBy) {\n    const column = options.orderBy;\n    result.sort((a, b) => {\n      if (a[column] < b[column]) {\n        return -1;\n      }\n      if (a[column] > b[column]) {\n        return 1;\n      }\n      return 0;\n    });\n  }\n  if (options.limit !== undefined) {\n    result = result.slice(0, options.limit);\n  }\n  return result;\n}\n\nconst leGuin = select(books, { where: (b) => b.author === "Le Guin", orderBy: "year", limit: 2 });\nconsole.log(leGuin.map((b) => b.title));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'sql-basics-check',
      title: 'Which Rows Come Back?',
      brief: 'Read each piece of SQL and predict what the database does. The books table is the one from the lesson.',
      difficulty: 2,
      xp: 120,
      passThreshold: 0.8,
      hints: ['Work in the database\'s order: FROM, WHERE, SELECT, ORDER BY, LIMIT.', 'Comparing with NULL is never true.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'Which title does this query give back?',
          code: 'SELECT title\nFROM books\nWHERE author = \'Le Guin\' AND year > 1965\nORDER BY year\nLIMIT 1;',
          codeLanguage: 'sql',
          options: [
            { id: 'a', text: 'A Wizard of Earthsea (1968)' },
            { id: 'b', text: 'The Dispossessed (1974)', feedback: 'ORDER BY without DESC sorts smallest first, so the oldest book comes first.' },
            { id: 'c', text: 'Dune (1965)', feedback: 'Dune is by Herbert, and 1965 is not greater than 1965.' },
            { id: 'd', text: 'All three Le Guin books', feedback: 'LIMIT 1 keeps only the first row.' },
          ],
          correct: ['a'],
          explanation: 'All three Le Guin books are newer than 1965. Sorted oldest first, they are 1968, 1969 and 1974. LIMIT 1 keeps 1968.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'Mort\'s price is NULL. What does this query give back?',
          code: 'SELECT title FROM books WHERE price = NULL;',
          codeLanguage: 'sql',
          options: [
            { id: 'a', text: 'No rows at all' },
            { id: 'b', text: 'Mort', feedback: 'Comparing with NULL gives "unknown", not true. WHERE only keeps rows where the condition is true.' },
            { id: 'c', text: 'Every book', feedback: 'The condition is never true, so no book is kept.' },
          ],
          correct: ['a'],
          explanation: '`price = NULL` is unknown for every row, even Mort\'s. Use `WHERE price IS NULL` to find Mort.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'Someone meant to make The Hobbit free, but ran this. What happens?',
          code: 'UPDATE books SET price = 0;',
          codeLanguage: 'sql',
          options: [
            { id: 'a', text: 'Every book in the table now costs 0.' },
            { id: 'b', text: 'Only the first book changes.', feedback: 'There is no "first book" rule. Without WHERE, every row is changed.' },
            { id: 'c', text: 'The database asks which book to change.', feedback: 'A database never asks. It does exactly what the statement says.' },
            { id: 'd', text: 'Nothing, because there is no WHERE.', feedback: 'Leaving out WHERE does not stop the change. It widens it to the whole table.' },
          ],
          correct: ['a'],
          explanation: 'Without WHERE, UPDATE changes every row. The safe version is `UPDATE books SET price = 0 WHERE id = 1;`.',
        },
        {
          id: 'q4', type: 'choice', style: 'code-reading',
          prompt: 'Select ALL the titles this query gives back.',
          code: 'SELECT title FROM books WHERE title LIKE \'The %\';',
          codeLanguage: 'sql',
          options: [
            { id: 'a', text: 'The Hobbit' },
            { id: 'b', text: 'The Dispossessed' },
            { id: 'c', text: 'The Left Hand of Darkness' },
            { id: 'd', text: 'A Wizard of Earthsea', feedback: 'This title starts with "A ", not "The ".' },
            { id: 'e', text: 'Dune', feedback: 'The pattern needs "The " at the very start.' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: '\'The %\' means: starts with "The " and then anything at all. Three titles start that way.',
        },
        {
          id: 'q5', type: 'choice', style: 'code-reading',
          prompt: 'Le Guin wrote 3 of the 6 books. The other 3 are by Tolkien, Herbert and Pratchett. How many rows does this give back?',
          code: 'SELECT author, COUNT(*)\nFROM books\nGROUP BY author;',
          codeLanguage: 'sql',
          options: [
            { id: 'a', text: '4: one row per author' },
            { id: 'b', text: '6: one row per book', feedback: 'GROUP BY puts the rows of each author together, so each author becomes one row.' },
            { id: 'c', text: '1: the total count', feedback: 'That is what COUNT(*) gives without GROUP BY.' },
          ],
          correct: ['a'],
          explanation: 'GROUP BY author makes one group per author. Le Guin\'s row shows 3, and the others show 1.',
        },
        {
          id: 'q6', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'const books = [\n  { title: "Dune", price: 12 },\n  { title: "Mort", price: 9 },\n  { title: "Emma", price: 7 },\n];\nconst cheap = books.filter((b) => b.price < 10);\nconsole.log(cheap.length, cheap[0].title);',
          accept: ['2 Mort', '2, Mort'],
          explanation: 'This is a model of WHERE price < 10. Mort and Emma are kept, in the order they were in. The first one is Mort.',
        },
      ],
    },
  ],
  masteryRequires: ['sql-select-lab', 'sql-basics-check'],
};

/* ================================================================== */
/* db.postgres                                                          */
/* ================================================================== */

const postgres: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Explain how an app talks to a PostgreSQL server, and read each part of a connection string.' },
    { id: 'o2', text: 'Use psql to list databases and tables, describe a table, run a query and quit.' },
    { id: 'o3', text: 'Choose a data type for money, moments in time, ids and true/false values.' },
    { id: 'o4', text: 'Explain why an app should connect with its own role, never as the superuser.' },
  ],
  newTerms: [
    { term: 'PostgreSQL', plain: 'A free, open-source relational database. Many people call it Postgres.' },
    { term: 'server', plain: 'A program that keeps running and waits for other programs to connect and ask it things.', concept: 'client-server' },
    { term: 'client', plain: 'A program that connects to a server and asks it things. Your app is a client of the database.', concept: 'client-server' },
    { term: 'port', plain: 'A number that picks which program on a computer you want to talk to. PostgreSQL uses port 5432 unless told otherwise.', concept: 'port' },
    { term: 'connection string', plain: 'One line of text that says where the database is and how to sign in: role, password, computer, port and database name.' },
    { term: 'terminal', plain: 'A window where you type commands for the computer, instead of clicking.', concept: 'terminal' },
    { term: 'psql', plain: 'PostgreSQL\'s own program for the terminal. You type SQL into it and it shows you the answer.' },
    { term: 'data type', plain: 'The kind of value a column holds, such as whole numbers, text or true/false.' },
    { term: 'primary key', plain: 'Marks the column that identifies each row. Every row must have a value there, and no two rows may share it.', concept: 'primary-key' },
    { term: 'JSON', plain: 'A text format for data that looks like JavaScript objects, such as {"name": "Ada"}.', concept: 'json' },
    { term: 'role', plain: 'PostgreSQL\'s word for a user account. Each role has a name, a password and its own set of rights.' },
    { term: 'superuser', plain: 'A role that may do anything at all, including deleting every database on the server.' },
    { term: 'RETURNING', plain: 'A part you add to INSERT or UPDATE, so it sends back values from the rows it just changed.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'PostgreSQL is like a bank with a counter',
      intro: 'At a bank you never walk into the vault. You go to the counter, say who you are, and ask the clerk. Your app talks to PostgreSQL the same way.',
      pairs: [
        { icon: '🏦', everyday: 'The bank, open all day', idea: 'The [[PostgreSQL]] [[server]], always running' },
        { icon: '🔐', everyday: 'The vault at the back', idea: 'The data files on disk. Only the server touches them.' },
        { icon: '🙋', everyday: 'A customer at the counter', idea: 'Your app: a [[client]] of the server' },
        { icon: '🆔', everyday: 'Your name, your PIN and your account', idea: 'The [[connection string]]: role, password and database' },
        { icon: '📜', everyday: 'What each customer is allowed to do', idea: 'Each [[role]] and its rights' },
      ],
      limits: 'A clerk serves one customer at a time. PostgreSQL serves many clients at once. One server can also hold many separate databases, like many vaults in one building.',
    },
    {
      kind: 'text',
      heading: 'A database server',
      body: '[[PostgreSQL]] is a free, open-source relational database. It has been developed for decades, and many companies trust it with their main data.\n\nIt runs as a [[server]]: a program that keeps running and waits. Your app is a [[client]]. It connects to the server, sends SQL, and gets rows back. The server is the only program that reads or writes the data files.\n\nClients usually connect over a network, using the server\'s computer name and port. That works even when both run on the same computer. The server listens on [[port]] 5432 unless it is set up differently.',
    },
    {
      kind: 'sequence',
      heading: 'An app talks to PostgreSQL',
      intro: 'Follow one app as it connects, asks a question, then adds a row.',
      lanes: [
        { id: 'app', label: 'Your app', icon: '🖥️', sub: 'the client' },
        { id: 'pg', label: 'PostgreSQL', icon: '🐘', sub: 'the server, port 5432' },
        { id: 'disk', label: 'Data files', icon: '🗄️', sub: 'on the server\'s disk' },
      ],
      steps: [
        { from: 'app', to: 'pg', label: 'Connect: role notes_app, database notebook', note: 'The app opens a connection to the server\'s computer, on port 5432. It names the role and the database it wants.' },
        { from: 'pg', to: 'app', label: 'Password, please', note: 'The server asks the role for its password.' },
        { from: 'app', to: 'pg', label: 'The password', note: 'The password is checked once, when the connection opens. Many queries can then use the same connection.' },
        { from: 'pg', label: 'Checks the password and the rights', note: 'The password is right, and this role may use the notebook database. The connection is ready.', tone: 'good' },
        { from: 'app', to: 'pg', label: 'SELECT * FROM notes WHERE id = 7;', note: 'The app sends a query as plain SQL text.' },
        { from: 'pg', to: 'disk', label: 'Read the notes table', note: 'Only the server reads the files. The app never touches them.' },
        { from: 'pg', to: 'app', label: '1 row', note: 'The answer comes back as rows and columns.', tone: 'good' },
        { from: 'app', to: 'pg', label: 'INSERT ... RETURNING id;', note: 'The app adds a note. RETURNING asks for the new id in the same answer.' },
        { from: 'pg', to: 'disk', label: 'Write the new row', note: 'The server saves the row safely before it answers.' },
        { from: 'pg', to: 'app', label: 'id = 42', note: 'The app learns the new note\'s id without asking a second time.', tone: 'good' },
      ],
    },
    {
      kind: 'code',
      heading: 'Reading a connection string',
      language: 'text',
      code: 'postgres://notes_app:s3cret@db.example.com:5432/notebook\n\npostgres://      the kind of address (postgresql:// works too)\nnotes_app        the role to sign in as\ns3cret           that role\'s password\ndb.example.com   the computer the server runs on\n5432             the port\nnotebook         the database to use',
      caption: 'Treat a connection string with a password in it like the password itself. Keep it out of code that you share.',
    },
    {
      kind: 'text',
      heading: 'psql: talking to the server yourself',
      body: '[[psql]] is PostgreSQL\'s own client for the [[terminal]]. You start it with a connection string. If the string has no password, psql asks you for one.\n\npsql then shows a prompt such as `notebook=>`. Type SQL, end it with a semicolon and press Enter.\n\nIf you sign in as a superuser, it ends in `#` instead of `>`. That is a sign to be careful.\n\nCommands that start with a backslash belong to psql itself. They are not SQL, and they need no semicolon.',
    },
    {
      kind: 'code',
      heading: 'Starting psql',
      language: 'shell',
      code: 'psql "postgres://notes_app@localhost:5432/notebook"',
      caption: 'localhost means "this same computer". This string has no password, so psql asks for it.',
    },
    {
      kind: 'code',
      heading: 'The psql commands you will use most',
      language: 'text',
      code: '\\l          list every database on this server\n\\c shop     connect to the database called shop\n\\dt         list the tables in this database\n\\d notes    describe one table: its columns and their types\n\\timing     switch timing on or off: how long each query takes\n\\q          quit psql',
      caption: 'A query typed without its semicolon does not run yet. The prompt changes from notebook=> to notebook-> while psql waits for the rest.',
    },
    {
      kind: 'text',
      heading: 'Choosing data types',
      body: 'Every column has a [[data type]]. The type decides which values fit, and the server refuses values that do not. These are the types you will use most:\n\n- **integer**: whole numbers, up to about 2.1 billion either way. **bigint** holds far bigger ones, so it is a safe choice for ids.\n- **numeric**: exact decimal numbers. `numeric(10, 2)` keeps up to 10 digits, 2 of them after the point. Use it for money.\n- **text**: text of any length.\n- **boolean**: true or false.\n- **timestamptz**: an exact moment in time. PostgreSQL shows it in your chosen time zone.\n- **uuid**: a long random-looking id, such as a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11.\n- **jsonb**: a whole [[JSON]] value in one column, stored so it can be searched.',
    },
    {
      kind: 'trace',
      heading: 'Why money needs an exact type',
      intro: 'JavaScript numbers are the same kind of number as PostgreSQL\'s double precision type. Both store most decimals only roughly. Watch what happens to 10 cents plus 20 cents.',
      code: 'const a = 0.1;\nconst b = 0.2;\nconsole.log(a + b);\nconsole.log(a + b === 0.3);\nconst cents = 10 + 20;\nconsole.log(cents);',
      steps: [
        { line: 1, say: '0.1 cannot be stored exactly in this kind of number. The computer keeps the nearest value it can.', vars: { a: '0.1' } },
        { line: 2, say: 'The same is true of 0.2.', vars: { a: '0.1', b: '0.2' } },
        { line: 3, say: 'The two tiny errors add up, and they show.', vars: { a: '0.1', b: '0.2' }, out: '0.30000000000000004' },
        { line: 4, say: 'So the sum is not equal to 0.3. A price check like this would fail.', vars: { a: '0.1', b: '0.2' }, out: 'false' },
        { line: 5, say: 'Whole numbers are stored exactly. Counting in cents avoids the problem.', vars: { a: '0.1', b: '0.2', cents: '30' } },
        { line: 6, say: '30 cents, exactly. The numeric type is exact for decimals too.', vars: { a: '0.1', b: '0.2', cents: '30' }, out: '30' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Never keep money in real or double precision',
      body: 'These types store numbers roughly, so totals drift by tiny amounts. Use numeric for money, such as `numeric(10, 2)`. Or store whole cents in an integer or bigint column.',
    },
    {
      kind: 'code',
      heading: 'Making a small table',
      language: 'sql',
      code: 'CREATE TABLE visits (\n  page       text,\n  visitors   integer,\n  is_public  boolean\n);',
      caption: 'CREATE TABLE makes a new, empty table called visits. Between the brackets, each line names one column and then its type. Commas go between the lines, and there is none after the last one.',
    },
    {
      kind: 'code',
      heading: 'A table with sensible types',
      language: 'sql',
      code: 'CREATE TABLE notes (\n  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  title      text,\n  body       text,\n  pinned     boolean DEFAULT false,\n  created_at timestamptz DEFAULT now()\n);',
      caption: 'The same shape again: a name, then a type. Some lines say a little more after the type. The next list explains those words.',
    },
    {
      kind: 'steps',
      heading: 'The words after the type',
      steps: [
        { title: 'GENERATED ALWAYS AS IDENTITY', detail: 'PostgreSQL fills in this column itself: 1, 2, 3 and so on. You leave it out of your INSERT. Older code uses the type serial for the same job.' },
        { title: 'PRIMARY KEY', detail: 'The [[primary key]]. This column says which row is which, so every row has a value here and no two rows share one.' },
        { title: 'DEFAULT false', detail: 'When an INSERT leaves this column out, it gets the value false.' },
        { title: 'DEFAULT now()', detail: 'now() is the current moment. So each note remembers when it was added, and nobody has to type it.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Getting values back with RETURNING',
      body: 'After an INSERT, the app often needs the new row\'s id. You could ask again with a SELECT. [[RETURNING]] is simpler: it sends back the values in the same answer. It also works with UPDATE.',
    },
    {
      kind: 'code',
      heading: 'One trip instead of two',
      language: 'sql',
      code: 'INSERT INTO notes (title, body)\nVALUES (\'Shopping\', \'Milk and eggs\')\nRETURNING id, created_at;\n\n--  id |          created_at\n-- ----+-------------------------------\n--  42 | 2026-12-23 10:15:02.123456+00',
      caption: 'The server filled in id and created_at by itself, and RETURNING shows what it chose. +00 is the time zone: here, UTC.',
    },
    {
      kind: 'text',
      heading: 'Roles and rights',
      body: 'Everyone who connects signs in as a [[role]]. A new PostgreSQL server comes with a [[superuser]], usually called postgres. The superuser can do anything, such as deleting every database.\n\nYour app should never connect as the superuser. A single bug, or one attacker who gets in through the app, could then wipe out everything.\n\nInstead, give each app its own role with only the rights it needs. Give each app its own database too, so each app\'s tables stay apart from the others.',
    },
    {
      kind: 'code',
      heading: 'A role for one app',
      language: 'sql',
      code: '-- Run once, signed in as an administrator:\nCREATE ROLE notes_app LOGIN PASSWORD \'pick-a-long-random-one\';\nCREATE DATABASE notebook;\n\n-- Then, connected to the notebook database:\nGRANT SELECT, INSERT, UPDATE ON notes TO notes_app;',
      caption: 'LOGIN lets the role sign in. GRANT gives it rights on one table: read, add and change notes. It may not remove notes. It may not drop the table either, which means removing the whole table with everything in it.',
    },
    {
      kind: 'trace',
      heading: 'How the server decides what you may do',
      intro: 'A small model in JavaScript. A role is an object with a list of its rights. The server looks in that list before it does anything.',
      code: 'const notesApp = { name: "notes_app", rights: ["SELECT", "INSERT", "UPDATE"] };\nfunction ask(role, command) {\n  if (role.rights.includes(command)) {\n    return "done";\n  }\n  return "permission denied";\n}\nconsole.log(ask(notesApp, "INSERT"));\nconsole.log(ask(notesApp, "DROP TABLE"));',
      steps: [
        { line: 1, say: 'The role of the app, with the three rights that GRANT gave it.', vars: { notesApp: '{ name: "notes_app", rights: [ 3 rights ] }' } },
        { line: 8, say: 'The app wants to add a row. The server calls `ask` with this role and the command.', vars: { notesApp: '{ name: "notes_app", rights: [ 3 rights ] }' } },
        { line: 3, say: 'Is "INSERT" in the list of rights? Yes.', vars: { notesApp: '{ name: "notes_app", rights: [ 3 rights ] }', command: '"INSERT"' } },
        { line: 4, say: 'So the server does the work.', vars: { notesApp: '{ name: "notes_app", rights: [ 3 rights ] }', command: '"INSERT"' }, out: 'done' },
        { line: 9, say: 'Now a bug in the app tries to drop a whole table.', vars: { notesApp: '{ name: "notes_app", rights: [ 3 rights ] }' } },
        { line: 3, say: 'Is "DROP TABLE" in the list? No, so line 4 is skipped.', vars: { notesApp: '{ name: "notes_app", rights: [ 3 rights ] }', command: '"DROP TABLE"' } },
        { line: 6, say: 'The server refuses, and the table is safe. A superuser would have been allowed to do it.', vars: { notesApp: '{ name: "notes_app", rights: [ 3 rights ] }', command: '"DROP TABLE"' }, out: 'permission denied' },
      ],
    },
    {
      kind: 'summary',
      points: [
        'PostgreSQL is a database server. Apps are clients that connect, usually on port 5432, send SQL and get rows back.',
        'A connection string names the role, password, computer, port and database in one line.',
        'In psql, \\l, \\c, \\dt and \\d look around, \\timing shows how long queries take and \\q quits. SQL needs a semicolon.',
        'Pick exact types: numeric or whole cents for money, timestamptz for moments, bigint identity or uuid for ids.',
        'Give each app its own role with only the rights it needs. Never connect an app as the superuser.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Connecting the app as the postgres superuser.', why: 'Any bug or attacker in the app can then do anything, including deleting every database.', fix: 'Create a role for the app, and GRANT it only the rights it needs on its own tables.' },
    { mistake: 'Storing prices in real or double precision.', why: 'These types store decimals roughly, so 0.1 + 0.2 is not exactly 0.3, and totals drift.', fix: 'Use numeric, such as numeric(10, 2), or store whole cents in an integer column.' },
    { mistake: 'Typing a query in psql and forgetting the semicolon.', why: 'psql waits for the rest of the statement. Nothing runs, and the prompt changes to notebook->.', fix: 'Type the semicolon and press Enter again.' },
  ],
  realWorld: [
    'Many hosting companies offer PostgreSQL as a ready-made service, so teams do not have to run the server themselves.',
    'Developers keep psql open while they work, to try out a query before they put it in the app.',
    'A typical shop app connects as its own role, such as shop_app, which has no right to drop tables.',
  ],
  activities: [
    {
      kind: 'match',
      id: 'psql-commands',
      title: 'Which psql Command?',
      brief: 'Drop each thing you want to do onto the psql command that does it.',
      difficulty: 1,
      xp: 80,
      hints: [
        'l is for list, c is for connect, d is for describe and q is for quit.',
        '\\dt lists tables. \\d with a table name describes that one table.',
      ],
      targets: [
        { id: 'l', label: '\\l', detail: 'List databases' },
        { id: 'c', label: '\\c', detail: 'Connect to a database' },
        { id: 'dt', label: '\\dt', detail: 'List tables' },
        { id: 'd', label: '\\d notes', detail: 'Describe one table' },
        { id: 'timing', label: '\\timing', detail: 'Show how long queries take' },
        { id: 'q', label: '\\q', detail: 'Quit' },
      ],
      cards: [
        { id: 'c1', label: 'See which databases this server holds', targetId: 'l', wrongFeedback: 'You want a list of databases, not of tables.' },
        { id: 'c2', label: 'Switch over to the shop database', targetId: 'c', wrongFeedback: 'Moving to another database means connecting to it.' },
        { id: 'c3', label: 'See which tables the current database has', targetId: 'dt', wrongFeedback: 'You want every table here, listed.' },
        { id: 'c4', label: 'Check the columns and types of the notes table', targetId: 'd', wrongFeedback: 'You want the details of one table.' },
        { id: 'c5', label: 'Find out if a query takes 2 milliseconds or 2 seconds', targetId: 'timing', wrongFeedback: 'This is about measuring how long a query takes.' },
        { id: 'c6', label: 'Leave psql and go back to the terminal', targetId: 'q', wrongFeedback: 'This is about leaving psql.' },
      ],
    },
    {
      kind: 'order',
      id: 'psql-order',
      title: 'A First Look Around',
      brief: 'You have been given access to a new database. Put the steps of a first look around in order.',
      difficulty: 1,
      xp: 70,
      hints: ['You must be connected before you can look at anything.', 'Find the tables first, then look inside one.'],
      items: [
        { id: 'start', label: 'Start psql with the connection string', detail: 'psql "postgres://notes_app@localhost:5432/notebook"' },
        { id: 'password', label: 'Type the password when psql asks for it' },
        { id: 'tables', label: '\\dt to list the tables', detail: 'You see a table called notes' },
        { id: 'describe', label: '\\d notes to see its columns and types' },
        { id: 'query', label: 'SELECT * FROM notes LIMIT 5;', detail: 'Look at a few real rows' },
        { id: 'quit', label: '\\q to quit' },
      ],
      orderingRules: [
        { before: 'start', after: 'password', reason: 'psql asks for the password while it connects.' },
        { before: 'password', after: 'tables', reason: 'Nothing works until the connection is open.' },
        { before: 'tables', after: 'describe', reason: 'You need to know the table\'s name before you can describe it.' },
        { before: 'describe', after: 'query', reason: 'Knowing the columns helps you write the query.' },
        { before: 'query', after: 'quit', reason: 'Quitting ends psql, so it comes last.' },
      ],
    },
    {
      kind: 'code',
      id: 'postgres-model-lab',
      title: 'Play the Database Server',
      brief: 'Write four small parts of a model in JavaScript: an address, a sum of money, a check of rights and an INSERT with RETURNING. The real server follows the same rules.',
      difficulty: 2,
      xp: 90,
      hints: [
        'Job 1: glue the pieces together with `+`. Start with `return "postgres://" + role + "@" + computer`, and go on with ":" , the port, "/" and the database.',
        'Job 2: start a total at 0 and loop over the prices: `total = total + price;`. At the end, `return total / 100;`.',
        'Job 3: a superuser may do everything: `if (role.isSuperuser) { return true; }`. After that, `return role.rights.includes(command);`.',
        'Job 4: make the row with `const row = { id: table.nextId, title: title, pinned: false };`. Push it into table.rows.',
        'Job 4, the rest: `table.nextId = table.nextId + 1;` and then `return row.id;`.',
      ],
      starterCode: `// 1. Build a connection string without a password, such as
//    postgres://notes_app@localhost:5432/notebook
function connectionString(role, computer, port, database) {
  // your code here
}

// 2. Prices are kept in whole cents, such as [1999, 501].
//    Add them up in cents, and only then divide by 100: 25
function totalInEuros(pricesInCents) {
  // your code here
}

// 3. May this role run this command? Give back true or false.
//    A superuser may do anything. Others need the command in role.rights.
function mayRun(role, command) {
  // your code here
}

// 4. INSERT INTO notes (title) VALUES (...) RETURNING id;
//    Add a row { id, title, pinned } to table.rows.
//    The id is table.nextId, and pinned gets its DEFAULT: false.
//    Add 1 to table.nextId, and give back the id of the new row.
function insertNote(table, title) {
  // your code here
}

const app = { name: "notes_app", isSuperuser: false, rights: ["SELECT", "INSERT"] };
const boss = { name: "postgres", isSuperuser: true, rights: [] };
const notes = { nextId: 42, rows: [] };

console.log(connectionString("notes_app", "localhost", 5432, "notebook"));
console.log(totalInEuros([1999, 501]));
console.log(mayRun(app, "DROP TABLE"), mayRun(boss, "DROP TABLE"));   // false true
console.log(insertNote(notes, "Shopping"));                   // 42
`,
      tests: [
        dbCheck('t1', 'connectionString puts every part in its place', 'gave("connectionString(\\"notes_app\\", \\"localhost\\", 5432, \\"notebook\\")", connectionString("notes_app", "localhost", 5432, "notebook"), "postgres://notes_app@localhost:5432/notebook"); gave("connectionString(\\"shop_app\\", \\"db.example.com\\", 6543, \\"shop\\")", connectionString("shop_app", "db.example.com", 6543, "shop"), "postgres://shop_app@db.example.com:6543/shop");'),
        dbCheck('t2', 'totalInEuros is exact', 'gave("totalInEuros([1999, 501])", totalInEuros([1999, 501]), 25); gave("totalInEuros([10, 20])", totalInEuros([10, 20]), 0.3); gave("totalInEuros([])", totalInEuros([]), 0);'),
        dbCheck('t3', 'An ordinary role may do only what is in its rights', 'const r = { name: "shop_app", isSuperuser: false, rights: ["SELECT"] }; gave("For a role with only SELECT, mayRun(role, \\"SELECT\\")", mayRun(r, "SELECT"), true); gave("For a role with only SELECT, mayRun(role, \\"INSERT\\")", mayRun(r, "INSERT"), false);'),
        dbCheck('t4', 'A superuser may do anything', 'gave("For a superuser, mayRun(role, \\"DROP TABLE\\")", mayRun({ name: "root", isSuperuser: true, rights: [] }, "DROP TABLE"), true);'),
        dbCheck('t5', 'insertNote gives back the new id, and the next note gets the next id', 'const t = { nextId: 7, rows: [] }; gave("The first insertNote", insertNote(t, "A"), 7); gave("The second insertNote", insertNote(t, "B"), 8);'),
        dbCheck('t6', 'insertNote stores the whole row', 'const t = { nextId: 7, rows: [] }; insertNote(t, "A"); must(t.rows.length === 1, "After one insertNote, the table has " + t.rows.length + " rows."); same("The stored row", t.rows[0], { id: 7, title: "A", pinned: false });'),
      ],
      solution: `function connectionString(role, computer, port, database) {
  return "postgres://" + role + "@" + computer + ":" + port + "/" + database;
}

function totalInEuros(pricesInCents) {
  let total = 0;
  for (const price of pricesInCents) {
    total = total + price;
  }
  return total / 100;
}

function mayRun(role, command) {
  if (role.isSuperuser) {
    return true;
  }
  return role.rights.includes(command);
}

function insertNote(table, title) {
  const row = { id: table.nextId, title: title, pinned: false };
  table.rows.push(row);
  table.nextId = table.nextId + 1;
  return row.id;
}

const app = { name: "notes_app", isSuperuser: false, rights: ["SELECT", "INSERT"] };
const boss = { name: "postgres", isSuperuser: true, rights: [] };
const notes = { nextId: 42, rows: [] };

console.log(connectionString("notes_app", "localhost", 5432, "notebook"));
console.log(totalInEuros([1999, 501]));
console.log(mayRun(app, "DROP TABLE"), mayRun(boss, "DROP TABLE"));
console.log(insertNote(notes, "Shopping"));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'postgres-check',
      title: 'PostgreSQL Know-How',
      brief: 'Pick the right types, read a connection string and keep the server safe.',
      difficulty: 2,
      xp: 110,
      passThreshold: 0.8,
      hints: ['Money and moments need exact types.', 'Give an app only the rights it needs.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'A shop stores the price of each product, such as 19.99. Which column type is right?',
          options: [
            { id: 'a', text: 'numeric(10, 2)' },
            { id: 'b', text: 'double precision', feedback: 'It stores decimals roughly, so sums of prices drift.' },
            { id: 'c', text: 'text', feedback: 'Text cannot be added up or compared as numbers.' },
            { id: 'd', text: 'integer, holding 19 for 19.99', feedback: 'Whole cents work (1999). But storing 19 loses the 99 cents.' },
          ],
          correct: ['a'],
          explanation: 'numeric stores decimals exactly. Whole cents in an integer, such as 1999, would also be correct.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'You need to record the exact moment each order was placed. Customers are in many time zones. Which type fits?',
          options: [
            { id: 'a', text: 'timestamptz' },
            { id: 'b', text: 'text, such as "23/12 10:15"', feedback: 'Text cannot be sorted or compared as time, and it says nothing about the time zone.' },
            { id: 'c', text: 'integer', feedback: 'You would have to invent your own way to count time. timestamptz does this for you.' },
          ],
          correct: ['a'],
          explanation: 'timestamptz stores one exact moment, and shows it in whichever time zone you choose.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading',
          prompt: 'Which port and which database does this connection string use?',
          code: 'postgres://shop_app@db.internal:6543/shop',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: 'Port 6543, database shop' },
            { id: 'b', text: 'Port 5432, database shop', feedback: '5432 is only used when no port is written. This string says 6543.' },
            { id: 'c', text: 'Port 6543, database shop_app', feedback: 'shop_app comes before the @, so it is the role. The database comes after the last slash.' },
          ],
          correct: ['a'],
          explanation: 'The role comes before the @, the computer and port come next, and the database comes after the last slash.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'In psql you type `SELECT * FROM notes` and press Enter. Nothing happens, and the prompt changes to notebook->. Why?',
          options: [
            { id: 'a', text: 'The statement has no semicolon, so psql is waiting for the rest.' },
            { id: 'b', text: 'The notes table is empty.', feedback: 'An empty table still gives an answer: zero rows.' },
            { id: 'c', text: 'SELECT must be typed in lower case.', feedback: 'SQL ignores the case of its keywords.' },
          ],
          correct: ['a'],
          explanation: 'psql only sends SQL when it sees the semicolon. Type ; and press Enter.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'An app connects as the postgres superuser "to keep things simple". What is the danger?',
          options: [
            { id: 'a', text: 'A bug or an attacker in the app could do anything, even delete every database.' },
            { id: 'b', text: 'The app will run more slowly.', feedback: 'Speed is not the issue. The superuser can do anything at all.' },
            { id: 'c', text: 'There is no danger if the password is long.', feedback: 'A long password does not help once the app itself does something harmful.' },
          ],
          correct: ['a'],
          explanation: 'Give the app its own role with only the rights it needs. A mistake can then do far less damage.',
        },
        {
          id: 'q6', type: 'choice', style: 'code-reading',
          prompt: 'What does this statement send back to the app?',
          code: 'INSERT INTO notes (title)\nVALUES (\'Ideas\')\nRETURNING id;',
          codeLanguage: 'sql',
          options: [
            { id: 'a', text: 'The id the server gave the new note' },
            { id: 'b', text: 'Nothing: INSERT never sends back rows', feedback: 'On its own it does not, but RETURNING asks for values from the new row.' },
            { id: 'c', text: 'Every id in the notes table', feedback: 'RETURNING only shows the rows this statement changed: here, one new row.' },
          ],
          correct: ['a'],
          explanation: 'RETURNING sends back values from the rows the statement just added or changed, in the same answer.',
        },
      ],
    },
  ],
  masteryRequires: ['psql-commands', 'postgres-check'],
};

/* ================================================================== */
/* db.design                                                            */
/* ================================================================== */

const design: Lesson = {
  estimatedMinutes: 55,
  objectives: [
    { id: 'o1', text: 'Choose a type and the right rules (NOT NULL, UNIQUE, CHECK, DEFAULT) for each column.' },
    { id: 'o2', text: 'Predict which INSERT a table\'s rules refuse, and why.' },
    { id: 'o3', text: 'Explain why a surrogate id makes a better primary key than an email address.' },
    { id: 'o4', text: 'Spot columns that hold more than one fact, such as a list of tags.' },
  ],
  newTerms: [
    { term: 'schema', plain: 'The design of a database: its tables, their columns, the types of those columns and their rules.' },
    { term: 'constraint', plain: 'A rule the database itself enforces on a column or table. It refuses any row that breaks the rule.' },
    { term: 'NOT NULL', plain: 'A rule that says the column must always have a value. NULL is not allowed there.' },
    { term: 'UNIQUE', plain: 'A rule that says no two rows may have the same value in this column.' },
    { term: 'CHECK', plain: 'A rule with a condition, such as price_cents >= 0. A row whose value makes the condition false is refused.' },
    { term: 'DEFAULT', plain: 'The value a column gets when an INSERT leaves it out.' },
    { term: 'primary key', plain: 'The column (or columns) that identifies each row. It must be unique, and it can never be NULL.' },
    { term: 'surrogate key', plain: 'A primary key with no meaning of its own, made up by the database, such as 1, 2, 3.' },
    { term: 'natural key', plain: 'A primary key taken from the real world, such as an email address or a book\'s ISBN.' },
    { term: 'multi-column key', plain: 'A primary key made of two or more columns together. Only the combination of values must be unique.' },
    { term: 'snake_case', plain: 'Writing names in lower case with underscores between the words, such as created_at.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A table design is like a well-made paper form',
      intro: 'A good paper form stops mistakes before they happen. Each box takes only the right kind of answer. Designing a table works the same way.',
      pairs: [
        { icon: '📝', everyday: 'The blank form, before anyone fills it in', idea: 'The table\'s design: its [[schema]]' },
        { icon: '🔢', everyday: 'A box with room for digits only', idea: 'A column\'s type, such as integer' },
        { icon: '⭐', everyday: 'A box marked "required"', idea: '[[NOT NULL]]' },
        { icon: '📧', everyday: '"Each email address may sign up only once"', idea: '[[UNIQUE]]' },
        { icon: '✅', everyday: '"Age: must be 18 or over"', idea: '[[CHECK]] (age >= 18)' },
        { icon: '🖊️', everyday: 'The country box, already filled in with "UK"', idea: '[[DEFAULT]] \'UK\'' },
      ],
      limits: 'A person checking paper forms gets tired and lets mistakes slip. A database checks every row, every time. It refuses the whole row: it never stores half a form.',
    },
    {
      kind: 'text',
      heading: 'Let the database guard the rules',
      body: 'A table\'s design is its [[schema]]: its columns, their types and their rules. A good schema makes bad data impossible to store.\n\nThe rules are called [[constraint|constraints]]. The database enforces them itself, for every program that writes to it. That might be your app, a script someone runs by hand, or a tool that loads data from a file.\n\nA rule written only in your app protects only your app. A constraint protects the data from all of them.',
    },
    {
      kind: 'text',
      heading: 'Pick a type for each column',
      body: 'Start by picking the type of each column:\n\n- **integer** or **bigint** for whole numbers. bigint holds far bigger ones, so it suits ids.\n- **numeric** for exact decimals. For money, use numeric, or count whole cents in an integer.\n- **text** for text.\n- **boolean** for true or false.\n- **timestamptz** for an exact moment in time.\n\nThe SQL in this module follows one popular database. Other databases use slightly different type names.',
    },
    {
      kind: 'code',
      heading: 'A table with names and types only',
      language: 'sql',
      code: 'CREATE TABLE products (\n  sku         text,        -- a shop code, such as MUG-01\n  name        text,\n  price_cents integer\n);\n\n-- The database accepts all of these:\nINSERT INTO products (sku, name, price_cents) VALUES (\'MUG-01\', \'Blue mug\', 800);\nINSERT INTO products (sku, name, price_cents) VALUES (\'MUG-01\', \'Red mug\', -5);\nINSERT INTO products (sku) VALUES (\'MUG-02\');',
      caption: 'CREATE TABLE makes a table. Each line gives the name of a column, then its type. The types stop a price of "banana". But look at what gets in: the same code twice, a price below zero, and a product without a name.',
    },
    {
      kind: 'code',
      heading: 'The same table, with rules',
      language: 'sql',
      code: 'CREATE TABLE products (\n  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  sku         text NOT NULL UNIQUE,\n  name        text NOT NULL,\n  price_cents integer NOT NULL CHECK (price_cents >= 0),\n  in_stock    boolean NOT NULL DEFAULT true,\n  created_at  timestamptz NOT NULL DEFAULT now()\n);',
      caption: 'The rules come after the type, and a column can have several. The first line is the id of each row: GENERATED ALWAYS AS IDENTITY makes the database fill in 1, 2, 3 and so on. PRIMARY KEY is explained below.',
    },
    {
      kind: 'steps',
      heading: 'The four everyday rules',
      steps: [
        { title: 'NOT NULL', detail: 'The column must have a value. Without this rule, any column may hold NULL. Most columns should be NOT NULL.' },
        { title: 'UNIQUE', detail: 'No two rows may share a value in this column. Use it for things like email addresses and shop codes.' },
        { title: 'CHECK (condition)', detail: 'The condition must never be false. A NULL value passes, because the answer is "unknown", not false. Add NOT NULL too when the value is required.' },
        { title: 'DEFAULT value', detail: 'If an INSERT leaves the column out, it gets this value. DEFAULT now() fills in the current moment.' },
      ],
    },
    {
      kind: 'pipeline',
      heading: 'An INSERT meets the rules',
      intro: 'Follow one INSERT into the products table: INSERT INTO products (sku, name, price_cents) VALUES (\'MUG-01\', \'Blue mug\', -5). This is a simplified picture. A real database may check in a slightly different order, but a row is only stored if it passes every rule.',
      stages: [
        { name: 'Fill in the gaps', detail: 'The INSERT left out id, in_stock and created_at. The database fills them in: the next id, the DEFAULT true and the current moment.', view: 'id          7            (identity)\nsku         MUG-01\nname        Blue mug\nprice_cents -5\nin_stock    true         (DEFAULT)\ncreated_at  now          (DEFAULT)' },
        { name: 'Check the types', detail: 'Is each value the right kind? -5 is a whole number, so it fits integer.', view: 'sku          text      ✔\nname         text      ✔\nprice_cents  integer   ✔\nin_stock     boolean   ✔' },
        { name: 'Check NOT NULL', detail: 'Every NOT NULL column has a value.', view: 'sku ✔  name ✔  price_cents ✔\nin_stock ✔  created_at ✔' },
        { name: 'Check CHECK', detail: 'Is price_cents >= 0? -5 >= 0 is false. The row breaks the rule.', view: 'CHECK (price_cents >= 0)\n-5 >= 0  →  false  ✘' },
        { name: 'Refuse the whole row', detail: 'Nothing is stored. The table looks exactly as it did before. The app gets an error and must fix the value.', view: 'ERROR: new row for relation "products"\nviolates check constraint\n"products_price_cents_check"' },
      ],
    },
    {
      kind: 'code',
      heading: 'What refusals look like',
      language: 'text',
      code: 'ERROR:  new row for relation "products" violates check constraint "products_price_cents_check"\n\nERROR:  duplicate key value violates unique constraint "products_sku_key"\nDETAIL:  Key (sku)=(MUG-01) already exists.\n\nERROR:  null value in column "name" of relation "products" violates not-null constraint',
      caption: 'Typical error messages. "Relation" is the database\'s own word for a table. Each constraint has a name, so the message says exactly which rule failed.',
    },
    {
      kind: 'text',
      heading: 'Primary keys',
      body: 'Every table needs a [[primary key]]: the column that identifies each row. The database makes sure it is unique and never NULL. A table can have only one primary key.\n\nThere are two kinds:\n\n- A [[surrogate key]] has no meaning. The database makes it up: 1, 2, 3, or a random id.\n- A [[natural key]] comes from the real world, such as an email address or a book\'s ISBN.\n\nNatural keys look tempting, but real-world values change. People change their email address. Other tables store the key to point at the row, so a change must be copied everywhere. Prefer a surrogate key, and keep the email in its own column with UNIQUE.',
    },
    {
      kind: 'text',
      heading: 'Keys made of two columns',
      body: 'Sometimes one column is not enough. On an order, line 1, line 2 and line 3 belong to order 10. Order 11 also has a line 1.\n\nA [[multi-column key]] uses two columns together. Neither column has to be unique by itself, but each pair does. You will use these when you link tables.',
    },
    {
      kind: 'code',
      heading: 'A key made of a pair',
      language: 'sql',
      code: 'CREATE TABLE order_lines (\n  order_id    bigint NOT NULL,\n  line_number integer NOT NULL,\n  item        text NOT NULL,\n  PRIMARY KEY (order_id, line_number)\n);\n\n-- order_id | line_number | item\n--       10 |           1 | Mug\n--       10 |           2 | Lamp\n--       11 |           1 | Mug     fine: the pair (11, 1) is new\n--       10 |           2 | Desk    refused: (10, 2) is taken',
      caption: 'This rule is about two columns, so it gets a line of its own at the end.',
    },
    {
      kind: 'text',
      heading: 'One fact per column',
      body: 'Each column should hold one value. A column like `tags = \'red,blue,sale\'` holds a list, and that causes trouble:\n\n- Finding every "sale" product means picking text apart.\n- Nothing stops a bad list, such as \'red,,blu\'.\n- Counting or renaming one tag is slow and error-prone.\n\nA list belongs in a separate table, with one row per item. You will build that when you link tables.',
    },
    {
      kind: 'text',
      heading: 'Naming things',
      body: 'Write names in [[snake_case]]: lower case, with underscores, such as `price_cents` and `created_at`. Many databases change the case of names you do not quote, so `createdAt` can quietly become `createdat`.\n\nTable names can be plural (products) or singular (product). Pick one style and use it everywhere.\n\nAdd a `created_at timestamptz NOT NULL DEFAULT now()` column to most tables. Sooner or later, someone asks when a row was added.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Do not use an email address as the primary key',
      body: 'Emails feel unique, so they look like a good key. But people change them. Every other table that points at the user stores the key, so a new email breaks those links. Use a surrogate id as the key, and put UNIQUE on the email column.',
    },
    {
      kind: 'summary',
      points: [
        'A schema is the design of a table: its columns, types and rules.',
        'Constraints are rules the database enforces for every program: NOT NULL, UNIQUE, CHECK and DEFAULT.',
        'A row that breaks any rule is refused completely. Nothing is stored.',
        'A primary key identifies each row: unique and never NULL. Prefer a surrogate id to a natural value such as an email.',
        'Keep one fact per column. A list belongs in its own table.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Checking a rule only in the app, such as "price must not be negative".', why: 'Other programs, such as import scripts, write to the same table and skip the app\'s checks.', fix: 'Add the rule to the table too: CHECK (price_cents >= 0). The database then enforces it for everyone.' },
    { mistake: 'Making the email address the primary key.', why: 'People change their email, and every table that points at the user must then change too.', fix: 'Use a surrogate id as the primary key. Keep the email in its own column with UNIQUE.' },
    { mistake: 'Storing a list in one column, such as \'red,blue,sale\'.', why: 'You cannot easily search, count or check the items, and broken lists slip in.', fix: 'Give the items their own table, with one row per item.' },
  ],
  realWorld: [
    'Sign-up forms rely on a UNIQUE email column. Even if two sign-ups arrive at the same moment, only one account gets the address.',
    'Shops put CHECK (price_cents >= 0) on prices, so no bug or script can sell an item for less than nothing.',
    'A created_at column on every table helps answer "when did this happen?" long after the fact.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'one-rule-at-a-time',
      title: 'One Rule at a Time',
      brief: 'Write the four everyday rules as four tiny functions. This is a model of the questions a database asks about each new value.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: a value is there when it is not null: `return value !== null;`.',
        'Job 2: first let null pass: `if (price === null) { return true; }`. Then `return price >= 0;`.',
        'Job 3: look for a row with this sku: `rows.find((r) => r.sku === sku)`. It gives `undefined` when nobody has it.',
        'Job 3, the whole line: `return rows.find((r) => r.sku === sku) === undefined;`.',
        'Job 4: `if (value === undefined) { return true; }`, and after it `return value;`.',
      ],
      starterCode: `// 1. NOT NULL: give back true if value is anything but null.
function passesNotNull(value) {
  // your code here
}

// 2. CHECK (price >= 0): give back true if price is 0 or more.
//    Remember: null passes too. A CHECK refuses only what is false.
function passesCheck(price) {
  // your code here
}

// 3. UNIQUE: give back true if no row in rows has this sku yet.
function passesUnique(rows, sku) {
  // your code here
}

// 4. DEFAULT true: if value is undefined (left out of the INSERT),
//    give back true. Otherwise give back the value itself.
function withDefaultTrue(value) {
  // your code here
}

const rows = [{ sku: "MUG-01" }, { sku: "LAMP-1" }];
console.log(passesNotNull("Blue mug"), passesNotNull(null));          // true false
console.log(passesCheck(0), passesCheck(-5), passesCheck(null));      // true false true
console.log(passesUnique(rows, "MUG-02"), passesUnique(rows, "MUG-01")); // true false
console.log(withDefaultTrue(undefined), withDefaultTrue(false));      // true false
`,
      tests: [
        dbCheck('t1', 'passesNotNull refuses only null', 'gave("passesNotNull(\\"Mug\\")", passesNotNull("Mug"), true); gave("passesNotNull(null)", passesNotNull(null), false); gave("passesNotNull(0)", passesNotNull(0), true);'),
        dbCheck('t2', 'passesCheck accepts 0 and 800, and refuses -5', 'gave("passesCheck(0)", passesCheck(0), true); gave("passesCheck(800)", passesCheck(800), true); gave("passesCheck(-5)", passesCheck(-5), false);'),
        dbCheck('t3', 'passesCheck lets null pass', 'gave("passesCheck(null)", passesCheck(null), true);'),
        dbCheck('t4', 'passesUnique is true only for a new sku', 'const two = [{ sku: "A" }, { sku: "B" }]; gave("With rows A and B, passesUnique(rows, \\"C\\")", passesUnique(two, "C"), true); gave("With rows A and B, passesUnique(rows, \\"B\\")", passesUnique(two, "B"), false);'),
        dbCheck('t5', 'withDefaultTrue fills in a value only when it was left out', 'gave("withDefaultTrue(undefined)", withDefaultTrue(undefined), true); gave("withDefaultTrue(false)", withDefaultTrue(false), false); gave("withDefaultTrue(null)", withDefaultTrue(null), null);'),
      ],
      solution: `function passesNotNull(value) {
  return value !== null;
}

function passesCheck(price) {
  if (price === null) {
    return true;
  }
  return price >= 0;
}

function passesUnique(rows, sku) {
  return rows.find((r) => r.sku === sku) === undefined;
}

function withDefaultTrue(value) {
  if (value === undefined) {
    return true;
  }
  return value;
}

const rows = [{ sku: "MUG-01" }, { sku: "LAMP-1" }];
console.log(passesNotNull("Blue mug"), passesNotNull(null));
console.log(passesCheck(0), passesCheck(-5), passesCheck(null));
console.log(passesUnique(rows, "MUG-02"), passesUnique(rows, "MUG-01"));
console.log(withDefaultTrue(undefined), withDefaultTrue(false));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'design-lab',
      title: 'Be the Database',
      brief: 'A table is modelled as an object with its column rules and its rows. Write `insertRow(table, row)` so it fills in defaults and refuses any row that breaks NOT NULL, CHECK or UNIQUE.',
      difficulty: 3,
      xp: 160,
      hints: [
        'Inside the loop, `row[column.name]` reads the value for that column: square brackets, because the name is kept in a variable. A value is missing if it is undefined or null.',
        'DEFAULT first: if the row leaves the column out (`row[column.name] === undefined`) and `column.defaultValue` is not undefined, set `row[column.name] = column.defaultValue`. A null that was given stays null, as in SQL.',
        'CHECK only refuses a value that is there and makes the check give false: `!isMissing(value) && !column.check(value)`.',
        'UNIQUE: use `table.rows.find((r) => r[column.name] === value)`. If it finds a row, the value is taken.',
        'Return straight away when a rule fails. Only push the row after the loop has checked every column.',
      ],
      starterCode: '// A small model of a table: its column rules, and its rows.\n// Each column can have: notNull (true), unique (true),\n// check (a function that returns true for good values) and defaultValue.\nfunction makeProducts() {\n  return {\n    columns: [\n      { name: "sku", notNull: true, unique: true },\n      { name: "name", notNull: true },\n      { name: "price_cents", notNull: true, check: (v) => v >= 0 },\n      { name: "discount_cents", check: (v) => v >= 0 },\n      { name: "in_stock", defaultValue: true },\n    ],\n    rows: [],\n  };\n}\n\n// A value is missing if it is undefined or null.\nfunction isMissing(value) {\n  return value === undefined || value === null;\n}\n\n// insertRow(table, row) gives back "ok", or a refusal such as\n// "refused: name not null", "refused: price_cents check"\n// or "refused: sku unique". A refused row must NOT be stored.\nfunction insertRow(table, row) {\n  for (const column of table.columns) {\n    // 1. DEFAULT: if the row leaves the column out (undefined) and the\n    //    column has a defaultValue, put the defaultValue into the row.\n    // 2. NOT NULL: if notNull is true and the value is missing,\n    //    return "refused: " + column.name + " not null".\n    // 3. CHECK: if there is a check and the value is there but the\n    //    check gives false, return "refused: " + column.name + " check".\n    // 4. UNIQUE: if unique is true and another row already has this\n    //    value, return "refused: " + column.name + " unique".\n  }\n  table.rows.push(row);\n  return "ok";\n}\n\nconst products = makeProducts();\nconsole.log(insertRow(products, { sku: "MUG-01", name: "Blue mug", price_cents: 800 })); // ok\nconsole.log(insertRow(products, { sku: "MUG-02", name: "Red mug", price_cents: -5 }));  // refused: price_cents check\n',
      tests: [
        dbCheck('t1', 'A good row gives "ok" and is stored', 'const t = makeProducts(); gave("insertRow with a good row", insertRow(t, { sku: "MUG-01", name: "Blue mug", price_cents: 800 }), "ok"); same("The number of stored rows", t.rows.length, 1);'),
        dbCheck('t2', 'A missing name is refused with "refused: name not null", and nothing is stored', 'const t = makeProducts(); gave("insertRow without a name", insertRow(t, { sku: "MUG-01", price_cents: 800 }), "refused: name not null"); same("The number of stored rows", t.rows.length, 0);'),
        dbCheck('t3', 'A name of null counts as missing too', 'const t = makeProducts(); gave("insertRow with name: null", insertRow(t, { sku: "MUG-01", name: null, price_cents: 800 }), "refused: name not null");'),
        dbCheck('t4', 'A negative price is refused with "refused: price_cents check"', 'const t = makeProducts(); gave("insertRow with price_cents: -5", insertRow(t, { sku: "MUG-01", name: "Blue mug", price_cents: -5 }), "refused: price_cents check"); same("The number of stored rows", t.rows.length, 0);'),
        dbCheck('t5', 'A second row with the same sku is refused with "refused: sku unique"', 'const t = makeProducts(); insertRow(t, { sku: "MUG-01", name: "Blue mug", price_cents: 800 }); gave("insertRow with a sku that is taken", insertRow(t, { sku: "MUG-01", name: "Other mug", price_cents: 900 }), "refused: sku unique"); same("The number of stored rows", t.rows.length, 1);'),
        dbCheck('t6', 'A missing discount passes its CHECK, like NULL in SQL, but -1 is refused', 'const t = makeProducts(); gave("insertRow without a discount", insertRow(t, { sku: "MUG-01", name: "Blue mug", price_cents: 800 }), "ok"); gave("insertRow with discount_cents: -1", insertRow(t, { sku: "MUG-02", name: "Red mug", price_cents: 800, discount_cents: -1 }), "refused: discount_cents check");'),
        dbCheck('t7', 'A missing in_stock gets the default true, but a given false is kept', 'const t = makeProducts(); insertRow(t, { sku: "A", name: "a", price_cents: 1 }); insertRow(t, { sku: "B", name: "b", price_cents: 1, in_stock: false }); same("The number of stored rows", t.rows.length, 2); same("in_stock of the row that left it out", t.rows[0].in_stock, true); same("in_stock of the row that said false", t.rows[1].in_stock, false);'),
        dbCheck('t8', 'A given null in_stock stays null: DEFAULT only fills a column the row leaves out', 'const t = makeProducts(); insertRow(t, { sku: "A", name: "a", price_cents: 1, in_stock: null }); same("The number of stored rows", t.rows.length, 1); same("in_stock of the row that said null", t.rows[0].in_stock, null);'),
      ],
      solution: 'function makeProducts() {\n  return {\n    columns: [\n      { name: "sku", notNull: true, unique: true },\n      { name: "name", notNull: true },\n      { name: "price_cents", notNull: true, check: (v) => v >= 0 },\n      { name: "discount_cents", check: (v) => v >= 0 },\n      { name: "in_stock", defaultValue: true },\n    ],\n    rows: [],\n  };\n}\n\nfunction isMissing(value) {\n  return value === undefined || value === null;\n}\n\nfunction insertRow(table, row) {\n  for (const column of table.columns) {\n    if (row[column.name] === undefined && column.defaultValue !== undefined) {\n      row[column.name] = column.defaultValue;\n    }\n    const value = row[column.name];\n    if (column.notNull && isMissing(value)) {\n      return "refused: " + column.name + " not null";\n    }\n    if (column.check && !isMissing(value) && !column.check(value)) {\n      return "refused: " + column.name + " check";\n    }\n    if (column.unique && !isMissing(value)) {\n      const taken = table.rows.find((r) => r[column.name] === value);\n      if (taken !== undefined) {\n        return "refused: " + column.name + " unique";\n      }\n    }\n  }\n  table.rows.push(row);\n  return "ok";\n}\n\nconst products = makeProducts();\nconsole.log(insertRow(products, { sku: "MUG-01", name: "Blue mug", price_cents: 800 }));\nconsole.log(insertRow(products, { sku: "MUG-02", name: "Red mug", price_cents: -5 }));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'debug',
      id: 'email-key-bug',
      title: 'The Vanishing Orders',
      brief: 'A user changed her email address, and her order history went blank. Read the ticket and the evidence, then fix the design so every test passes.',
      difficulty: 3,
      xp: 150,
      hints: [
        'Orders point at a user by storing the user\'s email. What happens to that link when the email changes?',
        'Give each user a number id that never changes: { id: 1, email: ..., name: ... }.',
        'Make each order point at that id: replace user_email with user_id.',
        'In ordersOf, find the user by email, then keep the orders whose user_id equals user.id.',
      ],
      ticket: {
        title: 'SHOP-311: Order history empty after changing email',
        reporter: 'Customer support',
        severity: 'high',
        body: 'Ada changed her email from ada@old.example to ada@new.example. Now her order history page is empty, but she has placed two orders. The team agreed on a fix: give every user a number id that never changes, and make orders point at that id instead of the email.',
      },
      evidence: [
        { label: 'What the history page saw', content: 'ordersOf("ada@new.example")  →  0 orders\n\norders table:\nid | user_email       | item\n 1 | ada@old.example  | Lamp\n 2 | ada@old.example  | Desk\n 3 | alan@example.com | Chair' },
      ],
      buggyCode: '// Users use their email address as the primary key.\n// Orders point at a user by storing that email.\nconst users = [\n  { email: "ada@old.example", name: "Ada" },\n  { email: "alan@example.com", name: "Alan" },\n];\nconst orders = [\n  { id: 1, user_email: "ada@old.example", item: "Lamp" },\n  { id: 2, user_email: "ada@old.example", item: "Desk" },\n  { id: 3, user_email: "alan@example.com", item: "Chair" },\n];\n\nfunction findUser(email) {\n  return users.find((u) => u.email === email);\n}\n\nfunction changeEmail(oldEmail, newEmail) {\n  const user = findUser(oldEmail);\n  user.email = newEmail;\n}\n\nfunction ordersOf(email) {\n  const user = findUser(email);\n  return orders.filter((o) => o.user_email === user.email);\n}\n',
      tests: [
        dbCheck('t1', 'After Ada changes her email, her 2 orders are still found', 'const own = users[0].email; if (own === "ada@old.example") changeEmail("ada@old.example", "ada@new.example"); same("The number of orders found for ada@new.example", ordersOf("ada@new.example").length, 2);'),
        dbCheck('t2', 'Alan still has his 1 order, the chair', 'same("The list of items Alan ordered", ordersOf("alan@example.com").map((o) => o.item), ["Chair"]);'),
        dbCheck('t3', 'Every user has a number id, and no two users share one', 'users.forEach((u) => must(typeof u.id === "number", "The id of " + u.name + " is " + show(u.id) + ". It should be a number.")); must(users[0].id !== users[1].id, "Ada and Alan share the id " + users[0].id + ".");'),
        dbCheck('t4', 'Orders point at users by user_id, not by email', 'orders.forEach((o) => { must(typeof o.user_id === "number", "The user_id of order " + o.id + " is " + show(o.user_id) + ". It should be a number."); must(o.user_email === undefined, "Order " + o.id + " still has a user_email."); });'),
      ],
      rootCause: 'The email address was used as the **primary key**, and orders stored it to point at their user. Changing the email changed the key, but the orders still held the old one. The link broke, so the history page found nothing.\n\nThe fix is a **surrogate key**: a number id that has no meaning and never changes. Orders store user_id, so the email can change freely. In a real table, the email column would also get UNIQUE.',
      solution: '// Users get a surrogate key: a number id that never changes.\n// Orders point at a user by storing that id.\nconst users = [\n  { id: 1, email: "ada@old.example", name: "Ada" },\n  { id: 2, email: "alan@example.com", name: "Alan" },\n];\nconst orders = [\n  { id: 1, user_id: 1, item: "Lamp" },\n  { id: 2, user_id: 1, item: "Desk" },\n  { id: 3, user_id: 2, item: "Chair" },\n];\n\nfunction findUser(email) {\n  return users.find((u) => u.email === email);\n}\n\nfunction changeEmail(oldEmail, newEmail) {\n  const user = findUser(oldEmail);\n  user.email = newEmail;\n}\n\nfunction ordersOf(email) {\n  const user = findUser(email);\n  return orders.filter((o) => o.user_id === user.id);\n}\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'design-check',
      title: 'Rules and Keys',
      brief: 'Predict what the table\'s rules allow, and choose good keys and columns.',
      difficulty: 2,
      xp: 110,
      passThreshold: 0.8,
      hints: ['A CHECK only refuses false. NULL is unknown, not false.', 'A key should never need to change.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'The products table is empty, and has these rules. Which INSERT is refused?',
          code: '-- sku         text NOT NULL UNIQUE\n-- name        text NOT NULL\n-- price_cents integer NOT NULL CHECK (price_cents >= 0)\n\n-- A\nINSERT INTO products (sku, name, price_cents) VALUES (\'CUP-1\', \'Cup\', 0);\n-- B\nINSERT INTO products (sku, price_cents) VALUES (\'CUP-2\', 450);\n-- C\nINSERT INTO products (sku, name, price_cents) VALUES (\'CUP-3\', \'Big cup\', 600);',
          codeLanguage: 'sql',
          options: [
            { id: 'a', text: 'A', feedback: 'A price of 0 passes: 0 >= 0 is true.' },
            { id: 'b', text: 'B' },
            { id: 'c', text: 'C', feedback: 'C fills every NOT NULL column, and its price is not negative.' },
          ],
          correct: ['b'],
          explanation: 'B leaves out name, so name would be NULL. name is NOT NULL, so the whole row is refused.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'discount_cents is `integer CHECK (discount_cents >= 0)`, with no NOT NULL. An INSERT leaves discount_cents out. What happens?',
          code: 'INSERT INTO products (sku, name, price_cents)\nVALUES (\'CUP-4\', \'Tiny cup\', 300);',
          codeLanguage: 'sql',
          options: [
            { id: 'a', text: 'The row is stored, with discount_cents set to NULL.' },
            { id: 'b', text: 'The row is refused by the CHECK.', feedback: 'NULL >= 0 is unknown, not false. A CHECK only refuses false.' },
            { id: 'c', text: 'discount_cents is set to 0.', feedback: 'Only a DEFAULT would fill in a value. Without one, the column is NULL.' },
          ],
          correct: ['a'],
          explanation: 'A CHECK refuses only a false result. To require a value, add NOT NULL as well.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'You are designing a users table. Which primary key is best?',
          options: [
            { id: 'a', text: 'id bigint GENERATED ALWAYS AS IDENTITY, with email as a separate UNIQUE column' },
            { id: 'b', text: 'email', feedback: 'People change their email, and every link to the user would break.' },
            { id: 'c', text: 'name', feedback: 'Two people can share a name, so it is not even unique.' },
          ],
          correct: ['a'],
          explanation: 'A surrogate id never needs to change. UNIQUE on email still stops two accounts using one address.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept',
          prompt: 'Select ALL the things the database makes sure of for a primary key column.',
          options: [
            { id: 'a', text: 'No two rows share a value.' },
            { id: 'b', text: 'No row has NULL there.' },
            { id: 'c', text: 'The value never changes.', feedback: 'The database will let you change a key. That is why you choose one that never needs to change.' },
            { id: 'd', text: 'The value is always a number.', feedback: 'A primary key can be text, a uuid or several columns. It just has to be unique and not NULL.' },
          ],
          correct: ['a', 'b'],
          explanation: 'A primary key is unique and never NULL. Keeping it stable is your job, which is why surrogate keys are popular.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'A products table has a column tags holding text such as \'red,blue,sale\'. What is the main problem?',
          options: [
            { id: 'a', text: 'One column holds a list, so tags are hard to search, count and check.' },
            { id: 'b', text: 'Text columns cannot hold commas.', feedback: 'They can. The problem is that the column holds many facts instead of one.' },
            { id: 'c', text: 'There is no problem if the list is short.', feedback: 'Even a short list cannot be checked or searched properly as one piece of text.' },
          ],
          correct: ['a'],
          explanation: 'Keep one fact per column. Tags belong in their own table, with one row per tag.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'The app refuses negative prices. Yet a script that loads prices from a file stored -500. What would have stopped it?',
          options: [
            { id: 'a', text: 'A CHECK (price_cents >= 0) constraint on the table' },
            { id: 'b', text: 'A second copy of the check in the app', feedback: 'The script never runs the app\'s code, so it skips every check written there.' },
            { id: 'c', text: 'A DEFAULT on price_cents', feedback: 'A DEFAULT only fills in a missing value. It does not refuse bad ones.' },
          ],
          correct: ['a'],
          explanation: 'Constraints live in the database, so they protect the data from every program that writes to it.',
        },
      ],
    },
  ],
  masteryRequires: ['design-lab', 'email-key-bug', 'design-check'],
};

/* ================================================================== */
/* db.relationships                                                     */
/* ================================================================== */

const relationships: Lesson = {
  estimatedMinutes: 60,
  objectives: [
    { id: 'o1', text: 'Add a foreign key, and predict which INSERT the database refuses.' },
    { id: 'o2', text: 'Tell one-to-many, many-to-many and one-to-one apart, and put the keys in the right place.' },
    { id: 'o3', text: 'Build a join table for a many-to-many relationship.' },
    { id: 'o4', text: 'Choose RESTRICT, CASCADE or SET NULL for what happens when a parent row is deleted.' },
  ],
  newTerms: [
    { term: 'foreign key', plain: 'A column whose values must match the primary key of a row in another table, such as a note\'s author_id.' },
    { term: 'referential integrity', plain: 'The guarantee that every foreign key points at a row that really exists.' },
    { term: 'parent', plain: 'The row that is pointed at, such as a user. Its table is the parent table.' },
    { term: 'child', plain: 'The row that points at a parent through a foreign key, such as a note.' },
    { term: 'one-to-many', plain: 'One row on one side links to many rows on the other: one user writes many notes.' },
    { term: 'many-to-many', plain: 'Many rows on each side link to many on the other: a note has many tags, and a tag is on many notes.' },
    { term: 'one-to-one', plain: 'Each row on one side links to at most one row on the other, such as a user and their settings.' },
    { term: 'join table', plain: 'A table whose rows each hold one pair of foreign keys, such as (note 10, tag 3). It stores a many-to-many relationship.' },
    { term: 'ON DELETE', plain: 'The part of a foreign key that says what happens to the child rows when their parent row is deleted.', concept: 'http-methods' },
    { term: 'CASCADE', plain: 'An ON DELETE choice: delete the child rows too.' },
    { term: 'RESTRICT', plain: 'An ON DELETE choice: refuse to delete a parent that still has children.' },
    { term: 'SET NULL', plain: 'An ON DELETE choice: keep the child rows, but set their foreign key to NULL.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Foreign keys are like library loan slips',
      intro: 'A library gives every member a numbered card. Each loan slip says which member borrowed the book. Foreign keys link rows the same way.',
      pairs: [
        { icon: '🆔', everyday: 'A member card, number 7', idea: 'A [[parent]] row: the user with id 7' },
        { icon: '📕', everyday: 'A loan slip that says "member 7"', idea: 'A [[child]] row: a note whose [[foreign key]] author_id is 7' },
        { icon: '🚫', everyday: 'The librarian refuses a slip for member 99, who does not exist', idea: '[[referential integrity]]' },
        { icon: '📚', everyday: 'One member, many loan slips', idea: '[[one-to-many]]' },
        { icon: '🏷️', everyday: 'A list of pairs: book 4 is in genre 2, book 4 is in genre 5', idea: 'A [[join table]] for [[many-to-many]]' },
        { icon: '✂️', everyday: 'A member leaves: what happens to their slips?', idea: '[[ON DELETE]]' },
      ],
      limits: 'A librarian can bend the rules. A database never does: a child row can never point at a parent that does not exist.',
    },
    {
      kind: 'text',
      heading: 'Links the database can check',
      body: 'In earlier lessons, an order stored a customer_id. But nothing stopped a wrong value, such as 99, when there is no customer 99.\n\nA [[foreign key]] fixes that. It is a column whose values must match the primary key of a row in another table. The database checks it on every INSERT and UPDATE. This guarantee is called [[referential integrity]].\n\nThe row that points is the [[child]]. The row it points at is the [[parent]].',
    },
    {
      kind: 'code',
      heading: 'Users and their notes',
      language: 'sql',
      code: 'CREATE TABLE users (\n  id   bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  name text NOT NULL\n);\n\nCREATE TABLE notes (\n  id        bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  author_id bigint NOT NULL REFERENCES users (id),\n  title     text NOT NULL\n);',
      caption: 'REFERENCES users (id) makes author_id a foreign key. NOT NULL means every note must have an author.',
    },
    {
      kind: 'code',
      heading: 'A link to nowhere is refused',
      language: 'sql',
      code: 'INSERT INTO notes (author_id, title) VALUES (99, \'Hello\');\n\n-- ERROR:  insert or update on table "notes" violates\n--         foreign key constraint "notes_author_id_fkey"\n-- DETAIL:  Key (author_id)=(99) is not present in table "users".',
      caption: 'There is no user 99, so the note is not stored. The database protects the link for every program that writes to it.',
    },
    {
      kind: 'text',
      heading: 'Three kinds of relationship',
      body: '- **[[one-to-many]]**: one user writes many notes. The foreign key goes on the "many" side: notes.author_id. This is by far the most common kind.\n- **[[many-to-many]]**: a note can have many tags, and a tag can be on many notes. Neither table can hold just one foreign key. Instead, a third table, a [[join table]], holds one row per pair.\n- **[[one-to-one]]**: each user has at most one settings row. The settings table has a foreign key that is also UNIQUE, often its primary key. This is rare: usually you just add columns to the users table.',
    },
    {
      kind: 'code',
      heading: 'A join table for notes and tags',
      language: 'sql',
      code: 'CREATE TABLE tags (\n  id   bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  name text NOT NULL UNIQUE\n);\n\nCREATE TABLE note_tags (\n  note_id bigint NOT NULL REFERENCES notes (id) ON DELETE CASCADE,\n  tag_id  bigint NOT NULL REFERENCES tags (id) ON DELETE CASCADE,\n  PRIMARY KEY (note_id, tag_id)\n);\n\n-- note 10 has tags 3 and 5:\nINSERT INTO note_tags (note_id, tag_id) VALUES (10, 3), (10, 5);',
      caption: 'The INSERT at the end adds two rows at once: two pairs, with a comma between them. The primary key uses both columns, so the same pair cannot be stored twice. This replaces a column like tags = \'red,blue\'.',
    },
    {
      kind: 'code',
      heading: 'The three tables, with rows in them',
      language: 'text',
      code: 'notes                 note_tags             tags\nid | title            note_id | tag_id      id | name\n---+---------         --------+-------      ---+-------\n10 | Recipes          10      | 3            3 | food\n11 | Trip             10      | 5            5 | family\n                      11      | 5',
      caption: 'Read note_tags row by row: note 10 has tag 3, note 10 has tag 5, note 11 has tag 5. So Recipes has two tags, and the tag family is on two notes.',
    },
    {
      kind: 'trace',
      heading: 'Which tags does note 10 have?',
      intro: 'The answer takes two steps. First find the pairs of this note. Then look up the name of each tag. Here is a model in JavaScript, with the rows from above.',
      code: 'const tags = [{ id: 3, name: "food" }, { id: 5, name: "family" }];\nconst noteTags = [\n  { note_id: 10, tag_id: 3 },\n  { note_id: 10, tag_id: 5 },\n  { note_id: 11, tag_id: 5 },\n];\nconst pairs = noteTags.filter((p) => p.note_id === 10);\nfor (const pair of pairs) {\n  const tag = tags.find((t) => t.id === pair.tag_id);\n  console.log(tag.name);\n}',
      steps: [
        { line: 1, say: 'The tags table: two rows.', vars: { tags: '[ food (3), family (5) ]' } },
        { line: 2, say: 'The join table: three pairs of ids, and no names at all.', vars: { tags: '[ food (3), family (5) ]', noteTags: '[ 10-3, 10-5, 11-5 ]' } },
        { line: 7, say: 'Step one: keep the pairs of note 10. Two are left.', vars: { tags: '[ food (3), family (5) ]', noteTags: '[ 10-3, 10-5, 11-5 ]', pairs: '[ 10-3, 10-5 ]' } },
        { line: 8, say: 'Step two: go through those pairs. The first one points at tag 3.', vars: { tags: '[ food (3), family (5) ]', noteTags: '[ 10-3, 10-5, 11-5 ]', pairs: '[ 10-3, 10-5 ]', pair: '{ note_id: 10, tag_id: 3 }' } },
        { line: 9, say: 'Follow the foreign key: find the tag with id 3.', vars: { tags: '[ food (3), family (5) ]', noteTags: '[ 10-3, 10-5, 11-5 ]', pairs: '[ 10-3, 10-5 ]', pair: '{ note_id: 10, tag_id: 3 }', tag: '{ id: 3, name: "food" }' } },
        { line: 10, say: 'Print its name.', vars: { tags: '[ food (3), family (5) ]', noteTags: '[ 10-3, 10-5, 11-5 ]', pairs: '[ 10-3, 10-5 ]', pair: '{ note_id: 10, tag_id: 3 }', tag: '{ id: 3, name: "food" }' }, out: 'food' },
        { line: 9, say: 'The second pair points at tag 5.', vars: { tags: '[ food (3), family (5) ]', noteTags: '[ 10-3, 10-5, 11-5 ]', pairs: '[ 10-3, 10-5 ]', pair: '{ note_id: 10, tag_id: 5 }', tag: '{ id: 5, name: "family" }' } },
        { line: 10, say: 'Print its name. No pairs are left, so note 10 has two tags.', vars: { tags: '[ food (3), family (5) ]', noteTags: '[ 10-3, 10-5, 11-5 ]', pairs: '[ 10-3, 10-5 ]', pair: '{ note_id: 10, tag_id: 5 }', tag: '{ id: 5, name: "family" }' }, out: 'family' },
      ],
    },
    {
      kind: 'code',
      heading: 'One-to-one: one column does two jobs',
      language: 'sql',
      code: 'CREATE TABLE settings (\n  user_id   bigint PRIMARY KEY REFERENCES users (id),\n  dark_mode boolean NOT NULL DEFAULT false\n);',
      caption: 'user_id is a foreign key, so it points at a real user. It is the primary key too, so it can hold each user only once. Together that means: at most one settings row per user.',
    },
    {
      kind: 'code',
      heading: 'A sketch of the tables',
      language: 'text',
      code: 'users (id, name)\n  │ one\n  │\n  │ many\nnotes (id, author_id → users.id, title)\n  │ one\n  │\n  │ many\nnote_tags (note_id → notes.id, tag_id → tags.id)\n  │ many\n  │\n  │ one\ntags (id, name)',
      caption: 'An arrow marks a foreign key. One user has many notes. Each note and each tag can appear in many note_tags rows, so notes and tags are many-to-many.',
    },
    {
      kind: 'text',
      heading: 'When a parent is deleted',
      body: 'Suppose user 7 is deleted, but three notes still point at user 7. The foreign key\'s [[ON DELETE]] part decides what happens:\n\n- **NO ACTION**, the default, and **[[RESTRICT]]**: refuse to delete the user. They differ only in when the check runs, which rarely matters.\n- **[[CASCADE]]**: delete the user\'s notes too.\n- **[[SET NULL]]**: keep the notes, and set their author_id to NULL. The column must allow NULL.\n\nChoose on purpose, table by table. A note_tags row means nothing without its note, so CASCADE fits. Invoices must be kept, so RESTRICT fits. Comments can stay as "by a deleted user", so SET NULL fits.',
    },
    {
      kind: 'code',
      heading: 'Writing the ON DELETE choice',
      language: 'sql',
      code: '-- Refuse to delete a customer who still has invoices:\ncustomer_id bigint NOT NULL REFERENCES customers (id) ON DELETE RESTRICT\n\n-- A pair means nothing once its note is gone:\nnote_id bigint NOT NULL REFERENCES notes (id) ON DELETE CASCADE\n\n-- Keep the comment, forget who wrote it:\nauthor_id bigint REFERENCES users (id) ON DELETE SET NULL',
      caption: 'Each line is one column inside a CREATE TABLE. The last column has no NOT NULL, so SET NULL can work.',
    },
    {
      kind: 'sequence',
      heading: 'The database guards the links',
      intro: 'The notes table has a foreign key to users, with ON DELETE RESTRICT. Watch three changes arrive.',
      lanes: [
        { id: 'app', label: 'Your app', icon: '🖥️', sub: 'sends SQL' },
        { id: 'notes', label: 'notes table', icon: '📝', sub: 'the child' },
        { id: 'users', label: 'users table', icon: '👥', sub: 'the parent' },
      ],
      steps: [
        { from: 'app', to: 'notes', label: 'INSERT a note by author 7', note: 'A new note says its author_id is 7.' },
        { from: 'notes', to: 'users', label: 'Is there a user 7?', note: 'Before storing the note, the database checks the foreign key.' },
        { from: 'users', to: 'notes', label: 'Yes', note: 'User 7 exists, so the link is good.', tone: 'good' },
        { from: 'notes', to: 'app', label: 'Stored', note: 'The note is saved.', tone: 'good' },
        { from: 'app', to: 'notes', label: 'INSERT a note by author 99', note: 'Another note says its author_id is 99.' },
        { from: 'notes', to: 'users', label: 'Is there a user 99?', note: 'The same check runs again.' },
        { from: 'users', to: 'notes', label: 'No', note: 'There is no user 99.', tone: 'bad' },
        { from: 'notes', to: 'app', label: 'Refused: no user 99', note: 'The note is not stored. A link to nowhere is never allowed.', tone: 'bad' },
        { from: 'app', to: 'users', label: 'DELETE user 7', note: 'Now the app tries to delete user 7.' },
        { from: 'users', to: 'notes', label: 'Any notes by author 7?', note: 'Deleting a parent could leave children pointing at nothing, so the database looks first.' },
        { from: 'notes', to: 'users', label: 'Yes, 1 note', note: 'The note from the first step still points at user 7.' },
        { from: 'users', to: 'app', label: 'Refused: notes still point here', note: 'RESTRICT refuses the delete. With CASCADE, the note would have been deleted too.', tone: 'bad' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'CASCADE can delete far more than you expect',
      body: 'Cascades chain. Deleting one user deletes their notes, and that deletes the notes\' note_tags rows too. One small DELETE can remove thousands of rows. Use CASCADE only where the children mean nothing without their parent.',
    },
    {
      kind: 'summary',
      points: [
        'A foreign key is a column whose values must match a primary key in another table. The database refuses links to rows that do not exist.',
        'In one-to-many, the foreign key goes on the "many" side, such as notes.author_id.',
        'Many-to-many needs a join table: one row per pair, with a primary key made of both columns.',
        'ON DELETE decides what happens to children when a parent is deleted: refuse (the default, or RESTRICT), CASCADE or SET NULL.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Storing an id in a column without a foreign key.', why: 'Nothing stops wrong ids, or rows left pointing at a deleted parent.', fix: 'Add REFERENCES to the column, so the database checks every link.' },
    { mistake: 'Using ON DELETE CASCADE everywhere.', why: 'Deleting one customer could quietly wipe out years of invoices.', fix: 'Choose per table. Use RESTRICT for records you must keep, and CASCADE only for rows that mean nothing alone.' },
    { mistake: 'Giving notes a single tag_id column for a many-to-many relationship.', why: 'Each note can then have only one tag.', fix: 'Use a join table, note_tags, with one row per note and tag pair.' },
  ],
  realWorld: [
    'A shop\'s order_items table has two foreign keys: one to orders and one to products.',
    'A "follows" table on a social site joins users to users: follower_id and followed_id both point at users.',
    'When an account is closed, teams decide table by table: CASCADE for private drafts, SET NULL for public comments, RESTRICT for invoices.',
  ],
  activities: [
    {
      kind: 'match',
      id: 'relationship-kinds',
      title: 'Which Kind of Relationship?',
      brief: 'Drop each pair of things onto the kind of relationship between them.',
      difficulty: 2,
      xp: 90,
      hints: [
        'Ask both ways round. Can one A have many B? Can one B have many A?',
        'If both answers are yes, it is many-to-many.',
        'If both answers are "at most one", it is one-to-one.',
      ],
      targets: [
        { id: 'one-many', label: 'One-to-many', detail: 'Foreign key on the "many" side' },
        { id: 'many-many', label: 'Many-to-many', detail: 'Needs a join table' },
        { id: 'one-one', label: 'One-to-one', detail: 'Foreign key that is also unique' },
      ],
      cards: [
        { id: 'c1', label: 'A customer and their orders', targetId: 'one-many', wrongFeedback: 'A customer has many orders, but each order has just one customer.' },
        { id: 'c2', label: 'A blog post and its comments', targetId: 'one-many', wrongFeedback: 'A post has many comments, but each comment belongs to one post.' },
        { id: 'c3', label: 'Students and the courses they take', targetId: 'many-many', wrongFeedback: 'A student takes many courses, and a course has many students.' },
        { id: 'c4', label: 'Notes and tags', targetId: 'many-many', wrongFeedback: 'A note has many tags, and a tag is on many notes.' },
        { id: 'c5', label: 'Actors and the films they appear in', targetId: 'many-many', wrongFeedback: 'An actor is in many films, and a film has many actors.' },
        { id: 'c6', label: 'A user and their one row of settings', targetId: 'one-one', wrongFeedback: 'Each user has at most one settings row, and each settings row belongs to one user.' },
      ],
    },
    {
      kind: 'code',
      id: 'follow-the-keys',
      title: 'Follow the Keys',
      brief: 'Four tables are modelled as arrays. Follow their foreign keys: from a user to their notes, from a note to its author, and through a join table to its tags.',
      difficulty: 2,
      xp: 70,
      hints: [
        'notesOf: one user has many notes, so use `filter`: `return notes.filter((n) => n.author_id === userId);`.',
        'authorName: a note has one author, so use `find`. `const author = users.find((u) => u.id === note.author_id);`. Then give back `author.name`.',
        'tagNames, step one: `const pairs = noteTags.filter((p) => p.note_id === noteId);`.',
        'tagNames, step two: start with `const names = [];` and loop over the pairs. Find the tag as in the lesson, then `names.push(tag.name);`.',
      ],
      starterCode: `const users = [{ id: 1, name: "Ada" }, { id: 2, name: "Grace" }];
const notes = [
  { id: 10, author_id: 1, title: "Recipes" },
  { id: 11, author_id: 2, title: "Trip" },
  { id: 12, author_id: 1, title: "Ideas" },
];
const tags = [{ id: 3, name: "food" }, { id: 5, name: "family" }];
const noteTags = [
  { note_id: 10, tag_id: 3 },
  { note_id: 10, tag_id: 5 },
  { note_id: 11, tag_id: 5 },
];

// 1. One-to-many: give back an array of all notes by this user.
function notesOf(userId) {
  // your code here
}

// 2. The other way: give back the name of the author of this note.
//    note is a row, such as { id: 10, author_id: 1, title: "Recipes" }.
function authorName(note) {
  // your code here
}

// 3. Many-to-many: give back an array with the names of the tags of this note.
//    First find its pairs in noteTags. Then look up each tag.
function tagNames(noteId) {
  // your code here
}

console.log(notesOf(1));            // Recipes and Ideas
console.log(authorName(notes[1]));  // Grace
console.log(tagNames(10));          // [ "food", "family" ]
`,
      tests: [
        dbCheck('t1', 'notesOf finds every note of a user', 'const got = notesOf(1); must(Array.isArray(got), "notesOf(1) gave back " + show(got) + ". It should be an array."); same("The list of titles by user 1", got.map((n) => n.title), ["Recipes", "Ideas"]);'),
        dbCheck('t2', 'authorName follows author_id to the user', 'gave("authorName(notes[1])", authorName(notes[1]), "Grace"); gave("authorName(notes[2])", authorName(notes[2]), "Ada");'),
        dbCheck('t3', 'tagNames goes through the join table', 'gave("tagNames(10)", tagNames(10), ["food", "family"]); gave("tagNames(11)", tagNames(11), ["family"]);'),
        dbCheck('t4', 'A note without tags gives an empty array', 'gave("tagNames(12)", tagNames(12), []);'),
      ],
      solution: `const users = [{ id: 1, name: "Ada" }, { id: 2, name: "Grace" }];
const notes = [
  { id: 10, author_id: 1, title: "Recipes" },
  { id: 11, author_id: 2, title: "Trip" },
  { id: 12, author_id: 1, title: "Ideas" },
];
const tags = [{ id: 3, name: "food" }, { id: 5, name: "family" }];
const noteTags = [
  { note_id: 10, tag_id: 3 },
  { note_id: 10, tag_id: 5 },
  { note_id: 11, tag_id: 5 },
];

function notesOf(userId) {
  return notes.filter((n) => n.author_id === userId);
}

function authorName(note) {
  const author = users.find((u) => u.id === note.author_id);
  return author.name;
}

function tagNames(noteId) {
  const names = [];
  const pairs = noteTags.filter((p) => p.note_id === noteId);
  for (const pair of pairs) {
    const tag = tags.find((t) => t.id === pair.tag_id);
    names.push(tag.name);
  }
  return names;
}

console.log(notesOf(1));
console.log(authorName(notes[1]));
console.log(tagNames(10));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'foreign-key-lab',
      title: 'Guard the Links',
      brief: 'Model a foreign key from notes to users. Refuse notes by authors who do not exist, and make deleteUser follow the RESTRICT, CASCADE and SET NULL rules.',
      difficulty: 3,
      xp: 160,
      hints: [
        'addNote: `users.find((u) => u.id === note.author_id)` gives undefined when there is no such author. Return "refused" then.',
        'deleteUser: first collect the user\'s notes with filter: `notes.filter((n) => n.author_id === id)`.',
        'RESTRICT: if that list has any notes, return "refused" before changing anything.',
        'CASCADE: `notes = notes.filter((n) => n.author_id !== id);`. SET NULL: loop over the user\'s notes and set `n.author_id = null`.',
        'For every rule that does not refuse, finish by removing the user: `users = users.filter((u) => u.id !== id);`.',
      ],
      starterCode: '// A small model of two tables. notes.author_id is a foreign key to users.id.\nlet users = [];\nlet notes = [];\n\n// reset() puts the tables back to how they started. The tests use it.\nfunction reset() {\n  users = [\n    { id: 1, name: "Ada" },\n    { id: 2, name: "Grace" },\n  ];\n  notes = [\n    { id: 10, author_id: 1, title: "Plan" },\n    { id: 11, author_id: 1, title: "Ideas" },\n    { id: 12, author_id: 2, title: "Bugs" },\n  ];\n}\nreset();\n\n// 1. addNote(note): store the note and return "ok", but only if a user\n//    with id note.author_id exists. Otherwise store nothing and\n//    return "refused".\nfunction addNote(note) {\n  notes.push(note);\n  return "ok";\n}\n\n// 2. deleteUser(id, rule): rule is "restrict", "cascade" or "set null".\n//    - "restrict": if any note has this author, change nothing and\n//      return "refused".\n//    - "cascade": delete the user\'s notes too.\n//    - "set null": keep the user\'s notes, with author_id set to null.\n//    Unless refused, remove the user and return "ok".\nfunction deleteUser(id, rule) {\n  users = users.filter((u) => u.id !== id);\n  return "ok";\n}\n\nconsole.log(addNote({ id: 20, author_id: 99, title: "Ghost" })); // should print refused\nreset();\nconsole.log(deleteUser(1, "restrict")); // should print refused\n',
      tests: [
        dbCheck('t1', 'A note by an existing author is stored and gives "ok"', 'reset(); gave("addNote with author 2", addNote({ id: 20, author_id: 2, title: "Fix" }), "ok"); same("The number of notes", notes.length, 4);'),
        dbCheck('t2', 'A note by author 99, who does not exist, is refused and not stored', 'reset(); gave("addNote with author 99", addNote({ id: 20, author_id: 99, title: "Ghost" }), "refused"); same("The number of notes", notes.length, 3);'),
        dbCheck('t3', 'RESTRICT refuses to delete Ada, who has notes, and changes nothing', 'reset(); gave("deleteUser(1, \\"restrict\\")", deleteUser(1, "restrict"), "refused"); same("The number of users", users.length, 2); same("The number of notes", notes.length, 3);'),
        dbCheck('t4', 'RESTRICT lets you delete a user who has no notes', 'reset(); users.push({ id: 3, name: "Alan" }); gave("deleteUser(3, \\"restrict\\")", deleteUser(3, "restrict"), "ok"); same("The list of users", users.map((u) => u.name), ["Ada", "Grace"]);'),
        dbCheck('t5', 'CASCADE deletes Ada and both her notes, and keeps Grace\'s note', 'reset(); gave("deleteUser(1, \\"cascade\\")", deleteUser(1, "cascade"), "ok"); same("The list of users", users.map((u) => u.name), ["Grace"]); same("The list of note ids", notes.map((n) => n.id), [12]);'),
        dbCheck('t6', 'SET NULL deletes Ada but keeps her notes, with author_id set to null', 'reset(); gave("deleteUser(1, \\"set null\\")", deleteUser(1, "set null"), "ok"); same("The list of users", users.map((u) => u.name), ["Grace"]); same("The list of author_ids", notes.map((n) => n.author_id), [null, null, 2]);'),
      ],
      solution: '// A small model of two tables. notes.author_id is a foreign key to users.id.\nlet users = [];\nlet notes = [];\n\nfunction reset() {\n  users = [\n    { id: 1, name: "Ada" },\n    { id: 2, name: "Grace" },\n  ];\n  notes = [\n    { id: 10, author_id: 1, title: "Plan" },\n    { id: 11, author_id: 1, title: "Ideas" },\n    { id: 12, author_id: 2, title: "Bugs" },\n  ];\n}\nreset();\n\nfunction addNote(note) {\n  const author = users.find((u) => u.id === note.author_id);\n  if (author === undefined) {\n    return "refused";\n  }\n  notes.push(note);\n  return "ok";\n}\n\nfunction deleteUser(id, rule) {\n  const theirNotes = notes.filter((n) => n.author_id === id);\n  if (rule === "restrict" && theirNotes.length > 0) {\n    return "refused";\n  }\n  if (rule === "cascade") {\n    notes = notes.filter((n) => n.author_id !== id);\n  }\n  if (rule === "set null") {\n    for (const n of theirNotes) {\n      n.author_id = null;\n    }\n  }\n  users = users.filter((u) => u.id !== id);\n  return "ok";\n}\n\nconsole.log(addNote({ id: 20, author_id: 99, title: "Ghost" }));\nreset();\nconsole.log(deleteUser(1, "restrict"));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'relationships-check',
      title: 'Keys That Point',
      brief: 'Predict what foreign keys allow, and pick the right design for each relationship.',
      difficulty: 3,
      xp: 120,
      passThreshold: 0.8,
      hints: ['A foreign key must point at a row that exists.', 'Follow every CASCADE: children can have children too.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'The users table holds users 1, 2 and 3. notes.author_id REFERENCES users (id). Which INSERT is refused?',
          code: '-- A\nINSERT INTO notes (author_id, title) VALUES (3, \'Todo\');\n-- B\nINSERT INTO notes (author_id, title) VALUES (4, \'Ideas\');',
          codeLanguage: 'sql',
          options: [
            { id: 'a', text: 'A', feedback: 'User 3 exists, so this link is fine.' },
            { id: 'b', text: 'B' },
            { id: 'c', text: 'Both', feedback: 'Only one of them points at a user that does not exist.' },
            { id: 'd', text: 'Neither', feedback: 'There is no user 4. The foreign key refuses a link to a row that does not exist.' },
          ],
          correct: ['b'],
          explanation: 'B points at user 4, who does not exist, so it breaks referential integrity. A points at user 3, who does.',
        },
        {
          id: 'q2', type: 'choice', style: 'concept',
          prompt: 'One user writes many notes. Where does the foreign key go?',
          options: [
            { id: 'a', text: 'In notes: an author_id column that points at users.id' },
            { id: 'b', text: 'In users: a note_id column', feedback: 'One column can hold only one note id, but a user has many notes.' },
            { id: 'c', text: 'In users: a column listing note ids, such as \'10,11,12\'', feedback: 'That is a list in one column. The database cannot check or search it properly.' },
          ],
          correct: ['a'],
          explanation: 'In one-to-many, the foreign key goes on the "many" side. Each note holds exactly one author_id.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'Students can join many clubs, and each club has many students. How should you store who is in which club?',
          options: [
            { id: 'a', text: 'A join table memberships (student_id, club_id), with both columns as the primary key' },
            { id: 'b', text: 'A club_id column in students', feedback: 'Then each student could join only one club.' },
            { id: 'c', text: 'A student_id column in clubs', feedback: 'Then each club could have only one student.' },
          ],
          correct: ['a'],
          explanation: 'Many-to-many needs a join table: one row per student and club pair. The two-column primary key stops the same pair being stored twice.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'Invoices point at customers. By law, invoices must be kept for years. Which ON DELETE should invoices.customer_id use?',
          options: [
            { id: 'a', text: 'RESTRICT: refuse to delete a customer who still has invoices' },
            { id: 'b', text: 'CASCADE', feedback: 'Deleting a customer would then wipe out invoices you are required to keep.' },
            { id: 'c', text: 'SET NULL', feedback: 'The invoices would stay, but nobody would know which customer they belong to.' },
          ],
          correct: ['a'],
          explanation: 'RESTRICT, or the default NO ACTION, keeps the records safe. You would have to deal with the invoices on purpose first.',
        },
        {
          id: 'q5', type: 'choice', style: 'code-reading',
          prompt: 'User 7 has 3 notes. Each of those notes has 2 rows in note_tags. Both foreign keys use ON DELETE CASCADE. How many rows does this remove in total?',
          code: 'DELETE FROM users WHERE id = 7;',
          codeLanguage: 'sql',
          options: [
            { id: 'a', text: '10: the user, 3 notes and 6 note_tags rows' },
            { id: 'b', text: '1: just the user', feedback: 'CASCADE deletes the children too, and their children.' },
            { id: 'c', text: '4: the user and 3 notes', feedback: 'Deleting the notes cascades again, into note_tags.' },
          ],
          correct: ['a'],
          explanation: 'Each CASCADE leads to the next: 1 user, then 3 notes, then 3 × 2 = 6 note_tags rows. That is 10 rows from one small DELETE.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'comments.author_id is `bigint NOT NULL REFERENCES users (id) ON DELETE SET NULL`. A user who wrote comments is deleted. What happens?',
          options: [
            { id: 'a', text: 'The delete is refused: SET NULL would break the NOT NULL rule.' },
            { id: 'b', text: 'The comments keep their author_id.', feedback: 'Then they would point at a user who no longer exists. That is never allowed.' },
            { id: 'c', text: 'The comments are deleted instead.', feedback: 'Only CASCADE deletes children. SET NULL tries to set the column to NULL.' },
          ],
          correct: ['a'],
          explanation: 'SET NULL needs a column that allows NULL. Here it cannot, so the whole delete fails. Drop NOT NULL from author_id to make SET NULL work.',
        },
      ],
    },
  ],
  masteryRequires: ['foreign-key-lab', 'relationships-check'],
};

/* ================================================================== */
/* db.normalisation                                                     */
/* ================================================================== */

const normalisation: Lesson = {
  estimatedMinutes: 55,
  objectives: [
    { id: 'o1', text: 'Spot update, insert and delete anomalies in a table that repeats facts.' },
    { id: 'o2', text: 'Explain first, second and third normal form in plain words.' },
    { id: 'o3', text: 'Split a wide spreadsheet into linked tables, so each fact is stored once.' },
    { id: 'o4', text: 'Decide when copying a fact on purpose is worth it, and how to keep the copy honest.' },
  ],
  newTerms: [
    { term: 'normalisation', plain: 'Arranging tables so that each fact is stored in exactly one place.' },
    { term: 'anomaly', plain: 'A problem caused by storing the same fact in several places, such as two rows that disagree.' },
    { term: 'normal form', plain: 'One step of a checklist for good tables. First, second and third normal form each add one rule.' },
    { term: 'first normal form', plain: 'Every cell holds one value: no lists in a cell and no repeated columns. Often written 1NF.' },
    { term: 'second normal form', plain: 'In first normal form, and every column depends on the whole key, not just part of it. Often written 2NF.' },
    { term: 'third normal form', plain: 'In second normal form, and no column depends on another column that is not the key. Often written 3NF.' },
    { term: 'denormalisation', plain: 'Copying a fact into a second place on purpose, usually for speed, and accepting the work of keeping it in step.' },
    { term: 'single source of truth', plain: 'The one place that holds the real value of a fact. Every copy can be rebuilt from it.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'One address book, not addresses on every letter',
      intro: 'Imagine writing a friend\'s full address on every letter you keep a copy of. When she moves, all those copies are wrong. One address book is better. Tables work the same way.',
      pairs: [
        { icon: '📒', everyday: 'One address book, one page per friend', idea: 'A customers table: each fact stored once' },
        { icon: '✉️', everyday: 'A letter that just says "to friend 7"', idea: 'An order that stores only customer_id' },
        { icon: '🏠', everyday: 'A friend moves, and you change one page', idea: 'One UPDATE, in one place' },
        { icon: '📮', everyday: 'Her address copied onto fifty old letters', idea: 'The same fact in many rows: an [[anomaly]] waiting to happen' },
        { icon: '📌', everyday: 'A note on the cover: "47 letters sent this year"', idea: 'A count stored on purpose, for speed: [[denormalisation]]' },
      ],
      limits: 'You can always recount real letters. A stored count in a database goes wrong silently if one change forgets to update it.',
    },
    {
      kind: 'text',
      heading: 'One fact, one place',
      body: '[[normalisation|Normalisation]] means arranging tables so that each fact is stored exactly once. You have already started: linking tables with foreign keys instead of copying details is the heart of it.\n\nWhen the same fact sits in several rows, the copies can disagree. These problems are called [[anomaly|anomalies]]. Here is a sheet that a small shop might keep.',
    },
    {
      kind: 'code',
      heading: 'One wide sheet of orders',
      language: 'text',
      code: 'order_id | customer | email             | address     | product | price | qty\n---------+----------+-------------------+-------------+---------+-------+----\n1001     | Ada      | ada@example.com   | 1 Mill Lane | Mug     | 8     | 2\n1001     | Ada      | ada@example.com   | 1 Mill Lane | Lamp    | 25    | 1\n1002     | Ada      | ada@example.com   | 1 Mill Lane | Mug     | 8     | 1\n1003     | Grace    | grace@example.com | 9 Bay Road  | Lamp    | 25    | 3',
      caption: 'Ada\'s email and address appear three times. The mug\'s price and the lamp\'s price each appear twice.',
    },
    {
      kind: 'steps',
      heading: 'Three anomalies',
      steps: [
        { title: 'Update anomaly', detail: 'Ada moves. Someone changes two of her three rows. Now the sheet holds two addresses for Ada, and nobody knows which one is true.' },
        { title: 'Insert anomaly', detail: 'A new customer signs up but has not ordered yet. There is nowhere to put them without inventing an order. The same goes for a new product nobody has bought.' },
        { title: 'Delete anomaly', detail: 'Grace cancels order 1003, and its row is removed. Her email and address vanish with it, because that was the only place they were stored.' },
      ],
    },
    {
      kind: 'trace',
      heading: 'An update anomaly, step by step',
      intro: 'Two rows both store Ada\'s city. Watch what happens when a program changes only the first one it finds.',
      code: 'const rows = [\n  { order_id: 1001, customer: "Ada", city: "Leeds" },\n  { order_id: 1002, customer: "Ada", city: "Leeds" },\n];\nconst first = rows.find((r) => r.customer === "Ada");\nfirst.city = "York";\nconsole.log(rows[0].city);\nconsole.log(rows[1].city);',
      steps: [
        { line: 1, say: 'Two order rows. Both carry a copy of Ada\'s city.', vars: { rows: '[ 1001 Ada Leeds, 1002 Ada Leeds ]' } },
        { line: 5, say: '`find` gives back the first row for Ada: order 1001. `first` points at that same object.', vars: { rows: '[ 1001 Ada Leeds, 1002 Ada Leeds ]', first: '→ 1001 Ada Leeds' } },
        { line: 6, say: 'Ada has moved to York. Only the row that `first` points at is changed.', vars: { rows: '[ 1001 Ada York, 1002 Ada Leeds ]', first: '→ 1001 Ada York' } },
        { line: 7, say: 'Order 1001 says York.', vars: { rows: '[ 1001 Ada York, 1002 Ada Leeds ]', first: '→ 1001 Ada York' }, out: 'York' },
        { line: 8, say: 'Order 1002 still says Leeds. The data now disagrees with itself. With one customers row, this could not happen.', vars: { rows: '[ 1001 Ada York, 1002 Ada Leeds ]', first: '→ 1001 Ada York' }, out: 'Leeds' },
      ],
    },
    {
      kind: 'text',
      heading: 'Normal forms in plain words',
      body: 'The [[normal form|normal forms]] are a checklist, numbered 1, 2 and 3. Each one includes the rules before it.\n\n- **[[first normal form|First normal form]] (1NF):** every cell holds one value. No lists in a cell, such as "Mug, Lamp". No repeated columns, such as product1, product2, product3. Every row can be found by its key.\n- **[[second normal form|Second normal form]] (2NF):** every column depends on the **whole** key. This matters when the key has two columns.\n- **[[third normal form|Third normal form]] (3NF):** no column depends on another column that is not the key.\n\nA famous way to remember it: every column must depend on "the key, the whole key, and nothing but the key".',
    },
    {
      kind: 'text',
      heading: 'What does "depends on" mean?',
      body: 'Ask this question about a column: **what do I need to know to be sure of this value?**\n\nTake the wide sheet. Order 1001 has two rows, so order_id alone does not pick out one row. You need order_id and product together. That pair is the key.\n\nNow ask the question for each other column. If half of the key is enough, the column breaks the second rule. If a column outside the key is enough, it breaks the third.',
    },
    {
      kind: 'steps',
      heading: 'The question, asked of four columns',
      steps: [
        { title: 'qty', detail: 'How many mugs are in order 1001? You need the order **and** the product. That is the whole key, so qty is in the right table.' },
        { title: 'price', detail: 'What does a mug cost? You only need the product. That is half of the key, so this breaks 2NF.' },
        { title: 'customer', detail: 'Who placed order 1001? You only need the order. That is the other half, so this breaks 2NF too.' },
        { title: 'email', detail: 'Which email belongs to Ada? You only need the customer, and customer is not in the key. In a table with one row per order, this breaks 3NF.' },
      ],
    },
    {
      kind: 'pipeline',
      heading: 'Splitting the sheet, one rule at a time',
      intro: 'Start from an even messier version of the shop\'s sheet, and apply each rule in turn. Some columns are left out of the pictures to keep them narrow.',
      stages: [
        { name: 'The start: a list in a cell', detail: 'Order 1001 crams two products into one cell. You cannot search or count them properly.', view: 'order_id | customer | email           | items\n1001     | Ada      | ada@example.com | Mug x2, Lamp x1\n1002     | Ada      | ada@example.com | Mug x1' },
        { name: '1NF: one value per cell', detail: 'Give each product its own row. The key is now two columns together: (order_id, product). This is the wide sheet from before.', view: 'order_id | customer | email           | product | price | qty\n1001     | Ada      | ada@example.com | Mug     | 8     | 2\n1001     | Ada      | ada@example.com | Lamp    | 25    | 1' },
        { name: '2NF: the whole key', detail: 'customer, email and address depend only on order_id. price depends only on product. Only qty needs both. So each part moves to its own table.', view: 'orders      (order_id, customer, email, address)\nproducts    (product, price)\norder_items (order_id, product, qty)' },
        { name: '3NF: nothing but the key', detail: 'In orders, email and address depend on the customer, not on the order. So customers get their own table, and orders keep just customer_id.', view: 'customers (id, name, email, address)\norders    (id, customer_id)' },
        { name: 'The result', detail: 'Four linked tables. Each fact is stored once, and foreign keys tie them together.', view: 'customers   (id, name, email, address)\nproducts    (id, name, price_cents)\norders      (id, customer_id → customers.id)\norder_items (order_id → orders.id,\n             product_id → products.id,\n             qty, unit_price_cents)\n            primary key (order_id, product_id)' },
      ],
    },
    {
      kind: 'text',
      heading: 'Two prices that are not a copy',
      body: 'Look again at the result. products has price_cents, and order_items has unit_price_cents. Is that the same fact twice? No.\n\n- products.price_cents is **today\'s** price.\n- order_items.unit_price_cents is the price the customer **paid**.\n\nWhen the mug costs 9 tomorrow, Ada\'s old order must still say 8. These are two different facts that happen to match today. Before you remove a "duplicate", ask whether it is really the same fact.',
    },
    {
      kind: 'text',
      heading: 'Copying on purpose',
      body: 'Sometimes a team copies a fact on purpose, for speed. A posts table might keep a comment_count column. Then showing a page does not mean counting thousands of comments every time. This is [[denormalisation]].\n\nIt is fine when you follow two rules:\n\n- Keep a [[single source of truth]]. Here, the comments table is the truth. comment_count is only a copy, and you can always rebuild it by counting.\n- Update the copy every time the truth changes. Otherwise the two drift apart.\n\nNormalise first. Only copy a fact once you have measured a real speed problem.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Every copy must be kept in step, forever',
      body: 'Copying a customer\'s email into each order feels convenient. But every copy needs updating whenever the email changes, by every program, forever. Store the fact once, and link to it.',
    },
    {
      kind: 'code',
      heading: 'For the exercise: find it, or make it',
      language: 'js',
      code: `const cities = [];

for (const name of ["Leeds", "York", "Leeds"]) {
  let city = cities.find((c) => c.name === name);
  if (city === undefined) {                       // first time we see it
    city = { id: cities.length + 1, name: name };
    cities.push(city);
  }
  console.log(name + " has id " + city.id);
}
// Leeds has id 1
// York has id 2
// Leeds has id 1`,
      caption: 'This is how repeated facts become one row each. Look first. Only make a new row when there is none. The list grows by one each time, so `cities.length + 1` gives the ids 1, 2, 3.',
    },
    {
      kind: 'summary',
      points: [
        'Normalisation stores each fact in exactly one place.',
        'Repeated facts cause anomalies: copies that disagree (update), facts with nowhere to go (insert) and facts lost by accident (delete).',
        '1NF: one value per cell. 2NF: depend on the whole key. 3NF: depend on nothing but the key.',
        'The price paid and today\'s price are different facts, so storing both is not duplication.',
        'Copy a fact on purpose only for real speed needs, and keep one source of truth that the copy can be rebuilt from.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Copying a customer\'s email or address into every order "to save a lookup".', why: 'When the customer changes it, some copies get missed, and the data disagrees with itself.', fix: 'Store it once in customers. Orders keep only customer_id.' },
    { mistake: 'Showing old orders with the product\'s current price.', why: 'Prices change, so old receipts would change too.', fix: 'Store the price paid on each order line, such as unit_price_cents.' },
    { mistake: 'Adding a stored count, then forgetting to update it in one place.', why: 'The copy drifts away from the truth, and nothing warns you.', fix: 'Update the copy everywhere the truth changes, and keep a way to rebuild it by counting.' },
  ],
  realWorld: [
    'Shops store the price paid on each order line, so changing a price never rewrites old receipts.',
    'Social sites often store like counts on each post, and recount them now and then to fix any drift.',
    'Moving a business from spreadsheets into a database usually starts by splitting one wide sheet into several linked tables.',
  ],
  activities: [
    {
      kind: 'match',
      id: 'anomaly-match',
      title: 'Name That Anomaly',
      brief: 'Each story comes from a table that repeats facts. Drop it onto the kind of anomaly it shows.',
      difficulty: 2,
      xp: 90,
      hints: [
        'Copies that disagree after a change: update.',
        'A fact with nowhere to go: insert.',
        'A fact that disappears along with something else: delete.',
      ],
      targets: [
        { id: 'update', label: 'Update anomaly', detail: 'Copies disagree after a change' },
        { id: 'insert', label: 'Insert anomaly', detail: 'A fact has nowhere to go' },
        { id: 'delete', label: 'Delete anomaly', detail: 'A fact is lost by accident' },
      ],
      cards: [
        { id: 'c1', label: 'Ada moves, and only some of her order rows get the new address', targetId: 'update', wrongFeedback: 'The fact was changed in some copies but not others.' },
        { id: 'c2', label: 'A product\'s name is corrected on one order line but not the others', targetId: 'update', wrongFeedback: 'Several copies of one fact now disagree.' },
        { id: 'c3', label: 'You cannot add a new product until someone orders it', targetId: 'insert', wrongFeedback: 'The product\'s details have nowhere to live on their own.' },
        { id: 'c4', label: 'A customer signs up, but there is no row for them until they buy something', targetId: 'insert', wrongFeedback: 'A real fact cannot be stored without inventing another one.' },
        { id: 'c5', label: 'Removing Grace\'s only order also removes her email address', targetId: 'delete', wrongFeedback: 'Removing one thing took an unrelated fact with it.' },
        { id: 'c6', label: 'Removing the last order of the teapot loses the teapot\'s price', targetId: 'delete', wrongFeedback: 'The price was only stored inside order rows, so it went with them.' },
      ],
    },
    {
      kind: 'code',
      id: 'living-with-copies',
      title: 'Living with Copies',
      brief: 'See what repeated facts cost. Count the copies, change every one of them, and rebuild a stored count from the truth.',
      difficulty: 1,
      xp: 60,
      hints: [
        'copiesOf: keep the rows with this customer, and count them: `return rows.filter((r) => r.customer === customer).length;`.',
        'moveCustomer: loop over the rows. When `r.customer === customer`, set `r.city = newCity;`.',
        'recount: the comments are the truth. `post.comment_count = comments.filter((c) => c.post_id === post.id).length;`.',
      ],
      starterCode: `const orders = [
  { id: 1001, customer: "Ada", city: "Leeds" },
  { id: 1002, customer: "Grace", city: "Bath" },
  { id: 1003, customer: "Ada", city: "Leeds" },
];
const post = { id: 7, title: "Hello", comment_count: 5 };
const comments = [
  { id: 1, post_id: 7 },
  { id: 2, post_id: 8 },
  { id: 3, post_id: 7 },
];

// 1. In how many rows is this customer's city stored? Give back the number.
function copiesOf(rows, customer) {
  // your code here
}

// 2. The customer moves. Change the city in EVERY row of this customer.
function moveCustomer(rows, customer, newCity) {
  // your code here
}

// 3. post.comment_count is a copy, and it is wrong. Count the comments
//    whose post_id is post.id, and store that number in post.comment_count.
function recount(post, comments) {
  // your code here
}

console.log(copiesOf(orders, "Ada"));     // 2
moveCustomer(orders, "Ada", "York");
console.log(orders[0].city, orders[2].city);   // York York
recount(post, comments);
console.log(post.comment_count);          // 2
`,
      tests: [
        dbCheck('t1', 'copiesOf counts the rows of one customer', 'const r = [{ customer: "Kim", city: "A" }, { customer: "Lee", city: "B" }, { customer: "Kim", city: "A" }, { customer: "Kim", city: "A" }]; gave("With three rows for Kim, copiesOf(rows, \\"Kim\\")", copiesOf(r, "Kim"), 3); gave("With no row for Ann, copiesOf(rows, \\"Ann\\")", copiesOf(r, "Ann"), 0);'),
        dbCheck('t2', 'moveCustomer changes every copy', 'const r = [{ customer: "Kim", city: "A" }, { customer: "Lee", city: "B" }, { customer: "Kim", city: "A" }]; moveCustomer(r, "Kim", "C"); same("After Kim moves to C, the city in the first row", r[0].city, "C"); same("The city in the last row, which is also Kim\'s,", r[2].city, "C");'),
        dbCheck('t3', 'moveCustomer leaves other customers alone', 'const r = [{ customer: "Kim", city: "A" }, { customer: "Lee", city: "B" }]; moveCustomer(r, "Kim", "C"); same("The city of Lee, who did not move,", r[1].city, "B"); same("The city of Kim", r[0].city, "C");'),
        dbCheck('t4', 'recount rebuilds comment_count from the comments', 'const p = { id: 1, comment_count: 99 }; recount(p, [{ id: 1, post_id: 1 }, { id: 2, post_id: 2 }, { id: 3, post_id: 1 }, { id: 4, post_id: 1 }]); same("For a post with 3 comments, comment_count", p.comment_count, 3);'),
      ],
      solution: `const orders = [
  { id: 1001, customer: "Ada", city: "Leeds" },
  { id: 1002, customer: "Grace", city: "Bath" },
  { id: 1003, customer: "Ada", city: "Leeds" },
];
const post = { id: 7, title: "Hello", comment_count: 5 };
const comments = [
  { id: 1, post_id: 7 },
  { id: 2, post_id: 8 },
  { id: 3, post_id: 7 },
];

function copiesOf(rows, customer) {
  return rows.filter((r) => r.customer === customer).length;
}

function moveCustomer(rows, customer, newCity) {
  for (const r of rows) {
    if (r.customer === customer) {
      r.city = newCity;
    }
  }
}

function recount(post, comments) {
  post.comment_count = comments.filter((c) => c.post_id === post.id).length;
}

console.log(copiesOf(orders, "Ada"));
moveCustomer(orders, "Ada", "York");
console.log(orders[0].city, orders[2].city);
recount(post, comments);
console.log(post.comment_count);
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'split-lab',
      title: 'Split the Sheet',
      brief: 'A shop\'s orders arrive as one wide sheet that repeats customer details. Write `split(rows)` to turn it into a customers table and an orders table, with each customer stored once.',
      difficulty: 3,
      xp: 160,
      hints: [
        'Make two empty arrays, customers and orders, then loop over the rows with `for (const row of rows)`.',
        'For each row, look for the customer by email: `customers.find((c) => c.email === row.email)`.',
        'If there is none, make one with `id: customers.length + 1` and push it. That gives ids 1, 2, 3 in first-seen order.',
        'Then push an order: `{ id: row.order_id, customer_id: customer.id, item: row.item }`. Finish with `return { customers: customers, orders: orders };`.',
      ],
      starterCode: '// One wide sheet: each row repeats the customer\'s email and name.\nconst sheet = [\n  { order_id: 1001, email: "ada@example.com", name: "Ada", item: "Mug" },\n  { order_id: 1002, email: "grace@example.com", name: "Grace", item: "Lamp" },\n  { order_id: 1003, email: "ada@example.com", name: "Ada", item: "Desk" },\n  { order_id: 1004, email: "alan@example.com", name: "Alan", item: "Mug" },\n];\n\n// split(rows) gives back an object with two tables:\n//   customers: one row per email, as { id, email, name }.\n//              ids are 1, 2, 3, ... in the order each email first appears.\n//   orders:    one row per order, as { id, customer_id, item }.\n//              id is the order_id. No email or name in here!\n// Do not change the rows you are given.\nfunction split(rows) {\n  // your code here\n  return { customers: [], orders: [] };\n}\n\nconst tables = split(sheet);\nconsole.log(tables.customers.length); // should print 3\nconsole.log(tables.orders.length);    // should print 4\n',
      tests: [
        dbCheck('t1', 'Each customer is stored once: 3 customers from 4 orders', 'same("The number of customers", split(sheet).customers.length, 3);'),
        dbCheck('t2', 'Customers get ids 1, 2, 3 in first-seen order: Ada, Grace, Alan', 'same("customers", split(sheet).customers, [{ id: 1, email: "ada@example.com", name: "Ada" }, { id: 2, email: "grace@example.com", name: "Grace" }, { id: 3, email: "alan@example.com", name: "Alan" }]);'),
        dbCheck('t3', 'There are 4 orders, each with id, customer_id and item, and no copied email or name', 'const o = split(sheet).orders; same("The number of orders", o.length, 4); o.forEach((x) => { must(x.email === undefined && x.name === undefined, "This order still holds a copy of the customer: " + show(x)); must(typeof x.id === "number" && typeof x.customer_id === "number" && typeof x.item === "string", "An order is " + show(x) + ". It needs an id, a customer_id and an item."); });'),
        dbCheck('t4', 'Order 1003 (the desk) points at Ada, customer 1', 'const o = split(sheet).orders.find((x) => x.id === 1003); must(o !== undefined, "There is no order with id 1003."); same("The customer_id of order 1003", o.customer_id, 1); same("The item of order 1003", o.item, "Desk");'),
        dbCheck('t5', 'An empty sheet gives two empty tables', 'gave("split([])", split([]), { customers: [], orders: [] });'),
        dbCheck('t6', 'The sheet itself is not changed', 'split(sheet); same("The number of rows in the sheet", sheet.length, 4); same("The first row of the sheet", sheet[0], { order_id: 1001, email: "ada@example.com", name: "Ada", item: "Mug" });'),
      ],
      solution: '// One wide sheet: each row repeats the customer\'s email and name.\nconst sheet = [\n  { order_id: 1001, email: "ada@example.com", name: "Ada", item: "Mug" },\n  { order_id: 1002, email: "grace@example.com", name: "Grace", item: "Lamp" },\n  { order_id: 1003, email: "ada@example.com", name: "Ada", item: "Desk" },\n  { order_id: 1004, email: "alan@example.com", name: "Alan", item: "Mug" },\n];\n\nfunction split(rows) {\n  const customers = [];\n  const orders = [];\n  for (const row of rows) {\n    let customer = customers.find((c) => c.email === row.email);\n    if (customer === undefined) {\n      customer = { id: customers.length + 1, email: row.email, name: row.name };\n      customers.push(customer);\n    }\n    orders.push({ id: row.order_id, customer_id: customer.id, item: row.item });\n  }\n  return { customers: customers, orders: orders };\n}\n\nconst tables = split(sheet);\nconsole.log(tables.customers.length);\nconsole.log(tables.orders.length);\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'normalisation-check',
      title: 'Find the Repeated Fact',
      brief: 'Spot anomalies and broken normal forms, and decide when a copy is fine.',
      difficulty: 3,
      xp: 120,
      passThreshold: 0.8,
      hints: ['Ask what each column really depends on.', 'The key, the whole key, and nothing but the key.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'A table stores each product\'s price only inside order rows. The last order for the teapot is removed, and the teapot\'s price is gone. Which anomaly is this?',
          options: [
            { id: 'a', text: 'A delete anomaly' },
            { id: 'b', text: 'An update anomaly', feedback: 'Nothing was changed. A fact was lost because a row was removed.' },
            { id: 'c', text: 'An insert anomaly', feedback: 'That is when a fact has nowhere to go. Here a fact disappeared.' },
          ],
          correct: ['a'],
          explanation: 'Removing one thing (an order) took an unrelated fact (the price) with it. A products table fixes this.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'Which normal form does this table break?',
          code: 'customers\nid | name | phone_numbers\n 1 | Ada  | 0123 456, 0789 012\n 2 | Alan | 0345 678',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: 'First normal form: one cell holds a list' },
            { id: 'b', text: 'Second normal form', feedback: 'Check the first rule before the others: does every cell hold one value?' },
            { id: 'c', text: 'None: it is fine', feedback: 'Ada\'s cell holds two phone numbers. You cannot search or check them properly.' },
          ],
          correct: ['a'],
          explanation: 'A list in a cell breaks 1NF. Give phone numbers their own table, with one row per number and a customer_id.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading',
          prompt: 'The key of order_items is (order_id, product_id) together. Which column breaks second normal form?',
          code: 'order_items (order_id, product_id, qty, product_name)',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: 'product_name' },
            { id: 'b', text: 'qty', feedback: 'qty needs both: how many of this product in this order. It depends on the whole key.' },
            { id: 'c', text: 'order_id', feedback: 'order_id is part of the key itself.' },
          ],
          correct: ['a'],
          explanation: 'product_name depends only on product_id, which is half the key. It belongs in the products table.',
        },
        {
          id: 'q4', type: 'choice', style: 'code-reading',
          prompt: 'The key of orders is id. Which column breaks third normal form?',
          code: 'orders (id, customer_id, customer_email, placed_on)',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: 'customer_email: it depends on customer_id, not on the order' },
            { id: 'b', text: 'placed_on', feedback: 'The day an order was placed is a fact about the order itself.' },
            { id: 'c', text: 'customer_id', feedback: 'customer_id is the foreign key that links the order to its customer. That is how it should be.' },
          ],
          correct: ['a'],
          explanation: 'customer_email depends on another column that is not the key. It belongs in customers, once.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'products has price_cents. Someone wants to drop unit_price_cents from order_items, because "the price is already in products". Is that a good idea?',
          options: [
            { id: 'a', text: 'No. One is today\'s price and the other is the price paid. They are different facts.' },
            { id: 'b', text: 'Yes. Storing a price twice is duplication.', feedback: 'They only match until the price changes. Old orders must keep the price that was paid.' },
            { id: 'c', text: 'Yes, as long as prices never change.', feedback: 'Prices do change, and old receipts must not change with them.' },
          ],
          correct: ['a'],
          explanation: 'Before removing a "copy", ask whether it is the same fact. The price paid is a fact about the order line.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'posts keeps a comment_count column for speed. A bug added comments without updating it, so the count is now wrong. What is the right way to fix it?',
          options: [
            { id: 'a', text: 'Recount from the comments table, which is the source of truth, and fix the bug.' },
            { id: 'b', text: 'Trust comment_count and remove the extra comments.', feedback: 'The count is only a copy. The comments themselves are the truth.' },
            { id: 'c', text: 'Add a second count column to check the first.', feedback: 'That is one more copy to keep in step, not a fix.' },
          ],
          correct: ['a'],
          explanation: 'A deliberate copy must always be rebuildable from its single source of truth.',
        },
      ],
    },
  ],
  masteryRequires: ['split-lab', 'normalisation-check'],
};

/** Lessons keyed by topic id. */
export const dbSqlLessons: Record<TopicId, Lesson> = {
  'db.relational': relational,
  'db.sql-basics': sqlBasics,
  'db.postgres': postgres,
  'db.design': design,
  'db.relationships': relationships,
  'db.normalisation': normalisation,
};
