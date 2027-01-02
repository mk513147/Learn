import type { ConceptId, TopicId } from './types';
import { devtoolsLookConcepts } from './lexicon/devtools-look';
import { devtoolsErrorsConcepts } from './lexicon/devtools-errors';
import { devtoolsPauseConcepts } from './lexicon/devtools-pause';
import { devtoolsNetworkConcepts } from './lexicon/devtools-network';
import { devtoolsExpertConcepts } from './lexicon/devtools-expert';
import { toolsStartConcepts } from './lexicon/tools-start';
import { toolsWorkConcepts } from './lexicon/tools-work';
import { uiLookConcepts } from './lexicon/ui-look';
import { uiPlanConcepts } from './lexicon/ui-plan';
import { reactBasicsConcepts } from './lexicon/react-basics';
import { reactHooksConcepts } from './lexicon/react-hooks';
import { reactAppsConcepts } from './lexicon/react-apps';
import { reactScaleConcepts } from './lexicon/react-scale';
import { beCoreConcepts } from './lexicon/be-core';
import { beRobustConcepts } from './lexicon/be-robust';
import { beOpsConcepts } from './lexicon/be-ops';
import { javaConcepts } from './lexicon/java';
import { springConcepts } from './lexicon/spring';
import { dbSqlConcepts } from './lexicon/db-sql';
import { dbQueryConcepts } from './lexicon/db-query';
import { dbConcurrencyConcepts } from './lexicon/db-concurrency';
import { secIdentityConcepts } from './lexicon/sec-identity';
import { secAttacksConcepts } from './lexicon/sec-attacks';
import { secAccessConcepts } from './lexicon/sec-access';
import { qaTestsConcepts } from './lexicon/qa-tests';
import { qaDiagnosisConcepts } from './lexicon/qa-diagnosis';
import { opsGitConcepts } from './lexicon/ops-git';
import { opsHostingConcepts } from './lexicon/ops-hosting';
import { opsDeployConcepts } from './lexicon/ops-deploy';
import { archStructureConcepts } from './lexicon/arch-structure';
import { archScaleConcepts } from './lexicon/arch-scale';
import { archDistributedConcepts } from './lexicon/arch-distributed';
import { realRequestsConcepts } from './lexicon/real-requests';
import { realDataConcepts } from './lexicon/real-data';
import { realOpsConcepts } from './lexicon/real-ops';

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
  /** The same for Java code, in the Java lessons only. */
  java?: RegExp[];
  /** Extra words that name this idea in the Java lessons only (elsewhere they mean something else). */
  javaWords?: RegExp[];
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
  { id: 'switch', label: 'switch', taughtIn: ['js.discriminated-unions', 'react.state-management'], code: [/\bswitch\b/] },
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
  { id: 'breakpoints', label: 'breakpoint', taughtIn: ['fund.debugging', 'fe.responsive', 'devtools.breakpoints'], plain: 'A point where something changes: a line where the debugger pauses, or a screen width where a page changes its layout.', prose: [/\bbreakpoints?\b/i] },

  /* ---------------- JavaScript deep dive ---------------- */
  { id: 'callbacks', label: 'callbacks', taughtIn: ['js.callbacks', 'java.lambdas-streams'], plain: 'A function you hand to another function, so that function can call it later.', prose: [/\bcallbacks?\b/i] },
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
  { id: 'immutability', label: 'immutability', taughtIn: ['js.immutability', 'java.records-enums'], code: [/\bObject\.freeze\b/], prose: [/\bimmutab\w*/i, /\bfreez\w*/i] },
  { id: 'typescript', label: 'TypeScript', taughtIn: 'js.ts-types', plain: 'JavaScript with type labels added. A checker reads the labels and warns about mistakes before the code runs.', code: [/\binterface\s+[A-Z]/, /\btype\s+[A-Z]\w*\s*=/], prose: [/\bTypeScript\b/, /\btype annotations?\b/i] },
  { id: 'union-types', label: 'union types', taughtIn: 'js.ts-types', plain: 'A type that allows one of several types, written with |, such as string | number.', prose: [/\bunion types?\b/i, /\bunions?\b/i] },
  { id: 'generics', label: 'generics', taughtIn: ['js.generics', 'java.generics'], plain: 'A type with a blank to fill in, such as Array<T>, so one definition works for many types.', prose: [/\bgenerics?\b/i, /\btype parameters?\b/i] },
  { id: 'narrowing', label: 'type narrowing', taughtIn: 'js.narrowing', plain: 'A check such as typeof that lets TypeScript know a more exact type inside an if.', prose: [/\bnarrowing\b/i, /\btype guards?\b/i] },
  { id: 'discriminated-unions', label: 'discriminated unions', taughtIn: 'js.discriminated-unions', prose: [/\bdiscriminat\w*/i, /\btagged unions?\b/i] },
  { id: 'dates', label: 'timestamps and Date', taughtIn: 'real.session-expiry', plain: 'A timestamp is a moment in time stored as one big number of seconds or milliseconds.', code: [/\bDate\b/], prose: [/\bDate\.now\b/, /\btimestamps?\b/i, /\bepoch\b/i] },

  /* ---------------- The web ---------------- */
  { id: 'client-server', label: 'client and server', taughtIn: 'web.client-server', plain: 'The client asks for something; the server answers.', prose: [/\bclients?\b/i, /\bservers?\b/i] },
  { id: 'request-response', label: 'request and response', taughtIn: 'web.client-server', plain: 'A request is the message a client sends; the response is the reply.', prose: [/(?<!\b(?:pull|merge) )\brequests?\b/i, /\bresponses?\b/i] },
  { id: 'status-codes', label: 'status codes', taughtIn: ['web.request-lifecycle', 'web.status-codes'], plain: 'A three-digit number in every response that says how it went, such as 200 (OK) or 404 (not found).', prose: [/\bstatus codes?\b/i, /\b[2-5]xx\b/i] },
  { id: 'http', label: 'HTTP', taughtIn: 'web.http', plain: 'The agreed format for messages between browsers and servers.', prose: [/\bHTTP\b/] },
  { id: 'http-methods', label: 'GET / POST / PUT', taughtIn: 'web.http-methods', prose: [/\b(GET|POST|PUT|PATCH)\b/, /(?<!\bON )\bDELETE\b(?! FROM\b)/] },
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
  { id: 'devtools', label: 'DevTools', taughtIn: ['web.how-browsers-work', 'devtools.open'], plain: 'The browser\'s built-in tools for looking inside a page: its requests, its elements and its errors.', prose: [/\bDevTools\b/] },
  { id: 'dom', label: 'DOM', taughtIn: 'web.dom', plain: 'The browser\'s live tree of the page\'s elements, which scripts can read and change.', prose: [/\bDOM\b/] },
  { id: 'cssom', label: 'CSSOM', taughtIn: 'web.cssom', plain: 'The browser\'s tree of style rules, built from the page\'s CSS.', prose: [/\bCSSOM\b/] },
  { id: 'rendering-steps', label: 'layout, paint and reflow', taughtIn: 'web.rendering', plain: 'The browser\'s drawing steps: work out where each box goes (layout), fill in its pixels (paint), then stack the layers (composite).', prose: [/\b(reflows?|repaints?)\b/i, /\blayout thrashing\b/i, /\bcomposit(e|es|ed|ing|or)\b(?! keys?\b)/i] },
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
  { id: 'validation', label: 'validation', taughtIn: ['fe.validation', 'be.validation', 'js.runtime-validation', 'spring.validation'], plain: 'Checking that input is acceptable before using it.', prose: [/\bvalidat\w*/i] },
  /* ---------------- 5. React ---------------- */
  { id: 'react', label: 'React', taughtIn: 'react.components', plain: 'A JavaScript library for building pages out of components: small functions that describe a piece of the screen.', prose: [/\bReact\b/] },
  { id: 'jsx', label: 'JSX', taughtIn: 'react.components', plain: 'HTML-like tags written inside JavaScript, such as <h1>Hi</h1>. A build tool turns them into ordinary function calls.', prose: [/\bJSX\b/] },
  { id: 'props', label: 'props', taughtIn: 'react.props', plain: 'The inputs a parent gives a component, written like HTML attributes: <Badge label="New" />.', prose: [/\bprops\b/i] },
  { id: 'react-state', label: 'state and useState', taughtIn: 'react.state', plain: 'Data a component remembers between renders. Changing it with its set function makes React draw the component again.', code: [/\buseState\b/], prose: [/\buseState\b/, /\bre-?render\w*/i, /\bReact state\b/i, /\bstate (variables?|setters?|updates?)\b/i] },
  { id: 'react-render', label: 'render and commit', taughtIn: 'react.rendering', plain: 'A render is React calling your component to get its picture of the screen. The commit is React then changing the real page to match.', prose: [/\brender phase\b/i, /\bcommit phase\b/i, /\bStrictMode\b/, /\bStrict Mode\b/] },
  { id: 'reconciliation', label: 'reconciliation and keys', taughtIn: 'react.reconciliation', plain: 'How React compares the new picture of the screen with the old one, and changes only what is different. Keys tell list items apart.', prose: [/\breconcil\w*/i, /\bvirtual DOM\b/i, /\bkey props?\b/i] },
  { id: 'hooks', label: 'hooks', taughtIn: 'react.hooks', plain: 'Special functions whose names start with use, such as useState. They must be called in the same order on every render.', prose: [/\bhooks?\b/i, /\bcustom hooks?\b/i] },
  { id: 'react-effects', label: 'useEffect', taughtIn: 'react.effects', plain: 'A hook that runs code after React has updated the page, to keep something outside React in step. Its cleanup function undoes it.', code: [/\buse(Layout)?Effect\b/], prose: [/\buse(Layout)?Effect\b/, /\bcleanup functions?\b/i, /\bdependency (arrays?|lists?)\b/i] },
  { id: 'react-refs', label: 'refs', taughtIn: 'react.refs', plain: 'A box (from useRef) that keeps a value between renders without causing a render. Often it holds a page element.', code: [/\buseRef\b/, /\bref=\{/], prose: [/\buseRef\b/, /(?<!\$)\brefs?\b/i] },
  { id: 'react-context', label: 'context', taughtIn: 'react.context', plain: 'A way to hand a value to every component inside a part of the tree, without passing it through each one as a prop.', code: [/\b(createContext|useContext)\b/], prose: [/\b(createContext|useContext)\b/, /\bprop drilling\b/i, /\bReact context\b/i] },
  { id: 'composition', label: 'composition and children', taughtIn: 'react.composition', plain: 'Building components by putting other components inside them, often through the special children prop.', prose: [/\bchildren prop\b/i, /\binversion of control\b/i, /\brender props?\b/i] },
  { id: 'client-routing', label: 'client-side routing', taughtIn: 'react.routing', plain: 'Showing a different screen when the address changes, without asking the server for a whole new page.', code: [/\buse(Navigate|Params|Location|SearchParams)\b/, /<Routes?\b/], prose: [/\bReact Router\b/, /\bclient-side routing\b/i] },
  { id: 'route-params', label: 'route parameters', taughtIn: ['react.routing', 'be.routing'], plain: 'A changing part of an address, such as the 42 in /notes/42, that the code reads to know which item to show.', code: [/\breq\.params\b/], prose: [/\broute param\w*/i, /\bpath param\w*/i] },
  { id: 'controlled-inputs', label: 'controlled inputs', taughtIn: 'react.forms', plain: 'A form field whose value comes from React state, and every keystroke updates that state.', prose: [/\b(un)?controlled (inputs?|components?|fields?)\b/i] },
  { id: 'race-condition', label: 'race condition', taughtIn: ['react.api-integration', 'db.race-conditions'], plain: 'A bug where the result depends on which of two things happens to finish first.', prose: [/\brace conditions?\b/i] },
  { id: 'abort', label: 'AbortController', taughtIn: 'react.api-integration', code: [/\bAbortController\b/, /\.abort\(/], prose: [/\bAbortController\b/] },
  { id: 'server-state', label: 'server state', taughtIn: 'react.server-vs-local-state', plain: 'Data that really lives on a server, so the copy on screen is a borrowed snapshot that can go out of date.', prose: [/\bserver state\b/i, /\blocal state\b/i, /\bUI state\b/i] },
  { id: 'state-management', label: 'state management and reducers', taughtIn: 'react.state-management', plain: 'Deciding where each piece of state lives as an app grows. A reducer is a function that works out the next state from the current state and an action.', code: [/\buseReducer\b/], prose: [/\bRedux\b/, /\bZustand\b/, /\bstate management\b/i, /\breducers?\b/i, /\buseReducer\b/] },
  { id: 'react-query', label: 'React Query', taughtIn: 'react.react-query', plain: 'A library that fetches server data for components, keeps it in a cache, and refreshes it when it may be out of date.', code: [/\buse(Query|Mutation|QueryClient)\b/, /\bQueryClient\b/], prose: [/\b(React|TanStack) Query\b/, /\bquery keys?\b/i, /\bstale time\b/i, /\bstaleTime\b/] },
  { id: 'error-boundaries', label: 'error boundaries', taughtIn: 'react.error-boundaries', plain: 'A component that catches errors thrown while its children render, and shows a fallback instead of a blank page.', code: [/\b(componentDidCatch|getDerivedStateFromError)\b/], prose: [/\berror boundar(y|ies)\b/i] },
  { id: 'code-splitting', label: 'code splitting and lazy', taughtIn: 'react.lazy-loading', plain: 'Cutting an app\'s code into pieces that download only when they are needed.', code: [/\bimport\(/, /\blazy\(/, /<Suspense\b/], prose: [/\bcode[- ]split\w*/i, /\bdynamic import\w*/i, /\bSuspense\b/, /\bReact\.lazy\b/] },
  { id: 'react-memo', label: 'memo, useMemo and useCallback', taughtIn: 'react.performance', plain: 'Ways to make React skip work it has already done: memo skips a component whose props did not change; useMemo keeps a calculated value.', code: [/\buse(Memo|Callback)\b/, /\bmemo\(/], prose: [/\buse(Memo|Callback)\b/, /\bReact\.memo\b/, /\bProfiler\b/] },

  /* ---------------- 6. Backend ---------------- */
  { id: 'node', label: 'Node.js', taughtIn: 'be.node-architecture', plain: 'A program that runs JavaScript outside the browser, most often to build servers.', prose: [/\bNode(\.js)?\b/, /\blibuv\b/i, /\bthread pool\b/i] },
  { id: 'process-env', label: 'process.env', taughtIn: ['be.node-architecture', 'ops.env-vars'], code: [/\bprocess\.(env|argv|exit)\b/], prose: [/\bprocess\.env\b/] },
  { id: 'express', label: 'Express', taughtIn: 'be.express', plain: 'A small Node.js library for writing web servers: you say which function answers which kind of request.', code: [/\bapp\.(use|get|post|put|patch|delete|listen)\(/, /\bres\.(json|status|send|set)\(/], prose: [/\bExpress\b/] },
  { id: 'route-handler', label: 'routes and handlers', taughtIn: 'be.routing', plain: 'A route pairs a method and a path, such as GET /notes, with the handler function that answers it.', code: [/\b(express\.)?Router\(/], prose: [/\broute handlers?\b/i] },
  { id: 'middleware', label: 'middleware', taughtIn: 'be.middleware', plain: 'A function that sees each request on its way in, does one job, then passes it on with next().', prose: [/\bmiddleware\b/i] },
  { id: 'layers', label: 'controllers, services and repositories', taughtIn: ['be.controllers-services', 'spring.layers'], plain: 'Splitting a server into three jobs: a controller speaks HTTP, a service holds the business rules, a repository reads and writes the data.', prose: [/\bcontrollers?\b/i, /\bservice layer\b/i, /\brepository (layer|pattern|class|objects?)\b/i, /\bbusiness (rules?|logic)\b/i] },
  { id: 'api', label: 'API', taughtIn: ['be.rest-design', 'spring.controllers'], plain: 'The set of requests a server agrees to answer, and how to ask them.', prose: [/\bAPIs?\b/, /\bendpoints?\b/i] },
  { id: 'rest', label: 'REST', taughtIn: ['be.rest-design', 'spring.controllers'], plain: 'A common style for web APIs: each thing has its own address, and the HTTP method says what to do with it.', prose: [/\bREST(ful)?\b/] },
  { id: 'database', label: 'database', taughtIn: 'db.relational', plain: 'A program that stores an app\'s data safely so it can be found again later.', prose: [/\bdatabases?\b/i] },
  { id: 'file-upload', label: 'multipart uploads', taughtIn: 'be.file-uploads', prose: [/\bmultipart\b/i, /\bmulter\b/i] },
  { id: 'background-jobs', label: 'background jobs', taughtIn: ['be.background-jobs', 'spring.jobs-apis'], plain: 'Slow work, such as sending an email, put in a list for another program (a worker) to do later, so the request can answer quickly.', prose: [/\bbackground jobs?\b/i, /\bjob queues?\b/i, /\bworker process\w*/i] },
  { id: 'cron', label: 'cron', taughtIn: ['be.scheduled-jobs', 'spring.jobs-apis'], plain: 'A way to run a job on a timetable, written as five fields such as 0 3 * * * (every day at 03:00).', prose: [/\bcron\w*/i] },
  { id: 'rate-limit', label: 'rate limiting', taughtIn: ['web.status-codes', 'be.rate-limiting', 'sec.brute-force'], plain: 'Allowing each caller only so many requests in a period of time, and turning the rest away.', prose: [/\brate[- ]limit\w*/i, /\bthrottl\w*/i, /\btoken bucket\b/i] },
  { id: 'pagination', label: 'pagination', taughtIn: ['be.pagination', 'spring.paging'], plain: 'Sending a long list one page at a time, with a way to ask for the next page.', prose: [/\bpaginat\w*/i, /\bkeyset\b/i] },
  { id: 'structured-logs', label: 'structured logs and correlation ids', taughtIn: ['be.logging', 'qa.logging'], plain: 'Log lines written as data (such as JSON) instead of free text, each tagged with an id that ties together everything one request did.', prose: [/\bcorrelation ids?\b/i, /\bstructured log\w*/i, /\brequest ids?\b/i] },
  { id: 'openapi', label: 'OpenAPI', taughtIn: 'be.api-docs', prose: [/\b(OpenAPI|Swagger)\b/] },

  /* ---------------- 7. Databases ---------------- */
  { id: 'sql', label: 'SQL', taughtIn: 'db.sql-basics', plain: 'The language for asking a relational database questions and changing its data, such as SELECT * FROM notes.', prose: [/\bSQL\b/, /\b(SELECT|UPDATE|INSERT INTO|DELETE FROM)\b/] },
  { id: 'postgres', label: 'PostgreSQL', taughtIn: 'db.postgres', plain: 'A popular free relational database used by many production systems.', prose: [/\b(PostgreSQL|Postgres|psql)\b/i] },
  { id: 'primary-key', label: 'primary key', taughtIn: 'db.design', plain: 'The column whose value is different for every row, so each row can be found exactly.', prose: [/\bprimary keys?\b/i, /\bNOT NULL\b/] },
  { id: 'foreign-key', label: 'foreign key', taughtIn: 'db.relationships', plain: 'A column that holds the primary key of a row in another table, such as a note\'s author_id.', prose: [/\bforeign keys?\b/i, /\breferential integrity\b/i, /\b(one|many)-to-(one|many)\b/i, /\bREFERENCES\b/] },
  { id: 'normalisation', label: 'normalisation', taughtIn: 'db.normalisation', prose: [/\b(de)?normali[sz]\w*/i, /\b[123]NF\b/, /\b(first|second|third) normal form\b/i] },
  { id: 'joins', label: 'JOIN', taughtIn: 'db.joins', plain: 'A query step that combines rows from two tables where a column matches, such as notes with their authors.', prose: [/\bJOIN\b/, /\b(inner|outer|left|right|cross) joins?\b/i, /\bN\+1\b/] },
  { id: 'db-index', label: 'database index', taughtIn: 'db.indexes', plain: 'A sorted lookup structure (usually a B-tree) that lets the database find rows without reading the whole table.', prose: [/\bB-?trees?\b/i, /\bCREATE INDEX\b/i, /\b(database|composite) index(es)?\b/i, /\bselectivity\b/i] },
  { id: 'query-plan', label: 'EXPLAIN and query plans', taughtIn: 'db.query-execution', prose: [/\bEXPLAIN\b/, /\b(query|execution) plans?\b/i, /\b(seq(uential)?|index) scans?\b/i, /\bquery planner\b/i] },
  { id: 'transactions', label: 'transactions', taughtIn: 'db.transactions', plain: 'A group of database changes that happen all together or not at all.', prose: [/\btransactions?\b/i, /\bACID\b/, /\b(BEGIN|COMMIT|ROLLBACK)\b/, /\batomicity\b/i] },
  { id: 'locks', label: 'locks and deadlocks', taughtIn: ['db.concurrency', 'spring.transactions'], plain: 'A lock stops other transactions changing a row until you finish. A deadlock is two transactions each waiting for the other\'s lock.', prose: [/\b(row|table)[- ]locks?\b/i, /\bdeadlock\w*/i, /\bFOR UPDATE\b/, /\block contention\b/i] },
  { id: 'isolation', label: 'isolation levels', taughtIn: 'db.isolation', prose: [/\bisolation levels?\b/i, /\b(read committed|repeatable read|read uncommitted)\b/i, /\bSERIALIZABLE\b/, /\b(dirty|phantom|non-repeatable) reads?\b/i] },
  { id: 'lost-update', label: 'lost updates and optimistic locking', taughtIn: ['db.race-conditions', 'spring.transactions'], plain: 'A lost update is when two people change the same row and one change silently wipes out the other.', prose: [/\blost updates?\b/i, /\boptimistic lock\w*/i, /\bversion columns?\b/i] },
  { id: 'migrations', label: 'migrations', taughtIn: 'db.migrations', plain: 'Small numbered files that each change the database structure one step, kept in Git and run in order.', prose: [/\bmigrations?\b/i] },
  { id: 'pooling', label: 'connection pooling', taughtIn: 'db.pooling', plain: 'Keeping a few database connections open and lending them out, instead of opening a new one for every request.', prose: [/\bconnection pool\w*/i, /\bpgBouncer\b/i] },
  { id: 'pitr', label: 'point-in-time recovery', taughtIn: 'db.backups', prose: [/\bpoint-in-time recovery\b/i, /\bPITR\b/, /\bpg_dump\b/, /\bWAL\b/, /\bwrite-ahead log\w*/i, /\bRPO\b/, /\bRTO\b/] },

  /* ---------------- 8. Security ---------------- */
  { id: 'authn-authz', label: 'authentication and authorization', taughtIn: ['sec.authn-vs-authz', 'be.authn'], plain: 'Authentication checks who you are; authorization checks what you are allowed to do.', prose: [/\bauthenticat\w*/i, /\bauthori[sz]\w*/i] },
  { id: 'hashing', label: 'password hashing and salts', taughtIn: 'sec.password-hashing', plain: 'A hash turns a password into a fixed scramble that cannot be turned back. A salt is random text added first, so equal passwords get different hashes.', prose: [/\b(bcrypt|argon2\w*|scrypt|PBKDF2)\b/i, /\bpassword hash\w*/i, /\bsalt(ed|ing)\b/i, /\bhash(ed|ing)\b/i, /\brainbow tables?\b/i] },
  { id: 'session-attacks', label: 'session fixation and hijacking', taughtIn: 'sec.cookies-sessions', prose: [/\bsession fixation\b/i, /\bsession hijack\w*/i] },
  { id: 'jwt', label: 'JWT', taughtIn: ['sec.jwt', 'be.jwt', 'spring.jwt'], plain: 'JSON Web Token: a signed pass with claims such as who you are and when it expires. The server checks the signature instead of looking anything up.', prose: [/\bJWTs?\b/, /\bjsonwebtoken\b/, /\bJSON Web Tokens?\b/i] },
  { id: 'sql-injection', label: 'SQL injection and parameterised queries', taughtIn: ['sec.sql-injection', 'spring.postgres'], plain: 'SQL injection is when input is pasted into a query and changes what the query does. Parameterised queries send the input separately, so it is only ever data.', prose: [/\bSQL injection\b/i, /\bparameteri[sz]ed quer(y|ies)\b/i, /\bprepared statements?\b/i] },
  { id: 'xss', label: 'XSS', taughtIn: 'sec.xss', plain: 'Cross-site scripting: an attacker gets their own script to run inside someone else\'s page.', prose: [/\bXSS\b/, /\bcross-site scripting\b/i] },
  { id: 'csrf', label: 'CSRF', taughtIn: 'sec.csrf', plain: 'Cross-site request forgery: another site tricks your browser into sending a request, with your cookies, that you never meant to send.', prose: [/\bCSRF\b/, /\bcross-site request forger\w*/i] },
  { id: 'idor', label: 'IDOR', taughtIn: 'sec.idor', plain: 'Insecure direct object reference: changing an id in a request, such as /invoices/42 to /invoices/43, and getting someone else\'s data.', prose: [/\bIDOR\b/, /\binsecure direct object ref\w*/i] },
  { id: 'owasp', label: 'OWASP', taughtIn: 'sec.access-control', prose: [/\bOWASP\b/] },
  { id: 'brute-force', label: 'brute force and credential stuffing', taughtIn: 'sec.brute-force', plain: 'Brute force is guessing passwords again and again. Credential stuffing is trying passwords leaked from other sites.', prose: [/\bbrute[- ]forc\w*/i, /\bcredential stuffing\b/i, /\blockouts?\b/i, /\bCAPTCHAs?\b/i] },
  { id: 'allow-list', label: 'allow-lists and canonicalisation', taughtIn: 'sec.input-validation', plain: 'An allow-list says exactly what is accepted and refuses everything else. Canonicalisation turns input into one standard form before checking it.', prose: [/\ballow-lists?\b/i, /\bdeny-lists?\b/i, /\bcanonicali[sz]\w*/i, /\b(white|black)list\w*/i] },
  { id: 'path-traversal', label: 'path traversal', taughtIn: 'sec.file-upload-security', plain: 'Using ../ in a file name to escape the folder a server meant to use, and read or write files elsewhere.', prose: [/\b(path|directory) traversal\b/i, /\bcontent sniffing\b/i, /\bmagic (bytes|numbers)\b/i] },
  { id: 'secrets', label: 'secrets management', taughtIn: 'sec.secrets', plain: 'Keeping passwords and keys out of code and logs, giving them only to the programs that need them, and changing them regularly.', prose: [/\bsecrets? manag\w*/i, /\b(key|secret) rotation\b/i, /\bsecret scanning\b/i] },
  { id: 'rbac', label: 'RBAC, ABAC and least privilege', taughtIn: 'sec.permissions', plain: 'RBAC gives permissions to roles, and roles to people. ABAC decides from facts about the person and the thing. Least privilege means giving only what is needed.', prose: [/\bRBAC\b/, /\bABAC\b/, /\b(role|attribute)-based access\b/i, /\bleast privilege\b/i] },
  { id: 'audit-log', label: 'audit log', taughtIn: 'sec.audit-logs', plain: 'A record of who did what, and when, that cannot be quietly edited afterwards.', prose: [/\baudit (logs?|trails?)\b/i, /\btamper-evident\b/i] },
  { id: 'retention', label: 'data retention', taughtIn: 'sec.data-retention', prose: [/\bdata retention\b/i, /\bretention (polic(y|ies)|periods?)\b/i, /\bGDPR\b/, /\b(pseudo|a)nonymi[sz]\w*/i] },
  { id: 'security-headers', label: 'CSP, HSTS and security headers', taughtIn: 'sec.headers', plain: 'Response headers that tell the browser to be stricter: CSP limits which scripts may run, HSTS insists on HTTPS.', prose: [/\bContent-Security-Policy\b/, /\bCSP\b/, /\bHSTS\b/, /\bStrict-Transport-Security\b/, /\bX-Content-Type-Options\b/, /\bnosniff\b/] },

  /* ---------------- 9. Testing & quality ---------------- */
  { id: 'automated-testing', label: 'unit tests', taughtIn: ['qa.unit-testing', 'java.junit'], plain: 'Small programs that run your code with known inputs and check the results, so a mistake shows up at once.', prose: [/\bunit tests?\b/i, /\btest suites?\b/i, /\btest runners?\b/i, /\b(Vitest|Jest)\b/] },
  { id: 'test-doubles', label: 'mocks, stubs and test doubles', taughtIn: ['qa.test-doubles', 'spring.testing'], plain: 'Stand-ins for a real part of the program during a test: a stub gives a fixed answer, a spy records how it was called, a mock does both and checks.', prose: [/\bmock\w*/i, /\bstub(s|bed|bing)?\b/i, /\btest doubles?\b/i, /\bspies\b/i] },
  { id: 'integration-test', label: 'integration tests', taughtIn: ['qa.integration-testing', 'spring.testing-database'], prose: [/\bintegration test\w*/i] },
  { id: 'e2e', label: 'end-to-end tests', taughtIn: 'qa.e2e-testing', plain: 'Tests that drive the real app like a person would: open it, click, type, and check what appears.', prose: [/\bend-to-end test\w*/i, /\bE2E\b/, /\b(Playwright|Cypress|Selenium)\b/, /\bflaky\b/i] },
  { id: 'regression', label: 'regression', taughtIn: 'qa.regression', plain: 'A regression is something that used to work and broke again. A regression test keeps a fixed bug fixed.', prose: [/\bregression\w*/i] },
  { id: 'negative-test', label: 'negative tests', taughtIn: 'qa.negative-testing', prose: [/\bnegative test\w*/i, /\bunhappy paths?\b/i] },
  { id: 'edge-cases', label: 'edge and boundary cases', taughtIn: ['qa.edge-cases', 'java.junit'], plain: 'Inputs right at the limit, such as exactly at the expiry time, where bugs like to hide.', prose: [/\bedge cases?\b/i, /\bboundary (values?|cases?|tests?|conditions?)\b/i] },
  { id: 'coverage', label: 'test coverage', taughtIn: 'qa.coverage', prose: [/\b(test|code|line|branch|statement) coverage\b/i, /\bmutation test\w*/i] },
  { id: 'logging', label: 'logging and monitoring', taughtIn: ['qa.logging', 'be.logging', 'spring.production'], plain: 'A log is a running diary a program writes about what it did.', prose: [/\blogging\b/i, /\blog (files?|lines?|levels?)\b/i, /\bmonitoring\b/i, /\balerts?\b/i] },
  { id: 'bisect', label: 'bisecting', taughtIn: 'qa.debugging-systematic', prose: [/\bbisect\w*/i] },
  { id: 'metrics', label: 'metrics, dashboards and SLOs', taughtIn: 'qa.monitoring', plain: 'Numbers a system records over time, such as requests per second or error rate, shown on dashboards and watched by alerts.', prose: [/\b(p50|p95|p99)\b/i, /\bpercentiles?\b/i, /\bSL[OAI]s?\b/] },
  { id: 'postmortem', label: 'postmortem', taughtIn: 'qa.monitoring', prose: [/\bpostmortems?\b/i, /\bon-call\b/i] },
  { id: 'error-reporting', label: 'error reporting', taughtIn: 'qa.error-reporting', prose: [/\bSentry\b/, /\berror (reporting|tracking|trackers?)\b/i, /\btriag\w*/i] },

  /* ---------------- 10. Tools & operations ---------------- */
  { id: 'terminal', label: 'terminal / shell', taughtIn: 'ops.command-line', plain: 'A window where you type commands for the computer instead of clicking.', prose: [/\bterminals?\b/i, /\bshells?\b/i, /\bcommand line\b/i] },
  { id: 'git', label: 'Git', taughtIn: 'ops.git', plain: 'A program that keeps every saved snapshot (commit) of a project, so you can see and undo any change.', prose: [/\bgit\b/i, /\bstaging area\b/i] },
  { id: 'github', label: 'GitHub and remotes', taughtIn: 'ops.github', plain: 'GitHub is a website that keeps a shared copy (a remote) of a Git project. You push your commits to it and pull other people\'s.', prose: [/\bGitHub\b/, /\bGitLab\b/, /\bgit (push|pull|clone|fetch|remote)\b/] },
  { id: 'branches', label: 'branches and merging', taughtIn: 'ops.branches', plain: 'A branch is a separate line of commits. Merging brings the work of one branch into another.', prose: [/\bgit (branch|merge|switch|checkout|rebase)\b/, /\bmerge conflicts?\b/i, /\brebas\w*/i, /\bfeature branch\w*/i] },
  { id: 'pull-request', label: 'pull requests and code review', taughtIn: 'ops.pull-requests', plain: 'A pull request asks for a branch to be merged, so teammates can read and comment on the change first.', prose: [/\bpull requests?\b/i, /\bPRs?\b/, /\bcode reviews?\b/i, /\bmerge requests?\b/i] },
  { id: 'build-tools', label: 'npm and build tools', taughtIn: 'ops.build-systems', plain: 'npm installs the packages a project uses. Build tools turn source files into the small, fast files that are shipped.', prose: [/\bnpm\b/, /\bVite\b/, /\bbundl\w*/i, /\blint(er|ers|ing)?\b/i, /\btranspil\w*/i, /\block ?files?\b/i, /\bpackage-lock\b/] },
  { id: 'env-vars', label: 'environment variables', taughtIn: 'ops.env-vars', plain: 'Named settings, such as PORT=3000, that a program reads from outside its code, so each machine can set its own.', prose: [/\benvironment variables?\b/i, /\benv vars?\b/i] },
  { id: 'production', label: 'production', taughtIn: ['ops.dev-vs-prod', 'spring.settings'], plain: 'The real, live copy of an app that real users use, as opposed to the copy on a developer\'s computer.', prose: [/\bproduction\b/i, /\bstaging (servers?|environments?)\b/i] },
  { id: 'deployment', label: 'deploying and servers', taughtIn: ['ops.hosting', 'ops.dev-vs-prod', 'ops.ci-cd', 'spring.production'], plain: 'Deploying means copying a new version of an app onto the servers that run it, and starting it there.', prose: [/\bdeploy\w*/i, /\bSSH\b/] },
  { id: 'dns-records', label: 'DNS records', taughtIn: ['web.dns', 'ops.domains-dns'], prose: [/\b(CNAME|TXT|MX|AAAA) records?\b/i, /\bA records?\b/, /\bregistrars?\b/i] },
  { id: 'hosting', label: 'VMs and platforms', taughtIn: 'ops.hosting', plain: 'A virtual machine (VM) is a pretend computer rented inside a real one. A platform runs your code for you without you managing the machine.', prose: [/\bVMs?\b/, /(?<!\bJava )\bvirtual machines?\b/i, /\b(PaaS|IaaS)\b/, /\bserverless\b/i] },
  { id: 'cert-issuing', label: 'issuing certificates', taughtIn: 'ops.ssl', prose: [/\bLet's Encrypt\b/i, /\bACME\b/, /\bcertbot\b/i] },
  { id: 'tls-termination', label: 'TLS termination', taughtIn: ['ops.ssl', 'ops.reverse-proxy'], prose: [/\bTLS termination\b/i, /\bterminat(e|es|ing) TLS\b/i] },
  { id: 'reverse-proxy', label: 'reverse proxy', taughtIn: 'ops.reverse-proxy', plain: 'A server that stands in front of your app, takes every request first and passes it on.', prose: [/\breverse prox(y|ies)\b/i, /\bnginx\b/i, /\bupstreams?\b/i] },
  { id: 'docker', label: 'Docker / containers', taughtIn: ['ops.docker', 'spring.production'], plain: 'A container is a sealed box holding an app and everything it needs, so it runs the same everywhere. Docker builds and runs them.', prose: [/\bDocker\w*/, /(?<![@-])\bcontainers?\b(?![ -]?(?:quer|type|name))/i] }, // CSS container queries are not Docker
  { id: 'ci', label: 'CI pipelines', taughtIn: 'ops.ci-cd', plain: 'Continuous integration: a server that runs the tests on every change, so broken code is caught before it is merged.', prose: [/\bCI(\/CD)?\b/, /\bGitHub Actions\b/, /\bcontinuous (integration|delivery|deployment)\b/i] },
  { id: 'deploy-strategies', label: 'rolling, blue-green and canary', taughtIn: 'ops.deploy-strategies', prose: [/\bblue-green\b/i, /\bcanar(y|ies)\b/i, /\brolling (deploy\w*|releases?|updates?)\b/i, /\bfeature flags?\b/i] },
  { id: 'expand-contract', label: 'expand–contract', taughtIn: 'ops.migrations-deploy', prose: [/\bexpand[- –](and[- ])?contract\b/i] },
  { id: 'health-checks', label: 'health checks', taughtIn: ['ops.monitoring', 'arch.load-balancing', 'spring.production'], plain: 'A tiny request, such as GET /health, that asks a server "are you working?" many times a minute.', prose: [/\bhealth[- ]checks?\b/i] },

  /* ---------------- 11. Architecture ---------------- */
  { id: 'monolith', label: 'monolith', taughtIn: 'arch.monolith', plain: 'An app built and deployed as one single program, with all its parts inside.', prose: [/\bmonolith\w*/i] },
  { id: 'layered', label: 'layered architecture', taughtIn: 'arch.layered', prose: [/\blayered architecture\b/i, /\b(domain|presentation) layers?\b/i] },
  { id: 'modular-monolith', label: 'modular monolith', taughtIn: 'arch.modular-monolith', prose: [/\bmodular monolith\w*/i, /\bbounded contexts?\b/i] },
  { id: 'microservices', label: 'microservices', taughtIn: 'arch.microservices', plain: 'An app split into many small programs that each run and deploy on their own, and talk over the network.', prose: [/\bmicroservices?\b/i] },
  { id: 'api-gateway', label: 'API gateway', taughtIn: 'arch.api-gateway', prose: [/\bAPI gateways?\b/i, /\bBFFs?\b/, /\bbackends? for frontends?\b/i] },
  { id: 'cache-aside', label: 'cache-aside and stampedes', taughtIn: 'arch.caching', prose: [/\bcache-aside\b/i, /\bwrite-through\b/i, /\bstampedes?\b/i, /\bthundering herd\b/i] },
  { id: 'message-queue', label: 'message queues', taughtIn: 'arch.queues', plain: 'A program that holds messages from one part of a system until another part is ready to handle them.', prose: [/\bmessage (queues?|brokers?)\b/i, /\b(RabbitMQ|Kafka|SQS)\b/, /\bdead[- ]letter\w*/i] },
  { id: 'object-storage', label: 'object storage', taughtIn: 'arch.object-storage', plain: 'A service that stores files (objects) by name in buckets, such as Amazon S3, separate from the database.', prose: [/\bobject stor(age|es?)\b/i, /\bS3\b/, /\b(pre)?signed URLs?\b/i] },
  { id: 'scaling', label: 'scaling', taughtIn: 'arch.scaling', plain: 'Handling more work: vertical scaling buys a bigger machine, horizontal scaling adds more machines.', prose: [/\bscalab\w*/i, /\b(horizontal(ly)?|vertical(ly)?) scal\w*/i, /\bscal(e|ing) (out|up)\b/i] },
  { id: 'load-balancer', label: 'load balancer', taughtIn: 'arch.load-balancing', plain: 'A server that spreads incoming requests across several copies of an app, and skips copies that are not healthy.', prose: [/\bload[- ]balanc\w*/i, /\bround[- ]robin\b/i, /\bsticky sessions?\b/i] },
  { id: 'replication', label: 'replicas and sharding', taughtIn: ['arch.db-scaling', 'arch.high-availability'], plain: 'A replica is a live copy of a database that follows every change. Sharding splits the rows across several databases.', prose: [/\breplica\w*/i, /\breplicat\w*/i, /\bshard\w*/i] },
  { id: 'high-availability', label: 'high availability', taughtIn: 'arch.high-availability', prose: [/\bsingle points? of failure\b/i, /\bSPOFs?\b/, /\bfailover\b/i, /\bhigh availability\b/i] },
  { id: 'circuit-breaker', label: 'circuit breakers and backoff', taughtIn: ['arch.fault-tolerance', 'real.retry-logic'], plain: 'Backoff waits longer after each failed try. A circuit breaker stops calling a failing service for a while, so it can recover.', prose: [/\bcircuit breakers?\b/i, /\bbackoff\b/i, /\bbulkheads?\b/i, /\bjitter\b/i] },
  { id: 'event-driven', label: 'event-driven architecture', taughtIn: 'arch.event-driven', prose: [/\bevent-driven\b/i, /\bpub\/?sub\b/i, /\bpublish[- ]subscribe\b/i, /\bevent sourcing\b/i] },
  { id: 'distributed', label: 'distributed systems', taughtIn: 'arch.distributed', prose: [/\bdistributed systems?\b/i, /\bnetwork partitions?\b/i, /\bclock (skew|drift)\b/i, /\bsplit[- ]brain\b/i] },
  { id: 'consistency', label: 'strong and eventual consistency', taughtIn: 'arch.consistency', plain: 'Strong consistency: every reader sees the latest write at once. Eventual consistency: readers may see old data for a short while, but all copies catch up.', prose: [/\beventual(ly)? consisten\w*/i, /\bstrong(ly)? consisten\w*/i, /\bcausal(ly)? consisten\w*/i, /\bCAP theorem\b/i, /\bread-your-(own-)?writes\b/i] },
  { id: 'saga', label: 'sagas and the outbox', taughtIn: ['arch.consistency', 'real.partial-transactions'], prose: [/\bsagas?\b/i, /\boutbox\b/i, /\btwo-phase commit\b/i, /\b2PC\b/] },

  /* ---------------- 12. Real-world engineering ---------------- */
  { id: 'idempotency-key', label: 'idempotency key', taughtIn: 'real.duplicate-submissions', plain: 'A unique id the client sends with a request, so the server can spot a repeat and not do the work twice.', prose: [/\bidempotency keys?\b/i] },
  { id: 'checksum', label: 'checksum', taughtIn: 'real.corrupted-files', plain: 'A short fingerprint calculated from a file\'s bytes. If even one byte changes, the fingerprint changes.', prose: [/\bchecksums?\b/i, /\bSHA-?256\b/i, /\bMD5\b/] },
  { id: 'flame-graph', label: 'profiling and flame graphs', taughtIn: 'real.bottlenecks', prose: [/\bflame (graphs?|charts?)\b/i] },

  /* ---------------- Extra concepts, one file per lesson group (src/content/lexicon/) ---------------- */
  ...devtoolsLookConcepts,
  ...devtoolsErrorsConcepts,
  ...devtoolsPauseConcepts,
  ...devtoolsNetworkConcepts,
  ...devtoolsExpertConcepts,
  ...toolsStartConcepts,
  ...toolsWorkConcepts,
  ...uiLookConcepts,
  ...uiPlanConcepts,
  ...reactBasicsConcepts,
  ...reactHooksConcepts,
  ...reactAppsConcepts,
  ...reactScaleConcepts,
  ...beCoreConcepts,
  ...beRobustConcepts,
  ...beOpsConcepts,
  ...javaConcepts,
  ...springConcepts,
  ...dbSqlConcepts,
  ...dbQueryConcepts,
  ...dbConcurrencyConcepts,
  ...secIdentityConcepts,
  ...secAttacksConcepts,
  ...secAccessConcepts,
  ...qaTestsConcepts,
  ...qaDiagnosisConcepts,
  ...opsGitConcepts,
  ...opsHostingConcepts,
  ...opsDeployConcepts,
  ...archStructureConcepts,
  ...archScaleConcepts,
  ...archDistributedConcepts,
  ...realRequestsConcepts,
  ...realDataConcepts,
  ...realOpsConcepts,
];

export const conceptById = new Map(concepts.map((c) => [c.id, c]));
