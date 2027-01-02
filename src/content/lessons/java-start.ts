import type { Lesson } from '../types';
import { codeHas, printsLine } from './java-kit';

/**
 * Lessons for: java.setup, java.first-program, java.variables, java.text-input, java.flow, java.methods.
 *
 * Written for complete beginners (docs/product/content-style-guide.md, "Java lessons").
 * npm run check:java runs every program here with a real JDK.
 */

/* ================================================================== */
/* java.setup                                                           */
/* ================================================================== */

const setup: Lesson = {
  estimatedMinutes: 35,
  objectives: [
    { id: 'o1', text: 'Say what the JDK is and why you need it.' },
    { id: 'o2', text: 'Check whether your computer has Java, and which version.' },
    { id: 'o3', text: 'Install JDK 25 on Windows or on a Mac.' },
    { id: 'o4', text: 'Fix a "not found" or "wrong version" answer after an install.' },
  ],
  newTerms: [
    { term: 'JDK', plain: 'The Java Development Kit: a set of free tools that builds and runs Java programs.' },
    { term: 'JRE', plain: 'The Java Runtime Environment: a smaller set that only runs programs. It cannot build new ones.' },
    { term: 'javac', plain: 'The tool in the JDK that builds your code: it turns the text you write into something Java can run. The c stands for compiler, the word for such a tool.', concept: 'compilation' },
    { term: 'Temurin', plain: 'A free JDK made by a group called Adoptium. It is the one these steps install.' },
    { term: 'IntelliJ IDEA', plain: 'A code editor made for Java. Many Java teams use it. Its free features are enough to learn with.' },
    { term: 'environment variable', plain: 'A named setting that your computer hands to every program it starts.', concept: 'env-vars' },
    { term: 'JAVA_HOME', plain: 'A setting that tells other tools which folder your JDK is in.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A kitchen or only a plate',
      intro: 'You can eat a meal with a plate and a fork. To cook one, you need a kitchen.',
      pairs: [
        { icon: '🍽️', everyday: 'A plate and a fork: enough to eat', idea: 'The [[JRE]]: enough to run a finished Java program' },
        { icon: '🍳', everyday: 'A whole kitchen: enough to cook and to eat', idea: 'The [[JDK]]: enough to build programs and to run them' },
        { icon: '🔪', everyday: 'The knife that turns food into a dish', idea: '[[javac]]: it turns your code into something Java can run' },
        { icon: '📅', everyday: 'An old kitchen that cannot use new recipes', idea: 'An old version of Java that does not know newer code' },
      ],
      limits: 'You can cook with an old kitchen most of the time. An old JDK refuses newer code completely.',
    },
    {
      kind: 'text',
      heading: 'What you need, and why',
      body: 'JavaScript came with your browser. Java does not, so you install it once.\n\nThe download you need is called the [[JDK]]. It holds two important tools:\n\n- `javac` builds your code: it turns your text into a form that Java can run;\n- `java` runs what was built.\n\nIn JavaScript you never saw the first step. In Java it is a step of its own, and the next lesson shows it slowly.\n\nThis app also uses your JDK. The Java labs in the next lessons are real programs, and they run on your own computer.',
    },
    {
      kind: 'text',
      heading: 'Do you have it already?',
      body: 'Maybe. Some computers come with Java, and some programs install it.\n\nThe exercise called **Check This Computer** finds out for you. It is right below this lesson, and you can do it now. If Java is missing, it shows you the steps.\n\nYou can also ask in a terminal, the same way you check any other tool.',
    },
    {
      kind: 'code',
      heading: 'Ask in a terminal',
      language: 'shell',
      code: 'java --version     # can this computer run Java?\njavac --version    # can it build Java?',
      caption: 'You need both answers. Only the JDK has javac.',
    },
    {
      kind: 'code',
      heading: 'What a good answer looks like',
      language: 'text',
      code: '> java --version\nopenjdk 25.0.5 2026-10-20 LTS\n> javac --version\njavac 25.0.5',
      caption: 'The first number matters. Here it is 25. These lessons need 25 or higher. Your other numbers may differ, and more lines may follow.',
    },
    {
      kind: 'pipeline',
      heading: 'Which of the four answers did you get?',
      intro: 'Step through the four things that can happen, and what each one means.',
      stages: [
        { name: 'Both answer with 25 or higher', detail: 'You are ready. There is nothing to install.', view: 'java   25\njavac  25' },
        { name: 'Both answer with a lower number', detail: 'You have an old JDK. Install version 25 next to it. You do not have to remove the old one.', view: 'java   17\njavac  17' },
        { name: 'Only java answers', detail: 'You have a JRE. It runs programs, but it cannot build yours. Install the JDK.', view: 'java   25\njavac  not found' },
        { name: 'Neither answers', detail: 'Java is not installed, or the terminal does not know where it is. Install the JDK.', view: 'java   not found\njavac  not found' },
      ],
    },
    {
      kind: 'steps',
      heading: 'Install it on Windows',
      steps: [
        { title: 'Open adoptium.net', detail: 'This is the official page of [[Temurin]], a free JDK. The exercise below has a button that opens it.' },
        { title: 'Choose JDK 25, Windows, x64', detail: 'Pick JDK, not JRE. x64 is the kind of chip in most Windows computers. Then download the file that ends in .msi.' },
        { title: 'Open the file', detail: 'Press Next until it is finished. The suggested choices are fine. They also add Java to your PATH.' },
        { title: 'Turn on JAVA_HOME if you see it', detail: 'The installer has an option called "Set JAVA_HOME variable". Some tools you meet later look for it.' },
        { title: 'Open a new terminal', detail: 'Type `java --version`. An old window still has the old PATH.' },
      ],
    },
    {
      kind: 'steps',
      heading: 'Install it on a Mac',
      steps: [
        { title: 'Find out which chip you have', detail: 'Click the Apple menu, then About This Mac. It says either Apple M and a number, or Intel.' },
        { title: 'Open adoptium.net', detail: 'Choose JDK 25 and macOS. Pick aarch64 for an Apple chip, or x64 for Intel.' },
        { title: 'Open the .pkg file', detail: 'Press Continue until it is finished. Your Mac may ask for your password.' },
        { title: 'Open a new terminal', detail: 'Type `java --version` to see that it worked.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Why there are so many Javas',
      body: 'Oracle, Microsoft, Amazon and others all offer a JDK. They are built from the same free source code, so your programs behave the same.\n\nAny of them works here, as long as the version is 25 or higher. We suggest 25 because it is an LTS version: it gets repairs for years.',
    },
    {
      kind: 'code',
      heading: 'What "not found" looks like',
      language: 'text',
      code: 'Windows (PowerShell):\njavac : The term \'javac\' is not recognized as the name of a cmdlet, ...\n\nMac:\nThe operation couldn\'t be completed. Unable to locate a Java Runtime.',
      caption: 'The words differ, but both mean the same: the computer did not find this tool.',
    },
    {
      kind: 'steps',
      heading: 'Fixing "not found" after the install',
      steps: [
        { title: 'Open a new terminal', detail: 'The old window still has the old PATH. This fixes most cases.' },
        { title: 'Try both tools', detail: 'Does `java` answer, but `javac` does not? Then you have a JRE. Download the JDK.' },
        { title: 'Run the installer again', detail: 'On Windows, the installer has an option called "Add to PATH". Make sure that it is turned on.' },
        { title: 'Restart the computer', detail: 'Your editor and its terminal may still be using the old PATH. After a restart, every program has the new one.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Still the old version?',
      body: 'You may have two Javas. The terminal uses the first one it finds on the PATH.\n\nOn Windows, `where.exe java` lists them in order. On a Mac, `/usr/libexec/java_home -V` lists every JDK.\n\nThis app looks through the usual folders and picks the newest JDK by itself.',
    },
    {
      kind: 'text',
      heading: 'An editor for Java',
      body: 'The labs in this app have their own editor, so you can start right away. For your own Java projects, choose one of these:\n\n- **VS Code**, which you already have. On its left side, click the picture with four squares. Search there for "Extension Pack for Java" by Microsoft, and install it.\n- **[[IntelliJ IDEA]]**, from jetbrains.com/idea. It is made for Java, and it is what many Java teams use. You do not need to pay for it.\n\nBoth underline mistakes while you type. That helps a lot in Java.',
    },
    {
      kind: 'text',
      heading: 'One setting to remember: JAVA_HOME',
      body: 'Some Java tools do not search the PATH. They read a setting called [[JAVA_HOME]], which holds the folder of your JDK.\n\nA setting like this is called an [[environment variable]]. You do not need it yet. If a tool ever says "JAVA_HOME is not set", you know what it is asking for.',
    },
    {
      kind: 'summary',
      points: [
        'The JDK is the full set of tools: it builds and runs Java programs.',
        'A JRE only runs programs, so it is not enough for learning.',
        'Check with java --version and javac --version. You need 25 or higher.',
        'Install it from adoptium.net, then open a new terminal.',
        'JAVA_HOME tells other tools which folder your JDK is in.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Downloading the JRE because it is smaller.', why: 'It has no javac, so it cannot build the programs you write.', fix: 'Choose the download that says JDK.' },
    { mistake: 'Typing `java -version` in a window that was open during the install.', why: 'That window still has the old PATH.', fix: 'Close it and open a new one.' },
    { mistake: 'Thinking that Java and JavaScript are the same.', why: 'The names are alike, but they are two different languages with different tools.', fix: 'Say Java and JavaScript in full, and search for "Java" with the version number.' },
  ],
  realWorld: [
    'Teams write down the exact JDK version a project needs, so that everyone builds it the same way.',
    'Many developers have three or four JDKs side by side, one for each project they look after.',
    'Large banks, shops and airlines run a big part of their systems on Java.',
  ],
  activities: [
    {
      kind: 'java-setup',
      id: 'check',
      title: 'Check This Computer',
      brief: 'Let the app look for Java. If it is missing, install it with the steps on the page. Then run a first program.',
      difficulty: 1,
      xp: 60,
      hints: [],
    },
    {
      kind: 'match',
      id: 'what-to-do',
      title: 'What Would You Do?',
      brief: 'Each card is what a terminal answered. Drop it on the right next step.',
      difficulty: 2,
      xp: 60,
      hints: ['Look at the first number of the version.', 'If javac is missing, the computer can run Java but not build it.'],
      targets: [
        { id: 'ready', label: 'Start learning', detail: 'Nothing to install' },
        { id: 'install', label: 'Install JDK 25', detail: 'Something is missing or too old' },
        { id: 'terminal', label: 'Open a new terminal', detail: 'The install is fine' },
      ],
      cards: [
        { id: 'c1', label: 'java and javac both say 25', targetId: 'ready', wrongFeedback: 'Both tools are there, and 25 is new enough.' },
        { id: 'c2', label: 'java and javac both say 17', targetId: 'install', wrongFeedback: '17 is lower than 25, so newer code would not build.' },
        { id: 'c3', label: 'java says 25, javac is not found', targetId: 'install', wrongFeedback: 'Without javac this is only a JRE. You need the JDK.' },
        { id: 'c4', label: 'You just finished the install, and this old window says "not found"', targetId: 'terminal', wrongFeedback: 'The window opened before the install, so it has the old PATH.' },
        { id: 'c5', label: 'java and javac both say 26', targetId: 'ready', wrongFeedback: 'A higher number is fine. You need 25 or newer.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'quiz',
      title: 'Ready for Java?',
      brief: 'Check that you know what you installed and why.',
      difficulty: 2,
      xp: 80,
      hints: ['Think of the kitchen and the plate.'],
      passThreshold: 0.75,
      questions: [
        {
          id: 'q1', type: 'choice', style: 'concept', prompt: 'What can a JDK do that a JRE cannot?',
          options: [
            { id: 'a', text: 'Build programs from your code' },
            { id: 'b', text: 'Run programs', feedback: 'Both can run programs.' },
            { id: 'c', text: 'Run JavaScript', feedback: 'Neither does that. JavaScript is a different language.' },
          ],
          correct: ['a'], explanation: 'The JDK has javac, which builds your code. The JRE only runs what is already built.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario', prompt: 'A friend installed JDK 25, but `java --version` still says 17. What is the most likely reason?',
          options: [
            { id: 'a', text: 'The terminal finds the old Java first, or it was opened before the install' },
            { id: 'b', text: 'JDK 25 cannot be used next to JDK 17', feedback: 'Several JDKs can live side by side.' },
            { id: 'c', text: 'The computer has to be bought new', feedback: 'The computer is fine. It is about which folder is found first.' },
          ],
          correct: ['a'], explanation: 'The terminal uses the first Java on its PATH, and it reads the PATH when it opens.',
        },
        {
          id: 'q3', type: 'fill', style: 'fill-gap', prompt: 'Which command asks for the version of the tool that builds Java code? Type the whole command.',
          accept: ['javac --version', 'javac -version'], explanation: 'javac is the building tool. `java --version` asks the tool that runs programs.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept', prompt: 'What does JAVA_HOME hold?',
          options: [
            { id: 'a', text: 'The folder where your JDK is' },
            { id: 'b', text: 'The folder where your projects are', feedback: 'Your projects can be anywhere.' },
            { id: 'c', text: 'The version number of Java', feedback: 'It is a folder. The version is only sometimes part of its name.' },
          ],
          correct: ['a'], explanation: 'Some tools read this setting to find the JDK.',
        },
      ],
    },
  ],
  masteryRequires: ['check', 'quiz'],
};

/* ================================================================== */
/* java.first-program                                                   */
/* ================================================================== */

const firstProgram: Lesson = {
  estimatedMinutes: 40,
  objectives: [
    { id: 'o1', text: 'Explain what each line of a small Java program is for.' },
    { id: 'o2', text: 'Print lines of text and numbers.' },
    { id: 'o3', text: 'Describe the two steps from code to a running program.' },
    { id: 'o4', text: 'Read a message from the compiler and fix the mistake it points at.' },
  ],
  newTerms: [
    { term: 'class', plain: 'A named block that holds Java code. All your code lives inside one.' },
    { term: 'method', plain: 'Java\'s word for a function. It always belongs to a class.' },
    { term: 'main method', plain: 'The method where a Java program starts.' },
    { term: 'compiler', plain: 'The tool that checks your whole program and turns it into bytecode. In Java it is `javac`.', concept: 'compilation' },
    { term: 'bytecode', plain: 'The built form of your program. The JVM reads it, not you.', concept: 'compilation' },
    { term: 'JVM', plain: 'The Java Virtual Machine: the program that runs bytecode on your computer.' },
    { term: 'statement', plain: 'One complete instruction. In Java it ends with a semicolon.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A play in a theatre',
      intro: 'A play needs a theatre, a script and an opening scene. A Java program is set up in the same way.',
      pairs: [
        { icon: '🎭', everyday: 'The theatre with its name over the door', idea: 'The [[class]]: a named place for your code' },
        { icon: '🎬', everyday: 'The opening scene, where every show starts', idea: 'The [[main method]]: where every program starts' },
        { icon: '📜', everyday: 'One line of the script', idea: 'One [[statement]]: a single instruction' },
        { icon: '🧐', everyday: 'The director who reads the whole script before opening night', idea: 'The [[compiler]]: it checks all your code before anything runs' },
      ],
      limits: 'Actors can save a scene when someone forgets a line. The compiler never guesses: one mistake, and there is no show.',
    },
    {
      kind: 'code',
      heading: 'The whole program',
      language: 'java',
      code: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, Java!");\n    }\n}',
      caption: 'Five lines to print one line of text. It looks like a lot, but the outer lines are the same in every program.',
    },
    {
      kind: 'steps',
      heading: 'What each part is for',
      steps: [
        { title: '`public class Main {`', detail: 'Starts a [[class]] with the name Main. The file must have the same name: Main.java.' },
        { title: '`public static void main(String[] args) {`', detail: 'Starts the [[main method]]. Java looks for exactly this line, so copy it as it is. Later lessons explain each word.' },
        { title: '`System.out.println(...);`', detail: 'Prints one line, like `console.log` in JavaScript.' },
        { title: 'The two closing braces', detail: 'The first one ends the method. The second one ends the class.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Capital letters matter',
      body: 'Java sees `System` and `system` as two different names. The same goes for `String` and `string`.\n\nClass names start with a capital letter. Method names start with a small one.',
    },
    {
      kind: 'code',
      heading: 'Printing',
      language: 'java',
      code: 'System.out.println("Tickets");      // text goes in double quotes\nSystem.out.println(3 + 4);          // a sum: prints 7\nSystem.out.println("Seats: " + 12); // + glues text and a number\nSystem.out.print("no new ");        // print stays on the same line\nSystem.out.println("line");',
      caption: 'Every statement ends with a semicolon. In Java it is never optional. Two slashes start a comment, as in JavaScript.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Where do these lines go?',
      body: 'The example above leaves out the class and the main method. Most short examples in these lessons do that.\n\nWhen you try one yourself, put its lines inside main, between the two inner braces.',
    },
    {
      kind: 'code',
      heading: 'Text first, then a sum',
      language: 'java',
      code: 'System.out.println("Chairs: " + 5 + 3);     // Chairs: 53\nSystem.out.println("Chairs: " + (5 + 3));   // Chairs: 8\nSystem.out.println(5 + 3 + " chairs");      // 8 chairs\nSystem.out.println("Legs: " + 8 * 4);       // Legs: 32',
      caption: 'Java goes from left to right. After a text, + glues. Round brackets are worked out first, so put a sum inside them. Times and divide also come before +, as in maths.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Single quotes are not text',
      body: 'JavaScript accepts both kinds of quotes. In Java, text always has double quotes.\n\nSingle quotes hold exactly one character, such as `\'A\'`.',
    },
    {
      kind: 'pipeline',
      heading: 'From your code to a running program',
      intro: 'Java works in two steps: first build, then run. Pressing Run in a lab does both.',
      stages: [
        { name: 'You write Main.java', detail: 'This is plain text. Only people and the compiler read it.', view: 'Main.java\n  System.out.println("Hi");' },
        { name: 'The compiler checks it', detail: 'javac reads the whole file. If it finds a mistake, it stops here, and nothing runs.', view: 'javac Main.java' },
        { name: 'It writes Main.class', detail: 'This file holds bytecode. It is the same on Windows, on a Mac and everywhere else.', view: 'Main.java  -->  Main.class' },
        { name: 'The JVM runs it', detail: 'The java command starts the JVM. The JVM finds the main method and follows it.', view: 'java Main' },
        { name: 'You see the result', detail: 'The text appears in the terminal.', view: 'Hi' },
      ],
    },
    {
      kind: 'trace',
      heading: 'One statement after another',
      intro: 'Watch the program start in main and go down line by line.',
      language: 'java',
      code: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Doors open");\n        System.out.print("Seats left: ");\n        System.out.println(50 - 8);\n        System.out.println("Row " + 1 + 2);\n    }\n}',
      steps: [
        { line: 2, say: 'The JVM looks for the main method and starts there.' },
        { line: 3, say: 'Print one line.', out: 'Doors open' },
        { line: 4, say: '`print` leaves the cursor on the same line, so the next text continues there. You see "Seats left: " now.' },
        { line: 5, say: 'Java works out the sum first, then prints 42. It lands on the line that was started before.', out: 'Seats left: 42' },
        { line: 6, say: 'Java reads from left to right. The text comes first, so each number is glued on as text.', out: 'Row 12' },
        { line: 7, say: 'main ends here, and so does the program.' },
      ],
    },
    {
      kind: 'code',
      heading: 'A mistake: this program does not build',
      language: 'java',
      code: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello")\n    }\n}',
      caption: 'This does not build. The semicolon at the end of line 3 is missing.',
    },
    {
      kind: 'code',
      heading: 'What the compiler answers',
      language: 'text',
      code: 'Main.java:3: error: \';\' expected\n        System.out.println("Hello")\n                                   ^\n1 error',
      caption: 'It names the file, the line and what it expected. The small arrow points at the spot.',
    },
    {
      kind: 'steps',
      heading: 'Four messages every beginner meets',
      steps: [
        { title: '"\';\' expected"', detail: 'A semicolon is missing. Look at the end of the line that the message names.' },
        { title: '"package system does not exist"', detail: 'You wrote `system` with a small s. Java looked for something with that name and found nothing.' },
        { title: '"unclosed character literal"', detail: 'There are single quotes around a text. Use double quotes.' },
        { title: '"reached end of file while parsing"', detail: 'Java came to the end of the file, but something was still open. A closing brace is missing.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Why build first?',
      body: 'JavaScript finds many mistakes only when it reaches the line. Java checks every line before it starts.\n\nSo a spelling mistake in the last line stops the program right away. That feels strict at first. It also means that many mistakes never reach the people who use your program.\n\nOne mistake can cause several messages. Always fix the first one, then run again.',
    },
    {
      kind: 'steps',
      heading: 'Try it on your computer',
      steps: [
        { title: 'Make a file called Main.java', detail: 'Use the folder for your practice projects, and copy the first program into it.' },
        { title: 'Build it', detail: 'Open a terminal in that folder and type `javac Main.java`. No answer means that it worked.' },
        { title: 'Look at the folder', detail: 'Type `ls`. There is a new file, Main.class.' },
        { title: 'Run it', detail: 'Type `java Main`, without .java or .class.' },
        { title: 'Try the short way', detail: '`java Main.java` builds and runs a small program in one go.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'insight',
      title: 'The short form in Java 25',
      body: 'Java 25 lets a small program leave out the class. A file with only `void main() { IO.println("Hi"); }` is a complete program.\n\nThese lessons use the long form. You will see it in nearly every real project.',
    },
    {
      kind: 'summary',
      points: [
        'All Java code lives inside a class, and a program starts in its main method.',
        'System.out.println prints one line. Text needs double quotes.',
        'Every statement ends with a semicolon.',
        'The compiler checks the whole program first. One mistake, and nothing runs.',
        'The JVM runs the built program.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Writing `system.out.println` with a small s.', why: 'Capital letters count, so Java looks for something called system and finds nothing.', fix: 'Write `System` with a capital S.' },
    { mistake: 'Leaving out the semicolon.', why: 'Java does not guess where a statement ends.', fix: 'Look at the end of the line the message names, or the line above it.' },
    { mistake: 'Naming the file main.java when the class is called Main.', why: 'A public class must be in a file with exactly the same name.', fix: 'Rename the file to Main.java.' },
  ],
  realWorld: [
    'Every big Java system, such as a bank\'s, still starts in a main method.',
    'The same built Java program runs on Windows, on a Mac and on Linux. That is why companies chose it in the first place.',
    'Editors for Java run the compiler\'s checks while you type, and underline mistakes in red.',
  ],
  activities: [
    {
      kind: 'java',
      id: 'cinema-sign',
      title: 'The Cinema Sign',
      brief: 'Print the three lines of a sign for a cinema.',
      difficulty: 1,
      xp: 70,
      hints: [
        'Each line of the sign needs its own `System.out.println(...)`.',
        'For the second line, let Java work out `120 - 45` and glue the result to the text.',
        'Put the sum in its own brackets: `"Seats left: " + (120 - 45)`.',
      ],
      starter: [{
        name: 'Main.java',
        source: 'public class Main {\n    public static void main(String[] args) {\n        // 1. Print: Star Cinema\n        System.out.println("Cinema");\n\n        // 2. Print: Seats left: 75\n        //    Let Java work out 120 - 45.\n\n        // 3. Print: Enjoy the film!\n    }\n}\n',
      }],
      solution: [{
        name: 'Main.java',
        source: 'public class Main {\n    public static void main(String[] args) {\n        // 1. Print: Star Cinema\n        System.out.println("Star Cinema");\n\n        // 2. Print: Seats left: 75\n        //    Let Java work out 120 - 45.\n        System.out.println("Seats left: " + (120 - 45));\n\n        // 3. Print: Enjoy the film!\n        System.out.println("Enjoy the film!");\n    }\n}\n',
      }],
      tests: [
        { id: 't1', description: 'The first line is Star Cinema', assert: 'Check.same("Star Cinema", Check.run("Main").lines().findFirst().orElse(""))' },
        { id: 't2', description: 'The second line is Seats left: 75', assert: 'Check.same("Seats left: 75", Check.run("Main").lines().skip(1).findFirst().orElse("(no second line)"))' },
        { id: 't3', description: 'Java works out the sum', assert: codeHas('Main.java', ['120-45'], 'the sum 120 - 45 in your code', 'no 120 - 45 in your code') },
        { id: 't4', description: 'The sign has exactly three lines, and the last one is Enjoy the film!', assert: 'Check.same("Star Cinema\\nSeats left: 75\\nEnjoy the film!", Check.run("Main"))' },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'java',
      id: 'broken-hello',
      title: 'Bug Hunt: It Does Not Build',
      brief: 'This program has four small mistakes, so Java refuses to build it. Run it, read the first message, fix it, and run it again.',
      difficulty: 2,
      xp: 90,
      hints: [
        'Fix one mistake at a time, starting with the first message.',
        'Look for a missing semicolon, a small letter that must be a capital, and the wrong kind of quotes.',
        'Count the braces: every `{` needs its own `}`.',
      ],
      starter: [{
        name: 'Main.java',
        source: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Bus 12")\n        system.out.println("Leaves at 9:30");\n        System.out.println(\'Platform 4\');\n    }\n',
      }],
      solution: [{
        name: 'Main.java',
        source: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Bus 12");\n        System.out.println("Leaves at 9:30");\n        System.out.println("Platform 4");\n    }\n}\n',
      }],
      tests: [
        { id: 't1', description: 'The program builds and prints the three lines', assert: 'Check.same("Bus 12\\nLeaves at 9:30\\nPlatform 4", Check.run("Main"))' },
      ],
      solutionAfterAttempts: 4,
      rootCause: 'There were four mistakes:\n\n- a missing semicolon after the first line;\n- `system` with a small s;\n- single quotes around text;\n- a missing brace at the end of the class.\n\nThe compiler stops at spelling mistakes before it checks names. That is why the message about `system` appears only after you fix the others.',
    },
    {
      kind: 'order',
      id: 'build-and-run',
      title: 'From Code to Result',
      brief: 'Put the steps in the order in which they happen.',
      difficulty: 1,
      xp: 50,
      hints: ['Building comes before running.'],
      items: [
        { id: 'write', label: 'You save your code in Main.java' },
        { id: 'compile', label: 'The compiler checks the whole file' },
        { id: 'class', label: 'It writes the bytecode to Main.class' },
        { id: 'jvm', label: 'The JVM starts and finds the main method' },
        { id: 'print', label: 'The first line is printed' },
      ],
      orderingRules: [
        { before: 'write', after: 'compile', reason: 'The compiler needs a file to read.' },
        { before: 'compile', after: 'class', reason: 'The bytecode is only written if the check finds no mistakes.' },
        { before: 'class', after: 'jvm', reason: 'The JVM runs bytecode, so it must exist first.' },
        { before: 'jvm', after: 'print', reason: 'Nothing is printed before the main method starts.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'quiz',
      title: 'Reading a Small Program',
      brief: 'Predict what Java does, and spot what it refuses.',
      difficulty: 2,
      xp: 80,
      hints: ['Java works out + from left to right.', 'print stays on the line, println ends it.'],
      passThreshold: 0.75,
      questions: [
        {
          id: 'q1', type: 'fill', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: 'System.out.print("A");\nSystem.out.print("B");\nSystem.out.println("C");',
          accept: ['ABC'], explanation: '`print` does not end the line, so all three letters land next to each other.',
        },
        {
          id: 'q2', type: 'fill', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: 'System.out.println(2 + 3 + " apples");',
          accept: ['5 apples'], explanation: 'From left to right: 2 + 3 is a sum. Then the text is glued on.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading', prompt: 'Why does this line not build?', codeLanguage: 'java',
          code: 'System.out.println(\'Good morning\');',
          options: [
            { id: 'a', text: 'Text needs double quotes' },
            { id: 'b', text: 'The semicolon is in the wrong place', feedback: 'The semicolon is right: it ends the statement.' },
            { id: 'c', text: 'println must have a capital P', feedback: 'Method names start with a small letter.' },
          ],
          correct: ['a'], explanation: 'Single quotes hold exactly one character in Java.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario', prompt: 'Your program has ten lines, and line 10 has a spelling mistake. What happens when you press Run?',
          options: [
            { id: 'a', text: 'Nothing is printed. The compiler reports line 10' },
            { id: 'b', text: 'Lines 1 to 9 run, then it stops', feedback: 'JavaScript can behave like that. Java checks the whole program first.' },
            { id: 'c', text: 'Java skips line 10', feedback: 'Java never skips a line it does not understand.' },
          ],
          correct: ['a'], explanation: 'The compiler checks everything before the program starts.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept', prompt: 'Where does a Java program start?',
          options: [
            { id: 'a', text: 'In the main method' },
            { id: 'b', text: 'At the first line of the file', feedback: 'The order in the file does not decide this. Java looks for main.' },
            { id: 'c', text: 'In the method that comes last', feedback: 'The position does not matter. The name main does.' },
          ],
          correct: ['a'], explanation: 'The JVM looks for a method called main and starts there.',
        },
      ],
    },
  ],
  masteryRequires: ['cinema-sign', 'quiz'],
};

/* ================================================================== */
/* java.variables                                                       */
/* ================================================================== */

const variables: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Choose the right type for a value: int, double, boolean, char, String or long.' },
    { id: 'o2', text: 'Make a variable, change it, and explain why Java refuses the wrong type.' },
    { id: 'o3', text: 'Predict what a division gives, and use a cast to keep the part after the point.' },
    { id: 'o4', text: 'Use final for a value that must not change, and var for a shorter line.' },
  ],
  newTerms: [
    { term: 'type', plain: 'The kind of value a variable can hold, such as a whole number or text.' },
    { term: 'declare', plain: 'To make a new variable. In Java you write its type and its name.' },
    { term: 'int', plain: 'The type for whole numbers. It goes up to about 2.1 billion.' },
    { term: 'double', plain: 'The type for numbers with a decimal point, such as 7.5.' },
    { term: 'String', plain: 'The type for text. It starts with a capital letter.' },
    { term: 'cast', plain: 'A type in brackets in front of a value. It turns the value into that type.', concept: 'java-casting' },
    { term: 'overflow', plain: 'What happens when a number gets too big for its type. It jumps to the other end of the range.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Boxes made for one thing',
      intro: 'Open a kitchen cupboard. Many boxes are made for one kind of thing. Java variables are like that.',
      pairs: [
        { icon: '🥚', everyday: 'An egg box: whole eggs only, never half an egg', idea: 'An [[int]]: whole numbers only' },
        { icon: '🥛', everyday: 'A measuring jug: 1 litre, 1.5 litres, 0.25 litres', idea: 'A [[double]]: numbers with a decimal point' },
        { icon: '💡', everyday: 'A light switch: on or off', idea: 'A boolean: true or false' },
        { icon: '📝', everyday: 'A note on the door: any words you like', idea: 'A [[String]]: text' },
      ],
      limits: 'You can squeeze a lemon into an egg box. Java never lets you do that: the wrong kind of value does not even build.',
    },
    {
      kind: 'text',
      heading: 'The type comes first',
      body: 'In JavaScript you write `let seats = 42`. The variable can hold a number now and text later.\n\nIn Java you [[declare]] a variable with its [[type]]: `int seats = 42;`. The type takes the place of `let`.\n\nThe type stays the same for as long as the variable exists. `seats` can hold another whole number later, but never text.',
    },
    {
      kind: 'code',
      heading: 'The types you will use most',
      language: 'java',
      code: 'int seats = 42;               // a whole number\ndouble price = 7.5;           // a number with a decimal point\nboolean open = true;          // true or false\nchar row = \'B\';               // one character, in single quotes\nString film = "Moon Trip";    // text, in double quotes\nlong stars = 8_000_000_000L;  // a very big whole number',
      caption: 'Only String has a capital letter. The L marks a long number. The underscores only make it easier to read.',
    },
    {
      kind: 'steps',
      heading: 'Which type do I need?',
      steps: [
        { title: 'Do you count it?', detail: 'Use `int`. Seats, people and points are whole numbers.' },
        { title: 'Do you measure it?', detail: 'Use `double`. A length or a temperature can have a part after the point.' },
        { title: 'Is the answer yes or no?', detail: 'Use `boolean`.' },
        { title: 'Is it text?', detail: 'Use `String`. A phone number is text too: you never add two of them, and it may start with 0.' },
        { title: 'Can the count go above 2 billion?', detail: 'Use `long`. It holds much bigger whole numbers than an int.' },
      ],
    },
    {
      kind: 'trace',
      heading: 'A café bill, line by line',
      intro: 'Watch the variables appear and change. The type is written once, when the variable is made.',
      language: 'java',
      code: 'int cups = 3;\ndouble price = 2.5;\ncups = cups + 2;\ndouble total = cups * price;\nSystem.out.println("Cups: " + cups);\nSystem.out.println("Total: " + total);',
      steps: [
        { line: 1, say: 'Make a variable for whole numbers. It is called cups and holds 3.', vars: { cups: '3' } },
        { line: 2, say: 'A price needs a decimal point, so it is a double.', vars: { cups: '3', price: '2.5' } },
        { line: 3, say: 'Change cups. There is no `int` in front this time, because the variable is already there.', vars: { cups: '5', price: '2.5' } },
        { line: 4, say: 'An int times a double gives a double: 5 * 2.5 is 12.5.', vars: { cups: '5', price: '2.5', total: '12.5' } },
        { line: 5, say: 'Print the number of cups.', vars: { cups: '5', price: '2.5', total: '12.5' }, out: 'Cups: 5' },
        { line: 6, say: 'Print the total.', vars: { cups: '5', price: '2.5', total: '12.5' }, out: 'Total: 12.5' },
      ],
    },
    {
      kind: 'code',
      heading: 'The wrong type does not build',
      language: 'java',
      code: 'int cups = "three";   // text in a box for whole numbers\nint price = 2.5;      // the .5 would be lost',
      caption: 'This does not build. In JavaScript, a variable takes any value.',
    },
    {
      kind: 'code',
      heading: 'What the compiler answers',
      language: 'text',
      code: 'error: incompatible types: String cannot be converted to int\nerror: incompatible types: possible lossy conversion from double to int',
      caption: '"Incompatible" means that the two types do not fit together. "Lossy" means that a part of the number would be lost.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'The message "cannot find symbol"',
      body: 'You will see this one often. A symbol is a name in your code. Java looked for that name and did not find it.\n\nEither you have yet to write it, or you spelled it in another way: `cups` in one place and `cup` in the other. The message says which name is missing.',
    },
    {
      kind: 'code',
      heading: 'Sums: almost all as in JavaScript',
      language: 'java',
      code: 'int eggs = 14;\neggs = eggs + 1;                 // 15\neggs += 5;                       // 20: the short way to add\neggs++;                          // 21: one more\nSystem.out.println(eggs - 1);    // 20\nSystem.out.println(eggs * 2);    // 42\nSystem.out.println(eggs % 6);    // 3: what is left over after boxes of 6',
      caption: 'Only one sign has a surprise for you: the / for dividing. It comes next.',
    },
    {
      kind: 'code',
      heading: 'A small type fits into a bigger one',
      language: 'java',
      code: 'int kilos = 3;\ndouble weight = kilos;           // fine: 3 becomes 3.0\nlong grams = kilos;              // fine: a long has more room\nSystem.out.println(weight);      // 3.0',
      caption: 'Nothing can get lost here, so Java does it for you. The other way round, from double to int, it refuses.',
    },
    {
      kind: 'text',
      heading: 'Dividing whole numbers',
      body: 'This is the surprise that catches everyone. When both numbers are ints, the answer is an int too. The part after the point is cut off.\n\nSo `7 / 2` is 3 in Java, not 3.5. It is not rounded either: `19 / 10` is 1.\n\nIf at least one of the two is a double, you get the full answer: `7 / 2.0` is 3.5.\n\nTwo int variables have no decimal point you could add. For them you use a [[cast]]: you write a type in round brackets in front of a value.\n\n`(double) a` gives you the value of a as a double. So `(double) a / b` keeps the part after the point.',
    },
    {
      kind: 'trace',
      heading: 'Sharing 7 biscuits between 2 children',
      intro: 'Look at where the .5 gets lost.',
      language: 'java',
      code: 'int biscuits = 7;\nint children = 2;\ndouble tooLate = biscuits / children;\ndouble each = (double) biscuits / children;\nint whole = (int) each;\nSystem.out.println(tooLate);\nSystem.out.println(each);\nSystem.out.println(whole);',
      steps: [
        { line: 1, say: 'Seven biscuits, a whole number.', vars: { biscuits: '7' } },
        { line: 2, say: 'Two children.', vars: { biscuits: '7', children: '2' } },
        { line: 3, say: 'Java divides first: int by int gives 3. Only then is 3 stored as the double 3.0. The .5 is already gone.', vars: { biscuits: '7', children: '2', tooLate: '3.0' } },
        { line: 4, say: 'The cast turns 7 into 7.0 before the division. 7.0 / 2 gives 3.5.', vars: { biscuits: '7', children: '2', tooLate: '3.0', each: '3.5' } },
        { line: 5, say: 'A cast to int cuts off everything after the point: 3.5 becomes 3.', vars: { biscuits: '7', children: '2', tooLate: '3.0', each: '3.5', whole: '3' } },
        { line: 6, say: 'A double is always printed with a point, even when nothing comes after it.', vars: { biscuits: '7', children: '2', tooLate: '3.0', each: '3.5', whole: '3' }, out: '3.0' },
        { line: 7, say: 'This is the answer we wanted.', vars: { biscuits: '7', children: '2', tooLate: '3.0', each: '3.5', whole: '3' }, out: '3.5' },
        { line: 8, say: 'An int is printed without a point.', vars: { biscuits: '7', children: '2', tooLate: '3.0', each: '3.5', whole: '3' }, out: '3' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Cast before you divide',
      body: '`(double) (7 / 2)` is 3.0. The brackets make Java divide first, and then it is too late.\n\nPut the cast right in front of one of the numbers: `(double) 7 / 2`.',
    },
    {
      kind: 'code',
      heading: 'When an int gets too big',
      language: 'java',
      code: 'int most = 2147483647;           // the biggest int\nSystem.out.println(most + 1);    // -2147483648\nSystem.out.println(most + 1L);   // 2147483648',
      caption: 'Java does not warn you about an overflow. The 1L is a long, so the second sum is done with long numbers.',
    },
    {
      kind: 'text',
      heading: 'Why that sum went wrong',
      body: 'An int has room for a fixed number of digits. Think of an old counter in a car: after the last number it starts again at the other end. That is an [[overflow]].\n\nJava looks only at the two numbers in the sum. `long all = most + 1;` is still wrong, because both numbers are ints.\n\nMake one of them a long before the sum: write `1L`, or store the first number in a `long` variable.',
    },
    {
      kind: 'code',
      heading: 'final and var',
      language: 'java',
      code: 'final int maxGuests = 80;   // like const: it can never change\nvar guests = 35;            // Java sees 35, so guests is an int\nguests = guests + 1;        // fine: still a whole number\nSystem.out.println(maxGuests - guests);   // 44',
      caption: 'var is only a shorter way to write the type. guests is an int for good, and guests = "many" would not build here. Neither would maxGuests = 90: "cannot assign a value to final variable maxGuests".',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Good names',
      body: 'Start a variable with a small letter. Begin each new word with a capital: `ticketPrice`, `seatsLeft`.\n\nA name cannot start with a number or have a space in it. Some words belong to Java itself, such as `class`, so you cannot use them as names.',
    },
    {
      kind: 'callout',
      tone: 'insight',
      title: 'Doubles are very close, not always exact',
      body: '`0.1 + 0.2` prints 0.30000000000000004 in Java, just as in JavaScript.\n\nThat is fine for a distance. For real money, many programs count whole cents in an `int` or a `long`.',
    },
    {
      kind: 'summary',
      points: [
        'You write the type once, in front of the name: int seats = 42;',
        'The type never changes, and the compiler refuses a value that does not fit.',
        'An int divided by an int gives an int: 7 / 2 is 3. Cast one of them to double first.',
        'An int that gets too big jumps to the other end without a warning. Use long for huge numbers.',
        'final means the value stays. var lets Java work out the type.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Writing the type again to change a variable: `int cups = 5;` a second time.', why: 'The type in front makes a new variable, and the name is already taken.', fix: 'Leave the type out: `cups = 5;`.' },
    { mistake: 'Storing `a / b` in a double and expecting the part after the point.', why: 'Two ints are divided as whole numbers first. The box you store the answer in comes later.', fix: 'Write `(double) a / b`.' },
    { mistake: 'Using a variable that has no value yet, such as `int total;` and then printing it.', why: 'Java does not fill it with undefined. It refuses to build.', fix: 'Give it a first value: `int total = 0;`.' },
  ],
  realWorld: [
    'In 2014 a music video on YouTube passed 2,147,483,647 views, the biggest int. The site had changed its counter to a bigger type.',
    'Web shops often store prices as whole cents, so that no tiny part of a cent gets lost.',
    'Editors for Java know the type of every variable. That is how they can suggest the right next word while you type.',
  ],
  activities: [
    {
      kind: 'java',
      id: 'sharing-sweets',
      title: 'Warm-Up: Sharing Sweets',
      brief: 'Make a variable, change it, print it, and repair a division.',
      difficulty: 1,
      xp: 50,
      hints: [
        'The type comes first, then the name: `int sweets = 9;`.',
        'To change it, leave the type out: `sweets = sweets + 1;`.',
        'Glue the text and the variable together: `System.out.println("Sweets: " + sweets);`.',
        'The cast stands right in front of the first number: `(double) total / children`.',
      ],
      starter: [{
        name: 'Main.java',
        source: `public class Main {
    public static void main(String[] args) {
        // 1. Make an int called sweets. Its value is 9.

        // 2. You find one more. Add 1 to sweets.

        // 3. Print it with the variable, like this:
        //    Sweets: 10

        // 4. Each child should get 2.5, but the .5 is lost.
        //    Repair the line that divides: put a cast in front of total.
        int total = 10;
        int children = 4;
        double each = total / children;
        System.out.println("Each: " + each);
    }
}
`,
      }],
      solution: [{
        name: 'Main.java',
        source: `public class Main {
    public static void main(String[] args) {
        // 1. Make an int called sweets. Its value is 9.
        int sweets = 9;

        // 2. You find one more. Add 1 to sweets.
        sweets = sweets + 1;

        // 3. Print it with the variable, like this:
        //    Sweets: 10
        System.out.println("Sweets: " + sweets);

        // 4. Each child should get 2.5, but the .5 is lost.
        //    Repair the line that divides: put a cast in front of total.
        int total = 10;
        int children = 4;
        double each = (double) total / children;
        System.out.println("Each: " + each);
    }
}
`,
      }],
      tests: [
        { id: 't1', description: 'There is an int called sweets that starts with 9', assert: codeHas('Main.java', ['intsweets=9;', 'varsweets=9;'], 'int sweets = 9; in your code', 'no such line') },
        { id: 't2', description: 'sweets is changed: 1 is added', assert: codeHas('Main.java', ['sweets=sweets+1;', 'sweets=1+sweets;', 'sweets+=1;', 'sweets++;', '++sweets;'], 'sweets = sweets + 1; in your code', 'no line that adds 1 to sweets') },
        { id: 't3', description: 'The program prints Sweets: 10', assert: printsLine('Sweets:', 'Sweets: 10') },
        { id: 't4', description: 'The program prints Each: 2.5', assert: printsLine('Each:', 'Each: 2.5') },
        { id: 't5', description: 'A cast keeps the part after the point', assert: codeHas('Main.java', ['(double)total/', '/(double)children', '((double)total)/', '/((double)children)'], 'a cast in front of total', 'no (double) in front of total') },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'java',
      id: 'market-stall',
      title: 'The Market Stall',
      brief: 'Keep track of the crates of apples on a market stall. Choose the right type for each value.',
      difficulty: 2,
      xp: 80,
      hints: [
        'You count crates, so `crates` is an `int`. A price has a decimal point.',
        'For the total, multiply the two variables: `crates * pricePerCrate`.',
        'To change `crates`, do not write `int` again: `crates = crates - 2;`.',
      ],
      starter: [{
        name: 'Main.java',
        source: 'public class Main {\n    public static void main(String[] args) {\n        // 1. Make a variable called crates for a whole number. Its value is 5.\n\n        // 2. Make a variable called pricePerCrate. Its value is 2.75.\n\n        // 3. Make a variable called open that is true.\n\n        // 4. Use your variables to print these two lines:\n        //    Open: true\n        //    Total: 13.75      (crates times pricePerCrate)\n\n        // 5. Two crates are sold. Take 2 away from crates.\n\n        // 6. Print the new value like this:\n        //    Crates left: 3\n        System.out.println("Crates left: ?");\n    }\n}\n',
      }],
      solution: [{
        name: 'Main.java',
        source: 'public class Main {\n    public static void main(String[] args) {\n        // 1. Make a variable called crates for a whole number. Its value is 5.\n        int crates = 5;\n\n        // 2. Make a variable called pricePerCrate. Its value is 2.75.\n        double pricePerCrate = 2.75;\n\n        // 3. Make a variable called open that is true.\n        boolean open = true;\n\n        // 4. Use your variables to print these two lines:\n        //    Open: true\n        //    Total: 13.75      (crates times pricePerCrate)\n        System.out.println("Open: " + open);\n        System.out.println("Total: " + crates * pricePerCrate);\n\n        // 5. Two crates are sold. Take 2 away from crates.\n        crates = crates - 2;\n\n        // 6. Print the new value like this:\n        //    Crates left: 3\n        System.out.println("Crates left: " + crates);\n    }\n}\n',
      }],
      tests: [
        { id: 't1', description: 'crates holds the whole number 5, pricePerCrate holds 2.75 and open holds true', assert: '{ String code = Check.source("Main.java").replaceAll("[ \\t\\r\\n]", ""); return Check.same("all three variables", !code.contains("crates=5;") ? "no crates = 5; in your code" : !code.contains("pricePerCrate=2.75;") ? "no pricePerCrate = 2.75; in your code" : !code.contains("open=true;") ? "no open = true; in your code" : "all three variables"); }' },
        { id: 't2', description: 'The first line is Open: true', assert: 'Check.same("Open: true", Check.run("Main").lines().findFirst().orElse("(nothing)"))' },
        { id: 't3', description: 'The second line is Total: 13.75, and Java works it out from the two variables', assert: '{ String code = Check.source("Main.java").replaceAll("[ \\t\\r\\n()]", ""); return Check.same("Total: 13.75", Check.run("Main").lines().skip(1).findFirst().orElse("(no second line)")) && Check.same("crates * pricePerCrate in your code", code.contains("crates*pricePerCrate") || code.contains("pricePerCrate*crates") ? "crates * pricePerCrate in your code" : "no sum with both variables"); }' },
        { id: 't4', description: 'crates is changed after it was made: 2 crates are taken away', assert: '{ String code = Check.source("Main.java").replaceAll("[ \\t\\r\\n()]", ""); return Check.same("crates = crates - 2; in your code", code.contains("crates=crates-2;") || code.contains("crates-=2;") || code.contains("crates--;crates--;") || code.contains("crates=-2+crates;") ? "crates = crates - 2; in your code" : "no line that takes 2 away from crates"); }' },
        { id: 't5', description: 'The program prints exactly the three lines, and the last one is Crates left: 3', assert: 'Check.same("Open: true\\nTotal: 13.75\\nCrates left: 3", Check.run("Main"))' },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'java',
      id: 'pizza-bill',
      title: 'Bug Hunt: The Unfair Pizza Bill',
      brief: 'Four friends share a bill of 25 euros and 30 slices. Each should pay 6.25 and get 7.5 slices. The program builds, but all three answers are wrong. The last one should be 4800000000.',
      difficulty: 3,
      xp: 100,
      hints: [
        'Both numbers in `total / friends` are ints. What does Java do with the part after the point?',
        'In the second answer there is a cast, but it comes too late. Look at the brackets.',
        'The last number is too big for an int. One of the numbers must be a long before Java multiplies.',
      ],
      starter: [{
        name: 'Main.java',
        source: 'public class Main {\n    public static void main(String[] args) {\n        int friends = 4;\n\n        int total = 25;\n        double each = total / friends;\n        System.out.println("Each pays: " + each);\n\n        int slices = 30;\n        double slicesEach = (double) (slices / friends);\n        System.out.println("Slices each: " + slicesEach);\n\n        int soldPerMonth = 400_000_000;\n        long soldPerYear = soldPerMonth * 12;\n        System.out.println("Sold per year: " + soldPerYear);\n    }\n}\n',
      }],
      solution: [{
        name: 'Main.java',
        source: 'public class Main {\n    public static void main(String[] args) {\n        int friends = 4;\n\n        int total = 25;\n        double each = (double) total / friends;\n        System.out.println("Each pays: " + each);\n\n        int slices = 30;\n        double slicesEach = (double) slices / friends;\n        System.out.println("Slices each: " + slicesEach);\n\n        long soldPerMonth = 400_000_000;\n        long soldPerYear = soldPerMonth * 12;\n        System.out.println("Sold per year: " + soldPerYear);\n    }\n}\n',
      }],
      tests: [
        { id: 't1', description: 'The first line is Each pays: 6.25', assert: 'Check.same("Each pays: 6.25", Check.run("Main").lines().findFirst().orElse("(nothing)"))' },
        { id: 't2', description: 'The second line is Slices each: 7.5', assert: 'Check.same("Slices each: 7.5", Check.run("Main").lines().skip(1).findFirst().orElse("(no second line)"))' },
        { id: 't3', description: 'The third line is Sold per year: 4800000000', assert: 'Check.same("Sold per year: 4800000000", Check.run("Main").lines().skip(2).findFirst().orElse("(no third line)"))' },
        { id: 't4', description: 'Java works out the answers: none of them is typed into the code', assert: '{ String code = Check.source("Main.java").replace("_", ""); return Check.same("no ready-made answers", code.contains("6.25") ? "6.25 typed into the code" : code.contains("7.5") ? "7.5 typed into the code" : code.contains("4800000000") ? "4800000000 typed into the code" : "no ready-made answers"); }' },
      ],
      solutionAfterAttempts: 4,
      rootCause: 'All three bugs have the same cause: Java does the sum first, with the types of the numbers in it. Where you store the answer comes later.\n\n- `total / friends` divides two ints, so 6.25 became 6.\n- `(double) (slices / friends)` divides first and casts afterwards.\n- `soldPerMonth * 12` multiplies two ints, and the answer did not fit. It was an overflow.\n\nThe fix is always to change one of the numbers before the sum.',
    },
    {
      kind: 'match',
      id: 'pick-the-type',
      title: 'Pick the Type',
      brief: 'Which type fits each value best?',
      difficulty: 1,
      xp: 60,
      hints: ['Do you count it, measure it, or read it as text?', 'An int stops at about 2.1 billion.'],
      targets: [
        { id: 'int', label: 'int', detail: 'Whole numbers' },
        { id: 'double', label: 'double', detail: 'Numbers with a point' },
        { id: 'boolean', label: 'boolean', detail: 'Yes or no' },
        { id: 'String', label: 'String', detail: 'Text' },
        { id: 'long', label: 'long', detail: 'Huge whole numbers' },
      ],
      cards: [
        { id: 'c1', label: 'The number of pupils in a class', targetId: 'int', wrongFeedback: 'You count pupils, and there are never two billion of them.' },
        { id: 'c2', label: 'A body temperature of 36.6', targetId: 'double', wrongFeedback: 'There is a part after the point.' },
        { id: 'c3', label: 'A phone number that starts with 00', targetId: 'String', wrongFeedback: 'A number type would lose the zeros at the front. You never do sums with it.' },
        { id: 'c4', label: 'Is the alarm on?', targetId: 'boolean', wrongFeedback: 'There are only two answers: true and false.' },
        { id: 'c5', label: 'The number of people on Earth', targetId: 'long', wrongFeedback: 'That is about 8 billion, which is too many for an int.' },
        { id: 'c6', label: 'The title of a book', targetId: 'String', wrongFeedback: 'A title is text.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'quiz',
      title: 'Types in Your Head',
      brief: 'Predict what Java prints, and spot what it refuses.',
      difficulty: 2,
      xp: 80,
      hints: ['Look at the types on both sides of the / first.', 'A double is always printed with a point.'],
      passThreshold: 0.75,
      questions: [
        {
          id: 'q1', type: 'fill', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: 'int sweets = 11;\nint bags = 4;\nSystem.out.println(sweets / bags);',
          accept: ['2'], explanation: 'Both are ints. 11 / 4 is 2.75, and the part after the point is cut off.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading', prompt: 'What does Java do with this line?', codeLanguage: 'java',
          code: 'int weight = 4.5;',
          options: [
            { id: 'a', text: 'It stores 4', feedback: 'Java does not cut the number here by itself. You would have to write a cast.' },
            { id: 'b', text: 'It stores 4.5', feedback: 'An int has no place for the .5.' },
            { id: 'c', text: 'It refuses to build' },
            { id: 'd', text: 'It stores 5', feedback: 'Java does not round here.' },
          ],
          correct: ['c'], explanation: 'A part of the number would be lost, so the compiler stops you. Use a double, or write `(int) 4.5` if you want 4.',
        },
        {
          id: 'q3', type: 'fill', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: 'int laps = 5;\nlaps = laps + 2;\ndouble half = laps / 2;\nSystem.out.println(half);',
          accept: ['3.0'], explanation: 'laps is 7. 7 / 2 is 3, because both are ints. Stored as a double, 3 is printed as 3.0.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario', prompt: 'You have `int points` and `int games`. Which line gives the exact number of points per game?',
          options: [
            { id: 'a', text: '`double average = (double) (points / games);`', feedback: 'The inner brackets divide first, so the part after the point is already gone.' },
            { id: 'b', text: '`double average = (double) points / games;`' },
            { id: 'c', text: '`double average = points / games;`', feedback: 'Two ints are divided as whole numbers, even if a double waits for the answer.' },
          ],
          correct: ['b'], explanation: 'The cast turns points into a double before the division.',
        },
        {
          id: 'q5', type: 'choice', style: 'code-reading', prompt: 'Which line is the first one that Java refuses?', codeLanguage: 'java',
          code: 'var count = 10;\ncount = 12;\ncount = "twelve";\nSystem.out.println(count);',
          options: [
            { id: 'a', text: 'Line 1', feedback: 'var is fine here. Java sees 10 and picks int.' },
            { id: 'b', text: 'Line 2', feedback: '12 is a whole number too, so it fits.' },
            { id: 'c', text: 'Line 3' },
            { id: 'd', text: 'None of them', feedback: 'That would be true in JavaScript. In Java the type is fixed by the first value.' },
          ],
          correct: ['c'], explanation: 'count became an int in line 1, and it stays one. Text does not fit.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept', prompt: 'What does `final` in front of a variable mean?',
          options: [
            { id: 'a', text: 'Its value can be set only once' },
            { id: 'b', text: 'It is the last variable in the program', feedback: 'The place does not matter. final is about the value.' },
            { id: 'c', text: 'Java picks the type for you', feedback: 'That is var.' },
          ],
          correct: ['a'], explanation: 'It is like const in JavaScript. A second value does not build.',
        },
      ],
    },
  ],
  masteryRequires: ['market-stall', 'quiz'],
};

/* ================================================================== */
/* java.text-input                                                      */
/* ================================================================== */

const textInput: Lesson = {
  estimatedMinutes: 60,
  objectives: [
    { id: 'o1', text: 'Use text methods such as length, charAt, substring and strip.' },
    { id: 'o2', text: 'Explain why a text method gives you a new text and leaves the old one as it was.' },
    { id: 'o3', text: 'Compare texts with equals, and say why == is not safe for them.' },
    { id: 'o4', text: 'Build a line of text with formatted.' },
    { id: 'o5', text: 'Read text and whole numbers from the keyboard with Scanner.' },
  ],
  newTerms: [
    { term: 'text method', plain: 'A ready-made action on a text. You write a dot, its name and brackets: `name.length()`.', concept: 'java-string-methods' },
    { term: 'position', plain: 'The place of a character in a text. The first one has position 0.' },
    { term: 'placeholder', plain: 'A mark in a text, such as %d, where a value will be put in.' },
    { term: 'text block', plain: 'A text over several lines, between two sets of three double quotes.' },
    { term: 'import', plain: 'A line at the top of a file. It says where a ready-made class comes from.', concept: 'java-import' },
    { term: 'Scanner', plain: 'A ready-made class that reads what somebody types.', concept: 'java-input' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Printed cards on a desk',
      intro: 'Picture a hotel desk with printed name cards. You cannot change the ink on a card. You can only print a new one.',
      pairs: [
        { icon: '🖨️', everyday: 'Printing a new card in big letters. The old card stays as it was', idea: 'A [[text method]]: it gives you a new text' },
        { icon: '👀', everyday: 'Reading two cards: do they say the same words?', idea: '`equals`: compares the characters' },
        { icon: '👉', everyday: 'Pointing at two cards: is this one and the same card?', idea: '`==`: asks whether it is the same copy' },
        { icon: '🙋', everyday: 'The person at the desk who asks a guest and writes down the answer', idea: 'A [[Scanner]]: it reads what somebody types' },
      ],
      limits: 'You can see how many cards lie on a desk. In Java you cannot see the copies, so it is easy to forget that there are two.',
    },
    {
      kind: 'code',
      heading: 'Asking a text to do something',
      language: 'java',
      code: 'String city = "Lisbon";\nSystem.out.println(city.length());         // 6: how many characters\nSystem.out.println(city.toUpperCase());    // LISBON\nSystem.out.println(city.toLowerCase());    // lisbon\nSystem.out.println(city.contains("bon"));  // true: "bon" is in there\nSystem.out.println("  tea ".strip());      // tea',
      caption: 'First the text, then a dot, then the name of the method. Every one has brackets, also length(). strip takes away the spaces at both ends, but not the ones in the middle.',
    },
    {
      kind: 'code',
      heading: 'Taking a piece of a text',
      language: 'java',
      code: 'String city = "Lisbon";       // positions: L0 i1 s2 b3 o4 n5\nSystem.out.println(city.charAt(0));        // L: one character\nSystem.out.println(city.substring(0, 3));  // Lis: positions 0, 1 and 2\nSystem.out.println(city.substring(3));     // bon: from 3 to the end',
      caption: 'charAt gives you a char. substring gives you a new String.',
    },
    {
      kind: 'text',
      heading: 'Counting starts at 0',
      body: 'Each character has a [[position]]. In "Lisbon", L is at 0 and the last n is at 5. So the last position is always `length() - 1`.\n\n`substring(0, 3)` starts at position 0 and stops **before** position 3. You get the characters 0, 1 and 2.\n\n`substring(3)`, with one number, goes from position 3 to the end: "bon".\n\nA position that does not exist stops the program with an error: `city.charAt(6)` does that.',
    },
    {
      kind: 'trace',
      heading: 'The old text never changes',
      intro: 'Watch what happens to name in line 2, and what is different in line 4.',
      language: 'java',
      code: 'String name = " ada ";\nname.strip();\nSystem.out.println("[" + name + "]");\nname = name.strip();\nSystem.out.println("[" + name + "]");\nString loud = name.toUpperCase();\nSystem.out.println(name + " " + loud);',
      steps: [
        { line: 1, say: 'The text has a space at both ends.', vars: { name: '" ada "' } },
        { line: 2, say: 'strip makes a new text without the spaces. Nobody stores it, so it is lost. name is still the same.', vars: { name: '" ada "' } },
        { line: 3, say: 'The brackets show that the spaces are still there.', vars: { name: '" ada "' }, out: '[ ada ]' },
        { line: 4, say: 'This time the new text is stored in name.', vars: { name: '"ada"' } },
        { line: 5, say: 'Now the spaces are gone.', vars: { name: '"ada"' }, out: '[ada]' },
        { line: 6, say: 'The new text in capitals goes into another variable.', vars: { name: '"ada"', loud: '"ADA"' } },
        { line: 7, say: 'Both texts exist, and name did not change.', vars: { name: '"ada"', loud: '"ADA"' }, out: 'ada ADA' },
      ],
    },
    {
      kind: 'code',
      heading: 'Two methods in a row',
      language: 'java',
      code: 'String typed = "  oslo ";\n\n// The long way: one step at a time\nString clean = typed.strip();         // "oslo"\nString big = clean.toUpperCase();     // "OSLO"\n\n// The short way: both in one line\nString same = typed.strip().toUpperCase();\nSystem.out.println(big + " " + same);   // OSLO OSLO',
      caption: 'strip gives back a text, so you can ask that text for the next thing right away. Read it from left to right.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Compare texts with equals, not with ==',
      body: 'In JavaScript, `===` compares the characters of two texts. In Java, `==` does not. It asks: "Is this the same copy?"\n\nTwo separate copies of "tea" give false, although you read the same word.\n\nWrite `drink.equals("tea")`. If capital letters should not matter, write `drink.equalsIgnoreCase("tea")`.',
    },
    {
      kind: 'pipeline',
      heading: 'Why == seems to work sometimes',
      intro: 'Step through four lines of a program, and count the copies of "tea".',
      stages: [
        { name: 'A text in your code', detail: 'Java makes one copy of "tea". The variable a leads to it.', view: 'String a = "tea";\n\n a ──> [tea]' },
        { name: 'The same text in your code again', detail: 'Java notices that both are written in the code and are the same. It keeps one copy for both.', view: 'String b = "tea";\n\n a ──> [tea] <── b\n\n a == b       true\n a.equals(b)  true' },
        { name: 'A text that is made while the program runs', detail: 'The new text in small letters gets its own copy. Text that somebody types gets its own copy too.', view: 'String c = "TEA".toLowerCase();\n\n a ──> [tea] <── b\n c ──> [tea]' },
        { name: 'Compare a and c', detail: 'They are two copies, so == says false. equals reads the characters and says true.', view: ' a == c       false\n a.equals(c)  true' },
      ],
    },
    {
      kind: 'text',
      heading: 'So why is that a trap?',
      body: 'A small test with two texts from your code can say true with `==`. Then a real person types the word, and the same line says false.\n\n`equals` is right both times. For text, always use it.\n\nFor int, double, char and boolean, `==` is correct. Those variables hold the value itself.',
    },
    {
      kind: 'code',
      heading: 'A gap in a text',
      language: 'java',
      code: 'String name = "Ada";\nSystem.out.println("Hello, " + name + "!");          // Hello, Ada!\nSystem.out.println("Hello, %s!".formatted(name));    // Hello, Ada!',
      caption: '%s is a placeholder: it marks a gap. formatted puts the value into the gap and gives you the new text.',
    },
    {
      kind: 'code',
      heading: 'Several gaps in one text',
      language: 'java',
      code: 'String item = "Bread";\nint count = 3;\ndouble price = 2.5;\nSystem.out.println(item + " x " + count);   // Bread x 3\n\nString line = "%s x %d costs %.2f".formatted(item, count, count * price);\nSystem.out.println(line);                   // Bread x 3 costs 7.50',
      caption: 'The values go into the placeholders from left to right.',
    },
    {
      kind: 'steps',
      heading: 'The three placeholders you need',
      steps: [
        { title: '`%s` for text', detail: 'It takes any value and shows it as text.' },
        { title: '`%d` for a whole number', detail: 'It takes an int or a long. A double here stops the program with an error.' },
        { title: '`%.2f` for a double', detail: 'It rounds to two digits after the point: 7.5 becomes 7.50. Use `%.1f` for one digit. An int here stops the program.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Two single characters make a number',
      body: 'For Java, a char is a small number inside. So `word.charAt(0) + word.charAt(1)` is a sum, and you see something like 211.\n\nStart with an empty text, and + glues again: `"" + word.charAt(0) + word.charAt(1)`.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Text over several lines, and a comma in the price',
      body: 'A [[text block]] starts with `"""` and a new line, and ends with `"""`. The line breaks you type stay in the text. You do not need a + at every end.\n\nOn a computer set to German or French, `%.2f` prints 7,50 with a comma. The labs here always use a point.',
    },
    {
      kind: 'code',
      heading: 'Ask a question',
      language: 'java',
      code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner keyboard = new Scanner(System.in);\n        System.out.print("Your name? ");\n        String name = keyboard.nextLine();\n        System.out.print("Your age? ");\n        int age = Integer.parseInt(keyboard.nextLine());\n        System.out.println(name + " turns " + (age + 1) + " next.");\n    }\n}',
      caption: 'In the labs, you type the answers into a box below the code, one on each line.',
    },
    {
      kind: 'steps',
      heading: 'The new lines, one by one',
      steps: [
        { title: '`import java.util.Scanner;`', detail: 'Scanner comes with Java, but you have to say where it is. The [[import]] goes above the class.' },
        { title: '`Scanner keyboard = new Scanner(System.in);`', detail: 'Makes a [[Scanner]] that listens to the keyboard, and calls it keyboard. Copy this line as it is. The word `new` gets its own lesson later. `System.in` is what comes in, `System.out` is what goes out. You need only one Scanner.' },
        { title: '`keyboard.nextLine()`', detail: 'Waits until somebody presses Enter. It gives you the whole line as a String.' },
        { title: '`Integer.parseInt(...)`', detail: 'Turns the text "36" into the int 36. You need that before you can do sums.' },
      ],
    },
    {
      kind: 'sequence',
      heading: 'A program that waits for an answer',
      intro: 'Follow one question from the program to the person and back.',
      lanes: [
        { id: 'program', label: 'Your program', icon: '☕' },
        { id: 'scanner', label: 'Scanner', icon: '📥', sub: 'reads the keyboard' },
        { id: 'person', label: 'Person', icon: '🙂' },
      ],
      steps: [
        { from: 'program', to: 'person', label: 'Your age?', note: 'The program prints a question. Without it, nobody would know what to type.' },
        { from: 'program', to: 'scanner', label: 'nextLine()', note: 'The program asks the Scanner for one line, and waits.' },
        { from: 'person', to: 'scanner', label: '3 6 Enter', note: 'The person types 36. Nothing happens until they press Enter.' },
        { from: 'scanner', to: 'program', label: 'the text "36"', note: 'The Scanner hands over the line. It is still text, also when it looks like a number.' },
        { from: 'program', label: 'parseInt: 36', note: 'Now it is an int, and age + 1 gives 37. With the text, + would have glued: 361.', tone: 'good' },
        { from: 'program', to: 'person', label: 'Ada turns 37 next.', note: 'The program goes on with its next line.' },
      ],
    },
    {
      kind: 'text',
      heading: 'When the answer is not a number',
      body: '`Integer.parseInt("ten")` stops the program with an error. So does an empty line, "3.5", or " 36" with a space in front.\n\nYou can take care of the spaces: `Integer.parseInt(keyboard.nextLine().strip())`.\n\nFor a number with a point there is `Double.parseDouble`. A later lesson shows how to ask again after a wrong answer.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'The trap of nextInt',
      body: 'You will see `keyboard.nextInt()` in other places. It reads the number, but leaves the end of that line behind.\n\nThe next `nextLine()` then finds the rest of the old line, which is empty. It looks as if the program skipped your question.\n\nRead every answer with `nextLine()`, and you never meet this problem.',
    },
    {
      kind: 'summary',
      points: [
        'Text methods give you a new text. Store it, or it is lost.',
        'Positions start at 0, and substring stops before its second number.',
        'Compare texts with equals. == only asks whether it is the same copy.',
        'formatted fills placeholders: %s for text, %d for whole numbers, %.2f for two digits after the point.',
        'Scanner reads a line as text. Integer.parseInt turns it into a number.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Writing `name.toUpperCase();` alone on a line.', why: 'It makes a new text and nobody keeps it. name stays the same.', fix: 'Store the result: `name = name.toUpperCase();`.' },
    { mistake: 'Checking an answer with `answer == "yes"`.', why: 'What somebody types is a separate copy, so this is false even for the right word.', fix: 'Write `answer.equals("yes")`.' },
    { mistake: 'Writing `text.length` without brackets.', why: 'In Java, length is a method of the text. Without brackets it does not build.', fix: 'Write `text.length()`.' },
  ],
  realWorld: [
    'Sign-up forms strip the spaces around an email address. People often copy one by accident.',
    'Receipts and invoices use %.2f or something like it, so that every price has two digits after the point.',
    'Using == for text is so common a mistake that Java editors underline it.',
  ],
  activities: [
    {
      kind: 'java',
      id: 'name-badge',
      title: 'Warm-Up: The Name Badge',
      brief: 'Use four text methods to make a badge for a party guest. Nobody types anything yet.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Every job is one line, like `System.out.println("Letters: " + guest.length());`.',
        'For the capital letters, use `guest.toUpperCase()`.',
        'The first three letters have the positions 0, 1 and 2: `guest.substring(0, 3)`.',
        'The number goes first, then the name: `"Table %d: %s".formatted(table, guest)`.',
      ],
      starter: [{
        name: 'Main.java',
        source: `public class Main {
    public static void main(String[] args) {
        String guest = "marta";
        int table = 7;
        System.out.println("Guest: " + guest);

        // 1. Print how many letters the name has:
        //    Letters: 5

        // 2. Print the name in capital letters:
        //    Badge: MARTA

        // 3. Print only the first three letters:
        //    Code: mar

        // 4. Use formatted, with %d and %s, to print this:
        //    Table 7: marta
    }
}
`,
      }],
      solution: [{
        name: 'Main.java',
        source: `public class Main {
    public static void main(String[] args) {
        String guest = "marta";
        int table = 7;
        System.out.println("Guest: " + guest);

        // 1. Print how many letters the name has:
        //    Letters: 5
        System.out.println("Letters: " + guest.length());

        // 2. Print the name in capital letters:
        //    Badge: MARTA
        System.out.println("Badge: " + guest.toUpperCase());

        // 3. Print only the first three letters:
        //    Code: mar
        System.out.println("Code: " + guest.substring(0, 3));

        // 4. Use formatted, with %d and %s, to print this:
        //    Table 7: marta
        System.out.println("Table %d: %s".formatted(table, guest));
    }
}
`,
      }],
      tests: [
        { id: 't1', description: 'The program prints Letters: 5', assert: printsLine('Letters:', 'Letters: 5') },
        { id: 't2', description: 'The program prints Badge: MARTA', assert: printsLine('Badge:', 'Badge: MARTA') },
        { id: 't3', description: 'The program prints Code: mar', assert: printsLine('Code:', 'Code: mar') },
        { id: 't4', description: 'The program prints Table 7: marta', assert: printsLine('Table', 'Table 7: marta') },
        { id: 't5', description: 'The last line is built with formatted', assert: codeHas('Main.java', ['.formatted('], 'formatted in your code', 'no formatted in your code') },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'java',
      id: 'library-card',
      title: 'The Library Card',
      brief: 'A library asks for a name and for how many days a book is late. Print the card and the fine.',
      difficulty: 2,
      xp: 90,
      hints: [
        'Read a line with `keyboard.nextLine()`. For the days, put `Integer.parseInt( ... )` around it.',
        'You can write two methods in a row: `keyboard.nextLine().strip()`.',
        'The first letter is `name.charAt(0)`. Make the name big before you take the letter.',
        'For the fine: `"Fine: %.2f".formatted(days * 0.25)`.',
      ],
      input: '  mia torres \n3',
      starter: [{
        name: 'Main.java',
        source: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner keyboard = new Scanner(System.in);\n\n        // 1. Read the first line: the name.\n        //    Take away the spaces at both ends.\n        String name = "?";\n\n        // 2. Read the second line: how many days the book is late.\n        //    Turn it into an int.\n        int days = 0;\n\n        // 3. Print the name in capital letters, like this:\n        //    Card for: MIA TORRES\n        System.out.println("Card for: " + name);\n\n        // 4. Print the first letter as a capital, like this:\n        //    Shelf: M\n\n        // 5. Each day costs 0.25. Print the fine with two digits after the point:\n        //    Fine: 0.75\n    }\n}\n',
      }],
      solution: [{
        name: 'Main.java',
        source: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner keyboard = new Scanner(System.in);\n\n        // 1. Read the first line: the name.\n        //    Take away the spaces at both ends.\n        String name = keyboard.nextLine().strip();\n\n        // 2. Read the second line: how many days the book is late.\n        //    Turn it into an int.\n        int days = Integer.parseInt(keyboard.nextLine());\n\n        // 3. Print the name in capital letters, like this:\n        //    Card for: MIA TORRES\n        String big = name.toUpperCase();\n        System.out.println("Card for: " + big);\n\n        // 4. Print the first letter as a capital, like this:\n        //    Shelf: M\n        System.out.println("Shelf: " + big.charAt(0));\n\n        // 5. Each day costs 0.25. Print the fine with two digits after the point:\n        //    Fine: 0.75\n        System.out.println("Fine: %.2f".formatted(days * 0.25));\n    }\n}\n',
      }],
      tests: [
        { id: 't1', description: 'For "omar" and 1, the card says Card for: OMAR', assert: printsLine('Card for:', 'Card for: OMAR', 'omar', '1') },
        { id: 't2', description: 'Spaces around the name are taken away, and the space in the middle stays', assert: printsLine('Card for:', 'Card for: LI WEI', '   li wei  ', '1') },
        { id: 't3', description: 'For " zoe", with a space in front, the shelf is Shelf: Z', assert: printsLine('Shelf:', 'Shelf: Z', ' zoe', '1') },
        { id: 't4', description: 'For 3 days, the last line is Fine: 0.75', assert: printsLine('Fine:', 'Fine: 0.75', 'mia', '3') },
        { id: 't5', description: 'For 10 days, the fine has two digits after the point: Fine: 2.50', assert: printsLine('Fine:', 'Fine: 2.50', 'mia', '10') },
        { id: 't6', description: 'For 0 days, it says Fine: 0.00', assert: printsLine('Fine:', 'Fine: 0.00', 'mia', '0') },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'java',
      id: 'escape-room',
      title: 'Bug Hunt: The Escape Room Door',
      brief: 'The secret word is swordfish, but the door says false to everybody. Spaces around the word should not matter. Capital letters should. The team size is wrong too: the guide has to be added.',
      difficulty: 3,
      xp: 110,
      hints: [
        'There are three bugs. Start with the line that compares two texts.',
        'What happens to the new text that strip gives back?',
        'In the last line, Java reads from left to right. Is the + in `+ 1` a sum there?',
      ],
      input: 'swordfish\n4',
      starter: [{
        name: 'Main.java',
        source: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner keyboard = new Scanner(System.in);\n        String secret = "swordfish";\n\n        System.out.println("What is the secret word?");\n        String typed = keyboard.nextLine();\n        typed.strip();\n        System.out.println("Door opens: " + (typed == secret));\n\n        System.out.println("How many players?");\n        int players = Integer.parseInt(keyboard.nextLine());\n        // The guide goes in with the players.\n        System.out.println("People inside: " + players + 1);\n    }\n}\n',
      }],
      solution: [{
        name: 'Main.java',
        source: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner keyboard = new Scanner(System.in);\n        String secret = "swordfish";\n\n        System.out.println("What is the secret word?");\n        String typed = keyboard.nextLine();\n        typed = typed.strip();\n        System.out.println("Door opens: " + typed.equals(secret));\n\n        System.out.println("How many players?");\n        int players = Integer.parseInt(keyboard.nextLine());\n        // The guide goes in with the players.\n        System.out.println("People inside: " + (players + 1));\n    }\n}\n',
      }],
      tests: [
        { id: 't1', description: 'The right word gives Door opens: true', assert: printsLine('Door opens:', 'Door opens: true', 'swordfish', '4') },
        { id: 't2', description: 'The right word with spaces around it gives Door opens: true', assert: printsLine('Door opens:', 'Door opens: true', '  swordfish ', '4') },
        { id: 't3', description: 'A wrong word gives Door opens: false', assert: printsLine('Door opens:', 'Door opens: false', 'goldfish', '4') },
        { id: 't4', description: 'Capital letters matter: Swordfish gives Door opens: false', assert: printsLine('Door opens:', 'Door opens: false', 'Swordfish', '4') },
        { id: 't5', description: '4 players and the guide are People inside: 5', assert: printsLine('People inside:', 'People inside: 5', 'swordfish', '4') },
        { id: 't6', description: '9 players and the guide are People inside: 10', assert: printsLine('People inside:', 'People inside: 10', 'swordfish', '9') },
      ],
      solutionAfterAttempts: 4,
      rootCause: 'There were three bugs:\n\n- `typed == secret` asked whether both are the same copy. What somebody types is always a separate copy, so the answer was false. `equals` compares the characters.\n- `typed.strip();` made a new text, but nobody stored it.\n- `"..." + players + 1` glued the 1 to the text. The brackets make it a sum.',
    },
    {
      kind: 'order',
      id: 'ask-in-order',
      title: 'Ask, Read, Work It Out',
      brief: 'Put the lines of a small program in order. It makes its Scanner first. Then it asks for an age and prints the age in ten years.',
      difficulty: 2,
      xp: 60,
      hints: ['The import is always at the top of the file.', 'A line of text has to be turned into a number before you do a sum.'],
      items: [
        { id: 'import', label: 'import java.util.Scanner;' },
        { id: 'make', label: 'Scanner keyboard = new Scanner(System.in);' },
        { id: 'ask', label: 'System.out.print("Your age? ");' },
        { id: 'read', label: 'String answer = keyboard.nextLine();' },
        { id: 'parse', label: 'int age = Integer.parseInt(answer);' },
        { id: 'print', label: 'System.out.println("In ten years: " + (age + 10));' },
      ],
      orderingRules: [
        { before: 'import', after: 'make', reason: 'The import is at the top of the file, above the class.' },
        { before: 'make', after: 'ask', reason: 'Here the Scanner is made once, at the start, before the first question.' },
        { before: 'ask', after: 'read', reason: 'Print the question first. If you read first, the person sees nothing and does not know what to type.' },
        { before: 'read', after: 'parse', reason: 'There must be a text before you can turn it into a number.' },
        { before: 'parse', after: 'print', reason: 'The sum needs the int called age.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'quiz',
      title: 'Text Without Traps',
      brief: 'Predict what the text looks like, and spot the traps.',
      difficulty: 2,
      xp: 90,
      hints: ['A text method never changes the old text.', 'Count positions from 0.'],
      passThreshold: 0.75,
      questions: [
        {
          id: 'q1', type: 'fill', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: 'String word = "notebook";\nword.substring(0, 4);\nSystem.out.println(word);',
          accept: ['notebook'], explanation: 'substring gives back "note", but nobody stores it. word is still the whole text.',
        },
        {
          id: 'q2', type: 'fill', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: 'String fruit = "lemon";\nSystem.out.println(fruit.charAt(2) + fruit.substring(3));',
          accept: ['mon'], explanation: 'Position 2 is m: l is 0 and e is 1. From position 3 to the end you get "on".',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario', prompt: 'A person types yes. Your program says `answer == "yes"`, and the result is false. Why?',
          options: [
            { id: 'a', text: 'The Scanner puts quotes around the answer', feedback: 'It gives you only what was typed.' },
            { id: 'b', text: 'Java needs `===` for text', feedback: '`===` belongs to JavaScript. It does not build in Java.' },
            { id: 'c', text: 'The typed text is a different copy, and == only asks whether it is the same copy' },
          ],
          correct: ['c'], explanation: '`answer.equals("yes")` compares the characters and gives true.',
        },
        {
          id: 'q4', type: 'choice', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: 'System.out.println("%d teas: %.2f".formatted(2, 3.5));',
          options: [
            { id: 'a', text: '`2 teas: 3.5`', feedback: '%.2f always shows two digits after the point.' },
            { id: 'b', text: '`2 teas: 3.50`' },
            { id: 'c', text: '`%d teas: %.2f`', feedback: 'formatted replaces the placeholders with the values.' },
            { id: 'd', text: '`2.00 teas: 3.5`', feedback: '%d shows a whole number without a point.' },
          ],
          correct: ['b'], explanation: 'The 2 goes into %d, and 3.5 goes into %.2f, which shows it as 3.50.',
        },
        {
          id: 'q5', type: 'fill', style: 'fill-gap', prompt: 'Which word is missing? The text in answer should become a whole number.', codeLanguage: 'java',
          code: 'String answer = "42";\nint number = Integer.____(answer);',
          accept: ['parseInt'], explanation: '`Integer.parseInt` reads the digits in a text and gives you an int.',
        },
        {
          id: 'q6', type: 'choice', style: 'code-reading', prompt: 'A person types 30, then Ada. What ends up in name?', codeLanguage: 'java',
          code: 'int age = keyboard.nextInt();\nString name = keyboard.nextLine();',
          options: [
            { id: 'a', text: 'An empty text' },
            { id: 'b', text: 'Ada', feedback: 'That is what you would expect. But nextInt leaves the end of its line behind.' },
            { id: 'c', text: '30', feedback: 'The number was already read by nextInt.' },
          ],
          correct: ['a'], explanation: 'nextInt reads 30, but not the end of that line. nextLine then reads the empty rest of it.',
        },
      ],
    },
  ],
  masteryRequires: ['library-card', 'quiz'],
};

/* ================================================================== */
/* java.flow                                                            */
/* ================================================================== */

const flow: Lesson = {
  estimatedMinutes: 65,
  objectives: [
    { id: 'o1', text: 'Write conditions that Java accepts: they must be true or false.' },
    { id: 'o2', text: 'Choose between several values with the arrow form of switch.' },
    { id: 'o3', text: 'Make an array with a type and a fixed length, and fill it.' },
    { id: 'o4', text: 'Go through an array with for and with for-each, and stop early with break.' },
    { id: 'o5', text: 'Explain why a program stops when it uses a place that is not in the array.' },
  ],
  newTerms: [
    { term: 'condition', plain: 'The part in brackets after if or while. In Java it must be a boolean.' },
    { term: 'array', plain: 'A row of values of one type. Its length is fixed when you make it.', concept: 'java-arrays' },
    { term: 'index', plain: 'The number of a place in an array. The first place has index 0.' },
    { term: 'for-each loop', plain: 'A loop that hands you every value of an array, one after another.' },
    { term: 'exception', plain: 'Java\'s word for an error that happens while a program runs. If nothing deals with it, the program stops.', concept: 'error-handling' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A roller coaster',
      intro: 'You know conditions, loops and lists from JavaScript. A roller coaster shows how strict Java is with them.',
      pairs: [
        { icon: '📏', everyday: 'The height gate: you may ride, or you may not. "Nearly" does not exist', idea: 'A [[condition]]: only true or false' },
        { icon: '🎢', everyday: 'A train with 8 seats. Nobody can add a seat during the ride', idea: 'An [[array]]: its length is fixed' },
        { icon: '🔢', everyday: 'A number on every seat', idea: 'The [[index]], which starts at 0' },
        { icon: '👷', everyday: 'A worker who checks every seat belt, from the first to the last', idea: 'A [[for-each loop]]' },
        { icon: '🛑', everyday: 'The stop button', idea: '`break`: leaves the loop at once' },
      ],
      limits: 'A guest without a seat can wait for the next train. A program that uses a seat that does not exist stops.',
    },
    {
      kind: 'code',
      heading: 'if and else look the same',
      language: 'java',
      code: 'int height = 125;\nboolean withAdult = true;\n\nif (height >= 140) {\n    System.out.println("You can ride alone.");\n} else if (height >= 120 && withAdult) {\n    System.out.println("You can ride with an adult.");\n} else {\n    System.out.println("Sorry, not today.");\n}',
      caption: 'This prints: You can ride with an adult. && means and, || means or, ! means not, as in JavaScript.',
    },
    {
      kind: 'text',
      heading: 'What is different: true or false, nothing else',
      body: 'JavaScript lets you write `if (tickets)`. A number other than 0 counts as true.\n\nJava has no truthy or falsy values. The condition must be a boolean, so say what you mean: `if (tickets > 0)`.\n\nFor text, use text methods. `if (name.equals("Ada"))` compares, and `if (name.isBlank())` is true for an empty text or only spaces.\n\nThere is no `===` in Java. Compare numbers with `==`.',
    },
    {
      kind: 'code',
      heading: 'Java refuses a number as a condition',
      language: 'java',
      code: 'int tickets = 3;\nif (tickets) {\n    System.out.println("Come in!");\n}',
      caption: 'This does not build. The compiler says: incompatible types: int cannot be converted to boolean.',
    },
    {
      kind: 'code',
      heading: 'Many choices: first with if',
      language: 'java',
      code: 'String day = "SUN";\n\nif (day.equals("SAT") || day.equals("SUN")) {\n    System.out.println("Open until 10");\n} else if (day.equals("MON")) {\n    System.out.println("Closed");\n} else {\n    System.out.println("Open until 6");\n}',
      caption: 'This works, but you write day.equals again and again. Each line asks about the same variable.',
    },
    {
      kind: 'code',
      heading: 'The same with switch and arrows',
      language: 'java',
      code: 'String day = "SUN";\n\nswitch (day) {\n    case "SAT", "SUN" -> System.out.println("Open until 10");\n    case "MON" -> System.out.println("Closed");\n    default -> System.out.println("Open until 6");\n}',
      caption: 'switch names the variable once. Each case lists the values it is for. Only the matching arrow runs. default is like else: it takes all the rest.',
    },
    {
      kind: 'code',
      heading: 'A switch that gives you a value',
      language: 'java',
      code: 'String day = "SUN";\n\nint price = switch (day) {\n    case "SAT", "SUN" -> 12;\n    default -> 9;\n};\nSystem.out.println(price);   // 12',
      caption: 'Here the arrow points at a value, and that value lands in price. Now there is a semicolon at the end. Every possible day needs an answer, so leave default in.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'The older form with a colon',
      body: 'Older Java code writes `case "MON":` and needs a `break` after each case, as in JavaScript. Without it, Java runs on into the next case.\n\nThe arrow form cannot go wrong like that. Use it in new code.',
    },
    {
      kind: 'code',
      heading: 'while and for',
      language: 'java',
      code: 'int fuel = 3;\nwhile (fuel > 0) {\n    System.out.println("Fuel: " + fuel);\n    fuel--;\n}\n\nfor (int lap = 1; lap <= 3; lap++) {\n    System.out.println("Lap " + lap);\n}',
      caption: 'The only new thing is int in place of let. The variable lap exists only inside its loop.',
    },
    {
      kind: 'code',
      heading: 'Arrays have a type and a fixed length',
      language: 'java',
      code: 'int[] waits = {15, 40, 5};          // three ints, already filled\nSystem.out.println(waits[0]);       // 15\nwaits[0] = 20;                      // you can change a value\nSystem.out.println(waits.length);   // 3: no brackets after length\nSystem.out.println(waits[waits.length - 1]);   // 5: the last one',
      caption: 'int[] means a row of ints. The values stand in braces, not in square brackets. Text has length() with brackets, and an array has length without.',
    },
    {
      kind: 'code',
      heading: 'When you do not know the values yet',
      language: 'java',
      code: 'String[] riders = new String[4];    // four empty places for text\nriders[0] = "Noor";                 // fill the first one\n\nint people = 3;\nint[] numbers = new int[people];    // the length can be a variable\nSystem.out.println(numbers.length); // 3',
      caption: 'new makes the row of places. The number in the square brackets says how many.',
    },
    {
      kind: 'text',
      heading: 'What you cannot do with an array',
      body: 'You cannot put text into an `int[]`. All values have the same type.\n\nThere is no `push`. If you made four places, there are four places for good. A later lesson shows lists that can grow.\n\nA new array is not empty. Java fills it: every int is 0, every double is 0.0, every boolean is false. A place for text holds null, which means "nothing here yet".',
    },
    {
      kind: 'code',
      heading: 'Fill an array from the keyboard',
      language: 'java',
      code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner keyboard = new Scanner(System.in);\n        int[] ages = new int[3];\n        for (int i = 0; i < ages.length; i++) {\n            ages[i] = Integer.parseInt(keyboard.nextLine());\n        }\n        System.out.println("The first age is " + ages[0]);\n    }\n}',
      caption: 'In the first round i is 0, so the first answer goes to place 0. Then comes place 1, then place 2. Each round reads one line.',
    },
    {
      kind: 'trace',
      heading: 'Find the longest wait',
      intro: 'The loop looks at every place. `longest` keeps the biggest value so far.',
      language: 'java',
      code: 'int[] waits = {15, 40, 5};\nint longest = waits[0];\nfor (int i = 1; i < waits.length; i++) {\n    if (waits[i] > longest) {\n        longest = waits[i];\n    }\n}\nSystem.out.println("Longest: " + longest);',
      steps: [
        { line: 1, say: 'An array with three places: index 0, 1 and 2.', vars: { waits: '{15, 40, 5}' } },
        { line: 2, say: 'Start with the first value. Until now it is the longest.', vars: { waits: '{15, 40, 5}', longest: '15' } },
        { line: 3, say: 'Start at index 1, because we have already used index 0. 1 is less than 3, so go in.', vars: { waits: '{15, 40, 5}', longest: '15', i: '1' } },
        { line: 4, say: 'Is 40 more than 15? Yes.', vars: { waits: '{15, 40, 5}', longest: '15', i: '1' } },
        { line: 5, say: 'Keep 40.', vars: { waits: '{15, 40, 5}', longest: '40', i: '1' } },
        { line: 3, say: 'i becomes 2, and 2 is less than 3. Go in again.', vars: { waits: '{15, 40, 5}', longest: '40', i: '2' } },
        { line: 4, say: 'Is 5 more than 40? No, so nothing changes.', vars: { waits: '{15, 40, 5}', longest: '40', i: '2' } },
        { line: 3, say: 'i becomes 3. 3 is not less than 3, so the loop ends. There is no index 3.', vars: { waits: '{15, 40, 5}', longest: '40' } },
        { line: 8, say: 'Print the result.', vars: { waits: '{15, 40, 5}', longest: '40' }, out: 'Longest: 40' },
      ],
    },
    {
      kind: 'code',
      heading: 'for-each: every value, no index',
      language: 'java',
      code: 'String[] riders = {"Noor", "Sam", "Ida"};\nfor (String rider : riders) {\n    if (rider.equals("Sam")) {\n        System.out.println("Found Sam!");\n        break;                        // leave the loop now\n    }\n    System.out.println("Not " + rider);\n}',
      caption: 'Read the colon as "in". This is what for...of does in JavaScript. It prints: Not Noor, then Found Sam! Ida is never looked at.',
    },
    {
      kind: 'code',
      heading: 'Count and add up',
      language: 'java',
      code: 'int[] waits = {15, 40, 5};\nint total = 0;\nint longWaits = 0;\nfor (int wait : waits) {\n    total += wait;          // add every value\n    if (wait >= 15) {\n        longWaits++;        // count only some of them\n    }\n}\nSystem.out.println(total);      // 60\nSystem.out.println(longWaits);  // 2',
      caption: 'Both variables start at 0 before the loop. There is no break here: to count, you have to look at every value.',
    },
    {
      kind: 'text',
      heading: 'Which loop do I take?',
      body: '- **for-each**, when you want every value and do not care about its place.\n- **for**, when you need the index, for example to change a value in the array.\n- **while**, when you do not know how many rounds there will be.\n\nIn a for-each loop, `rider` is a variable of its own. `rider = "Bo";` changes only that variable, not the array.',
    },
    {
      kind: 'trace',
      heading: 'One place too far',
      intro: 'JavaScript gives you undefined for a place that does not exist. Watch what Java does.',
      language: 'java',
      code: 'int[] seats = {7, 9};\nSystem.out.println(seats[1]);\nSystem.out.println(seats[2]);\nSystem.out.println("Done");',
      steps: [
        { line: 1, say: 'Two places: index 0 and index 1.', vars: { seats: '{7, 9}' } },
        { line: 2, say: 'Index 1 is the last place.', vars: { seats: '{7, 9}' }, out: '9' },
        { line: 3, say: 'There is no index 2. The program stops with an error, and line 4 never runs. The message names the index and the length.', vars: { seats: '{7, 9}' }, out: 'Exception in thread "main" java.lang.ArrayIndexOutOfBoundsException: Index 2 out of bounds for length 2' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Less than, not less than or equal',
      body: 'With 3 places, the last index is 2. So write `i < waits.length`.\n\nWith `i <= waits.length` the loop goes one step too far, and the program stops. The compiler does not see this mistake, because it happens only when the program runs. Java calls such an error an [[exception]].',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Printing a whole array',
      body: '`System.out.println(waits)` prints something odd, such as [I@1b6d3586.\n\nWrite `System.out.println(Arrays.toString(waits))` to see [15, 40, 5]. It needs `import java.util.Arrays;` at the top of the file.',
    },
    {
      kind: 'summary',
      points: [
        'A condition must be a boolean. Write if (tickets > 0), not if (tickets).',
        'The arrow form of switch runs only the case that matches.',
        'An array has one type and a fixed length. Its index starts at 0.',
        'for-each gives you every value. A for loop gives you the index too.',
        'A wrong index stops the program, so loop while i < array.length.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Writing `for (int i = 0; i <= scores.length; i++)`.', why: 'The last round uses an index that does not exist, and the program stops.', fix: 'Use `<`, or a for-each loop when you do not need the index.' },
    { mistake: 'Starting the search for the biggest value with `int biggest = 0;`.', why: 'When all values are below 0, the answer is 0, and 0 is not in the array.', fix: 'Start with the first value: `int biggest = values[0];`.' },
    { mistake: 'Putting a semicolon after the condition: `if (open); { ... }`.', why: 'The semicolon ends the if. The block below it always runs, and Java does not complain.', fix: 'Write the brace right after the bracket: `if (open) {`.' },
  ],
  realWorld: [
    'A photo is stored as a long row of numbers, one or more for each dot. Programs go through it with loops like these.',
    'Ticket machines use a switch to pick the price for a child, an adult or a group.',
    'Months and days of the week never change in number, so an array with a fixed length suits them well.',
  ],
  activities: [
    {
      kind: 'java',
      id: 'snack-bar',
      title: 'Warm-Up: The Snack Bar',
      brief: 'The program runs already, but four small parts are missing. Each job changes or adds one line.',
      difficulty: 1,
      xp: 50,
      hints: [
        'The condition is a comparison: `coins >= 5`. It takes the place of `false`.',
        'A new case looks like the one above it: `case "L" -> 6;`.',
        'In the loop, `price` holds one value after another: `total += price;`.',
        'The last index is the length minus 1: `prices[prices.length - 1]`.',
      ],
      starter: [{
        name: 'Main.java',
        source: `public class Main {
    public static void main(String[] args) {
        int coins = 6;
        String size = "L";
        int[] prices = {4, 7, 3};

        // 1. Replace false: the condition is true for 5 coins or more.
        if (false) {
            System.out.println("You can buy a drink.");
        } else {
            System.out.println("Not enough coins.");
        }

        // 2. Add a case for "L". Its price is 6.
        int drink = switch (size) {
            case "S" -> 3;
            default -> 0;
        };
        System.out.println("Drink: " + drink);

        // 3. Add every price to total.
        int total = 0;
        for (int price : prices) {

        }
        System.out.println("Total: " + total);

        // 4. Print the last price, not the first one. Use prices.length.
        System.out.println("Last: " + prices[0]);
    }
}
`,
      }],
      solution: [{
        name: 'Main.java',
        source: `public class Main {
    public static void main(String[] args) {
        int coins = 6;
        String size = "L";
        int[] prices = {4, 7, 3};

        // 1. Replace false: the condition is true for 5 coins or more.
        if (coins >= 5) {
            System.out.println("You can buy a drink.");
        } else {
            System.out.println("Not enough coins.");
        }

        // 2. Add a case for "L". Its price is 6.
        int drink = switch (size) {
            case "S" -> 3;
            case "L" -> 6;
            default -> 0;
        };
        System.out.println("Drink: " + drink);

        // 3. Add every price to total.
        int total = 0;
        for (int price : prices) {
            total += price;
        }
        System.out.println("Total: " + total);

        // 4. Print the last price, not the first one. Use prices.length.
        System.out.println("Last: " + prices[prices.length - 1]);
    }
}
`,
      }],
      tests: [
        { id: 't1', description: 'With 6 coins, the first line is You can buy a drink.', assert: 'Check.same("You can buy a drink.", Check.run("Main").lines().findFirst().orElse("(nothing)"))' },
        { id: 't2', description: 'The condition compares coins with a number', assert: codeHas('Main.java', ['if(coins>=5)', 'if(coins>4)', 'if(5<=coins)', 'if(4<coins)'], 'a condition that is true for 5 coins or more', 'another condition') },
        { id: 't3', description: 'The size "L" costs 6: the program prints Drink: 6', assert: printsLine('Drink:', 'Drink: 6') },
        { id: 't4', description: 'The program prints Total: 14', assert: printsLine('Total:', 'Total: 14') },
        { id: 't5', description: 'The program prints Last: 3', assert: printsLine('Last:', 'Last: 3') },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'java',
      id: 'boat-ride',
      title: 'The Boat Ride',
      brief: 'A water park asks how many people are waiting, then asks for the height of each one. Work out who can ride, and what to do.',
      difficulty: 3,
      xp: 120,
      hints: [
        'An array for that many people: `int[] heights = new int[people];`.',
        'Fill it in a `for` loop. In each round, read one line: `heights[i] = Integer.parseInt(keyboard.nextLine());`.',
        'Count with a second loop: `for (int height : heights)`, and add 1 when the height is 120 or more.',
        'For the last step, check 0 first, then 4 or fewer, then all the rest.',
      ],
      input: '5\n130\n118\n120\n95\n150',
      starter: [{
        name: 'Main.java',
        source: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner keyboard = new Scanner(System.in);\n        int people = Integer.parseInt(keyboard.nextLine());\n\n        // 1. Make an array called heights with one int for each person.\n\n        // 2. Fill it: read one line for every place in the array.\n\n        // 3. Count the people who are 120 or taller.\n        int riders = 0;\n\n        System.out.println("Can ride: " + riders);\n\n        // 4. Print one of these lines:\n        //    No boat today      nobody can ride\n        //    One boat           1 to 4 riders\n        //    More boats         5 riders or more\n    }\n}\n',
      }],
      solution: [{
        name: 'Main.java',
        source: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner keyboard = new Scanner(System.in);\n        int people = Integer.parseInt(keyboard.nextLine());\n\n        // 1. Make an array called heights with one int for each person.\n        int[] heights = new int[people];\n\n        // 2. Fill it: read one line for every place in the array.\n        for (int i = 0; i < heights.length; i++) {\n            heights[i] = Integer.parseInt(keyboard.nextLine());\n        }\n\n        // 3. Count the people who are 120 or taller.\n        int riders = 0;\n        for (int height : heights) {\n            if (height >= 120) {\n                riders++;\n            }\n        }\n\n        System.out.println("Can ride: " + riders);\n\n        // 4. Print one of these lines:\n        //    No boat today      nobody can ride\n        //    One boat           1 to 4 riders\n        //    More boats         5 riders or more\n        if (riders == 0) {\n            System.out.println("No boat today");\n        } else if (riders <= 4) {\n            System.out.println("One boat");\n        } else {\n            System.out.println("More boats");\n        }\n    }\n}\n',
      }],
      tests: [
        { id: 't1', description: 'The heights are kept in an array that is made with new int[...]', assert: codeHas('Main.java', ['newint['], 'new int[...] in your code', 'no new int[...] in your code') },
        { id: 't2', description: 'Heights 130, 118 and 150: two can ride, in one boat', assert: 'Check.same("Can ride: 2\\nOne boat", Check.run("Main", "3", "130", "118", "150"))' },
        { id: 't3', description: 'Somebody of exactly 120 can ride, and somebody of 119 cannot', assert: 'Check.same("Can ride: 1\\nOne boat", Check.run("Main", "2", "120", "119"))' },
        { id: 't4', description: 'Four riders fit into one boat', assert: 'Check.same("Can ride: 4\\nOne boat", Check.run("Main", "4", "121", "122", "123", "124"))' },
        { id: 't5', description: 'Five riders need more boats', assert: 'Check.same("Can ride: 5\\nMore boats", Check.run("Main", "6", "121", "122", "123", "124", "100", "125"))' },
        { id: 't6', description: 'When nobody is tall enough, there is no boat', assert: 'Check.same("Can ride: 0\\nNo boat today", Check.run("Main", "2", "90", "100"))' },
        { id: 't7', description: 'It also works when 0 people are waiting', assert: 'Check.same("Can ride: 0\\nNo boat today", Check.run("Main", "0"))' },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'java',
      id: 'frost-report',
      title: 'Bug Hunt: The Frost Report',
      brief: 'A gardener types how many days there are, then the temperature of each day. There is always at least one day. The program should print the warmest temperature and the number of days below 0. It stops with an error, and that is not its only bug.',
      difficulty: 3,
      xp: 120,
      hints: [
        'Read the error: which index did Java want, and how long is the array?',
        'In a very cold week, all numbers are below 0. Which value does `warmest` start with?',
        'When does the last loop stop? Is that what you want when you count?',
      ],
      input: '4\n-3\n2\n-1\n5',
      starter: [{
        name: 'Main.java',
        source: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner keyboard = new Scanner(System.in);\n        int days = Integer.parseInt(keyboard.nextLine());\n        int[] temperatures = new int[days];\n        for (int i = 0; i < days; i++) {\n            temperatures[i] = Integer.parseInt(keyboard.nextLine());\n        }\n\n        int warmest = 0;\n        for (int i = 0; i <= temperatures.length; i++) {\n            if (temperatures[i] > warmest) {\n                warmest = temperatures[i];\n            }\n        }\n        System.out.println("Warmest: " + warmest);\n\n        int frost = 0;\n        for (int temperature : temperatures) {\n            if (temperature < 0) {\n                frost++;\n                break;\n            }\n        }\n        System.out.println("Days with frost: " + frost);\n    }\n}\n',
      }],
      solution: [{
        name: 'Main.java',
        source: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner keyboard = new Scanner(System.in);\n        int days = Integer.parseInt(keyboard.nextLine());\n        int[] temperatures = new int[days];\n        for (int i = 0; i < days; i++) {\n            temperatures[i] = Integer.parseInt(keyboard.nextLine());\n        }\n\n        int warmest = temperatures[0];\n        for (int i = 0; i < temperatures.length; i++) {\n            if (temperatures[i] > warmest) {\n                warmest = temperatures[i];\n            }\n        }\n        System.out.println("Warmest: " + warmest);\n\n        int frost = 0;\n        for (int temperature : temperatures) {\n            if (temperature < 0) {\n                frost++;\n            }\n        }\n        System.out.println("Days with frost: " + frost);\n    }\n}\n',
      }],
      tests: [
        { id: 't1', description: 'Days of 4, 9 and 6: the warmest is 9, with no frost', assert: 'Check.same("Warmest: 9\\nDays with frost: 0", Check.run("Main", "3", "4", "9", "6"))' },
        { id: 't2', description: 'The last day is looked at too: 1, 2 and 8 give Warmest: 8', assert: printsLine('Warmest:', 'Warmest: 8', '3', '1', '2', '8') },
        { id: 't3', description: 'A very cold week: -7, -2 and -5 give Warmest: -2', assert: printsLine('Warmest:', 'Warmest: -2', '3', '-7', '-2', '-5') },
        { id: 't4', description: 'Every day below 0 is counted: -1, 3, -4 and -2 give Days with frost: 3', assert: printsLine('Days with frost:', 'Days with frost: 3', '4', '-1', '3', '-4', '-2') },
        { id: 't5', description: 'A day of exactly 0 is not a frost day', assert: printsLine('Days with frost:', 'Days with frost: 1', '2', '0', '-1') },
      ],
      solutionAfterAttempts: 4,
      rootCause: 'There were three bugs:\n\n- `i <= temperatures.length` went one place too far, and the program stopped.\n- `int warmest = 0` is higher than every temperature in a very cold week. Start with a real value from the array.\n- `break` left the loop after the first frost day. It is right for finding one thing, but wrong for counting.',
    },
    {
      kind: 'match',
      id: 'java-says',
      title: 'What Does Java Say?',
      brief: 'In each card, tickets is an int with the value 3, and seats is an int[] with 3 places. What happens?',
      difficulty: 2,
      xp: 70,
      hints: ['The compiler checks types. It does not check whether an index exists.', 'With 3 places, the last index is 2.'],
      targets: [
        { id: 'works', label: 'It works', detail: 'It builds and runs' },
        { id: 'refused', label: 'It does not build', detail: 'The compiler says no' },
        { id: 'stops', label: 'It stops with an error', detail: 'It builds, and stops while it runs' },
      ],
      cards: [
        { id: 'c1', label: 'if (tickets > 0) { tickets--; }', targetId: 'works', wrongFeedback: 'The condition is a boolean, and tickets is a number. All is well.' },
        { id: 'c2', label: 'if (tickets) { tickets--; }', targetId: 'refused', wrongFeedback: 'tickets is an int. Java wants a boolean in an if.' },
        { id: 'c3', label: 'seats[3] = 10;', targetId: 'stops', wrongFeedback: 'The types are right, so it builds. But the last index is 2.' },
        { id: 'c4', label: 'seats[0] = "Ada";', targetId: 'refused', wrongFeedback: 'Text does not fit into an array of ints, and the compiler sees that.' },
        { id: 'c5', label: 'seats[seats.length - 1] = 10;', targetId: 'works', wrongFeedback: '3 - 1 is 2, which is the last index.' },
        { id: 'c6', label: 'seats.push(10);', targetId: 'refused', wrongFeedback: 'A Java array cannot grow, and it has no push.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'quiz',
      title: 'Follow the Loop',
      brief: 'Run the code in your head, and find what Java refuses.',
      difficulty: 3,
      xp: 90,
      hints: ['Write down the variables after each round.', 'The first index is 0.'],
      passThreshold: 0.75,
      questions: [
        {
          id: 'q1', type: 'fill', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: 'int[] points = {4, 1, 6};\nint total = 0;\nfor (int i = 1; i < points.length; i++) {\n    total += points[i];\n}\nSystem.out.println(total);',
          accept: ['7'], explanation: 'i starts at 1, so the 4 at index 0 is left out: 1 + 6 is 7.',
        },
        {
          id: 'q2', type: 'choice', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: 'String size = "M";\nint price = switch (size) {\n    case "S" -> 5;\n    case "M", "L" -> 8;\n    default -> 10;\n};\nSystem.out.println(price);',
          options: [
            { id: 'a', text: '`5`', feedback: 'That is the price for "S".' },
            { id: 'b', text: '`10`', feedback: 'default is only used when no case matches. An arrow does not run on into the next line.' },
            { id: 'c', text: '`8`' },
            { id: 'd', text: '`18`', feedback: 'Only one arrow is used. Nothing is added up.' },
          ],
          correct: ['c'], explanation: '"M" is in the second case, so the switch gives back 8.',
        },
        {
          id: 'q3', type: 'fill', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: 'int found = 0;\nint[] ages = {12, 30, 45, 8};\nfor (int age : ages) {\n    if (age > 40) {\n        break;\n    }\n    found++;\n}\nSystem.out.println(found);',
          accept: ['2'], explanation: '12 and 30 are counted. At 45 the loop ends at once, so neither 45 nor 8 is counted.',
        },
        {
          id: 'q4', type: 'choice', style: 'code-reading', prompt: 'What happens with this code?', codeLanguage: 'java',
          code: 'int[] rooms = new int[4];\nSystem.out.println(rooms[4]);',
          options: [
            { id: 'a', text: 'It prints 0', feedback: 'A new int array is full of zeros, but only at index 0 to 3.' },
            { id: 'b', text: 'It builds, then stops with an error' },
            { id: 'c', text: 'It does not build', feedback: 'The types are right, so the compiler has nothing to say.' },
            { id: 'd', text: 'It prints undefined', feedback: 'That is JavaScript. Java has no undefined.' },
          ],
          correct: ['b'], explanation: 'Four places have the index 0, 1, 2 and 3. Index 4 is one too far.',
        },
        {
          id: 'q5', type: 'choice', style: 'code-reading', prompt: 'stock is an int. Which condition does Java accept?',
          options: [
            { id: 'a', text: '`if (stock)`', feedback: 'Java does not turn a number into true or false.' },
            { id: 'b', text: '`if (stock = 1)`', feedback: 'One = stores a value. The result is an int, not a boolean.' },
            { id: 'c', text: '`if (stock === 1)`', feedback: 'Java has no ===.' },
            { id: 'd', text: '`if (stock != 0)`' },
          ],
          correct: ['d'], explanation: '`stock != 0` gives true or false. That is what a condition needs.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario', prompt: 'You want to add 1 to every number in an int[]. Which loop can do that?',
          options: [
            { id: 'a', text: 'A for loop with an index: `scores[i]++`' },
            { id: 'b', text: 'A for-each loop: `score++`', feedback: 'score is a variable of its own. The array would not change.' },
            { id: 'c', text: 'No loop can. Arrays never change', feedback: 'The length is fixed, but you can change the values.' },
          ],
          correct: ['a'], explanation: 'With the index you reach the place in the array itself.',
        },
      ],
    },
  ],
  masteryRequires: ['boat-ride', 'quiz'],
};

/* ================================================================== */
/* java.methods                                                         */
/* ================================================================== */

const methods: Lesson = {
  estimatedMinutes: 60,
  objectives: [
    { id: 'o1', text: 'Write a method with parameter types and a return type.' },
    { id: 'o2', text: 'Tell a void method from one that gives back a value.' },
    { id: 'o3', text: 'Leave a method early with return, and call one method from another.' },
    { id: 'o4', text: 'Predict what a method can change when you give it an int or an array.' },
    { id: 'o5', text: 'Give two methods the same name with different parameters.' },
  ],
  newTerms: [
    { term: 'return type', plain: 'The type of the value a method gives back. It stands in front of the method name.', concept: 'java-methods' },
    { term: 'void', plain: 'Stands in place of a return type. It means that the method gives nothing back.' },
    { term: 'argument', plain: 'The value you hand over when you call a method. It lands in the parameter.' },
    { term: 'static', plain: 'The method belongs to the class itself. You can call it right away.' },
    { term: 'overloading', plain: 'Two or more methods with the same name and different parameters.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Machines in a shopping street',
      intro: 'A method is like a machine. You can see from the outside what goes in and what comes out.',
      pairs: [
        { icon: '🪙', everyday: 'A coin slot: it takes coins and nothing else', idea: 'A parameter with its type' },
        { icon: '☕', everyday: 'A coffee machine: money goes in, coffee comes out', idea: 'A method with a [[return type]]' },
        { icon: '🔔', everyday: 'A doorbell: it does something, but gives you nothing to take away', idea: 'A [[void]] method' },
        { icon: '📄', everyday: 'Giving somebody a photocopy: your own paper stays as it is', idea: 'Giving a method an int' },
        { icon: '🔑', everyday: 'Giving somebody a copy of your house key: they can move your chairs', idea: 'Giving a method an array' },
      ],
      limits: 'A machine takes a wrong coin and spits it out again. Java checks every call before the program starts, so a wrong value never gets in.',
    },
    {
      kind: 'code',
      heading: 'A function in Java',
      language: 'java',
      code: '// JavaScript: function fare(km) { return 3 + km * 1.5; }\n\nstatic double fare(int km) {\n    return 3 + km * 1.5;\n}\n\nSystem.out.println(fare(10));   // 18.0',
      caption: 'Java wants two more things from you: the type of what goes in, and the type of what comes out.',
    },
    {
      kind: 'steps',
      heading: 'Reading the first line of a method',
      steps: [
        { title: '`static`', detail: 'The method belongs to the class, just like main. More about this word below.' },
        { title: '`double`', detail: 'The [[return type]]: this method always gives back a double.' },
        { title: '`fare`', detail: 'The name. It starts with a small letter. A verb is often good, such as `printBill`.' },
        { title: '`(int km)`', detail: 'The parameter, with its type. Several are split by commas, and each one needs its own type: `(int km, boolean night)`.' },
      ],
    },
    {
      kind: 'trace',
      heading: 'One method calls another',
      intro: 'Methods stand next to main, inside the class. Watch the program jump into a method and come back.',
      language: 'java',
      code: 'public class Main {\n    public static void main(String[] args) {\n        double price = fare(10);\n        printBill("Ana", price);\n    }\n\n    static double fare(int km) {\n        return 3 + km * 1.5;\n    }\n\n    static void printBill(String name, double amount) {\n        System.out.println(name + " pays " + amount);\n    }\n}',
      steps: [
        { line: 2, say: 'The program starts in main, as always. The order of the methods in the class does not matter.' },
        { line: 3, say: 'main calls fare and hands over the [[argument]] 10. main waits here.' },
        { line: 7, say: 'The 10 lands in the parameter km.', vars: { km: '10' } },
        { line: 8, say: 'Work out 3 + 15.0 and send the result back.', vars: { km: '10' } },
        { line: 3, say: 'main goes on. The 18.0 is stored in price. km is gone.', vars: { price: '18.0' } },
        { line: 4, say: 'main calls printBill with two arguments. They must be in the right order.', vars: { price: '18.0' } },
        { line: 11, say: 'Each value lands in its own parameter.', vars: { name: '"Ana"', amount: '18.0' } },
        { line: 12, say: 'Print the line. void means that nothing is sent back.', vars: { name: '"Ana"', amount: '18.0' }, out: 'Ana pays 18.0' },
        { line: 5, say: 'main is finished, and so is the program.', vars: { price: '18.0' } },
      ],
    },
    {
      kind: 'text',
      heading: 'Where do methods go?',
      body: 'A method stands directly in the class, next to main. It is never inside main, and never inside another method.\n\nSo close main with its brace first. Then start the new method.\n\nShort examples in this lesson leave out the class. The methods come first there. The lines after them belong in main.',
    },
    {
      kind: 'code',
      heading: 'Three calls that Java refuses',
      language: 'java',
      code: 'static int twice(int n) {\n    return n * 2;\n}\n\ntwice("four");            // text does not fit into an int\ntwice(4, 5);              // one number too many\nString s = twice(4);      // an int comes back, not text',
      caption: 'This does not build. JavaScript would run all three and give you something strange.',
    },
    {
      kind: 'code',
      heading: 'Leave early with return',
      language: 'java',
      code: 'static String size(int kilos) {\n    if (kilos <= 0) {\n        return "unknown";   // done: the rest is skipped\n    }\n    if (kilos > 20) {\n        return "large";\n    }\n    return "small";\n}\n\nSystem.out.println(size(25));   // large',
      caption: 'Deal with the odd cases first, and leave. In a void method you can write return; without a value.',
    },
    {
      kind: 'code',
      heading: 'A method that answers yes or no',
      language: 'java',
      code: '// The long way\nstatic boolean isWarm(int degrees) {\n    if (degrees > 20) {\n        return true;\n    }\n    return false;\n}\n\n// The short way: the comparison is already true or false\nstatic boolean isHot(int degrees) {\n    return degrees > 30;\n}\n\nif (isWarm(25)) {\n    System.out.println("Open the window");\n}\nSystem.out.println(isHot(25));   // false',
      caption: 'You can use such a method right inside an if. Its answer is the condition.',
    },
    {
      kind: 'code',
      heading: 'An array goes in, one number comes out',
      language: 'java',
      code: 'static int sum(int[] numbers) {\n    int total = 0;\n    for (int number : numbers) {\n        total += number;\n    }\n    return total;       // after the loop, not inside it\n}\n\nint[] points = {5, 2, 4};\nSystem.out.println(sum(points));                  // 11\nSystem.out.println(sum(new int[] {1, 2}));        // 3',
      caption: 'A return inside the loop would end the method in the first round. The last line makes an array right in the call. A method can also give back an array: its return type is then int[].',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'missing return statement',
      body: 'If a method has a return type, every way through it must return one.\n\nTake away the last line of `size`, and it does not build. Java asks: what comes back for 5 kilos? The message is "missing return statement".',
    },
    {
      kind: 'trace',
      heading: 'What a method can change',
      intro: 'The method gets an int and an array, and changes both. Look at what main sees afterwards.',
      language: 'java',
      code: 'public class Main {\n    public static void main(String[] args) {\n        int price = 10;\n        int[] prices = {10, 20};\n        raise(price, prices);\n        System.out.println(price);\n        System.out.println(prices[0]);\n    }\n\n    static void raise(int one, int[] all) {\n        one = one + 5;\n        all[0] = all[0] + 5;\n    }\n}',
      steps: [
        { line: 3, say: 'The variable price holds the number 10 itself.', vars: { price: '10' } },
        { line: 4, say: 'The variable prices holds a reference: the way to the array.', vars: { price: '10', prices: '{10, 20}' } },
        { line: 5, say: 'Call raise. Java copies what is in each variable.', vars: { price: '10', prices: '{10, 20}' } },
        { line: 10, say: 'one is a copy of the number. all is a copy of the reference, so it leads to the same array.', vars: { one: '10', all: '{10, 20}' } },
        { line: 11, say: 'Only the copy changes.', vars: { one: '15', all: '{10, 20}' } },
        { line: 12, say: 'Follow the reference and change the array itself. There is only one array.', vars: { one: '15', all: '{15, 20}' } },
        { line: 6, say: 'Back in main. price was never touched.', vars: { price: '10', prices: '{15, 20}' }, out: '10' },
        { line: 7, say: 'But the array has changed.', vars: { price: '10', prices: '{15, 20}' }, out: '15' },
      ],
    },
    {
      kind: 'text',
      heading: 'The rule behind it',
      body: 'Java always hands over a **copy of what is in the variable**.\n\n- An int variable holds the number, so the method gets a copy of the number.\n- An array variable holds a reference, so the method gets a copy of the reference. Both lead to one array.\n\nSo `all[0] = 15;` is seen outside. But `all = new int[5];` is not: it only makes the method\'s own copy lead somewhere else.\n\nIf an int should change, return the new value and store it: `price = raised(price);`.',
    },
    {
      kind: 'code',
      heading: 'Same name, different parameters',
      language: 'java',
      code: 'static double ticket(int people) {\n    return people * 8.0;\n}\n\nstatic double ticket(int people, boolean student) {\n    if (student) {\n        return people * 5.0;\n    }\n    return ticket(people);      // calls the other one\n}\n\nSystem.out.println(ticket(2));          // 16.0\nSystem.out.println(ticket(2, true));    // 10.0',
      caption: 'Java looks at the arguments and picks the method that fits. This is called overloading.',
    },
    {
      kind: 'callout',
      tone: 'insight',
      title: 'You have used overloading already',
      body: '`System.out.println` takes a text, an int, a double or a boolean. There is one println for each of them.\n\nThe parameters must differ in their number, their types or the order of the types. Another return type alone is not enough: that does not build.',
    },
    {
      kind: 'text',
      heading: 'Why static, for now',
      body: 'main is [[static]]: it runs before you have made anything. From there, you can call other static methods of the class directly.\n\nLeave the word out, and the compiler says: non-static method cannot be referenced from a static context.\n\nThe next lesson shows methods without static. Until then, put it in front of every method you write.',
    },
    {
      kind: 'summary',
      points: [
        'A method names the type of every parameter and the type of what it gives back.',
        'void means that nothing comes back. All other methods must return a value on every way through.',
        'return ends the method at once.',
        'A method gets copies. A copy of a reference still leads to the same array.',
        'Methods may share a name when their parameters differ.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Calling `addTip(bill);` and expecting bill to change.', why: 'The method got a copy of the number. The new value came back, but nobody stored it.', fix: 'Write `bill = addTip(bill);`.' },
    { mistake: 'Writing a method inside main.', why: 'In Java, a method stands directly in the class, not inside another method.', fix: 'Close main with its brace first, then start the new method.' },
    { mistake: 'Printing the result in the method when the caller needs it.', why: 'A printed value is only on the screen. Other code cannot use it.', fix: 'Return the value, and let the caller decide whether to print it.' },
  ],
  realWorld: [
    'Java comes with thousands of ready-made methods. You have used `Integer.parseInt`, and `Math.round` is another one.',
    'In a team, one person can use your method after reading only its first line: the name, what goes in and what comes out.',
    'Automatic checks for a program call its methods with many values and compare what comes back. The labs here do the same.',
  ],
  activities: [
    {
      kind: 'java',
      id: 'first-methods',
      title: 'Warm-Up: Three Small Methods',
      brief: 'Fill three methods with one line each, then call one of them from main.',
      difficulty: 1,
      xp: 50,
      hints: [
        'twice gives back a sum: `return n * 2;`.',
        'A comparison is already true or false: `return age >= 18;`.',
        'greet is void, so it prints and gives nothing back: `System.out.println("Hello, " + name + "!");`.',
        'In main, store what comes back: `int result = twice(21);`.',
      ],
      starter: [{
        name: 'Main.java',
        source: `public class Main {
    public static void main(String[] args) {
        // 4. Replace the 0: call twice with 21, and store what comes back.
        int result = 0;
        System.out.println("Twice: " + result);

        greet("Mia");
    }

    // 1. Give back n times 2.
    static int twice(int n) {
        return 0;
    }

    // 2. Give back true for 18 or older, and false for younger.
    static boolean isAdult(int age) {
        return false;
    }

    // 3. Print a greeting with the name, like this: Hello, Mia!
    static void greet(String name) {
    }
}
`,
      }],
      solution: [{
        name: 'Main.java',
        source: `public class Main {
    public static void main(String[] args) {
        // 4. Replace the 0: call twice with 21, and store what comes back.
        int result = twice(21);
        System.out.println("Twice: " + result);

        greet("Mia");
    }

    // 1. Give back n times 2.
    static int twice(int n) {
        return n * 2;
    }

    // 2. Give back true for 18 or older, and false for younger.
    static boolean isAdult(int age) {
        return age >= 18;
    }

    // 3. Print a greeting with the name, like this: Hello, Mia!
    static void greet(String name) {
        System.out.println("Hello, " + name + "!");
    }
}
`,
      }],
      tests: [
        { id: 't1', description: 'twice(4) gives back 8, and twice(10) gives back 20', assert: 'Check.same(8, Main.twice(4)) && Check.same(20, Main.twice(10))' },
        { id: 't2', description: 'isAdult is true for 18 and 40, and false for 17', assert: 'Check.same("18: true, 40: true, 17: false", "18: " + Main.isAdult(18) + ", 40: " + Main.isAdult(40) + ", 17: " + Main.isAdult(17))' },
        { id: 't3', description: 'greet("Zoe") prints Hello, Zoe!', assert: 'Check.same("Hello, Zoe!", Check.prints(() -> Main.greet("Zoe")))' },
        { id: 't4', description: 'main calls twice(21), and the program prints Twice: 42', assert: printsLine('Twice:', 'Twice: 42') },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'java',
      id: 'parcel-desk',
      title: 'The Parcel Desk',
      brief: 'Write the methods for a parcel desk. The checks call each method with their own values, so main is only for you to try things.',
      difficulty: 3,
      xp: 130,
      hints: [
        'isHeavy can be one line: `return kilos > 20;`. The comparison is already true or false.',
        'In label, call isHeavy inside an if, and return early with the heavy label.',
        'In totalCost, start with `double total = 0;`. Then add `cost(kilos)` in a for-each loop.',
        'The second cost has the same name and one more parameter: `static double cost(double kilos, boolean express)`.',
      ],
      starter: [{
        name: 'Main.java',
        source: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println(cost(2));\n        System.out.println(label("Oslo", 25));\n    }\n\n    // 1. A parcel costs 4.0, and 1.5 more for each kilo.\n    //    So 2 kilos cost 7.0.\n    static double cost(double kilos) {\n        return 0;\n    }\n\n    // 2. A parcel is heavy when it has more than 20 kilos.\n    static boolean isHeavy(double kilos) {\n        return false;\n    }\n\n    // 3. Give back the city in capital letters: OSLO\n    //    For a heavy parcel, put HEAVY and a space in front: HEAVY OSLO\n    //    Call isHeavy to find out.\n    static String label(String city, double kilos) {\n        return city;\n    }\n\n    // 4. Add up the cost of all parcels. The array holds the kilos of each one.\n    static double totalCost(double[] parcels) {\n        return 0;\n    }\n\n    // 5. Write a second method called cost, with two parameters:\n    //    double kilos, then boolean express.\n    //    An express parcel costs double. The others cost the same as before.\n\n}\n',
      }],
      solution: [{
        name: 'Main.java',
        source: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println(cost(2));\n        System.out.println(label("Oslo", 25));\n    }\n\n    // 1. A parcel costs 4.0, and 1.5 more for each kilo.\n    //    So 2 kilos cost 7.0.\n    static double cost(double kilos) {\n        return 4.0 + kilos * 1.5;\n    }\n\n    // 2. A parcel is heavy when it has more than 20 kilos.\n    static boolean isHeavy(double kilos) {\n        return kilos > 20;\n    }\n\n    // 3. Give back the city in capital letters: OSLO\n    //    For a heavy parcel, put HEAVY and a space in front: HEAVY OSLO\n    //    Call isHeavy to find out.\n    static String label(String city, double kilos) {\n        if (isHeavy(kilos)) {\n            return "HEAVY " + city.toUpperCase();\n        }\n        return city.toUpperCase();\n    }\n\n    // 4. Add up the cost of all parcels. The array holds the kilos of each one.\n    static double totalCost(double[] parcels) {\n        double total = 0;\n        for (double kilos : parcels) {\n            total += cost(kilos);\n        }\n        return total;\n    }\n\n    // 5. Write a second method called cost, with two parameters:\n    //    double kilos, then boolean express.\n    //    An express parcel costs double. The others cost the same as before.\n    static double cost(double kilos, boolean express) {\n        if (express) {\n            return cost(kilos) * 2;\n        }\n        return cost(kilos);\n    }\n}\n',
      }],
      tests: [
        { id: 't1', description: 'cost(2) gives back 7.0, and cost(3.5) gives back 9.25', assert: 'Check.same(7.0, Main.cost(2)) && Check.same(9.25, Main.cost(3.5))' },
        { id: 't2', description: 'isHeavy is true for 20.5 kilos, and false for exactly 20', assert: 'Check.same("20.5: true, 20: false, 3: false", "20.5: " + Main.isHeavy(20.5) + ", 20: " + Main.isHeavy(20) + ", 3: " + Main.isHeavy(3))' },
        { id: 't3', description: 'label gives OSLO for 5 kilos to Oslo, and HEAVY ROMA for 30 kilos to Roma', assert: 'Check.same("OSLO", Main.label("Oslo", 5)) && Check.same("HEAVY ROMA", Main.label("Roma", 30))' },
        { id: 't4', description: 'totalCost adds up both parcels: 2 kilos and 3 kilos cost 15.5 together', assert: 'Check.same(15.5, Main.totalCost(new double[] {2, 3}))' },
        { id: 't5', description: 'totalCost of no parcels is 0', assert: 'Check.same(0.0, Main.totalCost(new double[] {}))' },
        { id: 't6', description: 'The second method: cost(2, true) gives back 14.0, and cost(2, false) gives back 7.0', assert: 'Check.same(14.0, Main.cost(2, true)) && Check.same(7.0, Main.cost(2, false))' },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'java',
      id: 'hotel-bill',
      title: 'Bug Hunt: The Hotel Bill',
      brief: 'The program adds up the nights of a hotel stay, adds breakfast for 12 euros per guest, and shows the prices with 10 euros off. Three things are wrong. For 2 guests the bill should be 290, then 314 with breakfast.',
      difficulty: 4,
      xp: 130,
      hints: [
        'sum gives back 80, which is only the first night. When does return end the method?',
        'addBreakfast works out the right number. What does main do with the value that comes back?',
        'cheaper gets a copy of the reference, so it changes the array of main. Make a new array in the method, and fill that one.',
      ],
      input: '2',
      starter: [{
        name: 'Main.java',
        source: 'import java.util.Arrays;\nimport java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner keyboard = new Scanner(System.in);\n        int guests = Integer.parseInt(keyboard.nextLine());\n        int[] nights = {80, 90, 120};\n\n        int bill = sum(nights);\n        System.out.println("Nights: " + bill);\n        addBreakfast(bill, guests);\n        System.out.println("With breakfast: " + bill);\n\n        int[] offer = cheaper(nights);\n        System.out.println("Offer: " + Arrays.toString(offer));\n        System.out.println("Normal: " + Arrays.toString(nights));\n    }\n\n    // Gives back all prices added up.\n    static int sum(int[] prices) {\n        int total = 0;\n        for (int price : prices) {\n            total += price;\n            return total;\n        }\n        return total;\n    }\n\n    // Gives back the bill with 12 more for each guest.\n    static int addBreakfast(int bill, int guests) {\n        return bill + guests * 12;\n    }\n\n    // Gives back new prices, each 10 lower. The old prices must stay.\n    static int[] cheaper(int[] prices) {\n        int[] result = prices;\n        for (int i = 0; i < prices.length; i++) {\n            result[i] = prices[i] - 10;\n        }\n        return result;\n    }\n}\n',
      }],
      solution: [{
        name: 'Main.java',
        source: 'import java.util.Arrays;\nimport java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner keyboard = new Scanner(System.in);\n        int guests = Integer.parseInt(keyboard.nextLine());\n        int[] nights = {80, 90, 120};\n\n        int bill = sum(nights);\n        System.out.println("Nights: " + bill);\n        bill = addBreakfast(bill, guests);\n        System.out.println("With breakfast: " + bill);\n\n        int[] offer = cheaper(nights);\n        System.out.println("Offer: " + Arrays.toString(offer));\n        System.out.println("Normal: " + Arrays.toString(nights));\n    }\n\n    // Gives back all prices added up.\n    static int sum(int[] prices) {\n        int total = 0;\n        for (int price : prices) {\n            total += price;\n        }\n        return total;\n    }\n\n    // Gives back the bill with 12 more for each guest.\n    static int addBreakfast(int bill, int guests) {\n        return bill + guests * 12;\n    }\n\n    // Gives back new prices, each 10 lower. The old prices must stay.\n    static int[] cheaper(int[] prices) {\n        int[] result = new int[prices.length];\n        for (int i = 0; i < prices.length; i++) {\n            result[i] = prices[i] - 10;\n        }\n        return result;\n    }\n}\n',
      }],
      tests: [
        { id: 't1', description: 'sum adds up every price: 5, 6 and 7 give 18', assert: 'Check.same(18, Main.sum(new int[] {5, 6, 7}))' },
        { id: 't2', description: 'For 2 guests, the program prints With breakfast: 314', assert: printsLine('With breakfast:', 'With breakfast: 314', '2') },
        { id: 't3', description: 'For 5 guests, the program prints With breakfast: 350', assert: printsLine('With breakfast:', 'With breakfast: 350', '5') },
        { id: 't4', description: 'cheaper gives back prices that are 10 lower: 50 and 60 become 40 and 50', assert: 'Check.same(new int[] {40, 50}, Main.cheaper(new int[] {50, 60}))' },
        { id: 't5', description: 'cheaper does not change the array it was given', assert: '{ int[] old = {50, 60}; Main.cheaper(old); return Check.same(new int[] {50, 60}, old); }' },
        { id: 't6', description: 'The program prints Normal: [80, 90, 120] at the end', assert: printsLine('Normal:', 'Normal: [80, 90, 120]', '2') },
      ],
      solutionAfterAttempts: 4,
      rootCause: 'There were three bugs:\n\n- In `sum`, a `return` inside the loop ended the method after the first price.\n- main called `addBreakfast` but did not store what came back. The method had only a copy of bill.\n- In `cheaper`, `int[] result = prices;` made no new array. It copied the reference, so both names led to the array of main.',
    },
    {
      kind: 'match',
      id: 'what-comes-back',
      title: 'What Comes Back?',
      brief: 'Pick the best return type for each method.',
      difficulty: 1,
      xp: 60,
      hints: ['Ask yourself: what does the caller get to take away?', 'A method that only prints gives nothing back.'],
      targets: [
        { id: 'void', label: 'void', detail: 'Nothing comes back' },
        { id: 'int', label: 'int', detail: 'A whole number' },
        { id: 'boolean', label: 'boolean', detail: 'Yes or no' },
        { id: 'String', label: 'String', detail: 'Text' },
        { id: 'double', label: 'double', detail: 'A number with a point' },
      ],
      cards: [
        { id: 'c1', label: 'printWelcome: shows a greeting on the screen', targetId: 'void', wrongFeedback: 'It only prints. The caller gets nothing back.' },
        { id: 'c2', label: 'countEmptyRooms: how many rooms are free', targetId: 'int', wrongFeedback: 'You count rooms, so it is a whole number.' },
        { id: 'c3', label: 'isWeekend: whether a day is in the weekend', targetId: 'boolean', wrongFeedback: 'The answer is yes or no. Names that start with "is" often mean a boolean.' },
        { id: 'c4', label: 'initials: turns "Ada Lovelace" into "AL"', targetId: 'String', wrongFeedback: 'Two letters are text. A char holds only one.' },
        { id: 'c5', label: 'averageAge: the ages added up and divided', targetId: 'double', wrongFeedback: 'An average can have a part after the point.' },
        { id: 'c6', label: 'fillWithZeros: sets every place of an array to 0', targetId: 'void', wrongFeedback: 'It changes the array it is given, so it does not have to give anything back.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'quiz',
      title: 'In and Out of Methods',
      brief: 'Follow the calls in your head.',
      difficulty: 3,
      xp: 90,
      hints: ['A method gets copies of the values.', 'return ends the method at once.'],
      passThreshold: 0.75,
      questions: [
        {
          id: 'q1', type: 'fill', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: 'static int price(int age) {\n    if (age < 6) {\n        return 0;\n    }\n    if (age < 18) {\n        return 4;\n    }\n    return 9;\n}\n\nSystem.out.println(price(3) + price(12) + price(40));',
          accept: ['13'], explanation: 'The three calls give back 0, 4 and 9. All are ints, so + adds them up.',
        },
        {
          id: 'q2', type: 'fill', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: 'static void addOne(int n) {\n    n = n + 1;\n}\n\nint score = 5;\naddOne(score);\nSystem.out.println(score);',
          accept: ['5'], explanation: 'n is a copy. Changing the copy does nothing to score.',
        },
        {
          id: 'q3', type: 'choice', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: 'static void clearFirst(int[] list) {\n    list[0] = 0;\n}\n\nint[] scores = {7, 8};\nclearFirst(scores);\nSystem.out.println(scores[0]);',
          options: [
            { id: 'a', text: '`7`', feedback: 'That would be right for an int. Here the method gets a copy of the reference, and it leads to the same array.' },
            { id: 'b', text: '`8`', feedback: 'That is index 1. Nothing moves in the array.' },
            { id: 'c', text: '`0`' },
          ],
          correct: ['c'], explanation: 'list and scores lead to one array, so main sees the change.',
        },
        {
          id: 'q4', type: 'choice', style: 'code-reading', prompt: 'Why does this method not build?', codeLanguage: 'java',
          code: 'static String mood(int hours) {\n    if (hours > 7) {\n        return "rested";\n    }\n}',
          options: [
            { id: 'a', text: 'A String method cannot have an int parameter', feedback: 'What goes in and what comes out can have different types.' },
            { id: 'b', text: 'For 7 hours or fewer, nothing is returned' },
            { id: 'c', text: 'return must not be inside an if', feedback: 'It may be. You have used it to leave early.' },
          ],
          correct: ['b'], explanation: 'The return type is String, so every way through it must return one.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept', prompt: 'You have `static int area(int side)`. Which method can you add to the same class?',
          options: [
            { id: 'a', text: '`static int area(int width, int height)`' },
            { id: 'b', text: '`static double area(int side)`', feedback: 'Only the return type is different. Java could not know which one you mean.' },
            { id: 'c', text: '`static int area(int length)`', feedback: 'Only the name of the parameter is different. For Java, that is the same method twice.' },
          ],
          correct: ['a'], explanation: 'Two parameters in place of one: Java can tell the calls apart.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario', prompt: 'A method called discount gives back the new price. After `discount(price);` the price is still the same. What is missing?',
          options: [
            { id: 'a', text: 'The method should be void', feedback: 'Then you would get nothing back at all.' },
            { id: 'b', text: 'price should be final', feedback: 'Then it could never change.' },
            { id: 'c', text: 'The result has to be stored: `price = discount(price);`' },
          ],
          correct: ['c'], explanation: 'The method works with a copy. What it gives back is lost if nobody stores it.',
        },
      ],
    },
  ],
  masteryRequires: ['parcel-desk', 'quiz'],
};

export const javaStartLessons: Record<string, Lesson> = {
  'java.setup': setup,
  'java.first-program': firstProgram,
  'java.variables': variables,
  'java.text-input': textInput,
  'java.flow': flow,
  'java.methods': methods,
};
