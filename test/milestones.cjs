// The arcade milestones the sketch pages announce (web/shell.html): each at its moment, not
// before, and once. Runs the page's own block under Node, and checks what calls it.
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const page = fs.readFileSync(path.join(__dirname, '..', 'web', 'shell.html'), 'utf8');
const block = page.split('// BEGIN milestones')[1].split('// END milestones')[0];

function load(sketch) {
  const sent = [];
  let keydown;
  const window = {
    dispatchEvent: (e) => sent.push(e.detail),
    addEventListener: (type, fn) => { if (type === 'keydown') keydown = fn; },
  };
  class CustomEvent { constructor(type, init) { assert.strictEqual(type, 'arcade:reached'); this.detail = init.detail; } }
  const api = new Function('window', 'sketch', 'CustomEvent',
    block + '; return { reached, start: () => { running = true; } };')(window, sketch, CustomEvent);
  return { sent, key: (key) => keydown({ key }), ...api };
}

for (const [sketch, expected] of [['controllable-rectangle', ['moved-square']],
                                  ['rectangle-changing-size', ['resized-square']],
                                  ['bouncing-rectangle', []]]) {
  const t = load(sketch);
  t.key('ArrowUp');  // still loading
  assert.deepStrictEqual(t.sent, [], sketch);
  t.start();
  t.key('a');
  assert.deepStrictEqual(t.sent, [], sketch);
  t.key('ArrowUp');
  t.key('ArrowDown');
  assert.deepStrictEqual(t.sent, expected, sketch);
}

const bounce = load('bouncing-rectangle');
bounce.start();
bounce.reached('paused-bounce');
bounce.reached('paused-bounce');
assert.deepStrictEqual(bounce.sent, ['paused-bounce']);
// only a press of the button pauses it on purpose, not the reduced-motion start
assert.strictEqual(page.split("reached('paused-bounce')").length, 2);
assert.match(page, /pauseButton\.addEventListener\('click', function \(\) \{\s*setPaused[^\n]*\s*reached\('paused-bounce'\)/);

console.log('ok   arcade milestones');
