(function (global) {
  function duplicateQuestion(question) {
    return {
      ...question,
      ...(Array.isArray(question.options) ? { options: [...question.options] } : {})
    };
  }

  function duplicateTopicDraft(topic) {
    const previousCopy = / \(Kopie(?: (\d+))?\)$/.exec(topic.title);
    const baseTitle = previousCopy ? topic.title.slice(0, previousCopy.index) : topic.title;
    const copyNumber = previousCopy ? Number(previousCopy[1] || 1) + 1 : null;
    const suffix = copyNumber ? ` (Kopie ${copyNumber})` : ' (Kopie)';
    return {
      ...topic,
      id: undefined,
      title: `${baseTitle.slice(0, 80 - suffix.length)}${suffix}`,
      questions: topic.questions.map(duplicateQuestion)
    };
  }

  function moveQuestion(questions, index, direction) {
    const targetIndex = index + direction;
    if (index < 0 || index >= questions.length || targetIndex < 0 || targetIndex >= questions.length) return questions;
    const reordered = [...questions];
    [reordered[index], reordered[targetIndex]] = [reordered[targetIndex], reordered[index]];
    return reordered;
  }

  function duplicateSelectedQuestions(questions, selectedIndexes) {
    const selected = new Set(selectedIndexes);
    return questions.flatMap((question, index) => selected.has(index)
      ? [duplicateQuestion(question), duplicateQuestion(question)]
      : [duplicateQuestion(question)]);
  }

  function parseBulkQuestions(text) {
    return String(text || '').split(/\r?\n/)
      .map(line => line.trim())
      .filter(Boolean)
      .map(text => ({ text, answer: '', options: [], hint: '', solution: '', modelText: '' }));
  }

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

  const api = { duplicateQuestion, duplicateTopicDraft, moveQuestion, duplicateSelectedQuestions, parseBulkQuestions, validateTopic };
  global.LernLaborExerciseBuilder = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(globalThis);
