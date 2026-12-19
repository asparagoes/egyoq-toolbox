// Run from the repository root with node --test scripts/tests/page-guard.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync, readdirSync, existsSync } = require('node:fs');
const { join, resolve, dirname } = require('node:path');
const vm = require('node:vm');

const root = resolve(__dirname, '../..');
const guard = join(root, 'assets/js/page-guard.js');
test('the home page and every direct tool URL load the same guard once', () => {
  const tools = readdirSync(join(root, 'tool')).map(name => join(root, 'tool', name, 'index.html'));
  for (const path of [join(root, 'index.html'), ...tools.filter(p => existsSync(p))]) {
    const html = readFileSync(path, 'utf8');
    const tags = [...html.matchAll(/<script\b[^>]*src=["']([^"']*page-guard\.js)["'][^>]*>/gi)];
    assert.equal(tags.length, 1, path);
    assert.equal(resolve(dirname(path), tags[0][1]), guard, path);
  }
});

// Dispatch cancelable events to the actual window listeners with a minimal DOM.
function harness() {
  const handlers = {};
  const window = {
    addEventListener(type, callback) { handlers[type] = callback; },
    getSelection() { return { isCollapsed: true }; }
  };
  const notices = [];
  const document = {
    body: { append(node) { notices.push(node); } },
    createElement() { return { setAttribute() {}, style: {} }; }
  };
  vm.runInNewContext(readFileSync(guard, 'utf8'), {
    window, document, clearTimeout() {}, setTimeout() {}
  });
  function prevented(type, props, ...ancestors) {
    const target = { closest(list) { return list.split(/,\s*/).find(s => ancestors.includes(s)); } };
    let canceled = false;
    handlers[type]({ target, cancelable: true, preventDefault() { canceled = true; }, ...props });
    return canceled;
  }
  return { prevented, window, notices };
}

test('common page-save, view-source and inspection keys, including Mac Option keys', () => {
  const { prevented } = harness();
  for (const key of ['s', 'u']) assert.ok(prevented('keydown', { key, ctrlKey: true }));
  assert.ok(prevented('keydown', { key: 's', metaKey: true }));
  assert.ok(prevented('keydown', { key: 'F12' }));
  for (const key of ['I', 'J', 'C', 'K']) {
    assert.ok(prevented('keydown', { key, ctrlKey: true, shiftKey: true }));
  }
  for (const code of ['KeyI', 'KeyJ', 'KeyC', 'KeyK', 'KeyU']) {
    assert.ok(prevented('keydown', { key: 'Dead', code, metaKey: true, altKey: true }));
  }
});

test('preserves editing, clipboard, tool shortcuts and already-handled events', () => {
  const { prevented, notices } = harness();
  for (const key of ['c', 'x', 'v', 'a', 'p', 'o', 'Enter', 'ArrowRight']) {
    assert.equal(prevented('keydown', { key, metaKey: true }), false);
  }
  for (const props of [{ defaultPrevented: true }, { isComposing: true }, { cancelable: false },
                       { getModifierState: () => true }, { shiftKey: true }]) {
    assert.equal(prevented('keydown', { key: 's', ctrlKey: true, ...props }), false);
  }
  assert.equal(prevented('keydown', { key: 'u', ctrlKey: true }, 'textarea'), false);
  assert.equal(prevented('keydown', { key: 'u', ctrlKey: true }, '[contenteditable]'), false);
  assert.equal(notices.length, 0);
});

test('page and artwork menus are limited without taking over user content or link menus', () => {
  const { prevented, window } = harness();
  const right = { button: 2 };
  assert.ok(prevented('contextmenu', right, 'main'));
  assert.ok(prevented('contextmenu', right, 'img', '[data-toolbox-art]', 'a[href]'));
  assert.ok(prevented('dragstart', {}, 'img', '[data-toolbox-art]'));
  assert.equal(prevented('dragstart', {}, 'img'), false);
  for (const el of ['input', 'select', 'textarea', '[contenteditable]', 'a[href]', 'a[download]',
                    'video', 'audio', 'canvas', 'img']) {
    assert.equal(prevented('contextmenu', right, el), false, el);
  }
  assert.equal(prevented('contextmenu', { button: 0 }), false);
  assert.equal(prevented('contextmenu', { ...right, defaultPrevented: true }), false);
  window.getSelection = () => ({ isCollapsed: false });
  assert.equal(prevented('contextmenu', right), false);
});
