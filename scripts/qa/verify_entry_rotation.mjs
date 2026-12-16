import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';

const require = createRequire(process.env.COLLECTOR_QA_MODULES || import.meta.url);
const { chromium } = require('playwright');
const { PNG } = require('pngjs');
const out = new URL('../../.showcase-qa/v07/', import.meta.url);
mkdirSync(out, { recursive: true });
const origin = process.env.COLLECTOR_QA_ORIGIN || 'http://127.0.0.1:8098';
const route = '/library/component-library.html';
const hash = path => createHash('sha256').update(readFileSync(new URL(path, import.meta.url))).digest('hex');
const protectedPaths = ['../../data/collection.json', '../../assets/collector-mark.svg', '../../library/component-library.html'];
const before = protectedPaths.map(hash), errors = [], results = { desktop: {}, mobile: {}, branches: {} };
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const watch = page => {
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
};
const clear = page => page.waitForSelector('.brand-arrival', { state: 'detached', timeout: 5000 });
const replay = page => page.evaluate(() => document.querySelector('#replay-entry').click());

async function seek(page, time, name) {
  const state = await page.evaluate(time => {
    document.querySelector('#replay-entry').click();
    const arrival = document.querySelector('.brand-arrival');
    for (const animation of document.getAnimations()) {
      if (animation.effect.target.closest('.brand-arrival,.brand-veil')) {
        animation.pause();
        animation.currentTime = time;
      }
    }
    const rect = arrival.getBoundingClientRect();
    const pivot = element => {
      const point = new DOMPoint(485, 480).matrixTransform(element.getScreenCTM());
      return [point.x, point.y];
    };
    return {
      center: [rect.x + rect.width / 2, rect.y + rect.height / 2],
      viewport: [innerWidth, innerHeight], size: rect.width,
      pivot: [...arrival.querySelectorAll('.mark-leaf')].map(leaf => getComputedStyle(leaf).transformOrigin),
      box: [...arrival.querySelectorAll('.mark-leaf')].map(leaf => getComputedStyle(leaf).transformBox),
      transforms: [...arrival.querySelectorAll('.mark-leaf')].map(leaf => getComputedStyle(leaf).transform),
      actualPivots: [...arrival.querySelectorAll('.mark-leaf')].map(pivot),
      svgPivot: pivot(arrival.querySelector('svg')),
      veil: getComputedStyle(document.querySelector('.brand-veil')).opacity,
      pointerEvents: getComputedStyle(document.querySelector('.brand-veil')).pointerEvents,
      cardAnimation: getComputedStyle(document.querySelector('.material-card')).animationName
    };
  }, time);
  assert.ok(Math.abs(state.center[0] - state.viewport[0] / 2) < .1);
  assert.ok(Math.abs(state.center[1] - state.viewport[1] / 2) < .1);
  assert.equal(new Set(state.pivot).size, 1);
  for (const pivot of state.actualPivots) {
    assert.ok(Math.abs(pivot[0] - state.svgPivot[0]) < .1, 'the actual SVG pivot must not orbit away');
    assert.ok(Math.abs(pivot[1] - state.svgPivot[1]) < .1, 'the actual SVG pivot must not orbit away');
  }
  assert.ok(state.box.every(box => box === 'view-box'));
  assert.equal(state.pointerEvents, 'none');
  assert.equal(state.cardAnimation, 'none');
  await page.screenshot({ path: new URL(name + '.png', out).pathname });
  const pixels = await page.locator('.brand-arrival').screenshot();
  return { state, pixels };
}

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
  watch(page);
  await page.goto(origin + route);
  await page.waitForSelector('.material-card');
  await clear(page);
  assert.equal(await page.locator('#all-count').textContent(), '80');
  assert.equal(await page.locator('.material-card').count(), 80);
  const a = await seek(page, 350, 'desktop-spin-350');
  const b = await seek(page, 650, 'desktop-spin-650');
  assert.equal(new Set(a.state.transforms).size, 4, 'fragments must have different rotation phases');
  assert.deepEqual(a.state.center, b.state.center);
  const pa = PNG.sync.read(a.pixels), pb = PNG.sync.read(b.pixels);
  let changed = 0, opaqueMark = 0;
  for (let i = 0; i < pa.data.length; i += 4) {
    if (pa.data[i] > 100) opaqueMark++;
    if (Math.abs(pa.data[i] - pb.data[i]) > 20) changed++;
  }
  assert.ok(opaqueMark > 200, 'the mark must be nonblank');
  assert.ok(changed / (pa.data.length / 4) > .03, 'rotation must visibly change the mark pixels');
  const held = await seek(page, 1370, 'desktop-held-1370');
  assert.ok(held.state.transforms.every(transform => transform === 'matrix(1, 0, 0, 1, 0, 0)'));
  assert.equal(held.state.veil, '1');
  const dissolve = await seek(page, 1550, 'desktop-dissolve-1550');
  assert.ok(Number(dissolve.state.veil) > 0 && Number(dissolve.state.veil) < 1);
  results.desktop = { spin: a.state, held: held.state, dissolve: dissolve.state, changedPixels: changed / (pa.data.length / 4) };

  await replay(page);
  await clear(page);
  assert.equal(await page.locator('.brand-veil').count(), 0);
  await page.screenshot({ path: new URL('catalog-desktop.png', out).pathname });
  await page.reload();
  await page.waitForSelector('.material-card');
  assert.equal(await page.locator('.brand-arrival').count(), 0);
  results.branches.onceAndCompletion = true;

  await page.evaluate(() => { for (let i = 0; i < 6; i++) document.querySelector('#replay-entry').click(); });
  assert.equal(await page.locator('.brand-arrival').count(), 1);
  assert.equal(await page.locator('.brand-veil').count(), 1);
  await page.waitForTimeout(50);
  assert.equal(await page.locator('.brand-arrival').count(), 1);
  await page.setViewportSize({ width: 1400, height: 950 });
  await clear(page);
  results.branches.rapidReplayAndResize = true;

  await replay(page);
  await page.locator('#add-button').click();
  assert.equal(await page.locator('#material-dialog').evaluate(dialog => dialog.open), true);
  assert.equal(await page.locator('.brand-arrival,.brand-veil').count(), 0);
  await page.locator('#cancel-dialog').click();
  await replay(page);
  await page.keyboard.press('Tab');
  assert.equal(await page.locator('.brand-arrival,.brand-veil').count(), 0);
  results.branches.pointerAndKeyboardSkip = true;

  await replay(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await clear(page);
  await replay(page);
  assert.equal(await page.locator('.brand-arrival,.brand-veil').count(), 0);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  results.branches.liveReducedMotion = true;

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  watch(mobile);
  await mobile.goto(origin + route);
  await mobile.waitForSelector('.material-card');
  await clear(mobile);
  const mobileSpin = await seek(mobile, 500, 'mobile-spin-500');
  const mobileHeld = await seek(mobile, 1370, 'mobile-held-1370');
  results.mobile = { spin: mobileSpin.state, held: mobileHeld.state };
  assert.ok(mobileSpin.state.size > 100 && mobileSpin.state.size < 120);
  await mobile.keyboard.press('Tab');
  assert.equal(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  await mobile.screenshot({ path: new URL('catalog-mobile.png', out).pathname });

  const reduced = await browser.newPage({ reducedMotion: 'reduce' });
  watch(reduced);
  await reduced.goto(origin + route);
  await reduced.waitForSelector('.material-card');
  await replay(reduced);
  assert.equal(await reduced.locator('.brand-arrival,.brand-veil').count(), 0);
  results.branches.initialReducedMotion = true;

  const unsupported = await browser.newPage();
  watch(unsupported);
  await unsupported.addInitScript(() => { Element.prototype.animate = undefined; });
  await unsupported.goto(origin + route);
  await unsupported.waitForSelector('.material-card');
  assert.equal(await unsupported.locator('.brand-arrival,.brand-veil').count(), 0);
  results.branches.missingAnimationAPI = true;

  const dist = await browser.newPage();
  watch(dist);
  await dist.goto(origin + '/dist' + route);
  await dist.waitForSelector('.material-card');
  await clear(dist);
  assert.equal(await dist.locator('#all-count').textContent(), '80');
  const staticMark = await seek(dist, 500, 'dist-spin-500');
  assert.equal(new Set(staticMark.state.transforms).size, 4);
  await dist.keyboard.press('Tab');
  results.branches.staticDist = true;
  assert.deepEqual(protectedPaths.map(hash), before);
  assert.equal(hash('../../data/collection.json'), hash('../../dist/data/collection.json'));
  assert.deepEqual(errors, []);
  results.protectedFiles = before;
  results.errors = errors;
  writeFileSync(new URL('results.json', out), JSON.stringify(results, null, 2));
  console.log(JSON.stringify({ passed: true, branches: results.branches, changedPixels: results.desktop.changedPixels, protectedFiles: true, errors }, null, 2));
} finally {
  await browser.close();
}
