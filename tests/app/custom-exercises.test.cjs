const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');
const { validate } = require('../../tools/exercise-builder-server.cjs');

test('custom exercise catalog loads in browser context', () => {
  const context = vm.createContext({});
  vm.runInContext(fs.readFileSync(path.resolve(__dirname, '../../Lern-App/custom-exercises.js'), 'utf8'), context);
  const catalog = JSON.parse(JSON.stringify(context.lernlaborCustomExercises));
  assert.equal(catalog.version, 1);
  assert.ok(Array.isArray(catalog.topics));
  for (const topic of catalog.topics) {
    assert.ok(topic.id);
    assert.ok(topic.title);
    assert.ok(Array.isArray(topic.questions));
  }
});

test('server accepts a valid imported catalog', () => {
  const catalog = { version: 1, topics: [{
    id: 'custom:german:1:test-topic', title: 'Testthema', subject: 'german', grade: 1,
    skill: 'custom', explanation: 'Eine Erklärung', questions: [{ text: 'Frage?', answer: 'Antwort', options: ['Antwort', 'Andere'] }]
  }] };
  assert.equal(validate(catalog), true);
});

test('server rejects invalid imports and missing correct choices', () => {
  const catalog = { version: 1, topics: [{
    id: 'custom:math:3:test-topic', title: 'Mathe', subject: 'math', grade: 3,
    explanation: 'Rechnen', questions: [{ text: '1 + 1', answer: 2, options: [1, 3] }]
  }] };
  assert.throws(() => validate(catalog), /richtige Antwort/);
  assert.throws(() => validate({ version: 1, topics: [{ id: 'bad' }] }), /Themen-ID/);
});
