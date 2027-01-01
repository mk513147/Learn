# Curriculum map

> Generated from `src/content/curriculum.ts` by `node scripts/gen-curriculum-map.ts`. Do not edit by hand.

**17 modules · 283 topics · 283 fully authored lessons.**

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

Structure, layout, accessibility and the DOM.

| | Topic | Tier | Prerequisites | Summary |
|---|---|---|---|---|
| ✅ | HTML Structure | F | — | Elements, attributes and the document tree. |
| ✅ | Semantic HTML | F | HTML Structure | Elements that describe meaning, not appearance. |
| ✅ | CSS Selectors | F | HTML Structure | Targeting elements precisely. |
| ✅ | Specificity & the Cascade | C | CSS Selectors | Why your style did not apply. |
| ✅ | The Box Model | C | CSS Selectors | Content, padding, border, margin and box-sizing. |
| ✅ | CSS Positioning | C | The Box Model | static, relative, absolute, fixed, sticky and stacking contexts. |
| ✅ | Flexbox | C | The Box Model | One-dimensional layout. |
| ✅ | CSS Grid | C | The Box Model | Two-dimensional layout. |
| ✅ | Responsive Design | C | Flexbox, CSS Grid | Fluid layouts, media and container queries. |
| ✅ | Accessibility | C | Semantic HTML | Keyboard, screen readers, contrast and ARIA used correctly. |
| ✅ | DOM Manipulation | C | *The DOM*, *Arrays*, CSS Selectors | Querying and updating the page from JavaScript. |
| ✅ | Browser Events | C | DOM Manipulation | Bubbling, capturing, delegation and default actions. |
| ✅ | Forms | C | Semantic HTML, Browser Events | Inputs, labels, submission and form data. |
| ✅ | Form Validation | C | Forms | Constraint validation and good error messages. |
| ✅ | Frontend Performance | A | *The Rendering Pipeline*, DOM Manipulation | Loading, rendering and interaction cost. |
| ✅ | Browser Compatibility | A | Responsive Design, DOM Manipulation | Feature detection, progressive enhancement and polyfills. |

## 5. UI/UX Design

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

## 6. Developer Toolkit

Set up your own computer and work with the tools developers use every day.

| | Topic | Tier | Prerequisites | Summary |
|---|---|---|---|---|
| ✅ | Setting Up Your Computer | F | *The Command Line* | Install an editor, Node.js and Git, and check that each one works. |
| ✅ | Working in VS Code | F | Setting Up Your Computer, *Variables, Values & Types* | Open a project, move around it quickly and run commands without leaving the editor. |
| ✅ | Running JavaScript with Node.js | C | Setting Up Your Computer, *Functions*, *Arrays* | Run your own files from the terminal, and give them input. |
| ✅ | Reading Error Messages | C | Running JavaScript with Node.js, *Debugging Fundamentals* | Find the file, the line and the reason in a wall of red text. |
| ✅ | npm & Packages | C | Running JavaScript with Node.js, *Modules* | Use code other people wrote, and give your project its own commands. |
| ✅ | Formatters & Linters | C | npm & Packages, Working in VS Code | Let tools tidy your code and point out likely mistakes. |
| ✅ | Using a Debugger | C | Working in VS Code, Reading Error Messages | Pause a running program and look inside it, one line at a time. |
| ✅ | Browser DevTools | C | *Browser Events*, *Flexbox*, *HTTP Status Codes*, *Debugging Fundamentals* | Inspect a page, its messages and its network requests. |
| ✅ | Reading Docs & Asking for Help | C | Reading Error Messages, npm & Packages | Find answers in official documentation, and ask questions people can answer. |
| ✅ | Start a Project from Zero | X | Formatters & Linters, Using a Debugger, Reading Docs & Asking for Help, *GitHub* | Go from an empty folder to a working project on GitHub. |

## 7. React Engineering

Components, rendering, state and the architecture of real React apps.

| | Topic | Tier | Prerequisites | Summary |
|---|---|---|---|---|
| ✅ | Components | C | *DOM Manipulation*, *Modules* | UI as functions of data. |
| ✅ | Props | C | Components | Passing data down the tree. |
| ✅ | State | C | Props | Data that changes over time and triggers re-renders. |
| ✅ | Rendering | C | State | What a render is and when it happens. |
| ✅ | Reconciliation & Keys | A | Rendering | How React decides what to change in the DOM. |
| ✅ | Hooks | C | State, *Closures* | The rules of hooks and why they exist. |
| ✅ | Effects | A | Hooks | Synchronising with systems outside React — and cleaning up. |
| ✅ | Refs | C | Hooks | Mutable values and DOM access that do not trigger renders. |
| ✅ | Context | C | Props, Hooks | Sharing values without prop drilling. |
| ✅ | Component Composition | C | Props | children, slots and inversion of control. |
| ✅ | Routing | C | Components | Mapping URLs to screens. |
| ✅ | Forms in React | C | State, *Forms* | Controlled and uncontrolled inputs. |
| ✅ | API Integration | A | Effects, *Async / Await* | Fetching, loading and error states, cancellation. |
| ✅ | Server State vs Local State | A | API Integration | Cached remote data is not the same as UI state. |
| ✅ | State Management | A | Context, Server State vs Local State | Where state should live as apps grow. |
| ✅ | React Query | A | Server State vs Local State | Caching, invalidation and background refetching. |
| ✅ | Error Boundaries | C | Components, *Error Handling* | Containing render failures. |
| ✅ | Lazy Loading & Code Splitting | A | Routing | Loading code only when it is needed. |
| ✅ | React Performance | A | Reconciliation & Keys, Refs | Measuring before memoising. |
| ✅ | Component Architecture | X | Component Composition, State Management, React Performance, React Query, Lazy Loading & Code Splitting, Error Boundaries | Designing a maintainable React codebase. |

## 8. Backend Engineering

Node.js servers, middleware pipelines, APIs and jobs.

| | Topic | Tier | Prerequisites | Summary |
|---|---|---|---|---|
| ✅ | Node.js Architecture | C | *The Event Loop*, *Modules* | V8, libuv and the server-side event loop. |
| ✅ | Express | C | Node.js Architecture, *HTTP Methods* | A minimal HTTP framework. |
| ✅ | Routing | C | Express | Matching method + path to handlers. |
| ✅ | Middleware Pipelines | C | Routing, *The Life of a Request* | Ordered functions that see every request. |
| ✅ | Controllers, Services & Repositories | C | Middleware Pipelines | Separating HTTP, business rules and data access. |
| ✅ | REST API Design | C | Routing, *HTTP Status Codes* | Resources, verbs, status codes and versioning. |
| ✅ | Request Validation | C | Controllers, Services & Repositories, *Runtime Validation* | Never trust the client. |
| ✅ | Error Handling | C | Middleware Pipelines, *Error Handling* | Central error middleware and safe error responses. |
| ✅ | Authentication | C | Middleware Pipelines, *Sessions* | Proving who the caller is. |
| ✅ | Authorization | C | Authentication | Deciding what the caller may do. |
| ✅ | JWT | A | Authentication | Signed tokens, expiry and revocation trade-offs. |
| ✅ | File Uploads | A | Middleware Pipelines | Streaming, limits and storage. |
| ✅ | Background Jobs | A | Controllers, Services & Repositories, *Async / Await* | Moving slow work out of the request. |
| ✅ | Scheduled Jobs | A | Background Jobs | Cron-style work and overlapping runs. |
| ✅ | Rate Limiting | A | Middleware Pipelines | Protecting resources from overuse. |
| ✅ | Pagination, Filtering & Sorting | C | REST API Design | Returning large collections safely. |
| ✅ | Logging | C | Middleware Pipelines | Structured logs and correlation ids. |
| ✅ | API Documentation | C | REST API Design | Contracts that clients can rely on. |

## 9. Java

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
| ✅ | Records & Enums | C | Constructors & Private Data | Short classes for plain data, and types with a fixed list of values. |
| ✅ | Lists, Sets & Maps | C | Interfaces, Records & Enums | Keep groups of things in order, without duplicates, or under a key. |
| ✅ | Generics | C | Lists, Sets & Maps | Write one class or method that works for many types, and stays checked. |
| ✅ | Equality, Hashing & Sorting | C | Lists, Sets & Maps | Decide when two objects count as the same, and which one comes first. |
| ✅ | null & Optional | C | Generics | Deal with a value that may be missing, without crashing. |
| ✅ | Exceptions & Files | C | Lists, Sets & Maps, Inheritance, *Error Handling* | Read and write files, and handle the things that go wrong. |
| ✅ | Lambdas & Streams | A | null & Optional, Equality, Hashing & Sorting | Pass a small piece of work around, and process a list in clear steps. |
| ✅ | Annotations | C | Generics, Exceptions & Files | Notes on your code that Java and other tools read and act on. |
| ✅ | Packages & Maven | C | Exceptions & Files | Organise a real project, and let one tool build it and fetch what it needs. |
| ✅ | Testing with JUnit | C | Packages & Maven, Annotations, Lambdas & Streams | Write small programs that prove your code works, every time you change it. |
| ✅ | Build a Library App | X | Testing with JUnit, null & Optional, Equality, Hashing & Sorting | Put it all together: a small app that lends books, saves them and is tested. |

## 10. Spring Boot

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
| ✅ | Related Entities | C | Entities & Repositories, *Foreign Keys & Relationships* | Connect books, authors and loans, and know when the other side is loaded. |
| ✅ | Paging & the N+1 Problem | A | Related Entities, *Joins* | Send long lists in pages, and find the hidden queries that make them slow. |
| ✅ | Transactions in Spring | A | Entities & Repositories, *Transactions & ACID* | Make several changes succeed or fail together, also when two people are quick. |
| ✅ | Changing the Database with Flyway | C | Related Entities, *Migrations* | Change tables in small numbered steps that every copy of the app runs by itself. |
| ✅ | Login & Passwords | C | Changing the Database with Flyway, *Password Hashing* | Let only known people in, and store their passwords safely. |
| ✅ | Roles & Ownership | C | Login & Passwords | Decide who may do what, and make sure people reach only their own things. |
| ✅ | Tokens with JWT | A | Roles & Ownership | Log in once, then prove who you are with a signed token. |
| ✅ | Testing Services & Controllers | C | Entities & Repositories | Test your rules without a server, and your addresses without a network. |
| ✅ | Testing with a Real Database | A | Testing Services & Controllers, Changing the Database with Flyway | Run your queries against a real PostgreSQL in a test. |
| ✅ | Background Jobs & Other APIs | A | Testing Services & Controllers, Transactions in Spring | Do work on a timetable, and ask other servers without waiting forever. |
| ✅ | Logs, Health & Docker | A | Background Jobs & Other APIs | See what a running app is doing, and pack it so it runs anywhere. |
| ✅ | Build a Library Loans API | X | Logs, Health & Docker, Tokens with JWT, Paging & the N+1 Problem, Testing with a Real Database | Put it all together: a tested backend with a database, login and clear errors. |

## 11. Database Engineering

Relational design, SQL, indexes, transactions and recovery.

| | Topic | Tier | Prerequisites | Summary |
|---|---|---|---|---|
| ✅ | Relational Databases | F | *Objects*, *Arrays* | Tables, rows and why relations beat ad-hoc files. |
| ✅ | SQL Fundamentals | F | Relational Databases | SELECT, INSERT, UPDATE, DELETE and WHERE. |
| ✅ | PostgreSQL | C | SQL Fundamentals | A production relational database and its tooling. |
| ✅ | Tables, Columns & Keys | C | SQL Fundamentals | Choosing types, constraints and primary keys. |
| ✅ | Foreign Keys & Relationships | C | Tables, Columns & Keys | One-to-many, many-to-many and referential integrity. |
| ✅ | Normalisation | A | Foreign Keys & Relationships | Removing duplication that causes anomalies. |
| ✅ | Joins | C | Foreign Keys & Relationships | Combining rows across tables. |
| ✅ | Indexes | A | Joins | B-trees, selectivity and write cost. |
| ✅ | Query Execution Plans | A | Indexes | Reading EXPLAIN output. |
| ✅ | Transactions & ACID | A | SQL Fundamentals, *Error Handling* | All-or-nothing changes. |
| ✅ | Concurrency & Locks | A | Transactions & ACID | Row locks, deadlocks and contention. |
| ✅ | Isolation Levels | A | Concurrency & Locks | Read committed, repeatable read, serializable. |
| ✅ | Race Conditions | A | Isolation Levels | Lost updates and how to prevent them. |
| ✅ | Migrations | C | Tables, Columns & Keys | Versioned, reviewable schema changes. |
| ✅ | Connection Pooling | A | PostgreSQL, *Node.js Architecture* | Reusing scarce database connections. |
| ✅ | Backups & Recovery | C | PostgreSQL | Dumps, point-in-time recovery and restore drills. |

## 12. Authentication & Security

How systems are attacked, and the controls that stop it.

| | Topic | Tier | Prerequisites | Summary |
|---|---|---|---|---|
| ✅ | Authentication vs Authorization | F | *Sessions*, *Arrays*, *Error Handling* | Who you are versus what you may do. |
| ✅ | Password Hashing | C | Authentication vs Authorization | Slow, salted hashes — never encryption, never plain text. |
| ✅ | Secure Cookies & Sessions | C | Authentication vs Authorization, *Cookies* | HttpOnly, Secure, SameSite and session fixation. |
| ✅ | JWT Security | C | Secure Cookies & Sessions | Algorithm confusion, expiry and storage. |
| ✅ | SQL Injection | C | *SQL Fundamentals*, *Request Validation* | Why parameterised queries are non-negotiable. |
| ✅ | Cross-Site Scripting (XSS) | C | *DOM Manipulation* | Untrusted data rendered as code. |
| ✅ | CSRF | A | Secure Cookies & Sessions | Requests forged from another site using your cookies. |
| ✅ | IDOR | A | *Authorization* | Guessing another user's ids. |
| ✅ | Broken Access Control | A | IDOR | Authorization checked in the wrong place, or not at all. |
| ✅ | Brute Force & Rate Limiting | C | Password Hashing | Throttling, lockouts and credential stuffing. |
| ✅ | Input Validation | C | *Request Validation* | Allow-lists, canonicalisation and size limits. |
| ✅ | Secure File Uploads | A | *File Uploads* | Content sniffing, path traversal and storage isolation. |
| ✅ | Secrets Management | C | *Environment Variables* | Keeping keys out of code and logs. |
| ✅ | Permission Models | A | Broken Access Control | RBAC, ABAC and least privilege. |
| ✅ | Audit Logs | A | *Logging* | Tamper-evident records of who did what. |
| ✅ | Security Headers | C | *Headers* | CSP, HSTS, X-Content-Type-Options and friends. |
| ✅ | Data Retention | A | Audit Logs | Keeping only what you need, for only as long as you need it. |

## 13. Testing & Software Quality

Proving software works, and finding out quickly when it does not.

| | Topic | Tier | Prerequisites | Summary |
|---|---|---|---|---|
| ✅ | Unit Testing | C | *Functions*, *Arrays*, *Error Handling* | Fast tests for small units of behaviour. |
| ✅ | Mocking & Test Doubles | C | Unit Testing | Stubs, spies, fakes — and over-mocking. |
| ✅ | Integration Testing | C | Unit Testing, *Express* | Testing components together with real boundaries. |
| ✅ | End-to-End Testing | A | Integration Testing | Driving the real app like a user. |
| ✅ | Regression Testing | C | Unit Testing | Bugs that stay fixed. |
| ✅ | Negative Testing | C | Unit Testing | Testing what must fail. |
| ✅ | Edge-Case Identification | C | Negative Testing | Boundaries, empties, duplicates and time. |
| ✅ | Test Coverage | C | Unit Testing | What coverage measures — and what it does not. |
| ✅ | Logging for Diagnosis | C | *Debugging Fundamentals* | Logs that answer questions. |
| ✅ | Systematic Debugging | A | *Debugging Fundamentals*, Logging for Diagnosis | Bisecting, tracing and proving the root cause. |
| ✅ | Monitoring | A | Logging for Diagnosis | Metrics, dashboards and alerts. |
| ✅ | Error Reporting | A | Monitoring | Capturing, grouping and triaging errors. |

## 14. Deployment & Infrastructure

The command line, Git, builds, servers and shipping safely.

| | Topic | Tier | Prerequisites | Summary |
|---|---|---|---|---|
| ✅ | The Command Line | F | — | Navigating and changing a filesystem with a shell. |
| ✅ | Git Fundamentals | F | The Command Line | Snapshots, the staging area and history. |
| ✅ | GitHub | C | Git Fundamentals | Remotes, pushing and collaboration. |
| ✅ | Branches & Merging | C | Git Fundamentals | Parallel lines of work and conflicts. |
| ✅ | Pull Requests & Code Review | C | Branches & Merging, GitHub | Proposing, reviewing and merging changes. |
| ✅ | Build Systems | C | The Command Line, *Modules* | Bundling, transpiling and reproducible builds. |
| ✅ | Environment Variables | C | The Command Line | Configuration that changes per environment. |
| ✅ | Development vs Production | C | Environment Variables, Build Systems | Why "works on my machine" is not enough. |
| ✅ | Domains & DNS Configuration | C | *DNS* | A, CNAME and TXT records in practice. |
| ✅ | Hosting | C | Development vs Production | Where code runs: VMs, containers and platforms. |
| ✅ | SSL/TLS Certificates | C | *TLS & HTTPS*, Domains & DNS Configuration | Issuing, renewing and terminating TLS. |
| ✅ | Reverse Proxies | A | Hosting, *Headers* | Routing, TLS termination and buffering. |
| ✅ | Docker | A | Hosting, The Command Line | Images, containers and reproducible environments. |
| ✅ | CI/CD | A | Pull Requests & Code Review, Build Systems, *Unit Testing* | Automated checks and deployments. |
| ✅ | Deployment Strategies | A | CI/CD | Rolling, blue-green and canary releases. |
| ✅ | Migrations During Deployment | A | Deployment Strategies, *Migrations* | Expand–contract and zero-downtime schema changes. |
| ✅ | Rollbacks | A | Deployment Strategies | Getting back to a known-good state quickly. |
| ✅ | Production Monitoring & Backups | A | *Monitoring*, Hosting, *Backups & Recovery* | Health checks, alerts and backup verification. |

## 15. System Design & Architecture

Trade-offs at scale: caching, queues, scaling and consistency.

| | Topic | Tier | Prerequisites | Summary |
|---|---|---|---|---|
| ✅ | Monolithic Architecture | C | *Controllers, Services & Repositories* | One deployable unit — and why that is often right. |
| ✅ | Layered Architecture | C | *Controllers, Services & Repositories* | Presentation, domain and data layers. |
| ✅ | Modular Monolith | A | Monolithic Architecture, Layered Architecture | Strong internal boundaries, one deployment. |
| ✅ | Microservices | A | Modular Monolith | Independent services and their operational cost. |
| ✅ | API Gateways | A | Microservices | One front door for many services. |
| ✅ | Application Caching | A | *HTTP Caching*, Layered Architecture | Cache-aside, invalidation and stampedes. |
| ✅ | Queues & Background Processing | A | *Background Jobs* | Decoupling work in time. |
| ✅ | Object Storage | C | *File Uploads* | Storing files outside the database. |
| ✅ | Vertical vs Horizontal Scaling | C | Monolithic Architecture | Bigger machines or more machines. |
| ✅ | Load Balancing | A | Vertical vs Horizontal Scaling | Spreading traffic and detecting unhealthy nodes. |
| ✅ | Database Scaling | A | *Indexes*, *Connection Pooling*, Vertical vs Horizontal Scaling | Replicas, partitioning and connection limits. |
| ✅ | High Availability | A | Load Balancing | Removing single points of failure. |
| ✅ | Reliability & Fault Tolerance | A | High Availability | Timeouts, circuit breakers and graceful degradation. |
| ✅ | Event-Driven Architecture | A | Queues & Background Processing | Publishing facts and reacting to them. |
| ✅ | Distributed Systems | A | Microservices, Queues & Background Processing | Partial failure, clocks and the network is not reliable. |
| ✅ | Data Consistency | A | Distributed Systems, *Transactions & ACID* | Strong, eventual and causal consistency. |
| ✅ | Architectural Trade-offs | X | Data Consistency, Reliability & Fault Tolerance, Modular Monolith | Choosing deliberately and writing down why. |

## 16. Real-World Engineering

How production systems fail — and how engineers prevent it.

| | Topic | Tier | Prerequisites | Summary |
|---|---|---|---|---|
| ✅ | Incident: Expired Sessions Accepted | C | *Functions*, *Conditional Statements*, *Objects*, *The Life of a Request* | A login system keeps letting in users whose sessions expired. Find out why. |
| ✅ | Duplicate Submissions | C | *REST API Design* | Double clicks, retries and idempotency keys. |
| ✅ | Concurrent User Updates | A | *Race Conditions* | Two users, one record, lost changes. |
| ✅ | Database Failure | A | *Error Handling*, *Connection Pooling* | What your app does when the database disappears. |
| ✅ | Network Interruptions | C | *API Integration* | Requests that never finish. |
| ✅ | Slow APIs | A | Network Interruptions | Timeouts, spinners and cascading slowness. |
| ✅ | Invalid Tokens | C | *JWT Security* | Tampered, expired and revoked credentials. |
| ✅ | Permission Violations | A | *Broken Access Control* | Users reaching data they should not. |
| ✅ | Stale Frontend Data | A | *React Query* | The UI shows something that is no longer true. |
| ✅ | File Upload Failures | A | *Secure File Uploads* | Half-uploaded files and orphaned records. |
| ✅ | Corrupted Files | A | File Upload Failures | Checksums and validating what you store. |
| ✅ | Retries, Backoff & Idempotency | A | Network Interruptions | Retrying safely without making things worse. |
| ✅ | Partial Transactions | A | *Transactions & ACID* | Half-applied changes across systems. |
| ✅ | Failed Payments (Simulated) | A | Duplicate Submissions, Retries, Backoff & Idempotency, Partial Transactions | Charging once, exactly once, even when things fail. |
| ✅ | Data Inconsistency | A | *Data Consistency* | Two sources of truth that disagree. |
| ✅ | Memory Leaks | A | *Heap Memory & Garbage Collection*, *Effects* | Listeners, timers and caches that never let go. |
| ✅ | Performance Bottlenecks | A | *Query Execution Plans*, *Monitoring* | Finding the slow part with evidence. |
| ✅ | Deployment Failures | A | *Rollbacks* | Bad releases and fast recovery. |
| ✅ | Incorrect Database Migrations | A | *Migrations During Deployment* | Migrations that lock tables or lose data. |
| ✅ | Backup Restoration Drill | A | *Production Monitoring & Backups* | A backup you have never restored is a hope, not a backup. |
| ✅ | Data Recovery | X | Backup Restoration Drill, Data Inconsistency | Reconstructing the truth after an incident. |

## 17. Guided Projects

Build whole programs, step by step. Each project opens when you know everything it needs.

| | Topic | Tier | Prerequisites | Summary |
|---|---|---|---|---|
| ✅ | Project 1: Quiz Game | X | *Debugging Fundamentals* | Build a quiz with your own questions, a score and a shuffled order, and play it. |
| ✅ | Project 2: Portfolio Page | X | Project 1: Quiz Game, *CSS Positioning*, *Typography*, *Colour & Contrast*, *Spacing & Alignment*, *Responsive Design*, *Accessibility* | Build a page about you and your work that fits every screen and everyone can use. |
| ✅ | Project 3: Expense Tracker | X | Project 2: Portfolio Page, *Forms People Can Finish*, *Local & Session Storage* | Build a page that takes in what you spend, adds it up and still knows it tomorrow. |
| ✅ | Project 4: Weather Page | X | Project 3: Expense Tracker, *Empty, Loading & Error States*, *Async / Await*, *HTTP Status Codes* | Ask a server for data, and cope when it is slow, broken or out of reach. |
