const assert = require("node:assert/strict");
const test = require("node:test");
require("../../Lern-App/lesson-session.js");

const session = globalThis.LernLessonSession;
const noWarmup = () => null;
const normalize = value => value.toLowerCase();

function start(...questions) {
  return session.create({ questions, previousRound: new Set(), started: true });
}

test("a profile switch keeps a pending correction and replaces only future questions", () => {
  const first = { answer: 56 };
  const replacement = { answer: 9 };
  const lesson = start(first, { answer: 25 });
  assert.equal(session.submit(lesson, "no number", normalize).valid, false);
  assert.equal(lesson.firstAttempts[0], null);
  assert.deepEqual(session.submit(lesson, "55", normalize), {
    valid: true, correct: false, firstAttempt: true, points: 0, advance: undefined
  });
  assert.equal(session.next(lesson, noWarmup), null);
  assert.equal(session.switchProfile(lesson, (count, previousRound, prefix) => {
    assert.equal(count, 1);
    assert.equal(previousRound, lesson.previousRound);
    assert.deepEqual(prefix, [first]);
    return [replacement];
  }), false);
  assert.deepEqual(lesson.questions, [first, replacement]);

  const correction = session.submit(lesson, "56", normalize);
  assert.equal(correction.firstAttempt, false);
  assert.equal(correction.points, 1);
  assert.equal(lesson.correct, 0);
  assert.equal(session.submit(lesson, "56", normalize), null);
  assert.equal(session.effectFinished(lesson, correction.advance, "audio", noWarmup), null);
  assert.equal(session.effectFinished(lesson, correction.advance, "animation", noWarmup), "question");
  assert.equal(session.questionForAttempt(lesson), replacement);
});

test("only the current question's effects can complete the unit, once", () => {
  const lesson = start({ answer: "yes" }, { answer: "done" });
  const first = session.submit(lesson, "YES", normalize).advance;
  assert.equal(session.effectFinished(lesson, first, "audio", noWarmup), null);
  assert.equal(session.effectFinished(lesson, first, "animation", noWarmup), "question");
  const last = session.submit(lesson, "done", normalize).advance;
  assert.equal(session.effectFinished(lesson, last, "animation", noWarmup), null);
  assert.equal(session.effectFinished(lesson, first, "audio", noWarmup), null);
  assert.equal(session.next(lesson, noWarmup), null);
  assert.equal(session.effectFinished(lesson, last, "audio", noWarmup), "finished");
  assert.equal(lesson.finished, true);
  assert.equal(lesson.points, 4);
  assert.equal(session.effectFinished(lesson, last, "audio", noWarmup), null);
  assert.equal(session.next(lesson, noWarmup), null);
});

test("leaving before playback ends cancels a pending completion", () => {
  const lesson = start({ answer: "done" });
  const { advance } = session.submit(lesson, "done", normalize);
  assert.equal(session.effectFinished(lesson, advance, "animation", noWarmup), null);
  session.leave(lesson);
  assert.equal(session.effectFinished(lesson, advance, "audio", noWarmup), null);
  assert.equal(session.submit(lesson, "done", normalize), null);
  assert.equal(session.next(lesson, noWarmup), null);
  assert.equal(Boolean(lesson.finished), false);
});

test("shared answer matching accepts the same normalized answers as lesson submissions", () => {
  const german = { answer: "Ein rotes Haus" };
  assert.deepEqual(session.matchesAnswer(german, " ein   rotes Haus ", normalize), { valid: true, correct: true });
  assert.deepEqual(session.matchesAnswer(german, "Ein blaues Haus", normalize), { valid: true, correct: false });

  const english = { answer: "Don't stop." };
  assert.deepEqual(session.matchesAnswer(english, "  DON’T   STOP! ", session.normalizeEnglishAnswer), { valid: true, correct: true });

  const math = { answer: 0.75 };
  assert.deepEqual(session.matchesAnswer(math, "3/4", normalize), { valid: true, correct: true });
  assert.deepEqual(session.matchesAnswer(math, "not a number", normalize), { valid: false, correct: false });
});
