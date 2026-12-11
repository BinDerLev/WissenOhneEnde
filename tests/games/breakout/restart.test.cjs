const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');

test('the round overlay removes replay and offers only the return action', () => {
  const notices = new Set();
  let redirects = 0;
  let reloads = 0;
  const created = [];
  const document = {
    body: { dataset: {}, appendChild(node) { notices.add(node); } },
    head: { appendChild() {} },
    createElement() {
      const element = {
        className: '', type: '', textContent: '', style: { setProperty() {} }, listeners: {},
        href: '',
        setAttribute() {}, appendChild() {}, remove() { notices.delete(this); },
        addEventListener(type, callback) { this.listeners[type] = callback; },
        focus() {}
      };
      created.push(element);
      return element;
    }
  };
  const window = {
    location: {
      reload() { reloads++; },
      assign() { redirects++; }
    }
  };
  vm.runInNewContext(fs.readFileSync(`${__dirname}/../../../games/shared/game-round-session.js`, 'utf8'), { window, document });
  window.GameRoundSession.finish();
  window.GameRoundSession.finish();
  assert.equal(notices.size, 1);
  assert.equal(created.some(element => element.textContent === '😢 Game Over!'), true);
  assert.equal(created.some(element => element.textContent === 'Nochmal spielen'), false);
  const backLink = created.find(element => element.textContent === 'Zurück zu dem Hauptmenü');
  assert.ok(backLink);
  assert.equal(backLink.href, '../../index.html');
  window.GameRoundSession.restart();
  assert.equal(redirects, 0);
  assert.equal(reloads, 0);
  assert.equal(notices.size, 0);
  assert.equal(document.body.dataset.roundFinished, undefined);
  window.GameRoundSession.finish();
  assert.equal(notices.size, 1);
});
