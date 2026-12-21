import type { ConceptId, TopicId } from './types';

/**
 * The concept lexicon: every idea a lesson might lean on, the topic that
 * teaches it, and how to recognise it in code and in prose.
 *
 * The forward-reference checker (forwardRefs.ts) uses this to guarantee that a
 * lesson never relies on something the learner has not met yet: a concept may
 * appear only if it is taught by the lesson's own topic, by one of its
 * prerequisites (transitively), or is defined in the lesson's `newTerms`.
 *
 * Patterns are deliberately conservative. When a pattern flags a sentence that
 * is fine, prefer plainer wording over weakening the pattern: the words these
 * patterns catch are exactly the jargon that loses beginners.
 */
export interface Concept {
  id: ConceptId;
  label: string;
  /** The topic (or topics, in different modules) that teach this concept properly. */
  taughtIn: TopicId | TopicId[];
  /** Beginner definition, used as a reminder tooltip in later lessons. */
  plain?: string;
  /** Matched against JavaScript with strings and comments removed. */
  code?: RegExp[];
  /** Matched against explanatory text (outside `code spans`). */
  prose?: RegExp[];
}

/** Built-in namespaces that are not "property access on your own object". */
const BUILTIN_NAMESPACES = 'console|Math|JSON|Object|Array|Number|String|Date|Promise|Symbol|Reflect|Intl';

export const concepts: Concept[] = [
  /* ---------------- 1. What programming is ---------------- */
  { id: 'console-log', label: 'console.log', taughtIn: 'fund.what-is-programming', plain: 'An instruction that prints a value so you can see it.', code: [/\bconsole\.log\b/] },

  /* ---------------- How code executes ---------------- */
  { id: 'syntax-error', label: 'syntax error', taughtIn: 'fund.how-code-executes', plain: 'A spelling or grammar mistake in code. The program cannot start until it is fixed.', prose: [/\bSyntaxError\b/, /\bsyntax errors?\b/i] },
  { id: 'runtime-error-names', label: 'TypeError / ReferenceError', taughtIn: 'fund.how-code-executes', plain: 'Names of errors that happen while a program is running.', prose: [/\b(TypeError|ReferenceError|RangeError)\b/] },
  { id: 'js-engine', label: 'JavaScript engine', taughtIn: 'fund.how-code-executes', plain: 'The program inside a browser or Node that reads your code and runs it.', prose: [/\bengines?\b/i, /\b(V8|SpiderMonkey)\b/] },
  { id: 'parsing', label: 'parsing', taughtIn: 'fund.how-code-executes', plain: 'Reading code and checking its grammar before running it.', prose: [/\bpars(e|es|ed|er|ers|ing)\b/i] },
  { id: 'compilation', label: 'bytecode / compiling', taughtIn: 'fund.how-code-executes', prose: [/\b(bytecode|AST|abstract syntax tree|JIT|machine code|compil\w*)\b/i] },

  /* ---------------- Variables ---------------- */
  { id: 'variable', label: 'variable', taughtIn: 'fund.variables', plain: 'A name that points to a value, so you can use the value later.', prose: [/\bvariables?\b/i] },
  { id: 'let', label: 'let', taughtIn: 'fund.variables', plain: 'Creates a variable whose value can be changed later.', code: [/\blet\b/] },
  { id: 'const', label: 'const', taughtIn: 'fund.variables', plain: 'Creates a variable that always points to the same value.', code: [/\bconst\b/] },
  { id: 'var', label: 'var', taughtIn: 'fund.variables', code: [/\bvar\b/] },
  { id: 'undefined', label: 'undefined', taughtIn: 'fund.variables', plain: 'The value JavaScript uses for "nothing has been put here".', code: [/\bundefined\b/], prose: [/\bundefined\b/] },
  { id: 'null', label: 'null', taughtIn: 'fund.variables', plain: 'A value you set on purpose to mean "empty" or "no value".', code: [/\bnull\b/], prose: [/\bnull\b/] },
  { id: 'boolean', label: 'true / false', taughtIn: 'fund.variables', plain: 'The two yes/no values: true and false.', code: [/\b(true|false)\b/], prose: [/\bbooleans?\b/i] },
  { id: 'typeof', label: 'typeof', taughtIn: 'fund.variables', plain: 'Tells you what kind of value something is, such as "number" or "string".', code: [/\btypeof\b/] },
  { id: 'data-types', label: 'types of value', taughtIn: 'fund.variables', plain: 'The kinds of value: text (string), number, true/false (boolean), and a few more.', prose: [/\bprimitives?\b/i, /\bdata types?\b/i] },

  /* ---------------- Operators ---------------- */
  { id: 'comparison', label: 'comparison (===, <, >)', taughtIn: 'fund.operators', plain: 'Compares two values and gives true or false.', code: [/===|!==|(?<![=!<>])==(?!=)|!=(?!=)|<=|>=|(?<![=\-])>(?!=)|<(?![=<])/], prose: [/\bstrict equality\b/i, /\bcomparison operators?\b/i] },
  { id: 'logical', label: 'logical operators (&&, ||, !)', taughtIn: 'fund.operators', plain: '&& means "and", || means "or", ! means "not".', code: [/&&|\|\||!(?!=)/], prose: [/\blogical operators?\b/i] },
  { id: 'remainder', label: 'remainder (%)', taughtIn: 'fund.operators', code: [/%/] },
  { id: 'compound-assignment', label: '+= and ++', taughtIn: 'fund.operators', plain: 'Shortcuts: x += 2 means x = x + 2, and x++ adds one.', code: [/[+\-*/%]=|\+\+|--/] },
  { id: 'coercion', label: 'type coercion', taughtIn: 'fund.operators', prose: [/\bcoerc\w+/i] },

  /* ---------------- Conditionals ---------------- */
  { id: 'if-else', label: 'if / else', taughtIn: 'fund.conditionals', plain: 'Runs some code only when a condition is true.', code: [/\bif\b|\belse\b/], prose: [/\bif statements?\b/i, /\bif\/else\b/i] },
  { id: 'ternary', label: 'condition ? a : b', taughtIn: 'fund.conditionals', code: [/(^|[^?.])\?(?![.?])/] },
  { id: 'switch', label: 'switch', taughtIn: 'fund.conditionals', code: [/\bswitch\b/] },
  { id: 'truthiness', label: 'truthy / falsy', taughtIn: 'fund.conditionals', plain: 'Values that act like true or false inside an if.', prose: [/\b(truthy|falsy)\b/i] },

  /* ---------------- Loops ---------------- */
  { id: 'loops', label: 'loops', taughtIn: 'fund.loops', plain: 'Code that repeats a block of instructions.', code: [/\b(for|while|do|continue)\b/], prose: [/\bloops?\b/i, /\biterat\w*/i] },

  /* ---------------- Functions ---------------- */
  { id: 'function', label: 'function', taughtIn: 'fund.functions', plain: 'A named, reusable set of instructions. You give it inputs and it can give back a result.', code: [/\bfunction\b|=>/], prose: [/\bfunctions?\b/i] },
  { id: 'return', label: 'return', taughtIn: 'fund.functions', plain: 'Sends a result back out of a function.', code: [/\breturn\b/], prose: [/\breturn values?\b/i] },
  { id: 'parameters', label: 'parameters', taughtIn: 'fund.functions', plain: 'The input names a function declares in its brackets.', prose: [/\bparameters?\b/i] },
  { id: 'math', label: 'Math.round and friends', taughtIn: 'fund.functions', plain: 'Ready-made functions for numbers, such as Math.round.', code: [/\bMath\.\w+/] },
  { id: 'side-effects', label: 'pure functions / side effects', taughtIn: 'fund.functions', prose: [/\bpure functions?\b/i, /\bside[- ]effects?\b/i] },
  { id: 'scope', label: 'scope', taughtIn: 'fund.functions', plain: 'The part of the code where a name can be used.', prose: [/\bscopes?\b/i] },
  { id: 'shadowing', label: 'shadowing', taughtIn: 'fund.scope', prose: [/\bshadow(s|ed|ing)?\b/i] },
  { id: 'lexical-scope', label: 'lexical / block scope', taughtIn: 'fund.scope', prose: [/\blexical\w*/i, /\bscope chain\b/i, /\bblock[- ]scop\w*/i] },
  { id: 'closures', label: 'closures', taughtIn: 'fund.closures', plain: 'A function together with the variables around it that it remembers.', prose: [/\bclosures?\b/i] },
  { id: 'recursion', label: 'recursion', taughtIn: 'fund.recursion', plain: 'A function solving a problem by calling itself on a smaller piece of it.', prose: [/\brecurs\w*/i, /\bbase case\b/i] },

  /* ---------------- Arrays & objects ---------------- */
  { id: 'arrays', label: 'arrays', taughtIn: 'fund.arrays', plain: 'An ordered list of values, written in square brackets.', code: [/\[/, /\bArray\.\w+/, /\.(push|pop|shift|unshift|map|filter|reduce|forEach|find|some|every|sort|slice|splice|join|indexOf|length)\b/], prose: [/\barrays?\b/i] },
  { id: 'objects', label: 'objects', taughtIn: 'fund.objects', plain: 'A group of named values, like a form with labelled fields: { name: "Ada", age: 36 }.', code: [/\{\s*[A-Za-z_$][\w$]*\s*[:,}]/, new RegExp(`(?<![\\w$.])(?!(?:${BUILTIN_NAMESPACES})\\b)[A-Za-z_$][\\w$]*\\??\\.(?!\\.)[A-Za-z_$]`), /\bObject\.\w+/], prose: [/\bobjects?\b/i] },
  { id: 'properties', label: 'property', taughtIn: ['fund.objects', 'fe.selectors'], plain: 'A named setting or value that belongs to something: a field of a JavaScript object, or a CSS setting such as color.', prose: [/\bpropert(y|ies)\b/i] },
  { id: 'references', label: 'references', taughtIn: 'fund.objects', plain: 'Two variables can point to the same object; a change through one is seen through the other.', prose: [/\breferences?\b/i, /\bmutat\w*/i] },
  { id: 'memory', label: 'stack and heap', taughtIn: 'fund.memory-references', prose: [/\bheap\b/i, /\baliasing\b/i, /\bgarbage[- ]collect\w*/i] },
  { id: 'error-handling', label: 'throw / try / catch', taughtIn: 'fund.error-handling', plain: 'throw reports a problem and stops normal running; try and catch let you recover from it.', code: [/\b(try|catch|finally|throw)\b/, /\bnew\s+(Error|TypeError|RangeError)\b/], prose: [/\b(throws?|thrown|exceptions?)\b/i] },
  { id: 'map-set', label: 'Map and Set', taughtIn: 'fund.data-structures', plain: 'A Map looks values up by key; a Set holds each value at most once.', code: [/\bnew\s+(Map|Set)\b/] },
  { id: 'stack-queue', label: 'stacks and queues', taughtIn: ['fund.data-structures', 'js.event-loop', 'arch.queues'], plain: 'A stack takes the newest item out first; a queue takes the oldest item out first.', prose: [/\bqueues?\b/i, /\b(LIFO|FIFO)\b/, /\blinked lists?\b/i, /\bhash (tables?|maps?)\b/i] },
  { id: 'big-o', label: 'Big-O', taughtIn: 'fund.algorithms', plain: 'A way to describe how the work grows as the data grows, such as O(n).', prose: [/\bBig[- ]O\b/, /\bO\((1|n|log n|n log n|n\^?2|n²)\)/, /\bbinary search\b/i, /\btime complexity\b/i] },
  { id: 'stack-trace', label: 'stack traces', taughtIn: 'fund.debugging', prose: [/\bstack traces?\b/i], code: [/\bdebugger\b/] },
  { id: 'breakpoints', label: 'breakpoint', taughtIn: ['fund.debugging', 'fe.responsive'], plain: 'A point where something changes: a line where the debugger pauses, or a screen width where a page changes its layout.', prose: [/\bbreakpoints?\b/i] },

  /* ---------------- JavaScript deep dive ---------------- */
  { id: 'callbacks', label: 'callbacks', taughtIn: 'js.callbacks', plain: 'A function you hand to another function, so that function can call it later.', prose: [/\bcallbacks?\b/i] },
  { id: 'timers', label: 'setTimeout', taughtIn: 'js.callbacks', plain: 'setTimeout(fn, ms) asks JavaScript to call fn once, after about ms milliseconds.', code: [/\b(set|clear)(Timeout|Interval)\b/], prose: [/\b(set|clear)(Timeout|Interval)\b/] },
  { id: 'event-loop', label: 'event loop', taughtIn: 'js.event-loop', plain: 'The part of JavaScript that waits for the current code to finish, then runs the next waiting job.', prose: [/\bevent loop\b/i] },
  { id: 'microtasks', label: 'microtasks and macrotasks', taughtIn: 'js.micro-macro', plain: 'Two waiting lines: promise jobs (microtasks) always run before timer jobs (macrotasks).', code: [/\bqueueMicrotask\b/], prose: [/\b(micro|macro)tasks?\b/i] },
  { id: 'call-stack', label: 'call stack', taughtIn: 'js.call-stack', plain: 'The pile of function calls that are running right now. The newest call is on top.', prose: [/\bcall stack\b/i, /\bstack overflow\b/i, /\bstack frames?\b/i] },
  { id: 'execution-context', label: 'execution context', taughtIn: 'js.execution-context', plain: 'The workspace JavaScript makes for each call: its own names, and a link to the scope outside.', prose: [/\bexecution contexts?\b/i] },
  { id: 'hoisting', label: 'hoisting', taughtIn: 'js.hoisting', plain: 'JavaScript notes every declaration in a scope before running it, so some names exist early.', prose: [/\bhoist\w*/i] },
  { id: 'tdz', label: 'temporal dead zone', taughtIn: 'js.hoisting', plain: 'The lines before a let or const declaration, where using the name is an error.', prose: [/\btemporal dead zone\b/i, /\bTDZ\b/] },
  { id: 'memoisation', label: 'memoisation', taughtIn: 'js.closures-practice', prose: [/\bmemoi[sz]\w*/i] },
  { id: 'promises', label: 'promises', taughtIn: 'js.promises', code: [/\bPromise\b|\.then\(/], prose: [/\bpromises?\b/i, /\basynchronous\w*/i] },
  { id: 'async-await', label: 'async / await', taughtIn: 'js.async-await', code: [/\b(async|await)\b/], prose: [/\basync\b/i, /\bawait\b/i] },
  // `new Error(...)` is taught with error handling; Map, Set and Date in their own topics.
  { id: 'classes', label: 'classes and new', taughtIn: 'js.prototypes', code: [/\bclass\s+\w/, /\bnew\s+(?!Map\b|Set\b|Date\b|Error\b|TypeError\b|RangeError\b|Promise\b|FormData\b|Event\b|CustomEvent\b)[A-Z]/], prose: [/\bprototypes?\b/i] },
  { id: 'this', label: 'this', taughtIn: 'js.this', plain: 'Inside a method, this means the object the method was called on: the one before the dot.', code: [/\bthis\b/] },
  { id: 'bind-call', label: 'bind / call / apply', taughtIn: 'js.this', code: [/\.(bind|call|apply)\(/] },
  { id: 'modules', label: 'modules (import / export)', taughtIn: 'js.modules', code: [/\b(import|export|require)\b/] },
  { id: 'copying', label: 'spread and copying', taughtIn: 'js.copying', code: [/\.\.\.(?=[\w$[{(])/, /\bstructuredClone\b/], prose: [/\b(shallow|deep) cop(y|ies)\b/i, /\bspread\b/i] },
  { id: 'immutability', label: 'immutability', taughtIn: 'js.immutability', code: [/\bObject\.freeze\b/], prose: [/\bimmutab\w*/i, /\bfreez\w*/i] },
  { id: 'typescript', label: 'TypeScript', taughtIn: 'js.ts-types', plain: 'JavaScript with type labels added. A checker reads the labels and warns about mistakes before the code runs.', code: [/\binterface\s+[A-Z]/, /\btype\s+[A-Z]\w*\s*=/], prose: [/\bTypeScript\b/, /\btype annotations?\b/i] },
  { id: 'union-types', label: 'union types', taughtIn: 'js.ts-types', plain: 'A type that allows one of several types, written with |, such as string | number.', prose: [/\bunion types?\b/i, /\bunions?\b/i] },
  { id: 'generics', label: 'generics', taughtIn: 'js.generics', plain: 'A type with a blank to fill in, such as Array<T>, so one definition works for many types.', prose: [/\bgenerics?\b/i, /\btype parameters?\b/i] },
  { id: 'narrowing', label: 'type narrowing', taughtIn: 'js.narrowing', plain: 'A check such as typeof that lets TypeScript know a more exact type inside an if.', prose: [/\bnarrowing\b/i, /\btype guards?\b/i] },
  { id: 'discriminated-unions', label: 'discriminated unions', taughtIn: 'js.discriminated-unions', prose: [/\bdiscriminat\w*/i, /\btagged unions?\b/i] },
  { id: 'dates', label: 'timestamps and Date', taughtIn: 'real.session-expiry', plain: 'A timestamp is a moment in time stored as one big number of seconds or milliseconds.', code: [/\bDate\b/], prose: [/\bDate\.now\b/, /\btimestamps?\b/i, /\bepoch\b/i] },

  /* ---------------- The web ---------------- */
  { id: 'client-server', label: 'client and server', taughtIn: 'web.client-server', plain: 'The client asks for something; the server answers.', prose: [/\bclients?\b/i, /\bservers?\b/i] },
  { id: 'request-response', label: 'request and response', taughtIn: 'web.client-server', plain: 'A request is the message a client sends; the response is the reply.', prose: [/\brequests?\b/i, /\bresponses?\b/i] },
  { id: 'status-codes', label: 'status codes', taughtIn: ['web.request-lifecycle', 'web.status-codes'], plain: 'A three-digit number in every response that says how it went, such as 200 (OK) or 404 (not found).', prose: [/\bstatus codes?\b/i, /\b[2-5]xx\b/i] },
  { id: 'http', label: 'HTTP', taughtIn: 'web.http', plain: 'The agreed format for messages between browsers and servers.', prose: [/\bHTTP\b/] },
  { id: 'http-methods', label: 'GET / POST / PUT', taughtIn: 'web.http-methods', prose: [/\b(GET|POST|PUT|PATCH|DELETE)\b/] },
  { id: 'json', label: 'JSON', taughtIn: 'web.http', plain: 'A text format for sending data, which looks like JavaScript objects.', code: [/\bJSON\.\w+/], prose: [/\bJSON\b/] },
  { id: 'ip', label: 'IP address', taughtIn: 'web.ip-addresses', plain: 'The number that identifies a computer on a network, like a street address.', prose: [/\bIP\b/, /\bIPv[46]\b/] },
  { id: 'packets', label: 'packets', taughtIn: 'web.ip-addresses', plain: 'Small pieces that data is cut into to travel across a network. Each one carries the address it is going to.', prose: [/\bpackets?\b/i] },
  { id: 'dns', label: 'DNS', taughtIn: 'web.dns', plain: 'The internet\'s address book: it turns a name like example.com into an IP address.', prose: [/\bDNS\b/] },
  { id: 'tcp', label: 'TCP', taughtIn: 'web.tcp', plain: 'A reliable connection between two computers that delivers data in order.', prose: [/\bTCP\b/] },
  { id: 'port', label: 'port', taughtIn: 'web.tcp', plain: 'A number that says which program on a computer a message is for, such as 443 for a secure web server.', prose: [/\bports?\b/i] },
  { id: 'handshake', label: 'handshake', taughtIn: 'web.tcp', plain: 'The short exchange of messages two computers use to agree to start talking.', prose: [/\bhandshakes?\b/i] },
  { id: 'tls', label: 'TLS / HTTPS', taughtIn: 'web.tls', plain: 'Encryption that keeps a connection private, shown as the padlock and https://.', prose: [/\b(TLS|SSL|HTTPS)\b/] },
  { id: 'certificates', label: 'certificates', taughtIn: 'web.tls', plain: 'A signed card that proves a server really owns its name, checked by the browser before it trusts the connection.', prose: [/\bcertificates?\b/i] },
  { id: 'headers', label: 'headers', taughtIn: 'web.headers', plain: 'Name: value lines at the top of a request or response that describe the message, such as Content-Type: text/html.', prose: [/\bheaders?\b/i] },
  { id: 'idempotency', label: 'idempotent / safe methods', taughtIn: 'web.http-methods', plain: 'Idempotent means doing it twice has the same effect as doing it once.', prose: [/\bidempoten\w*/i] },
  { id: 'cookies', label: 'cookies', taughtIn: 'web.cookies', plain: 'A small piece of data the browser stores and sends back to the same website with every request.', prose: [/\bcookies?\b/i] },
  { id: 'sessions', label: 'sessions', taughtIn: 'web.sessions', plain: 'The server\'s record that you are signed in, which lasts for a while.', prose: [/\bsessions?\b/i] },
  { id: 'web-storage', label: 'localStorage / sessionStorage', taughtIn: 'web.web-storage', plain: 'Places in the browser where a page\'s own code can keep small pieces of text, such as a chosen theme.', code: [/\b(localStorage|sessionStorage)\b/], prose: [/\b(localStorage|sessionStorage)\b/, /\blocal storage\b/i] },
  { id: 'cors', label: 'CORS / same-origin policy', taughtIn: 'web.cors', plain: 'The browser rule that a page may only read answers from its own site, unless the other site says it is allowed.', prose: [/\bCORS\b/, /\bsame-origin\b/i, /\bpreflights?\b/i] },
  { id: 'devtools', label: 'DevTools', taughtIn: 'web.how-browsers-work', plain: 'The browser\'s built-in tools for looking inside a page: its requests, its elements and its errors.', prose: [/\bDevTools\b/] },
  { id: 'dom', label: 'DOM', taughtIn: 'web.dom', plain: 'The browser\'s live tree of the page\'s elements, which scripts can read and change.', prose: [/\bDOM\b/] },
  { id: 'cssom', label: 'CSSOM', taughtIn: 'web.cssom', plain: 'The browser\'s tree of style rules, built from the page\'s CSS.', prose: [/\bCSSOM\b/] },
  { id: 'rendering-steps', label: 'layout, paint and reflow', taughtIn: 'web.rendering', plain: 'The browser\'s drawing steps: work out where each box goes (layout), fill in its pixels (paint), then stack the layers (composite).', prose: [/\b(reflows?|repaints?)\b/i, /\blayout thrashing\b/i, /\bcomposit(e|es|ed|ing|or)\b/i] },
  { id: 'caching', label: 'caching', taughtIn: ['web.caching', 'arch.caching'], plain: 'Keeping a copy of an answer close by, so the next request for it is fast.', prose: [/\bcach(e|es|ed|ing)\b/i] },
  { id: 'cdn', label: 'CDN', taughtIn: 'web.cdn', plain: 'A network of servers around the world that keep copies of a site\'s files close to its users.', prose: [/\bCDNs?\b/] },
  { id: 'http2', label: 'HTTP/2 and multiplexing', taughtIn: 'web.browser-networking', plain: 'HTTP/2 sends many requests at once over one connection, mixed together in small pieces.', prose: [/\bHTTP\/[23]\b/, /\bmultiplex\w*/i] },
  { id: 'websockets', label: 'WebSockets', taughtIn: 'web.websockets', plain: 'A connection that stays open, so the server and the browser can both send messages at any time.', prose: [/\bWebSockets?\b/i] },
  { id: 'curl', label: 'curl', taughtIn: 'web.http', prose: [/\bcurl\b/] },

  /* ---------------- Frontend & React ---------------- */
  { id: 'html-css', label: 'HTML and CSS', taughtIn: 'fe.html-structure', plain: 'HTML marks the parts of a page; CSS says how they look.', prose: [/\bHTML\b/, /\bCSS\b/] },
  { id: 'semantic-html', label: 'semantic HTML', taughtIn: 'fe.semantic-html', plain: 'Using the element that says what a part of the page is, such as <nav> for a menu, not just how it looks.', prose: [/\bsemantic\b/i, /\blandmarks?\b/i] },
  { id: 'css-selectors', label: 'CSS selector', taughtIn: 'fe.selectors', plain: 'The part of a CSS rule that picks which elements it styles, such as p or .note.', prose: [/\bselectors?\b/i, /\bpseudo-class(es)?\b/i, /\bcombinators?\b/i] },
  { id: 'specificity', label: 'specificity and the cascade', taughtIn: 'fe.specificity', plain: 'The browser\'s rules for deciding which CSS rule wins when several set the same thing.', prose: [/\bspecificity\b/i, /\bthe cascade\b/i, /!important\b/] },
  { id: 'box-model', label: 'the box model', taughtIn: 'fe.box-model', plain: 'Every element is a box: content, then padding, then a border, then margin around the outside.', prose: [/\bbox model\b/i, /\bbox-sizing\b/, /\b(content|border)-box\b/] },
  { id: 'positioning', label: 'CSS positioning', taughtIn: 'fe.positioning', plain: 'Moving a box away from where it would normally sit, with position: relative, absolute, fixed or sticky.', prose: [/\bposition: ?(relative|absolute|fixed|sticky)\b/, /\bz-index\b/, /\bstacking contexts?\b/i] },
  { id: 'flexbox', label: 'flexbox', taughtIn: 'fe.flexbox', plain: 'A CSS layout that lines boxes up in one row or one column, and shares out the space between them.', prose: [/\bflexbox\b/i, /\bdisplay: ?flex\b/, /\bflex-(direction|wrap|grow|shrink|basis)\b/, /\bflex (container|items?)\b/i] },
  { id: 'css-grid', label: 'CSS grid', taughtIn: 'fe.grid', plain: 'A CSS layout that places boxes in rows and columns at the same time.', prose: [/\bdisplay: ?grid\b/, /\bgrid-template-\w+/, /\bgrid (container|items?|tracks?|lines?)\b/i, /\bCSS grid\b/i] },
  { id: 'responsive', label: 'responsive design and media queries', taughtIn: 'fe.responsive', plain: 'Making one page fit every screen size, often with media queries: CSS that only applies at certain widths.', prose: [/\bresponsive\b/i, /\bmedia quer(y|ies)\b/i, /@media\b/, /\bcontainer quer(y|ies)\b/i] },
  { id: 'accessibility', label: 'accessibility', taughtIn: 'fe.accessibility', plain: 'Making a page work for everyone, including people who use a keyboard, a screen reader or zoom.', prose: [/\baccessib\w*/i, /\bARIA\b/, /\baria-\w+/, /\bscreen readers?\b/i, /\bWCAG\b/, /\bassistive\b/i] },
  { id: 'dom-api', label: 'querySelector and the DOM in JavaScript', taughtIn: 'fe.dom-manipulation', plain: 'JavaScript\'s way into the page: document.querySelector finds an element, and its properties change it.', code: [/\b(querySelector(All)?|getElementById|getElementsBy\w+|createElement|createTextNode|appendChild|insertBefore|removeChild|replaceChildren|insertAdjacent\w+|textContent|innerHTML|classList|dataset)\b/, /\bdocument\.\w+/], prose: [/\bquerySelector(All)?\b/, /\btextContent\b/, /\binnerHTML\b/, /\bclassList\b/] },
  { id: 'events', label: 'events and listeners', taughtIn: 'fe.events', plain: 'An event is the browser telling your script that something happened, such as a click. A listener is the function that answers it.', code: [/\b(addEventListener|removeEventListener|preventDefault|stopPropagation|dispatchEvent)\b/, /\.on(click|input|change|submit|keydown|load)\b/], prose: [/\bevent (listeners?|handlers?|delegation|objects?)\b/i, /\bbubbl(e|es|ed|ing)\b/i, /\bcapture phase\b/i, /\b(addEventListener|preventDefault|stopPropagation)\b/] },
  { id: 'form-data', label: 'FormData', taughtIn: 'fe.forms', plain: 'A browser object that reads every named field of a form in one go.', code: [/\bFormData\b/, /\.(elements|requestSubmit)\b/], prose: [/\bFormData\b/] },
  { id: 'constraint-validation', label: 'constraint validation', taughtIn: 'fe.validation', plain: 'The browser\'s built-in checks for form fields, set with attributes such as required and type="email".', code: [/\b(checkValidity|reportValidity|setCustomValidity|validity|validationMessage)\b/], prose: [/\bconstraint validation\b/i, /\b(checkValidity|setCustomValidity|reportValidity)\b/, /:(in)?valid\b/] },
  { id: 'web-vitals', label: 'Core Web Vitals', taughtIn: 'fe.performance', plain: 'Three measures of how a page feels: how fast the main content appears (LCP), how quickly it responds (INP) and how much it jumps (CLS).', prose: [/\bCore Web Vitals\b/i, /\b(LCP|CLS|INP)\b/, /\blazy[- ]load\w*/i, /\brender-blocking\b/i] },
  { id: 'compat', label: 'feature detection and polyfills', taughtIn: 'fe.compat', plain: 'Checking whether a browser supports a feature before using it, and filling the gap with a polyfill when it does not.', prose: [/\bpolyfills?\b/i, /\bprogressive enhancement\b/i, /\bfeature detection\b/i, /@supports\b/, /\bvendor prefix(es)?\b/i, /\bgraceful degradation\b/i] },
  { id: 'validation', label: 'validation', taughtIn: ['fe.validation', 'be.validation', 'js.runtime-validation'], plain: 'Checking that input is acceptable before using it.', prose: [/\bvalidat\w*/i] },
  { id: 'react', label: 'React', taughtIn: 'react.components', prose: [/\bReact\b/, /\bRedux\b/, /\bprops\b/] },

  /* ---------------- Backend, data, security ---------------- */
  { id: 'node', label: 'Node.js', taughtIn: 'be.node-architecture', prose: [/\bNode(\.js)?\b/] },
  { id: 'express', label: 'Express', taughtIn: 'be.express', code: [/\bapp\.(use|get|post|put|patch|delete)\(/], prose: [/\bExpress\b/] },
  { id: 'middleware', label: 'middleware', taughtIn: 'be.middleware', prose: [/\bmiddleware\b/i] },
  { id: 'api', label: 'API', taughtIn: 'be.rest-design', plain: 'The set of requests a server agrees to answer, and how to ask them.', prose: [/\bAPIs?\b/, /\bendpoints?\b/i] },
  { id: 'database', label: 'database', taughtIn: 'db.relational', plain: 'A program that stores an app\'s data safely so it can be found again later.', prose: [/\bdatabases?\b/i] },
  { id: 'sql', label: 'SQL', taughtIn: 'db.sql-basics', prose: [/\bSQL\b/, /\b(SELECT|UPDATE|INSERT INTO|DELETE FROM)\b/] },
  { id: 'authn-authz', label: 'authentication and authorization', taughtIn: ['sec.authn-vs-authz', 'be.authn'], plain: 'Authentication checks who you are; authorization checks what you are allowed to do.', prose: [/\bauthenticat\w*/i, /\bauthori[sz]\w*/i] },
  { id: 'jwt', label: 'JWT', taughtIn: ['sec.jwt', 'be.jwt'], prose: [/\bJWTs?\b/, /\bjsonwebtoken\b/] },
  { id: 'owasp', label: 'OWASP', taughtIn: 'sec.access-control', prose: [/\bOWASP\b/] },
  { id: 'xss', label: 'XSS', taughtIn: 'sec.xss', plain: 'Cross-site scripting: an attacker gets their own script to run inside someone else\'s page.', prose: [/\bXSS\b/, /\bcross-site scripting\b/i] },
  { id: 'csrf', label: 'CSRF', taughtIn: 'sec.csrf', plain: 'Cross-site request forgery: another site tricks your browser into sending a request, with your cookies, that you never meant to send.', prose: [/\bCSRF\b/, /\bcross-site request forger\w*/i] },
  { id: 'automated-testing', label: 'unit tests', taughtIn: 'qa.unit-testing', prose: [/\bunit tests?\b/i, /\btest suites?\b/i, /\bmock\w*/i, /\bregression\b/i] },
  { id: 'edge-cases', label: 'edge and boundary cases', taughtIn: 'qa.edge-cases', plain: 'Inputs right at the limit, such as exactly at the expiry time, where bugs like to hide.', prose: [/\bedge cases?\b/i, /\bboundar(y|ies)\b/i] },
  { id: 'logging', label: 'logging and monitoring', taughtIn: ['qa.logging', 'be.logging'], plain: 'A log is a running diary a program writes about what it did.', prose: [/\blogging\b/i, /\blog (files?|lines?|levels?)\b/i, /\bmonitoring\b/i, /\balerts?\b/i] },
  { id: 'postmortem', label: 'postmortem', taughtIn: 'qa.monitoring', prose: [/\bpostmortems?\b/i, /\bon-call\b/i] },

  /* ---------------- Tools & operations ---------------- */
  { id: 'terminal', label: 'terminal / shell', taughtIn: 'ops.command-line', plain: 'A window where you type commands for the computer instead of clicking.', prose: [/\bterminals?\b/i, /\bshells?\b/i, /\bcommand line\b/i] },
  { id: 'git', label: 'Git', taughtIn: 'ops.git', prose: [/\bgit\b/i, /\bGitHub\b/] },
  { id: 'build-tools', label: 'npm and build tools', taughtIn: 'ops.build-systems', prose: [/\bnpm\b/, /\bVite\b/, /\bbundl\w*/i, /\blint(er|ers|ing)?\b/i] },
  { id: 'env-vars', label: 'environment variables', taughtIn: 'ops.env-vars', prose: [/\benvironment variables?\b/i, /\benv vars?\b/i] },
  { id: 'deployment', label: 'deploying and servers', taughtIn: 'ops.hosting', prose: [/\bdeploy\w*/i, /\bSSH\b/, /\bproduction\b/i] },
  { id: 'docker', label: 'Docker / containers', taughtIn: 'ops.docker', prose: [/\bDocker\b/, /(?<![@-])\bcontainers?\b(?![ -]?(?:quer|type|name))/i] }, // CSS container queries are not Docker
  { id: 'ci', label: 'CI pipelines', taughtIn: 'ops.ci-cd', prose: [/\bCI(\/CD)?\b/] },
  { id: 'scaling', label: 'load balancers and scaling', taughtIn: 'arch.scaling', prose: [/\bload balanc\w*/i, /\bmicroservices?\b/i, /\bscalab\w*/i] },
];

export const conceptById = new Map(concepts.map((c) => [c.id, c]));
