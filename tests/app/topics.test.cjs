const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

function loadTopics(seed = 0x29a) {
  const math = Object.create(Math);
  math.random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
  const context = vm.createContext({ Math: math });
  for (const filename of ["english.js", "topics.js"]) {
    const file = path.join(__dirname, "..", "..", "Lern-App", filename);
    vm.runInContext(fs.readFileSync(file, "utf8"), context, { filename });
  }
  return context.LernTopics;
}

test("each offered topic has a unique ID and declares its subject and grade", () => {
  const catalogue = loadTopics();
  const ids = new Set();
  for (const subject of ["math", "german", "english"]) {
    for (let grade = 1; grade <= 6; grade++) {
      const topics = catalogue.list(subject, grade);
      assert.equal(topics.length > 0, subject !== "english" || grade >= 3);
      for (const topic of topics) {
        assert.equal(topic.subject, subject);
        assert.equal(topic.grade, grade);
        assert.equal(catalogue.get(subject, grade, topic.id), topic);
        assert.ok(!ids.has(topic.id), `duplicate topic ID ${topic.id}`);
        ids.add(topic.id);
      }
    }
  }
});

test("old topic counters migrate across subjects without overwriting stable counters", () => {
  const catalogue = loadTopics();
  const original = Object.freeze({
    "1-0": 3,
    "5-5": 12,
    "5-5:data": 2,
    "german-3-4:word-family": 5,
    "english-4-0:home": 6,
    "english-4-7:reading": 7,
    "english:4:reading": 8
  });
  for (const [subject, grade] of [["math", 1], ["math", 5], ["german", 3], ["english", 4]]) {
    catalogue.list(subject, grade).reverse();
  }
  const migrated = catalogue.migrateProgress(original);
  assert.deepEqual({ ...migrated }, {
    "math:1:plus-minus": 3,
    "5-5": 12,
    "math:5:data": 2,
    "german:3:word-family": 5,
    "english:4:home": 6,
    "english:4:reading": 8
  });
  assert.deepEqual(catalogue.migrateProgress(migrated), migrated);
});

test("seeded arithmetic stays within the grade's number range and yields varied questions", () => {
  const catalogue = loadTopics();
  for (const [grade, slug, limit] of [[1, "plus-minus", 20], [2, "addition-subtraction", 100], [3, "mental-math", 100]]) {
    const topic = catalogue.get("math", grade, `math:${grade}:${slug}`);
    const seen = new Set();
    const operations = new Set();
    for (let sample = 0; sample < 150; sample++) {
      const question = catalogue.generate(topic);
      const [, leftText, operator, rightText] = question.text.match(/(\d+) ([+−]) (\d+)/);
      const left = Number(leftText);
      const right = Number(rightText);
      assert.ok([left, right, question.answer].every(number => number >= 0 && number <= limit));
      assert.equal(question.answer, operator === "+" ? left + right : left - right);
      seen.add(question.text);
      operations.add(operator);
    }
    assert.ok(seen.size >= 32);
    assert.deepEqual(operations, new Set(["+", "−"]));
  }
});
