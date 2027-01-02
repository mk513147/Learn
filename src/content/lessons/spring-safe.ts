import type { JavaFile, Lesson } from '../types';
import { found, printsLine } from './java-kit';
import { LOCAL_DATABASE_SETTINGS, application, checkDatabase, localDatabase, mainDir, pom, testDir } from './spring-kit';

/**
 * Lessons for: spring.login, spring.roles, spring.jwt, spring.testing, spring.testing-database.
 *
 * Written for complete beginners (docs/product/content-style-guide.md, "Spring Boot lessons").
 * npm run check:spring builds and tests every project here with a real JDK and Maven.
 */

const main = mainDir('library');
const test = testDir('library');
const java = (dir: string, type: string, source: string): JavaFile => ({ name: `${dir}/${type}.java`, source: `package com.example.library;\n\n${source}` });

/** Connects to LocalDatabase; Flyway makes the tables, and errors are answered as JSON. */
const settings = (extra = ''): JavaFile => ({
  name: 'src/main/resources/application.properties',
  source: `${LOCAL_DATABASE_SETTINGS}
spring.jpa.hibernate.ddl-auto=validate
spring.jpa.open-in-view=false
spring.mvc.problemdetails.enabled=true
${extra}`,
});

/** Sends requests to the running app and prints the answers, so that nobody has to install a tool for it. */
const tryIt = (calls: string): JavaFile => java(test, 'TryIt', `import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.Base64;

/** Start LocalDatabase and the app first. Then run this class: it sends requests and prints the answers. */
public class TryIt {

    static final HttpClient CLIENT = HttpClient.newHttpClient();

    public static void main(String[] args) throws Exception {
${calls.trim().split('\n').map((l) => (l ? `        ${l}` : l)).join('\n')}
    }

    /** login: "Basic ..." or "Bearer ...", or null for no login. json: the body, or null. */
    static String send(String method, String path, String login, String json) throws Exception {
        HttpRequest.Builder request = HttpRequest.newBuilder(URI.create("http://localhost:8080" + path))
            .header("Content-Type", "application/json")
            .method(method, json == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(json));
        if (login != null) request.header("Authorization", login);
        HttpResponse<String> answer = CLIENT.send(request.build(), HttpResponse.BodyHandlers.ofString());
        System.out.println(method + " " + path + " -> " + answer.statusCode() + " " + answer.body());
        return answer.body();
    }

    static String basic(String username, String password) {
        return "Basic " + Base64.getEncoder().encodeToString((username + ":" + password).getBytes());
    }
}
`);

const checkImports = `import static org.assertj.core.api.Assertions.assertThat;

import java.util.Base64;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.context.ContextConfiguration;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;`;
/** Says which request got the wrong status code. */
const expectHelper = `
    static void expect(String what, int status, MvcTestResult answer) {
        if (answer.getUnresolvedException() != null) throw new AssertionError(what + " stopped with an exception: " + answer.getUnresolvedException().getMessage());
        assertThat(answer.getResponse().getStatus()).as("The status code of " + what).isEqualTo(status);
    }
`;

const bookEntity = java(main, 'Book', `import jakarta.persistence.Entity;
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

    protected Book() {
    }

    public Book(String title, String author) {
        this.title = title;
        this.author = author;
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getAuthor() { return author; }
}
`);
const bookRepository = java(main, 'BookRepository', `import org.springframework.data.jpa.repository.JpaRepository;

public interface BookRepository extends JpaRepository<Book, Long> {
}
`);
const bookController = java(main, 'BookController', `import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/books")
public class BookController {

    public record NewBook(@NotBlank String title, @NotBlank String author) {}
    public record BookAnswer(Long id, String title, String author) {}

    private final BookRepository books;

    public BookController(BookRepository books) {
        this.books = books;
    }

    @GetMapping
    public List<BookAnswer> all() {
        return books.findAll().stream().map(BookController::answer).toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public BookAnswer add(@Valid @RequestBody NewBook book) {
        return answer(books.save(new Book(book.title(), book.author())));
    }

    private static BookAnswer answer(Book book) {
        return new BookAnswer(book.getId(), book.getTitle(), book.getAuthor());
    }
}
`);
const meController = java(main, 'MeController', `import java.security.Principal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class MeController {

    public record Me(String username) {}

    @GetMapping("/me")
    public Me me(Principal principal) {
        return new Me(principal.getName());
    }
}
`);

/* ================================================================== */
/* spring.login                                                         */
/* ================================================================== */

const loginMember = java(main, 'Member', `import jakarta.persistence.Entity;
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
    private String passwordHash;

    protected Member() {
    }

    public Member(String username, String passwordHash) {
        this.username = username;
        this.passwordHash = passwordHash;
    }

    public Long getId() { return id; }
    public String getUsername() { return username; }
    public String getPasswordHash() { return passwordHash; }
}
`);
const memberRepository = java(main, 'MemberRepository', `import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MemberRepository extends JpaRepository<Member, Long> {

    Optional<Member> findByUsername(String username);

    boolean existsByUsername(String username);
}
`);
const memberController = java(main, 'MemberController', `import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.nio.charset.StandardCharsets;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
public class MemberController {

    public record NewMember(@NotBlank @Size(max = 50) String username, @NotNull @Size(min = 12, max = 72) String password) {}
    public record MemberAnswer(Long id, String username) {}

    private final MemberService members;

    public MemberController(MemberService members) {
        this.members = members;
    }

    @PostMapping("/members")
    @ResponseStatus(HttpStatus.CREATED)
    public MemberAnswer signUp(@Valid @RequestBody NewMember request) {
        // bcrypt takes at most 72 bytes, and a letter such as é needs two of them.
        if (request.password().getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "This password is too long");
        }
        Member saved = members.signUp(request.username(), request.password());
        return new MemberAnswer(saved.getId(), saved.getUsername());
    }
}
`);
const memberService = java(main, 'MemberService', `import org.springframework.http.HttpStatus;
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

    public Member signUp(String username, String password) {
        if (members.existsByUsername(username)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This name is already taken");
        }
        return members.save(new Member(username, encoder.encode(password)));
    }
}
`);
const databaseUsers = java(main, 'DatabaseUsers', `import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
public class DatabaseUsers implements UserDetailsService {

    private final MemberRepository members;

    public DatabaseUsers(MemberRepository members) {
        this.members = members;
    }

    @Override
    public UserDetails loadUserByUsername(String username) {
        Member member = members.findByUsername(username)
            .orElseThrow(() -> new UsernameNotFoundException("No such member"));
        return User.withUsername(member.getUsername())
            .password(member.getPasswordHash())
            .build();
    }
}
`);
const securityConfig = (rules: string, methods = false) => `import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
${methods ? 'import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;\n' : ''}import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
${methods ? '@EnableMethodSecurity\n' : ''}public class SecurityConfig {

    @Bean
    SecurityFilterChain rules(HttpSecurity http) {
        return http
            .authorizeHttpRequests(requests -> requests
${rules}
            .httpBasic(Customizer.withDefaults())
            .csrf(csrf -> csrf.disable())
            .sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .build();
    }

    @Bean
    PasswordEncoder passwordEncoder() {
        return PasswordEncoderFactories.createDelegatingPasswordEncoder();
    }
}
`;
const booksSql = `
create table books (
    id bigint generated always as identity primary key,
    title text not null,
    author text not null
);

insert into books (title, author) values
    ('Emma', 'Jane Austen'),
    ('Dracula', 'Bram Stoker');
`;

const login: Lesson = {
  estimatedMinutes: 85,
  objectives: [
    { id: 'o1', text: 'Say what changes the moment you add Spring Security to a project.' },
    { id: 'o2', text: 'Write the rules that say which addresses are open and which need a login.' },
    { id: 'o3', text: 'Let people sign up, and store only a hash of their password.' },
    { id: 'o4', text: 'Let Spring check a login against the members in your own database.' },
    { id: 'o5', text: 'Tell 401 from 403, and say when CSRF protection may be off.' },
  ],
  newTerms: [
    { term: 'Spring Security', plain: 'The part of Spring that checks who is asking before your code runs.', concept: 'spring-security' },
    { term: 'filter', plain: 'Code that sees a request before your controller does. It may let the request through, or answer it at once.' },
    { term: 'filter chain', plain: 'The row of filters that every request walks through. Your rules live there.', concept: 'spring-security' },
    { term: 'HTTP Basic', plain: 'The simplest login: the name and the password travel with every request, in one header.', concept: 'spring-security' },
    { term: 'Base64', plain: 'A way to write any data with ordinary letters and digits. It hides nothing: everybody can turn it back.' },
    { term: 'HTTPS', plain: 'The private, locked version of HTTP. Nobody in between can read or change the messages.', concept: 'tls' },
    { term: 'CSRF', plain: 'A trick where a bad page makes your browser send a request to a site where you are logged in.', concept: 'csrf' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A doorman for your library',
      intro: 'So far, your library had no door. Anybody could walk in and change the books. Now you hire a doorman.',
      pairs: [
        { icon: '🚪', everyday: 'The doorman, who sees every visitor first', idea: 'The [[filter chain]]: it runs before your controllers' },
        { icon: '📋', everyday: 'The list on the wall: "reading room open to all, office for staff"', idea: 'Your rules for addresses' },
        { icon: '📒', everyday: 'The book with the names of all members', idea: 'The `UserDetailsService`: it looks up one person' },
        { icon: '🔏', everyday: 'A stamp that proves the secret word, without writing it down', idea: 'The `PasswordEncoder`: it compares a password with a hash' },
      ],
      limits: 'A doorman remembers a face. The login in this lesson does not: every request must show the name and the password again.',
    },
    {
      kind: 'text',
      heading: 'One new starter, and everything is closed',
      body: 'You add [[Spring Security]] with one starter in pom.xml: `spring-boot-starter-security`.\n\nStart the app again without any other change. Now **every** address answers 401, even `GET /books`. A browser is sent to a login page instead. You did not break anything. Spring Security closes all doors first, and you open the ones you want.\n\nThat is a good order. If you forget a rule, a door stays shut. Somebody complains, and you fix it. The other way round, nobody would tell you that a door is open.\n\nUntil you write your own login, Spring makes one user called `user`. Its password is new at every start, and it stands in the output of the app.',
    },
    {
      kind: 'code',
      heading: 'Two rules for a start',
      language: 'java',
      code: `void rules(HttpSecurity http) {
    http.authorizeHttpRequests(requests -> requests
        .requestMatchers(HttpMethod.GET, "/books").permitAll()
        .anyRequest().authenticated());
}`,
      caption: 'Read it like a list on the wall. GET /books: open to everybody. Any other request: only with a login.',
    },
    {
      kind: 'text',
      heading: 'How to read these lines',
      body: 'Spring hands you `http`. This object collects all your wishes about safety.\n\n- `authorizeHttpRequests` asks: who may send which request? Your [[lambda]] answers. It gets an empty list of rules, here called `requests`, and adds to it.\n- Each rule has two halves. The first half picks requests: `requestMatchers(...)` or `anyRequest()`.\n- The second half decides: `permitAll()` lets everybody in, and `authenticated()` wants a login.\n\nThe other settings have the same shape: a name, and a lambda that says what you want.',
    },
    {
      kind: 'code',
      heading: 'The whole configuration',
      language: 'java',
      code: `import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.http.SessionCreationPolicy;

@Configuration
public class SecurityConfig {

    @Bean
    SecurityFilterChain rules(HttpSecurity http) {
        return http
            .authorizeHttpRequests(requests -> requests
                .requestMatchers(HttpMethod.GET, "/books").permitAll()
                .requestMatchers(HttpMethod.POST, "/members").permitAll()
                .anyRequest().authenticated())
            .httpBasic(Customizer.withDefaults())
            .csrf(csrf -> csrf.disable())      // explained below
            .sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .build();
    }
}`,
      caption: 'The rules stand at the top, now three of them. The last one catches all the rest. Always end with it. Below them are three more settings, which come next.',
    },
    {
      kind: 'text',
      heading: 'What does this mean?',
      body: '- A `SecurityFilterChain` is a bean. Spring puts every request through it, before your controllers.\n- `requestMatchers` picks requests, by method and address. Without a method, the rule counts for all of them.\n- `httpBasic` switches on [[HTTP Basic]], the simplest login. `Customizer.withDefaults()` means: I have no special wishes.\n- `csrf` is about a trick with cookies. A box further down explains why it may be off here.\n- `STATELESS` means: do not remember anybody. Every request must bring its own login.\n- `build()` ends the list and makes the chain.\n\nWhy is `POST /members` open? People who sign up have no password yet. They cannot log in first.',
    },
    {
      kind: 'trace',
      heading: 'The first rule that fits decides',
      intro: 'Here is the idea behind the rules, in plain Java. This is a small model, not the real code of Spring.',
      language: 'java',
      code: `import java.util.List;

record Rule(String path, boolean open) {}

public class Main {
    static boolean isOpen(String asked, List<Rule> rules) {
        for (Rule rule : rules) {
            if (rule.path().equals(asked) || rule.path().equals("any")) {
                return rule.open();
            }
        }
        return false;
    }

    public static void main(String[] args) {
        List<Rule> rules = List.of(new Rule("/books", true), new Rule("any", false));
        System.out.println("/books open? " + isOpen("/books", rules));
        System.out.println("/me open? " + isOpen("/me", rules));
    }
}`,
      steps: [
        { line: 16, say: 'Two rules, in this order. The books are open. The word "any" fits everything else, and it is closed.', vars: { rules: '[/books open, any closed]' } },
        { line: 17, say: 'Somebody asks for /books. The method looks at the rules from the top.', vars: { rules: '[/books open, any closed]', asked: '"/books"' } },
        { line: 8, say: 'The first rule is about /books. It fits.', vars: { asked: '"/books"', rule: '/books open' } },
        { line: 9, say: 'So this rule decides. The second rule is never looked at.', vars: { asked: '"/books"', rule: '/books open' }, out: '/books open? true' },
        { line: 18, say: 'Now somebody asks for /me.', vars: { rules: '[/books open, any closed]', asked: '"/me"' } },
        { line: 8, say: 'The first rule does not fit, so the loop goes on to the second one. "any" always fits.', vars: { asked: '"/me"', rule: 'any closed' } },
        { line: 9, say: 'The answer is no. This address needs a login, although nobody wrote a rule for it.', vars: { asked: '"/me"', rule: 'any closed' }, out: '/me open? false' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'The order of your rules counts',
      body: 'Put exact rules first and `anyRequest()` last. A wide rule at the top swallows everything below it.\n\nSpring even refuses to start when you write a rule after `anyRequest()`. But it cannot warn you about `requestMatchers("/**").permitAll()` at the top. That line opens the whole app.',
    },
    {
      kind: 'code',
      heading: 'Turning a password into a hash',
      language: 'java',
      code: `// a bean in SecurityConfig
@Bean
PasswordEncoder passwordEncoder() {
    return PasswordEncoderFactories.createDelegatingPasswordEncoder();
}

void show(PasswordEncoder encoder) {
    String hash = encoder.encode("correct horse battery");
    System.out.println(hash);     // {bcrypt}$2a$10$N9qo8uLOickgx2ZMRZoMye...

    encoder.matches("correct horse battery", hash);   // true
    encoder.matches("wrong horse", hash);             // false
}`,
      caption: 'You know bcrypt from the lesson on password hashing. This encoder also writes the name of the method in front.',
    },
    {
      kind: 'text',
      heading: 'Why the name in front?',
      body: 'One day, a better method than bcrypt will be the usual choice. Then new passwords get the new name in front. The old ones still say `{bcrypt}`, so both can be checked. Nobody has to choose a new password.\n\nEach hash also has its own salt inside. Two members with the same password get two different hashes. So never compare two hashes with `equals`. Ask `matches`.',
    },
    {
      kind: 'code',
      heading: 'Telling Spring where your members are',
      language: 'java',
      code: `@Service
public class DatabaseUsers implements UserDetailsService {

    private final MemberRepository members;

    public DatabaseUsers(MemberRepository members) {
        this.members = members;
    }

    @Override
    public UserDetails loadUserByUsername(String username) {
        Member member = members.findByUsername(username)
            .orElseThrow(() -> new UsernameNotFoundException("No such member"));
        return User.withUsername(member.getUsername())
            .password(member.getPasswordHash())     // the hash, never the password
            .build();
    }
}`,
      caption: '`UserDetails` is the shape that Spring wants for a person: a name and a hash. You only look somebody up. You do not compare the password yourself. Spring does that, with your PasswordEncoder.',
    },
    {
      kind: 'code',
      heading: 'What travels with the request',
      language: 'http',
      code: `GET /me HTTP/1.1
Host: localhost:8080
Authorization: Basic YWRhOnNlY3JldA==`,
      caption: 'With HTTP Basic, the login is in the header Authorization. The strange text is `ada:secret`, written in [[Base64]]. It looks like a secret, but everybody can turn it back.',
    },
    {
      kind: 'sequence',
      heading: 'A login with HTTP Basic',
      intro: 'Ada asks for /me and sends her name and password along.',
      lanes: [
        { id: 'ada', label: 'Ada', icon: '👩', sub: 'the client' },
        { id: 'chain', label: 'Filter chain', icon: '🚪', sub: 'Spring Security' },
        { id: 'users', label: 'DatabaseUsers', icon: '📒', sub: 'your class' },
        { id: 'encoder', label: 'PasswordEncoder', icon: '🔏', sub: 'bcrypt' },
        { id: 'me', label: 'MeController', icon: '📖', sub: 'your class' },
      ],
      steps: [
        { from: 'ada', to: 'chain', label: 'GET /me + login', note: 'The header Authorization carries the name and the password, written in Base64.' },
        { from: 'chain', to: 'users', label: 'who is ada?', note: 'Spring calls your loadUserByUsername with the name from the header.' },
        { from: 'users', to: 'chain', label: 'name + hash', note: 'Your class finds the row and gives back the name and the stored hash.' },
        { from: 'chain', to: 'encoder', label: 'does it match?', note: 'The encoder mixes the password that was sent with the salt from the hash. It compares the two results.' },
        { from: 'encoder', to: 'chain', label: 'yes', note: 'They are the same, so this really is Ada. Now the rules for /me are looked at. They want a login, and there is one.', tone: 'good' },
        { from: 'chain', to: 'me', label: 'me(principal)', note: 'Only now your controller runs. The Principal tells it who is asking.' },
        { from: 'me', to: 'ada', label: '200 OK', note: 'Ada gets her answer. The next request starts again from the beginning.', tone: 'good' },
      ],
    },
    {
      kind: 'code',
      heading: 'Who is asking?',
      language: 'java',
      code: `import java.security.Principal;

@RestController
public class MeController {

    public record Me(String username) {}

    @GetMapping("/me")
    public Me me(Principal principal) {         // Spring fills this in
        return new Me(principal.getName());
    }
}`,
      caption: 'Ask for a `Principal`, and Spring hands you the person who logged in. The name in it was checked. A name in the JSON of a request was not.',
    },
    {
      kind: 'text',
      heading: 'Signing up',
      body: 'A sign-up address takes a name and a password, and makes a member. Three rules keep it safe:\n\n- **Store only the hash.** Call `encoder.encode(password)` before you save.\n- **Never send the password or the hash back.** Answer with a record of its own that has neither of them.\n- **Never print the password.** A record prints all its parts, so `System.out.println(request)` already shows it.\n\nAsk for a long password, for example at least 12 characters. Long beats strange: four words are easier to remember than `Xy7!q`. There is an upper limit too: bcrypt takes at most 72 bytes. That is 72 plain letters, but a letter such as é needs two bytes. For a longer password, the encoder throws an exception. So check the length first, and answer 400.',
    },
    {
      kind: 'code',
      heading: 'Sign-up in a service',
      language: 'java',
      code: `@Service
public class SignUpDesk {

    private final MemberRepository members;
    private final PasswordEncoder encoder;

    public SignUpDesk(MemberRepository members, PasswordEncoder encoder) {
        this.members = members;
        this.encoder = encoder;
    }

    public Member signUp(String username, String password) {
        if (members.existsByUsername(username)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This name is already taken");
        }
        return members.save(new Member(username, encoder.encode(password)));
    }
}`,
      caption: '`ResponseStatusException` is a ready-made exception from Spring. You hand it a status code and a message, so you need no class of your own. CONFLICT is 409.',
    },
    {
      kind: 'callout',
      tone: 'insight',
      title: 'One answer for two mistakes',
      body: 'A wrong password gives 401. An unknown name gives 401 too, with exactly the same answer. Spring even spends the same time on both.\n\nThat is on purpose. "This name does not exist" would help a thief, who could try a million names and learn who is a member.\n\nSign-up has the same leak: "This name is already taken" tells something too. For user names, most sites accept that. With email addresses, careful sites always say "Look in your mailbox".',
    },
    {
      kind: 'text',
      heading: 'HTTP Basic is simple, so know its limits',
      body: '[[Base64]] is not a lock. Everybody who sees the header can read the password. So outside your own computer, use HTTP Basic only over [[HTTPS]].\n\nWebsites for people mostly use a login form instead. After the login, the server makes a session and sends a cookie. The browser then shows that cookie with every request. Spring does all of that with `formLogin` in place of `httpBasic`.\n\nIn this lesson, programs talk to our backend. For them, HTTP Basic is enough. Two lessons from now, you replace it with tokens.\n\nOne thing is still missing for a real site. A thief may try thousands of passwords for one name. Good sites make them wait after a few wrong ones. Spring Security does not do that by itself.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'When may CSRF protection be off?',
      body: 'A browser sends cookies by itself. A bad page can use that: it makes your browser send a request, and your cookie travels along. This trick is called [[CSRF]].\n\nSpring blocks it. It wants a secret value from your own page with every POST, PUT and DELETE. Without that value, the answer is 403.\n\nSwitch this off only when nothing logs in by itself: no cookies, no sessions, only a header that a program adds each time. That is our case.\n\nDo your users log in with a browser and a cookie? Then leave it on. A browser also remembers an HTTP Basic login, so the same is true there.',
    },
    {
      kind: 'code',
      heading: '401 or 403?',
      language: 'http',
      code: `GET /me                                 (no login)
HTTP/1.1 401 Unauthorized               "Who are you? Log in first."

POST /books                             (Ada is logged in, but not staff)
HTTP/1.1 403 Forbidden                  "I know who you are. You may not do this."`,
      caption: 'The word Unauthorized is badly chosen: 401 is about who you are. 403 is about what you may do. The next lesson is about 403.',
    },
    {
      kind: 'summary',
      points: [
        'With Spring Security, every address is closed until you open it.',
        'Rules are read from the top, and the first one that fits decides. End with `anyRequest().authenticated()`.',
        'Store only what `PasswordEncoder.encode` gives you. Never send, store or print the password itself.',
        'A `UserDetailsService` looks up the member. Spring compares the password.',
        '401 means "log in first", 403 means "you may not". A wrong name and a wrong password get the same answer.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Saving the password as it came in, "just for now".', why: 'Everybody who can read the table then knows every password. Many people use the same one for their mail. Spring also cannot log anybody in, because it expects a hash.', fix: 'Call `encoder.encode(password)` in the sign-up method, from the first day.' },
    { mistake: 'Getting 403 for every POST, although the login is right.', why: 'CSRF protection is still on. It wants a secret value that your program does not send.', fix: 'For a backend without cookies and sessions, switch it off in the filter chain. With cookies, keep it on and send the value.' },
    { mistake: 'Getting 401 where you expected 400 or 404 on an open address.', why: 'For some errors, the app goes to its own page `/error` inside. That address is closed too, so the visitor sees 401.', fix: 'Answer errors directly as JSON, with `spring.mvc.problemdetails.enabled=true`. Or open `/error` with `permitAll`.' },
  ],
  realWorld: [
    'Password lists are stolen from companies every year. When only slow hashes with a salt are stored, a thief still has to guess each password one by one.',
    'Many companies do not store passwords at all. They let a login service do it, and Spring Security talks to that service.',
    'In a review, the first thing a careful colleague looks for is the last rule. Is it `anyRequest().authenticated()`?',
  ],
  activities: [
    {
      kind: 'match',
      id: 'which-answer',
      title: 'What Does the Doorman Say?',
      brief: 'The rules are those of the lesson: `GET /books` and `POST /members` are open, everything else needs a login. Match each request with its answer.',
      difficulty: 2,
      xp: 60,
      hints: ['First ask: is this address open? Only then the login matters.', '401 means that the app does not know who is asking.'],
      targets: [
        { id: 'ok', label: 'It works', detail: 'A status code that starts with 2' },
        { id: 'who', label: '401', detail: 'Who are you?' },
        { id: 'no', label: '403', detail: 'You may not do this' },
      ],
      cards: [
        { id: 'c1', label: 'GET /books, without a login', targetId: 'ok', wrongFeedback: 'This address is open to everybody, so no login is needed.' },
        { id: 'c2', label: 'GET /me, with the wrong password', targetId: 'who', wrongFeedback: 'The password does not fit, so the app does not know who is asking.' },
        { id: 'c3', label: 'GET /me, with a name that nobody has', targetId: 'who', wrongFeedback: 'An unknown name gets the same answer as a wrong password.' },
        { id: 'c4', label: 'POST /members, from somebody new', targetId: 'ok', wrongFeedback: 'Signing up must be open. A new person cannot log in yet.' },
        { id: 'c5', label: 'A correct login, but only staff may do this', targetId: 'no', wrongFeedback: 'The app knows who is asking. This person just may not do it.' },
        { id: 'c6', label: 'An address without a rule of its own, without a login', targetId: 'who', wrongFeedback: 'The last rule, for any other request, wants a login.' },
      ],
    },
    {
      kind: 'java',
      id: 'small-doorman',
      title: 'Warm-Up: Be the Doorman',
      brief: 'Decide in plain Java what Spring Security will decide for you later. This model gets an address and two facts about the visitor, and gives back a status code.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `if (address.equals("/books")) return 200;`.',
        'Job 2: `loggedIn` is true or false. So "no login" is `!loggedIn`.',
        'Job 3 has two conditions: the address is "/staff", **and** the visitor is not staff. Join them with `&&`.',
        'Job 3 in full: `if (address.equals("/staff") && !staff) return 403;`.',
      ],
      starter: [
        {
          name: 'Doorman.java',
          source: `class Doorman {

    /** Gives back 200 (come in), 401 (who are you?) or 403 (you may not do this). */
    int answer(String address, boolean loggedIn, boolean staff) {
        // 1. The address "/books" is open to everybody. Give back 200.

        // 2. All other addresses need a login. Without one, give back 401.

        // 3. The address "/staff" is only for staff. For other people, give back 403.

        return 200;
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        // You do not need to change anything here.
        Doorman doorman = new Doorman();
        System.out.println("A stranger at /books: " + doorman.answer("/books", false, false));
        System.out.println("A stranger at /me: " + doorman.answer("/me", false, false));
        System.out.println("Ada, a member, at /me: " + doorman.answer("/me", true, false));
        System.out.println("Ada, a member, at /staff: " + doorman.answer("/staff", true, false));
        System.out.println("Lin, who is staff, at /staff: " + doorman.answer("/staff", true, true));
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'Doorman.java',
          source: `class Doorman {

    /** Gives back 200 (come in), 401 (who are you?) or 403 (you may not do this). */
    int answer(String address, boolean loggedIn, boolean staff) {
        // 1. The address "/books" is open to everybody. Give back 200.
        if (address.equals("/books")) return 200;

        // 2. All other addresses need a login. Without one, give back 401.
        if (!loggedIn) return 401;

        // 3. The address "/staff" is only for staff. For other people, give back 403.
        if (address.equals("/staff") && !staff) return 403;

        return 200;
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        // You do not need to change anything here.
        Doorman doorman = new Doorman();
        System.out.println("A stranger at /books: " + doorman.answer("/books", false, false));
        System.out.println("A stranger at /me: " + doorman.answer("/me", false, false));
        System.out.println("Ada, a member, at /me: " + doorman.answer("/me", true, false));
        System.out.println("Ada, a member, at /staff: " + doorman.answer("/staff", true, false));
        System.out.println("Lin, who is staff, at /staff: " + doorman.answer("/staff", true, true));
    }
}
`,
        },
      ],
      tests: [
        { id: 't1', description: 'A stranger may look at /books', assert: 'Check.same(200, new Doorman().answer("/books", false, false))' },
        { id: 't2', description: 'A stranger gets 401 at /me and at /staff', assert: 'Check.same("401 and 401", new Doorman().answer("/me", false, false) + " and " + new Doorman().answer("/staff", false, false))' },
        { id: 't3', description: 'A member may open /me', assert: 'Check.same(200, new Doorman().answer("/me", true, false))' },
        { id: 't4', description: 'A member gets 403 at /staff', assert: 'Check.same(403, new Doorman().answer("/staff", true, false))' },
        { id: 't5', description: 'Staff may open /staff', assert: 'Check.same(200, new Doorman().answer("/staff", true, true))' },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'project',
      id: 'members-only',
      title: 'Members Only',
      brief: 'Open two addresses of the library, close all the others, and let members sign up and log in.',
      difficulty: 4,
      xp: 160,
      folder: 'spring-login',
      hints: [
        'Begin with the filter chain from the lesson. Your editor can add the imports. `Customizer` comes from `org.springframework.security.config`.',
        'MemberService gets the encoder like every other bean: as a second value in its constructor.',
        'Does the login fail with the right password? Look into the table `members`. The hash must start with `{bcrypt}`.',
        '`DatabaseUsers` needs the MemberRepository in its constructor. The method `findByUsername` is already there.',
        'Do you get 403 when you sign up? Then CSRF protection is still on.',
      ],
      steps: [
        'Run `LocalDatabase`, then `LibraryApplication`. Open `http://localhost:8080/books`. You see a login page: everything is closed.',
        'In `SecurityConfig`, write a `SecurityFilterChain`. `GET /books` and `POST /members` are open. Every other request needs a login, with HTTP Basic.',
        'In the same method, switch CSRF protection off and choose `STATELESS`. There are no cookies here.',
        'Add a second bean to `SecurityConfig`: a `PasswordEncoder`, as in the lesson.',
        'In `MemberService`, ask for the `PasswordEncoder`. Save the hash of the password, not the password.',
        'In `DatabaseUsers`, look the member up, and give Spring the name and the hash. If there is no such member, throw a `UsernameNotFoundException`.',
        'Start the app again and run `TryIt` in src/test/java. It saves you the work with curl: it signs Ada up, and tries good and bad logins. Compare the numbers with the comments.',
        'Open `http://localhost:8080/me` in the browser and log in as Ada. Then check your project here.',
      ],
      starter: [
        pom('library', ['validation', 'jpa', 'flyway', 'security']),
        application('library'),
        settings(),
        {
          name: 'src/main/resources/db/migration/V1__members_and_books.sql',
          source: `create table members (
    id bigint generated always as identity primary key,
    username text not null unique,
    password_hash text not null
);
${booksSql}`,
        },
        bookEntity, bookRepository, bookController, meController,
        loginMember, memberRepository, memberController,
        java(main, 'MemberService', `import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class MemberService {

    private final MemberRepository members;

    public MemberService(MemberRepository members) {
        this.members = members;
    }

    public Member signUp(String username, String password) {
        if (members.existsByUsername(username)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This name is already taken");
        }
        // 3. This saves the password itself. Save its hash instead.
        return members.save(new Member(username, password));
    }
}
`),
        java(main, 'SecurityConfig', `import org.springframework.context.annotation.Configuration;

@Configuration
public class SecurityConfig {

    // 1. A SecurityFilterChain: GET /books and POST /members are open, the rest needs a login.

    // 2. A PasswordEncoder.

}
`),
        java(main, 'DatabaseUsers', `import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
public class DatabaseUsers implements UserDetailsService {

    @Override
    public UserDetails loadUserByUsername(String username) {
        // 4. Look the member up, and give back the name and the hash.
        throw new UsernameNotFoundException("No such member");
    }
}
`),
        localDatabase('library'),
        tryIt(`
String ada = "{\\"username\\": \\"ada\\", \\"password\\": \\"correct horse battery\\"}";
send("GET", "/books", null, null);                                  // 200
send("POST", "/members", null, ada);                                // 201 (409 when Ada is there already)
send("GET", "/me", null, null);                                     // 401
send("GET", "/me", basic("ada", "correct horse battery"), null);    // 200
send("GET", "/me", basic("ada", "wrong horse"), null);              // 401
send("GET", "/me", basic("nobody", "correct horse battery"), null); // 401
`),
      ],
      checks: [checkDatabase('library'), java(test, 'LoginCheck', `${checkImports}
import org.springframework.security.crypto.factory.PasswordEncoderFactories;

@SpringBootTest
@AutoConfigureMockMvc
@ContextConfiguration(initializers = CheckDatabase.class)
class LoginCheck {

    static final String PASSWORD = "seven green bicycles";

    @Autowired
    MockMvcTester app;

    @Autowired
    JdbcClient db;
${expectHelper}
    MvcTestResult signUp(String username, String password) {
        return app.post().uri("/members").contentType(MediaType.APPLICATION_JSON)
            .content("{\\"username\\": \\"" + username + "\\", \\"password\\": \\"" + password + "\\"}").exchange();
    }

    MvcTestResult me(String username, String password) {
        String login = Base64.getEncoder().encodeToString((username + ":" + password).getBytes());
        return app.get().uri("/me").header("Authorization", "Basic " + login).exchange();
    }

    @Test
    void booksAreOpen() {
        expect("GET /books without a login", 200, app.get().uri("/books").exchange());
    }

    @Test
    void theRestIsClosed() {
        expect("GET /me without a login", 401, app.get().uri("/me").exchange());
        expect("GET /attic without a login (an address without a rule of its own)", 401, app.get().uri("/attic").exchange());
        expect("POST /books without a login (403 means that CSRF protection is still on)", 401,
            app.post().uri("/books").contentType(MediaType.APPLICATION_JSON).content("{\\"title\\": \\"Emma\\", \\"author\\": \\"Jane Austen\\"}").exchange());
    }

    @Test
    void signsUp() throws Exception {
        MvcTestResult answer = signUp("grace", PASSWORD);
        expect("POST /members with a new name, without a login", 201, answer);
        assertThat(answer.getResponse().getContentAsString()).as("The answer of POST /members").contains("grace").doesNotContain(PASSWORD).doesNotContain("$2");
        expect("POST /members with the password abc", 400, signUp("short", "abc"));
    }

    @Test
    void storesOnlyTheHash() {
        expect("POST /members with a new name, without a login", 201, signUp("linus", PASSWORD));
        String stored = db.sql("select password_hash from members where username = 'linus'").query(String.class).single();
        assertThat(stored).as("The column password_hash of a new member").doesNotContain(PASSWORD);
        boolean fits;
        try {
            fits = PasswordEncoderFactories.createDelegatingPasswordEncoder().matches(PASSWORD, stored.startsWith("{") ? stored : "{bcrypt}" + stored);
        } catch (IllegalArgumentException e) {
            fits = false;
        }
        if (!fits) throw new AssertionError("The column password_hash does not hold a hash of the password from a PasswordEncoder. It holds: " + stored);
    }

    @Test
    void logsIn() {
        expect("POST /members with a new name, without a login", 201, signUp("ada", PASSWORD));
        MvcTestResult answer = me("ada", PASSWORD);
        expect("GET /me with the right name and password", 200, answer);
        assertThat(answer).bodyJson().extractingPath("$.username").as("The username in the answer of GET /me").isEqualTo("ada");
    }

    @Test
    void refusesBadLogins() throws Exception {
        expect("POST /members with a new name, without a login", 201, signUp("alan", PASSWORD));
        MvcTestResult wrong = me("alan", "seven blue bicycles");
        MvcTestResult unknown = me("zorro", PASSWORD);
        expect("GET /me with the right name and password", 200, me("alan", PASSWORD));
        expect("GET /me with a wrong password", 401, wrong);
        expect("GET /me with a name that nobody has", 401, unknown);
        assertThat(unknown.getResponse().getContentAsString()).as("The answer for an unknown name, compared with the answer for a wrong password")
            .isEqualTo(wrong.getResponse().getContentAsString());
    }
}
`)],
      tests: [
        { id: 'booksAreOpen', description: '`GET /books` works without a login' },
        { id: 'theRestIsClosed', description: 'All other addresses answer 401 without a login' },
        { id: 'signsUp', description: '`POST /members` answers 201, and its answer has no password in it' },
        { id: 'storesOnlyTheHash', description: 'The database holds a hash, not the password' },
        { id: 'logsIn', description: 'A member can log in and sees their own name at `GET /me`' },
        { id: 'refusesBadLogins', description: 'A wrong password and an unknown name get the same 401' },
      ],
      solution: [
        memberService,
        databaseUsers,
        java(main, 'SecurityConfig', securityConfig(`                .requestMatchers(HttpMethod.GET, "/books").permitAll()
                .requestMatchers(HttpMethod.POST, "/members").permitAll()
                .anyRequest().authenticated())`)),
      ],
      solutionAfterAttempts: 4,
    },
    {
      kind: 'quiz',
      id: 'quiz',
      title: 'Doors and Passwords',
      brief: 'Read a list of rules, and find the mistakes that let the wrong people in.',
      difficulty: 3,
      xp: 90,
      hints: ['The first rule that fits decides.', 'Ask what a thief could learn from each answer.'],
      passThreshold: 0.75,
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading', prompt: 'A colleague wrote these rules. Who can call `GET /members`?', codeLanguage: 'java',
          code: `requests
    .requestMatchers("/**").permitAll()
    .requestMatchers("/members").authenticated()
    .anyRequest().authenticated()`,
          options: [
            { id: 'a', text: 'Only people who are logged in', feedback: 'That is what the second rule says. But is it ever reached?' },
            { id: 'b', text: 'Nobody', feedback: 'No rule here closes an address for everybody.' },
            { id: 'c', text: 'Everybody' },
          ],
          correct: ['c'], explanation: 'The first rule fits every address, and the first rule that fits decides. The other two are never looked at.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario', prompt: 'You add the security starter and nothing else. What does `GET /books` answer to a program without a login?',
          options: [
            { id: 'a', text: '401' },
            { id: 'b', text: '200, as before', feedback: 'Spring Security closes every address first. You open the ones you want.' },
            { id: 'c', text: '404', feedback: 'The address still exists. It is only closed.' },
          ],
          correct: ['a'], explanation: 'Everything is closed until you write rules of your own.',
        },
        {
          id: 'q3', type: 'fill', style: 'fill-gap', prompt: 'This line stores a new member. Which method of the `PasswordEncoder` is missing?', codeLanguage: 'java',
          code: 'members.save(new Member(username, encoder.____(password)));',
          accept: ['encode'], explanation: '`encode` turns the password into a hash with its own salt. Only that goes into the table.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept', prompt: 'Two members chose the same password. What is true about their hashes in the table?',
          options: [
            { id: 'a', text: 'They are the same, because the password is the same', feedback: 'Then one look at the table would show who shares a password. The salt prevents that.' },
            { id: 'b', text: 'They are different, because each hash has its own salt' },
            { id: 'c', text: 'Spring refuses the second member', feedback: 'It must not even know that the passwords are the same.' },
          ],
          correct: ['b'], explanation: 'Every hash gets its own salt. That is why you ask `matches`, and never compare two hashes with `equals`.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario', prompt: 'Your website has a login form and a session cookie. Every POST answers 403. A forum says: "Just disable CSRF." What do you do?',
          options: [
            { id: 'a', text: 'Disable it. The forum post has many likes', feedback: 'Then any bad page can send requests in the name of your users.' },
            { id: 'b', text: 'Allow POST for everybody with permitAll', feedback: 'That opens the addresses, and the check for CSRF still says no.' },
            { id: 'c', text: 'Keep it on, and let your page send the secret value along' },
          ],
          correct: ['c'], explanation: 'The browser sends the cookie by itself, so the protection is needed. It may be off only where nothing logs in by itself.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario', prompt: 'Somebody logs in with a name that does not exist. What should the answer be?',
          options: [
            { id: 'a', text: '404, "There is no member with this name"', feedback: 'That tells a thief which names are worth trying.' },
            { id: 'b', text: 'The same 401 as for a wrong password' },
            { id: 'c', text: '403, because the person may not enter', feedback: '403 is for somebody whom the app already knows.' },
          ],
          correct: ['b'], explanation: 'With the same answer for both mistakes, nobody can find out who is a member.',
        },
      ],
    },
  ],
  masteryRequires: ['members-only', 'quiz'],
};

/* ================================================================== */
/* spring.roles                                                         */
/* ================================================================== */

const role = java(main, 'Role', `public enum Role {
    MEMBER, LIBRARIAN
}
`);
const roleMember = java(main, 'Member', `import jakarta.persistence.Entity;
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
    private String passwordHash;
    @Enumerated(EnumType.STRING)
    private Role role;

    protected Member() {
    }

    public Member(String username, String passwordHash, Role role) {
        this.username = username;
        this.passwordHash = passwordHash;
        this.role = role;
    }

    public Long getId() { return id; }
    public String getUsername() { return username; }
    public String getPasswordHash() { return passwordHash; }
    public Role getRole() { return role; }
}
`);
const roleMemberService: JavaFile = { ...memberService, source: memberService.source.replace('encoder.encode(password))', 'encoder.encode(password), Role.MEMBER)') };
const roleDatabaseUsers: JavaFile = { ...databaseUsers, source: databaseUsers.source.replace('            .build();', '            .roles(member.getRole().name())\n            .build();') };
const membersWithRoleSql = `create table members (
    id bigint generated always as identity primary key,
    username text not null unique,
    password_hash text not null,
    role text not null check (role in ('MEMBER', 'LIBRARIAN'))
);
`;
/** Starts the app with three people in it. It is in src/test/java, so it can never be part of the finished app. */
const samples = java(test, 'LibraryWithSamples', `import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;

/**
 * Run this class instead of LibraryApplication. It starts the same app, and adds three people to try it with:
 * ada and ben are members, lin is a librarian. All three have the password "correct horse battery".
 */
public class LibraryWithSamples {

    public static void main(String[] args) {
        SpringApplication.from(LibraryApplication::main).with(Samples.class).run(args);
    }

    @TestConfiguration
    static class Samples {

        @Bean
        ApplicationRunner addPeople(MemberRepository members, PasswordEncoder encoder) {
            return args -> {
                if (members.existsByUsername("ada")) return;
                String hash = encoder.encode("correct horse battery");
                members.save(new Member("ada", hash, Role.MEMBER));
                members.save(new Member("ben", hash, Role.MEMBER));
                members.save(new Member("lin", hash, Role.LIBRARIAN));
            };
        }
    }
}
`);
const loanEntity = java(main, 'Loan', `import jakarta.persistence.Entity;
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
    private Long bookId;
    private Long memberId;
    private LocalDate dueOn;

    protected Loan() {
    }

    public Loan(Long bookId, Long memberId, LocalDate dueOn) {
        this.bookId = bookId;
        this.memberId = memberId;
        this.dueOn = dueOn;
    }

    public Long getId() { return id; }
    public Long getBookId() { return bookId; }
    public Long getMemberId() { return memberId; }
    public LocalDate getDueOn() { return dueOn; }
}
`);
const loanController = (safe: boolean) => java(main, 'LoanController', `import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import java.security.Principal;
import java.time.LocalDate;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class LoanController {

${safe ? '    public record NewLoan(@NotNull Long bookId) {}' : '    // 5. Whose loan is it? Do not let the request decide.\n    public record NewLoan(@NotNull Long bookId, @NotNull Long memberId) {}'}
    public record LoanAnswer(Long id, Long bookId, Long memberId, LocalDate dueOn) {}

    private final LoanService loans;

    public LoanController(LoanService loans) {
        this.loans = loans;
    }

    @GetMapping("/loans")
    public List<LoanAnswer> mine(Principal principal) {
        return loans.mine(principal.getName()).stream().map(LoanController::answer).toList();
    }

    @GetMapping("/loans/{id}")
    public LoanAnswer one(@PathVariable long id, Principal principal) {
        return answer(loans.find(id, principal.getName()));
    }

    @PostMapping("/loans")
    @ResponseStatus(HttpStatus.CREATED)
${safe ? `    public LoanAnswer borrow(@Valid @RequestBody NewLoan request, Principal principal) {
        return answer(loans.borrow(request.bookId(), principal.getName()));
    }` : `    public LoanAnswer borrow(@Valid @RequestBody NewLoan request) {
        return answer(loans.borrow(request.bookId(), request.memberId()));
    }`}

    @GetMapping("/staff/loans")
    public List<LoanAnswer> everybody() {
        return loans.everybody().stream().map(LoanController::answer).toList();
    }

    private static LoanAnswer answer(Loan loan) {
        return new LoanAnswer(loan.getId(), loan.getBookId(), loan.getMemberId(), loan.getDueOn());
    }
}
`);

const roles: Lesson = {
  estimatedMinutes: 75,
  objectives: [
    { id: 'o1', text: 'Give every member a role, and keep it in the database.' },
    { id: 'o2', text: 'Close an address for everybody who does not have the right role.' },
    { id: 'o3', text: 'Protect a method of a service with @PreAuthorize.' },
    { id: 'o4', text: 'Make sure that people reach only their own things.' },
    { id: 'o5', text: 'Choose between 403 and 404, and write a test that proves a refusal.' },
  ],
  newTerms: [
    { term: 'role', plain: 'A name for a group of people who may do the same things, such as MEMBER or LIBRARIAN.' },
    { term: 'ownership', plain: 'The rule that a thing belongs to one person, and that others may not reach it.' },
    { term: 'IDOR', plain: 'A common security hole: you change the number in an address, and see something that belongs to somebody else.', concept: 'idor' },
    { term: 'MockMvcTester', plain: 'A helper for tests that sends pretend requests to your app, without a network. A later lesson is about it.', concept: 'spring-test' },
    { term: 'mock', plain: 'A stand-in for the real thing in a test. Here: a pretend network.', concept: 'test-doubles' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A hotel key card',
      intro: 'At a hotel, everybody shows a key card. But not every card opens every door.',
      pairs: [
        { icon: '💳', everyday: 'Your card says who you are', idea: 'The login from the last lesson' },
        { icon: '🧹', everyday: 'Cleaning staff can open the store room, guests cannot', idea: 'A [[role]]: what a group of people may do' },
        { icon: '🛏️', everyday: 'Your card opens room 12, but not room 13', idea: '[[ownership|Ownership]]: this thing is yours, that one is not' },
        { icon: '🤐', everyday: '"Is Mr. Smith in room 13?" "I cannot tell you that."', idea: 'Answering 404 for the things of others' },
      ],
      limits: 'Two guests have the same kind of card, yet different rooms. So a role alone is never enough. You need both checks.',
    },
    {
      kind: 'text',
      heading: 'Two different questions',
      body: 'Ada can log in. That does not mean she may do everything. For each request, ask two questions:\n\n- **May people like her do this at all?** Only librarians add books. That is a question about the [[role]].\n- **Is this thing hers?** Every member may see loans, but only their own. That is a question about [[ownership]].\n\nSpring helps a lot with the first one: one line per rule. The second one is your job. Spring does not know which loan belongs to whom.',
    },
    {
      kind: 'code',
      heading: 'The role comes from the database',
      language: 'java',
      code: `// File: Role.java
public enum Role {
    MEMBER, LIBRARIAN
}
// File: DatabaseUsers.java
@Service
public class DatabaseUsers implements UserDetailsService {

    private final MemberRepository members;

    public DatabaseUsers(MemberRepository members) {
        this.members = members;
    }

    @Override
    public UserDetails loadUserByUsername(String username) {
        Member member = members.findByUsername(username)
            .orElseThrow(() -> new UsernameNotFoundException("No such member"));
        return User.withUsername(member.getUsername())
            .password(member.getPasswordHash())
            .roles(member.getRole().name())      // new
            .build();
    }
}`,
      caption: 'The table `members` has a new column `role`. One new line hands it to Spring.',
    },
    {
      kind: 'code',
      heading: 'The new field in Member',
      language: 'java',
      code: `@Enumerated(EnumType.STRING)
private Role role;`,
      caption: 'The note tells Hibernate to store the word, such as MEMBER. Without it, Hibernate would store a number: the place of the word in the enum. Then a new word at the front would change everybody\'s role.',
    },
    {
      kind: 'text',
      heading: 'Who gives out the roles?',
      body: 'A role is power, so be careful where it comes from.\n\nWhen somebody signs up, your code writes `Role.MEMBER`. It never reads a role from the request. Otherwise a stranger could send `"role": "LIBRARIAN"` and be staff.\n\nThat is why the record for signing up has no such part. Spring ignores anything in the JSON that your record does not have.\n\nThe first librarian is set by hand in the database. After that, librarians can give the role to others.',
    },
    {
      kind: 'code',
      heading: 'Roles in the filter chain',
      language: 'java',
      code: `// a part of SecurityConfig
void rules(HttpSecurity http) {
    http.authorizeHttpRequests(requests -> requests
        .requestMatchers(HttpMethod.GET, "/books").permitAll()
        .requestMatchers(HttpMethod.POST, "/members").permitAll()
        .requestMatchers(HttpMethod.POST, "/books").hasRole("LIBRARIAN")    // new
        .anyRequest().authenticated());
}`,
      caption: 'Ada, a member, gets 403 when she adds a book. Somebody without a login gets 401.',
    },
    {
      kind: 'code',
      heading: 'Roles on a method',
      language: 'java',
      code: `// File: MethodRules.java
import org.springframework.context.annotation.Configuration;

@Configuration
@EnableMethodSecurity                      // without this, @PreAuthorize does nothing
public class MethodRules {
}
// File: StaffReports.java
@Service
public class StaffReports {

    private final LoanRepository loans;

    public StaffReports(LoanRepository loans) {
        this.loans = loans;
    }

    @PreAuthorize("hasRole('LIBRARIAN')")
    public List<Loan> everybody() {
        return loans.findAll();
    }
}`,
      caption: 'Spring looks at the role before the method runs. If it does not fit, the method never starts, and the client gets 403.',
    },
    {
      kind: 'text',
      heading: 'Address or method?',
      body: 'Both are good, and many teams use both.\n\n- A rule in the filter chain guards an **address**. You see all rules in one place.\n- `@PreAuthorize` guards a **method**, whoever calls it. If a new controller uses the same method next year, the rule still holds.\n\nSo put the wide rules in the filter chain, and guard the most delicate methods as well.\n\nInside the double quotes, the name of the role stands in single quotes: `hasRole(\'LIBRARIAN\')`.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'A rule that is silently ignored',
      body: '`@PreAuthorize` needs three things:\n\n- `@EnableMethodSecurity` stands on one of your configuration classes;\n- the class is a bean, so Spring made the object;\n- the call comes from **another** class. A method that calls its neighbour in the same class goes around the guard.\n\nIf one of them is missing, there is no error message. Everybody gets in. That is why you test your refusals.',
    },
    {
      kind: 'text',
      heading: 'The number in the address',
      body: 'Ada opens `/loans/41` and sees her loan. Then she gets curious and types `/loans/42`.\n\nThe login is right and the role is right. If your code only looks for loan 42, Ada now reads what Ben has borrowed. This hole has a name: [[IDOR]]. It is one of the most common ones, and no tool finds it for you.\n\nThe cure is short. Always ask for the thing **and** its owner. The owner comes from the login, never from the request.',
    },
    {
      kind: 'code',
      heading: 'Ask for the loan and its owner',
      language: 'java',
      code: `// File: OwnLoanRepository.java
public interface OwnLoanRepository extends JpaRepository<Loan, Long> {

    List<Loan> findByMemberId(Long memberId);

    Optional<Loan> findByIdAndMemberId(Long id, Long memberId);
}
// File: OwnLoans.java
@Service
public class OwnLoans {

    private final OwnLoanRepository loans;
    private final MemberRepository members;

    public OwnLoans(OwnLoanRepository loans, MemberRepository members) {
        this.loans = loans;
        this.members = members;
    }

    public Loan find(long id, String username) {
        Member me = members.findByUsername(username).orElseThrow();
        return loans.findByIdAndMemberId(id, me.getId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "No such loan"));
    }
}`,
      caption: 'The controller passes on `principal.getName()`. The database gives back the loan only when both fit.',
    },
    {
      kind: 'trace',
      heading: 'Looking with and without the owner',
      intro: 'The same idea in plain Java, with a list in place of the table. Ada is member 1, and Ben is member 2.',
      language: 'java',
      code: `import java.util.List;
import java.util.Optional;

record Loan(long id, long memberId, String book) {}

public class Main {
    static final List<Loan> LOANS = List.of(new Loan(41, 1, "Emma"), new Loan(42, 2, "Dracula"));

    static Optional<Loan> findById(long id) {
        return LOANS.stream().filter(l -> l.id() == id).findFirst();
    }

    static Optional<Loan> findByIdAndMemberId(long id, long memberId) {
        return LOANS.stream().filter(l -> l.id() == id && l.memberId() == memberId).findFirst();
    }

    public static void main(String[] args) {
        long ada = 1;
        System.out.println(findById(42).isPresent());
        System.out.println(findByIdAndMemberId(42, ada).isPresent());
        System.out.println(findByIdAndMemberId(41, ada).isPresent());
        System.out.println(findByIdAndMemberId(99, ada).isPresent());
    }
}`,
      steps: [
        { line: 18, say: 'Ada is logged in. Her number comes from the login, so she cannot choose it.', vars: { ada: '1' } },
        { line: 19, say: 'The careless way: only the number of the loan. Ada finds loan 42, and that one is Ben\'s.', vars: { ada: '1' }, out: 'true' },
        { line: 20, say: 'The safe way: the loan and its owner. Loan 42 exists, but it is not hers. She finds nothing.', vars: { ada: '1' }, out: 'false' },
        { line: 21, say: 'Her own loan 41 is found as before.', vars: { ada: '1' }, out: 'true' },
        { line: 22, say: 'Loan 99 does not exist at all. Ada gets the same answer as for Ben\'s loan. She cannot tell the two apart.', vars: { ada: '1' }, out: 'false' },
      ],
    },
    {
      kind: 'text',
      heading: '403 or 404?',
      body: 'What should Ada get for Ben\'s loan?\n\n- **403** says: "This exists, but it is not for you." Now Ada knows that loan 42 exists.\n- **404** says: "There is no such loan." She learns nothing.\n\nFor private things of other people, 404 is the better answer. With the query above you get it for free.\n\nUse 403 when it is no secret that the thing exists. Everybody knows that a library can add books. So a member who tries it gets 403.',
    },
    {
      kind: 'pipeline',
      heading: 'Three doors, one after the other',
      intro: 'Ada, a member, asks for GET /loans/42. That loan belongs to Ben.',
      stages: [
        { name: 'Who is it?', detail: 'The filter chain checks the login. Without one, the answer would be 401 here.', view: 'ada, role MEMBER   → go on' },
        { name: 'May this role do it?', detail: 'The rules for the address, and @PreAuthorize on a method. A wrong role would get 403 here.', view: 'GET /loans/42: any login will do   → go on' },
        { name: 'Is it hers?', detail: 'The query asks for loan 42 of member 1. There is no such row.', view: 'where id = 42 and member_id = 1   → nothing' },
        { name: 'The answer', detail: 'The service says "No such loan". Ada does not learn that loan 42 exists.', view: 'HTTP/1.1 404 Not Found' },
      ],
    },
    {
      kind: 'code',
      heading: 'The same rule when something is made',
      language: 'java',
      code: `import java.security.Principal;

@RestController
public class BorrowController {

    // Careless: record NewLoan(Long bookId, Long memberId)
    public record NewLoan(Long bookId) {}

    private final LoanService loans;

    public BorrowController(LoanService loans) {
        this.loans = loans;
    }

    @PostMapping("/my-loans")
    public void borrow(@RequestBody NewLoan request, Principal principal) {
        loans.borrow(request.bookId(), principal.getName());
    }
}`,
      caption: 'With the careless record, Ada could borrow books in the name of Ben. So never take the person from the request.',
    },
    {
      kind: 'code',
      heading: 'A test that proves the refusal',
      language: 'java',
      code: `import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;

@SpringBootTest
@AutoConfigureMockMvc
class AddBookTest {

    @Autowired
    MockMvcTester app;

    @Test
    void membersCannotAddBooks() {
        assertThat(app.post().uri("/books").with(user("ada").roles("MEMBER")))
            .hasStatus(403);
    }

    @Test
    void strangersCannotAddBooks() {
        assertThat(app.post().uri("/books")).hasStatus(401);
    }
}`,
      caption: '`with(user(...))` pretends that Ada is logged in. A later lesson explains the rest. For now, look at what is tested: the "no".',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Test the "no", not only the "yes"',
      body: 'When you forget a rule, everything still works. Every "yes" test passes, and nobody complains.\n\nOnly a test that expects 403 or 404 notices the hole. So for each rule, write one test for somebody who may, and one for somebody who may not.',
    },
    {
      kind: 'summary',
      points: [
        'A role says what a group may do. Ownership says whose thing it is. You need both checks.',
        '`hasRole` in the filter chain guards an address. `@PreAuthorize` guards a method, and needs `@EnableMethodSecurity`.',
        'Search for the thing together with its owner. The owner comes from the login, never from the request.',
        'Answer 404 for private things of others, and 403 when the role does not fit.',
        'Write tests that expect the refusal. Nothing else notices a missing rule.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Hiding the button on the page, and leaving the address open.', why: 'Anybody can send a request without your page. The button is only decoration.', fix: 'Check every rule in the backend. Hide the button as well, because that is friendly.' },
    { mistake: 'Writing `hasRole("ROLE_LIBRARIAN")`.', why: 'Inside, Spring keeps roles with ROLE_ in front. `roles` and `hasRole` add it for you. In the filter chain, writing it again stops the app at the start.', fix: 'Write `hasRole("LIBRARIAN")`. Only `hasAuthority` wants the full name.' },
    { mistake: 'Loading all loans, and throwing away the wrong ones in the controller.', why: 'The next method forgets it. It is slow as well, because the database sends rows that nobody needs.', fix: 'Put the owner into the query, such as `findByIdAndMemberId`.' },
  ],
  realWorld: [
    'Holes in access rules are number one on the well-known list of the most common security problems of web apps. Many of them are just a changed number in an address.',
    'Bigger companies have many roles, such as "may refund up to 100 euros". The idea stays the same: a rule, a person, a check in the backend.',
    'When a new colleague changes a rule by accident, the tests for the refusals turn red. That has saved many a team.',
  ],
  activities: [
    {
      kind: 'match',
      id: 'which-check',
      title: 'Role or Ownership?',
      brief: 'Each sentence is a rule of the library. Decide which check it needs.',
      difficulty: 2,
      xp: 60,
      hints: ['Would the rule treat two members in the same way? Then the role is enough.', 'Does the answer depend on whose thing it is? Then you need the owner.'],
      targets: [
        { id: 'open', label: 'permitAll', detail: 'No login needed' },
        { id: 'role', label: 'A role', detail: 'hasRole or @PreAuthorize' },
        { id: 'owner', label: 'Ownership', detail: 'The owner is part of the query' },
      ],
      cards: [
        { id: 'c1', label: 'Everybody may look at the list of books', targetId: 'open', wrongFeedback: 'Visitors without an account may see it too, so there is nothing to check.' },
        { id: 'c2', label: 'Only librarians may add a book', targetId: 'role', wrongFeedback: 'This is about a group of people. A new book does not belong to anybody.' },
        { id: 'c3', label: 'A member may see their own loans', targetId: 'owner', wrongFeedback: 'All members have the same role. What matters is whose loan it is.' },
        { id: 'c4', label: 'A member may change their own address', targetId: 'owner', wrongFeedback: 'With only a role, every member could change the address of every other one.' },
        { id: 'c5', label: 'Only librarians may see the loans of everybody', targetId: 'role', wrongFeedback: 'The list holds loans of many people, so there is no single owner. The group decides.' },
        { id: 'c6', label: 'Somebody new may sign up', targetId: 'open', wrongFeedback: 'New people have no login and no role yet.' },
      ],
    },
    {
      kind: 'java',
      id: 'two-questions',
      title: 'Warm-Up: Two Questions',
      brief: 'Write the two checks of this lesson in plain Java: one for the role, and one for the owner. Ada is member 1, and Ben is member 2.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Values of an enum are compared with `==`. Job 1: `return role == Role.LIBRARIAN;`.',
        'Job 2: the record gives you the number of the owner with `loan.memberId()`.',
        'Job 3: `if (!isMine(loan, me)) return 404;`. The line below it stays for her own loans.',
      ],
      support: [
        {
          name: 'Role.java',
          source: `enum Role {
    MEMBER, LIBRARIAN
}
`,
        },
        {
          name: 'Loan.java',
          source: `record Loan(long id, long memberId, String book) {
}
`,
        },
      ],
      starter: [
        {
          name: 'Rules.java',
          source: `class Rules {

    // 1. The role: only a LIBRARIAN may add books.
    static boolean mayAddBooks(Role role) {
        return true;
    }

    // 2. The owner: a loan is mine when its memberId is my number.
    static boolean isMine(Loan loan, long me) {
        return true;
    }

    // 3. Give back 404 for the loan of somebody else. Use isMine.
    static int answer(Loan loan, long me) {
        return 200;
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        // You do not need to change anything here.
        long ada = 1;
        System.out.println("A member may add books: " + Rules.mayAddBooks(Role.MEMBER));
        System.out.println("Ada asks for her own loan: " + Rules.answer(new Loan(41, 1, "Emma"), ada));
        System.out.println("Ada asks for the loan of Ben: " + Rules.answer(new Loan(42, 2, "Dracula"), ada));
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'Rules.java',
          source: `class Rules {

    // 1. The role: only a LIBRARIAN may add books.
    static boolean mayAddBooks(Role role) {
        return role == Role.LIBRARIAN;
    }

    // 2. The owner: a loan is mine when its memberId is my number.
    static boolean isMine(Loan loan, long me) {
        return loan.memberId() == me;
    }

    // 3. Give back 404 for the loan of somebody else. Use isMine.
    static int answer(Loan loan, long me) {
        if (!isMine(loan, me)) return 404;
        return 200;
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        // You do not need to change anything here.
        long ada = 1;
        System.out.println("A member may add books: " + Rules.mayAddBooks(Role.MEMBER));
        System.out.println("Ada asks for her own loan: " + Rules.answer(new Loan(41, 1, "Emma"), ada));
        System.out.println("Ada asks for the loan of Ben: " + Rules.answer(new Loan(42, 2, "Dracula"), ada));
    }
}
`,
        },
      ],
      tests: [
        { id: 't1', description: 'A librarian may add books, a member may not', assert: 'Check.same("librarian true, member false", "librarian " + Rules.mayAddBooks(Role.LIBRARIAN) + ", member " + Rules.mayAddBooks(Role.MEMBER))' },
        { id: 't2', description: 'Loan 42 belongs to Ben, not to Ada', assert: '{ Loan loan = new Loan(42, 2, "Dracula"); return Check.same("Ben true, Ada false", "Ben " + Rules.isMine(loan, 2) + ", Ada " + Rules.isMine(loan, 1)); }' },
        { id: 't3', description: 'Your own loan gives 200', assert: 'Check.same(200, Rules.answer(new Loan(7, 5, "Momo"), 5))' },
        { id: 't4', description: 'The loan of somebody else gives 404', assert: 'Check.same(404, Rules.answer(new Loan(7, 5, "Momo"), 6))' },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'project',
      id: 'my-loans-only',
      title: 'My Loans Only',
      brief: 'In this project, every member can see and do everything. Close the five holes.',
      difficulty: 4,
      xp: 160,
      folder: 'spring-roles',
      hints: [
        'Begin with DatabaseUsers. Without a role there, every rule with hasRole says no, even to librarians.',
        '`@EnableMethodSecurity` belongs on the class SecurityConfig, next to `@Configuration`.',
        'Add `List<Loan> findByMemberId(Long memberId);` and `Optional<Loan> findByIdAndMemberId(Long id, Long memberId);` to LoanRepository. Spring Data writes the SQL.',
        'To get the number of the member: `members.findByUsername(username).orElseThrow().getId()`.',
        'For the last hole, remove `memberId` from the record, add `Principal principal` to the method, and pass on `principal.getName()`. Then `borrow` in the service takes a `String username`.',
      ],
      steps: [
        'Run `LocalDatabase`, then `LibraryWithSamples` in src/test/java. It starts the app with three people: ada and ben are members, lin is a librarian. Run `TryIt` and read what everybody can do.',
        'In `DatabaseUsers`, hand the role of the member to Spring.',
        'In `SecurityConfig`, allow `POST /books` only for the role `LIBRARIAN`.',
        'Protect the method `everybody()` in `LoanService` with `@PreAuthorize`, so that only librarians can use it. Switch on method security in `SecurityConfig`.',
        'In `LoanService`, let `mine` give back only the loans of this member. Let `find` give 404 when the loan belongs to somebody else.',
        '`POST /loans` believes the `memberId` in the request. Change it: the loan always belongs to the person who is logged in.',
        'Start the app again and run `TryIt` once more. Compare the numbers with the comments, then check your project here.',
      ],
      starter: [
        pom('library', ['validation', 'jpa', 'flyway', 'security']),
        application('library'),
        settings(),
        {
          name: 'src/main/resources/db/migration/V1__members_books_loans.sql',
          source: `${membersWithRoleSql}${booksSql}
create table loans (
    id bigint generated always as identity primary key,
    book_id bigint not null references books (id),
    member_id bigint not null references members (id),
    due_on date not null
);
`,
        },
        bookEntity, bookRepository, bookController,
        role, roleMember, memberRepository, memberController, roleMemberService,
        loanEntity,
        java(main, 'LoanRepository', `import org.springframework.data.jpa.repository.JpaRepository;

public interface LoanRepository extends JpaRepository<Loan, Long> {

    // 4. You need two methods here.
}
`),
        java(main, 'LoanService', `import java.time.LocalDate;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class LoanService {

    private final LoanRepository loans;
    private final BookRepository books;
    private final MemberRepository members;

    public LoanService(LoanRepository loans, BookRepository books, MemberRepository members) {
        this.loans = loans;
        this.books = books;
        this.members = members;
    }

    public List<Loan> mine(String username) {
        // 4. These are the loans of everybody.
        return loans.findAll();
    }

    public Loan find(long id, String username) {
        // 4. This also finds the loans of others.
        return loans.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "No such loan"));
    }

    // 5. Whose loan is it? Do not let the request decide.
    public Loan borrow(long bookId, long memberId) {
        if (!books.existsById(bookId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "No such book");
        }
        return loans.save(new Loan(bookId, memberId, LocalDate.now().plusDays(21)));
    }

    // 3. Only for librarians.
    public List<Loan> everybody() {
        return loans.findAll();
    }
}
`),
        loanController(false),
        { ...databaseUsers, source: databaseUsers.source.replace('            .build();', '            // 1. The role is missing.\n            .build();') },
        java(main, 'SecurityConfig', securityConfig(`                .requestMatchers(HttpMethod.GET, "/books").permitAll()
                .requestMatchers(HttpMethod.POST, "/members").permitAll()
                // 2. POST /books is only for librarians.
                .anyRequest().authenticated())`)),
        localDatabase('library'),
        samples,
        tryIt(`
String ada = basic("ada", "correct horse battery");
String ben = basic("ben", "correct horse battery");
String lin = basic("lin", "correct horse battery");
String book = "{\\"title\\": \\"Persuasion\\", \\"author\\": \\"Jane Austen\\"}";

send("POST", "/loans", ben, "{\\"bookId\\": 1, \\"memberId\\": 1}");   // 201, but whose loan is it? Ben has the number 2
send("GET", "/loans", ada, null);                                 // 200, only loans of Ada (memberId 1)
send("GET", "/loans", ben, null);                                 // 200, only loans of Ben (memberId 2)
send("GET", "/loans/1", ada, null);                               // 200 if loan 1 is hers, otherwise 404
send("GET", "/staff/loans", ada, null);                           // 403
send("GET", "/staff/loans", lin, null);                           // 200, all loans
send("POST", "/books", ada, book);                                // 403
send("POST", "/books", lin, book);                                // 201
`),
      ],
      checks: [checkDatabase('library'), java(test, 'RolesCheck', `${checkImports}
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.TestingAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

@SpringBootTest
@AutoConfigureMockMvc
@ContextConfiguration(initializers = CheckDatabase.class)
class RolesCheck {

    @Autowired
    MockMvcTester app;

    @Autowired
    JdbcClient db;

    @Autowired
    LoanService service;

    long book, ada, ben, loanOfAda, loanOfBen;

    @BeforeEach
    void people() {
        db.sql("delete from loans").update();
        db.sql("delete from members").update();
        book = db.sql("select min(id) from books").query(Long.class).single();
        ada = person("ada", "MEMBER");
        ben = person("ben", "MEMBER");
        person("lin", "LIBRARIAN");
        loanOfAda = loan(ada);
        loanOfBen = loan(ben);
    }

    long person(String username, String role) {
        return db.sql("insert into members (username, password_hash, role) values (?, '{noop}secret', ?) returning id").params(username, role).query(Long.class).single();
    }

    long loan(long member) {
        return db.sql("insert into loans (book_id, member_id, due_on) values (?, ?, current_date + 7) returning id").params(book, member).query(Long.class).single();
    }
${expectHelper}
    static String login(String username) {
        return "Basic " + Base64.getEncoder().encodeToString((username + ":secret").getBytes());
    }

    MvcTestResult get(String address, String username) {
        return app.get().uri(address).header("Authorization", login(username)).exchange();
    }

    MvcTestResult post(String address, String username, String json) {
        return app.post().uri(address).header("Authorization", login(username)).contentType(MediaType.APPLICATION_JSON).content(json).exchange();
    }

    @Test
    void onlyLibrariansAddBooks() {
        String json = "{\\"title\\": \\"Persuasion\\", \\"author\\": \\"Jane Austen\\"}";
        expect("POST /books as ada, a member", 403, post("/books", "ada", json));
        expect("POST /books as lin, a librarian", 201, post("/books", "lin", json));
    }

    @Test
    void onlyLibrariansSeeAllLoans() {
        expect("GET /staff/loans as ada, a member", 403, get("/staff/loans", "ada"));
        MvcTestResult all = get("/staff/loans", "lin");
        expect("GET /staff/loans as lin, a librarian", 200, all);
        assertThat(all).bodyJson().extractingPath("$.length()").as("The number of loans at GET /staff/loans").isEqualTo(2);
    }

    @Test
    void theMethodIsGuarded() {
        SecurityContextHolder.getContext().setAuthentication(new TestingAuthenticationToken("ada", "", "ROLE_MEMBER"));
        try {
            service.everybody();
        } catch (AccessDeniedException e) {
            return;
        } finally {
            SecurityContextHolder.clearContext();
        }
        throw new AssertionError("A member could call everybody() of LoanService directly. Look at @PreAuthorize and @EnableMethodSecurity.");
    }

    @Test
    void ownLoansOnly() {
        MvcTestResult mine = get("/loans", "ada");
        expect("GET /loans as ada", 200, mine);
        assertThat(mine).bodyJson().extractingPath("$.length()").as("The number of loans that ada sees at GET /loans. She has 1, and ben has 1").isEqualTo(1);
        assertThat(mine).bodyJson().extractingPath("$[0].memberId").as("The memberId of the loan that ada sees").isEqualTo((int) ada);
    }

    @Test
    void loansOfOthersAreHidden() {
        expect("GET /loans/" + loanOfAda + " as ada, for her own loan", 200, get("/loans/" + loanOfAda, "ada"));
        expect("GET /loans/" + loanOfBen + " as ada, for a loan of ben", 404, get("/loans/" + loanOfBen, "ada"));
        expect("GET /loans/999999 as ada, a loan that does not exist", 404, get("/loans/999999", "ada"));
    }

    @Test
    void theLoginDecidesWhoBorrows() {
        db.sql("delete from loans").update();
        expect("POST /loans as ada, with the memberId of ben in the JSON", 201, post("/loans", "ada", "{\\"bookId\\": " + book + ", \\"memberId\\": " + ben + "}"));
        assertThat(db.sql("select member_id from loans").query(Long.class).list()).as("member_id of the new loan. Ada is " + ada + ", ben is " + ben).containsExactly(ada);
        expect("POST /loans as ada, with only a bookId", 201, post("/loans", "ada", "{\\"bookId\\": " + book + "}"));
    }
}
`)],
      tests: [
        { id: 'onlyLibrariansAddBooks', description: 'Only librarians can add a book' },
        { id: 'onlyLibrariansSeeAllLoans', description: 'Only librarians can see the loans of everybody' },
        { id: 'theMethodIsGuarded', description: 'The method `everybody()` itself refuses a member' },
        { id: 'ownLoansOnly', description: '`GET /loans` shows only your own loans' },
        { id: 'loansOfOthersAreHidden', description: 'The loan of somebody else answers 404' },
        { id: 'theLoginDecidesWhoBorrows', description: 'A new loan belongs to the person who is logged in' },
      ],
      solution: [
        roleDatabaseUsers,
        loanController(true),
        java(main, 'LoanRepository', `import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LoanRepository extends JpaRepository<Loan, Long> {

    List<Loan> findByMemberId(Long memberId);

    Optional<Loan> findByIdAndMemberId(Long id, Long memberId);
}
`),
        java(main, 'LoanService', `import java.time.LocalDate;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class LoanService {

    private final LoanRepository loans;
    private final BookRepository books;
    private final MemberRepository members;

    public LoanService(LoanRepository loans, BookRepository books, MemberRepository members) {
        this.loans = loans;
        this.books = books;
        this.members = members;
    }

    public List<Loan> mine(String username) {
        return loans.findByMemberId(idOf(username));
    }

    public Loan find(long id, String username) {
        return loans.findByIdAndMemberId(id, idOf(username))
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "No such loan"));
    }

    public Loan borrow(long bookId, String username) {
        if (!books.existsById(bookId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "No such book");
        }
        return loans.save(new Loan(bookId, idOf(username), LocalDate.now().plusDays(21)));
    }

    @PreAuthorize("hasRole('LIBRARIAN')")
    public List<Loan> everybody() {
        return loans.findAll();
    }

    private Long idOf(String username) {
        return members.findByUsername(username).orElseThrow().getId();
    }
}
`),
        java(main, 'SecurityConfig', securityConfig(`                .requestMatchers(HttpMethod.GET, "/books").permitAll()
                .requestMatchers(HttpMethod.POST, "/members").permitAll()
                .requestMatchers(HttpMethod.POST, "/books").hasRole("LIBRARIAN")
                .anyRequest().authenticated())`, true)),
      ],
      solutionAfterAttempts: 4,
    },
    {
      kind: 'quiz',
      id: 'quiz',
      title: 'Who May Do What?',
      brief: 'Find the holes in rules and queries, and choose the right answer for a refusal.',
      difficulty: 3,
      xp: 90,
      hints: ['Ask where each value comes from: the login, or the request.', 'A missing rule never shows an error.'],
      passThreshold: 0.75,
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading', prompt: 'Every member may call this method. What is wrong with it?', codeLanguage: 'java',
          code: `@GetMapping("/loans")
public List<Loan> loans(@RequestParam Long memberId) {
    return loans.findByMemberId(memberId);
}`,
          options: [
            { id: 'a', text: 'The visitor chooses the memberId, so everybody can read the loans of anybody' },
            { id: 'b', text: 'Nothing. It only gives back the loans of one member', feedback: 'Of one member, yes. But who decides which one?' },
            { id: 'c', text: 'It needs hasRole("MEMBER")', feedback: 'All members have that role. They could still read the loans of each other.' },
          ],
          correct: ['a'], explanation: 'The number comes from the request. Take the person from the login instead, with a `Principal`.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario', prompt: 'You wrote `@PreAuthorize("hasRole(\'LIBRARIAN\')")` on a method. Yet members can still use it, and there is no error. What is the first thing to look for?',
          options: [
            { id: 'a', text: 'Whether the database is running', feedback: 'Then you would see an error, not a member who gets in.' },
            { id: 'b', text: 'Whether `@EnableMethodSecurity` is there' },
            { id: 'c', text: 'Whether the password is long enough', feedback: 'The password decides who somebody is, not what they may do.' },
          ],
          correct: ['b'], explanation: 'Without it, nobody reads the note on the method. It is silently ignored.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario', prompt: 'Ada asks for `/loans/42`. It exists, but it belongs to Ben. Which answer tells her the least?',
          options: [
            { id: 'a', text: '403', feedback: 'That tells her that loan 42 exists.' },
            { id: 'b', text: '401', feedback: 'Ada is logged in. This would be wrong, and confusing.' },
            { id: 'c', text: '404' },
          ],
          correct: ['c'], explanation: 'She gets the same answer for a loan that does not exist. So she cannot tell the two apart.',
        },
        {
          id: 'q4', type: 'fill', style: 'fill-gap', prompt: 'Only librarians may delete a book. Which method is missing?', codeLanguage: 'java',
          code: '.requestMatchers(HttpMethod.DELETE, "/books/*").____("LIBRARIAN")',
          accept: ['hasRole'], explanation: '`hasRole` lets only people with this role through. The others get 403.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario', prompt: 'Somebody sends `"role": "LIBRARIAN"` when signing up. How should your app deal with it?',
          options: [
            { id: 'a', text: 'Store it, if it is one of the known roles', feedback: 'Then every stranger can become staff.' },
            { id: 'b', text: 'Pay no attention to it: new people always get MEMBER' },
            { id: 'c', text: 'Store it, but only show it to librarians', feedback: 'Hidden or not, the stranger would have the power.' },
          ],
          correct: ['b'], explanation: 'The request never decides about power. The record for signing up has no role in it at all.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept', prompt: 'All your tests log in as a librarian, and all pass. What do you know about your rules?',
          options: [
            { id: 'a', text: 'That librarians can work. Not that others are kept out' },
            { id: 'b', text: 'That every rule is right', feedback: 'With no rules at all, these tests would pass too.' },
            { id: 'c', text: 'That members get 403', feedback: 'No test tried it, so nobody knows.' },
          ],
          correct: ['a'], explanation: 'Only a test that expects a refusal can notice a missing rule.',
        },
      ],
    },
  ],
  masteryRequires: ['my-loans-only', 'quiz'],
};

/* ================================================================== */
/* spring.jwt                                                           */
/* ================================================================== */

const jwtSettings = settings(`
# Your own key stays in the file local.properties, next to pom.xml. On a server, set LIBRARY_TOKEN_KEY.
spring.config.import=optional:file:local.properties
`);

const jwt: Lesson = {
  estimatedMinutes: 85,
  objectives: [
    { id: 'o1', text: 'Say why an app gives out tokens instead of asking for the password each time.' },
    { id: 'o2', text: 'Name the three parts of a JWT, and say what must never be in it.' },
    { id: 'o3', text: 'Write an address for the login that answers with a signed token.' },
    { id: 'o4', text: 'Let Spring check the token of every request, and read the role from it.' },
    { id: 'o5', text: 'Explain why a token cannot be taken back, and why it must be short-lived.' },
  ],
  newTerms: [
    { term: 'token', plain: 'A piece of text that proves something, such as "this is Ada". The client sends it with every request.' },
    { term: 'JWT', plain: 'JSON Web Token: a token with facts about a person as JSON, and a signature that proves who made it.', concept: 'jwt' },
    { term: 'signature', plain: 'A value made from the text and a secret key. Change one letter of the text, and the signature no longer fits.' },
    { term: 'claim', plain: 'One fact inside a token, such as the name or the role.' },
    { term: 'refresh token', plain: 'A second, long-lived token that is only good for getting a new short one. The server keeps a list of them.', concept: 'auth-tokens' },
    { term: 'localStorage', plain: 'A place where a web page can keep text in the browser. Every script on that page can read it.', concept: 'web-storage' },
    { term: 'CSRF', plain: 'A trick where a bad page makes your browser send a request to a site where you are logged in.', concept: 'csrf' },
    { term: 'HTTPS', plain: 'The private, locked version of HTTP. Nobody in between can read or change the messages.', concept: 'tls' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'The wristband at a festival',
      intro: 'At the entrance you show your ticket and your passport once. You get a wristband. After that, a look at your wrist is enough.',
      pairs: [
        { icon: '🛂', everyday: 'Showing your passport at the entrance', idea: '`POST /login` with name and password, once' },
        { icon: '🎟️', everyday: 'The wristband', idea: 'The [[token]], sent with every request after that' },
        { icon: '✨', everyday: 'The shiny seal that nobody else can print', idea: 'The [[signature]], made with a secret key' },
        { icon: '🌙', everyday: '"Valid on Saturday" on the band', idea: 'The time when the token ends' },
      ],
      limits: 'A guard can cut off your wristband. A token cannot be cut off. It works until its time is over, wherever it is.',
    },
    {
      kind: 'text',
      heading: 'What is wrong with the password each time?',
      body: 'With HTTP Basic, the password travels with every request. That has two costs:\n\n- The client must keep the password somewhere the whole time.\n- bcrypt is slow on purpose. Your app does that slow work for every single request.\n\nWith a [[token]], the password is sent once. The client gets a token that is good for some minutes. If a thief gets it, there is little time to use it. And the thief still does not know the password.\n\nChecking a token is also fast. Your app needs no database for it, only its key.',
    },
    {
      kind: 'code',
      heading: 'What a JWT looks like',
      language: 'text',
      code: `eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhZGEiLCJyb2xlcyI6WyJNRU1CRVIiXX0.pQ3v...

header      {"alg":"HS256"}                               how it was signed
payload     {"sub":"ada","roles":["MEMBER"],"exp":...}    the facts, called claims
signature   pQ3v...                                       proves that your app made it`,
      caption: 'Three parts with dots between them. The first two are JSON, written in Base64. A real header has a little more in it.',
    },
    {
      kind: 'text',
      heading: 'The names of the claims',
      body: 'Each fact in the payload is a [[claim]]. Some short names are the same everywhere:\n\n- `sub` (subject): whom the token is about;\n- `iat` (issued at): when it was made;\n- `exp` (expires): when it ends.\n\nYou can add your own, such as `roles`.',
    },
    {
      kind: 'trace',
      heading: 'Anybody can read a token',
      intro: 'This program has no key and no password. Watch what it finds out from a token.',
      language: 'java',
      code: `import java.util.Base64;

public class Main {
    public static void main(String[] args) {
        String token = "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhZGEiLCJyb2xlcyI6WyJNRU1CRVIiXX0.pQ3v";
        String[] parts = token.split("\\\\.");
        System.out.println(parts.length);
        byte[] bytes = Base64.getUrlDecoder().decode(parts[1]);
        System.out.println(new String(bytes));
    }
}`,
      steps: [
        { line: 5, say: 'Somebody finds this token, for example in an old message.', vars: { token: '"eyJhbGci...pQ3v"' } },
        { line: 6, say: 'The text is cut at the dots. For `split`, a dot alone means "any sign". The two backslashes in front of it say: a real dot.', vars: { token: '"eyJhbGci...pQ3v"', parts: '["eyJhbGci...", "eyJzdWIi...", "pQ3v"]' } },
        { line: 7, say: 'There are three parts: header, payload and signature.', vars: { parts: '["eyJhbGci...", "eyJzdWIi...", "pQ3v"]' }, out: '3' },
        { line: 8, say: 'The second part is turned back from Base64. No key is needed for that. A `byte[]` is a row of small numbers, and every text is stored like that inside.', vars: { parts: '["eyJhbGci...", "eyJzdWIi...", "pQ3v"]', bytes: '(32 bytes)' } },
        { line: 9, say: 'And there it is, in plain text: the name and the role.', vars: { bytes: '(32 bytes)' }, out: '{"sub":"ada","roles":["MEMBER"]}' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Signed does not mean secret',
      body: 'The signature stops people from **changing** a token. It does not stop them from **reading** it.\n\nSo never put a password, a hash, an address or a health problem in a token. A name or a number, a role and a time are enough.',
    },
    {
      kind: 'text',
      heading: 'How the signature works',
      body: 'Your app has one secret key. It mixes the header and the payload with this key, and gets the [[signature]].\n\nWhen a token comes back, your app does the same sum again. Is the result the same as the third part? Then the token is from your app, and nobody changed it.\n\nImagine that Ada changes MEMBER to LIBRARIAN in her token. Then the old signature no longer fits. She cannot make a new one, because she does not have the key.\n\nThis kind of signature is called HS256. Its key must have at least 32 random bytes.',
    },
    {
      kind: 'code',
      heading: 'A very small signature',
      language: 'java',
      code: `static int seal(String text, int key) {
    int sum = key;
    for (int i = 0; i < text.length(); i++) {
        sum = sum * 31 + text.charAt(i);     // every letter counts
    }
    return sum;
}

public static void main(String[] args) {
    System.out.println(seal("ada MEMBER", 4711));       // -141320701
    System.out.println(seal("ada LIBRARIAN", 4711));    // -1546453521: another text
    System.out.println(seal("ada MEMBER", 1234));       // -1318861138: another key
}`,
      caption: 'This model shows the idea. In Java, each letter is also a number, so you can calculate with it. Another text or another key gives another result. This sum is far too simple for real life: a thief could work out the key. HS256 does not have that weakness.',
    },
    {
      kind: 'code',
      heading: 'The key comes from the settings',
      language: 'java',
      code: `import org.springframework.context.annotation.Configuration;
import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;

@Configuration
public class TokenConfig {

    private final SecretKey key;

    public TokenConfig(@Value("\${library.token.key}") String text) {
        byte[] bytes = Base64.getDecoder().decode(text);
        if (bytes.length < 32) throw new IllegalStateException("library.token.key needs at least 32 bytes");
        this.key = new SecretKeySpec(bytes, "HmacSHA256");
    }

    @Bean
    JwtEncoder jwtEncoder() {       // makes and signs tokens
        return NimbusJwtEncoder.withSecretKey(key).algorithm(MacAlgorithm.HS256).build();
    }

    @Bean
    JwtDecoder jwtDecoder() {       // checks the signature and the time
        return NimbusJwtDecoder.withSecretKey(key).macAlgorithm(MacAlgorithm.HS256).build();
    }
}`,
      caption: 'One bean makes tokens, the other one checks them. Both use the same key. "HmacSHA256" is the full name of the sum, and Nimbus is the library that does it. The starter for this is `spring-boot-starter-security-oauth2-resource-server`.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Whoever has the key can be anybody',
      body: 'With the key, a stranger makes a token that says "I am lin, a librarian". Your app believes it.\n\nSo treat the key like the password of the database:\n\n- Let the computer choose it at random. `my-secret-key` can be guessed.\n- Never write it into your code or into `application.properties`. Those files are shared with the whole team.\n- Use another key on each server. It comes from a setting, such as `LIBRARY_TOKEN_KEY`.\n\nWithout a key, the app must not start. A stop is better than a weak key that nobody notices.',
    },
    {
      kind: 'code',
      heading: 'A file that stays on your computer',
      language: 'text',
      code: `# application.properties, shared with the team
spring.config.import=optional:file:local.properties

# local.properties, next to pom.xml, only on your computer
library.token.key=(your own random key)`,
      caption: 'The first line tells Spring to read a second file as well. "Optional" means: if the file is not there, go on without it. In the lab, a small program makes the random key for you.',
    },
    {
      kind: 'code',
      heading: 'Making a token',
      language: 'java',
      code: `@Service
public class Tokens {

    private final JwtEncoder encoder;

    public Tokens(JwtEncoder encoder) {
        this.encoder = encoder;
    }

    public String make(Member member) {
        Instant now = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder()
            .subject(member.getUsername())
            .claim("roles", List.of(member.getRole().name()))
            .issuedAt(now)
            .expiresAt(now.plus(Duration.ofMinutes(15)))
            .build();
        return encoder.encode(JwtEncoderParameters.from(claims)).getTokenValue();
    }
}`,
      caption: '`Instant` is a moment in time, and `Duration` a length of time. Both come from java.time. This token ends after 15 minutes.',
    },
    {
      kind: 'code',
      heading: 'The address for the login',
      language: 'java',
      code: `import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;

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
        Member member = members.findByUsername(who.getName()).orElseThrow();
        return new TokenAnswer(tokens.make(member));
    }
}`,
      caption: 'The `AuthenticationManager` compares the password, with your DatabaseUsers and your PasswordEncoder. If it does not fit, it throws, and Spring answers 401.',
    },
    {
      kind: 'code',
      heading: 'What the client sends from now on',
      language: 'http',
      code: `GET /me HTTP/1.1
Host: localhost:8080
Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhZGEi...`,
      caption: 'The header is the same as with HTTP Basic, but the first word is another one. Bearer means: whoever carries this may enter.',
    },
    {
      kind: 'code',
      heading: 'Letting Spring check the tokens',
      language: 'java',
      code: `import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.*;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.http.SessionCreationPolicy;

@Configuration
public class SecurityConfig {

    @Bean
    SecurityFilterChain rules(HttpSecurity http) {
        return http
            .authorizeHttpRequests(requests -> requests
                .requestMatchers(HttpMethod.POST, "/login").permitAll()       // new
                .requestMatchers(HttpMethod.GET, "/books").permitAll()
                .requestMatchers(HttpMethod.POST, "/books").hasRole("LIBRARIAN")
                .anyRequest().authenticated())
            .oauth2ResourceServer(server -> server.jwt(Customizer.withDefaults()))   // instead of httpBasic
            .csrf(csrf -> csrf.disable())
            .sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .build();
    }

    // For LoginController: who compares names and passwords?
    @Bean
    AuthenticationManager authenticationManager(UserDetailsService users, PasswordEncoder encoder) {
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider(users);
        provider.setPasswordEncoder(encoder);
        return new ProviderManager(provider);
    }
}`,
      caption: '`oauth2ResourceServer` with `jwt` reads the token of each request and gives it to your `JwtDecoder`. OAuth 2 is the name of the standard that this way of sending tokens comes from.',
    },
    {
      kind: 'text',
      heading: 'Who compares the password now?',
      body: 'With HTTP Basic, Spring compared every password without your help. Now you do it in one place only, in `LoginController`. For that you need the second bean. Three long names work together in it:\n\n- `AuthenticationManager` is the one you ask: "Is this name and password right?"\n- `DaoAuthenticationProvider` does the work. It looks the person up with your `UserDetailsService`, and compares with your `PasswordEncoder`.\n- `ProviderManager` connects the two. It could hold several ways to log in. We have one.\n\nYou write this bean once per project, and then you can forget it.',
    },
    {
      kind: 'code',
      heading: 'The role comes from a claim',
      language: 'java',
      code: `import org.springframework.security.oauth2.server.resource.authentication.*;

// one more bean in TokenConfig
@Bean
JwtAuthenticationConverter rolesFromToken() {
    JwtGrantedAuthoritiesConverter roles = new JwtGrantedAuthoritiesConverter();
    roles.setAuthoritiesClaimName("roles");     // the name of our claim
    roles.setAuthorityPrefix("ROLE_");          // hasRole looks for ROLE_LIBRARIAN
    JwtAuthenticationConverter converter = new JwtAuthenticationConverter();
    converter.setJwtGrantedAuthoritiesConverter(roles);
    return converter;
}`,
      caption: 'Without this bean, Spring looks for a claim called scope. It does not find your roles, and every librarian gets 403.',
    },
    {
      kind: 'sequence',
      heading: 'Log in once, then show the token',
      lanes: [
        { id: 'ada', label: 'Ada', icon: '👩', sub: 'the client' },
        { id: 'chain', label: 'Filter chain', icon: '🚪', sub: 'Spring Security' },
        { id: 'login', label: 'LoginController', icon: '🛂', sub: 'your class' },
        { id: 'me', label: 'MeController', icon: '📖', sub: 'your class' },
      ],
      steps: [
        { from: 'ada', to: 'chain', label: 'POST /login', note: 'Ada sends her name and password as JSON, this one time.' },
        { from: 'chain', to: 'login', label: 'open to all', note: 'The rules let everybody reach /login.' },
        { from: 'login', label: 'check, then sign', note: 'The password is compared with the hash. Then a token is made and signed. It ends in 15 minutes.' },
        { from: 'login', to: 'ada', label: 'the token', note: 'Ada keeps the token. She can forget the password again.', tone: 'good' },
        { from: 'ada', to: 'chain', label: 'GET /me + Bearer', note: 'Now she sends the header `Authorization: Bearer` and then the token.' },
        { from: 'chain', label: 'signature? time?', note: 'The JwtDecoder does the sum again and looks at the clock. No database is needed.' },
        { from: 'chain', to: 'me', label: 'me(principal)', note: 'Both are fine. The name comes from the claim `sub`.' },
        { from: 'me', to: 'ada', label: '200 OK', note: 'Ada gets her answer. A changed or old token would have got 401.', tone: 'good' },
      ],
    },
    {
      kind: 'text',
      heading: 'What a token cannot do',
      body: 'Nobody asks the database about a token. That makes it fast, and it is also its weak side: **you cannot take a token back.**\n\n- Lin is no longer a librarian? Her old token still says LIBRARIAN.\n- Ada logs out? Her app throws the token away. A copy of it still works.\n- A thief copies a token? It works for the thief as well.\n\nOnly the end of its time stops a token. So make that time short: 5 to 15 minutes is common.\n\nBut nobody wants to log in every 15 minutes. So bigger apps give out a [[refresh token]] too. The server keeps a list of those, and it can cross one out.\n\nIn an emergency, you change the key. Then every token stops working, and everybody has to log in again.',
    },
    {
      kind: 'text',
      heading: 'Where does the client keep it?',
      body: '- **A phone app** uses the safe store of the phone.\n- **Another server** keeps it in memory.\n- **A web page** has no perfect place. Every script on the page can read [[localStorage]], also a bad one that slipped in. Many teams therefore put the token in a cookie that scripts cannot read. Then you need protection against [[CSRF]] again.\n\nIs there one website with one backend? Then an ordinary session with a cookie is often simpler and safer. You can end a session at any moment.\n\nAlways send tokens over [[HTTPS]]. Whoever can read the token can use it.',
    },
    {
      kind: 'summary',
      points: [
        'The client sends the password once, and gets a token that ends after some minutes.',
        'A JWT has a header, a payload and a signature. Everybody can read it, but only your key can make it.',
        'The key has at least 32 random bytes, and comes from the settings, never from your code.',
        '`JwtEncoder` makes tokens, `JwtDecoder` checks the signature and the time, and a converter reads the roles.',
        'A token cannot be taken back. That is why it must be short-lived.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Putting private things into the payload.', why: 'Base64 looks like a secret, but everybody can turn it back in a second.', fix: 'Put in only what each request needs: who it is, which role, and until when.' },
    { mistake: 'A token that is good for a year, because it is easier.', why: 'A stolen token then works for a year, and you cannot stop it.', fix: 'Choose minutes. If people should stay logged in, use a refresh token or a session.' },
    { mistake: 'Librarians suddenly get 403, although the role is in the token.', why: 'By default, Spring looks for a claim called scope, not roles.', fix: 'Add the `JwtAuthenticationConverter` bean, with the name of your claim and the prefix `ROLE_`.' },
  ],
  realWorld: [
    'When you press "Log in with Google", the site gets a JWT from Google. It checks the signature with a key that Google publishes.',
    'In companies with many backends, one service makes the tokens and all others only check them. Then they use a pair of keys: one to sign, and another one that can only check.',
    'Programs search all public code on the internet for keys, day and night. A key that was public for a minute counts as stolen.',
  ],
  activities: [
    {
      kind: 'order',
      id: 'token-life',
      title: 'The Life of a Token',
      brief: 'Put the steps in the right order, from the login to the end of the token.',
      difficulty: 2,
      xp: 60,
      hints: ['Nothing is signed before the password was compared.', 'The last thing that happens to a token is that its time runs out.'],
      items: [
        { id: 'send', label: 'Ada sends her name and password to /login' },
        { id: 'compare', label: 'The password is compared with the hash' },
        { id: 'sign', label: 'The app makes a token and signs it with the key' },
        { id: 'keep', label: 'Ada gets the token and keeps it' },
        { id: 'show', label: 'Ada sends the token with a request for /me' },
        { id: 'check', label: 'The app checks the signature and the time' },
        { id: 'end', label: 'After 15 minutes, the same token gets 401' },
      ],
      orderingRules: [
        { before: 'send', after: 'compare', reason: 'There is nothing to compare before the password has arrived.' },
        { before: 'compare', after: 'sign', reason: 'A token for somebody who was not checked would open the door to everybody.' },
        { before: 'sign', after: 'keep', reason: 'The app must make the token before Ada can get it.' },
        { before: 'keep', after: 'show', reason: 'Ada can only send a token that she has.' },
        { before: 'show', after: 'check', reason: 'The check happens when the token comes in with a request.' },
        { before: 'check', after: 'end', reason: 'First the token works. Only later its time runs out.' },
      ],
    },
    {
      kind: 'java',
      id: 'small-token',
      title: 'Warm-Up: Sign It, Check It',
      brief: 'Work with the very small signature from the lesson. `Seal.of(text, key)` is ready for you. Make a signature, check one, and look at the clock.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1 hands both values on: `return Seal.of(text, KEY);`.',
        'For job 2, do the same sum again and compare: `return sign(text) == signature;`.',
        'For job 3, think of the last minute: when now is equal to end, it is over. So you need `>=`.',
      ],
      support: [
        {
          name: 'Seal.java',
          source: `/** The very small signature from the lesson. Only a model! */
class Seal {
    static int of(String text, int key) {
        int sum = key;
        for (int i = 0; i < text.length(); i++) {
            sum = sum * 31 + text.charAt(i);
        }
        return sum;
    }
}
`,
        },
      ],
      starter: [
        {
          name: 'Gate.java',
          source: `class Gate {
    private static final int KEY = 4711;

    // 1. Make the signature for this text, with the class Seal and our KEY.
    static int sign(String text) {
        return 0;
    }

    // 2. Is this signature the right one for the text? Do the sum again and compare.
    static boolean isReal(String text, int signature) {
        return true;
    }

    // 3. Is the time over? It is over when now has reached end, or is past it.
    static boolean isOver(int now, int end) {
        return false;
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        // You do not need to change anything here.
        int signature = Gate.sign("ada MEMBER");
        System.out.println("Signature: " + signature);
        System.out.println("ada MEMBER is real: " + Gate.isReal("ada MEMBER", signature));
        System.out.println("ada LIBRARIAN is real: " + Gate.isReal("ada LIBRARIAN", signature));
        System.out.println("Over after 15 of 15 minutes: " + Gate.isOver(15, 15));
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'Gate.java',
          source: `class Gate {
    private static final int KEY = 4711;

    // 1. Make the signature for this text, with the class Seal and our KEY.
    static int sign(String text) {
        return Seal.of(text, KEY);
    }

    // 2. Is this signature the right one for the text? Do the sum again and compare.
    static boolean isReal(String text, int signature) {
        return sign(text) == signature;
    }

    // 3. Is the time over? It is over when now has reached end, or is past it.
    static boolean isOver(int now, int end) {
        return now >= end;
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        // You do not need to change anything here.
        int signature = Gate.sign("ada MEMBER");
        System.out.println("Signature: " + signature);
        System.out.println("ada MEMBER is real: " + Gate.isReal("ada MEMBER", signature));
        System.out.println("ada LIBRARIAN is real: " + Gate.isReal("ada LIBRARIAN", signature));
        System.out.println("Over after 15 of 15 minutes: " + Gate.isOver(15, 15));
    }
}
`,
        },
      ],
      tests: [
        { id: 't1', description: 'The signature for ada MEMBER is the one from the lesson', assert: 'Check.same(-141320701, Gate.sign("ada MEMBER"))' },
        { id: 't2', description: 'A text with its own signature is real', assert: found('Gate.isReal("ben MEMBER", Seal.of("ben MEMBER", 4711))', 'real', 'refused') },
        { id: 't3', description: 'A changed text is not real', assert: found('!Gate.isReal("ada LIBRARIAN", Seal.of("ada MEMBER", 4711))', 'refused', 'real') },
        { id: 't4', description: 'With the end at minute 15, minute 14 is fine, and 15 and 16 are over', assert: 'Check.same("false, true, true", Gate.isOver(14, 15) + ", " + Gate.isOver(15, 15) + ", " + Gate.isOver(16, 15))' },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'project',
      id: 'login-token',
      title: 'Log In Once',
      brief: 'This project asks for the password with every request. Replace that with a login that gives out a token.',
      difficulty: 4,
      xp: 160,
      folder: 'spring-jwt',
      hints: [
        'Does the app stop with "Could not resolve placeholder"? Then it finds no key. The file `local.properties` must be next to pom.xml, and the editor must have that folder open.',
        'Go one step at a time: first the two beans in TokenConfig, then `Tokens`, then `LoginController`, then the filter chain.',
        'LoginController needs an `AuthenticationManager`. Spring only has one when you make that bean, as in the lesson.',
        'If /login answers 401 even with the right password, look at the rules. Is `POST /login` open?',
        'If lin gets 403 for `POST /books`, the roles are not read from the token. Look at the bean `rolesFromToken`.',
      ],
      steps: [
        'Run `MakeKey` in src/test/java. It prints one line with a new key. Make a file `local.properties` next to pom.xml, and paste the line into it. Never share this file.',
        'Run `LocalDatabase`, then `LibraryWithSamples`. Ada and lin are there again, both with the password `correct horse battery`. Lin is a librarian.',
        'In `TokenConfig`, add three beans: a `JwtEncoder`, a `JwtDecoder`, and the converter that reads the claim `roles`.',
        'In `Tokens`, make a token with the claims `sub`, `roles`, `iat` and `exp`. It ends after 15 minutes.',
        'In `LoginController`, let `POST /login` check the name and the password. The answer is JSON with the token, under the name `token`. A wrong login gets 401.',
        'In `SecurityConfig`, open `POST /login`, and replace HTTP Basic with tokens. Add the `AuthenticationManager` bean.',
        'Start the app again and run `TryIt` in src/test/java. Compare the numbers with the comments. Then check your project here.',
      ],
      starter: [
        pom('library', ['validation', 'jpa', 'flyway', 'security', 'jwt']),
        application('library'),
        jwtSettings,
        { name: 'src/main/resources/db/migration/V1__members_and_books.sql', source: `${membersWithRoleSql}${booksSql}` },
        bookEntity, bookRepository, bookController, meController,
        role, roleMember, memberRepository, roleDatabaseUsers,
        java(main, 'TokenConfig', `import java.util.Base64;
import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;

@Configuration
public class TokenConfig {

    private final SecretKey key;

    public TokenConfig(@Value("\${library.token.key}") String text) {
        byte[] bytes = Base64.getDecoder().decode(text);
        if (bytes.length < 32) throw new IllegalStateException("library.token.key needs at least 32 bytes");
        this.key = new SecretKeySpec(bytes, "HmacSHA256");
    }

    // 1. A JwtEncoder, a JwtDecoder, and a JwtAuthenticationConverter for the roles.
}
`),
        java(main, 'Tokens', `import org.springframework.stereotype.Service;

@Service
public class Tokens {

    public String make(Member member) {
        // 2. Make a signed token that ends after 15 minutes.
        return "";
    }
}
`),
        java(main, 'LoginController', `import org.springframework.web.bind.annotation.RestController;

@RestController
public class LoginController {

    // 3. POST /login takes a username and a password, and answers with a token.
}
`),
        java(main, 'SecurityConfig', securityConfig(`                // 4. Open POST /login, and use tokens instead of HTTP Basic.
                .requestMatchers(HttpMethod.GET, "/books").permitAll()
                .requestMatchers(HttpMethod.POST, "/books").hasRole("LIBRARIAN")
                .anyRequest().authenticated())`)),
        localDatabase('library'),
        samples,
        java(test, 'MakeKey', `import java.security.SecureRandom;
import java.util.Base64;

/** Prints a new random key. Put the line into local.properties, next to pom.xml. Do not share that file with anybody. */
public class MakeKey {

    public static void main(String[] args) {
        byte[] key = new byte[32];
        new SecureRandom().nextBytes(key);
        System.out.println("library.token.key=" + Base64.getEncoder().encodeToString(key));
    }
}
`),
        tryIt(`
String book = "{\\"title\\": \\"Persuasion\\", \\"author\\": \\"Jane Austen\\"}";
send("POST", "/login", null, "{\\"username\\": \\"ada\\", \\"password\\": \\"wrong horse\\"}");   // 401
String ada = login("ada");                                    // 200 and a token
String lin = login("lin");                                    // 200 and a token
send("GET", "/me", null, null);                               // 401
send("GET", "/me", ada, null);                                // 200
send("POST", "/books", ada, book);                            // 403
send("POST", "/books", lin, book);                            // 201
send("GET", "/me", basic("ada", "correct horse battery"), null);   // 401: the password alone no longer opens this door
}

/** Logs in, and gives back "Bearer " and the token. */
static String login(String username) throws Exception {
    String answer = send("POST", "/login", null, "{\\"username\\": \\"" + username + "\\", \\"password\\": \\"correct horse battery\\"}");
    return "Bearer " + answer.replaceAll(".*\\"token\\"\\\\s*:\\\\s*\\"([^\\"]*)\\".*", "$1");
`),
      ],
      checks: [checkDatabase('library'), java(test, 'TokenCheck', `${checkImports}
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;

@SpringBootTest(properties = "library.token.key=" + TokenCheck.KEY)
@AutoConfigureMockMvc
@ContextConfiguration(initializers = CheckDatabase.class)
class TokenCheck {

    static final String KEY = "Y29kZS1vZHlzc2V5LWNoZWNrLWtleS0wMTIzNDU2Nzg5YWJjZGVm";

    @Autowired
    MockMvcTester app;

    @Autowired
    JdbcClient db;

    @BeforeEach
    void people() {
        db.sql("delete from members").update();
        db.sql("insert into members (username, password_hash, role) values ('ada', '{noop}secret', 'MEMBER'), ('lin', '{noop}secret', 'LIBRARIAN')").update();
    }
${expectHelper}
    static SecretKey key(String text) {
        return new SecretKeySpec(Base64.getDecoder().decode(text), "HmacSHA256");
    }

    MvcTestResult login(String username, String password) {
        return app.post().uri("/login").contentType(MediaType.APPLICATION_JSON)
            .content("{\\"username\\": \\"" + username + "\\", \\"password\\": \\"" + password + "\\"}").exchange();
    }

    String token(String username) throws Exception {
        MvcTestResult answer = login(username, "secret");
        expect("POST /login with the right name and password", 200, answer);
        String json = answer.getResponse().getContentAsString();
        assertThat(json).as("The answer of POST /login. It needs a text called token, with three parts and dots between them").containsPattern("\\"token\\"\\\\s*:\\\\s*\\"[\\\\w-]+\\\\.[\\\\w-]+\\\\.[\\\\w-]+\\"");
        return json.replaceAll("(?s).*\\"token\\"\\\\s*:\\\\s*\\"([^\\"]*)\\".*", "$1");
    }

    Jwt read(String token) {
        try {
            return NimbusJwtDecoder.withSecretKey(key(KEY)).macAlgorithm(MacAlgorithm.HS256).build().decode(token);
        } catch (JwtException e) {
            throw new AssertionError("The token was not signed with HS256 and the key from the setting library.token.key: " + e.getMessage());
        }
    }

    static String make(String keyText, String username, String role, Instant from, Instant until) {
        JwtClaimsSet claims = JwtClaimsSet.builder().subject(username).claim("roles", List.of(role)).issuedAt(from).expiresAt(until).build();
        return NimbusJwtEncoder.withSecretKey(key(keyText)).algorithm(MacAlgorithm.HS256).build().encode(JwtEncoderParameters.from(claims)).getTokenValue();
    }

    MvcTestResult me(String token) {
        return app.get().uri("/me").header("Authorization", "Bearer " + token).exchange();
    }

    MvcTestResult addBook(String token) {
        return app.post().uri("/books").header("Authorization", "Bearer " + token).contentType(MediaType.APPLICATION_JSON)
            .content("{\\"title\\": \\"Persuasion\\", \\"author\\": \\"Jane Austen\\"}").exchange();
    }

    @Test
    void loginGivesAToken() throws Exception {
        assertThat(read(token("ada")).getSubject()).as("The claim sub in the token of ada").isEqualTo("ada");
    }

    @Test
    void wrongLoginGivesNone() {
        expect("POST /login with the right name and password", 200, login("ada", "secret"));
        expect("POST /login with a wrong password", 401, login("ada", "wrong"));
        expect("POST /login with a name that nobody has", 401, login("zorro", "secret"));
    }

    @Test
    void theTokenOpensTheDoor() throws Exception {
        MvcTestResult answer = me(token("ada"));
        expect("GET /me with the token of ada", 200, answer);
        assertThat(answer).bodyJson().extractingPath("$.username").as("The username in the answer of GET /me").isEqualTo("ada");
        String basic = Base64.getEncoder().encodeToString("ada:secret".getBytes());
        expect("GET /me with name and password instead of a token (HTTP Basic should be gone)", 401, app.get().uri("/me").header("Authorization", "Basic " + basic).exchange());
    }

    @Test
    void theTokenIsShortLived() throws Exception {
        String token = token("ada");
        Jwt jwt = read(token);
        assertThat(jwt.getExpiresAt()).as("The claim exp in the token: when it ends").isNotNull();
        assertThat(jwt.getIssuedAt()).as("The claim iat in the token: when it was made").isNotNull();
        assertThat(Duration.between(jwt.getIssuedAt(), jwt.getExpiresAt()).toMinutes()).as("How many minutes the token is good for").isEqualTo(15);
        String payload = new String(Base64.getUrlDecoder().decode(token.split("\\\\.")[1]), StandardCharsets.UTF_8);
        assertThat(payload).as("The payload of the token, which everybody can read").doesNotContain("secret").doesNotContain("{noop}");
    }

    @Test
    void rolesComeFromTheToken() throws Exception {
        expect("POST /books with the token of ada, a member", 403, addBook(token("ada")));
        expect("POST /books with the token of lin, a librarian", 201, addBook(token("lin")));
    }

    @Test
    void badTokensAreRefused() throws Exception {
        Instant now = Instant.now();
        expect("GET /me with a good token", 200, me(make(KEY, "ada", "MEMBER", now, now.plusSeconds(600))));
        expect("GET /me with a token that ended an hour ago", 401, me(make(KEY, "ada", "MEMBER", now.minusSeconds(7200), now.minusSeconds(3600))));
        String otherKey = Base64.getEncoder().encodeToString("some-other-key-0123456789-abcdefgh".getBytes());
        expect("GET /me with a token that was signed with another key", 401, me(make(otherKey, "ada", "MEMBER", now, now.plusSeconds(600))));
        String[] parts = token("ada").split("\\\\.");
        String payload = new String(Base64.getUrlDecoder().decode(parts[1]), StandardCharsets.UTF_8).replace("MEMBER", "LIBRARIAN");
        String changed = parts[0] + "." + Base64.getUrlEncoder().withoutPadding().encodeToString(payload.getBytes(StandardCharsets.UTF_8)) + "." + parts[2];
        expect("POST /books with the token of ada, after changing MEMBER to LIBRARIAN in it", 401, addBook(changed));
    }

    @Test
    void theKeyIsNotInTheCode() throws Exception {
        for (String name : List.of("application.properties", "application.yml", "application.yaml")) {
            Path file = Path.of("src/main/resources", name);
            if (!Files.exists(file)) continue;
            for (String line : Files.readAllLines(file)) {
                if (line.matches("\\\\s*library\\\\.token\\\\.key\\\\s*[=:]\\\\s*(?!\\\\$\\\\{)\\\\S.*")) throw new AssertionError("The key is written in " + name + ", which is shared with everybody. Move it to local.properties.");
            }
        }
    }
}
`)],
      tests: [
        { id: 'loginGivesAToken', description: '`POST /login` answers with a token that your key has signed' },
        { id: 'wrongLoginGivesNone', description: 'A wrong password and an unknown name get 401' },
        { id: 'theTokenOpensTheDoor', description: '`GET /me` works with a token, and no longer with the password' },
        { id: 'theTokenIsShortLived', description: 'The token ends after 15 minutes, and has nothing secret in it' },
        { id: 'rolesComeFromTheToken', description: 'A librarian can add a book with a token, a member cannot' },
        { id: 'badTokensAreRefused', description: 'Changed, old and foreign tokens are refused' },
        { id: 'theKeyIsNotInTheCode', description: 'The key is not in `application.properties`' },
      ],
      solution: [
        java(main, 'TokenConfig', `import java.util.Base64;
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
        java(main, 'Tokens', `import java.time.Duration;
import java.time.Instant;
import java.util.List;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;

@Service
public class Tokens {

    private final JwtEncoder encoder;

    public Tokens(JwtEncoder encoder) {
        this.encoder = encoder;
    }

    public String make(Member member) {
        Instant now = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder()
            .subject(member.getUsername())
            .claim("roles", List.of(member.getRole().name()))
            .issuedAt(now)
            .expiresAt(now.plus(Duration.ofMinutes(15)))
            .build();
        return encoder.encode(JwtEncoderParameters.from(claims)).getTokenValue();
    }
}
`),
        java(main, 'LoginController', `import jakarta.validation.Valid;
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
        Member member = members.findByUsername(who.getName()).orElseThrow();
        return new TokenAnswer(tokens.make(member));
    }
}
`),
        java(main, 'SecurityConfig', `import org.springframework.context.annotation.Bean;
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
                .requestMatchers(HttpMethod.POST, "/login").permitAll()
                .requestMatchers(HttpMethod.GET, "/books").permitAll()
                .requestMatchers(HttpMethod.POST, "/books").hasRole("LIBRARIAN")
                .anyRequest().authenticated())
            .oauth2ResourceServer(server -> server.jwt(Customizer.withDefaults()))
            .csrf(csrf -> csrf.disable())
            .sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .build();
    }

    @Bean
    AuthenticationManager authenticationManager(UserDetailsService users, PasswordEncoder encoder) {
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider(users);
        provider.setPasswordEncoder(encoder);
        return new ProviderManager(provider);
    }

    @Bean
    PasswordEncoder passwordEncoder() {
        return PasswordEncoderFactories.createDelegatingPasswordEncoder();
    }
}
`),
      ],
      solutionAfterAttempts: 4,
    },
    {
      kind: 'quiz',
      id: 'quiz',
      title: 'Tokens: True and False',
      brief: 'Decide what a token can do, what it cannot, and where its key belongs.',
      difficulty: 3,
      xp: 90,
      hints: ['Reading a token and making one are two different things.', 'Nobody asks the database about a token.'],
      passThreshold: 0.75,
      questions: [
        {
          id: 'q1', type: 'choice', style: 'concept', prompt: 'Somebody finds the token of Ada, but not your key. What can they do?',
          options: [
            { id: 'a', text: 'Nothing. A token is unreadable without the key', feedback: 'The payload is only Base64. Everybody can turn it back.' },
            { id: 'b', text: 'Read it, and use it until its time is over' },
            { id: 'c', text: 'Change the role in it to LIBRARIAN', feedback: 'Then the signature no longer fits, and the app answers 401.' },
          ],
          correct: ['b'], explanation: 'The signature only protects against changes. That is why a token is short-lived and travels over HTTPS.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario', prompt: 'Which of these may be in the payload?',
          options: [
            { id: 'a', text: 'The name of the user and the role' },
            { id: 'b', text: 'The hash of the password', feedback: 'With the hash, a thief can guess passwords in peace on another computer.' },
            { id: 'c', text: 'The key of the signature', feedback: 'Then everybody could make tokens of their own.' },
          ],
          correct: ['a'], explanation: 'Put in only what may be read by anybody who sees the token.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario', prompt: 'At 10:00, lin gets a token for 15 minutes. At 10:05, you take the role LIBRARIAN away from her in the database. What happens at 10:06?',
          options: [
            { id: 'a', text: 'She gets 401, because her token no longer fits the database', feedback: 'The app does not compare the token with the database.' },
            { id: 'b', text: 'She gets 403 at once', feedback: 'The role is read from the token, and the token has not changed.' },
            { id: 'c', text: 'Her token still works as a librarian' },
          ],
          correct: ['c'], explanation: 'A token cannot be taken back. Only at 10:15 it is over. Short times keep such gaps small.',
        },
        {
          id: 'q4', type: 'fill', style: 'fill-gap', prompt: 'A client sends its token. Which word is missing?', codeLanguage: 'http',
          code: 'GET /me\nAuthorization: ____ eyJhbGciOiJIUzI1NiJ9.eyJzdWIi...',
          accept: ['Bearer'], explanation: '`Bearer` tells the app that a token follows. With HTTP Basic, the word is `Basic`.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario', prompt: 'A new colleague cannot start the app, because the key is missing. What do you tell her?',
          options: [
            { id: 'a', text: '"I will put my key into application.properties, then it works for everybody"', feedback: 'Then the key is in the shared code, and everybody who sees it can make tokens.' },
            { id: 'b', text: '"Make a random key of your own, and keep it in local.properties"' },
            { id: 'c', text: '"Use 12345 for now"', feedback: 'It is too short, so the app refuses it. A short key can be guessed as well.' },
          ],
          correct: ['b'], explanation: 'Every computer and every server has a key of its own. It never travels with the code.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept', prompt: 'The token of lin says `"roles":["LIBRARIAN"]`, but `hasRole("LIBRARIAN")` gives 403. What is missing?',
          options: [
            { id: 'a', text: 'The converter that tells Spring to read the claim `roles`' },
            { id: 'b', text: 'A longer key', feedback: 'With a bad key you would get 401, or the app would not start.' },
            { id: 'c', text: 'The password in the token', feedback: 'It must never be there, and roles have nothing to do with it.' },
          ],
          correct: ['a'], explanation: 'Without a hint, Spring looks for the claim `scope`. The `JwtAuthenticationConverter` says which claim to read, and adds `ROLE_`.',
        },
      ],
    },
  ],
  masteryRequires: ['login-token', 'quiz'],
};

/* ================================================================== */
/* spring.testing                                                       */
/* ================================================================== */

const loanLimitService = (tooMany: string) => java(main, 'LoanService', `import java.time.Clock;
import java.time.LocalDate;
import org.springframework.stereotype.Service;

@Service
public class LoanService {

    static final int MOST_LOANS = 3;
    static final int DAYS = 21;

    private final LoanRepository loans;
    private final Clock clock;

    public LoanService(LoanRepository loans, Clock clock) {
        this.loans = loans;
        this.clock = clock;
    }

    /** A member may have 3 open loans. Each loan ends 21 days after today. */
    public Loan borrow(long memberId, long bookId) {
        if (loans.countOpenLoans(memberId) ${tooMany} MOST_LOANS) {
            throw new TooManyLoansException();
        }
        return loans.save(memberId, bookId, LocalDate.now(clock).plusDays(DAYS));
    }
}
`);

const testing: Lesson = {
  estimatedMinutes: 80,
  objectives: [
    { id: 'o1', text: 'Choose the smallest kind of test that can find a mistake.' },
    { id: 'o2', text: 'Test a service without Spring, with a mock in place of the repository.' },
    { id: 'o3', text: 'Test the status codes and the JSON of a controller with @WebMvcTest.' },
    { id: 'o4', text: 'Pick the cases that matter: rules, edges and refusals.' },
    { id: 'o5', text: 'Say when a small fake is better than a mock.' },
  ],
  newTerms: [
    { term: 'mock', plain: 'A stand-in made by a library. You tell it what to answer, and it remembers how it was called.', concept: 'test-doubles' },
    { term: 'fake', plain: 'A small stand-in that you write yourself and that really works, such as a list in place of a database.' },
    { term: 'Mockito', plain: 'The library that makes mocks. Spring Boot projects have it from the start.', concept: 'spring-test' },
    { term: 'AssertJ', plain: 'A library for checks that read like a sentence: assertThat(price).isEqualTo(4).', concept: 'spring-test' },
    { term: 'test pyramid', plain: 'A rule of thumb: many small fast tests, fewer medium ones, and only a few that start the whole app.', concept: 'test-pyramid' },
    { term: 'edge', plain: 'The last value on one side of a rule, or the first one on the other side. Mistakes like to hide there.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Testing a new car',
      intro: 'Nobody builds a whole car and then sees whether it drives. Each part is tested first.',
      pairs: [
        { icon: '🔩', everyday: 'The brakes on a test bench, without a car', idea: 'A service test: one class, no Spring, very fast' },
        { icon: '🎛️', everyday: 'The dashboard, connected to a box that pretends to be the motor', idea: 'A controller test with a [[mock]] in place of the service' },
        { icon: '🚗', everyday: 'One drive with the finished car', idea: 'A test of the whole app: slow, but everything takes part' },
        { icon: '🧱', everyday: 'Driving exactly at the speed limit', idea: 'An [[edge]]: the value where a rule changes its mind' },
      ],
      limits: 'A car is tested once at the factory. Your tests run again after every change, for years. So they have to be fast.',
    },
    {
      kind: 'pipeline',
      heading: 'The test pyramid',
      intro: 'Think of three layers. The [[test pyramid]] says: the wide base has many small tests, the top has only a few big ones.',
      stages: [
        { name: 'Base: one class', detail: 'Plain JUnit, no Spring. A test takes a few milliseconds. Put your rules here: prices, limits, dates.', view: 'LoanServiceTest       many tests, less than 1 second' },
        { name: 'Middle: one part of Spring', detail: 'Spring starts only the web part. You test addresses, status codes and JSON.', view: 'LoanControllerTest    some tests, about 2 seconds' },
        { name: 'Top: the whole app', detail: 'Everything starts, often with a database. A few tests show that the parts fit together.', view: 'LibraryTests          very few, many seconds' },
      ],
    },
    {
      kind: 'text',
      heading: 'Start with the rules',
      body: 'Our library has two rules for a loan:\n\n- a member may have 3 open loans, not more;\n- a loan ends 21 days after today.\n\nThese rules live in `LoanService`. It needs a repository and a clock. Because both come in through the constructor, a test can hand over something else. That is the big reward for constructors: **no Spring is needed to test a service.**',
    },
    {
      kind: 'code',
      heading: 'The service that we test',
      language: 'java',
      code: `@Service
public class LoanService {

    static final int MOST_LOANS = 3;

    private final LoanRepository loans;
    private final Clock clock;

    public LoanService(LoanRepository loans, Clock clock) {
        this.loans = loans;
        this.clock = clock;
    }

    public Loan borrow(long memberId, long bookId) {
        if (loans.countOpenLoans(memberId) >= MOST_LOANS) {
            throw new TooManyLoansException();
        }
        return loans.save(memberId, bookId, LocalDate.now(clock).plusDays(21));
    }
}`,
      caption: 'A `Clock` tells the time. In the real app it is a bean that follows your computer. In a test it stands still, so the date is always the same.',
    },
    {
      kind: 'code',
      heading: 'A clock that stands still',
      language: 'java',
      code: `Clock clock = Clock.fixed(Instant.parse("2027-03-01T10:00:00Z"), ZoneOffset.UTC);

LocalDate today = LocalDate.now(clock);
System.out.println(today);                 // 2027-03-01
System.out.println(today.plusDays(21));    // 2027-03-22`,
      caption: '`Clock.fixed` takes a moment and stays there. In the text, T stands between the day and the time. Z and `UTC` both mean world time, which has no summer time. `plusDays` counts on, and knows how long each month is.',
    },
    {
      kind: 'trace',
      heading: 'A stand-in, made by hand',
      intro: 'Before you use a library, look at the idea. This stand-in says what we want, and remembers what it was asked to do.',
      language: 'java',
      code: `interface LoanRepository {
    int countOpenLoans(long memberId);
    void save(long memberId, long bookId);
}

class StandIn implements LoanRepository {
    int answer;
    int saved = 0;
    public int countOpenLoans(long memberId) { return answer; }
    public void save(long memberId, long bookId) { saved++; }
}

public class Main {
    static String borrow(LoanRepository loans, long memberId, long bookId) {
        if (loans.countOpenLoans(memberId) >= 3) return "refused";
        loans.save(memberId, bookId);
        return "ok";
    }

    public static void main(String[] args) {
        StandIn loans = new StandIn();
        loans.answer = 2;
        System.out.println(borrow(loans, 7, 41) + ", saved: " + loans.saved);
        loans.answer = 3;
        System.out.println(borrow(loans, 7, 42) + ", saved: " + loans.saved);
    }
}`,
      steps: [
        { line: 21, say: 'We make the stand-in. There is no database behind it.', vars: { answer: '0', saved: '0' } },
        { line: 22, say: 'We decide what it will say: this member has 2 open loans.', vars: { answer: '2', saved: '0' } },
        { line: 15, say: 'The rule asks the stand-in, and hears 2. That is fine, so it goes on.', vars: { answer: '2', saved: '0' } },
        { line: 10, say: 'The stand-in saves nothing. It only counts that somebody asked.', vars: { answer: '2', saved: '1' } },
        { line: 23, say: 'The loan was allowed, and saved once.', vars: { answer: '2', saved: '1' }, out: 'ok, saved: 1' },
        { line: 24, say: 'Now the stand-in will say 3. We did not have to make three real loans for that.', vars: { answer: '3', saved: '1' } },
        { line: 25, say: 'The loan is refused, and nothing more was saved.', vars: { answer: '3', saved: '1' }, out: 'refused, saved: 1' },
      ],
    },
    {
      kind: 'code',
      heading: 'The same with Mockito',
      language: 'java',
      code: `import static org.junit.jupiter.api.Assertions.assertThrows;

class LoanServiceTest {

    LoanRepository loans = mock(LoanRepository.class);
    Clock clock = Clock.fixed(Instant.parse("2027-03-01T10:00:00Z"), ZoneOffset.UTC);
    LoanService service = new LoanService(loans, clock);

    @Test
    void theThirdLoanIsAllowed() {
        when(loans.countOpenLoans(7)).thenReturn(2);     // what the mock will answer

        service.borrow(7, 41);

        verify(loans).save(7, 41, LocalDate.of(2027, 3, 22));    // was it called like this?
    }

    @Test
    void theFourthLoanIsRefused() {
        when(loans.countOpenLoans(7)).thenReturn(3);

        assertThrows(TooManyLoansException.class, () -> service.borrow(7, 41));

        verify(loans, never()).save(anyLong(), anyLong(), any());    // nothing was saved
    }
}`,
      caption: '[[Mockito]] writes the stand-in for you. These methods come from `org.mockito.Mockito` and `org.mockito.ArgumentMatchers`, with `import static`.',
    },
    {
      kind: 'text',
      heading: 'What does this mean?',
      body: '- `mock(LoanRepository.class)` makes an object that has all the methods, but does nothing.\n- `when(...).thenReturn(...)` teaches it one answer. Everything you did not teach gives 0, false, null or an empty list.\n- `verify(...)` checks that a method was called with exactly these values. If not, the test fails.\n- `never()` wants the opposite: no call at all. `anyLong()` and `any()` stand for "any value".\n\nJUnit makes a new object of the test class for every test. So each test starts with a fresh mock.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Mock or fake?',
      body: 'A [[mock]] is good when you need one answer, or want to know whether something was called.\n\nDo you teach a mock five answers before the test can start? Then write a [[fake]]: a small class with a list inside, which really saves and finds. The test then says what happens, not which methods are called.\n\nAnd do not mock plain data. Just make a real `Loan`. It is a record, and costs nothing.',
    },
    {
      kind: 'code',
      heading: 'Checks that read like a sentence',
      language: 'java',
      code: `Loan loan = new Loan(1, 7, 41, LocalDate.of(2027, 3, 22));
List<String> titles = List.of("Dracula", "Emma");

assertThat(loan.bookId()).isEqualTo(41);
assertThat(titles).hasSize(2).contains("Emma");
assertThat(titles).containsExactly("Dracula", "Emma");     // these, in this order
assertThat(loan.dueOn()).isAfter(LocalDate.of(2027, 3, 1));`,
      caption: 'This is [[AssertJ]]. You may mix it with `assertEquals`. Its messages say more, and your editor offers the checks that fit when you type the dot.',
    },
    {
      kind: 'text',
      heading: 'Which cases are worth a test?',
      body: 'You cannot test every number. Pick the ones where something changes:\n\n- **The normal case.** A member with no loans borrows a book.\n- **Both sides of the [[edge]].** With 2 open loans it works, with 3 it does not.\n- **The refusals.** What must not happen? Is really nothing saved?\n\nThe edge is where most mistakes are. Somebody writes `> 3` instead of `>= 3`. A test with 10 open loans still passes. Only the test with exactly 3 notices it.',
    },
    {
      kind: 'text',
      heading: 'And the controller?',
      body: 'A controller has other work. It reads the address and the JSON, checks the input, and chooses the status code.\n\nIf you just call its method in a test, none of that happens. The annotations do nothing without Spring.\n\nSo let Spring start only the web part. That is what `@WebMvcTest` does. It makes your controller and the code for errors, but no services and no repositories. You give it a mock for the service.',
    },
    {
      kind: 'code',
      heading: 'A test for the controller',
      language: 'java',
      code: `import org.springframework.http.MediaType;     // there are others with this name

@WebMvcTest(LoanController.class)
class LoanControllerTest {

    @Autowired
    MockMvcTester app;           // sends pretend requests

    @MockitoBean
    LoanService service;         // a mock that Spring hands to the controller

    @Test
    void aNewLoanAnswers201() {
        when(service.borrow(7, 41)).thenReturn(new Loan(1, 7, 41, LocalDate.of(2027, 3, 22)));

        assertThat(app.post().uri("/loans").contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"memberId": 7, "bookId": 41}
                    """))
            .hasStatus(201)
            .bodyJson().extractingPath("$.dueOn").isEqualTo("2027-03-22");
    }

    @Test
    void tooManyLoansAnswer409() {
        when(service.borrow(7, 41)).thenThrow(new TooManyLoansException());

        assertThat(app.post().uri("/loans").contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"memberId": 7, "bookId": 41}
                    """))
            .hasStatus(409);
    }
}`,
      caption: 'Here `@Autowired` on a field is fine, because JUnit makes the test object. In `$.dueOn`, the $ is the whole answer, and dueOn one part of it.',
    },
    {
      kind: 'text',
      heading: 'The request, piece by piece',
      body: 'The long line in the test is a request, put together step by step:\n\n- `app.post().uri("/loans")`: a POST request for this address;\n- `.contentType(MediaType.APPLICATION_JSON)`: the body is JSON. With curl, you said the same with `-H`;\n- `.content("""...""")`: the body itself.\n\n`assertThat(...)` sends it and holds the answer. Then come your checks:\n\n- `.hasStatus(201)` looks at the status code;\n- `.bodyJson().extractingPath("$.dueOn")` takes one value out of the JSON, and `isEqualTo` compares it.',
    },
    {
      kind: 'sequence',
      heading: 'What runs in a controller test',
      intro: 'Follow the test with 409. Look at which parts are real.',
      lanes: [
        { id: 'test', label: 'Your test', icon: '🧪' },
        { id: 'spring', label: 'Spring', icon: '🍃', sub: 'only the web part' },
        { id: 'controller', label: 'LoanController', icon: '📖', sub: 'real' },
        { id: 'service', label: 'LoanService', icon: '🎭', sub: 'a mock' },
      ],
      steps: [
        { from: 'test', to: 'service', label: 'when ... thenThrow', note: 'First, the test teaches the mock: throw a TooManyLoansException.' },
        { from: 'test', to: 'spring', label: 'POST /loans', note: 'MockMvcTester hands the request straight to Spring. There is no Tomcat, no port and no network.' },
        { from: 'spring', to: 'controller', label: 'borrow(request)', note: 'Spring finds the method, reads the JSON and checks the input. All of that is real.' },
        { from: 'controller', to: 'service', label: 'borrow(7, 41)', note: 'The controller calls the service, as always. It does not know that this is a mock.' },
        { from: 'service', to: 'controller', label: 'exception', note: 'The mock does what it was taught.', tone: 'bad' },
        { from: 'spring', to: 'test', label: '409', note: 'Your code for errors turns the exception into 409. The test compares the number, and passes.', tone: 'good' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Do not test your mock',
      body: 'Look at this: `when(loans.countOpenLoans(7)).thenReturn(2)`, and then `assertEquals(2, loans.countOpenLoans(7))`. The test passes, but it runs no code of yours. It only tests Mockito.\n\nAsk of each test: "Which line of my code could break, so that this test fails?" If there is none, delete the test.\n\nThe same goes for Spring. You need no test that `@GetMapping` works. The Spring team has those. Test your own choices: which address, which status code, which rule.',
    },
    {
      kind: 'code',
      heading: 'And one test of the whole app',
      language: 'java',
      code: `import org.springframework.http.MediaType;

@SpringBootTest
@AutoConfigureMockMvc
class LibraryTests {

    @Autowired
    MockMvcTester app;

    @Test
    void aMemberCanBorrowABook() {
        assertThat(app.post().uri("/loans").contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"memberId": 7, "bookId": 41}
                    """))
            .hasStatus(201);
    }
}`,
      caption: '`@SpringBootTest` starts all your beans, and nothing is a mock. It shows that the parts fit together. Write a few of these, not hundreds.',
    },
    {
      kind: 'summary',
      points: [
        'Write many small tests for your rules, some for your controllers, and a few for the whole app.',
        'A service test needs no Spring. Hand a mock or a fake to the constructor.',
        '`when` teaches a mock its answers, and `verify` checks how it was called.',
        '`@WebMvcTest` starts only the web part. `@MockitoBean` puts a mock in place of the service.',
        'Test both sides of each edge, and test that refusals really refuse.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Using `@SpringBootTest` for everything.', why: 'Each test class may have to start the app again. With hundreds of tests you wait for minutes, and then nobody runs them.', fix: 'Test rules without Spring. Use `@WebMvcTest` for addresses, and keep the big tests few.' },
    { mistake: 'Testing with 0 and with 100 open loans, but not with 2 and 3.', why: 'Far away from the edge, nearly every wrong rule gives the right answer.', fix: 'For each limit, test the last value that is allowed and the first one that is not.' },
    { mistake: 'A `NullPointerException` in the middle of a test with a mock.', why: 'You did not teach the mock this call, or you taught it other values. So it gives back null.', fix: 'Compare the values in `when(...)` with those that your code really uses.' },
  ],
  realWorld: [
    'In most teams, new code only goes to the others when it has tests and all tests pass. A server runs them for every change.',
    'When somebody finds a mistake, professionals first write a test that fails because of it. Then they repair it. So the same mistake never comes back.',
    'Job interviews for Spring often ask: "What is the difference between @WebMvcTest and @SpringBootTest?" Now you know.',
  ],
  activities: [
    {
      kind: 'match',
      id: 'which-test',
      title: 'The Smallest Test That Works',
      brief: 'For each question, choose the smallest kind of test that can answer it.',
      difficulty: 2,
      xp: 60,
      hints: ['A rule in a service needs no Spring.', 'Status codes and JSON only exist when Spring takes part.'],
      targets: [
        { id: 'plain', label: 'Plain JUnit', detail: 'One class, no Spring' },
        { id: 'web', label: '@WebMvcTest', detail: 'Only the web part' },
        { id: 'full', label: '@SpringBootTest', detail: 'The whole app' },
        { id: 'none', label: 'No test', detail: 'Others have tested it' },
      ],
      cards: [
        { id: 'c1', label: 'Is the fourth loan refused?', targetId: 'plain', wrongFeedback: 'This is a rule in LoanService. A test can make that object by itself.' },
        { id: 'c2', label: 'Does a missing bookId give 400?', targetId: 'web', wrongFeedback: 'Spring checks the input before your method runs. So the web part must be there, but nothing more.' },
        { id: 'c3', label: 'Does the app start, and do all beans find each other?', targetId: 'full', wrongFeedback: 'Only a test that starts everything can notice a missing bean.' },
        { id: 'c4', label: 'Is the due date 21 days after today?', targetId: 'plain', wrongFeedback: 'It is a small sum in the service. A clock that stands still is all you need.' },
        { id: 'c5', label: 'Is the JSON part called dueOn?', targetId: 'web', wrongFeedback: 'The JSON is made by the web part of Spring, from what the controller gives back.' },
        { id: 'c6', label: 'Does List.of keep the order?', targetId: 'none', wrongFeedback: 'This belongs to Java, not to you. The people who make Java test it.' },
      ],
    },
    {
      kind: 'java',
      id: 'your-stand-in',
      title: 'Warm-Up: Your Own Stand-In',
      brief: 'Write a stand-in by hand, before Mockito does it for you. `Desk` lends a book when `Stock` has a copy. You want to test the desk without a real stock.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1 gives back the field: `return answer;`.',
        'Job 2 is one line: `taken = taken + 1;`.',
        'For job 3, write `stock.answer = 0;` first. Then copy the line that prints, and change its first words.',
      ],
      support: [
        {
          name: 'Stock.java',
          source: `interface Stock {
    int copiesOf(String title);

    void take(String title);
}
`,
        },
        {
          name: 'Desk.java',
          source: `/** The class that we want to test. */
class Desk {
    private final Stock stock;

    Desk(Stock stock) {
        this.stock = stock;
    }

    String lend(String title) {
        if (stock.copiesOf(title) == 0) return "refused";
        stock.take(title);
        return "ok";
    }
}
`,
        },
      ],
      starter: [
        {
          name: 'StandIn.java',
          source: `class StandIn implements Stock {
    int answer = 0;    // what a test wants to hear
    int taken = 0;     // how often take was called

    // 1. Say what the test wants to hear.
    @Override
    public int copiesOf(String title) {
        return -1;
    }

    // 2. Take nothing. Only count this call.
    @Override
    public void take(String title) {
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        StandIn stock = new StandIn();
        Desk desk = new Desk(stock);

        stock.answer = 1;
        System.out.println("1 copy: " + desk.lend("Emma") + ", taken: " + stock.taken);

        // 3. Now let the stand-in answer 0. Lend again, and print a line like this:
        //    0 copies: refused, taken: 1
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'StandIn.java',
          source: `class StandIn implements Stock {
    int answer = 0;    // what a test wants to hear
    int taken = 0;     // how often take was called

    // 1. Say what the test wants to hear.
    @Override
    public int copiesOf(String title) {
        return answer;
    }

    // 2. Take nothing. Only count this call.
    @Override
    public void take(String title) {
        taken = taken + 1;
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        StandIn stock = new StandIn();
        Desk desk = new Desk(stock);

        stock.answer = 1;
        System.out.println("1 copy: " + desk.lend("Emma") + ", taken: " + stock.taken);

        // 3. Now let the stand-in answer 0. Lend again, and print a line like this:
        //    0 copies: refused, taken: 1
        stock.answer = 0;
        System.out.println("0 copies: " + desk.lend("Emma") + ", taken: " + stock.taken);
    }
}
`,
        },
      ],
      tests: [
        { id: 't1', description: 'The stand-in answers what the test wants to hear', assert: '{ StandIn s = new StandIn(); s.answer = 4; return Check.same(4, s.copiesOf("Heidi")); }' },
        { id: 't2', description: 'The stand-in counts how often take is called', assert: '{ StandIn s = new StandIn(); s.take("Heidi"); s.take("Momo"); return Check.same(2, s.taken); }' },
        { id: 't3', description: 'The program prints one loan that works', assert: printsLine('1 copy', '1 copy: ok, taken: 1') },
        { id: 't4', description: 'The program prints one loan that is refused', assert: printsLine('0 copies', '0 copies: refused, taken: 1') },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'project',
      id: 'catch-the-mistake',
      title: 'Catch the Mistake',
      brief: 'The code is finished, and it is right. You write the tests. Then this app puts a mistake into the code, and your tests must notice it.',
      difficulty: 3,
      xp: 150,
      folder: 'spring-testing',
      hints: [
        'The tests go into src/test/java, into the package `com.example.library`. The names of the classes must end with `Test`.',
        'For the static methods, use `import static org.mockito.Mockito.*;`, `import static org.mockito.ArgumentMatchers.*;` and `import static org.assertj.core.api.Assertions.assertThat;`.',
        'The mistake is at the edge of a rule. How many open loans are just too many?',
        '`@WebMvcTest` is in `org.springframework.boot.webmvc.test.autoconfigure`, and `@MockitoBean` in `org.springframework.test.context.bean.override.mockito`.',
        'For the input that is wrong, leave `bookId` out of the JSON and expect 400.',
      ],
      steps: [
        'Read `LoanService` and `LoanController`. Do not change them.',
        'Open `LoanServiceTest` in src/test/java. The mock and the clock are there already. Write a test: with 2 open loans, the book is saved, and the due date is 21 days after the day of the clock.',
        'Write a second test: with 3 open loans, `borrow` throws a `TooManyLoansException`, and nothing is saved.',
        'Make a class `LoanControllerTest` with `@WebMvcTest(LoanController.class)` and a mock for the service. Test that a new loan answers 201.',
        'Test two refusals as well: 409 when the service throws a `TooManyLoansException`, and 400 when the JSON has no `bookId`.',
        'Run all tests in your editor. They must be green. You need at least 5.',
        'Try it yourself: change `>=` to `>` in LoanService and run the tests again. One of them should fail. Change it back, then check your project here.',
      ],
      starter: [
        pom('library', ['validation']),
        application('library'),
        java(main, 'Loan', `import java.time.LocalDate;

public record Loan(long id, long memberId, long bookId, LocalDate dueOn) {
}
`),
        java(main, 'LoanRepository', `import java.time.LocalDate;

public interface LoanRepository {

    int countOpenLoans(long memberId);

    Loan save(long memberId, long bookId, LocalDate dueOn);
}
`),
        java(main, 'ListLoanRepository', `import java.time.LocalDate;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import org.springframework.stereotype.Repository;

/** Keeps the loans in a list, so this small project needs no database. */
@Repository
public class ListLoanRepository implements LoanRepository {

    private final List<Loan> loans = new CopyOnWriteArrayList<>();

    @Override
    public int countOpenLoans(long memberId) {
        return (int) loans.stream().filter(l -> l.memberId() == memberId).count();
    }

    @Override
    public synchronized Loan save(long memberId, long bookId, LocalDate dueOn) {
        Loan loan = new Loan(loans.size() + 1, memberId, bookId, dueOn);
        loans.add(loan);
        return loan;
    }
}
`),
        java(main, 'TooManyLoansException', `public class TooManyLoansException extends RuntimeException {

    public TooManyLoansException() {
        super("This member has too many open loans");
    }
}
`),
        loanLimitService('>='),
        java(main, 'ClockConfig', `import java.time.Clock;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class ClockConfig {

    @Bean
    Clock clock() {
        return Clock.systemDefaultZone();
    }
}
`),
        java(main, 'LoanController', `import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class LoanController {

    public record NewLoan(@NotNull Long memberId, @NotNull Long bookId) {}

    private final LoanService loans;

    public LoanController(LoanService loans) {
        this.loans = loans;
    }

    @PostMapping("/loans")
    @ResponseStatus(HttpStatus.CREATED)
    public Loan borrow(@Valid @RequestBody NewLoan request) {
        return loans.borrow(request.memberId(), request.bookId());
    }

    @ExceptionHandler(TooManyLoansException.class)
    ProblemDetail tooMany(TooManyLoansException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, e.getMessage());
    }
}
`),
        java(test, 'LoanServiceTest', `import static org.mockito.Mockito.mock;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;

class LoanServiceTest {

    LoanRepository loans = mock(LoanRepository.class);
    Clock clock = Clock.fixed(Instant.parse("2027-03-01T10:00:00Z"), ZoneOffset.UTC);
    LoanService service = new LoanService(loans, clock);

    // 1. With 2 open loans, the book is saved, and the due date is 21 days after the day of the clock.

    // 2. With 3 open loans, the loan is refused, and nothing is saved.
}
`),
      ],
      checks: [java(test, 'LoansCheck', `import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import org.junit.jupiter.api.Test;

class LoansCheck {

    /** Answers with a fixed number of open loans. */
    record Fixed(int open) implements LoanRepository {
        @Override public int countOpenLoans(long memberId) { return open; }
        @Override public Loan save(long memberId, long bookId, LocalDate dueOn) { return new Loan(1, memberId, bookId, dueOn); }
    }

    static String borrow(int open) {
        LoanService service = new LoanService(new Fixed(open), Clock.fixed(Instant.parse("2027-03-01T10:00:00Z"), ZoneOffset.UTC));
        try {
            return "ends on " + service.borrow(7, 41).dueOn();
        } catch (TooManyLoansException e) {
            return "refused";
        }
    }

    @Test
    void theCodeIsStillRight() {
        assertThat(borrow(2)).as("A new loan with 2 open loans, on 2027-03-01 (did you change LoanService?)").isEqualTo("ends on 2027-03-22");
        assertThat(borrow(3)).as("A new loan with 3 open loans (did you change LoanService?)").isEqualTo("refused");
    }

    @Test
    void testsTheController() throws IOException {
        try (var files = Files.walk(Path.of("src/test/java"))) {
            for (Path file : files.filter(f -> f.toString().endsWith(".java") && !f.endsWith("LoansCheck.java")).toList()) {
                String code = Files.readString(file).replaceAll("(?s)/\\\\*.*?\\\\*/", "").replaceAll("//[^\\n]*", "");
                if (code.contains("@WebMvcTest")) return;
            }
        }
        throw new AssertionError("No class in src/test/java has the annotation @WebMvcTest yet.");
    }
}
`)],
      tests: [
        { id: 'theCodeIsStillRight', description: 'The code of the library is still right' },
        { id: 'testsTheController', description: 'One of your test classes uses `@WebMvcTest`' },
      ],
      ownTests: { atLeast: 5 },
      bug: { description: 'a member with 3 open loans can borrow a fourth book', files: [loanLimitService('>')] },
      solution: [
        java(test, 'LoanServiceTest', `import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import org.junit.jupiter.api.Test;

class LoanServiceTest {

    LoanRepository loans = mock(LoanRepository.class);
    Clock clock = Clock.fixed(Instant.parse("2027-03-01T10:00:00Z"), ZoneOffset.UTC);
    LoanService service = new LoanService(loans, clock);

    @Test
    void theThirdLoanIsAllowed() {
        when(loans.countOpenLoans(7)).thenReturn(2);

        service.borrow(7, 41);

        verify(loans).save(7, 41, LocalDate.of(2027, 3, 22));
    }

    @Test
    void theFourthLoanIsRefused() {
        when(loans.countOpenLoans(7)).thenReturn(3);

        assertThrows(TooManyLoansException.class, () -> service.borrow(7, 41));

        verify(loans, never()).save(anyLong(), anyLong(), any());
    }
}
`),
        java(test, 'LoanControllerTest', `import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import java.time.LocalDate;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

@WebMvcTest(LoanController.class)
class LoanControllerTest {

    @Autowired
    MockMvcTester app;

    @MockitoBean
    LoanService service;

    MvcTestResult post(String json) {
        return app.post().uri("/loans").contentType(MediaType.APPLICATION_JSON).content(json).exchange();
    }

    @Test
    void aNewLoanAnswers201() {
        when(service.borrow(7, 41)).thenReturn(new Loan(1, 7, 41, LocalDate.of(2027, 3, 22)));

        assertThat(post("{\\"memberId\\": 7, \\"bookId\\": 41}"))
            .hasStatus(201)
            .bodyJson().extractingPath("$.dueOn").isEqualTo("2027-03-22");
    }

    @Test
    void tooManyLoansAnswer409() {
        when(service.borrow(7, 41)).thenThrow(new TooManyLoansException());

        assertThat(post("{\\"memberId\\": 7, \\"bookId\\": 41}")).hasStatus(409);
    }

    @Test
    void aMissingBookAnswers400() {
        assertThat(post("{\\"memberId\\": 7}")).hasStatus(400);

        verifyNoInteractions(service);
    }
}
`),
      ],
      solutionAfterAttempts: 4,
    },
    {
      kind: 'quiz',
      id: 'quiz',
      title: 'Good Tests, Weak Tests',
      brief: 'Choose the right kind of test, and find out which tests notice a mistake.',
      difficulty: 3,
      xp: 90,
      hints: ['Ask which line of your own code a test could catch.', 'Look at the values right next to a limit.'],
      passThreshold: 0.75,
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario', prompt: 'Children under 6 travel free. Which two ages should your tests use at the very least?',
          options: [
            { id: 'a', text: '2 and 40', feedback: 'Both are far from the edge. A wrong rule such as "under 7" would pass.' },
            { id: 'b', text: '5 and 6' },
            { id: 'c', text: '6 and 7', feedback: 'Both must pay. No test would show that anybody travels free.' },
          ],
          correct: ['b'], explanation: '5 is the last free age, and 6 the first that pays. Together they pin the rule down.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading', prompt: 'What does this test prove?', codeLanguage: 'java',
          code: `BookRepository books = mock(BookRepository.class);
when(books.count()).thenReturn(5L);
assertEquals(5, books.count());`,
          options: [
            { id: 'a', text: 'That the repository counts the books correctly', feedback: 'The real repository is not here at all.' },
            { id: 'b', text: 'That there are five books in the database', feedback: 'No database was asked.' },
            { id: 'c', text: 'Nothing about your code: it only tests the mock' },
          ],
          correct: ['c'], explanation: 'The mock gives back what it was taught. No line of your own code runs.',
        },
        {
          id: 'q3', type: 'fill', style: 'fill-gap', prompt: 'The controller needs a `LoanService`. In this test it should be a mock that Spring hands over. Which annotation is missing?', codeLanguage: 'java',
          code: `@WebMvcTest(LoanController.class)
class LoanControllerTest {

    @____
    LoanService service;
}`,
          accept: ['MockitoBean'], explanation: '`@MockitoBean` makes a mock and puts it among the beans, so the controller gets it.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept', prompt: 'Why does a test for `LoanService` need no Spring?',
          options: [
            { id: 'a', text: 'Because everything it needs comes in through the constructor' },
            { id: 'b', text: 'Because it has the annotation `@Service`', feedback: 'Without Spring, nobody reads that annotation. It is not the reason.' },
            { id: 'c', text: 'Because services are never tested', feedback: 'They have your rules, so they deserve the most tests.' },
          ],
          correct: ['a'], explanation: 'The test calls `new LoanService(...)` and hands over a mock or a fake.',
        },
        {
          id: 'q5', type: 'choice', style: 'code-reading', prompt: 'The loan is refused. What does the last line check?', codeLanguage: 'java',
          code: `when(loans.countOpenLoans(7)).thenReturn(3);
assertThrows(TooManyLoansException.class, () -> service.borrow(7, 41));
verify(loans, never()).save(anyLong(), anyLong(), any());`,
          options: [
            { id: 'a', text: 'That the mock was never used', feedback: 'It was used: countOpenLoans was called.' },
            { id: 'b', text: 'That no loan was saved, whatever the values' },
            { id: 'c', text: 'That save throws an exception', feedback: 'The line above looks for the exception. This one looks for calls of save.' },
          ],
          correct: ['b'], explanation: 'A refusal that still saves something would be a bad mistake. This line would notice it.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario', prompt: 'You want to know whether a request without a title gets 400. Which test do you write?',
          options: [
            { id: 'a', text: 'Plain JUnit: make the controller with new, and call its method', feedback: 'Then nobody checks the input. That is done by Spring, before your method.' },
            { id: 'b', text: 'A test of the whole app with the database', feedback: 'It would work, but it is far bigger and slower than needed.' },
            { id: 'c', text: 'A test with `@WebMvcTest`' },
          ],
          correct: ['c'], explanation: 'Status codes and input checks are the work of the web part. This test starts just that.',
        },
      ],
    },
  ],
  masteryRequires: ['catch-the-mistake', 'quiz'],
};

/* ================================================================== */
/* spring.testing-database                                              */
/* ================================================================== */

const overdueRepository = (where: string) => java(main, 'LoanRepository', `import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface LoanRepository extends JpaRepository<Loan, Long> {

    /** Loans that should be back by now, the oldest first. A book may still come back on its due date. */
    @Query("""
        select l from Loan l
        where ${where}
        order by l.dueOn
        """)
    List<Loan> findOverdue(LocalDate today);
}
`);

/**
 * Goes over the learner's TestDatabase during a check: the same promise (a new, empty database for each test context),
 * but in the PostgreSQL of CheckDatabase. Preparing a new PostgreSQL each time could run into the time limit on a slow computer.
 */
const quickTestDatabase = java(test, 'TestDatabase', `import java.sql.DriverManager;
import java.sql.SQLException;
import javax.sql.DataSource;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.jdbc.datasource.DriverManagerDataSource;

@TestConfiguration
public class TestDatabase {

    private static int count = 0;

    @Bean
    DataSource dataSource() throws SQLException {
        String url = CheckDatabase.url();
        String name;
        synchronized (TestDatabase.class) {
            name = "checktest" + ++count;
        }
        try (var connection = DriverManager.getConnection(url, "postgres", "postgres"); var statement = connection.createStatement()) {
            statement.execute("create database " + name);
        }
        return new DriverManagerDataSource(url.replace("/check1", "/" + name), "postgres", "postgres");
    }
}
`);

const testingDatabase: Lesson = {
  estimatedMinutes: 75,
  objectives: [
    { id: 'o1', text: 'Explain why a mock or another database can hide a wrong query.' },
    { id: 'o2', text: 'Test a repository with @DataJpaTest and a real PostgreSQL.' },
    { id: 'o3', text: 'Use flush and clear, so that a test asks the database and not the memory.' },
    { id: 'o4', text: 'Start every test with clean data.' },
    { id: 'o5', text: 'Read a test that uses Testcontainers, as you will meet it at work.' },
  ],
  newTerms: [
    { term: 'H2', plain: 'A small database that runs inside your program. It is quick to start, but it is not PostgreSQL.' },
    { term: 'transaction', plain: 'A group of database changes that happen all together or not at all. Before it is finished, it can be undone as a whole.', concept: 'transactions' },
    { term: 'flush', plain: 'To send all waiting changes to the database now.' },
    { term: 'Docker', plain: 'A tool that runs programs, such as a database, each in its own closed box. A later lesson is about it.', concept: 'docker' },
    { term: 'Testcontainers', plain: 'A library that starts a database in Docker for your tests, and throws it away afterwards.', concept: 'spring-db-test' },
    { term: 'overdue', plain: 'Late: the book should be back by now, but it is not.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Learning to swim on a carpet',
      intro: 'You can practise the moves on a carpet. It is dry, quick and safe. But does it show that you can swim?',
      pairs: [
        { icon: '🧶', everyday: 'Swimming on the carpet', idea: 'A mock in place of the repository: no SQL ever runs' },
        { icon: '🛁', everyday: 'Trying it in the bathtub', idea: 'Another database, such as [[H2]]: wet, but not the same' },
        { icon: '🏊', everyday: 'Swimming in a real pool', idea: 'A test with a real PostgreSQL' },
        { icon: '🚿', everyday: 'Clean water for the next group', idea: 'Every test starts with clean data' },
      ],
      limits: 'Filling a pool takes days. A PostgreSQL for your tests starts in a few seconds, so there is little reason to stay on the carpet.',
    },
    {
      kind: 'text',
      heading: 'What a mock cannot tell you',
      body: 'In the last lesson, you taught a mock: "When somebody asks for late loans, give back these two." That is fine for a test of the service.\n\nBut is the **query** right? The mock never reads it. You could write `where true`, or a wrong name for a column. The test would still be green.\n\nSo a query needs a test of its own, and that test needs a database.',
    },
    {
      kind: 'text',
      heading: 'Why not just a small database?',
      body: 'Many older projects use [[H2]] in their tests. It is a database inside your program, and nothing has to be installed. In real life, they use PostgreSQL.\n\nThat can go wrong in both directions. Look at the next piece of SQL. It counts how often a book was looked at. If the row is there, one is added. If not, it is made.',
    },
    {
      kind: 'code',
      heading: 'Good SQL that only one of them understands',
      language: 'sql',
      code: `insert into book_views (book_id, views) values (1, 1)
on conflict (book_id) do update set views = book_views.views + 1;

-- PostgreSQL:  INSERT 0 1
-- H2:          Syntax error in SQL statement`,
      caption: 'PostgreSQL does this in one step, safely. H2 does not know these words, not even when it is told to behave like PostgreSQL.',
    },
    {
      kind: 'text',
      heading: 'The rule',
      body: 'With H2, you have two bad choices: give up the good parts of PostgreSQL, or do not test them.\n\nThe opposite happens as well, and it is worse. The test is green with H2, and the app fails on the server. For example, the two may put texts in a different order.\n\nSo test with **the same database that your app really uses**, and in the same version.',
    },
    {
      kind: 'code',
      heading: 'The query that we test',
      language: 'java',
      code: `import org.springframework.data.jpa.repository.Query;

public interface LoanRepository extends JpaRepository<Loan, Long> {

    @Query("""
        select l from Loan l
        where l.returnedOn is null and l.dueOn < :today
        order by l.dueOn
        """)
    List<Loan> findOverdue(LocalDate today);
}`,
      caption: 'It finds [[overdue]] loans. Three things can go wrong here: a returned book is in the list, the limit is one day off, or the order is wrong.',
    },
    {
      kind: 'code',
      heading: 'Yesterday, today and the limit',
      language: 'java',
      code: `LocalDate today = LocalDate.of(2027, 3, 10);
LocalDate yesterday = today.minusDays(1);

System.out.println(yesterday);                    // 2027-03-09
System.out.println(yesterday.isBefore(today));    // true
System.out.println(today.isBefore(today));        // false`,
      caption: '`minusDays` counts back. `isBefore` asks in Java what `<` asks in the query. A day is not before itself. So a book that is due today is not late yet.',
    },
    {
      kind: 'code',
      heading: 'A database for the tests',
      language: 'java',
      code: `import io.zonky.test.db.postgres.embedded.EmbeddedPostgres;
import java.io.IOException;
import javax.sql.DataSource;
import org.springframework.boot.test.context.TestConfiguration;

@TestConfiguration
public class TestDatabase {

    @Bean(destroyMethod = "close")
    EmbeddedPostgres postgres() throws IOException {
        return EmbeddedPostgres.start();          // a new, empty PostgreSQL
    }

    @Bean
    DataSource dataSource(EmbeddedPostgres postgres) {
        return postgres.getPostgresDatabase();    // the app uses this one
    }
}`,
      caption: 'This class is in src/test/java. It starts a real PostgreSQL from a library, on a free port. When the tests are done, Spring closes it.',
    },
    {
      kind: 'code',
      heading: 'A test for the repository',
      language: 'java',
      code: `import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;

@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@Import(TestDatabase.class)
class LoanRepositoryTest {

    @Autowired
    LoanRepository loans;

    final LocalDate today = LocalDate.of(2027, 3, 10);

    @Test
    void findsALateLoan() {
        loans.save(new Loan("Emma", "Ada", LocalDate.of(2027, 2, 1), LocalDate.of(2027, 3, 9)));

        assertThat(loans.findOverdue(today)).extracting(Loan::getBookTitle).containsExactly("Emma");
    }

    @Test
    void aLoanThatIsDueTodayIsNotLate() {
        loans.save(new Loan("Dracula", "Ben", LocalDate.of(2027, 2, 1), today));

        assertThat(loans.findOverdue(today)).isEmpty();
    }
}`,
      caption: 'The four values of a loan are the book, the member, the day it was borrowed and the day it is due. `extracting` takes one part out of each loan.',
    },
    {
      kind: 'text',
      heading: 'What do the three annotations do?',
      body: '- `@DataJpaTest` starts only the database part: entities, repositories and Flyway. No controllers and no services.\n- `@AutoConfigureTestDatabase(replace = NONE)` says: use the database that I give you. Without it, Spring looks for a small one such as H2 and wants to put it in place of yours.\n- `@Import(TestDatabase.class)` brings in the two beans from above.\n\nFlyway runs your numbered SQL files first. So each run also shows that your migrations work.',
    },
    {
      kind: 'pipeline',
      heading: 'One run of LoanRepositoryTest',
      stages: [
        { name: 'Start', detail: 'TestDatabase starts an empty PostgreSQL. This happens once for the whole class.', view: 'PostgreSQL on a free port\n(no tables)' },
        { name: 'Migrate', detail: 'Flyway runs your SQL files. The tables are now the same as in real life.', view: 'V1__loans.sql   done\ntable loans: 0 rows' },
        { name: 'Test 1', detail: 'A transaction begins. The test saves a loan and asks for late ones.', view: 'table loans: Emma\nfindOverdue → [Emma]' },
        { name: 'Undo', detail: 'The transaction is never finished. Everything the test changed is undone.', view: 'table loans: 0 rows' },
        { name: 'Test 2', detail: 'The next test finds a clean table. It does not matter which test runs first.', view: 'table loans: Dracula\nfindOverdue → []' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Is this really the test database?',
      body: 'With `replace = NONE`, Spring uses whatever database it finds. If you forget `@Import(TestDatabase.class)`, that is the one from `application.properties`. Your own data is in there!\n\nA test that empties a table would then empty the real one. So always use both lines together. And never write the address of a real server into `application.properties`.',
    },
    {
      kind: 'text',
      heading: 'The memory in between',
      body: 'JPA does not send every change at once. It keeps the entities of a transaction in its memory, and sends the changes later. That is fast. In a test, it can fool you.\n\n- You change a loan. The test ends, and everything is undone. The change was **never sent**. If the database would have refused it, you do not find out.\n- You save a loan and find it again. JPA gives you the same object from its memory. The table was **never read**.',
    },
    {
      kind: 'trace',
      heading: 'Memory and table',
      intro: 'A small model in plain Java: one map is the table, the other one is the memory of JPA.',
      language: 'java',
      code: `import java.util.HashMap;
import java.util.Map;

public class Main {
    static Map<Integer, String> table = new HashMap<>();
    static Map<Integer, String> memory = new HashMap<>();

    static void change(int id, String title) { memory.put(id, title); }
    static void flush() { table.putAll(memory); }
    static void clear() { memory.clear(); }
    static String find(int id) { return memory.containsKey(id) ? memory.get(id) : table.get(id); }

    public static void main(String[] args) {
        table.put(1, "Emma");
        change(1, "Persuasion");
        System.out.println(find(1));
        clear();
        System.out.println(find(1));
        change(1, "Persuasion");
        flush();
        clear();
        System.out.println(find(1));
    }
}`,
      steps: [
        { line: 14, say: 'The table has one row: Emma.', vars: { table: '{1=Emma}', memory: '{}' } },
        { line: 15, say: 'We change the title. Only the memory knows about it.', vars: { table: '{1=Emma}', memory: '{1=Persuasion}' } },
        { line: 16, say: 'We look for the book, and see the new title. A test would be happy now. But the table still says Emma.', vars: { table: '{1=Emma}', memory: '{1=Persuasion}' }, out: 'Persuasion' },
        { line: 17, say: 'We empty the memory.', vars: { table: '{1=Emma}', memory: '{}' } },
        { line: 18, say: 'Now the answer comes from the table. The change never arrived there.', vars: { table: '{1=Emma}', memory: '{}' }, out: 'Emma' },
        { line: 19, say: 'We change the title once more.', vars: { table: '{1=Emma}', memory: '{1=Persuasion}' } },
        { line: 20, say: 'This time, flush sends the change to the table.', vars: { table: '{1=Persuasion}', memory: '{1=Persuasion}' } },
        { line: 21, say: 'Then we empty the memory, so nobody can cheat.', vars: { table: '{1=Persuasion}', memory: '{}' } },
        { line: 22, say: 'The answer comes from the table, and it is right. This is a test you can believe.', vars: { table: '{1=Persuasion}', memory: '{}' }, out: 'Persuasion' },
      ],
    },
    {
      kind: 'code',
      heading: 'flush and clear in a test',
      language: 'java',
      code: `import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.boot.jpa.test.autoconfigure.TestEntityManager;
import org.springframework.dao.DataIntegrityViolationException;
import static org.junit.jupiter.api.Assertions.assertThrows;

@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@Import(TestDatabase.class)
class GiveBackTest {

    @Autowired
    LoanRepository loans;

    @Autowired
    TestEntityManager memory;

    @Test
    void remembersTheDayOfReturn() {
        Loan loan = loans.save(new Loan("Emma", "Ada", LocalDate.of(2027, 3, 1), LocalDate.of(2027, 3, 22)));
        loan.giveBack(LocalDate.of(2027, 3, 5));

        memory.flush();     // send the change to the table
        memory.clear();     // forget all objects

        Loan again = loans.findById(loan.getId()).orElseThrow();     // really read again
        assertThat(again.getReturnedOn()).isEqualTo(LocalDate.of(2027, 3, 5));
    }

    @Test
    void theTableRefusesAReturnBeforeTheLoan() {
        Loan loan = loans.save(new Loan("Emma", "Ada", LocalDate.of(2027, 3, 1), LocalDate.of(2027, 3, 22)));
        loan.giveBack(LocalDate.of(2027, 2, 1));

        assertThrows(DataIntegrityViolationException.class, () -> loans.flush());
    }
}`,
      caption: '`TestEntityManager` is a helper for tests. It lets you reach the memory of JPA. The table has a rule: `check (returned_on >= borrowed_on)`. Without flush, the second test would never reach that rule.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'When do you need flush and clear?',
      body: 'Your own queries, such as `findOverdue`, are safe. JPA sends waiting changes before it runs a query on the same table.\n\nYou need both when you change an object and then use `findById`. And you need flush when you want to see that the database refuses something.',
    },
    {
      kind: 'code',
      heading: 'One test through the whole app',
      language: 'java',
      code: `@SpringBootTest
@AutoConfigureMockMvc
@Import(TestDatabase.class)
class OverdueLoansTest {

    @Autowired
    MockMvcTester app;

    @Autowired
    LoanRepository loans;

    @BeforeEach
    void emptyTable() {
        loans.deleteAll();      // nothing is undone here, so we clean up first
    }

    @Test
    void showsLateLoans() {
        LocalDate today = LocalDate.now();
        loans.save(new Loan("Emma", "Ada", today.minusDays(30), today.minusDays(9)));

        assertThat(app.get().uri("/loans/overdue")).hasStatusOk()
            .bodyJson().extractingPath("$[0].bookTitle").isEqualTo("Emma");
    }
}`,
      caption: 'This is an integration test: address, controller, query and database all take part. It takes longer, so write only a few.',
    },
    {
      kind: 'text',
      heading: 'Clean data, every time',
      body: 'A test must not depend on what another test left behind. Otherwise it is green today and red tomorrow.\n\n- `@DataJpaTest` undoes the changes after each test. You do not have to do anything.\n- `@SpringBootTest` keeps them. So clean up **before** each test, in `@BeforeEach`. Then it also works when the last test stopped in the middle.\n- Let each test save the rows that it needs. The reader then sees everything in one place.\n- Never expect a certain id, such as 1. PostgreSQL does not use a number twice, even after an undo. Ask the object with `getId()`.',
    },
    {
      kind: 'code',
      heading: 'At work: Testcontainers',
      language: 'java',
      code: `@TestConfiguration
public class TestDatabase {

    @Bean
    @ServiceConnection
    PostgreSQLContainer postgres() {
        return new PostgreSQLContainer("postgres:18");
    }
}`,
      caption: 'Most teams use this. It does not build here, because it needs one more library, and Docker on your computer.',
    },
    {
      kind: 'text',
      heading: 'The same idea, another box',
      body: '[[Testcontainers]] asks [[Docker]] to start a PostgreSQL. You choose the version in one line, so it can be exactly the one on your server. It can start other things too, not only databases.\n\n`@ServiceConnection` tells Spring how to reach it. Spring then knows that it is a test database. So the line with `replace = NONE` is no longer needed.\n\nIn this course you use the PostgreSQL from a library, because it needs no Docker. The tests themselves look the same.',
    },
    {
      kind: 'summary',
      points: [
        'A mock never runs your query, and another database may understand it differently. Test with the real one.',
        '`@DataJpaTest` starts only the database part, and undoes the changes after each test.',
        'Turn off the replacing of the database, and bring in your own test database with `@Import`.',
        'Use `flush` and `clear` when a test should ask the table and not the memory.',
        'Clean up before each big test, and never count on a certain id.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'The test stops with "Failed to replace DataSource with an embedded database".', why: 'By default, `@DataJpaTest` wants to use a small database such as H2, and none is there.', fix: 'Add `@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)` and import your test database.' },
    { mistake: 'Testing only that the query finds something.', why: 'A query without any condition finds something too. The mistake is often in what it should leave out.', fix: 'Also save rows that must not be found, and check that they are missing.' },
    { mistake: 'Two tests pass alone, but fail together.', why: 'One of them leaves rows behind, and the other one counts them.', fix: 'Empty the tables in `@BeforeEach`, and let each test save its own rows.' },
  ],
  realWorld: [
    'Many teams changed from H2 to a real PostgreSQL in their tests, after an error that only showed up on the server.',
    'Big projects start one database for all their tests. Spring helps: test classes with the same settings share one running app.',
    'A test of the migrations is worth a lot. A mistake in one of them can stop the app on the server from starting.',
  ],
  activities: [
    {
      kind: 'match',
      id: 'who-notices',
      title: 'Who Notices the Mistake?',
      brief: 'Each card is a mistake. Choose the cheapest test that would notice it.',
      difficulty: 3,
      xp: 60,
      hints: ['Does the mistake live in Java, in SQL, or between the parts?', 'A mock never runs a query.'],
      targets: [
        { id: 'mock', label: 'A service test with a mock', detail: 'No database' },
        { id: 'jpa', label: '@DataJpaTest with PostgreSQL', detail: 'Only the database part' },
        { id: 'full', label: '@SpringBootTest with PostgreSQL', detail: 'All parts together' },
      ],
      cards: [
        { id: 'c1', label: 'The service allows 4 loans, not 3', targetId: 'mock', wrongFeedback: 'This rule is in Java. A mock can simply say "3 open loans".' },
        { id: 'c2', label: 'The query forgets to leave out returned books', targetId: 'jpa', wrongFeedback: 'The mistake is in the query, so the query must run. More than the database part is not needed.' },
        { id: 'c3', label: 'A migration has a typing mistake in its SQL', targetId: 'jpa', wrongFeedback: 'Flyway runs the files when the database part starts. That is enough to notice it.' },
        { id: 'c4', label: 'The query uses SQL that PostgreSQL does not know', targetId: 'jpa', wrongFeedback: 'Only PostgreSQL itself can tell. A mock never reads the SQL.' },
        { id: 'c5', label: 'A service calls the wrong method of the repository', targetId: 'mock', wrongFeedback: 'With `verify` on a mock, you see which method was called.' },
        { id: 'c6', label: 'Each part works alone, but the address does not lead to the query', targetId: 'full', wrongFeedback: 'The mistake is between the parts. So all of them must take part.' },
      ],
    },
    {
      kind: 'java',
      id: 'late-or-not',
      title: 'Warm-Up: Late or Not?',
      brief: 'Write the rule of the query in plain Java first. Then you know the cases that your tests need. A book that is not back yet has `null` as its day of return.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1: `if (returnedOn != null) return false;`.',
        'Job 2 is one line with `isBefore`: `return dueOn.isBefore(today);`.',
        'For job 3, the day is `today.minusDays(1)`. Put it in the place of `today` in the line above, as the first value.',
      ],
      starter: [
        {
          name: 'Rule.java',
          source: `import java.time.LocalDate;

class Rule {

    static boolean isLate(LocalDate dueOn, LocalDate returnedOn, LocalDate today) {
        // 1. A book that is back is never late.

        // 2. It is late when the day it was due is before today.
        return false;
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `import java.time.LocalDate;

public class Main {
    public static void main(String[] args) {
        LocalDate today = LocalDate.of(2027, 3, 10);
        System.out.println("Due today: " + Rule.isLate(today, null, today));

        // 3. Ask the same for a book that was due yesterday, and print a line like this:
        //    Due yesterday: true
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'Rule.java',
          source: `import java.time.LocalDate;

class Rule {

    static boolean isLate(LocalDate dueOn, LocalDate returnedOn, LocalDate today) {
        // 1. A book that is back is never late.
        if (returnedOn != null) return false;

        // 2. It is late when the day it was due is before today.
        return dueOn.isBefore(today);
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `import java.time.LocalDate;

public class Main {
    public static void main(String[] args) {
        LocalDate today = LocalDate.of(2027, 3, 10);
        System.out.println("Due today: " + Rule.isLate(today, null, today));

        // 3. Ask the same for a book that was due yesterday, and print a line like this:
        //    Due yesterday: true
        System.out.println("Due yesterday: " + Rule.isLate(today.minusDays(1), null, today));
    }
}
`,
        },
      ],
      tests: [
        { id: 't1', description: 'A book that was due yesterday is late', assert: `{ var today = java.time.LocalDate.of(2027, 5, 1); return ${found('Rule.isLate(today.minusDays(1), null, today)', 'late', 'not late')}; }` },
        { id: 't2', description: 'A book that is due today is not late', assert: `{ var today = java.time.LocalDate.of(2027, 5, 1); return ${found('!Rule.isLate(today, null, today)', 'not late', 'late')}; }` },
        { id: 't3', description: 'A book that was late, but is back, is not late any more', assert: `{ var today = java.time.LocalDate.of(2027, 5, 1); return ${found('!Rule.isLate(today.minusDays(9), today.minusDays(2), today)', 'not late', 'late')}; }` },
        { id: 't4', description: 'The program prints the line for yesterday', assert: printsLine('Due yesterday', 'Due yesterday: true') },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'project',
      id: 'late-books',
      title: 'Late Books',
      brief: 'The library has a query for late loans. Test it with a real PostgreSQL. Then this app breaks the query, and your tests must notice it.',
      difficulty: 4,
      xp: 160,
      folder: 'spring-testing-database',
      hints: [
        'Copy the three annotations from the lesson. All of them stand above the class. `TestDatabase` is already in src/test/java.',
        '`@DataJpaTest` is in `org.springframework.boot.data.jpa.test.autoconfigure`, and `@AutoConfigureTestDatabase` in `org.springframework.boot.jdbc.test.autoconfigure`.',
        'For a returned book: make a loan that is late, call `giveBack`, and save it. Then ask for late loans.',
        'To test the order, save the younger loan first. Otherwise the test passes by luck.',
        'In the test of the whole app, use days around `LocalDate.now()`, because the controller does that too.',
      ],
      steps: [
        'Read `LoanRepository` and `TestDatabase`. Do not change them. You do not need `LocalDatabase` for the tests.',
        'In src/test/java, make a class `LoanRepositoryTest` with `@DataJpaTest`, `@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)` and `@Import(TestDatabase.class)`.',
        'Write two tests: a loan that was due yesterday is found, and a loan that is due today is not found.',
        'Write a test for a book that was late, but is back. `findOverdue` must leave it out.',
        'Write a test for the order: with two late loans, the one that is late for longer comes first.',
        'Make a second class `OverdueLoansTest` with `@SpringBootTest`, `@AutoConfigureMockMvc` and `@Import(TestDatabase.class)`. Empty the table before each test. Test that `GET /loans/overdue` shows a late loan.',
        'Run all tests in your editor. You need at least 5, and all must be green. Then check your project here.',
      ],
      starter: [
        pom('library', ['jpa', 'flyway']),
        application('library'),
        settings(),
        {
          name: 'src/main/resources/db/migration/V1__loans.sql',
          source: `create table loans (
    id bigint generated always as identity primary key,
    book_title text not null,
    member_name text not null,
    borrowed_on date not null,
    due_on date not null,
    returned_on date,
    check (returned_on >= borrowed_on)
);
`,
        },
        java(main, 'Loan', `import jakarta.persistence.Entity;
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
    private String bookTitle;
    private String memberName;
    private LocalDate borrowedOn;
    private LocalDate dueOn;
    private LocalDate returnedOn;      // null: the book is not back yet

    protected Loan() {
    }

    public Loan(String bookTitle, String memberName, LocalDate borrowedOn, LocalDate dueOn) {
        this.bookTitle = bookTitle;
        this.memberName = memberName;
        this.borrowedOn = borrowedOn;
        this.dueOn = dueOn;
    }

    public void giveBack(LocalDate day) {
        this.returnedOn = day;
    }

    public Long getId() { return id; }
    public String getBookTitle() { return bookTitle; }
    public String getMemberName() { return memberName; }
    public LocalDate getBorrowedOn() { return borrowedOn; }
    public LocalDate getDueOn() { return dueOn; }
    public LocalDate getReturnedOn() { return returnedOn; }
}
`),
        overdueRepository('l.returnedOn is null and l.dueOn < :today'),
        java(main, 'LoanController', `import java.time.LocalDate;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class LoanController {

    public record LateLoan(String bookTitle, String memberName, LocalDate dueOn) {}

    private final LoanRepository loans;

    public LoanController(LoanRepository loans) {
        this.loans = loans;
    }

    @GetMapping("/loans/overdue")
    public List<LateLoan> overdue() {
        return loans.findOverdue(LocalDate.now()).stream()
            .map(l -> new LateLoan(l.getBookTitle(), l.getMemberName(), l.getDueOn()))
            .toList();
    }
}
`),
        java(test, 'TestDatabase', `import io.zonky.test.db.postgres.embedded.EmbeddedPostgres;
import java.io.IOException;
import javax.sql.DataSource;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;

/** A new, empty PostgreSQL for your tests. Add @Import(TestDatabase.class) to a test class to use it. */
@TestConfiguration
public class TestDatabase {

    @Bean(destroyMethod = "close")
    EmbeddedPostgres postgres() throws IOException {
        return EmbeddedPostgres.start();
    }

    @Bean
    DataSource dataSource(EmbeddedPostgres postgres) {
        return postgres.getPostgresDatabase();
    }
}
`),
        localDatabase('library'),
      ],
      checks: [checkDatabase('library'), quickTestDatabase, java(test, 'OverdueCheck', `import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ContextConfiguration;

@SpringBootTest
@ContextConfiguration(initializers = CheckDatabase.class)
class OverdueCheck {

    @Autowired
    LoanRepository loans;

    @Test
    void theQueryIsStillRight() {
        LocalDate today = LocalDate.of(2027, 3, 10);
        loans.deleteAll();
        loans.save(new Loan("late", "Ada", today.minusDays(30), today.minusDays(1)));
        loans.save(new Loan("very late", "Ada", today.minusDays(40), today.minusDays(9)));
        loans.save(new Loan("due today", "Ada", today.minusDays(21), today));
        Loan back = new Loan("back", "Ada", today.minusDays(40), today.minusDays(9));
        back.giveBack(today.minusDays(2));
        loans.save(back);
        assertThat(loans.findOverdue(today)).extracting(Loan::getBookTitle).as("The late loans (did you change the query?)").containsExactly("very late", "late");
    }

    static void find(String annotation) throws IOException {
        try (var files = Files.walk(Path.of("src/test/java"))) {
            for (Path file : files.filter(f -> f.toString().endsWith(".java") && !f.endsWith("OverdueCheck.java")).toList()) {
                String code = Files.readString(file).replaceAll("(?s)/\\\\*.*?\\\\*/", "").replaceAll("//[^\\n]*", "");
                if (code.contains(annotation)) return;
            }
        }
        throw new AssertionError("No class in src/test/java has the annotation " + annotation + " yet.");
    }

    @Test
    void testsTheRepository() throws IOException {
        find("@DataJpaTest");
    }

    @Test
    void testsTheWholeApp() throws IOException {
        find("@SpringBootTest");
    }
}
`)],
      tests: [
        { id: 'theQueryIsStillRight', description: 'The query of the library is still right' },
        { id: 'testsTheRepository', description: 'One of your test classes uses `@DataJpaTest`' },
        { id: 'testsTheWholeApp', description: 'One of your test classes uses `@SpringBootTest`' },
      ],
      ownTests: { atLeast: 5 },
      bug: { description: 'books that are back again are still in the list of late loans', files: [overdueRepository('l.dueOn < :today')] },
      solution: [
        java(test, 'LoanRepositoryTest', `import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDate;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.context.annotation.Import;

@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@Import(TestDatabase.class)
class LoanRepositoryTest {

    @Autowired
    LoanRepository loans;

    final LocalDate today = LocalDate.of(2027, 3, 10);

    Loan loan(String title, LocalDate dueOn) {
        return new Loan(title, "Ada", LocalDate.of(2027, 1, 5), dueOn);
    }

    @Test
    void findsALateLoan() {
        loans.save(loan("Emma", today.minusDays(1)));

        assertThat(loans.findOverdue(today)).extracting(Loan::getBookTitle).containsExactly("Emma");
    }

    @Test
    void aLoanThatIsDueTodayIsNotLate() {
        loans.save(loan("Emma", today));

        assertThat(loans.findOverdue(today)).isEmpty();
    }

    @Test
    void aBookThatIsBackIsNotLate() {
        Loan back = loan("Emma", today.minusDays(5));
        back.giveBack(today.minusDays(1));
        loans.save(back);

        assertThat(loans.findOverdue(today)).isEmpty();
    }

    @Test
    void theOldestComesFirst() {
        loans.save(loan("Emma", today.minusDays(1)));
        loans.save(loan("Dracula", today.minusDays(8)));

        assertThat(loans.findOverdue(today)).extracting(Loan::getBookTitle).containsExactly("Dracula", "Emma");
    }
}
`),
        java(test, 'OverdueLoansTest', `import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDate;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

@SpringBootTest
@AutoConfigureMockMvc
@Import(TestDatabase.class)
class OverdueLoansTest {

    @Autowired
    MockMvcTester app;

    @Autowired
    LoanRepository loans;

    @BeforeEach
    void emptyTable() {
        loans.deleteAll();
    }

    @Test
    void showsLateLoans() {
        LocalDate today = LocalDate.now();
        loans.save(new Loan("Emma", "Ada", today.minusDays(30), today.minusDays(9)));

        assertThat(app.get().uri("/loans/overdue")).hasStatusOk()
            .bodyJson().extractingPath("$[0].bookTitle").isEqualTo("Emma");
    }
}
`),
      ],
      solutionAfterAttempts: 4,
    },
    {
      kind: 'quiz',
      id: 'quiz',
      title: 'Can You Trust This Test?',
      brief: 'Decide what a test with a database really proves, and what it misses.',
      difficulty: 3,
      xp: 90,
      hints: ['Ask whether the query really ran, and in which database.', 'Ask whether the value came from the table or from the memory.'],
      passThreshold: 0.75,
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario', prompt: 'A service test uses a mock for the repository, and it is green. Then the app fails with "column due_date does not exist". Why did the test not notice it?',
          options: [
            { id: 'a', text: 'The mock never sent the query to a database' },
            { id: 'b', text: 'The test needs more cases', feedback: 'A hundred more cases with the same mock would not notice it either.' },
            { id: 'c', text: 'Mocks only work with H2', feedback: 'A mock works without any database. That is the point here.' },
          ],
          correct: ['a'], explanation: 'A mock gives back what it was taught. Only a test with a database reads the SQL.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading', prompt: 'This test is inside a `@DataJpaTest` class. The table refuses a return before the loan. Why is the test green all the same?', codeLanguage: 'java',
          code: `@Test
void canBeGivenBack() {
    Loan loan = loans.save(new Loan("Emma", "Ada", march10, march31));
    loan.giveBack(march1);
}`,
          options: [
            { id: 'a', text: 'PostgreSQL does not check dates', feedback: 'It does, when the table has a rule for it.' },
            { id: 'b', text: '`save` stores the loan twice', feedback: 'It is stored once. Look at what happens after it.' },
            { id: 'c', text: 'The change was never sent to the table, because nothing flushed it' },
          ],
          correct: ['c'], explanation: 'The change only waits in memory, and then the test is undone. A `flush` would send it, and the table would refuse.',
        },
        {
          id: 'q3', type: 'fill', style: 'fill-gap', prompt: 'Spring should use your own database in this test, and not put another one in its place. Which word is missing?', codeLanguage: 'java',
          code: `@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.____)
@Import(TestDatabase.class)
class LoanRepositoryTest {
}`,
          accept: ['NONE'], explanation: '`Replace.NONE` turns the replacing off. Then the database from `TestDatabase` is used.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario', prompt: 'You test a query for late loans. You save one late loan, and the query finds it. What is still missing?',
          options: [
            { id: 'a', text: 'Nothing. The query works', feedback: 'A query without any condition would pass this test too.' },
            { id: 'b', text: 'Loans that must not be found: returned, or due today' },
            { id: 'c', text: 'The same test with 1000 late loans', feedback: 'That shows nothing new. They are all of the same kind.' },
          ],
          correct: ['b'], explanation: 'A query can find too little or too much. Test both sides.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept', prompt: 'What does `@DataJpaTest` do with the rows that a test has saved?',
          options: [
            { id: 'a', text: 'It undoes the changes after each test' },
            { id: 'b', text: 'It keeps them for the next test', feedback: 'Then the tests would depend on their order.' },
            { id: 'c', text: 'It never sends them to a database', feedback: 'It does send them, so that queries can find them.' },
          ],
          correct: ['a'], explanation: 'Each test runs in a transaction that is undone at the end. So the next one finds a clean table.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario', prompt: 'A test expects that the first saved book has the id 1. It passes alone, but fails together with others. What do you change?',
          options: [
            { id: 'a', text: 'Run this test first, always', feedback: 'Tests should not depend on an order. The next change breaks it again.' },
            { id: 'b', text: 'Delete the other tests', feedback: 'They did nothing wrong.' },
            { id: 'c', text: 'Ask the saved book for its id with `getId()`' },
          ],
          correct: ['c'], explanation: 'PostgreSQL does not use a number twice, even when the row is gone. So never expect a certain id.',
        },
      ],
    },
  ],
  masteryRequires: ['late-books', 'quiz'],
};

export const springSafeLessons: Record<string, Lesson> = {
  'spring.login': login,
  'spring.roles': roles,
  'spring.jwt': jwt,
  'spring.testing': testing,
  'spring.testing-database': testingDatabase,
};
