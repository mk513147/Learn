import type { Lesson } from '../types';
import { codeHas } from './java-kit';
import { application, mainDir, pom, testDir } from './spring-kit';

/**
 * Lessons for: spring.create-project, spring.beans, spring.controllers, spring.json, spring.layers.
 *
 * Written for complete beginners (docs/product/content-style-guide.md, "Spring Boot lessons").
 * npm run check:spring builds and tests every project here with a real JDK and Maven.
 */

/* ================================================================== */
/* spring.create-project                                                */
/* ================================================================== */

const createProject: Lesson = {
  estimatedMinutes: 55,
  objectives: [
    { id: 'o1', text: 'Say what Spring Boot does for you, and what stays your job.' },
    { id: 'o2', text: 'Make a new project on start.spring.io and open it in your editor.' },
    { id: 'o3', text: 'Start the app, stop it, and find out whether it is running.' },
    { id: 'o4', text: 'Write a method that answers a request from the browser.' },
    { id: 'o5', text: 'Let this app check a project on your own computer.' },
  ],
  newTerms: [
    { term: 'backend', plain: 'The part of an app that runs on a server. Visitors do not see it, but it answers their requests.' },
    { term: 'starter', plain: 'One dependency that brings a whole group of libraries that fit together, such as everything for the web.' },
    { term: 'controller', plain: 'A class whose methods answer requests.', concept: 'layers' },
    { term: 'Tomcat', plain: 'The web server inside your app. It listens for requests and hands them to your code.' },
    { term: 'localhost', plain: 'The name a computer uses for itself. An address with localhost never leaves your computer.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Renting a kitchen that is ready to cook',
      intro: 'You want to open a small restaurant. You could build a kitchen from bricks. Or you rent one where the ovens, the water and the bell at the counter already work.',
      pairs: [
        { icon: '🍳', everyday: 'The rented kitchen, with everything connected', idea: '[[Spring Boot]]: the parts that every web app needs, ready to use' },
        { icon: '📦', everyday: 'The packs you order: "pizza kitchen", "bakery"', idea: 'A [[starter]]: one line in pom.xml that brings a group of libraries' },
        { icon: '🔔', everyday: 'The bell and the counter where orders come in', idea: '[[Tomcat]]: it listens for requests' },
        { icon: '📖', everyday: 'Your own recipes', idea: 'Your classes. Nobody else can write these for you' },
      ],
      limits: 'In a rented kitchen you cannot move the walls. In Spring Boot you can change nearly every part. At first, you should not need to.',
    },
    {
      kind: 'text',
      heading: 'Why not write it all yourself?',
      body: 'Your Java programs so far started, did their work and stopped. A [[backend]] is different. It starts, and then it waits. For every request, it must read the text of the request, find the right code, and send an answer back.\n\nEvery backend needs these same steps. So Java teams do not write them again. They use **Spring Boot**.\n\nThe deal is simple:\n\n- Spring Boot listens, reads requests, sends answers and connects your classes;\n- you write the classes that make your app special.',
    },
    {
      kind: 'steps',
      heading: 'Make a project on start.spring.io',
      steps: [
        { title: 'Open start.spring.io in your browser', detail: 'This is the official page. It makes a Maven project for you and packs it into a zip file.' },
        { title: 'Choose Maven, Java and the version', detail: 'Pick Maven under Project, and Java under Language. For Spring Boot, keep the version that is already chosen. Leave Jar under Packaging. Pick Java 25, and Properties if you are asked for a configuration format.' },
        { title: 'Fill in the names', detail: 'Group: `com.example`. Artifact: `library`. The page fills in the other names. The package name must be `com.example.library`.' },
        { title: 'Add the web part', detail: 'Press "Add dependencies" and choose **Spring Web**.' },
        { title: 'Generate and unpack', detail: 'Press Generate. Unpack the zip file, for example in Documents. On Windows: right-click it, then Extract All.' },
        { title: 'Open the folder in your editor', detail: 'Open the folder that has pom.xml directly in it. The editor now downloads the libraries. The first time, this takes a few minutes.' },
      ],
    },
    {
      kind: 'code',
      heading: 'What you get',
      language: 'text',
      code: `library/
  pom.xml                                       the plan
  mvnw  mvnw.cmd  .mvn/                         the Maven wrapper
  src/main/java/com/example/library/
    LibraryApplication.java                     starts the app
  src/main/resources/
    application.properties                      settings
  src/test/java/com/example/library/
    LibraryApplicationTests.java                one test: does it start?`,
      caption: 'You know this shape from the Maven lesson. Only the contents are new.',
    },
    {
      kind: 'code',
      heading: 'The lines that make it a web app',
      language: 'text',
      code: `<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-webmvc</artifactId>
</dependency>`,
      caption: 'You find this in pom.xml, because you chose Spring Web. It is a [[starter]]: one dependency that brings a whole group of libraries, and [[Tomcat]] is one of them. Webmvc is just the name of Spring\'s web part. Nobody had to write a version, because the plan takes versions that fit together.',
    },
    {
      kind: 'code',
      heading: 'The class that starts everything',
      language: 'java',
      code: `@SpringBootApplication
public class LibraryApplication {

    public static void main(String[] args) {
        SpringApplication.run(LibraryApplication.class, args);
    }
}`,
      caption: 'It is an ordinary main method. The one line in it hands control to Spring Boot.',
    },
    {
      kind: 'text',
      heading: 'Reading it piece by piece',
      body: '- `@SpringBootApplication` is an annotation, a note that a tool reads. This one says: here begins a Spring Boot app.\n- `SpringApplication.run(...)` starts Spring Boot.\n- `LibraryApplication.class` tells it which class carries the note. Spring Boot begins its search there.\n- `args` passes on what somebody typed after the command. Usually that is nothing.\n\nThe page start.spring.io wrote this class for you. You will rarely change it.',
    },
    {
      kind: 'pipeline',
      heading: 'What happens when you press Run',
      intro: 'It takes a few seconds until the app is ready. Follow what Spring Boot does in that time.',
      stages: [
        { name: 'main runs', detail: 'Java calls your main method, as in every program. It calls SpringApplication.run.', view: 'SpringApplication.run(LibraryApplication.class, args)' },
        { name: 'Look for classes', detail: 'Spring Boot looks through the package of this class, and all packages inside it. It looks for classes with its annotations.', view: 'com.example.library\n  LibraryApplication  @SpringBootApplication\n  HelloController     @RestController' },
        { name: 'Look at the libraries', detail: 'It sees which libraries are there. The web part is there, so this must be a web app.', view: 'spring-boot-starter-webmvc  →  web server needed' },
        { name: 'Start the web server', detail: 'Tomcat starts inside your program and listens on port 8080.', view: 'Tomcat started on port 8080 (http)' },
        { name: 'Wait for requests', detail: 'The app is ready. The program does not end. It waits until you stop it.', view: 'Started LibraryApplication in 2.1 seconds' },
      ],
    },
    {
      kind: 'text',
      heading: 'Is it running?',
      body: 'Click the green arrow next to the main method, as with every Java program. Then look at the last lines in your editor. When you read `Started LibraryApplication`, it is running.\n\nNow open `http://localhost:8080` in your browser. [[localhost]] is your own computer, and 8080 is the port where the app listens.\n\nYou see an error page with the number 404. That is good news! A page came back, so the app is there. It only says: "I have no code for this address." Let us change that.',
    },
    {
      kind: 'code',
      heading: 'Three things the browser can show you',
      language: 'text',
      code: `"This site can't be reached"     nobody answered: the app is not running
a page with 404                  the app answered: I do not know this address
your own text                    the app found your method`,
      caption: 'Remember the first two. When something does not work later, they tell you where to look.',
    },
    {
      kind: 'steps',
      heading: 'Make a class for your answers',
      steps: [
        { title: 'Find the right place', detail: 'In src/main/java, find the package `com.example.library`. `LibraryApplication` is in it.' },
        { title: 'Make a new class there', detail: 'In IntelliJ IDEA: right-click the package, then New, then Java Class. In VS Code: right-click the folder, then New File, and end the name with .java.' },
        { title: 'Call it HelloController', detail: 'A class whose methods answer requests is called a [[controller]]. So its name usually ends with Controller.' },
        { title: 'Keep the first line', detail: 'The file begins with `package com.example.library;`. If your editor did not write it, type it yourself.' },
      ],
    },
    {
      kind: 'code',
      heading: 'Your first answer',
      language: 'java',
      code: `@RestController
public class HelloController {

    @GetMapping("/hello")
    public String hello() {
        return "Welcome to the library!";
    }
}`,
      caption: 'Two annotations do the work. `@RestController` says: methods in here answer requests. `@GetMapping("/hello")` says: this method answers GET requests for /hello.',
    },
    {
      kind: 'text',
      heading: 'The red lines, and the address',
      body: 'Your editor may underline the two annotations in red. It does not know yet where they come from. Two imports below the package line solve that:\n\n- `import org.springframework.web.bind.annotation.GetMapping;`\n- `import org.springframework.web.bind.annotation.RestController;`\n\nYou do not have to type them. Click the red word. Then press Alt+Enter in IntelliJ IDEA, or Ctrl+. in VS Code, and choose the import. On a Mac, it is Option+Enter or Cmd+.\n\nThe text in the brackets is the part of the address after `localhost:8080`. So this method answers `http://localhost:8080/hello`. For a second address, write a second method below the first one, with its own `@GetMapping`.',
    },
    {
      kind: 'sequence',
      heading: 'One request, step by step',
      intro: 'You type http://localhost:8080/hello into the browser. Watch who does what.',
      lanes: [
        { id: 'browser', label: 'Browser', icon: '🌐', sub: 'on your computer' },
        { id: 'tomcat', label: 'Tomcat', icon: '🔔', sub: 'inside your app' },
        { id: 'spring', label: 'Spring', icon: '🍃', sub: 'inside your app' },
        { id: 'you', label: 'HelloController', icon: '📖', sub: 'your class' },
      ],
      steps: [
        { from: 'browser', to: 'tomcat', label: 'GET /hello', note: 'The browser sends an ordinary HTTP request to port 8080.' },
        { from: 'tomcat', to: 'spring', label: 'GET /hello', note: 'Tomcat reads the text of the request and hands it to Spring.' },
        { from: 'spring', label: 'who answers this?', note: 'Spring looks in its list of addresses. The method hello has the note `@GetMapping("/hello")`, so it fits.' },
        { from: 'spring', to: 'you', label: 'hello()', note: 'Spring calls your method. You never call it yourself.' },
        { from: 'you', to: 'spring', label: 'the text', note: 'Your method gives back "Welcome to the library!".' },
        { from: 'spring', to: 'browser', label: '200 OK', note: 'Spring puts your text into an answer with the status code 200. The browser shows it.', tone: 'good' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Keep your classes below the application class',
      body: 'Spring Boot only looks in the package of the application class, and in packages inside it.\n\nA class in `com.example.library` or `com.example.library.books` is found. A class in `com.example.shop` is not. There is no error message. You just get 404.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Changed something? Start it again',
      body: 'The running app does not see your changes. Stop it with the red square in your editor, then run it again.\n\nIf you forget to stop the old one, the new one says that port 8080 is already in use. Then two apps want the same port. Stop the old one first.',
    },
    {
      kind: 'text',
      heading: 'How this app checks your project',
      body: 'From now on you do the real work in your own editor. When you are done, come back here and press **Check my project**.\n\nThe app copies your folder to a temporary place and adds a few tests to the copy. Then Maven builds it and runs those tests. Your own files are never changed.\n\nThe first check downloads Maven and some libraries, so it can take a few minutes. Later checks are much faster.',
    },
    {
      kind: 'summary',
      points: [
        'Spring Boot does what every backend needs. You write what makes yours special.',
        'start.spring.io makes a Maven project with the parts you choose.',
        'The application class starts the app. The app then waits for requests on port 8080.',
        'A method with `@GetMapping("/hello")` in a class with `@RestController` answers GET /hello.',
        'Your classes must be in the package of the application class, or in a package inside it.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Opening the wrong folder in the editor.', why: 'After unpacking, there is often a folder library inside another folder library. If you open the outer one, the editor finds no pom.xml and treats your files as plain text.', fix: 'Open the folder that has pom.xml directly in it.' },
    { mistake: 'Forgetting `@RestController` on the class.', why: 'Spring only looks at classes with its annotations. Without one, it never sees your methods, and every address gives 404.', fix: 'Put `@RestController` on the line above the class.' },
    { mistake: 'Looking at the old answer after a change.', why: 'The app that is running was built before your change.', fix: 'Stop the app and run it again. Then reload the page in the browser.' },
  ],
  realWorld: [
    'Many banks, shops and airlines run their backends on Spring Boot. "Java and Spring Boot" is one of the most common lines in job adverts for backend work.',
    'Teams start new projects on start.spring.io too, not only beginners.',
    'A 404 in a new project often means that a class is in the wrong package. Now you know where to look.',
  ],
  activities: [
    {
      kind: 'order',
      id: 'startup-order',
      title: 'From Run to Ready',
      brief: 'Put the steps of a starting Spring Boot app in the right order.',
      difficulty: 1,
      xp: 50,
      hints: ['Everything begins with an ordinary Java method.', 'The app can only answer when the web server listens.'],
      items: [
        { id: 'main', label: 'Java calls the main method' },
        { id: 'run', label: 'main calls SpringApplication.run' },
        { id: 'scan', label: 'Spring Boot looks for classes with its annotations' },
        { id: 'server', label: 'Tomcat starts and listens on port 8080' },
        { id: 'request', label: 'The browser asks for /hello' },
        { id: 'answer', label: 'Your method gives back the text' },
      ],
      orderingRules: [
        { before: 'main', after: 'run', reason: 'The call to SpringApplication.run is inside main.' },
        { before: 'run', after: 'scan', reason: 'Spring Boot only starts to work when run is called.' },
        { before: 'scan', after: 'server', reason: 'Spring Boot first finds your classes. Then it opens the door for requests.' },
        { before: 'server', after: 'request', reason: 'Without a server that listens, the browser gets no answer at all.' },
        { before: 'request', after: 'answer', reason: 'Your method runs only when a request comes in.' },
      ],
    },
    {
      kind: 'java',
      id: 'tiny-backend',
      title: 'Warm-Up: A Very Small Backend',
      brief: 'Before you use the real thing, be Spring for a moment. This model gets an address as text and gives back the answer. There is no web in it yet.',
      difficulty: 1,
      xp: 50,
      hints: [
        'For job 1, write the text between the quotes: `return "Welcome to the museum!";`.',
        'Job 2 looks like the `if` above it, only with another address and another text.',
        'If no `if` fits, Java reaches the last line of the method. So job 3 is `return "404";`.',
      ],
      starter: [
        {
          name: 'Museum.java',
          source: `class Museum {

    /** Gives back the answer for an address, such as "/hello". */
    String answer(String address) {
        if (address.equals("/hello")) {
            // 1. Give back this text: Welcome to the museum!
            return "";
        }

        // 2. For the address "/price", give back: A ticket costs 8 euros

        // 3. Nobody knows this address. Give back: 404
        return "";
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        // Three requests come in. You do not need to change anything here.
        Museum museum = new Museum();
        System.out.println("/hello   " + museum.answer("/hello"));
        System.out.println("/price   " + museum.answer("/price"));
        System.out.println("/garden  " + museum.answer("/garden"));
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'Museum.java',
          source: `class Museum {

    /** Gives back the answer for an address, such as "/hello". */
    String answer(String address) {
        if (address.equals("/hello")) {
            return "Welcome to the museum!";
        }
        if (address.equals("/price")) {
            return "A ticket costs 8 euros";
        }
        return "404";
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        // Three requests come in. You do not need to change anything here.
        Museum museum = new Museum();
        System.out.println("/hello   " + museum.answer("/hello"));
        System.out.println("/price   " + museum.answer("/price"));
        System.out.println("/garden  " + museum.answer("/garden"));
    }
}
`,
        },
      ],
      tests: [
        { id: 't1', description: 'The address /hello gives the welcome text', assert: 'Check.same("Welcome to the museum!", new Museum().answer("/hello"))' },
        { id: 't2', description: 'The address /price gives the price', assert: 'Check.same("A ticket costs 8 euros", new Museum().answer("/price"))' },
        { id: 't3', description: 'An address that nobody knows gives 404', assert: 'Check.same("404", new Museum().answer("/garden"))' },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'project',
      id: 'hello-library',
      title: 'Your Library Says Hello',
      brief: 'Make a Spring Boot project of your own, let it answer two addresses, and have it checked.',
      difficulty: 2,
      xp: 120,
      folder: 'spring-library',
      hints: [
        'Make the new class next to LibraryApplication.java, in the same package. In IntelliJ: right-click the package, New, Java Class.',
        'Above the class you need `@RestController`. Above each method you need `@GetMapping` with the address in brackets.',
        'Your editor can add the imports. They come from `org.springframework.web.bind.annotation`.',
        'The second method looks like the first one. Its address is `/hours`.',
      ],
      steps: [
        'Make the project on start.spring.io, as shown in the lesson. Group `com.example`, artifact `library`, package name `com.example.library`, with **Spring Web**.',
        'Unpack it, and open the folder with pom.xml in your editor. Wait until the downloads are done.',
        'Run `LibraryApplication`. Open `http://localhost:8080` in your browser. You should see a 404 page.',
        'Next to LibraryApplication, make a class `HelloController` that answers `GET /hello` with the text `Welcome to the library!`',
        'Add a second method. It answers `GET /hours` with the text `Open from 9 to 17`',
        'Start the app again and try both addresses in your browser.',
        'Come back here, choose the folder of your project and check it.',
      ],
      checks: [{
        name: `${testDir('library')}/HelloCheck.java`,
        source: `package com.example.library;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

@SpringBootTest
@AutoConfigureMockMvc
class HelloCheck {

    @Autowired
    MockMvcTester app;

    /** Sends a GET request and gives back the text of the answer. */
    private String ask(String address) throws Exception {
        var answer = app.get().uri(address).exchange().getResponse();
        assertThat(answer.getStatus()).withFailMessage("GET %s gives the status code %s, but it should be 200. Is there a method with @GetMapping(\\"%s\\"), in a class with @RestController?", address, answer.getStatus(), address).isEqualTo(200);
        return answer.getContentAsString();
    }

    @Test
    void starts() {
    }

    @Test
    void saysHello() throws Exception {
        assertThat(ask("/hello")).as("The answer to GET /hello").isEqualTo("Welcome to the library!");
    }

    @Test
    void tellsTheHours() throws Exception {
        assertThat(ask("/hours")).as("The answer to GET /hours").isEqualTo("Open from 9 to 17");
    }

    @Test
    void onlyKnownAddresses() {
        assertThat(app.get().uri("/goodbye").exchange().getResponse().getStatus()).as("The status code for GET /goodbye, an address that you did not write").isEqualTo(404);
    }
}
`,
      }],
      tests: [
        { id: 'starts', description: 'The app starts' },
        { id: 'saysHello', description: '`GET /hello` answers "Welcome to the library!"' },
        { id: 'tellsTheHours', description: '`GET /hours` answers "Open from 9 to 17"' },
        { id: 'onlyKnownAddresses', description: 'An address without a method still answers 404' },
      ],
      solution: [
        pom('library'),
        application('library'),
        {
          name: `${mainDir('library')}/HelloController.java`,
          source: `package com.example.library;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HelloController {

    @GetMapping("/hello")
    public String hello() {
        return "Welcome to the library!";
    }

    @GetMapping("/hours")
    public String hours() {
        return "Open from 9 to 17";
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
      title: 'First Steps with Spring Boot',
      brief: 'Say what Spring Boot does, and find out why an address gives 404.',
      difficulty: 2,
      xp: 80,
      hints: ['Spring Boot looks in one package and everything inside it.', 'A running app does not change when you change a file.'],
      passThreshold: 0.75,
      questions: [
        {
          id: 'q1', type: 'choice', style: 'concept', prompt: 'You start a new Spring Boot app and open `http://localhost:8080`. You see a page with 404. What does it tell you?',
          options: [
            { id: 'a', text: 'The app is not running', feedback: 'Then the browser would say that it cannot connect. Here, something did answer.' },
            { id: 'b', text: 'The app is running, but no method answers this address' },
            { id: 'c', text: 'Java is not installed', feedback: 'Without Java the app could not run, and nothing would answer.' },
          ],
          correct: ['b'], explanation: '404 is an answer. So the app is there, but it has no code for this address.',
        },
        {
          id: 'q2', type: 'fill', style: 'fill-gap', prompt: 'This class should answer requests. Which word is missing?', codeLanguage: 'java',
          code: `@____
public class PriceController {

    @GetMapping("/price")
    public String price() { return "3 euros"; }
}`,
          accept: ['RestController'], explanation: '`@RestController` tells Spring that the methods of this class answer requests.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario', prompt: 'The application class is in `com.example.cinema`. In which package will Spring Boot NOT find your class?',
          options: [
            { id: 'a', text: 'com.example.cinema', feedback: 'It looks in the package of the application class itself.' },
            { id: 'b', text: 'com.example.cinema.tickets', feedback: 'Packages inside it are searched too.' },
            { id: 'c', text: 'com.example.tickets' },
          ],
          correct: ['c'], explanation: 'It is next to com.example.cinema, not inside it. So the class is never found.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario', prompt: 'You change the text in `hello()` and reload the page. The old text is still there. What is the most likely reason?',
          options: [
            { id: 'a', text: 'The app was not started again' },
            { id: 'b', text: 'A method can only be changed once', feedback: 'You can change it as often as you like.' },
            { id: 'c', text: 'The address is wrong', feedback: 'Then you would see 404, not the old text.' },
          ],
          correct: ['a'], explanation: 'The running program was built before your change. Stop it and run it again.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept', prompt: 'Who calls the method `hello()` when a request for `/hello` comes in?',
          options: [
            { id: 'a', text: 'The main method calls it', feedback: 'main only starts Spring Boot. It knows nothing about hello.' },
            { id: 'b', text: 'Spring calls it' },
            { id: 'c', text: 'The browser calls it directly', feedback: 'The browser only sends text over the network. It cannot call Java methods.' },
          ],
          correct: ['b'], explanation: 'Spring finds the method by its annotation and calls it for you.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept', prompt: 'What does the line for `spring-boot-starter-webmvc` in pom.xml do?',
          options: [
            { id: 'a', text: 'It brings a group of libraries for web apps that fit together' },
            { id: 'b', text: 'It starts the app', feedback: 'The main method starts the app. A starter only brings libraries.' },
            { id: 'c', text: 'It writes your controllers', feedback: 'Your controllers are your own work.' },
          ],
          correct: ['a'], explanation: 'A starter is one dependency that stands for many. You do not have to find versions that work together.',
        },
      ],
    },
  ],
  masteryRequires: ['hello-library', 'quiz'],
};

/* ================================================================== */
/* spring.beans                                                         */
/* ================================================================== */

const beans: Lesson = {
  estimatedMinutes: 65,
  objectives: [
    { id: 'o1', text: 'Say which other objects a class needs, and hand them over through its constructor.' },
    { id: 'o2', text: 'Let Spring make your objects with `@Component` and `@Service`.' },
    { id: 'o3', text: 'Explain why a bean must not keep the data of one visitor in a field.' },
    { id: 'o4', text: 'Use `@Bean` for a class that you did not write.' },
    { id: 'o5', text: 'Read the message about a missing bean, and find the reason.' },
  ],
  newTerms: [
    { term: 'dependency', plain: 'Here: an object that another object needs for its work. In Maven, the same word means a library that your project needs.' },
    { term: 'bean', plain: 'An object that Spring makes, keeps and hands to the classes that ask for it.' },
    { term: 'dependency injection', plain: 'A class does not make the objects it needs. It gets them from outside, usually through its constructor.', concept: 'dependency-injection' },
    { term: 'application context', plain: 'The place where Spring keeps all its beans while the app runs.' },
    { term: 'singleton', plain: 'One single object that everybody shares.' },
    { term: 'controller', plain: 'A class whose methods answer requests.', concept: 'layers' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'The stage manager and the lamp',
      intro: 'An actor needs a lamp in the second scene. She does not build one behind the curtain. She says what she needs, and the stage manager puts it in her hands.',
      pairs: [
        { icon: '🎭', everyday: 'An actor who cannot play without a lamp', idea: 'A class that needs another object: its [[dependency]]' },
        { icon: '📜', everyday: 'The list "I need: one lamp"', idea: 'The parameters of the constructor' },
        { icon: '🎬', everyday: 'The stage manager, who gets everything ready before the show', idea: 'Spring, which makes the objects when the app starts' },
        { icon: '💡', everyday: 'The one lamp that is used in every scene', idea: 'A [[bean]]: one object, shared by all classes that ask for it' },
      ],
      limits: 'On a stage, one actor holds the lamp at a time. In a web app, many requests use the same bean at the same moment. That needs some care, as you will see below.',
    },
    {
      kind: 'text',
      heading: 'Objects need other objects',
      body: 'Few classes work alone. A librarian needs a shelf. The page with the opening hours needs a clock.\n\nThere are two ways to get such an object. The class can make it with `new`. Or somebody else makes it and hands it over.\n\nThe first way looks easier, but it has a price:\n\n- every librarian would get a shelf of their own;\n- the librarian must know how to make a shelf, also when that gets complicated;\n- a test cannot give the librarian a small shelf with two books.\n\nSo in good Java code, a class **asks** for what it needs. It asks in its constructor.',
    },
    {
      kind: 'trace',
      heading: 'First by hand, without Spring',
      intro: 'This is plain Java. We make the shelf, and then we hand it to the librarian.',
      language: 'java',
      code: `Shelf shelf = new Shelf();
Librarian librarian = new Librarian(shelf);
System.out.println(librarian.answer("Dune"));
System.out.println(librarian.answer("Ulysses"));

class Shelf {
    private final List<String> titles = List.of("Emma", "Dune");

    boolean has(String title) {
        return titles.contains(title);
    }
}

class Librarian {
    private final Shelf shelf;

    Librarian(Shelf shelf) {
        this.shelf = shelf;
    }

    String answer(String title) {
        return title + " is here: " + shelf.has(title);
    }
}`,
      steps: [
        { line: 1, say: 'First we make the shelf. It needs nobody else.', vars: { shelf: 'Shelf (Emma, Dune)' } },
        { line: 2, say: 'Now we make the librarian. The constructor asks for a shelf, so we hand ours over.', vars: { shelf: 'Shelf (Emma, Dune)' } },
        { line: 18, say: 'The librarian keeps the shelf in a field. It is the same shelf, not a copy.', vars: { shelf: 'Shelf (Emma, Dune)', 'this.shelf': 'the same Shelf' } },
        { line: 3, say: 'We ask for Dune. The librarian asks the shelf, and the shelf has it.', vars: { shelf: 'Shelf (Emma, Dune)', librarian: 'Librarian with that shelf' }, out: 'Dune is here: true' },
        { line: 4, say: 'The shelf has no Ulysses, so the answer is false.', vars: { shelf: 'Shelf (Emma, Dune)', librarian: 'Librarian with that shelf' }, out: 'Ulysses is here: false' },
      ],
    },
    {
      kind: 'text',
      heading: 'Now let Spring do it',
      body: 'You have just done [[dependency injection]]. That is a big name for a small idea: the objects come from outside.\n\nIn a real app there are hundreds of objects. Somebody must make them all, in the right order. That is the job of Spring.\n\nAn object that Spring makes and keeps is called a [[bean]]. All beans live in the [[application context]]. You only say two things:\n\n- which classes Spring should make objects of;\n- which objects each class needs.',
    },
    {
      kind: 'code',
      heading: 'One class offers, the other one asks',
      language: 'java',
      code: `// File: Shelf.java
@Component
public class Shelf {

    private final List<String> titles = List.of("Emma", "Dune");

    public boolean has(String title) {
        return titles.contains(title);
    }

    public int size() {
        return titles.size();
    }
}
// File: ShelfController.java
@RestController
public class ShelfController {

    private final Shelf shelf;

    public ShelfController(Shelf shelf) {   // Spring hands the shelf over here
        this.shelf = shelf;
    }

    @GetMapping("/size")
    public String size() {
        return "There are " + shelf.size() + " books on the shelf";
    }
}`,
      caption: '`@Component` says: Spring, please make one object of this class. The constructor of the controller says: I need a shelf. Nobody writes `new`.',
    },
    {
      kind: 'pipeline',
      heading: 'What Spring does when the app starts',
      intro: 'You know the first step from the last lesson. Now look at what happens to the classes it finds.',
      stages: [
        { name: 'Find the classes', detail: 'Spring looks through your package. It writes down every class with an annotation such as @Component or @RestController.', view: 'Shelf             @Component\nShelfController   @RestController' },
        { name: 'Read the constructors', detail: 'The parameters say what each class needs.', view: 'Shelf()               needs nothing\nShelfController(Shelf)  needs a Shelf' },
        { name: 'Make the shelf', detail: 'The shelf needs nothing, so Spring can make it at once. It goes into the application context.', view: 'application context:\n  shelf' },
        { name: 'Make the controller', detail: 'Now there is a shelf to hand over. Spring calls the constructor for you.', view: 'new ShelfController(shelf)' },
        { name: 'Ready', detail: 'Everything is made and connected before the first request comes in. If something is missing, the app stops here and says so.', view: 'application context:\n  shelf\n  shelfController' },
      ],
    },
    {
      kind: 'code',
      heading: 'A class that needs two things',
      language: 'java',
      code: `// File: Door.java
@Component
public class Door {

    public String state() {
        return "The door is open";
    }
}
// File: DeskController.java
@RestController
public class DeskController {

    private final Shelf shelf;
    private final Door door;

    public DeskController(Shelf shelf, Door door) {
        this.shelf = shelf;
        this.door = door;
    }

    @GetMapping("/desk")
    public String desk() {
        return door.state() + ", and there are " + shelf.size() + " books";
    }
}`,
      caption: 'Two things are needed, so the one constructor has two parameters, and there are two fields. Spring looks at the types, Shelf and Door, and hands over the bean that fits each one.',
    },
    {
      kind: 'text',
      heading: 'Three small rules',
      body: '**One constructor is enough.** When a class has one constructor, Spring uses it. In older code you see `@Autowired` above it, or above a field. You do not need it for one constructor.\n\n**Keep the object in a `private final` field.** Then it is always there, and nobody can swap it later.\n\n**`@Service` is a `@Component` with a clearer name.** Spring treats both the same way. Use `@Service` for a class that does the thinking of your app, such as "may this member borrow a book?". Use `@Component` for other helpers. `@RestController` makes a bean as well.',
    },
    {
      kind: 'text',
      heading: 'One object for everybody',
      body: 'Spring makes **one** object of each class. Every class that asks for a shelf gets the same shelf. Such a shared object is called a [[singleton]].\n\nThat saves memory and time. But a web app answers many requests at the same moment. All of them go through the same object, and so through the same fields.',
    },
    {
      kind: 'sequence',
      heading: 'Two visitors, one field',
      intro: 'A bean called Greeter keeps the name of the visitor in a field. Ana and Ben send a request at nearly the same moment.',
      lanes: [
        { id: 'ana', label: 'Ana', icon: '👩', sub: 'request 1' },
        { id: 'bean', label: 'Greeter', icon: '💡', sub: 'one object, one field' },
        { id: 'ben', label: 'Ben', icon: '👨', sub: 'request 2' },
      ],
      steps: [
        { from: 'ana', to: 'bean', label: 'I am Ana', note: 'The bean puts "Ana" into its field called name.' },
        { from: 'ben', to: 'bean', label: 'I am Ben', note: 'Before Ana has her answer, Ben arrives. The bean puts "Ben" into the same field.' },
        { from: 'bean', label: 'name = Ben', note: 'There is only one field, so "Ana" is gone.', tone: 'bad' },
        { from: 'bean', to: 'ana', label: 'Hello Ben', note: 'Ana gets the greeting for Ben. With a bank balance instead of a name, this would be a disaster.', tone: 'bad' },
        { from: 'bean', to: 'ben', label: 'Hello Ben', note: 'Ben sees nothing strange. And when you try it alone, everything works. That is why this mistake is hard to find.' },
      ],
    },
    {
      kind: 'code',
      heading: 'Wrong and right',
      language: 'java',
      code: `// File: SharedGreeter.java
@Component
public class SharedGreeter {
    private String name;                 // wrong: all requests share it

    public String greet(String visitor) {
        name = visitor;
        return "Hello " + name;
    }
}
// File: Greeter.java
@Component
public class Greeter {

    public String greet(String visitor) {   // right: every call has its own
        return "Hello " + visitor;
    }
}`,
      caption: 'Parameters and variables inside a method belong to one call. Fields belong to everybody.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'What may be in a field of a bean?',
      body: 'Other beans, and values that never change after the start. Both are fine, and both can be `final`.\n\nThe name, the basket or the search words of one visitor do not belong there. Hand them from method to method as parameters.',
    },
    {
      kind: 'text',
      heading: 'Not every object is a bean',
      body: 'A bean is one shared object that **does work** for the whole app, such as counting fees or writing letters.\n\nA book is different. A library has thousands of them, and each one holds its own data. The same is true for the search results of one visitor. They belong to one request, and nobody else should see them.\n\nFor such objects nothing changes. Your code makes them with `new` whenever it needs one.',
    },
    {
      kind: 'text',
      heading: 'A class that you did not write',
      body: 'You can write `@Component` above your own classes. But what about a class from Java or from a library? You cannot change its file.\n\nTake `java.time.Clock`. It is a part of Java and tells the time. A class that asks for a `Clock` can get the real one in the app, and a stopped one in a test. Then you can test at noon what happens at midnight.\n\nFor such classes you write a method that makes the object. The annotation `@Bean` goes above the method. The method lives in a class with `@Configuration`.',
    },
    {
      kind: 'code',
      heading: 'A method that makes a bean',
      language: 'java',
      code: `// File: TimeSettings.java
import org.springframework.context.annotation.Configuration;

@Configuration
public class TimeSettings {

    @Bean
    public Clock clock() {
        return Clock.systemDefaultZone();   // the clock of this computer
    }
}
// File: ClosingBell.java
@Component
public class ClosingBell {

    private final Clock clock;

    public ClosingBell(Clock clock) {
        this.clock = clock;
    }

    public boolean isEvening() {
        return LocalTime.now(clock).getHour() >= 17;
    }
}`,
      caption: 'Spring calls `clock()` once when the app starts, and keeps the result. `LocalTime.now(clock)` asks that clock for the time of day. Both come from the package `java.time`.',
    },
    {
      kind: 'code',
      heading: 'When Spring cannot find a bean',
      language: 'text',
      code: `***************************
APPLICATION FAILED TO START
***************************

Description:

Parameter 0 of constructor in com.example.library.ShelfController
required a bean of type 'com.example.library.Shelf' that could not be found.

Action:

Consider defining a bean of type 'com.example.library.Shelf' in your configuration.`,
      caption: 'Read it slowly. It names the class that asks (ShelfController) and the class that is missing (Shelf). Parameter 0 is the first one, because Java counts from 0.',
    },
    {
      kind: 'steps',
      heading: 'Find the reason',
      steps: [
        { title: 'Is there an annotation?', detail: 'Look at the class that is missing. Your own class needs `@Component` or `@Service`. This is the reason most of the time.' },
        { title: 'Is it in the right package?', detail: 'It must be in the package of the application class, or in a package inside it.' },
        { title: 'Is it from Java or a library?', detail: 'Then write a `@Bean` method in a class with `@Configuration`.' },
        { title: 'Does it say "but 2 were found"?', detail: 'Then there are too many. Spring does not guess. Take the annotation off the one that you do not want.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'The same problem in other words',
      body: 'Further up in the output, and in tests, you may read `No qualifying bean of type`. It means the same: nobody offers an object of this type. The steps above help here too.',
    },
    {
      kind: 'summary',
      points: [
        'A class asks for the objects it needs in its constructor. It does not make them with `new`.',
        '`@Component` or `@Service` above your own class turns it into a bean.',
        'For a class that you did not write, use a `@Bean` method in a class with `@Configuration`.',
        'Spring makes one object of each and shares it. So never keep the data of one request in a field.',
        'A missing bean stops the app at the start. The message names who asks and what is missing.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Writing `new Shelf()` inside a controller, although Shelf is a bean.', why: 'Then there are two shelves: the one of Spring and yours. Changes in one do not show up in the other. Spring also hands nothing to an object that you made yourself.', fix: 'Ask for the shelf in the constructor.' },
    { mistake: 'Putting `@Autowired` above a field.', why: 'It works, but the class now hides what it needs. The field cannot be `final`, and a test cannot simply hand something over.', fix: 'Use a constructor. For one constructor, you need no annotation.' },
    { mistake: 'Making everything a bean, also a single book.', why: 'A bean is one shared object for the whole app. A library has thousands of books, and they come and go.', fix: 'Beans are for objects that do work. Make objects that hold data with `new`, as before.' },
  ],
  realWorld: [
    'Spring began in 2003 with exactly this idea. The web part and all the other parts were built around beans.',
    'Teams hand a stopped clock to their code in tests. So a test for New Year\'s Eve also works in June.',
    'A bean with a visitor\'s data in a field is a well-known cause of serious mistakes, where people see the data of somebody else.',
  ],
  activities: [
    {
      kind: 'java',
      id: 'bakery-by-hand',
      title: 'The Bakery, Connected by Hand',
      brief: 'A bakery has two tills. Both must use the same price list. Connect the objects yourself, in plain Java. Then you know what Spring does for you.',
      difficulty: 2,
      xp: 100,
      hints: [
        'In Till, the field needs no `= new PriceList()`. Write only `private final PriceList prices;`.',
        'In the constructor, `this.prices = prices;` puts the price list you were given into the field.',
        'In Main, hand the variable `prices` to the second till too. There is only one `new PriceList()` in the whole program.',
      ],
      starter: [
        {
          name: 'Till.java',
          source: `class Till {
    private final String name;
    // 1. This till makes a price list of its own.
    //    Remove "= new PriceList()", so that it can keep the one it is given.
    private final PriceList prices = new PriceList();

    Till(String name, PriceList prices) {
        this.name = name;
        // 2. Put the price list that was handed over into the field.
    }

    String sell(String product) {
        return name + " sells " + product + " for " + prices.of(product) + " cents";
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        PriceList prices = new PriceList();
        Till front = new Till("Front till", prices);
        // 3. Make a second till with the name "Garden till".
        //    Hand it the same price list.

        prices.change("bread", 300);
        System.out.println(front.sell("bread"));
        // 4. Let the garden till sell bread too, and print the result.
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'Till.java',
          source: `class Till {
    private final String name;
    private final PriceList prices;

    Till(String name, PriceList prices) {
        this.name = name;
        this.prices = prices;
    }

    String sell(String product) {
        return name + " sells " + product + " for " + prices.of(product) + " cents";
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        PriceList prices = new PriceList();
        Till front = new Till("Front till", prices);
        Till garden = new Till("Garden till", prices);

        prices.change("bread", 300);
        System.out.println(front.sell("bread"));
        System.out.println(garden.sell("bread"));
    }
}
`,
        },
      ],
      support: [
        {
          name: 'PriceList.java',
          source: `import java.util.HashMap;
import java.util.Map;

class PriceList {
    private final Map<String, Integer> cents = new HashMap<>(Map.of("bread", 250, "cake", 400));

    void change(String product, int newPrice) {
        cents.put(product, newPrice);
    }

    int of(String product) {
        return cents.getOrDefault(product, 0);
    }
}
`,
        },
      ],
      tests: [
        { id: 't1', description: 'A till uses the price list that it was given', assert: '{ PriceList p = new PriceList(); Till t = new Till("Test till", p); p.change("bread", 310); return Check.same("Test till sells bread for 310 cents", t.sell("bread")); }' },
        { id: 't2', description: 'Two tills with one price list both see a new price', assert: '{ PriceList p = new PriceList(); Till a = new Till("A", p); Till b = new Till("B", p); p.change("cake", 450); return Check.same("A sells cake for 450 cents, B sells cake for 450 cents", a.sell("cake") + ", " + b.sell("cake")); }' },
        { id: 't3', description: 'Two tills with different price lists do not mix them up', assert: '{ PriceList p = new PriceList(); PriceList q = new PriceList(); Till a = new Till("A", p); Till b = new Till("B", q); p.change("cake", 1); return Check.same("A sells cake for 1 cents, B sells cake for 400 cents", a.sell("cake") + ", " + b.sell("cake")); }' },
        { id: 't4', description: 'The program prints one line for each till, both with 300 cents', assert: 'Check.same("Front till sells bread for 300 cents\\nGarden till sells bread for 300 cents", Check.run("Main"))' },
      ],
      solutionAfterAttempts: 4,
    },
    {
      kind: 'match',
      id: 'who-makes-it',
      title: 'Who Makes This Object?',
      brief: 'Decide for each class how its objects should be made.',
      difficulty: 2,
      xp: 60,
      hints: ['Does the object do work for the whole app, or does it hold the data of one thing?', 'You can only write an annotation above a class if you can change its file.'],
      targets: [
        { id: 'component', label: '@Component or @Service', detail: 'Above your own class' },
        { id: 'bean', label: '@Bean', detail: 'Above a method in a class with @Configuration' },
        { id: 'new', label: 'new', detail: 'No bean. Your code makes it when it is needed' },
      ],
      cards: [
        { id: 'c1', label: 'Your class that counts late fees, used in three places', targetId: 'component', wrongFeedback: 'It is your own class, and it does work for the whole app. One shared object is enough.' },
        { id: 'c2', label: 'Clock from the package java.time', targetId: 'bean', wrongFeedback: 'You cannot write above a class of Java. But you can write a method that makes one.' },
        { id: 'c3', label: 'One book with a title and an author', targetId: 'new', wrongFeedback: 'There are many books, and each has its own data. A bean is one object for the whole app.' },
        { id: 'c4', label: 'Your class that writes the letters to members', targetId: 'component', wrongFeedback: 'You wrote this class, and it does work. So an annotation above it is enough.' },
        { id: 'c5', label: 'A list with the search results of one visitor', targetId: 'new', wrongFeedback: 'This belongs to one request only. Shared by all, it would show up for other visitors.' },
        { id: 'c6', label: 'A class from a library that makes PDF files', targetId: 'bean', wrongFeedback: 'The file of this class is not yours, so you cannot add an annotation to it.' },
      ],
    },
    {
      kind: 'project',
      id: 'hand-it-over',
      title: 'Hand Over the Catalogue',
      brief: 'The info page of a library makes its own objects. Let Spring make them, and add a page that says whether the library is open.',
      difficulty: 2,
      xp: 130,
      folder: 'spring-beans',
      hints: [
        'The annotation `@Component` comes from `org.springframework.stereotype`. Your editor can add the import.',
        'The constructor is `public InfoController(Catalogue catalogue)`. The field becomes `private final Catalogue catalogue;`, without `new`.',
        'For the second object, add a second parameter to the same constructor, and a second field.',
        'If the app says that a bean of type `java.time.Clock` could not be found, you are on the right way. Now write `TimeSettings`.',
        'In TimeSettings: `@Bean public Clock clock() { return Clock.systemDefaultZone(); }`. Above the class goes `@Configuration`.',
      ],
      steps: [
        'Open the project in your editor. Run `LibraryApplication` and open `http://localhost:8080/count` in your browser.',
        'In `Catalogue.java`, add the annotation that makes it a bean.',
        'In `InfoController.java`, remove `new Catalogue()`. Ask for the catalogue in a constructor instead. Run the app and open `/count` again.',
        'In `OpeningHours.java`, add the annotation that makes it a bean.',
        'Run the app. It does not start any more. Read the message and find out which bean is missing.',
        'Make a class `TimeSettings` with `@Configuration`. Give it a `@Bean` method that makes a `Clock`. Now the app starts again.',
        'Let `InfoController` ask for `OpeningHours` too. Answer `GET /open` with the text `We are open` or `We are closed`. The method `isOpen()` tells you which one.',
        'Try `/open` in your browser. Then come back here and check the project.',
      ],
      starter: [
        pom('library'),
        application('library'),
        {
          name: `${mainDir('library')}/Catalogue.java`,
          source: `package com.example.library;

import java.util.List;

// Step 2: Spring should make the one object of this class. Add the annotation.
public class Catalogue {

    private final List<String> titles = List.of("Emma", "Dune", "Dracula");

    public int count() {
        return titles.size();
    }
}
`,
        },
        {
          name: `${mainDir('library')}/OpeningHours.java`,
          source: `package com.example.library;

import java.time.Clock;
import java.time.LocalTime;

// Step 4: Spring should make this object too. Add the annotation.
public class OpeningHours {

    private final Clock clock;

    public OpeningHours(Clock clock) {
        this.clock = clock;
    }

    /** The library is open from 9 to 17. */
    public boolean isOpen() {
        int hour = LocalTime.now(clock).getHour();
        return hour >= 9 && hour < 17;
    }
}
`,
        },
        {
          name: `${mainDir('library')}/InfoController.java`,
          source: `package com.example.library;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class InfoController {

    // Step 3: this class makes a catalogue of its own. Ask for it in a constructor instead.
    private final Catalogue catalogue = new Catalogue();

    @GetMapping("/count")
    public String count() {
        return "We have " + catalogue.count() + " books";
    }

    // Step 7: ask for OpeningHours too, and answer GET /open.
}
`,
        },
      ],
      checks: [{
        name: `${testDir('library')}/BeansCheck.java`,
        source: `package com.example.library;

import static org.assertj.core.api.Assertions.assertThat;

import java.lang.reflect.Field;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.ApplicationContext;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

@SpringBootTest
@AutoConfigureMockMvc
class BeansCheck {

    /** A clock that the checks can set to any time. */
    static class CheckClock extends Clock {
        Instant now = Instant.parse("2026-03-14T10:00:00Z");

        @Override
        public ZoneId getZone() {
            return ZoneOffset.UTC;
        }

        @Override
        public Clock withZone(ZoneId zone) {
            return this;
        }

        @Override
        public Instant instant() {
            return now;
        }
    }

    @TestConfiguration
    static class CheckTime {
        @Bean
        @Primary
        CheckClock clockOfTheChecks() {
            return new CheckClock();
        }
    }

    @Autowired
    MockMvcTester app;

    @Autowired
    ApplicationContext context;

    @Autowired
    CheckClock time;

    /** Sends a request and compares the status code. */
    private MvcTestResult send(MockMvcTester.MockMvcRequestBuilder request, int status, String what) {
        MvcTestResult result = request.exchange();
        assertThat(result.getResponse().getStatus()).as("The status code for " + what).isEqualTo(status);
        return result;
    }

    private String text(MvcTestResult result) throws Exception {
        return result.getResponse().getContentAsString();
    }

    private int beansOf(Class<?> type) {
        return context.getBeansOfType(type).size();
    }

    @Test
    void counts() throws Exception {
        assertThat(text(send(app.get().uri("/count"), 200, "GET /count"))).as("The answer to GET /count").isEqualTo("We have 3 books");
    }

    @Test
    void catalogueIsABean() {
        assertThat(beansOf(Catalogue.class)).withFailMessage("Spring has %s beans of the class Catalogue, but there should be 1. Is there an annotation above the class?", beansOf(Catalogue.class)).isEqualTo(1);
    }

    @Test
    void controllerAsks() throws IllegalAccessException {
        catalogueIsABean();
        List<Object> held = new ArrayList<>();
        for (Field field : InfoController.class.getDeclaredFields()) {
            field.setAccessible(true);
            if (field.get(context.getBean(InfoController.class)) instanceof Catalogue catalogue) held.add(catalogue);
        }
        assertThat(held).withFailMessage("InfoController has no field with a Catalogue in it.").isNotEmpty();
        assertThat(held.getFirst() == context.getBean(Catalogue.class)).withFailMessage("InfoController uses another Catalogue than the one Spring made. Ask for it in the constructor, and remove \\"new Catalogue()\\".").isTrue();
    }

    @Test
    void hoursAreABean() {
        assertThat(beansOf(OpeningHours.class)).withFailMessage("Spring has %s beans of the class OpeningHours, but there should be 1. Is there an annotation above the class?", beansOf(OpeningHours.class)).isEqualTo(1);
    }

    @Test
    void clockIsABean() {
        long clocks = context.getBeansOfType(Clock.class).values().stream().filter(c -> !(c instanceof CheckClock)).count();
        assertThat(clocks).withFailMessage("Your project has %s beans of the type Clock, but there should be 1. Write a @Bean method in a class with @Configuration.", clocks).isEqualTo(1);
    }

    @Test
    void openInTheMorning() throws Exception {
        time.now = Instant.parse("2026-03-14T10:00:00Z");
        assertThat(text(send(app.get().uri("/open"), 200, "GET /open"))).as("The answer to GET /open at 10 in the morning").isEqualTo("We are open");
    }

    @Test
    void closedInTheEvening() throws Exception {
        time.now = Instant.parse("2026-03-14T20:00:00Z");
        assertThat(text(send(app.get().uri("/open"), 200, "GET /open"))).as("The answer to GET /open at 8 in the evening").isEqualTo("We are closed");
    }
}
`,
      }],
      tests: [
        { id: 'counts', description: '`GET /count` still answers "We have 3 books"' },
        { id: 'catalogueIsABean', description: 'Spring makes the one `Catalogue`' },
        { id: 'controllerAsks', description: '`InfoController` uses the catalogue that Spring made' },
        { id: 'hoursAreABean', description: 'Spring makes the one `OpeningHours`' },
        { id: 'clockIsABean', description: 'Your project offers a bean of the type `Clock`' },
        { id: 'openInTheMorning', description: 'At 10 in the morning, `GET /open` answers "We are open"' },
        { id: 'closedInTheEvening', description: 'At 8 in the evening, `GET /open` answers "We are closed"' },
      ],
      solution: [
        {
          name: `${mainDir('library')}/Catalogue.java`,
          source: `package com.example.library;

import java.util.List;
import org.springframework.stereotype.Component;

@Component
public class Catalogue {

    private final List<String> titles = List.of("Emma", "Dune", "Dracula");

    public int count() {
        return titles.size();
    }
}
`,
        },
        {
          name: `${mainDir('library')}/OpeningHours.java`,
          source: `package com.example.library;

import java.time.Clock;
import java.time.LocalTime;
import org.springframework.stereotype.Component;

@Component
public class OpeningHours {

    private final Clock clock;

    public OpeningHours(Clock clock) {
        this.clock = clock;
    }

    /** The library is open from 9 to 17. */
    public boolean isOpen() {
        int hour = LocalTime.now(clock).getHour();
        return hour >= 9 && hour < 17;
    }
}
`,
        },
        {
          name: `${mainDir('library')}/TimeSettings.java`,
          source: `package com.example.library;

import java.time.Clock;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class TimeSettings {

    @Bean
    public Clock clock() {
        return Clock.systemDefaultZone();
    }
}
`,
        },
        {
          name: `${mainDir('library')}/InfoController.java`,
          source: `package com.example.library;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class InfoController {

    private final Catalogue catalogue;
    private final OpeningHours hours;

    public InfoController(Catalogue catalogue, OpeningHours hours) {
        this.catalogue = catalogue;
        this.hours = hours;
    }

    @GetMapping("/count")
    public String count() {
        return "We have " + catalogue.count() + " books";
    }

    @GetMapping("/open")
    public String open() {
        return hours.isOpen() ? "We are open" : "We are closed";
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
      title: 'Beans and Who Needs Them',
      brief: 'Follow the objects through a Spring app, and find out why one is missing.',
      difficulty: 2,
      xp: 90,
      hints: ['Spring calls the constructor for you.', 'One bean is shared by all requests.'],
      passThreshold: 0.75,
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading', prompt: 'Who calls this constructor?', codeLanguage: 'java',
          code: `@RestController
public class NewsController {
    private final NewsBoard board;

    public NewsController(NewsBoard board) {
        this.board = board;
    }
}`,
          options: [
            { id: 'a', text: 'The browser, with every request', feedback: 'The browser only sends requests. It knows nothing about your classes.' },
            { id: 'b', text: 'NewsBoard, when it is ready', feedback: 'NewsBoard does not know that this controller exists.' },
            { id: 'c', text: 'Spring, once, when the app starts' },
            { id: 'd', text: 'Nobody, because `@Autowired` is missing', feedback: 'With one constructor, Spring needs no extra annotation.' },
          ],
          correct: ['c'], explanation: 'Spring finds the class, sees that it needs a NewsBoard, and calls the constructor with that bean.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario', prompt: 'The app stops with: "Parameter 0 of constructor in com.example.library.LoanController required a bean of type \'com.example.library.LateFees\' that could not be found." Where do you look first?',
          options: [
            { id: 'a', text: 'At the class LateFees: does it have `@Component` or `@Service`?' },
            { id: 'b', text: 'At LoanController: it needs `@Component` too', feedback: 'Spring found LoanController. It is the one that asks.' },
            { id: 'c', text: 'At pom.xml: a library is missing', feedback: 'LateFees is a class of your own, in your own package.' },
          ],
          correct: ['a'], explanation: 'LoanController asks for LateFees, but nobody offers one. Most of the time, the annotation is missing.',
        },
        {
          id: 'q3', type: 'fill', style: 'fill-gap', prompt: 'This method should offer a clock to the whole app. Which word is missing?', codeLanguage: 'java',
          code: `@Configuration
public class TimeSettings {

    @____
    public Clock clock() {
        return Clock.systemDefaultZone();
    }
}`,
          accept: ['Bean'], explanation: '`@Bean` above a method says: call this once, and keep the result as a bean.',
        },
        {
          id: 'q4', type: 'choice', style: 'code-reading', prompt: 'Two people search at the same moment. What can go wrong here?', codeLanguage: 'java',
          code: `@Service
public class Search {
    private String words;

    public String find(String input) {
        words = input;
        return "Results for " + words;
    }
}`,
          options: [
            { id: 'a', text: 'Nothing. Each request gets a new Search object', feedback: 'Spring makes one Search and shares it.' },
            { id: 'b', text: 'One of them may see the results for the words of the other' },
            { id: 'c', text: 'The app does not start, because the field has no first value', feedback: 'A field without a value holds null. That does not stop the app.' },
          ],
          correct: ['b'], explanation: 'Both requests use the same object, so they share the field `words`. Use the parameter `input` instead.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept', prompt: 'Three classes ask for a `Shelf` in their constructors. `Shelf` has `@Component`. How many Shelf objects does Spring make?',
          options: [
            { id: 'a', text: 'Three, one for each class', feedback: 'That would happen if each class wrote `new Shelf()`.' },
            { id: 'b', text: 'One for each request', feedback: 'Beans are made when the app starts, not when a request comes in.' },
            { id: 'c', text: 'One, and all three share it' },
          ],
          correct: ['c'], explanation: 'A bean is a single shared object, unless you ask for something else.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept', prompt: 'Why is it good that `OpeningHours` asks for a `Clock`?',
          options: [
            { id: 'a', text: 'A test can hand it a clock that shows any time you like' },
            { id: 'b', text: 'Java cannot tell the time without a bean', feedback: 'It can. `LocalTime.now()` works anywhere. But then a test depends on the time of day.' },
            { id: 'c', text: 'The app then runs faster', feedback: 'Speed is not the reason. The point is that you can hand over another clock.' },
          ],
          correct: ['a'], explanation: 'What comes from outside can be swapped. In the app it is the real clock, in a test a stopped one.',
        },
      ],
    },
  ],
  masteryRequires: ['hand-it-over', 'quiz'],
};

/* ================================================================== */
/* spring.controllers                                                   */
/* ================================================================== */

const controllers: Lesson = {
  estimatedMinutes: 80,
  objectives: [
    { id: 'o1', text: 'Plan clear addresses for the things in your app.' },
    { id: 'o2', text: 'Read values from the address with `@PathVariable` and `@RequestParam`.' },
    { id: 'o3', text: 'Answer GET, POST, PUT and DELETE requests.' },
    { id: 'o4', text: 'Choose the status code that tells the truth: 200, 201, 204, 400 or 404.' },
    { id: 'o5', text: 'Send any request to your app from a terminal.' },
  ],
  newTerms: [
    { term: 'API', plain: 'The set of requests that an app answers, and how to ask them. It is made for other programs, not for people.', concept: 'api' },
    { term: 'REST', plain: 'A common style for web APIs. Each thing has its own address, and the HTTP method says what to do with it.', concept: 'rest' },
    { term: 'path variable', plain: 'A part of the address that changes, such as the 7 in /books/7.' },
    { term: 'request parameter', plain: 'A name and a value after the question mark of an address, such as from=1900 in /books?from=1900.' },
    { term: 'header', plain: 'A line with a name and a value at the top of a request or an answer, such as Location: /books/4.', concept: 'headers' },
    { term: 'controller', plain: 'A class whose methods answer requests.', concept: 'layers' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'The counters in a town hall',
      intro: 'You enter a big town hall. Signs lead you to the right department. There you go to the right window, show your number, and get a stamped answer.',
      pairs: [
        { icon: '🏢', everyday: 'The sign over a department: "Passports"', idea: '`@RequestMapping("/books")` above a class: all addresses here start with /books' },
        { icon: '🚪', everyday: 'The windows: "Apply", "Collect", "Hand back"', idea: 'One method for each kind of request: GET, POST, PUT, DELETE' },
        { icon: '🔢', everyday: 'The number of your passport', idea: 'A [[path variable]]: it says exactly which thing you mean' },
        { icon: '📋', everyday: 'Extra wishes: "only this year, please"', idea: 'A [[request parameter]]: it says how you want the answer' },
        { icon: '✅', everyday: 'The stamp on your form: done, unknown, not filled in', idea: 'The status code' },
      ],
      limits: 'At a counter you can explain what you mean. A program cannot. It only has the address, the method and the status code, so these must be clear.',
    },
    {
      kind: 'text',
      heading: 'An address for every thing',
      body: 'Your app will be used by other programs: a web page, a phone app, another server. The requests it answers are its [[API]].\n\nMost web APIs follow a style called [[REST]]. The idea fits in two sentences:\n\n- every thing has its own address;\n- the HTTP method says what should happen to it.',
    },
    {
      kind: 'code',
      heading: 'The addresses of our library',
      language: 'text',
      code: `GET     /books        show all books
GET     /books/7      show book 7
POST    /books        add a new book
PUT     /books/7      change book 7
DELETE  /books/7      remove book 7

GET     /books?from=1900      all books, but only from 1900 or later`,
      caption: 'Only two addresses, but five different jobs. Whoever knows this plan for books can guess the plan for members.',
    },
    {
      kind: 'text',
      heading: 'Three rules for good addresses',
      body: '**Use names of things, not actions.** Write `/books`, not `/getBooks` or `/deleteBook`. The action is already in the method.\n\n**Use the plural.** `/books` is the whole shelf, and `/books/7` is one book on it.\n\n**The path says which thing. The part after the question mark says how.** Book 7 is a thing, so it goes into the path. "Only new books" is a wish, so it goes after the `?`.',
    },
    {
      kind: 'code',
      heading: 'A gap in the address',
      language: 'java',
      code: `@RestController
public class ShelfSigns {

    @GetMapping("/shelves/{number}")
    public String sign(@PathVariable int number) {
        return "This is shelf " + number;
    }
}`,
      caption: 'The curly brackets mark a gap: anything may stand there. `@PathVariable` takes the text from the gap with the same name. GET /shelves/4 answers "This is shelf 4", and GET /shelves/12 reaches the same method.',
    },
    {
      kind: 'code',
      heading: 'A value after the question mark',
      language: 'java',
      code: `@RestController
public class GreetingController {

    @GetMapping("/greet")
    public String greet(@RequestParam String name) {
        return "Hello " + name;
    }
}`,
      caption: 'GET /greet?name=Mia answers "Hello Mia". The name in front of the equals sign must be the name of the parameter. Notice that the question mark is not written in @GetMapping.',
    },
    {
      kind: 'code',
      heading: 'Choose the status code yourself',
      language: 'java',
      code: `@RestController
public class PianoController {

    @GetMapping("/pianos/{number}")
    public ResponseEntity<String> piano(@PathVariable int number) {
        if (number > 3) {
            return ResponseEntity.notFound().build();          // 404, no text
        }
        return ResponseEntity.ok("Piano " + number + " is free"); // 200, with a text
    }
}`,
      caption: 'If a method gives back plain text, the code is always 200. A `ResponseEntity` is a whole answer: the status code and, if you like, a text.',
    },
    {
      kind: 'text',
      heading: 'Reading ResponseEntity',
      body: '- `ResponseEntity<String>` says: an answer that can carry a text.\n- `ResponseEntity<Void>` says: an answer that never carries anything.\n- `ok(...)` makes an answer with 200. The brackets hold what you send.\n- `notFound()` chooses 404. Nothing is sent along, so you finish it with `build()`. That means: the answer is complete.\n\nNow you know the three parts. Next, they work together in one class with real books.',
    },
    {
      kind: 'code',
      heading: 'The books in our example',
      language: 'java',
      code: `// File: Book.java
public record Book(int id, String title, int year) {
}
// File: BookShelf.java
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

@Component
public class BookShelf {

    private final Map<Integer, Book> books = new ConcurrentHashMap<>();
    private final AtomicInteger lastId = new AtomicInteger();

    public List<Book> all() {
        return books.values().stream().sorted(Comparator.comparing(Book::id)).toList();
    }

    public Optional<Book> find(int id) {
        return Optional.ofNullable(books.get(id));
    }

    public Book add(String title, int year) {
        Book book = new Book(lastId.incrementAndGet(), title, year);
        books.put(book.id(), book);
        return book;
    }

    /** Gives back false if there is no such book. */
    public boolean remove(int id) {
        return books.remove(id) != null;
    }
}`,
      caption: 'A bean that keeps the books. For now, look only at the names of its methods. `ConcurrentHashMap` and `AtomicInteger` are safe when many requests come at once. The lesson about layers explains them.',
    },
    {
      kind: 'code',
      heading: 'All three in one class',
      language: 'java',
      code: `@RestController
@RequestMapping("/books")
public class BookReader {

    private final BookShelf shelf;

    public BookReader(BookShelf shelf) {
        this.shelf = shelf;
    }

    @GetMapping                          // GET /books  or  /books?from=1900
    public String list(@RequestParam(defaultValue = "0") int from) {
        String text = "";
        for (Book book : shelf.all()) {
            if (book.year() >= from) {
                text = text + book.title() + "\\n";
            }
        }
        return text;
    }

    @GetMapping("/{id}")                 // GET /books/7
    public ResponseEntity<String> one(@PathVariable int id) {
        Optional<Book> book = shelf.find(id);
        if (book.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(book.get().title());
    }
}`,
      caption: 'The answers are plain text for now. The next lesson turns them into JSON.',
    },
    {
      kind: 'text',
      heading: 'What is new in this class',
      body: '- `@RequestMapping("/books")` above the class is the start of every address in it. So `@GetMapping` alone means GET /books, and `@GetMapping("/{id}")` means GET /books/7.\n- `defaultValue = "0"` is used when the request has no `from`. Then every book is new enough.\n- `shelf.find(id)` gives back an Optional. Is it empty? Then there is no such book, and the answer is 404.\n\nSpring turns the text into the type that you ask for. You ask for an `int`, and you get an `int`.',
    },
    {
      kind: 'trace',
      heading: 'How "2" becomes a number',
      intro: 'Spring does something like this with every address. Here it is in plain Java.',
      language: 'java',
      code: `String path = "/books/2";
String[] parts = path.split("/");
int id = Integer.parseInt(parts[2]);
System.out.println("Call one(" + id + ")");

parts = "/books/abc".split("/");
id = Integer.parseInt(parts[2]);`,
      steps: [
        { line: 1, say: 'The address arrives as text.', vars: { path: '"/books/2"' } },
        { line: 2, say: 'Cut it at every slash. The first part is empty, because the text starts with a slash.', vars: { path: '"/books/2"', parts: '["", "books", "2"]' } },
        { line: 3, say: 'The last part goes with the gap `{id}`. Your method wants an `int`, so the text becomes a number.', vars: { path: '"/books/2"', parts: '["", "books", "2"]', id: '2' } },
        { line: 4, say: 'Now your method can be called with a real number.', vars: { path: '"/books/2"', parts: '["", "books", "2"]', id: '2' }, out: 'Call one(2)' },
        { line: 6, say: 'Somebody sends a strange address.', vars: { path: '"/books/2"', parts: '["", "books", "abc"]', id: '2' } },
        { line: 7, say: 'The text abc is not a number. This small program stops. Spring does not stop. It answers 400, and your method is never called.', vars: { path: '"/books/2"', parts: '["", "books", "abc"]', id: '2' }, out: 'Exception in thread "main" java.lang.NumberFormatException: For input string: "abc"' },
      ],
    },
    {
      kind: 'text',
      heading: 'Must it be there?',
      body: 'A `@RequestParam` must be in the request. If it is missing, Spring answers 400 by itself. You have two ways to make it free to leave out:\n\n- **Give it a default.** `@RequestParam(defaultValue = "0") int from` uses 0 when nothing is sent. The default is always written as text.\n- **Ask for an Optional.** `@RequestParam Optional<String> title` is empty when nothing is sent.\n\nIn other projects you may see `@RequestParam(required = false) String title`. Then a missing value arrives as null, and you must think of that yourself.',
    },
    {
      kind: 'code',
      heading: 'Adding and removing',
      language: 'java',
      code: `import java.net.URI;

@RestController
@RequestMapping("/books")
public class BookChanger {

    private final BookShelf shelf;

    public BookChanger(BookShelf shelf) {
        this.shelf = shelf;
    }

    @PostMapping                         // POST /books?title=Emma&year=1815
    public ResponseEntity<Void> add(@RequestParam String title, @RequestParam int year) {
        Book book = shelf.add(title, year);
        URI address = URI.create("/books/" + book.id());
        return ResponseEntity.created(address).build();          // 201
    }

    @DeleteMapping("/{id}")              // DELETE /books/7
    public ResponseEntity<Void> remove(@PathVariable int id) {
        if (shelf.remove(id)) {
            return ResponseEntity.noContent().build();           // 204
        }
        return ResponseEntity.notFound().build();                // 404
    }

    @DeleteMapping                       // DELETE /books
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void clear() {                // always 204
        for (Book book : shelf.all()) {
            shelf.remove(book.id());
        }
    }
}`,
      caption: '`ResponseEntity<Void>` is an answer without a text. If a method always ends the same way, `@ResponseStatus` above it is shorter. `created(address)` needs a `URI`, which is the Java type for an address.',
    },
    {
      kind: 'code',
      heading: 'Changing something with PUT',
      language: 'java',
      code: `import java.util.concurrent.ConcurrentHashMap;

@RestController
@RequestMapping("/members")
public class MemberNames {

    private final Map<Integer, String> names = new ConcurrentHashMap<>(Map.of(1, "Mia", 2, "Ben"));

    @PutMapping("/{id}")                 // PUT /members/1?name=Mina
    public ResponseEntity<Void> rename(@PathVariable int id, @RequestParam String name) {
        if (names.replace(id, name) == null) {
            return ResponseEntity.notFound().build();            // 404
        }
        return ResponseEntity.noContent().build();               // 204
    }
}`,
      caption: 'The path says who, and the value after the question mark says what is new. One method can read both. `replace` changes an entry only if it is there. If not, it gives back null.',
    },
    {
      kind: 'code',
      heading: 'Which status code?',
      language: 'text',
      code: `200 OK            Here is what you asked for.
201 Created       I made something new. The line Location says where it is.
204 No Content    Done. There is nothing to show.
400 Bad Request   Your request is not right. A value is missing or wrong.
404 Not Found     I do not have this thing.
405 Method Not Allowed   I know the address, but not with this method.`,
      caption: 'Spring sends 400 for wrong values and 405 by itself. The others are your decision.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'A GET request must not change anything',
      body: 'It is tempting to write `@GetMapping("/books/7/delete")`, because you can try it in the browser.\n\nBut everybody expects that GET only looks. Browsers may load a link before you click it. Search engines open every link they find. One visit, and your books are gone.\n\nUse POST, PUT or DELETE for changes.',
    },
    {
      kind: 'text',
      heading: 'How do I send a POST request?',
      body: 'The address bar of a browser only sends GET. For everything else you need another tool. There is one on every Windows and Mac computer: **curl**. You type it in a terminal.\n\nYour editor has a terminal that opens in the folder of your project:\n\n- in VS Code: the menu Terminal, then New Terminal;\n- in IntelliJ IDEA: the menu View, then Tool Windows, then Terminal.\n\nThe app must be running while you do this.',
    },
    {
      kind: 'code',
      heading: 'On Windows',
      language: 'shell',
      code: `curl.exe -i "http://localhost:8080/books"
curl.exe -i -X POST "http://localhost:8080/books?title=Emma&year=1815"
curl.exe -i -X DELETE "http://localhost:8080/books/1"`,
      caption: 'Write curl.exe, with the ending. In Windows PowerShell, the short word curl starts a different command.',
    },
    {
      kind: 'code',
      heading: 'On a Mac',
      language: 'shell',
      code: `curl -i "http://localhost:8080/books"
curl -i -X POST "http://localhost:8080/books?title=Emma&year=1815"
curl -i -X DELETE "http://localhost:8080/books/1"`,
      caption: '-X chooses the method. -i also shows the status code and the headers. Always put the address in double quotes: the signs ? and & mean something else in a terminal.',
    },
    {
      kind: 'code',
      heading: 'The answer to the POST request',
      language: 'http',
      code: `HTTP/1.1 201
Location: /books/1
Content-Length: 0`,
      caption: 'The first line has the status code. Below it are the headers. Location tells the sender where the new book lives. Other lines, such as the date, are left out here.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Spaces in an address',
      body: 'An address cannot contain a space. Write `%20` instead: `title=War%20and%20Peace`. Spring turns it back into a space for you.',
    },
    {
      kind: 'sequence',
      heading: 'Add a book, then look at it',
      intro: 'Follow two requests. The second one uses the address from the first answer.',
      lanes: [
        { id: 'curl', label: 'curl', icon: '💻', sub: 'your terminal' },
        { id: 'spring', label: 'Spring', icon: '🍃', sub: 'in your app' },
        { id: 'you', label: 'Controller', icon: '📖', sub: 'your class' },
      ],
      steps: [
        { from: 'curl', to: 'spring', label: 'POST /books?…', note: 'The request asks to add Emma from the year 1815.' },
        { from: 'spring', label: 'POST + /books', note: 'Spring compares the method and the address. Both must fit. So it chooses the method with `@PostMapping`.' },
        { from: 'spring', to: 'you', label: 'add("Emma", 1815)', note: 'The two values are ready to use. The year is a number already.' },
        { from: 'you', to: 'curl', label: '201 /books/4', note: 'The book has the number 4. The header Location carries its address.', tone: 'good' },
        { from: 'curl', to: 'spring', label: 'GET /books/4', note: 'The sender can go straight to the new book.' },
        { from: 'spring', to: 'you', label: 'one(4)', note: 'Now the method with `@GetMapping("/{id}")` fits.' },
        { from: 'you', to: 'curl', label: '200 Emma', note: 'The book is there.', tone: 'good' },
      ],
    },
    {
      kind: 'summary',
      points: [
        'Give every thing its own address, such as `/books/7`. The HTTP method says what to do.',
        '`@PathVariable` reads a gap in the path. `@RequestParam` reads a value after the question mark.',
        'Spring turns text into the type you ask for. If that fails, it answers 400 without calling your method.',
        '`ResponseEntity` lets you choose the status code: 201 for something new, 204 for done, 404 for unknown.',
        'curl in a terminal can send every kind of request.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Answering 200 with the text "Book not found".', why: 'A person understands the text. A program only looks at the code, and 200 tells it that all is well.', fix: 'Answer 404 with `ResponseEntity.notFound().build()`.' },
    { mistake: 'Writing the start of the address twice.', why: 'With `@RequestMapping("/books")` above the class and `@GetMapping("/books/{id}")` below, the address becomes /books/books/7.', fix: 'Below, write only the rest: `@GetMapping("/{id}")`.' },
    { mistake: 'Leaving out the quotes around the address in curl.', why: 'The sign & has a meaning in the terminal. The address is cut there, or you get an error, and the year never arrives.', fix: 'Put the whole address in double quotes.' },
  ],
  realWorld: [
    'The APIs of Stripe, Spotify and many others have addresses like these. When you know the style, you can read their guides quickly.',
    'Wrong status codes cost teams real time. A phone app that gets 200 for a failure shows "Saved!" when nothing was saved.',
    'curl is on nearly every server in the world. Developers use it daily to ask: is it my code, or the other side?',
  ],
  activities: [
    {
      kind: 'match',
      id: 'which-code',
      title: 'Which Status Code?',
      brief: 'Our library has books 1 to 3. Drop each request on the status code that a good API answers.',
      difficulty: 2,
      xp: 60,
      hints: ['Ask first: did it work? Then the code starts with 2.', 'A value of the wrong type is a mistake of the sender. An unknown number is a thing that is not there.'],
      targets: [
        { id: 's200', label: '200', detail: 'OK' },
        { id: 's201', label: '201', detail: 'Created' },
        { id: 's204', label: '204', detail: 'No Content' },
        { id: 's400', label: '400', detail: 'Bad Request' },
        { id: 's404', label: '404', detail: 'Not Found' },
        { id: 's405', label: '405', detail: 'Method Not Allowed' },
      ],
      cards: [
        { id: 'c1', label: 'GET /books/2 shows the book', targetId: 's200', wrongFeedback: 'The book is there and is sent back. That is the normal good answer.' },
        { id: 'c2', label: 'POST /books adds a book', targetId: 's201', wrongFeedback: 'Something new was made. There is a special code for that.' },
        { id: 'c3', label: 'DELETE /books/3 works, and there is nothing to show', targetId: 's204', wrongFeedback: 'It worked, but the answer has no content.' },
        { id: 'c4', label: 'GET /books/two', targetId: 's400', wrongFeedback: 'The number should be an int, and "two" is not one. The request itself is wrong.' },
        { id: 'c5', label: 'GET /books/99', targetId: 's404', wrongFeedback: 'The request is fine. But there is no book 99.' },
        { id: 'c6', label: 'POST /books/2, but no method in the app fits', targetId: 's405', wrongFeedback: 'The app knows the address, for example for GET. It only does not accept POST there.' },
      ],
    },
    {
      kind: 'java',
      id: 'flower-desk',
      title: 'Warm-Up: The Flower Desk',
      brief: 'A model without the web: each method plays one kind of request and gives back the answer as text. Read the number from an address, and choose honest status codes.',
      difficulty: 1,
      xp: 50,
      hints: [
        'After the split, `parts` holds three texts: "", "flowers" and "2". The number is in `parts[2]`.',
        'The number is still text. `Integer.parseInt(parts[2])` turns it into an int.',
        'An unknown flower gives `"404"`. A flower that was removed gives `"204"`: done, nothing to show.',
        'The new address is made from the number: `"201 /flowers/" + lastNumber`.',
      ],
      starter: [
        {
          name: 'FlowerDesk.java',
          source: `import java.util.Map;
import java.util.TreeMap;

class FlowerDesk {
    private final Map<Integer, String> flowers = new TreeMap<>(Map.of(1, "Rose", 2, "Tulip"));
    private int lastNumber = 2;

    /** "/flowers/2" has the number 2. */
    int numberIn(String address) {
        String[] parts = address.split("/");
        // 1. Give back the last part, as an int.
        return 0;
    }

    /** GET /flowers/2 */
    String show(int number) {
        if (!flowers.containsKey(number)) {
            // 2. There is no such flower. Give back the right code.
            return "200";
        }
        return "200 " + flowers.get(number);
    }

    /** DELETE /flowers/2 */
    String remove(int number) {
        if (flowers.remove(number) == null) {
            return "404";
        }
        // 3. The flower is gone, and there is nothing to show. Give back the right code.
        return "200";
    }

    /** POST /flowers?name=Lily */
    String add(String name) {
        lastNumber = lastNumber + 1;
        flowers.put(lastNumber, name);
        // 4. Something new was made. Give back the code, a space and its address,
        //    such as: 201 /flowers/3
        return "200";
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        // Five requests. You do not need to change anything here.
        FlowerDesk desk = new FlowerDesk();
        System.out.println("GET    /flowers/2          " + desk.show(desk.numberIn("/flowers/2")));
        System.out.println("GET    /flowers/9          " + desk.show(desk.numberIn("/flowers/9")));
        System.out.println("POST   /flowers?name=Lily  " + desk.add("Lily"));
        System.out.println("DELETE /flowers/1          " + desk.remove(desk.numberIn("/flowers/1")));
        System.out.println("DELETE /flowers/1 again    " + desk.remove(desk.numberIn("/flowers/1")));
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'FlowerDesk.java',
          source: `import java.util.Map;
import java.util.TreeMap;

class FlowerDesk {
    private final Map<Integer, String> flowers = new TreeMap<>(Map.of(1, "Rose", 2, "Tulip"));
    private int lastNumber = 2;

    /** "/flowers/2" has the number 2. */
    int numberIn(String address) {
        String[] parts = address.split("/");
        return Integer.parseInt(parts[2]);
    }

    /** GET /flowers/2 */
    String show(int number) {
        if (!flowers.containsKey(number)) {
            return "404";
        }
        return "200 " + flowers.get(number);
    }

    /** DELETE /flowers/2 */
    String remove(int number) {
        if (flowers.remove(number) == null) {
            return "404";
        }
        return "204";
    }

    /** POST /flowers?name=Lily */
    String add(String name) {
        lastNumber = lastNumber + 1;
        flowers.put(lastNumber, name);
        return "201 /flowers/" + lastNumber;
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        // Five requests. You do not need to change anything here.
        FlowerDesk desk = new FlowerDesk();
        System.out.println("GET    /flowers/2          " + desk.show(desk.numberIn("/flowers/2")));
        System.out.println("GET    /flowers/9          " + desk.show(desk.numberIn("/flowers/9")));
        System.out.println("POST   /flowers?name=Lily  " + desk.add("Lily"));
        System.out.println("DELETE /flowers/1          " + desk.remove(desk.numberIn("/flowers/1")));
        System.out.println("DELETE /flowers/1 again    " + desk.remove(desk.numberIn("/flowers/1")));
    }
}
`,
        },
      ],
      tests: [
        { id: 't1', description: 'The address /flowers/12 has the number 12', assert: 'Check.same(12, new FlowerDesk().numberIn("/flowers/12"))' },
        { id: 't2', description: 'A known flower gives 200 with its name, and an unknown one gives 404', assert: 'Check.same("200 Rose", new FlowerDesk().show(1)) && Check.same("404", new FlowerDesk().show(9))' },
        { id: 't3', description: 'Removing a flower gives 204. The second time, it gives 404', assert: '{ FlowerDesk desk = new FlowerDesk(); return Check.same("204, then 404", desk.remove(1) + ", then " + desk.remove(1)); }' },
        { id: 't4', description: 'Two new flowers give 201 with their own addresses', assert: '{ FlowerDesk desk = new FlowerDesk(); return Check.same("201 /flowers/3, then 201 /flowers/4", desk.add("Lily") + ", then " + desk.add("Daisy")); }' },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'project',
      id: 'cinema-programme',
      title: 'The Cinema Programme',
      brief: 'A cinema keeps a list of films. Build the addresses to show, add, rename and remove them, each with an honest status code.',
      difficulty: 3,
      xp: 140,
      folder: 'spring-addresses',
      hints: [
        'Above the class goes `@RequestMapping("/films")`. After that, `@GetMapping` alone means GET /films.',
        'For the limit: `@RequestParam(defaultValue = "1000") int maxMinutes`. Then keep only the films with `minutes()` up to that number.',
        '`board.find(id)` gives back an Optional. Is it empty? Then answer `ResponseEntity.notFound().build()`.',
        '`board.rename` and `board.remove` give back false when there is no such film. That is your 404.',
        'For the POST request: `ResponseEntity.created(URI.create("/films/" + film.id())).build()`. URI comes from the package `java.net`.',
      ],
      steps: [
        'Open the project and read `Film` and `FilmBoard`. They are finished. Run `CinemaApplication` and open `http://localhost:8080/films`.',
        'In `FilmController`, let every address start with `/films`, by an annotation above the class. The list must still work.',
        'Let `GET /films` accept the parameter `maxMinutes`. `GET /films?maxMinutes=100` shows only films of 100 minutes or less. Without it, show all films.',
        'Answer `GET /films/{id}` with the `line()` of that film. If the film is unknown, answer 404.',
        'Answer `POST /films?title=Moana&minutes=107`. Add the film. Answer 201 with its address in Location, such as `/films/4`.',
        'Answer `PUT /films/{id}?title=...` by giving the film the new title. Answer 204, or 404 if the film is unknown.',
        'Answer `DELETE /films/{id}` with 204, or 404 if the film is unknown.',
        'Start the app again and try each address with curl in the terminal of your editor. Then check the project here.',
      ],
      starter: [
        pom('cinema'),
        application('cinema'),
        {
          name: `${mainDir('cinema')}/Film.java`,
          source: `package com.example.cinema;

public record Film(int id, String title, int minutes) {

    /** The film as one line of text, such as "1: Paddington, 95 minutes". */
    public String line() {
        return id + ": " + title + ", " + minutes + " minutes";
    }
}
`,
        },
        {
          name: `${mainDir('cinema')}/FilmBoard.java`,
          source: `package com.example.cinema;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;
import org.springframework.stereotype.Component;

/** Keeps the films while the app runs. You do not need to change this class. */
@Component
public class FilmBoard {

    private final Map<Integer, Film> films = new ConcurrentHashMap<>();
    private final AtomicInteger lastId = new AtomicInteger();

    public FilmBoard() {
        add("Paddington", 95);
        add("Dune", 155);
        add("Coco", 105);
    }

    public List<Film> all() {
        return films.values().stream().sorted(Comparator.comparing(Film::id)).toList();
    }

    public Optional<Film> find(int id) {
        return Optional.ofNullable(films.get(id));
    }

    public Film add(String title, int minutes) {
        Film film = new Film(lastId.incrementAndGet(), title, minutes);
        films.put(film.id(), film);
        return film;
    }

    /** Gives back false if there is no such film. */
    public boolean rename(int id, String title) {
        return films.computeIfPresent(id, (key, film) -> new Film(id, title, film.minutes())) != null;
    }

    /** Gives back false if there is no such film. */
    public boolean remove(int id) {
        return films.remove(id) != null;
    }
}
`,
        },
        {
          name: `${mainDir('cinema')}/FilmController.java`,
          source: `package com.example.cinema;

import java.util.List;
import java.util.stream.Collectors;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

// Step 2: every address in this class starts with /films. Say it here, once.
@RestController
public class FilmController {

    private final FilmBoard board;

    public FilmController(FilmBoard board) {
        this.board = board;
    }

    // Step 3: accept maxMinutes.
    @GetMapping("/films")
    public String list() {
        return text(board.all());
    }

    // Step 4: GET /films/{id}

    // Step 5: POST /films

    // Step 6: PUT /films/{id}

    // Step 7: DELETE /films/{id}

    /** One line for each film. */
    private String text(List<Film> films) {
        return films.stream().map(Film::line).collect(Collectors.joining("\\n"));
    }
}
`,
        },
      ],
      checks: [{
        name: `${testDir('cinema')}/FilmsCheck.java`,
        source: `package com.example.cinema;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

@SpringBootTest
@AutoConfigureMockMvc
class FilmsCheck {

    @Autowired
    MockMvcTester app;

    @Autowired
    FilmBoard board;

    /** Sends a request and compares the status code. */
    private MvcTestResult send(MockMvcTester.MockMvcRequestBuilder request, int status, String what) {
        MvcTestResult result = request.exchange();
        assertThat(result.getResponse().getStatus()).as("The status code for " + what).isEqualTo(status);
        return result;
    }

    private String text(MvcTestResult result) throws Exception {
        return result.getResponse().getContentAsString();
    }

    @Test
    void listsAll() throws Exception {
        Film film = board.add("Long evening", 1200);
        assertThat(text(send(app.get().uri("/films"), 200, "GET /films"))).as("The answer to GET /films").contains("Coco", "Dune", film.line());
    }

    @Test
    void onlyShortFilms() throws Exception {
        Film shortOne = board.add("Exactly a hundred", 100);
        Film longOne = board.add("One minute more", 101);
        String answer = text(send(app.get().uri("/films?maxMinutes=100"), 200, "GET /films?maxMinutes=100"));
        assertThat(answer.contains(shortOne.line())).withFailMessage("GET /films?maxMinutes=100 should show a film of exactly 100 minutes too, but the answer is:%n%s", answer).isTrue();
        assertThat(answer.contains(longOne.line())).withFailMessage("GET /films?maxMinutes=100 should leave out a film of 101 minutes, but the answer is:%n%s", answer).isFalse();
    }

    @Test
    void showsOne() throws Exception {
        Film film = board.add("Up", 96);
        assertThat(text(send(app.get().uri("/films/" + film.id()), 200, "GET /films/" + film.id()))).as("The answer to GET /films/" + film.id()).isEqualTo(film.line());
    }

    @Test
    void unknownFilm() {
        // First a film that is there, so that a missing method is not taken for a good answer.
        Film film = board.add("Here", 90);
        send(app.get().uri("/films/" + film.id()), 200, "GET /films/" + film.id());
        send(app.get().uri("/films/9999"), 404, "GET /films/9999, a film that does not exist,");
    }

    @Test
    void notANumber() {
        send(app.get().uri("/films/abc"), 400, "GET /films/abc");
    }

    @Test
    void adds() {
        MvcTestResult result = send(app.post().uri("/films?title={title}&minutes={minutes}", "Moana and friends", 107), 201, "POST /films?title=...&minutes=107");
        Film added = board.all().stream().filter(f -> f.title().equals("Moana and friends")).findFirst().orElse(null);
        assertThat(added).withFailMessage("The answer was 201, but the new film is not on the FilmBoard.").isNotNull();
        assertThat(added.minutes()).as("The minutes of the new film").isEqualTo(107);
        assertThat(result.getResponse().getHeader("Location")).as("The header Location").isNotNull().endsWith("/films/" + added.id());
    }

    @Test
    void addNeedsATitle() {
        send(app.post().uri("/films?minutes=90"), 400, "POST /films?minutes=90, without a title,");
    }

    @Test
    void renames() {
        Film film = board.add("Old name", 90);
        send(app.put().uri("/films/" + film.id() + "?title=Fresh"), 204, "PUT /films/" + film.id() + "?title=Fresh");
        assertThat(board.find(film.id()).orElseThrow().title()).as("The title after the PUT request").isEqualTo("Fresh");
        send(app.put().uri("/films/9999?title=Fresh"), 404, "PUT /films/9999?title=Fresh, a film that does not exist,");
    }

    @Test
    void removes() {
        Film film = board.add("Last show", 90);
        send(app.delete().uri("/films/" + film.id()), 204, "DELETE /films/" + film.id());
        assertThat(board.find(film.id()).isEmpty()).withFailMessage("The answer was 204, but the film is still on the FilmBoard.").isTrue();
        send(app.delete().uri("/films/" + film.id()), 404, "the same DELETE request a second time");
    }
}
`,
      }],
      tests: [
        { id: 'listsAll', description: '`GET /films` shows every film, also a very long one' },
        { id: 'onlyShortFilms', description: '`GET /films?maxMinutes=100` leaves out longer films' },
        { id: 'showsOne', description: '`GET /films/{id}` shows one film' },
        { id: 'unknownFilm', description: 'An unknown film gives 404' },
        { id: 'notANumber', description: '`GET /films/abc` gives 400' },
        { id: 'adds', description: 'The POST request adds a film and answers 201 with its address' },
        { id: 'addNeedsATitle', description: 'A POST request without a title gives 400' },
        { id: 'renames', description: 'The PUT request changes the title (204), or answers 404' },
        { id: 'removes', description: 'The DELETE request removes the film (204), or answers 404' },
      ],
      solution: [
        {
          name: `${mainDir('cinema')}/FilmController.java`,
          source: `package com.example.cinema;

import java.net.URI;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/films")
public class FilmController {

    private final FilmBoard board;

    public FilmController(FilmBoard board) {
        this.board = board;
    }

    @GetMapping
    public String list(@RequestParam Optional<Integer> maxMinutes) {
        List<Film> films = board.all();
        if (maxMinutes.isPresent()) {
            films = films.stream().filter(film -> film.minutes() <= maxMinutes.get()).toList();
        }
        return text(films);
    }

    @GetMapping("/{id}")
    public ResponseEntity<String> one(@PathVariable int id) {
        Optional<Film> film = board.find(id);
        if (film.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(film.get().line());
    }

    @PostMapping
    public ResponseEntity<Void> add(@RequestParam String title, @RequestParam int minutes) {
        Film film = board.add(title, minutes);
        return ResponseEntity.created(URI.create("/films/" + film.id())).build();
    }

    @PutMapping("/{id}")
    public ResponseEntity<Void> rename(@PathVariable int id, @RequestParam String title) {
        if (board.rename(id, title)) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> remove(@PathVariable int id) {
        if (board.remove(id)) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }

    /** One line for each film. */
    private String text(List<Film> films) {
        return films.stream().map(Film::line).collect(Collectors.joining("\\n"));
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
      title: 'Addresses and Answers',
      brief: 'Plan addresses, read values from them and pick honest status codes.',
      difficulty: 3,
      xp: 90,
      hints: ['The path says which thing. The part after the question mark says how.', 'A method below a class continues the address of the class.'],
      passThreshold: 0.75,
      questions: [
        {
          id: 'q1', type: 'choice', style: 'concept', prompt: 'Which address and method are best to remove member 12?',
          options: [
            { id: 'a', text: 'GET /deleteMember?id=12', feedback: 'GET must only look. And the action does not belong in the address.' },
            { id: 'b', text: 'DELETE /members/12' },
            { id: 'c', text: 'POST /members/12/remove', feedback: 'It could work, but there is already an HTTP method for removing.' },
            { id: 'd', text: 'DELETE /members', feedback: 'That address means all members. Careful!' },
          ],
          correct: ['b'], explanation: 'The address names the thing: member 12. The method DELETE says what should happen.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading', prompt: 'Which request reaches the method `one`?', codeLanguage: 'java',
          code: `@RestController
@RequestMapping("/members")
public class MemberController {

    @GetMapping("/{number}")
    public String one(@PathVariable int number) {
        return "Member " + number;
    }
}`,
          options: [
            { id: 'a', text: 'GET /members/5' },
            { id: 'b', text: 'GET /members?number=5', feedback: 'That would be a `@RequestParam`. Here, the number is a part of the path.' },
            { id: 'c', text: 'GET /5', feedback: 'The start from the class is missing.' },
            { id: 'd', text: 'POST /members/5', feedback: 'The address fits, but the method does not. The answer would be 405.' },
          ],
          correct: ['a'], explanation: 'The address is the part of the class plus the part of the method: /members and /{number}.',
        },
        {
          id: 'q3', type: 'fill', style: 'fill-gap', prompt: 'The address is `/books?author=Austen`. Which annotation is missing?', codeLanguage: 'java',
          code: `@GetMapping("/books")
public String list(@____ String author) {
    return "Books by " + author;
}`,
          accept: ['RequestParam'], explanation: 'The value comes after the question mark, so it is a request parameter.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario', prompt: 'A method has the parameter `@RequestParam int year`. Somebody sends a request without `year`. What happens?',
          options: [
            { id: 'a', text: 'year is 0', feedback: 'Only if you say so, with `defaultValue = "0"`.' },
            { id: 'b', text: 'Your method runs and stops with an exception', feedback: 'Your method is not even called.' },
            { id: 'c', text: 'Spring answers 400, and your method is not called' },
            { id: 'd', text: 'Spring answers 404', feedback: 'The address is known. The request is not complete.' },
          ],
          correct: ['c'], explanation: 'A request parameter must be there, unless you give a default or ask for an Optional.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept', prompt: 'A POST request has added a new book. What is the best answer?',
          options: [
            { id: 'a', text: '200 with the text "OK"', feedback: 'Not wrong, but the sender does not learn that something new exists, or where.' },
            { id: 'b', text: '204 without anything', feedback: 'Then the sender does not know the number of the new book.' },
            { id: 'c', text: '201 with the address of the new book in Location' },
          ],
          correct: ['c'], explanation: '201 means "created". Location tells the sender where to find it.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario', prompt: 'You type `curl.exe -X POST http://localhost:8080/books?title=Emma&year=1815` in Windows PowerShell. It says "The ampersand (&) character is not allowed", and nothing is sent. What is wrong?',
          options: [
            { id: 'a', text: 'The address needs double quotes, because & means something in a terminal' },
            { id: 'b', text: 'POST cannot have two parameters', feedback: 'It can have as many as you like.' },
            { id: 'c', text: 'The year must come first', feedback: 'The order does not matter. Spring looks at the names.' },
          ],
          correct: ['a'], explanation: 'Without quotes, the terminal tries to read the & itself. Inside double quotes, it is only a part of the address.',
        },
      ],
    },
  ],
  masteryRequires: ['cinema-programme', 'quiz'],
};

/* ================================================================== */
/* spring.json                                                          */
/* ================================================================== */

const json: Lesson = {
  estimatedMinutes: 70,
  objectives: [
    { id: 'o1', text: 'Send Java objects and lists as JSON.' },
    { id: 'o2', text: 'Read a JSON body into a record with `@RequestBody`.' },
    { id: 'o3', text: 'Say what happens when a value is missing, unknown or broken.' },
    { id: 'o4', text: 'Use separate records for what comes in and what goes out.' },
    { id: 'o5', text: 'Send JSON to your app from a file.' },
  ],
  newTerms: [
    { term: 'Jackson', plain: 'The library that turns Java objects into JSON and back. Spring Boot brings it along.' },
    { term: 'body', plain: 'The content of a request or an answer, below the headers.' },
    { term: 'DTO', plain: 'Short for data transfer object: a small class or record that only carries data in or out of the app.' },
    { term: 'header', plain: 'A line with a name and a value at the top of a request or an answer.', concept: 'headers' },
    { term: 'Content-Type', plain: 'The header that says what kind of content is in the body, such as application/json.' },
    { term: 'controller', plain: 'A class whose methods answer requests.', concept: 'layers' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'The form, the card and the notice board',
      intro: 'You give a book to the library. You fill in a form. A clerk copies it onto a card for the staff. Later, a short note about the book hangs on the public board.',
      pairs: [
        { icon: '📝', everyday: 'The form with named boxes that you fill in', idea: 'The JSON in the [[body]] of the request' },
        { icon: '👩', everyday: 'The clerk who copies each box to the right place', idea: '[[Jackson]], which turns JSON into an object and back' },
        { icon: '📇', everyday: 'The card for the staff, with private remarks', idea: 'The object that your app keeps' },
        { icon: '📌', everyday: 'The note on the public board, without the remarks', idea: 'A smaller record, made only for the answer' },
      ],
      limits: 'A clerk can guess what a messy form means. Jackson does not guess much. If a value does not fit, the answer is 400.',
    },
    {
      kind: 'code',
      heading: 'JSON in one look',
      language: 'text',
      code: `{
  "title": "Emma",
  "year": 1815,
  "lentOut": false,
  "topics": ["love", "village life"]
}`,
      caption: 'Curly brackets hold one thing, with names and values. Square brackets hold a list. Names and texts stand in double quotes. Numbers, true and false do not. Between two parts there is a comma, but none after the last one.',
    },
    {
      kind: 'text',
      heading: 'Give back an object, and it becomes JSON',
      body: 'Until now, your methods gave back text. Other programs want data that they can take apart. On the web, that is usually JSON.\n\nYou do not have to build the JSON text yourself. Give back an object, and Spring asks [[Jackson]] to translate it.',
    },
    {
      kind: 'code',
      heading: 'A list and a single book',
      language: 'java',
      code: `// File: Book.java
public record Book(int id, String title, int year) {
}
// File: BookController.java
@RestController
@RequestMapping("/books")
public class BookController {

    private final List<Book> books = List.of(new Book(1, "Emma", 1815), new Book(2, "Dune", 1965));

    @GetMapping
    public List<Book> list() {
        return books;
    }

    @GetMapping("/{id}")
    public ResponseEntity<Book> one(@PathVariable int id) {
        for (Book book : books) {
            if (book.id() == id) {
                return ResponseEntity.ok(book);
            }
        }
        return ResponseEntity.notFound().build();
    }
}`,
      caption: 'The methods give back `List<Book>` and `Book`. There is no word about JSON anywhere. This list never changes, so it may be a field of the controller.',
    },
    {
      kind: 'code',
      heading: 'What GET /books answers',
      language: 'http',
      code: `HTTP/1.1 200
Content-Type: application/json

[{"id":1,"title":"Emma","year":1815},{"id":2,"title":"Dune","year":1965}]`,
      caption: 'A list becomes [ ]. Each record becomes { }. The names are the names of the record\'s parts.',
    },
    {
      kind: 'pipeline',
      heading: 'From a record to JSON',
      intro: 'This happens after your method gives back its result.',
      stages: [
        { name: 'Your method is done', detail: 'It gives back a Java object.', view: 'Book[id=1, title=Emma, year=1815]' },
        { name: 'Spring looks at the type', detail: 'Text would be sent as it is. This is a Book, so it must be translated.', view: 'Book  is not a text  →  ask Jackson' },
        { name: 'Jackson reads the parts', detail: 'It asks the record for each part, by name.', view: 'id()     →  1\ntitle()  →  Emma\nyear()   →  1815' },
        { name: 'Jackson writes JSON', detail: 'Text goes into double quotes. Numbers do not.', view: '{"id":1,"title":"Emma","year":1815}' },
        { name: 'Spring sends the answer', detail: 'The header Content-Type tells the other side that this is JSON.', view: 'Content-Type: application/json' },
      ],
    },
    {
      kind: 'text',
      heading: 'The other way: JSON comes in',
      body: 'A new book has a title, an author, a year and perhaps more. That is too much for an address. So it travels in the [[body]] of the request, as JSON.\n\nWrite a record with the parts that you expect. Then ask for it with `@RequestBody`. Jackson fills in the parts by their names.',
    },
    {
      kind: 'code',
      heading: 'Reading a new book',
      language: 'java',
      code: `// File: NewBook.java
// What the sender may tell us. There is no id: our app chooses it.
public record NewBook(String title, int year) {
}
// File: NewBookController.java
import java.net.URI;

@RestController
public class NewBookController {

    @PostMapping("/books")
    public ResponseEntity<Book> add(@RequestBody NewBook input) {
        int id = 3;   // a real app takes the next free number
        Book book = new Book(id, input.title(), input.year());
        return ResponseEntity.created(URI.create("/books/" + id)).body(book);
    }
}`,
      caption: 'The answer has the code 201, the address of the new book, and the book itself as JSON. To keep the example short, the new book is not saved here.',
    },
    {
      kind: 'steps',
      heading: 'Send JSON with curl',
      steps: [
        { title: 'Write the JSON into a file', detail: 'Make a file `book.json` in the folder of your project, next to pom.xml. Write `{"title": "Persuasion", "year": 1817}` into it, and save it.' },
        { title: 'Open the terminal of your editor', detail: 'It starts in the folder of your project. So curl finds the file there.' },
        { title: 'On Windows, type', detail: '`curl.exe -i -H "Content-Type: application/json" -d "@book.json" "http://localhost:8080/books"`' },
        { title: 'On a Mac, type', detail: '`curl -i -H "Content-Type: application/json" -d "@book.json" "http://localhost:8080/books"`' },
      ],
    },
    {
      kind: 'text',
      heading: 'What the parts of this command mean',
      body: '- `-H` adds a [[header]]. Here it is [[Content-Type]]: the body is JSON.\n- `-d` adds the body, and makes it a POST request. The `@` says: take it from this file.\n- `-i` shows the status code and the headers of the answer.\n\nWhy a file? JSON is full of double quotes. Every terminal has its own rules for them, and these rules are a common source of trouble. A file works the same everywhere.',
    },
    {
      kind: 'sequence',
      heading: 'A good body and a broken one',
      intro: 'The first body is fine. In the second one, a comma is missing.',
      lanes: [
        { id: 'curl', label: 'curl', icon: '💻', sub: 'your terminal' },
        { id: 'jackson', label: 'Spring + Jackson', icon: '🍃', sub: 'in your app' },
        { id: 'you', label: 'Controller', icon: '📖', sub: 'your class' },
      ],
      steps: [
        { from: 'curl', to: 'jackson', label: 'POST {"title":…}', note: 'The body is a text with a title and a year.' },
        { from: 'jackson', label: 'JSON → NewBook', note: 'Your method wants a `NewBook`. Jackson finds title and year, and makes the record.' },
        { from: 'jackson', to: 'you', label: 'add(input)', note: 'Your method gets a finished Java object.' },
        { from: 'you', to: 'curl', label: '201 Created', note: 'The new book goes back as JSON.', tone: 'good' },
        { from: 'curl', to: 'jackson', label: 'POST (no comma)', note: 'Now the comma between title and year is missing. This is not JSON any more.' },
        { from: 'jackson', to: 'curl', label: '400 Bad Request', note: 'Jackson cannot read it. Spring answers 400, and your method is never called.', tone: 'bad' },
      ],
    },
    {
      kind: 'code',
      heading: 'What if a value is missing or strange?',
      language: 'text',
      code: `Sent to a method that wants NewBook(String title, int year)

{"title": "Emma", "year": 1815}                    all is well
{"title": "Emma", "year": 1815, "color": "red"}    color is ignored
{"year": 1815}                                     title is null
{"title": "Emma"}                                  400: an int cannot be null
{"title": "Emma", "year": "old"}                   400: not a number
{"title": "Emma" "year": 1815}                     400: not JSON`,
      caption: 'Look at the third line. A missing text does not stop anything: you get null. The lesson about checking input shows how to refuse that.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'The answer is 415?',
      body: 'Then the header is missing. Without it, curl says that the body is a web form. Spring has nobody who can turn a form into your record, so it answers 415.\n\nAdd `-H "Content-Type: application/json"`.',
    },
    {
      kind: 'text',
      heading: 'Do not show everything',
      body: 'Our library wants to keep a note for the staff with each book. So `Book` gets one more part: `staffNote`.\n\nLook at what happens. The controller gives back `Book`, and Jackson writes **every** part of it. Now the whole world can read "Mr Hill never brought this back". Nobody changed the controller, and no test failed.\n\nThe cure is a second record, made only for the answer. It has just the parts that may go out. Such a record is called a [[DTO]].',
    },
    {
      kind: 'trace',
      heading: 'From the full book to the public view',
      intro: 'This is plain Java. A small method makes one record from another one.',
      language: 'java',
      code: `Book book = new Book(1, "Emma", 1815, "Page 12 is torn");
BookView view = BookView.from(book);
System.out.println(view);

record Book(int id, String title, int year, String staffNote) {
}

record BookView(int id, String title, int year) {
    static BookView from(Book book) {
        return new BookView(book.id(), book.title(), book.year());
    }
}`,
      steps: [
        { line: 1, say: 'The app keeps the full book, with the note for the staff.', vars: { book: 'Emma, 1815, "Page 12 is torn"' } },
        { line: 2, say: 'We ask for the public view of this book.', vars: { book: 'Emma, 1815, "Page 12 is torn"' } },
        { line: 10, say: 'The method copies three parts. It does not touch the note.', vars: { book: 'Emma, 1815, "Page 12 is torn"' } },
        { line: 3, say: 'The view has no place for a note. So it cannot leak one, even by accident.', vars: { book: 'Emma, 1815, "Page 12 is torn"', view: 'Emma, 1815' }, out: 'BookView[id=1, title=Emma, year=1815]' },
      ],
    },
    {
      kind: 'code',
      heading: 'The controller sends views',
      language: 'java',
      code: `// File: Book.java
public record Book(int id, String title, int year, String staffNote) {
}
// File: BookView.java
public record BookView(int id, String title, int year) {

    public static BookView from(Book book) {
        return new BookView(book.id(), book.title(), book.year());
    }
}
// File: PublicBookController.java
@RestController
@RequestMapping("/public-books")
public class PublicBookController {

    private final List<Book> books = List.of(new Book(1, "Emma", 1815, "Page 12 is torn"));

    @GetMapping
    public List<BookView> list() {
        return books.stream().map(BookView::from).toList();
    }
}`,
      caption: 'The line in `list` is a short loop: take each book, call `BookView.from` with it, and collect the views in a new list. One look at the type `List<BookView>` tells you what the world can see.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Be just as careful with what comes in',
      body: 'Imagine a record for new members with a part called `admin`. Then anybody can send `"admin": true` and become the boss.\n\nSo the record for the input lists only what the sender may choose. The id, the owner and the rights are set by your own code.',
    },
    {
      kind: 'text',
      heading: 'Days and times',
      body: 'JSON has no type for a date. So dates travel as text, in one fixed form: the year first, then the month, then the day.\n\nThe package `java.time` has a type for each case:\n\n- `LocalDate` is a day, such as `"2026-03-14"`;\n- `LocalTime` is a time of day, such as `"09:30:00"`;\n- `Instant` is an exact moment, the same for the whole world, such as `"2026-03-14T08:30:00Z"`.\n\nUse these types in your records. Jackson reads and writes them. A date in another form, such as `"14.03.2026"`, gives 400.',
    },
    {
      kind: 'code',
      heading: 'A date, and another name',
      language: 'java',
      code: `import com.fasterxml.jackson.annotation.JsonProperty;

public record Visit(
        String name,
        LocalDate day,
        @JsonProperty("group_size") int groupSize) {
}`,
      caption: 'In JSON: `{"name": "Class 4b", "day": "2026-03-14", "group_size": 22}`. Use `@JsonProperty` only when the other side needs a name that does not suit Java. Most of the time, equal names are the best choice.',
    },
    {
      kind: 'summary',
      points: [
        'Give back an object or a list, and Spring sends it as JSON.',
        '`@RequestBody` turns the JSON of a request into a record.',
        'Unknown names are ignored. A missing text becomes null. A missing int or broken JSON gives 400.',
        'Use one record for what comes in, and another for what goes out. Then private data stays inside.',
        'Dates travel as text: `"2026-03-14"`.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Sending the same record that the app keeps inside.', why: 'Every part you add later shows up in the answer at once, also the private ones.', fix: 'Make a record for the answer. Copy only the parts that may go out.' },
    { mistake: 'Forgetting `@RequestBody`.', why: 'Then Spring does not look into the body. It looks for the values after the question mark, and finds nothing.', fix: 'Write `@RequestBody` before the parameter: `add(@RequestBody NewBook input)`.' },
    { mistake: 'Building JSON by gluing text together.', why: 'A title with a double quote in it breaks the JSON.', fix: 'Give back an object and let Jackson write the JSON.' },
  ],
  realWorld: [
    'Several companies have sent private data to every visitor, because they sent their whole internal object. The page did not show it, but it was in the JSON.',
    'Phone apps are updated slowly. When you add a new part to an answer, older apps simply ignore it. That is why adding is safe, and renaming is not.',
    'In job talks you will hear "DTO" a lot. Now you know that it is only a small record with a job at the border.',
  ],
  activities: [
    {
      kind: 'match',
      id: 'what-arrives',
      title: 'What Arrives in the Method?',
      brief: 'A method wants `NewMember(String name, int age)`. Drop each JSON body on what happens.',
      difficulty: 2,
      xp: 60,
      hints: ['A String can be null. An int cannot.', 'Jackson does not mind extra names.'],
      targets: [
        { id: 'fine', label: 'The record has both values' },
        { id: 'null', label: 'The method runs, but name is null' },
        { id: 'bad', label: '400, the method never runs' },
      ],
      cards: [
        { id: 'c1', label: '{"name": "Mia", "age": 9}', targetId: 'fine', wrongFeedback: 'Both names fit, and both values have the right type.' },
        { id: 'c2', label: '{"age": 9}', targetId: 'null', wrongFeedback: 'The text is missing. For a String, that means null, and no error.' },
        { id: 'c3', label: '{"name": "Mia"}', targetId: 'bad', wrongFeedback: 'The age is missing, and an int cannot be null.' },
        { id: 'c4', label: '{"name": "Mia", "age": 9, "shoes": 34}', targetId: 'fine', wrongFeedback: 'The record has no part called shoes. Jackson ignores it.' },
        { id: 'c5', label: '{"name": "Mia", "age": "nine"}', targetId: 'bad', wrongFeedback: 'The word nine cannot become an int.' },
        { id: 'c6', label: '{"Name": "Mia", "age": 9}', targetId: 'null', wrongFeedback: 'Big and small letters matter. Name is unknown here, so name stays empty.' },
      ],
    },
    {
      kind: 'java',
      id: 'member-cards',
      title: 'Warm-Up: What Others May See',
      brief: 'A sports club keeps the phone numbers of its members. Nobody outside may read them. Work with the records first, without Spring and without JSON.',
      difficulty: 1,
      xp: 50,
      hints: [
        'In `MemberCard`, two places hold the phone number: the list of parts, and the line with `new`. Take it out of both.',
        'In the loop, make one card and add it: `cards.add(MemberCard.from(member));`.',
        'The values of the new member come from `input`, such as `input.name()`. Only the id comes from the app.',
      ],
      starter: [
        {
          name: 'MemberCard.java',
          source: `/** What the world may see of a member. */
// 1. The phone number is private. Take it out of this record, and out of "from".
record MemberCard(int id, String name, String phone) {

    static MemberCard from(Member member) {
        return new MemberCard(member.id(), member.name(), member.phone());
    }
}
`,
        },
        {
          name: 'Club.java',
          source: `import java.util.ArrayList;
import java.util.List;

class Club {

    /** One card for each member. */
    static List<MemberCard> cards(List<Member> members) {
        List<MemberCard> cards = new ArrayList<>();
        for (Member member : members) {
            // 2. Make a card from this member and add it to the list.
        }
        return cards;
    }

    /** Somebody sent us a NewMember. The club chooses the id. */
    static Member accept(int id, NewMember input) {
        // 3. Use the id, and the name and phone number from the input.
        return new Member(0, "", "");
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'MemberCard.java',
          source: `/** What the world may see of a member. */
record MemberCard(int id, String name) {

    static MemberCard from(Member member) {
        return new MemberCard(member.id(), member.name());
    }
}
`,
        },
        {
          name: 'Club.java',
          source: `import java.util.ArrayList;
import java.util.List;

class Club {

    /** One card for each member. */
    static List<MemberCard> cards(List<Member> members) {
        List<MemberCard> cards = new ArrayList<>();
        for (Member member : members) {
            cards.add(MemberCard.from(member));
        }
        return cards;
    }

    /** Somebody sent us a NewMember. The club chooses the id. */
    static Member accept(int id, NewMember input) {
        return new Member(id, input.name(), input.phone());
    }
}
`,
        },
      ],
      support: [
        { name: 'Member.java', source: `/** What the club keeps. */
record Member(int id, String name, String phone) {
}
` },
        { name: 'NewMember.java', source: `/** What somebody may send. There is no id. */
record NewMember(String name, String phone) {
}
` },
        { name: 'Main.java', source: `import java.util.List;

public class Main {
    public static void main(String[] args) {
        Member mia = new Member(1, "Mia", "0660 123");
        Member ben = new Member(2, "Ben", "0660 456");
        System.out.println("One card:   " + MemberCard.from(mia));
        System.out.println("All cards:  " + Club.cards(List.of(mia, ben)));
        System.out.println("New member: " + Club.accept(3, new NewMember("Ida", "0660 789")));
    }
}
` },
      ],
      tests: [
        { id: 't1', description: 'A card shows the id and the name, but no phone number', assert: 'Check.same("MemberCard[id=1, name=Mia]", MemberCard.from(new Member(1, "Mia", "0660 123")).toString())' },
        { id: 't2', description: 'Two members give two cards', assert: 'Check.same(2, Club.cards(List.of(new Member(1, "Mia", "0660 123"), new Member(2, "Ben", "0660 456"))).size())' },
        { id: 't3', description: 'A new member gets the id from the club, and the other values from the input', assert: 'Check.same(new Member(3, "Ida", "0660 789"), Club.accept(3, new NewMember("Ida", "0660 789")))' },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'project',
      id: 'animal-shelter',
      title: 'The Animal Shelter',
      brief: 'An animal shelter shows its animals on the web. But private notes of the staff are leaking out. Close the leak, then let new animals in.',
      difficulty: 3,
      xp: 140,
      folder: 'spring-json',
      hints: [
        '`AnimalCard` has four parts: `int id, String name, String kind, LocalDate arrivedOn`. A static method `from(Animal animal)` makes one from an animal.',
        'For the list: `store.all().stream().map(AnimalCard::from).toList()`.',
        'For one animal: `store.find(id)` gives back an Optional. If it is empty, answer 404.',
        '`NewAnimal` has the parts that a sender may choose: `name`, `kind`, `arrivedOn` and `staffNote`. It has no id.',
        'The end of the POST method: `ResponseEntity.created(URI.create("/animals/" + animal.id())).body(AnimalCard.from(animal))`.',
      ],
      steps: [
        'Run `ShelterApplication` and open `http://localhost:8080/animals`. Find the notes that no visitor should read.',
        'Make a record `AnimalCard` with the parts `id`, `name`, `kind` and `arrivedOn`. This is what the world may see.',
        'In `AnimalController`, let `GET /animals` answer with a list of cards. Look at the page again: the notes are gone.',
        'Answer `GET /animals/{id}` with one card, or with 404.',
        'Make a record `NewAnimal` with the parts `name`, `kind`, `arrivedOn` and `staffNote`.',
        'Answer `POST /animals`. Read a `NewAnimal` from the body and give its values to `store.add`. Answer 201, with the address in Location and the new card in the body.',
        'Write a file `animal.json` next to pom.xml, such as `{"name": "Rex", "kind": "dog", "arrivedOn": "2026-03-14", "staffNote": "Afraid of cats"}`. Send it with curl, as in the lesson.',
        'Take out one comma in the file and send it again. You should see 400. Then check the project here.',
      ],
      starter: [
        pom('shelter'),
        application('shelter'),
        {
          name: `${mainDir('shelter')}/Animal.java`,
          source: `package com.example.shelter;

import java.time.LocalDate;

/** Everything the shelter knows about an animal. The note is only for the staff. */
public record Animal(int id, String name, String kind, LocalDate arrivedOn, String staffNote) {
}
`,
        },
        {
          name: `${mainDir('shelter')}/AnimalStore.java`,
          source: `package com.example.shelter;

import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;
import org.springframework.stereotype.Component;

/** Keeps the animals while the app runs. You do not need to change this class. */
@Component
public class AnimalStore {

    private final Map<Integer, Animal> animals = new ConcurrentHashMap<>();
    private final AtomicInteger lastId = new AtomicInteger();

    public AnimalStore() {
        add("Bella", "dog", LocalDate.of(2026, 1, 12), "Bites when she is hungry");
        add("Milo", "cat", LocalDate.of(2026, 2, 3), "The old owner still owes us 40 euros");
    }

    public List<Animal> all() {
        return animals.values().stream().sorted(Comparator.comparing(Animal::id)).toList();
    }

    public Optional<Animal> find(int id) {
        return Optional.ofNullable(animals.get(id));
    }

    /** Gives the animal the next free number and keeps it. */
    public Animal add(String name, String kind, LocalDate arrivedOn, String staffNote) {
        Animal animal = new Animal(lastId.incrementAndGet(), name, kind, arrivedOn, staffNote);
        animals.put(animal.id(), animal);
        return animal;
    }
}
`,
        },
        {
          name: `${mainDir('shelter')}/AnimalController.java`,
          source: `package com.example.shelter;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/animals")
public class AnimalController {

    private final AnimalStore store;

    public AnimalController(AnimalStore store) {
        this.store = store;
    }

    // Step 3: this sends everything we know. Send cards instead.
    @GetMapping
    public List<Animal> list() {
        return store.all();
    }

    // Step 4: GET /animals/{id}

    // Step 6: POST /animals
}
`,
        },
      ],
      checks: [{
        name: `${testDir('shelter')}/AnimalsCheck.java`,
        source: `package com.example.shelter;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDate;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

@SpringBootTest
@AutoConfigureMockMvc
class AnimalsCheck {

    @Autowired
    MockMvcTester app;

    @Autowired
    JsonMapper mapper;

    @Autowired
    AnimalStore store;

    /** Sends a request and compares the status code. */
    private MvcTestResult send(MockMvcTester.MockMvcRequestBuilder request, int status, String what) {
        MvcTestResult result = request.exchange();
        assertThat(result.getResponse().getStatus()).as("The status code for " + what).isEqualTo(status);
        return result;
    }

    private MvcTestResult post(String body, int status, String what) {
        return send(app.post().uri("/animals").contentType(MediaType.APPLICATION_JSON).content(body), status, what);
    }

    private JsonNode json(MvcTestResult result, String what) throws Exception {
        String body = result.getResponse().getContentAsString();
        try {
            JsonNode node = mapper.readTree(body);
            assertThat(node.isObject() || node.isArray()).withFailMessage("The answer to %s should be a JSON object or list, but it is: %s", what, body.isEmpty() ? "empty" : body).isTrue();
            return node;
        } catch (JacksonException e) {
            throw new AssertionError("The answer to " + what + " is not JSON: " + body);
        }
    }

    private void isCardOf(Animal animal, JsonNode card, String what) {
        assertThat(card.path("id").asInt(-1)).as("id in the answer to " + what).isEqualTo(animal.id());
        assertThat(card.path("name").asString("")).as("name in the answer to " + what).isEqualTo(animal.name());
        assertThat(card.path("kind").asString("")).as("kind in the answer to " + what).isEqualTo(animal.kind());
        assertThat(card.path("arrivedOn").asString("")).as("arrivedOn in the answer to " + what).isEqualTo(animal.arrivedOn().toString());
        assertThat(card.toString()).withFailMessage("The answer to %s still shows the note of the staff: %s", what, card).doesNotContain(animal.staffNote()).doesNotContain("staffNote");
    }

    @Test
    void listShowsCards() throws Exception {
        JsonNode list = json(send(app.get().uri("/animals"), 200, "GET /animals"), "GET /animals");
        assertThat(list.isArray()).withFailMessage("GET /animals should answer with a list, but it is: %s", list).isTrue();
        assertThat(list.size()).as("How many animals GET /animals shows").isGreaterThanOrEqualTo(2);
        assertThat(list.get(0).path("name").asString("")).as("name of the first animal").isEqualTo("Bella");
        assertThat(list.get(0).path("arrivedOn").asString("")).as("arrivedOn of the first animal").isEqualTo("2026-01-12");
    }

    @Test
    void noPrivateNotes() throws Exception {
        String list = send(app.get().uri("/animals"), 200, "GET /animals").getResponse().getContentAsString();
        assertThat(list).withFailMessage("GET /animals still shows the notes of the staff: %s", list).doesNotContain("Bites when she is hungry").doesNotContain("staffNote");
    }

    @Test
    void showsOne() throws Exception {
        Animal animal = store.add("Coco", "parrot", LocalDate.of(2026, 3, 1), "Swears a lot");
        String what = "GET /animals/" + animal.id();
        isCardOf(animal, json(send(app.get().uri("/animals/" + animal.id()), 200, what), what), what);
    }

    @Test
    void unknownAnimal() {
        send(app.get().uri("/animals/1"), 200, "GET /animals/1");
        send(app.get().uri("/animals/9999"), 404, "GET /animals/9999, an animal that does not exist,");
    }

    @Test
    void takesNewAnimals() throws Exception {
        MvcTestResult result = post("""
            {"name": "Rex the Third", "kind": "dog", "arrivedOn": "2026-03-14", "staffNote": "Afraid of cats"}""", 201, "POST /animals with a good body");
        Animal added = store.all().stream().filter(a -> "Rex the Third".equals(a.name())).findFirst().orElse(null);
        assertThat(added).withFailMessage("The answer was 201, but the new animal is not in the AnimalStore.").isNotNull();
        assertThat(added.kind()).as("kind of the new animal in the store").isEqualTo("dog");
        assertThat(added.arrivedOn()).as("arrivedOn of the new animal in the store").isEqualTo(LocalDate.of(2026, 3, 14));
        assertThat(added.staffNote()).as("staffNote of the new animal in the store").isEqualTo("Afraid of cats");
        assertThat(result.getResponse().getHeader("Location")).as("The header Location").isNotNull().endsWith("/animals/" + added.id());
        isCardOf(added, json(result, "POST /animals"), "POST /animals");
    }

    @Test
    void weChooseTheNumber() {
        post("""
            {"id": 1, "name": "Sneaky", "kind": "fox", "arrivedOn": "2026-03-14", "staffNote": "none"}""", 201, "POST /animals with an id in the body");
        assertThat(store.find(1).orElseThrow().name()).as("name of animal 1, which must stay the same").isEqualTo("Bella");
        assertThat(store.all().stream().filter(a -> "Sneaky".equals(a.name())).count()).as("How many animals called Sneaky are in the store").isEqualTo(1);
    }

    @Test
    void refusesBrokenJson() {
        int before = store.all().size();
        post("""
            {"name": "Rex" "kind": "dog"}""", 400, "POST /animals without a comma");
        post("""
            {"name": "Rex", "kind": "dog", "arrivedOn": "yesterday"}""", 400, "POST /animals with arrivedOn \\"yesterday\\"");
        assertThat(store.all().size()).as("How many animals are in the store after two bad requests").isEqualTo(before);
    }
}
`,
      }],
      tests: [
        { id: 'listShowsCards', description: '`GET /animals` answers with a list of animals' },
        { id: 'noPrivateNotes', description: 'The list does not show the notes of the staff' },
        { id: 'showsOne', description: '`GET /animals/{id}` answers with one card' },
        { id: 'unknownAnimal', description: 'An unknown animal gives 404' },
        { id: 'takesNewAnimals', description: '`POST /animals` keeps every value, and answers 201 with the address and the card' },
        { id: 'weChooseTheNumber', description: 'An id in the body does not change anything' },
        { id: 'refusesBrokenJson', description: 'Broken JSON and a wrong date give 400' },
      ],
      solution: [
        {
          name: `${mainDir('shelter')}/AnimalCard.java`,
          source: `package com.example.shelter;

import java.time.LocalDate;

/** What the world may see of an animal. */
public record AnimalCard(int id, String name, String kind, LocalDate arrivedOn) {

    public static AnimalCard from(Animal animal) {
        return new AnimalCard(animal.id(), animal.name(), animal.kind(), animal.arrivedOn());
    }
}
`,
        },
        {
          name: `${mainDir('shelter')}/NewAnimal.java`,
          source: `package com.example.shelter;

import java.time.LocalDate;

/** What somebody may tell us about a new animal. The app chooses the id. */
public record NewAnimal(String name, String kind, LocalDate arrivedOn, String staffNote) {
}
`,
        },
        {
          name: `${mainDir('shelter')}/AnimalController.java`,
          source: `package com.example.shelter;

import java.net.URI;
import java.util.List;
import java.util.Optional;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/animals")
public class AnimalController {

    private final AnimalStore store;

    public AnimalController(AnimalStore store) {
        this.store = store;
    }

    @GetMapping
    public List<AnimalCard> list() {
        return store.all().stream().map(AnimalCard::from).toList();
    }

    @GetMapping("/{id}")
    public ResponseEntity<AnimalCard> one(@PathVariable int id) {
        Optional<Animal> animal = store.find(id);
        if (animal.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(AnimalCard.from(animal.get()));
    }

    @PostMapping
    public ResponseEntity<AnimalCard> add(@RequestBody NewAnimal input) {
        Animal animal = store.add(input.name(), input.kind(), input.arrivedOn(), input.staffNote());
        return ResponseEntity.created(URI.create("/animals/" + animal.id())).body(AnimalCard.from(animal));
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
      title: 'JSON at the Border',
      brief: 'Say what goes out, what comes in, and what happens when a value does not fit.',
      difficulty: 3,
      xp: 90,
      hints: ['Jackson writes every part of the object that you give back.', 'A String can be null, an int cannot.'],
      passThreshold: 0.75,
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading', prompt: 'What does this method send?', codeLanguage: 'java',
          code: `public record Room(int number, boolean free) {
}

@GetMapping("/room")
public Room room() {
    return new Room(12, true);
}`,
          options: [
            { id: 'a', text: 'Room[number=12, free=true]', feedback: 'That is what `println` would show. Spring sends JSON instead.' },
            { id: 'b', text: '{"number":"12","free":"true"}', feedback: 'Numbers, true and false have no quotes in JSON.' },
            { id: 'c', text: '{"number":12,"free":true}' },
            { id: 'd', text: '[12,true]', feedback: 'A record becomes an object with names, not a list.' },
          ],
          correct: ['c'], explanation: 'Jackson uses the names of the record. An int and a boolean are written without quotes.',
        },
        {
          id: 'q2', type: 'fill', style: 'fill-gap', prompt: 'The new member arrives as JSON in the body. Which annotation is missing?', codeLanguage: 'java',
          code: `@PostMapping("/members")
public Member add(@____ NewMember input) {
    return members.add(input.name());
}`,
          accept: ['RequestBody'], explanation: '`@RequestBody` tells Spring to read the body and turn it into a NewMember.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario', prompt: 'A team adds the part `passwordHint` to its record `Member`. The controller gives back `Member`. What happens?',
          options: [
            { id: 'a', text: 'The hint is in the answer for everybody from now on' },
            { id: 'b', text: 'Jackson leaves it out, because it is private', feedback: 'Jackson does not know what is private. It writes every part.' },
            { id: 'c', text: 'The app does not start any more', feedback: 'Everything still runs. That is what makes this mistake so easy to miss.' },
          ],
          correct: ['a'], explanation: 'With a separate record for the answer, a new part stays inside until you decide otherwise.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario', prompt: 'A method wants `NewBook(String title, int year)`. The body is `{"title": "Emma"}`. What does the sender get?',
          options: [
            { id: 'a', text: '201, and the year is 0', feedback: 'Jackson does not invent a year.' },
            { id: 'b', text: '400' },
            { id: 'c', text: '404', feedback: 'The address is known. The body is the problem.' },
            { id: 'd', text: '201, and the year is null', feedback: 'An int can never be null.' },
          ],
          correct: ['b'], explanation: 'An int needs a value. There is none, so Spring answers 400 and your method does not run.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept', prompt: 'Why does the record for a new book have no id?',
          options: [
            { id: 'a', text: 'JSON cannot contain numbers', feedback: 'It can. The year is a number too.' },
            { id: 'b', text: 'Records can have only two parts', feedback: 'A record can have as many parts as you need.' },
            { id: 'c', text: 'The app chooses the id, so the sender should not be able to' },
          ],
          correct: ['c'], explanation: 'The input record lists only what the sender may decide. If an id is sent anyway, it is ignored.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept', prompt: 'A record has a part of the type `LocalDate`. Which JSON value fits?',
          options: [
            { id: 'a', text: '"14.03.2026"', feedback: 'People write it like this in some countries. Jackson answers with an error.' },
            { id: 'b', text: '"2026-03-14"' },
            { id: 'c', text: '"14 March 2026"', feedback: 'Month names differ from language to language. The fixed form uses numbers only.' },
          ],
          correct: ['b'], explanation: 'Year, month, day, with two digits for month and day. This form is the same in the whole world.',
        },
      ],
    },
  ],
  masteryRequires: ['animal-shelter', 'quiz'],
};

/* ================================================================== */
/* spring.layers                                                        */
/* ================================================================== */

const layers: Lesson = {
  estimatedMinutes: 80,
  objectives: [
    { id: 'o1', text: 'Say which job belongs to a controller, a service and a repository.' },
    { id: 'o2', text: 'Split a class that does everything into three.' },
    { id: 'o3', text: 'Put the storage behind an interface, so that it can be replaced later.' },
    { id: 'o4', text: 'Keep shared data safe when many requests come at once.' },
    { id: 'o5', text: 'Change the shape of code without changing what it does.' },
  ],
  newTerms: [
    { term: 'layer', plain: 'A group of classes with the same kind of job. Each layer only talks to the one below it.' },
    { term: 'service', plain: 'A class that holds the rules of your app: what is allowed, and what happens.' },
    { term: 'repository', plain: 'A class that keeps and finds data. Nobody else needs to know how it does that.' },
    { term: 'refactoring', plain: 'Changing how code is built, while it keeps doing exactly the same.' },
    { term: 'thread-safe', plain: 'Works correctly when many requests use it at the same moment.' },
    { term: 'database', plain: 'A program that stores data so that it is still there after a restart.', concept: 'database' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Waiter, cook and storekeeper',
      intro: 'In a tiny snack bar, one person takes orders, cooks and fetches things from the cellar. In a good restaurant, three people do that. Each knows one job well.',
      pairs: [
        { icon: '🍽', everyday: 'The waiter talks to the guests and never cooks', idea: 'The controller: it reads requests and writes answers' },
        { icon: '🍳', everyday: 'The cook knows the recipes and never talks to guests', idea: 'The [[service]]: it knows the rules' },
        { icon: '📦', everyday: 'The storekeeper knows where everything is', idea: 'The [[repository]]: it keeps and finds the data' },
        { icon: '🚚', everyday: 'A new cellar, and the cook notices nothing', idea: 'New storage behind the same interface' },
      ],
      limits: 'People can help each other out when it gets busy. In code, a class that "just helps out" with another job is where the mess begins.',
    },
    {
      kind: 'text',
      heading: 'One class that does everything',
      body: 'Our library hands out member cards. Children under 12 may borrow 3 books, all others 10. Every name can have only one card.\n\nHere is all of it in one controller. It works! Read it, and look for the three different jobs.',
    },
    {
      kind: 'code',
      heading: 'Before',
      language: 'java',
      code: `// File: NewMember.java
public record NewMember(String name, int age) {
}
// File: Card.java
public record Card(String name, int maxBooks) {
}
// File: EverythingController.java
import java.util.concurrent.ConcurrentHashMap;

@RestController
@RequestMapping("/old-cards")
public class EverythingController {

    private final Map<String, Card> cards = new ConcurrentHashMap<>();

    @PostMapping
    public ResponseEntity<Card> join(@RequestBody NewMember input) {
        int maxBooks = input.age() < 12 ? 3 : 10;                        // a rule
        Card card = new Card(input.name(), maxBooks);
        if (cards.putIfAbsent(card.name(), card) != null) {              // storage
            return ResponseEntity.status(HttpStatus.CONFLICT).build();   // HTTP
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(card);     // HTTP
    }
}`,
      caption: '`putIfAbsent` puts the card in only if the name is free. If not, it gives back the old card instead of null. CONFLICT is the status code 409. It means: your request is fine, but it does not fit with what is already there.',
    },
    {
      kind: 'text',
      heading: 'Why is that a problem?',
      body: 'With one method, it is not. But apps grow. Soon there are twenty rules, and a [[database]] instead of the map. Then this hurts:\n\n- To test the rule for children, you must send a request.\n- A second way to join, such as a file with a whole school class, needs the same rule. Somebody copies it.\n- When the storage changes, you edit the class that also holds the rules.\n\nSo we give every job a class of its own. The classes with the same kind of job form a [[layer]].',
    },
    {
      kind: 'code',
      heading: 'Three jobs',
      language: 'text',
      code: `Controller    speaks HTTP      addresses, JSON, status codes
    |
    v
Service       knows the rules  who may join, how many books
    |
    v
Repository    keeps the data   save, find, remove`,
      caption: 'The arrows only go down. A service does not know which controller called it. A repository does not know any rules.',
    },
    {
      kind: 'text',
      heading: 'Start at the bottom: the repository',
      body: 'First we write down **what** the storage can do. That is an interface. Then we write a class that does it, for now with a map in memory.\n\nWhy two parts? The service will only know the interface. Later you write a second class that uses a database. The service stays exactly as it is.\n\n`@Repository` is one more name for `@Component`. It says what the class is for.',
    },
    {
      kind: 'code',
      heading: 'The repository',
      language: 'java',
      code: `// File: CardRepository.java
public interface CardRepository {

    /** Gives back false if this name has a card already. */
    boolean addIfNew(Card card);

    Optional<Card> find(String name);
}
// File: MemoryCardRepository.java
import java.util.concurrent.ConcurrentHashMap;

@Repository
public class MemoryCardRepository implements CardRepository {

    private final Map<String, Card> cards = new ConcurrentHashMap<>();

    @Override
    public boolean addIfNew(Card card) {
        return cards.putIfAbsent(card.name(), card) == null;
    }

    @Override
    public Optional<Card> find(String name) {
        return Optional.ofNullable(cards.get(name));
    }
}`,
      caption: '`putIfAbsent` gives back null if the name was free. So `== null` turns its answer into true (saved) or false (taken).',
    },
    {
      kind: 'code',
      heading: 'The service and the controller',
      language: 'java',
      code: `// File: CardService.java
@Service
public class CardService {

    private final CardRepository cards;

    public CardService(CardRepository cards) {
        this.cards = cards;
    }

    /** Empty if this name has a card already. */
    public Optional<Card> join(String name, int age) {
        int maxBooks = age < 12 ? 3 : 10;
        Card card = new Card(name, maxBooks);
        return cards.addIfNew(card) ? Optional.of(card) : Optional.empty();
    }
}
// File: CardController.java
@RestController
@RequestMapping("/cards")
public class CardController {

    private final CardService service;

    public CardController(CardService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<Card> join(@RequestBody NewMember input) {
        Optional<Card> card = service.join(input.name(), input.age());
        if (card.isEmpty()) {
            return ResponseEntity.status(HttpStatus.CONFLICT).build();
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(card.get());
    }
}`,
      caption: 'The service asks for a `CardRepository`. Spring looks for a bean that fits this interface, and finds `MemoryCardRepository`.',
    },
    {
      kind: 'sequence',
      heading: 'One request through all layers',
      intro: 'Mia is 9 years old and wants a card.',
      lanes: [
        { id: 'web', label: 'Sender', icon: '🌐', sub: 'a web page' },
        { id: 'c', label: 'Controller', icon: '🍽', sub: 'speaks HTTP' },
        { id: 's', label: 'Service', icon: '🍳', sub: 'knows the rules' },
        { id: 'r', label: 'Repository', icon: '📦', sub: 'keeps the data' },
      ],
      steps: [
        { from: 'web', to: 'c', label: 'POST /cards', note: 'The body says: Mia, 9 years old.' },
        { from: 'c', to: 's', label: 'join("Mia", 9)', note: 'The controller takes the values out of the JSON. From here on, there is no more HTTP.' },
        { from: 's', label: '9 < 12, so 3 books', note: 'The service uses the rule for children.' },
        { from: 's', to: 'r', label: 'addIfNew(card)', note: 'The service does not know that there is a map behind it.' },
        { from: 'r', to: 's', label: 'true', note: 'The name was free. The card is saved.' },
        { from: 's', to: 'c', label: 'the card', note: 'The service gives back a plain Java object.' },
        { from: 'c', to: 'web', label: '201 Created', note: 'The controller chooses the status code. The card goes out as JSON.', tone: 'good' },
      ],
    },
    {
      kind: 'trace',
      heading: 'The service works without the web',
      intro: 'This is plain Java, with no Spring and no request. That is the gain: you can use the rules directly, for example in a test.',
      language: 'java',
      code: `CardService service = new CardService(new MemoryCards());
System.out.println(service.join("Mia", 9));
System.out.println(service.join("Mia", 9));

record Card(String name, int maxBooks) {
}

interface CardRepository {
    boolean addIfNew(Card card);
}

class MemoryCards implements CardRepository {
    private final Map<String, Card> cards = new HashMap<>();

    public boolean addIfNew(Card card) {
        return cards.putIfAbsent(card.name(), card) == null;
    }
}

class CardService {
    private final CardRepository cards;

    CardService(CardRepository cards) {
        this.cards = cards;
    }

    Optional<Card> join(String name, int age) {
        Card card = new Card(name, age < 12 ? 3 : 10);
        return cards.addIfNew(card) ? Optional.of(card) : Optional.empty();
    }
}`,
      steps: [
        { line: 1, say: 'We make the storage and hand it to the service. In the app, Spring does this.', vars: { service: 'CardService with empty storage' } },
        { line: 28, say: 'Mia is 9, so her card allows 3 books.', vars: { service: 'CardService with empty storage', card: 'Mia, 3 books' } },
        { line: 16, say: 'The name is free. `putIfAbsent` saves the card and gives back null. So the result is true.', vars: { service: 'CardService with 1 card', card: 'Mia, 3 books' } },
        { line: 2, say: 'The service gives back the card in an Optional.', vars: { service: 'CardService with 1 card' }, out: 'Optional[Card[name=Mia, maxBooks=3]]' },
        { line: 3, say: 'The same name again. The storage says no, so the Optional is empty.', vars: { service: 'CardService with 1 card' }, out: 'Optional.empty' },
      ],
    },
    {
      kind: 'text',
      heading: 'Many requests at once',
      body: 'A repository is a bean, so all requests share it. And its map does change. You have learned that this is dangerous. So the storage in it must be [[thread-safe]].\n\nLook at what an ordinary counter does when two requests come at the same moment.',
    },
    {
      kind: 'sequence',
      heading: 'Two people, one number',
      intro: 'The app gives each card a number with `lastId = lastId + 1`. That looks like one step. But it is three: read, add, write.',
      lanes: [
        { id: 'ana', label: 'Ana', icon: '👩', sub: 'request 1' },
        { id: 'id', label: 'lastId', icon: '🔢', sub: 'starts at 5' },
        { id: 'ben', label: 'Ben', icon: '👨', sub: 'request 2' },
      ],
      steps: [
        { from: 'id', to: 'ana', label: 'it is 5', note: 'The request of Ana reads the number.' },
        { from: 'id', to: 'ben', label: 'it is 5', note: 'Before Ana writes, the request of Ben reads it too.' },
        { from: 'ana', to: 'id', label: 'now 6', note: 'Ana adds 1 and writes 6. Her card gets number 6.' },
        { from: 'ben', to: 'id', label: 'now 6', note: 'Ben also adds 1 to his 5, and writes 6.', tone: 'bad' },
        { from: 'id', label: 'two cards, one number', note: 'Both cards have number 6. One of them will replace the other in the map.', tone: 'bad' },
      ],
    },
    {
      kind: 'code',
      heading: 'One step instead of three',
      language: 'java',
      code: `import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

public class SafeSteps {

    private final AtomicInteger lastId = new AtomicInteger();
    private final Map<String, Card> cards = new ConcurrentHashMap<>();

    int nextId() {
        return lastId.incrementAndGet();       // read, add and write in one step
    }

    boolean addIfNew(Card card) {
        return cards.putIfAbsent(card.name(), card) == null;   // look and put in one step
    }

    boolean addWithGap(Card card) {            // wrong
        if (cards.containsKey(card.name())) {
            return false;
        }
        cards.put(card.name(), card);          // somebody may have been faster
        return true;
    }
}`,
      caption: 'Nobody can come between the parts of one step. `addWithGap` uses a safe map too. But between looking and putting there is a gap, and another request fits in.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'HashMap and ArrayList are not made for sharing',
      body: 'When two requests change a `HashMap` at the same moment, entries can get lost. Reading a list while another request changes it can end in an exception.\n\nIn a bean, use `ConcurrentHashMap`. And remember that memory is only for practice: when the app stops, everything is gone. A database will fix both later.',
    },
    {
      kind: 'text',
      heading: 'How does a service say no?',
      body: 'A service must not answer with 404 or 409. It does not know that there is a web. It says **what** happened, and the controller chooses the code.\n\nThere are simple ways to say it:\n\n- `Optional` for "here it is, or there is none";\n- `boolean` for "done, or not";\n- an `enum` when there are several reasons, such as `LENT`, `UNKNOWN_BOOK` and `ALREADY_LENT`.\n\nThe controller then uses `switch` to turn each reason into a status code. The next example shows that. A later lesson shows a way with exceptions.',
    },
    {
      kind: 'code',
      heading: 'From a reason to a status code',
      language: 'java',
      code: `// File: BorrowResult.java
public enum BorrowResult {
    ALLOWED, NO_CARD, TOO_MANY_BOOKS
}
// File: BorrowService.java
@Service
public class BorrowService {

    private final CardRepository cards;

    public BorrowService(CardRepository cards) {
        this.cards = cards;
    }

    public BorrowResult check(String name, int booksAtHome) {
        Optional<Card> card = cards.find(name);
        if (card.isEmpty()) {
            return BorrowResult.NO_CARD;
        }
        if (booksAtHome >= card.get().maxBooks()) {
            return BorrowResult.TOO_MANY_BOOKS;
        }
        return BorrowResult.ALLOWED;
    }
}
// File: BorrowController.java
@RestController
public class BorrowController {

    private final BorrowService service;

    public BorrowController(BorrowService service) {
        this.service = service;
    }

    @PostMapping("/borrow/{name}")
    public ResponseEntity<Void> borrow(@PathVariable String name, @RequestParam int booksAtHome) {
        return switch (service.check(name, booksAtHome)) {
            case ALLOWED -> ResponseEntity.noContent().build();
            case NO_CARD -> ResponseEntity.notFound().build();
            case TOO_MANY_BOOKS -> ResponseEntity.status(HttpStatus.CONFLICT).build();
        };
    }
}`,
      caption: 'The service names the reason. The controller has one line for each reason and picks the code. If you forget a reason in this switch, the code does not build. So nothing slips through.',
    },
    {
      kind: 'steps',
      heading: 'Split a class without breaking it',
      steps: [
        { title: 'Write down what it does now', detail: 'Send a few requests, good ones and bad ones. Note the status codes. They must be the same at the end.' },
        { title: 'Move the storage first', detail: 'Make the interface and the class with the map. Let the old controller use it. Run the app and try your requests.' },
        { title: 'Move the rules', detail: 'Make the service. The controller now asks the service instead of the repository. Try again.' },
        { title: 'Look at what is left', detail: 'The controller should only read input, call one method and choose an answer.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'insight',
      title: 'This is called refactoring',
      body: '[[refactoring|Refactoring]] means: better shape, same behavior. Go in small steps, and run the app after each one. If something breaks, you know which step did it.\n\nTests help a lot here. In the exercise below, the checks do this job for you.',
    },
    {
      kind: 'summary',
      points: [
        'The controller speaks HTTP, the service knows the rules, the repository keeps the data.',
        'Calls only go down: controller, service, repository.',
        'The service asks for an interface. So the storage can be replaced without touching the rules.',
        'Shared data needs `ConcurrentHashMap` and `AtomicInteger`, and steps that nobody can interrupt.',
        'Split code in small steps, and check after each one that it still does the same.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Giving back `ResponseEntity` from a service.', why: 'Then the rules depend on the web. A job that runs at night cannot use them well, and every test has to deal with status codes.', fix: 'Give back an object, an Optional, a boolean or an enum. The controller chooses the code.' },
    { mistake: 'Asking for `MemoryCardRepository` instead of the interface.', why: 'It works today. But when the database comes, you must change every class that asks for it.', fix: 'Use the interface as the type: `CardService(CardRepository cards)`.' },
    { mistake: 'Looking first and then saving, in two steps.', why: 'Another request may save between your two steps. This happens rarely, so you will not see it when you try it alone.', fix: 'Use one method that does both, such as `putIfAbsent`.' },
  ],
  realWorld: [
    'You will find these three layers in most Spring projects. On your first day in a new team, they tell you where to look.',
    'In small projects, a service sometimes only passes a call on. That is fine. The place for the first rule is then ready.',
    'Many big projects put classes into packages by topic, such as loans and members. All three layers of one topic then sit next to each other.',
  ],
  activities: [
    {
      kind: 'match',
      id: 'which-layer',
      title: 'Which Layer?',
      brief: 'Each card is a piece of work from a library app. Drop it on the class that should do it.',
      difficulty: 2,
      xp: 60,
      hints: ['Would this still be true if there were no web? Then it is not the job of the controller.', 'Would this change if the data moved to another place? Then it belongs to the repository.'],
      targets: [
        { id: 'c', label: 'Controller', detail: 'Speaks HTTP' },
        { id: 's', label: 'Service', detail: 'Knows the rules' },
        { id: 'r', label: 'Repository', detail: 'Keeps the data' },
      ],
      cards: [
        { id: 'c1', label: 'Answer 404 when the book is unknown', targetId: 'c', wrongFeedback: 'Status codes belong to HTTP. Only one layer speaks HTTP.' },
        { id: 'c2', label: 'A member may borrow at most 10 books', targetId: 's', wrongFeedback: 'This is a rule of the library. It is true with or without the web.' },
        { id: 'c3', label: 'Find all loans of one member in the map', targetId: 'r', wrongFeedback: 'This is about where the data is and how to find it.' },
        { id: 'c4', label: 'Read the number of the book from the address', targetId: 'c', wrongFeedback: 'Addresses are a part of HTTP.' },
        { id: 'c5', label: 'A late book costs 20 cents a day', targetId: 's', wrongFeedback: 'A price is a rule. The storage should not know it, and neither should the web part.' },
        { id: 'c6', label: 'Save a new loan', targetId: 'r', wrongFeedback: 'Keeping data is the one job of this layer.' },
      ],
    },
    {
      kind: 'java',
      id: 'bike-rental',
      title: 'Warm-Up: The Bike Rental',
      brief: 'Three small classes in plain Java: a desk, a service and a repository. The repository is finished. Connect the service to it, write its rule, and let the desk choose the codes.',
      difficulty: 2,
      xp: 60,
      hints: [
        'In the constructor, `this.bikes = bikes;` puts the repository into the field.',
        'The rule is an `if`: when `age < 14`, give back `RentResult.TOO_YOUNG`.',
        '`bikes.saveIfFree(bike, rider)` gives back false when somebody has this bike. So write `if (!bikes.saveIfFree(bike, rider))`, and give back `RentResult.TAKEN`.',
        'In the desk, both problems are a conflict: `case TAKEN -> "409";`, and the same for `TOO_YOUNG`.',
      ],
      starter: [
        {
          name: 'BikeService.java',
          source: `/** Knows the rules. There is no status code in here. */
class BikeService {
    private BikeRepository bikes;

    BikeService(BikeRepository bikes) {
        // 1. Keep the repository in the field.
    }

    RentResult rent(int bike, String rider, int age) {
        // 2. The rule: riders under 14 are TOO_YOUNG.

        // 3. Ask the repository to save the rider, if the bike is free.
        //    If it is not free, give back TAKEN.

        return RentResult.RENTED;
    }
}
`,
        },
        {
          name: 'BikeDesk.java',
          source: `/** Plays the controller: it turns each result into a status code. */
class BikeDesk {
    private final BikeService service;

    BikeDesk(BikeService service) {
        this.service = service;
    }

    String post(int bike, String rider, int age) {
        return switch (service.rent(bike, rider, age)) {
            case RENTED -> "201";
            // 4. These two did not work, so 200 is not honest. Both are a conflict.
            case TAKEN -> "200";
            case TOO_YOUNG -> "200";
        };
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'BikeService.java',
          source: `/** Knows the rules. There is no status code in here. */
class BikeService {
    private BikeRepository bikes;

    BikeService(BikeRepository bikes) {
        this.bikes = bikes;
    }

    RentResult rent(int bike, String rider, int age) {
        if (age < 14) {
            return RentResult.TOO_YOUNG;
        }
        if (!bikes.saveIfFree(bike, rider)) {
            return RentResult.TAKEN;
        }
        return RentResult.RENTED;
    }
}
`,
        },
        {
          name: 'BikeDesk.java',
          source: `/** Plays the controller: it turns each result into a status code. */
class BikeDesk {
    private final BikeService service;

    BikeDesk(BikeService service) {
        this.service = service;
    }

    String post(int bike, String rider, int age) {
        return switch (service.rent(bike, rider, age)) {
            case RENTED -> "201";
            case TAKEN -> "409";
            case TOO_YOUNG -> "409";
        };
    }
}
`,
        },
      ],
      support: [
        { name: 'RentResult.java', source: `enum RentResult {
    RENTED, TAKEN, TOO_YOUNG
}
` },
        { name: 'BikeRepository.java', source: `interface BikeRepository {

    /** Gives back false if somebody has this bike already. */
    boolean saveIfFree(int bike, String rider);
}
` },
        { name: 'MemoryBikeRepository.java', source: `import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

class MemoryBikeRepository implements BikeRepository {
    private final Map<Integer, String> riders = new ConcurrentHashMap<>();

    @Override
    public boolean saveIfFree(int bike, String rider) {
        return riders.putIfAbsent(bike, rider) == null;
    }
}
` },
        { name: 'Main.java', source: `public class Main {
    public static void main(String[] args) {
        // In a real app, Spring makes these objects and connects them.
        BikeDesk desk = new BikeDesk(new BikeService(new MemoryBikeRepository()));
        System.out.println("Ana, 30, wants bike 7: " + desk.post(7, "Ana", 30));
        System.out.println("Ben, 41, wants bike 7: " + desk.post(7, "Ben", 41));
        System.out.println("Mia, 9, wants bike 8:  " + desk.post(8, "Mia", 9));
    }
}
` },
      ],
      tests: [
        { id: 't1', description: 'The service keeps the repository it was given', assert: codeHas('BikeService.java', ['this.bikes=bikes;'], 'this.bikes = bikes; in the constructor', 'a constructor that forgets the repository') },
        { id: 't2', description: 'A rider of 13 is TOO_YOUNG, and a rider of 14 may rent', assert: '{ BikeService s = new BikeService(new MemoryBikeRepository()); return Check.same("TOO_YOUNG, then RENTED", s.rent(1, "Mia", 13) + ", then " + s.rent(1, "Tom", 14)); }' },
        { id: 't3', description: 'The second rider of the same bike gets TAKEN', assert: '{ BikeService s = new BikeService(new MemoryBikeRepository()); return Check.same("RENTED, then TAKEN", s.rent(7, "Ana", 30) + ", then " + s.rent(7, "Ben", 41)); }' },
        { id: 't4', description: 'The desk answers 201 for a free bike, and 409 for both problems', assert: '{ BikeDesk d = new BikeDesk(new BikeService(new MemoryBikeRepository())); return Check.same("201 409 409", d.post(7, "Ana", 30) + " " + d.post(7, "Ben", 41) + " " + d.post(8, "Mia", 9)); }' },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'project',
      id: 'split-the-loans',
      title: 'Split the Loans Controller',
      brief: 'One controller lends books, knows all the rules and keeps the data. Split it into three classes. From outside, nothing may change.',
      difficulty: 4,
      xp: 160,
      folder: 'spring-layers',
      hints: [
        'The interface needs four methods: `List<Loan> all()`, `Optional<Loan> find(int bookId)`, `boolean addIfFree(Loan loan)` and `boolean remove(int bookId)`.',
        'In the repository: `loans.putIfAbsent(loan.bookId(), loan) == null` is true if the book was free. `loans.remove(bookId) != null` is true if there was a loan.',
        'There are four possible ends when somebody wants a book. Make an enum for them, such as `LendResult { LENT, UNKNOWN_BOOK, STAYS_HERE, ALREADY_LENT }`.',
        'The controller asks only for `LoanService`. The service asks for `Catalogue` and `LoanRepository`.',
        'In the controller: `return switch (service.lend(loan)) { case UNKNOWN_BOOK -> ResponseEntity.notFound().build(); ... };`.',
      ],
      steps: [
        'Read `LoanController`. Run `LibraryApplication` and open `http://localhost:8080/loans`. Write `loan.json` with `{"bookId": 1, "member": "Ana"}` and send it with curl to `POST /loans`, twice. Note the two status codes.',
        'Make an interface `LoanRepository` with the methods that the storage needs. Its method for a new loan looks and saves in one step.',
        'Make a class that implements it, with `@Repository`. Move the map there and make it a `ConcurrentHashMap`.',
        'Let the controller use the repository. Run the app and try your requests again.',
        'Make a class `LoanService` with `@Service`. Move the rules there. It asks for the `LoanRepository` and the `Catalogue`. It must not use anything from HTTP, such as `ResponseEntity`.',
        'Let `LoanController` ask only for the `LoanService`. It reads the request, calls the service and chooses the status code.',
        'Try your requests one last time. Are the codes the same as in step 1? Then check the project here.',
      ],
      starter: [
        pom('library'),
        application('library'),
        {
          name: `${mainDir('library')}/Book.java`,
          source: `package com.example.library;

/** mayLeave is false for books that people can only read in the library. */
public record Book(int id, String title, boolean mayLeave) {
}
`,
        },
        {
          name: `${mainDir('library')}/Catalogue.java`,
          source: `package com.example.library;

import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Component;

/** All books of the library. You do not need to change this class. */
@Component
public class Catalogue {

    private final List<Book> books = List.of(
        new Book(1, "Emma", true),
        new Book(2, "Dune", true),
        new Book(3, "Dracula", true),
        new Book(4, "Persuasion", true),
        new Book(5, "Middlemarch", true),
        new Book(6, "The Big Encyclopedia", false));

    public Optional<Book> find(int id) {
        return books.stream().filter(book -> book.id() == id).findFirst();
    }
}
`,
        },
        {
          name: `${mainDir('library')}/Loan.java`,
          source: `package com.example.library;

/** Who has which book right now. */
public record Loan(int bookId, String member) {
}
`,
        },
        {
          name: `${mainDir('library')}/LoanController.java`,
          source: `package com.example.library;

import java.net.URI;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

// This class does three jobs. Leave only one of them here: HTTP.
@RestController
@RequestMapping("/loans")
public class LoanController {

    private final Catalogue catalogue;
    /** The number of the book leads to its loan. */
    private final Map<Integer, Loan> loans = new HashMap<>();

    public LoanController(Catalogue catalogue) {
        this.catalogue = catalogue;
    }

    @GetMapping
    public List<Loan> list() {
        return List.copyOf(loans.values());
    }

    @GetMapping("/{bookId}")
    public ResponseEntity<Loan> one(@PathVariable int bookId) {
        Loan loan = loans.get(bookId);
        if (loan == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(loan);
    }

    @PostMapping
    public ResponseEntity<Loan> lend(@RequestBody Loan loan) {
        Optional<Book> book = catalogue.find(loan.bookId());
        if (book.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        if (!book.get().mayLeave()) {
            return ResponseEntity.status(HttpStatus.CONFLICT).build();
        }
        if (loans.containsKey(loan.bookId())) {
            return ResponseEntity.status(HttpStatus.CONFLICT).build();
        }
        loans.put(loan.bookId(), loan);
        return ResponseEntity.created(URI.create("/loans/" + loan.bookId())).body(loan);
    }

    @DeleteMapping("/{bookId}")
    public ResponseEntity<Void> giveBack(@PathVariable int bookId) {
        if (loans.remove(bookId) == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.noContent().build();
    }
}
`,
        },
      ],
      checks: [{
        name: `${testDir('library')}/LayersCheck.java`,
        source: `package com.example.library;

import static org.assertj.core.api.Assertions.assertThat;

import java.lang.annotation.Annotation;
import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.concurrent.Callable;
import java.util.concurrent.ConcurrentMap;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.ApplicationContext;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Repository;
import org.springframework.stereotype.Service;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

@SpringBootTest
@AutoConfigureMockMvc
class LayersCheck {

    @Autowired
    MockMvcTester app;

    @Autowired
    ApplicationContext context;

    /* What the app does, seen from outside */

    private int statusOf(MockMvcTester.MockMvcRequestBuilder request) {
        return request.exchange().getResponse().getStatus();
    }

    private MockMvcTester.MockMvcRequestBuilder lend(int bookId, String member) {
        return app.post().uri("/loans").contentType(MediaType.APPLICATION_JSON).content("{\\"bookId\\": %d, \\"member\\": \\"%s\\"}".formatted(bookId, member));
    }

    @Test
    void lends() throws Exception {
        MvcTestResult result = lend(1, "Ana").exchange();
        assertThat(result.getResponse().getStatus()).as("The status code for POST /loans with a free book").isEqualTo(201);
        assertThat(result.getResponse().getHeader("Location")).as("The header Location").isNotNull().endsWith("/loans/1");
        assertThat(result.getResponse().getContentAsString()).as("The answer to POST /loans").contains("\\"bookId\\":1").contains("\\"member\\":\\"Ana\\"");
        MvcTestResult one = app.get().uri("/loans/1").exchange();
        assertThat(one.getResponse().getStatus()).as("The status code for GET /loans/1 after lending book 1").isEqualTo(200);
        assertThat(one.getResponse().getContentAsString()).as("The answer to GET /loans/1").contains("\\"member\\":\\"Ana\\"");
        MvcTestResult all = app.get().uri("/loans").exchange();
        assertThat(all.getResponse().getStatus()).as("The status code for GET /loans").isEqualTo(200);
        assertThat(all.getResponse().getContentAsString()).as("The answer to GET /loans").startsWith("[").contains("\\"member\\":\\"Ana\\"");
    }

    @Test
    void saysNo() throws Exception {
        assertThat(statusOf(lend(99, "Ana"))).as("The status code for lending book 99, which does not exist").isEqualTo(404);
        assertThat(statusOf(lend(6, "Ana"))).as("The status code for lending book 6, which stays in the library").isEqualTo(409);
        assertThat(statusOf(lend(2, "Ana"))).as("The status code for lending book 2").isEqualTo(201);
        assertThat(statusOf(lend(2, "Ben"))).as("The status code for lending book 2 again").isEqualTo(409);
        assertThat(app.get().uri("/loans/2").exchange().getResponse().getContentAsString()).as("The answer to GET /loans/2: the first member keeps the book").contains("\\"member\\":\\"Ana\\"");
        assertThat(statusOf(app.get().uri("/loans/6"))).as("The status code for GET /loans/6, a book that nobody has").isEqualTo(404);
    }

    @Test
    void takesBack() {
        assertThat(statusOf(app.delete().uri("/loans/3"))).as("The status code for DELETE /loans/3 before anybody has the book").isEqualTo(404);
        assertThat(statusOf(lend(3, "Ana"))).as("The status code for lending book 3").isEqualTo(201);
        assertThat(statusOf(app.delete().uri("/loans/3"))).as("The status code for DELETE /loans/3").isEqualTo(204);
        assertThat(statusOf(lend(3, "Ben"))).as("The status code for lending book 3 after it came back").isEqualTo(201);
    }

    @Test
    void onlyOneGetsIt() throws Exception {
        repositoryKeepsTheData();
        try (var people = Executors.newFixedThreadPool(8)) {
            for (int round = 1; round <= 100; round++) {
                List<Callable<Integer>> wishes = new ArrayList<>();
                for (int i = 0; i < 8; i++) {
                    String member = "Member " + i;
                    wishes.add(() -> statusOf(lend(4, member)));
                }
                List<Integer> codes = new ArrayList<>();
                for (Future<Integer> code : people.invokeAll(wishes)) codes.add(code.get());
                assertThat(codes.stream().filter(c -> c == 201).count()).withFailMessage("8 members asked for book 4 at the same moment. Exactly one should get 201, and the others 409, but the codes were %s.", codes).isEqualTo(1);
                assertThat(statusOf(app.delete().uri("/loans/4"))).as("The status code for DELETE /loans/4").isEqualTo(204);
            }
        }
    }

    /* How it is built */

    /** The one bean of this project with the annotation. */
    private Object the(Class<? extends Annotation> annotation) {
        List<Object> found = context.getBeansWithAnnotation(annotation).values().stream().filter(b -> b.getClass().getPackageName().startsWith("com.example.library")).toList();
        assertThat(found.size()).withFailMessage("Your project has %s classes with @%s, but there should be 1.", found.size(), annotation.getSimpleName()).isEqualTo(1);
        return found.getFirst();
    }

    private static List<Field> fields(Object bean) {
        return Arrays.stream(bean.getClass().getDeclaredFields()).filter(f -> !Modifier.isStatic(f.getModifiers())).peek(f -> f.setAccessible(true)).toList();
    }

    private static void keepsNoData(Object bean) throws IllegalAccessException {
        for (Field field : fields(bean)) {
            Object value = field.get(bean);
            assertThat(value instanceof Map || value instanceof Collection).withFailMessage("%s still keeps data in the field \\"%s\\". That is the job of the repository.", bean.getClass().getSimpleName(), field.getName()).isFalse();
        }
    }

    @Test
    void repositoryKeepsTheData() throws IllegalAccessException {
        Object repository = the(Repository.class);
        String name = repository.getClass().getSimpleName();
        assertThat(LoanController.class.isInstance(repository)).withFailMessage("LoanController itself has @Repository. Make a class of its own for the data.").isFalse();
        assertThat(Arrays.stream(repository.getClass().getInterfaces()).anyMatch(i -> i.getPackageName().startsWith("com.example.library"))).withFailMessage("%s has @Repository, but it does not implement an interface of your project.", name).isTrue();
        boolean guarded = Arrays.stream(repository.getClass().getDeclaredMethods()).map(Method::getModifiers).anyMatch(Modifier::isSynchronized);
        for (Field field : fields(repository)) {
            Object value = field.get(repository);
            boolean unsafe = value instanceof Map && !(value instanceof ConcurrentMap) && !value.getClass().getName().contains("Synchronized");
            assertThat(unsafe && !guarded).withFailMessage("The field \\"%s\\" in %s is a %s. Many requests share it, so make it a ConcurrentHashMap.", field.getName(), name, value == null ? "" : value.getClass().getSimpleName()).isFalse();
        }
    }

    @Test
    void serviceKnowsTheRules() throws IllegalAccessException {
        Object service = the(Service.class);
        Object repository = the(Repository.class);
        String name = service.getClass().getSimpleName();
        keepsNoData(service);
        Field storage = null;
        for (Field field : fields(service)) if (field.get(service) == repository) storage = field;
        assertThat(storage).withFailMessage("%s does not use the repository. Ask for it in the constructor, and keep it in a field.", name).isNotNull();
        assertThat(storage.getType().isInterface()).withFailMessage("%s asks for the class %s. Ask for the interface instead.", name, storage.getType().getSimpleName()).isTrue();
        for (Method method : service.getClass().getDeclaredMethods()) {
            List<Class<?>> types = new ArrayList<>(List.of(method.getParameterTypes()));
            types.add(method.getReturnType());
            for (Class<?> type : types) {
                assertThat(type.getName().startsWith("org.springframework.http.")).withFailMessage("The method \\"%s\\" in %s uses %s. That belongs to HTTP, so it is the job of the controller.", method.getName(), name, type.getSimpleName()).isFalse();
            }
        }
    }

    @Test
    void controllerSpeaksHttp() throws IllegalAccessException {
        Object controller = context.getBean(LoanController.class);
        keepsNoData(controller);
        Object service = the(Service.class);
        Object repository = the(Repository.class);
        boolean asksService = false;
        for (Field field : fields(controller)) {
            Object value = field.get(controller);
            if (value == service) asksService = true;
            assertThat(value != repository && !(value instanceof Catalogue)).withFailMessage("LoanController still uses the field \\"%s\\". It should only ask the service.", field.getName()).isTrue();
        }
        assertThat(asksService).withFailMessage("LoanController does not use the class with @Service. Ask for it in the constructor, and keep it in a field.").isTrue();
    }
}
`,
      }],
      tests: [
        { id: 'lends', description: 'Lending a free book still answers 201, and the loan can be found' },
        { id: 'saysNo', description: 'An unknown book gives 404. A lent book, or one that stays here, gives 409' },
        { id: 'takesBack', description: 'A book can be given back (204) and lent again' },
        { id: 'repositoryKeepsTheData', description: 'One class with `@Repository` implements an interface and keeps the data safely' },
        { id: 'serviceKnowsTheRules', description: 'One class with `@Service` asks for the interface and knows nothing about HTTP' },
        { id: 'controllerSpeaksHttp', description: '`LoanController` keeps no data and asks only the service' },
        { id: 'onlyOneGetsIt', description: 'When 8 members ask for one book at once, only one gets it' },
      ],
      solution: [
        {
          name: `${mainDir('library')}/LoanRepository.java`,
          source: `package com.example.library;

import java.util.List;
import java.util.Optional;

public interface LoanRepository {

    List<Loan> all();

    Optional<Loan> find(int bookId);

    /** Gives back false if somebody has this book already. */
    boolean addIfFree(Loan loan);

    /** Gives back false if nobody had this book. */
    boolean remove(int bookId);
}
`,
        },
        {
          name: `${mainDir('library')}/MemoryLoanRepository.java`,
          source: `package com.example.library;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Repository;

@Repository
public class MemoryLoanRepository implements LoanRepository {

    /** The number of the book leads to its loan. */
    private final Map<Integer, Loan> loans = new ConcurrentHashMap<>();

    @Override
    public List<Loan> all() {
        return List.copyOf(loans.values());
    }

    @Override
    public Optional<Loan> find(int bookId) {
        return Optional.ofNullable(loans.get(bookId));
    }

    @Override
    public boolean addIfFree(Loan loan) {
        return loans.putIfAbsent(loan.bookId(), loan) == null;
    }

    @Override
    public boolean remove(int bookId) {
        return loans.remove(bookId) != null;
    }
}
`,
        },
        {
          name: `${mainDir('library')}/LendResult.java`,
          source: `package com.example.library;

/** What can happen when somebody wants to borrow a book. */
public enum LendResult {
    LENT, UNKNOWN_BOOK, STAYS_HERE, ALREADY_LENT
}
`,
        },
        {
          name: `${mainDir('library')}/LoanService.java`,
          source: `package com.example.library;

import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Service;

@Service
public class LoanService {

    private final Catalogue catalogue;
    private final LoanRepository loans;

    public LoanService(Catalogue catalogue, LoanRepository loans) {
        this.catalogue = catalogue;
        this.loans = loans;
    }

    public List<Loan> all() {
        return loans.all();
    }

    public Optional<Loan> find(int bookId) {
        return loans.find(bookId);
    }

    public LendResult lend(Loan loan) {
        Optional<Book> book = catalogue.find(loan.bookId());
        if (book.isEmpty()) {
            return LendResult.UNKNOWN_BOOK;
        }
        if (!book.get().mayLeave()) {
            return LendResult.STAYS_HERE;
        }
        return loans.addIfFree(loan) ? LendResult.LENT : LendResult.ALREADY_LENT;
    }

    /** Gives back false if nobody had this book. */
    public boolean giveBack(int bookId) {
        return loans.remove(bookId);
    }
}
`,
        },
        {
          name: `${mainDir('library')}/LoanController.java`,
          source: `package com.example.library;

import java.net.URI;
import java.util.List;
import java.util.Optional;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/loans")
public class LoanController {

    private final LoanService service;

    public LoanController(LoanService service) {
        this.service = service;
    }

    @GetMapping
    public List<Loan> list() {
        return service.all();
    }

    @GetMapping("/{bookId}")
    public ResponseEntity<Loan> one(@PathVariable int bookId) {
        Optional<Loan> loan = service.find(bookId);
        if (loan.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(loan.get());
    }

    @PostMapping
    public ResponseEntity<Loan> lend(@RequestBody Loan loan) {
        return switch (service.lend(loan)) {
            case LENT -> ResponseEntity.created(URI.create("/loans/" + loan.bookId())).body(loan);
            case UNKNOWN_BOOK -> ResponseEntity.notFound().build();
            case STAYS_HERE, ALREADY_LENT -> ResponseEntity.status(HttpStatus.CONFLICT).build();
        };
    }

    @DeleteMapping("/{bookId}")
    public ResponseEntity<Void> giveBack(@PathVariable int bookId) {
        if (service.giveBack(bookId)) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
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
      title: 'Every Class Has One Job',
      brief: 'Find the right place for each piece of code, and spot what is not safe.',
      difficulty: 3,
      xp: 90,
      hints: ['Only the controller knows about HTTP.', 'Two steps leave a gap. One step does not.'],
      passThreshold: 0.75,
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario', prompt: 'The library decides that members over 65 may borrow 15 books. Which class changes?',
          options: [
            { id: 'a', text: 'The controller, because the age comes with the request', feedback: 'The controller only hands the age on. It does not decide.' },
            { id: 'b', text: 'The service, because this is a rule' },
            { id: 'c', text: 'The repository, because the number is saved there', feedback: 'The repository saves what it is given. It does not know why it is 15.' },
          ],
          correct: ['b'], explanation: 'Rules live in the service. The other two layers stay as they are.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading', prompt: 'What is wrong with this service?', codeLanguage: 'java',
          code: `@Service
public class BookService {
    private final BookRepository books;

    public BookService(BookRepository books) {
        this.books = books;
    }

    public ResponseEntity<Book> find(int id) {
        Optional<Book> book = books.find(id);
        if (book.isEmpty()) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(book.get());
    }
}`,
          options: [
            { id: 'a', text: 'It asks for a repository in the constructor', feedback: 'That is just right.' },
            { id: 'b', text: 'It has only one method', feedback: 'A small service is fine.' },
            { id: 'c', text: 'It must be a `@Component`', feedback: '`@Service` is a `@Component` with a clearer name.' },
            { id: 'd', text: 'It speaks HTTP, which is the job of the controller' },
          ],
          correct: ['d'], explanation: 'Give back the Optional. Then the controller decides that an empty one means 404.',
        },
        {
          id: 'q3', type: 'choice', style: 'concept', prompt: 'Why does the service ask for the interface `CardRepository`, and not for `MemoryCardRepository`?',
          options: [
            { id: 'a', text: 'The storage can then be replaced without changing the service' },
            { id: 'b', text: 'Spring cannot hand over a class, only an interface', feedback: 'It can hand over both. In the lesson about beans, you asked for classes.' },
            { id: 'c', text: 'An interface is faster', feedback: 'There is no difference that you would notice.' },
          ],
          correct: ['a'], explanation: 'The interface says what the storage can do. Who does it, and how, may change.',
        },
        {
          id: 'q4', type: 'choice', style: 'code-reading', prompt: 'Two requests want seat 7 at the same moment. What can happen?', codeLanguage: 'java',
          code: `private final Map<Integer, String> seats = new ConcurrentHashMap<>();

public boolean book(int seat, String guest) {
    if (seats.containsKey(seat)) {
        return false;
    }
    seats.put(seat, guest);
    return true;
}`,
          options: [
            { id: 'a', text: 'Nothing bad, because the map is a ConcurrentHashMap', feedback: 'Each single call is safe. But there are two calls, with a gap between them.' },
            { id: 'b', text: 'One of them gets an exception', feedback: 'There is no exception. That makes it worse: nobody notices.' },
            { id: 'c', text: 'Both are told that they have the seat' },
          ],
          correct: ['c'], explanation: 'Both can see a free seat before one of them puts a name there. `putIfAbsent` looks and puts in one step.',
        },
        {
          id: 'q5', type: 'fill', style: 'fill-gap', prompt: 'This class keeps the data. Which annotation says so?', codeLanguage: 'java',
          code: `@____
public class MemoryBookRepository implements BookRepository {
    private final Map<Integer, Book> books = new ConcurrentHashMap<>();
}`,
          accept: ['Repository'], explanation: '`@Repository` makes a bean, like `@Component`. The name tells people what the class is for.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept', prompt: 'You split a big class into three. What must be true at the end?',
          options: [
            { id: 'a', text: 'The app has at least one new feature', feedback: 'New features come before or after, not at the same time.' },
            { id: 'b', text: 'The same requests get the same answers as before' },
            { id: 'c', text: 'The code is shorter', feedback: 'Often it is a little longer. But each part is easier to understand.' },
          ],
          correct: ['b'], explanation: 'This is refactoring: a better shape, but the same behavior.',
        },
      ],
    },
  ],
  masteryRequires: ['split-the-loans', 'quiz'],
};

export const springStartLessons: Record<string, Lesson> = {
  'spring.create-project': createProject,
  'spring.beans': beans,
  'spring.controllers': controllers,
  'spring.json': json,
  'spring.layers': layers,
};
