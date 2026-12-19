import type { Lesson, TopicId } from '../types';

/**
 * How the Web Works: cookies, sessions, local & session storage, CORS.
 *
 * Written for complete beginners (docs/product/content-style-guide.md). Each
 * lesson only uses ideas from its own topic and its prerequisites; `npm test`
 * checks this, and runs every trace and code lab.
 *
 * Prerequisite chains worth knowing while editing:
 * - cookies and sessions sit on headers → HTTP → TCP. HTTP methods and TLS are
 *   NOT in the chain, so "GET" is avoided and "HTTPS" is a new word.
 * - web storage adds fund.objects (objects, but no functions, if or loops).
 * - CORS adds fund.functions, fund.conditionals and fund.objects for its lab,
 *   but not cookies, so "cookie" is a new word there.
 */

/* ================================================================== */
/* web.cookies                                                          */
/* ================================================================== */

const cookies: Lesson = {
  estimatedMinutes: 30,
  objectives: [
    { id: 'o1', text: 'Follow a cookie from the Set-Cookie header to every later request that carries it.' },
    { id: 'o2', text: 'Choose cookie settings such as Max-Age, Path and Secure for a given job.' },
    { id: 'o3', text: 'Explain why a sign-in cookie should be HttpOnly, Secure and SameSite.' },
    { id: 'o4', text: 'Decide which values are safe to keep in a cookie, and which the server must keep.' },
  ],
  newTerms: [
    { term: 'cookie', plain: 'A small named piece of text that a website asks the browser to keep. The browser sends it back with every request to that site.', concept: 'cookies' },
    { term: 'Set-Cookie', plain: 'The response header a server uses to ask the browser to keep a cookie.' },
    { term: 'attribute', plain: 'An extra setting written after a cookie\'s value, such as Max-Age=3600. It controls when and where the cookie is sent.' },
    { term: 'HTTPS', plain: 'The private, locked version of HTTP. Its addresses start with https://, and nobody in between can read the messages.', concept: 'tls' },
    { term: 'HttpOnly', plain: 'A cookie setting that hides the cookie from the page\'s own scripts. Only the browser and the server see it.' },
    { term: 'SameSite', plain: 'A cookie setting that says whether the cookie goes along with requests that other websites start.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A cookie is like a cloakroom ticket',
      intro: 'At a theatre you hand in your coat and get a numbered ticket. You show the ticket whenever you come back to the desk. Cookies work the same way.',
      pairs: [
        { icon: '🧥', everyday: 'Handing in your coat', idea: 'Your first visit to a website' },
        { icon: '🎫', everyday: 'The desk gives you a numbered ticket', idea: 'The server sends a [[Set-Cookie]] header' },
        { icon: '👛', everyday: 'You keep the ticket in your purse', idea: 'The browser stores the [[cookie]]' },
        { icon: '🙋', everyday: 'You show the ticket every time you return', idea: 'The browser adds a Cookie header to every request to that site' },
        { icon: '📅', everyday: 'The ticket only works at this theatre, and only tonight', idea: '[[attribute|Attributes]] limit where a cookie is sent, and for how long' },
      ],
      limits: 'A ticket is just a number. A cookie can hold any short text, and the person holding it can rewrite it. Also, the browser shows the cookie by itself, without asking you.',
    },
    {
      kind: 'text',
      heading: 'Why websites need cookies',
      body: 'Each request reaches the server on its own. By itself, the server cannot tell that two requests came from the same browser.\n\nA [[cookie]] fixes this. The server gives the browser a small piece of text. The browser sends it back with every later request to that site. Now the server can recognise you.\n\nEach cookie holds about 4 KB of text at most. Every cookie travels with every request, so keep them small.',
    },
    {
      kind: 'sequence',
      heading: 'A cookie is set, then sent back',
      intro: 'Step through one browser visiting a shop, then another site.',
      lanes: [
        { id: 'browser', label: 'Browser', icon: '🖥️', sub: 'your computer' },
        { id: 'shop', label: 'Shop server', icon: '🗄️', sub: 'shop.example' },
        { id: 'news', label: 'Another site', icon: '🌍', sub: 'news.example' },
      ],
      steps: [
        { from: 'browser', to: 'shop', label: 'Show me the shop', note: 'Your first visit. The browser has no cookies for this site yet, so the request carries none.' },
        { from: 'shop', to: 'browser', label: 'Set-Cookie: cart=17', note: 'The response includes a [[Set-Cookie]] header. It asks the browser to keep cart=17.' },
        { from: 'browser', label: 'Keeps the cart cookie', note: 'The browser files the cookie under shop.example, the site that sent it.' },
        { from: 'browser', to: 'shop', label: 'Cookie: cart=17', note: 'On the next request to the same site, the browser adds a Cookie header by itself.' },
        { from: 'shop', label: 'Finds basket 17', note: 'The server reads the cookie and knows which basket is yours.', tone: 'good' },
        { from: 'browser', to: 'news', label: 'Show me the news', note: 'A request to a different site carries no shop cookie. Each site only gets back its own cookies.' },
        { from: 'shop', to: 'browser', label: 'Set-Cookie: cart=17; Max-Age=0', note: 'To delete a cookie, the server sets it again with Max-Age=0. The browser deletes it.' },
      ],
    },
    {
      kind: 'code',
      heading: 'What the headers look like',
      language: 'http',
      code: '── response from shop.example ──\nHTTP/1.1 200 OK\nSet-Cookie: theme=dark; Max-Age=31536000; Path=/\nSet-Cookie: sid=7f3a9c0e2b; HttpOnly; Secure; SameSite=Lax; Path=/\n\n── every later request to shop.example ──\nHost: shop.example\nCookie: theme=dark; sid=7f3a9c0e2b',
      caption: 'One Set-Cookie header per cookie. The browser sends them all back in one Cookie header, split by semicolons. Max-Age is in seconds: 31536000 is one year.',
    },
    {
      kind: 'text',
      heading: 'Attributes: where, and for how long',
      body: 'After the value come [[attribute|attributes]]. They are instructions for the browser. The browser does not send them back.\n\n- **Max-Age** or **Expires**: how long to keep the cookie. Without either one, it is usually deleted when the browser closes.\n- **Path**: only send it for addresses under this path, such as /account. Path=/ means every address on the site.\n- **Domain**: also send it to sub-sites. Domain=shop.example covers pay.shop.example too.\n- **Secure**: only send it over [[HTTPS]], never over plain HTTP.',
    },
    {
      kind: 'text',
      heading: 'Keeping sign-in cookies safe',
      body: 'A sign-in cookie is as good as your password. Whoever holds it is you, as far as the server can tell. Two settings protect it.\n\n**[[HttpOnly]]** hides the cookie from scripts on the page. If an attacker sneaks their own script into the page, it still cannot read the cookie.\n\n**[[SameSite]]** decides whether the cookie goes along when another website starts the request. Imagine a page on evil.example that quietly sends a request to your bank. Without SameSite protection, a browser could attach your bank cookie.',
    },
    {
      kind: 'steps',
      heading: 'The three SameSite values',
      steps: [
        { title: 'Strict', detail: 'Never sent when another site starts the request, not even when you follow a link. You may arrive looking signed out.' },
        { title: 'Lax', detail: 'Sent when you follow a normal link to the site. Not sent with requests other sites start in the background, or when another site submits a form to it. Chrome and Edge treat a cookie with no SameSite as Lax. Other browsers may not, so always set it yourself.' },
        { title: 'None', detail: 'Always sent, even with requests that other sites start. The cookie must also be marked Secure.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Never trust what a cookie says',
      body: 'People can read and edit every cookie on their own computer. A cookie that says "admin=true" is a claim, not a fact. Keep the real facts on the server. Put only a long random id in the cookie.',
    },
    {
      kind: 'summary',
      points: [
        'A server sets a cookie with a Set-Cookie header. The browser sends it back in a Cookie header with every later request to that site.',
        'Attributes such as Max-Age, Path and Secure control how long a cookie lives and where it is sent.',
        'HttpOnly hides a cookie from page scripts. SameSite controls whether requests started by other sites carry it.',
        'People can read and change their own cookies. A cookie should hold an id, never a fact the server must trust.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Keeping a role or a price in a cookie, such as role=admin.', why: 'The user can edit their own cookies, and give themselves any role.', fix: 'Keep a long random id in the cookie. Look up the role on the server.' },
    { mistake: 'Leaving HttpOnly off a sign-in cookie.', why: 'Any script running on the page can read it and send it to an attacker.', fix: 'Mark sign-in cookies HttpOnly, Secure and SameSite=Lax (or Strict).' },
    { mistake: 'Putting lots of data into cookies.', why: 'Every cookie goes with every request to the site, which makes each request slower. Each one is also limited to about 4 KB.', fix: 'Keep cookies small. Keep large data on the server, and put only an id in the cookie.' },
  ],
  realWorld: [
    'The "Remember me" box on a sign-in form often just adds a Max-Age, so the cookie survives closing the browser.',
    'Cookie banners exist because laws require many sites to ask before they set cookies that follow you around.',
    'Browsers let you see and delete every cookie a site has set, in the site settings next to the address bar.',
  ],
  activities: [
    {
      kind: 'match',
      id: 'cookie-attributes',
      title: 'What Does Each Setting Do?',
      brief: 'Drop each wish onto the cookie setting that makes it happen.',
      difficulty: 2,
      xp: 100,
      hints: [
        'Ask: is this about how long, where it is sent, or who can see it?',
        'HttpOnly is about scripts on the page. Secure is about the connection.',
        'Strict is stricter than Lax: it does not even allow link clicks from other sites.',
      ],
      targets: [
        { id: 'maxage', label: 'Max-Age', detail: 'How long to keep it' },
        { id: 'path', label: 'Path', detail: 'Which addresses on the site' },
        { id: 'domain', label: 'Domain', detail: 'Which sites get it' },
        { id: 'secure', label: 'Secure', detail: 'Only over a private connection' },
        { id: 'httponly', label: 'HttpOnly', detail: 'Hidden from page scripts' },
        { id: 'strict', label: 'SameSite=Strict', detail: 'Never from other sites' },
        { id: 'lax', label: 'SameSite=Lax', detail: 'Only normal links from other sites' },
      ],
      cards: [
        { id: 'c1', label: 'Keep the chosen theme for a year, even after the browser closes', targetId: 'maxage', wrongFeedback: 'This is about how long the cookie lives.' },
        { id: 'c2', label: 'Delete the cookie right now', targetId: 'maxage', wrongFeedback: 'Setting how long to keep it to zero seconds deletes it.' },
        { id: 'c3', label: 'Only send the cookie for pages under /account', targetId: 'path', wrongFeedback: 'This limits which addresses on one site get the cookie.' },
        { id: 'c4', label: 'Also send it to pay.shop.example, not just shop.example', targetId: 'domain', wrongFeedback: 'This is about which sites, including sub-sites, get the cookie.' },
        { id: 'c5', label: 'Never send it over a connection that others could read', targetId: 'secure', wrongFeedback: 'This is about the connection, not about scripts or other sites.' },
        { id: 'c6', label: 'Scripts on the page must not be able to read it', targetId: 'httponly', wrongFeedback: 'This is about scripts inside the page itself.' },
        { id: 'c7', label: 'Never send it with a request another site starts, not even a link click', targetId: 'strict', wrongFeedback: '"Not even a link click" is the strictest setting.' },
        { id: 'c8', label: 'Send it when someone follows a link from another site, but not in the background', targetId: 'lax', wrongFeedback: 'Link clicks are allowed, background requests are not. That is the relaxed setting.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'cookies-check',
      title: 'Cookie Detective',
      brief: 'Read headers and decide what the browser does with each cookie.',
      difficulty: 2,
      xp: 100,
      passThreshold: 0.8,
      hints: ['Attributes are instructions for the browser. Only name=value pairs go back to the server.', 'Without Max-Age or Expires, a cookie lasts until the browser closes.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'shop.example sent this header. Later the browser asks for two pages: /help/returns and /basket. Which requests carry the lang cookie?',
          code: 'Set-Cookie: lang=fr; Path=/help',
          codeLanguage: 'http',
          options: [
            { id: 'a', text: 'Both of them', feedback: 'Path=/help limits the cookie to addresses that start with /help.' },
            { id: 'b', text: 'Only /help/returns' },
            { id: 'c', text: 'Only /basket', feedback: 'It is the other way round: /basket is outside /help.' },
            { id: 'd', text: 'Neither: the page must add it by hand', feedback: 'The browser adds cookies by itself.' },
          ],
          correct: ['b'],
          explanation: 'Path limits a cookie to addresses under that path. /help/returns is under /help, and /basket is not.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'A sign-in cookie has no HttpOnly. An attacker manages to run their own script on the page. What can go wrong?',
          options: [
            { id: 'a', text: 'The script reads the cookie and sends it to the attacker, who can then act as the user.' },
            { id: 'b', text: 'Nothing. Cookies are always hidden from scripts.', feedback: 'Only HttpOnly cookies are hidden. This one is not.' },
            { id: 'c', text: 'The cookie stops working.', feedback: 'It keeps working, for the attacker too.' },
          ],
          correct: ['a'],
          explanation: 'Without HttpOnly, any script on the page can read the cookie. Whoever holds a sign-in cookie is that user, as far as the server can tell.',
        },
        {
          id: 'q3', type: 'choice', style: 'concept',
          prompt: 'Select ALL the statements about cookies that are true.',
          options: [
            { id: 'a', text: 'The browser adds them to requests by itself.' },
            { id: 'b', text: 'Each site only gets its own cookies back.' },
            { id: 'c', text: 'People can see and change the cookies on their own computer.' },
            { id: 'd', text: 'A cookie can hold as much text as you like.', feedback: 'About 4 KB each, and every one travels with every request.' },
            { id: 'e', text: 'The browser sends attributes such as Max-Age back to the server.', feedback: 'Attributes are instructions for the browser. Only name=value pairs go back.' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: 'Cookies are sent automatically, only to their own site, and they are fully under the user\'s control. They are small, and only name=value pairs are sent back.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'A page on evil.example quietly sends a request to bank.example in the background. The bank\'s cookie has SameSite=Lax. Is the cookie attached?',
          options: [
            { id: 'a', text: 'No. Lax only sends it when the user follows a normal link to the bank.' },
            { id: 'b', text: 'Yes. The browser always sends a site\'s cookies to it.', feedback: 'That was true before SameSite. Lax stops background requests that other sites start.' },
            { id: 'c', text: 'Yes, because the request goes to bank.example.', feedback: 'The address is right, but another site started the request. That is what SameSite checks.' },
          ],
          correct: ['a'],
          explanation: 'SameSite looks at who started the request. With Lax, requests that other sites start in the background go without the cookie.',
        },
        {
          id: 'q5', type: 'choice', style: 'code-reading',
          prompt: 'This cookie has no Max-Age and no Expires. When is it deleted?',
          code: 'Set-Cookie: theme=dark',
          codeLanguage: 'http',
          options: [
            { id: 'a', text: 'When the browser closes' },
            { id: 'b', text: 'After one hour', feedback: 'There is no one-hour rule. Without Max-Age or Expires, it usually lasts until the browser closes.' },
            { id: 'c', text: 'Never', feedback: 'To keep it longer, the server must say how long, with Max-Age or Expires.' },
          ],
          correct: ['a'],
          explanation: 'A cookie without Max-Age or Expires usually lives only until the browser closes.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept',
          prompt: 'Which cookie value is safest for a server to rely on?',
          options: [
            { id: 'a', text: 'A long random id that the server looks up in its own records' },
            { id: 'b', text: 'role=admin', feedback: 'Anyone can edit their cookie to say this.' },
            { id: 'c', text: 'price=25', feedback: 'The user can change it to 0.01 before it is sent.' },
          ],
          correct: ['a'],
          explanation: 'An id means nothing by itself, and a long random one cannot be guessed. The real facts stay on the server.',
        },
      ],
    },
  ],
  masteryRequires: ['cookie-attributes', 'cookies-check'],
};

/* ================================================================== */
/* web.sessions                                                         */
/* ================================================================== */

const sessions: Lesson = {
  estimatedMinutes: 30,
  objectives: [
    { id: 'o1', text: 'Explain why a server needs sessions to remember who has signed in.' },
    { id: 'o2', text: 'Say what the browser keeps and what the server keeps for one session.' },
    { id: 'o3', text: 'Put the life of a session in order, from signing in to an old cookie being turned away.' },
    { id: 'o4', text: 'Choose when a server must end a session or make a new id.' },
  ],
  newTerms: [
    { term: 'stateless', plain: 'Each request stands on its own. The server keeps no memory of earlier requests, unless you build one.' },
    { term: 'session', plain: 'The server\'s record that a browser has signed in. It lasts for a while, then it ends.', concept: 'sessions' },
    { term: 'session id', plain: 'A long, random, unguessable name for one session. The browser keeps it in a cookie.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A session is like a hotel key card',
      intro: 'At a hotel you show your passport once, at the front desk. After that, a key card opens your door. Sessions work the same way.',
      pairs: [
        { icon: '🛂', everyday: 'Showing your passport at the front desk', idea: 'Signing in with your password' },
        { icon: '📒', everyday: 'The desk writes your room in its book', idea: 'The server creates a [[session]] record' },
        { icon: '💳', everyday: 'You get a key card with a code on it', idea: 'The browser gets a [[session id]] in a cookie' },
        { icon: '🚪', everyday: 'The card opens your door all week', idea: 'Each request shows the cookie, and the server looks up the record' },
        { icon: '⌛', everyday: 'At checkout, the desk cancels the card', idea: 'Signing out deletes the record, so the old id stops working' },
      ],
      limits: 'Hotel staff can see who holds a card. A server cannot see who sends a cookie. Anyone who steals the id becomes you, until the session ends.',
    },
    {
      kind: 'text',
      heading: 'Why the server needs a memory',
      body: 'HTTP is [[stateless]]. Every request arrives on its own, with no memory of the last one.\n\nYou cannot send your password with every click. That would be slow and risky. Instead, you prove who you are once, and the server remembers it for a while. That memory is a **[[session]]**.',
    },
    {
      kind: 'text',
      heading: 'What lives where',
      body: 'The browser keeps only the **[[session id]]**, inside a cookie. It is long and random, such as 7f3a9c0e2b. By itself, the id means nothing.\n\nThe server keeps the real record: who you are, and when the session ends. On each request, the server looks up the id in its own list.',
    },
    {
      kind: 'code',
      heading: 'The server\'s list of sessions',
      language: 'text',
      code: 'session id      user      ends at\n──────────────  ────────  ───────\n7f3a9c0e2b…     user 7    18:30\nc81d44e9a0…     user 12   19:05\n\nCookie in the browser:  sid=7f3a9c0e2b…',
      caption: 'The cookie only names a row. Everything that matters stays on the server, where the user cannot change it.',
    },
    {
      kind: 'sequence',
      heading: 'Signing in, using the site, signing out',
      intro: 'Follow one session from start to finish, then watch an old cookie fail.',
      lanes: [
        { id: 'browser', label: 'Browser', icon: '🖥️', sub: 'holds the cookie' },
        { id: 'server', label: 'Server', icon: '🗄️', sub: 'keeps the session list' },
      ],
      steps: [
        { from: 'browser', to: 'server', label: 'Sign in: ada + password', note: 'You sign in once. Only this request carries your password.' },
        { from: 'server', label: 'Creates session 7f3a…', note: 'The password is right. The server makes a new session with a fresh random id, and notes when it ends.' },
        { from: 'server', to: 'browser', label: 'Set-Cookie: sid=7f3a…; HttpOnly; Secure', note: 'The id goes to the browser in a cookie. HttpOnly keeps it away from page scripts.', tone: 'good' },
        { from: 'browser', to: 'server', label: 'Show my orders (Cookie: sid=7f3a…)', note: 'Every later request carries the cookie by itself.' },
        { from: 'server', to: 'browser', label: 'Your orders, user 7', note: 'The server finds 7f3a… in its list: this is user 7, and the session has not ended.', tone: 'good' },
        { from: 'browser', to: 'server', label: 'Sign out', note: 'You click Sign out.' },
        { from: 'server', label: 'Deletes session 7f3a…', note: 'The server removes the record. Clearing the cookie in the browser alone would not be enough.' },
        { from: 'browser', to: 'server', label: 'Old copy: sid=7f3a…', note: 'Someone tries the old id again, perhaps from a copied cookie.', tone: 'bad' },
        { from: 'server', to: 'browser', label: '401 Unauthorized', note: 'The id is not in the list any more. The server treats the request as not signed in.', tone: 'bad' },
      ],
    },
    {
      kind: 'text',
      heading: 'Ending a session',
      body: 'A session should not last forever. Servers end it in three ways:\n\n- **After a set time**, such as 30 minutes without a click, or 7 days at most.\n- **When you sign out**, by deleting the record on the server.\n- **When something important changes**, such as a new password. The server deletes every session for that user.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Make a new id at every sign-in',
      body: 'Never keep an id the browser had before signing in. An attacker could plant a known id in your browser, wait for you to sign in, then use it. Always create a fresh random id when someone signs in.',
    },
    {
      kind: 'summary',
      points: [
        'HTTP is stateless, so the server needs a way to remember who has signed in.',
        'A session is a record kept on the server. The browser holds only a long random session id, in a cookie.',
        'On each request, the server looks the id up. An unknown or ended session means "not signed in".',
        'Signing out must delete the record on the server. Every sign-in gets a fresh id.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Signing out by only deleting the cookie in the browser.', why: 'A copy of the cookie still works, because the server still has the record.', fix: 'Delete the session on the server when the user signs out.' },
    { mistake: 'Using a short or guessable session id, such as the user\'s number.', why: 'An attacker can try ids until one works, and take over that user.', fix: 'Use a long random id that cannot be guessed.' },
    { mistake: 'Letting sessions last forever.', why: 'A stolen or forgotten cookie keeps working for months.', fix: 'Give every session an end time. End it early when the password changes.' },
  ],
  realWorld: [
    'Banks often end a session after a few quiet minutes, then show "You have been signed out".',
    'Many sites list your signed-in devices and let you sign each one out. Each row is one session on the server.',
    'Changing your password usually signs you out everywhere else, because the server deletes your other sessions.',
  ],
  activities: [
    {
      kind: 'order',
      id: 'session-order',
      title: 'Follow a Session',
      brief: 'Drag the steps into the order they happen, from signing in to an old cookie being turned away.',
      difficulty: 2,
      xp: 100,
      hints: [
        'The password travels once, at the very start.',
        'The server needs the session before it can send its id.',
        'An old cookie only fails after its session is deleted.',
      ],
      items: [
        { id: 'signin', label: 'Browser sends the user name and password', detail: 'The only time the password travels' },
        { id: 'check', label: 'Server checks the password' },
        { id: 'create', label: 'Server creates a session with a new random id', detail: 'And notes when it ends' },
        { id: 'setcookie', label: 'Server replies with a Set-Cookie header holding the id', detail: 'HttpOnly and Secure' },
        { id: 'request', label: 'Browser sends a later request with the cookie', detail: 'It does this by itself' },
        { id: 'lookup', label: 'Server looks up the id and finds user 7' },
        { id: 'signout', label: 'Server deletes the session when the user signs out' },
        { id: 'reject', label: 'An old copy of the cookie gets 401', detail: 'The id is no longer in the list' },
      ],
      orderingRules: [
        { before: 'signin', after: 'check', reason: 'The server can only check a password after it arrives.' },
        { before: 'check', after: 'create', reason: 'A session is only created after the password turns out to be right.' },
        { before: 'create', after: 'setcookie', reason: 'The id must exist before it can be sent in a cookie.' },
        { before: 'setcookie', after: 'request', reason: 'The browser can only send a cookie it has been given.' },
        { before: 'request', after: 'lookup', reason: 'The server looks up the id that arrives in the request.' },
        { before: 'lookup', after: 'signout', reason: 'Signing out ends a session that is already in use.' },
        { before: 'signout', after: 'reject', reason: 'The old cookie fails because its session was deleted first.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'sessions-check',
      title: 'Session Sense',
      brief: 'Decide what the server should do with each session.',
      difficulty: 2,
      xp: 100,
      passThreshold: 0.8,
      hints: ['The record lives on the server. The browser only holds the id.', 'Ask: could someone change or guess this?'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'concept',
          prompt: 'Where is the session record kept, and what does the browser hold?',
          options: [
            { id: 'a', text: 'The server keeps the record. The browser holds only the session id.' },
            { id: 'b', text: 'The browser keeps the whole record in a cookie.', feedback: 'Then the user could edit it. The record stays on the server.' },
            { id: 'c', text: 'Both keep a full copy.', feedback: 'The browser needs only the id. Keeping the details on the server stops users changing them.' },
          ],
          correct: ['a'],
          explanation: 'The cookie carries only an id. The facts about the user stay on the server, out of the user\'s reach.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'A site signs users out by deleting the cookie in the browser. The server keeps the session. Someone copied the cookie earlier. What happens when they send the copy?',
          options: [
            { id: 'a', text: 'The copy still works, because the server still finds the session.' },
            { id: 'b', text: 'The copy stops working too.', feedback: 'The server never heard about the sign-out, so the id is still in its list.' },
            { id: 'c', text: 'The browser refuses to send the copy.', feedback: 'The copy can be sent from any browser.' },
          ],
          correct: ['a'],
          explanation: 'Only the server can truly end a session. Signing out must delete the record there.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'A site uses the user\'s number as the session id, such as sid=42. What is the problem?',
          options: [
            { id: 'a', text: 'Anyone can change it to sid=43 and become another user.' },
            { id: 'b', text: 'Numbers cannot be kept in cookies.', feedback: 'Cookies hold any short text, numbers included.' },
            { id: 'c', text: 'Nothing, as long as the cookie is HttpOnly.', feedback: 'HttpOnly stops page scripts reading it. It does not stop someone typing another number.' },
          ],
          correct: ['a'],
          explanation: 'A session id must be long and random, so nobody can guess another user\'s id.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept',
          prompt: 'Select ALL the moments when a server should end a session, or replace its id.',
          options: [
            { id: 'a', text: 'The user clicks Sign out' },
            { id: 'b', text: 'The user changes their password' },
            { id: 'c', text: 'The session has passed its end time' },
            { id: 'd', text: 'The user opens a second page on the same site', feedback: 'A second page uses the same session. Nothing needs to end.' },
            { id: 'e', text: 'The user signs in, so a fresh id is needed' },
          ],
          correct: ['a', 'b', 'c', 'e'],
          explanation: 'Sessions end on sign-out, at their end time and after a password change. Every sign-in gets a brand-new id.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario',
          prompt: 'A request arrives with a session id the server has never seen. What should the server do?',
          options: [
            { id: 'a', text: 'Treat the request as not signed in, for example by replying 401.' },
            { id: 'b', text: 'Create a new session with that id.', feedback: 'Then an attacker could choose the id. Fresh ids are made only by the server, at sign-in.' },
            { id: 'c', text: 'Trust it, because the browser sent it.', feedback: 'Anyone can send any cookie.' },
          ],
          correct: ['a'],
          explanation: 'An id that is not in the list proves nothing. The request is treated as coming from someone who has not signed in.',
        },
      ],
    },
  ],
  masteryRequires: ['session-order', 'sessions-check'],
};

/* ================================================================== */
/* web.web-storage                                                      */
/* ================================================================== */

const webStorage: Lesson = {
  estimatedMinutes: 30,
  objectives: [
    { id: 'o1', text: 'Save, read and remove text with localStorage and sessionStorage.' },
    { id: 'o2', text: 'Turn an object into JSON text before saving it, and back again after reading.' },
    { id: 'o3', text: 'Explain how long each kind of storage lasts, and which origin can see it.' },
    { id: 'o4', text: 'Decide what must never go into web storage, and where it belongs instead.' },
  ],
  newTerms: [
    { term: 'localStorage', plain: 'Storage in the browser for one site. It keeps text until the site\'s code, or the user, removes it.', concept: 'web-storage' },
    { term: 'sessionStorage', plain: 'Like localStorage, but it belongs to one tab. It is emptied when that tab closes.', concept: 'web-storage' },
    { term: 'key', plain: 'The name you save a value under, such as "theme".' },
    { term: 'origin', plain: 'The scheme, the name and the port of a site together, such as https://shop.example. Each origin gets its own storage.' },
    { term: 'JSON.stringify', plain: 'Turns a value, such as an object, into JSON text.' },
    { term: 'JSON.parse', plain: 'Turns JSON text back into a value, such as an object.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Web storage is like a notebook a shop leaves on your desk',
      intro: 'Imagine each shop you visit leaves a small notebook on your desk. Next time, it can read what it wrote. Web storage works the same way.',
      pairs: [
        { icon: '📓', everyday: 'A notebook the shop leaves on your desk', idea: '[[localStorage]]: text a site keeps in your browser' },
        { icon: '🏷️', everyday: 'Each page has a heading, such as "theme"', idea: 'A [[key]] names each saved value' },
        { icon: '🗒️', everyday: 'A sticky note that goes in the bin when you leave the room', idea: '[[sessionStorage]]: emptied when the tab closes' },
        { icon: '🏪', everyday: 'Every shop gets its own notebook', idea: 'Every [[origin]] gets its own storage' },
        { icon: '👀', everyday: 'Anyone at your desk can open the notebook', idea: 'Any script on the page can read the storage' },
      ],
      limits: 'A real notebook could hold drawings. Web storage holds only text, so other values must be turned into text first. And the shop never sees the notebook, unless its page reads it and sends it.',
    },
    {
      kind: 'text',
      heading: 'Storage that stays in the browser',
      body: 'Cookies travel to the server with every request. Sometimes you only need to remember something in the browser, such as a dark theme.\n\nThe browser gives each site two places for that: **[[localStorage]]** and **[[sessionStorage]]**. Each holds a few megabytes of text. Nothing in them is sent anywhere by itself.',
    },
    {
      kind: 'code',
      heading: 'Saving and reading a value',
      language: 'js',
      code: 'localStorage.setItem("theme", "dark");        // save text under the key "theme"\nconst theme = localStorage.getItem("theme");  // read it back: "dark"\nconsole.log(theme);\n\nlocalStorage.removeItem("theme");             // delete it\nconst gone = localStorage.getItem("theme");   // nothing there now: null\nconsole.log(gone);',
      caption: 'This code runs in a web page. sessionStorage has exactly the same commands.',
    },
    {
      kind: 'text',
      heading: 'Only text fits',
      body: 'Web storage keeps **text only**. If you save an object directly, the browser turns it into the useless text "[object Object]".\n\nSo turn the object into [[JSON]] text first, with [[JSON.stringify]]. After reading it back, turn the text into an object again with [[JSON.parse]].',
    },
    {
      kind: 'trace',
      heading: 'Turning an object into text and back',
      intro: 'Watch a settings object become text, then become an object again. `String(settings)` shows what saving an object directly would do.',
      code: 'const settings = { theme: "dark", fontSize: 14 };\nconst wrong = String(settings);\nconsole.log(wrong);\nconst text = JSON.stringify(settings);\nconsole.log(text);\nconsole.log(typeof text);\nconst back = JSON.parse(text);\nconsole.log(back.fontSize + 2);',
      steps: [
        { line: 1, say: 'Make a settings object with two properties.', vars: { settings: '{ theme: "dark", fontSize: 14 }' } },
        { line: 2, say: 'Turn the object into text the simple way. This is what saving it directly would do.', vars: { settings: '{ theme: "dark", fontSize: 14 }', wrong: '"[object Object]"' } },
        { line: 3, say: 'Print it. The theme and the size are gone: only "[object Object]" is left.', vars: { settings: '{ theme: "dark", fontSize: 14 }', wrong: '"[object Object]"' }, out: '[object Object]' },
        { line: 4, say: '`JSON.stringify` writes every property into the text.', vars: { settings: '{ theme: "dark", fontSize: 14 }', wrong: '"[object Object]"', text: '\'{"theme":"dark","fontSize":14}\'' } },
        { line: 5, say: 'Print the JSON text. This is what you would save.', vars: { settings: '{ theme: "dark", fontSize: 14 }', wrong: '"[object Object]"', text: '\'{"theme":"dark","fontSize":14}\'' }, out: '{"theme":"dark","fontSize":14}' },
        { line: 6, say: 'It really is text: `typeof` says "string".', vars: { settings: '{ theme: "dark", fontSize: 14 }', wrong: '"[object Object]"', text: '\'{"theme":"dark","fontSize":14}\'' }, out: 'string' },
        { line: 7, say: '`JSON.parse` reads the text and builds a new object from it.', vars: { settings: '{ theme: "dark", fontSize: 14 }', wrong: '"[object Object]"', text: '\'{"theme":"dark","fontSize":14}\'', back: '{ theme: "dark", fontSize: 14 }' } },
        { line: 8, say: 'The size is a number again, so 14 + 2 gives 16.', vars: { settings: '{ theme: "dark", fontSize: 14 }', wrong: '"[object Object]"', text: '\'{"theme":"dark","fontSize":14}\'', back: '{ theme: "dark", fontSize: 14 }' }, out: '16' },
      ],
    },
    {
      kind: 'text',
      heading: 'One storage per origin',
      body: 'Storage belongs to an [[origin]]: the scheme, the name and the port together. https://shop.example and https://blog.shop.example are different origins. Neither can see the other\'s storage.\n\nhttp://shop.example is a different origin too, because its scheme is different.',
    },
    {
      kind: 'sequence',
      heading: 'Who can see web storage?',
      intro: 'Follow a theme being saved, then see why a sign-in pass must never be kept there.',
      lanes: [
        { id: 'page', label: 'Page code', icon: '📜', sub: 'the site\'s own script' },
        { id: 'storage', label: 'localStorage', icon: '📓', sub: 'inside the browser' },
        { id: 'server', label: 'Server', icon: '🗄️', sub: 'shop.example' },
        { id: 'attacker', label: 'Attacker\'s script', icon: '😈', sub: 'sneaked into the page' },
      ],
      steps: [
        { from: 'page', to: 'storage', label: 'setItem("theme", "dark")', note: 'The page saves the chosen theme. Nothing goes to the server.' },
        { from: 'page', label: 'Next day: the page opens again', note: 'The browser was closed overnight. localStorage kept the text.' },
        { from: 'page', to: 'storage', label: 'getItem("theme")', note: 'The page asks for the saved theme.' },
        { from: 'storage', to: 'page', label: '"dark"', note: 'The text comes back, and the page draws itself dark.', tone: 'good' },
        { from: 'page', to: 'server', label: 'Show my orders', note: 'Requests carry cookies, but never web storage. The server cannot see the theme unless the page sends it.' },
        { from: 'attacker', to: 'storage', label: 'getItem("token")', note: 'Any script running on the page can read the storage. That includes one an attacker sneaked in.', tone: 'bad' },
        { from: 'storage', to: 'attacker', label: 'a sign-in pass', note: 'If a sign-in pass were kept here, the attacker now has it. That is why sign-in passes belong in HttpOnly cookies.', tone: 'bad' },
      ],
    },
    {
      kind: 'text',
      heading: 'Not for secrets',
      body: 'Any script running on the page can read web storage. That includes scripts from other companies, such as adverts. It also includes any script an attacker manages to sneak in.\n\nSo never keep a sign-in pass or a session id in localStorage. An HttpOnly cookie is safer, because page scripts cannot read it.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'localStorage or sessionStorage?',
      body: 'Use **localStorage** for choices that should last, such as a theme. Use **sessionStorage** for work in one tab, such as a half-filled form. Neither is right for anything secret.',
    },
    {
      kind: 'summary',
      points: [
        'localStorage keeps text until it is removed. sessionStorage keeps text for one tab, until the tab closes.',
        'Each origin (scheme, name and port) has its own storage. Nothing in it is sent to the server by itself.',
        'Storage holds text only. Use JSON.stringify before saving an object, and JSON.parse after reading it.',
        'Any script on the page can read it, so never keep a sign-in pass there. Use an HttpOnly cookie instead.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Saving an object directly with setItem.', why: 'It is saved as the text "[object Object]", and the data is lost.', fix: 'Save JSON.stringify(value). Use JSON.parse on the text when you read it back.' },
    { mistake: 'Keeping a sign-in pass in localStorage.', why: 'Any script on the page can read it and send it to an attacker.', fix: 'Keep sign-in passes in an HttpOnly, Secure cookie.' },
    { mistake: 'Expecting the server to see what is in localStorage.', why: 'Web storage never travels with requests. Only cookies are sent by themselves.', fix: 'If the server needs a value, the page must send it in a request.' },
  ],
  realWorld: [
    'Many sites remember your light or dark theme in localStorage, so the page looks right straight away.',
    'Some forms keep your typing in sessionStorage, so reloading the tab does not lose it.',
    'Security reviews treat a sign-in pass kept in localStorage as a serious risk.',
  ],
  activities: [
    {
      kind: 'match',
      id: 'storage-match',
      title: 'Where Should It Live?',
      brief: 'Drop each piece of data onto the best place to keep it.',
      difficulty: 2,
      xp: 100,
      hints: [
        'Is it secret? Then it does not belong in localStorage or sessionStorage.',
        'Should it outlast the tab? localStorage. Only this tab? sessionStorage.',
        'Facts the server must trust stay on the server.',
      ],
      targets: [
        { id: 'local', label: 'localStorage', detail: 'Stays until removed' },
        { id: 'session', label: 'sessionStorage', detail: 'One tab, until it closes' },
        { id: 'cookie', label: 'HttpOnly cookie', detail: 'Sent to the server, hidden from scripts' },
        { id: 'server', label: 'Only on the server', detail: 'The trusted copy stays there' },
      ],
      cards: [
        { id: 'c1', label: 'The user chose the dark theme', targetId: 'local', wrongFeedback: 'It should last after the browser closes, and it is not secret.' },
        { id: 'c2', label: 'A half-filled form in this tab, kept through a reload', targetId: 'session', wrongFeedback: 'It belongs to one tab, and it can go when the tab closes.' },
        { id: 'c3', label: 'The id that says who is signed in', targetId: 'cookie', wrongFeedback: 'It is secret, and the server needs it with every request. Scripts must not read it.' },
        { id: 'c4', label: 'The real price used at checkout', targetId: 'server', wrongFeedback: 'Prices must come from the server, where users cannot change them.' },
        { id: 'c5', label: 'Which help sections the user always likes open, on every visit', targetId: 'local', wrongFeedback: 'It is a harmless display choice that can last.' },
        { id: 'c6', label: 'Which step of a checkout this tab is on', targetId: 'session', wrongFeedback: 'It only matters in this tab, right now.' },
        { id: 'c7', label: 'Whether this user is allowed to see other people\'s orders', targetId: 'server', wrongFeedback: 'Anything the browser keeps can be changed. Permissions must be decided on the server.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'storage-check',
      title: 'Storage Check',
      brief: 'Predict what web storage keeps, and spot risky choices.',
      difficulty: 2,
      xp: 100,
      passThreshold: 0.8,
      hints: ['Web storage keeps text only.', 'Ask: which scripts can read this, and is it sent to the server?'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading',
          prompt: 'This runs in a web page. What text does `saved` hold afterwards?',
          code: 'const user = { name: "Ada" };\nlocalStorage.setItem("user", user);\nconst saved = localStorage.getItem("user");',
          options: [
            { id: 'a', text: '"[object Object]"' },
            { id: 'b', text: '{ name: "Ada" }', feedback: 'getItem always gives back text. The object was turned into text the simple way when it was saved.' },
            { id: 'c', text: '"Ada"', feedback: 'The name was not saved on its own. The whole object was turned into text.' },
            { id: 'd', text: 'null', feedback: 'Something was saved under the key "user", so getItem finds it.' },
          ],
          correct: ['a'],
          explanation: 'setItem turns any value into text. For an object, that text is "[object Object]", so the data is lost. Use JSON.stringify first.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario',
          prompt: 'A site keeps the user\'s sign-in pass in localStorage. An attacker takes over an advert script on the page. What can happen?',
          options: [
            { id: 'a', text: 'The script reads the pass and sends it away, so the attacker can act as the user.' },
            { id: 'b', text: 'Nothing. localStorage is private to the site\'s own code.', feedback: 'It is private to the origin. Every script running on the page counts as that origin.' },
            { id: 'c', text: 'The browser asks the user first.', feedback: 'Reading web storage needs no permission.' },
          ],
          correct: ['a'],
          explanation: 'Every script on the page can read web storage. Sign-in passes belong in HttpOnly cookies, which scripts cannot read.',
        },
        {
          id: 'q3', type: 'choice', style: 'concept',
          prompt: 'Select ALL the statements that are true.',
          options: [
            { id: 'a', text: 'sessionStorage is emptied when its tab closes.' },
            { id: 'b', text: 'localStorage is sent to the server with each request.', feedback: 'That is what cookies do. Web storage is never sent by itself.' },
            { id: 'c', text: 'https://shop.example and https://blog.shop.example have separate storage.' },
            { id: 'd', text: 'localStorage can keep numbers and objects just as they are.', feedback: 'It keeps text only. Other values are turned into text.' },
            { id: 'e', text: 'localStorage keeps its text after the browser restarts.' },
          ],
          correct: ['a', 'c', 'e'],
          explanation: 'localStorage lasts until removed, sessionStorage lasts for one tab, each origin has its own, and only text is kept.',
        },
        {
          id: 'q4', type: 'fill', style: 'fill-gap',
          prompt: 'Fill the gap so the cart is saved as JSON text, not as "[object Object]".',
          code: 'const cart = { items: 3 };\nlocalStorage.setItem("cart", ____(cart));',
          accept: ['JSON.stringify'],
          explanation: '`JSON.stringify(cart)` gives the text {"items":3}, which keeps all the data.',
        },
        {
          id: 'q5', type: 'choice', style: 'code-reading',
          prompt: 'The saved text is {"items":3}. Why does this print undefined?',
          code: 'const text = localStorage.getItem("cart");\nconsole.log(text.items);',
          options: [
            { id: 'a', text: 'getItem gives back text. It must be turned into an object with JSON.parse first.' },
            { id: 'b', text: 'localStorage forgot the cart.', feedback: 'The text is still there. It just is not an object yet.' },
            { id: 'c', text: 'Objects cannot have a property called items.', feedback: 'They can. The problem is that the value is still text.' },
          ],
          correct: ['a'],
          explanation: 'Text has no items property. `JSON.parse(text).items` gives 3.',
        },
      ],
    },
  ],
  masteryRequires: ['storage-match', 'storage-check'],
};

/* ================================================================== */
/* web.cors                                                             */
/* ================================================================== */

const cors: Lesson = {
  estimatedMinutes: 40,
  objectives: [
    { id: 'o1', text: 'Decide whether two addresses have the same origin.' },
    { id: 'o2', text: 'Explain what the same-origin policy protects, and who it protects.' },
    { id: 'o3', text: 'Read an Access-Control-Allow-Origin header and predict whether the page may read the answer.' },
    { id: 'o4', text: 'Explain when the browser sends a preflight, and why CORS is not protection for the server.' },
  ],
  newTerms: [
    { term: 'origin', plain: 'The scheme, the name and the port of a page\'s address together, such as https://shop.example.' },
    { term: 'same-origin policy', plain: 'The browser rule that a page may read answers only from its own origin, unless the other server says otherwise.', concept: 'cors' },
    { term: 'CORS', plain: 'Cross-Origin Resource Sharing: headers a server sends to tell the browser which other origins may read its answers.', concept: 'cors' },
    { term: 'preflight', plain: 'A small OPTIONS request the browser sends first, to ask whether the real request is allowed.', concept: 'cors' },
    { term: 'cookie', plain: 'A small piece of text the browser keeps for a site, and sends back with every request to it.', concept: 'cookies' },
    { term: 'Access-Control-Allow-Origin', plain: 'The response header that names the origin allowed to read the answer, or * for any origin.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'CORS is like a receptionist with a delivery note',
      intro: 'In an office building, a receptionist decides which parcels visitors may open. The browser does the same with answers from other sites.',
      pairs: [
        { icon: '🏢', everyday: 'Your own office building', idea: 'Your page\'s [[origin]]' },
        { icon: '🛎️', everyday: 'A receptionist guarding what visitors may open', idea: 'The browser, applying the [[same-origin policy]]' },
        { icon: '📦', everyday: 'A parcel from another company', idea: 'An answer from another origin' },
        { icon: '📋', everyday: 'The sender\'s note: "for the people at shop.example"', idea: 'The [[Access-Control-Allow-Origin]] header' },
        { icon: '☎️', everyday: 'Phoning ahead to ask: may I send this unusual kind of parcel?', idea: 'A [[preflight]] request before a risky one' },
      ],
      limits: 'A receptionist protects the building. [[CORS]] protects the user inside the browser, not the server. Programs outside a browser have no receptionist at all.',
    },
    {
      kind: 'text',
      heading: 'Why browsers block reading',
      body: 'You are signed in to your bank in one tab. In another tab, you open a page on evil.example. Its script asks your bank for your balance.\n\nThe browser could attach your bank [[cookie]]. Without a rule, the evil page could read your balance. The [[same-origin policy]] stops this: a page may only read answers from its own [[origin]].',
    },
    {
      kind: 'text',
      heading: 'What counts as the same origin',
      body: 'An origin has three parts: the scheme, the name and the port. All three must match. When no port is written, https means 443 and http means 80.\n\n- https://shop.example/help: **same** origin as https://shop.example. The path does not count.\n- http://shop.example: **different** scheme.\n- https://pay.shop.example: **different** name.\n- https://shop.example:8443: **different** port.',
    },
    {
      kind: 'code',
      heading: 'The server says who may read',
      language: 'http',
      code: '── request from a page on https://shop.example ──\nGET /prices/7 HTTP/1.1\nHost: prices.example\nOrigin: https://shop.example\n\n── response from prices.example ──\nHTTP/1.1 200 OK\nAccess-Control-Allow-Origin: https://shop.example\nContent-Type: application/json\n\n{"item": 7, "price": 25}',
      caption: 'The browser adds the Origin header by itself. The answer names shop.example, so the browser lets that page read it.',
    },
    {
      kind: 'text',
      heading: 'Asking first: the preflight',
      body: 'The browser asks first for any request a plain web form could never send. That means a method other than GET, HEAD and POST, such as PUT or DELETE. It also means a JSON body, or extra headers.\n\nA plain form POST gets no preflight, even though it can change data.\n\nFor the others, the browser sends a [[preflight]]: an OPTIONS request that describes the real one. Only if the server agrees does the browser send the real request.',
    },
    {
      kind: 'sequence',
      heading: 'A preflight, step by step',
      intro: 'A page on shop.example changes a price on prices.example, then tries something it was never allowed.',
      lanes: [
        { id: 'page', label: 'Page script', icon: '📄', sub: 'https://shop.example' },
        { id: 'browser', label: 'Browser', icon: '🛎️', sub: 'checks the rules' },
        { id: 'server', label: 'Server', icon: '🗄️', sub: 'https://prices.example' },
      ],
      steps: [
        { from: 'page', to: 'browser', label: 'PUT /prices/7 with JSON', note: 'The page wants to change a price on another origin. A PUT with JSON needs permission first.' },
        { from: 'browser', to: 'server', label: 'OPTIONS /prices/7', note: 'The browser sends a preflight. It names the origin, the method and the headers the real request will use.' },
        { from: 'server', to: 'browser', label: 'Allowed: shop.example may use PUT', note: 'The server replies with Access-Control headers. This origin may use PUT.', tone: 'good' },
        { from: 'browser', to: 'server', label: 'PUT /prices/7', note: 'The check passed, so the browser sends the real request.' },
        { from: 'server', to: 'browser', label: '200 OK, Allow-Origin: shop.example', note: 'The answer also carries Access-Control-Allow-Origin, so the page may read it.', tone: 'good' },
        { from: 'browser', to: 'page', label: 'Here is the answer', note: 'The browser hands the answer to the page.', tone: 'good' },
        { from: 'page', to: 'browser', label: 'DELETE /prices/7', note: 'Later, the page tries a DELETE. The server never allowed that.' },
        { from: 'browser', to: 'server', label: 'OPTIONS /prices/7', note: 'A plain web form could never send a DELETE, so the browser asks first again.' },
        { from: 'server', to: 'browser', label: 'Allowed: GET and PUT only', note: 'DELETE is not on the list. The browser stops here and never sends the DELETE. The page gets an error.', tone: 'bad' },
      ],
    },
    {
      kind: 'text',
      heading: 'Cookies and the star',
      body: 'The header can be * instead of a name. That means any origin may read the answer. This is fine for public data, such as a free weather feed.\n\nBut * is not allowed when the request carries cookies. Then the server must name the exact origin, and also send Access-Control-Allow-Credentials: true.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'CORS does not protect the server',
      body: 'The rules live in the browser. Programs outside a browser ignore them, and can send any request they like. The server must still check who is asking, and what they may do, on every request.',
    },
    {
      kind: 'summary',
      points: [
        'An origin is scheme, name and port. All three must match for two pages to share an origin.',
        'The same-origin policy lets a page read answers only from its own origin. It protects the user, inside the browser.',
        'A server allows other origins with Access-Control-Allow-Origin. Risky requests get an OPTIONS preflight first.',
        'CORS is not server security. Programs outside a browser ignore it, so the server must still check every request.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Thinking CORS protects the server from attackers.', why: 'Only browsers follow it. A program on any computer can send any request it likes.', fix: 'Check who is asking, and what they may do, on the server, for every request.' },
    { mistake: 'Answering every origin with Access-Control-Allow-Origin: * for private data.', why: 'Any site the user visits could read the answers.', fix: 'Name the exact origins that may read private data.' },
    { mistake: 'Trying to fix a CORS error in the page\'s own code.', why: 'The browser blocks the answer because of the server\'s headers. The page cannot change that.', fix: 'Change the headers the server sends. Or send the request from your own server instead.' },
  ],
  realWorld: [
    '"Blocked by CORS policy" is one of the most common errors people see when a page first talks to a new server.',
    'Public data services, such as free weather feeds, often reply with * so any site may read them.',
    'A preflight costs an extra round trip. Servers can send Access-Control-Max-Age so the browser remembers the answer for a while.',
  ],
  activities: [
    {
      kind: 'code',
      id: 'cors-lab',
      title: 'Be the Browser',
      brief: 'Write the two checks a browser makes before it lets a page read an answer from another server, with and without cookies.',
      difficulty: 3,
      xp: 160,
      hints: [
        'In sameOrigin, compare each part with `===`, and join the three checks with `&&`.',
        'In canRead, deal with cookies first: with cookies, you need allowOrigin === pageOrigin and allowCredentials === true.',
        'Without cookies, "*" or an exact match allows reading. A missing header is undefined, which never matches.',
      ],
      starterCode: '// 1. sameOrigin(a, b): a and b are origins, written as objects like\n//      { scheme: "https", host: "shop.example", port: 443 }\n//    Give back true only if the scheme, the host and the port all match.\nfunction sameOrigin(a, b) {\n  // your code here\n}\n\n// 2. canRead(pageOrigin, allowOrigin, withCookies, allowCredentials)\n//    pageOrigin: the page\'s origin as text, such as "https://shop.example".\n//    allowOrigin: the Access-Control-Allow-Origin header, or undefined if missing.\n//    withCookies: true if the request carried cookies.\n//    allowCredentials: true if the answer said Access-Control-Allow-Credentials: true.\n//    Give back true if the page may read the answer:\n//      - without cookies: "*" or an exact match with pageOrigin allows it\n//      - with cookies: it needs an exact match AND allowCredentials must be true\n//        ("*" never works with cookies)\n//      - anything else, or a missing header, blocks it\nfunction canRead(pageOrigin, allowOrigin, withCookies, allowCredentials) {\n  // your code here\n}\n\nconst shop = { scheme: "https", host: "shop.example", port: 443 };\nconst prices = { scheme: "https", host: "prices.example", port: 443 };\nconsole.log(sameOrigin(shop, prices));\nconsole.log(canRead("https://shop.example", "*", false, false));\n',
      tests: [
        { id: 't1', description: 'Two origins with the same scheme, host and port are the same', assert: 'sameOrigin({ scheme: "https", host: "shop.example", port: 443 }, { scheme: "https", host: "shop.example", port: 443 }) === true' },
        { id: 't2', description: 'A different scheme makes a different origin', assert: 'sameOrigin({ scheme: "http", host: "shop.example", port: 443 }, { scheme: "https", host: "shop.example", port: 443 }) === false' },
        { id: 't3', description: 'A different host, or a different port, makes a different origin', assert: 'sameOrigin({ scheme: "https", host: "shop.example", port: 443 }, { scheme: "https", host: "prices.example", port: 443 }) === false && sameOrigin({ scheme: "https", host: "shop.example", port: 443 }, { scheme: "https", host: "shop.example", port: 8443 }) === false' },
        { id: 't4', description: '"*" lets any page read the answer when no cookies are sent', assert: 'canRead("https://shop.example", "*", false, false) === true && canRead("https://blog.example", "*", false, false) === true' },
        { id: 't5', description: '"*" never works with cookies, even when credentials are allowed', assert: 'canRead("https://shop.example", "*", true, true) === false' },
        { id: 't6', description: 'Without cookies, an exact match allows reading, and another origin or a missing header blocks it', assert: 'canRead("https://shop.example", "https://shop.example", false, false) === true && canRead("https://evil.example", "https://shop.example", false, false) === false && canRead("https://shop.example", undefined, false, false) === false' },
        { id: 't7', description: 'With cookies, reading needs an exact match and allowCredentials set to true', assert: 'canRead("https://shop.example", "https://shop.example", true, true) === true && canRead("https://shop.example", "https://shop.example", true, false) === false && canRead("https://evil.example", "https://shop.example", true, true) === false' },
      ],
      solution: 'function sameOrigin(a, b) {\n  return a.scheme === b.scheme && a.host === b.host && a.port === b.port;\n}\n\nfunction canRead(pageOrigin, allowOrigin, withCookies, allowCredentials) {\n  if (withCookies === true) {\n    return allowOrigin === pageOrigin && allowCredentials === true;\n  }\n  return allowOrigin === "*" || allowOrigin === pageOrigin;\n}\n\nconst shop = { scheme: "https", host: "shop.example", port: 443 };\nconst prices = { scheme: "https", host: "prices.example", port: 443 };\nconsole.log(sameOrigin(shop, prices));\nconsole.log(canRead("https://shop.example", "*", false, false));\n',
      solutionAfterAttempts: 3,
    },
    {
      kind: 'quiz',
      id: 'cors-check',
      title: 'Origin Officer',
      brief: 'Decide what the browser allows, and what CORS can and cannot protect.',
      difficulty: 3,
      xp: 110,
      passThreshold: 0.8,
      hints: ['Scheme, name and port must all match. The path does not count.', 'CORS rules are followed by browsers only.'],
      questions: [
        {
          id: 'q1', type: 'choice', style: 'concept',
          prompt: 'Select ALL the addresses that have the same origin as https://shop.example.',
          options: [
            { id: 'a', text: 'https://shop.example/help/returns' },
            { id: 'b', text: 'http://shop.example', feedback: 'The scheme is different: http, not https.' },
            { id: 'c', text: 'https://shop.example:443/cart' },
            { id: 'd', text: 'https://pay.shop.example', feedback: 'A different name, even a sub-site, is a different origin.' },
            { id: 'e', text: 'https://shop.example:8443', feedback: 'A different port is a different origin.' },
          ],
          correct: ['a', 'c'],
          explanation: 'The path never counts. With no port written, https means 443, so :443 changes nothing. A different scheme, name or port is a different origin.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading',
          prompt: 'A page on https://blog.example asks prices.example for data, and the answer carries this header. What happens?',
          code: 'Access-Control-Allow-Origin: https://shop.example',
          codeLanguage: 'http',
          options: [
            { id: 'a', text: 'The request reaches the server, but the browser stops the page from reading the answer.' },
            { id: 'b', text: 'The server refuses to answer.', feedback: 'The server did answer. It is the browser that checks the header.' },
            { id: 'c', text: 'The page reads the answer normally.', feedback: 'The header names shop.example, not blog.example.' },
          ],
          correct: ['a'],
          explanation: 'A plain data request is sent first. Then the browser checks the header. The name does not match, so the page cannot read the answer.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario',
          prompt: 'A page on shop.example wants to send a DELETE request to prices.example. What does the browser do first?',
          options: [
            { id: 'a', text: 'It sends an OPTIONS preflight, asking whether DELETE from shop.example is allowed.' },
            { id: 'b', text: 'It sends the DELETE straight away.', feedback: 'A plain web form could never send a DELETE, so the browser asks first.' },
            { id: 'c', text: 'It refuses, because DELETE is never allowed between origins.', feedback: 'It is allowed if the server says so in its preflight answer.' },
          ],
          correct: ['a'],
          explanation: 'Any request a plain web form could never send gets a preflight, and DELETE is one of them. The real DELETE is only sent if the server allows it.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario',
          prompt: 'A team says: "Our server sends CORS headers, so attackers cannot call it." Is that right?',
          options: [
            { id: 'a', text: 'No. Only browsers follow CORS. Other programs can still send any request.' },
            { id: 'b', text: 'Yes. CORS blocks every unknown caller.', feedback: 'Only browsers check CORS. A program outside a browser ignores it.' },
            { id: 'c', text: 'Yes, as long as the header is not *.', feedback: 'The header value changes nothing for programs that ignore it.' },
          ],
          correct: ['a'],
          explanation: 'CORS protects users inside their browser. The server must still check who is asking on every request.',
        },
        {
          id: 'q5', type: 'choice', style: 'code-reading',
          prompt: 'A page asks for the user\'s private orders, and the request carries cookies. The answer carries this header. What happens?',
          code: 'Access-Control-Allow-Origin: *',
          codeLanguage: 'http',
          options: [
            { id: 'a', text: 'The browser blocks the page from reading it: * is not allowed when cookies are sent.' },
            { id: 'b', text: 'Any page can read the orders.', feedback: 'That is exactly what the rule prevents. With cookies, the server must name the exact origin.' },
            { id: 'c', text: 'The browser quietly drops the cookies and reads the answer.', feedback: 'It does not drop them. It blocks the page from reading the answer.' },
          ],
          correct: ['a'],
          explanation: 'With cookies, a star is refused. The server must name the exact origin and allow credentials.',
        },
      ],
    },
  ],
  masteryRequires: ['cors-lab', 'cors-check'],
};

/** How the Web Works lessons, keyed by topic id. */
export const webStateLessons: Record<TopicId, Lesson> = {
  'web.cookies': cookies,
  'web.sessions': sessions,
  'web.web-storage': webStorage,
  'web.cors': cors,
};
