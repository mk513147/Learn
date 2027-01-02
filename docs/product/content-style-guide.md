# Content style guide

How to write a lesson for Code Odyssey. Its readers are complete beginners: people who may never have written a line of code. Read this before you write or edit a lesson. `npm test` checks the rules marked **(checked)**. You have to check the others yourself.

## 1. Never use what has not been taught **(checked)**

Each lesson may only use the ideas a learner has already met:

- ideas taught by the topic itself;
- ideas taught by its prerequisites, and their prerequisites (all the way back);
- words the lesson defines in its `newTerms` list.

This applies to **everything the learner sees**: explanations, code examples, captions, quiz prompts, answer options, feedback, hints, test names, tickets, logs and diagram text.

The checker is `src/content/lint.ts`. It uses the concept lexicon in `src/content/concepts.ts`. Each concept records:

- the topic that teaches it;
- what it looks like in code (for example `if`, `=>` or `obj.prop`);
- what it looks like in prose (for example the words "function", "server" or "parse").

Code is checked as code. Strings and comments are checked as words. When the checker flags a sentence, you have three options:

1. **Rephrase** without the idea. This is usually best: "the program stops" instead of "throws an exception".
2. **Define it** in `newTerms` when the lesson needs it now. For example, the request-lifecycle lesson needs "DNS" before the DNS topic. Give the term a `concept` id so the checker knows it is covered.
3. **Move the topic later** by adding a prerequisite. Do this when the lesson really depends on the idea.

Never weaken a pattern in the lexicon just to silence a warning. The patterns catch exactly the jargon that loses beginners.

When you add a new idea to the curriculum, add it to the lexicon too.

## 2. Short, plain sentences **(checked: at most 26 words)**

- Aim for 8–15 words per sentence. The check fails a sentence over 26 words.
- Write one idea per sentence. Split sentences at "and", "which" and semicolons.
- Use everyday words: "stops" not "terminates", "gives back" not "yields", "store" not "persist".
- Use the second person ("you") and the active voice.
- Lists (`- item`) and short paragraphs are better than long blocks of text.

## 3. Define every new word **(checked for [[links]])**

- List each new word in `newTerms` with a one- or two-sentence plain definition. They appear in a **New words** box at the top of the lesson.
- In the text, write `[[word]]` (or `[[word|shown text]]`) the first time the word appears. It is underlined, and hovering or focusing it shows the definition. Every `[[...]]` must resolve to a new word or to a concept the learner already knows. The checker fails links that do not.
- Define a word **before** you rely on it. If an explanation needs a term, say what it means in the same sentence, or the one before.

## 4. Every lesson has these parts **(checked)**

| Part | Section kind | Purpose |
|---|---|---|
| An everyday comparison | `analogy` | Connects the idea to something the learner already knows. Pairs each everyday thing with the idea it stands for. Its `limits` text says where the comparison stops working, so it doesn't mislead. |
| Something to watch | `trace`, `diagram`, `sequence`, `pipeline`, `preview` or `devtools` | A `trace` runs a short program one line at a time. It highlights the current line and shows the variables (changed values flash) and the output. A `diagram` is an interactive picture written as a component. A `sequence` shows messages travelling between 2–5 machines, one arrow per step; a `pipeline` steps through the stages of a process, each with a small text picture. Both are plain data, so a lesson needs no new component for them. |
| The few things to remember | `summary` | Three to five plain sentences. Shown as "In plain words". |

A trace's steps must point at real lines of its code (checked). Hide the variables panel by leaving out `vars` before the Variables lesson.

A sequence's messages must go between its own lanes (checked). Keep each step's `label` short (it is drawn on the arrow) and put the explanation in its `note`. Mark failures with `tone: 'bad'` and successes with `tone: 'good'`.

A `preview` section draws a short HTML page (with optional CSS) in the lesson, in a sandboxed frame. Use `variants` to let the learner switch between CSS versions; each has a short `label` and a `note` saying what changed. It counts as the "something to watch" part. Keep the HTML under about 20 lines.

A `devtools` section draws the DevTools window of the browser, one step at a time: the open `panel`, its `rows` (errors, crossed-out styles, requests, paused lines), an optional `side` part and a `note` that says what to notice. Use the real wording of Chrome. `tone`, `here` and `breakpoint` mark rows. Follow it with a small practice page and steps to try the same in a real browser.

Preview HTML and CSS, and page-lab files, are checked as *markup*: their words must be taught, but tag and property names are not read as code words and the sentence-length rule does not apply. Script inside `<script>` is checked as JavaScript.

Quiz code is shown and checked as JavaScript. For an HTTP message, HTML or CSS, set the question's `codeLanguage` (`'http'`, `'html'`, `'css'` or `'text'`), so it is checked as words instead.

## 5. Shape of a lesson

1. **Analogy first.** Start from something familiar.
2. **The idea in plain words.** Two or three short paragraphs.
3. **One small example.** Code under eight lines, with comments that say what each line does.
4. **Watch it run.** A trace or a diagram.
5. **Warnings and tips.** One callout for the most common trap.
6. **Summary.**

Then add common mistakes (what goes wrong, why, and what to do instead), real-world uses and the activities.

## 6. Activities

- Quizzes test understanding. They are not trivia. Prefer "what does this print?" and "what is wrong here?".
- Every wrong option that a learner might pick gets `feedback` explaining why it is wrong.
- Code labs give numbered steps in comments. Test names say what is checked, in plain words.
- Every lesson has at least one exercise in which the learner writes or repairs something: code, a page, a project or commands **(checked)**. Reading and quizzes alone are not enough.
- A topic that no lab can run for real (DNS, TCP, a server) gets a **small working model** in plain JavaScript: a few lines that follow the same rule as the real thing. The brief says that it is a model.
- Start a hard topic with a **warm-up lab**: a few one-line jobs, `difficulty: 1`, about 50 XP, left out of `masteryRequires`.
- Every objective is explained in the lesson, and every quiz answer can be found there. If a lab needs a tool such as `trim`, show the tool first.
- Introduce one new idea per example. Show the long way that the learner knows before the short form, such as a loop before `map`.
- Checks of a code lab can read `$printed`, the list of printed lines. `src/content/lessons/fund-kit.ts` has ready checks that say what they found: `printsLine`, `holds` and `givesBack`. Throw an `Error` with a plain message to do the same in your own check.
- **Page labs** (`kind: 'page'`) give `starter` and `solution` files (`html`, optional `css` and `js`, the same set in both). Each test is either an `assert` (a JavaScript expression run against the page in the sandbox, with `$t` helpers such as `$t.q`, `$t.text`, `$t.click` and `$t.type`) or a `render` check measured by the real browser (`style`, `size`, `relation`, `offset`, `visible`, `columns` or `rows`), with an optional `viewport` width. `npm test` proves the solution passes every assert check; `npm run check:page-labs` proves, in Edge, that the solution passes *every* check and the starter fails at least one.
- An activity uses only what its lesson teaches (checked, like the lesson text).

### Java lessons

Java lessons (`java.*`) use the same rules, with these additions:

- Set `language: 'java'` on every `code` and `trace` section, and `codeLanguage: 'java'` on every question with code. The checker then uses the `java` patterns of `src/content/lexicon/java.ts` instead of the JavaScript ones. In these lessons it also checks every `` `span` ``.
- The reader knows Programming Fundamentals (in JavaScript) and the Setting Up Your Computer lesson. Compare with JavaScript when it helps, but never assume React, Node.js servers or databases.
- A snippet may leave out the class and `main` when they add nothing. `npm run check:java` puts it inside a `main` method, with `java.util`, `java.util.function`, `java.util.stream`, `java.nio.file` and `java.io` imported. Start the snippet's own classes, records and `static` methods in the first column, so that they are moved out of `main`. Complete programs are run as they are.
- When a program stops with an error, the last `out` of the trace is the line Java prints: `Exception in thread "main" java.lang.ArithmeticException: / by zero`.
- A code block that is meant to be wrong needs the words "does not build" in its caption or heading.
- **Java labs** (`kind: 'java'`) run with the learner's own JDK. `starter` and `solution` are lists of `{ name, source }` with the same names. `mainClass` is `'Main'` unless you say otherwise (`null`: nothing runs except the checks). `input` is what the learner types, one answer per line. `support` files are read only, or `hidden`. Add `rootCause` for a bug hunt.
- The `assert` of a Java check is a Java expression that uses the learner's classes, or a `{ block }` that returns a boolean. `java.util`, `java.util.function` and `java.util.stream` are imported. Helpers: `Check.same(expected, actual)` (explains the difference, so prefer it), `Check.run("Main", "first answer", ...)` (runs the whole program and gives its output), `Check.prints(() -> ...)`, `Check.throwsA(SomeException.class, () -> ...)` and `Check.source("Main.java")` (the learner's code without comments).
- The starter should build, so that the learner's first Run shows a normal result. Give a method a wrong but valid body (`return 0;`) instead of leaving it out. A check that uses something the learner has yet to write fails by itself, with Java's message; make sure that message is one a beginner can act on.
- A lab must not read or write anything outside its own folder, use the network, or start other programs.
- `npm run check:java -- java.flow` runs all of this with a real JDK 25. Read its notes too.

### Spring Boot lessons

Spring lessons (`spring.*`) follow the rules for Java lessons, with these additions. `src/content/lessons/spring-start.ts` is the example to follow.

- Every lesson has one or two **project labs** (`kind: 'project'`). The learner works in their own editor. The app copies the project, adds the `checks` and runs them with Maven. Without a `starter`, learners bring a project they made themselves.
- Build the project from `src/content/lessons/spring-kit.ts`: `pom(name, parts)`, `application(name)` and, with a database, `localDatabase(name)`, `checkDatabase(name)` and `LOCAL_DATABASE_SETTINGS`. The package is `com.example.<name>`. `folder` starts with `spring-` and is different for every lab.
- The versions are Spring Boot 4.2, Spring Framework 7, Spring Security 7, Hibernate 7, Jackson 3 (`tools.jackson`), JUnit 6 and Java 25. Much of what you remember is about older versions. Trust the compiler and `npm run check:spring`.
- `steps` say what to do in the editor, one action per step, and how the learner can try it by hand (run the application class, then open an address or send a request). VS Code and IntelliJ IDEA both work. Comments in the starter say `// 1.`, `// 2.` where the work goes.
- `checks` are JUnit classes whose names end with `Check`. Each test in `tests` is a method there. **They may only use classes that the starter already has**, or requests through `MockMvcTester`. A class that the learner has yet to write would stop every check from building. Look at the result from outside: status codes, JSON, rows in the database.
- A check says what is wrong in words that a beginner can act on. `hasStatusOk()` loses the text of `as(...)`, so compare the number: `assertThat(answer.getResponse().getStatus()).as("The status code for GET /books/1").isEqualTo(200)`.
- The starter must build and start, and fail at least one check. Read the notes of `check:spring`: they are what the learner sees first.
- For lessons about tests, `ownTests` runs the learner's tests, and `bug` puts a file with a mistake over the copy. Their tests must notice it.
- With a database, checks use `@ContextConfiguration(initializers = CheckDatabase.class)`. It gives a real, empty PostgreSQL. The learner starts one with `LocalDatabase`, on port 5433. Nobody has to install anything.
- Code blocks in the text are built with every Spring library and all common imports at hand. Leave out imports unless they are the point. A block may use the classes of the lesson's labs and of earlier blocks. `// File: Book.java` starts another file in the same block. Settings, SQL and JSON use the language `text`, `sql` or `text`; requests and answers use `http`.
- A `trace` runs as plain Java, without Spring. Use one to show the idea behind the magic (for example, handing an object to a constructor by hand). For what happens inside a running app, use a `sequence` or a `pipeline`.
- `npm run check:java -- spring.jpa` checks the traces, Java labs and output questions; `npm run check:spring -- spring.jpa` the projects and code blocks (`--code` for only the blocks).

### Guided projects

A guided project (`proj.*`) is one program that grows over several steps. `src/content/lessons/proj-quiz.ts` is the example to follow.

- Its row in `curriculum.ts` stands right after the lessons it uses, so "Next lesson" leads to it. Its prerequisites are everything it needs.
- Each step is a page lab. `continues` names the step before, and each starter file that is not locked must be that step's solution, plus a new part if there is one **(checked)**. The learner gets their own passed files plus the new parts instead. So a check may only rely on the names that earlier comments ask for, never on the learner's data.
- Start the new part with a comment `// Step N: ...`. The editor opens there.
- `pageScript` is a ready-made script that runs after the learner's, and `locked` names files they can only read. Use them for what has not been taught yet. The forward-reference check skips them, and the lab says that nobody has to understand them. A ready-made script must cope with every function that is missing or unfinished.
- The practice page has a `localStorage`. The preview keeps it between steps and after "Reload page". `savedData` is what the checks find in it.
- There is no network. `proj-weather.ts` shows how a `fetch` function in the page script plays the server.
- A check may be a promise (`checkLater` in `proj-kit.ts`). Keep the waiting short: all checks together must fit into the time limit.
- Leave looks to the learner. Measure what every good page needs, with the render checks `contrast`, `number`, `centred` and `fits`.
- After every step, something new must be visible in the preview.
- Give less help in later projects. End with ideas that no check looks at.

## 7. Accessibility

- Diagrams and traces must work with the keyboard. Narration goes in an `aria-live` region.
- Don't rely on colour alone. Changed values also get screen-reader text.
- Animations respect the reduced-motion setting (the global rule in `global.css`).
- Emoji in analogies must be single characters that Windows 10 can draw. Avoid newer combined emoji such as 🧑‍💼, which appear as two overlapping pictures.

## 8. Checklist before you commit

- [ ] `npm test` passes: forward references, sentence length, term links, lesson parts.
- [ ] You read the lesson aloud. Any sentence you stumbled on is now shorter.
- [ ] Each quiz answer appears in the lesson. Nothing assumes a later topic.
- [ ] `npm test` also runs the code (`src/content/correctness.test.ts`): each trace's `out` lines must equal what the code prints; each code lab's and debug activity's solution must pass every test while the starter or buggy code fails one; each typed "What does this print?" answer must match. **(checked)**
- [ ] Multiple-choice output questions are not run automatically. Run their code and compare with the marked answer.
- [ ] The trace's narration (not just its output) matches what the code really does.
- [ ] `node scripts/gen-curriculum-map.ts` has been run, if you authored a new lesson.
