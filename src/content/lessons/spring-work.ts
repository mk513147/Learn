import type { JavaFile, Lesson } from '../types';
import { printsLine } from './java-kit';
import { application, checkDatabase, LOCAL_DATABASE_SETTINGS, localDatabase, mainDir, pom, testDir } from './spring-kit';

/**
 * Lessons for: spring.jobs-apis, spring.production, spring.loans-api.
 *
 * Written for complete beginners (docs/product/content-style-guide.md, "Spring Boot lessons").
 * npm run check:spring builds and tests every project here with a real JDK and Maven.
 */

/* ================================================================== */
/* spring.jobs-apis                                                     */
/* ================================================================== */

const jobsApis: Lesson = {
  estimatedMinutes: 85,
  objectives: [
    { id: 'o1', text: 'Run a method on a timetable, with a time that comes from the settings.' },
    { id: 'o2', text: 'Write a job that does no harm when it runs twice.' },
    { id: 'o3', text: 'Do extra work only after a change is really saved.' },
    { id: 'o4', text: 'Ask another server for data with RestClient, and never wait forever.' },
    { id: 'o5', text: 'Keep your app useful while the other server is down.' },
  ],
  newTerms: [
    { term: 'job', plain: 'A piece of work that your app starts by itself, without a request.', concept: 'background-jobs' },
    { term: 'cron', plain: 'A short text that describes a timetable, such as "every working day at 8 in the morning".', concept: 'cron' },
    { term: 'time zone', plain: 'The region whose clock you mean, such as Europe/Amsterdam. Eight o\'clock there is another moment than eight o\'clock in New York.' },
    { term: 'timeout', plain: 'The longest time you are willing to wait. After that, you stop waiting and go on.' },
    { term: 'fallback', plain: 'The second-best answer that you give when the best one is not available.' },
    { term: 'retry', plain: 'Trying the same request again after it failed.' },
    { term: 'thread', plain: 'One worker inside your program that runs code line by line. A web app has many, so it can answer several people at once.' },
    { term: '@Async', plain: 'An annotation on a method. The caller goes on at once, and another thread runs the method.', concept: 'async-await' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'The caretaker and the phone call',
      intro: 'Not all work in a library starts with a visitor at the desk. Some work happens by the clock. Some work needs a call to another library.',
      pairs: [
        { icon: '⏰', everyday: 'The caretaker locks the doors every evening at six', idea: 'A [[job]]: a method that runs on a timetable' },
        { icon: '📋', everyday: 'A list with ticks, so no letter is sent twice', idea: 'A column in the database that says what is already done' },
        { icon: '📞', everyday: 'Calling another library to ask about a book', idea: 'A request from your app to another server, with `RestClient`' },
        { icon: '⌛', everyday: 'Hanging up after ten rings', idea: 'A [[timeout]]: you decide how long you wait' },
        { icon: '🙂', everyday: '"I cannot reach them, but here is what I know"', idea: 'A [[fallback]]: a smaller answer instead of an error' },
      ],
      limits: 'A caretaker notices when a colleague has already locked the doors. Two copies of your app do not see each other. You must arrange that yourself.',
    },
    {
      kind: 'text',
      heading: 'Work that nobody asks for',
      body: 'So far, your code only ran when a request came in. But who sends the reminders for late books? No visitor will ask for that.\n\nSpring can call a method for you at fixed times. You need two annotations:\n\n- `@EnableScheduling`, once, on the application class. It switches the clock on;\n- `@Scheduled`, on each method that must run by itself.\n\nThe method takes no values and gives nothing back. There is nobody to give it to.',
    },
    {
      kind: 'code',
      heading: 'Switch the clock on, once',
      language: 'java',
      code: `@SpringBootApplication
@EnableScheduling
public class LibraryApplication {

    public static void main(String[] args) {
        SpringApplication.run(LibraryApplication.class, args);
    }
}`,
      caption: 'Only the second line is new. Without it, Spring does not look for jobs at all.',
    },
    {
      kind: 'code',
      heading: 'A job that runs again and again',
      language: 'java',
      code: `import java.util.concurrent.TimeUnit;

@Component
public class ShelfCounter {

    // wait 10 minutes after the last run has ended, then run again
    @Scheduled(fixedDelay = 10, timeUnit = TimeUnit.MINUTES)
    public void count() {
        System.out.println("Counting the books on the shelves");
    }
}`,
      caption: 'A slow run never overlaps with the next one, because the pause starts when the work is done. TimeUnit is an enum of Java with units of time. Without timeUnit, the number means milliseconds: 1000 of them are one second.',
    },
    {
      kind: 'text',
      heading: 'A job at a certain time',
      body: 'For "every morning at 8", a pause is not enough. You need a timetable, and you write it as a [[cron]] text. Spring reads six parts, with a space between them:\n\n- second, minute, hour;\n- day of the month, month, day of the week.\n\nFour signs are enough for most timetables:\n\n- a number means exactly that one;\n- a star `*` means "every";\n- a hyphen means "from ... to", such as `MON-FRI`;\n- a star with a slash, such as `*/10`, means "every 10th".',
    },
    {
      kind: 'code',
      heading: 'Five timetables to compare',
      language: 'text',
      code: `second  minute  hour  day  month  weekday

0       0       8     *    *      *         every day at 08:00:00
0       30      17    *    *      MON-FRI   working days at 17:30:00
0       0       9     1    *      *         the first day of each month at 09:00:00
0       */20    *     *    *      *         every 20 minutes
*/10    *       *     *    *      *         every 10 seconds`,
      caption: 'In your settings you write only the six parts, with one space between them: 0 0 8 * * *',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'A star at the front is a surprise',
      body: 'Look at `* 0 8 * * *`. It does not mean "once at 8 o\'clock". It means every second of the minute 08:00, so the job can start 60 times. For once, the seconds must be `0`.\n\nCron on Linux servers has only five parts, because it has no seconds. When you copy an example from the web, count the parts.',
    },
    {
      kind: 'code',
      heading: 'The timetable belongs in the settings',
      language: 'java',
      code: `@Component
public class MorningList {

    @Scheduled(cron = "\${library.morning-list.cron}", zone = "Europe/Amsterdam")
    public void print() {
        System.out.println("Books that come back today");
    }
}`,
      caption: 'The gap is filled from application.properties, as with @Value. There you write library.morning-list.cron=0 0 8 * * *. Each place where the app runs can have its own time. A single minus sign as the value switches the job off.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Always name the time zone',
      body: 'Without `zone`, Spring uses the clock of the computer. Many servers use UTC, the world\'s standard time. Your 8 o\'clock reminder may then arrive at 9 or 10.\n\nAlso avoid the hours between 1 and 3 at night. In many countries the clock jumps there twice a year. A job at 02:30 can be skipped, or can come at an odd moment.',
    },
    {
      kind: 'text',
      heading: 'What if the job runs twice?',
      body: 'It will happen. The app stops halfway and starts again. Someone starts the job by hand. Or two copies of your app run at the same time, and both have the same clock.\n\nSo write each job in such a way that a second run does no harm. The trick is to remember what is done, **in the database**, one item at a time.\n\nA variable in your class is not enough. It is empty again after a restart.',
    },
    {
      kind: 'trace',
      heading: 'The second run finds nothing to do',
      intro: 'This is the idea in plain Java, without Spring. Each loan remembers whether its mail was sent.',
      language: 'java',
      code: `List<Loan> late = List.of(new Loan("Emma"), new Loan("Dune"));
remind(late);
remind(late);
System.out.println("Done");

static void remind(List<Loan> loans) {
    for (Loan loan : loans) {
        if (loan.reminded) continue;
        System.out.println("Mail about " + loan.title);
        loan.reminded = true;
    }
}

class Loan {
    String title;
    boolean reminded;

    Loan(String title) {
        this.title = title;
    }
}`,
      steps: [
        { line: 1, say: 'Two books are late. Nobody has been reminded yet.', vars: { late: 'Emma (reminded false), Dune (reminded false)' } },
        { line: 2, say: 'The job runs for the first time.', vars: { late: 'Emma (reminded false), Dune (reminded false)' } },
        { line: 9, say: 'Emma has no tick, so a mail goes out.', vars: { loan: 'Emma (reminded false)' }, out: 'Mail about Emma' },
        { line: 10, say: 'Set the tick at once, before the next loan.', vars: { loan: 'Emma (reminded true)' } },
        { line: 9, say: 'The same for Dune.', vars: { loan: 'Dune (reminded false)' }, out: 'Mail about Dune' },
        { line: 10, say: 'Now both have a tick.', vars: { loan: 'Dune (reminded true)' } },
        { line: 3, say: 'The job runs again, for example after a restart.', vars: { late: 'Emma (reminded true), Dune (reminded true)' } },
        { line: 8, say: 'Emma has a tick, so the loop goes on to the next loan. Dune is skipped too.', vars: { loan: 'Emma (reminded true)' } },
        { line: 4, say: 'The second run sent nothing. That is what we want.', out: 'Done' },
      ],
    },
    {
      kind: 'text',
      heading: 'One problem must not stop the rest',
      body: 'Your job has a list of 100 readers. The mail to number 3 fails with an exception. What happens to the other 97?\n\nThat depends on where you catch it. With `try` **around** the loop, the loop is over at the first problem. With `try` **inside** the loop, only that one reader is left out.',
    },
    {
      kind: 'trace',
      heading: 'try inside the loop',
      intro: 'Ben has no address, so his mail fails. Watch what happens to Cleo.',
      language: 'java',
      code: `for (String name : List.of("Ada", "Ben", "Cleo")) {
    try {
        send(name);
    } catch (IllegalStateException e) {
        System.out.println("Later: " + e.getMessage());
    }
}

static void send(String name) {
    if (name.equals("Ben")) throw new IllegalStateException("no address for " + name);
    System.out.println("Mail to " + name);
}`,
      steps: [
        { line: 1, say: 'The loop begins with Ada.', vars: { name: 'Ada' } },
        { line: 11, say: 'Her mail goes out.', vars: { name: 'Ada' }, out: 'Mail to Ada' },
        { line: 1, say: 'Next comes Ben.', vars: { name: 'Ben' } },
        { line: 10, say: 'There is no address. The method stops here, with an exception.', vars: { name: 'Ben' } },
        { line: 5, say: 'The catch is inside the loop. It writes down what went wrong.', vars: { name: 'Ben' }, out: 'Later: no address for Ben' },
        { line: 1, say: 'The loop is still alive, so it goes on with Cleo.', vars: { name: 'Cleo' } },
        { line: 11, say: 'Cleo gets her mail. In a real job, Ben has no tick yet, so the next run tries him again.', vars: { name: 'Cleo' }, out: 'Mail to Cleo' },
      ],
    },
    {
      kind: 'text',
      heading: 'Two copies of the app',
      body: 'Busy apps often run as two or more copies. At 8 o\'clock, each copy starts its own job. The tick alone does not help when both look at the same moment.\n\nThen let the database choose. Both copies send this:',
    },
    {
      kind: 'code',
      heading: 'Only one copy can win',
      language: 'sql',
      code: `UPDATE loans SET reminded = true
WHERE id = 7 AND reminded = false;`,
      caption: 'The database lets one copy go first and answers "1 row changed". The other copy gets "0 rows changed", so it does nothing.',
    },
    {
      kind: 'text',
      heading: 'Tick first, or mail first?',
      body: 'The app can stop at any moment, also between the tick and the mail. So the order is a choice:\n\n- **Tick first.** If the app stops right after it, the mail is never sent.\n- **Mail first.** If the app stops right after it, the mail may be sent twice.\n\nFor a reminder, twice is better than never. For a payment, neither is good enough, and you need more care.\n\nMany teams use a small library called ShedLock. It lets only one copy run the whole job, with a row in the database as the key.',
    },
    {
      kind: 'text',
      heading: 'After saving, not before',
      body: 'Someone borrows a book, and you want to send a mail. If you send it inside the `@Transactional` method, the mail may leave and the change may still fail. Then the reader gets a mail about a loan that does not exist.\n\nSpring has a neat way out. Your service tells the app that something happened. Another method listens, and runs only when the transaction has ended well.',
    },
    {
      kind: 'code',
      heading: 'Say what happened, and listen for it',
      language: 'java',
      code: `// File: LoanMade.java
public record LoanMade(String title, String member) {}

// File: LendingDesk.java
@Service
public class LendingDesk {

    private final ApplicationEventPublisher events;

    public LendingDesk(ApplicationEventPublisher events) {
        this.events = events;
    }

    @Transactional
    public void lend(String title, String member) {
        // ... save the loan here
        events.publishEvent(new LoanMade(title, member));
    }
}

// File: LoanMail.java
import org.springframework.transaction.event.TransactionalEventListener;

@Component
public class LoanMail {

    @TransactionalEventListener
    public void send(LoanMade loan) {
        System.out.println("Mail to " + loan.member() + " about " + loan.title());
    }
}`,
      caption: 'LendingDesk knows nothing about mail. The method `send` runs after the loan is saved, and not at all when saving failed.',
    },
    {
      kind: 'text',
      heading: 'How do the two find each other?',
      body: 'Nobody calls `send` by name. Spring connects the two:\n\n- `LoanMade` is a small record of your own. It says what happened, and to whom;\n- `ApplicationEventPublisher` is a bean that Spring already has. Ask for it in the constructor;\n- `publishEvent(...)` hands your record to Spring;\n- Spring looks for methods with `@TransactionalEventListener` that take a `LoanMade`. It keeps the record until the transaction has ended well, and then calls them.\n\nSo the type of the parameter makes the connection. You can add a second listener later, and `LendingDesk` stays as it is.',
    },
    {
      kind: 'text',
      heading: 'And @Async?',
      body: 'In the example above, the visitor still waits until the mail is sent. Put [[@Async]] on `send`, and `@EnableAsync` on the application class. Then another [[thread]] does it, and the visitor gets the answer at once.\n\nKnow its traps. It does nothing when a method calls another method of the same class. An exception only shows up in the output of the app, never at the caller. And the work is lost when the app stops at the wrong moment. For work that must not get lost, save a row in the database and let a job pick it up.',
    },
    {
      kind: 'text',
      heading: 'Asking another server',
      body: 'Your library knows titles and authors. Another server knows how many pages each book has. Your app can send it a request. Now your app is the one that asks.',
    },
    {
      kind: 'code',
      heading: 'What should travel',
      language: 'http',
      code: `GET /pages/111 HTTP/1.1
Host: localhost:9090

HTTP/1.1 200 OK
Content-Type: application/json

{"pages": 474}`,
      caption: 'Your app sends the first part. The other server sends the rest.',
    },
    {
      kind: 'text',
      heading: 'A tool that sends requests',
      body: 'Spring gives you `RestClient` for this. You do not make one with `new`. You ask for a **builder** in your constructor, a `RestClient.Builder`.\n\nA builder is an object that collects your wishes first, such as the address of the server. When you call `build()`, it makes the finished object. Spring Boot hands you a builder that already knows your settings.',
    },
    {
      kind: 'code',
      heading: 'One request to another server',
      language: 'java',
      code: `// File: PageCount.java
public record PageCount(int pages) {}

// File: PageCountClient.java
@Component
public class PageCountClient {

    private final RestClient server;

    public PageCountClient(RestClient.Builder builder, @Value("\${pages.url}") String url) {
        this.server = builder.baseUrl(url).build();
    }

    public PageCount ask(String isbn) {
        return server.get()
            .uri("/pages/{isbn}", isbn)      // fills in the gap safely
            .retrieve()                      // sends the request
            .body(PageCount.class);          // JSON becomes an object
    }
}`,
      caption: 'The base address comes from a setting. In a test, or in production, it can be another one.',
    },
    {
      kind: 'text',
      heading: 'Read the chain step by step',
      body: 'Say that `pages.url` is `http://localhost:9090`, and you call `ask("111")`:\n\n- `baseUrl(url)` is the first half of every address: `http://localhost:9090`;\n- `get()` chooses the method GET;\n- `uri("/pages/{isbn}", isbn)` adds the second half, and puts `111` in the gap: `/pages/111`;\n- `retrieve()` means: I want the answer;\n- `body(PageCount.class)` reads the JSON and makes a `PageCount` of it. The names in the record must be the names in the JSON.\n\n`PageCount.class` is how you tell a method which type you want.',
    },
    {
      kind: 'text',
      heading: 'What can go wrong',
      body: 'A method in your own class answers right away. Another server is a different story:\n\n- it answers with 404 or 500. `retrieve()` turns that into an exception;\n- it cannot be reached at all. That is an exception too;\n- it accepts your request, and then stays silent.\n\nThe last one is the worst. If you wait without a limit, that visitor waits too. Soon all your threads are waiting, and your whole app stops answering. One slow server has pulled down yours.\n\nSo **always** set a [[timeout]]. Two lines in application.properties are enough.',
    },
    {
      kind: 'code',
      heading: 'Never wait forever',
      language: 'text',
      code: `spring.http.clients.connect-timeout=1s
spring.http.clients.read-timeout=2s`,
      caption: 'The first is for reaching the server, the second for its answer. They count for every client that is made from the builder that Spring hands you.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'RestClient.create() knows nothing of your settings',
      body: 'You will see `RestClient.create()` in many examples. It works, but Spring Boot does not touch it. Your timeouts do not count there.\n\nAsk for the `RestClient.Builder` in the constructor instead.\n\nAnd never ask another server inside a `@Transactional` method. While you wait, you keep a connection to the database busy that others need.',
    },
    {
      kind: 'text',
      heading: 'Have a plan B',
      body: 'A timeout ends the waiting, but with an exception. Without a `catch`, your visitor gets a 500 because of somebody else\'s server.\n\nSo decide what you can still give. A book without its page count is a fine [[fallback]]. An empty `Optional` says exactly that: there is no page count.',
    },
    {
      kind: 'code',
      heading: 'A smaller answer instead of an error',
      language: 'java',
      code: `@Service
public class PageCounts {

    private final PageCountClient client;

    public PageCounts(PageCountClient client) {
        this.client = client;
    }

    public Optional<PageCount> find(String isbn) {
        try {
            return Optional.ofNullable(client.ask(isbn));
        } catch (RestClientException e) {
            System.out.println("No page count for " + isbn + ": " + e.getMessage());
            return Optional.empty();
        }
    }
}`,
      caption: 'RestClientException covers all three problems: a bad status code, no connection, and a timeout. Catch this one, not every Exception. Then a mistake of your own still shows up. And ofNullable gives an empty Optional when the answer had no body.',
    },
    {
      kind: 'sequence',
      heading: 'A slow server does not make you slow',
      intro: 'The visitor wants to see a book. The page count is nice to have, but not more than that.',
      lanes: [
        { id: 'visitor', label: 'Visitor', icon: '🌐', sub: 'a browser' },
        { id: 'library', label: 'Your app', icon: '🍃', sub: 'the library' },
        { id: 'other', label: 'Book server', icon: '📚', sub: 'of someone else' },
      ],
      steps: [
        { from: 'visitor', to: 'library', label: 'GET /books/1', note: 'The visitor asks for one book.' },
        { from: 'library', label: 'Emma, Jane Austen', note: 'Your app finds the title and the author in its own database.' },
        { from: 'library', to: 'other', label: 'GET /pages/1', note: 'It asks the other server for the number of pages.' },
        { from: 'other', label: '...', note: 'The other server is too busy. It says nothing.', tone: 'bad' },
        { from: 'library', label: '2 seconds are over', note: 'The read timeout ends the waiting. `RestClient` throws an exception, and your code catches it.' },
        { from: 'library', to: 'visitor', label: '200 without pages', note: 'The visitor sees the book. Only the number of pages is missing.', tone: 'good' },
      ],
    },
    {
      kind: 'text',
      heading: 'Try again?',
      body: 'Some problems are gone a moment later, so a [[retry]] can help. Follow three rules:\n\n- Retry only requests that are safe to send twice, such as GET. A POST may have worked although you never saw the answer. A second one could order the book twice.\n- Retry a few times, with a pause in between. A server that is too busy does not get better from more requests.\n- Retry only when it can help. After a 404, the answer will be 404 again.\n\nSpring has the annotation `@Retryable` for this. Switch it on with `@EnableResilientMethods`, next to `@SpringBootApplication`.',
    },
    {
      kind: 'code',
      heading: 'Two more tries, for a GET only',
      language: 'java',
      code: `import org.springframework.resilience.annotation.Retryable;

@Component
public class PatientPageCounts {

    private final PageCountClient client;

    public PatientPageCounts(PageCountClient client) {
        this.client = client;
    }

    @Retryable(includes = { HttpServerErrorException.class, ResourceAccessException.class },
               maxRetries = 2, delay = 200)   // milliseconds
    public PageCount ask(String isbn) {
        return client.ask(isbn);
    }
}`,
      caption: 'includes names the exceptions after which a new try makes sense. The curly braces hold a list of two.',
    },
    {
      kind: 'text',
      heading: 'When does it try again?',
      body: '- `HttpServerErrorException`: the other server answered with 500 or higher. The problem is on its side, and may be over soon.\n- `ResourceAccessException`: there was no answer at all. The server could not be reached, or the timeout was over.\n- `maxRetries = 2` means two more tries after the first one, so three in all.\n- `delay = 200` is the pause before each new try, in milliseconds.\n\nA 404 is not in the list, so it is never tried again.\n\nDo the sum before you use this: three tries of 2 seconds are 6 seconds of waiting. And the exception must leave this method, or Spring sees no reason for a retry. So the fallback belongs in the class that calls it.',
    },
    {
      kind: 'summary',
      points: [
        '`@EnableScheduling` switches the clock on. `@Scheduled` runs a method with a pause or by a cron text of six parts.',
        'Keep the timetable in the settings, and name the time zone.',
        'A job can run twice. Remember in the database what is done, item by item. Catch problems inside the loop.',
        'Send mail after the change is saved, not in the middle of it.',
        'Every request to another server needs a timeout, and a plan for when it fails.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Forgetting `@EnableScheduling`.', why: 'Spring then ignores every `@Scheduled`. There is no error. The job simply never runs.', fix: 'Put `@EnableScheduling` on the application class.' },
    { mistake: 'One big `@Transactional` around the whole job.', why: 'When the last mail fails, all ticks are undone. The mails are already out, so the next run sends them again.', fix: 'Save after each item, and catch the problem of one item inside the loop.' },
    { mistake: 'Calling another server without a timeout.', why: 'It works for months, until that server hangs. Then your app hangs too.', fix: 'Set `spring.http.clients.connect-timeout` and `spring.http.clients.read-timeout`, and use the builder that Spring gives you.' },
  ],
  realWorld: [
    'A web shop uses jobs to clear old shopping baskets at night and to send invoices in the morning.',
    'When a payment company is slow, good shops still show their products. Only the pay button says "try again later".',
    'A bank once reminded customers twice because two copies of a program ran the same job. "What if this runs twice?" is a standard question when teams read each other\'s code.',
  ],
  activities: [
    {
      kind: 'match',
      id: 'which-tool',
      title: 'The Right Tool for the Work',
      brief: 'Four kinds of work wait in the library. Give each one the tool that fits.',
      difficulty: 2,
      xp: 60,
      hints: ['Ask first: who or what starts this work?', 'Work that follows a saved change belongs to the listener.'],
      targets: [
        { id: 'cron', label: 'cron', detail: 'At a certain time' },
        { id: 'delay', label: 'fixedDelay', detail: 'Again and again, with a pause' },
        { id: 'after', label: 'After the transaction', detail: 'When a change is saved' },
        { id: 'timeout', label: 'Timeout and fallback', detail: 'When you ask another server' },
      ],
      cards: [
        { id: 'c1', label: 'Send a list of late books every Monday at 9', targetId: 'cron', wrongFeedback: 'This work has a fixed day and hour.' },
        { id: 'c2', label: 'Look for new files every 5 minutes, but never two times at once', targetId: 'delay', wrongFeedback: 'The time of day does not matter here. Only the pause does.' },
        { id: 'c3', label: 'Mail a reader that the loan is made', targetId: 'after', wrongFeedback: 'This follows a change in the database. The mail must not go out when saving fails.' },
        { id: 'c4', label: 'Show the weather next to the opening hours', targetId: 'timeout', wrongFeedback: 'The weather comes from another server, and that server can be slow or down.' },
        { id: 'c5', label: 'Print the yearly report on 1 January', targetId: 'cron', wrongFeedback: 'A date and a time: that is a timetable.' },
      ],
    },
    {
      kind: 'java',
      id: 'water-once',
      title: 'Warm-Up: Water Each Plant Once',
      brief: 'A garden has a job that waters the plants, and a page that shows the weather. Here they are in plain Java, as a small model without Spring. Make the job safe to run twice, and give the page a plan B.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `if (plant.watered) continue;` skips the rest of this round, and goes on with the next plant.',
        'Job 2: the tick is a field of the plant: `plant.watered = true;`.',
        'Job 3: put `return server.ask();` between `try {` and `}`. After it comes `catch (IllegalStateException e) { return "unknown"; }`.',
        'Job 4 looks like the line above it, with `new BrokenServer()` in place of `new SunnyServer()`.',
      ],
      starter: [
        {
          name: 'Garden.java',
          source: `import java.util.List;

class Garden {

    static void water(List<Plant> plants) {
        for (Plant plant : plants) {
            // 1. Has this plant had water already? Then go on with the next plant.

            System.out.println("Water for the " + plant.name);

            // 2. Set the tick of this plant, so that the next run knows it.

        }
    }

    static String weather(WeatherServer server) {
        // 3. ask() can throw an IllegalStateException. Catch it, and give back "unknown".
        return server.ask();
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<Plant> plants = List.of(new Plant("fern"), new Plant("rose"));

        System.out.println("First run");
        Garden.water(plants);
        System.out.println("Second run");
        Garden.water(plants);

        System.out.println("Weather today: " + Garden.weather(new SunnyServer()));
        // 4. Do the same with a new BrokenServer(). Print it like this:
        //    Weather tomorrow: unknown
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'Garden.java',
          source: `import java.util.List;

class Garden {

    static void water(List<Plant> plants) {
        for (Plant plant : plants) {
            // 1. Has this plant had water already? Then go on with the next plant.
            if (plant.watered) continue;

            System.out.println("Water for the " + plant.name);

            // 2. Set the tick of this plant, so that the next run knows it.
            plant.watered = true;
        }
    }

    static String weather(WeatherServer server) {
        // 3. ask() can throw an IllegalStateException. Catch it, and give back "unknown".
        try {
            return server.ask();
        } catch (IllegalStateException e) {
            return "unknown";
        }
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<Plant> plants = List.of(new Plant("fern"), new Plant("rose"));

        System.out.println("First run");
        Garden.water(plants);
        System.out.println("Second run");
        Garden.water(plants);

        System.out.println("Weather today: " + Garden.weather(new SunnyServer()));
        // 4. Do the same with a new BrokenServer(). Print it like this:
        //    Weather tomorrow: unknown
        System.out.println("Weather tomorrow: " + Garden.weather(new BrokenServer()));
    }
}
`,
        },
      ],
      support: [
        {
          name: 'Plant.java',
          source: `class Plant {
    final String name;
    boolean watered;   // the tick: false for a new plant

    Plant(String name) {
        this.name = name;
    }
}
`,
        },
        {
          name: 'WeatherServer.java',
          source: `/** Plays another server. ask() gives an answer, or throws an IllegalStateException. */
interface WeatherServer {
    String ask();
}
`,
        },
        {
          name: 'SunnyServer.java',
          source: `class SunnyServer implements WeatherServer {
    @Override
    public String ask() {
        return "sunny";
    }
}
`,
        },
        {
          name: 'BrokenServer.java',
          source: `class BrokenServer implements WeatherServer {
    @Override
    public String ask() {
        throw new IllegalStateException("The weather server does not answer");
    }
}
`,
        },
      ],
      tests: [
        { id: 't1', description: 'A plant that has its tick gets no water', assert: '{ Plant fern = new Plant("fern"); fern.watered = true; String out = Check.prints(() -> Garden.water(List.of(fern))).strip(); return Check.same("no water", out.isEmpty() ? "no water" : out); }' },
        { id: 't2', description: 'After the job, the plant has its tick', assert: '{ Plant fern = new Plant("fern"); Check.prints(() -> Garden.water(List.of(fern))); return Check.same("watered is true", "watered is " + fern.watered); }' },
        { id: 't3', description: 'Two runs water each plant once', assert: '{ List<Plant> two = List.of(new Plant("fern"), new Plant("rose")); String out = Check.prints(() -> { Garden.water(two); Garden.water(two); }); return Check.same("Water for the fern, Water for the rose", String.join(", ", out.strip().split("\\\\R"))); }' },
        { id: 't4', description: 'A server that works is still asked', assert: 'Check.same("sunny", Garden.weather(new SunnyServer()))' },
        { id: 't5', description: 'A broken server gives "unknown", and not an exception', assert: '{ String got; try { got = Garden.weather(new BrokenServer()); } catch (IllegalStateException e) { got = "an IllegalStateException that nobody caught"; } return Check.same("unknown", got); }' },
        { id: 't6', description: 'The program prints the weather of tomorrow', assert: printsLine('Weather tomorrow', 'Weather tomorrow: unknown') },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'project',
      id: 'book-info',
      title: 'Ask the Book Server',
      brief: 'Your library shows the number of pages of a book. Another server knows it, but that server is slow and moody. Keep your own app quick and friendly.',
      difficulty: 3,
      xp: 140,
      folder: 'spring-book-info',
      hints: [
        'The constructor needs two things: a `RestClient.Builder` and the address, with `@Value`. Keep the finished `RestClient` in a field.',
        'The request is `server.get().uri("/info/{isbn}", isbn).retrieve().body(BookInfo.class)`.',
        'Catch `RestClientException` around the request, and give back `Optional.empty()`.',
        'The answer takes too long? Look at the names of the two settings again: `spring.http.clients.connect-timeout` and `spring.http.clients.read-timeout`.',
      ],
      steps: [
        'Read `BookController`. It shows a book, and asks `BookInfoClient` for the pages and the language. That class does not ask anybody yet.',
        'In `BookInfoClient`, make a `RestClient` from the builder that Spring gives you. The base address is the setting `bookinfo.url`.',
        'In `find`, send `GET /info/{isbn}` to the book server and turn the answer into a `BookInfo`.',
        'When anything goes wrong with that request, give back an empty `Optional`. The visitor must still see the title and the author.',
        'In application.properties, set a connect timeout of 1 second and a read timeout of 2 seconds.',
        'Try it by hand. Run `PracticeServer` in src/test/java, a small book server on port 9090. Then run `LibraryApplication` next to it.',
        'Open `http://localhost:8080/books/111`: you see 474 pages. Book `222` makes the server very slow, and `333` gives an error. Both must still show a title.',
        'Stop `PracticeServer` and open book `111` again. Then come back here and check your project.',
      ],
      starter: [
        pom('library', ['restclient']),
        application('library'),
        { name: 'src/main/resources/application.properties', source: `# The address of the book server
bookinfo.url=http://localhost:9090

# 4. How long may your app wait?
` },
        { name: `${mainDir('library')}/BookInfo.java`, source: `package com.example.library;

/** What the book server tells about a book. */
public record BookInfo(int pages, String language) {}
` },
        { name: `${mainDir('library')}/BookPage.java`, source: `package com.example.library;

/** What a visitor sees. The last two are null when the book server does not help. */
public record BookPage(String isbn, String title, String author, Integer pages, String language) {}
` },
        { name: `${mainDir('library')}/BookController.java`, source: `package com.example.library;

import java.util.Map;
import java.util.Optional;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
public class BookController {

    private record Book(String title, String author) {}

    private final Map<String, Book> books = Map.of(
        "111", new Book("Emma", "Jane Austen"),
        "222", new Book("Frankenstein", "Mary Shelley"),
        "333", new Book("Dracula", "Bram Stoker"));

    private final BookInfoClient client;

    public BookController(BookInfoClient client) {
        this.client = client;
    }

    @GetMapping("/books/{isbn}")
    public BookPage one(@PathVariable String isbn) {
        Book book = books.get(isbn);
        if (book == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "There is no book " + isbn);
        }
        Optional<BookInfo> info = client.find(isbn);
        return new BookPage(isbn, book.title(), book.author(),
            info.map(BookInfo::pages).orElse(null), info.map(BookInfo::language).orElse(null));
    }
}
` },
        { name: `${mainDir('library')}/BookInfoClient.java`, source: `package com.example.library;

import java.util.Optional;
import org.springframework.stereotype.Component;

/** Asks the book server about a book. */
@Component
public class BookInfoClient {

    // 1. Make a RestClient in the constructor. The base address is the setting bookinfo.url.

    public Optional<BookInfo> find(String isbn) {
        // 2. Send GET /info/{isbn} and turn the answer into a BookInfo.
        // 3. Does it go wrong? Then give back an empty Optional.
        return Optional.empty();
    }
}
` },
        { name: `${testDir('library')}/PracticeServer.java`, source: `package com.example.library;

import com.sun.net.httpserver.HttpServer;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.Executors;

/**
 * Run this class to have a book server on port 9090, only for trying things out.
 * Book 111 gets a good answer, 222 a very slow one, and all others an error.
 */
public class PracticeServer {

    public static void main(String[] args) throws Exception {
        HttpServer server = HttpServer.create(new InetSocketAddress("localhost", 9090), 0);
        server.setExecutor(Executors.newVirtualThreadPerTaskExecutor());
        server.createContext("/info/", request -> {
            String isbn = request.getRequestURI().getPath().substring("/info/".length());
            System.out.println("Someone asks about " + isbn);
            if (isbn.equals("222")) sleep(30);
            boolean good = isbn.equals("111") || isbn.equals("222");
            byte[] answer = (good ? "{\\"pages\\": 474, \\"language\\": \\"English\\"}" : "{}").getBytes(StandardCharsets.UTF_8);
            request.getResponseHeaders().set("Content-Type", "application/json");
            request.sendResponseHeaders(good ? 200 : 500, answer.length);
            request.getResponseBody().write(answer);
            request.close();
        });
        server.start();
        System.out.println("The book server is running on port 9090. Stop this program to stop it.");
    }

    private static void sleep(int seconds) {
        try {
            Thread.sleep(seconds * 1000L);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}
` },
      ],
      checks: [{ name: `${testDir('library')}/BookInfoCheck.java`, source: `package com.example.library;

import static org.assertj.core.api.Assertions.assertThat;

import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.Executors;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

@SpringBootTest
@AutoConfigureMockMvc
class BookInfoCheck {

    enum Mood { GOOD, SLOW, ERROR, UNKNOWN, SILENT }

    static final List<String> requests = new CopyOnWriteArrayList<>();
    static volatile Mood mood = Mood.GOOD;
    static HttpServer server;

    @Autowired
    MockMvcTester app;

    @DynamicPropertySource
    static void address(DynamicPropertyRegistry settings) throws IOException {
        server = HttpServer.create(new InetSocketAddress("localhost", 0), 0);
        server.setExecutor(Executors.newVirtualThreadPerTaskExecutor());
        server.createContext("/", request -> {
            requests.add(request.getRequestMethod() + " " + request.getRequestURI().getPath());
            Mood now = mood;
            if (now == Mood.SILENT) {
                request.close();
                return;
            }
            if (now == Mood.SLOW) {
                try {
                    Thread.sleep(12_000);
                } catch (InterruptedException e) {
                    return;
                }
            }
            byte[] answer = "{\\"pages\\": 321, \\"language\\": \\"English\\"}".getBytes(StandardCharsets.UTF_8);
            request.getResponseHeaders().set("Content-Type", "application/json");
            request.sendResponseHeaders(now == Mood.ERROR ? 500 : now == Mood.UNKNOWN ? 404 : 200, answer.length);
            request.getResponseBody().write(answer);
            request.close();
        });
        server.start();
        settings.add("bookinfo.url", () -> "http://localhost:" + server.getAddress().getPort());
    }

    @AfterAll
    static void stop() {
        server.stop(0);
    }

    @BeforeEach
    void clean() {
        requests.clear();
        mood = Mood.GOOD;
    }

    @Test
    void showsThePages() {
        MvcTestResult answer = app.get().uri("/books/111").exchange();
        theServerWasAsked();
        assertThat(requests).as("The requests that reached the book server").contains("GET /info/111");
        assertThat(answer.getResponse().getStatus()).as("The status code for GET /books/111").isEqualTo(200);
        assertThat(answer).as("The pages in the answer of GET /books/111").bodyJson().extractingPath("$.pages").isEqualTo(321);
        assertThat(answer).as("The language in the answer of GET /books/111").bodyJson().extractingPath("$.language").isEqualTo("English");
    }

    @Test
    void doesNotWaitForever() {
        mood = Mood.SLOW;
        long start = System.nanoTime();
        MvcTestResult answer = app.get().uri("/books/222").exchange();
        long millis = Duration.ofNanos(System.nanoTime() - start).toMillis();
        theServerWasAsked();
        assertThat(millis).as("The book server was silent for 12 seconds. The milliseconds that your visitor had to wait").isLessThan(8_000);
        showsTheTitleOnly(answer, "Frankenstein", "a book server that is too slow");
    }

    @Test
    void survivesAnError() {
        mood = Mood.ERROR;
        showsTheTitleOnly(app.get().uri("/books/333").exchange(), "Dracula", "a book server that answers 500");
        theServerWasAsked();
    }

    @Test
    void survivesAnUnknownBook() {
        mood = Mood.UNKNOWN;
        showsTheTitleOnly(app.get().uri("/books/333").exchange(), "Dracula", "a book server that answers 404");
        theServerWasAsked();
    }

    @Test
    void survivesNoAnswer() {
        mood = Mood.SILENT;
        showsTheTitleOnly(app.get().uri("/books/111").exchange(), "Emma", "a book server that hangs up");
        theServerWasAsked();
        mood = Mood.GOOD;
        assertThat(app.get().uri("/books/111")).as("The pages, now that the book server works again")
            .bodyJson().extractingPath("$.pages").isEqualTo(321);
    }

    private static void theServerWasAsked() {
        assertThat(requests).withFailMessage("Your app did not send a request to the book server. In BookInfoClient, find should ask the address in bookinfo.url for /info/{isbn}.").isNotEmpty();
    }

    private static void showsTheTitleOnly(MvcTestResult answer, String title, String when) {
        Throwable problem = answer.getUnresolvedException();
        assertThat(problem == null ? "" : "" + problem).as("An exception that your app did not catch, with " + when).isEmpty();
        assertThat(answer.getResponse().getStatus()).as("The status code of your answer with " + when).isEqualTo(200);
        assertThat(answer).as("The title with " + when).bodyJson().extractingPath("$.title").isEqualTo(title);
        assertThat(answer).as("The pages with " + when).bodyJson().extractingPath("$.pages").isNull();
    }
}
` }],
      tests: [
        { id: 'showsThePages', description: 'The pages and the language come from the book server' },
        { id: 'doesNotWaitForever', description: 'A silent book server does not keep your visitor waiting' },
        { id: 'survivesAnError', description: 'When the book server answers 500, the title is still shown' },
        { id: 'survivesAnUnknownBook', description: 'When the book server answers 404, the title is still shown' },
        { id: 'survivesNoAnswer', description: 'When the connection breaks, the title is still shown, and later the pages come back' },
      ],
      solution: [
        { name: 'src/main/resources/application.properties', source: `# The address of the book server
bookinfo.url=http://localhost:9090

# How long may your app wait?
spring.http.clients.connect-timeout=1s
spring.http.clients.read-timeout=2s
` },
        { name: `${mainDir('library')}/BookInfoClient.java`, source: `package com.example.library;

import java.util.Optional;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

/** Asks the book server about a book. */
@Component
public class BookInfoClient {

    private final RestClient server;

    public BookInfoClient(RestClient.Builder builder, @Value("\${bookinfo.url}") String url) {
        this.server = builder.baseUrl(url).build();
    }

    public Optional<BookInfo> find(String isbn) {
        try {
            return Optional.ofNullable(server.get()
                .uri("/info/{isbn}", isbn)
                .retrieve()
                .body(BookInfo.class));
        } catch (RestClientException e) {
            System.out.println("No information about book " + isbn + ": " + e.getMessage());
            return Optional.empty();
        }
    }
}
` },
      ],
      solutionAfterAttempts: 4,
    },
    {
      kind: 'project',
      id: 'reminders',
      title: 'Remind Everyone Once',
      brief: 'Every morning, readers with a late book get a mail. Write the job, and make sure that nobody gets the same mail twice.',
      difficulty: 3,
      xp: 140,
      folder: 'spring-reminders',
      hints: [
        'The repository can find the loans for you: `findByDueOnBeforeAndRemindedFalse(LocalDate day)`. Call it with today\'s date, `LocalDate.now()`.',
        'After each mail: `loan.setReminded(true)` and then `loans.save(loan)`. Without save, the tick is only in memory.',
        'Put `try` and `catch` inside the loop, around one loan. Then a mail that fails does not stop the others.',
        'The value of `cron` is a text with a gap: `cron = "${library.reminders.cron}"`. The zone comes after it: `zone = "Europe/Amsterdam"`.',
      ],
      steps: [
        'Read `Loan`, `Mailer` and `ReminderJob`. Your work is in `LoanReminderJob`.',
        'In `sendReminders`, find every loan with a due date before today and without a reminder. Call `mailer.send` once for each, with the member and a short text that contains the title.',
        'Remember in the database that the reminder is sent, right after each mail.',
        'When one mail fails with an exception, go on with the next loan. The failed one gets its mail in the next run.',
        'Let Spring run the method by a cron text. It comes from the setting `library.reminders.cron`. Put `0 0 8 * * *` in application.properties. Name a time zone too.',
        'Switch the clock on with `@EnableScheduling` on `LibraryApplication`.',
        'Try it by hand. Run `LocalDatabase`. Set the cron text to `*/10 * * * * *`, every 10 seconds, and run the app. The app puts a few loans in an empty table. You see each mail only once.',
        'Set the cron text back to 8 o\'clock, and check your project here.',
      ],
      starter: [
        pom('library', ['jpa']),
        application('library'),
        localDatabase('library'),
        { name: 'src/main/resources/application.properties', source: `${LOCAL_DATABASE_SETTINGS}

# Run schema.sql when the app starts
spring.sql.init.mode=always

# 3. When do the reminders go out?
` },
        { name: 'src/main/resources/schema.sql', source: `CREATE TABLE IF NOT EXISTS loans (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title TEXT NOT NULL,
    member TEXT NOT NULL,
    due_on DATE NOT NULL,
    reminded BOOLEAN NOT NULL DEFAULT FALSE
);
` },
        { name: `${mainDir('library')}/Loan.java`, source: `package com.example.library;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDate;

@Entity
@Table(name = "loans")
public class Loan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    private String member;
    private LocalDate dueOn;
    private boolean reminded;

    protected Loan() {
    }

    public Loan(String title, String member, LocalDate dueOn) {
        this.title = title;
        this.member = member;
        this.dueOn = dueOn;
    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public String getMember() {
        return member;
    }

    public LocalDate getDueOn() {
        return dueOn;
    }

    public boolean isReminded() {
        return reminded;
    }

    public void setReminded(boolean reminded) {
        this.reminded = reminded;
    }
}
` },
        { name: `${mainDir('library')}/LoanRepository.java`, source: `package com.example.library;

import org.springframework.data.jpa.repository.JpaRepository;

public interface LoanRepository extends JpaRepository<Loan, Long> {
}
` },
        { name: `${mainDir('library')}/Mailer.java`, source: `package com.example.library;

/** Sends a mail. It throws an exception when that does not work. */
public interface Mailer {

    void send(String member, String text);
}
` },
        { name: `${mainDir('library')}/ConsoleMailer.java`, source: `package com.example.library;

import org.springframework.stereotype.Component;

/** Good enough while you build: it prints the mail. */
@Component
public class ConsoleMailer implements Mailer {

    @Override
    public void send(String member, String text) {
        System.out.println("Mail to " + member + ": " + text);
    }
}
` },
        { name: `${mainDir('library')}/ReminderJob.java`, source: `package com.example.library;

/** The checks call this method directly, so they do not have to wait for the clock. */
public interface ReminderJob {

    void sendReminders();
}
` },
        { name: `${mainDir('library')}/LoanReminderJob.java`, source: `package com.example.library;

import org.springframework.stereotype.Component;

@Component
public class LoanReminderJob implements ReminderJob {

    private final LoanRepository loans;
    private final Mailer mailer;

    public LoanReminderJob(LoanRepository loans, Mailer mailer) {
        this.loans = loans;
        this.mailer = mailer;
    }

    // 2. Run this by a cron text from the settings.
    @Override
    public void sendReminders() {
        // 1. Find the late loans without a reminder, send the mails, and remember what is done.
    }
}
` },
        { name: `${mainDir('library')}/PracticeLoans.java`, source: `package com.example.library;

import java.time.LocalDate;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

/** Fills an empty table when the app starts, so that there is something to try. */
@Component
public class PracticeLoans implements CommandLineRunner {

    private final LoanRepository loans;

    public PracticeLoans(LoanRepository loans) {
        this.loans = loans;
    }

    @Override
    public void run(String... args) {
        if (loans.count() == 0) {
            loans.save(new Loan("Emma", "anna", LocalDate.now().minusDays(3)));
            loans.save(new Loan("Dracula", "ben", LocalDate.now().minusDays(1)));
            loans.save(new Loan("Frankenstein", "carla", LocalDate.now().plusDays(5)));
        }
    }
}
` },
      ],
      checks: [checkDatabase('library'), { name: `${testDir('library')}/ReminderCheck.java`, source: `package com.example.library;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.springframework.scheduling.config.CronTask;
import org.springframework.scheduling.config.ScheduledTaskHolder;
import org.springframework.test.context.ContextConfiguration;

@SpringBootTest(properties = "library.reminders.cron=0 17 4 1 1 *")
@ContextConfiguration(initializers = CheckDatabase.class)
class ReminderCheck {

    record Mail(String member, String text) {}

    /** Keeps the mails, and refuses mail to one member while that is asked for. */
    static class TestMailer implements Mailer {

        final List<Mail> sent = new ArrayList<>();
        String refused;

        @Override
        public synchronized void send(String member, String text) {
            if (member.equals(refused)) throw new IllegalStateException("The mail server refuses mail to " + member);
            sent.add(new Mail(member, text));
        }

        List<String> members() {
            return sent.stream().map(Mail::member).toList();
        }
    }

    @TestConfiguration
    static class Replacements {

        @Bean
        @Primary
        TestMailer testMailer() {
            return new TestMailer();
        }
    }

    @Autowired
    LoanRepository loans;

    @Autowired
    ReminderJob job;

    @Autowired
    TestMailer mailer;

    @Autowired
    ObjectProvider<ScheduledTaskHolder> clocks;

    @BeforeEach
    void clean() {
        loans.deleteAll();
        mailer.sent.clear();
        mailer.refused = null;
    }

    @Test
    void remindsLateReaders() {
        // Around midnight, this computer and the library in Amsterdam can have another date. Both are fine here.
        LocalDate here = LocalDate.now();
        LocalDate there = LocalDate.now(ZoneId.of("Europe/Amsterdam"));
        LocalDate first = here.isBefore(there) ? here : there;
        LocalDate last = here.isBefore(there) ? there : here;
        loans.save(new Loan("Emma", "anna", first.minusDays(10)));
        loans.save(new Loan("Dune", "ben", first.minusDays(1)));
        loans.save(new Loan("Heidi", "carla", last));
        loans.save(new Loan("Momo", "dora", last.plusDays(4)));
        job.sendReminders();
        assertThat(mailer.members()).as("Loans of anna and ben are late. The one of carla is due today, the one of dora later. Mails went to")
            .containsExactlyInAnyOrder("anna", "ben");
        assertThat(mailer.sent).as("The mail to anna, about the book Emma")
            .anyMatch(mail -> mail.member().equals("anna") && mail.text() != null && mail.text().contains("Emma"));
    }

    @Test
    void remindsOnlyOnce() {
        loans.save(new Loan("Emma", "anna", LocalDate.now().minusDays(2)));
        job.sendReminders();
        assertThat(mailer.members()).as("Mails after the first run").containsExactly("anna");
        job.sendReminders();
        assertThat(mailer.members()).as("Mails after two runs of the job").containsExactly("anna");
        assertThat(loans.findAll()).as("The loan in the database is ticked as reminded").allMatch(Loan::isReminded);
    }

    @Test
    void goesOnAfterAFailure() {
        LocalDate late = LocalDate.now().minusDays(2);
        loans.save(new Loan("Emma", "anna", late));
        loans.save(new Loan("Dune", "ben", late));
        loans.save(new Loan("Heidi", "carla", late));
        mailer.refused = "ben";
        assertThatCode(() -> job.sendReminders()).as("The job, while the mail to ben fails").doesNotThrowAnyException();
        assertThat(mailer.members()).as("Mails while the mail to ben fails").containsExactlyInAnyOrder("anna", "carla");
        mailer.refused = null;
        job.sendReminders();
        assertThat(mailer.members()).as("Mails after a second run, when mail to ben works again").containsExactlyInAnyOrder("anna", "carla", "ben");
    }

    @Test
    void runsByTheClock() {
        List<String> timetable = clocks.stream()
            .flatMap(clock -> clock.getScheduledTasks().stream())
            .map(planned -> planned.getTask())
            .filter(CronTask.class::isInstance)
            .map(planned -> ((CronTask) planned).getExpression())
            .toList();
        assertThat(timetable).as("This check sets library.reminders.cron to 0 17 4 1 1 *. The cron texts that Spring works with")
            .containsExactly("0 17 4 1 1 *");
    }
}
` }],
      tests: [
        { id: 'remindsLateReaders', description: 'Only readers with a late book get a mail, with the title in it' },
        { id: 'remindsOnlyOnce', description: 'A second run sends nothing new' },
        { id: 'goesOnAfterAFailure', description: 'When one mail fails, the others go out, and the failed one is sent next time' },
        { id: 'runsByTheClock', description: 'Spring runs the job by the cron text in `library.reminders.cron`' },
      ],
      solution: [
        { name: 'src/main/resources/application.properties', source: `${LOCAL_DATABASE_SETTINGS}

# Run schema.sql when the app starts
spring.sql.init.mode=always

# When do the reminders go out? Every day at 08:00:00.
library.reminders.cron=0 0 8 * * *
` },
        { name: `${mainDir('library')}/LibraryApplication.java`, source: `package com.example.library;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class LibraryApplication {

    public static void main(String[] args) {
        SpringApplication.run(LibraryApplication.class, args);
    }
}
` },
        { name: `${mainDir('library')}/LoanRepository.java`, source: `package com.example.library;

import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LoanRepository extends JpaRepository<Loan, Long> {

    List<Loan> findByDueOnBeforeAndRemindedFalse(LocalDate day);
}
` },
        { name: `${mainDir('library')}/LoanReminderJob.java`, source: `package com.example.library;

import java.time.LocalDate;
import java.time.ZoneId;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class LoanReminderJob implements ReminderJob {

    private static final String ZONE = "Europe/Amsterdam";

    private final LoanRepository loans;
    private final Mailer mailer;

    public LoanReminderJob(LoanRepository loans, Mailer mailer) {
        this.loans = loans;
        this.mailer = mailer;
    }

    @Override
    @Scheduled(cron = "\${library.reminders.cron}", zone = ZONE)
    public void sendReminders() {
        LocalDate today = LocalDate.now(ZoneId.of(ZONE));   // the date on the clock of that zone
        for (Loan loan : loans.findByDueOnBeforeAndRemindedFalse(today)) {
            try {
                mailer.send(loan.getMember(), "Please bring back " + loan.getTitle() + ". It was due on " + loan.getDueOn() + ".");
                loan.setReminded(true);
                loans.save(loan);
            } catch (RuntimeException e) {
                System.out.println("No reminder for loan " + loan.getId() + " yet: " + e.getMessage());
            }
        }
    }
}
` },
      ],
      solutionAfterAttempts: 4,
    },
    {
      kind: 'quiz',
      id: 'quiz',
      title: 'Clocks and Phone Calls',
      brief: 'Read timetables, and decide what your app does when others let it down.',
      difficulty: 3,
      xp: 90,
      hints: ['Read a cron text from left to right: second, minute, hour.', 'For each request, ask: what happens if it arrives twice?'],
      passThreshold: 0.75,
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading', prompt: 'When does this job run?', codeLanguage: 'text', code: '0 15 6 * * MON',
          options: [
            { id: 'a', text: 'Every Monday at 15:06', feedback: 'The minute comes before the hour.' },
            { id: 'b', text: 'Every 15 minutes on Mondays', feedback: 'That would need `*/15` in the place of the minutes.' },
            { id: 'c', text: 'Every Monday at 06:15' },
          ],
          correct: ['c'], explanation: 'Second 0, minute 15, hour 6, any day of the month, any month, on Mondays.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario', prompt: 'A method has `@Scheduled(fixedDelay = 5000)`, but it never runs. There is no error. What do you check first?',
          options: [
            { id: 'a', text: 'Whether `@EnableScheduling` is on the application class' },
            { id: 'b', text: 'Whether a visitor has sent a request', feedback: 'A job does not wait for requests.' },
            { id: 'c', text: 'Whether the time zone is right', feedback: 'fixedDelay is a pause. A time zone plays no part in it.' },
          ],
          correct: ['a'], explanation: 'Without `@EnableScheduling`, Spring ignores the annotation silently.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario', prompt: 'A job sends 100 mails inside one `@Transactional` method. Mail 100 fails, and the exception leaves the method. What happens in the next run?',
          options: [
            { id: 'a', text: 'Only mail 100 is sent again', feedback: 'The ticks of the other 99 were in the same transaction. They are undone too.' },
            { id: 'b', text: 'All 100 mails are sent again' },
            { id: 'c', text: 'Nothing is sent', feedback: 'Nothing was saved, so every loan still looks undone.' },
          ],
          correct: ['b'], explanation: 'The transaction takes back all ticks. It cannot take back mails that are already out.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept', prompt: 'Why does every request to another server need a timeout?',
          options: [
            { id: 'a', text: 'It makes the other server faster', feedback: 'The other server does not even know about it.' },
            { id: 'b', text: 'Without it, `RestClient` cannot read JSON', feedback: 'These two have nothing to do with each other.' },
            { id: 'c', text: 'A silent server could otherwise keep your threads waiting, until your own app stops answering' },
          ],
          correct: ['c'], explanation: 'A timeout limits the damage. The problem of the other server stays there.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario', prompt: 'You send `POST /orders` to another server, and a timeout ends the waiting. May you simply send it again?',
          options: [
            { id: 'a', text: 'Yes, a timeout means that nothing happened', feedback: 'You only know that no answer came. The order may exist already.' },
            { id: 'b', text: 'No, the first one may have worked, and you could order twice' },
            { id: 'c', text: 'Yes, but only ten times', feedback: 'That could give you eleven orders.' },
          ],
          correct: ['b'], explanation: 'Retry only what is safe to repeat, such as GET. For a POST, first find out what happened.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario', prompt: 'When should the app send the mail "Your loan is made"?',
          options: [
            { id: 'a', text: 'After the transaction has ended well' },
            { id: 'b', text: 'At the start of the `@Transactional` method', feedback: 'The loan may still be refused after that.' },
            { id: 'c', text: 'Just before the last line of the `@Transactional` method', feedback: 'Saving can still fail when the transaction ends.' },
          ],
          correct: ['a'], explanation: '`@TransactionalEventListener` runs at the right moment: after the change is really saved.',
        },
      ],
    },
  ],
  masteryRequires: ['book-info', 'reminders', 'quiz'],
};

/* ================================================================== */
/* spring.production                                                    */
/* ================================================================== */

const libraryDockerfile = `# Stage 1: build the app
FROM maven:3-eclipse-temurin-25 AS build
WORKDIR /build
COPY pom.xml .
RUN mvn -B dependency:go-offline
COPY src src
RUN mvn -B package -DskipTests
RUN cp target/*.jar application.jar
RUN java -Djarmode=tools -jar application.jar extract --layers --destination parts

# Stage 2: only what is needed to run it
FROM eclipse-temurin:25-jre
WORKDIR /app
RUN useradd --system --no-create-home library
COPY --from=build /build/parts/dependencies/ ./
COPY --from=build /build/parts/spring-boot-loader/ ./
COPY --from=build /build/parts/snapshot-dependencies/ ./
COPY --from=build /build/parts/application/ ./
USER library
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "application.jar"]
`;

const production: Lesson = {
  estimatedMinutes: 85,
  objectives: [
    { id: 'o1', text: 'Write log lines that help you later, with the right level.' },
    { id: 'o2', text: 'Keep passwords and personal data out of the log.' },
    { id: 'o3', text: 'Let other programs ask whether your app is healthy, and show nothing else.' },
    { id: 'o4', text: 'Build one JAR and run it anywhere, with settings from outside.' },
    { id: 'o5', text: 'Read a Dockerfile and a compose.yaml, and say what each part is for.' },
  ],
  newTerms: [
    { term: 'log', plain: 'The diary of a running app. Each line has a time, a level and a message.', concept: 'logging' },
    { term: 'level', plain: 'How important a log line is: ERROR, WARN, INFO, DEBUG or TRACE.' },
    { term: 'stack trace', plain: 'The list of methods that were running when an exception happened. It leads you to the line with the problem.', concept: 'stack-trace' },
    { term: 'health check', plain: 'A small request that asks an app: are you all right?', concept: 'health-checks' },
    { term: 'liveness', plain: 'Is the app alive, or is it stuck so badly that only a restart helps?', concept: 'liveness-readiness' },
    { term: 'readiness', plain: 'Can the app take visitors right now?' },
    { term: 'image', plain: 'A package with your app and everything it needs, such as Java. It never changes after it is made.' },
    { term: 'container', plain: 'A running copy of an image, closed off from the rest of the computer.', concept: 'docker' },
    { term: 'Docker', plain: 'A well-known program that builds images and runs containers.' },
    { term: 'Dockerfile', plain: 'A text file that tells Docker, step by step, how to make an image.' },
    { term: 'stage', plain: 'One part of a Dockerfile that starts with FROM. Only the last one ends up in the image.', concept: 'docker-build' },
    { term: 'volume', plain: 'A place for files outside the container. They stay when the container is thrown away.' },
    { term: 'Git', plain: 'The tool most teams use to keep the history of their code and to share it.', concept: 'git' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A ship at sea',
      intro: 'While you build, the app is in the harbour. You see everything. In production it is at sea, and you are not on board.',
      pairs: [
        { icon: '📓', everyday: 'The logbook of the captain', idea: 'The [[log]]: what happened, and when' },
        { icon: '📻', everyday: 'A short radio call: "All well on board?"', idea: 'The [[health check]]: one address that says UP or DOWN' },
        { icon: '📦', everyday: 'A sealed box that fits on every ship', idea: 'An [[image]]: your app with everything it needs' },
        { icon: '⚓', everyday: 'Finish unloading before you leave the harbour', idea: 'A graceful stop: end the running requests first' },
      ],
      limits: 'A captain writes what seems important. Your app only writes what you told it to write, long before the storm.',
    },
    {
      kind: 'text',
      heading: 'From println to a real log',
      body: 'Until now you used `System.out.println` to see what happens. It has no time, no level and no name of the class. And you cannot switch it off.\n\nJava projects use a [[log]] instead. You met the logger in the lesson about errors. There it wrote down one exception. Now you use it for everything that you want to know later.\n\nThe usual library is called SLF4J. It is in every Spring Boot project already. The lines that you see at the start of your app come from it too.',
    },
    {
      kind: 'code',
      heading: 'A logger in your class',
      language: 'java',
      code: `import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
public class ReturnDesk {

    private static final Logger log = LoggerFactory.getLogger(ReturnDesk.class);

    public void bringBack(long loanId, int daysLate) {
        log.info("Loan {} came back, {} days late", loanId, daysLate);
    }
}`,
      caption: 'Each {} is a gap. The first gap gets the first value, the second gap the next one. The text is only put together when the line is really written.',
    },
    {
      kind: 'code',
      heading: 'What you read later',
      language: 'text',
      code: `2027-03-01T09:14:07.412+01:00  INFO 4711 --- [library] [nio-8080-exec-1] com.example.library.ReturnDesk : Loan 12 came back, 3 days late`,
      caption: 'The time, the level, the number of the program, the thread, the class and your message. A very long class name is shortened.',
    },
    {
      kind: 'text',
      heading: 'Which level?',
      body: 'Think of who will read the line, and what they must do:\n\n- `ERROR`: something is broken. Someone must look at it;\n- `WARN`: strange, but the app found a way. Look at it when it happens often;\n- `INFO`: normal steps that matter, such as a loan that is made;\n- `DEBUG`: details for finding a problem. Switched off normally;\n- `TRACE`: even more details. Rarely used.\n\nA reader who types a wrong book number is not an ERROR. If everything shouts, nobody listens.',
    },
    {
      kind: 'trace',
      heading: 'How a level works',
      intro: 'The settings hold a limit. This small program shows the idea: a line below the limit is not written.',
      language: 'java',
      code: `write(Level.INFO, Level.INFO, "Loan 12 is made");
write(Level.INFO, Level.DEBUG, "Looking for book 7");
write(Level.INFO, Level.ERROR, "The database is gone");

static void write(Level limit, Level level, String text) {
    if (level.compareTo(limit) >= 0) {
        System.out.println(level + " " + text);
    }
}

enum Level { TRACE, DEBUG, INFO, WARN, ERROR }`,
      steps: [
        { line: 1, say: 'The limit is INFO, and this line has the level INFO.', vars: { limit: 'INFO', level: 'INFO' } },
        { line: 6, say: 'An enum knows its order. INFO is not below INFO, so the line may pass.', vars: { limit: 'INFO', level: 'INFO' } },
        { line: 7, say: 'It is written.', vars: { limit: 'INFO', level: 'INFO' }, out: 'INFO Loan 12 is made' },
        { line: 2, say: 'Now a detail, with the level DEBUG.', vars: { limit: 'INFO', level: 'DEBUG' } },
        { line: 6, say: 'DEBUG comes before INFO in the list. The line is below the limit, so nothing is written.', vars: { limit: 'INFO', level: 'DEBUG' } },
        { line: 3, say: 'And a real problem.', vars: { limit: 'INFO', level: 'ERROR' } },
        { line: 7, say: 'ERROR is far above the limit, so it is written.', vars: { limit: 'INFO', level: 'ERROR' }, out: 'ERROR The database is gone' },
      ],
    },
    {
      kind: 'code',
      heading: 'Change the limit without changing code',
      language: 'text',
      code: `# everything: INFO is what Spring Boot uses anyway
logging.level.root=INFO

# only your own classes: show more while you look for a problem
logging.level.com.example.library=DEBUG`,
      caption: 'The name after logging.level is a package or a class.',
    },
    {
      kind: 'code',
      heading: 'Log the exception itself',
      language: 'java',
      code: `import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
public class ReceiptDesk {

    private static final Logger log = LoggerFactory.getLogger(ReceiptDesk.class);

    public void print(long loanId) {
        try {
            throw new IllegalStateException("The printer is out of paper");
        } catch (IllegalStateException e) {
            log.warn("No receipt for loan {}", loanId, e);   // the exception comes last, without {}
        }
    }
}`,
      caption: 'Two values, but only one gap. The logger sees that the last value is an exception, and writes all of it.',
    },
    {
      kind: 'code',
      heading: 'What the log holds then',
      language: 'text',
      code: `WARN 4711 --- [library] [main] com.example.library.ReceiptDesk : No receipt for loan 12

java.lang.IllegalStateException: The printer is out of paper
    at com.example.library.ReceiptDesk.print(ReceiptDesk.java:14)
    at com.example.library.LoanController.lend(LoanController.java:27)`,
      caption: 'Your sentence comes first, then the exception with its stack trace. Line 14 of ReceiptDesk.java is the place to look. With only e.getMessage(), that is lost.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'The log is not a safe place',
      body: 'Many people can read a log, and copies of it live for a long time. So never write these into it:\n\n- passwords, PIN codes, tokens and keys;\n- personal data that you do not need, such as names, mail addresses and card numbers.\n\nWrite an id instead: "Member 12 borrowed book 7". Watch out for whole objects too. `log.info("Request: {}", request)` prints every value of a record, also the password.',
    },
    {
      kind: 'text',
      heading: 'Are you all right?',
      body: 'In production, no person watches the app all day. Another program does. It asks every few seconds, and it starts the app again when no good answer comes.\n\nSpring Boot has a ready-made part for that, called Actuator. In pom.xml it is the starter `spring-boot-starter-actuator`. On start.spring.io, choose "Spring Boot Actuator".\n\nWithout any code of yours, `GET /actuator/health` now answers. It also looks at the database, when the app has one. If something is broken, the status is `DOWN` and the code is 503. That code means: I cannot help you at the moment.',
    },
    {
      kind: 'code',
      heading: 'A healthy answer',
      language: 'http',
      code: `GET /actuator/health HTTP/1.1

HTTP/1.1 200 OK
Content-Type: application/vnd.spring-boot.actuator.v3+json

{"groups":["liveness","readiness"],"status":"UP"}`,
      caption: 'Visitors only see UP or DOWN. Spring Boot hides the details unless you ask for them.',
    },
    {
      kind: 'text',
      heading: 'Two different questions',
      body: 'Two more addresses answer in more detail:\n\n- `/actuator/health/liveness`: "Must I start you again?" The [[liveness]] is about the app alone. If the database is down, a restart of your app would not help.\n- `/actuator/health/readiness`: "May I send you visitors?" The [[readiness]] is not there yet while the app starts, and it ends as soon as the app begins to stop.\n\nPrograms that run many containers ask both.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Show health, and nothing more',
      body: 'Actuator can do much more. It can show all settings, all addresses, and even the whole memory of the app. An attacker would love that.\n\nSo Spring Boot shows only `health` on the web. Leave it that way. The setting `management.endpoints.web.exposure.include=*` is in many examples. On a public app it is an open door.',
    },
    {
      kind: 'sequence',
      heading: 'Stop without dropping anyone',
      intro: 'A new version comes, so the old app must stop. Spring Boot does this gracefully, without any setting.',
      lanes: [
        { id: 'visitor', label: 'Visitor', icon: '🌐', sub: 'a browser' },
        { id: 'app', label: 'Your app', icon: '🍃', sub: 'the old version' },
        { id: 'boss', label: 'The server', icon: '🏭', sub: 'starts and stops apps' },
      ],
      steps: [
        { from: 'visitor', to: 'app', label: 'POST /loans', note: 'A visitor borrows a book. The app is busy with it.' },
        { from: 'boss', to: 'app', label: 'please stop', note: 'At the same moment, the server asks the app to stop.' },
        { from: 'app', label: 'no new visitors', note: 'The app takes no new requests. It does not end yet.' },
        { from: 'app', to: 'visitor', label: '201 Created', note: 'It first finishes the running request. It waits up to 30 seconds for this.', tone: 'good' },
        { from: 'app', to: 'boss', label: 'I am done', note: 'Then it closes the connections to the database, and the program ends.' },
      ],
    },
    {
      kind: 'text',
      heading: 'One file with everything',
      body: 'On a server there is no editor with a Run button. There you need one file. Maven makes it: a JAR with your classes, all libraries and Tomcat inside.\n\nIn the folder of your project, type this. On a Mac or Linux, write `./mvnw` instead of `.\\mvnw`.',
    },
    {
      kind: 'code',
      heading: 'Build it, then run it',
      language: 'shell',
      code: `.\\mvnw package
java -jar target/library-0.0.1-SNAPSHOT.jar`,
      caption: 'The first line also runs your tests. If one fails, there is no JAR. The second line works on every computer with Java 25.',
    },
    {
      kind: 'text',
      heading: 'The same JAR, other settings',
      body: 'Never build a special JAR for production. Run the one that you tested, and give it other settings from outside, with environment variables.\n\nSpring Boot finds the right setting by itself. Write the name in capitals, and turn dots into underscores. Leave out hyphens:\n\n- `server.port` becomes `SERVER_PORT`;\n- `spring.datasource.password` becomes `SPRING_DATASOURCE_PASSWORD`;\n- `library.max-loans` becomes `LIBRARY_MAXLOANS`.\n\nAn environment variable wins from application.properties. So the file holds what is good while you build. The server holds the real password.',
    },
    {
      kind: 'code',
      heading: 'On another port, for one try',
      language: 'shell',
      code: `# Windows, in PowerShell
$env:SERVER_PORT = "9000"
java -jar target/library-0.0.1-SNAPSHOT.jar

# Mac and Linux
SERVER_PORT=9000 java -jar target/library-0.0.1-SNAPSHOT.jar`,
    },
    {
      kind: 'text',
      heading: 'And without Java on the server?',
      body: 'The JAR still needs Java 25 on the server. And the database must be there. One server has Java 21, another has none. "It works on my computer" is an old joke among developers.\n\nWith [[Docker]] you pack Java too. You describe the package in a file with the name `Dockerfile`. Docker makes an [[image]] from it. From one image you can start as many [[container|containers]] as you like. Each one is the same.\n\nYou do not need Docker for this lesson. Read along, so that you recognise it at work. When you want to try it, install Docker Desktop.',
    },
    {
      kind: 'code',
      heading: 'The smallest Dockerfile for your app',
      language: 'text',
      code: `FROM eclipse-temurin:25-jre
WORKDIR /app
COPY target/library-0.0.1-SNAPSHOT.jar application.jar
ENTRYPOINT ["java", "-jar", "application.jar"]`,
      caption: 'It packs the JAR that you built with Maven. Four lines are enough.',
    },
    {
      kind: 'text',
      heading: 'The words of a Dockerfile',
      body: 'Each line starts with a word in capitals, which is an order for Docker:\n\n- `FROM`: start with an image that somebody else made. This one holds Java 25;\n- `WORKDIR`: work in this folder inside the image from now on;\n- `COPY`: copy a file from your project into the image. First comes the old place, then the new one;\n- `ENTRYPOINT`: the command that starts your app, cut into pieces. It runs when a container starts.\n\nThree more words come in the next file:\n\n- `RUN`: run a command now, while the image is being made;\n- `USER`: the user who runs the app;\n- `EXPOSE`: a note that says which port the app listens on. It opens nothing by itself.',
    },
    {
      kind: 'code',
      heading: 'Make the image, and start it',
      language: 'shell',
      code: `docker build -t library .
docker run --rm -p 8080:8080 library`,
      caption: '-t gives the image a name, and the dot means "this folder". --rm throws the container away when it stops. -p connects port 8080 of your computer, on the left, with port 8080 of the container.',
    },
    {
      kind: 'text',
      heading: 'From four lines to a better file',
      body: 'The small file works, but it has three weak spots:\n\n- you can forget to build the JAR first, and then pack an old one;\n- a change of one line sends the whole JAR again, with all its libraries;\n- the app runs as root, the user who may do everything.\n\nThe next file repairs all three. It has two parts, and each is called a [[stage]]. The first stage builds the JAR. It gets a name with `AS build`. The second stage takes only the result, with `COPY --from=build`.\n\nYou do not have to know these lines by heart. Most teams copy such a file from one project to the next. But you should be able to say what each part is for.',
    },
    {
      kind: 'code',
      heading: 'A Dockerfile with two stages',
      language: 'text',
      code: libraryDockerfile.trimEnd(),
      caption: 'Each line that starts with FROM begins a new stage. The image is made from the last one. Maven and your source code stay behind in the first.',
    },
    {
      kind: 'pipeline',
      heading: 'What Docker does with it',
      intro: 'Follow the file from top to bottom.',
      stages: [
        { name: 'Start with Maven', detail: 'FROM takes an image of someone else as the start. This one holds Maven and Java 25.', view: 'FROM maven:3-eclipse-temurin-25 AS build' },
        { name: 'Libraries first', detail: 'pom.xml goes in before the source code. Docker keeps the result of each step. If only your code changes, the libraries are not downloaded again. With -B, Maven asks no questions.', view: 'COPY pom.xml .\nRUN mvn -B dependency:go-offline' },
        { name: 'Build', detail: 'Now your code is built. The tests are skipped here, because you ran them before.', view: 'COPY src src\nRUN mvn -B package -DskipTests' },
        { name: 'Take the JAR apart', detail: 'The libraries hardly ever change, but your classes do. In separate parts, a new version only sends the small part again.', view: 'parts/dependencies          large, stays the same\nparts/application           small, changes often' },
        { name: 'Start clean', detail: 'The second stage begins with Java alone. JRE means: enough to run Java, not to build it. A small image has fewer weak spots.', view: 'FROM eclipse-temurin:25-jre' },
        { name: 'Give up power', detail: 'The first line makes a new user called library, without a folder of its own. USER lets the app run as that user. If someone breaks in, a normal user can do far less harm than root.', view: 'RUN useradd --system --no-create-home library\nUSER library' },
        { name: 'Say how to start', detail: 'This runs when a container starts. With the square brackets, Java gets the message "please stop" directly. Without them, a shell sits in between.', view: 'ENTRYPOINT ["java", "-jar", "application.jar"]' },
      ],
    },
    {
      kind: 'code',
      heading: '.dockerignore',
      language: 'text',
      code: `target
data
.git
.env`,
      caption: 'These stay out of the image: old builds, the files of LocalDatabase, the history and your passwords.',
    },
    {
      kind: 'text',
      heading: 'The app and its database together',
      body: 'An app with a database needs two containers. The file `compose.yaml` describes both. One command starts them all: `docker compose up --build`.\n\nThe way this file is written is called YAML. You need three rules to read it:\n\n- a name, a colon and a value belong together: `image: postgres:18`;\n- lines that are further to the right belong to the line above them;\n- a line that starts with a hyphen is one item of a list.',
    },
    {
      kind: 'code',
      heading: 'compose.yaml',
      language: 'text',
      code: `services:
  db:
    image: postgres:18
    environment:
      POSTGRES_DB: library
      POSTGRES_USER: library
      POSTGRES_PASSWORD: \${DB_PASSWORD:?Write DB_PASSWORD in the file .env}
    volumes:
      - db-data:/var/lib/postgresql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -h localhost -U library -d library"]
      interval: 5s
      timeout: 3s
      retries: 10

  app:
    build: .
    environment:
      SPRING_DATASOURCE_URL: jdbc:postgresql://db:5432/library
      SPRING_DATASOURCE_USERNAME: library
      SPRING_DATASOURCE_PASSWORD: \${DB_PASSWORD:?Write DB_PASSWORD in the file .env}
    ports:
      - "127.0.0.1:8080:8080"
    depends_on:
      db:
        condition: service_healthy
    stop_grace_period: 40s

volumes:
  db-data:`,
      caption: 'The indents count here. Use spaces, never tabs.',
    },
    {
      kind: 'text',
      heading: 'Read it part by part',
      body: '- `db` and `app` are the names of the containers, also in the network. So the address of the database is `db:5432`, not localhost.\n- `volumes`: the data lives in a [[volume]]. Without it, all books are gone with the container.\n- `healthcheck`: every 5 seconds, `pg_isready` asks the database whether it is ready. This small program comes with PostgreSQL.\n- `depends_on`: the app waits until that answer is yes.\n- `build: .`: make the image of the app from the Dockerfile in this folder.\n- `ports`: port 8080 of the container becomes port 8080 of this computer. With `127.0.0.1` in front, only this computer can reach it. The database has no `ports`, so only the app can reach it.\n- `stop_grace_period`: Docker normally waits 10 seconds and then ends the app by force. Your app may need up to 30.\n- `DB_PASSWORD` comes from a file `.env` next to compose.yaml, with one line: `DB_PASSWORD=...`. That file never goes into [[Git]] or into the image.\n- The text after `:?` is a message. Docker shows it and stops when the password is missing.',
    },
    {
      kind: 'summary',
      points: [
        'Use a logger with a level, not println. Fill the gaps with values, and give the exception as the last one.',
        'Never write passwords, tokens or personal data into the log.',
        '`/actuator/health` says whether the app is well. Keep all other Actuator addresses closed.',
        'Build one JAR. Environment variables give it the settings of each place.',
        'An image holds your app with everything it needs. A container is a running copy of it, and it should not run as root.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Writing `log.error("It failed: " + e.getMessage())`.', why: 'The message is often only "null" or one word. The class and the line where it happened are lost.', fix: 'Say what you were doing, and give the exception as the last value: `log.error("Could not save loan {}", id, e)`.' },
    { mistake: 'Putting a real password in application.properties or in the Dockerfile.', why: 'Both end up in Git, in the JAR or in the image. Everyone who gets a copy can read it.', fix: 'Give it as an environment variable where the app runs.' },
    { mistake: 'Using `localhost` for the database inside a container.', why: 'Inside a container, localhost is the container itself. There is no database in it.', fix: 'Use the name from compose.yaml, such as `db`.' },
  ],
  realWorld: [
    'Large companies have found passwords of customers in their own logs, and had to tell everyone to choose a new one.',
    'When you order a parcel late at night and the shop gets a new version, a graceful stop makes sure that your order is not lost.',
    'Many job adverts for backend work ask for Docker. Teams use the same image for testing and for production, so there are fewer surprises.',
  ],
  activities: [
    {
      kind: 'match',
      id: 'pick-the-level',
      title: 'How Loud Is It?',
      brief: 'Give each event in the library the right log level.',
      difficulty: 2,
      xp: 60,
      hints: ['Must someone act? Then it is an ERROR.', 'Would you want to see this line on every normal day? Then it is INFO.'],
      targets: [
        { id: 'error', label: 'ERROR', detail: 'Broken: someone must look' },
        { id: 'warn', label: 'WARN', detail: 'Strange, but the app goes on' },
        { id: 'info', label: 'INFO', detail: 'A normal step that matters' },
        { id: 'debug', label: 'DEBUG', detail: 'Details, normally off' },
      ],
      cards: [
        { id: 'c1', label: 'The database cannot be reached, so no loan can be saved', targetId: 'error', wrongFeedback: 'The library cannot work any more. Someone must act now.' },
        { id: 'c2', label: 'Loan 12 is made', targetId: 'info', wrongFeedback: 'This is a normal and important step.' },
        { id: 'c3', label: 'The book server was too slow, so the page count was left out', targetId: 'warn', wrongFeedback: 'Something went wrong, but the visitor still got an answer.' },
        { id: 'c4', label: 'The search for "emma" found 3 rows', targetId: 'debug', wrongFeedback: 'Useful while you look for a problem. On a normal day it is only noise.' },
        { id: 'c5', label: 'The nightly job sent 14 reminders', targetId: 'info', wrongFeedback: 'All went well, and it is good to know that the job ran.' },
      ],
    },
    {
      kind: 'java',
      id: 'tiny-log',
      title: 'Warm-Up: A Tiny Logger',
      brief: 'Build the heart of a logger in plain Java: a limit, and a gap that gets a value. It is a small model of the real one. Then repair two bad log lines.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `if (level.compareTo(limit) < 0) return;` leaves the method when the level is below the limit.',
        'Job 2: `text.replace("{}", value)` gives back the text with the value in the gap. Print `level + " " + text.replace("{}", value)`.',
        'Job 3: hand over `"" + ada.id()` instead of `ada.toString()`. The `""` in front turns the number into text.',
        'Job 4: something strange happened, but the app goes on. That is `Level.WARN`.',
      ],
      starter: [
        {
          name: 'TinyLog.java',
          source: `class TinyLog {
    private final Level limit;

    TinyLog(Level limit) {
        this.limit = limit;
    }

    void write(Level level, String text, String value) {
        // 1. Is this level below the limit? Then stop here, and print nothing.

        // 2. Put the value in the gap {}, and the level in front. Like this:
        //    INFO Loan 12 is made
        System.out.println(text);
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        TinyLog log = new TinyLog(Level.INFO);
        Member ada = new Member(5, "Ada", "9035");

        log.write(Level.INFO, "Loan {} is made", "12");
        log.write(Level.DEBUG, "Looking for book {}", "7");

        // 3. This line writes the PIN of Ada. Hand over only her id.
        log.write(Level.INFO, "Login by member {}", ada.toString());

        // 4. The printer has no paper, but the loan goes on. Choose the right level.
        log.write(Level.DEBUG, "No receipt for loan {}", "12");
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'TinyLog.java',
          source: `class TinyLog {
    private final Level limit;

    TinyLog(Level limit) {
        this.limit = limit;
    }

    void write(Level level, String text, String value) {
        // 1. Is this level below the limit? Then stop here, and print nothing.
        if (level.compareTo(limit) < 0) return;

        // 2. Put the value in the gap {}, and the level in front. Like this:
        //    INFO Loan 12 is made
        System.out.println(level + " " + text.replace("{}", value));
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        TinyLog log = new TinyLog(Level.INFO);
        Member ada = new Member(5, "Ada", "9035");

        log.write(Level.INFO, "Loan {} is made", "12");
        log.write(Level.DEBUG, "Looking for book {}", "7");

        // 3. This line writes the PIN of Ada. Hand over only her id.
        log.write(Level.INFO, "Login by member {}", "" + ada.id());

        // 4. The printer has no paper, but the loan goes on. Choose the right level.
        log.write(Level.WARN, "No receipt for loan {}", "12");
    }
}
`,
        },
      ],
      support: [
        {
          name: 'Level.java',
          source: `/** From quiet to loud. A level is below another one when it comes earlier in this list. */
enum Level { TRACE, DEBUG, INFO, WARN, ERROR }
`,
        },
        {
          name: 'Member.java',
          source: `record Member(int id, String name, String pin) {}
`,
        },
      ],
      tests: [
        { id: 't1', description: 'A line gets its level in front and its value in the gap', assert: 'Check.same("ERROR Shelf 4 is broken", Check.prints(() -> new TinyLog(Level.INFO).write(Level.ERROR, "Shelf {} is broken", "4")).strip())' },
        { id: 't2', description: 'A line below the limit is not printed', assert: '{ String out = Check.prints(() -> new TinyLog(Level.WARN).write(Level.INFO, "Shelf {} is full", "4")).strip(); return Check.same("nothing printed", out.isEmpty() ? "nothing printed" : out); }' },
        { id: 't3', description: 'A line exactly at the limit is printed', assert: 'Check.same("WARN Shelf 4 is full", Check.prints(() -> new TinyLog(Level.WARN).write(Level.WARN, "Shelf {} is full", "4")).strip())' },
        { id: 't4', description: 'The program writes the id of Ada, and not her PIN', assert: printsLine('Login by', 'Login by member 5') },
        { id: 't5', description: 'The missing receipt has the level WARN', assert: 'Check.same("WARN No receipt for loan 12", Check.run("Main").lines().filter(l -> l.contains("No receipt")).findFirst().orElse("(no line with No receipt)"))' },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'project',
      id: 'ready-for-production',
      title: 'Ready to Leave the Harbour',
      brief: 'This lending app works, but nobody would dare to put it online. Clean up its log, close the open doors, and repair its Dockerfile.',
      difficulty: 3,
      xp: 150,
      folder: 'spring-production',
      hints: [
        'The logger is one line at the top of the class: `private static final Logger log = LoggerFactory.getLogger(LendingService.class);`. Both imports come from `org.slf4j`.',
        'The record NewLoan holds the card number and the PIN. So never log the whole object. The title is enough here.',
        'For the exception: `log.warn("...", loan.title(), e)`. The exception is the last value and has no `{}`.',
        'In application.properties you can delete the line with `exposure`. Spring Boot shows only health by itself.',
        'The Dockerfile from the lesson fits this project. Copy it line by line, and say to yourself what each line does.',
      ],
      steps: [
        'Read `LendingService`. Run the app, and then `TryIt` in src/test/java. Look at the output of the app: the PIN of the reader is in it.',
        'Give `LendingService` a logger, and remove every `System.out.println`. Write one `INFO` line for each loan that is made. It contains the title.',
        'Make sure that the card number and the PIN are never written, at no level.',
        'When the receipt printer fails, the loan still counts. Write a `WARN` line, and give the exception to the logger, so that the whole stack trace is in the log.',
        'Open `http://localhost:8080/actuator/env`. Everyone can see your settings! Change application.properties, so that only `health` is shown.',
        'The Dockerfile builds one big image with Maven in it, and the app runs as root. Change it into two stages. The last one starts from `eclipse-temurin:25-jre`, runs as a user of its own, and has an `ENTRYPOINT` with square brackets.',
        'Build the JAR with `.\\mvnw package`, or `./mvnw package` on a Mac. Then run it with `java -jar target/library-0.0.1-SNAPSHOT.jar`. Open `/actuator/health`.',
        'You have Docker? Then try `docker build -t library .` and `docker run --rm -p 8080:8080 library`. No Docker? No problem, the check only reads the file.',
      ],
      starter: [
        pom('library', ['actuator']),
        application('library'),
        { name: 'src/main/resources/application.properties', source: `# Copied from an example on the web. Is this a good idea?
management.endpoints.web.exposure.include=*
` },
        { name: 'Dockerfile', source: `# This works, but it is not good enough for production.
FROM maven:3-eclipse-temurin-25
WORKDIR /app
COPY . .
RUN mvn -B package -DskipTests
CMD java -jar target/*.jar
` },
        { name: `${mainDir('library')}/NewLoan.java`, source: `package com.example.library;

/** What the reader types at the desk. */
public record NewLoan(String card, String pin, String title) {}
` },
        { name: `${mainDir('library')}/LoanAnswer.java`, source: `package com.example.library;

public record LoanAnswer(String title, String message) {}
` },
        { name: `${mainDir('library')}/ReceiptPrinter.java`, source: `package com.example.library;

import org.springframework.stereotype.Component;

/** The old printer at the desk. It has never been able to print the word Dracula. */
@Component
public class ReceiptPrinter {

    public void print(String title) {
        if (title.equals("Dracula")) {
            throw new IllegalStateException("The printer is out of paper");
        }
    }
}
` },
        { name: `${mainDir('library')}/LendingService.java`, source: `package com.example.library;

import org.springframework.stereotype.Service;

@Service
public class LendingService {

    private final ReceiptPrinter printer;

    public LendingService(ReceiptPrinter printer) {
        this.printer = printer;
    }

    public LoanAnswer lend(NewLoan loan) {
        // 1. Use a logger. 2. Keep the card number and the PIN out of it.
        System.out.println("New loan: " + loan);
        try {
            printer.print(loan.title());
        } catch (IllegalStateException e) {
            // 3. Log the exception itself.
            System.out.println("Error!");
        }
        return new LoanAnswer(loan.title(), "Enjoy your book");
    }
}
` },
        { name: `${mainDir('library')}/LoanController.java`, source: `package com.example.library;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class LoanController {

    private final LendingService lending;

    public LoanController(LendingService lending) {
        this.lending = lending;
    }

    @PostMapping("/loans")
    @ResponseStatus(HttpStatus.CREATED)
    public LoanAnswer lend(@RequestBody NewLoan loan) {
        return lending.lend(loan);
    }
}
` },
        { name: `${testDir('library')}/TryIt.java`, source: `package com.example.library;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

/** Start the app first. Then run this class: it borrows two books and prints the answers. */
public class TryIt {

    public static void main(String[] args) throws Exception {
        borrow("Emma");
        borrow("Dracula");   // the printer does not like this one
    }

    private static void borrow(String title) throws Exception {
        String json = """
            {"card": "NL-4711", "pin": "9035", "title": "%s"}
            """.formatted(title);
        HttpRequest request = HttpRequest.newBuilder(URI.create("http://localhost:8080/loans"))
            .header("Content-Type", "application/json")
            .POST(HttpRequest.BodyPublishers.ofString(json))
            .build();
        HttpResponse<String> answer = HttpClient.newHttpClient().send(request, HttpResponse.BodyHandlers.ofString());
        System.out.println(answer.statusCode() + " " + answer.body());
    }
}
` },
      ],
      checks: [{ name: `${testDir('library')}/ProductionCheck.java`, source: `package com.example.library;

import static org.assertj.core.api.Assertions.assertThat;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.webmvc.test.autoconfigure.MockMvcPrint;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

// Without NONE, the test tool prints the request of a failed test, and the PIN is in it.
@SpringBootTest(properties = "logging.level.com.example.library=TRACE")
@AutoConfigureMockMvc(print = MockMvcPrint.NONE)
@ExtendWith(OutputCaptureExtension.class)
class ProductionCheck {

    @Autowired
    MockMvcTester app;

    private void borrow(String title) {
        String json = """
            {"card": "NL-88231", "pin": "73519", "title": "%s"}
            """.formatted(title);
        MvcTestResult answer = app.post().uri("/loans").contentType(MediaType.APPLICATION_JSON).content(json).exchange();
        assertThat(answer.getResponse().getStatus()).as("The status code for POST /loans with the book " + title).isEqualTo(201);
        assertThat(answer).as("The title in the answer of POST /loans").bodyJson().extractingPath("$.title").isEqualTo(title);
    }

    @Test
    void logsEveryLoan(CapturedOutput output) {
        borrow("Emma");
        assertThat(output.getOut().lines().filter(line -> line.contains("Emma")).toList())
            .as("The lines about Emma in the output. One must come from a logger, with the level INFO")
            .anyMatch(line -> line.contains(" INFO "));
    }

    @Test
    void keepsSecretsOut(CapturedOutput output) {
        borrow("Emma");
        borrow("Dracula");
        List<String> lines = output.getAll().lines().toList();
        assertThat(lines.stream().filter(line -> line.contains("73519")).toList()).as("The lines in the output with the PIN 73519 of the reader. There should be none").isEmpty();
        assertThat(lines.stream().filter(line -> line.contains("NL-88231")).toList()).as("The lines in the output with the card number NL-88231. There should be none").isEmpty();
    }

    @Test
    void logsTheException(CapturedOutput output) {
        borrow("Dracula");
        List<String> lines = output.getOut().lines().dropWhile(line -> !line.contains("Dracula") && !line.contains(" WARN ")).toList();
        assertThat(lines).as("The output after the printer failed. One line must have the level WARN").anyMatch(line -> line.contains(" WARN "));
        assertThat(lines).as("The output after the printer failed. The exception itself must be there, with its stack trace")
            .anyMatch(line -> line.startsWith("java.lang.IllegalStateException: The printer is out of paper"))
            .anyMatch(line -> line.strip().startsWith("at com.example.library.ReceiptPrinter.print"));
    }

    @Test
    void saysItIsHealthy() {
        MvcTestResult health = app.get().uri("/actuator/health").exchange();
        assertThat(health.getResponse().getStatus()).as("The status code for GET /actuator/health").isEqualTo(200);
        assertThat(health).as("The status in the answer of GET /actuator/health").bodyJson().extractingPath("$.status").isEqualTo("UP");
        assertThat(app.get().uri("/actuator/health/readiness").exchange().getResponse().getStatus()).as("The status code for GET /actuator/health/readiness").isEqualTo(200);
    }

    @Test
    void hidesTheRest() {
        for (String name : List.of("env", "beans", "loggers", "metrics", "heapdump", "configprops")) {
            assertThat(app.get().uri("/actuator/" + name).exchange().getResponse().getStatus())
                .as("Status code of GET /actuator/" + name + ", which nobody outside may see").isEqualTo(404);
        }
    }

    @Test
    void packsWithCare() throws Exception {
        Path file = Path.of("Dockerfile");
        assertThat(Files.exists(file)).as("There is a file Dockerfile next to pom.xml").isTrue();
        List<String> lines = Files.readString(file).replaceAll("\\\\\\\\\\\\R", " ").lines().map(String::strip).filter(line -> !line.isEmpty() && !line.startsWith("#")).toList();
        List<String> from = lines.stream().filter(line -> is(line, "FROM")).toList();
        assertThat(from).as("The lines with FROM in the Dockerfile. There must be one for building and one for running").hasSizeGreaterThanOrEqualTo(2);
        List<String> last = lines.subList(lines.lastIndexOf(from.getLast()), lines.size());
        assertThat(last.getFirst()).as("The last FROM. It must start from an image that only runs Java").contains("jre");
        assertThat(last).as("The last stage takes the app from the first one, with COPY --from=").anyMatch(line -> is(line, "COPY") && line.contains("--from="));
        assertThat(last).as("The last stage has a line with USER, and it is not root")
            .anyMatch(line -> is(line, "USER")).noneMatch(line -> line.matches("(?i)USER\\\\s+(root|0)\\\\b.*"));
        assertThat(last).as("The last stage starts the app with ENTRYPOINT and square brackets").anyMatch(line -> line.matches("(?i)ENTRYPOINT\\\\s*\\\\[\\\\s*\\"java\\".*]"));
    }

    private static boolean is(String line, String word) {
        return line.regionMatches(true, 0, word + " ", 0, word.length() + 1);
    }
}
` }],
      tests: [
        { id: 'logsEveryLoan', description: 'Each loan gives an INFO line with the title' },
        { id: 'keepsSecretsOut', description: 'The card number and the PIN are never in the output' },
        { id: 'logsTheException', description: 'A failing printer gives a WARN line with the whole stack trace' },
        { id: 'saysItIsHealthy', description: '`GET /actuator/health` answers UP' },
        { id: 'hidesTheRest', description: 'All other Actuator addresses are closed' },
        { id: 'packsWithCare', description: 'The Dockerfile has two stages, and the app does not run as root' },
      ],
      solution: [
        { name: 'src/main/resources/application.properties', source: `# Only /actuator/health is shown on the web. That is what Spring Boot does by itself.
management.endpoints.web.exposure.include=health
` },
        { name: 'Dockerfile', source: libraryDockerfile },
        { name: `${mainDir('library')}/LendingService.java`, source: `package com.example.library;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

@Service
public class LendingService {

    private static final Logger log = LoggerFactory.getLogger(LendingService.class);

    private final ReceiptPrinter printer;

    public LendingService(ReceiptPrinter printer) {
        this.printer = printer;
    }

    public LoanAnswer lend(NewLoan loan) {
        log.info("New loan of the book {}", loan.title());
        try {
            printer.print(loan.title());
        } catch (IllegalStateException e) {
            log.warn("No receipt for the loan of {}", loan.title(), e);
        }
        return new LoanAnswer(loan.title(), "Enjoy your book");
    }
}
` },
      ],
      solutionAfterAttempts: 4,
    },
    {
      kind: 'quiz',
      id: 'quiz',
      title: 'An App at Sea',
      brief: 'Judge log lines, open doors and Dockerfiles.',
      difficulty: 3,
      xp: 90,
      hints: ['Ask who can read it, and what they could do with it.', 'Inside a container, localhost is the container itself.'],
      passThreshold: 0.75,
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading', prompt: 'Saving a loan fails with the exception `e`. Which line helps you most tomorrow?',
          options: [
            { id: 'a', text: '`log.error("Could not save loan {}", id, e);`' },
            { id: 'b', text: '`log.error("Error: " + e.getMessage());`', feedback: 'You would not know which loan it was, or where in the code it happened.' },
            { id: 'c', text: '`log.info("Something went wrong");`', feedback: 'The level is too low, and the line says nothing.' },
          ],
          correct: ['a'], explanation: 'It says what the app was doing and for which loan. The exception brings the whole stack trace.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario', prompt: 'A login method has the line `log.debug("Login: {}", request)`. The record `request` has a username and a password. What do you say?',
          options: [
            { id: 'a', text: 'Fine, DEBUG is switched off', feedback: 'One day someone switches it on to find a problem. Then the passwords are in the log.' },
            { id: 'b', text: 'Remove it, because a record prints all its values, also the password' },
            { id: 'c', text: 'Change it to TRACE', feedback: 'TRACE can be switched on too.' },
          ],
          correct: ['b'], explanation: 'A password does not belong in the log, at no level.',
        },
        {
          id: 'q3', type: 'fill', style: 'fill-gap', prompt: 'You want to set `server.port` from outside. What is the name of the environment variable?', codeLanguage: 'text', code: '____=9000',
          accept: ['SERVER_PORT'], explanation: 'Capitals, and an underscore for each dot.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario', prompt: 'The database is down for a minute. Should the liveness of your app say DOWN?',
          options: [
            { id: 'a', text: 'Yes, because the app cannot do its work', feedback: 'Then your app is started again and again, and that does not repair the database.' },
            { id: 'b', text: 'Yes, because every problem counts', feedback: 'Liveness asks one question only: does a restart help?' },
            { id: 'c', text: 'No, because a restart of the app would not bring the database back' },
          ],
          correct: ['c'], explanation: 'Liveness is about the app alone. `/actuator/health` does show that the database is gone.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario', prompt: 'With compose.yaml, the app says that it cannot reach the database at `localhost:5432`. What is wrong?',
          options: [
            { id: 'a', text: 'PostgreSQL cannot run in a container', feedback: 'It can, and it often does.' },
            { id: 'b', text: 'Inside its container, localhost is the app\'s own container. The address must be `db:5432`' },
            { id: 'c', text: 'The port must be 8080', feedback: '8080 is the port of your app, not of the database.' },
          ],
          correct: ['b'], explanation: 'Containers find each other by the names in compose.yaml.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept', prompt: 'Why does the Dockerfile have two stages?',
          options: [
            { id: 'a', text: 'So that Maven and the source code are not in the final image' },
            { id: 'b', text: 'One is for Windows and one for Linux', feedback: 'Both stages use Linux.' },
            { id: 'c', text: 'So that the app runs two times', feedback: 'Only the last stage is ever run.' },
          ],
          correct: ['a'], explanation: 'The first stage builds. The second one only takes what is needed to run.',
        },
      ],
    },
  ],
  masteryRequires: ['ready-for-production', 'quiz'],
};

/* ================================================================== */
/* spring.loans-api                                                     */
/* ================================================================== */

const loansMain = mainDir('library');
const loansTest = testDir('library');
const javaFile = (dir: string, type: string, source: string): JavaFile => ({ name: `${dir}/${type}.java`, source: `package com.example.library;\n\n${source}` });

const loansContract: JavaFile = {
  name: 'src/test/resources/contract.txt',
  source: `THE LIBRARY LOANS API
=====================

Everything goes in and comes out as JSON. How you build it is up to you.
The names of addresses and values must be exactly as written here.


PART 1: BOOKS
-------------

A book looks like this. "available" is the number of copies that nobody has borrowed.

  {"id": 1, "title": "Emma", "author": "Jane Austen", "year": 1815, "copies": 3, "available": 3}

GET /books?page=0&size=20&search=emma
  200  {"books": [ ...books... ], "page": 0, "size": 20, "totalBooks": 1, "totalPages": 1}
  All three wishes may be left out. The first page is 0. Without a size, it is 20.
  A size above 50 counts as 50, a size below 1 as 1, and a page below 0 as 0.
  The books are in order of their title. The search looks in title and author,
  for a part of the text. Capital letters make no difference.

GET /books/1
  200  the book
  404  there is no such book

POST /books     {"title": "Emma", "author": "Jane Austen", "year": 1815, "copies": 3}
  201  the new book
  400  a rule is broken: title and author are not blank and have at most 200 letters,
       year is from 1000 to 2100, copies is from 1 to 100
  From part 2 on, only librarians may do this.

Tables are made by Flyway, with files in src/main/resources/db/migration.


ERRORS, IN ALL PARTS
--------------------

400, 404 and 409 answer with a problem detail. "detail" is a sentence that helps the reader.

  {"status": 404, "title": "Not Found", "detail": "There is no book with number 99", ...}

When rules are broken, "errors" also names each wrong value.

  {"status": 400, "detail": "Some values are not right.", "errors": {"title": "must not be blank"}, ...}

401 (nobody is logged in) and 403 (logged in, but not allowed) need no text.


PART 2: MEMBERS, LOGIN AND LOANS
--------------------------------

Everybody may use GET /books, GET /books/{id}, POST /members and POST /login.
All other addresses need a token, in the header Authorization: Bearer ...

POST /members   {"username": "ada", "name": "Ada Smith", "password": "correct horse battery"}
  201  {"id": 5, "username": "ada", "name": "Ada Smith"}
  400  username has 3 to 30 characters: small letters a to z, digits and hyphens.
       name is not blank and has at most 100 letters. password has 12 to 72 characters.
       It also has at most 72 bytes in UTF-8, because bcrypt takes no more. A letter such as é needs two.
  409  somebody already has this username
  A new account always gets the role MEMBER, whatever the request says.

POST /login     {"username": "ada", "password": "correct horse battery"}
  200  {"token": "eyJhbGci..."}      good for 15 minutes
  401  the name or the password is wrong

A librarian: when the app starts, it makes an account with the role LIBRARIAN, if it is not there yet.
The settings are library.librarian.username and library.librarian.password.
The key for the tokens is the setting library.token.key, as Base64.

A loan looks like this. "returnedOn" is null until the book is back.

  {"id": 9, "bookId": 1, "title": "Emma", "borrowedOn": "2027-03-01", "dueOn": "2027-03-22", "returnedOn": null}

POST /loans     {"bookId": 1}
  201  the new loan. The book has one available copy less.
  400  bookId is missing
  404  there is no such book
  409  no copy is available, or the member already has 3 open loans
  Two people may ask for the last copy at the same moment. Only one of them gets it.

GET /loans
  200  [ ...loans... ]   the open loans of the member who asks

POST /loans/9/return
  200  the loan, now with returnedOn. The book has one available copy more.
  404  there is no such loan, or it belongs to somebody else. A librarian may return every loan.
  409  this loan was returned before

Use the class LoanRules for the limit and the due date, and the bean Clock for today's date.


PART 3: FOR THE LIBRARIAN
-------------------------

GET /loans/overdue?page=0&size=20
  200  {"loans": [ ... ], "page": 0, "size": 20, "totalLoans": 1, "totalPages": 1}
       with loans like this:
       {"id": 9, "bookId": 1, "title": "Emma", "username": "ada", "dueOn": "2027-03-22", "daysLate": 4}
  403  the token belongs to a member who is not a librarian
  Open loans whose due date is before today. The oldest due date comes first.
  Page and size work as in GET /books.

GET /actuator/health
  200  {"status": "UP", ...}   for everybody. All other Actuator addresses stay closed.

And your own tests: at least 5. One of them must fail when somebody changes the limit of loans.
`,
};

const loansSettings: JavaFile = {
  name: 'src/main/resources/application.properties',
  source: `${LOCAL_DATABASE_SETTINGS}

# Flyway makes the tables. Hibernate only compares them with your entities.
spring.jpa.hibernate.ddl-auto=validate
spring.jpa.open-in-view=false

# Errors that Spring finds itself also become problem details.
spring.mvc.problemdetails.enabled=true

# Your key and passwords (part 2) stay in the file local.properties, next to pom.xml.
spring.config.import=optional:file:local.properties
`,
};

const clockConfig = javaFile(loansMain, 'ClockConfig', `import java.time.Clock;
import java.time.ZoneId;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/** Ask this clock for today's date: LocalDate.now(clock). A test can then travel in time. */
@Configuration
public class ClockConfig {

    @Bean
    Clock clock() {
        return Clock.system(ZoneId.of("Europe/Amsterdam"));
    }
}
`);

const loanRules = (test: string) => javaFile(loansMain, 'LoanRules', `import java.time.LocalDate;

/** The rules of the library for loans. Use them, and do not write these numbers anywhere else. */
public final class LoanRules {

    public static final int MAX_LOANS = 3;
    public static final int LOAN_DAYS = 21;

    private LoanRules() {
    }

    /** May a member with this many open loans borrow another book? */
    public static boolean mayBorrowAnother(long openLoans) {
        return openLoans ${test} MAX_LOANS;
    }

    public static LocalDate dueOn(LocalDate borrowedOn) {
        return borrowedOn.plusDays(LOAN_DAYS);
    }
}
`);

const openSecurity = javaFile(loansMain, 'SecurityConfig', `import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

/** Every door is open, but only while you build part 1. In part 2 you replace these rules. */
@Configuration
public class SecurityConfig {

    @Bean
    SecurityFilterChain rules(HttpSecurity http) {
        return http
            .authorizeHttpRequests(requests -> requests.anyRequest().permitAll())
            .csrf(csrf -> csrf.disable())
            .build();
    }
}
`);

const makeSecrets = javaFile(loansTest, 'MakeSecrets', `import java.security.SecureRandom;
import java.util.Base64;

/** Prints the lines for local.properties, next to pom.xml. Do not share that file with anybody. */
public class MakeSecrets {

    public static void main(String[] args) {
        System.out.println("library.token.key=" + random(32));
        System.out.println("library.librarian.username=librarian");
        System.out.println("library.librarian.password=" + random(18));
    }

    private static String random(int length) {
        byte[] bytes = new byte[length];
        new SecureRandom().nextBytes(bytes);
        return Base64.getEncoder().encodeToString(bytes);
    }
}
`);

/** Sends requests to the running app, so that nobody has to install a tool for it. */
const loansTryIt = javaFile(loansTest, 'TryIt', `import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

/** Start LocalDatabase and the app first. Then run this class. Add your own requests as your API grows. */
public class TryIt {

    static final HttpClient CLIENT = HttpClient.newHttpClient();

    public static void main(String[] args) throws Exception {
        send("GET", "/books", null, null);
        send("POST", "/books", null, "{\\"title\\": \\"Emma\\", \\"author\\": \\"Jane Austen\\", \\"year\\": 1815, \\"copies\\": 2}");
        send("GET", "/books?search=emma", null, null);

        // From part 2 on:
        // send("POST", "/members", null, "{\\"username\\": \\"ada\\", \\"name\\": \\"Ada Smith\\", \\"password\\": \\"correct horse battery\\"}");
        // String ada = login("ada", "correct horse battery");
        // send("POST", "/loans", ada, "{\\"bookId\\": 1}");
        // send("GET", "/loans", ada, null);
    }

    /** token: what login gave back, or null. json: the body, or null. */
    static String send(String method, String path, String token, String json) throws Exception {
        HttpRequest.Builder request = HttpRequest.newBuilder(URI.create("http://localhost:8080" + path))
            .header("Content-Type", "application/json")
            .method(method, json == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(json));
        if (token != null) request.header("Authorization", "Bearer " + token);
        HttpResponse<String> answer = CLIENT.send(request.build(), HttpResponse.BodyHandlers.ofString());
        System.out.println(method + " " + path + " -> " + answer.statusCode() + " " + answer.body());
        return answer.body();
    }

    /** Logs in, and gives back the token. */
    static String login(String username, String password) throws Exception {
        String answer = send("POST", "/login", null, "{\\"username\\": \\"" + username + "\\", \\"password\\": \\"" + password + "\\"}");
        return answer.replaceAll(".*\\"token\\"\\\\s*:\\\\s*\\"([^\\"]*)\\".*", "$1");
    }
}
`);

const loansBase: JavaFile[] = [
  pom('library', ['validation', 'jpa', 'flyway', 'security', 'jwt', 'actuator']),
  application('library'),
  loansContract,
  loansSettings,
  clockConfig,
  loanRules('<'),
  openSecurity,
  localDatabase('library'),
  checkDatabase('library'),
  makeSecrets,
  loansTryIt,
];

/** Later files win over earlier ones with the same name. */
const merged = (...lists: JavaFile[][]): JavaFile[] => [...new Map(lists.flat().map((f) => [f.name, f])).values()];

/* ---------------- the solution of part 1 ---------------- */

const booksPart: JavaFile[] = [
  { name: 'src/main/resources/db/migration/V1__books.sql', source: `create table books (
    id bigint generated always as identity primary key,
    title varchar(200) not null,
    author varchar(200) not null,
    year int not null,
    copies int not null check (copies > 0),
    available int not null check (available between 0 and copies)
);
` },
  javaFile(loansMain, 'Book', `import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "books")
public class Book {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    private String author;
    private int year;
    private int copies;
    private int available;

    protected Book() {
    }

    public Book(String title, String author, int year, int copies) {
        this.title = title;
        this.author = author;
        this.year = year;
        this.copies = copies;
        this.available = copies;
    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public String getAuthor() {
        return author;
    }

    public int getYear() {
        return year;
    }

    public int getCopies() {
        return copies;
    }

    public int getAvailable() {
        return available;
    }
}
`),
  javaFile(loansMain, 'BookRepository', `import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BookRepository extends JpaRepository<Book, Long> {

    Page<Book> findByTitleContainingIgnoreCaseOrAuthorContainingIgnoreCase(String title, String author, Pageable wanted);
}
`),
  javaFile(loansMain, 'BookView', `/** A book, as the outside world sees it. */
public record BookView(Long id, String title, String author, int year, int copies, int available) {

    static BookView of(Book book) {
        return new BookView(book.getId(), book.getTitle(), book.getAuthor(), book.getYear(), book.getCopies(), book.getAvailable());
    }
}
`),
  javaFile(loansMain, 'BookPage', `import java.util.List;
import org.springframework.data.domain.Page;

public record BookPage(List<BookView> books, int page, int size, long totalBooks, int totalPages) {

    static BookPage of(Page<Book> found) {
        return new BookPage(found.getContent().stream().map(BookView::of).toList(),
            found.getNumber(), found.getSize(), found.getTotalElements(), found.getTotalPages());
    }
}
`),
  javaFile(loansMain, 'NewBook', `import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** What a client sends to add a book. Integer, not int: so a missing number is noticed. */
public record NewBook(
    @NotBlank @Size(max = 200) String title,
    @NotBlank @Size(max = 200) String author,
    @NotNull @Min(1000) @Max(2100) Integer year,
    @NotNull @Min(1) @Max(100) Integer copies) {
}
`),
  javaFile(loansMain, 'Pages', `import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

/** The client may wish for a page, but this class keeps the wish within limits. */
final class Pages {

    private static final int MAX_SIZE = 50;

    private Pages() {
    }

    static Pageable of(int page, int size, Sort order) {
        return PageRequest.of(Math.max(page, 0), Math.clamp(size, 1, MAX_SIZE), order);
    }
}
`),
  javaFile(loansMain, 'BookService', `import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class BookService {

    private final BookRepository books;

    public BookService(BookRepository books) {
        this.books = books;
    }

    public BookPage list(String search, int page, int size) {
        String text = search.strip();
        return BookPage.of(books.findByTitleContainingIgnoreCaseOrAuthorContainingIgnoreCase(
            text, text, Pages.of(page, size, Sort.by("title", "id"))));
    }

    public BookView one(long id) {
        return books.findById(id).map(BookView::of).orElseThrow(() -> NotFoundException.book(id));
    }

    @Transactional
    public BookView add(NewBook book) {
        return BookView.of(books.save(new Book(book.title().strip(), book.author().strip(), book.year(), book.copies())));
    }
}
`),
  javaFile(loansMain, 'BookController', `import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/books")
public class BookController {

    private final BookService service;

    public BookController(BookService service) {
        this.service = service;
    }

    @GetMapping
    public BookPage list(
            @RequestParam(defaultValue = "") String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return service.list(search, page, size);
    }

    @GetMapping("/{id}")
    public BookView one(@PathVariable long id) {
        return service.one(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public BookView add(@Valid @RequestBody NewBook book) {
        return service.add(book);
    }
}
`),
  javaFile(loansMain, 'NotFoundException', `/** Becomes the answer 404. The message is shown to the client. */
public class NotFoundException extends RuntimeException {

    public NotFoundException(String message) {
        super(message);
    }

    static NotFoundException book(long id) {
        return new NotFoundException("There is no book with number " + id);
    }
}
`),
  javaFile(loansMain, 'ErrorAnswers', `import java.util.Map;
import java.util.TreeMap;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/** Turns the exceptions that we expect into clear answers. It comes before Spring's own class for this. */
@RestControllerAdvice
@Order(Ordered.HIGHEST_PRECEDENCE)
public class ErrorAnswers {

    @ExceptionHandler
    ProblemDetail notFound(NotFoundException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, e.getMessage());
    }

    @ExceptionHandler
    ProblemDetail brokenRules(MethodArgumentNotValidException e) {
        Map<String, String> errors = new TreeMap<>();
        for (FieldError error : e.getBindingResult().getFieldErrors()) {
            errors.putIfAbsent(error.getField(), error.getDefaultMessage());
        }
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "Some values are not right.");
        problem.setProperty("errors", errors);
        return problem;
    }
}
`),
];

/* ---------------- the solution of part 2 ---------------- */

const lendingPart: JavaFile[] = [
  { name: 'src/main/resources/db/migration/V2__members_and_loans.sql', source: `create table members (
    id bigint generated always as identity primary key,
    username varchar(30) not null unique,
    name varchar(100) not null,
    password_hash text not null,
    role text not null check (role in ('MEMBER', 'LIBRARIAN'))
);

create table loans (
    id bigint generated always as identity primary key,
    book_id bigint not null references books (id),
    member_id bigint not null references members (id),
    borrowed_on date not null,
    due_on date not null,
    returned_on date
);

create index loans_of_member on loans (member_id);
create index loans_of_book on loans (book_id);
` },
  javaFile(loansMain, 'Book', `import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "books")
public class Book {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    private String author;
    private int year;
    private int copies;
    private int available;

    protected Book() {
    }

    public Book(String title, String author, int year, int copies) {
        this.title = title;
        this.author = author;
        this.year = year;
        this.copies = copies;
        this.available = copies;
    }

    /** Somebody borrows a copy. */
    public void takeCopy() {
        if (available == 0) {
            throw new ConflictException("All copies of " + title + " are lent out");
        }
        available--;
    }

    /** A copy comes back. */
    public void returnCopy() {
        available++;
    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public String getAuthor() {
        return author;
    }

    public int getYear() {
        return year;
    }

    public int getCopies() {
        return copies;
    }

    public int getAvailable() {
        return available;
    }
}
`),
  javaFile(loansMain, 'BookRepository', `import jakarta.persistence.LockModeType;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

public interface BookRepository extends JpaRepository<Book, Long> {

    Page<Book> findByTitleContainingIgnoreCaseOrAuthorContainingIgnoreCase(String title, String author, Pageable wanted);

    /** Others who want this book wait until our transaction ends. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select b from Book b where b.id = :id")
    Optional<Book> findAndLock(Long id);
}
`),
  javaFile(loansMain, 'Role', `public enum Role {
    MEMBER, LIBRARIAN
}
`),
  javaFile(loansMain, 'Member', `import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "members")
public class Member {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String username;
    private String name;
    private String passwordHash;

    @Enumerated(EnumType.STRING)
    private Role role;

    protected Member() {
    }

    public Member(String username, String name, String passwordHash, Role role) {
        this.username = username;
        this.name = name;
        this.passwordHash = passwordHash;
        this.role = role;
    }

    public Long getId() {
        return id;
    }

    public String getUsername() {
        return username;
    }

    public String getName() {
        return name;
    }

    public String getPasswordHash() {
        return passwordHash;
    }

    public Role getRole() {
        return role;
    }
}
`),
  javaFile(loansMain, 'MemberRepository', `import jakarta.persistence.LockModeType;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

public interface MemberRepository extends JpaRepository<Member, Long> {

    Optional<Member> findByUsername(String username);

    boolean existsByUsername(String username);

    /** A second loan of the same member waits here, so nobody can pass the limit by being quick. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select m from Member m where m.username = :username")
    Optional<Member> findAndLock(String username);
}
`),
  javaFile(loansMain, 'NewMember', `import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** There is no role in here: nobody can become a librarian by asking for it. */
public record NewMember(
    @NotNull @Pattern(regexp = "[a-z0-9-]{3,30}", message = "has 3 to 30 characters: small letters, digits and hyphens") String username,
    @NotBlank @Size(max = 100) String name,
    @NotNull @Size(min = 12, max = 72) String password) {

    /** A record prints all its values. This one keeps the password out of every log. */
    @Override
    public String toString() {
        return "NewMember[username=" + username + "]";
    }
}
`),
  javaFile(loansMain, 'MemberView', `public record MemberView(Long id, String username, String name) {

    static MemberView of(Member member) {
        return new MemberView(member.getId(), member.getUsername(), member.getName());
    }
}
`),
  javaFile(loansMain, 'MemberService', `import java.nio.charset.StandardCharsets;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class MemberService {

    private final MemberRepository members;
    private final PasswordEncoder encoder;

    public MemberService(MemberRepository members, PasswordEncoder encoder) {
        this.members = members;
        this.encoder = encoder;
    }

    public MemberView register(NewMember wanted) {
        if (wanted.password().getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "The password is too long: it has more than 72 bytes");
        }
        Member member = new Member(wanted.username(), wanted.name().strip(), encoder.encode(wanted.password()), Role.MEMBER);
        try {
            return MemberView.of(members.saveAndFlush(member));
        } catch (DataIntegrityViolationException e) {
            // The database is the judge: the column username is unique, also when two people are quick.
            throw new ConflictException("The username " + wanted.username() + " is taken");
        }
    }
}
`),
  javaFile(loansMain, 'MemberController', `import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class MemberController {

    private final MemberService service;

    public MemberController(MemberService service) {
        this.service = service;
    }

    @PostMapping("/members")
    @ResponseStatus(HttpStatus.CREATED)
    public MemberView register(@Valid @RequestBody NewMember member) {
        return service.register(member);
    }
}
`),
  javaFile(loansMain, 'FirstLibrarian', `import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/** Somebody must be the first librarian. The name and the password come from the settings. */
@Component
public class FirstLibrarian implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(FirstLibrarian.class);

    private final MemberRepository members;
    private final PasswordEncoder encoder;
    private final String username;
    private final String password;

    public FirstLibrarian(MemberRepository members, PasswordEncoder encoder,
            @Value("\${library.librarian.username}") String username,
            @Value("\${library.librarian.password}") String password) {
        this.members = members;
        this.encoder = encoder;
        this.username = username;
        this.password = password;
    }

    @Override
    public void run(String... args) {
        if (members.existsByUsername(username)) return;
        Member librarian = members.save(new Member(username, "Librarian", encoder.encode(password), Role.LIBRARIAN));
        log.info("Made the first librarian, member {}", librarian.getId());
    }
}
`),
  javaFile(loansMain, 'DatabaseUsers', `import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

/** Tells Spring Security where our members are. */
@Service
public class DatabaseUsers implements UserDetailsService {

    private final MemberRepository members;

    public DatabaseUsers(MemberRepository members) {
        this.members = members;
    }

    @Override
    public UserDetails loadUserByUsername(String username) {
        Member member = members.findByUsername(username)
            .orElseThrow(() -> new UsernameNotFoundException("There is no such member"));
        return User.withUsername(member.getUsername())
            .password(member.getPasswordHash())
            .roles(member.getRole().name())
            .build();
    }
}
`),
  javaFile(loansMain, 'TokenConfig', `import java.util.Base64;
import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;

@Configuration
public class TokenConfig {

    private final SecretKey key;

    public TokenConfig(@Value("\${library.token.key}") String text) {
        byte[] bytes = Base64.getDecoder().decode(text);
        if (bytes.length < 32) throw new IllegalStateException("library.token.key needs at least 32 bytes");
        this.key = new SecretKeySpec(bytes, "HmacSHA256");
    }

    @Bean
    JwtEncoder jwtEncoder() {
        return NimbusJwtEncoder.withSecretKey(key).algorithm(MacAlgorithm.HS256).build();
    }

    @Bean
    JwtDecoder jwtDecoder() {
        return NimbusJwtDecoder.withSecretKey(key).macAlgorithm(MacAlgorithm.HS256).build();
    }

    /** Our tokens keep the roles in the claim "roles". */
    @Bean
    JwtAuthenticationConverter rolesFromToken() {
        JwtGrantedAuthoritiesConverter roles = new JwtGrantedAuthoritiesConverter();
        roles.setAuthoritiesClaimName("roles");
        roles.setAuthorityPrefix("ROLE_");
        JwtAuthenticationConverter converter = new JwtAuthenticationConverter();
        converter.setJwtGrantedAuthoritiesConverter(roles);
        return converter;
    }
}
`),
  javaFile(loansMain, 'Tokens', `import java.time.Duration;
import java.time.Instant;
import java.util.List;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;

@Service
public class Tokens {

    private static final Duration LIFETIME = Duration.ofMinutes(15);

    private final JwtEncoder encoder;

    public Tokens(JwtEncoder encoder) {
        this.encoder = encoder;
    }

    public String make(Member member) {
        // The real time, not the Clock bean: the decoder also looks at the real time.
        Instant now = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder()
            .subject(member.getUsername())
            .claim("roles", List.of(member.getRole().name()))
            .issuedAt(now)
            .expiresAt(now.plus(LIFETIME))
            .build();
        return encoder.encode(JwtEncoderParameters.from(claims)).getTokenValue();
    }
}
`),
  javaFile(loansMain, 'LoginController', `import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class LoginController {

    public record Login(@NotBlank String username, @NotBlank String password) {}
    public record TokenAnswer(String token) {}

    private final AuthenticationManager manager;
    private final MemberRepository members;
    private final Tokens tokens;

    public LoginController(AuthenticationManager manager, MemberRepository members, Tokens tokens) {
        this.manager = manager;
        this.members = members;
        this.tokens = tokens;
    }

    @PostMapping("/login")
    public TokenAnswer login(@Valid @RequestBody Login request) {
        Authentication who = manager.authenticate(
            UsernamePasswordAuthenticationToken.unauthenticated(request.username(), request.password()));
        return new TokenAnswer(tokens.make(members.findByUsername(who.getName()).orElseThrow()));
    }
}
`),
  javaFile(loansMain, 'SecurityConfig', `import jakarta.servlet.DispatcherType;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SecurityConfig {

    @Bean
    SecurityFilterChain rules(HttpSecurity http) {
        return http
            .authorizeHttpRequests(requests -> requests
                .dispatcherTypeMatchers(DispatcherType.ERROR).permitAll()   // or a 500 would look like a 401
                .requestMatchers(HttpMethod.GET, "/books", "/books/*").permitAll()
                .requestMatchers(HttpMethod.POST, "/members", "/login").permitAll()
                .requestMatchers(HttpMethod.POST, "/books").hasRole("LIBRARIAN")
                .anyRequest().authenticated())
            .oauth2ResourceServer(server -> server.jwt(Customizer.withDefaults()))
            .csrf(csrf -> csrf.disable())   // there are no cookies, so another site cannot use them
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .build();
    }

    @Bean
    PasswordEncoder passwordEncoder() {
        return PasswordEncoderFactories.createDelegatingPasswordEncoder();
    }

    @Bean
    AuthenticationManager authenticationManager(UserDetailsService users, PasswordEncoder encoder) {
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider(users);
        provider.setPasswordEncoder(encoder);
        return new ProviderManager(provider);
    }
}
`),
  javaFile(loansMain, 'Loan', `import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.LocalDate;

@Entity
@Table(name = "loans")
public class Loan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    private Book book;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    private Member member;

    private LocalDate borrowedOn;
    private LocalDate dueOn;
    private LocalDate returnedOn;

    protected Loan() {
    }

    public Loan(Book book, Member member, LocalDate borrowedOn) {
        this.book = book;
        this.member = member;
        this.borrowedOn = borrowedOn;
        this.dueOn = LoanRules.dueOn(borrowedOn);
    }

    /** The book is back. This can happen only once. */
    public void end(LocalDate today) {
        if (returnedOn != null) {
            throw new ConflictException("This loan was returned on " + returnedOn);
        }
        returnedOn = today;
    }

    public boolean belongsTo(Member someone) {
        return member.getId().equals(someone.getId());
    }

    public Long getId() {
        return id;
    }

    public Book getBook() {
        return book;
    }

    public Member getMember() {
        return member;
    }

    public LocalDate getBorrowedOn() {
        return borrowedOn;
    }

    public LocalDate getDueOn() {
        return dueOn;
    }

    public LocalDate getReturnedOn() {
        return returnedOn;
    }
}
`),
  javaFile(loansMain, 'LoanRepository', `import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

public interface LoanRepository extends JpaRepository<Loan, Long> {

    long countByMemberAndReturnedOnIsNull(Member member);

    /** The books come along in the same query. */
    @EntityGraph(attributePaths = "book")
    List<Loan> findByMemberUsernameAndReturnedOnIsNullOrderByDueOnAscIdAsc(String username);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select l from Loan l where l.id = :id")
    Optional<Loan> findAndLock(Long id);
}
`),
  javaFile(loansMain, 'LoanView', `import java.time.LocalDate;

public record LoanView(Long id, Long bookId, String title, LocalDate borrowedOn, LocalDate dueOn, LocalDate returnedOn) {

    static LoanView of(Loan loan) {
        return new LoanView(loan.getId(), loan.getBook().getId(), loan.getBook().getTitle(),
            loan.getBorrowedOn(), loan.getDueOn(), loan.getReturnedOn());
    }
}
`),
  javaFile(loansMain, 'LoanService', `import java.time.Clock;
import java.time.LocalDate;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class LoanService {

    private static final Logger log = LoggerFactory.getLogger(LoanService.class);

    private final LoanRepository loans;
    private final BookRepository books;
    private final MemberRepository members;
    private final Clock clock;

    public LoanService(LoanRepository loans, BookRepository books, MemberRepository members, Clock clock) {
        this.loans = loans;
        this.books = books;
        this.members = members;
        this.clock = clock;
    }

    /** First the member, then the book: always the same order, so two requests never wait for each other. */
    @Transactional
    public LoanView lend(String username, long bookId) {
        Member member = members.findAndLock(username).orElseThrow(LoanService::unknownMember);
        Book book = books.findAndLock(bookId).orElseThrow(() -> NotFoundException.book(bookId));
        if (!LoanRules.mayBorrowAnother(loans.countByMemberAndReturnedOnIsNull(member))) {
            throw new ConflictException("You already have " + LoanRules.MAX_LOANS + " books. Bring one back first");
        }
        book.takeCopy();
        Loan loan = loans.save(new Loan(book, member, LocalDate.now(clock)));
        log.info("Member {} borrowed book {}, loan {}", member.getId(), book.getId(), loan.getId());
        return LoanView.of(loan);
    }

    @Transactional(readOnly = true)
    public List<LoanView> openLoans(String username) {
        return loans.findByMemberUsernameAndReturnedOnIsNullOrderByDueOnAscIdAsc(username).stream().map(LoanView::of).toList();
    }

    @Transactional
    public LoanView takeBack(String username, long loanId) {
        Member member = members.findByUsername(username).orElseThrow(LoanService::unknownMember);
        Loan loan = loans.findAndLock(loanId)
            .filter(l -> l.belongsTo(member) || member.getRole() == Role.LIBRARIAN)
            .orElseThrow(() -> new NotFoundException("There is no loan with number " + loanId));
        loan.end(LocalDate.now(clock));
        books.findAndLock(loan.getBook().getId()).orElseThrow().returnCopy();
        log.info("Loan {} came back", loan.getId());
        return LoanView.of(loan);
    }

    private static NotFoundException unknownMember() {
        return new NotFoundException("Your account does not exist any more");
    }
}
`),
  javaFile(loansMain, 'LoanController', `import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/loans")
public class LoanController {

    public record NewLoan(@NotNull Long bookId) {}

    private final LoanService service;

    public LoanController(LoanService service) {
        this.service = service;
    }

    /** Who borrows comes from the token, never from the body. */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public LoanView lend(@Valid @RequestBody NewLoan loan, Authentication who) {
        return service.lend(who.getName(), loan.bookId());
    }

    @GetMapping
    public List<LoanView> mine(Authentication who) {
        return service.openLoans(who.getName());
    }

    @PostMapping("/{id}/return")
    public LoanView takeBack(@PathVariable long id, Authentication who) {
        return service.takeBack(who.getName(), id);
    }
}
`),
  javaFile(loansMain, 'ConflictException', `/** Becomes the answer 409: the request is fine, but it does not fit the state of the library. */
public class ConflictException extends RuntimeException {

    public ConflictException(String message) {
        super(message);
    }
}
`),
  javaFile(loansMain, 'ErrorAnswers', `import java.util.Map;
import java.util.TreeMap;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/** Turns the exceptions that we expect into clear answers. It comes before Spring's own class for this. */
@RestControllerAdvice
@Order(Ordered.HIGHEST_PRECEDENCE)
public class ErrorAnswers {

    @ExceptionHandler
    ProblemDetail notFound(NotFoundException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, e.getMessage());
    }

    @ExceptionHandler
    ProblemDetail conflict(ConflictException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, e.getMessage());
    }

    @ExceptionHandler
    ProblemDetail brokenRules(MethodArgumentNotValidException e) {
        Map<String, String> errors = new TreeMap<>();
        for (FieldError error : e.getBindingResult().getFieldErrors()) {
            errors.putIfAbsent(error.getField(), error.getDefaultMessage());
        }
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "Some values are not right.");
        problem.setProperty("errors", errors);
        return problem;
    }
}
`),
];

/* ---------------- the solution of part 3 ---------------- */

const inFile = (files: JavaFile[], type: string, ...changes: [string, string][]): JavaFile => {
  const file = files.findLast((f) => f.name.endsWith(`/${type}.java`))!;
  return { ...file, source: changes.reduce((s, [from, to]) => s.replace(from, () => to), file.source) };
};

const overduePart: JavaFile[] = [
  javaFile(loansMain, 'OverdueLoan', `import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

/** What a librarian needs to know about a late book. */
public record OverdueLoan(Long id, Long bookId, String title, String username, LocalDate dueOn, long daysLate) {

    static OverdueLoan of(Loan loan, LocalDate today) {
        return new OverdueLoan(loan.getId(), loan.getBook().getId(), loan.getBook().getTitle(),
            loan.getMember().getUsername(), loan.getDueOn(), ChronoUnit.DAYS.between(loan.getDueOn(), today));
    }
}
`),
  javaFile(loansMain, 'OverduePage', `import java.time.LocalDate;
import java.util.List;
import org.springframework.data.domain.Page;

public record OverduePage(List<OverdueLoan> loans, int page, int size, long totalLoans, int totalPages) {

    static OverduePage of(Page<Loan> found, LocalDate today) {
        return new OverduePage(found.getContent().stream().map(loan -> OverdueLoan.of(loan, today)).toList(),
            found.getNumber(), found.getSize(), found.getTotalElements(), found.getTotalPages());
    }
}
`),
  inFile(lendingPart, 'LoanRepository',
    ['import java.util.List;', 'import java.time.LocalDate;\nimport java.util.List;'],
    ['import org.springframework.data.jpa.repository.EntityGraph;', 'import org.springframework.data.domain.Page;\nimport org.springframework.data.domain.Pageable;\nimport org.springframework.data.jpa.repository.EntityGraph;'],
    ['    @Lock(', '    @EntityGraph(attributePaths = { "book", "member" })\n    Page<Loan> findByReturnedOnIsNullAndDueOnBefore(LocalDate day, Pageable wanted);\n\n    @Lock(']),
  inFile(lendingPart, 'LoanService',
    ['import org.springframework.stereotype.Service;', 'import org.springframework.data.domain.Sort;\nimport org.springframework.stereotype.Service;'],
    ['    private static NotFoundException', `    @Transactional(readOnly = true)
    public OverduePage overdue(int page, int size) {
        LocalDate today = LocalDate.now(clock);
        return OverduePage.of(loans.findByReturnedOnIsNullAndDueOnBefore(today, Pages.of(page, size, Sort.by("dueOn", "id"))), today);
    }

    private static NotFoundException`]),
  inFile(lendingPart, 'LoanController',
    ['import org.springframework.web.bind.annotation.ResponseStatus;', 'import org.springframework.web.bind.annotation.RequestParam;\nimport org.springframework.web.bind.annotation.ResponseStatus;'],
    ['    @PostMapping("/{id}/return")', `    /** Only for librarians: see SecurityConfig. */
    @GetMapping("/overdue")
    public OverduePage overdue(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return service.overdue(page, size);
    }

    @PostMapping("/{id}/return")`]),
  inFile(lendingPart, 'SecurityConfig',
    ['                .requestMatchers(HttpMethod.POST, "/members"', '                .requestMatchers(HttpMethod.GET, "/actuator/health/**").permitAll()\n                .requestMatchers(HttpMethod.POST, "/members"'],
    ['                .anyRequest()', '                .requestMatchers("/loans/overdue").hasRole("LIBRARIAN")\n                .anyRequest()']),
  javaFile(loansTest, 'LoanRulesTest', `import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalDate;
import org.junit.jupiter.api.Test;

class LoanRulesTest {

    @Test
    void aThirdBookIsFine() {
        assertTrue(LoanRules.mayBorrowAnother(2));
    }

    @Test
    void aFourthBookIsTooMuch() {
        assertFalse(LoanRules.mayBorrowAnother(3));
    }

    @Test
    void aLoanTakesThreeWeeks() {
        assertEquals(LocalDate.of(2027, 1, 10), LoanRules.dueOn(LocalDate.of(2026, 12, 20)));
    }
}
`),
  javaFile(loansTest, 'LendingTest', `import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors;
import org.springframework.test.context.ContextConfiguration;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

/** The rules for lending, through the front door, with a real PostgreSQL. */
@SpringBootTest(properties = {
    "library.token.key=b25seS1mb3ItdGVzdHMtMDEyMzQ1Njc4OWFiY2RlZmdoaWo=",
    "library.librarian.username=test-librarian",
    "library.librarian.password=only for tests",
})
@AutoConfigureMockMvc
@ContextConfiguration(initializers = CheckDatabase.class)
class LendingTest {

    @Autowired
    MockMvcTester app;

    @Autowired
    LoanRepository loans;

    @Autowired
    BookRepository books;

    @Autowired
    MemberRepository members;

    @Autowired
    PasswordEncoder encoder;

    @BeforeEach
    void people() {
        loans.deleteAll();
        for (String name : new String[] { "test-ada", "test-ben" }) {
            if (!members.existsByUsername(name)) members.save(new Member(name, name, encoder.encode("only for tests"), Role.MEMBER));
        }
    }

    private long book(int copies) {
        return books.save(new Book("Emma", "Jane Austen", 1815, copies)).getId();
    }

    private MvcTestResult lend(String username, long bookId) {
        return app.post().uri("/loans").with(SecurityMockMvcRequestPostProcessors.jwt().jwt(token -> token.subject(username)))
            .contentType(MediaType.APPLICATION_JSON).content("{\\"bookId\\": " + bookId + "}").exchange();
    }

    @Test
    void aLoanTakesOneCopy() {
        long book = book(2);
        assertThat(lend("test-ada", book)).hasStatus(201);
        assertThat(books.findById(book).orElseThrow().getAvailable()).isEqualTo(1);
    }

    @Test
    void theLastCopyGoesOnlyOnce() {
        long book = book(1);
        assertThat(lend("test-ada", book)).hasStatus(201);
        assertThat(lend("test-ben", book)).hasStatus(409);
    }

    @Test
    void theFourthLoanIsRefused() {
        for (int i = 0; i < 3; i++) assertThat(lend("test-ada", book(1))).hasStatus(201);
        assertThat(lend("test-ada", book(1))).hasStatus(409);
    }

    @Test
    void theLoanOfAnotherMemberStaysHidden() {
        assertThat(lend("test-ada", book(1))).hasStatus(201);
        long loan = loans.findByMemberUsernameAndReturnedOnIsNullOrderByDueOnAscIdAsc("test-ada").getFirst().getId();
        assertThat(app.post().uri("/loans/" + loan + "/return")
            .with(SecurityMockMvcRequestPostProcessors.jwt().jwt(token -> token.subject("test-ben")))).hasStatus(404);
    }
}
`),
];

/* ---------------- what the checks have in common ---------------- */

const checkClient = javaFile(loansTest, 'CheckClient', `import static org.assertj.core.api.Assertions.assertThat;

import com.jayway.jsonpath.JsonPath;
import com.jayway.jsonpath.PathNotFoundException;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.atomic.AtomicInteger;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

/** Sends the requests of the checks, and says in plain words what is wrong with an answer. */
class CheckClient {

    static final String KEY = "Y29kZS1vZHlzc2V5LWNoZWNrLWtleS0wMTIzNDU2Nzg5YWJjZGVm";
    static final String PASSWORD = "a long check password";
    private static final AtomicInteger NUMBERS = new AtomicInteger();

    /** One answer, together with the request, for the messages. */
    record Answer(String request, MvcTestResult result) {

        Answer is(int status) {
            Throwable problem = result.getUnresolvedException();
            if (problem != null) {
                while (problem.getCause() != null) problem = problem.getCause();
                throw new AssertionError(request + " should give " + status + ", but it gives 500. Nothing takes care of this exception: " + problem);
            }
            assertThat(result.getResponse().getStatus()).as("Status code of " + request + ". The answer was: " + text()).isEqualTo(status);
            return this;
        }

        /** An error answer in the shape of the contract. */
        Answer isProblem(int status) {
            is(status);
            Object detail = value("$.detail");
            assertThat(detail).as("detail in the answer of " + request + ". It should be a sentence").isInstanceOf(String.class).asString().isNotBlank();
            assertThat(this.<Object>value("$.status")).as("status in the answer of " + request).isEqualTo(status);
            return this;
        }

        Answer has(String path, Object expected) {
            assertThat(this.<Object>value(path)).as(nameOf(path) + " in the answer of " + request).isEqualTo(expected);
            return this;
        }

        <T> T value(String path) {
            try {
                return JsonPath.read(text(), path);
            } catch (PathNotFoundException e) {
                throw new AssertionError("The answer of " + request + " has no " + nameOf(path) + ": " + text());
            } catch (IllegalArgumentException | com.jayway.jsonpath.InvalidJsonException e) {
                throw new AssertionError("The answer of " + request + " is not the JSON from the contract: " + text());
            }
        }

        private static String nameOf(String path) {
            return path.equals("$") ? "The list" : path.substring(2);
        }

        long id() {
            Object id = value("$.id");
            assertThat(id).as("id in the answer of " + request).isInstanceOf(Number.class);
            return ((Number) id).longValue();
        }

        String text() {
            return new String(result.getResponse().getContentAsByteArray(), StandardCharsets.UTF_8);
        }
    }

    private final MockMvcTester app;

    CheckClient(MockMvcTester app) {
        this.app = app;
    }

    Answer get(String token, String address) {
        var request = app.get().uri(address);
        if (token != null) request = request.header("Authorization", "Bearer " + token);
        return new Answer("GET " + address, request.exchange());
    }

    Answer post(String token, String address, String json) {
        var request = app.post().uri(address).accept(MediaType.APPLICATION_JSON);
        if (json != null) request = request.contentType(MediaType.APPLICATION_JSON).content(json);
        if (token != null) request = request.header("Authorization", "Bearer " + token);
        String shown = json == null ? "" : " with " + json.replaceAll("(\\"password\\"\\\\s*:\\\\s*)\\"[^\\"]*\\"", "$1\\"...\\"");
        return new Answer("POST " + address + shown, request.exchange());
    }

    /** A word that no other check uses. */
    static String unique(String start) {
        return start + "-" + Long.toString(System.nanoTime(), 36) + NUMBERS.incrementAndGet();
    }

    Answer addBook(String token, String title, String author, int copies) {
        return post(token, "/books", """
            {"title": "%s", "author": "%s", "year": 1950, "copies": %d}""".formatted(title, author, copies));
    }

    Answer register(String username) {
        return post(null, "/members", """
            {"username": "%s", "name": "Check Person", "password": "%s"}""".formatted(username, PASSWORD));
    }

    Answer login(String username, String password) {
        return post(null, "/login", """
            {"username": "%s", "password": "%s"}""".formatted(username, password));
    }

    String token(String username) {
        String token = login(username, PASSWORD).is(200).value("$.token");
        assertThat(token).as("The token in the answer of POST /login").isNotBlank();
        return token;
    }

    /** Registers somebody new and logs in. */
    String newMember(String start) {
        String username = unique(start).toLowerCase();
        register(username).is(201);
        return token(username);
    }

    Answer lend(String token, long book) {
        return post(token, "/loans", "{\\"bookId\\": " + book + "}");
    }

    int available(long book) {
        return get(null, "/books/" + book).is(200).value("$.available");
    }
}
`);

/** A clock that only moves when a check says so. */
const checkClock = javaFile(loansTest, 'CheckClock', `import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;

class CheckClock extends Clock {

    static final Instant START = Instant.parse("2031-05-10T10:00:00Z");

    private volatile Instant now = START;

    void goTo(int daysAfterTheStart) {
        now = START.plus(Duration.ofDays(daysAfterTheStart));
    }

    @Override
    public Instant instant() {
        return now;
    }

    @Override
    public ZoneId getZone() {
        return ZoneId.of("Europe/Amsterdam");
    }

    @Override
    public Clock withZone(ZoneId zone) {
        return Clock.fixed(now, zone);
    }
}
`);

const checkClass = (type: string, body: string, clock = true) => javaFile(loansTest, type, `import static org.assertj.core.api.Assertions.assertThat;

import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Clock;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.context.ContextConfiguration;
import org.springframework.test.context.bean.override.convention.TestBean;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

@SpringBootTest(properties = {
    "library.token.key=" + CheckClient.KEY,
    "library.librarian.username=check-librarian",
    "library.librarian.password=" + CheckClient.PASSWORD,
})
@AutoConfigureMockMvc
@ContextConfiguration(initializers = CheckDatabase.class)
class ${type} {

    CheckClient client;

    @Autowired
    void app(MockMvcTester app) {
        client = new CheckClient(app);
    }
${clock ? `
    static final CheckClock TIME = new CheckClock();

    @TestBean
    Clock clock;

    static Clock clock() {
        return TIME;
    }

    @BeforeEach
    void backToTheStart() {
        TIME.goTo(0);
    }

    String librarian() {
        return client.token("check-librarian");
    }

    long newBook(int copies) {
        return client.addBook(librarian(), CheckClient.unique("Book"), "Check Author", copies).is(201).id();
    }
` : ''}${body}}
`);

const booksCheck = checkClass('BooksCheck', `
    @Test
    void addsBooks() {
        String title = CheckClient.unique("Emma");
        long id = client.addBook(null, title, "Jane Austen", 3).is(201)
            .has("$.title", title).has("$.author", "Jane Austen").has("$.year", 1950).has("$.copies", 3).has("$.available", 3).id();
        client.get(null, "/books/" + id).is(200)
            .has("$.title", title).has("$.author", "Jane Austen").has("$.year", 1950).has("$.copies", 3).has("$.available", 3);
    }

    @Test
    void refusesBrokenRules() {
        client.post(null, "/books", "{\\"title\\": \\" \\", \\"author\\": \\"Jane Austen\\", \\"year\\": 1815, \\"copies\\": 1}").isProblem(400).value("$.errors.title");
        client.post(null, "/books", "{\\"title\\": \\"Emma\\", \\"author\\": \\"" + "x".repeat(201) + "\\", \\"year\\": 1815, \\"copies\\": 1}").isProblem(400).value("$.errors.author");
        client.post(null, "/books", "{\\"title\\": \\"Emma\\", \\"author\\": \\"Jane Austen\\", \\"year\\": 99, \\"copies\\": 1}").isProblem(400).value("$.errors.year");
        CheckClient.Answer empty = client.post(null, "/books", "{\\"copies\\": 0}").isProblem(400);
        for (String name : List.of("title", "author", "copies")) empty.value("$.errors." + name);
        client.post(null, "/books", "{\\"title\\": ").isProblem(400);
    }

    @Test
    void knowsWhatIsMissing() {
        client.get(null, "/books/999999999").isProblem(404);
    }

    @Test
    void answersWithPages() {
        String word = CheckClient.unique("Page");
        for (String letter : List.of("D", "A", "E", "C", "B")) client.addBook(null, letter + " " + word, "Somebody", 1).is(201);
        CheckClient.Answer second = client.get(null, "/books?search=" + word + "&page=1&size=2").is(200)
            .has("$.page", 1).has("$.size", 2).has("$.totalBooks", 5).has("$.totalPages", 3);
        second.has("$.books[*].title", List.of("C " + word, "D " + word));
        client.get(null, "/books?search=" + word).is(200).has("$.page", 0).has("$.size", 20)
            .has("$.books[*].title", List.of("A " + word, "B " + word, "C " + word, "D " + word, "E " + word));
    }

    @Test
    void searchesTitleAndAuthor() {
        String word = CheckClient.unique("Find");
        client.addBook(null, "A " + word, "Somebody", 1).is(201);
        client.addBook(null, "B book", "Mrs " + word, 1).is(201);
        client.addBook(null, "C book", "Somebody", 1).is(201);
        client.get(null, "/books?search=" + word.substring(1).toUpperCase()).is(200)
            .has("$.books[*].title", List.of("A " + word, "B book"));
        client.get(null, "/books?search=" + CheckClient.unique("nothing")).is(200).has("$.totalBooks", 0).has("$.books", List.of());
    }

    @Test
    void keepsPagesWithinLimits() {
        client.get(null, "/books?size=1000").is(200).has("$.size", 50);
        client.get(null, "/books?size=0").is(200).has("$.size", 1);
        client.get(null, "/books?page=-3").is(200).has("$.page", 0);
    }

    @Test
    void usesFlyway() throws Exception {
        Path folder = Path.of("src/main/resources/db/migration");
        assertThat(Files.isDirectory(folder)).as("The folder src/main/resources/db/migration is there").isTrue();
        try (var files = Files.list(folder)) {
            assertThat(files.map(f -> f.getFileName().toString()).toList()).as("The files in src/main/resources/db/migration. One must have a name like V1__books.sql")
                .anyMatch(name -> name.matches("V[0-9][0-9._]*__.+\\\\.sql"));
        }
    }
`, false);

const lendingCheck = checkClass('LendingCheck', `
    @Test
    void registersMembers() {
        String username = CheckClient.unique("ada").toLowerCase();
        CheckClient.Answer answer = client.register(username).is(201).has("$.username", username).has("$.name", "Check Person");
        answer.id();
        assertThat(answer.text()).as("The answer of POST /members. It must not contain a password or a hash").doesNotContain(CheckClient.PASSWORD).doesNotContainIgnoringCase("password");
        client.register(username).isProblem(409);
        client.post(null, "/members", "{\\"username\\": \\"" + username + "x\\", \\"name\\": \\"Ada\\", \\"password\\": \\"short\\"}").isProblem(400).value("$.errors.password");
        client.post(null, "/members", "{\\"username\\": \\"" + username + "y\\", \\"name\\": \\"Ada\\", \\"password\\": \\"" + "\\u00e9".repeat(40) + "\\"}").isProblem(400);
        client.post(null, "/members", "{\\"username\\": \\"Ada Smith!\\", \\"name\\": \\"Ada\\", \\"password\\": \\"" + CheckClient.PASSWORD + "\\"}").isProblem(400).value("$.errors.username");
    }

    @Test
    void logsIn() {
        String username = CheckClient.unique("ben").toLowerCase();
        client.register(username).is(201);
        String token = client.token(username);
        client.get(token, "/loans").is(200).has("$", List.of());
        client.login(username, "a wrong password").is(401);
        client.login("nobody-" + username.substring(username.length() - 8), CheckClient.PASSWORD).is(401);
        client.get(null, "/loans").is(401);
        client.get(token.substring(0, token.length() - 6) + "abcdef", "/loans").is(401);
    }

    @Test
    void onlyLibrariansAddBooks() {
        client.addBook(null, "Emma", "Jane Austen", 1).is(401);
        client.addBook(client.newMember("carl"), "Emma", "Jane Austen", 1).is(403);
        String username = CheckClient.unique("sly").toLowerCase();
        client.post(null, "/members", "{\\"username\\": \\"" + username + "\\", \\"name\\": \\"Sly\\", \\"password\\": \\"" + CheckClient.PASSWORD + "\\", \\"role\\": \\"LIBRARIAN\\"}");
        CheckClient.Answer sly = client.login(username, CheckClient.PASSWORD);
        if (sly.result().getResponse().getStatus() == 200) client.addBook(sly.value("$.token"), "Emma", "Jane Austen", 1).is(403);
        long id = client.addBook(librarian(), "Emma", "Jane Austen", 1).is(201).id();
        client.get(null, "/books/" + id).is(200);
        client.get(null, "/books").is(200);
    }

    @Test
    void lendsBooks() {
        long book = newBook(2);
        String ada = client.newMember("ada");
        long loan = client.lend(ada, book).is(201).has("$.bookId", (int) book)
            .has("$.borrowedOn", "2031-05-10").has("$.dueOn", "2031-05-31").has("$.returnedOn", null).id();
        assertThat(client.available(book)).as("available of a book with 2 copies, after one loan").isEqualTo(1);
        client.get(ada, "/loans").is(200).has("$[*].id", List.of((int) loan)).has("$[0].dueOn", "2031-05-31");
        client.get(client.newMember("ben"), "/loans").is(200).has("$", List.of());
        client.lend(null, book).is(401);
        client.lend(ada, 999999999).isProblem(404);
        client.post(ada, "/loans", "{}").isProblem(400);
    }

    @Test
    void refusesWhenNoCopyIsLeft() {
        long book = newBook(1);
        client.lend(client.newMember("ada"), book).is(201);
        client.lend(client.newMember("ben"), book).isProblem(409);
        assertThat(client.available(book)).as("available of a book with 1 copy, after one loan and one refusal").isZero();
    }

    @Test
    void refusesTheFourthLoan() {
        String ada = client.newMember("ada");
        long first = client.lend(ada, newBook(1)).is(201).id();
        client.lend(ada, newBook(1)).is(201);
        client.lend(ada, newBook(1)).is(201);
        long wanted = newBook(1);
        client.lend(ada, wanted).isProblem(409);
        assertThat(client.available(wanted)).as("available of the book that was refused").isEqualTo(1);
        client.post(ada, "/loans/" + first + "/return", null).is(200);
        client.lend(ada, wanted).is(201);
    }

    @Test
    void takesBooksBack() {
        long book = newBook(1);
        String ada = client.newMember("ada");
        long loan = client.lend(ada, book).is(201).id();
        TIME.goTo(3);
        client.post(ada, "/loans/" + loan + "/return", null).is(200).has("$.id", (int) loan).has("$.returnedOn", "2031-05-13");
        assertThat(client.available(book)).as("available after the book came back").isEqualTo(1);
        client.get(ada, "/loans").is(200).has("$", List.of());
        client.post(ada, "/loans/" + loan + "/return", null).isProblem(409);
        assertThat(client.available(book)).as("available after the same loan was returned twice").isEqualTo(1);
    }

    @Test
    void protectsTheLoansOfOthers() {
        String ada = client.newMember("ada");
        long loan = client.lend(ada, newBook(1)).is(201).id();
        String address = "/loans/" + loan + "/return";
        client.post(client.newMember("ben"), address, null).isProblem(404);
        client.post(null, address, null).is(401);
        client.get(ada, "/loans").is(200).has("$[*].id", List.of((int) loan));
        client.post(librarian(), address, null).is(200);
        client.post(ada, "/loans/999999999/return", null).isProblem(404);
    }

    @Test
    void theLastCopyGoesOnlyOnce() throws Exception {
        long book = newBook(1);
        List<String> tokens = new ArrayList<>();
        for (int i = 0; i < 8; i++) tokens.add(client.newMember("quick"));
        CountDownLatch start = new CountDownLatch(1);
        List<Integer> codes = new ArrayList<>();
        try (var people = Executors.newFixedThreadPool(tokens.size())) {
            List<Future<Integer>> answers = new ArrayList<>();
            for (String token : tokens) {
                Callable<Integer> ask = () -> {
                    start.await();
                    var result = client.lend(token, book).result();
                    return result.getUnresolvedException() != null ? 500 : result.getResponse().getStatus();
                };
                answers.add(people.submit(ask));
            }
            start.countDown();
            for (Future<Integer> answer : answers) codes.add(answer.get());
        }
        assertThat(codes).as("Eight members asked for the last copy at the same moment. One should get 201, and the others 409")
            .containsExactlyInAnyOrder(201, 409, 409, 409, 409, 409, 409, 409);
        assertThat(client.available(book)).as("available after eight members asked for the last copy").isZero();
    }
`);

const overdueCheck = checkClass('OverdueCheck', `
    /** Goes through all pages, and gives back the ids in the order of the pages. */
    List<Integer> allOverdue(String token, int size) {
        List<Integer> ids = new ArrayList<>();
        int page = 0;
        int pages;
        do {
            CheckClient.Answer answer = client.get(token, "/loans/overdue?page=" + page + "&size=" + size).is(200).has("$.page", page).has("$.size", size);
            ids.addAll(answer.<List<Integer>>value("$.loans[*].id"));
            pages = answer.value("$.totalPages");
        } while (++page < pages && page < 500);
        return ids;
    }

    @Test
    void listsLateLoans() {
        String username = CheckClient.unique("ada").toLowerCase();
        client.register(username).is(201);
        String ada = client.token(username);
        long book = newBook(1);
        int loan = (int) client.lend(ada, book).is(201).id();
        TIME.goTo(21);
        assertThat(allOverdue(librarian(), 50)).as("The late loans on the due date itself. The book is not late yet").doesNotContain(loan);
        TIME.goTo(25);
        String token = librarian();
        assertThat(allOverdue(token, 50)).as("The late loans, 4 days after the due date").contains(loan);
        int page = 0;
        CheckClient.Answer answer;
        do {
            answer = client.get(token, "/loans/overdue?size=50&page=" + page++).is(200);
        } while (!answer.<List<Integer>>value("$.loans[*].id").contains(loan));
        String mine = "$.loans[?(@.id == " + loan + ")].";
        answer.has(mine + "bookId", List.of((int) book)).has(mine + "username", List.of(username)).has(mine + "dueOn", List.of("2031-05-31")).has(mine + "daysLate", List.of(4));
        client.post(ada, "/loans/" + loan + "/return", null).is(200);
        assertThat(allOverdue(token, 50)).as("The late loans, after the book came back").doesNotContain(loan);
    }

    @Test
    void oldestFirstInPages() {
        String ada = client.newMember("ada");
        int[] ids = new int[3];
        for (int i : new int[] { 2, 0, 1 }) {
            TIME.goTo(i);
            ids[i] = (int) client.lend(ada, newBook(1)).is(201).id();
        }
        TIME.goTo(40);
        String token = librarian();
        for (int size : new int[] { 50, 2 }) {
            List<Integer> all = allOverdue(token, size);
            assertThat(all).as("All late loans, over the pages of size " + size + ". No loan may come twice").doesNotHaveDuplicates();
            assertThat(all).as("Three late loans, the oldest due date first").containsSubsequence(ids[0], ids[1], ids[2]);
            client.get(token, "/loans/overdue?size=" + size).is(200).has("$.totalLoans", all.size());
        }
        client.get(token, "/loans/overdue?size=1000").is(200).has("$.size", 50);
    }

    @Test
    void onlyForLibrarians() {
        client.get(null, "/loans/overdue").is(401);
        client.get(client.newMember("ben"), "/loans/overdue").is(403);
        client.get(librarian(), "/loans/overdue").is(200).has("$.page", 0).has("$.size", 20);
    }

    @Test
    void showsOnlyItsHealth() {
        client.get(null, "/actuator/health").is(200).has("$.status", "UP");
        for (String name : List.of("env", "beans", "loggers", "heapdump")) {
            assertThat(client.get(null, "/actuator/" + name).result().getResponse().getStatus())
                .as("Status code of GET /actuator/" + name + ", which nobody outside may see").isIn(401, 403, 404);
        }
    }

    @Test
    void theRestStillWorks() {
        long book = newBook(1);
        String ada = client.newMember("ada");
        client.lend(ada, book).is(201).has("$.dueOn", "2031-05-31");
        client.lend(client.newMember("ben"), book).isProblem(409);
        client.get(null, "/books?size=1").is(200);
    }
`);

const loansApi: Lesson = {
  estimatedMinutes: 140,
  objectives: [
    { id: 'o1', text: 'Read a contract and turn it into a list of small steps.' },
    { id: 'o2', text: 'Build one feature at a time, from the database to the test.' },
    { id: 'o3', text: 'Protect data with login, roles and ownership.' },
    { id: 'o4', text: 'Keep the rules of the library, also when many people are quick.' },
    { id: 'o5', text: 'Prove with your own tests that the backend does what it promises.' },
  ],
  newTerms: [
    { term: 'contract', plain: 'A text that says exactly which requests a backend answers, and what the answers look like.' },
    { term: 'slice', plain: 'One small feature that goes through all layers: table, repository, service, controller and test.' },
    { term: 'Git', plain: 'The tool most teams use to keep the history of their code. A commit is one saved step.', concept: 'git' },
    { term: 'definition of done', plain: 'A short list that says when a piece of work is really finished.' },
    { term: 'problem detail', plain: 'The standard shape for an error in JSON, with a status and a sentence called detail. You know it from the lesson about errors.', concept: 'problem-details' },
    { term: 'index', plain: 'An extra list that the database keeps, so that it finds rows quickly. SQL makes one with create index.', concept: 'db-index' },
    { term: 'CommandLineRunner', plain: 'An interface of Spring Boot. Its method run is called once, when the app has started.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'From cooking lessons to your own restaurant',
      intro: 'You have learned to chop, to fry and to bake. Each lesson had a recipe. Tonight there are guests, and there is only a menu on the wall.',
      pairs: [
        { icon: '📜', everyday: 'The menu: what the guests can order', idea: 'The [[contract]]: every address, with its exact JSON' },
        { icon: '🍽️', everyday: 'One complete dish, then the next', idea: 'One [[slice]]: from the table in the database to the test' },
        { icon: '👅', everyday: 'Tasting before a plate leaves the kitchen', idea: 'A test, and one request by hand' },
        { icon: '📸', everyday: 'A photo of every dish that worked', idea: 'A commit in [[Git]]: you can always go back to it' },
      ],
      limits: 'Guests get impatient. Your contract does not. Take a break whenever you like, and take days if you need them.',
    },
    {
      kind: 'text',
      heading: 'You can do this',
      body: 'This is the last lesson of the module, and it is different. It does not tell you what to type. It gives you requirements, as in a real job. Requirements are a list of what the app must do.\n\nYou have seen nearly every part before: entities, pages, transactions, Flyway, login, tokens and tests. The few small tools that are new come further down. The big step is that all of it comes together, and that you decide.\n\nA short warm-up with the rules comes first. Then the real work has three parts, and each has its own check. In part 2 and 3 you go on with your own project. You can also start each part fresh, with our solution of the part before.\n\nLooking things up in earlier lessons is not cheating. Every developer does it, every day.',
    },
    {
      kind: 'text',
      heading: 'First read, then type',
      body: 'The project has a file `src/test/resources/contract.txt`. Read all of it once, before you write any code. It takes ten minutes and saves you hours.\n\nWhile you read, make three lists on paper:\n\n- **Things**: book, member, loan. These become tables and entities.\n- **Rules**: at most 3 loans, only librarians add books. These belong in services and in the security settings.\n- **Answers**: which status code comes when. These become your tests.',
    },
    {
      kind: 'code',
      heading: 'How to read one piece of the contract',
      language: 'http',
      code: `POST /loans HTTP/1.1
Authorization: Bearer eyJhbGci...
Content-Type: application/json

{"bookId": 1}

HTTP/1.1 201 Created
Content-Type: application/json

{"id": 9, "bookId": 1, "title": "Emma", "borrowedOn": "2027-03-01", "dueOn": "2027-03-22", "returnedOn": null}`,
      caption: 'Notice what is missing: the request does not say who borrows. That comes from the token. If the body could name a member, anybody could borrow in the name of somebody else.',
    },
    {
      kind: 'text',
      heading: 'Cut the work into slices',
      body: 'Beginners often build all tables first, then all repositories, then all services. After three days nothing runs, and every mistake is still hidden.\n\nCut the other way. Take one address, and build it from the bottom to the top. After an hour, one thing really works. Then take the next.',
    },
    {
      kind: 'pipeline',
      heading: 'A good order for this project',
      intro: 'Each slice stands on the one before. After every step, the app starts and does something new.',
      stages: [
        { name: 'One book', detail: 'Table, entity, repository, service and controller for one book. You can add it and read it again.', view: 'POST /books        201\nGET  /books/1      200' },
        { name: 'What goes wrong', detail: 'The class with the error answers. Every later slice uses it.', view: 'GET  /books/999    404 + detail\nPOST /books {}     400 + errors' },
        { name: 'Pages and search', detail: 'The list, with limits for the size. Part 1 is done.', view: 'GET  /books?search=emma&page=0' },
        { name: 'Members and login', detail: 'A new account, a token, and the first librarian. Then close the doors.', view: 'POST /members      201\nPOST /login        200 + token\nPOST /books        401, 403 or 201' },
        { name: 'Lend a book', detail: 'The heart of the project: the limit, the copies and the lock, all in one transaction.', view: 'POST /loans        201 or 409' },
        { name: 'Bring it back', detail: 'Only your own loan, unless you are a librarian. Part 2 is done.', view: 'POST /loans/9/return   200, 404 or 409' },
        { name: 'For the librarian', detail: 'The late loans, in pages. Health for the server. Then your own tests.', view: 'GET  /loans/overdue\nGET  /actuator/health' },
      ],
    },
    {
      kind: 'text',
      heading: 'One slice, step by step',
      body: 'Use the same rhythm for each slice:\n\n- write the next SQL file for Flyway, if a table is needed;\n- write the entity and the repository, and start the app. Now you know that they fit the table;\n- write the service with the rules;\n- write the controller, with records for what goes in and out;\n- try it by hand, once with good values and once with bad ones;\n- write a test, and save your work with a commit.\n\nIf something breaks, you only have to look at the last small step.',
    },
    {
      kind: 'sequence',
      heading: 'The most important slice: lend a book',
      intro: 'Follow one request through your classes. Find out where each rule lives.',
      lanes: [
        { id: 'ada', label: 'Ada', icon: '👩', sub: 'with her token' },
        { id: 'door', label: 'Security', icon: '🚪', sub: 'the filter chain' },
        { id: 'controller', label: 'Controller', icon: '🙋', sub: 'speaks HTTP' },
        { id: 'service', label: 'Service', icon: '🧠', sub: 'knows the rules' },
        { id: 'db', label: 'PostgreSQL', icon: '🗄️', sub: 'keeps the data' },
      ],
      steps: [
        { from: 'ada', to: 'door', label: 'POST /loans', note: 'Ada wants book 1. Her token travels in the header.' },
        { from: 'door', to: 'controller', label: 'this is ada', note: 'The token is good. Without one, the answer would be 401, and your code would never run.' },
        { from: 'controller', to: 'service', label: 'lend(ada, 1)', note: 'The controller checks that bookId is there. The name comes from the token.' },
        { from: 'service', to: 'db', label: 'lock ada, lock book 1', note: 'The transaction begins. Others who want this book now wait.' },
        { from: 'service', label: 'limit? copies?', note: 'The rules are checked after the lock. Now nobody can change the numbers behind your back.' },
        { from: 'service', to: 'db', label: 'copy -1, new loan', note: 'Both changes are in the same transaction. Either both are saved, or none.' },
        { from: 'service', to: 'controller', label: 'LoanView', note: 'The transaction ends, and the lock is gone.' },
        { from: 'controller', to: 'ada', label: '201 Created', note: 'Ada gets the loan with its due date.', tone: 'good' },
      ],
    },
    {
      kind: 'trace',
      heading: 'The rules, without Spring',
      intro: 'Before you write the service, make sure that the rules themselves are clear. Two members want the last copy of a book.',
      language: 'java',
      code: `Shelf emma = new Shelf(1);
System.out.println(lend(emma, 0));
System.out.println(lend(emma, 0));
System.out.println(lend(new Shelf(5), 3));

static int lend(Shelf shelf, int openLoans) {
    if (openLoans >= 3) return 409;
    if (shelf.available == 0) return 409;
    shelf.available--;
    return 201;
}

class Shelf {
    int available;

    Shelf(int available) {
        this.available = available;
    }
}`,
      steps: [
        { line: 1, say: 'There is one copy of Emma.', vars: { 'emma.available': '1' } },
        { line: 9, say: 'Ada has no open loans, and a copy is there. She takes it.', vars: { openLoans: '0', 'shelf.available': '0' } },
        { line: 2, say: 'Ada gets 201.', vars: { 'emma.available': '0' }, out: '201' },
        { line: 8, say: 'Ben has no loans either. But no copy is left, so the method stops here.', vars: { openLoans: '0', 'shelf.available': '0' } },
        { line: 3, say: 'Ben gets 409. The number of copies did not go below zero.', vars: { 'emma.available': '0' }, out: '409' },
        { line: 7, say: 'Carla has 3 open loans. That is the limit, whatever is on the shelf.', vars: { openLoans: '3', 'shelf.available': '5' } },
        { line: 4, say: 'Carla gets 409 too. No copy was taken for her.', vars: { 'emma.available': '0' }, out: '409' },
      ],
    },
    {
      kind: 'text',
      heading: 'Three places where people get stuck',
      body: '**Who is the first librarian?** Only a librarian may add books, and nobody can register as one. So the app makes the first one itself, when it starts. The class below shows how. Its password comes from the settings.\n\n**What is today?** Do not write `LocalDate.now()`. The starter has a `Clock` bean. With `LocalDate.now(clock)`, a test can jump three weeks ahead and look for late books.\n\n**The last copy.** Two requests can both read "1 available". Lock the row of the book before you look at the number, as in the lesson about transactions.',
    },
    {
      kind: 'code',
      heading: 'Something that runs once, at the start',
      language: 'java',
      code: `@Component
public class StartMessage implements CommandLineRunner {

    private final String username;

    public StartMessage(@Value("\${library.librarian.username}") String username) {
        this.username = username;
    }

    @Override
    public void run(String... args) {
        System.out.println("The librarian is called " + username);
        // for the project: is the account there? If not, save it
    }
}`,
      caption: 'Spring Boot calls run after the app has started. It happens at every start, so first look whether the work is already done. String... args means: any number of texts. You do not need them here.',
    },
    {
      kind: 'code',
      heading: 'Today, and the days in between',
      language: 'java',
      code: `import java.time.temporal.ChronoUnit;

@Component
public class DayCounter {

    private final Clock clock;

    public DayCounter(Clock clock) {
        this.clock = clock;
    }

    public long daysSince(LocalDate day) {
        LocalDate today = LocalDate.now(clock);        // the clock says what "today" is
        return ChronoUnit.DAYS.between(day, today);    // from the first day to the second
    }
}`,
      caption: 'From 22 March to 26 March, the answer is 4. You need this in part 3, for loans that are late.',
    },
    {
      kind: 'text',
      heading: 'Let the database say no',
      body: 'A username may exist only once. You can first ask "is it taken?" and then save. But two people can ask in the same moment, and both hear "no".\n\nSo give the column `unique` in your SQL file, and let the database judge. When the name is taken, saving fails with a `DataIntegrityViolationException`. Catch it, and answer 409.\n\nOne detail matters here. With `save`, Hibernate may send the SQL later, when you have already left your `try`. The method `saveAndFlush` sends it at once. So the exception comes where you can catch it.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Keep secrets out of the history',
      body: 'Your key and the password of the librarian are in `local.properties`. Before your first commit, open the file `.gitignore` in the project. It must name `local.properties` and the folder `data`. A project that the app made for you has both lines already.\n\nGit keeps everything forever. If a key was in one commit, deleting the file later does not help. You then need a new key.',
    },
    {
      kind: 'code',
      heading: 'Save every slice',
      language: 'shell',
      code: `git init                                 # once, in the folder of the project
git add .                                # choose all changes
git commit -m "Add and show one book"    # save them as one step`,
      caption: 'Never used Git? The Tools module has lessons about it. Until then, a copy of the folder after each slice helps too.',
    },
    {
      kind: 'text',
      heading: 'When is a slice done?',
      body: 'Teams write a [[definition of done]], so that "finished" means the same for everyone. Take this one:\n\n- it does what the contract says, with the exact names;\n- wrong input gets the right status code and a helpful sentence;\n- somebody without a token, and somebody with the wrong token, are refused;\n- a test proves it;\n- no password and no personal data in the log;\n- the app starts with an empty database;\n- you read your own code once more, and gave unclear things a better name.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Stuck for half an hour?',
      body: '- Read the first line of the error, and then the last "Caused by". The real reason is often there.\n- Make the problem smaller. Does the app start? Does the repository work alone?\n- A 401, although your token is good? Look at the output of the app. There may be an exception in your own code. Spring then goes to its error page, and your security rules can close that page too.\n- Go back to the last commit that worked, and take a smaller step.\n- Explain the problem aloud, to a friend or to a rubber duck. Many bugs are found in the middle of the sentence.',
    },
    {
      kind: 'summary',
      points: [
        'Read the whole contract first. Write down things, rules and answers.',
        'Build in slices: one address, from the table to the test, and then the next.',
        'Who is asking comes from the token, never from the body of the request.',
        'Lock first, then check the rules, then change the data, all in one transaction.',
        'A slice is done when it is tested, also with bad input and wrong people.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Starting with everything at once.', why: 'With twenty new classes and no running app, you cannot tell which one is wrong.', fix: 'Finish one slice, try it, save it. Only then start the next one.' },
    { mistake: 'Checking the copies before the row is locked.', why: 'Between your look and your change, somebody else can take the last copy.', fix: 'Load the book with the lock first, and check the number on that object.' },
    { mistake: 'Giving entities back as JSON.', why: 'Sooner or later a password hash goes out with them, or Hibernate loads half of the database.', fix: 'Answer with small records such as `BookView`, exactly as in the contract.' },
  ],
  realWorld: [
    'In companies, frontend and backend teams agree on a contract first. Then both can work at the same time.',
    'Many employers give applicants a small task like this one. Clean slices, clear errors and good tests count for more than many features.',
    'Put this project on your profile, with a short text about how to start it. It shows more than any diploma.',
  ],
  activities: [
    {
      kind: 'order',
      id: 'plan-the-slice',
      title: 'Plan One Slice',
      brief: 'You build "lend a book". Put the steps in an order in which you can try something as early as possible.',
      difficulty: 2,
      xp: 60,
      hints: ['Work from the bottom to the top: the data first.', 'Save your work when the test is green.'],
      items: [
        { id: 'read', label: 'Read what the contract says about POST /loans' },
        { id: 'sql', label: 'Write the SQL file with the table loans' },
        { id: 'entity', label: 'Write the entity and the repository, and start the app' },
        { id: 'service', label: 'Write the service with the rules' },
        { id: 'controller', label: 'Write the controller' },
        { id: 'hand', label: 'Send a request by hand' },
        { id: 'commit', label: 'Commit' },
      ],
      orderingRules: [
        { before: 'read', after: 'sql', reason: 'The contract tells you which columns the table needs.' },
        { before: 'sql', after: 'entity', reason: 'When the app starts, Hibernate compares the entity with the table. So the table must be there.' },
        { before: 'entity', after: 'service', reason: 'The service needs the repository to load and save.' },
        { before: 'service', after: 'controller', reason: 'The controller calls the service.' },
        { before: 'controller', after: 'hand', reason: 'Without a controller, no address answers your request.' },
        { before: 'hand', after: 'commit', reason: 'Save a step that works. Then you can always come back to it.' },
      ],
    },
    {
      kind: 'java',
      id: 'toy-library',
      title: 'Warm-Up: The Toy Library',
      brief: 'A small library lends toys. Write its rules in plain Java, without Spring and without a database. Each method gives back the status code that a backend would send. Your big project has the same kind of rules.',
      difficulty: 2,
      xp: 50,
      hints: [
        'Each rule is one line, such as `if (toy == null) return 404;`. After `return`, the rest of the method is skipped.',
        'In `lend`, the limit is `openLoans >= 2`. No toy on the shelf is `toy.available == 0`. Both give 409.',
        'Only when every rule is fine, change something: `toy.available--;`. Then `return 201;`.',
        'In `giveBack`, check in this order: `loan == null || !loan.member.equals(who)` gives 404, and `loan.returned` gives 409.',
        'At the end of `giveBack`: `loan.returned = true;`, then `loan.toy.available++;`, then `return 200;`.',
      ],
      starter: [
        {
          name: 'ToyLibrary.java',
          source: `class ToyLibrary {

    /** Somebody with this many open loans wants a toy. toy is null when it does not exist. */
    static int lend(Toy toy, int openLoans) {
        // 1. There is no such toy: 404.

        // 2. The member already has 2 open loans: 409.

        // 3. No toy is left on the shelf: 409.

        // 4. All is fine: one toy less on the shelf, and 201.
        return 0;
    }

    /** who wants to end this loan. loan is null when it does not exist. */
    static int giveBack(ToyLoan loan, String who) {
        // 5. There is no such loan, or it belongs to somebody else: 404.

        // 6. It was returned before: 409.

        // 7. All is fine: the loan is returned, one toy more on the shelf, and 200.
        return 0;
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'ToyLibrary.java',
          source: `class ToyLibrary {

    /** Somebody with this many open loans wants a toy. toy is null when it does not exist. */
    static int lend(Toy toy, int openLoans) {
        // 1. There is no such toy: 404.
        if (toy == null) return 404;

        // 2. The member already has 2 open loans: 409.
        if (openLoans >= 2) return 409;

        // 3. No toy is left on the shelf: 409.
        if (toy.available == 0) return 409;

        // 4. All is fine: one toy less on the shelf, and 201.
        toy.available--;
        return 201;
    }

    /** who wants to end this loan. loan is null when it does not exist. */
    static int giveBack(ToyLoan loan, String who) {
        // 5. There is no such loan, or it belongs to somebody else: 404.
        if (loan == null || !loan.member.equals(who)) return 404;

        // 6. It was returned before: 409.
        if (loan.returned) return 409;

        // 7. All is fine: the loan is returned, one toy more on the shelf, and 200.
        loan.returned = true;
        loan.toy.available++;
        return 200;
    }
}
`,
        },
      ],
      support: [
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        Toy kite = new Toy("kite", 1);
        System.out.println("Ada wants the kite: " + ToyLibrary.lend(kite, 0));
        System.out.println("Ben wants it too:   " + ToyLibrary.lend(kite, 0));

        ToyLoan loan = new ToyLoan(kite, "ada");
        System.out.println("Ben returns it:     " + ToyLibrary.giveBack(loan, "ben"));
        System.out.println("Ada returns it:     " + ToyLibrary.giveBack(loan, "ada"));
        System.out.println("Kites on the shelf: " + kite.available);
    }
}
`,
        },
        {
          name: 'Toy.java',
          source: `class Toy {
    final String name;
    int available;   // how many are on the shelf

    Toy(String name, int available) {
        this.name = name;
        this.available = available;
    }
}
`,
        },
        {
          name: 'ToyLoan.java',
          source: `class ToyLoan {
    final Toy toy;
    final String member;   // who has the toy
    boolean returned;

    ToyLoan(Toy toy, String member) {
        this.toy = toy;
        this.member = member;
    }
}
`,
        },
      ],
      tests: [
        { id: 't1', description: 'A toy on the shelf can be borrowed, and the shelf has one less', assert: '{ Toy kite = new Toy("kite", 3); int code = ToyLibrary.lend(kite, 1); return Check.same("201, and 2 kites are left", code + ", and " + kite.available + " kites are left"); }' },
        { id: 't2', description: 'A toy that does not exist gives 404', assert: 'Check.same(404, ToyLibrary.lend(null, 0))' },
        { id: 't3', description: 'A third toy is refused, and the shelf does not change', assert: '{ Toy kite = new Toy("kite", 3); int code = ToyLibrary.lend(kite, 2); return Check.same("409, and 3 kites are left", code + ", and " + kite.available + " kites are left"); }' },
        { id: 't4', description: 'An empty shelf gives 409, and never goes below zero', assert: '{ Toy kite = new Toy("kite", 0); int code = ToyLibrary.lend(kite, 0); return Check.same("409, and 0 kites are left", code + ", and " + kite.available + " kites are left"); }' },
        { id: 't5', description: 'The right member can bring a toy back', assert: '{ Toy kite = new Toy("kite", 0); ToyLoan loan = new ToyLoan(kite, "ada"); int code = ToyLibrary.giveBack(loan, "ada"); return Check.same("200, returned is true, and 1 kite is on the shelf", code + ", returned is " + loan.returned + ", and " + kite.available + " kite is on the shelf"); }' },
        { id: 't6', description: 'The loan of somebody else, or no loan at all, gives 404', assert: '{ ToyLoan loan = new ToyLoan(new Toy("kite", 0), "ada"); return Check.same("404 for ben, 404 without a loan", ToyLibrary.giveBack(loan, "ben") + " for ben, " + ToyLibrary.giveBack(null, "ben") + " without a loan"); }' },
        { id: 't7', description: 'The same toy cannot come back twice', assert: '{ Toy kite = new Toy("kite", 0); ToyLoan loan = new ToyLoan(kite, "ada"); ToyLibrary.giveBack(loan, "ada"); int code = ToyLibrary.giveBack(loan, "ada"); return Check.same("409, and 1 kite is on the shelf", code + ", and " + kite.available + " kite is on the shelf"); }' },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'project',
      id: 'loans-books',
      title: 'Part 1: Books and Errors',
      brief: 'Build the first part of the loans API: add books, find them again, and give clear answers when something is wrong.',
      difficulty: 4,
      xp: 200,
      folder: 'spring-loans-books',
      hints: [
        'Start with the smallest slice: V1__books.sql, `Book`, `BookRepository`, and `POST /books`. A new book has as many `available` copies as `copies`.',
        'In the record for the request, use `Integer` for year and copies, with `@NotNull`. An `int` would silently become 0.',
        'For the search, Spring Data can write the query: `findByTitleContainingIgnoreCaseOrAuthorContainingIgnoreCase(String title, String author, Pageable wanted)`. An empty text finds everything.',
        '`Math.clamp(size, 1, 50)` and `Math.max(page, 0)` keep the wishes within limits.',
        'If `errors` is missing in the answer 400, Spring\'s own class was faster. Put `@Order(Ordered.HIGHEST_PRECEDENCE)` on yours.',
      ],
      steps: [
        'Read `src/test/resources/contract.txt` completely. Then look at the files that are already there: settings, `LoanRules`, `ClockConfig` and `SecurityConfig`.',
        'Run `LocalDatabase` and leave it running. Open `.gitignore`, and look for the lines `local.properties` and `/data/`. They keep your secrets and your data out of Git.',
        'Build PART 1 of the contract, slice by slice. The section ERRORS belongs to it. All your classes go into `com.example.library`, or into packages inside it.',
        'All doors are still open in this part. Leave `SecurityConfig` as it is.',
        'Try each slice by hand. Run the app and then `TryIt` in src/test/java, and add requests of your own to it.',
        'Commit after every slice. Then check your project here.',
      ],
      starter: loansBase,
      checks: [checkDatabase('library'), checkClient, booksCheck],
      tests: [
        { id: 'addsBooks', description: '`POST /books` saves a book, and `GET /books/{id}` shows it' },
        { id: 'refusesBrokenRules', description: 'Broken rules get 400, and `errors` names each wrong value' },
        { id: 'knowsWhatIsMissing', description: 'An unknown book gets 404 with a helpful sentence' },
        { id: 'answersWithPages', description: 'The list comes in pages, in the order of the titles' },
        { id: 'searchesTitleAndAuthor', description: 'The search looks in title and author, and ignores capital letters' },
        { id: 'keepsPagesWithinLimits', description: 'A size of 1000 becomes 50, and a page of -3 becomes 0' },
        { id: 'usesFlyway', description: 'The tables come from numbered SQL files' },
      ],
      solution: booksPart,
      solutionAfterAttempts: 5,
    },
    {
      kind: 'project',
      id: 'loans-lending',
      title: 'Part 2: Login and Loans',
      brief: 'Now the library opens: members register and log in, borrow books and bring them back. The rules hold, whoever asks.',
      difficulty: 5,
      xp: 320,
      folder: 'spring-loans-lending',
      hints: [
        'The lesson about tokens has nearly everything for the login: `TokenConfig`, `Tokens`, `LoginController` and `SecurityConfig`. Read them again, and then write your own.',
        'First make the login work with a test address. Only then close the doors, one rule at a time.',
        'Let the database decide whether a username is taken. Save with `saveAndFlush`, and turn `DataIntegrityViolationException` into 409.',
        'For the last copy: a repository method with `@Lock(LockModeType.PESSIMISTIC_WRITE)` and a `@Query`, called inside a `@Transactional` method. Check `available` after that line.',
        'Lock in the same order everywhere, for example first the member and then the book. Otherwise two requests can wait for each other forever.',
        'If a loan belongs to somebody else, throw the same exception as for a loan that does not exist. So the answer is 404 both times.',
      ],
      steps: [
        'Go on with your own project from part 1: choose its folder below. Or create a new one, which has our solution of part 1 in it.',
        'Run `MakeSecrets` in src/test/java. Put the three lines that it prints into a new file `local.properties`, next to pom.xml. Make sure that this name is in `.gitignore`.',
        'Build PART 2 of the contract, slice by slice: members, login, the first librarian, lending, your own loans, returning.',
        'Never change V1__books.sql any more. New tables go into a new file, V2.',
        'From now on `POST /books` needs the token of a librarian. The old `TryIt` gets 401 there. That is right.',
        'Try it by hand with two members and one copy: the second one must get 409. Then check your project here.',
      ],
      starter: merged(loansBase, booksPart),
      checks: [checkDatabase('library'), checkClient, checkClock, lendingCheck],
      tests: [
        { id: 'registersMembers', description: 'People can register, and a username can be used only once' },
        { id: 'logsIn', description: '`POST /login` gives a token, and a wrong password or a changed token gets 401' },
        { id: 'onlyLibrariansAddBooks', description: 'Only a librarian can add books, and nobody can make himself one' },
        { id: 'lendsBooks', description: 'A loan has the right dates, takes a copy, and is in the list of its member' },
        { id: 'refusesWhenNoCopyIsLeft', description: 'Without a free copy, the answer is 409' },
        { id: 'refusesTheFourthLoan', description: 'A member with 3 open loans gets 409, until a book comes back' },
        { id: 'takesBooksBack', description: 'A book comes back once, and its copy is free again' },
        { id: 'protectsTheLoansOfOthers', description: 'The loan of somebody else is hidden, but a librarian may return it' },
        { id: 'theLastCopyGoesOnlyOnce', description: 'Eight people want the last copy at once, and only one gets it' },
      ],
      solution: lendingPart,
      solutionAfterAttempts: 5,
    },
    {
      kind: 'project',
      id: 'loans-overdue',
      title: 'Part 3: Late Books and Your Own Tests',
      brief: 'Librarians get a list of late books. Then you prove with your own tests that the rules of the library hold.',
      difficulty: 5,
      xp: 320,
      folder: 'spring-loans-overdue',
      hints: [
        'Spring Data can write this query too: `findByReturnedOnIsNullAndDueOnBefore(LocalDate day, Pageable wanted)`. Add `@EntityGraph(attributePaths = { "book", "member" })`, so that there are no hidden queries.',
        '`ChronoUnit.DAYS.between(dueOn, today)` counts the days.',
        'Is the health closed? Add a rule for `GET /actuator/health/**` with `permitAll()`, before `anyRequest()`.',
        'The smallest useful test needs no Spring at all: call `LoanRules.mayBorrowAnother(3)` and expect false.',
        'Your tests pass although the limit is wrong? Test exactly at the limit: 3 loans are fine, the fourth is not.',
        'For a test with the database, put `@SpringBootTest`, `@AutoConfigureMockMvc` and `@ContextConfiguration(initializers = CheckDatabase.class)` on the class. `CheckDatabase` is already in src/test/java.',
      ],
      steps: [
        'Go on with your own project from part 2: choose its folder below. Or create a new one, which has our solution of part 2 in it. It needs a file `local.properties` too: run `MakeSecrets`.',
        'Build PART 3 of the contract: `GET /loans/overdue` for librarians, with pages, and a public `GET /actuator/health`.',
        'Write at least 5 tests of your own in src/test/java. Choose the rules that would hurt most if they broke. One test must notice when the limit of 3 loans changes.',
        'Give your tests their own settings, for example with `@SpringBootTest(properties = ...)`. They must also pass on a computer without your `local.properties`.',
        'Run all tests in your editor, and then `.\\mvnw package`, or `./mvnw package` on a Mac.',
        'Start the JAR with `java -jar target/library-0.0.1-SNAPSHOT.jar`, next to `LocalDatabase`. Log in, lend a book and bring it back. This is your own backend!',
        'Check your project here. It also puts a mistake into a copy of `LoanRules`, and runs your tests again.',
      ],
      starter: merged(loansBase, booksPart, lendingPart),
      checks: [checkDatabase('library'), checkClient, checkClock, overdueCheck],
      tests: [
        { id: 'listsLateLoans', description: 'A loan is in the list from the day after its due date, until it comes back' },
        { id: 'oldestFirstInPages', description: 'The oldest due date comes first, and no loan is lost or doubled between pages' },
        { id: 'onlyForLibrarians', description: 'Members get 403, and strangers get 401' },
        { id: 'showsOnlyItsHealth', description: 'Everybody can ask for the health, and for nothing else' },
        { id: 'theRestStillWorks', description: 'Lending still works as before' },
      ],
      ownTests: { atLeast: 5 },
      bug: { description: 'a member with 3 open loans can borrow a fourth book', files: [loanRules('<=')] },
      solution: overduePart,
      solutionAfterAttempts: 5,
    },
    {
      kind: 'quiz',
      id: 'quiz',
      title: 'Think Like a Backend Developer',
      brief: 'Plan, protect and judge a backend.',
      difficulty: 4,
      xp: 90,
      hints: ['Ask for every request: who is asking, and does this thing belong to them?', 'The smallest step that you can try is usually the best next step.'],
      passThreshold: 0.75,
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario', prompt: 'You start the loans API. What is the best first goal?',
          options: [
            { id: 'a', text: 'Write all entities and repositories', feedback: 'Then nothing can be tried for a long time, and mistakes stay hidden.' },
            { id: 'b', text: 'Write the login, because it is the hardest', feedback: 'There is nothing to protect yet. A login is easier when something already runs.' },
            { id: 'c', text: 'Add one book and read it again, from the table to the address' },
          ],
          correct: ['c'], explanation: 'A small slice through all layers shows early whether the parts fit together.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario', prompt: 'A teammate wants `POST /loans` to take `{"bookId": 1, "username": "ada"}`. What do you say?',
          options: [
            { id: 'a', text: 'The name must come from the token. Otherwise Ben can borrow in the name of Ada' },
            { id: 'b', text: 'Good, then we do not need a token', feedback: 'Then everybody could be everybody.' },
            { id: 'c', text: 'Good, but username should come first', feedback: 'The order in JSON does not matter. Who decides about the name does.' },
          ],
          correct: ['a'], explanation: 'The body is written by the client. Only the token is signed by your app.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading', prompt: 'Both methods are inside a transaction. What is wrong with this order?', codeLanguage: 'java',
          code: `Book book = books.findById(id).orElseThrow();
if (book.getAvailable() == 0) throw new ConflictException("No copy left");
books.findAndLock(id);
book.takeCopy();`,
          options: [
            { id: 'a', text: 'Nothing, the row is locked before the change', feedback: 'The decision was made before the lock, with a number that may be old.' },
            { id: 'b', text: 'The number of copies is read before the lock, so it may be old' },
            { id: 'c', text: 'A row cannot be read twice', feedback: 'You may read it as often as you like.' },
          ],
          correct: ['b'], explanation: 'Lock first, and then look. The object from the first line keeps its old number, even after the lock.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario', prompt: 'Ben sends `POST /loans/41/return`. Loan 41 belongs to Ada. Which answer does the contract want?',
          options: [
            { id: 'a', text: '404, as if the loan did not exist' },
            { id: 'b', text: '200, because the book is back anyway', feedback: 'Then anybody could end the loans of everybody.' },
            { id: 'c', text: '409, because it does not fit', feedback: '409 would tell Ben that the loan exists.' },
          ],
          correct: ['a'], explanation: 'Ben learns nothing about loans that are not his.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept', prompt: 'Why does the code use `LocalDate.now(clock)` and not `LocalDate.now()`?',
          options: [
            { id: 'a', text: 'It is faster', feedback: 'You would never notice a difference.' },
            { id: 'b', text: 'A test can hand in another clock, and jump to the day after the due date' },
            { id: 'c', text: '`LocalDate.now()` does not work on a server', feedback: 'It works, but nobody can test what happens in three weeks.' },
          ],
          correct: ['b'], explanation: 'With a clock from outside, a test does not have to wait 21 days.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario', prompt: 'All your tests pass. Then somebody changes the limit from 3 to 4 loans, and they still pass. What does that tell you?',
          options: [
            { id: 'a', text: 'The change is safe', feedback: 'The rule of the library is broken, and nobody noticed.' },
            { id: 'b', text: 'Tests cannot find such mistakes', feedback: 'They can. One test for the fourth loan is enough.' },
            { id: 'c', text: 'No test looks at the fourth loan. That test is missing' },
          ],
          correct: ['c'], explanation: 'Test exactly at the limit: the third loan is fine, the fourth is refused.',
        },
      ],
    },
  ],
  masteryRequires: ['loans-books', 'loans-lending', 'loans-overdue', 'quiz'],
};

export const springWorkLessons: Record<string, Lesson> = {
  'spring.jobs-apis': jobsApis,
  'spring.production': production,
  'spring.loans-api': loansApi,
};
