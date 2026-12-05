const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { createServer } = require('../../tools/exercise-builder-server.cjs');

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
