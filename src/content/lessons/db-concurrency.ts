import type { Lesson, TopicId } from '../types';
import { beCheck } from './be-kit';

/**
 * Lessons for: db.transactions, db.concurrency, db.isolation, db.race-conditions.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). Each
 * lesson only uses ideas from its own topic and its prerequisites; `npm test`
 * checks this, and runs every trace and code lab.
 *
 * Prerequisite chains worth knowing while editing:
 * - transactions sits on db.sql-basics and fund.error-handling. The web
 *   module is NOT in the chain, so "server", "request" and "client" are
 *   avoided. db.postgres and db.design are not in the chain either, so
 *   "PostgreSQL" is a new word in every lesson, and table rules are described
 *   in plain words (no "constraint", no "primary key").
 * - promises and setTimeout are not in the chain, so the race-condition
 *   models take turns line by line instead of using real waiting.
 * - Spread and structuredClone are not taught; the transaction model copies
 *   with Object.assign, explained where it is used.
 * The sandbox has no SQL engine, so every lab is a small JavaScript model of
 * what the database does, and says so.
 */

/* ================================================================== */
/* db.transactions                                                      */
/* ================================================================== */

const transactions: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Predict what a table holds after a transaction commits, rolls back or fails halfway.' },
    { id: 'o2', text: 'Explain the four letters of ACID in plain words.' },
    { id: 'o3', text: 'Wrap changes that belong together in BEGIN, COMMIT and ROLLBACK, in SQL and in app code.' },
    { id: 'o4', text: 'Spot a transaction that stays open too long, and move the slow work out of it.' },
  ],
  newTerms: [
    { term: 'transaction', plain: 'A group of database changes that must happen all together, or not at all.', concept: 'transactions' },
    { term: 'BEGIN', plain: 'The SQL command that starts a transaction.', concept: 'transactions' },
    { term: 'COMMIT', plain: 'The SQL command that ends a transaction and keeps all its changes. Only now can everyone else see them.', concept: 'transactions' },
    { term: 'ROLLBACK', plain: 'The SQL command that ends a transaction and undoes every change made since BEGIN.', concept: 'transactions' },
    { term: 'ACID', plain: 'The four guarantees a transaction gives: Atomic, Consistent, Isolated and Durable.', concept: 'transactions' },
    { term: 'write-ahead log', plain: 'A file on disk where the database notes every change before it reports success. After a crash, it reads this file to put committed changes back.', concept: 'pitr' },
    { term: 'PostgreSQL', plain: 'A popular free relational database. These lessons point out where it behaves in its own way.', concept: 'postgres' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A transaction is like paying at the till',
      intro: 'In a shop, you fill your basket item by item. Nothing is yours until you pay for the lot at the till. A transaction works the same way.',
      pairs: [
        { icon: '🛒', everyday: 'Putting items in your basket, one by one', idea: 'Changes made after [[BEGIN]]' },
        { icon: '💳', everyday: 'Paying for everything at once', idea: '[[COMMIT]]: every change is kept, at the same moment' },
        { icon: '🔙', everyday: 'Putting it all back on the shelves and walking out', idea: '[[ROLLBACK]]: every change is undone' },
        { icon: '❌', everyday: 'Your card is declined, so you leave with nothing, not with half', idea: 'An error ends the [[transaction]] with no changes kept' },
        { icon: '📒', everyday: 'The shop\'s sales book keeps your purchase, even if the lights go out', idea: 'A committed change survives a crash' },
      ],
      limits: 'Other shoppers can see what is in your basket. Other transactions cannot see your changes until you COMMIT. And a shop never takes half a payment, but a database without a transaction really can save half a change.',
    },
    {
      kind: 'text',
      heading: 'Some changes only make sense together',
      body: 'Ada sends Bo 30. In the database, that is two changes: take 30 from Ada\'s row, then add 30 to Bo\'s row.\n\nNow imagine the program crashes between the two. Ada has lost 30, and Bo never got it. The money has simply vanished.\n\nA [[transaction]] fixes this. You group the changes, and the database makes sure they happen all together, or not at all.',
    },
    {
      kind: 'code',
      heading: 'A transfer inside a transaction',
      language: 'sql',
      code: 'BEGIN;                                                    -- start the transaction\nUPDATE accounts SET balance = balance - 30 WHERE id = 1;  -- Ada pays 30\nUPDATE accounts SET balance = balance + 30 WHERE id = 2;  -- Bo gets 30\nCOMMIT;                                                   -- keep both changes',
      caption: 'Until COMMIT, nobody else sees either change. COMMIT makes both of them permanent, in one go.',
    },
    {
      kind: 'text',
      heading: 'Changing your mind: ROLLBACK',
      body: '[[BEGIN]] starts a transaction. [[COMMIT]] ends it and keeps every change. [[ROLLBACK]] ends it and undoes every change since BEGIN, as if none of them had happened.\n\nWithout BEGIN, the database treats each statement as its own tiny transaction. It commits each one straight away. One statement can never be half done. Two separate statements can.',
    },
    {
      kind: 'code',
      heading: 'Try something, then undo it',
      language: 'sql',
      code: `BEGIN;
UPDATE accounts SET balance = 0 WHERE id = 1;
SELECT balance FROM accounts WHERE id = 1;   -- 0: you see your own change
ROLLBACK;
SELECT balance FROM accounts WHERE id = 1;   -- 100: as if nothing had happened`,
      caption: 'Ada has 100 before this starts. Inside the transaction, you already see your own changes. Everybody else still sees 100 the whole time.',
    },
    {
      kind: 'code',
      heading: 'Working on a copy',
      language: 'js',
      code: `const data = { ada: 100, bo: 50 };

const draft = Object.assign({}, data);   // a new object with the same values
draft.ada = 70;
console.log(data.ada);                   // 100: the original did not change

Object.assign(data, draft);              // copy every value of draft into data
console.log(data.ada);                   // 70`,
      caption: '`Object.assign(target, source)` copies every value of the second object into the first. With `{}` as the target, you get a fresh copy. The next example uses both lines to play BEGIN and COMMIT.',
    },
    {
      kind: 'trace',
      heading: 'A crash halfway, with and without a transaction',
      intro: 'A small model in plain JavaScript, not a real database. The accounts are an object. The "transaction" works on a draft, and copies the changes back only at the very end.',
      code: 'function moveMoney(data, failHalfway) {\n  data.ada = data.ada - 30;\n  if (failHalfway) throw new Error("Crash halfway!");\n  data.bo = data.bo + 30;\n}\nfunction inTransaction(data, failHalfway) {\n  const draft = Object.assign({}, data);\n  moveMoney(draft, failHalfway);\n  Object.assign(data, draft);\n}\nconst plain = { ada: 100, bo: 50 };\ntry { moveMoney(plain, true); } catch (error) { console.log(error.message); }\nconsole.log(plain.ada + plain.bo);\nconst safe = { ada: 100, bo: 50 };\ntry { inTransaction(safe, true); } catch (error) { console.log(error.message); }\nconsole.log(safe.ada + safe.bo);',
      steps: [
        { line: 11, say: 'Make the two accounts. Together they hold 150.', vars: { plain: '{ ada: 100, bo: 50 }' } },
        { line: 12, say: 'Run moveMoney straight on the real accounts, and make it fail halfway.', vars: { plain: '{ ada: 100, bo: 50 }' } },
        { line: 2, say: 'Take 30 from Ada. This changes the real object: Ada now has 70.', vars: { plain: '{ ada: 70, bo: 50 }' } },
        { line: 3, say: 'failHalfway is true, so an error is thrown. Line 4 never runs, so Bo never gets the 30.', vars: { plain: '{ ada: 70, bo: 50 }' } },
        { line: 12, say: 'catch prints the error message.', vars: { plain: '{ ada: 70, bo: 50 }' }, out: 'Crash halfway!' },
        { line: 13, say: 'Add up the money: 70 + 50 is 120. 30 has vanished.', vars: { plain: '{ ada: 70, bo: 50 }' }, out: '120' },
        { line: 14, say: 'The same accounts again. This time the move runs inside the transaction model.', vars: { plain: '{ ada: 70, bo: 50 }', safe: '{ ada: 100, bo: 50 }' } },
        { line: 7, say: 'Like BEGIN: make a draft copy. Every change goes to the draft, not to safe.', vars: { plain: '{ ada: 70, bo: 50 }', safe: '{ ada: 100, bo: 50 }', draft: '{ ada: 100, bo: 50 }' } },
        { line: 2, say: 'Take 30 from the draft. safe still says Ada has 100.', vars: { plain: '{ ada: 70, bo: 50 }', safe: '{ ada: 100, bo: 50 }', draft: '{ ada: 70, bo: 50 }' } },
        { line: 3, say: 'The same crash. The error jumps out of moveMoney and out of inTransaction, so line 9 never copies the draft back.', vars: { plain: '{ ada: 70, bo: 50 }', safe: '{ ada: 100, bo: 50 }', draft: '{ ada: 70, bo: 50 }' } },
        { line: 15, say: 'catch prints the message again. The draft is gone, like after a ROLLBACK.', vars: { plain: '{ ada: 70, bo: 50 }', safe: '{ ada: 100, bo: 50 }' }, out: 'Crash halfway!' },
        { line: 16, say: '100 + 50 is 150. Nothing vanished: the real accounts were never touched.', vars: { plain: '{ ada: 70, bo: 50 }', safe: '{ ada: 100, bo: 50 }' }, out: '150' },
      ],
    },
    {
      kind: 'text',
      heading: 'Four guarantees',
      body: 'People sum up what a transaction gives you with the word [[ACID]]. Each letter is one guarantee. You will meet these words often, so it is worth knowing them.',
    },
    {
      kind: 'steps',
      heading: 'ACID in plain words',
      steps: [
        { title: 'Atomic', detail: 'All or nothing. Either every change in the transaction happens, or none of them does. There is never a half-done transfer.' },
        { title: 'Consistent', detail: 'Rules the database checks still hold afterwards, such as "a balance may not go below zero". A transaction that breaks one fails as a whole. Your own code must still do the right sums.' },
        { title: 'Isolated', detail: 'Transactions running at the same time do not see each other\'s unfinished changes. Others only see your changes after COMMIT.' },
        { title: 'Durable', detail: 'Once COMMIT reports success, the change stays, even if the power fails a second later. Before it reports success, the database writes the change to its [[write-ahead log]] on disk.' },
      ],
    },
    {
      kind: 'text',
      heading: 'When a statement fails',
      body: 'Inside a transaction, any statement can fail. Maybe a table name has a typo, or a rule is broken.\n\nIn [[PostgreSQL]], one error spoils the whole transaction. Every statement after it is refused, until you send ROLLBACK. Even COMMIT will not save anything: PostgreSQL rolls back instead.',
    },
    {
      kind: 'code',
      heading: 'One error spoils the transaction',
      language: 'sql',
      code: 'BEGIN;\nUPDATE accounts SET balance = balance - 30 WHERE id = 1;\nUPDATE acounts SET balance = balance + 30 WHERE id = 2;\n-- ERROR:  relation "acounts" does not exist   (a typo in the table name)\nUPDATE accounts SET balance = balance + 30 WHERE id = 2;\n-- ERROR:  current transaction is aborted, commands ignored until end of transaction block\nROLLBACK;\n-- everything is back as it was before BEGIN: Ada still has her 30',
      caption: 'PostgreSQL calls a table a "relation" in its error messages. After the first error, only ROLLBACK helps.',
    },
    {
      kind: 'text',
      heading: 'Transactions in app code',
      body: 'Your app sends these same commands. The pattern always has the same shape, and you already know its parts: try and catch.\n\nSend BEGIN. Inside try, make the changes and send COMMIT. In catch, send ROLLBACK, then pass the error on so the rest of the app knows the work failed.',
    },
    {
      kind: 'code',
      heading: 'The pattern',
      language: 'js',
      code: 'function transfer(db) {\n  db.run("BEGIN");\n  try {\n    db.run("UPDATE accounts SET balance = balance - 30 WHERE id = 1");\n    db.run("UPDATE accounts SET balance = balance + 30 WHERE id = 2");\n    db.run("COMMIT");      // both changes are kept\n  } catch (error) {\n    db.run("ROLLBACK");    // undo whatever had already run\n    throw error;           // and still report that it failed\n  }\n}',
      caption: 'A simplified sketch: `db.run` stands in for your database library. Real libraries look a little different, but the shape is the same.',
    },
    {
      kind: 'code',
      heading: 'Handing work to a function',
      language: 'js',
      code: `function tryWork(work) {
  try {
    work();                // run the function that was handed over
    return "it worked";
  } catch (error) {
    return "it failed: " + error.message;
  }
}

function buyCake() {
  throw new Error("no cakes left");
}

console.log(tryWork(buyCake));                  // it failed: no cakes left
console.log(tryWork(() => console.log("tea"))); // tea, then: it worked`,
      caption: 'A function can be handed over like any other value. Write its name without brackets: `tryWork(buyCake)`. Inside, `work()` runs it. So the try and catch are written once, and work for every job.',
    },
    {
      kind: 'text',
      heading: 'One helper for all transactions',
      body: 'Many database libraries have a helper of this kind. You hand it a function with your changes. It sends BEGIN, runs your function, and sends COMMIT. If your function throws an error, it sends ROLLBACK instead.\n\nSo nobody can forget the ROLLBACK. You will build a small model of such a helper below.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Never wait inside a transaction',
      body: 'While a transaction is open, others that want to change the same rows must wait for it. So keep it short. Never ask the user a question, or wait for a slow outside service, between BEGIN and COMMIT. Do that work before BEGIN or after COMMIT.',
    },
    {
      kind: 'summary',
      points: [
        'A transaction groups changes so they all happen, or none do. BEGIN starts it, COMMIT keeps it, ROLLBACK undoes it.',
        'ACID: Atomic (all or nothing), Consistent (rules still hold), Isolated (nobody sees unfinished work), Durable (committed changes survive a crash).',
        'In PostgreSQL, one error spoils the whole transaction. Only ROLLBACK gets you out.',
        'In app code, send COMMIT at the end of try, and ROLLBACK in catch.',
        'Keep transactions short. Never wait for a person or a slow service inside one.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Running changes that belong together one by one, without BEGIN.', why: 'Each statement commits on its own. A crash between them leaves half the work saved.', fix: 'Put the changes between BEGIN and COMMIT.' },
    { mistake: 'Catching an error but never sending ROLLBACK.', why: 'The transaction stays open and spoiled. Everything your app sends through it next is refused.', fix: 'Always send ROLLBACK in catch, then pass the error on.' },
    { mistake: 'Waiting for the user, or a slow service, while the transaction is open.', why: 'Other transactions that need the same rows have to wait as well. The whole app slows down.', fix: 'Do the slow work before BEGIN or after COMMIT.' },
  ],
  realWorld: [
    'Banks move money between accounts inside one transaction, so a crash can never lose any of it.',
    'A shop saves an order in one transaction: the order, its items and the lower stock appear all together.',
    'Many database libraries offer a helper that sends BEGIN, COMMIT and ROLLBACK for you, around your own function.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'first-draft',
      title: 'Warm-Up: Draft, Keep, Undo',
      brief: 'Write the three small parts of a transaction. This is a model in plain JavaScript, with objects instead of a database.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `return Object.assign({}, data);`.',
        'Job 2: the target comes first: `Object.assign(data, draft);`.',
        'Job 3: inside try, write `work();` and then `return "COMMIT";`. Inside catch, write `return "ROLLBACK";`.',
      ],
      starterCode: `// 1. Like BEGIN: give back a copy of data, to work on.
function makeDraft(data) {

}

// 2. Like COMMIT: copy every value of draft into data.
function keep(data, draft) {

}

// 3. Run the function that was handed over: work();
//    If it finishes, give back "COMMIT".
//    If it throws an error, give back "ROLLBACK".
function outcome(work) {

}

// Try it:
const accounts = { ada: 100, bo: 50 };
console.log(makeDraft(accounts));
console.log(outcome(() => { throw new Error("Crash!"); }));
`,
      tests: [
        beCheck('t1', 'The draft holds the same values', 'gave("makeDraft", makeDraft({ ada: 100, bo: 50 }), { ada: 100, bo: 50 });'),
        beCheck('t2', 'Changing the draft leaves the original alone', 'const data = { ada: 100 }; const draft = makeDraft(data); must(draft !== undefined, "makeDraft gave back undefined. Is there a return?"); draft.ada = 1; must(data.ada === 100, "The original changed too. makeDraft gave back the same object, not a copy.");'),
        beCheck('t3', 'keep copies the draft into the original', 'const data = { ada: 100, bo: 50 }; keep(data, { ada: 70, bo: 80 }); same("The original object", data, { ada: 70, bo: 80 });'),
        beCheck('t4', 'Work that finishes gives "COMMIT"', 'let calls = 0; const got = outcome(() => { calls = calls + 1; }); must(calls > 0, "The function that was handed over never ran."); gave("outcome", got, "COMMIT");'),
        beCheck('t5', 'Work that throws an error gives "ROLLBACK"', 'let got; try { got = outcome(() => { throw new Error("Crash!"); }); } catch (e) { must(false, "The error escaped from outcome. Catch it."); } gave("outcome", got, "ROLLBACK");'),
      ],
      solution: `function makeDraft(data) {
  return Object.assign({}, data);
}

function keep(data, draft) {
  Object.assign(data, draft);
}

function outcome(work) {
  try {
    work();
    return "COMMIT";
  } catch (error) {
    return "ROLLBACK";
  }
}

const accounts = { ada: 100, bo: 50 };
console.log(makeDraft(accounts));
console.log(outcome(() => { throw new Error("Crash!"); }));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'debug',
      id: 'vanishing-money',
      title: 'The Vanishing 30',
      brief: 'A failed payment made money disappear. Read the ticket and the evidence, then fix `payBo` so a failure changes nothing at all.',
      difficulty: 2,
      xp: 150,
      hints: [
        'Look at the order of the lines. What has already happened when the error is thrown?',
        'Work like a transaction: make a draft with `Object.assign({}, accounts)` and change only the draft.',
        'Copy the draft back with `Object.assign(accounts, draft)` as the very last line. That is your COMMIT.',
      ],
      ticket: {
        title: 'BANK-311: Money vanished after a failed payment',
        reporter: 'Customer support',
        severity: 'critical',
        body: 'Ada tried to send 30 to Bo. The app said "Bo\'s account is closed". But Ada\'s balance still dropped from 100 to 70, and Bo got nothing. 30 is missing.',
      },
      evidence: [
        { label: 'Error shown to Ada', content: 'Error: Bo\'s account is closed' },
        { label: 'Balances before and after', content: 'Before:          ada 100, bo 50   (total 150)\nAfter the error: ada 70,  bo 50   (total 120)' },
      ],
      buggyCode: '// accounts looks like { ada: 100, bo: 50, boIsOpen: true }\n// payBo moves money from Ada to Bo.\nfunction payBo(accounts, amount) {\n  accounts.ada = accounts.ada - amount;       // take it from Ada\n  if (accounts.boIsOpen === false) {\n    throw new Error("Bo\'s account is closed");\n  }\n  accounts.bo = accounts.bo + amount;         // give it to Bo\n}\n',
      tests: [
        beCheck('t1', 'A normal payment of 30 leaves Ada with 70 and Bo with 80', 'const a = { ada: 100, bo: 50, boIsOpen: true }; payBo(a, 30); same("Ada\'s balance", a.ada, 70); same("Bo\'s balance", a.bo, 80);'),
        beCheck('t2', 'Paying a closed account still reports an error', 'const a = { ada: 100, bo: 50, boIsOpen: false }; let failed = false; try { payBo(a, 30); } catch (error) { failed = true; } must(failed, "Bo\'s account is closed, but no error was thrown.");'),
        beCheck('t3', 'After a failed payment, Ada still has 100 and Bo still has 50', 'const a = { ada: 100, bo: 50, boIsOpen: false }; try { payBo(a, 30); } catch (error) {} same("After the failed payment, Ada\'s balance", a.ada, 100); same("After the failed payment, Bo\'s balance", a.bo, 50);'),
        beCheck('t4', 'Two good payments in a row add up correctly', 'const a = { ada: 100, bo: 50, boIsOpen: true }; payBo(a, 10); payBo(a, 20); same("After paying 10 and 20, Ada\'s balance", a.ada, 70); same("After paying 10 and 20, Bo\'s balance", a.bo, 80);'),
      ],
      rootCause: 'The money left Ada\'s account **before** the check that could fail. When the error was thrown, the first change had already happened, and nothing undid it.\n\nThe fix works like a transaction. All changes go to a draft copy. Only the last line copies the draft back, like COMMIT. If anything fails before that, the real accounts were never touched, like ROLLBACK.\n\nMoving the check to the top also passes here. But you cannot check in advance for every failure, such as a crash. A transaction covers them all.',
      solution: '// accounts looks like { ada: 100, bo: 50, boIsOpen: true }\n// payBo moves money from Ada to Bo.\nfunction payBo(accounts, amount) {\n  const draft = Object.assign({}, accounts);  // like BEGIN: work on a copy\n  draft.ada = draft.ada - amount;\n  if (draft.boIsOpen === false) {\n    throw new Error("Bo\'s account is closed"); // the real accounts were never touched\n  }\n  draft.bo = draft.bo + amount;\n  Object.assign(accounts, draft);             // like COMMIT: copy every change back\n}\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'transaction-lab',
      title: 'Build a Tiny Transaction',
      brief: 'Write `transaction(db, work)`: a small JavaScript model of BEGIN, COMMIT and ROLLBACK. The changes in `work` must be kept only if it finishes without an error.',
      difficulty: 3,
      xp: 160,
      hints: [
        'Start with `const draft = Object.assign({}, db);` and call `work(draft)`, never `work(db)`.',
        'Put `work(draft)` inside `try`. After it, copy the draft back and return "COMMIT".',
        'In `catch`, do not touch db at all. Just return "ROLLBACK".',
      ],
      starterCode: '// A small model of a database transaction, in plain JavaScript.\n// db is an object of values, such as { ada: 100, bo: 50 }.\n// work is a function that changes the object it is given.\n// It may throw an error halfway through.\n//\n// transaction(db, work) must:\n// 1. Make a copy: const draft = Object.assign({}, db);   (like BEGIN)\n// 2. Call work(draft) inside try.\n// 3. If work finishes, copy the changes back with Object.assign(db, draft),\n//    then give back "COMMIT".\n// 4. If work throws an error, leave db exactly as it was,\n//    and give back "ROLLBACK".\nfunction transaction(db, work) {\n  // your code here\n}\n\nconst accounts = { ada: 100, bo: 50 };\nconst result = transaction(accounts, (data) => {\n  data.ada = data.ada - 30;\n  throw new Error("Crash halfway!");\n});\nconsole.log(result, accounts.ada, accounts.bo);\n',
      tests: [
        beCheck('t1', 'When work finishes, its changes are kept and the result is "COMMIT"', 'const db = { ada: 100, bo: 50 }; const r = transaction(db, (d) => { d.ada = d.ada - 30; d.bo = d.bo + 30; }); gave("transaction", r, "COMMIT"); same("db", db, { ada: 70, bo: 80 });'),
        beCheck('t2', 'When work fails after one change, nothing is kept and the result is "ROLLBACK"', 'const db = { ada: 100, bo: 50 }; let r; try { r = transaction(db, (d) => { d.ada = d.ada - 30; throw new Error("Crash"); }); } catch (e) { must(false, "The error escaped from transaction. Catch it."); } gave("transaction", r, "ROLLBACK"); same("db", db, { ada: 100, bo: 50 });'),
        beCheck('t3', 'When work fails after two changes, both are undone', 'const db = { ada: 100, bo: 50 }; const r = transaction(db, (d) => { d.ada = 0; d.bo = 0; throw new Error("Crash"); }); gave("transaction", r, "ROLLBACK"); same("db", db, { ada: 100, bo: 50 });'),
        beCheck('t4', 'The original object itself holds the committed change', 'const db = { ada: 100 }; transaction(db, (d) => { d.ada = 1; }); same("db.ada", db.ada, 1);'),
        beCheck('t5', 'work is called exactly once', 'let calls = 0; transaction({ ada: 1 }, () => { calls = calls + 1; }); must(calls === 1, "work ran " + calls + " times. It should run once.");'),
        beCheck('t6', 'A new value added by work is kept on COMMIT', 'const db = { ada: 100 }; transaction(db, (d) => { d.cy = 10; }); same("db", db, { ada: 100, cy: 10 });'),
      ],
      solution: 'function transaction(db, work) {\n  const draft = Object.assign({}, db);   // like BEGIN\n  try {\n    work(draft);\n    Object.assign(db, draft);            // like COMMIT\n    return "COMMIT";\n  } catch (error) {\n    return "ROLLBACK";                   // db was never touched\n  }\n}\n\nconst accounts = { ada: 100, bo: 50 };\nconst result = transaction(accounts, (data) => {\n  data.ada = data.ada - 30;\n  throw new Error("Crash halfway!");\n});\nconsole.log(result, accounts.ada, accounts.bo);\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'transactions-check',
      title: 'All or Nothing',
      brief: 'Predict what the database keeps after each transaction.',
      difficulty: 2,
      xp: 110,
      passThreshold: 0.8,
      hints: ['Only COMMIT keeps changes. Anything unfinished is undone.', 'In PostgreSQL, after an error, nothing more runs until ROLLBACK.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'Before this runs, Ada has 100 and Bo has 50. What do they have afterwards?',
          code: 'BEGIN;\nUPDATE accounts SET balance = balance - 30 WHERE id = 1;  -- Ada\nUPDATE accounts SET balance = balance + 30 WHERE id = 2;  -- Bo\nROLLBACK;',
          codeLanguage: 'sql',
          options: [
            { id: 'a', text: 'Ada 100, Bo 50' },
            { id: 'b', text: 'Ada 70, Bo 80', feedback: 'That would need COMMIT. ROLLBACK undoes every change since BEGIN.' },
            { id: 'c', text: 'Ada 70, Bo 50', feedback: 'ROLLBACK undoes all the changes, not just the last one.' },
          ],
          correct: ['a'],
          explanation: 'ROLLBACK ends the transaction and undoes everything since BEGIN. The balances are just as they were.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'Inside a transaction, the first UPDATE takes 30 from Ada. Then the machine loses power, before COMMIT. What does the database hold after it restarts?',
          options: [
            { id: 'a', text: 'Ada still has her 30. An unfinished transaction is undone.' },
            { id: 'b', text: 'Ada has lost 30, because the first UPDATE ran.', feedback: 'It ran, but it was never committed. Unfinished work does not survive a restart.' },
            { id: 'c', text: 'The database finishes the transfer by itself.', feedback: 'The database never guesses what you meant. Without COMMIT, nothing is kept.' },
          ],
          correct: ['a'],
          explanation: 'Atomic means all or nothing. A transaction that never reached COMMIT leaves no trace.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'COMMIT reports success. One second later, the power fails. After the restart, is the change still there?',
          options: [
            { id: 'a', text: 'Yes. It was written to the write-ahead log on disk before COMMIT reported success.' },
            { id: 'b', text: 'No. Changes are only safe after a few minutes.', feedback: 'There is no waiting time. Durable means safe as soon as COMMIT reports success.' },
            { id: 'c', text: 'Only if nobody else was using the database.', feedback: 'Other users make no difference to whether a committed change survives.' },
          ],
          correct: ['a'],
          explanation: 'That is the D in ACID: Durable. The database notes the change on disk first, then says "done".',
        },
        {
          id: 'q4', type: 'choice', style: 'code-reading',
          prompt: 'In PostgreSQL, what happens after the error?',
          code: 'BEGIN;\nUPDATE accounts SET balance = balance - 30 WHERE id = 1;\nSELECT 1 / 0;    -- ERROR:  division by zero\nUPDATE accounts SET balance = balance + 30 WHERE id = 2;\nCOMMIT;',
          codeLanguage: 'sql',
          options: [
            { id: 'a', text: 'The second UPDATE is refused, and COMMIT rolls everything back. Neither balance changes.' },
            { id: 'b', text: 'The second UPDATE runs, and COMMIT saves both changes.', feedback: 'After an error, PostgreSQL refuses every statement until the transaction ends.' },
            { id: 'c', text: 'COMMIT saves just the first UPDATE.', feedback: 'A transaction is all or nothing. COMMIT on a spoiled transaction rolls it back.' },
          ],
          correct: ['a'],
          explanation: 'One error spoils the whole transaction. PostgreSQL refuses the rest, and turns the final COMMIT into a ROLLBACK.',
        },
        {
          id: 'q5', type: 'choice', style: 'code-reading',
          prompt: 'What is wrong with this app code?',
          code: 'db.run("BEGIN");\ntry {\n  db.run("UPDATE accounts SET balance = balance - 30 WHERE id = 1");\n  db.run("UPDATE accounts SET balance = balance + 30 WHERE id = 2");\n  db.run("COMMIT");\n} catch (error) {\n  console.log("Transfer failed");\n}',
          options: [
            { id: 'a', text: 'After an error, it never sends ROLLBACK. The spoiled transaction stays open, and later statements are refused.' },
            { id: 'b', text: 'COMMIT should come before the UPDATEs.', feedback: 'COMMIT ends the transaction, so it must come after the changes.' },
            { id: 'c', text: 'Nothing. The database rolls back by itself as soon as the error happens.', feedback: 'In PostgreSQL, the transaction stays open, refusing everything, until ROLLBACK arrives.' },
          ],
          correct: ['a'],
          explanation: 'The catch block must send ROLLBACK. Then it should pass the error on, so the rest of the app knows the transfer failed.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'An app sends BEGIN, changes a stock row, then shows "Are you sure?" and waits for the user to click. What is the problem?',
          options: [
            { id: 'a', text: 'The transaction stays open while the user thinks. Others that want to change that row must wait.' },
            { id: 'b', text: 'Nothing, as long as the user clicks within a minute.', feedback: 'Even a few seconds is a long time for every other transaction that needs the row.' },
            { id: 'c', text: 'The change is lost if the user is slow.', feedback: 'It is not lost. The problem is everyone else waiting.' },
          ],
          correct: ['a'],
          explanation: 'Keep transactions short. Ask the question first, then BEGIN, make the change and COMMIT straight away.',
        },
      ],
    },
  ],
  masteryRequires: ['transaction-lab', 'transactions-check'],
};

/* ================================================================== */
/* db.concurrency                                                       */
/* ================================================================== */

const concurrency: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Predict when a transaction has to wait for a row lock, and when it does not.' },
    { id: 'o2', text: 'Explain how a deadlock forms, and what the database does about it.' },
    { id: 'o3', text: 'Prevent deadlocks by locking rows in the same order every time.' },
    { id: 'o4', text: 'Spot a hot row that makes every transaction wait its turn.' },
  ],
  newTerms: [
    { term: 'concurrency', plain: 'Many things happening at the same time. In a database, many transactions run at once.' },
    { term: 'lock', plain: 'A mark the database puts on a row while a transaction changes it. Other transactions that want to change that row must wait.', concept: 'locks' },
    { term: 'snapshot', plain: 'The picture of committed data that a query reads. Changes that others have not committed yet are not in it.', concept: 'snapshot' },
    { term: 'MVCC', plain: 'Multi-version concurrency control. The database keeps the old version of a changed row, so readers can still read it while a writer works.', concept: 'mvcc' },
    { term: 'FOR UPDATE', plain: 'Words added to the end of a SELECT. They lock the rows it finds, as if you were about to change them.', concept: 'locks' },
    { term: 'deadlock', plain: 'Two transactions each waiting for a lock the other one holds. Neither can ever go on, so the database stops one.', concept: 'locks' },
    { term: 'retry', plain: 'Running the whole transaction again, from BEGIN, after the database stopped it.' },
    { term: 'hot row', plain: 'A single row that very many transactions want to change, such as one shared counter.' },
    { term: 'PostgreSQL', plain: 'A popular free relational database. These lessons point out where it behaves in its own way.', concept: 'postgres' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Locks are like tools in a shared workshop',
      intro: 'In a shared workshop there is one hammer and one wrench. Whoever holds a tool uses it, and the others wait. Rows in a database work the same way.',
      pairs: [
        { icon: '🔨', everyday: 'Picking up the hammer to use it', idea: 'An UPDATE puts a [[lock]] on the row it changes' },
        { icon: '⏳', everyday: 'A friend who needs the hammer waits beside you', idea: 'A second transaction waits for the lock' },
        { icon: '🔙', everyday: 'You hand it back only when the whole job is done', idea: 'Locks are released at COMMIT or ROLLBACK' },
        { icon: '📷', everyday: 'Anyone can look at a photo of the finished work, without waiting', idea: 'A plain SELECT reads a [[snapshot]] and does not wait' },
        { icon: '🔧', everyday: 'You hold the hammer and want the wrench. Your friend holds the wrench and wants the hammer.', idea: 'A [[deadlock]]' },
      ],
      limits: 'In a workshop you could hand a tool back early. A database keeps a row locked until the transaction ends. And two friends might wait forever, but the database notices a deadlock and stops one transaction.',
    },
    {
      kind: 'text',
      heading: 'Many transactions at once',
      body: 'A busy app runs many transactions at the same moment. This is called [[concurrency]]. Most of the time, they touch different rows and never meet.\n\nBut sometimes two transactions want the same row. The database must stop them from mixing up their changes. Its main tool is the [[lock]].',
    },
    {
      kind: 'text',
      heading: 'Writers lock the rows they change',
      body: 'An UPDATE locks every row it changes. Deleting a row locks it too. The lock stays until the transaction ends, with COMMIT or ROLLBACK. Other rows are not affected.\n\nA second transaction that wants to change a locked row must wait. As soon as the first one ends, the second goes on. By default, it then works on the new, committed value. So two updates like `balance = balance - 30` both count.',
    },
    {
      kind: 'text',
      heading: 'Readers do not wait',
      body: 'In [[PostgreSQL]], a plain SELECT does not wait for row locks. It reads a [[snapshot]]: the last committed version of each row.\n\nThis works thanks to [[MVCC]]. When a row changes, PostgreSQL keeps the old version for as long as someone may need it. Readers read the old version, and the writer works on the new one. Neither waits for the other.',
    },
    {
      kind: 'sequence',
      heading: 'A lock makes a writer wait, but not a reader',
      intro: 'Ada\'s account (row 1) holds 100. Two transactions want to change it, and a report wants to read it.',
      lanes: [
        { id: 't1', label: 'Transaction 1', icon: '📘', sub: 'Ada pays 30' },
        { id: 't2', label: 'Transaction 2', icon: '📗', sub: 'Ada gets 20 back' },
        { id: 'report', label: 'Report', icon: '📖', sub: 'only reads' },
        { id: 'db', label: 'Database', icon: '🗄️', sub: 'keeps the locks' },
      ],
      steps: [
        { from: 't1', to: 'db', label: 'BEGIN; take 30 from row 1', note: 'Transaction 1 changes Ada\'s row. The database locks row 1 until transaction 1 ends.' },
        { from: 't2', to: 'db', label: 'Add 20 to row 1', note: 'Transaction 2 wants the same row. It is locked, so transaction 2 waits.', tone: 'bad' },
        { from: 'report', to: 'db', label: 'SELECT row 1', note: 'A plain SELECT does not wait for the lock. It reads the snapshot of committed data.' },
        { from: 'db', to: 'report', label: '100', note: 'Transaction 1 has not committed yet, so the report still sees 100.', tone: 'good' },
        { from: 't1', to: 'db', label: 'COMMIT', note: 'Ada now has 70, for everyone. The lock on row 1 is released.' },
        { from: 'db', to: 't2', label: 'Done: Ada has 90', note: 'Transaction 2 goes on at once. It adds 20 to the new value, 70, so Ada ends with 90.', tone: 'good' },
      ],
    },
    {
      kind: 'trace',
      heading: 'A list of locks',
      intro: 'A small model in plain JavaScript. The database notes which transaction holds which row. T1 and T2 are short for transaction 1 and transaction 2.',
      code: `const locks = {};
function ask(row, who) {
  if (locks[row] === undefined) {
    locks[row] = who;
    return who + " goes ahead";
  }
  return who + " waits for " + locks[row];
}
console.log(ask("row1", "T1"));
console.log(ask("row1", "T2"));
console.log(ask("row2", "T2"));
delete locks["row1"];
console.log(ask("row1", "T2"));`,
      steps: [
        { line: 1, say: 'Nobody holds a lock yet. The list is an empty object.', vars: { locks: '{}' } },
        { line: 3, say: 'T1 wants to change row1. `locks[row]` looks up the entry whose name is in `row`. There is none, so the row is free.', vars: { locks: '{}', row: '"row1"', who: '"T1"' } },
        { line: 4, say: 'Note that T1 holds row1 now.', vars: { locks: '{ row1: "T1" }', row: '"row1"', who: '"T1"' } },
        { line: 9, say: 'T1 can work on the row.', vars: { locks: '{ row1: "T1" }' }, out: 'T1 goes ahead' },
        { line: 10, say: 'T2 wants the same row. The list says T1 has it, so T2 must wait.', vars: { locks: '{ row1: "T1" }' }, out: 'T2 waits for T1' },
        { line: 11, say: 'A different row is free. Locks on one row do not affect the others.', vars: { locks: '{ row1: "T1", row2: "T2" }' }, out: 'T2 goes ahead' },
        { line: 12, say: 'T1 sends COMMIT, so its lock is released. `delete` takes an entry out of an object.', vars: { locks: '{ row2: "T2" }' } },
        { line: 13, say: 'Now T2 gets row1 as well.', vars: { locks: '{ row2: "T2", row1: "T2" }' }, out: 'T2 goes ahead' },
      ],
    },
    {
      kind: 'text',
      heading: 'Locking rows you only read: FOR UPDATE',
      body: 'Sometimes you read a row, decide something in your app, then change the row. A plain SELECT takes no lock. Another transaction could change the row while you are still deciding.\n\nAdd [[FOR UPDATE]] to the end of the SELECT. It locks the rows it finds, exactly as an UPDATE would. Other writers must wait until you COMMIT.',
    },
    {
      kind: 'code',
      heading: 'Read, decide, then change',
      language: 'sql',
      code: 'BEGIN;\nSELECT balance FROM accounts WHERE id = 1 FOR UPDATE;   -- lock Ada\'s row: she has 100\n-- the app checks: is 100 enough to pay 30? Yes.\nUPDATE accounts SET balance = balance - 30 WHERE id = 1;\nCOMMIT;                                                 -- the lock is released',
      caption: 'Between the SELECT and COMMIT, nobody else can change Ada\'s row. Plain SELECTs from others still read it without waiting.',
    },
    {
      kind: 'text',
      heading: 'Deadlocks: waiting in a circle',
      body: 'Locks bring a new danger. Transaction 1 locks row A, then wants row B. Meanwhile, transaction 2 has locked row B, and now wants row A. Each one waits for the other, forever.\n\nThis is a [[deadlock]]. PostgreSQL watches for it. When a transaction has waited about one second, the database checks who is waiting for whom. If it finds a circle, it stops one transaction with an error. That transaction is rolled back, and the other one goes on.',
    },
    {
      kind: 'sequence',
      heading: 'Two transfers in opposite directions',
      intro: 'Ada (row 1) pays Bo 30. At the same moment, Bo (row 2) pays Ada 10. Each transfer changes its payer\'s row first.',
      lanes: [
        { id: 't1', label: 'Transaction 1', icon: '📘', sub: 'Ada pays Bo' },
        { id: 't2', label: 'Transaction 2', icon: '📗', sub: 'Bo pays Ada' },
        { id: 'db', label: 'Database', icon: '🗄️', sub: 'keeps the locks' },
      ],
      steps: [
        { from: 't1', to: 'db', label: 'Change row 1 (Ada)', note: 'Transaction 1 takes 30 from Ada. It now holds the lock on row 1.' },
        { from: 't2', to: 'db', label: 'Change row 2 (Bo)', note: 'Transaction 2 takes 10 from Bo. It now holds the lock on row 2.' },
        { from: 't1', to: 'db', label: 'Change row 2 (Bo)', note: 'Transaction 1 wants to pay Bo. Row 2 is locked by transaction 2, so it waits.', tone: 'bad' },
        { from: 't2', to: 'db', label: 'Change row 1 (Ada)', note: 'Transaction 2 wants to pay Ada. Row 1 is locked by transaction 1. Now each waits for the other.', tone: 'bad' },
        { from: 'db', label: 'Finds the circle', note: 'After about a second of waiting, PostgreSQL checks who waits for whom. 1 waits for 2, and 2 waits for 1.' },
        { from: 'db', to: 't1', label: 'ERROR: deadlock detected', note: 'Transaction 1 waited first, so its check runs first. PostgreSQL stops it and rolls back its change to Ada. You cannot choose which one it picks.', tone: 'bad' },
        { from: 'db', to: 't2', label: 'Done: row 1 changed', note: 'Transaction 2 gets row 1 and can COMMIT. The app behind transaction 1 should now retry it.', tone: 'good' },
      ],
    },
    {
      kind: 'trace',
      heading: 'How to find a circle',
      intro: 'A small model of the database\'s check. Each entry says who waits for whom. Start at one transaction, and follow the arrows.',
      code: `const waitsFor = { T1: "T2", T2: "T3", T3: "T1" };
let current = waitsFor["T1"];
console.log(current);
current = waitsFor[current];
console.log(current);
current = waitsFor[current];
console.log(current);
console.log(current === "T1");`,
      steps: [
        { line: 1, say: 'Three transactions: T1 waits for T2, T2 waits for T3, and T3 waits for T1.', vars: { waitsFor: '{ T1: "T2", T2: "T3", T3: "T1" }' } },
        { line: 2, say: 'Start at T1. Who is it waiting for?', vars: { current: '"T2"' } },
        { line: 3, say: 'The first arrow leads to T2.', vars: { current: '"T2"' }, out: 'T2' },
        { line: 4, say: 'Move on: who is T2 waiting for?', vars: { current: '"T3"' } },
        { line: 5, say: 'The second arrow leads to T3.', vars: { current: '"T3"' }, out: 'T3' },
        { line: 6, say: 'And who is T3 waiting for?', vars: { current: '"T1"' } },
        { line: 7, say: 'The third arrow leads to T1.', vars: { current: '"T1"' }, out: 'T1' },
        { line: 8, say: 'We are back where we started, so this is a deadlock. A chain that ends somewhere would be harmless: the last one finishes, then the one before it.', vars: { current: '"T1"' }, out: 'true' },
      ],
    },
    {
      kind: 'steps',
      heading: 'Living with deadlocks',
      steps: [
        { title: 'Lock in the same order', detail: 'A deadlock needs two transactions that take the same rows in different orders. Agree on one order everywhere, such as the smaller id first. Then a circle cannot form.' },
        { title: 'Retry', detail: 'A transaction stopped by a deadlock has been rolled back, so nothing is half done. Your app can safely [[retry]] it, from BEGIN.' },
        { title: 'Keep transactions short', detail: 'The less time a transaction holds its locks, the less often others run into them.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Hot rows',
      body: 'Some designs make every transaction change the same row. For example, one row counts every order the shop has ever had. Each new order must lock it.\n\nThat row becomes a [[hot row]]. Transactions take turns on it, one at a time, however many the database could otherwise run together. Long transactions make it worse, because each one holds the lock for longer.\n\nThe fix is to avoid the shared row. Count the orders with a query when you need the number. Or split the count across several rows, and add them up when you read it.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Different orders cause deadlocks',
      body: 'A payment from Ada to Bo changes Ada\'s row first. A payment from Bo to Ada changes Bo\'s row first. Run both at once, and they can deadlock. Always change the account with the smaller id first, whichever way the money goes.',
    },
    {
      kind: 'summary',
      points: [
        'Many transactions run at once. An UPDATE locks the rows it changes until COMMIT or ROLLBACK.',
        'A second writer on a locked row waits. In PostgreSQL, plain readers do not wait: they read a snapshot of committed data.',
        'SELECT … FOR UPDATE locks the rows you read, so nobody changes them while you decide.',
        'A deadlock is two transactions waiting for each other. The database stops one. Retry it, and lock rows in the same order to prevent it.',
        'A hot row that every transaction changes makes them all take turns.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Changing the same rows in a different order in different parts of the app.', why: 'Two transactions can each grab one row and wait for the other. That is a deadlock.', fix: 'Pick one order, such as the smaller id first, and use it everywhere.' },
    { mistake: 'Treating a deadlock error as a crash, and showing it to the user.', why: 'The stopped transaction was rolled back cleanly. Running it again will most likely work.', fix: 'Retry the whole transaction a few times before giving up.' },
    { mistake: 'Reading a row with a plain SELECT, then changing it based on what you read.', why: 'A plain SELECT takes no lock. Another transaction can change the row in between.', fix: 'Use SELECT … FOR UPDATE inside the transaction, or make the change in one UPDATE.' },
  ],
  realWorld: [
    'Payment systems often lock both account rows, smaller id first, before they move any money.',
    'PostgreSQL reports each deadlock in its log, naming the statements that were waiting. That tells you which code to fix.',
    'A "views" counter on a popular page is a classic hot row. Many sites add up the views in batches instead.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'lock-list',
      title: 'Warm-Up: Keeper of the Locks',
      brief: 'Play the database: decide who must wait, hand out a lock, and take it back. This is a small model in plain JavaScript.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1 joins two questions: `return locks[row] !== undefined && locks[row] !== who;`.',
        'Job 2: `locks[row] = who;`.',
        'Job 3: `delete locks[row];`.',
      ],
      starterCode: `// locks says who holds which row, such as { row1: "T1" }.

// 1. Must "who" wait for this row? Give back true or false.
//    - Nobody holds it: false
//    - "who" holds it already: false
//    - Somebody else holds it: true
function mustWait(locks, row, who) {

}

// 2. Write down that "who" holds this row now.
function takeLock(locks, row, who) {

}

// 3. COMMIT: take the entry of this row out of the list.
function releaseLock(locks, row) {

}

// Try it:
const locks = { row1: "T1" };
console.log(mustWait(locks, "row1", "T2"));
releaseLock(locks, "row1");
console.log(mustWait(locks, "row1", "T2"));
`,
      tests: [
        beCheck('t1', 'A free row: nobody waits', 'gave("mustWait for a free row", mustWait({}, "row1", "T1"), false);'),
        beCheck('t2', 'A row held by T1: T2 must wait', 'gave("mustWait for T2", mustWait({ row1: "T1" }, "row1", "T2"), true);'),
        beCheck('t3', 'T1 does not wait for its own lock', 'gave("mustWait for T1 itself", mustWait({ row1: "T1" }, "row1", "T1"), false);'),
        beCheck('t4', 'takeLock writes down who holds the row', 'const list = { row1: "T1" }; takeLock(list, "row2", "T2"); same("The list", list, { row1: "T1", row2: "T2" });'),
        beCheck('t5', 'releaseLock removes this lock, and no other', 'const list = { row1: "T1", row2: "T2" }; releaseLock(list, "row1"); same("The list", list, { row2: "T2" });'),
      ],
      solution: `function mustWait(locks, row, who) {
  return locks[row] !== undefined && locks[row] !== who;
}

function takeLock(locks, row, who) {
  locks[row] = who;
}

function releaseLock(locks, row) {
  delete locks[row];
}

const locks = { row1: "T1" };
console.log(mustWait(locks, "row1", "T2"));
releaseLock(locks, "row1");
console.log(mustWait(locks, "row1", "T2"));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'deadlock-lab',
      title: 'Find the Circle',
      brief: 'Write the check a database runs to spot a deadlock: follow who waits for whom, and see if you come back to the start. Then write the rule that prevents deadlocks.',
      difficulty: 3,
      xp: 160,
      hints: [
        'Start with `let current = waitingFor(waits, name);`, then repeat: check current, then move on with `current = waitingFor(waits, current);`.',
        'Use a `for` loop that runs `waits.length` times. If it ends without finding name, give back false.',
        'For firstToLock, compare the two ids with `<` and give back `[idA, idB]` or `[idB, idA]`.',
      ],
      starterCode: '// A small model of how a database spots a deadlock.\n// Each entry says: this transaction waits for a lock that one holds.\nconst waits = [\n  { who: "T1", waitsFor: "T2" },\n  { who: "T2", waitsFor: "T1" },\n  { who: "T3", waitsFor: "T1" },\n];\n\n// Ready-made helper: who is name waiting for?\n// Gives back null if name is not waiting for anyone.\nfunction waitingFor(waits, name) {\n  for (const w of waits) {\n    if (w.who === name) {\n      return w.waitsFor;\n    }\n  }\n  return null;\n}\n\n// 1. inDeadlock(waits, name): follow the arrows from name, one at a time.\n//    Start with: let current = waitingFor(waits, name);\n//    - If current is null, the chain has ended: give back false.\n//    - If current === name, you are back at the start: a deadlock. Give back true.\n//    - Otherwise move on: current = waitingFor(waits, current);\n//    Take at most waits.length steps. A circle that does not include\n//    name must not keep you going round forever.\nfunction inDeadlock(waits, name) {\n  // your code here\n}\n\n// 2. firstToLock(idA, idB): every transfer locks the smaller id first.\n//    Give back an array: [smaller, larger].\nfunction firstToLock(idA, idB) {\n  // your code here\n}\n\nconsole.log(inDeadlock(waits, "T1")); // true\nconsole.log(inDeadlock(waits, "T3")); // false: T3 waits, but it is not in the circle\nconsole.log(firstToLock(9, 4));       // [4, 9]\n',
      tests: [
        beCheck('t1', 'T1 and T2 waiting for each other: both are in a deadlock', 'const w = [{ who: "T1", waitsFor: "T2" }, { who: "T2", waitsFor: "T1" }]; gave("inDeadlock for T1", inDeadlock(w, "T1"), true); gave("inDeadlock for T2", inDeadlock(w, "T2"), true);'),
        beCheck('t2', 'A chain that ends (T1 waits for T2, T2 waits for T3) is not a deadlock', 'const w = [{ who: "T1", waitsFor: "T2" }, { who: "T2", waitsFor: "T3" }]; gave("inDeadlock for T1", inDeadlock(w, "T1"), false);'),
        beCheck('t3', 'A transaction that is not waiting is not in a deadlock', 'gave("inDeadlock for T2, which waits for nobody,", inDeadlock([{ who: "T1", waitsFor: "T2" }], "T2"), false); gave("inDeadlock with an empty list", inDeadlock([], "T1"), false);'),
        beCheck('t4', 'T3 waits for a transaction in a circle, but T3 itself is not in it', 'gave("inDeadlock for T3", inDeadlock([{ who: "T1", waitsFor: "T2" }, { who: "T2", waitsFor: "T1" }, { who: "T3", waitsFor: "T1" }], "T3"), false);'),
        beCheck('t5', 'A circle of three (T1 → T2 → T3 → T1) is a deadlock', 'gave("inDeadlock for T2", inDeadlock([{ who: "T1", waitsFor: "T2" }, { who: "T2", waitsFor: "T3" }, { who: "T3", waitsFor: "T1" }], "T2"), true);'),
        beCheck('t6', 'firstToLock puts the smaller id first, whichever order they come in', 'gave("firstToLock(9, 4)", firstToLock(9, 4), [4, 9]); gave("firstToLock(4, 9)", firstToLock(4, 9), [4, 9]);'),
      ],
      solution: 'const waits = [\n  { who: "T1", waitsFor: "T2" },\n  { who: "T2", waitsFor: "T1" },\n  { who: "T3", waitsFor: "T1" },\n];\n\nfunction waitingFor(waits, name) {\n  for (const w of waits) {\n    if (w.who === name) {\n      return w.waitsFor;\n    }\n  }\n  return null;\n}\n\nfunction inDeadlock(waits, name) {\n  let current = waitingFor(waits, name);\n  for (let step = 0; step < waits.length; step++) {\n    if (current === null) {\n      return false;\n    }\n    if (current === name) {\n      return true;\n    }\n    current = waitingFor(waits, current);\n  }\n  return false;\n}\n\nfunction firstToLock(idA, idB) {\n  if (idA < idB) {\n    return [idA, idB];\n  }\n  return [idB, idA];\n}\n\nconsole.log(inDeadlock(waits, "T1")); // true\nconsole.log(inDeadlock(waits, "T3")); // false: T3 waits, but it is not in the circle\nconsole.log(firstToLock(9, 4));       // [4, 9]\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'concurrency-check',
      title: 'Who Waits?',
      brief: 'Decide who waits for whom, and what the database does about it.',
      difficulty: 3,
      xp: 110,
      passThreshold: 0.8,
      hints: ['Writers lock the rows they change until COMMIT or ROLLBACK.', 'Plain SELECTs read a snapshot and never wait for row locks.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'Transaction 1 has changed Ada\'s row with an UPDATE. It has not committed yet. Transaction 2 now runs an UPDATE on the same row. What happens?',
          options: [
            { id: 'a', text: 'Transaction 2 waits until transaction 1 commits or rolls back.' },
            { id: 'b', text: 'Both updates run at the same moment.', feedback: 'Only one transaction may change a row at a time. The second waits for the lock.' },
            { id: 'c', text: 'Transaction 2 gets an error straight away.', feedback: 'It does not fail. It waits, then goes on when the lock is released.' },
            { id: 'd', text: 'Transaction 2 wipes out the change from transaction 1.', feedback: 'It waits instead. When it goes on, it works on the new value.' },
          ],
          correct: ['a'],
          explanation: 'The first UPDATE locked the row. Others that want to change it wait until the first transaction ends.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'Ada\'s committed balance is 100. In PostgreSQL, what does transaction 2 get?',
          code: '-- Transaction 1:\nBEGIN;\nUPDATE accounts SET balance = 70 WHERE id = 1;\n-- (not committed yet)\n\n-- Meanwhile, transaction 2:\nSELECT balance FROM accounts WHERE id = 1;',
          codeLanguage: 'sql',
          options: [
            { id: 'a', text: '100, straight away, without waiting' },
            { id: 'b', text: 'It waits for transaction 1, then gets 70', feedback: 'A plain SELECT does not wait for row locks. It reads the snapshot.' },
            { id: 'c', text: '70, straight away', feedback: 'Transaction 1 has not committed. Unfinished changes are never shown to others.' },
          ],
          correct: ['a'],
          explanation: 'Thanks to MVCC, the reader gets the last committed version, 100, without waiting for the writer.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'Transaction 1 has locked row A and is waiting for row B. Transaction 2 has locked row B and is waiting for row A. What does PostgreSQL do?',
          options: [
            { id: 'a', text: 'After about a second, it finds the circle and stops one of them with a "deadlock detected" error.' },
            { id: 'b', text: 'Nothing. Both wait forever.', feedback: 'PostgreSQL checks for circles of waiting transactions, and breaks them.' },
            { id: 'c', text: 'It stops both transactions.', feedback: 'Stopping one is enough to break the circle. The other goes on.' },
            { id: 'd', text: 'It merges the two transactions into one.', feedback: 'The database never merges transactions. It rolls one back.' },
          ],
          correct: ['a'],
          explanation: 'The stopped transaction is rolled back, and its locks are released. The other gets its row and carries on.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'Two parts of an app sometimes deadlock. One changes the orders row, then the stock row. The other changes the stock row, then the orders row. What is the best fix?',
          options: [
            { id: 'a', text: 'Make both parts change the rows in the same order.' },
            { id: 'b', text: 'Add a one-second pause between the two changes.', feedback: 'A pause only makes each transaction hold its lock longer. The circle can still form.' },
            { id: 'c', text: 'Send COMMIT after each change.', feedback: 'That stops the deadlock, but the two changes are no longer all or nothing.' },
          ],
          correct: ['a'],
          explanation: 'A deadlock needs two different orders. With one order everywhere, the second transaction simply waits at the first row.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept',
          prompt: 'Select ALL the statements about SELECT … FOR UPDATE that are true.',
          options: [
            { id: 'a', text: 'It locks the rows the SELECT finds, until the transaction ends.' },
            { id: 'b', text: 'Other transactions that want to change those rows must wait.' },
            { id: 'c', text: 'Other transactions cannot even run a plain SELECT on those rows.', feedback: 'Plain readers still read the snapshot, without waiting.' },
            { id: 'd', text: 'The lock is released as soon as the SELECT finishes.', feedback: 'Like every row lock, it stays until COMMIT or ROLLBACK.' },
          ],
          correct: ['a', 'b'],
          explanation: 'FOR UPDATE locks rows as if you had changed them. Writers wait until you finish. Plain readers do not.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'Every order runs `UPDATE stats SET total_orders = total_orders + 1 WHERE id = 1`. At busy times, checkout gets slow. Why?',
          options: [
            { id: 'a', text: 'Every order must lock that one row, so the orders take turns, one at a time.' },
            { id: 'b', text: 'Adding one is too slow to work out.', feedback: 'Adding one is instant. The waiting for the lock is what takes time.' },
            { id: 'c', text: 'The stats table has too many columns.', feedback: 'The size of the table is not the problem. Everyone wants the same row.' },
          ],
          correct: ['a'],
          explanation: 'It is a hot row. Count the orders when you need the number, or split the count across several rows.',
        },
      ],
    },
  ],
  masteryRequires: ['deadlock-lab', 'concurrency-check'],
};

/* ================================================================== */
/* db.isolation                                                         */
/* ================================================================== */

const isolation: Lesson = {
  estimatedMinutes: 55,
  objectives: [
    { id: 'o1', text: 'Name the anomalies (dirty, non-repeatable and phantom reads, lost updates, write skew) and spot them in a timeline.' },
    { id: 'o2', text: 'Predict what a transaction sees under READ COMMITTED and under REPEATABLE READ.' },
    { id: 'o3', text: 'Explain how PostgreSQL treats each of the four isolation levels.' },
    { id: 'o4', text: 'Write retry code for a transaction that fails with a serialization failure.' },
  ],
  newTerms: [
    { term: 'isolation level', plain: 'A setting for a transaction. It says how much the transaction may notice of other transactions\' work while it runs.', concept: 'isolation' },
    { term: 'anomaly', plain: 'A strange result that can only happen because two transactions ran at the same time.' },
    { term: 'dirty read', plain: 'Reading a change that another transaction has not committed yet. If it rolls back, you used a value that never really existed.', concept: 'isolation' },
    { term: 'non-repeatable read', plain: 'Reading the same row twice in one transaction and getting two different values. Another transaction committed a change in between.', concept: 'isolation' },
    { term: 'phantom read', plain: 'Running the same search twice in one transaction and finding new rows the second time. Another transaction added them in between.', concept: 'isolation' },
    { term: 'lost update', plain: 'Two transactions change the same row, and one change silently wipes out the other.', concept: 'lost-update' },
    { term: 'write skew', plain: 'Two transactions read the same facts, then each changes a different row. Each change is fine alone, but together they break a rule.', concept: 'serialization-failure' },
    { term: 'serialization failure', plain: 'The error (code 40001) PostgreSQL gives when it stops a transaction to keep its isolation level\'s rules. Run the whole transaction again.', concept: 'serialization-failure' },
    { term: 'PostgreSQL', plain: 'A popular free relational database. These lessons point out where it behaves in its own way.', concept: 'postgres' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Isolation levels are like live news and the morning paper',
      intro: 'You can follow the news two ways. Live news always shows the latest story. The morning paper shows one moment, and stays the same all day.',
      pairs: [
        { icon: '📺', everyday: 'Live news: each time you look, you see the latest finished story', idea: 'READ COMMITTED: each statement sees the latest committed data' },
        { icon: '📰', everyday: 'This morning\'s paper says the same thing all day', idea: 'REPEATABLE READ: one snapshot for the whole transaction' },
        { icon: '✏️', everyday: 'Reporters\' drafts that never reach you', idea: 'Uncommitted changes: PostgreSQL never shows them, so a [[dirty read]] cannot happen' },
        { icon: '⚖️', everyday: 'A referee who cancels a move that broke the rules', idea: 'SERIALIZABLE stops a transaction whose result could not happen one at a time' },
        { icon: '🔁', everyday: 'Playing the move again', idea: 'Your app runs the transaction again' },
      ],
      limits: 'Everyone gets the same morning paper. In a database, each transaction gets its own snapshot, at its own moment. And this referee is careful: it sometimes cancels a move that would have been fine.',
    },
    {
      kind: 'text',
      heading: 'How isolated is isolated?',
      body: 'The I in ACID means transactions should not disturb each other. Perfect isolation would make them behave as if they ran one after another.\n\nThat is safe, but costly: transactions would wait, or be stopped, more often. So databases let you choose. An [[isolation level]] says how much one transaction may notice of others while it runs.',
    },
    {
      kind: 'text',
      heading: 'What can go wrong',
      body: 'Weaker levels allow some strange results. Each kind is called an [[anomaly]]. Every anomaly needs two transactions running at the same time. Here they are called T1 and T2.',
    },
    {
      kind: 'steps',
      heading: 'The anomalies',
      steps: [
        { title: 'Dirty read', detail: 'T1 sees a change that T2 has not committed. If T2 then rolls back, T1 has used a value that never really existed. That is a [[dirty read]].' },
        { title: 'Non-repeatable read', detail: 'T1 reads a row. T2 changes that row and commits. T1 reads it again, in the same transaction, and gets a different value. That is a [[non-repeatable read]].' },
        { title: 'Phantom read', detail: 'T1 searches, say for all orders over 100. T2 adds a matching order and commits. T1 runs the same search and finds an extra row. That is a [[phantom read]].' },
        { title: 'Lost update', detail: 'T1 and T2 both read a stock of 5, and both write 4. Two items were sold, but one change was silently lost. That is a [[lost update]].' },
        { title: 'Write skew', detail: 'T1 and T2 read the same facts, then each changes a different row. Each change is fine alone, but together they break a rule. That is [[write skew]].' },
      ],
    },
    {
      kind: 'text',
      heading: 'The four levels',
      body: 'The SQL standard names four levels, from weakest to strongest. You choose one for each transaction. Here is what each one allows in [[PostgreSQL]].',
    },
    {
      kind: 'code',
      heading: 'Which anomalies can happen?',
      language: 'text',
      code: 'In PostgreSQL 16:   dirty   non-repeatable   phantom   lost     write\n                    read    read             read      update   skew\nREAD UNCOMMITTED    no      yes              yes       yes      yes\nREAD COMMITTED      no      yes              yes       yes      yes\nREPEATABLE READ     no      no               no        no       yes\nSERIALIZABLE        no      no               no        no       no',
      caption: 'PostgreSQL never shows uncommitted data, so READ UNCOMMITTED behaves just like READ COMMITTED. Its REPEATABLE READ also stops phantom reads, which the standard would allow.',
    },
    {
      kind: 'text',
      heading: 'READ COMMITTED: the default',
      body: 'PostgreSQL uses READ COMMITTED unless you ask for more. Each statement sees a fresh snapshot, taken when that statement starts.\n\nSo two SELECTs in one transaction can see different data, if someone committed in between. For many everyday transactions, that is fine.',
    },
    {
      kind: 'text',
      heading: 'REPEATABLE READ: one snapshot',
      body: 'REPEATABLE READ takes one snapshot, when the transaction runs its first query. Every statement after that sees the same data, however long the transaction lasts.\n\nWhat if T1 tries to change a row that T2 changed and committed after T1\'s snapshot? PostgreSQL stops T1 with a [[serialization failure]]: "could not serialize access due to concurrent update". That is how this level prevents lost updates.',
    },
    {
      kind: 'trace',
      heading: 'Two ways to read the same row',
      intro: 'A small model in plain JavaScript. `table` holds the committed data. The REPEATABLE READ transaction reads from a copy taken at its first query.',
      code: 'const table = { stock: 5 };\nconst snapshot = Object.assign({}, table);\nfunction readCommitted() {\n  return table.stock;\n}\nfunction repeatableRead() {\n  return snapshot.stock;\n}\nconsole.log("First read:", readCommitted(), repeatableRead());\ntable.stock = 4;\nconsole.log("Second read:", readCommitted(), repeatableRead());',
      steps: [
        { line: 1, say: 'The committed stock is 5.', vars: { table: '{ stock: 5 }' } },
        { line: 2, say: 'The REPEATABLE READ transaction runs its first query, so it takes its snapshot now: a copy of the committed data.', vars: { table: '{ stock: 5 }', snapshot: '{ stock: 5 }' } },
        { line: 3, say: 'READ COMMITTED always reads the latest committed value.', vars: { table: '{ stock: 5 }', snapshot: '{ stock: 5 }' } },
        { line: 6, say: 'REPEATABLE READ always reads its own snapshot.', vars: { table: '{ stock: 5 }', snapshot: '{ stock: 5 }' } },
        { line: 9, say: 'The first reads agree: both see 5.', vars: { table: '{ stock: 5 }', snapshot: '{ stock: 5 }' }, out: 'First read: 5 5' },
        { line: 10, say: 'Another transaction sells one cake and commits. The committed stock is now 4. The snapshot does not change.', vars: { table: '{ stock: 4 }', snapshot: '{ stock: 5 }' } },
        { line: 11, say: 'READ COMMITTED now sees 4: a non-repeatable read. REPEATABLE READ still sees 5.', vars: { table: '{ stock: 4 }', snapshot: '{ stock: 5 }' }, out: 'Second read: 4 5' },
      ],
    },
    {
      kind: 'code',
      heading: 'Choosing a level',
      language: 'sql',
      code: 'BEGIN ISOLATION LEVEL REPEATABLE READ;\nSELECT stock FROM products WHERE id = 1;   -- the snapshot is taken here\n-- every later statement sees the same snapshot\nCOMMIT;',
      caption: 'You can also send SET TRANSACTION ISOLATION LEVEL SERIALIZABLE; as the first statement after BEGIN.',
    },
    {
      kind: 'code',
      heading: 'Refused, instead of a lost update',
      language: 'sql',
      code: `-- A mug costs 10. T1 wants to add 2, and T2 wants to add 5.
T1: BEGIN ISOLATION LEVEL REPEATABLE READ;
T1: SELECT price FROM products WHERE id = 2;      -- 10
T2: UPDATE products SET price = 15 WHERE id = 2;  -- committed at once
T1: UPDATE products SET price = 12 WHERE id = 2;
--  ERROR:  could not serialize access due to concurrent update
T1: ROLLBACK;
-- T1 starts again from BEGIN. It now reads 15, and writes 17.`,
      caption: 'T1: and T2: only show who sends each line. They are not part of SQL. Without the error, T1 would have written 12, and the 5 from T2 would be lost.',
    },
    {
      kind: 'text',
      heading: 'SERIALIZABLE: as if one at a time',
      body: 'SERIALIZABLE is the strongest level. The result must be the same as running the transactions one after another, in some order.\n\nPostgreSQL does not make the transactions take turns for this. It lets them run, and watches what each one reads and writes. If the mix could not happen one at a time, it stops one of them. It even catches [[write skew]].',
    },
    {
      kind: 'sequence',
      heading: 'Write skew, caught by SERIALIZABLE',
      intro: 'The hospital rule: at least one doctor must be on call. Ali and Bea are both on call, and both want to go home. Each runs a SERIALIZABLE transaction.',
      lanes: [
        { id: 'ali', label: 'Ali\'s transaction', icon: '📘', sub: 'Dr Ali' },
        { id: 'bea', label: 'Bea\'s transaction', icon: '📗', sub: 'Dr Bea' },
        { id: 'db', label: 'Database', icon: '🗄️', sub: 'SERIALIZABLE' },
      ],
      steps: [
        { from: 'ali', to: 'db', label: 'How many on call?', note: 'Ali\'s app counts the doctors on call before letting her leave.' },
        { from: 'db', to: 'ali', label: '2', note: 'Two doctors are on call.' },
        { from: 'bea', to: 'db', label: 'How many on call?', note: 'At the same moment, Bea\'s app asks the same question.' },
        { from: 'db', to: 'bea', label: '2', note: 'Bea\'s transaction also sees two.' },
        { from: 'ali', to: 'db', label: 'Ali off call, COMMIT', note: 'Two is enough, so Ali\'s transaction takes her off call and commits.', tone: 'good' },
        { from: 'bea', to: 'db', label: 'Bea off call, COMMIT', note: 'Bea\'s app also saw two. Under REPEATABLE READ, this would commit too, and nobody would be on call.' },
        { from: 'db', to: 'bea', label: 'ERROR: could not serialize access', note: 'These two could not have run one after another with this result. PostgreSQL stops Bea\'s transaction with a serialization failure.', tone: 'bad' },
        { from: 'bea', to: 'db', label: 'Retry: count again', note: 'Bea\'s app runs the whole transaction again. Now it counts one doctor, so it does not let Bea leave.', tone: 'good' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Stronger levels need retry code',
      body: 'REPEATABLE READ and SERIALIZABLE do not just make things slower. They stop transactions with errors that have code 40001. That is normal, not a bug. Your app must catch the error and run the whole transaction again, from BEGIN.',
    },
    {
      kind: 'trace',
      heading: 'Running a transaction again',
      intro: 'A small model. `payOrder` stands for a whole transaction, from BEGIN to COMMIT. It is stopped once, then it works.',
      code: `let calls = 0;
function payOrder() {
  calls = calls + 1;
  if (calls === 1) {
    const error = new Error("could not serialize access");
    error.code = "40001";
    throw error;
  }
  return "paid";
}
for (let attempt = 1; attempt <= 3; attempt++) {
  try {
    console.log(payOrder());
    break;
  } catch (error) {
    console.log("Try", attempt, "failed:", error.code);
  }
}`,
      steps: [
        { line: 1, say: 'Count how often the transaction runs.', vars: { calls: '0' } },
        { line: 11, say: 'Allow at most three tries. This is the first.', vars: { calls: '0', attempt: '1' } },
        { line: 6, say: 'The database stops the transaction. An error is an object, so it can carry an extra property: the code.', vars: { calls: '1', attempt: '1' } },
        { line: 16, say: 'catch gets the error. The loop has not ended, so it simply goes round again.', vars: { calls: '1', attempt: '1' }, out: 'Try 1 failed: 40001' },
        { line: 13, say: 'The second try runs the whole transaction from the start. This time it works.', vars: { calls: '2', attempt: '2' }, out: 'paid' },
        { line: 14, say: '`break` ends the loop. Without it, the order would be paid again.', vars: { calls: '2', attempt: '2' } },
      ],
    },
    {
      kind: 'text',
      heading: 'Which errors deserve another try?',
      body: 'Look at the code of the error before you try again.\n\n- **Code 40001**: another transaction was in the way. A moment later, the same work will probably succeed. Try again.\n- **Any other error**, such as a wrong table name: it would fail every time. Throw the error on at once.\n\nAlso set a highest number of tries. If the last one fails too, throw its error on, so the rest of your app hears about it.\n\n(A deadlock has a code of its own, 40P01. It deserves another try as well.)',
    },
    {
      kind: 'summary',
      points: [
        'An isolation level decides how much a transaction notices of others. Weaker levels allow more anomalies.',
        'The anomalies are dirty reads, non-repeatable reads, phantom reads, lost updates and write skew.',
        'PostgreSQL\'s default is READ COMMITTED: each statement sees the latest committed data. Dirty reads never happen.',
        'REPEATABLE READ uses one snapshot for the whole transaction. SERIALIZABLE acts as if transactions ran one at a time.',
        'Stronger levels stop transactions with serialization failures (code 40001). Always be ready to run the transaction again.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Reading a value twice in one READ COMMITTED transaction, and expecting the same answer.', why: 'Each statement takes a new snapshot. Another transaction may commit in between.', fix: 'Use REPEATABLE READ when the transaction needs one steady view of the data.' },
    { mistake: 'Turning on SERIALIZABLE without any retry code.', why: 'Serialization failures are part of how it works. Without a retry, users just see errors.', fix: 'Catch errors with code 40001 and run the whole transaction again.' },
    { mistake: 'Running only the failed statement again.', why: 'The whole transaction was rolled back. What it read earlier may be out of date now.', fix: 'Start again from BEGIN, and read everything again.' },
  ],
  realWorld: [
    'Reports that add up many tables often use REPEATABLE READ, so every total comes from the same moment.',
    'Booking systems may use SERIALIZABLE for rules like "one booking per room per night", with retry code around it.',
    'Backup tools read the whole database in one snapshot, so the copy matches a single moment in time.',
  ],
  activities: [
    {
      kind: 'match',
      id: 'anomaly-match',
      title: 'Name That Anomaly',
      brief: 'Drop each story onto the anomaly it shows.',
      difficulty: 2,
      xp: 100,
      hints: [
        'Did T1 see something that was never committed? That is the dirty one.',
        'Same row, new value: non-repeatable read. Same search, new rows: phantom read.',
        'Both writes to one row, one vanishes: lost update. Different rows that together break a rule: write skew.',
      ],
      targets: [
        { id: 'dirty', label: 'Dirty read', detail: 'Saw uncommitted work' },
        { id: 'nonrep', label: 'Non-repeatable read', detail: 'Same row, new value' },
        { id: 'phantom', label: 'Phantom read', detail: 'Same search, new rows' },
        { id: 'lost', label: 'Lost update', detail: 'One change wipes out another' },
        { id: 'skew', label: 'Write skew', detail: 'Two fine changes break a rule together' },
      ],
      cards: [
        { id: 'c1', label: 'T1 sees a new price that T2 has not committed. Then T2 rolls back.', targetId: 'dirty', wrongFeedback: 'T2 never committed, so T1 saw unfinished work.' },
        { id: 'c2', label: 'T1 reads Ada\'s balance twice and gets 100, then 70. T2 committed a payment in between.', targetId: 'nonrep', wrongFeedback: 'One row, read twice, with two different values.' },
        { id: 'c3', label: 'T1 counts the orders over 100 and gets 3. It counts again and gets 4.', targetId: 'phantom', wrongFeedback: 'A repeated search found a new row.' },
        { id: 'c4', label: 'Two checkouts both read 5 cakes left, and both write 4.', targetId: 'lost', wrongFeedback: 'Both wrote the same row, and one sale vanished.' },
        { id: 'c5', label: 'Two doctors each see two on call, and each goes off call. Now nobody is on call.', targetId: 'skew', wrongFeedback: 'Each changed a different row. Together they broke the rule.' },
        { id: 'c6', label: 'T1 lists today\'s bookings twice. The second list has a booking T2 added and committed.', targetId: 'phantom', wrongFeedback: 'The same search came back with an extra row.' },
        { id: 'c7', label: 'Two people open the same note and both save. The first person\'s text is gone.', targetId: 'lost', wrongFeedback: 'Both changed one row, and the second change wiped out the first.' },
      ],
    },
    {
      kind: 'code',
      id: 'two-views',
      title: 'Warm-Up: Fresh or Frozen?',
      brief: 'Write a small model of two isolation levels, and the question every retry starts with.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `return Object.assign({}, table);`.',
        'Job 2: `if (level === "REPEATABLE READ") return snapshot.stock;`. Below it: `return table.stock;`.',
        'Job 3: `return error.code === "40001";`.',
      ],
      starterCode: `// table holds the committed data, such as { stock: 5 }.

// 1. Take a snapshot: give back a copy of table.
function takeSnapshot(table) {

}

// 2. What does a SELECT see? level is a text.
//    - "REPEATABLE READ": the stock in the snapshot
//    - any other level in this lab: the stock in the table, right now
function readStock(level, table, snapshot) {

}

// 3. Should the app run the transaction again after this error?
//    Give back true only if error.code is the text "40001".
function shouldRetry(error) {

}

// Try it:
const table = { stock: 5 };
const snapshot = takeSnapshot(table);
table.stock = 4;   // another transaction sells one and commits
console.log(readStock("READ COMMITTED", table, snapshot));
`,
      tests: [
        beCheck('t1', 'The snapshot holds the same values, and does not change with the table', 'const t = { stock: 5 }; const s = takeSnapshot(t); gave("takeSnapshot", s, { stock: 5 }); t.stock = 1; must(s.stock === 5, "The snapshot changed together with the table. It must be a copy.");'),
        beCheck('t2', 'READ COMMITTED sees the newest stock', 'gave("readStock at READ COMMITTED", readStock("READ COMMITTED", { stock: 4 }, { stock: 5 }), 4);'),
        beCheck('t3', 'REPEATABLE READ sees the stock in its snapshot', 'gave("readStock at REPEATABLE READ", readStock("REPEATABLE READ", { stock: 4 }, { stock: 5 }), 5);'),
        beCheck('t4', 'A serialization failure deserves another try, and other errors do not', 'const e = new Error("x"); e.code = "40001"; gave("shouldRetry for code 40001", shouldRetry(e), true); gave("shouldRetry for an error without a code", shouldRetry(new Error("no such table")), false);'),
      ],
      solution: `function takeSnapshot(table) {
  return Object.assign({}, table);
}

function readStock(level, table, snapshot) {
  if (level === "REPEATABLE READ") return snapshot.stock;
  return table.stock;
}

function shouldRetry(error) {
  return error.code === "40001";
}

const table = { stock: 5 };
const snapshot = takeSnapshot(table);
table.stock = 4;   // another transaction sells one and commits
console.log(readStock("READ COMMITTED", table, snapshot));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'retry-lab',
      title: 'Try, Try Again',
      brief: 'Write `runWithRetry(work, maxTries)`. It runs a transaction again when it fails with a serialization failure, and gives up on any other error.',
      difficulty: 3,
      xp: 150,
      hints: [
        'Use a `for` loop from 1 to maxTries. Inside it, put `return work();` in a try block.',
        'In catch, throw the error again if `error.code !== "40001"`, or if this was the last try.',
        'If you do not throw in catch, the loop simply goes round and tries again.',
      ],
      starterCode: '// When PostgreSQL stops a transaction at REPEATABLE READ or SERIALIZABLE,\n// the error has code "40001": a serialization failure.\n// The fix is to run the whole transaction again.\n//\n// runWithRetry(work, maxTries):\n// 1. Call work(). If it finishes, give back what it returned.\n// 2. If it throws an error with error.code === "40001", call work() again.\n//    Try at most maxTries times in total.\n// 3. If it throws any other error, throw that error at once. No retry.\n// 4. If the last try also fails with "40001", throw that error.\nfunction runWithRetry(work, maxTries) {\n  // your code here\n}\n\n// bookRoom stands for a whole transaction, from BEGIN to COMMIT.\n// In this model it fails twice, then works.\nlet calls = 0;\nfunction bookRoom() {\n  calls = calls + 1;\n  if (calls < 3) {\n    const error = new Error("could not serialize access");\n    error.code = "40001";\n    throw error;\n  }\n  return "booked";\n}\nconsole.log(runWithRetry(bookRoom, 5), "after", calls, "tries");\n',
      tests: [
        beCheck('t1', 'Work that succeeds at once is called once, and its result comes back', 'let n = 0; const r = runWithRetry(() => { n = n + 1; return "ok"; }, 3); must(n === 1, "work ran " + n + " times. It should run once."); gave("runWithRetry", r, "ok");'),
        beCheck('t2', 'Two serialization failures, then success: called 3 times, result comes back', 'let n = 0; let r; try { r = runWithRetry(() => { n = n + 1; if (n < 3) { const e = new Error("x"); e.code = "40001"; throw e; } return "ok"; }, 5); } catch (e) { must(false, "It gave up after try " + n + ", although 5 tries were allowed."); } must(n === 3, "work ran " + n + " times. It should run 3 times."); gave("runWithRetry", r, "ok");'),
        beCheck('t3', 'Any other error is thrown at once, with no retry', 'let n = 0; let caught; try { runWithRetry(() => { n = n + 1; throw new Error("table missing"); }, 5); } catch (error) { caught = error; } must(n > 0, "work never ran."); must(caught !== undefined, "The error was swallowed. Throw it on."); must(n === 1, "work ran " + n + " times. An error without the code 40001 deserves no second try."); same("The message of the error", caught.message, "table missing");'),
        beCheck('t4', 'If every try fails with 40001, it stops after maxTries and throws that error', 'let n = 0; let caught; try { runWithRetry(() => { n = n + 1; if (n > 50) throw new Error("endless"); const e = new Error("x"); e.code = "40001"; throw e; }, 4); } catch (error) { caught = error; } must(n === 4, "work ran " + n + " times. With maxTries 4, it should run 4 times."); must(caught !== undefined, "After the last try, the error was swallowed. Throw it on."); same("The code of the error", caught.code, "40001");'),
      ],
      solution: 'function runWithRetry(work, maxTries) {\n  for (let attempt = 1; attempt <= maxTries; attempt++) {\n    try {\n      return work();\n    } catch (error) {\n      if (error.code !== "40001" || attempt === maxTries) {\n        throw error;\n      }\n      // a serialization failure: go round and try again\n    }\n  }\n}\n\nlet calls = 0;\nfunction bookRoom() {\n  calls = calls + 1;\n  if (calls < 3) {\n    const error = new Error("could not serialize access");\n    error.code = "40001";\n    throw error;\n  }\n  return "booked";\n}\nconsole.log(runWithRetry(bookRoom, 5), "after", calls, "tries");\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'isolation-check',
      title: 'What Does T1 See?',
      brief: 'Follow two transactions side by side, and predict what each one sees.',
      difficulty: 3,
      xp: 120,
      passThreshold: 0.8,
      hints: ['READ COMMITTED: a fresh snapshot for every statement. REPEATABLE READ: one snapshot, from the first query.', 'PostgreSQL never shows uncommitted changes, at any level.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'The committed stock is 5. T1 runs at READ COMMITTED, the default. What does T1\'s second SELECT return?',
          code: 'T1: BEGIN;\nT1: SELECT stock FROM products WHERE id = 1;    -- 5\nT2: UPDATE products SET stock = 4 WHERE id = 1;\nT2: COMMIT;\nT1: SELECT stock FROM products WHERE id = 1;    -- ?',
          codeLanguage: 'sql',
          options: [
            { id: 'a', text: '4' },
            { id: 'b', text: '5', feedback: 'That is REPEATABLE READ. At READ COMMITTED, each statement takes a fresh snapshot.' },
            { id: 'c', text: 'It waits for T2', feedback: 'Readers do not wait for writers in PostgreSQL. And T2 has already committed.' },
          ],
          correct: ['a'],
          explanation: 'The second SELECT takes a new snapshot, which includes T2\'s committed change. This is a non-repeatable read.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'The same timeline, but T1 runs at REPEATABLE READ. What does T1\'s second SELECT return?',
          code: 'T1: BEGIN ISOLATION LEVEL REPEATABLE READ;\nT1: SELECT stock FROM products WHERE id = 1;    -- 5\nT2: UPDATE products SET stock = 4 WHERE id = 1;\nT2: COMMIT;\nT1: SELECT stock FROM products WHERE id = 1;    -- ?',
          codeLanguage: 'sql',
          options: [
            { id: 'a', text: '5' },
            { id: 'b', text: '4', feedback: 'At REPEATABLE READ, T1 keeps the snapshot from its first query.' },
            { id: 'c', text: 'An error, because the row changed', feedback: 'Only reading is fine. An error would come if T1 tried to change that row.' },
          ],
          correct: ['a'],
          explanation: 'T1 took its snapshot at the first SELECT. T2\'s change came later, so T1 never sees it.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading',
          prompt: 'The committed stock is 5. In PostgreSQL, what does T1\'s SELECT return?',
          code: 'T1: BEGIN ISOLATION LEVEL READ UNCOMMITTED;\nT2: BEGIN;\nT2: UPDATE products SET stock = 0 WHERE id = 1;   -- not committed\nT1: SELECT stock FROM products WHERE id = 1;      -- ?',
          codeLanguage: 'sql',
          options: [
            { id: 'a', text: '5: PostgreSQL never shows uncommitted changes' },
            { id: 'b', text: '0', feedback: 'The SQL standard would allow this dirty read. PostgreSQL treats READ UNCOMMITTED just like READ COMMITTED.' },
            { id: 'c', text: 'An error: PostgreSQL does not know this level', feedback: 'PostgreSQL accepts the level. It simply behaves like READ COMMITTED.' },
          ],
          correct: ['a'],
          explanation: 'Dirty reads never happen in PostgreSQL, whatever level you ask for.',
        },
        {
          id: 'q4', type: 'choice', style: 'code-reading',
          prompt: 'The committed stock is 5. What happens to T1\'s UPDATE?',
          code: 'T1: BEGIN ISOLATION LEVEL REPEATABLE READ;\nT1: SELECT stock FROM products WHERE id = 1;      -- 5\nT2: UPDATE products SET stock = 4 WHERE id = 1;\nT2: COMMIT;\nT1: UPDATE products SET stock = 4 WHERE id = 1;   -- ?',
          codeLanguage: 'sql',
          options: [
            { id: 'a', text: 'It fails with a serialization failure, so T1 must start again.' },
            { id: 'b', text: 'It sets the stock to 4, and one sale is lost.', feedback: 'READ COMMITTED would allow that. REPEATABLE READ refuses to change a row that changed after its snapshot.' },
            { id: 'c', text: 'It waits forever.', feedback: 'T2 has committed, so there is no lock to wait for. PostgreSQL reports an error.' },
          ],
          correct: ['a'],
          explanation: 'The row changed after T1\'s snapshot. PostgreSQL says "could not serialize access due to concurrent update", and the lost update is avoided.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept',
          prompt: 'Select ALL the statements about PostgreSQL that are true.',
          options: [
            { id: 'a', text: 'READ COMMITTED is the default level.' },
            { id: 'b', text: 'SERIALIZABLE can stop a transaction with error code 40001.' },
            { id: 'c', text: 'READ UNCOMMITTED shows other transactions\' uncommitted changes.', feedback: 'PostgreSQL never does that. It treats READ UNCOMMITTED as READ COMMITTED.' },
            { id: 'd', text: 'After a serialization failure, run the whole transaction again from BEGIN.' },
            { id: 'e', text: 'SERIALIZABLE makes transactions take turns, so it never gives errors.', feedback: 'It lets them run together and stops one when the mix could not happen one at a time.' },
          ],
          correct: ['a', 'b', 'd'],
          explanation: 'The default is READ COMMITTED. The stronger levels can stop a transaction with code 40001, and the app must retry it from the start.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'Two doctors are on call. Each transaction checks "are at least two on call?", then takes one doctor off call. At REPEATABLE READ, both commit, and nobody is on call. Which level stops this?',
          options: [
            { id: 'a', text: 'SERIALIZABLE' },
            { id: 'b', text: 'READ COMMITTED', feedback: 'It is weaker than REPEATABLE READ, so it allows this too.' },
            { id: 'c', text: 'REPEATABLE READ, if you run each transaction twice', feedback: 'Running them twice changes nothing. Each still sees two doctors in its snapshot.' },
          ],
          correct: ['a'],
          explanation: 'This is write skew: each transaction changed a different row. Only SERIALIZABLE checks for it, and stops one of them.',
        },
      ],
    },
  ],
  masteryRequires: ['anomaly-match', 'isolation-check'],
};

/* ================================================================== */
/* db.race-conditions                                                   */
/* ================================================================== */

const raceConditions: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Explain how a lost update happens when two checkouts read, then write.' },
    { id: 'o2', text: 'Fix a lost update with one atomic UPDATE, and check the rows affected.' },
    { id: 'o3', text: 'Choose between FOR UPDATE, a version column and a UNIQUE rule for a given problem.' },
    { id: 'o4', text: 'Spot check-then-insert code that can create duplicates.' },
  ],
  newTerms: [
    { term: 'race condition', plain: 'A bug where the result depends on the exact timing of two things running at once.', concept: 'race-condition' },
    { term: 'lost update', plain: 'Two transactions change the same row, and one change silently wipes out the other.', concept: 'lost-update' },
    { term: 'read-modify-write', plain: 'Reading a value into your app, working out a new value, then writing it back. Another change can slip in between.' },
    { term: 'atomic update', plain: 'One statement that works out and writes the new value in a single step, such as SET stock = stock - 1.' },
    { term: 'rows affected', plain: 'The number of rows a statement changed. Your database library reports it after every statement that changes data.' },
    { term: 'pessimistic locking', plain: 'Locking a row first, with SELECT … FOR UPDATE, so nobody else can change it while you decide.', concept: 'pessimistic-locking' },
    { term: 'version column', plain: 'A number stored in each row that goes up by one every time the row changes.', concept: 'lost-update' },
    { term: 'optimistic locking', plain: 'Taking no lock at all. When you write, you check that the version is still the one you read.', concept: 'lost-update' },
    { term: 'UNIQUE', plain: 'A rule on a column that the database itself checks: no two rows may hold the same value. A second row with that value is refused with an error.', concept: 'db-constraints' },
    { term: 'PostgreSQL', plain: 'A popular free relational database. These lessons point out where it behaves in its own way.', concept: 'postgres' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A race condition is like a shared whiteboard',
      intro: 'A café writes how many cakes are left on a whiteboard. Two staff members each sell a cake at the same moment.',
      pairs: [
        { icon: '📋', everyday: 'The number of cakes on the whiteboard', idea: 'The stock column of a row' },
        { icon: '👀', everyday: 'You read 5, walk off, and work out 5 − 1 = 4', idea: '[[read-modify-write]]: the app reads the value and works out the new one' },
        { icon: '✍️', everyday: 'You come back and write 4 over the number', idea: 'UPDATE … SET stock = 4' },
        { icon: '👥', everyday: 'A colleague did exactly the same, and also wrote 4', idea: 'A second checkout: one sale is lost, a [[lost update]]' },
        { icon: '➖', everyday: 'Rubbing out one mark, right there at the board', idea: 'An [[atomic update]]: SET stock = stock - 1' },
      ],
      limits: 'People at a whiteboard can see each other. Two checkouts in an app cannot. And rubbing out a mark is only safe in a database because the row lock makes the second change wait for the first.',
    },
    {
      kind: 'text',
      heading: 'Bugs that depend on timing',
      body: 'Some bugs only appear when two things happen at almost the same moment. They are called [[race condition|race conditions]]: the result depends on which one gets there first.\n\nThey are hard to find. On your own computer, you click once and everything works. With a thousand shoppers, two of them will one day click at the same instant.',
    },
    {
      kind: 'text',
      heading: 'The classic: read, then write',
      body: 'A shop has 5 cakes left. Two shoppers buy one each, at the same moment. Your app handles both checkouts.\n\nEach checkout does a [[read-modify-write]]: read the stock, work out stock minus one, write the result. Both read 5. Both work out 4. Both write 4.\n\nTwo cakes were sold, but the stock only went down by one. That is a [[lost update]].',
    },
    {
      kind: 'code',
      heading: 'The unsafe way',
      language: 'sql',
      code: '-- Checkout A and checkout B both run this, at almost the same moment.\nSELECT stock FROM products WHERE id = 1;      -- both see 5\n-- the app works out 5 - 1 = 4\nUPDATE products SET stock = 4 WHERE id = 1;   -- both write 4',
      caption: 'Nothing here is wrong on its own. The trouble is the gap between the read and the write.',
    },
    {
      kind: 'trace',
      heading: 'Two checkouts taking turns',
      intro: 'A small model in plain JavaScript. Each line is one moment. The two checkouts take turns, line by line, just as a real race can play out.',
      code: 'const cakes = { stock: 5 };\nconst seenByA = cakes.stock;\nconst seenByB = cakes.stock;\ncakes.stock = seenByA - 1;\ncakes.stock = seenByB - 1;\nconsole.log("Read, then write:", cakes.stock);\nconst safe = { stock: 5 };\nsafe.stock = safe.stock - 1;\nsafe.stock = safe.stock - 1;\nconsole.log("One step each:", safe.stock);',
      steps: [
        { line: 1, say: 'The shop has 5 cakes.', vars: { cakes: '{ stock: 5 }' } },
        { line: 2, say: 'Checkout A reads the stock: 5.', vars: { cakes: '{ stock: 5 }', seenByA: '5' } },
        { line: 3, say: 'Before A writes anything, checkout B reads the stock too. It also sees 5.', vars: { cakes: '{ stock: 5 }', seenByA: '5', seenByB: '5' } },
        { line: 4, say: 'A writes what it worked out: 5 - 1 is 4.', vars: { cakes: '{ stock: 4 }', seenByA: '5', seenByB: '5' } },
        { line: 5, say: 'B writes what it worked out from its old read: also 4. A\'s sale has been wiped out.', vars: { cakes: '{ stock: 4 }', seenByA: '5', seenByB: '5' } },
        { line: 6, say: 'Two cakes sold, but the stock says 4. One update was lost.', vars: { cakes: '{ stock: 4 }', seenByA: '5', seenByB: '5' }, out: 'Read, then write: 4' },
        { line: 7, say: 'Start again with 5 cakes. This time, nobody keeps an old copy.', vars: { cakes: '{ stock: 4 }', seenByA: '5', seenByB: '5', safe: '{ stock: 5 }' } },
        { line: 8, say: 'A changes the stored value directly, reading and writing in one step. Like `SET stock = stock - 1`, nothing can slip in between.', vars: { cakes: '{ stock: 4 }', seenByA: '5', seenByB: '5', safe: '{ stock: 4 }' } },
        { line: 9, say: 'B does the same, starting from the new value, 4.', vars: { cakes: '{ stock: 4 }', seenByA: '5', seenByB: '5', safe: '{ stock: 3 }' } },
        { line: 10, say: 'Two cakes sold, and the stock went down by two.', vars: { cakes: '{ stock: 4 }', seenByA: '5', seenByB: '5', safe: '{ stock: 3 }' }, out: 'One step each: 3' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'A transaction alone does not stop it',
      body: 'Wrapping the SELECT and the UPDATE in BEGIN and COMMIT feels safe. At the default READ COMMITTED level, it is not. A plain SELECT takes no lock, so both checkouts still read 5 and both write 4. You need one of the fixes below.',
    },
    {
      kind: 'steps',
      heading: 'Four ways to stop a race',
      steps: [
        { title: 'Do it in one statement', detail: 'Write the change as an [[atomic update]]: `SET stock = stock - 1`. Add `AND stock > 0`, then check the [[rows affected]]: 1 means sold, 0 means sold out.' },
        { title: 'Lock first, with FOR UPDATE', detail: 'Inside a transaction, read the row with SELECT … FOR UPDATE. The second checkout waits until the first commits, then reads the new stock. This is [[pessimistic locking]].' },
        { title: 'Check a version number', detail: 'Give each row a [[version column]]. Write only if it still holds the version you read. 0 rows affected means someone else got there first. This is [[optimistic locking]].' },
        { title: 'For duplicates: let a UNIQUE rule refuse them', detail: 'A different race. To stop two sign-ups with one email, put a [[UNIQUE]] rule on the email column. The database refuses the second row, however close together they arrive.' },
      ],
    },
    {
      kind: 'code',
      heading: 'The first three fixes in SQL',
      language: 'sql',
      code: '-- 1. One atomic statement. The app checks the rows affected: 1 = sold, 0 = sold out.\nUPDATE products SET stock = stock - 1 WHERE id = 1 AND stock > 0;\n\n-- 2. Lock the row first, then decide in the app.\nBEGIN;\nSELECT stock FROM products WHERE id = 1 FOR UPDATE;   -- others wait here\n-- the app sees 5 and works out 4\nUPDATE products SET stock = 4 WHERE id = 1;\nCOMMIT;\n\n-- 3. Optimistic: only write if the row is still at version 7.\nUPDATE notes SET body = \'New text\', version = version + 1\nWHERE id = 3 AND version = 7;',
      caption: 'In fix 1, the row lock makes a second checkout wait, then use the new stock. In fix 3, 0 rows affected means the note changed since you read it.',
    },
    {
      kind: 'code',
      heading: 'Reading the rows affected in your app',
      language: 'js',
      code: `const rows = db.run("UPDATE products SET stock = stock - 1 WHERE id = 1 AND stock > 0");

if (rows === 1) {
  console.log("Sold!");
} else {
  console.log("Sorry, sold out.");   // 0 rows: the WHERE matched nothing
}`,
      caption: 'A sketch for fix 1: `db.run` stands in for your database library, and gives back the rows affected. An UPDATE that changes 0 rows is not an error. So your app has to ask.',
    },
    {
      kind: 'sequence',
      heading: 'Fix 2: the second checkout waits',
      intro: 'The same two checkouts as before, with 5 cakes. This time both read with FOR UPDATE, inside a transaction.',
      lanes: [
        { id: 'a', label: 'Checkout A', icon: '🛒', sub: 'a moment earlier' },
        { id: 'db', label: 'Database', icon: '🗄️', sub: '5 cakes' },
        { id: 'b', label: 'Checkout B', icon: '🧺', sub: 'a moment later' },
      ],
      steps: [
        { from: 'a', to: 'db', label: 'SELECT … FOR UPDATE', note: 'A reads the stock and locks the row.' },
        { from: 'db', to: 'a', label: '5', note: 'A sees 5 cakes.' },
        { from: 'b', to: 'db', label: 'SELECT … FOR UPDATE', note: 'B wants to read and lock the same row. It has to wait, so it cannot see the old 5.', tone: 'bad' },
        { from: 'a', to: 'db', label: 'SET stock = 4; COMMIT', note: 'A writes 4 and commits. Its lock is released.' },
        { from: 'db', to: 'b', label: '4', note: 'Only now does B get its answer: the new stock.', tone: 'good' },
        { from: 'b', to: 'db', label: 'SET stock = 3; COMMIT', note: 'Two cakes sold, and the stock went down by two.', tone: 'good' },
      ],
    },
    {
      kind: 'sequence',
      heading: 'Two editors, one version number',
      intro: 'Ada and Bo open the same note in two browser tabs. Watch the version number protect Ada\'s work.',
      lanes: [
        { id: 'ada', label: 'Ada\'s tab', icon: '📝', sub: 'saves first' },
        { id: 'bo', label: 'Bo\'s tab', icon: '📄', sub: 'saves second' },
        { id: 'db', label: 'Database', icon: '🗄️', sub: 'notes table' },
      ],
      steps: [
        { from: 'ada', to: 'db', label: 'Open note 3', note: 'Ada opens the note.' },
        { from: 'db', to: 'ada', label: 'text, version 7', note: 'The note is at version 7. Ada\'s tab remembers that number.' },
        { from: 'bo', to: 'db', label: 'Open note 3', note: 'Bo opens the same note. He also gets version 7.' },
        { from: 'ada', to: 'db', label: 'Save … WHERE version = 7', note: 'Ada saves first. The row is still at version 7, so it changes, and becomes version 8.' },
        { from: 'db', to: 'ada', label: '1 row affected', note: 'Saved.', tone: 'good' },
        { from: 'bo', to: 'db', label: 'Save … WHERE version = 7', note: 'Bo saves his edit, which is still based on version 7.' },
        { from: 'db', to: 'bo', label: '0 rows affected', note: 'The row is at version 8 now, so nothing matches. Ada\'s text is safe.', tone: 'bad' },
        { from: 'bo', label: 'Shows: someone changed this note', note: 'Bo\'s app tells him, loads version 8, and lets him make his edit again.', tone: 'good' },
      ],
    },
    {
      kind: 'text',
      heading: 'Which fix, when?',
      body: '- Use **one statement** whenever the change fits in one UPDATE. It is the simplest and the fastest.\n- Use **FOR UPDATE** when your app must check several things before it changes the row. Keep that transaction short.\n- Use **a version number** when a person edits something for minutes, such as a document. You cannot hold a lock while someone types.\n- Use **a UNIQUE rule** whenever the rule is "only one", such as one account per email.',
    },
    {
      kind: 'text',
      heading: 'Check, then insert: duplicates',
      body: 'Sign-up code often checks first: "Is this email free?" If it is, the code adds the new user with INSERT.\n\nTwo sign-ups with the same email can both pass the check before either one inserts. Now there are two accounts with one email.\n\nOnly the database can check and insert in one step. A [[UNIQUE]] rule on the column makes it refuse the second row with an error. Your app catches that error and says "This email is already registered".',
    },
    {
      kind: 'code',
      heading: 'A UNIQUE rule at work',
      language: 'sql',
      code: `CREATE TABLE users (
  id     bigint,
  email  text UNIQUE
);

INSERT INTO users (id, email) VALUES (1, 'ada@example.com');   -- works
INSERT INTO users (id, email) VALUES (2, 'ada@example.com');
-- ERROR:  duplicate key value violates unique constraint "users_email_key"`,
      caption: 'The word UNIQUE after the type is all it takes. "Constraint" is the database\'s word for such a rule. The second row is not added.',
    },
    {
      kind: 'summary',
      points: [
        'A race condition is a bug that depends on timing. The classic one is the lost update: two read-modify-writes, and one change vanishes.',
        'A transaction alone does not stop it at the default level, because a plain SELECT takes no lock.',
        'The simplest fix is one atomic UPDATE, such as SET stock = stock - 1 WHERE stock > 0, followed by a check of the rows affected.',
        'Otherwise, lock the row with SELECT … FOR UPDATE, or check a version column and handle 0 rows affected.',
        'Check-then-insert creates duplicates. A UNIQUE rule lets the database refuse them.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Working out the new value in the app, then writing it with SET stock = 4.', why: 'Another checkout may have changed the stock in between. Its change is overwritten.', fix: 'Let the database do the sum: SET stock = stock - 1.' },
    { mistake: 'Ignoring the rows affected after an UPDATE with a condition or a version check.', why: '0 rows means nothing changed. The app carries on as if the sale or the save had worked.', fix: 'Always check the rows affected. When it is 0, tell the user or try again.' },
    { mistake: 'Checking that an email is free, then inserting, with no UNIQUE rule.', why: 'Two sign-ups can both pass the check before either one inserts.', fix: 'Add a UNIQUE rule on the column, and handle the duplicate error.' },
  ],
  realWorld: [
    'Ticket and stock systems sell with WHERE stock > 0 and check the rows affected, so they never sell more than they have.',
    'Wiki and document editors use version numbers to warn "someone else changed this page", instead of losing an edit.',
    'Sign-up forms rely on a UNIQUE rule on the email column. The check in the app only gives a friendlier message.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'one-step-lab',
      title: 'Let the Database Decide',
      brief: 'Write two small JavaScript models of single-step database statements: a sale that cannot go below zero, and an insert that refuses duplicate emails.',
      difficulty: 2,
      xp: 150,
      hints: [
        'sellOne: `if (product.stock > 0)`, take one away and give back 1. Otherwise give back 0.',
        'insertUser: loop over users with `for (const u of users)`. If `u.email === email`, throw an error.',
        'Only after the loop, push `{ email: email }` and give back 1.',
      ],
      starterCode: '// Two small models of single-step database statements.\n//\n// 1. sellOne(product) models:\n//      UPDATE products SET stock = stock - 1 WHERE id = 1 AND stock > 0;\n//    product looks like { stock: 5 }.\n//    If stock is above 0, take one away and give back 1 (one row affected).\n//    Otherwise change nothing and give back 0 (no rows affected: sold out).\nfunction sellOne(product) {\n  // your code here\n}\n\n// 2. insertUser(users, email) models an INSERT into a table with a\n//    UNIQUE rule on the email column.\n//    users is an array of objects like { email: "ada@example.com" }.\n//    If a user with this email is already there,\n//      throw new Error("Email already registered").\n//    Otherwise add { email: email } to the end of users and give back 1.\nfunction insertUser(users, email) {\n  // your code here\n}\n\nconst cake = { stock: 1 };\nconsole.log(sellOne(cake), sellOne(cake), cake.stock); // 1 0 0\n',
      tests: [
        beCheck('t1', 'Selling from a stock of 2 gives back 1 and leaves 1', 'const p = { stock: 2 }; gave("sellOne", sellOne(p), 1); same("The stock", p.stock, 1);'),
        beCheck('t2', 'Three sales from a stock of 2 give back 1, 1, then 0, and the stock ends at 0', 'const p = { stock: 2 }; gave("The first sellOne", sellOne(p), 1); gave("The second sellOne", sellOne(p), 1); gave("The third sellOne", sellOne(p), 0); same("The stock", p.stock, 0);'),
        beCheck('t3', 'A sold-out product is left at 0, never below', 'const p = { stock: 0 }; gave("sellOne for a stock of 0", sellOne(p), 0); same("The stock", p.stock, 0);'),
        beCheck('t4', 'A new email is added, and the result is 1', 'const u = []; gave("insertUser", insertUser(u, "ada@example.com"), 1); same("The list of users", u, [{ email: "ada@example.com" }]);'),
        beCheck('t5', 'A second sign-up with the same email throws an error, and adds nothing', 'const u = [{ email: "ada@example.com" }]; let failed = false; try { insertUser(u, "ada@example.com"); } catch (error) { failed = true; } must(failed, "No error was thrown for an email that is already there."); must(u.length === 1, "There are " + u.length + " users now. The second one should not be added.");'),
        beCheck('t6', 'Two different emails are both added', 'const u = []; insertUser(u, "ada@example.com"); insertUser(u, "bo@example.com"); same("The list of users", u, [{ email: "ada@example.com" }, { email: "bo@example.com" }]);'),
      ],
      solution: 'function sellOne(product) {\n  if (product.stock > 0) {\n    product.stock = product.stock - 1;\n    return 1;\n  }\n  return 0;\n}\n\nfunction insertUser(users, email) {\n  for (const u of users) {\n    if (u.email === email) {\n      throw new Error("Email already registered");\n    }\n  }\n  users.push({ email: email });\n  return 1;\n}\n\nconst cake = { stock: 1 };\nconsole.log(sellOne(cake), sellOne(cake), cake.stock); // 1 0 0\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'debug',
      id: 'lost-edit-debug',
      title: 'The Vanishing Edit',
      brief: 'Two people edited the same note, and one edit vanished. Fix `saveNote` with a version check, so a save based on an old version is refused.',
      difficulty: 3,
      xp: 160,
      hints: [
        'Compare `note.version` with `edit.versionSeen` before changing anything.',
        'If they differ, someone saved in between: give back false and change nothing.',
        'This is the JavaScript version of `WHERE id = 3 AND version = 7` giving 0 rows affected.',
      ],
      ticket: {
        title: 'WIKI-87: My edit disappeared',
        reporter: 'Ada, a wiki user',
        severity: 'high',
        body: 'Bo and I opened the same page at version 3. I fixed the opening hours and saved. A minute later Bo saved a small typo fix. My change is gone, and nobody was warned.',
      },
      evidence: [
        { label: 'Save history', content: 'v3 → v4: Ada saves "Open 9 to 5". Her tab had v3 open.\nv4 → v5: Bo saves "Welcome!". His tab still had v3 open.\nv5 holds Bo\'s text only. Ada\'s fix is gone.' },
        { label: 'What the team wants', content: 'A save based on an old version must be refused. The editor then reloads and tries again.' },
      ],
      buggyCode: '// note looks like { text: "...", version: 3 }\n// edit looks like { text: "new text", versionSeen: 3 }\n// versionSeen is the version the editor had open.\n// saveNote gives back true if the edit was saved,\n// and false if it was refused.\nfunction saveNote(note, edit) {\n  note.text = edit.text;\n  note.version = note.version + 1;\n  return true;\n}\n',
      tests: [
        beCheck('t1', 'A save based on the current version is kept, and the version goes up by one', 'const n = { text: "old", version: 3 }; gave("saveNote", saveNote(n, { text: "Ada", versionSeen: 3 }), true); same("The note", n, { text: "Ada", version: 4 });'),
        beCheck('t2', 'A second save based on the same old version is refused, and the first text stays', 'const n = { text: "old", version: 3 }; saveNote(n, { text: "Ada", versionSeen: 3 }); const r = saveNote(n, { text: "Bo", versionSeen: 3 }); same("The text of the note", n.text, "Ada"); gave("The second saveNote", r, false);'),
        beCheck('t3', 'A refused save does not change the version', 'const n = { text: "old", version: 3 }; saveNote(n, { text: "Ada", versionSeen: 3 }); saveNote(n, { text: "Bo", versionSeen: 3 }); same("After one good and one refused save, the version", n.version, 4);'),
        beCheck('t4', 'After reloading version 4, the second editor can save', 'const n = { text: "old", version: 3 }; saveNote(n, { text: "Ada", versionSeen: 3 }); gave("saveNote with versionSeen 4", saveNote(n, { text: "Ada and Bo", versionSeen: 4 }), true); same("The note", n, { text: "Ada and Bo", version: 5 });'),
      ],
      rootCause: 'Both editors loaded version 3. `saveNote` never looked at `versionSeen`, so Bo\'s save, based on the old text, simply replaced Ada\'s. That is a lost update.\n\nThe fix is **optimistic locking**. A save is only accepted if the note is still at the version the editor opened. In SQL, it is `UPDATE notes SET body = ..., version = version + 1 WHERE id = 3 AND version = 3`. 0 rows affected means someone saved first, so the app reloads instead of overwriting.',
      solution: '// note looks like { text: "...", version: 3 }\n// edit looks like { text: "new text", versionSeen: 3 }\n// versionSeen is the version the editor had open.\n// saveNote gives back true if the edit was saved,\n// and false if it was refused.\nfunction saveNote(note, edit) {\n  if (note.version !== edit.versionSeen) {\n    return false;   // someone saved first: like 0 rows affected\n  }\n  note.text = edit.text;\n  note.version = note.version + 1;\n  return true;\n}\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'race-check',
      title: 'Beat the Race',
      brief: 'Spot lost updates and duplicates, and pick the right fix.',
      difficulty: 3,
      xp: 120,
      passThreshold: 0.8,
      hints: ['Look for a gap between reading a value and writing a new one.', 'Ask: can the database do the check and the change in one step?'],
      questions: [
        {
          id: 'q1', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? Two "likes" arrive at the same moment, and each one takes turns line by line.',
          code: 'const post = { likes: 10 };\nconst seenByA = post.likes;\nconst seenByB = post.likes;\npost.likes = seenByA + 1;\npost.likes = seenByB + 1;\nconsole.log(post.likes);',
          accept: ['11'],
          explanation: 'Both read 10, and both write 11. Two likes arrived, but the count only went up by one: a lost update.',
        },
        {
          id: 'q2', type: 'choice', style: 'concept',
          prompt: 'Which statement sells one cake safely, even when two checkouts run it at the same moment?',
          options: [
            { id: 'a', text: 'UPDATE products SET stock = stock - 1 WHERE id = 1 AND stock > 0;' },
            { id: 'b', text: 'UPDATE products SET stock = 4 WHERE id = 1;', feedback: 'The 4 was worked out in the app from an earlier read. Another checkout may have changed the stock since.' },
            { id: 'c', text: 'SELECT stock FROM products WHERE id = 1;', feedback: 'Reading changes nothing, and a plain SELECT takes no lock.' },
          ],
          correct: ['a'],
          explanation: 'The database works out stock - 1 from the current value, in one step. The row lock makes a second checkout wait and use the new value.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'Your app runs `UPDATE notes SET body = \'Hi\', version = version + 1 WHERE id = 3 AND version = 7`. The database reports 0 rows affected. What does that mean?',
          options: [
            { id: 'a', text: 'The note is no longer at version 7: someone else changed it, or deleted it. Reload it before saving again.' },
            { id: 'b', text: 'The save worked.', feedback: '0 rows affected means nothing was changed.' },
            { id: 'c', text: 'The database is broken and must be restarted.', feedback: 'Nothing is broken. The WHERE simply matched no row, which is exactly how the version check reports a conflict.' },
          ],
          correct: ['a'],
          explanation: 'With optimistic locking, 0 rows affected is the signal that someone got there first. Reload, then let the user decide.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'A developer wraps both steps in BEGIN and COMMIT, at the default READ COMMITTED level. Both checkouts SELECT the stock (5), then run `UPDATE products SET stock = 4 WHERE id = 1`. What is the stock after both sales?',
          options: [
            { id: 'a', text: '4: one sale is still lost' },
            { id: 'b', text: '3', feedback: 'A plain SELECT takes no lock, so both read 5, and both write 4.' },
            { id: 'c', text: 'One checkout gets a serialization failure', feedback: 'That happens at REPEATABLE READ. READ COMMITTED lets the second UPDATE go ahead once the first commits.' },
          ],
          correct: ['a'],
          explanation: 'The second UPDATE waits for the first one\'s lock, then still writes 4. The transaction made each sale all or nothing, but it did not stop the race.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'Sign-up code runs a SELECT to check an email is free, then an INSERT. Two sign-ups for ada@example.com arrive at the same moment. What reliably stops a second account?',
          options: [
            { id: 'a', text: 'A UNIQUE rule on the email column' },
            { id: 'b', text: 'Checking twice before inserting', feedback: 'Both sign-ups can still pass both checks before either one inserts.' },
            { id: 'c', text: 'Making the check faster', feedback: 'A faster check makes the gap smaller, but the gap is still there.' },
          ],
          correct: ['a'],
          explanation: 'Only the database can check and insert in one step. The UNIQUE rule refuses the second row, and the app shows a friendly message.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'People edit a long document for ten minutes before saving. How should you stop one person\'s save from wiping out another\'s?',
          options: [
            { id: 'a', text: 'A version column: save only WHERE the version is still the one the person opened' },
            { id: 'b', text: 'SELECT … FOR UPDATE when they open it, and COMMIT when they save', feedback: 'That holds a lock for ten minutes. Everyone else who touches the row must wait.' },
            { id: 'c', text: 'An atomic UPDATE, such as SET body = body', feedback: 'A whole new text cannot be worked out from the old one in a single statement.' },
          ],
          correct: ['a'],
          explanation: 'Optimistic locking holds no lock while people type. It only checks, at save time, that nobody else saved first.',
        },
      ],
    },
  ],
  masteryRequires: ['lost-edit-debug', 'race-check'],
};

/** Lessons keyed by topic id. */
export const dbConcurrencyLessons: Record<TopicId, Lesson> = {
  'db.transactions': transactions,
  'db.concurrency': concurrency,
  'db.isolation': isolation,
  'db.race-conditions': raceConditions,
};
