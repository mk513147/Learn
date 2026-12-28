import { describe, expect, it } from 'vitest';
import { runPage } from './pageKit';

/**
 * The DOM shim learners' page-lab scripts run against (public/sandbox.html).
 * Each test compares it with what a real browser does.
 */

describe('page DOM shim: reading HTML', () => {
  it('builds head and body like a browser, with implied end tags', async () => {
    const r = await runPage({ html: '<!doctype html><title>Hi</title><h1 id="t">Hello &amp; welcome</h1><ul><li>a<li>b</ul><p>one<p>two' });
    const d = r.page.document;
    expect(d.title).toBe('Hi');
    expect(d.head.children.map((e: { tagName: string }) => e.tagName)).toEqual(['TITLE']);
    expect(d.getElementById('t').textContent).toBe('Hello & welcome');
    expect(d.querySelectorAll('li').length).toBe(2);
    expect(d.querySelectorAll('p').length).toBe(2);
    expect(d.body.innerHTML).toBe('<h1 id="t">Hello &amp; welcome</h1><ul><li>a</li><li>b</li></ul><p>one</p><p>two</p>');
  });

  it('keeps an explicit html, head and body, their attributes, and raw text in style', async () => {
    const r = await runPage({ html: '<html lang="en"><head><style>p > a { color: red }</style></head><body class="x"><p>Hi</p></body></html>' });
    const d = r.page.document;
    expect(d.documentElement.getAttribute('lang')).toBe('en');
    expect(d.body.className).toBe('x');
    expect(d.querySelector('style').textContent).toBe('p > a { color: red }');
  });

  it('reads void elements, unquoted and empty attributes, and comments', async () => {
    const r = await runPage({ html: '<img src=cat.png alt="A cat"><input required type=email><!-- note --><br><p>after</p>' });
    const d = r.page.document;
    expect(d.querySelector('img').alt).toBe('A cat');
    expect(d.querySelector('input').required).toBe(true);
    expect(d.querySelector('input').type).toBe('email');
    expect(d.body.childNodes.some((n: { nodeType: number }) => n.nodeType === 8)).toBe(true);
    expect(d.querySelector('p').textContent).toBe('after');
  });
});

describe('page DOM shim: selectors', () => {
  const html = '<main><ul id="list"><li class="a">1</li><li class="b done">2</li><li>3</li><li><a href="/x" data-kind="ext">4</a></li></ul><p>x</p><p class="note">y</p></main>';
  it('supports the selectors the lessons teach', async () => {
    const r = await runPage({ html });
    const q = (s: string) => r.page.document.querySelectorAll(s).map((e: { textContent: string }) => e.textContent);
    expect(q('li.b')).toEqual(['2']);
    expect(q('#list > li:first-child')).toEqual(['1']);
    expect(q('li:nth-child(odd)')).toEqual(['1', '3']);
    expect(q('li:last-child a')).toEqual(['4']);
    expect(q('a[href^="/"]')).toEqual(['4']);
    expect(q('[data-kind="ext"]')).toEqual(['4']);
    expect(q('ul + p')).toEqual(['x']);
    expect(q('ul ~ p')).toEqual(['x', 'y']);
    expect(q('li:not(.a, .b)')).toEqual(['3', '4']);
    expect(q('li:has(a)')).toEqual(['4']);
    expect(q('p.note, li.a')).toEqual(['1', 'y']);
    expect(r.page.document.querySelector('a').closest('ul').id).toBe('list');
  });

  it('rejects broken selectors with a SyntaxError, like a browser', async () => {
    const r = await runPage({ html });
    expect(() => r.page.document.querySelector('li..a')).toThrow(/not a valid selector/);
    expect(() => r.page.document.querySelector('')).toThrow(/not a valid selector/);
  });
});

describe('page DOM shim: changing the page', () => {
  it('runs a script that edits text, classes, styles, attributes and adds elements', async () => {
    const r = await runPage({
      html: '<h1>Old</h1><ul></ul>',
      js: [
        'const h = document.querySelector("h1");',
        'h.textContent = "New";',
        'h.classList.add("big");',
        'h.style.backgroundColor = "gold";',
        'h.dataset.userId = "7";',
        'const li = document.createElement("li");',
        'li.textContent = "Milk";',
        'document.querySelector("ul").append(li);',
        'console.log(h, document.querySelectorAll("li").length);',
      ].join('\n'),
    }, [
      { assert: '$t.text("h1") === "New"' },
      { assert: '$t.q("h1").className === "big"' },
      { assert: '$t.attr("h1", "style") === "background-color: gold;"' },
      { assert: '$t.attr("h1", "data-user-id") === "7"' },
      { assert: '$t.count("ul > li") === 1' },
    ]);
    expect(r.error).toBeUndefined();
    expect(r.results).toEqual([true, true, true, true, true]);
    expect(r.logs).toEqual(['<h1 class="big" style="background-color: gold;" data-user-id="7"> 1']);
  });

  it('innerHTML reads and writes markup; textContent never makes elements', async () => {
    const r = await runPage({ html: '<div id="a"></div><div id="b"></div>', js: 'document.querySelector("#a").innerHTML = "<b>bold</b>";\ndocument.querySelector("#b").textContent = "<b>bold</b>";' });
    expect(r.page.document.querySelector('#a b').textContent).toBe('bold');
    expect(r.page.document.querySelector('#b b')).toBe(null);
    expect(r.page.document.querySelector('#b').innerHTML).toBe('&lt;b&gt;bold&lt;/b&gt;');
  });

  it('reports a missing element the way a browser does', async () => {
    const r = await runPage({ html: '<p>hi</p>', js: 'document.querySelector("#nope").textContent = "x";' });
    expect(r.error).toBe("TypeError: Cannot set properties of null (setting 'textContent')");
  });
});

describe('page DOM shim: events', () => {
  it('bubbles, captures, stops, and lets one listener handle many children', async () => {
    const r = await runPage({
      html: '<ul id="l"><li><button>A</button></li><li><button>B</button></li></ul>',
      js: [
        'const order = [];',
        'document.addEventListener("click", () => order.push("doc capture"), true);',
        'document.querySelector("#l").addEventListener("click", (e) => { order.push("ul " + e.target.textContent); });',
        'document.querySelector("li").addEventListener("click", (e) => { order.push("li"); e.stopPropagation(); });',
        'window.order = order;',
      ].join('\n'),
    }, [
      { assert: '($t.click("li button"), window.order.join(",") === "doc capture,li")' },
      { assert: '($t.click("li:last-child button"), window.order.slice(2).join(",") === "doc capture,ul B")' },
    ]);
    expect(r.results).toEqual([true, true]);
  });

  it('counts clicks with a counter button, and once listeners run once', async () => {
    const r = await runPage({
      html: '<button id="b">0</button>',
      js: 'let n = 0;\nconst b = document.getElementById("b");\nb.addEventListener("click", () => { n++; b.textContent = n; });\nb.addEventListener("click", () => console.log("first"), { once: true });',
    }, [{ assert: '($t.click("#b"), $t.click("#b"), $t.text("#b") === "2")' }]);
    expect(r.results).toEqual([true]);
    expect(r.logs).toEqual(['first']);
  });

  it('runs onclick attributes in the script\'s own scope', async () => {
    const r = await runPage({ html: '<button onclick="hello(this)">Hi</button>', js: 'function hello(b) { b.textContent = "Clicked"; }' }, [{ assert: '($t.click("button"), $t.text("button") === "Clicked")' }]);
    expect(r.results).toEqual([true]);
  });

  it('errors inside a listener are reported but the page keeps working', async () => {
    const r = await runPage({ html: '<button>x</button>', js: 'document.querySelector("button").addEventListener("click", () => { missing(); });' }, [{ assert: '($t.click("button"), true)' }]);
    expect(r.results).toEqual([true]);
    expect(r.asyncErrors).toEqual(['ReferenceError: missing is not defined']);
  });
});

describe('page DOM shim: forms', () => {
  const form = '<form id="f"><label for="n">Name</label><input id="n" name="name" required minlength="2"><label>Email <input name="email" type="email"></label><label><input type="checkbox" name="news" checked> News</label><button>Send</button></form><p id="out"></p>';

  it('a submit button sends the form; preventDefault keeps the page; FormData reads it', async () => {
    const r = await runPage({
      html: form,
      js: 'document.querySelector("#f").addEventListener("submit", (e) => {\n  e.preventDefault();\n  const data = new FormData(e.target);\n  document.querySelector("#out").textContent = data.get("name") + " " + data.get("news");\n});',
    }, [
      { assert: '($t.type("#n", "Ada"), $t.click("button"), $t.text("#out") === "Ada on")' },
      { assert: '$t.notices.length === 0' },
    ]);
    expect(r.results).toEqual([true, true]);
  });

  it('without preventDefault, the browser would leave the page', async () => {
    const r = await runPage({ html: form }, [{ assert: '($t.type("#n", "Ada"), $t.click("button"), $t.notices.some((n) => n.kind === "navigate"))' }]);
    expect(r.results).toEqual([true]);
  });

  it('blocks a form with invalid fields, firing invalid events and no submit', async () => {
    const r = await runPage({
      html: form,
      js: 'let sent = 0; window.sent = () => sent;\ndocument.querySelector("#f").addEventListener("submit", (e) => { e.preventDefault(); sent++; });',
    }, [
      { assert: '($t.click("button"), window.sent() === 0 && $t.notices[0].text === "Please fill out this field.")' },
      { assert: '($t.type("#n", "A"), $t.q("#n").validity.tooShort === true)' },
      { assert: '($t.type("[name=email]", "ada"), $t.q("[name=email]").validationMessage.includes("@"))' },
      { assert: '($t.type("#n", "Ada"), $t.type("[name=email]", "ada@example.com"), $t.click("button"), window.sent() === 1)' },
      { assert: '$t.q("form").checkValidity() === true && $t.all(":invalid").length === 0' },
    ]);
    expect(r.results).toEqual([true, true, true, true, true]);
  });

  it('clicking a label ticks its checkbox; setCustomValidity makes a field invalid', async () => {
    const r = await runPage({ html: form }, [
      { assert: '($t.click("label:last-of-type"), $t.q("[name=news]").checked === false)' },
      { assert: '($t.q("#n").setCustomValidity("Taken"), $t.q("#n").validationMessage === "Taken" && !$t.q("#n").checkValidity())' },
      { assert: '$t.q("form").elements.name === $t.q("#n") && $t.q("form").email === $t.q("[name=email]")' },
    ]);
    expect(r.results).toEqual([true, true, true]);
  });

  it('pressing Enter in a text field submits the form through its button', async () => {
    const r = await runPage({
      html: '<form><input name="q"><button>Go</button></form>',
      js: 'document.querySelector("form").addEventListener("submit", (e) => { e.preventDefault(); console.log("search", e.submitter.textContent); });',
    }, [{ assert: '($t.type("input", "cats"), $t.press("input", "Enter"), true)' }]);
    expect(r.results).toEqual([true]);
    expect(r.logs).toEqual(['search Go']);
  });
});

describe('page DOM shim: the preview copy', () => {
  it('snapshot gives plain data with live values, and preview events replay on the page', async () => {
    const r = await runPage({
      html: '<input id="i" value="a"><button>b</button>',
      js: 'document.querySelector("button").addEventListener("click", () => { document.querySelector("#i").value = "clicked"; });',
    });
    const snap = r.page.snapshot();
    expect(snap.body[0]).toEqual({ n: 'input', a: [['id', 'i'], ['value', 'a']], c: [], v: 'a' });
    r.page.fromPreview({ kind: 'click', path: [1] });
    expect(r.page.snapshot().body[0].v).toBe('clicked');
    expect(r.page.takeDirty()).toBe(true);
    r.page.fromPreview({ kind: 'input', path: [0], value: 'typed' });
    expect(r.page.document.querySelector('#i').value).toBe('typed');
  });

  it('timers update the page later', async () => {
    const r = await runPage({ html: '<p id="p">wait</p>', js: 'setTimeout(() => { document.querySelector("#p").textContent = "done"; }, 500);' }, [{ assert: '$t.text("#p") === "done"' }]);
    expect(r.results).toEqual([true]);
  });

  it('a script may declare top-level names that match page globals, as in a browser', async () => {
    const r = await runPage({ html: '<p id="p"></p>', js: 'const confirm = 1;\nlet prompt = 2;\nfunction alert() { return 3; }\ndocument.querySelector("#p").textContent = confirm + prompt + alert();' }, [{ assert: '$t.text("#p") === "6" && confirm === 1' }]);
    expect(r.error).toBeFalsy();
    expect(r.results).toEqual([true]);
  });
});

describe('page DOM shim: practice storage and checks that wait', () => {
  it('keeps text, and starts with what was saved before', async () => {
    const js = 'const seen = localStorage.getItem("a"); localStorage.setItem("n", 5); localStorage.removeItem("a");';
    const r = await runPage({ html: '', js }, [
      { assert: 'seen === "old" && localStorage.getItem("n") === "5" && localStorage.getItem("a") === null && window.localStorage.length === 1' },
      { assert: '(() => { try { localStorage.setItem("big", "x".repeat(100001)); return false; } catch (e) { return e.name === "QuotaExceededError"; } })()' },
    ], { a: 'old' });
    expect(r.messages).toEqual(['', '']);
  });

  it('a check may wait for timers and promises, and a promise that never settles fails', async () => {
    const js = 'const later = (v) => new Promise((done) => setTimeout(() => done(v), 700));';
    const r = await runPage({ html: '', js }, [
      { assert: '(async () => (await later(2)) === 2)()' },
      { assert: '(async () => { throw new Error("no luck"); })()' },
      { assert: 'new Promise(() => {})' },
      { assert: 'true' },
    ]);
    expect(r.results).toEqual([true, false, false, true]);
    expect(r.messages[1]).toBe('Error: no luck');
    expect(r.asyncErrors).toEqual([]);
  });

  it('reports a rejection that the page does not handle', async () => {
    const r = await runPage({ html: '', js: 'Promise.reject(new Error("lost"));' }, [{ assert: 'true' }]);
    expect(r.asyncErrors).toEqual(['Error: lost']);
  });
});
