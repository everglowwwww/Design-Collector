import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseHTML } from 'linkedom';
import { ENTRY_DURATION, ENTRY_SESSION_KEY, playArchiveEntry } from '../library/entry.mjs';

async function fixture(run) {
  const { document, window } = parseHTML('<html><body><a class="brand"><svg class="brand-mark"><g class="mark-flow"><path class="mark-leaf"/><path class="mark-leaf"/><path class="mark-leaf"/><path class="mark-leaf"/></g></svg></a></body></html>');
  const names = ['document', 'matchMedia', 'sessionStorage', 'innerWidth', 'innerHeight', 'addEventListener', 'removeEventListener'];
  const previous = new Map(names.map(name => [name, Object.getOwnPropertyDescriptor(globalThis, name)]));
  const records = [], storage = new Map(), events = new Map(), changes = new Map();
  const motion = { matches: false, addEventListener: (event, fn) => changes.set(event, fn), removeEventListener: (event, fn) => { if (changes.get(event) === fn) changes.delete(event); } };
  const oldAnimate = window.Element.prototype.animate;
  let failAt = -1;
  window.Element.prototype.animate = function(frames, options) {
    if (records.length === failAt) throw new Error('Animation unavailable');
    let promise, resolve, reject;
    const record = {
      element: this, frames, options, cancelled: false,
      get finished() { return promise ??= new Promise((yes, no) => { resolve = yes; reject = no; }); },
      complete() { resolve?.(); },
      cancel() { this.cancelled = true; reject?.(new Error('cancelled')); }
    };
    records.push(record);
    return record;
  };
  document.querySelector('.brand-mark').getBoundingClientRect = () => ({ width: 23, height: 23 });
  Object.assign(globalThis, {
    document, matchMedia: () => motion, innerWidth: 1440, innerHeight: 1000,
    sessionStorage: { getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value) },
    addEventListener: (event, fn) => events.set(event, fn),
    removeEventListener: (event, fn) => { if (events.get(event) === fn) events.delete(event); }
  });
  try {
    await run({ document, window, records, motion, events, changes, storage, fail: index => { failAt = index; } });
  } finally {
    motion.matches = true;
    playArchiveEntry({ force: true });
    await Promise.resolve();
    window.Element.prototype.animate = oldAnimate;
    for (const [name, descriptor] of previous) {
      if (descriptor) Object.defineProperty(globalThis, name, descriptor);
      else delete globalThis[name];
    }
  }
}

test('B rotates four intact fragments with one pivot and bounded phase delays, without docking', () => fixture(({ document, records }) => {
  assert.equal(playArchiveEntry(), true);
  assert.equal(ENTRY_DURATION, 1800);
  assert.equal(records.length, 6);
  const leaves = records.filter(record => record.element.classList.contains('mark-leaf'));
  assert.deepEqual(leaves.map(record => record.options.delay), [80, 124, 168, 212]);
  for (const { frames, options } of leaves) {
    assert.deepEqual(frames, [{ transform: 'rotate(-330deg)' }, { transform: 'rotate(0deg)' }]);
    assert.equal(options.duration, 1100);
    assert.equal(options.iterations ?? 1, 1);
  }
  assert.ok(records[0].frames.every(frame => !('transform' in frame)));
  assert.ok(leaves.at(-1).options.delay + 1100 < records[0].frames[2].offset * ENTRY_DURATION - 100);
  assert.equal(document.querySelector('.brand-arrival').style.width, '140px');
  const css = readFileSync(new URL('../assets/library.css', import.meta.url), 'utf8');
  assert.match(css, /\.mark-leaf\{transform-box:view-box;transform-origin:485px 480px\}/);
  assert.doesNotMatch(css, /folio-collect|folio-wordmark/);
}));

test('completion releases the veil, animation handles, class and interruption listeners', () => fixture(async ({ document, records, events, changes, storage }) => {
  playArchiveEntry();
  assert.equal(storage.get(ENTRY_SESSION_KEY), '1');
  records[0].complete();
  await Promise.resolve();
  assert.equal(document.querySelector('.brand-arrival,.brand-veil'), null);
  assert.equal(document.body.classList.contains('folio-enter'), false);
  assert.ok(records.every(record => record.cancelled));
  assert.equal(events.size, 0);
  assert.equal(changes.size, 0);
  assert.equal(playArchiveEntry(), false);
}));

test('a cancelled replay cannot remove a newer entrance', () => fixture(async ({ document, records }) => {
  playArchiveEntry();
  const first = records[0];
  playArchiveEntry({ force: true });
  await Promise.resolve();
  assert.equal(first.cancelled, true);
  assert.equal(document.querySelectorAll('.brand-arrival').length, 1);
  assert.equal(document.querySelectorAll('.brand-veil').length, 1);
  records[6].complete();
  await Promise.resolve();
  assert.equal(document.querySelector('.brand-arrival,.brand-veil'), null);
}));

test('pointer and keyboard input skip the entrance without consuming the action', () => fixture(({ document, window }) => {
  for (const type of ['pointerdown', 'keydown']) {
    playArchiveEntry({ force: true });
    const event = new window.Event(type, { bubbles: true, cancelable: true });
    document.dispatchEvent(event);
    assert.equal(event.defaultPrevented, false);
    assert.equal(document.querySelector('.brand-arrival,.brand-veil'), null);
  }
}));

test('live reduced motion and hidden-document changes clean up immediately', () => fixture(({ document, window, motion, changes }) => {
  playArchiveEntry();
  motion.matches = true;
  changes.get('change')();
  assert.equal(document.querySelector('.brand-arrival,.brand-veil'), null);
  assert.equal(playArchiveEntry({ force: true }), false);
  motion.matches = false;
  playArchiveEntry({ force: true });
  Object.defineProperty(document, 'hidden', { value: true, configurable: true });
  document.dispatchEvent(new window.Event('visibilitychange'));
  assert.equal(document.querySelector('.brand-arrival,.brand-veil'), null);
}));

test('partial animation failure exposes the library and does not mark the session complete', () => fixture(({ document, records, storage, fail }) => {
  fail(3);
  assert.equal(playArchiveEntry(), false);
  assert.equal(document.querySelector('.brand-arrival,.brand-veil'), null);
  assert.equal(document.body.classList.contains('folio-enter'), false);
  assert.ok(records.every(record => record.cancelled));
  assert.equal(storage.has(ENTRY_SESSION_KEY), false);
}));

test('storage denial still permits the bounded entrance and narrow screens keep a fixed mark size', () => fixture(({ document, events }) => {
  globalThis.sessionStorage = { getItem() { throw new Error('Denied'); }, setItem() { throw new Error('Denied'); } };
  globalThis.innerWidth = 360;
  globalThis.innerHeight = 780;
  assert.equal(playArchiveEntry(), true);
  assert.ok(Math.abs(Number.parseFloat(document.querySelector('.brand-arrival').style.width) - 104.4) < .01);
  events.get('resize')();
  assert.equal(document.querySelector('.brand-arrival,.brand-veil'), null);
}));
