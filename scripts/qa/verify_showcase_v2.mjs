import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { startCollectorServer } from '../dev_server.mjs';

const require = createRequire(process.env.COLLECTOR_QA_MODULES || import.meta.url);
const { chromium } = require('playwright');
const { PNG } = require('pngjs');
const out = new URL('../../.showcase-qa/showcase-v2/', import.meta.url);
await mkdir(out, { recursive: true });
const hash = async () => createHash('sha256').update(await readFile(new URL('../../data/collection.json', import.meta.url))).digest('hex');
const before = await hash();
const { server, url } = await startCollectorServer({ port: 0 });
const origin = process.env.COLLECTOR_PORTFOLIO_ORIGIN || url;
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const results = { origin, viewports: [], scrollSteps: [], motion: {}, checks: [], errors: [], httpErrors: [] };

function watch(page) {
  page.on('pageerror', e => results.errors.push(e.message));
  page.on('response', r => { if (r.status() >= 400 && r.url().startsWith(origin)) results.httpErrors.push({ status: r.status(), url: r.url() }); });
}
async function shot(page, name, fullPage = false) { await page.screenshot({ path: new URL(name + '.jpg', out).pathname, type: 'jpeg', quality: 91, fullPage }); }
function pixels(buffer, other) {
  const a = PNG.sync.read(buffer), b = other && PNG.sync.read(other); let bright = 0, changed = 0;
  for (let i = 0; i < a.data.length; i += 16) {
    if (a.data[i] + a.data[i + 1] + a.data[i + 2] > 130) bright++;
    if (b && Math.abs(a.data[i] - b.data[i]) + Math.abs(a.data[i + 1] - b.data[i + 1]) + Math.abs(a.data[i + 2] - b.data[i + 2]) > 20) changed++;
  }
  return { bright, changed: b ? changed / (a.data.length / 16) : null };
}
async function open(page) {
  await page.goto(origin + 'showcase/', { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.locator('.hero-art.is-live canvas').waitFor({ timeout: 20000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(250);
}
const matrices = page => page.locator('.marquee-track').evaluateAll(nodes => nodes.map(e => new DOMMatrix(getComputedStyle(e).transform).m41));

try {
  const viewports = process.env.COLLECTOR_PORTFOLIO_ORIGIN ? [[1440, 900], [390, 844]] : [[1440, 900], [1920, 1080], [2560, 1440], [390, 844], [320, 740]];
  for (const [width, height] of viewports) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 }); watch(page);
    await open(page);
    const layout = await page.evaluate(() => {
      const h = document.querySelector('h1'), hero = document.querySelector('.hero').getBoundingClientRect();
      const brand = document.querySelector('.wordmark').getBoundingClientRect(), controls = document.querySelector('.nav-actions').getBoundingClientRect();
      return { overflow: document.documentElement.scrollWidth > innerWidth, title: h.textContent, font: getComputedStyle(h).fontSize,
        nextVisible: hero.bottom < innerHeight, navFits: controls.left >= brand.right && controls.right <= innerWidth,
        chineseCharacters: (document.querySelector('main').innerText.match(/[\u3400-\u9fff]/g) || []).length };
    });
    assert.equal(layout.overflow, false); assert.equal(layout.nextVisible, true); assert.equal(layout.navFits, true);
    assert.equal(layout.title, 'Design Collector'); assert.equal(layout.font, width <= 600 ? '30px' : '44px');
    assert.ok(layout.chineseCharacters < 220);
    const smallControls = await page.locator('.scroll-link,.story-tabs small,.study small,.film-play small,.site-footer a').evaluateAll(nodes => nodes.filter(node => parseFloat(getComputedStyle(node).fontSize) < 11).map(node => node.textContent));
    assert.deepEqual(smallControls, []);
    const art = page.locator('.hero-art');
    const a = await art.screenshot(); await page.waitForTimeout(420); const b = await art.screenshot();
    const frame = pixels(a, b); assert.ok(frame.bright > 100); assert.ok(frame.changed > .0002);
    await shot(page, 'hero-' + width);
    const loops = await page.locator('.marquee-track').evaluateAll(tracks => tracks.map(track => ({
      width: track.firstElementChild.getBoundingClientRect().width,
      cloneInert: track.lastElementChild.inert,
      duplicateTabStops: [...track.lastElementChild.querySelectorAll('a')].filter(a => a.tabIndex >= 0).length
    })));
    assert.ok(loops.every(loop => loop.width >= width && !loop.cloneInert && loop.duplicateTabStops === 0));
    results.viewports.push({ width, height, ...layout, canvas: frame });

    if (width === 1440) {
      const range = await page.locator('.product-scroll').evaluate(el => ({ start: el.getBoundingClientRect().top + scrollY - 74, end: el.getBoundingClientRect().bottom + scrollY - innerHeight }));
      for (let i = 0; i < 3; i++) {
        const target = range.start + (i + .45) / 3 * (range.end - range.start);
        await page.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), target);
        await page.waitForFunction(i => document.querySelector('[data-step="' + i + '"]').getAttribute('aria-selected') === 'true', i);
        await page.waitForTimeout(450);
        const bounds = await page.locator('.story-caption').boundingBox(); assert.ok(bounds.y + bounds.height <= height, 'sticky caption below viewport');
        await shot(page, 'story-' + i); results.scrollSteps.push(i);
      }
      await page.locator('[data-step="0"]').click();
      await page.waitForFunction(() => document.querySelector('[data-step="0"]').getAttribute('aria-selected') === 'true');
      await page.waitForTimeout(850);
      await page.locator('[data-step="0"]').focus(); await page.keyboard.press('ArrowRight');
      await page.waitForTimeout(850);
      assert.equal(await page.locator('[data-step="1"]').getAttribute('aria-selected'), 'true');
      results.checks.push('scroll story, manual selection and keyboard tabs');
      await page.locator('#collection').scrollIntoViewIfNeeded(); await page.mouse.move(8, 8); await page.waitForTimeout(200);
      const m1 = await matrices(page); await page.waitForTimeout(350); const m2 = await matrices(page);
      assert.ok(m2[0] < m1[0]); assert.ok(m2[1] > m1[1]); results.motion.marqueeDelta = m2.map((x, i) => x - m1[i]);
      await page.locator('.marquee-window').hover(); const p1 = await matrices(page); await page.waitForTimeout(200); const p2 = await matrices(page);
      assert.ok(p2.every((x, i) => Math.abs(x - p1[i]) < .1));
      await shot(page, 'collection-desktop');
      assert.equal(await page.locator('.marquee-group[aria-hidden="true"]').count(), 2);
      // Freeze at the copy boundary and click the visible loop copy in both rows.
      await page.locator('.motion-toggle').click();
      for (let row = 0; row < 2; row++) {
        const track = page.locator('.marquee-track').nth(row);
        await track.evaluate(el => { el.style.transform = `translateX(-${el.firstElementChild.getBoundingClientRect().width}px)`; });
        const link = track.locator('.marquee-group[aria-hidden="true"] > a').first();
        const href = await link.getAttribute('href');
        const navigation = page.waitForURL(url => url.hash === new URL(href, origin + 'showcase/').hash);
        await link.click(); await navigation;
        await page.goBack(); await page.locator('.hero-art canvas').waitFor();
        await page.locator('#collection').scrollIntoViewIfNeeded();
        if (row === 0 && await page.locator('.motion-toggle').getAttribute('aria-pressed') !== 'true') await page.locator('.motion-toggle').click();
      }
      if (await page.locator('.motion-toggle').getAttribute('aria-pressed') === 'true') await page.locator('.motion-toggle').click();
      results.checks.push('viewport-wide loop units and clickable duplicate links in both rows');
      await page.locator('.film-play').click();
      await page.waitForFunction(() => document.querySelector('.walkthrough').currentTime > .2, null, { timeout: 25000 });
      results.film = await page.locator('.walkthrough').evaluate(v => ({ duration: v.duration, width: v.videoWidth, height: v.videoHeight, controls: v.controls }));
      assert.equal(results.film.width, 1600); assert.ok(results.film.duration > 40);
      await page.locator('.walkthrough').evaluate(v => v.pause()); await shot(page, 'film-desktop');
      await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await page.waitForTimeout(700);
      await page.locator('.motion-toggle').click(); await page.waitForTimeout(150);
      const pausedA = await art.screenshot(); await page.waitForTimeout(300); const pausedB = await art.screenshot();
      assert.equal(pixels(pausedA, pausedB).changed, 0); await page.locator('.motion-toggle').click();
      results.checks.push('opposite marquee directions, hover pause, native film playback, global motion pause');
    }
    if (width <= 600) {
      assert.equal(await page.locator('.is-scroll-story').count(), 0);
      await page.locator('[data-step="2"]').click(); assert.equal(await page.locator('[data-step="2"]').getAttribute('aria-selected'), 'true');
      if (width === 390) {
        await page.waitForTimeout(550);
        await shot(page, 'story-mobile-stable');
        await page.evaluate(() => { document.activeElement?.blur(); scrollTo({ top: 0, behavior: 'instant' }); });
        await page.waitForTimeout(900);
        await shot(page, 'page-mobile-stable', true);
      }
    }
    await page.close();
  }
  const reduced = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' }); watch(reduced);
  await open(reduced); const a = await reduced.locator('.hero-art').screenshot(); await reduced.waitForTimeout(300); const b = await reduced.locator('.hero-art').screenshot();
  assert.equal(pixels(a, b).changed, 0); assert.equal(await reduced.locator('.motion-toggle').isDisabled(), true);
  assert.equal(await reduced.locator('.is-scroll-story').count(), 0); await reduced.locator('[data-step="2"]').click();
  assert.equal(await reduced.locator('[data-step="2"]').getAttribute('aria-selected'), 'true');
  await reduced.emulateMedia({ reducedMotion: 'no-preference' });
  await reduced.waitForFunction(() => !document.querySelector('.motion-toggle').disabled);
  await reduced.close(); results.checks.push('initial and live reduced motion with working product tabs');

  const fallback = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await fallback.addInitScript(() => { const original = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function(type, ...args) { return /webgl/.test(type) ? null : original.call(this, type, ...args); }; });
  await fallback.goto(origin + 'showcase/', { waitUntil: 'domcontentloaded' });
  await fallback.waitForTimeout(450); assert.equal(await fallback.locator('.hero-art.is-live').count(), 0);
  assert.ok(await fallback.locator('.hero-poster').evaluate(img => img.complete && img.naturalWidth > 0));
  await shot(fallback, 'webgl-fallback'); await fallback.close(); results.checks.push('WebGL failure keeps actual poster and product entry');

  const app = await browser.newPage({ viewport: { width: 1440, height: 900 } }); watch(app);
  const prefix = process.env.COLLECTOR_PORTFOLIO_ORIGIN ? '' : 'dist/';
  await app.goto(origin + prefix + 'showcase/', { waitUntil: 'domcontentloaded' });
  await app.getByRole('link', { name: '打开 Design Collector', exact: true }).click();
  await app.locator('.material-card').first().waitFor(); assert.equal(await app.locator('#all-count').textContent(), '80');
  await app.evaluate(() => { location.hash = 'material/chrome-knot'; });
  await app.locator('#preview-stage .preview-shell[data-status="ready"]').waitFor();
  await app.close(); results.checks.push('built subpath opens real 80-study application and Chrome Knot');
  assert.equal(await hash(), before); assert.deepEqual(results.errors, []); assert.deepEqual(results.httpErrors, []);
  results.collectionSHA256 = before;
  await writeFile(new URL(process.env.COLLECTOR_PORTFOLIO_ORIGIN ? 'public-results.json' : 'results.json', out), JSON.stringify(results, null, 2) + '\n');
  console.log(JSON.stringify(results, null, 2));
} catch (error) {
  results.error = error.stack; await writeFile(new URL('failure-results.json', out), JSON.stringify(results, null, 2) + '\n'); throw error;
} finally { await browser.close(); await new Promise(resolve => server.close(resolve)); }
