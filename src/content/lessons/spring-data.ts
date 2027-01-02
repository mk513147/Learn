import type { JavaFile, Lesson } from '../types';
import { found, printsLine } from './java-kit';
import { application, checkDatabase, LOCAL_DATABASE_SETTINGS, localDatabase, mainDir, pom, testDir } from './spring-kit';

/**
 * Lessons for: spring.relationships, spring.paging, spring.transactions, spring.flyway.
 *
 * Written for complete beginners (docs/product/content-style-guide.md, "Spring Boot lessons").
 * npm run check:spring builds and tests every project here with a real JDK, Maven and PostgreSQL.
 */

const main = mainDir('library');
const tests = testDir('library');

/** For the check classes: says which request got the wrong status code, or stopped with an exception. */
const expectHelper = `
    private static void expect(String what, int status, MvcTestResult answer) {
        if (answer.getUnresolvedException() != null) throw new AssertionError(what + " stopped with an exception: " + answer.getUnresolvedException().getMessage());
        assertThat(answer.getResponse().getStatus()).as("The status code of " + what).isEqualTo(status);
    }
`;

/** Files that several labs of these lessons share. */
const settings = (more = ''): JavaFile => ({
  name: 'src/main/resources/application.properties',
  source: `${LOCAL_DATABASE_SETTINGS}

# Run schema.sql and data.sql when the app starts
spring.sql.init.mode=always

# Print every SQL statement, to learn from it
spring.jpa.show-sql=true
${more}`,
});

const notFound: JavaFile = {
  name: `${main}/NotFoundException.java`,
  source: `package com.example.library;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

/** Becomes the answer 404. */
@ResponseStatus(HttpStatus.NOT_FOUND)
public class NotFoundException extends RuntimeException {

    public NotFoundException(String message) {
        super(message);
    }
}
`,
};

const author: JavaFile = {
  name: `${main}/Author.java`,
  source: `package com.example.library;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "authors")
public class Author {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    protected Author() {
    }

    public Author(String name) {
        this.name = name;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }
}
`,
};

const authorRepository: JavaFile = {
  name: `${main}/AuthorRepository.java`,
  source: `package com.example.library;

import org.springframework.data.jpa.repository.JpaRepository;

public interface AuthorRepository extends JpaRepository<Author, Long> {
}
`,
};

const booksWithAuthors = `-- The tables start fresh every time the app starts. This is for practice only.
drop table if exists books;
drop table if exists authors;

create table authors (
  id   bigint generated always as identity primary key,
  name varchar(100) not null
);

create table books (
  id        bigint generated always as identity primary key,
  title     varchar(200) not null,
  year      int not null,
  author_id bigint not null references authors (id)
);
`;

/* ================================================================== */
/* spring.relationships                                                 */
/* ================================================================== */

const relationBook = (done: boolean) => `package com.example.library;

import jakarta.persistence.Entity;
${done ? 'import jakarta.persistence.FetchType;\n' : ''}import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
${done ? 'import jakarta.persistence.JoinColumn;\nimport jakarta.persistence.ManyToOne;\n' : ''}import jakarta.persistence.Table;

@Entity
@Table(name = "books")
public class Book {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;

    private int year;

${done ? `    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "author_id")
    private Author author;
` : '    // 1. Connect the book to its author here. The column is author_id.\n'}
    protected Book() {
    }

    public Book(String title, int year${done ? ', Author author' : ''}) {
        this.title = title;
        this.year = year;
${done ? '        this.author = author;\n' : ''}    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public int getYear() {
        return year;
    }
${done ? `
    public Author getAuthor() {
        return author;
    }
` : ''}}
`;

const relationService = (done: boolean) => `package com.example.library;

import java.util.List;
import org.springframework.stereotype.Service;
${done ? 'import org.springframework.transaction.annotation.Transactional;\n' : ''}
@Service
public class BookService {

    private final BookRepository books;
    private final AuthorRepository authors;

    public BookService(BookRepository books, AuthorRepository authors) {
        this.books = books;
        this.authors = authors;
    }

${done ? '    @Transactional(readOnly = true)\n' : ''}    public List<BookView> all() {
        return books.findAllByOrderByTitle().stream().map(this::toView).toList();
    }

${done ? '    @Transactional(readOnly = true)\n' : ''}    public BookView one(Long id) {
        Book book = books.findById(id)
            .orElseThrow(() -> new NotFoundException("There is no book " + id));
        return toView(book);
    }

${done ? '    @Transactional\n' : ''}    public BookView add(NewBook wanted) {
${done ? `        Author author = authors.findById(wanted.authorId())
            .orElseThrow(() -> new NotFoundException("There is no author " + wanted.authorId()));
        return toView(books.save(new Book(wanted.title(), wanted.year(), author)));` : `        // 3. Find the author with wanted.authorId() first. No such author: throw a NotFoundException.
        return toView(books.save(new Book(wanted.title(), wanted.year())));`}
    }

${done ? '    @Transactional(readOnly = true)\n' : ''}    public AuthorView author(Long id) {
        Author author = authors.findById(id)
            .orElseThrow(() -> new NotFoundException("There is no author " + id));
${done ? `        List<String> titles = books.findByAuthorIdOrderByTitle(id).stream().map(Book::getTitle).toList();
        return new AuthorView(author.getId(), author.getName(), titles);` : `        // 5. Put the titles of the author's books in the list, sorted by title.
        return new AuthorView(author.getId(), author.getName(), List.of());`}
    }

    private BookView toView(Book book) {
${done ? '        return new BookView(book.getId(), book.getTitle(), book.getYear(), book.getAuthor().getName());' : `        // 2. Use the real name of the author.
        return new BookView(book.getId(), book.getTitle(), book.getYear(), "?");`}
    }
}
`;

const relationRepository = (done: boolean) => `package com.example.library;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BookRepository extends JpaRepository<Book, Long> {

    List<Book> findAllByOrderByTitle();
${done ? '\n    List<Book> findByAuthorIdOrderByTitle(Long authorId);\n' : ''}}
`;

const relationships: Lesson = {
  estimatedMinutes: 65,
  objectives: [
    { id: 'o1', text: 'Connect two entities with @ManyToOne and a foreign key column.' },
    { id: 'o2', text: 'Say when the other side is loaded, and choose LAZY.' },
    { id: 'o3', text: 'Explain a LazyInitializationException, and repair it in the right place.' },
    { id: 'o4', text: 'Decide whether you need a list on the other side at all.' },
    { id: 'o5', text: 'Send records to the outside world, so that JSON never runs in circles.' },
  ],
  newTerms: [
    { term: 'LAZY', plain: 'Load the other object only when your code really looks at it.' },
    { term: 'EAGER', plain: 'Load the other object right away, every time, even if nobody needs it.' },
    { term: 'session', plain: 'Hibernate\'s open conversation with the database. Lazy objects can only be loaded while it is open.', concept: 'sessions' },
    { term: '@Transactional', plain: 'A note on a method. In this lesson it does one thing for you: the session stays open until the method ends. A later lesson shows the rest.', concept: 'spring-transactional' },
    { term: 'owning side', plain: 'The entity whose table has the foreign key column. Only this side decides what is saved.' },
    { term: 'cascade', plain: 'What you do to one object is also done to the objects that belong to it.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'The card in the back of the book',
      intro: 'In an old library, every book has a small card. On the card is a number: the number of the author\'s folder in the cabinet.',
      pairs: [
        { icon: '📖', everyday: 'A book with its card', idea: 'A row in the table books, and a `Book` object' },
        { icon: '🔢', everyday: 'The folder number on the card', idea: 'The foreign key column `author_id`' },
        { icon: '🗄', everyday: 'Fetching the folder only when somebody asks about the author', idea: 'An author that is [[LAZY]]' },
        { icon: '🚚', everyday: 'Carrying the folder along with every single book', idea: 'An author that is [[EAGER]]' },
        { icon: '🔒', everyday: 'The cabinet is locked after closing time', idea: 'The [[session]] is closed, so nothing more can be loaded' },
      ],
      limits: 'A librarian knows that the folder is still in the cabinet. Your Java code cannot see it: a lazy author looks like an ordinary author.',
    },
    {
      kind: 'text',
      heading: 'From a number to an object',
      body: 'You know the picture in the database. The table books has a column `author_id`. It is a foreign key: it holds the id of a row in authors.\n\nIn Java, you do not want to work with that number. You want to write `book.getAuthor().getName()`.\n\nSo the entity gets a field of the type `Author`. One annotation tells Hibernate what the field means. **Many** books belong **to one** author: `@ManyToOne`.',
    },
    {
      kind: 'code',
      heading: 'The table',
      language: 'sql',
      code: `create table books (
  id        bigint generated always as identity primary key,
  title     varchar(200) not null,
  year      int not null,
  author_id bigint not null references authors (id)
);`,
      caption: 'Nothing new here. The database refuses a book whose author does not exist.',
    },
    {
      kind: 'code',
      heading: 'Two notes above one field',
      language: 'java',
      code: `@ManyToOne
@JoinColumn(name = "author_id")
private Author author;`,
      caption: 'This is the shortest form. It stands in the class `Book`, between the other fields.',
    },
    {
      kind: 'text',
      heading: 'Reading it piece by piece',
      body: '- `@ManyToOne`: many books can belong to one author.\n- `@JoinColumn(name = "author_id")`: the connection is stored in this column. To join means to connect.\n- `private Author author`: the field holds an author, not a number.\n\nHibernate translates in both directions. When it reads a row, the number 7 becomes the `Author` with the id 7. When it saves a book, it asks the author for its id and writes that number.\n\nThe class `Author` needs nothing new. It is an entity like the ones you know.',
    },
    {
      kind: 'text',
      heading: 'LAZY or EAGER?',
      body: 'You load one book. Should Hibernate load the author too?\n\n- [[EAGER]]: yes, always, even if you only want the title.\n- [[LAZY]]: not yet. `getAuthor()` gives you a stand-in object that knows only the id. When you call `getName()`, Hibernate quickly sends a second query.\n\nHere is a trap. For `@ManyToOne`, the default is EAGER. One loan then brings a book, which brings its author, which brings a country. You asked for one row and got four.\n\nSo write `fetch = FetchType.LAZY` at every `@ManyToOne`. When you need the author, you say so in that one place.',
    },
    {
      kind: 'code',
      heading: 'The whole entity',
      language: 'java',
      code: `@Entity
@Table(name = "books")
public class Book {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "author_id")
    private Author author;

    protected Book() {
    }

    public Book(String title, Author author) {
        this.title = title;
        this.author = author;
    }

    public String getTitle() { return title; }

    public Author getAuthor() { return author; }
}`,
      caption: 'New here is only what stands in the brackets. `fetch = FetchType.LAZY` says: load the author later. `optional = false` says that every book has an author.',
    },
    {
      kind: 'code',
      heading: 'Saving a book with its author',
      language: 'java',
      code: `Book add(String title, Long authorId, AuthorRepository authors, BookRepository books) {
    Author author = authors.findById(authorId)
        .orElseThrow(() -> new NotFoundException("There is no author " + authorId));
    return books.save(new Book(title, author));
}`,
      caption: 'You hand over an object. Hibernate takes its id and writes it into author_id.',
    },
    {
      kind: 'sequence',
      heading: 'Too late to load',
      intro: 'A lazy author, and a session that is already closed. This is the most famous error of Hibernate. Watch the order.',
      lanes: [
        { id: 'service', label: 'BookService', icon: '📖', sub: 'your code' },
        { id: 'hibernate', label: 'Hibernate', icon: '🗄', sub: 'inside your app' },
        { id: 'db', label: 'PostgreSQL', icon: '🐘', sub: 'the database' },
      ],
      steps: [
        { from: 'service', to: 'hibernate', label: 'findById(1)', note: 'The method has no annotation. So Hibernate opens a session for this one call only.' },
        { from: 'hibernate', to: 'db', label: 'select ... from books', note: 'One query, for the book alone. The author is lazy.' },
        { from: 'db', to: 'hibernate', label: 'title, author_id = 7', note: 'Hibernate builds the book. In the place of the author it puts a stand-in that knows the number 7.' },
        { from: 'hibernate', to: 'service', label: 'the book', note: 'The call is over, and Hibernate closes the session.' },
        { from: 'service', to: 'hibernate', label: 'getAuthor().getName()', note: 'Now the stand-in needs a query. But its session is gone.' },
        { from: 'hibernate', to: 'service', label: 'exception', note: 'You get a LazyInitializationException. Its message ends with "no session".', tone: 'bad' },
      ],
    },
    {
      kind: 'code',
      heading: 'What the error looks like',
      language: 'text',
      code: `org.hibernate.LazyInitializationException:
  Could not initialize proxy [com.example.library.Author#7] - no session`,
      caption: 'Begin at the end: there is no [[session]]. `Author#7` is the author with the id 7. "Proxy" is the word that Hibernate uses for the stand-in. So: "I should load author 7 now, but my session is closed."',
    },
    {
      kind: 'text',
      heading: 'The right place to repair it',
      body: 'The exception says: "You asked too late." So ask earlier, while the [[session]] is open.\n\nPut [[@Transactional]] on the method in the service. The session then opens when the method starts, and closes when it ends. Everything in between can load lazy objects.\n\nTurn the entity into a [[record]] **inside** that method. A record holds plain values. It has nothing left to load.\n\nDo not repair it by changing the field to EAGER. That one change makes every other query slower.',
    },
    {
      kind: 'code',
      heading: 'Load and translate inside the service',
      language: 'java',
      code: `// File: BookView.java
public record BookView(String title, String author) {
}
// File: BookReader.java
@Service
public class BookReader {

    private final BookRepository books;

    public BookReader(BookRepository books) {
        this.books = books;
    }

    @Transactional(readOnly = true)
    public BookView one(Long id) {
        Book book = books.findById(id)
            .orElseThrow(() -> new NotFoundException("There is no book " + id));
        return new BookView(book.getTitle(), book.getAuthor().getName());
    }
}`,
      caption: 'There are two annotations with this name. Import the one that starts with org.springframework. Use `readOnly = true` for methods that only read.',
    },
    {
      kind: 'code',
      heading: 'The same for a whole list',
      language: 'java',
      code: `BookView toView(Book book) {
    return new BookView(book.getTitle(), book.getAuthor().getName());
}

List<BookView> toViews(List<Book> books) {
    return books.stream().map(this::toView).toList();
}`,
      caption: 'You know `BookView::of` from the last lesson. `this::toView` is its neighbour: for each book, call the method `toView` of this object. Both methods belong in the service, where the session is open.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Spring Boot hides this error at first',
      body: 'In a new project, Spring Boot keeps one session open for the whole request. So lazy objects also load in the controller, and even while the JSON is written.\n\nThat sounds friendly. But queries then run in places where nobody looks for them. And a database connection can stay busy until the answer is finished.\n\nMost teams switch it off with one line in application.properties: `spring.jpa.open-in-view=false`. Do it on the first day. Then you see the error on your own computer, not later.',
    },
    {
      kind: 'text',
      heading: 'Do you need the other side?',
      body: 'An author has many books. You can put a list into `Author` with `@OneToMany`. But you do not have to.\n\nOften a query method is better:\n\n- `books.findByAuthorIdOrderByTitle(7)` gives you the books of author 7;\n- it can sort, and you can add a limit later;\n- there is no second side that can be wrong.\n\nSpring Data reads the name: `AuthorId` means the id of the author.\n\nUse a list when the parts have no life of their own. A reading list and its lines are a good example. A line without its list makes no sense.',
    },
    {
      kind: 'code',
      heading: 'A list that owns its lines',
      language: 'java',
      code: `// File: ReadingList.java
@Entity
@Table(name = "reading_lists")
public class ReadingList {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToMany(mappedBy = "list", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ReadingLine> lines = new ArrayList<>();

    public void add(ReadingLine line) {
        lines.add(line);       // this side
        line.setList(this);    // and the other side
    }

    public void remove(ReadingLine line) {
        lines.remove(line);
        line.setList(null);
    }
}
// File: ReadingLine.java
@Entity
@Table(name = "reading_lines")
public class ReadingLine {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "list_id")
    private ReadingList list;

    void setList(ReadingList list) {
        this.list = list;
    }
}`,
      caption: '`mappedBy = "list"` means: look at the field `list` in ReadingLine, the column is there. A `@OneToMany` list is lazy by default.',
    },
    {
      kind: 'text',
      heading: 'What the extra words mean',
      body: '`mappedBy` marks the side **without** the column. The other side is the [[owning side]]. Hibernate looks only there when it saves.\n\n[[cascade]] passes your action on. With `CascadeType.ALL`, saving the list saves its lines, and deleting the list deletes its lines.\n\n`orphanRemoval = true` goes one step further. An orphan is a child without parents. When you take a line out of the list, its row is deleted.\n\nAsk one question before you use them: "Does the part belong only to this one thing?" Lines belong to their list. Books do not belong to their author in this way. Nobody wants to lose the books because an author\'s row was removed.',
    },
    {
      kind: 'trace',
      heading: 'When only one side knows',
      intro: 'Two plain Java objects without any database. The author has a list, and the book has an author. Watch what happens when you forget one of them.',
      language: 'java',
      code: `class Author {
    List<String> titles = new ArrayList<>();
}
class Book {
    String title = "Emil";
    Author author;
}

Author astrid = new Author();
Book emil = new Book();
astrid.titles.add(emil.title);
System.out.println(astrid.titles);
System.out.println(emil.author == null);
emil.author = astrid;
System.out.println(emil.author == null);`,
      steps: [
        { line: 9, say: 'An author with an empty list.', vars: { astrid: 'Author: titles []' } },
        { line: 10, say: 'A book that does not know its author yet.', vars: { astrid: 'Author: titles []', emil: 'Book: author null' } },
        { line: 11, say: 'We add the book to the list of the author, and nothing else.', vars: { astrid: 'Author: titles ["Emil"]', emil: 'Book: author null' } },
        { line: 12, say: 'The author knows the book.', vars: { astrid: 'Author: titles ["Emil"]', emil: 'Book: author null' }, out: '[Emil]' },
        { line: 13, say: 'But the book has no author. Its side has the column, so Hibernate would save no author.', vars: { astrid: 'Author: titles ["Emil"]', emil: 'Book: author null' }, out: 'true' },
        { line: 14, say: 'Now the owning side is set too.', vars: { astrid: 'Author: titles ["Emil"]', emil: 'Book: author astrid' } },
        { line: 15, say: 'Both sides tell the same story. One `add` method that does both steps makes this safe.', vars: { astrid: 'Author: titles ["Emil"]', emil: 'Book: author astrid' }, out: 'false' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'JSON that never ends',
      body: 'Suppose a controller gives back an `Author` entity with a list of books. Jackson writes the author, then its books. Each book has an author, so it writes that author again, with all books. This goes on until the request fails.\n\nThe cure is the rule you know from the lesson on JSON: entities stay inside, records go out. A record contains exactly what you put in it, so there is no circle.',
    },
    {
      kind: 'summary',
      points: [
        '`@ManyToOne` with `@JoinColumn` turns a foreign key into an object.',
        'Its default is EAGER. Always write `fetch = FetchType.LAZY`.',
        'Lazy objects load only while the session is open. Turn entities into records inside a service method with `@Transactional`.',
        'Set `spring.jpa.open-in-view=false`, so that you see mistakes early.',
        'Add a `@OneToMany` list only for parts that belong to one thing. Then keep both sides in step.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Changing LAZY to EAGER to get rid of a LazyInitializationException.', why: 'The error goes away in one place. But now every query that touches a book also loads its author, needed or not.', fix: 'Keep it lazy. Read what you need inside a service method with `@Transactional`.' },
    { mistake: 'Adding to the list, but not setting the other side.', why: 'Hibernate saves only what the side with the column says. The column stays empty, or the database refuses the row.', fix: 'Write one method such as `add` that sets both sides, and use only that.' },
    { mistake: 'Putting `CascadeType.ALL` on a `@ManyToOne`.', why: 'Then deleting one book also tries to delete its author, who may have ten other books.', fix: 'Use it only from the whole to its parts: from a reading list to its lines.' },
  ],
  realWorld: [
    'A question about LazyInitializationException is a classic in job interviews for Java work. You can now explain it with a locked cabinet.',
    'Many teams check in their reviews that every `@ManyToOne` says LAZY.',
    'Online shops use exactly this shape: an order owns its lines, and each line points to a product that lives on its own.',
  ],
  activities: [
    {
      kind: 'match',
      id: 'relation-words',
      title: 'Which Note Does What?',
      brief: 'Put each situation on the word that describes it.',
      difficulty: 2,
      xp: 60,
      hints: ['Two of the words are about when something is loaded.', 'The other two are about what is saved or deleted together.'],
      targets: [
        { id: 'lazy', label: 'LAZY' },
        { id: 'eager', label: 'EAGER' },
        { id: 'cascade', label: 'cascade' },
        { id: 'orphan', label: 'orphanRemoval' },
      ],
      cards: [
        { id: 'c1', label: 'The author is loaded when you ask for the name', targetId: 'lazy', wrongFeedback: 'Nothing is loaded until your code looks at it. Which word means "later"?' },
        { id: 'c2', label: 'Every query for a book also brings the author', targetId: 'eager', wrongFeedback: 'The author comes along even if nobody asked. Which word means "right away"?' },
        { id: 'c3', label: 'Saving an order also saves its new lines', targetId: 'cascade', wrongFeedback: 'One action is passed on to the parts.' },
        { id: 'c4', label: 'A line that is taken out of its order is deleted', targetId: 'orphan', wrongFeedback: 'The line lost the thing it belonged to. That has its own setting.' },
        { id: 'c5', label: 'The default for `@OneToMany`', targetId: 'lazy', wrongFeedback: 'A list can be long, so it is not loaded until you use it.' },
        { id: 'c6', label: 'The default for `@ManyToOne`', targetId: 'eager', wrongFeedback: 'This default is the trap of this lesson. You have to change it yourself.' },
      ],
    },
    {
      kind: 'java',
      id: 'both-sides',
      title: 'Both Sides in Step',
      brief: 'A band has members, and each member knows the band. Make it impossible that only one side knows. This lab is plain Java, so you can look at the idea alone.',
      difficulty: 2,
      xp: 80,
      hints: ['In `add`, the band is `this`. The member can be told with `member.setBand(this)`.', 'Do the same two steps in `remove`, but the member gets `null`.', 'A member can play in only one band here. Ask the member for the old band before you add.', 'Job 1 in full: `if (member.getBand() != null) { member.getBand().remove(member); }`.'],
      starter: [
        {
          name: 'Band.java',
          source: `import java.util.ArrayList;
import java.util.List;

public class Band {
    private final String name;
    private final List<Member> members = new ArrayList<>();

    public Band(String name) {
        this.name = name;
    }

    public void add(Member member) {
        // 1. If the member has another band, remove the member there first.
        members.add(member);
        // 2. Tell the member about this band.
    }

    public void remove(Member member) {
        members.remove(member);
        // 3. The member has no band now.
    }

    public String getName() { return name; }

    public List<Member> getMembers() { return List.copyOf(members); }
}
`,
        },
        {
          name: 'Member.java',
          source: `public class Member {
    private final String name;
    private Band band;

    public Member(String name) {
        this.name = name;
    }

    void setBand(Band band) { this.band = band; }

    public Band getBand() { return band; }

    @Override
    public String toString() { return name; }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        Band foxes = new Band("The Foxes");
        Member mia = new Member("Mia");
        foxes.add(mia);
        System.out.println("In the band: " + foxes.getMembers());
        System.out.println("Mia knows her band: " + (mia.getBand() == foxes));
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'Band.java',
          source: `import java.util.ArrayList;
import java.util.List;

public class Band {
    private final String name;
    private final List<Member> members = new ArrayList<>();

    public Band(String name) {
        this.name = name;
    }

    public void add(Member member) {
        if (member.getBand() != null) {
            member.getBand().remove(member);
        }
        members.add(member);
        member.setBand(this);
    }

    public void remove(Member member) {
        members.remove(member);
        member.setBand(null);
    }

    public String getName() { return name; }

    public List<Member> getMembers() { return List.copyOf(members); }
}
`,
        },
        {
          name: 'Member.java',
          source: `public class Member {
    private final String name;
    private Band band;

    public Member(String name) {
        this.name = name;
    }

    void setBand(Band band) { this.band = band; }

    public Band getBand() { return band; }

    @Override
    public String toString() { return name; }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        Band foxes = new Band("The Foxes");
        Member mia = new Member("Mia");
        foxes.add(mia);
        System.out.println("In the band: " + foxes.getMembers());
        System.out.println("Mia knows her band: " + (mia.getBand() == foxes));
    }
}
`,
        },
      ],
      tests: [
        { id: 't1', description: 'After `add`, the member knows the band', assert: `{ Band b = new Band("A"); Member m = new Member("Mia"); b.add(m); return Check.same("[Mia]", b.getMembers().toString()) && ${found('m.getBand() == b', 'the member knows this band', 'the member does not know this band')}; }` },
        { id: 't2', description: 'After `remove`, the member has no band', assert: `{ Band b = new Band("A"); Member m = new Member("Mia"); b.add(m); m.setBand(b); b.remove(m); return Check.same("[]", b.getMembers().toString()) && ${found('m.getBand() == null', 'the member has no band', 'the member still believes to be in the band')}; }` },
        { id: 't3', description: 'A member who joins another band leaves the old one', assert: `{ Band a = new Band("A"); Band b = new Band("B"); Member m = new Member("Mia"); a.add(m); b.add(m); return Check.same("old band [], new band [Mia]", "old band " + a.getMembers() + ", new band " + b.getMembers()) && ${found('m.getBand() == b', 'the member knows the new band', 'the member does not know the new band')}; }` },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'project',
      id: 'books-authors',
      title: 'Books and Their Authors',
      brief: 'The table books already has a column for the author, but the Java code ignores it. Connect the two entities, and answer with the name of the author.',
      difficulty: 3,
      xp: 130,
      folder: 'spring-relationships',
      hints: [
        'The field in `Book` needs `@ManyToOne(fetch = FetchType.LAZY)` and `@JoinColumn(name = "author_id")`. All imports start with `jakarta.persistence`.',
        '"no session" in the error means: the name of the author was asked for too late. Put `@Transactional(readOnly = true)` on the methods in BookService that read.',
        'In `add`, use `authors.findById(wanted.authorId()).orElseThrow(...)`, like the method `author` below it. Then hand the author to the constructor of `Book`.',
        'The query method for step 7 is `List<Book> findByAuthorIdOrderByTitle(Long authorId);` in BookRepository.',
      ],
      steps: [
        'Open the project in your editor. Run `LocalDatabase` (in src/test/java) and leave it running. Then run `LibraryApplication`.',
        'Open `http://localhost:8080/books` in your browser. Every author is a question mark.',
        'In `Book`, add a field `author` that is connected with `@ManyToOne` and the column `author_id`. Make it LAZY. Add a getter, and let the constructor take the author as its third value.',
        'In `BookService`, let `toView` use the real name. Let `add` find the author with `wanted.authorId()` first. When there is no such author, throw a `NotFoundException`, so that the answer is 404.',
        'Add the line `spring.jpa.open-in-view=false` to application.properties. Start the app again and open `/books/1`. Now it fails. Read the error in your editor: it is a LazyInitializationException.',
        'Repair it in `BookService`: put `@Transactional` on the methods. Use `readOnly = true` where the method only reads.',
        '`GET /authors/1` has an empty list of books. Add a query method to `BookRepository`, and fill the list with the titles, sorted by title.',
        'Start the app again. Try `/books`, `/books/1` and `/authors/1`. Then check your project here.',
      ],
      starter: [
        pom('library', ['jpa']),
        application('library'),
        localDatabase('library'),
        settings(),
        { name: 'src/main/resources/schema.sql', source: booksWithAuthors },
        {
          name: 'src/main/resources/data.sql',
          source: `insert into authors (name) values ('Astrid Lindgren'), ('Jules Verne');

insert into books (title, year, author_id) values
  ('Pippi Longstocking', 1945, 1),
  ('Emil of Lönneberga', 1963, 1),
  ('Around the World in Eighty Days', 1872, 2);
`,
        },
        author,
        authorRepository,
        notFound,
        { name: `${main}/Book.java`, source: relationBook(false) },
        { name: `${main}/BookRepository.java`, source: relationRepository(false) },
        { name: `${main}/BookService.java`, source: relationService(false) },
        { name: `${main}/BookView.java`, source: `package com.example.library;

public record BookView(Long id, String title, int year, String author) {
}
` },
        { name: `${main}/AuthorView.java`, source: `package com.example.library;

import java.util.List;

public record AuthorView(Long id, String name, List<String> books) {
}
` },
        { name: `${main}/NewBook.java`, source: `package com.example.library;

public record NewBook(String title, int year, Long authorId) {
}
` },
        {
          name: `${main}/LibraryController.java`,
          source: `package com.example.library;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class LibraryController {

    private final BookService service;

    public LibraryController(BookService service) {
        this.service = service;
    }

    @GetMapping("/books")
    public List<BookView> all() {
        return service.all();
    }

    @GetMapping("/books/{id}")
    public BookView one(@PathVariable Long id) {
        return service.one(id);
    }

    @PostMapping("/books")
    @ResponseStatus(HttpStatus.CREATED)
    public BookView add(@RequestBody NewBook wanted) {
        return service.add(wanted);
    }

    @GetMapping("/authors/{id}")
    public AuthorView author(@PathVariable Long id) {
        return service.author(id);
    }
}
`,
        },
      ],
      checks: [
        checkDatabase('library'),
        {
          name: `${tests}/RelationshipsCheck.java`,
          source: `package com.example.library;

import static org.assertj.core.api.Assertions.assertThat;

import jakarta.persistence.EntityManagerFactory;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.core.env.Environment;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.context.ContextConfiguration;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

@SpringBootTest
@AutoConfigureMockMvc
@ContextConfiguration(initializers = CheckDatabase.class)
class RelationshipsCheck {

    @Autowired
    MockMvcTester app;
    @Autowired
    JdbcClient db;
    @Autowired
    EntityManagerFactory hibernate;
    @Autowired
    Environment settings;

    @BeforeEach
    void someBooks() {
        db.sql("truncate books, authors restart identity cascade").update();
        db.sql("insert into authors (name) values ('Tove Jansson'), ('Michael Ende'), ('Nobody Yet')").update();
        db.sql("insert into books (title, year, author_id) values ('Momo', 1973, 2), ('The Summer Book', 1972, 1), ('Jim Button', 1960, 2)").update();
    }
${expectHelper}
    @Test
    void showsTheAuthorOfABook() {
        var answer = app.get().uri("/books/2").exchange();
        expect("GET /books/2", 200, answer);
        assertThat(answer).bodyJson().extractingPath("$.author").as("GET /books/2, the author").isEqualTo("Tove Jansson");
    }

    @Test
    void showsTheAuthorsInTheList() {
        var answer = app.get().uri("/books").exchange();
        expect("GET /books", 200, answer);
        assertThat(answer).bodyJson().extractingPath("$[*].author").asArray()
            .as("GET /books, all authors, sorted by the title of the book").containsExactly("Michael Ende", "Michael Ende", "Tove Jansson");
    }

    @Test
    void loadsTheAuthorLater() {
        var field = hibernate.getMetamodel().entity(Book.class).getSingularAttributes().stream()
            .filter(a -> a.isAssociation() && a.getJavaType() == Author.class).findFirst();
        assertThat(field.isPresent()).withFailMessage("Book has no field of the type Author with @ManyToOne above it yet.").isTrue();
        try (var entities = hibernate.createEntityManager()) {
            Book book = entities.find(Book.class, 1L);
            assertThat(hibernate.getPersistenceUnitUtil().isLoaded(book, field.get().getName()))
                .withFailMessage("The author was loaded together with the book. The default of @ManyToOne is EAGER, so write fetch = FetchType.LAZY in its brackets.").isFalse();
        }
    }

    @Test
    void closesTheSessionEarly() {
        assertThat(settings.getProperty("spring.jpa.open-in-view")).as("spring.jpa.open-in-view in application.properties").isEqualTo("false");
    }

    @Test
    void savesABookWithItsAuthor() {
        var answer = app.post().uri("/books").contentType(MediaType.APPLICATION_JSON)
            .content("{\\"title\\": \\"Moominland Midwinter\\", \\"year\\": 1957, \\"authorId\\": 1}").exchange();
        expect("POST /books with authorId 1", 201, answer);
        assertThat(answer).bodyJson().extractingPath("$.author").as("POST /books, the author in the answer").isEqualTo("Tove Jansson");
        assertThat(db.sql("select author_id from books where title = 'Moominland Midwinter'").query(Long.class).list())
            .as("author_id of the new row in the table books").containsExactly(1L);
    }

    @Test
    void refusesAnUnknownAuthor() {
        expect("POST /books with an author who does not exist", 404, app.post().uri("/books").contentType(MediaType.APPLICATION_JSON)
            .content("{\\"title\\": \\"A Book by Nobody\\", \\"year\\": 2000, \\"authorId\\": 99}").exchange());
    }

    @Test
    void listsTheBooksOfAnAuthor() {
        var answer = app.get().uri("/authors/2").exchange();
        expect("GET /authors/2", 200, answer);
        assertThat(answer).bodyJson().extractingPath("$.books").asArray().as("GET /authors/2, the titles in order").containsExactly("Jim Button", "Momo");
        var empty = app.get().uri("/authors/3").exchange();
        expect("GET /authors/3, an author without books", 200, empty);
        assertThat(empty).bodyJson().extractingPath("$.books").asArray().as("GET /authors/3, the titles").isEmpty();
    }
}
`,
        },
      ],
      tests: [
        { id: 'showsTheAuthorOfABook', description: '`GET /books/2` shows the name of the author' },
        { id: 'showsTheAuthorsInTheList', description: '`GET /books` shows the author of every book' },
        { id: 'loadsTheAuthorLater', description: 'The author is loaded LAZY' },
        { id: 'closesTheSessionEarly', description: '`spring.jpa.open-in-view` is false' },
        { id: 'savesABookWithItsAuthor', description: '`POST /books` saves the book with its author' },
        { id: 'refusesAnUnknownAuthor', description: 'An author who does not exist gives 404' },
        { id: 'listsTheBooksOfAnAuthor', description: '`GET /authors/2` lists the titles in order' },
      ],
      solution: [
        settings('\nspring.jpa.open-in-view=false\n'),
        { name: `${main}/Book.java`, source: relationBook(true) },
        { name: `${main}/BookRepository.java`, source: relationRepository(true) },
        { name: `${main}/BookService.java`, source: relationService(true) },
      ],
      solutionAfterAttempts: 4,
    },
    {
      kind: 'quiz',
      id: 'quiz',
      title: 'Related Entities',
      brief: 'Decide when things are loaded, and what is saved.',
      difficulty: 3,
      xp: 90,
      hints: ['Lazy objects need an open session.', 'The side with the column decides what is saved.'],
      passThreshold: 0.75,
      questions: [
        {
          id: 'q1', type: 'choice', style: 'concept', prompt: 'You write only `@ManyToOne` above a field, with nothing in brackets. When is the other object loaded?',
          options: [
            { id: 'a', text: 'Only when your code uses it', feedback: 'That is LAZY. For this annotation you have to ask for it.' },
            { id: 'b', text: 'Never', feedback: 'It is loaded, and even more often than you want.' },
            { id: 'c', text: 'Every time, together with the first object' },
          ],
          correct: ['c'], explanation: 'The default of `@ManyToOne` is EAGER. That is why you write `fetch = FetchType.LAZY`.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario', prompt: '`open-in-view` is false. This service method stops with a LazyInitializationException. What is the best repair?', codeLanguage: 'java',
          code: `public String authorOf(Long bookId) {
    Book book = books.findById(bookId).orElseThrow();
    return book.getAuthor().getName();
}`,
          options: [
            { id: 'a', text: 'Put `@Transactional(readOnly = true)` on the method' },
            { id: 'b', text: 'Change the field to EAGER', feedback: 'The error goes away, but now every query for a book also loads its author.' },
            { id: 'c', text: 'Call `findById` a second time', feedback: 'The second book is just as lazy as the first one.' },
          ],
          correct: ['a'], explanation: 'With the annotation, the session stays open until the method ends. So the name can still be loaded.',
        },
        {
          id: 'q3', type: 'fill', style: 'fill-gap', prompt: 'The column author_id is in the table books. Which word is missing in the class Author?', codeLanguage: 'java',
          code: `@OneToMany(____ = "author")
private List<Book> books = new ArrayList<>();`,
          accept: ['mappedBy'], explanation: '`mappedBy` says: the column belongs to the field `author` in Book. This side only looks at it.',
        },
        {
          id: 'q4', type: 'choice', style: 'code-reading', prompt: 'Both sides exist, and Book has the column. You save after this code. What is in author_id?', codeLanguage: 'java',
          code: `Book book = new Book("Momo");
author.getBooks().add(book);
// book.setAuthor(...) was forgotten`,
          options: [
            { id: 'a', text: 'The id of the author', feedback: 'Hibernate looks only at the side with the column. Nobody told the book.' },
            { id: 'b', text: 'No author' },
            { id: 'c', text: 'The title of the book', feedback: 'The column holds an id, never a title.' },
          ],
          correct: ['b'], explanation: 'The owning side is the book, and its author is null. If the column does not allow that, the database refuses the row.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario', prompt: 'Where does `cascade = CascadeType.ALL` make sense?',
          options: [
            { id: 'a', text: 'From a book to its author', feedback: 'Deleting one book would then try to delete the author too.' },
            { id: 'b', text: 'From an order to its order lines' },
            { id: 'c', text: 'From a loan to the member who borrowed', feedback: 'The member is still a member after the loan is gone.' },
          ],
          correct: ['b'], explanation: 'The lines belong to this one order, and to nothing else. So they live and go with it.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept', prompt: 'A controller sends an `Author` entity. It has a list of books, and each book has its author. What is the problem?',
          options: [
            { id: 'a', text: 'JSON cannot contain lists', feedback: 'It can. Lists become arrays.' },
            { id: 'b', text: 'There is no problem', feedback: 'Follow the path: author, books, author, books. Where does it stop?' },
            { id: 'c', text: 'Author and books contain each other, so the JSON never ends' },
          ],
          correct: ['c'], explanation: 'Send a record instead. It holds exactly the values you choose, so there is no circle.',
        },
      ],
    },
  ],
  masteryRequires: ['books-authors', 'quiz'],
};

/* ================================================================== */
/* spring.paging                                                        */
/* ================================================================== */

const pagingBook: JavaFile = {
  name: `${main}/Book.java`,
  source: `package com.example.library;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "books")
public class Book {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;

    private int year;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "author_id")
    private Author author;

    protected Book() {
    }

    public Book(String title, int year, Author author) {
        this.title = title;
        this.year = year;
        this.author = author;
    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public int getYear() {
        return year;
    }

    public Author getAuthor() {
        return author;
    }
}
`,
};

const paging: Lesson = {
  estimatedMinutes: 75,
  objectives: [
    { id: 'o1', text: 'Answer with one page of a long list, chosen by page, size and sort.' },
    { id: 'o2', text: 'Protect your app with a largest size and a list of allowed sort fields.' },
    { id: 'o3', text: 'Keep the order stable, so that no row is shown twice or never.' },
    { id: 'o4', text: 'Spot the N+1 problem in the SQL that your app prints.' },
    { id: 'o5', text: 'Repair it with a fetch join or `@EntityGraph`, and say when not to combine that with pages.' },
  ],
  newTerms: [
    { term: 'page', plain: 'One piece of a long list, such as the first 20 books. The first page has the number 0.' },
    { term: 'Pageable', plain: 'A small object with the wishes: which page, how many rows, and in which order.', concept: 'spring-paging' },
    { term: '@Transactional', plain: 'A note on a method. Here it makes sure that lazy objects can still load until the method ends. The next lesson shows the rest.', concept: 'spring-transactional' },
    { term: 'stable order', plain: 'An order in which no two rows are equal, so the database gives the same order every time.' },
    { term: 'N+1 problem', plain: 'One query for a list, and then one more query for each of its N rows.' },
    { term: 'fetch join', plain: 'A query that brings the related object along in the same rows.' },
    { term: 'entity graph', plain: 'A note on a query method that lists what should be loaded together.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Asking for books at the counter',
      intro: 'You ask a librarian: "Show me everything you have." Nobody will carry 80,000 books to the counter. You get one trolley, and you can ask for the next.',
      pairs: [
        { icon: '🛒', everyday: 'One trolley with 20 books', idea: 'A [[page]]' },
        { icon: '✋', everyday: '"More than 50 do not fit on a trolley"', idea: 'A largest size, decided by the server' },
        { icon: '🔤', everyday: 'The books stand in a fixed order, so trolley 2 goes on where trolley 1 stopped', idea: 'A [[stable order]]' },
        { icon: '🏃', everyday: 'Walking to the cabinet once for every book, to look up its author', idea: 'The [[N+1 problem]]' },
        { icon: '📋', everyday: 'Taking one list along, and fetching all authors in one walk', idea: 'A [[fetch join]]' },
      ],
      limits: 'Books on shelves stay where they are. In a database, rows can be added between two pages. Then a book can move from one page to the next.',
    },
    {
      kind: 'text',
      heading: 'Never send everything',
      body: '`books.findAll()` works well with ten books. With 80,000 books it loads all of them into memory, turns them into JSON, and sends megabytes to a phone. Two people at the same time can stop the app.\n\nSo a list address always answers with a [[page]]. The client says which one:\n\n- `page`: the number of the page. The first one is 0;\n- `size`: how many rows;\n- `sort`: by which field.',
    },
    {
      kind: 'code',
      heading: 'What we want',
      language: 'http',
      code: `GET /books?page=1&size=2&sort=title HTTP/1.1
Host: localhost:8080

HTTP/1.1 200 OK
Content-Type: application/json

{
  "books": [
    { "id": 12, "title": "Emil", "author": "Astrid Lindgren" },
    { "id": 3, "title": "Momo", "author": "Michael Ende" }
  ],
  "page": 1,
  "size": 2,
  "totalBooks": 7,
  "totalPages": 4
}`,
      caption: 'The answer has the rows, and the numbers a screen needs to draw "page 2 of 4".',
    },
    {
      kind: 'trace',
      heading: 'How a page is cut',
      intro: 'The idea in plain Java, with a list of titles. The database does the same with its rows.',
      language: 'java',
      code: `List<String> titles = List.of("Emil", "Heidi", "Matilda", "Momo", "Pippi");
int page = 1;
int size = 2;
int from = page * size;
int to = Math.min(from + size, titles.size());
System.out.println(titles.subList(from, to));
int pages = (titles.size() + size - 1) / size;
System.out.println(pages + " pages");`,
      steps: [
        { line: 1, say: 'Five titles, already in order.', vars: { titles: '5 titles' } },
        { line: 2, say: 'We want page 1. Counting starts at 0, so this is the second page.', vars: { titles: '5 titles', page: '1' } },
        { line: 3, say: 'Two titles fit on a page.', vars: { titles: '5 titles', page: '1', size: '2' } },
        { line: 4, say: 'Skip the pages before it: 1 times 2 titles.', vars: { titles: '5 titles', page: '1', size: '2', from: '2' } },
        { line: 5, say: 'Stop after two titles, or at the end of the list. `Math.min` takes the smaller of two numbers.', vars: { titles: '5 titles', page: '1', size: '2', from: '2', to: '4' } },
        { line: 6, say: '`subList` cuts out a piece: from position 2 up to, but without, position 4. So 2 and 3 are on this page.', vars: { titles: '5 titles', page: '1', size: '2', from: '2', to: '4' }, out: '[Matilda, Momo]' },
        { line: 7, say: 'How many pages are there? 5 / 2 would give 2, because Java drops the rest. Adding size - 1 first makes it round up: 6 / 2 is 3. A half-full page is a page too.', vars: { titles: '5 titles', page: '1', size: '2', from: '2', to: '4', pages: '3' } },
        { line: 8, say: 'The last page has only one title.', vars: { titles: '5 titles', page: '1', size: '2', from: '2', to: '4', pages: '3' }, out: '3 pages' },
      ],
    },
    {
      kind: 'text',
      heading: 'Pageable does this for you',
      body: 'Every `JpaRepository` has a method `findAll(Pageable)`. A [[Pageable]] holds the three wishes. You make one with `PageRequest.of(page, size, sort)`.\n\nYou get back a `Page`. It holds the rows, and it knows the totals. For the totals, Hibernate sends a second query that counts the rows.\n\nYour own query methods can take a `Pageable` too. Put it last in the brackets.',
    },
    {
      kind: 'code',
      heading: 'The first 20 books',
      language: 'java',
      code: `void firstBooks(BookRepository books) {
    Pageable wanted = PageRequest.of(0, 20, Sort.by("title"));
    Page<Book> found = books.findAll(wanted);

    found.getContent();          // the books on this page, as a list
    found.getNumber();           // the number of this page: 0
    found.getSize();             // how many fit on a page: 20
    found.getTotalElements();    // how many books there are in all
    found.getTotalPages();       // how many pages they fill
}`,
      caption: 'One line says what you want, one line asks. `Sort.by("title")` uses the name of the field in the entity. The page then answers all your questions.',
    },
    {
      kind: 'code',
      heading: 'One page, step by step',
      language: 'java',
      code: `// File: BookView.java
public record BookView(Long id, String title, String author) {
}
// File: BookPage.java
public record BookPage(List<BookView> books, int page, int size, long totalBooks, int totalPages) {
}
// File: BookLister.java
@Service
public class BookLister {

    private static final int MAX_SIZE = 50;

    private final BookRepository books;

    public BookLister(BookRepository books) {
        this.books = books;
    }

    @Transactional(readOnly = true)
    public BookPage list(int page, int size) {
        Pageable wanted = PageRequest.of(
            Math.max(page, 0),                  // never below 0
            Math.clamp(size, 1, MAX_SIZE),      // from 1 to 50
            Sort.by("title", "id"));            // id decides between equal titles

        Page<Book> found = books.findAll(wanted);

        List<BookView> views = found.getContent().stream()
            .map(b -> new BookView(b.getId(), b.getTitle(), b.getAuthor().getName()))
            .toList();
        return new BookPage(views, found.getNumber(), found.getSize(),
            found.getTotalElements(), found.getTotalPages());
    }
}`,
      caption: 'It is the same again, now with protection, and with records for the answer. `Math.max` takes the larger of two numbers, so page -3 becomes 0. `Math.clamp` moves a number into a range: 1000 becomes 50, and 0 becomes 1.',
    },
    {
      kind: 'text',
      heading: 'Three rules that keep it safe',
      body: '**A largest size.** Without one, `?size=1000000` brings back the old problem. The client may wish, but the server decides.\n\n**A stable order.** Ten books are from 1963, and you sort only by year. In which order do these ten come? The database may choose, and it can choose differently for every page. Then one book appears twice, and another never. Add the id as the last field. No two ids are equal, so the order is fixed.\n\n**Allowed sort fields.** Never hand a word from the address straight to the query. An unknown name gives an error. And a known name can give away the order of a hidden field. Keep a short list of allowed names, and answer 400 for the rest.',
    },
    {
      kind: 'code',
      heading: 'Only names from the list',
      language: 'java',
      code: `private static final Set<String> SORT_FIELDS = Set.of("title", "year");

Sort orderFor(String field) {
    if (!SORT_FIELDS.contains(field)) {
        throw new BadRequestException("You can sort by title or year.");
    }
    return Sort.by(field, "id");
}`,
      caption: '`BadRequestException` is a small class of your own, with `@ResponseStatus(HttpStatus.BAD_REQUEST)` above it. So it becomes the answer 400. For the largest value first, you would write `Sort.by(field).descending().and(Sort.by("id"))`.',
    },
    {
      kind: 'code',
      heading: 'The wishes come from the address',
      language: 'java',
      code: `@RestController
public class BookListController {

    private final BookLister lister;

    public BookListController(BookLister lister) {
        this.lister = lister;
    }

    @GetMapping("/book-list")
    public BookPage list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return lister.list(page, size);
    }
}`,
      caption: 'You know `@RequestParam` from the lesson on controllers. The default values count when somebody opens `/book-list` without any wishes.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Why a record of your own?',
      body: 'You could give back the `Page` object itself. Spring warns about it in the output: the shape of that JSON is not promised, and may change with a new version.\n\nA small record such as `BookPage` is yours. The people who use your address can rely on it.',
    },
    {
      kind: 'text',
      heading: 'The hidden queries',
      body: 'The page works. But look at the output of the app when `spring.jpa.show-sql=true` is set. For 20 books you expect one query, and one more to count.\n\nInstead you see up to 22! Why?\n\nThe author is LAZY. That was a good choice. But the code then asks each book for the name of its author. Each time, Hibernate sends a small query.\n\nThis is the [[N+1 problem]]: **one** query for the list, plus **N** queries for its N rows. No error tells you about it. With ten books on your own computer you do not even feel it.',
    },
    {
      kind: 'code',
      heading: 'What the output shows',
      language: 'text',
      code: `Hibernate: select ... from books ... order by title, id ...
Hibernate: select count(...) from books ...
Hibernate: select ... from authors ... where id=?
Hibernate: select ... from authors ... where id=?
Hibernate: select ... from authors ... where id=?
...`,
      caption: 'Shortened, so that you see the pattern. Two useful queries, and then the same small one again and again. That is how you recognise it.',
    },
    {
      kind: 'sequence',
      heading: 'N+1 at work',
      intro: 'Three books by three authors. Count the messages to the database.',
      lanes: [
        { id: 'service', label: 'BookLister', icon: '📖', sub: 'your code' },
        { id: 'hibernate', label: 'Hibernate', icon: '🗄', sub: 'inside your app' },
        { id: 'db', label: 'PostgreSQL', icon: '🐘', sub: 'the database' },
      ],
      steps: [
        { from: 'service', to: 'hibernate', label: 'findAll(wanted)', note: 'You ask for a page of three books.' },
        { from: 'hibernate', to: 'db', label: 'select ... from books', note: 'Query number 1. This is the "1" in N+1.', tone: 'good' },
        { from: 'service', to: 'hibernate', label: 'book 1: getName()', note: 'The first book is turned into a record, and needs the name of its author.' },
        { from: 'hibernate', to: 'db', label: 'author 7?', note: 'Query number 2, for one single row.', tone: 'bad' },
        { from: 'service', to: 'hibernate', label: 'book 2: getName()', note: 'The next book has another author.' },
        { from: 'hibernate', to: 'db', label: 'author 9?', note: 'Query number 3.', tone: 'bad' },
        { from: 'service', to: 'hibernate', label: 'book 3: getName()', note: 'And again.' },
        { from: 'hibernate', to: 'db', label: 'author 4?', note: 'Query number 4. With 50 books, this would go on to 51.', tone: 'bad' },
      ],
    },
    {
      kind: 'text',
      heading: 'One walk instead of many',
      body: 'You know the cure from SQL: a join. It puts the book and its author into the same row.\n\nSpring Data offers two ways to say it:\n\n- a [[fetch join]] in your own `@Query`. You write `join fetch b.author`;\n- an [[entity graph]] above a query method. You write `@EntityGraph(attributePaths = "author")`, and Hibernate adds the join.\n\nThe field itself stays LAZY. Only this one method brings the author along, because only this one needs it.',
    },
    {
      kind: 'code',
      heading: 'Two ways to say it',
      language: 'java',
      code: `import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.Query;

public interface BookRepository extends JpaRepository<Book, Long> {

    // The same method as before, now with the authors
    @Override
    @EntityGraph(attributePaths = "author")
    Page<Book> findAll(Pageable pageable);

    // Your own query, with a fetch join
    @Query("select b from Book b join fetch b.author where b.year = :year")
    List<Book> findByYearWithAuthor(int year);
}`,
      caption: 'Take these two imports. There are others with the same names in `jakarta.persistence`, and those do not work here.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Pages and lists do not mix',
      body: 'Bringing **one** object along is fine: each book has one author, so 20 books are still 20 rows.\n\nBringing a **list** along is not. One author with 30 books becomes 30 rows. Then "20 rows" no longer means "20 authors". Hibernate has no good way out: it reads **all** rows and cuts the page in memory. You only see a warning in the output.\n\nInstead, load the page of authors first. Then load their books with one second query, such as `findByAuthorIdIn(ids)`. That makes two queries, however long the page is.',
    },
    {
      kind: 'summary',
      points: [
        'A list address answers with a page: `PageRequest.of(page, size, sort)`.',
        'The server sets a largest size and a list of allowed sort fields.',
        'End every sort with the id. Then no row is shown twice or never.',
        'N+1 means one query for a list and one more for each row. Print the SQL to see it.',
        'Repair it with `join fetch` or `@EntityGraph` on that one query. Do not combine lists and pages.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Sorting only by a field that has equal values.', why: 'The database may put equal rows in any order, and in another order for the next page. Users then see a book twice and miss another one.', fix: 'Always add the id as the last sort field.' },
    { mistake: 'Making the author EAGER to stop N+1.', why: 'With `findAll`, Hibernate still loads the books first and then each author on its own. You have the same queries, now everywhere.', fix: 'Use `join fetch` or `@EntityGraph` on the query that needs the authors.' },
    { mistake: 'Trusting that it is fast because it is fast on your computer.', why: 'Your database is next to your app and has ten rows. In real life there are more rows, and each query crosses a network.', fix: 'Count the queries. The number must not grow with the number of rows.' },
  ],
  realWorld: [
    'N+1 is one of the most common reasons why a page of a web shop is slow. The repair is often a single line.',
    'Public APIs have a largest page size too. Often you get at most 100 items per page, whatever you ask for.',
    'Very long lists often use another kind of paging: "20 books after this title". It stays fast on page 5,000, because nothing has to be skipped.',
  ],
  activities: [
    {
      kind: 'match',
      id: 'how-many-queries',
      title: 'Count the Queries',
      brief: 'The author is LAZY, and every book has a different author. How many queries does each piece of code send?',
      difficulty: 3,
      xp: 60,
      hints: ['Reading the title of a loaded book needs no query.', 'A `Page` needs a second query for the total.'],
      targets: [
        { id: 'one', label: 'One query' },
        { id: 'two', label: 'Two queries' },
        { id: 'many', label: 'One more for each book' },
      ],
      cards: [
        { id: 'c1', label: 'A list of 30 books. You read only the titles', targetId: 'one', wrongFeedback: 'The titles came with the list. Nobody asked for an author.' },
        { id: 'c2', label: 'A list of 30 books. You read the name of each author', targetId: 'many', wrongFeedback: 'Every author is loaded on its own, at the moment you ask for the name.' },
        { id: 'c3', label: 'A list with `join fetch b.author`. You read each name', targetId: 'one', wrongFeedback: 'The names came in the same rows as the books.' },
        { id: 'c4', label: 'The first of many pages, with `@EntityGraph` for the author', targetId: 'two', wrongFeedback: 'The authors come along, but a Page also wants to know the total.' },
        { id: 'c5', label: 'A page of authors, then all their books with `findByAuthorIdIn`, as a `List`', targetId: 'two', wrongFeedback: 'One query gets the authors, and one gets all the books. Suppose the total is not needed.' },
      ],
    },
    {
      kind: 'java',
      id: 'cut-a-page',
      title: 'Warm-Up: Three Small Sums',
      brief: 'Behind every page are three sums. Write them in plain Java, before Spring does them for you. There is no database in this lab.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Every page before this one is full. So multiply the number of the page by the size.',
        'Job 2 is one line: `return Math.clamp(size, 1, MAX_SIZE);`.',
        'For job 3, add `size - 1` before you divide, as in the lesson.',
        'Job 3 in full: `return (rows + size - 1) / size;`.',
      ],
      starter: [
        {
          name: 'Pages.java',
          source: `class Pages {
    static final int MAX_SIZE = 50;

    // 1. How many rows come before this page?
    //    Page 2 with size 10 has 20 rows before it.
    static int rowsBefore(int page, int size) {
        return 0;
    }

    // 2. Keep the size between 1 and MAX_SIZE.
    static int safeSize(int size) {
        return size;
    }

    // 3. How many pages do the rows fill? Round up.
    //    5 rows with size 2 fill 3 pages.
    static int pages(int rows, int size) {
        return rows / size;
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        // You do not need to change anything here.
        System.out.println("Rows before page 2: " + Pages.rowsBefore(2, 10));
        System.out.println("Somebody wants 1000 rows and gets " + Pages.safeSize(1000));
        System.out.println("5 rows with size 2 fill " + Pages.pages(5, 2) + " pages");
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'Pages.java',
          source: `class Pages {
    static final int MAX_SIZE = 50;

    // 1. How many rows come before this page?
    //    Page 2 with size 10 has 20 rows before it.
    static int rowsBefore(int page, int size) {
        return page * size;
    }

    // 2. Keep the size between 1 and MAX_SIZE.
    static int safeSize(int size) {
        return Math.clamp(size, 1, MAX_SIZE);
    }

    // 3. How many pages do the rows fill? Round up.
    //    5 rows with size 2 fill 3 pages.
    static int pages(int rows, int size) {
        return (rows + size - 1) / size;
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        // You do not need to change anything here.
        System.out.println("Rows before page 2: " + Pages.rowsBefore(2, 10));
        System.out.println("Somebody wants 1000 rows and gets " + Pages.safeSize(1000));
        System.out.println("5 rows with size 2 fill " + Pages.pages(5, 2) + " pages");
    }
}
`,
        },
      ],
      tests: [
        { id: 't1', description: 'Page 0 has no rows before it, and page 2 with size 10 has 20', assert: 'Check.same("0 and 20", Pages.rowsBefore(0, 10) + " and " + Pages.rowsBefore(2, 10))' },
        { id: 't2', description: 'The sizes 1000, 20 and 0 become 50, 20 and 1', assert: 'Check.same("50, 20, 1", Pages.safeSize(1000) + ", " + Pages.safeSize(20) + ", " + Pages.safeSize(0))' },
        { id: 't3', description: '5 rows with size 2 fill 3 pages', assert: 'Check.same(3, Pages.pages(5, 2))' },
        { id: 't4', description: '6 rows with size 2 fill 3 pages, not more', assert: 'Check.same(3, Pages.pages(6, 2))' },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'project',
      id: 'book-pages',
      title: 'Two Hundred Books, Page by Page',
      brief: '`GET /books` sends all 200 books at once, and asks the database 41 times. Make it answer in pages, with only a few queries.',
      difficulty: 4,
      xp: 150,
      folder: 'spring-paging',
      hints: [
        'In the controller, use `@RequestParam(defaultValue = "0") int page`. Do the same for `size` and `sort`, and hand all three to the service.',
        '`Math.clamp(size, 1, 50)` keeps the size in its range. `Sort.by(sort, "id")` sorts by the wish first, and then by the id.',
        'Check the name of the sort field before you make the `PageRequest`. Throw a `BadRequestException` when it is not `title` or `year`.',
        'To make the answer: `new BookPage(views, found.getNumber(), found.getSize(), found.getTotalElements(), found.getTotalPages())`. Here `found` is the `Page<Book>`, and `views` the list of its books as `BookView`.',
        'The repository can declare `findAll(Pageable pageable)` again, with `@EntityGraph(attributePaths = "author")` above it. It gives back a `Page<Book>`.',
      ],
      steps: [
        'Open the project. Run `LocalDatabase` and leave it running. Then run `LibraryApplication`.',
        'Open `http://localhost:8080/books`. Then look at the output of the app in your editor. Count the lines that ask for an author.',
        'Make a record `BookPage` with the parts `books` (a list of `BookView`), `page`, `size`, `totalBooks` and `totalPages`.',
        'Let `GET /books` take `page`, `size` and `sort` from the address. Without them, use page 0, size 20 and the sort field `title`. Answer with a `BookPage`.',
        'Protect it. A size above 50 becomes 50, and a size below 1 becomes 1. A page below 0 becomes 0.',
        'Allow only `title` and `year` for `sort`. Every other word gives 400. Use the `id` as the second sort field.',
        'Start the app again and open `/books?page=1&size=10&sort=year`. The books are right, but there is still one query for each author. Repair that in `BookRepository`.',
        'Look at the output once more. One request should send two queries. Then check your project here.',
      ],
      starter: [
        pom('library', ['jpa']),
        application('library'),
        localDatabase('library'),
        settings('\nspring.jpa.open-in-view=false\n'),
        { name: 'src/main/resources/schema.sql', source: booksWithAuthors },
        {
          name: 'src/main/resources/data.sql',
          source: `-- 40 authors and 200 books. The database makes up their names.
insert into authors (name)
select 'Author ' || n from generate_series(1, 40) as n;

insert into books (title, year, author_id)
select 'Book ' || lpad(n::text, 3, '0'), 1950 + n % 50, 1 + n % 40 from generate_series(1, 200) as n;
`,
        },
        author,
        authorRepository,
        pagingBook,
        { name: `${main}/BookRepository.java`, source: `package com.example.library;

import org.springframework.data.jpa.repository.JpaRepository;

public interface BookRepository extends JpaRepository<Book, Long> {

    // 3. Load the authors together with the books.
}
` },
        { name: `${main}/BookView.java`, source: `package com.example.library;

public record BookView(Long id, String title, int year, String author) {

    public static BookView of(Book book) {
        return new BookView(book.getId(), book.getTitle(), book.getYear(), book.getAuthor().getName());
    }
}
` },
        { name: `${main}/BadRequestException.java`, source: `package com.example.library;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

/** Becomes the answer 400. */
@ResponseStatus(HttpStatus.BAD_REQUEST)
public class BadRequestException extends RuntimeException {

    public BadRequestException(String message) {
        super(message);
    }
}
` },
        { name: `${main}/BookService.java`, source: `package com.example.library;

import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class BookService {

    private final BookRepository books;

    public BookService(BookRepository books) {
        this.books = books;
    }

    @Transactional(readOnly = true)
    public List<BookView> all() {
        // 2. Load only one page. Protect the size and the sort field.
        return books.findAll().stream().map(BookView::of).toList();
    }
}
` },
        { name: `${main}/BookController.java`, source: `package com.example.library;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class BookController {

    private final BookService service;

    public BookController(BookService service) {
        this.service = service;
    }

    @GetMapping("/books")
    public List<BookView> all() {
        // 1. Take page, size and sort from the address, and answer with a BookPage.
        return service.all();
    }
}
` },
      ],
      checks: [
        checkDatabase('library'),
        {
          name: `${tests}/PagingCheck.java`,
          source: `package com.example.library;

import static org.assertj.core.api.Assertions.assertThat;

import com.jayway.jsonpath.JsonPath;
import jakarta.persistence.EntityManagerFactory;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import org.hibernate.SessionFactory;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.context.ContextConfiguration;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

@SpringBootTest(properties = "spring.jpa.properties.hibernate.generate_statistics=true")
@AutoConfigureMockMvc
@ContextConfiguration(initializers = CheckDatabase.class)
class PagingCheck {

    @Autowired
    MockMvcTester app;
    @Autowired
    JdbcClient db;
    @Autowired
    EntityManagerFactory hibernate;

    /** 60 books by 60 authors, from only 3 years. The rows are not in the order of their ids. */
    @BeforeEach
    void sixtyBooks() {
        db.sql("truncate books, authors restart identity cascade").update();
        db.sql("insert into authors (name) select 'Writer ' || n from generate_series(1, 60) as n").update();
        db.sql("""
            insert into books (id, title, year, author_id) overriding system value
            select n, 'Title ' || lpad((61 - n)::text, 2, '0'), 2000 + n % 3, n from generate_series(1, 60) as n order by n * 37 % 61
            """).update();
    }

${expectHelper.slice(1)}
    /** The answer to a request that must work. */
    private String get(String address) {
        var answer = app.get().uri(address).exchange();
        expect("GET " + address, 200, answer);
        String json = new String(answer.getResponse().getContentAsByteArray(), StandardCharsets.UTF_8);
        assertThat(json.startsWith("{") && JsonPath.<List<Object>>read(json, "$..books").size() > 0)
            .withFailMessage("GET " + address + " should answer with a BookPage: JSON that begins with { and has a part called books with rows in it. It begins with: " + json.substring(0, Math.min(60, json.length()))).isTrue();
        return json;
    }

    private Integer number(String json, String name) {
        var found = JsonPath.<List<Integer>>read(json, "$.." + name);
        return found.isEmpty() ? null : found.getFirst();
    }

    @Test
    void answersWithOnePage() {
        var answer = get("/books?page=1&size=10&sort=title");
        assertThat(JsonPath.<List<String>>read(answer, "$.books[*].title")).as("the titles on page 1 with size 10").hasSize(10).startsWith("Title 11", "Title 12").endsWith("Title 20");
        assertThat(JsonPath.<List<String>>read(answer, "$.books[*].author")).as("the authors on page 1").startsWith("Writer 50", "Writer 49");
    }

    @Test
    void tellsTheNumbers() {
        var answer = get("/books?page=1&size=25");
        assertThat(number(answer, "page")).as("page, for GET /books?page=1&size=25").isEqualTo(1);
        assertThat(number(answer, "size")).as("size, for GET /books?page=1&size=25").isEqualTo(25);
        assertThat(number(answer, "totalBooks")).as("totalBooks, with 60 books in the table").isEqualTo(60);
        assertThat(number(answer, "totalPages")).as("totalPages, for 60 books and size 25").isEqualTo(3);
    }

    @Test
    void worksWithoutWishes() {
        var titles = JsonPath.<List<String>>read(get("/books"), "$.books[*].title");
        assertThat(titles).as("GET /books without page, size and sort: 20 books, sorted by title").hasSize(20).startsWith("Title 01", "Title 02");
    }

    @Test
    void limitsTheSize() {
        assertThat(JsonPath.<List<String>>read(get("/books?size=1000"), "$.books[*].title")).as("the number of books for size=1000").hasSize(50);
        assertThat(JsonPath.<List<String>>read(get("/books?size=0"), "$.books[*].title")).as("the number of books for size=0").hasSize(1);
        assertThat(number(get("/books?page=-3"), "page")).as("the page for page=-3").isZero();
    }

    @Test
    void keepsAStableOrder() {
        List<Integer> ids = new ArrayList<>();
        for (int page = 0; page < 9; page++) ids.addAll(JsonPath.<List<Integer>>read(get("/books?sort=year&size=7&page=" + page), "$.books[*].id"));
        var expected = db.sql("select id from books order by year, id").query(Integer.class).list();
        assertThat(ids).as("the ids on all pages with sort=year, books of the same year sorted by id").isEqualTo(expected);
    }

    @Test
    void refusesOtherSortFields() {
        expect("GET /books?sort=price, a field that does not exist", 400, app.get().uri("/books?sort=price").exchange());
        expect("GET /books?sort=author.id, a field that is not on the list", 400, app.get().uri("/books?sort=author.id").exchange());
    }

    @Test
    void sendsFewQueries() {
        get("/books?size=5");
        var count = hibernate.unwrap(SessionFactory.class).getStatistics();
        count.clear();
        get("/books?size=30");
        assertThat(count.getPrepareStatementCount()).as("the number of queries for a page of 30 books (one for the page, one for the total)").isBetween(1L, 3L);
    }
}
`,
        },
      ],
      tests: [
        { id: 'answersWithOnePage', description: '`GET /books?page=1&size=10&sort=title` answers with the right ten books' },
        { id: 'tellsTheNumbers', description: 'The answer has `page`, `size`, `totalBooks` and `totalPages`' },
        { id: 'worksWithoutWishes', description: '`GET /books` alone gives the first 20 books by title' },
        { id: 'limitsTheSize', description: 'The size stays between 1 and 50, and the page is never below 0' },
        { id: 'keepsAStableOrder', description: 'All pages together show every book once, in a stable order' },
        { id: 'refusesOtherSortFields', description: 'Other sort fields give 400' },
        { id: 'sendsFewQueries', description: 'A page of 30 books needs only a few queries' },
      ],
      solution: [
        { name: `${main}/BookPage.java`, source: `package com.example.library;

import java.util.List;

public record BookPage(List<BookView> books, int page, int size, long totalBooks, int totalPages) {
}
` },
        { name: `${main}/BookRepository.java`, source: `package com.example.library;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BookRepository extends JpaRepository<Book, Long> {

    @Override
    @EntityGraph(attributePaths = "author")
    Page<Book> findAll(Pageable pageable);
}
` },
        { name: `${main}/BookService.java`, source: `package com.example.library;

import java.util.List;
import java.util.Set;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class BookService {

    private static final int MAX_SIZE = 50;
    private static final Set<String> SORT_FIELDS = Set.of("title", "year");

    private final BookRepository books;

    public BookService(BookRepository books) {
        this.books = books;
    }

    @Transactional(readOnly = true)
    public BookPage page(int page, int size, String sort) {
        if (!SORT_FIELDS.contains(sort)) {
            throw new BadRequestException("You can sort by title or year.");
        }
        Pageable wanted = PageRequest.of(Math.max(page, 0), Math.clamp(size, 1, MAX_SIZE), Sort.by(sort, "id"));
        Page<Book> found = books.findAll(wanted);
        List<BookView> views = found.getContent().stream().map(BookView::of).toList();
        return new BookPage(views, found.getNumber(), found.getSize(), found.getTotalElements(), found.getTotalPages());
    }
}
` },
        { name: `${main}/BookController.java`, source: `package com.example.library;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class BookController {

    private final BookService service;

    public BookController(BookService service) {
        this.service = service;
    }

    @GetMapping("/books")
    public BookPage all(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "title") String sort) {
        return service.page(page, size, sort);
    }
}
` },
      ],
      solutionAfterAttempts: 4,
    },
    {
      kind: 'quiz',
      id: 'quiz',
      title: 'Pages and Hidden Queries',
      brief: 'Choose safe pages, and count the queries.',
      difficulty: 3,
      xp: 90,
      hints: ['The first page has the number 0.', 'A number of queries that grows with the rows is a warning sign.'],
      passThreshold: 0.75,
      questions: [
        {
          id: 'q1', type: 'choice', style: 'concept', prompt: 'Which rows does `PageRequest.of(2, 10)` ask for?',
          options: [
            { id: 'a', text: 'Rows 11 to 20', feedback: 'That is page 1. Counting starts at page 0.' },
            { id: 'b', text: 'Rows 21 to 30' },
            { id: 'c', text: 'Rows 2 to 10', feedback: 'The first number is the page, not a row.' },
          ],
          correct: ['b'], explanation: 'Pages 0 and 1 hold the first 20 rows. So page 2 begins with row 21.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario', prompt: 'Users say: "Some films are on page 1 and again on page 2." The list is sorted by year. What do you change?',
          options: [
            { id: 'a', text: 'Make the pages bigger', feedback: 'The same thing then happens at other places in the list.' },
            { id: 'b', text: 'Load all films, and cut the pages in Java', feedback: 'That loads the whole table for every request.' },
            { id: 'c', text: 'Sort by year, and then by id' },
          ],
          correct: ['c'], explanation: 'Films of the same year had no fixed order. The id makes every place in the list clear.',
        },
        {
          id: 'q3', type: 'fill', style: 'predict-output', prompt: 'A LAZY author, 25 books, and 25 different authors. The code loads the books with `findAll()` and prints the name of each author. How many queries are sent?',
          accept: ['26', '26 queries'], explanation: 'One query for the books, and one for each of the 25 authors. This is N+1.',
        },
        {
          id: 'q4', type: 'fill', style: 'fill-gap', prompt: 'This query should bring the author along. Which word is missing?', codeLanguage: 'java',
          code: `@Query("select b from Book b join ____ b.author")
List<Book> findAllWithAuthor();`,
          accept: ['fetch'], explanation: 'Without `fetch`, the join only helps to search. The authors would still be loaded one by one.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario', prompt: 'You need 20 authors per page, each with the list of their books. What is a good plan?',
          options: [
            { id: 'a', text: 'Load the page of authors, then all their books with one second query' },
            { id: 'b', text: 'Use a fetch join for the list, together with the page', feedback: 'Hibernate then reads all rows and cuts the page in memory.' },
            { id: 'c', text: 'Ask for the books of each author in a loop', feedback: 'That is N+1, written by hand.' },
          ],
          correct: ['a'], explanation: 'Two queries, for any size of page. The database cuts the page, and nothing is loaded for nothing.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept', prompt: 'Why does the server need a list of allowed sort fields?',
          options: [
            { id: 'a', text: 'Because a database can sort by text only', feedback: 'It can sort numbers and dates too.' },
            { id: 'b', text: 'Because the word comes from outside and can name anything' },
            { id: 'c', text: 'Because sorting is only allowed once', feedback: 'You can sort by as many fields as you like.' },
          ],
          correct: ['b'], explanation: 'An unknown name gives an error. A hidden field gives away its order. So only known names may pass.',
        },
      ],
    },
  ],
  masteryRequires: ['book-pages', 'quiz'],
};

/* ================================================================== */
/* spring.transactions                                                  */
/* ================================================================== */

const lendingBook = (done: boolean) => `package com.example.library;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
${done ? 'import jakarta.persistence.Version;\n' : ''}
@Entity
@Table(name = "books")
public class Book {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;

    private int copies;

${done ? `    @Version
    private long version;
` : '    // 3. Add the version here. The table already has the column "version".\n'}
    protected Book() {
    }

    public void takeCopy() {
        if (copies == 0) {
            throw new NotPossibleException("There is no free copy of " + title);
        }
        copies = copies - 1;
    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public int getCopies() {
        return copies;
    }
}
`;

const lendingService = (done: boolean) => `package com.example.library;

import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Service;
${done ? 'import org.springframework.transaction.annotation.Transactional;\n' : ''}
@Service
public class LoanService {

    private final BookRepository books;
    private final MemberRepository members;
    private final LoanRepository loans;

    public LoanService(BookRepository books, MemberRepository members, LoanRepository loans) {
        this.books = books;
        this.members = members;
        this.loans = loans;
    }

${done ? '    @Transactional\n' : '    // 1. All of this must happen together, or not at all.\n'}    public LoanView lend(Long bookId, Long memberId) {
        Book book = books.findById(bookId)
            .orElseThrow(() -> new NotFoundException("There is no book " + bookId));
        book.takeCopy();
        books.save(book);

        Member member = members.findById(memberId)
            .orElseThrow(() -> new NotFoundException("There is no member " + memberId));
        member.payPoint();
        members.save(member);

        Loan loan = loans.save(new Loan(bookId, memberId));
        return new LoanView(loan.getId(), bookId, memberId);
    }

${done ? '    @Transactional\n' : '    // 2. If one book cannot be lent, none of them is.\n'}    public List<LoanView> lendMany(List<Long> bookIds, Long memberId) {
        List<LoanView> result = new ArrayList<>();
        for (Long bookId : bookIds) {
            result.add(lend(bookId, memberId));
        }
        return result;
    }
}
`;

const lendingErrors = (done: boolean) => `package com.example.library;

import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
${done ? 'import org.springframework.dao.OptimisticLockingFailureException;\n' : ''}import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class ErrorAnswers {

    @ExceptionHandler
    public ProblemDetail notPossible(NotPossibleException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, e.getMessage());
    }
${done ? `
    @ExceptionHandler
    public ProblemDetail tooLate(OptimisticLockingFailureException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, "Somebody else was faster. Please try again.");
    }
` : `
    // 4. Answer 409 when two people were busy with the same book.
`}}
`;

const transactions: Lesson = {
  estimatedMinutes: 75,
  objectives: [
    { id: 'o1', text: 'Make several changes succeed or fail together with `@Transactional`.' },
    { id: 'o2', text: 'Say which exceptions undo the changes, and which do not.' },
    { id: 'o3', text: 'Explain why the annotation does nothing when a method calls its neighbour.' },
    { id: 'o4', text: 'Stop lost updates with `@Version`, and answer 409.' },
    { id: 'o5', text: 'Say when a lock is the better choice, and what does not belong in a transaction.' },
  ],
  newTerms: [
    { term: 'roll back', plain: 'Undo everything that the transaction changed so far.' },
    { term: 'unchecked exception', plain: 'An exception that Java does not make you handle: every RuntimeException, such as your own NotPossibleException.' },
    { term: 'proxy', plain: 'An object that stands in front of yours. It gets the call first, does something extra, and then calls yours.' },
    { term: 'lost update', plain: 'Two people read the same value and both write a new one. The second write wipes out the first.' },
    { term: 'version', plain: 'A number in the row that goes up with every change. It shows whether somebody was faster.' },
    { term: 'lock', plain: 'A sign on a row that says: "I am working on this." Others who want to change it have to wait.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Moving house with a list',
      intro: 'You sell your old flat and buy a new one. A lawyer has both contracts on the desk. Either both are signed today, or none is.',
      pairs: [
        { icon: '📑', everyday: 'Two contracts that belong together', idea: 'Several changes in one transaction' },
        { icon: '🖊', everyday: 'The last signature, which makes everything count', idea: 'COMMIT: the changes are now real' },
        { icon: '🗑', everyday: 'One party walks away, so all papers go in the bin', idea: 'The changes [[roll back]]' },
        { icon: '🛎', everyday: 'The front desk, which opens the file before you come in and closes it after you', idea: 'The [[proxy]] that Spring puts in front of your service' },
        { icon: '🔢', everyday: '"This contract is copy 3. You signed copy 2."', idea: 'The [[version]] of a row' },
      ],
      limits: 'A lawyer takes hours. A transaction should last for a few milliseconds, because others may be waiting for the same rows.',
    },
    {
      kind: 'text',
      heading: 'Half a loan',
      body: 'Lending a book takes three changes:\n\n- the book has one copy less;\n- the member pays one loan point;\n- a new row goes into the table loans.\n\nNow suppose the member has no points left. The second step fails with an exception. But the first change is already in the database! The copy is gone, and nobody has it.\n\nThe reason is this. Without any annotation, each `save` is a transaction of its own. It is finished before the next line runs.',
    },
    {
      kind: 'code',
      heading: 'One word makes it whole',
      language: 'java',
      code: `@Service
public class LendingDesk {

    private final BookRepository books;
    private final MemberRepository members;
    private final LoanRepository loans;

    public LendingDesk(BookRepository books, MemberRepository members, LoanRepository loans) {
        this.books = books;
        this.members = members;
        this.loans = loans;
    }

    @Transactional
    public void lend(Long bookId, Long memberId) {
        Book book = books.findById(bookId).orElseThrow();
        book.takeCopy();

        Member member = members.findById(memberId).orElseThrow();
        member.payPoint();                       // may throw

        loans.save(new Loan(bookId, memberId));
    }
}`,
      caption: 'Spring starts a transaction before the method, and commits after it. If an exception leaves the method, everything is undone.',
    },
    {
      kind: 'text',
      heading: 'Where did save go?',
      body: 'Look again: there is no `books.save(book)`.\n\nInside a transaction, Hibernate remembers every entity that it loaded for you. At the end, it compares them with how they were. For each one that changed, it sends an UPDATE.\n\nSo a loaded entity needs no `save`. A **new** object still does, because Hibernate has never seen it. An extra `save` does no harm.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Put it on the service',
      body: 'A service method is one complete action, such as "lend a book". That is exactly what should happen together.\n\nUse `@Transactional(readOnly = true)` for methods that only read. Hibernate then has less to remember and to compare. It is also a promise to the people who read your code.',
    },
    {
      kind: 'text',
      heading: 'Not every exception undoes the work',
      body: 'This rule surprises many people:\n\n- An [[unchecked exception]] leaves the method: Spring will [[roll back]].\n- A checked exception leaves the method, such as `IOException`: Spring **commits**!\n\nAn exception "leaves" a method when nobody catches it inside. A checked exception is one that you must declare with `throws`. For those, say it yourself: `@Transactional(rollbackFor = Exception.class)`.\n\nThe easiest way is to let your own exceptions extend `RuntimeException`. Then the normal rule does what you expect.\n\nThere is one more trap. When you catch the exception inside the method, Spring never hears about it. The method ends normally, and Spring commits.',
    },
    {
      kind: 'code',
      heading: 'A checked exception must be named',
      language: 'java',
      code: `import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

@Transactional(rollbackFor = IOException.class)
public void importBooks(Path file) throws IOException {
    for (String title : Files.readAllLines(file)) {
        saveBook(title);
    }
}

void saveBook(String title) {
    // saves one row
}`,
      caption: 'Without `rollbackFor`, an error in the middle of the file would leave half of the books in the table.',
    },
    {
      kind: 'code',
      heading: 'Caught inside, so nobody hears about it',
      language: 'java',
      code: `@Service
public class QuietDesk {

    private final BookRepository books;

    public QuietDesk(BookRepository books) {
        this.books = books;
    }

    @Transactional
    public void lend(Long bookId, Member member) {
        books.findById(bookId).orElseThrow().takeCopy();
        try {
            member.payPoint();              // throws: no points left
        } catch (NotPossibleException e) {
            System.out.println("Sorry");    // the method goes on, and ends normally
        }
    }
}`,
      caption: 'This is the trap. Spring sees a method that ended well, so it commits. The copy is gone, and nobody paid for it.',
    },
    {
      kind: 'trace',
      heading: 'Who starts the transaction?',
      intro: 'Your class contains no code that starts one. Spring puts another object in front of it: a [[proxy]]. This is the idea in plain Java.',
      language: 'java',
      code: `class Desk {
    void lend(String title) {
        System.out.println("lend " + title);
    }
    void lendTwo() {
        lend("Emil");
        lend("Momo");
    }
}
class DeskProxy extends Desk {
    Desk real = new Desk();
    void lend(String title) {
        System.out.println("BEGIN");
        real.lend(title);
        System.out.println("COMMIT");
    }
    void lendTwo() {
        real.lendTwo();
    }
}

Desk desk = new DeskProxy();
desk.lend("Heidi");
desk.lendTwo();`,
      steps: [
        { line: 21, say: 'Spring gives your controller the proxy, not your own object. It fits, because it is a Desk too.', vars: { desk: 'DeskProxy → Desk' } },
        { line: 22, say: 'The controller calls `lend`. The call arrives at the proxy.', vars: { desk: 'DeskProxy → Desk' } },
        { line: 13, say: 'The method `lend` has the annotation. So the proxy starts a transaction.', vars: { title: '"Heidi"' }, out: 'BEGIN' },
        { line: 3, say: 'Then it calls your real method.', vars: { title: '"Heidi"' }, out: 'lend Heidi' },
        { line: 15, say: 'No exception came out, so the proxy commits.', vars: { title: '"Heidi"' }, out: 'COMMIT' },
        { line: 23, say: 'Now `lendTwo`. It has no annotation, so the proxy only passes the call on.', vars: { desk: 'DeskProxy → Desk' } },
        { line: 6, say: 'Your object calls its own `lend`. This call stays inside the object and never meets the proxy. No BEGIN!', out: 'lend Emil' },
        { line: 7, say: 'The same again. If this one failed, the first book would stay lent.', out: 'lend Momo' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Calling your neighbour does nothing special',
      body: 'When a method calls another method of the **same** class, the annotation on that other method is ignored. There is no error and no warning.\n\nSo put `@Transactional` on the method that is called from outside. When it calls others, they all run in the same transaction.\n\nTwo more rules come from the proxy. It cannot do its work for `private` methods. And it does nothing for objects that you made yourself with `new`.',
    },
    {
      kind: 'text',
      heading: 'Two people, one copy',
      body: 'A transaction gives you all or nothing. But it does not stop two people from working at the same moment.\n\nMia and Tom both want the last copy. Both requests read "1 copy". Both work out 1 - 1 = 0, and both write 0. Now there are two loans for one book.\n\nThis is a [[lost update]]. The `if (copies == 0)` in your code did not help. Both looked before anyone had written.',
    },
    {
      kind: 'code',
      heading: 'A version number for each row',
      language: 'java',
      code: `@Entity
@Table(name = "shelf_books")
public class ShelfBook {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private int copies;

    @Version
    private long version;
}`,
      caption: 'The table needs the column too: `version bigint not null default 0`. Import `jakarta.persistence.Version`. You never change this field yourself.',
    },
    {
      kind: 'sequence',
      heading: 'The slower one finds out',
      intro: 'With `@Version`, Hibernate adds the version to every UPDATE. Watch what happens to Tom.',
      lanes: [
        { id: 'mia', label: 'Mia\'s request', icon: '👩' },
        { id: 'db', label: 'The row of the book', icon: '🐘', sub: 'copies 1, version 5' },
        { id: 'tom', label: 'Tom\'s request', icon: '👨' },
      ],
      steps: [
        { from: 'db', to: 'mia', label: 'copies 1, version 5', note: 'Mia\'s request reads the book.' },
        { from: 'db', to: 'tom', label: 'copies 1, version 5', note: 'Tom\'s request reads the same values a moment later.' },
        { from: 'mia', to: 'db', label: 'set 0, version 6 where version = 5', note: 'The row still has version 5. So one row changes. Now it has 0 copies and version 6.', tone: 'good' },
        { from: 'tom', to: 'db', label: 'set 0, version 6 where version = 5', note: 'There is no row with version 5 any more. The database says: 0 rows changed.', tone: 'bad' },
        { from: 'tom', label: 'exception', note: 'Hibernate sees the 0 and throws an exception. Spring rolls back all of Tom\'s changes, also his loan.' },
        { from: 'tom', label: '409 Conflict', note: 'Your exception handler turns it into a clear answer: "Somebody else was faster."', tone: 'good' },
      ],
    },
    {
      kind: 'code',
      heading: 'An honest answer for the slower one',
      language: 'java',
      code: `import org.springframework.dao.OptimisticLockingFailureException;

@RestControllerAdvice
public class ConflictAnswers {

    @ExceptionHandler
    public ProblemDetail tooLate(OptimisticLockingFailureException e) {
        return ProblemDetail.forStatusAndDetail(
            HttpStatus.CONFLICT, "Somebody else was faster. Please try again.");
    }
}`,
      caption: 'Without this, the user gets a 500, as if your app were broken. But it did its job. The long name has a reason: a version is called "optimistic locking". It hopes that nobody else comes.',
    },
    {
      kind: 'text',
      heading: 'The other way: wait in line',
      body: 'A version is right when people rarely want the same row. The slower one has to try again, and that is fine.\n\nSometimes many people want the same row all the time, such as tickets for a famous concert. Then most of them would fail. Here a [[lock]] is better. The first request marks the row. The others wait, and read it only when the first one is done.\n\nWith Spring Data you put `@Lock` on a query method. The lock ends with the transaction. So the method must be called inside one.',
    },
    {
      kind: 'code',
      heading: 'A query that locks the row',
      language: 'java',
      code: `import org.springframework.data.jpa.repository.Query;

public interface TicketRepository extends JpaRepository<Book, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select b from Book b where b.id = :id")
    Optional<Book> findAndLock(Long id);
}`,
      caption: '`PESSIMISTIC_WRITE` is the opposite of optimistic. It expects that others will come, and locks the row before it writes. Hibernate adds `for update` or a similar ending to the SELECT.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Keep slow things outside',
      body: 'A transaction holds a database connection, and often locks. An app has only a few connections: ten, if you change nothing.\n\nSo do not send an email or ask another server inside a transaction. If that server needs 20 seconds, ten requests are enough to block your whole app.\n\nThere is a second reason. An email cannot be undone. If the transaction fails afterwards, the user has a message about a loan that does not exist. Do the database work first, and the rest after it.',
    },
    {
      kind: 'summary',
      points: [
        '`@Transactional` on a service method makes all its changes count together, or not at all.',
        'Unchecked exceptions undo the changes. Checked ones do not, unless you use `rollbackFor`.',
        'A proxy starts the transaction. A call from the same class does not go through it.',
        '`@Version` notices that somebody was faster. Answer that with 409.',
        'Keep transactions short: no emails and no requests to other servers inside.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Putting `@Transactional` on a helper method, and calling it from the same class.', why: 'The call stays inside the object. The proxy, which starts transactions, never sees it.', fix: 'Put the annotation on the method that the controller calls.' },
    { mistake: 'Catching the exception inside the method and going on.', why: 'Spring only sees that the method ended normally. So it commits the half of the work that was done.', fix: 'Let the exception leave the method. Turn it into an answer in the exception handler.' },
    { mistake: 'Believing that `@Transactional` alone stops two people from taking the last copy.', why: 'Both transactions can read the same old value. All or nothing does not mean one after the other.', fix: 'Add `@Version` to the entity, or lock the row when you read it.' },
  ],
  realWorld: [
    'Sending money is the classic example. Taking it from one account and adding it to another must never be done by half.',
    'Wikipedia has the same problem as Mia and Tom: two people edit one page. The slower one sees that the page has changed.',
    'Interviewers like to ask why a call inside the same class ignores `@Transactional`. You have seen the reason, line by line.',
  ],
  activities: [
    {
      kind: 'match',
      id: 'commit-or-undo',
      title: 'Does It Stay?',
      brief: 'Each card tells what happens in a service method after its first change to the database. Is that change still there at the end?',
      difficulty: 3,
      xp: 60,
      hints: ['Ask two questions. Did a transaction start? Did an unchecked exception leave the method?', 'Without a transaction around the method, every `save` counts at once.'],
      targets: [
        { id: 'stays', label: 'The change stays' },
        { id: 'undone', label: 'The change is undone' },
      ],
      cards: [
        { id: 'c1', label: 'With @Transactional: a RuntimeException leaves the method', targetId: 'undone', wrongFeedback: 'This is the normal case: unchecked exceptions undo everything.' },
        { id: 'c2', label: 'With @Transactional: an IOException leaves the method', targetId: 'stays', wrongFeedback: 'IOException is a checked exception. Without `rollbackFor`, Spring commits.' },
        { id: 'c3', label: 'With @Transactional: the exception is caught inside the method', targetId: 'stays', wrongFeedback: 'Spring sees a method that ended normally.' },
        { id: 'c4', label: 'Without any annotation: a RuntimeException leaves the method', targetId: 'stays', wrongFeedback: 'The first `save` was a transaction of its own, and it is finished.' },
        { id: 'c5', label: 'With rollbackFor = Exception.class: an IOException leaves the method', targetId: 'undone', wrongFeedback: 'Here the checked exception was named, so it counts too.' },
        { id: 'c6', label: 'With @Transactional and @Version: somebody else was faster', targetId: 'undone', wrongFeedback: 'Hibernate throws an unchecked exception, so all changes of the slower one go.' },
      ],
    },
    {
      kind: 'java',
      id: 'who-was-faster',
      title: 'Warm-Up: Who Was Faster?',
      brief: 'Build the idea of `@Version` yourself. This is a model in plain Java: one object plays the row of a book, and two people want to change it.',
      difficulty: 1,
      xp: 50,
      hints: [
        'For job 1, compare the two numbers: `if (version != readVersion) { ... }`. Inside, write `return false;`.',
        'Job 2 is one line: `version = version + 1;`.',
        'For job 3, `tomSaved` is false when Tom was too slow. So write `if (!tomSaved) { ... }` and print inside.',
      ],
      starter: [
        {
          name: 'BookRow.java',
          source: `class BookRow {
    int copies = 1;
    int version = 5;

    /** Somebody has read the row, and saw readVersion. Now they want to write newCopies. */
    boolean save(int newCopies, int readVersion) {
        // 1. Does the row have another version than readVersion by now?
        //    Then somebody was faster: give back false, and change nothing.

        copies = newCopies;
        // 2. The row has changed. So make its version one higher.

        return true;
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        BookRow row = new BookRow();

        // Mia and Tom both read the row at the same moment.
        int miaSaw = row.version;
        int tomSaw = row.version;

        boolean miaSaved = row.save(0, miaSaw);
        boolean tomSaved = row.save(0, tomSaw);
        System.out.println("Mia saved: " + miaSaved);
        System.out.println("Tom saved: " + tomSaved);

        // 3. If Tom could not save, print: 409 Somebody else was faster
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'BookRow.java',
          source: `class BookRow {
    int copies = 1;
    int version = 5;

    /** Somebody has read the row, and saw readVersion. Now they want to write newCopies. */
    boolean save(int newCopies, int readVersion) {
        // 1. Does the row have another version than readVersion by now?
        //    Then somebody was faster: give back false, and change nothing.
        if (version != readVersion) {
            return false;
        }

        copies = newCopies;
        // 2. The row has changed. So make its version one higher.
        version = version + 1;

        return true;
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        BookRow row = new BookRow();

        // Mia and Tom both read the row at the same moment.
        int miaSaw = row.version;
        int tomSaw = row.version;

        boolean miaSaved = row.save(0, miaSaw);
        boolean tomSaved = row.save(0, tomSaw);
        System.out.println("Mia saved: " + miaSaved);
        System.out.println("Tom saved: " + tomSaved);

        // 3. If Tom could not save, print: 409 Somebody else was faster
        if (!tomSaved) {
            System.out.println("409 Somebody else was faster");
        }
    }
}
`,
        },
      ],
      tests: [
        { id: 't1', description: 'Saving raises the version from 5 to 6', assert: '{ BookRow row = new BookRow(); row.save(0, 5); return Check.same("version 6", "version " + row.version); }' },
        { id: 't2', description: 'The first person can save', assert: `{ BookRow row = new BookRow(); boolean saved = row.save(0, 5); return ${found('saved', 'the first person saved', 'the first person was refused')}; }` },
        { id: 't3', description: 'The second person, who still has version 5, is refused', assert: `{ BookRow row = new BookRow(); row.save(0, 5); boolean saved = row.save(0, 5); return ${found('!saved', 'the second person was refused', 'the second person saved too')}; }` },
        { id: 't4', description: 'A refused person changes nothing', assert: '{ BookRow row = new BookRow(); row.save(7, 5); row.save(3, 5); return Check.same("7 copies", row.copies + " copies"); }' },
        { id: 't5', description: 'The program prints that somebody else was faster', assert: printsLine('409', '409 Somebody else was faster') },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'project',
      id: 'last-copy',
      title: 'The Last Copy',
      brief: 'This library loses copies when something goes wrong, and lends one copy to two people. Repair both.',
      difficulty: 4,
      xp: 150,
      folder: 'spring-transactions',
      hints: [
        'Import `org.springframework.transaction.annotation.Transactional`. It goes above the method, in `LoanService`.',
        '`lendMany` calls `lend` in the same class. So the annotation on `lend` does not help there. `lendMany` needs its own.',
        'The new field in `Book` is `@Version private long version;` with the import `jakarta.persistence.Version`.',
        'The new method in `ErrorAnswers` looks like the first one. It takes an `OptimisticLockingFailureException` from `org.springframework.dao`.',
      ],
      steps: [
        'Open the project. Run `LocalDatabase` and leave it running. Then run `LibraryApplication`.',
        'Open `http://localhost:8080/books`. Momo has 3 copies. Now send `POST /loans` with the JSON `{"bookId": 1, "memberId": 2}`. Member 2 has no points, so the answer is 409.',
        'Load `/books` again. Momo has only 2 copies, but there is no loan! Repair the method `lend` in `LoanService`.',
        '`POST /loans/many` lends several books at once. When one of them is not free, no book may be lent, and no point may be paid. Repair `lendMany` too.',
        'Two people can still get the same last copy. Add a version to `Book`. The table already has the column `version`.',
        'The slower person now gets a 500. In `ErrorAnswers`, answer 409 instead, with a message that helps.',
        'Start the app again. Repeat step 2: the copies must stay as they were.',
        'Check your project here. The check lets two people ask at the same moment, which is hard to do by hand.',
      ],
      starter: [
        pom('library', ['jpa']),
        application('library'),
        localDatabase('library'),
        settings('\nspring.jpa.open-in-view=false\n'),
        {
          name: 'src/main/resources/schema.sql',
          source: `-- The tables start fresh every time the app starts. This is for practice only.
drop table if exists loans;
drop table if exists members;
drop table if exists books;

create table books (
  id      bigint generated always as identity primary key,
  title   varchar(200) not null,
  copies  int not null,
  version bigint not null default 0
);

create table members (
  id     bigint generated always as identity primary key,
  name   varchar(100) not null,
  points int not null
);

create table loans (
  id        bigint generated always as identity primary key,
  book_id   bigint not null references books (id),
  member_id bigint not null references members (id)
);
`,
        },
        {
          name: 'src/main/resources/data.sql',
          source: `insert into books (title, copies) values ('Momo', 3), ('Heidi', 1), ('Emil', 0);

insert into members (name, points) values ('Mia', 5), ('Tom', 0), ('Ada', 5);
`,
        },
        notFound,
        { name: `${main}/NotPossibleException.java`, source: `package com.example.library;

/** The request is fine, but it does not fit the state of the library right now. */
public class NotPossibleException extends RuntimeException {

    public NotPossibleException(String message) {
        super(message);
    }
}
` },
        { name: `${main}/ErrorAnswers.java`, source: lendingErrors(false) },
        { name: `${main}/Book.java`, source: lendingBook(false) },
        { name: `${main}/Member.java`, source: `package com.example.library;

import jakarta.persistence.Entity;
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

    private String name;

    private int points;

    protected Member() {
    }

    /** Every loan costs one point. */
    public void payPoint() {
        if (points == 0) {
            throw new NotPossibleException(name + " has no loan points left");
        }
        points = points - 1;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public int getPoints() {
        return points;
    }
}
` },
        { name: `${main}/Loan.java`, source: `package com.example.library;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "loans")
public class Loan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long bookId;

    private Long memberId;

    protected Loan() {
    }

    public Loan(Long bookId, Long memberId) {
        this.bookId = bookId;
        this.memberId = memberId;
    }

    public Long getId() {
        return id;
    }

    public Long getBookId() {
        return bookId;
    }

    public Long getMemberId() {
        return memberId;
    }
}
` },
        ...['Book', 'Member', 'Loan'].map((name): JavaFile => ({ name: `${main}/${name}Repository.java`, source: `package com.example.library;

import org.springframework.data.jpa.repository.JpaRepository;

public interface ${name}Repository extends JpaRepository<${name}, Long> {
}
` })),
        { name: `${main}/LoanView.java`, source: `package com.example.library;

public record LoanView(Long id, Long bookId, Long memberId) {
}
` },
        { name: `${main}/BookView.java`, source: `package com.example.library;

public record BookView(Long id, String title, int copies) {
}
` },
        { name: `${main}/NewLoan.java`, source: `package com.example.library;

public record NewLoan(Long bookId, Long memberId) {
}
` },
        { name: `${main}/ManyLoans.java`, source: `package com.example.library;

import java.util.List;

public record ManyLoans(List<Long> bookIds, Long memberId) {
}
` },
        { name: `${main}/LoanService.java`, source: lendingService(false) },
        { name: `${main}/LoanController.java`, source: `package com.example.library;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class LoanController {

    private final LoanService service;
    private final BookRepository books;

    public LoanController(LoanService service, BookRepository books) {
        this.service = service;
        this.books = books;
    }

    /** To look at the copies while you work. */
    @GetMapping("/books")
    public List<BookView> all() {
        return books.findAll().stream()
            .map(b -> new BookView(b.getId(), b.getTitle(), b.getCopies()))
            .toList();
    }

    @PostMapping("/loans")
    @ResponseStatus(HttpStatus.CREATED)
    public LoanView lend(@RequestBody NewLoan wanted) {
        return service.lend(wanted.bookId(), wanted.memberId());
    }

    @PostMapping("/loans/many")
    @ResponseStatus(HttpStatus.CREATED)
    public List<LoanView> lendMany(@RequestBody ManyLoans wanted) {
        return service.lendMany(wanted.bookIds(), wanted.memberId());
    }
}
` },
      ],
      checks: [
        checkDatabase('library'),
        {
          name: `${tests}/LendingCheck.java`,
          source: `package com.example.library;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.TimeUnit;
import javax.sql.DataSource;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.context.ContextConfiguration;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

@SpringBootTest
@AutoConfigureMockMvc
@ContextConfiguration(initializers = CheckDatabase.class)
class LendingCheck {

    @Autowired
    MockMvcTester app;
    @Autowired
    JdbcClient db;
    @Autowired
    DataSource database;

    @BeforeEach
    void booksAndMembers() {
        db.sql("truncate loans, members, books restart identity cascade").update();
        db.sql("insert into books (title, copies) values ('Matilda', 3), ('Ronia', 1), ('Krabat', 0)").update();
        db.sql("insert into members (name, points) values ('Lea', 5), ('Ben', 0), ('Sam', 5)").update();
    }

    private int copies(int book) {
        return db.sql("select copies from books where id = ?").param(book).query(Integer.class).single();
    }

    private int points(int member) {
        return db.sql("select points from members where id = ?").param(member).query(Integer.class).single();
    }

    private int loans() {
        return db.sql("select count(*) from loans").query(Integer.class).single();
    }

    private int lend(int book, int member) {
        return post("/loans", "{\\"bookId\\": %d, \\"memberId\\": %d}".formatted(book, member));
    }

    /** The status code. An exception that nobody handles becomes 500, as in the running app. */
    private int post(String address, String json) {
        var answer = app.post().uri(address).contentType(MediaType.APPLICATION_JSON).content(json).exchange();
        return answer.getUnresolvedException() != null ? 500 : answer.getResponse().getStatus();
    }

    @Test
    void lendsABook() {
        assertThat(lend(1, 1)).as("the status of POST /loans for a free book and a member with points").isEqualTo(201);
        assertThat(copies(1)).as("copies of the book, 3 before the loan").isEqualTo(2);
        assertThat(points(1)).as("points of the member, 5 before the loan").isEqualTo(4);
        assertThat(loans()).as("rows in the table loans").isEqualTo(1);
    }

    @Test
    void aFailedLoanChangesNothing() {
        assertThat(lend(1, 2)).as("the status of POST /loans for a member without points").isEqualTo(409);
        assertThat(copies(1)).as("copies of the book after the loan failed (3 before)").isEqualTo(3);
        assertThat(loans()).as("rows in the table loans after the loan failed").isZero();
    }

    @Test
    void manyLoansAreAllOrNothing() {
        assertThat(post("/loans/many", "{\\"bookIds\\": [1, 2, 3], \\"memberId\\": 1}")).as("the status of POST /loans/many when the third book has no free copy").isEqualTo(409);
        assertThat(copies(1)).as("copies of the first book after the third one failed (3 before)").isEqualTo(3);
        assertThat(points(1)).as("points of the member after the third book failed (5 before)").isEqualTo(5);
        assertThat(loans()).as("rows in the table loans after the third book failed").isZero();
    }

    @Test
    void lendsManyBooks() {
        assertThat(post("/loans/many", "{\\"bookIds\\": [1, 2], \\"memberId\\": 1}")).as("the status of POST /loans/many for two free books").isEqualTo(201);
        assertThat(loans()).as("rows in the table loans").isEqualTo(2);
        assertThat(points(1)).as("points of the member, 5 before").isEqualTo(3);
    }

    /** Two requests for the last copy. The row is held until both have arrived, so they really meet. */
    private List<Integer> twoAtTheSameMoment() throws Exception {
        try (var holder = database.getConnection()) {
            holder.setAutoCommit(false);
            CompletableFuture<Integer> lea;
            CompletableFuture<Integer> sam;
            try (var statement = holder.createStatement()) {
                statement.execute("select id from books where id = 2 for no key update");
                lea = CompletableFuture.supplyAsync(() -> lend(2, 1));
                sam = CompletableFuture.supplyAsync(() -> lend(2, 3));
                for (int i = 0; i < 100 && waiting() < 2; i++) Thread.sleep(50);
            } finally {
                holder.rollback();
            }
            return List.of(lea.get(20, TimeUnit.SECONDS), sam.get(20, TimeUnit.SECONDS));
        }
    }

    private int waiting() {
        return db.sql("select count(*) from pg_stat_activity where datname = current_database() and wait_event_type = 'Lock'").query(Integer.class).single();
    }

    @Test
    void theLastCopyGoesToOnePerson() throws Exception {
        twoAtTheSameMoment();
        assertThat(loans()).as("loans of the last copy, after two people asked for it at the same moment").isEqualTo(1);
        assertThat(copies(2)).as("copies of the book after that").isZero();
        assertThat(points(1) + points(3)).as("points of both people together (10 before, only one of them pays)").isEqualTo(9);
    }

    @Test
    void theSlowerPersonGetsAClearAnswer() throws Exception {
        assertThat(twoAtTheSameMoment()).as("the two status codes, when two people ask for the last copy at the same moment").containsExactlyInAnyOrder(201, 409);
    }
}
`,
        },
      ],
      tests: [
        { id: 'lendsABook', description: '`POST /loans` lends a book and takes one point' },
        { id: 'aFailedLoanChangesNothing', description: 'When the member has no points, nothing changes' },
        { id: 'lendsManyBooks', description: '`POST /loans/many` lends several books' },
        { id: 'manyLoansAreAllOrNothing', description: 'When one of many books is not free, none is lent' },
        { id: 'theLastCopyGoesToOnePerson', description: 'Two people at the same moment: only one gets the last copy' },
        { id: 'theSlowerPersonGetsAClearAnswer', description: 'The slower person gets 409' },
      ],
      solution: [
        { name: `${main}/Book.java`, source: lendingBook(true) },
        { name: `${main}/LoanService.java`, source: lendingService(true) },
        { name: `${main}/ErrorAnswers.java`, source: lendingErrors(true) },
      ],
      solutionAfterAttempts: 4,
    },
    {
      kind: 'quiz',
      id: 'quiz',
      title: 'All or Nothing',
      brief: 'Decide what is saved, what is undone, and who was faster.',
      difficulty: 3,
      xp: 90,
      hints: ['The proxy sees only calls that come from outside.', 'A version tells you that a row has changed since you read it.'],
      passThreshold: 0.75,
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading', prompt: 'The second line throws a RuntimeException. What is in the database afterwards?', codeLanguage: 'java',
          code: `public void move(Account from, Account to) {
    accounts.save(from.take(10));
    accounts.save(to.add(10));       // stops here
}`,
          options: [
            { id: 'a', text: 'Nothing has changed', feedback: 'That would need `@Transactional` above the method.' },
            { id: 'b', text: 'The first account has lost 10, and nobody got it' },
            { id: 'c', text: 'Both accounts are right', feedback: 'The second change never happened.' },
          ],
          correct: ['b'], explanation: 'Without the annotation, each `save` is a transaction of its own. The first one is already finished.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading', prompt: 'The controller calls `importAll`. The 5th book fails with a RuntimeException. What happens to the first four?', codeLanguage: 'java',
          code: `public void importAll(List<String> titles) {
    for (String title : titles) importOne(title);
}

@Transactional
public void importOne(String title) {
    // saves one book
}`,
          options: [
            { id: 'a', text: 'They stay in the table' },
            { id: 'b', text: 'They are undone, because of the annotation', feedback: 'The annotation is on the inner method, and it is called from the same class.' },
            { id: 'c', text: 'The project does not build', feedback: 'Java sees nothing wrong here. That makes this trap so quiet.' },
          ],
          correct: ['a'], explanation: 'No transaction covers the whole loop. Put `@Transactional` on `importAll`, which is called from outside.',
        },
        {
          id: 'q3', type: 'fill', style: 'fill-gap', prompt: 'An IOException should undo the changes too. Which word is missing?', codeLanguage: 'java',
          code: `@Transactional(____ = IOException.class)
public void importFile() throws IOException { }`,
          accept: ['rollbackFor'], explanation: 'Checked exceptions do not undo anything by themselves. With `rollbackFor` you name the ones that should.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept', prompt: 'How does Hibernate notice, with `@Version`, that somebody else was faster?',
          options: [
            { id: 'a', text: 'It asks the other request', feedback: 'The requests know nothing about each other.' },
            { id: 'b', text: 'It stops all other requests while you work', feedback: 'That is closer to a lock. With a version, nobody waits.' },
            { id: 'c', text: 'Its UPDATE looks for the old version, and changes 0 rows' },
          ],
          correct: ['c'], explanation: 'The faster one raised the number. So no row fits the old number any more, and Hibernate throws an exception.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario', prompt: 'A method with `@Transactional` saves an order and then asks a payment server, which needs up to 30 seconds. What is the main danger?',
          options: [
            { id: 'a', text: 'The order is saved twice', feedback: 'Waiting does not repeat anything.' },
            { id: 'b', text: 'All database connections are soon busy, and the whole app waits' },
            { id: 'c', text: 'The payment server sees your database', feedback: 'It only sees the request that you send.' },
          ],
          correct: ['b'], explanation: 'Each waiting request keeps a connection, and there are only a few. Do slow work outside the transaction.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario', prompt: 'Thousands of people want the same 100 tickets in one minute. With `@Version`, nearly all of them fail and try again. What fits better?',
          options: [
            { id: 'a', text: 'A lock on the row, so that requests wait their turn' },
            { id: 'b', text: 'Removing the version', feedback: 'Then tickets are sold twice.' },
            { id: 'c', text: 'A longer transaction', feedback: 'That makes more people collide, not fewer.' },
          ],
          correct: ['a'], explanation: 'A version is best when people rarely meet. When they meet all the time, waiting in line wastes less work.',
        },
      ],
    },
  ],
  masteryRequires: ['last-copy', 'quiz'],
};

/* ================================================================== */
/* spring.flyway                                                        */
/* ================================================================== */

const FIRST_MIGRATION = `create table books (
  id     bigint generated always as identity primary key,
  title  varchar(200) not null,
  author varchar(100) not null,
  year   int not null
);

insert into books (title, author, year) values
  ('Momo', 'Michael Ende', 1973),
  ('Heidi', 'Johanna Spyri', 1880),
  ('Matilda', 'Roald Dahl', 1988);
`;

const flywayBook = (done: boolean) => `package com.example.library;

import jakarta.persistence.Entity;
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

${done ? '    private String language;\n' : '    // Add the language here, after you wrote V2.\n'}
    protected Book() {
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
${done ? `
    public String getLanguage() {
        return language;
    }
` : ''}}
`;

const flywayView = (done: boolean) => `package com.example.library;

public record BookView(Long id, String title, String author, int year${done ? ', String language' : ''}) {

    public static BookView of(Book book) {
        return new BookView(book.getId(), book.getTitle(), book.getAuthor(), book.getYear()${done ? ', book.getLanguage()' : ''});
    }
}
`;

const flyway: Lesson = {
  estimatedMinutes: 65,
  objectives: [
    { id: 'o1', text: 'Say why schema.sql and ddl-auto are not enough for an app with real data.' },
    { id: 'o2', text: 'Write numbered migrations that Flyway runs when the app starts.' },
    { id: 'o3', text: 'Add a required column to a table that already has rows.' },
    { id: 'o4', text: 'Read the message about a checksum mismatch, and do the right thing.' },
    { id: 'o5', text: 'Let Hibernate check that your entities still fit the tables.' },
  ],
  newTerms: [
    { term: 'schema', plain: 'The shape of a database: its tables, their columns and the rules on them. Not the rows.' },
    { term: 'checksum', plain: 'A number worked out from the text of a file. When the text changes, the number changes too.', concept: 'checksum' },
    { term: 'history table', plain: 'The table flyway_schema_history. Flyway writes down there which files it has already run.' },
    { term: 'ddl-auto', plain: 'A setting that says what Hibernate may do with your tables when the app starts: nothing, check them, or change them.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'The logbook of a ship',
      intro: 'A ship is changed over the years. Each change goes into the logbook, with a number and a date. Nobody tears out a page.',
      pairs: [
        { icon: '📖', everyday: 'The logbook', idea: 'The [[history table]] in the database' },
        { icon: '📄', everyday: 'Order number 2: "Put in a second bed"', idea: 'A migration, such as V2__add_language.sql' },
        { icon: '⚓', everyday: 'A sister ship at order 1 does orders 2 and 3, and is the same again', idea: 'Every copy of the database gets the same steps, in the same order' },
        { icon: '✋', everyday: 'A wrong order? Write order 4 that puts it right', idea: 'Never edit a migration that has run' },
      ],
      limits: 'Carpenters can look at a ship and think. Flyway does not think: it runs exactly the SQL that you wrote.',
    },
    {
      kind: 'text',
      heading: 'Why not schema.sql?',
      body: 'Until now, a file schema.sql made your tables. With `create table if not exists`, it makes a table once. If the table is there, nothing happens.\n\nNow you want a new column. You add it to schema.sql and start the app. Nothing happens! The table is already there.\n\nYou could delete the table and make it again. On your own computer that is fine. But the real library has 80,000 books in it.\n\nSo you need **changes**, not a picture of the end. That is a migration: a small step from the old shape to the new one.',
    },
    {
      kind: 'text',
      heading: 'And ddl-auto?',
      body: 'Hibernate can change tables by itself. The setting `spring.jpa.hibernate.ddl-auto=update` adds missing columns when the app starts. The letters ddl stand for the part of SQL that makes and changes tables.\n\nThat is nice for a first try. It is not made for real data:\n\n- it cannot know that a renamed field is the old column with a new name, so it adds an empty one;\n- it does not fill a new column for the old rows;\n- nobody can read or check the change before it happens.\n\nThe value `create` is worse. It deletes your tables first, at every start.\n\nIn real projects, `ddl-auto` has the value `validate`. Hibernate then only compares, and changes nothing.',
    },
    {
      kind: 'code',
      heading: 'Numbered files',
      language: 'text',
      code: `src/main/resources/db/migration/
  V1__create_books.sql
  V2__add_language.sql
  V3__create_loans.sql

V        a migration with a version
2        its number
__       two underscores!
add_language   what it does, for people to read
.sql     plain SQL`,
      caption: 'Flyway looks in this folder by itself. With one underscore, it does not see a proper name, and it skips the file.',
    },
    {
      kind: 'code',
      heading: 'Checking a name with Java',
      language: 'java',
      code: `String name = "V2__add_language.sql";
System.out.println(name.startsWith("V"));      // true
System.out.println(name.contains("__"));       // true
System.out.println(name.endsWith(".sql"));     // true`,
      caption: 'Three questions to a text: how does it begin, what is in it, how does it end? You will use them in the first lab.',
    },
    {
      kind: 'pipeline',
      heading: 'What happens when the app starts',
      intro: 'The database was last used with version 1. Now an app with three files starts.',
      stages: [
        { name: 'Look at the files', detail: 'Flyway finds three files in db/migration and sorts them by number.', view: 'V1__create_books.sql\nV2__add_language.sql\nV3__create_loans.sql' },
        { name: 'Look at the history', detail: 'It reads its own table in the database. Only number 1 is there.', view: 'flyway_schema_history\n  1  create books  success' },
        { name: 'Compare the old ones', detail: 'It works out the checksum of V1 again. It is the same as in the table, so nobody changed the file.', view: 'V1  file: 812734  table: 812734  ok' },
        { name: 'Run the new ones', detail: 'It runs V2, then V3, and writes a row into its table for each.', view: 'flyway_schema_history\n  1  create books  success\n  2  add language  success\n  3  create loans  success' },
        { name: 'Hibernate checks', detail: 'With ddl-auto=validate, Hibernate compares your entities with the tables. If a column is missing, the app stops here.', view: 'Book.language  →  books.language  ok' },
        { name: 'Ready', detail: 'Only now does the app answer requests. At the next start, there is nothing new to run.', view: 'Started LibraryApplication' },
      ],
    },
    {
      kind: 'code',
      heading: 'What you read in the output',
      language: 'text',
      code: `Migrating schema "public" to version "2 - add language"
Migrating schema "public" to version "3 - create loans"
Successfully applied 2 migrations to schema "public", now at version v3`,
      caption: 'These are the lines from Flyway, a little shortened. "Public" is the name that PostgreSQL gives to the place where your tables are. "Applied" means: it ran.',
    },
    {
      kind: 'code',
      heading: 'The settings',
      language: 'text',
      code: `# application.properties
spring.jpa.hibernate.ddl-auto=validate`,
      caption: 'Flyway itself needs no setting. In pom.xml you need `spring-boot-starter-flyway` and `flyway-database-postgresql`. Delete schema.sql, so that only one tool makes your tables.',
    },
    {
      kind: 'code',
      heading: 'When class and table do not fit',
      language: 'text',
      code: `Schema validation: missing column [language] in table [books]`,
      caption: 'This is what `validate` says, and then the app stops. `Book` has a field `language`, but no migration has made the column. So write the migration first, and add the field after it.',
    },
    {
      kind: 'trace',
      heading: 'Each file runs once',
      intro: 'The heart of Flyway in a few lines of Java. The first two files are already done.',
      language: 'java',
      code: `List<String> files = List.of("V1", "V2", "V3");
List<String> history = new ArrayList<>(List.of("V1", "V2"));
for (String file : files) {
    if (!history.contains(file)) {
        System.out.println("run " + file);
        history.add(file);
    }
}
System.out.println(history);`,
      steps: [
        { line: 1, say: 'The files in the folder, sorted by number.', vars: { files: '[V1, V2, V3]' } },
        { line: 2, say: 'The history from the database. Two files ran some weeks ago.', vars: { files: '[V1, V2, V3]', history: '[V1, V2]' } },
        { line: 4, say: 'V1 is in the history, so it is skipped.', vars: { files: '[V1, V2, V3]', history: '[V1, V2]', file: 'V1' } },
        { line: 4, say: 'V2 is there too.', vars: { files: '[V1, V2, V3]', history: '[V1, V2]', file: 'V2' } },
        { line: 5, say: 'V3 is new. It runs.', vars: { files: '[V1, V2, V3]', history: '[V1, V2]', file: 'V3' }, out: 'run V3' },
        { line: 6, say: 'And it goes into the history, so it never runs again here.', vars: { files: '[V1, V2, V3]', history: '[V1, V2, V3]', file: 'V3' } },
        { line: 9, say: 'A brand-new, empty database would run all three. In the end, both are the same.', vars: { files: '[V1, V2, V3]', history: '[V1, V2, V3]' }, out: '[V1, V2, V3]' },
      ],
    },
    {
      kind: 'text',
      heading: 'A required column, and 80,000 old rows',
      body: 'Every book should have a language. So the new column must be `not null`.\n\nThis line looks right, but it fails: `alter table books add column language varchar(40) not null;`\n\nPostgreSQL says: column "language" of relation "books" contains null values. The old rows have no language, and the rule forbids that.\n\nOn your computer the table may be empty. Then the line works, and it fails only where the real books are. So always think of the old rows.',
    },
    {
      kind: 'code',
      heading: 'Three safe steps',
      language: 'sql',
      code: `-- V2__add_language.sql

-- 1. Add the column. Empty is still allowed.
alter table books add column language varchar(40);

-- 2. Give every old row a value.
update books set language = 'unknown';

-- 3. Now make it a rule.
alter table books alter column language set not null;`,
      caption: 'Add, fill, then forbid. When the value is the same for all rows, `add column ... not null default \'unknown\'` does it in one line. The three steps also work when each row needs its own value.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'When your SQL has a mistake',
      body: 'The app does not start, and the output shows the line with the error. On PostgreSQL, everything that this file had done is undone. The file is not in the history.\n\nSo you can repair the file and start again. This is allowed, because it never ran to its end anywhere.',
    },
    {
      kind: 'text',
      heading: 'Never change a file that has run',
      body: 'V2 has run. The next day you see that it should say "not known" instead of "unknown". So you change the file V2, and start the app.\n\nIt stops. Flyway keeps the [[checksum]] of every file in its history. The new number does not fit the old one.\n\nThis protects you. Your database had the old V2. The computer of a colleague would get the new one. From then on, the two would be different, and nobody would know.',
    },
    {
      kind: 'code',
      heading: 'What the message says',
      language: 'text',
      code: `Validate failed: Migrations have failed validation
Migration checksum mismatch for migration version 2
-> Applied to database : 1183400931
-> Resolved locally    : -482027745
Either revert the changes to the migration, or run repair
to update the schema history.`,
      caption: '"Applied to database" is the file as it was when it ran. "Resolved locally" is the file as it is now.',
    },
    {
      kind: 'steps',
      heading: 'What to do then',
      steps: [
        { title: 'Put the old text back', detail: 'Undo your edit in the file, so that it is exactly as before. The app starts again.' },
        { title: 'Write your change as the next number', detail: 'For example V4__rename_unknown_language.sql, with one `update` in it.' },
        { title: 'Only on your own computer: start fresh', detail: 'Did nobody else run the file yet? Then you may change it and delete your practice database. In our labs that is the folder data in the project.' },
        { title: 'Leave repair alone', detail: 'It only writes the new number into the history. It does not run your SQL. So the database stays as it was, and the warning is gone.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Old and new app at the same time',
      body: 'When a new version of an app goes live, the old one often runs for a few more minutes. Both use the same database.\n\nSo a migration must not break the **old** app. It does not know the column language. When it saves a book, the rule `not null` refuses the row.\n\nBig teams split such a change into two releases. The first one adds the column, and the new app fills it. The second one adds the rule. Deleting a column works the same way: first stop using it, and drop it in a later release.',
    },
    {
      kind: 'summary',
      points: [
        'A migration is a small numbered SQL file in db/migration. Flyway runs each one once, in order.',
        'The table flyway_schema_history remembers what has run.',
        'For a required column: add it, fill the old rows, then set `not null`.',
        'Never edit a file that has run. Write the next number.',
        'With `ddl-auto=validate`, Hibernate checks that entities and tables fit, and changes nothing.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Naming a file V2_add_language.sql, with one underscore.', why: 'Flyway does not see a version in that name. It skips the file, and your column is missing.', fix: 'Use two underscores after the number: V2__add_language.sql.' },
    { mistake: 'Testing a migration only with an empty table.', why: 'A rule such as `not null` cannot fail when there are no rows. It fails later, where the real data is.', fix: 'Try it with a few rows from the version before.' },
    { mistake: 'Two people both write a V4.', why: 'Flyway stops, because it finds more than one migration with version 4. It cannot know which comes first.', fix: 'The person who comes second gives the file the next free number, before it has run anywhere else.' },
  ],
  realWorld: [
    'Most teams have hundreds of these files. A new colleague starts the app once and has every table.',
    'Migrations are read by a second person before they run. A few lines of SQL can touch every row of a company.',
    'Liquibase is another tool with the same idea. If you know one, you understand the other quickly.',
  ],
  activities: [
    {
      kind: 'order',
      id: 'safe-column',
      title: 'A Required Column, Step by Step',
      brief: 'A table of members has 5,000 rows. Every member needs a phone number from now on. Put the steps in a safe order.',
      difficulty: 2,
      xp: 60,
      hints: ['The old app is still running while the first migration runs.', 'A rule can only come when no row breaks it.'],
      items: [
        { id: 'write', label: 'Write V7: add the column phone, still allowed to be empty' },
        { id: 'try', label: 'Try V7 on a copy with a few old rows' },
        { id: 'app', label: 'Release V7 with an app that always fills the phone' },
        { id: 'fill', label: 'Write V8: first fill the phone of all rows that are still empty' },
        { id: 'rule', label: 'In V8, after that: set the column to not null' },
        { id: 'later', label: 'Release V8 with the next version of the app' },
      ],
      orderingRules: [
        { before: 'write', after: 'try', reason: 'You can only try a file that exists.' },
        { before: 'try', after: 'app', reason: 'Find mistakes on a copy, not where the real rows are.' },
        { before: 'app', after: 'fill', reason: 'As long as an old app adds members without a phone, new empty rows keep coming.' },
        { before: 'fill', after: 'rule', reason: 'The rule fails as long as one row is empty.' },
        { before: 'rule', after: 'later', reason: 'V8 must be complete before you release it. Afterwards you may not change it.' },
      ],
    },
    {
      kind: 'java',
      id: 'small-flyway',
      title: 'Warm-Up: A Very Small Flyway',
      brief: 'Build the heart of Flyway yourself. This model in plain Java runs no SQL. It only prints which file it would run.',
      difficulty: 1,
      xp: 50,
      hints: [
        'For job 1, join three questions with `&&`: `file.startsWith("V") && file.contains("__") && file.endsWith(".sql")`.',
        'Job 2 looks like the line above it: `if (history.contains(file)) continue;`. `continue` goes on with the next file.',
        'Job 3 is one line: `history.add(file);`.',
      ],
      starter: [
        {
          name: 'SmallFlyway.java',
          source: `import java.util.ArrayList;
import java.util.List;

class SmallFlyway {
    /** The files that have run already. */
    final List<String> history = new ArrayList<>();

    /** Is this a name such as V2__add_language.sql? */
    boolean hasGoodName(String file) {
        // 1. It begins with V, has two underscores in it, and ends with .sql
        return true;
    }

    /** Runs every new file once. */
    void start(List<String> files) {
        for (String file : files) {
            if (!hasGoodName(file)) continue;
            // 2. Go on with the next file if this one is in the history.

            System.out.println("run " + file);
            // 3. Put the file into the history.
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
        // You do not need to change anything here.
        List<String> files = List.of("V1__create_books.sql", "V2_add_language.sql", "V3__create_loans.sql");
        SmallFlyway flyway = new SmallFlyway();
        System.out.println("First start:");
        flyway.start(files);
        System.out.println("Second start:");
        flyway.start(files);
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'SmallFlyway.java',
          source: `import java.util.ArrayList;
import java.util.List;

class SmallFlyway {
    /** The files that have run already. */
    final List<String> history = new ArrayList<>();

    /** Is this a name such as V2__add_language.sql? */
    boolean hasGoodName(String file) {
        // 1. It begins with V, has two underscores in it, and ends with .sql
        return file.startsWith("V") && file.contains("__") && file.endsWith(".sql");
    }

    /** Runs every new file once. */
    void start(List<String> files) {
        for (String file : files) {
            if (!hasGoodName(file)) continue;
            // 2. Go on with the next file if this one is in the history.
            if (history.contains(file)) continue;

            System.out.println("run " + file);
            // 3. Put the file into the history.
            history.add(file);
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
        // You do not need to change anything here.
        List<String> files = List.of("V1__create_books.sql", "V2_add_language.sql", "V3__create_loans.sql");
        SmallFlyway flyway = new SmallFlyway();
        System.out.println("First start:");
        flyway.start(files);
        System.out.println("Second start:");
        flyway.start(files);
    }
}
`,
        },
      ],
      tests: [
        { id: 't1', description: 'V5__add_city.sql is a good name', assert: found('new SmallFlyway().hasGoodName("V5__add_city.sql")', 'V5__add_city.sql is a good name', 'V5__add_city.sql was refused') },
        { id: 't2', description: 'Names with a mistake are refused: one underscore, no V, no .sql', assert: 'Check.same("[]", java.util.stream.Stream.of("V5_add_city.sql", "5__add_city.sql", "V5__add_city.txt").filter(new SmallFlyway()::hasGoodName).toList().toString())' },
        { id: 't3', description: 'After a start, the history has the files that ran', assert: '{ SmallFlyway f = new SmallFlyway(); Check.prints(() -> f.start(List.of("V1__a.sql", "V2__b.sql"))); return Check.same("[V1__a.sql, V2__b.sql]", f.history.toString()); }' },
        { id: 't4', description: 'At the second start, only a new file runs', assert: '{ SmallFlyway f = new SmallFlyway(); Check.prints(() -> f.start(List.of("V1__a.sql"))); return Check.same("run V2__b.sql", Check.prints(() -> f.start(List.of("V1__a.sql", "V2__b.sql"))).strip()); }' },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'project',
      id: 'new-column',
      title: 'Change a Table That Is in Use',
      brief: 'The library is running, with books in it. Add a language to every book and a table for loans, without losing a row.',
      difficulty: 3,
      xp: 140,
      folder: 'spring-flyway',
      hints: [
        'New files go next to V1, in src/main/resources/db/migration. The name needs a number and two underscores.',
        'V2 has three statements: `alter table ... add column`, `update ... set`, and `alter table ... alter column ... set not null`.',
        'For V3, look at V1. The column `book_id` needs `bigint not null references books (id)`.',
        'Does the app stop with a checksum mismatch? Then a file was changed after it ran. Here you may stop both programs, delete the folder `data` in the project, and start them again.',
      ],
      steps: [
        'Open the project. Run `LocalDatabase` and leave it running. Then run `LibraryApplication`.',
        'Open `http://localhost:8080/books`. You see three books. Flyway made the table with the file V1__create_books.sql. **Do not change this file any more.** It has run.',
        'Next to it, make a file `V2__add_language.sql`. It adds the column `language` to `books`. The old books get the language `unknown`. After that, the column may never be empty.',
        'Add the field `language` with a getter to `Book`, and the part `language` to `BookView`.',
        'Start the app again and look at `/books`. The three books are still there, and now they have a language.',
        'Make a file `V3__create_loans.sql`. It makes the table `loans` with the columns `id` (the database makes the number), `book_id` (a book that exists), `member` (text) and `lent_on` (a `date`). None of them may be empty.',
        'Start the app once more. Look in the output for the lines from Flyway. Then check your project here.',
      ],
      starter: [
        pom('library', ['jpa', 'flyway']),
        application('library'),
        localDatabase('library'),
        {
          name: 'src/main/resources/application.properties',
          source: `${LOCAL_DATABASE_SETTINGS}

# Hibernate compares the entities with the tables, and changes nothing
spring.jpa.hibernate.ddl-auto=validate
spring.jpa.open-in-view=false
`,
        },
        { name: 'src/main/resources/db/migration/V1__create_books.sql', source: FIRST_MIGRATION },
        { name: `${main}/Book.java`, source: flywayBook(false) },
        { name: `${main}/BookRepository.java`, source: `package com.example.library;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BookRepository extends JpaRepository<Book, Long> {

    List<Book> findAllByOrderById();
}
` },
        { name: `${main}/BookView.java`, source: flywayView(false) },
        { name: `${main}/BookController.java`, source: `package com.example.library;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class BookController {

    private final BookRepository books;

    public BookController(BookRepository books) {
        this.books = books;
    }

    @GetMapping("/books")
    public List<BookView> all() {
        return books.findAllByOrderById().stream().map(BookView::of).toList();
    }
}
` },
      ],
      checks: [
        checkDatabase('library'),
        {
          name: `${tests}/MigrationsCheck.java`,
          source: `package com.example.library;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.fail;

import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import org.flywaydb.core.Flyway;
import org.flywaydb.core.api.FlywayException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.core.io.ClassPathResource;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.DriverManagerDataSource;

/** Plays the story of a real database: version 1 is in use and has rows. Then the new files arrive. */
class MigrationsCheck {

    static final String FIRST = """
${FIRST_MIGRATION.split('\n').map((l) => (l ? `        ${l}` : l)).join('\n')}        """;

    DriverManagerDataSource database;
    JdbcClient db;

    @BeforeEach
    void aLibraryAtVersionOne() {
        database = new DriverManagerDataSource(CheckDatabase.url(), "postgres", "postgres");
        JdbcClient.create(database).sql("drop schema if exists old_library cascade").update();
        database.setSchema("old_library");
        db = JdbcClient.create(database);
        flyway("1").migrate();
        db.sql("insert into books (title, author, year) values ('Ronia', 'Astrid Lindgren', 1981)").update();
    }

    private Flyway flyway(String target) {
        return Flyway.configure().dataSource(database).defaultSchema("old_library").locations("classpath:db/migration").target(target).load();
    }

    private void newFilesArrive() {
        try {
            flyway("latest").migrate();
        } catch (FlywayException e) {
            fail("Your new migrations stop with an error when the table books already has rows: " + e.getMessage());
        }
    }

    private void needs(String table, String column) {
        assertThat(db.sql("select count(*) from information_schema.columns where table_schema = 'old_library' and table_name = ? and column_name = ?")
            .params(table, column).query(Integer.class).single()).withFailMessage("After your migrations, there is no column " + column + " in a table " + table + ".").isEqualTo(1);
    }

    @Test
    void leavesTheFirstFileAlone() throws Exception {
        String now = new ClassPathResource("db/migration/V1__create_books.sql").getContentAsString(StandardCharsets.UTF_8);
        assertThat(now.strip().replaceAll("\\\\s+", " ")).as("the text of V1__create_books.sql, which has already run and must stay as it was").isEqualTo(FIRST.strip().replaceAll("\\\\s+", " "));
    }

    @Test
    void usesTheNextNumbers() {
        newFilesArrive();
        assertThat(Arrays.stream(flyway("latest").info().applied()).filter(m -> m.getVersion() != null).map(m -> m.getVersion().getVersion()).toList())
            .as("the versions that Flyway ran (is there a file V2__... and a file V3__..., with two underscores?)").contains("1", "2", "3");
    }

    @Test
    void keepsTheOldBooks() {
        newFilesArrive();
        assertThat(db.sql("select title from books order by id").query(String.class).list()).as("the books after your migrations").containsExactly("Momo", "Heidi", "Matilda", "Ronia");
    }

    @Test
    void givesOldBooksALanguage() {
        newFilesArrive();
        needs("books", "language");
        assertThat(db.sql("select coalesce(language, '(empty)') from books").query(String.class).list()).as("the language of the old books").containsOnly("unknown");
    }

    @Test
    void refusesABookWithoutALanguage() {
        newFilesArrive();
        needs("books", "language");
        db.sql("insert into books (title, author, year, language) values ('Krabat', 'Otfried Preussler', 1971, 'German')").update();
        assertThatThrownBy(() -> db.sql("insert into books (title, author, year, language) values ('Nobody', 'Nobody', 2000, null)").update())
            .as("adding a book with an empty language").isInstanceOf(DataIntegrityViolationException.class);
    }

    @Test
    void makesTheTableForLoans() {
        newFilesArrive();
        for (String column : new String[] {"id", "book_id", "member", "lent_on"}) needs("loans", column);
        db.sql("insert into loans (book_id, member, lent_on) values (1, 'Mia', date '2026-05-04')").update();
        assertThat(db.sql("select id from loans").query(Long.class).list()).as("the ids that the database gave to the loans").hasSize(1).doesNotContainNull();
        assertThatThrownBy(() -> db.sql("insert into loans (book_id, member, lent_on) values (99, 'Mia', date '2026-05-04')").update())
            .as("a loan for a book that does not exist").isInstanceOf(DataIntegrityViolationException.class);
        for (String row : new String[] {"null, 'Mia', date '2026-05-04'", "1, null, date '2026-05-04'", "1, 'Mia', null"}) {
            assertThatThrownBy(() -> db.sql("insert into loans (book_id, member, lent_on) values (" + row + ")").update())
                .as("a loan with an empty column: " + row).isInstanceOf(DataIntegrityViolationException.class);
        }
    }
}
`,
        },
        {
          name: `${tests}/LanguageCheck.java`,
          source: `package com.example.library;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.core.env.Environment;
import org.springframework.test.context.ContextConfiguration;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

@SpringBootTest
@AutoConfigureMockMvc
@ContextConfiguration(initializers = CheckDatabase.class)
class LanguageCheck {

    @Autowired
    MockMvcTester app;
    @Autowired
    Environment settings;
${expectHelper}
    @Test
    void showsTheLanguage() {
        var answer = app.get().uri("/books").exchange();
        expect("GET /books", 200, answer);
        assertThat(answer).bodyJson().extractingPath("$[*].language").asArray().as("the language of the three first books in GET /books")
            .containsExactly("unknown", "unknown", "unknown");
    }

    @Test
    void onlyChecksTheTables() {
        assertThat(settings.getProperty("spring.jpa.hibernate.ddl-auto")).as("spring.jpa.hibernate.ddl-auto: only Flyway changes the tables").isEqualTo("validate");
    }
}
`,
        },
      ],
      tests: [
        { id: 'leavesTheFirstFileAlone', description: 'V1 is still the same file' },
        { id: 'usesTheNextNumbers', description: 'Flyway runs your files as version 2 and version 3' },
        { id: 'keepsTheOldBooks', description: 'A library with books keeps every row' },
        { id: 'givesOldBooksALanguage', description: 'The old books get the language "unknown"' },
        { id: 'refusesABookWithoutALanguage', description: 'A book with an empty language is refused' },
        { id: 'makesTheTableForLoans', description: 'The table `loans` accepts only complete loans of real books' },
        { id: 'showsTheLanguage', description: 'The app starts, and `GET /books` shows the language' },
        { id: 'onlyChecksTheTables', description: 'Hibernate checks the tables, but does not change them' },
      ],
      solution: [
        { name: 'src/main/resources/db/migration/V2__add_language.sql', source: `alter table books add column language varchar(40);

update books set language = 'unknown';

alter table books alter column language set not null;
` },
        { name: 'src/main/resources/db/migration/V3__create_loans.sql', source: `create table loans (
  id      bigint generated always as identity primary key,
  book_id bigint not null references books (id),
  member  varchar(100) not null,
  lent_on date not null
);
` },
        { name: `${main}/Book.java`, source: flywayBook(true) },
        { name: `${main}/BookView.java`, source: flywayView(true) },
      ],
      solutionAfterAttempts: 4,
    },
    {
      kind: 'quiz',
      id: 'quiz',
      title: 'Small Steps for Big Tables',
      brief: 'Decide which file runs, and what to do when one is wrong.',
      difficulty: 3,
      xp: 90,
      hints: ['Flyway compares the files with its history.', 'Think of the rows that are already there.'],
      passThreshold: 0.75,
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario', prompt: 'The history has versions 1 and 2. The folder has V1, V2, V3 and V4. What does Flyway run at the next start?',
          options: [
            { id: 'a', text: 'All four files', feedback: 'V1 would fail, because its table is already there. The history prevents that.' },
            { id: 'b', text: 'Only V4', feedback: 'V3 has not run yet either. Flyway leaves no gap.' },
            { id: 'c', text: 'V3, then V4' },
          ],
          correct: ['c'], explanation: 'It runs each file that is not in the history, in the order of the numbers.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario', prompt: 'V3 ran on the real database last week. Now you find a wrong word in it. What do you do?',
          options: [
            { id: 'a', text: 'Write V4 with a change that repairs it' },
            { id: 'b', text: 'Correct V3 and start the app', feedback: 'The app stops with a checksum mismatch, because V3 is no longer the file that ran.' },
            { id: 'c', text: 'Delete the row for V3 from the history', feedback: 'Then V3 runs a second time, on tables that it has already changed.' },
          ],
          correct: ['a'], explanation: 'A file that has run is part of the past. You go forward with a new number.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading', prompt: 'The table members has 300 rows. What happens?', codeLanguage: 'sql',
          code: `alter table members add column city varchar(80) not null;`,
          options: [
            { id: 'a', text: 'All members get an empty text as their city', feedback: 'PostgreSQL does not make up a value. Without one, the column would hold null.' },
            { id: 'b', text: 'It fails, because the old rows would have no city' },
            { id: 'c', text: 'The 300 rows are deleted', feedback: 'It never deletes rows for this. It refuses the change.' },
          ],
          correct: ['b'], explanation: 'Add the column first, then fill it, and set `not null` at the end.',
        },
        {
          id: 'q4', type: 'fill', style: 'fill-gap', prompt: 'Hibernate should compare the entities with the tables, and change nothing. Which word is missing?', codeLanguage: 'text',
          code: 'spring.jpa.hibernate.ddl-auto=____',
          accept: ['validate'], explanation: 'With `validate`, the app stops at the start when a column is missing. Flyway alone changes the tables.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept', prompt: 'Which file name does Flyway accept as version 5?',
          options: [
            { id: 'a', text: 'V5_add_city.sql', feedback: 'There is only one underscore after the number.' },
            { id: 'b', text: 'V5__add_city.sql' },
            { id: 'c', text: '5__add_city.sql', feedback: 'The V at the beginning is missing.' },
          ],
          correct: ['b'], explanation: 'A V, the number, two underscores, a description, and .sql.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario', prompt: 'The new version of your app no longer uses the column `fax`. The old version still runs for ten minutes. When do you drop the column?',
          options: [
            { id: 'a', text: 'In a later release, when no old app is running' },
            { id: 'b', text: 'Now, together with the new version', feedback: 'The old app still asks for this column, so its requests fail for ten minutes.' },
            { id: 'c', text: 'Before the new version starts', feedback: 'Then the old app fails even longer.' },
          ],
          correct: ['a'], explanation: 'A migration must fit the old app and the new one. First stop using a column, and drop it later.',
        },
      ],
    },
  ],
  masteryRequires: ['new-column', 'quiz'],
};

export const springDataLessons: Record<string, Lesson> = {
  'spring.relationships': relationships,
  'spring.paging': paging,
  'spring.transactions': transactions,
  'spring.flyway': flyway,
};
