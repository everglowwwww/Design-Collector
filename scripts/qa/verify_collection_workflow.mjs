import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { readFile, writeFile, mkdtemp, mkdir, symlink, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startCollectorServer } from '../dev_server.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const require = createRequire(process.env.COLLECTOR_QA_MODULES || import.meta.url);
const { chromium } = require('playwright');
const { PNG } = require('pngjs');
const upstreamRef = process.env.COLLECTOR_UPSTREAM_REF || 'c58b18c20c0ef0e22a22b01fec3ae2ff59f5d5e3';
const out = join(root, '.showcase-qa/v08');
await mkdir(out, { recursive: true });
const hash = value => createHash('sha256').update(value).digest('hex');
const original = await readFile(join(root, 'data/collection.json'));
const temporary = await mkdtemp(join(tmpdir(), 'collector-workflow-'));
let server, browser;
const errors = [], results = { upstreamRef, imports: [], checks: [] };
const readCollection = async () => JSON.parse(await readFile(join(temporary, 'data/collection.json'), 'utf8'));

async function source(path) {
  const url = `https://raw.githubusercontent.com/DavidHDev/react-bits/${upstreamRef}/src/content/${path}`;
  const response = await fetch(url);
  if (!response.ok) throw Error(`Upstream source unavailable: ${response.status} ${path}`);
  return response.text();
}

async function readyFrame(page, selector) {
  await page.waitForSelector(selector + ' .preview-shell[data-status="ready"]', { timeout: 20000 });
  const frame = await (await page.locator(selector + ' iframe').elementHandle()).contentFrame();
  await frame.waitForFunction(() => document.getElementById('root')?.childElementCount > 0);
  return frame;
}

try {
  await mkdir(join(temporary, 'data'));
  await writeFile(join(temporary, 'data/collection.json'), original);
  for (const name of ['index.html', 'assets', 'library', 'vendor', 'engine', 'demos']) await symlink(join(root, name), join(temporary, name));
  const started = await startCollectorServer({ root: temporary, port: 0 });
  server = started.server;
  const origin = started.url;
  browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(origin);
  await page.waitForSelector('.material-card');
  await page.waitForSelector('.brand-arrival', { state: 'detached' });
  assert.equal(await page.locator('#all-count').textContent(), '80');
  assert.equal(await page.locator('#mine-count').textContent(), '6');
  const cases = [
    { name: 'SplitText', folder: 'TextAnimations', category: 'text', usage: 'import SplitText from "./SplitText"; <SplitText text="Collector import verified" delay={20} duration={0.45} />' },
    { name: 'ClickSpark', folder: 'Animations', category: 'animations', usage: 'import {useState} from "react"; import ClickSpark from "./ClickSpark"; export default function App(){const [n,setN]=useState(0);return <ClickSpark sparkColor="#b18af7" sparkCount={12}><div style={{height:220,display:"grid",placeItems:"center"}}><button onClick={()=>setN(n+1)}>Clicks {n}</button></div></ClickSpark>}' },
    { name: 'Threads', folder: 'Backgrounds', category: 'backgrounds', usage: 'import Threads from "./Threads"; <div style={{position:"relative",height:320,width:"100%"}}><Threads amplitude={1} distance={0} enableMouseInteraction /></div>', css: true }
  ];
  for (const item of cases) {
    const component = await source(`${item.folder}/${item.name}/${item.name}.jsx`);
    const css = item.css ? await source(`${item.folder}/${item.name}/${item.name}.css`) : '';
    const title = `QA ${item.name}`;
    await page.locator('#add-button').click();
    const form = page.locator('#material-form');
    await form.locator('[name="name"]').fill(title);
    await form.locator('[name="category"]').selectOption(item.category);
    await form.locator('[name="sourceUrl"]').fill('https://reactbits.dev/');
    await form.locator('[name="component"]').fill(component);
    await form.locator('[name="usage"]').fill(item.usage);
    await form.locator('[name="css"]').fill(css);
    await form.locator('[name="dependencies"]').fill('npm install react react-dom gsap @gsap/react');
    await form.locator('.attribution summary').click();
    await form.locator('[name="source"]').fill('React Bits local compatibility test');
    await form.locator('[name="license"]').fill('Temporary local test only; do not redistribute');
    await page.locator('#form-preview-button').click();
    const preview = await readyFrame(page, '#form-preview');
    if (item.name === 'SplitText') await preview.waitForFunction(() => document.body.textContent.includes('Collector import verified'));
    if (item.name === 'ClickSpark') {
      await preview.getByRole('button', { name: 'Clicks 0' }).click();
      await preview.getByRole('button', { name: 'Clicks 1' }).waitFor();
    }
    if (item.name === 'Threads') await preview.waitForSelector('canvas');
    await form.locator('button[type="submit"]').click();
    await page.waitForSelector('#material-dialog', { state: 'hidden' });
    const collection = await readCollection();
    const saved = collection.materials.find(material => material.name === title);
    assert.ok(saved);
    assert.equal(saved.component, component);
    assert.equal(saved.usage, item.usage);
    assert.equal(saved.css, css);
    assert.equal(saved.kind, 'react');
    await page.locator('.material-card').filter({ hasText: title }).locator('.card-open').click();
    const detail = await readyFrame(page, '#preview-stage');
    if (item.name === 'ClickSpark') {
      await detail.getByRole('button', { name: 'Clicks 0' }).click();
      await detail.getByRole('button', { name: 'Clicks 1' }).waitFor();
    }
    if (item.name === 'Threads') {
      await detail.waitForSelector('canvas');
      await page.waitForTimeout(250);
      const a = PNG.sync.read(await page.locator('#preview-stage').screenshot());
      await page.waitForTimeout(180);
      const b = PNG.sync.read(await page.locator('#preview-stage').screenshot());
      let bright = 0, changed = 0;
      for (let i = 0; i < a.data.length; i += 16) {
        if (a.data[i] > 40) bright++;
        if (Math.abs(a.data[i] - b.data[i]) > 8) changed++;
      }
      assert.ok(bright > 100, 'Threads canvas must not be blank');
      assert.ok(changed > 100, 'Threads must visibly animate');
      results.checks.push({ threadsBrightSamples: bright, threadsChangedSamples: changed });
    }
    await page.screenshot({ path: join(out, `import-${item.name}.png`) });
    await page.reload();
    await readyFrame(page, '#preview-stage');
    assert.equal(await page.locator('#detail-view h1').textContent(), title);
    await page.locator('#code-tab').click();
    await page.locator('[data-code-part="Component"]').click();
    assert.equal(await page.locator('#code-panel code').textContent(), component);
    const fresh = await browser.newPage();
    await fresh.goto(origin + `library/component-library.html#material/${saved.id}`);
    await readyFrame(fresh, '#preview-stage');
    assert.equal(await fresh.locator('#detail-view h1').textContent(), title);
    await fresh.close();
    results.imports.push({ name: item.name, id: saved.id, bytes: component.length, sha256: hash(component), preview: true, saved: true, reload: true, freshBrowser: true, codeReadback: true });
    await page.locator('.detail-back').click();
  }
  assert.equal((await readCollection()).materials.length, 9);
  await page.locator('#add-button').click();
  const form = page.locator('#material-form');
  await form.locator('[name="name"]').fill('QA unsupported');
  await form.locator('[name="component"]').fill('import Bad from "not-supported-package"; export default function Demo(){return <Bad/>}');
  await form.locator('[name="usage"]').fill('import Demo from "./Demo";<Demo/>');
  await form.locator('button[type="submit"]').click();
  await page.locator('#form-error:not([hidden])').waitFor();
  assert.match(await page.locator('#form-error').textContent(), /尚未接入依赖/);
  assert.equal((await readCollection()).materials.length, 9);
  await page.locator('#cancel-dialog').click();
  results.checks.push('unsupported dependency rejected before saving');
  assert.equal(hash(await readFile(join(root, 'data/collection.json'))), hash(original));
  assert.deepEqual(errors, []);
  results.productionCollectionUnchanged = hash(original);
  results.errors = errors;
  await writeFile(join(out, 'workflow-results.json'), JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results, null, 2));
} finally {
  if (browser) await browser.close();
  if (server) await new Promise(resolve => server.close(resolve));
  await rm(temporary, { recursive: true, force: true });
}
