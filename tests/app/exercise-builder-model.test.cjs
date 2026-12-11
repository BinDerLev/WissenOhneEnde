const assert = require('node:assert/strict');
const test = require('node:test');
const { duplicateQuestion, duplicateTopicDraft, moveQuestion, duplicateSelectedQuestions, parseBulkQuestions, validateTopic } = require('../../tools/exercise-builder-model.js');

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

test('question helpers move, bulk-duplicate and parse pasted lines', () => {
  const questions = [{ text: 'A', answer: '1' }, { text: 'B', answer: '2' }, { text: 'C', answer: '3' }];
  assert.deepEqual(moveQuestion(questions, 0, 1).map(question => question.text), ['B', 'A', 'C']);
  assert.equal(moveQuestion(questions, 0, -1), questions);

  const duplicated = duplicateSelectedQuestions(questions, [0, 2]);
  assert.deepEqual(duplicated.map(question => question.text), ['A', 'A', 'B', 'C', 'C']);
  duplicated[0].text = 'Geändert';
  assert.equal(duplicated[1].text, 'A');
  assert.equal(questions[0].text, 'A');

  assert.deepEqual(parseBulkQuestions(' Eins  \n\nZwei\r\n Drei '), [
    { text: 'Eins', answer: '', options: [], hint: '', solution: '', modelText: '' },
    { text: 'Zwei', answer: '', options: [], hint: '', solution: '', modelText: '' },
    { text: 'Drei', answer: '', options: [], hint: '', solution: '', modelText: '' }
  ]);
});

test('duplicate helpers create independent copies and unique copy labels', () => {
  const question = { text: 'Frage?', answer: 'Ja', options: ['Ja', 'Nein'] };
  const questionCopy = duplicateQuestion(question);
  questionCopy.options.push('Vielleicht');
  assert.deepEqual(question.options, ['Ja', 'Nein']);

  const original = {
    id: 'custom:german:1:original',
    title: 'Thema',
    subject: 'german',
    grade: 1,
    explanation: 'Erklärung',
    questions: [question]
  };
  const copy = duplicateTopicDraft(original);
  assert.equal(copy.id, undefined);
  assert.equal(copy.title, 'Thema (Kopie)');
  assert.notEqual(copy.questions, original.questions);
  assert.notEqual(copy.questions[0].options, question.options);
  assert.equal(duplicateTopicDraft(copy).title, 'Thema (Kopie 2)');
  assert.ok(duplicateTopicDraft({ ...original, title: 'x'.repeat(80) }).title.length <= 80);
});
