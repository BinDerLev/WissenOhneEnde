const assert = require('node:assert/strict');
const test = require('node:test');
const { validateTopic } = require('../../tools/exercise-builder-model.js');

function draft(question) {
  return {
    title: 'Thema',
    subject: 'german',
    explanation: 'Eine Erklärung.',
    questions: [question]
  };
}

test('draft validation identifies incomplete questions instead of dropping them', () => {
  assert.deepEqual(validateTopic(draft({ text: '', answer: '' })), {
    message: 'Aufgabe 1: Bitte eine Frage oder Aufgabe eingeben.',
    questionIndex: 0,
    field: 'text'
  });
  assert.deepEqual(validateTopic(draft({ text: 'Frage?', answer: '' })), {
    message: 'Aufgabe 1: Bitte eine richtige Antwort eingeben.',
    questionIndex: 0,
    field: 'answer'
  });
});

test('draft validation allows zero and checks math and multiple-choice answers', () => {
  assert.equal(validateTopic({ ...draft({ text: '0 + 0', answer: 0 }), subject: 'math' }), null);
  assert.match(validateTopic({ ...draft({ text: '1 + 1', answer: 'zwei' }), subject: 'math' }).message, /gültige Zahl/);
  assert.match(validateTopic(draft({ text: 'Frage?', answer: 'richtig', options: ['richtig'] })).message, /mindestens zwei/);
  assert.match(validateTopic(draft({ text: 'Frage?', answer: 'richtig', options: ['falsch', 'vielleicht'] })).message, /richtige Antwort/);
});
