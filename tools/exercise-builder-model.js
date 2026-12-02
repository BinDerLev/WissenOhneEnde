(function (global) {
  function validateTopic(topic) {
    if (!topic.title) return { message: 'Bitte einen Thementitel eingeben.', field: 'title' };
    if (!topic.explanation) return { message: 'Bitte eine Erklärung eingeben.', field: 'explanation' };
    if (!topic.questions.length) return { message: 'Bitte mindestens eine Aufgabe hinzufügen.' };

    for (const [index, question] of topic.questions.entries()) {
      if (!question.text) return { message: `Aufgabe ${index + 1}: Bitte eine Frage oder Aufgabe eingeben.`, questionIndex: index, field: 'text' };
      if (question.answer === undefined || question.answer === null || String(question.answer).trim() === '') {
        return { message: `Aufgabe ${index + 1}: Bitte eine richtige Antwort eingeben.`, questionIndex: index, field: 'answer' };
      }
      if (topic.subject === 'math' && (typeof question.answer !== 'number' || !Number.isFinite(question.answer))) {
        return { message: `Aufgabe ${index + 1}: Mathe-Aufgaben benötigen eine gültige Zahl als Antwort.`, questionIndex: index, field: 'answer' };
      }
      if (question.options !== undefined && question.options.length < 2) {
        return { message: `Aufgabe ${index + 1}: Multiple-Choice-Aufgaben brauchen mindestens zwei verschiedene Antwortoptionen.`, questionIndex: index, field: 'options' };
      }
      if (question.options && !question.options.map(String).includes(String(question.answer))) {
        return { message: `Aufgabe ${index + 1}: Die richtige Antwort muss unter den Antwortoptionen stehen.`, questionIndex: index, field: 'options' };
      }
    }

    return null;
  }

  const api = { validateTopic };
  global.LernLaborExerciseBuilder = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(globalThis);
