const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { spawn } = require('node:child_process');
const { createServer } = require('../../tools/exercise-builder-server.cjs');

function collectProcess(command, args, port) {
  const child = spawn(command, args, {
    env: { ...process.env, EXERCISE_BUILDER_PORT: String(port) },
    stdio: ['ignore', 'pipe', 'pipe']
  });
  const output = { out: '', err: '' };
  child.stdout.setEncoding('utf8');
  child.stderr.setEncoding('utf8');
  child.stdout.on('data', chunk => { output.out += chunk; });
  child.stderr.on('data', chunk => { output.err += chunk; });
  return { child, output };
}

function startCommand(args, port) {
  return collectProcess(process.execPath, [path.resolve(__dirname, '../../tools/exercise-builder-server.cjs'), ...args], port);
}

async function waitFor(read, pattern) {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    const match = read().match(pattern);
    if (match) return match;
    await new Promise(resolve => setTimeout(resolve, 50));
  }
  throw Error(`Nicht erschienen: ${pattern} in ${read()}`);
}

async function withBuilder(run) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'lernlabor-builder-'));
  const server = createServer({ catalogPath: path.join(directory, 'custom-exercises.js') });
  try {
    await new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(0, '127.0.0.1', resolve);
    });
    const address = server.address();
    await run(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise(resolve => server.close(resolve));
    fs.rmSync(directory, { recursive: true, force: true });
  }
}

function topic(title = 'Testthema') {
  return {
    id: 'custom:german:1:test-topic',
    title,
    subject: 'german',
    grade: 1,
    skill: 'custom',
    explanation: 'Eine Erklärung.',
    questions: [{ text: 'Frage?', answer: 'Antwort' }]
  };
}

async function putCatalog(base, topics) {
  return fetch(`${base}/api/exercises`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ version: 1, topics })
  });
}

test('builder API saves, edits, and deletes topics without touching the real catalog', async () => {
  await withBuilder(async base => {
    const created = await putCatalog(base, [topic()]);
    assert.equal(created.status, 200);
    assert.equal((await (await fetch(`${base}/api/exercises`)).json()).topics[0].title, 'Testthema');

    const updated = await putCatalog(base, [topic('Geändertes Thema')]);
    assert.equal(updated.status, 200);
    assert.equal((await (await fetch(`${base}/api/exercises`)).json()).topics[0].title, 'Geändertes Thema');

    const deleted = await putCatalog(base, []);
    assert.equal(deleted.status, 200);
    assert.deepEqual((await (await fetch(`${base}/api/exercises`)).json()).topics, []);
  });
});

test('builder API imports a complete catalog and leaves it intact after invalid input', async () => {
  await withBuilder(async base => {
    const imported = [topic(), { ...topic('Zweites Thema'), id: 'custom:english:3:second-topic', subject: 'english', grade: 3 }];
    assert.equal((await putCatalog(base, imported)).status, 200);

    const invalid = [topic('Ungültig'), { ...topic('Doppelte ID'), id: topic().id }];
    assert.equal((await putCatalog(base, invalid)).status, 400);
    assert.deepEqual((await (await fetch(`${base}/api/exercises`)).json()).topics.map(item => item.title), ['Testthema', 'Zweites Thema']);
  });
});

test('builder API permits only the local WebStorm preview origin with preflight support', async () => {
  await withBuilder(async base => {
    const preflight = await fetch(`${base}/api/exercises`, {
      method: 'OPTIONS',
      headers: {
        Origin: 'http://localhost:63342',
        'Access-Control-Request-Method': 'PUT',
        'Access-Control-Request-Headers': 'content-type'
      }
    });
    assert.equal(preflight.status, 204);
    assert.equal(preflight.headers.get('access-control-allow-origin'), 'http://localhost:63342');
    assert.match(preflight.headers.get('access-control-allow-methods'), /PUT/);

    const response = await fetch(`${base}/api/exercises`, { headers: { Origin: 'http://localhost:63342' } });
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('access-control-allow-origin'), 'http://localhost:63342');

    const rejected = await fetch(`${base}/api/exercises`, { headers: { Origin: 'http://localhost:63343' } });
    assert.equal(rejected.status, 403);

    const lessonSession = await fetch(`${base}/Lern-App/lesson-session.js`);
    assert.equal(lessonSession.status, 200);
    assert.match(lessonSession.headers.get('content-type'), /javascript/);
  });
});

test('builder exposes live preview, sorting, bulk actions and pasted-question controls', () => {
  const html = fs.readFileSync(path.resolve(__dirname, '../../tools/exercise-builder.html'), 'utf8');
  const script = fs.readFileSync(path.resolve(__dirname, '../../tools/exercise-builder.js'), 'utf8');
  const css = fs.readFileSync(path.resolve(__dirname, '../../tools/exercise-builder.css'), 'utf8');
  assert.match(html, /id="paste-questions"/);
  assert.match(html, /id="bulk-paste-text"/);
  assert.match(html, /id="duplicate-selected"/);
  assert.match(html, /id="delete-selected"/);
  assert.match(script, /\[name="select-question"\]/);
  assert.match(script, /data-up/);
  assert.match(script, /data-down/);
  assert.match(script, /parseBulkQuestions/);
  assert.match(script, /duplicateSelectedQuestions/);
  assert.match(script, /editor.*addEventListener\('input'/);
  assert.match(script, /editor.*addEventListener\('change'/);
  assert.match(script, /Vorschau wird aktualisiert, sobald die Eingaben gültig sind/);
  assert.match(css, /\[hidden\]\s*\{\s*display:\s*none !important;/);
  assert.match(html, /id="paste-questions" class="secondary"/);
  assert.match(html, /id="add-question" class="primary"/);
  assert.match(css, /\.question-card-actions\s*\{[^}]*flex-wrap:\s*wrap/s);
  assert.match(script, /Englischer Vorlese-\/Modelltext/);
  assert.match(script, /data-generate-model/);
  assert.match(script, /SpeechSynthesisUtterance/);
  assert.match(script, /utterance\.lang='en-US'/);
});

test('builder uses relative assets for IDE previews and its local API for data', () => {
  const html = fs.readFileSync(path.resolve(__dirname, '../../tools/exercise-builder.html'), 'utf8');
  const script = fs.readFileSync(path.resolve(__dirname, '../../tools/exercise-builder.js'), 'utf8');
  assert.match(html, /src="\.\.\/Lern-App\/lesson-session\.js"/);
  assert.match(html, /href="\.\/exercise-builder\.css"/);
  assert.match(html, /src="\.\/exercise-builder-model\.js"/);
  assert.match(html, /src="\.\/exercise-builder\.js"/);
  assert.match(script, /127\.0\.0\.1:4178/);
});

test('builder keeps served ports same-origin, falls back to 4178 for the IDE preview, and explains failed requests', () => {
  const script = fs.readFileSync(path.resolve(__dirname, '../../tools/exercise-builder.js'), 'utf8');
  const builderOrigin = script.match(/const builderOrigin=[^\n]*\n/)[0];
  const apiUrl = script.match(/function apiUrl[\s\S]*?}\n/)[0];
  const failureMessage = script.match(/function failureMessage[\s\S]*?}\n/)[0];
  const evaluate = port => new Function(`const location={port:'${port}'};${builderOrigin}${apiUrl}${failureMessage}return {apiUrl,failureMessage};`)();

  assert.equal(evaluate('4178').apiUrl('/api/exercises'), '/api/exercises');
  assert.equal(evaluate('4199').apiUrl('/api/exercises'), '/api/exercises');
  assert.equal(evaluate('63342').apiUrl('/api/exercises'), 'http://127.0.0.1:4178/api/exercises');
  assert.match(evaluate('4178').failureMessage(new TypeError('Failed to fetch')), /Builder-Server ist nicht erreichbar.*exercise-builder\.html/);
  assert.equal(evaluate('4178').failureMessage(Error('Import fehlgeschlagen')), 'Import fehlgeschlagen');
});

test('start scripts for Linux, macOS, and Windows launch the builder', { timeout: 20000 }, async () => {
  const shell = path.resolve(__dirname, '../../tools/start-exercise-builder.sh');
  const batch = path.resolve(__dirname, '../../tools/start-exercise-builder.cmd');
  assert.match(fs.readFileSync(shell, 'utf8'), /exercise-builder-server\.cjs/);
  assert.match(fs.readFileSync(batch, 'utf8'), /exercise-builder-server\.cjs/);
  assert.match(fs.readFileSync(batch, 'utf8'), /%~dp0/);

  if (process.platform === 'win32') return;
  assert.ok(fs.statSync(shell).mode & 0o111, 'start-exercise-builder.sh muss ausführbar sein');

  const { child, output } = collectProcess(shell, ['--no-open'], 0);
  try {
    const match = await waitFor(() => output.out, /Übungs-Builder: (http:\/\/127\.0\.0\.1:(\d+)\/exercise-builder\.html)/);
    assert.equal((await fetch(match[1])).status, 200);
  } finally {
    child.kill();
  }
});

test('start command serves the builder, names its catalog file, and explains a busy port', { timeout: 20000 }, async () => {
  const first = startCommand(['--no-open'], 0);
  let duplicate = null;
  try {
    const match = await waitFor(() => first.output.out, /Übungs-Builder: (http:\/\/127\.0\.0\.1:(\d+)\/exercise-builder\.html)/);
    const url = match[1];
    assert.match(first.output.out, /custom-exercises\.js/);

    const page = await fetch(url);
    assert.equal(page.status, 200);
    assert.match(await page.text(), /Übungen erstellen/);

    const api = await fetch(new URL('/api/exercises', url));
    assert.equal(api.status, 200);
    assert.equal((await api.json()).version, 1);

    duplicate = startCommand(['--no-open'], Number(match[2]));
    const exitCode = await new Promise(resolve => duplicate.child.once('exit', resolve));
    assert.equal(exitCode, 1);
    assert.match(duplicate.output.err, /ist schon belegt/);
    assert.match(duplicate.output.err, new RegExp(`127\\.0\\.0\\.1:${match[2]}`));
  } finally {
    first.child.kill();
    duplicate?.child.kill();
  }
});
