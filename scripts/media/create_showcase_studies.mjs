import { createRequire } from 'node:module';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { build } from 'esbuild';
import { BUILTINS } from '../../library/materials.mjs';
import { previewDocument } from '../../library/preview.mjs';
import { startCollectorServer } from '../dev_server.mjs';

const require = createRequire(process.env.COLLECTOR_MEDIA_MODULES || import.meta.url);
const { chromium } = require('playwright');
const root = fileURLToPath(new URL('../../', import.meta.url));
const out = new URL('../../showcase/media/studies/', import.meta.url);
await mkdir(out, { recursive: true });
const original = await readFile(new URL('../../data/collection.json', import.meta.url));
const { server, url } = await startCollectorServer({ port: 0 });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const origins = [];
try {
  const page = await browser.newPage({ viewport: { width: 720, height: 450 }, deviceScaleFactor: 1 });
  await page.goto(url);
  for (const id of ['mercury-flow', 'chrome-knot', 'prism-interference', 'silk-trail', 'velocity-tunnel', 'brushed-alloy', 'chladni-surface', 'orbital-drafting']) {
    const material = BUILTINS.find(m => m.id === id);
    const doc = previewDocument({ ...material, css: material.css + '.change-form{display:none!important}' }, { runtimeURL: url + 'assets/preview-runtime.js' });
    await page.setContent('<!doctype html><style>html,body{margin:0;width:100%;height:100%;background:#08090b}iframe{display:block;width:100%;height:100%;border:0}</style><iframe sandbox="allow-scripts" title="Original study"></iframe>');
    await page.locator('iframe').evaluate((frame, source) => { frame.srcdoc = source; }, doc);
    const frame = await (await page.locator('iframe').elementHandle()).contentFrame();
    await frame.waitForFunction(() => document.querySelector('canvas')?.width > 0);
    await page.waitForTimeout(450);
    await page.screenshot({ path: new URL(id + '.jpg', out).pathname, type: 'jpeg', quality: 91 });
    origins.push({ file: id + '.jpg', material: id, name: material.name, source: 'Actual running Design Collector study', module: id === 'chrome-knot' || ['mercury-flow', 'prism-interference', 'silk-trail'].includes(id) ? 'library/signature-materials.mjs' : 'library/extended-materials.mjs', license: material.license });
  }
  await page.setViewportSize({ width: 1600, height: 620 });
  await page.setContent('<!doctype html><style>html,body,#hero{margin:0;width:100%;height:100%;background:#08090b}canvas{display:block}</style><div id="hero"></div>');
  const bundle = await build({ stdin: { contents: 'import{createSculpture}from"./showcase/hero-scene.mjs";window.captureSculpture=createSculpture(document.querySelector("#hero"));', resolveDir: root }, bundle: true, write: false, format: 'iife' });
  await page.addScriptTag({ content: bundle.outputFiles[0].text });
  await page.waitForSelector('#hero.is-live canvas');
  await page.screenshot({ path: new URL('../hero-sculpture.jpg', out).pathname, type: 'jpeg', quality: 95 });
  origins.push({ file: '../hero-sculpture.jpg', source: 'Actual render of showcase/hero-scene.mjs, adapted from the project Chrome Knot study', license: 'Original project study' });
  if (!original.equals(await readFile(new URL('../../data/collection.json', import.meta.url)))) throw Error('Collection changed');
  await writeFile(new URL('origins.json', out), JSON.stringify({ collectionSHA256: createHash('sha256').update(original).digest('hex'), items: origins }, null, 2) + '\n');
  console.log(JSON.stringify({ captures: origins.length, collectionUnchanged: true }));
} finally { await browser.close(); await new Promise(resolve => server.close(resolve)); }
