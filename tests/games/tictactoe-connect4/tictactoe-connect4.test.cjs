const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const test = require('node:test');

function loadGame() {
  const elements = new Map();
  function element(id = '') {
    const classes = new Set();
    return {
      id, textContent: '', innerHTML: '', className: '', style: {}, dataset: {}, children: [], listeners: {},
      classList: { add: name => classes.add(name), remove: name => classes.delete(name), contains: name => classes.has(name), toggle(name, on) { on ? classes.add(name) : classes.delete(name); } },
      setAttribute(name, value) { this[name] = String(value); },
      addEventListener(type, callback) { this.listeners[type] = callback; },
      appendChild(child) { this.children.push(child); },
    };
  }
  const get = id => elements.has(id) ? elements.get(id) : (elements.set(id, element(id)), elements.get(id));
  const document = {
    getElementById: get,
    createElement: () => element(),
    querySelectorAll: () => [],
    body: element('body'),
  };
  let finishes = 0;
  const round = { finish(won) { finishes += 1; this.won = won; }, restart() {} };
  const context = vm.createContext({
    document,
    window: { GameRoundSession: round, setTimeout(callback) { callback(); return 1; } },
    setTimeout(callback) { callback(); return 1; },
    localStorage: { getItem: () => null, setItem() {} },
  });
  vm.runInContext(fs.readFileSync(`${__dirname}/../../../games/tictactoe-connect4/script.js`, 'utf8'), context);
  return { context, run: code => vm.runInContext(code, context), getFinishes: () => finishes };
}

test('Tic-Tac-Toe detects rows, columns, diagonals and full boards', () => {
  const game = loadGame();
  assert.equal(game.run(`board = ['X','X','X','','','','','','']; checkTicTacToeWin()`), true);
  assert.equal(game.run(`board = ['O','','','O','','','O','','']; checkTicTacToeWin()`), true);
  assert.equal(game.run(`board = ['X','','','','X','','','','X']; checkTicTacToeWin()`), true);
  assert.equal(game.run(`board = ['X','O','X','O','X','O','O','X','O']; isTicTacToeFull()`), true);
});

test('Tic-Tac-Toe minimax rejects losing moves and chooses a block or win', () => {
  const game = loadGame();
  assert.equal(game.run(`checkTicTacToeWinnerMinimax(['O','O','','X','X','','','',''])`), null);
  assert.equal(game.run(`checkTicTacToeWinnerMinimax(['O','O','O','X','X','','','',''])`), 'O');
  assert.equal(game.run(`checkTicTacToeWinnerMinimax(['X','X','X','O','O','','','',''])`), 'X');
});

test('Connect Four detects horizontal, vertical and both diagonal wins', () => {
  const game = loadGame();
  assert.equal(game.run(`board = Array(42).fill(''); for (let i=0;i<4;i++) board[35+i]='X'; checkConnect4Win()`), true);
  assert.equal(game.run(`board = Array(42).fill(''); for (let i=0;i<4;i++) board[35-i*7]='O'; checkConnect4Win()`), true);
  assert.equal(game.run(`board = Array(42).fill(''); for (let i=0;i<4;i++) board[14+i*8]='X'; checkConnect4Win()`), true);
  assert.equal(game.run(`board = Array(42).fill(''); for (let i=0;i<4;i++) board[3+i*6]='O'; checkConnect4Win()`), true);
});

test('a full Connect Four board is recognized as a draw', () => {
  const game = loadGame();
  assert.equal(game.run(`board = Array(42).fill('X'); isConnect4Full()`), true);
  assert.equal(game.run(`board = Array(42).fill(''); board[41]='X'; isConnect4Full()`), false);
});
