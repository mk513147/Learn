# Curriculum map

> Generated from `src/content/curriculum.ts` by `node scripts/gen-curriculum-map.ts`. Do not edit by hand.

**18 modules · 312 topics · 312 fully authored lessons.**

Tiers: **F** foundation · **C** core · **A** advanced · **X** capstone. ✅ = lesson, exercises and assessment authored; ◌ = outlined (title, summary, prerequisites) and shown honestly as "outline only" in the app.

Prerequisites are *mastery* requirements: a topic unlocks only when every prerequisite has been mastered through its practical work and assessment. Cross-module prerequisites are shown in *italics*.

## 1. Programming Fundamentals

What code is, how it runs, and the building blocks every program is made from.

| | Topic | Tier | Prerequisites | Summary |
|---|---|---|---|---|
| ✅ | What Programming Actually Is | F | — | Programs are precise instructions that transform data; the computer follows them literally. |
| ✅ | How Source Code Executes | F | What Programming Actually Is | What happens between pressing Run and seeing a result, and the two kinds of error. |
| ✅ | Variables, Values & Types | F | How Source Code Executes | Give values names, change them, and tell the kinds of value apart. |
| ✅ | Operators & Expressions | F | Variables, Values & Types | Do sums, compare values and combine true/false answers. |
| ✅ | Conditional Statements | F | Operators & Expressions | Make the program choose: run some code only when something is true. |
| ✅ | Loops | F | Conditional Statements | Repeat instructions without copying them, and stop at exactly the right moment. |
| ✅ | Functions | C | Operators & Expressions | Name a set of instructions, give it inputs and get a result back. |
| ✅ | Where Names Can Be Used (Scope) | C | Functions, Loops | Where each name can be used: blocks, nested functions and names that hide other names. |
| ✅ | Objects | C | Variables, Values & Types | Group related values under one name, and share them safely. |
| ✅ | Arrays | C | Loops, Functions, Objects | Keep many values in order in one list, then search it, change it and transform it. |
| ✅ | Error Handling | C | Functions, Conditional Statements, Objects | Report problems on purpose, recover from them, and always tidy up. |
| ✅ | Debugging Fundamentals | C | Error Handling, Arrays | Find the real cause of a bug with a calm, repeatable method. |
| ✅ | Memory & References | C | Objects, Arrays | Where values live, why two names can share one list, and how to avoid surprise changes. |
| ✅ | Data Structures | A | Arrays, Objects | Pick the right container: lists, lookups, sets, stacks, queues and trees. |
| ✅ | Recursion | A | Functions, Loops | Functions that call themselves to solve a smaller piece of the same problem. |
| ✅ | Algorithms & Complexity | A | Data Structures, Recursion | Step-by-step methods for searching and sorting, and how their work grows with the data. |
| ✅ | Closures | A | Where Names Can Be Used (Scope), Objects | Functions that remember the variables around them, even after the outer function has finished. |

## 2. JavaScript & TypeScript Deep Dive

How JavaScript really works: calls, waiting, copies and memory. And how TypeScript finds mistakes early.

| | Topic | Tier | Prerequisites | Summary |
|---|---|---|---|---|
| ✅ | Callback Functions | C | *Functions*, *Arrays* | Hand a function to another function, which calls it at the right moment. |
| ✅ | Shallow vs Deep Copying | C | *Memory & References* | Make a real copy of an object or a list, and know which parts are still shared. |
| ✅ | Immutability | C | Shallow vs Deep Copying | Update data by making a changed copy, so that nobody gets a surprise. |
| ✅ | Modules | C | *Where Names Can Be Used (Scope)*, *Objects* | Split a program into files that share only what they choose to share. |
| ✅ | Execution Context | C | *How Source Code Executes*, *Where Names Can Be Used (Scope)* | The workspace that JavaScript makes for every call: its names, and a link to the scope outside. |
| ✅ | Hoisting & the TDZ | C | Execution Context | Why some names can be used before their line, and others stop the program. |
| ✅ | The Call Stack | C | Execution Context, *Recursion* | How JavaScript keeps track of calls inside calls, and what happens when there are too many. |
| ✅ | The Event Loop | A | The Call Stack, Callback Functions | How JavaScript waits for things without stopping, and why slow code freezes a page. |
| ✅ | Promises | A | Callback Functions, The Event Loop, *Error Handling* | Work with a value that arrives later, and handle it when it never comes. |
| ✅ | Async / Await | A | Promises | Write code that waits, in lines that read from top to bottom. |
| ✅ | Microtasks vs Macrotasks | A | The Event Loop, Promises | The two waiting lines of JavaScript, and why promises go before timers. |
| ✅ | TypeScript Types & Interfaces | C | *Objects*, *Functions*, *Arrays* | Say what shape your data has, and let a checker find mistakes before you run the code. |
| ✅ | Type Narrowing | C | TypeScript Types & Interfaces | Check what kind of value you have before you use it. |
| ✅ | Discriminated Unions | A | Type Narrowing | Give every state a label, so that impossible mixtures cannot happen. |
| ✅ | Runtime Validation | A | Discriminated Unions, *Error Handling* | Check data from outside while the program runs, because type labels are gone by then. |
| ✅ | Closures in Practice | A | *Closures*, Execution Context | Use remembered variables to keep secrets and save work, and avoid old values. |
| ✅ | Prototypes | A | *Objects*, *Functions*, *Conditional Statements* | How objects borrow abilities from other objects, and what a class really is. |
| ✅ | The this Keyword | A | Execution Context, Prototypes | Which object "this" means, and how it gets lost. |
| ✅ | Generics | A | TypeScript Types & Interfaces | Write one type that works for many kinds of value. |
| ✅ | Heap Memory & Garbage Collection | A | The Call Stack, *Memory & References* | Where objects live, when JavaScript clears them away, and why memory can fill up. |

## 3. How the Web Works

Follow a request from the address bar to a server and back again.

| | Topic | Tier | Prerequisites | Summary |
|---|---|---|---|---|
| ✅ | Client–Server Architecture | F | — | Who asks, who answers, and what travels between them. |
| ✅ | The Life of a Request | C | Client–Server Architecture, *Arrays* | Every stage from clicking a button to seeing the result. |
| ✅ | How Browsers Work | C | Client–Server Architecture, *Arrays* | What a browser does between an address and a finished page. |
| ✅ | The DOM | C | How Browsers Work | The family tree of objects that the browser builds from a page. |
| ✅ | The CSSOM | C | How Browsers Work | How the browser collects the style rules and decides which one wins. |
| ✅ | IP Addresses | F | Client–Server Architecture, *Arrays* | The numbers that machines use to find each other. |
| ✅ | DNS | C | IP Addresses | How a name such as example.com becomes an address, and why changes take time. |
| ✅ | TCP | C | IP Addresses | How data arrives complete and in the right order, even when pieces get lost. |
| ✅ | HTTP | C | TCP, The Life of a Request | The text messages that browsers and servers send each other. |
| ✅ | HTTP Methods | C | HTTP | Say whether you want to read, add, change or delete, and know what is safe to repeat. |
| ✅ | HTTP Status Codes | C | HTTP | The three-digit number that says how a request went, and whose fault a failure is. |
| ✅ | Headers | C | HTTP | The labels on a message: what is inside, who sent it and how to treat it. |
| ✅ | TLS & HTTPS | C | TCP | How messages stay secret on the way, and how you know who you are talking to. |
| ✅ | Cookies | C | Headers | Small notes from a server that the browser sends back every time. |
| ✅ | Sessions | C | Cookies | How a server remembers that you are signed in. |
| ✅ | Local & Session Storage | C | Sessions, *Objects* | Keep small pieces of data in the browser, and know what never to put there. |
| ✅ | HTTP Caching | A | Headers, *Functions*, *Conditional Statements*, *Objects* | Keep a copy of an answer to save time, and avoid showing an old one. |
| ✅ | CDNs | A | HTTP Caching, DNS | Copies of a site all over the world, so that every visitor has one nearby. |
| ✅ | WebSockets | A | HTTP | A connection that stays open, so that both sides can speak at any time. |
| ✅ | The Rendering Pipeline | A | The DOM, The CSSOM | How a page becomes pixels, and which changes cost the most. |
| ✅ | Browser Networking | A | HTTP, TLS & HTTPS | How a browser fetches many files at once without wasting time. |
| ✅ | CORS | A | Headers, HTTP Methods, *Functions*, *Conditional Statements*, *Objects* | Why a page may not read answers from other sites, and how a server can allow it. |

## 4. HTML, CSS & Frontend Fundamentals

Build pages with HTML, style them with CSS, and make them react when somebody uses them.

| | Topic | Tier | Prerequisites | Summary |
|---|---|---|---|---|
| ✅ | HTML Structure | F | — | Write your first web page, with a heading, a list, a link and a picture. |
| ✅ | Semantic HTML | F | HTML Structure | Tell the browser what each part of a page is, not only how it looks. |
| ✅ | CSS Selectors | F | HTML Structure | Give a page its colours and sizes, and choose exactly which parts get them. |
| ✅ | Specificity & the Cascade | C | CSS Selectors | Find out why a style does not show up, and which one wins when two disagree. |
| ✅ | The Box Model | C | CSS Selectors | Every part of a page is a box. Control its size, its border and the space around it. |
| ✅ | CSS Positioning | C | The Box Model | Move a box, pin it to a corner, or keep it on the screen while the page scrolls. |
| ✅ | Flexbox | C | The Box Model | Line boxes up in a row or a column, and share out the space between them. |
| ✅ | CSS Grid | C | The Box Model | Place boxes in neat rows and columns, like a photo wall or a calendar. |
| ✅ | Responsive Design | C | Flexbox, CSS Grid | Make one page that fits every screen, from a small phone to a wide monitor. |
| ✅ | Accessibility | C | Semantic HTML | Build pages that everybody can use, also without a mouse or without seeing the screen. |
| ✅ | DOM Manipulation | C | *The DOM*, *Arrays*, CSS Selectors | Find parts of the page from JavaScript, then change them, add new ones or take them away. |
| ✅ | Browser Events | C | DOM Manipulation | Make a page react when somebody clicks, types or presses a key. |
| ✅ | Forms | C | Semantic HTML, Browser Events | Ask people for information with boxes, lists and buttons, and use their answers. |
| ✅ | Form Validation | C | Forms | Catch wrong or missing answers in a form, and say kindly how to fix them. |
| ✅ | Frontend Performance | A | *The Rendering Pipeline*, DOM Manipulation | Find out why a page feels slow or jumpy, and fix the most common causes. |
| ✅ | Browser Compatibility | A | Responsive Design, DOM Manipulation | Build pages that still work in old browsers, and use new abilities only where they exist. |

## 5. Browser Developer Tools

Look inside any page with the tools in Chrome and other browsers: read errors, pause code and find out why something fails.

| | Topic | Tier | Prerequisites | Summary |
|---|---|---|---|---|
| ✅ | Opening DevTools | F | *How Source Code Executes*, *HTML Structure* | Open the tools that are hidden in every browser, and find your way around them. |
| ✅ | The Elements Panel | F | Opening DevTools | Find any part of a page, see its HTML and change it on the spot. |
| ✅ | Finding Out Why a Style Is Wrong | C | The Elements Panel, *Specificity & the Cascade* | See every CSS rule of an element, which one wins, and why another one is crossed out. |
| ✅ | Finding Out Why a Layout Is Wrong | C | Finding Out Why a Style Is Wrong, *Flexbox*, *CSS Grid* | See the boxes, gaps and columns of a page, and find the one that is in the way. |
| ✅ | Testing Phone Sizes | C | Finding Out Why a Layout Is Wrong, *Responsive Design* | See your page as a phone shows it, without leaving your desk. |
| ✅ | Checking Accessibility | C | Finding Out Why a Style Is Wrong, *Accessibility* | Find out whether everybody can read and use your page. |
| ✅ | The Console | F | Opening DevTools, *Arrays* | Read the messages of a page, print your own, and try out code. |
| ✅ | Reading an Error Message | F | The Console, *Error Handling* | Take a red message apart: what went wrong, in which file and on which line. |
| ✅ | The Errors You Will Meet Most | C | Reading an Error Message, *Debugging Fundamentals* | Recognise the most common red messages, and know where to look first. |
| ✅ | When Code Cannot Find the Page | C | The Errors You Will Meet Most, The Elements Panel, *Browser Events* | Solve buttons that do nothing and elements that are null. |
| ✅ | Following a Stack Trace | C | Reading an Error Message, *The Call Stack* | Walk back from the line that failed to the line that caused it. |
| ✅ | Errors in Code That Waits | A | Following a Stack Trace, *Async / Await* | Find the cause when the error comes from a promise, a timer or a request. |
| ✅ | More Console Tools | C | The Console, When Code Cannot Find the Page | Tables, groups, timers and filters, for when there are too many messages. |
| ✅ | Pausing Code with Breakpoints | C | Reading an Error Message, *Debugging Fundamentals* | Stop a running page at any line, and look at what every name holds. |
| ✅ | Going Line by Line | C | Pausing Code with Breakpoints | Move through paused code one line at a time, into functions and out again. |
| ✅ | Scope, Watch & Call Stack | C | Going Line by Line, *The Call Stack* | Look at every value while the page is paused, and see who called whom. |
| ✅ | Breakpoints That Wait for Something | A | Scope, Watch & Call Stack, *Browser Events* | Pause only when it matters: on a value, an error, a click or a change of the page. |
| ✅ | Reading Squeezed Code | A | Pausing Code with Breakpoints, *Modules* | Find your own code again when a tool has squeezed it into one long line. |
| ✅ | Keeping What You Try Out | A | Finding Out Why a Style Is Wrong, Pausing Code with Breakpoints | Move a change from DevTools into your files, and save small scripts to use again. |
| ✅ | The Network Panel | C | The Console, *HTTP Status Codes*, *Headers* | See every request of a page, what was sent and what came back. |
| ✅ | When a Request Fails | C | The Network Panel, The Errors You Will Meet Most | Find out whether the address, the data, the server or the connection is to blame. |
| ✅ | When the Browser Blocks a Request | A | When a Request Fails, *CORS* | Understand CORS errors and other answers that the browser keeps from you. |
| ✅ | Finding Out Why a Page Loads Slowly | A | The Network Panel, *HTTP Caching* | Read the waterfall, switch off the cache and try a slow connection. |
| ✅ | Looking at Stored Data | C | The Console, *Local & Session Storage* | See, change and clear the cookies and saved data of a site. |
| ✅ | Recording a Slow Page | A | Going Line by Line, *The Rendering Pipeline*, *The Event Loop*, *DOM Manipulation* | Record what the page does, and find the piece of code that makes it freeze. |
| ✅ | Finding Memory That Never Goes Away | A | Recording a Slow Page, *Heap Memory & Garbage Collection*, *Browser Events* | Compare pictures of the memory, and find what is never cleared away. |
| ✅ | A Health Report with Lighthouse | C | Checking Accessibility, Finding Out Why a Page Loads Slowly | Let the browser test your page, and decide what to repair first. |
| ✅ | Firefox, Safari & Real Phones | C | Testing Phone Sizes, When Code Cannot Find the Page | Find the same tools in other browsers, and look inside a page on your phone. |
| ✅ | Solve It: The Broken Shop | X | Finding Out Why a Layout Is Wrong, When Code Cannot Find the Page, Scope, Watch & Call Stack, When a Request Fails, Looking at Stored Data | One page with many faults. Choose the right panel for each, and repair them all. |

## 6. UI/UX Design

Plan, lay out and test screens that people find clear and easy to use.

| | Topic | Tier | Prerequisites | Summary |
|---|---|---|---|---|
| ✅ | What Good Design Does | F | *HTML Structure* | Design is how a thing works for people, not decoration. |
| ✅ | Understanding Users | F | What Good Design Does | Find out who the screen is for and what they are trying to do. |
| ✅ | Visual Hierarchy | F | What Good Design Does, *CSS Selectors* | Show people what to look at first, second and third. |
| ✅ | Spacing & Alignment | C | Visual Hierarchy, *The Box Model*, *Flexbox* | Use space and straight edges to show what belongs together. |
| ✅ | Typography | C | Visual Hierarchy, *The Box Model* | Choose text sizes, line lengths and fonts that are easy to read. |
| ✅ | Colour & Contrast | C | Visual Hierarchy, *Accessibility* | Use a few colours with clear jobs, and make every word readable. |
| ✅ | User Flows | C | Understanding Users | Draw every step a person takes to finish a task, including what goes wrong. |
| ✅ | Wireframes & Prototypes | C | User Flows, Visual Hierarchy, *Responsive Design* | Sketch screens cheaply before you write any code. |
| ✅ | Empty, Loading & Error States | C | Spacing & Alignment, User Flows, Colour & Contrast | Design the screens people see when things are missing, slow or broken. |
| ✅ | Forms People Can Finish | C | Spacing & Alignment, Colour & Contrast, *Form Validation* | Ask for less, label clearly and help people fix mistakes. |
| ✅ | Usability Testing | C | Wireframes & Prototypes | Watch real people try your design, and fix what stops them. |
| ✅ | Design Systems | X | Typography, Colour & Contrast, Spacing & Alignment, Empty, Loading & Error States, Forms People Can Finish, Usability Testing | Agree on colours, sizes and parts once, then reuse them on every screen. |

## 7. Developer Toolkit

Set up your own computer and work with the tools developers use every day.

| | Topic | Tier | Prerequisites | Summary |
|---|---|---|---|---|
| ✅ | Setting Up Your Computer | F | *The Command Line* | Put the three programs on your computer that every developer needs, and check that each one works. |
| ✅ | Working in VS Code | F | Setting Up Your Computer, *Variables, Values & Types* | Write code in a program made for it, find files quickly and run your code in the same window. |
| ✅ | Running JavaScript with Node.js | C | Setting Up Your Computer, *Functions*, *Arrays* | Run your own files on your computer, without a browser, and give them input. |
| ✅ | Reading Error Messages | C | Running JavaScript with Node.js, *Debugging Fundamentals* | Find the file, the line and the reason in a wall of red text. |
| ✅ | npm & Packages | C | Running JavaScript with Node.js, *Modules* | Use code that other people wrote, and give your project its own commands. |
| ✅ | Formatters & Linters | C | npm & Packages, Working in VS Code | Let one tool tidy your code, and let another point out likely mistakes. |
| ✅ | Using a Debugger | C | Working in VS Code, Reading Error Messages | Pause a running program and look inside it, one line at a time. |
| ✅ | DevTools: The Quick Tour | C | *Browser Events*, *Flexbox*, *HTTP Status Codes*, *Debugging Fundamentals* | The most useful parts of the browser's own tools, all in one lesson. |
| ✅ | Reading Docs & Asking for Help | C | Reading Error Messages, npm & Packages | Find answers in the official explanations, and ask questions that people can answer. |
| ✅ | Start a Project from Zero | X | Formatters & Linters, Using a Debugger, Reading Docs & Asking for Help, *GitHub* | Go from an empty folder to a working project on GitHub. |

## 8. React Engineering

Build pages from small parts that redraw themselves when their data changes.

| | Topic | Tier | Prerequisites | Summary |
|---|---|---|---|---|
| ✅ | Components | C | *DOM Manipulation*, *Modules* | Build a page from small functions that each describe one part of the screen. |
| ✅ | Props | C | Components | Give a component its own text, numbers and lists, so that one part can be used in many places. |
| ✅ | State | C | Props | Let a component remember things, such as a count, and update the screen when they change. |
| ✅ | Rendering | C | State | Find out when React looks at your components again, and what really changes on the page. |
| ✅ | Reconciliation & Keys | A | Rendering | How React compares the old screen with the new one, and why every list item needs its own id. |
| ✅ | Hooks | C | State, *Closures* | The special functions whose names start with "use", and the two rules that keep them working. |
| ✅ | Effects | A | Hooks | Start timers and connections at the right moment, and always stop them again. |
| ✅ | Refs | C | Hooks | Remember a value that the screen does not show, and reach a real element, such as a text box. |
| ✅ | Context | C | Props, Hooks | Give a value, such as the colour theme, to many components without passing it through each one. |
| ✅ | Component Composition | C | Props | Build components like picture frames: whoever uses them decides what goes inside. |
| ✅ | Routing | C | Components | Show a different screen for each web address, without loading a new page. |
| ✅ | Forms in React | C | State, *Forms* | Text boxes, tick boxes and lists that work together with the memory of your component. |
| ✅ | API Integration | A | Effects, *Async / Await* | Get data from a server, and show something sensible while you wait or when it fails. |
| ✅ | Server State vs Local State | A | API Integration | Tell apart the data that belongs to your screen and the data you only borrow from a server. |
| ✅ | State Management | A | Context, Server State vs Local State | Decide where each piece of changing data should live when an app grows. |
| ✅ | React Query | A | Server State vs Local State | Let a library fetch data from the server, keep it, and refresh it at the right moment. |
| ✅ | Error Boundaries | C | Components, *Error Handling* | Keep the rest of the page working when one part of it breaks. |
| ✅ | Lazy Loading & Code Splitting | A | Routing | Send visitors the code for a screen only when they open it, so the app starts faster. |
| ✅ | React Performance | A | Reconciliation & Keys, Refs | Find out what makes a screen slow before you repair it, then skip the work nobody needs. |
| ✅ | Component Architecture | X | Component Composition, State Management, React Performance, React Query, Lazy Loading & Code Splitting, Error Boundaries | Arrange the files and parts of a growing app, so that changing it stays easy. |

## 9. Backend Engineering

Write the program on the server: it answers requests, checks them and does the slow work.

| | Topic | Tier | Prerequisites | Summary |
|---|---|---|---|---|
| ✅ | Node.js Architecture | C | *The Event Loop*, *Modules* | Run JavaScript without a browser, and see how one program can look after many people at once. |
| ✅ | Express | C | Node.js Architecture, *HTTP Methods* | Write a small server: read what somebody asks for, and send exactly one answer. |
| ✅ | Routing | C | Express | Send each address to the right piece of code, and read values such as the 42 in /notes/42. |
| ✅ | Middleware Pipelines | C | Routing, *The Life of a Request* | Let every request pass a line of small checks and jobs before it gets its answer. |
| ✅ | Controllers, Services & Repositories | C | Middleware Pipelines | Split server code into three parts with one job each, so that it stays easy to change and test. |
| ✅ | REST API Design | C | Routing, *HTTP Status Codes* | Plan addresses, methods and status codes that other programmers can guess. |
| ✅ | Request Validation | C | Controllers, Services & Repositories, *Runtime Validation* | Check everything that arrives at your server, because anybody can send anything. |
| ✅ | Error Handling | C | Middleware Pipelines, *Error Handling* | Handle every problem in one place, and answer clearly without giving away private details. |
| ✅ | Authentication | C | Middleware Pipelines, *Sessions* | Find out who is asking: signing in, staying signed in and signing out. |
| ✅ | Authorization | C | Authentication | Decide what each person may see and do, and say no to everything else. |
| ✅ | JWT | A | Authentication | Give people a signed pass that a server can check without looking anything up. |
| ✅ | File Uploads | A | Middleware Pipelines | Receive pictures and other files safely: how big, which kind, and under which name you keep them. |
| ✅ | Background Jobs | A | Controllers, Services & Repositories, *Async / Await* | Answer the user at once, and let another program do the slow work a moment later. |
| ✅ | Scheduled Jobs | A | Background Jobs | Start work by the clock, such as every night at three, without doing it twice by accident. |
| ✅ | Rate Limiting | A | Middleware Pipelines | Stop one visitor from sending so many requests that everybody else has to wait. |
| ✅ | Pagination, Filtering & Sorting | C | REST API Design | Send long lists one page at a time, without repeating or skipping anything. |
| ✅ | Logging | C | Middleware Pipelines | Let your server keep a diary, so you can find out later what went wrong. |
| ✅ | API Documentation | C | REST API Design | Describe what your server can do, so that other people can use it without reading your code. |

## 10. Java

The language behind many company backends, run for real on your own computer.

| | Topic | Tier | Prerequisites | Summary |
|---|---|---|---|---|
| ✅ | Install Java & an Editor | F | *Setting Up Your Computer*, *Variables, Values & Types* | Check whether Java is on your computer, install it if it is missing, and see it run. |
| ✅ | Your First Java Program | F | Install Java & an Editor, *Functions* | What every line of a small Java program is for, and what happens when you run it. |
| ✅ | Variables & Types | F | Your First Java Program | Say what kind of value each name holds, and let Java check it for you. |
| ✅ | Text & Keyboard Input | F | Variables & Types | Work with text, and ask the person at the keyboard a question. |
| ✅ | Conditions, Loops & Arrays | F | Text & Keyboard Input, *Arrays* | Make choices, repeat work and go through a row of values. |
| ✅ | Methods | F | Conditions, Loops & Arrays | Give a piece of work a name, tell Java what goes in and what comes out. |
| ✅ | Classes & Objects | C | Methods, *Memory & References* | Design your own kind of thing, then make as many as you need. |
| ✅ | Constructors & Private Data | C | Classes & Objects | Make sure every object starts out right and stays right. |
| ✅ | Interfaces | C | Constructors & Private Data | Agree on what something can do, and leave the how to each class. |
| ✅ | Inheritance | C | Interfaces | Build a class on top of another one, and know when not to. |
| ✅ | Records & Enums | C | Constructors & Private Data | Describe plain data in one line, and allow only the values on a fixed list. |
| ✅ | Lists, Sets & Maps | C | Interfaces, Records & Enums | Keep a whole group of things together: in order, without doubles, or each one under its own name. |
| ✅ | Generics | C | Lists, Sets & Maps | Write a class or method once, use it for many types, and let Java still check every use. |
| ✅ | Equality, Hashing & Sorting | C | Lists, Sets & Maps | Decide when two objects count as the same, and which one comes first. |
| ✅ | null & Optional | C | Generics | Deal with a value that may be missing, without crashing. |
| ✅ | Exceptions & Files | C | Lists, Sets & Maps, Inheritance, *Error Handling* | Read and write files, and handle the things that go wrong. |
| ✅ | Lambdas & Streams | A | null & Optional, Equality, Hashing & Sorting | Pass a small piece of work around, and process a list in clear steps. |
| ✅ | Annotations | C | Generics, Exceptions & Files | Notes on your code that Java and other tools read and act on. |
| ✅ | Packages & Maven | C | Exceptions & Files | Sort a growing project into folders, and let one tool build it and fetch what it needs. |
| ✅ | Testing with JUnit | C | Packages & Maven, Annotations, Lambdas & Streams | Write small programs that prove your code works, every time you change it. |
| ✅ | Build a Library App | X | Testing with JUnit, null & Optional, Equality, Hashing & Sorting | Put it all together: a small app that lends books, saves them and is tested. |

## 11. Spring Boot

Build real Java backends in your own editor, and let the app check your projects.

| | Topic | Tier | Prerequisites | Summary |
|---|---|---|---|---|
| ✅ | Your First Spring Boot App | F | *Build a Library App*, *HTTP Methods*, *HTTP Status Codes* | Make a project, start it, and see your own code answer the browser. |
| ✅ | Beans & Dependency Injection | C | Your First Spring Boot App | Let Spring make your objects and hand them to the classes that need them. |
| ✅ | Controllers & Addresses | C | Beans & Dependency Injection | Decide which method answers which request, and with which status code. |
| ✅ | JSON In, JSON Out | C | Controllers & Addresses | Turn JSON into Java objects and back, and choose what the outside world sees. |
| ✅ | Controllers, Services & Repositories | C | JSON In, JSON Out | Give every class one job, so the project stays easy to change. |
| ✅ | Checking Input | C | Controllers, Services & Repositories | Refuse bad data at the door, with rules written next to the data. |
| ✅ | Clear Error Answers | C | Checking Input | Turn exceptions into honest status codes and messages that help. |
| ✅ | Settings & Profiles | C | Controllers, Services & Repositories, *Environment Variables* | Keep addresses, limits and passwords out of the code, with another set for each place. |
| ✅ | Connect to PostgreSQL | C | Settings & Profiles, Clear Error Answers, *PostgreSQL*, *Tables, Columns & Keys* | Keep your data when the app stops, and ask the database with SQL from Java. |
| ✅ | Entities & Repositories | C | Connect to PostgreSQL | Save objects as rows without writing the SQL for every step. |
| ✅ | Related Entities | C | Entities & Repositories, *Foreign Keys & Relationships* | Connect books with their authors in your code, and decide when the author is loaded. |
| ✅ | Paging & the N+1 Problem | A | Related Entities, *Joins* | Send long lists in pages, and find the hidden queries that make them slow. |
| ✅ | Transactions in Spring | A | Entities & Repositories, *Transactions & ACID* | Make several changes succeed or fail together, also when two people are quick. |
| ✅ | Changing the Database with Flyway | C | Related Entities, *Migrations* | Change tables in small numbered steps that every copy of the app runs by itself. |
| ✅ | Login & Passwords | C | Changing the Database with Flyway, *Password Hashing* | Let only known people in, and store their passwords safely. |
| ✅ | Roles & Ownership | C | Login & Passwords | Decide who may do what, and make sure people reach only their own things. |
| ✅ | Tokens with JWT | A | Roles & Ownership | Log in once, and get a signed pass that proves who you are from then on. |
| ✅ | Testing Services & Controllers | C | Entities & Repositories | Test your rules without a server, and your addresses without a network. |
| ✅ | Testing with a Real Database | A | Testing Services & Controllers, Changing the Database with Flyway | Run your queries against a real PostgreSQL in a test. |
| ✅ | Background Jobs & Other APIs | A | Testing Services & Controllers, Transactions in Spring | Do work on a timetable, and ask other servers without waiting forever. |
| ✅ | Logs, Health & Docker | A | Background Jobs & Other APIs | See what a running app is doing, and pack it so it runs anywhere. |
| ✅ | Build a Library Loans API | X | Logs, Health & Docker, Tokens with JWT, Paging & the N+1 Problem, Testing with a Real Database | Put it all together: a tested backend with a database, login and clear errors. |

## 12. Database Engineering

Keep data safe in tables, ask questions about it with SQL, and keep it correct when many people use it.

| | Topic | Tier | Prerequisites | Summary |
|---|---|---|---|---|
| ✅ | Relational Databases | F | *Objects*, *Arrays* | Keep an app's data safe and tidy in tables, and link the tables to each other. |
| ✅ | SQL Fundamentals | F | Relational Databases | Ask a database questions, and add, change and remove what it keeps. |
| ✅ | PostgreSQL | C | SQL Fundamentals | Meet a popular free database: connect to it, look around and pick the right kind of value. |
| ✅ | Tables, Columns & Keys | C | SQL Fundamentals | Plan a table so that wrong or missing values cannot get in. |
| ✅ | Foreign Keys & Relationships | C | Tables, Columns & Keys | Link tables so that every link is checked, and decide what happens when something is deleted. |
| ✅ | Normalisation | A | Foreign Keys & Relationships | Store each fact in one place only, so that your data never disagrees with itself. |
| ✅ | Joins | C | Foreign Keys & Relationships | Get one answer from several tables at once, such as each note with the name of its writer. |
| ✅ | Indexes | A | Joins | Help the database find a few rows among millions, and know what that help costs. |
| ✅ | Query Execution Plans | A | Indexes | See how the database found your answer, and repair a question that takes too long. |
| ✅ | Transactions & ACID | A | SQL Fundamentals, *Error Handling* | Make several changes count as one: all of them happen, or none of them does. |
| ✅ | Concurrency & Locks | A | Transactions & ACID | What a database does when many people want to change the same row at the same moment. |
| ✅ | Isolation Levels | A | Concurrency & Locks | Choose how much one piece of work may notice of others that run at the same time. |
| ✅ | Race Conditions | A | Isolation Levels | Find and repair bugs that only appear when two people are quick, such as a cake sold twice. |
| ✅ | Migrations | C | Tables, Columns & Keys | Change your tables in small numbered steps, so that every copy of the database stays the same. |
| ✅ | Connection Pooling | A | PostgreSQL, *Node.js Architecture* | Let many visitors share a few open lines to the database, instead of opening one for each. |
| ✅ | Backups & Recovery | C | PostgreSQL | Keep copies of your data, and practise getting it back before you need to. |

## 13. Authentication & Security

How attackers break into apps, and what you do to stop them.

| | Topic | Tier | Prerequisites | Summary |
|---|---|---|---|---|
| ✅ | Authentication vs Authorization | F | *Sessions*, *Arrays*, *Error Handling* | Who you are versus what you may do. |
| ✅ | Password Hashing | C | Authentication vs Authorization | Store passwords so that even somebody who steals your data cannot read them. |
| ✅ | Secure Cookies & Sessions | C | Authentication vs Authorization, *Cookies* | Keep strangers from taking over the account of somebody who is signed in. |
| ✅ | JWT Security | C | Secure Cookies & Sessions | Check a signed pass properly, so that nobody gets in with a forged or stolen one. |
| ✅ | SQL Injection | C | *SQL Fundamentals*, *Request Validation* | Stop strangers from changing your database questions by what they type into a box. |
| ✅ | Cross-Site Scripting (XSS) | C | *DOM Manipulation* | Show what strangers typed as plain text, so that it can never run as code in your page. |
| ✅ | CSRF | A | Secure Cookies & Sessions | Stop other sites from sending requests in the name of your signed-in visitors. |
| ✅ | IDOR | A | *Authorization* | Make sure that nobody sees somebody else's data by changing a number in the address. |
| ✅ | Broken Access Control | A | IDOR | Find the places where an app forgets to ask who may do what, and close them. |
| ✅ | Brute Force & Rate Limiting | C | Password Hashing | Slow down attackers who guess passwords, without locking out the real users. |
| ✅ | Input Validation | C | *Request Validation* | Say exactly what you accept, see through disguises, and set a limit on everything. |
| ✅ | Secure File Uploads | A | *File Uploads* | Accept files from strangers safely: check what is inside, rename them and keep them apart. |
| ✅ | Secrets Management | C | *Environment Variables* | Keep passwords and keys out of your code, and know what to do when one gets out. |
| ✅ | Permission Models | A | Broken Access Control | Decide who may do what, with rules that stay easy to understand as the app grows. |
| ✅ | Audit Logs | A | *Logging* | Keep a record of who did what and when, in which every later change shows. |
| ✅ | Security Headers | C | *Headers* | Send rules along with your pages that make the browser more careful. |
| ✅ | Data Retention | A | Audit Logs | Keep only the data you need, only as long as you need it, and really delete the rest. |

## 14. Testing & Software Quality

Show that your program works, and find out quickly when it does not.

| | Topic | Tier | Prerequisites | Summary |
|---|---|---|---|---|
| ✅ | Unit Testing | C | *Functions*, *Arrays*, *Error Handling* | Write small programs that check your functions for you, in a second, after every change. |
| ✅ | Mocking & Test Doubles | C | Unit Testing | Use stand-ins for the clock, for emails and for chance, so a test gives the same result every time. |
| ✅ | Integration Testing | C | Unit Testing, *Express* | Check that parts which work alone also work together. |
| ✅ | End-to-End Testing | A | Integration Testing | Let a program open a real browser and use your app the way a person would. |
| ✅ | Regression Testing | C | Unit Testing | Make sure that a mistake you repaired once never comes back unnoticed. |
| ✅ | Negative Testing | C | Unit Testing | Check that your code says no to bad input, for the right reason, and changes nothing. |
| ✅ | Edge-Case Identification | C | Negative Testing | Find the unusual inputs that break programs, such as an empty list or a value exactly at a limit. |
| ✅ | Test Coverage | C | Unit Testing | See which parts of your code no test has ever run, and what that number cannot tell you. |
| ✅ | Logging for Diagnosis | C | *Debugging Fundamentals* | Let your program write a diary that tells you what went wrong when you were not watching. |
| ✅ | Systematic Debugging | A | *Debugging Fundamentals*, Logging for Diagnosis | Find the real cause of a bug in a big program by cutting the search in half again and again. |
| ✅ | Monitoring | A | Logging for Diagnosis | Watch a running system with a few good numbers, and get called only when it matters. |
| ✅ | Error Reporting | A | Monitoring | Hear about the errors that your users run into, and fix the most harmful ones first. |

## 15. Deployment & Infrastructure

The command line, Git, servers, and how to bring new versions to people safely.

| | Topic | Tier | Prerequisites | Summary |
|---|---|---|---|---|
| ✅ | The Command Line | F | — | Tell the computer what to do by typing: move between folders, and make, read and delete files. |
| ✅ | Git Fundamentals | F | The Command Line | Keep every saved version of a project, see what changed, and go back when something breaks. |
| ✅ | GitHub | C | Git Fundamentals | Keep a shared copy of your project online, so that others can use it and work on it with you. |
| ✅ | Branches & Merging | C | Git Fundamentals | Try an idea next to the version that works, then bring the two together. |
| ✅ | Pull Requests & Code Review | C | Branches & Merging, GitHub | Ask your team to read a change and discuss it before it becomes part of the project. |
| ✅ | Build Systems | C | The Command Line, *Modules* | Use code that other people share, and turn your own files into small, fast ones for visitors. |
| ✅ | Environment Variables | C | The Command Line | Give a program its settings and passwords from outside, without writing them into the code. |
| ✅ | Development vs Production | C | Environment Variables, Build Systems | Why something works on your laptop and fails on the live site, and how to prevent it. |
| ✅ | Domains & DNS Configuration | C | *DNS* | Buy a name for your site, point it at your server, and move it without losing visitors. |
| ✅ | Hosting | C | Development vs Production | Choose where your app lives, and who starts it again when it stops. |
| ✅ | SSL/TLS Certificates | C | *TLS & HTTPS*, Domains & DNS Configuration | Get the proof that a site is really yours, and renew it before visitors see a warning. |
| ✅ | Reverse Proxies | A | Hosting, *Headers* | Put one front door before several apps, which sends every visitor to the right one. |
| ✅ | Docker | A | Hosting, The Command Line | Pack an app with everything it needs, so that it runs the same way on every computer. |
| ✅ | CI/CD | A | Pull Requests & Code Review, Build Systems, *Unit Testing* | Let a machine check every change, and put the good ones online in the same way each time. |
| ✅ | Deployment Strategies | A | CI/CD | Replace a running app with a new version while people keep using it. |
| ✅ | Migrations During Deployment | A | Deployment Strategies, *Migrations* | Change the shape of stored data in small steps, without stopping the app. |
| ✅ | Rollbacks | A | Deployment Strategies | Get back to the last version that worked, quickly and calmly. |
| ✅ | Production Monitoring & Backups | A | *Monitoring*, Hosting, *Backups & Recovery* | Notice trouble in a live app before your users do, and prove that your backups really work. |

## 16. System Design & Architecture

How big systems are put together, and what each choice costs.

| | Topic | Tier | Prerequisites | Summary |
|---|---|---|---|---|
| ✅ | Monolithic Architecture | C | *Controllers, Services & Repositories* | Keep the whole app in one program, and see why that is often the right choice. |
| ✅ | Layered Architecture | C | *Controllers, Services & Repositories* | Give each part of the server one kind of job, and let it talk only to its neighbour. |
| ✅ | Modular Monolith | A | Monolithic Architecture, Layered Architecture | Keep one program, but put strong walls between its parts. |
| ✅ | Microservices | A | Modular Monolith | Split an app into small programs that talk over the network, and learn what that costs. |
| ✅ | API Gateways | A | Microservices | Put one front door in front of many small programs. |
| ✅ | Application Caching | A | *HTTP Caching*, Layered Architecture | Keep ready answers in memory to save time, and throw them away when they are out of date. |
| ✅ | Queues & Background Processing | A | *Background Jobs* | Let work wait in line, so that nothing is lost when it gets busy or something breaks. |
| ✅ | Object Storage | C | *File Uploads* | Keep photos, videos and other files in a store made for them. |
| ✅ | Vertical vs Horizontal Scaling | C | Monolithic Architecture | Serve more people with a bigger machine or with more machines. |
| ✅ | Load Balancing | A | Vertical vs Horizontal Scaling | Share the requests between several copies of an app, and skip the ones that are broken. |
| ✅ | Database Scaling | A | *Indexes*, *Connection Pooling*, Vertical vs Horizontal Scaling | Help a busy database, from cheap fixes to copies and splitting the data. |
| ✅ | High Availability | A | Load Balancing | Keep an app working when one of its parts breaks. |
| ✅ | Reliability & Fault Tolerance | A | High Availability | Other services fail. Keep your own app useful when they are slow, busy or gone. |
| ✅ | Event-Driven Architecture | A | Queues & Background Processing | Let one part of an app announce what happened, so that other parts can react on their own. |
| ✅ | Distributed Systems | A | Microservices, Queues & Background Processing | What goes wrong when many computers work together, and how to stay correct anyway. |
| ✅ | Data Consistency | A | Distributed Systems, *Transactions & ACID* | When data has several copies, decide how up to date each answer must be. |
| ✅ | Architectural Trade-offs | X | Data Consistency, Reliability & Fault Tolerance, Modular Monolith | No design is best for everybody. Choose with numbers, and write down why. |

## 17. Real-World Engineering

Solve the kind of trouble that real apps get into, one case at a time.

| | Topic | Tier | Prerequisites | Summary |
|---|---|---|---|---|
| ✅ | Incident: Expired Sessions Accepted | C | *Functions*, *Conditional Statements*, *Objects*, *The Life of a Request* | A login system keeps letting in users whose sessions expired. Find out why. |
| ✅ | Duplicate Submissions | C | *REST API Design* | Customers were charged twice for one order. Find out why, and make it impossible. |
| ✅ | Concurrent User Updates | A | *Race Conditions* | Two people edit the same product, and one change vanishes. Find out why, and keep both. |
| ✅ | Database Failure | A | *Error Handling*, *Connection Pooling* | The database goes away for a minute. Keep the app running, and give its users a calm answer. |
| ✅ | Network Interruptions | C | *API Integration* | On a train, Save spins forever and the note is lost. Find out why, and fix it. |
| ✅ | Slow APIs | A | Network Interruptions | One slow part makes a whole shop slow. Stop it from holding up everything else. |
| ✅ | Invalid Tokens | C | *JWT Security* | Some people are signed out at random, while old sign-ins still work. Find the cause. |
| ✅ | Permission Violations | A | *Broken Access Control* | A customer received the invoices of another company. Stop the leak and close the gap. |
| ✅ | Stale Frontend Data | A | *React Query* | A note was renamed, but the list still shows the old title. Find the copy nobody updated. |
| ✅ | File Upload Failures | A | *Secure File Uploads* | The app says "upload complete", but the file is not there. Make uploads that can be trusted. |
| ✅ | Corrupted Files | A | File Upload Failures | Uploaded pictures and PDFs no longer open. Find what damages them, and refuse broken files. |
| ✅ | Retries, Backoff & Idempotency | A | Network Interruptions | An app that kept trying again brought its own server down. Teach it to try again with care. |
| ✅ | Partial Transactions | A | *Transactions & ACID* | Customers get a confirmation for an order that failed. Make sure nothing is ever left half done. |
| ✅ | Failed Payments (Simulated) | A | Duplicate Submissions, Retries, Backoff & Idempotency, Partial Transactions | Charge a customer once, and send one parcel, even when messages get lost or arrive twice. |
| ✅ | Data Inconsistency | A | *Data Consistency* | Two parts of an app show different numbers. Find out which one is right, and repair the other. |
| ✅ | Memory Leaks | A | *Heap Memory & Garbage Collection*, *Effects* | A page gets slower the longer it stays open. Find what it never lets go of, and fix it. |
| ✅ | Performance Bottlenecks | A | *Query Execution Plans*, *Monitoring* | Checkout suddenly takes four seconds. Measure first, then repair the one slow part. |
| ✅ | Deployment Failures | A | *Rollbacks* | A new version breaks the shop. Get back to a working one first, then find out why. |
| ✅ | Incorrect Database Migrations | A | *Migrations During Deployment* | Change the tables of a busy database without stopping the app or losing data. |
| ✅ | Backup Restoration Drill | A | *Production Monitoring & Backups* | Practise getting your data back, with a stopwatch, before you really need to. |
| ✅ | Data Recovery | X | Backup Restoration Drill, Data Inconsistency | A faulty job damaged customer data two days ago. Put it right without losing newer changes. |

## 18. Guided Projects

Build whole programs, step by step. Each project opens when you know everything it needs.

| | Topic | Tier | Prerequisites | Summary |
|---|---|---|---|---|
| ✅ | Project 1: Quiz Game | X | *Debugging Fundamentals* | Build a quiz with your own questions, a score and a shuffled order, and play it. |
| ✅ | Project 2: Portfolio Page | X | Project 1: Quiz Game, *CSS Positioning*, *Typography*, *Colour & Contrast*, *Spacing & Alignment*, *Responsive Design*, *Accessibility* | Build a page about you and your work that fits every screen and everyone can use. |
| ✅ | Project 3: Expense Tracker | X | Project 2: Portfolio Page, *Forms People Can Finish*, *Local & Session Storage* | Build a page that takes in what you spend, adds it up and still knows it tomorrow. |
| ✅ | Project 4: Weather Page | X | Project 3: Expense Tracker, *Empty, Loading & Error States*, *Async / Await*, *HTTP Status Codes* | Ask a server for data, and cope when it is slow, broken or out of reach. |
