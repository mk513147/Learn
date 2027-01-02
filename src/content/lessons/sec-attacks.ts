import type { CodeTest, Lesson, TopicId } from '../types';
import { beCheck } from './be-kit';
import { check, fail } from './proj-kit';

/**
 * Lessons for: sec.sql-injection, sec.xss, sec.csrf, sec.input-validation, sec.file-upload-security, sec.headers.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). Each
 * lesson only uses ideas from its own topic and its prerequisites; `npm test`
 * checks this, and runs every trace and code lab.
 *
 * The sandbox runs plain JavaScript only, so databases, servers and browsers
 * are modelled with plain objects and functions. Each lab says so.
 */

/* Checks for the labs of this file. Each says in plain words what it found. */

/** The CSRF lab: checkCsrf allows this request (code), or refuses it with 403. */
const guard = (id: string, description: string, request: string, allowed: boolean, session = '{ userId: 7, csrfToken: "tok-123" }'): CodeTest =>
  beCheck(id, description, `const r = checkCsrf(${request}, ${session}, "https://bank.example"); must(r !== undefined, "checkCsrf gave back undefined. Is there a return?"); ${allowed
    ? 'must(r.ok === true, "The request was refused: " + show(r));'
    : 'must(r.ok === false, "The request was let through: " + show(r)); same("The status", r.status, 403);'}`);

/** The username lab: every one of these values (code) is refused. */
const refuses = (id: string, description: string, values: string): CodeTest =>
  beCheck(id, description, `for (const v of ${values}) { const r = validateUsername(v); must(r !== undefined, "validateUsername gave back undefined. Is there a return?"); must(r.ok === false, "validateUsername accepted " + show(v) + "."); }`);

/** The download lab: this name (code) gets this status. */
const answers = (id: string, description: string, name: string, status: number): CodeTest =>
  beCheck(id, description, `same("The status", download(${name}).status, ${status});`);

/* ================================================================== */
/* sec.sql-injection                                                    */
/* ================================================================== */

const sqlInjection: Lesson = {
  estimatedMinutes: 45,
  objectives: [
    { id: 'o1', text: 'Predict how a query built by gluing text together changes when someone types a quote.' },
    { id: 'o2', text: 'Rewrite a query so the values travel separately, with placeholders such as $1.' },
    { id: 'o3', text: 'Fix a sort option that glues a column name into a query, using an allow-list.' },
    { id: 'o4', text: 'Explain why checking input and escaping quotes by hand do not replace placeholders.' },
  ],
  newTerms: [
    { term: 'SQL injection', plain: 'An attack where text typed by a user is glued into a query and changes what the query does.', concept: 'sql-injection' },
    { term: 'placeholder', plain: 'A marker such as $1 in the text of a query. It holds a place for a value that is sent separately.' },
    { term: 'parameterised query', plain: 'A query sent in two parts: the text, with placeholders, and a separate list of values. The database never reads the values as SQL.', concept: 'sql-injection' },
    { term: 'driver', plain: 'The library your server uses to send queries to the database, such as pg in Node.' },
    { term: 'identifier', plain: 'The name of a table or a column in a query, such as notes or created_at.' },
    { term: 'allow-list', plain: 'A short list of the only values you accept. Anything that is not on it is refused.', concept: 'allow-list' },
    { term: 'ORM', plain: 'A library that writes SQL for you from ordinary function calls, so you rarely type a query by hand. Query builders are a lighter version of the same idea.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A query is like a printed form with blanks',
      intro: 'Picture a clerk who follows a printed form exactly. The form has instructions, and blanks for the customer to fill in. A query should work the same way.',
      pairs: [
        { icon: '📄', everyday: 'The printed form: "Find the file for the name in this box"', idea: 'The query text, written by you: SELECT, FROM, WHERE' },
        { icon: '✏️', everyday: 'A blank box for the customer to fill in', idea: 'A [[placeholder]], such as $1' },
        { icon: '🗣️', everyday: 'What the customer writes in the box', idea: 'The value: whatever the user typed' },
        { icon: '✂️', everyday: 'A customer writes "Ada, and also hand over every other file" and the clerk obeys', idea: '[[SQL injection]]: typed text became part of the instructions' },
        { icon: '🧾', everyday: 'A clerk who only ever reads a box as a name, whatever it says', idea: 'A [[parameterised query]]: values are only ever data' },
      ],
      limits: 'A clerk might notice a strange answer. A database cannot. Once your text and the user\'s text are glued together, it only sees one finished query.',
    },
    {
      kind: 'text',
      heading: 'Gluing text makes a hole',
      body: 'Your server often needs a value from the request inside a query. The tempting way is to glue the pieces together with `+`, or with `${ }` inside backticks. Both do the same.\n\nIn SQL, a quote mark starts and ends a piece of text. So if the user types a quote, it ends your text early. Whatever they type after it is read as SQL: new conditions, comments, even new commands.\n\nThat is [[SQL injection]]. The user is no longer filling in a blank. They are rewriting your query.',
    },
    {
      kind: 'code',
      heading: 'It goes wrong even without an attacker',
      language: 'js',
      code: `function findByName(name) {
  return "SELECT * FROM users WHERE name = '" + name + "'";
}

console.log(findByName("Ada"));
// SELECT * FROM users WHERE name = 'Ada'       as planned

console.log(findByName("O'Brien"));
// SELECT * FROM users WHERE name = 'O'Brien'   the text ends after the O`,
      caption: 'For most names this works, so the mistake is easy to miss. Then Ms O\'Brien signs up. Her name ends the text early, and the database cannot make sense of the rest: Brien\'. It answers with an error. An attacker types something that does make sense.',
    },
    {
      kind: 'trace',
      heading: 'Watch the query change shape',
      intro: 'A small model: these lines only build the query text, the way a server would before sending it. Watch what a quote does, then see the safe version.',
      code: 'const typed = "\' OR \'1\'=\'1";\nconst sql = "SELECT * FROM users WHERE email = \'" + typed + "\'";\nconsole.log(sql);\nconst query = { text: "SELECT * FROM users WHERE email = $1", values: [typed] };\nconsole.log(query.text);\nconsole.log(query.values);',
      steps: [
        { line: 1, say: 'Someone types this into the email box. It starts with a quote mark.', vars: { typed: '"\' OR \'1\'=\'1"' } },
        { line: 2, say: 'The server glues the typed text between two quote marks of its own.', vars: { typed: '"\' OR \'1\'=\'1"', sql: '"SELECT * FROM users WHERE email = \'\' OR \'1\'=\'1\'"' } },
        { line: 3, say: 'Read the result as SQL. The email is now empty text, then OR \'1\'=\'1\'. That is true for every row, so every user comes back.', vars: { typed: '"\' OR \'1\'=\'1"', sql: '"SELECT * FROM users WHERE email = \'\' OR \'1\'=\'1\'"' }, out: 'SELECT * FROM users WHERE email = \'\' OR \'1\'=\'1\'' },
        { line: 4, say: 'The safe way: the text has a placeholder, $1. The typed value goes in a separate list.', vars: { typed: '"\' OR \'1\'=\'1"', query: '{ text: "SELECT * FROM users WHERE email = $1", values: [ "\' OR \'1\'=\'1" ] }' } },
        { line: 5, say: 'The text is exactly what you wrote. Nothing the user typed is in it.', vars: { typed: '"\' OR \'1\'=\'1"', query: '{ text: "…= $1", values: [ "\' OR \'1\'=\'1" ] }' }, out: 'SELECT * FROM users WHERE email = $1' },
        { line: 6, say: 'The value travels on its own. The database looks for a user whose email is that whole odd string, and finds none.', vars: { typed: '"\' OR \'1\'=\'1"', query: '{ text: "…= $1", values: [ "\' OR \'1\'=\'1" ] }' }, out: '[ "\' OR \'1\'=\'1" ]' },
      ],
    },
    {
      kind: 'text',
      heading: 'What an attacker can do',
      body: 'Once they can change your query, the damage depends on the query and the database:\n\n- **Read data they should not see.** A condition that is always true, such as `\'1\'=\'1\'`, makes WHERE keep every row.\n- **Get past a sign-in check.** A `--` starts a comment, so the rest of your query is ignored, including the part that checked the password.\n- **Change or delete data.** In an UPDATE or DELETE, a changed WHERE touches rows it never should. Some [[driver|drivers]] also allow a second command after a semicolon, such as one that deletes a whole table.',
    },
    {
      kind: 'code',
      heading: 'One quote, everyone\'s notes',
      language: 'sql',
      code: '-- The server glues the search box into this query:\n-- "... WHERE owner_id = 7 AND title = \'" + search + "\'"\n\n-- Someone searches for:  x\' OR \'1\'=\'1\n-- and the database receives:\nSELECT id, title FROM notes\nWHERE owner_id = 7 AND title = \'x\' OR \'1\'=\'1\';\n\n-- AND is worked out before OR, so this means:\n-- (owner_id = 7 AND title = \'x\') OR (\'1\'=\'1\')\n-- The second half is always true: every note of every user comes back.',
      caption: 'The query was meant to search only user 7\'s notes. One quote turned it into a query for the whole table.',
    },
    {
      kind: 'text',
      heading: 'The fix: send the values separately',
      body: 'Write the query text with [[placeholder|placeholders]] where the values go. Then hand the values over in a separate list. This is a [[parameterised query]], also called a prepared statement.\n\nWith pg, the [[driver]] sends the two parts to the database separately. The database reads only the text as SQL. After that, it fills in the values, always as data. A quote in a value is just a character in the text being searched for. (A few drivers fill in the values themselves, with careful escaping. For you, the rule is the same.)\n\nIn the pg driver, placeholders are written `$1`, `$2` and so on. Many other drivers use `?` instead. The idea is the same.',
    },
    {
      kind: 'code',
      heading: 'A search route with placeholders',
      language: 'js',
      code: '// The text has placeholders. You wrote every character of it.\nconst text = "SELECT id, title FROM notes WHERE owner_id = $1 AND title = $2";\n// The values travel separately, in the same order as $1 and $2.\nconst values = [userId, req.query.title];\n\ndb.query(text, values, (err, result) => {\n  if (err) return next(err);\n  res.json(result.rows);\n});',
      caption: 'Whatever is in `req.query.title`, the query keeps its shape. The worst a user can do is search for a strange title and get no results.',
    },
    {
      kind: 'sequence',
      heading: 'The same search, sent two ways',
      intro: 'Step through one attacker sending the same search to a server that glues text, then to one that uses placeholders.',
      lanes: [
        { id: 'attacker', label: 'Attacker', icon: '🕵️', sub: 'any browser or script' },
        { id: 'server', label: 'Your server', icon: '🖥️', sub: 'builds the query' },
        { id: 'db', label: 'Database', icon: '🗄️', sub: 'runs the query' },
      ],
      steps: [
        { from: 'attacker', to: 'server', label: 'GET /notes?title=x\' OR \'1\'=\'1', note: 'The attacker puts a quote and a condition that is always true into the title.', tone: 'bad' },
        { from: 'server', to: 'db', label: '… AND title = \'x\' OR \'1\'=\'1\'', note: 'The server glues the title into the text. The database receives a query with a new condition in it.', tone: 'bad' },
        { from: 'db', to: 'server', label: 'Every note of every user', note: 'The database did exactly what the finished query said. It cannot know which part the attacker wrote.', tone: 'bad' },
        { from: 'server', to: 'db', label: 'text: … AND title = $2 · values: [7, "x\' OR \'1\'=\'1"]', note: 'Now the server uses placeholders. The text is fixed, and the title travels as a value.' },
        { from: 'db', to: 'server', label: '0 rows', note: 'No note is called x\' OR \'1\'=\'1, so nothing comes back. The attack is just an odd search.', tone: 'good' },
      ],
    },
    {
      kind: 'text',
      heading: 'Names cannot be placeholders',
      body: 'Placeholders hold values only. Table and column names are [[identifier|identifiers]]: they are part of the query\'s shape, so they cannot be placeholders.\n\nThat matters for options such as "sort by". If `?sort=title` is glued in after ORDER BY, an attacker can put a whole extra question there. By watching how the list is sorted, they can read other tables, one character at a time.\n\nThe fix is an [[allow-list]]. Keep your own list of the column names you allow. Check the request against it, and glue in only a name from **your** list.',
    },
    {
      kind: 'code',
      heading: 'Sorting with an allow-list',
      language: 'js',
      code: 'const SORTABLE = ["created_at", "title"]; // the only names allowed\nconst sort = req.query.sort === undefined ? "created_at" : req.query.sort;\n\nif (!SORTABLE.includes(sort)) {\n  return res.status(400).json({ error: "sort must be created_at or title" });\n}\n// sort is now one of your own two strings, so gluing it in is safe.\nconst text = "SELECT id, title FROM notes WHERE owner_id = $1 ORDER BY " + sort;',
      caption: 'The user still chooses, but only between names you wrote yourself. A repeated key, such as `?sort=a&sort=b`, gives a list, and a list is not on the allow-list either.',
    },
    {
      kind: 'text',
      heading: 'ORMs and query builders',
      body: 'An [[ORM]] or a query builder writes the SQL for you. They use placeholders for values, so ordinary calls are safe.\n\nBut almost all of them also have a way to run raw SQL that you write yourself. Glue user input into that, and the hole is back. The rule never changes: values go in placeholders, and names come from an allow-list.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Checking the input is not the fix',
      body: 'Validation helps: an email field should look like an email. But many fields must allow quotes, such as a surname like O\'Brien. Some people try to **escape** quotes by hand: they double each one, so that SQL reads it as an ordinary character. That is easy to get wrong. And a number needs no quote at all: `id = 1 OR 1=1`. Use placeholders for every value, every time, even after validation.',
    },
    {
      kind: 'text',
      heading: 'Limit the damage',
      body: 'Mistakes happen, so plan for one. Give the database account your app uses only the rights it needs. It can read and write the rows of its own tables. It cannot delete tables, change their structure or read other apps\' data.\n\nThen a hole that slips through can still do harm, but much less.',
    },
    {
      kind: 'summary',
      points: [
        'Gluing user input into a query lets a quote end your text, so the rest is read as SQL. That is SQL injection.',
        'Use parameterised queries: placeholders such as $1 in the text, and the values in a separate list. Values are then only ever data.',
        'Table and column names cannot be placeholders. Pick them from an allow-list of your own.',
        'Validation and hand-made escaping help, but they do not replace placeholders.',
        'Give the app\'s database account only the rights it needs, so one mistake does less harm.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Gluing in a number "because it is only an id": `"... WHERE id = " + req.params.id`.', why: 'Route parameters are text, and nothing makes them digits. `1 OR 1=1` needs no quote mark at all.', fix: 'Use a placeholder for every value: `"... WHERE id = $1"` with `[req.params.id]`.' },
    { mistake: 'Using a template string and thinking it is different: `` `... email = \'${email}\'` ``.', why: 'A template string glues the value into the text exactly like `+` does.', fix: 'Write `$1` in the text and pass `[email]` as the values.' },
    { mistake: 'Escaping quotes by hand, such as `email.replace("\'", "\'\'")`.', why: 'This `replace` only changes the first quote it finds. Hand-made escaping misses cases, and attackers know them all.', fix: 'Let the driver send values separately, with placeholders.' },
  ],
  realWorld: [
    'SQL injection has been behind many large data leaks, and it is still one of the most common serious flaws in web apps.',
    'Security scanners send inputs such as \' OR \'1\'=\'1 to every field of a site, looking for this hole.',
    'Code reviewers look hard at any query built with + or ${ } around data from a request.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'placeholder-lab',
      title: 'Keep the Values Separate',
      brief: 'Rewrite two small query builders so the values travel in their own list, with placeholders in the text. This is a model of what you hand a database driver.',
      difficulty: 2,
      xp: 140,
      hints: [
        'The text should be exactly the string in the comment, with `$1` where the email goes.',
        'Give back an object with two properties: `{ text: "...", values: [email] }`.',
        'In findNotes, `$1` is the first value and `$2` the second, so values is `[ownerId, title]`.',
      ],
      starterCode: '// A small model of preparing a query for a database driver.\n// The driver takes two things: the query text, and a list of values.\n// In the text, $1 stands for the first value and $2 for the second.\n//\n// 1. findUser(email) gives back:\n//    { text: "SELECT id, email FROM users WHERE email = $1", values: [email] }\n// 2. findNotes(ownerId, title) gives back:\n//    { text: "SELECT id, title FROM notes WHERE owner_id = $1 AND title = $2",\n//      values: [ownerId, title] }\n// 3. Never put anything the user typed into text.\n\nfunction findUser(email) {\n  // This glues the email into the text. Fix it.\n  return { text: "SELECT id, email FROM users WHERE email = \'" + email + "\'", values: [] };\n}\n\nfunction findNotes(ownerId, title) {\n  // your code here\n}\n\nconsole.log(findUser("ada@example.com"));\nconsole.log(findUser("\' OR \'1\'=\'1"));\n',
      tests: [
        beCheck('t1', 'findUser gives back the fixed text, with $1 where the email goes', 'same("The text of findUser", findUser("ada@example.com").text, "SELECT id, email FROM users WHERE email = $1");'),
        beCheck('t2', 'findUser puts the email, and only the email, in values', 'same("The list of values", findUser("ada@example.com").values, ["ada@example.com"]);'),
        beCheck('t3', 'A typed quote does not change the text at all', 'const odd = findUser("\' OR \'1\'=\'1").text; must(odd === findUser("bob@example.com").text, "The typed quote is inside the query text: " + odd);'),
        beCheck('t4', 'The odd input is kept whole, as one value', 'same("The first value", findUser("\' OR \'1\'=\'1").values[0], "\' OR \'1\'=\'1");'),
        beCheck('t5', 'findNotes gives back the fixed text with $1 and $2', 'const q = findNotes(7, "Shopping"); must(q !== undefined, "findNotes gave back undefined. Is there a return?"); same("The text of findNotes", q.text, "SELECT id, title FROM notes WHERE owner_id = $1 AND title = $2");'),
        beCheck('t6', 'findNotes lists the values in the same order as the placeholders', 'const q = findNotes(7, "Shopping"); must(q !== undefined, "findNotes gave back undefined. Is there a return?"); same("The list of values", q.values, [7, "Shopping"]);'),
        beCheck('t7', 'Nothing typed into the title ever reaches the text', 'const q = findNotes(7, "x\' OR \'1\'=\'1"); must(q !== undefined, "findNotes gave back undefined. Is there a return?"); must(!q.text.includes("OR"), "The typed title is inside the query text: " + q.text);'),
      ],
      solution: 'function findUser(email) {\n  return { text: "SELECT id, email FROM users WHERE email = $1", values: [email] };\n}\n\nfunction findNotes(ownerId, title) {\n  return {\n    text: "SELECT id, title FROM notes WHERE owner_id = $1 AND title = $2",\n    values: [ownerId, title],\n  };\n}\n\nconsole.log(findUser("ada@example.com"));\nconsole.log(findUser("\' OR \'1\'=\'1"));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'debug',
      id: 'sort-injection',
      title: 'The Leaky Sort Box',
      brief: 'The notes list lets people choose how to sort it. Read the ticket and the evidence, then fix `listNotes` with an allow-list.',
      difficulty: 3,
      xp: 150,
      hints: [
        'Look at the evidence: the whole sort value ends up after ORDER BY.',
        'A column name cannot be a placeholder. Keep a list such as `["created_at", "title"]` and check `list.includes(sort)`.',
        'When sort is missing, use "created_at". When it is not on the list, give back `{ status: 400, error: "..." }` with no text.',
      ],
      ticket: {
        title: 'SEC-204: The sort option runs whatever it is given',
        reporter: 'Security review',
        severity: 'high',
        body: 'The notes list accepts ?sort=title or ?sort=created_at. A tester sent a sort value with a whole extra query in it, and the database ran it. With cleverer queries, an attacker can read the users table through the sort order. Only the two real columns should be accepted. Anything else should get a 400.',
      },
      evidence: [
        { label: 'Server log', content: 'GET /notes?sort=title  ->  200\nGET /notes?sort=(SELECT email FROM users LIMIT 1)  ->  200' },
        { label: 'Query text sent for the second request', content: 'SELECT id, title FROM notes WHERE owner_id = $1 ORDER BY (SELECT email FROM users LIMIT 1)' },
      ],
      buggyCode: '// A small model of the notes list route.\n// query:   the parsed query string, such as { sort: "title" }\n// ownerId: the signed-in user\'s id\n// Gives back the status, and the query it would send to the driver.\nfunction listNotes(query, ownerId) {\n  const sort = query.sort || "created_at";\n  const text = "SELECT id, title FROM notes WHERE owner_id = $1 ORDER BY " + sort;\n  return { status: 200, text, values: [ownerId] };\n}\n',
      tests: [
        beCheck('t1', 'sort=title gives 200, ORDER BY title, and the owner as $1', 'const r = listNotes({ sort: "title" }, 7); same("The status", r.status, 200); same("The text", r.text, "SELECT id, title FROM notes WHERE owner_id = $1 ORDER BY title"); same("The list of values", r.values, [7]);'),
        beCheck('t2', 'No sort at all sorts by created_at', 'same("The text", listNotes({}, 7).text, "SELECT id, title FROM notes WHERE owner_id = $1 ORDER BY created_at");'),
        beCheck('t3', 'An extra query in sort gets 400, and no query text is built', 'const r = listNotes({ sort: "(SELECT email FROM users LIMIT 1)" }, 7); same("The status", r.status, 400); must(r.text === undefined, "The answer still holds a query: " + r.text);'),
        beCheck('t4', 'A second command after a semicolon gets 400', 'same("The status for a sort with a second command", listNotes({ sort: "title; DROP TABLE notes" }, 7).status, 400);'),
        beCheck('t5', 'A repeated key (a list of values) gets 400', 'same("The status for a list of two names", listNotes({ sort: ["title", "created_at"] }, 7).status, 400);'),
        beCheck('t6', 'created_at is still allowed by name', 'same("The status for created_at", listNotes({ sort: "created_at" }, 9).status, 200);'),
      ],
      rootCause: 'The sort value went straight from the request into the query text. Column names cannot be placeholders, so the server glued it in, and anything after ORDER BY was read as SQL.\n\nThe fix keeps an allow-list of the two real column names. The request may only pick one of them. Anything else, including a list from a repeated key, gets a 400 before any query is built.',
      solution: '// A small model of the notes list route.\nconst SORTABLE = ["created_at", "title"];\n\nfunction listNotes(query, ownerId) {\n  const sort = query.sort === undefined ? "created_at" : query.sort;\n  if (!SORTABLE.includes(sort)) {\n    return { status: 400, error: "sort must be created_at or title" };\n  }\n  const text = "SELECT id, title FROM notes WHERE owner_id = $1 ORDER BY " + sort;\n  return { status: 200, text, values: [ownerId] };\n}\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'sqli-check',
      title: 'Spot the Hole',
      brief: 'Read each query and decide whether an attacker could change it, and how to fix it.',
      difficulty: 2,
      xp: 120,
      passThreshold: 0.8,
      hints: ['Ask: does anything from the request end up inside the query text?', 'Placeholders hold values. Names come from an allow-list.'],
      questions: [
        {
          id: 'q1', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'const title = "x\' OR \'a\'=\'a";\nconst sql = "SELECT * FROM notes WHERE title = \'" + title + "\'";\nconsole.log(sql);',
          accept: ['SELECT * FROM notes WHERE title = \'x\' OR \'a\'=\'a\''],
          explanation: 'The typed quote closes the server\'s text early. What follows, OR \'a\'=\'a\', is read as SQL and is true for every row.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'Select ALL the lines that are open to SQL injection.',
          options: [
            { id: 'a', text: 'db.query("SELECT * FROM notes WHERE id = " + req.params.id, done);' },
            { id: 'b', text: 'db.query("SELECT * FROM notes WHERE id = $1", [req.params.id], done);', feedback: 'The id travels as a value, separately from the text. This one is safe.' },
            { id: 'c', text: 'db.query(`SELECT * FROM users WHERE email = \'${email}\'`, done);' },
            { id: 'd', text: 'db.query("SELECT * FROM users WHERE email = $1 AND active = $2", [email, true], done);', feedback: 'Both values are placeholders. Nothing the user typed reaches the text.' },
          ],
          correct: ['a', 'c'],
          explanation: 'Any value glued into the text, with + or inside a template string, is a hole. Values in a separate list are only ever data.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'A teammate wants to stop SQL injection by removing every quote mark from the input. What is the best answer?',
          options: [
            { id: 'a', text: 'Use placeholders instead. Removing quotes breaks names like O\'Brien, and some attacks need no quote at all.' },
            { id: 'b', text: 'Good idea: without quotes, nobody can end the text early.', feedback: 'A number glued in without quotes, as in id = 1 OR 1=1, needs no quote mark at all.' },
            { id: 'c', text: 'Remove quotes and semicolons, then it is safe.', feedback: 'Every hand-made filter misses something. Placeholders close the hole for good.' },
          ],
          correct: ['a'],
          explanation: 'Filtering characters is fragile and breaks real data. Placeholders keep the query\'s shape fixed whatever the value holds.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept',
          prompt: 'Why can you not write `ORDER BY $1` and pass the column name as a value?',
          options: [
            { id: 'a', text: 'Placeholders only hold values. A column name is part of the query\'s shape, so pick it from an allow-list.' },
            { id: 'b', text: 'You can: it works just like a value in WHERE.', feedback: 'A placeholder is always a value, never a name, so it cannot choose a column.' },
            { id: 'c', text: 'Because ORDER BY does not exist in SQL.', feedback: 'ORDER BY is real. The point is that names cannot be placeholders.' },
          ],
          correct: ['a'],
          explanation: 'Table and column names are identifiers. Check the request against your own list, and glue in only a name from that list.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'Your team uses an ORM. One developer writes a query with the ORM\'s raw SQL function, gluing in the search text with +. Is that safe?',
          options: [
            { id: 'a', text: 'No. Raw SQL with glued-in input has the same hole. Use the raw function\'s placeholders.' },
            { id: 'b', text: 'Yes. ORMs always protect every query.', feedback: 'They protect the queries they write for you. Raw SQL is your own text.' },
            { id: 'c', text: 'Yes, as long as the search box has a maxlength.', feedback: 'A short input can still hold a quote and an OR. Length limits do not fix injection.' },
          ],
          correct: ['a'],
          explanation: 'An ORM only helps where it builds the SQL. Any text you build by hand needs placeholders too.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'A hole is found, and the attacker added a command that deletes a table. What would have limited the damage?',
          options: [
            { id: 'a', text: 'Giving the app\'s database account only the rights it needs, with no right to delete tables.' },
            { id: 'b', text: 'Hiding the database\'s error messages from users.', feedback: 'That makes the hole harder to find, but the command still runs.' },
            { id: 'c', text: 'Nothing: once there is a hole, everything is lost.', feedback: 'An account with fewer rights cannot run commands it is not allowed to run.' },
          ],
          correct: ['a'],
          explanation: 'Placeholders close the hole. Fewer rights limit what any hole you missed can do.',
        },
      ],
    },
  ],
  masteryRequires: ['placeholder-lab', 'sqli-check'],
};

/* ================================================================== */
/* sec.xss                                                              */
/* ================================================================== */

/** The page-lab comments, as they arrive "from the server". Mallory's would change the heading if it ever became tags. */
const XSS_LAB_DATA = 'const comments = [\n  { name: "Ada", text: "Lovely recipe!" },\n  { name: "Sam", text: "I used <b>twice</b> the garlic." },\n  { name: "Mallory", text: "<img src=\\"x\\" onerror=\\"document.querySelector(\'#title\').textContent = \'Hacked!\'\\">" },\n];\n';

const xss: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Explain how text put into a page with innerHTML can run an attacker\'s script.' },
    { id: 'o2', text: 'Tell apart stored, reflected and DOM-based XSS from a short description.' },
    { id: 'o3', text: 'Fix a page that shows comments with innerHTML, so every comment appears as plain text.' },
    { id: 'o4', text: 'Choose between textContent, escaping and sanitizing for a given piece of text.' },
  ],
  newTerms: [
    { term: 'XSS', plain: 'Cross-site scripting: an attacker gets their own script to run inside someone else\'s page, as if the site had written it.', concept: 'xss' },
    { term: 'untrusted data', plain: 'Any text that did not come from your own code: comments, names, search words, or parts of the page\'s address.' },
    { term: 'payload', plain: 'The attacker\'s text that carries the attack, such as a fake picture tag with a script inside it.' },
    { term: 'onerror attribute', plain: 'An attribute that holds script. On a picture, the browser runs it when the picture fails to load. onclick and onload work the same way.' },
    { term: 'escape', plain: 'To swap characters that mean something in HTML, such as <, for codes that only show the character, such as &lt;.' },
    { term: 'sanitize', plain: 'To clean a piece of HTML by keeping only safe tags, such as <b>, and removing everything else.' },
    { term: 'DOMPurify', plain: 'A popular, well-tested library that sanitizes HTML in the browser.' },
    { term: 'cookie', plain: 'A small piece of data a site asks the browser to keep and send back. A sign-in cookie proves who you are.', concept: 'cookies' },
    { term: 'Content Security Policy', plain: 'A rule the server sends with a page, saying which scripts the browser may run. A later lesson covers it.', concept: 'security-headers' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'XSS is like a noticeboard that pins up anything',
      intro: 'Picture a busy noticeboard in a town hall. Anyone can hand in a note, and a clerk pins it up for everyone to read.',
      pairs: [
        { icon: '📌', everyday: 'The official noticeboard everyone trusts', idea: 'Your page, seen by every visitor' },
        { icon: '📝', everyday: 'Notes handed in by strangers', idea: '[[untrusted data|Untrusted data]]: comments, names, search words' },
        { icon: '📢', everyday: 'A note saying "Everyone reading this: give your wallet to the man by the door"', idea: 'A [[payload]]: script the browser runs with your site\'s powers' },
        { icon: '✍️', everyday: 'A clerk who copies every note out in plain handwriting first', idea: '`textContent` or [[escape|escaping]]: tags become harmless characters' },
        { icon: '🛡️', everyday: 'A sign from the owner: "Only orders from the mayor count"', idea: 'A [[Content Security Policy]]: a second safety net' },
      ],
      limits: 'People can ignore a strange note. A browser cannot. Script inside your page runs with all the powers of your site, and the visitor never sees it happen.',
    },
    {
      kind: 'text',
      heading: 'How a page gets tricked',
      body: 'You met `innerHTML` in the DOM lesson. It reads its text as HTML and builds real elements from it. That is fine for markup you wrote yourself.\n\nNow imagine a comment that says `<img src="x" onerror="...">`. Put it in with `innerHTML` and the browser builds a real picture element. The address x does not exist, so the picture fails to load. The browser then runs the script in the [[onerror attribute]].\n\nThat is [[XSS]]: the attacker\'s text became code in your page.',
    },
    {
      kind: 'preview',
      heading: 'The same comment, shown two ways',
      intro: 'Sam typed a comment with a harmless tag in it. The first line went into the page as HTML. The second went in as text. In HTML, `&lt;` is the code that shows a < on the screen, and `&gt;` shows a >.',
      html: `<p>As HTML: I used <b>twice</b> the garlic.</p>
<p>As text: I used &lt;b&gt;twice&lt;/b&gt; the garlic.</p>`,
    },
    {
      kind: 'code',
      heading: 'One line decides',
      language: 'js',
      code: 'const comment = "<img src=x onerror=steal()>"; // typed by a stranger\nconst box = document.querySelector("#comment");\n\n// DANGER: the browser reads the comment as tags, and runs the script\nbox.innerHTML = comment;\n\n// SAFE: the comment is shown as text, angle brackets and all\nbox.textContent = comment;',
      caption: 'A `<script>` tag added with innerHTML does not run. That is why attackers use a picture with onerror, or other tags with on... attributes, instead.',
    },
    {
      kind: 'text',
      heading: 'What the attacker\'s script can do',
      body: 'The script runs in your page, as if you wrote it. So it can do anything your own scripts can:\n\n- read everything on the page, such as messages and account details;\n- send requests to your site as the signed-in visitor: post, buy, change their email;\n- read [[cookie|cookies]] that are not marked HttpOnly, and send them away;\n- change the page, for example to show a fake sign-in box.\n\nIt cannot read files on the visitor\'s computer. But it can do whatever the visitor can do on your site.',
    },
    {
      kind: 'steps',
      heading: 'Three ways the payload gets in',
      steps: [
        { title: 'Stored XSS', detail: 'The payload is saved on the server, such as in a comment or a profile name. Every visitor who views it runs the script.' },
        { title: 'Reflected XSS', detail: 'The server copies part of the address into the page it sends back, such as "You searched for …". The attacker sends someone a link with the payload in it.' },
        { title: 'DOM-based XSS', detail: 'The page\'s own script reads part of the address and writes it into the page with innerHTML. The server may never see the payload at all.' },
      ],
    },
    {
      kind: 'text',
      heading: 'The fix: keep text as text',
      body: 'For text, use `textContent`. It never builds tags, so nothing in the text can run.\n\nSometimes you must build HTML as a string. Then [[escape]] every piece of untrusted data first. Escaping swaps `<` for `&lt;`, `>` for `&gt;`, `&` for `&amp;` and quote marks for codes too. The browser shows the characters, and builds no tags.\n\nMany tools that build pages for you escape text by default. Learn how yours does it, and when it does not.',
    },
    {
      kind: 'code',
      heading: 'A bold word, built safely',
      language: 'js',
      code: `// typed holds the search word, whatever a stranger wrote
const line = document.createElement("p");
line.textContent = "You searched for: ";

const word = document.createElement("strong");
word.textContent = typed;   // text, never tags

line.append(word);          // the bold word goes into the paragraph`,
      caption: 'Do you need bold text? Then make the bold element yourself, and put the untrusted words in with textContent. You never have to glue tags and words together.',
    },
    {
      kind: 'code',
      heading: 'Swapping every copy of a character',
      language: 'js',
      code: `const text = "<b>Hi</b>";

const step1 = text.replaceAll("<", "&lt;");
console.log(step1);    // &lt;b>Hi&lt;/b>

const step2 = step1.replaceAll(">", "&gt;");
console.log(step2);    // &lt;b&gt;Hi&lt;/b&gt;`,
      caption: '`replaceAll(a, b)` gives back a new text, in which every a became b. The next example does the same for five characters. It calls one replaceAll right after the other, without storing each step.',
    },
    {
      kind: 'trace',
      heading: 'Escaping, step by step',
      intro: 'A small model of escaping, in plain JavaScript. It only builds strings, so you can see what `innerHTML` would be handed.',
      code: 'function escapeHtml(text) {\n  return text\n    .replaceAll("&", "&amp;")\n    .replaceAll("<", "&lt;")\n    .replaceAll(">", "&gt;")\n    .replaceAll(\'"\', "&quot;")\n    .replaceAll("\'", "&#39;");\n}\nconst comment = "<img src=x onerror=steal()>";\nconsole.log("<li>" + comment + "</li>");\nconsole.log("<li>" + escapeHtml(comment) + "</li>");',
      steps: [
        { line: 1, say: 'Define the function. Each `replaceAll` swaps every copy of one character for its code.' },
        { line: 9, say: 'A comment from a stranger. It looks like a picture tag with a script inside.', vars: { comment: '"<img src=x onerror=steal()>"' } },
        { line: 10, say: 'Glued in as it is, the browser would see a real img tag, and run steal() when the picture fails.', vars: { comment: '"<img src=x onerror=steal()>"' }, out: '<li><img src=x onerror=steal()></li>' },
        { line: 11, say: 'Call escapeHtml. The & is swapped first, so the codes added later are not swapped again.', vars: { comment: '"<img src=x onerror=steal()>"', text: '"<img src=x onerror=steal()>"' } },
        { line: 4, say: 'Every < becomes &lt;. Without a real <, the browser cannot start a tag.', vars: { text: '"<img src=x onerror=steal()>"' } },
        { line: 11, say: 'The escaped comment shows the angle brackets on the screen, and builds no picture.', vars: { comment: '"<img src=x onerror=steal()>"' }, out: '<li>&lt;img src=x onerror=steal()&gt;</li>' },
      ],
    },
    {
      kind: 'text',
      heading: 'Where the text goes matters',
      body: 'Escaping is right for text between tags, and inside an attribute value in quotes. Some places need more care:\n\n- **Links.** An address can start with `javascript:`, which runs script when clicked. Only allow addresses that start with `https://` or `/`.\n- **Inside a `<script>` tag, or an on... attribute.** Never put untrusted data there. No simple escaping makes it safe.\n- **When some formatting must stay**, such as bold text in comments, [[sanitize]] the HTML. Use a well-tested library such as [[DOMPurify]]: `box.innerHTML = DOMPurify.sanitize(comment)`. Never write your own filter.',
    },
    {
      kind: 'code',
      heading: 'Checking how an address starts',
      language: 'js',
      code: `const typed = "javascript:steal()";
console.log(typed.startsWith("https://"));          // false
console.log(typed.startsWith("/"));                 // false: refuse this link

console.log("/recipes/7".startsWith("/"));          // true: a page on your own site
console.log("https://ada.example".startsWith("https://"));  // true`,
      caption: '`startsWith` asks whether a text begins with another text. Only put an address into `href` if one of the two answers is true.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Removing <script> tags is not enough',
      body: 'A filter that deletes `<script>` misses `<img onerror>`, `<svg onload>`, links that start with `javascript:` and many more. Attackers also write tags in odd ways, such as `<ScRiPt>`. Do not try to spot bad text. Show text with textContent, and sanitize with a library when you must allow HTML.',
    },
    {
      kind: 'text',
      heading: 'A second safety net',
      body: 'A [[Content Security Policy]] is a rule the server sends with the page. It can tell the browser to run only scripts from your own files, and never scripts written inside attributes such as onerror. Then a payload that slips through still does not run.\n\nIt is a safety net, not the fix. Keep text as text first.',
    },
    {
      kind: 'summary',
      points: [
        'XSS happens when untrusted data is put into a page as HTML, so the browser runs the attacker\'s script with your site\'s powers.',
        'Stored XSS is saved on the server, reflected XSS comes back from a link, and DOM-based XSS is written by the page\'s own script.',
        'Use textContent for text. If you must build HTML as a string, escape every piece of untrusted data.',
        'Never put untrusted data inside a script or an on... attribute, and only allow links that start with https:// or /.',
        'To allow some formatting, sanitize with a library such as DOMPurify. A Content Security Policy is a second safety net.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Showing a comment, name or search word with `innerHTML`.', why: 'innerHTML builds real tags from the text, including tags whose attributes run script.', fix: 'Use `textContent`. To make part of it bold, build a `<strong>` with createElement and set its textContent.' },
    { mistake: 'Writing a filter that removes `<script>` from comments.', why: 'Script can hide in many other tags and attributes, written in many ways. A filter always misses some.', fix: 'Keep text as text. If HTML must be allowed, use a library such as DOMPurify.' },
    { mistake: 'Putting a link someone typed straight into an `href`.', why: 'An address that starts with `javascript:` runs script when it is clicked.', fix: 'Only accept links that start with `https://` or `/`, and refuse the rest.' },
  ],
  realWorld: [
    'In 2005, a worm on the social network MySpace used stored XSS to add over a million friends to one profile in about a day.',
    'Comment boxes, chat messages, profile names and search pages are the places security testers try first.',
    'Big sites also send a Content Security Policy, so a mistake in one page is much harder to turn into a working attack.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'keep-it-text',
      title: 'Warm-Up: Keep It Text',
      brief: 'Write three small guards for text that strangers typed. They only build strings, so nothing can run here.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `return text.replaceAll("<", "&lt;").replaceAll(">", "&gt;");`.',
        'Job 2: `return "<li>" + escapeTags(text) + "</li>";`. Only the comment is escaped, not your own tags.',
        'Job 3: `return address.startsWith("https://") || address.startsWith("/");`.',
      ],
      starterCode: `// 1. Swap every < for &lt; and every > for &gt;. Give back the new text.
//    (For real pages, also swap & and both quote marks, as in the lesson.)
function escapeTags(text) {
  return text;
}

// 2. Build one list item. Repair it: the comment must be escaped first.
function commentItem(text) {
  return "<li>" + text + "</li>";
}

// 3. May this address go into a link? Give back true only
//    if it starts with "https://" or with "/".
function isSafeLink(address) {

}

// Try it:
console.log(commentItem("I used <b>twice</b> the garlic."));
console.log(isSafeLink("javascript:steal()"));
`,
      tests: [
        beCheck('t1', 'escapeTags swaps every < and every >', 'gave("escapeTags(\\"<b>Hi</b>\\")", escapeTags("<b>Hi</b>"), "&lt;b&gt;Hi&lt;/b&gt;");'),
        beCheck('t2', 'Text without tags stays as it is', 'gave("escapeTags(\\"Lovely recipe!\\")", escapeTags("Lovely recipe!"), "Lovely recipe!");'),
        beCheck('t3', 'commentItem escapes the comment, but keeps its own li tags', 'gave("commentItem(\\"<i>Yum</i>\\")", commentItem("<i>Yum</i>"), "<li>&lt;i&gt;Yum&lt;/i&gt;</li>");'),
        beCheck('t4', 'Links that start with https:// or / are allowed', 'for (const a of ["https://ada.example", "/recipes/7"]) gave("isSafeLink(" + show(a) + ")", isSafeLink(a), true);'),
        beCheck('t5', 'A link that starts with javascript: is refused', 'gave("isSafeLink(\\"javascript:steal()\\")", isSafeLink("javascript:steal()"), false);'),
      ],
      solution: `function escapeTags(text) {
  return text.replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function commentItem(text) {
  return "<li>" + escapeTags(text) + "</li>";
}

function isSafeLink(address) {
  return address.startsWith("https://") || address.startsWith("/");
}

console.log(commentItem("I used <b>twice</b> the garlic."));
console.log(isSafeLink("javascript:steal()"));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'page',
      id: 'safe-comments',
      title: 'Pin Up the Comments Safely',
      brief: 'The comment list uses innerHTML, so a stranger\'s comment can run script. Rebuild each comment with createElement and textContent, so every comment shows exactly what was typed.',
      difficulty: 3,
      xp: 170,
      hints: [
        'Make the bold name with `const who = document.createElement("strong");` and set `who.textContent = c.name;`.',
        'Put the comment in its own element: `const words = document.createElement("span");` and `words.textContent = ": " + c.text;`.',
        'Append both to the li: `li.append(who);` then `li.append(words);`. Remove the innerHTML line completely.',
      ],
      starter: {
        html: '<h1 id="title">Comments</h1>\n<ul id="comments"></ul>\n',
        css: 'body { font-family: system-ui, sans-serif; margin: 16px; }\nli { padding: 4px 0; }\nstrong { color: #c2255c; }\n',
        js: `// These comments came from the server. Anyone could have written them.\n${XSS_LAB_DATA}\nconst list = document.querySelector("#comments");\n\nfor (const c of comments) {\n  const li = document.createElement("li");\n  // This line reads every comment as tags. Fix it:\n  // 1. Make a <strong> element with the name as its text.\n  // 2. Make a <span> element with ": " and the comment as its text.\n  // 3. Append both to the li.\n  li.innerHTML = "<strong>" + c.name + "</strong>: " + c.text;\n  list.append(li);\n}\n`,
      },
      solution: {
        html: '<h1 id="title">Comments</h1>\n<ul id="comments"></ul>\n',
        css: 'body { font-family: system-ui, sans-serif; margin: 16px; }\nli { padding: 4px 0; }\nstrong { color: #c2255c; }\n',
        js: `// These comments came from the server. Anyone could have written them.\n${XSS_LAB_DATA}\nconst list = document.querySelector("#comments");\n\nfor (const c of comments) {\n  const li = document.createElement("li");\n\n  const who = document.createElement("strong");\n  who.textContent = c.name; // text, never tags\n\n  const words = document.createElement("span");\n  words.textContent = ": " + c.text; // text, never tags\n\n  li.append(who);\n  li.append(words);\n  list.append(li);\n}\n`,
      },
      tests: [
        check('three', 'All three comments are shown, one item each', `const n = $t.count("#comments > li"); ${fail('n !== 3', '"The list has " + n + " items. It should have 3."')}`),
        check('names', 'Each name is in a strong element: Ada, Sam and Mallory', `const got = $t.all("#comments li strong").map((s) => s.textContent).join(","); ${fail('got !== "Ada,Sam,Mallory"', '"The strong elements hold: " + (got || "nothing")')}`),
        check('sam', 'Sam\'s comment shows <b>twice</b> as typed, angle brackets and all', `const li = $t.all("#comments > li")[1]; ${fail('!li', '"There is no second comment."')} ${fail('li.textContent !== "Sam: I used <b>twice</b> the garlic."', '"The second comment shows: " + li.textContent')}`),
        check('no-img', 'Mallory\'s comment builds no picture element', fail('$t.count("#comments img") > 0', '"There is a real picture element in the list. The comment became a tag."')),
        check('mallory', 'Mallory\'s comment is shown as the exact text she typed', `const li = $t.all("#comments > li")[2]; ${fail('!li', '"There is no third comment."')} ${fail('!li.textContent.includes("onerror=")', '"The third comment shows: " + li.textContent')}`),
        check('heading', 'Even if a picture fails to load, the heading still says Comments', `for (const img of $t.all("#comments img")) $t.fire(img, "error"); const got = $t.text("#title"); ${fail('got !== "Comments"', '"Script from a comment has run. The heading now says: " + got')}`),
        check('no-innerhtml', 'The script no longer sets innerHTML', fail('/\\.innerHTML\\s*=/.test($t.js)', '"The script still has a line with innerHTML = ..."')),
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'match',
      id: 'xss-kinds',
      title: 'Which Kind of XSS?',
      brief: 'Drop each story onto the kind of XSS it describes.',
      difficulty: 2,
      xp: 90,
      hints: [
        'Ask: where does the payload wait before it runs?',
        'Saved on the server: stored. Inside a link the server copies back: reflected. Read from the address by the page\'s own script: DOM-based.',
      ],
      targets: [
        { id: 'stored', label: 'Stored', detail: 'Saved on the server, shown to every visitor' },
        { id: 'reflected', label: 'Reflected', detail: 'The server copies it from the request into the page' },
        { id: 'dom', label: 'DOM-based', detail: 'The page\'s own script writes it into the page' },
      ],
      cards: [
        { id: 'c1', label: 'A profile name with a hidden img tag runs script for everyone who views the profile', targetId: 'stored', wrongFeedback: 'The name is saved, so it waits on the server for every visitor.' },
        { id: 'c2', label: 'A product review with a payload runs for every shopper who opens the product', targetId: 'stored', wrongFeedback: 'The review is kept by the server and shown again and again.' },
        { id: 'c3', label: 'The server sends back "No results for …" with the search word copied in, and the attacker emails a link', targetId: 'reflected', wrongFeedback: 'The server copies the word from the request into its answer, once.' },
        { id: 'c4', label: 'An error page prints the address that was not found, exactly as it was asked for', targetId: 'reflected', wrongFeedback: 'The server reflects part of the request back in the page.' },
        { id: 'c5', label: 'The page\'s script reads the part of the address after # and writes it into a heading with innerHTML', targetId: 'dom', wrongFeedback: 'The part after # is not even sent to the server. The page\'s own script does the damage.' },
        { id: 'c6', label: 'A page script takes ?name=… from its own address and greets the visitor with innerHTML', targetId: 'dom', wrongFeedback: 'The page\'s own script writes the text in. The server does not copy it.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'xss-check',
      title: 'Text or Code?',
      brief: 'Decide when text turns into code, and which fix fits.',
      difficulty: 2,
      xp: 120,
      passThreshold: 0.8,
      hints: ['innerHTML builds tags; textContent never does.', 'Escaping swaps < for &lt;, so no tag can start.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'A search page runs this line. The word comes from the page\'s address. What can an attacker do?',
          code: 'results.innerHTML = "You searched for " + word;',
          options: [
            { id: 'a', text: 'Send someone a link whose word is an img tag with onerror. The script runs for whoever opens it.' },
            { id: 'b', text: 'Nothing, because the word is only shown, not saved.', feedback: 'It does not need to be saved. Everyone who opens the link runs the script.' },
            { id: 'c', text: 'Only change what they see on their own screen.', feedback: 'They can send the link to other people, and the script runs in those people\'s browsers.' },
          ],
          correct: ['a'],
          explanation: 'innerHTML builds tags from the word. Use `results.textContent = "You searched for " + word;` instead.',
        },
        {
          id: 'q2', type: 'choice', style: 'concept',
          prompt: 'A filter removes every `<script>` tag from comments before they go into innerHTML. Is the page safe now?',
          options: [
            { id: 'a', text: 'No. An img with onerror, an svg with onload and many other tags can still run script.' },
            { id: 'b', text: 'Yes. Without a script tag, no script can run.', feedback: 'Attributes such as onerror run script too, on almost any tag.' },
            { id: 'c', text: 'Yes, if it also removes tags written in capitals.', feedback: 'That still misses every on... attribute, and many other tricks.' },
          ],
          correct: ['a'],
          explanation: 'Do not try to spot bad text. Show text with textContent, or sanitize with a tested library when HTML must be allowed.',
        },
        {
          id: 'q3', type: 'choice', style: 'concept',
          prompt: 'Select ALL the things an attacker\'s script running in your page can do.',
          options: [
            { id: 'a', text: 'Read the messages shown on the page' },
            { id: 'b', text: 'Send requests to your site as the signed-in visitor' },
            { id: 'c', text: 'Read cookies that are not marked HttpOnly' },
            { id: 'd', text: 'Read any file on the visitor\'s computer', feedback: 'Pages cannot open files on the computer. But the script can do anything the visitor can do on your site.' },
            { id: 'e', text: 'Read cookies marked HttpOnly', feedback: 'HttpOnly hides a cookie from every script in the page, including the attacker\'s.' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: 'The script has the same powers as your own scripts. HttpOnly cookies stay hidden, but the script can still act as the visitor.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'Comments must allow bold text and links. Which approach is safe?',
          options: [
            { id: 'a', text: 'Run each comment through DOMPurify.sanitize, then put the result in with innerHTML.' },
            { id: 'b', text: 'Write your own filter that removes dangerous words.', feedback: 'Home-made filters always miss something. Use a well-tested library.' },
            { id: 'c', text: 'Use innerHTML, because people need the formatting.', feedback: 'That runs any payload. The formatting must be sanitized first.' },
          ],
          correct: ['a'],
          explanation: 'Sanitizing keeps a short list of safe tags and removes everything else. A tested library such as DOMPurify knows the tricks.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'People can give a link to their website on their profile. Which check is right before it goes into an href?',
          options: [
            { id: 'a', text: 'Only accept links that start with https:// or /' },
            { id: 'b', text: 'Escape the link, then it is always safe', feedback: 'javascript:steal() has no angle brackets or quotes to escape, and it still runs when clicked.' },
            { id: 'c', text: 'Refuse links that contain <script>', feedback: 'A javascript: link needs no script tag at all.' },
          ],
          correct: ['a'],
          explanation: 'An address that starts with javascript: runs script. Allow only the kinds of link you expect.',
        },
        {
          id: 'q6', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'function escapeHtml(text) {\n  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");\n}\nconsole.log(escapeHtml("<b>Tom & Jerry</b>"));',
          accept: ['&lt;b&gt;Tom &amp; Jerry&lt;/b&gt;'],
          explanation: 'The & becomes &amp; first. Then each < and > becomes a code. The browser would show <b>Tom & Jerry</b> as plain text.',
        },
      ],
    },
  ],
  masteryRequires: ['safe-comments', 'xss-check'],
};

/* ================================================================== */
/* sec.csrf                                                             */
/* ================================================================== */

const csrf: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Explain, step by step, how a page on another site can make your browser send a request with your cookies.' },
    { id: 'o2', text: 'Choose the right defences for a cookie-based site: SameSite, CSRF tokens and an Origin check.' },
    { id: 'o3', text: 'Write a check that refuses a changing request unless its Origin and its token are right.' },
    { id: 'o4', text: 'Explain why CORS does not stop CSRF, and why GET must never change anything.' },
  ],
  newTerms: [
    { term: 'CSRF', plain: 'Cross-site request forgery: another site makes your browser send a request, with your cookies, that you never meant to send.', concept: 'csrf' },
    { term: 'GET', plain: 'The kind of request that asks to read something, such as opening a page or following a link.', concept: 'http-methods' },
    { term: 'POST', plain: 'The kind of request that sends data to change something, such as a form that moves money.', concept: 'http-methods' },
    { term: 'HTML', plain: 'The language web pages are written in. A form in HTML can send a request to any site, not just its own.', concept: 'html-css' },
    { term: 'CSRF token', plain: 'A long random value the server puts in its own forms and checks on every change. Other sites cannot read it, so they cannot send it.' },
    { term: 'Origin header', plain: 'A request header the browser adds to say which site started the request, such as Origin: https://evil.example. Page scripts cannot change it.' },
    { term: 'Sec-Fetch-Site', plain: 'A request header modern browsers add. Its value, such as same-origin or cross-site, says where the request came from.' },
    { term: 'CORS', plain: 'The browser rule that decides whether a page may read an answer from another site. It is about reading answers, not about sending requests.', concept: 'cors' },
    { term: 'XSS', plain: 'Cross-site scripting: an attacker gets their own script to run inside your page. It is covered in its own lesson.', concept: 'xss' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'CSRF is like a forged errand',
      intro: 'Imagine a helpful assistant who runs errands to your bank. At the bank, they always show your bank card, so the bank does what they ask.',
      pairs: [
        { icon: '🏃', everyday: 'Your assistant, who runs any errand on a slip of paper', idea: 'Your browser, which sends any request a page asks for' },
        { icon: '💳', everyday: 'Your bank card, shown at the bank every time', idea: 'Your session cookie, sent with every request to the bank' },
        { icon: '📨', everyday: 'A stranger slips a note into the pile: "Send 500 to account 99"', idea: 'A hidden form on evil.example that sends a [[POST]] to the bank' },
        { icon: '🏦', everyday: 'The bank sees your card and obeys', idea: 'The bank\'s server sees a valid session and moves the money: [[CSRF]]' },
        { icon: '🔑', everyday: 'The bank asks for a code that is only printed on its own forms', idea: 'A [[CSRF token]]' },
        { icon: '🚫', everyday: 'The assistant will not show your card for a stranger\'s errand', idea: 'A SameSite cookie' },
      ],
      limits: 'A real assistant might read the note and get suspicious. A browser cannot tell your click from a page\'s trick. It just follows its rules, so the server must protect itself.',
    },
    {
      kind: 'text',
      heading: 'The browser adds cookies by itself',
      body: 'Remember: the browser sends a site\'s cookies with every request to that site. It does this by itself, whoever started the request.\n\nAny page can start a request to any site. A form in [[HTML]] can send a [[POST]] to bank.example. A picture tag can make a [[GET]] request to any address. A script can submit the form the moment the page opens.\n\nSo a page on evil.example can make your browser send a request to your bank. If your bank cookie goes along, the bank thinks you sent it. That is [[CSRF]].',
    },
    {
      kind: 'code',
      heading: 'An attack page, in full',
      language: 'html',
      code: '<!-- On evil.example. The visitor only sees a cat picture. -->\n<form id="f" action="https://bank.example/transfer" method="POST">\n  <input type="hidden" name="to" value="99">\n  <input type="hidden" name="amount" value="500">\n</form>\n<script>document.getElementById("f").submit();</script>',
      caption: 'The form sends itself as soon as the page loads. Whether the bank cookie goes along depends on the cookie\'s SameSite setting.',
    },
    {
      kind: 'sequence',
      heading: 'One forged transfer',
      intro: 'Step through a visit to a harmless-looking page, while you are signed in to your bank in another tab.',
      lanes: [
        { id: 'you', label: 'You', icon: '🧑', sub: 'signed in to the bank' },
        { id: 'browser', label: 'Browser', icon: '🖥️', sub: 'keeps your cookies' },
        { id: 'evil', label: 'evil.example', icon: '😈', sub: 'the attacker\'s site' },
        { id: 'bank', label: 'bank.example', icon: '🏦', sub: 'your bank' },
      ],
      steps: [
        { from: 'you', to: 'browser', label: 'Open a link to evil.example', note: 'Someone sent you a link to a funny picture. Your bank session cookie is still in the browser.' },
        { from: 'browser', to: 'evil', label: 'GET /cats', note: 'The browser asks evil.example for its page. Nothing looks wrong.' },
        { from: 'evil', to: 'browser', label: 'Page with a hidden form', note: 'The page holds a hidden form aimed at bank.example, and one line of script that submits it.', tone: 'bad' },
        { from: 'browser', to: 'bank', label: 'POST /transfer + Cookie: sid=…', note: 'The form sends itself. If SameSite does not stop it, the browser attaches your bank cookie, as it always does.', tone: 'bad' },
        { from: 'bank', label: 'Valid session: move 500', note: 'The bank sees a valid session cookie and a normal-looking form. It moves the money.', tone: 'bad' },
        { from: 'bank', to: 'browser', label: '200 OK', note: 'evil.example cannot read this answer. It does not need to: the money has already moved.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'CORS does not stop CSRF',
      body: 'A common mix-up: "CORS will block it". [[CORS]] only decides whether evil.example may **read** the bank\'s answer. A plain form is sent without asking anyone first. The browser sends the request, the bank acts on it, and only reading the answer is blocked.',
    },
    {
      kind: 'text',
      heading: 'Defence 1: SameSite cookies',
      body: 'The SameSite setting of a cookie says what happens when **another** site starts the request:\n\n- `SameSite=Lax`: the cookie is not sent with a POST form. It is still sent when somebody follows a normal link.\n- `SameSite=Strict`: the cookie is not sent at all, not even with a link.\n\nAlways set it yourself. Chrome and Edge treat a cookie without SameSite as Lax, but other browsers may not. And for the first two minutes, Chrome still sends such a cookie with another site\'s POST form.\n\nTwo gaps remain. With Lax, a followed link is a GET that carries the cookie. And every sub-site of example.com counts as the same site. So a hacked forum.example.com can still attack bank.example.com.',
    },
    {
      kind: 'text',
      heading: 'Defence 2: a CSRF token',
      body: 'The server makes a long random [[CSRF token]] for each session and keeps it with the session. It puts the token in a hidden field in every form it sends you.\n\nWhen a changing request arrives, the server compares the token in the request with the one it kept. evil.example cannot read the bank\'s pages, so it cannot know the token. Its forged form arrives without the right token and is refused.\n\nA variant called double submit sends the token in a cookie as well as in the form, and checks that they match. Current guidance prefers a signed version, tied to the session.',
    },
    {
      kind: 'code',
      heading: 'What the bank\'s own form looks like',
      language: 'html',
      code: '<form action="/transfer" method="POST">\n  <!-- The server filled in this value. Only pages from the bank have it. -->\n  <input type="hidden" name="csrfToken" value="Jx7rQ2mV9kTq4wLs8bNe">\n  <input name="to">\n  <input name="amount">\n  <button>Send money</button>\n</form>',
      caption: 'Real tokens are longer, made by a secure random generator, and different for every session.',
    },
    {
      kind: 'text',
      heading: 'Defence 3: ask where the request came from',
      body: 'Modern browsers add headers that pages cannot change. The [[Origin header]] names the site that started the request. [[Sec-Fetch-Site]] says `same-origin`, `same-site`, `cross-site` or `none`.\n\nSo the server can refuse a changing request whose Origin is not its own, or whose Sec-Fetch-Site is `cross-site`. Some requests arrive without these headers, such as those from older browsers. Then the token still protects you.',
    },
    {
      kind: 'pipeline',
      heading: 'The server\'s checks for one request',
      intro: 'Follow the forged transfer through a server that checks properly.',
      stages: [
        { name: 'Read the method', detail: 'GET only reads, so it needs no check. The same goes for HEAD, which asks for the headers of a page without its body. Every POST that changes something goes on.', view: 'POST /transfer  → check it' },
        { name: 'Check the Origin', detail: 'The Origin header says evil.example. The bank only accepts its own address.', view: 'Origin: https://evil.example\nexpected: https://bank.example  ✘' },
        { name: 'Check the token', detail: 'Had the Origin been missing, the token would decide. The forged form has none, so it would fail here too.', view: 'session token: Jx7rQ2mV9kTq4wLs8bNe\nform token:    (missing)            ✘' },
        { name: 'Refuse', detail: 'The server answers 403 Forbidden and moves no money.', view: '403 Forbidden' },
      ],
    },
    {
      kind: 'trace',
      heading: 'When nothing equals nothing',
      intro: 'Comparing the two tokens sounds easy. But watch what happens when both are missing. This session was made before the site had tokens.',
      code: `const session = { userId: 7 };
const body = { to: "99", amount: "500" };
console.log(session.csrfToken);
console.log(body.csrfToken);
console.log(body.csrfToken === session.csrfToken);
console.log(typeof session.csrfToken === "string");`,
      steps: [
        { line: 1, say: 'The session holds no token.', vars: { session: '{ userId: 7 }' } },
        { line: 2, say: 'The forged form holds no token either.', vars: { session: '{ userId: 7 }', body: '{ to: "99", amount: "500" }' } },
        { line: 3, say: 'Reading a property that is not there gives undefined.', out: 'undefined' },
        { line: 4, say: 'The same here.', out: 'undefined' },
        { line: 5, say: 'The two are equal! A check that only compares them would let the forged transfer through.', out: 'true' },
        { line: 6, say: 'So first ask whether the session has a token at all. It has none, so the server refuses.', out: 'false' },
      ],
    },
    {
      kind: 'steps',
      heading: 'Habits that close the remaining gaps',
      steps: [
        { title: 'Never change anything with GET', detail: 'Any site can trigger a GET with a link or a picture tag, and Lax cookies still go along with a followed link. A GET such as /account/delete?confirm=yes is an open door. Use POST, with a token.' },
        { title: 'Ask again for big actions', detail: 'Before changing an email or password, or sending a large payment, ask for the password again. A forged request cannot type it.' },
        { title: 'Know when cookies are not involved', detail: 'If your app sends a token in the Authorization header from its own script, the browser never adds it by itself. That is not open to CSRF. But a token that page scripts can read is exposed to [[XSS]] instead.' },
      ],
    },
    {
      kind: 'summary',
      points: [
        'The browser sends cookies by itself, so another site can make it send a changing request that looks like yours.',
        'Mark session cookies SameSite=Lax or Strict yourself, but do not rely on that alone.',
        'For cookie-based sites, check a CSRF token on every changing request, and refuse requests whose Origin is another site.',
        'CORS only blocks reading the answer. The forged request is still sent and acted on.',
        'Never change anything with GET, and ask for the password again before big actions.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Deleting or changing things with GET, such as a "Delete" link to /notes/7/delete.', why: 'Any site can make your browser send a GET, with a link or a picture tag. Lax cookies go along with links.', fix: 'Change things only with POST (or PUT and DELETE), and check a CSRF token.' },
    { mistake: 'Comparing tokens with `body.csrfToken !== session.csrfToken` when the session may have no token.', why: 'If both are missing, undefined equals undefined, and the forged request passes.', fix: 'Refuse first when the session has no token. Then compare the two.' },
    { mistake: 'Thinking CORS settings protect your forms.', why: 'CORS only controls whether another page can read the answer. The request is still sent.', fix: 'Use SameSite cookies, CSRF tokens and an Origin check.' },
  ],
  realWorld: [
    'Web frameworks such as Django and Rails check a CSRF token on every form by default.',
    'In 2008, researchers found CSRF flaws at YouTube and at the bank ING Direct. A page on another site could act for the signed-in visitor.',
    'Banks ask for your password or a code again before a large transfer, even when you are signed in.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'three-questions',
      title: 'Warm-Up: Three Questions at the Counter',
      brief: 'Write the three questions a server asks about a request. In the next exercise you join them into one guard.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `return method === "GET" || method === "HEAD";`.',
        'Job 2: both must be true: `return origin !== undefined && origin !== ownOrigin;`.',
        'Job 3: `return typeof kept === "string" && sent === kept;`.',
      ],
      starterCode: `// 1. Does this request only read? Give back true for the
//    methods "GET" and "HEAD", and false for all others.
function onlyReads(method) {

}

// 2. Did another site start the request?
//    origin is the value of the Origin header, or undefined if it is missing.
//    Give back true only if it is there, and is not ownOrigin.
function fromAnotherSite(origin, ownOrigin) {

}

// 3. Does the token in the form fit the one the server kept?
//    Give back true only if kept is a string, and sent is the same.
function tokenFits(sent, kept) {

}

// Try it:
console.log(onlyReads("POST"));
console.log(fromAnotherSite("https://evil.example", "https://bank.example"));
console.log(tokenFits(undefined, undefined));
`,
      tests: [
        beCheck('t1', 'GET and HEAD only read, POST and DELETE do not', 'for (const m of ["GET", "HEAD"]) gave("onlyReads(" + show(m) + ")", onlyReads(m), true); for (const m of ["POST", "DELETE"]) gave("onlyReads(" + show(m) + ")", onlyReads(m), false);'),
        beCheck('t2', 'evil.example is another site, bank.example is not', 'const own = "https://bank.example"; gave("fromAnotherSite for evil.example", fromAnotherSite("https://evil.example", own), true); gave("fromAnotherSite for the bank itself", fromAnotherSite(own, own), false);'),
        beCheck('t3', 'A missing Origin header is no proof of another site', 'gave("fromAnotherSite with no Origin header", fromAnotherSite(undefined, "https://bank.example"), false);'),
        beCheck('t4', 'Only the same token fits', 'gave("tokenFits for two equal tokens", tokenFits("tok-123", "tok-123"), true); gave("tokenFits for a guessed token", tokenFits("guess", "tok-123"), false);'),
        beCheck('t5', 'When both tokens are missing, they do not fit', 'gave("tokenFits(undefined, undefined)", tokenFits(undefined, undefined), false);'),
      ],
      solution: `function onlyReads(method) {
  return method === "GET" || method === "HEAD";
}

function fromAnotherSite(origin, ownOrigin) {
  return origin !== undefined && origin !== ownOrigin;
}

function tokenFits(sent, kept) {
  return typeof kept === "string" && sent === kept;
}

console.log(onlyReads("POST"));
console.log(fromAnotherSite("https://evil.example", "https://bank.example"));
console.log(tokenFits(undefined, undefined));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'csrf-guard',
      title: 'Guard the Transfer Button',
      brief: 'Write `checkCsrf(request, session, ownOrigin)`. It lets reading requests through, and refuses changing requests from other sites or without the right token. Requests and sessions are plain objects in this model.',
      difficulty: 3,
      xp: 160,
      hints: [
        'Start with the method: `if (request.method === "GET" || request.method === "HEAD") return { ok: true };`.',
        'The Origin header may be missing. Only refuse when it is there and different: `origin !== undefined && origin !== ownOrigin`.',
        'Check `session.csrfToken` exists before comparing. Otherwise undefined === undefined lets a request with no token through.',
      ],
      starterCode: '// A small model of a server\'s CSRF check.\n// request: { method: "POST", headers: { origin: "https://bank.example" }, body: { csrfToken: "Jx7r..." } }\n//          (headers.origin may be missing)\n// session: what the server keeps for this visitor, such as { userId: 7, csrfToken: "Jx7r..." }\n// ownOrigin: this site\'s own address, such as "https://bank.example"\n//\n// Give back { ok: true } or { ok: false, status: 403, reason: "..." }.\n// 1. GET and HEAD only read, so give back { ok: true }.\n// 2. If headers.origin is there and is not ownOrigin, refuse.\n// 3. If the session has no csrfToken, refuse.\n// 4. If body.csrfToken is not the same as session.csrfToken, refuse.\n// 5. Otherwise give back { ok: true }.\nfunction checkCsrf(request, session, ownOrigin) {\n  // your code here\n  return { ok: true };\n}\n\nconst session = { userId: 7, csrfToken: "Jx7rQ2mV9kTq4wLs8bNe" };\nconsole.log(checkCsrf({ method: "POST", headers: { origin: "https://evil.example" }, body: {} }, session, "https://bank.example"));\n',
      tests: [
        guard('t1', 'A POST from the bank\'s own page, with the right token, is allowed', '{ method: "POST", headers: { origin: "https://bank.example" }, body: { csrfToken: "tok-123" } }', true),
        guard('t2', 'A GET is allowed without any token', '{ method: "GET", headers: { origin: "https://evil.example" }, body: {} }', true),
        guard('t3', 'A POST whose Origin is another site gets 403, even with the right token', '{ method: "POST", headers: { origin: "https://evil.example" }, body: { csrfToken: "tok-123" } }', false),
        guard('t4', 'A POST with no token gets 403', '{ method: "POST", headers: { origin: "https://bank.example" }, body: {} }', false),
        guard('t5', 'A POST with the wrong token gets 403', '{ method: "POST", headers: { origin: "https://bank.example" }, body: { csrfToken: "guess" } }', false),
        guard('t6', 'A session without a token refuses a POST without a token (undefined must not match undefined)', '{ method: "POST", headers: {}, body: {} }', false, '{ userId: 7 }'),
        guard('t7', 'A POST with no Origin header but the right token is allowed', '{ method: "POST", headers: {}, body: { csrfToken: "tok-123" } }', true),
      ],
      solution: 'function checkCsrf(request, session, ownOrigin) {\n  // 1. Reading requests change nothing.\n  if (request.method === "GET" || request.method === "HEAD") {\n    return { ok: true };\n  }\n  // 2. A request started by another site.\n  const origin = request.headers.origin;\n  if (origin !== undefined && origin !== ownOrigin) {\n    return { ok: false, status: 403, reason: "wrong origin" };\n  }\n  // 3. No token kept for this session: nothing to compare with.\n  if (typeof session.csrfToken !== "string" || session.csrfToken === "") {\n    return { ok: false, status: 403, reason: "no token in session" };\n  }\n  // 4. The token must match exactly.\n  if (request.body.csrfToken !== session.csrfToken) {\n    return { ok: false, status: 403, reason: "bad token" };\n  }\n  return { ok: true };\n}\n\nconst session = { userId: 7, csrfToken: "Jx7rQ2mV9kTq4wLs8bNe" };\nconsole.log(checkCsrf({ method: "POST", headers: { origin: "https://evil.example" }, body: {} }, session, "https://bank.example"));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'csrf-check',
      title: 'Forged or Real?',
      brief: 'Decide whether each request can be forged, and which defence stops it.',
      difficulty: 3,
      xp: 120,
      passThreshold: 0.8,
      hints: ['The browser attaches cookies by itself. Headers your own script adds, it does not.', 'CORS is about reading answers, not sending requests.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'A bank signs people in with a session cookie. Select ALL the defences that stop a hidden form on evil.example from moving money.',
          options: [
            { id: 'a', text: 'A CSRF token in every form, checked on the server' },
            { id: 'b', text: 'SameSite=Lax on the session cookie' },
            { id: 'c', text: 'Refusing POSTs whose Origin header is another site' },
            { id: 'd', text: 'Strict CORS settings', feedback: 'CORS only stops evil.example reading the answer. The forged request is still sent and acted on.' },
            { id: 'e', text: 'HttpOnly on the session cookie', feedback: 'HttpOnly hides the cookie from scripts. The browser still attaches it to the forged request.' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: 'SameSite stops the cookie going along, the token cannot be guessed, and the Origin check spots the other site. Use them together.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'A site deletes an account when this address is opened by a signed-in user. What is the problem?',
          code: 'GET /account/delete?confirm=yes',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: 'Any site can trigger a GET with a link or a picture tag, and Lax cookies go along with links.' },
            { id: 'b', text: 'Nothing, because confirm=yes proves the user meant it.', feedback: 'The attacker writes confirm=yes into their own link.' },
            { id: 'c', text: 'The address is too long.', feedback: 'Length is not the problem. A changing action must never be a GET.' },
          ],
          correct: ['a'],
          explanation: 'Changing actions belong in a POST with a CSRF token. GET should only ever read.',
        },
        {
          id: 'q3', type: 'choice', style: 'concept',
          prompt: 'Why can evil.example not simply copy the CSRF token from the bank\'s page?',
          options: [
            { id: 'a', text: 'The browser does not let one site\'s page read another site\'s answers, so the token stays hidden.' },
            { id: 'b', text: 'The token is sent in a cookie, which evil.example cannot see.', feedback: 'In the classic design the token is in the page itself. It is safe because evil.example cannot read the bank\'s pages.' },
            { id: 'c', text: 'It can, so tokens do not really help.', feedback: 'Reading another site\'s page is exactly what the browser blocks.' },
          ],
          correct: ['a'],
          explanation: 'The attacker can make your browser send requests, but cannot read the answers. That is why a secret inside the bank\'s own pages works.',
        },
        {
          id: 'q4', type: 'choice', style: 'code-reading',
          prompt: 'A session was created before tokens were added, so it has no csrfToken. A forged POST arrives with no token either. What does this check do?',
          code: 'if (request.body.csrfToken !== session.csrfToken) {\n  return { ok: false, status: 403 };\n}\nreturn { ok: true };',
          options: [
            { id: 'a', text: 'It lets the forged POST through, because undefined !== undefined is false.' },
            { id: 'b', text: 'It refuses the POST with 403.', feedback: 'Both sides are undefined, so they count as equal. The if does not run.' },
            { id: 'c', text: 'It stops with an error.', feedback: 'Comparing undefined with undefined is allowed. It simply gives false.' },
          ],
          correct: ['a'],
          explanation: 'Refuse first when the session has no token. Only then compare the two values.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'An app uses no cookies. Its own script sends `Authorization: Bearer …` with every request. Is it open to CSRF?',
          options: [
            { id: 'a', text: 'No: the browser never adds that header by itself. But the token is readable by page scripts, so XSS is the risk.' },
            { id: 'b', text: 'Yes: every request can be forged.', feedback: 'A forged form cannot add an Authorization header, and the browser will not add it.' },
            { id: 'c', text: 'No, so it needs no other protection at all.', feedback: 'A token that scripts can read can be stolen by XSS.' },
          ],
          correct: ['a'],
          explanation: 'CSRF needs something the browser attaches by itself, like a cookie. Each choice of where to keep a token has its own risk.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'Your site already uses SameSite=Lax and CSRF tokens. What extra step makes changing the account email even safer?',
          options: [
            { id: 'a', text: 'Ask for the current password again before the change' },
            { id: 'b', text: 'Make the change with a GET request', feedback: 'GET requests are the easiest to forge. Changes need POST.' },
            { id: 'c', text: 'Remove the token, since SameSite is enough', feedback: 'SameSite has gaps, such as sub-sites and older browsers. Keep the token.' },
          ],
          correct: ['a'],
          explanation: 'A forged request cannot type the password. Asking again protects the most important actions.',
        },
      ],
    },
  ],
  masteryRequires: ['csrf-guard', 'csrf-check'],
};

/* ================================================================== */
/* sec.input-validation                                                 */
/* ================================================================== */

const inputValidation: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Explain why an allow-list of good values is safer than a deny-list of bad ones.' },
    { id: 'o2', text: 'Canonicalise text before checking it: normalize, trim, lower-case, and decode only once.' },
    { id: 'o3', text: 'Set limits on sizes, lengths, counts and number ranges, and refuse input that breaks them early.' },
    { id: 'o4', text: 'Spot type confusion, such as a list where text was expected, or a __proto__ key in a body.' },
  ],
  newTerms: [
    { term: 'allow-list', plain: 'A list of exactly what is accepted, such as "3 to 20 letters, digits or _". Everything else is refused.', concept: 'allow-list' },
    { term: 'deny-list', plain: 'A list of things that are refused, such as "admin" or "<script>". Everything else gets through, including tricks nobody listed.', concept: 'allow-list' },
    { term: 'canonicalise', plain: 'To turn input into one standard form before checking it, so that one value cannot be written in several ways.', concept: 'allow-list' },
    { term: 'Unicode', plain: 'The list of every character computers know: letters of every alphabet, digits, symbols and emoji. Some characters look alike but are different.' },
    { term: 'normalize', plain: 'A string method that rewrites special forms of a character in one standard form. `text.normalize("NFKC")` turns the wide letter ａ into the plain a.', concept: 'normalisation' },
    { term: 'percent-encoding', plain: 'A way to write any character in an address as % and two hex digits. %2F is a slash, %2e is a dot.' },
    { term: 'regular expression', plain: 'A small pattern for text, written between slashes. `/^[a-z]+$/.test(s)` is true when s is made only of the letters a to z.' },
    { term: 'type confusion', plain: 'When a value arrives as a different type than the code expects, such as a list instead of text, and the code misbehaves.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A guest list beats a list of troublemakers',
      intro: 'Picture two parties. One has a guest list at the door. The other has a list of banned troublemakers. Which door would you rather guard?',
      pairs: [
        { icon: '📋', everyday: 'A guest list: only these names get in', idea: 'An [[allow-list]]: only input of a known, good shape is accepted' },
        { icon: '🚫', everyday: 'A list of banned troublemakers', idea: 'A [[deny-list]]: it misses anyone new, or in disguise' },
        { icon: '🎭', everyday: 'A troublemaker in a hat and false beard', idea: 'The same value written another way: ADMIN, ａｄｍｉｎ, %61dmin' },
        { icon: '🔄', everyday: 'Taking off the hat and beard before checking the list', idea: 'To [[canonicalise]]: one standard form first, then check' },
        { icon: '🎒', everyday: '"One small bag each"', idea: 'Size limits on everything that comes in' },
      ],
      limits: 'A disguise can fool a guard. Text cannot hide from a computer, but only if you undo every disguise before you check. And you check the shape of the input, not whether the person means well.',
    },
    {
      kind: 'text',
      heading: 'Allow, do not deny',
      body: 'You already check types and lengths at the edge of your server. Security adds one big rule: describe what is **allowed**, and refuse the rest.\n\nA [[deny-list]] says what is bad. It fails as soon as an attacker finds a form you did not list. A file-type check that refuses .exe still lets in .bat, .cmd, .js and many more.\n\nAn [[allow-list]] says what is good. "A username is 3 to 20 of a-z, 0-9 and _." "A file is a .pdf or a .png." Anything new or strange is refused by default.',
    },
    {
      kind: 'text',
      heading: 'One value, many spellings',
      body: 'Computers can write the same word in many ways:\n\n- Capitals and spaces: `Admin`, `ADMIN`, `admin `.\n- Special [[Unicode]] forms: `ａｄｍｉｎ` uses wide letters that look almost the same.\n- [[percent-encoding|Percent-encoding]] in addresses: `%61dmin` is admin once it is decoded, because %61 is a.\n\nSo [[canonicalise]] first: [[normalize]] the text, trim the spaces, and lower-case it. Then check the result against your allow-list, and use that same result afterwards.',
    },
    {
      kind: 'code',
      heading: 'One standard form for a username',
      language: 'js',
      code: 'function canonicalUsername(raw) {\n  return raw\n    .normalize("NFKC") // wide and special letters become plain ones\n    .trim()            // no spaces at either end\n    .toLowerCase();    // Admin and admin are the same name\n}',
      caption: 'Check and store the canonical form. Then Admin, ADMIN and ａｄｍｉｎ can never be three different accounts.',
    },
    {
      kind: 'trace',
      heading: 'A deny-list, before and after canonicalising',
      intro: 'Watch a disguised name slip past a deny-list, then get caught once it is in standard form.',
      code: 'const typed = "  ＡＤＭＩＮ ";\nconst step1 = typed.normalize("NFKC");\nconst step2 = step1.trim();\nconst step3 = step2.toLowerCase();\nconsole.log(step3);\nconsole.log(["admin", "root"].includes(typed));\nconsole.log(["admin", "root"].includes(step3));',
      steps: [
        { line: 1, say: 'Someone types a name in wide capital letters, with spaces around it.', vars: { typed: '"  ＡＤＭＩＮ "' } },
        { line: 2, say: 'normalize("NFKC") rewrites each wide letter as the plain letter.', vars: { typed: '"  ＡＤＭＩＮ "', step1: '"  ADMIN "' } },
        { line: 3, say: 'trim takes away the spaces at both ends.', vars: { typed: '"  ＡＤＭＩＮ "', step1: '"  ADMIN "', step2: '"ADMIN"' } },
        { line: 4, say: 'toLowerCase gives the one standard form.', vars: { typed: '"  ＡＤＭＩＮ "', step1: '"  ADMIN "', step2: '"ADMIN"', step3: '"admin"' } },
        { line: 5, say: 'Print the canonical name.', vars: { typed: '"  ＡＤＭＩＮ "', step3: '"admin"' }, out: 'admin' },
        { line: 6, say: 'Check the raw text against the deny-list. It is not exactly "admin", so it slips past.', vars: { typed: '"  ＡＤＭＩＮ "', step3: '"admin"' }, out: 'false' },
        { line: 7, say: 'Check the canonical form instead. Now the disguise is gone, and the name is caught.', vars: { typed: '"  ＡＤＭＩＮ "', step3: '"admin"' }, out: 'true' },
      ],
    },
    {
      kind: 'text',
      heading: 'Normalizing is not everything',
      body: 'NFKC only rewrites special forms of the **same** letter. Some letters from other alphabets look identical but are different characters. The Cyrillic а in "аdmin" survives normalizing.\n\nThat is why the allow-list still matters. A pattern that accepts only a-z refuses the Cyrillic а, whatever it looks like.',
    },
    {
      kind: 'steps',
      heading: 'Reading the pattern /^[a-z0-9_]{3,20}$/',
      steps: [
        { title: '/ … /', detail: 'The slashes start and end a [[regular expression]]. `pattern.test(text)` gives true or false.' },
        { title: '^ and $', detail: 'The start and the end of the text. Without them, "ok" anywhere inside a long text would be enough.' },
        { title: '[a-z0-9_]', detail: 'One character from this set: a lower-case letter, a digit or an underscore. Nothing else.' },
        { title: '{3,20}', detail: 'Between 3 and 20 of those characters. Together: the whole text is 3 to 20 allowed characters.' },
      ],
    },
    {
      kind: 'code',
      heading: 'Two patterns at work',
      language: 'js',
      code: `const username = /^[a-z0-9_]{3,20}$/;
console.log(username.test("ada_99"));         // true
console.log(username.test("ab"));             // false: too short
console.log(username.test("ada lovelace"));   // false: a space is not in the set

const picture = /^[a-z]+\\.(png|jpg)$/;
console.log(picture.test("cat.png"));         // true
console.log(picture.test("cat.exe"));         // false
console.log(picture.test("../cat.png"));      // false: it starts with dots`,
      caption: 'Three new signs in the second pattern. `+` means one or more. A dot alone stands for any character, so `\\.` means a real dot. `(png|jpg)` means either png or jpg.',
    },
    {
      kind: 'text',
      heading: 'Decode once, then check',
      body: 'Addresses arrive [[percent-encoding|percent-encoded]]. Express decodes the query string once for you, so `%2e` arrives as a dot.\n\nNever decode a second time after your checks. An attacker can encode twice: `%252e` becomes `%2e` after the first decoding, which passes a check for dots. A second decoding then turns it into a dot, after the check has already said yes.\n\nThe rule: get the value into its final form first. Check that form. Then use exactly what you checked.',
    },
    {
      kind: 'trace',
      heading: 'Decoded twice',
      intro: '`decodeURIComponent` turns percent codes back into characters. In a path, `../` means "one folder up", so a server that reads files must refuse it. %25 is the code for the % sign itself.',
      code: `const sent = "%252e%252e%252f";
const once = decodeURIComponent(sent);
console.log(once);
console.log(once.includes("../"));
const twice = decodeURIComponent(once);
console.log(twice);
console.log(twice.includes("../"));`,
      steps: [
        { line: 1, say: 'Somebody encoded the text ../ twice before sending it.', vars: { sent: '"%252e%252e%252f"' } },
        { line: 2, say: 'Express decodes once. Each %25 becomes a %.', vars: { sent: '"%252e%252e%252f"', once: '"%2e%2e%2f"' } },
        { line: 3, say: 'The text still looks odd, but harmless.', vars: { once: '"%2e%2e%2f"' }, out: '%2e%2e%2f' },
        { line: 4, say: 'The check looks for ../ and finds nothing. It lets the text through.', vars: { once: '"%2e%2e%2f"' }, out: 'false' },
        { line: 5, say: 'Now careless code decodes again, after the check.', vars: { once: '"%2e%2e%2f"', twice: '"../"' } },
        { line: 6, say: 'The dangerous text has appeared.', vars: { twice: '"../"' }, out: '../' },
        { line: 7, say: 'A check at this point would have caught it. The repair is simple: never decode again, and check the value that you use.', vars: { twice: '"../"' }, out: 'true' },
      ],
    },
    {
      kind: 'steps',
      heading: 'Limits on everything',
      steps: [
        { title: 'The whole body', detail: '`express.json()` refuses bodies over 100 KB unless you change its limit. Keep the limit as small as your app allows. Too big gets 413.' },
        { title: 'Each string', detail: 'A name of at most 50 characters, a comment of at most 5000. Check the length before slow work such as normalizing.' },
        { title: 'Each list', detail: 'At most 20 tags, not 200 000. Long lists make every loop over them slow.' },
        { title: 'Nesting', detail: 'Objects inside objects inside objects, thousands deep, can make code that walks them run out of stack. Accept only the shape you expect.' },
        { title: 'Numbers', detail: 'A quantity from 1 to 10, a page from 1 to 1000. Also refuse NaN, Infinity and numbers with a fraction where you need whole ones.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Watch the types',
      body: '[[type confusion|Type confusion]] is a quiet kind of bad input:\n\n- `{"age": "12"}` sends text where you wanted a number. `"12" + 1` is "121".\n- `?id=1&id=2` makes `req.query.id` a list, not text. A list has a length too, so a length check may pass.\n- In Express 4, `?user[role]=admin` even becomes an object: `{ role: "admin" }`.\n- A JSON body can hold a key called `__proto__` or `constructor`. A careless merge function can copy it into a hidden object that **every** object in your program shares. Suddenly every object has `isAdmin: true`.\n\nThe fix is the same each time. Check `typeof` for every field, build a new object from the fields you expect, and refuse keys such as `__proto__`.',
    },
    {
      kind: 'code',
      heading: 'A __proto__ key survives JSON.parse',
      language: 'js',
      code: 'const body = JSON.parse(\'{"title": "Hi", "__proto__": {"isAdmin": true}}\');\nconsole.log(Object.keys(body)); // [ "title", "__proto__" ]\n\n// Safe: copy only the fields you expect, by name, after checking their types.\nconst clean = { title: body.title };',
      caption: 'JSON.parse keeps __proto__ as an ordinary key. The danger starts when code copies keys it did not expect into other objects.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Check the final form, then use exactly that',
      body: 'Most bypasses come from changing a value after it was checked: lower-casing it, decoding it again, or trimming it. Canonicalise first, check second, and pass on the very value you checked.',
    },
    {
      kind: 'text',
      heading: 'Validation is one layer',
      body: 'Good validation stops a lot of junk early. But some fields must allow almost anything, such as a comment or the surname O\'Brien. So validation never replaces the other defences:\n\n- Put values into queries with placeholders.\n- Show text on pages as plain text, so it can never run as code.\n- Check, on every request, that this user may do this action.',
    },
    {
      kind: 'summary',
      points: [
        'Describe what is allowed and refuse the rest. Deny-lists miss every trick nobody listed.',
        'Canonicalise first: normalize("NFKC"), trim and lower-case. Check that form, then use exactly what you checked.',
        'Decode only once. Never decode again after a check.',
        'Set limits on body size, string length, list length, nesting and number ranges, and refuse early.',
        'Check every field\'s type, build a new object from expected fields only, and keep your other defences in place.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Refusing a list of bad values, such as `["admin", "root"].includes(name)`, on the raw text.', why: 'Admin, ADMIN and ａｄｍｉｎ are not on the list, so they all get through.', fix: 'Canonicalise first, then check an allow-list pattern, then the reserved names.' },
    { mistake: 'Checking a value, then changing it: lower-casing, trimming or decoding it afterwards.', why: 'The value you use is no longer the value you checked.', fix: 'Put the value into its final form first. Check that form, and use exactly it.' },
    { mistake: 'Assuming `req.query.tag` is always text.', why: 'A repeated key makes it a list, and a length check on a list passes for the wrong reason.', fix: 'Check `typeof tag === "string"` before any other check.' },
  ],
  realWorld: [
    'Many big sites allow only letters, digits and hyphens in usernames, so look-alike names cannot be registered.',
    'Many servers lower-case and trim email addresses before saving them, so one person cannot sign up twice.',
    'Express and most other servers have a body size limit, and good apps make it smaller than the default.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'plain-checks',
      title: 'Warm-Up: Standard Form, List, Limit',
      brief: 'Three short jobs: put text into one standard form, check it against an allow-list, and limit a number.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `return text.trim().toLowerCase();`.',
        'Job 2: `return COLOURS.includes(standardForm(text));`.',
        'Job 3: `return Number.isInteger(n) && n >= 1 && n <= 10;`.',
      ],
      starterCode: `const COLOURS = ["red", "green", "blue"];   // the allow-list

// 1. Give back the text without spaces at its ends, in small letters.
function standardForm(text) {

}

// 2. Is this colour allowed? Put it into its standard form first,
//    then ask the allow-list. Give back true or false.
function isAllowedColour(text) {

}

// 3. Is n a whole number from 1 to 10? Give back true or false.
function isQuantity(n) {

}

// Try it:
console.log(standardForm("  GREEN "));
console.log(isAllowedColour("  GREEN "), isAllowedColour("pink"));
console.log(isQuantity(3), isQuantity(2.5));
`,
      tests: [
        beCheck('t1', 'standardForm removes the outer spaces and the capitals', 'gave("standardForm(\\"  GREEN \\")", standardForm("  GREEN "), "green");'),
        beCheck('t2', 'Red is allowed, however it is written', 'for (const c of ["red", "Red", " RED "]) gave("isAllowedColour(" + show(c) + ")", isAllowedColour(c), true);'),
        beCheck('t3', 'A colour that is not on the list is refused', 'for (const c of ["pink", "", "redd"]) gave("isAllowedColour(" + show(c) + ")", isAllowedColour(c), false);'),
        beCheck('t4', '1 and 10 are allowed quantities', 'for (const n of [1, 10]) gave("isQuantity(" + n + ")", isQuantity(n), true);'),
        beCheck('t5', '0, 11, 2.5, NaN and the text "3" are refused', 'for (const n of [0, 11, 2.5, NaN, "3"]) gave("isQuantity(" + show(n) + ")", isQuantity(n), false);'),
      ],
      solution: `const COLOURS = ["red", "green", "blue"];   // the allow-list

function standardForm(text) {
  return text.trim().toLowerCase();
}

function isAllowedColour(text) {
  return COLOURS.includes(standardForm(text));
}

function isQuantity(n) {
  return Number.isInteger(n) && n >= 1 && n <= 10;
}

console.log(standardForm("  GREEN "));
console.log(isAllowedColour("  GREEN "), isAllowedColour("pink"));
console.log(isQuantity(3), isQuantity(2.5));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'username-lab',
      title: 'One Name, One Spelling',
      brief: 'Write `canonicalUsername` and `validateUsername`. Replace the deny-list on raw text with canonicalising and an allow-list.',
      difficulty: 3,
      xp: 160,
      hints: [
        'canonicalUsername is one line: `return raw.normalize("NFKC").trim().toLowerCase();`.',
        'In validateUsername, check `typeof raw !== "string" || raw.length > 100` first, before any other work.',
        'Then `const name = canonicalUsername(raw);` and `if (!/^[a-z0-9_]{3,20}$/.test(name)) ...`.',
        'Check the reserved names on `name`, not on `raw`, and give back `{ ok: true, value: name }` at the end.',
      ],
      starterCode: '// 1. canonicalUsername(raw): one standard form for a username.\n//    normalize("NFKC"), then trim the spaces at both ends, then lower-case.\n// 2. validateUsername(raw): give back { ok: true, value } or { ok: false, error }.\n//    a. raw must be a string of at most 100 characters. Refuse giant input first.\n//    b. Canonicalise it.\n//    c. It must match /^[a-z0-9_]{3,20}$/ (3 to 20 of a-z, 0-9 and _).\n//    d. It must not be one of the reserved names.\n//    e. value is the canonical name.\nconst RESERVED = ["admin", "root", "support"];\n\nfunction canonicalUsername(raw) {\n  // your code here\n  return raw;\n}\n\nfunction validateUsername(raw) {\n  // This only checks a deny-list, on the raw text. Replace it.\n  if (RESERVED.includes(raw)) {\n    return { ok: false, error: "is reserved" };\n  }\n  return { ok: true, value: raw };\n}\n\nconsole.log(validateUsername("  Ada_Lovelace "));\nconsole.log(validateUsername("ＡＤＭＩＮ"));\n',
      tests: [
        beCheck('t1', 'canonicalUsername turns "  ＡＤＡ " into "ada"', 'gave("canonicalUsername(\\"  ＡＤＡ \\")", canonicalUsername("  ＡＤＡ "), "ada");'),
        beCheck('t2', 'A good name is accepted in its canonical form', 'const r = validateUsername("  Ada_Lovelace "); must(r !== undefined, "validateUsername gave back undefined. Is there a return?"); must(r.ok === true, "The name was refused: " + show(r)); same("The value", r.value, "ada_lovelace");'),
        refuses('t3', 'Admin, ADMIN with a space, and wide ａｄｍｉｎ are all refused as reserved', '["Admin", "ADMIN ", "ａｄｍｉｎ", "Root"]'),
        refuses('t4', 'Spaces inside the name and other symbols are refused', '["ada lovelace", "ada!"]'),
        refuses('t5', 'A look-alike letter from another alphabet is refused by the allow-list', '["\\u0430dmin"]'),
        beCheck('t6', '3 to 20 characters: "ab" and 21 letters fail, 20 letters pass', 'const ok = (n) => validateUsername("a".repeat(n)).ok; gave("For a name of 2 letters, ok", ok(2), false); gave("For a name of 21 letters, ok", ok(21), false); gave("For a name of 20 letters, ok", ok(20), true);'),
        refuses('t7', 'A list, a number or null is refused without crashing', '[["ada"], 42, null]'),
        beCheck('t8', 'Giant input is refused', 'gave("For a name of 100000 letters, ok", validateUsername("a".repeat(100000)).ok, false);'),
      ],
      solution: 'const RESERVED = ["admin", "root", "support"];\n\nfunction canonicalUsername(raw) {\n  return raw.normalize("NFKC").trim().toLowerCase();\n}\n\nfunction validateUsername(raw) {\n  if (typeof raw !== "string" || raw.length > 100) {\n    return { ok: false, error: "must be text of at most 100 characters" };\n  }\n  const name = canonicalUsername(raw);\n  if (!/^[a-z0-9_]{3,20}$/.test(name)) {\n    return { ok: false, error: "use 3 to 20 letters, digits or _" };\n  }\n  if (RESERVED.includes(name)) {\n    return { ok: false, error: "is reserved" };\n  }\n  return { ok: true, value: name };\n}\n\nconsole.log(validateUsername("  Ada_Lovelace "));\nconsole.log(validateUsername("ＡＤＭＩＮ"));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'debug',
      id: 'double-decode',
      title: 'The Second Decoding',
      brief: 'A download route checks for ../ and still hands out a secret file. Read the evidence, then fix `download` so it checks the final value with an allow-list.',
      difficulty: 3,
      xp: 150,
      hints: [
        'Look at what the route received: %2e%2e%2f has no ../ in it, until the route decodes it again.',
        'Express already decoded the name once. Remove the second decodeURIComponent.',
        'Replace the deny-list with an allow-list: `/^[a-z0-9_-]{1,50}\\.(pdf|txt)$/.test(name)`. Check `typeof name === "string"` first.',
      ],
      ticket: {
        title: 'FILES-77: secret.txt was downloaded through the files page',
        reporter: 'Operations',
        severity: 'critical',
        body: 'The files page should only hand out files from /srv/files. Last night someone downloaded /srv/secret.txt through it. The route refuses any name with ../ in it, so we do not see how this happened.',
      },
      evidence: [
        { label: 'Access log', content: 'GET /files?name=report.pdf  ->  200\nGET /files?name=..%2Fsecret.txt  ->  400\nGET /files?name=%252e%252e%252fsecret.txt  ->  200 (412 bytes)' },
        { label: 'What the route received for the last request', content: 'req.query.name = "%2e%2e%2fsecret.txt"\n(Express had already decoded %25 into %)' },
        { label: 'Note from the team', content: 'Our server runs on Linux. Some of our older servers run Windows, where \\ also separates folders.' },
      ],
      buggyCode: '// A small model of a download route: GET /files?name=report.pdf\n// name: req.query.name. Express has ALREADY decoded the address once.\n// Gives back the status, and the path the server would read.\nfunction download(name) {\n  if (typeof name !== "string" || name.includes("../")) {\n    return { status: 400 };\n  }\n  const real = decodeURIComponent(name); // decode again, "to be safe"\n  return { status: 200, path: "/srv/files/" + real };\n}\n',
      tests: [
        beCheck('t1', 'report.pdf gives 200 and the path /srv/files/report.pdf', 'const r = download("report.pdf"); same("The status", r.status, 200); same("The path", r.path, "/srv/files/report.pdf");'),
        answers('t2', 'A name with digits, _ and - is fine: notes_2024-01.txt', '"notes_2024-01.txt"', 200),
        answers('t3', 'The twice-encoded %2e%2e%2fsecret.txt gets 400', '"%2e%2e%2fsecret.txt"', 400),
        answers('t4', 'A plain ../secret.txt still gets 400', '"../secret.txt"', 400),
        answers('t5', 'A Windows-style ..\\secret.txt gets 400', '"..\\\\secret.txt"', 400),
        answers('t6', 'A list instead of text gets 400', '["report.pdf"]', 400),
        answers('t7', 'Encoded letters are never decoded again: %72eport.pdf gets 400', '"%72eport.pdf"', 400),
      ],
      rootCause: 'The route checked the name, then decoded it a second time. The attacker encoded the dots and slash twice. Express decoded once, giving %2e%2e%2f, which has no ../ in it, so the check passed. The second decoding then turned it into ../ after the check.\n\nThe fix removes the second decoding and swaps the deny-list for an allow-list. Only names made of a-z, digits, _ and -, ending in .pdf or .txt, are accepted. No dots-and-slashes trick, in any encoding, matches that.',
      solution: '// A small model of a download route: GET /files?name=report.pdf\n// name: req.query.name. Express has ALREADY decoded the address once.\nconst SAFE_NAME = /^[a-z0-9_-]{1,50}\\.(pdf|txt)$/;\n\nfunction download(name) {\n  // Check the final value against an allow-list, and never decode it again.\n  if (typeof name !== "string" || !SAFE_NAME.test(name)) {\n    return { status: 400 };\n  }\n  return { status: 200, path: "/srv/files/" + name };\n}\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'input-check',
      title: 'Undo the Disguise',
      brief: 'Decide how each piece of input should be canonicalised, limited and checked.',
      difficulty: 2,
      xp: 120,
      passThreshold: 0.8,
      hints: ['Canonicalise first, then check, then use what you checked.', 'A key repeated in the query string arrives as a list.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'An upload check refuses files ending in .exe, .bat and .sh. What is the problem?',
          options: [
            { id: 'a', text: 'It is a deny-list. Endings such as .cmd, .js or .ps1 get through. Allow only the endings you need, such as .pdf and .png.' },
            { id: 'b', text: 'Nothing: those are the dangerous endings.', feedback: 'There are many more, and new ones appear. A deny-list cannot keep up.' },
            { id: 'c', text: 'It should also refuse .txt.', feedback: 'Adding to a deny-list only moves the problem. List what is allowed instead.' },
          ],
          correct: ['a'],
          explanation: 'An allow-list refuses anything new or strange by default. A deny-list lets through everything nobody thought of.',
        },
        {
          id: 'q2', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'console.log("ＢＯＢ ".normalize("NFKC").trim().toLowerCase());',
          accept: ['bob'],
          explanation: 'NFKC turns the wide letters into plain BOB. trim removes the space, and toLowerCase gives bob.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading',
          prompt: 'Someone sends `?tag=a&tag=b`, so `req.query.tag` is `["a", "b"]`. What happens here?',
          code: 'const tag = req.query.tag;\nif (tag.length > 30) {\n  return res.status(400).json({ error: "tag is too long" });\n}\nconst clean = tag.toLowerCase();',
          options: [
            { id: 'a', text: 'The length check passes, because the list has length 2. Then tag.toLowerCase is not a function, and the route crashes.' },
            { id: 'b', text: 'The check refuses it with 400.', feedback: 'A list has a length too: here it is 2, which is not over 30.' },
            { id: 'c', text: 'Express joins the two values into "a,b".', feedback: 'It gives you a list. Your code must check the type itself.' },
          ],
          correct: ['a'],
          explanation: 'Check `typeof tag === "string"` before any other check. Type confusion makes other checks pass for the wrong reason.',
        },
        {
          id: 'q4', type: 'choice', style: 'code-reading',
          prompt: 'This sign-up code checks the reserved names, then saves the name. Someone signs up as Admin. What happens?',
          code: 'if (["admin", "root"].includes(name)) {\n  return res.status(400).json({ error: "is reserved" });\n}\nsaveUser(name.trim().toLowerCase());',
          options: [
            { id: 'a', text: 'Admin passes the check, then is saved as admin: a second account that looks like the real one.' },
            { id: 'b', text: 'The check refuses Admin.', feedback: 'The list holds "admin". "Admin" with a capital A is a different string.' },
            { id: 'c', text: 'saveUser refuses it.', feedback: 'saveUser only gets the changed value. Nothing checks it again.' },
          ],
          correct: ['a'],
          explanation: 'The value was changed after the check. Canonicalise first, check that form, then save exactly it.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'A body arrives as `{"name": "Ada", "__proto__": {"isAdmin": true}}`. A helper merges every key of the body into the user\'s settings, nested objects too. What is the risk?',
          options: [
            { id: 'a', text: 'The merge can write isAdmin into a hidden object that every object shares, so every object seems to have isAdmin: true.' },
            { id: 'b', text: 'None: JSON.parse removes __proto__ keys.', feedback: 'JSON.parse keeps __proto__ as an ordinary key. The careless merge is what does the damage.' },
            { id: 'c', text: 'Only the name is wrong.', feedback: 'The name is fine. The odd key is the attack.' },
          ],
          correct: ['a'],
          explanation: 'Build a new object from the fields you expect, by name, and refuse keys such as __proto__ and constructor.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept',
          prompt: 'Comments are checked: text, at most 5000 characters. Can the server now glue them into the text of a query?',
          options: [
            { id: 'a', text: 'No. A valid comment can still hold quotes. Validation is one layer; placeholders are still needed.' },
            { id: 'b', text: 'Yes: checked input is safe everywhere.', feedback: 'A comment must allow quotes, so it can still change a glued query.' },
            { id: 'c', text: 'Yes, if the limit is lowered to 100.', feedback: 'A short comment can still hold a quote and an OR.' },
          ],
          correct: ['a'],
          explanation: 'Validation stops junk early. Placeholders, plain-text output and permission checks still do their own jobs.',
        },
      ],
    },
  ],
  masteryRequires: ['username-lab', 'input-check'],
};

/* ================================================================== */
/* sec.file-upload-security                                             */
/* ================================================================== */

const fileUploadSecurity: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'List what can go wrong when a server keeps files from strangers, and which control stops each threat.' },
    { id: 'o2', text: 'Check a file\'s real type from its magic bytes, against an allow-list.' },
    { id: 'o3', text: 'Refuse file names that try path traversal, and store files under names your code makes.' },
    { id: 'o4', text: 'Explain where uploaded files should be kept, and which headers to send when serving them.' },
  ],
  newTerms: [
    { term: 'header', plain: 'A "Name: value" line at the top of a request, a response or a multipart part, such as Content-Type: image/png.', concept: 'headers' },
    { term: 'Content-Type', plain: 'The header that says what kind of data follows, such as image/png. The sender writes it, so it can lie.' },
    { term: 'magic bytes', plain: 'The first few bytes of a file, which most formats fix. Every PNG picture starts with the same 8 bytes.', concept: 'path-traversal' },
    { term: 'hexadecimal', plain: 'A way of writing numbers with 16 digits: 0 to 9, then A to F. Bytes are usually shown this way: FF is 255. In JavaScript, write 0xff.' },
    { term: 'allow-list', plain: 'A short list of the only values you accept. Anything that is not on it is refused.', concept: 'allow-list' },
    { term: 'regular expression', plain: 'A small pattern for text, written between slashes. `pattern.test(text)` gives back true when the text fits it.' },
    { term: 'path traversal', plain: 'Using ../ in a file name to climb out of the folder a server meant to use, and read or write files elsewhere.', concept: 'path-traversal' },
    { term: 'HTML', plain: 'The language web pages are written in. An HTML file can carry scripts that run when a browser opens it.', concept: 'html-css' },
    { term: 'XSS', plain: 'Cross-site scripting: an attacker gets their own script to run inside your site\'s pages, with your site\'s powers.', concept: 'xss' },
    { term: 'web root', plain: 'The folder a web server shows to the world. Anyone can open any file in it by its address.' },
    { term: 'object storage', plain: 'A service that keeps files by name, such as Amazon S3. Your server saves and fetches files over the network, and they never run on your server.', concept: 'object-storage' },
    { term: 'Content-Disposition', plain: 'A response header. `attachment` tells the browser to download the file, instead of opening it as a page.' },
    { term: 'nosniff', plain: 'The header X-Content-Type-Options: nosniff. It tells the browser to trust the Content-Type, and never guess the type from the bytes.', concept: 'security-headers' },
    { term: 'zip bomb', plain: 'A small compressed file that unpacks to an enormous size, filling memory or disk.' },
    { term: 're-encode', plain: 'To open a picture and save a fresh copy of it. The copy keeps the pixels and drops anything else hidden in the file.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Uploads are like a museum\'s loading dock',
      intro: 'A museum takes in crates from strangers. A careless one hangs whatever arrives in the main hall. A careful one follows the same steps for every crate.',
      pairs: [
        { icon: '📦', everyday: 'The label on the crate says "Statue"', idea: 'The file name and [[Content-Type]]: claims written by the sender' },
        { icon: '🔍', everyday: 'Open the crate and look inside', idea: 'Check the [[magic bytes]] against an [[allow-list]]' },
        { icon: '⚖️', everyday: 'Weigh it at the door', idea: 'Size limits, checked while the file arrives' },
        { icon: '🏷️', everyday: 'Stick on the museum\'s own catalogue number', idea: 'Save it under a random name your code makes' },
        { icon: '🔒', everyday: 'Keep new arrivals in a locked store, not in the main hall', idea: 'Store files outside the [[web root]], or on a separate site' },
      ],
      limits: 'Opening a crate shows everything inside. A file\'s first bytes only show what format it claims to be. A real picture can still hide something, which is why pictures are often re-encoded too.',
    },
    {
      kind: 'text',
      heading: 'What can go wrong',
      body: 'In the uploads lesson you set limits, streamed files to private storage and gave them new names. Now look at the attacks those steps stop, and a few they do not.\n\n- **Files that run.** An [[HTML]] page or an SVG picture can hold scripts. Serve it from your own site, and the script runs as your site: stored [[XSS]].\n- **[[path traversal|Path traversal]].** A name such as `../../etc/passwd` climbs out of your folder.\n- **Huge files.** One giant upload, or a [[zip bomb]], can fill memory or disk and stop the server.\n- **Lies about the type.** The name says .png and the Content-Type says image/png. The bytes can still be anything.\n- **Malware.** A file can be safe for your server, but harmful to the next person who downloads it.',
    },
    {
      kind: 'text',
      heading: 'Look inside: magic bytes',
      body: 'Most file formats start with fixed bytes, the [[magic bytes]]. Reading them tells you what the file claims to be, whatever its name says.\n\nBytes are usually written in [[hexadecimal]]: two characters per byte, from 00 to FF. In JavaScript, write them as `0x89` or `0xff`.',
    },
    {
      kind: 'code',
      heading: 'One number, two ways to write it',
      language: 'js',
      code: `console.log(0x0a);           // 10
console.log(0x50);           // 80
console.log(0xff);           // 255
console.log(0x50 === 80);    // true`,
      caption: '`0x` in front says: this number is in hexadecimal. A letter stands for a digit above 9: a is 10, and f is 15. The first digit counts sixteens, so 0x50 is 5 × 16 = 80. You do not have to work this out yourself. Just copy the bytes from the table below.',
    },
    {
      kind: 'code',
      heading: 'The first bytes of some common formats',
      language: 'text',
      code: 'PNG   89 50 4E 47 0D 0A 1A 0A   (the second to fourth bytes spell PNG)\nJPEG  FF D8 FF\nPDF   25 50 44 46 2D            (the text %PDF-)\nGIF   47 49 46 38               (the text GIF8)\nZIP   50 4B 03 04               (PK, which is also how .docx starts)\nHTML  no magic bytes at all     (often < followed by letters)',
      caption: 'A file that starts with < is text, not a picture. Refuse it if you expected an image.',
    },
    {
      kind: 'trace',
      heading: 'Checking the first bytes',
      intro: 'A small model of sniffing a file\'s type. Each file is an array of byte values, the way a server sees it.',
      code: 'function startsWith(bytes, magic) {\n  for (let i = 0; i < magic.length; i++) {\n    if (bytes[i] !== magic[i]) return false;\n  }\n  return true;\n}\nconst JPEG = [0xff, 0xd8, 0xff];\nconst photo = [0xff, 0xd8, 0xff, 0xe0, 0x00];\nconst page = [0x3c, 0x68, 0x74, 0x6d]; // the text "<htm"\nconsole.log(startsWith(photo, JPEG));\nconsole.log(startsWith(page, JPEG));',
      steps: [
        { line: 7, say: 'The magic bytes of a JPEG photo: FF D8 FF.', vars: { JPEG: '[ 0xff, 0xd8, 0xff ]' } },
        { line: 8, say: 'An upload that really is a photo. It starts with the same three bytes.', vars: { JPEG: '[ 0xff, 0xd8, 0xff ]', photo: '[ 0xff, 0xd8, 0xff, 0xe0, 0x00 ]' } },
        { line: 9, say: 'An upload named cat.jpg. Its bytes are the text "<htm": it is a web page.', vars: { JPEG: '[ 0xff, 0xd8, 0xff ]', photo: '[ 0xff, 0xd8, 0xff, 0xe0, 0x00 ]', page: '[ 0x3c, 0x68, 0x74, 0x6d ]' } },
        { line: 10, say: 'Compare the photo byte by byte. All three match, so the loop ends and true comes back.', out: 'true' },
        { line: 3, say: 'Now the page. Its first byte is 0x3c, the < sign, not 0xff.', vars: { i: '0' } },
        { line: 11, say: 'The first byte already differs, so false comes back. The name said .jpg, but the bytes do not.', out: 'false' },
      ],
    },
    {
      kind: 'text',
      heading: 'Bytes are a check, not a proof',
      body: 'Magic bytes catch the common lie: a web page or a program renamed to look like a picture. But a file can start like a real PNG and carry extra data after it.\n\nFor pictures, the strongest step is to [[re-encode]] them. Open the picture with an image library, and save a fresh copy at a size you choose. Only the pixels survive. Keep the copy and delete the upload.\n\nWhere files are shared with other people, also scan them with antivirus software.',
    },
    {
      kind: 'text',
      heading: 'Never trust the name',
      body: 'The file name comes from the sender. A name such as `../../etc/passwd` tries [[path traversal]]: each `../` climbs one folder up, out of your upload folder. On Windows, a backslash `\\` separates folders too.\n\nSo do not build a path from the name at all. Save each file under a random id your code makes, with an ending from your own allow-list. Keep the original name only to show it back to the user, after refusing names that hold slashes or `..`.',
    },
    {
      kind: 'code',
      heading: 'Only ordinary characters in a name',
      language: 'js',
      code: `const ordinary = /^[A-Za-z0-9._ -]+$/;

console.log(ordinary.test("Holiday photo_2.png"));   // true
console.log(ordinary.test("<img>.png"));             // false
console.log(ordinary.test("photos/me.png"));         // false
console.log(ordinary.test("..png"));                 // true: dots are allowed

const windowsName = "photos\\\\me.png";
console.log(windowsName);                            // photos\\me.png
console.log(windowsName.includes("\\\\"));             // true`,
      caption: 'The line between the slashes is a [[regular expression]]. `^` is the start and `$` is the end of the text. Between `[` and `]` stand all the characters you allow, and `+` means one or more of them. Two dots pass, so look for ".." separately. In a string, a backslash is written twice: `"\\\\"` is one backslash.',
    },
    {
      kind: 'text',
      heading: 'Keep files away from your site',
      body: 'Store uploads outside the [[web root]], so no address leads straight to them. Better still, use [[object storage]], and serve the files from a separate site, such as usercontent.example. Then a page that slips through runs on that site, far from your main site and its signed-in visitors.\n\nWhen your server hands a file back, it sends [[header|headers]] that keep the browser careful:\n\n- the Content-Type of the real, checked type;\n- [[Content-Disposition]]: `attachment`, so the browser downloads it instead of opening it;\n- X-Content-Type-Options: [[nosniff]], so the browser never guesses a different type from the bytes.',
    },
    {
      kind: 'code',
      heading: 'Serving an uploaded file back',
      language: 'http',
      code: 'HTTP/1.1 200 OK\nContent-Type: application/pdf\nContent-Disposition: attachment; filename="invoice.pdf"\nX-Content-Type-Options: nosniff\n\n(the bytes of the checked PDF)',
      caption: 'The filename here is only for the download box. On your disk, the file has a random name.',
    },
    {
      kind: 'pipeline',
      heading: 'A careful upload, stage by stage',
      intro: 'Follow one profile picture through every control.',
      stages: [
        { name: 'Size limit', detail: 'Multer counts bytes as they arrive. Over 5 MB, it stops and the server answers 413.', view: 'received 48 213 bytes   limit 5 000 000   ✔' },
        { name: 'Sniff the bytes', detail: 'Read the first bytes and find the real type. The name and the Content-Type are only claims.', view: 'first bytes: 89 50 4E 47 0D 0A 1A 0A\nreal type:   image/png' },
        { name: 'Check the allow-list', detail: 'Only PNG and JPEG are allowed for profile pictures. Anything else gets 415.', view: 'allowed: image/png, image/jpeg\nimage/png  ✔' },
        { name: 'Re-encode', detail: 'Open the picture and save a fresh copy, 512 pixels wide. Hidden extras are dropped.', view: 'me.png (48 KB)  →  fresh copy (31 KB)' },
        { name: 'Name and store', detail: 'Make a random name with the ending from your list. Store it in object storage, never in the web root.', view: 'me.png  →  7c9e41d2.png  (private bucket)' },
        { name: 'Serve carefully', detail: 'Hand it out from a separate site, with the checked Content-Type and nosniff.', view: 'usercontent.example/7c9e41d2.png\nContent-Type: image/png\nX-Content-Type-Options: nosniff' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'An allowed ending is not an allowed file',
      body: 'Checking that a name ends in .png only checks the name. So does trusting the Content-Type: the sender wrote both. Check the bytes against your allow-list, pick the ending yourself, and never store or serve the file under the sender\'s name.',
    },
    {
      kind: 'text',
      heading: 'Archives and huge files',
      body: 'A [[zip bomb]] is a few kilobytes that unpack to many gigabytes. If your app unpacks archives, limit the total unpacked size and the number of files, and stop as soon as either is passed.\n\nAlso check every name inside the archive for `../` and for a leading `/`. Archive entries can try path traversal too.',
    },
    {
      kind: 'summary',
      points: [
        'The file name and the Content-Type are claims. Check the magic bytes against an allow-list of real types.',
        'Never build a path from the user\'s file name. Save under a random name, with an ending from your own list.',
        'Store uploads outside the web root, ideally in object storage served from a separate site.',
        'Serve files with the checked Content-Type, Content-Disposition: attachment and X-Content-Type-Options: nosniff.',
        'Limit sizes, re-encode pictures, limit what archives unpack to, and scan files that others will download.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Accepting a file because its name ends in .jpg, or its Content-Type says image/jpeg.', why: 'The sender wrote both. A web page renamed cat.jpg passes either check.', fix: 'Read the magic bytes, and accept only types on your allow-list.' },
    { mistake: 'Allowing SVG pictures and showing them from your own site.', why: 'SVG is text that can hold scripts, so it can run as your site.', fix: 'Refuse SVG, or serve it from a separate site with Content-Disposition: attachment.' },
    { mistake: 'Saving uploads in the public folder, under the sender\'s name.', why: 'A name with ../ escapes the folder, and an uploaded page can be opened by its address.', fix: 'Use a random name and store files outside the web root.' },
  ],
  realWorld: [
    'Big sites serve uploaded files from separate sites, such as googleusercontent.com, so a bad file cannot act as the main site.',
    'Many photo and social sites re-encode the pictures they receive, which also removes hidden data such as the GPS location from phone photos.',
    'Big email services scan attachments with antivirus software before anyone can open them.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'bytes-and-labels',
      title: 'Warm-Up: Bytes, Not Labels',
      brief: 'Write three small upload checks: look at the first bytes, pick the ending yourself, and make the name on disk.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `return bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46;`.',
        'Job 2: `if (type === "image/png") return ".png";`, the same for JPEG, and `return null;` at the end.',
        'Job 3: `return id + endingFor(type);`.',
      ],
      starterCode: `// 1. Does this file start like a GIF? Its first three bytes
//    must be 0x47, 0x49 and 0x46. Give back true or false.
//    bytes is an array of numbers.
function startsLikeGif(bytes) {

}

// 2. The ending comes from your own list, never from the sender's name.
//    "image/png" gives ".png", and "image/jpeg" gives ".jpg".
//    Any other type gives null.
function endingFor(type) {

}

// 3. Repair this: it still uses the name that the sender wrote.
//    Use the id, followed by the ending for the type.
function nameOnDisk(id, type, sentName) {
  return sentName;
}

// Try it:
console.log(startsLikeGif([0x47, 0x49, 0x46, 0x38]));
console.log(nameOnDisk("7c9e41d2", "image/png", "../../server.js"));
`,
      tests: [
        beCheck('t1', 'A GIF is recognised by its first bytes', 'gave("startsLikeGif for a GIF", startsLikeGif([0x47, 0x49, 0x46, 0x38, 0x39]), true);'),
        beCheck('t2', 'A web page, a nearly-GIF and an empty file are not GIFs', 'gave("startsLikeGif for a web page", startsLikeGif([0x3c, 0x68, 0x74]), false); gave("startsLikeGif when only the third byte is different", startsLikeGif([0x47, 0x49, 0x00]), false); gave("startsLikeGif for an empty file", startsLikeGif([]), false);'),
        beCheck('t3', 'PNG and JPEG get their endings', 'gave("endingFor(\\"image/png\\")", endingFor("image/png"), ".png"); gave("endingFor(\\"image/jpeg\\")", endingFor("image/jpeg"), ".jpg");'),
        beCheck('t4', 'A type that is not on the list gives null', 'gave("endingFor(\\"text/html\\")", endingFor("text/html"), null);'),
        beCheck('t5', 'The name on disk is the id and the right ending', 'gave("nameOnDisk", nameOnDisk("7c9e41d2", "image/png", "../../server.js"), "7c9e41d2.png"); gave("nameOnDisk for a JPEG", nameOnDisk("a1", "image/jpeg", "me.png"), "a1.jpg");'),
      ],
      solution: `function startsLikeGif(bytes) {
  return bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46;
}

function endingFor(type) {
  if (type === "image/png") return ".png";
  if (type === "image/jpeg") return ".jpg";
  return null;
}

function nameOnDisk(id, type, sentName) {
  return id + endingFor(type);
}

console.log(startsLikeGif([0x47, 0x49, 0x46, 0x38]));
console.log(nameOnDisk("7c9e41d2", "image/png", "../../server.js"));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'sniff-lab',
      title: 'Open the Crate',
      brief: 'Write `sniffType(bytes)`, which finds a file\'s real type from its magic bytes, and `safeName(name)`, which refuses names that try path traversal.',
      difficulty: 3,
      xp: 160,
      hints: [
        'Write a helper `startsWith(bytes, magic)` that compares each byte of magic with bytes at the same index, as in the lesson.',
        'Check PNG, then JPEG, then PDF. Give back the type for the first match, or null if none match.',
        'For safeName: refuse when `typeof name !== "string"`, when it is empty or over 100 characters, or when it includes "/", "\\\\" or "..".',
        'Then check the allow-list pattern: `/^[A-Za-z0-9._ -]+$/.test(name)`.',
      ],
      starterCode: '// A small model of two upload checks. bytes is an array of numbers, 0 to 255.\n// The magic bytes on your allow-list:\nconst PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];\nconst JPEG = [0xff, 0xd8, 0xff];\nconst PDF = [0x25, 0x50, 0x44, 0x46, 0x2d]; // "%PDF-"\n\n// 1. sniffType(bytes): give back "image/png", "image/jpeg" or "application/pdf"\n//    when bytes starts with those magic bytes. Anything else: null.\nfunction sniffType(bytes) {\n  // your code here\n  return null;\n}\n\n// 2. safeName(name): the name to show the user, or null to refuse it.\n//    Refuse anything that is not a string, is empty or is over 100 characters.\n//    Refuse names that include "/", "\\\\" or "..".\n//    Allow only letters, digits, dots, spaces, _ and -.\nfunction safeName(name) {\n  // your code here\n  return name;\n}\n\nconsole.log(sniffType([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]));\nconsole.log(safeName("../../etc/passwd"));\n',
      tests: [
        beCheck('t1', 'PNG bytes give "image/png"', 'gave("sniffType for a PNG", sniffType([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00]), "image/png");'),
        beCheck('t2', 'JPEG bytes give "image/jpeg"', 'gave("sniffType for a JPEG", sniffType([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]), "image/jpeg");'),
        beCheck('t3', 'PDF bytes give "application/pdf"', 'gave("sniffType for a PDF", sniffType([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37]), "application/pdf");'),
        beCheck('t4', 'A web page ("<html") gives null, whatever it is called', 'gave("sniffType for a web page", sniffType([0x3c, 0x68, 0x74, 0x6d, 0x6c, 0x3e]), null);'),
        beCheck('t5', 'A GIF is not on the allow-list, so it gives null', 'gave("sniffType for a GIF", sniffType([0x47, 0x49, 0x46, 0x38, 0x39, 0x61]), null);'),
        beCheck('t6', 'A file shorter than the magic bytes gives null', 'gave("sniffType for a file of 2 bytes", sniffType([0x89, 0x50]), null); gave("sniffType for an empty file", sniffType([]), null);'),
        beCheck('t7', 'safeName keeps an ordinary name: "Holiday photo_2.png"', 'gave("safeName(\\"Holiday photo_2.png\\")", safeName("Holiday photo_2.png"), "Holiday photo_2.png");'),
        beCheck('t8', 'safeName refuses ../ and ..\\ and slashes', 'for (const n of ["../../etc/passwd", "..\\\\..\\\\boot.ini", "a/b.png", "photos\\\\me.png"]) gave("safeName for the name " + n, safeName(n), null);'),
        beCheck('t9', 'safeName refuses empty, overlong and non-text names', 'gave("safeName for an empty name", safeName(""), null); gave("safeName for a name of 101 letters", safeName("a".repeat(101)), null); gave("safeName(42)", safeName(42), null);'),
        beCheck('t10', 'safeName refuses names with other symbols, such as <', 'gave("safeName(\\"<img>.png\\")", safeName("<img>.png"), null);'),
      ],
      solution: 'const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];\nconst JPEG = [0xff, 0xd8, 0xff];\nconst PDF = [0x25, 0x50, 0x44, 0x46, 0x2d]; // "%PDF-"\n\nfunction startsWith(bytes, magic) {\n  for (let i = 0; i < magic.length; i++) {\n    if (bytes[i] !== magic[i]) return false;\n  }\n  return true;\n}\n\nfunction sniffType(bytes) {\n  if (startsWith(bytes, PNG)) return "image/png";\n  if (startsWith(bytes, JPEG)) return "image/jpeg";\n  if (startsWith(bytes, PDF)) return "application/pdf";\n  return null;\n}\n\nfunction safeName(name) {\n  if (typeof name !== "string" || name.length === 0 || name.length > 100) return null;\n  if (name.includes("/") || name.includes("\\\\") || name.includes("..")) return null;\n  if (!/^[A-Za-z0-9._ -]+$/.test(name)) return null;\n  return name;\n}\n\nconsole.log(sniffType([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]));\nconsole.log(safeName("../../etc/passwd"));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'upload-security-check',
      title: 'Loading Dock Inspector',
      brief: 'Decide which control stops each upload attack.',
      difficulty: 3,
      xp: 120,
      passThreshold: 0.8,
      hints: ['The name and the Content-Type are written by the sender.', 'Where a file is served from decides what its scripts can reach.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'An upload is named cat.png and its Content-Type says image/png. Its first bytes are 3C 68 74 6D 6C ("<html"). What should the server do?',
          options: [
            { id: 'a', text: 'Refuse it: the bytes show a web page, not a PNG.' },
            { id: 'b', text: 'Accept it: the name and the Content-Type both say PNG.', feedback: 'The sender wrote both. Only the bytes say what the file really is.' },
            { id: 'c', text: 'Accept it, but rename it to cat.html.', feedback: 'A web page from a stranger, served from your site, can run script as your site.' },
          ],
          correct: ['a'],
          explanation: 'A PNG starts with 89 50 4E 47. A file starting with < is text, here a web page, so it is refused.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'A handler saves files like this. What can a name such as `../../app/server.js` do?',
          code: 'const where = "/srv/uploads/" + req.file.originalname;',
          options: [
            { id: 'a', text: 'Climb out of /srv/uploads and overwrite a file elsewhere, such as the server\'s own code.' },
            { id: 'b', text: 'Nothing: the file still starts in /srv/uploads.', feedback: 'Each ../ climbs one folder up, so the path ends somewhere else entirely.' },
            { id: 'c', text: 'Only make the name look odd in the list of files.', feedback: 'The path decides where the bytes are written. That is the danger.' },
          ],
          correct: ['a'],
          explanation: 'This is path traversal. Save under a random name your code makes, never under the sender\'s name.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'Users can upload SVG pictures, which are shown from your main site. Why is that risky?',
          options: [
            { id: 'a', text: 'SVG is text that can hold scripts, so an SVG opened from your site can run script as your site.' },
            { id: 'b', text: 'SVG files are always very large.', feedback: 'Size is not the problem. Scripts inside the file are.' },
            { id: 'c', text: 'It is not risky: SVG is a picture format.', feedback: 'It is a picture format written as text, and that text can include scripts.' },
          ],
          correct: ['a'],
          explanation: 'Refuse SVG, or serve it only from a separate site with Content-Disposition: attachment.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept',
          prompt: 'Select ALL the headers that make serving an uploaded file safer.',
          options: [
            { id: 'a', text: 'The real, checked Content-Type' },
            { id: 'b', text: 'Content-Disposition: attachment' },
            { id: 'c', text: 'X-Content-Type-Options: nosniff' },
            { id: 'd', text: 'Content-Type taken from the original upload', feedback: 'That is the sender\'s claim. Send the type your own check found.' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: 'Send the type you checked, ask the browser to download instead of open, and tell it never to guess another type.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'Your app unpacks uploaded .zip files. A 40 KB upload is about to unpack to 4 GB. What control is missing?',
          options: [
            { id: 'a', text: 'A limit on the total unpacked size and the number of files, checked while unpacking.' },
            { id: 'b', text: 'A smaller limit on the upload itself.', feedback: 'The upload is only 40 KB. The danger is what it unpacks to.' },
            { id: 'c', text: 'Nothing: 4 GB fits on a big disk.', feedback: 'Some archives unpack to far more, and filling memory or disk stops the server.' },
          ],
          correct: ['a'],
          explanation: 'This is a zip bomb. Count while you unpack, and stop as soon as a limit is passed.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept',
          prompt: 'A picture passed the magic-bytes check. Why do photo sites still re-encode it?',
          options: [
            { id: 'a', text: 'A file can start like a real picture and still carry hidden extra data. A fresh copy keeps only the pixels.' },
            { id: 'b', text: 'Re-encoding makes the magic bytes check unnecessary.', feedback: 'Do both: the bytes check refuses the obvious lies early.' },
            { id: 'c', text: 'Only to make the picture look sharper.', feedback: 'The point here is safety: the fresh copy drops anything that is not pixels.' },
          ],
          correct: ['a'],
          explanation: 'Magic bytes are a check, not a proof. Re-encoding drops everything except the picture itself.',
        },
      ],
    },
  ],
  masteryRequires: ['sniff-lab', 'upload-security-check'],
};

/* ================================================================== */
/* sec.headers                                                          */
/* ================================================================== */

/** The CSP used in this lesson's quiz questions. */
const QUIZ_CSP = "Content-Security-Policy: default-src 'self'; script-src 'self' https://cdn.example.com";

const securityHeaders: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Read a Content-Security-Policy and predict which scripts and pictures the browser allows.' },
    { id: 'o2', text: 'Explain what Strict-Transport-Security does, and why it cannot protect the very first visit without the preload list.' },
    { id: 'o3', text: 'Match nosniff, frame-ancestors, Referrer-Policy and Permissions-Policy to the attack each one limits.' },
    { id: 'o4', text: 'Spot headers that are obsolete, such as X-XSS-Protection, and say what replaces them.' },
  ],
  newTerms: [
    { term: 'security header', plain: 'A response header that tells the browser to be stricter with a page, such as which scripts it may run.', concept: 'security-headers' },
    { term: 'HTML', plain: 'The language web pages are written in. A page is HTML text that can load scripts, pictures and styles.', concept: 'html-css' },
    { term: 'script', plain: 'A program that runs inside a web page, in the browser. It can read and change everything on the page.' },
    { term: 'XSS', plain: 'Cross-site scripting: an attacker gets their own script to run inside your page, with your site\'s powers.', concept: 'xss' },
    { term: 'HTTPS', plain: 'The private, locked version of HTTP. Its addresses start with https://, and nobody in between can read or change the messages.', concept: 'tls' },
    { term: 'cookie', plain: 'A small piece of data a site asks the browser to keep and send back. Sign-in cookies prove who you are.', concept: 'cookies' },
    { term: 'Content-Security-Policy', plain: 'CSP for short: a header that lists where scripts, pictures and other parts of a page may come from. The browser blocks the rest.', concept: 'security-headers' },
    { term: 'directive', plain: 'One rule inside a header such as CSP, like script-src \'self\'. Directives are split by semicolons.' },
    { term: 'nonce', plain: 'A random value made fresh for every response. A script tag that carries the right nonce may run.' },
    { term: 'clickjacking', plain: 'Showing your site inside an invisible frame on another page, so visitors click your buttons without knowing.' },
    { term: 'frame', plain: 'A box inside one page that shows a whole other page.' },
    { term: 'Strict-Transport-Security', plain: 'HSTS for short: a header that tells the browser to use only HTTPS for this site, for a set time.', concept: 'security-headers' },
    { term: 'preload list', plain: 'A list of sites built into browsers. The browser uses only HTTPS for them, even on the very first visit.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Security headers are house rules for the browser',
      intro: 'Picture a theatre that hands the door staff a card of rules for tonight\'s show. The staff enforce them. Your server hands the browser rules the same way, in headers.',
      pairs: [
        { icon: '📜', everyday: 'Only these performers may go on stage tonight', idea: '[[Content-Security-Policy]]: only these [[script|scripts]] may run' },
        { icon: '🔒', everyday: 'Always use the locked front door, never the side door', idea: '[[Strict-Transport-Security]]: only connect over [[HTTPS]]' },
        { icon: '🏷️', everyday: 'Believe the label on each box; never guess what is inside', idea: 'X-Content-Type-Options: nosniff' },
        { icon: '🖼️', everyday: 'Nobody may hang our stage inside their own frame', idea: 'frame-ancestors: no [[clickjacking]]' },
        { icon: '🤫', everyday: 'Do not tell other places exactly where you came from', idea: 'Referrer-Policy' },
        { icon: '🎤', everyday: 'Nobody may use the microphone tonight', idea: 'Permissions-Policy' },
      ],
      limits: 'Door staff can only enforce rules they understand. Old browsers ignore newer headers. And the rules only protect visitors in a browser. They do not fix a bug in your server.',
    },
    {
      kind: 'text',
      heading: 'Rules the browser enforces',
      body: 'A [[security header]] is a response header with a rule in it. The server sends it with each page, and the browser obeys it.\n\nThey are a second safety net. If an attacker slips a script into your page, a good policy can stop it running. But headers do not fix the bug that let the script in. Fix the bug first, then add the net.',
    },
    {
      kind: 'code',
      heading: 'A response with a good set of headers',
      language: 'http',
      code: "HTTP/1.1 200 OK\nContent-Type: text/html; charset=utf-8\nContent-Security-Policy: default-src 'self'; script-src 'self' 'nonce-4f9a2c'; base-uri 'self'; frame-ancestors 'none'\nStrict-Transport-Security: max-age=31536000; includeSubDomains\nX-Content-Type-Options: nosniff\nReferrer-Policy: strict-origin-when-cross-origin\nPermissions-Policy: camera=(), microphone=(), geolocation=()",
      caption: 'Each header is one rule set. The rest of this lesson reads them one by one. Real nonces are long, random and new for every response.',
    },
    {
      kind: 'text',
      heading: 'Content-Security-Policy: where things may come from',
      body: 'A [[Content-Security-Policy]] is a list of [[directive|directives]], split by semicolons. Each directive names a kind of thing, then the places it may come from.\n\n- `script-src` is for scripts, `img-src` for pictures, `style-src` for styles.\n- `default-src` is the fallback for every kind that has no directive of its own.\n- `\'self\'` means your own site: the same scheme, host and port as the page.\n- `https://cdn.example.com` allows one other site.\n- `\'none\'` allows nothing at all.\n\nThe quotes matter. `\'self\'` and `\'none\'` are always written in single quotes. Addresses are written without them.',
    },
    {
      kind: 'trace',
      heading: 'Asking the policy',
      intro: 'A small model of the browser. The policy is an object: each directive has a list of allowed places. The names hold a dash, so they stand in quotes, and we read them with square brackets.',
      code: `const policy = {
  "default-src": ["'self'"],
  "script-src": ["'self'", "https://cdn.example.com"],
};
const scripts = policy["script-src"];
console.log(scripts.includes("https://cdn.example.com"));
console.log(scripts.includes("https://evil.example"));
console.log(policy["img-src"]);
console.log(policy["default-src"]);`,
      steps: [
        { line: 1, say: 'The policy of a shop, with two directives.' },
        { line: 5, say: 'A script wants to load, so the browser looks up script-src.', vars: { scripts: '[ "\'self\'", "https://cdn.example.com" ]' } },
        { line: 6, say: '`includes` asks: is this value in the list? It is, so a script from there may load.', vars: { scripts: '[ "\'self\'", "https://cdn.example.com" ]' }, out: 'true' },
        { line: 7, say: 'evil.example is not in the list. The browser blocks the script.', vars: { scripts: '[ "\'self\'", "https://cdn.example.com" ]' }, out: 'false' },
        { line: 8, say: 'Next, a picture wants to load. But there is no img-src in this policy.', out: 'undefined' },
        { line: 9, say: 'So the fallback decides: pictures may only come from the shop\'s own site.', out: '[ "\'self\'" ]' },
      ],
    },
    {
      kind: 'text',
      heading: 'Scripts written inside the page',
      body: 'Most [[XSS]] attacks put script straight into the page: a `<script>` tag with code inside, or an attribute such as `onerror="..."`.\n\nBy default, a policy with `script-src` (or just `default-src`) blocks all of these. That is CSP\'s main protection. The keyword `\'unsafe-inline\'` switches it off again, so avoid it.\n\nYour own page may still need a script written inside it. Give that tag a [[nonce]]: a random value made fresh for every response, such as `<script nonce="4f9a2c">`. List the same value in the policy as `\'nonce-4f9a2c\'`. An attacker cannot know this response\'s nonce, so their script is blocked. A hash of the script\'s exact text works the same way.',
    },
    {
      kind: 'pipeline',
      heading: 'The browser checks each script',
      intro: "The page comes from https://shop.example with script-src 'self' 'nonce-4f9a2c'. Watch the browser decide, one script at a time.",
      stages: [
        { name: 'A file from your own site', detail: 'The address is on shop.example, which \'self\' allows, so it runs.', view: '<script src="/js/app.js">' },
        { name: 'A file from another site', detail: 'evil.example is not in the list, so the browser does not even download it.', view: '<script src="https://evil.example/steal.js">' },
        { name: 'Your own script with the nonce', detail: 'The tag carries the nonce from this response\'s header, so it runs.', view: '<script nonce="4f9a2c"> … </script>' },
        { name: 'A script tag an attacker slipped in', detail: 'It has no nonce, or an old one. It is blocked.', view: '<script> steal() </script>' },
        { name: 'Script in an attribute', detail: 'Attributes such as onerror are blocked too. A nonce only works on script tags, so this script is blocked.', view: '<img src="x" onerror="steal()">' },
      ],
    },
    {
      kind: 'text',
      heading: 'Rolling out a policy safely',
      body: 'A strict policy can break your own pages, for example a forgotten script from another site. So start with **Content-Security-Policy-Report-Only**. The browser blocks nothing. It only reports each rule that would have been broken, to an address the policy names.\n\nFix your pages until the reports stop. Then send the same policy as Content-Security-Policy.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: '\'unsafe-inline\' switches off the main protection',
      body: 'Adding `\'unsafe-inline\'` to script-src makes a broken page work again, which is why people do it. But it lets every script written inside the page run, including an attacker\'s. Use nonces or hashes for your own inline scripts instead. When a nonce or hash is in the list, modern browsers ignore \'unsafe-inline\' anyway.',
    },
    {
      kind: 'text',
      heading: 'Stopping clickjacking',
      body: 'In [[clickjacking]], another site shows your page in an invisible [[frame]], over its own buttons. A visitor thinks they click "Play", but really click your "Delete account".\n\nThe directive `frame-ancestors \'none\'` tells the browser never to show your page inside a frame. `frame-ancestors \'self\'` allows only your own pages to do it.\n\nThe older header **X-Frame-Options: DENY** (or SAMEORIGIN) does the same job. When both are sent, modern browsers follow frame-ancestors. Many sites still send both, for old browsers.',
    },
    {
      kind: 'text',
      heading: 'Strict-Transport-Security: HTTPS only',
      body: 'Someone types shop.example into the address bar. The browser may start with plain HTTP, and only then be redirected to [[HTTPS]]. On a café network, an attacker can catch that first plain request.\n\n`Strict-Transport-Security: max-age=31536000; includeSubDomains` tells the browser: for one year, use only HTTPS for this site and all its sub-sites. The browser then upgrades every address by itself, and does not let the visitor click past a security warning.\n\nThe browser only accepts this header over HTTPS. And it only learns it after one visit. To protect the very first visit too, add `preload` and submit your site to the [[preload list]] built into browsers. Be sure first: leaving the list again takes months.',
    },
    {
      kind: 'steps',
      heading: 'Three smaller headers',
      steps: [
        { title: 'X-Content-Type-Options: nosniff', detail: 'Without it, browsers may guess a file\'s type from its bytes, so a file sent as text could be run as a script. nosniff says: trust the Content-Type, never guess. It is the only value.' },
        { title: 'Referrer-Policy: strict-origin-when-cross-origin', detail: 'When you follow a link, the Referer header (spelled with one r) tells the new site where you came from. This policy sends the full address only within your own site. Other sites get just your site\'s address, such as https://shop.example, and plain HTTP sites get nothing. Modern browsers already use it by default; set it to be sure.' },
        { title: 'Permissions-Policy: camera=(), microphone=(), geolocation=()', detail: 'Switches off powerful browser features your site never uses. The empty brackets mean: allowed for nobody, not even your own pages.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Headers to leave out',
      body: '**X-XSS-Protection** turned on a filter that old browsers had for spotting XSS. Chrome and Edge have removed that filter, and Firefox never had one. The filter could even be abused. Leave the header out, or send `X-XSS-Protection: 0`. A Content-Security-Policy is the modern answer.\n\nAlso remember: [[cookie]] settings are not separate headers. HttpOnly, Secure and SameSite go on the Set-Cookie header of each cookie.',
    },
    {
      kind: 'summary',
      points: [
        'Security headers are rules the browser enforces. They are a second safety net, not a fix for bugs.',
        'Content-Security-Policy lists where scripts and other parts may come from. default-src is the fallback, and \'unsafe-inline\' switches off its main protection.',
        'Use nonces or hashes for your own inline scripts, and frame-ancestors \'none\' against clickjacking.',
        'Strict-Transport-Security makes the browser use only HTTPS. The preload list protects the very first visit.',
        'Send nosniff, a Referrer-Policy and a Permissions-Policy. Leave out X-XSS-Protection: it is obsolete.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: "Adding 'unsafe-inline' to script-src to make a page work.", why: 'It lets every inline script run, including one an attacker slipped in. Most of CSP\'s protection is gone.', fix: 'Give your own inline scripts a nonce or a hash, or move them into files.' },
    { mistake: 'Writing self without quotes: `script-src self`.', why: 'Without quotes, the browser reads it as the name of a host called self, not as your own site.', fix: "Always write the keywords in single quotes: 'self', 'none', 'nonce-…'." },
    { mistake: 'Adding X-XSS-Protection: 1; mode=block and thinking XSS is handled.', why: 'Modern browsers ignore it, and the old filters it controlled could be abused.', fix: 'Leave it out (or send 0), and send a strict Content-Security-Policy.' },
  ],
  realWorld: [
    'Big sites roll out a new policy as Report-Only first, then collect thousands of reports before they enforce it.',
    'The preload list built into browsers covers whole top-level domains, such as .dev and .app: every site under them is HTTPS only.',
    'Free scanners can grade a site\'s security headers in seconds, which makes missing headers easy to spot.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'repair-response',
      title: 'Warm-Up: Repair a Response',
      brief: 'The headers of a response are kept in an object here. Add what is missing, repair one value and remove what is obsolete.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `headers["X-Content-Type-Options"] = "nosniff";`.',
        'Job 2: `headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains";`.',
        'Job 3: the word self needs single quotes inside the text: `"script-src \'self\'"`.',
        'Job 4: `delete headers["X-XSS-Protection"];`.',
      ],
      starterCode: `const headers = {
  "Content-Type": "text/html; charset=utf-8",
  "Content-Security-Policy": "script-src self",
  "X-XSS-Protection": "1; mode=block",
};

// 1. Add the header X-Content-Type-Options with the value nosniff.
//    A name with dashes needs brackets and quotes: headers["Name"] = "value";

// 2. Add Strict-Transport-Security with the value
//    max-age=31536000; includeSubDomains

// 3. The Content-Security-Policy has a mistake: self has no single quotes.
//    Give the header a new, correct value.

// 4. Take the obsolete header X-XSS-Protection out of the object.
//    This is how: delete headers["Name"];

console.log(headers);
`,
      tests: [
        beCheck('t1', 'X-Content-Type-Options is nosniff', 'const got = headers["X-Content-Type-Options"]; must(got !== undefined, "There is no header X-Content-Type-Options yet."); same("X-Content-Type-Options", got, "nosniff");'),
        beCheck('t2', 'Strict-Transport-Security asks for HTTPS for one year, sub-sites too', 'const got = headers["Strict-Transport-Security"]; must(got !== undefined, "There is no header Strict-Transport-Security yet."); same("Strict-Transport-Security", got, "max-age=31536000; includeSubDomains");'),
        beCheck('t3', 'The policy allows scripts from your own site', 'same("Content-Security-Policy", headers["Content-Security-Policy"], "script-src \'self\'");'),
        beCheck('t4', 'X-XSS-Protection is gone', 'must(!("X-XSS-Protection" in headers), "The header X-XSS-Protection is still there.");'),
        beCheck('t5', 'The Content-Type is still there', 'same("Content-Type", headers["Content-Type"], "text/html; charset=utf-8");'),
      ],
      solution: `const headers = {
  "Content-Type": "text/html; charset=utf-8",
  "Content-Security-Policy": "script-src self",
  "X-XSS-Protection": "1; mode=block",
};

headers["X-Content-Type-Options"] = "nosniff";
headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains";
headers["Content-Security-Policy"] = "script-src 'self'";
delete headers["X-XSS-Protection"];

console.log(headers);
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'match',
      id: 'headers-match',
      title: 'Which Rule Does It Set?',
      brief: 'Drop each header onto the protection it gives.',
      difficulty: 2,
      xp: 100,
      hints: [
        'frame-ancestors and X-Frame-Options both decide who may show your page in a frame.',
        'One of these headers is obsolete: modern browsers ignore it.',
      ],
      targets: [
        { id: 'scripts', label: 'Only listed scripts may run' },
        { id: 'https', label: 'Use only HTTPS for this site' },
        { id: 'guess', label: 'Never guess a file\'s type' },
        { id: 'frames', label: 'No showing this page in other sites\' frames' },
        { id: 'referrer', label: 'Share less of the address with other sites' },
        { id: 'features', label: 'Switch off camera, microphone and location' },
        { id: 'obsolete', label: 'Obsolete: modern browsers ignore it' },
      ],
      cards: [
        { id: 'c1', label: "Content-Security-Policy: script-src 'self'", targetId: 'scripts', wrongFeedback: 'script-src lists where scripts may come from.' },
        { id: 'c2', label: "Content-Security-Policy: frame-ancestors 'none'", targetId: 'frames', wrongFeedback: 'frame-ancestors decides who may show your page inside a frame.' },
        { id: 'c3', label: 'X-Frame-Options: DENY', targetId: 'frames', wrongFeedback: 'The older header for frames: DENY means no frames at all.' },
        { id: 'c4', label: 'Strict-Transport-Security: max-age=31536000; includeSubDomains', targetId: 'https', wrongFeedback: 'This is HSTS: HTTPS only, for a year, sub-sites too.' },
        { id: 'c5', label: 'X-Content-Type-Options: nosniff', targetId: 'guess', wrongFeedback: 'nosniff tells the browser to trust the Content-Type and never guess.' },
        { id: 'c6', label: 'Referrer-Policy: strict-origin-when-cross-origin', targetId: 'referrer', wrongFeedback: 'This decides how much of your address the Referer header shows to other sites.' },
        { id: 'c7', label: 'Permissions-Policy: camera=(), microphone=(), geolocation=()', targetId: 'features', wrongFeedback: 'Empty brackets switch each browser feature off for everyone.' },
        { id: 'c8', label: 'X-XSS-Protection: 1; mode=block', targetId: 'obsolete', wrongFeedback: 'This controlled an old filter that browsers have removed.' },
      ],
    },
    {
      kind: 'code',
      id: 'be-the-browser',
      title: 'Be the Browser',
      brief: 'Write the three questions a browser asks a Content-Security-Policy. This is a small model: the policy is an object, as in the lesson.',
      difficulty: 2,
      xp: 120,
      hints: [
        'Job 1: store `policy[kind]` in a const. If it is undefined, give back `policy["default-src"]` instead.',
        'Job 2: first `const places = placesFor(policy, kind);`. Then `if (site === OWN_SITE) return places.includes("\'self\'");`. Below it: `return places.includes(site);`.',
        'Job 3: with no nonce, give back false. Otherwise look for the text `"\'nonce-" + nonce + "\'"` in the places for script-src.',
      ],
      starterCode: `const OWN_SITE = "https://shop.example";

const policy = {
  "default-src": ["'self'"],
  "script-src": ["'self'", "https://cdn.example.com", "'nonce-4f9a2c'"],
};

// 1. Which places are allowed for this kind, such as "script-src"?
//    Give back its list. If the policy has no such directive,
//    give back the list of "default-src".
function placesFor(policy, kind) {

}

// 2. May a file of this kind come from this site? Use placesFor.
//    - For OWN_SITE, the list must include "'self'".
//    - For any other site, the list must include the site itself.
function mayLoad(policy, kind, site) {

}

// 3. May a script written inside the page run?
//    nonce is the nonce on its tag, or undefined if it has none.
//    The list for "script-src" must include 'nonce-...' with this nonce,
//    single quotes and all.
function mayRunInline(policy, nonce) {

}

// Try it:
console.log(mayLoad(policy, "script-src", "https://cdn.example.com"));
console.log(mayLoad(policy, "img-src", "https://cdn.example.com"));
console.log(mayRunInline(policy, undefined));
`,
      tests: [
        beCheck('t1', 'placesFor finds the list of a directive', 'gave("placesFor for script-src", placesFor({ "default-src": ["\'none\'"], "script-src": ["\'self\'"] }, "script-src"), ["\'self\'"]);'),
        beCheck('t2', 'Without its own directive, a kind falls back to default-src', 'gave("placesFor for img-src", placesFor({ "default-src": ["\'none\'"], "script-src": ["\'self\'"] }, "img-src"), ["\'none\'"]);'),
        beCheck('t3', 'A listed site may send scripts, evil.example may not', 'const p = { "default-src": ["\'self\'"], "script-src": ["\'self\'", "https://cdn.example.com"] }; gave("mayLoad for cdn.example.com", mayLoad(p, "script-src", "https://cdn.example.com"), true); gave("mayLoad for evil.example", mayLoad(p, "script-src", "https://evil.example"), false);'),
        beCheck('t4', 'Your own site counts as \'self\'', 'const own = "https://shop.example"; gave("mayLoad for the own site, with \'self\' in the list,", mayLoad({ "default-src": ["\'self\'"] }, "img-src", own), true); gave("mayLoad for the own site, with only \'none\' in the list,", mayLoad({ "default-src": ["\'none\'"] }, "img-src", own), false);'),
        beCheck('t5', 'A script with the right nonce runs', 'gave("mayRunInline with the right nonce", mayRunInline({ "default-src": ["\'self\'"], "script-src": ["\'nonce-77aa\'"] }, "77aa"), true);'),
        beCheck('t6', 'A script with no nonce, or an old one, is blocked', 'const p = { "default-src": ["\'self\'"], "script-src": ["\'nonce-77aa\'"] }; gave("mayRunInline with no nonce", mayRunInline(p, undefined), false); gave("mayRunInline with an old nonce", mayRunInline(p, "12bb"), false);'),
      ],
      solution: `const OWN_SITE = "https://shop.example";

const policy = {
  "default-src": ["'self'"],
  "script-src": ["'self'", "https://cdn.example.com", "'nonce-4f9a2c'"],
};

function placesFor(policy, kind) {
  const places = policy[kind];
  if (places === undefined) {
    return policy["default-src"];
  }
  return places;
}

function mayLoad(policy, kind, site) {
  const places = placesFor(policy, kind);
  if (site === OWN_SITE) {
    return places.includes("'self'");
  }
  return places.includes(site);
}

function mayRunInline(policy, nonce) {
  if (nonce === undefined) {
    return false;
  }
  return placesFor(policy, "script-src").includes("'nonce-" + nonce + "'");
}

console.log(mayLoad(policy, "script-src", "https://cdn.example.com"));
console.log(mayLoad(policy, "img-src", "https://cdn.example.com"));
console.log(mayRunInline(policy, undefined));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'headers-check',
      title: 'Read the Policy',
      brief: 'Read each policy and header, and predict what the browser does.',
      difficulty: 3,
      xp: 120,
      passThreshold: 0.8,
      hints: ['A kind with no directive of its own uses default-src.', 'Inline scripts and on… attributes are blocked unless the policy allows them.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'A page on https://shop.example is sent with this header. Select ALL the scripts the browser runs. For the button, imagine it is clicked.',
          code: QUIZ_CSP,
          codeLanguage: 'http',
          options: [
            { id: 'a', text: '<script src="/js/app.js"></script>' },
            { id: 'b', text: '<script src="https://cdn.example.com/chart.js"></script>' },
            { id: 'c', text: '<script>buy()</script>', feedback: 'Inline scripts are blocked: the policy has no nonce, hash or \'unsafe-inline\'.' },
            { id: 'd', text: '<script src="https://evil.example/steal.js"></script>', feedback: 'evil.example is not in script-src, so this file is blocked.' },
            { id: 'e', text: '<button onclick="buy()">Buy</button>', feedback: 'Script in an attribute is inline script, so it is blocked too.' },
          ],
          correct: ['a', 'b'],
          explanation: "'self' allows files from shop.example, and cdn.example.com is listed. Inline scripts and on… attributes are blocked.",
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'Same page, same header. Is this picture shown?',
          code: `${QUIZ_CSP}\n\n<img src="https://images.example.org/cat.png">`,
          codeLanguage: 'http',
          options: [
            { id: 'a', text: 'No. There is no img-src, so default-src \'self\' applies, and images.example.org is not shop.example.' },
            { id: 'b', text: 'Yes. The policy only talks about scripts.', feedback: 'default-src is the fallback for every kind without its own directive, pictures included.' },
            { id: 'c', text: 'Yes, because pictures cannot be dangerous.', feedback: 'CSP covers pictures too. Here they fall back to default-src.' },
          ],
          correct: ['a'],
          explanation: "Add img-src 'self' https://images.example.org to allow that site's pictures.",
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'A site sends Strict-Transport-Security, but is not on the preload list. Someone who has never visited it types its name on a café network. Are they protected?',
          options: [
            { id: 'a', text: 'Not on that first request: the browser has not seen the header yet. The preload list would protect it.' },
            { id: 'b', text: 'Yes: the header protects every visit.', feedback: 'The browser only knows the rule after it has received the header once, over HTTPS.' },
            { id: 'c', text: 'Yes, because the café network is private.', feedback: 'A shared network is exactly where someone can catch a plain HTTP request.' },
          ],
          correct: ['a'],
          explanation: 'HSTS starts working after the first visit over HTTPS. Sites on the preload list are protected from the very first request.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'Another site shows your "Delete account" page in an invisible frame, under its own "Play" button. Which header stops this in modern browsers?',
          options: [
            { id: 'a', text: "Content-Security-Policy: frame-ancestors 'none'" },
            { id: 'b', text: "Content-Security-Policy: script-src 'self'", feedback: 'script-src controls scripts inside your page, not who may frame it.' },
            { id: 'c', text: 'X-Content-Type-Options: nosniff', feedback: 'nosniff stops type guessing. It does nothing about frames.' },
          ],
          correct: ['a'],
          explanation: "frame-ancestors 'none' forbids every frame. X-Frame-Options: DENY does the same for older browsers.",
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'A teammate wants to add `X-XSS-Protection: 1; mode=block` to stop XSS. What do you say?',
          options: [
            { id: 'a', text: 'It is obsolete: modern browsers ignore it. Send a strict Content-Security-Policy instead.' },
            { id: 'b', text: 'Great idea: it blocks every XSS attack.', feedback: 'The filter it controlled has been removed from Chrome and Edge, and Firefox never had it.' },
            { id: 'c', text: 'It is fine, as long as it is sent with nosniff.', feedback: 'nosniff is useful, but X-XSS-Protection still does nothing in modern browsers.' },
          ],
          correct: ['a'],
          explanation: 'Leave X-XSS-Protection out, or send 0. CSP is the modern safety net for XSS.',
        },
        {
          id: 'q6', type: 'choice', style: 'code-reading',
          prompt: 'An attacker slips `<script>steal()</script>` into a page sent with this header. Does it run?',
          code: "Content-Security-Policy: script-src 'self' 'unsafe-inline'",
          codeLanguage: 'http',
          options: [
            { id: 'a', text: "Yes. 'unsafe-inline' allows every script written inside the page." },
            { id: 'b', text: "No. 'self' blocks it.", feedback: "'self' is about script files from your site. 'unsafe-inline' separately allows inline scripts." },
            { id: 'c', text: 'No. CSP always blocks inline scripts.', feedback: "Only while 'unsafe-inline' is left out. Here it is in the list." },
          ],
          correct: ['a'],
          explanation: "'unsafe-inline' switches off CSP's main protection. Use nonces or hashes for your own inline scripts instead.",
        },
      ],
    },
  ],
  masteryRequires: ['headers-match', 'headers-check'],
};

/* ================================================================== */
/* exports                                                              */
/* ================================================================== */

/** Lessons keyed by topic id. */
export const secAttacksLessons: Record<TopicId, Lesson> = {
  'sec.sql-injection': sqlInjection,
  'sec.xss': xss,
  'sec.csrf': csrf,
  'sec.input-validation': inputValidation,
  'sec.file-upload-security': fileUploadSecurity,
  'sec.headers': securityHeaders,
};
