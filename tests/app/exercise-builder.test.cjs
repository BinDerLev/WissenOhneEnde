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
