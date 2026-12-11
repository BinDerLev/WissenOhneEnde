const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const test = require('node:test');

function loadGarden() {
  const elements = new Map();
  function element(id = '') {
    const classes = new Set();
    return {
      id, textContent: '', innerHTML: '', disabled: false, children: [], listeners: {}, style: {}, dataset: {},
      classList: { add: name => classes.add(name), remove: name => classes.delete(name), contains: name => classes.has(name), toggle(name, on) { on ? classes.add(name) : classes.delete(name); } },
      setAttribute(name, value) { this[name] = String(value); },
      addEventListener(type, callback) { this.listeners[type] = callback; },
      appendChild(child) { this.children.push(child); },
    };
  }
  const get = id => elements.has(id) ? elements.get(id) : (elements.set(id, element(id)), elements.get(id));
  const document = { getElementById: get, createElement: () => element(), querySelector: get, querySelectorAll: () => [] };
  let finishes = 0;
  const round = { finish(won) { finishes += 1; this.won = won; }, restart() {} };
  const context = vm.createContext({
    document,
    window: { AudioContext: undefined, webkitAudioContext: undefined, GameRoundSession: round },
    localStorage: { getItem: () => null, setItem() {} },
    Math,
  });
  vm.runInContext(fs.readFileSync(`${__dirname}/../../../games/merge-garden/script.js`, 'utf8'), context);
  return { context, run: code => vm.runInContext(code, context), round: () => round, getFinishes: () => finishes };
}

test('empty board creation and spawning preserve the 5 by 5 boundaries', () => {
  const garden = loadGarden();
  const empty = garden.run(`createEmptyBoard()`);
  assert.equal(empty.length, 5);
  assert.ok(empty.every(row => row.length === 5 && row.every(cell => cell === null)));
  assert.equal(garden.run(`getBoardCellCount()`), 25);
});

test('matching neighbouring tiles merge once, score points and increase the combo', () => {
  const garden = loadGarden();
  garden.run(`board = createEmptyBoard(); board[2][2] = makeTile(TILE_TYPES[0], 1); board[2][3] = makeTile(TILE_TYPES[0], 1); score = 0; combo = 1; round = 1;`);
  assert.equal(garden.run(`mergeTileFrom(2, 2)`), true);
  assert.equal(garden.run(`board[2][2]`), null);
  assert.deepEqual(JSON.parse(JSON.stringify(garden.run(`[board[2][3].level, score, combo, round]`))), [2, 20, 2, 2]);
});

test('placing a tile adds two points unless it creates a merge', () => {
  const garden = loadGarden();
  garden.run(`board = createEmptyBoard(); currentTile = makeTile(TILE_TYPES[1], 1); score = 0; combo = 1; round = 1;`);
  garden.run(`placeCurrentTile(0, 0)`);
  assert.equal(garden.run(`score`), 2);
  assert.equal(garden.run(`round`), 1);
});

test('filling the board ends the round only once', () => {
  const garden = loadGarden();
  garden.run(`board = Array.from({ length: 5 }, (_, row) => Array.from({ length: 5 }, (_, col) => makeTile(TILE_TYPES[(row + col) % TILE_TYPES.length], 1))); board[4][4] = null; currentTile = makeTile(TILE_TYPES[0], 1); roundFinished = false;`);
  garden.run(`placeCurrentTile(4, 4)`);
  assert.equal(garden.run(`roundFinished`), true);
  assert.equal(garden.getFinishes(), 1);
});
