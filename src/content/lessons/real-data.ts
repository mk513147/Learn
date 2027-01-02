import type { CodeTest, Lesson, TopicId } from '../types';
import { beCheck } from './be-kit';

/**
 * Lessons for: real.concurrent-updates, real.db-failure, real.partial-transactions, real.failed-payments, real.data-inconsistency, real.upload-failures, real.corrupted-files.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). Each
 * lesson only uses ideas from its own topic and its prerequisites; `npm test`
 * checks this, and runs every trace and code lab.
 *
 * Every lesson starts from an incident (see real-world.ts, the model): a
 * ticket, evidence, a debug activity and a postmortem quiz. The evidence in
 * each debug activity was produced by running its buggy code.
 *
 * Prerequisite chains worth knowing while editing:
 * - concurrent-updates sits on db.race-conditions only: databases and the
 *   fundamentals. The web module is NOT in the chain, so "server",
 *   "request" and "header" are avoided, and there are no timers or promises.
 * - db-failure sits on be.error-handling and db.pooling. Promises are not in
 *   that chain, so its models use callbacks. "Backoff" and "health check"
 *   are taught later, so they are said in plain words or defined.
 * - partial-transactions sits on db.transactions only: no web, no queues.
 *   It teaches the outbox and sagas.
 * - upload-failures and corrupted-files sit on sec.file-upload-security,
 *   whose chain has no database topic, so "database" is a new word there.
 * The sandbox has no database, network or file storage, so every lab is a
 * small JavaScript model of the real thing, and says so.
 */

/* ================================================================== */
/* real.concurrent-updates                                              */
/* ================================================================== */

/** Saves a form over a row. Both forms were loaded from the same base copy, version 3. */
const saving = (id: string, description: string, row: string, form: string, body: string): CodeTest =>
  beCheck(id, description, `const base = { name: "Mug", price: 8, description: "A", version: 3 }; const row = ${row}; const r = saveProduct(row, base, ${form}); must(r !== undefined, "saveProduct gave back undefined. Is there a return?"); ${body}`);

const concurrentUpdates: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Explain how a form that saves every field can silently undo another person\'s change.' },
    { id: 'o2', text: 'Detect a conflicting save with a version number, and choose what to show the person.' },
    { id: 'o3', text: 'Merge two edits field by field, and spot when both people changed the same field.' },
    { id: 'o4', text: 'Fix a save that "catches up" to the new version and overwrites the other edit anyway.' },
  ],
  newTerms: [
    { term: 'admin page', plain: 'The private part of a shop\'s app where staff change products, prices and stock.' },
    { term: 'conflict', plain: 'Two people changed the same thing from the same starting point. The app cannot know which change is right.' },
    { term: 'base copy', plain: 'The copy of the row a person\'s form was loaded from, with its version number. It shows what they started from.' },
    { term: 'field-level merge', plain: 'Combining two edits one field at a time: each field keeps whichever person changed it.' },
    { term: 'postmortem', plain: 'A short written report after an incident: what happened, why, and what will stop it happening again.', concept: 'postmortem' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Two cooks and one recipe card',
      intro: 'A restaurant keeps one recipe card for each dish. Two cooks each want to improve the same card.',
      pairs: [
        { icon: '📄', everyday: 'Each cook takes a photocopy of the card to scribble on', idea: 'Each person\'s form is loaded from a [[base copy]] of the row' },
        { icon: '🔁', everyday: 'Each cook later swaps the whole card for their copy', idea: 'Saving every field of the form, not just the ones you changed' },
        { icon: '😶', everyday: 'The second swap quietly throws away the first cook\'s change', idea: 'A lost update: nobody is warned' },
        { icon: '🔢', everyday: 'An edition number in the corner of the card', idea: 'A version column, raised by one on every save' },
        { icon: '✏️', everyday: 'Copying across only the lines you changed', idea: 'A [[field-level merge]]' },
      ],
      limits: 'Two cooks in one kitchen would talk to each other. Two people on an admin page cannot see each other at all. And a cook can merge by reading the card, while an app needs exact rules for which field wins.',
    },
    {
      kind: 'text',
      heading: 'The incident',
      body: 'A shop raised the price of its blue mug from 8 to 10. Ten minutes later, the shop was selling it for 8 again. Nobody had changed the price back on purpose.\n\nHere is what happened. At 10:00, Ada and Bo both opened the mug on the [[admin page]]. At 10:02, Ada saved the new price, 10. At 10:03, Bo saved a better description.\n\nBo\'s form still held the price it was loaded with: 8. When he clicked Save, the form sent every field. So his save wrote 8 back over Ada\'s 10.',
    },
    {
      kind: 'code',
      heading: 'What Bo\'s save sent to the database',
      language: 'sql',
      code: '-- The form sends every field, including the ones Bo never touched.\nUPDATE products\nSET name = \'Blue mug\', price = 8, description = \'Holds 300 ml.\'\nWHERE id = 7;',
      caption: 'Nothing in this statement is wrong on its own. The trouble is the price: Bo\'s form read it at 10:00, and it was out of date by 10:03.',
    },
    {
      kind: 'text',
      heading: 'A read-modify-write that lasts minutes',
      body: 'You met the lost update with two checkouts a moment apart. A form is the same pattern, stretched out. It reads the row, the person edits for minutes, then it writes the row back.\n\nThe longer the gap, the more likely someone else saves in between. And a form that writes every field overwrites their change, even in fields the person never touched.',
    },
    {
      kind: 'trace',
      heading: 'Watch Ada\'s price disappear',
      intro: 'A small model in plain JavaScript. The row is an object. Each form is a copy made when the page opened. Saving copies every field of the form into the row.',
      code: 'function saveWholeForm(row, form) {\n  row.name = form.name;\n  row.price = form.price;\n  row.version = row.version + 1;\n}\nconst row = { name: "Blue mug", price: 8, version: 3 };\nconst adaForm = { name: "Blue mug", price: 8 };\nconst boForm = { name: "Blue mug", price: 8 };\nadaForm.price = 10;\nsaveWholeForm(row, adaForm);\nboForm.name = "Blue mug, 300 ml";\nsaveWholeForm(row, boForm);\nconsole.log(row.name + " costs " + row.price);',
      steps: [
        { line: 6, say: 'The stored row: the mug costs 8, at version 3.', vars: { row: '{ name: "Blue mug", price: 8, version: 3 }' } },
        { line: 7, say: 'Ada opens the mug. Her form is a copy of the row.', vars: { row: '{ name: "Blue mug", price: 8, version: 3 }', adaForm: '{ name: "Blue mug", price: 8 }' } },
        { line: 8, say: 'Bo opens it too, at the same moment. His form is another copy.', vars: { row: '{ name: "Blue mug", price: 8, version: 3 }', adaForm: '{ name: "Blue mug", price: 8 }', boForm: '{ name: "Blue mug", price: 8 }' } },
        { line: 9, say: 'Ada types the new price into her form.', vars: { row: '{ name: "Blue mug", price: 8, version: 3 }', adaForm: '{ name: "Blue mug", price: 10 }', boForm: '{ name: "Blue mug", price: 8 }' } },
        { line: 10, say: 'Ada saves. Every field of her form goes into the row, and the version goes up.', vars: { row: '{ name: "Blue mug", price: 10, version: 4 }', adaForm: '{ name: "Blue mug", price: 10 }', boForm: '{ name: "Blue mug", price: 8 }' } },
        { line: 11, say: 'Bo changes only the name. His form still says price 8: it was copied before Ada saved.', vars: { row: '{ name: "Blue mug", price: 10, version: 4 }', adaForm: '{ name: "Blue mug", price: 10 }', boForm: '{ name: "Blue mug, 300 ml", price: 8 }' } },
        { line: 12, say: 'Bo saves. His old price 8 is copied over Ada\'s 10. Nothing checks the version.', vars: { row: '{ name: "Blue mug, 300 ml", price: 8, version: 5 }', adaForm: '{ name: "Blue mug", price: 10 }', boForm: '{ name: "Blue mug, 300 ml", price: 8 }' } },
        { line: 13, say: 'Bo\'s name is kept, but Ada\'s price is gone. Neither of them was told.', vars: { row: '{ name: "Blue mug, 300 ml", price: 8, version: 5 }', adaForm: '{ name: "Blue mug", price: 10 }', boForm: '{ name: "Blue mug, 300 ml", price: 8 }' }, out: 'Blue mug, 300 ml costs 8' },
      ],
    },
    {
      kind: 'text',
      heading: 'Step 1: notice the clash',
      body: 'The fix starts with a tool you know: optimistic locking. The form remembers the version it was loaded with. The save only goes ahead if the row is still at that version.\n\n`UPDATE products SET … , version = version + 1 WHERE id = 7 AND version = 3`\n\nAda\'s save matches, so the row moves to version 4. Bo\'s save, still based on version 3, matches no row: 0 rows affected. Now the app knows there is a possible [[conflict]], instead of losing Ada\'s change.',
    },
    {
      kind: 'steps',
      heading: 'Step 2: decide what happens next',
      steps: [
        { title: 'Reload and redo', detail: 'Show "Someone changed this product while you were editing." Load the new version, and let the person make their edit again. Simple, and always safe.' },
        { title: 'Merge field by field', detail: 'Compare three copies: the [[base copy]], the row now, and the form. Keep each field from whoever changed it. Bo changed the description and Ada changed the price, so both changes survive.' },
        { title: 'Ask when both changed the same field', detail: 'If Ada set the price to 10 and Bo set it to 12, no rule can know who is right. Show both values side by side, and let a person choose.' },
        { title: 'Overwrite only on purpose', detail: 'Sometimes a person really does want their version. Let them click "Save mine anyway", after they have seen what they will replace.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Who changed this field?',
      body: 'A merge looks at one field at a time. For each field it asks two questions:\n\n- **Did I change it?** Compare my form with the base copy.\n- **Did somebody else change it?** Compare the row, as it is now, with the base copy.\n\nThe two answers decide everything:\n\n- Nobody changed it: leave it.\n- Only somebody else changed it: leave it. The row already holds their value.\n- Only I changed it: take the value from my form.\n- We both changed it, to different values: a conflict. A person decides.\n- We both changed it, to the same value: no problem. We agree.',
    },
    {
      kind: 'trace',
      heading: 'Merge Bo\'s save, field by field',
      intro: 'Ada has saved already, so the row says 10. Now Bo saves. In `form[field]`, the variable `field` holds the name of the property: first "price", then "text".',
      code: `const base = { price: 8, text: "A blue mug." };
const row = { price: 10, text: "A blue mug." };
const form = { price: 8, text: "Holds 300 ml." };
for (const field of ["price", "text"]) {
  const mine = form[field] !== base[field];
  const theirs = row[field] !== base[field];
  console.log(field, mine, theirs);
  if (mine && !theirs) {
    row[field] = form[field];
  }
}
console.log(row.price, row.text);`,
      steps: [
        { line: 1, say: 'The base copy: what both forms were loaded with.', vars: { base: '{ price: 8, text: "A blue mug." }' } },
        { line: 2, say: 'The row now. Ada\'s new price is in it.', vars: { base: '{ price: 8, text: "A blue mug." }', row: '{ price: 10, text: "A blue mug." }' } },
        { line: 3, say: 'Bo\'s form. He changed only the text.', vars: { base: '{ price: 8, text: "A blue mug." }', row: '{ price: 10, text: "A blue mug." }', form: '{ price: 8, text: "Holds 300 ml." }' } },
        { line: 5, say: 'First the price. Bo\'s 8 is the same as the base, so Bo did not change it.', vars: { base: '{ price: 8, text: "A blue mug." }', row: '{ price: 10, text: "A blue mug." }', form: '{ price: 8, text: "Holds 300 ml." }', field: '"price"', mine: 'false' } },
        { line: 6, say: 'The row says 10 and the base says 8. Somebody else changed it.', vars: { base: '{ price: 8, text: "A blue mug." }', row: '{ price: 10, text: "A blue mug." }', form: '{ price: 8, text: "Holds 300 ml." }', field: '"price"', mine: 'false', theirs: 'true' } },
        { line: 7, say: 'Only they changed it, so the row keeps its 10.', vars: { base: '{ price: 8, text: "A blue mug." }', row: '{ price: 10, text: "A blue mug." }', form: '{ price: 8, text: "Holds 300 ml." }', field: '"price"', mine: 'false', theirs: 'true' }, out: 'price false true' },
        { line: 7, say: 'Now the text. Bo changed it, and nobody else did.', vars: { base: '{ price: 8, text: "A blue mug." }', row: '{ price: 10, text: "A blue mug." }', form: '{ price: 8, text: "Holds 300 ml." }', field: '"text"', mine: 'true', theirs: 'false' }, out: 'text true false' },
        { line: 9, say: 'So Bo\'s text goes into the row.', vars: { base: '{ price: 8, text: "A blue mug." }', row: '{ price: 10, text: "Holds 300 ml." }', form: '{ price: 8, text: "Holds 300 ml." }', field: '"text"', mine: 'true', theirs: 'false' } },
        { line: 12, say: 'Both changes are there.', vars: { base: '{ price: 8, text: "A blue mug." }', row: '{ price: 10, text: "Holds 300 ml." }', form: '{ price: 8, text: "Holds 300 ml." }' }, out: '10 Holds 300 ml.' },
      ],
    },
    {
      kind: 'sequence',
      heading: 'A conflict handled well',
      intro: 'The same incident, now with a version check and a field-level merge.',
      lanes: [
        { id: 'ada', label: 'Ada', icon: '💲', sub: 'changes the price' },
        { id: 'bo', label: 'Bo', icon: '📝', sub: 'changes the description' },
        { id: 'db', label: 'Database', icon: '🗄️', sub: 'products table' },
      ],
      steps: [
        { from: 'db', to: 'ada', label: 'mug, price 8, version 3', note: 'Ada opens the mug. Her page keeps the base copy, version 3.' },
        { from: 'db', to: 'bo', label: 'mug, price 8, version 3', note: 'Bo opens the same mug and gets the same base copy.' },
        { from: 'ada', to: 'db', label: 'price 10, if version 3', note: 'Ada saves. The row is still at version 3, so the change goes in.' },
        { from: 'db', to: 'ada', label: 'saved, version 4', note: 'The row is now at version 4.', tone: 'good' },
        { from: 'bo', to: 'db', label: 'new description, if version 3', note: 'Bo saves, still based on version 3.' },
        { from: 'db', to: 'bo', label: '0 rows: now version 4', note: 'Someone saved first. Nothing was overwritten.', tone: 'bad' },
        { from: 'bo', label: 'Merge: only the description is Bo\'s', note: 'Bo\'s page compares base, current row and form. Bo changed only the description, and Ada changed only the price. No field clashes.' },
        { from: 'bo', to: 'db', label: 'description only, if version 4', note: 'The merged save sends Bo\'s field, against the new version.' },
        { from: 'db', to: 'bo', label: 'saved, version 5: price 10', note: 'Both changes survive.', tone: 'good' },
      ],
    },
    {
      kind: 'text',
      heading: 'Counters are a different problem',
      body: 'Some fields are not edited by people at all. Stock, likes and view counts change because something happened, such as a sale.\n\nNever put those in an edit form. A form would write back the count it loaded minutes ago. Change them with an atomic update instead: `SET stock = stock - 1`. Then two sales at the same moment are both counted, without any conflict screen.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Retrying a conflict is not fixing it',
      body: 'A tempting "fix": when the version check fails, read the new version number and send the same save again. It passes the check, and it overwrites the other person\'s change exactly as before. A failed version check means a person must decide, or a merge must run. It never means "try harder".',
    },
    {
      kind: 'summary',
      points: [
        'A form that writes every field can silently undo changes it never showed, because its copy is minutes old.',
        'A version check notices the clash: 0 rows affected means someone saved first.',
        'On a conflict, reload, merge field by field, or ask the person. Overwrite only when they choose to.',
        'A field-level merge compares three copies: what you started from, the row now, and your form.',
        'Counters such as stock never belong in an edit form. Change them with an atomic update.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Saving every field of the form, including ones the person never touched.', why: 'Those fields hold the values from when the form was loaded. They overwrite newer changes by other people.', fix: 'Check the version. When it has moved on, send only the fields this person changed, after a merge.' },
    { mistake: 'Answering a failed version check by re-reading the version and saving again.', why: 'The second save passes the check and overwrites the other change. The check has been switched off by hand.', fix: 'Treat a failed check as a conflict. Merge, or show it to the person.' },
    { mistake: 'Putting a counter, such as stock, in an edit form.', why: 'The form writes back the number it loaded. Every sale since then is undone.', fix: 'Leave counters out of forms. Change them with SET stock = stock - 1.' },
  ],
  realWorld: [
    'Wiki and document editors show "this page was changed while you were editing" and offer to compare the two versions.',
    'Many web apps send the version number along with every save, so the database can refuse a save based on an old copy.',
    'After an incident like this, teams write a [[postmortem]] and add a test for the exact case, so it cannot come back.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'who-changed-it',
      title: 'Warm-Up: Who Changed It?',
      brief: 'Write the three small questions behind every safe save. The rows and forms are plain objects.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `return row.version !== base.version;`.',
        'Job 2: `return copy[field] !== base[field];`.',
        'Job 3: start with the case where both are true: `if (mine && theirs) return "ask";`. Then `if (mine) return "take";`. Last: `return "leave";`.',
      ],
      starterCode: `// 1. Has somebody saved since the form was loaded?
//    Compare the two versions. Give back true or false.
function isOutdated(row, base) {

}

// 2. Does this field differ from the base copy?
//    field holds a name, such as "price". Give back true or false.
function changed(copy, base, field) {

}

// 3. What should happen with one field?
//    mine:   true if I changed it
//    theirs: true if somebody else changed it
//    Give back "ask" if both changed it, "take" if only I did,
//    and "leave" in all other cases.
function decide(mine, theirs) {

}

// Try it:
const base = { price: 8, version: 3 };
const row = { price: 10, version: 4 };
console.log(isOutdated(row, base));
console.log(changed(row, base, "price"));
console.log(decide(false, true));
`,
      tests: [
        beCheck('t1', 'Version 4 against version 3: somebody saved', 'gave("isOutdated", isOutdated({ version: 4 }, { version: 3 }), true);'),
        beCheck('t2', 'The same version: nobody saved', 'gave("isOutdated", isOutdated({ version: 3 }, { version: 3 }), false);'),
        beCheck('t3', 'changed looks at the field it is asked about', 'const base = { price: 8, name: "Mug" }; const copy = { price: 10, name: "Mug" }; gave("changed for the price, 10 against 8,", changed(copy, base, "price"), true); gave("changed for the name, which is the same,", changed(copy, base, "name"), false);'),
        beCheck('t4', 'Only I changed it: "take"', 'gave("decide(true, false)", decide(true, false), "take");'),
        beCheck('t5', 'We both changed it: "ask"', 'gave("decide(true, true)", decide(true, true), "ask");'),
        beCheck('t6', 'I did not change it: "leave"', 'gave("decide(false, true)", decide(false, true), "leave"); gave("decide(false, false)", decide(false, false), "leave");'),
      ],
      solution: `function isOutdated(row, base) {
  return row.version !== base.version;
}

function changed(copy, base, field) {
  return copy[field] !== base[field];
}

function decide(mine, theirs) {
  if (mine && theirs) return "ask";
  if (mine) return "take";
  return "leave";
}

const base = { price: 8, version: 3 };
const row = { price: 10, version: 4 };
console.log(isOutdated(row, base));
console.log(changed(row, base, "price"));
console.log(decide(false, true));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'debug',
      id: 'fix-product-save',
      title: 'The Price That Changed Back',
      brief: 'Read the ticket and the evidence. Fix `saveProduct` so a save based on an old copy merges field by field, and reports a conflict when both people changed the same field.',
      difficulty: 3,
      xp: 170,
      hints: [
        'Look at what the code does when the versions differ. Does it ever stop the save?',
        'For each field, work out two facts: did this person change it (form differs from base)? Did someone else change it (row differs from base)?',
        'If both changed a field, and to different values, that field is a conflict. Collect such fields, and change nothing if there are any.',
        'Otherwise write only the fields where the form differs from the base copy, then raise the version by one.',
      ],
      ticket: {
        title: 'SHOP-212: Mug price went back to 8 by itself',
        reporter: 'Ada, pricing team',
        severity: 'high',
        body: 'I raised the blue mug from 8 to 10 at 10:02 and saw it saved. By 10:15 the shop showed 8 again. Bo says he only fixed the description. We sold 40 mugs at the old price. Last month someone added a version check, so how did this happen?',
      },
      evidence: [
        {
          label: 'What each save returned (from the save code)',
          content: 'Ada: { status: "saved" }  row now: price 10, description "A blue mug.", version 4\nBo:  { status: "saved" }  row now: price 8, description "A blue mug. Holds 300 ml.", version 5',
        },
        {
          label: 'The two forms',
          content: 'Both forms were loaded from version 3: price 8, description "A blue mug."\nAda changed: price 8 → 10\nBo changed:  description → "A blue mug. Holds 300 ml."\nBo\'s form still sent price 8, because it sends every field.',
        },
      ],
      buggyCode: '// row:  the product as it is stored now,\n//       like { name: "Blue mug", price: 8, description: "A blue mug.", version: 3 }\n// base: the copy the editor\'s form was loaded from (same shape)\n// form: every field the form sends when the editor clicks Save\n// saveProduct gives back { status: "saved" },\n// or { status: "conflict", fields: [...] } and changes nothing.\nconst FIELDS = ["name", "price", "description"];\n\nfunction saveProduct(row, base, form) {\n  if (row.version !== base.version) {\n    // Someone saved since this form was loaded.\n    // Catch up to their version, so the save goes through.\n    base.version = row.version;\n  }\n  for (const field of FIELDS) {\n    row[field] = form[field];\n  }\n  row.version = row.version + 1;\n  return { status: "saved" };\n}\n',
      tests: [
        saving('t1', 'When nobody else saved, Ada\'s new price is kept and the version goes up by one', '{ name: "Mug", price: 8, description: "A", version: 3 }', '{ name: "Mug", price: 10, description: "A" }', 'same("The status", r.status, "saved"); same("The price", row.price, 10); same("The version", row.version, 4);'),
        saving('t2', 'The incident: Bo\'s description is saved, and Ada\'s price of 10 survives', '{ name: "Mug", price: 10, description: "A", version: 4 }', '{ name: "Mug", price: 8, description: "B" }', 'same("The status", r.status, "saved"); same("The price after Bo\'s save", row.price, 10); same("The description after Bo\'s save", row.description, "B"); same("The version", row.version, 5);'),
        saving('t3', 'Both changed the price to different values: a conflict on "price" is reported', '{ name: "Mug", price: 10, description: "A", version: 4 }', '{ name: "Mug", price: 12, description: "A" }', 'same("The status", r.status, "conflict"); same("The list of fields", r.fields, ["price"]);'),
        saving('t4', 'A conflict changes nothing in the row, not even the version', '{ name: "Mug", price: 10, description: "A", version: 4 }', '{ name: "Mug", price: 12, description: "B" }', 'same("After the conflict, the price", row.price, 10); same("After the conflict, the description", row.description, "A"); same("After the conflict, the version", row.version, 4);'),
        saving('t5', 'Both changed the price to the same value: no conflict, and the save goes ahead', '{ name: "Mug", price: 10, description: "A", version: 4 }', '{ name: "Mug, 300 ml", price: 10, description: "A" }', 'same("The status", r.status, "saved"); same("The name", row.name, "Mug, 300 ml"); same("The price", row.price, 10); same("The version", row.version, 5);'),
      ],
      rootCause: 'The version check was there, but it never stopped anything. When the versions differed, the code copied the new version number into the base copy and saved anyway. That switched the check off. Bo\'s form then wrote every field, including the old price 8.\n\nThe fix is a **field-level merge**. For each field, compare the base copy with the form (did this person change it?) and with the row (did someone else?). Fields only one person changed are kept. If both changed the same field to different values, nothing is saved, and the conflict goes back to a person.',
      solution: '// row:  the product as it is stored now,\n//       like { name: "Blue mug", price: 8, description: "A blue mug.", version: 3 }\n// base: the copy the editor\'s form was loaded from (same shape)\n// form: every field the form sends when the editor clicks Save\n// saveProduct gives back { status: "saved" },\n// or { status: "conflict", fields: [...] } and changes nothing.\nconst FIELDS = ["name", "price", "description"];\n\nfunction saveProduct(row, base, form) {\n  const conflicts = [];\n  for (const field of FIELDS) {\n    const mine = form[field] !== base[field];    // this editor changed it\n    const theirs = row[field] !== base[field];   // someone else changed it\n    if (mine && theirs && form[field] !== row[field]) {\n      conflicts.push(field);\n    }\n  }\n  if (conflicts.length > 0) {\n    return { status: "conflict", fields: conflicts }; // a person decides\n  }\n  for (const field of FIELDS) {\n    if (form[field] !== base[field]) {\n      row[field] = form[field];                  // only what this editor changed\n    }\n  }\n  row.version = row.version + 1;\n  return { status: "saved" };\n}\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'concurrent-postmortem',
      title: 'Write the Postmortem',
      brief: 'Show that you understand why the price changed back, and how to stop it happening again.',
      difficulty: 3,
      xp: 100,
      passThreshold: 0.8,
      hints: ['For each field, ask: who changed it since the base copy?', 'A failed version check means "a person or a merge decides", never "save anyway".'],
      questions: [
        {
          id: 'q1', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? Both forms were loaded before either save.',
          code: 'const row = { price: 8, stock: 40 };\nconst formA = { price: 8, stock: 40 };\nconst formB = { price: 8, stock: 40 };\nformA.price = 10;\nrow.price = formA.price;\nrow.stock = formA.stock;\nformB.stock = 39;\nrow.price = formB.price;\nrow.stock = formB.stock;\nconsole.log(row.price);',
          accept: ['8'],
          explanation: 'Form B was copied while the price was still 8. Saving every field of form B writes that old 8 over form A\'s 10.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'Bo\'s save comes back with 0 rows affected, because the product is now at version 4. What should the app do?',
          options: [
            { id: 'a', text: 'Merge field by field, or show Bo what changed and let him decide.' },
            { id: 'b', text: 'Read version 4 and send Bo\'s whole form again.', feedback: 'That is the bug from the incident. The second save passes the check and overwrites Ada\'s price.' },
            { id: 'c', text: 'Throw Bo\'s edit away without saying anything.', feedback: 'Now Bo\'s change is the one silently lost. The person should be told.' },
          ],
          correct: ['a'],
          explanation: '0 rows affected is a signal that someone saved first. Either a merge combines the changes safely, or a person chooses.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading',
          prompt: 'Here are the three copies. What should a field-level merge save?',
          code: '// base (Bo\'s form was loaded from this):\n//   { price: 8, description: "A blue mug." }\n// row now (Ada saved since):\n//   { price: 10, description: "A blue mug." }\n// Bo\'s form:\n//   { price: 8, description: "Holds 300 ml." }',
          options: [
            { id: 'a', text: 'price 10, description "Holds 300 ml."' },
            { id: 'b', text: 'price 8, description "Holds 300 ml."', feedback: 'Bo never changed the price: his 8 is the same as the base. Only Ada changed it, so her 10 stays.' },
            { id: 'c', text: 'A conflict on both fields', feedback: 'Each field was changed by only one person. A conflict needs both people to change the same field.' },
          ],
          correct: ['a'],
          explanation: 'Ada changed only the price, and Bo changed only the description. Each field keeps the change made to it.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'Ada sets the price to 10. At the same time Bo, from the same base copy, sets it to 12. What is the right result?',
          options: [
            { id: 'a', text: 'A conflict on the price. Show both values, and let a person choose.' },
            { id: 'b', text: 'Keep 12, because Bo saved last.', feedback: '"Last save wins" is how Ada\'s price was lost in the incident. Neither value is clearly right.' },
            { id: 'c', text: 'Keep 11, the average.', feedback: 'Nobody asked for 11. A merge must never invent a value.' },
          ],
          correct: ['a'],
          explanation: 'When both people change the same field to different values, no rule can know who is right. That is exactly when a person must decide.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'The product form also shows the stock count, and staff can save it. Sales happen all day. What is the best change?',
          options: [
            { id: 'a', text: 'Take stock out of the form. Sales change it with SET stock = stock - 1.' },
            { id: 'b', text: 'Keep it in the form, but ask staff to save quickly.', feedback: 'Even a few seconds is enough for a sale to slip in. The form then writes back an old count.' },
            { id: 'c', text: 'Show a conflict screen after every sale.', feedback: 'Sales are not edits by people. An atomic update counts every one without any conflict.' },
          ],
          correct: ['a'],
          explanation: 'Counters change because something happened, not because someone typed a value. An atomic update keeps every change.',
        },
        {
          id: 'q6', type: 'choice', style: 'code-reading',
          prompt: 'A teammate suggests this "fix" for failed version checks. What is wrong with it?',
          code: 'if (result.rowsAffected === 0) {\n  const latest = readProduct(7);\n  form.version = latest.version;\n  saveForm(form);   // try again\n}',
          options: [
            { id: 'a', text: 'It sends the same old fields against the new version, so it overwrites the other person\'s change.' },
            { id: 'b', text: 'Nothing. Trying again is the right answer to 0 rows affected.', feedback: 'Trying again is right for an atomic update. For a person\'s edit, it throws away the other edit.' },
            { id: 'c', text: 'It should try again three times, not once.', feedback: 'Each extra try overwrites just the same. The number of tries is not the problem.' },
          ],
          correct: ['a'],
          explanation: 'Copying the new version number into the form switches the check off. Merge first, or ask the person.',
        },
      ],
    },
  ],
  masteryRequires: ['fix-product-save', 'concurrent-postmortem'],
};

/* ================================================================== */
/* real.db-failure                                                      */
/* ================================================================== */

const POOL_MODEL = '// A small model of a database pool, like the pg package\'s pool (do not change).\nfunction makePool() {\n  const errorListeners = [];\n  const pool = { databaseUp: true };\n  pool.on = (name, listener) => {\n    if (name === "error") errorListeners.push(listener);\n  };\n  // The pool calls this when an idle connection breaks.\n  // Like Node: an "error" with no listener is thrown again,\n  // and the whole process stops.\n  pool.emitError = (err) => {\n    if (errorListeners.length === 0) {\n      throw err;\n    }\n    errorListeners.forEach((listener) => listener(err));\n  };\n  pool.query = (sql, values, callback) => {\n    if (!pool.databaseUp) {\n      const err = new Error("connect ECONNREFUSED 10.0.0.5:5432");\n      err.code = "ECONNREFUSED";\n      callback(err);\n      return;\n    }\n    callback(null, { rows: [{ id: values[0], title: "Shopping list" }] });\n  };\n  return pool;\n}\n// A small model of Express\'s res object (do not change).\nfunction makeRes() {\n  const res = { statusCode: 200, body: null };\n  res.status = (code) => { res.statusCode = code; return res; };\n  res.json = (body) => { res.body = body; return res; };\n  return res;\n}\n\n';

const POOL_DEMO = '\n// Try it: once with the database up, once with it down.\nconst first = makeRes();\ngetNote({ params: { id: 7 } }, first);\nconsole.log(first.statusCode, first.body);\npool.databaseUp = false;\nconst second = makeRes();\ngetNote({ params: { id: 7 } }, second);\nconsole.log(second.statusCode, second.body);\npool.databaseUp = true;\n';

const RETRY_HELPERS = '// Helpers for trying it out (do not change).\n// fakeRead(["ECONNREFUSED", "ok"]) fails once with that code, then works.\nfunction fakeRead(outcomes) {\n  const read = (callback) => {\n    const outcome = outcomes[read.calls];\n    read.calls = read.calls + 1;\n    if (outcome === "ok") {\n      callback(null, [{ id: 7, title: "Shopping list" }]);\n      return;\n    }\n    const err = new Error("database error " + outcome);\n    err.code = outcome;\n    callback(err);\n  };\n  read.calls = 0;\n  return read;\n}\n// fakeWait(list) notes each wait in list, then carries on at once.\nfunction fakeWait(list) {\n  return (ms, next) => {\n    list.push(ms);\n    next();\n  };\n}\n\n';

const RETRY_DEMO = '\n// Try it: down twice, then back.\nconst waits = [];\nreadWithRetry(fakeRead(["ECONNREFUSED", "57P03", "ok"]), fakeWait(waits), (err, rows) => {\n  console.log(err ? err.code : rows, "waited:", waits);\n});\n';

/** One run of readWithRetry against a fake read that fails with these codes. */
const retrying = (id: string, description: string, outcomes: string, body: string): CodeTest =>
  beCheck(id, description, `const waits = []; const read = fakeRead(${outcomes}); let calls = 0; let got = null; readWithRetry(read, fakeWait(waits), (err, rows) => { calls = calls + 1; got = { err: err, rows: rows }; }); must(calls > 0, "done was never called. Whoever asked would wait for ever."); must(calls === 1, "done was called " + calls + " times. It should be called once."); ${body}`);

/** Asks for note 7 while the database is up or down. */
const outage = (id: string, description: string, up: boolean, body: string): CodeTest =>
  beCheck(id, description, `const ask = () => { const res = makeRes(); getNote({ params: { id: 7 } }, res); must(res.body !== null, "No answer was sent. The browser would wait for ever."); return res; }; pool.databaseUp = ${up}; let res; try { res = ask(); } finally { pool.databaseUp = true; } ${body}`);

const dbFailure: Lesson = {
  estimatedMinutes: 55,
  objectives: [
    { id: 'o1', text: 'Explain four ways an app goes wrong when its database disappears for a minute: crashing, hanging, leaking details and rushing back.' },
    { id: 'o2', text: 'Keep the process alive when an idle connection breaks, by listening for the pool\'s error.' },
    { id: 'o3', text: 'Answer 503 with a calm message while the database is away, and keep the details on the server.' },
    { id: 'o4', text: 'Retry only safe reads, only for connection errors, waiting a little longer each time.' },
  ],
  newTerms: [
    { term: 'restart', plain: 'Stopping a program and starting it again. Databases are restarted for upgrades and setting changes, often for under a minute.' },
    { term: '503 Service Unavailable', plain: 'The status code for "I cannot answer right now, try again soon". It tells the client the problem is temporary.' },
    { term: 'timeout', plain: 'The longest you agree to wait for something. After that, you stop waiting and treat it as a failure.' },
    { term: 'reconnect storm', plain: 'When a service comes back and every waiting program tries to connect at the same instant, knocking it over again.' },
    { term: 'process manager', plain: 'A program that starts your server, watches it, and starts a fresh copy if it stops.' },
    { term: 'stack trace', plain: 'The list of function calls that were running when an error happened, with file names and line numbers.', concept: 'stack-trace' },
    { term: 'health check', plain: 'A tiny request, such as GET /health, that asks a running copy of your app "are you working?" many times a minute.', concept: 'health-checks' },
    { term: 'postmortem', plain: 'A short written report after an incident: what happened, why, and what will stop it happening again.', concept: 'postmortem' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'When the café\'s coffee machine restarts',
      intro: 'A busy café\'s coffee machine switches itself off for forty seconds to update. How the staff react decides whether customers even notice.',
      pairs: [
        { icon: '🏃', everyday: 'A waiter panics and walks out of the café', idea: 'The process crashes when a connection breaks' },
        { icon: '⏳', everyday: 'Customers wait at the counter with no word, for ever', idea: 'A query with no [[timeout]] hangs' },
        { icon: '📖', everyday: 'A waiter reads the machine\'s error code out to customers', idea: 'A 500 reply with the [[stack trace]] inside' },
        { icon: '🪧', everyday: 'A calm sign: "Coffee back in a minute"', idea: 'A [[503 Service Unavailable|503]] reply with a friendly message' },
        { icon: '👥', everyday: 'When the machine is back, everyone presses its buttons at once', idea: 'A [[reconnect storm]]' },
      ],
      limits: 'A café has one machine and a few customers. An app can have many copies, each with its own pool, all reacting at the same moment. That makes the rush at the end much bigger than in any café.',
    },
    {
      kind: 'text',
      heading: 'The incident',
      body: 'At 02:00, the team [[restart|restarted]] the notes database for a planned upgrade. It was away for 40 seconds. The app should have shown a short "try again" message. Instead, four things went wrong.\n\n- Both copies of the app crashed the moment the database went away.\n- Some requests hung for minutes, with a spinner and no answer.\n- Other users saw a 500 page with a stack trace, including the database\'s address.\n- When the database came back, it refused connections with "sorry, too many clients already".',
    },
    {
      kind: 'pipeline',
      heading: 'Forty seconds, stage by stage',
      intro: 'Follow the incident from the restart to the rush.',
      stages: [
        { name: 'The restart begins', detail: 'PostgreSQL closes every open connection. Each pooled connection in the app receives an error, even the idle ones.', view: 'FATAL: terminating connection due to\nadministrator command   (code 57P01)' },
        { name: 'The process crashes', detail: 'The pool reports the broken idle connection as an "error". Nobody listens for it, so Node stops the whole process.', view: 'node:events:…\n      throw er; // Unhandled \'error\' event\n      ^\n\nerror: terminating connection due to administrator command\n    at … (stack shortened)\nEmitted \'error\' event on BoundPool instance at:\n    at … (shortened)' },
        { name: 'A fresh copy starts', detail: 'The [[process manager]] restarts the app. It cannot reach the database, which is still away.', view: 'connect ECONNREFUSED 10.0.0.5:5432' },
        { name: 'Requests hang or leak', detail: 'Requests waiting for a free connection have no timeout, so they wait. Failed queries reach a handler that sends the full error to the user.', view: '500 { "error": "Error: connect ECONNREFUSED\n10.0.0.5:5432\n    at pool.query (…)" }' },
        { name: 'The database is back', detail: 'Every copy, and every user pressing reload, connects at the same instant. The database hits its connection limit.', view: 'FATAL: sorry, too many clients already' },
      ],
    },
    {
      kind: 'text',
      heading: 'Problem 1: the crash',
      body: 'A pool keeps idle connections open, waiting for the next query. When the database restarts, those idle connections break too. Nobody is using them, so there is no query to fail. The pg package reports this on the pool itself, as an "error".\n\nIn Node, an "error" that nobody listens for stops the whole process. So one listener, added when the app starts, turns a crash into a line in the server log. The pool throws the broken connection away and opens a new one when it is needed.',
    },
    {
      kind: 'code',
      heading: 'What "listening" means',
      language: 'js',
      code: `const listeners = [];
function onError(fn) {
  listeners.push(fn);              // remember whom to call
}
function report(message) {
  if (listeners.length === 0) {
    throw new Error(message);      // nobody listens: the program stops
  }
  listeners.forEach((fn) => fn(message));
}

onError((message) => console.log("noted: " + message));
report("connection lost");         // noted: connection lost
console.log("still running");      // still running`,
      caption: 'A tiny model. A listener is a function that you hand over in advance. It is called when something happens. Take the `onError` line away, and the last line is never reached.',
    },
    {
      kind: 'code',
      heading: 'One listener keeps the process alive',
      language: 'js',
      code: '// Added once, right after the pool is created.\npool.on("error", (err) => {\n  console.error("idle database connection lost:", err.message);\n  // nothing else to do: the pool replaces the connection later\n});',
      caption: 'This only covers idle connections. A query that fails still reports its error to its own callback, as usual.',
    },
    {
      kind: 'text',
      heading: 'Problem 2: waiting for ever',
      body: 'In the pooling lesson you met connectionTimeoutMillis: how long a request waits for a free connection. Its default, 0, means wait for ever. While the database is away, every request piles up behind it.\n\nGive every wait a [[timeout]]. Then a request fails after a few seconds with a clear error, and the user gets an answer.',
    },
    {
      kind: 'code',
      heading: 'Settings with limits',
      language: 'js',
      code: '// Settings passed to the pg pool when the app starts.\nconst poolSettings = {\n  max: 10,                        // at most 10 connections\n  connectionTimeoutMillis: 5000,  // wait at most 5 s for a connection\n  statement_timeout: 10000,       // PostgreSQL stops any query after 10 s\n};',
      caption: 'statement_timeout is a PostgreSQL setting: the database itself cancels a query that runs too long. The pool sends it for every connection it opens.',
    },
    {
      kind: 'text',
      heading: 'Problem 3: the wrong answer',
      body: 'A database that is away for a minute is not a bug in your code, and the user cannot fix it. But it will pass. The honest answer is [[503 Service Unavailable]]: "not right now, try again soon".\n\nSo in the error handler, spot connection errors by their code and answer 503 with a calm message. Everything else stays a 500. Either way, the details go to the server log only. The stack trace in the incident showed the database\'s address and the app\'s file names.',
    },
    {
      kind: 'code',
      heading: 'Connection errors become a 503',
      language: 'js',
      code: '// Error codes that mean "cannot reach the database right now".\nconst CONNECTION_ERRORS = ["ECONNREFUSED", "57P01", "57P03"];\n\napp.use((err, req, res, next) => {\n  console.error(err.stack);  // details: server log only\n  if (CONNECTION_ERRORS.includes(err.code)) {\n    return res.status(503).json({ error: "Please try again in a minute." });\n  }\n  res.status(500).json({ error: "Something went wrong" });\n});',
      caption: 'ECONNREFUSED: nothing is listening at the database\'s address. 57P01: the database closed the connection to restart. 57P03: the database is still starting up.',
    },
    {
      kind: 'text',
      heading: 'Problem 4: the rush back',
      body: 'Retrying looks like the cure for a short outage. Done carelessly, it causes the last problem. If every copy retries every failed query at once, the returning database meets hundreds of connections in the same second.\n\nRetry carefully:\n\n- **Only reads.** A write that failed may have happened anyway. Sending it again could save it twice.\n- **Only connection errors.** A typo in the SQL will fail every time.\n- **Wait a little longer each time**, such as 100 ms, then 200, then 400. Add a small random amount, so copies do not all retry at the same instant.\n- **Give up** after a few tries, and answer 503.',
    },
    {
      kind: 'trace',
      heading: 'Try again, a little later each time',
      intro: 'A small model. `outcomes` says how each try will end. `wait` prints the waiting time, then carries on at once, so that you need not sit and wait.',
      code: `const outcomes = ["away", "away", "ok"];
const DELAYS = [100, 200, 400];
function wait(ms, next) {
  console.log("wait " + ms);
  next();
}
function attempt(n) {
  if (outcomes[n] === "ok") {
    console.log("it worked");
    return;
  }
  if (n >= DELAYS.length) {
    console.log("give up");
    return;
  }
  wait(DELAYS[n], () => attempt(n + 1));
}
attempt(0);`,
      steps: [
        { line: 17, say: 'Start with try number 0. Counting from 0 makes it easy to look up the delay.', vars: { n: '0' } },
        { line: 15, say: 'The database is away. `DELAYS[0]` is 100. We hand `wait` a function that says what to do afterwards: the next try.', vars: { n: '0' } },
        { line: 4, say: 'The first wait.', vars: { ms: '100' }, out: 'wait 100' },
        { line: 5, say: 'The waiting is over, so the function runs. It calls `attempt` with the next number.', vars: { ms: '100' } },
        { line: 15, say: 'Still away. This time the delay is `DELAYS[1]`.', vars: { n: '1' } },
        { line: 4, say: 'The second wait is longer.', vars: { ms: '200' }, out: 'wait 200' },
        { line: 8, say: 'Try number 2 works. `return` ends it here, so there is no further wait.', vars: { n: '2' }, out: 'it worked' },
      ],
    },
    {
      kind: 'text',
      heading: 'When to stop trying',
      body: 'Look at lines 11 to 14 of the model. There are three delays, so `DELAYS.length` is 3. If try number 3 fails too, no delay is left. The code gives up.\n\nSo a read is tried four times at most: once, and then three more times. Without this limit, a database that never comes back would be asked for ever.',
    },
    {
      kind: 'steps',
      heading: 'More habits of a calm app',
      steps: [
        { title: 'Fail fast while it is away', detail: 'After several connection errors in a row, stop asking the database for a few seconds. Answer 503 straight away, then try one query to see if it is back.' },
        { title: 'Report "not ready"', detail: 'A [[health check]] can try a tiny query, such as SELECT 1. If it fails, the copy reports that it is not ready, so traffic can be kept away from it until it recovers.' },
        { title: 'Keep a separate "alive" check', detail: 'Do not let the "is this process alive?" check depend on the database. Restarting your app does not bring the database back. It only adds more restarts.' },
        { title: 'Keep writes when you can', detail: 'Some writes can wait, such as "note viewed". Keep them in a queue in memory, or on disk, and send them once the database is back.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'A short outage should never crash the process',
      body: 'Databases restart for upgrades, settings and failures. Plan for it. Listen for the pool\'s "error", give every wait a timeout, answer 503 without details, and retry only safe reads, slowly. Then a 40-second restart is 40 seconds of polite "try again" messages.',
    },
    {
      kind: 'summary',
      points: [
        'Idle pooled connections break when the database restarts. Without a listener for the pool\'s "error", Node stops the process.',
        'Give every wait a timeout: for a free connection, and for each query.',
        'Answer connection errors with 503 and a calm message. Keep stack traces and addresses in the server log.',
        'Retry only reads, only connection errors, waiting longer each time, with a little randomness, and give up after a few tries.',
        'Fail fast while the database is away, so the app stays quick and the database can recover.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Creating a pool without a listener for its "error".', why: 'When the database restarts, idle connections break. With no listener, Node stops the whole process.', fix: 'Add pool.on("error", …) right after the pool is created. Note the error and carry on.' },
    { mistake: 'Retrying every failed query straight away, in a loop.', why: 'It repeats writes that may have worked, and it hammers the database the moment it returns.', fix: 'Retry only reads and only connection errors. Wait longer each time, add randomness, and stop after a few tries.' },
    { mistake: 'Sending err.message or err.stack to the user when the database is down.', why: 'It shows addresses and file names, and it tells the user nothing useful.', fix: 'Answer 503 with "Please try again in a minute". Keep the details in the server log.' },
  ],
  realWorld: [
    'Hosted databases restart for upgrades, often in a weekly window. Apps that handle it well show a short "try again" page.',
    'Many teams test this on purpose: they stop the database in a test copy of the app, and watch what users would see.',
    'After an incident like this, teams write a [[postmortem]] with a timeline, and add each missing setting to a checklist for new apps.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'calm-answers',
      title: 'Warm-Up: Three Calm Decisions',
      brief: 'Write the decisions of an app that stays calm: is the database away, what do we answer, and how long do we wait? An error is a plain object here.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `return CONNECTION_ERRORS.includes(err.code);`.',
        'Job 2: use job 1. `if (isAway(err)) return 503;`, and below it `return 500;`.',
        'Job 3: `if (n >= DELAYS.length) return "give up";`, and below it `return DELAYS[n];`.',
      ],
      starterCode: `const CONNECTION_ERRORS = ["ECONNREFUSED", "57P01", "57P03"];
const DELAYS = [100, 200, 400];

// 1. Is the database away? Give back true if err.code
//    is in the list CONNECTION_ERRORS, and false if not.
function isAway(err) {

}

// 2. Which status code do we answer?
//    503 if the database is away, 500 for every other error.
function statusFor(err) {

}

// 3. How long do we wait after try number n (0, 1, 2 ...)?
//    Give back the delay from DELAYS,
//    or "give up" when there is no delay left.
function waitAfter(n) {

}

// Try it:
console.log(isAway({ code: "57P01" }));
console.log(statusFor({ code: "42601" }));
console.log(waitAfter(0), waitAfter(3));
`,
      tests: [
        beCheck('t1', 'A refused connection means: the database is away', 'gave("isAway for ECONNREFUSED", isAway({ code: "ECONNREFUSED" }), true); gave("isAway for 57P03", isAway({ code: "57P03" }), true);'),
        beCheck('t2', 'A typo in the SQL (42601) does not', 'gave("isAway for 42601", isAway({ code: "42601" }), false);'),
        beCheck('t3', 'The answer is 503 when the database is away', 'gave("statusFor for 57P01", statusFor({ code: "57P01" }), 503);'),
        beCheck('t4', 'The answer is 500 for any other error', 'gave("statusFor for 42601", statusFor({ code: "42601" }), 500);'),
        beCheck('t5', 'The waits are 100, 200 and 400', 'gave("waitAfter(0)", waitAfter(0), 100); gave("waitAfter(1)", waitAfter(1), 200); gave("waitAfter(2)", waitAfter(2), 400);'),
        beCheck('t6', 'After try number 3 it gives up', 'gave("waitAfter(3)", waitAfter(3), "give up");'),
      ],
      solution: `const CONNECTION_ERRORS = ["ECONNREFUSED", "57P01", "57P03"];
const DELAYS = [100, 200, 400];

function isAway(err) {
  return CONNECTION_ERRORS.includes(err.code);
}

function statusFor(err) {
  if (isAway(err)) return 503;
  return 500;
}

function waitAfter(n) {
  if (n >= DELAYS.length) return "give up";
  return DELAYS[n];
}

console.log(isAway({ code: "57P01" }));
console.log(statusFor({ code: "42601" }));
console.log(waitAfter(0), waitAfter(3));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'debug',
      id: 'fix-db-outage',
      title: 'Survive the Restart',
      brief: 'Read the ticket and the evidence. Make the app survive a broken idle connection, and answer 503 without any internal details while the database is away.',
      difficulty: 3,
      xp: 170,
      hints: [
        'The first evidence line is not from a query. Which pool method lets you listen for that error?',
        'Add `pool.on("error", (err) => { console.log(err.message); });` right after the pool is created.',
        'In the query callback, what status means "try again soon"? And should `err.stack` ever reach the user?',
        'Define CONNECTION_ERRORS = ["ECONNREFUSED", "57P01", "57P03"]. If it includes err.code, answer res.status(503).json({ error: "Please try again in a minute." }). Otherwise answer 500 with "Something went wrong". Print err.message with console.log for yourself.',
      ],
      ticket: {
        title: 'OPS-77: App crashed and showed errors during the 02:00 database restart',
        reporter: 'On-duty engineer',
        severity: 'high',
        body: 'The notes database was restarted at 02:00 for a 40-second upgrade. Both copies of the app crashed straight away. Once the process manager restarted them, users got 500 pages full of internal details until the database came back. We expected a short "try again" message.',
      },
      evidence: [
        {
          label: 'Process output at 02:00:00 (shortened)',
          content: 'node:events:…\n      throw er; // Unhandled \'error\' event\n      ^\n\nerror: terminating connection due to administrator command\n    at … (stack shortened)\nEmitted \'error\' event on BoundPool instance at:\n    at … (shortened)\n(the process stopped here; the process manager started a fresh copy)',
        },
        {
          label: 'Reply to GET /notes/7 at 02:00:05 (stack lines shortened)',
          content: '500 {\n  error: "Error: connect ECONNREFUSED 10.0.0.5:5432\n    at pool.query (…)\n    at getNote (…)"\n}',
        },
        {
          label: 'Reply to GET /notes/7 at 02:01:00, database back',
          content: '200 { id: 7, title: "Shopping list" }',
        },
      ],
      buggyCode: POOL_MODEL + 'const pool = makePool();\n\n// GET /notes/:id\nfunction getNote(req, res) {\n  pool.query("SELECT id, title FROM notes WHERE id = $1", [req.params.id], (err, result) => {\n    if (err) {\n      res.status(500).json({ error: err.stack });\n      return;\n    }\n    res.json(result.rows[0]);\n  });\n}\n' + POOL_DEMO,
      tests: [
        outage('t1', 'With the database up, the note comes back with status 200', true, 'same("The status code", res.statusCode, 200); same("The title of the note", res.body.title, "Shopping list");'),
        beCheck('t2', 'An idle connection breaking does not stop the process', 'let stopped = false; try { pool.emitError(new Error("terminating connection due to administrator command")); } catch (error) { stopped = true; } must(!stopped, "An idle connection broke, and the process stopped. Nothing listens for the error of the pool.");'),
        outage('t3', 'With the database down, the reply is 503', false, 'same("With the database down, the status code", res.statusCode, 503);'),
        outage('t4', 'With the database down, the reply has a message but no address or error text', false, 'must(typeof res.body.error === "string", "The reply has no text called error. It is " + show(res.body)); const text = JSON.stringify(res.body); for (const secret of ["ECONNREFUSED", "10.0.0.5", "getNote"]) must(!text.includes(secret), "The user can read " + secret + " in the reply. Keep such details on the server.");'),
        outage('t5', 'After the database comes back, notes load again', false, 'const later = ask(); same("With the database back, the status code", later.statusCode, 200);'),
      ],
      rootCause: 'There were two bugs.\n\n**No listener for the pool\'s "error".** When the database restarted, it closed every connection, including idle ones in the pool. The pool reported that as an "error". With no listener, Node stopped the whole process. One `pool.on("error", …)` turns that into a note in the server log.\n\n**The wrong reply.** A database that is briefly away is temporary, and not the user\'s fault: that is a 503. The code sent a 500 with `err.stack`, which showed the database\'s address and the app\'s code. The details belong in the server log only.',
      solution: POOL_MODEL + 'const pool = makePool();\npool.on("error", (err) => {\n  console.log("idle connection lost:", err.message); // the pool replaces it later\n});\n// Error codes that mean "cannot reach the database right now".\nconst CONNECTION_ERRORS = ["ECONNREFUSED", "57P01", "57P03"];\n\n// GET /notes/:id\nfunction getNote(req, res) {\n  pool.query("SELECT id, title FROM notes WHERE id = $1", [req.params.id], (err, result) => {\n    if (err) {\n      console.log("database error:", err.message);  // details stay on the server\n      if (CONNECTION_ERRORS.includes(err.code)) {\n        res.status(503).json({ error: "Please try again in a minute." });\n      } else {\n        res.status(500).json({ error: "Something went wrong" });\n      }\n      return;\n    }\n    res.json(result.rows[0]);\n  });\n}\n' + POOL_DEMO,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'retry-reads-lab',
      title: 'Retry a Read, Gently',
      brief: 'Write `readWithRetry`: retry a read only for connection errors, waiting 100, 200, then 400 ms, and give up after that. Any other error comes back at once.',
      difficulty: 4,
      xp: 180,
      hints: [
        'Write an inner function `attempt(n)` that runs the read once. Start it with `attempt(0)`.',
        'In the read\'s callback: no error means `done(null, rows)`. Done.',
        'If the error code is not in CONNECTION_ERRORS, or n is already 3, call `done(err)` and stop.',
        'Otherwise call `wait(DELAYS[n], () => attempt(n + 1))`. The waits then go 100, 200, 400.',
      ],
      starterCode: RETRY_HELPERS + '// Error codes worth retrying: the database is away for now.\nconst CONNECTION_ERRORS = ["ECONNREFUSED", "57P01", "57P03"];\nconst DELAYS = [100, 200, 400];\n\n// readWithRetry(runRead, wait, done)\n//   runRead(callback): runs one read query, then calls callback(err, rows).\n//   wait(ms, next):    calls next after ms milliseconds.\n//   done(err, rows):   call this exactly once, with the final result.\n//\n// 1. Run the read. If it works, call done(null, rows).\n// 2. If it fails with a code in CONNECTION_ERRORS, wait, then try again.\n//    Wait DELAYS[0] before the first retry, DELAYS[1] before the second,\n//    and DELAYS[2] before the third.\n// 3. If the third retry also fails, give up: done(err).\n// 4. Any other error (such as "42601", a typo in the SQL) is never retried:\n//    call done(err) at once.\nfunction readWithRetry(runRead, wait, done) {\n  runRead(done); // only tries once: replace this\n}\n' + RETRY_DEMO,
      tests: [
        retrying('t1', 'A read that works the first time gives its rows, with no waiting', '["ok"]', 'must(!got.err, "done got an error, but the read worked."); must(got.rows && got.rows.length === 1, "done did not get the rows."); same("The number of reads", read.calls, 1); same("The list of waits", waits, []);'),
        retrying('t2', 'Down twice, then back: the rows arrive after waits of 100 and 200 ms', '["ECONNREFUSED", "57P03", "ok"]', 'must(!got.err, "It gave up after " + read.calls + " try, with " + (got.err && got.err.code) + ". The third try would have worked."); same("The number of reads", read.calls, 3); same("The list of waits", waits, [100, 200]); must(got.rows && got.rows.length === 1, "done did not get the rows.");'),
        retrying('t3', 'Down for good: it gives up after 4 tries, having waited 100, 200 and 400 ms', '["ECONNREFUSED", "ECONNREFUSED", "ECONNREFUSED", "ECONNREFUSED", "ok"]', 'same("The number of reads", read.calls, 4); same("The list of waits", waits, [100, 200, 400]); must(got.err && got.err.code === "ECONNREFUSED", "After the last try, done should get the error.");'),
        retrying('t4', 'A typo in the SQL ("42601") is not retried at all', '["42601", "ok"]', 'same("The number of reads", read.calls, 1); same("The list of waits", waits, []); must(got.err && got.err.code === "42601", "done should get the error 42601.");'),
        retrying('t5', 'A restart error ("57P01") is retried like the others', '["57P01", "ok"]', 'must(!got.err, "It gave up on 57P01. That code is worth another try."); same("The number of reads", read.calls, 2); same("The list of waits", waits, [100]);'),
      ],
      solution: RETRY_HELPERS + '// Error codes worth retrying: the database is away for now.\nconst CONNECTION_ERRORS = ["ECONNREFUSED", "57P01", "57P03"];\nconst DELAYS = [100, 200, 400];\n\nfunction readWithRetry(runRead, wait, done) {\n  function attempt(n) {\n    runRead((err, rows) => {\n      if (!err) {\n        done(null, rows);\n        return;\n      }\n      if (!CONNECTION_ERRORS.includes(err.code) || n >= DELAYS.length) {\n        done(err);   // not worth retrying, or out of tries\n        return;\n      }\n      wait(DELAYS[n], () => attempt(n + 1));   // a little longer each time\n    });\n  }\n  attempt(0);\n}\n' + RETRY_DEMO,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'db-failure-postmortem',
      title: 'Write the Postmortem',
      brief: 'Show that you understand what went wrong during the restart, and what a calm app does instead.',
      difficulty: 3,
      xp: 100,
      passThreshold: 0.8,
      hints: ['Ask for each problem: crash, hang, leak or rush?', 'Could repeating this action do it twice? Then do not retry it blindly.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'Nobody was using the app at 02:00:00, yet it crashed when the database restarted. Why?',
          options: [
            { id: 'a', text: 'Idle connections in the pool broke, the pool reported an "error", and nothing listened for it.' },
            { id: 'b', text: 'A query failed, and its callback threw the error.', feedback: 'No query was running. The idle connections broke on their own.' },
            { id: 'c', text: 'Node always stops when the database restarts.', feedback: 'Only when nobody listens for the pool\'s "error". With a listener, the process carries on.' },
          ],
          correct: ['a'],
          explanation: 'A pool keeps idle connections open. A restart breaks them too, and an "error" nobody listens for stops a Node process.',
        },
        {
          id: 'q2', type: 'choice', style: 'concept',
          prompt: 'The database is away for a minute. Which reply should a request get?',
          options: [
            { id: 'a', text: '503, with "Please try again in a minute."' },
            { id: 'b', text: '500, with the error message, so the user knows what broke.', feedback: 'The message can hold addresses and file names. And the problem is temporary, which is what 503 says.' },
            { id: 'c', text: '404, because the note could not be found.', feedback: 'The note may exist. The database just could not be asked.' },
          ],
          correct: ['a'],
          explanation: '503 Service Unavailable means "temporary, try again soon". Details stay in the server log.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'A query that saves a new note fails with 57P01: the database closed the connection while the query was running. Should the app retry it automatically?',
          options: [
            { id: 'a', text: 'Not blindly. If the write reached the database before the failure, a retry could save the note twice.' },
            { id: 'b', text: 'Yes, as often as needed until it works.', feedback: 'Endless retries hammer the database when it returns. And repeating a write can do it twice.' },
            { id: 'c', text: 'Yes, but only once.', feedback: 'Even one blind retry can save the note twice, if the first try got through.' },
          ],
          correct: ['a'],
          explanation: 'The INSERT may have run before the connection closed. A write needs a way to spot a repeat before it is safe to send again. ECONNREFUSED is different: the connection was refused, so the query never reached the database, and a retry cannot save it twice.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'A retry helper waits 100, 200 and 400 ms. Why also add a small random amount to each wait?',
          options: [
            { id: 'a', text: 'So many copies of the app do not all retry at the same instant when the database returns.' },
            { id: 'b', text: 'To make the tests harder to write.', feedback: 'The randomness protects the database, not the tests.' },
            { id: 'c', text: 'Random waits make each query run faster.', feedback: 'The query takes just as long. Only the moment it is sent changes.' },
          ],
          correct: ['a'],
          explanation: 'Without randomness, every copy that failed at the same moment retries at the same moment too. That is how a reconnect storm starts.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'During the outage, some pages showed a spinner for minutes. Which setting was missing?',
          options: [
            { id: 'a', text: 'A connection timeout, such as connectionTimeoutMillis: 5000' },
            { id: 'b', text: 'A bigger pool, such as max: 200', feedback: 'More connections cannot reach a database that is away. They also risk the connection limit later.' },
            { id: 'c', text: 'A listener for the pool\'s "error"', feedback: 'That stops the crash. The spinner comes from waiting with no limit.' },
          ],
          correct: ['a'],
          explanation: 'connectionTimeoutMillis defaults to 0, which means wait for ever. A limit turns a hang into a clear, fast failure.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept',
          prompt: 'Select ALL the changes that would have made this restart a non-event for users.',
          options: [
            { id: 'a', text: 'pool.on("error", …) when the pool is created' },
            { id: 'b', text: 'Timeouts for waiting on a connection and for each query' },
            { id: 'c', text: 'A 503 with a calm message for connection errors' },
            { id: 'd', text: 'Retrying every failed write straight away, as often as needed', feedback: 'That repeats writes that may have worked, and it floods the database when it returns.' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: 'Listen, limit, and answer honestly. Retries help only when they are careful: reads only, slowly, and not for ever.',
        },
      ],
    },
  ],
  masteryRequires: ['fix-db-outage', 'db-failure-postmortem'],
};

/* ================================================================== */
/* real.partial-transactions                                            */
/* ================================================================== */

const SHOP_MODEL = '// A small model of a shop database (do not change).\n// copyDb makes a full copy, so a draft can be changed safely.\nfunction copyDb(db) {\n  return {\n    stock: Object.assign({}, db.stock),\n    orders: db.orders.map((row) => Object.assign({}, row)),\n    outbox: db.outbox.map((row) => Object.assign({}, row)),\n  };\n}\n// transaction(db, work) is like BEGIN … COMMIT. work changes a draft.\n// If work throws, db is never touched (like ROLLBACK), and the error goes on.\nfunction transaction(db, work) {\n  const draft = copyDb(db);\n  work(draft);\n  db.stock = draft.stock;\n  db.orders = draft.orders;\n  db.outbox = draft.outbox;\n}\n// takeStock lowers the stock by one, or stops with an error at 0.\nfunction takeStock(db, item) {\n  if (db.stock[item] <= 0) {\n    throw new Error("Out of stock: " + item);\n  }\n  db.stock[item] = db.stock[item] - 1;\n}\n\n';

const SHOP_DEMO = '\n// Try it: one mug left, two customers.\nconst shop = { stock: { mug: 1 }, orders: [], outbox: [] };\nconst emailService = (to, text) => console.log("email to " + to + ": " + text);\nfor (const order of [{ id: 40, item: "mug", email: "sam@example.com" }, { id: 41, item: "mug", email: "ada@example.com" }]) {\n  try {\n    placeOrder(shop, order, emailService);\n    console.log("order " + order.id + ": placed");\n  } catch (error) {\n    console.log("order " + order.id + ": " + error.message);\n  }\n}\nconsole.log("orders:", shop.orders.length, "outbox:", shop.outbox.length);\n';

/** Places order 41 in a shop with this many mugs. */
const ordering = (id: string, description: string, stock: number, body: string): CodeTest =>
  beCheck(id, description, `const db = { stock: { mug: ${stock} }, orders: [], outbox: [] }; const sent = []; let problem = null; try { placeOrder(db, { id: 41, item: "mug", email: "ada@example.com" }, (to, text) => { sent.push(to); }); } catch (error) { problem = error; } ${body}`);

const OUTBOX_DEMO = '\n// Try it: the email service fails for Bo the first time.\nconst db = { outbox: [\n  { id: "email-40", to: "sam@example.com", text: "Order 40 confirmed", sent: true, attempts: 1 },\n  { id: "email-41", to: "ada@example.com", text: "Order 41 confirmed", sent: false, attempts: 0 },\n  { id: "email-42", to: "bo@example.com", text: "Order 42 confirmed", sent: false, attempts: 0 },\n] };\nlet serviceDownForBo = true;\nfunction sendEmail(to, text, key) {\n  if (to === "bo@example.com" && serviceDownForBo) throw new Error("email service timed out");\n  console.log("sent " + key + " to " + to);\n}\nconsole.log("run 1 sent", deliverOutbox(db, sendEmail));\nserviceDownForBo = false;\nconsole.log("run 2 sent", deliverOutbox(db, sendEmail));\n';

/** One run of deliverOutbox. e1 was sent before, and the service is down for e2 (b@x.test). */
const delivering = (id: string, description: string, body: string): CodeTest =>
  beCheck(id, description, `const db = { outbox: [ { id: "e1", to: "a@x.test", text: "A", sent: true, attempts: 1 }, { id: "e2", to: "b@x.test", text: "B", sent: false, attempts: 0 }, { id: "e3", to: "c@x.test", text: "C", sent: false, attempts: 0 } ] }; const calls = []; let down = ["b@x.test"]; const send = (to, text, key) => { calls.push(key); if (down.includes(to)) throw new Error("timed out"); }; const run = () => { try { return deliverOutbox(db, send); } catch (error) { must(false, "The error of one email escaped and stopped the whole run. Catch it inside the loop."); } }; const first = run(); ${body}`);

const partialTransactions: Lesson = {
  estimatedMinutes: 55,
  objectives: [
    { id: 'o1', text: 'Explain how a crash or an error between two writes leaves half an order behind.' },
    { id: 'o2', text: 'Explain why a database transaction cannot cover an email or a payment, and what the outbox pattern does instead.' },
    { id: 'o3', text: 'Write an outbox sender that delivers each message at least once, and passes a key so repeats are ignored.' },
    { id: 'o4', text: 'Describe a saga: local steps, each with a compensating step that undoes it.' },
  ],
  newTerms: [
    { term: 'outside service', plain: 'A system your app talks to that is not your database, such as an email service or a payment provider. Your transactions cannot reach into it.' },
    { term: 'outbox', plain: 'A table of messages your app still has to send. You add a row in the same transaction as the change it is about.', concept: 'saga' },
    { term: 'outbox sender', plain: 'A small program that runs every few seconds. It reads unsent rows from the outbox, sends each one, and marks it sent.' },
    { term: 'at least once', plain: 'A delivery rule: a message is never lost, but it may now and then arrive twice.' },
    { term: 'idempotent', plain: 'Doing it twice has the same effect as doing it once. Sending the same key twice to an idempotent service only acts the first time.', concept: 'idempotency' },
    { term: 'saga', plain: 'A long action split into steps, each its own transaction. If a later step fails, earlier steps are undone by compensating steps.', concept: 'saga' },
    { term: 'compensating step', plain: 'A new step that undoes the effect of an earlier one, such as a refund for a charge. It cannot erase the first step, only balance it.' },
    { term: 'postmortem', plain: 'A short written report after an incident: what happened, why, and what will stop it happening again.', concept: 'postmortem' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'An office with an out-tray',
      intro: 'In an old office, a clerk records each sale in the ledger and writes the customer a letter. A careful office never posts the letter straight away.',
      pairs: [
        { icon: '📒', everyday: 'Writing the sale in the ledger', idea: 'Saving the order in the database' },
        { icon: '📮', everyday: 'Posting the letter at once, before the ledger entry is finished', idea: 'Calling an [[outside service]] before COMMIT' },
        { icon: '📥', everyday: 'Putting the letter in the out-tray, in the same moment as the ledger entry', idea: 'Adding an [[outbox]] row in the same transaction' },
        { icon: '🧑', everyday: 'A post-room clerk empties the tray, posts each letter and ticks it off', idea: 'The [[outbox sender]]' },
        { icon: '🔖', everyday: 'A reference number on each letter, so a copy posted twice is spotted', idea: 'An [[idempotent]] key: a repeat is ignored' },
      ],
      limits: 'A torn-up letter in the tray simply never leaves. In an app, the order and its outbox row are kept or undone together by the database, so they can never disagree. The real post room is also slower: an outbox sender usually runs every few seconds.',
    },
    {
      kind: 'text',
      heading: 'The incident',
      body: 'At 09:14 the shop sold its last blue mug. Over the next minute, two more customers ordered one. Both got an email: "Thanks! Your order is confirmed."\n\nThe warehouse had no mugs to send. Worse, both orders were in the orders table, as if they had been sold. The stock still said 0.\n\nThe checkout made three changes in a row: save the order, send the email, take one mug from stock. The third step failed with "Out of stock". By then, the first two had already happened.',
    },
    {
      kind: 'text',
      heading: 'Two problems, not one',
      body: '**Two database writes without a transaction.** The order and the stock change belong together. Run one by one, an error or a crash between them leaves half the work saved. You know the fix: put both between BEGIN and COMMIT.\n\n**An email in the middle.** This one is harder. The email went to an [[outside service]]. No ROLLBACK can reach into someone\'s inbox and take it back. A transaction only covers your own database.',
    },
    {
      kind: 'trace',
      heading: 'A transaction that stops halfway',
      intro: 'First, the healthy behaviour. This model works on a draft, as in the lesson about transactions. The order is written down, then the stock turns out to be empty.',
      code: `const shop = { stock: 0, orders: 5 };
function transaction(db, work) {
  const draft = Object.assign({}, db);
  work(draft);
  Object.assign(db, draft);
}
function buyMug(draft) {
  draft.orders = draft.orders + 1;
  if (draft.stock === 0) throw new Error("Out of stock");
  draft.stock = draft.stock - 1;
}
try {
  transaction(shop, buyMug);
} catch (error) {
  console.log(error.message);
}
console.log(shop.orders);`,
      steps: [
        { line: 1, say: 'The shop has 5 orders, and no mugs left.', vars: { shop: '{ stock: 0, orders: 5 }' } },
        { line: 13, say: 'Somebody orders a mug. We hand the work over as a function: `buyMug`.', vars: { shop: '{ stock: 0, orders: 5 }' } },
        { line: 3, say: 'The transaction makes a draft: a copy of the shop.', vars: { shop: '{ stock: 0, orders: 5 }', draft: '{ stock: 0, orders: 5 }' } },
        { line: 8, say: 'The work changes the draft. The draft has 6 orders now. The shop still has 5.', vars: { shop: '{ stock: 0, orders: 5 }', draft: '{ stock: 0, orders: 6 }' } },
        { line: 9, say: 'No mugs. The error stops the work, and the transaction too. Line 5 never runs, so the draft is thrown away.', vars: { shop: '{ stock: 0, orders: 5 }', draft: '{ stock: 0, orders: 6 }' } },
        { line: 15, say: 'catch tells us what happened.', vars: { shop: '{ stock: 0, orders: 5 }' }, out: 'Out of stock' },
        { line: 17, say: 'Still 5 orders. No half an order is left behind.', vars: { shop: '{ stock: 0, orders: 5 }' }, out: '5' },
      ],
    },
    {
      kind: 'text',
      heading: 'Write down what to send, send it later',
      body: 'The fix for the email is the [[outbox]] pattern. Inside the transaction, you do not send anything. You add a row to an outbox table: "send order 41\'s confirmation to ada@example.com".\n\nNow the order, the stock change and the outbox row are kept or undone together. If the stock runs out, ROLLBACK removes the order and its outbox row. No email is ever sent.\n\nAfter COMMIT, a separate [[outbox sender]] picks up unsent rows, sends each email, and marks the row as sent.',
    },
    {
      kind: 'code',
      heading: 'The checkout, with an outbox',
      language: 'sql',
      code: 'BEGIN;\nUPDATE products SET stock = stock - 1 WHERE item = \'mug\' AND stock > 0;\n-- 0 rows affected means sold out: the app sends ROLLBACK and stops here\nINSERT INTO orders (id, item, email) VALUES (41, \'mug\', \'ada@example.com\');\nINSERT INTO outbox (kind, order_id) VALUES (\'confirmation-email\', 41);\nCOMMIT;   -- order, stock and outbox row: all kept, or none',
      caption: 'Nothing leaves the database here. The email is only a row until the outbox sender sends it.',
    },
    {
      kind: 'text',
      heading: 'Delivered at least once',
      body: 'The outbox sender can fail too. Say it sends the email, then crashes before it marks the row as sent. When it starts again, the row still looks unsent, so it sends the email a second time.\n\nSo the outbox gives you [[at least once|at-least-once]] delivery: never lost, now and then twice. To make "twice" harmless, the sender passes each row\'s id as a key. A careful email or payment service remembers keys it has seen, and ignores a repeat. That makes the call [[idempotent]].',
    },
    {
      kind: 'code',
      heading: 'Have I seen this key before?',
      language: 'js',
      code: `const seenKeys = ["email-40"];

console.log(seenKeys.includes("email-40"));   // true: it is in the list
console.log(seenKeys.includes("email-41"));   // false: this one is new

seenKeys.push("email-41");                    // remember it from now on
console.log(seenKeys.includes("email-41"));   // true`,
      caption: '`list.includes(value)` asks whether a list holds a value. That is all a service needs to spot a repeat: a list of the keys it has handled.',
    },
    {
      kind: 'trace',
      heading: 'A crash between sending and marking',
      intro: 'A small model in plain JavaScript. The email service remembers every key it has seen. The first delivery stops right after sending, like a crash.',
      code: 'const seenKeys = [];\nfunction emailService(key) {\n  if (seenKeys.includes(key)) {\n    console.log("duplicate ignored: " + key);\n    return;\n  }\n  seenKeys.push(key);\n  console.log("sent: " + key);\n}\nconst outbox = [{ id: "email-41", sent: false }];\nfunction deliver(stopBeforeMarking) {\n  for (const row of outbox) {\n    if (row.sent) continue;\n    emailService(row.id);\n    if (stopBeforeMarking) return;\n    row.sent = true;\n  }\n}\ndeliver(true);\ndeliver(false);\ndeliver(false);',
      steps: [
        { line: 10, say: 'The outbox holds one unsent row: order 41\'s email.', vars: { seenKeys: '[]', outbox: '[ { id: "email-41", sent: false } ]' } },
        { line: 19, say: 'The first delivery run. It will stop before marking, like a crash.', vars: { seenKeys: '[]', outbox: '[ { id: "email-41", sent: false } ]' } },
        { line: 14, say: 'The row is not sent yet, so the sender calls the email service with the row\'s id as the key.', vars: { seenKeys: '[]', outbox: '[ { id: "email-41", sent: false } ]' } },
        { line: 8, say: 'The service has never seen this key. It sends the email and remembers the key.', vars: { seenKeys: '[ "email-41" ]', outbox: '[ { id: "email-41", sent: false } ]' }, out: 'sent: email-41' },
        { line: 15, say: 'The sender stops here, before line 16. The row still says sent: false.', vars: { seenKeys: '[ "email-41" ]', outbox: '[ { id: "email-41", sent: false } ]' } },
        { line: 20, say: 'The sender starts again. To it, the row looks unsent.', vars: { seenKeys: '[ "email-41" ]', outbox: '[ { id: "email-41", sent: false } ]' } },
        { line: 4, say: 'The service has seen this key before, so it ignores the repeat. The customer gets one email, not two.', vars: { seenKeys: '[ "email-41" ]', outbox: '[ { id: "email-41", sent: false } ]' }, out: 'duplicate ignored: email-41' },
        { line: 16, say: 'This time the sender reaches the end and marks the row as sent.', vars: { seenKeys: '[ "email-41" ]', outbox: '[ { id: "email-41", sent: true } ]' } },
        { line: 21, say: 'A third run finds no unsent rows, so `continue` skips the row and nothing is printed.', vars: { seenKeys: '[ "email-41" ]', outbox: '[ { id: "email-41", sent: true } ]' } },
      ],
    },
    {
      kind: 'text',
      heading: 'When the outside step can fail: sagas',
      body: 'Some actions need an outside service in the middle, and its answer decides what happens next. Charging a card is the classic one. You cannot hold a transaction open while a payment provider thinks.\n\nSo you split the action into a [[saga]]: a chain of steps, each one its own short transaction. Every step that changes something has a [[compensating step]] that undoes its effect. If a later step fails, the saga runs the compensating steps for the earlier ones, newest first.',
    },
    {
      kind: 'steps',
      heading: 'A checkout saga',
      steps: [
        { title: '1. Reserve the mug', detail: 'One transaction: lower the stock, and save the order as "pending". Compensating step: put the mug back and mark the order "cancelled".' },
        { title: '2. Charge the card', detail: 'Ask the payment provider to charge, with the order id as the key. Compensating step: a refund.' },
        { title: '3. Confirm', detail: 'One transaction: mark the order "paid", and add the confirmation email to the outbox.' },
        { title: 'If step 2 fails', detail: 'The card was declined. Run step 1\'s compensating step: the mug goes back on sale, and the order is "cancelled". Every step leaves a record, so you can always see where a saga stopped.' },
      ],
    },
    {
      kind: 'sequence',
      heading: 'A saga that has to go back',
      intro: 'The card is declined in step 2. Watch how step 1 is balanced by a new step.',
      lanes: [
        { id: 'app', label: 'Shop app', icon: '🛒', sub: 'runs the saga' },
        { id: 'db', label: 'Database', icon: '🗄️', sub: 'stock and orders' },
        { id: 'pay', label: 'Payment provider', icon: '🏦', sub: 'an outside service' },
      ],
      steps: [
        { from: 'app', to: 'db', label: 'reserve 1 mug, order 41 pending', note: 'Step 1 is a transaction of its own. After COMMIT, the mug is set aside.', tone: 'good' },
        { from: 'app', to: 'pay', label: 'charge, key order-41', note: 'Step 2 asks the outside service. No transaction is open while we wait.' },
        { from: 'pay', to: 'app', label: 'declined', note: 'The card was refused. Step 2 has failed.', tone: 'bad' },
        { from: 'app', to: 'db', label: 'put 1 mug back, order 41 cancelled', note: 'ROLLBACK is no longer possible: step 1 is committed. So a compensating step balances it. It is a new transaction.' },
        { from: 'db', to: 'app', label: 'saved', note: 'The mug can be sold again. The order stays in the table as "cancelled", so everybody can see what happened.', tone: 'good' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Never talk to the outside world before COMMIT',
      body: 'An email sent, or a card charged, before COMMIT cannot be rolled back. If the transaction then fails, the customer has a confirmation for an order that does not exist. Inside the transaction, only write rows. Let the outbox sender, or the next step of a saga, talk to outside services once the data is safely committed.',
    },
    {
      kind: 'summary',
      points: [
        'Writes that belong together go in one transaction. Otherwise an error between them leaves half the work saved.',
        'A transaction only covers your own database. It cannot take back an email or a charge.',
        'The outbox pattern adds "what to send" as a row in the same transaction. A sender delivers it after COMMIT.',
        'Delivery is at least once, so pass a key with every message. An idempotent service ignores repeats.',
        'A saga splits a long action into local steps. If one fails, compensating steps undo the earlier ones.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Saving the order and changing the stock as two separate statements.', why: 'An error or a crash between them leaves an order with no stock taken, or stock taken with no order.', fix: 'Put both writes between BEGIN and COMMIT.' },
    { mistake: 'Sending the email, or charging the card, inside or before the transaction.', why: 'If the transaction rolls back, the email or charge stays. Nothing can undo it automatically.', fix: 'Write an outbox row in the transaction. Send after COMMIT.' },
    { mistake: 'Marking an outbox row as sent before actually sending it.', why: 'A crash between the two loses the message for good.', fix: 'Send first, then mark. Accept that a crash can mean a repeat, and pass a key so repeats are ignored.' },
  ],
  realWorld: [
    'Shops, banks and booking sites use an outbox table to send emails, texts and messages to other systems reliably.',
    'Payment providers commonly accept a key with each charge, so the same charge sent twice only happens once.',
    'After an incident like this, teams write a [[postmortem]] and look for every other place that calls an outside service before COMMIT.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'out-tray',
      title: 'Warm-Up: The Out-Tray',
      brief: 'Write the small parts of an outbox, and one compensating step. The tables are plain lists and objects here.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `outbox.push({ id: id, to: to, sent: false });`.',
        'Job 2: `return seenKeys.includes(key);`.',
        'Job 3 needs two lines: `shop.stock = shop.stock + 1;` and `order.status = "cancelled";`.',
      ],
      starterCode: `// 1. Put a message into the out-tray: add one row to the list outbox.
//    The row looks like { id: "email-41", to: "ada@example.com", sent: false }
function addToOutbox(outbox, id, to) {

}

// 2. The email service: was this key handled before?
//    Give back true if seenKeys holds the key.
function isRepeat(seenKeys, key) {

}

// 3. A compensating step: the card was declined.
//    Put one mug back (shop.stock goes up by one),
//    and set order.status to "cancelled".
function cancelOrder(shop, order) {

}

// Try it:
const outbox = [];
addToOutbox(outbox, "email-41", "ada@example.com");
console.log(outbox);
console.log(isRepeat(["email-41"], "email-41"));
`,
      tests: [
        beCheck('t1', 'The out-tray gets one unsent row', 'const list = []; addToOutbox(list, "email-7", "bo@example.com"); must(list.length === 1, "The outbox holds " + list.length + " rows. It should hold 1."); same("The row", list[0], { id: "email-7", to: "bo@example.com", sent: false });'),
        beCheck('t2', 'Rows that were there already stay', 'const list = [{ id: "email-1", to: "a@example.com", sent: true }]; addToOutbox(list, "email-2", "b@example.com"); same("The number of rows", list.length, 2); same("The id of the first row", list[0].id, "email-1");'),
        beCheck('t3', 'A key that was handled before is a repeat', 'gave("isRepeat for a known key", isRepeat(["k1", "k2"], "k2"), true);'),
        beCheck('t4', 'A new key is not a repeat', 'gave("isRepeat for a new key", isRepeat(["k1", "k2"], "k3"), false);'),
        beCheck('t5', 'Cancelling puts the mug back and marks the order', 'const shop = { stock: 4 }; const order = { id: 41, status: "pending" }; cancelOrder(shop, order); same("The stock", shop.stock, 5); same("The status of the order", order.status, "cancelled");'),
      ],
      solution: `function addToOutbox(outbox, id, to) {
  outbox.push({ id: id, to: to, sent: false });
}

function isRepeat(seenKeys, key) {
  return seenKeys.includes(key);
}

function cancelOrder(shop, order) {
  shop.stock = shop.stock + 1;
  order.status = "cancelled";
}

const outbox = [];
addToOutbox(outbox, "email-41", "ada@example.com");
console.log(outbox);
console.log(isRepeat(["email-41"], "email-41"));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'debug',
      id: 'fix-checkout',
      title: 'Confirmed but Never Sold',
      brief: 'Read the ticket and the evidence. Fix `placeOrder` so a failed checkout leaves nothing behind, and the confirmation email goes into the outbox instead of being sent straight away.',
      difficulty: 3,
      xp: 170,
      hints: [
        'Which of the three steps can fail? What has already happened by the time it does?',
        'Wrap the work in `transaction(db, (draft) => { ... })`, and change only `draft` inside it.',
        'Do not call sendEmail at all. Push a row onto `draft.outbox` instead: `{ id: "email-" + order.id, to: order.email, text: ..., sent: false, attempts: 0 }`.',
      ],
      ticket: {
        title: 'SHOP-318: Customers got confirmations for mugs we did not have',
        reporter: 'Warehouse team',
        severity: 'high',
        body: 'The blue mug sold out at 09:14. Two customers who ordered afterwards got "Your order is confirmed" emails. Their orders are in the orders table, but stock says 0 and there are no mugs to send. We had to email them to apologise.',
      },
      evidence: [
        {
          label: 'Checkout output, one mug left, three customers',
          content: 'email to sam@example.com: Thanks! Order 40 is confirmed.\norder 40: placed\nemail to ada@example.com: Thanks! Order 41 is confirmed.\norder 41: Out of stock: mug\nemail to bo@example.com: Thanks! Order 42 is confirmed.\norder 42: Out of stock: mug',
        },
        {
          label: 'Database afterwards',
          content: 'stock:  { mug: 0 }\norders: 40, 41, 42\n(41 and 42 failed, but their rows are still there)',
        },
      ],
      buggyCode: SHOP_MODEL + '// placeOrder saves the order, sends the confirmation email,\n// and takes one item from stock.\n// sendEmail(to, text) calls an outside email service.\nfunction placeOrder(db, order, sendEmail) {\n  db.orders.push({ id: order.id, item: order.item, email: order.email });\n  sendEmail(order.email, "Thanks! Order " + order.id + " is confirmed.");\n  takeStock(db, order.item);\n}\n' + SHOP_DEMO,
      tests: [
        ordering('t1', 'With mugs in stock, the order is saved and the stock goes down by one', 3, 'must(problem === null, "placeOrder stopped with an error: " + (problem && problem.message)); same("The number of orders", db.orders.length, 1); same("The id of the order", db.orders[0].id, 41); same("The stock", db.stock.mug, 2);'),
        ordering('t2', 'When sold out, placeOrder still reports the error', 0, 'must(problem !== null, "There are no mugs, but placeOrder did not throw an error. Let the error go on.");'),
        ordering('t3', 'When sold out, no order row is left behind', 0, 'same("The number of orders after a failed checkout", db.orders.length, 0); same("The stock", db.stock.mug, 0);'),
        ordering('t4', 'When sold out, no email is sent and nothing is added to the outbox', 0, 'must(sent.length === 0, "An email went to " + sent[0] + ", but there was no mug to sell."); same("The number of outbox rows", db.outbox.length, 0);'),
        ordering('t5', 'A good order sends nothing straight away, and adds one unsent outbox row for ada@example.com', 3, 'must(sent.length === 0, "An email was sent straight away. Put a row into the outbox instead."); same("The number of outbox rows", db.outbox.length, 1); same("The address in the outbox row", db.outbox[0].to, "ada@example.com"); same("sent in the outbox row", db.outbox[0].sent, false);'),
      ],
      rootCause: 'The checkout made three changes one after another, with nothing to undo them. When `takeStock` failed, the order row was already saved, and the email had already gone.\n\nThe fix has two parts. **A transaction** keeps the order and the stock change together: if the stock runs out, the order is never saved. **An outbox row**, written in that same transaction, replaces the direct email. A sold-out checkout rolls back its outbox row too, so no email is ever sent. A good checkout leaves an unsent row, which the outbox sender delivers after COMMIT.',
      solution: SHOP_MODEL + '// placeOrder saves the order, takes one item from stock, and leaves\n// the confirmation email in the outbox. Nothing is sent from here.\nfunction placeOrder(db, order, sendEmail) {\n  transaction(db, (draft) => {\n    draft.orders.push({ id: order.id, item: order.item, email: order.email });\n    takeStock(draft, order.item);   // if this throws, nothing is kept\n    draft.outbox.push({\n      id: "email-" + order.id,\n      to: order.email,\n      text: "Thanks! Order " + order.id + " is confirmed.",\n      sent: false,\n      attempts: 0,\n    });\n  });\n}\n' + SHOP_DEMO,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'outbox-sender-lab',
      title: 'Build the Outbox Sender',
      brief: 'Write `deliverOutbox`: send every unsent outbox row, mark the ones that worked, and keep going when one fails, so it can be tried again on the next run.',
      difficulty: 3,
      xp: 170,
      hints: [
        'Loop over `db.outbox` with `for (const row of db.outbox)`. Skip a row when `row.sent` is true.',
        'Put the call to `sendEmail(row.to, row.text, row.id)` inside `try`. Set `row.sent = true` only after it, still inside `try`.',
        'In `catch`, add one to `row.attempts`. Do not stop the loop.',
        'Count each successful send, and give the count back at the end.',
      ],
      starterCode: '// Each outbox row looks like:\n//   { id: "email-41", to: "ada@example.com", text: "...", sent: false, attempts: 0 }\n// sendEmail(to, text, key) calls the outside email service.\n// It may throw an error when the service is down.\n// The service ignores a key it has already seen, so repeats are harmless.\n//\n// deliverOutbox(db, sendEmail) must:\n// 1. Skip rows that are already sent.\n// 2. For each other row, call sendEmail(row.to, row.text, row.id).\n// 3. If it works, set row.sent = true.\n// 4. If it throws, add 1 to row.attempts, leave sent as false,\n//    and carry on with the next row.\n// 5. Give back how many rows were sent in this run.\nfunction deliverOutbox(db, sendEmail) {\n  let sentNow = 0;\n  for (const row of db.outbox) {\n    // your code here\n  }\n  return sentNow;\n}\n' + OUTBOX_DEMO,
      tests: [
        delivering('t1', 'A row that was already sent is not sent again', 'must(!calls.includes("e1") && calls.length < 3, "sendEmail was called for a row that was sent before.");'),
        delivering('t2', 'One failing row does not stop the rows after it', 'must(calls.length > 1, "After the failing row, the next row was not sent."); same("sent in the last row", db.outbox[2].sent, true);'),
        delivering('t3', 'A failed row stays unsent, and its attempts go up by one', 'same("sent in the failed row", db.outbox[1].sent, false); same("attempts in the failed row", db.outbox[1].attempts, 1);'),
        delivering('t4', 'The count is the number of rows sent in this run', 'gave("deliverOutbox, with one good row and one failing row,", first, 1);'),
        delivering('t5', 'Each row\'s id is passed to the service as its key', 'same("The list of keys the service got", calls, ["e2", "e3"]);'),
        delivering('t6', 'Once the service recovers, the next run sends only the row that failed', 'down = []; calls.length = 0; const second = run(); gave("The second run of deliverOutbox", second, 1); same("The list of keys in the second run", calls, ["e2"]); same("sent in the row that failed before", db.outbox[1].sent, true);'),
      ],
      solution: 'function deliverOutbox(db, sendEmail) {\n  let sentNow = 0;\n  for (const row of db.outbox) {\n    if (row.sent) continue;                 // already delivered\n    try {\n      sendEmail(row.to, row.text, row.id);  // the id is the key\n      row.sent = true;                      // mark only after it worked\n      sentNow = sentNow + 1;\n    } catch (error) {\n      row.attempts = row.attempts + 1;      // try again next run\n    }\n  }\n  return sentNow;\n}\n' + OUTBOX_DEMO,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'partial-postmortem',
      title: 'Write the Postmortem',
      brief: 'Show that you understand why half an order was left behind, and how the outbox and sagas prevent it.',
      difficulty: 3,
      xp: 100,
      passThreshold: 0.8,
      hints: ['A transaction covers your database, and nothing else.', 'At least once means "maybe twice". What makes twice harmless?'],
      questions: [
        {
          id: 'q1', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? There is no transaction here.',
          code: 'const db = { orders: [], stock: 0 };\nfunction placeOrder(id) {\n  db.orders.push(id);\n  if (db.stock === 0) throw new Error("Out of stock");\n  db.stock = db.stock - 1;\n}\ntry { placeOrder(41); } catch (error) {}\nconsole.log(db.orders.length);',
          accept: ['1'],
          explanation: 'The order was pushed before the stock check failed, and nothing undid it. Half an order is left behind.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'A developer moves sendEmail to just before COMMIT, inside the transaction. Is the bug fixed?',
          options: [
            { id: 'a', text: 'No. If COMMIT then fails, the email has gone, but the order was rolled back.' },
            { id: 'b', text: 'Yes. Everything inside BEGIN and COMMIT is undone together.', feedback: 'Only database changes are undone. An email that has left cannot be called back.' },
            { id: 'c', text: 'Yes, as long as the email service is fast.', feedback: 'Speed does not matter. Any failure after the email leaves a confirmation for an order that does not exist.' },
          ],
          correct: ['a'],
          explanation: 'Outside services are not part of your transaction. Write an outbox row instead, and send after COMMIT.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'The outbox sender sends an email, then crashes before marking the row. What happens next?',
          options: [
            { id: 'a', text: 'When it restarts, it sends the email again. The key lets the service ignore the repeat.' },
            { id: 'b', text: 'The email is lost for good.', feedback: 'The row is still unsent, so it will be sent again. That is the point of the outbox: nothing is lost.' },
            { id: 'c', text: 'The database rolls back the email.', feedback: 'The email has already left. The database cannot undo it.' },
          ],
          correct: ['a'],
          explanation: 'Outbox delivery is at least once. Repeats are expected, and a key makes them harmless.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept',
          prompt: 'Why must the outbox row be written in the same transaction as the order?',
          options: [
            { id: 'a', text: 'So they are kept or undone together: no email without an order, and no order without its email.' },
            { id: 'b', text: 'So the email is sent faster.', feedback: 'It is sent a little later, not faster. The gain is that order and email always agree.' },
            { id: 'c', text: 'Because outbox rows cannot be added any other way.', feedback: 'They can. But written separately, a crash between the two writes brings back the same problem.' },
          ],
          correct: ['a'],
          explanation: 'The whole point is atomicity. The order and its "to send" note live or die together.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'In a checkout saga, step 1 reserved the mug, then step 2 failed: the card was declined. What should happen?',
          options: [
            { id: 'a', text: 'Run step 1\'s compensating step: put the mug back and mark the order cancelled.' },
            { id: 'b', text: 'Send ROLLBACK to undo step 1.', feedback: 'Step 1 was its own transaction, and it is already committed. Only a new, compensating step can undo its effect.' },
            { id: 'c', text: 'Leave the mug reserved, in case the customer tries again.', feedback: 'Then the mug is stuck. Nobody else can buy it, and nobody paid for it.' },
          ],
          correct: ['a'],
          explanation: 'Each saga step commits on its own. When a later step fails, compensating steps balance the earlier ones.',
        },
        {
          id: 'q6', type: 'choice', style: 'code-reading',
          prompt: 'What is wrong with this outbox sender?',
          code: 'for (const row of db.outbox) {\n  if (row.sent) continue;\n  row.sent = true;\n  sendEmail(row.to, row.text, row.id);\n}',
          options: [
            { id: 'a', text: 'It marks the row before sending. If sending fails or the program crashes, the email is never sent.' },
            { id: 'b', text: 'It passes row.id to the service.', feedback: 'Passing the id is right. It is the key that makes repeats harmless.' },
            { id: 'c', text: 'Nothing. The order of the two lines does not matter.', feedback: 'It does. Marking first turns "maybe twice" into "maybe never".' },
          ],
          correct: ['a'],
          explanation: 'Send first, then mark. A crash between them can then only cause a repeat, which the key makes harmless.',
        },
      ],
    },
  ],
  masteryRequires: ['fix-checkout', 'partial-postmortem'],
};

/* ================================================================== */
/* real.failed-payments                                                 */
/* ================================================================== */

const WEBHOOK_DEMO = '\n// Try it: the provider sends the same event twice.\nconst shop = { orders: { 41: { id: 41, status: "pending" } }, seenEvents: [] };\nconst event = { id: "evt_901", type: "payment.succeeded", orderId: 41 };\nconst shipToCustomer = (id) => console.log("ship order " + id);\nconsole.log("reply", handleWebhook(shop, event, shipToCustomer));\nconsole.log("reply", handleWebhook(shop, event, shipToCustomer));\n';

/** Two pending orders. send(event) delivers one event to the handler and keeps its reply. */
const receiving = (id: string, description: string, body: string): CodeTest =>
  beCheck(id, description, `const db = { orders: { 41: { id: 41, status: "pending" }, 42: { id: 42, status: "pending" } }, seenEvents: [] }; const shipped = []; const send = (id, orderId) => handleWebhook(db, { id: id, type: "payment.succeeded", orderId: orderId }, (order) => { shipped.push(order); }); ${body}`);

const STATE_RULES = '// Which status may follow which (do not change).\nconst ALLOWED = {\n  pending: ["paid", "cancelled"],\n  paid: ["refunded"],\n  cancelled: [],\n  refunded: [],\n};\n// The status each provider event asks for.\nconst EVENT_STATUS = {\n  "payment.succeeded": "paid",\n  "payment.refunded": "refunded",\n};\n\n';

const STATE_DEMO = '\n// Try it: events arrive late and out of order.\nconst order = { id: 41, status: "pending", failedAttempts: 0 };\nconsole.log(applyEvent(order, { type: "payment.failed" }), order.status, order.failedAttempts);\nconsole.log(applyEvent(order, { type: "payment.succeeded" }), order.status);\nconsole.log(applyEvent(order, { type: "payment.failed" }), order.status, order.failedAttempts);\n';

/** Applies one event to an order that has this status. */
const applying = (id: string, description: string, status: string, type: string, changed: boolean, after: string, extra = ''): CodeTest =>
  beCheck(id, description, `const order = { id: 41, status: "${status}", failedAttempts: 0 }; const got = applyEvent(order, { type: "${type}" }); same("After ${type}, the status of a ${status} order", order.status, "${after}"); gave("applyEvent", got, ${changed}); ${extra}`);

const failedPayments: Lesson = {
  estimatedMinutes: 55,
  objectives: [
    { id: 'o1', text: 'Follow a simulated payment from charge to webhook, and name what can fail at each step.' },
    { id: 'o2', text: 'Explain why a charge that timed out must be retried with the same idempotency key.' },
    { id: 'o3', text: 'Fix a webhook handler so a repeated event cannot ship an order twice.' },
    { id: 'o4', text: 'Write an order state machine that ignores late and out-of-order events.' },
  ],
  newTerms: [
    { term: 'payment provider', plain: 'A company that charges cards for your shop. Your app asks it to charge, and it reports back what happened. The one in this lesson is made up.' },
    { term: 'webhook', plain: 'A request that another company\'s system sends to your app when something happens, such as "payment succeeded". You give them the address to send it to.' },
    { term: 'event id', plain: 'A unique id the provider gives each webhook event. If the same event is sent twice, it has the same id both times.' },
    { term: 'unknown outcome', plain: 'When a request times out, you do not know if it happened. The charge may have gone through, with only the reply lost.' },
    { term: 'state machine', plain: 'A list of the statuses something can have, and which status may follow which. Any other change is refused.' },
    { term: 'reconciliation', plain: 'Comparing your own records with another system\'s, and fixing any differences you find.', concept: 'reconciliation' },
    { term: 'postmortem', plain: 'A short written report after an incident: what happened, why, and what will stop it happening again.', concept: 'postmortem' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Paying for a parcel by post',
      intro: 'Imagine ordering something by post. You send a cheque, and the seller posts the parcel when the bank says the money arrived.',
      pairs: [
        { icon: '🏦', everyday: 'The bank that clears the cheque', idea: 'The [[payment provider]]' },
        { icon: '🔖', everyday: 'An order number written on the cheque', idea: 'The idempotency key sent with the charge' },
        { icon: '✉️', everyday: 'The bank\'s letter: "payment received"', idea: 'A [[webhook]] telling your app the charge succeeded' },
        { icon: '📬', everyday: 'The same letter delivered twice by mistake', idea: 'A repeated webhook, with the same [[event id]]' },
        { icon: '📋', everyday: 'An order card that moves from "waiting" to "paid" to "posted"', idea: 'A [[state machine]] for the order' },
      ],
      limits: 'A person would notice they already posted the parcel. Code does exactly what it is told, every time a letter arrives. And a webhook can arrive in seconds, or after the next one, in any order.',
    },
    {
      kind: 'text',
      heading: 'A simulated payment',
      body: 'Everything in this lesson is a simulation. The [[payment provider]] is made up, and real providers differ in their details. The shape is common, though.\n\n1. The customer clicks Pay. Your app saves the order as "pending".\n2. Your app asks the provider to charge the card. It sends an idempotency key, such as `order-41`.\n3. The provider charges the card, and answers your app.\n4. Later, the provider also sends a [[webhook]]: "payment succeeded for order 41".\n5. Your app marks the order "paid" and ships it.\n\nThe webhook matters because the answer in step 3 can get lost. Providers usually keep resending a webhook, for a while, until your app replies with a 2xx status.',
    },
    {
      kind: 'text',
      heading: 'The incident',
      body: 'One customer, Ada, received two parcels for one order, and was charged once. The warehouse lost a mug for free.\n\nThe provider had sent the "payment succeeded" webhook. The handler marked the order paid, then started shipping, which took over 30 seconds. The provider gave up waiting for a reply and sent the same event again. The handler shipped the order a second time.',
    },
    {
      kind: 'sequence',
      heading: 'One payment, two parcels',
      intro: 'Follow the same event twice. Nothing is lost here: the handler is only too slow with its reply.',
      lanes: [
        { id: 'pay', label: 'Payment provider', icon: '🏦', sub: 'simulated' },
        { id: 'app', label: 'Your app', icon: '🖥️', sub: 'the webhook handler' },
        { id: 'ware', label: 'Warehouse', icon: '📦', sub: 'packs parcels' },
      ],
      steps: [
        { from: 'pay', to: 'app', label: 'evt_901: order 41 paid', note: 'The webhook arrives. Its [[event id]] is evt_901.' },
        { from: 'app', to: 'ware', label: 'ship order 41', note: 'The handler marks the order as paid and ships it. This takes more than 30 seconds.' },
        { from: 'pay', label: 'No reply within 30 s', note: 'The provider cannot know that the event arrived. So it plans to send it again.', tone: 'bad' },
        { from: 'pay', to: 'app', label: 'evt_901: order 41 paid', note: 'The same event, with the same id.' },
        { from: 'app', to: 'ware', label: 'ship order 41', note: 'The handler never looks at the id. It ships a second parcel.', tone: 'bad' },
        { from: 'app', to: 'pay', label: '200', note: 'Now a reply arrives in time, and the provider stops. The damage is done.' },
      ],
    },
    {
      kind: 'sequence',
      heading: 'A charge that timed out',
      intro: 'A different danger: the reply to the charge is lost. Watch the same idempotency key prevent a second charge.',
      lanes: [
        { id: 'app', label: 'Your app', icon: '🖥️', sub: 'the shop' },
        { id: 'pay', label: 'Payment provider', icon: '🏦', sub: 'simulated' },
      ],
      steps: [
        { from: 'app', to: 'pay', label: 'charge 25.00, key order-41', note: 'The app asks for the charge, with the order\'s key.' },
        { from: 'pay', label: 'Card charged', note: 'The charge goes through.' },
        { from: 'pay', to: 'app', label: 'succeeded (lost)', note: 'The reply is lost on the way. The app\'s request times out. It now has an [[unknown outcome]].', tone: 'bad' },
        { from: 'app', to: 'pay', label: 'charge 25.00, key order-41', note: 'The app retries, waiting a little first. It sends the same key, not a new one.' },
        { from: 'pay', to: 'app', label: 'succeeded (same charge)', note: 'The provider has seen this key. It returns the first result and charges nothing more.', tone: 'good' },
        { from: 'pay', to: 'app', label: 'webhook: payment.succeeded', note: 'The webhook arrives too. The order is already paid, so the handler changes nothing.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Everything that can go wrong',
      body: '- **The charge times out.** It may have happened. Never retry with a new key: that is a second charge. Retry with the same key, with backoff, or ask the provider for the charge\'s status.\n- **The webhook arrives twice.** Expect it. Remember each [[event id]] you have handled, and skip repeats.\n- **Webhooks arrive out of order.** A late "payment failed" from an earlier attempt can arrive after "payment succeeded". A [[state machine]] refuses to move a paid order backwards.\n- **The webhook never arrives.** It can be lost, or your app can be down for hours. [[reconciliation|Reconciliation]] catches it.\n- **Charged, but not marked paid.** A crash between the two. Reconciliation catches this too.',
    },
    {
      kind: 'code',
      heading: 'Two small tables to look things up',
      language: 'js',
      code: `// Which status may follow which?
const ALLOWED = { pending: ["paid", "cancelled"], paid: ["refunded"] };
console.log(ALLOWED["pending"]);                    // [ "paid", "cancelled" ]
console.log(ALLOWED["pending"].includes("paid"));   // true: this move is allowed
console.log(ALLOWED["paid"].includes("pending"));   // false: never backwards

// Which status does an event ask for?
const EVENT_STATUS = { "payment.succeeded": "paid" };
console.log(EVENT_STATUS["payment.succeeded"]);     // paid
console.log(EVENT_STATUS["payment.disputed"]);      // undefined: we do not know it`,
      caption: 'The first lookup gives a list. `includes` then asks that list one question. A name with a dot in it, such as "payment.succeeded", needs quotes and square brackets.',
    },
    {
      kind: 'trace',
      heading: 'A state machine refusing bad moves',
      intro: 'A small model of an order\'s statuses. `ALLOWED` lists which status may follow which. Watch it ignore a repeat and a late event.',
      code: 'const ALLOWED = { pending: ["paid", "cancelled"], paid: ["refunded"], cancelled: [], refunded: [] };\nfunction move(order, to) {\n  if (!ALLOWED[order.status].includes(to)) {\n    console.log("ignored: " + order.status + " to " + to);\n    return;\n  }\n  order.status = to;\n  console.log("now " + to);\n}\nconst order = { id: 41, status: "pending" };\nmove(order, "paid");\nmove(order, "paid");\nmove(order, "cancelled");\nmove(order, "refunded");',
      steps: [
        { line: 10, say: 'A new order waits for its payment.', vars: { order: '{ id: 41, status: "pending" }' } },
        { line: 11, say: 'The payment succeeded. "paid" is allowed after "pending".', vars: { order: '{ id: 41, status: "pending" }' } },
        { line: 8, say: 'The status changes.', vars: { order: '{ id: 41, status: "paid" }' }, out: 'now paid' },
        { line: 12, say: 'The same news again, from a repeated webhook. "paid" is not allowed after "paid".', vars: { order: '{ id: 41, status: "paid" }' } },
        { line: 4, say: 'Ignored. Nothing happens twice.', vars: { order: '{ id: 41, status: "paid" }' }, out: 'ignored: paid to paid' },
        { line: 13, say: 'A late "cancel" from a timer that ran behind. A paid order cannot be cancelled.', vars: { order: '{ id: 41, status: "paid" }' } },
        { line: 4, say: 'Ignored too. The paid order stays paid.', vars: { order: '{ id: 41, status: "paid" }' }, out: 'ignored: paid to cancelled' },
        { line: 14, say: 'A refund. "refunded" is allowed after "paid".', vars: { order: '{ id: 41, status: "paid" }' } },
        { line: 8, say: 'The status changes. From here, nothing may follow.', vars: { order: '{ id: 41, status: "refunded" }' }, out: 'now refunded' },
      ],
    },
    {
      kind: 'text',
      heading: 'When nothing arrives: reconciliation',
      body: 'Webhooks are a fast path, not a guarantee. So add a slow, sure path: a reconciliation job that runs every few minutes.\n\nIt finds orders that have been "pending" for more than 15 minutes, and asks the provider for each payment\'s status. Then it applies the answer through the same state machine. Paid orders become "paid". Orders whose payment never went through are cancelled, and the stock is put back.\n\nOnce a day, many shops also compare the provider\'s full list of charges with their own orders. Every difference is a bug to explain.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'A timeout is not a failure',
      body: 'When a charge times out, the money may already have moved. Telling the customer "payment failed" invites them to pay again. Retrying with a new key charges them again. Treat a timeout as an unknown outcome: retry with the same key, or check the status, and keep the order pending until you know.',
    },
    {
      kind: 'summary',
      points: [
        'A payment is a conversation: charge with an idempotency key, then a webhook confirms. Either message can be lost or repeated.',
        'A charge that times out has an unknown outcome. Retry only with the same key, or check its status.',
        'Webhooks can arrive twice. Remember handled event ids, and still reply 2xx to repeats.',
        'An order state machine only allows valid moves, so late or repeated events cannot undo a payment.',
        'A reconciliation job catches webhooks that never arrive, and charges your app never recorded.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Retrying a timed-out charge with a fresh idempotency key.', why: 'The first charge may have gone through. A new key looks like a new charge, so the customer pays twice.', fix: 'Keep one key per order and attempt. Reuse it for every retry of that charge.' },
    { mistake: 'Doing the work every time a webhook arrives.', why: 'Providers send events again when they are unsure you got them. The order is shipped, or emailed, twice.', fix: 'Store each event id you handle, and skip repeats. Only act on a real status change.' },
    { mistake: 'Answering a repeated webhook with an error.', why: 'The provider treats an error as "not received" and keeps sending it.', fix: 'Reply 2xx to repeats too. You have handled the event; you just did nothing new.' },
  ],
  realWorld: [
    'Payment providers commonly send each event again, for hours or days, until your app replies with a 2xx status.',
    'Providers usually sign each webhook. Your app checks the signature, so nobody else can send a fake "payment succeeded".',
    'After an incident like this, teams write a [[postmortem]] and add a test that sends every webhook twice.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'read-the-event',
      title: 'Warm-Up: Read the Event',
      brief: 'Answer the three questions a careful webhook handler asks: is it a repeat, what does it want, and is that allowed?',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `return seenEvents.includes(event.id);`.',
        'Job 2: `return EVENT_STATUS[event.type];`. For an unknown type, this gives undefined by itself.',
        'Job 3: look up the list with `ALLOWED[from]`, then ask it: `return ALLOWED[from].includes(to);`.',
      ],
      starterCode: `const EVENT_STATUS = {
  "payment.succeeded": "paid",
  "payment.refunded": "refunded",
};
const ALLOWED = {
  pending: ["paid", "cancelled"],
  paid: ["refunded"],
  cancelled: [],
  refunded: [],
};

// 1. Was this event handled before?
//    seenEvents is a list of ids. Give back true or false.
function isRepeat(seenEvents, event) {

}

// 2. Which status does the event ask for?
//    Look up event.type in EVENT_STATUS.
function statusFor(event) {

}

// 3. May an order move from one status to another?
//    Look in ALLOWED. Give back true or false.
function mayMove(from, to) {

}

// Try it:
const event = { id: "evt_7", type: "payment.succeeded", orderId: 41 };
console.log(isRepeat(["evt_6"], event));
console.log(statusFor(event));
console.log(mayMove("paid", "cancelled"));
`,
      tests: [
        beCheck('t1', 'An event whose id is in the list is a repeat', 'gave("isRepeat for evt_7", isRepeat(["evt_6", "evt_7"], { id: "evt_7" }), true);'),
        beCheck('t2', 'An event with a new id is not', 'gave("isRepeat for evt_8", isRepeat(["evt_6", "evt_7"], { id: "evt_8" }), false);'),
        beCheck('t3', 'payment.succeeded asks for "paid"', 'gave("statusFor", statusFor({ type: "payment.succeeded" }), "paid");'),
        beCheck('t4', 'payment.refunded asks for "refunded"', 'gave("statusFor", statusFor({ type: "payment.refunded" }), "refunded");'),
        beCheck('t5', 'A pending order may become paid, and a paid one refunded', 'gave(\'mayMove("pending", "paid")\', mayMove("pending", "paid"), true); gave(\'mayMove("paid", "refunded")\', mayMove("paid", "refunded"), true);'),
        beCheck('t6', 'A paid order never goes back to pending', 'gave(\'mayMove("paid", "pending")\', mayMove("paid", "pending"), false);'),
      ],
      solution: `const EVENT_STATUS = {
  "payment.succeeded": "paid",
  "payment.refunded": "refunded",
};
const ALLOWED = {
  pending: ["paid", "cancelled"],
  paid: ["refunded"],
  cancelled: [],
  refunded: [],
};

function isRepeat(seenEvents, event) {
  return seenEvents.includes(event.id);
}

function statusFor(event) {
  return EVENT_STATUS[event.type];
}

function mayMove(from, to) {
  return ALLOWED[from].includes(to);
}

const event = { id: "evt_7", type: "payment.succeeded", orderId: 41 };
console.log(isRepeat(["evt_6"], event));
console.log(statusFor(event));
console.log(mayMove("paid", "cancelled"));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'debug',
      id: 'fix-webhook',
      title: 'Two Parcels, One Payment',
      brief: 'Read the ticket and the evidence. Fix `handleWebhook` so a repeated event never ships an order twice, and repeats still get a 200 reply.',
      difficulty: 3,
      xp: 170,
      hints: [
        'The evidence shows the same event id twice. Where could the handler remember ids it has already handled?',
        'At the top: if `db.seenEvents.includes(event.id)`, reply 200 straight away and do nothing else.',
        'Ship only when the order moves from "pending" to "paid". After handling an event, push its id onto db.seenEvents.',
      ],
      ticket: {
        title: 'SHOP-402: Customer got two parcels for one order',
        reporter: 'Warehouse team',
        severity: 'high',
        body: 'Order 41 was shipped twice. The customer was only charged once, so we lost a mug. The payment provider\'s dashboard shows it sent the "payment succeeded" event twice, because our first reply took over 30 seconds.',
      },
      evidence: [
        {
          label: 'Provider dashboard: deliveries for order 41',
          content: '14:02:10  evt_901  payment.succeeded  order 41  no reply within 30 s, will resend\n14:02:40  evt_901  payment.succeeded  order 41  reply 200',
        },
        {
          label: 'Handler output for those two deliveries',
          content: 'ship order 41\nreply 200\nship order 41\nreply 200',
        },
      ],
      buggyCode: '// db.orders:     orders by id, like { 41: { id: 41, status: "pending" } }\n// db.seenEvents: ids of events already handled, like ["evt_900"]\n// event:         like { id: "evt_901", type: "payment.succeeded", orderId: 41 }\n// ship(id):      sends the parcel. It must run once per paid order.\n// handleWebhook gives back the status code to reply with.\nfunction handleWebhook(db, event, ship) {\n  const order = db.orders[event.orderId];\n  if (event.type === "payment.succeeded") {\n    order.status = "paid";\n    ship(order.id);\n  }\n  return 200;\n}\n' + WEBHOOK_DEMO,
      tests: [
        receiving('t1', 'The first "payment succeeded" event marks the order paid, ships it once, and replies 200', 'const reply = send("evt_901", 41); gave("handleWebhook", reply, 200); same("The status of the order", db.orders[41].status, "paid"); same("The list of shipped orders", shipped, [41]);'),
        receiving('t2', 'The same event sent twice ships the order only once (the incident)', 'send("evt_901", 41); send("evt_901", 41); must(shipped.length === 1, "Order 41 was shipped " + shipped.length + " times. It should be shipped once.");'),
        receiving('t3', 'A repeated event still gets a 200 reply, so the provider stops sending it', 'send("evt_901", 41); gave("handleWebhook, for the repeat,", send("evt_901", 41), 200);'),
        receiving('t4', 'A handled event\'s id is remembered in db.seenEvents', 'send("evt_901", 41); must(db.seenEvents.includes("evt_901"), "db.seenEvents is " + show(db.seenEvents) + ". It should hold evt_901.");'),
        receiving('t5', 'A second, different "succeeded" event for an order that is already paid does not ship it again', 'send("evt_901", 41); send("evt_955", 41); must(shipped.length === 1, "A paid order was shipped again: " + shipped.length + " parcels. Ship only when the order was pending.");'),
        receiving('t6', 'Two different orders, each paid once, are both shipped', 'send("evt_901", 41); send("evt_902", 42); same("The list of shipped orders", shipped, [41, 42]);'),
      ],
      rootCause: 'The provider delivers webhooks **at least once**. When it is unsure the first delivery arrived, it sends the same event again, with the same event id. A slow reply is enough to cause that. The handler shipped on every delivery.\n\nThe fix makes the handler idempotent in two ways. It remembers every event id it has handled, and answers a repeat with 200 and nothing else. And it only ships when the order really moves from "pending" to "paid", so even a different event with the same news changes nothing.\n\nIn a real app, saving the event id and the new status happen in one transaction. Shipping goes through an outbox, so a crash cannot ship twice or not at all.',
      solution: '// db.orders:     orders by id, like { 41: { id: 41, status: "pending" } }\n// db.seenEvents: ids of events already handled, like ["evt_900"]\n// event:         like { id: "evt_901", type: "payment.succeeded", orderId: 41 }\n// ship(id):      sends the parcel. It must run once per paid order.\n// handleWebhook gives back the status code to reply with.\nfunction handleWebhook(db, event, ship) {\n  if (db.seenEvents.includes(event.id)) {\n    return 200;                 // a repeat: already handled, so just say OK\n  }\n  const order = db.orders[event.orderId];\n  if (event.type === "payment.succeeded" && order.status === "pending") {\n    order.status = "paid";\n    ship(order.id);             // only on the move from pending to paid\n  }\n  db.seenEvents.push(event.id);\n  return 200;\n}\n' + WEBHOOK_DEMO,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'order-state-lab',
      title: 'An Order That Only Moves Forward',
      brief: 'Write `applyEvent`: apply a provider event to an order, but only through the moves `ALLOWED` lists. Late, repeated and unknown events change nothing.',
      difficulty: 3,
      xp: 160,
      hints: [
        'Handle "payment.failed" first: if the order is pending, add one to failedAttempts. Either way, give back false.',
        'Look up the new status with `EVENT_STATUS[event.type]`. If there is none, give back false.',
        'Use `ALLOWED[order.status].includes(next)` to decide. Change the status and give back true only when it is allowed.',
      ],
      starterCode: STATE_RULES + '// applyEvent(order, event) gives back true if the status changed.\n// order looks like { id: 41, status: "pending", failedAttempts: 0 }\n// event looks like { type: "payment.succeeded" }\n//\n// 1. "payment.failed" never changes the status: the customer may try\n//    another card. If the order is pending, add 1 to failedAttempts.\n//    Give back false.\n// 2. Find the new status in EVENT_STATUS. Unknown types: give back false.\n// 3. If ALLOWED[order.status] includes the new status, change it and\n//    give back true.\n// 4. Otherwise change nothing and give back false.\nfunction applyEvent(order, event) {\n  order.status = EVENT_STATUS[event.type];\n  return true;\n}\n' + STATE_DEMO,
      tests: [
        applying('t1', 'A pending order becomes paid when the payment succeeds', 'pending', 'payment.succeeded', true, 'paid'),
        applying('t2', 'A late "payment failed" leaves a paid order paid', 'paid', 'payment.failed', false, 'paid'),
        applying('t3', 'A failed attempt leaves a pending order pending, and counts the attempt', 'pending', 'payment.failed', false, 'pending', 'same("failedAttempts", order.failedAttempts, 1);'),
        applying('t4', 'A paid order can be refunded', 'paid', 'payment.refunded', true, 'refunded'),
        applying('t5', 'A pending order cannot jump straight to refunded', 'pending', 'payment.refunded', false, 'pending'),
        applying('t6', 'A repeated "succeeded" for a refunded order changes nothing', 'refunded', 'payment.succeeded', false, 'refunded'),
        applying('t7', 'An unknown event type changes nothing', 'pending', 'payment.disputed', false, 'pending'),
      ],
      solution: STATE_RULES + 'function applyEvent(order, event) {\n  if (event.type === "payment.failed") {\n    if (order.status === "pending") {\n      order.failedAttempts = order.failedAttempts + 1;\n    }\n    return false;                        // the customer may try again\n  }\n  const next = EVENT_STATUS[event.type];\n  if (!next) {\n    return false;                        // an event we do not handle\n  }\n  if (!ALLOWED[order.status].includes(next)) {\n    return false;                        // late, repeated or out of order\n  }\n  order.status = next;\n  return true;\n}\n' + STATE_DEMO,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'payments-postmortem',
      title: 'Write the Postmortem',
      brief: 'Show that you can keep a simulated payment correct when messages are lost, repeated or late.',
      difficulty: 4,
      xp: 110,
      passThreshold: 0.8,
      hints: ['Ask: could this message be a repeat? Could it be late?', 'A timeout means "I do not know", not "it failed".'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'Your app asks the provider to charge order 41. After 10 seconds, the request times out. What should it do?',
          options: [
            { id: 'a', text: 'Retry with the same idempotency key, or ask the provider for the charge\'s status. Keep the order pending.' },
            { id: 'b', text: 'Retry with a new idempotency key, since the first try failed.', feedback: 'The first charge may have gone through. A new key makes the provider treat the retry as a new charge.' },
            { id: 'c', text: 'Tell the customer the payment failed, and cancel the order.', feedback: 'The money may already have moved. The customer could pay again, or lose their order.' },
          ],
          correct: ['a'],
          explanation: 'A timeout is an unknown outcome. The same key lets the provider spot a repeat and return the first result.',
        },
        {
          id: 'q2', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? The same webhook event is delivered twice.',
          code: 'const seen = [];\nlet shipped = 0;\nfunction handle(event) {\n  if (seen.includes(event.id)) return 200;\n  seen.push(event.id);\n  shipped = shipped + 1;\n  return 200;\n}\nhandle({ id: "evt_901" });\nhandle({ id: "evt_901" });\nconsole.log(shipped);',
          accept: ['1'],
          explanation: 'The second delivery has an id already in `seen`, so it returns early. The order ships once.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'Your handler sees a repeated event id. Which reply should it send?',
          options: [
            { id: 'a', text: '200: the event was handled before, and nothing more needs doing.' },
            { id: 'b', text: '409 Conflict, so the provider knows it made a mistake.', feedback: 'To the provider, an error means "not received". It would keep sending the event.' },
            { id: 'c', text: 'No reply at all.', feedback: 'With no reply, the provider assumes the delivery failed and sends it again.' },
          ],
          correct: ['a'],
          explanation: 'Reply 2xx to every event you have handled, including repeats. That is how the provider knows to stop.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'Order 41 is paid. Then a "payment failed" event arrives, from the customer\'s first card, which was declined earlier. What should happen?',
          options: [
            { id: 'a', text: 'Nothing. The event is late, and a paid order must not move backwards.' },
            { id: 'b', text: 'Mark the order failed and cancel the parcel.', feedback: 'The customer did pay, with their second card. The late event is about an older attempt.' },
            { id: 'c', text: 'Refund the payment to be safe.', feedback: 'The payment is real and the order is valid. Nothing needs refunding.' },
          ],
          correct: ['a'],
          explanation: 'Webhooks can arrive out of order. A state machine that only allows forward moves ignores the late event.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'Your app was down for two hours. The provider stopped resending some webhooks. Which part of the design still finds those payments?',
          options: [
            { id: 'a', text: 'The reconciliation job, which asks the provider about orders pending for too long.' },
            { id: 'b', text: 'The idempotency key.', feedback: 'The key stops double charges. It does not tell you about a payment you never heard of.' },
            { id: 'c', text: 'Nothing can find them now.', feedback: 'The provider still knows every charge. Reconciliation asks it.' },
          ],
          correct: ['a'],
          explanation: 'Webhooks are the fast path. Reconciliation is the slow, sure path that catches whatever they miss.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept',
          prompt: 'Select ALL the statements that are true for the payments in this lesson.',
          options: [
            { id: 'a', text: 'A webhook can arrive more than once.' },
            { id: 'b', text: 'Webhooks can arrive in a different order from the events that caused them.' },
            { id: 'c', text: 'A charge that timed out may still have gone through.' },
            { id: 'd', text: 'Once the provider replies to a charge, no webhook will follow.', feedback: 'The webhook is still sent. It is how your app hears about results even when the reply is lost.' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: 'Repeated, late and lost messages are all normal. Idempotency keys, event ids, a state machine and reconciliation handle them.',
        },
      ],
    },
  ],
  masteryRequires: ['fix-webhook', 'payments-postmortem'],
};

/* ================================================================== */
/* real.data-inconsistency                                              */
/* ================================================================== */

const RECONCILE_DEMO = '\n// Try it: accounts (the source of truth) against billing\'s copy.\nconst accounts = [\n  { id: 1, email: "ada@example.com" },\n  { id: 2, email: "bo@example.com" },\n  { id: 3, email: "cy@example.com" },\n];\nconst billing = [\n  { id: 1, email: "ada@example.com" },\n  { id: 2, email: "bo@old-mail.example" },\n  { id: 9, email: "gone@example.com" },\n];\nconsole.log(reconcile(accounts, billing));\nrepair(billing, accounts);\nconsole.log(reconcile(accounts, billing));\n';

/** src holds ids 1 to 4. In the copy, 3 is missing, 7 is extra, and the email of 2 is old. */
const comparing = (id: string, description: string, body: string): CodeTest =>
  beCheck(id, description, `const src = [ { id: 1, email: "a@x.test" }, { id: 2, email: "b@x.test" }, { id: 3, email: "c@x.test" }, { id: 4, email: "d@x.test" } ]; const copy = [ { id: 1, email: "a@x.test" }, { id: 2, email: "old-b@x.test" }, { id: 7, email: "g@x.test" }, { id: 4, email: "d@x.test" } ]; const report = (a, b) => { const r = reconcile(a, b); must(r && r.missing && r.extra && r.mismatched, "reconcile should give back an object with the lists missing, extra and mismatched. It gave back " + show(r)); return r; }; const clean = (when) => { const r = report(src, copy); same(when + ", the list missing", r.missing, []); same(when + ", the list extra", r.extra, []); same(when + ", the list mismatched", r.mismatched, []); same(when + ", the number of rows in the copy", copy.length, 4); }; ${body}`);

const dataInconsistency: Lesson = {
  estimatedMinutes: 55,
  objectives: [
    { id: 'o1', text: 'Name the usual causes when two copies of the same data disagree.' },
    { id: 'o2', text: 'Choose the source of truth for a piece of data, and explain why the copies must follow it.' },
    { id: 'o3', text: 'Write a reconciliation that finds missing, extra and mismatched records.' },
    { id: 'o4', text: 'Repair copies with a fix that is safe to run more than once.' },
  ],
  newTerms: [
    { term: 'source of truth', plain: 'The one system whose copy of a piece of data counts. When copies disagree, the source of truth wins.' },
    { term: 'copy', plain: 'Data kept in a second place for speed or convenience, such as a search index or a dashboard total. It must follow the source of truth.' },
    { term: 'search index', plain: 'A separate copy of product data, arranged so a search box can find words quickly.' },
    { term: 'cache', plain: 'A short-lived copy of an answer kept close by, so the next request for it is fast.', concept: 'caching' },
    { term: 'dual write', plain: 'Code that writes the same change to two systems, one after the other. If the second write fails, they disagree.' },
    { term: 'reconciliation', plain: 'Comparing your records with another system\'s, and fixing any differences you find.', concept: 'reconciliation' },
    { term: 'backfill', plain: 'Filling a copy again from the source of truth, for records it missed or got wrong.' },
    { term: 'invariant', plain: 'A rule that must always be true of your data, such as "the day\'s total equals the sum of the day\'s orders".' },
    { term: 'postmortem', plain: 'A short written report after an incident: what happened, why, and what will stop it happening again.', concept: 'postmortem' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'One family calendar, many diaries',
      intro: 'A family keeps one calendar on the kitchen wall. Each person also copies the dates into their own diary.',
      pairs: [
        { icon: '📅', everyday: 'The calendar on the kitchen wall', idea: 'The [[source of truth]]' },
        { icon: '📓', everyday: 'Each person\'s own diary', idea: 'A [[copy]]: a [[search index]], a dashboard, another service\'s table' },
        { icon: '📞', everyday: 'A phone message about a change that never got passed on', idea: 'A lost or failed message: the copy never hears about the change' },
        { icon: '✏️', everyday: 'Someone fixes a date in their diary, but not on the wall', idea: 'A manual fix made in one system only' },
        { icon: '🔎', everyday: 'Every Sunday, comparing each diary with the wall', idea: '[[reconciliation|Reconciliation]]: find and fix the differences' },
      ],
      limits: 'A family has a few diaries and a handful of dates. An app can have millions of records in several copies, changing every second. So the Sunday check must be a program, and it must cope with copies that are just a few seconds behind.',
    },
    {
      kind: 'text',
      heading: 'The incident',
      body: 'Last month, the shop split its app into services. This week, three odd reports arrived:\n\n- The sales dashboard said 12,480 for Monday. The orders added up to 12,395.\n- The search box showed a teapot that had been deleted two days ago.\n- Billing sent invoices to Bo\'s old email address. The accounts service had his new one.\n\nNothing crashed, and no error appeared anywhere. Each system was sure it was right. That is what makes inconsistent data dangerous: it is silent.',
    },
    {
      kind: 'text',
      heading: 'Copies drift',
      body: 'Every one of those numbers is a [[copy]]. The dashboard keeps its own total. The search index keeps its own list of products. Billing keeps its own customer table, so it can work when the accounts service is slow.\n\nCopies make systems fast and independent. But each copy must hear about every change, exactly as it happened. Miss one message, and the copy is wrong until someone notices.',
    },
    {
      kind: 'steps',
      heading: 'The usual causes',
      steps: [
        { title: 'A dual write', detail: 'The code saves to its own database, then calls another system. If the second call fails, the two disagree. This is the [[dual write]] problem: the outbox pattern fixes it.' },
        { title: 'A failed consumer', detail: 'The message was sent, but the consumer kept failing on it. After a few tries, it went to the dead-letter queue, and nobody looked there.' },
        { title: 'A message handled twice', detail: 'Delivery is at least once. A dashboard that adds every order message to a running total counts a repeat twice, unless it skips message ids it has seen.' },
        { title: 'Eventual consistency, misread', detail: 'A copy a few seconds behind is normal. Comparing it with the source at that moment shows a "difference" that will fix itself.' },
        { title: 'A [[cache]] that was never cleared', detail: 'The data changed, but an old answer was still kept close by, and still served.' },
        { title: 'A manual fix in one place', detail: 'Someone corrected a customer\'s email in billing\'s table by hand, but not in the accounts service. The next update from accounts brought the old email back.' },
      ],
    },
    {
      kind: 'text',
      heading: 'First, decide who is right',
      body: 'Before you can fix anything, decide the [[source of truth]] for each piece of data. Orders are true in the orders service. Emails are true in the accounts service. Product listings are true in the catalogue.\n\nEverything else is a copy. A copy is never fixed by hand. It is fixed by taking the value from the source again. Otherwise you have two "truths", and the next message overwrites one of them.',
    },
    {
      kind: 'trace',
      heading: 'Comparing a copy with the source',
      intro: 'A small model of a reconciliation: the orders service is the source, and the dashboard keeps a copy. Each record has an id and a total.',
      code: 'const orders = [{ id: 1, total: 20 }, { id: 2, total: 35 }, { id: 3, total: 15 }];\nconst dashboard = [{ id: 1, total: 20 }, { id: 2, total: 30 }, { id: 4, total: 50 }];\nfor (const order of orders) {\n  const copy = dashboard.find((row) => row.id === order.id);\n  if (!copy) {\n    console.log("missing: " + order.id);\n  } else if (copy.total !== order.total) {\n    console.log("mismatch: " + order.id + " " + copy.total + " vs " + order.total);\n  }\n}\nfor (const row of dashboard) {\n  if (!orders.find((order) => order.id === row.id)) {\n    console.log("extra: " + row.id);\n  }\n}',
      steps: [
        { line: 1, say: 'The source of truth: three orders.', vars: { orders: '3 orders: ids 1, 2, 3' } },
        { line: 2, say: 'The dashboard\'s copy. It looks similar, but is it the same?', vars: { orders: '3 orders: ids 1, 2, 3', dashboard: '3 rows: ids 1, 2, 4' } },
        { line: 4, say: 'Order 1: the copy has it, with the same total. Nothing to report.', vars: { orders: '3 orders: ids 1, 2, 3', dashboard: '3 rows: ids 1, 2, 4', order: '{ id: 1, total: 20 }', copy: '{ id: 1, total: 20 }' } },
        { line: 8, say: 'Order 2: the copy says 30, the source says 35. Perhaps a price change never reached the dashboard.', vars: { orders: '3 orders: ids 1, 2, 3', dashboard: '3 rows: ids 1, 2, 4', order: '{ id: 2, total: 35 }', copy: '{ id: 2, total: 30 }' }, out: 'mismatch: 2 30 vs 35' },
        { line: 6, say: 'Order 3: the copy has no row at all. Its message was lost, or failed.', vars: { orders: '3 orders: ids 1, 2, 3', dashboard: '3 rows: ids 1, 2, 4', order: '{ id: 3, total: 15 }', copy: 'undefined' }, out: 'missing: 3' },
        { line: 13, say: 'Now the other way round. Row 4 is in the copy, but not in the source. Perhaps the order was deleted, and the copy never heard.', vars: { orders: '3 orders: ids 1, 2, 3', dashboard: '3 rows: ids 1, 2, 4', row: '{ id: 4, total: 50 }' }, out: 'extra: 4' },
      ],
    },
    {
      kind: 'pipeline',
      heading: 'A reconciliation job, stage by stage',
      intro: 'Teams run this as a scheduled background job, for example every night, for each copy that matters.',
      stages: [
        { name: 'Read both sides', detail: 'Read the records from the source and the copy, for the same period. Skip the last few minutes: those may simply not have arrived yet.', view: 'orders service: 1,204 orders (Monday)\ndashboard:      1,206 rows   (Monday)' },
        { name: 'Compare', detail: 'Match records by id. List the missing, the extra and the mismatched.', view: 'missing     3\nextra       5\nmismatched  1' },
        { name: 'Check the rules', detail: 'Test each [[invariant]] too, such as "the day\'s total equals the sum of its orders".', view: 'dashboard total 12,480\nsum of orders   12,395   ✗' },
        { name: 'Repair from the source', detail: 'Copy the right values from the source of truth. The repair is safe to run twice: running it again changes nothing.', view: 'add 3 · remove 5 · fix 1' },
        { name: 'Report', detail: 'Write down the counts, and tell the team when they are not zero. Each difference points at a bug to find.', view: 'Monday: 9 differences, repaired\ncause to find: lost order messages' },
      ],
    },
    {
      kind: 'text',
      heading: 'Repair, then find the cause',
      body: 'A repair puts the copy right today. It does not stop tomorrow\'s drift. So for every difference, ask why it happened: a failed consumer, a dual write, a repeat counted twice.\n\nFor big gaps, rebuild the copy with a [[backfill]], or replay the messages it missed. Make every repair idempotent: it sets values from the source, instead of adding or subtracting. Then running it twice, or after a crash halfway, does no harm.',
    },
    {
      kind: 'code',
      heading: 'Repairing a list, row by row',
      language: 'js',
      code: `const copy = [
  { id: 1, email: "ada@old.example" },
  { id: 9, email: "gone@example.com" },
];

// Wrong value: find the row and set it.
const row = copy.find((r) => r.id === 1);
row.email = "ada@example.com";

// Extra row: find its place, then take it out.
const place = copy.findIndex((r) => r.id === 9);
console.log(place);          // 1: places are counted from 0
copy.splice(place, 1);       // from this place, take out 1 entry

// Missing row: add it.
copy.push({ id: 2, email: "bo@example.com" });
console.log(copy.length, copy[0].email);   // 2 ada@example.com`,
      caption: '`find` gives you the row itself, not a copy of it. So `row.email = ...` changes the list. `findIndex` works like `find`, but gives the place in the list. `splice(place, count)` takes entries out.',
    },
    {
      kind: 'trace',
      heading: 'Why a repair sets, and never adds',
      intro: 'The source says 35. Both dashboards say 30. One repair adds the difference, the other one sets the value. Then the same repair runs a second time, by accident.',
      code: `const source = 35;
const gap = source - 30;
let added = 30;
let set = 30;
added = added + gap;
set = source;
console.log(added, set);
added = added + gap;
set = source;
console.log(added, set);`,
      steps: [
        { line: 2, say: 'The dashboards are 5 too low.', vars: { source: '35', gap: '5' } },
        { line: 4, say: 'Both dashboards start with the same wrong total.', vars: { source: '35', gap: '5', added: '30', set: '30' } },
        { line: 5, say: 'The first repair adds the gap.', vars: { source: '35', gap: '5', added: '35', set: '30' } },
        { line: 6, say: 'The second repair takes the value from the source.', vars: { source: '35', gap: '5', added: '35', set: '35' } },
        { line: 7, say: 'After one run, both are right. You cannot see a difference yet.', vars: { source: '35', gap: '5', added: '35', set: '35' }, out: '35 35' },
        { line: 8, say: 'The repair runs again. Adding goes wrong now.', vars: { source: '35', gap: '5', added: '40', set: '35' } },
        { line: 9, say: 'Setting changes nothing, because the value is right already.', vars: { source: '35', gap: '5', added: '40', set: '35' } },
        { line: 10, say: 'Only the repair that sets the value is safe to run twice.', vars: { source: '35', gap: '5', added: '40', set: '35' }, out: '40 35' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Never fix a copy by hand',
      body: 'Correcting a copy directly feels quick. But the source still holds the old value, and the next update from it overwrites your fix. Or worse, your fix survives, and now two systems hold different "truths". Fix the source of truth, and let the change flow to the copies, or repair them from it.',
    },
    {
      kind: 'summary',
      points: [
        'Every copy of data can drift: dual writes, failed consumers, repeats, stale caches, lost messages and manual fixes.',
        'Decide the source of truth for each piece of data. Copies follow it, and are never fixed by hand.',
        'A reconciliation compares the source with a copy, and lists the missing, the extra and the mismatched.',
        'Skip the last few minutes when comparing: under eventual consistency, a copy is allowed to be a little behind.',
        'Repair by setting values from the source, so the repair is safe to run twice. Then find the cause.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Fixing a wrong value directly in the copy.', why: 'The source still holds the old value. The next update overwrites the fix, or two "truths" now exist.', fix: 'Fix the source of truth, then repair the copy from it.' },
    { mistake: 'Keeping a running total by adding each message as it arrives.', why: 'A repeated message is counted twice, and a lost one never. The total drifts.', fix: 'Skip message ids already seen, and check the total against the source regularly.' },
    { mistake: 'Comparing a copy with the source up to this very second.', why: 'Messages from the last few seconds are still on their way. You chase "differences" that fix themselves.', fix: 'Leave a margin, such as the last 15 minutes, out of the comparison.' },
  ],
  realWorld: [
    'Banks reconcile their records against each payment network every day, and investigate every difference.',
    'Search features often rebuild their whole index from the database now and then, as well as updating it with each change.',
    'After an incident like this, teams write a [[postmortem]], decide the source of truth for each field, and add a nightly reconciliation.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'one-row-at-a-time',
      title: 'Warm-Up: One Row at a Time',
      brief: 'Write the three small moves that every repair is made of: notice a missing row, correct a wrong one, and take out an extra one.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `find` gives undefined when there is no such row. So: `return copy.find((row) => row.id === id) === undefined;`.',
        'Job 2: `const row = copy.find((r) => r.id === id);` and then `row.email = email;`.',
        'Job 3: `const place = copy.findIndex((r) => r.id === id);` and then `copy.splice(place, 1);`.',
      ],
      starterCode: `// copy is a list of rows, such as { id: 1, email: "ada@example.com" }.

// 1. Is there no row with this id? Give back true or false.
function isMissing(copy, id) {

}

// 2. Set the email of the row with this id.
function fixEmail(copy, id, email) {

}

// 3. Take the row with this id out of the list.
function removeRow(copy, id) {

}

// Try it:
const copy = [
  { id: 1, email: "ada@old.example" },
  { id: 9, email: "gone@example.com" },
];
console.log(isMissing(copy, 3));
fixEmail(copy, 1, "ada@example.com");
removeRow(copy, 9);
console.log(copy);
`,
      tests: [
        beCheck('t1', 'An id that no row has is missing', 'gave("isMissing for id 3", isMissing([{ id: 1, email: "a" }, { id: 2, email: "b" }], 3), true);'),
        beCheck('t2', 'An id that a row has is not missing', 'gave("isMissing for id 2", isMissing([{ id: 1, email: "a" }, { id: 2, email: "b" }], 2), false);'),
        beCheck('t3', 'fixEmail changes the right row, and no other', 'const list = [{ id: 1, email: "a" }, { id: 2, email: "b" }]; fixEmail(list, 2, "new"); same("The list", list, [{ id: 1, email: "a" }, { id: 2, email: "new" }]);'),
        beCheck('t4', 'removeRow takes out the right row, and no other', 'const list = [{ id: 1, email: "a" }, { id: 2, email: "b" }, { id: 3, email: "c" }]; removeRow(list, 2); same("The list", list, [{ id: 1, email: "a" }, { id: 3, email: "c" }]);'),
      ],
      solution: `function isMissing(copy, id) {
  return copy.find((row) => row.id === id) === undefined;
}

function fixEmail(copy, id, email) {
  const row = copy.find((r) => r.id === id);
  row.email = email;
}

function removeRow(copy, id) {
  const place = copy.findIndex((r) => r.id === id);
  copy.splice(place, 1);
}

const copy = [
  { id: 1, email: "ada@old.example" },
  { id: 9, email: "gone@example.com" },
];
console.log(isMissing(copy, 3));
fixEmail(copy, 1, "ada@example.com");
removeRow(copy, 9);
console.log(copy);
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'reconcile-lab',
      title: 'Find the Differences',
      brief: 'Write `reconcile`, which lists the missing, extra and mismatched records in a copy. Then write `repair`, which makes the copy match the source, and is safe to run twice.',
      difficulty: 3,
      xp: 180,
      hints: [
        'In reconcile, loop over source. Use `copy.find((row) => row.id === record.id)` to look for the same id.',
        'No match: push the id onto missing. A match with a different email: push it onto mismatched.',
        'Loop over copy too: any id that source does not have goes onto extra.',
        'In repair, start with `const report = reconcile(source, copy);`. Then write three loops: one over `report.missing`, one over `report.mismatched`, one over `report.extra`.',
        'For a missing id, find the record in source and push a new object with the same id and email. For a mismatched id, find both rows and set the email of the copy.',
        'For an extra id: `copy.splice(copy.findIndex((row) => row.id === id), 1);`.',
      ],
      starterCode: '// Records look like { id: 1, email: "ada@example.com" }.\n// source is the source of truth. copy should hold the same records.\n//\n// 1. reconcile(source, copy) gives back an object of three id lists:\n//      missing:    ids in source that copy does not have\n//      extra:      ids in copy that source does not have\n//      mismatched: ids in both, whose email differs\nfunction reconcile(source, copy) {\n  const missing = [];\n  for (const record of source) {\n    if (!copy.find((row) => row.id === record.id)) {\n      missing.push(record.id);\n    }\n  }\n  return { missing: missing, extra: [], mismatched: [] };\n}\n\n// 2. repair(copy, source) changes copy so it matches source:\n//    add each missing record, remove each extra row,\n//    and set each mismatched email to the source\'s value.\n//    Running it twice must give the same result as running it once.\nfunction repair(copy, source) {\n  // your code here\n}\n' + RECONCILE_DEMO,
      tests: [
        comparing('t1', 'One record only in the source is listed as missing', 'same("The list missing", report(src, copy).missing, [3]);'),
        comparing('t2', 'A row only in the copy is listed as extra', 'same("The list extra", report(src, copy).extra, [7]);'),
        comparing('t3', 'One record in both with a different email is listed as mismatched', 'same("The list mismatched", report(src, copy).mismatched, [2]);'),
        comparing('t4', 'Two identical lists have no differences at all', 'const r = report(src, src); same("For two identical lists, the list missing", r.missing, []); same("For two identical lists, the list extra", r.extra, []); same("For two identical lists, the list mismatched", r.mismatched, []);'),
        comparing('t5', 'After repair, reconcile finds no differences', 'repair(copy, src); clean("After repair");'),
        comparing('t6', 'Running repair twice gives the same result as running it once', 'repair(copy, src); repair(copy, src); clean("After a second repair");'),
        comparing('t7', 'repair never changes the source of truth', 'repair(copy, src); same("The number of records in the source", src.length, 4); same("The email of record 2 in the source", src[1].email, "b@x.test");'),
      ],
      solution: 'function reconcile(source, copy) {\n  const missing = [];\n  const extra = [];\n  const mismatched = [];\n  for (const record of source) {\n    const row = copy.find((r) => r.id === record.id);\n    if (!row) {\n      missing.push(record.id);\n    } else if (row.email !== record.email) {\n      mismatched.push(record.id);\n    }\n  }\n  for (const row of copy) {\n    if (!source.find((record) => record.id === row.id)) {\n      extra.push(row.id);\n    }\n  }\n  return { missing: missing, extra: extra, mismatched: mismatched };\n}\n\nfunction repair(copy, source) {\n  const report = reconcile(source, copy);\n  for (const id of report.missing) {\n    const record = source.find((r) => r.id === id);\n    copy.push({ id: record.id, email: record.email });   // a new row, not the source\'s object\n  }\n  for (const id of report.mismatched) {\n    const record = source.find((r) => r.id === id);\n    copy.find((r) => r.id === id).email = record.email;  // set, never add\n  }\n  for (const id of report.extra) {\n    const index = copy.findIndex((r) => r.id === id);\n    copy.splice(index, 1);\n  }\n}\n' + RECONCILE_DEMO,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'match',
      id: 'drift-causes',
      title: 'Which Cause?',
      brief: 'Drop each symptom onto its most likely cause.',
      difficulty: 2,
      xp: 90,
      hints: ['Ask: was a message lost, repeated, or never sent at all?', 'A value fixed by hand in one place often comes back wrong.'],
      targets: [
        { id: 'lost', label: 'A lost or failed message', detail: 'The copy never heard about a change' },
        { id: 'twice', label: 'A message handled twice', detail: 'At-least-once delivery, no check for repeats' },
        { id: 'manual', label: 'A manual fix in one system', detail: 'The source of truth was never changed' },
        { id: 'lag', label: 'A copy that is a few seconds behind', detail: 'Normal under eventual consistency' },
      ],
      cards: [
        { id: 'c1', label: 'A deleted teapot still shows in search', targetId: 'lost', wrongFeedback: 'The search index never heard about the delete. Its message was lost, or kept failing.' },
        { id: 'c2', label: 'The dashboard total is higher than the sum of the orders', targetId: 'twice', wrongFeedback: 'A total that is too high has counted something more than once: a repeated message.' },
        { id: 'c3', label: 'Support corrected an email in billing, and a week later the old one was back', targetId: 'manual', wrongFeedback: 'The accounts service still had the old email. Its next update overwrote the hand-made fix.' },
        { id: 'c4', label: 'A brand-new order is missing from the dashboard for two seconds, then appears', targetId: 'lag', wrongFeedback: 'It fixed itself in seconds. That is a copy catching up, not a bug.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'inconsistency-postmortem',
      title: 'Write the Postmortem',
      brief: 'Show that you can find, repair and prevent data that disagrees.',
      difficulty: 3,
      xp: 110,
      passThreshold: 0.8,
      hints: ['Which system is the source of truth?', 'A repair should set values, not add to them.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'Billing has Bo\'s old email. The accounts service, the source of truth for emails, has the new one. How should you fix it?',
          options: [
            { id: 'a', text: 'Repair billing\'s copy from the accounts service, then find out why the change never arrived.' },
            { id: 'b', text: 'Type the new email into billing\'s table by hand.', feedback: 'That fixes today only. Without knowing why the update was lost, it will happen again.' },
            { id: 'c', text: 'Copy billing\'s email into the accounts service.', feedback: 'That copies the wrong value over the right one. The source of truth wins, not the copy.' },
          ],
          correct: ['a'],
          explanation: 'Copies are repaired from the source of truth. Then you look for the cause, such as a failed consumer.',
        },
        {
          id: 'q2', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? The dashboard adds each order message to its total, and one message is delivered twice.',
          code: 'let total = 0;\nconst messages = [\n  { id: "m1", amount: 20 },\n  { id: "m2", amount: 35 },\n  { id: "m2", amount: 35 },\n];\nfor (const message of messages) {\n  total = total + message.amount;\n}\nconsole.log(total);',
          accept: ['90'],
          explanation: '20 + 35 + 35 is 90. The orders only add up to 55, because m2 was counted twice. Skipping ids already seen would prevent it.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'A reconciliation at 12:00:00 finds 4 orders from the last 3 seconds missing from the dashboard. At 12:00:05 they are all there. What was happening?',
          options: [
            { id: 'a', text: 'The copy was a few seconds behind, as eventual consistency allows. Leave recent records out of the comparison.' },
            { id: 'b', text: 'Four messages were lost and then found again.', feedback: 'Lost messages do not come back by themselves. These were simply still on their way.' },
            { id: 'c', text: 'The orders service is broken.', feedback: 'Both sides agreed five seconds later. Nothing is broken.' },
          ],
          correct: ['a'],
          explanation: 'Compare only records older than a margin, such as 15 minutes. Recent ones may still be arriving.',
        },
        {
          id: 'q4', type: 'choice', style: 'code-reading',
          prompt: 'A repair script runs this for each mismatched order. Why is it unsafe?',
          code: 'dashboardTotal = dashboardTotal + (sourceTotal - copyTotal);',
          options: [
            { id: 'a', text: 'It adds a difference. Run it twice, or after a crash halfway, and it adds the difference again.' },
            { id: 'b', text: 'It uses subtraction, which is slower.', feedback: 'Speed is not the problem. Repeating it gives a different result.' },
            { id: 'c', text: 'Nothing. It gives the right total.', feedback: 'It does the first time. A second run moves the total away again.' },
          ],
          correct: ['a'],
          explanation: 'Repairs should set values from the source: total = sum of orders. Setting is idempotent; adding is not.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'The catalogue saves a product, then calls the search service to update the index. Sometimes the call fails. What fixes the cause?',
          options: [
            { id: 'a', text: 'Write the change to an outbox in the same transaction, and let a sender deliver it to search at least once.' },
            { id: 'b', text: 'Call the search service first, then save the product.', feedback: 'Now a failed save leaves search with a product that does not exist. It is still a dual write.' },
            { id: 'c', text: 'Ask staff to check the search page after every change.', feedback: 'People miss things. The outbox makes sure every change is sent.' },
          ],
          correct: ['a'],
          explanation: 'A dual write can always fail halfway. The outbox ties the message to the transaction, so it is never lost.',
        },
      ],
    },
  ],
  masteryRequires: ['reconcile-lab', 'inconsistency-postmortem'],
};

/* ================================================================== */
/* real.upload-failures                                                 */
/* ================================================================== */

const UPLOAD_DEMO = '\n// Try it: the phone lost its connection, so storage never got the file.\nconst rows = [{ id: 88, key: "files/88.pdf", expectedSize: 2400000, status: "pending" }];\nconst storage = {};\nconsole.log("complete 88:", completeUpload(rows, storage, 88), rows[0].status);\nconsole.log("download files/88.pdf:", storage["files/88.pdf"] ? "found" : "not found");\n';

/** Completes upload 88 (2,400 bytes expected) with this in storage. */
const completing = (id: string, description: string, storage: string, body: string): CodeTest =>
  beCheck(id, description, `const rows = [ { id: 88, key: "files/88.pdf", expectedSize: 2400, status: "pending" } ]; const storage = ${storage}; const code = completeUpload(rows, storage, 88); ${body}`);

const CLEANUP_DEMO = '\n// Try it: the time now is hour 100.\nconst rows = [\n  { id: 1, key: "files/1.png", status: "ready", createdHour: 10 },\n  { id: 2, key: "files/2.png", status: "pending", createdHour: 50 },\n  { id: 3, key: "files/3.png", status: "ready", createdHour: 60 },\n];\nconst storage = {\n  "files/1.png": { size: 900, createdHour: 10 },\n  "files/2.png": { size: 300, createdHour: 50 },\n  "files/7.png": { size: 500, createdHour: 20 },\n};\nconsole.log(cleanUp(rows, storage, 100));\n';

/** Five files and four rows, cleaned up at hour 100. */
const cleaning = (id: string, description: string, body: string): CodeTest =>
  beCheck(id, description, `const rows = [ { id: 1, key: "k1", status: "ready", createdHour: 10 }, { id: 2, key: "k2", status: "pending", createdHour: 50 }, { id: 3, key: "k3", status: "ready", createdHour: 60 }, { id: 4, key: "k4", status: "pending", createdHour: 99 } ]; const storage = { k1: { size: 9, createdHour: 10 }, k2: { size: 3, createdHour: 50 }, k4: { size: 1, createdHour: 99 }, k7: { size: 5, createdHour: 20 }, k8: { size: 5, createdHour: 99.5 } }; const result = cleanUp(rows, storage, 100); must(result && result.expired && result.deleted && result.broken, "cleanUp should give back an object with the lists expired, deleted and broken. It gave back " + show(result)); ${body}`);

const uploadFailures: Lesson = {
  estimatedMinutes: 55,
  objectives: [
    { id: 'o1', text: 'Explain how an app can say "upload complete" for a file that was never stored.' },
    { id: 'o2', text: 'Describe a two-step upload: a pending record, then a check of storage before marking it ready.' },
    { id: 'o3', text: 'Find orphaned files, stale pending records and records that point at missing files.' },
    { id: 'o4', text: 'Fix a completion step so it trusts storage, not the client.' },
  ],
  newTerms: [
    { term: 'database', plain: 'A program that stores an app\'s data safely, so it can be found again later. It keeps data in tables of rows.', concept: 'database' },
    { term: 'object storage', plain: 'A service that keeps files by name, such as Amazon S3. Your server saves and fetches files over the network.', concept: 'object-storage' },
    { term: 'pending', plain: 'Started, but not finished. A pending upload has a row, but its file is not confirmed yet.' },
    { term: 'orphaned file', plain: 'A file in storage that no record points to. Nobody can find it, but you still pay to keep it.' },
    { term: 'broken record', plain: 'A database row that points at a file that is not in storage. Anyone who opens it gets an error.' },
    { term: 'resumable upload', plain: 'An upload sent in parts. If the connection drops, only the missing parts are sent again, not the whole file.' },
    { term: 'cleanup job', plain: 'A small program that runs on a timetable, such as every hour, and tidies up leftovers.' },
    { term: 'postmortem', plain: 'A short written report after an incident: what happened, why, and what will stop it happening again.', concept: 'postmortem' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A hotel luggage room',
      intro: 'A hotel stores guests\' bags. The front desk writes a ticket, and a porter carries the bag to the luggage room.',
      pairs: [
        { icon: '🎫', everyday: 'The desk writes a ticket marked "on its way"', idea: 'A [[pending]] record in the [[database]]' },
        { icon: '🧳', everyday: 'The porter carries the bag to the luggage room', idea: 'The file travels to [[object storage]]' },
        { icon: '👀', everyday: 'The desk checks the shelf before stamping "stored"', idea: 'The app checks storage before marking the upload ready' },
        { icon: '❓', everyday: 'A bag on a shelf with no ticket', idea: 'An [[orphaned file]]' },
        { icon: '🕳️', everyday: 'A ticket for a shelf that is empty', idea: 'A [[broken record]]' },
      ],
      limits: 'A porter who drops a bag will usually say so. A phone that loses its signal halfway just goes quiet. Nothing tells your app the file never arrived, unless your app goes and checks.',
    },
    {
      kind: 'text',
      heading: 'The incident',
      body: 'Users of a notes app attach PDFs from their phones. Last week, support got dozens of the same complaint: "It said upload complete, but the file is not there."\n\nThe app showed a list entry for each file, with a name and a size. Clicking it gave "file not found". Meanwhile, the storage bill had grown: thousands of files in storage belonged to no note at all.',
    },
    {
      kind: 'text',
      heading: 'Two places, two kinds of leftover',
      body: 'Every upload lives in two places: the bytes in object storage, and a row in the database that says whose file it is. The two are written at different moments, by different systems. Anything can fail in between.\n\n- **Row first, file never arrives.** The phone loses its signal, or the user closes the app. A [[broken record]] is left behind.\n- **File first, row never written.** The server crashes after storing the file, before inserting the row. An [[orphaned file]] is left behind.\n\nThe database cannot undo a stored file, and storage cannot undo a row. Each one only looks after itself.',
    },
    {
      kind: 'text',
      heading: 'What went wrong here',
      body: 'The phone app called "complete" as soon as its progress bar reached 100%. But the bar counted bytes handed to the phone\'s network layer, not bytes that storage had confirmed. On a weak signal, the last part often never arrived.\n\nThe server believed the phone. It marked the row ready without looking at storage. Never let the client decide that an upload is finished. Check storage yourself.',
    },
    {
      kind: 'sequence',
      heading: 'A two-step upload that checks',
      intro: 'The safe shape: a pending row first, then the file, then a check before anything is marked ready.',
      lanes: [
        { id: 'phone', label: 'Phone', icon: '📱', sub: 'the user' },
        { id: 'app', label: 'App server', icon: '🖥️', sub: 'Express' },
        { id: 'db', label: 'Database', icon: '🗄️', sub: 'uploads table' },
        { id: 'store', label: 'Object storage', icon: '📦', sub: 'the files' },
      ],
      steps: [
        { from: 'phone', to: 'app', label: 'POST /uploads (2.4 MB PDF)', note: 'The phone says what it is about to send, and how big it is.' },
        { from: 'app', to: 'db', label: 'row 88: pending, 2.4 MB', note: 'The app makes a pending row with a storage key of its own, such as files/88.pdf.' },
        { from: 'phone', to: 'store', label: 'the file\'s bytes', note: 'The bytes go to storage, under that key.' },
        { from: 'phone', to: 'app', label: 'POST /uploads/88/complete', note: 'The phone says it has finished. That is a claim, not a proof.' },
        { from: 'app', to: 'store', label: 'files/88.pdf: there? size?', note: 'The app asks storage directly.' },
        { from: 'store', to: 'app', label: 'yes, 2,400,000 bytes', note: 'The file is there, and the size matches the pending row.', tone: 'good' },
        { from: 'app', to: 'db', label: 'row 88: ready', note: 'Only now is the upload marked ready and shown in the list.', tone: 'good' },
      ],
    },
    {
      kind: 'text',
      heading: 'And when the check fails?',
      body: 'Storage may answer "no such file", or a size that is too small. Then the upload is not finished, whatever the phone says.\n\nThe app answers with status code 409 Conflict. It means: "what you ask does not fit the state things are in". The row stays pending, so the phone can send the file again and call "complete" once more.\n\nThree answers are enough for this step:\n\n- **200**: the file is there, at the right size. The row is ready.\n- **404**: there is no upload with this id.\n- **409**: not finished yet. The row stays pending.',
    },
    {
      kind: 'code',
      heading: 'Asking storage, in a small model',
      language: 'js',
      code: `// The model: each key leads to what storage knows about the file.
const storage = { "files/87.pdf": { size: 900 } };

const good = storage["files/87.pdf"];
console.log(good.size);          // 900

const missing = storage["files/88.pdf"];
console.log(missing);            // undefined: no such file
console.log(!missing);           // true: undefined counts as "no"`,
      caption: 'A key with a slash or a dot needs quotes and square brackets. First ask whether the file is there. Only then read its size: `missing.size` would stop the program.',
    },
    {
      kind: 'text',
      heading: 'Big files and bad connections',
      body: 'A 500 MB video sent in one go fails completely if the connection drops at 99%. The user starts again from nothing.\n\nA [[resumable upload]] sends the file in parts. Object storage services offer this as multipart uploads: each part is stored on its own, and a final step joins them. If the connection drops, only the missing parts go again. Unfinished part uploads still take up space, so storage services can delete them after a set number of days.\n\nMake every step safe to repeat. Completing an upload twice should give the same answer as once.',
    },
    {
      kind: 'text',
      heading: 'Tidy up what slips through',
      body: 'However careful the flow, phones die and servers crash. So a [[cleanup job]] runs every hour and looks for three things:\n\n- **Stale pending rows**, older than a day. The upload was abandoned. Mark the row expired and delete any partial file.\n- **Orphaned files**, with no row at all. Delete them, but only once they are an hour or more old: a brand-new file may belong to an upload still in progress.\n- **Broken records**, marked ready but with no file. These cannot be fixed automatically. List them for a person to look at.',
    },
    {
      kind: 'trace',
      heading: 'Finding an orphaned file',
      intro: 'A small model. `Object.keys(storage)` gives a list of all keys. `rows.some(...)` asks: does at least one row pass this question? `delete` takes an entry out of an object.',
      code: `const rows = [{ id: 1, key: "a.png" }];
const storage = { "a.png": { createdHour: 10 }, "b.png": { createdHour: 20 } };
const now = 100;
for (const key of Object.keys(storage)) {
  const hasRow = rows.some((row) => row.key === key);
  const age = now - storage[key].createdHour;
  console.log(key, hasRow, age);
  if (!hasRow && age > 1) {
    delete storage[key];
  }
}
console.log(Object.keys(storage).length);`,
      steps: [
        { line: 1, say: 'The table holds one row. It points to a.png.', vars: { rows: '[ { id: 1, key: "a.png" } ]' } },
        { line: 2, say: 'Storage holds two files.', vars: { rows: '[ { id: 1, key: "a.png" } ]', storage: 'a.png, b.png' } },
        { line: 3, say: 'It is hour 100 now. Files remember the hour they were stored.', vars: { rows: '[ { id: 1, key: "a.png" } ]', storage: 'a.png, b.png', now: '100' } },
        { line: 5, say: 'The first key is "a.png". Row 1 has this key, so the answer is true.', vars: { rows: '[ { id: 1, key: "a.png" } ]', storage: 'a.png, b.png', now: '100', key: '"a.png"', hasRow: 'true' } },
        { line: 7, say: 'The file is 90 hours old. But it has a row, so nothing happens to it.', vars: { rows: '[ { id: 1, key: "a.png" } ]', storage: 'a.png, b.png', now: '100', key: '"a.png"', hasRow: 'true', age: '90' }, out: 'a.png true 90' },
        { line: 5, say: 'The second key is "b.png". No row has it.', vars: { rows: '[ { id: 1, key: "a.png" } ]', storage: 'a.png, b.png', now: '100', key: '"b.png"', hasRow: 'false' } },
        { line: 7, say: 'No row, and 80 hours old. This is an old orphan, not an upload in progress.', vars: { rows: '[ { id: 1, key: "a.png" } ]', storage: 'a.png, b.png', now: '100', key: '"b.png"', hasRow: 'false', age: '80' }, out: 'b.png false 80' },
        { line: 9, say: 'So it is deleted.', vars: { rows: '[ { id: 1, key: "a.png" } ]', storage: 'a.png', now: '100', key: '"b.png"', hasRow: 'false', age: '80' } },
        { line: 12, say: 'One file is left, and it has a row.', vars: { rows: '[ { id: 1, key: "a.png" } ]', storage: 'a.png', now: '100' }, out: '1' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'The client\'s "done" is only a claim',
      body: 'A progress bar at 100% does not mean the file is stored. A request to "complete" does not mean so either. Before you mark an upload ready, ask storage whether the file is there and whether its size matches. Until then, keep the row pending.',
    },
    {
      kind: 'summary',
      points: [
        'An upload lives in two places: a row in the database and the bytes in storage. Either can exist without the other.',
        'Create a pending row first, then upload, then check storage before marking the row ready.',
        'Never trust the client\'s "complete". Check that the file exists and has the expected size.',
        'Big files go up in parts, so a dropped connection only costs the missing parts.',
        'A cleanup job expires stale pending rows, deletes old orphaned files, and lists broken records.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Marking an upload ready as soon as the client says it has finished.', why: 'The client may have lost its connection before the last bytes arrived. The row then points at nothing.', fix: 'Ask storage whether the file is there, with the expected size, before marking it ready.' },
    { mistake: 'Saving the file first and writing the database row afterwards, with nothing to clean up.', why: 'A crash between the two leaves files that no row points to, and you pay for them for ever.', fix: 'Create a pending row first, and run a cleanup job that deletes old orphaned files.' },
    { mistake: 'Deleting every file without a row, straight away.', why: 'A file can reach storage a moment before its row is saved. Deleting it straight away breaks an upload that is still in progress.', fix: 'Only delete orphans older than a safe margin, such as an hour.' },
  ],
  realWorld: [
    'Photo and file sharing apps show a file only after the server has confirmed it is stored, and resume big uploads after a dropped connection.',
    'Object storage services offer multipart uploads, and rules that delete unfinished ones after a few days.',
    'After an incident like this, teams write a [[postmortem]] and count orphaned files and broken records every day.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'ticket-and-shelf',
      title: 'Warm-Up: Ticket and Shelf',
      brief: 'Ask the small questions that keep rows and files together. `storage` is a small model: each key leads to an object such as `{ size: 900, createdHour: 10 }`.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `return storage[key] !== undefined;`.',
        'Job 2: `return rows.some((row) => row.key === key);`.',
        'Job 3: take away the hour of the file from the hour now: `return now - storage[key].createdHour;`.',
        'Job 4: `delete storage[key];`.',
      ],
      starterCode: `// 1. Is there a file with this key in storage? Give back true or false.
function isStored(storage, key) {

}

// 2. Does at least one row point to this key? Give back true or false.
function hasRow(rows, key) {

}

// 3. How many hours old is the file with this key?
//    now and createdHour are hours on the same clock.
function ageOf(storage, key, now) {

}

// 4. Take the file with this key out of storage.
function removeFile(storage, key) {

}

// Try it:
const rows = [{ id: 1, key: "a.png" }];
const storage = { "a.png": { size: 900, createdHour: 10 }, "b.png": { size: 500, createdHour: 20 } };
console.log(isStored(storage, "c.png"));
console.log(hasRow(rows, "b.png"));
console.log(ageOf(storage, "b.png", 100));
`,
      tests: [
        beCheck('t1', 'A file that is there', 'gave("isStored for a stored file", isStored({ "x.pdf": { size: 5 } }, "x.pdf"), true);'),
        beCheck('t2', 'A file that is not there', 'gave("isStored for a missing file", isStored({ "x.pdf": { size: 5 } }, "y.pdf"), false);'),
        beCheck('t3', 'hasRow looks through all rows', 'const list = [{ key: "a" }, { key: "b" }]; gave("hasRow for the key of the second row", hasRow(list, "b"), true); gave("hasRow for a key without a row", hasRow(list, "c"), false);'),
        beCheck('t4', 'A file from hour 20 is 80 hours old at hour 100', 'gave("ageOf", ageOf({ a: { createdHour: 20 } }, "a", 100), 80);'),
        beCheck('t5', 'removeFile takes out this file, and no other', 'const files = { a: { size: 1 }, b: { size: 2 } }; removeFile(files, "a"); same("The list of keys that are left", Object.keys(files), ["b"]);'),
      ],
      solution: `function isStored(storage, key) {
  return storage[key] !== undefined;
}

function hasRow(rows, key) {
  return rows.some((row) => row.key === key);
}

function ageOf(storage, key, now) {
  return now - storage[key].createdHour;
}

function removeFile(storage, key) {
  delete storage[key];
}

const rows = [{ id: 1, key: "a.png" }];
const storage = { "a.png": { size: 900, createdHour: 10 }, "b.png": { size: 500, createdHour: 20 } };
console.log(isStored(storage, "c.png"));
console.log(hasRow(rows, "b.png"));
console.log(ageOf(storage, "b.png", 100));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'debug',
      id: 'fix-complete-upload',
      title: 'Complete, But Not There',
      brief: 'Read the ticket and the evidence. Fix `completeUpload` so it only marks an upload ready when storage really holds the file, at the expected size.',
      difficulty: 3,
      xp: 160,
      hints: [
        'What does the function check before it sets status to "ready"? Does it ever look at storage?',
        'Look the file up with `storage[row.key]`. If it is missing, keep the row pending and answer 409.',
        'If the file is there but its size is not `row.expectedSize`, the upload is not finished either: 409 again.',
      ],
      ticket: {
        title: 'NOTES-640: "Upload complete" but the PDF is missing',
        reporter: 'Support team',
        severity: 'high',
        body: 'Dozens of phone users say their PDF showed "upload complete", but opening it gives "file not found". Most were on trains or weak signal. The phone app calls /uploads/:id/complete when its progress bar reaches 100%.',
      },
      evidence: [
        {
          label: 'Output for upload 88',
          content: 'complete 88: 200 ready\ndownload files/88.pdf: not found',
        },
        {
          label: 'Upload row 88',
          content: '{ id: 88, key: "files/88.pdf", expectedSize: 2400000, status: "ready" }\nStorage has no object called files/88.pdf.',
        },
      ],
      buggyCode: '// rows:    upload records, like\n//          { id: 88, key: "files/88.pdf", expectedSize: 2400000, status: "pending" }\n// storage: a small model of object storage: key -> { size }\n// completeUpload answers POST /uploads/:id/complete with a status code:\n//   200 ready, 404 no such upload, 409 not finished (row stays pending).\nfunction completeUpload(rows, storage, id) {\n  const row = rows.find((r) => r.id === id);\n  if (!row) return 404;\n  row.status = "ready";\n  return 200;\n}\n' + UPLOAD_DEMO,
      tests: [
        completing('t1', 'With the whole file in storage, the upload becomes ready and the answer is 200', '{ "files/88.pdf": { size: 2400 } }', 'gave("completeUpload", code, 200); same("The status of the row", rows[0].status, "ready");'),
        completing('t2', 'With no file in storage, the answer is 409 and the row stays pending (the incident)', '{}', 'gave("With no file in storage, completeUpload", code, 409); same("With no file in storage, the status of the row", rows[0].status, "pending");'),
        completing('t3', 'With only part of the file in storage, the answer is 409 and the row stays pending', '{ "files/88.pdf": { size: 1464 } }', 'gave("With 1464 of 2400 bytes in storage, completeUpload", code, 409); same("With part of the file in storage, the status of the row", rows[0].status, "pending");'),
        completing('t4', 'Completing the same upload twice answers 200 both times', '{ "files/88.pdf": { size: 2400 } }', 'gave("The first call of completeUpload", code, 200); gave("The second call of completeUpload", completeUpload(rows, storage, 88), 200); same("The status of the row", rows[0].status, "ready");'),
        completing('t5', 'An upload id that does not exist answers 404', '{}', 'gave("completeUpload for id 99", completeUpload(rows, storage, 99), 404);'),
      ],
      rootCause: 'The server took the phone\'s word for it. The phone called "complete" when its progress bar hit 100%, but on a weak signal the last bytes never reached storage. `completeUpload` marked the row ready without looking, so the list showed a file that did not exist.\n\nThe fix checks storage itself: the object must exist, and its size must match the size recorded in the pending row. Otherwise the answer is 409 and the row stays pending, so the phone can upload again. Completing twice is harmless, because the check gives the same answer.',
      solution: '// rows:    upload records, like\n//          { id: 88, key: "files/88.pdf", expectedSize: 2400000, status: "pending" }\n// storage: a small model of object storage: key -> { size }\n// completeUpload answers POST /uploads/:id/complete with a status code:\n//   200 ready, 404 no such upload, 409 not finished (row stays pending).\nfunction completeUpload(rows, storage, id) {\n  const row = rows.find((r) => r.id === id);\n  if (!row) return 404;\n  const stored = storage[row.key];             // ask storage, not the phone\n  if (!stored || stored.size !== row.expectedSize) {\n    return 409;                                // not finished: stays pending\n  }\n  row.status = "ready";\n  return 200;\n}\n' + UPLOAD_DEMO,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'cleanup-lab',
      title: 'The Hourly Cleanup',
      brief: 'Write `cleanUp`: expire stale pending uploads, delete old orphaned files, and list broken records for a person to check.',
      difficulty: 4,
      xp: 180,
      hints: [
        'Pending rows: if `now - row.createdHour > 24`, set status to "expired", delete `storage[row.key]` if it exists, and note the id.',
        'Orphans: loop over `Object.keys(storage)`. A key that no row uses, whose file is more than 1 hour old, is deleted with `delete storage[key]`.',
        'Broken: a row with status "ready" whose key is not in storage. Only list its id; do not change it.',
      ],
      starterCode: '// rows:    upload records, like { id: 2, key: "files/2.png", status: "pending", createdHour: 50 }\n// storage: key -> { size, createdHour }\n// now:     the time now, in hours, on the same clock as createdHour\n//\n// cleanUp(rows, storage, now) gives back { expired: [ids], deleted: [keys], broken: [ids] }.\n// 1. A pending row more than 24 hours old: set its status to "expired",\n//    delete its file from storage if there is one, and add its id to expired.\n// 2. A file in storage that no row points to, more than 1 hour old:\n//    delete it and add its key to deleted. Younger ones may be uploads in progress.\n// 3. A row with status "ready" whose file is not in storage:\n//    add its id to broken. Do not change it: a person must look.\nfunction cleanUp(rows, storage, now) {\n  const expired = [];\n  const deleted = [];\n  const broken = [];\n  // your code here\n  return { expired: expired, deleted: deleted, broken: broken };\n}\n' + CLEANUP_DEMO,
      tests: [
        cleaning('t1', 'A pending row 50 hours old is expired, and its partial file is deleted', 'same("The list expired", result.expired, [2]); same("The status of row 2", rows[1].status, "expired"); must(!storage.k2, "The partial file of row 2 (k2) is still in storage.");'),
        cleaning('t2', 'A pending row from the last hour is left alone, with its file', 'must(!result.expired.includes(4), "Row 4 is only one hour old, but it was expired."); same("The status of row 4", rows[3].status, "pending"); must(storage.k4 !== undefined, "The file of row 4 (k4) was deleted, but its upload may still be in progress.");'),
        cleaning('t3', 'An orphaned file 80 hours old is deleted', 'must(result.deleted.includes("k7"), "The list deleted is " + show(result.deleted) + ". It should hold k7."); must(storage.k7 === undefined, "The file k7 is still in storage.");'),
        cleaning('t4', 'A file with no row that is only half an hour old is kept', 'must(storage.k8 !== undefined && !result.deleted.includes("k8"), "The file k8 is only half an hour old, but it was deleted.");'),
        cleaning('t5', 'A ready row whose file is missing is listed as broken, and not changed', 'same("The list broken", result.broken, [3]); same("The status of row 3", rows[2].status, "ready");'),
        cleaning('t6', 'A ready row with its file is left alone, and the file is kept', 'same("The status of row 1", rows[0].status, "ready"); must(storage.k1 !== undefined, "The file of row 1 (k1) was deleted, but the row still needs it."); must(!result.broken.includes(1), "Row 1 is listed as broken, but its file is there.");'),
      ],
      solution: 'function cleanUp(rows, storage, now) {\n  const expired = [];\n  const deleted = [];\n  const broken = [];\n  for (const row of rows) {\n    if (row.status === "pending" && now - row.createdHour > 24) {\n      row.status = "expired";\n      if (storage[row.key]) {\n        delete storage[row.key];          // the abandoned partial file\n      }\n      expired.push(row.id);\n    } else if (row.status === "ready" && !storage[row.key]) {\n      broken.push(row.id);                // a person must look at this\n    }\n  }\n  for (const key of Object.keys(storage)) {\n    const hasRow = rows.some((row) => row.key === key);\n    if (!hasRow && now - storage[key].createdHour > 1) {\n      delete storage[key];                // an old orphan\n      deleted.push(key);\n    }\n  }\n  return { expired: expired, deleted: deleted, broken: broken };\n}\n' + CLEANUP_DEMO,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'upload-postmortem',
      title: 'Write the Postmortem',
      brief: 'Show that you understand how uploads go missing, and how to make them reliable.',
      difficulty: 3,
      xp: 100,
      passThreshold: 0.8,
      hints: ['Two places: the row and the file. Which one exists?', 'Who checks that the file arrived: the phone, or the server?'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'The phone app\'s progress bar reached 100%, and it called "complete". Why might the file still be missing?',
          options: [
            { id: 'a', text: 'The bar counted bytes handed to the phone\'s network, not bytes storage confirmed. The last part may never have arrived.' },
            { id: 'b', text: 'A progress bar at 100% always means the file is stored.', feedback: 'It means the phone has finished sending. The connection can still drop before storage has it all.' },
            { id: 'c', text: 'Storage deletes files that are too big.', feedback: 'Size limits refuse an upload outright. They do not quietly lose finished files.' },
          ],
          correct: ['a'],
          explanation: 'The client\'s view of progress is not proof. The server must check storage before marking the upload ready.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'The server stores a file, then crashes before inserting the database row. What is left behind?',
          options: [
            { id: 'a', text: 'An orphaned file: in storage, but no row points to it.' },
            { id: 'b', text: 'A broken record: a row that points at nothing.', feedback: 'That is the other way round. Here the row was never written.' },
            { id: 'c', text: 'Nothing: storage and the database roll back together.', feedback: 'Storage is not part of the database. Nothing undoes the file when the row is missing.' },
          ],
          correct: ['a'],
          explanation: 'File first, row never written, leaves an orphan. A cleanup job finds and deletes old ones.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'Your cleanup job deletes every file that has no ready row, the moment it finds one. What goes wrong?',
          options: [
            { id: 'a', text: 'It deletes files from uploads still in progress, whose rows are still pending.' },
            { id: 'b', text: 'Nothing. A file without a ready row is always garbage.', feedback: 'A file being uploaded right now has no ready row yet. Deleting it breaks a good upload.' },
            { id: 'c', text: 'It runs too slowly.', feedback: 'Speed is not the problem. Deleting files that are still wanted is.' },
          ],
          correct: ['a'],
          explanation: 'Leave a margin. Only files with no row at all, older than an hour or so, are safe to treat as orphans.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept',
          prompt: 'Why do big files go up as a resumable upload, in parts?',
          options: [
            { id: 'a', text: 'If the connection drops, only the missing parts are sent again, not the whole file.' },
            { id: 'b', text: 'Parts are stored more safely than whole files.', feedback: 'Once joined, the file is stored the same way. The gain is during the upload.' },
            { id: 'c', text: 'It makes the file smaller.', feedback: 'The parts add up to the same size. They are just sent separately.' },
          ],
          correct: ['a'],
          explanation: 'A dropped connection at 99% then costs one part, not the whole 500 MB.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'The cleanup job finds a ready row whose file is missing from storage. What should it do?',
          options: [
            { id: 'a', text: 'List it for a person to look at. The file may need to be restored, or the user told.' },
            { id: 'b', text: 'Delete the row quietly.', feedback: 'The user would lose their record without a word. Someone should find out what happened first.' },
            { id: 'c', text: 'Mark it pending again and wait.', feedback: 'Nobody is uploading it any more. Waiting will not bring the file back.' },
          ],
          correct: ['a'],
          explanation: 'Broken records cannot be repaired automatically. They point at a bug, or a lost file, that a person must look into.',
        },
      ],
    },
  ],
  masteryRequires: ['fix-complete-upload', 'upload-postmortem'],
};

/* ================================================================== */
/* real.corrupted-files                                                 */
/* ================================================================== */

const CORRUPT_MODEL = '// A teaching checksum (do not change). Real systems use SHA-256 instead.\nfunction checksum(bytes) {\n  let sum = 17;\n  for (const b of bytes) {\n    sum = (sum * 31 + b) % 4294967296;\n  }\n  return sum;\n}\n// A small model of reading bytes as UTF-8 text (do not change).\n// Bytes below 0x80 are plain letters and stay. In this model, every byte\n// from 0x80 up is not valid text, so it becomes EF BF BD, the stand-in letter.\nfunction readAsText(bytes) {\n  const out = [];\n  for (const b of bytes) {\n    if (b < 0x80) {\n      out.push(b);\n    } else {\n      out.push(0xef, 0xbf, 0xbd);\n    }\n  }\n  return out;\n}\n\n';

const CORRUPT_DEMO = '\n// Try it: the first 9 bytes of a PDF, arriving in two pieces.\nconst pdf = [0x25, 0x50, 0x44, 0x46, 0x2d, 0xe2, 0xe3, 0xcf, 0xd3];\nconst result = saveUpload([pdf.slice(0, 5), pdf.slice(5)], { size: 9, checksum: checksum(pdf) });\nconsole.log(result.status, result.bytes ? result.bytes.length + " bytes" : result.error);\n';

/** Uploads a 10-byte PNG in these pieces (code that uses file). */
const uploading = (id: string, description: string, chunks: string, body: string): CodeTest =>
  beCheck(id, description, `const file = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0xff]; const expected = { size: file.length, checksum: checksum(file) }; const r = saveUpload(${chunks}, expected); must(r !== undefined, "saveUpload gave back undefined. Is there a return?"); ${body}`);

const SCRUB_DEMO = '\n// Try it: one stored file has changed since it was saved.\nconst files = [\n  { name: "a.pdf", bytes: [0x25, 0x50, 0x44, 0x46], saved: 0 },\n  { name: "b.png", bytes: [0x89, 0x50, 0x4e, 0x47], saved: 0 },\n];\nfor (const f of files) f.saved = checksum(f.bytes);\nfiles[1].bytes[2] = 0x4f; // one byte changes on disk\nconsole.log(checksum([1, 2, 3]), checksum([1, 2, 4]), checksum([1, 2]));\nconsole.log(scrub(files));\n';

const corruptedFiles: Lesson = {
  estimatedMinutes: 55,
  objectives: [
    { id: 'o1', text: 'Name the usual ways a file gets damaged between the user and storage.' },
    { id: 'o2', text: 'Explain why reading binary data as text changes it, and spot the code that does it.' },
    { id: 'o3', text: 'Use a checksum to prove that stored bytes are exactly the bytes that were sent.' },
    { id: 'o4', text: 'Write a scrub check that finds stored files whose bytes have changed.' },
  ],
  newTerms: [
    { term: 'database', plain: 'A program that stores an app\'s data safely, so it can be found again later. It keeps data in tables of rows.', concept: 'database' },
    { term: 'object storage', plain: 'A service that keeps files by name, such as Amazon S3. Your server saves and fetches files over the network.', concept: 'object-storage' },
    { term: 'checksum', plain: 'A short fingerprint calculated from every byte of a file. If even one byte changes, the fingerprint changes.', concept: 'checksum' },
    { term: 'SHA-256', plain: 'A widely used checksum recipe. It gives a 64-character fingerprint. Nobody knows how to make a different file with the same one.', concept: 'checksum' },
    { term: 'truncated', plain: 'Cut short. A truncated file is missing its last part.' },
    { term: 'binary', plain: 'Data that is raw bytes, such as a picture or a PDF, not text meant for reading.' },
    { term: 'UTF-8', plain: 'The usual way of turning text into bytes. Some byte patterns are not valid UTF-8 text.' },
    { term: 'hexadecimal', plain: 'A way of writing numbers with 16 digits: 0 to 9, then A to F. Bytes are usually shown this way: FF is 255. In JavaScript, write 0xff.' },
    { term: 'scrub', plain: 'A regular check that reads stored files again and compares each with its saved checksum, to catch damage early.' },
    { term: 'postmortem', plain: 'A short written report after an incident: what happened, why, and what will stop it happening again.', concept: 'postmortem' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A sealed parcel with a weight on the label',
      intro: 'A shop sends a valuable parcel. On the label, it writes the exact weight. Whoever receives it can weigh it and know at once if anything changed.',
      pairs: [
        { icon: '📦', everyday: 'The parcel\'s contents', idea: 'The file\'s bytes' },
        { icon: '⚖️', everyday: 'The exact weight written on the label', idea: 'A [[checksum]] worked out before sending' },
        { icon: '✂️', everyday: 'A parcel that arrives with a corner torn off', idea: 'A [[truncated]] upload' },
        { icon: '🔄', everyday: 'A helpful clerk who "tidies" the contents on the way', idea: 'Code that reads [[binary]] bytes as text, and changes them' },
        { icon: '🔁', everyday: 'Weighing it again at every stop, and once a year in the warehouse', idea: 'Checking after upload, on download, and in a [[scrub]]' },
      ],
      limits: 'Two parcels can weigh the same with different contents. A good checksum such as [[SHA-256]] makes that practically impossible. The teaching checksum in this lesson is much weaker: it is only for learning.',
    },
    {
      kind: 'text',
      heading: 'The incident',
      body: 'Customers upload invoices as PDFs. Since Tuesday, some downloaded invoices will not open: "The file is damaged and could not be repaired." Pictures are affected too: some show a grey bar at the bottom, or nothing at all.\n\nOn Tuesday, a teammate changed the upload handler to collect each file in memory before storing it.',
    },
    {
      kind: 'steps',
      heading: 'How files get damaged',
      steps: [
        { title: 'Cut short', detail: 'The connection drops, and the server stores what it received. A [[truncated]] picture often shows a grey or missing bottom part.' },
        { title: 'Read as text', detail: 'Code treats [[binary]] bytes as [[UTF-8]] text. Bytes that are not valid text are replaced, and the file changes. This is the most common bug.' },
        { title: 'Changed on the way', detail: 'A tool that converts line endings, or a wrongly set-up proxy that rewrites content. Rare, but hard to spot.' },
        { title: 'Damaged by processing', detail: 'A resizing step that fails halfway and overwrites the original. Keep the original, and store processed copies separately.' },
        { title: 'Damaged at rest', detail: 'A failing disk can flip bits. Good storage services check for this themselves, but a [[scrub]] of your own catches anything that slips through.' },
      ],
    },
    {
      kind: 'code',
      heading: 'Reading 0x89',
      language: 'js',
      code: `// 0x means: the next digits are hexadecimal.
console.log(0x09);   // 9
console.log(0x0a);   // 10: after 9 come A, B, C, D, E and F
console.log(0x10);   // 16: one sixteen, and nothing more
console.log(0x89);   // 137: eight sixteens are 128, plus 9
console.log(0xff);   // 255: the largest byte
console.log(0x80);   // 128: the line between plain letters and the rest`,
      caption: 'In [[hexadecimal]], two digits are always enough for one byte. It is only another way to write a number: `0x89 === 137` is true.',
    },
    {
      kind: 'text',
      heading: 'Bytes are not text',
      body: 'A PDF or a picture is [[binary]]: raw bytes, any value from 0 to 255. Text uses [[UTF-8]], where some byte patterns are not allowed. When code reads binary bytes as text, each invalid pattern is replaced by a stand-in letter, stored as the three bytes EF BF BD in [[hexadecimal]].\n\nSo every PNG picture breaks straight away. Its very first byte, 0x89, is not valid text on its own.',
    },
    {
      kind: 'trace',
      heading: 'Watch four bytes become six',
      intro: 'A small model of reading bytes as UTF-8 text. It is simplified: real UTF-8 also keeps letters written with several valid bytes. Random binary bytes rarely form those.',
      code: 'function readAsText(bytes) {\n  const out = [];\n  for (const b of bytes) {\n    if (b < 0x80) out.push(b);\n    else out.push(0xef, 0xbf, 0xbd);\n  }\n  return out;\n}\nconst png = [0x89, 0x50, 0x4e, 0x47];\nconst stored = readAsText(png);\nconsole.log(stored.length);\nconsole.log(stored[0] === 0x89);',
      steps: [
        { line: 9, say: 'The first four bytes of every PNG: 89 50 4E 47. The last three spell PNG.', vars: { png: '[ 0x89, 0x50, 0x4e, 0x47 ]' } },
        { line: 10, say: 'The bytes go through the text model.', vars: { png: '[ 0x89, 0x50, 0x4e, 0x47 ]' } },
        { line: 5, say: '0x89 is 137, which is 0x80 or more. Alone, it is not valid text, so it is replaced by EF BF BD.', vars: { b: '0x89', out: '[ 0xef, 0xbf, 0xbd ]' } },
        { line: 4, say: '50, 4E and 47 are plain letters, so they stay as they are.', vars: { b: '0x47', out: '[ 0xef, 0xbf, 0xbd, 0x50, 0x4e, 0x47 ]' } },
        { line: 11, say: 'Four bytes went in, six came out. The file is now longer than the original.', vars: { stored: '[ 0xef, 0xbf, 0xbd, 0x50, 0x4e, 0x47 ]' }, out: '6' },
        { line: 12, say: 'The first byte is no longer 0x89. No program will recognise this as a PNG any more.', vars: { stored: '[ 0xef, 0xbf, 0xbd, 0x50, 0x4e, 0x47 ]' }, out: 'false' },
      ],
    },
    {
      kind: 'code',
      heading: 'Joining the pieces as bytes',
      language: 'js',
      code: `// An upload arrives in pieces. Each piece is a list of bytes.
const first = [0x89, 0x50];
const second = [0x4e, 0x47];

const whole = first.concat(second);   // a new list: first, then second
console.log(whole.length);            // 4
console.log(whole[0] === 0x89);       // true: nothing was changed

console.log(whole.slice(0, 3).length);  // 3: only the first three bytes`,
      caption: '`a.concat(b)` gives a new list with everything from a, then everything from b. `slice(0, 3)` gives a part: from place 0 up to, but not including, place 3. That is what a [[truncated]] file looks like.',
    },
    {
      kind: 'text',
      heading: 'Prove the bytes did not change',
      body: 'Magic bytes tell you a file starts like a PDF. They cannot tell you the rest of it is intact. For that you need a [[checksum]]: a fingerprint worked out from every byte.\n\n1. The phone works out the file\'s [[SHA-256]] before uploading, and sends it along with the size.\n2. The server works out the checksum of what it received, and compares. A different size means truncated. A different checksum means changed. Either way, refuse the upload with 400.\n3. Store the checksum in the [[database]] with the file.\n4. Check it again on download, and in a regular [[scrub]] of everything stored.\n\nMany [[object storage]] services can also check a checksum you send with the upload, and refuse the file if it does not match.',
    },
    {
      kind: 'code',
      heading: 'A teaching checksum',
      language: 'js',
      code: 'function checksum(bytes) {\n  let sum = 17;                               // any starting number\n  for (const b of bytes) {\n    sum = (sum * 31 + b) % 4294967296;        // mix in each byte, in order\n  }\n  return sum;\n}\nconsole.log(checksum([1, 2, 3]));  // 507473\nconsole.log(checksum([1, 2, 4]));  // 507474: one byte changed\nconsole.log(checksum([1, 2]));     // 16370: one byte missing',
      caption: 'A stand-in for SHA-256, for learning only. It catches accidents, but anyone could build a different file with the same sum on purpose. Real systems use SHA-256.',
    },
    {
      kind: 'trace',
      heading: 'A checksum, one byte at a time',
      intro: 'The same two bytes, in two different orders. `%` gives what is left after a division. It only keeps the number from growing too large, so nothing happens to numbers as small as these.',
      code: `function checksum(bytes) {
  let sum = 17;
  for (const b of bytes) {
    sum = (sum * 31 + b) % 4294967296;
  }
  return sum;
}
console.log(checksum([1, 2]));
console.log(checksum([2, 1]));`,
      steps: [
        { line: 2, say: 'The sum starts at 17. The bytes are 1 and 2.', vars: { bytes: '[ 1, 2 ]', sum: '17' } },
        { line: 4, say: 'The first byte: 17 × 31 is 527, plus 1.', vars: { bytes: '[ 1, 2 ]', b: '1', sum: '528' } },
        { line: 4, say: 'The second byte: 528 × 31 is 16,368, plus 2.', vars: { bytes: '[ 1, 2 ]', b: '2', sum: '16370' } },
        { line: 8, say: 'This is the fingerprint of 1, 2.', out: '16370' },
        { line: 4, say: 'Now the other order. The first byte is 2, so 527 plus 2.', vars: { bytes: '[ 2, 1 ]', b: '2', sum: '529' } },
        { line: 4, say: '529 × 31 is 16,399, plus 1.', vars: { bytes: '[ 2, 1 ]', b: '1', sum: '16400' } },
        { line: 9, say: 'A different fingerprint. Just adding the bytes would give 3 both times, and nobody would notice the swap.', out: '16400' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Never turn file bytes into text',
      body: 'Code like `body = body + chunk` joins pieces as text, and quietly damages every binary file. Keep file data as bytes from start to finish: join the pieces as bytes, store them as bytes, send them as bytes. Then check the size and the checksum before you say "saved".',
    },
    {
      kind: 'summary',
      points: [
        'Files get damaged by being cut short, read as text, changed on the way, broken by processing, or damaged on disk.',
        'Reading binary bytes as UTF-8 text replaces invalid bytes with EF BF BD, so the file changes.',
        'A checksum is a fingerprint of every byte. Compare it, and the size, after upload, on download and in a regular scrub.',
        'Use SHA-256 in real systems. Simple sums only catch accidents.',
        'Keep the original file, and store processed copies separately.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Joining upload pieces with a string, such as body = body + chunk.', why: 'The bytes are read as text. Every invalid byte is replaced, so pictures and PDFs are damaged.', fix: 'Keep the data as bytes: join the pieces as bytes, or stream them straight to storage.' },
    { mistake: 'Storing whatever arrived, without checking the size.', why: 'A dropped connection leaves a truncated file, which is stored as if it were whole.', fix: 'Compare the bytes received with the size the client announced, and refuse a short file.' },
    { mistake: 'Overwriting the original with a processed copy.', why: 'If processing has a bug, the original is gone for good.', fix: 'Keep the original. Store resized or converted copies under their own keys.' },
  ],
  realWorld: [
    'Download pages for large programs often list a SHA-256 checksum, so you can check your copy is exactly the published one.',
    'Object storage services check the data they store, and many accept a checksum with an upload and refuse a file that does not match.',
    'After an incident like this, teams write a [[postmortem]], find every damaged file by its checksum, and ask users to upload them again.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'whole-or-damaged',
      title: 'Warm-Up: Whole or Damaged?',
      brief: 'Write the small checks that protect a file. A file is a list of bytes here, such as `[0x89, 0x50]`.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `return first.concat(second);`.',
        'Job 2: `return bytes.length === size;`.',
        'Job 3: `return b < 0x80;`.',
        'Job 4: check the size first: `if (!sizeOk) return "cut short";`. Then `if (!checksumOk) return "changed";`. Last: `return "fine";`.',
      ],
      starterCode: `// 1. Join two pieces of a file into one list of bytes.
function join(first, second) {

}

// 2. Did all bytes arrive? size is how many there should be.
//    Give back true or false.
function isWhole(bytes, size) {

}

// 3. Is this byte a plain letter for UTF-8?
//    Those are the bytes below 0x80. Give back true or false.
function isPlainLetter(b) {

}

// 4. What do we tell the user? sizeOk and checksumOk are true or false.
//    The size is wrong:          "cut short"
//    Only the checksum is wrong: "changed"
//    Both are right:             "fine"
function verdict(sizeOk, checksumOk) {

}

// Try it:
console.log(join([1, 2], [3]));
console.log(isWhole([1, 2], 3));
console.log(isPlainLetter(0x89));
console.log(verdict(true, false));
`,
      tests: [
        beCheck('t1', 'The pieces are joined in the right order', 'gave("join([1, 2], [3])", join([1, 2], [3]), [1, 2, 3]);'),
        beCheck('t2', 'A file with every byte is whole, and a shorter one is not', 'gave("isWhole for 3 of 3 bytes", isWhole([1, 2, 3], 3), true); gave("isWhole for 2 of 3 bytes", isWhole([1, 2], 3), false);'),
        beCheck('t3', '0x50 is a plain letter, but 0x89 is not', 'gave("isPlainLetter(0x50)", isPlainLetter(0x50), true); gave("isPlainLetter(0x89)", isPlainLetter(0x89), false);'),
        beCheck('t4', '0x80 itself is no longer a plain letter', 'gave("isPlainLetter(0x80)", isPlainLetter(0x80), false);'),
        beCheck('t5', 'The verdicts are "cut short", "changed" and "fine"', 'gave("verdict(false, false)", verdict(false, false), "cut short"); gave("verdict(true, false)", verdict(true, false), "changed"); gave("verdict(true, true)", verdict(true, true), "fine");'),
      ],
      solution: `function join(first, second) {
  return first.concat(second);
}

function isWhole(bytes, size) {
  return bytes.length === size;
}

function isPlainLetter(b) {
  return b < 0x80;
}

function verdict(sizeOk, checksumOk) {
  if (!sizeOk) return "cut short";
  if (!checksumOk) return "changed";
  return "fine";
}

console.log(join([1, 2], [3]));
console.log(isWhole([1, 2], 3));
console.log(isPlainLetter(0x89));
console.log(verdict(true, false));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'debug',
      id: 'fix-binary-upload',
      title: 'The PDFs That Will Not Open',
      brief: 'Read the ticket and the evidence. Fix `saveUpload` so it keeps the bytes exactly as sent, and refuses an upload whose size or checksum does not match.',
      difficulty: 3,
      xp: 170,
      hints: [
        'Compare the first bytes in the evidence. Which function turns 0xe2 into ef bf bd?',
        'Join the pieces as bytes: `body = body.concat(chunk)`, without readAsText.',
        'Then compare `body.length` with `expected.size`, and `checksum(body)` with `expected.checksum`. Either difference: give back { status: 400, error: ... }.',
      ],
      ticket: {
        title: 'DOCS-233: Downloaded invoices are damaged',
        reporter: 'Support team',
        severity: 'high',
        body: 'Since Tuesday, some PDFs that customers upload will not open after download: "The file is damaged." Some pictures are broken too. Older files are fine. On Tuesday the upload handler was changed to collect each file in memory before storing it.',
      },
      evidence: [
        {
          label: 'One invoice: first 8 bytes sent by the phone, and first 8 bytes stored',
          content: 'sent:   25 50 44 46 2D E2 E3 CF\nstored: 25 50 44 46 2D EF BF BD',
        },
        {
          label: 'Size and checksum of the first 9 bytes',
          content: 'sent:   9 bytes, checksum 2762070068\nstored: 17 bytes, checksum 4278999311\nupload answer: 201',
        },
      ],
      buggyCode: CORRUPT_MODEL + '// chunks:   the pieces of the upload, each an array of bytes\n// expected: { size, checksum }, worked out by the phone before sending\n// saveUpload gives back { status: 201, bytes } to store,\n// or { status: 400, error } and stores nothing.\nfunction saveUpload(chunks, expected) {\n  let body = [];\n  for (const chunk of chunks) {\n    body = body.concat(readAsText(chunk)); // collect the text of each piece\n  }\n  return { status: 201, bytes: body };\n}\n' + CORRUPT_DEMO,
      tests: [
        uploading('t1', 'A PNG sent in two pieces is stored byte for byte', '[file.slice(0, 4), file.slice(4)]', 'same("The status", r.status, 201); same("The number of bytes stored", r.bytes.length, file.length); must(alike(r.bytes, file), "The stored bytes differ from the bytes that were sent.");'),
        uploading('t2', 'A file in one piece is stored, with status 201', '[file.slice()]', 'same("The status", r.status, 201); must(checksum(r.bytes) === expected.checksum, "The stored file has " + r.bytes.length + " bytes, and its checksum differs from the one that was sent.");'),
        uploading('t3', 'An upload with its last piece missing is refused with 400', '[file.slice(0, 4)]', 'same("For an upload with 4 of 10 bytes, the status", r.status, 400); must(!r.bytes, "A refused upload should not give back any bytes.");'),
        uploading('t4', 'An upload with one changed byte is refused with 400, even though the size is right', '[file.slice(0, 9).concat([0xfe])]', 'same("For an upload with one changed byte, the status", r.status, 400); must(!r.bytes, "A refused upload should not give back any bytes.");'),
      ],
      rootCause: 'Tuesday\'s change read each piece of the file as text. Bytes from 0x80 up are not valid UTF-8 on their own, so each one was replaced by the three bytes EF BF BD. Plain text survived, which is why the change looked fine in a quick test. Every PDF and picture was damaged.\n\nThe fix keeps the data as bytes from start to finish. It also checks the size and the checksum the phone sent, before storing anything. A truncated or changed upload is refused with 400, so a damaged file is never stored again.',
      solution: CORRUPT_MODEL + '// chunks:   the pieces of the upload, each an array of bytes\n// expected: { size, checksum }, worked out by the phone before sending\n// saveUpload gives back { status: 201, bytes } to store,\n// or { status: 400, error } and stores nothing.\nfunction saveUpload(chunks, expected) {\n  let body = [];\n  for (const chunk of chunks) {\n    body = body.concat(chunk);                // bytes stay bytes\n  }\n  if (body.length !== expected.size) {\n    return { status: 400, error: "Upload incomplete" };\n  }\n  if (checksum(body) !== expected.checksum) {\n    return { status: 400, error: "Upload damaged" };\n  }\n  return { status: 201, bytes: body };\n}\n' + CORRUPT_DEMO,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'scrub-lab',
      title: 'Scrub the Storage',
      brief: 'Write the teaching `checksum`, then `scrub`, which lists every stored file whose bytes no longer match the checksum saved for it.',
      difficulty: 3,
      xp: 160,
      hints: [
        'checksum: start with `let sum = 17`. For each byte b, set `sum = (sum * 31 + b) % 4294967296`. Give back sum.',
        'scrub: start with an empty list. For each file, if `checksum(file.bytes) !== file.saved`, push file.name.',
        'Give back the list of names, in the same order as the files.',
      ],
      starterCode: '// 1. checksum(bytes): a teaching checksum. Real systems use SHA-256.\n//    Start with sum = 17. For each byte b, in order:\n//      sum = (sum * 31 + b) % 4294967296\n//    Give back sum.\nfunction checksum(bytes) {\n  let sum = 0;\n  for (const b of bytes) {\n    sum = sum + b;\n  }\n  return sum;\n}\n\n// 2. scrub(files): each file looks like { name, bytes, saved },\n//    where saved is the checksum worked out when it was stored.\n//    Give back the names of the files whose checksum no longer matches.\nfunction scrub(files) {\n  // your code here\n  return [];\n}\n' + SCRUB_DEMO,
      tests: [
        beCheck('t1', 'checksum([1, 2, 3]) is 507473', 'gave("checksum([1, 2, 3])", checksum([1, 2, 3]), 507473);'),
        beCheck('t2', 'Swapping two bytes changes the checksum', 'must(checksum([1, 2, 3]) !== checksum([2, 1, 3]), "The checksums of 1, 2, 3 and of 2, 1, 3 are both " + checksum([1, 2, 3]) + ".");'),
        beCheck('t3', 'Removing the last byte changes the checksum', 'must(checksum([1, 2, 3]) !== checksum([1, 2]), "The checksums of 1, 2, 3 and of 1, 2 are both " + checksum([1, 2, 3]) + ".");'),
        beCheck('t4', 'scrub lists a file with one changed byte', 'const f = { name: "b.png", bytes: [0x89, 0x50, 0x4e, 0x47], saved: 0 }; f.saved = checksum(f.bytes); f.bytes[2] = 0x4f; gave("scrub, for one damaged file,", scrub([f]), ["b.png"]);'),
        beCheck('t5', 'scrub leaves out files that are still intact', 'const a = { name: "a.pdf", bytes: [0x25, 0x50, 0x44, 0x46], saved: 0 }; a.saved = checksum(a.bytes); const b = { name: "b.png", bytes: [0x89, 0x50], saved: 0 }; b.saved = checksum(b.bytes); b.bytes.pop(); gave("scrub, with a.pdf intact and b.png cut short,", scrub([a, b]), ["b.png"]);'),
      ],
      solution: 'function checksum(bytes) {\n  let sum = 17;\n  for (const b of bytes) {\n    sum = (sum * 31 + b) % 4294967296;   // order matters: each byte is mixed in\n  }\n  return sum;\n}\n\nfunction scrub(files) {\n  const damaged = [];\n  for (const file of files) {\n    if (checksum(file.bytes) !== file.saved) {\n      damaged.push(file.name);\n    }\n  }\n  return damaged;\n}\n' + SCRUB_DEMO,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'corrupted-postmortem',
      title: 'Write the Postmortem',
      brief: 'Show that you can find damaged files, and stop them being stored.',
      difficulty: 3,
      xp: 100,
      passThreshold: 0.8,
      hints: ['Bytes from 0x80 up are where text and binary disagree.', 'A size check catches missing bytes. What catches changed ones?'],
      questions: [
        {
          id: 'q1', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? It uses the readAsText model from the lesson.',
          code: 'function readAsText(bytes) {\n  const out = [];\n  for (const b of bytes) {\n    if (b < 0x80) out.push(b);\n    else out.push(0xef, 0xbf, 0xbd);\n  }\n  return out;\n}\nconsole.log(readAsText([0xff, 0xd8, 0xff, 0xe0]).length);',
          accept: ['12'],
          explanation: 'All four JPEG bytes are 0x80 or more, so each becomes three bytes. 4 × 3 is 12.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'Why did plain text files survive the buggy upload handler, while PDFs and pictures broke?',
          options: [
            { id: 'a', text: 'Plain English text only uses bytes below 0x80, which the text step keeps. Binary files use every byte value.' },
            { id: 'b', text: 'Text files are smaller.', feedback: 'Size has nothing to do with it. A tiny picture breaks too.' },
            { id: 'c', text: 'The handler checks the file type first.', feedback: 'It did no checks at all. Text survived because its bytes happen to be valid text.' },
          ],
          correct: ['a'],
          explanation: 'That is why the change passed a quick test with a text file. Always test uploads with real binary files.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'An upload has exactly the announced size, but its checksum differs from the one the phone sent. What happened?',
          options: [
            { id: 'a', text: 'Some bytes changed on the way. Refuse it and ask for the upload again.' },
            { id: 'b', text: 'Nothing: the size matches, so the file is fine.', feedback: 'A changed byte keeps the size the same. Only the checksum notices.' },
            { id: 'c', text: 'The file was truncated.', feedback: 'A truncated file would be shorter. This one has the full size.' },
          ],
          correct: ['a'],
          explanation: 'The size catches missing bytes. The checksum catches changed ones. Check both.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept',
          prompt: 'Why should real systems use SHA-256, not the lesson\'s teaching checksum?',
          options: [
            { id: 'a', text: 'With a simple sum, someone could build a different file with the same checksum on purpose. With SHA-256, nobody knows how.' },
            { id: 'b', text: 'The teaching checksum misses every changed byte.', feedback: 'It catches accidental changes well. Its weakness is against someone changing a file on purpose.' },
            { id: 'c', text: 'SHA-256 makes files smaller.', feedback: 'A checksum never changes the file. It only describes it.' },
          ],
          correct: ['a'],
          explanation: 'Accidents are random. An attacker is not. SHA-256 resists both.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'A resizing step crashes halfway and writes a broken picture over the original. What would have saved the day?',
          options: [
            { id: 'a', text: 'Keeping the original, and storing the resized copy under its own key.' },
            { id: 'b', text: 'Resizing the picture twice.', feedback: 'The second run would start from the broken copy. The original is what matters.' },
            { id: 'c', text: 'Checking the magic bytes.', feedback: 'A half-written picture can still start with the right magic bytes. And the original is gone either way.' },
          ],
          correct: ['a'],
          explanation: 'Never overwrite the only copy of what the user sent. Processed copies can always be made again from the original.',
        },
      ],
    },
  ],
  masteryRequires: ['fix-binary-upload', 'corrupted-postmortem'],
};

/** Lessons keyed by topic id. */
export const realDataLessons: Record<TopicId, Lesson> = {
  'real.concurrent-updates': concurrentUpdates,
  'real.db-failure': dbFailure,
  'real.partial-transactions': partialTransactions,
  'real.failed-payments': failedPayments,
  'real.data-inconsistency': dataInconsistency,
  'real.upload-failures': uploadFailures,
  'real.corrupted-files': corruptedFiles,
};
