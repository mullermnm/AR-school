// Run with node --test tests/lesson-switching.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function carousel() {
  const buttons = [];
  const pending = [];
  const events = [];
  const window = {};
  const document = {
    createElement: () => ({ style: {}, classList: { add() {} } }),
    getElementById: id => ({
      appendChild(child) { if (id === 'modelCarousel') buttons.push(child); }
    })
  };
  const THREE = { GLTFLoader: class {}, Object3D: class {} };
  const source = fs.readFileSync(path.join(__dirname, '../shared/utils.js'), 'utf8');
  vm.runInNewContext(source, { window, document, THREE });
  const app = window.ARApp;
  app.reticle = { position: {} };
  app.loadModel = index => new Promise(resolve => {
    pending.push(() => {
      app.models[index] = {};
      resolve();
    });
  });
  app.showModelFromMemory = index => {
    app.currentlyShownModelIndex = index;
    events.push(['show', index]);
  };
  app.playSoundForCurrentModel = () => events.push(['play', app.currentlyShownModelIndex]);
  app.initUI();
  return {
    events,
    select(index) { buttons[index].onclick(); },
    cache(index) { app.models[index] = {}; },
    async finish(request) { pending[request](); await Promise.resolve(); }
  };
}

for (const order of [[1, 0], [0, 1]]) {
  test('only the latest lesson plays when requests finish in order ' + order, async () => {
    const c = carousel();
    c.select(0);
    c.select(1);
    for (const request of order) await c.finish(request);
    assert.deepEqual(c.events, [['show', 1], ['play', 1]]);
  });
}

test('switching to a cached lesson supersedes pending loads immediately', async () => {
  const c = carousel();
  c.cache(1);
  c.select(0);
  c.select(1);
  assert.deepEqual(c.events, [['show', 1], ['play', 1]]);
  await c.finish(0);
  assert.equal(c.events.length, 2);
  c.select(0);
  assert.deepEqual(c.events.slice(2), [['show', 0], ['play', 0]]);
});

test('returning to a still-loading lesson does not replay its earlier request', async () => {
  const c = carousel();
  c.select(0);
  c.select(1);
  c.select(0);
  for (const request of [2, 1, 0]) await c.finish(request);
  assert.deepEqual(c.events, [['show', 0], ['play', 0]]);
});
