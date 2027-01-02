import type { JavaFile, Lesson } from '../types';
import { found } from './java-kit';
import { LOCAL_DATABASE_SETTINGS, application, checkDatabase, localDatabase, mainDir, pom, testDir } from './spring-kit';

/**
 * Lessons for: spring.validation, spring.errors, spring.settings, spring.postgres, spring.jpa.
 *
 * Written for complete beginners (docs/product/content-style-guide.md, "Spring Boot lessons").
 * npm run check:spring builds and tests every project here with a real JDK and Maven.
 */

/** A class with checks that sends requests to the app. `app` is the MockMvcTester. */
function requestCheck(name: string, type: string, imports: string[], body: string, annotations: string[] = ['@SpringBootTest']): JavaFile {
  const all = [
    'org.junit.jupiter.api.Test',
    'org.springframework.beans.factory.annotation.Autowired',
    'org.springframework.boot.test.context.SpringBootTest',
    'org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc',
    'org.springframework.http.MediaType',
    'org.springframework.test.web.servlet.assertj.MockMvcTester',
    'org.springframework.test.web.servlet.assertj.MvcTestResult',
    ...imports,
  ].sort();
  return {
    name: `${testDir(name)}/${type}.java`,
    source: `package com.example.${name};

import static org.assertj.core.api.Assertions.assertThat;

${all.map((i) => `import ${i};`).join('\n')}

${[...annotations, '@AutoConfigureMockMvc'].join('\n')}
class ${type} {

    @Autowired
    MockMvcTester app;

${body.trim().split('\n').map((l) => (l ? `    ${l}` : l)).join('\n')}

    MvcTestResult get(String address) {
        return app.get().uri(address).exchange();
    }

    MvcTestResult post(String address, String json) {
        return app.post().uri(address).contentType(MediaType.APPLICATION_JSON).content(json).exchange();
    }

    /** Says in plain words which request got which status code. */
    void status(String request, MvcTestResult answer, int expected) {
        Throwable problem = answer.getUnresolvedException();
        if (problem != null) {
            while (problem.getCause() != null) problem = problem.getCause();
            throw new AssertionError(request + " should give " + expected + ", but it gives 500. Nothing takes care of this exception: " + problem);
        }
        assertThat(answer.getResponse().getStatus()).as("Status code of " + request).isEqualTo(expected);
    }
}
`,
  };
}

/* ================================================================== */
/* spring.validation                                                    */
/* ================================================================== */

const poolDir = mainDir('pool');

const validation: Lesson = {
  estimatedMinutes: 65,
  objectives: [
    { id: 'o1', text: 'Explain why a server must check input, even when the web page checks it too.' },
    { id: 'o2', text: 'Write rules on a record, with your own messages.' },
    { id: 'o3', text: 'Switch the rules on with `@Valid`, also for an object inside another object.' },
    { id: 'o4', text: 'Require a value that may be missing, with a wrapper type and `@NotNull`.' },
    { id: 'o5', text: 'Decide which rules belong on the data and which belong in the service.' },
  ],
  newTerms: [
    { term: 'validation', plain: 'Checking that data follows the rules before you use it.' },
    { term: 'constraint', plain: 'One rule for one value, written as an annotation, such as "not blank" or "at least 1".' },
    { term: 'pattern', plain: 'A short description of what a text must look like, such as "exactly 13 digits".' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'The desk at the library entrance',
      intro: 'You want a library card, so you fill in a form. The person at the desk reads it before it goes any further. If your name is missing, you get the form back at once.',
      pairs: [
        { icon: '📝', everyday: 'The form', idea: 'A record that arrives as JSON' },
        { icon: '📏', everyday: 'The small print next to each box: "required", "13 digits"', idea: 'A [[constraint]]: one rule, written next to the value' },
        { icon: '🙋', everyday: 'The person who reads the form at the desk', idea: '`@Valid`: Spring checks the rules before your method runs' },
        { icon: '🗄️', everyday: 'The archive behind the desk', idea: 'Your service. It only sees forms that are filled in properly' },
      ],
      limits: 'A person can guess what you meant. Spring cannot. It only checks the rules that you wrote down.',
    },
    {
      kind: 'text',
      heading: 'Never trust what comes in',
      body: 'A request can hold anything. The title can be empty. The year can be 99999. Sometimes that is a typing mistake, and sometimes somebody does it on purpose.\n\n"But my web page already checks the form!" That is good for your visitors, because they get help at once. It does not protect your server.\n\nAnyone can send a request without your page. They need one line in a terminal. So the server must check everything again. This checking is called [[validation]].',
    },
    {
      kind: 'code',
      heading: 'Without rules, you write a lot of ifs',
      language: 'java',
      code: `// File: NewBook.java
public record NewBook(String title, String author, int year) {}
// File: BookController.java
@RestController
public class BookController {

    @PostMapping("/books")
    @ResponseStatus(HttpStatus.CREATED)
    public NewBook add(@RequestBody NewBook book) {
        if (book.title() == null || book.title().isBlank()) {
            // answer 400
        } else if (book.title().length() > 200) {
            // answer 400
        } // and so on, for every value
        return book;
    }
}`,
      caption: 'This works, but the real work of the method disappears behind the checks.',
    },
    {
      kind: 'code',
      heading: 'Write the rules next to the data',
      language: 'java',
      code: `public record NewBook(
    @NotBlank @Size(max = 200) String title,
    @NotBlank String author,
    @Min(1450) @Max(2100) int year
) {}`,
      caption: 'Each annotation is one rule for the value after it. A value can have several rules.',
    },
    {
      kind: 'code',
      heading: 'Switch the rules on',
      language: 'java',
      code: `@RestController
public class BookController {

    @PostMapping("/books")
    @ResponseStatus(HttpStatus.CREATED)
    public NewBook add(@Valid @RequestBody NewBook book) {
        return book; // we only get here when every rule is met
    }
}`,
      caption: 'The word `@Valid` in front of the parameter does it. Without it, Spring never looks at your rules.',
    },
    {
      kind: 'sequence',
      heading: 'A bad request meets the rules',
      intro: 'Somebody sends a book without a title. Watch how far it gets.',
      lanes: [
        { id: 'client', label: 'Client', icon: '🌐', sub: 'sends the request' },
        { id: 'spring', label: 'Spring', icon: '🍃', sub: 'inside your app' },
        { id: 'controller', label: 'BookController', icon: '📖', sub: 'your class' },
      ],
      steps: [
        { from: 'client', to: 'spring', label: 'POST /books', note: 'The body is `{"title": "", "author": "Johanna Spyri", "year": 1880}`.' },
        { from: 'spring', label: 'make a NewBook', note: 'Spring turns the JSON into a record. That works, because an empty text is still a text.' },
        { from: 'spring', label: 'check the rules', note: 'Spring sees `@Valid`, so it checks every rule. The title breaks `@NotBlank`.', tone: 'bad' },
        { from: 'spring', to: 'client', label: '400 Bad Request', note: 'The answer goes back at once. Your method `add` was never called.', tone: 'bad' },
        { from: 'client', to: 'spring', label: 'POST /books', note: 'The client sends the book again, this time with the title "Heidi".' },
        { from: 'spring', to: 'controller', label: 'add(book)', note: 'Every rule is met. Now your method runs, and it can rely on the data.', tone: 'good' },
        { from: 'controller', to: 'client', label: '201 Created', note: 'The book is accepted.', tone: 'good' },
      ],
    },
    {
      kind: 'code',
      heading: 'The rules you need most',
      language: 'text',
      code: `@NotNull                  the value must be there
@NotBlank                 a text with at least one letter, digit or sign
@Size(min = 2, max = 50)  length of a text, or number of things in a list
@Min(1)  @Max(6)          smallest and largest whole number
@Email                    looks like an email address
@Pattern(regexp = "...")  the text matches a pattern
@PastOrPresent            a date that is today or earlier`,
      caption: 'They come from the package jakarta.validation.constraints. There are more, such as @Positive and @Future.',
    },
    {
      kind: 'text',
      heading: 'Patterns, in one minute',
      body: 'A [[pattern]] describes a text, sign by sign. Two pieces are enough for a start:\n\n- square brackets hold the signs that are allowed: `[0-9]` is one digit;\n- curly brackets say how many: `{13}` is exactly 13, and `{6,15}` is 6 to 15.\n\nSo `@Pattern(regexp = "[0-9]{13}")` wants exactly 13 digits. Inside the square brackets you can list more signs. `[0-9 ]` allows digits and spaces.\n\nFor email addresses, use `@Email`. A pattern of your own nearly always refuses real addresses.',
    },
    {
      kind: 'trace',
      heading: 'Try a pattern by hand',
      intro: 'Java can compare a text with a pattern without Spring. The method is called `matches`, and its answer is true or false. The whole text must fit.',
      language: 'java',
      code: `String postcode = "[0-9]{5}";
System.out.println("10115".matches(postcode));
System.out.println("1011".matches(postcode));
System.out.println("10a15".matches(postcode));`,
      steps: [
        { line: 1, say: 'The pattern is an ordinary text. It says: a digit, exactly 5 times.', vars: { postcode: '"[0-9]{5}"' } },
        { line: 2, say: 'Five digits. This fits.', vars: { postcode: '"[0-9]{5}"' }, out: 'true' },
        { line: 3, say: 'Only four digits. One is missing, so it does not fit.', vars: { postcode: '"[0-9]{5}"' }, out: 'false' },
        { line: 4, say: 'The length is right, but the letter a is not in the square brackets.', vars: { postcode: '"[0-9]{5}"' }, out: 'false' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Most rules say nothing about a missing value',
      body: '`@Email`, `@Size`, `@Min`, `@Pattern` and `@PastOrPresent` accept null. They mean: "**if** there is a value, it must look like this."\n\nThat is useful for optional values. If the value is required, add `@NotNull`, or `@NotBlank` for a text.',
    },
    {
      kind: 'text',
      heading: 'A number that may be missing',
      body: 'An `int` always holds a number. It cannot be null, so `@NotNull` on an `int` makes no sense.\n\nWhat happens when the JSON has no value for an `int`? Spring cannot even make the record. It answers 400 before it looks at any rule. The client never sees your message, and the other mistakes are not reported.\n\nUse the wrapper type `Integer` instead. It can hold null, so the record can be made. Then your rule decides.',
    },
    {
      kind: 'code',
      heading: 'Required, with your own message',
      language: 'java',
      code: `public record NewMember(
    @NotBlank(message = "Please tell us your name")
    @Size(max = 80, message = "This name is too long")
    String name,

    @NotNull(message = "Please tell us how many books you read a month")
    @Min(value = 0, message = "This cannot be less than 0")
    Integer booksPerMonth
) {}`,
      caption: 'Without a message you get a ready-made one, such as "must not be blank". With your own number and a message, the number is called value.',
    },
    {
      kind: 'code',
      heading: 'An object inside an object',
      language: 'java',
      code: `// File: Address.java
public record Address(
    @NotBlank String street,
    @Pattern(regexp = "[0-9]{5}", message = "A postcode has 5 digits") String postcode
) {}
// File: NewReader.java
public record NewReader(
    @NotBlank String name,
    @NotNull @Valid Address address
) {}`,
      caption: '`@Valid` on address says: go inside and check the rules there too. `@NotNull` says that there must be an address at all. You usually need both.',
    },
    {
      kind: 'trace',
      heading: 'What Spring does with your rules',
      intro: 'This is the idea, written by hand in plain Java. Notice that it does not stop at the first problem.',
      language: 'java',
      code: `record NewBook(String title, int year) {}

static List<String> check(NewBook book) {
    List<String> problems = new ArrayList<>();
    if (book.title().isBlank()) {
        problems.add("title: must not be blank");
    }
    if (book.year() < 1450) {
        problems.add("year: must be at least 1450");
    }
    return problems;
}

NewBook book = new NewBook(" ", 188);
List<String> problems = check(book);
System.out.println(problems.size());
System.out.println(problems.isEmpty() ? 201 : 400);`,
      steps: [
        { line: 14, say: 'A book comes in. Its title is only a space, and somebody forgot the last digit of the year.', vars: { book: 'NewBook[title= , year=188]' } },
        { line: 15, say: 'Before anything else happens, the book goes to the check.', vars: { book: 'NewBook[title= , year=188]' } },
        { line: 4, say: 'The list of problems starts empty.', vars: { problems: '[]' } },
        { line: 6, say: 'The title is blank, so the first problem goes into the list.', vars: { problems: '[title: must not be blank]' } },
        { line: 9, say: 'The check goes on. The year breaks a rule too.', vars: { problems: '[title: must not be blank, year: must be at least 1450]' } },
        { line: 11, say: 'Both problems go back together. The client can repair everything in one go.', vars: { problems: '[title: must not be blank, year: must be at least 1450]' } },
        { line: 16, say: 'There are two problems.', vars: { problems: '2 entries' }, out: '2' },
        { line: 17, say: 'The list is not empty, so the answer is 400. The real work never starts.', vars: { problems: '2 entries' }, out: '400' },
      ],
    },
    {
      kind: 'code',
      heading: 'Rules for a value in the address',
      language: 'java',
      code: `@RestController
public class ShelfController {

    @GetMapping("/shelves")
    public String shelf(@RequestParam @Min(1) @Max(40) int number) {
        return "This is shelf " + number;
    }
}`,
      caption: 'A single number or text needs no @Valid. The rule itself is enough. GET /shelves?number=41 gives 400.',
    },
    {
      kind: 'text',
      heading: 'Some rules need more than the request',
      body: 'Look at these two rules:\n\n- "The title must not be blank." You can check this with the request alone.\n- "A member may borrow at most 5 books." For this you must know the loans of the member.\n\nThe first rule belongs on the record. The second one needs data, so it belongs in the service. An annotation on a record should not go and look things up.\n\nAsk yourself: **can I decide this with only the form in my hand?** If yes, write it on the record.',
    },
    {
      kind: 'code',
      heading: 'A rule that belongs in the service',
      language: 'java',
      code: `// File: LoanRepository.java
public interface LoanRepository {

    int countFor(String member);

    void save(String member, String title);
}
// File: LoanService.java
@Service
public class LoanService {

    private final LoanRepository loans;

    public LoanService(LoanRepository loans) {
        this.loans = loans;
    }

    public void lend(String member, String title) {
        if (loans.countFor(member) >= 5) {
            throw new IllegalStateException(member + " already has 5 books");
        }
        loans.save(member, title);
    }
}`,
      caption: 'The service has to ask the repository before it can decide. No annotation on a form could do that. The next lesson turns an exception like this into a clear answer for the client.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Where is my message?',
      body: 'For now, the client only sees 400 and "Bad Request". Your messages do not travel yet.\n\nYou can already read them. Look in your editor, in the window where the app prints its lines. Search for `MethodArgumentNotValidException`, and then for `default message`. In the next lesson you send the messages to the client.',
    },
    {
      kind: 'callout',
      tone: 'insight',
      title: 'In a project of your own',
      body: 'The rules are a separate starter. On start.spring.io it is called **Validation**. In pom.xml it is `spring-boot-starter-validation`. The projects in this lesson already have it.',
    },
    {
      kind: 'summary',
      points: [
        'The server checks everything itself. Checks on the web page are only a help for visitors.',
        'Rules are annotations on the record: `@NotBlank`, `@Size`, `@Min`, `@Email` and others.',
        'Nothing is checked without `@Valid`: once at the parameter, and once at each object inside.',
        'Most rules accept a missing value. Add `@NotNull`, and use `Integer` instead of `int`.',
        'Rules that need other data belong in the service.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Writing the rules, but forgetting `@Valid`.', why: 'The annotations on the record are only notes. Without `@Valid` at the parameter, nobody reads them. There is no error message, and bad data simply gets in.', fix: 'Write `@Valid @RequestBody`. Then send one bad request to see the 400 with your own eyes.' },
    { mistake: 'Using only `@Email` for a required address.', why: 'A missing address is null, and `@Email` accepts null.', fix: 'Use both: `@NotBlank @Email`.' },
    { mistake: 'Leaving out `@Valid` on an object inside the record.', why: 'Spring checks the outer record and stops there. The rules of the inner record are never read.', fix: 'Write `@NotNull @Valid` in front of the inner object.' },
  ],
  realWorld: [
    'Job interviews for backend work often ask: "The frontend checks the form already. Why check again?" You know the answer now.',
    'Bots send thousands of nonsense forms to every public website, day and night. Good rules throw most of them out at the door.',
    'Teams read the rules on a record to learn what an API accepts. The rules are documentation that is always up to date.',
  ],
  activities: [
    {
      kind: 'match',
      id: 'which-rule',
      title: 'Which Rule Fits?',
      brief: 'A theatre takes bookings. Drop each wish on the rule that does the job.',
      difficulty: 2,
      xp: 60,
      hints: ['Ask first: can I decide this with only the form in my hand?', '`@Size` is about length. `@Max` is about the number itself.'],
      targets: [
        { id: 'notblank', label: '@NotBlank', detail: 'For a required text' },
        { id: 'max', label: '@Min and @Max', detail: 'For a number' },
        { id: 'size', label: '@Size', detail: 'For a length' },
        { id: 'valid', label: '@Valid', detail: 'For an object inside' },
        { id: 'service', label: 'Code in the service', detail: 'Needs other data' },
      ],
      cards: [
        { id: 'c1', label: 'Every booking has a name', targetId: 'notblank', wrongFeedback: 'The name is a text, and it must be there.' },
        { id: 'c2', label: 'One booking is for 1 to 8 people', targetId: 'max', wrongFeedback: 'The number of people is a whole number with a smallest and a largest value.' },
        { id: 'c3', label: 'A note has no more than 300 letters', targetId: 'size', wrongFeedback: 'This is about how long the text is.' },
        { id: 'c4', label: 'Seat B7 is still free tonight', targetId: 'service', wrongFeedback: 'The form cannot know this. You must look at the other bookings.' },
        { id: 'c5', label: 'The rules of the address inside the booking are checked', targetId: 'valid', wrongFeedback: 'The address has its own rules. Something must tell Spring to go inside.' },
        { id: 'c6', label: 'Nobody books the same show twice', targetId: 'service', wrongFeedback: 'You need the list of earlier bookings to decide this.' },
      ],
    },
    {
      kind: 'java',
      id: 'rules-by-hand',
      title: 'Warm-Up: Three Rules by Hand',
      brief: 'Write three small checks in plain Java: a pattern, a required text, and a value that may be missing. In the project after this one, annotations do the same work.',
      difficulty: 1,
      xp: 50,
      hints: [
        'For job 1, the pattern for exactly 4 digits is `"[0-9]{4}"`.',
        'For job 2, look for null first: `return name != null && !name.isBlank();`.',
        'For job 3, null is fine: `return pin == null || isPin(pin);`. With `||`, Java stops as soon as the first part is true.',
      ],
      starter: [
        {
          name: 'Rules.java',
          source: `class Rules {

    /** True for exactly 4 digits, such as "0451". */
    static boolean isPin(String text) {
        // 1. Write the pattern for exactly 4 digits between the quotes.
        return text.matches("");
    }

    /** Like @NotBlank: the name must be there, and it must not be blank. */
    static boolean isName(String name) {
        // 2. Give back true only if name is not null and not blank.
        return true;
    }

    /** Like @Pattern: a missing value is fine. If there is one, it must be a pin. */
    static boolean isOptionalPin(String pin) {
        // 3. Give back true if pin is null, or if it is a pin.
        return false;
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'Rules.java',
          source: `class Rules {

    /** True for exactly 4 digits, such as "0451". */
    static boolean isPin(String text) {
        return text.matches("[0-9]{4}");
    }

    /** Like @NotBlank: the name must be there, and it must not be blank. */
    static boolean isName(String name) {
        return name != null && !name.isBlank();
    }

    /** Like @Pattern: a missing value is fine. If there is one, it must be a pin. */
    static boolean isOptionalPin(String pin) {
        return pin == null || isPin(pin);
    }
}
`,
        },
      ],
      support: [
        { name: 'Main.java', source: `public class Main {
    public static void main(String[] args) {
        System.out.println("Pin 0451:    " + Rules.isPin("0451"));
        System.out.println("Pin 45:      " + Rules.isPin("45"));
        System.out.println("Name Mia:    " + Rules.isName("Mia"));
        System.out.println("Name blank:  " + Rules.isName("  "));
        System.out.println("No pin sent: " + Rules.isOptionalPin(null));
    }
}
` },
      ],
      tests: [
        { id: 't1', description: 'The text 0451 is a pin', assert: found('Rules.isPin("0451")', 'true for 0451', 'false for 0451') },
        { id: 't2', description: 'The texts 045, 04510 and 04a1 are not pins', assert: 'Check.same("false false false", Rules.isPin("045") + " " + Rules.isPin("04510") + " " + Rules.isPin("04a1"))' },
        { id: 't3', description: 'Mia is a name. A blank text and a missing value are not', assert: 'Check.same("Mia: true, blank: false, missing: false", "Mia: " + Rules.isName("Mia") + ", blank: " + Rules.isName("  ") + ", missing: " + Rules.isName(null))' },
        { id: 't4', description: 'An optional pin may be missing. If it is there, it must be right', assert: 'Check.same("missing: true, 0451: true, 45: false", "missing: " + Rules.isOptionalPin(null) + ", 0451: " + Rules.isOptionalPin("0451") + ", 45: " + Rules.isOptionalPin("45"))' },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'project',
      id: 'swim-sign-up',
      title: 'The Swimming Course',
      brief: 'A swimming pool takes sign-ups for its courses. At the moment it accepts everything. Write the rules.',
      difficulty: 3,
      xp: 120,
      folder: 'spring-validation',
      hints: [
        'Nothing is checked until `@Valid` stands in front of `@RequestBody` in the controller.',
        'The message goes into the brackets: `@NotBlank(message = "...")`.',
        '`@Email` and `@PastOrPresent` accept a missing value. Add a second rule for that.',
        'For the number of places you need three rules: `@NotNull`, `@Min` and `@Max`.',
        'The phone number: `@NotNull @Pattern(regexp = "[0-9 ]{6,15}")`. The contact itself needs `@NotNull @Valid`.',
      ],
      steps: [
        'Open the project and run `PoolApplication`. Open `http://localhost:8080/courses?month=5`, then the same address with month 13. The second one gives 500.',
        'In `SignUpController`, switch the rules on for the new sign-up.',
        'In `SignUp`: `swimmer` is required and has at most 40 letters. If it is missing or blank, the message is `Please give the name of the swimmer`',
        '`email` is required and must look like an email address.',
        '`places` is required and goes from 1 to 6. If it is missing, the message is `Please say how many places you need`',
        '`born` is required. The date must be today or earlier.',
        '`contact` is required. In `Contact`, `name` is required. `phone` is required and has 6 to 15 signs, only digits and spaces.',
        'In `SignUpController`, `GET /courses?month=5` must only accept months from 1 to 12. Then start the app again.',
        'Write `{}` into a file `signup.json` and send it with curl to `http://localhost:8080/sign-ups`, as in the lesson about JSON. The rules must refuse this empty sign-up with 400.',
        'Open `http://localhost:8080/courses?month=13` again. The 500 has become 400. Then come back here and check the project.',
      ],
      starter: [
        pom('swimming-pool', ['validation']),
        application('pool'),
        {
          name: `${poolDir}/Contact.java`,
          source: `package com.example.pool;

/** The person we call when something happens. */
public record Contact(
    // 6. The name is required.
    String name,

    // 7. Required, 6 to 15 signs, only digits and spaces.
    String phone
) {}
`,
        },
        {
          name: `${poolDir}/SignUp.java`,
          source: `package com.example.pool;

import java.time.LocalDate;

public record SignUp(
    // 2. Required, at most 40 letters, with your own message.
    String swimmer,

    // 3. Required, and it must look like an email address.
    String email,

    // 4. Required, from 1 to 6, with your own message if it is missing.
    Integer places,

    // 5. Required. Nobody is born tomorrow.
    LocalDate born,

    // 6. Required. The rules inside Contact must be checked too.
    Contact contact
) {}
`,
        },
        {
          name: `${poolDir}/SignUpController.java`,
          source: `package com.example.pool;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class SignUpController {

    private final SignUpService signUps;

    public SignUpController(SignUpService signUps) {
        this.signUps = signUps;
    }

    // 1. Nobody reads the rules yet. Switch them on.
    @PostMapping("/sign-ups")
    @ResponseStatus(HttpStatus.CREATED)
    public SignUp add(@RequestBody SignUp signUp) {
        return signUps.add(signUp);
    }

    // 8. Only the months 1 to 12 exist.
    @GetMapping("/courses")
    public String courses(@RequestParam int month) {
        return signUps.courseIn(month);
    }
}
`,
        },
        {
          name: `${poolDir}/SignUpService.java`,
          source: `package com.example.pool;

import java.time.Month;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import org.springframework.stereotype.Service;

/** Finished. Because of your rules, it can rely on the data it gets. */
@Service
public class SignUpService {

    private final List<SignUp> all = new CopyOnWriteArrayList<>();

    public SignUp add(SignUp signUp) {
        all.add(signUp);
        return signUp;
    }

    public String courseIn(int month) {
        return "The next course starts on the first Monday of " + Month.of(month);
    }
}
`,
        },
      ],
      checks: [requestCheck('pool', 'SignUpCheck', ['java.time.LocalDate', 'java.util.List', 'org.springframework.validation.FieldError', 'org.springframework.web.bind.MethodArgumentNotValidException'], `
static final String GOOD_CONTACT = "{\\"name\\": \\"Rosa\\", \\"phone\\": \\"0660 123 456\\"}";

@Test
void acceptsAGoodSignUp() {
    good("a sign-up that follows every rule", signUp("\\"Mia\\"", "\\"mia@example.com\\"", "2", "\\"2015-05-20\\"", GOOD_CONTACT));
    good("a swimmer with exactly 40 letters", signUp("\\"" + "a".repeat(40) + "\\"", "\\"mia@example.com\\"", "1", "\\"2015-05-20\\"", GOOD_CONTACT));
    good("6 places and a baby born today", signUp("\\"Mia\\"", "\\"mia@example.com\\"", "6", "\\"" + LocalDate.now() + "\\"", GOOD_CONTACT));
}

@Test
void wantsASwimmer() {
    bad("swimmer", "a blank swimmer", "Please give the name of the swimmer", signUp("\\"  \\"", "\\"mia@example.com\\"", "2", "\\"2015-05-20\\"", GOOD_CONTACT));
    bad("swimmer", "a missing swimmer", "Please give the name of the swimmer", signUp("null", "\\"mia@example.com\\"", "2", "\\"2015-05-20\\"", GOOD_CONTACT));
    bad("swimmer", "a swimmer with 41 letters", null, signUp("\\"" + "a".repeat(41) + "\\"", "\\"mia@example.com\\"", "2", "\\"2015-05-20\\"", GOOD_CONTACT));
}

@Test
void wantsAnEmail() {
    bad("email", "the email address mia-at-home", null, signUp("\\"Mia\\"", "\\"mia-at-home\\"", "2", "\\"2015-05-20\\"", GOOD_CONTACT));
    bad("email", "a missing email address", null, signUp("\\"Mia\\"", "null", "2", "\\"2015-05-20\\"", GOOD_CONTACT));
    bad("email", "an empty email address", null, signUp("\\"Mia\\"", "\\"\\"", "2", "\\"2015-05-20\\"", GOOD_CONTACT));
}

@Test
void wantsPlaces() {
    bad("places", "a missing number of places", "Please say how many places you need", signUp("\\"Mia\\"", "\\"mia@example.com\\"", "null", "\\"2015-05-20\\"", GOOD_CONTACT));
    bad("places", "0 places", null, signUp("\\"Mia\\"", "\\"mia@example.com\\"", "0", "\\"2015-05-20\\"", GOOD_CONTACT));
    bad("places", "7 places", null, signUp("\\"Mia\\"", "\\"mia@example.com\\"", "7", "\\"2015-05-20\\"", GOOD_CONTACT));
}

@Test
void wantsABirthday() {
    bad("born", "a missing birthday", null, signUp("\\"Mia\\"", "\\"mia@example.com\\"", "2", "null", GOOD_CONTACT));
    bad("born", "a birthday next week", null, signUp("\\"Mia\\"", "\\"mia@example.com\\"", "2", "\\"" + LocalDate.now().plusDays(7) + "\\"", GOOD_CONTACT));
}

@Test
void checksTheContact() {
    bad("contact", "a missing contact", null, withContact("null"));
    bad("contact.name", "a contact with a blank name", null, withContact("{\\"name\\": \\"\\", \\"phone\\": \\"0660 123 456\\"}"));
    bad("contact.phone", "a contact without a phone number", null, withContact("{\\"name\\": \\"Rosa\\"}"));
    bad("contact.phone", "the phone number 'call me later'", null, withContact("{\\"name\\": \\"Rosa\\", \\"phone\\": \\"call me later\\"}"));
    bad("contact.phone", "the phone number 12345, which is too short", null, withContact("{\\"name\\": \\"Rosa\\", \\"phone\\": \\"12345\\"}"));
}

@Test
void checksTheMonth() {
    status("GET /courses?month=1", get("/courses?month=1"), 200);
    status("GET /courses?month=12", get("/courses?month=12"), 200);
    status("GET /courses?month=0", get("/courses?month=0"), 400);
    status("GET /courses?month=13", get("/courses?month=13"), 400);
}

String withContact(String contact) {
    return signUp("\\"Mia\\"", "\\"mia@example.com\\"", "2", "\\"2015-05-20\\"", contact);
}

String signUp(String swimmer, String email, String places, String born, String contact) {
    return "{\\"swimmer\\": " + swimmer + ", \\"email\\": " + email + ", \\"places\\": " + places + ", \\"born\\": " + born + ", \\"contact\\": " + contact + "}";
}

void good(String what, String json) {
    status("POST /sign-ups with " + what, post("/sign-ups", json), 201);
}

void bad(String field, String what, String message, String json) {
    MvcTestResult answer = post("/sign-ups", json);
    status("POST /sign-ups with " + what, answer, 400);
    Exception reason = answer.getMvcResult().getResolvedException();
    assertThat(reason).as("Your rules for " + field + " should refuse " + what + ". The request failed before the rules were checked. Did you change a type?").isInstanceOf(MethodArgumentNotValidException.class);
    List<FieldError> errors = ((MethodArgumentNotValidException) reason).getBindingResult().getFieldErrors();
    assertThat(errors).as("The value that breaks a rule, for " + what).extracting(FieldError::getField).contains(field);
    if (message != null) assertThat(errors).as("The message for " + what).extracting(FieldError::getDefaultMessage).contains(message);
}`)],
      tests: [
        { id: 'acceptsAGoodSignUp', description: 'A good sign-up is accepted with 201' },
        { id: 'wantsASwimmer', description: 'The name of the swimmer is required, with your message, and has at most 40 letters' },
        { id: 'wantsAnEmail', description: 'A real email address is required' },
        { id: 'wantsPlaces', description: 'The number of places is required, with your message, and goes from 1 to 6' },
        { id: 'wantsABirthday', description: 'A birthday is required, and it is not in the future' },
        { id: 'checksTheContact', description: 'The contact is required, and its own rules are checked' },
        { id: 'checksTheMonth', description: '`GET /courses` only accepts the months 1 to 12' },
      ],
      solution: [
        {
          name: `${poolDir}/Contact.java`,
          source: `package com.example.pool;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

/** The person we call when something happens. */
public record Contact(
    @NotBlank
    String name,

    @NotNull
    @Pattern(regexp = "[0-9 ]{6,15}", message = "Use 6 to 15 digits and spaces")
    String phone
) {}
`,
        },
        {
          name: `${poolDir}/SignUp.java`,
          source: `package com.example.pool;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record SignUp(
    @NotBlank(message = "Please give the name of the swimmer")
    @Size(max = 40)
    String swimmer,

    @NotBlank
    @Email
    String email,

    @NotNull(message = "Please say how many places you need")
    @Min(1)
    @Max(6)
    Integer places,

    @NotNull
    @PastOrPresent
    LocalDate born,

    @NotNull
    @Valid
    Contact contact
) {}
`,
        },
        {
          name: `${poolDir}/SignUpController.java`,
          source: `package com.example.pool;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class SignUpController {

    private final SignUpService signUps;

    public SignUpController(SignUpService signUps) {
        this.signUps = signUps;
    }

    @PostMapping("/sign-ups")
    @ResponseStatus(HttpStatus.CREATED)
    public SignUp add(@Valid @RequestBody SignUp signUp) {
        return signUps.add(signUp);
    }

    @GetMapping("/courses")
    public String courses(@RequestParam @Min(1) @Max(12) int month) {
        return signUps.courseIn(month);
    }
}
`,
        },
      ],
      solutionAfterAttempts: 4,
    },
    {
      kind: 'quiz',
      id: 'quiz',
      title: 'Checking Input',
      brief: 'Find out which bad requests get in, and why.',
      difficulty: 3,
      xp: 90,
      hints: ['Rules without `@Valid` are only notes.', 'Ask for every rule: what does it say about null?'],
      passThreshold: 0.75,
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading', prompt: 'A client sends a book with an empty title. The title has the rule `@NotBlank`. What happens?', codeLanguage: 'java',
          code: `@PostMapping("/books")
public NewBook add(@RequestBody NewBook book) {
    return book;
}`,
          options: [
            { id: 'a', text: 'The client gets 400', feedback: 'It would, if somebody told Spring to check the rules. Look at the parameter.' },
            { id: 'b', text: 'The app does not start', feedback: 'Spring does not warn you about this. That makes the mistake dangerous.' },
            { id: 'c', text: 'The book is accepted, because `@Valid` is missing' },
          ],
          correct: ['c'], explanation: 'The rules are there, but nobody reads them. `@Valid` in front of the parameter switches them on.',
        },
        {
          id: 'q2', type: 'choice', style: 'concept', prompt: 'A web page already checks its form with JavaScript. Why must the server check again?',
          options: [
            { id: 'a', text: 'Because anyone can send a request without the page' },
            { id: 'b', text: 'Because JavaScript cannot check texts', feedback: 'It can, and it helps visitors. But it can be skipped.' },
            { id: 'c', text: 'Because the server is faster', feedback: 'Speed is not the reason. The page can simply be left out.' },
          ],
          correct: ['a'], explanation: 'The server is the only place that every request has to pass.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading', prompt: 'Which requests are refused? The value is written as `@Email String email`, and `@Valid` is there.',
          options: [
            { id: 'a', text: 'A request with "email": "hello"' },
            { id: 'b', text: 'A request without any email', feedback: '`@Email` accepts a missing value. Only `@NotBlank` or `@NotNull` would refuse it.' },
            { id: 'c', text: 'Both of them', feedback: 'A missing value gets through, because `@Email` accepts null.' },
            { id: 'd', text: 'None of them', feedback: '"hello" has no @ sign, so it does not look like an address.' },
          ],
          correct: ['a'], explanation: 'Most rules only look at a value that is there. For a required address, write `@NotBlank @Email`.',
        },
        {
          id: 'q4', type: 'fill', style: 'fill-gap', prompt: 'The number of guests is required. A missing number should give your own message. Which type belongs here?', codeLanguage: 'java',
          code: `public record Booking(
    @NotNull(message = "How many guests?") ____ guests
) {}`,
          accept: ['Integer'], explanation: 'An `int` cannot be null. With `Integer` the record can be made, and then your rule finds the missing value.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario', prompt: 'An order has an address inside. The street has `@NotBlank`. Still, orders with an empty street are accepted. What is missing?', codeLanguage: 'java',
          code: `public record Order(@NotBlank String item, @NotNull Address address) {}
public record Address(@NotBlank String street) {}`,
          options: [
            { id: 'a', text: '`@NotNull` in front of street', feedback: '`@NotBlank` already refuses null. The rule is fine, but nobody reads it.' },
            { id: 'b', text: '`@Valid` in front of address' },
            { id: 'c', text: '`@Size` in front of address', feedback: 'An address has no length. The rules inside it must be checked.' },
          ],
          correct: ['b'], explanation: 'Without `@Valid`, Spring checks only that there is an address. It does not go inside.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario', prompt: 'Which of these rules belongs in the service?',
          options: [
            { id: 'a', text: 'A comment has at most 500 letters', feedback: 'You can see this from the request alone, so it fits on the record.' },
            { id: 'b', text: 'The year is not smaller than 1450', feedback: 'The request alone is enough to decide this.' },
            { id: 'c', text: 'The email address is not used by another member' },
          ],
          correct: ['c'], explanation: 'For this rule you have to look at the other members. The service can do that.',
        },
      ],
    },
  ],
  masteryRequires: ['swim-sign-up', 'quiz'],
};

/* ================================================================== */
/* spring.errors                                                        */
/* ================================================================== */

const bakeryDir = mainDir('bakery');

const errors: Lesson = {
  estimatedMinutes: 75,
  objectives: [
    { id: 'o1', text: 'Choose an honest status code: 400, 404, 409 or 500.' },
    { id: 'o2', text: 'Turn your own exceptions into answers, in one place for the whole app.' },
    { id: 'o3', text: 'Answer with a problem detail that helps the person who reads it.' },
    { id: 'o4', text: 'Tell the client which values were wrong, and why.' },
    { id: 'o5', text: 'Keep inner details away from clients, and write them down for your team.' },
  ],
  newTerms: [
    { term: 'problem detail', plain: 'A standard shape for error answers in JSON, with a title, a status and a detail.', concept: 'problem-details' },
    { term: 'exception handler', plain: 'A method that turns one kind of exception into an answer.' },
    { term: 'conflict', plain: 'The request is fine, but it does not fit what is stored at the moment. Its status code is 409.' },
    { term: 'stack trace', plain: 'The list of methods that were running when an exception happened. Java prints it below the message.', concept: 'stack-trace' },
    { term: 'log', plain: 'The lines that a running app writes about what it did. Only your team reads them.', concept: 'logging' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'The counter of a repair shop',
      intro: 'You bring your bike to a repair shop, and something goes wrong in the workshop. The person at the counter comes to you with a clear, short message.',
      pairs: [
        { icon: '🔧', everyday: 'The mechanic shouts: "This cannot be done!"', idea: 'Your service throws an exception' },
        { icon: '🙋', everyday: 'The person at the counter, who finds the right words', idea: 'The [[exception handler]]: it turns the exception into an answer' },
        { icon: '📄', everyday: 'The note you get: "We have no tyres in this size"', idea: 'A [[problem detail]]: status, title and a useful sentence' },
        { icon: '📓', everyday: 'The workshop diary with all the details', idea: 'The [[log]]. Customers never see it' },
      ],
      limits: 'A person at the counter can handle a new kind of trouble without help. Your app only has good words for the exceptions that you thought of.',
    },
    {
      kind: 'text',
      heading: 'What happens without your help',
      body: 'Somebody asks for book 99, and there is no such book. Your service throws an exception. You wrote no code for it, so Spring Boot answers **500 Internal Server Error**.\n\nThat is not honest. 500 means: "The server is broken." But the server is fine. The book does not exist, and the client asked for the wrong number.\n\nA client acts on the code. With 500, it may try again and again. With 404, it can tell the user that the book is gone.',
    },
    {
      kind: 'code',
      heading: 'Four codes for most errors',
      language: 'text',
      code: `400 Bad Request     The request itself is wrong. Repair it, then send it again.
404 Not Found       The thing you ask for does not exist.
409 Conflict        The request is fine, but it does not fit right now.
500 Server Error    We made a mistake. You cannot repair this.`,
      caption: 'Codes that start with 4 say: change something in the request. Codes that start with 5 say: it is our fault.',
    },
    {
      kind: 'text',
      heading: '400 or 409?',
      body: 'These two are easy to mix up. Ask yourself: **could the same request work tomorrow?**\n\n- "The title is empty." It will still be empty tomorrow. That is 400.\n- "All copies are lent out." Tomorrow, somebody may bring one back. That is a [[conflict]], so 409.',
    },
    {
      kind: 'code',
      heading: 'Give the problem a name',
      language: 'java',
      code: `// File: BookNotFoundException.java
public class BookNotFoundException extends RuntimeException {

    public BookNotFoundException(long id) {
        super("There is no book with id " + id);
    }
}
// File: NoCopyLeftException.java
public class NoCopyLeftException extends RuntimeException {

    public NoCopyLeftException(String title) {
        super("All copies of " + title + " are lent out");
    }
}`,
      caption: 'One small class for each kind of trouble. The service throws them, and it needs to know nothing about HTTP.',
    },
    {
      kind: 'code',
      heading: 'The short way: a note on the exception',
      language: 'java',
      code: `@ResponseStatus(HttpStatus.NOT_FOUND)
public class MemberNotFoundException extends RuntimeException {
}`,
      caption: 'Now this exception gives 404. That is quick, but the client gets no useful sentence. Also, the status codes now hide in many classes.',
    },
    {
      kind: 'code',
      heading: 'The better way: one class for all errors',
      language: 'java',
      code: `@RestControllerAdvice
public class ErrorAnswers {

    @ExceptionHandler(BookNotFoundException.class)
    public ProblemDetail notFound(BookNotFoundException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, e.getMessage());
    }

    @ExceptionHandler(NoCopyLeftException.class)
    public ProblemDetail noCopyLeft(NoCopyLeftException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, e.getMessage());
    }
}`,
      caption: '`@RestControllerAdvice` says: this class helps all controllers. `@ExceptionHandler` says which exception the method takes care of. You choose the names of the class and the methods.',
    },
    {
      kind: 'sequence',
      heading: 'From exception to answer',
      intro: 'A client asks for a book that does not exist. Follow the exception.',
      lanes: [
        { id: 'client', label: 'Client', icon: '🌐' },
        { id: 'spring', label: 'Spring', icon: '🍃' },
        { id: 'controller', label: 'BookController', icon: '📖' },
        { id: 'service', label: 'BookService', icon: '⚙️' },
        { id: 'errors', label: 'ErrorAnswers', icon: '🙋' },
      ],
      steps: [
        { from: 'client', to: 'spring', label: 'GET /books/99', note: 'There are only a few books, and none has the number 99.' },
        { from: 'spring', to: 'controller', label: 'book(99)', note: 'Spring calls the method for this address.' },
        { from: 'controller', to: 'service', label: 'find(99)', note: 'The controller asks the service. It has no if and no try.' },
        { from: 'service', to: 'spring', label: 'BookNotFoundException', note: 'The service throws. The controller does not catch it, so it goes on to Spring.', tone: 'bad' },
        { from: 'spring', to: 'errors', label: 'notFound(e)', note: 'Spring looks for a method that takes care of this exception. It finds yours and calls it.' },
        { from: 'errors', to: 'spring', label: 'ProblemDetail 404', note: 'Your method chooses the status code and the words.' },
        { from: 'spring', to: 'client', label: '404 Not Found', note: 'The client gets an honest code and a sentence that helps.', tone: 'good' },
      ],
    },
    {
      kind: 'code',
      heading: 'What the client gets',
      language: 'http',
      code: `HTTP/1.1 404
Content-Type: application/problem+json

{
  "title": "Not Found",
  "status": 404,
  "detail": "There is no book with id 99"
}`,
      caption: 'This shape is a web standard called problem details. Many tools and clients already know it. You choose the status and the detail, and Spring adds the title.',
    },
    {
      kind: 'trace',
      heading: 'The idea without Spring',
      intro: 'Here is the same journey in plain Java. The method `answer` plays the part of Spring.',
      language: 'java',
      code: `class NotFound extends RuntimeException {
    NotFound(String message) { super(message); }
}

static String find(int id) {
    if (id != 1) throw new NotFound("There is no book with id " + id);
    return "Heidi";
}

static String answer(int id) {
    try {
        return "200 " + find(id);
    } catch (NotFound e) {
        return "404 " + e.getMessage();
    }
}

System.out.println(answer(1));
System.out.println(answer(99));`,
      steps: [
        { line: 18, say: 'The first request asks for book 1.', vars: { id: '1' } },
        { line: 7, say: 'This book exists, so `find` gives back its title.', vars: { id: '1' } },
        { line: 12, say: 'Nothing went wrong. The answer is 200 with the title.', vars: { id: '1' }, out: '200 Heidi' },
        { line: 19, say: 'The second request asks for book 99.', vars: { id: '99' } },
        { line: 6, say: 'There is no such book. `find` stops here and throws.', vars: { id: '99' } },
        { line: 13, say: 'The exception leaves `find` and is caught here, one level up.', vars: { id: '99', e: 'NotFound' } },
        { line: 14, say: 'Now there is a clear answer. With Spring, this part is your `@ExceptionHandler` method.', vars: { id: '99', e: 'NotFound' }, out: '404 There is no book with id 99' },
      ],
    },
    {
      kind: 'code',
      heading: 'Say which values were wrong',
      language: 'java',
      code: `import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;

@RestControllerAdvice
public class InputErrors {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ProblemDetail badInput(MethodArgumentNotValidException e) {
        Map<String, String> errors = new TreeMap<>();
        for (FieldError error : e.getFieldErrors()) {
            errors.put(error.getField(), error.getDefaultMessage());
        }
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "Some values are not right.");
        problem.setProperty("errors", errors);
        return problem;
    }
}`,
      caption: 'When a rule after `@Valid` is broken, Spring throws this exception. It knows every field and every message. With `setProperty` you add a part of your own to the answer.',
    },
    {
      kind: 'text',
      heading: 'The same method, line by line',
      body: '- `e.getFieldErrors()` gives a list with one entry for each broken rule.\n- `error.getField()` is the name of the value, such as year.\n- `error.getDefaultMessage()` is the message. If you wrote one on the rule, you get yours.\n- The `TreeMap` collects them, sorted by name.\n- `setProperty("errors", errors)` puts the whole map into the answer, under the name errors.\n\nYou can copy this method into nearly every project. Only the words of the detail change.',
    },
    {
      kind: 'code',
      heading: 'Now a web page can help its visitor',
      language: 'http',
      code: `HTTP/1.1 400
Content-Type: application/problem+json

{
  "title": "Bad Request",
  "status": 400,
  "detail": "Some values are not right.",
  "errors": {
    "title": "Please give the book a title",
    "year": "must be greater than or equal to 1450"
  }
}`,
      caption: 'The page can show each message next to the right box. All mistakes arrive together.',
    },
    {
      kind: 'callout',
      tone: 'insight',
      title: 'Two more exceptions you will meet',
      body: 'A broken rule on a single parameter, such as `@Min(1) int number`, throws `HandlerMethodValidationException`. JSON that cannot be read throws `HttpMessageNotReadableException`.\n\nSpring already answers 400 for both of them. You only need a method for them when you want better words.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Never send the inside of your app',
      body: 'Look at this message: `Cannot read C:/library/members.txt`. It tells a stranger how your server is built. Attackers collect such details.\n\nSo never send the text of an **unexpected** exception, and never send its [[stack trace]]. Send one friendly sentence, and write the details into the log.\n\n`e.getMessage()` is only safe for your own exceptions, because you wrote their messages for clients.',
    },
    {
      kind: 'code',
      heading: 'A polite answer outside, the full story inside',
      language: 'java',
      code: `// File: StorageException.java
public class StorageException extends RuntimeException {

    public StorageException(String message, Throwable cause) {
        super(message, cause);
    }
}
// File: StorageErrors.java
@RestControllerAdvice
public class StorageErrors {

    private static final Logger log = LoggerFactory.getLogger(StorageErrors.class);

    @ExceptionHandler(StorageException.class)
    public ProblemDetail storage(StorageException e) {
        log.error("The storage failed", e);
        return ProblemDetail.forStatusAndDetail(HttpStatus.INTERNAL_SERVER_ERROR, "Something went wrong here. Please try again later.");
    }
}`,
      caption: 'The Logger from the package org.slf4j writes a line with the time and the name of the class. Give it the exception as the last value. Then the log also holds the full stack trace.',
    },
    {
      kind: 'text',
      heading: 'What is new in this code',
      body: '- `LoggerFactory.getLogger(StorageErrors.class)` makes a logger that carries the name of this class. So each line in the [[log]] says where it comes from.\n- `private static final` means: one logger for the class, and it never changes.\n- `log.error("...", e)` writes your sentence, and then the whole exception with its [[stack trace]].\n- `Throwable cause` is the exception that came first. `Throwable` is the type above all exceptions, so any of them fits. Hand it to `super`, and the log shows both.',
    },
    {
      kind: 'text',
      heading: 'And everything you did not think of?',
      body: 'Some exceptions are real mistakes in your code, such as a `NullPointerException`. You do not have to do anything for them.\n\nSpring Boot answers 500 without any details, and it writes the whole exception into the log. That is exactly what you want.\n\nSo write methods for the exceptions you **expect**. Leave the rest to Spring Boot.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Careful with "catch everything"',
      body: 'You will see `@ExceptionHandler(Exception.class)` on the internet. It catches far more than you think.\n\nSpring uses exceptions for its own answers too. An unknown address or broken JSON would now land in your method. Your app would answer 500 where 404 or 400 is right.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'The same shape for Spring\'s own errors',
      body: 'An unknown address still gets an answer in an older shape. The setting `spring.mvc.problemdetails.enabled=true` in application.properties gives those errors the new shape too.\n\nOne catch: then Spring\'s own method for broken rules comes first, and your list of errors is gone. Put `@Order(Ordered.HIGHEST_PRECEDENCE)` on your class with the error methods. Then yours comes first.',
    },
    {
      kind: 'summary',
      points: [
        'Use 400 for a wrong request, 404 for a missing thing, 409 for a conflict and 500 for your own mistake.',
        'The service throws exceptions with good names. It knows nothing about HTTP.',
        'One class with `@RestControllerAdvice` turns exceptions into answers for the whole app.',
        'A `ProblemDetail` gives a status and a helpful sentence. Add the wrong fields for bad input.',
        'Clients never see stack traces or inner details. Those belong in the log.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Answering 200 with an error text inside.', why: 'Programs read the status code first. They see 200, believe that all went well, and carry on with wrong data.', fix: 'Throw an exception and choose an honest status code for it.' },
    { mistake: 'Writing try and catch in every controller method.', why: 'The same lines stand in twenty places. Sooner or later, one of them is different or missing.', fix: 'Let the exception go through the controller. Take care of it once, in the class with `@RestControllerAdvice`.' },
    { mistake: 'Sending `e.getMessage()` of any exception to the client.', why: 'The message of a foreign exception can hold file names, addresses of servers or even passwords.', fix: 'Send your own sentence. Give the exception to the logger.' },
  ],
  realWorld: [
    'Attackers send broken requests on purpose and read the error messages. A stack trace tells them which libraries and versions you use.',
    'Big companies publish their error answers as part of their API. Payment services even give each problem a page of its own.',
    'When a customer calls with a problem, the support team looks at the time of the error in the log. There they find the whole story.',
  ],
  activities: [
    {
      kind: 'match',
      id: 'which-status',
      title: 'Which Status Code?',
      brief: 'A ticket shop for concerts answers its clients. Drop each case on the honest status code.',
      difficulty: 2,
      xp: 60,
      hints: ['Could the same request work tomorrow? Then it may be a conflict.', 'Whose mistake is it: the one of the client, or ours?'],
      targets: [
        { id: 's400', label: '400 Bad Request' },
        { id: 's404', label: '404 Not Found' },
        { id: 's409', label: '409 Conflict' },
        { id: 's500', label: '500 Internal Server Error' },
      ],
      cards: [
        { id: 'c1', label: 'GET /concerts/812, but there is no concert 812', targetId: 's404', wrongFeedback: 'The address asks for a thing that does not exist.' },
        { id: 'c2', label: 'An order for -3 tickets', targetId: 's400', wrongFeedback: 'This number will never be right. The request itself is wrong.' },
        { id: 'c3', label: 'An order for a concert that is sold out', targetId: 's409', wrongFeedback: 'The order is written correctly. It does not fit what is left at the moment.' },
        { id: 'c4', label: 'A NullPointerException in your own code', targetId: 's500', wrongFeedback: 'The client did nothing wrong. It is a mistake in the server.' },
        { id: 'c5', label: 'The JSON has a bracket too few', targetId: 's400', wrongFeedback: 'The server cannot read this request. The client must repair it.' },
        { id: 'c6', label: 'Seat A1 was sold to somebody else a second ago', targetId: 's409', wrongFeedback: 'The same request was fine a minute earlier. Only the situation has changed.' },
      ],
    },
    {
      kind: 'java',
      id: 'ticket-answers',
      title: 'Warm-Up: One Place for All Problems',
      brief: 'A ticket shop throws an exception whenever something goes wrong. Write the one method that turns each exception into an honest answer. This is plain Java, without Spring.',
      difficulty: 1,
      xp: 50,
      hints: [
        'For job 1, glue the code and the message together: `return "404 " + e.getMessage();`.',
        'For job 2, write a second `catch` between the two others: `} catch (SoldOutException e) {`. Its answer begins with 409.',
        'If Java says that the exception "has already been caught", your new `catch` stands too low. `RuntimeException` catches everything, so it must come last.',
        'For job 3, give back only your own sentence: `return "500 Please try again later.";`.',
      ],
      starter: [
        {
          name: 'Answers.java',
          source: `class Answers {

    /** The answer for somebody who wants a ticket for this concert. */
    static String buy(int concert) {
        try {
            return "200 " + TicketShop.buy(concert);
        } catch (ConcertNotFoundException e) {
            // 1. Give back the code 404, a space and the message of the exception.
            return "200 Sorry";

        // 2. Write a catch for SoldOutException here. Its code is 409,
        //    again with a space and the message.

        } catch (RuntimeException e) {
            // The log is only for the team. This line is right.
            System.out.println("LOG: " + e.getMessage());
            // 3. This tells strangers too much. Give back: 500 Please try again later.
            return "500 " + e.getMessage();
        }
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'Answers.java',
          source: `class Answers {

    /** The answer for somebody who wants a ticket for this concert. */
    static String buy(int concert) {
        try {
            return "200 " + TicketShop.buy(concert);
        } catch (ConcertNotFoundException e) {
            return "404 " + e.getMessage();
        } catch (SoldOutException e) {
            return "409 " + e.getMessage();
        } catch (RuntimeException e) {
            // The log is only for the team. This line is right.
            System.out.println("LOG: " + e.getMessage());
            return "500 Please try again later.";
        }
    }
}
`,
        },
      ],
      support: [
        { name: 'TicketShop.java', source: `/** Finished. It knows the rules, but no status codes. */
class TicketShop {

    static String buy(int concert) {
        if (concert == 1) {
            return "Your ticket for the jazz night";
        }
        if (concert == 2) {
            throw new SoldOutException("The rock night is sold out");
        }
        if (concert == 3) {
            // A problem that nobody expected
            throw new IllegalStateException("Cannot read C:/shop/passwords.txt");
        }
        throw new ConcertNotFoundException("There is no concert " + concert);
    }
}
` },
        { name: 'ConcertNotFoundException.java', source: `class ConcertNotFoundException extends RuntimeException {

    ConcertNotFoundException(String message) {
        super(message);
    }
}
` },
        { name: 'SoldOutException.java', source: `class SoldOutException extends RuntimeException {

    SoldOutException(String message) {
        super(message);
    }
}
` },
        { name: 'Main.java', source: `public class Main {
    public static void main(String[] args) {
        for (int concert = 1; concert <= 4; concert++) {
            System.out.println("Concert " + concert + ": " + Answers.buy(concert));
        }
    }
}
` },
      ],
      tests: [
        { id: 't1', description: 'A good request still gives 200', assert: 'Check.same("200 Your ticket for the jazz night", Answers.buy(1))' },
        { id: 't2', description: 'An unknown concert gives 404 with the message', assert: 'Check.same("404 There is no concert 4", Answers.buy(4))' },
        { id: 't3', description: 'A sold out concert gives 409 with the message', assert: 'Check.same("409 The rock night is sold out", Answers.buy(2))' },
        { id: 't4', description: 'An unexpected problem gives 500 and gives nothing away', assert: 'Check.same("500 Please try again later.", Answers.buy(3))' },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'project',
      id: 'bakery-errors',
      title: 'The Bakery Says Sorry',
      brief: 'A bakery takes orders for cakes. Whenever something goes wrong, its app answers 500, or even gives away secrets. Teach it better manners.',
      difficulty: 3,
      xp: 140,
      folder: 'spring-errors',
      hints: [
        'Make a class `ErrorAnswers` next to the other classes, and put `@RestControllerAdvice` on it.',
        'Each method needs `@ExceptionHandler` with the exception, for example `@ExceptionHandler(CakeNotFoundException.class)`.',
        '`ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, e.getMessage())` makes the whole answer.',
        'For wrong values, look at the code block "Say which values were wrong". You can use it nearly as it is.',
        'In the controller, the method for the recipe only needs one line: `return cakes.recipe(number);`',
      ],
      steps: [
        'Open the project and run `BakeryApplication`. Open `http://localhost:8080/cakes/1`, then `http://localhost:8080/cakes/99`. The second one gives 500.',
        'Open `http://localhost:8080/cakes/1/recipe`. Everybody can now read where the bakery keeps its files.',
        'Make a class `ErrorAnswers` that helps all controllers.',
        '`CakeNotFoundException` becomes 404. The detail is the message of the exception.',
        '`SoldOutException` becomes 409. The detail is the message of the exception.',
        'Broken rules in an order become 400. Add a property `errors` with the name of each wrong field and its message.',
        'In `CakeController`, remove the `try` and `catch` from the method for the recipe.',
        '`StorageException` becomes 500 with the detail `The recipe cannot be shown right now.` Write the exception into the log with a `Logger`.',
        'Start the app again and open the addresses once more. Then come back here and check the project.',
      ],
      starter: [
        pom('bakery', ['validation']),
        application('bakery'),
        {
          name: `${bakeryDir}/Cake.java`,
          source: `package com.example.bakery;

/** left: how many pieces can still be ordered today. */
public record Cake(long number, String name, int left) {}
`,
        },
        {
          name: `${bakeryDir}/NewOrder.java`,
          source: `package com.example.bakery;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record NewOrder(
    @NotBlank(message = "Please tell us your name")
    String customer,

    @NotNull(message = "How many pieces would you like?")
    @Min(value = 1, message = "Order at least 1 piece")
    @Max(value = 20, message = "For more than 20 pieces, please call us")
    Integer pieces
) {}
`,
        },
        {
          name: `${bakeryDir}/CakeNotFoundException.java`,
          source: `package com.example.bakery;

public class CakeNotFoundException extends RuntimeException {

    public CakeNotFoundException(long number) {
        super("There is no cake with number " + number);
    }
}
`,
        },
        {
          name: `${bakeryDir}/SoldOutException.java`,
          source: `package com.example.bakery;

public class SoldOutException extends RuntimeException {

    public SoldOutException(Cake cake) {
        super("Only " + cake.left() + " pieces of " + cake.name() + " are left today");
    }
}
`,
        },
        {
          name: `${bakeryDir}/StorageException.java`,
          source: `package com.example.bakery;

/** The message is for the team of the bakery only. */
public class StorageException extends RuntimeException {

    public StorageException(String message) {
        super(message);
    }
}
`,
        },
        {
          name: `${bakeryDir}/CakeService.java`,
          source: `package com.example.bakery;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Service;

/** Finished. It throws an exception whenever something is not possible. */
@Service
public class CakeService {

    private final Map<Long, Cake> cakes = new ConcurrentHashMap<>(Map.of(
        1L, new Cake(1, "Apple cake", 8),
        2L, new Cake(2, "Poppy seed cake", 3)));

    public Cake find(long number) {
        Cake cake = cakes.get(number);
        if (cake == null) {
            throw new CakeNotFoundException(number);
        }
        return cake;
    }

    public synchronized Cake order(long number, NewOrder order) {
        Cake cake = find(number);
        if (order.pieces() > cake.left()) {
            throw new SoldOutException(cake);
        }
        Cake rest = new Cake(number, cake.name(), cake.left() - order.pieces());
        cakes.put(number, rest);
        return rest;
    }

    public String recipe(long number) {
        Cake cake = find(number);
        // The disk of the bakery is broken today.
        throw new StorageException("Cannot read D:/bakery/secret/" + cake.name() + ".txt");
    }
}
`,
        },
        {
          name: `${bakeryDir}/CakeController.java`,
          source: `package com.example.bakery;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class CakeController {

    private final CakeService cakes;

    public CakeController(CakeService cakes) {
        this.cakes = cakes;
    }

    @GetMapping("/cakes/{number}")
    public Cake cake(@PathVariable long number) {
        return cakes.find(number);
    }

    @PostMapping("/cakes/{number}/orders")
    public Cake order(@PathVariable long number, @Valid @RequestBody NewOrder order) {
        return cakes.order(number, order);
    }

    @GetMapping("/cakes/{number}/recipe")
    public String recipe(@PathVariable long number) {
        // This is the wrong place. It answers 200 and tells everybody everything.
        try {
            return cakes.recipe(number);
        } catch (Exception e) {
            return "Error: " + e;
        }
    }
}
`,
        },
      ],
      checks: [requestCheck('bakery', 'ErrorAnswersCheck', ['org.junit.jupiter.api.extension.ExtendWith', 'org.springframework.boot.test.system.CapturedOutput', 'org.springframework.boot.test.system.OutputCaptureExtension'], `
@Test
void goodRequestsStillWork() {
    MvcTestResult cake = get("/cakes/1");
    status("GET /cakes/1", cake, 200);
    assertThat(cake).bodyJson().extractingPath("$.name").as("The value of name in the answer").isEqualTo("Apple cake");
    status("POST /cakes/1/orders for 1 piece", post("/cakes/1/orders", "{\\"customer\\": \\"Ida\\", \\"pieces\\": 1}"), 200);
}

@Test
void unknownCake() {
    problem("GET /cakes/99", get("/cakes/99"), 404, "There is no cake with number 99");
    problem("GET /cakes/77/recipe", get("/cakes/77/recipe"), 404, "There is no cake with number 77");
}

@Test
void soldOut() {
    problem("POST /cakes/2/orders for 5 pieces, when only 3 are left", post("/cakes/2/orders", "{\\"customer\\": \\"Ida\\", \\"pieces\\": 5}"), 409, "Only 3 pieces of Poppy seed cake are left today");
}

@Test
void namesEveryWrongValue() {
    String request = "POST /cakes/1/orders with a blank customer and 0 pieces";
    MvcTestResult answer = post("/cakes/1/orders", "{\\"customer\\": \\" \\", \\"pieces\\": 0}");
    problem(request, answer, 400, null);
    assertThat(answer).as(request + ": the property errors").bodyJson().hasPath("$.errors");
    assertThat(answer).bodyJson().extractingPath("$.errors.customer").asString().as(request + ": errors.customer").contains("Please tell us your name");
    assertThat(answer).bodyJson().extractingPath("$.errors.pieces").asString().as(request + ": errors.pieces").contains("Order at least 1 piece");
}

@Test
void keepsSecrets() throws Exception {
    MvcTestResult answer = get("/cakes/1/recipe");
    problem("GET /cakes/1/recipe", answer, 500, "The recipe cannot be shown right now.");
    assertThat(answer.getResponse().getContentAsString()).as("The answer to GET /cakes/1/recipe gives away too much").doesNotContain("bakery/secret", "Exception");
}

@Test
void tellsTheTeam(CapturedOutput log) {
    get("/cakes/2/recipe");
    assertThat(log.getOut().contains("secret/Poppy seed cake.txt")).withFailMessage("After GET /cakes/2/recipe, the log should hold the message of the StorageException. Give the exception to the logger").isTrue();
    assertThat(log.getOut().contains("at com.example.bakery.CakeService.recipe")).withFailMessage("The log should hold the stack trace too. Give the exception itself to the logger, as the last value").isTrue();
}

@Test
void springsOwnErrorsStayHonest() {
    status("GET /cookies, an address that does not exist,", get("/cookies"), 404);
    status("POST /cakes/1/orders with JSON that cannot be read", post("/cakes/1/orders", "{ this is not JSON"), 400);
}

void problem(String request, MvcTestResult answer, int status, String detail) {
    status(request, answer, status);
    assertThat(String.valueOf(answer.getResponse().getContentType()).startsWith("application/problem+json")).withFailMessage("The status code of " + request + " is right, but the answer is not a problem detail. Does your method in ErrorAnswers give back a ProblemDetail?").isTrue();
    if (detail != null) assertThat(answer).bodyJson().extractingPath("$.detail").as(request + ": the detail").isEqualTo(detail);
}`, ['@SpringBootTest', '@ExtendWith(OutputCaptureExtension.class)'])],
      tests: [
        { id: 'goodRequestsStillWork', description: 'Good requests still work' },
        { id: 'unknownCake', description: 'An unknown cake gives 404 with a helpful detail' },
        { id: 'soldOut', description: 'Too few pieces left gives 409 with a helpful detail' },
        { id: 'namesEveryWrongValue', description: 'Wrong values give 400, and `errors` names each field with its message' },
        { id: 'keepsSecrets', description: 'The broken storage gives 500 and no secrets' },
        { id: 'tellsTheTeam', description: 'The log holds the full story of the broken storage' },
        { id: 'springsOwnErrorsStayHonest', description: 'An unknown address still gives 404, and broken JSON still gives 400' },
      ],
      solution: [
        {
          name: `${bakeryDir}/ErrorAnswers.java`,
          source: `package com.example.bakery;

import java.util.Map;
import java.util.TreeMap;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class ErrorAnswers {

    private static final Logger log = LoggerFactory.getLogger(ErrorAnswers.class);

    @ExceptionHandler(CakeNotFoundException.class)
    public ProblemDetail notFound(CakeNotFoundException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, e.getMessage());
    }

    @ExceptionHandler(SoldOutException.class)
    public ProblemDetail soldOut(SoldOutException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, e.getMessage());
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ProblemDetail badInput(MethodArgumentNotValidException e) {
        Map<String, String> errors = new TreeMap<>();
        for (FieldError error : e.getFieldErrors()) {
            errors.put(error.getField(), error.getDefaultMessage());
        }
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "Some values are not right.");
        problem.setProperty("errors", errors);
        return problem;
    }

    @ExceptionHandler(StorageException.class)
    public ProblemDetail storage(StorageException e) {
        log.error("The recipe could not be read", e);
        return ProblemDetail.forStatusAndDetail(HttpStatus.INTERNAL_SERVER_ERROR, "The recipe cannot be shown right now.");
    }
}
`,
        },
        {
          name: `${bakeryDir}/CakeController.java`,
          source: `package com.example.bakery;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class CakeController {

    private final CakeService cakes;

    public CakeController(CakeService cakes) {
        this.cakes = cakes;
    }

    @GetMapping("/cakes/{number}")
    public Cake cake(@PathVariable long number) {
        return cakes.find(number);
    }

    @PostMapping("/cakes/{number}/orders")
    public Cake order(@PathVariable long number, @Valid @RequestBody NewOrder order) {
        return cakes.order(number, order);
    }

    @GetMapping("/cakes/{number}/recipe")
    public String recipe(@PathVariable long number) {
        return cakes.recipe(number);
    }
}
`,
        },
      ],
      solutionAfterAttempts: 4,
    },
    {
      kind: 'quiz',
      id: 'quiz',
      title: 'Clear Error Answers',
      brief: 'Choose honest codes, and spot answers that say too much.',
      difficulty: 3,
      xp: 90,
      hints: ['Codes that start with 5 mean: it is our fault.', 'Think about who reads the answer, and who reads the log.'],
      passThreshold: 0.75,
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario', prompt: 'A member wants to lend a book. The request is correct, but all copies are out. Which status code fits best?',
          options: [
            { id: 'a', text: '404', feedback: 'The book exists. It is only not here today.' },
            { id: 'b', text: '409' },
            { id: 'c', text: '400', feedback: 'Nothing in the request is wrong. The same request may work tomorrow.' },
            { id: 'd', text: '500', feedback: 'The server works as it should.' },
          ],
          correct: ['b'], explanation: 'The request does not fit the situation right now. That is a conflict.',
        },
        {
          id: 'q2', type: 'fill', style: 'fill-gap', prompt: 'This class should turn exceptions into answers for every controller. Which word is missing?', codeLanguage: 'java',
          code: `@____
public class ErrorAnswers {

    @ExceptionHandler(BookNotFoundException.class)
    public ProblemDetail notFound(BookNotFoundException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, e.getMessage());
    }
}`,
          accept: ['RestControllerAdvice'], explanation: '`@RestControllerAdvice` makes the class work for all controllers of the app.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading', prompt: 'What is wrong with this method?', codeLanguage: 'java',
          code: `@ExceptionHandler(StorageException.class)
public ProblemDetail storage(StorageException e) {
    return ProblemDetail.forStatusAndDetail(HttpStatus.INTERNAL_SERVER_ERROR, e.toString());
}`,
          options: [
            { id: 'a', text: 'It sends inner details to the client, and the team has no record of them' },
            { id: 'b', text: 'The status must be 400', feedback: 'The storage of the server failed. The client did nothing wrong, so 500 is right.' },
            { id: 'c', text: 'A method may not give back a ProblemDetail', feedback: 'That is the usual thing to give back here.' },
          ],
          correct: ['a'], explanation: 'It is the wrong way round. The details belong in the log, and the client gets one friendly sentence.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario', prompt: 'A colleague adds a method with `@ExceptionHandler(Exception.class)` that always answers 500. What changes for a client who mistypes an address?',
          options: [
            { id: 'a', text: 'Nothing, unknown addresses always give 404', feedback: 'Spring uses an exception for unknown addresses too. The new method catches it.' },
            { id: 'b', text: 'The app stops', feedback: 'An exception in one request does not stop the app.' },
            { id: 'c', text: 'The client now gets 500 instead of 404' },
          ],
          correct: ['c'], explanation: 'Exception.class catches everything, also the exceptions behind Spring\'s own 404 and 400.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept', prompt: 'You did not write anything for a `NullPointerException`. What does Spring Boot do when one happens?',
          options: [
            { id: 'a', text: 'It sends the stack trace to the client', feedback: 'It does not. By default, the client sees no details.' },
            { id: 'b', text: 'It answers 500 without details, and writes the exception into the log' },
            { id: 'c', text: 'It answers 200 with an empty body', feedback: 'That would hide the problem. Spring Boot is honest about it.' },
          ],
          correct: ['b'], explanation: 'This is a good default, so you only write methods for the exceptions you expect.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept', prompt: 'Why should the service throw `BookNotFoundException` instead of choosing 404 itself?',
          options: [
            { id: 'a', text: 'Because a service is not allowed to throw other exceptions', feedback: 'It may throw what it likes. The question is what it should know about.' },
            { id: 'b', text: 'Because exceptions are faster', feedback: 'Speed plays no part here.' },
            { id: 'c', text: 'Because status codes belong to HTTP, and the service holds the rules of the library' },
          ],
          correct: ['c'], explanation: 'Each class keeps one job. The words for the web live in one place, and the service can be used without the web.',
        },
      ],
    },
  ],
  masteryRequires: ['bakery-errors', 'quiz'],
};

/* ================================================================== */
/* spring.settings                                                      */
/* ================================================================== */

const cinemaDir = mainDir('cinema');

const settings: Lesson = {
  estimatedMinutes: 65,
  objectives: [
    { id: 'o1', text: 'Move values that change from place to place out of your code.' },
    { id: 'o2', text: 'Read one setting with `@Value`, and a whole group with a record.' },
    { id: 'o3', text: 'Let the app refuse to start when a setting makes no sense.' },
    { id: 'o4', text: 'Give each place its own settings with a profile.' },
    { id: 'o5', text: 'Say which value wins, and keep passwords out of your files.' },
  ],
  newTerms: [
    { term: 'property', plain: 'One setting with a name and a value, such as `library.max-loans=5`.' },
    { term: 'profile', plain: 'A name for a place or situation, such as dev. It switches on extra settings.' },
    { term: 'validation', plain: 'Checking that a value follows the rules before you use it.', concept: 'validation' },
    { term: '@Validated', plain: 'Tells Spring to check the rules on a record, such as `@Min(1)`: at least 1.', concept: 'spring-validation' },
    { term: 'database', plain: 'A program that stores data, so that it is still there after your app stops.', concept: 'database' },
    { term: 'prefix', plain: 'The first part of a name, which a whole group shares: `library` in `library.max-loans`.' },
    { term: 'Git', plain: 'A program that keeps every saved version of a project. Teams use it to share their code.', concept: 'git' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'An oven with knobs',
      intro: 'A factory builds one kind of oven and sells it to thousands of kitchens. Nobody builds a new oven for a cake that needs 160 degrees. You turn a knob.',
      pairs: [
        { icon: '🔥', everyday: 'The oven, the same in every kitchen', idea: 'Your built app, the same on every computer' },
        { icon: '🔧', everyday: 'The knobs on the front', idea: 'A [[property]]: a value that you change without touching the code' },
        { icon: '🏠', everyday: 'The marks on the knobs in your kitchen at home', idea: 'A [[profile]]: the values for one place' },
        { icon: '🔑', everyday: 'The key of the kitchen door, never taped to the oven', idea: 'A password. It does not belong in the project' },
      ],
      limits: 'You can turn a knob while the oven is hot. An app reads its settings once, when it starts. After a change you start it again.',
    },
    {
      kind: 'code',
      heading: 'A number that hides in the code',
      language: 'java',
      code: `@Service
public class LoanRules {

    private static final int MAX_LOANS = 5;

    public boolean mayBorrow(int booksAtHome) {
        return booksAtHome < MAX_LOANS;
    }
}`,
      caption: 'Next month the library wants 6 books. Now somebody has to change the code, build it and test it again.',
    },
    {
      kind: 'text',
      heading: 'What should be a setting?',
      body: 'Ask one question: **could this value be different somewhere else, or next month?**\n\n- The address of the [[database]] is different on your computer and on the server. It is a setting.\n- The maximum number of loans may change next month. It is a setting.\n- A week has 7 days, everywhere and always. It stays in the code.',
    },
    {
      kind: 'code',
      heading: 'The file for your settings',
      language: 'text',
      code: `# src/main/resources/application.properties
server.port=8080

library.name=Town library
library.max-loans=5
library.loan-time=14d`,
      caption: 'One line for each property: name, equals sign, value. There are no quotes. A line that starts with # is a comment.',
    },
    {
      kind: 'text',
      heading: 'Two kinds of names',
      body: 'Names such as `server.port` belong to Spring Boot. It knows hundreds of them, and each has a sensible value already. You only write the ones you want to change.\n\nNames such as `library.max-loans` are yours. Start them all with the same [[prefix]], so that they never clash with others. Use small letters, and a dash between two words.',
    },
    {
      kind: 'code',
      heading: 'Read one value',
      language: 'java',
      code: `@RestController
public class WelcomeController {

    private final String name;

    public WelcomeController(@Value("\${library.name}") String name) {
        this.name = name;
    }

    @GetMapping("/welcome")
    public String welcome() {
        return "Welcome to the " + name;
    }
}`,
      caption: 'Spring puts the value of library.name in place of the part with the curly brackets. If the property is missing, the app does not start.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'A value for when nothing is written',
      body: 'Put a colon after the name, and then the value to use: `@Value("${library.notice:No news today}")`.\n\nNow the app also starts without this property. Do this only when the ready-made value is fine everywhere.',
    },
    {
      kind: 'text',
      heading: 'One value is easy. Ten are a mess',
      body: 'With `@Value`, the names of your settings hide in many classes. A typing mistake in one of them shows up late. Nobody can see the whole list.\n\nWhen you have more than one or two, use a record. Spring fills it for you.',
    },
    {
      kind: 'code',
      heading: 'A record for the whole group',
      language: 'java',
      code: `import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties("library")
public record LibrarySettings(
    @NotBlank String name,
    @Min(1) int maxLoans,
    @NotNull Duration loanTime
) {}`,
      caption: 'The text in brackets is the prefix. The setting library.max-loans goes into maxLoans. `Duration` is a Java type for a length of time. Spring turns 14d into 14 days, and 30m would be 30 minutes.',
    },
    {
      kind: 'code',
      heading: 'Tell Spring to look for such records',
      language: 'java',
      code: `@SpringBootApplication
@ConfigurationPropertiesScan
public class LibraryApplication {

    public static void main(String[] args) {
        SpringApplication.run(LibraryApplication.class, args);
    }
}`,
      caption: 'One extra line on the application class. From now on, every record with settings becomes a bean.',
    },
    {
      kind: 'code',
      heading: 'Use it like any other bean',
      language: 'java',
      code: `@Service
public class LoanLimits {

    private final LibrarySettings settings;

    public LoanLimits(LibrarySettings settings) {
        this.settings = settings;
    }

    public boolean mayBorrow(int booksAtHome) {
        return booksAtHome < settings.maxLoans();
    }
}`,
      caption: 'The class asks for the settings in its constructor. In a test, you can simply hand it another record.',
    },
    {
      kind: 'text',
      heading: 'Better no start than a wrong start',
      body: 'The record has rules. `@NotBlank` says that the name must not be empty. `@Min(1)` says that the number is at least 1. [[@Validated]] tells Spring to check these rules when the app starts.\n\nIf somebody writes `library.max-loans=0`, the app does not start. It prints a clear text instead. That sounds strict, but it is kind. A mistake at the start is found in one minute. A mistake that hides is found by your visitors.',
    },
    {
      kind: 'code',
      heading: 'What a wrong setting looks like',
      language: 'text',
      code: `APPLICATION FAILED TO START

Binding to target com.example.library.LibrarySettings failed:

    Property: library.maxLoans
    Value: "0"
    Origin: class path resource [application.properties] - 5:19
    Reason: must be greater than or equal to 1`,
      caption: 'Read it slowly. It names the setting, the value, the file with the line, and the rule that was broken.',
    },
    {
      kind: 'text',
      heading: 'One app, several places',
      body: 'Your app will run in more than one place. On your computer, you want a small test library. In [[production]], real people use it, with real data.\n\nA [[profile]] is a name for such a place. For the profile `dev`, you add a second file next to the first one. Its name is `application-dev.properties`.\n\nThe second file only holds what is **different**. Everything else still comes from application.properties.',
    },
    {
      kind: 'code',
      heading: 'Only the differences',
      language: 'text',
      code: `# src/main/resources/application-dev.properties
library.name=Test library
library.max-loans=2`,
      caption: 'With the profile dev, the name is "Test library" and 2 loans are allowed. The loan time is still 14 days.',
    },
    {
      kind: 'steps',
      heading: 'Switch a profile on',
      steps: [
        { title: 'In IntelliJ IDEA', detail: 'Open Run, Edit Configurations. Choose your application, and write `dev` into the field **Active profiles**. If there is no such field, add the environment variable from the next steps.' },
        { title: 'In VS Code', detail: 'In the file .vscode/launch.json, add `"env": { "SPRING_PROFILES_ACTIVE": "dev" }` to the configuration of your app.' },
        { title: 'On a server', detail: 'Set the environment variable `SPRING_PROFILES_ACTIVE` to the name of the profile, before the app starts.' },
        { title: 'Check that it worked', detail: 'One of the first lines of the app says: `The following 1 profile is active: "dev"`.' },
      ],
    },
    {
      kind: 'pipeline',
      heading: 'Which value wins?',
      intro: 'The same setting can be written in several places. Spring asks them in a fixed order. Follow `library.max-loans`, from the weakest place to the strongest.',
      stages: [
        { name: 'application.properties', detail: 'This file is always read. It holds the normal values.', view: 'library.max-loans=5\n\nresult: 5' },
        { name: 'application-dev.properties', detail: 'It is only read when the profile dev is on. Its values are stronger.', view: 'library.max-loans=2\n\nresult: 2' },
        { name: 'Environment variables', detail: 'They come from outside the app, and they beat every file inside it. Write the name in capital letters, with an underscore in place of each dot and dash. Spring also accepts the name without a sign for the dash: LIBRARY_MAXLOANS.', view: 'LIBRARY_MAX_LOANS=8\n\nresult: 8' },
        { name: 'The command that starts the app', detail: 'A value in the command itself is stronger still. It is handy for trying something once.', view: 'java -jar library.jar --library.max-loans=9\n\nresult: 9' },
      ],
    },
    {
      kind: 'trace',
      heading: 'The search, by hand',
      intro: 'Think of a stack of notes, with the strongest on top. Spring takes the first note that knows the setting.',
      language: 'java',
      code: `Map<String, String> file = Map.of("max-loans", "5", "loan-time", "14d");
Map<String, String> devFile = Map.of("max-loans", "2");
Map<String, String> outside = Map.of("max-loans", "8");

List<Map<String, String>> strongestFirst = List.of(outside, devFile, file);

for (String setting : List.of("max-loans", "loan-time")) {
    for (Map<String, String> place : strongestFirst) {
        if (place.containsKey(setting)) {
            System.out.println(setting + "=" + place.get(setting));
            break;
        }
    }
}`,
      steps: [
        { line: 1, say: 'The normal file knows both settings.', vars: { file: '{max-loans=5, loan-time=14d}' } },
        { line: 2, say: 'The file for the profile dev knows only one of them.', vars: { file: '{max-loans=5, loan-time=14d}', devFile: '{max-loans=2}' } },
        { line: 3, say: 'Somebody also set an environment variable.', vars: { file: '{max-loans=5, loan-time=14d}', devFile: '{max-loans=2}', outside: '{max-loans=8}' } },
        { line: 5, say: 'The strongest place goes first in the list.', vars: { strongestFirst: 'outside, devFile, file' } },
        { line: 7, say: 'First we look for `max-loans`.', vars: { setting: 'max-loans' } },
        { line: 9, say: 'The first place already knows it, so nobody asks the files.', vars: { setting: 'max-loans', place: '{max-loans=8}' } },
        { line: 10, say: 'The value from outside wins.', vars: { setting: 'max-loans', place: '{max-loans=8}' }, out: 'max-loans=8' },
        { line: 7, say: 'Now we look for `loan-time`.', vars: { setting: 'loan-time' } },
        { line: 9, say: 'The first two places do not know it. The normal file does.', vars: { setting: 'loan-time', place: '{max-loans=5, loan-time=14d}' } },
        { line: 10, say: 'So this value comes from application.properties.', vars: { setting: 'loan-time', place: '{max-loans=5, loan-time=14d}' }, out: 'loan-time=14d' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Passwords never go into these files',
      body: 'The files in src/main/resources belong to the project. They go into [[Git]] and into the finished app. Everyone who gets the project can read them, and Git never forgets.\n\nWrite only a reference: `library.mail.password=${MAIL_PASSWORD}`. The real value comes from an environment variable on each computer.\n\nDid a password slip in by mistake? Deleting the line is not enough. Change the password.',
    },
    {
      kind: 'callout',
      tone: 'insight',
      title: 'What about passwords on your own computer?',
      body: 'A practice database that only runs on your computer may have a simple password in the file. It protects nothing, and nobody else can reach it.\n\nEverything that others can reach needs a real password, and it stays outside.',
    },
    {
      kind: 'summary',
      points: [
        'Values that differ between places or change over time are settings, not code.',
        '`@Value` reads one setting. A record with `@ConfigurationProperties` reads a whole group.',
        'With [[@Validated]] and rules, the app refuses to start with a wrong setting.',
        'A profile adds a second file with only the differences.',
        'Environment variables beat the files. That is where real passwords belong.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Putting quotes around a value.', why: 'In a properties file, everything after the equals sign is the value. The quotes become part of it.', fix: 'Write `library.name=Town library`, without quotes.' },
    { mistake: 'Making the record, but forgetting `@ConfigurationPropertiesScan`.', why: 'Then Spring does not know the record. The app stops with "required a bean of type LibrarySettings that could not be found".', fix: 'Add `@ConfigurationPropertiesScan` to the application class.' },
    { mistake: 'Copying the whole file for each profile.', why: 'Soon the copies are different by accident, and nobody knows which value is right.', fix: 'Write only the lines that differ into application-dev.properties.' },
  ],
  realWorld: [
    'Teams build an app once and run the same file everywhere: first for tests, then for real visitors. Only the settings differ.',
    'Programs search public code all day for forgotten passwords. A leaked key is often misused within minutes.',
    'When a backend behaves differently on the server than on your computer, experienced people compare the settings first.',
  ],
  activities: [
    {
      kind: 'order',
      id: 'who-wins',
      title: 'From Weak to Strong',
      brief: 'The setting `server.port` is written in five places. Put them in order: the weakest first, the winner last.',
      difficulty: 2,
      xp: 60,
      hints: ['The more special a place is, the stronger it is.', 'Values from outside the app beat the files inside it.'],
      items: [
        { id: 'boot', label: 'The value that Spring Boot brings along: 8080' },
        { id: 'file', label: 'application.properties' },
        { id: 'dev', label: 'application-dev.properties, with the profile dev switched on' },
        { id: 'env', label: 'The environment variable SERVER_PORT' },
        { id: 'command', label: '--server.port=9000 in the command that starts the app' },
      ],
      orderingRules: [
        { before: 'boot', after: 'file', reason: 'The ready-made value only counts when you write nothing at all.' },
        { before: 'file', after: 'dev', reason: 'The file of a profile is more special than the normal file, so it wins.' },
        { before: 'dev', after: 'env', reason: 'An environment variable comes from outside and beats every file inside the app.' },
        { before: 'env', after: 'command', reason: 'The command is written for this one start, so it is the strongest.' },
      ],
    },
    {
      kind: 'java',
      id: 'find-the-value',
      title: 'Warm-Up: Find the Right Value',
      brief: 'Do by hand what Spring does when your app starts. Take a line of a settings file apart, and let a value from outside win.',
      difficulty: 1,
      xp: 50,
      hints: [
        'After the split, `parts[0]` is the text before the equals sign, and `parts[1]` is the text after it.',
        'For job 2, put two calls behind each other: `name.toUpperCase().replace(".", "_")`. Then add a third one for the dash.',
        'For job 3, `outside.containsKey(name)` tells you whether the value is there. If it is, `return outside.get(name);`.',
      ],
      starter: [
        {
          name: 'Settings.java',
          source: `import java.util.Map;

class Settings {

    /** "pool.name=Blue bay" has the value "Blue bay". */
    static String valueIn(String line) {
        String[] parts = line.split("=");
        // 1. This gives back the name. Give back the value.
        return parts[0];
    }

    /** The name of a setting as an environment variable: pool.max-guests is POOL_MAX_GUESTS. */
    static String environmentName(String name) {
        // 2. The capital letters are done. Also turn each dot and each dash into an underscore.
        return name.toUpperCase();
    }

    /** Looks for a setting. A value from outside is stronger than the file. */
    static String find(String name, Map<String, String> outside, Map<String, String> file) {
        // 3. If outside knows this name, give back the value from there.

        return file.get(name);
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'Settings.java',
          source: `import java.util.Map;

class Settings {

    /** "pool.name=Blue bay" has the value "Blue bay". */
    static String valueIn(String line) {
        String[] parts = line.split("=");
        return parts[1];
    }

    /** The name of a setting as an environment variable: pool.max-guests is POOL_MAX_GUESTS. */
    static String environmentName(String name) {
        return name.toUpperCase().replace(".", "_").replace("-", "_");
    }

    /** Looks for a setting. A value from outside is stronger than the file. */
    static String find(String name, Map<String, String> outside, Map<String, String> file) {
        if (outside.containsKey(name)) {
            return outside.get(name);
        }
        return file.get(name);
    }
}
`,
        },
      ],
      support: [
        { name: 'Main.java', source: `import java.util.Map;

public class Main {
    public static void main(String[] args) {
        System.out.println("Value:    " + Settings.valueIn("pool.name=Blue bay"));
        System.out.println("Outside:  " + Settings.environmentName("pool.max-guests"));
        Map<String, String> file = Map.of("max-guests", "40", "name", "Blue bay");
        Map<String, String> outside = Map.of("max-guests", "25");
        System.out.println("Guests:   " + Settings.find("max-guests", outside, file));
        System.out.println("Name:     " + Settings.find("name", outside, file));
    }
}
` },
      ],
      tests: [
        { id: 't1', description: 'The value of the line pool.name=Blue bay is Blue bay', assert: 'Check.same("Blue bay", Settings.valueIn("pool.name=Blue bay"))' },
        { id: 't2', description: 'The setting pool.max-guests is called POOL_MAX_GUESTS outside', assert: 'Check.same("POOL_MAX_GUESTS", Settings.environmentName("pool.max-guests"))' },
        { id: 't3', description: 'A value from outside wins', assert: 'Check.same("25", Settings.find("max-guests", Map.of("max-guests", "25"), Map.of("max-guests", "40")))' },
        { id: 't4', description: 'If nothing comes from outside, the value of the file is used', assert: 'Check.same("40", Settings.find("max-guests", Map.of(), Map.of("max-guests", "40")))' },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'project',
      id: 'cinema-settings',
      title: 'One App, Many Cinemas',
      brief: 'An app for a small cinema has its name, its price and its limit written into the code. A second cinema wants to use it. Turn these values into settings.',
      difficulty: 3,
      xp: 130,
      folder: 'spring-settings',
      hints: [
        'The record looks like `LibrarySettings` in the lesson. Its prefix is `cinema`.',
        '`cinema.ticket-price` goes into `ticketPrice`, and `cinema.max-tickets` into `maxTickets`.',
        'Nothing works without `@ConfigurationPropertiesScan` on `CinemaApplication`.',
        '`TicketService` needs a constructor that takes the record. Then use `settings.ticketPrice()` in place of the number.',
        'For the notice: `@Value("${cinema.notice:No news today}")` in front of the parameter in the constructor of `CinemaController`.',
      ],
      steps: [
        'Open the project and run `CinemaApplication`. Open `http://localhost:8080/about` and `http://localhost:8080/price?tickets=3`.',
        'In application.properties, write three settings: `cinema.name=Rex`, `cinema.ticket-price=12` and `cinema.max-tickets=6`',
        'Make a record `CinemaSettings` for the prefix `cinema`, with `name`, `ticketPrice` and `maxTickets`. Let Spring look for it.',
        'Add rules: the name is not blank, and both numbers are at least 1. Put `@Validated` on the record. With a wrong value, the app must not start.',
        'Use the record in `TicketService`, and remove the three fixed values.',
        'In `CinemaController`, `GET /notice` gives the setting `cinema.notice`. When it is missing, the text is `No news today`',
        'Make a file `application-dev.properties` next to the other one. There, the name is `Test cinema` and the most tickets are `2`. Do not repeat the price.',
        'Start the app with the profile `dev` and open `http://localhost:8080/about`. Then come back here and check the project.',
      ],
      starter: [
        pom('cinema', ['validation']),
        application('cinema'),
        {
          name: 'src/main/resources/application.properties',
          source: `# 2. Write the settings of the cinema here.
`,
        },
        {
          name: `${cinemaDir}/TooManyTicketsException.java`,
          source: `package com.example.cinema;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@ResponseStatus(HttpStatus.BAD_REQUEST)
public class TooManyTicketsException extends RuntimeException {

    public TooManyTicketsException(int most) {
        super("You can buy at most " + most + " tickets");
    }
}
`,
        },
        {
          name: `${cinemaDir}/TicketService.java`,
          source: `package com.example.cinema;

import org.springframework.stereotype.Service;

@Service
public class TicketService {

    // 5. These values belong in the settings.
    private static final String NAME = "Rex";
    private static final int TICKET_PRICE = 12;
    private static final int MAX_TICKETS = 6;

    public String about() {
        return "Cinema: " + NAME;
    }

    /** The price for some tickets, in euros. */
    public int price(int tickets) {
        if (tickets > MAX_TICKETS) {
            throw new TooManyTicketsException(MAX_TICKETS);
        }
        return tickets * TICKET_PRICE;
    }
}
`,
        },
        {
          name: `${cinemaDir}/CinemaController.java`,
          source: `package com.example.cinema;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class CinemaController {

    private final TicketService tickets;

    public CinemaController(TicketService tickets) {
        this.tickets = tickets;
    }

    @GetMapping("/about")
    public String about() {
        return tickets.about();
    }

    @GetMapping("/price")
    public int price(@RequestParam("tickets") int count) {
        return tickets.price(count);
    }

    @GetMapping("/notice")
    public String notice() {
        // 6. This text belongs in the setting cinema.notice.
        return "";
    }
}
`,
        },
      ],
      checks: [
        requestCheck('cinema', 'NormalSettingsCheck', [], `
@Test
void normalValues() throws Exception {
    text("GET /about", get("/about"), "Cinema: Rex");
    text("GET /price?tickets=3", get("/price?tickets=3"), "36");
    status("GET /price?tickets=7", get("/price?tickets=7"), 400);
}

@Test
void noticeHasADefault() throws Exception {
    text("GET /notice without the setting cinema.notice", get("/notice"), "No news today");
}

void text(String request, MvcTestResult answer, String expected) throws Exception {
    status(request, answer, 200);
    assertThat(answer.getResponse().getContentAsString()).as("The answer to " + request).isEqualTo(expected);
}`),
        requestCheck('cinema', 'OtherSettingsCheck', [], `
@Test
void valuesComeFromSettings() throws Exception {
    text("GET /about with cinema.name=Luna", get("/about"), "Cinema: Luna");
    text("GET /price?tickets=4 with cinema.ticket-price=9", get("/price?tickets=4"), "36");
    status("GET /price?tickets=5 with cinema.max-tickets=4", get("/price?tickets=5"), 400);
}

@Test
void noticeComesFromSettings() throws Exception {
    text("GET /notice with the setting cinema.notice", get("/notice"), "Free popcorn on Monday");
}

void text(String request, MvcTestResult answer, String expected) throws Exception {
    status(request, answer, 200);
    assertThat(answer.getResponse().getContentAsString()).as("The answer to " + request).isEqualTo(expected);
}`, ['@SpringBootTest(properties = {"cinema.name=Luna", "cinema.ticket-price=9", "cinema.max-tickets=4", "cinema.notice=Free popcorn on Monday"})']),
        requestCheck('cinema', 'DevProfileCheck', ['java.io.InputStream', 'java.util.Properties', 'org.springframework.test.context.ActiveProfiles'], `
@Test
void devProfile() throws Exception {
    text("GET /about with the profile dev", get("/about"), "Cinema: Test cinema");
    text("GET /price?tickets=2 with the profile dev", get("/price?tickets=2"), "24");
    status("GET /price?tickets=3 with the profile dev", get("/price?tickets=3"), 400);
}

@Test
void onlyDifferences() throws Exception {
    try (InputStream file = getClass().getResourceAsStream("/application-dev.properties")) {
        assertThat(file != null).withFailMessage("There is no file application-dev.properties in src/main/resources yet").isTrue();
        Properties dev = new Properties();
        dev.load(file);
        assertThat(dev.containsKey("cinema.ticket-price")).as("application-dev.properties repeats the price, which is not different").isFalse();
    }
}

void text(String request, MvcTestResult answer, String expected) throws Exception {
    status(request, answer, 200);
    assertThat(answer.getResponse().getContentAsString()).as("The answer to " + request).isEqualTo(expected);
}`, ['@SpringBootTest', '@ActiveProfiles("dev")']),
        {
          name: `${testDir('cinema')}/WrongSettingsCheck.java`,
          source: `package com.example.cinema;

import static org.assertj.core.api.Assertions.fail;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.ConfigDataApplicationContextInitializer;
import org.springframework.boot.test.context.runner.WebApplicationContextRunner;

class WrongSettingsCheck {

    @Test
    void refusesWrongSettings() {
        starts("cinema.name=Luna");
        refuses("cinema.name=");
        refuses("cinema.ticket-price=0");
        refuses("cinema.max-tickets=0");
    }

    void starts(String setting) {
        new WebApplicationContextRunner()
            .withInitializer(new ConfigDataApplicationContextInitializer())
            .withUserConfiguration(CinemaApplication.class)
            .withPropertyValues(setting)
            .run(app -> {
                if (app.getStartupFailure() != null) {
                    fail("The app does not start with the good setting " + setting + ": " + app.getStartupFailure().getMessage());
                }
            });
    }

    void refuses(String setting) {
        new WebApplicationContextRunner()
            .withInitializer(new ConfigDataApplicationContextInitializer())
            .withUserConfiguration(CinemaApplication.class)
            .withPropertyValues(setting)
            .run(app -> {
                if (app.getStartupFailure() == null) {
                    fail("The app started with the setting " + setting + ". Your rules should stop it");
                }
            });
    }
}
`,
        },
      ],
      tests: [
        { id: 'normalValues', description: 'Without extra settings, everything works as before' },
        { id: 'valuesComeFromSettings', description: 'Name, price and limit come from the settings' },
        { id: 'refusesWrongSettings', description: 'The app does not start with a blank name, a price of 0 or a limit of 0' },
        { id: 'noticeHasADefault', description: '`GET /notice` answers "No news today" when nothing is set' },
        { id: 'noticeComesFromSettings', description: '`GET /notice` answers with the setting `cinema.notice`' },
        { id: 'devProfile', description: 'The profile `dev` has its own name and limit, and the normal price' },
        { id: 'onlyDifferences', description: 'application-dev.properties only holds what is different' },
      ],
      solution: [
        {
          name: 'src/main/resources/application.properties',
          source: `cinema.name=Rex
cinema.ticket-price=12
cinema.max-tickets=6
`,
        },
        {
          name: 'src/main/resources/application-dev.properties',
          source: `cinema.name=Test cinema
cinema.max-tickets=2
`,
        },
        {
          name: `${cinemaDir}/CinemaApplication.java`,
          source: `package com.example.cinema;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class CinemaApplication {

    public static void main(String[] args) {
        SpringApplication.run(CinemaApplication.class, args);
    }
}
`,
        },
        {
          name: `${cinemaDir}/CinemaSettings.java`,
          source: `package com.example.cinema;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties("cinema")
public record CinemaSettings(
    @NotBlank String name,
    @Min(1) int ticketPrice,
    @Min(1) int maxTickets
) {}
`,
        },
        {
          name: `${cinemaDir}/TicketService.java`,
          source: `package com.example.cinema;

import org.springframework.stereotype.Service;

@Service
public class TicketService {

    private final CinemaSettings settings;

    public TicketService(CinemaSettings settings) {
        this.settings = settings;
    }

    public String about() {
        return "Cinema: " + settings.name();
    }

    /** The price for some tickets, in euros. */
    public int price(int tickets) {
        if (tickets > settings.maxTickets()) {
            throw new TooManyTicketsException(settings.maxTickets());
        }
        return tickets * settings.ticketPrice();
    }
}
`,
        },
        {
          name: `${cinemaDir}/CinemaController.java`,
          source: `package com.example.cinema;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class CinemaController {

    private final TicketService tickets;
    private final String notice;

    public CinemaController(TicketService tickets, @Value("\${cinema.notice:No news today}") String notice) {
        this.tickets = tickets;
        this.notice = notice;
    }

    @GetMapping("/about")
    public String about() {
        return tickets.about();
    }

    @GetMapping("/price")
    public int price(@RequestParam("tickets") int count) {
        return tickets.price(count);
    }

    @GetMapping("/notice")
    public String notice() {
        return notice;
    }
}
`,
        },
      ],
      solutionAfterAttempts: 4,
    },
    {
      kind: 'quiz',
      id: 'quiz',
      title: 'Settings & Profiles',
      brief: 'Find out which value wins, and which values do not belong in a file.',
      difficulty: 3,
      xp: 90,
      hints: ['Start with the strongest place that knows the setting.', 'Who can read the files of a project?'],
      passThreshold: 0.75,
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading', prompt: 'The profile `dev` is on. There are no environment variables. How many loans are allowed?', codeLanguage: 'text',
          code: `# application.properties
library.max-loans=5

# application-dev.properties
library.name=Test library`,
          options: [
            { id: 'a', text: 'None, because the second file does not say it', feedback: 'The second file adds to the first one. It does not replace it.' },
            { id: 'b', text: '5' },
            { id: 'c', text: 'The app does not start', feedback: 'Nothing is missing. The value is in the normal file.' },
          ],
          correct: ['b'], explanation: 'The file of a profile holds the differences. Everything else comes from application.properties.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario', prompt: 'application.properties says `library.max-loans=5`. On the server, somebody sets `LIBRARY_MAX_LOANS` to 8 and starts the app. Which value does the app use?',
          options: [
            { id: 'a', text: '8' },
            { id: 'b', text: '5', feedback: 'The file is inside the app. Values from outside are stronger.' },
            { id: 'c', text: 'Neither, because the names are different', feedback: 'Spring knows that both names mean the same setting.' },
          ],
          correct: ['a'], explanation: 'Environment variables beat the files. Capital letters and underscores are the way to write such names there.',
        },
        {
          id: 'q3', type: 'fill', style: 'fill-gap', prompt: 'This record should hold every setting that starts with `library`. Which annotation is missing?', codeLanguage: 'java',
          code: `@____("library")
public record LibrarySettings(String name, int maxLoans) {}`,
          accept: ['ConfigurationProperties'], explanation: 'With `@ConfigurationProperties` and the prefix, Spring fills the whole record from the settings.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario', prompt: 'A colleague wrote the real password of the mail server into application.properties and shared the project. What must happen now?',
          options: [
            { id: 'a', text: 'Delete the line and share the project again', feedback: 'The old version still holds the password, and others may have read it already.' },
            { id: 'b', text: 'Move the line into application-dev.properties', feedback: 'That file is part of the project too.' },
            { id: 'c', text: 'Change the password, and read the new one from an environment variable' },
          ],
          correct: ['c'], explanation: 'A password that others could read is not secret any more. The new one stays outside the project.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept', prompt: 'Why is it good that the app refuses to start with `library.max-loans=0`?',
          options: [
            { id: 'a', text: 'Because the app starts faster next time', feedback: 'Speed has nothing to do with it.' },
            { id: 'b', text: 'Because you notice the mistake at once, before visitors do' },
            { id: 'c', text: 'Because Spring cannot store the number 0', feedback: 'It can. Your own rule says that 0 makes no sense here.' },
          ],
          correct: ['b'], explanation: 'A wrong setting that nobody notices would stop all members from borrowing. A clear message at the start is much better.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario', prompt: 'Which value should stay in the code?',
          options: [
            { id: 'a', text: 'The address of the database', feedback: 'It is different on each computer, so it is a setting.' },
            { id: 'b', text: 'The fee for a late book', feedback: 'The library may change it next year. That makes it a good setting.' },
            { id: 'c', text: 'The number of minutes in an hour' },
          ],
          correct: ['c'], explanation: 'It is the same everywhere and never changes. A setting would only invite mistakes.',
        },
      ],
    },
  ],
  masteryRequires: ['cinema-settings', 'quiz'],
};

/* ================================================================== */
/* spring.postgres                                                      */
/* ================================================================== */

const libraryDir = mainDir('library');

/** Finds out whether a table is there, before a check looks into it. Needs the field `jdbc`. */
const TABLE_CHECK = `
/** The names of the columns, or a clear message when the table is missing. */
List<String> columns(String table) {
    List<String> names = jdbc.sql("select column_name from information_schema.columns where table_schema = 'public' and table_name = :table")
        .param("table", table).query(String.class).list();
    if (names.isEmpty()) throw new AssertionError("There is no table called " + table + " in the database. Look at schema.sql, and at spring.sql.init.mode in application.properties");
    return names;
}`.trim();

const bookRecords: JavaFile[] = [
  {
    name: `${libraryDir}/Book.java`,
    source: `package com.example.library;

public record Book(long id, String title, String author, int year) {}
`,
  },
  {
    name: `${libraryDir}/NewBook.java`,
    source: `package com.example.library;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record NewBook(@NotBlank String title, @NotBlank String author, @NotNull @Min(1) Integer year) {}
`,
  },
];

const postgres: Lesson = {
  estimatedMinutes: 85,
  objectives: [
    { id: 'o1', text: 'Explain why data must live outside your app.' },
    { id: 'o2', text: 'Start a PostgreSQL database for your project and connect the app to it.' },
    { id: 'o3', text: 'Read rows as Java objects with `JdbcClient`.' },
    { id: 'o4', text: 'Save, change and remove rows, and get the id of a new one.' },
    { id: 'o5', text: 'Hand values to SQL safely, never by gluing text together.' },
  ],
  newTerms: [
    { term: 'data source', plain: 'The object that knows how to reach the database: address, user name and password.' },
    { term: 'named parameter', plain: 'A gap in an SQL statement with a name, such as `:author`. The value travels separately.' },
    { term: 'JPA', plain: 'The standard way in Java to save objects as rows. The next lesson is about it.', concept: 'jpa' },
    { term: 'authentication', plain: 'Checking who somebody is, for example with a user name and a password.', concept: 'authn-authz' },
    { term: 'driver', plain: 'The library that speaks the language of one kind of database, such as PostgreSQL.' },
    { term: 'Docker', plain: 'A program that runs other programs in closed boxes, without installing them.', concept: 'docker' },
    { term: 'Git', plain: 'A program that keeps every saved version of a project. Teams use it to share their code.', concept: 'git' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'The whiteboard and the archive',
      intro: 'A small library writes its books on a whiteboard. That is quick. But every evening, somebody wipes the board. So the library sets up an archive in the next room.',
      pairs: [
        { icon: '📋', everyday: 'The whiteboard, wiped every evening', idea: 'A list or map in your app. It is gone when the app stops' },
        { icon: '🗄️', everyday: 'The archive in the next room', idea: 'PostgreSQL: a program of its own, which keeps the data' },
        { icon: '🗺️', everyday: 'The note with the room number and the key', idea: 'The [[data source]]: address, user name and password' },
        { icon: '🏃', everyday: 'The assistant who carries slips of paper back and forth', idea: '[[JdbcClient]]: it takes your SQL there and brings rows back' },
      ],
      limits: 'An assistant can carry one slip at a time. An app talks to its database many times at once, and hundreds of times a second.',
    },
    {
      kind: 'text',
      heading: 'Why your books disappear',
      body: 'Until now, the books lived in a map inside your app. Stop the app, and the map is gone. That happens more often than you think: with every update, and with every restart of the computer.\n\nA database is a **separate program**. Your app can stop, change or break. The database keeps the data and does not care.\n\nThere is a second reason. Two copies of your app can use the same database. They could never share a map.',
    },
    {
      kind: 'steps',
      heading: 'Start a database for your project',
      steps: [
        { title: 'Find LocalDatabase', detail: 'The practice projects bring a small class for this: `LocalDatabase`, in src/test/java. It starts a real PostgreSQL. You do not have to install anything.' },
        { title: 'Run it', detail: 'Start it like any other class with a main method. The first time takes a little longer.' },
        { title: 'Wait for the last line', detail: 'It says `PostgreSQL is running on port 5433.`' },
        { title: 'Leave it running', detail: 'Now start your app next to it. Both programs run at the same time. Your editor shows a tab for each.' },
        { title: 'Find the data', detail: 'The rows are in the folder `data` of the project. Delete this folder while the database is stopped, and you begin with an empty database.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'insight',
      title: 'And at work?',
      body: 'Teams usually do one of two things. They install PostgreSQL from postgresql.org, or they run it with [[Docker]]. Its normal port is 5432.\n\nYour code stays the same. Only the settings change. The practice projects use port 5433, so they never disturb an installed PostgreSQL.\n\nKeep the folder `data` out of [[Git]]. It holds your data, not your code. The practice projects take care of that already.',
    },
    {
      kind: 'code',
      heading: 'Tell the app where the database is',
      language: 'text',
      code: `spring.datasource.url=jdbc:postgresql://localhost:5433/postgres
spring.datasource.username=postgres
spring.datasource.password=postgres`,
      caption: 'Read the address like this: speak PostgreSQL, on this computer, on port 5433, with the database named postgres. This simple password is only fine because nobody else can reach this database.',
    },
    {
      kind: 'text',
      heading: 'Two libraries do the talking',
      body: 'JDBC is the part of Java that talks to databases. It needs a [[driver]] for each kind of database.\n\nOn start.spring.io, choose **JDBC API** and **PostgreSQL Driver**. The projects here use **Spring Data JPA** instead of the first one. It brings everything from JDBC, and also the part for the next lesson.\n\nSpring Boot sees the libraries and your three settings. It makes a data source and a `JdbcClient`, and both are beans.',
    },
    {
      kind: 'code',
      heading: 'Make the table when the app starts',
      language: 'sql',
      code: `-- src/main/resources/schema.sql
create table if not exists book (
    id     bigint generated always as identity primary key,
    title  text not null,
    author text not null,
    year   int  not null
);`,
      caption: 'The line for id says: a big whole number that the database counts up by itself, and the key of the table. Spring Boot can run this file at every start. For that, add the setting spring.sql.init.mode=always.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'The file runs at every start',
      body: 'That is why it says `if not exists`. Without these words, the second start fails, because the table is already there.\n\nNever write `drop table` into this file. It would delete all books at every start.\n\nThis simple way has a limit. When you add a column to the file later, the table that exists does not change. A later lesson shows how teams solve that.',
    },
    {
      kind: 'code',
      heading: 'Ask for rows, get objects',
      language: 'java',
      code: `@Repository
public class BookQueries {

    private final JdbcClient jdbc;

    public BookQueries(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public List<Book> all() {
        return jdbc.sql("select id, title, author, year from book order by title")
            .query(Book.class)
            .list();
    }

    public Optional<Book> find(long id) {
        return jdbc.sql("select id, title, author, year from book where id = :id")
            .param("id", id)
            .query(Book.class)
            .optional();
    }
}`,
      caption: 'Read it from top to bottom: this SQL, these values, one Book for each row, as a list. With optional() you get an empty Optional when there is no row.',
    },
    {
      kind: 'steps',
      heading: 'The chain, link by link',
      steps: [
        { title: '`sql(...)`', detail: 'The SQL as text. A name with a colon, such as `:id`, is a gap for a value.' },
        { title: '`param("id", id)`', detail: 'Fills the gap. First comes its name, without the colon, and then the value. Write one `param` for each gap.' },
        { title: '`query(Book.class)`', detail: 'Says what you want back: here, a `Book` for each row.' },
        { title: '`list()`, `optional()` or `single()`', detail: 'Says how many rows you expect: any number, one or none, or exactly one.' },
      ],
    },
    {
      kind: 'text',
      heading: 'How a row becomes a record',
      body: '`query(Book.class)` compares names. The value of the column `title` goes into the part `title` of the record, and so on.\n\nSQL and Java write long names differently. A column `loan_days` fits the part `loanDays`. Spring knows this habit.\n\nWhat if the names are too different? Give the column another name in the query: `select published_in as year`.',
    },
    {
      kind: 'sequence',
      heading: 'One request, all the way down',
      intro: 'Somebody opens /books/7. Watch the value 7 travel.',
      lanes: [
        { id: 'client', label: 'Browser', icon: '🌐' },
        { id: 'controller', label: 'BookController', icon: '📖' },
        { id: 'repository', label: 'Repository', icon: '📦', sub: 'with JdbcClient' },
        { id: 'db', label: 'PostgreSQL', icon: '🗄️', sub: 'port 5433' },
      ],
      steps: [
        { from: 'client', to: 'controller', label: 'GET /books/7', note: 'The request arrives as always.' },
        { from: 'controller', to: 'repository', label: 'find(7)', note: 'The controller does not know that there is a database.' },
        { from: 'repository', to: 'db', label: 'SQL + id = 7', note: 'Two things travel: the SQL with the gap `:id`, and the value 7. They stay separate.' },
        { from: 'db', label: 'look into the table', note: 'PostgreSQL finds the row with this id.' },
        { from: 'db', to: 'repository', label: 'one row', note: 'The row comes back: 7, Heidi, Johanna Spyri, 1880.', tone: 'good' },
        { from: 'repository', to: 'controller', label: 'Optional of Book', note: 'JdbcClient makes a `Book` from the row.' },
        { from: 'controller', to: 'client', label: '200 OK', note: 'Spring turns the record into JSON.', tone: 'good' },
      ],
    },
    {
      kind: 'code',
      heading: 'Save a row and get its id',
      language: 'java',
      code: `@Repository
public class BookWriter {

    private final JdbcClient jdbc;

    public BookWriter(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public Book add(String title, String author, int year) {
        long id = jdbc.sql("insert into book (title, author, year) values (:title, :author, :year) returning id")
            .param("title", title)
            .param("author", author)
            .param("year", year)
            .query(Long.class)
            .single();
        return new Book(id, title, author, year);
    }

    public boolean remove(long id) {
        int rows = jdbc.sql("delete from book where id = :id")
            .param("id", id)
            .update();
        return rows == 1;
    }
}`,
      caption: 'The database chooses the id. In PostgreSQL, returning id sends it back at once. For delete and update, use update(). It tells you how many rows were changed.',
    },
    {
      kind: 'text',
      heading: 'Never glue values into SQL',
      body: 'Look at the gaps such as `:title`. Each one is a [[named parameter]]. You could also build the SQL with a plus sign. It would even work, until somebody types a text with a quote in it.\n\nThis is one of the oldest and worst security holes on the web. It is called **SQL injection**. A visitor types a piece of SQL into a search box, and your database runs it.\n\nSee what happens to the two versions.',
    },
    {
      kind: 'trace',
      heading: 'Glued text and a separate value',
      intro: 'A visitor searches for an author, but the text is a trap. This program only prints what would be sent to the database.',
      language: 'java',
      code: `String author = "nobody' or '1'='1";

String glued = "select title from book where author = '" + author + "'";
System.out.println(glued);

String sql = "select title from book where author = :author";
Map<String, String> values = Map.of("author", author);
System.out.println(sql);
System.out.println(values.get("author"));`,
      steps: [
        { line: 1, say: 'The visitor typed this into the search box. Notice the quotes inside.', vars: { author: 'nobody\' or \'1\'=\'1' } },
        { line: 3, say: 'The first version glues the text into the SQL.', vars: { author: 'nobody\' or \'1\'=\'1' } },
        { line: 4, say: 'Read the result. The quote ended the text too early. Now the condition says: or 1 equals 1. That is true for every row!', vars: { author: 'nobody\' or \'1\'=\'1' }, out: "select title from book where author = 'nobody' or '1'='1'" },
        { line: 6, say: 'The second version has a gap with a name.', vars: { author: 'nobody\' or \'1\'=\'1', sql: 'select ... = :author' } },
        { line: 7, say: 'The value stays next to the SQL. It never becomes a part of it.', vars: { sql: 'select ... = :author', values: '1 entry' } },
        { line: 8, say: 'This SQL is always the same, whatever the visitor types.', vars: { sql: 'select ... = :author', values: '1 entry' }, out: 'select title from book where author = :author' },
        { line: 9, say: 'The database looks for an author with exactly this strange name. It finds nobody, and nothing bad happens.', vars: { sql: 'select ... = :author', values: '1 entry' }, out: "nobody' or '1'='1" },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'No plus sign with outside values in SQL',
      body: 'Every value from a request goes through `param`. There is no exception to this rule, also not for numbers or "harmless" texts.\n\nIt also saves you from honest trouble. The title "Ender\'s Game" holds a quote. Glued into SQL, it causes an error. As a parameter, it just works.',
    },
    {
      kind: 'text',
      heading: 'When the app cannot connect',
      body: 'The app needs the database when it starts. If something is wrong, it stops with a long text. Look for the **last** line that begins with "Caused by".\n\n- `Connection to localhost:5433 refused`: nobody is listening there. Did you start `LocalDatabase`? Is the port in the settings right?\n- `password authentication failed for user "postgres"`: somebody is listening, but the user name or the password is wrong. `LocalDatabase` accepts any password, so you will meet this message with other databases. Maybe you reached the wrong one. Check the port too.\n- `relation "book" does not exist`: you are connected, but there is no such table. Look at schema.sql and at `spring.sql.init.mode`.\n- `Failed to configure a DataSource`: the setting `spring.datasource.url` is missing.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'One LocalDatabase at a time',
      body: 'All practice projects use port 5433. Before you go on with another project, stop the `LocalDatabase` of the last one.\n\nSometimes a database goes on running after you press stop. Then the next `LocalDatabase` tells you that the port is in use, and by which folder. Or it never gets ready. If you cannot find the program that uses it, restart your computer.',
    },
    {
      kind: 'text',
      heading: 'Rules in the database',
      body: 'The words `not null` and `unique` in a table are rules too. They are your last line of defence, because no request can get around them.\n\nWhen a new row breaks a `unique` rule, Spring throws a `DuplicateKeyException`. You already know what to do with it. One method in your class for errors turns it into 409.',
    },
    {
      kind: 'summary',
      points: [
        'A database is a separate program, so your data survives when the app stops.',
        'Three settings tell the app where it is: address, user name and password.',
        '`JdbcClient` sends SQL and turns rows into records.',
        'Values always go through `param`, never into the text of the SQL.',
        'Read the last "Caused by" line when the app cannot connect.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Starting the app while the database is not running.', why: 'The app wants to connect at once. Nobody answers on the port, so it stops with "Connection refused".', fix: 'Run `LocalDatabase` first and leave it running. Then start the app.' },
    { mistake: 'Building SQL with a plus sign and a value from the request.', why: 'A quote in the value ends the text early. The rest is then read as SQL, and a stranger can use that.', fix: 'Write a gap such as `:author`, and hand over the value with `param("author", author)`.' },
    { mistake: 'Writing `create table` without `if not exists` in schema.sql.', why: 'The first start works. The second one fails, because the table is already there.', fix: 'Write `create table if not exists book`.' },
  ],
  realWorld: [
    'PostgreSQL is free, more than 25 years old, and one of the most used databases in the world. Knowing it well is worth a lot in a job.',
    'Stolen customer data often starts with a single search box that glued text into SQL. The cure has been known for decades: parameters.',
    'Many teams use JdbcClient for special queries and JPA for the everyday work. You learn JPA in the next lesson.',
  ],
  activities: [
    {
      kind: 'match',
      id: 'what-went-wrong',
      title: 'Why Will It Not Start?',
      brief: 'Five colleagues cannot start their app. Drop each message on its cause.',
      difficulty: 2,
      xp: 60,
      hints: ['"Refused" means that nobody is listening.', 'If there is a talk about a password, the connection itself works.'],
      targets: [
        { id: 'off', label: 'The database is not running' },
        { id: 'password', label: 'User name or password is wrong' },
        { id: 'schema', label: 'schema.sql was not run' },
        { id: 'exists', label: 'schema.sql lacks "if not exists"' },
        { id: 'url', label: 'The address is missing in the settings' },
      ],
      cards: [
        { id: 'c1', label: 'Connection to localhost:5433 refused', targetId: 'off', wrongFeedback: 'Nobody listens on this port at all.' },
        { id: 'c2', label: 'password authentication failed for user "postgres"', targetId: 'password', wrongFeedback: 'The database answered. It did not like how the app introduced itself.' },
        { id: 'c3', label: 'relation "book" does not exist', targetId: 'schema', wrongFeedback: 'The connection works, but there is no table called book.' },
        { id: 'c4', label: 'relation "book" already exists', targetId: 'exists', wrongFeedback: 'The table is there from the last start, and the file tries to make it again.' },
        { id: 'c5', label: 'Failed to configure a DataSource: \'url\' attribute is not specified', targetId: 'url', wrongFeedback: 'The app does not know where to look, so it never even tried to connect.' },
      ],
    },
    {
      kind: 'java',
      id: 'paper-queries',
      title: 'Warm-Up: Queries with Gaps',
      brief: 'Practise `param` and `update` without a database. `PaperClient` is a small model of JdbcClient, with three books in memory. It only understands simple statements like the ones here.',
      difficulty: 1,
      xp: 50,
      hints: [
        'For job 1, the SQL ends like this: `where author = :author"`. There is no plus sign and no single quote any more.',
        'The next link of the chain hands the value over: `.param("author", author)`.',
        'For job 2, add `.param("year", year)` on a line of its own, above `.query(String.class)`.',
        'For job 3, `rows` says how many rows were removed. So `return rows == 1;`.',
      ],
      starter: [
        {
          name: 'BookQueries.java',
          source: `import java.util.List;

class BookQueries {
    private final PaperClient jdbc;

    BookQueries(PaperClient jdbc) {
        this.jdbc = jdbc;
    }

    /** The titles of the books by this author. */
    List<String> titlesBy(String author) {
        // 1. This glues the author into the SQL, and a stranger can use that.
        //    Write the gap :author instead, and hand over the value with param.
        return jdbc.sql("select title from book where author = '" + author + "'")
            .query(String.class)
            .list();
    }

    /** The titles of the books from this year. */
    List<String> titlesFrom(int year) {
        // 2. The gap is there, but nobody hands over a value.
        return jdbc.sql("select title from book where year = :year")
            .query(String.class)
            .list();
    }

    /** Removes a book. Gives back false if there is no such book. */
    boolean remove(String title) {
        int rows = jdbc.sql("delete from book where title = :title")
            .param("title", title)
            .update();
        // 3. This is always true. Give back true only if one row was removed.
        return true;
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'BookQueries.java',
          source: `import java.util.List;

class BookQueries {
    private final PaperClient jdbc;

    BookQueries(PaperClient jdbc) {
        this.jdbc = jdbc;
    }

    /** The titles of the books by this author. */
    List<String> titlesBy(String author) {
        return jdbc.sql("select title from book where author = :author")
            .param("author", author)
            .query(String.class)
            .list();
    }

    /** The titles of the books from this year. */
    List<String> titlesFrom(int year) {
        return jdbc.sql("select title from book where year = :year")
            .param("year", year)
            .query(String.class)
            .list();
    }

    /** Removes a book. Gives back false if there is no such book. */
    boolean remove(String title) {
        int rows = jdbc.sql("delete from book where title = :title")
            .param("title", title)
            .update();
        return rows == 1;
    }
}
`,
        },
      ],
      support: [
        { name: 'Main.java', source: `public class Main {
    public static void main(String[] args) {
        BookQueries books = new BookQueries(new PaperClient());
        System.out.println("By Michael Ende:  " + books.titlesBy("Michael Ende"));
        // A stranger types this into the search box. Nobody has such a name, so the list should be empty.
        System.out.println("By a stranger:    " + books.titlesBy("nobody' or '1'='1"));
        System.out.println("Remove Momo:      " + books.remove("Momo"));
        System.out.println("Remove it again:  " + books.remove("Momo"));
    }
}
` },
        { name: 'PaperClient.java', hidden: true, source: `import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** A small model of JdbcClient, with three books in memory. */
class PaperClient {
    private final List<Map<String, String>> table = new ArrayList<>(List.of(
        Map.of("title", "Momo", "author", "Michael Ende", "year", "1973"),
        Map.of("title", "Heidi", "author", "Johanna Spyri", "year", "1880"),
        Map.of("title", "Dune", "author", "Frank Herbert", "year", "1965")));

    Statement sql(String text) {
        return new Statement(text);
    }

    record Rows(List<String> list) {
    }

    class Statement {
        private final String text;
        private final Map<String, String> values = new HashMap<>();

        Statement(String text) {
            this.text = text;
        }

        Statement param(String name, Object value) {
            values.put(name, String.valueOf(value));
            return this;
        }

        Rows query(Class<String> type) {
            return new Rows(matching().stream().map(row -> row.get("title")).toList());
        }

        int update() {
            List<Map<String, String>> found = matching();
            table.removeAll(found);
            return found.size();
        }

        private List<Map<String, String>> matching() {
            String condition = text.substring(text.indexOf(" where ") + 7);
            return table.stream().filter(row -> Arrays.stream(condition.split(" or ")).anyMatch(part -> {
                String[] sides = part.split("=", 2);
                return sides.length == 2 && value(sides[0].strip(), row).equals(value(sides[1].strip(), row));
            })).toList();
        }

        private String value(String piece, Map<String, String> row) {
            if (piece.length() > 1 && piece.startsWith("'") && piece.endsWith("'")) {
                return piece.substring(1, piece.length() - 1);
            }
            if (piece.startsWith(":")) {
                String name = piece.substring(1);
                if (!values.containsKey(name)) {
                    throw new IllegalArgumentException("The gap " + piece + " has no value. Hand it over with param");
                }
                return values.get(name);
            }
            if (!row.containsKey(piece)) {
                throw new IllegalArgumentException("The model does not understand this part of the SQL: " + piece);
            }
            return row.get(piece);
        }
    }
}
` },
      ],
      tests: [
        { id: 't1', description: 'titlesBy finds the book by Michael Ende', assert: 'Check.same("[Momo]", new BookQueries(new PaperClient()).titlesBy("Michael Ende").toString())' },
        { id: 't2', description: 'The trap of the stranger finds nothing', assert: 'Check.same("[]", new BookQueries(new PaperClient()).titlesBy("nobody\' or \'1\'=\'1").toString())' },
        { id: 't3', description: 'titlesFrom(1880) finds Heidi', assert: 'Check.same("[Heidi]", new BookQueries(new PaperClient()).titlesFrom(1880).toString())' },
        { id: 't4', description: 'remove gives back true for a book that is there, and then false', assert: '{ BookQueries b = new BookQueries(new PaperClient()); return Check.same("true, then false", b.remove("Dune") + ", then " + b.remove("Dune")); }' },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'project',
      id: 'books-in-postgres',
      title: 'Books That Stay',
      brief: 'The library app forgets all its books at every restart. Give it a real database, and write a second repository that uses it.',
      difficulty: 4,
      xp: 150,
      folder: 'spring-postgres',
      hints: [
        'Copy the three `spring.datasource` settings from the lesson, and add `spring.sql.init.mode=always`.',
        'The table in the lesson fits exactly. The file must be called schema.sql and lie in src/main/resources.',
        '`DatabaseBookRepository implements BookRepository`, with `@Repository` and a `JdbcClient` in its constructor.',
        'If the app says that it found 2 beans, `MemoryBookRepository` still has its `@Repository`.',
        'The classes `BookQueries` and `BookWriter` in the lesson hold nearly everything you need.',
      ],
      steps: [
        'Open the project and run `LocalDatabase`, in src/test/java. Wait for the line that says it is running, and leave it running.',
        'In application.properties, write the three settings for the database. The address is `jdbc:postgresql://localhost:5433/postgres`, and user name and password are both `postgres`.',
        'In src/main/resources, make a file `schema.sql` with the table `book`. Its columns are `id`, `title`, `author` and `year`. Add the setting that runs the file at every start.',
        'Make a class `DatabaseBookRepository` that implements `BookRepository` with `JdbcClient`. The comments in the interface say what each method does.',
        'Give your class `@Repository`, and remove `@Repository` from `MemoryBookRepository`. Now Spring uses yours.',
        'Run `LibraryApplication`. Write `{"title": "Heidi", "author": "Johanna Spyri", "year": 1880}` into a file `book.json` and send it with curl to `http://localhost:8080/books`.',
        'Open `http://localhost:8080/books`. Now stop the app, start it again, and reload the page. Heidi is still there.',
        'Come back here and check the project. The check uses a database of its own, so your books stay untouched.',
      ],
      starter: [
        pom('library', ['validation', 'jpa']),
        application('library'),
        localDatabase('library'),
        {
          name: 'src/main/resources/application.properties',
          source: `# 2. Tell the app where the database is.

# 3. Run schema.sql at every start.
`,
        },
        ...bookRecords,
        {
          name: `${libraryDir}/BookRepository.java`,
          source: `package com.example.library;

import java.util.List;
import java.util.Optional;

public interface BookRepository {

    /** All books, sorted by title. */
    List<Book> all();

    /** The books of this author, sorted by title. The name must be exactly the same. */
    List<Book> byAuthor(String author);

    /** The book with this id, or nothing. */
    Optional<Book> find(long id);

    /** Saves a new book and gives it back with its id. */
    Book add(NewBook book);

    /** Gives back false if there is no book with this id. */
    boolean remove(long id);
}
`,
        },
        {
          name: `${libraryDir}/MemoryBookRepository.java`,
          source: `package com.example.library;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;
import org.springframework.stereotype.Repository;

/** Forgets everything when the app stops. */
@Repository // 5. Remove this line when your own class is ready.
public class MemoryBookRepository implements BookRepository {

    private final Map<Long, Book> books = new ConcurrentHashMap<>();
    private final AtomicLong lastId = new AtomicLong();

    @Override
    public List<Book> all() {
        return books.values().stream().sorted(Comparator.comparing(Book::title)).toList();
    }

    @Override
    public List<Book> byAuthor(String author) {
        return all().stream().filter(b -> b.author().equals(author)).toList();
    }

    @Override
    public Optional<Book> find(long id) {
        return Optional.ofNullable(books.get(id));
    }

    @Override
    public Book add(NewBook book) {
        Book saved = new Book(lastId.incrementAndGet(), book.title(), book.author(), book.year());
        books.put(saved.id(), saved);
        return saved;
    }

    @Override
    public boolean remove(long id) {
        return books.remove(id) != null;
    }
}
`,
        },
        {
          name: `${libraryDir}/BookController.java`,
          source: `package com.example.library;

import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Finished. It does not care where the books are kept. */
@RestController
public class BookController {

    private final BookRepository books;

    public BookController(BookRepository books) {
        this.books = books;
    }

    @GetMapping("/books")
    public List<Book> all(@RequestParam(required = false) String author) {
        return author == null ? books.all() : books.byAuthor(author);
    }

    @GetMapping("/books/{id}")
    public ResponseEntity<Book> one(@PathVariable long id) {
        return ResponseEntity.of(books.find(id));
    }

    @PostMapping("/books")
    public ResponseEntity<Book> add(@Valid @RequestBody NewBook book) {
        return ResponseEntity.status(HttpStatus.CREATED).body(books.add(book));
    }

    @DeleteMapping("/books/{id}")
    public ResponseEntity<Void> remove(@PathVariable long id) {
        return books.remove(id) ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }
}
`,
        },
      ],
      checks: [checkDatabase('library'), requestCheck('library', 'BooksInDatabaseCheck', [
        'java.io.InputStream', 'java.util.List', 'java.util.Map', 'java.util.Properties', 'org.springframework.boot.builder.SpringApplicationBuilder',
        'org.springframework.jdbc.core.simple.JdbcClient', 'org.springframework.test.context.ContextConfiguration',
      ], `
@Autowired
JdbcClient jdbc;

@Test
void hasTheSettings() throws Exception {
    Properties settings = new Properties();
    try (InputStream file = getClass().getResourceAsStream("/application.properties")) {
        assertThat(file).as("The file application.properties").isNotNull();
        settings.load(file);
    }
    assertThat(settings.getProperty("spring.datasource.url")).as("spring.datasource.url in application.properties").isEqualTo("jdbc:postgresql://localhost:5433/postgres");
    assertThat(settings.getProperty("spring.datasource.username")).as("spring.datasource.username in application.properties").isEqualTo("postgres");
    assertThat(settings.getProperty("spring.datasource.password")).as("spring.datasource.password in application.properties").isEqualTo("postgres");
}

@Test
void hasTheTable() {
    assertThat(columns("book")).as("The columns of the table book").contains("id", "title", "author", "year");
}

@Test
void savesRows() throws Exception {
    long id = add("Momo", "Michael Ende", 1973);
    columns("book");
    List<Map<String, Object>> rows = jdbc.sql("select title, author, year from book where id = :id").param("id", id).query().listOfRows();
    assertThat(rows).as("Rows in the table book with id " + id + ", after POST /books").hasSize(1);
    assertThat(rows.getFirst()).as("The row of the new book").containsEntry("title", "Momo").containsEntry("author", "Michael Ende").containsEntry("year", 1973);
}

@Test
void findsBooks() throws Exception {
    long second = add("The Restless Night", "Ada Test", 1950);
    long first = add("A Quiet Day", "Ada Test", 1951);
    MvcTestResult one = get("/books/" + second);
    status("GET /books/" + second, one, 200);
    assertThat(one).bodyJson().extractingPath("$.title").as("The value of title in the answer").isEqualTo("The Restless Night");
    assertThat(one).bodyJson().extractingPath("$.year").as("The value of year in the answer").isEqualTo(1950);
    MvcTestResult byAuthor = app.get().uri("/books").param("author", "Ada Test").exchange();
    status("GET /books?author=Ada Test", byAuthor, 200);
    assertThat(byAuthor).bodyJson().extractingPath("$[*].title").asArray().as("The titles from GET /books?author=Ada Test, sorted").containsExactly("A Quiet Day", "The Restless Night");
    MvcTestResult all = get("/books");
    status("GET /books", all, 200);
    assertThat(all).bodyJson().extractingPath("$[*].title").asArray().as("The titles from GET /books").containsSubsequence("A Quiet Day", "The Restless Night");
    status("GET /books/999999, which does not exist,", get("/books/999999"), 404);
    assertThat(first).as("Every book gets its own id").isNotEqualTo(second);
}

@Test
void removesRows() throws Exception {
    long id = add("Soon Gone", "Nobody", 2000);
    status("DELETE /books/" + id, app.delete().uri("/books/" + id).exchange(), 204);
    status("GET /books/" + id + " after it was removed", get("/books/" + id), 404);
    status("DELETE /books/" + id + " for the second time", app.delete().uri("/books/" + id).exchange(), 404);
}

@Test
void isSafeFromInjection() throws Exception {
    long id = add("Ender's Game", "Scott O'Card", 1985);
    status("GET /books/" + id, get("/books/" + id), 200);
    MvcTestResult answer = app.get().uri("/books").param("author", "nobody' or '1'='1").exchange();
    status("GET /books?author=nobody' or '1'='1", answer, 200);
    assertThat(answer.getResponse().getContentAsString()).as("Nobody has this strange name, so GET /books?author=nobody' or '1'='1 should give an empty list").isEqualTo("[]");
}

@Test
void survivesARestart() throws Exception {
    long id = add("Still Here", "Somebody", 1999);
    try (var second = new SpringApplicationBuilder(LibraryApplication.class).initializers(new CheckDatabase()).run("--server.port=0")) {
        assertThat(second.getBean(BookRepository.class).find(id)).as("The book Still Here, after the app started a second time").isPresent();
    } catch (RuntimeException e) {
        Throwable reason = e;
        while (reason.getCause() != null) reason = reason.getCause();
        throw new AssertionError("The app did not start a second time: " + reason.getMessage());
    }
}

long add(String title, String author, int year) throws Exception {
    MvcTestResult answer = post("/books", "{\\"title\\": \\"" + title + "\\", \\"author\\": \\"" + author + "\\", \\"year\\": " + year + "}");
    status("POST /books for " + title, answer, 201);
    String json = answer.getResponse().getContentAsString();
    assertThat(json).as("The answer to POST /books").containsPattern("\\"id\\":[0-9]+");
    return Long.parseLong(json.replaceAll(".*\\"id\\":([0-9]+).*", "$1"));
}

${TABLE_CHECK}`, ['@SpringBootTest', '@ContextConfiguration(initializers = CheckDatabase.class)'])],
      tests: [
        { id: 'hasTheSettings', description: 'The settings point to LocalDatabase on port 5433' },
        { id: 'hasTheTable', description: 'The table `book` is made when the app starts' },
        { id: 'savesRows', description: '`POST /books` saves a row in the table' },
        { id: 'findsBooks', description: 'One book, the books of an author and all books are found and sorted' },
        { id: 'removesRows', description: '`DELETE` removes the row, and an unknown id gives 404' },
        { id: 'isSafeFromInjection', description: 'Quotes in a value do no harm' },
        { id: 'survivesARestart', description: 'The books are still there after a restart' },
      ],
      solution: [
        {
          name: 'src/main/resources/application.properties',
          source: `${LOCAL_DATABASE_SETTINGS}

spring.sql.init.mode=always
`,
        },
        {
          name: 'src/main/resources/schema.sql',
          source: `create table if not exists book (
    id     bigint generated always as identity primary key,
    title  text not null,
    author text not null,
    year   int  not null
);
`,
        },
        {
          name: `${libraryDir}/DatabaseBookRepository.java`,
          source: `package com.example.library;

import java.util.List;
import java.util.Optional;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
public class DatabaseBookRepository implements BookRepository {

    private final JdbcClient jdbc;

    public DatabaseBookRepository(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    public List<Book> all() {
        return jdbc.sql("select id, title, author, year from book order by title")
            .query(Book.class)
            .list();
    }

    @Override
    public List<Book> byAuthor(String author) {
        return jdbc.sql("select id, title, author, year from book where author = :author order by title")
            .param("author", author)
            .query(Book.class)
            .list();
    }

    @Override
    public Optional<Book> find(long id) {
        return jdbc.sql("select id, title, author, year from book where id = :id")
            .param("id", id)
            .query(Book.class)
            .optional();
    }

    @Override
    public Book add(NewBook book) {
        long id = jdbc.sql("insert into book (title, author, year) values (:title, :author, :year) returning id")
            .param("title", book.title())
            .param("author", book.author())
            .param("year", book.year())
            .query(Long.class)
            .single();
        return new Book(id, book.title(), book.author(), book.year());
    }

    @Override
    public boolean remove(long id) {
        int rows = jdbc.sql("delete from book where id = :id")
            .param("id", id)
            .update();
        return rows == 1;
    }
}
`,
        },
        {
          name: `${libraryDir}/MemoryBookRepository.java`,
          source: `package com.example.library;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

/** Forgets everything when the app stops. Spring does not use it any more. */
public class MemoryBookRepository implements BookRepository {

    private final Map<Long, Book> books = new ConcurrentHashMap<>();
    private final AtomicLong lastId = new AtomicLong();

    @Override
    public List<Book> all() {
        return books.values().stream().sorted(Comparator.comparing(Book::title)).toList();
    }

    @Override
    public List<Book> byAuthor(String author) {
        return all().stream().filter(b -> b.author().equals(author)).toList();
    }

    @Override
    public Optional<Book> find(long id) {
        return Optional.ofNullable(books.get(id));
    }

    @Override
    public Book add(NewBook book) {
        Book saved = new Book(lastId.incrementAndGet(), book.title(), book.author(), book.year());
        books.put(saved.id(), saved);
        return saved;
    }

    @Override
    public boolean remove(long id) {
        return books.remove(id) != null;
    }
}
`,
        },
      ],
      solutionAfterAttempts: 4,
    },
    {
      kind: 'quiz',
      id: 'quiz',
      title: 'Connect to PostgreSQL',
      brief: 'Read queries, spot a dangerous one, and find out why an app does not start.',
      difficulty: 3,
      xp: 90,
      hints: ['Ask who keeps the data: your app or the database?', 'A value belongs next to the SQL, never inside it.'],
      passThreshold: 0.75,
      questions: [
        {
          id: 'q1', type: 'choice', style: 'concept', prompt: 'Your app keeps its books in a `ConcurrentHashMap`. You stop the app and start it again. What happened to the books?',
          options: [
            { id: 'a', text: 'They are gone' },
            { id: 'b', text: 'They are still there, because the map is safe for many requests', feedback: 'That helps while the app runs. The map still lives in the memory of the app.' },
            { id: 'c', text: 'Spring saved them into a file', feedback: 'Spring does not do this by itself.' },
          ],
          correct: ['a'], explanation: 'The map is a part of the running program. When the program ends, its memory is given back.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading', prompt: 'The text in `title` comes from a request. What is wrong here?', codeLanguage: 'java',
          code: `return jdbc.sql("select id, title, author, year from book where title = '" + title + "'")
    .query(Book.class)
    .list();`,
          options: [
            { id: 'a', text: 'It needs `optional()` in place of `list()`', feedback: 'Several books can have the same title, so a list is fine.' },
            { id: 'b', text: 'Nothing, because the quotes protect the value', feedback: 'A quote inside the value ends the text early. Then the quotes protect nothing.' },
            { id: 'c', text: 'The value is glued into the SQL, so a visitor can change the query' },
          ],
          correct: ['c'], explanation: 'This is SQL injection. Write `where title = :title` and hand over the value with `param`.',
        },
        {
          id: 'q3', type: 'fill', style: 'fill-gap', prompt: 'The query has a gap called `:id`. Which method hands over the value?', codeLanguage: 'java',
          code: `jdbc.sql("delete from book where id = :id")
    .____("id", id)
    .update();`,
          accept: ['param'], explanation: '`param` takes the name of the gap without the colon, and then the value.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario', prompt: 'The app stops at the start. The last line says `Connection to localhost:5433 refused`. What do you do first?',
          options: [
            { id: 'a', text: 'Change the password in application.properties', feedback: 'Nobody has asked for a password yet. The app did not reach the database at all.' },
            { id: 'b', text: 'Look whether the database is running, and on which port' },
            { id: 'c', text: 'Write a new schema.sql', feedback: 'The app has to reach the database before it can run this file.' },
          ],
          correct: ['b'], explanation: '"Refused" means that no program listens on this port. Start the database, or repair the port in the settings.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept', prompt: '`jdbc.sql("delete ...").param("id", 12).update()` gives back 0. What does that mean?',
          options: [
            { id: 'a', text: 'There was no row with this id' },
            { id: 'b', text: 'Everything went well, and one row was removed', feedback: 'Then the number would be 1. It says how many rows were changed.' },
            { id: 'c', text: 'The database is not running', feedback: 'Then you would get an exception, not a number.' },
          ],
          correct: ['a'], explanation: 'The number counts the rows. With 0, you can answer 404.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario', prompt: 'schema.sql holds `create table book (...)`. The first start works, and the second one fails. Why?',
          options: [
            { id: 'a', text: 'The database deletes the table when the app stops', feedback: 'It keeps the table. That is exactly the problem here.' },
            { id: 'b', text: 'A file can only be read once', feedback: 'The file is read at every start.' },
            { id: 'c', text: 'The table is still there, and the file tries to make it again' },
          ],
          correct: ['c'], explanation: 'The table survives the restart, like the rows. `create table if not exists` does nothing when it is already there.',
        },
      ],
    },
  ],
  masteryRequires: ['books-in-postgres', 'quiz'],
};

/* ================================================================== */
/* spring.jpa                                                           */
/* ================================================================== */

const museumDir = mainDir('museum');

const jpa: Lesson = {
  estimatedMinutes: 85,
  objectives: [
    { id: 'o1', text: 'Turn a class into an entity that fits a table.' },
    { id: 'o2', text: 'Save, find and remove objects with a repository that you only declare.' },
    { id: 'o3', text: 'Write queries with method names, and with `@Query` when names are not enough.' },
    { id: 'o4', text: 'Change a saved object, and know when the change reaches the database.' },
    { id: 'o5', text: 'Let the app compare classes and tables, and keep entities inside.' },
  ],
  newTerms: [
    { term: 'entity', plain: 'An object that stands for one row of a table. Its class says which table and columns belong to it.' },
    { term: 'Hibernate', plain: 'The library that does the work behind JPA. It writes the SQL for you.' },
    { term: 'query method', plain: 'A method without a body. Spring reads its name and makes the query from it.' },
    { term: 'transaction', plain: 'A group of changes in the database that happen together or not at all.', concept: 'transactions' },
    { term: '@Transactional', plain: 'Opens a transaction for a method. When the method ends, its changes are saved together.', concept: 'spring-transactional' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'An archivist who knows your cards',
      intro: 'In the last lesson, you walked to the archive with exact instructions for every step. Now the library hires an archivist. You hand over a card and say "keep this". The archivist knows which drawer to open.',
      pairs: [
        { icon: '📇', everyday: 'A filled-in card with a number', idea: 'An [[entity]]: one object for one row' },
        { icon: '👓', everyday: 'The archivist, who knows every drawer', idea: 'A repository: save, find, remove' },
        { icon: '🗣️', everyday: '"All cards of this author, oldest first"', idea: 'A [[query method]]: its name is the question' },
        { icon: '📠', everyday: 'The copy that a visitor gets, without the notes on the back', idea: 'A record for the outside world. The card itself stays in the house' },
      ],
      limits: 'The archivist is quick with everyday wishes. For special questions you still need to know the drawers yourself. So the SQL you learned stays useful.',
    },
    {
      kind: 'text',
      heading: 'The same SQL again and again',
      body: 'With `JdbcClient` you wrote an insert, two selects and a delete for books. Members need the same four statements, only with other names. Loans need them too.\n\n**JPA** is the standard way in Java to skip this work. You describe once how a class fits its table. Then a library writes the SQL. That library is [[Hibernate]].\n\nThe part of Spring that makes it comfortable is called **Spring Data JPA**. On start.spring.io, choose it together with the PostgreSQL Driver.',
    },
    {
      kind: 'code',
      heading: 'A class that fits a table',
      language: 'java',
      code: `@Entity
public class Book {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    private String author;
    private int year;

    protected Book() {
        // Hibernate needs this one
    }

    public Book(String title, String author, int year) {
        this.title = title;
        this.author = author;
        this.year = year;
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getAuthor() { return author; }
    public int getYear() { return year; }

    public void rename(String title) {
        this.title = title;
    }
}`,
      caption: 'Most of this is an ordinary class with private fields. Only three annotations are new.',
    },
    {
      kind: 'steps',
      heading: 'What is special about this class',
      steps: [
        { title: '`@Entity`', detail: 'One object of this class stands for one row of the table.' },
        { title: '`@Id`', detail: 'This field is the primary key. It says which row the object stands for.' },
        { title: '`@GeneratedValue(strategy = GenerationType.IDENTITY)`', detail: 'The database chooses the number, because the column says `generated always as identity`.' },
        { title: '`Long`, not `long`', detail: 'The wrapper type can be null. A new book has the id null until it is saved.' },
        { title: 'No method to set the id', detail: 'Nobody in your code should choose or change it.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Names, and the empty constructor',
      body: 'The class `Book` belongs to the table `book`. A field `loanDays` belongs to the column `loan_days`. When a name does not fit, say so with `@Table(name = "...")` or `@Column(name = "...")`.\n\nWhy is there a constructor without parameters? When Hibernate reads a row, it first makes an empty object. Then it fills in the fields. It may be `protected`, so that nobody else uses it by accident.',
    },
    {
      kind: 'callout',
      tone: 'insight',
      title: 'Why not a record?',
      body: 'You like records by now, and that is good. But a record never changes after it was made, and it has no empty constructor.\n\nAn entity lives longer. It is loaded, changed and saved again. So entities are ordinary classes. Records stay perfect for everything that goes in and out of your app.',
    },
    {
      kind: 'code',
      heading: 'A repository without a body',
      language: 'java',
      code: `public interface BookRepository extends JpaRepository<Book, Long> {
}`,
      caption: 'That is all! An interface can extend another one, and then it has all its methods too. In the angle brackets stand the entity and the type of its id. Spring sees this interface at the start and makes the class behind it. It is a bean, so you can ask for it in a constructor.',
    },
    {
      kind: 'code',
      heading: 'What you get for free',
      language: 'text',
      code: `save(book)        insert a new row, or update an old one
findById(7L)      an Optional with the book, or empty
findAll()         all books, as a list
existsById(7L)    true or false
count()           how many rows there are
deleteById(7L)    remove the row, if there is one
delete(book)      remove the row of this book`,
      caption: 'The L in 7L makes the number a long. save looks at the id. If it is null, the book is new. After that, the book knows its id. Notice that deleteById says nothing when there is no such row. If you want a 404 then, find the book first and hand it to delete.',
    },
    {
      kind: 'sequence',
      heading: 'Saving a new book',
      intro: 'Your service calls save. Watch who writes the SQL.',
      lanes: [
        { id: 'service', label: 'BookService', icon: '⚙️', sub: 'your class' },
        { id: 'repo', label: 'BookRepository', icon: '📦', sub: 'made by Spring' },
        { id: 'hibernate', label: 'Hibernate', icon: '🧙', sub: 'writes the SQL' },
        { id: 'db', label: 'PostgreSQL', icon: '🗄️' },
      ],
      steps: [
        { from: 'service', label: 'new Book(...)', note: 'The book exists only in your app. Its id is null.' },
        { from: 'service', to: 'repo', label: 'save(book)', note: 'You call an ordinary method.' },
        { from: 'repo', to: 'hibernate', label: 'a new entity', note: 'The id is null, so this book must be new.' },
        { from: 'hibernate', to: 'db', label: 'insert into book ...', note: 'Hibernate knows the table and the columns from your class. The values travel as parameters, so injection is no danger.' },
        { from: 'db', to: 'hibernate', label: 'id 7', note: 'The database chose the next number.' },
        { from: 'hibernate', to: 'service', label: 'book with id 7', note: 'Hibernate puts the number into your object. Now it stands for a row.', tone: 'good' },
      ],
    },
    {
      kind: 'code',
      heading: 'The name is the query',
      language: 'java',
      code: `// File: BookSearch.java
public interface BookSearch extends JpaRepository<Book, Long> {

    List<Book> findByAuthor(String author);

    List<Book> findByAuthorIgnoreCaseOrderByYear(String author);

    List<Book> findByYearBetween(int from, int to);

    boolean existsByTitleAndAuthor(String title, String author);
}`,
      caption: 'Spring takes each name apart: find, by author, ignore upper and lower case, order by year. The words must be the names of the fields. With a typing mistake, the app does not start and tells you which name it does not know.',
    },
    {
      kind: 'text',
      heading: 'When a name is not enough',
      body: 'Names with two or three parts are easy to read. With five parts, nobody understands them any more. And some questions do not fit into a name at all.\n\nThen write the query yourself, with `@Query`. It looks like SQL, but it talks about **classes and fields**, not about tables and columns.',
    },
    {
      kind: 'code',
      heading: 'Your own query',
      language: 'java',
      code: `// File: AuthorSearch.java
import org.springframework.data.jpa.repository.Query;

public interface AuthorSearch extends JpaRepository<Book, Long> {

    @Query("select distinct b.author from Book b order by b.author")
    List<String> authors();

    @Query("select b from Book b where b.year < :year and b.author <> :author")
    List<Book> olderThan(int year, String author);
}`,
      caption: 'Book with a capital letter is the class. The gaps such as :year take their values from the parameters with the same names. Never glue values into this text either. If your editor offers two imports for Query, take the one from Spring, as shown.',
    },
    {
      kind: 'text',
      heading: 'Changing a book',
      body: 'Here comes the part that surprises everyone. To change a saved object, you load it and change it. That is all. You do not call save.\n\nThis works inside a method with [[@Transactional]]. It opens a [[transaction]]. While it is open, Hibernate remembers every object that it loaded. At the end, it compares. If a field is different now, it sends an update.\n\nA later lesson is all about transactions. For now, remember one rule: **a method that changes a loaded object needs `@Transactional`.**',
    },
    {
      kind: 'text',
      heading: 'Get it, or throw',
      body: '`findById` gives back an Optional. Often you want the book, and an exception if there is none. There is a short way to say that: `orElseThrow`.\n\nIn its brackets you write how to make the exception:\n\n- `orElseThrow(BookNotFoundException::new)` calls the constructor without parameters;\n- `orElseThrow(() -> new BookNotFoundException(id))` is the form for a constructor that wants the id.\n\nIf the Optional holds a book, you get the book, and no exception is made.',
    },
    {
      kind: 'code',
      heading: 'Load, change, done',
      language: 'java',
      code: `// File: BookNotFoundException.java
@ResponseStatus(HttpStatus.NOT_FOUND)
public class BookNotFoundException extends RuntimeException {
}
// File: BookService.java
@Service
public class BookService {

    private final BookRepository books;

    public BookService(BookRepository books) {
        this.books = books;
    }

    @Transactional
    public void rename(long id, String newTitle) {
        Book book = books.findById(id).orElseThrow(BookNotFoundException::new);
        book.rename(newTitle);
        // no save: the change is written when the method ends
    }
}`,
      caption: 'Take @Transactional from the package org.springframework.transaction.annotation. Without it, the change would be lost, and there would be no error.',
    },
    {
      kind: 'trace',
      heading: 'How Hibernate notices a change',
      intro: 'This is the idea in plain Java. Hibernate keeps a copy of the old values and compares at the end.',
      language: 'java',
      code: `class Book {
    String title;
    Book(String title) { this.title = title; }
}

Book book = new Book("Heidy");
String before = book.title;

book.title = "Heidi";

if (!book.title.equals(before)) {
    System.out.println("update book set title=? where id=?");
    System.out.println("title is now " + book.title);
}`,
      steps: [
        { line: 6, say: 'Hibernate reads a row and makes a book. The title has a typing mistake.', vars: { book: 'Book: title "Heidy"' } },
        { line: 7, say: 'It also puts the old value aside. You never see this copy.', vars: { book: 'Book: title "Heidy"', before: '"Heidy"' } },
        { line: 9, say: 'Your code repairs the title. This changes only the object in your app.', vars: { book: 'Book: title "Heidi"', before: '"Heidy"' } },
        { line: 11, say: 'Your method ends. Now Hibernate compares the two titles. They are different.', vars: { book: 'Book: title "Heidi"', before: '"Heidy"' } },
        { line: 12, say: 'So it writes an update for this one row. The real one names all columns of the table.', vars: { book: 'Book: title "Heidi"', before: '"Heidy"' }, out: 'update book set title=? where id=?' },
        { line: 13, say: 'The new title travels as a parameter. If nothing had changed, there would be no SQL at all.', vars: { book: 'Book: title "Heidi"', before: '"Heidy"' }, out: 'title is now Heidi' },
      ],
    },
    {
      kind: 'code',
      heading: 'See the SQL with your own eyes',
      language: 'text',
      code: `# application.properties, while you are learning
spring.jpa.show-sql=true

# what the app then prints
Hibernate: insert into book (author,title,year) values (?,?,?)
Hibernate: select b1_0.id,b1_0.author,b1_0.title,b1_0.year from book b1_0 where b1_0.id=?`,
      caption: 'Each question mark is a parameter. Look at these lines often. They are the best way to learn what a repository really does.',
    },
    {
      kind: 'text',
      heading: 'Who makes the tables?',
      body: 'You still make them yourself, in schema.sql. But the class and the table can drift apart. Somebody adds a field and forgets the column.\n\nOne setting takes care of that: `spring.jpa.hibernate.ddl-auto`. These are its useful values:\n\n- `validate`: compare every entity with its table. If something does not fit, the app does not start.\n- `none`: do nothing. Mistakes show up later, when a query fails.\n- `update`: Hibernate changes the tables by itself.\n\nUse `validate`.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Why not "update"?',
      body: 'It looks wonderful: you change a class, and the table follows. For a quick try on your own computer, that is fine.\n\nIn [[production]] it is dangerous. When you rename a field, Hibernate cannot know that. It adds a new, empty column, and the old one stays behind with all the data. Nobody checked the change, and nobody can say later what happened.\n\nThe values `create` and `create-drop` are worse. They delete your tables.',
    },
    {
      kind: 'code',
      heading: 'Do not send entities to the outside',
      language: 'java',
      code: `// File: BookView.java
public record BookView(Long id, String title, String author) {

    static BookView of(Book book) {
        return new BookView(book.getId(), book.getTitle(), book.getAuthor());
    }
}
// File: BookController.java
@RestController
public class BookController {

    private final BookRepository books;

    public BookController(BookRepository books) {
        this.books = books;
    }

    @GetMapping("/books")
    public List<BookView> all() {
        return books.findAll().stream().map(BookView::of).toList();
    }
}`,
      caption: 'For an ordinary class, Spring writes the value of every getter into the JSON. The record instead lists exactly what the world may see. If somebody adds a field with private notes to Book, it stays inside. You can also rename a field without breaking your clients.',
    },
    {
      kind: 'text',
      heading: 'JPA or SQL?',
      body: 'You do not have to choose one for ever. Both can live in the same app, on the same tables.\n\n- For saving, loading and changing single objects, JPA saves you a lot of work.\n- For reports with sums and many tables, SQL with `JdbcClient` is often clearer.\n\nJPA does not free you from knowing SQL. It writes the SQL, but you must be able to read it.',
    },
    {
      kind: 'summary',
      points: [
        'An entity is a class with `@Entity` and `@Id`. One object stands for one row.',
        'An interface that extends `JpaRepository` can save, find and remove without any code.',
        'Method names become queries. For harder questions, use `@Query`.',
        'Inside `@Transactional`, a changed object is saved by itself.',
        'Use `validate` for ddl-auto, and send records to the outside, not entities.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Leaving out the constructor without parameters.', why: 'As soon as you write a constructor of your own, Java stops making the empty one. Then Hibernate cannot make an object from a row.', fix: 'Add `protected Book() {}` to the entity.' },
    { mistake: 'Changing a loaded object without `@Transactional`.', why: 'The transaction is over as soon as `findById` is done. Nobody compares the values at the end, so the change is lost silently.', fix: 'Put `@Transactional` on the service method that loads and changes the object.' },
    { mistake: 'Giving back an entity from a controller.', why: 'Every field becomes part of the answer, also the private ones. Each change of the table changes your API.', fix: 'Map the entity to a record with only the parts that clients need.' },
  ],
  realWorld: [
    'Nearly every company that uses Spring Boot uses JPA somewhere. "Spring Data JPA" and "Hibernate" stand in most job adverts for Java backends.',
    'Leaks have happened because an app sent a whole entity, with the stored password of the user in it. A record for the answer prevents this.',
    'Experienced people switch on show-sql or a similar tool whenever a page is slow. The number of queries often explains everything.',
  ],
  activities: [
    {
      kind: 'match',
      id: 'name-to-query',
      title: 'Read the Method Name',
      brief: 'A shop sells bikes. Drop each wish on the method that answers it.',
      difficulty: 2,
      xp: 60,
      hints: ['Read the name aloud, word by word.', '`existsBy` answers yes or no. `countBy` answers with a number.'],
      targets: [
        { id: 'colour', label: 'findByColour(...)' },
        { id: 'between', label: 'findByPriceBetween(...)' },
        { id: 'order', label: 'findByColourOrderByPrice(...)' },
        { id: 'exists', label: 'existsByNumber(...)' },
        { id: 'count', label: 'countByColour(...)' },
      ],
      cards: [
        { id: 'c1', label: 'All red bikes, in any order', targetId: 'colour', wrongFeedback: 'There is one condition, the colour, and no wish about the order.' },
        { id: 'c2', label: 'All red bikes, the cheapest first', targetId: 'order', wrongFeedback: 'The order matters here, so it must be in the name.' },
        { id: 'c3', label: 'Bikes that cost 200 to 400 euros', targetId: 'between', wrongFeedback: 'Two numbers, and everything from the first to the second.' },
        { id: 'c4', label: 'Is there a bike with the number A-17?', targetId: 'exists', wrongFeedback: 'The answer is yes or no, not a bike.' },
        { id: 'c5', label: 'How many blue bikes do we have?', targetId: 'count', wrongFeedback: 'The answer is a number. You do not need the bikes themselves.' },
      ],
    },
    {
      kind: 'java',
      id: 'paper-repository',
      title: 'Warm-Up: What save Does',
      brief: 'Build a tiny repository by hand, with a map in place of the table. Then nothing about `save` and `findById` is magic any more.',
      difficulty: 1,
      xp: 50,
      hints: [
        'For job 1, count first and then use the number: `lastId = lastId + 1;`, and on the next line `book.id = lastId;`.',
        'For job 2, the id is the key and the book is the value: `table.put(book.id, book);`.',
        'For job 3, `table.get(id)` gives the book or null. `Optional.ofNullable(...)` turns both into an Optional.',
      ],
      starter: [
        {
          name: 'PaperRepository.java',
          source: `import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

class PaperRepository {
    private final Map<Long, Book> table = new HashMap<>();
    private long lastId = 0;

    Book save(Book book) {
        if (book.id == null) {
            // 1. This book is new. Count lastId up by 1, and give the book this id.
        }
        // 2. Put the book into the table, under its id.

        return book;
    }

    Optional<Book> findById(long id) {
        // 3. Give back the book with this id. If there is none, the Optional is empty.
        return Optional.empty();
    }

    int count() {
        return table.size();
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'PaperRepository.java',
          source: `import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

class PaperRepository {
    private final Map<Long, Book> table = new HashMap<>();
    private long lastId = 0;

    Book save(Book book) {
        if (book.id == null) {
            lastId = lastId + 1;
            book.id = lastId;
        }
        table.put(book.id, book);
        return book;
    }

    Optional<Book> findById(long id) {
        return Optional.ofNullable(table.get(id));
    }

    int count() {
        return table.size();
    }
}
`,
        },
      ],
      support: [
        { name: 'Book.java', source: `class Book {
    Long id;
    String title;

    Book(String title) {
        this.title = title;
    }
}
` },
        { name: 'Main.java', source: `public class Main {
    public static void main(String[] args) {
        PaperRepository books = new PaperRepository();
        Book heidi = new Book("Heidi");
        System.out.println("Before save: " + heidi.id);
        books.save(heidi);
        System.out.println("After save:  " + heidi.id);
        books.save(heidi);
        System.out.println("Books in the table after a second save: " + books.count());
        System.out.println("Is there a book 1? " + books.findById(1).isPresent());
        System.out.println("Is there a book 9? " + books.findById(9).isPresent());
    }
}
` },
      ],
      tests: [
        { id: 't1', description: 'The first two new books get the ids 1 and 2', assert: '{ PaperRepository r = new PaperRepository(); return Check.same("1 and 2", r.save(new Book("Heidi")).id + " and " + r.save(new Book("Momo")).id); }' },
        { id: 't2', description: 'A book that is saved twice keeps its id, and is in the table once', assert: '{ PaperRepository r = new PaperRepository(); Book b = new Book("Heidi"); r.save(b); r.save(b); return Check.same("id 1, 1 book", "id " + b.id + ", " + r.count() + " book" + (r.count() == 1 ? "" : "s")); }' },
        { id: 't3', description: 'findById finds a saved book', assert: '{ PaperRepository r = new PaperRepository(); r.save(new Book("Heidi")); r.save(new Book("Momo")); return Check.same("Momo", r.findById(2).map(b -> b.title).orElse("(an empty Optional)")); }' },
        { id: 't4', description: 'For an unknown id, findById gives an empty Optional', assert: '{ PaperRepository r = new PaperRepository(); r.save(new Book("Heidi")); return Check.same("found 1: true, found 9: false", "found 1: " + r.findById(1).isPresent() + ", found 9: " + r.findById(9).isPresent()); }' },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'project',
      id: 'museum-paintings',
      title: 'The Museum Archive',
      brief: 'A museum has a table for its paintings, but its app does not use it yet. Turn the class into an entity and let a repository do the work.',
      difficulty: 4,
      xp: 150,
      folder: 'spring-jpa',
      hints: [
        'The entity needs four things: `@Entity`, `@Id`, `@GeneratedValue(strategy = GenerationType.IDENTITY)` and an empty constructor.',
        '`public interface PaintingRepository extends JpaRepository<Painting, Long>`. Ask for it in the constructor of `PaintingService`.',
        'By artist: `findByArtistIgnoreCaseOrderByPaintedIn(String artist)`. By years: `findByPaintedInBetweenOrderByPaintedIn(int from, int to)`.',
        'For one painting: `paintings.findById(id).orElseThrow(() -> new PaintingNotFoundException(id))`.',
        'To move a painting, load it and call `moveTo`. The method in the service needs `@Transactional`.',
      ],
      steps: [
        'Stop the `LocalDatabase` of the last project, if it is still running. Open this project and run its own `LocalDatabase`.',
        'Look at `schema.sql`, `Painting` and `PaintingView`. The settings are ready. With `validate`, the app compares your entity with the table at every start.',
        'Turn `Painting` into an entity. The database chooses the id.',
        'Make an interface `PaintingRepository` that extends `JpaRepository`.',
        'In `PaintingService`, ask for the repository. Then write `all`, `find` and `add`.',
        'Write `byArtist`: upper and lower case do not matter, and the oldest painting comes first. Then write `between`, also with the oldest first.',
        'Write `move`: load the painting, call `moveTo`, and let Hibernate save the change. Then write `remove`.',
        'Run `MuseumApplication` and add a painting with curl. The address is `http://localhost:8080/paintings`, and the parts are those of `NewPainting`. Read the SQL that the app prints.',
        'Come back here and check the project.',
      ],
      starter: [
        pom('museum', ['validation', 'jpa']),
        application('museum'),
        localDatabase('museum'),
        {
          name: 'src/main/resources/application.properties',
          source: `${LOCAL_DATABASE_SETTINGS}

spring.sql.init.mode=always
spring.jpa.hibernate.ddl-auto=validate
spring.jpa.show-sql=true
# A later lesson explains this one. It keeps database work inside your services.
spring.jpa.open-in-view=false
`,
        },
        {
          name: 'src/main/resources/schema.sql',
          source: `create table if not exists painting (
    id          bigint generated always as identity primary key,
    title       text not null,
    artist      text not null,
    painted_in  int  not null,
    room        text not null,
    insured_for int  not null
);
`,
        },
        {
          name: `${museumDir}/Painting.java`,
          source: `package com.example.museum;

// 3. Turn this class into an entity.
public class Painting {

    private Long id;

    private String title;
    private String artist;
    private int paintedIn;
    private String room;
    private int insuredFor;

    public Painting(String title, String artist, int paintedIn, String room, int insuredFor) {
        this.title = title;
        this.artist = artist;
        this.paintedIn = paintedIn;
        this.room = room;
        this.insuredFor = insuredFor;
    }

    public void moveTo(String newRoom) {
        this.room = newRoom;
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getArtist() { return artist; }
    public int getPaintedIn() { return paintedIn; }
    public String getRoom() { return room; }
    public int getInsuredFor() { return insuredFor; }
}
`,
        },
        {
          name: `${museumDir}/PaintingView.java`,
          source: `package com.example.museum;

/** What visitors may see. The insured value stays inside. */
public record PaintingView(Long id, String title, String artist, int paintedIn, String room) {

    static PaintingView of(Painting p) {
        return new PaintingView(p.getId(), p.getTitle(), p.getArtist(), p.getPaintedIn(), p.getRoom());
    }
}
`,
        },
        {
          name: `${museumDir}/NewPainting.java`,
          source: `package com.example.museum;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record NewPainting(
    @NotBlank String title,
    @NotBlank String artist,
    @NotNull Integer paintedIn,
    @NotBlank String room,
    @NotNull @Min(0) Integer insuredFor
) {}
`,
        },
        {
          name: `${museumDir}/NewRoom.java`,
          source: `package com.example.museum;

import jakarta.validation.constraints.NotBlank;

public record NewRoom(@NotBlank String room) {}
`,
        },
        {
          name: `${museumDir}/PaintingNotFoundException.java`,
          source: `package com.example.museum;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@ResponseStatus(HttpStatus.NOT_FOUND)
public class PaintingNotFoundException extends RuntimeException {

    public PaintingNotFoundException(long id) {
        super("There is no painting with id " + id);
    }
}
`,
        },
        {
          name: `${museumDir}/PaintingService.java`,
          source: `package com.example.museum;

import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class PaintingService {

    // 5. Ask for the PaintingRepository in a constructor.

    /** All paintings, in any order. */
    public List<Painting> all() {
        return List.of();
    }

    /** One painting, or a PaintingNotFoundException. */
    public Painting find(long id) {
        throw new PaintingNotFoundException(id);
    }

    /** Saves the painting and gives it back with its id. */
    public Painting add(Painting painting) {
        return painting;
    }

    // 6. The paintings of an artist. MONET and Monet are the same. The oldest comes first.
    public List<Painting> byArtist(String artist) {
        return List.of();
    }

    // 6. The paintings from these years, with both years included. The oldest comes first.
    public List<Painting> between(int from, int to) {
        return List.of();
    }

    // 7. Hangs the painting in another room. An unknown id gives a PaintingNotFoundException.
    public Painting move(long id, String newRoom) {
        return find(id);
    }

    // 7. Removes the painting. An unknown id gives a PaintingNotFoundException.
    public void remove(long id) {
    }
}
`,
        },
        {
          name: `${museumDir}/PaintingController.java`,
          source: `package com.example.museum;

import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Finished. It turns every painting into a PaintingView before it goes out. */
@RestController
public class PaintingController {

    private final PaintingService paintings;

    public PaintingController(PaintingService paintings) {
        this.paintings = paintings;
    }

    @GetMapping("/paintings")
    public List<PaintingView> all() {
        return views(paintings.all());
    }

    @GetMapping("/paintings/{id}")
    public PaintingView one(@PathVariable long id) {
        return PaintingView.of(paintings.find(id));
    }

    @GetMapping("/artists/{artist}/paintings")
    public List<PaintingView> byArtist(@PathVariable String artist) {
        return views(paintings.byArtist(artist));
    }

    @GetMapping("/years")
    public List<PaintingView> between(@RequestParam int from, @RequestParam int to) {
        return views(paintings.between(from, to));
    }

    @PostMapping("/paintings")
    @ResponseStatus(HttpStatus.CREATED)
    public PaintingView add(@Valid @RequestBody NewPainting p) {
        return PaintingView.of(paintings.add(new Painting(p.title(), p.artist(), p.paintedIn(), p.room(), p.insuredFor())));
    }

    @PutMapping("/paintings/{id}/room")
    public PaintingView move(@PathVariable long id, @Valid @RequestBody NewRoom body) {
        return PaintingView.of(paintings.move(id, body.room()));
    }

    @DeleteMapping("/paintings/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void remove(@PathVariable long id) {
        paintings.remove(id);
    }

    private static List<PaintingView> views(List<Painting> paintings) {
        return paintings.stream().map(PaintingView::of).toList();
    }
}
`,
        },
      ],
      checks: [checkDatabase('museum'), requestCheck('museum', 'PaintingsCheck', [
        'jakarta.persistence.EntityManagerFactory', 'java.util.List', 'java.util.Map', 'org.springframework.jdbc.core.simple.JdbcClient', 'org.springframework.test.context.ContextConfiguration',
      ], `
@Autowired
JdbcClient jdbc;

@Autowired
EntityManagerFactory jpa;

@Test
void paintingIsAnEntity() {
    assertThat(jpa.getMetamodel().getEntities().stream().map(e -> e.getName()).toList()).as("The entities that Hibernate found").contains("Painting");
}

@Test
void savesPaintings() throws Exception {
    MvcTestResult answer = post("/paintings", "{\\"title\\": \\"Haystacks\\", \\"artist\\": \\"Claude Monet\\", \\"paintedIn\\": 1890, \\"room\\": \\"Blue room\\", \\"insuredFor\\": 5000}");
    status("POST /paintings", answer, 201);
    List<Map<String, Object>> rows = jdbc.sql("select id, artist, painted_in, room, insured_for from painting where title = 'Haystacks'").query().listOfRows();
    assertThat(rows).as("Rows in the table painting after POST /paintings").hasSize(1);
    assertThat(rows.getFirst()).as("The row of the new painting").containsEntry("artist", "Claude Monet").containsEntry("painted_in", 1890).containsEntry("room", "Blue room").containsEntry("insured_for", 5000);
    assertThat(answer.getResponse().getContentAsString()).as("The answer to POST /paintings, with the id of the new row").contains("\\"id\\":" + rows.getFirst().get("id"));
}

@Test
void findsPaintings() {
    long id = row("The Mill", "Test Painter", 1801, "Green room");
    MvcTestResult one = get("/paintings/" + id);
    status("GET /paintings/" + id + ", which is a row in the table,", one, 200);
    assertThat(one).bodyJson().extractingPath("$.title").as("The value of title in the answer").isEqualTo("The Mill");
    assertThat(one).bodyJson().extractingPath("$.paintedIn").as("The value of paintedIn in the answer").isEqualTo(1801);
    MvcTestResult all = get("/paintings");
    status("GET /paintings", all, 200);
    assertThat(all).bodyJson().extractingPath("$[*].title").asArray().as("The titles from GET /paintings").contains("The Mill");
    status("GET /paintings/999999, which does not exist,", get("/paintings/999999"), 404);
}

@Test
void findsByArtist() {
    row("Late", "Rosa Bonheur", 1887, "Red room");
    row("Early", "Rosa Bonheur", 1849, "Red room");
    MvcTestResult answer = get("/artists/rosa bonheur/paintings");
    status("GET /artists/rosa bonheur/paintings", answer, 200);
    assertThat(answer).bodyJson().extractingPath("$[*].title").asArray().as("The titles from GET /artists/rosa bonheur/paintings, in small letters, the oldest first").containsExactly("Early", "Late");
}

@Test
void findsByYears() {
    row("Too late", "A", 1604, "Red room");
    row("Last", "B", 1603, "Red room");
    row("First", "C", 1601, "Red room");
    row("Too early", "D", 1600, "Red room");
    MvcTestResult answer = get("/years?from=1601&to=1603");
    status("GET /years?from=1601&to=1603", answer, 200);
    assertThat(answer).bodyJson().extractingPath("$[*].title").asArray().as("The titles from GET /years?from=1601&to=1603, the oldest first").containsExactly("First", "Last");
}

@Test
void movesPaintings() {
    long id = row("Traveller", "Test Painter", 1700, "Red room");
    status("PUT /paintings/" + id + "/room", put("/paintings/" + id + "/room", "{\\"room\\": \\"Cellar\\"}"), 200);
    String room = jdbc.sql("select room from painting where id = :id").param("id", id).query(String.class).single();
    assertThat(room).as("The room in the table after the painting was moved to the Cellar. Does your method have @Transactional?").isEqualTo("Cellar");
    status("PUT /paintings/999999/room", put("/paintings/999999/room", "{\\"room\\": \\"Cellar\\"}"), 404);
}

@Test
void removesPaintings() {
    long id = row("Sold", "Test Painter", 1700, "Red room");
    status("DELETE /paintings/" + id, app.delete().uri("/paintings/" + id).exchange(), 204);
    assertThat(jdbc.sql("select count(*) from painting where id = :id").param("id", id).query(Integer.class).single()).as("Rows with this id after DELETE /paintings/" + id).isZero();
    status("DELETE /paintings/999999, which does not exist,", app.delete().uri("/paintings/999999").exchange(), 404);
}

@Test
void keepsTheValueInside() throws Exception {
    long id = row("Expensive", "Test Painter", 1700, "Red room");
    MvcTestResult answer = get("/paintings/" + id);
    status("GET /paintings/" + id, answer, 200);
    assertThat(answer.getResponse().getContentAsString()).as("The answer to GET /paintings/" + id + " tells everybody what the painting is worth").doesNotContain("insuredFor");
}

/** Writes a row straight into the table, without your code. */
long row(String title, String artist, int year, String room) {
    return jdbc.sql("insert into painting (title, artist, painted_in, room, insured_for) values (:title, :artist, :year, :room, 100) returning id")
        .param("title", title).param("artist", artist).param("year", year).param("room", room).query(Long.class).single();
}

MvcTestResult put(String address, String json) {
    return app.put().uri(address).contentType(MediaType.APPLICATION_JSON).content(json).exchange();
}`, ['@SpringBootTest', '@ContextConfiguration(initializers = CheckDatabase.class)'])],
      tests: [
        { id: 'paintingIsAnEntity', description: '`Painting` is an entity and fits its table' },
        { id: 'savesPaintings', description: 'A new painting becomes a row, and the answer holds its id' },
        { id: 'findsPaintings', description: 'Paintings are read from the table, and an unknown id gives 404' },
        { id: 'findsByArtist', description: 'Paintings of an artist are found, whatever the case, and the oldest comes first' },
        { id: 'findsByYears', description: 'Paintings between two years are found, and the oldest comes first' },
        { id: 'movesPaintings', description: 'Moving a painting changes its row' },
        { id: 'removesPaintings', description: 'Removing a painting removes its row, and an unknown id gives 404' },
        { id: 'keepsTheValueInside', description: 'The insured value is never sent out' },
      ],
      solution: [
        {
          name: `${museumDir}/Painting.java`,
          source: `package com.example.museum;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

@Entity
public class Painting {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    private String artist;
    private int paintedIn;
    private String room;
    private int insuredFor;

    protected Painting() {
        // for Hibernate
    }

    public Painting(String title, String artist, int paintedIn, String room, int insuredFor) {
        this.title = title;
        this.artist = artist;
        this.paintedIn = paintedIn;
        this.room = room;
        this.insuredFor = insuredFor;
    }

    public void moveTo(String newRoom) {
        this.room = newRoom;
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getArtist() { return artist; }
    public int getPaintedIn() { return paintedIn; }
    public String getRoom() { return room; }
    public int getInsuredFor() { return insuredFor; }
}
`,
        },
        {
          name: `${museumDir}/PaintingRepository.java`,
          source: `package com.example.museum;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PaintingRepository extends JpaRepository<Painting, Long> {

    List<Painting> findByArtistIgnoreCaseOrderByPaintedIn(String artist);

    List<Painting> findByPaintedInBetweenOrderByPaintedIn(int from, int to);
}
`,
        },
        {
          name: `${museumDir}/PaintingService.java`,
          source: `package com.example.museum;

import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PaintingService {

    private final PaintingRepository paintings;

    public PaintingService(PaintingRepository paintings) {
        this.paintings = paintings;
    }

    /** All paintings, in any order. */
    public List<Painting> all() {
        return paintings.findAll();
    }

    /** One painting, or a PaintingNotFoundException. */
    public Painting find(long id) {
        return paintings.findById(id).orElseThrow(() -> new PaintingNotFoundException(id));
    }

    /** Saves the painting and gives it back with its id. */
    public Painting add(Painting painting) {
        return paintings.save(painting);
    }

    public List<Painting> byArtist(String artist) {
        return paintings.findByArtistIgnoreCaseOrderByPaintedIn(artist);
    }

    public List<Painting> between(int from, int to) {
        return paintings.findByPaintedInBetweenOrderByPaintedIn(from, to);
    }

    @Transactional
    public Painting move(long id, String newRoom) {
        Painting painting = find(id);
        painting.moveTo(newRoom);
        return painting;
    }

    @Transactional
    public void remove(long id) {
        paintings.delete(find(id));
    }
}
`,
        },
      ],
      solutionAfterAttempts: 4,
    },
    {
      kind: 'quiz',
      id: 'quiz',
      title: 'Entities & Repositories',
      brief: 'Read an entity, choose the right method name, and find out why a change was lost.',
      difficulty: 3,
      xp: 90,
      hints: ['Hibernate compares objects at the end of a transaction. Is there one?', 'The parts of a method name are the names of the fields.'],
      passThreshold: 0.75,
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading', prompt: 'Reading a member from the database fails with an error. What is missing in this entity?', codeLanguage: 'java',
          code: `@Entity
public class Member {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String name;

    public Member(String name) {
        this.name = name;
    }
}`,
          options: [
            { id: 'a', text: 'A constructor without parameters' },
            { id: 'b', text: 'The annotation `@Table`', feedback: 'It is only needed when the table has another name than the class.' },
            { id: 'c', text: 'The id as a parameter of the constructor', feedback: 'The database chooses the id, so you should not set it.' },
          ],
          correct: ['a'], explanation: 'Hibernate first makes an empty object and then fills the fields. Add `protected Member() {}`.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario', prompt: 'You call this method and there is no error. But the title in the database stays the same. Why?', codeLanguage: 'java',
          code: `public void rename(long id, String title) {
    Book book = books.findById(id).orElseThrow();
    book.rename(title);
}`,
          options: [
            { id: 'a', text: '`findById` gives back a copy that cannot be changed', feedback: 'The object can be changed. The question is who saves the change.' },
            { id: 'b', text: 'The book has no id', feedback: 'It was found by its id, so it has one.' },
            { id: 'c', text: '`@Transactional` is missing, so nobody compares and saves at the end' },
          ],
          correct: ['c'], explanation: 'With `@Transactional`, Hibernate still knows the book when the method ends, and it writes the update.',
        },
        {
          id: 'q3', type: 'fill', style: 'fill-gap', prompt: 'The repository should find all books by one author. The field is called `author`. How must the method be named?', codeLanguage: 'java',
          code: `public interface BookRepository extends JpaRepository<Book, Long> {
    List<Book> ____(String author);
}`,
          accept: ['findByAuthor', 'findAllByAuthor'], explanation: 'Spring reads the name: find, by, and then the name of the field with a capital letter.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept', prompt: 'Which value of `spring.jpa.hibernate.ddl-auto` fits an app that real people use?',
          options: [
            { id: 'a', text: 'update', feedback: 'Hibernate would change tables by itself. A renamed field becomes a new, empty column.' },
            { id: 'b', text: 'validate' },
            { id: 'c', text: 'create', feedback: 'This deletes the tables at every start, with all the data in them.' },
          ],
          correct: ['b'], explanation: 'With validate, the app only compares. If a class does not fit its table, you find out at the start.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario', prompt: 'The entity `Member` gets a new field `notes` with private remarks. The controller gives back `Member` objects. What happens?',
          options: [
            { id: 'a', text: 'Every client can now read the notes' },
            { id: 'b', text: 'Nothing, because the field is private', feedback: 'If the class has a getter for it, Spring puts it into the JSON.' },
            { id: 'c', text: 'The app does not start', feedback: 'With a fitting column, everything starts as usual. That makes this mistake hard to see.' },
          ],
          correct: ['a'], explanation: 'Once the class has a getter for the field, its value goes out too. A record for the answer lists only what the world may see.',
        },
        {
          id: 'q6', type: 'choice', style: 'code-reading', prompt: 'What does `Book` mean in this query?', codeLanguage: 'java',
          code: `@Query("select b from Book b where b.year < :year")
List<Book> olderThan(int year);`,
          options: [
            { id: 'a', text: 'The table in the database', feedback: 'It looks like SQL, but this query talks about your classes.' },
            { id: 'b', text: 'The repository', feedback: 'The repository holds the method. The query names something else.' },
            { id: 'c', text: 'The entity class' },
          ],
          correct: ['c'], explanation: 'Queries in `@Query` use classes and fields. Hibernate translates them into SQL for the table.',
        },
      ],
    },
  ],
  masteryRequires: ['museum-paintings', 'quiz'],
};

export const springWebLessons: Record<string, Lesson> = {
  'spring.validation': validation,
  'spring.errors': errors,
  'spring.settings': settings,
  'spring.postgres': postgres,
  'spring.jpa': jpa,
};
