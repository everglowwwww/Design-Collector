import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { readFile, writeFile, mkdir, mkdtemp, symlink, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { build } from 'esbuild';
import { startCollectorServer } from '../dev_server.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const require = createRequire(process.env.COLLECTOR_MEDIA_MODULES || import.meta.url);
const { chromium } = require('playwright');
const ffmpeg = process.env.COLLECTOR_FFMPEG || require('ffmpeg-static');
const run = promisify(execFile);
// Keep the legacy silent reel and captures out of the published media.
const media = join(root, '.showcase-qa/portfolio/media');
const evidence = join(root, '.showcase-qa/portfolio');
const raw = join(evidence, 'raw');
await mkdir(media, { recursive: true });
await mkdir(raw, { recursive: true });
const original = await readFile(join(root, 'data/collection.json'));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const specimen = JSON.parse(original).materials.find(m => m.id === 'user-focus-rail');
const temporary = await mkdtemp(join(tmpdir(), 'collector-portfolio-'));
const reelOnly = process.argv.includes('--reel-only');
const results = reelOnly ? JSON.parse(await readFile(join(evidence, 'results.json'), 'utf8')) : { sourceJSON: sha(original), screenshots: [], workflow: [], errors: [], chapters: [] };
let server, browser;

async function transcode(path, output, options = []) {
  await run(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-y', ...options, '-i', path,
    '-an', '-c:v', 'libx264', '-preset', 'fast', '-crf', '21', '-r', '30', '-pix_fmt', 'yuv420p',
    '-movflags', '+faststart', join(media, output)], { maxBuffer: 4e6 });
}

async function ready(frame, selector = '#preview-stage') {
  await frame.locator(selector + ' .preview-shell[data-status="ready"]').waitFor({ timeout: 25000 });
  return (await frame.locator(selector + ' iframe').elementHandle()).contentFrame();
}

async function openDetail(frame, id, title) {
  await frame.evaluate(id => { location.hash = 'material/' + id; }, id);
  await frame.locator('#detail-view h1').filter({ hasText: title }).waitFor();
  return ready(frame);
}

async function screenshot(page, name) {
  await page.screenshot({ path: join(media, name), type: 'jpeg', quality: 94 });
  results.screenshots.push(name);
}

async function fillMaterial(frame) {
  await frame.locator('#add-button').click();
  const form = frame.locator('#material-form');
  await form.locator('[name="name"]').fill('Studio Focus');
  await form.locator('[name="category"]').selectOption('components');
  await form.locator('[name="dependencies"]').fill(specimen.dependencies);
  await form.locator('[name="usage"]').fill(specimen.usage);
  await form.locator('[name="component"]').fill(specimen.component);
  await form.locator('[name="css"]').fill(specimen.css);
  await form.locator('.attribution summary').click();
  await form.locator('[name="source"]').fill('Collector Lab');
  await form.locator('[name="author"]').fill('Design Collector');
  await form.locator('[name="license"]').fill(specimen.license);
  await form.locator('.attribution summary').click();
  await frame.locator('#form-preview-button').click();
  const preview = await ready(frame, '#form-preview');
  await preview.getByRole('button', { name: '02 Collect' }).click();
  assert.equal(await preview.getByRole('button', { name: '02 Collect' }).getAttribute('aria-pressed'), 'true');
  await frame.locator('#form-preview').scrollIntoViewIfNeeded();
  return form;
}

async function saveMaterial(frame) {
  await frame.locator('#material-form button[type="submit"]').click();
  await frame.locator('#material-dialog').waitFor({ state: 'hidden' });
  const collection = JSON.parse(await readFile(join(temporary, 'data/collection.json'), 'utf8'));
  const saved = collection.materials.find(m => m.name === 'Studio Focus');
  assert.ok(saved);
  for (const key of ['component', 'usage', 'css', 'dependencies']) assert.equal(saved[key], specimen[key]);
  await frame.getByRole('link', { name: '查看 Studio Focus', exact: true }).click();
  const preview = await ready(frame);
  await preview.getByRole('button', { name: '03 Make' }).click();
  assert.equal(await preview.getByRole('button', { name: '03 Make' }).getAttribute('aria-pressed'), 'true');
  return saved;
}

function recordingShell(url) {
  return `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><style>
  @font-face{font-family:Inter;src:url('${url}vendor/inter-latin-variable.woff2')}*{box-sizing:border-box}body{margin:0;background:#111412;color:#edf2e7;font-family:Inter,-apple-system,BlinkMacSystemFont,'PingFang SC',sans-serif;letter-spacing:0}.film-top{height:54px;padding:0 30px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #343c34;font-size:12px;color:#b2bdb0}.film-brand{display:flex;gap:10px;align-items:center;font-size:14px;color:#ecf0e8}.film-brand img{width:23px;height:26px}iframe{display:block;width:100%;height:818px;border:0;background:#100f15}footer{height:128px;border-top:1px solid #343c34;padding:24px 32px;display:grid;grid-template-columns:210px 1fr 160px;gap:28px;align-items:center}small{font-size:11px;color:#a9b89d}h1{font-size:23px;line-height:1.4;font-weight:500;margin:0 0 7px}p{font-size:14px;color:#b8c1b5;margin:0}.stage-index{color:#cbe2ad;font-size:12px}.end-note{text-align:right;font-size:11px;line-height:1.8;color:#8f9c89}
  </style><div class="film-top"><div class="film-brand"><img src="${url}assets/collector-mark.svg" alt="">Design Collector</div><span>LEOLEE / PRODUCT WALKTHROUGH</span></div><iframe id="app" src="${url}library/component-library.html" title="真实运行的 Design Collector"></iframe><footer><div><div class="stage-index">PERSONAL INTERACTION ARCHIVE</div><small>本地编辑模式 · 实际操作录制</small></div><div><h1 id="chapter-title">把交互灵感，收进自己的素材库。</h1><p id="chapter-copy">Design Collector / 80 个可运行素材</p></div><div class="end-note">OBSERVE<br>COLLECT / MAKE</div></footer></html>`;
}

try {
  await mkdir(join(temporary, 'data'));
  await writeFile(join(temporary, 'data/collection.json'), original);
  for (const name of ['index.html', 'library', 'assets', 'vendor', 'engine', 'demos', 'showcase']) {
    await symlink(join(root, name), join(temporary, name));
  }
  const started = await startCollectorServer({ root: temporary, port: 0 });
  server = started.server;
  const origin = started.url;
  browser = await chromium.launch({ channel: 'chrome', headless: true });
  if (!reelOnly) {
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
  page.on('pageerror', e => results.errors.push(e.message));
  await page.goto(origin);
  await page.locator('.material-card').first().waitFor();
  await page.locator('.brand-arrival').waitFor({ state: 'detached' });
  for (const handle of await page.locator('.preview-cell iframe').elementHandles()) {
    const preview = await handle.contentFrame();
    await preview.waitForFunction(() => [...document.querySelectorAll('canvas[data-assets]')].every(c => c.dataset.assets !== 'loading'), null, { timeout: 15000 });
  }
  await page.waitForTimeout(800);
  assert.equal(await page.locator('#all-count').textContent(), '80');
  await screenshot(page, '01-browse.jpg');
  await openDetail(page, 'chrome-knot', 'Chrome Knot');
  await page.waitForTimeout(650);
  await screenshot(page, '02-preview.jpg');
  await fillMaterial(page);
  await page.waitForTimeout(450);
  await screenshot(page, '03-collect.jpg');
  const saved = await saveMaterial(page);
  await page.reload();
  await ready(page);
  assert.equal(await page.locator('#detail-view h1').textContent(), 'Studio Focus');
  results.workflow.push('Code preview and interaction', 'Exact JSX, Usage, CSS and dependencies on disk', 'Save then reload actual detail');
  await screenshot(page, 'film-poster.jpg');
  const fresh = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await fresh.goto(origin + 'library/component-library.html#material/' + saved.id);
  await ready(fresh);
  assert.equal(await fresh.locator('#detail-view h1').textContent(), 'Studio Focus');
  results.workflow.push('New browser context loads saved material');
  await fresh.close();
  console.log('Portfolio images and saved workflow verified.');

  await page.setContent(`<!doctype html><meta charset="utf-8"><style>@font-face{font-family:Inter;src:url('${origin}vendor/inter-latin-variable.woff2')}*{box-sizing:border-box}body{margin:0;background:#151916;color:#eef0e9;font-family:Inter,-apple-system,'PingFang SC',sans-serif}.cover{width:1600px;height:1000px;padding:52px 64px 0;overflow:hidden}.top{display:flex;align-items:center;justify-content:space-between}.identity{display:flex;gap:16px;align-items:center}img.mark{width:42px;height:46px}h1{font-size:47px;line-height:1.15;font-weight:500;margin:0}p{font-size:19px;color:#b5c3ad;margin:17px 0 32px}.note{font-size:12px;color:#a6b39d;text-align:right;line-height:2}.screen{width:1472px;height:828px;object-fit:cover;object-position:top;border:1px solid #3d493b;border-radius:5px}</style><div class="cover"><div class="top"><div class="identity"><img class="mark" src="${origin}assets/collector-mark.svg"><h1>Design Collector</h1></div><div class="note">LEOLEE / PERSONAL TOOL<br>VIBECODING · 2026</div></div><p>把交互灵感，收进自己的素材库。</p><img class="screen" src="${origin}showcase/media/01-browse.jpg"></div>`);
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.waitForFunction(() => [...document.images].every(i => i.complete && i.naturalWidth));
  await page.evaluate(() => document.fonts.ready);
  await screenshot(page, 'cover.jpg');
  await page.close();

  // Record in a disposable project so filming never modifies the real collection.
  await writeFile(join(temporary, 'data/collection.json'), original);
  await rm(join(temporary, 'index.html'));
  await writeFile(join(temporary, 'index.html'), recordingShell(origin));
  const filmContext = await browser.newContext({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1,
    recordVideo: { dir: raw, size: { width: 1600, height: 1000 } } });
  const film = await filmContext.newPage();
  film.on('pageerror', e => results.errors.push('film: ' + e.message));
  const clock = Date.now();
  const until = seconds => film.waitForTimeout(Math.max(0, clock + seconds * 1000 - Date.now()));
  const chapter = async (title, copy) => {
    results.chapters.push({ start: (Date.now() - clock) / 1000, title, copy });
    await film.evaluate(({ title, copy }) => {
      document.querySelector('#chapter-title').textContent = title;
      document.querySelector('#chapter-copy').textContent = copy;
    }, { title, copy });
  };
  await film.goto(origin);
  const app = await (await film.locator('#app').elementHandle()).contentFrame();
  await app.locator('.material-card').first().waitFor();
  await app.locator('.brand-arrival').waitFor({ state: 'detached' });
  await until(4);
  await chapter('先看到效果，再决定留下。', '在分类与预览之间，找到值得收录的细节。');
  await app.locator('[data-category="backgrounds"]').click();
  await until(7);
  await app.locator('#search').fill('Mercury');
  await until(9);
  await app.getByRole('link', { name: '查看 Mercury Flow', exact: true }).click();
  await ready(app);
  await until(12);
  await openDetail(app, 'chrome-knot', 'Chrome Knot');
  await until(15);
  await app.locator('#code-tab').click();
  await until(18);
  await chapter('把代码收进来，当场运行。', '复制组件源码、Usage 与 CSS，确认交互后再保存。');
  await fillMaterial(app);
  await until(27);
  await chapter('保存下来，下次继续使用。', '本地编辑直接写入项目 JSON；刷新后再次打开。');
  const filmed = await saveMaterial(app);
  await until(32);
  await app.evaluate(() => location.reload());
  await ready(app);
  assert.equal(await app.locator('#detail-view h1').textContent(), 'Studio Focus');
  await until(36);
  await chapter('从灵感，到可以复用的素材。', 'Design Collector / LEOLEE');
  await app.locator('[data-collection="mine"]').click();
  await app.locator('.material-card').first().waitFor();
  await until(41);
  const filmedCollection = JSON.parse(await readFile(join(temporary, 'data/collection.json'), 'utf8'));
  assert.equal(filmedCollection.materials.find(m => m.id === filmed.id).component, specimen.component);
  const filmPath = await film.video().path();
  results.filmDuration = (Date.now() - clock) / 1000;
  await filmContext.close();
  await transcode(filmPath, 'walkthrough.mp4');
  await run(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-y', '-ss', '12', '-i', join(media, 'walkthrough.mp4'), '-frames:v', '1', '-q:v', '2', join(media, 'film-poster.jpg')]);
  const timestamp = t => new Date(Math.max(0, t) * 1000).toISOString().slice(11, 23);
  const chapters = [{ start: 0, title: '把交互灵感，收进自己的素材库。' }, ...results.chapters];
  await writeFile(join(media, 'walkthrough.zh.vtt'), 'WEBVTT\n\n' + chapters.map((c, i) => `${timestamp(c.start)} --> ${timestamp(chapters[i + 1]?.start ?? results.filmDuration)}\n${c.title}\n`).join('\n'));
  console.log('Walkthrough MP4 recorded and encoded.');
  }

  const reelContext = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1,
    recordVideo: { dir: raw, size: { width: 1280, height: 720 } } });
  const reel = await reelContext.newPage();
  reel.on('pageerror', e => results.errors.push('reel: ' + e.message));
  const reelClock = Date.now();
  await reel.goto(origin + 'library/component-library.html');
  await reel.locator('.material-card').first().waitFor();
  await reel.locator('.brand-arrival').waitFor({ state: 'detached' });
  const captureBundle = await build({ stdin: { contents: 'import {BUILTINS} from "./library/materials.mjs";import {createPreview} from "./library/preview.mjs";globalThis.collectorCapture={BUILTINS,createPreview};', resolveDir: root }, bundle: true, write: false, format: 'esm', target: 'es2022' });
  await reel.addScriptTag({ type: 'module', content: captureBundle.outputFiles[0].text });
  await reel.waitForFunction(() => window.collectorCapture);
  await reel.evaluate(() => {
    const { BUILTINS, createPreview } = window.collectorCapture;
    window.showStudy = id => {
      const m = BUILTINS.find(m => m.id === id);
      document.querySelector('#reel-stage').replaceChildren(createPreview(m));
      document.querySelector('#reel-label').textContent = m.name;
    };
    document.body.innerHTML = '<div id="reel-stage"></div><div id="reel-caption" hidden><span>COLLECTOR LAB</span><span id="reel-label"></span></div>';
    const style = document.createElement('style');
    style.textContent = 'html,body{margin:0!important;padding:0!important;width:100%;height:100%;overflow:hidden!important;background:#101112!important}#reel-stage{position:fixed;inset:0}#reel-stage .preview-shell{width:100%!important;height:100%!important;aspect-ratio:auto!important;border:0!important;border-radius:0!important}#reel-caption{display:none!important}';
    document.head.append(style);
    showStudy('mercury-flow');
  });
  await reel.locator('.preview-shell[data-status="ready"]').waitFor();
  const reelStart = (Date.now() - reelClock) / 1000;
  await reel.waitForTimeout(800);
  await reel.screenshot({ path: join(media, 'reel-poster.jpg'), type: 'jpeg', quality: 94 });
  await reel.waitForTimeout(3200);
  for (const id of ['chrome-knot', 'velocity-tunnel']) {
    await reel.evaluate(id => showStudy(id), id);
    await reel.locator('.preview-shell[data-status="ready"]').waitFor();
    await reel.waitForTimeout(4000);
  }
  const reelPath = await reel.video().path();
  await reelContext.close();
  await transcode(reelPath, 'motion-reel.mp4', ['-ss', String(reelStart), '-t', '12']);
  results.reelMaterials = ['mercury-flow', 'chrome-knot', 'velocity-tunnel'];
  results.workflow.push('Recorded workflow writes and reloads exact component source');
  assert.equal(sha(await readFile(join(root, 'data/collection.json'))), results.sourceJSON);
  assert.deepEqual(results.errors, []);
  await writeFile(join(evidence, 'results.json'), JSON.stringify(results, null, 2) + '\n');
  console.log(JSON.stringify({ screenshots: results.screenshots, filmDuration: results.filmDuration, sourceJSONUnchanged: true, errors: results.errors }));
} catch (error) {
  results.error = error.stack;
  await writeFile(join(evidence, 'results.json'), JSON.stringify(results, null, 2) + '\n');
  throw error;
} finally {
  await browser?.close();
  if (server) await new Promise(resolve => server.close(resolve));
  await rm(temporary, { recursive: true, force: true });
}
