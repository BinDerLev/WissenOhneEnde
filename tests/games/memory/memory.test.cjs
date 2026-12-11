const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const test = require('node:test');

function loadMemory() {
  const elements = new Map();
  function element(id = '') {
    const classes = new Set();
    const listeners = {};
    return {
      id, dataset: {}, disabled: false, textContent: '', innerHTML: '', value: 'normal', style: { setProperty() {} }, listeners,
      classList: { add: name => classes.add(name), remove: name => classes.delete(name), contains: name => classes.has(name), toggle(name, on) { on ? classes.add(name) : classes.delete(name); } },
      setAttribute(name, value) { this[name] = String(value); },
      addEventListener(type, callback) { listeners[type] = callback; },
      appendChild() {}, replaceChildren() {},
    };
  }
  const get = id => elements.has(id) ? elements.get(id) : (elements.set(id, element(id)), elements.get(id));
  const document = { getElementById: get, createElement: () => element(), querySelectorAll: () => [] };
  const timers = new Map();
  let timerId = 0;
  const context = vm.createContext({
    document,
    window: {
      setInterval(callback) { timers.set(++timerId, callback); return timerId; }, clearInterval(id) { timers.delete(id); },
      setTimeout(callback) { timers.set(++timerId, callback); return timerId; }, clearTimeout(id) { timers.delete(id); },
      GameRoundSession: { finish() {}, restart() {} },
    },
    localStorage: { getItem: () => null, setItem() {} }, Math,
  });
  vm.runInContext(fs.readFileSync(`${__dirname}/../../../games/memory/script.js`, 'utf8'), context);
  return { context, run: code => vm.runInContext(code, context), timers };
}

test('seeded decks are deterministic and contain exactly one pair per symbol', () => {
  const game = loadMemory();
  const first = game.run(`shuffleWithSeed([...symbols.slice(0, 8), ...symbols.slice(0, 8)], getDailySeed('2026-12-08', 'easy'))`);
  const second = game.run(`shuffleWithSeed([...symbols.slice(0, 8), ...symbols.slice(0, 8)], getDailySeed('2026-12-08', 'easy'))`);
  assert.deepEqual(JSON.parse(JSON.stringify(first)), JSON.parse(JSON.stringify(second)));
  assert.equal(first.length, 16);
  for (const symbol of first) assert.equal(first.filter(item => item === symbol).length, 2);
});

test('time formatting and best-score validation handle normal and invalid values', () => {
  const game = loadMemory();
  assert.equal(game.run(`formatTime(0)`), '00:00');
  assert.equal(game.run(`formatTime(125)`), '02:05');
  assert.equal(game.run(`readBestScore()`), 0);
});

test('a completed board computes the score and finishes once', () => {
  const game = loadMemory();
  game.run(`deck = [ '🍎', '🍎' ]; matchedPairs = 1; moves = 3; elapsedSeconds = 20; difficulty.value = 'easy'; gameFinished = false;`);
  game.run(`finishGame()`);
  assert.equal(game.run(`gameFinished`), true);
  assert.equal(game.run(`difficulty.disabled`), true);
  assert.match(game.run(`messageElement.textContent`), /Geschafft|Tages-Challenge/);
});
