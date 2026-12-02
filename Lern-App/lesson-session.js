(function (global) {
  "use strict";

  function create({ topic, questions, previousRound, started }) {
    return {
      topic, questions, previousRound, started,
      position: 0,
      correct: 0,
      points: 0,
      firstAttempts: Array(questions.length).fill(null),
      submissions: Array(questions.length).fill(null),
      resolved: false
    };
  }

  function isOpen(lesson) {
    return Boolean(lesson && !lesson.left && !lesson.finished);
  }

  function begin(lesson) {
    if (!isOpen(lesson) || lesson.started) return false;
    lesson.started = true;
    return true;
  }

  function leave(lesson) {
    if (!isOpen(lesson)) return;
    lesson.left = true;
    lesson.pendingAdvance = null;
  }

  function questionForAttempt(lesson) {
    return isOpen(lesson) && lesson.started && !lesson.resolved ? lesson.questions[lesson.position] : null;
  }

  function parseNumber(value) {
    const normalized = value.trim().replace(",", ".");
    if (/^-?\d+(?:\.\d+)?\s*\/\s*-?\d+(?:\.\d+)?$/.test(normalized)) {
      const [numerator, denominator] = normalized.split("/").map(Number);
      return denominator === 0 ? Number.NaN : numerator / denominator;
    }
    return /^-?\d+(?:\.\d+)?$/.test(normalized) ? Number(normalized) : Number.NaN;
  }

  function normalizeEnglishAnswer(value) {
    return value.normalize("NFC").trim().replace(/[’‘]/g, "'").replace(/\s+/g, " ").replace(/[.!?]+$/, "").toLocaleLowerCase("en-GB");
  }

  function matchesAnswer(question, raw, normalizeText) {
    const numeric = typeof question.answer === "number";
    const answer = numeric ? parseNumber(raw) : raw.trim().replace(/\s+/g, " ");
    if (!raw.trim() || (numeric && !Number.isFinite(answer))) return { valid: false, correct: false };

    const normalize = value => typeof value === "string" && !question.caseSensitive
      ? normalizeText(value)
      : value;
    const expected = Array.isArray(question.answer) ? question.answer : [question.answer];
    return {
      valid: true,
      correct: numeric
        ? Math.abs(answer - question.answer) < (question.numericTolerance ?? 0.011)
        : expected.map(normalize).includes(normalize(answer))
    };
  }

  function submit(lesson, raw, normalizeText) {
    const question = questionForAttempt(lesson);
    if (!question) return null;
    const { position, firstAttempts, submissions } = lesson;
    submissions[position] = raw;
    const result = matchesAnswer(question, raw, normalizeText);
    if (!result.valid) return { valid: false };
    const { correct } = result;
    const firstAttempt = firstAttempts[position] === null;
    if (firstAttempt) {
      firstAttempts[position] = correct;
      if (correct) lesson.correct += 1;
    }
    const points = correct ? (firstAttempt ? 2 : 1) : 0;
    let advance;
    if (correct) {
      lesson.points = (lesson.points || 0) + points;
      lesson.resolved = true;
      advance = { waitingFor: new Set(["audio", "animation"]) };
      lesson.pendingAdvance = advance;
    }
    return { valid: true, correct, firstAttempt, points, advance };
  }

  function reveal(lesson, question) {
    if (!question?.multiplicationKey || questionForAttempt(lesson) !== question) return null;
    const firstAttempt = lesson.firstAttempts[lesson.position] === null;
    if (firstAttempt) lesson.firstAttempts[lesson.position] = false;
    lesson.resolved = true;
    return { firstAttempt };
  }

  function switchProfile(lesson, planQuestions) {
    if (!isOpen(lesson)) return false;
    // A started attempt, including a pending correction, stays in its original slot.
    const { position, questions, firstAttempts, previousRound } = lesson;
    const firstNew = position + (firstAttempts[position] === null ? 0 : 1);
    if (firstNew >= questions.length) return false;
    const replacement = planQuestions(questions.length - firstNew, previousRound, questions.slice(0, firstNew));
    questions.splice(firstNew, questions.length - firstNew, ...replacement);
    return firstNew === position;
  }

  function next(lesson, chooseWarmup) {
    if (!isOpen(lesson) || !lesson.resolved || lesson.pendingAdvance) return null;
    const { questions, position, firstAttempts, previousRound } = lesson;
    if (position === questions.length - 1) {
      lesson.finished = true;
      return "finished";
    }
    const swapTo = chooseWarmup(questions, position, firstAttempts, previousRound);
    if (swapTo !== null) [questions[position + 1], questions[swapTo]] = [questions[swapTo], questions[position + 1]];
    lesson.position += 1;
    lesson.resolved = false;
    return "question";
  }

  function effectFinished(lesson, advance, effect, chooseWarmup) {
    if (!isOpen(lesson) || !advance || lesson.pendingAdvance !== advance || !advance.waitingFor.delete(effect)) return null;
    if (advance.waitingFor.size) return null;
    lesson.pendingAdvance = null;
    return next(lesson, chooseWarmup);
  }

  global.LernLessonSession = { create, isOpen, begin, leave, questionForAttempt, matchesAnswer, normalizeEnglishAnswer, submit, reveal, switchProfile, next, effectFinished };
})(globalThis);
