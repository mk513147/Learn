import type { Lesson, TopicId } from '../types';
import { givesBack } from './fund-kit';

/**
 * How the Web Works: IP addresses, DNS, TCP, TLS & HTTPS.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). The
 * explanations need no programming: each lesson shows its idea in an animated
 * sequence diagram. Each one ends with a small model of the idea in JavaScript,
 * which uses only what Programming Fundamentals teaches up to arrays.
 */

/* ================================================================== */
/* web.ip-addresses                                                     */
/* ================================================================== */

const ipAddresses: Lesson = {
  estimatedMinutes: 40,
  objectives: [
    { id: 'o1', text: 'Explain what an IP address is, and why every message needs one.' },
    { id: 'o2', text: 'Tell public addresses, private addresses and "this computer" apart.' },
    { id: 'o3', text: 'Describe how packets travel from router to router to reach a server.' },
    { id: 'o4', text: 'Spot an address that cannot be a real IPv4 address.' },
  ],
  newTerms: [
    { term: 'IP address', plain: 'A number that identifies a computer on a network, like a street address. For example 203.0.113.10.', concept: 'ip' },
    { term: 'packet', plain: 'A small piece of data on its way across a network. It carries the address it came from and the address it is going to.', concept: 'packets' },
    { term: 'router', plain: 'A box that passes packets on, one step closer to where they are going. Your home internet box is a router.' },
    { term: 'IPv4', plain: 'The common kind of IP address: four numbers from 0 to 255, joined by dots, such as 192.168.1.20.', concept: 'ip' },
    { term: 'IPv6', plain: 'A newer, much longer kind of IP address, such as 2001:db8::1. It was made because IPv4 addresses were running out.', concept: 'ip' },
    { term: 'private address', plain: 'An address used only inside one home or office network. The rest of the internet cannot reach it directly.' },
    { term: 'public address', plain: 'An address that the whole internet can reach. All the devices in your home share one.' },
    { term: 'internet provider', plain: 'The company that connects your home to the internet.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'An IP address is like a postal address',
      intro: 'To send a letter, you write an address on the envelope. Computers do the same with every piece of data they send.',
      pairs: [
        { icon: '🏠', everyday: 'A house with a street address', idea: 'A computer with an [[IP address]]' },
        { icon: '📨', everyday: 'A postcard with "to" and "from" written on it', idea: 'A [[packet]]: a small piece of data that carries both addresses' },
        { icon: '🏤', everyday: 'A post office that sends each letter one step closer', idea: 'A [[router]], which passes each packet on' },
        { icon: '🏢', everyday: 'Flat numbers inside one building: 1, 2, 3', idea: 'A [[private address]], used only inside your home network' },
        { icon: '📍', everyday: 'The building\'s street address, seen from outside', idea: 'The [[public address]] that your whole home shares' },
      ],
      limits: 'A house keeps its address for years. A laptop may get a new IP address each time it joins a network. Also, a big letter travels in one piece, but big data is cut into many packets.',
    },
    {
      kind: 'text',
      heading: 'Every computer needs an address',
      body: 'When your browser sends a request, the network must know where to deliver it. The answer must also find its way back to you.\n\nSo every computer on a network has an [[IP address]]. It is a number that says where the computer is, like a street address.',
    },
    {
      kind: 'text',
      heading: 'What an address looks like',
      body: 'The common kind is [[IPv4]]. It is four numbers from 0 to 255, joined by dots: `203.0.113.10`.\n\nSo you can spot a wrong one quickly. `300.1.2.3` has a number that is too big. `192.168.1` has only three numbers.',
    },
    {
      kind: 'text',
      heading: 'Why there is a second kind',
      body: 'Four small numbers give only about 4 billion addresses. That is not enough for every phone and laptop on Earth.\n\nSo a newer kind, [[IPv6]], uses much longer addresses, such as `2001:db8::1`. Both kinds are in use today. This lesson works with IPv4.',
    },
    {
      kind: 'code',
      heading: 'Some addresses to recognise',
      language: 'text',
      code: '203.0.113.10     public: anyone on the internet can reach it\n192.168.1.20     private: a device inside a home network\n10.0.0.5         private: a device inside an office network\n127.0.0.1        "this computer": the machine you are using\n2001:db8::1      an IPv6 address\n300.1.2.3        not valid: 300 is bigger than 255',
      caption: 'Private addresses start with 10, with 192.168, or with 172.16 up to 172.31. At home you will see 192.168 all the time.',
    },
    {
      kind: 'text',
      heading: 'Private addresses and your home router',
      body: 'Your laptop, phone and TV each get a [[private address]] from your home [[router]], such as `192.168.1.20`. These numbers only mean something inside your home. Millions of other homes use the very same ones.\n\nTo the rest of the internet, your whole home has one [[public address]]. The router remembers which device asked for what. When answers come back, it hands each one to the right device.',
    },
    {
      kind: 'sequence',
      heading: 'A packet\'s trip to a server',
      intro: 'Your laptop asks a server for a page. Step through the trip. Each step from one machine to the next is called a **hop**.',
      lanes: [
        { id: 'laptop', label: 'Laptop', icon: '💻', sub: '192.168.1.20' },
        { id: 'router', label: 'Home router', icon: '📶', sub: 'public: 198.51.100.7' },
        { id: 'provider', label: 'Internet provider', icon: '🏢', sub: 'many routers' },
        { id: 'server', label: 'Server', icon: '🗄️', sub: '203.0.113.10' },
      ],
      steps: [
        { from: 'laptop', label: 'Cut into packets', note: 'The request is cut into small [[packet|packets]]. Each one says: from 192.168.1.20, to 203.0.113.10.' },
        { from: 'laptop', to: 'router', label: 'to 203.0.113.10', note: 'The laptop cannot reach the server by itself. It hands every packet to the home router.' },
        { from: 'router', label: 'Swap the "from" address', note: 'A private address means nothing outside your home. So the router writes its public address, 198.51.100.7, as the sender. It remembers the swap.' },
        { from: 'router', to: 'provider', label: 'to 203.0.113.10', note: 'The packet goes to your internet provider. Its routers read the "to" address and pick the next step.' },
        { from: 'provider', to: 'server', label: 'to 203.0.113.10', note: 'After several hops, the packet reaches the server. No single router knows the whole route. Each one just picks a good next step.' },
        { from: 'server', label: 'Join the packets', note: 'The server puts the packets back together and reads the request.' },
        { from: 'server', to: 'provider', label: 'to 198.51.100.7', note: 'The answer is addressed to the sender the server saw: your home\'s public address.' },
        { from: 'provider', to: 'router', label: 'to 198.51.100.7', note: 'Routers pass the answer back, hop by hop, to your home router.' },
        { from: 'router', to: 'laptop', label: 'to 192.168.1.20', tone: 'good', note: 'The router remembers the swap. It hands the answer to your laptop\'s private address.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'insight',
      title: '127.0.0.1 means "this computer"',
      body: 'Every computer gives itself the address `127.0.0.1`, also called **localhost**. A message sent there never leaves the machine. People building a website use it to try the site on their own laptop.',
    },
    {
      kind: 'code',
      heading: 'For the exercise: take an address apart',
      language: 'js',
      code: `const address = "192.168.1.20";

const texts = address.split(".");            // cut the text at every dot
console.log(texts);                          // [ "192", "168", "1", "20" ]

const parts = texts.map((t) => Number(t));   // turn each text into a number
console.log(parts);                          // [ 192, 168, 1, 20 ]
console.log(parts[0] === 192);               // true`,
      caption: '`split` cuts a text into a list of shorter texts. You tell it where to cut: here, at the dots. Once the parts are numbers, you can compare them.',
    },
    {
      kind: 'summary',
      points: [
        'An IP address identifies a computer on a network, like a street address.',
        'IPv4 addresses are four numbers from 0 to 255. IPv6 addresses are much longer.',
        'Private addresses only work inside one network. Your whole home shares one public address.',
        'Data travels as packets. Routers pass each packet one hop closer to its "to" address.',
        '127.0.0.1 always means "this computer".',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Thinking 192.168.1.20 is your address on the internet.', why: 'It is a private address. Only devices in your own home can use it.', fix: 'The rest of the internet sees your home\'s public address instead.' },
    { mistake: 'Thinking a computer keeps the same IP address forever.', why: 'Many networks hand out addresses as devices join. Next time, the address can be different.', fix: 'Treat an IP address as "where it is now", not as a name that never changes.' },
    { mistake: 'Telling a friend to visit your laptop at 127.0.0.1.', why: 'On their computer, 127.0.0.1 means their own computer, not yours.', fix: 'Give them an address that reaches your machine from where they are.' },
  ],
  realWorld: [
    'A website that blocks a troublemaker\'s IP address may also block everyone who shares it, such as a whole school.',
    'While you build a website on your own laptop, the address bar often shows 127.0.0.1 or localhost.',
    'IPv6 keeps spreading because the world ran out of new IPv4 addresses years ago.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'address-sorter',
      title: 'Build an Address Sorter',
      brief: 'Teach a program to tell the kinds of address apart. It works like the checks inside a real router, only smaller.',
      difficulty: 2,
      xp: 80,
      hints: [
        'Job 1: first `if (parts.length !== 4) { return false; }`. Then a `for ... of` loop that gives back `false` for a number below 0 or above 255.',
        'Job 2: one `if` for each rule. The second one is `if (parts[0] === 192 && parts[1] === 168) { return true; }`.',
        'The third rule needs three checks joined with `&&`: the first number is 172, the second is at least 16, and the second is at most 31.',
        'Job 3: ask in this order: not valid, this computer, private. What is left is public.',
      ],
      starterCode: `// Finished: partsOf("10.0.0.5") gives back [10, 0, 0, 5].
function partsOf(address) {
  return address.split(".").map((t) => Number(t));
}

// 1. true when there are exactly 4 numbers, and each one is from 0 to 255.
function isValid(parts) {

}

// 2. true when the address starts with 10, or with 192.168,
//    or with 172.16 up to 172.31.
function isPrivate(parts) {

}

// 3. Give back "not valid", "this computer", "private" or "public".
//    "this computer" is 127.0.0.1. Here it is enough that it starts with 127.
function kindOf(address) {
  const parts = partsOf(address);

}

console.log(kindOf("192.168.1.20"));  // private
console.log(kindOf("203.0.113.10"));  // public
`,
      tests: [
        givesBack('t1', 'isValid([203, 0, 113, 10])', true),
        givesBack('t2', 'isValid([300, 1, 2, 3])', false),
        givesBack('t3', 'isValid([192, 168, 1])', false),
        givesBack('t4', 'isPrivate([10, 0, 0, 5])', true),
        givesBack('t5', 'isPrivate([192, 168, 1, 20])', true),
        givesBack('t6', 'isPrivate([192, 30, 1, 20])', false),
        givesBack('t7', 'isPrivate([172, 31, 0, 1])', true),
        givesBack('t8', 'isPrivate([172, 32, 0, 1])', false),
        givesBack('t9', 'kindOf("192.168.1.20")', 'private'),
        givesBack('t10', 'kindOf("203.0.113.10")', 'public'),
        givesBack('t11', 'kindOf("127.0.0.1")', 'this computer'),
        givesBack('t12', 'kindOf("10.1.2.256")', 'not valid'),
      ],
      solution: `function partsOf(address) {
  return address.split(".").map((t) => Number(t));
}

function isValid(parts) {
  if (parts.length !== 4) {
    return false;
  }
  for (const part of parts) {
    if (part < 0 || part > 255) {
      return false;
    }
  }
  return true;
}

function isPrivate(parts) {
  if (parts[0] === 10) {
    return true;
  }
  if (parts[0] === 192 && parts[1] === 168) {
    return true;
  }
  if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) {
    return true;
  }
  return false;
}

function kindOf(address) {
  const parts = partsOf(address);
  if (!isValid(parts)) {
    return "not valid";
  }
  if (parts[0] === 127) {
    return "this computer";
  }
  if (isPrivate(parts)) {
    return "private";
  }
  return "public";
}

console.log(kindOf("192.168.1.20"));
console.log(kindOf("203.0.113.10"));`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'match',
      id: 'ip-match',
      title: 'Sort the Addresses',
      brief: 'Drop each address onto the kind of address it is.',
      difficulty: 1,
      xp: 90,
      hints: [
        'Each of the four numbers in an IPv4 address must be from 0 to 255.',
        'Private addresses start with 10, with 192.168, or with 172.16 up to 172.31.',
      ],
      targets: [
        { id: 'public', label: 'Public', detail: 'The whole internet can reach it' },
        { id: 'private', label: 'Private', detail: 'Only inside one home or office network' },
        { id: 'self', label: 'This computer', detail: 'Never leaves the machine' },
        { id: 'invalid', label: 'Not valid', detail: 'Not a real IPv4 address' },
      ],
      cards: [
        { id: 'c1', label: '192.168.0.12', targetId: 'private', wrongFeedback: 'Addresses that start with 192.168 are private. Homes use them all the time.' },
        { id: 'c2', label: '10.1.4.20', targetId: 'private', wrongFeedback: 'Addresses that start with 10 are private.' },
        { id: 'c3', label: '127.0.0.1', targetId: 'self', wrongFeedback: 'This address always means the computer you are using.' },
        { id: 'c4', label: '8.8.8.8', targetId: 'public', wrongFeedback: 'It is not in any private range, and every number is from 0 to 255. Anyone on the internet can reach it.' },
        { id: 'c5', label: '256.10.10.10', targetId: 'invalid', wrongFeedback: 'Each number in an IPv4 address goes up to 255. 256 is too big.' },
        { id: 'c6', label: '192.168.1', targetId: 'invalid', wrongFeedback: 'An IPv4 address has exactly four numbers. This one has only three.' },
        { id: 'c7', label: '172.20.3.9', targetId: 'private', wrongFeedback: 'Addresses from 172.16 up to 172.31 are private too.' },
        { id: 'c8', label: '151.101.1.69', targetId: 'public', wrongFeedback: 'It is not in a private range, and every number is from 0 to 255.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'ip-check',
      title: 'Addresses and Hops',
      brief: 'Show how addresses guide data across the internet.',
      difficulty: 2,
      xp: 90,
      passThreshold: 0.8,
      hints: [
        'Private addresses only mean something inside one network.',
        'A router only picks the next hop. It reads the "to" address to decide.',
      ],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'Your laptop\'s address is 192.168.1.20. A friend in another city types that address into their browser. What happens?',
          options: [
            { id: 'a', text: 'They reach your laptop.', feedback: 'This is a private address. It only works inside your home network.' },
            { id: 'b', text: 'They do not reach your laptop. On their side, 192.168.1.20 means a device in their own network, if there is one.' },
            { id: 'c', text: 'They reach your home router.', feedback: 'Your router is reached through your public address, not this one.' },
          ],
          correct: ['b'],
          explanation: 'Millions of homes reuse the same private addresses. They only mean something inside one network.',
        },
        {
          id: 'q2', type: 'choice', style: 'concept',
          prompt: 'Which of these is a valid IPv4 address?',
          options: [
            { id: 'a', text: '192.168.300.1', feedback: '300 is too big. Each number goes up to 255.' },
            { id: 'b', text: '10.20.30.40' },
            { id: 'c', text: '1.2.3', feedback: 'An IPv4 address needs exactly four numbers.' },
            { id: 'd', text: '2001:db8::1', feedback: 'This is a real address, but it is IPv6, not IPv4.' },
          ],
          correct: ['b'],
          explanation: 'IPv4 is four numbers from 0 to 255, joined by dots.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'A big file is sent across the internet. How does it travel?',
          options: [
            { id: 'a', text: 'In one piece, along one cable, straight to the server.', feedback: 'Big data is cut into small packets, which hop from router to router.' },
            { id: 'b', text: 'Cut into packets. Each one carries the "to" address, and routers pass it on hop by hop.' },
            { id: 'c', text: 'The first router works out the whole route, then sends the file along it.', feedback: 'No router knows the whole route. Each one only picks a good next step.' },
          ],
          correct: ['b'],
          explanation: 'Packets are small, and each one finds its own way. The server puts them back together.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept',
          prompt: 'You are building a website on your laptop. The address bar shows `127.0.0.1`. What does that address mean?',
          options: [
            { id: 'a', text: 'A server at your internet provider', feedback: 'Messages to this address never leave your machine.' },
            { id: 'b', text: 'Your own laptop' },
            { id: 'c', text: 'The very first address on the internet', feedback: 'It is a special address. It always points back to the computer you are using.' },
          ],
          correct: ['b'],
          explanation: '127.0.0.1, also called localhost, always means "this computer".',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'Your home has a laptop, a phone and a TV. A website notes where each request comes from. Which address does it see for all three?',
          options: [
            { id: 'a', text: 'Three different private addresses', feedback: 'Private addresses never leave your home. The router swaps them.' },
            { id: 'b', text: 'Your home\'s one public address' },
            { id: 'c', text: '127.0.0.1', feedback: 'That address never leaves the machine at all.' },
          ],
          correct: ['b'],
          explanation: 'The router puts its public address on every packet going out. It remembers which device each one came from.',
        },
      ],
    },
  ],
  masteryRequires: ['ip-match', 'ip-check'],
};

/* ================================================================== */
/* web.dns                                                              */
/* ================================================================== */

const dns: Lesson = {
  estimatedMinutes: 45,
  objectives: [
    { id: 'o1', text: 'Explain how DNS turns a name like example.com into an IP address.' },
    { id: 'o2', text: 'Put the steps of a DNS lookup in order, from your computer to the site\'s own name server.' },
    { id: 'o3', text: 'Predict how long an old answer can stay in use after a site moves, using its TTL.' },
    { id: 'o4', text: 'Tell A, AAAA and CNAME records apart.' },
  ],
  newTerms: [
    { term: 'DNS', plain: 'The internet\'s address book. It turns a name like example.com into an IP address.', concept: 'dns' },
    { term: 'domain name', plain: 'The name of a site that people type, such as example.com.' },
    { term: 'resolver', plain: 'A server, usually run by your internet provider, that finds the answer for you. It asks the other servers on your behalf.' },
    { term: 'root server', plain: 'One of the servers at the very top of DNS. They know where to find the servers for .com, .org and every other ending.' },
    { term: 'name server', plain: 'A server that holds the address book entries for some names. Each site has name servers in charge of its names, often run by a DNS company.' },
    { term: 'cache', plain: 'A saved copy of an answer, kept close by. Using it is much faster than asking again.', concept: 'caching' },
    { term: 'TTL', plain: 'Short for "time to live". The number of seconds an answer may be kept and reused.' },
    { term: 'record', plain: 'One entry in DNS, such as "example.com has the address 203.0.113.10".' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'DNS is like looking up a phone number',
      intro: 'You remember your friends\' names, not their phone numbers. Your phone\'s contacts list does the matching. [[DNS]] does the same for websites.',
      pairs: [
        { icon: '🙋', everyday: 'You know the name "Ada"', idea: 'You type a [[domain name]], such as example.com' },
        { icon: '📒', everyday: 'Your own contacts list', idea: 'Saved answers, or a [[cache]], on your computer' },
        { icon: '☎️', everyday: 'A directory service that looks it up for you', idea: 'The [[resolver]], which asks around for you' },
        { icon: '🗂️', everyday: 'Big directories that send you to the right smaller one', idea: 'The [[root server|root servers]] and the .com servers, which point the way' },
        { icon: '📞', everyday: 'Ada\'s household, who confirm her number', idea: 'The site\'s own [[name server]], which gives the final answer' },
      ],
      limits: 'Your contacts list keeps a number for years. A DNS answer comes with a [[TTL]]. After that many seconds, the saved copy is deleted and the name is looked up again.',
    },
    {
      kind: 'text',
      heading: 'Names for people, numbers for computers',
      body: 'Computers find each other by [[IP address]]. People would rather type `example.com` than `203.0.113.10`.\n\nSo before your browser can connect, it asks [[DNS]]: what is the address for this name? Only then can the first packet be sent.',
    },
    {
      kind: 'sequence',
      heading: 'Looking up a name for the first time',
      intro: 'Nobody has asked about shop.example.com lately, so nothing is saved anywhere. Watch the resolver ask its way down.',
      lanes: [
        { id: 'pc', label: 'Your computer', icon: '💻', sub: 'with its saved answers' },
        { id: 'resolver', label: 'Resolver', icon: '☎️', sub: 'at your internet provider' },
        { id: 'root', label: 'Root server', icon: '🌐', sub: 'knows .com, .org …' },
        { id: 'com', label: '.com servers', icon: '🗂️', sub: 'know every .com name' },
        { id: 'ns', label: 'Site\'s name server', icon: '📒', sub: 'has the real entries' },
      ],
      steps: [
        { from: 'pc', label: 'Check saved answers', note: 'First, the browser and the computer check their own saved copies. Nothing is saved for this name.' },
        { from: 'pc', to: 'resolver', label: 'shop.example.com?', note: 'The computer asks the resolver. The resolver will do the rest of the work.' },
        { from: 'resolver', to: 'root', label: 'shop.example.com?', note: 'The resolver has nothing saved either. It starts at the top and asks a root server.' },
        { from: 'root', to: 'resolver', label: 'Ask the .com servers', note: 'The root server does not know the address. It only knows who looks after names ending in .com.' },
        { from: 'resolver', to: 'com', label: 'shop.example.com?', note: 'So the resolver asks a .com server.' },
        { from: 'com', to: 'resolver', label: 'Ask example.com\'s name server', note: 'The .com server knows which name server is in charge of example.com.' },
        { from: 'resolver', to: 'ns', label: 'shop.example.com?', note: 'The resolver asks that name server, which holds the real entries.' },
        { from: 'ns', to: 'resolver', label: '203.0.113.25, keep 300 s', tone: 'good', note: 'Here is the final answer, with a TTL of 300 seconds. It may be reused for five minutes.' },
        { from: 'resolver', to: 'pc', label: '203.0.113.25', tone: 'good', note: 'The resolver saves a copy and passes the answer on. Your computer saves one too. Now the browser can connect.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Saved copies make it fast',
      body: 'That trip took four questions. Doing it for every click would be slow. So every step keeps a [[cache]] of recent answers.\n\nThe next lookup for the same name usually stops at the first step, because your computer already knows.',
    },
    {
      kind: 'trace',
      heading: 'How long is a saved answer good?',
      intro: 'Every answer comes with a [[TTL]]: the number of seconds it may be reused. Here it is 300. The name is looked up at second 0. Then we ask at three later moments.',
      code: `const saved = { address: "203.0.113.25", savedAt: 0, ttl: 300 };

function canReuse(now) {
  const age = now - saved.savedAt;
  return age < saved.ttl;
}

console.log(canReuse(60));
console.log(canReuse(299));
console.log(canReuse(300));`,
      steps: [
        { line: 1, say: 'The answer is saved at second 0. It may be used for 300 seconds.', vars: { savedAt: '0', ttl: '300' } },
        { line: 8, say: 'One minute later, somebody needs the address again.', vars: { savedAt: '0', ttl: '300' } },
        { line: 5, say: 'The copy is 60 seconds old. 60 is less than 300, so it can be reused. Nobody else is asked.', vars: { ttl: '300', now: '60', age: '60' }, out: 'true' },
        { line: 9, say: 'The same question at second 299.', vars: { savedAt: '0', ttl: '300' } },
        { line: 5, say: '299 is still less than 300. This is the last second in which the copy is good.', vars: { ttl: '300', now: '299', age: '299' }, out: 'true' },
        { line: 10, say: 'And at second 300.', vars: { savedAt: '0', ttl: '300' } },
        { line: 5, say: '300 is not less than 300. The copy is too old, so the name is looked up again.', vars: { ttl: '300', now: '300', age: '300' }, out: 'false' },
      ],
    },
    {
      kind: 'text',
      heading: 'What the entries look like',
      body: 'Each entry in DNS is a [[record]]. It has a name, a kind and a value. Three kinds matter here:\n\n- **A**: this name has this IPv4 address.\n- **AAAA**: this name has this IPv6 address.\n- **CNAME**: this name is another name for that one. Look that one up instead.',
    },
    {
      kind: 'code',
      heading: 'A few DNS records',
      language: 'text',
      code: 'example.com         A      203.0.113.10    TTL 3600\nexample.com         AAAA   2001:db8::10    TTL 3600\nwww.example.com     CNAME  example.com     TTL 3600\nshop.example.com    A      203.0.113.25    TTL 300',
      caption: 'Line 3 is the interesting one. Somebody asks for www.example.com. The CNAME sends them to example.com, and its A record gives 203.0.113.10.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Changes are not instant',
      body: 'Say a site moves to a new server and changes its A record. Resolvers that saved the old answer keep using it until its TTL runs out.\n\nWith a TTL of 86400 seconds, that can be a whole day. So before a planned move, teams lower the TTL a day early.',
    },
    {
      kind: 'summary',
      points: [
        'DNS turns a name, such as example.com, into an IP address.',
        'A first lookup goes: resolver, then a root server, then the .com servers, then the site\'s own name server.',
        'Every step saves answers. The next lookup is usually answered from a saved copy.',
        'The TTL says how many seconds an answer may be reused. Old answers can linger until it runs out.',
        'A records give IPv4 addresses, AAAA records give IPv6 addresses, and CNAME points one name at another.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Expecting a DNS change to reach everyone at once.', why: 'Resolvers keep their saved copy until its TTL runs out.', fix: 'Lower the TTL well before a change. Afterwards, wait at least as long as the old TTL.' },
    { mistake: 'Thinking the root servers know every address.', why: 'They only know where the servers for each ending, such as .com, are.', fix: 'Remember the chain: root, then .com, then the site\'s own name server.' },
    { mistake: 'Blaming the website when its name cannot be found.', why: 'If DNS fails, the browser never even reaches the server.', fix: 'First check whether the name turns into an address. If it does not, the problem is in DNS.' },
  ],
  realWorld: [
    'When a big DNS company has an outage, many sites look "down" even though their servers are fine. Browsers simply cannot find their addresses.',
    'Before moving a shop to a new server, teams lower the TTL to a few minutes. After the move, they raise it again.',
    'Your home router often acts as a small resolver, with saved answers of its own.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'small-resolver',
      title: 'Build a Small Resolver',
      brief: 'Write a model of a resolver. It finds a name in a short list of records, follows a CNAME, and knows how long an answer is still good.',
      difficulty: 2,
      xp: 90,
      hints: [
        'Job 1: loop with `for (const record of records)`. When `record.name === name`, give back `record`. The `return null;` comes after the loop.',
        'Job 2: start with `const record = findRecord(name);`. If it is `null`, give back `null`. If its type is "A", give back `record.value`.',
        'For a CNAME, `record.value` is another name. So call `findRecord(record.value)` and give back the value of what you get.',
        'Job 3: the age is `now - saved.savedAt`. What is left is `saved.ttl` minus the age. If that is below 0, give back 0.',
      ],
      starterCode: `const records = [
  { name: "example.com", type: "A", value: "203.0.113.10" },
  { name: "www.example.com", type: "CNAME", value: "example.com" },
  { name: "shop.example.com", type: "A", value: "203.0.113.25" },
];

// 1. Give back the record with this name, or null when there is none.
function findRecord(name) {

}

// 2. Give back the address for this name, or null when there is no record.
//    An A record holds the address. A CNAME holds another name: look that one up.
function addressOf(name) {

}

// 3. How many seconds may this answer still be reused? Never give back less than 0.
//    saved looks like this: { savedAt: 100, ttl: 300 }
function secondsLeft(saved, now) {

}

console.log(addressOf("shop.example.com"));                   // 203.0.113.25
console.log(addressOf("www.example.com"));                    // 203.0.113.10
console.log(secondsLeft({ savedAt: 100, ttl: 300 }, 150));    // 250
`,
      tests: [
        givesBack('t1', 'findRecord("example.com")', { name: 'example.com', type: 'A', value: '203.0.113.10' }, 'findRecord("example.com") gives back the first record'),
        givesBack('t2', 'findRecord("nobody.example.com")', null),
        givesBack('t3', 'addressOf("shop.example.com")', '203.0.113.25'),
        givesBack('t4', 'addressOf("www.example.com")', '203.0.113.10'),
        givesBack('t5', 'addressOf("nobody.example.com")', null),
        givesBack('t6', 'secondsLeft({ savedAt: 100, ttl: 300 }, 150)', 250),
        givesBack('t7', 'secondsLeft({ savedAt: 100, ttl: 300 }, 900)', 0),
      ],
      solution: `const records = [
  { name: "example.com", type: "A", value: "203.0.113.10" },
  { name: "www.example.com", type: "CNAME", value: "example.com" },
  { name: "shop.example.com", type: "A", value: "203.0.113.25" },
];

function findRecord(name) {
  for (const record of records) {
    if (record.name === name) {
      return record;
    }
  }
  return null;
}

function addressOf(name) {
  const record = findRecord(name);
  if (record === null) {
    return null;
  }
  if (record.type === "A") {
    return record.value;
  }
  const other = findRecord(record.value);
  return other.value;
}

function secondsLeft(saved, now) {
  const age = now - saved.savedAt;
  const left = saved.ttl - age;
  if (left < 0) {
    return 0;
  }
  return left;
}

console.log(addressOf("shop.example.com"));
console.log(addressOf("www.example.com"));
console.log(secondsLeft({ savedAt: 100, ttl: 300 }, 150));`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'order',
      id: 'dns-order',
      title: 'Follow the Lookup',
      brief: 'Drag the steps into order. Nobody has looked up shop.example.com lately, so nothing is saved.',
      difficulty: 2,
      xp: 100,
      hints: [
        'The computer checks its own saved answers before it asks anyone.',
        'The resolver starts at the top: a root server.',
        'Root server, then the .com servers, then the site\'s own name server.',
      ],
      items: [
        { id: 'local', label: 'Computer checks its saved answers', detail: 'Nothing is saved for shop.example.com' },
        { id: 'ask', label: 'Computer asks the resolver', detail: '"What is the address of shop.example.com?"' },
        { id: 'root', label: 'Resolver asks a root server', detail: 'Reply: ask the .com servers' },
        { id: 'tld', label: 'Resolver asks a .com server', detail: 'Reply: ask example.com\'s name server' },
        { id: 'ns', label: 'Resolver asks the site\'s name server', detail: 'Reply: 203.0.113.25, keep it for 300 seconds' },
        { id: 'save', label: 'Resolver saves the answer and replies', detail: 'Your computer saves a copy too' },
        { id: 'connect', label: 'Browser connects to 203.0.113.25', detail: 'Now the first packet can be sent' },
      ],
      orderingRules: [
        { before: 'local', after: 'ask', reason: 'Asking costs time. The computer first checks whether it already knows the answer.' },
        { before: 'ask', after: 'root', reason: 'The resolver only starts searching once your computer has asked it.' },
        { before: 'root', after: 'tld', reason: 'The resolver learns where the .com servers are from the root server.' },
        { before: 'tld', after: 'ns', reason: 'The .com server is what tells the resolver which name server to ask.' },
        { before: 'ns', after: 'save', reason: 'The resolver can only save and pass on an answer once it has one.' },
        { before: 'save', after: 'connect', reason: 'The browser needs the address before it can connect to anything.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'dns-check',
      title: 'Address Book Detective',
      brief: 'Use what you know about DNS to explain real problems.',
      difficulty: 2,
      xp: 100,
      passThreshold: 0.8,
      hints: [
        'Saved answers are reused until their TTL runs out.',
        'Without an address, the browser cannot connect at all.',
      ],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'A shop moves to a new server at 10:00 and changes its A record. The old record had a TTL of 3600. At 10:20, some customers still reach the old server. Why?',
          options: [
            { id: 'a', text: 'Their resolvers saved the old answer, and may reuse it for up to an hour.' },
            { id: 'b', text: 'The new server is broken.', feedback: 'These customers never reach the new server. They are sent to the old address.' },
            { id: 'c', text: 'The root servers have not heard about the change yet.', feedback: 'Root servers never held the shop\'s address. They only point to the .com servers.' },
          ],
          correct: ['a'],
          explanation: 'A TTL of 3600 seconds lets a saved copy be used for an hour. A change reaches everyone only after the old copies run out.',
        },
        {
          id: 'q2', type: 'choice', style: 'concept',
          prompt: 'A resolver asks a root server about shop.example.com. What does the root server answer?',
          options: [
            { id: 'a', text: 'The address, 203.0.113.25', feedback: 'Root servers do not hold addresses for single sites.' },
            { id: 'b', text: 'Which servers to ask about names ending in .com' },
            { id: 'c', text: 'That the name does not exist', feedback: 'The name exists. The root server is just not the one that knows its address.' },
          ],
          correct: ['b'],
          explanation: 'Each step points one step closer: root, then .com, then the site\'s own name server.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading',
          prompt: 'Read these two records. Which IPv4 address will the browser use for www.example.com?',
          code: 'example.com         A      203.0.113.10\nwww.example.com     CNAME  example.com',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: '203.0.113.10' },
            { id: 'b', text: 'None: www.example.com has no address, so the lookup fails', feedback: 'A CNAME says "look up this other name instead". That other name has an A record.' },
            { id: 'c', text: 'example.com', feedback: 'That is a name, not an address. The browser needs a number to connect.' },
          ],
          correct: ['a'],
          explanation: 'The CNAME sends the lookup to example.com. Its A record gives 203.0.113.10.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'The browser says: "This site can\'t be reached. Server address not found." Which step failed?',
          options: [
            { id: 'a', text: 'The server crashed while it was answering.', feedback: 'The browser never got far enough to talk to the server.' },
            { id: 'b', text: 'DNS could not turn the name into an address.' },
            { id: 'c', text: 'The page was deleted from the site.', feedback: 'The server would report a missing page. Here, the server was never even found.' },
          ],
          correct: ['b'],
          explanation: '"Address not found" means the lookup failed. Without an address, there is nobody to connect to.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept',
          prompt: 'You open the same site twice within a minute. Why is the second lookup much faster?',
          options: [
            { id: 'a', text: 'Your computer kept a saved copy of the answer, so nobody else is asked.' },
            { id: 'b', text: 'The root servers remember you.', feedback: 'The root servers are not asked at all the second time.' },
            { id: 'c', text: 'DNS is only used the first time you ever visit a site.', feedback: 'DNS is used again whenever the saved answer has run out.' },
          ],
          correct: ['a'],
          explanation: 'Saved answers are reused until their TTL runs out. That is why most lookups take almost no time.',
        },
      ],
    },
  ],
  masteryRequires: ['dns-order', 'dns-check'],
};

/* ================================================================== */
/* web.tcp                                                              */
/* ================================================================== */

const tcp: Lesson = {
  estimatedMinutes: 45,
  objectives: [
    { id: 'o1', text: 'Explain how TCP makes delivery reliable and in order, even when packets are lost.' },
    { id: 'o2', text: 'Describe the three-step handshake: SYN, SYN-ACK and ACK.' },
    { id: 'o3', text: 'Use an IP address and a port to name one program on one computer.' },
  ],
  newTerms: [
    { term: 'TCP', plain: 'A way for two computers to hold a reliable conversation. It makes sure all the data arrives, in the right order.', concept: 'tcp' },
    { term: 'connection', plain: 'An agreement between two programs to keep talking. It is set up before any real data is sent.' },
    { term: 'handshake', plain: 'The short exchange of three messages that two computers use to agree to start talking.', concept: 'handshake' },
    { term: 'acknowledgement', plain: 'A short reply that says "I got everything up to piece number 3". Often shortened to ACK.' },
    { term: 'port', plain: 'A number that says which program on a computer the data is for, such as 443 for a secure web server.', concept: 'port' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'TCP is like posting a book in numbered parcels',
      intro: 'Imagine posting a whole book, one chapter per parcel. Some parcels arrive late, some out of order, and one gets lost. [[TCP]] makes sure the reader still gets the whole book, in order.',
      pairs: [
        { icon: '📞', everyday: 'A quick call first: "Ready?" "Yes, are you?" "Yes!"', idea: 'The [[handshake]]: both sides agree to start' },
        { icon: '📦', everyday: 'A number written on every parcel', idea: 'Every piece of data is numbered' },
        { icon: '📚', everyday: 'The reader puts the chapters in number order', idea: 'TCP puts pieces back in order before the program sees them' },
        { icon: '✅', everyday: 'The reader texts back "got parcels 1 to 3"', idea: 'An [[acknowledgement]], or ACK' },
        { icon: '🔁', everyday: 'No text about parcel 4, so it is posted again', idea: 'A lost piece is sent again' },
      ],
      limits: 'Parcels take days, but TCP pieces take a few thousandths of a second. And the post never slows down when it gets busy. TCP does: it sends less when the network is crowded.',
    },
    {
      kind: 'text',
      heading: 'Packets can get lost',
      body: 'The internet only does its best. Packets can arrive out of order, arrive twice, or never arrive at all. A busy router may simply drop one.\n\nFor a web page or a file, every byte matters. [[TCP]] adds the missing care: numbers on the pieces, replies and sending again. Packets and IP addresses still do the carrying underneath.\n\nA **byte** is the unit that sizes of data are counted in. One plain English letter takes one byte.',
    },
    {
      kind: 'text',
      heading: 'Starting a conversation: the handshake',
      body: 'Before any data is sent, the two sides set up a [[connection]] with a three-step [[handshake]]:\n\n- **SYN**: the browser says "let\'s talk".\n- **SYN-ACK**: the server says "I heard you, let\'s talk".\n- **ACK**: the browser says "I heard you too".\n\nNow both sides know the other can send and receive. It costs one trip there and back before the first real data moves.\n\nSYN is short for "synchronise": get in step with each other.',
    },
    {
      kind: 'sequence',
      heading: 'A connection, a lost piece and a resend',
      intro: 'A browser connects to a server and sends a request in three pieces. Piece 2 gets lost on the way.',
      lanes: [
        { id: 'browser', label: 'Browser', icon: '💻', sub: '192.168.1.20' },
        { id: 'server', label: 'Server', icon: '🗄️', sub: '203.0.113.10, port 443' },
      ],
      steps: [
        { from: 'browser', to: 'server', label: 'SYN', note: 'The browser asks to start a connection with port 443 on the server.' },
        { from: 'server', to: 'browser', label: 'SYN-ACK', note: 'The server agrees, and confirms that it heard the browser.' },
        { from: 'browser', to: 'server', label: 'ACK', tone: 'good', note: 'The browser confirms too. The handshake is done, and the connection is open.' },
        { from: 'browser', to: 'server', label: 'piece 1', note: 'The request is sent in numbered pieces. Piece 1 arrives.' },
        { from: 'browser', to: 'server', label: 'piece 2', tone: 'bad', note: 'A busy router drops piece 2. It never arrives.' },
        { from: 'browser', to: 'server', label: 'piece 3', note: 'Piece 3 arrives. The server keeps it aside, because piece 2 is still missing.' },
        { from: 'server', to: 'browser', label: 'ACK: got up to 1', note: 'The server says it has everything up to piece 1. It says nothing about piece 2.' },
        { from: 'browser', to: 'server', label: 'piece 2, again', note: 'The browser sees that piece 2 was never confirmed. So it sends it again.' },
        { from: 'server', to: 'browser', label: 'ACK: got up to 3', tone: 'good', note: 'Now the server has pieces 1, 2 and 3, in order. Only now does the server program read the request.' },
      ],
    },
    {
      kind: 'trace',
      heading: 'How the receiver works out its ACK',
      intro: 'The same lost piece, seen from inside the server. It counts up from piece 1 and stops at the first gap.',
      code: `const arrived = [1, 3];

function gotUpTo() {
  let n = 0;
  while (arrived.includes(n + 1)) {
    n++;
  }
  return n;
}

console.log("ACK: got up to " + gotUpTo());
arrived.push(2);
console.log("ACK: got up to " + gotUpTo());`,
      steps: [
        { line: 1, say: 'Pieces 1 and 3 have arrived. Piece 2 got lost.', vars: { arrived: '[ 1, 3 ]' } },
        { line: 4, say: 'Start counting at 0.', vars: { arrived: '[ 1, 3 ]', n: '0' } },
        { line: 6, say: 'Is piece 1 in the list? Yes, so `n` becomes 1.', vars: { arrived: '[ 1, 3 ]', n: '1' } },
        { line: 5, say: 'Is piece 2 in the list? No. The loop ends at the gap, even though piece 3 is there.', vars: { arrived: '[ 1, 3 ]', n: '1' } },
        { line: 11, say: 'So the server can only confirm piece 1.', vars: { arrived: '[ 1, 3 ]' }, out: 'ACK: got up to 1' },
        { line: 12, say: 'The browser sends piece 2 again. This time it arrives, after piece 3.', vars: { arrived: '[ 1, 3, 2 ]' } },
        { line: 6, say: 'Count again. 1, 2 and 3 are all in the list now. The order in the list does not matter.', vars: { arrived: '[ 1, 3, 2 ]', n: '3' } },
        { line: 13, say: 'The gap is closed, and the server confirms everything up to 3.', vars: { arrived: '[ 1, 3, 2 ]' }, out: 'ACK: got up to 3' },
      ],
    },
    {
      kind: 'text',
      heading: 'Ports: which program gets the data',
      body: 'One computer runs many programs at once. An [[IP address]] gets data to the right computer. A [[port]] number gets it to the right program on that computer.\n\nSecure web servers listen on port 443, and plain ones on port 80. While building a site, people often use a port such as 3000.',
    },
    {
      kind: 'code',
      heading: 'An address plus a port',
      language: 'text',
      code: '203.0.113.10:443    the web server program on 203.0.113.10\n203.0.113.10:22     a different program on the same computer\n127.0.0.1:3000      a site you are building on your own laptop',
      caption: 'The IP address picks the computer. The port, after the colon, picks the program.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Reliable, but not instant',
      body: 'TCP never loses data without noticing. But waiting and resending takes time. On a bad network, a page loads slowly instead of loading with holes in it.\n\nThat is the deal TCP makes: correct first, fast second.',
    },
    {
      kind: 'summary',
      points: [
        'TCP turns packets that can get lost into a reliable, ordered flow of data.',
        'A three-step handshake (SYN, SYN-ACK, ACK) opens the connection before any data is sent.',
        'Pieces are numbered and confirmed with ACKs. A piece that is never confirmed is sent again.',
        'The IP address picks the computer. The port picks the program, such as 443 for a secure web server.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Thinking data goes straight through in one piece.', why: 'It is cut into pieces that can be lost, delayed or arrive out of order.', fix: 'Remember that TCP hides this from the program by numbering, confirming and resending.' },
    { mistake: 'Leaving out the port and expecting to reach the right program.', why: 'Many programs share one IP address. The port says which one should get the data.', fix: 'Use the right port, such as 443 for a secure web server or 3000 for your own test site.' },
    { mistake: 'Expecting a new connection to cost nothing.', why: 'The handshake needs a trip there and back before the first byte of real data.', fix: 'Reuse an open connection for many requests, instead of opening a new one each time.' },
  ],
  realWorld: [
    'On a weak mobile signal, pages load slowly but still correctly. TCP is quietly resending lost pieces.',
    'If two programs on one laptop both try to use port 3000, the second one cannot start. A port belongs to one program at a time.',
    'Video calls often skip TCP. A late piece of sound is useless, so it is better to skip it than to wait for it.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'numbered-pieces',
      title: 'Put the Pieces Together',
      brief: 'Write the receiving side of a small TCP model. Pieces arrive in any order, and one may be missing.',
      difficulty: 2,
      xp: 90,
      hints: [
        'Job 1: loop over the pieces. When `piece.number === number`, give back `piece`. After the loop, give back `null`.',
        'Job 2: start with `const missing = [];`. Count with `for (let n = 1; n <= howMany; n++)`, and push `n` when `findPiece(pieces, n)` is `null`.',
        'Job 3: start with `let text = "";`. Count from 1 in the same way, and add `findPiece(pieces, n).text` each round.',
      ],
      starterCode: `// Each piece looks like this: { number: 2, text: "lo " }

// 1. Give back the piece with this number, or null when it has not arrived.
function findPiece(pieces, number) {

}

// 2. Give back a list with the numbers that have not arrived.
//    howMany is how many pieces there should be. Their numbers start at 1.
function missingNumbers(pieces, howMany) {

}

// 3. All pieces are here, in any order. Join their texts in number order.
function joinPieces(pieces) {

}

const arrived = [
  { number: 3, text: "world" },
  { number: 1, text: "Hel" },
];
console.log(missingNumbers(arrived, 3));  // [ 2 ]

arrived.push({ number: 2, text: "lo " });  // sent again
console.log(joinPieces(arrived));          // Hello world
`,
      tests: [
        givesBack('t1', 'findPiece([{ number: 2, text: "b" }, { number: 1, text: "a" }], 1)', { number: 1, text: 'a' }, 'findPiece finds piece 1, although it arrived second'),
        givesBack('t2', 'findPiece([{ number: 2, text: "b" }], 7)', null, 'findPiece gives back null for a piece that has not arrived'),
        givesBack('t3', 'missingNumbers([{ number: 4, text: "d" }, { number: 1, text: "a" }], 4)', [2, 3], 'Pieces 4 and 1 of 4 are here, so 2 and 3 are missing'),
        givesBack('t4', 'missingNumbers([{ number: 2, text: "b" }, { number: 1, text: "a" }], 2)', [], 'Nothing is missing: an empty list'),
        givesBack('t5', 'joinPieces([{ number: 2, text: "lo " }, { number: 3, text: "world" }, { number: 1, text: "Hel" }])', 'Hello world', 'joinPieces puts "Hello world" together, in number order'),
      ],
      solution: `function findPiece(pieces, number) {
  for (const piece of pieces) {
    if (piece.number === number) {
      return piece;
    }
  }
  return null;
}

function missingNumbers(pieces, howMany) {
  const missing = [];
  for (let n = 1; n <= howMany; n++) {
    if (findPiece(pieces, n) === null) {
      missing.push(n);
    }
  }
  return missing;
}

function joinPieces(pieces) {
  let text = "";
  for (let n = 1; n <= pieces.length; n++) {
    text = text + findPiece(pieces, n).text;
  }
  return text;
}

const arrived = [
  { number: 3, text: "world" },
  { number: 1, text: "Hel" },
];
console.log(missingNumbers(arrived, 3));

arrived.push({ number: 2, text: "lo " });
console.log(joinPieces(arrived));`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'match',
      id: 'tcp-match',
      title: 'Who Does What?',
      brief: 'Drop each message or number onto the job it does.',
      difficulty: 2,
      xp: 90,
      hints: [
        'The handshake is SYN, then SYN-ACK, then ACK.',
        'In an address like 203.0.113.10:443, the number after the colon is the port.',
      ],
      targets: [
        { id: 'syn', label: 'SYN', detail: 'Asks to start a connection' },
        { id: 'synack', label: 'SYN-ACK', detail: 'Agrees, and confirms it heard' },
        { id: 'ack', label: 'ACK', detail: 'Confirms what has arrived' },
        { id: 'port', label: 'Port number', detail: 'Picks the program' },
        { id: 'resend', label: 'Resending', detail: 'Fixes a lost piece' },
      ],
      cards: [
        { id: 'c1', label: 'The browser\'s very first message to a server', targetId: 'syn', wrongFeedback: 'The very first message asks to start talking. Nothing has been heard yet.' },
        { id: 'c2', label: 'The server\'s reply: "yes, and I heard you"', targetId: 'synack', wrongFeedback: 'Agreeing and confirming in one message is the SYN-ACK.' },
        { id: 'c3', label: 'The last of the three handshake messages', targetId: 'ack', wrongFeedback: 'The browser confirms that it heard the server. That is a plain ACK.' },
        { id: 'c4', label: '"I have everything up to piece 7"', targetId: 'ack', wrongFeedback: 'Confirming what has arrived is the job of an ACK.' },
        { id: 'c5', label: 'The 443 in 203.0.113.10:443', targetId: 'port', wrongFeedback: 'The number after the colon picks the program on that computer.' },
        { id: 'c6', label: 'Piece 5 is sent a second time', targetId: 'resend', wrongFeedback: 'When a piece is never confirmed, it is sent again.' },
        { id: 'c7', label: 'Using 3000 instead of 80 to reach your test site', targetId: 'port', wrongFeedback: 'Choosing which program gets the data means choosing the port.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'tcp-check',
      title: 'Reliable Delivery',
      brief: 'Predict what TCP does when things go wrong on the network.',
      difficulty: 2,
      xp: 100,
      passThreshold: 0.8,
      hints: [
        'TCP only hands data to the program once every earlier piece has arrived.',
        'A piece that is never confirmed is sent again.',
      ],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'Pieces 1, 3 and 4 of a message arrive, but piece 2 is lost. What does the receiving program get?',
          options: [
            { id: 'a', text: 'Pieces 1, 3 and 4 straight away, with a gap.', feedback: 'TCP never hands over data with holes in it.' },
            { id: 'b', text: 'Piece 1 now. Pieces 2, 3 and 4 once piece 2 has been sent again and arrives.' },
            { id: 'c', text: 'An error, and the connection closes.', feedback: 'One lost piece is normal. TCP fixes it by resending.' },
          ],
          correct: ['b'],
          explanation: 'TCP keeps pieces 3 and 4 aside until the gap is filled. The program always gets the data complete and in order.',
        },
        {
          id: 'q2', type: 'choice', style: 'concept',
          prompt: 'In which order are the handshake messages sent?',
          options: [
            { id: 'a', text: 'SYN, then SYN-ACK, then ACK' },
            { id: 'b', text: 'ACK, then SYN, then SYN-ACK', feedback: 'Nothing can be confirmed before anything has been sent.' },
            { id: 'c', text: 'SYN, then ACK, then SYN-ACK', feedback: 'The server answers the SYN first, with SYN-ACK. The browser\'s ACK comes last.' },
          ],
          correct: ['a'],
          explanation: 'Ask (SYN), agree and confirm (SYN-ACK), confirm (ACK). Then data can flow both ways.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading',
          prompt: 'A laptop runs two programs. Which address reaches program A?',
          code: 'Laptop:     192.168.1.20\nProgram A:  listens on port 3000\nProgram B:  listens on port 8080',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: '192.168.1.20:3000' },
            { id: 'b', text: '192.168.1.20', feedback: 'Without a port, the laptop cannot tell which program the data is for.' },
            { id: 'c', text: '3000:192.168.1.20', feedback: 'The address comes first, then a colon, then the port.' },
          ],
          correct: ['a'],
          explanation: 'The IP address finds the laptop. The port after the colon finds program A.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'A page needs 20 separate requests. Why does reusing open connections save time, compared with opening a new connection for every request?',
          options: [
            { id: 'a', text: 'Each new connection needs its own handshake, which costs a trip there and back.' },
            { id: 'b', text: 'Servers only allow one connection per day.', feedback: 'Servers accept many connections. The cost is the waiting.' },
            { id: 'c', text: 'A port can only be used once.', feedback: 'Ports are not used up like that. The cost is the handshake.' },
          ],
          correct: ['a'],
          explanation: 'Every handshake is a trip there and back before any data moves. Reusing a connection skips it.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept',
          prompt: 'Select ALL the things TCP does.',
          options: [
            { id: 'a', text: 'Numbers each piece of data' },
            { id: 'b', text: 'Resends pieces that were never confirmed' },
            { id: 'c', text: 'Puts the pieces back in order' },
            { id: 'd', text: 'Makes the data private, so nobody in between can read it', feedback: 'TCP hides nothing. Keeping data private is a separate job, added on top.' },
            { id: 'e', text: 'Finds the IP address that belongs to a site\'s name', feedback: 'Finding the address for a name is a different job. It happens before TCP starts.' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: 'TCP\'s job is reliable, ordered delivery. Privacy and finding addresses are done by other parts.',
        },
      ],
    },
  ],
  masteryRequires: ['tcp-match', 'tcp-check'],
};

/* ================================================================== */
/* web.tls                                                              */
/* ================================================================== */

const tls: Lesson = {
  estimatedMinutes: 50,
  objectives: [
    { id: 'o1', text: 'Name the three things TLS gives a connection: privacy, no tampering, and proof of who the server is.' },
    { id: 'o2', text: 'Explain how a certificate lets the browser trust a server it has never met.' },
    { id: 'o3', text: 'Put the steps of a secure connection in order, from the TCP handshake to the first private request.' },
    { id: 'o4', text: 'Say what TLS does not protect you from.' },
  ],
  newTerms: [
    { term: 'TLS', plain: 'The layer that makes a connection private and proves who the server is. It is the "s" in https://, and most browsers show a padlock or a similar icon for it.', concept: 'tls' },
    { term: 'HTTPS', plain: 'Web pages sent over a TLS connection. Their addresses start with https://.', concept: 'tls' },
    { term: 'encryption', plain: 'Scrambling a message with a secret key, so only someone with the matching key can read it.' },
    { term: 'key', plain: 'A secret number used to scramble and unscramble messages.' },
    { term: 'certificate', plain: 'A signed card that proves a server owns its name, such as shop.example.com. The browser checks it before it trusts the connection.', concept: 'certificates' },
    { term: 'certificate authority', plain: 'A company that checks who owns a name, then signs certificates for it. Browsers come with a list of the ones they trust.', concept: 'certificates' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'TLS is like a passport check and a sealed envelope',
      intro: 'Sending data over plain TCP is like sending a postcard. Anyone who handles it can read it, or even change it. [[TLS]] makes it far safer.',
      pairs: [
        { icon: '🛂', everyday: 'Checking a passport before you talk business', idea: 'Checking the server\'s [[certificate]]' },
        { icon: '🏛️', everyday: 'The government that issued the passport', idea: 'A [[certificate authority]] that the browser already trusts' },
        { icon: '🔑', everyday: 'A secret code word only the two of you know', idea: 'A [[key]], agreed during the handshake' },
        { icon: '🔒', everyday: 'A locked box instead of a postcard', idea: '[[encryption]]: people in between see only scrambled data' },
        { icon: '🔏', everyday: 'A seal that shows if the envelope was opened', idea: 'A check that shows if anyone changed the message' },
      ],
      limits: 'A passport proves who someone is, not that they are honest. A certificate is the same. A harmful site can have a perfectly valid certificate for its own name.',
    },
    {
      kind: 'text',
      heading: 'Three jobs',
      body: '[[TLS]] adds three things to a [[TCP]] connection:\n\n- **Privacy**: people in between see only scrambled data.\n- **No tampering**: if anyone changes a message on the way, the other side notices.\n- **Identity**: the browser checks that it really is talking to shop.example.com, and not an impostor.\n\nWhen all three work, most browsers show a padlock or a similar icon. The address starts with `https://`. That is [[HTTPS]].',
    },
    {
      kind: 'trace',
      heading: 'Scrambling with a key',
      intro: 'Computers store letters as numbers. This model stores "HEY" as 8, 5, 25: the places of the letters in the alphabet. Its [[key]] is 7. Real [[encryption]] is far stronger, but the idea is the same.',
      code: `const key = 7;
const message = [8, 5, 25];

const scrambled = message.map((n) => n + key);
console.log(scrambled);

const readable = scrambled.map((n) => n - key);
console.log(readable);`,
      steps: [
        { line: 1, say: 'Both sides know the key. Nobody else does.', vars: { key: '7' } },
        { line: 2, say: 'The message "HEY", written as numbers.', vars: { key: '7', message: '[ 8, 5, 25 ]' } },
        { line: 4, say: 'The sender adds the key to every number.', vars: { key: '7', message: '[ 8, 5, 25 ]', scrambled: '[ 15, 12, 32 ]' } },
        { line: 5, say: 'This is what travels. People in between see these numbers, and they do not know the key.', vars: { key: '7', scrambled: '[ 15, 12, 32 ]' }, out: '[ 15, 12, 32 ]' },
        { line: 7, say: 'The receiver takes the same key away again.', vars: { key: '7', scrambled: '[ 15, 12, 32 ]', readable: '[ 8, 5, 25 ]' } },
        { line: 8, say: 'The message is back: 8, 5, 25, or "HEY".', vars: { key: '7', readable: '[ 8, 5, 25 ]' }, out: '[ 8, 5, 25 ]' },
      ],
    },
    {
      kind: 'text',
      heading: 'How both sides get the same key',
      body: 'The two sides have never met. If one simply sent the key, everybody in between could read it too.\n\nThink of paint. Both sides start with the same yellow, which anyone may see. Each one mixes in a secret colour of its own, and they swap the mixtures.\n\nThen each side adds its own secret colour to the mixture it received. Both end up with the same final colour. A watcher saw only the mixtures, and nobody can unmix paint.\n\nTLS does this with numbers. Here we call them key-making numbers.',
    },
    {
      kind: 'text',
      heading: 'How can the browser trust a stranger?',
      body: 'The browser has never met shop.example.com before. So the server shows a [[certificate]]: a card that says "this server owns shop.example.com".\n\nAnyone could make such a card. So it must be signed by a [[certificate authority]]. Your browser came with a list of authorities it trusts.\n\nThe browser asks three questions, and only trusts the server when every answer is yes:\n\n1. Is the signature from an authority on my list?\n2. Does the name match the one in the address bar?\n3. Is today within the dates on the card?',
    },
    {
      kind: 'sequence',
      heading: 'Opening a secure connection',
      intro: 'The TCP handshake has just finished. Now TLS sets up privacy before any request is sent. Someone on the café Wi-Fi is watching every packet.',
      lanes: [
        { id: 'browser', label: 'Browser', icon: '💻', sub: 'in a café' },
        { id: 'wifi', label: 'Café Wi-Fi', icon: '📶', sub: 'someone is watching' },
        { id: 'server', label: 'shop.example.com', icon: '🗄️', sub: '203.0.113.10, port 443' },
      ],
      steps: [
        { from: 'browser', to: 'server', label: 'Hello: ways I can scramble + key-making numbers', note: 'The browser says hello. It lists the ways of scrambling it knows, and sends a few key-making numbers.' },
        { from: 'server', to: 'browser', label: 'Hello + key-making numbers + certificate', note: 'The server picks one way and sends its own key-making numbers. It also sends its certificate for shop.example.com.' },
        { from: 'wifi', label: 'Sees the numbers, not the key', note: 'The watcher sees those numbers too. But clever maths makes it practically impossible to work out the key from them.' },
        { from: 'browser', label: 'Check the certificate', tone: 'good', note: 'Signed by a trusted authority? Right name? Within its dates? All three pass.' },
        { from: 'browser', to: 'server', label: 'Finish the key', note: 'From the swapped numbers, each side works out the same secret key. The key itself is never sent.' },
        { from: 'browser', to: 'server', label: 'Scrambled request', note: 'Now the request is scrambled with the key, and sent.' },
        { from: 'wifi', label: 'Sees only x7#Qp!2…', note: 'In between, only scrambled bytes are visible. The page, the password and the card number stay private.' },
        { from: 'server', to: 'browser', label: 'Scrambled answer', tone: 'good', note: 'The server unscrambles the request with the same key. Its answer is scrambled too.' },
      ],
    },
    {
      kind: 'code',
      heading: 'What the browser checks in a certificate',
      language: 'text',
      code: 'Issued to:     shop.example.com\nIssued by:     Example Trust Authority\nValid from:    1 March 2026\nValid until:   30 May 2026\nSignature:     made with the authority\'s secret key',
      caption: 'If the name is wrong, the dates are wrong, or the signature does not check out, the browser shows a full-page warning.',
    },
    {
      kind: 'code',
      heading: 'For the exercise: comparing dates as numbers',
      language: 'js',
      code: `// Year, month, day, written as one number:
const validUntil = 20260530;   // 30 May 2026
const today = 20260610;        // 10 June 2026

console.log(today > validUntil);   // true: the certificate has run out`,
      caption: 'Written this way, a later day is always a bigger number. So `<` and `>` can compare two dates.',
    },
    {
      kind: 'text',
      heading: 'What TLS does not do',
      body: 'TLS protects the trip, not the place you arrive at. A harmful site can get a valid certificate for its own name, such as shop-examp1e.com. The padlock only means "private, and really this name".\n\nSome things stay visible, too. People in between can still see which IP address you connect to. They can usually see the site\'s name as well, just not the pages or what you type.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Never click past a certificate warning',
      body: 'A warning page means the browser could not prove who the server is. Someone may be pretending to be the site. Clicking "continue anyway" gives up all of TLS\'s protection.',
    },
    {
      kind: 'summary',
      points: [
        'TLS gives a connection privacy, protection from changes, and proof of the server\'s identity.',
        'The server proves its name with a certificate, signed by an authority the browser already trusts.',
        'TLS starts after the TCP handshake. Both sides agree on a secret key without ever sending it.',
        'The padlock means "private, and really this name". It does not mean the site is honest.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Thinking the padlock means a site is safe to trust.', why: 'Harmful sites can get valid certificates for their own names.', fix: 'Check the name in the address bar. The padlock only proves that you reached that name.' },
    { mistake: 'Clicking past a certificate warning.', why: 'The browser could not prove who the server is, so someone may be in between.', fix: 'Stop. On your own site, fix the certificate. On anyone else\'s, go back.' },
    { mistake: 'Letting a certificate run out.', why: 'Certificates only last a limited time. After that, every browser shows a warning.', fix: 'Renew certificates automatically, well before they run out.' },
  ],
  realWorld: [
    'Wi-Fi in cafés and airports is shared with strangers. TLS is what keeps your passwords private there.',
    'Big sites have gone "down" for millions of people because a certificate ran out and nobody renewed it.',
    'Browsers now mark plain http:// pages as "Not secure", so almost every site uses TLS.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'certificate-check',
      title: 'Check a Certificate',
      brief: 'Write a model of the checks that a browser makes before it trusts a server. A real signature check needs a lot of maths. Here, a list of trusted names is enough.',
      difficulty: 2,
      xp: 80,
      hints: [
        'Check 2: `if (certificate.issuedTo !== siteName) { return "wrong name"; }`.',
        'Check 3: `trusted.includes(certificate.issuedBy)` is true when the signer is on the list. Put `!` in front to ask for the opposite.',
        'Check 4 joins two comparisons with `||`: today is before `validFrom`, or today is after `validUntil`.',
      ],
      starterCode: `// The authorities that our browser trusts:
const trusted = ["Example Trust Authority", "World Sign"];

// Gives back "fine", or what is wrong with the certificate.
// Dates are numbers: 20260530 is 30 May 2026.
function checkCertificate(certificate, siteName, today) {
  // 1. This check is finished. The server sent no certificate at all.
  if (certificate === null) {
    return "no certificate";
  }

  // 2. certificate.issuedTo is not the site's name: give back "wrong name".

  // 3. certificate.issuedBy is not in the trusted list: give back "unknown signer".

  // 4. today is before certificate.validFrom, or after certificate.validUntil:
  //    give back "wrong dates".

  return "fine";
}

const card = {
  issuedTo: "shop.example.com",
  issuedBy: "Example Trust Authority",
  validFrom: 20260301,
  validUntil: 20260530,
};
console.log(checkCertificate(card, "shop.example.com", 20260415));  // fine
console.log(checkCertificate(card, "bank.example.com", 20260415));  // wrong name
`,
      tests: [
        givesBack('t1', 'checkCertificate({ issuedTo: "a.example.com", issuedBy: "World Sign", validFrom: 20260301, validUntil: 20260530 }, "a.example.com", 20260415)', 'fine', 'Right name, trusted signer, right dates: "fine"'),
        givesBack('t2', 'checkCertificate({ issuedTo: "shop-examp1e.com", issuedBy: "World Sign", validFrom: 20260301, validUntil: 20260530 }, "shop-example.com", 20260415)', 'wrong name', 'The name differs by one character: "wrong name"'),
        givesBack('t3', 'checkCertificate({ issuedTo: "a.example.com", issuedBy: "Bob", validFrom: 20260301, validUntil: 20260530 }, "a.example.com", 20260415)', 'unknown signer', 'The signer, Bob, is not on the list: "unknown signer"'),
        givesBack('t4', 'checkCertificate({ issuedTo: "a.example.com", issuedBy: "World Sign", validFrom: 20260301, validUntil: 20260530 }, "a.example.com", 20260610)', 'wrong dates', 'It ran out 11 days ago: "wrong dates"'),
        givesBack('t5', 'checkCertificate({ issuedTo: "a.example.com", issuedBy: "World Sign", validFrom: 20260301, validUntil: 20260530 }, "a.example.com", 20260228)', 'wrong dates', 'It is not valid until tomorrow: "wrong dates"'),
        givesBack('t6', 'checkCertificate({ issuedTo: "a.example.com", issuedBy: "World Sign", validFrom: 20260301, validUntil: 20260530 }, "a.example.com", 20260530)', 'fine', 'On its very last day it is still "fine"'),
      ],
      solution: `const trusted = ["Example Trust Authority", "World Sign"];

function checkCertificate(certificate, siteName, today) {
  if (certificate === null) {
    return "no certificate";
  }
  if (certificate.issuedTo !== siteName) {
    return "wrong name";
  }
  if (!trusted.includes(certificate.issuedBy)) {
    return "unknown signer";
  }
  if (today < certificate.validFrom || today > certificate.validUntil) {
    return "wrong dates";
  }
  return "fine";
}

const card = {
  issuedTo: "shop.example.com",
  issuedBy: "Example Trust Authority",
  validFrom: 20260301,
  validUntil: 20260530,
};
console.log(checkCertificate(card, "shop.example.com", 20260415));
console.log(checkCertificate(card, "bank.example.com", 20260415));`,
      solutionAfterAttempts: 3,
    },
    {
      kind: 'order',
      id: 'tls-order',
      title: 'Build a Secure Connection',
      brief: 'Drag the steps into the order they happen when a browser opens https://shop.example.com.',
      difficulty: 3,
      xp: 110,
      hints: [
        'TLS works on top of a TCP connection, so that comes first.',
        'The browser can only check the certificate after the server has sent it.',
        'The request is sent last, once a key has been agreed.',
      ],
      items: [
        { id: 'tcp', label: 'TCP handshake', detail: 'SYN, SYN-ACK, ACK to port 443' },
        { id: 'hello', label: 'Browser says hello', detail: 'Ways of scrambling it knows, plus key-making numbers' },
        { id: 'cert', label: 'Server answers with its hello and certificate', detail: 'Its own key-making numbers, and a certificate for shop.example.com' },
        { id: 'check', label: 'Browser checks the certificate', detail: 'Trusted signer, right name, within its dates' },
        { id: 'keys', label: 'Both sides finish the key', detail: 'Worked out from the swapped numbers. The key itself is never sent.' },
        { id: 'request', label: 'Browser sends the private request', detail: 'Scrambled with the key' },
      ],
      orderingRules: [
        { before: 'tcp', after: 'hello', reason: 'TLS needs an open connection to talk over. The TCP handshake opens it.' },
        { before: 'hello', after: 'cert', reason: 'The server\'s hello, key-making numbers and certificate are its answer to the browser\'s hello.' },
        { before: 'cert', after: 'check', reason: 'The browser cannot check a certificate it has not received yet.' },
        { before: 'check', after: 'keys', reason: 'The browser only finishes setting up a key once it trusts the server. A key shared with an impostor would be useless.' },
        { before: 'keys', after: 'request', reason: 'The request must be scrambled, so the key has to exist first.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'tls-check',
      title: 'Padlock Problems',
      brief: 'Decide what TLS protects, and what it does not.',
      difficulty: 3,
      xp: 110,
      passThreshold: 0.8,
      hints: [
        'TLS has three jobs: privacy, no tampering, and identity.',
        'A certificate proves a name. It does not prove good intentions.',
      ],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'scenario',
          prompt: 'On café Wi-Fi, you sign in to https://bank.example.com. What can someone else on the Wi-Fi see?',
          options: [
            { id: 'a', text: 'Your password, because the Wi-Fi is shared', feedback: 'TLS scrambles everything you send, even on shared Wi-Fi.' },
            { id: 'b', text: 'Which IP address you connected to, but not your password or the pages' },
            { id: 'c', text: 'Nothing at all, not even which site you visit', feedback: 'The IP address, and usually the site\'s name, can still be seen.' },
          ],
          correct: ['b'],
          explanation: 'TLS hides what you send and receive. Where the packets go must stay visible, or they could not be delivered.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'shop-examp1e.com shows a padlock and has a valid certificate. What does that prove?',
          options: [
            { id: 'a', text: 'That it is the real Example shop.', feedback: 'Look closely: examp1e has the number 1. The certificate is for that lookalike name.' },
            { id: 'b', text: 'That the connection is private, and you really reached shop-examp1e.com.' },
            { id: 'c', text: 'That someone checked the site and found it honest.', feedback: 'Certificate authorities check who owns a name, not whether the owner is honest.' },
          ],
          correct: ['b'],
          explanation: 'The padlock means "private, and really this name". Always read the name itself.',
        },
        {
          id: 'q3', type: 'choice', style: 'concept',
          prompt: 'Why must a certificate be signed by a certificate authority?',
          options: [
            { id: 'a', text: 'Anyone can write a certificate. A signature from an authority the browser trusts is what makes it believable.' },
            { id: 'b', text: 'The signature makes the connection faster.', feedback: 'Signatures are about trust, not speed.' },
            { id: 'c', text: 'Browsers cannot read a certificate without a signature.', feedback: 'They can read it. They just should not believe it.' },
          ],
          correct: ['a'],
          explanation: 'The browser trusts a few authorities. An authority\'s signature passes that trust on to the server.',
        },
        {
          id: 'q4', type: 'choice', style: 'code-reading',
          prompt: 'Today is 10 June 2026. A browser opens https://shop.example.com and gets this certificate. What happens?',
          code: 'Issued to:     shop.example.com\nIssued by:     Example Trust Authority\nValid from:    1 March 2026\nValid until:   30 May 2026',
          codeLanguage: 'text',
          options: [
            { id: 'a', text: 'The page loads normally, as a secure page.', feedback: 'Check the dates. The certificate ran out on 30 May.' },
            { id: 'b', text: 'The browser shows a warning, because the certificate has run out.' },
            { id: 'c', text: 'The browser shows a warning, because the name does not match.', feedback: 'The name matches. The dates are the problem.' },
          ],
          correct: ['b'],
          explanation: 'A certificate is only trusted within its dates. This one ran out on 30 May.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept',
          prompt: 'Select ALL the jobs TLS does.',
          options: [
            { id: 'a', text: 'Keeps data private from people in between' },
            { id: 'b', text: 'Shows if a message was changed on the way' },
            { id: 'c', text: 'Proves that the server owns its name' },
            { id: 'd', text: 'Resends packets that were lost', feedback: 'That is TCP\'s job, underneath TLS.' },
            { id: 'e', text: 'Hides which IP address you connect to', feedback: 'The IP address must stay visible, or routers could not deliver the packets.' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: 'Privacy, no tampering and identity are the three jobs of TLS. TCP underneath handles lost packets.',
        },
      ],
    },
  ],
  masteryRequires: ['tls-order', 'tls-check'],
};

/** How the Web Works lessons, keyed by topic id. */
export const webNetworkLessons: Record<TopicId, Lesson> = {
  'web.ip-addresses': ipAddresses,
  'web.dns': dns,
  'web.tcp': tcp,
  'web.tls': tls,
};
