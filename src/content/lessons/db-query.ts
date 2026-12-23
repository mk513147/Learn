import type { Lesson, TopicId } from '../types';

/**
 * Lessons for: db.joins, db.indexes, db.query-execution, db.migrations, db.pooling, db.backups.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). Each
 * lesson only uses ideas from its own topic and its prerequisites; `npm test`
 * checks this, and runs every trace and code lab.
 *
 * Prerequisite chains worth knowing while editing:
 * - joins → indexes → query-execution sit on relationships → design →
 *   sql-basics → relational → fund.objects / fund.arrays. No web module, so
 *   "server" and "request" are avoided. PostgreSQL itself (db.postgres) is NOT
 *   in this chain, so indexes and query-execution define it as a new word.
 *   No fund.data-structures or fund.algorithms: no Map, and no "binary search".
 * - migrations sits on design only: no foreign keys, no indexes, no Git, no
 *   "production" or "deploy".
 * - pooling adds be.node-architecture (event loop, callbacks, setTimeout,
 *   queues) but not promises, async/await or try/catch/finally. Its labs use
 *   callbacks, which node-postgres really supports.
 * - backups sits on postgres only: no "server" (said as "machine"), no
 *   "primary key", no "replica" (said as "a live copy").
 */

/* ================================================================== */
/* db.joins                                                             */
/* ================================================================== */

const joins: Lesson = {
  estimatedMinutes: 35,
  objectives: [
    { id: 'o1', text: 'Predict which rows an INNER JOIN and a LEFT JOIN give back.' },
    { id: 'o2', text: 'Write a JOIN whose ON condition matches a foreign key with the primary key it points to.' },
    { id: 'o3', text: 'Explain why joins repeat rows, and count joined rows correctly with GROUP BY.' },
    { id: 'o4', text: 'Spot the N+1 problem in code, and replace the loop of queries with one or two queries.' },
  ],
  newTerms: [
    { term: 'JOIN', plain: 'The part of a query that combines rows from two tables wherever a condition matches, such as a note and its author.', concept: 'joins' },
    { term: 'ON', plain: 'The condition after a JOIN that says which rows belong together, such as users.id = notes.author_id.' },
    { term: 'INNER JOIN', plain: 'A join that keeps only the rows that found a match in both tables. A plain JOIN means INNER JOIN.' },
    { term: 'LEFT JOIN', plain: 'A join that keeps every row of the first (left) table. Where nothing matches, the other table\'s columns are NULL.' },
    { term: 'alias', plain: 'A short nickname for a table inside one query, such as u for users. It only lasts for that query.' },
    { term: 'N+1 problem', plain: 'Running one query for a list, then one more query for every item in it. With 100 items, that is 101 queries instead of one or two.' },
    { term: 'round trip', plain: 'One message from your program to the database and the answer coming back. Each one takes time, however small the query.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A join is like seating guests at a wedding',
      intro: 'At a wedding you have two lists. One says which table each guest sits at. The other describes each table. To seat people, you match the two lists by table number.',
      pairs: [
        { icon: '📋', everyday: 'The guest list: each name with a table number', idea: 'The notes table: each note with an author_id' },
        { icon: '🪑', everyday: 'The table plan: each table number and its host', idea: 'The users table: each id and a name' },
        { icon: '🔍', everyday: 'Matching each guest\'s number to a table on the plan', idea: 'A [[JOIN]] with [[ON]] users.id = notes.author_id' },
        { icon: '✂️', everyday: 'A list of only the guests who have a table', idea: 'An [[INNER JOIN]]: only rows that match' },
        { icon: '📝', everyday: 'Every guest, with "no table yet" where nothing matches', idea: 'A [[LEFT JOIN]]: every left row, with NULL where nothing matches' },
      ],
      limits: 'You would match guests one by one, in order. A database picks its own, often much faster, way to match rows. Also, a join changes neither table. It builds a new set of rows just for your answer.',
    },
    {
      kind: 'text',
      heading: 'Why you need joins',
      body: 'Good table design keeps each fact in one place. A note does not store its author\'s name. It stores author_id, a foreign key that points at a row in users.\n\nThat keeps the data tidy, but a page wants "Shopping list, by Ada". The title lives in one table and the name in another. A **[[JOIN]]** puts them back together in a single query.',
    },
    {
      kind: 'code',
      heading: 'The two tables used in this lesson',
      language: 'text',
      code: 'users                 notes\nid  name              id  title           author_id\n──  ─────             ──  ──────────────  ─────────\n1   Ada               10  Shopping list   1\n2   Grace             11  Ideas           1\n3   Linus             12  Recipes         2',
      caption: 'Ada wrote two notes, Grace wrote one, and Linus has not written any yet.',
    },
    {
      kind: 'code',
      heading: 'Your first join',
      language: 'sql',
      code: '-- each note, with the name of its author\nSELECT notes.title, users.name\nFROM notes\nJOIN users ON users.id = notes.author_id;\n\n-- title          name\n-- Shopping list  Ada\n-- Ideas          Ada\n-- Recipes        Grace',
      caption: 'Read it as: take notes, and for each note find the user whose id equals its author_id. Write table.column so it is clear which table each column comes from.',
    },
    {
      kind: 'text',
      heading: 'INNER JOIN: only the matches',
      body: 'A plain JOIN is an **[[INNER JOIN]]**. It keeps a pair of rows only when the [[ON]] condition is true for them.\n\nLinus has no notes, so no note points at him. He does not appear in the answer at all. A note whose author_id were NULL would be left out too.\n\nWithout ORDER BY, the rows may come back in any order. Add ORDER BY when the order matters.',
    },
    {
      kind: 'text',
      heading: 'LEFT JOIN: keep every row on the left',
      body: 'Sometimes you want everyone, even people with no notes. A **[[LEFT JOIN]]** keeps every row of the table written first, the left one.\n\nWhere a left row finds no match, the right table\'s columns are filled with NULL. That is how you find "users who have never written a note".',
    },
    {
      kind: 'code',
      heading: 'Every user, with or without notes',
      language: 'sql',
      code: 'SELECT u.name, n.title\nFROM users u\nLEFT JOIN notes n ON n.author_id = u.id;\n\n-- name   title\n-- Ada    Shopping list\n-- Ada    Ideas\n-- Grace  Recipes\n-- Linus  NULL',
      caption: 'Here u and n are aliases: short nicknames for users and notes. Ada appears twice, because she matches two notes.',
    },
    {
      kind: 'text',
      heading: 'Aliases and many-to-many joins',
      body: 'Writing users.name again and again gets long. An **[[alias]]** gives a table a nickname for one query: `FROM users u` or `FROM users AS u`. After that, write `u.name`.\n\nA many-to-many relationship goes through a join table. Notes and tags are linked by note_tags, which holds note_id and tag_id pairs. To see each note\'s tags, you join twice: notes to note_tags, then note_tags to tags.',
    },
    {
      kind: 'code',
      heading: 'Two joins through a join table',
      language: 'sql',
      code: 'SELECT n.title, t.name AS tag\nFROM notes n\nJOIN note_tags nt ON nt.note_id = n.id\nJOIN tags t ON t.id = nt.tag_id;',
      caption: 'Each JOIN adds one more table. Every ON follows one foreign key to the primary key it points at.',
    },
    {
      kind: 'text',
      heading: 'Joins repeat rows, so count with care',
      body: 'In a one-to-many join, the "one" side is repeated for each of its "many". Ada appeared twice above. That is correct, but it changes what COUNT and SUM see.\n\nTo count notes per user, group by the user. Count a column from the notes table, such as `COUNT(n.id)`. COUNT of a column skips NULL, so Linus gets 0. `COUNT(*)` counts rows instead, and Linus still has one row, full of NULL. So it would give him 1.',
    },
    {
      kind: 'code',
      heading: 'Notes per user, counted correctly',
      language: 'sql',
      code: 'SELECT u.name, COUNT(n.id) AS note_count\nFROM users u\nLEFT JOIN notes n ON n.author_id = u.id\nGROUP BY u.id, u.name;\n\n-- name   note_count\n-- Ada    2\n-- Grace  1\n-- Linus  0',
      caption: 'Grouping by u.id keeps two users with the same name apart.',
    },
    {
      kind: 'text',
      heading: 'How a database can match rows',
      body: 'The simplest way to join is two loops, one inside the other. For each note, look at every user and keep the pairs that match. Watch it run on a tiny example.',
    },
    {
      kind: 'trace',
      heading: 'A join made of two loops',
      intro: 'This small model in plain JavaScript joins two notes with two users. Count how many pairs it checks.',
      code: 'const users = [{ id: 1, name: "Ada" }, { id: 2, name: "Grace" }];\nconst notes = [{ title: "Ideas", author_id: 2 }, { title: "Plans", author_id: 1 }];\nlet checks = 0;\nfor (const note of notes) {\n  for (const user of users) {\n    checks++;\n    if (user.id === note.author_id) {\n      console.log(note.title + " by " + user.name);\n    }\n  }\n}\nconsole.log("checks: " + checks);',
      steps: [
        { line: 1, say: 'The users table, as an array of row objects.', vars: { users: '2 rows' } },
        { line: 2, say: 'The notes table. Each note has an author_id.', vars: { users: '2 rows', notes: '2 rows' } },
        { line: 3, say: 'Start a counter for how many pairs we compare.', vars: { users: '2 rows', notes: '2 rows', checks: '0' } },
        { line: 4, say: 'The outer loop takes the first note: Ideas, written by user 2.', vars: { users: '2 rows', notes: '2 rows', checks: '0', note: '"Ideas", author_id 2' } },
        { line: 5, say: 'The inner loop takes the first user: Ada, id 1.', vars: { users: '2 rows', notes: '2 rows', checks: '0', note: '"Ideas", author_id 2', user: 'Ada, id 1' } },
        { line: 6, say: 'One more pair checked.', vars: { users: '2 rows', notes: '2 rows', checks: '1', note: '"Ideas", author_id 2', user: 'Ada, id 1' } },
        { line: 7, say: 'Is 1 equal to 2? No. This pair is not a match.', vars: { users: '2 rows', notes: '2 rows', checks: '1', note: '"Ideas", author_id 2', user: 'Ada, id 1' } },
        { line: 5, say: 'The inner loop moves on to Grace, id 2.', vars: { users: '2 rows', notes: '2 rows', checks: '1', note: '"Ideas", author_id 2', user: 'Grace, id 2' } },
        { line: 6, say: 'Two pairs checked.', vars: { users: '2 rows', notes: '2 rows', checks: '2', note: '"Ideas", author_id 2', user: 'Grace, id 2' } },
        { line: 7, say: 'Is 2 equal to 2? Yes, a match.', vars: { users: '2 rows', notes: '2 rows', checks: '2', note: '"Ideas", author_id 2', user: 'Grace, id 2' } },
        { line: 8, say: 'Print the joined row.', vars: { users: '2 rows', notes: '2 rows', checks: '2', note: '"Ideas", author_id 2', user: 'Grace, id 2' }, out: 'Ideas by Grace' },
        { line: 4, say: 'The outer loop takes the second note: Plans, written by user 1.', vars: { users: '2 rows', notes: '2 rows', checks: '2', note: '"Plans", author_id 1' } },
        { line: 5, say: 'Back to the first user, Ada.', vars: { users: '2 rows', notes: '2 rows', checks: '2', note: '"Plans", author_id 1', user: 'Ada, id 1' } },
        { line: 6, say: 'Three pairs checked.', vars: { users: '2 rows', notes: '2 rows', checks: '3', note: '"Plans", author_id 1', user: 'Ada, id 1' } },
        { line: 7, say: 'Is 1 equal to 1? Yes.', vars: { users: '2 rows', notes: '2 rows', checks: '3', note: '"Plans", author_id 1', user: 'Ada, id 1' } },
        { line: 8, say: 'Print the second joined row.', vars: { users: '2 rows', notes: '2 rows', checks: '3', note: '"Plans", author_id 1', user: 'Ada, id 1' }, out: 'Plans by Ada' },
        { line: 5, say: 'The inner loop still checks Grace, even though Ada already matched.', vars: { users: '2 rows', notes: '2 rows', checks: '3', note: '"Plans", author_id 1', user: 'Grace, id 2' } },
        { line: 6, say: 'Four pairs checked.', vars: { users: '2 rows', notes: '2 rows', checks: '4', note: '"Plans", author_id 1', user: 'Grace, id 2' } },
        { line: 7, say: 'Is 2 equal to 1? No.', vars: { users: '2 rows', notes: '2 rows', checks: '4', note: '"Plans", author_id 1', user: 'Grace, id 2' } },
        { line: 12, say: 'Both loops are done. 2 notes times 2 users made 4 checks.', vars: { users: '2 rows', notes: '2 rows', checks: '4' }, out: 'checks: 4' },
      ],
    },
    {
      kind: 'text',
      heading: 'A faster way: build a lookup first',
      body: 'Two loops check every note against every user. With 10,000 notes and 1,000 users, that is 10,000,000 checks.\n\nA quicker plan goes through users once and builds a lookup object, from id to user. Then it goes through notes once. Each note finds its author in one step. That is about 11,000 steps instead of 10,000,000.\n\nDatabases know both tricks, and more. The lookup one is called a hash join. You write the JOIN, and the database chooses how to do it.',
    },
    {
      kind: 'code',
      heading: 'The lookup trick in JavaScript',
      language: 'js',
      code: '// Pass 1: one trip through users builds a lookup from id to user.\nconst byId = {};\nfor (const user of users) {\n  byId[user.id] = user;\n}\n// Pass 2: one trip through notes. Each lookup is a single step.\nfor (const note of notes) {\n  console.log(note.title + " by " + byId[note.author_id].name);\n}',
      caption: 'Same answer as the two loops, with far fewer steps on big tables.',
    },
    {
      kind: 'text',
      heading: 'The N+1 problem',
      body: 'Joins also matter in your own program. A common mistake is to fetch a list, then run one more query for each item in a loop.\n\nThat is the **[[N+1 problem]]**: 1 query for the notes, plus N queries for their authors. Every query is a [[round trip]] to the database and back. Each one is quick, but hundreds of them add up to a slow page.',
    },
    {
      kind: 'sequence',
      heading: 'N+1 queries, then the fix',
      intro: 'Watch a program show three notes with their authors, first the slow way, then the fast way.',
      lanes: [
        { id: 'app', label: 'Your program', icon: '🖥️', sub: 'builds the notes page' },
        { id: 'db', label: 'Database', icon: '🗄️', sub: 'notes and users' },
      ],
      steps: [
        { from: 'app', to: 'db', label: 'SELECT * FROM notes', note: 'Query 1: get the notes. This is the "1" in N+1.' },
        { from: 'db', to: 'app', label: '3 notes', note: 'The notes come back, each with an author_id.' },
        { from: 'app', to: 'db', label: 'SELECT * FROM users WHERE id = 1', note: 'Query 2: the loop asks for the first note\'s author.', tone: 'bad' },
        { from: 'app', to: 'db', label: 'SELECT * FROM users WHERE id = 1', note: 'Query 3: the second note has the same author, but the loop asks again.', tone: 'bad' },
        { from: 'app', to: 'db', label: 'SELECT * FROM users WHERE id = 2', note: 'Query 4: one more round trip. With 200 notes, this would be 201 queries.', tone: 'bad' },
        { from: 'app', label: 'Rewrite with a join', note: 'Instead, ask for notes and authors together in one query.' },
        { from: 'app', to: 'db', label: 'SELECT … FROM notes JOIN users ON …', note: 'One query, one round trip, however many notes there are.' },
        { from: 'db', to: 'app', label: '3 rows: title and name', note: 'Every note arrives with its author\'s name already attached.', tone: 'good' },
      ],
    },
    {
      kind: 'text',
      heading: 'Two ways to fix N+1',
      body: '- **Join**: one query that brings back each note with its author, as you saw above.\n- **Two queries**: get the notes, collect their author ids, then fetch all those users at once with `WHERE id IN (1, 2)`. Build a lookup in your program to match them.\n\nEither way, the number of queries stays the same however many notes there are.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Joined rows are repeated: count with care',
      body: 'After a one-to-many join, each "one" row appears once per match. COUNT(*) and SUM then count it again and again. Group by the row you care about, and count a column from the "many" side, such as COUNT(n.id).',
    },
    {
      kind: 'summary',
      points: [
        'A JOIN combines rows from two tables. Its ON condition usually matches a foreign key with the primary key it points at.',
        'An INNER JOIN keeps only the matches. A LEFT JOIN keeps every left row, with NULL where nothing matched.',
        'One-to-many joins repeat the "one" side, so group and count carefully. COUNT(column) skips NULL.',
        'Running one query per item in a loop is the N+1 problem. Use a join, or fetch all the ids at once with IN.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Matching the wrong columns, such as ON users.id = notes.id.', why: 'Each note is paired with whichever user happens to share its id number. The answer looks fine but is wrong.', fix: 'Match the foreign key with the key it points at: ON users.id = notes.author_id.' },
    { mistake: 'Running a query inside a loop, once per item.', why: 'This is the N+1 problem. Each query is a round trip, so the page gets slower with every item.', fix: 'Use one JOIN, or one query with WHERE id IN (...) and a lookup in your program.' },
    { mistake: 'Filtering the right-hand table in WHERE after a LEFT JOIN, such as WHERE n.title <> \'Ideas\'.', why: 'For a left row with no match, n.title is NULL, so the test is not true and the row is dropped. The LEFT JOIN quietly acts like an INNER JOIN.', fix: 'Put conditions on the right-hand table in the ON part: LEFT JOIN notes n ON n.author_id = u.id AND n.title <> \'Ideas\'.' },
  ],
  realWorld: [
    'A shop\'s receipt page joins orders, order items and products, so each line shows the product name and price.',
    'Libraries that write SQL for you can hide an N+1 problem: reading note.author inside a loop may quietly run a query each time.',
    'Many slow pages are fixed by replacing a loop of queries with one join.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'join-lab',
      title: 'Build Your Own Join',
      brief: 'Write innerJoin and leftJoin for tables made of arrays of row objects, just as the two-loop trace did.',
      difficulty: 3,
      xp: 160,
      hints: [
        'Use two loops: the outer one over left rows, the inner one over right rows.',
        'A pair matches when left[leftKey] === right[rightKey]. Then push { left: l, right: r }.',
        'For leftJoin, keep a true/false flag for each left row. If nothing matched, push { left: l, right: null }.',
      ],
      starterCode: '// A small model of SQL joins. A table is an array of row objects.\n// Each result row is a pair: { left: leftRow, right: rightRow }.\n\n// 1. innerJoin(left, right, leftKey, rightKey)\n//    For every pair where left[leftKey] === right[rightKey],\n//    push { left: leftRow, right: rightRow } into the result.\n//    Go through the left rows in order, and for each one, the right rows in order.\nfunction innerJoin(left, right, leftKey, rightKey) {\n  // your code here\n}\n\n// 2. leftJoin(left, right, leftKey, rightKey)\n//    Like innerJoin, but a left row with no match still appears once,\n//    as { left: leftRow, right: null }.\nfunction leftJoin(left, right, leftKey, rightKey) {\n  // your code here\n}\n\nconst users = [{ id: 1, name: "Ada" }, { id: 2, name: "Grace" }, { id: 3, name: "Linus" }];\nconst notes = [\n  { id: 10, title: "Shopping list", author_id: 1 },\n  { id: 11, title: "Ideas", author_id: 1 },\n  { id: 12, title: "Recipes", author_id: 2 },\n];\nconsole.log(innerJoin(notes, users, "author_id", "id"));\nconsole.log(leftJoin(users, notes, "id", "author_id"));\n',
      tests: [
        { id: 't1', description: 'innerJoin(notes, users, "author_id", "id") gives one pair per note, each with its author', assert: '(() => { const r = innerJoin(notes, users, "author_id", "id"); return Array.isArray(r) && r.length === 3 && r[0].left.title === "Shopping list" && r[0].right.name === "Ada" && r[2].left.title === "Recipes" && r[2].right.name === "Grace"; })()' },
        { id: 't2', description: 'innerJoin leaves out rows with no match (Linus has no notes)', assert: '(() => { const r = innerJoin(users, notes, "id", "author_id"); return Array.isArray(r) && r.length === 3 && r.every((p) => p.left.name !== "Linus"); })()' },
        { id: 't3', description: 'leftJoin keeps Linus once, with right set to null', assert: '(() => { const r = leftJoin(users, notes, "id", "author_id"); return Array.isArray(r) && r.length === 4 && r[3].left.name === "Linus" && r[3].right === null; })()' },
        { id: 't4', description: 'leftJoin repeats a left row once for each of its matches, in order', assert: '(() => { const r = leftJoin(users, notes, "id", "author_id"); return Array.isArray(r) && r[0].left.name === "Ada" && r[0].right.title === "Shopping list" && r[1].left.name === "Ada" && r[1].right.title === "Ideas" && r[2].right.title === "Recipes"; })()' },
        { id: 't5', description: 'Both work with other tables and column names', assert: '(() => { const c = [{ cid: 7, n: "Kim" }, { cid: 8, n: "Lee" }]; const o = [{ total: 5, customer: 8 }]; const a = innerJoin(o, c, "customer", "cid"); const b = leftJoin(c, o, "cid", "customer"); return a.length === 1 && a[0].right.n === "Lee" && b.length === 2 && b[0].right === null && b[1].right.total === 5; })()' },
        { id: 't6', description: 'Joining with an empty table gives no rows for innerJoin, and all left rows for leftJoin', assert: '(() => { const a = innerJoin(users, [], "id", "author_id"); const b = leftJoin(users, [], "id", "author_id"); return a.length === 0 && b.length === 3 && b.every((p) => p.right === null); })()' },
      ],
      solution: 'function innerJoin(left, right, leftKey, rightKey) {\n  const result = [];\n  for (const l of left) {\n    for (const r of right) {\n      if (l[leftKey] === r[rightKey]) {\n        result.push({ left: l, right: r });\n      }\n    }\n  }\n  return result;\n}\n\nfunction leftJoin(left, right, leftKey, rightKey) {\n  const result = [];\n  for (const l of left) {\n    let matched = false;\n    for (const r of right) {\n      if (l[leftKey] === r[rightKey]) {\n        result.push({ left: l, right: r });\n        matched = true;\n      }\n    }\n    if (!matched) {\n      result.push({ left: l, right: null });\n    }\n  }\n  return result;\n}\n\nconst users = [{ id: 1, name: "Ada" }, { id: 2, name: "Grace" }, { id: 3, name: "Linus" }];\nconst notes = [\n  { id: 10, title: "Shopping list", author_id: 1 },\n  { id: 11, title: "Ideas", author_id: 1 },\n  { id: 12, title: "Recipes", author_id: 2 },\n];\nconsole.log(innerJoin(notes, users, "author_id", "id"));\nconsole.log(leftJoin(users, notes, "id", "author_id"));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'debug',
      id: 'n-plus-one',
      title: 'The Slow Notes Page',
      brief: 'The notes page is correct but slow. Read the ticket and the query log, then change `notesWithAuthors` so it uses at most 2 queries, however many notes there are.',
      difficulty: 3,
      xp: 160,
      hints: [
        'Count the queries in the log. How many are there for 5 notes?',
        'Collect every note\'s author_id into an array first. Then call db.findUsers(ids) once.',
        'Build a lookup object from id to user, like byId in the lesson. Then read byId[note.author_id].name.',
      ],
      ticket: {
        title: 'NOTES-88: Notes page takes 4 seconds for big accounts',
        reporter: 'Support team',
        severity: 'medium',
        body: 'The notes page shows the right titles and authors. For a team with 400 notes it takes about 4 seconds to load. Small accounts feel fine.',
      },
      evidence: [
        { label: 'Query log for one page (5 notes)', content: 'SELECT * FROM notes\nSELECT * FROM users WHERE id = 1\nSELECT * FROM users WHERE id = 2\nSELECT * FROM users WHERE id = 1\nSELECT * FROM users WHERE id = 3\nSELECT * FROM users WHERE id = 2\n6 queries in total' },
        { label: 'What the fake database offers', content: 'db.findNotes()     one query: every note\ndb.findUser(id)    one query: one user\ndb.findUsers(ids)  one query: every user whose id is in the array (WHERE id IN ...)' },
      ],
      buggyCode: '// A fake database that counts its queries. Do not change it.\nconst db = {\n  queries: 0,\n  users: [{ id: 1, name: "Ada" }, { id: 2, name: "Grace" }, { id: 3, name: "Linus" }],\n  notes: [\n    { title: "Plans", author_id: 1 },\n    { title: "Ideas", author_id: 2 },\n    { title: "Recipes", author_id: 1 },\n    { title: "Poems", author_id: 3 },\n    { title: "Budget", author_id: 2 },\n  ],\n  findNotes: function () {\n    db.queries++;\n    return db.notes;\n  },\n  findUser: function (id) {\n    db.queries++;\n    return db.users.find((u) => u.id === id);\n  },\n  findUsers: function (ids) {\n    db.queries++;\n    return db.users.filter((u) => ids.includes(u.id));\n  },\n};\n\n// Gives back [{ title, author }] for every note, in the same order.\nfunction notesWithAuthors() {\n  const notes = db.findNotes();\n  const result = [];\n  for (const note of notes) {\n    const author = db.findUser(note.author_id);\n    result.push({ title: note.title, author: author.name });\n  }\n  return result;\n}\n\nconsole.log(notesWithAuthors());\nconsole.log("queries: " + db.queries);\n',
      tests: [
        { id: 't1', description: 'Every note still comes back with the right author, in order', assert: '(() => { const r = notesWithAuthors(); return r.length === 5 && r[0].title === "Plans" && r[0].author === "Ada" && r[1].author === "Grace" && r[3].author === "Linus" && r[4].author === "Grace"; })()' },
        { id: 't2', description: 'The page uses at most 2 queries for 5 notes', assert: '(() => { db.queries = 0; notesWithAuthors(); return db.queries <= 2; })()' },
        { id: 't3', description: 'Still at most 2 queries when there are 50 notes', assert: '(() => { const saved = db.notes; db.notes = []; for (let i = 0; i < 50; i++) db.notes.push({ title: "n" + i, author_id: (i % 3) + 1 }); db.queries = 0; const r = notesWithAuthors(); const n = db.queries; db.notes = saved; return n <= 2 && r.length === 50 && r[48].author === "Ada"; })()' },
      ],
      rootCause: 'This was the **N+1 problem**. `notesWithAuthors` ran 1 query for the notes, then called `db.findUser` inside the loop: 1 more query per note. 400 notes meant 401 round trips, which is why big accounts were slow.\n\nThe fix collects every author_id first, asks for all those users in **one** query (`WHERE id IN (...)`), and builds a lookup from id to user. The page now uses 2 queries, however many notes there are. A single JOIN would work too.',
      solution: '// A fake database that counts its queries. Do not change it.\nconst db = {\n  queries: 0,\n  users: [{ id: 1, name: "Ada" }, { id: 2, name: "Grace" }, { id: 3, name: "Linus" }],\n  notes: [\n    { title: "Plans", author_id: 1 },\n    { title: "Ideas", author_id: 2 },\n    { title: "Recipes", author_id: 1 },\n    { title: "Poems", author_id: 3 },\n    { title: "Budget", author_id: 2 },\n  ],\n  findNotes: function () {\n    db.queries++;\n    return db.notes;\n  },\n  findUser: function (id) {\n    db.queries++;\n    return db.users.find((u) => u.id === id);\n  },\n  findUsers: function (ids) {\n    db.queries++;\n    return db.users.filter((u) => ids.includes(u.id));\n  },\n};\n\n// Gives back [{ title, author }] for every note, in the same order.\nfunction notesWithAuthors() {\n  const notes = db.findNotes();\n  const ids = notes.map((note) => note.author_id);\n  const users = db.findUsers(ids);\n  const byId = {};\n  for (const user of users) {\n    byId[user.id] = user;\n  }\n  const result = [];\n  for (const note of notes) {\n    result.push({ title: note.title, author: byId[note.author_id].name });\n  }\n  return result;\n}\n\nconsole.log(notesWithAuthors());\nconsole.log("queries: " + db.queries);\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'joins-check',
      title: 'Join Detective',
      brief: 'Read joins and predict the rows they give back. The tables are the users and notes from the lesson.',
      difficulty: 3,
      xp: 120,
      passThreshold: 0.8,
      hints: ['Ada wrote two notes, Grace one, Linus none.', 'A LEFT JOIN keeps every row of the table written first.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'Which names appear in the answer to this query?',
          code: 'SELECT u.name, n.title\nFROM users u\nJOIN notes n ON n.author_id = u.id;',
          codeLanguage: 'sql',
          options: [
            { id: 'a', text: 'Ada and Grace' },
            { id: 'b', text: 'Ada, Grace and Linus', feedback: 'A plain JOIN is an INNER JOIN. Linus has no notes, so he has no match and is left out.' },
            { id: 'c', text: 'Only Ada', feedback: 'Grace wrote Recipes, so she has a match too.' },
          ],
          correct: ['a'],
          explanation: 'An INNER JOIN keeps only pairs that match. Ada and Grace have notes. Linus does not.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'How many rows does this query give back?',
          code: 'SELECT u.name, n.title\nFROM users u\nLEFT JOIN notes n ON n.author_id = u.id;',
          codeLanguage: 'sql',
          options: [
            { id: 'a', text: '3', feedback: 'That is the INNER JOIN answer. A LEFT JOIN also keeps Linus.' },
            { id: 'b', text: '4' },
            { id: 'c', text: '6', feedback: 'A join does not pair every user with every note. Only matching pairs are kept, plus unmatched left rows.' },
          ],
          correct: ['b'],
          explanation: 'Ada matches 2 notes, Grace 1, and Linus none. The LEFT JOIN keeps Linus once with NULL, so 2 + 1 + 1 = 4 rows.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading',
          prompt: 'This query counts notes per user. What number does it show for Linus, who has no notes?',
          code: 'SELECT u.name, COUNT(*) AS note_count\nFROM users u\nLEFT JOIN notes n ON n.author_id = u.id\nGROUP BY u.id, u.name;',
          codeLanguage: 'sql',
          options: [
            { id: 'a', text: '0', feedback: 'That is what COUNT(n.id) would give. COUNT(*) counts rows, and Linus has one row.' },
            { id: 'b', text: '1' },
            { id: 'c', text: 'NULL', feedback: 'COUNT never gives NULL. It counts rows or values.' },
          ],
          correct: ['b'],
          explanation: 'The LEFT JOIN gives Linus one row, with NULL in the notes columns. COUNT(*) counts that row. COUNT(n.id) skips NULL, so it would correctly give 0.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'A page lists 50 orders. The code runs one query for the orders, then one query per order to get its customer. How many queries is that?',
          options: [
            { id: 'a', text: '51' },
            { id: 'b', text: '2', feedback: 'That is what the fixed version would use. Here every order gets its own query.' },
            { id: 'c', text: '50', feedback: 'Do not forget the first query that fetched the orders.' },
          ],
          correct: ['a'],
          explanation: '1 query for the list, plus 50 for the customers: the N+1 problem. A JOIN, or one query with IN, needs only 1 or 2.',
        },
        {
          id: 'q5', type: 'choice', style: 'code-reading',
          prompt: 'What is wrong with this join?',
          code: 'SELECT n.title, u.name\nFROM notes n\nJOIN users u ON u.id = n.id;',
          codeLanguage: 'sql',
          options: [
            { id: 'a', text: 'It matches the note\'s own id, not author_id, so notes get the wrong authors (or none).' },
            { id: 'b', text: 'Nothing. Any two id columns can be matched.', feedback: 'It runs, but a note\'s id says nothing about who wrote it. The foreign key is author_id.' },
            { id: 'c', text: 'Aliases are not allowed in an ON condition.', feedback: 'Aliases work everywhere in the query, ON included.' },
          ],
          correct: ['a'],
          explanation: 'Join the foreign key to the key it points at: ON u.id = n.author_id. Matching two unrelated ids gives answers that look fine but are wrong.',
        },
        {
          id: 'q6', type: 'choice', style: 'code-reading',
          prompt: 'Does Linus appear in the answer to this query?',
          code: 'SELECT u.name, n.title\nFROM users u\nLEFT JOIN notes n ON n.author_id = u.id\nWHERE n.title <> \'Ideas\';',
          codeLanguage: 'sql',
          options: [
            { id: 'a', text: 'No. His n.title is NULL, so the WHERE test is not true and his row is dropped.' },
            { id: 'b', text: 'Yes. A LEFT JOIN always keeps every left row.', feedback: 'The LEFT JOIN keeps him, but then WHERE runs. NULL <> \'Ideas\' is not true, so WHERE removes him.' },
          ],
          correct: ['a'],
          explanation: 'WHERE runs after the join. NULL compared with anything is unknown, not true. To keep Linus, move the test into the ON part.',
        },
      ],
    },
  ],
  masteryRequires: ['join-lab', 'n-plus-one', 'joins-check'],
};

/* ================================================================== */
/* db.indexes                                                           */
/* ================================================================== */

const indexes: Lesson = {
  estimatedMinutes: 35,
  objectives: [
    { id: 'o1', text: 'Explain why a query without an index reads every row, and how an index finds rows in a few steps.' },
    { id: 'o2', text: 'Predict whether a query can use a given index, including an index on two columns.' },
    { id: 'o3', text: 'Weigh what an index costs against what it saves, and choose which columns deserve one.' },
    { id: 'o4', text: 'Fix a query that hides its column inside a function, so an index can be used.' },
  ],
  newTerms: [
    { term: 'index', plain: 'A separate, sorted list of one column\'s values, each with the location of its row. The database uses it to find rows without reading the whole table.', concept: 'db-index' },
    { term: 'B-tree', plain: 'The usual shape of an index: sorted values kept in pages, arranged like a family tree. From the top page, a few steps down reach any value.', concept: 'db-index' },
    { term: 'PostgreSQL', plain: 'A popular free relational database, often just called Postgres. The examples in this lesson follow how it behaves.', concept: 'postgres' },
    { term: 'selectivity', plain: 'How well a value narrows down the rows. An email picks one row out of a million: very selective. true or false picks half: hardly selective.', concept: 'db-index' },
    { term: 'multicolumn index', plain: 'An index on two or more columns together, sorted by the first column, then by the second within it.', concept: 'db-index' },
    { term: 'expression index', plain: 'An index on a calculated value, such as lower(email), instead of on the plain column.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'An index is like the index at the back of a book',
      intro: 'To find "volcano" in a thick book, you do not read every page. You turn to the index at the back, find the word in A–Z order, and jump to its page.',
      pairs: [
        { icon: '📖', everyday: 'Reading every page to find one word', idea: 'A query with no index reads every row of the table' },
        { icon: '🔤', everyday: 'The index: words in A–Z order, each with page numbers', idea: 'An [[index]]: sorted column values, each with its row\'s location' },
        { icon: '📄', everyday: 'Jumping straight to page 212', idea: 'Fetching just the matching row' },
        { icon: '✍️', everyday: 'Adding a chapter means updating the index too', idea: 'Every insert, update and delete must also update every index' },
        { icon: '🤷', everyday: 'An index entry for "the" would list every page', idea: 'An index on true/false values rarely helps: low [[selectivity]]' },
      ],
      limits: 'A book\'s index is printed once. A database index changes with every write, and the database keeps it correct for you. Also, you never choose to "use" the index in your query. The database decides by itself.',
    },
    {
      kind: 'text',
      heading: 'Without an index, every row is read',
      body: 'Imagine a users table with 1,000,000 rows. You ask for one user by email.\n\nThe rows are stored in no useful order. With no [[index]], the only safe way to answer is to read every row and check its email. That takes the same long time whether one user matches or none.',
    },
    {
      kind: 'code',
      heading: 'One small question, one million rows read',
      language: 'sql',
      code: 'SELECT * FROM users WHERE email = \'ada@example.com\';\n-- With no index on email, the database reads all 1,000,000 rows.\n\nCREATE INDEX users_email_idx ON users (email);\n-- Now the same query finds Ada in a handful of steps.',
      caption: 'CREATE INDEX builds the index once. After that, the database keeps it up to date by itself, and uses it whenever it helps.',
    },
    {
      kind: 'text',
      heading: 'What an index really is',
      body: 'An index is a second, separate structure. It holds one column\'s values in sorted order. Next to each value sits the location of the full row in the table.\n\nThe usual shape is a **[[B-tree]]**. The sorted values live in pages, and each page holds hundreds of them. A top page points to pages below it, and so on. Even with millions of rows, there are usually only three or four levels. So finding a value means reading three or four pages, not the whole table.',
    },
    {
      kind: 'text',
      heading: 'Why sorted values are quick to search',
      body: 'Sorted values let you split the search in half again and again. Look at the middle value. If yours comes later in A–Z order, ignore the first half. If it comes earlier, ignore the second half. Repeat.\n\nEach look rules out half of what is left. 1,000 sorted values need at most 10 looks. 1,000,000 need at most 20. Watch it on eight names.',
    },
    {
      kind: 'trace',
      heading: 'Finding "gus" by splitting in half',
      intro: 'A small model in plain JavaScript: the index is a sorted array of eight names.',
      code: 'const index = ["ada", "bob", "cat", "dan", "eve", "fay", "gus", "hal"];\nlet low = 0;\nlet high = index.length - 1;\nlet looks = 0;\nlet found = -1;\nwhile (found === -1 && low <= high) {\n  const mid = Math.floor((low + high) / 2);\n  looks++;\n  if (index[mid] === "gus") {\n    found = mid;\n  } else if (index[mid] < "gus") {\n    low = mid + 1;\n  } else {\n    high = mid - 1;\n  }\n}\nconsole.log("found at " + found + " after " + looks + " looks");',
      steps: [
        { line: 1, say: 'The index: eight names in A–Z order, at positions 0 to 7.', vars: { index: '8 sorted names' } },
        { line: 3, say: 'The search covers the whole index: low is 0 and high is 7.', vars: { index: '8 sorted names', low: '0', high: '7' } },
        { line: 5, say: 'No looks yet, and nothing found yet (-1).', vars: { index: '8 sorted names', low: '0', high: '7', looks: '0', found: '-1' } },
        { line: 6, say: 'Not found, and there is still a range to search, so the loop runs.', vars: { index: '8 sorted names', low: '0', high: '7', looks: '0', found: '-1' } },
        { line: 7, say: 'The middle of 0 and 7 is position 3.', vars: { index: '8 sorted names', low: '0', high: '7', looks: '0', found: '-1', mid: '3' } },
        { line: 8, say: 'One look, at "dan".', vars: { index: '8 sorted names', low: '0', high: '7', looks: '1', found: '-1', mid: '3' } },
        { line: 11, say: '"dan" comes before "gus" in A–Z order.', vars: { index: '8 sorted names', low: '0', high: '7', looks: '1', found: '-1', mid: '3' } },
        { line: 12, say: 'So "gus" must be to the right. Positions 0 to 3 are ruled out.', vars: { index: '8 sorted names', low: '4', high: '7', looks: '1', found: '-1', mid: '3' } },
        { line: 7, say: 'The middle of 4 and 7 is position 5.', vars: { index: '8 sorted names', low: '4', high: '7', looks: '1', found: '-1', mid: '5' } },
        { line: 8, say: 'Second look, at "fay".', vars: { index: '8 sorted names', low: '4', high: '7', looks: '2', found: '-1', mid: '5' } },
        { line: 12, say: '"fay" also comes before "gus", so low moves to 6.', vars: { index: '8 sorted names', low: '6', high: '7', looks: '2', found: '-1', mid: '5' } },
        { line: 7, say: 'The middle of 6 and 7 is position 6.', vars: { index: '8 sorted names', low: '6', high: '7', looks: '2', found: '-1', mid: '6' } },
        { line: 8, say: 'Third look, at "gus".', vars: { index: '8 sorted names', low: '6', high: '7', looks: '3', found: '-1', mid: '6' } },
        { line: 10, say: 'It matches. found becomes 6, so the loop will stop.', vars: { index: '8 sorted names', low: '6', high: '7', looks: '3', found: '6', mid: '6' } },
        { line: 17, say: 'Three looks instead of seven. The gap grows fast as the index grows.', vars: { index: '8 sorted names', low: '6', high: '7', looks: '3', found: '6' }, out: 'found at 6 after 3 looks' },
      ],
    },
    {
      kind: 'text',
      heading: 'Sorted order helps in more ways',
      body: 'Because the values are sorted, an index also helps with:\n\n- **Ranges**, such as `WHERE price >= 10 AND price <= 20`. Find 10, then read on until you pass 20.\n- **ORDER BY**, such as `ORDER BY email LIMIT 10`. The first ten entries are already in order.\n- **Joins**, such as finding every note whose author_id is 7.',
    },
    {
      kind: 'text',
      heading: 'Indexes are not free',
      body: 'Each index takes extra disk space, sometimes a lot.\n\nWorse, every change must update every index. An INSERT adds an entry to each index on the table. Updates and deletes have index work to do too. A table with ten indexes makes every write do ten extra jobs.\n\nSo index the columns your queries really search, join and sort on. Do not index everything "just in case".',
    },
    {
      kind: 'text',
      heading: 'Selectivity: will the index narrow things down?',
      body: 'An index helps most when a value picks out a few rows. An email picks one user out of a million. That is high **[[selectivity]]**.\n\nA column such as is_active, holding true for half the rows, has low selectivity. Using the index would still mean fetching half the table, one row at a time. Reading the whole table straight through is often faster. So the database usually ignores such an index.',
    },
    {
      kind: 'text',
      heading: 'Indexes on two columns',
      body: 'A **[[multicolumn index]]** covers several columns, such as `(customer_id, created_at)`. It is sorted by customer_id first. Within each customer, it is sorted by created_at.\n\nThink of a phone book sorted by surname, then first name. It is great for "every Smith", and for "Smith, Anna". It is no help for "everyone called Anna", because the Annas are scattered across every surname.\n\nSo an index on (a, b) helps `WHERE a = …` and `WHERE a = … AND b = …`. For `WHERE b = …` alone, it usually does not help much. Put the column you always search on first.',
    },
    {
      kind: 'text',
      heading: 'Which indexes you get for free',
      body: 'In [[PostgreSQL]], a PRIMARY KEY or UNIQUE rule creates an index by itself. That is how the database checks quickly that a new value is not taken.\n\nA foreign key does **not** get one. Yet you often join on it, as in `JOIN notes n ON n.author_id = u.id`. When a user is deleted, the database must also look for that user\'s notes. So you usually add one yourself: `CREATE INDEX notes_author_id_idx ON notes (author_id);`.',
    },
    {
      kind: 'text',
      heading: 'Functions hide the column from its index',
      body: 'The index on email holds the emails exactly as stored, such as "Ada@Example.com". A query that searches `WHERE lower(email) = \'ada@example.com\'` asks about lower(email), which the index does not hold. So the database reads every row again.\n\nTwo fixes work:\n\n- Build an **[[expression index]]** on the same calculation: `CREATE INDEX users_lower_email_idx ON users (lower(email));`.\n- Or store emails in lower case from the start, and search the plain column.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'A function on the column hides the index',
      body: 'An index on email does not help WHERE lower(email) = … or other changed forms of the column. Either index exactly the expression you search for, or search the plain column.',
    },
    {
      kind: 'summary',
      points: [
        'With no index, the database reads every row. An index is a sorted copy of a column, with row locations, so a few steps find a value.',
        'Indexes cost disk space, and every insert, update and delete must update each one. Index what your queries really use.',
        'An index helps when values are selective. A true/false column rarely benefits.',
        'An index on (a, b) helps searches on a, or on a and b, but rarely b alone. Foreign keys in PostgreSQL get no index unless you add one.',
        'Wrapping the column in a function, such as lower(email), stops a plain index being used. Use an expression index instead.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Adding an index to every column.', why: 'Each index slows down every write and takes disk space. Many will never be used.', fix: 'Index the columns your slow queries search, join or sort on. Remove indexes nobody uses.' },
    { mistake: 'Expecting PostgreSQL to index foreign keys by itself.', why: 'Only PRIMARY KEY and UNIQUE get an index automatically. Joins on author_id then read the whole notes table.', fix: 'Add an index on each foreign key you join on or delete through, such as notes (author_id).' },
    { mistake: 'Putting the columns of a multicolumn index in the wrong order.', why: 'An index on (created_at, customer_id) is sorted by date first, so it barely helps WHERE customer_id = 7.', fix: 'Put the column every query filters on first: (customer_id, created_at).' },
  ],
  realWorld: [
    'A sign-in page looks users up by email thousands of times a day, so the email column almost always has a UNIQUE index.',
    'Adding one missing index often turns a query from seconds into milliseconds. It is one of the most common speed fixes.',
    'Teams regularly look for indexes that are never used, and drop them to make writes faster.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'index-lab',
      title: 'Read Every Row, or Use the Index?',
      brief: 'Find users by email two ways: by reading every row, and by splitting a sorted index in half. Count the looks each way needs.',
      difficulty: 3,
      xp: 170,
      hints: [
        'scanFind: loop over users, add 1 to looks for each row, and give back { row: user, looks } as soon as the email matches.',
        'indexFind: start with low = 0 and high = index.length - 1. Loop while low <= high. mid is Math.floor((low + high) / 2).',
        'In indexFind, compare index[mid].email with the email you want. Smaller means low = mid + 1. Bigger means high = mid - 1.',
        'When you find it, the full row is users[index[mid].at].',
      ],
      starterCode: '// Setup (do not change): 1,000 users, stored in no particular order.\nconst users = [];\nfor (let i = 0; i < 1000; i++) {\n  const n = (i * 7919) % 1000;\n  users.push({ id: i + 1, email: "user" + String(n).padStart(3, "0") + "@mail.test" });\n}\n// The index: one { email, at } entry per user, sorted by email.\n// "at" is where the full row sits in the users array.\nconst index = users\n  .map((u, at) => ({ email: u.email, at: at }))\n  .sort((a, b) => (a.email < b.email ? -1 : 1));\n\n// 1. scanFind(email): look at the users one by one, from the start.\n//    Add 1 to looks for every row you look at.\n//    Give back { row, looks }. row is the user, or null if nobody has that email.\nfunction scanFind(email) {\n  // your code here\n}\n\n// 2. indexFind(email): search the sorted index by splitting it in half.\n//    Look at the middle entry, and add 1 to looks.\n//    Same email: found it. Middle email smaller: search the right half.\n//    Middle email bigger: search the left half.\n//    Give back { row: users[entry.at], looks }, or { row: null, looks } if not found.\nfunction indexFind(email) {\n  // your code here\n}\n\nconsole.log(scanFind("user123@mail.test"));\nconsole.log(indexFind("user123@mail.test"));\n',
      tests: [
        { id: 't1', description: 'scanFind finds the right user, after one look per row it passed', assert: '(() => { const r = scanFind("user123@mail.test"); const pos = users.findIndex((u) => u.email === "user123@mail.test"); return r.row === users[pos] && r.looks === pos + 1; })()' },
        { id: 't2', description: 'scanFind reads all 1,000 rows when nobody has the email, and gives back null', assert: '(() => { const r = scanFind("nobody@mail.test"); return r.row === null && r.looks === 1000; })()' },
        { id: 't3', description: 'indexFind finds the same user as scanFind', assert: '["user000@mail.test", "user123@mail.test", "user500@mail.test", "user999@mail.test"].every((e) => { const r = indexFind(e); return r.row !== null && r.row === scanFind(e).row; })' },
        { id: 't4', description: 'indexFind never needs more than 10 looks, for any of the 1,000 users', assert: 'users.every((u) => { const r = indexFind(u.email); return r.row === u && r.looks >= 1 && r.looks <= 10; })' },
        { id: 't5', description: 'indexFind gives back null for a missing email, still within 10 looks', assert: '(() => { const r = indexFind("nobody@mail.test"); return r.row === null && r.looks >= 1 && r.looks <= 10; })()' },
      ],
      solution: '// Setup (do not change): 1,000 users, stored in no particular order.\nconst users = [];\nfor (let i = 0; i < 1000; i++) {\n  const n = (i * 7919) % 1000;\n  users.push({ id: i + 1, email: "user" + String(n).padStart(3, "0") + "@mail.test" });\n}\n// The index: one { email, at } entry per user, sorted by email.\n// "at" is where the full row sits in the users array.\nconst index = users\n  .map((u, at) => ({ email: u.email, at: at }))\n  .sort((a, b) => (a.email < b.email ? -1 : 1));\n\nfunction scanFind(email) {\n  let looks = 0;\n  for (const user of users) {\n    looks++;\n    if (user.email === email) {\n      return { row: user, looks: looks };\n    }\n  }\n  return { row: null, looks: looks };\n}\n\nfunction indexFind(email) {\n  let low = 0;\n  let high = index.length - 1;\n  let looks = 0;\n  while (low <= high) {\n    const mid = Math.floor((low + high) / 2);\n    looks++;\n    const entry = index[mid];\n    if (entry.email === email) {\n      return { row: users[entry.at], looks: looks };\n    } else if (entry.email < email) {\n      low = mid + 1;\n    } else {\n      high = mid - 1;\n    }\n  }\n  return { row: null, looks: looks };\n}\n\nconsole.log(scanFind("user123@mail.test"));\nconsole.log(indexFind("user123@mail.test"));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'indexes-check',
      title: 'Will It Use the Index?',
      brief: 'Decide when an index helps, when it cannot, and what it costs.',
      difficulty: 3,
      xp: 120,
      passThreshold: 0.8,
      hints: ['Think of the phone book: sorted by surname first, then first name.', 'An index holds the column exactly as stored.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'The orders table has this index. Select ALL the queries it can help well.',
          code: 'CREATE INDEX orders_customer_date_idx ON orders (customer_id, created_at);',
          codeLanguage: 'sql',
          options: [
            { id: 'a', text: 'SELECT * FROM orders WHERE customer_id = 7' },
            { id: 'b', text: 'SELECT * FROM orders WHERE customer_id = 7 AND created_at > \'2026-01-01\'' },
            { id: 'c', text: 'SELECT * FROM orders WHERE created_at > \'2026-01-01\'', feedback: 'The index is sorted by customer first. Recent orders are scattered across every customer, like the Annas in a phone book.' },
            { id: 'd', text: 'SELECT * FROM orders WHERE customer_id = 7 ORDER BY created_at' },
          ],
          correct: ['a', 'b', 'd'],
          explanation: 'An index on (customer_id, created_at) is sorted by customer, then by date within each customer. It helps any search that starts with customer_id, and keeps that customer\'s orders in date order. It barely helps a search on created_at alone.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'users has an index on email. Can this query use it?',
          code: 'SELECT * FROM users WHERE lower(email) = \'ada@example.com\';',
          codeLanguage: 'sql',
          options: [
            { id: 'a', text: 'No. The index holds email as stored, not lower(email). An index on lower(email) would help.' },
            { id: 'b', text: 'Yes. The index is on the email column, and the query uses email.', feedback: 'The query asks about lower(email), a calculated value. The plain index does not hold it.' },
            { id: 'c', text: 'Yes, but only for emails that are already lower case.', feedback: 'The database cannot know that in advance, so it cannot use the plain index at all.' },
          ],
          correct: ['a'],
          explanation: 'A function on the column hides it from a plain index. Build an expression index on lower(email), or store emails in lower case.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'Half the users have is_active = true. Someone adds an index on is_active to speed up WHERE is_active = true. What happens?',
          options: [
            { id: 'a', text: 'It rarely helps. Half the table matches, so reading the whole table is usually faster, and the database ignores the index.' },
            { id: 'b', text: 'The query becomes about twice as fast.', feedback: 'The index still points at half the rows. Fetching them one by one is often slower than reading the table straight through.' },
            { id: 'c', text: 'The query finds the rows in a handful of steps.', feedback: 'That works for one row out of a million, such as one email. Here half a million rows match.' },
          ],
          correct: ['a'],
          explanation: 'Indexes help when a value is selective. A column with two values, each in half the rows, is not.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'A table of page visits gets thousands of new rows a second. It has 9 indexes, and inserts have become slow. Why?',
          options: [
            { id: 'a', text: 'Every INSERT must also add an entry to all 9 indexes.' },
            { id: 'b', text: 'Indexes only slow down SELECT queries.', feedback: 'It is the other way round: indexes speed up reads and slow down writes.' },
            { id: 'c', text: 'The database has to rebuild every index from scratch after each insert.', feedback: 'It only adds one entry to each index. But that is still 9 extra jobs per row.' },
          ],
          correct: ['a'],
          explanation: 'Each index is updated on every write. Keep only the indexes your queries really use, especially on tables that are written to a lot.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept',
          prompt: 'About how many looks does it take to find one value among 1,000,000 sorted values, by splitting in half each time?',
          options: [
            { id: 'a', text: 'About 20' },
            { id: 'b', text: 'About 1,000', feedback: 'Each look halves what is left. Halving a million about 20 times leaves one value.' },
            { id: 'c', text: 'About 500,000', feedback: 'That is how many rows reading the table one by one checks, on average.' },
          ],
          correct: ['a'],
          explanation: '1,000,000 halved 20 times is less than 1. A B-tree does even better, because each page holds hundreds of values: three or four page reads.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'In PostgreSQL, notes.author_id is a foreign key to users.id. Showing one user\'s notes is slow on a big table. What is the most likely fix?',
          options: [
            { id: 'a', text: 'Add an index on notes (author_id). Foreign keys do not get one by themselves.' },
            { id: 'b', text: 'Nothing can help: the foreign key already has an index.', feedback: 'In PostgreSQL only PRIMARY KEY and UNIQUE create indexes automatically. A foreign key does not.' },
            { id: 'c', text: 'Add an index on users (id).', feedback: 'users.id is the primary key, so it already has an index. The search is on notes.author_id.' },
          ],
          correct: ['a'],
          explanation: 'Without an index on author_id, finding one user\'s notes reads the whole notes table. An index on the foreign key fixes that.',
        },
      ],
    },
  ],
  masteryRequires: ['index-lab', 'indexes-check'],
};

/* ================================================================== */
/* db.query-execution                                                   */
/* ================================================================== */

const SEQ_PLAN = 'Seq Scan on orders  (cost=0.00..1887.00 rows=10 width=40) (actual time=0.015..9.871 rows=12 loops=1)\n  Filter: (customer_id = 42)\n  Rows Removed by Filter: 99988\nPlanning Time: 0.080 ms\nExecution Time: 9.900 ms';

const INDEX_PLAN = 'Index Scan using orders_customer_id_idx on orders  (cost=0.29..44.47 rows=10 width=40) (actual time=0.020..0.045 rows=12 loops=1)\n  Index Cond: (customer_id = 42)\nPlanning Time: 0.110 ms\nExecution Time: 0.070 ms';

const queryExecution: Lesson = {
  estimatedMinutes: 40,
  objectives: [
    { id: 'o1', text: 'Explain what the query planner does, and how EXPLAIN differs from EXPLAIN ANALYZE.' },
    { id: 'o2', text: 'Read a short plan: name its nodes, read it from the inside out, and compare estimated with actual rows.' },
    { id: 'o3', text: 'Follow a step-by-step routine to find and fix a slow query, then measure it again.' },
    { id: 'o4', text: 'Explain why a small table is often read in full on purpose.' },
  ],
  newTerms: [
    { term: 'PostgreSQL', plain: 'A popular free relational database, often just called Postgres. The plans in this lesson are written the way it prints them.', concept: 'postgres' },
    { term: 'query planner', plain: 'The part of the database that decides how to run your query: which table to read first, whether to use an index, and how to match rows.', concept: 'query-plan' },
    { term: 'plan', plain: 'The planner\'s chosen recipe for one query: a tree of steps, called nodes. Each node does one job, such as reading a table or sorting.', concept: 'query-plan' },
    { term: 'EXPLAIN', plain: 'A command you put in front of a query. It shows the plan the planner chose, without running the query.', concept: 'query-plan' },
    { term: 'EXPLAIN ANALYZE', plain: 'Like EXPLAIN, but it really runs the query, then shows the real times and row counts next to the guesses.', concept: 'query-plan' },
    { term: 'cost', plain: 'The planner\'s estimate of how much work a step takes, in its own made-up units. It is for comparing plans, not a time.' },
    { term: 'statistics', plain: 'Facts the database keeps about each table, such as how many rows it has and which values are common. The planner guesses from them.' },
    { term: 'heap', plain: 'PostgreSQL\'s name for a table\'s main storage, where the full rows live. Indexes only point into it.', concept: 'memory' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'The planner is like a sat-nav',
      intro: 'You tell a sat-nav where you want to go, not which roads to take. It looks at its map and picks a route. A database treats your query the same way.',
      pairs: [
        { icon: '🗺️', everyday: 'You give the destination, not the roads', idea: 'SQL says which rows you want, not how to find them' },
        { icon: '🧭', everyday: 'The sat-nav picks a route from its map data', idea: 'The [[query planner]] picks a [[plan]] from table [[statistics]]' },
        { icon: '📋', everyday: 'A route preview before you set off', idea: '[[EXPLAIN]] shows the plan without running it' },
        { icon: '⏱️', everyday: 'Driving it, and noting the real time of each stretch', idea: '[[EXPLAIN ANALYZE]] runs the query and shows real times' },
        { icon: '🚧', everyday: 'An old map that does not know about a new road', idea: 'Out-of-date statistics lead to bad guesses and a poor plan' },
      ],
      limits: 'A sat-nav may learn from traffic. The planner does not remember past runs: it guesses again each time, from its statistics. And its "cost" is not minutes, or any real time. It is only a score for comparing routes.',
    },
    {
      kind: 'text',
      heading: 'You say what, the database decides how',
      body: 'A query only describes the rows you want. There are often many ways to get them. The database could read the whole table, or use an index. In a join, it could start from either table, and match rows in different ways.\n\nThe **[[query planner]]** looks at these choices. It guesses the [[cost]] of each one from its [[statistics]], and picks the cheapest. The result is a **[[plan]]**: a tree of steps called nodes.',
    },
    {
      kind: 'code',
      heading: 'Asking for the plan',
      language: 'sql',
      code: 'EXPLAIN SELECT * FROM orders WHERE customer_id = 42;\n\n-- Seq Scan on orders  (cost=0.00..1887.00 rows=10 width=40)\n--   Filter: (customer_id = 42)',
      caption: 'Seq Scan means "read every row of the table, one after another". Filter is the test each row must pass.',
    },
    {
      kind: 'text',
      heading: 'Reading the numbers in brackets',
      body: '- **cost=0.00..1887.00**: two guesses. The first is the work before the first row comes out. The second is the work for all rows. They are in the planner\'s own units. Use them only to compare plans.\n- **rows=10**: how many rows the planner expects this node to produce.\n- **width=40**: the expected size of each row, in bytes.\n\nPlain [[EXPLAIN]] only shows guesses. Nothing has run yet.',
    },
    {
      kind: 'code',
      heading: 'EXPLAIN ANALYZE adds what really happened',
      language: 'text',
      code: `EXPLAIN ANALYZE SELECT * FROM orders WHERE customer_id = 42;\n\n${SEQ_PLAN}`,
      caption: 'actual time is in milliseconds: until the first row, then until the last. rows=12 is the real count. loops=1 means this node ran once.',
    },
    {
      kind: 'text',
      heading: 'What this plan is telling you',
      body: 'The guess was 10 rows and the real answer was 12. That is close, so the statistics are fine.\n\nThe warning sign is **Rows Removed by Filter: 99988**. To find 12 orders, the database read 100,000 rows. All the others were read for nothing. There is no index on customer_id, so reading everything was the only option.',
    },
    {
      kind: 'pipeline',
      heading: 'Fixing a slow query, step by step',
      intro: 'Follow one slow query from "the page is slow" to "fixed, and proved".',
      stages: [
        { name: 'Spot it', detail: 'The orders page runs one query hundreds of times a minute. Each run takes about 10 ms, which adds up.', view: 'SELECT * FROM orders\nWHERE customer_id = 42;\n\n≈ 10 ms each, 300 times a minute' },
        { name: 'Ask for the real plan', detail: 'Run EXPLAIN ANALYZE on a copy of the data that is as big as the real one.', view: SEQ_PLAN },
        { name: 'Find the expensive node', detail: 'One node does almost all the work: a Seq Scan that keeps 12 rows out of 100,000.', view: 'Seq Scan on orders\nRows Removed by Filter: 99988\n\n← read 100,000 rows to keep 12' },
        { name: 'Change one thing', detail: 'The query searches on customer_id, which has no index. Add one.', view: 'CREATE INDEX orders_customer_id_idx\n  ON orders (customer_id);' },
        { name: 'Measure again', detail: 'Run EXPLAIN ANALYZE again. The planner now picks an Index Scan. Execution Time fell from 9.9 ms to 0.07 ms.', view: INDEX_PLAN },
      ],
    },
    {
      kind: 'text',
      heading: 'Bigger plans are trees',
      body: 'A join plan has several nodes. Each line starting with **->** is a child node. Children produce rows, and the parent above them uses those rows.\n\nSo read a plan from the most indented lines outwards. The innermost nodes read the tables. The top node gives you the final answer. Its actual time includes the time of everything below it.',
    },
    {
      kind: 'code',
      heading: 'A join plan',
      language: 'text',
      code: 'EXPLAIN ANALYZE\nSELECT u.name, o.total FROM orders o JOIN users u ON u.id = o.user_id\nWHERE o.total > 500;\n\nHash Join  (cost=30.50..1921.80 rows=480 width=40) (actual time=0.512..11.204 rows=495 loops=1)\n  Hash Cond: (o.user_id = u.id)\n  ->  Seq Scan on orders o  (cost=0.00..1887.00 rows=480 width=12) (actual time=0.010..10.401 rows=495 loops=1)\n        Filter: (total > 500)\n        Rows Removed by Filter: 99505\n  ->  Hash  (cost=18.00..18.00 rows=1000 width=36) (actual time=0.480..0.481 rows=1000 loops=1)\n        Buckets: 1024  Batches: 1  Memory Usage: 72kB\n        ->  Seq Scan on users u  (cost=0.00..18.00 rows=1000 width=36) (actual time=0.005..0.180 rows=1000 loops=1)\nPlanning Time: 0.210 ms\nExecution Time: 11.290 ms',
      caption: 'Innermost first: read all 1,000 users and build a lookup (Hash). Read the orders, keeping those over 500. The Hash Join matches each order to its user.',
    },
    {
      kind: 'steps',
      heading: 'Nodes you will meet most often',
      steps: [
        { title: 'Seq Scan', detail: 'Reads every row of a table, in storage order. Fine for small tables, or when most rows are needed.' },
        { title: 'Index Scan', detail: 'Finds matching entries in an index, then fetches each full row from the table. Good for a few rows.' },
        { title: 'Index Only Scan', detail: 'Answers from the index, and usually skips the table. Possible when the index holds every column the query needs.' },
        { title: 'Bitmap Heap Scan', detail: 'First a Bitmap Index Scan collects the locations of all matching rows. Then the table, the [[heap]], is read page by page in storage order. Good for a medium number of rows.' },
        { title: 'Nested Loop', detail: 'For each row from one side, looks up the matching rows on the other side. Fast when one side is small and the other has an index.' },
        { title: 'Hash Join', detail: 'Builds a lookup table from one side in memory, then checks each row of the other side against it. Good for big joins.' },
        { title: 'Sort', detail: 'Puts rows in order, for ORDER BY or for another node that needs sorted input. Big sorts can spill onto disk and get slow.' },
      ],
    },
    {
      kind: 'text',
      heading: 'When the guesses are wrong',
      body: 'Compare **rows=** in the first brackets (the guess) with **rows=** in the actual brackets. If the planner expected 10 rows and got 50,000, it planned for the wrong job. It may pick a Nested Loop where a Hash Join would be far faster.\n\nThe usual cause is out-of-date [[statistics]], for example after loading a lot of new data. The command `ANALYZE orders;` refreshes them. ([[PostgreSQL]] also refreshes them by itself from time to time.) Note that ANALYZE on its own is a different command from EXPLAIN ANALYZE.',
    },
    {
      kind: 'text',
      heading: 'A Seq Scan is not always bad',
      body: 'A table of 30 rows fits on one page. Reading it straight through costs less than looking in an index and then jumping to the rows. So the planner reads small tables in full, on purpose. It does the same when a query needs most of a table\'s rows.\n\nThat is why you must test with a realistic amount of data. On your laptop, 50 test rows give a Seq Scan, and that is fine. With 5,000,000 real rows, the same query may need an index.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'EXPLAIN ANALYZE really runs the statement',
      body: 'EXPLAIN only plans. EXPLAIN ANALYZE runs the statement for real. Put it in front of an UPDATE, and the rows really change. For statements that change data, use plain EXPLAIN, or try it on a copy of the database.',
    },
    {
      kind: 'summary',
      points: [
        'The query planner chooses how to run a query, from guesses based on table statistics. EXPLAIN shows its plan.',
        'EXPLAIN ANALYZE really runs the query, and shows actual times and rows next to the guesses.',
        'A plan is a tree of nodes. Read it from the most indented lines outwards, and look for the node where the time goes.',
        'Guessed rows far from actual rows point to stale statistics. ANALYZE refreshes them.',
        'Change one thing, then measure again. Test with realistic data, because small tables are read in full on purpose.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Reading cost as milliseconds.', why: 'Cost is a score in the planner\'s own units. Only actual time, from EXPLAIN ANALYZE, is a real time.', fix: 'Use cost to compare plans. Use actual time and Execution Time to measure.' },
    { mistake: 'Testing a query on a tiny table and deciding it is fast.', why: 'With a few rows, every plan is quick, and the planner often reads the table in full. The real table may be a million times bigger.', fix: 'Run EXPLAIN ANALYZE on a copy with a realistic amount of data.' },
    { mistake: 'Changing several things at once, such as adding three indexes and rewriting the query.', why: 'You cannot tell which change helped, and the unused indexes still slow down every write.', fix: 'Change one thing, measure again, and keep only what helped.' },
  ],
  realWorld: [
    'When a page gets slow, the first question in many teams is "what does EXPLAIN ANALYZE say?".',
    'There are free websites that draw a PostgreSQL plan as a picture, and colour the slowest node.',
    'After loading a large amount of data at once, teams often run ANALYZE, so the planner\'s guesses are right.',
  ],
  activities: [
    {
      kind: 'match',
      id: 'plan-nodes',
      title: 'Match the Plan Nodes',
      brief: 'Drop each description onto the plan node that does it.',
      difficulty: 2,
      xp: 100,
      hints: [
        'Scan nodes read tables or indexes. Join nodes combine two inputs.',
        'Only one node can usually answer from an index without visiting the table.',
        'A lookup built in memory is the hash idea from the joins lesson.',
      ],
      targets: [
        { id: 'seq', label: 'Seq Scan' },
        { id: 'index', label: 'Index Scan' },
        { id: 'indexonly', label: 'Index Only Scan' },
        { id: 'bitmap', label: 'Bitmap Heap Scan' },
        { id: 'nested', label: 'Nested Loop' },
        { id: 'hash', label: 'Hash Join' },
        { id: 'sort', label: 'Sort' },
      ],
      cards: [
        { id: 'c1', label: 'Reads every row of the table, one after another', targetId: 'seq', wrongFeedback: 'Reading everything in storage order, with no index, is the plainest scan.' },
        { id: 'c2', label: 'Finds entries in an index, then fetches each full row from the table', targetId: 'index', wrongFeedback: 'It uses the index and then visits the table for every row it finds.' },
        { id: 'c3', label: 'Gets every column it needs from the index, and usually skips the table', targetId: 'indexonly', wrongFeedback: 'Only one scan can usually skip the table.' },
        { id: 'c4', label: 'Collects the locations of all matching rows first, then reads the table page by page', targetId: 'bitmap', wrongFeedback: 'Collecting locations first, then reading pages in order, is the two-step scan.' },
        { id: 'c5', label: 'For each row on one side, looks up the matching rows on the other side', targetId: 'nested', wrongFeedback: 'This is a loop inside a loop, like the two-loop join.' },
        { id: 'c6', label: 'Builds a lookup table from one side in memory, then checks every row of the other side against it', targetId: 'hash', wrongFeedback: 'A lookup built in memory first is the hash method.' },
        { id: 'c7', label: 'Puts rows in order for ORDER BY', targetId: 'sort', wrongFeedback: 'This node only puts rows in order.' },
      ],
    },
    {
      kind: 'order',
      id: 'slow-query-routine',
      title: 'The Slow Query Routine',
      brief: 'Put the steps of fixing a slow query in the order you should do them.',
      difficulty: 2,
      xp: 100,
      hints: [
        'You cannot read a plan before you know which query is slow.',
        'Measure before you change anything, and again after.',
      ],
      items: [
        { id: 'find', label: 'Find which query is slow', detail: 'For example, the one the slow page runs most' },
        { id: 'copy', label: 'Get a copy of the data with a realistic number of rows' },
        { id: 'explain', label: 'Run EXPLAIN ANALYZE on the query' },
        { id: 'node', label: 'Find the node where most of the time goes', detail: 'Such as a big Seq Scan or a big Sort' },
        { id: 'compare', label: 'Compare guessed rows with actual rows for that node', detail: 'Far apart? The statistics may be stale' },
        { id: 'change', label: 'Change one thing', detail: 'Add an index, rewrite the query, or run ANALYZE' },
        { id: 'measure', label: 'Run EXPLAIN ANALYZE again and compare Execution Time' },
      ],
      orderingRules: [
        { before: 'find', after: 'copy', reason: 'First find out which query to look at.' },
        { before: 'copy', after: 'explain', reason: 'A plan on a tiny table can be completely different from the real one.' },
        { before: 'explain', after: 'node', reason: 'You need the plan before you can find its slowest node.' },
        { before: 'node', after: 'compare', reason: 'Check the guesses for the node that matters.' },
        { before: 'compare', after: 'change', reason: 'Understand the problem before you change anything.' },
        { before: 'change', after: 'measure', reason: 'Only a second measurement proves the change helped.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'plans-check',
      title: 'Plan Reader',
      brief: 'Read real-looking plans and decide what they tell you.',
      difficulty: 3,
      xp: 130,
      passThreshold: 0.8,
      hints: ['Compare guessed rows with actual rows.', 'Rows Removed by Filter shows how many rows were read for nothing.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'This query is slow on a big table. What is the most likely fix?',
          code: 'Seq Scan on orders  (cost=0.00..1887.00 rows=10 width=40) (actual time=0.015..9.871 rows=12 loops=1)\n  Filter: (customer_id = 42)\n  Rows Removed by Filter: 99988',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: 'Add an index on orders (customer_id).' },
            { id: 'b', text: 'Run ANALYZE, because the guesses are wrong.', feedback: 'The guess (10) and the real count (12) are close. The statistics are fine.' },
            { id: 'c', text: 'Nothing: a Seq Scan is always the fastest plan.', feedback: 'Here it read 100,000 rows to keep 12. An index would find them directly.' },
          ],
          correct: ['a'],
          explanation: 'Reading 100,000 rows to keep 12 is the classic sign of a missing index on the filtered column.',
        },
        {
          id: 'q2', type: 'choice', style: 'concept',
          prompt: 'A plan says cost=0.00..1887.00. What does 1887.00 mean?',
          options: [
            { id: 'a', text: 'The planner\'s guess of the total work, in its own units, for comparing plans' },
            { id: 'b', text: '1887 milliseconds', feedback: 'Cost is not a time. Only actual time, from EXPLAIN ANALYZE, is in milliseconds.' },
            { id: 'c', text: 'The number of rows in the table', feedback: 'Rows are shown separately, as rows=.' },
          ],
          correct: ['a'],
          explanation: 'The two numbers are guessed work before the first row and for all rows. They are scores, not times.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading',
          prompt: 'Yesterday, two million rows were loaded into this table. What should you try first?',
          code: 'Nested Loop  (cost=0.85..16.90 rows=1 width=48) (actual time=0.040..2210.350 rows=48210 loops=1)',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: 'Run ANALYZE on the tables, so the planner\'s statistics match the new data.' },
            { id: 'b', text: 'Add more memory to the machine.', feedback: 'The real problem is the guess: 1 row expected, 48,210 found. Fix the statistics first.' },
            { id: 'c', text: 'Nothing. The plan looks normal.', feedback: 'A guess of 1 row against 48,210 real ones is a huge gap.' },
          ],
          correct: ['a'],
          explanation: 'The planner expected 1 row and got 48,210, so it chose a plan for the wrong job. Fresh statistics after a big load usually fix that.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'The countries table has 30 rows, and its plan shows a Seq Scan. Is that a problem?',
          options: [
            { id: 'a', text: 'No. A tiny table is cheaper to read in full than through an index.' },
            { id: 'b', text: 'Yes. Every Seq Scan should become an Index Scan.', feedback: 'For a handful of rows, the extra steps of an index cost more than they save.' },
            { id: 'c', text: 'Yes. The table must be missing its primary key.', feedback: 'Even with an index, the planner chooses to read tiny tables in full.' },
          ],
          correct: ['a'],
          explanation: 'The planner reads small tables in full on purpose. Look for Seq Scans on big tables that keep only a few rows.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'Someone wants to see why an update is slow, and runs this on the live database. What happens?',
          code: 'EXPLAIN ANALYZE\nUPDATE orders SET status = \'late\' WHERE shipped_at IS NULL;',
          codeLanguage: 'sql',
          options: [
            { id: 'a', text: 'The update really runs, and every matching order gets the new status.' },
            { id: 'b', text: 'Nothing changes. EXPLAIN never touches data.', feedback: 'Plain EXPLAIN does not. EXPLAIN ANALYZE really runs the statement.' },
            { id: 'c', text: 'The database refuses to run EXPLAIN ANALYZE on an UPDATE.', feedback: 'It allows it, and runs the UPDATE for real.' },
          ],
          correct: ['a'],
          explanation: 'EXPLAIN ANALYZE executes the statement to measure it. Use plain EXPLAIN, or a copy of the database, for statements that change data.',
        },
        {
          id: 'q6', type: 'choice', style: 'code-reading',
          prompt: 'This is the join plan from the lesson. Which statement about it is true?',
          code: 'Hash Join  (actual time=0.512..11.204 rows=495 loops=1)\n  ->  Seq Scan on orders o  (actual time=0.010..10.401 rows=495 loops=1)\n        Rows Removed by Filter: 99505\n  ->  Hash  (actual time=0.480..0.481 rows=1000 loops=1)\n        ->  Seq Scan on users u  (actual time=0.005..0.180 rows=1000 loops=1)',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: 'Most of the time goes on reading orders: 100,000 rows to keep 495.' },
            { id: 'b', text: 'Most of the time goes on reading users.', feedback: 'Reading users took about 0.2 ms. Reading orders took about 10.4 ms.' },
            { id: 'c', text: 'The top line runs first, so the Hash Join is the slow part.', feedback: 'The top node\'s time includes everything below it. Read from the inside out.' },
          ],
          correct: ['a'],
          explanation: '495 kept plus 99,505 removed is 100,000 rows read. That scan takes about 10.4 of the 11.2 ms. An index on total might help, if few orders are over 500.',
        },
      ],
    },
  ],
  masteryRequires: ['plan-nodes', 'plans-check'],
};

/* ================================================================== */
/* db.migrations                                                        */
/* ================================================================== */

const MIGRATION_TOOL = '// The migration tool (do not change): runs every migration whose id\n// is not in db.applied yet, in id order, then records its id.\nfunction applyAll(db, migrations) {\n  const todo = migrations\n    .filter((m) => !db.applied.includes(m.id))\n    .sort((a, b) => (a.id < b.id ? -1 : 1));\n  for (const m of todo) {\n    for (const column of m.adds) {\n      db.columns.push(column);\n    }\n    db.applied.push(m.id);\n  }\n}\n';

const MIGRATION_RUN = '\n// The live database ran 001 and 002 last month, before anyone edited 002.\nconst live = { columns: ["id", "email", "bio"], applied: ["001", "002"] };\n// A teammate\'s brand-new, empty database.\nconst fresh = { columns: [], applied: [] };\n\napplyAll(live, migrations);\napplyAll(fresh, migrations);\nconsole.log("live:  " + live.columns.join(", "));\nconsole.log("fresh: " + fresh.columns.join(", "));\n';

const migrationsLesson: Lesson = {
  estimatedMinutes: 35,
  objectives: [
    { id: 'o1', text: 'Explain why changes to tables are written as numbered migration files instead of being typed by hand.' },
    { id: 'o2', text: 'Work out which migrations a database still needs, and run them in order.' },
    { id: 'o3', text: 'Explain why a migration that has already run elsewhere must never be edited, and fix it with a new one.' },
    { id: 'o4', text: 'Tell a schema migration from a data migration, and say why both are tested on realistic data.' },
  ],
  newTerms: [
    { term: 'schema', plain: 'The shape of a database: its tables, their columns and types, and their rules. It is not the data itself.' },
    { term: 'migration', plain: 'A small numbered file that changes the schema by one step, such as adding a column. Migrations are kept with the app\'s code and run in order.', concept: 'migrations' },
    { term: 'migration tool', plain: 'A program that finds the migrations a database has not run yet, runs them in number order, and notes each one it ran.', concept: 'migrations' },
    { term: 'migrations table', plain: 'A small table the migration tool keeps inside each database. It lists every migration that database has already run.', concept: 'migrations' },
    { term: 'ALTER TABLE', plain: 'The SQL command that changes a table that already exists, for example to add or rename a column.' },
    { term: 'up and down', plain: 'The up part of a migration makes its change. The down part, if you write one, undoes it.' },
    { term: 'data migration', plain: 'A migration that changes the rows themselves, not the shape of the tables. For example, filling in a new column for every existing user.', concept: 'migrations' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Migrations are like a building\'s renovation log',
      intro: 'Picture a row of identical houses, built from one plan. Every change to the plan goes into a numbered logbook. Each house works through the log, job by job, in order.',
      pairs: [
        { icon: '🏗️', everyday: 'The current layout of a house', idea: 'The database [[schema]]: its tables and columns' },
        { icon: '📒', everyday: 'A numbered logbook of jobs: 1, 2, 3…', idea: '[[migration|Migration]] files: 001, 002, 003…' },
        { icon: '✅', everyday: 'A tick next to each job a house has done', idea: 'The [[migrations table]] records what each database has run' },
        { icon: '🏘️', everyday: 'Every house follows the same log, so they all end up the same', idea: 'Your laptop, a teammate\'s and the live database all get the same steps' },
        { icon: '🧱', everyday: 'You never rewrite an old job. You add a new one: "move the wall back"', idea: 'Never edit a migration that has run. Add a new one' },
      ],
      limits: 'Builders read the log themselves. A [[migration tool]] works through it for you, automatically. And some jobs cannot be undone: a removed column takes its data with it.',
    },
    {
      kind: 'text',
      heading: 'The trouble with changing tables by hand',
      body: 'Say you need a bio column for users. You type `ALTER TABLE users ADD COLUMN bio text;` into your own database, and your copy of the app works.\n\nBut your teammate\'s database has no bio column. Nor does the live database that real users use. The app breaks there. And a month later, nobody remembers exactly what was typed, or where.',
    },
    {
      kind: 'text',
      heading: 'Every change becomes a numbered file',
      body: 'A **[[migration]]** is a small file that changes the [[schema]] by one step. Each one gets a number, so the order is clear. The files are kept with the app\'s code.\n\nYou never type changes into a database by hand. You write a migration, and a **[[migration tool]]** runs it for you. The same files run on every database, so every database gets the same changes in the same order.',
    },
    {
      kind: 'code',
      heading: 'A folder of migrations',
      language: 'text',
      code: 'migrations/\n  001_create_users.sql\n  002_add_bio_to_users.sql\n  003_create_notes.sql\n  004_add_title_length_check.sql',
      caption: 'The number says the order. The rest of the name says what the step does.',
    },
    {
      kind: 'code',
      heading: 'What two of the files say',
      language: 'sql',
      code: '-- 001_create_users.sql\nCREATE TABLE users (\n  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  email text NOT NULL UNIQUE\n);\n\n-- 002_add_bio_to_users.sql\nALTER TABLE users ADD COLUMN bio text;',
      caption: 'Each file does one small step. [[ALTER TABLE]] changes a table that already exists.',
    },
    {
      kind: 'text',
      heading: 'How the tool knows what to run',
      body: 'The tool keeps a **[[migrations table]]** inside each database. It lists the migrations that database has already run.\n\nEach time the tool runs, it compares the files with that table. Any file not in the table is pending. The tool runs the pending ones in number order. After each one, it adds a row to the table. Each tool names this table differently, such as knex_migrations or flyway_schema_history.',
    },
    {
      kind: 'sequence',
      heading: 'One run of the migration tool',
      intro: 'The database has run 001 and 002. The folder now holds four files. Step through what the tool does, today and again tomorrow.',
      lanes: [
        { id: 'files', label: 'Migration files', icon: '📁', sub: 'kept with the code' },
        { id: 'tool', label: 'Migration tool', icon: '🔧', sub: 'runs the files' },
        { id: 'db', label: 'Database', icon: '🗄️', sub: 'with its migrations table' },
      ],
      steps: [
        { from: 'tool', to: 'files', label: 'Which files are there?', note: 'The tool lists the folder.' },
        { from: 'files', to: 'tool', label: '001, 002, 003, 004', note: 'Four migrations, numbered in order.' },
        { from: 'tool', to: 'db', label: 'Which have you run?', note: 'The tool reads the migrations table.' },
        { from: 'db', to: 'tool', label: '001, 002', note: 'This database is two steps behind.' },
        { from: 'tool', label: 'Pending: 003, then 004', note: 'Files missing from the table are pending. They run in number order.' },
        { from: 'tool', to: 'db', label: 'Run 003_create_notes.sql', note: 'The notes table is created.' },
        { from: 'tool', to: 'db', label: 'Record 003', note: 'A row for 003 goes into the migrations table, so it never runs here again.' },
        { from: 'tool', to: 'db', label: 'Run 004, record 004', note: 'The next file runs, and is recorded too.', tone: 'good' },
        { from: 'tool', to: 'db', label: 'Tomorrow: which have you run?', note: 'Running the tool again is safe.' },
        { from: 'db', to: 'tool', label: '001, 002, 003, 004', note: 'Everything is recorded. Nothing is pending, so the tool does nothing.', tone: 'good' },
      ],
    },
    {
      kind: 'text',
      heading: 'Same steps, same result, everywhere',
      body: 'A brand-new database starts empty and runs 001, 002, 003 and 004. An older database runs only the ones it is missing. Both end up with exactly the same schema.\n\nThat is the whole point. A new teammate builds a correct database just by running the tool. The live database gets each change once, in the right order.',
    },
    {
      kind: 'text',
      heading: 'Up and down',
      body: 'Many tools let a migration have two parts. The **up** part makes the change. The **down** part, if you write one, undoes it.\n\nA down step is handy on your own laptop, while you try things out. On a database with real data, be careful. Undoing "add a column" means removing that column, and every value in it.',
    },
    {
      kind: 'code',
      heading: 'A migration with up and down',
      language: 'sql',
      code: '-- 002_add_bio_to_users.sql\n\n-- up: make the change\nALTER TABLE users ADD COLUMN bio text;\n\n-- down: undo it (this also removes every bio)\nALTER TABLE users DROP COLUMN bio;',
      caption: 'How up and down are written depends on the tool. Some use two sections of one file, some use two files.',
    },
    {
      kind: 'text',
      heading: 'Never edit a migration that has already run',
      body: 'Once 002 has run on any database other than your own, treat it as finished. The tool will never run 002 there again, because the migrations table says it is done.\n\nIf you edit 002, only brand-new databases get your edit. Older ones keep the old version. The databases quietly drift apart. Some tools, such as Flyway, notice that an applied file changed, and stop with an error.\n\nTo change something, write a **new** migration, such as 005, that makes the change.',
    },
    {
      kind: 'text',
      heading: 'Read migrations like any other code',
      body: 'Migrations live with the app\'s code, so teammates can read each one before it runs anywhere shared. That matters. One careless line, such as dropping the wrong column, can wipe out real data.',
    },
    {
      kind: 'text',
      heading: 'Changing the data, not just the shape',
      body: 'Most migrations change the schema: they add a table, a column or a rule. A **[[data migration]]** changes the rows instead. For example, a new display_name column starts empty, so a data migration fills it in for every existing user.',
    },
    {
      kind: 'code',
      heading: 'A schema step, then a data step',
      language: 'sql',
      code: '-- 005_add_display_name.sql\nALTER TABLE users ADD COLUMN display_name text;\n\n-- 006_fill_display_name.sql\nUPDATE users SET display_name = email WHERE display_name IS NULL;',
      caption: '005 changes the shape of the table. 006 changes the rows in it.',
    },
    {
      kind: 'text',
      heading: 'Test on a copy with real-sized data',
      body: 'On your laptop, users may have 20 rows. The live table may have 20 million. Some changes must visit every row:\n\n- An UPDATE over a whole big table can take many minutes.\n- Adding NOT NULL to an existing column makes the database check every row.\n- Changing a column\'s type often rewrites the whole table.\n\nWhile such a change runs, other queries on that table may have to wait. So try every migration on a copy with realistic data first, and time it.',
    },
    {
      kind: 'text',
      heading: 'Tools you may meet',
      body: 'You rarely write the migration tool yourself. Common ones are **Prisma Migrate**, **Knex**, **node-pg-migrate** and **Flyway**. They differ in details, but all follow the same idea: numbered steps, run in order, recorded in a table.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Never edit a migration that has run elsewhere',
      body: 'The tool will not run it again on databases that already have it, so they never see your edit. Leave old migrations exactly as they are. Write a new migration for every new change.',
    },
    {
      kind: 'summary',
      points: [
        'A migration is a small numbered file that changes the schema by one step. Migrations are kept with the code.',
        'A migration tool runs the pending migrations in number order, and records each one in the database\'s migrations table.',
        'Every database runs the same steps, so they all end up with the same schema.',
        'Never edit a migration that has already run elsewhere. Add a new one instead.',
        'Data migrations change rows, not shape. Test every migration on a copy with realistic data.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Changing the live database by hand, "just this once".', why: 'No file records the change, so other databases never get it, and nobody can tell what was done.', fix: 'Write a migration for every change, however small, and let the tool run it.' },
    { mistake: 'Editing a migration after it has run on other databases.', why: 'The tool will not run it again there, so those databases miss the edit and drift apart.', fix: 'Leave it as it is. Write a new migration that makes the change.' },
    { mistake: 'Running a big migration on the live database without trying it first.', why: 'It may take many minutes on millions of rows, and other queries may wait for it.', fix: 'Run it on a copy with realistic data first, and time it.' },
  ],
  realWorld: [
    'A new teammate can build a complete, correct database with one command, by running every migration from 001.',
    'The migrations folder is a history of the database: you can see when and why each column arrived.',
    'Many teams run the migration tool automatically, every time a new version of the app goes live.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'migration-lab',
      title: 'Write a Migration Tool',
      brief: 'Write the two jobs of a migration tool: find the pending migrations, then run them in order and record each one.',
      difficulty: 3,
      xp: 160,
      hints: [
        'In pending, use filter with !applied.includes(m.id). filter gives back a new array, so the input stays as it was.',
        'Sort the new array by id: .sort((a, b) => (a.id < b.id ? -1 : 1)). Zero-padded ids such as "002" sort correctly as text.',
        'In applyAll, call pending(migrations, db.applied) once. Then loop: m.run(db), then db.applied.push(m.id).',
      ],
      starterCode: '// A small model of a migration tool.\n// A migration is { id: "003", name: "create_notes", run: function (db) { ... } }.\n// A database is { tables: {}, applied: ["001", "002"] }.\n// "applied" plays the part of its migrations table: the ids it has already run.\n\n// 1. pending(migrations, applied): give back the migrations whose id is NOT in\n//    applied, sorted by id ("001" before "002"). Do not change the input array.\nfunction pending(migrations, applied) {\n  // your code here\n}\n\n// 2. applyAll(db, migrations): run every pending migration, in id order.\n//    For each one: call m.run(db), then push m.id into db.applied.\n//    Give back an array of the ids that ran, in order.\nfunction applyAll(db, migrations) {\n  // your code here\n}\n\nconst migrations = [\n  { id: "002", name: "add_bio", run: function (db) { db.tables.users.push("bio"); } },\n  { id: "001", name: "create_users", run: function (db) { db.tables.users = ["id", "email"]; } },\n  { id: "003", name: "create_notes", run: function (db) { db.tables.notes = ["id", "title"]; } },\n];\n\nconst fresh = { tables: {}, applied: [] };\nconsole.log(applyAll(fresh, migrations));\nconsole.log(fresh);\n',
      tests: [
        { id: 't1', description: 'pending leaves out what has already run', assert: 'pending(migrations, ["001"]).map((m) => m.id).join(",") === "002,003"' },
        { id: 't2', description: 'pending sorts by id, even when the list is out of order', assert: 'pending(migrations, []).map((m) => m.id).join(",") === "001,002,003"' },
        { id: 't3', description: 'pending does not change the order of the input array', assert: '(() => { pending(migrations, []); return migrations.map((m) => m.id).join(",") === "002,001,003"; })()' },
        { id: 't4', description: 'applyAll builds an empty database from scratch and records all three', assert: '(() => { const db = { tables: {}, applied: [] }; const ran = applyAll(db, migrations); return ran.join(",") === "001,002,003" && db.applied.join(",") === "001,002,003" && db.tables.users.join(",") === "id,email,bio" && db.tables.notes.join(",") === "id,title"; })()' },
        { id: 't5', description: 'applyAll runs only what an older database is missing', assert: '(() => { const db = { tables: { users: ["id", "email"] }, applied: ["001"] }; const ran = applyAll(db, migrations); return ran.join(",") === "002,003" && db.tables.users.join(",") === "id,email,bio" && db.applied.join(",") === "001,002,003"; })()' },
        { id: 't6', description: 'Running applyAll a second time changes nothing', assert: '(() => { const db = { tables: {}, applied: [] }; applyAll(db, migrations); const again = applyAll(db, migrations); return Array.isArray(again) && again.length === 0 && db.tables.users.join(",") === "id,email,bio" && db.applied.length === 3; })()' },
      ],
      solution: 'function pending(migrations, applied) {\n  return migrations\n    .filter((m) => !applied.includes(m.id))\n    .sort((a, b) => (a.id < b.id ? -1 : 1));\n}\n\nfunction applyAll(db, migrations) {\n  const ran = [];\n  for (const m of pending(migrations, db.applied)) {\n    m.run(db);\n    db.applied.push(m.id);\n    ran.push(m.id);\n  }\n  return ran;\n}\n\nconst migrations = [\n  { id: "002", name: "add_bio", run: function (db) { db.tables.users.push("bio"); } },\n  { id: "001", name: "create_users", run: function (db) { db.tables.users = ["id", "email"]; } },\n  { id: "003", name: "create_notes", run: function (db) { db.tables.notes = ["id", "title"]; } },\n];\n\nconst fresh = { tables: {}, applied: [] };\nconsole.log(applyAll(fresh, migrations));\nconsole.log(fresh);\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'debug',
      id: 'edited-migration',
      title: 'The Column That Only Exists Sometimes',
      brief: 'The app works on new databases but breaks on the live one. Find out why from the evidence, then fix the list of migrations so every database ends up the same.',
      difficulty: 3,
      xp: 160,
      hints: [
        'Look at the live database\'s applied list. Will the tool ever run 002 there again?',
        'Put 002 back the way it was when the live database ran it: it only added "bio".',
        'Add a new migration with a new number after 002 that adds "location".',
      ],
      ticket: {
        title: 'PROFILE-31: Profile page broken on the live site',
        reporter: 'On-duty developer',
        severity: 'high',
        body: 'The new "location" field works on every laptop and on fresh test databases. On the live database, the profile page fails. Last week someone added "location" to migration 002, because 002 was already about the profile.',
      },
      evidence: [
        { label: 'Error from the live database', content: 'ERROR:  column "location" does not exist' },
        { label: 'Live database: migrations table', content: 'version  applied_at\n001      2026-11-02 10:14\n002      2026-11-09 16:40' },
        { label: 'Columns on each database', content: 'live:  id, email, bio\nfresh: id, email, bio, location' },
      ],
      buggyCode: `${MIGRATION_TOOL}\n// The project's migrations.\nconst migrations = [\n  { id: "001", adds: ["id", "email"] },\n  { id: "002", adds: ["bio", "location"] }, // "location" was added here last week\n];\n${MIGRATION_RUN}`,
      tests: [
        { id: 't1', description: 'The live database gets the location column', assert: 'live.columns.includes("location")' },
        { id: 't2', description: 'The live database and a brand-new one end up with the same columns', assert: 'live.columns.join(",") === fresh.columns.join(",")' },
        { id: 't3', description: 'Migration 002 is back exactly as it was when the live database ran it', assert: 'migrations.find((m) => m.id === "002").adds.join(",") === "bio"' },
        { id: 't4', description: 'location arrives in a new migration, numbered after 002', assert: 'migrations.some((m) => m.id > "002" && m.adds.includes("location"))' },
      ],
      rootCause: 'Migration 002 was **edited after it had already run** on the live database. The live migrations table already lists 002, so the tool never runs it there again. Only brand-new databases ran the edited version, so the databases drifted apart.\n\nThe fix puts 002 back exactly as it was, and adds the change as a **new** migration, 003. The tool sees 003 is pending everywhere, so every database gets the location column, in the same order.',
      solution: `${MIGRATION_TOOL}\n// The project's migrations.\nconst migrations = [\n  { id: "001", adds: ["id", "email"] },\n  { id: "002", adds: ["bio"] },\n  { id: "003", adds: ["location"] },\n];\n${MIGRATION_RUN}`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'migrations-check',
      title: 'Migration Check',
      brief: 'Decide what the migration tool will do, and how to change a schema safely.',
      difficulty: 2,
      xp: 120,
      passThreshold: 0.8,
      hints: ['The migrations table decides what is pending.', 'A migration that has run elsewhere is finished: add a new one instead.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'A database\'s migrations table lists 001, 002 and 003. The folder holds 001 to 005. What does the tool run?',
          options: [
            { id: 'a', text: '004, then 005' },
            { id: 'b', text: 'All five, from 001', feedback: 'The first three are recorded as done, so they are skipped.' },
            { id: 'c', text: 'Only 005, the newest', feedback: 'Every pending file runs, in number order: 004 before 005.' },
          ],
          correct: ['a'],
          explanation: 'Files missing from the migrations table are pending. They run in number order, and each one is recorded.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'Migration 003 ran on the live database last week. Today someone edits 003 to add one more column. What happens to the live database next time the tool runs?',
          options: [
            { id: 'a', text: 'Nothing. 003 is already recorded there, so the edit never reaches it.' },
            { id: 'b', text: 'The tool runs the new version of 003 again.', feedback: 'The tool decides from ids. 003 is already in the migrations table, so it is not pending.' },
            { id: 'c', text: 'Only the new column is added.', feedback: 'The tool will not run 003 again, so no new column arrives. (Some tools, such as Flyway, stop with an error instead.)' },
          ],
          correct: ['a'],
          explanation: 'Only new databases would get the edited 003. The live one never does. Changes always go in a new migration.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'Migration 004 created a column called adress, with a spelling mistake. It has already run on the live database. How do you fix it?',
          options: [
            { id: 'a', text: 'Write migration 007: ALTER TABLE users RENAME COLUMN adress TO address;' },
            { id: 'b', text: 'Fix the spelling inside 004.', feedback: '004 will never run again on databases that have it, so they keep adress.' },
            { id: 'c', text: 'Rename the column by hand on the live database.', feedback: 'Then no file records it, and every other database still has the old name.' },
          ],
          correct: ['a'],
          explanation: 'A new migration reaches every database, in order, and leaves a record of what changed.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept',
          prompt: 'Select ALL the data migrations: the ones that change rows rather than the shape of tables.',
          options: [
            { id: 'a', text: 'UPDATE users SET country = \'NL\' WHERE country IS NULL;' },
            { id: 'b', text: 'ALTER TABLE users ADD COLUMN country text;', feedback: 'Adding a column changes the shape of the table: a schema migration.' },
            { id: 'c', text: 'UPDATE products SET price_cents = price * 100;' },
            { id: 'd', text: 'CREATE TABLE tags (id integer, name text);', feedback: 'Creating a table changes the schema.' },
          ],
          correct: ['a', 'c'],
          explanation: 'The two UPDATE statements change values in existing rows. Adding columns and tables changes the schema.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'A migration adds NOT NULL to a column. It took one second on your laptop. The live table has 30 million rows. What should you do before running it there?',
          options: [
            { id: 'a', text: 'Try it on a copy with realistic data, and time it. Every row must be checked, and other queries may wait.' },
            { id: 'b', text: 'Nothing. It took one second, so it is safe.', feedback: 'Your laptop table is tiny. The live one is a million times bigger.' },
            { id: 'c', text: 'Run its down step first, just in case.', feedback: 'The down step undoes a change. It does not tell you how long the up step takes.' },
          ],
          correct: ['a'],
          explanation: 'Some changes visit every row. On a big table they can take minutes, and block other work while they run. Test with realistic data first.',
        },
        {
          id: 'q6', type: 'choice', style: 'code-reading',
          prompt: 'This is the down step of a migration. What happens to the users\' bios if someone runs it on the live database?',
          code: 'ALTER TABLE users DROP COLUMN bio;',
          codeLanguage: 'sql',
          options: [
            { id: 'a', text: 'They are gone. Removing the column removes every value in it.' },
            { id: 'b', text: 'They are kept, and come back if the up step runs again.', feedback: 'Running up again makes a new, empty bio column. The old values are lost.' },
            { id: 'c', text: 'The tool saves them in the migrations table first.', feedback: 'The migrations table only lists which migrations ran.' },
          ],
          correct: ['a'],
          explanation: 'A down step can destroy data. Use it freely on your own laptop, but very carefully where real data lives.',
        },
      ],
    },
  ],
  masteryRequires: ['migration-lab', 'edited-migration', 'migrations-check'],
};

/* ================================================================== */
/* db.pooling                                                           */
/* ================================================================== */

const POOL_LAB_SCENARIO = '\n// A scenario (do not change): three requests share a pool of two connections.\n// Each "query" takes a while, played by setTimeout.\nconst pool = { free: ["conn1", "conn2"], waiting: [] };\nconst log = [];\nfunction handle(name, ms) {\n  acquire(pool, (conn) => {\n    log.push(name + " got " + conn);\n    setTimeout(() => {\n      log.push(name + " done");\n      release(pool, conn);\n    }, ms);\n  });\n}\nhandle("A", 30);\nhandle("B", 10);\nhandle("C", 10);\nsetTimeout(() => console.log(log), 100);\n';

const LEAK_SETUP = '// A small model of a pool with 3 connections (do not change).\nconst pool = { free: ["c1", "c2", "c3"], waiting: [] };\nfunction acquire(callback) {\n  if (pool.free.length > 0) {\n    callback(pool.free.shift());\n  } else {\n    pool.waiting.push(callback);\n  }\n}\nfunction release(conn) {\n  if (pool.waiting.length > 0) {\n    pool.waiting.shift()(conn);\n  } else {\n    pool.free.push(conn);\n  }\n}\n// A fake query (do not change). It answers after 5 ms.\n// Ids over 100 do not exist, so the callback gets an error message.\nfunction findNote(conn, id, callback) {\n  setTimeout(() => {\n    if (id > 100) {\n      callback("no note " + id, null);\n    } else {\n      callback(null, { id: id, title: "Note " + id });\n    }\n  }, 5);\n}\n\nconst answers = [];\n';

const LEAK_TRAFFIC = '\n// Traffic: six requests, and some ask for notes that do not exist.\n[1, 500, 501, 502, 2, 3].forEach((id) => showNote(id));\nsetTimeout(() => console.log(answers, "free connections: " + pool.free.length), 100);\n';

const pooling: Lesson = {
  estimatedMinutes: 40,
  objectives: [
    { id: 'o1', text: 'Explain why opening a database connection for every request is slow, and why the database limits connections.' },
    { id: 'o2', text: 'Follow a request as it borrows a connection from a pool, waits when none is free, and gives it back.' },
    { id: 'o3', text: 'Choose a sensible pool size, and check that every copy of the app together stays under the database\'s limit.' },
    { id: 'o4', text: 'Find and fix a connection leak: a path through the code that never gives its connection back.' },
  ],
  newTerms: [
    { term: 'database server', plain: 'The program that runs the database, often on a machine of its own. Your app talks to it over the network.', concept: 'client-server' },
    { term: 'request', plain: 'One message asking your app for something, such as a page. Your app works on many of them at the same time.', concept: 'request-response' },
    { term: 'connection', plain: 'An open line between your app and the database server. Queries and their answers travel along it, one query at a time.' },
    { term: 'connection pool', plain: 'A small set of connections that stay open. Each request borrows one, uses it and gives it back, instead of opening its own.', concept: 'pooling' },
    { term: 'max_connections', plain: 'The PostgreSQL setting for how many connections it accepts at once. The default is 100.' },
    { term: 'connection leak', plain: 'A bug where some code borrows a connection and never gives it back. The pool slowly runs out.', concept: 'pooling' },
    { term: 'PgBouncer', plain: 'A small separate program that sits between many copies of an app and PostgreSQL. It shares a few real connections among all of them.', concept: 'pooling' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A pool is like a car-hire desk',
      intro: 'A car-hire desk does not build a new car for each customer. It keeps a few cars ready, lends them out, and waits for them to come back.',
      pairs: [
        { icon: '🚗', everyday: 'A hire car, fuelled up with the keys in it', idea: 'An open [[connection]], already signed in to the database' },
        { icon: '🏢', everyday: 'The desk keeps a few cars ready', idea: 'The [[connection pool]] keeps a few connections open' },
        { icon: '🔑', everyday: 'A customer takes the keys, drives, and brings the car back', idea: 'A [[request]] borrows a connection, runs its query and gives it back' },
        { icon: '⏳', everyday: 'All cars are out, so the next customer waits in line', idea: 'When every connection is busy, requests wait in a queue' },
        { icon: '🚫', everyday: 'A customer who never returns the car', idea: 'A [[connection leak]]: one connection fewer for everyone, for good' },
      ],
      limits: 'Building a car takes weeks, while opening a connection takes milliseconds. But the idea is the same: making a new one costs far more than reusing one. And a lost car is gone for good, while a leaked connection comes back only when the app restarts.',
    },
    {
      kind: 'text',
      heading: 'What a connection costs',
      body: 'Before your app can run a query, it needs a [[connection]] to the [[database server]]. Opening one is real work:\n\n- The two machines set up a network link, often with encryption.\n- The database checks your user name and password.\n- PostgreSQL starts a new process just for this connection, which uses memory.\n\nOnly then can the first query run. For a quick query, opening the connection can take longer than the query itself.',
    },
    {
      kind: 'text',
      heading: 'And there is a hard limit',
      body: 'A database accepts only so many connections at once. In PostgreSQL, the setting is **[[max_connections]]**, and its default is 100. A few of those are kept back for administrators.\n\nOpen one connection per request, and a busy minute can hit that limit. New connections are then refused. An ordinary user is refused first, when only the administrators\' slots are left. Once every slot is taken, the error is "sorry, too many clients already".',
    },
    {
      kind: 'text',
      heading: 'Keep a few open, and lend them out',
      body: 'A **[[connection pool]]** opens a few connections and keeps them open. Each [[request]] borrows one, runs its query and gives it back. The next request reuses it straight away.\n\nWhen every connection is busy, the next request waits in a queue until one comes back. The cost of opening is paid once, not once per request.',
    },
    {
      kind: 'sequence',
      heading: 'Three requests, two connections',
      intro: 'This pool has room for 2 connections. Step through what happens when three requests arrive at once.',
      lanes: [
        { id: 'req', label: 'Requests', icon: '📬', sub: 'A, B and C' },
        { id: 'pool', label: 'Pool', icon: '🔑', sub: '2 connections' },
        { id: 'db', label: 'Database', icon: '🗄️', sub: 'PostgreSQL' },
      ],
      steps: [
        { from: 'pool', to: 'db', label: 'Open 2 connections', note: 'The pool opens connections the first time they are needed, then keeps them for reuse. This slow part happens once.' },
        { from: 'req', to: 'pool', label: 'A: may I borrow one?', note: 'Request A needs to run a query.' },
        { from: 'pool', to: 'req', label: 'A gets connection 1', note: 'A connection is free, so A gets it at once.', tone: 'good' },
        { from: 'pool', to: 'req', label: 'B gets connection 2', note: 'B asks too, and gets the last free connection.', tone: 'good' },
        { from: 'req', to: 'pool', label: 'C: may I borrow one?', note: 'Request C arrives while A and B are still busy.' },
        { from: 'pool', label: 'None free: C waits in the queue', note: 'C is not refused. It waits its turn.' },
        { from: 'req', to: 'db', label: 'A: SELECT … (on connection 1)', note: 'A runs its query on the borrowed connection.' },
        { from: 'db', to: 'req', label: 'A\'s rows', note: 'The answer comes back. A no longer needs the connection.' },
        { from: 'req', to: 'pool', label: 'A gives back connection 1', note: 'Giving it back is what keeps the pool working.' },
        { from: 'pool', to: 'req', label: 'C gets connection 1', note: 'The first one waiting gets it straight away. No new connection was opened.', tone: 'good' },
      ],
    },
    {
      kind: 'text',
      heading: 'Using a pool in Node',
      body: 'A popular PostgreSQL package for Node is called pg. You create one pool when the app starts, for example with room for 10 connections. Then every request uses that same pool.\n\nThe easiest way is `pool.query`. It borrows a connection, runs one query, and gives the connection back by itself, even if the query fails.',
    },
    {
      kind: 'code',
      heading: 'One query: the pool does the borrowing',
      language: 'js',
      code: '// pool was created once, when the app started, with room for 10 connections.\n// pool.query borrows a connection, runs the query, then gives it back by itself.\npool.query("SELECT title FROM notes WHERE id = $1", [7], (err, result) => {\n  if (err) {\n    console.log("query failed:", err.message);\n    return;\n  }\n  console.log(result.rows); // [ { title: "Shopping list" } ]\n});',
      caption: '$1 is a placeholder. The pool sends the value 7 separately from the query text.',
    },
    {
      kind: 'text',
      heading: 'Borrowing by hand',
      body: 'Sometimes you need several queries on the same connection. Then you borrow one yourself with `pool.connect`. Its callback gets the connection, called client here, and a `release` function.\n\nNow giving it back is your job. You must call `release()` exactly once, on **every** path through the code, including when something goes wrong.',
    },
    {
      kind: 'code',
      heading: 'Borrow, use, give back',
      language: 'js',
      code: 'pool.connect((err, client, release) => {\n  if (err) {\n    console.log("no connection:", err.message);\n    return; // nothing was borrowed, so nothing to give back\n  }\n  client.query("SELECT title FROM notes WHERE id = $1", [7], (err2, result) => {\n    release(); // give it back first, before any early return\n    if (err2) {\n      console.log("query failed:", err2.message);\n      return;\n    }\n    console.log(result.rows);\n  });\n});',
      caption: 'Calling release() first means the early return below it cannot skip it.',
    },
    {
      kind: 'text',
      heading: 'How big should the pool be?',
      body: 'More connections do not make a database faster. It has only so many processor cores and disks. Hundreds of queries at once just take turns, and each connection uses memory while it waits.\n\nSo keep pools small. In the pg package the default is 10. Often 10 to 20 per copy of the app is plenty. Measure before you raise it.',
    },
    {
      kind: 'text',
      heading: 'Count every copy of the app',
      body: 'Busy apps run several copies at once, and every copy has its own pool. The database sees all of them added together.\n\n- 4 copies × 20 connections = 80. That fits under 100, with room for administrators.\n- 10 copies × 20 connections = 200. Half of them are refused.\n\nWith many copies, teams put **[[PgBouncer]]** in between. The copies connect to PgBouncer, and it shares a few real database connections among them.',
    },
    {
      kind: 'text',
      heading: 'When the pool runs dry',
      body: 'If every connection is busy, requests wait. In the pg package, the setting connectionTimeoutMillis says how long. Its default is 0, which means wait forever.\n\nA request that waits forever looks like a page that never loads. Set a limit, such as a few seconds. Then a request fails with a clear error instead of hanging.',
    },
    {
      kind: 'text',
      heading: 'Connection leaks',
      body: 'A **[[connection leak]]** happens when a path through the code borrows a connection and never gives it back. Usually it is an early return, on the path where something went wrong.\n\nEach time that path runs, the pool loses one connection. Hours later, all of them are gone. Every new request waits in the queue, and the app seems to hang, even though the database is idle.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Always give the connection back',
      body: 'Every connection you borrow must go back, on every path, including errors and early returns. Prefer pool.query, which does it for you. When you borrow by hand, call release() before any early return.',
    },
    {
      kind: 'summary',
      points: [
        'Opening a connection is slow, and PostgreSQL accepts only max_connections at once: 100 by default.',
        'A connection pool keeps a few connections open. Each request borrows one, uses it and gives it back.',
        'When all are busy, requests wait in a queue. Set a timeout so they cannot wait forever.',
        'Keep pools small. Pool size times the number of app copies must stay under the database\'s limit.',
        'A path that never gives its connection back is a leak. Leaks drain the pool until the app hangs.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Opening a new connection for every request, and closing it afterwards.', why: 'Each opening costs a network setup, a password check and a new process. Busy moments can also hit max_connections.', fix: 'Create one pool when the app starts, and borrow from it.' },
    { mistake: 'Making the pool huge, such as 200, to "go faster".', why: 'The database only has so many cores. Extra connections just wait, use memory, and can push all copies past the limit.', fix: 'Start small, such as 10 to 20 per copy, and measure. Check the total across every copy.' },
    { mistake: 'Returning early on an error before calling release().', why: 'That connection never goes back. After enough errors, the pool is empty and every request hangs.', fix: 'Call release() before any early return, or use pool.query, which gives the connection back by itself.' },
  ],
  realWorld: [
    'The error "sorry, too many clients already" often appears the day a team adds more copies of their app, without shrinking the pools.',
    'A leak often shows up as an app that works for hours, then hangs, and works again right after a restart.',
    'Hosted databases often have a low connection limit on small plans, so pool sizes matter even for small apps.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'pool-lab',
      title: 'Build a Tiny Pool',
      brief: 'Write acquire and release for a small pool model: hand out free connections, queue up requests when none are free, and pass returned connections to whoever waited longest.',
      difficulty: 4,
      xp: 180,
      hints: [
        'In acquire: if pool.free.length > 0, take one with pool.free.shift() and call callback with it. Otherwise push the callback onto pool.waiting.',
        'In release: if pool.waiting.length > 0, take the oldest waiting callback with pool.waiting.shift() and call it with conn.',
        'In release, when nobody is waiting, push conn back onto pool.free.',
      ],
      starterCode: `// A small model of a connection pool.\n// pool.free:    connections nobody is using right now\n// pool.waiting: callbacks of requests waiting for a connection, oldest first\n\n// 1. acquire(pool, callback)\n//    If a connection is free, take the first one out of pool.free\n//    and call callback(conn) straight away.\n//    Otherwise, add callback to the end of pool.waiting.\nfunction acquire(pool, callback) {\n  // your code here\n}\n\n// 2. release(pool, conn)\n//    If someone is waiting, take the oldest callback out of pool.waiting\n//    and call it with conn. Otherwise, put conn back into pool.free.\nfunction release(pool, conn) {\n  // your code here\n}\n${POOL_LAB_SCENARIO}`,
      tests: [
        { id: 't1', description: 'acquire hands out a free connection at once', assert: '(() => { const p = { free: ["x"], waiting: [] }; let got = null; acquire(p, (c) => { got = c; }); return got === "x" && p.free.length === 0 && p.waiting.length === 0; })()' },
        { id: 't2', description: 'When nothing is free, acquire puts the callback in the queue and does not call it yet', assert: '(() => { const p = { free: [], waiting: [] }; let called = false; acquire(p, () => { called = true; }); return called === false && p.waiting.length === 1; })()' },
        { id: 't3', description: 'release gives the connection to the request that has waited longest', assert: '(() => { const p = { free: [], waiting: [] }; const order = []; acquire(p, (c) => order.push("first " + c)); acquire(p, (c) => order.push("second " + c)); release(p, "x"); return order.join(",") === "first x" && p.waiting.length === 1 && p.free.length === 0; })()' },
        { id: 't4', description: 'release with nobody waiting puts the connection back in pool.free', assert: '(() => { const p = { free: [], waiting: [] }; release(p, "x"); return p.free.length === 1 && p.free[0] === "x"; })()' },
        { id: 't5', description: 'In the scenario, C starts only when B gives its connection back', assert: 'log.join(" | ") === "A got conn1 | B got conn2 | B done | C got conn2 | C done | A done"' },
        { id: 't6', description: 'After the scenario, both connections are back in the pool and nobody is waiting', assert: 'pool.free.length === 2 && pool.waiting.length === 0' },
      ],
      solution: `function acquire(pool, callback) {\n  if (pool.free.length > 0) {\n    callback(pool.free.shift());\n  } else {\n    pool.waiting.push(callback);\n  }\n}\n\nfunction release(pool, conn) {\n  if (pool.waiting.length > 0) {\n    const next = pool.waiting.shift();\n    next(conn);\n  } else {\n    pool.free.push(conn);\n  }\n}\n${POOL_LAB_SCENARIO}`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'debug',
      id: 'connection-leak',
      title: 'The App That Hangs',
      brief: 'After a few "not found" pages, the app stops answering. Find the path that never gives its connection back, and fix showNote.',
      difficulty: 3,
      xp: 160,
      hints: [
        'Follow showNote for id 500. Which line runs, and which line never does?',
        'The error path returns before release(conn) is reached.',
        'Call release(conn) first thing in the findNote callback, before checking err.',
      ],
      ticket: {
        title: 'NOTES-140: App stops answering after a burst of broken links',
        reporter: 'Support team',
        severity: 'critical',
        body: 'An old newsletter linked to notes that were removed. Soon after it went out, every page stopped loading. The database looks idle. Restarting the app fixes it for a while.',
      },
      evidence: [
        { label: 'Pool status before the restart', content: 'connections: 3 of 3 in use\nrequests waiting: 2\nqueries running on the database: 0' },
        { label: 'What came back', content: 'found: Note 1\nnot found: 500\nnot found: 501\nnot found: 502\n(requests for notes 2 and 3 never got an answer)' },
      ],
      buggyCode: `${LEAK_SETUP}\nfunction showNote(id) {\n  acquire((conn) => {\n    findNote(conn, id, (err, note) => {\n      if (err) {\n        answers.push("not found: " + id);\n        return;\n      }\n      answers.push("found: " + note.title);\n      release(conn);\n    });\n  });\n}\n${LEAK_TRAFFIC}`,
      tests: [
        { id: 't1', description: 'Every one of the six requests gets an answer', assert: 'answers.length === 6 && answers.includes("found: Note 2") && answers.includes("found: Note 3")' },
        { id: 't2', description: 'Missing notes still say "not found"', assert: 'answers.includes("not found: 500") && answers.includes("not found: 502")' },
        { id: 't3', description: 'At the end, all 3 connections are back in the pool and nobody is waiting', assert: 'pool.free.length === 3 && pool.waiting.length === 0' },
      ],
      rootCause: 'This was a **connection leak**. When a note did not exist, the callback returned early, and `release(conn)` was never reached. Each "not found" kept one connection for good.\n\nThree missing notes used up all three connections. Requests for notes 2 and 3 waited in the queue forever, while the database sat idle. The fix calls `release(conn)` first, before any early return, so every path gives the connection back.',
      solution: `${LEAK_SETUP}\nfunction showNote(id) {\n  acquire((conn) => {\n    findNote(conn, id, (err, note) => {\n      release(conn); // give it back first, on every path\n      if (err) {\n        answers.push("not found: " + id);\n        return;\n      }\n      answers.push("found: " + note.title);\n    });\n  });\n}\n${LEAK_TRAFFIC}`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'pooling-check',
      title: 'Pool Manager',
      brief: 'Size pools, spot leaks and predict what happens when connections run out.',
      difficulty: 3,
      xp: 130,
      passThreshold: 0.8,
      hints: ['Add up the pools of every copy of the app.', 'A connection that is never given back is gone until a restart.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'The database has max_connections = 100. You run 5 copies of the app, each with a pool of 30. What happens when they all fill their pools?',
          options: [
            { id: 'a', text: 'They need 150 connections, so at least 50 are refused.' },
            { id: 'b', text: 'Nothing goes wrong: each copy stays under 100.', feedback: 'The database counts the connections of all copies together: 5 × 30 = 150.' },
            { id: 'c', text: 'The database raises its own limit to fit.', feedback: 'max_connections is a fixed setting. Extra connections are refused.' },
          ],
          correct: ['a'],
          explanation: 'Pool size times the number of copies must stay under the limit, with room to spare for administrators. Smaller pools, or PgBouncer, fix it.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'Pages are slow under load. Someone raises the pool from 20 to 200 connections per copy. What is most likely?',
          options: [
            { id: 'a', text: 'Little or no speed-up. The database has only so many cores, and the extra connections may break the limit.' },
            { id: 'b', text: 'Pages get ten times faster.', feedback: 'The database can only do so much at once. More connections just take turns, and use more memory.' },
            { id: 'c', text: 'Nothing changes, because pools ignore their size.', feedback: 'The size is real: the pool opens up to that many connections.' },
          ],
          correct: ['a'],
          explanation: 'More connections do not add cores or disks. Find out why the queries are slow, and keep the pool small.',
        },
        {
          id: 'q3', type: 'choice', style: 'concept',
          prompt: 'With the pg package, which gives the connection back to the pool by itself?',
          options: [
            { id: 'a', text: 'pool.query(text, values, callback)' },
            { id: 'b', text: 'pool.connect((err, client, release) => { ... })', feedback: 'Here you borrow by hand, so you must call release() yourself.' },
          ],
          correct: ['a'],
          explanation: 'pool.query borrows, runs one query and gives the connection back. With pool.connect, giving it back is your job.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'An app runs fine for a few hours, then every page hangs. The database is idle. The pool shows every connection in use and many requests waiting. Restarting fixes it for a while. What is the most likely cause?',
          options: [
            { id: 'a', text: 'A connection leak: some path borrows a connection and never gives it back.' },
            { id: 'b', text: 'The database is overloaded.', feedback: 'It is idle. The connections are borrowed, but nobody is using them.' },
            { id: 'c', text: 'The pool is too big.', feedback: 'A bigger pool would only make the leak take longer to show.' },
          ],
          correct: ['a'],
          explanation: 'Busy connections with an idle database, slowly getting worse until a restart, is the classic sign of a leak.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'In the pg package, connectionTimeoutMillis is left at its default of 0. Every connection is busy, and a new request arrives. What happens to it?',
          options: [
            { id: 'a', text: 'It waits in the queue for as long as it takes, possibly forever.' },
            { id: 'b', text: 'It fails at once with an error.', feedback: '0 here means "no time limit", not "do not wait".' },
            { id: 'c', text: 'The pool opens an extra connection beyond its size.', feedback: 'A pool never goes over its size. That is the point of the limit.' },
          ],
          correct: ['a'],
          explanation: 'With no time limit, a request can wait forever and look like a page that never loads. Set a timeout of a few seconds, so it fails with a clear error instead.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept',
          prompt: 'What is PgBouncer for?',
          options: [
            { id: 'a', text: 'Letting many copies of an app share a small number of real database connections' },
            { id: 'b', text: 'Making each query run faster inside the database', feedback: 'It does not change how queries run. It shares connections.' },
            { id: 'c', text: 'Raising PostgreSQL\'s max_connections automatically', feedback: 'The limit stays the same. PgBouncer keeps the number of real connections under it.' },
          ],
          correct: ['a'],
          explanation: 'PgBouncer sits in front of PostgreSQL. Many app connections go to it, and it passes their queries over a few real connections.',
        },
      ],
    },
  ],
  masteryRequires: ['pool-lab', 'connection-leak', 'pooling-check'],
};

/* ================================================================== */
/* db.backups                                                           */
/* ================================================================== */

const backups: Lesson = {
  estimatedMinutes: 35,
  objectives: [
    { id: 'o1', text: 'Tell a logical backup made with pg_dump from a physical backup with WAL archiving, and say when each fits.' },
    { id: 'o2', text: 'Use RPO and RTO to decide how often to back up, and how fast a restore must be.' },
    { id: 'o3', text: 'Apply the 3-2-1 rule, and explain why a live copy of the database is not a backup.' },
    { id: 'o4', text: 'Put the steps of a restore drill in order, and explain why an untested backup cannot be trusted.' },
  ],
  newTerms: [
    { term: 'restore', plain: 'Building a working database again from a backup.' },
    { term: 'logical backup', plain: 'A backup that saves the data as SQL statements or a similar portable file. Restoring it re-creates every table and row.' },
    { term: 'pg_dump', plain: 'The PostgreSQL program that makes a logical backup of one database, called a dump.', concept: 'pitr' },
    { term: 'pg_restore', plain: 'The PostgreSQL program that loads a dump made in pg_dump\'s custom format back into a database.' },
    { term: 'physical backup', plain: 'A copy of the database\'s own files on disk, exactly as PostgreSQL stores them.' },
    { term: 'WAL', plain: 'The write-ahead log. PostgreSQL writes every change here first, before the change reaches the table files on disk.', concept: 'pitr' },
    { term: 'point-in-time recovery', plain: 'Restoring a physical backup, then replaying the saved WAL up to a moment you choose, such as one second before a mistake.', concept: 'pitr' },
    { term: 'RPO', plain: 'Recovery point objective: the most data you can afford to lose, measured in time. "At most 5 minutes of orders."', concept: 'pitr' },
    { term: 'RTO', plain: 'Recovery time objective: the longest the app may be down while you restore. "Back within 1 hour."', concept: 'pitr' },
    { term: '3-2-1 rule', plain: 'Keep 3 copies of your data, on 2 different kinds of storage, with 1 copy in another place.' },
    { term: 'restore drill', plain: 'A practice run: you restore a real backup onto a spare machine and check it, before a real disaster forces you to.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Backups are like photos of a house, plus a diary',
      intro: 'Imagine you photograph every room of your house each Sunday. You also keep a diary of every change: "Tuesday, 14:00, moved the sofa". After a disaster, you can rebuild the house exactly as it was at any moment.',
      pairs: [
        { icon: '📷', everyday: 'Sunday\'s photos of every room', idea: 'A base backup: a full copy of the database' },
        { icon: '📔', everyday: 'A diary of every change since Sunday', idea: 'The [[WAL]]: a record of every change, in order' },
        { icon: '🔁', everyday: 'Rebuild from the photos, then redo the diary up to Tuesday 14:00', idea: '[[point-in-time recovery]]: restore, then replay changes up to a chosen moment' },
        { icon: '🏠', everyday: 'Keeping a set of photos at a friend\'s house too', idea: 'An off-site copy, as the [[3-2-1 rule]] asks' },
        { icon: '🚒', everyday: 'Practising the rebuild before a real fire', idea: 'A [[restore drill]]' },
      ],
      limits: 'Photos only show what things looked like. A backup copies the data exactly. And nobody writes the WAL by hand: PostgreSQL writes it by itself, for every change.',
    },
    {
      kind: 'text',
      heading: 'Why every database needs backups',
      body: 'Data can be lost in many ways:\n\n- A disk breaks.\n- Someone runs `UPDATE orders SET status = \'cancelled\';` and forgets the WHERE.\n- Someone runs DROP TABLE on the wrong database.\n- A bug writes wrong values for days before anyone notices.\n- An attacker scrambles or wipes the data.\n\nA backup is a copy you can [[restore]] from. Without one, the data is simply gone.',
    },
    {
      kind: 'text',
      heading: 'Logical backups: pg_dump',
      body: 'A **[[logical backup]]** saves what is in the database: the tables, and every row. In PostgreSQL, you make one with **[[pg_dump]]**. It writes a file called a dump.\n\nThe dump shows the database as it was at the moment pg_dump started. It is portable: you can load it on another machine, or into a newer PostgreSQL version.',
    },
    {
      kind: 'code',
      heading: 'Making a dump, and loading it back',
      language: 'shell',
      code: '# Save the notes database in pg_dump\'s custom format\npg_dump --format=custom --file=notes.dump notes\n\n# Make a new, empty database, then load the dump into it\ncreatedb notes_restore\npg_restore --dbname=notes_restore notes.dump',
      caption: 'Restore into a new database, not over the live one. Then you can check it before you rely on it.',
    },
    {
      kind: 'text',
      heading: 'The limits of a dump',
      body: 'A dump only holds what existed when it started. Make one every night at 02:00, and a crash at 17:00 loses 15 hours of changes.\n\nRestoring is also slow for big databases. [[pg_restore]] must insert every row again and rebuild every index. For a few gigabytes that is fine. For a few terabytes it can take many hours.',
    },
    {
      kind: 'text',
      heading: 'Physical backups and the WAL',
      body: 'PostgreSQL writes every change to its **[[WAL]]**, the write-ahead log, before the change reaches the table files on disk. That is how it recovers after a sudden crash.\n\nA **[[physical backup]]** uses this. First you turn on WAL archiving, so every finished piece of WAL is copied to safe storage. Then you take a base backup: a copy of the database\'s files, made with pg_basebackup. From then on, the archive holds every change since the backup.\n\nWith a base backup plus all the WAL since, you can rebuild the database as it was at any moment. That is **[[point-in-time recovery]]**. A physical backup only loads into the same major version of PostgreSQL.',
    },
    {
      kind: 'pipeline',
      heading: 'Recovering from a bad UPDATE',
      intro: 'At 14:03:10 on Tuesday, someone cancels every order by mistake. Follow a point-in-time recovery.',
      stages: [
        { name: 'The mistake', detail: 'An UPDATE without WHERE changes all 80,000 orders at once. The database does exactly what it was told.', view: '14:03:10  UPDATE orders\n          SET status = \'cancelled\';\n\nUPDATE 80000   ← every order changed' },
        { name: 'Pick the moment', detail: 'Find out exactly when it happened, and choose a target just before it.', view: 'mistake:  Tue 14:03:10\ntarget:   Tue 14:03:09' },
        { name: 'Restore the base backup', detail: 'Copy Sunday\'s base backup onto a separate, spare machine. Never restore on top of the live database.', view: 'base backup  Sun 02:00\n      ↓\nspare machine' },
        { name: 'Replay the WAL', detail: 'PostgreSQL replays every saved change, in order, and stops at the target. The bad UPDATE is never replayed.', view: 'Sun 02:00 → Mon → Tue 14:03:09  ✓ stop\n                Tue 14:03:10  ✗ not replayed' },
        { name: 'Check the result', detail: 'Count rows and look at the newest orders. Only then trust the restored copy.', view: 'cancelled orders:  12 (normal)\nnewest order:      Tue 14:02:58' },
        { name: 'Bring the data back', detail: 'Copy the correct orders back into the live database, or move the app onto the restored copy. Changes made after 14:03:10 need care, as the restored copy does not have them.', view: 'restored copy → live database\n80000 orders back to normal' },
      ],
    },
    {
      kind: 'text',
      heading: 'RPO and RTO: how much, and how fast?',
      body: 'Two numbers decide which backups you need.\n\n- **[[RPO]]**: how much data you can afford to lose, measured in time. With a nightly dump, that can be up to 24 hours. With WAL archiving, it can be a few minutes, or less.\n- **[[RTO]]**: how long the app may be down while you restore. A big dump can take hours to load. A rehearsed recovery onto a ready machine can be much quicker.\n\nA hobby site may be fine with "a day of data, back by tomorrow". A shop may need "at most 5 minutes of orders, back within an hour".',
    },
    {
      kind: 'text',
      heading: 'The 3-2-1 rule',
      body: 'A backup on the same disk as the database dies with that disk. The **[[3-2-1 rule]]** guards against that:\n\n- **3** copies of the data: the live one, plus two backups.\n- **2** different kinds of storage, such as a second disk and cloud storage.\n- **1** copy in another place, such as another city, so one fire or flood cannot take them all.\n\nBackups hold all your users\' data, so encrypt them. Limit who can delete them, so one stolen password cannot wipe them too.',
    },
    {
      kind: 'text',
      heading: 'A live copy is not a backup',
      body: 'Many teams run a second database that copies every change from the main one within seconds. If the main machine breaks, the second one can take over. That protects you against broken machines.\n\nBut it also copies mistakes within seconds. The bad UPDATE reaches the live copy almost at once. It does not protect you against mistakes, bugs or attackers. Only a real backup lets you go back in time.',
    },
    {
      kind: 'steps',
      heading: 'A restore drill',
      steps: [
        { title: 'Pick a real backup', detail: 'Take a recent one from where it is really kept, such as the off-site copy.' },
        { title: 'Restore it onto a spare machine', detail: 'Use a fresh, empty database. Never practise on the live one.' },
        { title: 'Check the data', detail: 'Count the rows in key tables. Look at the newest records. Open the app against it, if you can.' },
        { title: 'Time it', detail: 'Write down how long the whole restore took, and compare it with your RTO.' },
        { title: 'Fix the gaps', detail: 'Note every step that was missing, wrong or slow. Update the written steps, and plan the next drill.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'An untested backup is only a hope',
      body: 'Backups fail quietly: a full disk, a wrong setting, a dump that stops half-way. You only find out when you try to restore. So restore your backups regularly, on purpose, and check what comes back.',
    },
    {
      kind: 'summary',
      points: [
        'pg_dump makes a portable logical backup, as the database was when the dump started. Changes after that are not in it.',
        'A base backup plus archived WAL allows point-in-time recovery: back to just before a mistake.',
        'RPO is how much data you may lose. RTO is how long you may be down. Together they decide your backup plan.',
        'Follow 3-2-1: three copies, two kinds of storage, one in another place. A live copy is not a backup.',
        'Only a restore proves a backup works. Run restore drills regularly.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Keeping the only backup on the same machine as the database.', why: 'A broken disk, a fire or an attacker takes the database and its backup together.', fix: 'Follow 3-2-1: keep copies on other storage, and one in another place.' },
    { mistake: 'Never testing a restore.', why: 'A backup can be broken for months without anyone noticing. You find out on the worst possible day.', fix: 'Run restore drills regularly, and check the restored data.' },
    { mistake: 'Treating a live copy of the database as the backup.', why: 'It copies every change within seconds, including the bad UPDATE or DROP TABLE.', fix: 'Keep real backups as well, ideally with WAL archiving so you can go back to a moment.' },
  ],
  realWorld: [
    'In 2017, a large code-hosting company deleted live data by mistake. Several of its backup methods turned out not to work, and it lost about six hours of data.',
    'Hosted PostgreSQL services usually include point-in-time recovery, for a set number of days back.',
    'Teams often run a restore drill every few months, and time it against their RTO.',
  ],
  activities: [
    {
      kind: 'order',
      id: 'restore-drill',
      title: 'Run a Restore Drill',
      brief: 'Put the steps of a restore drill in order, from choosing a backup to planning the next drill.',
      difficulty: 2,
      xp: 100,
      hints: [
        'You need somewhere safe to restore to before you restore anything.',
        'Only checked data counts. Timing comes after the restore is complete.',
      ],
      items: [
        { id: 'pick', label: 'Pick a recent backup from where it is really kept', detail: 'Such as the off-site copy' },
        { id: 'spare', label: 'Create a fresh, empty database on a spare machine', detail: 'Never the live one' },
        { id: 'restore', label: 'Restore the backup into it', detail: 'pg_restore, or a base backup plus WAL' },
        { id: 'check', label: 'Check the data', detail: 'Count rows, look at the newest records' },
        { id: 'time', label: 'Write down how long it took, and compare it with the RTO' },
        { id: 'fix', label: 'Fix the gaps in the written steps, and plan the next drill' },
      ],
      orderingRules: [
        { before: 'pick', after: 'spare', reason: 'Choose what you will restore first, so you know how much room the spare machine needs.' },
        { before: 'spare', after: 'restore', reason: 'You need an empty, safe place to restore into.' },
        { before: 'restore', after: 'check', reason: 'You can only check data that has been restored.' },
        { before: 'check', after: 'time', reason: 'The restore is only done once the data is checked. Time the whole job.' },
        { before: 'time', after: 'fix', reason: 'Use what you learned in this drill to improve the next one.' },
      ],
    },
    {
      kind: 'match',
      id: 'recovery-match',
      title: 'Which Protection Saves You?',
      brief: 'Drop each disaster onto the protection that best saves the day.',
      difficulty: 3,
      xp: 120,
      hints: [
        'Going back to a moment needs a base backup plus WAL.',
        'Moving to a newer PostgreSQL version needs a portable backup.',
        'Fires and floods destroy everything in one building.',
      ],
      targets: [
        { id: 'dump', label: 'Nightly pg_dump', detail: 'A portable copy, once a day' },
        { id: 'pitr', label: 'Base backup + WAL archive', detail: 'Back to any moment' },
        { id: 'live', label: 'A live copy on a second machine', detail: 'Follows every change within seconds' },
        { id: 'offsite', label: 'A backup copy in another city', detail: 'Survives the loss of a whole building' },
      ],
      cards: [
        { id: 'c1', label: 'A small hobby app. Losing up to a day of data is acceptable.', targetId: 'dump', wrongFeedback: 'A day of loss is allowed, so the simplest backup is enough.' },
        { id: 'c2', label: 'Someone ran an UPDATE without WHERE at 14:03. You need everything up to 14:02.', targetId: 'pitr', wrongFeedback: 'You need to go back to one exact moment. Only replaying the WAL does that.' },
        { id: 'c3', label: 'The main machine\'s disk dies, and the app must be back within a minute.', targetId: 'live', wrongFeedback: 'No mistake was made: a machine broke. A copy that is already running can take over fastest.' },
        { id: 'c4', label: 'A fire destroys the building with the database and its backup disks.', targetId: 'offsite', wrongFeedback: 'Everything in that building is gone. Only a copy kept elsewhere survives.' },
        { id: 'c5', label: 'Moving the database to a newer PostgreSQL version on another machine', targetId: 'dump', wrongFeedback: 'Physical backups only load into the same major version. You need a portable, logical backup.' },
        { id: 'c6', label: 'A shop that may lose at most 5 minutes of orders', targetId: 'pitr', wrongFeedback: 'A nightly dump could lose a whole day. Archiving the WAL keeps losses to minutes.' },
        { id: 'c7', label: 'Attackers scramble every disk in the office', targetId: 'offsite', wrongFeedback: 'Everything they can reach is ruined. A copy in another place, which they cannot delete, saves you.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'backups-check',
      title: 'Disaster Ready',
      brief: 'Work out what each backup plan can recover, and how to be sure it works.',
      difficulty: 3,
      xp: 120,
      passThreshold: 0.8,
      hints: ['RPO is about lost data. RTO is about lost time.', 'Anything that copies changes at once also copies mistakes at once.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'You take a pg_dump every night at 02:00 and nothing else. The disk dies at 17:00. What do you lose?',
          options: [
            { id: 'a', text: 'Every change made since 02:00: about 15 hours of data' },
            { id: 'b', text: 'Nothing: the dump has everything.', feedback: 'A dump holds the database as it was when the dump started, at 02:00.' },
            { id: 'c', text: 'Only the change that was running at 17:00', feedback: 'Without WAL archiving, everything after the last dump is gone.' },
          ],
          correct: ['a'],
          explanation: 'A dump is a snapshot of one moment. Everything after it is lost, so this plan has an RPO of up to 24 hours.',
        },
        {
          id: 'q2', type: 'choice', style: 'concept',
          prompt: '"After a disaster, the shop must be taking orders again within 1 hour." Which number is this?',
          options: [
            { id: 'a', text: 'RTO: how long you may be down' },
            { id: 'b', text: 'RPO: how much data you may lose', feedback: 'RPO is about lost data. This is about how long the shop is down.' },
          ],
          correct: ['a'],
          explanation: 'RTO, the recovery time objective, is how quickly you must be running again. RPO, the recovery point objective, is how much data you may lose.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'A shop may lose at most 5 minutes of orders. Which plan meets that RPO?',
          options: [
            { id: 'a', text: 'A base backup plus WAL archiving' },
            { id: 'b', text: 'A pg_dump every night', feedback: 'That could lose up to a whole day.' },
            { id: 'c', text: 'A pg_dump every Sunday, kept in another city', feedback: 'Off-site is good, but a week of orders could be lost.' },
          ],
          correct: ['a'],
          explanation: 'Archived WAL holds every change up to a few minutes ago, or less. A dump only holds the moment it was made.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'A second machine keeps a live copy of the database, a few seconds behind. Someone runs DROP TABLE orders on the main one. What happens to the copy?',
          options: [
            { id: 'a', text: 'It drops the table too, a few seconds later.' },
            { id: 'b', text: 'It keeps the table, so you can copy it back.', feedback: 'It copies every change, and dropping a table is a change.' },
            { id: 'c', text: 'It refuses the change because it looks like a mistake.', feedback: 'A live copy cannot tell a mistake from a real change.' },
          ],
          correct: ['a'],
          explanation: 'A live copy protects against a broken machine, not against mistakes. For mistakes, you need backups you can go back to.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept',
          prompt: 'Which setup follows the 3-2-1 rule?',
          options: [
            { id: 'a', text: 'The live database, a nightly backup on a second disk, and a copy in cloud storage in another city' },
            { id: 'b', text: 'The live database and a backup folder on the same disk', feedback: 'Only two copies, on one disk, in one place. One broken disk loses both.' },
            { id: 'c', text: 'Three backup disks on the same shelf as the database machine', feedback: 'There are enough copies, but one fire takes them all. One copy must live somewhere else.' },
          ],
          correct: ['a'],
          explanation: 'Three copies, on two kinds of storage, with one in another place. Then no single failure takes everything.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'Your backups have run every night for a year with no errors. What is the best way to know they really work?',
          options: [
            { id: 'a', text: 'Restore one onto a spare machine, check the data, and time it.' },
            { id: 'b', text: 'Check that the backup files are not empty.', feedback: 'A file can be large and still be broken, or miss a table.' },
            { id: 'c', text: 'Nothing more: no errors means they work.', feedback: 'Backups often fail quietly. Only a real restore proves anything.' },
          ],
          correct: ['a'],
          explanation: 'A restore drill is the only real test. It also tells you how long a restore takes, to compare with your RTO.',
        },
      ],
    },
  ],
  masteryRequires: ['restore-drill', 'recovery-match', 'backups-check'],
};

/** Lessons keyed by topic id. */
export const dbQueryLessons: Record<TopicId, Lesson> = {
  'db.joins': joins,
  'db.indexes': indexes,
  'db.query-execution': queryExecution,
  'db.migrations': migrationsLesson,
  'db.pooling': pooling,
  'db.backups': backups,
};
