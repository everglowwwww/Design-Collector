import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { startCollectorServer } from '../dev_server.mjs';

const require = createRequire(process.env.COLLECTOR_QA_MODULES || import.meta.url);
const { chromium } = require('playwright');
const out = new URL('../../.showcase-qa/portfolio/', import.meta.url);
await mkdir(out, { recursive: true });
const digest = async () => createHash('sha256').update(await readFile(new URL('../../data/collection.json', import.meta.url))).digest('hex');
const before = await digest();
const results = { viewports: [], errors: [], brokenResponses: [], media: {} };
const { server, url } = await startCollectorServer({ port: 0 });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const qaOrigin = process.env.COLLECTOR_PORTFOLIO_ORIGIN || url;

function inspect(page) {
  page.on('pageerror', e => results.errors.push(e.message));
  page.on('response', r => { if (r.status() >= 400 && new URL(r.url()).origin === new URL(qaOrigin).origin) results.brokenResponses.push({ status: r.status(), url: r.url() }); });
}

try {
  const viewports = process.env.COLLECTOR_PORTFOLIO_ORIGIN ? [[1440, 1000], [390, 844]] : [[1440, 1000], [1920, 1080], [2560, 1440], [390, 844], [320, 740]];
  for (const [width, height] of viewports) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
    inspect(page);
    await page.goto(qaOrigin + 'showcase/', { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.evaluate(() => document.fonts.ready);
    await page.locator('.hero-film').evaluate(v => v.play());
    await page.waitForTimeout(900);
    const layout = await page.evaluate(() => {
      const hero = document.querySelector('.hero').getBoundingClientRect();
      const headline = document.querySelector('h1').getBoundingClientRect();
      const masthead = document.querySelector('.masthead').getBoundingClientRect();
      const launch = document.querySelector('.masthead .launch').getBoundingClientRect();
      return { overflow: document.documentElement.scrollWidth > innerWidth, nextSectionVisible: hero.bottom < innerHeight,
        headlineFits: headline.left >= hero.left && headline.right <= hero.right && headline.bottom <= hero.bottom,
        navFits: launch.right <= masthead.right && launch.left > document.querySelector('.wordmark').getBoundingClientRect().right };
    });
    assert.equal(layout.overflow, false, width + ' horizontal overflow');
    assert.equal(layout.nextSectionVisible, true, width + ' hero hides following content');
    assert.equal(layout.headlineFits, true, width + ' headline outside hero');
    assert.equal(layout.navFits, true, width + ' navigation overlap');
    await page.screenshot({ path: new URL(`case-${width}.jpg`, out).pathname, type: 'jpeg', quality: 90 });
    if (width === 1440) {
      await page.locator('#film').scrollIntoViewIfNeeded();
      const duration = await page.locator('.walkthrough').evaluate(async v => {
        if (v.readyState < 1) await new Promise((resolve, reject) => { v.addEventListener('loadedmetadata', resolve, { once: true }); v.addEventListener('error', reject, { once: true }); v.load(); });
        v.muted = true; await v.play(); return { duration: v.duration, width: v.videoWidth, height: v.videoHeight };
      });
      await page.waitForFunction(() => document.querySelector('.walkthrough').currentTime > .1, null, { timeout: 20000 });
      await page.locator('.walkthrough').evaluate(v => v.pause());
      assert.ok(duration.duration >= 40 && duration.duration < 48);
      assert.equal(duration.width, 1600);
      results.media.film = duration;
      await page.screenshot({ path: new URL('case-film.jpg', out).pathname, type: 'jpeg', quality: 90 });
      await page.evaluate(async () => {
        const images = [...document.images];
        for (const image of images) { image.loading = 'eager'; if (!image.complete) await new Promise(resolve => { image.onload = resolve; image.onerror = resolve; }); }
      });
      assert.deepEqual(await page.evaluate(() => [...document.images].filter(i => !i.naturalWidth).map(i => i.src)), []);
      await page.screenshot({ path: new URL('case-full.jpg', out).pathname, fullPage: true, type: 'jpeg', quality: 86 });
      await page.evaluate(() => scrollTo(0, 0));
      await page.locator('.motion-toggle').click();
      assert.equal(await page.locator('.hero-film').evaluate(v => v.paused), true);
      await page.locator('.motion-toggle').click();
      const a = await page.locator('.hero-film').evaluate(v => {
        const c = document.createElement('canvas'); c.width = 64; c.height = 36;
        const x = c.getContext('2d'); x.drawImage(v, 0, 0, 64, 36);
        return [...x.getImageData(0, 0, 64, 36).data];
      });
      await page.waitForTimeout(450);
      const state = await page.locator('.hero-film').evaluate((v, a) => {
        const c = document.createElement('canvas'); c.width = 64; c.height = 36;
        const x = c.getContext('2d'); x.drawImage(v, 0, 0, 64, 36);
        const b = x.getImageData(0, 0, 64, 36).data; let bright = 0, changed = 0;
        for (let i = 0; i < b.length; i += 4) { if (b[i] + b[i + 1] + b[i + 2] > 100) bright++; if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) > 20) changed++; }
        return { bright, changed, currentTime: v.currentTime, duration: v.duration };
      }, a);
      assert.ok(state.bright > 50);
      assert.ok(state.changed > 30);
      results.media.reel = state;
    }
    results.viewports.push({ width, height, ...layout });
    await page.close();
  }
  const reduced = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  await reduced.goto(qaOrigin + 'showcase/', { waitUntil: 'domcontentloaded', timeout: 45000 });
  await reduced.waitForTimeout(250);
  assert.equal(await reduced.locator('.hero-film').evaluate(v => v.paused), true);
  assert.equal(await reduced.locator('.motion-toggle').isDisabled(), true);
  results.reducedMotion = true;
  await reduced.close();
  const app = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  inspect(app);
  const buildPrefix = process.env.COLLECTOR_PORTFOLIO_ORIGIN ? '' : 'dist/';
  await app.goto(qaOrigin + buildPrefix + 'showcase/', { waitUntil: 'domcontentloaded', timeout: 45000 });
  await app.getByRole('link', { name: '体验素材库', exact: true }).first().click();
  await app.locator('.material-card').first().waitFor();
  assert.ok(app.url().endsWith('/' + buildPrefix + 'library/component-library.html'));
  assert.equal(await app.locator('#all-count').textContent(), '80');
  await app.evaluate(() => { location.hash = 'material/chrome-knot'; });
  await app.locator('#preview-stage .preview-shell[data-status="ready"]').waitFor();
  results.staticSubpath = { url: app.url(), count: 80, badge: await app.locator('#project-badge').textContent(), detailReady: true };
  await app.close();
  assert.equal(await digest(), before);
  assert.deepEqual(results.errors, []);
  assert.deepEqual(results.brokenResponses, []);
  await writeFile(new URL('case-results.json', out), JSON.stringify(results, null, 2) + '\n');
  console.log(JSON.stringify(results, null, 2));
} catch (error) {
  results.error = error.stack;
  await writeFile(new URL('case-results.json', out), JSON.stringify(results, null, 2) + '\n');
  throw error;
} finally {
  await browser.close();
  await new Promise(resolve => server.close(resolve));
}
