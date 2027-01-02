import type { CodeTest, Lesson, TopicId } from '../types';
import { beCheck } from './be-kit';

/**
 * Lessons for: qa.edge-cases, qa.coverage, qa.logging, qa.debugging-systematic, qa.monitoring, qa.error-reporting.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). Each
 * lesson only uses ideas from its own topic and its prerequisites; `npm test`
 * checks this, and runs every trace and code lab.
 *
 * Prerequisite chains worth knowing while editing:
 * - edge-cases sits on negative-testing → unit-testing; coverage on unit-testing.
 *   Both reuse the mini `test` / `expect` kit from the unit-testing lesson.
 *   "Regression", "mock", Date and Map/Set are NOT in their chains.
 * - logging sits on fund.debugging only: no servers, requests, JSON or Node.
 *   JSON is a new word there. The library pino (be.logging) is never named.
 * - debugging-systematic adds logging. Git is not in the chain, so bisecting
 *   is described with "saved versions", never with Git commands.
 * - monitoring and error-reporting sit on logging only, so "server" and
 *   "request" are new words in both. "Regression" is a new word in
 *   error-reporting. Sorting is explained where it is used.
 */

/* Checks for the labs of this file. Each says in plain words what it found. */

/** Each call (code) gives back exactly this value. */
const gives = (id: string, description: string, ...pairs: [call: string, want: unknown][]): CodeTest =>
  beCheck(id, description, pairs.map(([call, want]) => `gave(${JSON.stringify(call)}, ${call}, ${JSON.stringify(want)});`).join(' '));

/** The learner's tests all pass for the correct version (code). */
const passesFor = (id: string, description: string, version: string): CodeTest =>
  beCheck(id, description, `const failed = runSuite(${version}); must(failed === 0, failed + " of your tests failed for the correct version. Is the expected answer in them right?");`);

/** At least one of the learner's tests fails for a broken version (code). */
const catches = (id: string, description: string, version: string, mistake: string): CodeTest =>
  beCheck(id, description, `must(runSuite(${version}) > 0, "All your tests passed for a version that ${mistake}. Add a test that notices it.");`);

/** The version hunt: names v1 to v<count>, broken from some version on, and a limit for the checks. */
const findsBad = (id: string, description: string, count: number, firstBroken: number, limit?: number): CodeTest =>
  beCheck(id, description, `const list = []; for (let i = 1; i <= ${count}; i++) list.push("v" + i); let used = 0; const got = firstBad(list, (name) => { used++; return list.indexOf(name) >= ${firstBroken - 1}; }); gave("For ${count} versions that are broken from v${firstBroken} on, firstBad", got, "v${firstBroken}"); ${limit === undefined ? '' : `must(used <= ${limit}, "It found the right version, but it used " + used + " checks. At most ${limit} are allowed.");`}`);

/* ------------------------------------------------------------------ */
/* The mini test kit used by the labs (it imitates Vitest and Jest)      */
/* ------------------------------------------------------------------ */

const TEST_KIT = `// A tiny test kit. It imitates Vitest and Jest.
let failures = 0;
function test(name, fn) {
  try {
    fn();
    console.log("PASS", name);
  } catch (error) {
    failures = failures + 1;
    console.log("FAIL", name, "-", error.message);
  }
}
function expect(actual) {
  return {
    toBe(expected) {
      if (actual !== expected) {
        throw new Error("expected " + expected + " but got " + actual);
      }
    },
  };
}
`;

/* ================================================================== */
/* qa.edge-cases                                                        */
/* ================================================================== */

const edgeCases: Lesson = {
  estimatedMinutes: 45,
  objectives: [
    { id: 'o1', text: 'Split the possible inputs of a function into groups that should behave the same.' },
    { id: 'o2', text: 'Pick the values at, just below and just above a limit, and predict which one breaks.' },
    { id: 'o3', text: 'Use a checklist to find edge cases in numbers, text, lists and time.' },
    { id: 'o4', text: 'Write tests that catch an off-by-one mistake.' },
  ],
  newTerms: [
    { term: 'edge case', plain: 'An unusual input at the very limit of what a function must handle, such as an empty list or an age of exactly 18. Bugs like to hide there.', concept: 'edge-cases' },
    { term: 'equivalence partition', plain: 'A group of inputs that a function should treat the same way. Testing one value from the group tells you about all of them.' },
    { term: 'boundary value', plain: 'A value right where one group of inputs ends and the next begins, such as 17 and 18 for "18 or older".', concept: 'edge-cases' },
    { term: 'off-by-one', plain: 'A mistake where a limit is one step wrong, such as writing > where >= was meant.' },
    { term: 'floating point', plain: 'The way computers store numbers with a decimal point. Most decimals are stored as a tiny bit off, so 0.1 + 0.2 is not exactly 0.3.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Testing inputs is like guarding a club door',
      intro: 'A club lets in guests who are 18 or older. A good door guard does not just wave through people who look 40. They pay most attention where mistakes happen.',
      pairs: [
        { icon: '👔', everyday: 'A guest who is clearly 40', idea: 'A typical value: it rarely finds a bug' },
        { icon: '🎂', everyday: 'A guest who turns 18 today', idea: 'A [[boundary value|boundary value]]: exactly at the limit' },
        { icon: '🧒', everyday: 'A guest who turns 18 tomorrow', idea: 'One step below the limit' },
        { icon: '🪪', everyday: 'A guest with no ID card at all', idea: 'An empty or missing input' },
        { icon: '🕛', everyday: 'A birthday that starts at midnight', idea: 'Time: the exact moment a rule changes' },
      ],
      limits: 'A door guard checks one rule. A function may have many rules, and each rule has its own limits. You need a checklist, not just a sharp eye.',
    },
    {
      kind: 'text',
      heading: 'Where bugs hide',
      body: 'Most code works for ordinary inputs. That is what its author tried while writing it.\n\nBugs hide at the edges. An [[edge case]] is an input at the very limit of what the code must handle. Examples are an empty list, a price of 0, or an age of exactly 18.\n\nYou cannot test every possible input. So you need a way to pick a few inputs that find the most bugs.',
    },
    {
      kind: 'text',
      heading: 'Step 1: split the inputs into groups',
      body: 'Take the rule "you can join from 18 to 65, both included". Every possible age falls into one of three groups:\n\n- **below 18**: refused;\n- **18 to 65**: allowed;\n- **above 65**: refused.\n\nEach group is an [[equivalence partition]]. The code should treat every value inside one group the same way. If 30 works, 31 almost surely works too. So you test **one** value from each group, such as 10, 30 and 80.',
    },
    {
      kind: 'text',
      heading: 'Step 2: test where the groups meet',
      body: 'The most dangerous values sit where one group ends and the next begins. These are the [[boundary value|boundary values]].\n\nFor each limit, test three values: one below, exactly at, and one above. For 18 to 65 that gives 17, 18, 19 and 64, 65, 66.\n\nWhy? Because writing `>` instead of `>=` is easy. That mistake is called an [[off-by-one]]. It only shows up at the exact limit: 30 still works, but 18 is refused.',
    },
    {
      kind: 'trace',
      heading: 'An off-by-one that only the limit can catch',
      intro: 'The rule says "21 or older". Watch three ages go through code with a tiny mistake.',
      code: 'function canRent(age) {\n  return age > 21; // the rule: 21 or older\n}\nconsole.log("20:", canRent(20));\nconsole.log("21:", canRent(21));\nconsole.log("22:", canRent(22));',
      steps: [
        { line: 1, say: 'The function should say true for 21 and above.' },
        { line: 4, say: '20 is below the limit. `20 > 21` is false, which is right.', out: '20: false' },
        { line: 5, say: '21 is exactly at the limit. `21 > 21` is false, but the rule says 21 may rent. Here is the bug.', out: '21: false' },
        { line: 6, say: '22 is above the limit. `22 > 21` is true, which is right. A test with only 22 would never see the bug.', out: '22: true' },
      ],
    },
    {
      kind: 'text',
      heading: 'Step 3: walk through a checklist',
      body: 'Groups and limits come from the rule itself. Many bugs come from the kind of value instead. Experienced testers keep a checklist like this one, and run down it for every function.',
    },
    {
      kind: 'steps',
      heading: 'An edge-case checklist',
      steps: [
        { title: 'Zero, one, many', detail: 'Try a list with no items, exactly one item and lots of items. Code that works for three items often breaks for none.' },
        { title: 'Empty and missing', detail: 'An empty string "", an empty array [], an empty object {}, null and undefined. Also text that is only spaces.' },
        { title: 'Numbers', detail: 'Zero, negative numbers, very large numbers and NaN. Remember [[floating point]]: 0.1 + 0.2 gives 0.30000000000000004, so money is often counted in whole cents.' },
        { title: 'Text', detail: 'Upper and lower case, spaces at the start or end, very long text and emoji. An emoji such as 😀 has a length of 2 in JavaScript, not 1.' },
        { title: 'Duplicates and order', detail: 'The same item twice. A list that is already sorted, sorted backwards, or in random order.' },
        { title: 'Time', detail: 'Midnight, the last day of a month, 29 February, and days when the clocks change for summer time. A moment can be a different date in another time zone. "Expires at 12:00" must say what happens at exactly 12:00.' },
        { title: 'Doing it twice', detail: 'A user double-clicks "Pay", so the same order arrives twice. The second copy must not charge again. Also try two people changing the same thing at the same moment.' },
        { title: 'Who is asking', detail: 'A signed-out user, a user with fewer rights, or a user trying to see someone else\'s data. These are the negative tests you already know.' },
      ],
    },
    {
      kind: 'trace',
      heading: 'Many, one, none',
      intro: 'This function works out an average. Watch it with two numbers, with one, and with an empty list.',
      code: 'function average(numbers) {\n  let sum = 0;\n  for (const n of numbers) sum = sum + n;\n  return sum / numbers.length;\n}\nconsole.log(average([4, 6]));\nconsole.log(average([7]));\nconsole.log(average([]));',
      steps: [
        { line: 6, say: 'Two numbers, the normal case.', vars: { numbers: '[4, 6]' } },
        { line: 4, say: 'The sum is 10, and there are 2 numbers. 10 / 2 is 5.', vars: { numbers: '[4, 6]', sum: '10' } },
        { line: 6, say: 'Right.', out: '5' },
        { line: 7, say: 'One number. 7 / 1 is 7. Also right.', vars: { numbers: '[7]', sum: '7' }, out: '7' },
        { line: 8, say: 'Now the empty list. The loop has nothing to do, so the sum stays 0.', vars: { numbers: '[]', sum: '0' } },
        { line: 4, say: 'There are 0 numbers, so this is 0 / 0. That has no answer, and JavaScript gives NaN: "not a number".', vars: { numbers: '[]', sum: '0' } },
        { line: 8, say: 'A page would now show "Average: NaN". The function needs a rule for the empty list, such as: give back 0.', out: 'NaN' },
      ],
    },
    {
      kind: 'code',
      heading: 'Surprises from the checklist',
      language: 'js',
      code: 'console.log(0.1 + 0.2);               // 0.30000000000000004\nconsole.log(10 + 20);                 // 30: whole cents are exact\nconsole.log("".length, " ".length);   // 0 1: a space is not nothing\nconsole.log("Ada" === "ada");         // false: capital letters count',
      caption: 'None of these is a mistake of JavaScript. But each one surprises code whose author did not think of it.',
    },
    {
      kind: 'code',
      heading: 'Tests that cover the groups and the limits',
      language: 'js',
      code: '// Rule: you can join from 18 to 65, both included.\ntest("a typical age can join", () => expect(isEligible(30)).toBe(true));\ntest("17 is one below the lower limit", () => expect(isEligible(17)).toBe(false));\ntest("18 is exactly the lower limit", () => expect(isEligible(18)).toBe(true));\ntest("65 is exactly the upper limit", () => expect(isEligible(65)).toBe(true));\ntest("66 is one above the upper limit", () => expect(isEligible(66)).toBe(false));',
      caption: 'One test per group, plus the values on each side of each limit. Each test name says which edge it checks.',
    },
    {
      kind: 'code',
      heading: 'One check, two versions of a function',
      language: 'js',
      code: 'function correct(age) {\n  return age >= 18;\n}\nfunction broken(age) {\n  return age > 18;      // refuses 18\n}\n\n// isAdult is an input, and this input is a function\nfunction checkLimit(isAdult) {\n  return isAdult(18) === true;\n}\n\nconsole.log(checkLimit(correct));   // true: the check passes\nconsole.log(checkLimit(broken));    // false: the check has caught the mistake',
      caption: 'You can hand a function to another function, like any other value. Write its name without brackets. Inside `checkLimit` it is called `isAdult`. The lab uses this to run your tests against several versions.',
    },
    {
      kind: 'code',
      heading: 'Rounding up: how many buses?',
      language: 'js',
      code: '// A bus has 20 seats.\nconsole.log(50 / 20);              // 2.5\nconsole.log(Math.floor(50 / 20));  // 2: rounds down, and 10 people stay behind\nconsole.log(Math.ceil(50 / 20));   // 3: rounds up\nconsole.log(Math.ceil(40 / 20));   // 2: already a whole number, so it stays',
      caption: '`Math.ceil` rounds up to the next whole number. Look at the last line: exactly 40 people is the edge case here. Code that always adds one more bus would send an empty one.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Read the rule for the word "included"',
      body: '"Up to 65" might include 65, or might not. Before you write the test, find out what the rule means at the exact limit. Ask the person who wrote the rule if it is not clear. Then write that answer down as a test, so nobody has to guess again.',
    },
    {
      kind: 'summary',
      points: [
        'Bugs hide at the edges: empty inputs, limits, odd text, duplicates and tricky times.',
        'Split the inputs into groups that should behave the same. Test one value from each group.',
        'At every limit, test one below, exactly at and one above. That catches off-by-one mistakes.',
        'Use a checklist for numbers, text, lists, time, doing it twice and who is asking.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Testing only nice, typical values such as 30.', why: 'The code\'s author already tried those. An off-by-one only shows up at the exact limit.', fix: 'Add tests for one below, exactly at and one above every limit.' },
    { mistake: 'Testing ten values from the same group, such as 20, 25, 30 and 35.', why: 'They all take the same path through the code, so the extra tests find nothing new.', fix: 'Pick one value per group, and spend the rest of your tests on the limits.' },
    { mistake: 'Forgetting the empty case.', why: 'Code that works for three items often breaks for none. An average of no numbers is 0 / 0, which is NaN.', fix: 'For every list or text input, add a test with an empty one.' },
  ],
  realWorld: [
    'Shops that offer free delivery "over 50" get complaints from customers who spent exactly 50. The rule never said what happens at 50.',
    'Many apps have shown the wrong date for one day each year, when the clocks change for summer time.',
    'Payment forms disable the "Pay" button after the first click, because people do double-click.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'pick-the-edges',
      title: 'Warm-Up: On the Edge',
      brief: 'List the values around two limits, repair an off-by-one, and take care of an empty list.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: one below min, min, max, one above max: `return [min - 1, min, max, max + 1];`.',
        'Job 2: a height of exactly 120 may ride, so use `>=`.',
        'Job 3: before the loop, write `if (numbers.length === 0) return 0;`.',
      ],
      starterCode: '// 1. A rule allows values from min to max, both included.\n//    Give back a list with the four values to test:\n//    one below min, min, max, one above max.\nfunction edgesOf(min, max) {\n  return [];\n}\n\n// 2. Repair this. The rule: you may ride from 120 cm, 120 included.\nfunction canRide(height) {\n  return height > 120;\n}\n\n// 3. Repair this. For an empty list it should give back 0.\nfunction average(numbers) {\n  let sum = 0;\n  for (const n of numbers) sum = sum + n;\n  return sum / numbers.length;\n}\n\n// Try it:\nconsole.log(edgesOf(18, 65));\nconsole.log(canRide(119), canRide(120), canRide(121));\nconsole.log(average([4, 6]), average([]));\n',
      tests: [
        gives('t1', 'edgesOf gives the four values around the limits', ['edgesOf(18, 65)', [17, 18, 65, 66]], ['edgesOf(1, 10)', [0, 1, 10, 11]]),
        gives('t2', '119 cm is too small, 120 cm and 121 cm may ride', ['canRide(119)', false], ['canRide(120)', true], ['canRide(121)', true]),
        gives('t3', 'The average of an empty list is 0', ['average([])', 0]),
        gives('t4', 'The average still works for one number and for many', ['average([7])', 7], ['average([4, 6])', 5]),
      ],
      solution: 'function edgesOf(min, max) {\n  return [min - 1, min, max, max + 1];\n}\n\nfunction canRide(height) {\n  return height >= 120;\n}\n\nfunction average(numbers) {\n  if (numbers.length === 0) return 0;\n  let sum = 0;\n  for (const n of numbers) sum = sum + n;\n  return sum / numbers.length;\n}\n\nconsole.log(edgesOf(18, 65));\nconsole.log(canRide(119), canRide(120), canRide(121));\nconsole.log(average([4, 6]), average([]));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'eligible-tests',
      title: 'Tests That Guard the Limits',
      brief: 'Write tests for `isEligible(age)`. Your tests must pass for the correct version, and fail for every version with an off-by-one at either limit.',
      difficulty: 3,
      xp: 150,
      hints: [
        'The rule has two limits: 18 and 65. Test both sides of each.',
        'Four values catch every off-by-one here: 17, 18, 65 and 66.',
        'Example: `test("18 can join", () => expect(isEligible(18)).toBe(true));`',
      ],
      starterCode: `${TEST_KIT}
// Rule: you can join from 18 to 65, both included.
// This version is correct. Your tests must pass for it.
function correctIsEligible(age) {
  return age >= 18 && age <= 65;
}

// 1. Write your tests inside myTests.
//    Use the isEligible it is given, not correctIsEligible.
// 2. Add tests at both sides of both limits.
//    The checks will also run your tests against broken versions,
//    such as age > 18. Your tests must fail for each of those.
function myTests(isEligible) {
  test("a typical age can join", () => expect(isEligible(30)).toBe(true));
  // your tests here
}

// Runs your tests against one version, and counts the failures.
function runSuite(isEligible) {
  failures = 0;
  myTests(isEligible);
  return failures;
}

console.log("failures for the correct version:", runSuite(correctIsEligible));
`,
      tests: [
        passesFor('t1', 'Your tests pass for the correct version', '(age) => age >= 18 && age <= 65'),
        catches('t2', 'They catch a version that refuses 18 (age > 18)', '(age) => age > 18 && age <= 65', 'refuses somebody who is exactly 18'),
        catches('t3', 'They catch a version that lets in 17 (age >= 17)', '(age) => age >= 17 && age <= 65', 'lets in somebody who is 17'),
        catches('t4', 'They catch a version that refuses 65 (age < 65)', '(age) => age >= 18 && age < 65', 'refuses somebody who is exactly 65'),
        catches('t5', 'They catch a version that lets in 66 (age <= 66)', '(age) => age >= 18 && age <= 66', 'lets in somebody who is 66'),
      ],
      solution: `${TEST_KIT}
// Rule: you can join from 18 to 65, both included.
function correctIsEligible(age) {
  return age >= 18 && age <= 65;
}

function myTests(isEligible) {
  test("a typical age can join", () => expect(isEligible(30)).toBe(true));
  test("17 is one below the lower limit", () => expect(isEligible(17)).toBe(false));
  test("18 is exactly the lower limit", () => expect(isEligible(18)).toBe(true));
  test("65 is exactly the upper limit", () => expect(isEligible(65)).toBe(true));
  test("66 is one above the upper limit", () => expect(isEligible(66)).toBe(false));
}

function runSuite(isEligible) {
  failures = 0;
  myTests(isEligible);
  return failures;
}

console.log("failures for the correct version:", runSuite(correctIsEligible));
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'debug',
      id: 'pages-bug',
      title: 'The Empty Last Page',
      brief: 'The shop splits its products into pages of 10. Sometimes the last page is empty. Read the evidence, find the edge case, and fix `pagesNeeded`.',
      difficulty: 3,
      xp: 150,
      hints: [
        'Look at which item counts go wrong: 20 and 0. What do they have in common?',
        'Work it out by hand: 20 items at 10 per page need exactly 2 pages. What does the code give?',
        '`Math.ceil` rounds up to the next whole number: `Math.ceil(2.5)` is 3, and `Math.ceil(2)` is 2.',
      ],
      ticket: {
        title: 'SHOP-311: An empty page at the end of some product lists',
        reporter: 'A shop owner',
        severity: 'medium',
        body: 'When my shop has exactly 20 products, the list says "Page 3 of 3", and page 3 is empty. With 25 products it looks fine. A new shop with no products yet says "Page 1 of 1".',
      },
      evidence: [
        { label: 'What the shop printed', content: 'items=25 perPage=10 pages=3\nitems=20 perPage=10 pages=3   <- page 3 is empty\nitems=7  perPage=10 pages=1\nitems=0  perPage=10 pages=1   <- page 1 is empty' },
        { label: 'Expected', content: '25 items -> 3 pages (10, 10 and 5)\n20 items -> 2 pages (10 and 10)\n7 items  -> 1 page\n0 items  -> 0 pages' },
      ],
      buggyCode: '// How many pages are needed to show every item?\nfunction pagesNeeded(itemCount, perPage) {\n  return Math.floor(itemCount / perPage) + 1;\n}\n',
      tests: [
        gives('t1', '25 items at 10 per page need 3 pages', ['pagesNeeded(25, 10)', 3]),
        gives('t2', 'Exactly 20 items at 10 per page need 2 pages, not 3', ['pagesNeeded(20, 10)', 2]),
        gives('t3', 'Exactly 10 items fit on 1 page', ['pagesNeeded(10, 10)', 1]),
        gives('t4', '1 item needs 1 page', ['pagesNeeded(1, 10)', 1]),
        gives('t5', '0 items need 0 pages', ['pagesNeeded(0, 10)', 0]),
      ],
      rootCause: 'The code rounds down and then always adds one more page. That is right when the last page is partly full, as with 25 items.\n\nWhen the count is an exact multiple of the page size, such as 20 or 0, nothing is left over. The extra page is then empty. This is an off-by-one at a limit: the exact multiple.\n\nThe fix is to round **up**: `Math.ceil(itemCount / perPage)`. 25 / 10 = 2.5 rounds up to 3, and 20 / 10 = 2 stays 2.',
      solution: '// How many pages are needed to show every item?\nfunction pagesNeeded(itemCount, perPage) {\n  return Math.ceil(itemCount / perPage);\n}\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'edge-cases-check',
      title: 'Find the Edges',
      brief: 'Pick the inputs most likely to find bugs, and predict what odd values do.',
      difficulty: 2,
      xp: 100,
      passThreshold: 0.8,
      hints: ['At every limit: one below, exactly at, one above.', 'Think about empty, zero and odd text, not just typical values.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'A coupon works for orders from 10 to 100, both included. You may write four tests. Which order totals find the most bugs?',
          options: [
            { id: 'a', text: '9, 10, 100 and 101' },
            { id: 'b', text: '20, 40, 60 and 80', feedback: 'These are all in the same group. They take the same path through the code, so they find the same bugs.' },
            { id: 'c', text: '50, 50, 50 and 50', feedback: 'The same test four times finds nothing new.' },
            { id: 'd', text: '1, 1000, 5000 and 10000', feedback: 'These are far from the limits, where off-by-one mistakes hide.' },
          ],
          correct: ['a'],
          explanation: 'The values on each side of each limit catch an off-by-one at either end.',
        },
        {
          id: 'q2', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'console.log(0.1 + 0.2 === 0.3);',
          accept: ['false'],
          explanation: '0.1 + 0.2 gives 0.30000000000000004 because of floating point, so it is not exactly 0.3.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading',
          prompt: 'The rule is "free delivery for orders of 50 or more". Which test would catch the bug?',
          code: 'function freeDelivery(total) {\n  return total > 50;\n}',
          options: [
            { id: 'a', text: 'freeDelivery(50) should be true' },
            { id: 'b', text: 'freeDelivery(80) should be true', feedback: '80 > 50 is true, so this test passes. It cannot see the bug.' },
            { id: 'c', text: 'freeDelivery(20) should be false', feedback: '20 > 50 is false, which is right. This test passes too.' },
          ],
          correct: ['a'],
          explanation: '`50 > 50` is false, but the rule says 50 gets free delivery. Only the exact limit shows the off-by-one.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept',
          prompt: 'How many equivalence partitions does the rule "a password needs 8 to 64 characters" have, counting by length?',
          options: [
            { id: 'a', text: 'Three: too short, allowed length, too long' },
            { id: 'b', text: 'Two: allowed and refused', feedback: '"Refused" holds two different groups: too short and too long. Each has its own limit to test.' },
            { id: 'c', text: '57: one for each allowed length', feedback: 'Lengths 9 to 63 all behave the same. One of them is enough.' },
          ],
          correct: ['a'],
          explanation: 'Lengths below 8, from 8 to 64, and above 64. Then you test the limits 7, 8, 64 and 65.',
        },
        {
          id: 'q5', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'const scores = [];\nlet sum = 0;\nfor (let i = 0; i < scores.length; i++) {\n  sum = sum + scores[i];\n}\nconsole.log(sum / scores.length);',
          accept: ['NaN'],
          explanation: 'With no scores, the sum is 0 and the length is 0. 0 / 0 is NaN. The empty list is an edge case the code forgot.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'Select ALL the inputs worth adding to the tests of a function that turns a name into initials, such as "Ada Lovelace" into "AL".',
          options: [
            { id: 'a', text: 'An empty name ""' },
            { id: 'b', text: 'A name with extra spaces, such as " Ada  Lovelace "' },
            { id: 'c', text: 'A single name, such as "Plato"' },
            { id: 'd', text: 'Lower case, such as "ada lovelace"' },
            { id: 'e', text: '"Ada Lovelace" a second time', feedback: 'Repeating the same typical input finds nothing new.' },
          ],
          correct: ['a', 'b', 'c', 'd'],
          explanation: 'Empty text, odd spaces, one word instead of two, and case are all edges from the checklist.',
        },
      ],
    },
  ],
  masteryRequires: ['eligible-tests', 'edge-cases-check'],
};

/* ================================================================== */
/* qa.coverage                                                          */
/* ================================================================== */

const COVERAGE_MODEL = `// A small model of a coverage tool.
// Each branch calls mark() when it runs. Real tools add these marks for you.
let ran = {};
function mark(branch) {
  ran[branch] = true;
}

// Members always get free delivery. Others get it from 50 up.
function shippingCost(total, isMember) {
  if (isMember) {
    mark("member");
    return 0;
  }
  mark("not a member");
  if (total >= 50) {
    mark("big order");
    return 0;
  }
  mark("small order");
  return 5;
}

const branches = ["member", "not a member", "big order", "small order"];

// Prints which branches your tests reached.
function report() {
  for (let i = 0; i < branches.length; i++) {
    const seen = ran[branches[i]] === true;
    console.log(seen ? "covered:    " : "NOT covered:", branches[i]);
  }
}

// Runs your tests against one version of shippingCost, and counts the failures.
function runSuite(shipping) {
  failures = 0;
  ran = {};
  myTests(shipping);
  return failures;
}
`;

const coverage: Lesson = {
  estimatedMinutes: 40,
  objectives: [
    { id: 'o1', text: 'Explain what line, statement, function and branch coverage each count.' },
    { id: 'o2', text: 'Predict the line and branch coverage of a small test.' },
    { id: 'o3', text: 'Explain why 100% coverage does not prove the code is correct.' },
    { id: 'o4', text: 'Add a test that reaches an uncovered branch and checks its answer.' },
  ],
  newTerms: [
    { term: 'test coverage', plain: 'The share of your code that ran while your tests ran, given as a percentage. Code that never ran was never tested.', concept: 'coverage' },
    { term: 'statement', plain: 'One instruction in your code, such as `total = total + 1;`. One line can hold several statements.' },
    { term: 'branch', plain: 'One of the ways the program can go at a choice. An `if` has two branches: the condition is true, or it is false.' },
    { term: 'coverage report', plain: 'The table a coverage tool prints after the tests. It shows the percentages for each file and the lines that never ran.' },
    { term: 'mutation testing', plain: 'Testing your tests. A tool makes small changes to your code, such as >= into >. Good tests fail for each change.', concept: 'coverage' },
    { term: 'mutant', plain: 'A copy of your code with one small change made on purpose by a mutation testing tool.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Coverage is like a cleaner\'s map of the rooms',
      intro: 'A cleaner marks each room on a map after walking into it. At the end, the map shows which rooms nobody visited. It cannot show whether the visited rooms are actually clean.',
      pairs: [
        { icon: '🏠', everyday: 'The rooms of the house', idea: 'The lines and branches of your code' },
        { icon: '🚶', everyday: 'Walking into a room', idea: 'A test makes that code run' },
        { icon: '🗺️', everyday: 'The map with visited rooms marked', idea: 'The [[coverage report]]' },
        { icon: '🚪', everyday: 'A room nobody entered', idea: 'Code that no test ran: surely untested' },
        { icon: '🧹', everyday: 'Walking in without cleaning', idea: 'A test that runs code but checks nothing' },
      ],
      limits: 'A cleaner chooses where to walk. Your tests choose inputs, and the inputs decide which branches run. So one room can need several visits by different doors.',
    },
    {
      kind: 'text',
      heading: 'What coverage measures',
      body: 'A coverage tool watches your code while the tests run. Afterwards it reports how much of the code ran at least once. That number is the [[test coverage]].\n\nVitest and Jest can both measure it. You run the tests with the `--coverage` option, and a [[coverage report]] appears.\n\nCoverage answers one question: **which code did my tests never run?** That code is surely untested.',
    },
    {
      kind: 'steps',
      heading: 'The four numbers in a coverage report',
      steps: [
        { title: 'Functions', detail: 'How many functions were called at least once.' },
        { title: 'Lines', detail: 'How many lines of code ran at least once.' },
        { title: 'Statements', detail: 'How many [[statement|statements]] ran. It differs from lines when one line holds several statements.' },
        { title: 'Branches', detail: 'How many [[branch|branches]] ran. Every `if` has a true branch and a false branch, even without an `else`. The two ways of `? :` count too, and many tools also count both sides of `&&` and `||`.' },
      ],
    },
    {
      kind: 'trace',
      heading: 'Every line ran, but half the branches did not',
      intro: 'One test calls `price(100, true)`. Watch which code runs.',
      code: 'function price(amount, isMember) {\n  let total = amount;\n  if (isMember) total = amount - 10;\n  return total;\n}\nconsole.log(price(100, true));',
      steps: [
        { line: 6, say: 'The last line plays the test. It calls `price` with 100 and true.' },
        { line: 2, say: 'This line runs. `total` starts at 100.', vars: { amount: '100', isMember: 'true', total: '100' } },
        { line: 3, say: '`isMember` is true, so the true branch runs. `total` becomes 90.', vars: { amount: '100', isMember: 'true', total: '90' } },
        { line: 4, say: 'This line runs too. Every line in the function has now run: 100% line coverage.', vars: { amount: '100', isMember: 'true', total: '90' } },
        { line: 6, say: 'It prints 90. But the false branch of the `if`, for non-members, never ran. Branch coverage is only 50%.', out: '90' },
      ],
    },
    {
      kind: 'code',
      heading: 'Where the percentage comes from',
      language: 'js',
      code: '// The part that ran, out of everything there is, times 100\nfunction percent(ran, total) {\n  return (ran / total) * 100;\n}\n\nconsole.log(percent(3, 3));   // 100: all 3 lines inside the function ran\nconsole.log(percent(1, 2));   // 50: 1 of the 2 branches ran',
      caption: 'The test was the same in both lines. Only the thing we count is different.',
    },
    {
      kind: 'code',
      heading: 'How a tool knows what ran',
      language: 'js',
      code: 'const ran = {};\nfunction mark(branch) {\n  ran[branch] = true;       // note: somebody was here\n}\n\nfunction greet(isMember) {\n  if (isMember) {\n    mark("member");\n    return "Welcome back";\n  }\n  mark("guest");\n  return "Hello";\n}\n\ngreet(true);                 // our only test\nconsole.log(ran["member"]);  // true\nconsole.log(ran["guest"]);   // undefined: nobody went this way',
      caption: 'Like the cleaner, the tool leaves a mark in every place it passes. A real tool adds such marks to a copy of your code. You never see them. In the lab, you can.',
    },
    {
      kind: 'text',
      heading: 'Branch coverage tells you more',
      body: 'The trace shows why branch coverage is the most useful number. Line coverage said 100%. Yet nobody ever checked what a non-member pays.\n\nWhen a report shows a missed branch, ask: "Which input would take that way?" Then write a test with that input.',
    },
    {
      kind: 'text',
      heading: 'What coverage cannot tell you',
      body: 'Coverage counts code that **ran**. It does not know whether any test **checked** the result.\n\nThis test gives `price` 100% line coverage, and it can never fail:\n\n`test("price works", () => { price(100, true); });`\n\nIt calls the function, then checks nothing. If `price` gave back 5000, it would still pass. So coverage shows what is **not** tested. It cannot prove that the tested code is right.',
    },
    {
      kind: 'text',
      heading: 'Testing your tests: mutation testing',
      body: '[[mutation testing|Mutation testing]] checks that your tests really check things. A tool such as Stryker makes many small copies of your code, each with one change. Each copy is a [[mutant]]. For example, it turns `>=` into `>`, or `true` into `false`.\n\nThen it runs your tests against every mutant.\n\n- If a test fails, the mutant is **killed**. Good: your tests noticed the change.\n- If every test still passes, the mutant **survived**. Your tests would not notice that bug either.\n\nIt is slow, because it runs the tests once per mutant. Teams often run it only on their most important code.',
    },
    {
      kind: 'code',
      heading: 'One mutant, two tests',
      language: 'js',
      code: '// Free delivery from 50 up\nfunction original(total) {\n  return total >= 50;\n}\nfunction mutant(total) {\n  return total > 50;      // one small change\n}\n\n// Test A: an order of 80 is free\nconsole.log(original(80), mutant(80));   // true true: the mutant survives\n\n// Test B: an order of 50 is free\nconsole.log(original(50), mutant(50));   // true false: the mutant is killed',
      caption: 'Test A cannot tell the two apart. Test B can, because it stands exactly on the limit. Both tests run the same line, so both give the same coverage.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Do not chase 100%',
      body: 'Many teams make the test run fail if coverage drops below a set number, such as 80%. That is a useful floor. Turned into a target, it goes wrong. People write tests that run code without checking it, just to raise the number.\n\nThis trap has a name, Goodhart\'s law: "When a measure becomes a target, it ceases to be a good measure." Spend your tests on risky code, such as money, rights and limits.',
    },
    {
      kind: 'summary',
      points: [
        'Coverage is the share of your code that ran during the tests: functions, lines, statements and branches.',
        'Branch coverage is the most useful. Every `if` has two branches, even without an `else`.',
        'Coverage shows what is not tested. It cannot show that tested code is right, because a test might check nothing.',
        'Mutation testing changes your code on purpose. Good tests fail for each change.',
        'Use a coverage minimum as a floor, not a target. Aim your tests at risky code.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Treating 100% line coverage as "fully tested".', why: 'Branches can still be missed, and the tests may not check any answers.', fix: 'Read branch coverage, and make sure every test checks a result with `expect`.' },
    { mistake: 'Writing tests that only call functions, to raise the number.', why: 'Coverage goes up, but the tests can never fail, so they protect nothing.', fix: 'Every test needs an `expect` that would fail if the answer were wrong.' },
    { mistake: 'Spending as much effort on simple code as on risky code.', why: 'A missed branch in a price rule costs far more than one in a greeting message.', fix: 'Use the report to find untested risky code first: money, rights, limits and error handling.' },
  ],
  realWorld: [
    'Many teams make the test run fail if branch coverage drops below a set number, such as 80%.',
    'Code editors can colour each line of a file green or red, depending on whether any test ran it.',
    'Teams that handle money sometimes run mutation testing on their price and payment rules.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'ways-through',
      title: 'Warm-Up: Every Way Through',
      brief: 'Work out a percentage, choose inputs that reach each way through a function, and repair a test that checks nothing.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `return (ran / total) * 100;`.',
        'Job 2: for the 3, the age must be below 12, such as `ticketPrice(5, false)`. For the 6, use a grown-up student: `ticketPrice(30, true)`.',
        'Job 3: compare the answer with the right price: `return price(5, false) === 3;`.',
      ],
      starterCode: '// 1. How many percent is ran out of total? percent(1, 2) gives 50.\nfunction percent(ran, total) {\n\n}\n\n// This function has three ways through. Leave it as it is.\nfunction ticketPrice(age, isStudent) {\n  if (age < 12) return 3;\n  if (isStudent) return 6;\n  return 9;\n}\n\n// 2. All three calls take the same way. Change the inputs of the first two.\nconst child = ticketPrice(30, false);     // should reach return 3\nconst student = ticketPrice(30, false);   // should reach return 6\nconst grownUp = ticketPrice(30, false);   // reaches return 9\n\n// 3. This test runs the code, but it passes for every answer.\n//    Give back true only if a child of 5 pays 3.\nfunction childTest(price) {\n  price(5, false);\n  return true;\n}\n\n// Try it:\nconsole.log(percent(1, 2));\nconsole.log(child, student, grownUp);\nconsole.log(childTest(ticketPrice));\n',
      tests: [
        gives('t1', 'percent works out the share', ['percent(1, 2)', 50], ['percent(4, 4)', 100], ['percent(0, 5)', 0]),
        beCheck('t2', 'The three calls reach 3, 6 and 9', 'same("child", child, 3); same("student", student, 6); same("grownUp", grownUp, 9);'),
        beCheck('t3', 'childTest passes for the real ticketPrice', 'gave("For the real ticketPrice, childTest", childTest(ticketPrice), true);'),
        beCheck('t4', 'childTest fails for a version in which everybody pays 9', 'const got = childTest(() => 9); must(got !== true, "A child had to pay 9, and your test still passed."); gave("For a version in which everybody pays 9, childTest", got, false);'),
      ],
      solution: 'function percent(ran, total) {\n  return (ran / total) * 100;\n}\n\nfunction ticketPrice(age, isStudent) {\n  if (age < 12) return 3;\n  if (isStudent) return 6;\n  return 9;\n}\n\nconst child = ticketPrice(5, false);\nconst student = ticketPrice(30, true);\nconst grownUp = ticketPrice(30, false);\n\nfunction childTest(price) {\n  return price(5, false) === 3;\n}\n\nconsole.log(percent(1, 2));\nconsole.log(child, student, grownUp);\nconsole.log(childTest(ticketPrice));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'reach-branches',
      title: 'Reach Every Branch',
      brief: 'Your tests reach only some branches of `shippingCost`. Add tests until every branch is covered, and make each new test check its answer.',
      difficulty: 3,
      xp: 150,
      hints: [
        'Run the code and read the report. Which branches say "NOT covered"?',
        'The "member" branch needs `isMember` to be true. The "big order" branch needs a non-member with a total of 50 or more.',
        'Calling the function is not enough. Check the answer: `expect(shipping(80, false)).toBe(0)`.',
      ],
      starterCode: `${TEST_KIT}
${COVERAGE_MODEL}
// 1. Run the code and read the report.
// 2. Add tests inside myTests until every branch is covered.
//    Use the shipping function it is given.
// 3. Check every answer with expect. The checks also run your tests
//    against broken versions, and your tests must fail for those.
function myTests(shipping) {
  test("a small order pays 5", () => expect(shipping(20, false)).toBe(5));
  // your tests here
}

console.log("failures:", runSuite(shippingCost));
report();
`,
      tests: [
        passesFor('t1', 'Your tests pass for the correct shippingCost', 'shippingCost'),
        beCheck('t2', 'Your tests reach all four branches', 'runSuite(shippingCost); const missed = branches.filter((b) => ran[b] !== true); must(missed.length === 0, "No test reached: " + missed.join(", ") + ".");'),
        catches('t3', 'They catch a version where members pay 5', '(total, isMember) => (isMember ? 5 : total >= 50 ? 0 : 5)', 'lets members pay 5'),
        catches('t4', 'They catch a version where big orders pay 5', '(total, isMember) => (isMember ? 0 : 5)', 'lets big orders pay 5'),
      ],
      solution: `${TEST_KIT}
${COVERAGE_MODEL}
function myTests(shipping) {
  test("a small order pays 5", () => expect(shipping(20, false)).toBe(5));
  test("a member pays nothing", () => expect(shipping(20, true)).toBe(0));
  test("a big order pays nothing", () => expect(shipping(80, false)).toBe(0));
}

console.log("failures:", runSuite(shippingCost));
report();
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'coverage-check',
      title: 'Read the Coverage',
      brief: 'Work out what coverage says, and what it cannot say.',
      difficulty: 2,
      xp: 100,
      passThreshold: 0.8,
      hints: ['Coverage counts code that ran, not answers that were checked.', 'An `if` has two branches, even without an `else`.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'The only test calls `discount(true)`. What are the line and branch coverage of `discount`?',
          code: 'function discount(isMember) {\n  let percent = 0;\n  if (isMember) percent = 10;\n  return percent;\n}',
          options: [
            { id: 'a', text: '100% of lines, 50% of branches' },
            { id: 'b', text: '100% of lines, 100% of branches', feedback: 'The false branch, for non-members, never ran. An `if` has two branches even without an `else`.' },
            { id: 'c', text: '50% of lines, 50% of branches', feedback: 'With `isMember` true, every line runs, including the one with the `if`.' },
          ],
          correct: ['a'],
          explanation: 'Every line runs when `isMember` is true. But the way through the `if` for false never ran, so only one of the two branches is covered.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'A function has 100% coverage. A user still finds a bug in it. How is that possible?',
          code: 'test("total works", () => {\n  total([1, 2, 3]);\n});',
          options: [
            { id: 'a', text: 'The test runs the code but never checks the answer, so a wrong answer still passes.' },
            { id: 'b', text: 'It is not possible. 100% coverage means no bugs.', feedback: 'Coverage only says the code ran. This test has no `expect`, so it can never fail.' },
            { id: 'c', text: 'The coverage tool must be broken.', feedback: 'The tool is right: the code did run. Running is not the same as checking.' },
          ],
          correct: ['a'],
          explanation: 'Coverage counts code that ran. Only an `expect` turns a wrong answer into a failing test.',
        },
        {
          id: 'q3', type: 'choice', style: 'concept',
          prompt: 'What does a coverage report reliably tell you?',
          options: [
            { id: 'a', text: 'Which code no test ever ran' },
            { id: 'b', text: 'Which code is free of bugs', feedback: 'Code can run in a test and still be wrong, if the test checks the wrong thing or nothing.' },
            { id: 'c', text: 'How many tests you still need to write', feedback: 'It points at untested code, but it cannot count the cases you need.' },
          ],
          correct: ['a'],
          explanation: 'Code that never ran was surely never tested. That is the one thing coverage proves.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'A mutation testing tool changes `total >= 50` into `total > 50`. All your tests still pass. What does that tell you?',
          options: [
            { id: 'a', text: 'No test checks a total of exactly 50. Add one.' },
            { id: 'b', text: 'The change does not matter, so the code is fine.', feedback: 'The change makes 50 pay for delivery. Your tests just did not notice.' },
            { id: 'c', text: 'The mutant was killed.', feedback: 'A mutant is killed when a test fails. Here every test passed, so it survived.' },
          ],
          correct: ['a'],
          explanation: 'A surviving mutant shows a bug your tests would miss. A test at exactly 50 would kill this one.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'Your manager says: "From now on, every file needs 100% coverage." What is the most likely result?',
          options: [
            { id: 'a', text: 'People write tests that run code without checking it, just to reach the number.' },
            { id: 'b', text: 'The code will have no more bugs.', feedback: 'Coverage cannot prove correctness. Chasing the number often adds empty tests.' },
            { id: 'c', text: 'Nothing changes.', feedback: 'A hard target changes what people do. That is exactly Goodhart\'s law.' },
          ],
          correct: ['a'],
          explanation: 'When a measure becomes a target, it stops being a good measure. Use coverage as a floor, and aim tests at risky code.',
        },
        {
          id: 'q6', type: 'choice', style: 'code-reading',
          prompt: 'How many branches does this line have for a coverage tool?',
          code: 'const fee = isMember ? 0 : 5;',
          options: [
            { id: 'a', text: 'Two: one for 0 and one for 5' },
            { id: 'b', text: 'One, because it is one line', feedback: 'Lines and branches are counted separately. A choice always has at least two ways.' },
            { id: 'c', text: 'None, because there is no `if`', feedback: '`? :` is a choice too, and coverage tools count both of its ways.' },
          ],
          correct: ['a'],
          explanation: 'The `? :` picks one of two values. A test with only members covers one branch.',
        },
      ],
    },
  ],
  masteryRequires: ['reach-branches', 'coverage-check'],
};

/* ================================================================== */
/* qa.logging                                                           */
/* ================================================================== */

const logging: Lesson = {
  estimatedMinutes: 45,
  objectives: [
    { id: 'o1', text: 'Explain what a log is, and why it matters for programs you cannot watch.' },
    { id: 'o2', text: 'Choose the right level for a log line: debug, info, warn or error.' },
    { id: 'o3', text: 'Spot log lines that lack context or leak a secret, and rewrite them.' },
    { id: 'o4', text: 'Write a function that formats structured log lines and filters them by level.' },
  ],
  newTerms: [
    { term: 'log', plain: 'A running diary a program writes about what it is doing, one line for each event. Each line usually has a time, a level and a message.', concept: 'logging' },
    { term: 'log level', plain: 'A label that says how important a log line is. The usual four are debug, info, warn and error.', concept: 'logging' },
    { term: 'structured log', plain: 'A log line written as named fields, such as orderId=42, instead of a free sentence. Tools can then search and count by field.', concept: 'structured-logs' },
    { term: 'JSON', plain: 'A common text format for data that looks like a JavaScript object, such as {"orderId":42}. Many logging tools write one JSON object per line.', concept: 'json' },
    { term: 'correlation id', plain: 'A made-up id that every log line of one action carries, such as one checkout. Search for it and you see that action\'s whole story.', concept: 'structured-logs' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A log is like a ship\'s logbook',
      intro: 'On a ship, the crew writes in the logbook all through the voyage: the time, what happened, the position. If something goes wrong, the logbook tells the story afterwards.',
      pairs: [
        { icon: '📖', everyday: 'The ship\'s logbook', idea: 'The program\'s [[log]]' },
        { icon: '🕐', everyday: 'Every entry starts with the time', idea: 'Every log line starts with the time' },
        { icon: '⚠️', everyday: '"Storm ahead" is marked more urgent than "calm sea"', idea: 'A [[log level]]: error is more urgent than info' },
        { icon: '🧭', everyday: 'Each entry notes the exact position and speed', idea: 'Each line carries the ids and values involved' },
        { icon: '🔍', everyday: 'Investigators read it after an accident', idea: 'You read the log after a bug, to see what happened' },
      ],
      limits: 'A crew writes whatever seems important at the time. A program only writes the lines you planned in advance. If you did not log something, that clue is gone.',
    },
    {
      kind: 'text',
      heading: 'Why programs keep a diary',
      body: 'When a bug happens on your own computer, you can print values and pause at a breakpoint. But most programs run where you cannot watch them: on other people\'s computers, or all night with nobody looking.\n\nSo programs keep a [[log]]: a running diary of what they did. Each line records one event. When something goes wrong, the log is the evidence left behind.\n\nYou already know the simplest log: `console.log`. Real programs add a little more to every line, and usually save the lines to a log file.',
    },
    {
      kind: 'text',
      heading: 'What one log line holds',
      body: 'A useful log line has four parts:\n\n- **the time** it happened, such as 2026-03-14 09:26:53;\n- **the level**: how important it is;\n- **the message**: what happened, in a few words;\n- **the details**: the ids and values involved, such as which order and how much.',
    },
    {
      kind: 'steps',
      heading: 'The four usual log levels',
      steps: [
        { title: 'debug', detail: 'Fine detail for finding a bug, such as "basket has 3 items". Usually switched off, because there is so much of it.' },
        { title: 'info', detail: 'Normal, expected events worth keeping, such as "order 42 paid".' },
        { title: 'warn', detail: 'Something odd that the program could still handle, such as "stock is low" or "slow answer, tried again".' },
        { title: 'error', detail: 'Something failed and a task did not get done, such as "payment for order 43 failed". Someone should look.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Levels let you filter',
      body: 'Each program has a **minimum level**. Lines below it are thrown away. Normally the minimum is info, so the many debug lines never appear.\n\nWhile you hunt a bug, you lower the minimum to debug for a while. Now the fine detail shows up. Many tools also have extra levels, such as trace below debug and fatal above error.',
    },
    {
      kind: 'code',
      heading: 'Giving each level a rank',
      language: 'js',
      code: 'const LEVELS = ["debug", "info", "warn", "error"];\n\nconsole.log(LEVELS.indexOf("debug"));   // 0: the first place in the list\nconsole.log(LEVELS.indexOf("error"));   // 3: the last place\nconsole.log(LEVELS.indexOf("info") < LEVELS.indexOf("warn"));   // true: 1 < 2\n\nconsole.log("info".toUpperCase());      // INFO',
      caption: 'A computer cannot know that an error matters more than a warning. So we put the levels in order. `indexOf` says at which position a value stands, and positions can be compared. `toUpperCase` turns a text into capital letters.',
    },
    {
      kind: 'trace',
      heading: 'A tiny logger with a minimum level',
      intro: 'The minimum level is info. Watch which lines make it out.',
      code: 'const LEVELS = ["debug", "info", "warn", "error"];\nconst minLevel = "info";\nfunction log(level, message) {\n  if (LEVELS.indexOf(level) < LEVELS.indexOf(minLevel)) return;\n  console.log(level.toUpperCase(), message);\n}\nlog("debug", "basket has 3 items");\nlog("info", "order 42 paid");\nlog("error", "order 43 failed: card declined");',
      steps: [
        { line: 1, say: 'The levels, from least to most important. Their position in the array is their rank: debug is 0, error is 3.' },
        { line: 2, say: 'Lines below info will be thrown away.' },
        { line: 7, say: 'A debug line arrives.' },
        { line: 4, say: 'debug has rank 0, and info has rank 1. 0 < 1, so the function returns early. Nothing is printed.' },
        { line: 8, say: 'An info line arrives. Rank 1 is not below 1, so it goes on.' },
        { line: 5, say: '`toUpperCase()` turns "info" into "INFO". The line is printed.', out: 'INFO order 42 paid' },
        { line: 9, say: 'An error line has rank 3, so it is printed too.' },
        { line: 5, say: 'error is the top level in this list, so it passes any minimum we could pick here.', out: 'ERROR order 43 failed: card declined' },
      ],
    },
    {
      kind: 'text',
      heading: 'Good lines answer questions',
      body: 'Imagine reading the log at 3 in the morning, with users waiting. Each line should answer: **what** happened, **to what**, and **why**.\n\n"Error!" answers none of these. "payment failed orderId=43 reason=card_declined" answers all three.\n\nUse the same words every time. If one line says `userId` and another says `user_id`, a search for one misses the other.',
    },
    {
      kind: 'code',
      heading: 'From useless to useful',
      language: 'text',
      code: 'Useless:     Error!\nUseless:     here 2\nFree text:   Payment for order 43 failed because the card was declined\nKey=value:   level=error msg="payment failed" orderId=43 reason=card_declined\nJSON:        {"level":"error","msg":"payment failed","orderId":43,"reason":"card_declined"}',
      caption: 'The last two are structured logs. A tool can find every line with orderId=43, or count failures by reason.',
    },
    {
      kind: 'text',
      heading: 'Structured logs and correlation ids',
      body: 'A [[structured log]] writes the details as named fields instead of a sentence. A common style is key=value. Another is [[JSON]], one object per line. Both let tools search, filter and count by field.\n\nA busy program does many things at once, so their lines get mixed together. A [[correlation id]] fixes that. Every line of one checkout carries the same id, such as `correlationId=c-81f2`. Search for it, and you see that checkout\'s whole story, in order.',
    },
    {
      kind: 'trace',
      heading: 'From an object to a structured line',
      intro: 'The details arrive as an object. The program writes each one as key=value.',
      code: 'const fields = { orderId: 42, totalCents: 1999 };\nlet line = "Order paid";\nfor (const key of Object.keys(fields)) {\n  line = line + " " + key + "=" + fields[key];\n}\nconsole.log(line);',
      steps: [
        { line: 1, say: 'Two details: which order, and how much.', vars: { fields: '{ orderId: 42, totalCents: 1999 }' } },
        { line: 2, say: 'The line starts with the message.', vars: { line: '"Order paid"' } },
        { line: 3, say: '`Object.keys(fields)` gives a list of the field names: ["orderId", "totalCents"]. The loop takes the first one.', vars: { line: '"Order paid"', key: '"orderId"' } },
        { line: 4, say: '`fields[key]` looks up the field whose name is in `key`. Here that is 42.', vars: { line: '"Order paid orderId=42"', key: '"orderId"' } },
        { line: 3, say: 'The second name.', vars: { line: '"Order paid orderId=42"', key: '"totalCents"' } },
        { line: 4, say: 'It is added in the same way.', vars: { line: '"Order paid orderId=42 totalCents=1999"', key: '"totalCents"' } },
        { line: 6, say: 'One line, and every detail has a name.', out: 'Order paid orderId=42 totalCents=1999' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Never log secrets or personal data',
      body: 'Logs are kept for a long time, copied to other tools and read by many people. Never write passwords, card numbers or secret keys into them.\n\nKeep personal data, such as email addresses, out too. Log an id instead: `userId=7`, not `email=ada@example.com`. If you must show a card, show only its last four digits.',
    },
    {
      kind: 'code',
      heading: 'A list of names to hide',
      language: 'js',
      code: 'const HIDDEN = ["password", "cardNumber"];\n\nconsole.log(HIDDEN.includes("password"));   // true: hide its value\nconsole.log(HIDDEN.includes("orderId"));    // false: fine to write',
      caption: '`includes` asks whether a value is in a list. A logger can ask this for every field before it writes the value. Then one forgetful line of code does not leak a password.',
    },
    {
      kind: 'summary',
      points: [
        'A log is a diary a program writes as it runs. It is your evidence when you cannot watch the program.',
        'Each line holds a time, a level, a message and the ids and values involved.',
        'Levels (debug, info, warn, error) let you filter. Normally only info and above are kept.',
        'Structured lines (key=value or JSON) and correlation ids let tools search and follow one action.',
        'Never log passwords, secrets or personal data. Log ids instead.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Writing lines like "Error!" or "here".', why: 'At 3 in the morning, nobody can tell what failed, for whom, or why.', fix: 'Say what happened, add the ids involved, and give the reason: msg="payment failed" orderId=43 reason=card_declined.' },
    { mistake: 'Logging a whole user object, password and all.', why: 'Logs are copied and kept for a long time. A secret in a log is a secret shared with everyone who can read it.', fix: 'Log only the fields you need, such as userId. Hide anything secret.' },
    { mistake: 'Logging every round of every loop at info level.', why: 'The important line drowns in millions of unimportant ones, and storing them all costs money.', fix: 'Log decisions and failures at info and above. Put fine detail at debug, which is normally off.' },
  ],
  realWorld: [
    'Teams search their logs with tools that can find every line with a given orderId across many machines in seconds.',
    'When users report a problem, support teams often ask for an error code or id, so developers can find the matching log lines.',
    'Many companies have rules about how long logs may be kept, because logs can hold personal data.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'first-log-line',
      title: 'Warm-Up: Your First Log Line',
      brief: 'Three small parts of a logger: write a line, decide whether to keep it, and hide a secret.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `return level.toUpperCase() + " " + message;`.',
        'Job 2: compare two positions: `return LEVELS.indexOf(level) >= LEVELS.indexOf("info");`.',
        'Job 3: `if (HIDDEN.includes(key)) return "[hidden]";`. Below it: `return value;`.',
      ],
      starterCode: 'const LEVELS = ["debug", "info", "warn", "error"];\nconst HIDDEN = ["password", "cardNumber"];\n\n// 1. makeLine("info", "order 42 paid") gives back: INFO order 42 paid\nfunction makeLine(level, message) {\n\n}\n\n// 2. Keep info and everything more important. Throw debug away.\n//    Give back true (keep) or false. Compare positions in LEVELS.\nfunction isKept(level) {\n\n}\n\n// 3. Give back "[hidden]" if the name key is in HIDDEN.\n//    Otherwise give back the value.\nfunction safeValue(key, value) {\n\n}\n\n// Try it:\nconsole.log(makeLine("info", "order 42 paid"));\nconsole.log(isKept("debug"), isKept("error"));\nconsole.log(safeValue("orderId", 42), safeValue("password", "hunter2"));\n',
      tests: [
        gives('t1', 'makeLine writes the level in capitals, then the message', ['makeLine("info", "order 42 paid")', 'INFO order 42 paid'], ['makeLine("warn", "stock is low")', 'WARN stock is low']),
        gives('t2', 'debug is thrown away; info, warn and error are kept', ['isKept("debug")', false], ['isKept("info")', true], ['isKept("warn")', true], ['isKept("error")', true]),
        gives('t3', 'Secret values are hidden', ['safeValue("password", "hunter2")', '[hidden]'], ['safeValue("cardNumber", "4242")', '[hidden]']),
        gives('t4', 'Other values stay as they are', ['safeValue("orderId", 42)', 42]),
      ],
      solution: 'const LEVELS = ["debug", "info", "warn", "error"];\nconst HIDDEN = ["password", "cardNumber"];\n\nfunction makeLine(level, message) {\n  return level.toUpperCase() + " " + message;\n}\n\nfunction isKept(level) {\n  return LEVELS.indexOf(level) >= LEVELS.indexOf("info");\n}\n\nfunction safeValue(key, value) {\n  if (HIDDEN.includes(key)) return "[hidden]";\n  return value;\n}\n\nconsole.log(makeLine("info", "order 42 paid"));\nconsole.log(isKept("debug"), isKept("error"));\nconsole.log(safeValue("orderId", 42), safeValue("password", "hunter2"));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'structured-logger',
      title: 'Build a Structured Logger',
      brief: 'Finish `log(level, message, fields)`. It must skip lines below the minimum level, write the fields as key=value, and hide secret fields.',
      difficulty: 3,
      xp: 150,
      hints: [
        'To filter: `if (LEVELS.indexOf(level) < LEVELS.indexOf(minLevel)) return null;`',
        'Loop over `Object.keys(fields)`. For each key, add " " + key + "=" + value to the line.',
        'Before adding a value, check `HIDDEN.includes(key)`. If it is true, use "[hidden]" instead of the value.',
      ],
      starterCode: 'const LEVELS = ["debug", "info", "warn", "error"];\nlet minLevel = "info";\nconst HIDDEN = ["password", "cardNumber"];\n\n// log("info", "Order paid", { orderId: 42 })\n// prints and gives back: level=info msg="Order paid" orderId=42\nfunction log(level, message, fields) {\n  // 1. If level ranks below minLevel, give back null and print nothing.\n  //    LEVELS.indexOf(level) gives the level\'s rank: debug 0 ... error 3.\n\n  let line = "level=" + level + \' msg="\' + message + \'"\';\n\n  // 2. Add " key=value" for every field, in order.\n  //    Object.keys(fields) gives an array of the field names.\n  // 3. If the key is in HIDDEN, write [hidden] instead of the value.\n\n  console.log(line);\n  return line;\n}\n\nlog("debug", "Basket checked", { items: 3 });\nlog("info", "Order paid", { orderId: 42, totalCents: 1999 });\nlog("info", "Signed in", { userId: 7, password: "hunter2" });\n',
      tests: [
        gives('t1', 'An info line has its fields as key=value', ['log("info", "Order paid", { orderId: 42, totalCents: 1999 })', 'level=info msg="Order paid" orderId=42 totalCents=1999']),
        gives('t2', 'A debug line is skipped and gives back null', ['log("debug", "Basket checked", { items: 3 })', null]),
        gives('t3', 'A warn line keeps its fields in order', ['log("warn", "Low stock", { productId: 7, left: 2 })', 'level=warn msg="Low stock" productId=7 left=2']),
        gives('t4', 'A password is written as [hidden]', ['log("info", "Signed in", { userId: 7, password: "hunter2" })', 'level=info msg="Signed in" userId=7 password=[hidden]']),
        gives('t5', 'A card number is written as [hidden]', ['log("error", "Payment failed", { orderId: 43, cardNumber: "4242424242424242" })', 'level=error msg="Payment failed" orderId=43 cardNumber=[hidden]']),
        beCheck('t6', 'With the minimum lowered to debug, debug lines appear', 'const before = minLevel; minLevel = "debug"; const got = log("debug", "Basket checked", { items: 3 }); minLevel = before; gave("With minLevel \\"debug\\", a debug line", got, "level=debug msg=\\"Basket checked\\" items=3");'),
      ],
      solution: 'const LEVELS = ["debug", "info", "warn", "error"];\nlet minLevel = "info";\nconst HIDDEN = ["password", "cardNumber"];\n\nfunction log(level, message, fields) {\n  if (LEVELS.indexOf(level) < LEVELS.indexOf(minLevel)) {\n    return null;\n  }\n\n  let line = "level=" + level + \' msg="\' + message + \'"\';\n\n  const keys = Object.keys(fields);\n  for (let i = 0; i < keys.length; i++) {\n    const key = keys[i];\n    const value = HIDDEN.includes(key) ? "[hidden]" : fields[key];\n    line = line + " " + key + "=" + value;\n  }\n\n  console.log(line);\n  return line;\n}\n\nlog("debug", "Basket checked", { items: 3 });\nlog("info", "Order paid", { orderId: 42, totalCents: 1999 });\nlog("info", "Signed in", { userId: 7, password: "hunter2" });\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'match',
      id: 'judge-log-lines',
      title: 'Judge the Log Lines',
      brief: 'Drop each log line onto what is right or wrong with it.',
      difficulty: 2,
      xp: 100,
      hints: [
        'Ask: could someone at 3 in the morning tell what happened, to what, and why?',
        'Ask: would you be happy for every reader of the log to see this value?',
        'error means a task failed. A normal event that users cause every day is not an error.',
      ],
      targets: [
        { id: 'good', label: 'Useful', detail: 'What, to what and why, with ids' },
        { id: 'vague', label: 'Missing context', detail: 'Nobody can tell what happened' },
        { id: 'secret', label: 'Leaks a secret', detail: 'Holds data that must not be logged' },
        { id: 'level', label: 'Wrong level', detail: 'Too loud or too quiet for what happened' },
      ],
      cards: [
        { id: 'c1', label: 'level=error msg="payment failed" orderId=43 reason=card_declined', targetId: 'good', wrongFeedback: 'It says what failed, for which order, and why, at the right level.' },
        { id: 'c2', label: 'level=info msg="order shipped" orderId=42 correlationId=c-81f2', targetId: 'good', wrongFeedback: 'A normal event at info, with the order id and a correlation id to follow it.' },
        { id: 'c3', label: 'level=error msg="Error!"', targetId: 'vague', wrongFeedback: 'Which error? For whom? Why? The line says nothing.' },
        { id: 'c4', label: 'level=info msg="here"', targetId: 'vague', wrongFeedback: '"here" only meant something to the person who wrote it, on that day.' },
        { id: 'c5', label: 'level=info msg="signed in" userId=7 password=hunter2', targetId: 'secret', wrongFeedback: 'A password must never be written into a log.' },
        { id: 'c6', label: 'level=info msg="card charged" orderId=42 cardNumber=4242424242424242', targetId: 'secret', wrongFeedback: 'A full card number must never be logged, at any level. At most, show the last four digits.' },
        { id: 'c7', label: 'level=error msg="user typed a wrong password" userId=7', targetId: 'level', wrongFeedback: 'Typing a wrong password is a normal event, not a failure of the program. info or warn fits better.' },
        { id: 'c8', label: 'level=debug msg="payment service down, 30 orders failed"', targetId: 'level', wrongFeedback: 'Thirty failed orders is an error. At debug, it would be thrown away.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'logging-check',
      title: 'Read the Diary',
      brief: 'Predict which lines are kept, and choose how to log real events.',
      difficulty: 2,
      xp: 100,
      passThreshold: 0.8,
      hints: ['Lines below the minimum level are thrown away.', 'A good line says what, to what and why, with no secrets.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'predict-output',
          prompt: 'The minimum level is warn. What does this print?',
          code: 'const LEVELS = ["debug", "info", "warn", "error"];\nconst minLevel = "warn";\nfunction log(level, message) {\n  if (LEVELS.indexOf(level) < LEVELS.indexOf(minLevel)) return;\n  console.log(level, message);\n}\nlog("info", "order 42 paid");\nlog("warn", "stock low for product 7");\nlog("error", "order 43 failed");',
          options: [
            { id: 'a', text: 'warn stock low for product 7, then error order 43 failed' },
            { id: 'b', text: 'All three lines', feedback: 'info ranks below warn, so the first line is thrown away.' },
            { id: 'c', text: 'Only error order 43 failed', feedback: 'warn is not below warn. The minimum level itself is kept.' },
          ],
          correct: ['a'],
          explanation: 'warn has rank 2. info (rank 1) is below it and is skipped. warn and error are kept.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'The disk is 90% full. The program still works fine for now. Which level fits?',
          options: [
            { id: 'a', text: 'warn' },
            { id: 'b', text: 'error', feedback: 'Nothing has failed yet. error is for a task that did not get done.' },
            { id: 'c', text: 'debug', feedback: 'debug is normally switched off, so nobody would see this early warning.' },
          ],
          correct: ['a'],
          explanation: 'warn is for something odd that the program can still handle, but someone should know about.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading',
          prompt: 'What is the most important thing missing from this line?',
          code: 'level=error msg="could not send email"',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: 'Which email it was, such as an emailId, and why it failed' },
            { id: 'b', text: 'Nothing: the message is clear', feedback: 'It is clear that something failed. But you cannot tell which email or why, so you cannot follow it up.' },
            { id: 'c', text: 'The full email text, so you can read it', feedback: 'The email may hold personal data. An id is enough to find it.' },
          ],
          correct: ['a'],
          explanation: 'A useful line answers what, to what and why: msg="could not send email" emailId=881 reason=address_rejected.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'Hundreds of checkouts run at the same moment, and their log lines are mixed together. How do you follow one of them?',
          options: [
            { id: 'a', text: 'Give every line of one checkout the same correlation id, then search for it.' },
            { id: 'b', text: 'Read the lines in time order and guess which belong together.', feedback: 'With hundreds at once, lines from different checkouts sit side by side. Guessing will mislead you.' },
            { id: 'c', text: 'Log less, so there are fewer lines.', feedback: 'Then the clues you need may be missing, and the lines are still mixed.' },
          ],
          correct: ['a'],
          explanation: 'A correlation id ties together every line of one action, however mixed the log is.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'A payment fails, and you want to log it. Which line is best?',
          options: [
            { id: 'a', text: 'level=error msg="payment failed" orderId=43 userId=7 cardLast4=4242' },
            { id: 'b', text: 'level=error msg="payment failed" email=ada@example.com cardNumber=4242424242424242', feedback: 'A full card number and an email address must not go into logs.' },
            { id: 'c', text: 'level=error msg="payment failed"', feedback: 'No ids: you cannot tell which order or which user.' },
          ],
          correct: ['a'],
          explanation: 'Ids let you find the order and user. The last four digits are enough to tell cards apart, without exposing them.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept',
          prompt: 'Why do teams prefer structured lines, such as key=value, over free sentences?',
          options: [
            { id: 'a', text: 'Tools can search, filter and count by field, such as every line with orderId=43.' },
            { id: 'b', text: 'They are shorter, so they cost nothing to store.', feedback: 'They are often a little longer. The gain is that tools can read them.' },
            { id: 'c', text: 'They are the only lines a program is allowed to write.', feedback: 'A program can write anything. Structured lines are a choice that pays off when searching.' },
          ],
          correct: ['a'],
          explanation: 'With named fields, a tool can answer questions such as "how many payments failed with card_declined today?"',
        },
      ],
    },
  ],
  masteryRequires: ['structured-logger', 'logging-check'],
};

/* ================================================================== */
/* qa.debugging-systematic                                              */
/* ================================================================== */

const BROKEN = '[ false, false, false, false, false, true, true, true ]';

const debuggingSystematic: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Put the steps of systematic debugging in order, from reproducing to proving the fix.' },
    { id: 'o2', text: 'Halve the search space by input, by code, by version and by time.' },
    { id: 'o3', text: 'Write a function that finds the first broken version with as few checks as possible.' },
    { id: 'o4', text: 'Tell a root cause from a symptom, using evidence from logs.' },
  ],
  newTerms: [
    { term: 'root cause', plain: 'The first thing that went wrong, which led to everything else. Fix it, and the bug cannot come back the same way.' },
    { term: 'symptom', plain: 'What you can see going wrong, such as a wrong total. It points towards the cause, but it is not the cause.' },
    { term: 'bisect', plain: 'To find a problem by cutting the search in half again and again: test the middle, keep the half that holds the problem, repeat.', concept: 'bisect' },
    { term: 'version history', plain: 'The list of every saved version of a program\'s code, in order. Teams use tools that keep it for them.' },
    { term: 'five whys', plain: 'A habit for finding a root cause: ask "why did that happen?" about each answer, about five times.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Debugging is like a doctor finding an illness',
      intro: 'A good doctor does not hand out pills for the first thing you mention. They follow a method, and they test each idea before they treat.',
      pairs: [
        { icon: '🤒', everyday: 'The patient says "I feel hot"', idea: 'The bug report: a [[symptom]]' },
        { icon: '🩺', everyday: '"Does it hurt when I press here?"', idea: 'Reproduce: make the bug happen on purpose' },
        { icon: '🧪', everyday: 'Blood tests and an X-ray', idea: 'Evidence: logs, prints and breakpoints' },
        { icon: '📋', everyday: 'A diagnosis that the next test can confirm', idea: 'A hypothesis you can prove right or wrong' },
        { icon: '💊', everyday: 'Treat the infection, not just the fever', idea: 'Fix the [[root cause]], not the symptom' },
      ],
      limits: 'A doctor cannot run a patient again from the start. You can run a program as often as you like, with any input and any version. That lets you cut the search in half again and again.',
    },
    {
      kind: 'text',
      heading: 'From a method to a system',
      body: 'You already know the basic method: reproduce, read the evidence, guess, test one change, fix the cause.\n\nThat works well for a bug in ten lines. Real bugs hide in thousands of lines, hundreds of versions and millions of log lines. This lesson adds the tools that keep the method fast at that size.',
    },
    {
      kind: 'steps',
      heading: 'The debugging loop',
      steps: [
        { title: '1. Reproduce reliably', detail: 'Find the smallest set of steps that shows the bug every time. Write them down. If it only happens sometimes, look for what differs on the bad runs.' },
        { title: '2. Observe', detail: 'Collect evidence before you change anything: error messages, log lines, printed values and breakpoints.' },
        { title: '3. Form one hypothesis', detail: 'Make a guess that a test could prove wrong: "orders with more than one of an item come out too low."' },
        { title: '4. Test one change', detail: 'Predict what you will see, then change or check one thing only. Was the prediction right?' },
        { title: '5. Confirm the root cause', detail: 'You know the cause when you can make the bug appear and disappear at will.' },
        { title: '6. Fix it and prove it', detail: 'Fix the cause. Add a test that fails without the fix, so the same bug cannot quietly return.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Halve the search space',
      body: 'When you have no idea where the bug is, do not search one place at a time. [[bisect|Bisect]]: test the middle, then keep only the half that holds the bug. Repeat.\n\nEach check cuts the suspects in half. 100 suspects need about 7 checks. 1,000 need about 10. Checking one by one could take 1,000.',
    },
    {
      kind: 'trace',
      heading: 'Finding the first broken version by halving',
      intro: 'Version 1 worked. Version 8 is broken. Which version broke it? Each entry of `broken` is what a check of that version would show.',
      code: 'const broken = [false, false, false, false, false, true, true, true];\nlet good = 0; // version 1 works\nlet bad = 7; // version 8 is broken\nwhile (bad - good > 1) {\n  const mid = Math.floor((good + bad) / 2);\n  console.log("check version", mid + 1, broken[mid] ? "bad" : "good");\n  if (broken[mid]) bad = mid;\n  else good = mid;\n}\nconsole.log("first bad version:", bad + 1);',
      steps: [
        { line: 1, say: 'Array positions start at 0, so position 0 is version 1. We pretend we do not know the answer yet.', vars: { broken: BROKEN } },
        { line: 3, say: 'The first broken version is somewhere after position 0 and up to position 7.', vars: { broken: BROKEN, good: '0', bad: '7' } },
        { line: 5, say: 'The middle of 0 and 7 is 3.5. `Math.floor` rounds down to 3, which is version 4.', vars: { broken: BROKEN, good: '0', bad: '7', mid: '3' } },
        { line: 6, say: 'Version 4 works.', vars: { broken: BROKEN, good: '0', bad: '7', mid: '3' }, out: 'check version 4 good' },
        { line: 8, say: 'So the break came later. Versions 1 to 4 are cleared in one check.', vars: { broken: BROKEN, good: '3', bad: '7', mid: '3' } },
        { line: 5, say: 'The middle of 3 and 7 is 5, which is version 6.', vars: { broken: BROKEN, good: '3', bad: '7', mid: '5' } },
        { line: 6, say: 'Version 6 is broken.', vars: { broken: BROKEN, good: '3', bad: '7', mid: '5' }, out: 'check version 6 bad' },
        { line: 7, say: 'The break is at version 6 or earlier.', vars: { broken: BROKEN, good: '3', bad: '5', mid: '5' } },
        { line: 6, say: 'Only version 5 is left between them. It works.', vars: { broken: BROKEN, good: '3', bad: '5', mid: '4' }, out: 'check version 5 good' },
        { line: 8, say: 'Now `good` is 4 and `bad` is 5. They sit side by side, so the loop ends.', vars: { broken: BROKEN, good: '4', bad: '5', mid: '4' } },
        { line: 10, say: 'Three checks instead of up to seven. The change made in version 6 holds the bug.', vars: { broken: BROKEN, good: '4', bad: '5' }, out: 'first bad version: 6' },
      ],
    },
    {
      kind: 'code',
      heading: 'A check that you hand over',
      language: 'js',
      code: '// Is this version broken? Here, v3 and v4 are.\nfunction isBroken(name) {\n  return name === "v3" || name === "v4";\n}\n\n// check is an input, and this input is a function\nfunction countBad(versions, check) {\n  let count = 0;\n  for (const name of versions) {\n    if (check(name)) count++;      // call the function we were given\n  }\n  return count;\n}\nconsole.log(countBad(["v1", "v2", "v3", "v4"], isBroken));   // 2\n\n// Getting the number out of a name:\nconsole.log("v73".slice(1));           // 73, still a text: all but the first character\nconsole.log(Number("v73".slice(1)) >= 50);   // true: now it is a number',
      caption: 'You can hand a function to another function, like any other value. Write its name without brackets. The lab does this: your search gets a function `isBad`, and calls it to check one version.',
    },
    {
      kind: 'steps',
      heading: 'Four things you can halve',
      steps: [
        { title: 'The input', detail: 'A 2,000-line file makes the program fail. Try the first half alone. Still failing? Halve again. Soon you have the three lines that matter.' },
        { title: 'The code', detail: 'Print a value halfway through. Already wrong there? The bug is in the first half. You can also switch off half the code, if the rest still runs.' },
        { title: 'The versions', detail: 'Teams keep a [[version history]]. If version 40 worked and version 80 is broken, check version 60. Version-control tools, which you meet later, can run this search for you.' },
        { title: 'The time', detail: 'In the logs, find the last line where everything was fine and the first line where it was not. The cause happened in between.' },
      ],
    },
    {
      kind: 'code',
      heading: 'Halving the code with one print',
      language: 'js',
      code: 'function totalText(prices) {\n  let sum = 0;\n  for (const price of prices) sum = sum + price;\n\n  console.log("halfway:", sum);     // the check in the middle\n\n  const withDelivery = sum - 5;     // delivery costs 5\n  return "Total: " + withDelivery;\n}\nconsole.log(totalText([10, 20]));   // we expect Total: 35',
      caption: 'It prints "halfway: 30" and then "Total: 25". 30 is right, so everything above the print is cleared. The bug is below it: the delivery is taken away instead of added.',
    },
    {
      kind: 'text',
      heading: 'Follow one action through the logs',
      body: 'Logs are your best evidence for bugs you cannot watch. Pick one failing action and search for its correlation id. Read its lines in order. Then do the same for an action that worked. **The difference between the two stories is your best clue.**\n\nFor bugs you can run yourself, add printed values or a breakpoint at the point you suspect.',
    },
    {
      kind: 'text',
      heading: 'Check your assumptions',
      body: 'When nothing makes sense, one of your "facts" is wrong. Check the boring ones first:\n\n- **Is the code I am reading the code that runs?** Maybe the file was not saved, or the computer runs an older version. Add a print you cannot miss and see if it appears.\n- **Is the input what I think?** Print it, exactly as it arrives, spaces and all.\n- **Did the test really fail for the reason I think?** Read the whole message.\n\nExplaining the code line by line to a rubber duck still works. Saying "and this line surely does..." often shows that it does not.',
    },
    {
      kind: 'text',
      heading: 'Root cause, not symptom',
      body: 'The [[five whys]] habit helps you dig past the symptom. Ask "why?" about each answer:\n\n1. Why was a customer charged twice? The checkout ran twice.\n2. Why did it run twice? The customer double-clicked "Pay".\n3. Why did a double-click send two payments? The button stayed active after the first click.\n4. Why does nothing stop a repeated payment? The code never checks for one.\n\nHiding the button only treats a symptom. The root cause is that a repeated payment is never spotted. Five is a rule of thumb: stop when the answer is something you can fix for good.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'A fix you cannot explain is not a fix',
      body: 'Sometimes a change makes the bug vanish, and you do not know why. Maybe the bug just did not happen that time. Before you call it fixed, make the bug appear and disappear at will: remove the fix, see it fail, put it back, see it pass.',
    },
    {
      kind: 'summary',
      points: [
        'Reproduce, observe, form one hypothesis, test one change, confirm the root cause, fix it, then add a test.',
        'Halve the search space: by input, by code, by version and by time. 1,000 suspects need only about 10 checks.',
        'Follow one action through the logs by its correlation id, and compare it with an action that worked.',
        'When nothing makes sense, check your assumptions. Is the code you read the code that runs?',
        'Ask "why?" until you reach the root cause. Fix that, not the symptom.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Starting to change code before you can reproduce the bug.', why: 'You cannot tell whether a change helped, because the bug did not show up either way.', fix: 'First find steps that show the bug every time. Write them down.' },
    { mistake: 'Reading code for hours, hoping to spot the bug.', why: 'In a big program, the bug may be anywhere. Reading everything takes too long.', fix: 'Halve the search: by input, by version or by printing a value halfway through.' },
    { mistake: 'Stopping at the first explanation that sounds right.', why: 'It may be a symptom, or just a coincidence. The real cause stays and strikes again.', fix: 'Confirm it: make the bug appear and disappear at will. Then ask "why?" once more.' },
  ],
  realWorld: [
    'Version-control tools have a command that walks through the version history by halving, and can even run a test at each step by itself.',
    'Many teams write a short report after a serious bug. It walks through the "whys" down to the root cause.',
    'Teams that build browsers use tools that shrink a failing page piece by piece, until only the lines that matter are left.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'one-halving',
      title: 'Warm-Up: One Halving',
      brief: 'Write the three small steps of a halving search. The next lab puts them into a loop.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: add the two, halve, round down: `return Math.floor((good + bad) / 2);`.',
        'Job 2: if the middle is broken, it is the new bad: `if (midIsBad) return [good, mid];`. Below it: `return [mid, bad];`.',
        'Job 3: they are neighbours when the difference is 1: `return bad - good === 1;`.',
      ],
      starterCode: '// good is a position that works. bad is a later position that is broken.\n\n// 1. Give back the position in the middle, rounded down.\n//    middle(0, 7) gives 3.\nfunction middle(good, bad) {\n\n}\n\n// 2. We checked the position mid. midIsBad is true or false.\n//    Give back the new pair as a list: [good, bad].\n//    Broken: mid is the new bad. It works: mid is the new good.\nfunction keepHalf(good, bad, mid, midIsBad) {\n\n}\n\n// 3. The search is over when good and bad are neighbours.\n//    Give back true or false.\nfunction isOver(good, bad) {\n\n}\n\n// Try it:\nconsole.log(middle(0, 7));\nconsole.log(keepHalf(0, 7, 3, false));\nconsole.log(isOver(4, 5), isOver(3, 7));\n',
      tests: [
        gives('t1', 'middle gives the middle position, rounded down', ['middle(0, 7)', 3], ['middle(3, 7)', 5], ['middle(0, 99)', 49]),
        gives('t2', 'If the middle works, the break is later', ['keepHalf(0, 7, 3, false)', [3, 7]]),
        gives('t3', 'If the middle is broken, the break is there or earlier', ['keepHalf(3, 7, 5, true)', [3, 5]]),
        gives('t4', 'The search is over when the two are neighbours', ['isOver(4, 5)', true], ['isOver(3, 5)', false], ['isOver(3, 7)', false]),
      ],
      solution: 'function middle(good, bad) {\n  return Math.floor((good + bad) / 2);\n}\n\nfunction keepHalf(good, bad, mid, midIsBad) {\n  if (midIsBad) return [good, mid];\n  return [mid, bad];\n}\n\nfunction isOver(good, bad) {\n  return bad - good === 1;\n}\n\nconsole.log(middle(0, 7));\nconsole.log(keepHalf(0, 7, 3, false));\nconsole.log(isOver(4, 5), isOver(3, 7));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'first-bad-version',
      title: 'Find the First Broken Version',
      brief: 'Write `firstBad(versions, isBad)`. It must return the first broken version, using as few `isBad` checks as possible: at most 7 for 100 versions.',
      difficulty: 4,
      xp: 180,
      hints: [
        'Keep two positions: `good` (known to work, starts at 0) and `bad` (known broken, starts at the last position).',
        'While `bad - good > 1`, check the middle: `Math.floor((good + bad) / 2)`. If it is bad, move `bad` there. Otherwise move `good` there.',
        'When the loop ends, `bad` is the first broken position. Return `versions[bad]`.',
      ],
      starterCode: '// versions: names in order, such as ["v1", "v2", ..., "v100"].\n// The first version works. The last one is broken.\n// Once a version is broken, every later version is broken too.\n// isBad(name) checks one version. Each check is slow, so use as few as you can.\n//\n// 1. Give back the name of the first broken version.\n// 2. Use at most 7 checks for 100 versions: halve the search each time.\nfunction firstBad(versions, isBad) {\n  // This works, but it checks one version at a time.\n  for (let i = 1; i < versions.length; i++) {\n    if (isBad(versions[i])) return versions[i];\n  }\n}\n\n// Try it: 100 versions, and version 73 brought the bug.\nconst names = [];\nfor (let i = 1; i <= 100; i++) names.push("v" + i);\nlet checks = 0;\nconst found = firstBad(names, (name) => {\n  checks++;\n  return Number(name.slice(1)) >= 73;\n});\nconsole.log("first bad:", found, "checks:", checks);\n',
      tests: [
        findsBad('t1', '8 versions, broken from v6 → "v6"', 8, 6),
        findsBad('t2', '100 versions, broken from v73 → "v73"', 100, 73),
        findsBad('t3', 'Only the very last version is broken', 100, 100),
        findsBad('t4', 'Broken right after the first version', 100, 2),
        findsBad('t5', 'At most 7 checks for 100 versions', 100, 73, 7),
        findsBad('t6', 'At most 10 checks for 1,000 versions', 1000, 418, 10),
      ],
      solution: '// versions: names in order. The first works, the last is broken.\nfunction firstBad(versions, isBad) {\n  let good = 0;                   // known to work\n  let bad = versions.length - 1;  // known to be broken\n  while (bad - good > 1) {\n    const mid = Math.floor((good + bad) / 2);\n    if (isBad(versions[mid])) {\n      bad = mid;    // the break is here or earlier\n    } else {\n      good = mid;   // the break is later\n    }\n  }\n  return versions[bad];\n}\n\nconst names = [];\nfor (let i = 1; i <= 100; i++) names.push("v" + i);\nlet checks = 0;\nconst found = firstBad(names, (name) => {\n  checks++;\n  return Number(name.slice(1)) >= 73;\n});\nconsole.log("first bad:", found, "checks:", checks);\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'debug',
      id: 'low-totals',
      title: 'The Totals That Came Out Low',
      brief: 'Some orders are charged too little. Compare the logs of a good checkout and a bad one, find the root cause, and fix `orderTotal`.',
      difficulty: 3,
      xp: 160,
      hints: [
        'Follow c-101 and c-102 through the logs. What does c-102 have that c-101 does not?',
        'Work out c-102 by hand: 3 pens at 200 and 1 pad at 500. Which number did the code use, and which did it skip?',
        'Each item should add `priceCents * qty` to the total.',
      ],
      ticket: {
        title: 'SHOP-418: Some orders are charged too little',
        reporter: 'The finance team',
        severity: 'high',
        body: 'Yesterday a few orders were paid at less than their real value. Most orders look fine. We cannot see a pattern. Please find out which orders are affected and why.',
      },
      evidence: [
        { label: 'Log lines for a good checkout (c-101)', content: '09:14:02 level=info msg="checkout started" correlationId=c-101 items=1\n09:14:02 level=info msg="item added" correlationId=c-101 sku=MUG priceCents=1200 qty=1\n09:14:02 level=info msg="total worked out" correlationId=c-101 totalCents=1200 expectedCents=1200' },
        { label: 'Log lines for a bad checkout (c-102)', content: '09:15:40 level=info msg="checkout started" correlationId=c-102 items=2\n09:15:40 level=info msg="item added" correlationId=c-102 sku=PEN priceCents=200 qty=3\n09:15:40 level=info msg="item added" correlationId=c-102 sku=PAD priceCents=500 qty=1\n09:15:40 level=warn msg="total looks low" correlationId=c-102 totalCents=700 expectedCents=1100' },
        { label: 'Counted from yesterday\'s logs', content: 'Orders where every qty=1: 412, all correct\nOrders with any qty above 1: 37, all too low' },
      ],
      buggyCode: '// items: an array of { sku, priceCents, qty }\nfunction orderTotal(items) {\n  let total = 0;\n  for (let i = 0; i < items.length; i++) {\n    total = total + items[i].priceCents;\n  }\n  return total;\n}\n',
      tests: [
        gives('t1', 'One mug at 1200 → 1200', ['orderTotal([{ sku: "MUG", priceCents: 1200, qty: 1 }])', 1200]),
        gives('t2', '3 pens at 200 and 1 pad at 500 → 1100', ['orderTotal([{ sku: "PEN", priceCents: 200, qty: 3 }, { sku: "PAD", priceCents: 500, qty: 1 }])', 1100]),
        gives('t3', '4 cups at 250 → 1000', ['orderTotal([{ sku: "CUP", priceCents: 250, qty: 4 }])', 1000]),
        gives('t4', 'An empty order → 0', ['orderTotal([])', 0]),
      ],
      rootCause: 'The total added each item\'s price once and ignored its quantity. For c-102 it added 200 + 500 = 700, but 3 pens cost 600, so the real total is 1100.\n\nThe logs showed the pattern. Every order with only single items was right, and every order with a quantity above 1 was low. That difference between a good story and a bad one led straight to the root cause.\n\nThe fix adds `priceCents * qty` for each item.',
      solution: '// items: an array of { sku, priceCents, qty }\nfunction orderTotal(items) {\n  let total = 0;\n  for (let i = 0; i < items.length; i++) {\n    total = total + items[i].priceCents * items[i].qty;\n  }\n  return total;\n}\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'order',
      id: 'debugging-loop',
      title: 'The Debugging Loop',
      brief: 'Users report that some search results are missing. Put the debugging steps in order.',
      difficulty: 2,
      xp: 100,
      hints: ['You cannot investigate what you cannot make happen.', 'Guess, then test the guess, then confirm, then fix.'],
      items: [
        { id: 'repro', label: 'Find a search that always shows the bug', detail: '"red shoes" misses one product, every time' },
        { id: 'observe', label: 'Collect evidence', detail: 'Read the log lines for that search' },
        { id: 'hypo', label: 'Form one hypothesis', detail: '"Products with a capital letter in their name are skipped"' },
        { id: 'test', label: 'Test one change', detail: 'Search for a product named in lower case and predict the result' },
        { id: 'confirm', label: 'Confirm the root cause', detail: 'Make the bug appear and disappear at will' },
        { id: 'fix', label: 'Fix the root cause' },
        { id: 'prove', label: 'Add a test that fails without the fix', detail: 'So the bug cannot quietly return' },
      ],
      orderingRules: [
        { before: 'repro', after: 'observe', reason: 'Fresh evidence comes from making the bug happen.' },
        { before: 'observe', after: 'hypo', reason: 'A good guess comes from the evidence, not before it.' },
        { before: 'hypo', after: 'test', reason: 'You test a hypothesis. Without one, a change is just a guess.' },
        { before: 'test', after: 'confirm', reason: 'One passing test is a hint. Making the bug come and go is proof.' },
        { before: 'confirm', after: 'fix', reason: 'Fix only what you have proved to be the cause.' },
        { before: 'fix', after: 'prove', reason: 'The test locks the fix in place, so it goes last.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'debugging-systematic-check',
      title: 'Debug Like a Scientist',
      brief: 'Halve searches, check assumptions and dig for root causes.',
      difficulty: 3,
      xp: 120,
      passThreshold: 0.8,
      hints: ['Each check halves the suspects.', 'A symptom is what you see. The root cause is why it happened.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'concept',
          prompt: 'Version 1 worked, and version 1,000 is broken. About how many checks does halving need to find the first broken version?',
          options: [
            { id: 'a', text: 'About 10' },
            { id: 'b', text: 'About 500', feedback: 'That is checking one by one, on average. Halving cuts the suspects in half with every check.' },
            { id: 'c', text: 'About 100', feedback: 'Each check halves the suspects: 1,000, 500, 250 and so on. That reaches one in about 10 steps.' },
          ],
          correct: ['a'],
          explanation: 'Halving 1,000 about 10 times leaves one version, because 2 multiplied by itself 10 times is 1,024.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'You add `console.log("HERE")` at the top of the function you are fixing. You run the program, and "HERE" never appears. What should you suspect first?',
          options: [
            { id: 'a', text: 'The code that runs is not the code you are reading: an unsaved file, another copy or an older version.' },
            { id: 'b', text: 'console.log is broken.', feedback: 'That is very unlikely. Check the boring assumptions first.' },
            { id: 'c', text: 'The bug is inside console.log.', feedback: 'The print never ran at all. Ask why this code is not the code that runs.' },
          ],
          correct: ['a'],
          explanation: 'If a print you cannot miss does not appear, your code is not running. Find out what is running instead.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'A 2,000-line input file makes the program fail. What is the fastest way to find the lines that matter?',
          options: [
            { id: 'a', text: 'Try half of the file. Keep whichever half still fails, and halve again.' },
            { id: 'b', text: 'Read all 2,000 lines carefully.', feedback: 'That is slow, and the problem may not look strange to the eye.' },
            { id: 'c', text: 'Try each line on its own, one by one.', feedback: 'That could take 2,000 runs. The problem might also need two lines together.' },
          ],
          correct: ['a'],
          explanation: 'Halving the input shrinks it fast. After about 11 rounds, only the lines that cause the failure remain.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept',
          prompt: 'Which hypothesis is the most useful?',
          options: [
            { id: 'a', text: '"Orders with more than one of an item come out too low."' },
            { id: 'b', text: '"Something is wrong with the totals."', feedback: 'True, but no single test can prove it wrong or point you anywhere.' },
            { id: 'c', text: '"The computer is acting strangely today."', feedback: 'Not testable, and it points nowhere.' },
          ],
          correct: ['a'],
          explanation: 'A good hypothesis makes a prediction you can check: try an order with qty 3 and see if it is low.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'The app crashed because a list was empty. A teammate adds `if (list.length === 0) return;` and closes the ticket. What question should come next?',
          options: [
            { id: 'a', text: '"Why was the list empty when it should have had items?"' },
            { id: 'b', text: 'None: the crash is gone.', feedback: 'The crash was a symptom. Something emptied the list, and that is still happening.' },
            { id: 'c', text: '"Can we hide the error message instead?"', feedback: 'Hiding the message hides the symptom even more. The cause remains.' },
          ],
          correct: ['a'],
          explanation: 'Ask "why?" once more. The guard stops the crash, but the root cause is whatever emptied the list.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'You changed a line and the bug seems gone. What proves this line was the cause?',
          options: [
            { id: 'a', text: 'Undo the change and see the bug return, then redo it and see it go.' },
            { id: 'b', text: 'Running it once more and seeing no bug.', feedback: 'The bug may simply not have happened that time. That proves little.' },
            { id: 'c', text: 'The code looks right now.', feedback: 'Looking right is a guess. Proof comes from making the bug come and go.' },
          ],
          correct: ['a'],
          explanation: 'When you can switch the bug on and off with one change, you have found its cause.',
        },
      ],
    },
  ],
  masteryRequires: ['first-bad-version', 'debugging-systematic-check'],
};

/* ================================================================== */
/* qa.monitoring                                                        */
/* ================================================================== */

const monitoring: Lesson = {
  estimatedMinutes: 55,
  objectives: [
    { id: 'o1', text: 'Explain what metrics, dashboards and alerts each do for a running system.' },
    { id: 'o2', text: 'Work out p50 and p95 from a list of times, and explain why they beat the average.' },
    { id: 'o3', text: 'Read an SLO, work out its error budget and decide whether it was met.' },
    { id: 'o4', text: 'Tell a good alert from a noisy one.' },
  ],
  newTerms: [
    { term: 'server', plain: 'A computer program that waits for messages from other programs, such as browsers, and answers them. A website runs on servers.', concept: 'client-server' },
    { term: 'request', plain: 'One message asking a server to do something, such as "show me this page". The server sends back an answer.', concept: 'request-response' },
    { term: 'metric', plain: 'A number a system records again and again over time, such as "requests per second" or "errors per minute".', concept: 'metrics' },
    { term: 'latency', plain: 'How long something takes, from asking to getting the answer. It is usually measured in milliseconds (ms).' },
    { term: 'percentile', plain: 'The value that a given share of the measurements are at or below. p95 = 300 ms means 95% of requests took 300 ms or less.', concept: 'metrics' },
    { term: 'SLO', plain: 'Service level objective: a target the team sets for how reliable the system must be, such as "99.9% of requests succeed within 300 ms over 30 days".', concept: 'metrics' },
    { term: 'error budget', plain: 'How much failure the SLO still allows. With a 99.9% target, 0.1% of requests may fail or be slow.' },
    { term: 'on-call', plain: 'Taking turns being the person who answers urgent alerts, even at night, for a week at a time.', concept: 'postmortem' },
    { term: 'postmortem', plain: 'A written review after an incident: what happened, why, and what will change so it does not happen again.', concept: 'postmortem' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Monitoring is like a car\'s dashboard',
      intro: 'While you drive, you do not open the bonnet every few minutes. You glance at the dashboard. A warning light comes on only when you need to act.',
      pairs: [
        { icon: '🚗', everyday: 'The car, driving along', idea: 'The running system, answering users' },
        { icon: '⏲️', everyday: 'The speed and fuel gauges', idea: '[[metric|Metrics]]: numbers recorded over time' },
        { icon: '📟', everyday: 'The dashboard with all the gauges', idea: 'A monitoring dashboard: graphs of the metrics' },
        { icon: '🚨', everyday: 'A warning light that comes on', idea: 'An alert: tells a person to act now' },
        { icon: '🔧', everyday: 'The garage reads the car\'s error memory', idea: 'Logs: the detail you read once you know something is wrong' },
      ],
      limits: 'A car has a few gauges chosen by the maker. You choose your own metrics and alerts. Choose badly, and the lights flash all day or never come on at all.',
    },
    {
      kind: 'text',
      heading: 'Watching a system while it runs',
      body: 'Tests check code before users see it. Monitoring watches the system **while** users use it.\n\nPicture a website. It runs on [[server|servers]], and every click sends a [[request]]. Thousands of requests arrive each minute. Nobody can read every log line. So the system also records a few [[metric|metrics]]: numbers that it measures again and again, such as "errors per minute".\n\nMetrics are cheap to keep and easy to draw as graphs. They tell you **that** something is wrong. Logs then tell you **what**.',
    },
    {
      kind: 'steps',
      heading: 'What to measure: the RED and USE methods',
      steps: [
        { title: 'RED, for anything that answers requests', detail: '**R**ate: requests per second. **E**rrors: how many fail. **D**uration: how long they take, its [[latency]].' },
        { title: 'USE, for machines and their parts', detail: '**U**tilisation: how busy, such as 70% of the processor. **S**aturation: how much work is waiting its turn. **E**rrors: failures of the part, such as a broken disk.' },
        { title: 'Logs and traces', detail: 'Logs hold the detail of single events. A trace follows one request through every part of the system, with the time spent in each.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Why averages lie',
      body: 'Say nine requests take about 100 ms and one takes 2,400 ms. The average is about 340 ms. It describes nobody: nine users were fast, and one waited ages.\n\nSo teams use [[percentile|percentiles]]. Sort all the times from fast to slow:\n\n- **p50** (the median): half the requests were this fast or faster.\n- **p95**: 95% were this fast or faster. 1 in 20 was slower.\n- **p99**: 99% were this fast or faster. 1 in 100 was slower.\n\np95 and p99 show the slow experiences that the average hides. A user who loads 20 pages will likely meet your p95 at least once.',
    },
    {
      kind: 'code',
      heading: 'Sorting numbers, and rounding up',
      language: 'js',
      code: 'const ms = [100, 40, 7];\n\n// sort() alone compares numbers as if they were text: "1" comes before "4"\nconsole.log(ms.slice().sort());                  // 100, 40, 7\n\n// with this small function, it compares them as numbers\nconsole.log(ms.slice().sort((a, b) => a - b));   // 7, 40, 100\n\nconsole.log(ms);                                 // 100, 40, 7: unchanged\nconsole.log(Math.ceil(9.5), Math.ceil(9));       // 10 9: rounds up',
      caption: 'The function gets two numbers at a time. If `a - b` is below zero, a comes first. `sort` changes the list that you call it on. So we call it on a copy, which `slice()` makes. `Math.ceil` rounds up to a whole number.',
    },
    {
      kind: 'trace',
      heading: 'The average against the percentiles',
      intro: 'Ten request times, in milliseconds. One is slow. Watch what each number says.',
      code: 'const ms = [120, 95, 110, 105, 2400, 100, 115, 98, 102, 130];\nlet sum = 0;\nfor (let i = 0; i < ms.length; i++) sum = sum + ms[i];\nconsole.log("average:", sum / ms.length);\nconst sorted = ms.slice().sort((a, b) => a - b); // a sorted copy, smallest first\nfunction percentile(p) {\n  const rank = Math.ceil((p / 100) * sorted.length); // "nearest rank"\n  return sorted[rank - 1];\n}\nconsole.log("p50:", percentile(50));\nconsole.log("p95:", percentile(95));',
      steps: [
        { line: 1, say: 'Ten times. Nine are close to 100 ms. One request took 2,400 ms.' },
        { line: 3, say: 'Add them all up: 3,375.' },
        { line: 4, say: '3,375 / 10 = 337.5. No single request took anything like 337.5 ms. The average describes nobody.', out: 'average: 337.5' },
        { line: 5, say: '`slice()` makes a copy and `sort((a, b) => a - b)` puts numbers smallest first: 95, 98, 100, 102, 105, 110, 115, 120, 130, 2400.' },
        { line: 10, say: 'For p50, the rank is 50% of 10 = 5. The 5th time is 105 ms: a typical request.' },
        { line: 8, say: 'Position 5 in human counting is index 4 in the array, hence `rank - 1`.', out: 'p50: 105' },
        { line: 11, say: 'For p95, the rank is 95% of 10 = 9.5, rounded up to 10. The 10th time is the slow one.' },
        { line: 8, say: 'p95 shows the 2,400 ms that some users really wait for.', out: 'p95: 2400' },
      ],
    },
    {
      kind: 'text',
      heading: 'There are several ways to work out a percentile',
      body: 'The trace uses the simplest one, called "nearest rank". Monitoring tools often estimate percentiles from many measurements in a smarter way, so their numbers can differ slightly. The meaning stays the same.',
    },
    {
      kind: 'text',
      heading: 'SLOs: how good is good enough?',
      body: 'No system works 100% of the time. So the team picks a target, called an [[SLO]]. A typical one reads:\n\n**"99.9% of requests succeed within 300 ms, measured over 30 days."**\n\nThe measured number behind it, "the share of requests that succeed within 300 ms", is called an SLI (service level indicator). A target written into a contract with customers is an SLA (service level agreement). An SLA is usually looser than the SLO, so the team has a safety margin.',
    },
    {
      kind: 'text',
      heading: 'The error budget',
      body: 'A 99.9% target leaves 0.1% that may go wrong. That is the [[error budget]].\n\n- Out of 1,000,000 requests in a month, 1,000 may fail or be slow.\n- Measured in time, 0.1% of 30 days is about 43 minutes.\n\nWhile budget is left, the team can release new features quickly. When it runs out, many teams slow down and spend time on reliability first.',
    },
    {
      kind: 'code',
      heading: 'How much budget is left?',
      language: 'js',
      code: 'const requests = 1000000;                  // in the last 30 days\nconst allowed = (requests * 0.1) / 100;    // 0.1% of them\nconsole.log(allowed);                      // 1000\n\nconst failed = 650;                        // went wrong so far\nconsole.log(allowed - failed);             // 350 left',
      caption: 'The team may still lose 350 requests in these 30 days. Below zero, the SLO is missed.',
    },
    {
      kind: 'text',
      heading: 'Alerts that people trust',
      body: 'An alert tells a person to act. Too many alerts, and people learn to ignore them. Good alerts are:\n\n- **About what users feel**: "the error rate is above 2%", not "the processor is at 80%". A busy processor is fine if users are happy.\n- **Actionable**: the person who gets it can do something about it, ideally with written steps.\n- **Rare**: if it fires every day and nothing is wrong, fix or delete it.\n\nUrgent alerts **page** the person [[on-call]], waking them if needed. Less urgent ones open a **ticket** for working hours.',
    },
    {
      kind: 'pipeline',
      heading: 'One bad evening, step by step',
      intro: 'Follow a problem from the first number to the lasting repair.',
      stages: [
        { name: 'The metric moves', detail: 'At 20:00, a new version goes out. Checkouts begin to fail.', view: '19:59  error rate 0.1%\n20:03  error rate 6.0%' },
        { name: 'The alert waits a moment', detail: 'One bad minute can be chance. The rule says: above 2% for 5 minutes.', view: 'rule: above 2% for 5 minutes\n20:03  waiting...' },
        { name: 'A person is called', detail: 'The five minutes are over. The alert wakes Ada, who is on-call.', view: '20:08  ALERT: 6% of checkouts fail' },
        { name: 'The dashboard says where', detail: 'Ada looks at the graphs. Only the checkout is affected, and it began at 20:00.', view: 'sign-in   ok\nsearch    ok\ncheckout  6% errors, since 20:00' },
        { name: 'The logs say what', detail: 'She reads the log lines of the checkout from 20:00 on. All of them name the same reason.', view: 'level=error msg="payment failed"\nreason=missing_currency' },
        { name: 'First stop the harm', detail: 'She puts the old version back. The real repair can wait until morning.', view: '20:20  old version is back\n20:22  error rate 0.1%' },
        { name: 'Then learn from it', detail: 'The next day, the team writes down what happened, and what will change.', view: 'change: a test for orders\nwithout a currency' },
      ],
    },
    {
      kind: 'text',
      heading: 'After an incident: the postmortem',
      body: 'After a serious outage, the team writes a [[postmortem]]. It gives a timeline, the root cause, what helped and what will change.\n\nGood postmortems are **blameless**. They ask "how did our system let this happen?", not "who messed up?". People who fear blame hide mistakes. People who feel safe report them early.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Do not watch the average',
      body: 'An average can look fine while 1 user in 20 waits several seconds. Watch p95 or p99 latency, and set your SLOs and alerts on them.',
    },
    {
      kind: 'summary',
      points: [
        'Monitoring watches a running system with metrics, logs and traces. Dashboards show them, and alerts call a person when needed.',
        'RED (rate, errors, duration) suits anything that answers requests. USE (utilisation, saturation, errors) suits machines.',
        'Percentiles such as p95 and p99 show slow experiences that the average hides.',
        'An SLO sets a target, such as 99.9% within 300 ms over 30 days. The 0.1% left over is the error budget.',
        'Alert on what users feel, make every alert actionable, and keep them rare. Review incidents without blame.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Watching only the average latency.', why: 'A few very slow requests hardly move the average, but those users have a bad time.', fix: 'Watch p95 and p99 latency as well as p50.' },
    { mistake: 'Alerting on every possible cause, such as a busy processor.', why: 'Alerts fire all the time while users are fine, so people start ignoring them, including the real ones.', fix: 'Alert on symptoms users feel, such as error rate and latency. Show causes on dashboards.' },
    { mistake: 'Aiming for 100% reliability.', why: 'It is impossible, and chasing it stops every change. Users rarely notice the difference between 99.99% and 100%.', fix: 'Agree on an SLO, and use the error budget to balance new features against reliability.' },
  ],
  realWorld: [
    'Tools such as Prometheus record metrics, and tools such as Grafana draw them on dashboards.',
    'Many public status pages report "uptime" over the last 90 days, such as 99.95%.',
    'Large companies publish blameless postmortems after big outages, so others can learn from them too.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'three-gauges',
      title: 'Warm-Up: Three Small Gauges',
      brief: 'Work out an error rate and an error budget, then decide when to wake somebody up.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: the part that failed, out of all, times 100: `return (errors / requests) * 100;`.',
        'Job 2: `const allowed = (requests * 0.1) / 100;`, then `return allowed - failed;`.',
        'Job 3: both must be true: `return rate > 2 && minutes >= 5;`.',
      ],
      starterCode: '// 1. How many percent of the requests failed?\n//    errorRate(5, 100) gives 5. requests is never 0 here.\nfunction errorRate(errors, requests) {\n\n}\n\n// 2. The target is 99.9%, so 0.1% of the requests may fail.\n//    How many more may fail? budgetLeft(1000000, 650) gives 350.\nfunction budgetLeft(requests, failed) {\n\n}\n\n// 3. Wake somebody up if the rate is above 2,\n//    and it has been like that for at least 5 minutes.\nfunction shouldWake(rate, minutes) {\n\n}\n\n// Try it:\nconsole.log(errorRate(5, 100));\nconsole.log(budgetLeft(1000000, 650));\nconsole.log(shouldWake(6, 1), shouldWake(6, 5));\n',
      tests: [
        gives('t1', 'errorRate gives the share of failed requests in percent', ['errorRate(5, 100)', 5], ['errorRate(1, 4)', 25], ['errorRate(0, 50)', 0]),
        gives('t2', 'budgetLeft says how many more may fail', ['budgetLeft(1000000, 650)', 350], ['budgetLeft(2000000, 2000)', 0]),
        gives('t3', 'A high rate for 5 minutes wakes somebody up', ['shouldWake(6, 5)', true], ['shouldWake(3, 12)', true]),
        gives('t4', 'One bad minute does not, and neither does a low rate', ['shouldWake(6, 1)', false], ['shouldWake(2, 30)', false]),
      ],
      solution: 'function errorRate(errors, requests) {\n  return (errors / requests) * 100;\n}\n\nfunction budgetLeft(requests, failed) {\n  const allowed = (requests * 0.1) / 100;\n  return allowed - failed;\n}\n\nfunction shouldWake(rate, minutes) {\n  return rate > 2 && minutes >= 5;\n}\n\nconsole.log(errorRate(5, 100));\nconsole.log(budgetLeft(1000000, 650));\nconsole.log(shouldWake(6, 1), shouldWake(6, 5));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'p95-slo',
      title: 'Did We Meet the SLO?',
      brief: 'Fix `percentile(values, p)` so it sorts numbers properly and leaves the input alone. Then write `meetsSlo(latencies, limitMs, targetPercent)`.',
      difficulty: 3,
      xp: 160,
      hints: [
        '`sort()` with no compare function sorts as text, so 100 comes before 40. Use `sort((a, b) => a - b)`.',
        '`sort` changes the array it is called on. Sort a copy: `values.slice().sort((a, b) => a - b)`.',
        'For meetsSlo, count the latencies that are `<= limitMs`. Then compare `good / latencies.length * 100` with `targetPercent`.',
      ],
      starterCode: '// percentile([5, 40, 100, 7], 50) should give 7.\n// It uses the "nearest rank" method from the lesson.\nfunction percentile(values, p) {\n  // 1. This sort compares the numbers as text, so 100 comes before 40.\n  //    Give sort a compare function: (a, b) => a - b\n  // 2. sort also changes the caller\'s array. Sort a copy instead.\n  //    values.slice() makes a copy.\n  const sorted = values.sort();\n  const rank = Math.ceil((p / 100) * sorted.length);\n  return sorted[rank - 1];\n}\n\n// 3. meetsSlo([100, 200, 250, 280, 900], 300, 80) should give true:\n//    4 of the 5 requests (80%) took 300 ms or less.\n//    Give back true when at least targetPercent of the latencies are <= limitMs.\nfunction meetsSlo(latencies, limitMs, targetPercent) {\n  // your code here\n}\n\nconst times = [5, 40, 100, 7];\nconsole.log("p50:", percentile(times, 50));\nconsole.log("times after:", times);\nconsole.log("SLO met:", meetsSlo([100, 200, 250, 280, 900], 300, 80));\n',
      tests: [
        gives('t1', 'p50 of [5, 40, 100, 7] is 7, sorted as numbers', ['percentile([5, 40, 100, 7], 50)', 7]),
        beCheck('t2', 'p95 of the numbers 1 to 100 is 95', 'const list = []; for (let i = 100; i >= 1; i--) list.push(i); gave("For the numbers 1 to 100, the p95", percentile(list, 95), 95);'),
        beCheck('t3', 'percentile does not change the array it is given', 'const list = [30, 10, 20]; percentile(list, 50); must(alike(list, [30, 10, 20]), "The list was [30,10,20]. After the call it is " + show(list) + ".");'),
        gives('t4', '4 of 5 within 300 ms meets an 80% target', ['meetsSlo([100, 200, 250, 280, 900], 300, 80)', true]),
        gives('t5', '4 of 5 within 300 ms misses a 90% target', ['meetsSlo([100, 200, 250, 280, 900], 300, 90)', false]),
        beCheck('t6', '999 fast out of 1,000 meets 99.9%, but 998 does not', 'const a = []; for (let i = 0; i < 1000; i++) a.push(i < 999 ? 120 : 5000); const b = a.slice(); b[0] = 5000; gave("With 999 of 1,000 fast and a target of 99.9, meetsSlo", meetsSlo(a, 300, 99.9), true); gave("With 998 of 1,000 fast and a target of 99.9, meetsSlo", meetsSlo(b, 300, 99.9), false);'),
      ],
      solution: 'function percentile(values, p) {\n  const sorted = values.slice().sort((a, b) => a - b);\n  const rank = Math.ceil((p / 100) * sorted.length);\n  return sorted[rank - 1];\n}\n\nfunction meetsSlo(latencies, limitMs, targetPercent) {\n  let good = 0;\n  for (let i = 0; i < latencies.length; i++) {\n    if (latencies[i] <= limitMs) good++;\n  }\n  return (good / latencies.length) * 100 >= targetPercent;\n}\n\nconst times = [5, 40, 100, 7];\nconsole.log("p50:", percentile(times, 50));\nconsole.log("times after:", times);\nconsole.log("SLO met:", meetsSlo([100, 200, 250, 280, 900], 300, 80));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'monitoring-check',
      title: 'Read the Dashboard',
      brief: 'Read percentiles, work out error budgets and judge alerts.',
      difficulty: 3,
      xp: 120,
      passThreshold: 0.8,
      hints: ['p95 means 95% were this fast or faster.', 'The error budget is 100% minus the SLO target.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'concept',
          prompt: 'A dashboard shows "p95 latency: 800 ms". What does that mean?',
          options: [
            { id: 'a', text: '95% of requests took 800 ms or less. 1 in 20 took longer.' },
            { id: 'b', text: 'The average request took 800 ms.', feedback: 'That would be the average. p95 is about the slowest 5%.' },
            { id: 'c', text: '95% of requests took longer than 800 ms.', feedback: 'It is the other way round: 95% were at or below 800 ms.' },
          ],
          correct: ['a'],
          explanation: 'p95 is the time that 95% of requests stayed within. The slowest 5% took longer.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'The average latency is 150 ms, but p99 is 6,000 ms. What is going on?',
          options: [
            { id: 'a', text: 'Most requests are fast, but about 1 in 100 takes around 6 seconds or more.' },
            { id: 'b', text: 'Every request takes about 150 ms, so all is well.', feedback: 'The average hides the slow ones. p99 shows that 1% wait 6 seconds or more.' },
            { id: 'c', text: 'The numbers must be wrong: p99 cannot be so far from the average.', feedback: 'It can. A few very slow requests barely move the average.' },
          ],
          correct: ['a'],
          explanation: 'Averages hide slow outliers. That is why teams watch p95 and p99.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'The SLO is "99.9% of requests succeed". This month there were 2,000,000 requests. How many may fail before the error budget is used up?',
          options: [
            { id: 'a', text: '2,000' },
            { id: 'b', text: '200', feedback: '0.1% of 2,000,000 is 2,000. 200 would be 0.01%.' },
            { id: 'c', text: '20,000', feedback: 'That would be 1%, which is a 99% target.' },
          ],
          correct: ['a'],
          explanation: '100% - 99.9% = 0.1%. And 0.1% of 2,000,000 is 2,000.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'Select ALL the alerts that are worth waking someone up for.',
          options: [
            { id: 'a', text: 'More than 5% of checkouts have failed for 10 minutes' },
            { id: 'b', text: 'p99 latency of the sign-in page is over 5 seconds for 15 minutes' },
            { id: 'c', text: 'The processor was at 85% for one minute, while users saw no problem', feedback: 'Users felt nothing, and it passed by itself. Show it on a dashboard instead.' },
            { id: 'd', text: 'One request out of a million failed', feedback: 'That is well within any normal error budget. Nobody needs to act.' },
          ],
          correct: ['a', 'b'],
          explanation: 'Wake people only for problems users feel right now, that someone can act on.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'An alert fires every night at 2:00, and every time the on-call person finds nothing wrong. What should the team do?',
          options: [
            { id: 'a', text: 'Fix or remove the alert, because noisy alerts teach people to ignore all alerts.' },
            { id: 'b', text: 'Keep it: more alerts are always safer.', feedback: 'When most alerts are false, people stop trusting them, and real problems get missed.' },
            { id: 'c', text: 'Ask the on-call person to look more carefully each night.', feedback: 'The alert is the problem. It is not actionable.' },
          ],
          correct: ['a'],
          explanation: 'Every alert should be actionable. One that never needs action does harm by wearing people down.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept',
          prompt: 'Why are postmortems written without blame?',
          options: [
            { id: 'a', text: 'People who fear blame hide mistakes. Looking at how the system allowed the mistake finds fixes that last.' },
            { id: 'b', text: 'Because nobody ever makes mistakes.', feedback: 'People do make mistakes. A blameless review asks why the system let a mistake cause harm.' },
            { id: 'c', text: 'To keep postmortems short.', feedback: 'The aim is honesty, not length. People share more when they feel safe.' },
          ],
          correct: ['a'],
          explanation: 'Blame makes people hide what happened. Blameless reviews get the full story, and fix the system.',
        },
      ],
    },
  ],
  masteryRequires: ['p95-slo', 'monitoring-check'],
};

/* ================================================================== */
/* qa.error-reporting                                                   */
/* ================================================================== */

const ERROR_EVENTS = `const events = [
  { type: "TypeError", message: "Cannot read properties of undefined (reading 'price')", stack: ["at cartTotal (cart.js:12:18)", "at checkout (checkout.js:40:5)"], userId: 7 },
  { type: "TypeError", message: "Cannot read properties of undefined (reading 'price')", stack: ["at cartTotal (cart.js:12:18)", "at checkout (checkout.js:40:5)"], userId: 8 },
  { type: "Error", message: "Order 41 not found", stack: ["at loadOrder (orders.js:30:11)", "at showOrder (page.js:8:3)"], userId: 9 },
  { type: "TypeError", message: "Cannot read properties of undefined (reading 'price')", stack: ["at cartTotal (cart.js:12:18)", "at checkout (checkout.js:40:5)"], userId: 7 },
  { type: "Error", message: "Order 52 not found", stack: ["at loadOrder (orders.js:30:11)", "at showOrder (page.js:8:3)"], userId: 10 },
  { type: "RangeError", message: "Invalid array length", stack: ["at makeList (list.js:4:9)"], userId: 7 },
];
`;

const errorReporting: Lesson = {
  estimatedMinutes: 55,
  objectives: [
    { id: 'o1', text: 'Explain how errors that nobody caught get captured and sent, with useful context.' },
    { id: 'o2', text: 'Explain what a source map does, and why it is kept private.' },
    { id: 'o3', text: 'Group error events into issues with a fingerprint, and rank them.' },
    { id: 'o4', text: 'Decide which issue to fix first, and what must never be sent.' },
  ],
  newTerms: [
    { term: 'server', plain: 'A computer program that waits for messages from other programs, such as browsers, and answers them. A website runs on servers.', concept: 'client-server' },
    { term: 'request', plain: 'One message asking a server to do something, such as "show me this page". The server sends back an answer.', concept: 'request-response' },
    { term: 'error reporting', plain: 'Catching the errors that happen on users\' computers and on servers, and sending them, with context, to one place where the team can see them.', concept: 'error-reporting' },
    { term: 'listener', plain: 'A function the browser calls when something happens, such as an error. You attach one with addEventListener.', concept: 'events' },
    { term: 'release', plain: 'One numbered version of the app that has been handed to users, such as 2.4.1.' },
    { term: 'breadcrumbs', plain: 'The last few things that happened before an error, such as clicks, pages visited and log lines. They show the path that led to it.' },
    { term: 'minified', plain: 'Squeezed into as few characters as possible before it is shipped: spaces removed and names shortened to single letters. It loads faster, but it is hard to read.' },
    { term: 'source map', plain: 'A file that links each position in minified code back to the original file, line and column.', concept: 'error-reporting' },
    { term: 'fingerprint', plain: 'A short text worked out from an error, such as its type plus its top stack line. Events with the same fingerprint count as the same problem.' },
    { term: 'issue', plain: 'One group of error events that share a fingerprint: one problem, however many times it happened.' },
    { term: 'triage', plain: 'Sorting problems by how urgent they are, so the worst ones get fixed first.', concept: 'error-reporting' },
    { term: 'regression', plain: 'Something that used to work, or was fixed, and broke again.', concept: 'regression' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Error reporting is like a plane\'s black box',
      intro: 'A plane records what happens on board. When something goes wrong, investigators get the recording, even though they were not there. Error reporting does that for your app.',
      pairs: [
        { icon: '✈️', everyday: 'A plane far away, with no investigator on board', idea: 'Your app on thousands of users\' computers' },
        { icon: '📼', everyday: 'The recorder keeps the last minutes before a problem', idea: '[[breadcrumbs|Breadcrumbs]]: what happened just before the error' },
        { icon: '📨', everyday: 'The recording reaches the investigators', idea: 'The error is sent to an [[error reporting]] service' },
        { icon: '🗂️', everyday: 'Similar incidents are filed together', idea: 'Events with the same [[fingerprint]] form one [[issue]]' },
        { icon: '🚦', everyday: 'The most dangerous faults are fixed first', idea: '[[triage|Triage]]: rank issues by harm' },
      ],
      limits: 'A black box is read after one rare accident. Error reports arrive all day, often thousands for the same problem. Grouping them is half the job.',
    },
    {
      kind: 'text',
      heading: 'Errors you never see',
      body: 'Your app runs in thousands of browsers and on [[server|servers]] you are not watching. When an error happens there, nobody tells you. Most users just leave.\n\n[[error reporting|Error reporting]] fixes that. A small piece of code catches every error that nothing else caught. It adds context, and sends the report to one place. Sentry is a well-known service for this. There are many others, and the ideas are the same.',
    },
    {
      kind: 'code',
      heading: 'Catching errors that nothing else caught',
      language: 'js',
      code: '// In the browser: the listener runs for any error nobody caught.\nwindow.addEventListener("error", (event) => {\n  sendReport(event.error);\n});\n\n// On a JavaScript server:\nprocess.on("uncaughtException", (error) => {\n  sendReport(error);\n  // The program may now be in a broken state, so let it stop and restart.\n});',
      caption: '`window` is the open page in the browser, and `process` is the running program on a server. `sendReport` stands for the code that sends the report. Services such as Sentry give you this setup ready-made. Browsers also have an "unhandledrejection" event, for failures in code that finishes later, which you meet in later lessons.',
    },
    {
      kind: 'text',
      heading: 'Context: what the report needs',
      body: 'An error message alone is rarely enough. A useful report also carries:\n\n- **the stack trace**: which functions were running, newest first;\n- **the [[release]]**: which version of the app, such as 2.4.1;\n- **who**: a user **id** only, never a name, email or password;\n- **where**: the page, or the [[request]] and its correlation id;\n- **[[breadcrumbs|breadcrumbs]]**: the clicks, pages and log lines just before the error;\n- **the browser** and system it ran on.',
    },
    {
      kind: 'code',
      heading: 'Building a report',
      language: 'js',
      code: 'function buildReport(error, release, userId) {\n  return {\n    type: error.name,          // such as TypeError\n    message: error.message,\n    release: release,\n    userId: userId,            // an id, never a name or an email\n  };\n}\n\ntry {\n  const basket = undefined;\n  basket.price;                // this goes wrong\n} catch (error) {\n  const report = buildReport(error, "2.4.1", 7);\n  console.log(report.type);      // TypeError\n  console.log(report.release);   // 2.4.1\n}',
      caption: 'Every error holds a `name` and a `message`. The rest is added by your app, because the error itself knows nothing about users or versions.',
    },
    {
      kind: 'text',
      heading: 'Source maps: reading squeezed code',
      body: 'Before code is shipped to browsers, it is usually [[minified]]. Spaces vanish and names shrink to single letters, so pages load faster. But then a stack trace says `at t (app.js:1:20871)`. That means line 1, character 20,871. Useless.\n\nA [[source map]] is a separate file that links each position back to your original code. The error service uses it to show `at cartTotal (cart.js:12:18)` instead.\n\n**Keep source maps private.** They let anyone rebuild your original code, comments and all. Upload them to the error service, and do not publish them with the site.',
    },
    {
      kind: 'code',
      heading: 'The same stack trace, before and after the source map',
      language: 'text',
      code: 'Without the source map:\nTypeError: Cannot read properties of undefined (reading \'price\')\n    at t (app.3f9c1.js:1:20871)\n    at n (app.3f9c1.js:1:1544)\n\nWith the source map:\nTypeError: Cannot read properties of undefined (reading \'price\')\n    at cartTotal (cart.js:12:18)\n    at checkout (checkout.js:40:5)',
      caption: 'The numbers after each file name are the line and the column.',
    },
    {
      kind: 'pipeline',
      heading: 'The journey of one error',
      intro: 'Follow one error from a user\'s browser to the team.',
      stages: [
        { name: 'It happens', detail: 'A user clicks "Pay". `cartTotal` reads `.price` of undefined, and nothing catches the error.', view: 'TypeError: Cannot read properties\nof undefined (reading \'price\')' },
        { name: 'It is caught', detail: 'The error [[listener]] runs and starts a report.', view: 'window "error" listener\n-> sendReport(error)' },
        { name: 'Context is added', detail: 'Release, user id, page and breadcrumbs are attached.', view: 'release=2.4.1  userId=7\npage=/checkout\nbreadcrumbs: opened basket,\nclicked Pay' },
        { name: 'Secrets are removed', detail: 'Your scrubbing code deletes passwords, card numbers and emails before the report leaves the browser.', view: 'cardNumber: [removed]' },
        { name: 'The source map is applied', detail: 'The service turns minified positions back into real files and lines.', view: 'at t (app.3f9c1.js:1:20871)\n-> at cartTotal (cart.js:12:18)' },
        { name: 'It joins an issue', detail: 'Its fingerprint matches an existing issue, so the count goes up instead of a new issue appearing.', view: 'TypeError | at cartTotal (cart.js:12:18)\nevents: 4,211   users: 1,380' },
        { name: 'The team is told', detail: 'A new issue, or a fixed one coming back, sends an alert. Otherwise it waits for triage.', view: 'ALERT: new issue in release 2.4.1' },
      ],
    },
    {
      kind: 'text',
      heading: 'Grouping: 10,000 events, one problem',
      body: 'One bug can fire thousands of times a day. Nobody can read 10,000 reports. So the service groups events into [[issue|issues]].\n\nIt works out a [[fingerprint]] for each event. A common recipe is the error\'s type plus the top lines of its stack trace. Events with the same fingerprint are the same issue.\n\nThe message is often left out. "Order 41 not found" and "Order 52 not found" are the same bug. Their messages differ only because of the id.',
    },
    {
      kind: 'trace',
      heading: 'Counting events by fingerprint',
      intro: 'Four events, but only two problems. Watch the fingerprints group them.',
      code: 'const events = [\n  { type: "TypeError", top: "cart.js:12", message: "reading \'price\'" },\n  { type: "Error", top: "orders.js:30", message: "Order 41 not found" },\n  { type: "TypeError", top: "cart.js:12", message: "reading \'price\'" },\n  { type: "Error", top: "orders.js:30", message: "Order 52 not found" },\n];\nconst counts = {};\nfor (let i = 0; i < events.length; i++) {\n  const key = events[i].type + " | " + events[i].top;\n  counts[key] = (counts[key] || 0) + 1;\n}\nconst keys = Object.keys(counts); // the group names, in the order first seen\nfor (let i = 0; i < keys.length; i++) {\n  console.log(counts[keys[i]], "x", keys[i]);\n}',
      steps: [
        { line: 1, say: 'Four error events. Each has a type, the top line of its stack trace, and a message.' },
        { line: 7, say: 'An empty object will hold one count per fingerprint.' },
        { line: 9, say: 'The first event\'s fingerprint is "TypeError | cart.js:12". The message is not part of it.' },
        { line: 10, say: 'This fingerprint is new, so `counts[key]` is undefined. `undefined || 0` gives 0, plus 1 makes 1.' },
        { line: 9, say: 'The second event: "Error | orders.js:30". Another new group, with a count of 1.' },
        { line: 10, say: 'The third event has the same fingerprint as the first. Its count goes up to 2.' },
        { line: 9, say: 'The fourth event says "Order 52", not "Order 41". The fingerprint ignores the message, so it is still "Error | orders.js:30".' },
        { line: 10, say: 'That group goes up to 2. Four events, two issues.' },
        { line: 12, say: '`Object.keys` gives the names of an object\'s fields as an array.' },
        { line: 14, say: 'Print each issue with its count.', out: '2 x TypeError | cart.js:12' },
        { line: 14, say: 'If the message were part of the fingerprint, "Order 41" and "Order 52" would be two issues for one bug.', out: '2 x Error | orders.js:30' },
      ],
    },
    {
      kind: 'code',
      heading: 'Three tools for groups',
      language: 'js',
      code: 'const groups = [{ name: "cart", count: 2 }];\n\n// find: the first item that fits, or undefined\nconst group = groups.find((g) => g.name === "cart");\ngroup.count++;                         // this is the object in the list, not a copy\nconsole.log(groups[0].count);          // 3\nconsole.log(groups.find((g) => g.name === "orders"));   // undefined: a new group is needed\n\n// includes: is this user counted already?\nconst userIds = [7, 8];\nconsole.log(userIds.includes(7));      // true: do not add 7 again\n\n// sort with b - a: the biggest count first\ngroups.push({ name: "orders", count: 9 });\ngroups.sort((a, b) => b.count - a.count);\nconsole.log(groups[0].name);           // orders',
      caption: 'In the last lesson, `a - b` put the smallest first. The other way round, `b - a` puts the biggest first. The lab needs all three tools.',
    },
    {
      kind: 'steps',
      heading: 'Triage: which issue first?',
      steps: [
        { title: 'How many users?', detail: '1,000 users hit once each matters more than one user who hit it 1,000 times.' },
        { title: 'How bad?', detail: 'A broken checkout beats a wrong colour in the footer.' },
        { title: 'New or back again?', detail: 'An issue that first appeared in today\'s release was probably caused by it. An issue marked fixed that returns is a [[regression]].' },
        { title: 'How often, and growing?', detail: 'An issue that doubles every hour needs attention now.' },
        { title: 'Then close the loop', detail: 'Assign it, fix it, and mark it "resolved in" the release that holds the fix. If it comes back after that, the service flags it as a regression.' },
      ],
    },
    {
      kind: 'code',
      heading: 'Cleaning a report',
      language: 'js',
      code: 'const SECRET = ["password", "cardNumber", "email"];\n\nfunction scrub(report) {\n  for (const key of SECRET) {\n    if (report[key] !== undefined) {\n      report[key] = "[removed]";\n    }\n  }\n  return report;\n}\n\nconst clean = scrub({ page: "/checkout", userId: 7, cardNumber: "4242" });\nconsole.log(clean.cardNumber);   // [removed]\nconsole.log(clean.userId);       // 7',
      caption: 'The function goes through the names that must never leave, and replaces each value it finds. It runs in the browser, before the report is sent.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Scrub personal data before it leaves',
      body: 'Error reports can capture form fields, addresses and other values by accident. Remove passwords, card numbers, secret keys and personal data **before** the report is sent. Services such as Sentry let you give them a function, such as `beforeSend`, that cleans or drops each report. Send a user id, not a name or email.',
    },
    {
      kind: 'summary',
      points: [
        'Error reporting catches errors that nothing else caught, in browsers and on servers, and sends them to one place.',
        'Each report carries context: stack trace, release, user id, page or request, and breadcrumbs.',
        'Source maps turn minified stack traces back into real files and lines. Keep them private.',
        'A fingerprint, such as the type plus the top stack lines, groups thousands of events into one issue.',
        'Triage by users affected, harm, and new or returning. Scrub secrets and personal data before sending.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Publishing source maps along with the site.', why: 'Anyone can then rebuild your original code, comments and all.', fix: 'Upload source maps to the error service only, and leave them off the public site.' },
    { mistake: 'Putting ids or numbers into the fingerprint, through the message.', why: '"Order 41 not found" and "Order 52 not found" become two issues. One bug looks like hundreds of small ones.', fix: 'Build the fingerprint from the error type and the top stack lines, not the message.' },
    { mistake: 'Fixing the issue with the most events first, without looking further.', why: 'One user stuck in a loop can create thousands of events, while a rarer issue blocks many users from paying.', fix: 'Rank by users affected and by harm, not only by event count.' },
  ],
  realWorld: [
    'Sentry, and many services like it, catch errors from browsers, phones and servers and group them into issues.',
    'Many build tools can write source maps that are uploaded to the error service but never published.',
    'Teams often get an alert when a new issue appears in the hour after a release, so they can roll it back quickly.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'one-good-report',
      title: 'Warm-Up: One Good Report',
      brief: 'Build a report, take the secrets out of it, and work out what groups it with others.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `return { message: error.message, release: release, userId: userId };`.',
        'Job 2: add one more line of the same kind: `report.cardNumber = "[removed]";`.',
        'Job 3: the first stack line is `event.stack[0]`. Complete: `return event.type + " | " + event.stack[0];`.',
      ],
      starterCode: '// 1. Give back a report: an object with message (from the error),\n//    release and userId.\nfunction buildReport(error, release, userId) {\n\n}\n\n// 2. This cleans the password only. Clean the cardNumber in the same way.\nfunction scrub(report) {\n  report.password = "[removed]";\n  return report;\n}\n\n// 3. Give back the type, then " | ", then the FIRST line of the stack.\n//    event.stack is a list of texts.\nfunction fingerprint(event) {\n\n}\n\n// Try it:\nconsole.log(buildReport(new Error("Order 41 not found"), "2.4.1", 7));\nconsole.log(scrub({ page: "/pay", password: "hunter2", cardNumber: "4242" }));\nconsole.log(fingerprint({ type: "Error", stack: ["at loadOrder (orders.js:30)", "at showOrder (page.js:8)"] }));\n',
      tests: [
        beCheck('t1', 'The report holds the message, the release and the user id', 'gave("buildReport", buildReport(new Error("Order 41 not found"), "2.4.1", 7), { message: "Order 41 not found", release: "2.4.1", userId: 7 });'),
        beCheck('t2', 'scrub removes the password and the card number', 'const got = scrub({ page: "/pay", password: "hunter2", cardNumber: "4242" }); must(got, "scrub gave back " + show(got) + ". Is there a return?"); must(got.cardNumber !== "4242", "The card number would still be sent: " + show(got) + "."); same("The password", got.password, "[removed]"); same("The cardNumber", got.cardNumber, "[removed]");'),
        beCheck('t3', 'scrub leaves the page as it is', 'const got = scrub({ page: "/pay", password: "hunter2", cardNumber: "4242" }); same("The page", got.page, "/pay");'),
        beCheck('t4', 'The fingerprint is the type and the first stack line', 'gave("fingerprint", fingerprint({ type: "Error", stack: ["at loadOrder (orders.js:30)", "at showOrder (page.js:8)"] }), "Error | at loadOrder (orders.js:30)");'),
      ],
      solution: 'function buildReport(error, release, userId) {\n  return { message: error.message, release: release, userId: userId };\n}\n\nfunction scrub(report) {\n  report.password = "[removed]";\n  report.cardNumber = "[removed]";\n  return report;\n}\n\nfunction fingerprint(event) {\n  return event.type + " | " + event.stack[0];\n}\n\nconsole.log(buildReport(new Error("Order 41 not found"), "2.4.1", 7));\nconsole.log(scrub({ page: "/pay", password: "hunter2", cardNumber: "4242" }));\nconsole.log(fingerprint({ type: "Error", stack: ["at loadOrder (orders.js:30)", "at showOrder (page.js:8)"] }));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'code',
      id: 'group-errors',
      title: 'Group the Error Reports',
      brief: 'Fix `fingerprint(event)` so changing ids do not split issues. Then write `groupErrors(events)`, which counts events and users per fingerprint and puts the biggest issue first.',
      difficulty: 4,
      xp: 180,
      hints: [
        'The fingerprint should be `event.type + " | " + event.stack[0]`.',
        'Keep an array of groups. For each event, use `groups.find((g) => g.fingerprint === fp)`. If none is found, push a new group with count 0 and an empty `userIds` array.',
        'Add 1 to `count`. Push the user id only if `userIds.includes(event.userId)` is false. At the end set `users` to `userIds.length`, and sort with `(a, b) => b.count - a.count`.',
      ],
      starterCode: `${ERROR_EVENTS}
// 1. The message holds ids, such as "Order 41", so one bug splits into many issues.
//    Build the fingerprint from the type and the first stack line instead:
//    "Error | at loadOrder (orders.js:30:11)"
function fingerprint(event) {
  return event.type + " | " + event.message;
}

// 2. Give back one group per fingerprint: { fingerprint, count, users }
//    count: how many events have this fingerprint.
//    users: how many DIFFERENT userId values those events have.
// 3. Put the group with the biggest count first.
//    sort((a, b) => b.count - a.count) sorts biggest first.
function groupErrors(events) {
  const groups = [];
  // your code here
  return groups;
}

const issues = groupErrors(events);
for (let i = 0; i < issues.length; i++) {
  console.log(issues[i].count, "events,", issues[i].users, "users:", issues[i].fingerprint);
}
`,
      tests: [
        gives('t1', 'The fingerprint is the type and the first stack line', ['fingerprint(events[2])', 'Error | at loadOrder (orders.js:30:11)']),
        beCheck('t2', '"Order 41" and "Order 52" get the same fingerprint', 'const a = fingerprint(events[2]); const b = fingerprint(events[4]); must(a === b, "The two fingerprints are " + show(a) + " and " + show(b) + ".");'),
        beCheck('t3', 'Six events make three issues', 'const g = groupErrors(events); must(Array.isArray(g), "groupErrors gave back " + show(g) + ", not a list."); same("The number of issues", g.length, 3);'),
        beCheck('t4', 'The biggest issue comes first: the TypeError, with 3 events', 'const g = groupErrors(events)[0]; must(g, "There are no issues in the list yet."); same("The fingerprint of the first issue", g.fingerprint, "TypeError | at cartTotal (cart.js:12:18)"); same("Its count", g.count, 3);'),
        beCheck('t5', 'Users are counted once each: user 7 hit the TypeError twice, so 2 users', 'const g = groupErrors(events)[0]; must(g, "There are no issues in the list yet."); same("users of the first issue", g.users, 2);'),
        beCheck('t6', 'Issues are sorted by count: 3, then 2, then 1', 'const g = groupErrors(events); same("The list of counts", g.map((x) => x.count), [3, 2, 1]); same("The list of users", g.map((x) => x.users), [2, 2, 1]);'),
        beCheck('t7', 'No events make no issues', 'gave("For an empty list, groupErrors", groupErrors([]), []);'),
      ],
      solution: `${ERROR_EVENTS}
function fingerprint(event) {
  return event.type + " | " + event.stack[0];
}

function groupErrors(events) {
  const groups = [];
  for (let i = 0; i < events.length; i++) {
    const event = events[i];
    const fp = fingerprint(event);
    let group = groups.find((g) => g.fingerprint === fp);
    if (!group) {
      group = { fingerprint: fp, count: 0, users: 0, userIds: [] };
      groups.push(group);
    }
    group.count++;
    if (!group.userIds.includes(event.userId)) {
      group.userIds.push(event.userId);
    }
    group.users = group.userIds.length;
  }
  return groups.sort((a, b) => b.count - a.count);
}

const issues = groupErrors(events);
for (let i = 0; i < issues.length; i++) {
  console.log(issues[i].count, "events,", issues[i].users, "users:", issues[i].fingerprint);
}
`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'error-reporting-check',
      title: 'Triage the Inbox',
      brief: 'Decide what to send, how to group it, and what to fix first.',
      difficulty: 3,
      xp: 120,
      passThreshold: 0.8,
      hints: ['Users affected and harm matter more than raw event counts.', 'Never send what you would not put in a log.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'Your error service shows 300 separate issues: "User 1 not found", "User 2 not found", and so on. What went wrong?',
          options: [
            { id: 'a', text: 'The fingerprint includes the message, and each message holds a different id.' },
            { id: 'b', text: 'There really are 300 different bugs.', feedback: 'The messages differ only in the id. It is almost surely one bug, split by the fingerprint.' },
            { id: 'c', text: 'The source map is missing.', feedback: 'A missing source map makes stack traces unreadable. It does not split issues by id.' },
          ],
          correct: ['a'],
          explanation: 'Build the fingerprint from the type and top stack lines, so changing ids do not split one bug into many issues.',
        },
        {
          id: 'q2', type: 'choice', style: 'concept',
          prompt: 'A stack trace says `at t (app.3f9c1.js:1:20871)`. What turns it back into a readable file and line?',
          options: [
            { id: 'a', text: 'A source map for that minified file' },
            { id: 'b', text: 'A breadcrumb', feedback: 'Breadcrumbs show what happened before the error, not where it is in the code.' },
            { id: 'c', text: 'The fingerprint', feedback: 'The fingerprint groups events. It does not translate positions.' },
          ],
          correct: ['a'],
          explanation: 'The source map links each position in the minified file to the original file, line and column.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'Which issue should you fix first?',
          options: [
            { id: 'a', text: 'New in today\'s release: checkout fails for 1,200 users' },
            { id: 'b', text: '50,000 events, all from 2 users, from a broken browser add-on', feedback: 'Huge event count, but only 2 users, and the cause is outside your code.' },
            { id: 'c', text: 'A month old: a tooltip shows the wrong colour for 300 users', feedback: 'Annoying, but harmless. It can wait.' },
          ],
          correct: ['a'],
          explanation: 'Many users, high harm and new in this release: it was probably caused by the release, and it costs money right now.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'An issue was marked "resolved in 2.3". Now the same fingerprint shows up again in 2.5. What is this?',
          options: [
            { id: 'a', text: 'A regression: the fixed bug has come back.' },
            { id: 'b', text: 'A brand-new bug.', feedback: 'The fingerprint matches an issue that was fixed. That is the definition of a regression.' },
            { id: 'c', text: 'Nothing to worry about: it was already resolved.', feedback: 'It was resolved, and now it is happening again. Services flag this so you notice.' },
          ],
          correct: ['a'],
          explanation: 'Marking an issue resolved in a release lets the service spot when it comes back later.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'Select ALL the things that are fine to send with an error report.',
          options: [
            { id: 'a', text: 'The release number, such as 2.4.1' },
            { id: 'b', text: 'The user\'s id, such as 7' },
            { id: 'c', text: 'The breadcrumbs: "opened basket, clicked Pay"' },
            { id: 'd', text: 'The password the user had just typed', feedback: 'Never. Remove secrets before the report leaves the browser.' },
            { id: 'e', text: 'The full card number from the payment form', feedback: 'Never. Card numbers must be scrubbed before sending.' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: 'Send what helps you find the bug: release, user id and breadcrumbs. Scrub secrets and personal data first.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept',
          prompt: 'Why should source maps not be published on the public site?',
          options: [
            { id: 'a', text: 'They let anyone rebuild your original code, comments and all.' },
            { id: 'b', text: 'They make the site slower for every user.', feedback: 'Browsers only fetch source maps when developer tools are open. The real worry is exposing your code.' },
            { id: 'c', text: 'They stop the error service from working.', feedback: 'The error service needs them. Upload them there, privately.' },
          ],
          correct: ['a'],
          explanation: 'Upload source maps to the error service, and leave them off the public site.',
        },
      ],
    },
  ],
  masteryRequires: ['group-errors', 'error-reporting-check'],
};

/** Lessons keyed by topic id. */
export const qaDiagnosisLessons: Record<TopicId, Lesson> = {
  'qa.edge-cases': edgeCases,
  'qa.coverage': coverage,
  'qa.logging': logging,
  'qa.debugging-systematic': debuggingSystematic,
  'qa.monitoring': monitoring,
  'qa.error-reporting': errorReporting,
};
