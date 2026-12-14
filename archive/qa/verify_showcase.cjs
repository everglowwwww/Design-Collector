// Run against a local HTTP preview; install playwright and pngjs in the QA environment.
const { chromium } = require('playwright');
const { PNG } = require('pngjs');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const base = process.env.SHOWCASE_URL || 'http://127.0.0.1:8097';
const output = path.resolve(__dirname, '../.showcase-qa');
fs.mkdirSync(output, { recursive: true });
const report = { base, checks: [], errors: [], screenshots: [] };
const check = (name, value) => { assert.ok(value, name); report.checks.push(name); };

async function pixels(page) {
  return page.evaluate(() => {
    ps.renderer.render(ps.scene, ps.camera);
    const gl = ps.renderer.getContext();
    const bytes = new Uint8Array(gl.drawingBufferWidth * gl.drawingBufferHeight * 4);
    gl.readPixels(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
    let colored = 0, hash = 2166136261;
    for (let i = 0; i < bytes.length; i += 16) {
      if (bytes[i] + bytes[i + 1] + bytes[i + 2] > 30) colored++;
      hash = Math.imul(hash ^ bytes[i] ^ (bytes[i + 1] << 8) ^ (bytes[i + 2] << 16), 16777619) >>> 0;
    }
    return { colored, hash, width: gl.drawingBufferWidth, height: gl.drawingBufferHeight };
  });
}
async function shot(page, name) {
  const file = path.join(output, name + '.png');
  const buffer = await page.screenshot({ path: file, fullPage: false });
  const png = PNG.sync.read(buffer);
  check(name + ' screenshot nonblank', new Set(png.data).size > 30);
  report.screenshots.push(file);
}
async function noOverflow(page, label) {
  check(label + ' fits viewport', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
}
async function imagesLoaded(page, label) {
  await page.waitForFunction(() => [...document.images].every(img => img.complete && img.naturalWidth > 0), null, { timeout: 25000 });
  check(label + ' all image assets loaded', true);
}
async function selectCover(page, button) {
  await page.evaluate(() => {
    window.nextCoverLoaded = false;
    window.addEventListener('particlecoverload', () => { window.nextCoverLoaded = true; }, { once: true });
  });
  await button.click();
  await page.waitForFunction(() => window.nextCoverLoaded && ps.U.uColorMixT.value > 0.99, null, { timeout: 25000 });
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
      const label = viewport.width > 600 ? 'desktop' : 'mobile';
      const context = await browser.newContext({ viewport, permissions: ['clipboard-read', 'clipboard-write'] });
      const page = await context.newPage();
      page.on('pageerror', error => report.errors.push(label + ': ' + error.message));
      page.on('response', response => { if (response.status() >= 400) report.errors.push(label + ': HTTP ' + response.status() + ' ' + response.url()); });
      page.on('requestfailed', request => report.errors.push(label + ': ' + request.failure()?.errorText + ' ' + request.url()));
      await page.goto(base, { waitUntil: 'networkidle' });
      check(label + ' root enters component library', /library\/component-library\.html/.test(page.url()));
      check(label + ' 12 component previews', await page.locator('#grid .card').count() === 12);
      await noOverflow(page, label + ' library');
      await shot(page, label + '-library');
      await page.getByRole('searchbox').fill('CRT');
      check(label + ' search', await page.locator('#grid .card').count() === 1);
      await page.getByRole('searchbox').fill('no-such-component');
      check(label + ' empty state', await page.locator('.empty-state').isVisible());
      await page.getByRole('searchbox').fill('');
      await page.getByRole('button', { name: 'css', exact: true }).click();
      check(label + ' tag filter', await page.locator('#grid .card').count() > 0 && await page.locator('#grid .card').count() < 12);
      await page.getByRole('button', { name: '全部', exact: true }).click();
      const view = page.locator('.btn-view').first();
      await view.click();
      check(label + ' code dialog opens', await page.locator('#modalOverlay').evaluate(el => el.classList.contains('open')));
      check(label + ' code available', (await page.locator('#modalCode').textContent()).length > 100);
      await page.locator('#modalCopy').click();
      check(label + ' clipboard contains code', (await page.evaluate(() => navigator.clipboard.readText())).includes('ParticleCoverSystem'));
      await page.keyboard.press('Escape');
      check(label + ' dialog closes and focus returns', await view.evaluate(el => document.activeElement === el));
      if (label === 'desktop') {
        await page.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error('denied')); });
        await page.locator('.btn-copy').first().click();
        check('clipboard failure does not claim success', !(await page.locator('.btn-copy').first().getAttribute('class')).includes('btn-done'));
      }
      for (const [key, title] of [['gallery', '摄影画廊'], ['profile', '粒子名片'], ['mic', '声音实验']]) {
        await page.getByRole('link', { name: title, exact: true }).click();
        await page.waitForFunction(() => typeof ps !== 'undefined' && ps.U.uHasCover.value === 1 && ps.U.uAlpha.value > 0.8, null, { timeout: 25000 });
        await noOverflow(page, label + ' ' + key);
        await imagesLoaded(page, label + ' ' + key);
        const first = await pixels(page);
        check(label + ' ' + key + ' WebGL colored pixels', first.colored > 100);
        await page.waitForTimeout(220);
        const second = await pixels(page);
        check(label + ' ' + key + ' moving frames', first.hash !== second.hash);
        if (key === 'gallery') {
          const oldTheta = await page.evaluate(() => ps._orbit.userTheta);
          await page.mouse.move(viewport.width / 2, viewport.height / 2);
          await page.mouse.down(); await page.mouse.move(viewport.width / 2 + 80, viewport.height / 2 + 10); await page.mouse.up();
          check(label + ' gallery drag rotates scene', await page.evaluate(before => ps._orbit.userTheta !== before, oldTheta));
          for (const button of await page.locator('.thumb').all()) {
            if (await button.getAttribute('aria-pressed') !== 'true') await selectCover(page, button);
          }
          check(label + ' gallery every photograph renders', true);
          await selectCover(page, page.getByRole('button', { name: 'Tropical Shore', exact: true }));
          check(label + ' gallery selects photograph', await page.locator('#title').textContent() === 'Tropical Shore');
        }
        if (key === 'profile') {
          await page.getByRole('button', { name: '青色', exact: true }).click();
          check(label + ' profile theme changes', await page.getByRole('button', { name: '青色', exact: true }).getAttribute('aria-pressed') === 'true');
          const oldPortrait = await page.locator('#avatar img').getAttribute('src');
          await selectCover(page, page.getByRole('button', { name: '切换示例人像', exact: true }));
          check(label + ' profile switches portrait', await page.locator('#avatar img').getAttribute('src') !== oldPortrait);
          await imagesLoaded(page, label + ' profile after switch');
        }
        if (key === 'mic') {
          for (const button of await page.locator('.img-dot').all()) {
            if (await button.getAttribute('aria-pressed') !== 'true') await selectCover(page, button);
          }
          check(label + ' microphone every photograph renders', true);
        }
        await shot(page, label + '-' + key);
      }
      if (label === 'desktop') {
        await page.evaluate(() => {
          window.testTracks = [];
          navigator.mediaDevices.getUserMedia = async () => {
            const ctx = new AudioContext(), oscillator = ctx.createOscillator(), destination = ctx.createMediaStreamDestination();
            oscillator.frequency.value = 220; oscillator.connect(destination); oscillator.start();
            window.testAudioContext = ctx; window.testTracks.push(...destination.stream.getTracks());
            return destination.stream;
          };
        });
        for (let i = 0; i < 2; i++) {
          await page.getByRole('button', { name: '开启麦克风', exact: true }).click();
          await page.waitForFunction(() => micActive && Number(document.getElementById('vBass').textContent) > 0);
          check('microphone synthetic input responds ' + i, true);
          await page.getByRole('button', { name: '关闭麦克风', exact: true }).click();
          check('microphone stops actual stream tracks ' + i, await page.evaluate(() => testTracks.every(track => track.readyState === 'ended')));
          await page.evaluate(() => testAudioContext.close());
        }
        await page.evaluate(() => { navigator.mediaDevices.getUserMedia = async () => { throw new DOMException('denied', 'NotAllowedError'); }; });
        await page.getByRole('button', { name: '开启麦克风', exact: true }).click();
        check('microphone refusal handled', await page.locator('#micStatus').textContent() === '未获得麦克风权限');
      }
      await context.close();
    }
    check('no page exceptions or HTTP errors', report.errors.length === 0);
  } finally { await browser.close(); }
})().then(() => {
  fs.writeFileSync(path.join(output, 'verification.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
}).catch(error => {
  report.failure = error.stack;
  fs.writeFileSync(path.join(output, 'verification.json'), JSON.stringify(report, null, 2));
  console.error(JSON.stringify(report, null, 2)); process.exitCode = 1;
});
