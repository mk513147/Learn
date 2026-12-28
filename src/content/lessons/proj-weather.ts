import type { Lesson, PageActivity, PageFiles } from '../types';
import { checkLater, fail } from './proj-kit';

/**
 * Guided project 4: a weather page. The sandbox has no network, so page.js
 * holds a small practice server: its own `fetch`, declared as a function in the
 * learner's scope, answers with promises like the real one. Switches in the
 * preview make it slow, broken or unreachable.
 */

const HTML = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Weather</title>
    <link rel="stylesheet" href="styles.css">
  </head>
  <body>
    <main>
      <h1>Weather</h1>
      <form id="search">
        <label for="city">City</label>
        <input type="text" id="city" name="city" required>
        <button type="submit">Show weather</button>
      </form>
      <p id="status" role="status"></p>
      <section id="weather"></section>
    </main>
    <aside id="practice"></aside>
  </body>
</html>
`;

const CSS = `body { margin: 0; padding: 16px; background: #dbeafe; font-family: system-ui, sans-serif; color: #10233f; }
main, aside { max-width: 480px; margin: 0 auto 16px; padding: 20px; background: #ffffff; border-radius: 16px; }
h1 { margin: 0 0 12px; font-size: 24px; }
label { display: block; margin-bottom: 4px; font-weight: 600; }
input[type="text"] { box-sizing: border-box; width: 100%; padding: 8px; font: inherit; border: 1px solid #4a6286; border-radius: 8px; }
button { margin-top: 10px; padding: 8px 14px; font: inherit; color: #ffffff; background: #1d4ed8; border: 0; border-radius: 8px; cursor: pointer; }
#status { min-height: 1.5em; }
#weather { overflow-wrap: anywhere; }
#weather h2 { margin: 0; font-size: 28px; }
#weather ul { padding: 0; list-style: none; }
#weather li { padding: 6px 0; border-top: 1px solid #c3d2e8; }
aside { font-size: 14px; background: #f1f5f9; }
aside h2 { margin: 0 0 8px; font-size: 16px; }
aside label { margin: 4px 0; font-weight: 400; }
`;

const PAGE = `// page.js: a small practice server. The practice page cannot reach the internet,
// so this file brings its own fetch. It answers like the real one.
const practiceServer = {
  mode: 'works', // or 'slow', 'broken', 'offline'
  delay: 400, // milliseconds until an answer comes back
  requests: [], // every address that was asked for
  cities: {
    Oslo: [4, 'Light rain', 5],
    Cairo: [31, 'Sunny', 3],
    Tokyo: [18, 'Cloudy', 2],
    Nairobi: [23, 'Sunny', 4],
    'São Paulo': [26, 'Thunderstorm', 6],
    Lima: [19, 'Fog', 1], // Lima always answers five times slower
  },
};

function fetch(address) {
  function answer(status, data) {
    return {
      ok: status >= 200 && status < 300,
      status: status,
      json: async () => {
        // A broken server often sends a page for people, not JSON.
        if (data === null) throw new SyntaxError('Unexpected token < in JSON');
        return JSON.parse(JSON.stringify(data));
      },
    };
  }
  function weatherOf(name) {
    const [temperature, description, wind] = practiceServer.cities[name];
    const days = ['Tomorrow', 'In 2 days', 'In 3 days'].map((day, i) => ({ day: day, high: temperature + 2 - i, low: temperature - 5 - i }));
    return { city: name, temperature: temperature, description: description, wind: wind, days: days };
  }
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const mode = practiceServer.mode;
      const url = new URL(String(address), 'https://weather.example');
      const wanted = (url.searchParams.get('city') || '').trim().toLowerCase();
      const name = Object.keys(practiceServer.cities).find((c) => c.toLowerCase() === wanted);
      practiceServer.requests.push(String(address));
      setTimeout(() => {
        if (mode === 'offline') reject(new TypeError('Failed to fetch'));
        else if (mode === 'broken') resolve(answer(500, null));
        else if (url.pathname !== '/api/weather' || !name) resolve(answer(404, { error: 'not found' }));
        else resolve(answer(200, weatherOf(name)));
      }, practiceServer.delay * (mode === 'slow' ? 6 : 1) * (name === 'Lima' ? 5 : 1));
    }, 0);
  });
}

(function () {
  const area = document.querySelector('#practice');
  const title = document.createElement('h2');
  title.textContent = 'Practice server';
  const cities = document.createElement('p');
  cities.textContent = 'It knows: ' + Object.keys(practiceServer.cities).join(', ') + '.';
  area.append(title, cities);
  const modes = { works: 'It works', slow: 'It is very slow', broken: 'It has a problem (500)', offline: 'There is no connection' };
  for (const mode of Object.keys(modes)) {
    const label = document.createElement('label');
    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = 'mode';
    radio.checked = mode === practiceServer.mode;
    radio.addEventListener('change', () => { practiceServer.mode = mode; });
    label.append(radio, ' ' + modes[mode]);
    area.append(label);
  }
})();
`;

const JS1_START = `// Step 1: ask the server.
const form = document.querySelector('#search');
const statusLine = document.querySelector('#status');
const weatherArea = document.querySelector('#weather');

// Ask for /api/weather?city=Oslo, but with the city that comes in.
//   1. encodeURIComponent(city) makes the name safe for an address.
//   2. await fetch(address) gives you the response.
//   3. await response.json() gives you the data. Give it back.
async function loadWeather(city) {
}

// Ready-made for now: it shows the data just as it came.
async function search(city) {
  const weather = await loadWeather(city);
  weatherArea.textContent = JSON.stringify(weather);
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  search(form.elements.city.value.trim());
});
`;

const LOAD1 = `async function loadWeather(city) {
  const response = await fetch('/api/weather?city=' + encodeURIComponent(city));
  return await response.json();
}`;
const JS1_DONE = JS1_START.replace('async function loadWeather(city) {\n}', LOAD1);

const JS2_START = `${JS1_DONE}
// Step 2: show it to people.
// Empty weatherArea. Then add:
//   an h2 with the city
//   the temperature with °C, the description, and the wind in km/h
//   a ul with one li for each of weather.days: day, high and low
// Then use this function in search, instead of the line with JSON.stringify.
function showWeather(weather) {
}
`;

const JS2_DONE = `${JS1_DONE.replace('// Ready-made for now: it shows the data just as it came.\n', '').replace('  weatherArea.textContent = JSON.stringify(weather);', '  showWeather(weather);')}
// Step 2: show it to people.
function line(tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  return element;
}

function showWeather(weather) {
  weatherArea.textContent = '';
  const days = document.createElement('ul');
  for (const day of weather.days) {
    days.append(line('li', day.day + ': ' + day.low + ' to ' + day.high + ' °C'));
  }
  weatherArea.append(
    line('h2', weather.city),
    line('p', weather.temperature + ' °C, ' + weather.description),
    line('p', 'Wind: ' + weather.wind + ' km/h'),
    days,
  );
}
`;

const JS3_START = `${JS2_DONE}
// Step 3: while people wait.
// Change search. Before it asks the server:
//   statusLine says what is going on, and for which city
//   the old weather goes away
// When the weather is there, statusLine is empty again.
`;

const JS3_DONE = JS2_DONE.replace('  const weather = await loadWeather(city);\n  showWeather(weather);', `  statusLine.textContent = 'Loading the weather for ' + city + '…';
  weatherArea.textContent = '';
  const weather = await loadWeather(city);
  statusLine.textContent = '';
  showWeather(weather);`);

const JS4_START = `${JS3_DONE}
// Step 4: when it goes wrong.
// In loadWeather, throw an Error with a sentence for people when:
//   there is no connection (then fetch itself throws an error)
//   response.status is 404 (the server does not know the city)
//   response.ok is false for any other reason
// In search, catch the error and show its message in statusLine.
// Unless the city is unknown, a button "Try again" in weatherArea helps too.
`;

const JS4_DONE = `${JS3_DONE.replace(LOAD1, `async function loadWeather(city) {
  let response;
  try {
    response = await fetch('/api/weather?city=' + encodeURIComponent(city));
  } catch (error) {
    throw new Error('There is no connection. Check your internet, then try again.');
  }
  if (response.status === 404) {
    throw new Error('We do not know a city called ' + city + '. Check the spelling.');
  }
  if (!response.ok) {
    throw new Error('The weather service has a problem. Try again in a few minutes.');
  }
  return await response.json();
}`).replace(`  const weather = await loadWeather(city);
  statusLine.textContent = '';
  showWeather(weather);`, `  try {
    const weather = await loadWeather(city);
    statusLine.textContent = '';
    showWeather(weather);
  } catch (error) {
    statusLine.textContent = error.message;
    showTryAgain(city);
  }`)}
// Step 4: when it goes wrong.
function showTryAgain(city) {
  const button = line('button', 'Try again');
  button.type = 'button';
  button.addEventListener('click', () => search(city));
  weatherArea.append(button);
}
`;

const JS5_START = `${JS4_DONE}
// Step 5: only the newest search counts.
// Search for Lima, which is slow, and right after that for Oslo.
// Oslo appears, and then Lima takes its place. Nobody asked for that.
// Count the searches. After waiting, search must notice that it is out of date,
// and then change nothing on the page.
let newestSearch = 0;
`;

const JS5_DONE = `${JS4_DONE.replace("  statusLine.textContent = 'Loading the", "  newestSearch += 1;\n  const mine = newestSearch;\n  statusLine.textContent = 'Loading the")
  .replace('    const weather = await loadWeather(city);\n', '    const weather = await loadWeather(city);\n    if (mine !== newestSearch) {\n      return;\n    }\n')
  .replace('  } catch (error) {\n    statusLine.textContent = error.message;', '  } catch (error) {\n    if (mine !== newestSearch) {\n      return;\n    }\n    statusLine.textContent = error.message;')}
// Step 5: only the newest search counts.
let newestSearch = 0;
`;

const JS6_START = `${JS5_DONE}
// Step 6: remember the city.
// Keep the last city that was found in localStorage, under the name 'city'.
// When the page opens and a city is saved, show its weather at once.
`;

const JS6_DONE = `${JS5_DONE.replace('    showWeather(weather);\n  } catch', "    showWeather(weather);\n    localStorage.setItem('city', weather.city);\n  } catch")}
// Step 6: remember the city.
const savedCity = localStorage.getItem('city');
if (savedCity) {
  form.elements.city.value = savedCity;
  search(savedCity);
}
`;

const files = (js: string): PageFiles => ({ html: HTML, css: CSS, js });

function step(a: Pick<PageActivity, 'id' | 'title' | 'brief' | 'hints' | 'tests' | 'difficulty' | 'continues' | 'savedData'>, starter: string, solution: string): PageActivity {
  return { kind: 'page', xp: 90, solutionAfterAttempts: 4, locked: ['html', 'css'], pageScript: PAGE, ...a, starter: files(starter), solution: files(solution) };
}

/** For the checks: a fast server, a search through the form, and what the page says. */
const KIT = `
  practiceServer.mode = 'works'; practiceServer.delay = 10;
  const ask = (city) => { $t.type('#city', city); $t.q('#search').requestSubmit(); };
  const shown = () => $t.text('#weather');
  const said = () => $t.text('#status');
  const again = () => Array.from($t.all('#weather button')).find((b) => /again/i.test(b.textContent));
`;
const on = (id: string, description: string, body: string) => checkLater(id, description, KIT + body);
const SAMPLE = "const sample = { city: 'Testville', temperature: 7, description: 'Snow', wind: 9, days: [{ day: 'Day one', high: 12, low: 3 }, { day: 'Day two', high: 14, low: 2 }] };";

const steps: PageActivity[] = [
  step({
    id: 'ask',
    title: 'Step 1: Ask the Server',
    brief: 'Write `loadWeather`. Then search for Oslo in the preview. You see the data exactly as the server sends it.',
    difficulty: 2,
    hints: [
      'Join the address from two parts: `\'/api/weather?city=\' + encodeURIComponent(city)`.',
      'You need `await` twice: once for the response, and once for `response.json()`.',
      'Do you see `{}` or nothing at all? Then a `return` or an `await` is missing.',
    ],
    tests: [
      on('data', 'loadWeather gives back the data for a city', `const w = await loadWeather('Oslo'); ${fail('!w', "'loadWeather gave back ' + w + '. Is there a return?'")} ${fail("typeof w.json === 'function'", "'You gave back the whole response. The data is in await response.json()'")} ${fail("w.city !== 'Oslo' || w.temperature !== 4", "'That is not the weather of Oslo: ' + JSON.stringify(w)")}`),
      on('any', 'It asks for the city that comes in', `const w = await loadWeather('Cairo'); ${fail("!w || w.city !== 'Cairo'", "'For Cairo, the answer was ' + JSON.stringify(w)")}`),
      on('safe', 'It works for a name with a space and special letters', `await loadWeather('São Paulo'); const last = practiceServer.requests[practiceServer.requests.length - 1]; ${fail("!last || !/^[!-~]+$/.test(last)", "'The address was ' + last + '. Use encodeURIComponent'")}`),
      on('page', 'A search in the form shows the answer', `ask('Tokyo'); await wait(60); ${fail("!shown().includes('Tokyo') || !shown().includes('Cloudy')", "'After a search for Tokyo, the page shows: ' + shown()")}`),
    ],
  }, JS1_START, JS1_DONE),

  step({
    id: 'show',
    continues: 'ask',
    title: 'Step 2: Show It to People',
    brief: 'Nobody wants to read raw data. Turn it into a heading, two lines and a list of the next days.',
    difficulty: 2,
    hints: [
      'You create several elements with a text. A small helper function for that saves a lot of typing.',
      '`weather.days` is a list. Loop over it, and make one li each time.',
    ],
    tests: [
      on('now', 'It shows the city as a heading, the temperature, the description and the wind', `${SAMPLE} showWeather(sample); ${fail("$t.text('#weather h2') !== 'Testville'", "'The h2 says: ' + $t.text('#weather h2')")} for (const part of ['7', '°C', 'Snow', '9']) ${fail('!shown().includes(part)', "'This is missing on the page: ' + part")}`),
      on('days', 'Each of the next days is an item with its day, high and low', `${SAMPLE} showWeather(sample); const items = Array.from($t.all('#weather ul li')).map((li) => li.textContent); ${fail('items.length !== 2', "'For 2 days, there are ' + items.length + ' items'")} sample.days.forEach((d, i) => { ${fail('![d.day, d.high, d.low].every((x) => items[i].includes(String(x)))', "'This item is not complete: ' + items[i]")} });`),
      on('once', 'A second city takes the place of the first', `${SAMPLE} showWeather(sample); showWeather({ ...sample, city: 'Second' }); ${fail("$t.count('#weather h2') !== 1 || $t.text('#weather h2') !== 'Second'", "'Both cities are on the page. Empty weatherArea first'")}`),
      on('used', 'A search in the form uses it', `ask('Nairobi'); await wait(60); ${fail("$t.text('#weather h2') !== 'Nairobi'", "'After a search for Nairobi, there is no heading with its name'")} ${fail("shown().includes('{')", "'The raw data is still on the page'")}`),
    ],
  }, JS2_START, JS2_DONE),

  step({
    id: 'waiting',
    continues: 'show',
    title: 'Step 3: While People Wait',
    brief: 'Choose "It is very slow" in the preview, and search. For a moment, nothing happens, and people press the button again. Tell them what is going on.',
    difficulty: 2,
    hints: [
      'All of this happens in `search`. Lines above the `await` run at once.',
      'The old weather under a new city name would be wrong. Empty the area before you ask.',
    ],
    tests: [
      on('says', 'While it loads, the status line names the city', `ask('Oslo'); const now = said(); await wait(60); ${fail("!now.includes('Oslo')", "'Right after the search, the status line said: ' + (now || 'nothing')")}`),
      on('old', 'While it loads, the old weather is gone', `ask('Cairo'); await wait(60); ask('Oslo'); const now = shown(); await wait(60); ${fail("now !== ''", "'While Oslo was loading, the page still showed: ' + now")}`),
      on('done', 'When the weather is there, the status line is empty', `ask('Tokyo'); await wait(60); ${fail("said() !== ''", "'The status line still says: ' + said()")} ${fail("$t.text('#weather h2') !== 'Tokyo'", "'The weather of Tokyo is not there'")}`),
    ],
  }, JS3_START, JS3_DONE),

  step({
    id: 'failures',
    continues: 'waiting',
    title: 'Step 4: When It Goes Wrong',
    brief: 'Try all the switches in the preview, and search for a city that does not exist. At the moment, the page says "Loading" for ever. Give each problem its own sentence.',
    difficulty: 4,
    hints: [
      'Without a connection, `fetch` throws. With a 404 or a 500, it does not: you get a response, and `response.ok` is false.',
      'The variable for the response must live outside the `try`, so that the lines below can use it: `let response;`.',
      'In `search`, everything that needs the weather belongs into the `try`.',
    ],
    tests: [
      on('unknown', 'For an unknown city, it says which name it does not know', `ask('Atlantis'); await wait(60); ${fail("!said().includes('Atlantis') || /loading/i.test(said())", "'After a search for Atlantis, the status line says: ' + said()")}`),
      on('broken', 'When the server has a problem, it says so in plain words', `practiceServer.mode = 'broken'; ask('Oslo'); await wait(60); const text = said(); ${fail("text.length < 15 || /loading/i.test(text)", "'The status line says: ' + text")} ${fail('/unexpected|json|undefined|token|null/i.test(text)', "'That is a sentence for developers: ' + text")}`),
      on('offline', 'Without a connection, it says something else', `practiceServer.mode = 'broken'; ask('Oslo'); await wait(60); const first = said(); practiceServer.mode = 'offline'; ask('Oslo'); await wait(60); const text = said(); ${fail("text.length < 15 || /loading/i.test(text)", "'The status line says: ' + text")} ${fail('/failed to fetch|typeerror/i.test(text)', "'That is a sentence for developers: ' + text")} ${fail('text === first', "'Both problems have the same sentence: ' + text")}`),
      on('again', 'Try again asks for the same city once more', `practiceServer.mode = 'offline'; ask('Cairo'); await wait(60); ${fail('!again()', "'There is no button Try again'")} practiceServer.mode = 'works'; $t.click(again()); await wait(60); ${fail("$t.text('#weather h2') !== 'Cairo' || said() !== ''", "'After Try again, the page shows: ' + said() + ' ' + shown()")} ${fail('again()', "'The button is still there after it worked'")}`),
      on('good', 'A good search still works', `ask('Oslo'); await wait(60); ${fail("$t.text('#weather h2') !== 'Oslo' || said() !== ''", "'The page shows: ' + said() + ' ' + shown()")}`),
    ],
  }, JS4_START, JS4_DONE),

  step({
    id: 'newest',
    continues: 'failures',
    title: 'Step 5: Only the Newest Search Counts',
    brief: 'Search for Lima, and quickly after that for Oslo. Wait a moment. The slow answer comes last, and it takes the place of the right one. Stop it.',
    difficulty: 4,
    hints: [
      'Each call of `search` has its own local variables. So each call can keep its own number.',
      'A failed old search must stay quiet too. Look at your `catch`.',
    ],
    tests: [
      on('late', 'A late answer does not replace the newer one', `ask('Lima'); ask('Oslo'); await wait(120); ${fail("$t.text('#weather h2') !== 'Oslo'", "'Oslo was searched last, but the page shows ' + $t.text('#weather h2')")} ${fail("$t.count('#weather h2') !== 1", "'Both cities are on the page'")}`),
      on('late-error', 'A late error does not show up either', `practiceServer.mode = 'broken'; ask('Lima'); await wait(5); practiceServer.mode = 'works'; ask('Oslo'); await wait(120); ${fail("said() !== '' || again()", "'The old search failed, and the page says: ' + said()")} ${fail("$t.text('#weather h2') !== 'Oslo'", "'The weather of Oslo is gone'")}`),
      on('loading', 'An old answer does not end the waiting for the new one', `ask('Oslo'); ask('Lima'); await wait(30); const now = said(); const early = shown(); await wait(60); ${fail("!now.includes('Lima') || early !== ''", "'Lima was still loading, but the page showed: ' + now + ' ' + early")} ${fail("$t.text('#weather h2') !== 'Lima'", "'In the end, the weather of Lima should be there'")}`),
      on('one', 'A single search still works', `ask('Tokyo'); await wait(60); ${fail("$t.text('#weather h2') !== 'Tokyo' || said() !== ''", "'The page shows: ' + said() + ' ' + shown()")}`),
    ],
  }, JS5_START, JS5_DONE),

  step({
    id: 'remember',
    continues: 'newest',
    savedData: { city: 'Nairobi' },
    title: 'Step 6: Remember the City',
    brief: 'Most people look at the same city every day. Save it, and show it at once the next time. Press Reload page to try it.',
    difficulty: 3,
    hints: ['Save the city only after its weather has arrived. Then a wrong name is never saved.'],
    tests: [
      on('open', 'When the page opens, the saved city is there without a search', fail("$t.text('#weather h2') !== 'Nairobi'", "'Nairobi was saved earlier, but the page shows: ' + said() + ' ' + shown()")),
      on('save', 'A city that was found is saved', `ask('Tokyo'); await wait(60); ${fail("localStorage.getItem('city') !== 'Tokyo'", "'After a search for Tokyo, the saved city is ' + localStorage.getItem('city')")}`),
      on('wrong', 'A name that was not found is not saved', `ask('Cairo'); await wait(60); ask('Atlantis'); await wait(60); ${fail("localStorage.getItem('city') !== 'Cairo'", "'After a failed search, the saved city is ' + localStorage.getItem('city')")}`),
    ],
  }, JS6_START, JS6_DONE),
];

export const weatherPage: Lesson = {
  estimatedMinutes: 180,
  objectives: [
    { id: 'o1', text: 'Ask a server for data with fetch, and read the answer.' },
    { id: 'o2', text: 'Turn raw data into something people like to read.' },
    { id: 'o3', text: 'Show that something is loading, and say what went wrong.' },
    { id: 'o4', text: 'Make sure that a late answer never replaces a newer one.' },
    { id: 'o5', text: 'Test a page with a slow, a broken and a missing connection.' },
  ],
  newTerms: [
    { term: 'fetch', plain: 'The browser\'s built-in function for sending a request. `fetch(address)` gives back a promise of the response.' },
    { term: 'API', concept: 'api', plain: 'A set of addresses that programs can ask for data. A website is for people, and an API is for programs.' },
    { term: 'encodeURIComponent', plain: 'A built-in function that makes a text safe for use inside an address. A space becomes %20, for example.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Calling the weather station',
      intro: 'You call the weather station and ask about Oslo. Usually, somebody answers. But a phone call can go wrong in several ways, and you say something different each time.',
      pairs: [
        { icon: '📞', everyday: 'You dial and ask your question', idea: '[[fetch]] sends a request with the name of the city' },
        { icon: '⏳', everyday: '"One moment, please"', idea: 'The status line says that the weather is loading' },
        { icon: '🤷', everyday: '"We have no station there"', idea: 'Status 404: the server does not know this city' },
        { icon: '🔇', everyday: 'The line is dead', idea: 'No connection: there is no response at all' },
      ],
      limits: 'On the phone, you ask one question at a time. A page can have several questions on the way, and the answers may come back in any order.',
    },
    {
      kind: 'text',
      heading: 'What you will build',
      body: 'You build a page that shows the weather for any city. The data is not in your code. It comes from a server, through an [[API]].\n\nThat changes a lot. **Your program now depends on something you do not control.** Most of the work in this project is about that, and so is most of the work in real websites.',
    },
    {
      kind: 'text',
      heading: 'Asking with fetch',
      body: 'You know `async`, `await` and status codes. `fetch` brings them together:\n\n1. `await fetch(address)` waits until the server answers. You get a **response**, with `status` and `ok`.\n2. `await response.json()` waits for the rest of the answer, and turns the JSON text into an object.\n\n`response.ok` is true for every status from 200 to 299.',
    },
    {
      kind: 'code',
      heading: 'A request for one book',
      language: 'js',
      code: 'async function loadBook(title) {\n  const address = \'/api/books?title=\' + encodeURIComponent(title);\n  const response = await fetch(address);\n  if (!response.ok) {\n    throw new Error(\'The library answered with status \' + response.status);\n  }\n  return await response.json();\n}',
      caption: 'The part after the question mark carries the question. encodeURIComponent keeps spaces and special letters from breaking the address.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'A 404 is not an error for fetch',
      body: '`fetch` throws an error only when no answer comes back at all. With a 404 or a 500, an answer did come back. It just says "no". You must look at `response.ok` yourself.',
    },
    {
      kind: 'text',
      heading: 'Your practice server',
      body: 'The practice page cannot reach the internet. So the ready-made `page.js` plays the server. Its `fetch` behaves like the real one, and your code would not notice the difference.\n\nIt can do something that a real server cannot: **go wrong when you want it to.** Use the switches below the page. Developers do the same with tools that slow down or cut the connection.',
    },
    {
      kind: 'sequence',
      heading: 'Two searches, wrong order',
      intro: 'This is the problem of step 5. The person changes their mind, and the slow answer comes last.',
      lanes: [
        { id: 'person', label: 'Person', icon: '🧍', sub: 'searches twice' },
        { id: 'page', label: 'Your page', icon: '📄', sub: 'search(city)' },
        { id: 'server', label: 'Server', icon: '🗄️', sub: 'the weather API' },
      ],
      steps: [
        { from: 'person', to: 'page', label: 'Lima', note: 'The first search gets number 1.' },
        { from: 'page', to: 'server', label: 'Weather for Lima?', note: 'This one takes a long time.' },
        { from: 'person', to: 'page', label: 'No, Oslo!', note: 'The second search gets number 2. It is now the newest one.' },
        { from: 'page', to: 'server', label: 'Weather for Oslo?', note: 'Both questions are on the way at the same time.' },
        { from: 'server', to: 'page', label: 'Oslo: 4 °C', note: 'Number 2 is the newest search. The page shows Oslo.', tone: 'good' },
        { from: 'server', to: 'page', label: 'Lima: 19 °C', note: 'Without a check, Lima now replaces Oslo. The page is wrong, and there is no error message.', tone: 'bad' },
        { from: 'page', label: 'Number 1 is out of date', note: 'With a check, the page sees that 1 is not the newest number. It throws the answer away.', tone: 'good' },
      ],
    },
    {
      kind: 'text',
      heading: 'Less help this time',
      body: 'From step 3 on, you mostly change code that you wrote earlier. The comments say what should happen, not how. That is what most working days of a developer look like.\n\nWhen you are stuck, play through one search on paper. Write down after each line what the person sees.',
    },
    {
      kind: 'text',
      heading: 'When all six steps work',
      body: 'This was the last project inside the app\'s own editor. From the next one on, you will work on your own computer.\n\nTry these first:\n\n- Add a switch between °C and °F.\n- Keep a short list of favourite cities.\n- Choose a small picture or an emoji for each kind of weather.\n- Look for a free weather API on the internet, and read its documentation. Its data has other names, so only `loadWeather` should have to change.\n\nThen add the project to your portfolio. "It copes with a slow and a broken server" is a sentence that developers like to read.',
    },
    {
      kind: 'summary',
      points: [
        '`fetch` gives you a response. `response.json()` gives you the data.',
        'Look at `response.ok`. A 404 or a 500 does not throw an error.',
        'Always show one of these: loading, the result, or what went wrong.',
        'Answers can arrive in any order. Only the newest one counts.',
        'Test the bad days on purpose, before other people have them.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Testing only with a fast connection.', why: 'On your own computer, everything answers at once. You never see the moment in which other people sit and wait.', fix: 'Use the slow switch for every change you make.' },
    { mistake: 'Showing `error.message` from the browser.', why: '"Failed to fetch" tells most people nothing. They do not know whether to wait or to do something.', fix: 'Throw your own Error, with a sentence that says what to do.' },
    { mistake: 'Forgetting `await` before `response.json()`.', why: 'You get a promise, not the data. Every part of it is then `undefined`.', fix: 'Print the value. If the console shows a promise, an `await` is missing.' },
  ],
  realWorld: [
    'Search boxes that show results while you type have the problem of step 5 all day long.',
    'Many outages of big websites begin with one slow service. Pages that cope with it stay usable.',
    'Teams keep all code that talks to a server in one place, as you did with loadWeather. When the server changes, one function changes.',
  ],
  activities: [
    {
      kind: 'match',
      id: 'plan',
      title: 'What Do You Tell People?',
      brief: 'Each card is something that can happen after a search. Match it to what the page should do.',
      difficulty: 2,
      xp: 50,
      hints: ['Ask: can the person do something about it?', 'If trying again cannot help, do not offer it.'],
      targets: [
        { id: 'wait', label: 'Say what is loading', detail: 'The answer is still on the way.' },
        { id: 'spelling', label: 'Name the city and ask for the spelling', detail: 'Trying the same name again changes nothing.' },
        { id: 'retry', label: 'Say that it is not their fault, and offer Try again', detail: 'It may work in a minute.' },
        { id: 'connection', label: 'Ask them to check their internet', detail: 'No answer came back at all.' },
      ],
      cards: [
        { id: 'slow', label: 'Two seconds have passed without an answer', targetId: 'wait', wrongFeedback: 'Nothing has gone wrong yet. It only takes time.' },
        { id: 's404', label: 'The server answers with status 404', targetId: 'spelling', wrongFeedback: 'The server works well. It just does not know this name.' },
        { id: 's500', label: 'The server answers with status 500', targetId: 'retry', wrongFeedback: 'There was an answer, and it says that the server itself has a problem.' },
        { id: 'throws', label: 'fetch throws an error', targetId: 'connection', wrongFeedback: 'fetch only throws when no answer came back.' },
      ],
    },
    ...steps,
    {
      kind: 'quiz',
      id: 'look-back',
      title: 'Look Back at Your Weather Page',
      brief: 'Five questions about answers that come late, or not at all.',
      difficulty: 3,
      xp: 100,
      hints: ['Follow the code line by line. At each await, ask what else can happen in the meantime.', 'Use the switches of the practice server to try it out.'],
      passThreshold: 0.8,
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading', prompt: 'The server answers with status 500. What happens here?',
          code: `try {
  const response = await fetch('/api/weather?city=Oslo');
  statusLine.textContent = 'It worked!';
} catch (error) {
  statusLine.textContent = 'It failed.';
}`,
          options: [
            { id: 'a', text: 'The page says "It failed."', feedback: '`fetch` throws only when no answer comes back. A 500 is an answer.' },
            { id: 'b', text: 'The page says "It worked!"' },
            { id: 'c', text: 'The page says nothing', feedback: 'One of the two lines always runs.' },
          ],
          correct: ['b'], explanation: 'The code never looks at `response.ok`. So it takes every answer for a good one.',
        },
        {
          id: 'q2', type: 'choice', style: 'scenario', prompt: 'A search fails, and the page says "Loading the weather…" for ever. Where do you look first?',
          options: [
            { id: 'a', text: 'In the CSS of the status line', feedback: 'The line is there. Its text is wrong.' },
            { id: 'b', text: 'In the server', feedback: 'It may have a problem too, but your page should cope with that.' },
            { id: 'c', text: 'At the place where search should catch the error and change the text' },
          ],
          correct: ['c'], explanation: 'An error skips all lines up to the `catch`. The line that empties the status never runs.',
        },
        {
          id: 'q3', type: 'fill', style: 'predict-output', prompt: 'What does this print last?',
          code: `const wait = (ms, value) => new Promise((done) => setTimeout(() => done(value), ms));
async function search(city, ms) {
  const answer = await wait(ms, city);
  console.log(answer);
}
search('Lima', 200);
search('Oslo', 50);`,
          accept: ['Lima'], explanation: 'Lima was asked first, but its answer takes longer. So it arrives last.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept', prompt: 'Why does `search` keep its number in a const inside the function?',
          options: [
            { id: 'a', text: 'Each search keeps its own number, while newestSearch moves on' },
            { id: 'b', text: 'A const is faster', feedback: 'Speed plays no role here. Think of two searches that wait at the same time.' },
            { id: 'c', text: 'So that the number is saved for tomorrow', feedback: 'It is gone when the function ends, and that is fine.' },
          ],
          correct: ['a'], explanation: 'After the `await`, the search compares its own number with the newest one. If they differ, somebody has searched again.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario', prompt: 'You switch to another weather API. It calls the temperature "temp_c". What is the best change?',
          options: [
            { id: 'a', text: 'Use temp_c everywhere on the page', feedback: 'Then the next change means searching through all of your code again.' },
            { id: 'b', text: 'Ask the owners of the API to rename it', feedback: 'Many other programs already use that name.' },
            { id: 'c', text: 'Let loadWeather build the object that the rest of your code already knows' },
          ],
          correct: ['c'], explanation: 'Only one function talks to the server. It can translate, and the rest of the page stays as it is.',
        },
      ],
    },
  ],
  masteryRequires: [...steps.map((s) => s.id), 'look-back'],
};
