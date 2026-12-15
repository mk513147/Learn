import type { Lesson, TopicId } from '../types';

/**
 * JavaScript & TypeScript Deep Dive, part 3: objects in depth.
 * Prototypes, `this`, modules, copying and immutability.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). Each
 * lesson only uses ideas from its own topic and its prerequisites; `npm test`
 * checks this, and runs every trace, lab and "what does this print?" question.
 * Error messages are the exact ones V8 (Chrome, Edge, WebView2 and Node.js)
 * produces in strict mode, which is how the code lab runs code.
 */

/* ================================================================== */
/* js.prototypes                                                        */
/* ================================================================== */

const prototypes: Lesson = {
  estimatedMinutes: 40,
  objectives: [
    { id: 'o1', text: 'Explain how JavaScript finds a property that an object does not have itself.' },
    { id: 'o2', text: 'Link one object to another with `Object.create`, and predict what reads and writes do.' },
    { id: 'o3', text: 'Write a `class` with a constructor and methods, and make objects from it with `new`.' },
    { id: 'o4', text: 'Explain what `class` and `new` really do behind the scenes.' },
  ],
  newTerms: [
    { term: 'prototype', plain: 'A hidden link from one object to another object. When a property is missing, JavaScript looks in the prototype.' },
    { term: 'prototype chain', plain: 'The path of links JavaScript follows: the object, then its prototype, then that object\'s prototype, and so on.' },
    { term: 'own property', plain: 'A property stored on the object itself, not one it borrows through its prototype.' },
    { term: 'method', plain: 'A function stored as a property of an object, such as `rex.bark()`.' },
    { term: 'class', plain: 'A template for making many objects of the same kind, each with the same methods.' },
    { term: 'this', plain: 'Inside a method, `this` means the object the method was called on: the one before the dot. A later lesson covers it in depth.', concept: 'this' },
    { term: 'constructor', plain: 'The special method in a class that sets up each new object. It runs once, when you write `new`.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Your notes, then the shared handbook',
      intro: 'A new employee gets a question. First they check their own notebook. If the answer is not there, they check the team handbook. If it is not there either, they check the company rulebook.',
      pairs: [
        { icon: '📒', everyday: 'Your own notebook', idea: 'The object\'s [[own property|own properties]]' },
        { icon: '📘', everyday: 'The team handbook everyone shares', idea: 'The object\'s [[prototype]]' },
        { icon: '🏛', everyday: 'The company rulebook at the end', idea: '`Object.prototype`, the last link in the [[prototype chain]]' },
        { icon: '🤷', everyday: 'Not written anywhere', idea: 'The property does not exist: you get `undefined`' },
        { icon: '✍', everyday: 'Writing a new note in your own notebook', idea: 'Setting a property always writes on the object itself' },
      ],
      limits: 'An employee might scribble in the shared handbook. In JavaScript, writing `obj.x = 1` never changes the prototype. It always adds or changes an own property.',
    },
    {
      kind: 'text',
      heading: 'Every object has a hidden link',
      body: 'Each object has a hidden link to another object, called its [[prototype]].\n\nWhen you read `obj.color`, JavaScript first looks on `obj` itself. If `color` is not there, it follows the link and looks on the prototype. Then on that object\'s prototype, and so on.\n\nThis path is the [[prototype chain]]. The search stops at the first match. If the chain ends with no match, you get `undefined`.',
    },
    {
      kind: 'code',
      heading: 'Linking objects with Object.create',
      language: 'js',
      code: 'const animal = { eats: true };\nconst rabbit = Object.create(animal);  // rabbit\'s prototype is animal\nrabbit.jumps = true;                   // an own property of rabbit\n\nconsole.log(rabbit.jumps);  // true: found on rabbit\nconsole.log(rabbit.eats);   // true: found on animal',
      caption: '`Object.create(animal)` makes a new, empty object whose prototype is `animal`.',
    },
    {
      kind: 'trace',
      heading: 'Following the chain',
      intro: 'Watch where each property is found. Line 7 writes a property: it lands on `rabbit`, and `animal` stays the same.',
      code: 'const animal = { eats: true };\nconst rabbit = Object.create(animal);\nrabbit.jumps = true;\nconsole.log(rabbit.jumps);\nconsole.log(rabbit.eats);\nconsole.log(rabbit.flies);\nrabbit.eats = false;\nconsole.log(rabbit.eats, animal.eats);\nconsole.log(Object.getPrototypeOf(rabbit) === animal);',
      steps: [
        { line: 1, say: 'Make an object `animal` with one property.', vars: { animal: '{ eats: true }' } },
        { line: 2, say: '`Object.create(animal)` makes an empty object linked to `animal`.', vars: { animal: '{ eats: true }', rabbit: '{} → animal' } },
        { line: 3, say: 'Add an own property to `rabbit`.', vars: { animal: '{ eats: true }', rabbit: '{ jumps: true } → animal' } },
        { line: 4, say: '`jumps` is on `rabbit` itself. Found at once.', vars: { animal: '{ eats: true }', rabbit: '{ jumps: true } → animal' }, out: 'true' },
        { line: 5, say: '`eats` is not on `rabbit`. JavaScript follows the link and finds it on `animal`.', vars: { animal: '{ eats: true }', rabbit: '{ jumps: true } → animal' }, out: 'true' },
        { line: 6, say: '`flies` is not on `rabbit`, nor `animal`, nor the last link. So the answer is `undefined`.', vars: { animal: '{ eats: true }', rabbit: '{ jumps: true } → animal' }, out: 'undefined' },
        { line: 7, say: 'Writing always goes on the object itself. `rabbit` gets its own `eats`. `animal` is not touched.', vars: { animal: '{ eats: true }', rabbit: '{ jumps: true, eats: false } → animal' } },
        { line: 8, say: 'Now `rabbit.eats` is found on `rabbit` first, so the search stops there.', vars: { animal: '{ eats: true }', rabbit: '{ jumps: true, eats: false } → animal' }, out: 'false true' },
        { line: 9, say: '`Object.getPrototypeOf` shows the hidden link. It really is `animal`.', vars: { animal: '{ eats: true }', rabbit: '{ jumps: true, eats: false } → animal' }, out: 'true' },
      ],
    },
    {
      kind: 'text',
      heading: 'Why have prototypes? Sharing methods',
      body: 'Imagine 1,000 dog objects. Each one needs a `bark` [[method]]. Copying the same function into every dog wastes memory.\n\nInstead, put `bark` on one shared prototype. Every dog finds it through the chain. There is only one copy of the function, and all dogs use it.',
    },
    {
      kind: 'code',
      heading: 'A class: a template for objects',
      language: 'js',
      code: 'class Dog {\n  constructor(name) {\n    this.name = name;          // each dog gets its own name\n  }\n  bark() {\n    return this.name + " says woof";\n  }\n}\n\nconst rex = new Dog("Rex");\nconsole.log(rex.bark());   // Rex says woof\nconsole.log(rex);          // Dog { name: "Rex" }',
      caption: 'Inside the class, [[this]] means the object being made or used. `bark` is stored once, on `Dog.prototype`.',
    },
    {
      kind: 'steps',
      heading: 'What `new Dog("Rex")` really does',
      steps: [
        { title: '1. Make an empty object', detail: 'A brand new object `{}` is created.' },
        { title: '2. Link it', detail: 'Its prototype is set to `Dog.prototype`, the shared object that holds `bark`.' },
        { title: '3. Run the constructor', detail: 'The [[constructor]] runs with `this` set to the new object. So `this.name = name` gives it an own `name`.' },
        { title: '4. Give it back', detail: 'The finished object is the result of `new Dog("Rex")`.' },
      ],
    },
    {
      kind: 'trace',
      heading: 'Own properties and shared methods',
      intro: 'Two dogs, one shared `bark`. `Object.hasOwn(obj, "key")` tells you if a property is the object\'s own.',
      code: 'class Dog {\n  constructor(name) {\n    this.name = name;\n  }\n  bark() {\n    return this.name + " says woof";\n  }\n}\nconst rex = new Dog("Rex");\nconst fido = new Dog("Fido");\nconsole.log(rex.bark(), "/", fido.bark());\nconsole.log(Object.hasOwn(rex, "name"), Object.hasOwn(rex, "bark"));\nconsole.log(rex.bark === fido.bark);',
      steps: [
        { line: 1, say: 'JavaScript learns the class. `bark` is placed on `Dog.prototype`.', vars: {} },
        { line: 9, say: '`new Dog("Rex")` makes an object linked to `Dog.prototype`.', vars: {} },
        { line: 3, say: 'The constructor runs. `this` is the new object, so it gets its own `name`.', vars: { rex: 'Dog { name: "Rex" }' } },
        { line: 10, say: 'The same happens for a second dog.', vars: { rex: 'Dog { name: "Rex" }', fido: 'Dog { name: "Fido" }' } },
        { line: 11, say: 'Neither dog has its own `bark`. Both find it on `Dog.prototype`. Inside, `this` is whichever dog is before the dot.', vars: { rex: 'Dog { name: "Rex" }', fido: 'Dog { name: "Fido" }' }, out: 'Rex says woof / Fido says woof' },
        { line: 12, say: '`name` is on `rex` itself. `bark` is borrowed, so it is not an own property.', vars: { rex: 'Dog { name: "Rex" }', fido: 'Dog { name: "Fido" }' }, out: 'true false' },
        { line: 13, say: 'Both dogs reach the very same function. There is one copy, shared.', vars: { rex: 'Dog { name: "Rex" }', fido: 'Dog { name: "Fido" }' }, out: 'true' },
      ],
    },
    {
      kind: 'text',
      heading: 'Longer chains with extends',
      body: '`class Puppy extends Dog { }` makes a longer chain. A puppy looks on itself, then on `Puppy.prototype`, then on `Dog.prototype`.\n\nAt the very end of every chain is `Object.prototype`. That is why every object has methods like `toString`, even though you never wrote them.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Always use new with a class',
      body: 'Calling `Dog("Rex")` without `new` does not make a dog. JavaScript stops with "TypeError: Class constructor Dog cannot be invoked without \'new\'".\n\nIf you see that message, add `new` in front.',
    },
    {
      kind: 'summary',
      points: [
        'Every object has a hidden link to another object: its prototype.',
        'Reading a missing property follows the prototype chain until it finds a match, or gives `undefined`.',
        'Writing a property always changes the object itself, never its prototype.',
        'A class is a template. `new` makes an object, links it to the class\'s prototype and runs the constructor.',
        'Methods live once on the prototype and are shared by every object made from the class.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Forgetting `new`: `const rex = Dog("Rex");`.', why: 'A class can only be used with `new`. Without it, JavaScript stops with a TypeError.', fix: 'Write `new Dog("Rex")`.' },
    { mistake: 'Expecting `child.x = 1` to change the shared prototype.', why: 'Writing always adds an own property to `child`. The prototype, and every other object, stays the same.', fix: 'To change what everyone shares, change the prototype object itself. Do this rarely and on purpose.' },
    { mistake: 'Writing `this.bark = function () { ... }` inside the constructor.', why: 'Every object then gets its own copy of the function. With many objects, that wastes memory.', fix: 'Write the method in the class body. It is then stored once, on the prototype.' },
    { mistake: 'Adding your own methods to built-in prototypes such as `Object.prototype`.', why: 'Every object in the program suddenly has the new property. It can clash with other code, now or later.', fix: 'Write a normal function, or your own class, instead.' },
  ],
  realWorld: [
    'Text methods such as `"hi".toUpperCase()` are not stored on each piece of text. They live once on `String.prototype`.',
    'Games use classes like `Player` and `Enemy`. Thousands of objects share one copy of each method.',
    'When a property comes back `undefined` by surprise, checking the prototype chain often explains why.',
  ],
  activities: [
    {
      kind: 'quiz',
      id: 'proto-check',
      title: 'Follow the Chain',
      brief: 'Predict where JavaScript finds each property.',
      difficulty: 3,
      xp: 90,
      passThreshold: 0.8,
      hints: ['Look on the object first. Only if the property is missing, follow the link.', 'Writing a property always writes on the object before the dot.'],
      questions: [
        {
          id: 'q1', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? Write the three values with spaces between them.',
          code: 'const base = { color: "red", size: 1 };\nconst item = Object.create(base);\nitem.size = 5;\nconsole.log(item.color, item.size, base.size);',
          accept: ['red 5 1'],
          explanation: '`color` is found on `base`. `item.size = 5` adds an own property to `item`, so `base.size` is still 1.',
        },
        {
          id: 'q2', type: 'choice', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'const a = { greet: function () { return "hi"; } };\nconst b = Object.create(a);\nconst c = Object.create(b);\nconsole.log(c.greet());',
          options: [
            { id: 'a', text: 'hi' },
            { id: 'b', text: 'undefined', feedback: 'The search does not stop at `b`. It carries on along the chain to `a`.' },
            { id: 'c', text: 'It stops with a TypeError.', feedback: '`greet` is found on `a`, two links away, so it can be called.' },
          ],
          correct: ['a'],
          explanation: '`c` → `b` → `a`. The chain is followed until `greet` is found on `a`.',
        },
        {
          id: 'q3', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'class Cat {\n  constructor(name) {\n    this.name = name;\n  }\n  speak() {\n    return this.name + " says meow";\n  }\n}\nconst tom = new Cat("Tom");\nconsole.log(tom.speak());',
          accept: ['Tom says meow'],
          explanation: '`new Cat("Tom")` runs the constructor, which sets `name`. `speak` is found on `Cat.prototype`, and `this` is `tom`.',
        },
        {
          id: 'q4', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? Write both values with a space between them.',
          code: 'class Cat {\n  constructor(name) {\n    this.name = name;\n  }\n  speak() {\n    return "meow";\n  }\n}\nconst tom = new Cat("Tom");\nconsole.log(Object.hasOwn(tom, "name"), Object.hasOwn(tom, "speak"));',
          accept: ['true false'],
          explanation: '`name` was set on `tom` by the constructor. `speak` lives on `Cat.prototype`, so it is not an own property.',
        },
        {
          id: 'q5', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? Write both values with a space between them.',
          code: 'const proto = { sound: "beep" };\nconst r1 = Object.create(proto);\nconst r2 = Object.create(proto);\nproto.sound = "boop";\nconsole.log(r1.sound, r2.sound);',
          accept: ['boop boop'],
          explanation: 'Neither robot has its own `sound`. Both look it up on `proto` at the moment you read it, so both see the change.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'Your code says `const tom = Cat("Tom");` and stops with "TypeError: Class constructor Cat cannot be invoked without \'new\'". What is the fix?',
          options: [
            { id: 'a', text: 'Write `new Cat("Tom")`.' },
            { id: 'b', text: 'Rename the class to start with a small letter.', feedback: 'The name is fine. A class must always be used with `new`.' },
            { id: 'c', text: 'Remove the constructor.', feedback: 'Even without a constructor, a class needs `new`.' },
          ],
          correct: ['a'],
          explanation: '`new` creates the object, links it and runs the constructor. A class cannot be called without it.',
        },
      ],
    },
    {
      kind: 'code',
      id: 'bank-account-class',
      title: 'A Bank Account Class',
      brief: 'Write a `BankAccount` class. Each account keeps its own owner and balance, and all accounts share the same methods.',
      difficulty: 3,
      xp: 140,
      hints: [
        'In the constructor: `this.owner = owner;` and `this.balance = 0;`.',
        'In `deposit`: add the amount to `this.balance`, then `return this.balance;`.',
        'In `withdraw`: if `amount > this.balance`, return `false`. Otherwise take it away and return `true`.',
      ],
      starterCode: 'class BankAccount {\n  // 1. The constructor stores the owner\'s name and a balance of 0.\n  constructor(owner) {\n    // your code here\n  }\n\n  // 2. deposit(amount): add amount to the balance and give back the new balance.\n  deposit(amount) {\n    // your code here\n  }\n\n  // 3. withdraw(amount): if there is not enough money, give back false and change nothing.\n  //    Otherwise take the amount away and give back true.\n  withdraw(amount) {\n    // your code here\n  }\n}\n\nconst account = new BankAccount("Ada");\nconsole.log(account.deposit(50));   // 50\nconsole.log(account.withdraw(80));  // false\n',
      tests: [
        { id: 't1', description: 'A new account keeps its owner\'s name', assert: 'new BankAccount("Ada").owner === "Ada"' },
        { id: 't2', description: 'A new account starts with a balance of 0', assert: 'new BankAccount("Ada").balance === 0' },
        { id: 't3', description: 'deposit adds money and gives back the new balance', assert: '(() => { const a = new BankAccount("Ada"); a.deposit(20); return a.deposit(30) === 50 && a.balance === 50; })()' },
        { id: 't4', description: 'withdraw takes money away and gives back true', assert: '(() => { const a = new BankAccount("Ada"); a.deposit(50); return a.withdraw(20) === true && a.balance === 30; })()' },
        { id: 't5', description: 'withdraw gives back false, and changes nothing, when there is not enough money', assert: '(() => { const a = new BankAccount("Ada"); a.deposit(10); return a.withdraw(80) === false && a.balance === 10; })()' },
        { id: 't6', description: 'Two accounts keep separate balances', assert: '(() => { const a = new BankAccount("Ada"); const b = new BankAccount("Bob"); a.deposit(5); return a.balance === 5 && b.balance === 0; })()' },
        { id: 't7', description: 'The methods are shared on the prototype, not copied into each account', assert: 'Object.hasOwn(new BankAccount("Ada"), "deposit") === false && typeof BankAccount.prototype.withdraw === "function"' },
      ],
      solution: 'class BankAccount {\n  constructor(owner) {\n    this.owner = owner;\n    this.balance = 0;\n  }\n\n  deposit(amount) {\n    this.balance = this.balance + amount;\n    return this.balance;\n  }\n\n  withdraw(amount) {\n    if (amount > this.balance) {\n      return false;\n    }\n    this.balance = this.balance - amount;\n    return true;\n  }\n}\n\nconst account = new BankAccount("Ada");\nconsole.log(account.deposit(50));\nconsole.log(account.withdraw(80));',
      solutionAfterAttempts: 3,
    },
  ],
  masteryRequires: ['proto-check', 'bank-account-class'],
};

/* ================================================================== */
/* js.this                                                              */
/* ================================================================== */

const thisKeyword: Lesson = {
  estimatedMinutes: 40,
  objectives: [
    { id: 'o1', text: 'Work out what `this` is from how a function is called, not where it is written.' },
    { id: 'o2', text: 'Recognise "lost `this`" and the TypeError it causes.' },
    { id: 'o3', text: 'Fix lost `this` with `bind` or with an arrow function.' },
    { id: 'o4', text: 'Explain why an arrow function borrows `this` from the code around it.' },
  ],
  newTerms: [
    { term: 'call site', plain: 'The place where a function is called, such as `user.greet()`. It decides what `this` is.' },
    { term: 'lost this', plain: 'When a method is called without its object before the dot, so `this` is `undefined`.' },
    { term: 'bind', plain: '`fn.bind(obj)` makes a new function whose `this` is always `obj`, however it is called.' },
    { term: 'call', plain: '`fn.call(obj)` calls the function once, with `this` set to `obj`.' },
    { term: 'strict mode', plain: 'The careful rule set modern JavaScript uses. In it, a plain call gives `this` the value `undefined`.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'The word "I"',
      intro: 'The word "I" has no fixed meaning. It means whoever is speaking right now. `this` works the same way: it means whichever object the method was called on.',
      pairs: [
        { icon: '🗣', everyday: '"I" means whoever says it', idea: '[[this]] means the object before the dot at the call' },
        { icon: '🎭', everyday: 'Two actors read the same script line', idea: 'One function, called on two objects, gets two different `this` values' },
        { icon: '📞', everyday: 'A voicemail saying "I called" with no name', idea: 'A call with nothing before the dot: `this` is `undefined`' },
        { icon: '📌', everyday: 'Writing your name at the top of the script', idea: '[[bind]] fixes `this` to one object for good' },
        { icon: '🔁', everyday: 'Repeating "I" exactly as the person beside you meant it', idea: 'An arrow function borrows `this` from the code around it' },
      ],
      limits: 'People guess who "I" is from the voice. JavaScript never guesses. It only looks at how the function was called.',
    },
    {
      kind: 'text',
      heading: 'The one rule to remember',
      body: 'To find `this`, look at the [[call site]]: the place where the function is called. Then look to the **left of the dot**.\n\n- `ada.introduce()` → `this` is `ada`.\n- `bob.introduce()` → `this` is `bob`.\n\nWhere the function was written does not matter. Only the call does.',
    },
    {
      kind: 'code',
      heading: 'One function, two objects',
      language: 'js',
      code: 'function introduce() {\n  return "I am " + this.name;\n}\nconst ada = { name: "Ada", introduce: introduce };\nconst bob = { name: "Bob", introduce: introduce };\nconsole.log(ada.introduce());   // I am Ada\nconsole.log(bob.introduce());   // I am Bob',
      caption: 'Both objects hold the very same function. Each call sees a different `this`.',
    },
    {
      kind: 'text',
      heading: 'Where does this come from?',
      body: 'Each call gets its own [[execution context]]. It holds the call\'s own names and its link to the outer scope.\n\nIt holds one more thing: the value of `this`. JavaScript fills it in at the moment of the call, from how the call was written.',
    },
    {
      kind: 'steps',
      heading: 'The rules, in order',
      steps: [
        { title: 'obj.method()', detail: '`this` is `obj`: the object before the dot.' },
        { title: 'Plain call: fn()', detail: 'Nothing is before the dot, so `this` is `undefined` in [[strict mode]]. Reading `this.name` then stops with a TypeError.' },
        { title: 'new Thing()', detail: '`this` is the brand new object being built.' },
        { title: 'fn.call(obj) and fn.bind(obj)', detail: '[[call]] runs the function once with `this` set to `obj`. `bind` makes a new function that always uses `obj`.' },
        { title: 'Arrow functions', detail: 'An arrow function has no `this` of its own. It uses the `this` of the code around it.' },
      ],
    },
    {
      kind: 'trace',
      heading: 'Losing this, and fixing it',
      intro: 'Line 7 copies the method into a plain variable. The function is the same, but the call on line 10 has nothing before the dot.',
      code: 'const user = {\n  name: "Ada",\n  greet: function () {\n    return "Hi, " + this.name;\n  }\n};\nconst greet = user.greet;\nconst fixed = user.greet.bind(user);\nconsole.log(user.greet());\nconsole.log(fixed());\nconsole.log(greet());',
      steps: [
        { line: 1, say: 'Make an object with a `name` and a `greet` method.', vars: { user: '{ name: "Ada", greet: (a function) }' } },
        { line: 7, say: 'Copy the method into a variable. Only the function is copied, not the link to `user`.', vars: { user: '{ name: "Ada", greet: (a function) }', greet: '(the greet function)' } },
        { line: 8, say: '`bind(user)` makes a new function whose `this` is always `user`.', vars: { user: '{ name: "Ada", greet: (a function) }', greet: '(the greet function)', fixed: '(greet, bound to user)' } },
        { line: 9, say: '`user` is before the dot, so `this` is `user`.', vars: { user: '{ name: "Ada", greet: (a function) }', greet: '(the greet function)', fixed: '(greet, bound to user)' }, out: 'Hi, Ada' },
        { line: 10, say: 'Nothing is before the dot, but `fixed` was bound. `this` is still `user`.', vars: { user: '{ name: "Ada", greet: (a function) }', greet: '(the greet function)', fixed: '(greet, bound to user)' }, out: 'Hi, Ada' },
        { line: 11, say: 'A plain call. `this` is `undefined`, so reading `this.name` on line 4 stops the program.', vars: { user: '{ name: "Ada", greet: (a function) }', greet: '(the greet function)', fixed: '(greet, bound to user)' }, out: 'TypeError: Cannot read properties of undefined (reading \'name\') (line 4)' },
      ],
    },
    {
      kind: 'text',
      heading: 'Arrow functions borrow this',
      body: 'An arrow function never gets its own `this`. It uses the `this` of the code around it, like any other outer name.\n\nThat makes arrows useful **inside** a method. A small helper written with `=>` sees the method\'s `this`.',
    },
    {
      kind: 'code',
      heading: 'An arrow inside a method',
      language: 'js',
      code: 'const kettle = {\n  label: "Tea",\n  start: function () {\n    const say = () => this.label + " is ready";  // borrows start\'s this\n    return say();\n  }\n};\nconsole.log(kettle.start());   // Tea is ready',
      caption: 'If `say` were a normal `function`, the plain call `say()` would give it `this` = `undefined`.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Do not use an arrow function as a method',
      body: '`{ name: "Shop", hello: () => this.name }` does not work. The arrow borrows `this` from outside the object, not the object itself.\n\nFor methods, use `function () { }` or the short method form `hello() { }`.',
    },
    {
      kind: 'summary',
      points: [
        '`this` is decided by the call, not by where the function is written.',
        'In `obj.method()`, `this` is the object before the dot.',
        'A plain call `fn()` gives `this` the value `undefined`. Reading a property from it stops with a TypeError.',
        '`fn.bind(obj)` makes a function whose `this` is always `obj`.',
        'Arrow functions have no `this` of their own. They use the `this` of the code around them.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Storing a method in a variable and calling it: `const f = user.greet; f();`.', why: 'Only the function is copied. The call has nothing before the dot, so `this` is `undefined`.', fix: 'Call it on the object, or store `user.greet.bind(user)` instead.' },
    { mistake: 'Writing a method as an arrow function.', why: 'An arrow function takes `this` from the code around the object, not from the object.', fix: 'Use `function () { }` or the short form `name() { }` for methods.' },
    { mistake: 'Writing a normal `function` helper inside a method and using `this` in it.', why: 'The helper is called plainly, so its own `this` is `undefined`.', fix: 'Write the helper as an arrow function, so it borrows the method\'s `this`.' },
    { mistake: 'Thinking `this` is the object the function was written in.', why: '`this` is chosen at each call. The same function can see many different objects.', fix: 'Always look at the call site and what is left of the dot.' },
  ],
  realWorld: [
    'Apps often hand a method to other code to call later. Without `bind`, `this` is lost and the app stops with a TypeError.',
    'Many games keep one shared function for "take damage" and call it on each player object, so `this` is a different player each time.',
    'When you see "Cannot read properties of undefined" inside a method, a lost `this` is one of the first things to check.',
  ],
  activities: [
    {
      kind: 'quiz',
      id: 'this-check',
      title: 'Who Is This?',
      brief: 'Look at each call site and work out what `this` is.',
      difficulty: 3,
      xp: 90,
      passThreshold: 0.8,
      hints: ['Find the call, then look left of the dot.', 'Arrow functions do not have their own `this`.'],
      questions: [
        {
          id: 'q1', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'function whoAmI() {\n  return this.name;\n}\nconst cat = { name: "Tom", whoAmI: whoAmI };\nconst dog = { name: "Rex", whoAmI: whoAmI };\nconsole.log(dog.whoAmI());',
          accept: ['Rex'],
          explanation: '`dog` is before the dot, so `this` is `dog`.',
        },
        {
          id: 'q2', type: 'choice', style: 'predict-output',
          prompt: 'What happens on the last line?',
          code: 'const cat = {\n  name: "Tom",\n  whoAmI: function () {\n    return this.name;\n  }\n};\nconst f = cat.whoAmI;\nconsole.log(f());',
          options: [
            { id: 'a', text: 'It prints Tom.', feedback: '`f` holds only the function. The call `f()` has no object before the dot.' },
            { id: 'b', text: 'It stops with a TypeError: `this` is undefined.' },
            { id: 'c', text: 'It prints undefined.', feedback: '`this` itself is undefined. Reading `.name` from undefined stops the program.' },
          ],
          correct: ['b'],
          explanation: 'This is lost `this`. A plain call gives `this` the value `undefined`, and `undefined.name` is a TypeError.',
        },
        {
          id: 'q3', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'function whoAmI() {\n  return this.name;\n}\nconst cat = { name: "Tom" };\nconst g = whoAmI.bind(cat);\nconsole.log(g());',
          accept: ['Tom'],
          explanation: '`bind(cat)` makes a function whose `this` is always `cat`, even in a plain call.',
        },
        {
          id: 'q4', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'const outer = {\n  name: "outer",\n  inner: {\n    name: "inner",\n    who: function () { return this.name; }\n  }\n};\nconsole.log(outer.inner.who());',
          accept: ['inner'],
          explanation: 'Only the object directly before the last dot counts. That is `outer.inner`.',
        },
        {
          id: 'q5', type: 'choice', style: 'code-reading',
          prompt: 'Which version prints "Tea is ready"?',
          code: '// A\nconst k1 = {\n  label: "Tea",\n  start: function () {\n    const say = function () { return this.label + " is ready"; };\n    return say();\n  }\n};\n// B\nconst k2 = {\n  label: "Tea",\n  start: function () {\n    const say = () => this.label + " is ready";\n    return say();\n  }\n};',
          options: [
            { id: 'a', text: 'A: `k1.start()`', feedback: '`say()` is a plain call of a normal function, so its `this` is `undefined`.' },
            { id: 'b', text: 'B: `k2.start()`' },
            { id: 'c', text: 'Both', feedback: 'Only the arrow function borrows `this` from `start`.' },
          ],
          correct: ['b'],
          explanation: 'The arrow function uses the `this` of `start`, which is the kettle object.',
        },
        {
          id: 'q6', type: 'choice', style: 'predict-output',
          prompt: 'What happens?',
          code: 'const shop = {\n  name: "Corner Shop",\n  welcome: () => "Welcome to " + this.name\n};\nconsole.log(shop.welcome());',
          options: [
            { id: 'a', text: 'It prints Welcome to Corner Shop.', feedback: 'An arrow function ignores the object before the dot. It uses the `this` from outside the object.' },
            { id: 'b', text: 'It stops with a TypeError, because `this` is not `shop`.' },
          ],
          correct: ['b'],
          explanation: 'Arrow functions should not be methods. Here the outer `this` is `undefined`, so reading `.name` fails.',
        },
        {
          id: 'q7', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'function describe() {\n  return this.name + " has " + this.legs + " legs";\n}\nconst spider = { name: "Spider", legs: 8 };\nconsole.log(describe.call(spider));',
          accept: ['Spider has 8 legs'],
          explanation: '`call(spider)` runs the function once, with `this` set to `spider`.',
        },
      ],
    },
    {
      kind: 'debug',
      id: 'lost-this-debug',
      title: 'The Scoreboard That Crashed',
      brief: 'The scoreboard stops the first time a goal is scored. Find out why, and fix it.',
      difficulty: 3,
      xp: 150,
      hints: [
        'Look at how `onGoal` is called. What is before the dot?',
        'The method needs `this` to be `scoreboard`. `bind` can lock that in.',
        'Change line 11 to `const onGoal = scoreboard.addPoint.bind(scoreboard);`.',
      ],
      ticket: {
        title: 'Scoreboard stops on the first goal',
        reporter: 'Match-day volunteer',
        severity: 'high',
        body: 'The game keeps one plain function, `onGoal`, to call whenever a goal is scored. On the very first goal the program stops. Calling `scoreboard.addPoint()` by hand works fine.',
      },
      evidence: [
        { label: 'Error shown', content: 'TypeError: Cannot read properties of undefined (reading \'points\') (line 5)' },
        { label: 'Works by hand', content: 'scoreboard.addPoint()  →  "Rockets: 1"' },
      ],
      buggyCode: 'const scoreboard = {\n  team: "Rockets",\n  points: 0,\n  addPoint: function () {\n    this.points = this.points + 1;\n    return this.team + ": " + this.points;\n  }\n};\n\n// The game keeps a plain function to call on each goal.\nconst onGoal = scoreboard.addPoint;\n\nconsole.log(onGoal());   // should print Rockets: 1\nconsole.log(onGoal());   // should print Rockets: 2\n',
      tests: [
        { id: 't1', description: 'After two goals, the scoreboard has 2 points', assert: 'scoreboard.points === 2' },
        { id: 't2', description: 'Calling onGoal again gives "Rockets: 3"', assert: 'onGoal() === "Rockets: 3"' },
        { id: 't3', description: 'onGoal is still called plainly, with nothing before the dot', assert: 'typeof onGoal === "function"' },
      ],
      rootCause: '`const onGoal = scoreboard.addPoint` copies only the function. When it is called as `onGoal()`, nothing is before the dot, so `this` is `undefined`. Reading `this.points` then stops the program. `bind(scoreboard)` makes a function whose `this` is always the scoreboard.',
      solution: 'const scoreboard = {\n  team: "Rockets",\n  points: 0,\n  addPoint: function () {\n    this.points = this.points + 1;\n    return this.team + ": " + this.points;\n  }\n};\n\n// The game keeps a plain function to call on each goal.\nconst onGoal = scoreboard.addPoint.bind(scoreboard);\n\nconsole.log(onGoal());\nconsole.log(onGoal());',
      solutionAfterAttempts: 3,
    },
  ],
  masteryRequires: ['this-check', 'lost-this-debug'],
};

/* ================================================================== */
/* js.modules                                                           */
/* ================================================================== */

const modules: Lesson = {
  estimatedMinutes: 35,
  objectives: [
    { id: 'o1', text: 'Explain why each file being its own module stops names from clashing.' },
    { id: 'o2', text: 'Share code between files with `export` and `import`, both named and default.' },
    { id: 'o3', text: 'Predict which names another file can use, and what happens when a name is not exported.' },
    { id: 'o4', text: 'Describe how JavaScript follows imports to build a dependency graph and runs each module once.' },
  ],
  newTerms: [
    { term: 'module', plain: 'A file of JavaScript with its own private scope. It chooses which names to share.' },
    { term: 'export', plain: 'Marks a name in a module as shared, so other files may import it.' },
    { term: 'import', plain: 'Brings a shared name from another module into this file.' },
    { term: 'default export', plain: 'The one main thing a module shares, written `export default`. You import it without curly brackets.' },
    { term: 'dependency graph', plain: 'The map of which module imports which. JavaScript builds it before running any of them.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A street of small shops',
      intro: 'Each shop has a stockroom out of sight and a counter where customers can buy things. A shop can buy supplies from other shops on the street.',
      pairs: [
        { icon: '🏪', everyday: 'One shop', idea: 'One [[module]]: one file' },
        { icon: '📦', everyday: 'The stockroom at the back', idea: 'Names that are not exported: private to the file' },
        { icon: '🪟', everyday: 'Items on the counter', idea: '[[export]]: names other files may use' },
        { icon: '🛒', everyday: 'Buying an item from another shop', idea: '[[import]]: `import { item } from "./shop.js"`' },
        { icon: '🗺', everyday: 'A map of which shop supplies which', idea: 'The [[dependency graph]]' },
      ],
      limits: 'A real shop can sell out. A module hands the very same function to every file that imports it, and runs its own code only once.',
    },
    {
      kind: 'text',
      heading: 'The problem modules solve',
      body: 'A big program is split across many files. Without modules, every file shared one big global scope.\n\nTwo files could both create a variable called `total`. One would quietly replace the other. Finding that bug was miserable.\n\nWith modules, each file has its **own** scope. Its names are private unless it chooses to share them.',
    },
    {
      kind: 'code',
      heading: 'Sharing with export',
      language: 'js',
      code: '// math.js\nconst secret = 42;             // private: not exported\nexport const PI = 3.14159;\nexport function square(n) {\n  return n * n;\n}',
      caption: '`export` in front of a declaration shares that name. `secret` stays private to math.js.',
    },
    {
      kind: 'code',
      heading: 'Using it with import',
      language: 'js',
      code: '// app.js\nimport { square, PI } from "./math.js";\nconsole.log(square(4));   // 16\nconsole.log(PI);          // 3.14159',
      caption: 'The names in curly brackets must match the exported names. `"./math.js"` is the path to the file, starting from this file.',
    },
    {
      kind: 'diagram',
      diagramId: 'module-graph',
      caption: 'Step through three modules. Watch what is shared, what stays private and in what order the files run.',
    },
    {
      kind: 'text',
      heading: 'Default exports and renaming',
      body: 'A module can have one [[default export]]: its main thing. Import it **without** curly brackets, and give it any name you like.\n\nYou can also rename a named import with `as`. This helps when two modules share a name.',
    },
    {
      kind: 'code',
      heading: 'Default and renamed imports',
      language: 'js',
      code: '// greet.js\nexport default function greet(name) {\n  return "Hello, " + name;\n}\n\n// app.js\nimport greet from "./greet.js";            // default: no curly brackets\nimport { square as sq } from "./math.js";  // renamed to sq\nconsole.log(greet("Ada"), sq(3));         // Hello, Ada 9',
    },
    {
      kind: 'steps',
      heading: 'How JavaScript loads modules',
      steps: [
        { title: '1. Read the first file', detail: 'JavaScript reads your main file and finds its `import` lines. It runs nothing yet.' },
        { title: '2. Follow every import', detail: 'It reads each imported file, and the files those import, and so on.' },
        { title: '3. Build the graph', detail: 'Now it knows the whole [[dependency graph]]. It checks that every imported name is really exported.' },
        { title: '4. Run each module once', detail: 'It runs the modules that import nothing first, then the ones that need them. A module imported by ten files still runs once.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'You can only import what was exported',
      body: '`import { secret } from "./math.js"` fails before any code runs. The message is: "SyntaxError: The requested module \'./math.js\' does not provide an export named \'secret\'".\n\nCheck the spelling, and check that the other file really exports that name.',
    },
    {
      kind: 'text',
      heading: 'Imports are read-only',
      body: 'An imported name works like a `const`. Writing `PI = 3` in app.js stops with "TypeError: Assignment to constant variable."\n\nOnly the module that owns a name can change it. That keeps each piece of data in one clear place.',
    },
    {
      kind: 'summary',
      points: [
        'Each file is a module with its own scope. Its names are private unless exported.',
        '`export` shares a name; `import { name } from "./file.js"` uses it in another file.',
        'A default export is imported without curly brackets, under any name you choose.',
        'Importing a name that was not exported fails before any code runs.',
        'JavaScript follows imports to build a dependency graph, then runs each module once.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Importing a name the other file does not export.', why: 'Names are private unless exported. JavaScript checks every import before running anything.', fix: 'Add `export` in the other file, or fix the spelling of the name.' },
    { mistake: 'Using curly brackets for a default export: `import { greet } from "./greet.js"`.', why: 'Curly brackets ask for a named export called `greet`. A default export has no such name.', fix: 'Write `import greet from "./greet.js"` for a default export.' },
    { mistake: 'Leaving out `./` or `.js`: `import { square } from "math"`.', why: 'Without `./`, JavaScript does not look for your own file next to this one.', fix: 'Write the path from this file: `"./math.js"`.' },
    { mistake: 'Trying to change an imported value: `PI = 3`.', why: 'Imported names are read-only in the importing file.', fix: 'Export a function from the owning module that changes the value, and call that.' },
  ],
  realWorld: [
    'Every large app is hundreds of modules. Each one does one job and shares only what others need.',
    'Keeping helpers private means you can change them later without breaking other files.',
    'Tools that prepare an app for release read the dependency graph. They leave out modules that nothing imports.',
  ],
  activities: [
    {
      kind: 'quiz',
      id: 'modules-check',
      title: 'Counter and Stockroom',
      brief: 'Decide what each file can see, and what each import line does.',
      difficulty: 2,
      xp: 80,
      passThreshold: 0.8,
      hints: ['Only exported names can be imported.', 'Curly brackets mean a named export. No curly brackets means the default export.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'math.js is shown below. Which names can app.js import?',
          code: '// math.js\nconst rate = 0.2;\nexport const PI = 3.14159;\nexport function square(n) {\n  return n * n;\n}\nfunction helper() {\n  return 1;\n}',
          options: [
            { id: 'a', text: '`PI` and `square`' },
            { id: 'b', text: '`PI`, `square`, `rate` and `helper`', feedback: '`rate` and `helper` have no `export`, so they are private to math.js.' },
            { id: 'c', text: 'Only `square`', feedback: '`export const PI` shares `PI` too.' },
          ],
          correct: ['a'],
          explanation: 'Only declarations marked with `export` are shared.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'app.js has `import { helper } from "./math.js";` but math.js does not export `helper`. What happens?',
          options: [
            { id: 'a', text: '`helper` is `undefined` until it is used.', feedback: 'JavaScript checks imports before running anything. It does not wait.' },
            { id: 'b', text: 'It fails before any code runs: math.js "does not provide an export named \'helper\'".' },
            { id: 'c', text: 'app.js can use it anyway, because both files are in the same folder.', feedback: 'Being in the same folder does not matter. Only exported names can be imported.' },
          ],
          correct: ['b'],
          explanation: 'The whole dependency graph is checked first, so a bad import stops everything before any line runs.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading',
          prompt: 'greet.js has `export default function greet(name) { ... }`. Which import line works?',
          options: [
            { id: 'a', text: '`import greet from "./greet.js";`' },
            { id: 'b', text: '`import { greet } from "./greet.js";`', feedback: 'Curly brackets ask for a named export. This is a default export.' },
            { id: 'c', text: '`import "greet";`', feedback: 'This gives no name to use, and the path is wrong.' },
          ],
          correct: ['a'],
          explanation: 'A default export is imported without curly brackets. You may even call it something else, such as `import hello from "./greet.js"`.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'cart.js and app.js both import format.js. How many times does the code in format.js run?',
          options: [
            { id: 'a', text: 'Once' },
            { id: 'b', text: 'Twice: once for each import', feedback: 'A module runs once. Every importer then shares the same result.' },
            { id: 'c', text: 'Every time one of its functions is called', feedback: 'Calling an exported function runs that function. The module\'s top-level code ran only once, at the start.' },
          ],
          correct: ['a'],
          explanation: 'Each module runs once. Every file that imports it gets the very same values and functions.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept',
          prompt: 'Two files each declare `const total = 0;` at the top. Both are modules. What happens?',
          options: [
            { id: 'a', text: 'Nothing goes wrong. Each `total` lives in its own module\'s scope.' },
            { id: 'b', text: 'The second file replaces the first file\'s `total`.', feedback: 'That was the old problem without modules. Each module has its own scope.' },
            { id: 'c', text: 'It is a SyntaxError for using the same name twice.', feedback: 'The names are in different scopes, so they do not clash.' },
          ],
          correct: ['a'],
          explanation: 'Module scope keeps each file\'s top-level names private, so files cannot clash by accident.',
        },
        {
          id: 'q6', type: 'choice', style: 'code-reading',
          prompt: 'Both lists.js and shop.js export a function called `total`. app.js needs both. Which line helps?',
          options: [
            { id: 'a', text: '`import { total as shopTotal } from "./shop.js";`' },
            { id: 'b', text: '`import { total } from "./shop.js";` twice', feedback: 'That still gives two things called `total` in one file.' },
            { id: 'c', text: 'Rename the function inside shop.js by importing it', feedback: 'Importing cannot change the other file. `as` renames it only in this file.' },
          ],
          correct: ['a'],
          explanation: '`as` gives an imported name a new name in this file only, so the two no longer clash.',
        },
      ],
    },
    {
      kind: 'match',
      id: 'export-import-match',
      title: 'How Would You Import It?',
      brief: 'Drop each line from a module onto the way another file would import it.',
      difficulty: 2,
      xp: 70,
      hints: ['`export default` → no curly brackets.', 'No `export` at all → nobody else can import it.'],
      targets: [
        { id: 'named', label: 'Named import', detail: '`import { name } from "./file.js"`' },
        { id: 'default', label: 'Default import', detail: '`import anyName from "./file.js"`' },
        { id: 'private', label: 'Cannot be imported', detail: 'It is private to its module.' },
      ],
      cards: [
        { id: 'c1', label: 'export function add(a, b) { return a + b; }', targetId: 'named', wrongFeedback: 'A plain `export` makes a named export. Import it with curly brackets.' },
        { id: 'c2', label: 'export default function greet() { return "hi"; }', targetId: 'default', wrongFeedback: '`export default` is the main export. Import it without curly brackets.' },
        { id: 'c3', label: 'const secret = 42;', targetId: 'private', wrongFeedback: 'There is no `export`, so this name stays private.' },
        { id: 'c4', label: 'export const RATE = 0.2;', targetId: 'named', wrongFeedback: '`export const` shares the name `RATE` as a named export.' },
        { id: 'c5', label: 'function helper() { return 1; }', targetId: 'private', wrongFeedback: 'Without `export`, other files cannot see this function.' },
      ],
    },
    {
      kind: 'order',
      id: 'module-load-order',
      title: 'Loading a Program',
      brief: 'Put the steps JavaScript takes to start a program made of modules in order.',
      difficulty: 2,
      xp: 60,
      hints: ['Nothing runs until every file has been found and checked.'],
      items: [
        { id: 'read', label: 'Read the main file and find its import lines' },
        { id: 'follow', label: 'Read every imported file, and the files they import' },
        { id: 'check', label: 'Check that every imported name is really exported' },
        { id: 'leaves', label: 'Run the modules that import nothing' },
        { id: 'main', label: 'Run the main file last' },
      ],
      orderingRules: [
        { before: 'read', after: 'follow', reason: 'JavaScript only learns which files to read from the main file\'s import lines.' },
        { before: 'follow', after: 'check', reason: 'It can only check names once it has read every file.' },
        { before: 'check', after: 'leaves', reason: 'Nothing runs until the whole graph has been checked.' },
        { before: 'leaves', after: 'main', reason: 'A module runs only after everything it imports has run.' },
      ],
    },
  ],
  masteryRequires: ['modules-check', 'export-import-match'],
};

/* ================================================================== */
/* js.copying                                                           */
/* ================================================================== */

const copying: Lesson = {
  estimatedMinutes: 35,
  objectives: [
    { id: 'o1', text: 'Copy an object or array with spread syntax (`...`).' },
    { id: 'o2', text: 'Predict which changes to a shallow copy also change the original.' },
    { id: 'o3', text: 'Make a fully separate copy with `structuredClone`.' },
    { id: 'o4', text: 'Copy just the nested part you are about to change.' },
  ],
  newTerms: [
    { term: 'spread', plain: '`...` placed before an object or array. It lays out all its items inside a new object or array.' },
    { term: 'shallow copy', plain: 'A new outer object or array. Anything nested inside is still shared with the original.' },
    { term: 'deep copy', plain: 'A copy of everything, all the way down. Nothing is shared with the original.' },
    { term: 'structuredClone', plain: 'A built-in function that makes a deep copy: `structuredClone(value)`.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Photocopying a folder',
      intro: 'You photocopy the top sheet of a folder. The sheet says "budget: see the blue folder". Your copy says the same thing. It points at the same blue folder.',
      pairs: [
        { icon: '📄', everyday: 'Photocopying only the top sheet', idea: 'A [[shallow copy]]: a new outer object' },
        { icon: '📁', everyday: 'A note that says "see the blue folder"', idea: 'A nested object: the copy holds the same reference' },
        { icon: '✏', everyday: 'Someone writes in the blue folder, and both readers see it', idea: 'Changing nested data through the copy changes the original too' },
        { icon: '🖨', everyday: 'Photocopying every sheet in every folder', idea: 'A [[deep copy]] with [[structuredClone]]' },
      ],
      limits: 'A photocopier copies paper. In JavaScript, `=` does not copy at all. It only gives you a second name for the same object.',
    },
    {
      kind: 'text',
      heading: 'Remember: = does not copy',
      body: '`const b = a` gives the **same** object a second name. Change `b.score` and `a.score` changes too.\n\nTo get a separate object, you must make a new one. The quickest way is [[spread]] syntax: three dots.',
    },
    {
      kind: 'code',
      heading: 'Copying with spread',
      language: 'js',
      code: 'const user = { name: "Ada", age: 36 };\nconst copy = { ...user };              // a new object, same properties\nconst older = { ...user, age: 37 };    // copy, then change age\n\nconst nums = [1, 2];\nconst more = [...nums, 3];             // [ 1, 2, 3 ]',
      caption: 'Later properties win. In `{ ...user, age: 37 }`, the `age: 37` comes after the spread, so it replaces 36.',
    },
    {
      kind: 'text',
      heading: 'Spread copies one level',
      body: 'Spread copies each property **value**. For numbers and text, that is a real copy.\n\nBut when a value is an object or array, only the reference is copied. The copy and the original then share that nested object. This is a [[shallow copy]].',
    },
    {
      kind: 'trace',
      heading: 'Shallow, then deep',
      intro: 'Line 4 changes a nested object through the copy. Watch the original change with it.',
      code: 'const user = { name: "Ada", address: { city: "London" } };\nconst copy = { ...user };\ncopy.name = "Grace";\ncopy.address.city = "Paris";\nconsole.log(user.name);\nconsole.log(user.address.city);\nconsole.log(copy.address === user.address);\nconst deep = structuredClone(user);\ndeep.address.city = "Rome";\nconsole.log(user.address.city, deep.address.city);',
      steps: [
        { line: 1, say: 'An object with a nested `address` object.', vars: { user: '{ name: "Ada", address: { city: "London" } }' } },
        { line: 2, say: 'Spread makes a new outer object. Its `address` is the same object as `user.address`.', vars: { user: '{ name: "Ada", address: { city: "London" } }', copy: '{ name: "Ada", address: { city: "London" } }' } },
        { line: 3, say: '`name` is text, and it is on the new outer object. Only `copy` changes.', vars: { user: '{ name: "Ada", address: { city: "London" } }', copy: '{ name: "Grace", address: { city: "London" } }' } },
        { line: 4, say: 'This changes the shared `address` object. Both see "Paris".', vars: { user: '{ name: "Ada", address: { city: "Paris" } }', copy: '{ name: "Grace", address: { city: "Paris" } }' } },
        { line: 5, say: 'The original name is safe.', vars: { user: '{ name: "Ada", address: { city: "Paris" } }', copy: '{ name: "Grace", address: { city: "Paris" } }' }, out: 'Ada' },
        { line: 6, say: 'But the original city changed!', vars: { user: '{ name: "Ada", address: { city: "Paris" } }', copy: '{ name: "Grace", address: { city: "Paris" } }' }, out: 'Paris' },
        { line: 7, say: 'Proof: both point at the very same `address` object.', vars: { user: '{ name: "Ada", address: { city: "Paris" } }', copy: '{ name: "Grace", address: { city: "Paris" } }' }, out: 'true' },
        { line: 8, say: '`structuredClone` copies everything, nested objects too.', vars: { user: '{ name: "Ada", address: { city: "Paris" } }', deep: '{ name: "Ada", address: { city: "Paris" } }' } },
        { line: 9, say: 'Change the deep copy\'s city. It has its own `address`.', vars: { user: '{ name: "Ada", address: { city: "Paris" } }', deep: '{ name: "Ada", address: { city: "Rome" } }' } },
        { line: 10, say: 'The original is untouched this time.', vars: { user: '{ name: "Ada", address: { city: "Paris" } }', deep: '{ name: "Ada", address: { city: "Rome" } }' }, out: 'Paris Rome' },
      ],
    },
    {
      kind: 'text',
      heading: 'Copy only the part you change',
      body: 'A deep copy copies everything, even parts you never touch. Often you only need a new version of one nested object.\n\nSpread each level on the path to your change: `{ ...user, address: { ...user.address, city: "Paris" } }`. The rest is shared, which is fine, because nobody changes it.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Spread is shallow, every time',
      body: '`{ ...obj }` and `[...list]` copy one level only. Nested objects and arrays are still shared.\n\nIf you will change something nested, copy that level too, or use `structuredClone`.',
    },
    {
      kind: 'text',
      heading: 'What structuredClone cannot copy',
      body: '`structuredClone` copies plain data: numbers, text, objects and arrays, however deep.\n\nIt cannot copy functions. If an object holds a function, it stops with a "could not be cloned" error. Keep data and functions apart, and clone only the data.',
    },
    {
      kind: 'summary',
      points: [
        '`=` never copies. It gives the same object a second name.',
        '`{ ...obj }` and `[...list]` make a shallow copy: a new outer object, with nested data still shared.',
        'In `{ ...obj, key: value }`, later properties replace earlier ones.',
        '`structuredClone(value)` makes a deep copy, with nothing shared.',
        'To change nested data safely, copy each level on the path to the change.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Using `const copy = original` and expecting a separate object.', why: '`=` only copies the reference. Both names point at one object.', fix: 'Use `{ ...original }`, `[...original]` or `structuredClone(original)`.' },
    { mistake: 'Spreading an object, then changing something nested in the copy.', why: 'Spread is shallow. The nested object is shared, so the original changes too.', fix: 'Spread the nested level as well, or use `structuredClone`.' },
    { mistake: 'Writing `{ age: 37, ...user }` to change the age.', why: 'Later properties win. The spread comes last, so `user.age` replaces 37.', fix: 'Put the change after the spread: `{ ...user, age: 37 }`.' },
    { mistake: 'Calling `structuredClone` on an object that holds a function.', why: 'Functions cannot be cloned, so JavaScript stops with an error.', fix: 'Clone only the plain data, or copy that object by hand with spread.' },
  ],
  realWorld: [
    'A settings screen copies the saved settings before editing. Pressing "Cancel" just drops the copy.',
    'An "undo" button needs each old version to stay unchanged. Shallow copies with shared nested data break undo.',
    'Many surprise bugs come from two parts of an app sharing one nested object without knowing it.',
  ],
  activities: [
    {
      kind: 'quiz',
      id: 'copying-check',
      title: 'Copy or Same?',
      brief: 'Predict which changes reach the original.',
      difficulty: 3,
      xp: 90,
      passThreshold: 0.8,
      hints: ['`=` copies nothing. Spread copies one level. `structuredClone` copies everything.', 'Ask: is this change on the new outer object, or inside something shared?'],
      questions: [
        {
          id: 'q1', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? Write both values with a space between them.',
          code: 'const a = { score: 1 };\nconst b = a;\nconst c = { ...a };\nb.score = 2;\nconsole.log(a.score, c.score);',
          accept: ['2 1'],
          explanation: '`b` is the same object as `a`, so `a.score` becomes 2. `c` is a separate copy made before the change.',
        },
        {
          id: 'q2', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'const box = { items: ["pen"] };\nconst copy = { ...box };\ncopy.items.push("cup");\nconsole.log(box.items.length);',
          accept: ['2'],
          explanation: 'Spread is shallow. `copy.items` and `box.items` are the same array, so the push is seen through both.',
        },
        {
          id: 'q3', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? Write both values with a space between them.',
          code: 'const user = { name: "Ada", age: 36 };\nconst a = { ...user, age: 40 };\nconst b = { age: 40, ...user };\nconsole.log(a.age, b.age);',
          accept: ['40 36'],
          explanation: 'Later properties win. In `b`, the spread comes last, so `user.age` (36) replaces 40.',
        },
        {
          id: 'q4', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? Write both values with a space between them.',
          code: 'const grid = [[1, 2], [3, 4]];\nconst copy = [...grid];\ncopy[0][0] = 99;\ncopy[1] = [0, 0];\nconsole.log(grid[0][0], grid[1][0]);',
          accept: ['99 3'],
          explanation: '`copy[0]` is the same inner array as `grid[0]`, so 99 shows in both. Line 4 puts a new array in `copy` only.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept',
          prompt: 'You need a copy of a nested settings object that you can change freely. Nothing must reach the original. What do you use?',
          options: [
            { id: 'a', text: '`structuredClone(settings)`' },
            { id: 'b', text: '`{ ...settings }`', feedback: 'Spread is shallow. Nested objects would still be shared.' },
            { id: 'c', text: '`const copy = settings`', feedback: 'That is not a copy at all: both names point at the same object.' },
          ],
          correct: ['a'],
          explanation: '`structuredClone` makes a deep copy, so nested objects are separate too.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'An object holds some data and a function called `save`. `structuredClone` on it stops with "could not be cloned". Why?',
          options: [
            { id: 'a', text: '`structuredClone` cannot copy functions.' },
            { id: 'b', text: 'The object is too deep.', feedback: 'Depth is fine. `structuredClone` copies nested data at any depth.' },
            { id: 'c', text: 'The object was made with `const`.', feedback: '`const` only stops you pointing the name at another value. It does not affect copying.' },
          ],
          correct: ['a'],
          explanation: '`structuredClone` copies plain data only. Keep functions out of the data you clone.',
        },
      ],
    },
    {
      kind: 'code',
      id: 'copy-safely',
      title: 'Change the Copy, Not the Original',
      brief: 'Fix `withCity` so it gives back an updated copy without changing the original. Then write `cloneTeam`, which makes a deep copy.',
      difficulty: 3,
      xp: 140,
      hints: [
        'Spread the outer object, and spread `address` too: `{ ...user, address: { ...user.address, city: city } }`.',
        'For `cloneTeam`, one call does it: `return structuredClone(team);`.',
      ],
      starterCode: '// 1. withCity(user, city): give back a NEW user with the new city.\n//    The original user, and its address, must not change.\nfunction withCity(user, city) {\n  user.address.city = city;   // this changes the original! fix it\n  return user;\n}\n\n// 2. cloneTeam(team): give back a deep copy that shares nothing with team.\nfunction cloneTeam(team) {\n  // your code here\n}\n\nconst ada = { name: "Ada", address: { city: "London" } };\nconst moved = withCity(ada, "Paris");\nconsole.log(ada.address.city, moved.address.city);   // London Paris\n',
      tests: [
        { id: 't1', description: 'withCity gives back a user with the new city', assert: 'withCity({ name: "Ada", address: { city: "London" } }, "Paris").address.city === "Paris"' },
        { id: 't2', description: 'The original user\'s city does not change', assert: '(() => { const u = { name: "Ada", address: { city: "London" } }; withCity(u, "Paris"); return u.address.city === "London"; })()' },
        { id: 't3', description: 'The result is a new object, with a new address object', assert: '(() => { const u = { name: "Ada", address: { city: "London" } }; const r = withCity(u, "Paris"); return r !== u && r.address !== u.address; })()' },
        { id: 't4', description: 'Other properties are kept', assert: '(() => { const u = { name: "Ada", address: { city: "London", street: "Main St" } }; const r = withCity(u, "Paris"); return r.name === "Ada" && r.address.street === "Main St"; })()' },
        { id: 't5', description: 'cloneTeam makes a deep copy: changing the copy\'s members leaves the original alone', assert: '(() => { const t = { name: "Owls", members: [{ name: "Ada" }] }; const c = cloneTeam(t); c.members[0].name = "Bob"; c.members.push({ name: "Cy" }); return t.members.length === 1 && t.members[0].name === "Ada" && c.name === "Owls"; })()' },
      ],
      solution: 'function withCity(user, city) {\n  return { ...user, address: { ...user.address, city: city } };\n}\n\nfunction cloneTeam(team) {\n  return structuredClone(team);\n}\n\nconst ada = { name: "Ada", address: { city: "London" } };\nconst moved = withCity(ada, "Paris");\nconsole.log(ada.address.city, moved.address.city);',
      solutionAfterAttempts: 3,
    },
  ],
  masteryRequires: ['copying-check', 'copy-safely'],
};

/* ================================================================== */
/* js.immutability                                                      */
/* ================================================================== */

const immutability: Lesson = {
  estimatedMinutes: 35,
  objectives: [
    { id: 'o1', text: 'Update objects and arrays by making new versions instead of changing them.' },
    { id: 'o2', text: 'Tell array methods that change the array from ones that give back a new one.' },
    { id: 'o3', text: 'Use `Object.freeze`, and explain why it only protects one level.' },
    { id: 'o4', text: 'Explain why `old !== next` is a quick way to spot a change.' },
  ],
  newTerms: [
    { term: 'immutable', plain: 'Never changed after it is made. To "change" it, you make a new version.' },
    { term: 'mutable', plain: 'Can be changed in place, like an ordinary object or array.' },
    { term: 'Object.freeze', plain: '`Object.freeze(obj)` locks an object\'s own properties, so they cannot be changed, added or removed.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Save as a new version',
      intro: 'When you edit an important document, you can save it as "report v2" instead of overwriting "report v1". Both versions stay correct.',
      pairs: [
        { icon: '📄', everyday: 'Saving "v2" instead of overwriting "v1"', idea: 'Making an updated copy instead of changing the original' },
        { icon: '🕰', everyday: 'Anyone can still open v1', idea: 'Code holding the old object still sees the old values' },
        { icon: '👀', everyday: 'A new file name shows at a glance that something changed', idea: 'A new object means `old !== next`, so a change is easy to spot' },
        { icon: '🔒', everyday: 'Marking a file read-only', idea: '[[Object.freeze]] stops changes to an object' },
      ],
      limits: 'Saving whole documents again and again fills a disk. In code, an update copies only the path that changed. Everything else is shared.',
    },
    {
      kind: 'text',
      heading: 'Why not just change things?',
      body: 'You learned that two names can point at the same object. Change it through one name, and the other name sees the change, maybe by surprise.\n\nAn [[immutable]] style avoids this. You never change an object after making it. Instead you build a new version with the change, using the copying tools you already know.',
    },
    {
      kind: 'code',
      heading: 'Updating without changing',
      language: 'js',
      code: 'const user = { name: "Ada", age: 36 };\nconst older = { ...user, age: 37 };          // new object\n\nconst list = [1, 2, 3];\nconst added = [...list, 4];                 // add to the end\nconst removed = list.filter((n) => n !== 2); // take one out\nconst doubled = list.map((n) => n * 2);     // change each',
      caption: '`user` and `list` are never touched. Each line makes a new object or array.',
    },
    {
      kind: 'trace',
      heading: 'A new version of a cart',
      intro: 'Line 2 builds a new cart with one more item. Then line 6 tries to change a frozen object.',
      code: 'const cart = { owner: "Ada", items: ["pen"] };\nconst next = { ...cart, items: [...cart.items, "cup"] };\nconsole.log(cart.items);\nconsole.log(next.items);\nconsole.log(cart === next, cart.owner === next.owner);\nconst locked = Object.freeze({ owner: "Ada" });\nlocked.owner = "Bob";',
      steps: [
        { line: 1, say: 'The original cart.', vars: { cart: '{ owner: "Ada", items: [ "pen" ] }' } },
        { line: 2, say: 'A new cart, with a new items array: the old items plus "cup".', vars: { cart: '{ owner: "Ada", items: [ "pen" ] }', next: '{ owner: "Ada", items: [ "pen", "cup" ] }' } },
        { line: 3, say: 'The old cart is unchanged.', vars: { cart: '{ owner: "Ada", items: [ "pen" ] }', next: '{ owner: "Ada", items: [ "pen", "cup" ] }' }, out: '[ "pen" ]' },
        { line: 4, say: 'The new cart has both items.', vars: { cart: '{ owner: "Ada", items: [ "pen" ] }', next: '{ owner: "Ada", items: [ "pen", "cup" ] }' }, out: '[ "pen", "cup" ]' },
        { line: 5, say: 'They are different objects, so `cart === next` is false. That tells you something changed.', vars: { cart: '{ owner: "Ada", items: [ "pen" ] }', next: '{ owner: "Ada", items: [ "pen", "cup" ] }' }, out: 'false true' },
        { line: 6, say: '`Object.freeze` locks this object.', vars: { cart: '{ owner: "Ada", items: [ "pen" ] }', next: '{ owner: "Ada", items: [ "pen", "cup" ] }', locked: '{ owner: "Ada" }' } },
        { line: 7, say: 'Changing a frozen object stops the program with a TypeError.', vars: { cart: '{ owner: "Ada", items: [ "pen" ] }', next: '{ owner: "Ada", items: [ "pen", "cup" ] }', locked: '{ owner: "Ada" }' }, out: 'TypeError: Cannot assign to read only property \'owner\' of object \'#<Object>\' (line 7)' },
      ],
    },
    {
      kind: 'steps',
      heading: 'Array methods: which ones change the array?',
      steps: [
        { title: 'These change the array itself', detail: '`push`, `pop`, `shift`, `unshift`, `splice`, `sort` and `reverse`.' },
        { title: 'These give back a new array', detail: '`map`, `filter`, `slice`, `concat` and spread `[...list]`.' },
        { title: 'New versions of old favourites', detail: '`toSorted()` and `toReversed()` work like `sort()` and `reverse()`, but give back a new array.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Spotting a change quickly',
      body: 'Imagine an app that redraws the screen when its data changes. How does it know?\n\nComparing every value inside a big object is slow. But if updates always make new objects, one check is enough: `old !== next`. A different object means something changed.\n\nIf code changes the old object in place, `old === next` stays true. The app thinks nothing happened, and the screen shows stale data.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Object.freeze is shallow',
      body: '`Object.freeze` locks only the object\'s own properties. A nested object inside it can still be changed.\n\n`Object.freeze({ size: { font: 14 } })` still lets you change `size.font`. Freeze each level if you need to, or simply never change your data.',
    },
    {
      kind: 'summary',
      points: [
        'An immutable update makes a new version instead of changing the original.',
        'Use spread, `map`, `filter` and `slice` to build new objects and arrays.',
        '`push`, `splice`, `sort` and `reverse` change the array itself. Use them only on a copy.',
        'New objects make change easy to spot: `old !== next`.',
        '`Object.freeze` stops changes, but only one level deep.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Calling `list.sort()` and expecting `list` to stay the same.', why: '`sort` changes the array itself, and gives back that same array.', fix: 'Use `list.toSorted()`, or sort a copy: `[...list].sort()`.' },
    { mistake: 'Changing data in place, then wondering why the screen did not update.', why: 'The app checks `old !== next`. Changing in place keeps the same object, so no change is seen.', fix: 'Build a new object or array for every update.' },
    { mistake: 'Copying the outer object but changing a nested one.', why: 'The nested object is still shared with the old version, so the old version changes too.', fix: 'Copy every level on the path to the change.' },
    { mistake: 'Thinking `Object.freeze` protects everything inside.', why: 'It only locks the object\'s own properties, one level deep.', fix: 'Freeze nested objects too, or rely on never changing data.' },
  ],
  realWorld: [
    'Screen-drawing tools compare old and new data with `!==` to decide what to redraw. They rely on immutable updates.',
    '"Undo" is easy when every version is kept unchanged: just go back to the previous object.',
    'Apps freeze their fixed settings at start-up, so no code can change them by accident.',
  ],
  activities: [
    {
      kind: 'quiz',
      id: 'immutability-check',
      title: 'New Version or Same Object?',
      brief: 'Predict which lines change the original, and which make something new.',
      difficulty: 3,
      xp: 90,
      passThreshold: 0.8,
      hints: ['`sort`, `push` and `splice` change the array itself.', '`Object.freeze` only locks the top level.'],
      questions: [
        {
          id: 'q1', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'const scores = [3, 1, 2];\nconst sorted = scores.sort();\nconsole.log(scores);',
          accept: ['[ 1, 2, 3 ]', '[1, 2, 3]', '[1,2,3]'],
          explanation: '`sort` changes `scores` itself. `sorted` and `scores` are the same array.',
        },
        {
          id: 'q2', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'const scores = [3, 1, 2];\nconst sorted = scores.toSorted();\nconsole.log(scores, sorted);',
          accept: ['[ 3, 1, 2 ] [ 1, 2, 3 ]', '[3, 1, 2] [1, 2, 3]', '[3,1,2] [1,2,3]'],
          explanation: '`toSorted` gives back a new, sorted array. The original keeps its order.',
        },
        {
          id: 'q3', type: 'fill', style: 'predict-output',
          prompt: 'What does this print?',
          code: 'const settings = Object.freeze({ theme: "dark", sizes: { font: 14 } });\nsettings.sizes.font = 20;\nconsole.log(settings.sizes.font);',
          accept: ['20'],
          explanation: 'Freeze is shallow. `settings` is locked, but the nested `sizes` object is not.',
        },
        {
          id: 'q4', type: 'fill', style: 'predict-output',
          prompt: 'What does this print? Write the three values with spaces between them.',
          code: 'const a = { n: 1 };\nconst b = { ...a, n: 2 };\nconsole.log(a.n, b.n, a === b);',
          accept: ['1 2 false'],
          explanation: '`b` is a new object with `n` replaced. `a` is untouched, and they are different objects.',
        },
        {
          id: 'q5', type: 'choice', style: 'code-reading',
          prompt: 'Which line adds "cup" without changing `items`?',
          options: [
            { id: 'a', text: '`const next = [...items, "cup"];`' },
            { id: 'b', text: '`items.push("cup");`', feedback: '`push` changes `items` itself.' },
            { id: 'c', text: '`const next = items; next.push("cup");`', feedback: '`next` is the same array as `items`, so `items` changes too.' },
          ],
          correct: ['a'],
          explanation: 'Spread builds a new array with the old items plus the new one.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario',
          prompt: 'An app redraws its list only when `oldList !== newList`. A button runs `list.push(item)` and passes `list` on. The list on screen never updates. Why?',
          options: [
            { id: 'a', text: '`push` changes the same array, so `oldList !== newList` is false.' },
            { id: 'b', text: '`push` does not add the item.', feedback: 'The item is added. But it is added to the same array, so no change is spotted.' },
            { id: 'c', text: 'Arrays can never be compared with `!==`.', feedback: '`!==` compares whether they are the same array. Here they are.' },
          ],
          correct: ['a'],
          explanation: 'Use `[...list, item]` to make a new array. Then `old !== next` is true and the app redraws.',
        },
      ],
    },
    {
      kind: 'code',
      id: 'todo-updates',
      title: 'An Immutable To-Do List',
      brief: 'Write three functions that update a to-do list by giving back a new list. The tests freeze their lists, so any change in place will fail.',
      difficulty: 4,
      xp: 160,
      hints: [
        'Add: `return [...list, { text: text, done: false }];`',
        'Toggle: use `list.map((todo, i) => ...)`. For the matching index, give back `{ ...todo, done: !todo.done }`. Otherwise give back `todo` itself.',
        'Remove: `return list.filter((todo, i) => i !== index);`',
      ],
      starterCode: '// Each to-do looks like { text: "Buy milk", done: false }.\n// Never change list, or any to-do inside it. Give back a new list.\n\n// 1. addTodo: a new list with { text, done: false } added at the end.\nfunction addTodo(list, text) {\n  list.push({ text: text, done: false });\n  return list;\n}\n\n// 2. toggleTodo: a new list where the to-do at index has done flipped.\nfunction toggleTodo(list, index) {\n  list[index].done = !list[index].done;\n  return list;\n}\n\n// 3. removeTodo: a new list without the to-do at index.\nfunction removeTodo(list, index) {\n  list.splice(index, 1);\n  return list;\n}\n\nconst start = [{ text: "Buy milk", done: false }];\nconst next = addTodo(start, "Walk dog");\nconsole.log(start.length, next.length);   // 1 2\n',
      tests: [
        { id: 't1', description: 'addTodo gives back a new list with the new to-do at the end', assert: '(() => { const list = Object.freeze([Object.freeze({ text: "a", done: false })]); const r = addTodo(list, "b"); return r.length === 2 && r[1].text === "b" && r[1].done === false && list.length === 1; })()' },
        { id: 't2', description: 'toggleTodo flips done on a new copy of that to-do', assert: '(() => { const t = Object.freeze({ text: "a", done: false }); const list = Object.freeze([t]); const r = toggleTodo(list, 0); return r !== list && r[0].done === true && t.done === false; })()' },
        { id: 't3', description: 'toggleTodo keeps the other to-dos as the very same objects', assert: '(() => { const a = Object.freeze({ text: "a", done: false }); const b = Object.freeze({ text: "b", done: false }); const r = toggleTodo(Object.freeze([a, b]), 0); return r[1] === b && r[0] !== a; })()' },
        { id: 't4', description: 'removeTodo gives back a new list without that to-do', assert: '(() => { const list = Object.freeze([Object.freeze({ text: "a", done: false }), Object.freeze({ text: "b", done: false })]); const r = removeTodo(list, 0); return r.length === 1 && r[0].text === "b" && list.length === 2; })()' },
      ],
      solution: 'function addTodo(list, text) {\n  return [...list, { text: text, done: false }];\n}\n\nfunction toggleTodo(list, index) {\n  return list.map((todo, i) => (i === index ? { ...todo, done: !todo.done } : todo));\n}\n\nfunction removeTodo(list, index) {\n  return list.filter((todo, i) => i !== index);\n}\n\nconst start = [{ text: "Buy milk", done: false }];\nconst next = addTodo(start, "Walk dog");\nconsole.log(start.length, next.length);',
      solutionAfterAttempts: 3,
    },
  ],
  masteryRequires: ['immutability-check', 'todo-updates'],
};

/** JavaScript & TypeScript Deep Dive lessons, keyed by topic id. */
export const jsObjectLessons: Record<TopicId, Lesson> = {
  'js.prototypes': prototypes,
  'js.this': thisKeyword,
  'js.modules': modules,
  'js.copying': copying,
  'js.immutability': immutability,
};
