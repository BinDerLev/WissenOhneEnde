const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const test = require('node:test');

function loadSnake() {
  const elements = new Map();
  const finishedRounds = [];
  const drawingCalls = [];
  function element(id = '') {
    const classes = new Set();
    return {
      id, textContent: '', value: '150', disabled: false, dataset: {}, listeners: {},
      classList: { add: name => classes.add(name), remove: name => classes.delete(name), contains: name => classes.has(name), toggle(name, on) { on ? classes.add(name) : classes.delete(name); } },
      setAttribute(name, value) { this[name] = String(value); },
      getAttribute(name) { return this[name] ?? null; },
      addEventListener(type, callback) { this.listeners[type] = callback; },
      focus() {},
    };
  }
  const get = id => elements.has(id) ? elements.get(id) : (elements.set(id, element(id)), elements.get(id));
  const canvas = get('gameCanvas');
  Object.assign(canvas, {
    width: 400,
    height: 400,
    getContext: () => new Proxy({}, {
      get(target, property) {
        if (property === 'createLinearGradient' || property === 'createRadialGradient') {
          return () => ({ addColorStop() {} });
        }
        if (property in target) return target[property];
        return (...args) => drawingCalls.push({ method: property, args });
      },
      set(target, property, value) { target[property] = value; return true; }
    })
  });
  const document = {
    getElementById: get,
    querySelectorAll: () => [],
    addEventListener() {},
  };
  const storage = new Map();
  const context = vm.createContext({
    document,
    window: { GameRoundSession: { finish(...args) { finishedRounds.push(args); }, restart() {} } },
    localStorage: { getItem: key => storage.has(key) ? storage.get(key) : null, setItem: (key, value) => storage.set(key, String(value)) },
    requestAnimationFrame: () => 1,
    cancelAnimationFrame() {},
    setTimeout: () => 1,
    clearTimeout() {},
    Math,
  });
  vm.runInContext(fs.readFileSync(`${__dirname}/../../../games/snake/script.js`, 'utf8'), context);
  return { run: code => vm.runInContext(code, context), finishedRounds, element: get, drawingCalls };
}

test('daily obstacle layouts are deterministic and exclude the starting area', () => {
  const snake = loadSnake();
  const first = snake.run(`createDailyConfig('2026-12-08')`);
  const second = snake.run(`createDailyConfig('2026-12-08')`);
  assert.equal(first.obstacles.length, 12);
  assert.equal(first.goal, 10);
  assert.deepEqual(JSON.parse(JSON.stringify(first.obstacles)), JSON.parse(JSON.stringify(second.obstacles)));
  assert.ok(first.obstacles.every(cell => !(Math.abs(cell.x - 10) <= 2 && Math.abs(cell.y - 10) <= 2)));
});

test('direction changes reject immediate reversals but allow turns', () => {
  const snake = loadSnake();
  snake.run(`gameRunning = true; direction = {x:1,y:0}; nextDirection = {x:1,y:0};`);
  snake.run(`setDirection('left')`);
  assert.deepEqual(JSON.parse(JSON.stringify(snake.run(`nextDirection`))), { x: 1, y: 0 });
  snake.run(`setDirection('up')`);
  assert.deepEqual(JSON.parse(JSON.stringify(snake.run(`nextDirection`))), { x: 0, y: -1 });
  snake.run(`setDirection('down')`);
  assert.deepEqual(JSON.parse(JSON.stringify(snake.run(`nextDirection`))), { x: 0, y: 1 });
});

test('daily records survive malformed storage and preserve completed state', () => {
  const snake = loadSnake();
  assert.deepEqual(JSON.parse(JSON.stringify(snake.run(`getDailyRecords()`))), {});
  snake.run(`challengeMode = true; challengeDate = '2026-12-08'; score = 40; dailyCompleted = true; saveDailyResult(true)`);
  assert.equal(snake.run(`Number(getDailyRecords()['2026-12-08'].bestScore) >= 40`), true);
  assert.equal(snake.run(`getDailyRecords()['2026-12-08'].completed`), true);
});

test('game over uses the shared 2048-style overlay and passes the score', () => {
  const snake = loadSnake();
  snake.run(`score = 50; endGame()`);
  assert.deepEqual(JSON.parse(JSON.stringify(snake.finishedRounds)), [[false, {
    title: '😢 Game Over!',
    message: 'Deine Schlange ist zusammengestoßen.',
    score: 50
  }]]);
});

test('snake drawing uses a continuous curved body and directional eyes', () => {
  const snake = loadSnake();
  snake.drawingCalls.length = 0;
  snake.run(`snake = [{x: 4, y: 4}, {x: 3, y: 4}, {x: 3, y: 3}]; prevSnake = snake.map(segment => ({...segment})); direction = {x: 1, y: 0}; drawSnake()`);
  const methods = snake.drawingCalls.map(call => call.method);
  assert.ok(methods.includes('quadraticCurveTo'));
  assert.ok(methods.includes('stroke'));
  assert.ok(!methods.includes('roundRect'));
  assert.equal(methods.filter(method => method === 'arc').length, 5);
});

test('snake head interpolates smoothly between grid positions', () => {
  const snake = loadSnake();
  snake.drawingCalls.length = 0;
  snake.run(`snake = [{x: 5, y: 4}, {x: 4, y: 4}, {x: 3, y: 4}]; prevSnake = [{x: 4, y: 4}, {x: 3, y: 4}, {x: 2, y: 4}]; direction = {x: 1, y: 0}; drawSnake(0.25)`);
  const firstHead = snake.drawingCalls.find(call => call.method === 'arc').args;

  snake.drawingCalls.length = 0;
  snake.run(`drawSnake(0.75)`);
  const laterHead = snake.drawingCalls.find(call => call.method === 'arc').args;

  assert.notDeepEqual(laterHead, firstHead);
  assert.equal(laterHead[0] - firstHead[0], 10);
});
